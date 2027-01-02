/* MigV33 Fun Zone: Chess. Loaded only when the player opens Chess. Uses the globals of the main app ($, tx, me, toast, esc, col, FZ). */
(function () {
  if (window.CHESS) return;
  const E = window.ChessEngine;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TH = {
    royal: ['Royal Blue', '#eaf0fb', '#5f82c6'], coral: ['Coral', '#fde9df', '#dd7a5f'], amethyst: ['Amethyst', '#efe9fa', '#8a70c8'],
    walnut: ['Walnut', '#f1dcb7', '#b0804f'], lagoon: ['Lagoon', '#def0eb', '#3f9a8c'], rose: ['Rose', '#fbe6ea', '#c9768b'], midnight: ['Midnight', '#9aa6bf', '#3b4660']
  };
  const TCS = [['1+0', 'Bullet', '1 min'], ['3+0', 'Blitz', '3 min'], ['3+2', 'Blitz', '3 | 2'], ['5+0', 'Blitz', '5 min'], ['10+0', 'Rapid', '10 min'], ['15+10', 'Rapid', '15 | 10'], ['30+0', 'Classical', '30 min']];
  const LV = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const PN = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
  const lsGet = (k, d) => { try { return localStorage.getItem(k) || d } catch { return d } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v) } catch { } };
  const C = { tab: lsGet('chtab', 'online'), theme: TH[lsGet('chth', 'royal')] ? lsGet('chth', 'royal') : 'royal', tc: lsGet('chtc', '5+0'), col: 'r', lvl: lsGet('chlv', 'medium'), bcol: 'w', lobby: { open: [], live: [] }, me: { r: 1200, w: 0, l: 0, d: 0 }, view: null, local: null, sel: -1, flip: null, top: null, clk: null, cache: {}, worker: null, busy: false, showTop: false, themeOpen: false, pz: null, puz: null, deck: {}, fen: '', fcol: 'w' };
  const EG = [['King + Queen vs King', '4k3/8/8/8/8/8/3Q4/4K3 w - - 0 1', 'Checkmate before the 50-move rule ends the game'], ['King + Rook vs King', '4k3/8/8/8/8/8/3R4/4K3 w - - 0 1', 'Use the box method to drive the king back'], ['Two Bishops vs King', '4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1', 'The bishop pair can force mate in a corner'], ['King + Pawn vs King', '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', 'Use the opposition and promote the pawn'], ['Lucena position', '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', 'Build a bridge to promote with the rook']];
  const pst = () => { try { return Object.assign({ s: 0, k: 0, b: 0 }, JSON.parse(lsGet('chpz', '{}'))); } catch { return { s: 0, k: 0, b: 0 }; } };
  const pstSave = o => lsSet('chpz', JSON.stringify(o));

  /* ---------- pieces (own drawings) ---------- */
  const SYM = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="chx-p" viewBox="0 0 45 45"><path class="chx-f" d="M12 39V36.5C12 33.5 14.2 31.5 16.6 30.3C16.9 27.8 18 26.2 19.6 25.2V24H17.5V21.2H20C18 20 17 18.2 17 16A5.5 5.5 0 1 1 28 16C28 18.2 27 20 25 21.2H27.5V24H25.4V25.2C27 26.2 28.1 27.8 28.4 30.3C30.8 31.5 33 33.5 33 36.5V39Z"/></symbol>
<symbol id="chx-r" viewBox="0 0 45 45"><path class="chx-f" d="M11 39V35.5H13V32H15.5L16.5 19.5H14V10H18.5V13H20.5V10H24.5V13H26.5V10H31V19.5H28.5L29.5 32H32V35.5H34V39Z"/><path class="chx-d" d="M16.5 19.5H28.5M15.5 32H29.5"/></symbol>
<symbol id="chx-b" viewBox="0 0 45 45"><path class="chx-f" d="M12 39V36.2C12 35 13 34.3 14.2 34.3C17 34.3 18.8 33.4 19.6 31.4C16.3 29.4 14.8 26.4 14.8 23.3C14.8 19.6 17.6 16.4 20.3 14.6A2.7 2.7 0 1 1 24.7 14.6C27.4 16.4 30.2 19.6 30.2 23.3C30.2 26.4 28.7 29.4 25.4 31.4C26.2 33.4 28 34.3 30.8 34.3C32 34.3 33 35 33 36.2V39Z"/><path class="chx-d" d="M20.4 25L24.6 20M16.5 34.3H28.5"/></symbol>
<symbol id="chx-n" viewBox="0 0 45 45"><path class="chx-f" d="M11.5 39V36.4C11.5 34.6 12.8 33.6 14.4 33.4C14.5 30.4 15.4 28.4 16.8 27.2L10 28.6C8.6 28.9 8.2 27 8.8 25.6L11.8 19.8C13 17.6 14.6 15.4 16.4 13.6L15.6 8.4L19.8 11.2C22 10 25 9.6 27.6 10.6C33 12.6 35 18.6 35 24.2V33.4C36.4 33.7 37.6 34.7 37.6 36.4V39Z"/><circle class="chx-df" cx="17.6" cy="17.2" r="1.3"/><path class="chx-d" d="M10.2 25.6L11.2 25.4"/></symbol>
<symbol id="chx-q" viewBox="0 0 45 45"><path class="chx-f" d="M10 39V36H12L10 16.5L16.5 25L17 11.5L21 23.5L22.5 10L24 23.5L28 11.5L28.5 25L35 16.5L33 36H35V39Z"/><circle class="chx-f" cx="10" cy="15.2" r="2.2"/><circle class="chx-f" cx="17" cy="10.4" r="2.2"/><circle class="chx-f" cx="22.5" cy="8.6" r="2.2"/><circle class="chx-f" cx="28" cy="10.4" r="2.2"/><circle class="chx-f" cx="35" cy="15.2" r="2.2"/><path class="chx-d" d="M12.5 32.4H32.5"/></symbol>
<symbol id="chx-k" viewBox="0 0 45 45"><path class="chx-f" d="M11.5 39V36C11.5 34.6 12.6 33.8 14 33.6C12.6 31.8 11.8 29.8 11.8 27.6C11.8 22.6 16.3 19.6 22.5 19.6C28.7 19.6 33.2 22.6 33.2 27.6C33.2 29.8 32.4 31.8 31 33.6C32.4 33.8 33.5 34.6 33.5 36V39Z"/><path class="chx-f" d="M20.8 4.5H24.2V8H27.6V11.4H24.2V17.6H20.8V11.4H17.4V8H20.8Z"/><path class="chx-d" d="M13.6 33.4H31.4"/></symbol>
</defs></svg>`;
  const pcs = (p, cls) => `<svg class="chx-pc ${isW(p) ? 'chx-cw' : 'chx-cb'} ${cls || ''}" viewBox="0 0 45 45" aria-label="${isW(p) ? 'White' : 'Black'} ${PN[p.toLowerCase()]}"><use href="#chx-${p.toLowerCase()}"/></svg>`;
  const isW = p => p < 'a';

  /* ---------- styles ---------- */
  const CSS = `
