'use strict';
/**
 * Royale Battle — 3-card Red vs Blue chat-room game (virtual coins only).
 * Pure Node.js, no dependencies. Use RoyaleBattleManager (bottom of this file):
 *   send(roomId, text)   -> post a message into a room as the bot
 *   store                -> balance store with crash-safe bets (see the STORAGE section)
 *   isAdmin(user, room)  -> is this user an admin of the room
 * and forward every room message to manager.handleMessage(roomId, user, text).
 */
const crypto = require('crypto');

const HOUR = 3600 * 1000;

/* ======================= CONFIG ======================= */
const CONFIG = {
  BET_SECONDS: 30,            // betting window
  RESULT_PAUSE_SECONDS: 10,   // pause after the result before the next round
  MIN_BET: 100,
  MAX_TOTAL: 600000,          // max total a player can bet on one board (all options together)
  MAX_BET: null,              // e.g. 100000, or null for no limit
  PAYOUTS: { red: 1.9, blue: 1.9, jutt: 5, color: 10, run: 20, doublerun: 100, tirel: 200 },
  // How often the WINNING side should show each special hand.
  // Every window a random count in [min, max] is chosen and spread at random times.
  CYCLE: { size: 500, counts: { jutt: 100, color: 50, run: 25, doublerun: 5, tirel: 2 } },   // per 500 boards, shuffled (counts get a small random jitter each cycle)
  COIN_NAME: 'coins',
  AUTO_NEXT: false,           // false: after a round, wait for a player to type !start
  START_ADMIN_ONLY: false,    // anyone may type !start
  QUEUE_STOP: false,          // false: /bot stop is refused while a round runs (admin must retry after the round).
                              // true : /bot stop during a round is queued and executes when the round ends.
  // Bonus rule: on a plain round, if nobody bet on some special option (Jutt/Color/Run/Double Run/Tirel), that option may come up.
  // The chance is itself random each round (between these two values), so it never looks like a pattern. Costs the house nothing (no bets on it).
  UNBET_BONUS: [0.06, 0.18],
  NOTIFY_REFUNDS: true,       // announce in the room when bets were refunded after a crash/restart
};

const OPTION_LABEL = {
  red: 'Red', blue: 'Blue', jutt: 'Jutt', color: 'Color',
  run: 'Run', doublerun: 'Double Run', tirel: 'Tirel',
};
const HAND_LABEL = {
  high: 'High Card', jutt: 'Jutt', color: 'Color',
  run: 'Run', doublerun: 'Double Run', tirel: 'Tirel',
};
const HAND_STRENGTH = { high: 1, jutt: 2, color: 3, run: 4, doublerun: 5, tirel: 6 };
const OPTION_ALIASES = {
  red: 'red', r: 'red', blue: 'blue', b: 'blue',
  jutt: 'jutt', color: 'color', colour: 'color',
  run: 'run', doublerun: 'doublerun', dr: 'doublerun', tirel: 'tirel',
};

/* ======================= CARDS ======================= */
const SUITS = ['S', 'H', 'D', 'C'];
const SUIT_SYMBOL = { S: '♠', H: '♥', D: '♦', C: '♣' };
const RANK_LABEL = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const rankLabel = (r) => RANK_LABEL[r] || String(r);
const cardStr = (c) => rankLabel(c.r) + SUIT_SYMBOL[c.s];
const cardId = (c) => c.r + c.s;

