/* MigV33 chess engine: full rules (castling, en passant, promotion, check, mate, stalemate, 50-move,
   repetition, insufficient material), SAN, and a small alpha-beta bot. Works in Node and in the browser.
   Squares: 0..63, a8 = 0, h8 = 7, a1 = 56, h1 = 63. Pieces: PNBRQK = white, pnbrqk = black, '' = empty. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.ChessEngine = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const isW = p => p < 'a';
  const NO = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const KO = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const BD = [[-1, -1], [-1, 1], [1, -1], [1, 1]], RD = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const sqName = s => 'abcdefgh'[s & 7] + (8 - (s >> 3));
  const parseSq = n => (8 - +n[1]) * 8 + 'abcdefgh'.indexOf(n[0]);

  function fromFEN(fen) {
    const p = String(fen || START).trim().split(/\s+/), b = [];
    for (const ch of p[0]) { if (ch === '/') continue; if (ch >= '1' && ch <= '8') for (let i = 0; i < +ch; i++) b.push(''); else b.push(ch); }
    if (b.length !== 64) throw new Error('bad FEN');
    const s = { b, t: p[1] === 'b' ? 'b' : 'w', c: p[2] && p[2] !== '-' ? p[2] : '-', ep: p[3] && p[3] !== '-' ? parseSq(p[3]) : -1, hm: +p[4] || 0, fn: +p[5] || 1, keys: [] };
    s.keys.push(key(s)); return s;
  }
  function toFEN(s) {
    let o = '';
    for (let r = 0; r < 8; r++) { let e = 0; for (let f = 0; f < 8; f++) { const x = s.b[r * 8 + f]; if (!x) e++; else { if (e) { o += e; e = 0; } o += x; } } if (e) o += e; if (r < 7) o += '/'; }
    return `${o} ${s.t} ${s.c} ${s.ep >= 0 ? sqName(s.ep) : '-'} ${s.hm} ${s.fn}`;
  }
  const clone = s => ({ b: s.b.slice(), t: s.t, c: s.c, ep: s.ep, hm: s.hm, fn: s.fn, keys: s.keys.slice() });
  function key(s) {
    let ep = '-';
    if (s.ep >= 0) { const w = s.t === 'w', P = w ? 'P' : 'p', r = s.ep >> 3, f = s.ep & 7, pr = w ? r + 1 : r - 1; if ((f > 0 && s.b[pr * 8 + f - 1] === P) || (f < 7 && s.b[pr * 8 + f + 1] === P)) ep = s.ep; }
    return s.b.map(x => x || '.').join('') + s.t + s.c + ep;
  }

  function attacked(b, sq, by) {
    const r = sq >> 3, f = sq & 7, w = by === 'w';
    const pr = w ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8) { const P = w ? 'P' : 'p'; if (f > 0 && b[pr * 8 + f - 1] === P) return true; if (f < 7 && b[pr * 8 + f + 1] === P) return true; }
    const Nn = w ? 'N' : 'n';
    for (let i = 0; i < 8; i++) { const rr = r + NO[i][0], ff = f + NO[i][1]; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === Nn) return true; }
    const Kk = w ? 'K' : 'k';
    for (let i = 0; i < 8; i++) { const rr = r + KO[i][0], ff = f + KO[i][1]; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === Kk) return true; }
    const B = w ? 'B' : 'b', R = w ? 'R' : 'r', Q = w ? 'Q' : 'q';
    for (let i = 0; i < 4; i++) { let rr = r + BD[i][0], ff = f + BD[i][1]; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const x = b[rr * 8 + ff]; if (x) { if (x === B || x === Q) return true; break; } rr += BD[i][0]; ff += BD[i][1]; } }
    for (let i = 0; i < 4; i++) { let rr = r + RD[i][0], ff = f + RD[i][1]; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const x = b[rr * 8 + ff]; if (x) { if (x === R || x === Q) return true; break; } rr += RD[i][0]; ff += RD[i][1]; } }
    return false;
  }

  function pseudo(s) {
    const b = s.b, w = s.t === 'w', out = [], en = w ? 'b' : 'w';
    for (let sq = 0; sq < 64; sq++) {
      const p = b[sq]; if (!p || isW(p) !== w) continue;
      const r = sq >> 3, f = sq & 7, k = p.toLowerCase();
      if (k === 'p') {
        const dir = w ? -1 : 1, startR = w ? 6 : 1, promoR = w ? 0 : 7, nr = r + dir;
        if (nr < 0 || nr > 7) continue;
        const one = nr * 8 + f;
        const add = (t, fl) => { if (nr === promoR) for (const x of ['q', 'r', 'b', 'n']) out.push({ f: sq, t, p: x, fl }); else out.push({ f: sq, t, p: '', fl }); };
        if (!b[one]) { add(one, 'n'); if (r === startR && !b[one + dir * 8]) out.push({ f: sq, t: one + dir * 8, p: '', fl: 'd' }); }
        for (const df of [-1, 1]) { const ff = f + df; if (ff < 0 || ff > 7) continue; const t = nr * 8 + ff, x = b[t]; if (x && isW(x) !== w) add(t, 'c'); else if (!x && t === s.ep) out.push({ f: sq, t, p: '', fl: 'e' }); }
      } else if (k === 'n' || k === 'k') {
        const O = k === 'n' ? NO : KO;
        for (let i = 0; i < 8; i++) { const rr = r + O[i][0], ff = f + O[i][1]; if (rr < 0 || rr > 7 || ff < 0 || ff > 7) continue; const t = rr * 8 + ff, x = b[t]; if (!x) out.push({ f: sq, t, p: '', fl: 'n' }); else if (isW(x) !== w) out.push({ f: sq, t, p: '', fl: 'c' }); }
        if (k === 'k' && s.c !== '-') {
          if (w && sq === 60) {
            if (s.c.includes('K') && b[63] === 'R' && !b[61] && !b[62] && !attacked(b, 60, en) && !attacked(b, 61, en) && !attacked(b, 62, en)) out.push({ f: 60, t: 62, p: '', fl: 'K' });
            if (s.c.includes('Q') && b[56] === 'R' && !b[57] && !b[58] && !b[59] && !attacked(b, 60, en) && !attacked(b, 59, en) && !attacked(b, 58, en)) out.push({ f: 60, t: 58, p: '', fl: 'Q' });
          } else if (!w && sq === 4) {
            if (s.c.includes('k') && b[7] === 'r' && !b[5] && !b[6] && !attacked(b, 4, en) && !attacked(b, 5, en) && !attacked(b, 6, en)) out.push({ f: 4, t: 6, p: '', fl: 'K' });
            if (s.c.includes('q') && b[0] === 'r' && !b[1] && !b[2] && !b[3] && !attacked(b, 4, en) && !attacked(b, 3, en) && !attacked(b, 2, en)) out.push({ f: 4, t: 2, p: '', fl: 'Q' });
          }
        }
      } else {
        const D = k === 'b' ? BD : k === 'r' ? RD : BD.concat(RD);
        for (let i = 0; i < D.length; i++) { let rr = r + D[i][0], ff = f + D[i][1]; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const t = rr * 8 + ff, x = b[t]; if (!x) out.push({ f: sq, t, p: '', fl: 'n' }); else { if (isW(x) !== w) out.push({ f: sq, t, p: '', fl: 'c' }); break; } rr += D[i][0]; ff += D[i][1]; } }
      }
    }
    return out;
  }

  function make(s, m) {
    const b = s.b, p = b[m.f], w = s.t === 'w';
    const u = { m, p, cap: '', capSq: m.t, c: s.c, ep: s.ep, hm: s.hm, fn: s.fn };
    if (m.fl === 'e') { u.capSq = m.t + (w ? 8 : -8); u.cap = b[u.capSq]; b[u.capSq] = ''; } else u.cap = b[m.t];
    b[m.t] = m.p ? (w ? m.p.toUpperCase() : m.p) : p; b[m.f] = '';
    if (m.fl === 'K') { b[m.t - 1] = b[m.t + 1]; b[m.t + 1] = ''; } else if (m.fl === 'Q') { b[m.t + 1] = b[m.t - 2]; b[m.t - 2] = ''; }
    if (s.c !== '-') {
      let c = s.c;
      if (p === 'K') c = c.replace(/[KQ]/g, ''); else if (p === 'k') c = c.replace(/[kq]/g, '');
      for (const q of [m.f, m.t]) { if (q === 63) c = c.replace('K', ''); else if (q === 56) c = c.replace('Q', ''); else if (q === 7) c = c.replace('k', ''); else if (q === 0) c = c.replace('q', ''); }
      s.c = c || '-';
    }
    s.ep = m.fl === 'd' ? (m.f + m.t) >> 1 : -1;
    s.hm = (p === 'P' || p === 'p' || u.cap) ? 0 : s.hm + 1;
    if (!w) s.fn++;
    s.t = w ? 'b' : 'w';
    s.keys.push(key(s));
    return u;
  }
  function unmake(s, u) {
    const m = u.m, b = s.b;
    s.t = s.t === 'w' ? 'b' : 'w';
    b[m.f] = u.p; b[m.t] = m.fl === 'e' ? '' : u.cap;
    if (m.fl === 'e') b[u.capSq] = u.cap;
    if (m.fl === 'K') { b[m.t + 1] = b[m.t - 1]; b[m.t - 1] = ''; } else if (m.fl === 'Q') { b[m.t - 2] = b[m.t + 1]; b[m.t + 1] = ''; }
    s.c = u.c; s.ep = u.ep; s.hm = u.hm; s.fn = u.fn; s.keys.pop();
  }
  const kingSq = (s, color) => s.b.indexOf(color === 'w' ? 'K' : 'k');
  function inCheck(s, color) { color = color || s.t; const k = kingSq(s, color); return k >= 0 && attacked(s.b, k, color === 'w' ? 'b' : 'w'); }
  function moves(s) {
    const out = [], mover = s.t, en = mover === 'w' ? 'b' : 'w', K = mover === 'w' ? 'K' : 'k';
    for (const m of pseudo(s)) {
      const u = make(s, m), k = s.b.indexOf(K);
      if (!(k >= 0 && attacked(s.b, k, en))) out.push(m);
      unmake(s, u);
    }
    return out;
  }
  function insufficient(s) {
    const minors = []; let sqs = [];
    for (let i = 0; i < 64; i++) { const p = s.b[i]; if (!p) continue; const k = p.toLowerCase(); if (k === 'k') continue; if (k === 'p' || k === 'r' || k === 'q') return false; minors.push(k); sqs.push(i); }
    if (minors.length <= 1) return true;
    if (minors.every(k => k === 'b')) { const col = sqs.map(i => ((i >> 3) + (i & 7)) & 1); return col.every(c => c === col[0]); }
    return false;
  }
  function status(s, list) {
    list = list || moves(s);
    if (!list.length) return inCheck(s) ? { over: true, result: 'checkmate', winner: s.t === 'w' ? 'b' : 'w' } : { over: true, result: 'stalemate', winner: '' };
    if (insufficient(s)) return { over: true, result: 'insufficient', winner: '' };
    if (s.hm >= 100) return { over: true, result: 'fifty', winner: '' };
    const k = s.keys[s.keys.length - 1]; let n = 0; for (const x of s.keys) if (x === k) n++;
    if (n >= 3) return { over: true, result: 'threefold', winner: '' };
    return { over: false, result: '', winner: '' };
  }
  function san(s, m, list) {
    list = list || moves(s);
    const p = s.b[m.f], k = p.toLowerCase();
    let o = '';
    if (m.fl === 'K') o = 'O-O'; else if (m.fl === 'Q') o = 'O-O-O';
    else {
      const cap = m.fl === 'c' || m.fl === 'e';
      if (k === 'p') { if (cap) o += 'abcdefgh'[m.f & 7] + 'x'; o += sqName(m.t); if (m.p) o += '=' + m.p.toUpperCase(); }
      else {
        o += k.toUpperCase();
        const others = list.filter(x => !(x.f === m.f && x.p === m.p) && x.t === m.t && s.b[x.f] === p);
        if (others.length) { const sameF = others.some(x => (x.f & 7) === (m.f & 7)), sameR = others.some(x => (x.f >> 3) === (m.f >> 3)); if (!sameF) o += 'abcdefgh'[m.f & 7]; else if (!sameR) o += 8 - (m.f >> 3); else o += sqName(m.f); }
        if (cap) o += 'x'; o += sqName(m.t);
      }
    }
    const c = clone(s); make(c, m); const st = status(c);
    if (st.result === 'checkmate') o += '#'; else if (inCheck(c)) o += '+';
    return o;
  }
  function find(s, from, to, promo, list) {
    list = list || moves(s);
    return list.find(m => m.f === from && m.t === to && (m.p || '') === (promo || '')) || (promo ? null : list.find(m => m.f === from && m.t === to && m.p === 'q') && null);
  }
  function perft(s, d) { if (d === 0) return 1; const l = moves(s); if (d === 1) return l.length; let n = 0; for (const m of l) { const u = make(s, m); n += perft(s, d - 1); unmake(s, u); } return n; }

  /* ---------------- bot ---------------- */
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  const PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    ke: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
  };
  function evaluate(s) {  // score from the point of view of the side to move
    let sc = 0, queens = 0;
    for (let i = 0; i < 64; i++) if (s.b[i] === 'Q' || s.b[i] === 'q') queens++;
    for (let i = 0; i < 64; i++) {
      const p = s.b[i]; if (!p) continue;
      const w = isW(p), k = p.toLowerCase(), idx = w ? i : i ^ 56;
      let v = VAL[k] + (k === 'k' ? (queens === 0 ? PST.ke[idx] : PST.k[idx]) : PST[k][idx]);
      sc += w ? v : -v;
    }
    return s.t === 'w' ? sc : -sc;
  }
  class Timeout { }
  function search(s0, opt) {
    opt = opt || {};
    const s = clone(s0), maxD = opt.depth || 3, ms = opt.ms || 800, noise = opt.noise || 0, t0 = Date.now();
    let nodes = 0;
    const order = list => {
      for (const m of list) { const tgt = s.b[m.t], mv = VAL[s.b[m.f].toLowerCase()]; m.o = (tgt || m.fl === 'e' ? 10000 + (tgt ? VAL[tgt.toLowerCase()] * 10 : 1000) - mv : 0) + (m.p ? 9000 + VAL[m.p] : 0); }
      list.sort((a, b) => b.o - a.o);
    };
    const q = (alpha, beta, ply) => {
      if ((++nodes & 1023) === 0 && Date.now() - t0 > ms) throw new Timeout();
      const stand = evaluate(s); if (stand >= beta) return beta; if (stand > alpha) alpha = stand;
      if (ply > 6) return alpha;
      const list = moves(s).filter(m => m.fl === 'c' || m.fl === 'e' || m.p); order(list);
      for (const m of list) { const u = make(s, m); const v = -q(-beta, -alpha, ply + 1); unmake(s, u); if (v >= beta) return beta; if (v > alpha) alpha = v; }
      return alpha;
    };
    const rep = () => { const k = s.keys[s.keys.length - 1]; let n = 0; const lim = s.keys.length - 1 - s.hm; for (let i = s.keys.length - 1; i >= 0 && i >= lim; i--) if (s.keys[i] === k) n++; return n; };
    const nm = (d, alpha, beta, ply) => {
      if ((++nodes & 1023) === 0 && Date.now() - t0 > ms) throw new Timeout();
      if (ply > 0 && (s.hm >= 100 || rep() >= 2)) return 0;
      const list = moves(s);
      if (!list.length) return inCheck(s) ? -30000 + ply : 0;
      if (d <= 0) return q(alpha, beta, 0);
      order(list);
      for (const m of list) { const u = make(s, m); const v = -nm(d - 1, -beta, -alpha, ply + 1); unmake(s, u); if (v >= beta) return beta; if (v > alpha) alpha = v; }
      return alpha;
    };
    const root = moves(s); if (!root.length) return null;
    if (root.length === 1) return { m: root[0], score: 0, depth: 0, nodes: 0 };
    let best = root[0], bestScore = -Infinity, doneD = 0;
    for (let d = 1; d <= maxD; d++) {
      try {
        order(root);
        let alpha = -Infinity, cur = null, curScore = -Infinity; const scores = [];
        for (const m of root) {
          const u = make(s, m); let v = -nm(d - 1, -Infinity, noise ? Infinity : -alpha, 1); unmake(s, u);
          if (noise) v += (Math.random() * 2 - 1) * noise;
          scores.push([m, v]);
          if (v > curScore) { curScore = v; cur = m; } if (v > alpha) alpha = v;
        }
        best = cur; bestScore = curScore; doneD = d;
        if (Math.abs(curScore) > 29000) break;
      } catch (e) { if (e instanceof Timeout) break; throw e; }
    }
    return { m: best, score: bestScore, depth: doneD, nodes };
  }
  const LEVELS = { easy: { depth: 1, ms: 200, noise: 90, blunder: 0.22 }, medium: { depth: 3, ms: 700, noise: 18, blunder: 0 }, hard: { depth: 6, ms: 1800, noise: 0, blunder: 0 } };
  function botMove(s, level) {
    const L = LEVELS[level] || LEVELS.medium, list = moves(s); if (!list.length) return null;
    if (L.blunder && Math.random() < L.blunder) return list[Math.floor(Math.random() * list.length)];
    const r = search(s, L); return r ? r.m : list[0];
  }
  return { START, fromFEN, toFEN, clone, moves, make, unmake, inCheck, status, san, sqName, parseSq, attacked, perft, find, search, evaluate, botMove, LEVELS, insufficient, isW };
});