.chx{padding:4px 12px 22px;color:var(--tx)}
.chx *{box-sizing:border-box}
.chx-top{display:flex;align-items:center;gap:10px;padding:6px 2px 10px}
.chx-top b{font-size:18px;flex:1}
.chx-top .o,.chx button.chx-b{cursor:pointer}
.chx-tabs{display:flex;gap:6px;background:var(--sf2,#f3f6fa);padding:4px;border-radius:14px;margin-bottom:12px}
.chx-tabs span{flex:1;text-align:center;padding:9px 6px;border-radius:11px;font-weight:700;font-size:14px;cursor:pointer;color:var(--mu)}
.chx-tabs span.on{background:var(--sf,#fff);color:var(--tx);box-shadow:0 1px 6px rgba(20,40,80,.14)}
.chx-card{background:var(--sf,#fff);border:1px solid var(--ln,#d5dde8);border-radius:16px;padding:14px;margin-bottom:12px}
.chx-card h4{margin:0 0 10px;font-size:15px}
.chx-lb{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mu);margin:2px 0 7px;font-weight:700}
.chx-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
.chx-tc{border:1.5px solid var(--ln,#d5dde8);background:var(--sf,#fff);border-radius:12px;padding:9px 4px;text-align:center;cursor:pointer;color:var(--tx)}
.chx-tc b{display:block;font-size:16px}.chx-tc small{color:var(--mu);font-size:11px}
.chx-tc.on{border-color:#385ba9;background:rgba(56,91,169,.12)}
.chx-seg{display:flex;gap:6px;margin-bottom:12px}
.chx-seg span{flex:1;text-align:center;padding:10px 4px;border-radius:12px;border:1.5px solid var(--ln,#d5dde8);cursor:pointer;font-weight:700;font-size:14px;background:var(--sf,#fff)}
.chx-seg span.on{border-color:#385ba9;background:rgba(56,91,169,.12);color:#385ba9}
html[data-theme=dark] .chx-seg span.on{color:#a9bdf5}
.chx button.chx-go{display:block!important;width:100%!important;border:0;border-radius:14px;padding:13px;font-size:16px;font-weight:800;color:#fff;background:#385ba9;box-shadow:0 8px 20px rgba(56,91,169,.28);cursor:pointer}
.chx button.chx-go:active{transform:scale(.98)}
.chx button.chx-b{border:1.5px solid var(--ln,#d5dde8);background:var(--sf,#fff);color:var(--tx);border-radius:12px;padding:9px 12px;font-weight:700;font-size:14px}
.chx button.chx-b.d{color:#c0392b}
.chx-row{display:flex;align-items:center;gap:10px;padding:10px 2px;border-top:1px solid var(--ln,#d5dde8)}
.chx-row:first-of-type{border-top:0}
.chx-row .g{flex:1;min-width:0}.chx-row .g small{color:var(--mu);display:block}
.chx-av{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:800;flex:none}
.chx-mu{color:var(--mu);font-size:13px}
.chx-sw{display:flex;gap:9px;flex-wrap:wrap;align-items:center}
.chx-sw i{width:34px;height:34px;border-radius:10px;cursor:pointer;border:2px solid transparent;overflow:hidden;position:relative;display:block;background:linear-gradient(135deg,var(--a) 50%,var(--b) 50%);box-shadow:0 1px 4px rgba(0,0,0,.2)}
.chx-sw i.on{border-color:#385ba9;box-shadow:0 0 0 2px #fff,0 0 0 4px #385ba9}
.chx-bar{display:flex;align-items:center;gap:10px;padding:7px 2px}
.chx-bar .nm{font-weight:800;font-size:15px;line-height:1.15}
.chx-bar .nm small{font-weight:600;color:var(--mu);margin-left:4px}
.chx-bar .cap{height:18px;display:flex;align-items:center;margin-top:2px;min-height:18px}
.chx-bar .cap svg{width:18px;height:18px;margin-right:-7px}
.chx-bar .cap em{font-style:normal;font-size:12px;font-weight:700;color:var(--mu);margin-left:12px}
.chx-clk{margin-left:auto;font-variant-numeric:tabular-nums;font-weight:800;font-size:20px;padding:5px 11px;border-radius:10px;background:var(--sf2,#eef2f7);min-width:76px;text-align:center}
.chx-clk.on{background:#1f2a44;color:#fff}.chx-clk.low{background:#c0392b;color:#fff}
.chx-bw{position:relative;width:100%;max-width:560px;margin:0 auto}
.chx-b8{position:relative;display:grid;grid-template-columns:repeat(8,1fr);aspect-ratio:1;border-radius:10px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 10px 26px rgba(20,35,70,.22)}
.chx-sq{position:relative;background:var(--cl);display:block;min-width:0}
.chx-sq.d{background:var(--cd)}
.chx-sq.lm::before,.chx-sq.sl::before{content:"";position:absolute;inset:0;background:rgba(255,205,30,.5)}
.chx-sq.sl::before{background:rgba(255,205,30,.72)}
.chx-sq.ck::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,40,40,.95) 0,rgba(255,40,40,.55) 42%,rgba(255,40,40,0) 72%)}
.chx-pc{position:absolute;inset:3%;width:94%;height:94%;z-index:2;pointer-events:none;filter:drop-shadow(0 1.5px 1px rgba(0,0,0,.35))}
.chx-cw{--pf:#fdfdfd;--ps:#1d2030;--dk:#1d2030}
.chx-cb{--pf:#2b2f42;--ps:#0b0c12;--dk:#dfe4f7}
.chx-f{fill:var(--pf);stroke:var(--ps);stroke-width:1.5;stroke-linejoin:round}
.chx-d{fill:none;stroke:var(--dk);stroke-width:1.3;stroke-linecap:round}
.chx-df{fill:var(--dk);stroke:none}
.chx-dot::after{content:"";position:absolute;left:34%;top:34%;width:32%;height:32%;border-radius:50%;background:rgba(20,30,60,.3);z-index:3;pointer-events:none}
.chx-cap::after{content:"";position:absolute;inset:3%;border-radius:50%;border:4.5px solid rgba(20,30,60,.3);z-index:3;pointer-events:none}
.chx-co{position:absolute;font-size:10px;font-weight:800;z-index:4;pointer-events:none;line-height:1}
.chx-co.r{left:3px;top:3px}.chx-co.f{right:3px;bottom:3px}
.chx-sq .chx-co{color:var(--cd)}.chx-sq.d .chx-co{color:var(--cl)}
.chx-drag{position:fixed;z-index:99999;width:var(--sz);height:var(--sz);pointer-events:none;margin:calc(var(--sz) / -2) 0 0 calc(var(--sz) / -2);filter:drop-shadow(0 8px 8px rgba(0,0,0,.4))}
.chx-drag .chx-pc{inset:0;width:100%;height:100%}
.chx-mv{display:flex;gap:6px;overflow-x:auto;white-space:nowrap;padding:9px 2px;font-size:14px;scrollbar-width:none}
.chx-mv::-webkit-scrollbar{display:none}
.chx-mv span{padding:3px 7px;border-radius:7px;background:var(--sf2,#eef2f7);font-weight:600}
.chx-mv span.n{background:none;color:var(--mu);padding:3px 0}
.chx-mv span.cur{background:#385ba9;color:#fff}
.chx-act{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}
.chx-act .chx-b{flex:1;min-width:88px}
.chx-ban{background:rgba(56,91,169,.12);border:1px solid rgba(56,91,169,.35);border-radius:14px;padding:10px 12px;margin:8px 0;display:flex;gap:8px;align-items:center}
.chx-ban span{flex:1;font-weight:700;font-size:14px}
.chx-sq.hn::before{content:"";position:absolute;inset:0;background:rgba(60,200,120,.6)}
.chx-ta{width:100%;min-height:64px;border:1.5px solid var(--ln,#d5dde8);border-radius:12px;padding:9px;font:13px/1.35 ui-monospace,monospace;background:var(--sf,#fff)!important;color:var(--tx);resize:vertical;margin-bottom:10px}
.chx-ov{position:absolute;inset:0;background:rgba(10,15,30,.62);display:flex;align-items:center;justify-content:center;z-index:20;border-radius:10px;padding:14px}
.chx-md{background:var(--sf,#fff);color:var(--tx);border-radius:18px;padding:18px 16px;width:100%;max-width:300px;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.4)}
.chx-md h3{margin:0 0 4px;font-size:21px}.chx-md p{margin:0 0 10px;color:var(--mu);font-size:14px}
.chx-md .chx-dl{font-weight:800;font-size:17px;margin:-2px 0 12px}
.chx-md .chx-dl.up{color:#2e9d4f}.chx-md .chx-dl.dn{color:#c0392b}
.chx-md .chx-b,.chx-md .chx-go{margin-top:7px!important;display:block!important;width:100%!important;float:none!important}
.chx-pr{display:flex;gap:8px;justify-content:center;margin-top:8px}
.chx-pr button{width:62px;height:62px;border-radius:12px;border:2px solid var(--ln,#d5dde8);background:var(--cl);position:relative;cursor:pointer;padding:0}
.chx-pr button .chx-pc{inset:2px;width:calc(100% - 4px);height:calc(100% - 4px)}
.chx-wt{text-align:center;padding:22px 10px}
.chx-wt .sp{width:38px;height:38px;border-radius:50%;border:4px solid rgba(56,91,169,.25);border-top-color:#385ba9;margin:0 auto 12px;animation:chxs 1s linear infinite}
@keyframes chxs{to{transform:rotate(360deg)}}
.chx-pop{animation:chxp .22s ease-out}
@keyframes chxp{from{transform:translate(var(--dx),var(--dy))}to{transform:none}}
.fz.chs .fzch,.fz.chs .fzbal,.fz.chs .fzno{display:none!important}
`;
  function injectCss() { if ($('chxcss')) return; const s = document.createElement('style'); s.id = 'chxcss'; s.textContent = CSS; document.head.append(s); const d = document.createElement('div'); d.id = 'chxsym'; d.innerHTML = SYM; document.body.append(d); }

  /* ---------- sounds ---------- */
  function snd(k) {
    if (typeof FZ !== 'undefined' && FZ && FZ.snd === false) return;
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      const c = (C.ac = C.ac || new A()); if (c.state === 'suspended') c.resume();
      const t0 = c.currentTime + .005, out = c.createGain(); out.gain.value = .5; out.connect(c.destination);
      const tone = (f, at, d, type, g, f2) => { const o = c.createOscillator(), v = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0 + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + at + d); v.gain.setValueAtTime(.0001, t0 + at); v.gain.exponentialRampToValueAtTime(g, t0 + at + .006); v.gain.exponentialRampToValueAtTime(.0001, t0 + at + d); o.connect(v); v.connect(out); o.start(t0 + at); o.stop(t0 + at + d + .02); };
      const noise = (at, d, f, g) => { const n = Math.max(1, c.sampleRate * d | 0), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(); s.buffer = b; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.2; const v = c.createGain(); v.gain.value = g; s.connect(bp); bp.connect(v); v.connect(out); s.start(t0 + at); };
      if (k === 'move') { noise(0, .05, 1400, .5); tone(210, 0, .08, 'sine', .35, 120); }
      else if (k === 'cap') { noise(0, .09, 1100, .8); tone(170, 0, .13, 'triangle', .45, 80); }
      else if (k === 'check') { noise(0, .05, 1500, .5); tone(660, .02, .12, 'sine', .3); tone(880, .12, .16, 'sine', .3); }
      else if (k === 'end') { tone(523, 0, .3, 'sine', .3); tone(659, .12, .3, 'sine', .3); tone(784, .24, .45, 'sine', .3); }
      else if (k === 'lose') { tone(392, 0, .3, 'sine', .3); tone(330, .16, .3, 'sine', .3); tone(262, .32, .5, 'sine', .3); }
      else if (k === 'start') { tone(440, 0, .12, 'sine', .3); tone(587, .1, .18, 'sine', .3); }
    } catch { }
  }

  /* ---------- helpers ---------- */
  const tx2 = o => tx({ t: 'chess', ...o });
  const avh = n => `<span class="chx-av" style="background:${typeof col === 'function' ? col(n) : '#385ba9'}">${esc((n || '?')[0].toUpperCase())}</span>`;
  const fmt = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000), m = Math.floor(s / 60); if (ms < 20000 && s < 20) return m + ':' + String(s % 60).padStart(2, '0') + '.' + Math.floor((ms % 1000) / 100); return m + ':' + String(s % 60).padStart(2, '0'); };
  const REASON = { checkmate: 'Checkmate', resign: 'Resignation', timeout: 'Time out', stalemate: 'Stalemate', insufficient: 'Insufficient material', fifty: '50-move rule', threefold: 'Threefold repetition', agreement: 'Draw agreed', abandoned: 'Opponent left', aborted: 'Game aborted' };
  function stOf(fen) { const k = fen; if (C.cache.k === k) return C.cache.s; const s = E.fromFEN(fen); C.cache = { k, s, lm: null }; return s; }
  function legalBy(s) { if (C.cache.s === s && C.cache.lm) return C.cache.lm; const m = {}; for (const x of E.moves(s)) (m[x.f] = m[x.f] || []).push(x); if (C.cache.s === s) C.cache.lm = m; return m; }
  function material(s) {
    const init = { p: 8, n: 2, b: 2, r: 2, q: 1 }, have = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } }, V = { p: 1, n: 3, b: 3, r: 5, q: 9 };
    for (const x of s.b) if (x && x.toLowerCase() !== 'k') have[isW(x) ? 'w' : 'b'][x.toLowerCase()]++;
    const cap = { w: [], b: [] }; let sc = { w: 0, b: 0 };   // cap.w = black pieces captured by white
    for (const k of ['q', 'r', 'b', 'n', 'p']) for (let i = 0; i < Math.max(0, init[k] - have.b[k]); i++) cap.w.push(k);
    for (const k of ['q', 'r', 'b', 'n', 'p']) for (let i = 0; i < Math.max(0, init[k] - have.w[k]); i++) cap.b.push(k);
    for (const k of Object.keys(V)) { sc.w += have.w[k] * V[k]; sc.b += have.b[k] * V[k]; }
    return { cap, diff: sc.w - sc.b };
  }

  /* ---------- game model (online view or local game) ---------- */
  // normalised: { s (engine state), you, names, ratings, clocks?, moves[], last, over, live, turn, online }
  function G() {
    if (C.view && C.view.st !== 'wait') { const v = C.view; return { online: true, v, s: stOf(v.fen), you: v.you, w: v.w, b: v.b, wr: v.wr, br: v.br, moves: v.moves, last: v.last, over: v.over, live: v.st === 'play', turn: v.turn }; }
    if (C.pz) { const P = C.pz; return { online: false, pz: true, P, s: P.s, you: P.you, w: P.you === 'w' ? me : 'Puzzle', b: P.you === 'b' ? me : 'Puzzle', wr: 0, br: 0, moves: P.moves, last: P.last, over: null, live: P.status === 'solve', turn: P.s.t }; }
    if (C.local) { const L = C.local; return { online: false, L, s: L.s, you: L.you, w: L.you === 'w' ? me : 'Computer', b: L.you === 'b' ? me : 'Computer', wr: 0, br: 0, moves: L.moves, last: L.last, over: L.over, live: !L.over, turn: L.s.t }; }
    return null;
  }
  const flipped = g => C.flip === null ? g.you === 'b' : C.flip;

  /* ---------- screens ---------- */
  function root() { return $('fzp'); }
  function paint() {
    clearInterval(C.ti);
    const el = root(); if (!el) return; injectCss();
    const fz = el.closest('.fz'); if (fz) fz.classList.add('chs');
    el.style.setProperty('--cl', TH[C.theme][1]); el.style.setProperty('--cd', TH[C.theme][2]);
    const g = G();
    if (g) return paintGame(el, g);
    if (C.view && C.view.st === 'wait') return paintWait(el);
    paintHub(el);
  }
  function themeRow() {
    return `<div class="chx-card"><div class="chx-lb">Board colours</div><div class="chx-sw">${Object.keys(TH).map(k => `<i data-th="${k}" title="${TH[k][0]}" style="--a:${TH[k][1]};--b:${TH[k][2]}" class="${k === C.theme ? 'on' : ''}"></i>`).join('')}<span class="chx-mu" style="margin-left:4px">${TH[C.theme][0]}</span></div></div>`;
  }
  function paintHub(el) {
    const r = C.me;
    let body = '';
    if (C.tab === 'online') {
      const L = C.lobby;
      body = `<div class="chx-card"><h4>New game</h4><div class="chx-lb">Time</div><div class="chx-grid" id="chxtc">${TCS.map(t => `<div class="chx-tc${t[0] === C.tc ? ' on' : ''}" data-tc="${t[0]}"><b>${t[2]}</b><small>${t[1]}</small></div>`).join('')}</div>
      <div class="chx-lb">Play as</div><div class="chx-seg" id="chxcol"><span data-c="w" class="${C.col === 'w' ? 'on' : ''}">White</span><span data-c="r" class="${C.col === 'r' ? 'on' : ''}">Random</span><span data-c="b" class="${C.col === 'b' ? 'on' : ''}">Black</span></div>
      <button class="chx-go" id="chxcr" type="button">Create game</button></div>
      <div class="chx-card"><h4>Open games</h4>${L.open.length ? L.open.map(o => `<div class="chx-row">${avh(o.host)}<div class="g"><b>${esc(o.host)}</b> <span class="chx-mu">${o.r}</span><small>${esc(o.tc)} · plays ${o.col === 'w' ? 'White' : o.col === 'b' ? 'Black' : 'random'}</small></div>${o.host === me ? '<button class="chx-b" type="button" data-cancel="1">Cancel</button>' : `<button class="chx-b" type="button" data-join="${o.id}">Join</button>`}</div>`).join('') : '<div class="chx-mu">No open games right now. Create one and wait for a player to join.</div>'}</div>
      ${L.live.length ? `<div class="chx-card"><h4>Live games</h4>${L.live.map(o => `<div class="chx-row"><div class="g"><b>${esc(o.w)}</b> <span class="chx-mu">${o.wr}</span> vs <b>${esc(o.b)}</b> <span class="chx-mu">${o.br}</span><small>${esc(o.tc)} · move ${Math.ceil(o.n / 2) || 1}</small></div><button class="chx-b" type="button" data-watch="${o.id}">Watch</button></div>`).join('')}</div>` : ''}
      <div class="chx-card"><div class="chx-row" style="border:0;padding:0"><div class="g"><h4 style="margin:0">Leaderboard</h4></div><button class="chx-b" type="button" id="chxtop">${C.showTop ? 'Hide' : 'Show'}</button></div>${C.showTop ? (C.top ? (C.top.length ? C.top.map((x, i) => `<div class="chx-row"><b style="width:22px">${i + 1}</b>${avh(x.user)}<div class="g"><b>${esc(x.user)}</b><small>${x.w}W · ${x.l}L · ${x.d}D</small></div><b>${x.r}</b></div>`).join('') : '<div class="chx-mu" style="margin-top:8px">No rated games yet.</div>') : '<div class="chx-mu" style="margin-top:8px">Loading…</div>') : ''}</div>`;
    } else if (C.tab === 'train') {
      const ps = pst();
      body = `<div class="chx-card"><h4>Puzzles</h4><div class="chx-mu" style="margin-bottom:10px">Find the winning move. Solved <b style="color:var(--tx)">${ps.s}</b> · Streak <b style="color:var(--tx)">${ps.k}</b> · Best <b style="color:var(--tx)">${ps.b}</b></div><div class="chx-seg"><span data-pz="m1">Mate in 1</span><span data-pz="m2">Mate in 2</span></div></div>
      <div class="chx-card"><h4>Endgame practice</h4>${EG.map((e, i) => `<div class="chx-row"><div class="g"><b>${e[0]}</b><small>${e[2]}</small></div><button class="chx-b" type="button" data-eg="${i}">Practice</button></div>`).join('')}</div>
      <div class="chx-card"><h4>Custom position</h4><textarea class="chx-ta" id="chxfen" placeholder="Paste a FEN position, e.g. 4k3/8/8/8/8/8/3Q4/4K3 w - - 0 1" spellcheck="false">${esc(C.fen)}</textarea><div class="chx-lb">Play as</div><div class="chx-seg" id="chxfc"><span data-c="w" class="${C.fcol === 'w' ? 'on' : ''}">White</span><span data-c="b" class="${C.fcol === 'b' ? 'on' : ''}">Black</span></div><div class="chx-lb">Computer level</div><div class="chx-seg" id="chxlv">${Object.keys(LV).map(k => `<span data-l="${k}" class="${k === C.lvl ? 'on' : ''}">${LV[k]}</span>`).join('')}</div><button class="chx-go" id="chxfs" type="button">Start from this position</button></div>`;
    } else {
      body = `<div class="chx-card"><h4>Play the computer</h4><div class="chx-lb">Level</div><div class="chx-seg" id="chxlv">${Object.keys(LV).map(k => `<span data-l="${k}" class="${k === C.lvl ? 'on' : ''}">${LV[k]}</span>`).join('')}</div>
      <div class="chx-lb">Play as</div><div class="chx-seg" id="chxbc"><span data-c="w" class="${C.bcol === 'w' ? 'on' : ''}">White</span><span data-c="r" class="${C.bcol === 'r' ? 'on' : ''}">Random</span><span data-c="b" class="${C.bcol === 'b' ? 'on' : ''}">Black</span></div>
      <button class="chx-go" id="chxbs" type="button">Start game</button></div>`;
    }
    el.innerHTML = `<div class="chx"><div class="chx-top"><button class="o chx-back" id="chxback" type="button">‹ Games</button><b>Chess</b><span class="chx-mu">Rating <b style="color:var(--tx)">${r.r}</b></span></div>
    <div class="chx-tabs" id="chxtabs"><span data-t="online" class="${C.tab === 'online' ? 'on' : ''}">Play online</span><span data-t="bot" class="${C.tab === 'bot' ? 'on' : ''}">vs Computer</span><span data-t="train" class="${C.tab === 'train' ? 'on' : ''}">Train</span></div>${body}${themeRow()}</div>`;
  }
  function paintWait(el) {
    el.innerHTML = `<div class="chx"><div class="chx-top"><b>Chess</b></div><div class="chx-card chx-wt"><div class="sp"></div><h4>Waiting for an opponent…</h4><div class="chx-mu">${esc(C.view.tc)} game · it starts as soon as someone joins</div><button class="chx-b" id="chxcancel" type="button" style="margin-top:14px">Cancel game</button></div>${themeRow()}</div>`;
  }
  function bar(g, side, top) {
    const name = side === 'w' ? g.w : g.b, rt = side === 'w' ? g.wr : g.br, m = material(g.s), caps = m.cap[side], adv = side === 'w' ? m.diff : -m.diff;
    const clk = g.online ? `<span class="chx-clk" data-clk="${side}">--:--</span>` : '';
    return `<div class="chx-bar" data-bar="${side}">${avh(name)}<div><div class="nm">${esc(name)}${rt ? `<small>${rt}</small>` : ''}</div><div class="cap">${caps.map(k => pcs(side === 'w' ? k : k.toUpperCase())).join('')}${adv > 0 ? `<em>+${adv}</em>` : ''}</div></div>${clk}</div>`;
  }
  function boardHtml(g) {
    const fl = flipped(g), s = g.s, lm = legalBy(s), sel = C.sel, targets = {};
    if (sel >= 0 && lm[sel]) for (const x of lm[sel]) targets[x.t] = 1;
    const kg = E.inCheck(s) ? s.b.indexOf(s.t === 'w' ? 'K' : 'k') : -1;
    let h = '';
    for (let i = 0; i < 64; i++) {
      const sq = fl ? 63 - i : i, r = sq >> 3, f = sq & 7, p = s.b[sq];
      const cls = ['chx-sq', ((r + f) & 1) ? 'd' : '', g.last && (g.last[0] === sq || g.last[1] === sq) ? 'lm' : '', sq === sel ? 'sl' : '', sq === kg ? 'ck' : '', g.pz && g.P.hint === sq ? 'hn' : '', targets[sq] ? (p ? 'chx-cap' : 'chx-dot') : ''].join(' ');
      const co = (i % 8 === 0 ? `<span class="chx-co r">${8 - r}</span>` : '') + (i >= 56 ? `<span class="chx-co f">${'abcdefgh'[f]}</span>` : '');
      h += `<div class="${cls}" data-sq="${sq}">${co}${p ? pcs(p) : ''}</div>`;
    }
    return h;
  }
  function paintGame(el, g) {
    const fl = flipped(g), top = fl ? 'w' : 'b', bot = fl ? 'b' : 'w';
    const v = g.online ? g.v : null;
    const canBack = g.pz || !g.live || !g.online;
    const mv = g.moves.map((m, i) => (i % 2 === 0 ? `<span class="n">${i / 2 + 1}.</span>` : '') + `<span${i === g.moves.length - 1 ? ' class="cur"' : ''}>${esc(m.san)}</span>`).join('');
    let acts = '';
    if (g.online) {
      if (g.you === 's') acts = '<button class="chx-b" id="chxleave" type="button">Stop watching</button>';
      else if (g.live) acts = `${g.moves.length < 2 ? '<button class="chx-b" id="chxabort" type="button">Abort</button>' : `<button class="chx-b" id="chxdraw" type="button">Offer draw</button>`}<button class="chx-b d" id="chxres" type="button">Resign</button><button class="chx-b" id="chxflip" type="button">Flip</button>`;
      else acts = '<button class="chx-b" id="chxflip" type="button">Flip</button>';
    } else if (g.pz) acts = `${g.live ? '<button class="chx-b" id="chxph" type="button">Hint</button><button class="chx-b" id="chxps" type="button">Solution</button>' : ''}<button class="chx-b" id="chxpnext" type="button">${g.live ? 'Skip' : 'Next'}</button><button class="chx-b" id="chxflip" type="button">Flip</button>`;
    else acts = `${g.live ? '<button class="chx-b" id="chxundo" type="button">Undo</button><button class="chx-b d" id="chxres" type="button">Resign</button>' : ''}<button class="chx-b" id="chxflip" type="button">Flip</button>`;
    const ban = v && v.draw && v.draw !== me && g.live && g.you !== 's' ? `<div class="chx-ban"><span>${esc(v.draw)} offers a draw</span><button class="chx-b" id="chxdacc" type="button">Accept</button><button class="chx-b" id="chxddec" type="button">Decline</button></div>` : (v && v.draw === me && g.live ? '<div class="chx-ban"><span>Draw offer sent…</span></div>' : '');
    const turnTxt = g.pz ? `${g.you === 'w' ? 'White' : 'Black'} to play · Mate in ${g.P.left}` : g.live ? (g.you === 's' ? `${g.turn === 'w' ? g.w : g.b} to move` : g.turn === g.you ? 'Your move' : 'Opponent is thinking…') : '';
    el.innerHTML = `<div class="chx"><div class="chx-top">${canBack ? `<button class="o chx-back" id="${g.pz ? 'chxback2' : 'chxback'}" type="button">‹ Back</button>` : ''}<b>${g.pz ? 'Puzzle' : 'Chess'}</b><span class="chx-mu">${esc(turnTxt)}</span></div>
      ${bar(g, top)}<div class="chx-bw"><div class="chx-b8" id="chxb">${boardHtml(g)}</div><div id="chxovl"></div></div>${bar(g, bot)}
      <div class="chx-mv" id="chxmv">${mv || '<span class="chx-mu" style="background:none">No moves yet</span>'}</div>${ban}<div class="chx-act">${acts}</div>${C.themeOpen ? themeRow() : '<div style="text-align:center"><button class="chx-b" id="chxtho" type="button">Board colours</button></div>'}</div>`;
    const mvEl = $('chxmv'); if (mvEl) mvEl.scrollLeft = mvEl.scrollWidth;
    if (g.over) showOver(g); else if (g.pz && g.P.status === 'done') pzOver(g);
    tickClocks();
  }
  function showOver(g) {
    const o = g.over, host = $('chxovl'); if (!host) return;
    let title = 'Game over', sub = REASON[o.reason] || '', dl = '';
    if (o.reason === 'aborted') title = 'Game aborted';
    else if (!o.winner) title = 'Draw';
    else if (g.you === 's') title = (o.winner === 'w' ? g.w : g.b) + ' wins';
    else title = o.winner === g.you ? 'You won!' : 'You lost';
    if (g.online && o.delta && g.you !== 's') { const d = o.delta[g.you], nr = o.delta[g.you + 'r']; dl = `<div class="chx-dl ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d > 0 ? '+' : ''}${d} · Rating ${nr}</div>`; }
    let btns = '';
    if (g.online) { const mine = g.you !== 's'; btns = `${mine ? `<button class="chx-go" id="chxrm" type="button">${(g.v.rem || []).includes(me) ? 'Waiting for opponent…' : (g.v.rem || []).length ? 'Accept rematch' : 'Rematch'}</button>` : ''}<button class="chx-b" id="chxback2" type="button">Back to lobby</button>`; }
    else btns = '<button class="chx-go" id="chxnew" type="button">New game</button><button class="chx-b" id="chxback2" type="button">Back to menu</button>';
    host.innerHTML = `<div class="chx-ov"><div class="chx-md"><h3>${esc(title)}</h3><p>${esc(sub)}</p>${dl}${btns}<button class="chx-b" id="chxclose" type="button" style="margin-top:7px">View board</button></div></div>`;
  }

  /* ---------- clocks ---------- */
  function tickClocks() {
    clearInterval(C.ti);
    const g = G(); if (!g || !g.online) return;
    const v = g.v, base = { w: v.clk.w, b: v.clk.b }, at = C.clkAt || Date.now();
    const upd = () => {
      const now = Date.now();
      for (const s of ['w', 'b']) { const el = document.querySelector(`[data-clk="${s}"]`); if (!el) continue; let ms = base[s]; if (v.live && v.turn === s) ms -= now - at; el.textContent = fmt(ms); el.classList.toggle('on', v.live && v.turn === s); el.classList.toggle('low', v.live && v.turn === s && ms < 15000); }
    };
    upd(); if (v.live) C.ti = setInterval(upd, 100);
  }

  /* ---------- moves: tap + drag ---------- */
  let drag = null;
  function sqAt(x, y) { const b = $('chxb'); if (!b) return -1; const r = b.getBoundingClientRect(); const f = Math.floor((x - r.left) / (r.width / 8)), rr = Math.floor((y - r.top) / (r.height / 8)); if (f < 0 || f > 7 || rr < 0 || rr > 7) return -1; const g = G(); const i = rr * 8 + f; return g && flipped(g) ? 63 - i : i; }
  function myTurn(g) { return g && g.live && !C.busy && g.you !== 's' && g.turn === g.you; }
  function onDown(e) {
    const g = G(); if (!g) return; const sq = sqAt(e.clientX, e.clientY); if (sq < 0) return;
    if (!myTurn(g)) return;
    const lm = legalBy(g.s), p = g.s.b[sq];
    if (C.sel >= 0 && lm[C.sel] && lm[C.sel].some(x => x.t === sq)) { attempt(g, C.sel, sq); e.preventDefault(); return; }
    if (p && E.isW(p) === (g.you === 'w') && lm[sq]) {
      C.sel = sq; paintBoard(g);
      drag = { sq, x: e.clientX, y: e.clientY, on: false, id: e.pointerId }; e.preventDefault();
      try { $('chxb').setPointerCapture(e.pointerId); } catch { }
    } else { if (C.sel >= 0) { C.sel = -1; paintBoard(g); } }
  }
  function onMove(e) {
    if (!drag) return;
    if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.on = true; const g = G(), b = $('chxb'), sz = b.getBoundingClientRect().width / 8; const p = g.s.b[drag.sq]; const d = document.createElement('div'); d.className = 'chx-drag'; d.style.setProperty('--sz', (sz * 1.25) + 'px'); d.innerHTML = pcs(p); document.body.append(d); drag.el = d; const o = b.querySelector(`[data-sq="${drag.sq}"] .chx-pc`); if (o) o.style.opacity = '.3'; }
    drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px';
  }
  function onUp(e) {
    if (!drag) return; const d = drag; drag = null;
    if (d.el) d.el.remove();
    const g = G(); if (!g) return;
    if (d.on) { const to = sqAt(e.clientX, e.clientY), lm = legalBy(g.s); if (to >= 0 && to !== d.sq && lm[d.sq] && lm[d.sq].some(x => x.t === to)) attempt(g, d.sq, to); else { paintBoard(g); } }
  }
  function paintBoard(g) { const b = $('chxb'); if (b) b.innerHTML = boardHtml(g); }
  function attempt(g, from, to) {
    const list = legalBy(g.s)[from].filter(x => x.t === to);
    if (list.length > 1) return promo(g, from, to);
    doMove(g, from, to, '');
  }
  function promo(g, from, to) {
    const host = $('chxovl'); const w = g.you === 'w';
    host.innerHTML = `<div class="chx-ov"><div class="chx-md"><h3>Promote to</h3><div class="chx-pr">${['q', 'r', 'b', 'n'].map(k => `<button type="button" data-pr="${k}">${pcs(w ? k.toUpperCase() : k)}</button>`).join('')}</div><button class="chx-b" id="chxpc" type="button" style="margin-top:12px">Cancel</button></div></div>`;
    host.onclick = e => { const b = e.target.closest('[data-pr]'); if (b) { host.innerHTML = ''; doMove(g, from, to, b.dataset.pr); } else if (e.target.id === 'chxpc') { host.innerHTML = ''; } };
  }
  function doMove(g, from, to, pr) {
    C.sel = -1;
    if (g.pz) return pzMove(g, from, to, pr);
    if (g.online) {
      const v = g.v, s2 = E.clone(g.s), list = E.moves(s2), m = list.find(x => x.f === from && x.t === to && (x.p || '') === (pr || (x.p ? 'q' : '')));
      if (!m) return paintBoard(g);
      const san = E.san(s2, m, list), cap = m.fl === 'c' || m.fl === 'e'; E.make(s2, m);
      v.fen = E.toFEN(s2); v.turn = s2.t; v.moves = v.moves.concat([{ san, f: from, t: to }]); v.last = [from, to]; C.cache = {}; C.clkAt = Date.now();
      // the clock of the side that just moved stops; the server sends the exact clocks right after
      C.view = v; tx2({ a: 'move', id: v.id, from, to, promo: pr || undefined });
      snd(/[+#]/.test(san) ? 'check' : cap ? 'cap' : 'move'); paint(); animate(from, to);
    } else localMove(from, to, pr);
  }
  function animate(from, to) {
    const b = $('chxb'); if (!b) return; const el = b.querySelector(`[data-sq="${to}"] .chx-pc`), a = b.querySelector(`[data-sq="${from}"]`); if (!el) return;
    const bw = b.getBoundingClientRect().width / 8, g = G(), fl = g && flipped(g); const pos = s => { const i = fl ? 63 - s : s; return [(i & 7), (i >> 3)]; };
    const [fx, fy] = pos(from), [tx_, ty] = pos(to); el.style.setProperty('--dx', ((fx - tx_) * bw) + 'px'); el.style.setProperty('--dy', ((fy - ty) * bw) + 'px'); el.classList.add('chx-pop'); setTimeout(() => el.classList.remove('chx-pop'), 260);
  }

  /* ---------- local game vs computer ---------- */
  function startLocal(o) {
    o = o || {}; const you = o.you || (C.bcol === 'r' ? (Math.random() < .5 ? 'w' : 'b') : C.bcol);
    C.local = { s: E.fromFEN(o.fen), you, level: o.level || C.lvl, moves: [], last: null, over: null, stack: [], opt: o.fen ? { fen: o.fen, you, level: o.level } : null }; C.flip = null; C.sel = -1; C.view = null; C.pz = null;
    snd('start'); paint(); if (C.local.s.t !== you) botTurn();
  }
  function endLocal(L) {
    const st = E.status(L.s); if (!st.over) return false;
    L.over = { result: st.winner === 'w' ? '1-0' : st.winner === 'b' ? '0-1' : '1/2-1/2', reason: st.result, winner: st.winner }; return true;
  }
  function localMove(from, to, pr) {
    const L = C.local, list = E.moves(L.s), m = list.find(x => x.f === from && x.t === to && (x.p || '') === (pr || (x.p ? 'q' : ''))); if (!m) return;
    applyLocal(L, m, list); paint(); animate(from, to);
    if (!L.over) botTurn();
  }
  function applyLocal(L, m, list) {
    L.stack.push({ s: E.clone(L.s), moves: L.moves.slice(), last: L.last });
    const san = E.san(L.s, m, list), cap = m.fl === 'c' || m.fl === 'e'; E.make(L.s, m); L.moves.push({ san, f: m.f, t: m.t }); L.last = [m.f, m.t];
    const over = endLocal(L); snd(over ? (L.over.winner && L.over.winner !== L.you ? 'lose' : 'end') : /[+#]/.test(san) ? 'check' : cap ? 'cap' : 'move');
  }
  function botWorker() {
    if (C.worker !== null) return Promise.resolve(C.worker);
    return fetch('/chess-engine.js?v=' + (window.CHESS_V || 1)).then(r => r.text()).then(src => {
      const code = src + `\n;onmessage=function(e){var d=e.data,s=ChessEngine.fromFEN(d.fen);s.keys=d.keys;var m=ChessEngine.botMove(s,d.level);postMessage({id:d.id,m:m})}`;
      C.worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))); return C.worker;
    }).catch(() => (C.worker = false));
  }
  function botTurn() {
    const L = C.local; if (!L || L.over) return; C.busy = true; const id = ++C.bid || (C.bid = 1), t0 = Date.now();
    const done = m => {
      const wait = Math.max(0, 450 - (Date.now() - t0));
      setTimeout(() => {
        C.busy = false; if (C.local !== L || L.over) return; const list = E.moves(L.s); const mv = m && list.find(x => x.f === m.f && x.t === m.t && (x.p || '') === (m.p || '')) || list[0]; if (!mv) return;
        applyLocal(L, mv, list); paint(); animate(mv.f, mv.t);
      }, wait);
    };
    botWorker().then(w => {
      if (!w) { setTimeout(() => done(E.botMove(L.s, L.level)), 30); return; }
      const h = e => { if (e.data.id !== id) return; w.removeEventListener('message', h); done(e.data.m); };
      w.addEventListener('message', h); w.postMessage({ id, fen: E.toFEN(L.s), keys: L.s.keys, level: L.level });
    });
    paintTurn();
  }
  function paintTurn() { const t = document.querySelector('.chx-top .chx-mu'); if (t && C.local && !C.local.over) t.textContent = C.busy ? 'Computer is thinking…' : 'Your move'; }

  /* ---------- puzzles + custom positions ---------- */
  function winsIn(s, n) {
    for (const m of E.moves(s)) {
      const u = E.make(s, m), st = E.status(s); let ok = false;
      if (st.over) ok = st.result === 'checkmate';
      else if (n > 1) { const rs = E.moves(s); ok = rs.length > 0; for (const r of rs) { const u2 = E.make(s, r); const g = winsIn(s, n - 1); E.unmake(s, u2); if (!g) { ok = false; break; } } }
      E.unmake(s, u); if (ok) return true;
    }
    return false;
  }
  function isGood(s, m, n) {
    const u = E.make(s, m), st = E.status(s); let ok = false;
    if (st.over) ok = st.result === 'checkmate';
    else if (n > 1) { const rs = E.moves(s); ok = rs.length > 0; for (const r of rs) { const u2 = E.make(s, r); const g = winsIn(s, n - 1); E.unmake(s, u2); if (!g) { ok = false; break; } } }
    E.unmake(s, u); return ok;
  }
  const goodMoves = (s, n) => E.moves(s).filter(m => isGood(s, m, n));
  function pzStart(kind) {
    const go = () => {
      const list = C.puz[kind]; if (!list || !list.length) return toast('No puzzles available', true);
      let d = C.deck[kind]; if (!d || !d.length) { d = list.map((_, i) => i); for (let i = d.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; } C.deck[kind] = d; }
      const fen = list[d.pop()], s = E.fromFEN(fen), n = kind === 'm1' ? 1 : 2;
      C.pz = { kind, n, left: n, s, you: s.t, moves: [], last: null, hint: -1, mist: 0, status: 'solve', shown: false }; C.local = null; C.view = null; C.flip = null; C.sel = -1; C.busy = false; paint();
    };
    if (C.puz) go(); else fetch('/chess-puzzles.json?v=' + (window.CHESS_V || 1)).then(r => r.json()).then(j => { C.puz = j; go(); }).catch(() => toast('Could not load puzzles', true));
  }
  function pzMove(g, from, to, pr) {
    const P = C.pz, list = E.moves(P.s), m = list.find(x => x.f === from && x.t === to && (x.p || '') === (pr || (x.p ? 'q' : ''))); if (!m) return paintBoard(g);
    if (isGood(E.clone(P.s), m, P.left)) return pzPlay(m);
    P.mist++; const o = pst(); o.k = 0; pstSave(o); snd('cap'); toast('Not the winning move. Try again!', true); paintBoard(g);
  }
  function pzPlay(m) {
    const P = C.pz, list = E.moves(P.s), san = E.san(P.s, m, list), cap = m.fl === 'c' || m.fl === 'e';
    E.make(P.s, m); P.moves.push({ san, f: m.f, t: m.t }); P.last = [m.f, m.t]; P.hint = -1; C.cache = {};
    const st = E.status(P.s);
    if (st.over && st.result === 'checkmate') {
      P.status = 'done'; const o = pst(); if (!P.shown) { o.s++; if (!P.mist) { o.k++; o.b = Math.max(o.b, o.k); } else o.k = 0; } pstSave(o); snd('end'); paint(); animate(m.f, m.t); return;
    }
    snd(/[+#]/.test(san) ? 'check' : cap ? 'cap' : 'move'); P.left--; C.busy = true; paint(); animate(m.f, m.t);
    setTimeout(() => {
      if (C.pz !== P) return; const rs = E.moves(P.s); if (!rs.length) { C.busy = false; return; }
      const r = rs[Math.random() * rs.length | 0], rs2 = E.san(P.s, r, rs), rc = r.fl === 'c' || r.fl === 'e';
      E.make(P.s, r); P.moves.push({ san: rs2, f: r.f, t: r.t }); P.last = [r.f, r.t]; C.cache = {}; C.busy = false; snd(rc ? 'cap' : 'move'); paint(); animate(r.f, r.t);
    }, 650);
  }
  function pzOver(g) {
    const host = $('chxovl'); if (!host) return; const o = pst();
    host.innerHTML = `<div class="chx-ov"><div class="chx-md"><h3>${g.P.shown ? 'Solution shown' : g.P.mist ? 'Solved' : 'Puzzle solved!'}</h3><p>Checkmate${g.P.n > 1 ? ' in ' + g.P.n : ''} · Streak ${o.k}</p><button class="chx-go" id="chxpnext" type="button">Next puzzle</button><button class="chx-b" id="chxback2" type="button">Back to Train</button><button class="chx-b" id="chxclose" type="button">View board</button></div></div>`;
  }
  function fenErr(f) {
    if (!f) return 'Paste a FEN position first';
    const parts = f.split(' '); if (parts.length < 2 || parts[0].split('/').length !== 8) return 'That is not a valid FEN';
    let s; try { s = E.fromFEN(f); } catch { return 'That is not a valid FEN'; }
    if (s.b.length !== 64) return 'That is not a valid FEN';
    const cnt = c => s.b.filter(x => x === c).length;
    if (cnt('K') !== 1 || cnt('k') !== 1) return 'Each side needs exactly one king';
    for (let i = 0; i < 8; i++) if (s.b[i] === 'P' || s.b[i] === 'p' || s.b[56 + i] === 'P' || s.b[56 + i] === 'p') return 'Pawns cannot be on the first or last rank';
    const c = E.clone(s); c.t = c.t === 'w' ? 'b' : 'w'; if (E.inCheck(c)) return 'The side not to move is in check';
    if (!E.moves(s).length) return 'No legal moves in this position';
    return '';
  }

  /* ---------- events ---------- */
  function onClick(e) {
    const T = e.target.closest('button,[data-t],[data-tc],[data-c],[data-l],[data-th],[data-join],[data-watch],[data-pz],[data-eg]'); if (!T) return;
    const g = G();
    if (T.dataset.t) { C.tab = T.dataset.t; lsSet('chtab', C.tab); if (C.tab === 'online') tx2({ a: 'sub' }); return paint(); }
    if (T.dataset.th) { C.theme = T.dataset.th; lsSet('chth', C.theme); return paint(); }
    if (T.dataset.tc) { C.tc = T.dataset.tc; lsSet('chtc', C.tc); return paint(); }
    if (T.dataset.pz) return pzStart(T.dataset.pz);
    if (T.dataset.eg) { const e = EG[+T.dataset.eg]; return startLocal({ fen: e[1], you: 'w', level: 'hard' }); }
    if (T.dataset.c) { if (T.closest('#chxbc')) C.bcol = T.dataset.c; else if (T.closest('#chxfc')) C.fcol = T.dataset.c; else C.col = T.dataset.c; return paint(); }
    if (T.dataset.l) { C.lvl = T.dataset.l; lsSet('chlv', C.lvl); return paint(); }
    if (T.dataset.join) return tx2({ a: 'join', id: T.dataset.join });
    if (T.dataset.watch) return tx2({ a: 'watch', id: T.dataset.watch });
    const id = T.id;
    if (id === 'chxback') return close();
    if (id === 'chxcr') return tx2({ a: 'create', tc: C.tc, col: C.col });
    if (id === 'chxcancel' || T.dataset.cancel) return tx2({ a: 'cancel' });
    if (id === 'chxtop') { C.showTop = !C.showTop; if (C.showTop) tx2({ a: 'top' }); return paint(); }
    if (id === 'chxbs') return startLocal();
    if (id === 'chxfs') { const f = ($('chxfen').value || '').trim().replace(/\s+/g, ' '); C.fen = f; const er = fenErr(f); if (er) return toast(er, true); return startLocal({ fen: f, you: C.fcol }); }
    if (id === 'chxpnext') return pzStart(C.pz ? C.pz.kind : 'm1');
    if (id === 'chxph') { const P = C.pz; const gm = goodMoves(P.s, P.left); if (gm.length) { P.hint = gm[0].f; paintBoard(G()); } return; }
    if (id === 'chxps') { const P = C.pz; const gm = goodMoves(P.s, P.left); if (gm.length) { P.shown = true; const o = pst(); o.k = 0; pstSave(o); pzPlay(gm[0]); } return; }
    if (id === 'chxtho') { C.themeOpen = true; return paint(); }
    if (id === 'chxflip') { C.flip = !(g ? flipped(g) : false); C.sel = -1; return paint(); }
    if (id === 'chxclose') { $('chxovl').innerHTML = ''; return; }
    if (id === 'chxback2') { if (g && g.online) { tx2({ a: 'leave' }); C.view = null; } else { C.local = null; C.pz = null; C.busy = false; } C.sel = -1; C.cache = {}; return paint(); }
    if (id === 'chxleave') { tx2({ a: 'unwatch' }); C.view = null; return paint(); }
    if (id === 'chxres') { if (!confirm('Resign this game?')) return; if (g.online) return tx2({ a: 'resign', id: g.v.id }); C.local.over = { result: C.local.you === 'w' ? '0-1' : '1-0', reason: 'resign', winner: C.local.you === 'w' ? 'b' : 'w' }; C.busy = false; snd('lose'); return paint(); }
    if (id === 'chxabort') return tx2({ a: 'abort', id: g.v.id });
    if (id === 'chxdraw') { toast('Draw offer sent'); return tx2({ a: 'draw', id: g.v.id }); }
    if (id === 'chxdacc') return tx2({ a: 'draw', id: g.v.id });
    if (id === 'chxddec') return tx2({ a: 'drawdec', id: g.v.id });
    if (id === 'chxrm') return tx2({ a: 'rematch', id: g.v.id });
    if (id === 'chxnew') { const o = C.local && C.local.opt; C.local = null; return startLocal(o || undefined); }
    if (id === 'chxundo') { const L = C.local; if (!L || C.busy || !L.stack.length) return; let st; do { st = L.stack.pop(); } while (st.s.t !== L.you && L.stack.length); L.s = st.s; L.moves = st.moves; L.last = st.last; L.over = null; C.sel = -1; paint(); if (L.s.t !== L.you) botTurn(); return; }
  }
  function bind(el) {
    if (el._chx) return; el._chx = 1;
    el.addEventListener('input', e => { if (e.target.id === 'chxfen') C.fen = e.target.value; });
    el.addEventListener('click', e => { e.stopPropagation(); onClick(e); });
    el.addEventListener('pointerdown', e => { if (e.target.closest('#chxb')) onDown(e); });
    el.addEventListener('pointermove', onMove); el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', () => { if (drag && drag.el) drag.el.remove(); drag = null; });
  }

  /* ---------- public ---------- */
  function open() {
    injectCss(); FZ.game = 'chess';
    const el = root(); if (!el) return; bind(el);
    tx2({ a: 'sub' }); if (C.tab === 'online' && C.showTop) tx2({ a: 'top' });
    paint();
  }
  function close() {
    clearInterval(C.ti); const el = root(); const fz = el && el.closest('.fz'); if (fz) fz.classList.remove('chs');
    tx2({ a: 'unsub' }); FZ.game = null; C.sel = -1;
    if (typeof V !== 'undefined' && V.funzone) V.funzone(); else if (el) el.innerHTML = '';
  }
  function onMsg(m) {
    if (m.a === 'lobby') { C.lobby = { open: m.open || [], live: m.live || [] }; if (m.me) C.me = m.me; if (!G() && !(C.view && C.view.st === 'wait') && $('chxtabs')) paint(); return; }
    if (m.a === 'top') { C.top = m.list; if (!G() && $('chxtabs')) paint(); return; }
    if (m.a === 'err') { toast(m.error, true); return; }
    if (m.a === 'left') { C.view = null; C.cache = {}; if (root() && FZ.game === 'chess') paint(); return; }
    if (m.a === 'table') {
      const t = m.table, prev = C.view; C.local = null; C.pz = null; C.busy = false;
      const same = prev && prev.id === t.id, newMoves = same ? t.moves.length - prev.moves.length : 0;
      C.view = t; C.cache = {}; C.clkAt = Date.now(); if (!same) { C.flip = null; C.sel = -1; C.themeOpen = false; }
      const on = !!root() && FZ.game === 'chess';
      if (!on && same) return;   // user is on another page: keep the state, do not pull them away on every move
      if (!on) { FZ.game = 'chess'; FZ.entered = true; if (typeof go === 'function') { go('funzone'); setTimeout(() => { const e = root(); if (e) { bind(e); paint(); } }, 60); } return; }
      const e = root(); if (e) bind(e);
      if (same && newMoves > 0 && t.moves.length) { const lastM = t.moves[t.moves.length - 1]; const mine = prev && prev.you === t.turn; snd(t.over ? (t.over.winner && t.over.winner !== t.you ? 'lose' : 'end') : /[+#]/.test(lastM.san) ? 'check' : /x/.test(lastM.san) ? 'cap' : 'move'); }
      else if (!same && t.st === 'play') snd('start');
      else if (same && t.over && !prev.over) snd(t.over.winner && t.over.winner !== t.you ? 'lose' : 'end');
      paint(); if (same && newMoves > 0 && t.last) animate(t.last[0], t.last[1]);
    }
  }
  window.CHESS = { open, close, onMsg, paint };
})();