const rnd = (n) => crypto.randomInt(n);
const pick = (arr) => arr[rnd(arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fullDeck() {
  const deck = [];
  for (const s of SUITS) for (let r = 2; r <= 14; r++) deck.push({ r, s });
  return deck;
}

// The 12 possible runs (ranking is handled in evaluate(): A-K-Q > A-2-3 > K-Q-J > ... > 2-3-4).
const SEQUENCES = [[3, 2, 14]];
for (let h = 4; h <= 14; h++) SEQUENCES.push([h, h - 1, h - 2]);

function isRunRanks(ranks) {
  const r = [...ranks].sort((a, b) => b - a);
  if (r[0] - 1 === r[1] && r[1] - 1 === r[2]) return true;
  return r[0] === 14 && r[1] === 3 && r[2] === 2;
}

/* ======================= HAND EVALUATION ======================= */
function evaluate(cards) {
  const ranks = cards.map((c) => c.r).sort((a, b) => b - a);
  const flush = cards.every((c) => c.s === cards[0].s);
  const run = isRunRanks(ranks);
  // Run order: A-K-Q (15) > A-2-3 (14) > K-Q-J (13) > Q-J-10 (12) > ... > 2-3-4 (4)
  let runHigh = ranks[0];
  if (ranks[0] === 14 && ranks[1] === 3) runHigh = 14;      // A-2-3 is the 2nd best run
  else if (ranks[0] === 14) runHigh = 15;                   // A-K-Q is the best run

  let type, key;
  if (ranks[0] === ranks[2]) { type = 'tirel'; key = [ranks[0]]; }
  else if (run && flush) { type = 'doublerun'; key = [runHigh]; }
  else if (run) { type = 'run'; key = [runHigh]; }
  else if (flush) { type = 'color'; key = ranks; }
  else if (ranks[0] === ranks[1] || ranks[1] === ranks[2]) {
    const pair = ranks[1]; // the middle card is always part of the pair
    const kicker = ranks.find((x) => x !== pair);
    type = 'jutt'; key = [pair, kicker];
  } else { type = 'high'; key = ranks; }
  return { type, strength: HAND_STRENGTH[type], key };
}

// > 0 if a beats b, < 0 if b beats a, 0 if identical by rank.
function compareHands(a, b) {
  if (a.strength !== b.strength) return a.strength - b.strength;
  for (let i = 0; i < Math.max(a.key.length, b.key.length); i++) {
    const d = (a.key[i] || 0) - (b.key[i] || 0);
    if (d) return d;
  }
  return 0;
}

/* ======================= DEALING ======================= */
function distinctRanks(n) {
  const set = new Set();
  while (set.size < n) set.add(2 + rnd(13));
  return [...set];
}

// Build a random 3-card hand of exactly the requested type.
function makeHand(type) {
  switch (type) {
    case 'tirel': {
      const r = 2 + rnd(13);
      return shuffle([...SUITS]).slice(0, 3).map((s) => ({ r, s }));
    }
    case 'doublerun': {
      const seq = pick(SEQUENCES); const s = pick(SUITS);
      return seq.map((r) => ({ r, s }));
    }
    case 'run': {
      const seq = pick(SEQUENCES); let suits;
      do { suits = seq.map(() => pick(SUITS)); } while (suits.every((x) => x === suits[0]));
      return seq.map((r, i) => ({ r, s: suits[i] }));
    }
    case 'color': {
      const s = pick(SUITS); let ranks;
      do { ranks = distinctRanks(3); } while (isRunRanks(ranks));
      return ranks.map((r) => ({ r, s }));
    }
    case 'jutt': {
      const pr = 2 + rnd(13); let k;
      do { k = 2 + rnd(13); } while (k === pr);
      const ps = shuffle([...SUITS]).slice(0, 2);
      return [...ps.map((s) => ({ r: pr, s })), { r: k, s: pick(SUITS) }];
    }
    case 'high': {
      let ranks, suits;
      do {
        ranks = distinctRanks(3);
        suits = ranks.map(() => pick(SUITS));
      } while (isRunRanks(ranks) || suits.every((x) => x === suits[0]));
      return ranks.map((r, i) => ({ r, s: suits[i] }));
    }
    default: throw new Error('unknown hand type ' + type);
  }
}

/**
 * Deal one round. `target` = the hand type the WINNING side must have
 * ('jutt' | 'color' | 'run' | 'doublerun' | 'tirel'), or null for a plain High Card round.
 * Both sides come from one deck (no shared cards), and the loser always has a strictly
 * lower hand, so there are never ties.
 */
// Picks the winning side so results mix up: after a side wins, the same side is less likely to win again,
// and a run of 3 in a row is the longest allowed (e.g. R B R B B R B R R R B ...).
function pickSide(recent, special = false) {
  const last = recent && recent[0];
  if (!last) return rnd(2) === 0 ? 'red' : 'blue';
  let run = 1; while (run < recent.length && recent[run] === last) run++;
  const other = last === 'red' ? 'blue' : 'red';
  // Special-hand rounds ignore the recent Red/Blue pattern (a plain coin flip), so the pattern before a
  // Jutt/Color/Run/Tirel tells nobody anything. Only a 5th straight win of one side is avoided.
  if (special) return run >= 4 ? other : (rnd(2) === 0 ? last : other);
  // Plain rounds: the odds of repeating are themselves random each round, and the longest streak is 3 or 4.
  const u = Math.random();
  const pSame = run >= 4 ? 0 : run === 3 ? 0.12 * u : run === 2 ? 0.2 + 0.3 * u : 0.25 + 0.3 * u;
  return Math.random() < pSame ? last : other;
}
function dealRound(target = null, recent = null) {
  const type = target || 'high';
  const winner = pickSide(recent, !!target);
  const loser = winner === 'red' ? 'blue' : 'red';
  for (let i = 0; i < 5000; i++) {
    const wCards = makeHand(type);
    const used = new Set(wCards.map(cardId));
    const remaining = fullDeck().filter((c) => !used.has(cardId(c)));
    const wEval = evaluate(wCards);
    for (let j = 0; j < 300; j++) {
      const lCards = shuffle([...remaining]).slice(0, 3);
      const lEval = evaluate(lCards);
      if (lEval.type === 'high' && compareHands(wEval, lEval) > 0) {
        return {
          winner,
          hands: { [winner]: wCards, [loser]: lCards },
          evals: { [winner]: wEval, [loser]: lEval },
          winningType: wEval.type,
        };
      }
    }
  }
  throw new Error('could not deal a round for ' + type);
}

/* ======================= FREQUENCY PLANNER ======================= */
// Special hands: rarest first when several are due in the same round.
const PRIORITY = ['tirel', 'doublerun', 'run', 'color', 'jutt'];

class Planner {
  // Every "cycle" of 100 boards contains exactly this many special hands, the rest are plain Red/Blue
  // (High Card) rounds. The 100 outcomes are shuffled, so nobody can predict what comes next.
  constructor(schedule = CONFIG.CYCLE) {
    this.cycle = schedule;
    this.bag = [];
  }
  _refill() {
    const bag = [];
    let n = 0;
    // each window the counts wobble by about +-15% so nobody can count down to the next special hand
    for (const [k, c] of Object.entries(this.cycle.counts)) { const j = Math.max(1, Math.round(c * (0.85 + Math.random() * 0.3))); for (let i = 0; i < j; i++) bag.push(k); n += j; }
    while (bag.length < this.cycle.size) bag.push(null);
    if (bag.length > this.cycle.size) bag.length = this.cycle.size;
    this.bag = shuffle(bag);
  }
  /** Returns the special hand type the next round must show, or null (plain Red/Blue round). */
  next() {
    if (!this.bag.length) this._refill();
    return this.bag.pop();
  }
  serialize() { return JSON.stringify({ bag: this.bag }); }
  restore(json) { try { const o = JSON.parse(json); this.bag = Array.isArray(o.bag) ? o.bag : []; } catch { this.bag = []; } }
}

/* ======================= STORAGE ======================= */
/**
 * Balance store interface (all methods async). Replace with your database if you like.
 *
 *   getBalance(userId)                 -> number
 *   placeBet({roomId, roundId, userId, name, option, amount})
 *        -> new balance, or null if the user has not enough coins.
 *        MUST, in ONE atomic step, deduct `amount` AND durably record the bet as "pending".
 *   settleRound({roomId, roundId, payouts: [{userId, amount}]})
 *        MUST, in ONE atomic step, credit all payouts AND clear that round's pending bets.
 *   refundPending(roomId?)             -> [{roomId, roundId, userId, name, option, amount}]
 *        MUST, in ONE atomic step, give every pending bet back (of one room, or of ALL rooms
 *        when roomId is omitted) and clear them. Used for crash recovery at server start
 *        and when a round has to be cancelled.
 *   top(n) / touch(userId, name)       -> optional (!top and display names)
 *
 * Because a bet is recorded together with the deduction, and cleared together with the
 * payout, a crash at any moment leaves the bet in "pending" -> it is refunded on next start.
 */
class MemoryStore {
  constructor(startingCoins = 10000) {
    this.start = startingCoins;
    this.users = new Map();    // userId -> { name, balance }
    this.pending = new Map();  // roomId -> [{ roundId, userId, name, option, amount }]
  }
  _changed(/* durable */) {}   // hook: FileStore writes to disk here

  _u(id, name) {
    id = String(id);
    if (!this.users.has(id)) this.users.set(id, { name: name || id, balance: this.start });
    return this.users.get(id);
  }
  async touch(id, name) {
    const u = this._u(id, name);
    if (name && u.name !== name) { u.name = name; this._changed(false); }
  }
  async getBalance(id) { return this._u(id).balance; }

  async placeBet({ roomId, roundId, userId, name, option, amount }) {
    const u = this._u(userId, name);
    if (u.balance < amount) return null;
    u.balance -= amount;
    if (!this.pending.has(roomId)) this.pending.set(roomId, []);
    this.pending.get(roomId).push({ roundId, userId: String(userId), name, option, amount });
    this._changed(true);
    return u.balance;
  }

  async settleRound({ roomId, roundId, payouts }) {
    for (const p of payouts) this._u(p.userId).balance += p.amount;
    const rest = (this.pending.get(roomId) || []).filter((b) => b.roundId !== roundId);
    if (rest.length) this.pending.set(roomId, rest); else this.pending.delete(roomId);
    this._changed(true);
  }

  async refundPending(roomId) {
    const rooms = roomId === undefined ? [...this.pending.keys()] : [roomId];
    const refunded = [];
    for (const r of rooms) {
      for (const b of this.pending.get(r) || []) {
        this._u(b.userId).balance += b.amount;
        refunded.push({ roomId: r, ...b });
      }
      this.pending.delete(r);
    }
    if (refunded.length) this._changed(true);
    return refunded;
  }

  async top(n = 10) {
    return [...this.users.entries()]
      .map(([userId, u]) => ({ userId, name: u.name, balance: u.balance }))
      .sort((a, b) => b.balance - a.balance).slice(0, n);
  }
}

/* ======================= GAME (one room) ======================= */
const fmt = (n) => Number(n).toLocaleString('en-US');

function parseAmount(s) {
  const m = /^(\d+(?:\.\d+)?)(k|m)?$/i.exec(s || '');
  if (!m) return null;
  const mult = { k: 1e3, m: 1e6 }[(m[2] || '').toLowerCase()] || 1;
  const v = Math.floor(parseFloat(m[1]) * mult + 1e-9);
  return v > 0 ? v : null;
}

/**
 * phase:  'ready'    bot is in the room but the game has not been started (!start)
 *         'betting'  bets open
 *         'dealing'  bets closed, cards dealt, payouts being settled
 *         'between'  round finished, short pause before the next round  (bot CAN be stopped now)
 *         'stopped'  bot removed from the room
 */
class RoyaleBattle {
  constructor({ roomId, send, sendTo = null, store, config = CONFIG, planner, now = () => Date.now(), onRound = null, onStopped = null }) {
    this.roomId = roomId;
    this.send = send;           // send(text) -> post into this room as the bot
    this.sendTo = sendTo || ((uid, text) => send(text));   // private reply to one user (balance etc.)
    this.store = store;
    this.cfg = config;
    this.now = now;
    this.onRound = onRound;     // optional: called after every round (logging / audit)
    this.onStopped = onStopped; // called when the bot has stopped
    this.planner = planner || new Planner(config.CYCLE);
    this.phase = 'ready';
    this.roundId = 0;
    this.deadline = null; this.last = null;   // panel info
    this.bets = new Map();      // userId -> { name, opts: { red: 500, ... } }
    this.inflight = new Set();  // bets still being written to the store
    this.stopAfterRound = false;
    this.timer = null;
  }

  /** Bot joins the room (does not start rounds yet). */
  attach() {
    this.phase = 'ready';
    this.send('🎴 Royale Battle Bot is now in this room. Type !start to begin.');
  }

  /** Start the rounds. Returns false if it is not in the 'ready' phase. */
  start() {
    if (this.phase !== 'ready' && this.phase !== 'between') return false;
    clearTimeout(this.timer);
    this._startRound();
    return true;
  }

  /**
   * Stop the bot. Allowed only when no round is running ('ready' or 'between').
   * While a round is running it is refused, unless config.QUEUE_STOP is on
   * (then the stop happens automatically when the round ends).
   * Returns { ok, queued }.
   */
  requestStop() {
    if (this.phase === 'ready' || this.phase === 'between') { this._halt(); return { ok: true }; }
    if (this.phase === 'betting' || this.phase === 'dealing') {
      if (this.cfg.QUEUE_STOP) { this.stopAfterRound = true; return { ok: false, queued: true }; }
      return { ok: false, queued: false };
    }
    return { ok: false, queued: false };
  }

  _halt() {
    clearTimeout(this.timer);
    this.phase = 'stopped';
    this.send('🛑 Royale Battle Bot stopped.');
    if (this.onStopped) this.onStopped(this);
  }

  /** Silent stop for server shutdown (no message). */
  shutdown() { clearTimeout(this.timer); this.phase = 'stopped'; }

  _startRound() {
    this.roundId++;
    this.bets = new Map();
    this.phase = 'betting';
    const c = this.cfg;
    const opts = Object.keys(c.PAYOUTS).map((k) => `${OPTION_LABEL[k]} ${c.PAYOUTS[k]}x`).join(' · ');
    this.send(
      `🎴 New board! Type !bet [option] [amount] to bet (e.g. !bet red 500).\n` +
      `Options: ${opts}\n` +
      `Jutt / Color / Run / Double Run / Tirel win whenever either hand shows it.\n` +
      `[${c.BET_SECONDS} seconds]`
    );
    this.deadline = Date.now() + c.BET_SECONDS * 1000;
    this.timer = setTimeout(() => this._closeAndDeal(), c.BET_SECONDS * 1000);
  }

  async _closeAndDeal() {
    this.phase = 'dealing'; this.deadline = null;                       // new bets are rejected from now on
    const c = this.cfg;
    try {
      await Promise.allSettled([...this.inflight]); // bets already being written still count

      const lines = [];
      for (const b of this.bets.values()) {
        const total = Object.values(b.opts).reduce((a, x) => a + x, 0);
        const parts = Object.entries(b.opts).map(([k, v]) => `${OPTION_LABEL[k]}: ${fmt(v)}`).join(', ');
        lines.push(`${b.name} has ${fmt(total)} ${c.COIN_NAME} on the table — ${parts}`);
      }
      if (lines.length) this.send(lines.join('\n'));

      let target = this.planner.next();
      if (!target && this.bets.size && Array.isArray(c.UNBET_BONUS)) {
        const betOn = new Set(); for (const b of this.bets.values()) for (const k of Object.keys(b.opts)) betOn.add(k);
        const free = Object.keys(c.CYCLE.counts).filter((k) => !betOn.has(k));
        const p = c.UNBET_BONUS[0] + Math.random() * (c.UNBET_BONUS[1] - c.UNBET_BONUS[0]);
        if (free.length && Math.random() < p) {   // rarer hands stay rarer: pick by the cycle weights
          let x = Math.random() * free.reduce((a2, k) => a2 + c.CYCLE.counts[k], 0);
          for (const k of free) { x -= c.CYCLE.counts[k]; if (x <= 0) { target = k; break; } }
          if (!target) target = free[0];
        }
      }
      const r = dealRound(target, this.recentSides || (this.recentSides = []));
      this.recentSides.unshift(r.winner); if (this.recentSides.length > 8) this.recentSides.length = 8;
      const show = (side) => `${r.hands[side].map(cardStr).join(' ')} — ${HAND_LABEL[r.evals[side].type]}`;
      const catLabel = HAND_LABEL[r.winningType];
      const specials = [...new Set([r.evals.red.type, r.evals.blue.type])].filter((t) => t !== 'high').map((t) => HAND_LABEL[t]).join(', ') || 'none (High Card)';
      const icon = r.winner === 'red' ? '🔴' : '🔵';

      // Payouts: Red / Blue pay when that side wins; every special option (Jutt, Color, Run, Double Run, Tirel) pays when ANY hand on the table is that type
      const payouts = []; const winnerLines = [];
      for (const [userId, b] of this.bets) {
        let paid = 0; const hit = [];
        for (const [opt, amount] of Object.entries(b.opts)) {
          if (opt === r.winner || (opt !== 'red' && opt !== 'blue' && (r.evals.red.type === opt || r.evals.blue.type === opt))) {
            paid += Math.floor(amount * c.PAYOUTS[opt] + 1e-9);
            hit.push(`${fmt(amount)} on ${OPTION_LABEL[opt]}`);
          }
        }
        if (paid > 0) {
          payouts.push({ userId, amount: paid });
          winnerLines.push(`- ${b.name} won ${fmt(paid)} ${c.COIN_NAME} (${hit.join(', ')})`);
        }
      }

      // Credits the winners AND clears this round's pending bets in one atomic step.
      await this.store.settleRound({ roomId: this.roomId, roundId: this.roundId, payouts });

      if (this.onRound) {
        try {
          this.onRound({
            roomId: this.roomId, roundId: this.roundId, at: this.now(), target,
            winner: r.winner, winningType: r.winningType,
            hands: { red: r.hands.red.map(cardStr), blue: r.hands.blue.map(cardStr) },
            bets: [...this.bets].map(([userId, b]) => ({ userId, name: b.name, opts: b.opts })),
            payouts,
          });
        } catch (e) { console.error('[RoyaleBattle] onRound hook failed', e); }
      }

      this.last = { at: Date.now(), roundId: this.roundId, winner: r.winner, type: r.winningType, label: catLabel,
        hands: { red: r.hands.red.map(cardStr), blue: r.hands.blue.map(cardStr) },
        handLabel: { red: HAND_LABEL[r.evals.red.type], blue: HAND_LABEL[r.evals.blue.type] },
        payouts: payouts.map((p) => ({ userId: p.userId, amount: p.amount })),
        staked: Object.fromEntries([...this.bets].map(([u, b]) => [String(u), Object.values(b.opts).reduce((a, x) => a + x, 0)])) };
      // let the panel reveal the cards one by one first, then post the result to the chat
      await new Promise((res) => setTimeout(res, 7400));
      this.send(
        `🔴 Red: ${show('red')}\n🔵 Blue: ${show('blue')}\n\n` +
        `${icon} ${OPTION_LABEL[r.winner]} wins with ${catLabel}!\n` +
        `Special hand on the table: ${specials}.` +
        (winnerLines.length ? `\n\n${winnerLines.join('\n')}` : '')
      );
    } catch (e) {
      console.error('[RoyaleBattle] round failed, refunding bets', e);
      try {
        await this.store.refundPending(this.roomId);
        this.send('⚠️ This board was cancelled because of an error. All bets were refunded.');
      } catch (e2) { console.error('[RoyaleBattle] REFUND FAILED — check the pending bets in the store', e2); }
    }

    // ---- round finished ----
    this.bets = new Map();
    this.phase = 'between'; this.deadline = Date.now() + c.RESULT_PAUSE_SECONDS * 1000;
    if (this.stopAfterRound) { this.stopAfterRound = false; this._halt(); return; }
    if (c.AUTO_NEXT) this.timer = setTimeout(() => this._startRound(), c.RESULT_PAUSE_SECONDS * 1000);
    else { this.deadline = null; this.betweenAt = Date.now(); this.send('Type !start to start board.'); }
  }

  /* ---- player commands (!bet, !balance, !top) ---- */
  async handleMessage(userId, userName, text) {
    const t = String(text || '').trim();
    if (!t.startsWith('!') || this.phase === 'stopped') return;
    const [cmd, ...rest] = t.split(/\s+/);
    if (this.store.touch) await this.store.touch(userId, userName);
    switch (cmd.toLowerCase()) {
      case '!bet': return this._bet(userId, userName, rest);
      case '!balance': case '!bal': {
        const b = await this.store.getBalance(userId);
        return this.sendTo(userId, `Your balance: ${fmt(b)} ${this.cfg.COIN_NAME}`);
      }
      case '!top': {
        if (!this.store.top) return;
        const rows = await this.store.top(10);
        return this.sendTo(userId, '🏆 Top players\n' +
          rows.map((x, i) => `${i + 1}. ${x.name} — ${fmt(x.balance)}`).join('\n'));
      }
    }
  }

  async _bet(userId, userName, args) {
    const c = this.cfg;
    if (this.phase === 'ready') return this.sendTo(userId, `The game has not started yet. Type !start to begin.`);
    if (this.phase !== 'betting') return this.sendTo(userId, this.phase === 'between' || this.phase === 'ready' ? 'Type !start to start board.' : 'Betting is closed.');
    if (args.length < 2) return this.send(`${userName}, usage: !bet [option] [amount] (e.g. !bet red 500)`);

    const amount = parseAmount(args[args.length - 1]);
    const opt = OPTION_ALIASES[args.slice(0, -1).join('').toLowerCase()];
    if (!opt) return this.send(`${userName}, unknown option. Use: Red, Blue, Jutt, Color, Run, Double Run, Tirel.`);
    if (!amount) return this.send(`${userName}, invalid amount.`);
    if (amount < c.MIN_BET) return this.send(`${userName}, minimum bet is ${fmt(c.MIN_BET)}.`);
    if (c.MAX_BET && amount > c.MAX_BET) return this.send(`${userName}, maximum bet is ${fmt(c.MAX_BET)}.`);

    this._res = this._res || new Map();
    const cur = Object.values((this.bets.get(String(userId)) || { opts: {} }).opts).reduce((a, x) => a + x, 0) + (this._res.get(String(userId)) || 0);
    const lim = this.limit || c.MAX_TOTAL;
    if (lim && cur + amount > lim) return this.sendTo(userId, `Maximum ${fmt(lim)} ${c.COIN_NAME} per board (you have ${fmt(cur)} on this board).`);

    this._res.set(String(userId), (this._res.get(String(userId)) || 0) + amount);
    const rid = this.roundId;
    const job = (async () => {
      // Deducts the coins AND records the bet as pending, atomically.
      const left = await this.store.placeBet({
        roomId: this.roomId, roundId: rid, userId: String(userId), name: userName, option: opt, amount,
      });
      if (left === null) return this.sendTo(userId, `Not enough ${c.COIN_NAME}.`);
      const b = this.bets.get(String(userId)) || { name: userName, opts: {} };
      b.opts[opt] = (b.opts[opt] || 0) + amount;
      this.bets.set(String(userId), b);
      const tot = Object.values(b.opts).reduce((a, x) => a + x, 0), parts = Object.entries(b.opts).map(([k, v]) => `${OPTION_LABEL[k]}: ${fmt(v)}`).join(', ');
      this.send(`✅ ${userName} bet ${fmt(amount)} on ${OPTION_LABEL[opt]}`);
      this.send(`${userName} has ${fmt(tot)} ${c.COIN_NAME} on the table — ${parts}`);
      this.sendTo(userId, `Your balance: ${fmt(left)} ${c.COIN_NAME}`);
    })();
    this.inflight.add(job);
    try { await job; } finally { this.inflight.delete(job); this._res.set(String(userId), Math.max(0, (this._res.get(String(userId)) || 0) - amount)); }
  }
}

/* ======================= ROOM MANAGER (admin commands) ======================= */
/**
 * Admin commands:
 *   /bot royalebattle   -> the bot joins the room (ready, not started)
 *   !start              -> starts the rounds
 *   /bot stop           -> removes the bot; refused while a round is running, works once the round has ended
 * Everything else (!bet, !balance, !top) goes to the room's game.
 */
class RoyaleBattleManager {
  /**
   * @param send     (roomId, text) => post a message into that room as the bot
   * @param store    balance store (see MemoryStore for the interface)
   * @param isAdmin  (user, roomId) => boolean | Promise<boolean>   default: user.isAdmin
   * @param plannerFile  optional path; keeps the hand-frequency plan across restarts
   */
  constructor({ send, sendTo = null, store, config = CONFIG, isAdmin = (u) => !!(u && u.isAdmin), onRound = null, plannerFile = null, now = () => Date.now() }) {
    this.send = send; this.sendTo = sendTo; this.store = store; this.cfg = config; this.isAdmin = isAdmin;
    this.onRound = onRound; this.plannerFile = plannerFile; this.now = now;
    this.rooms = new Map();   // roomId -> RoyaleBattle
    this.savedPlans = {};
    if (plannerFile) {
      try { this.savedPlans = JSON.parse(require('fs').readFileSync(plannerFile, 'utf8')); } catch (e) { /* first run */ }
    }
  }

  /** Call ONCE at server start, before handling messages. Refunds the bets of any round that was interrupted. */
  async init() {
    const refunded = await this.store.refundPending();
    if (refunded.length) {
      console.log(`[RoyaleBattle] crash recovery: refunded ${refunded.length} bet(s)`);
      if (this.cfg.NOTIFY_REFUNDS) {
        for (const roomId of new Set(refunded.map((b) => b.roomId))) {
          this.send(roomId, '⚠️ The server restarted during a round. All bets of that round were refunded automatically.');
        }
      }
    }
    return refunded;
  }

  async handleMessage(roomId, user, text) {
    const t = String(text || '').trim().replace(/\s+/g, ' ');
    const low = t.toLowerCase();
    const game = this.rooms.get(roomId);
    const say = (m) => this.send(roomId, m);
    const admin = async () => !!(await this.isAdmin(user, roomId));

    if (low === '/bot royalebattle') {
      if (!(await admin())) return say('Only admins can add the bot to a room.');
      if (game) return say('Royale Battle Bot is already in this room.');
      return this._create(roomId).attach();
    }

    if (!game) return;   // no Royale Battle bot in this room: ignore everything else (other bots may use these commands)

    if (low === '/bot stop') {
      if (!(await admin())) return say('Only admins can stop the bot.');
      const r = game.requestStop();
      if (r.queued) return say('⏳ A round is running. The bot will stop when this round ends.');
      if (!r.ok) return say('⛔ A round is running — the bot cannot be stopped now. Try /bot stop again after the round ends.');
      return;   // stopped (game.onStopped already removed the room)
    }

    if (low === '!start') {
      if (this.cfg.START_ADMIN_ONLY && !(await admin())) return say('Only admins can start the game.');
      if (!game.start()) return say('The game is already running.');
      return;
    }

    return game.handleMessage(user.id, user.name, t);
  }

  _create(roomId) {
    const planner = new Planner(this.cfg.CYCLE);
    if (this.savedPlans[roomId]) { try { planner.bag = (Array.isArray(this.savedPlans[roomId].bag) && this.savedPlans[roomId].sig === JSON.stringify(this.cfg.CYCLE)) ? this.savedPlans[roomId].bag : []; } catch (e) { /* ignore */ } }
    const game = new RoyaleBattle({
      roomId, store: this.store, config: this.cfg, planner, now: this.now, onRound: this.onRound,
      send: (text) => this.send(roomId, text),
      sendTo: this.sendTo ? (uid, text) => this.sendTo(roomId, uid, text) : null,
      onStopped: () => this.rooms.delete(roomId),
    });
    this.rooms.set(roomId, game);
    return game;
  }

  savePlanners() {
    if (!this.plannerFile) return;
    for (const [roomId, g] of this.rooms) this.savedPlans[roomId] = { bag: g.planner.bag, sig: JSON.stringify(this.cfg.CYCLE) };
    require('fs').writeFileSync(this.plannerFile, JSON.stringify(this.savedPlans));
  }

  /** Clean server shutdown: stop all timers, save the plan, refund any bets of a round in progress. */
  async shutdown() {
    this.savePlanners();
    for (const g of this.rooms.values()) g.shutdown();
    await this.store.refundPending();
  }
}

module.exports = {
  RoyaleBattle, RoyaleBattleManager, MemoryStore, Planner,
  dealRound, evaluate, compareHands, CONFIG, cardStr,
};
