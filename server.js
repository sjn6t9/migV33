import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import fs from 'fs';
import zlib from 'zlib';
import path from 'path';
import { fileURLToPath } from 'url';
import { createPush } from './webpush.js';
import Module, { createRequire } from 'module';
const require = createRequire(import.meta.url);
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ERR = {};
// Loads a game engine written as CommonJS. Accepts name.cjs or name.js (GitHub uploads often end up as .js).
function loadEngine(base) {
  const tried = [];
  for (const ext of ['.cjs', '.js']) {
    for (const dir of [ROOT, process.cwd()]) {
      const f = path.join(dir, base + ext); tried.push(f);
      if (!fs.existsSync(f)) continue;
      try {
        if (ext === '.cjs') return require(f);
        const m = new Module(f); m.filename = f; m.paths = Module._nodeModulePaths(path.dirname(f)); m._compile(fs.readFileSync(f, 'utf8'), f); return m.exports;
      } catch (e) { ENGINE_ERR[base + '.cjs'] = e.message; console.error('[engine] ' + base + ' failed to load:', e.message); return null; }
    }
  }
  ENGINE_ERR[base + '.cjs'] = 'file not found'; console.error('[engine] ' + base + ' not found (looked for .cjs / .js next to server.js)');
  return null;
}
let TP = null;   // Teen Patti Gold engine (virtual coins, for fun only); the site still runs if the file is missing
let RB = null;   // Royale Battle engine (room "royale")
RB = loadEngine('royale-battle');
let DC = null;   // Dice Bot engine
DC = loadEngine('dice');
let LC = null;   // LowCard Bot engine (room "lowcard")
LC = loadEngine('lowcard');
let CB = null;   // Cricket Bot engine (room "cricket")
CB = loadEngine('cricket-bot');
TP = loadEngine('teen-patti');

const STAFF_USER = (process.env.STAFF_USER || 'migv33').toLowerCase();
const STAFF_EMAIL = (process.env.STAFF_EMAIL || '').toLowerCase();
const SECRET = process.env.JWT_SECRET || 'change-me-now';
const PORT = process.env.PORT || 3000;
const db = new Database('migv33.db');
try { db.pragma('journal_mode = WAL'); db.pragma('synchronous = NORMAL'); db.pragma('busy_timeout = 5000'); db.pragma('temp_store = MEMORY'); db.pragma('cache_size = -20000'); } catch (e) { console.error('[pragma]', e.message); }  // faster writes and reads, safe with a crash
db.exec(`create table if not exists users(id integer primary key, name text unique, pass text, coins int default 0, full_name text, email text unique, gender text, bio text default '', status_text text default '', presence text default 'online', xp int default 0, role text default 'user', verified int default 0, spins int default 0, last_spin text default '');
create table if not exists msgs(id integer primary key, room text, user text, text text, kind text default 'msg', ts int)`);
try { db.exec('alter table msgs add column reply_to int default 0'); } catch {}
db.exec('create table if not exists msg_react(mid int, user text, emo text, primary key(mid,user)); create index if not exists msg_react_mid on msg_react(mid)');

for (const a of ["alter table users add column country text default ''", "alter table users add column mobile text default ''", "alter table users add column sec_q text default ''",
  "alter table users add column sec_a text default ''", "alter table users add column mpin text default ''", 'alter table users add column banned int default 0', "alter table users add column ban_reason text default ''"]) { try { db.exec(a); } catch {} }
db.exec('create table if not exists admin_log(id integer primary key, staff text, target text, action text, detail text, ts int)');
const isMain = n => String(n || '').toLowerCase() === STAFF_USER;
// The main staff account (migv33) has unlimited coins: its balance is topped up automatically after any change.
const UNL_COINS = 1000000000000, UN = STAFF_USER.replace(/[^a-z0-9._-]/g, '');
db.exec('drop trigger if exists unl_coins');
db.exec(`create trigger unl_coins after update of coins on users when lower(new.name)='${UN}' and new.coins<${UNL_COINS} begin update users set coins=${UNL_COINS} where id=new.id; end`);
db.prepare('update users set coins=? where lower(name)=? and coins<?').run(UNL_COINS, UN, UNL_COINS);

db.exec(`create table if not exists gifts(key text primary key, name text, icon text, cost int, recv int, active int default 1, ts int);
create table if not exists gift_inv(user text, gift text, n int default 0, primary key(user,gift))`);
const GIFTS = { rose: { n: 'Rose', c: 10, e: '🌹' }, heart: { n: 'Heart', c: 20, e: '💖' }, crown: { n: 'Crown', c: 100, e: '👑' } };

const app = express();
app.set('trust proxy', 1); // behind Caddy: use the real visitor IP for rate limits
app.use(express.json());
// ---------- IP tracking & IP blocks ----------
db.exec(`create table if not exists user_ips(user text, ip text, first int, last int, hits int default 1, ua text default '', via text default '', primary key(user,ip));
create index if not exists user_ips_ip on user_ips(ip);
create table if not exists ip_bans(ip text primary key, reason text default '', by text default '', ts int)`);
for (const a_ of ["alter table users add column tv int default 0", "alter table users add column reg_ip text default ''", "alter table users add column last_ip text default ''", 'alter table users add column last_seen int default 0']) { try { db.exec(a_); } catch {} }
const IPB = new Set(db.prepare('select ip from ip_bans').all().map(x => x.ip));
const cip = q => String(q.ip || q.socket?.remoteAddress || '').replace(/^::ffff:/, '').slice(0, 64);
const wsIp = req => { const x = String(req.headers['x-forwarded-for'] || '').split(',').map(t => t.trim()).filter(Boolean); return String(x.length ? x[x.length - 1] : req.socket?.remoteAddress || '').replace(/^::ffff:/, '').slice(0, 64); };
const ipSeen = new Map();
const trackIp = (user, ip, ua, via) => {
  if (!user || !ip) return; const k = user + '|' + ip, now = Date.now();
  if (now - (ipSeen.get(k) || 0) < 60e3) return; ipSeen.set(k, now); if (ipSeen.size > 20000) ipSeen.clear();
  try {
    db.prepare('insert into user_ips(user,ip,first,last,hits,ua,via) values(?,?,?,?,1,?,?) on conflict(user,ip) do update set last=excluded.last, hits=hits+1, ua=excluded.ua').run(user, ip, now, now, String(ua || '').slice(0, 200), via || '');
    db.prepare("update users set last_ip=?, last_seen=?, reg_ip=case when coalesce(reg_ip,'')='' then ? else reg_ip end where name=?").run(ip, now, ip, user);
  } catch (e) { console.log('[ip]', e.message); }
};
app.use((q, r, next) => { if (IPB.size && IPB.has(cip(q)) && /^\/api\//.test(q.path)) return r.status(403).json({ error: 'Access from your network has been blocked by the staff.' }); next(); });
// The GitHub repo may hold everything in one flat folder: fall back to files next to server.js
const newest = (...fs_) => fs_.filter(f => fs.existsSync(f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
// Version beacon: the browser polls this and reloads itself when the page or the server code changes
const BOOT = Date.now().toString(36); let VK = '', VH = '';
app.get('/api/version', (q, r) => {
  try { const f = newest(path.join(ROOT, 'public/index.html'), path.join(ROOT, 'index.html')), st = fs.statSync(f), k = f + st.mtimeMs + st.size;
    if (k !== VK) { VK = k; VH = crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 12); } } catch {}
  r.set('Cache-Control', 'no-store'); r.json({ v: VH, boot: BOOT });
});

// the app site is not for search engines (the welcome page on migv33.com is)
app.use((q, r, next) => { if (/^app\./i.test(String(q.headers['x-forwarded-host'] || q.headers.host || ''))) r.set('X-Robots-Tag', 'noindex, nofollow'); next(); });
// Speed: gzip the bigger API answers (lists, feeds). Small answers are sent as they are.
app.use('/api', (q, r, next) => {
  if (!/\bgzip\b/.test(String(q.headers['accept-encoding'] || ''))) return next();
  const orig = r.json.bind(r);
  r.json = obj => {
    let s; try { s = JSON.stringify(obj); } catch { return orig(obj); }
    if (typeof s !== 'string' || s.length < 1400 || r.headersSent) return orig(obj);
    zlib.gzip(s, { level: 5 }, (e, b) => { if (e || r.headersSent) return orig(obj); r.set({ 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding', 'Content-Type': 'application/json; charset=utf-8' }); r.end(b); });
    return r;
  };
  next();
});
// Speed: gzip/brotli for text assets (cached per file version) + browser caching for images
const ZC = new Map();
app.use((q, r, next) => {
  if (q.method !== 'GET' || /^\/(api|uploads)\//.test(q.path)) return next();
  const p = q.path === '/' ? '/index.html' : q.path;
  if (/\.(png|jpe?g|gif|webp|svg|ico|woff2?)$/i.test(p)) r.set('Cache-Control', 'public, max-age=86400');
  if (!/\.(html|js|css|json|svg|webmanifest)$/i.test(p) || /\.\./.test(p)) return next();
  const enc = String(q.headers['accept-encoding'] || ''), br = /\bbr\b/.test(enc), gz = /\bgzip\b/.test(enc);
  if (!br && !gz) return next();
  const f = /^\/index\.html$/.test(p) ? newest(path.join(ROOT, 'public/index.html'), path.join(ROOT, 'index.html')) : path.join(ROOT, 'public', decodeURIComponent(p));
  if (!f) return next();
  let st; try { st = fs.statSync(f); if (!st.isFile()) return next(); } catch { return next(); }
  const k = f + (br ? ':br' : ':gz'), hit = ZC.get(k);
  let buf = hit && hit.m === st.mtimeMs ? hit.b : null;
  if (!buf) { const raw = fs.readFileSync(f); buf = br ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : zlib.gzipSync(raw, { level: 6 }); ZC.set(k, { m: st.mtimeMs, b: buf }); }
  const etag = `W/"${st.mtimeMs.toString(36)}-${st.size.toString(36)}${br ? 'b' : 'g'}"`;
  r.set({ 'Content-Encoding': br ? 'br' : 'gzip', Vary: 'Accept-Encoding', ETag: etag, 'Cache-Control': /\.html$/i.test(p) ? 'no-cache' : 'public, max-age=3600', 'Content-Type': (r.type(path.extname(p)), r.get('Content-Type')) });
  if (q.headers['if-none-match'] === etag) return r.status(304).end();
  r.end(buf);
});
app.get(['/', '/index.html'], (q, r, next) => { const f = newest(path.join(ROOT, 'public/index.html'), path.join(ROOT, 'index.html')); f ? r.sendFile(f) : next(); });
const BADGE_FILES = { hmt: ['hmt.png', 'Head-Mentor-HMT.png', 'head-mentor-hmt.png'], vip: ['vip.png', 'VIP.png'] };
app.get('/badges/:f', (q, r, next) => {
  const n = q.params.f.replace(/\.png$/i, '').toLowerCase();
  if (!/^[a-z]+$/.test(n)) return next();
  const f = newest(...(BADGE_FILES[n] || [n + '.png']).flatMap(x => [path.join(ROOT, 'public/badges', x), path.join(ROOT, x)]));
  f ? r.sendFile(f) : next();
});
app.get(['/Logo.PNG', '/logo.png'], (q, r, next) => { const f = newest(path.join(ROOT, 'public/Logo.PNG'), path.join(ROOT, 'Logo.PNG')); f ? r.sendFile(f) : next(); });   // app icon (notifications, home screen)
app.get(['/admin','/admin/'], (q, r) => r.sendFile('admin.html', { root: 'public' }));
// ---- Speed: resized thumbnails (cached), flag cache, video faststart ----
import { execFile } from 'child_process';
let SHARP = null; try { SHARP = (await import('sharp')).default; } catch { console.log('[thumb] sharp not installed: run "npm install" to enable resized images'); }
const THUMB_W = new Set([64, 96, 160, 320, 480, 640, 960]);
fs.mkdirSync('uploads/.thumbs', { recursive: true });
const THUMB_BUSY = new Map();
app.get('/thumb', async (q, r) => {
  const u = String(q.query.u || ''), w = +q.query.w || 480;
  const m = /^\/uploads\/((?:reels\/)?[A-Za-z0-9_-]+\.(?:jpe?g|png|webp))$/i.exec(u);
  if (!m || !THUMB_W.has(w)) return r.redirect(302, /^\/uploads\//.test(u) && !u.includes('..') ? u : '/');
  const src = path.join(ROOT, 'uploads', m[1]);
  if (!fs.existsSync(src)) return r.status(404).end();
  if (!SHARP) return r.redirect(302, u);
  const out = path.join(ROOT, 'uploads/.thumbs', `${w}-${m[1].replace(/\//g, '_')}.webp`);
  try {
    if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(src).mtimeMs) {
      let job = THUMB_BUSY.get(out);
      if (!job) { job = SHARP(src).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toFile(out + '.tmp').then(() => fs.renameSync(out + '.tmp', out)).finally(() => THUMB_BUSY.delete(out)); THUMB_BUSY.set(out, job); }
      await job;
    }
    r.set({ 'Cache-Control': 'public, max-age=2592000, immutable', 'Content-Type': 'image/webp', 'X-Content-Type-Options': 'nosniff' }); r.sendFile(out);
  } catch { r.redirect(302, u); }
});
fs.mkdirSync('uploads/.flags', { recursive: true });
app.get('/flag/:c.png', async (q, r) => {
  const c = String(q.params.c || '').toLowerCase(); if (!/^[a-z]{2}(-[a-z]+)?$/.test(c)) return r.status(404).end();
  const f = path.join(ROOT, 'uploads/.flags', c + '.png');
  try {
    if (!fs.existsSync(f)) { const x = await fetch(`https://flagcdn.com/w40/${c}.png`); if (!x.ok) throw 0; fs.writeFileSync(f, Buffer.from(await x.arrayBuffer())); }
    r.set('Cache-Control', 'public, max-age=2592000, immutable'); r.sendFile(f);
  } catch { r.redirect(302, `https://flagcdn.com/w40/${c}.png`); }
});
// Reels: move the MP4 index (moov) to the front so playback starts without downloading the whole file
const fsMoovFront = f => { try { const fd = fs.openSync(f, 'r'), b = Buffer.alloc(65536), n = fs.readSync(fd, b, 0, 65536, 0); fs.closeSync(fd); const i = b.subarray(0, n).indexOf('moov'), j = b.subarray(0, n).indexOf('mdat'); return i >= 0 && (j < 0 || i < j); } catch { return true; } };
let FS_BUSY = false;
const faststartRun = () => {
  if (FS_BUSY) return; let files = []; try { files = fs.readdirSync('uploads/reels').filter(x => /\.(mp4|mov|m4v)$/i.test(x)).map(x => path.join(ROOT, 'uploads/reels', x)).filter(f => !fsMoovFront(f)).slice(0, 3); } catch {}
  if (!files.length) return; FS_BUSY = true;
  const next = () => { const f = files.shift(); if (!f) { FS_BUSY = false; return; } const tmp = f + '.fs.mp4'; execFile('ffmpeg', ['-y', '-v', 'error', '-i', f, '-c', 'copy', '-movflags', '+faststart', tmp], { timeout: 120000 }, e => { try { if (!e && fs.existsSync(tmp) && fs.statSync(tmp).size > 1000) fs.renameSync(tmp, f); else fs.rmSync(tmp, { force: true }); } catch {} next(); }); };
  next();
};
setTimeout(faststartRun, 20000); setInterval(faststartRun, 600000);
app.use('/.well-known', express.static('public/.well-known', { dotfiles: 'allow', setHeaders: res => res.set('Content-Type', 'application/json') }));  // Android app link verification (assetlinks.json)
app.use(express.static('public'));
fs.mkdirSync('uploads', { recursive: true });
app.use('/uploads', express.static('uploads', { maxAge: '7d', setHeaders: res => res.set('X-Content-Type-Options', 'nosniff') }));
const PUSH = createPush(db);
app.get('/api/push/key', (q, r) => r.json({ key: PUSH.publicKey }));
app.post('/api/call/decline', (q, r) => {   // the "Decline" button on the call notification (works without opening the app)
  const c = calls.get(String(q.body?.id || ''));
  if (c && c.state === 'ring' && c.key && q.body?.key === c.key) callEnd(c, 'declined', c.to);
  r.json({ ok: true });
});
const sign = (id, name) => jwt.sign({ id, name, tv: (db.prepare('select tv from users where id=?').get(id) || {}).tv || 0 }, SECRET, { expiresIn: '365d' });   // tv = session version: bumping it ends every older login
const bad = (r, m, s = 400) => r.status(s).json({ error: m });

const pending = new Map(); // username -> signup waiting for its email code
const hits = new Map();
const mailer = process.env.SMTP_HOST ? nodemailer.createTransport({
  host: process.env.SMTP_HOST, port: +(process.env.SMTP_PORT || 465), secure: (process.env.SMTP_PORT || '465') === '465',
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
}) : null;
async function sendCode(email, code) {
  if (!mailer) return console.log(`[verification] ${email}: ${code}`); // no SMTP set: code goes to the server log
  await mailer.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: email,
    subject: 'Your migv33 verification code', text: `Your verification code is ${code}. It expires in 10 minutes.` });
}
function createUser(name, p) {
  const i = db.prepare('insert into users(name,pass,full_name,email,gender) values(?,?,?,?,?)').run(name, p.hash, p.fullName, p.email, p.gender);
  pending.delete(name);
  db.prepare('update users set joined=? where name=?').run(Date.now(), name);
  db.prepare('update users set coins=coins+500, spins=spins+1 where name=?').run(name); addTx(name, 'other', 'Level 1 reward', 500);
  if (name.toLowerCase() === STAFF_USER) db.prepare("update users set role='staff', verified=1 where name=?").run(name);
  try { if (p.ref) refRecord(name, p.ref); } catch (e) { console.log('[ref]', e.message); }
  return sign(i.lastInsertRowid, name);
}
app.post('/api/signup/start', async (q, r) => {
  const now = Date.now();
  const h = (hits.get(q.ip) || []).filter(t => now - t < 3600e3);
  if (h.length >= 15) return bad(r, 'Too many attempts. Please try again later.', 429);
  hits.set(q.ip, [...h, now]);
  const { fullName = '', name = '', email = '', gender = '', pass = '', ref = '' } = q.body || {};
  if (fullName.trim().length < 2 || fullName.length > 40) return bad(r, 'Enter your full name.');
  if (/[A-Z]/.test(name)) return bad(r, 'Username cannot have capital letters. Use small letters only.');
  if (/\s/.test(name)) return bad(r, 'Username cannot have spaces.');
  if (/^[0-9]/.test(name)) return bad(r, 'Username cannot start with a number.');
  if (!/^[a-z0-9._-]{3,16}$/.test(name)) return bad(r, 'Username must be 3–16 characters: small letters (a–z), numbers, dot (.), dash (-) or underscore (_).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100) return bad(r, 'Enter a valid email address.');
  if (!['Male', 'Female', 'Other'].includes(gender)) return bad(r, 'Select your gender.');
  if (pass.length < 6) return bad(r, 'Password must be at least 6 characters.');
  const em = email.toLowerCase(), ln = name.toLowerCase();
  const claim = ln === STAFF_USER && STAFF_EMAIL && em === STAFF_EMAIL;
  if (!claim && (ln.includes(STAFF_USER) || ['admin', 'staff', 'mentor', 'headmentor', 'merchant', 'vip', 'support'].includes(ln))) return bad(r, 'That username is reserved.');
  if (db.prepare('select 1 from users where lower(name)=? or email=?').get(ln, em)) return bad(r, 'That username or email is already registered.', 409);
  if (!mailer) return bad(r, 'Email verification is not set up yet. Please try again later.', 503); // never create an account without the email code
  const code = String(crypto.randomInt(100000, 1000000));
  pending.set(name, { email: em, code, exp: now + 600e3, tries: 0, fullName: fullName.trim(), gender, ref: String(ref || '').slice(0, 20), hash: bcrypt.hashSync(pass, 10) });
  try { await sendCode(em, code); } catch (e) { console.error(e); return bad(r, 'Could not send the verification email. Please try again.', 502); }
  r.json({ ok: true });
});
app.post('/api/signup/verify', (q, r) => {
  const { name = '', code = '' } = q.body || {};
  const p = pending.get(name);
  if (!p || Date.now() > p.exp) return bad(r, 'Code expired. Go back and press Next to get a new one.');
  if (++p.tries > 5) { pending.delete(name); return bad(r, 'Too many wrong codes. Please start again.', 429); }
  if (String(code).trim() !== p.code) return bad(r, 'Wrong verification code.');
  try { r.json({ token: createUser(name, p) }); } catch { bad(r, 'That username or email is already registered.', 409); }
});
// ---------- Two-step verification (TOTP, RFC 6238: works with Google Authenticator, Authy, Microsoft Authenticator…) ----------
for (const a of ["alter table users add column totp_secret text default ''", 'alter table users add column totp_on int default 0', "alter table users add column call_priv text default 'everyone'"]) { try { db.exec(a); } catch {} }
const totpFails = new Map();
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const b32enc = buf => { let bits = '', o = ''; for (const x of buf) bits += x.toString(2).padStart(8, '0'); for (let i = 0; i < bits.length; i += 5) o += B32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]; return o; };
const b32dec = str => { let bits = ''; for (const c of String(str).toUpperCase().replace(/[^A-Z2-7]/g, '')) bits += B32.indexOf(c).toString(2).padStart(5, '0'); const o = []; for (let i = 0; i + 8 <= bits.length; i += 8) o.push(parseInt(bits.slice(i, i + 8), 2)); return Buffer.from(o); };
const totpAt = (secret, step) => { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(step)); const h = crypto.createHmac('sha1', b32dec(secret)).update(b).digest(); const o = h[19] & 15; return String(((h[o] & 127) << 24 | h[o + 1] << 16 | h[o + 2] << 8 | h[o + 3]) % 1e6).padStart(6, '0'); };
const totpCheck = (secret, code) => { if (!/^[0-9]{6}$/.test(code)) return false; const n = Math.floor(Date.now() / 30e3); for (const d of [0, -1, 1]) { const a = Buffer.from(totpAt(secret, n + d)), b = Buffer.from(code); if (crypto.timingSafeEqual(a, b)) return true; } return false; };
app.post('/api/login', (q, r) => {
  const { name, pass } = q.body || {};
  const u = db.prepare('select * from users where lower(name)=lower(?)').get(name || '');
  if (!u || !bcrypt.compareSync(pass || '', u.pass)) return bad(r, 'Wrong username or password', 401);
  if (u.banned) return bad(r, 'This account has been banned.' + (u.ban_reason ? ' Reason: ' + u.ban_reason : ''), 403);
  if (u.totp_on && u.totp_secret) {   // two-step verification: the password alone is not enough
    const code = String((q.body || {}).code || '').replace(/\s/g, '');
    if (!code) return r.json({ need2fa: true });
    const f = totpFails.get(u.name) || { n: 0, t: 0 };
    if (f.n >= 5 && Date.now() - f.t < 600e3) return bad(r, 'Too many wrong codes. Try again in 10 minutes.', 429);
    if (!totpCheck(u.totp_secret, code)) { totpFails.set(u.name, { n: (Date.now() - f.t < 600e3 ? f.n : 0) + 1, t: Date.now() }); return bad(r, 'Wrong authentication code.', 401); }
    totpFails.delete(u.name);
  }
  trackIp(u.name, cip(q), q.headers['user-agent'], 'login');
  r.json({ token: sign(u.id, u.name) });
});

// ---------- Forgot password: 6-digit code by email ----------
const resets = new Map(); // username -> { code, exp, tries }
const fhits = new Map();
app.post('/api/forgot', async (q, r) => {
  const now = Date.now(), h = (fhits.get(q.ip) || []).filter(t => now - t < 3600e3);
  if (h.length >= 8) return bad(r, 'Too many attempts. Please try again later.', 429);
  fhits.set(q.ip, [...h, now]);
  const id = String((q.body || {}).id || '').trim().toLowerCase().slice(0, 100);
  if (!id) return bad(r, 'Enter your username or email.');
  if (!mailer) return bad(r, 'Email is not set up yet. Please try again later.', 503);
  const u = db.prepare('select name,email from users where lower(name)=? or lower(email)=?').get(id, id);
  if (u && u.email) {
    const code = String(crypto.randomInt(100000, 1000000));
    resets.set(u.name.toLowerCase(), { code, exp: now + 600e3, tries: 0 });
    try { await mailer.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: u.email, subject: 'Reset your migv33 password', text: `Your password reset code is ${code}. It expires in 10 minutes. If you did not ask for this, ignore this email.` }); }
    catch (e) { console.error(e); return bad(r, 'Could not send the email. Please try again.', 502); }
  }
  const mk = e => { const k = String(e).lastIndexOf('@'), l = k < 0 ? String(e) : String(e).slice(0, k), d = k < 0 ? '' : String(e).slice(k); return (l.length >= 4 ? l.slice(0, 2) + '***' + l.slice(-1) : l.slice(0, 1) + '***') + d; };
  r.json({ ok: true, hint: mk(u && u.email ? u.email : (id.includes('@') ? id : id + '@gmail.com')) });   // same shape whether or not the account exists
});
app.post('/api/reset', (q, r) => {
  const { id = '', code = '', pass = '' } = q.body || {};
  const u = db.prepare('select name from users where lower(name)=? or lower(email)=?').get(String(id).trim().toLowerCase(), String(id).trim().toLowerCase());
  const p = u && resets.get(u.name.toLowerCase());
  if (!p || Date.now() > p.exp) return bad(r, 'Code expired. Go back and request a new one.');
  if (++p.tries > 5) { resets.delete(u.name.toLowerCase()); return bad(r, 'Too many wrong codes. Please request a new one.', 429); }
  if (String(code).trim() !== p.code) return bad(r, 'Wrong code.');
  if (String(pass).length < 6) return bad(r, 'Password must be at least 6 characters.');
  db.prepare('update users set pass=?, tv=coalesce(tv,0)+1 where name=?').run(bcrypt.hashSync(pass, 10), u.name); try { kickOld(u.name); } catch {}
  resets.delete(u.name.toLowerCase());
  r.json({ ok: true });
});

// ---------- Social API ----------
db.exec(`create table if not exists posts(id integer primary key, user text, text text, shares int default 0, ts int);
create table if not exists reacts(post int, user text, primary key(post,user));
create table if not exists comments(id integer primary key, post int, user text, text text, ts int);
create table if not exists friends(a text, b text, status text, primary key(a,b));
create table if not exists txs(id integer primary key, user text, kind text, title text, amount int, ts int);
create table if not exists rooms(name text primary key, cat text, owner text);
create table if not exists favs(user text, room text, primary key(user,room));
create table if not exists bans(room text, user text, by text, ts int, until int default 0, primary key(room,user));
create table if not exists room_mods(room text, user text, primary key(room,user));
create table if not exists room_cfg(room text primary key, locked int default 0, silence_until int default 0, announce text default '');
create table if not exists blocks(a text, b text, primary key(a,b));
create table if not exists call_log(id integer primary key autoincrement, a text, b text, kind text, status text, dur integer default 0, ts integer);
create index if not exists call_log_a on call_log(a);
create index if not exists call_log_b on call_log(b);
create table if not exists tp_pending(room text, hand text, user text, amount int);
create table if not exists tp_hands(id integer primary key, ts int, info text);
create table if not exists rb_pending(room text, round int, user text, option text, amount int);
create table if not exists lc_pending(room text, user text, amount int);
create table if not exists mutes(room text, user text, until int, primary key(room,user))`);
for (const a of ['alter table room_mods add column super int default 0', 'alter table rooms add column cap int default 0', "alter table rooms add column descr text default ''", 'alter table rooms add column minlv int default 0']) { try { db.exec(a); } catch {} }
db.exec(`create table if not exists room_game(room text primary key, game text);
create table if not exists kv(k text primary key, v text)`);
const gameOf = room => db.prepare('select game from room_game where room=?').get(room)?.game || '';
try { db.exec("alter table rooms add column flag text default ''"); } catch {}
// Rooms: every Asian country (with its flag) in Chat Rooms, and one room per game bot in Game Rooms.
const ASIA = [['Afghanistan','af'],['Armenia','am'],['Azerbaijan','az'],['Bahrain','bh'],['Bangladesh','bd'],['Bhutan','bt'],['Brunei','bn'],['Cambodia','kh'],['China','cn'],['Cyprus','cy'],['Georgia','ge'],['Hong Kong','hk'],['India','in'],['Indonesia','id'],['Iran','ir'],['Iraq','iq'],['Israel','il'],['Japan','jp'],['Jordan','jo'],['Kazakhstan','kz'],['Kuwait','kw'],['Kyrgyzstan','kg'],['Laos','la'],['Lebanon','lb'],['Malaysia','my'],['Maldives','mv'],['Mongolia','mn'],['Myanmar','mm'],['Nepal','np'],['North Korea','kp'],['Oman','om'],['Pakistan','pk'],['Palestine','ps'],['Philippines','ph'],['Qatar','qa'],['Saudi Arabia','sa'],['Singapore','sg'],['South Korea','kr'],['Sri Lanka','lk'],['Syria','sy'],['Taiwan','tw'],['Tajikistan','tj'],['Thailand','th'],['Timor Leste','tl'],['Turkey','tr'],['Turkmenistan','tm'],['United Arab Emirates','ae'],['Uzbekistan','uz'],['Vietnam','vn'],['Yemen','ye']];
const GAME_ROOMS = [['LowCard', 'lowcard'], ['Cricket', 'cricket'], ['Dice', 'dice'], ['TeenPatti', 'tp'], ['Royale Battle', 'royale']];
try { db.exec('alter table users add column vip int default 0'); } catch {}
if (!db.prepare("select 1 from kv where k='vip_flag_v1'").get()) {   // the old 'vip' role becomes a VIP badge, like Verified
  db.prepare("update users set vip=1, role='user' where role='vip'").run();
  db.prepare("insert into kv values('vip_flag_v1','1')").run();
}
if (!db.prepare("select 1 from kv where k='rooms_asia_v1'").get()) {   // first start with this version only: remove all old rooms
  db.transaction(() => {
    for (const t of ['rooms', 'favs', 'bans', 'room_mods', 'room_cfg', 'mutes', 'msgs', 'room_game', 'tp_pending', 'rb_pending', 'lc_pending']) { try { db.exec(`delete from ${t}`); } catch {} }
    try { db.exec('delete from room_seen'); db.exec('delete from room_since'); } catch {}
    db.prepare("insert into kv values('rooms_asia_v1','1')").run();
  })();
}
for (const [n, f] of ASIA) { db.prepare('insert or ignore into rooms(name,cat,owner,flag) values(?,?,?,?)').run(n, 'official', null, f); db.prepare("update rooms set flag=? where name=? and coalesce(flag,'')=''").run(f, n); }
for (const [n, g] of GAME_ROOMS) { db.prepare('insert or ignore into rooms(name,cat,owner) values(?,?,?)').run(n, 'game', null); db.prepare('insert or ignore into room_game values(?,?)').run(n, g); }
const roomOk = n => /^dm:/.test(n) || !!db.prepare('select 1 from rooms where name=?').get(n);
const auth = (q, r, next) => {
  let u;
  try { const t = jwt.verify((q.headers.authorization || '').slice(7), SECRET); u = db.prepare('select name,banned,ban_reason,tv from users where id=?').get(t.id); if (u && (t.tv || 0) !== (u.tv || 0)) u = null; } catch {}
  if (!u) return bad(r, 'Please log in again', 401);
  if (u.banned) return bad(r, 'Your account has been banned.' + (u.ban_reason ? ' Reason: ' + u.ban_reason : ''), 403);
  q.user = u.name; trackIp(u.name, cip(q), q.headers['user-agent'], 'api');
  if (q.path.startsWith('/api/admin/') && roleOf(u.name) === 'admin') { const need = PATH_PERM.find(([re]) => re.test(q.path))?.[1], mine = admPerms()[u.name] || []; if (need && (need === '*' ? mine.length : mine.includes(need))) q.admPass = true; }
  next();
};
const ADM_PERMS = { users: 'Users: edit accounts, coins, bans', rooms: 'Chatrooms', store: 'Store: gifts, avatar parts, emoticons', ann: 'Announcements', head: 'Headlines', lb: 'Leaderboards', support: 'Support mail', ips: 'Blocked IPs', del: 'Deletion requests', log: 'Moderation log', roles: 'Verification & roles' };
const admPerms = () => { try { return JSON.parse(db.prepare("select v from kv where k='admin_perms'").get()?.v || '{}'); } catch { return {}; } };
const PATH_PERM = [[/^\/api\/admin\/(users|countries)/, 'users'], [/^\/api\/admin\/rooms/, 'rooms'], [/^\/api\/admin\/(gifts|avatar-parts|emoticons)/, 'store'], [/^\/api\/admin\/announcements/, 'ann'], [/^\/api\/admin\/headline/, 'head'], [/^\/api\/admin\/lb/, 'lb'], [/^\/api\/admin\/support/, 'support'], [/^\/api\/admin\/(ipbans|ipban|ipunban)/, 'ips'], [/^\/api\/admin\/delete-requests/, 'del'], [/^\/api\/admin\/log/, 'log'], [/^\/api\/admin\/(role|verify|requests)/, 'roles'], [/^\/api\/admin\/stats/, '*']];
const isStaffQ = q => roleOf(q.user) === 'staff' || !!q.admPass;
const addTx = (user, kind, title, amount) => { const x = db.prepare('insert into txs(user,kind,title,amount,ts) values(?,?,?,?,?)').run(user, kind, title, amount, Date.now()); try { lbFromTx(user, kind, title, amount); } catch (e) { console.log('[lb]', e.message); } try { actFromTx(user, kind, title, amount); } catch (e) { console.log('[act]', e.message); } return x; };
const roleOf = n => db.prepare('select role from users where name=?').get(n)?.role || 'user';
// ---- Levels: STEPS[L-1] = XP needed to go from level L to L+1. Past level 27 the cost grows by 392.5 per level. ----
const MAXLV = 1000;
const STEPS = [20, 98, 176, 253, 331, 409, 487, 564, 640, 641, 760, 878, 996, 1113, 1231, 1349, 1467, 1584, 1702, 1820, 1938, 2056, 2172, 2290, 2291, 2684, 3076];
const lvStep0 = L => STEPS[L - 1] ?? Math.round(3076 + 392.5 * (L - 27));
const lvStep = L => lvStep0(L) * (L >= 20 ? 2 : 1); // from level 20 onward every level costs double XP
const CUM = [0, 0]; for (let L = 1; L < MAXLV; L++) CUM[L + 1] = CUM[L] + lvStep(L);
const level = xp => { let lo = 1, hi = MAXLV; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (CUM[m] <= xp) lo = m; else hi = m - 1; } return lo; };
const REWARDS = { 1: 500, 5: 500, 10: 1000, 15: 3000, 20: 5000, 25: 10000, 30: 15000, 35: 20000, 40: 25000, 45: 30000, 50: 35000, 55: 40000, 60: 45000, 65: 50000, 70: 60000, 75: 70000, 80: 80000 };
const levelReward = L => REWARDS[L] || (L >= 90 && L % 10 === 0 ? L * 1000 : 0);
function addXp(name, n) {
  const u = db.prepare('select xp from users where name=?').get(name); if (!u) return;
  const before = level(u.xp), xp = u.xp + n, after = level(xp);
  db.prepare('update users set xp=? where name=?').run(xp, name);
  let total = 0;
  for (let L = before + 1; L <= after; L++) { const rw = levelReward(L); if (rw) { total += rw; db.prepare('update users set coins=coins+? where name=?').run(rw, name); addTx(name, 'other', `Level ${L} reward`, rw); } }
  if (after > before) setImmediate(() => notify(name, 'rewards', `Level up! You reached level ${after}${total ? ` (+${total.toLocaleString()} coins)` : ''}`));
  if (after > before) { try { refPay(name, after); grantPerks(name, after); } catch (e) { console.log('[perk]', e.message); } }
  if (after > before) wss.clients.forEach(w => { if (w.user === name) { send(w, { t: 'levelup', level: after, reward: total }); send(w, { t: 'coins', coins: coins(name) }); } });
}

// ---------- Chatroom levels: chat, gifts and games add room XP; the owner earns 2% of the coins spent in the room each day ----------
db.exec(`create table if not exists room_stat(room text primary key, xp real default 0);
create table if not exists room_day(room text, day text, spent int default 0, paid int default 0, primary key(room,day))`);
const TZOFF = 6 * 3600e3, DAYMS = 864e5;   // days roll over at 12:00 midnight, Bangladesh time
const dayKey = (t = Date.now()) => new Date(t + TZOFF).toISOString().slice(0, 10);
const nextMidnight = (t = Date.now()) => Math.floor((t + TZOFF) / DAYMS) * DAYMS + DAYMS - TZOFF;
const roomLevel = xp => Math.min(100, 1 + Math.floor(Math.sqrt(Math.max(0, xp || 0) / 200)));   // L2 = 200 XP, L3 = 800, L10 = 16,200
const roomXpOf = room => db.prepare('select xp from room_stat where room=?').get(room)?.xp || 0;
const ROOM_OWNER_PCT = 0.02;
function roomXp(room, n) {
  if (!room || /^dm:/.test(room) || !(n > 0)) return;
  const before = roomLevel(roomXpOf(room));
  db.prepare('insert into room_stat(room,xp) values(?,?) on conflict(room) do update set xp=xp+?').run(room, n, n);
  const after = roomLevel(roomXpOf(room));
  if (after > before) setImmediate(() => { try { wss.clients.forEach(w => { try { send(w, { t: 'rlv', room, lvl: after }); } catch {} }); } catch {} try { cast(room, { t: 'msg', room, user: 'Room', text: `🎉 This room reached Level ${after}!`, kind: 'game', ts: Date.now(), role: '' }); } catch {} });
}
function roomSpend(room, coins) {
  if (!room || /^dm:/.test(room) || !(coins > 0)) return;
  db.prepare('insert into room_day(room,day,spent) values(?,?,?) on conflict(room,day) do update set spent=spent+?').run(room, dayKey(), coins, coins);
}
const curRoom = user => { for (const w of wss.clients) if (w.user === user && w.room && !/^dm:/.test(w.room)) return w.room; return ''; };
const giftXpVal = price => { const t = GIFT_XP.find(x => price <= x[0]) || GIFT_XP[GIFT_XP.length - 1]; return t[2] / t[1]; };
function payRoomOwners() {
  const today = dayKey();
  for (const x of db.prepare('select room,day,spent from room_day where paid=0 and day<?').all(today)) {
    const owner = db.prepare('select owner from rooms where name=?').get(x.room)?.owner, amt = Math.floor(x.spent * ROOM_OWNER_PCT);
    db.prepare('update room_day set paid=1 where room=? and day=?').run(x.room, x.day);
    if (!owner || amt < 1 || !db.prepare('select 1 from users where name=?').get(owner)) continue;
    db.prepare('update users set coins=coins+? where name=?').run(amt, owner);
    addTx(owner, 'other', `Room earnings · Room: ${x.room} · 2% of ${x.spent.toLocaleString()} coins spent on ${x.day}`, amt);
    setImmediate(() => { notify(owner, 'rewards', `Your room ${x.room} earned you ${amt.toLocaleString()} coins (2% of today's spending)`); pushCoins(owner); });
  }
  db.prepare('delete from room_day where paid=1 and day<?').run(dayKey(Date.now() - 14 * DAYMS));
}

// ---------- Daily leaderboards: Top 3 of the day win coins at midnight ----------
db.exec(`create table if not exists lb_day(day text, cat text, user text, score real default 0, primary key(day,cat,user));
create table if not exists lb_paid(day text, cat text, ts int, primary key(day,cat));
create table if not exists lb_award(id integer primary key, day text, cat text, rank int, user text, score real, coins int, ts int)`);
const LB_CATS = { gift: 'Top 3 Gift Sender', lowcard: 'Top 3 Low Card Player', dice: 'Top 3 Dice Player', cricket: 'Top 3 Cricket Player', tp: 'Top 3 Teen Patti Player', ludo: 'Top 3 Ludo Player', giftrecv: 'Top 3 Gift Receiver', royale: 'Top 3 Legendary Battle Player', active: 'Top 3 Active Player' };
const LB_HOW = { gift: 'Coins spent on gifts today', lowcard: 'Coins won in Low Card today', dice: 'Coins won in Dice today', cricket: 'Coins won in Cricket today', tp: 'Coins won in Teen Patti today', ludo: 'Coins won in Ludo today', giftrecv: 'Coins received in gifts today', royale: 'Coins won in Legendary Battle today', active: 'Online minutes + messages sent today' };
const LB_PRIZE = [15000, 10000, 5000];
let LBC = null;
const lbCfg = () => LBC || (LBC = (() => { try { return JSON.parse(db.prepare("select v from kv where k='lb_cfg'").get()?.v || '{}'); } catch { return {}; } })());
const lbSave = c => { LBC = c; db.prepare("insert or replace into kv(k,v) values('lb_cfg',?)").run(JSON.stringify(c)); };
const lbLive = (cat, day = dayKey()) => { const c = lbCfg()[cat]; return !!(c && c.on && c.start <= day); };
const lbEligible = u => { const x = db.prepare('select role,banned from users where name=?').get(u); return !!x && !x.banned && !['staff', 'admin'].includes(x.role) && !/ Bot$/.test(u); };
function lbAdd(cat, user, n) {
  if (!user || !(n > 0) || !lbLive(cat)) return;
  db.prepare('insert into lb_day(day,cat,user,score) values(?,?,?,?) on conflict(day,cat,user) do update set score=score+?').run(dayKey(), cat, user, n, n);
}
function lbFromTx(user, kind, title, amount) {
  if (kind === 'gift' || kind === 'gs') { if (amount < 0 && /^Sent /.test(title)) lbAdd('gift', user, -amount); else if (amount > 0 && kind === 'gift' && / from /.test(title)) lbAdd('giftrecv', user, amount); return; }
  if (kind !== 'game' || !(amount > 0)) return;
  const c = /^LowCard Bot: win/.test(title) ? 'lowcard' : /^Dice Bot: win/.test(title) ? 'dice' : /^Cricket Bot: payout/.test(title) ? 'cricket' : /^Teen Patti Gold: win/.test(title) ? 'tp' : /^Ludo: win/.test(title) ? 'ludo' : /^Royale Battle: win/.test(title) ? 'royale' : '';
  if (c) lbAdd(c, user, amount);
}
const lbTop = (day, cat, n = 3) => db.prepare('select user,score from lb_day where day=? and cat=? order by score desc, user limit ?').all(day, cat, n + 20).filter(x => lbEligible(x.user)).slice(0, n);
function lbPay() {
  const today = dayKey(), cfg = lbCfg();
  for (const cat of Object.keys(LB_CATS)) {
    const c = cfg[cat]; if (!c || !c.on) continue;
    for (let t = Date.now() - 3 * DAYMS; dayKey(t) < today; t += DAYMS) {
      const day = dayKey(t); if (day < c.start || db.prepare('select 1 from lb_paid where day=? and cat=?').get(day, cat)) continue;
      db.prepare('insert into lb_paid values(?,?,?)').run(day, cat, Date.now());
      lbTop(day, cat).forEach((w, i) => {
        if (!(w.score > 0)) return;
        db.prepare('update users set coins=coins+? where name=?').run(LB_PRIZE[i], w.user);
        db.prepare('insert into lb_award(day,cat,rank,user,score,coins,ts) values(?,?,?,?,?,?,?)').run(day, cat, i + 1, w.user, w.score, LB_PRIZE[i], Date.now());
        addTx(w.user, 'other', `Leaderboard reward · ${LB_CATS[cat]} · #${i + 1} on ${day}`, LB_PRIZE[i]);
        setImmediate(() => { notify(w.user, 'rewards', `You finished #${i + 1} in ${LB_CATS[cat]}! +${LB_PRIZE[i].toLocaleString()} coins`); pushCoins(w.user); });
      });
    }
  }
  db.prepare('delete from lb_day where day<?').run(dayKey(Date.now() - 40 * DAYMS)); db.prepare('delete from act_day where day<?').run(dayKey(Date.now() - 40 * DAYMS));
}
setInterval(() => { try { lbPay(); payRoomOwners(); } catch (e) { console.error('[daily]', e); } }, 30e3).unref();

/* ---------- period helpers (Bangladesh midnight): daily / weekly (Mon–Sun) / monthly ---------- */
function periodOf(p) {
  const now = Date.now(), today = dayKey(now);
  if (p === 'weekly') { const dow = (new Date(now + TZOFF).getUTCDay() + 6) % 7; return { p, from: dayKey(now - dow * DAYMS), to: today, endsAt: nextMidnight(now) + (6 - dow) * DAYMS }; }
  if (p === 'monthly') { const d = new Date(now + TZOFF); return { p, from: today.slice(0, 8) + '01', to: today, endsAt: Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - TZOFF }; }
  return { p: 'daily', from: today, to: today, endsAt: nextMidnight(now) };
}
const lbTopRange = (from, to, cat, n = 10) => db.prepare('select user,sum(score) score from lb_day where day>=? and day<=? and cat=? group by user order by score desc, user limit ?').all(from, to, cat, n + 20).filter(x => lbEligible(x.user)).slice(0, n);
/* ---------- activity points (Rewards page): everything a member does in a day earns points, with a daily cap per activity ---------- */
db.exec('create table if not exists act_day(day text, user text, kind text, n real default 0, primary key(day,user,kind))');
const RW_ACT = {   // kind: [label, points per unit, daily cap in points (0 = none), unit shown]
  open: ['Opened the app', 5, 5], online: ['Time online', 1, 60, 'min'], msg: ['Messages', 1, 50], game: ['Games', 1, 100],
  post: ['Posts & comments', 1, 30], gs: ['Gifts sent', 1, 0], gr: ['Gifts received', 1, 0], gsc: ['Coins gifted', 0, 0], grc: ['Coins received', 0, 0] };
function actAdd(user, kind, n = 1) {
  if (!user || !RW_ACT[kind] || !(n > 0)) return;
  try { db.prepare('insert into act_day(day,user,kind,n) values(?,?,?,?) on conflict(day,user,kind) do update set n=n+?').run(dayKey(), user, kind, n, n); } catch (e) { console.log('[act]', e.message); }
  try { missionNote(user, kind); } catch (e) { console.log('[mission-note]', e.message); }
}
function actFromTx(user, kind, title, amount) {
  if (kind === 'game' && amount < 0) return actAdd(user, 'game', 1);
  if (kind === 'gift' || kind === 'gs') {
    if (amount < 0 && /^Sent /.test(title)) { actAdd(user, 'gs', 1); actAdd(user, 'gsc', -amount); }
    else if (amount > 0) { actAdd(user, 'gr', 1); actAdd(user, 'grc', amount); }
  }
}
const actPts = (kind, n) => { const a = RW_ACT[kind]; if (!a) return 0; const v = Math.floor(n * a[1]); return a[2] ? Math.min(v, a[2]) : v; };
// one minute tick: counts "opened the app" and minutes online for every member who has the app in front of them
const actSeen = new Set(); let actSeenDay = '';
setInterval(() => {
  try {
    const d = dayKey(); if (d !== actSeenDay) { actSeenDay = d; actSeen.clear(); }
    const here = new Set(); for (const w of wss.clients) if (w.user && w.readyState === 1 && !w.emb && !w.hiddenAt) here.add(w.user);
    for (const u of here) { if (!actSeen.has(u)) { actSeen.add(u); actAdd(u, 'open', 1); } actAdd(u, 'online', 1); }
  } catch (e) { console.log('[act]', e.message); }
}, 60e3).unref();
const ACTC = new Map();
function actBoard(per) {
  const k = per.p, c = ACTC.get(k); if (c && Date.now() - c.at < 30e3) return c.v;
  const tot = new Map();
  for (const x of db.prepare('select day,user,kind,n from act_day where day>=? and day<=?').all(per.from, per.to)) tot.set(x.user, (tot.get(x.user) || 0) + actPts(x.kind, x.n));
  const v = [...tot].filter(([u, p]) => p > 0 && lbEligible(u)).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([user, pts], i) => ({ rank: i + 1, user, pts }));
  ACTC.set(k, { at: Date.now(), v }); return v;
}
const selfProfile = n => { const p = profile(n); if (p && isInv(n)) p.presence = 'invisible'; return p; };
const profile = n => { const u = db.prepare('select name,full_name,gender,country,bio,status_text,presence,xp,coins,role,joined,cover,avatar,avatar_art,avatar_mode from users where name=?').get(n); if (!u) return u; const { avatar, avatar_art, avatar_mode, ...rest } = u; return { ...rest, presence: livePres(u.name, u.presence), level: level(u.xp), hasPhoto: !!avatar, hasArt: !!avatar_art, avatarMode: avatar_mode === 'avatar' && avatar_art ? 'avatar' : 'photo' }; };
const ok = fn => (q, r) => { const f = e => { console.error(e); if (!r.headersSent) bad(r, 'Server error', 500); }; try { const x = fn(q, r); if (x && x.catch) x.catch(f); } catch (e) { f(e); } };
/* ---------- Two sites: migv33.com (welcome + log in) and app.migv33.com (the app) ----------
   Log in happens on migv33.com. To open the app, the browser gets a one-time code (valid 60 seconds, usable once)
   and trades it on app.migv33.com for a login token. The token itself never travels in a link. */
const HANDOFF = new Map(), HO_HITS = new Map();
const hoClean = () => { const n = Date.now(); for (const [k, v] of HANDOFF) if (v.exp < n) HANDOFF.delete(k); for (const [k, v] of HO_HITS) if (v.t < n) HO_HITS.delete(k); };
setInterval(hoClean, 30000).unref?.();
const hoLimit = (q, max) => { const k = cip(q), n = Date.now(), v = HO_HITS.get(k); if (!v || v.t < n) { HO_HITS.set(k, { t: n + 60000, c: 1 }); return false; } return ++v.c > max; };
app.post('/api/handoff', auth, ok((q, r) => {
  if (hoLimit(q, 20)) return bad(r, 'Too many tries. Wait a minute.', 429);
  const u = db.prepare('select id,name from users where name=?').get(q.user); if (!u) return bad(r, 'Please log in again', 401);
  const code = crypto.randomBytes(24).toString('base64url');
  HANDOFF.set(code, { id: u.id, name: u.name, exp: Date.now() + 60000 });
  r.set('Cache-Control', 'no-store'); r.json({ code });
}));
app.post('/api/handoff/redeem', ok((q, r) => {
  if (hoLimit(q, 40)) return bad(r, 'Too many tries. Wait a minute.', 429);
  const code = String(q.body?.code || ''), h = HANDOFF.get(code);
  HANDOFF.delete(code);
  if (!h || h.exp < Date.now()) return bad(r, 'This sign-in link has expired. Please log in again.', 401);
  const u = db.prepare('select banned from users where id=?').get(h.id); if (!u || u.banned) return bad(r, 'Please log in again', 401);
  r.set('Cache-Control', 'no-store'); r.json({ token: sign(h.id, h.name) });
}));
app.get('/api/notif-prefs', auth, ok((q, r) => { const m = notifMuted(q.user); r.json(Object.fromEntries(NGRP.map(g => [g, !m.includes(g)]))); }));
app.put('/api/notif-prefs', auth, ok((q, r) => {
  const b = q.body || {}, m = notifMuted(q.user).filter(g => NGRP.includes(g));
  for (const g of NGRP) if (typeof b[g] === 'boolean') { const i = m.indexOf(g); if (!b[g] && i < 0) m.push(g); if (b[g] && i >= 0) m.splice(i, 1); }
  db.prepare('insert or replace into kv(k,v) values(?,?)').run('nmute:' + q.user, JSON.stringify(m)); r.json(Object.fromEntries(NGRP.map(g => [g, !m.includes(g)])));
}));
/* Chat frames (Bubble Magic): a cosmetic frame around a user's chat lines, picked in Settings and shown to everyone in the room. */
const BFRAMES = ['glass', 'neon', 'gold', 'rose', 'mint', 'fire', 'aurora', 'royal'];
let bfCache = { t: 0, m: {} };
app.get('/api/bubbles', auth, ok((q, r) => {
  if (Date.now() - bfCache.t > 15000) { const m = {}; for (const x of db.prepare("select k,v from kv where k like 'bf:%'").all()) if (BFRAMES.includes(x.v)) m[x.k.slice(3)] = x.v; bfCache = { t: Date.now(), m }; }
  r.json({ frames: BFRAMES, all: bfCache.m, mine: bfCache.m[q.user] || '' });
}));
app.put('/api/bubble', auth, ok((q, r) => {
  const k = String(q.body?.frame || '');
  if (k && !BFRAMES.includes(k)) return bad(r, 'Unknown frame', 400);
  if (k) db.prepare('insert or replace into kv(k,v) values(?,?)').run('bf:' + q.user, k); else db.prepare('delete from kv where k=?').run('bf:' + q.user);
  bfCache.t = 0; r.json({ ok: true, mine: k });
}));
/* ---------- Daily missions: finish an activity target today, tap Claim, coins are paid once per mission per day (resets at 12:00 midnight Bangladesh time) ---------- */
db.exec('create table if not exists mission_claim(day text, user text, k text, coins int, ts int, primary key(day,user,k))');
const MISSIONS = [   // k, label, description, activity kind, target, unit shown, coins  (change the numbers here to tune the economy)
  { k: 'login',  label: 'Daily login',            desc: 'Open Migv33 on your phone or the web.',        kind: 'open',   need: 1,  unit: '',    coins: 50 },
  { k: 'online', label: 'Active for 1 hour',      desc: 'Time with Migv33 open in front of you, today.', kind: 'online', need: 60, unit: 'min', coins: 150 },
  { k: 'msg',    label: 'Send 30 messages',       desc: 'Chat in any chatroom.',                         kind: 'msg',    need: 30, unit: '',    coins: 100 },
  { k: 'game',   label: 'Play 10 room games',     desc: 'Chatroom games that you join and that get played.', kind: 'game', need: 10, unit: '',  coins: 200 },
  { k: 'gift',   label: 'Send 5 gifts',           desc: 'A gift shower counts every gift in it.',        kind: 'gs',     need: 5,  unit: '',    coins: 200 },
  { k: 'post',   label: 'Post or comment 5 times', desc: 'On the Home feed.',                            kind: 'post',   need: 5,  unit: '',    coins: 100 },
];
const missionState = user => {
  const day = dayKey(), have = Object.fromEntries(db.prepare('select kind,n from act_day where day=? and user=?').all(day, user).map(x => [x.kind, x.n]));
  const done = new Set(db.prepare('select k from mission_claim where day=? and user=?').all(day, user).map(x => x.k));
  return MISSIONS.map(m => { const n = Math.min(Math.floor(have[m.kind] || 0), m.need); return { k: m.k, label: m.label, desc: m.desc, unit: m.unit, need: m.need, n, coins: m.coins, ready: n >= m.need, claimed: done.has(m.k) }; });
};
// tell the player the moment a mission is finished (once per mission per day): bell + pop-up with a Claim button that opens Rewards
db.exec('create table if not exists mission_note(day text, user text, k text, primary key(day,user,k))');
function missionNote(user, kind) {
  const ms = MISSIONS.filter(m => m.kind === kind); if (!ms.length) return;
  const day = dayKey(), n = db.prepare('select n from act_day where day=? and user=? and kind=?').get(day, user, kind)?.n || 0;
  for (const m of ms) {
    if (n < m.need) continue;
    if (db.prepare('insert or ignore into mission_note(day,user,k) values(?,?,?)').run(day, user, m.k).changes)
      notify(user, 'rewards', `Mission complete: ${m.label}. Claim your ${m.coins} coins!`, 'rewards:' + m.k);
  }
}
app.get('/api/missions', auth, ok((q, r) => {
  const list = missionState(q.user);
  r.json({ now: Date.now(), endsAt: nextMidnight(), list, total: MISSIONS.reduce((t, m) => t + m.coins, 0), earned: list.filter(m => m.claimed).reduce((t, m) => t + m.coins, 0) });
}));
app.post('/api/missions/:k/claim', auth, ok((q, r) => {
  const m = MISSIONS.find(x => x.k === q.params.k); if (!m) return bad(r, 'Unknown mission', 404);
  const st = missionState(q.user).find(x => x.k === m.k);
  if (!st.ready) return bad(r, 'This mission is not finished yet.', 400);
  const day = dayKey();
  const res = db.prepare('insert or ignore into mission_claim(day,user,k,coins,ts) values(?,?,?,?,?)').run(day, q.user, m.k, m.coins, Date.now());
  if (!res.changes) return bad(r, 'Already claimed today.', 409);   // the unique key makes a double tap pay only once
  db.prepare('update users set coins=coins+? where name=?').run(m.coins, q.user); addTx(q.user, 'other', `Daily mission: ${m.label}`, m.coins); pushCoins(q.user);
  const list = missionState(q.user);
  r.json({ ok: true, coins: coins(q.user), got: m.coins, list, earned: list.filter(x => x.claimed).reduce((t, x) => t + x.coins, 0) });
}));
app.get('/api/rewards', auth, ok((q, r) => {
  const per = periodOf(String(q.query.p || 'daily')), me = q.user, today = periodOf('daily');
  const mine = (pp) => { const rows = db.prepare('select kind,n from act_day where user=? and day>=? and day<=?').all(me, pp.from, pp.to); return rows; };
  const sum = rows => rows.reduce((t, x) => t + actPts(x.kind, x.n), 0);
  const trows = mine(today), wk = periodOf('weekly'), mo = periodOf('monthly');
  const byKind = Object.fromEntries(trows.map(x => [x.kind, x.n]));
  const rk = pp => actBoard(pp).find(x => x.user === me)?.rank || 0;
  const board = actBoard(per);
  r.json({ now: Date.now(), p: per.p, endsAt: per.endsAt, resets: { daily: today.endsAt, weekly: wk.endsAt, monthly: mo.endsAt },
    pts: { daily: sum(trows), weekly: sum(mine(wk)), monthly: sum(mine(mo)) }, rank: { daily: rk(today), weekly: rk(wk), monthly: rk(mo) },
    acts: Object.entries(RW_ACT).map(([k, a]) => ({ k, label: a[0], n: Math.round(byKind[k] || 0), pts: actPts(k, byKind[k] || 0), cap: a[2], unit: a[3] || '' })),
    board: board.slice(0, 30).map(x => ({ ...x, role: roleOf(x.user) })), myRank: rk(per), myPts: board.find(x => x.user === me)?.pts || 0 });
}));
app.get('/api/lb', auth, ok((q, r) => {
  const today = dayKey(), yday = dayKey(Date.now() - DAYMS), cfg = lbCfg(), per = periodOf(String(q.query.p || 'daily'));
  r.json({ prizes: LB_PRIZE, endsAt: per.endsAt, now: Date.now(), p: per.p, cats: Object.keys(LB_CATS).filter(k => cfg[k]?.on).map(k => {
    const live = lbLive(k, today), daily = per.p === 'daily';
    return { key: k, label: LB_CATS[k], how: LB_HOW[k], live, starts: live ? null : cfg[k].start,
      top: live ? (daily ? lbTop(today, k) : lbTopRange(per.from, per.to, k, 10)).map(x => ({ name: x.user, score: Math.round(x.score), role: roleOf(x.user) })) : [],
      last: daily ? db.prepare('select rank,user name,score,coins from lb_award where day=? and cat=? order by rank').all(yday, k).map(x => ({ ...x, score: Math.round(x.score) })) : [] };
  }) });
}));
app.get('/api/admin/lb', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Only staff can do this', 403);
  const cfg = lbCfg(), today = dayKey();
  r.json(Object.keys(LB_CATS).map(k => ({ key: k, label: LB_CATS[k], how: LB_HOW[k], on: !!cfg[k]?.on, start: cfg[k]?.start || '', live: lbLive(k, today) })));
}));
app.post('/api/admin/lb', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Only staff can do this', 403);
  const k = String(q.body?.key || ''), on = !!q.body?.on; if (!LB_CATS[k]) return bad(r, 'Unknown leaderboard');
  const cfg = { ...lbCfg() }, cur = cfg[k] || {};
  if (on && !cur.on) cfg[k] = { on: true, start: dayKey(Date.now() + DAYMS) };   // switched on today: counting starts at tomorrow 12:00 AM
  else if (!on) cfg[k] = { on: false, start: '' };
  lbSave(cfg); alog(q.user, k, 'leaderboard', on ? 'on' : 'off'); r.json({ ok: true });
}));
const fstate = (a, b) => {
  const x = db.prepare('select * from friends where (a=? and b=?) or (a=? and b=?)').get(a, b, b, a);
  return !x ? 'none' : x.status === 'accepted' ? 'friends' : x.a === a ? 'sent' : 'incoming';
};

app.get('/api/me', auth, ok((q, r) => { const x = db.prepare('select email,mobile,mpin,sec_q,totp_on,call_priv from users where name=?').get(q.user); r.json({ ...selfProfile(q.user), email: x.email, mobile: x.mobile, hasPin: !!x.mpin, totp: !!x.totp_on, callPriv: x.call_priv || 'everyone', secQ: x.sec_q || '', secQs: SEC_QS, unlimited: isMain(q.user) }); }));
app.put('/api/me', auth, ok((q, r) => {
  const { bio, status_text, presence, full_name, gender } = q.body || {};
  if (typeof full_name === 'string' && full_name.trim()) db.prepare('update users set full_name=? where name=?').run(full_name.trim().slice(0, 40), q.user);
  if (['Male', 'Female', 'Other'].includes(gender)) db.prepare('update users set gender=? where name=?').run(gender, q.user);
  if (typeof bio === 'string') db.prepare('update users set bio=? where name=?').run(bio.slice(0, 200), q.user);
  if (typeof status_text === 'string') db.prepare('update users set status_text=? where name=?').run(status_text.slice(0, 60), q.user);
  if (presence === 'invisible' && !['admin', 'staff'].includes(roleOf(q.user))) return bad(r, 'Only staff and admins can go invisible.', 403);
  if (['online', 'away', 'busy', 'offline', 'invisible'].includes(presence)) { db.prepare('update users set presence=? where name=?').run(presence, q.user); online(); userRooms(q.user).forEach(castRoster); }
  r.json(selfProfile(q.user));
}));
db.exec('create table if not exists footprints(owner text, visitor text, ts int, primary key(owner,visitor))');
// ---- Badges & Achievements: level badges 1-300, social badges and activity achievements ----
db.exec('create index if not exists msgs_user on msgs(user)');
const LVL_BADGES = [[1, 'Newcomer', 'egg', 'Join Migv33'], [5, 'Explorer', 'compass', 'Reach level 5'], [10, 'Rising Star', 'star', 'Reach level 10'], [15, 'Regular', 'chat', 'Reach level 15'], [25, 'Veteran', 'medal', 'Reach level 25'], [40, 'Elite', 'shield', 'Reach level 40'], [50, 'Legend', 'crown', 'Reach level 50'], [75, 'Champion', 'trophy', 'Reach level 75'], [100, 'Master', 'gem', 'Reach level 100'], [150, 'Grandmaster', 'bolt', 'Reach level 150'], [200, 'Hero', 'fire', 'Reach level 200'], [250, 'Mythic', 'sparkle', 'Reach level 250'], [300, 'Immortal', 'send', 'Reach level 300']];
const SOC_BADGES = [['friends', 10, 'Friendly', 'users', 'Make 10 friends'], ['friends', 50, 'Socialite', 'users', 'Make 50 friends'], ['followers', 100, 'Popular', 'heart', 'Get 100 followers'], ['followers', 500, 'Celebrity', 'sparkle', 'Get 500 followers']];
const ACHV = [['giftsSent', 1, 'First Gift', 'gift', 'Send your first gift'], ['giftsSent', 50, 'Generous', 'gift', 'Send 50 gifts'], ['giftsSent', 500, 'Big Spender', 'coin', 'Send 500 gifts'],
  ['giftsRecv', 10, 'Well Gifted', 'heart', 'Receive 10 gifts'], ['giftsRecv', 100, 'Gift Magnet', 'gift', 'Receive 100 gifts'],
  ['posts', 1, 'First Post', 'pencil', 'Write your first post'], ['posts', 10, 'Storyteller', 'doc', 'Write 10 posts'], ['posts', 100, 'Prolific', 'doc', 'Write 100 posts'],
  ['footprints', 100, 'Eye Magnet', 'eye', 'Get 100 profile visitors'], ['footprints', 500, 'Famous', 'eye', 'Get 500 profile visitors'],
  ['chats', 100, 'Chatterbox', 'chat', 'Send 100 chat messages'], ['chats', 1000, 'Talkative', 'chat', 'Send 1,000 chat messages'],
  ['games', 10, 'Player', 'game', 'Play 10 games'], ['games', 100, 'Gamer', 'game', 'Play 100 games'], ['games', 1000, 'Game Master', 'dice', 'Play 1,000 games'],
  ['reels', 1, 'Reel Star', 'clap', 'Upload your first reel'], ['reels', 10, 'Director', 'clap', 'Upload 10 reels'], ['rooms', 1, 'Room Builder', 'home', 'Create a chat room']];
function achvOf(n, p, st) {
  const c = (sql, ...a) => { try { return db.prepare(sql).get(...a).c || 0; } catch { return 0; } };
  const lv = p.level || 1, v = { ...st, friends: c("select count(*) c from friends where status='accepted' and (a=? or b=?)", n, n), chats: c("select count(*) c from msgs where user=? and kind='msg'", n), reels: c('select count(*) c from reels where user=?', n), rooms: c('select count(*) c from rooms where owner=?', n) };
  const mk = (k, name, icon, desc, cur, max) => ({ k, name, icon, desc, cur: Math.min(cur, max), max, earned: cur >= max });
  const badges = [...LVL_BADGES.map(([m, nm, ic, d]) => mk('lv' + m, nm, ic, d, lv, m)), ...SOC_BADGES.map(([f, m, nm, ic, d]) => mk('s_' + nm, nm, ic, d, v[f] || 0, m))];
  const achievements = ACHV.map(([f, m, nm, ic, d]) => mk('a_' + nm, nm, ic, d, v[f] || 0, m));
  return { badges, achievements };
}
function userStats(n, p) {
  const c = (sql, ...a) => db.prepare(sql).get(...a).c || 0;
  const base = {
    followers: c('select count(*) c from friends where b=?', n), footprints: c('select count(*) c from footprints where owner=?', n),
    posts: c('select count(*) c from posts where user=?', n), giftsSent: c("select count(*) c from txs where user=? and kind='gift' and amount<0", n), giftsRecv: Math.max(c("select count(*) c from txs where user=? and kind='gift' and amount>0", n), c('select coalesce(sum(n),0) c from gift_inv where user=?', n)), games: c("select count(*) c from mevents where user=? and k='game'", n) };
  const A = achvOf(n, p, base), badges = (db.prepare('select verified from users where name=?').get(n)?.verified ? 1 : 0) + (p.role && p.role !== 'user' ? 1 : 0) + A.badges.filter(x => x.earned).length + A.achievements.filter(x => x.earned).length;
  return { followers: c('select count(*) c from friends where b=?', n), following: c('select count(*) c from friends where a=?', n), footprints: c('select count(*) c from footprints where owner=?', n), badges,
    posts: c('select count(*) c from posts where user=?', n), giftsSent: c("select count(*) c from txs where user=? and kind='gift' and amount<0", n), giftsRecv: Math.max(c("select count(*) c from txs where user=? and kind='gift' and amount>0", n), c('select coalesce(sum(n),0) c from gift_inv where user=?', n)), games: c("select count(*) c from mevents where user=? and k='game'", n) };
}
app.get('/api/users/:n/achievements', auth, ok((q, r) => {
  const n = String(q.params.n || '').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 20), p = profile(n); if (!p) return bad(r, 'User not found', 404);
  const c = (sql, ...a) => db.prepare(sql).get(...a).c || 0;
  const st = { followers: c('select count(*) c from friends where b=?', n), footprints: c('select count(*) c from footprints where owner=?', n), posts: c('select count(*) c from posts where user=?', n), giftsSent: c("select count(*) c from txs where user=? and kind='gift' and amount<0", n), giftsRecv: Math.max(c("select count(*) c from txs where user=? and kind='gift' and amount>0", n), c('select coalesce(sum(n),0) c from gift_inv where user=?', n)), games: c("select count(*) c from mevents where user=? and k='game'", n) };
  r.json({ user: n, level: p.level, ...achvOf(n, p, st) });
}));
// Detail lists behind the profile stat tiles (visible to every visitor)
app.get('/api/users/:n/list/:k', auth, ok((q, r) => {
  const n = String(q.params.n || '').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 20), k = q.params.k;
  const p = profile(n); if (!p) return bad(r, 'User not found', 404);
  const names = rows => r.json({ k, users: rows.map(x => x.u).filter((u, i, a) => u && a.indexOf(u) === i).slice(0, 300).map(u => ({ name: u, level: lvOf(u), role: roleOf(u) })) });
  if (k === 'followers') return names(db.prepare('select a u from friends where b=? order by rowid desc').all(n));
  if (k === 'following') return names(db.prepare('select b u from friends where a=? order by rowid desc').all(n));
  if (k === 'friends') return names(db.prepare("select case when a=? then b else a end u from friends where status='accepted' and (a=? or b=?) order by rowid desc").all(n, n, n));
  if (k === 'footprints') return r.json({ k, users: db.prepare('select visitor name,ts from footprints where owner=? order by ts desc limit 200').all(n).map(x => ({ ...x, level: lvOf(x.name), role: roleOf(x.name) })) });
  if (k === 'badges') {
    const L = [], v = db.prepare('select verified from users where name=?').get(n)?.verified;
    if (v) L.push('Verified');
    if (p.role && p.role !== 'user') L.push(BADGE_NAMES[p.role] || p.role);
    [10, 25, 50, 100, 200, 300, 500, 1000].filter(x => p.level >= x).forEach(x => L.push('Level ' + x));
    if (db.prepare('select count(*) c from posts where user=?').get(n).c >= 1) L.push('First post');
    return r.json({ k, badges: L });
  }
  if (k === 'sent' || k === 'received') {
    const rows = db.prepare(`select title,amount,ts from txs where user=? and kind='gift' and amount ${k === 'sent' ? '<' : '>'} 0 order by ts desc limit 100`).all(n);
    return r.json({ k, rows, gifts: k === 'received' ? db.prepare('select gift,n from gift_inv where user=? order by n desc').all(n).map(x => { const g = allGiftsAny(x.gift); return g && { n: x.n, name: g.n, e: g.e, img: g.img }; }).filter(Boolean) : [] });
  }
  bad(r, 'Unknown list', 404);
}));
app.get('/api/users/:n', auth, ok((q, r) => {
  const p = profile(q.params.n); if (!p) return bad(r, 'User not found', 404);
  delete p.coins;   // coin balances are private: profiles never show them
  if (p.presence === 'invisible' && p.name !== q.user) p.presence = 'offline';
  if (p.name !== q.user) {
    const prev = db.prepare('select ts from footprints where owner=? and visitor=?').get(p.name, q.user);
    db.prepare('insert into footprints(owner,visitor,ts) values(?,?,?) on conflict(owner,visitor) do update set ts=excluded.ts').run(p.name, q.user, Date.now());
    if (!prev || Date.now() - prev.ts > 6 * 3600e3) notify(p.name, 'social', `${q.user} viewed your profile`, 'user:' + q.user);   // one alert per visitor per 6 hours
  }
  const inRooms = (() => { if (p.presence === 'offline') return []; const set = new Set(); for (const [rm, ws] of members) if (rm && !/^dm:/.test(rm) && [...ws].some(w => w.user === p.name)) set.add(rm); for (const w of wss.clients) if (w.user === p.name && w.tabs) for (const rm of w.tabs) if (rm && !/^dm:/.test(rm)) set.add(rm); return [...set].filter(roomOk).map(rm => ({ name: rm, count: roomNamesV(rm).size })); })();
  const inRoom = (() => { if (p.presence === 'offline') return null; const rm = curRoom(p.name); return rm && roomOk(rm) ? { name: rm, count: roomNamesV(rm).size } : null; })();
  const fc = db.prepare("select count(*) c from friends where status='accepted' and (a=? or b=?)").get(p.name, p.name).c;
  r.json({ ...p, gifts: db.prepare('select gift,n from gift_inv where user=? order by n desc').all(p.name).map(x => { const g = allGiftsAny(x.gift); return g && { key: x.gift, n: x.n, name: g.n, e: g.e, img: g.img }; }).filter(Boolean), friends: fc, inRoom, inRooms, stats: userStats(p.name, p), state: q.user === p.name ? 'me' : fstate(q.user, p.name) });
}));
app.post('/api/push/sub', auth, ok((q, r) => { if (!PUSH.save(q.user, q.body)) return bad(r, 'Bad subscription'); r.json({ ok: true }); }));
app.post('/api/push/test', auth, ok(async (q, r) => {
  const res = await PUSH.send(q.user, { title: 'Migv33', body: 'Call alerts work on this device ✔', tag: 'migv33-test' }, { ttl: 120, urgency: 'high' });
  r.json({ devices: res.length, ok: res.filter(x => x.ok).length, errors: res.filter(x => !x.ok).map(x => `${x.status || ''} ${x.err}`.trim()) });
}));
app.post('/api/push/unsub', auth, ok((q, r) => { PUSH.drop(q.user, q.body?.endpoint); r.json({ ok: true }); }));
app.post('/api/password', auth, ok((q, r) => {
  const { old = '', pass = '' } = q.body || {};
  const u = db.prepare('select pass from users where name=?').get(q.user);
  if (!bcrypt.compareSync(old, u.pass)) return bad(r, 'Current password is wrong', 403);
  if (pass.length < 6) return bad(r, 'New password must be at least 6 characters');
  db.prepare('update users set pass=?, tv=coalesce(tv,0)+1 where name=?').run(bcrypt.hashSync(pass, 10), q.user);
  const me_ = db.prepare('select id,name from users where name=?').get(q.user); kickOld(q.user);
  r.json({ ok: true, token: sign(me_.id, me_.name) });   // this device keeps its login, every other one is signed out
}));
// Sign out of every OTHER device: bump the session version; the caller gets a fresh token
function kickOld(name) { const v = (db.prepare('select tv from users where name=?').get(name) || {}).tv || 0; for (const w of wss.clients) if (w.user === name && (w.tv || 0) !== v) { try { w.close(); } catch {} } }
app.post('/api/security/logout-others', auth, ok((q, r) => {
  db.prepare('update users set tv=coalesce(tv,0)+1 where name=?').run(q.user);
  const u = db.prepare('select id,name from users where name=?').get(q.user); kickOld(q.user);
  r.json({ ok: true, token: sign(u.id, u.name) });
}));

for (const a of ["alter table posts add column image text default ''", 'alter table posts add column pinned int default 0', 'alter table posts add column locked int default 0',
  'alter table posts add column edited int default 0', "alter table posts add column bg text default ''", 'alter table posts add column reel int default 0', 'alter table posts add column orig int default 0', "alter table reacts add column kind text default 'like'"]) { try { db.exec(a); } catch {} }
db.exec(`create table if not exists post_shares(post int, user text, ts int, primary key(post,user));
create table if not exists post_hidden(user text, post int, primary key(user,post));`);
db.exec(`create table if not exists stories(id integer primary key, user text, image text default '', text text default '', bg int default 0, ts int);
create table if not exists story_views(story int, user text, ts int, primary key(story,user));`);
const isMod = n => ['staff', 'admin'].includes(roleOf(n));
const REACTS = ['like', 'love', 'haha', 'wow', 'sad', 'angry', 'wink', 'cool', 'kiss', 'cry', 'shy', 'sleepy'];
const getPost = id => db.prepare('select * from posts where id=?').get(id);
const imgUrl = u => typeof u === 'string' && MEDIA_URL.test(u) && /\.(jpg|png|gif|webp)$/.test(u);
function dropFile(u) { if (u && MEDIA_URL.test(u) && !db.prepare('select 1 from posts where image=?').get(u) && !db.prepare('select 1 from stories where image=?').get(u) && !db.prepare('select 1 from users where avatar=? or avatar_art=?').get(u, u) && !db.prepare('select 1 from user_photos where url=?').get(u)) fs.unlink('.' + u, () => {}); }
const ORIGQ = `select p.id,p.user,p.text,p.image,p.bg,p.reel,p.ts,(select url from reels where id=p.reel) rurl,(select poster from reels where id=p.reel) rposter,
  (select xp from users where name=p.user) xp,(select role from users where name=p.user) role,(select full_name from users where name=p.user) fn from posts p where p.id=?`;
function withOrig(rows) { return rows.filter(x => { if (!x.orig) return true; const o = db.prepare(ORIGQ).get(x.orig); if (!o) return false; x.o = o; return true; }); }
app.get('/api/feed', auth, ok((q, r) => {
  const tag = String(q.query.tag || '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 30);
  const rows = db.prepare(`select p.id,p.user,p.text,p.image,p.bg,p.reel,p.orig,(select full_name from users where name=p.user) fn,(select ts from reels where id=p.reel) rts,(select caption from reels where id=p.reel) rcap,(select url from reels where id=p.reel) rurl,(select poster from reels where id=p.reel) rposter,(select user from reels where id=p.reel) ruser,(select xp from users where name=(select user from reels where id=p.reel)) rxp,(select role from users where name=(select user from reels where id=p.reel)) rrole,p.pinned,p.locked,p.edited,p.ts, p.shares + (select count(*) from post_shares where post=p.id) shares,
    (select xp from users where name=p.user) xp, (select role from users where name=p.user) role,
    (select count(*) from reacts where post=p.id) reacts, (select kind from reacts where post=p.id and user=@me) mine,
    (select group_concat(kind) from (select kind from reacts where post=p.id group by kind order by count(*) desc limit 3)) rks,
    (select count(*) from comments where post=p.id) comments, (select id from polls where scope='post' and ref=cast(p.id as text)) poll
    from posts p where p.id not in (select post from post_hidden where user=@me) ${tag ? "and (p.text like '%#'||@tag||'%')" : ''}
    order by p.pinned desc, p.id desc limit 40`).all(tag ? { me: q.user, tag } : { me: q.user });
  r.json(withOrig(rows));
}));
// A profile's posts: what the user wrote plus what they shared (newest first)
app.get('/api/users/:n/posts', auth, ok((q, r) => {
  const u = String(q.params.n || '').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 20);
  if (!db.prepare('select 1 from users where name=?').get(u)) return r.json([]);
  const rows = db.prepare(`select p.id,p.user,p.text,p.image,p.bg,p.reel,p.orig,(select full_name from users where name=p.user) fn,(select ts from reels where id=p.reel) rts,(select caption from reels where id=p.reel) rcap,(select url from reels where id=p.reel) rurl,(select poster from reels where id=p.reel) rposter,(select user from reels where id=p.reel) ruser,(select xp from users where name=(select user from reels where id=p.reel)) rxp,(select role from users where name=(select user from reels where id=p.reel)) rrole,p.pinned,p.locked,p.edited,p.ts, p.shares + (select count(*) from post_shares where post=p.id) shares,
    (select xp from users where name=p.user) xp, (select role from users where name=p.user) role,
    (select count(*) from reacts where post=p.id) reacts, (select kind from reacts where post=p.id and user=@me) mine,
    (select group_concat(kind) from (select kind from reacts where post=p.id group by kind order by count(*) desc limit 3)) rks,
    (select count(*) from comments where post=p.id) comments, (select id from polls where scope='post' and ref=cast(p.id as text)) poll,
    case when p.user=@u then '' else @u end sharedBy,
    coalesce((select ts from post_shares where post=p.id and user=@u), p.ts) at
    from posts p where (p.user=@u or p.id in (select post from post_shares ps where user=@u and not exists(select 1 from posts s where s.user=@u and s.orig=ps.post)))
    and p.id not in (select post from post_hidden where user=@me)
    order by at desc limit 40`).all({ me: q.user, u });
  r.json(withOrig(rows));
}));
app.get('/api/users-suggest', auth, ok((q, r) => {
  const s = String(q.query.q || '').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 16);
  r.json(db.prepare("select name, role from users where name like ? || '%' order by length(name) limit 6").all(s));
}));
// ---- Notifications: grp = social | rewards | mentions | system ----
db.exec('create table if not exists notifs(id integer primary key, user text, grp text, text text, ref text default \'\', ts int, read int default 0)');
db.exec('create index if not exists notifs_u on notifs(user,id)');
const NGRP = ['social', 'mentions', 'rewards', 'game'];   // groups a member can switch off (system messages always come through)
const notifMuted = u => { try { return JSON.parse(db.prepare('select v from kv where k=?').get('nmute:' + u)?.v || '[]'); } catch { return []; } };
function notify(user, grp, text, ref = '') {
  try {
    if (!user) return;
    if (grp !== 'system' && notifMuted(user).includes(grp)) return;
    db.prepare('insert into notifs(user,grp,text,ref,ts) values(?,?,?,?,?)').run(user, grp, String(text).slice(0, 200), ref, Date.now());
    db.prepare('delete from notifs where user=? and id not in (select id from notifs where user=? order by id desc limit 300)').run(user, user);
    const n = db.prepare('select count(*) n from notifs where user=? and read=0').get(user).n;
    wss.clients.forEach(w => { if (w.user === user) send(w, { t: 'notif', unread: n, grp, text, ref }); });
  } catch (e) { console.log('[notify]', e.message); }
}
const mentionsOf = (text, by) => [...new Set([...String(text || '').matchAll(/(^|\s)@([A-Za-z0-9_]{2,20})/g)].map(m => m[2]))].filter(n => n.toLowerCase() !== String(by).toLowerCase()).slice(0, 5);
function notifyMentions(text, by, where, ref = '') {
  for (const n of mentionsOf(text, by)) { const u = db.prepare('select name from users where lower(name)=lower(?)').get(n); if (u) notify(u.name, 'mentions', `${by} mentioned you ${where}`, ref); }
}
app.get('/api/notifs', auth, ok((q, r) => {
  const g = String(q.query?.group || 'all').toLowerCase();
  const rows = ['social', 'rewards', 'mentions', 'system'].includes(g)
    ? db.prepare('select id,grp,text,ref,ts,read from notifs where user=? and grp=? order by id desc limit 100').all(q.user, g)
    : db.prepare('select id,grp,text,ref,ts,read from notifs where user=? order by id desc limit 100').all(q.user);
  const cnt = {}; for (const x of db.prepare('select grp,count(*) n from notifs where user=? and read=0 group by grp').all(q.user)) cnt[x.grp] = x.n;
  const clm = db.prepare('select 1 from mission_claim where day=? and user=? and k=?');
  for (const x of rows) { const mk = /^rewards:(.+)$/.exec(x.ref || ''); if (mk) x.done = clm.get(dayKey(x.ts), q.user, mk[1]) ? 1 : 0; }   // already claimed -> the app shows "Claimed"
  r.json({ list: rows, unread: Object.values(cnt).reduce((a, b) => a + b, 0), counts: cnt });
}));
app.post('/api/notifs/read', auth, ok((q, r) => { db.prepare('update notifs set read=1 where user=?').run(q.user); r.json({ ok: true }); }));
app.get('/api/notifs/count', auth, ok((q, r) => r.json({ unread: db.prepare('select count(*) n from notifs where user=? and read=0').get(q.user).n })));
// ---- Help & Support, Feedback & Report: stored in the support mailbox list and e-mailed to support@ when mail is set up ----
const supLimit = new Map();
app.post('/api/support', auth, ok((q, r) => {
  const kind = ['help', 'feedback', 'report'].includes(q.body?.kind) ? q.body.kind : 'help';
  const subject = String(q.body?.subject || '').trim().slice(0, 120), msg = String(q.body?.message || '').trim().slice(0, 3000), target = String(q.body?.target || '').trim().slice(0, 40);
  if (msg.length < 5) return bad(r, 'Please write a little more.');
  const now = Date.now(), hist = (supLimit.get(q.user) || []).filter(t => now - t < 3600e3);
  if (hist.length >= 5) return bad(r, 'You have sent a few messages already. Please try again later.', 429);
  supLimit.set(q.user, [...hist, now]);
  const label = { help: 'Help', feedback: 'Feedback', report: 'Report' }[kind];
  const email = db.prepare('select email from users where name=?').get(q.user)?.email || '';
  const subj = `[${label}] ${subject || (kind === 'report' ? 'Report' + (target ? ' about ' + target : '') : 'From ' + q.user)}`;
  const body = `From: ${q.user}${email ? ' <' + email + '>' : ''}\n${target ? 'About user/room: ' + target + '\n' : ''}Type: ${label}\n\n${msg}`;
  db.prepare('insert into support_mail(dir,from_addr,to_addr,subject,body,ts,read) values(?,?,?,?,?,?,0)').run('in', `${q.user}${email ? ' <' + email + '>' : ' (in-app)'}`, SUP.user, subj, body, now);
  if (supMailer) supMailer.sendMail({ from: SUP.user, to: SUP.user, replyTo: email || undefined, subject: subj, text: body }).catch(e => console.log('[support mail]', e.message));
  r.json({ ok: true });
}));
app.post('/api/posts', auth, ok((q, r) => {
  const text = String(q.body?.text || '').trim().slice(0, 500), image = imgUrl(q.body?.image) ? q.body.image : '';
  const reelId = parseInt(q.body?.reel, 10) || 0, poll = q.body?.poll ? pollClean(q.body.poll.q, q.body.poll.opts) : null;
  if (q.body?.poll && !poll) return bad(r, 'A poll needs a question and at least 2 different options');
  if (!text && !image && !reelId && !poll) return bad(r, 'Write something or add a photo first');
  const reel = parseInt(q.body?.reel, 10) || 0;
  if (reel) {
    if (!db.prepare('select 1 from reels where id=?').get(reel)) return bad(r, 'Reel not found', 404);
    const pid = db.prepare("insert into posts(user,text,image,bg,reel,ts) values(?,?,'','',?,?)").run(q.user, text, reel, Date.now()).lastInsertRowid;
    grantAct(q.user, 'post', pid); actAdd(q.user, 'post', 1); return r.json({ ok: true });
  }
  const bg = !image && /^g([1-9]|[12]\d|3[0-8])(\.[0-9a-f]{6})?$/i.test(String(q.body?.bg || '')) ? q.body.bg : '';   // coloured text-post style
  const pid = db.prepare('insert into posts(user,text,image,bg,ts) values(?,?,?,?,?)').run(q.user, text, image, bg, Date.now()).lastInsertRowid;
  if (poll) pollMake('post', pid, q.user, poll);
  grantAct(q.user, 'post', pid); actAdd(q.user, 'post', 1); notifyMentions(text, q.user, 'in a post', 'post:' + pid); r.json({ ok: true });
}));
app.put('/api/posts/:id', auth, ok((q, r) => {
  const p = getPost(q.params.id); if (!p) return bad(r, 'Post not found', 404);
  if (p.user !== q.user) return bad(r, 'You can only edit your own posts', 403);
  const text = String(q.body?.text || '').trim().slice(0, 500);
  if (!text && !p.image) return bad(r, 'A post cannot be empty');
  db.prepare('update posts set text=?, edited=1 where id=?').run(text, p.id); r.json({ ok: true });
}));
app.delete('/api/posts/:id', auth, ok((q, r) => {
  const p = getPost(q.params.id); if (!p) return bad(r, 'Post not found', 404);
  if (p.user !== q.user && !isMod(q.user)) return bad(r, 'You cannot delete this post', 403);
  for (const sp of db.prepare('select id from posts where orig=?').all(p.id)) { for (const t of ['reacts', 'comments', 'post_shares', 'post_hidden']) db.prepare(`delete from ${t} where post=?`).run(sp.id); db.prepare('delete from posts where id=?').run(sp.id); }
  for (const t of ['reacts', 'comments', 'post_shares', 'post_hidden']) db.prepare(`delete from ${t} where post=?`).run(p.id);
  db.prepare('delete from posts where id=?').run(p.id); dropFile(p.image); r.json({ ok: true });
}));
app.post('/api/posts/:id/pin', auth, ok((q, r) => {
  if (!isMod(q.user)) return bad(r, 'Only staff and admins can pin posts', 403);
  const p = getPost(q.params.id); if (!p) return bad(r, 'Post not found', 404);
  if (!p.pinned && db.prepare('select count(*) c from posts where pinned=1').get().c >= 3) return bad(r, 'Up to 3 posts can be pinned. Unpin one first.');
  db.prepare('update posts set pinned=? where id=?').run(p.pinned ? 0 : 1, p.id); r.json({ pinned: !p.pinned });
}));
app.post('/api/posts/:id/lock', auth, ok((q, r) => {
  const p = getPost(q.params.id); if (!p) return bad(r, 'Post not found', 404);
  if (p.user !== q.user && !isMod(q.user)) return bad(r, 'Only the author or staff can lock comments', 403);
  db.prepare('update posts set locked=? where id=?').run(p.locked ? 0 : 1, p.id); r.json({ locked: !p.locked });
}));
app.post('/api/posts/:id/hide', auth, ok((q, r) => {
  if (!getPost(q.params.id)) return bad(r, 'Post not found', 404);
  if (q.body?.undo) db.prepare('delete from post_hidden where user=? and post=?').run(q.user, q.params.id);
  else db.prepare('insert or ignore into post_hidden values(?,?)').run(q.user, q.params.id);
  r.json({ ok: true });
}));
app.post('/api/posts/:id/react', auth, ok((q, r) => {
  const gp = getPost(q.params.id); if (!gp) return bad(r, 'Post not found', 404);
  const kind = reactKind(q.body?.kind);
  const cur = db.prepare('select kind from reacts where post=? and user=?').get(q.params.id, q.user);
  if (cur && cur.kind === kind) db.prepare('delete from reacts where post=? and user=?').run(q.params.id, q.user);
  else { db.prepare('insert or replace into reacts(post,user,kind) values(?,?,?)').run(q.params.id, q.user, kind); if (gp.user !== q.user) { grantAct(q.user, 'react', gp.id); notify(gp.user, 'social', `${q.user} reacted to your post`, 'post:' + gp.id); } }
  r.json({ ok: true });
}));
app.get('/api/posts/:id/who', auth, ok((q, r) => {
  const id = q.params.id, t = q.query.type;
  const role = 'select role from users where name=x.user';
  if (t === 'react') return r.json(db.prepare(`select user, kind, (${role}) role from reacts x where post=? order by rowid desc limit 200`).all(id));
  if (t === 'comment') return r.json(db.prepare(`select user, text, ts, (${role}) role from comments x where post=? order by id desc limit 200`).all(id));
  if (t === 'share') return r.json(db.prepare(`select user, ts, (${role}) role from post_shares x where post=? order by ts desc limit 200`).all(id));
  bad(r, 'Unknown list');
}));
app.get('/api/posts/:id/comments', auth, ok((q, r) => r.json(db.prepare('select user,text,ts,(select role from users where name=comments.user) role from comments where post=? order by id limit 100').all(q.params.id))));
app.post('/api/posts/:id/comments', auth, ok((q, r) => {
  const p = getPost(q.params.id); if (!p) return bad(r, 'Post not found', 404);
  if (p.locked && p.user !== q.user && !isMod(q.user)) return bad(r, 'Comments are locked on this post.', 403);
  const text = String(q.body?.text || '').trim().slice(0, 300); if (!text) return bad(r, 'Write a comment first');
  db.prepare('insert into comments(post,user,text,ts) values(?,?,?,?)').run(q.params.id, q.user, text, Date.now()); actAdd(q.user, 'post', 1); if (p.user !== q.user) { grantAct(q.user, 'comment', p.id); notify(p.user, 'social', `${q.user} commented on your post`, 'post:' + p.id); } notifyMentions(text, q.user, 'in a comment', 'post:' + p.id); r.json({ ok: true });
}));
app.post('/api/posts/:id/share', auth, ok((q, r) => {
  let gp = getPost(q.params.id); if (!gp) return bad(r, 'Post not found', 404);
  if (gp.orig) gp = getPost(gp.orig) || gp;   // sharing a share = sharing the original post
  const ch = db.prepare('insert or ignore into post_shares values(?,?,?)').run(gp.id, q.user, Date.now()).changes;
  if (ch) db.prepare("insert into posts(user,text,image,bg,orig,ts) values(?,'','','',?,?)").run(q.user, gp.id, Date.now()); if (ch && gp.user !== q.user) { grantAct(q.user, 'share', gp.id); notify(gp.user, 'social', `${q.user} shared your post`, 'post:' + gp.id); } r.json({ ok: true });
}));

// ---------- Stories (disappear after 24 hours) ----------
const STORY_MS = 24 * 3600e3;
function purgeStories() {
  const old = db.prepare('select id,image from stories where ts<?').all(Date.now() - STORY_MS);
  for (const s of old) { db.prepare('delete from story_views where story=?').run(s.id); db.prepare('delete from stories where id=?').run(s.id); dropFile(s.image); }
}
app.get('/api/stories', auth, ok((q, r) => {
  purgeStories();
  const rows = db.prepare(`select s.id,s.user,s.image,s.text,s.bg,s.ts,
    (select xp from users where name=s.user) xp, (select role from users where name=s.user) role,
    (select count(*) from story_views where story=s.id and user=@me) seen,
    (select count(*) from story_views where story=s.id) views
    from stories s where s.user not in (select case when a=@me then b else a end from blocks where a=@me or b=@me) order by s.id`).all({ me: q.user });
  const g = new Map();
  for (const s of rows) {
    if (!g.has(s.user)) g.set(s.user, { user: s.user, role: s.role, xp: s.xp, items: [] });
    g.get(s.user).items.push({ id: s.id, image: s.image, text: s.text, bg: s.bg, ts: s.ts, seen: !!s.seen, views: s.user === q.user ? s.views : undefined });
  }
  const list = [...g.values()].map(x => ({ ...x, unseen: x.items.some(i => !i.seen), last: x.items[x.items.length - 1].ts }));
  list.sort((a, b) => (a.user === q.user ? -1 : b.user === q.user ? 1 : (b.unseen - a.unseen) || (b.last - a.last)));
  r.json(list);
}));
app.post('/api/stories', auth, ok((q, r) => {
  const text = String(q.body?.text || '').trim().slice(0, 200), image = imgUrl(q.body?.image) ? q.body.image : '';
  const bg = Math.max(0, Math.min(5, parseInt(q.body?.bg, 10) || 0));
  if (!text && !image) return bad(r, 'Add a photo or some text first');
  if (db.prepare('select count(*) c from stories where user=? and ts>?').get(q.user, Date.now() - STORY_MS).c >= 15) return bad(r, 'You can have up to 15 stories at a time.');
  db.prepare('insert into stories(user,image,text,bg,ts) values(?,?,?,?,?)').run(q.user, image, text, bg, Date.now());
  addXp(q.user, 2); r.json({ ok: true });
}));
app.post('/api/stories/:id/view', auth, ok((q, r) => {
  const s = db.prepare('select user from stories where id=?').get(q.params.id);
  if (s && s.user !== q.user) db.prepare('insert or ignore into story_views values(?,?,?)').run(q.params.id, q.user, Date.now());
  r.json({ ok: true });
}));
app.get('/api/stories/:id/viewers', auth, ok((q, r) => {
  const s = db.prepare('select user from stories where id=?').get(q.params.id);
  if (!s) return bad(r, 'Story not found', 404);
  if (s.user !== q.user && !isMod(q.user)) return bad(r, 'Only the author can see viewers', 403);
  r.json(db.prepare('select user, ts, (select role from users where name=v.user) role from story_views v where story=? order by ts desc limit 200').all(q.params.id));
}));
app.delete('/api/stories/:id', auth, ok((q, r) => {
  const s = db.prepare('select * from stories where id=?').get(q.params.id);
  if (!s) return bad(r, 'Story not found', 404);
  if (s.user !== q.user && !isMod(q.user)) return bad(r, 'You cannot delete this story', 403);
  db.prepare('delete from story_views where story=?').run(s.id); db.prepare('delete from stories where id=?').run(s.id); dropFile(s.image); r.json({ ok: true });
}));

app.get('/api/headline', auth, ok((q, r) => {
  const now = Date.now();
  const rooms = db.prepare('select name from rooms').all();
  const chatting = rooms.reduce((n, x) => n + roomNamesV(x.name).size, 0);
  const seen = new Set(); wss.clients.forEach(w => { if (w.user) seen.add(w.user); });
  let onlineN = 0; for (const u of seen) if (livePres(u, db.prepare('select presence from users where name=?').get(u)?.presence) !== 'offline') onlineN++;
  const live = db.prepare("select name,ends from contests where status='approved' and settled=0 and starts<=? and ends>? order by ends limit 4").all(now, now);
  const upcoming = db.prepare("select name,starts from contests where status='approved' and settled=0 and starts>? order by starts limit 4").all(now);
  const top = db.prepare("select name,xp from users where banned=0 and role not in ('staff','admin') order by xp desc, name limit 3").all().map(u => ({ name: u.name, level: level(u.xp) }));
  r.json({ rooms: rooms.length, chatting, online: onlineN, live, upcoming, top, now, ...headlineCfg() });
}));
const HL_DEF = { show: { rooms: true, online: true, live: true, upcoming: true, top: true }, custom: [], colors: {}, ccolors: [] };
const HEX = x => /^#[0-9a-f]{6}$/i.test(String(x || '')) ? String(x).toLowerCase() : '';
function headlineCfg() {
  try { const c = JSON.parse(db.prepare("select v from kv where k='headline_cfg'").get()?.v || 'null'); if (c) return { show: { ...HL_DEF.show, ...(c.show || {}) }, custom: Array.isArray(c.custom) ? c.custom : [], colors: c.colors && typeof c.colors === 'object' ? c.colors : {}, ccolors: Array.isArray(c.ccolors) ? c.ccolors : [] }; } catch {}
  return HL_DEF;
}
app.get('/api/admin/headline', auth, ok((q, r) => { if (!isStaffQ(q)) return bad(r, 'Only staff can do this', 403); r.json(headlineCfg()); }));
app.post('/api/admin/headline', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Only staff can do this', 403);
  const b = q.body || {}, show = {};
  for (const k of Object.keys(HL_DEF.show)) show[k] = b.show?.[k] !== false;
  const raw = (Array.isArray(b.custom) ? b.custom : []).map((x, i) => [String(x || '').trim().slice(0, 200), HEX((b.ccolors || [])[i])]).filter(x => x[0]).slice(0, 10);
  const custom = raw.map(x => x[0]), ccolors = raw.map(x => x[1]), colors = {};
  for (const k of Object.keys(HL_DEF.show)) { const h = HEX(b.colors?.[k]); if (h) colors[k] = h; }
  db.prepare("insert or replace into kv(k,v) values('headline_cfg',?)").run(JSON.stringify({ show, custom, colors, ccolors }));
  alog(q.user, '-', 'headline', `${custom.length} custom`); r.json({ ok: true });
}));
/* Polls: a question with 2-8 options on a post, or in a room (/poll question | option | option). One vote per person; it can be changed. */
db.exec(`create table if not exists polls(id integer primary key, scope text, ref text, q text, opts text, creator text, ts int);
create table if not exists poll_votes(poll int, user text, opt int, ts int, primary key(poll,user))`);
const pollClean = (qn, opts) => { const q = String(qn || '').trim().slice(0, 240), o = (Array.isArray(opts) ? opts : []).map(x => String(x || '').trim().slice(0, 80)).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).slice(0, 8); return q && o.length >= 2 ? { q, o } : null; };
const pollMake = (scope, ref, user, p) => db.prepare('insert into polls(scope,ref,q,opts,creator,ts) values(?,?,?,?,?,?)').run(scope, String(ref), p.q, JSON.stringify(p.o), user, Date.now()).lastInsertRowid;
const pollView = (id, me) => {
  const p = db.prepare('select * from polls where id=?').get(id); if (!p) return null;
  const cnt = db.prepare('select opt,count(*) n from poll_votes where poll=? group by opt').all(id), opts = JSON.parse(p.opts).map((t, i) => ({ t, n: cnt.find(c => c.opt === i)?.n || 0 }));
  const mine = db.prepare('select opt from poll_votes where poll=? and user=?').get(id, me);
  return { id: p.id, q: p.q, opts, total: opts.reduce((a, b) => a + b.n, 0), mine: mine ? mine.opt : -1, creator: p.creator };
};
app.get('/api/polls/:id', auth, ok((q, r) => { const v = pollView(+q.params.id, q.user); if (!v) return bad(r, 'Poll not found', 404); r.json(v); }));
app.get('/api/polls/:id/votes', auth, ok((q, r) => {
  const p = db.prepare('select opts from polls where id=?').get(+q.params.id); if (!p) return bad(r, 'Poll not found', 404);
  r.json({ opts: JSON.parse(p.opts), votes: db.prepare('select user,opt from poll_votes where poll=? order by ts limit 400').all(+q.params.id).map(x => ({ ...x, role: roleOf(x.user) })) });
}));
app.post('/api/polls/:id/vote', auth, ok((q, r) => {
  const id = +q.params.id, p = db.prepare('select opts from polls where id=?').get(id); if (!p) return bad(r, 'Poll not found', 404);
  const opt = parseInt(q.body?.opt, 10); if (!(opt >= 0 && opt < JSON.parse(p.opts).length)) return bad(r, 'Pick one of the options');
  db.prepare('insert or replace into poll_votes(poll,user,opt,ts) values(?,?,?,?)').run(id, q.user, opt, Date.now()); r.json(pollView(id, q.user));
}));
app.get('/api/rooms', auth, ok((q, r) => {
  const fav = new Set(db.prepare('select room from favs where user=?').all(q.user).map(x => x.room));
  const own = new Map(), isStaffOwner = o => { if (!o) return false; if (!own.has(o)) own.set(o, ['staff', 'admin'].includes(roleOf(o))); return own.get(o); };
  const liveSet = new Map(db.prepare('select room,live_title t from room_cfg where live=1').all().map(x => [x.room, x.t]));
  r.json(db.prepare('select name,cat,cap,owner,flag from rooms').all().map(x => {
    const cat = (gameOf(x.name) || x.cat === 'game') ? 'game' : (x.cat === 'official' || isStaffOwner(x.owner)) ? 'official' : 'user';
    return { name: x.name, cat, cap: roomCapFor(x), owner: x.owner, flag: x.flag || '', live: liveSet.has(x.name), liveTitle: liveSet.get(x.name) || '', count: roomNamesV(x.name).size, fav: fav.has(x.name), lvl: roomLevel(roomXpOf(x.name)), xp: Math.floor(roomXpOf(x.name)) };
  }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)));
}));
app.post('/api/rooms', auth, ok((q, r) => {
  if (lvGate(q.user)) return bad(r, `Creating a room unlocks at Level ${MIN_LV_XFER}.`, 403);
  const name = String(q.body?.name || '').trim().replace(/\s+/g, ' ');
  if (!/^[A-Za-z0-9 ]{5,20}$/.test(name)) return bad(r, 'Room name: 5–20 characters, English letters, numbers and spaces only');
  if (db.prepare('select 1 from rooms where lower(name)=lower(?)').get(name)) return bad(r, 'That room already exists', 409);
  const descr = String(q.body?.descr || '').trim().slice(0, 200), minlv = Math.max(0, Math.min(MAXLV, parseInt(q.body?.minlv, 10) || 0));
  let flag = '';
  const fd = String(q.body?.flag || '');
  if (fd) {   // flag picture: the page shrinks it to 64x44; stored as a small PNG
    const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(fd);
    if (!m || fd.length > 150000) return bad(r, 'Flag picture is not valid or too large.');
    const buf = Buffer.from(m[2], 'base64'), t = sniff(buf);
    if (!t || t[0] !== 'image' || buf.length > 100000) return bad(r, 'Flag picture is not valid or too large.');
    const fn = crypto.randomBytes(16).toString('hex') + '.' + t[1]; fs.writeFileSync('uploads/' + fn, buf); flag = '/uploads/' + fn;
  }
  db.prepare('insert into rooms(name,cat,owner,descr,minlv,flag) values(?,?,?,?,?,?)').run(name, 'user', q.user, descr, minlv, flag); r.json({ ok: true });
}));
app.post('/api/rooms/:n/fav', auth, ok((q, r) => {
  const d = db.prepare('delete from favs where user=? and room=?').run(q.user, q.params.n);
  if (!d.changes) db.prepare('insert or ignore into favs values(?,?)').run(q.user, q.params.n); r.json({ ok: true });
}));

app.get('/api/friends', auth, ok((q, r) => {
  const rows = db.prepare('select * from friends where a=? or b=?').all(q.user, q.user);
  const other = x => (x.a === q.user ? x.b : x.a);
  const info = n => withPres({ name: n, ...db.prepare('select presence,xp,status_text,role from users where name=?').get(n) });
  const seen = new Set([q.user, ...rows.map(other)]);
  r.json({
    friends: rows.filter(x => x.status === 'accepted').map(x => info(other(x))),
    requests: rows.filter(x => x.status === 'pending' && x.b === q.user).map(x => info(x.a)),
    discover: db.prepare('select name from users order by random() limit 30').all().filter(u => !seen.has(u.name)).slice(0, 10).map(u => info(u.name)),
  });
}));
app.post('/api/friends/:act', auth, ok((q, r) => {
  const n = String(q.body?.name || ''), act = q.params.act;
  if (!n || n === q.user || !profile(n)) return bad(r, 'User not found', 404);
  const st = fstate(q.user, n);
  if (act === 'request' && st === 'none') { db.prepare("insert into friends values(?,?,'pending')").run(q.user, n); notify(n, 'social', `${q.user} followed you`, 'user:' + q.user); if (db.prepare('select verified from users where name=?').get(n)?.verified) grantAct(q.user, 'follow', n); }
  else if (act === 'accept' && st === 'incoming') { db.prepare("update friends set status='accepted' where a=? and b=?").run(n, q.user); notify(n, 'social', `${q.user} accepted your request — you are friends now`, 'user:' + q.user); }
  else if (act === 'remove') db.prepare('delete from friends where (a=? and b=?) or (a=? and b=?)').run(q.user, n, n, q.user);
  r.json({ ok: true });
}));

app.get('/api/account', auth, ok((q, r) => {
  const day = new Date(); day.setHours(0, 0, 0, 0);
  const t = db.prepare('select coalesce(sum(case when amount>0 then amount end),0) e, coalesce(-sum(case when amount<0 then amount end),0) s from txs where user=? and kind!=\'gs\' and ts>=?').get(q.user, day.getTime());
  r.json({ coins: profile(q.user).coins, earned: t.e, spent: t.s, activity: db.prepare("select kind,title,amount,ts from txs where user=? and kind!='gs' order by id desc limit 50").all(q.user) });
}));
const pinFails = new Map();
function checkPin(name, pin) { // true = ok (or no PIN set), false = wrong, 'locked' = too many tries
  const row = db.prepare('select mpin from users where name=?').get(name); if (!row?.mpin) return true;
  const f = pinFails.get(name) || { n: 0, t: 0 }, now = Date.now(); if (now - f.t > 600e3) { f.n = 0; }
  if (f.n >= 5) return 'locked';
  if (bcrypt.compareSync(String(pin || ''), row.mpin)) { pinFails.delete(name); return true; }
  pinFails.set(name, { n: f.n + 1, t: now }); return false;
}
const MIN_LV_XFER = 20;
const lvGate = u => !['staff', 'admin'].includes(roleOf(u)) && level(db.prepare('select xp from users where name=?').get(u)?.xp || 0) < MIN_LV_XFER;
app.post('/api/transfer', auth, ok((q, r) => {
  if (lvGate(q.user)) return bad(r, `Coin transfer unlocks at Level ${MIN_LV_XFER}.`, 403);
  const to = String(q.body?.to || ''), amt = Math.floor(+q.body?.amount), note = String(q.body?.remarks || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (!to || to === q.user || !profile(to)) return bad(r, 'Recipient not found');
  if (!(amt >= 1)) return bad(r, 'Enter an amount of at least 1');
  const pc = checkPin(q.user, q.body?.mpin);
  if (pc === 'locked') return bad(r, 'Too many wrong MPIN attempts. Try again in 10 minutes.', 429);
  if (!pc) return bad(r, 'Wrong or missing MPIN', 403);
  const go = db.transaction(() => {
    if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(amt, q.user, amt).changes) throw new Error('funds');
    db.prepare('update users set coins=coins+? where name=?').run(amt, to);
    addTx(q.user, 'transfer', `Sent to ${to}${note ? ' — ' + note : ''}`, -amt); addTx(to, 'transfer', `Received from ${q.user}${note ? ' — ' + note : ''}`, amt);
  });
  try { go(); } catch { return bad(r, 'Not enough coins'); }
  wss.clients.forEach(w => (w.user === q.user || w.user === to) && send(w, { t: 'coins', coins: coins(w.user) }));
  r.json({ coins: coins(q.user) });
}));
app.get('/api/members', auth, ok((q, r) => r.json(db.prepare("select name,role,xp from users where role in ('admin','staff','headmentor','mentor','merchant') order by case role when 'admin' then 0 when 'staff' then 1 when 'headmentor' then 2 when 'mentor' then 3 else 4 end, name").all())));
app.post('/api/admin/role', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Only staff can change roles', 403);
  const { name = '', role = '' } = q.body || {};
  if (!ROLE_LIST.includes(role)) return bad(r, 'Invalid role');
  if (['admin', 'staff'].includes(role) && roleOf(q.user) !== 'staff') return bad(r, 'Only staff can make admins', 403);
  if (['admin', 'staff'].includes(roleOf(name)) && roleOf(q.user) !== 'staff') return bad(r, 'Only staff can change admins', 403);
  if (name === q.user) return bad(r, "You can't change your own role", 403);
  if (!profile(name)) return bad(r, 'User not found', 404);
  setRole(name, role, q.user, 'Staff change'); online(); r.json({ ok: true });
}));
app.get('/api/vips', auth, ok((q, r) => r.json(db.prepare('select name from users where vip=1').all().map(u => u.name))));
app.get('/api/verified', auth, ok((q, r) => r.json(db.prepare('select name from users where verified=1').all().map(u => u.name))));
// ---------- Chat translation: POST /api/translate {text,to}. Provider: LibreTranslate (LIBRE_URL, optional LIBRE_KEY) or the free MyMemory API (optional MYMEMORY_EMAIL raises its daily limit) ----------
const TR_LANGS = new Set(['en', 'bn', 'hi', 'ur', 'ar', 'es', 'fr', 'de', 'id', 'ms', 'tr', 'ru', 'zh', 'ja', 'ko', 'fil', 'ne', 'ta', 'si', 'pt', 'it', 'th', 'vi']);
const trCache = new Map(), trHits = new Map();
async function trProvider(text, to) {
  if (process.env.LIBRE_URL) {
    const x = await fetch(process.env.LIBRE_URL.replace(/\/$/, '') + '/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: text, source: 'auto', target: to === 'fil' ? 'tl' : to, format: 'text', api_key: process.env.LIBRE_KEY || undefined }), signal: AbortSignal.timeout(8000) });
    const d = await x.json(); if (!x.ok || typeof d.translatedText !== 'string') throw new Error(d.error || 'provider error');
    return { text: d.translatedText, from: d.detectedLanguage?.language || '' };
  }
  const u = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + encodeURIComponent('Autodetect|' + (to === 'fil' ? 'tl' : to)) + (process.env.MYMEMORY_EMAIL ? '&de=' + encodeURIComponent(process.env.MYMEMORY_EMAIL) : '');
  const x = await fetch(u, { signal: AbortSignal.timeout(8000) }); const d = await x.json();
  if (!x.ok || +d.responseStatus !== 200 || typeof d.responseData?.translatedText !== 'string') throw new Error(String(d.responseDetails || 'provider error'));
  return { text: d.responseData.translatedText, from: '' };
}
app.post('/api/translate', auth, async (q, r) => {
  try {
    const text = String(q.body?.text || '').trim().slice(0, 500), to = String(q.body?.to || 'en');
    if (!text) return bad(r, 'Nothing to translate.');
    if (!TR_LANGS.has(to)) return bad(r, 'Unsupported language.');
    const now = Date.now(), h = (trHits.get(q.user) || []).filter(t => now - t < 3600e3);
    const key = to + '\u0001' + text, hit = trCache.get(key);
    if (hit) return r.json(hit);
    if (h.length >= 120) return bad(r, 'Too many translations this hour. Try again later.', 429);
    trHits.set(q.user, [...h, now]);
    const o = await trProvider(text, to);
    const out = { text: o.text, from: o.from, same: o.text.trim().toLowerCase() === text.toLowerCase() || o.from === to };
    if (trCache.size > 3000) trCache.delete(trCache.keys().next().value);
    trCache.set(key, out); r.json(out);
  } catch (e) { console.log('[translate]', e.message); bad(r, 'Translation is not available right now.', 502); }
});
// ---------- Verified badge applications: users apply, staff/admins review ----------
db.exec(`create table if not exists verify_req(id integer primary key autoincrement, user text, reason text, link text default '', status text default 'pending', note text default '', by text default '', ts int, decided int default 0);
create index if not exists verify_req_u on verify_req(user)`);
const VER_MIN_LEVEL = 5, VER_RETRY_MS = 7 * 864e5;
const verState = n => {
  const u = db.prepare('select verified from users where name=?').get(n) || {};
  const last = db.prepare('select id,status,note,ts,decided from verify_req where user=? order by id desc limit 1').get(n) || null;
  const retryAt = last && last.status === 'rejected' ? last.decided + VER_RETRY_MS : 0;
  return { verified: !!u.verified, minLevel: VER_MIN_LEVEL, level: lvOf(n), last, retryAt: retryAt > Date.now() ? retryAt : 0 };
};
app.get('/api/verify-request', auth, ok((q, r) => r.json(verState(q.user))));
app.post('/api/verify-request', auth, ok((q, r) => {
  const st = verState(q.user);
  if (st.verified) return bad(r, 'Your account is already verified.');
  if (st.level < VER_MIN_LEVEL) return bad(r, `You need to reach Level ${VER_MIN_LEVEL} before applying.`);
  if (st.last && st.last.status === 'pending') return bad(r, 'Your application is already being reviewed.');
  if (st.retryAt) return bad(r, 'You can apply again 7 days after a rejection.', 429);
  const reason = String(q.body?.reason || '').trim().slice(0, 500), link = String(q.body?.link || '').trim().slice(0, 200);
  if (reason.length < 20) return bad(r, 'Tell us in at least 20 characters why your account should be verified.');
  if (link && !/^https?:\/\/[^\s]+$/i.test(link)) return bad(r, 'The link must start with http:// or https://');
  db.prepare('insert into verify_req(user,reason,link,ts) values(?,?,?,?)').run(q.user, reason, link, Date.now());
  r.json({ ok: true });
}));
app.delete('/api/verify-request', auth, ok((q, r) => { db.prepare("delete from verify_req where user=? and status='pending'").run(q.user); r.json({ ok: true }); }));
const verStaff = (q, r) => ['staff', 'admin'].includes(roleOf(q.user)) || (bad(r, 'Not allowed', 403), false);
app.get('/api/admin/verify-requests', auth, ok((q, r) => {
  if (!verStaff(q, r)) return;
  const st = q.query.s === 'done' ? "status!='pending'" : "status='pending'";
  r.json(db.prepare(`select id,user,reason,link,status,note,by,ts,decided from verify_req where ${st} order by ${st.startsWith('status!') ? 'decided' : 'id'} ${st.startsWith('status!') ? 'desc limit 50' : ''}`).all()
    .map(x => ({ ...x, level: lvOf(x.user), verified: !!db.prepare('select verified from users where name=?').get(x.user)?.verified, joined: db.prepare('select joined from users where name=?').get(x.user)?.joined || 0 })));
}));
app.post('/api/admin/verify-requests/:id', auth, ok((q, r) => {
  if (!verStaff(q, r)) return;
  const x = db.prepare("select * from verify_req where id=? and status='pending'").get(+q.params.id);
  if (!x) return bad(r, 'This application was already handled.', 404);
  const acc = !!q.body?.accept, note = String(q.body?.note || '').trim().slice(0, 200);
  db.prepare('update verify_req set status=?, note=?, by=?, decided=? where id=?').run(acc ? 'approved' : 'rejected', note, q.user, Date.now(), x.id);
  if (acc) db.prepare('update users set verified=1 where name=?').run(x.user);
  notify(x.user, 'system', acc ? 'Your verified badge application was approved. Congratulations, your account is now verified ✔' : 'Your verified badge application was not approved.' + (note ? ' Reason: ' + note : '') + ' You can apply again after 7 days.', 'settings');
  alog(q.user, x.user, acc ? 'verify-approve' : 'verify-reject', note);
  r.json({ ok: true });
}));
// ---------- Evidence records: staff and admins save the proof behind a ban / kick / block. Only staff can delete a record. ----------
db.exec(`create table if not exists evidence(id integer primary key autoincrement, user text, action text, reason text, notes text default '', files text default '[]', by text, ts int);
create index if not exists evidence_u on evidence(user)`);
fs.mkdirSync('evidence', { recursive: true });
// Moderation history: every kick / bump / ban etc. is recorded automatically (who did it to whom, in which room) so staff can attach screenshots to it later.
db.exec(`create table if not exists mod_history(id integer primary key autoincrement, ts int, actor text, target text, action text, room text, ev int default 0);
create index if not exists mod_history_ts on mod_history(ts)`);
const mhLog = (actor, target, action, room) => { try { db.prepare('insert into mod_history(ts,actor,target,action,room) values(?,?,?,?,?)').run(Date.now(), actor, target, action, String(room || '').slice(0, 60)); } catch {} };
const EV_ACTIONS = ['ban', 'kick', 'block', 'mute', 'warn', 'other'], EV_FILE = /^[a-f0-9]{32}\.(jpg|png|gif|webp)$/;
const evStaff = (q, r) => ['staff', 'admin'].includes(roleOf(q.user)) || (bad(r, 'Only staff and admins can use this.', 403), false);
app.post('/api/admin/evidence/upload', auth, express.raw({ type: () => true, limit: '6mb' }), (q, r) => {
  if (!evStaff(q, r)) return;
  const b = q.body; if (!Buffer.isBuffer(b) || !b.length) return bad(r, 'No file received.');
  const t = sniff(b); if (!t || t[0] !== 'image') return bad(r, 'Please upload a screenshot (JPG, PNG, WebP or GIF).');
  if (b.length > 5e6) return bad(r, 'File is too large (max 5 MB).', 413);
  const file = crypto.randomBytes(16).toString('hex') + '.' + t[1]; fs.writeFileSync(path.join('evidence', file), b); r.json({ file });
});
app.get('/api/admin/evidence/file/:name', auth, (q, r) => {
  if (!evStaff(q, r)) return;
  const n = String(q.params.name); if (!EV_FILE.test(n)) return bad(r, 'Not found', 404);
  r.set('Cache-Control', 'private, max-age=3600'); r.set('X-Content-Type-Options', 'nosniff'); r.sendFile(n, { root: path.join(ROOT, 'evidence') }, e => { if (e && !r.headersSent) bad(r, 'Not found', 404); });
});
app.get('/api/admin/evidence', auth, ok((q, r) => {
  if (!evStaff(q, r)) return;
  const s = String(q.query.q || '').trim().slice(0, 40).toLowerCase();
  const rows = db.prepare("select * from evidence where (@s='' or lower(user) like '%'||@s||'%' or lower(reason) like '%'||@s||'%') order by id desc limit 100").all({ s });
  r.json({ canDelete: roleOf(q.user) === 'staff', list: rows.map(x => ({ ...x, files: JSON.parse(x.files || '[]') })) });
}));
app.get('/api/admin/evidence/history', auth, ok((q, r) => {
  if (!evStaff(q, r)) return;
  const s = String(q.query.q || '').trim().slice(0, 40).toLowerCase();
  r.json({ list: db.prepare("select * from mod_history where (@s='' or lower(actor) like '%'||@s||'%' or lower(target) like '%'||@s||'%' or lower(room) like '%'||@s||'%') order by id desc limit 200").all({ s }) });
}));
app.post('/api/admin/evidence', auth, ok((q, r) => {
  if (!evStaff(q, r)) return;
  const b = q.body || {}, u = db.prepare('select name from users where lower(name)=lower(?)').get(String(b.user || '').trim());
  if (!u) return bad(r, 'No user with that name. Check the spelling.', 404);
  const action = EV_ACTIONS.includes(b.action) ? b.action : 'other', reason = String(b.reason || '').trim().slice(0, 300), notes = String(b.notes || '').trim().slice(0, 2000);
  const files = [...new Set(Array.isArray(b.files) ? b.files : [])].filter(f => EV_FILE.test(f) && fs.existsSync(path.join('evidence', f))).slice(0, 8);
  if (reason.length < 5) return bad(r, 'Write which rule the user broke (at least 5 characters).');
  if (!files.length && !notes) return bad(r, 'Add at least one screenshot or a note as proof.');
  const id = db.prepare('insert into evidence(user,action,reason,notes,files,by,ts) values(?,?,?,?,?,?,?)').run(u.name, action, reason, notes, JSON.stringify(files), q.user, Date.now()).lastInsertRowid;
  if (+b.hid > 0) db.prepare('update mod_history set ev=? where id=? and ev=0').run(id, +b.hid);
  alog(q.user, u.name, 'evidence-add', `${action}: ${reason}`); r.json({ ok: true, id });
}));
app.delete('/api/admin/evidence/:id', auth, ok((q, r) => {
  if (roleOf(q.user) !== 'staff') return bad(r, 'Only staff can delete evidence records.', 403);
  const x = db.prepare('select * from evidence where id=?').get(+q.params.id); if (!x) return bad(r, 'Record not found.', 404);
  db.prepare('delete from evidence where id=?').run(x.id);
  for (const f of JSON.parse(x.files || '[]')) { if (EV_FILE.test(f)) { try { fs.unlinkSync(path.join('evidence', f)); } catch {} } }
  alog(q.user, x.user, 'evidence-delete', `#${x.id} ${x.action}`); r.json({ ok: true });
}));
app.post('/api/admin/verify', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Only staff can verify accounts', 403);
  const { name = '', on } = q.body || {};
  if (!profile(name)) return bad(r, 'User not found', 404);
  db.prepare('update users set verified=? where name=?').run(on ? 1 : 0, name); r.json({ ok: true });
}));


// ---------- Merchant / Mentor / Head Mentor hierarchy ----------
for (const a of ["alter table users add column parent text default ''", 'alter table users add column role_started_at int default 0', 'alter table users add column cycle_start int default 0']) { try { db.exec(a); } catch {} }
db.exec(`create table if not exists role_requests(id integer primary key, from_user text, to_user text, kind text, status text default 'pending', ts int, decided_ts int, decided_by text);
create unique index if not exists one_pending on role_requests(from_user) where status='pending';
create table if not exists tags(user text primary key, parent text, tagged_at int, tx_id int);
create table if not exists commissions(id integer primary key, spender text, parent text, eligible int, pct real, amount int, tx_id int, kind text, ts int, unique(tx_id,kind));
create index if not exists comm_p on commissions(parent,ts);
create table if not exists mevents(id integer primary key, user text, k text, n int default 1, ts int);
create index if not exists mev on mevents(user,k,ts);
create table if not exists payouts(id integer primary key, user text, cycle_start int, cycle_end int, points int, tier text, eligible int, trail int, result text, ts int);
create table if not exists role_history(id integer primary key, user text, from_role text, to_role text, reason text, by text, ts int)`);
const ROLE_LIST = ['user', 'merchant', 'mentor', 'headmentor', 'admin', 'staff'];
const RANK = { user: 0, merchant: 1, mentor: 2, headmentor: 3 };
const TAG_COST = 50000, COMM_PCT = 5, CYCLE_MS = 30 * 864e5, MIN_PTS = 300, TRAIL_STEP = 100000, TRAIL_PTS = 20;
// A tag lasts 30 days, then the user is untagged and can be tagged again (by anyone).
const TAG_DAYS = 30;
try { db.exec('alter table tags add column exp int default 0'); } catch {}
db.prepare('update tags set exp=? where coalesce(exp,0)=0').run(Date.now() + TAG_DAYS * 864e5);   // tags made before expiry existed get 30 days from now
const purgeTags = () => db.prepare('delete from tags where exp>0 and exp<=?').run(Date.now());
setInterval(purgeTags, 60 * 60 * 1000);
const TIERS = [['red', 1000], ['pink', 500], ['purple', 300]];
const tierOf = p => (TIERS.find(t => p >= t[1]) || [null])[0];
const TASKS = [
  { k: 'gift_sent', t: 'Send gifts in chatrooms', target: 100000, pts: 100, unit: 'gifts' },
  { k: 'gift_recv', t: 'Receive gifts in chatrooms', target: 50000, pts: 100, unit: 'gifts' },
  { k: 'game', t: 'Play games in chatrooms', target: 1000, pts: 100, unit: 'games' },
  { k: 'dm_gift', t: 'Send migmeet gifts', target: 5, pts: 200, unit: 'gifts' }];
const mev = (user, k, n = 1) => { const x = db.prepare('insert into mevents(user,k,n,ts) values(?,?,?,?)').run(user, k, n, Date.now()); if (k === 'game') { try { grantAct(user, 'game', Date.now() + '.' + Math.random()); } catch {} } return x; };
if (!db.prepare("select 1 from kv where k='migmeet_task_v1'").get()) {   // rebuild the migmeet-gift counts from the coin history
  try {
    db.transaction(() => {
      db.prepare("delete from mevents where k='dm_gift'").run();
      const rows = db.prepare("select user,ts from txs where kind='gift' and amount<0 and lower(title) like 'sent migmeet to %'").all();
      const ins = db.prepare("insert into mevents(user,k,n,ts) values(?,?,?,?)");
      for (const x of rows) ins.run(x.user, 'dm_gift', 1, x.ts);
    })();
  } catch (e) { console.log('[migmeet backfill]', e.message); }
  db.prepare("insert into kv values('migmeet_task_v1','1')").run();
}
function setRole(name, role, by, reason) {
  const u = db.prepare('select role from users where name=?').get(name); if (!u || u.role === role) return;
  const now = Date.now();
  db.prepare('update users set role=?, role_started_at=?, cycle_start=? where name=?').run(role, now, role === 'merchant' ? now : 0, name);
  db.prepare('insert into role_history(user,from_role,to_role,reason,by,ts) values(?,?,?,?,?,?)').run(name, u.role, role, reason || '', by || 'system', now);
  setImmediate(() => notify(name, 'system', `Your role is now ${role}`));
  // A tagger who loses merchant/mentor/head-mentor status loses all tag relationships.
  if (RANK[u.role] >= 1 && !(RANK[role] >= 1)) db.prepare('delete from tags where parent=?').run(name);
}
function pointsOf(name, start, end) {
  const cnt = k => db.prepare('select coalesce(sum(n),0) c from mevents where user=? and k=? and ts>=? and ts<?').get(name, k, start, end).c;
  const tasks = TASKS.map(t => { const v = cnt(t.k); return { ...t, value: Math.min(v, t.target), done: v >= t.target, earned: v >= t.target ? t.pts : 0 }; });
  const el = cnt('trail_eligible'), tp = Math.floor(el / TRAIL_STEP) * TRAIL_PTS;
  return { tasks, trail: { eligible: el, step: TRAIL_STEP, pts: TRAIL_PTS, earned: tp, into: el % TRAIL_STEP }, points: tasks.reduce((s, t) => s + t.earned, 0) + tp };
}
// 5% of eligible spending (gifts, game bets) goes to the direct tagger. One commission per transaction (unique tx_id+kind).
function commissionOn(spender, amount, kind, txId) {
  purgeTags(); const t = db.prepare('select parent from tags where user=?').get(spender); if (!t) return;
  const p = db.prepare('select name,role from users where name=?').get(t.parent);
  if (!p || p.name === spender || !(RANK[p.role] >= 1)) return;
  const c = Math.floor(amount * COMM_PCT / 100); if (c < 1) return;
  if (db.prepare('select 1 from commissions where tx_id=? and kind=?').get(txId, kind)) return;
  db.prepare('update users set coins=coins+? where name=?').run(c, p.name);
  addTx(p.name, 'other', `Trail commission from ${spender}`, c);
  db.prepare('insert into commissions(spender,parent,eligible,pct,amount,tx_id,kind,ts) values(?,?,?,?,?,?,?,?)').run(spender, p.name, amount, COMM_PCT, c, txId, kind, Date.now());
  mev(p.name, 'trail_eligible', amount); setImmediate(() => pushCoins(p.name));
}
let demoted = false;
function processCycles() {
  const now = Date.now();
  db.prepare("update users set cycle_start=? where role='merchant' and cycle_start=0").run(now);
  for (const m of db.prepare("select name,cycle_start from users where role='merchant' and cycle_start>0 and cycle_start+?<=?").all(CYCLE_MS, now)) {
    db.transaction(() => {
      let start = m.cycle_start;
      while (start + CYCLE_MS <= now) {
        const end = start + CYCLE_MS, pp = pointsOf(m.name, start, end), keep = pp.points >= MIN_PTS;
        const trail = db.prepare('select coalesce(sum(amount),0) s from commissions where parent=? and ts>=? and ts<?').get(m.name, start, end).s;
        db.prepare('insert into payouts(user,cycle_start,cycle_end,points,tier,eligible,trail,result,ts) values(?,?,?,?,?,?,?,?,?)').run(m.name, start, end, pp.points, tierOf(pp.points) || 'none', pp.trail.eligible, trail, keep ? 'kept' : 'demoted', now);
        if (!keep) { setRole(m.name, 'user', 'system', `Under ${MIN_PTS} points (${pp.points}) at cycle end`); demoted = true; return; }
        start = end; db.prepare('update users set cycle_start=? where name=?').run(start, m.name);
      }
    })();
  }
  if (demoted) { demoted = false; try { online(); } catch {} }
}
setTimeout(processCycles, 5000); setInterval(processCycles, 3600e3).unref();
const headOf = name => { let n = db.prepare('select parent from users where name=?').get(name)?.parent; for (let i = 0; n && i < 4; i++) { const x = db.prepare('select role,parent from users where name=?').get(n); if (!x) return null; if (x.role === 'headmentor') return n; n = x.parent; } return null; };
const lvOf = n => level(db.prepare('select xp from users where name=?').get(n)?.xp || 0);

app.get('/api/panel', auth, ok((q, r) => {
  processCycles();
  const me = q.user, u = db.prepare('select role,parent,cycle_start,role_started_at,mpin from users where name=?').get(me), now = Date.now();
  purgeTags();
  const out = { role: u.role, parent: u.parent, hasPin: !!u.mpin, now, tagCost: TAG_COST, pct: COMM_PCT, minPoints: MIN_PTS, roleStarted: u.role_started_at };
  out.outgoing = db.prepare('select id,to_user,kind,status,ts from role_requests where from_user=? order by id desc limit 1').get(me) || null;
  out.incoming = db.prepare("select id,from_user,kind,ts from role_requests where to_user=? and status='pending' order by id").all(me).map(x => ({ ...x, level: lvOf(x.from_user) }));
  if (u.role === 'user') out.mentors = db.prepare("select name,role,xp from users where role in ('mentor','headmentor') and banned=0 order by name limit 200").all().map(x => ({ name: x.name, role: x.role, level: level(x.xp) }));
  if (u.role === 'merchant') out.heads = db.prepare("select name,xp from users where role='headmentor' and banned=0 order by name limit 200").all().map(x => ({ name: x.name, level: level(x.xp) }));
  if (u.role === 'merchant') {
    const start = u.cycle_start || now, end = start + CYCLE_MS, pp = pointsOf(me, start, end), tier = tierOf(pp.points);
    const nxt = [...TIERS].reverse().find(t => pp.points < t[1]);
    out.head = headOf(me);
    out.cycle = { start, end, remaining: Math.max(0, end - now), days: 30 };
    out.points = pp.points; out.tier = tier; out.nextTier = nxt ? { name: nxt[0], need: nxt[1] - pp.points } : null;
    out.tasks = pp.tasks; out.trailTask = pp.trail;
    out.warning = pp.points < MIN_PTS ? { need: MIN_PTS - pp.points } : null;
  }
  if (RANK[u.role] >= 1) {
    const cs = u.role === 'merchant' ? u.cycle_start : now - CYCLE_MS, ce = u.role === 'merchant' ? u.cycle_start + CYCLE_MS : now + 1;
    const sum = (sql, ...a) => db.prepare(sql).get(...a);
    out.stats = {
      trailCycle: sum('select coalesce(sum(amount),0) s from commissions where parent=? and ts>=? and ts<?', me, cs, ce).s,
      trailAll: sum('select coalesce(sum(amount),0) s from commissions where parent=?', me).s,
      payoutsCycle: sum('select count(*) c from commissions where parent=? and ts>=? and ts<?', me, cs, ce).c,
      activeTags: sum('select count(*) c from tags where parent=?', me).c };
    out.tagged = db.prepare('select t.user name,t.tagged_at ts,t.exp,u.xp,u.banned from tags t join users u on u.name=t.user where t.parent=? order by t.tagged_at desc limit 200').all(me).map(x => ({ name: x.name, ts: x.ts, exp: x.exp, level: level(x.xp) }));
    out.byUser = db.prepare('select spender name,sum(eligible) eligible,sum(amount) amount,count(*) n,max(ts) last from commissions where parent=? group by spender order by amount desc limit 100').all(me);
    out.payouts = db.prepare('select cycle_start,cycle_end,points,tier,eligible,trail,result from payouts where user=? order by id desc limit 20').all(me);
    out.recent = db.prepare('select spender,eligible,pct,amount,tx_id,kind,ts from commissions where parent=? order by id desc limit 30').all(me);
  }
  if (u.role === 'mentor' || u.role === 'headmentor') {
    out.children = db.prepare("select name,role,xp,cycle_start from users where parent=? order by role,name limit 200").all(me).map(x => {
      const o = { name: x.name, role: x.role, level: level(x.xp) };
      if (x.role === 'merchant') { const pp = pointsOf(x.name, x.cycle_start || now, (x.cycle_start || now) + CYCLE_MS); o.points = pp.points; o.tier = tierOf(pp.points); o.left = Math.max(0, (x.cycle_start || now) + CYCLE_MS - now); }
      return o; });
  }
  r.json(out);
}));
app.post('/api/role/request', auth, ok((q, r) => {
  const me = q.user, role = roleOf(me);
  if (db.prepare("select 1 from role_requests where from_user=? and status='pending'").get(me)) return bad(r, 'You already have a pending request.');
  let kind, to;
  if (role === 'user') { kind = 'merchant'; to = String(q.body?.to || ''); const t = db.prepare('select role,banned from users where name=?').get(to); if (!t || !['mentor', 'headmentor'].includes(t.role) || t.banned || to === me) return bad(r, 'Choose a valid Mentor.'); }
  else if (role === 'merchant') { kind = 'mentor'; to = String(q.body?.to || '') || headOf(me); const t = db.prepare('select role,banned from users where name=?').get(to); if (!to || !t || t.role !== 'headmentor' || t.banned) return bad(r, 'Choose a Head Mentor.'); }
  else if (role === 'mentor') { kind = 'head'; to = 'system'; }
  else return bad(r, 'Your role cannot send a request.');
  try { db.prepare('insert into role_requests(from_user,to_user,kind,status,ts) values(?,?,?,?,?)').run(me, to, kind, 'pending', Date.now()); } catch { return bad(r, 'You already have a pending request.'); }
  r.json({ ok: true });
}));
app.post('/api/role/cancel', auth, ok((q, r) => { db.prepare("delete from role_requests where id=? and from_user=? and status='pending'").run(+q.body?.id, q.user); r.json({ ok: true }); }));
app.post('/api/role/respond', auth, ok((q, r) => {
  const me = q.user, myRole = roleOf(me), accept = !!q.body?.accept;
  const rq = db.prepare("select * from role_requests where id=? and status='pending'").get(+q.body?.id);
  if (!rq) return bad(r, 'Request not found or already handled.', 404);
  const allowed = rq.kind === 'merchant' ? rq.to_user === me && ['mentor', 'headmentor'].includes(myRole)
    : rq.kind === 'mentor' ? rq.to_user === me && myRole === 'headmentor' : ['staff', 'admin'].includes(myRole);
  if (!allowed) return bad(r, 'You cannot answer this request.', 403);
  const need = { merchant: 'user', mentor: 'merchant', head: 'mentor' }[rq.kind], next = { merchant: 'merchant', mentor: 'mentor', head: 'headmentor' }[rq.kind];
  db.transaction(() => {
    const cur = roleOf(rq.from_user), valid = cur === need;
    const st = accept && valid ? 'accepted' : 'rejected';
    db.prepare('update role_requests set status=?, decided_ts=?, decided_by=? where id=?').run(st, Date.now(), me, rq.id);
    if (st === 'accepted') {
      setRole(rq.from_user, next, me, `Accepted ${rq.kind} request`);
      if (rq.kind !== 'head') db.prepare('update users set parent=? where name=?').run(me, rq.from_user); else db.prepare("update users set parent='' where name=?").run(rq.from_user);
    }
  })();
  online(); r.json({ ok: true });
}));
app.get('/api/admin/requests', auth, ok((q, r) => {
  if (!['staff', 'admin'].includes(roleOf(q.user))) return bad(r, 'Not allowed', 403);
  r.json(db.prepare("select id,from_user,kind,ts from role_requests where status='pending' and kind='head' order by id").all().map(x => ({ ...x, level: lvOf(x.from_user) })));
}));
// ---------- Delete account: the user asks, staff accepts, the account is removed ----------
db.exec('create table if not exists del_requests(id integer primary key, user text, status text default \'pending\', ts int, decided_by text, decided_ts int)');
app.get('/api/account/delete-request', auth, ok((q, r) => r.json({ pending: !!db.prepare("select 1 from del_requests where user=? and status='pending'").get(q.user) })));
app.post('/api/account/delete-request', auth, ok((q, r) => {
  const u = db.prepare('select pass from users where name=?').get(q.user);
  if (isMain(q.user)) return bad(r, 'The main staff account cannot be deleted.', 403);
  if (!bcrypt.compareSync(String(q.body?.pass || ''), u.pass)) return bad(r, 'Wrong password', 403);
  if (db.prepare("select 1 from del_requests where user=? and status='pending'").get(q.user)) return bad(r, 'You already have a pending request.', 409);
  db.prepare('insert into del_requests(user,ts) values(?,?)').run(q.user, Date.now());
  for (const s of db.prepare("select name from users where role='staff'").all()) notify(s.name, 'system', `${q.user} asked to delete their account`, 'delreq');
  r.json({ ok: true });
}));
app.delete('/api/account/delete-request', auth, ok((q, r) => { db.prepare("update del_requests set status='cancelled',decided_ts=? where user=? and status='pending'").run(Date.now(), q.user); r.json({ ok: true }); }));
app.get('/api/admin/delete-requests', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Only staff can do this', 403);
  r.json(db.prepare("select id,user,ts from del_requests where status='pending' order by id").all().map(x => ({ ...x, level: lvOf(x.user) })));
}));
function wipeUser(name) {
  const T = [['verify_req', 'user'], ['favs', 'user'], ['blocks', 'a'], ['blocks', 'b'], ['call_log', 'a'], ['call_log', 'b'], ['friends', 'a'], ['friends', 'b'], ['txs', 'user'], ['gift_inv', 'user'], ['footprints', 'owner'], ['footprints', 'visitor'], ['notifs', 'user'],
    ['user_photos', 'user'], ['story_views', 'user'], ['reacts', 'user'], ['comments', 'user'], ['post_shares', 'user'], ['post_hidden', 'user'], ['tags', 'user'], ['mevents', 'user'], ['xp_log', 'user'],
    ['user_colors', 'user'], ['user_color_active', 'user'], ['user_fx_active', 'user'], ['user_frames', 'user'], ['user_frame_active', 'user'], ['room_mods', 'user'], ['room_seen', 'user'], ['room_since', 'user'], ['mutes', 'user'], ['bans', 'user'],
    ['role_requests', 'from_user'], ['role_requests', 'to_user'], ['contest_scores', 'user'], ['gift_xp', 'user'], ['mails', 'to_user'], ['payouts', 'user'], ['role_history', 'user']];
  db.transaction(() => {
    try { for (const x of db.prepare('select id from reels where user=?').all(name)) reelDrop(x.id); } catch {}
    for (const [t, c] of [...T, ['reel_likes', 'user'], ['reel_views', 'user'], ['reel_comments', 'user'], ['reel_files', 'user']]) { try { db.prepare(`delete from ${t} where ${c}=?`).run(name); } catch {} }
    try { const ps = db.prepare('select id from posts where user=?').all(name); for (const p of ps) { db.prepare('delete from reacts where post=?').run(p.id); db.prepare('delete from comments where post=?').run(p.id); db.prepare('delete from post_shares where post=?').run(p.id); } db.prepare('delete from posts where user=?').run(name); } catch {}
    try { const ss = db.prepare('select id from stories where user=?').all(name); for (const x of ss) db.prepare('delete from story_views where story=?').run(x.id); db.prepare('delete from stories where user=?').run(name); } catch {}
    try { db.prepare("update msgs set user='Deleted user' where user=?").run(name); } catch {}
    try { db.prepare("update mails set from_user='Deleted user' where from_user=?").run(name); } catch {}
    db.prepare('delete from users where name=?').run(name);
  })();
}
app.post('/api/admin/delete-requests/:id', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Only staff can do this', 403);
  const x = db.prepare("select * from del_requests where id=? and status='pending'").get(+q.params.id);
  if (!x) return bad(r, 'Request not found', 404);
  const acc = !!q.body?.accept, now = Date.now();
  if (acc && isMain(x.user)) return bad(r, 'The main staff account cannot be deleted.', 403);
  db.prepare('update del_requests set status=?,decided_by=?,decided_ts=? where id=?').run(acc ? 'accepted' : 'rejected', q.user, now, x.id);
  if (acc) { kickUser(x.user, 'Your account has been deleted.'); wipeUser(x.user); alog(q.user, x.user, 'delete_account', 'accepted'); online(); }
  else notify(x.user, 'system', 'Your account deletion request was declined.', '');
  r.json({ ok: true });
}));
// "Check tag": is this user tagged (and for how many more days), or can they be tagged now?
app.get('/api/tag/check', auth, ok((q, r) => {
  const me = q.user, to = String(q.query?.to || '').trim();
  if (!(RANK[roleOf(me)] >= 1)) return bad(r, 'Only Merchants and Mentors can tag users.', 403);
  purgeTags();
  const t = db.prepare('select name,role,banned from users where name=?').get(to);
  if (!t || to === me) return bad(r, 'User not found');
  const tg = db.prepare('select parent,exp from tags where user=?').get(to);
  if (tg) return r.json({ name: t.name, state: 'tagged', by: tg.parent, mine: tg.parent === me, daysLeft: Math.max(1, Math.ceil((tg.exp - Date.now()) / 864e5)) });
  if (t.role !== 'user' || t.banned) return bad(r, 'This user is not eligible to be tagged.');
  if (isBlocked(me, to)) return bad(r, "You can't tag this user.");
  r.json({ name: t.name, state: 'free', cost: TAG_COST, days: TAG_DAYS });
}));
app.post('/api/tag', auth, ok((q, r) => {
  const me = q.user, to = String(q.body?.to || '').trim();
  if (!(RANK[roleOf(me)] >= 1)) return bad(r, 'Only Merchants and Mentors can tag users.', 403);
  purgeTags();
  const t = db.prepare('select name,role,banned from users where name=?').get(to);
  if (!t || to === me) return bad(r, 'User not found');
  if (t.role !== 'user' || t.banned) return bad(r, 'This user is not eligible to be tagged.');
  if (db.prepare('select parent from tags where user=?').get(to)) return bad(r, 'This user is already tagged.', 409);
  if (isBlocked(me, to)) return bad(r, "You can't tag this user.");
  const pc = checkPin(me, q.body?.mpin);
  if (pc === 'locked') return bad(r, 'Too many wrong MPIN attempts. Try again in 10 minutes.', 429);
  if (!pc) return bad(r, 'Wrong or missing MPIN', 403);
  try {
    db.transaction(() => {
      if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(TAG_COST, me, TAG_COST).changes) throw new Error('funds');
      db.prepare('update users set coins=coins+? where name=?').run(TAG_COST, to);
      const tx = addTx(me, 'transfer', `Tagged ${to} for ${TAG_DAYS} days (${TAG_COST.toLocaleString()} coins)`, -TAG_COST); addTx(to, 'transfer', `Tag gift from ${me}`, TAG_COST);
      db.prepare('insert into tags(user,parent,tagged_at,tx_id,exp) values(?,?,?,?,?)').run(to, me, Date.now(), tx.lastInsertRowid, Date.now() + TAG_DAYS * 864e5);
    })();
  } catch (e) { return bad(r, e.message === 'funds' ? `You need ${TAG_COST.toLocaleString()} coins to tag a user.` : 'This user is already tagged.', e.message === 'funds' ? 400 : 409); }
  pushCoins(me, to); r.json({ ok: true });
}));



// ---------- Staff: rooms (rename, capacity) ----------
const ROOM_TABLES = [['rooms', 'name'], ['favs', 'room'], ['bans', 'room'], ['room_mods', 'room'], ['room_cfg', 'room'], ['mutes', 'room'], ['msgs', 'room'], ['room_game', 'room'], ['tp_pending', 'room'], ['rb_pending', 'room'], ['lc_pending', 'room']];
app.get('/api/admin/rooms', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  r.json(db.prepare('select name,cat,owner,cap from rooms order by cat,name').all().map(x => ({ ...x, count: roomNamesV(x.name).size, game: gameOf(x.name) })));
}));
app.post('/api/admin/rooms/rename', auth, ok(async (q, r) => {
  if (!staffOnly(q, r)) return;
  const from = String(q.body?.from || ''), to = String(q.body?.to || '').trim().replace(/\s+/g, ' ');
  if (!db.prepare('select 1 from rooms where name=?').get(from)) return bad(r, 'Room not found', 404);
  if (!/^[A-Za-z0-9 ]{3,20}$/.test(to)) return bad(r, 'Room name: 3–20 characters, English letters, numbers and spaces only.');
  if (to !== from && db.prepare('select 1 from rooms where lower(name)=lower(?)').get(to)) return bad(r, 'That room name is already used.', 409);
  if (to === from) return r.json({ ok: true });
  const game = gameOf(from);
  if (!(await stopGame(from))) return bad(r, 'A game is running in that room. Try again when it ends.');
  [...(members.get(from) || [])].forEach(w => { w.room = null; send(w, { t: 'kicked', room: from, by: 'staff', renamed: to }); }); members.delete(from);
  db.transaction(() => {
    for (const [t, c] of ROOM_TABLES) db.prepare(`update ${t} set ${c}=? where ${c}=?`).run(to, from);
    if (game) db.prepare('insert or replace into room_game values(?,?)').run(to, game);
  })();
  alog(q.user, from, 'room_rename', `${from} → ${to}`); r.json({ ok: true });
}));
app.post('/api/admin/rooms/delete', auth, ok(async (q, r) => {
  if (!staffOnly(q, r)) return;
  const name = String(q.body?.room || '');
  if (!db.prepare('select 1 from rooms where name=?').get(name)) return bad(r, 'Room not found', 404);
  if (!(await stopGame(name))) return bad(r, 'A game is running in that room. Try again when it ends.');
  [...(members.get(name) || [])].forEach(w => { w.room = null; send(w, { t: 'kicked', room: name, by: 'staff', text: `${name} was deleted by staff.` }); }); members.delete(name);
  db.transaction(() => { for (const [t, c] of ROOM_TABLES) db.prepare(`delete from ${t} where ${c}=?`).run(name); try { db.prepare('delete from room_seen where room=?').run(name); } catch {} })();
  alog(q.user, name, 'room_delete', name); r.json({ ok: true });
}));
app.post('/api/admin/rooms/cap', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  const name = String(q.body?.room || ''), cap = Math.floor(+q.body?.cap);
  if (!db.prepare('select 1 from rooms where name=?').get(name)) return bad(r, 'Room not found', 404);
  if (!(cap >= 0 && cap <= 5000)) return bad(r, 'User limit must be between 0 (no limit) and 5000.');
  db.prepare('update rooms set cap=? where name=?').run(cap, name);
  alog(q.user, name, 'room_cap', cap ? String(cap) : 'unlimited'); cast(name, { t: 'roomcap', room: name, cap }); r.json({ ok: true });
}));

// ---------- Colour shop: buy name colours, apply one at a time ----------
db.exec(`create table if not exists user_colors(user text, color text, primary key(user,color));
create table if not exists user_color_active(user text primary key, color text)`);
const COLOR_SHOP = {
  // Shop colours are kept apart from the role colours (Admin, Staff, Mentor, Head Mentor, Merchant, VIP, Maroon)
  hotpink:  { n: 'Hot Pink',      c: 100000, hex: '#ff1493' },
  eblue:    { n: 'Electric Blue', c: 100000, hex: '#2979ff' },
  nlime:    { n: 'Neon Lime',     c: 120000, hex: '#76ff03' },
  epurple:  { n: 'Electric Purple', c: 110000, hex: '#d500f9' },
  aqua:     { n: 'Aqua',          c: 110000, hex: '#00e5ff' },
  amber:    { n: 'Amber',         c: 140000, hex: '#ffc400' },
  violet:   { n: 'Violet',        c: 150000, hex: '#7c4dff' },
  magenta:  { n: 'Magenta',       c: 160000, hex: '#ff00ff' },
  nyellow:  { n: 'Neon Yellow',   c: 200000, hex: '#ffea00' },
  // Effects: animated glows around the username. "shadow" holds the CSS animation (keyframes are in the page stylesheet)
  fx_glow:   { n: 'Soft Pulse',   c: 150000, shadow: 'fxPulse 2.4s ease-in-out infinite' },
  fx_neon:   { n: 'Neon Flicker', c: 180000, shadow: 'fxFlicker 1.8s linear infinite' },
  fx_double: { n: 'Wave Glow',    c: 200000, shadow: 'fxWave 2s ease-in-out infinite' },
  fx_rose:    { n: 'Rose',         c: 180000, shadow: 'fxRose 3s ease-in-out infinite' },
  fx_sparkle: { n: 'Sparkle',      c: 150000, shadow: 'fxSparkle 1.6s ease-in-out infinite' },
  fx_fire:    { n: 'Fire',         c: 170000, shadow: 'fxFire 1.2s ease-in-out infinite' },
  fx_ice:     { n: 'Ice',          c: 160000, shadow: 'fxIce 3s ease-in-out infinite' },
  fx_rainbow: { n: 'Rainbow',      c: 200000, shadow: 'fxRainbow 4s linear infinite' }
};
for (const k of Object.keys(COLOR_SHOP)) COLOR_SHOP[k].k = k;
try { db.exec('alter table user_colors add column expires int default 0'); } catch {} // older table without expiry
const COL_DAYS = 30, COL_RENEW_DAYS = 2, DAY_MS = 86400000;
try { db.exec('create table if not exists user_fx_active(user text primary key, color text)'); } catch {}
const bcastColors = (user, hex) => wss.clients.forEach(w => w.user && send(w, { t: 'ucol', user, hex }));
const bcastFx = (user, shadow) => wss.clients.forEach(w => w.user && send(w, { t: 'ufx', user, shadow }));
// A colour or effect lasts 30 days. When it ends it is removed from the user, and can be bought again.
const purgeColors = () => {
  const now = Date.now();
  const gone = db.prepare('select distinct a.user from user_color_active a join user_colors c on c.user=a.user and c.color=a.color where c.expires>0 and c.expires<=?').all(now).map(x => x.user);
  const goneFx = db.prepare('select distinct a.user from user_fx_active a join user_colors c on c.user=a.user and c.color=a.color where c.expires>0 and c.expires<=?').all(now).map(x => x.user);
  db.prepare('delete from user_colors where expires>0 and expires<=?').run(now);
  db.prepare("delete from user_color_active where color not like 'badge:%' and not exists (select 1 from user_colors c where c.user=user_color_active.user and c.color=user_color_active.color)").run();
  db.prepare('delete from user_fx_active where not exists (select 1 from user_colors c where c.user=user_fx_active.user and c.color=user_fx_active.color)').run();
  gone.forEach(u => bcastColors(u, null));
  goneFx.forEach(u => bcastFx(u, null));
};
setInterval(purgeColors, 10 * 60 * 1000);
// Badge colours: a user may colour their ID with the colour of any badge they hold (their role badge and/or VIP)
const BADGE_NAMES = { staff: 'Staff', admin: 'Admin', headmentor: 'Head Mentor', mentor: 'Mentor', merchant: 'Merchant', vip: 'VIP' };
const badgesOf = user => { const o = []; const r = roleOf(user); if (r && r !== 'vip' && BADGE_NAMES[r]) o.push(r); if (r === 'vip' || db.prepare('select vip from users where name=?').get(user)?.vip) o.push('vip'); return o; };
const badgeHex = k => `var(--nm-${k})`;   // theme-aware: same colour as the badge in Day, Night and Stonic
const activeColors = () => { purgeColors(); const o = {};
  db.prepare('select a.user, a.color from user_color_active a').all().forEach(x => {
    if (x.color.startsWith('badge:')) { const k = x.color.slice(6); if (badgesOf(x.user).includes(k)) o[x.user] = badgeHex(k); return; }
    if (COLOR_SHOP[x.color] && db.prepare('select 1 from user_colors where user=? and color=?').get(x.user, x.color)) o[x.user] = COLOR_SHOP[x.color].hex; });
  return o; };
const activeFx = () => { purgeColors(); const o = {}; db.prepare('select a.user, c.color from user_fx_active a join user_colors c on c.user=a.user and c.color=a.color').all().forEach(x => { if (COLOR_SHOP[x.color]?.shadow) o[x.user] = COLOR_SHOP[x.color].shadow; }); return o; };
app.get('/api/colors', auth, ok((q, r) => {
  purgeColors();
  const rows = db.prepare('select color, expires from user_colors where user=?').all(q.user);
  const active = db.prepare('select color from user_color_active where user=?').get(q.user)?.color || null;
  const fxActive = db.prepare('select color from user_fx_active where user=?').get(q.user)?.color || null;
  r.json({ badges: badgesOf(q.user).map(k => ({ k, n: BADGE_NAMES[k] })), shop: COLOR_SHOP, owned: rows.map(x => x.color), expires: Object.fromEntries(rows.map(x => [x.color, x.expires])), active, fxActive, coins: coins(q.user), days: COL_DAYS, renewDays: COL_RENEW_DAYS });
}));
app.post('/api/colors/buy/:k', auth, ok((q, r) => {
  purgeColors();
  const c = COLOR_SHOP[q.params.k]; if (!c) return bad(r, 'Colour not found', 404);
  const now = Date.now();
  const row = db.prepare('select expires from user_colors where user=? and color=?').get(q.user, c.k);
  if (row && row.expires - now > COL_RENEW_DAYS * DAY_MS) return bad(r, `You can renew this colour ${COL_RENEW_DAYS} days before it ends.`, 409);
  const paid = db.transaction(() => {
    if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(c.c, q.user, c.c).changes) throw new Error('funds');
    if (row) db.prepare('update user_colors set expires=max(expires,?)+? where user=? and color=?').run(now, COL_DAYS * DAY_MS, q.user, c.k);
    else db.prepare('insert into user_colors(user,color,expires) values(?,?,?)').run(q.user, c.k, now + COL_DAYS * DAY_MS);
    addTx(q.user, 'shop', `${row ? 'Renewed' : 'Bought'} ${c.n} colour for ${COL_DAYS} days`, -c.c);
  });
  try { paid(); } catch (e) { if (e.message === 'funds') return bad(r, 'Not enough coins for this colour.'); throw e; }
  r.json({ ok: true, coins: coins(q.user) });
}));
app.post('/api/colors/apply/:k', auth, ok((q, r) => {
  const c = COLOR_SHOP[q.params.k]; if (!c) return bad(r, 'Colour not found', 404);
  if (!db.prepare('select 1 from user_colors where user=? and color=?').get(q.user, c.k)) return bad(r, 'Buy this colour first.', 403);
  if (c.shadow) { // an effect goes in its own slot, so a colour and an effect can both be worn
    db.prepare('insert into user_fx_active(user,color) values(?,?) on conflict(user) do update set color=excluded.color').run(q.user, c.k);
    bcastFx(q.user, c.shadow); return r.json({ ok: true });
  }
  db.prepare('insert into user_color_active(user,color) values(?,?) on conflict(user) do update set color=excluded.color').run(q.user, c.k);
  bcastColors(q.user, c.hex); r.json({ ok: true });
}));
app.post('/api/colors/badge/:k', auth, ok((q, r) => {
  const k = q.params.k; if (!badgesOf(q.user).includes(k)) return bad(r, 'You do not have this badge.', 403);
  db.prepare('insert into user_color_active(user,color) values(?,?) on conflict(user) do update set color=excluded.color').run(q.user, 'badge:' + k);
  bcastColors(q.user, badgeHex(k)); r.json({ ok: true });
}));
app.post('/api/colors/fx/remove', auth, ok((q, r) => {
  db.prepare('delete from user_fx_active where user=?').run(q.user);
  bcastFx(q.user, null); r.json({ ok: true });
}));
app.post('/api/colors/remove', auth, ok((q, r) => {
  db.prepare('delete from user_color_active where user=?').run(q.user);
  bcastColors(q.user, null); r.json({ ok: true });
}));

/* ---------- Avatar frames: a ring around the profile picture, bought with coins for 30 days, shown to everyone ---------- */
db.exec('create table if not exists user_frames(user text, frame text, expires int, primary key(user,frame)); create table if not exists user_frame_active(user text primary key, frame text)');
const AFRAMES = {
  gold:    { n: 'Golden Ring',  c: 120000 },
  neon:    { n: 'Neon Blue',    c: 140000 },
  flame:   { n: 'Flame',        c: 160000 },
  ice:     { n: 'Frost',        c: 150000 },
  sakura:  { n: 'Sakura',       c: 170000 },
  aurora:  { n: 'Aurora',       c: 200000 },
  rainbow: { n: 'Rainbow',      c: 220000 },
  royal:   { n: 'Royal Crown',  c: 250000 }
};
for (const k of Object.keys(AFRAMES)) AFRAMES[k].k = k;
const purgeFrames = () => {
  db.prepare('delete from user_frames where expires<=?').run(Date.now());
  db.prepare('delete from user_frame_active where not exists (select 1 from user_frames f where f.user=user_frame_active.user and f.frame=user_frame_active.frame)').run();
};
let afCache = { t: 0, m: {} };
app.get('/api/frames', auth, ok((q, r) => {
  purgeFrames();
  const rows = db.prepare('select frame, expires from user_frames where user=?').all(q.user);
  r.json({ shop: AFRAMES, owned: rows.map(x => x.frame), expires: Object.fromEntries(rows.map(x => [x.frame, x.expires])), active: db.prepare('select frame from user_frame_active where user=?').get(q.user)?.frame || null, coins: coins(q.user), days: COL_DAYS, renewDays: COL_RENEW_DAYS });
}));
app.get('/api/frames/all', auth, ok((q, r) => {
  if (Date.now() - afCache.t > 15000) { purgeFrames(); const m = {}; for (const x of db.prepare('select user, frame from user_frame_active').all()) if (AFRAMES[x.frame]) m[x.user] = x.frame; afCache = { t: Date.now(), m }; }
  r.json(afCache.m);
}));
app.post('/api/frames/buy/:k', auth, ok((q, r) => {
  purgeFrames();
  const c = AFRAMES[q.params.k]; if (!c) return bad(r, 'Frame not found', 404);
  const now = Date.now(), row = db.prepare('select expires from user_frames where user=? and frame=?').get(q.user, c.k);
  if (row && row.expires - now > COL_RENEW_DAYS * DAY_MS) return bad(r, `You can renew this frame ${COL_RENEW_DAYS} days before it ends.`, 409);
  const paid = db.transaction(() => {
    if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(c.c, q.user, c.c).changes) throw new Error('funds');
    if (row) db.prepare('update user_frames set expires=max(expires,?)+? where user=? and frame=?').run(now, COL_DAYS * DAY_MS, q.user, c.k);
    else db.prepare('insert into user_frames(user,frame,expires) values(?,?,?)').run(q.user, c.k, now + COL_DAYS * DAY_MS);
    addTx(q.user, 'shop', `${row ? 'Renewed' : 'Bought'} ${c.n} avatar frame for ${COL_DAYS} days`, -c.c);
  });
  try { paid(); } catch (e) { if (e.message === 'funds') return bad(r, 'Not enough coins for this frame.'); throw e; }
  r.json({ ok: true, coins: coins(q.user) });
}));
app.post('/api/frames/apply/:k', auth, ok((q, r) => {
  purgeFrames();
  const c = AFRAMES[q.params.k]; if (!c) return bad(r, 'Frame not found', 404);
  if (!db.prepare('select 1 from user_frames where user=? and frame=?').get(q.user, c.k)) return bad(r, 'Buy this frame first.', 403);
  db.prepare('insert into user_frame_active(user,frame) values(?,?) on conflict(user) do update set frame=excluded.frame').run(q.user, c.k);
  afCache.t = 0; r.json({ ok: true });
}));
app.post('/api/frames/remove', auth, ok((q, r) => { db.prepare('delete from user_frame_active where user=?').run(q.user); afCache.t = 0; r.json({ ok: true }); }));

// ---------- Staff: custom gifts ----------
const staffOnly = (q, r) => isStaffQ(q) || (bad(r, 'Only staff can manage gifts', 403), false);
const bcastGifts = () => wss.clients.forEach(w => w.user && send(w, { t: 'gifts', gifts: allGifts() }));
app.get('/api/admin/gifts', auth, ok((q, r) => { if (!staffOnly(q, r)) return; r.json(db.prepare('select key,name,icon,cost,recv,active from gifts order by ts desc').all()); }));
app.post('/api/admin/gifts', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  const b = q.body || {}, name = String(b.name || '').trim().slice(0, 24), cost = Math.floor(+b.cost), recv = Math.floor(+b.recv);
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);
  if (name.length < 2 || key.length < 2) return bad(r, 'Gift name needs at least 2 English letters or numbers.');
  if (!imgUrl(b.icon)) return bad(r, 'Upload a gift icon first.');
  if (!(cost >= 1 && cost <= 1e9)) return bad(r, 'Gift price must be between 1 and 1,000,000,000 coins.');
  if (!(recv >= 0 && recv <= 1e9)) return bad(r, 'Receiver coins must be between 0 and 1,000,000,000.');
  if (GIFTS[key] || db.prepare('select 1 from gifts where key=?').get(key)) return bad(r, 'A gift with this name already exists.', 409);
  db.prepare('insert into gifts(key,name,icon,cost,recv,active,ts) values(?,?,?,?,?,1,?)').run(key, name, b.icon, cost, recv, Date.now());
  alog(q.user, key, 'gift_create', `${name}: ${cost} / ${recv}`); bcastGifts(); r.json({ ok: true, key });
}));
app.post('/api/admin/gifts/:k', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  const g = db.prepare('select * from gifts where key=?').get(q.params.k); if (!g) return bad(r, 'Gift not found', 404);
  const b = q.body || {}, cost = b.cost === undefined ? g.cost : Math.floor(+b.cost), recv = b.recv === undefined ? g.recv : Math.floor(+b.recv);
  const name = b.name === undefined ? g.name : String(b.name).trim().slice(0, 24), icon = b.icon === undefined ? g.icon : b.icon;
  if (!(cost >= 1 && cost <= 1e9) || !(recv >= 0 && recv <= 1e9) || name.length < 2 || !imgUrl(icon)) return bad(r, 'Check the gift name, icon and coin values.');
  db.prepare('update gifts set name=?,icon=?,cost=?,recv=?,active=? where key=?').run(name, icon, cost, recv, b.active === undefined ? g.active : (b.active ? 1 : 0), g.key);
  if (icon !== g.icon && MEDIA_URL.test(g.icon) && !db.prepare('select 1 from gifts where icon=?').get(g.icon)) fs.unlink('.' + g.icon, () => {});
  alog(q.user, g.key, 'gift_edit', `${name}: ${cost} / ${recv}`); bcastGifts(); r.json({ ok: true });
}));
app.delete('/api/admin/gifts/:k', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  const g = db.prepare('select * from gifts where key=?').get(q.params.k); if (!g) return bad(r, 'Gift not found', 404);
  db.prepare('delete from gifts where key=?').run(g.key); db.prepare('delete from gift_inv where gift=?').run(g.key);
  if (MEDIA_URL.test(g.icon)) fs.unlink('.' + g.icon, () => {});
  alog(q.user, g.key, 'gift_delete', g.name); bcastGifts(); r.json({ ok: true });
}));

// ---------- Staff admin panel ----------
const COUNTRIES = ['Afghanistan','Albania','Algeria','Argentina','Armenia','Australia','Austria','Azerbaijan','Bahrain','Bangladesh','Belarus','Belgium','Bhutan','Bolivia','Bosnia and Herzegovina','Brazil','Brunei','Bulgaria','Cambodia','Cameroon','Canada','Chile','China','Colombia','Costa Rica','Croatia','Cuba','Cyprus','Czech Republic','Denmark','Dominican Republic','Ecuador','Egypt','El Salvador','Estonia','Ethiopia','Finland','France','Georgia','Germany','Ghana','Greece','Guatemala','Hong Kong','Hungary','Iceland','India','Indonesia','Iran','Iraq','Ireland','Israel','Italy','Ivory Coast','Jamaica','Japan','Jordan','Kazakhstan','Kenya','Kuwait','Kyrgyzstan','Laos','Latvia','Lebanon','Libya','Lithuania','Luxembourg','Malaysia','Maldives','Malta','Mexico','Moldova','Mongolia','Morocco','Myanmar','Nepal','Netherlands','New Zealand','Nigeria','North Macedonia','Norway','Oman','Pakistan','Palestine','Panama','Paraguay','Peru','Philippines','Poland','Portugal','Qatar','Romania','Russia','Saudi Arabia','Senegal','Serbia','Singapore','Slovakia','Slovenia','Somalia','South Africa','South Korea','Spain','Sri Lanka','Sudan','Sweden','Switzerland','Syria','Taiwan','Tajikistan','Tanzania','Thailand','Tunisia','Turkey','Turkmenistan','Uganda','Ukraine','United Arab Emirates','United Kingdom','United States','Uruguay','Uzbekistan','Venezuela','Vietnam','Yemen','Zambia','Zimbabwe'];
const RENAME_COLS = [['user_ips', 'user'], ['msgs', 'user'], ['posts', 'user'], ['comments', 'user'], ['reacts', 'user'], ['txs', 'user'], ['favs', 'user'], ['bans', 'user'], ['bans', 'by'], ['room_mods', 'user'],
  ['verify_req', 'user'], ['mutes', 'user'], ['tp_pending', 'user'], ['post_shares', 'user'], ['post_hidden', 'user'], ['stories', 'user'], ['story_views', 'user'], ['friends', 'a'], ['friends', 'b'], ['blocks', 'a'], ['blocks', 'b'], ['call_log', 'a'], ['call_log', 'b'], ['reels', 'user'], ['reel_likes', 'user'], ['reel_views', 'user'], ['reel_comments', 'user'], ['reel_files', 'user'], ['rooms', 'owner'], ['users', 'parent'], ['role_requests', 'from_user'], ['role_requests', 'to_user'], ['role_requests', 'decided_by'], ['tags', 'user'], ['tags', 'parent'], ['commissions', 'spender'], ['commissions', 'parent'], ['mevents', 'user'], ['payouts', 'user'], ['role_history', 'user'], ['role_history', 'by'], ['gift_inv', 'user'], ['lc_pending', 'user'], ['rb_pending', 'user']];   // room-name tables are handled by the room rename
const alog = (staff, target, action, detail = '') => db.prepare('insert into admin_log(staff,target,action,detail,ts) values(?,?,?,?,?)').run(staff, target, action, String(detail).slice(0, 200), Date.now());
const kickUser = (name, why) => wss.clients.forEach(w => { if (w.user === name) { send(w, { t: 'error', error: why }); try { w.close(); } catch {} } });
function staffTarget(q, r, name) {
  if (!isStaffQ(q)) { bad(r, 'Only staff can use the admin panel', 403); return null; }
  const u = db.prepare('select * from users where name=?').get(name);
  if (!u) { bad(r, 'User not found', 404); return null; }
  if (roleOf(q.user) !== 'staff' && ['admin', 'staff'].includes(u.role) && u.name !== q.user) { bad(r, 'Only staff can edit admins and staff', 403); return null; }
  if (isMain(u.name) && !isMain(q.user)) { bad(r, 'The main staff account is protected', 403); return null; }
  if (u.role === 'staff' && !isMain(q.user) && u.name !== q.user) { bad(r, 'Only the main staff account can edit other staff', 403); return null; }
  return u;
}
const adminView = u => ({ name: u.name, full_name: u.full_name, email: u.email, mobile: u.mobile, country: u.country, gender: u.gender, bio: u.bio, status_text: u.status_text, presence: u.presence,
  role: u.role, verified: !!u.verified, vip: !!u.vip, banned: !!u.banned, ban_reason: u.ban_reason, xp: u.xp, level: level(u.xp), coins: u.coins, unlimited: isMain(u.name), hasPin: !!u.mpin, secQ: u.sec_q, avatar: u.avatar || '', parent: u.parent || '', taggedBy: db.prepare('select parent from tags where user=?').get(u.name)?.parent || '', history: db.prepare('select from_role,to_role,reason,by,ts from role_history where user=? order by id desc limit 8').all(u.name) });
app.get('/api/admin/countries', auth, ok((q, r) => r.json(COUNTRIES)));
app.get('/api/admin/users', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Only staff can use the admin panel', 403);
  const s = String(q.query.q || '').replace(/[%_\\]/g, '').slice(0, 40);
  const rows = db.prepare("select name,role,xp,coins,banned,email,full_name,verified,last_ip from users where name like '%'||@s||'%' or email like '%'||@s||'%' or full_name like '%'||@s||'%' or mobile like '%'||@s||'%' or name in (select user from user_ips where ip=@s) order by banned desc, case role when 'staff' then 0 when 'admin' then 1 else 2 end, name limit 60").all({ s });
  r.json(rows.map(u => ({ ...u, level: level(u.xp), unlimited: isMain(u.name) })));
}));
app.get('/api/admin/me', auth, ok((q, r) => {
  const role = roleOf(q.user); if (!['staff', 'admin'].includes(role)) return bad(r, 'No access', 403);
  r.json({ name: q.user, role, perms: role === 'staff' ? Object.keys(ADM_PERMS) : (admPerms()[q.user] || []), all: ADM_PERMS });
}));
app.get('/api/admin/access', auth, ok((q, r) => {
  if (roleOf(q.user) !== 'staff') return bad(r, 'Only staff can manage admin access', 403);
  const P = admPerms(); r.json({ all: ADM_PERMS, admins: db.prepare("select name from users where role='admin' order by name").all().map(x => ({ name: x.name, perms: P[x.name] || [] })) });
}));
app.post('/api/admin/access', auth, ok((q, r) => {
  if (roleOf(q.user) !== 'staff') return bad(r, 'Only staff can manage admin access', 403);
  const name = String(q.body?.name || ''); if (roleOf(name) !== 'admin') return bad(r, 'That user is not an admin');
  const perms = [...new Set((Array.isArray(q.body?.perms) ? q.body.perms : []).filter(p => p in ADM_PERMS))], P = admPerms(); P[name] = perms;
  db.prepare("insert into kv(k,v) values('admin_perms',?) on conflict(k) do update set v=excluded.v").run(JSON.stringify(P));
  alog(q.user, name, 'admin_access', perms.join(',') || 'none'); r.json({ ok: true, perms });
}));
app.get('/api/admin/stats', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Not allowed', 403);
  const days = Math.min(60, Math.max(7, +q.query.days || 14)), DAY = 864e5, now = Date.now(), BD = 6 * 36e5;
  const c = (sql, ...a) => { try { return db.prepare(sql).get(...a).n; } catch { return 0; } };
  const series = (table, col) => { const out = [], t0 = Math.floor((now + BD) / DAY) * DAY - BD; for (let i = days - 1; i >= 0; i--) { const a = t0 - i * DAY; out.push({ day: new Date(a + BD).toISOString().slice(0, 10), n: c(`select count(*) n from ${table} where ${col}>=? and ${col}<?`, a, a + DAY) }); } return out; };
  let tickets = 0; try { tickets = c('select count(*) n from support_mail where dir=?', 'in'); } catch {}
  let dbsize = 0; try { dbsize = fs.statSync('migv33.db').size; } catch { try { dbsize = fs.statSync(db.name).size; } catch {} }
  const today0 = Math.floor((now + BD) / DAY) * DAY - BD;
  r.json({ users: c('select count(*) n from users'), rooms: c('select count(*) n from rooms'), posts: c('select count(*) n from posts'), tickets, unread: (() => { try { return supUnread(); } catch { return 0; } })(),
    newToday: { users: c('select count(*) n from users where joined>=?', today0), posts: c('select count(*) n from posts where ts>=?', today0) },
    online: [...new Set([...wss.clients].filter(w => w.user).map(w => w.user))].length,
    series: { users: series('users', 'joined'), posts: series('posts', 'ts') },
    health: { uptime: Math.round(process.uptime()), node: process.version, rss: process.memoryUsage().rss, dbsize, banned: c('select count(*) n from users where banned=1'), ipbans: c('select count(*) n from ip_bans'), delreq: c("select count(*) n from del_requests where status='pending'") } });
}));
app.get('/api/admin/log', auth, ok((q, r) => {
  if (!isStaffQ(q)) return bad(r, 'Only staff can use the admin panel', 403);
  r.json(db.prepare('select staff,target,action,detail,ts from admin_log order by id desc limit 40').all());
}));
app.get('/api/admin/users/:n/track', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  const u = db.prepare('select * from users where name=?').get(q.params.n); if (!u) return bad(r, 'User not found', 404);
  for (const w of wss.clients) if (w.user === u.name && w.ip) { ipSeen.delete(u.name + '|' + w.ip); trackIp(u.name, w.ip, w.ua, 'ws'); }   // online right now: record the live connection's IP
  const ips = db.prepare('select ip,first,last,hits,ua,via from user_ips where user=? order by last desc limit 100').all(u.name).map(x => ({
    ...x, banned: IPB.has(x.ip), others: db.prepare('select user from user_ips where ip=? and user!=? order by last desc limit 12').all(x.ip, u.name).map(z => z.user) }));
  const linked = [...new Set(ips.flatMap(x => x.others))];
  const c = (sql, ...a) => { try { return db.prepare(sql).get(...a).n; } catch { return 0; } };
  let online = false; for (const w of wss.clients) if (w.user === u.name) { online = true; break; }
  const uf = db.prepare('select reg_ip,last_ip,last_seen from users where name=?').get(u.name);
  r.json({ myIp: cip(q), name: u.name, online, room: online ? curRoom(u.name) : '', regIp: uf.reg_ip || '', lastIp: uf.last_ip || '', lastSeen: uf.last_seen || 0, joined: u.joined || 0, presence: u.presence,
    ips, linked, banned: !!u.banned, ban_reason: u.ban_reason || '',
    counts: { messages: c('select count(*) n from msgs where user=?', u.name), posts: c('select count(*) n from posts where user=?', u.name), comments: c('select count(*) n from comments where user=?', u.name),
      transactions: c('select count(*) n from txs where user=?', u.name), friends: c("select count(*) n from friends where status='accepted' and (a=? or b=?)", u.name, u.name), reels: c('select count(*) n from reels where user=?', u.name) } });
}));
app.get('/api/admin/users/:n/activity', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  const u = db.prepare('select name from users where name=?').get(q.params.n); if (!u) return bad(r, 'User not found', 404);
  const k = String(q.query.k || 'transfers');
  if (k === 'transfers' || k === 'coins') {
    const rows = db.prepare(k === 'transfers' ? "select kind,title,amount,ts from txs where user=? and kind='transfer' order by id desc limit 300" : 'select kind,title,amount,ts from txs where user=? order by id desc limit 300').all(u.name);
    return r.json({ k, rows });
  }
  if (k === 'xp') {
    const T = { post: 'Posted', follow: 'Followed someone', comment: 'Commented', share: 'Shared a post', react: 'Reacted', game: 'Played a game', online: 'Time online' };
    const x = db.prepare('select xp from users where name=?').get(u.name)?.xp || 0;
    const rows = db.prepare('select kind,ref,xp,ts from xp_log where user=? order by ts desc limit 300').all(u.name).map(z => ({ title: (T[z.kind] || z.kind) + (z.ref && !['game', 'online'].includes(z.kind) ? ' · ' + String(z.ref).slice(0, 30) : ''), xp: z.xp, ts: z.ts }));
    return r.json({ k, xp: x, level: level(x), rows });
  }
  if (k === 'dms') {
    const rows = db.prepare("select room,count(*) n,max(ts) last from msgs where room like 'dm:%' and instr(room,?)>0 group by room order by last desc limit 150").all(u.name)
      .map(x => ({ with: x.room.slice(3).split(':').filter(t => t !== u.name).join(':') || u.name, n: x.n, last: x.last, room: x.room })).filter(x => x.room.slice(3).split(':').includes(u.name));
    alog(q.user, u.name, 'view_private_chats', 'list'); return r.json({ k, rows });
  }
  if (k === 'dm') {
    const w = String(q.query.with || '').slice(0, 40), room = 'dm:' + [u.name, w].sort().join(':');
    const rows = db.prepare('select user,text,kind,ts from msgs where room=? order by id desc limit 300').all(room).reverse().map(x => ({ ...x, text: String(x.text).slice(0, 1500) }));
    alog(q.user, u.name, 'view_private_chats', 'with ' + w); return r.json({ k, with: w, rows });
  }
  if (k === 'mails') {
    const rows = db.prepare('select id,from_user,to_user,subject,substr(body,1,1000) body,ts from mails where from_user=? or to_user=? order by ts desc limit 150').all(u.name, u.name);
    alog(q.user, u.name, 'view_mail', ''); return r.json({ k, rows });
  }
  if (k === 'calls') return r.json({ k, rows: db.prepare('select a,b,kind,status,dur,ts from call_log where a=? or b=? order by id desc limit 150').all(u.name, u.name) });
  if (k === 'rooms') return r.json({ k, rows: db.prepare("select room,count(*) n,max(ts) last from msgs where user=? and room not like 'dm:%' group by room order by last desc limit 100").all(u.name) });
  bad(r, 'Unknown view');
}));
app.get('/api/admin/ipbans', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  r.json(db.prepare('select ip,reason,by,ts from ip_bans order by ts desc limit 300').all().map(x => ({ ...x, users: db.prepare('select user from user_ips where ip=? order by last desc limit 20').all(x.ip).map(z => z.user) })));
}));
const IP_RE = /^[0-9a-fA-F:.]{3,45}$/;
app.post('/api/admin/ipban', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  const ip = String(q.body?.ip || '').trim().replace(/^::ffff:/, ''), reason = String(q.body?.reason || '').slice(0, 100);
  if (!IP_RE.test(ip)) return bad(r, 'Enter a valid IP address');
  if (ip === cip(q)) return bad(r, 'That is your own IP address — you would lock yourself out.');
  const mainIp = db.prepare('select 1 from user_ips where ip=? and lower(user)=?').get(ip, STAFF_USER);
  if (mainIp) return bad(r, 'The main staff account uses this IP, so it cannot be blocked.');
  db.prepare('insert into ip_bans(ip,reason,by,ts) values(?,?,?,?) on conflict(ip) do update set reason=excluded.reason, by=excluded.by, ts=excluded.ts').run(ip, reason, q.user, Date.now()); IPB.add(ip);
  let n = 0; wss.clients.forEach(w => { if (w.ip === ip) { n++; try { send(w, { t: 'error', error: 'blocked' }); w.close(); } catch {} } });
  alog(q.user, ip, 'ip_block', reason); r.json({ ok: true, kicked: n });
}));
app.post('/api/admin/ipunban', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  const ip = String(q.body?.ip || '').trim(); db.prepare('delete from ip_bans where ip=?').run(ip); IPB.delete(ip);
  alog(q.user, ip, 'ip_unblock', ''); r.json({ ok: true });
}));
app.get('/api/admin/users/:n', auth, ok((q, r) => { const u = staffTarget(q, r, q.params.n); if (u) r.json(adminView(u)); }));
app.post('/api/admin/transfer', auth, ok((q, r) => {
  if (roleOf(q.user) !== 'staff') return bad(r, 'Only staff can use the admin panel', 403);
  const from = db.prepare('select * from users where name=?').get(String(q.body?.from || '')), to = db.prepare('select * from users where name=?').get(String(q.body?.to || ''));
  const amt = Math.floor(+q.body?.amount);
  if (!from || !to) return bad(r, 'User not found', 404);
  if (from.name === to.name) return bad(r, 'Choose two different users');
  if (!(amt >= 1)) return bad(r, 'Enter an amount of at least 1');
  if (isMain(from.name) && !isMain(q.user)) return bad(r, 'The main staff account is protected', 403);
  if (q.body?.mpin) { const pc = checkPin(from.name, q.body.mpin); if (pc === 'locked') return bad(r, 'Too many wrong MPIN attempts. Try again in 10 minutes.', 429); if (!pc) return bad(r, 'Wrong MPIN for ' + from.name, 403); }
  const go = db.transaction(() => {
    if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(amt, from.name, amt).changes) throw new Error('funds');
    db.prepare('update users set coins=coins+? where name=?').run(amt, to.name);
    addTx(from.name, 'transfer', `Sent to ${to.name} (by staff)`, -amt); addTx(to.name, 'transfer', `Received from ${from.name} (by staff)`, amt);
  });
  try { go(); } catch { return bad(r, `${from.name} does not have enough coins`); }
  alog(q.user, from.name, 'transfer', `${amt} coins to ${to.name}${q.body?.mpin ? ' (MPIN verified)' : ''}`);
  pushCoins(from.name); pushCoins(to.name); r.json({ ok: true });
}));
app.post('/api/admin/users/:n/edit', auth, ok((q, r) => {
  const u = staffTarget(q, r, q.params.n); if (!u) return;
  const b = q.body || {}, a = String(b.action || ''), me = q.user, done = (detail = '') => { alog(me, q.params.n, a, detail); const f = db.prepare('select * from users where id=?').get(u.id); r.json(adminView(f)); };
  const str = (v, max) => String(v ?? '').trim().slice(0, max);
  if (a === 'rename') {
    const nn = str(b.newName, 16);
    if (isMain(u.name)) return bad(r, 'The main staff ID cannot be renamed');
    if (!/^[a-z._-][a-z0-9._-]{2,15}$/.test(nn)) return bad(r, 'ID must be 3–16 characters: small letters (a–z), numbers, dot, dash or underscore, no capitals or spaces, and it cannot start with a number.');
    if (isMain(nn) || ['admin', 'staff', 'mentor', 'headmentor', 'merchant', 'vip', 'support'].includes(nn.toLowerCase())) return bad(r, 'That ID is reserved.');
    if (db.prepare('select 1 from users where lower(name)=lower(?) and id!=?').get(nn, u.id)) return bad(r, 'That ID is already taken.', 409);
    const old = u.name;
    db.transaction(() => {
      db.prepare('update users set name=? where id=?').run(nn, u.id);
      for (const [t, c] of RENAME_COLS) db.prepare(`update ${t} set ${c}=? where ${c}=?`).run(nn, old);
      for (const { room } of db.prepare("select distinct room from msgs where room like 'dm:%'").all()) {
        const parts = room.slice(3).split(':'); if (!parts.includes(old)) continue;
        db.prepare('update msgs set room=? where room=?').run('dm:' + parts.map(x => x === old ? nn : x).sort().join(':'), room);
      }
    })();
    kickUser(old, 'auth'); alog(me, old, 'rename', `${old} → ${nn}`);
    return r.json(adminView(db.prepare('select * from users where id=?').get(u.id)));
  }
  if (a === 'country') { const c = str(b.country, 40); if (c && !COUNTRIES.includes(c)) return bad(r, 'Choose a country from the list'); db.prepare('update users set country=? where id=?').run(c, u.id); return done(c || 'cleared'); }
  if (a === 'level') {
    const L = Math.floor(+b.level); if (!(L >= 1 && L <= MAXLV)) return bad(r, `Level must be between 1 and ${MAXLV}`);
    db.prepare('update users set xp=? where id=?').run(CUM[L], u.id);
    wss.clients.forEach(w => w.user === u.name && send(w, { t: 'xp', xp: CUM[L] })); return done(`Level ${L} (${CUM[L]} XP)`);
  }
  if (a === 'mobile') { const m = str(b.mobile, 20).replace(/[\s-]/g, ''); if (m && !/^\+?[0-9]{6,15}$/.test(m)) return bad(r, 'Enter a valid mobile number (6–15 digits, optional +).'); db.prepare('update users set mobile=? where id=?').run(m, u.id); return done(m || 'cleared'); }
  if (a === 'secq_set') {
    const qn = str(b.question, 100), an = str(b.answer, 60).toLowerCase();
    if (qn.length < 3) return bad(r, 'Write the security question (at least 3 characters).'); if (!an) return bad(r, 'Write the answer.');
    db.prepare('update users set sec_q=?, sec_a=? where id=?').run(qn, bcrypt.hashSync(an, 10), u.id); return done('set');
  }
  if (a === 'secq_reset') { db.prepare("update users set sec_q='', sec_a='' where id=?").run(u.id); return done('reset'); }
  if (a === 'pin_set') { const pin = String(b.pin || ''); if (!/^[0-9]{4,6}$/.test(pin)) return bad(r, 'MPIN must be 4 to 6 digits.'); db.prepare('update users set mpin=? where id=?').run(bcrypt.hashSync(pin, 10), u.id); pinFails.delete(u.name); return done('set'); }
  if (a === 'pin_reset') { db.prepare("update users set mpin='' where id=?").run(u.id); pinFails.delete(u.name); return done('reset'); }
  if (a === 'email') {
    const em = str(b.email, 100).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return bad(r, 'Enter a valid email address.');
    if (db.prepare('select 1 from users where email=? and id!=?').get(em, u.id)) return bad(r, 'That email is already used by another account.', 409);
    db.prepare('update users set email=? where id=?').run(em, u.id); return done(em);
  }
  if (a === 'password') { const pw = String(b.password || ''); if (pw.length < 6 || pw.length > 100) return bad(r, 'Password must be at least 6 characters.'); db.prepare('update users set pass=?, tv=coalesce(tv,0)+1 where id=?').run(bcrypt.hashSync(pw, 10), u.id); try { kickOld(u.name); } catch {} return done('changed'); }
  if (a === 'role') {
    const role = String(b.role || ''); if (!ROLE_LIST.includes(role)) return bad(r, 'Invalid role');
    if (isMain(u.name)) return bad(r, 'The main staff role cannot be changed');
    if (role === 'staff' && !isMain(me)) return bad(r, 'Only the main staff account can create other staff', 403);
    if (['admin', 'staff'].includes(role) && roleOf(me) !== 'staff') return bad(r, 'Only staff can make admins', 403);
    setRole(u.name, role, me, 'Staff change'); online(); return done(`${u.role} → ${role}`);
  }
  if (a === 'coins') {
    const amt = Math.floor(+b.amount), mode = String(b.mode || '');
    if (isMain(u.name)) return bad(r, 'The main staff account already has unlimited coins.');
    if (!['add', 'remove', 'set'].includes(mode)) return bad(r, 'Invalid action'); if (!(amt >= 0) || amt > 1e12 || (mode !== 'set' && amt < 1)) return bad(r, 'Enter a valid amount');
    const before = u.coins;
    if (mode === 'add') db.prepare('update users set coins=coins+? where id=?').run(amt, u.id);
    else if (mode === 'remove') db.prepare('update users set coins=max(0,coins-?) where id=?').run(amt, u.id);
    else db.prepare('update users set coins=? where id=?').run(amt, u.id);
    const after = db.prepare('select coins from users where id=?').get(u.id).coins; addTx(u.name, 'other', `Staff adjustment (${mode})`, after - before);
    pushCoins(u.name); return done(`${mode} ${amt}: ${before} → ${after}`);
  }
  if (a === 'ban') {
    if (isMain(u.name) || u.name === me) return bad(r, 'This account cannot be banned');
    db.prepare('update users set banned=1, ban_reason=? where id=?').run(str(b.reason, 100), u.id); mhLog(me, u.name, 'ban', 'Admin panel (account ban)'); kickUser(u.name, 'banned'); online(); return done(str(b.reason, 100));
  }
  if (a === 'parent') {
    const pn = str(b.parent, 16); if (pn) { const pr = db.prepare('select role from users where name=?').get(pn); if (!pr || !(RANK[pr.role] >= 1) || pn === u.name) return bad(r, 'Parent must be an existing merchant, mentor or head mentor'); }
    db.prepare('update users set parent=? where id=?').run(pn, u.id); return done(pn || 'cleared');
  }
  if (a === 'tag') {
    const pn = str(b.by, 16); db.prepare('delete from tags where user=?').run(u.name);
    if (pn) { const pr = db.prepare('select role from users where name=?').get(pn); if (!pr || !(RANK[pr.role] >= 1) || pn === u.name) return bad(r, 'Tagger must be an existing merchant, mentor or head mentor'); db.prepare('insert into tags(user,parent,tagged_at,tx_id) values(?,?,?,0)').run(u.name, pn, Date.now()); }
    return done(pn || 'untagged');
  }
  if (a === 'unban') { db.prepare("update users set banned=0, ban_reason='' where id=?").run(u.id); return done(); }
  if (a === 'profile') {
    const g = ['Male', 'Female', 'Other', ''].includes(b.gender) ? b.gender : u.gender;
    db.prepare('update users set full_name=?, gender=?, bio=?, status_text=? where id=?').run(str(b.full_name, 40), g, str(b.bio, 200), str(b.status_text, 60), u.id); return done();
  }
  if (a === 'vip') { db.prepare('update users set vip=? where id=?').run(b.on ? 1 : 0, u.id); return done(b.on ? 'on' : 'off'); }
  if (a === 'verify') { db.prepare('update users set verified=? where id=?').run(b.on ? 1 : 0, u.id); return done(b.on ? 'on' : 'off'); }
  if (a === 'avatar_remove') {
    const old = u.avatar; db.prepare("update users set avatar='' where id=?").run(u.id);
    if (old) { db.prepare('delete from user_photos where user=? and url=?').run(u.name, old); dropFile(old); } return done();
  }
  bad(r, 'Unknown action');
}));

// ---------- Daily Lucky Draw: two draws a day (12:00 PM and 12:00 AM, Dhaka time) ----------
const DRAW_TZ = 6 * 3600e3, HALF = 12 * 3600e3;               // Asia/Dhaka = UTC+6 (no daily-saving shift)
// label, min, max, weight (weights favour the smaller slices so the economy is not flooded)
const PRIZES = [['500–550', 500, 550, 30], ['750–825', 750, 825, 22], ['1k–1.1k', 1000, 1100, 16], ['1250–1375', 1250, 1375, 11], ['1.5k–1.65k', 1500, 1650, 8], ['2k–2.2k', 2000, 2200, 5], ['3k–3.3k', 3000, 3300, 4], ['5k–5.5k', 5000, 5500, 2.5], ['10k–11k', 10000, 11000, 1], ['20k–22k', 20000, 22000, 0.5]]
  .map(([l, min, max, w]) => ({ l, min, max, w }));
try { db.exec('alter table users add column last_slot int default -1'); } catch {}
const drawSlot = (t = Date.now()) => Math.floor((t + DRAW_TZ) / HALF);          // id of the current 12-hour window
const drawNext = (t = Date.now()) => (drawSlot(t) + 1) * HALF - DRAW_TZ;          // UTC ms when the next window opens
const pickPrize = () => { const tot = PRIZES.reduce((a, p) => a + p.w, 0); let x = crypto.randomInt(0, 1e6) / 1e6 * tot; for (let i = 0; i < PRIZES.length; i++) { if (x < PRIZES[i].w) return i; x -= PRIZES[i].w; } return 0; };
const spinInfo = name => { const u = db.prepare('select spins,last_slot from users where name=?').get(name); return { prizes: PRIZES.map(p => p.l), spins: u.spins, free: u.last_slot !== drawSlot(), next: drawNext() }; };
app.get('/api/spin', auth, ok((q, r) => r.json(spinInfo(q.user))));
app.post('/api/spin', auth, ok((q, r) => {
  const u = db.prepare('select spins,last_slot from users where name=?').get(q.user), slot = drawSlot();
  if (u.last_slot !== slot) { if (!db.prepare('update users set last_slot=? where name=? and last_slot is not ?').run(slot, q.user, slot).changes) return bad(r, 'Already spun'); }
  else if (u.spins > 0) { if (!db.prepare('update users set spins=spins-1 where name=? and spins>0').run(q.user).changes) return bad(r, 'No spins left'); }
  else return bad(r, 'No draw available. The next draw opens at 12:00 ' + (new Date(drawNext() + DRAW_TZ).getUTCHours() === 0 ? 'AM' : 'PM') + ' (Dhaka time).');
  const i = pickPrize(), p = PRIZES[i], amount = crypto.randomInt(p.min, p.max + 1);
  db.prepare('update users set coins=coins+? where name=?').run(amount, q.user); addTx(q.user, 'other', `Daily Lucky Draw: ${p.l}`, amount);
  wss.clients.forEach(w => w.user === q.user && send(w, { t: 'coins', coins: coins(q.user) }));
  r.json({ index: i, prize: p.l, amount, coins: coins(q.user), ...spinInfo(q.user) });
}));

// ---------- Announcements (sent from the Admin Panel, shown to every user on app start) ----------
db.exec('create table if not exists announcements(id integer primary key, title text, body text, link text, btn text, by text, ts int, active int default 1)');
const annOut = a => a && { id: a.id, title: a.title, body: a.body, link: a.link || '', btn: a.btn || '', ts: a.ts };
const staffChk = (q, r) => isStaffQ(q) || (bad(r, 'Only staff can send announcements', 403), false);
app.get('/api/announcement', auth, ok((q, r) => r.json(annOut(db.prepare('select * from announcements where active=1 order by id desc limit 1').get()) || null)));
app.get('/api/admin/announcements', auth, ok((q, r) => { if (!staffChk(q, r)) return; r.json(db.prepare('select id,title,body,link,btn,by,ts,active from announcements order by id desc limit 30').all()); }));
app.post('/api/admin/announcements', auth, ok((q, r) => {
  if (!staffChk(q, r)) return;
  const title = String(q.body.title || '').trim().slice(0, 80), body = String(q.body.body || '').trim().slice(0, 1000), btn = String(q.body.btn || '').trim().slice(0, 20); let link = String(q.body.link || '').trim().slice(0, 300);
  if (!title || !body) return bad(r, 'Title and message are required');
  if (link && !/^(https?:\/\/|\/)/i.test(link)) return bad(r, 'Link must start with http:// or https://');
  const id = db.prepare('insert into announcements(title,body,link,btn,by,ts) values(?,?,?,?,?,?)').run(title, body, link, btn, q.user, Date.now()).lastInsertRowid;
  const a = annOut(db.prepare('select * from announcements where id=?').get(id));
  wss.clients.forEach(w => w.user && send(w, { t: 'announce', a }));
  r.json({ ok: true, id: Number(id) });
}));
app.delete('/api/admin/announcements/:id', auth, ok((q, r) => { if (!staffChk(q, r)) return; db.prepare('update announcements set active=0 where id=?').run(+q.params.id); r.json({ ok: true }); }));
// ---------- Room Edit (room admin / super moderator / staff): description, moderators, minimum level ----------
const canEditRoom = (room, u) => isSA(u) || ownerOf(room) === u || isSuper(room, u);
const roomEditState = room => { const r = db.prepare('select owner,descr,minlv from rooms where name=?').get(room) || {}; return { room, owner: r.owner || STAFF_USER, descr: r.descr || '', minlv: r.minlv || 0, mods: db.prepare('select user,super from room_mods where room=? order by user').all(room).map(x => ({ user: x.user, super: !!x.super })) }; };
const castRoomCfg = room => { const e = roomEditState(room); cast(room, { t: 'roomcfg', room, descr: e.descr, minlv: e.minlv, mods: e.mods.map(x => x.user), supers: e.mods.filter(x => x.super).map(x => x.user) }); castRoster(room); };
app.get('/api/rooms/:name/edit', auth, ok((q, r) => { const room = q.params.name; if (!roomOk(room) || /^dm:/.test(room)) return bad(r, 'No such room', 404); if (!canEditRoom(room, q.user)) return bad(r, 'Only the room admin can edit this room', 403); r.json(roomEditState(room)); }));
app.post('/api/rooms/:name/edit', auth, ok((q, r) => {
  const room = q.params.name; if (!roomOk(room) || /^dm:/.test(room)) return bad(r, 'No such room', 404);
  if (!canEditRoom(room, q.user)) return bad(r, 'Only the room admin can edit this room', 403);
  const b = q.body || {};
  if (b.descr !== undefined) db.prepare('update rooms set descr=? where name=?').run(String(b.descr).trim().slice(0, 200), room);
  if (b.minlv !== undefined) { const n = Math.max(0, Math.min(MAXLV, parseInt(b.minlv, 10) || 0)); db.prepare('update rooms set minlv=? where name=?').run(n, room); }
  if (b.addMod) {
    const u = db.prepare('select name from users where lower(name)=lower(?)').get(String(b.addMod).trim());
    if (!u) return bad(r, 'No user with that name');
    if (u.name === ownerOf(room) || u.name.toLowerCase() === STAFF_USER) return bad(r, 'That user already manages this room');
    db.prepare('insert or ignore into room_mods(room,user) values(?,?)').run(room, u.name);
  }
  if (b.removeMod) { const u = String(b.removeMod); if (!isSA(q.user) && ownerOf(room) !== q.user && isSuper(room, u)) return bad(r, 'Only the room admin can remove a super moderator'); db.prepare('delete from room_mods where room=? and user=?').run(room, u); }
  castRoomCfg(room); r.json(roomEditState(room));
}));
// ---------- Daily activity XP (rolling 24 hours) ----------
db.exec('create table if not exists xp_log(user text, kind text, ref text, xp int, ts int); create index if not exists xp_log_u on xp_log(user,kind,ts)');
const ACT = { post: { xp: 100, max: 5 }, follow: { xp: 100, max: 5 }, comment: { xp: 50, max: 5 }, share: { xp: 50, max: 5 }, react: { xp: 50, max: 5 }, game: { xp: 5, max: 100 }, online: { xp: 5, max: 24 } };
function grantAct(user, kind, ref = '') {
  const c = ACT[kind]; if (!c || !user || user.endsWith(' Bot')) return 0;
  const since = Date.now() - 24 * 3600e3, ref0 = String(ref);
  if (db.prepare('select count(*) n from xp_log where user=? and kind=? and ts>?').get(user, kind, since).n >= c.max) return 0;
  if (ref0 && kind !== 'game' && kind !== 'online' && db.prepare('select 1 from xp_log where user=? and kind=? and ref=? and ts>?').get(user, kind, ref0, since)) return 0;   // each post / person counts once per day
  db.prepare('insert into xp_log values(?,?,?,?,?)').run(user, kind, ref0, c.xp, Date.now());
  addXp(user, c.xp);
  wss.clients.forEach(w => { if (w.user === user) { send(w, { t: 'xp', xp: xpOf(user) }); send(w, { t: 'actxp', kind, xp: c.xp }); } });
  return c.xp;
}
const onlineAcc = new Map();      // 5 XP for every full hour spent online (up to 24 per day)
setInterval(() => {
  try {
    const seen = new Set(); wss.clients.forEach(w => { if (w.user && w.readyState === 1) seen.add(w.user); });
    for (const u of seen) {
      if (db.prepare('select presence from users where name=?').get(u)?.presence === 'offline') continue;
      const a = (onlineAcc.get(u) || 0) + 60e3;
      lbAdd('active', u, 1);
      if (a >= 3600e3) { onlineAcc.set(u, a - 3600e3); grantAct(u, 'online', String(Date.now())); } else onlineAcc.set(u, a);
    }
  } catch (e) { console.error(e); }
}, 60e3).unref();

// ---------- Security: MPIN and security question (set from Settings) ----------
const SEC_QS = ["What was the name of your first pet?", "In which city or village were you born?", "What was the name of your first school?", "What is your mother's first name?", "What is your favourite food?", "What was your childhood nickname?", "Who was your favourite teacher?", "What is the name of your best childhood friend?"];
app.post('/api/security/2fa/setup', auth, ok((q, r) => {
  const u = db.prepare('select totp_on from users where name=?').get(q.user);
  if (u.totp_on) return bad(r, 'Two-step verification is already on.');
  const secret = b32enc(crypto.randomBytes(20));
  db.prepare('update users set totp_secret=? where name=?').run(secret, q.user);
  r.json({ secret, uri: `otpauth://totp/Migv33:${encodeURIComponent(q.user)}?secret=${secret}&issuer=Migv33` });
}));
app.post('/api/security/2fa/enable', auth, ok((q, r) => {
  const u = db.prepare('select totp_secret,totp_on from users where name=?').get(q.user);
  if (u.totp_on) return bad(r, 'Two-step verification is already on.');
  if (!u.totp_secret) return bad(r, 'Start the setup first.');
  if (!totpCheck(u.totp_secret, String(q.body?.code || '').replace(/\s/g, ''))) return bad(r, 'That code is not right. Check your authenticator app and try again.', 403);
  db.prepare('update users set totp_on=1 where name=?').run(q.user); r.json({ ok: true });
}));
app.post('/api/security/2fa/disable', auth, ok((q, r) => {
  const u = db.prepare('select pass,totp_secret,totp_on from users where name=?').get(q.user);
  if (!u.totp_on) return r.json({ ok: true });
  if (!bcrypt.compareSync(String(q.body?.pass || ''), u.pass)) return bad(r, 'Wrong password.', 403);
  if (!totpCheck(u.totp_secret, String(q.body?.code || '').replace(/\s/g, ''))) return bad(r, 'Wrong authentication code.', 403);
  db.prepare("update users set totp_on=0, totp_secret='' where name=?").run(q.user); r.json({ ok: true });
}));
app.put('/api/call-privacy', auth, ok((q, r) => {
  const w = String(q.body?.who || '');
  if (!['everyone', 'friends', 'nobody'].includes(w)) return bad(r, 'Choose everyone, friends or nobody.');
  db.prepare('update users set call_priv=? where name=?').run(w, q.user); r.json({ ok: true, who: w });
}));
app.post('/api/security/pin', auth, ok((q, r) => {
  const pin = String(q.body?.pin || ''), old = String(q.body?.old || '');
  if (!/^[0-9]{4,6}$/.test(pin)) return bad(r, 'MPIN must be 4 to 6 digits.');
  if (db.prepare('select mpin from users where name=?').get(q.user)?.mpin) { const pc = checkPin(q.user, old); if (pc === 'locked') return bad(r, 'Too many wrong MPIN attempts. Try again in 10 minutes.', 429); if (!pc) return bad(r, 'Your current MPIN is wrong.', 403); }
  db.prepare('update users set mpin=? where name=?').run(bcrypt.hashSync(pin, 10), q.user); pinFails.delete(q.user); r.json({ ok: true });
}));
app.post('/api/security/question', auth, ok((q, r) => {
  const question = String(q.body?.question || ''), an = String(q.body?.answer || '').trim().toLowerCase().slice(0, 60);
  if (!SEC_QS.includes(question)) return bad(r, 'Pick one of the questions.');
  if (an.length < 2) return bad(r, 'Write your answer (at least 2 characters).');
  const row = db.prepare('select sec_q,pass from users where name=?').get(q.user);
  if (row.sec_q && !bcrypt.compareSync(String(q.body?.pass || ''), row.pass)) return bad(r, 'Enter your password to change the security question.', 403);
  db.prepare('update users set sec_q=?, sec_a=? where name=?').run(question, bcrypt.hashSync(an, 10), q.user); r.json({ ok: true });
}));
const BUILD = 'b8-security-xp';
app.get('/api/version', (q, r) => r.json({ build: BUILD, security: true }));
app.get('/api/leaderboard', auth, ok((q, r) => r.json(db.prepare('select name,xp,coins,role from users order by xp desc limit 20').all().map(u => ({ ...u, level: level(u.xp) })))));

// ---------- uploads: profile photos, chat images, voice notes ----------
try { db.exec("alter table users add column avatar text default ''"); } catch {}
for (const a of ["alter table users add column joined int default 0", "alter table users add column avatar_art text default ''", "alter table users add column avatar_mode text default 'photo'", "alter table users add column cover text default ''"]) { try { db.exec(a); } catch {} }
db.exec('create table if not exists user_photos(id integer primary key, user text, url text, ts int); create index if not exists up_user on user_photos(user)');
try { db.exec("update users set joined = coalesce((select min(ts) from msgs where msgs.user=users.name), " + Date.now() + ") where joined = 0 or joined is null"); } catch {}
for (const x of db.prepare("select name, avatar from users where avatar != ''").all()) { if (!db.prepare('select 1 from user_photos where user=? and url=?').get(x.name, x.avatar)) db.prepare('insert into user_photos(user,url,ts) values(?,?,?)').run(x.name, x.avatar, Date.now()); }
const sniff = b => {
  if (b.length < 12) return null;
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return ['image', 'jpg'];
  if (b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return ['image', 'png'];
  if (b.slice(0, 3).toString() === 'GIF') return ['image', 'gif'];
  if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return ['image', 'webp'];
  if (b.slice(0, 4).equals(Buffer.from([0x1A, 0x45, 0xDF, 0xA3]))) return ['voice', 'webm'];
  if (b.slice(0, 4).toString() === 'OggS') return ['voice', 'ogg'];
  if (b.slice(4, 8).toString() === 'ftyp') return ['voice', 'm4a'];
  if (b.slice(0, 3).toString() === 'ID3' || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0)) return ['voice', 'mp3'];
  if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WAVE') return ['voice', 'wav'];
  return null;
};
const upHits = new Map();
const MEDIA_URL = /^\/uploads\/[a-f0-9]{32}\.(jpg|png|gif|webp|webm|ogg|m4a|mp3|wav)$/;
app.post('/api/upload', auth, express.raw({ type: () => true, limit: '6mb' }), (q, r) => {
  if (String(q.query.kind || '') === 'mail') return mailUpload(q, r);
  const now = Date.now(), h = (upHits.get(q.user) || []).filter(t => now - t < 600e3);
  if (h.length >= 4 && roleOf(q.user) !== 'staff') return bad(r, 'Upload limit reached: 4 uploads per 10 minutes. Please wait a little.', 429);
  upHits.set(q.user, [...h, now]);
  const kind = String(q.query.kind || '');
  const b = q.body;
  if (!Buffer.isBuffer(b) || !b.length) return bad(r, 'No file received.');
  const t = sniff(b);
  if (!t) return bad(r, 'Unsupported file type.');
  if (kind === 'voice' ? t[0] !== 'voice' : t[0] !== 'image') return bad(r, 'Wrong file type for this upload.');
  if (b.length > (kind === 'voice' ? 3e6 : 5e6)) return bad(r, 'File is too large.', 413);
  const name = crypto.randomBytes(16).toString('hex') + '.' + t[1];
  fs.writeFileSync('uploads/' + name, b);
  const url = '/uploads/' + name;
  if (kind === 'avatar') {
    db.prepare('insert into user_photos(user,url,ts) values(?,?,?)').run(q.user, url, now);
    db.prepare("update users set avatar=?, avatar_mode='photo' where name=?").run(url, q.user);
    const extra = db.prepare('select id,url from user_photos where user=? order by id desc limit -1 offset 12').all(q.user);
    for (const x of extra) { db.prepare('delete from user_photos where id=?').run(x.id); dropFile(x.url); }
  } else if (kind === 'cover') {
    const old = db.prepare('select cover from users where name=?').get(q.user)?.cover;
    db.prepare('update users set cover=? where name=?').run(url, q.user);
    if (old && MEDIA_URL.test(old) && !db.prepare('select 1 from user_photos where url=?').get(old)) fs.unlink('.' + old, () => {});
  } else if (kind === 'avatar_art') {
    const old = db.prepare('select avatar_art from users where name=?').get(q.user)?.avatar_art;
    db.prepare("update users set avatar_art=?, avatar_mode='avatar' where name=?").run(url, q.user);
    if (old && MEDIA_URL.test(old)) fs.unlink('.' + old, () => {});
  }
  r.json({ url });
});

// ---------- Reels (short vertical videos) ----------
db.exec(`create table if not exists reels(id integer primary key, user text, url text, poster text, caption text, dur int, ts int, views int default 0);
create index if not exists reels_ts on reels(ts);create index if not exists reels_user on reels(user);
create table if not exists reel_likes(reel int, user text, ts int, primary key(reel,user));
create table if not exists reel_views(reel int, user text, primary key(reel,user));
create table if not exists reel_comments(id integer primary key, reel int, user text, text text, ts int);
create index if not exists reel_comments_r on reel_comments(reel);
create table if not exists reel_files(url text primary key, user text, ts int)`);
try { fs.mkdirSync('uploads/reels', { recursive: true }); } catch {}
const REEL_VID = /^\/uploads\/reels\/[a-f0-9]{32}\.(mp4|webm)$/, REEL_POS = /^\/uploads\/reels\/[a-f0-9]{32}\.jpg$/;
const reelHits = new Map(), reelCom = new Map();
const sniffVideo = b => {
  if (!Buffer.isBuffer(b) || b.length < 12) return null;
  if (b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3) return 'webm';
  if (b.slice(4, 8).toString() === 'ftyp' && !/^M4[ABP] /.test(b.slice(8, 12).toString())) return 'mp4';
  return null;
};
function reelDrop(id) {
  const x = db.prepare('select url,poster from reels where id=?').get(id);
  if (!x) return;
  db.prepare('delete from reel_likes where reel=?').run(id); db.prepare('delete from reel_views where reel=?').run(id);
  db.prepare('delete from reel_comments where reel=?').run(id); db.prepare('delete from reels where id=?').run(id);
  for (const p of db.prepare('select id from posts where reel=?').all(id)) { for (const t of ['reacts', 'comments', 'post_shares', 'post_hidden']) db.prepare(`delete from ${t} where post=?`).run(p.id); db.prepare('delete from posts where id=?').run(p.id); }
  for (const u of [x.url, x.poster]) if (u && (REEL_VID.test(u) || REEL_POS.test(u))) { db.prepare('delete from reel_files where url=?').run(u); fs.unlink('.' + u, () => {}); }
}
app.post('/api/reels/media', auth, express.raw({ type: () => true, limit: '40mb' }), (q, r) => {
  const kind = String(q.query.kind || ''), b = q.body, now = Date.now();
  if (!Buffer.isBuffer(b) || !b.length) return bad(r, 'No file received.');
  if (kind === 'video') {
    const h = (reelHits.get(q.user) || []).filter(t => now - t < 3600e3);
    if (h.length >= 6 && roleOf(q.user) !== 'staff') return bad(r, 'Upload limit reached: 6 videos per hour. Please wait a little.', 429);
    const ext = sniffVideo(b);
    if (!ext) return bad(r, 'Please choose an MP4 or WebM video.');
    if (b.length > 40e6) return bad(r, 'Video is too large (40 MB max).', 413);
    reelHits.set(q.user, [...h, now]);
    const url = '/uploads/reels/' + crypto.randomBytes(16).toString('hex') + '.' + ext;
    fs.writeFileSync('.' + url, b); db.prepare('insert into reel_files(url,user,ts) values(?,?,?)').run(url, q.user, now);
    return r.json({ url });
  }
  if (kind === 'poster') {
    if (!(b.length > 12 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF)) return bad(r, 'Poster must be a JPEG image.');
    if (b.length > 800e3) return bad(r, 'Poster is too large.', 413);
    const url = '/uploads/reels/' + crypto.randomBytes(16).toString('hex') + '.jpg';
    fs.writeFileSync('.' + url, b); db.prepare('insert into reel_files(url,user,ts) values(?,?,?)').run(url, q.user, now);
    return r.json({ url });
  }
  bad(r, 'Unknown upload kind.');
});
app.post('/api/reels', auth, ok((q, r) => {
  const url = String(q.body?.url || ''), poster = String(q.body?.poster || ''), caption = String(q.body?.caption || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const dur = Math.max(1, Math.round(Number(q.body?.dur) || 0));
  if (dur > 16) return bad(r, 'Reels can be up to 15 seconds.');
  if (!REEL_VID.test(url)) return bad(r, 'Invalid video.');
  const f = db.prepare('select user from reel_files where url=?').get(url);
  if (!f || f.user !== q.user) return bad(r, 'Upload the video first.');
  if (db.prepare('select 1 from reels where url=?').get(url)) return bad(r, 'This video is already posted.');
  let pos = '';
  if (poster) { const pf = REEL_POS.test(poster) && db.prepare('select user from reel_files where url=?').get(poster); if (pf && pf.user === q.user) pos = poster; }
  if (db.prepare('select count(*) c from reels where user=? and ts>?').get(q.user, Date.now() - 864e5).c >= 15) return bad(r, 'You can post up to 15 reels a day.', 429);
  const id = db.prepare('insert into reels(user,url,poster,caption,dur,ts) values(?,?,?,?,?,?)').run(q.user, url, pos, caption, dur, Date.now()).lastInsertRowid;
  addXp(q.user, 3); r.json({ id: Number(id) });
}));
app.get('/api/reels', auth, ok((q, r) => {
  const lim = Math.max(1, Math.min(20, parseInt(q.query.limit, 10) || 8)), before = parseInt(q.query.before, 10) || 0, one = parseInt(q.query.id, 10) || 0, who = String(q.query.user || '').slice(0, 40);
  const rows = db.prepare(`select r.id,r.user,r.url,r.poster,r.caption,r.dur,r.ts,r.views,
      (select count(*) from reel_likes where reel=r.id) likes, (select count(*) from reel_comments where reel=r.id) comments,
      exists(select 1 from reel_likes where reel=r.id and user=@me) liked
    from reels r where (@before=0 or r.id<@before) and (@one=0 or r.id=@one) and (@who='' or r.user=@who)
      and r.user not in (select case when a=@me then b else a end from blocks where a=@me or b=@me)
    order by r.id desc limit @lim`).all({ me: q.user, before, one, who, lim });
  r.json(rows.map(x => ({ ...x, liked: !!x.liked, role: roleOf(x.user), mine: x.user === q.user, fs: x.user === q.user ? 'me' : fstate(q.user, x.user) })));
}));
app.post('/api/reels/:id/view', auth, ok((q, r) => {
  const id = parseInt(q.params.id, 10), x = db.prepare('select user from reels where id=?').get(id);
  if (x && x.user !== q.user && db.prepare('insert or ignore into reel_views(reel,user) values(?,?)').run(id, q.user).changes) db.prepare('update reels set views=views+1 where id=?').run(id);
  r.json({ ok: true });
}));
app.post('/api/reels/:id/like', auth, ok((q, r) => {
  const id = parseInt(q.params.id, 10), x = db.prepare('select user from reels where id=?').get(id);
  if (!x) return bad(r, 'Reel not found', 404);
  let liked;
  if (db.prepare('select 1 from reel_likes where reel=? and user=?').get(id, q.user)) { db.prepare('delete from reel_likes where reel=? and user=?').run(id, q.user); liked = false; }
  else { db.prepare('insert into reel_likes(reel,user,ts) values(?,?,?)').run(id, q.user, Date.now()); liked = true; if (x.user !== q.user) notify(x.user, 'social', `${q.user} liked your reel`, 'reel:' + id); }
  r.json({ liked, likes: db.prepare('select count(*) c from reel_likes where reel=?').get(id).c });
}));
app.get('/api/reels/:id/comments', auth, ok((q, r) => {
  const id = parseInt(q.params.id, 10);
  r.json(db.prepare('select id,user,text,ts from reel_comments where reel=? order by id desc limit 100').all(id).reverse().map(c => ({ ...c, role: roleOf(c.user) })));
}));
app.post('/api/reels/:id/comments', auth, ok((q, r) => {
  const id = parseInt(q.params.id, 10), x = db.prepare('select user from reels where id=?').get(id), text = String(q.body?.text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!x) return bad(r, 'Reel not found', 404);
  if (!text) return bad(r, 'Write a comment first');
  if (isBlocked(q.user, x.user)) return bad(r, 'You cannot comment here.', 403);
  if (Date.now() - (reelCom.get(q.user) || 0) < 2000) return bad(r, 'Please slow down a little.', 429);
  reelCom.set(q.user, Date.now());
  db.prepare('insert into reel_comments(reel,user,text,ts) values(?,?,?,?)').run(id, q.user, text, Date.now());
  if (x.user !== q.user) notify(x.user, 'social', `${q.user} commented on your reel`, 'reel:' + id);
  r.json({ ok: true, comments: db.prepare('select count(*) c from reel_comments where reel=?').get(id).c });
}));
app.delete('/api/reels/:id/comments/:cid', auth, ok((q, r) => {
  const id = parseInt(q.params.id, 10), c = db.prepare('select user from reel_comments where id=? and reel=?').get(parseInt(q.params.cid, 10), id), x = db.prepare('select user from reels where id=?').get(id);
  if (!c) return bad(r, 'Comment not found', 404);
  if (c.user !== q.user && !(x && x.user === q.user) && !isMod(q.user)) return bad(r, 'You cannot delete this comment', 403);
  db.prepare('delete from reel_comments where id=?').run(parseInt(q.params.cid, 10)); r.json({ ok: true });
}));
app.delete('/api/reels/:id', auth, ok((q, r) => {
  const id = parseInt(q.params.id, 10), x = db.prepare('select user from reels where id=?').get(id);
  if (!x) return bad(r, 'Reel not found', 404);
  if (x.user !== q.user && !isMod(q.user)) return bad(r, 'You cannot delete this reel', 403);
  reelDrop(id); r.json({ ok: true });
}));

// ---------- Mail (user to user, with JPG / PNG / PDF attachments) ----------
db.exec(`create table if not exists mails(id integer primary key, from_user text, to_user text, subject text, body text, ts int, read int default 0, del_from int default 0, del_to int default 0);
create index if not exists mails_to on mails(to_user, ts);create index if not exists mails_from on mails(from_user, ts);
create table if not exists mail_files(url text primary key, user text, name text, size int, mail int default 0, ts int)`);
const MAIL_URL = /^\/uploads\/[a-f0-9]{32}\.(jpg|png|pdf)$/;
const mailHits = new Map(), mailUp = new Map();
const mailType = b => b.length < 12 ? null : (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) ? 'jpg' : b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])) ? 'png' : b.slice(0, 5).toString() === '%PDF-' ? 'pdf' : null;
function mailUpload(q, r) {
  const now = Date.now(), h = (mailUp.get(q.user) || []).filter(t => now - t < 600e3);
  if (h.length >= 12) return bad(r, 'Too many attachments. Please wait a few minutes.', 429);
  const b = q.body;
  if (!Buffer.isBuffer(b) || !b.length) return bad(r, 'No file received.');
  const t = mailType(b);
  if (!t) return bad(r, 'Only JPG, PNG and PDF files can be attached.');
  if (b.length > 5e6) return bad(r, 'File is too large (max 5 MB).', 413);
  mailUp.set(q.user, [...h, now]);
  const url = '/uploads/' + crypto.randomBytes(16).toString('hex') + '.' + t;
  const name = (String(q.query.name || 'file').replace(/[^\w .()\-]/g, '_').slice(0, 60) || 'file').replace(/\.(jpe?g|png|pdf)$/i, '') + '.' + t;
  fs.writeFileSync('.' + url, b);
  db.prepare('insert into mail_files(url,user,name,size,ts) values(?,?,?,?,?)').run(url, q.user, name, b.length, now);
  r.json({ url, name, size: b.length, type: t });
}
const mailUnread = n => db.prepare('select count(*) c from mails where to_user=? and read=0 and del_to=0').get(n).c;
const mailAtts = id => db.prepare('select url,name,size from mail_files where mail=?').all(id).map(a => ({ ...a, type: a.url.split('.').pop() }));
app.get('/api/mail/unread', auth, ok((q, r) => r.json({ n: mailUnread(q.user) })));
app.get('/api/mail', auth, ok((q, r) => {
  const box = ['inbox', 'unread', 'sent'].includes(q.query.box) ? q.query.box : 'inbox';
  const rows = box === 'sent'
    ? db.prepare('select id,from_user,to_user,subject,substr(body,1,120) pv,ts,read from mails where from_user=? and del_from=0 order by id desc limit 100').all(q.user)
    : db.prepare(`select id,from_user,to_user,subject,substr(body,1,120) pv,ts,read from mails where to_user=? and del_to=0 ${box === 'unread' ? 'and read=0' : ''} order by id desc limit 100`).all(q.user);
  r.json({ box, unread: mailUnread(q.user), items: rows.map(m => ({ ...m, att: db.prepare('select count(*) c from mail_files where mail=?').get(m.id).c })) });
}));
app.post('/api/mail/read-all', auth, ok((q, r) => { db.prepare('update mails set read=1 where to_user=? and read=0').run(q.user); r.json({ ok: true, unread: 0 }); }));
app.get('/api/mail/:id', auth, ok((q, r) => {
  const m = db.prepare('select * from mails where id=?').get(+q.params.id);
  if (!m || !((m.to_user === q.user && !m.del_to) || (m.from_user === q.user && !m.del_from))) return bad(r, 'Mail not found', 404);
  if (m.to_user === q.user && !m.read) { db.prepare('update mails set read=1 where id=?').run(m.id); m.read = 1; }
  r.json({ ...m, atts: mailAtts(m.id), unread: mailUnread(q.user) });
}));
app.post('/api/mail', auth, ok((q, r) => {
  const b = q.body || {}, to = String(b.to || '').trim().replace(/^@/, '');
  const dest = db.prepare('select name,banned from users where lower(name)=lower(?)').get(to);
  if (!dest || dest.banned) return bad(r, 'No user with that name.');
  if (dest.name === q.user) return bad(r, "You can't send mail to yourself.");
  if (isBlocked(q.user, dest.name)) return bad(r, "You can't send mail to this user.", 403);
  const subject = String(b.subject || '').trim().slice(0, 100) || '(no subject)', body = String(b.body || '').trim().slice(0, 5000);
  const urls = [...new Set(Array.isArray(b.atts) ? b.atts.map(String) : [])].slice(0, 3);
  if (!body && !urls.length) return bad(r, 'Write a message or attach a file.');
  for (const u of urls) if (!MAIL_URL.test(u) || !db.prepare('select 1 from mail_files where url=? and user=? and mail=0').get(u, q.user)) return bad(r, 'An attachment is no longer available. Please attach it again.');
  const now = Date.now(), h = (mailHits.get(q.user) || []).filter(t => now - t < 3600e3);
  if (h.length >= 30 && roleOf(q.user) !== 'staff') return bad(r, 'Mail limit reached: 30 per hour. Please wait a little.', 429);
  mailHits.set(q.user, [...h, now]);
  const id = db.prepare('insert into mails(from_user,to_user,subject,body,ts) values(?,?,?,?,?)').run(q.user, dest.name, subject, body, now).lastInsertRowid;
  for (const u of urls) db.prepare('update mail_files set mail=? where url=?').run(id, u);
  wss.clients.forEach(w => w.user === dest.name && send(w, { t: 'mail', id, from: q.user, subject, n: mailUnread(dest.name) }));
  r.json({ ok: true, id });
}));
app.delete('/api/mail/:id', auth, ok((q, r) => {
  const m = db.prepare('select * from mails where id=?').get(+q.params.id);
  if (!m) return r.json({ ok: true });
  if (m.to_user === q.user) db.prepare('update mails set del_to=1 where id=?').run(m.id);
  else if (m.from_user === q.user) db.prepare('update mails set del_from=1 where id=?').run(m.id);
  else return bad(r, 'Mail not found', 404);
  const x = db.prepare('select * from mails where id=?').get(m.id);
  if (x.del_to && x.del_from) { for (const f of db.prepare('select url from mail_files where mail=?').all(m.id)) fs.unlink('.' + f.url, () => {}); db.prepare('delete from mail_files where mail=?').run(m.id); db.prepare('delete from mails where id=?').run(m.id); }
  r.json({ ok: true, unread: mailUnread(q.user) });
}));
// uploaded but never sent attachments are cleaned up after a day
setInterval(() => { try { for (const f of db.prepare('select url from mail_files where mail=0 and ts<?').all(Date.now() - 864e5)) { fs.unlink('.' + f.url, () => {}); db.prepare('delete from mail_files where url=?').run(f.url); } } catch {} }, 3600e3).unref();
// ---- support@migv33.com mailbox (Admin Panel) ----
db.exec(`create table if not exists support_mail(id integer primary key autoincrement, dir text, mid text, from_addr text, to_addr text, subject text, body text, ts int, read int default 0)`);
db.exec(`create unique index if not exists support_mid on support_mail(mid) where mid is not null`);
const SUP = {
  user: process.env.SUPPORT_USER || 'support@migv33.com',
  pass: process.env.SUPPORT_PASS || (process.env.SMTP_USER === (process.env.SUPPORT_USER || 'support@migv33.com') ? process.env.SMTP_PASS : ''),
  smtp: process.env.SUPPORT_SMTP_HOST || 'smtp.hostinger.com', smtpPort: +(process.env.SUPPORT_SMTP_PORT || 465),
  imap: process.env.SUPPORT_IMAP_HOST || 'imap.hostinger.com', imapPort: +(process.env.SUPPORT_IMAP_PORT || 993),
};
const supMailer = SUP.pass ? nodemailer.createTransport({ host: SUP.smtp, port: SUP.smtpPort, secure: SUP.smtpPort === 465, auth: { user: SUP.user, pass: SUP.pass } }) : null;
let ImapFlow = null, simpleParser = null;
try { ({ ImapFlow } = await import('imapflow')); ({ simpleParser } = await import('mailparser')); } catch { /* run: npm install */ }
const supState = { last: 0, err: '', busy: false };
const htmlText = h => String(h || '').replace(/<(style|script)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>|<\/p>|<\/div>|<\/tr>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\n{3,}/g, '\n\n').trim();
async function supSync() {
  if (!ImapFlow || !SUP.pass || supState.busy) return;
  supState.busy = true;
  const c = new ImapFlow({ host: SUP.imap, port: SUP.imapPort, secure: true, auth: { user: SUP.user, pass: SUP.pass }, logger: false });
  c.on('error', () => {});
  try {
    await c.connect();
    const lock = await c.getMailboxLock('INBOX');
    try {
      const total = c.mailbox.exists;
      if (total) {
        const from = Math.max(1, total - 49);
        for await (const m of c.fetch(`${from}:*`, { source: true, uid: true })) {
          try {
            const p = await simpleParser(m.source);
            const mid = p.messageId || `uid-${m.uid}`;
            if (db.prepare('select 1 from support_mail where mid=?').get(mid)) continue;
            const body = (p.text || htmlText(p.html) || '').slice(0, 20000);
            const att = (p.attachments || []).map(a => a.filename || 'file').join(', ');
            db.prepare('insert into support_mail(dir,mid,from_addr,to_addr,subject,body,ts) values(?,?,?,?,?,?,?)')
              .run('in', mid, (p.from?.text || '').slice(0, 200), SUP.user, (p.subject || '(no subject)').slice(0, 300), body + (att ? `\n\n[Attachments not shown here: ${att}]` : ''), +new Date(p.date || Date.now()));
          } catch (e) { console.log('[support] parse failed', e.message); }
        }
      }
    } finally { lock.release(); }
    await c.logout();
    supState.err = '';
  } catch (e) {
    supState.err = e.authenticationFailed ? 'Mailbox login failed: SUPPORT_PASS in /opt/migv33/.env is wrong or outdated (use the mailbox\'s current password, then restart the service).'
      : [e.responseText || e.message || 'IMAP error', e.code, e.serverResponseCode].filter(Boolean).join(' · ');
    console.log('[support] sync failed:', supState.err, e.response || '');
    try { c.close(); } catch {}
  }
  supState.last = Date.now(); supState.busy = false;
}
setInterval(() => supSync().catch(() => {}), 120000);
setTimeout(() => supSync().catch(() => {}), 8000);
const supUnread = () => db.prepare("select count(*) n from support_mail where dir='in' and read=0").get().n;
app.get('/api/admin/support', auth, ok((q, r) => {
  if (!staffChk(q, r)) return;
  const box = q.query.box === 'out' ? 'out' : 'in';
  r.json({ box, unread: supUnread(), address: SUP.user, canSend: !!supMailer, canReceive: !!(ImapFlow && SUP.pass), err: supState.err, last: supState.last,
    list: db.prepare('select id,from_addr,to_addr,subject,substr(body,1,120) snip,ts,read from support_mail where dir=? order by ts desc limit 200').all(box) });
}));
app.post('/api/admin/support/sync', auth, ok(async (q, r) => {
  if (!staffChk(q, r)) return;
  if (!SUP.pass) return bad(r, 'Support mailbox password is not set on the server (SUPPORT_PASS)');
  if (!ImapFlow) return bad(r, 'Run "npm install" on the server (imapflow and mailparser are needed to receive mail)');
  await supSync();
  r.json({ ok: true, unread: supUnread(), err: supState.err });
}));
app.get('/api/admin/support/:id', auth, ok((q, r) => {
  if (!staffChk(q, r)) return;
  const m = db.prepare('select * from support_mail where id=?').get(+q.params.id);
  if (!m) return bad(r, 'Not found', 404);
  if (!m.read) db.prepare('update support_mail set read=1 where id=?').run(m.id);
  r.json(m);
}));
app.post('/api/admin/support/send', auth, ok(async (q, r) => {
  if (!staffChk(q, r)) return;
  if (!supMailer) return bad(r, 'Support mailbox password is not set on the server (SUPPORT_PASS)');
  const to = String(q.body.to || '').trim(), subject = String(q.body.subject || '').trim().slice(0, 300), text = String(q.body.body || '').slice(0, 20000);
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to)) return bad(r, 'Enter one valid email address');
  if (!subject) return bad(r, 'Write a subject');
  if (!text.trim()) return bad(r, 'Write a message');
  try { await supMailer.sendMail({ from: `"Migv33 Support" <${SUP.user}>`, to, subject, text }); }
  catch (e) { return bad(r, 'Could not send: ' + (e.message || 'SMTP error'), 502); }
  db.prepare('insert into support_mail(dir,from_addr,to_addr,subject,body,ts,read) values(?,?,?,?,?,?,1)').run('out', SUP.user, to, subject, text, Date.now());
  r.json({ ok: true });
}));
app.delete('/api/admin/support/:id', auth, ok((q, r) => {
  if (!staffChk(q, r)) return;
  db.prepare('delete from support_mail where id=?').run(+q.params.id); r.json({ ok: true });
}));
// ---- custom emoticons (Admin Panel -> Manage emoticons) ----
db.exec('create table if not exists custom_emo(name text primary key, code text, icon text, active int default 1, ts int)');
const EMO_BUILTIN = ['like'];
// first start: load the emoticon pictures that came with the project (emoticons.json) into the manager, once
db.exec('create table if not exists emo_seeded(k text primary key)');
try {
  if (fs.existsSync('emoticons.json')) {
    const all = JSON.parse(fs.readFileSync('emoticons.json', 'utf8'));
    for (const batch of [...new Set(all.map(e => e.batch || 1))].sort()) {
      const key = 'v' + batch;
      if (db.prepare('select 1 from emo_seeded where k=?').get(key)) continue;
      for (const e of all.filter(x => (x.batch || 1) === batch)) {
        if (db.prepare('select 1 from custom_emo where name=?').get(e.name)) continue;
        const buf = Buffer.from(e.png || e.gif, 'base64'), nm = crypto.randomBytes(16).toString('hex') + (e.png ? '.png' : '.gif');
        fs.mkdirSync('uploads', { recursive: true }); fs.writeFileSync('uploads/' + nm, buf);
        db.prepare('insert into custom_emo(name,code,icon,active,ts) values(?,?,?,1,?)').run(e.name, e.code && !db.prepare('select 1 from custom_emo where code=?').get(e.code) ? e.code : null, '/uploads/' + nm, Date.now());
      }
      db.prepare('insert into emo_seeded(k) values(?)').run(key);
    }
  }
  // one-time upgrade: swap the original 16px pictures for the sharp 96px versions (only if the picture was never replaced by staff)
  if (fs.existsSync('emoticons.json') && !db.prepare("select 1 from emo_seeded where k='hd1'").get()) {
    for (const e of JSON.parse(fs.readFileSync('emoticons.json', 'utf8'))) {
      if (!e.png) continue;
      const row = db.prepare('select icon from custom_emo where name=?').get(e.name);
      if (!row || !/^\/uploads\/[a-f0-9]{32}\.gif$/.test(row.icon || '')) continue;
      try {
        if (!fs.readFileSync('.' + row.icon).equals(Buffer.from(e.gif, 'base64'))) continue;
        const nm = crypto.randomBytes(16).toString('hex') + '.png';
        fs.writeFileSync('uploads/' + nm, Buffer.from(e.png, 'base64'));
        db.prepare('update custom_emo set icon=? where name=?').run('/uploads/' + nm, e.name);
        try { fs.unlinkSync('.' + row.icon); } catch {}
      } catch {}
    }
    db.prepare("insert into emo_seeded(k) values('hd1')").run();
  }
} catch (e) { console.log('[emoticons seed]', e.message); }
const emoList = () => db.prepare('select name,code,icon from custom_emo where active=1 order by ts').all();
const bcastEmo = () => wss.clients.forEach(w => w.user && send(w, { t: 'emos', list: emoList() }));
app.get('/api/emoticons', auth, ok((q, r) => r.json(emoList())));
app.get('/api/calls', auth, ok((q, r) => r.json(db.prepare('select id,a,b,kind,status,dur,ts from call_log where a=? or b=? order by id desc limit 60').all(q.user, q.user).map(x => ({ id: x.id, peer: x.a === q.user ? x.b : x.a, dir: x.a === q.user ? 'out' : 'in', kind: x.kind, status: x.status, dur: x.dur, ts: x.ts })))));
app.delete('/api/calls', auth, ok((q, r) => { db.prepare('delete from call_log where a=? or b=?').run(q.user, q.user); r.json({ ok: true }); }));
// ICE servers for audio/video calls. STUN is always on; set TURN_URL (comma separated), TURN_USER and TURN_PASS to relay calls on networks that block direct connections.
app.get('/api/ice', auth, ok((q, r) => {
  const iceServers = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
  if (process.env.TURN_URL) iceServers.push({ urls: process.env.TURN_URL.split(',').map(x => x.trim()).filter(Boolean), username: process.env.TURN_USER || '', credential: process.env.TURN_PASS || '' });
  else iceServers.push({ urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turns:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' });   // free public relay, used only when you have not set a TURN server of your own
  r.json({ iceServers });
}));
app.get('/api/admin/emoticons', auth, ok((q, r) => { if (!staffOnly(q, r)) return; r.json(db.prepare('select name,code,icon,active from custom_emo order by ts').all()); }));
app.post('/api/admin/emoticons', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  const b = q.body || {}, name = String(b.name || '').trim().toLowerCase(), code = String(b.code || '').trim();
  if (!/^[a-z0-9]{2,12}$/.test(name)) return bad(r, 'Name: 2 to 12 English letters or numbers.');
  if (EMO_BUILTIN.includes(name) || db.prepare('select 1 from custom_emo where name=?').get(name)) return bad(r, 'This emoticon name is already used.', 409);
  if (code && !/^[^\s<>&"']{2,8}$/.test(code) && !/^:'\(|:'\)$/.test(code)) return bad(r, 'Shortcode: 2 to 8 characters, no spaces.');
  if (code && db.prepare('select 1 from custom_emo where code=?').get(code)) return bad(r, 'This shortcode is already used.', 409);
  if (!imgUrl(b.icon)) return bad(r, 'Upload the emoticon picture first.');
  db.prepare('insert into custom_emo(name,code,icon,active,ts) values(?,?,?,1,?)').run(name, code || null, b.icon, Date.now());
  alog(q.user, name, 'emo_create', code || ''); bcastEmo(); r.json({ ok: true });
}));
app.post('/api/admin/emoticons/:n', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  if (!db.prepare('select 1 from custom_emo where name=?').get(q.params.n)) return bad(r, 'Not found', 404);
  db.prepare('update custom_emo set active=? where name=?').run(q.body?.active ? 1 : 0, q.params.n); bcastEmo(); r.json({ ok: true });
}));
app.delete('/api/admin/emoticons/:n', auth, ok((q, r) => {
  if (!staffOnly(q, r)) return;
  db.prepare('delete from custom_emo where name=?').run(q.params.n); alog(q.user, q.params.n, 'emo_delete', ''); bcastEmo(); r.json({ ok: true });
}));
const reactKind = k => REACTS.includes(k) ? k : (typeof k === 'string' && k.startsWith('e:') && db.prepare('select 1 from custom_emo where name=? and active=1').get(k.slice(2))) ? k : 'like';
app.delete('/api/me/cover', auth, (q, r) => {
  const old = db.prepare('select cover from users where name=?').get(q.user)?.cover;
  db.prepare("update users set cover='' where name=?").run(q.user);
  if (old && MEDIA_URL.test(old)) fs.unlink('.' + old, () => {});
  r.json({ ok: true });
});
app.delete('/api/me/avatar', auth, (q, r) => {
  const old = db.prepare('select avatar from users where name=?').get(q.user)?.avatar;
  db.prepare("update users set avatar='' where name=?").run(q.user);
  r.json({ ok: true });
});
app.get('/api/avatars', auth, (q, r) => r.json(Object.fromEntries(db.prepare("select name, avatar, avatar_art, avatar_mode from users where avatar != '' or avatar_art != ''").all().map(u => [u.name, u.avatar_mode === 'avatar' && u.avatar_art ? u.avatar_art : (u.avatar || u.avatar_art)]).filter(x => x[1]))));
const myAv = n => { const u = db.prepare('select avatar,avatar_art,avatar_mode from users where name=?').get(n); return u.avatar_mode === 'avatar' && u.avatar_art ? u.avatar_art : (u.avatar || ''); };

// ---------- Avatar parts (MigMeet-style): staff upload transparent PNG layers, users buy / equip them ----------
db.exec(`create table if not exists av_parts(id integer primary key, name text, tag text default '', layer text, gender text default 'unisex', price int default 0, sort int default 0, visible int default 1, z int default 40, scale real default 1, ox real default 0, oy real default 0, img text, ts int);
create table if not exists av_own(user text, part int, ts int, primary key(user,part));
create table if not exists av_eq(user text primary key, parts text default '[]', bg text default '');`);
const AV_LAYERS = { body: 10, background: 0, eyes: 20, eyebrows: 21, nose: 22, mouth: 23, bottom: 30, top: 32, outfit: 34, shoes: 36, sunglasses: 40, hair: 45, headgear: 46, accessory: 50, sticker: 60 };
const AV_MULTI = new Set(['accessory', 'sticker']);
const AV_IMG = u => typeof u === 'string' && (MEDIA_URL.test(u) || /^\/avatar\/[a-z0-9_]+\.png$/.test(u));
if (!db.prepare('select 1 from av_parts limit 1').get()) {
  const S = [['body_fair', 'Fair', 'body'], ['body_tan', 'Tan', 'body'], ['body_brown', 'Brown', 'body'], ['body_dark', 'Dark', 'body'],
    ['eyes_brown', 'Brown eyes', 'eyes'], ['eyes_blue', 'Blue eyes', 'eyes'], ['eyes_green', 'Green eyes', 'eyes'], ['eyes_gray', 'Gray eyes', 'eyes'],
    ['brows_soft', 'Soft brow', 'eyebrows'], ['brows_thick', 'Thick brow', 'eyebrows'], ['brows_angry', 'Angry brow', 'eyebrows'],
    ['nose_small', 'Small nose', 'nose'], ['nose_round', 'Round nose', 'nose'],
    ['mouth_smile', 'Soft smile', 'mouth'], ['mouth_grin', 'Happy grin', 'mouth'], ['mouth_neutral', 'Neutral', 'mouth'],
    ['hair_short_crop', 'Short crop', 'hair', 'male'], ['hair_side_part', 'Side part', 'hair', 'male'], ['hair_wavy_quiff', 'Wavy quiff', 'hair', 'male'], ['hair_long_straight', 'Long straight', 'hair', 'female', 500], ['hair_curly', 'Curly', 'hair', 'unisex', 300],
    ['top_red_tee', 'Red T-Shirt', 'top'], ['top_navy_tee', 'Navy T-Shirt', 'top'], ['top_grey_vneck', 'Grey V-neck', 'top'],
    ['bottom_jeans', 'Blue jeans', 'bottom'], ['bottom_black_trousers', 'Black trousers', 'bottom'], ['bottom_chinos', 'Chinos', 'bottom'],
    ['shoes_white_sneakers', 'White sneakers', 'shoes'], ['shoes_black_formal', 'Black formal', 'shoes'], ['shoes_brown_boots', 'Brown boots', 'shoes'],
    ['outfit_panjabi', 'Panjabi', 'outfit', 'male'], ['outfit_hoodie_joggers', 'Hoodie & joggers', 'outfit'], ['outfit_cricket_kit', 'Cricket kit', 'outfit'], ['outfit_white_shirt_trousers', 'White shirt & trousers', 'outfit', 'male'],
    ['outfit_business_suit', 'Business suit', 'outfit', 'male', 1000], ['outfit_black_suit', 'Black suit', 'outfit', 'male', 2000], ['outfit_cream_hoodie_jeans', 'Cream hoodie & jeans', 'outfit', 'unisex', 1500], ['outfit_floral_dress', 'Floral dress', 'outfit', 'female', 1000],
    ['glasses_round', 'Round glasses', 'sunglasses', 'unisex', 200], ['glasses_sun', 'Sunglasses', 'sunglasses', 'unisex', 800]];
  const ins = db.prepare('insert into av_parts(name,tag,layer,gender,price,sort,visible,z,img,ts) values(?,?,?,?,?,?,1,?,?,?)');
  db.transaction(() => S.forEach(([f, n, l, g = 'unisex', p = 0], i) => ins.run(n, p ? 'premium' : 'basics', l, g, p, i, AV_LAYERS[l], `/avatar/${f}.png`, Date.now())))();
}
if (!db.prepare("select 1 from kv where k='av_bg_seed'").get()) {
  const B = [['bg_sky', 'Blue sky'], ['bg_park', 'Green park'], ['bg_beach', 'Beach', 150], ['bg_sunset', 'Sunset', 200], ['bg_night', 'Starry night', 200], ['bg_city', 'City lights', 300], ['bg_cricket', 'Cricket ground', 300], ['bg_mountain', 'Snow mountain', 400], ['bg_galaxy', 'Galaxy', 800], ['bg_gold', 'Golden glow', 500]];
  const ins = db.prepare("insert into av_parts(name,tag,layer,gender,price,sort,visible,z,img,ts) values(?,?,'background','unisex',?,?,1,0,?,?)");
  db.transaction(() => { B.forEach(([f, n, p = 0], i) => ins.run(n, p ? 'premium' : 'basics', p, i, `/avatar/${f}.png`, Date.now())); db.prepare("insert into kv(k,v) values('av_bg_seed','1')").run(); })();
}
const avPart = p => ({ id: p.id, name: p.name, tag: p.tag, layer: p.layer, gender: p.gender, price: p.price, sort: p.sort, visible: !!p.visible, z: p.z, scale: p.scale, ox: p.ox, oy: p.oy, img: p.img });
const avEq = n => { const e = db.prepare('select parts,bg from av_eq where user=?').get(n); let parts = []; try { parts = JSON.parse(e?.parts || '[]'); } catch {} return { parts, bg: e?.bg || '' }; };
app.get('/api/avatar/parts', auth, ok((q, r) => {
  const own = new Set(db.prepare('select part from av_own where user=?').all(q.user).map(x => x.part));
  const list = db.prepare('select * from av_parts where visible=1 order by layer,sort,id').all().map(p => ({ ...avPart(p), owned: p.price <= 0 || own.has(p.id) }));
  const g = db.prepare('select gender from users where name=?').get(q.user)?.gender || '';
  r.json({ parts: list, eq: avEq(q.user), coins: coins(q.user), gender: g, layers: Object.keys(AV_LAYERS), multi: [...AV_MULTI] });
}));
app.get('/api/avatar/of/:n', auth, ok((q, r) => {
  const e = avEq(q.params.n); if (!e.parts.length) return r.json({ parts: [], bg: '' });
  const rows = db.prepare(`select * from av_parts where id in (${e.parts.map(() => '?').join(',') || 'null'}) order by z,id`).all(...e.parts);
  r.json({ parts: rows.map(avPart), bg: e.bg });
}));
app.post('/api/avatar/buy', auth, ok((q, r) => {
  const p = db.prepare('select * from av_parts where id=? and visible=1').get(+q.body?.id); if (!p) return bad(r, 'Item not found', 404);
  if (p.price <= 0 || db.prepare('select 1 from av_own where user=? and part=?').get(q.user, p.id)) return r.json({ ok: true, coins: coins(q.user) });
  const go = db.transaction(() => {
    if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(p.price, q.user, p.price).changes) throw new Error('funds');
    db.prepare('insert into av_own(user,part,ts) values(?,?,?)').run(q.user, p.id, Date.now()); addTx(q.user, 'purchase', `Avatar item: ${p.name}`, -p.price);
  });
  try { go(); } catch { return bad(r, 'Not enough coins'); }
  pushCoins(q.user); r.json({ ok: true, coins: coins(q.user) });
}));
app.post('/api/avatar/equip', auth, ok((q, r) => {
  const ids = [...new Set((Array.isArray(q.body?.parts) ? q.body.parts : []).map(Number).filter(Number.isInteger))].slice(0, 24);
  const own = new Set(db.prepare('select part from av_own where user=?').all(q.user).map(x => x.part)), seen = new Set(), keep = [];
  for (const id of ids) {
    const p = db.prepare('select * from av_parts where id=?').get(id); if (!p || !p.visible) continue;
    if (p.price > 0 && !own.has(id)) return bad(r, `Buy "${p.name}" first`, 403);
    if (!AV_MULTI.has(p.layer)) { if (seen.has(p.layer)) continue; seen.add(p.layer); }
    keep.push(id);
  }
  const bg = String(q.body?.bg || '').slice(0, 20).replace(/[^#a-z0-9(),. ]/gi, '');
  db.prepare('insert into av_eq(user,parts,bg) values(?,?,?) on conflict(user) do update set parts=excluded.parts, bg=excluded.bg').run(q.user, JSON.stringify(keep), bg);
  r.json({ ok: true, parts: keep });
}));
const avStaff = (q, r) => isStaffQ(q) || (bad(r, 'Only staff can manage avatar items', 403), false);
app.get('/api/admin/avatar-parts', auth, ok((q, r) => { if (!avStaff(q, r)) return; r.json(db.prepare('select * from av_parts order by layer,sort,id').all().map(avPart)); }));
const avBody = (b, old = {}) => {
  const layer = String(b.layer ?? old.layer ?? ''); if (!(layer in AV_LAYERS)) return 'Choose a layer';
  const name = String(b.name ?? old.name ?? '').trim().slice(0, 40); if (name.length < 2) return 'Give the item a name';
  const img = b.img ?? old.img; if (!AV_IMG(img)) return 'Upload a transparent PNG first';
  const gender = ['unisex', 'male', 'female'].includes(b.gender ?? old.gender) ? (b.gender ?? old.gender) : 'unisex';
  const n = (v, d, lo, hi) => { const x = v === undefined ? d : +v; return Number.isFinite(x) && x >= lo && x <= hi ? x : null; };
  const price = n(b.price, old.price ?? 0, 0, 1e9), sort = n(b.sort, old.sort ?? 0, -9999, 9999), z = n(b.z, old.z ?? AV_LAYERS[layer], -50, 200), scale = n(b.scale, old.scale ?? 1, 0.02, 4), ox = n(b.ox, old.ox ?? 0, -2, 2), oy = n(b.oy, old.oy ?? 0, -2, 2);
  if ([price, sort, z, scale, ox, oy].includes(null)) return 'Check the numbers (price, order, z-order, scale, offsets)';
  return { layer, name, img, gender, price: Math.floor(price), sort: Math.floor(sort), z: Math.floor(z), scale, ox, oy, tag: String(b.tag ?? old.tag ?? '').trim().slice(0, 24), visible: (b.visible ?? old.visible ?? 1) ? 1 : 0 };
};
app.post('/api/admin/avatar-parts', auth, ok((q, r) => {
  if (!avStaff(q, r)) return; const v = avBody(q.body || {}); if (typeof v === 'string') return bad(r, v);
  const id = db.prepare('insert into av_parts(name,tag,layer,gender,price,sort,visible,z,scale,ox,oy,img,ts) values(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(v.name, v.tag, v.layer, v.gender, v.price, v.sort, v.visible, v.z, v.scale, v.ox, v.oy, v.img, Date.now()).lastInsertRowid;
  alog(q.user, String(id), 'avatar_part_create', v.name); r.json({ ok: true, id: Number(id) });
}));
app.post('/api/admin/avatar-parts/:id', auth, ok((q, r) => {
  if (!avStaff(q, r)) return; const old = db.prepare('select * from av_parts where id=?').get(+q.params.id); if (!old) return bad(r, 'Item not found', 404);
  const v = avBody(q.body || {}, old); if (typeof v === 'string') return bad(r, v);
  db.prepare('update av_parts set name=?,tag=?,layer=?,gender=?,price=?,sort=?,visible=?,z=?,scale=?,ox=?,oy=?,img=? where id=?').run(v.name, v.tag, v.layer, v.gender, v.price, v.sort, v.visible, v.z, v.scale, v.ox, v.oy, v.img, old.id);
  alog(q.user, String(old.id), 'avatar_part_edit', v.name); r.json({ ok: true });
}));
app.delete('/api/admin/avatar-parts/:id', auth, ok((q, r) => {
  if (!avStaff(q, r)) return; const p = db.prepare('select * from av_parts where id=?').get(+q.params.id); if (!p) return bad(r, 'Item not found', 404);
  db.prepare('delete from av_parts where id=?').run(p.id); db.prepare('delete from av_own where part=?').run(p.id);
  if (MEDIA_URL.test(p.img) && !db.prepare('select 1 from av_parts where img=?').get(p.img)) fs.unlink('.' + p.img, () => {});
  alog(q.user, String(p.id), 'avatar_part_delete', p.name); r.json({ ok: true });
}));
app.get('/api/me/photos', auth, ok((q, r) => {
  const u = db.prepare('select avatar,avatar_art,avatar_mode from users where name=?').get(q.user);
  r.json({ photos: db.prepare('select id,url,ts from user_photos where user=? order by id desc').all(q.user), current: u.avatar, art: u.avatar_art, mode: u.avatar_mode === 'avatar' && u.avatar_art ? 'avatar' : 'photo', shown: myAv(q.user) });
}));
app.post('/api/me/avatar-mode', auth, ok((q, r) => {
  const m = q.body?.mode === 'avatar' ? 'avatar' : 'photo';
  const u = db.prepare('select avatar,avatar_art from users where name=?').get(q.user);
  if (m === 'avatar' && !u.avatar_art) return bad(r, 'Create an avatar first.');
  if (m === 'photo' && !u.avatar) return bad(r, 'Upload a profile photo first.');
  db.prepare('update users set avatar_mode=? where name=?').run(m, q.user); r.json({ ok: true, shown: myAv(q.user) });
}));
app.post('/api/me/photos/:id/use', auth, ok((q, r) => {
  const p = db.prepare('select url from user_photos where id=? and user=?').get(q.params.id, q.user); if (!p) return bad(r, 'Photo not found', 404);
  db.prepare("update users set avatar=?, avatar_mode='photo' where name=?").run(p.url, q.user); r.json({ ok: true, shown: p.url });
}));
app.delete('/api/me/photos/:id', auth, ok((q, r) => {
  const p = db.prepare('select url from user_photos where id=? and user=?').get(q.params.id, q.user); if (!p) return bad(r, 'Photo not found', 404);
  db.prepare('delete from user_photos where id=?').run(q.params.id);
  const cur = db.prepare('select avatar from users where name=?').get(q.user).avatar;
  if (cur === p.url) db.prepare("update users set avatar='', avatar_mode='avatar' where name=?").run(q.user);
  if (!db.prepare('select 1 from users where avatar_art=? and name=?').get(p.url, q.user)) dropFile(p.url);
  const u = db.prepare('select avatar_art,avatar_mode from users where name=?').get(q.user);
  if (!u.avatar_art) db.prepare("update users set avatar_mode='photo' where name=?").run(q.user);
  r.json({ ok: true, shown: myAv(q.user) });
}));

const server = http.createServer(app);
// ---------- Peoples page ----------
app.get('/api/people', auth, ok((q, r) => {
  const rows = w => db.prepare(`select name,role,xp from users where banned=0 and ${w} order by xp desc, name`).all().map(u => ({ name: u.name, role: u.role, level: level(u.xp) }));
  const G = (k, title, w) => { const list = rows(w); return { k, title, count: list.length, list }; };
  const top = db.prepare("select name,role,xp from users where banned=0 and role not in ('staff','admin') and lower(name)!=? order by xp desc, name").all(STAFF_USER).map(u => ({ name: u.name, role: u.role, level: level(u.xp) }));
  r.json([G('staff', 'Staff', "role='staff'"), G('admin', 'Admins', "role='admin'"), G('headmentor', 'Head Mentors', "role='headmentor'"), G('mentor', 'Mentors', "role='mentor'"),
    G('merchant', 'Merchants', "role='merchant'"), G('vip', 'VIP User', 'vip=1'), G('verified', 'Verified', 'verified=1'), { k: 'top', title: 'Top 15 User', count: Math.min(15, top.length), list: top.slice(0, 15) }]);
}));

// ---------- Contests ----------
// Anyone with enough coins can create one: the whole prize pool is reserved at once. Staff/admin approve it; unawarded places go back to the creator.
db.exec(`create table if not exists contests(id integer primary key, owner text, name text, descr text default '', banner text default '', room text, ctype text, ranking text, ref text default '', minw int default 0, maxw int default 0,
  scope text default 'all', countries text default '[]', starts int, ends int, prizes text, pool int, status text default 'pending', decided_by text default '', reason text default '', created int, settled int default 0);
create table if not exists contest_scores(cid int, user text, score int default 0, primary key(cid,user))`);
const CT_MIN_DAY = 100000, CT_MAX_DAYS = 30, CT_MAX_PLACES = 10, DAY = 86400e3;
const CT_GAMES = { lowcard: 'LowCard', cricket: 'Cricket', dice: 'Dice', tp: 'Teen Patti', royale: 'Royale Battle' };
const ctMin = (s, e) => CT_MIN_DAY * Math.max(1, Math.ceil((e - s) / DAY));
const ctView = c => ({ id: c.id, owner: c.owner, name: c.name, descr: c.descr, banner: c.banner, room: c.room, ctype: c.ctype, ranking: c.ranking, ref: c.ref, minw: c.minw, maxw: c.maxw, scope: c.scope,
  countries: JSON.parse(c.countries || '[]'), starts: c.starts, ends: c.ends, prizes: JSON.parse(c.prizes || '[]'), pool: c.pool, status: c.status, reason: c.reason, decided_by: c.decided_by, created: c.created });
function ctRefund(c, status, by = '', reason = '') {
  db.transaction(() => {
    if (!db.prepare("update contests set status=?, decided_by=?, reason=?, settled=1 where id=? and settled=0").run(status, by, reason, c.id).changes) return;
    db.prepare('update users set coins=coins+? where name=?').run(c.pool, c.owner); addTx(c.owner, 'other', `Contest "${c.name}": prize pool returned`, c.pool);
  })(); pushCoins(c.owner);
}
function ctSettle(c) {
  const prizes = JSON.parse(c.prizes || '[]');
  const top = db.prepare('select user,score from contest_scores where cid=? and score>0 order by score desc, user limit ?').all(c.id, prizes.length);
  let paid = 0; const names = [c.owner];
  db.transaction(() => {
    if (!db.prepare("update contests set status='ended', settled=1 where id=? and settled=0").run(c.id).changes) return;
    top.forEach((t, i) => { db.prepare('update users set coins=coins+? where name=?').run(prizes[i], t.user); addTx(t.user, 'other', `Contest "${c.name}": place ${i + 1} prize`, prizes[i]); paid += prizes[i]; names.push(t.user); setImmediate(() => notify(t.user, 'rewards', `You won ${prizes[i].toLocaleString()} coins in "${c.name}" (place ${i + 1})`, 'contest:' + c.id)); });
    if (c.pool - paid > 0) { db.prepare('update users set coins=coins+? where name=?').run(c.pool - paid, c.owner); addTx(c.owner, 'other', `Contest "${c.name}": unawarded prizes returned`, c.pool - paid); }
  })(); pushCoins(...names);
}
function contestTick() {
  const now = Date.now();
  for (const c of db.prepare("select * from contests where settled=0 and status='pending' and ends<=?").all(now)) ctRefund(c, 'expired', '', 'Not approved before it ended');
  for (const c of db.prepare("select * from contests where settled=0 and status='approved' and ends<=?").all(now)) ctSettle(c);
}
setInterval(() => { try { contestTick(); } catch (e) { console.log('[contest]', e.message); } }, 30e3).unref();
function contestScore(room, kind, user, o = {}) {
  const now = Date.now();
  const rows = db.prepare("select * from contests where status='approved' and room=? and ctype=? and starts<=? and ends>?").all(room, kind, now, now);
  if (!rows.length) return;
  const country = db.prepare('select country from users where name=?').get(user)?.country || '';
  for (const c of rows) {
    if (c.owner === user) continue;
    if (c.scope === 'countries' && !JSON.parse(c.countries || '[]').includes(country)) continue;
    let pts = 0;
    if (kind === 'gift') { if (c.ref && c.ref !== o.gift) continue; pts = c.ranking === 'count' ? 1 : (o.amount || 0); }
    else { if (c.ref && c.ref !== o.game) continue; if (c.minw && (o.amount || 0) < c.minw) continue; if (c.maxw && (o.amount || 0) > c.maxw) continue; pts = c.ranking === 'earned' ? (o.won || 0) : 1; }
    if (pts > 0) db.prepare('insert into contest_scores(cid,user,score) values(?,?,?) on conflict(cid,user) do update set score=score+excluded.score').run(c.id, user, pts);
  }
}
app.get('/api/contests/options', auth, ok((q, r) => r.json({ minPerDay: CT_MIN_DAY, maxDays: CT_MAX_DAYS, maxPlaces: CT_MAX_PLACES, games: CT_GAMES, countries: COUNTRIES,
  gifts: Object.entries(allGifts()).map(([k, g]) => ({ k, n: g.n })), rooms: db.prepare("select name from rooms order by name").all().map(x => x.name), isMod: isMod(q.user) })));
app.get('/api/contests', auth, ok((q, r) => {
  const now = Date.now(), tab = String(q.query.tab || 'active'), me = q.user;
  const W = { active: ['status=\'approved\' and starts<=? and ends>? order by ends', [now, now]], upcoming: ['status=\'approved\' and starts>? order by starts', [now]], ended: ["status='ended' order by ends desc", []],
    mine: ['owner=? order by id desc', [me]], pending: ["status='pending' order by id", []] }[tab];
  if (!W) return bad(r, 'Unknown tab');
  if (tab === 'pending' && !isMod(me)) return bad(r, 'Only staff or admin can see pending contests', 403);
  const list = db.prepare(`select * from contests where ${W[0]} limit 60`).all(...W[1]).map(ctView);
  r.json(list.map(c => ({ ...c, mineScore: db.prepare('select score from contest_scores where cid=? and user=?').get(c.id, me)?.score || 0 })));
}));
app.get('/api/contests/:id', auth, ok((q, r) => {
  const c = db.prepare('select * from contests where id=?').get(+q.params.id); if (!c) return bad(r, 'Contest not found', 404);
  if (c.status === 'pending' && c.owner !== q.user && !isMod(q.user)) return bad(r, 'Contest not found', 404);
  const board = db.prepare('select user,score from contest_scores where cid=? and score>0 order by score desc, user limit 50').all(c.id);
  const players = db.prepare('select count(*) n from contest_scores where cid=? and score>0').get(c.id).n;
  const mine = db.prepare('select score from contest_scores where cid=? and user=?').get(c.id, q.user)?.score || 0;
  const myRank = mine > 0 ? db.prepare('select count(*)+1 n from contest_scores where cid=? and (score>? or (score=? and user<?))').get(c.id, mine, mine, q.user).n : 0;
  r.json({ ...ctView(c), board, players, mine, myRank, now: Date.now() });
}));
app.post('/api/contests', auth, ok((q, r) => {
  const b = q.body || {}, me = q.user, now = Date.now();
  const name = String(b.name || '').trim().slice(0, 60); if (name.length < 3) return bad(r, 'Give the contest a name (3+ characters).');
  const descr = String(b.descr || '').trim().slice(0, 500);
  const banner = String(b.banner || ''); if (banner && !/^\/uploads\/[\w./-]+$/.test(banner)) return bad(r, 'Invalid banner');
  if (!db.prepare('select 1 from rooms where name=?').get(b.room)) return bad(r, 'Choose a chatroom.');
  const ctype = b.ctype === 'game' ? 'game' : 'gift';
  const ranking = ctype === 'gift' ? (b.ranking === 'count' ? 'count' : 'spent') : (b.ranking === 'earned' ? 'earned' : 'won');
  let ref = String(b.ref || ''); if (ref && (ctype === 'gift' ? !giftDef0(ref) : !CT_GAMES[ref])) return bad(r, 'Unknown gift or game.');
  const minw = ctype === 'game' ? Math.max(0, Math.floor(+b.minw || 0)) : 0, maxw = ctype === 'game' ? Math.max(0, Math.floor(+b.maxw || 0)) : 0;
  if (minw && maxw && maxw < minw) return bad(r, 'Maximum wager is below the minimum.');
  const scope = b.scope === 'countries' ? 'countries' : 'all';
  const countries = scope === 'countries' ? [...new Set((Array.isArray(b.countries) ? b.countries : []).filter(c => COUNTRIES.includes(c)))].slice(0, 60) : [];
  if (scope === 'countries' && !countries.length) return bad(r, 'Choose at least one country.');
  let starts = Math.floor(+b.starts || 0), ends = Math.floor(+b.ends || 0);
  if (!starts || !ends) return bad(r, 'Set the start and end time.');
  if (starts < now) starts = now;
  if (ends <= starts + 3600e3) return bad(r, 'A contest must run for at least 1 hour.');
  if (ends - starts > CT_MAX_DAYS * DAY) return bad(r, `A contest can run for at most ${CT_MAX_DAYS} days.`);
  const prizes = (Array.isArray(b.prizes) ? b.prizes : []).map(x => Math.floor(+x)).slice(0, CT_MAX_PLACES);
  if (!prizes.length || prizes.some(x => !(x >= 1))) return bad(r, 'Add a prize of at least 1 coin for each place.');
  const pool = prizes.reduce((a, x) => a + x, 0), min = ctMin(starts, ends);
  if (pool < min) return bad(r, `The prize pool must be at least ${min.toLocaleString()} coins for this length.`);
  const info = db.transaction(() => {
    if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(pool, me, pool).changes) return null;
    const x = db.prepare('insert into contests(owner,name,descr,banner,room,ctype,ranking,ref,minw,maxw,scope,countries,starts,ends,prizes,pool,created) values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .run(me, name, descr, banner, b.room, ctype, ranking, ref, minw, maxw, scope, JSON.stringify(countries), starts, ends, JSON.stringify(prizes), pool, now);
    addTx(me, 'other', `Contest "${name}": prize pool reserved`, -pool); return x;
  })();
  if (!info) return bad(r, `You need ${pool.toLocaleString()} coins to reserve the prize pool.`);
  pushCoins(me); r.json({ ok: true, id: info.lastInsertRowid });
}));
app.post('/api/contests/:id/cancel', auth, ok((q, r) => {
  const c = db.prepare('select * from contests where id=?').get(+q.params.id); if (!c || c.owner !== q.user) return bad(r, 'Contest not found', 404);
  if (c.settled || !(c.status === 'pending' || (c.status === 'approved' && c.starts > Date.now()))) return bad(r, 'This contest can no longer be cancelled.');
  ctRefund(c, 'cancelled', q.user, 'Cancelled by the creator'); r.json({ ok: true });
}));
app.post('/api/admin/contests/:id', auth, ok((q, r) => {
  if (!isMod(q.user)) return bad(r, 'Only staff or admin can review contests', 403);
  const c = db.prepare('select * from contests where id=?').get(+q.params.id); if (!c) return bad(r, 'Contest not found', 404);
  if (c.status !== 'pending' || c.settled) return bad(r, 'This contest was already reviewed.');
  const act = q.body?.action;
  if (act === 'approve') {
    if (c.ends <= Date.now()) { ctRefund(c, 'expired', q.user, 'Approved too late'); return bad(r, 'It already ended, so the prize pool was returned.'); }
    db.prepare("update contests set status='approved', decided_by=? where id=?").run(q.user, c.id); alog(q.user, c.owner, 'contest', `approved #${c.id} ${c.name}`); notify(c.owner, 'system', `Your contest "${c.name}" was approved`, 'contest:' + c.id); return r.json({ ok: true });
  }
  if (act === 'reject') { const why = String(q.body?.reason || '').trim().slice(0, 200) || 'Not approved'; ctRefund(c, 'rejected', q.user, why); alog(q.user, c.owner, 'contest', `rejected #${c.id} ${c.name}: ${why}`); notify(c.owner, 'system', `Your contest "${c.name}" was rejected: ${why}`, 'contest:' + c.id); return r.json({ ok: true }); }
  bad(r, 'Unknown action');
}));

const wss = new WebSocketServer({ server, path: '/ws' });
const members = new Map(); // room -> Set<ws>
const send = (ws, o) => ws.readyState === 1 && ws.send(JSON.stringify(o));
// ---------- Chat reply / react ----------
const REACT_SET = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
const rxOf = id => { const o = {}; for (const r of db.prepare('select emo,user from msg_react where mid=? order by rowid').all(id)) (o[r.emo] = o[r.emo] || []).push(r.user); return o; };
const rpOf = id => { if (!id) return undefined; const r = db.prepare('select id,user,text,kind from msgs where id=?').get(id); return r ? { id: r.id, user: r.user, text: r.kind === 'image' ? '📷 Photo' : r.kind === 'voice' ? '🎤 Voice message' : String(r.text || '').slice(0, 90) } : undefined; };
const decorate = rows => rows.map(r => { const o = { ...r }; if (o.reply_to) o.rp = rpOf(o.reply_to); delete o.reply_to; if (['msg', 'image', 'voice'].includes(o.kind)) { const rx = rxOf(o.id); if (Object.keys(rx).length) o.rx = rx; } return o; });
const cast = (room, o) => {
  members.get(room)?.forEach(w => { if (o.user && w.user !== o.user && isBlocked(o.user, w.user)) return; send(w, o); });
  // people who have this room open as a tab but are looking at another room get the message too (shown as unread)
  if (o.t === 'msg' && ['msg', 'image', 'voice'].includes(o.kind)) wss.clients.forEach(w => { if (w.user && w.user !== o.user && w.room !== room && w.tabs && w.tabs.has(room) && !isBlocked(o.user, w.user)) send(w, { ...o, bg: 1 }); });
  // also tell them when someone enters or leaves a room they keep as a tab
  if (o.t === 'enter' || o.t === 'leave') wss.clients.forEach(w => { if (w.user && w.user !== o.user && w.room !== room && w.tabs && w.tabs.has(room) && !isBlocked(o.user, w.user)) send(w, { ...o, bg: 1 }); });
};
// Live presence: the status the user picked (online / away / busy), but 'offline' once their browser is closed
// (no open connection for 15 seconds; the short grace keeps a quick reconnect from flashing offline).
const goneAt = new Map();
const AWAY_MS = 40 * 60e3;   // minimised / dropped: shown Away this long, then Offline; rooms are kept for one more AWAY_MS
const hasSock = n => [...wss.clients].some(w => w.user === n && !w.emb && w.readyState === 1 && !(w.hiddenAt && Date.now() - w.hiddenAt > AWAY_MS));
// 'invisible' (staff/admin only): looks offline to everyone else, but the user can still use every room and feature
const isInv = n => db.prepare('select presence from users where name=?').get(n)?.presence === 'invisible';
const roomNamesV = room => new Set([...roomNames(room)].filter(n => !isInv(n)));
const livePres = (n, p) => { if (p === 'offline' || p === 'invisible') return 'offline'; if (hasSock(n)) return p || 'online'; const g = goneAt.get(n); return g && Date.now() - g < AWAY_MS ? (!p || p === 'online' ? 'away' : p) : 'offline'; };
const withPres = u => (u && u.name ? { ...u, presence: livePres(u.name, u.presence) } : u);
const online = () => {
  const l = [...new Set([...wss.clients].filter(w => w.user).map(w => w.user))]
    .map(n => withPres({ name: n, ...db.prepare('select presence,role,xp from users where name=?').get(n) })).filter(u => u.presence !== 'offline');
  wss.clients.forEach(w => send(w, { t: 'online', list: l }));
};
const coins = n => db.prepare('select coins from users where name=?').get(n).coins;
// Normal users are removed from a public room after 60 minutes without chatting (joining or talking restarts the timer). Staff/admins and the room's admin/moderators stay.
const ROOM_STAY_MS = 60 * 60e3;
setInterval(() => {
  const now = Date.now();
  wss.clients.forEach(w => {
    if (!w.room || !w.user || w.room.startsWith('dm:') || !w.roomAt) return;
    const mod = canMod(w.room, w.user); if (w._m && !mod) w.roomAt = now; w._m = mod;   // a moderator who loses the role starts the 60 minutes from that moment
    if (now - w.roomAt < ROOM_STAY_MS) return;
    if (canMod(w.room, w.user)) return;
    const r = w.room; leaveRoom(w); send(w, { t: 'kicked', room: r, by: 'system', auto: true, why: 'idle' });
  });
}, 60e3).unref();
const dropAllRooms = (w, why) => {
  const r0 = w.room, rooms = new Set();
  if (r0 && !r0.startsWith('dm:')) rooms.add(r0);
  if (w.tabs) w.tabs.forEach(x => { if (!x.startsWith('dm:')) rooms.add(x); });
  if (r0 && !r0.startsWith('dm:')) leaveRoom(w);
  w.tabs = new Set();
  for (const t of rooms) {
    if (t === r0 || roomNames(t).has(w.user)) continue;
    try { db.prepare('delete from room_seen where user=? and room=?').run(w.user, t); db.prepare('delete from room_since where user=? and room=?').run(w.user, t); } catch {}
    if (entTake(w.user, t)) cast(t, { t: 'leave', room: t, user: w.user, role: roleOf(w.user), xp: xpOf(w.user), ts: Date.now() }); castRoster(t); purgeRoomMsgs(t);
  }
  rooms.forEach(x => send(w, { t: 'kicked', room: x, by: 'system', auto: true, why }));
};
// App minimised with the connection still open: Away at once (client), Offline after 40 min, rooms reset after 60 min hidden in total
setInterval(() => {
  const now = Date.now(), seen = new Set();
  wss.clients.forEach(w => {
    if (!w.user || !w.hiddenAt || w.emb) return;
    const t = now - w.hiddenAt;
    if (t > AWAY_MS && t < AWAY_MS + 61e3 && !seen.has(w.user)) { seen.add(w.user); online(); userRooms(w.user).forEach(castRoster); }
    if (t >= AWAY_MS && !w._bgOut) { w._bgOut = 1; dropAllRooms(w, 'bg'); }   // 40 minutes minimised: out of every room (moderators too); the tabs stay with Rejoin/Leave
    if (t >= 60 * 60e3 && !w._bgAll) { w._bgAll = 1; send(w, { t: 'tabsclosed' }); }   // 60 minutes: every room tab is closed
  });
}, 60e3).unref();
// Everyone who is in a room: joined right now OR has the room open as a tab (an open tab means they are still in that room)
const roomNames = room => { const st = new Set([...(members.get(room) || [])].map(w => w.user)); for (const w of wss.clients) if (w.user && w.tabs && w.tabs.has(room)) st.add(w.user); return st; };
const roster = room => [...roomNames(room)].map(n => withPres({ name: n, ...db.prepare('select role,xp,presence from users where name=?').get(n) })).filter(u => u.presence !== 'offline');
const userRooms = n => { const st = new Set(); for (const w of wss.clients) if (w.user === n) { if (w.room) st.add(w.room); if (w.tabs) w.tabs.forEach(x => st.add(x)); } for (const [r0, set] of members) for (const w of set) if (w.user === n) st.add(r0); return [...st].filter(x => x && !x.startsWith('dm:')); };
const castRoster = room => { if (room && !/^dm:/.test(room)) cast(room, { t: 'members', room, list: roster(room) }); };
// 'has left' is only announced for someone whose 'has entered' was announced: a dropped/re-opened connection no longer repeats 'left' with no 'entered'
const ENT = new Set();
const entMark = (u, r) => ENT.add(u + '\u0001' + r);
const entTake = (u, r) => ENT.delete(u + '\u0001' + r) && !isInv(u);
const leaveRoom = (ws, quiet = false) => {
  const r0 = ws.room; if (!r0) return; members.get(r0)?.delete(ws); ws.room = null;
  if (!quiet && !r0.startsWith('dm:') && ws.user && ![...(members.get(r0) || [])].some(w => w.user === ws.user)) { try { db.prepare('delete from room_seen where user=? and room=?').run(ws.user, r0); db.prepare('delete from room_since where user=? and room=?').run(ws.user, r0); } catch {} } 
  if (!quiet && !r0.startsWith('dm:') && ws.user && ![...(members.get(r0) || [])].some(w => w.user === ws.user) && entTake(ws.user, r0)) cast(r0, { t: 'leave', room: r0, user: ws.user, role: roleOf(ws.user), xp: xpOf(ws.user), ts: Date.now() });
  if (!quiet) { try { ws.tabs && ws.tabs.delete(r0); } catch {} }   // really leaving (or timed out): the room is no longer an open tab either
  castRoster(r0);
  if (!quiet) purgeRoomMsgs(r0);
};
// Chat rooms keep no history: when the last person leaves, every text / photo / voice note of that room is deleted
const purgeRoomMsgs = room => {
  if (!room || room.startsWith('dm:') || (members.get(room)?.size || 0) > 0) return;
  try { if (roomNames(room).size > 0) return; } catch {}   // someone who still has the room open as a tab is still in it
  const rows = db.prepare('select text,kind from msgs where room=?').all(room);
  if (!rows.length) return;
  db.prepare('delete from msgs where room=?').run(room);
  for (const x of rows) if (x.kind === 'image' || x.kind === 'voice') { const u = String(x.text).split('|')[0]; if (MEDIA_URL.test(u)) fs.unlink('.' + u, () => {}); }
};
for (const { room } of db.prepare("select distinct room from msgs where room not like 'dm:%'").all()) purgeRoomMsgs(room);   // nobody is in a room right after a restart
// ---------- Teen Patti Gold (Legendary room) — virtual coins, fun only, no cash value ----------
const TP_BOOT = Math.max(1, parseInt(process.env.TP_BOOT || '10', 10));
const isTpRoom = n => gameOf(n) === 'tp';
const pushCoins = (...names) => wss.clients.forEach(w => names.includes(w.user) && send(w, { t: 'coins', coins: coins(w.user) }));
const tpStore = {
  async touch() {},
  async getBalance(id) { return db.prepare('select coins from users where name=?').get(id)?.coins ?? 0; },
  async top(n) { return db.prepare('select name, coins as balance from users order by coins desc limit ?').all(n); },
  async tpDebit({ key, handId, userId, amount }) {
    const run = db.transaction(() => {
      const c = db.prepare('update users set coins=coins-? where name=? and coins>=?').run(amount, userId, amount);
      if (!c.changes) return null;
      db.prepare('insert into tp_pending values(?,?,?,?)').run(key, String(handId), userId, amount);
      const btx = addTx(userId, 'game', 'Teen Patti Gold: bet', -amount); mev(userId, 'game'); roomSpend(key, amount); roomXp(key, 5); commissionOn(userId, amount, 'game', btx.lastInsertRowid);
      return db.prepare('select coins from users where name=?').get(userId).coins;
    });
    const bal = run(); if (bal !== null) pushCoins(userId); return bal;
  },
  async tpSettle({ key, handId, payouts }) {
    db.transaction(() => {
      for (const p of payouts) { db.prepare('update users set coins=coins+? where name=?').run(p.amount, p.userId); if (p.amount > 0) addTx(p.userId, 'game', 'Teen Patti Gold: win', p.amount); }
      db.prepare('delete from tp_pending where room=? and hand=?').run(key, String(handId));
    })();
    pushCoins(...payouts.map(p => p.userId));
  },
  async tpRefund(key) {
    const rows = key === undefined ? db.prepare('select * from tp_pending').all() : db.prepare('select * from tp_pending where room=?').all(key);
    db.transaction(() => {
      for (const b of rows) { db.prepare('update users set coins=coins+? where name=?').run(b.amount, b.user); addTx(b.user, 'game', 'Teen Patti Gold: refund', b.amount); }
      if (key === undefined) db.prepare('delete from tp_pending').run(); else db.prepare('delete from tp_pending where room=?').run(key);
    })();
    pushCoins(...new Set(rows.map(b => b.user)));
    return rows.map(b => ({ key: b.room, handId: b.hand, userId: b.user, name: b.user, amount: b.amount }));
  },
};
const tpPanels = room => members.get(room)?.forEach(w => send(w, { t: 'tp', room, view: tp.getView(room, w.user) }));
const tp = !TP ? null : new TP.TeenPattiManager({
  store: tpStore,
  config: { ...TP.CONFIG, DEFAULT_BOOT: TP_BOOT, RAKE_PERCENT: 0, TURN_SECONDS: 15 },
  send: (room, text) => cast(room, { t: 'msg', room, user: 'Teen Patti Gold', text, kind: 'game', ts: Date.now(), role: '' }),
  sendPrivate: (room, userId, text) => members.get(room)?.forEach(w => w.user === userId && send(w, { t: 'msg', room, user: 'Teen Patti Gold', text, kind: 'game', priv: true, ts: Date.now(), role: '' })),
  isAdmin: async u => !!u.isAdmin,   // set from the authenticated session (or true for the internal auto-start)
  onState: tpPanels,
  onHand: info => { try { db.prepare('insert into tp_hands(ts,info) values(?,?)').run(Date.now(), JSON.stringify(info)); } catch {} },
});
tp?.init().catch(e => console.error('[TeenPatti] init failed', e));
const isCricketRoom = n => String(n || '').toLowerCase() === 'cricket';
const cricket = !CB ? null : new CB.CricketBot({
  say: async (room, text) => cast(room, { t: 'msg', room, user: 'Cricket Bot', text, kind: 'game', ts: Date.now(), role: '' }),
  takeCredits: async (user, amount) => {
    const ok = db.transaction(() => {
      if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(amount, user, amount).changes) return false;
      const tx = addTx(user, 'game', 'Cricket Bot: entry fee', -amount); mev(user, 'game'); { const rr = curRoom(user); roomSpend(rr, amount); roomXp(rr, 5); } commissionOn(user, amount, 'game', tx.lastInsertRowid); return true;
    })();
    if (ok) pushCoins(user); return ok;
  },
  addCredits: async (user, amount) => {
    db.transaction(() => { db.prepare('update users set coins=coins+? where name=?').run(amount, user); addTx(user, 'game', 'Cricket Bot: payout / refund', amount); })();
    pushCoins(user);
  },
});
const isLowRoom = n => String(n || '').toLowerCase() === 'lowcard';
const lcRefundRoom = room => db.transaction(() => {
  for (const b of db.prepare('select user,amount from lc_pending where room=?').all(room)) { db.prepare('update users set coins=coins+? where name=?').run(b.amount, b.user); addTx(b.user, 'game', 'Game bot: refund', b.amount); }
  db.prepare('delete from lc_pending where room=?').run(room);
})();
// Shared wallet API for the pot games (LowCard, Dice): entries are journaled in lc_pending so a crash refunds them at the next start.
const gameApi = label => ({
  say: async (room, text) => cast(room, { t: 'msg', room, user: label, text, kind: 'game', ts: Date.now(), role: '' }),
  tell: async (room, user, text) => members.get(room)?.forEach(w => w.user === user && send(w, { t: 'msg', room, user: label, text, kind: 'game', priv: true, ts: Date.now(), role: '' })),
  debit: async (room, user, amount) => {
    const ok = db.transaction(() => {
      if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(amount, user, amount).changes) return false;
      db.prepare('insert into lc_pending values(?,?,?)').run(room, user, amount);
      const tx = addTx(user, 'game', `${label}: entry fee`, -amount); mev(user, 'game'); roomSpend(room, amount); roomXp(room, 5); commissionOn(user, amount, 'game', tx.lastInsertRowid); return true;
    })();
    if (ok) pushCoins(user); return ok;
  },
  settle: async (room, winner, prize) => {
    const wrow = db.prepare('select * from lc_pending where room=? and user=?').get(room, winner);
    try { contestScore(room, 'game', winner, { game: 'lowcard', amount: wrow ? Object.values(wrow)[2] : 0, won: prize }); } catch (e) { console.log('[contest]', e.message); }
    const names = db.prepare('select user from lc_pending where room=?').all(room).map(x => x.user);
    db.transaction(() => { db.prepare('update users set coins=coins+? where name=?').run(prize, winner); addTx(winner, 'game', `${label}: win`, prize); db.prepare('delete from lc_pending where room=?').run(room); })();
    pushCoins(winner, ...names);
  },
  refund: async room => { const names = db.prepare('select user from lc_pending where room=?').all(room).map(x => x.user); lcRefundRoom(room); pushCoins(...names); },
});
const lowcard = !LC ? null : new LC.LowCardBot(gameApi('LowCard Bot'));
const dice = !DC ? null : new DC.DiceBot(gameApi('Dice Bot'));
// A crash in the middle of a LowCard game: give every pending entry back at the next start.
if (lowcard || dice) for (const { room } of db.prepare('select distinct room from lc_pending').all()) { lcRefundRoom(room); console.log('[LowCard] refunded interrupted game in', room); }
const isRoyaleRoom = n => String(n || '').toLowerCase() === 'royale';
const rbStore = {
  async touch() {},
  async getBalance(id) { return coins(id); },
  async placeBet({ roomId, roundId, userId, option, amount }) {
    const left = db.transaction(() => {
      if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(amount, userId, amount).changes) return null;
      db.prepare('insert into rb_pending values(?,?,?,?,?)').run(roomId, roundId, userId, option, amount);
      const tx = addTx(userId, 'game', `Royale Battle: bet on ${option}`, -amount); mev(userId, 'game'); roomSpend(roomId, amount); roomXp(roomId, 5); commissionOn(userId, amount, 'game', tx.lastInsertRowid);
      return coins(userId);
    })();
    if (left !== null) pushCoins(userId); return left;
  },
  async settleRound({ roomId, roundId, payouts }) {
    db.transaction(() => {
      for (const p of payouts) { db.prepare('update users set coins=coins+? where name=?').run(p.amount, p.userId); addTx(p.userId, 'game', 'Royale Battle: win', p.amount); }
      db.prepare('delete from rb_pending where room=? and round=?').run(roomId, roundId);
    })();
    const w = payouts.map(p => p.userId);   // the balance on screen changes only after the cards have been shown (reveal ends ~6.5s), so it does not give the result away
    if (w.length) setTimeout(() => { try { pushCoins(...w); } catch {} }, 6800);
  },
  async refundPending(roomId) {
    const rows = roomId === undefined ? db.prepare('select * from rb_pending').all() : db.prepare('select * from rb_pending where room=?').all(roomId);
    db.transaction(() => {
      for (const b of rows) { db.prepare('update users set coins=coins+? where name=?').run(b.amount, b.user); addTx(b.user, 'game', 'Royale Battle: refund', b.amount); }
      if (roomId === undefined) db.prepare('delete from rb_pending').run(); else db.prepare('delete from rb_pending where room=?').run(roomId);
    })();
    pushCoins(...rows.map(b => b.user));
    return rows.map(b => ({ roomId: b.room, roundId: b.round, userId: b.user, name: b.user, option: b.option, amount: b.amount }));
  },
  async top(n = 10) { return db.prepare('select name, coins balance from users where lower(name)!=? order by coins desc limit ?').all(STAFF_USER, n); },
};
// Royale result history (newest first) for the panel's result strip; seeded from the round log after a restart
const RB_HIST = new Map(), RB_CODE = { high: '', jutt: 'j', color: 'c', run: 'r', doublerun: 'd', tirel: 't' };
const rbHistPush = (room, winner, type) => { const k = String(room); const a = RB_HIST.get(k) || RB_HIST.set(k, []).get(k); a.unshift([winner === 'blue' ? 'b' : 'r', RB_CODE[type] || '']); if (a.length > 60) a.length = 60; };
const rbHistory = room => { const k = String(room); if (!RB_HIST.has(k)) { RB_HIST.set(k, []); try { const rows = db.prepare("select info from tp_hands where info like '%\"game\":\"royale\"%' order by id desc limit 300").all(); const a = RB_HIST.get(k); for (const r of rows) { try { const i = JSON.parse(r.info); if (String(i.roomId) === k && a.length < 60) a.push([i.winner === 'blue' ? 'b' : 'r', RB_CODE[i.winningType] || '']); } catch {} } } catch {} } return RB_HIST.get(k); };
const royale = !RB ? null : new RB.RoyaleBattleManager({
  send: (room, text) => cast(room, { t: 'msg', room, user: 'Royale Battle', text, kind: 'game', ts: Date.now(), role: '' }),
  sendTo: (room, userId, text) => members.get(room)?.forEach(w => w.user === userId && send(w, { t: 'msg', room, user: 'Royale Battle', text, kind: 'game', priv: true, ts: Date.now(), role: '' })),
  store: rbStore,
  isAdmin: async u => !!u.isAdmin,
  config: { ...RB.CONFIG, COIN_NAME: 'coins' },
  onRound: info => { try { db.prepare('insert into tp_hands(ts,info) values(?,?)').run(Date.now(), JSON.stringify({ game: 'royale', ...info })); } catch {} rbHistPush(info.roomId, info.winner, info.winningType); },
});
royale?.init().catch(e => console.error('[Royale] init failed', e));
setInterval(() => { try { royale?.savePlanners(); } catch {} }, 30e3).unref();


// ---------- Game tables (LowCard / Cricket / Dice / Royale Battle): live view for the client panel ----------
const gpView = (room, user) => {
  const g = gameOf(room), now = Date.now();
  if (g === 'lowcard' || g === 'dice') {
    const bot = g === 'lowcard' ? lowcard : dice, x = bot?.games.get(room);
    const base = { g, room, now, entry: bot?.entry instanceof Map ? (bot.entry.get(room) || 0) : 0 };
    if (!x) return { ...base, state: 'idle' };
    const alive = x.alive, pend = x.pending || [];
    const players = x.players.map(n => ({ n, alive: alive.includes(n), me: n === user, wait: pend.includes(n) && !(x.draws || x.rolls)?.has(n), card: g === 'lowcard' ? (x.shown.get(n)?.label || null) : null, dice: g === 'dice' ? (x.shown.get(n) ? [x.shown.get(n).a, x.shown.get(n).b] : null) : null, total: g === 'dice' ? (x.shown.get(n)?.total ?? null) : null }));
    return { ...base, state: x.state, entry: x.entry, pot: x.pot || 0, round: x.round || 0, deadline: x.deadline, players, low: x.lowSet || [], outs: x.outs || [], target: x.target || 0, immune: [...(x.immune || [])], winner: x.winner, prize: x.prize, joined: x.players.includes(user), pending: pend.includes(user) };
  }
  if (g === 'cricket') {
    const x = cricket?.games.get(room), base = { g, room, now };
    if (!x) return { ...base, state: 'idle' };
    const pend = x.pendingPlayers || [];
    const players = x.players.map(n => ({ n, me: n === user, out: x.out.has(n), runs: x.total[n] || 0, wait: pend.includes(n) && !x.draws?.has(n), last: x.shown.get(n) ? { l: x.shown.get(n).label, r: x.shown.get(n).runs || 0, o: !!x.shown.get(n).out } : null }));
    return { ...base, state: x.state, cost: x.cost, pot: x.pot || 0, round: x.round || 0, max: 6, deadline: x.deadline, players, winner: x.winner, prize: x.prize, joined: x.players.includes(user), pending: pend.includes(user) && !x.draws?.has(user) };
  }
  if (g === 'royale') {
    const x = royale?.rooms.get(room), base = { g, room, now };
    if (!x) return { ...base, state: 'idle' };
    const tot = {}, mine = {};
    for (const [id, b] of x.bets) for (const [o, a] of Object.entries(b.opts)) { tot[o] = (tot[o] || 0) + a; if (id === String(user)) mine[o] = a; }
    return { ...base, state: x.phase, round: x.roundId, deadline: x.deadline, since: x.phase === 'between' ? x.betweenAt : 0, pay: x.cfg.PAYOUTS, min: x.cfg.MIN_BET, tot, mine, bettors: x.bets.size, hist: rbHistory(room), last: x.last ? { ...x.last, won: x.last.payouts.filter(p => p.userId === String(user)).reduce((a, p) => a + p.amount, 0), bet: (x.last.staked && x.last.staked[String(user)]) || 0 } : null };
  }
  return null;
};
const gpSend = (room, ws) => { const v = gpView(room, ws.user); if (!v) return; const j = JSON.stringify(v, (k, val) => k === 'now' ? undefined : val); if (ws._gp === j) return; ws._gp = j; send(ws, { t: 'gp', room, view: v }); };
const gpPush = room => members.get(room)?.forEach(w => gpSend(room, w));
setInterval(() => {
  try { for (const { room, game } of db.prepare("select room,game from room_game where game!='tp'").all()) if (members.get(room)?.size) gpPush(room); } catch {}
}, 1000).unref();

const POT_GAMES = ['cricket', 'lowcard', 'dice'];   // room admins / moderators may run these in their own room
const GAME_NAMES = { teenpatti: 'tp', tp: 'tp', cricket: 'cricket', lowcard: 'lowcard', dice: 'dice', royalebattle: 'royale', royale: 'royale' };
const GAME_LABEL = { tp: 'Teen Patti Gold', cricket: 'Cricket Bot', lowcard: 'LowCard Bot', dice: 'Dice Bot', royale: 'Royale Battle' };
const SYSADMIN = { id: 'system', name: 'System', isAdmin: true };
const gameBusy = room => {
  const g = gameOf(room);
  if (g === 'cricket') { const x = cricket?.games.get(room); return !!x && x.state !== 'ended'; }
  if (g === 'lowcard') return !!lowcard?.running(room);
  if (g === 'dice') return !!dice?.running(room);
  return false;
};
// Stops the game bot of a room. Returns false when a game/hand/round is still running.
async function stopGame(room) {
  const cur = gameOf(room); if (!cur) return true;
  if (gameBusy(room)) return false;
  if (cur === 'tp' && tp?.rooms.has(room)) { await tp.handleMessage(room, SYSADMIN, '/bot stop'); if (tp.rooms.has(room)) return false; tpPanels(room); }
  if (cur === 'royale' && royale?.rooms.has(room)) { await royale.handleMessage(room, SYSADMIN, '/bot stop'); if (royale.rooms.has(room)) return false; }
  db.prepare('delete from room_game where room=?').run(room);
  members.get(room)?.forEach(w => { w._gp = null; send(w, { t: 'gp', room, view: null }); });
  return true;
}
async function botCommand(ws, text) {
  const room = ws.room, u = ws.user, [, name = '', arg = ''] = text.trim().toLowerCase().split(/\s+/);
  if (room.startsWith('dm:')) return reply(ws, 'Game bots work in public rooms only.');
  if (!canMod(room, u)) return reply(ws, 'Only staff, admins, the room admin or room moderators can add or remove game bots. Anyone can play with !start once a game is added.');
  const cur = gameOf(room);
  if (name === 'stop') {
    if (!cur) return reply(ws, 'No game bot is running in this room.');
    if (!isSA(u) && !POT_GAMES.includes(cur)) return reply(ws, 'Only staff or admins can stop that bot.');
    if (!(await stopGame(room))) return reply(ws, 'A game is running right now. Try again when it ends.');
    return say(room, u, `🛑 ${GAME_LABEL[cur]} was stopped by ${u}`, 'sys');
  }
  const g = GAME_NAMES[name];
  if (!g) return reply(ws, 'Usage: /bot cricket | lowcard | dice   (staff/admins also: teenpatti | royalebattle)   ·   /bot stop');
  if (!isSA(u) && !POT_GAMES.includes(g)) return reply(ws, 'Only staff or admins can add Teen Patti and Royale Battle.');
  if (!{ tp, cricket, lowcard, dice, royale }[g]) { const f = { tp: 'teen-patti.cjs', cricket: 'cricket-bot.cjs', lowcard: 'lowcard.cjs', dice: 'dice.cjs', royale: 'royale-battle.cjs' }[g]; return reply(ws, `🔒 ${GAME_LABEL[g] || g} is not loaded on the server. Upload ${f} next to server.js and restart the service.${ENGINE_ERR[f] ? ' (' + ENGINE_ERR[f] + ')' : ''}`); }
  if (cur && cur !== g && !(await stopGame(room))) return reply(ws, `${GAME_LABEL[cur]} is running right now. Try again when it ends.`);
  db.prepare('insert or replace into room_game values(?,?)').run(room, g);
  if (g === 'tp') await tp.handleMessage(room, SYSADMIN, '/bot teenpatti ' + (/^\d+$/.test(arg) ? arg : (TP_ROOMS[room]?.[0] || TP_BOOT)));
  else if (g === 'royale') await royale.handleMessage(room, SYSADMIN, '/bot royalebattle');
  else if (g === 'lowcard' && /^\d+$/.test(arg)) lowcard.admin(room, true, `/bot lowcard ${arg}`);
  if (cur !== g) say(room, u, `🎮 ${GAME_LABEL[g]} is on in this room (started by ${u}). Type !start to play.`, 'sys');
}
db.exec('create table if not exists room_limit(room text primary key, max integer)');
const limitOf = room => db.prepare('select max from room_limit where room=?').get(room)?.max || 0;
function applyLimit(room) {
  const g = gameOf(room), lim = limitOf(room);
  const t = g === 'tp' ? tp?.rooms.get(room) : g === 'royale' ? royale?.rooms.get(room) : null;
  if (t) t.limit = lim || null;
}
function botLimit(ws, text) {
  const room = ws.room, u = ws.user, g = gameOf(room), arg = (text.trim().split(/\s+/)[1] || '').toLowerCase().replace(/,/g, '');
  if (room.startsWith('dm:')) return reply(ws, 'Game bots work in public rooms only.');
  if (!canMod(room, u)) return reply(ws, 'Only staff, admins, the room admin or room moderators can set the bet limit.');
  if (g !== 'tp' && g !== 'royale') return reply(ws, 'Bet limit is only for Teen Patti and Royale Battle rooms.');
  if (!arg) { const l = limitOf(room); return reply(ws, l ? `Bet limit here: ${l}. Use /botlimit [amount] to change, /botlimit off to remove.` : 'No custom bet limit in this room. Use /botlimit [maximum amount].'); }
  if (arg === 'off' || arg === '0') { db.prepare('delete from room_limit where room=?').run(room); applyLimit(room); return say(room, u, `🎚 Bet limit removed by ${u}`, 'sys'); }
  const m = /^(\d+(?:\.\d+)?)([km]?)$/.exec(arg);
  const n = m ? Math.round(+m[1] * (m[2] === 'k' ? 1e3 : m[2] === 'm' ? 1e6 : 1)) : 0;
  if (!n || n < 100 || n > 1e9) return reply(ws, 'Usage: /botlimit [maximum amount]  e.g. /botlimit 50000 or /botlimit 50k  ·  /botlimit off');
  db.prepare('insert or replace into room_limit values(?,?)').run(room, n); applyLimit(room);
  say(room, u, `🎚 Max bet limit is now ${n.toLocaleString('en-US')} (set by ${u})`, 'sys');
}
// Fixed Teen Patti rooms: [minimum bet (boot), pot limit]. Re-applied on every start, so a restart never loses them.
const TP_ROOMS = { 'TeenPatti': [50, 100000], 'TeenPatti 1': [200, 200000], 'TeenPatti 2': [400, 400000], 'TeenPatti 3': [500, 600000], 'TeenPatti 4': [1000, 1000000], 'TeenPatti 5': [2000, 200000] };
for (const [n, [, lim]] of Object.entries(TP_ROOMS)) {
  db.prepare('insert or ignore into rooms(name,cat,owner) values(?,?,?)').run(n, 'game', null);
  db.prepare('insert or replace into room_game values(?,?)').run(n, 'tp');
  db.prepare('insert or replace into room_limit values(?,?)').run(n, lim);
}
setInterval(() => { for (const room of Object.keys(TP_ROOMS)) { try { applyLimit(room); } catch {} } }, 5e3).unref();
const potTop = () => 'Top players: ' + db.prepare('select name,coins from users where lower(name)!=? order by coins desc limit 5').all(STAFF_USER).map((x, i) => `${i + 1}. ${x.name} (${x.coins})`).join(' · ');
function gameRoute(ws, text) {
  const room = ws.room, g = gameOf(room);
  applyLimit(room);
  if (!g) return reply(ws, 'No game bot is running in this room. Staff, the room admin or moderators can start one with /bot cricket, /bot lowcard or /bot dice.');
  if (!speakOk(ws)) return;
  const u = { id: ws.user, name: ws.user, isAdmin: isSA(ws.user) }, lo = text.trim().toLowerCase().replace(/\s+/g, ' ');
  if (g === 'tp') { ensureTp(room); return tp.handleMessage(room, u, text).catch(e => console.error('[TeenPatti]', e)); }
  if (g === 'royale') {
    const pre = !royale.rooms.has(room) ? royale.handleMessage(room, SYSADMIN, '/bot royalebattle') : Promise.resolve();
    return pre.then(() => { applyLimit(room); return royale.handleMessage(room, u, text); }).catch(e => console.error('[Royale]', e));
  }
  if (g === 'cricket' || g === 'lowcard' || g === 'dice') {
    if (lo === '!bal') return reply(ws, `Your balance: ${coins(ws.user)} coins.`);
    if (lo === '!top') return reply(ws, potTop());
    const bot = { cricket, lowcard, dice }[g];
    return bot.handle(room, ws.user, text, isSA(ws.user)).catch(e => console.error('[' + g + ']', e));
  }
}
const ensureTp = room => { if (tp && isTpRoom(room) && !tp.rooms.has(room)) tp.handleMessage(room, { id: 'system', name: 'System', isAdmin: true }, '/bot teenpatti ' + (TP_ROOMS[room]?.[0] || TP_BOOT)); };
const shutdownTp = async () => { try { await tp?.shutdown(); } catch {} process.exit(0); };
process.on('SIGTERM', shutdownTp); process.on('SIGINT', shutdownTp);
const xpOf = n => db.prepare('select xp from users where name=?').get(n)?.xp || 0;

// ---------- UNO ----------
const games = new Map();
const mkDeck = () => {
  const d = [];
  for (const c of 'RYGB') {
    d.push(c + '0');
    for (let n = 1; n <= 9; n++) d.push(c + n, c + n);
    for (const s of 'SVD') d.push(c + s, c + s);
  }
  for (let i = 0; i < 4; i++) d.push('W', 'F');
  return d.sort(() => Math.random() - 0.5);
};
const draw = (g, p, n) => { while (n--) { if (!g.deck.length) g.deck = mkDeck(); g.hands[p].push(g.deck.pop()); } };
const step = (g, n = 1) => (g.turn + g.dir * n + g.players.length * 10) % g.players.length;
const unoState = (g, me) => ({
  t: 'uno', started: g.started, winner: g.winner, players: g.players, turn: g.players[g.turn],
  top: g.top, color: g.color, hand: g.hands[me] || [], counts: Object.fromEntries(g.players.map(p => [p, g.hands[p].length])),
});
const unoSync = room => members.get(room)?.forEach(w => send(w, unoState(games.get(room), w.user)));

function unoAct(room, user, m) {
  let g = games.get(room);
  if (m.a === 'join') {
    if (!g || g.winner) g = { players: [], hands: {}, deck: mkDeck(), started: false, dir: 1, turn: 0, top: null, color: null, winner: null }, games.set(room, g);
    if (!g.started && g.players.length < 4 && !g.players.includes(user)) { g.players.push(user); g.hands[user] = []; }
  } else if (!g) return;
  else if (m.a === 'start' && !g.started && g.players.length >= 2) {
    g.started = true;
    g.players.forEach(p => draw(g, p, 7));
    do { g.top = g.deck.pop(); } while (g.top.length === 1 || 'SVD'.includes(g.top[1]));
    g.color = g.top[0];
  } else if (g.started && !g.winner && g.players[g.turn] === user) {
    if (m.a === 'draw') { draw(g, user, 1); g.turn = step(g); }
    if (m.a === 'play') {
      const c = g.hands[user][m.i];
      if (!c) return;
      const wild = c === 'W' || c === 'F';
      if (wild ? !'RYGB'.includes(m.color) : !(c[0] === g.color || c.slice(1) === g.top.slice(1))) return;
      g.hands[user].splice(m.i, 1);
      g.top = c; g.color = wild ? m.color : c[0];
      if (!g.hands[user].length) { g.winner = user; }
      else {
        const nx = g.players[step(g)];
        if (c[1] === 'V') { g.dir *= -1; g.turn = g.players.length === 2 ? g.turn : step(g); }
        else if (c[1] === 'S') g.turn = step(g, 2);
        else if (c[1] === 'D') { draw(g, nx, 2); g.turn = step(g, 2); }
        else if (c === 'F') { draw(g, nx, 4); g.turn = step(g, 2); }
        else g.turn = step(g);
      }
    }
  }
  unoSync(room);
}

// ---------- Rooms, commands & moderation ----------
const cfg = room => db.prepare('select * from room_cfg where room=?').get(room) || { locked: 0, silence_until: 0, announce: '' };
const setCfg = (room, k, v) => { db.prepare('insert or ignore into room_cfg(room) values(?)').run(room); db.prepare(`update room_cfg set ${k}=? where room=?`).run(v, room); };
const isBlocked = (a, b) => !!db.prepare('select 1 from blocks where (a=? and b=?) or (a=? and b=?)').get(a, b, b, a);
const ownerOf = room => db.prepare('select owner from rooms where name=?').get(room)?.owner;
const isRoomMod = (room, u) => !!db.prepare('select 1 from room_mods where room=? and user=?').get(room, u);
const isSuper = (room, u) => !!db.prepare('select 1 from room_mods where room=? and user=? and super=1').get(room, u);
const isSA = u => ['staff', 'admin'].includes(roleOf(u));
const canMod = (room, u) => isSA(u) || ownerOf(room) === u || isRoomMod(room, u) || !!groupRole(room, u);

// ---------- Play Song: staff / room admin upload MP3 songs into a playlist and play it for everyone in the room ----------
db.exec(`create table if not exists room_song(room text primary key, url text, vid text, by text, ts int)`);
db.exec(`create table if not exists room_pl(room text primary key, list text, cur int default 0, by text, ts int)`);
const SONG = new Map();   // room -> { playing, base, at }  base = seconds into the song when "at" was set (lives in memory only)
const MAX_SONGS = 30;
const SONG_URL = /^\/uploads\/songs\/[a-f0-9]{32}\.mp3$/;
const MAX_SONG_BYTES = 12e6;
try { fs.mkdirSync('uploads/songs', { recursive: true }); } catch {}
const dropSong = x => { if (x && x.file && SONG_URL.test(x.url || '')) fs.unlink('.' + x.url, () => {}); };
const plGet = room => {
  let r = db.prepare('select list,cur,by from room_pl where room=?').get(room);
  if (!r) { const o = db.prepare('select url,vid,by from room_song where room=?').get(room);   // older single-song data
    if (o?.vid) { r = { list: JSON.stringify([{ url: o.url, vid: o.vid, title: '' }]), cur: 0, by: o.by }; db.prepare('insert or ignore into room_pl(room,list,cur,by,ts) values(?,?,?,?,?)').run(room, r.list, 0, o.by, Date.now()); } }
  let list = []; try { list = JSON.parse(r?.list || '[]'); } catch {}
  list = list.filter(x => x && x.file && SONG_URL.test(x.url || ''));   // only uploaded MP3 files (old YouTube entries are no longer played)
  return { list, cur: Math.min(Math.max(0, r?.cur || 0), Math.max(0, list.length - 1)), by: r?.by || '' };
};
const plSave = (room, p) => db.prepare('insert into room_pl(room,list,cur,by,ts) values(?,?,?,?,?) on conflict(room) do update set list=excluded.list, cur=excluded.cur, by=excluded.by, ts=excluded.ts').run(room, JSON.stringify(p.list), p.cur, p.by, Date.now());
const songPos = st => st?.playing ? (st.base || 0) + (Date.now() - st.at) / 1000 : (st?.base || 0);
const songView = room => { const p = plGet(room), st = SONG.get(room), c = p.list[p.cur];
  return { t: 'song', room, list: p.list, cur: p.cur, vid: c?.vid || '', url: c?.url || '', title: c?.title || '', by: p.by, playing: !!(c && st?.playing), pos: c ? Math.max(0, songPos(st)) : 0 }; };
const castSong = room => cast(room, songView(room));
const songSay = (room, text) => cast(room, { t: 'msg', room, user: room, text, kind: 'song', ts: Date.now(), role: '' });
const songErr = (ws, room, text) => send(ws, { t: 'msg', room, user: '', text, kind: 'err', ts: Date.now(), role: '' });
const songLast = new Map();   // user -> last change time (anti-spam)
function onSong(ws, m) {
  const room = ws.room;
  if (!room || room.startsWith('dm:') || m.room !== room) return;
  if (m.t === 'song_end') {   // the song finished on someone's device: move on (any member may report; the server checks it)
    const st = SONG.get(room), p = plGet(room);
    if (!st?.playing || p.list[p.cur]?.vid !== m.vid || Date.now() - st.at < 3000) return;
    if (p.list.length < 2) { SONG.set(room, { playing: false, base: 0, at: 0 }); return castSong(room); }
    p.cur = (p.cur + 1) % p.list.length; plSave(room, p); SONG.set(room, { playing: true, base: 0, at: Date.now() }); return castSong(room);
  }
  const full = isSA(ws.user) || ownerOf(room) === ws.user;
  if (!full && !(canMod(room, ws.user) && ['song_play', 'song_next', 'song_prev'].includes(m.t))) return songErr(ws, room, 'Only staff and the room admin can add or remove songs. Moderators can play, pause and skip. You can mute or change the volume for yourself.');
  if (Date.now() - (songLast.get(ws.user) || 0) < 700) return;
  songLast.set(ws.user, Date.now());
  const p = plGet(room), cur = p.list[p.cur], st = SONG.get(room);
  const go = (i, play) => { p.cur = i; p.by = ws.user; plSave(room, p); SONG.set(room, { playing: play, base: 0, at: Date.now() }); castSong(room); };
  if (m.t === 'song_add') return songErr(ws, room, 'Songs are added by uploading an MP3 file (Play Song → Upload MP3).');
  if (m.t === 'song_del') {
    const i = +m.i; if (!(i >= 0 && i < p.list.length)) return;
    dropSong(p.list[i]); p.list.splice(i, 1); const wasCur = i === p.cur; if (i < p.cur) p.cur--; if (p.cur >= p.list.length) p.cur = 0;
    plSave(room, p); if (wasCur || !p.list.length) SONG.set(room, { playing: false, base: 0, at: 0 }); return castSong(room);
  }
  if (m.t === 'song_clear') { plGet(room).list.forEach(dropSong); db.prepare('delete from room_pl where room=?').run(room); db.prepare('delete from room_song where room=?').run(room); SONG.delete(room); songSay(room, '🎵 ' + ws.user + ' cleared the song list.'); return castSong(room); }
  if (!cur) return songErr(ws, room, 'Upload an MP3 song first.');
  if (m.t === 'song_play') {
    const on = !!m.on, pos = songPos(st);
    SONG.set(room, { playing: on, base: pos, at: Date.now() });
    songSay(room, (on ? '▶ ' : '⏸ ') + ws.user + (on ? ' played' : ' paused') + ' the song.'); return castSong(room);
  }
  if (m.t === 'song_pick') { const i = +m.i; if (i >= 0 && i < p.list.length) { go(i, true); songSay(room, '🎵 Now playing: ' + (p.list[i].title || 'song ' + (i + 1))); } return; }
  if (m.t === 'song_next') return go((p.cur + 1) % p.list.length, !!st?.playing);
  if (m.t === 'song_prev') return go((p.cur - 1 + p.list.length) % p.list.length, !!st?.playing);
}
// MP3 upload for the room playlist: staff, admins and the room admin only. POST /api/song-upload?room=NAME&title=Song+name  (raw mp3 bytes)
app.post('/api/song-upload', auth, express.raw({ type: () => true, limit: '13mb' }), (q, r) => {
  const room = String(q.query.room || '');
  if (!room || room.startsWith('dm:') || !db.prepare('select 1 from rooms where name=?').get(room)) return bad(r, 'Room not found.', 404);
  if (!(isSA(q.user) || ownerOf(room) === q.user)) return bad(r, 'Only staff and the room admin can upload songs.', 403);
  const now = Date.now(), h = (upHits.get(q.user) || []).filter(t => now - t < 600e3);
  if (h.length >= 12 && roleOf(q.user) !== 'staff') return bad(r, 'Upload limit reached. Please wait a little.', 429);
  const b = q.body;
  if (!Buffer.isBuffer(b) || b.length < 1000) return bad(r, 'No file received.');
  if (b.length > MAX_SONG_BYTES) return bad(r, 'The MP3 is too large (max 12 MB).', 413);
  const t = sniff(b);
  if (!t || t[1] !== 'mp3') return bad(r, 'This is not an MP3 file.');
  const p = plGet(room);
  if (p.list.length >= MAX_SONGS) return bad(r, 'The song list is full (' + MAX_SONGS + ' songs). Remove one first.');
  upHits.set(q.user, [...h, now]);
  const id = crypto.randomBytes(16).toString('hex'), url = '/uploads/songs/' + id + '.mp3';
  fs.writeFileSync('uploads/songs/' + id + '.mp3', b);
  const title = String(q.query.title || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Song ' + (p.list.length + 1);
  p.list.push({ url, vid: id, title, file: 1 }); p.by = q.user; plSave(room, p);
  songSay(room, '🎵 ' + q.user + ' added a song: ' + title); castSong(room);
  r.json({ ok: true, title });
});
const reply = (ws, text, kind) => send(ws, { t: 'msg', room: ws.room, user: '', text, kind: kind || (/^(Usage:|Unknown|User not found|Only |You need|Pick another|Not enough|Please wait|Nobody|You are silenced|This room)/.test(text) ? 'err' : 'info'), ts: Date.now() });
const say = (room, user, text, kind = 'action') => {
  const o = { user, text, kind, ts: Date.now(), role: roleOf(user), xp: xpOf(user) };
  if (kind !== 'sys' && kind !== 'note') db.prepare('insert into msgs(room,user,text,kind,ts) values(?,?,?,?,?)').run(room, user, text, kind, o.ts);
  cast(room, { t: 'msg', room, ...o });
};
const fmt = s => s < 60 ? s + ' sec' : s < 3600 ? Math.round(s / 60) + ' min' : (s / 3600).toFixed(1).replace('.0', '') + ' h';
const seed = str => { let h = 7; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const day = () => new Date().toISOString().slice(0, 10);
const refreshCoins = (...names) => wss.clients.forEach(w => names.includes(w.user) && send(w, { t: 'coins', coins: coins(w.user) }));

function canTarget(room, actor, target) {
  const tr = roleOf(target);
  if (tr === 'staff') return false;
  if (isSA(actor)) return true;
  if (tr === 'admin' || ownerOf(room) === target) return false;
  { const gt = groupRole(room, target); if (gt === 'owner') return false; if (gt === 'mod' && groupRole(room, actor) !== 'owner' && ownerOf(room) !== actor) return false; }
  if (isRoomMod(room, target) && ownerOf(room) !== actor) return isSuper(room, actor) && !isSuper(room, target);   // super mods can act on normal mods, never on the room admin or other super mods
  return true;
}
function speakOk(ws) {
  const mu = db.prepare('select until from mutes where room=? and user=?').get(ws.room, ws.user);
  if (mu && mu.until > Date.now()) { reply(ws, `You are silenced in this room for ${Math.ceil((mu.until - Date.now()) / 60000)} more min.`); return false; }
  const c = cfg(ws.room);
  if (!canMod(ws.room, ws.user) && c.silence_until > Date.now()) { reply(ws, 'This room is silenced right now.'); return false; }
  return true;
}
function moderate(ws, act, t, secs, text) {
  const room = ws.room, u = ws.user, err = e => reply(ws, e);
  if (!room || room.startsWith('dm:')) return err('Moderation works in public rooms only.');
  if (!canMod(room, u)) return err('You need room moderator permission for that.');
  if (act === 'unkick' && !isSA(u)) return err('Only staff and admins can remove suspensions.');
  if ((act === 'mod' || act === 'dmod') && !(ownerOf(room) === u || isSA(u) || isSuper(room, u))) return err('Only the room admin or a super moderator can do that.');
  if ((act === 'smod' || act === 'dsmod') && !(ownerOf(room) === u || isSA(u))) return err('Only the room admin can do that.');
  if (['kick', 'bump', 'ban', 'unban', 'unkick', 'silence', 'unsilence', 'mod', 'dmod', 'smod', 'dsmod'].includes(act)) {
    if (!t || !profile(t)) return err('User not found. Usage: /' + act + ' username');
    if (t === u) return err("You can't do that to yourself.");
    if (['kick', 'bump', 'ban', 'silence'].includes(act) && !canTarget(room, u, t)) return err(`${t} is protected.`);
    if (['kick', 'bump', 'silence'].includes(act) && ![...(members.get(room) || [])].some(w => w.user === t)) return err(`${t} is not in this room. You can only /ban someone who is not here.`);
  }
  const note = (x, k = 'note') => say(room, u, x, k);
  const dur = ms => { const t = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(t / 86400)} days ${Math.floor(t % 86400 / 3600)} hours ${Math.floor(t % 3600 / 60)} minutes ${t % 60} seconds`; };
  const L = n => `${n} [${level(xpOf(n))}]`;
  const LR = linkedRooms(room);   // rooms of the same group: kick / ban work in all of them
  const evict = (rm, ms) => [...(members.get(rm) || [])].filter(w => w.user === t).forEach(w => { members.get(rm).delete(w); w.room = null; send(w, { t: 'kicked', room: rm, by: u, text: ms ? `You have been kicked by ${u}. You are suspended from this chatroom for ${dur(ms)}.` : `You have been banned from this chatroom by ${u}.` }); });
  const suspend = ms => { for (const rm of LR) { db.prepare('insert or replace into bans values(?,?,?,?,?)').run(rm, t, u, Date.now(), ms ? Date.now() + ms : 0); evict(rm, ms); } };
  const s = Math.min(86400, Math.max(1, Math.floor(secs) || 600));
  if (['kick', 'bump', 'ban', 'unban', 'unkick', 'silence'].includes(act)) mhLog(u, t, act, room);
  if (act === 'kick') { suspend(3600e3); note(`${L(t)} was kicked for 1 hour by ${L(u)}`); }
  else if (act === 'bump') { suspend(300e3); note(`${L(t)} was bumped for 5 minutes by ${L(u)}`); }
  else if (act === 'ban') { suspend(0); note(`${L(t)} has been banned by ${L(u)}.`); }
  else if (act === 'unban') { for (const rm of LR) db.prepare('delete from bans where room=? and user=? and until=0').run(rm, t); note(`${t} has been unbanned by ${u}.`); }
  else if (act === 'unkick') { for (const rm of LR) db.prepare('delete from bans where room=? and user=? and until>0').run(rm, t); note(`${L(t)}'s suspension was removed by ${L(u)}`); }
  else if (act === 'silence') { db.prepare('insert or replace into mutes values(?,?,?)').run(room, t, Date.now() + s * 1000); note(`${L(t)} was silenced for ${fmt(s)} by ${L(u)}`); }
  else if (act === 'unsilence') { db.prepare('delete from mutes where room=? and user=?').run(room, t); note(`${L(t)} can talk again (by ${L(u)})`); }
  else if (act === 'silenceall') { setCfg(room, 'silence_until', Date.now() + s * 1000); note(`Chatroom has been silenced for ${s} seconds`); }
  else if (act === 'unsilenceall') { setCfg(room, 'silence_until', 0); note(`Room silence lifted by ${u}`); }
  else if (act === 'lock') { setCfg(room, 'locked', 1); note(`This chatroom has been locked by ${u}.`, 'notel'); }
  else if (act === 'unlock') { setCfg(room, 'locked', 0); note(`This chatroom has been unlocked by ${u}.`, 'notel'); }
  else if (act === 'mod') { db.prepare('insert or ignore into room_mods(room,user) values(?,?)').run(room, t); note(`${t} is now moderator of this chatroom`); castRoomCfg(room); }
  else if (act === 'dmod') {
    if (isSuper(room, t) && !(ownerOf(room) === u || isSA(u))) return err('Only the room admin can remove a super moderator.');
    db.prepare('delete from room_mods where room=? and user=?').run(room, t); note(`${t} is no longer moderator of this room`); castRoomCfg(room);
  }
  else if (act === 'smod') { if (t === ownerOf(room)) return err('That is the room admin.'); db.prepare('insert into room_mods(room,user,super) values(?,?,1) on conflict(room,user) do update set super=1').run(room, t); note(`${L(t)} is now a super moderator (by ${L(u)})`); }
  else if (act === 'dsmod') { db.prepare('update room_mods set super=0 where room=? and user=?').run(room, t); note(`${t} is no longer a super moderator (still a moderator)`); }
  else if (act === 'broadcast') { if (!text) return err('Usage: /broadcast message'); for (const rm of LR) say(rm, u, `${u} Broadcasted 📣 ${text.slice(0, 320)}`, 'notea'); if (LR.length > 1) reply(ws, `Broadcast sent to ${LR.length} rooms of the group.`, 'ok'); }
  else if (act === 'announce') {
    const iv = text ? Math.min(ANN_MAX, Math.max(ANN_MIN, Math.floor(secs) || 300)) : 0;
    setCfg(room, 'announce', text.slice(0, 320)); setCfg(room, 'announce_int', iv); setCfg(room, 'announce_at', Date.now() + iv * 1000);
    if (text) { note(`📣 (Announcement): ${text.slice(0, 320)}`, 'notea'); reply(ws, `This announcement repeats every ${fmt(iv)}. Type /announce off to stop it.`, 'ok'); } else reply(ws, 'Announcement removed.', 'ok');
  }
}

const giftDef = key0 => {
  const nk = String(key0 || '').toLowerCase().replace(/[\s_-]+/g, '');
  return giftDef0(key0) || giftDef0(nk) || (() => { for (const [k, g] of Object.entries(allGifts())) if (k.replace(/[\s_-]/g, '') === nk || String(g.n).toLowerCase().replace(/[\s_-]/g, '') === nk) return giftDef0(k); return null; })();
};
const giftDef0 = key => {
  key = String(key || '').toLowerCase();
  if (GIFTS[key]) return { ...GIFTS[key], key, r: Math.floor(GIFTS[key].c / 2) };
  const g = db.prepare('select * from gifts where key=? and active=1').get(key);
  return g ? { key, n: g.name, c: g.cost, r: g.recv, e: '🎁', img: g.icon } : null;
};
const allGifts = () => { const o = {}; for (const [k, g] of Object.entries(GIFTS)) o[k] = { ...g, r: Math.floor(g.c / 2) };
  for (const g of db.prepare('select * from gifts where active=1 order by ts').all()) o[g.key] = { n: g.name, c: g.cost, r: g.recv, e: '🎁', img: g.icon }; return o; };
const allGiftsAny = key => { if (GIFTS[key]) return GIFTS[key]; const g = db.prepare('select name n,icon img from gifts where key=?').get(key); return g && { ...g, e: '🎁' }; };
const giftIcon = gf => gf.img ? `[g:${gf.img}] ` : gf.e + ' ';
// XP for gifts: [max price, gifts needed, xp earned]. One gift is worth xp/gifts XP, kept as exact fractions (units of 1/4200 XP).
const GIFT_XP = [[5, 100, 2], [10, 20, 4], [20, 40, 10], [40, 30, 15], [100, 50, 30], [300, 60, 40], [500, 70, 70], [1000, 30, 80], [10000, 10, 100], [20000, 10, 120], [100000, 1, 200]]; // never less XP per gift for a pricier gift
const GXU = 4200;
db.exec('create table if not exists gift_xp(user text primary key, u int default 0)');
function giftXp(name, price) {
  const t = GIFT_XP.find(x => price <= x[0]) || GIFT_XP[GIFT_XP.length - 1];
  const units = Math.round(t[2] * GXU / t[1]);
  const row = db.prepare('select u from gift_xp where user=?').get(name);
  const tot = (row?.u || 0) + units, whole = Math.floor(tot / GXU);
  db.prepare('insert into gift_xp(user,u) values(?,?) on conflict(user) do update set u=excluded.u').run(name, tot % GXU);
  if (whole > 0) { addXp(name, whole); wss.clients.forEach(w => { if (w.user === name) send(w, { t: 'xp', xp: xpOf(name) }); }); }
}
const payGift = (from, to, gf, ctx = 'room', room = '') => { const ok = payGift0(from, to, gf, ctx, room); if (ok) { liveGift(room, from, gf.c); try { roomSpend(room, gf.c); roomXp(room, giftXpVal(gf.c)); } catch (e) { console.log('[roomxp]', e.message); } try { giftXp(from, gf.c); giftXp(to, gf.c); } catch (e) { console.log('[giftxp]', e.message); } } return ok; };
const payGift0 = (from, to, gf, ctx = 'room', room = '') => db.transaction(() => {
  const where = ctx === 'dm' ? ' · Private chat' : room ? ' · Room: ' + String(room).slice(0, 40) : '';
  if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(gf.c, from, gf.c).changes) return false;
  const rc = gf.r ?? Math.floor(gf.c / 2);
  db.prepare('update users set coins=coins+? where name=?').run(rc, to);
  db.prepare('insert into gift_inv(user,gift,n) values(?,?,1) on conflict(user,gift) do update set n=n+1').run(to, gf.key || gf.n.toLowerCase());
  const tx = addTx(from, ctx === 'shower' ? 'gs' : 'gift', `Sent ${gf.n} to ${to}${where}`, -gf.c); addTx(to, 'gift', (ctx === 'shower' ? `${gf.n} gift shower from ${from}` : `${gf.n} from ${from}`) + where, rc); setImmediate(() => notify(to, 'rewards', `${from} sent you ${gf.n} (+${rc.toLocaleString()} coins)`));
  const isMig = String(gf.key || gf.n || '').toLowerCase() === 'migmeet' || String(gf.n || '').toLowerCase() === 'migmeet';
  if (isMig) mev(from, 'dm_gift');   // the "Send migmeet gifts" task counts the migmeet gift wherever it is sent
  if (ctx !== 'dm') { mev(from, 'gift_sent'); mev(to, 'gift_recv'); }
  commissionOn(from, gf.c, 'gift', tx.lastInsertRowid);
  return true;
})();
const GCOL = ['#d9342b', '#3aa655', '#1c1c1e', '#e8337a', '#2f6fd6', '#d98a00'];
const gcol = gf => gf.c >= 1000 ? '#d9342b' : gf.c >= 300 ? '#e8337a' : gf.c >= 20 ? '#3aa655' : '#1c1c1e'; // red 1000+, pink 300-999, green 20-299, black 1-19
function giftOne(ws, to, key, note = '') {
  const gf = giftDef(key);
  if (!gf) return reply(ws, `Unknown gift. Try: ${Object.keys(allGifts()).join(', ')}`);
  if (!to || to === ws.user || !profile(to)) return reply(ws, 'Pick another valid user.');
  if (isBlocked(ws.user, to)) return reply(ws, "You can't gift this user.");
  if (!speakOk(ws)) return;
  if (!payGift(ws.user, to, gf, ws.room?.startsWith('dm:') ? 'dm' : 'room', ws.room)) return reply(ws, 'Not enough coins.');
  if (!ws.room?.startsWith('dm:')) try { contestScore(ws.room, 'gift', ws.user, { gift: gf.key, amount: gf.c }); } catch (e) { console.log('[contest]', e.message); }
  say(ws.room, ws.user, `{c:${gcol(gf)}}<<${ws.user} [${level(xpOf(ws.user))}] gives a ${gf.n} ${giftIcon(gf).trim()} to ${to} [${level(xpOf(to))}]${note ? ' -- ' + note : ''}>>`, 'gift');
  reply(ws, `Congratulations for sending gift! You have used ${gf.c} coins and your estimated remaining balance after gifting will be ${coins(ws.user)} coins.`, 'ok');
  refreshCoins(ws.user, to);
}
const showerAt = new Map();
function shower(ws, key) {
  const gf = giftDef(key);
  if (!gf) return reply(ws, `Unknown gift. Try: ${Object.keys(allGifts()).join(', ')}`);
  const to = [...new Set([...(members.get(ws.room) || [])].map(w => w.user))].filter(n => n !== ws.user && !isBlocked(ws.user, n));
  if (!to.length) return reply(ws, 'Nobody else is here to receive it.');
  const wait = 10e3 - (Date.now() - (showerAt.get(ws.user) || 0));
  if (wait > 0) return reply(ws, `Please wait ${Math.ceil(wait / 1000)} more seconds before sending another gift shower.`);
  if (coins(ws.user) < gf.c * to.length) return reply(ws, `You need ${gf.c * to.length} coins to send ${gf.n} to ${to.length} members.`);
  showerAt.set(ws.user, Date.now());
  let sent = 0;
  to.forEach(n => { if (payGift(ws.user, n, gf, 'shower', ws.room)) try { sent++; contestScore(ws.room, 'gift', ws.user, { gift: gf.key, amount: gf.c }); } catch (e) { console.log('[contest]', e.message); } });
  if (sent) addTx(ws.user, 'gift', `${ws.room} · ${gf.n} gift shower (${sent} members)`, -gf.c * sent);
  const shown = to.length > 8 ? to.slice(0, 8).join(', ') + ` and ${to.length - 8} others` : to.join(', ');
  say(ws.room, ws.user, `{c:${gcol(gf)}}<< 🎆 *GIFT SHOWER* ${ws.user} [${level(xpOf(ws.user))}] gives a ${gf.n} ${giftIcon(gf).trim()} to ${shown}! Hurray! >>`, 'gift');
  reply(ws, `Congratulations for sending gift! You have used ${gf.c * to.length} coins and your estimated remaining balance after gifting will be ${coins(ws.user)} coins.`, 'ok');
  refreshCoins(ws.user, ...to);
}
function friendAct(ws, n) {
  const u = ws.user;
  if (!n || n === u || !profile(n)) return reply(ws, 'Usage: /f username');
  const st = fstate(u, n);
  if (st === 'none') { db.prepare("insert into friends values(?,?,'pending')").run(u, n); if (db.prepare('select verified from users where name=?').get(n)?.verified) grantAct(u, 'follow', n); return reply(ws, `You follow ${n} now. If they follow you back, you become friends.`); }
  if (st === 'incoming') { db.prepare("update friends set status='accepted' where a=? and b=?").run(n, u); return reply(ws, `You and ${n} are now friends!`); }
  reply(ws, st === 'friends' ? `You and ${n} are already friends.` : `You already follow ${n}.`);
}
function flames(a, b) {
  const x = [...a.toLowerCase().replace(/[^a-z]/g, '')], y = [...b.toLowerCase().replace(/[^a-z]/g, '')];
  for (const ch of [...x]) { const i = y.indexOf(ch); if (i > -1) { y.splice(i, 1); x.splice(x.indexOf(ch), 1); } }
  const n = x.length + y.length || 1, F = ['Friends', 'Lovers', 'Affection', 'Marriage', 'Enemies', 'Family']; let i = 0;
  while (F.length > 1) { i = (i + n - 1) % F.length; F.splice(i, 1); }
  return F[0];
}
const set = x => new Set(x.split(' '));
const ACT_REQ = set('slap boo cmon comfort congrat french glare hold pinch poke handball snuggle ruffle warn1 chase compliment duel fistbump handshake pat punch rescue surprise tease tickle whisper');
const ACT_SOLO = set('sick caff doh drunk eek happy hiccup hmm honor howl hum joy lag mmm goal win go yawn champion winner offside gold frenzy record snore wohoo worthy shmoo kickgoal freekick ponder bounce cartwheel dab disco drumroll hop jump meditate moonwalk ninja pirate rage robot rock skip sparkle spin stomp stretch victory volcano waddle yoga zombie zoom');
const ACT_OPT = set('shy wink sorry agree apologize argh bark bearhug beg beer blink blowk blush bored bow brb burp cheer chicken chuckle confuse cringe cry drool duck eh embrace faint fart firebreath flirt frown gasp gee giggle gn greet grin groan hfive hug kiss laugh listen loser love martian miss wave spit relax smile thank shiver challenge luck seduce stare salute worship welcome red yellow lose cheers shrug spock purr whop sigh squirt nod warn airkiss applaud boop celebrate clap crown cuddle dance facepalm flex highfive kneel magic motivate party peace pray roar salsa scream selfie shake singalong sneak superhero swoon think thumbsup toast trip whistle');
const EMO = { kiss: '😘', hug: '🤗', bearhug: '🤗', wave: '👋', cry: '😢', laugh: '😂', giggle: '🤭', wink: '😉', shy: '😳', blush: '😊', smile: '😄', grin: '😁', love: '❤️', clap: '👏', applaud: '👏', cheer: '🎉', party: '🥳', dance: '💃', slap: '🖐️', punch: '👊', poke: '👉', highfive: '🙌', hfive: '🙌', fistbump: '🤜', handshake: '🤝', pray: '🙏', sorry: '🙏', thumbsup: '👍', yawn: '🥱', snore: '😴', sick: '🤒', drunk: '🥴', beer: '🍺', toast: '🥂', cheers: '🥂', salute: '🫡', crown: '👑', winner: '🏆', champion: '🏆', victory: '✌️', peace: '☮️', rage: '😡', scream: '😱', roar: '🦁', robot: '🤖', ninja: '🥷', zombie: '🧟', disco: '🪩', rock: '🤘', yoga: '🧘', meditate: '🧘', think: '🤔', hmm: '🤔', shrug: '🤷', facepalm: '🤦', flex: '💪', magic: '✨', sparkle: '✨', selfie: '🤳' };
const ACTV = {
  wink: ['winks suggestively to {t}. Oooo', 'winks suggestively. Oooo'], sorry: ['apologizes to {t}', 'apologizes'], sick: [null, 'is not feeling well'],
  slap: ['slap {t} across the face. Ouch!', 'slaps the air'], agree: ['agrees with {t}', 'agrees'], shy: ['shy away from {t}', 'is feeling shy'],
  kiss: ['gives {t} a sweet kiss', 'blows a kiss'], hug: ['gives {t} a warm hug', 'needs a hug'], bearhug: ['gives {t} a big bear hug', 'wants a bear hug'],
  wave: ['waves at {t}', 'waves hello'], cry: ['cries on {t}\'s shoulder', 'is crying'], laugh: ['laughs at {t}', 'laughs out loud'], giggle: ['giggles at {t}', 'giggles'],
  blush: ['blushes at {t}', 'blushes'], smile: ['smiles at {t}', 'smiles'], grin: ['grins at {t}', 'grins'], love: ['loves {t}', 'is in love'],
  poke: ['pokes {t}', 'pokes around'], punch: ['punches {t}. Ouch!', 'throws a punch'], pinch: ['pinches {t}', 'pinches'], tickle: ['tickles {t}', 'tickles'],
  pat: ['pats {t} on the head', 'pats'], cheer: ['cheers for {t}', 'cheers'], thank: ['thanks {t}', 'says thank you'], bow: ['bows to {t}', 'bows'],
  yawn: [null, 'yawns'], happy: [null, 'is feeling happy'], drunk: [null, 'is drunk'], brb: ['will be right back, {t}', 'will be right back'], gn: ['says good night to {t}', 'says good night'],
  dance: ['dances with {t}', 'dances'], flirt: ['flirts with {t}', 'flirts'], stare: ['stares at {t}', 'stares'], salute: ['salutes {t}', 'salutes'],
};
Object.assign(ACTV, {
  apologize: ['apologizes to {t}', 'apologizes'], argh: ['is frustrated with {t}. ARGHHH!', 'is frustrated. ARGHHH!'], bark: ['barks playfully at {t}', 'barks playfully'],
  bearhug: ['gives {t} a great, big, bone-crushing bearhug!', 'wants a great, big bearhug!'], beg: ["begs at {t}'s feet", 'begs on their knees'],
  beer: ['looks at {t}, pointing to the door, suggesting that it is pub time', 'suggests that it is pub time'], blink: ['blink at {t} in disbelief!', 'blinks in disbelief!'],
  blowk: ['blows a kiss to {t}', 'blows a kiss'], blush: ['turns away from {t} and blushes', 'blushes'], boo: ["runs up behind {t} and screams 'BOOO!'", null],
  cheers: ['raises a cheer for {t}. Go for gold!', 'raises a cheer. Go for gold!'], gold: [null, 'won a gold medal! Congratulations!'],
  frenzy: [null, '=The crowd goes into a frenzy cheering for {u}'], record: [null, 'set a new world record!'], snore: [null, 'fell asleep and started snoring loudly. Bzzzz...'],
  wohoo: [null, "lets out an energetic, 'WOO HOO!'"], worthy: [null, "bows to the ground screaming, 'I'M NOT WORTHY!'"], kickgoal: [null, 'kicks a goal for the team!'],
  freekick: [null, 'is a free-kick specialist'], bounce: [null, 'bounces around the room with excitement'], cartwheel: [null, 'performs a spectacular cartwheel'],
  clap: ['claps loudly for {t}', 'claps loudly'], happy: [null, "can't resist smiling happily"], hiccup: [null, 'hiccups'], hmm: [null, 'humms and umms in deep thoughts'],
  hold: ['holds {t} lovingly', null], honor: [null, 'is extremely honored'], compliment: ['gives {t} a wonderful compliment', null], crown: ['crowns {t} ruler of the room', null],
  cuddle: ['cuddles up with {t}', null], dab: [null, 'hits a perfect dab'], howl: [null, 'lets loose a blood curdling howl at the moon. Hoooowwwll!'],
  hug: ['gives {t} a big hug', 'needs a hug'], kiss: ['kisses {t}', 'blows a kiss'], laugh: ['laughs at {t}', 'laughs out loud'], dance: ['invites {t} to dance', 'dances'],
  disco: [null, 'lights up the room with disco moves'], drumroll: [null, 'starts a dramatic drum roll...'], handshake: ['shakes hands with {t}', null],
  listen: ['looks at {t}, listening intently', 'listens intently'], loser: ["points at {t} and yells 'Loser!'", null], love: ['whispers to {t} sweet words of love', 'is in love'],
  highfive: ['gives {t} a mighty high five', 'raises a hand for a high five'], hop: [null, 'hops around happily'], jump: [null, 'jumps for joy'],
  magic: ['performs a magic trick for {t} ✨', null], miss: ['is very happy to see {t} again', 'misses everyone'], mmm: [null, 'drools. Mmmmm....'],
  wave: ['is waving at {t}', 'is waving'], poke: ['pokes {t} in the ribs.', 'pokes around'], spit: ['spits on {t}!', 'spits'],
  meditate: [null, 'closes their eyes and meditates peacefully'], motivate: ['motivates {t} to keep going!', null], pirate: [null, "shouts, 'Ahoy, MigMeet mateys!'"],
  robot: [null, 'performs the robot dance'], goal: [null, 'scores GOALLLLLLLLLLLLL!'], relax: ['tells {t} to relax', 'relaxes'], smile: ['smiles happily at {t}', 'smiles happily'],
  thank: ['thanks {t} wholeheartedly. Thank you!', 'says thank you'], win: [null, "screams, 'I won the battle!'"], selfie: ['takes a selfie with {t}', null],
  skip: [null, 'skips happily around the room'], sparkle: [null, 'sparkles like a MigMeet star ✨'], spin: [null, 'spins around until everything is dizzy'],
  go: [null, 'cheers for the MigMeet contest team. Go team, go!'], challenge: ['challenges {t} to a MigMeet contest battle', 'is ready for a challenge'],
  luck: ['wishes {t} good luck in the MigMeet contest!', 'wishes everyone good luck in the MigMeet contest!'], salute: ['gives {t} a smart salute', 'salutes'],
  surprise: ['jumps out and surprises {t}!', null], victory: [null, 'strikes a glorious victory pose!'], zoom: [null, 'zooms around the room at lightning speed!'],
  whistle: ['whistles appreciatively at {t}', null], winner: [null, 'wonders who will win this MigMeet contest'], welcome: ['warmly welcomes {t} to the MigMeet world', 'welcomes everyone'],
  offside: [null, "scores a goal, but after the referee's consideration, it's offside. Boo!"], lose: ['lost to {t} in the MigMeet battle. Better luck next time!', 'lost the battle. Better luck next time!'],
});
for (const k of 'crown cuddle magic motivate selfie whistle'.split(' ')) ACT_REQ.add(k);
for (const k of Object.keys(ACTV)) if (!ACT_REQ.has(k) && !ACT_SOLO.has(k) && !ACT_OPT.has(k)) ACT_OPT.add(k);
const SONGS = ["Under a lantern sky we walk, the river hums along, and every star leans in to hear our little midnight song",
  "Oh the rain taps on my window like a drummer keeping time, and the whole wide world is dancing to a gentle rhyme",
  "Come along, come along, to the place where the sunrise grows, we will chase the golden morning wherever the wind blows",
  "Tea is warm and the night is long, so let us sing a silly tune, la la la under the paper-white moon",
  "Hey hey, a new day is calling, shake the sleep from your shoes, we got laughter in our pockets and nothing left to lose",
  "Mango sun and monsoon breeze, a rickshaw bell rings by, we sing it loud, we sing it proud, beneath the open sky",
  "Little boat on a silver stream, carry my worries away, I will whistle you a melody to brighten up the day"];
app.get('/api/commands', auth, (q, r) => r.json({ optional: [...ACT_OPT], required: [...ACT_REQ], solo: [...ACT_SOLO] }));


// ---------- Lucky Packet: /packet <total> <people> drops coins in a room, /grab takes a random share. Unclaimed coins return after 5 minutes. ----------
const packets = new Map(); let packetId = 0;
function dropPacket(ws, total, n) {
  const room = ws.room, u = ws.user;
  if (room.startsWith('dm:')) return reply(ws, 'Lucky packets work in public rooms only.');
  total = Math.floor(total); n = Math.floor(n);
  if (!(n >= 2 && n <= 30)) return reply(ws, 'Usage: /packet <coins> <people>   (2 to 30 people)');
  if (!(total >= n * 10 && total <= 1e7)) return reply(ws, `Total must be at least ${n * 10} coins (10 per person) and at most 10,000,000.`);
  if (!speakOk(ws)) return;
  if (!db.transaction(() => { if (!db.prepare('update users set coins=coins-? where name=? and coins>=?').run(total, u, total).changes) return false; addTx(u, 'other', `Lucky Packet in ${room}`, -total); return true; })()) return reply(ws, 'Not enough coins.');
  const pk = { id: ++packetId, room, from: u, left: total, n, got: new Set() }; packets.set(pk.id, pk);
  pk.timer = setTimeout(() => {
    packets.delete(pk.id);
    if (pk.left > 0) { db.prepare('update users set coins=coins+? where name=?').run(pk.left, u); addTx(u, 'other', 'Lucky Packet refund', pk.left); pushCoins(u); say(room, u, `🧧 The Lucky Packet expired. ${pk.left} unclaimed coins went back to ${u}.`, 'sys'); }
  }, 5 * 60e3);
  pk.timer.unref?.();
  pushCoins(u);
  say(room, u, `🧧 dropped a Lucky Packet: ${total} coins for ${n} people! Type /grab`, 'gift');
}
function grabPacket(ws) {
  const room = ws.room, u = ws.user;
  const pk = [...packets.values()].reverse().find(x => x.room === room && x.n > x.got.size && !x.got.has(u) && x.from !== u);
  if (!pk) return reply(ws, 'No Lucky Packet to grab right now.');
  const remaining = pk.n - pk.got.size;
  const amt = remaining === 1 ? pk.left : 1 + Math.floor(Math.random() * Math.max(1, Math.min(pk.left - remaining, Math.floor(2 * pk.left / remaining) - 1)));
  pk.got.add(u); pk.left -= amt;
  db.prepare('update users set coins=coins+? where name=?').run(amt, u); addTx(u, 'other', `Lucky Packet from ${pk.from}`, amt); pushCoins(u);
  say(room, u, `🧧 grabbed ${amt} coins from ${pk.from}'s Lucky Packet!${pk.got.size >= pk.n ? ' (all taken)' : ''}`, 'gift');
  if (pk.got.size >= pk.n) { clearTimeout(pk.timer); packets.delete(pk.id); }
}

// =====================================================================================================
// mig33-style features: Groups, bigger rooms by level, repeating /announce, group /broadcast, /invite,
// /description, gift commands + ratings, verified artists (live chat), friend referrals, level perks
// =====================================================================================================
db.exec(`create table if not exists grp(id integer primary key, name text, descr text default '', owner text, type text default 'public', ts int);
create unique index if not exists grp_name on grp(lower(name));
create table if not exists grp_members(gid int, user text, role text default 'member', ts int, by text default '', primary key(gid,user));
create table if not exists grp_rooms(room text primary key, gid int, by text, ts int);
create table if not exists gift_rate(gift text, user text, rate int, ts int, primary key(gift,user));
create table if not exists referrals(invitee text primary key, inviter text, ts int, paid int default 0, note text default '');
create table if not exists artists(user text primary key, title text default '', ts int);
create table if not exists perk_claimed(user text, k text, ts int, primary key(user,k))`);
for (const a of ['alter table room_cfg add column announce_int int default 0', 'alter table room_cfg add column announce_at int default 0', 'alter table room_cfg add column live int default 0', "alter table room_cfg add column live_title text default ''", 'alter table room_cfg add column live_at int default 0']) { try { db.exec(a); } catch {} }

// ---------- limits by level (like mig33: the owner's migLevel decides how much a group / room can hold) ----------
const GRP_MIN_LV = 20, GRP_MOD_LV = 10;
const GRP_MAX = [[20, 1], [30, 2], [40, 3], [50, 5], [60, 8], [80, 12], [100, 20]];       // groups one person can own
const GRP_ROOMS = [[20, 1], [30, 2], [40, 3], [50, 4], [60, 6], [80, 8], [100, 10]];      // chat rooms a group can link
const GRP_MODS = [[20, 3], [30, 5], [40, 8], [50, 12], [60, 16], [80, 20], [100, 30]];    // moderators a group can have
const tier = (L, t) => { let v = 0; for (const [m, n] of t) if (L >= m) v = n; return v; };
const effLv = n => isSA(n) ? 1000 : lvOf(n);
const ROOM_CAP_BASE = 25, ROOM_CAP_MAX = 100, ROOM_CAP_STEP = 2;
const roomCapFor = row => {   // people allowed in a room: set by staff, else grows with the owner's level (25 at level 20, +2 per level, 100 at most)
  if (!row) return 0; if (row.cap > 0) return row.cap;
  if (row.cat === 'official' || row.cat === 'game' || !row.owner || isSA(row.owner) || gameOf(row.name)) return ROOM_CAP_MAX;   // every room has a space limit (staff can set another one)
  return Math.min(ROOM_CAP_MAX, ROOM_CAP_BASE + Math.max(0, lvOf(row.owner) - GRP_MIN_LV) * ROOM_CAP_STEP);
};
const groupOfRoom = room => db.prepare('select g.* from grp g join grp_rooms r on r.gid=g.id where r.room=?').get(room);
const groupRole = (room, u) => { const g = groupOfRoom(room); if (!g) return null; if (g.owner === u) return 'owner'; return db.prepare("select 1 from grp_members where gid=? and user=? and role='mod'").get(g.id, u) ? 'mod' : null; };
const linkedRooms = room => { const g = groupOfRoom(room); return g ? db.prepare('select room from grp_rooms where gid=?').all(g.id).map(x => x.room) : [room]; };
const grpOut = g => ({ id: g.id, name: g.name, descr: g.descr, type: g.type, owner: g.owner, members: db.prepare("select count(*) n from grp_members where gid=? and role in ('member','mod')").get(g.id).n + 1, rooms: db.prepare('select count(*) n from grp_rooms where gid=?').get(g.id).n });
const grpRoleOf = (g, u) => g.owner === u ? 'owner' : (db.prepare('select role from grp_members where gid=? and user=?').get(g.id, u)?.role || null);
const grpMgr = (g, u) => { const r = grpRoleOf(g, u); return r === 'owner' || r === 'mod' || isSA(u); };
const refreshGrpRooms = g => db.prepare('select room from grp_rooms where gid=?').all(g.id).forEach(x => { try { castRoomCfg(x.room); } catch {} });

// ---------- Cricket scores: staff and admins keep the scoreboard up to date; every user sees it on the home page ----------
db.exec(`create table if not exists cricket(id integer primary key autoincrement, title text, t1 text, s1 text default '', t2 text, s2 text default '', status text default '', note text default '', live int default 0, ts int, by text)`);
try { db.exec("alter table cricket add column ext text default ''"); } catch {}
const kvGet = k => db.prepare('select v from kv where k=?').get(k)?.v || '';
const kvSet = (k, v) => db.prepare('insert into kv(k,v) values(?,?) on conflict(k) do update set v=excluded.v').run(k, v);
const crKey = () => (process.env.CRICKET_API_KEY || kvGet('cricket_api_key') || '').trim();
const CR = { last: 0, err: '', n: 0, hits: '' };
// Automatic live scores from the CricketData.org API (free plan = 100 hits a day, so we ask once every 15 minutes).
async function crSync() {
  const key = crKey(); if (!key) return;
  try {
    const x = await fetch((process.env.CRICKET_API_BASE || 'https://api.cricapi.com/v1') + '/currentMatches?offset=0&apikey=' + encodeURIComponent(key), { signal: AbortSignal.timeout(10000) });
    const d = await x.json();
    if (d.status !== 'success' || !Array.isArray(d.data)) { CR.err = String(d.reason || d.status || 'Bad response').slice(0, 120); CR.last = Date.now(); return; }
    const sc = (m, team) => (m.score || []).filter(i => String(i.inning || '').toLowerCase().startsWith(String(team).toLowerCase())).map(i => `${i.r}/${i.w}${i.o != null ? ` (${i.o})` : ''}`).join(' & ');
    const now = Date.now(), seen = [];
    const rows = d.data.filter(m => m && m.id && Array.isArray(m.teams) && m.teams.length >= 2 && m.matchStarted).filter(m => !m.matchEnded || now - Date.parse(m.dateTimeGMT || m.date || 0) < 36 * 3600e3);
    rows.sort((a, b) => (/bangladesh/i.test(JSON.stringify(b.teams)) ? 1 : 0) - (/bangladesh/i.test(JSON.stringify(a.teams)) ? 1 : 0) || (a.matchEnded ? 1 : 0) - (b.matchEnded ? 1 : 0));
    for (const m of rows.slice(0, 8)) {
      const [t1, t2] = m.teams, ext = 'cd:' + m.id, live = m.matchEnded ? 0 : 1;
      const v = [String(m.name || '').slice(0, 60), String(t1).slice(0, 30), sc(m, t1).slice(0, 30), String(t2).slice(0, 30), sc(m, t2).slice(0, 30), String(m.status || '').slice(0, 120), String(m.matchType || '').toUpperCase().slice(0, 20), live, now];
      seen.push(ext);
      if (!db.prepare("update cricket set title=?,t1=?,s1=?,t2=?,s2=?,status=?,note=?,live=?,ts=?,by='auto' where ext=?").run(...v, ext).changes) db.prepare("insert into cricket(title,t1,s1,t2,s2,status,note,live,ts,by,ext) values(?,?,?,?,?,?,?,?,?,'auto',?)").run(...v, ext);
    }
    // an automatic match that is no longer in the feed is no longer live
    for (const o of db.prepare("select id,ext from cricket where ext!='' and live=1").all()) if (!seen.includes(o.ext)) db.prepare('update cricket set live=0 where id=?').run(o.id);
    db.prepare("delete from cricket where ext!='' and ts<?").run(now - 4 * 86400e3);
    CR.err = ''; CR.last = now; CR.n = rows.length; CR.hits = d.info ? `${d.info.hitsToday}/${d.info.hitsLimit}` : '';
  } catch (e) { CR.err = String(e.message || e).slice(0, 120); CR.last = Date.now(); }
}
setTimeout(crSync, 20000); setInterval(crSync, 15 * 60e3);
const crOut = x => ({ id: x.id, title: x.title, t1: x.t1, s1: x.s1, t2: x.t2, s2: x.s2, status: x.status, note: x.note, live: !!x.live, ts: x.ts });
app.get('/api/cricket', auth, ok((q, r) => {
  r.json({ list: db.prepare('select * from cricket where live=1 or ts>? order by live desc, ts desc limit 12').all(Date.now() - 4 * 86400e3).map(crOut) });
}));
app.get('/api/admin/cricket', auth, ok((q, r) => {
  if (!isSA(q.user)) return bad(r, 'Only staff and admins can use this.', 403);
  r.json({ list: db.prepare('select * from cricket order by live desc, ts desc limit 60').all().map(crOut) });
}));
app.get('/api/admin/cricket/feed', auth, ok((q, r) => {
  if (!isSA(q.user)) return bad(r, 'Only staff and admins can use this.', 403);
  const k = crKey(); r.json({ on: !!k, source: process.env.CRICKET_API_KEY ? 'server setting' : k ? 'admin panel' : '', tail: k ? '…' + k.slice(-4) : '', last: CR.last, err: CR.err, n: CR.n, hits: CR.hits, canSet: roleOf(q.user) === 'staff' });
}));
app.post('/api/admin/cricket/feed', auth, ok(async (q, r) => {
  if (roleOf(q.user) !== 'staff') return bad(r, 'Only staff can change the API key.', 403);
  const k = String(q.body?.key || '').trim();
  if (k && !/^[A-Za-z0-9-]{16,64}$/.test(k)) return bad(r, 'That does not look like a CricketData API key.');
  kvSet('cricket_api_key', k); alog(q.user, 'cricket', k ? 'cricket-key-set' : 'cricket-key-clear', '');
  if (k) await crSync(); r.json({ ok: true, err: CR.err, n: CR.n });
}));
app.post('/api/admin/cricket', auth, ok((q, r) => {
  if (!isSA(q.user)) return bad(r, 'Only staff and admins can use this.', 403);
  const b = q.body || {}, c = (k, n) => String(b[k] || '').trim().slice(0, n);
  const title = c('title', 60), t1 = c('t1', 30), t2 = c('t2', 30);
  if (!t1 || !t2) return bad(r, 'Enter both team names.');
  const v = [title, t1, c('s1', 30), t2, c('s2', 30), c('status', 120), c('note', 160), b.live ? 1 : 0, Date.now(), q.user];
  if (+b.id > 0) { if (!db.prepare('update cricket set title=?,t1=?,s1=?,t2=?,s2=?,status=?,note=?,live=?,ts=?,by=? where id=?').run(...v, +b.id).changes) return bad(r, 'Match not found.', 404); alog(q.user, `${t1} v ${t2}`, 'cricket-edit', c('status', 100)); return r.json({ ok: true, id: +b.id }); }
  const id = db.prepare('insert into cricket(title,t1,s1,t2,s2,status,note,live,ts,by) values(?,?,?,?,?,?,?,?,?,?)').run(...v).lastInsertRowid;
  alog(q.user, `${t1} v ${t2}`, 'cricket-add', ''); r.json({ ok: true, id });
}));
app.delete('/api/admin/cricket/:id', auth, ok((q, r) => {
  if (!isSA(q.user)) return bad(r, 'Only staff and admins can use this.', 403);
  db.prepare('delete from cricket where id=?').run(+q.params.id); r.json({ ok: true });
}));

// ---------- Pages: follow-only pages (like a brand, club or creator page). The owner posts, everyone else follows. ----------
db.exec(`create table if not exists pg_page(id integer primary key autoincrement, name text, descr text default '', cat text default '', owner text, ts int);
create unique index if not exists pg_page_name on pg_page(lower(name));
create table if not exists pg_follow(pid int, user text, ts int, primary key(pid,user));
create table if not exists pg_post(id integer primary key autoincrement, pid int, text text, ts int, by text)`);
const PG_CATS = ['Community', 'Entertainment', 'Sports', 'News', 'Business', 'Music', 'Education', 'Other'];
const pgOut = (p, u) => ({ id: p.id, name: p.name, descr: p.descr, cat: p.cat, owner: p.owner, ts: p.ts, followers: db.prepare('select count(*) n from pg_follow where pid=?').get(p.id).n, following: !!db.prepare('select 1 from pg_follow where pid=? and user=?').get(p.id, u), own: p.owner === u });
const pgGet = (r, id) => { const p = db.prepare('select * from pg_page where id=?').get(+id); if (!p) { bad(r, 'Page not found.', 404); return null; } return p; };
app.get('/api/pages', auth, ok((q, r) => {
  const u = q.user, qs = String(q.query?.q || '').trim().toLowerCase().slice(0, 30), L = effLv(u);
  const mine = db.prepare('select p.* from pg_page p where p.owner=? or exists(select 1 from pg_follow f where f.pid=p.id and f.user=?) order by p.ts desc limit 100').all(u, u).map(p => pgOut(p, u));
  const ids = new Set(mine.map(p => p.id));
  const discover = db.prepare('select * from pg_page order by ts desc limit 200').all().filter(p => !ids.has(p.id) && (!qs || p.name.toLowerCase().includes(qs) || p.descr.toLowerCase().includes(qs))).map(p => pgOut(p, u)).sort((a, b) => b.followers - a.followers).slice(0, 40);
  const owned = db.prepare('select count(*) n from pg_page where owner=?').get(u).n;
  r.json({ mine, discover, cats: PG_CATS, create: { minLv: GRP_MIN_LV, ok: L >= GRP_MIN_LV, owned, max: isSA(u) ? 20 : 2 } });
}));
app.get('/api/pages/:id', auth, ok((q, r) => {
  const p = pgGet(r, q.params.id); if (!p) return;
  r.json({ ...pgOut(p, q.user), canDelete: p.owner === q.user || isSA(q.user), posts: db.prepare('select id,text,ts from pg_post where pid=? order by id desc limit 40').all(p.id) });
}));
app.post('/api/pages', auth, ok((q, r) => {
  const u = q.user, b = q.body || {};
  if (effLv(u) < GRP_MIN_LV) return bad(r, `Creating a page unlocks at Level ${GRP_MIN_LV}.`, 403);
  const name = String(b.name || '').trim().replace(/\s+/g, ' '), descr = String(b.descr || '').trim().slice(0, 200), cat = PG_CATS.includes(b.cat) ? b.cat : 'Other';
  if (name.length < 3 || name.length > 30) return bad(r, 'Page name must be 3–30 characters.');
  if (AB_BAD.test(name + ' ' + descr) || AB_LINK.test(name + ' ' + descr)) return bad(r, 'That name or description is not allowed.');
  if (db.prepare('select count(*) n from pg_page where owner=?').get(u).n >= (isSA(u) ? 20 : 2)) return bad(r, 'You have reached the page limit.');
  if (db.prepare('select 1 from pg_page where lower(name)=lower(?)').get(name)) return bad(r, 'A page with that name already exists.');
  const id = db.prepare('insert into pg_page(name,descr,cat,owner,ts) values(?,?,?,?,?)').run(name, descr, cat, u, Date.now()).lastInsertRowid;
  r.json({ ok: true, id });
}));
app.post('/api/pages/:id/follow', auth, ok((q, r) => {
  const p = pgGet(r, q.params.id); if (!p) return;
  if (p.owner === q.user) return bad(r, 'You own this page.');
  if (db.prepare('delete from pg_follow where pid=? and user=?').run(p.id, q.user).changes) return r.json({ following: false });
  db.prepare('insert into pg_follow(pid,user,ts) values(?,?,?)').run(p.id, q.user, Date.now()); r.json({ following: true });
}));
app.post('/api/pages/:id/post', auth, ok((q, r) => {
  const p = pgGet(r, q.params.id); if (!p) return;
  if (p.owner !== q.user && !isSA(q.user)) return bad(r, 'Only the page owner can post here.', 403);
  const text = String(q.body?.text || '').trim().slice(0, 1000);
  if (text.length < 2) return bad(r, 'Write something first.');
  if (AB_BAD.test(text) && !isSA(q.user)) return bad(r, 'That post contains words that are not allowed.');
  const last = db.prepare('select ts from pg_post where pid=? order by id desc limit 1').get(p.id);
  if (last && Date.now() - last.ts < 10e3) return bad(r, 'Please wait a few seconds between posts.', 429);
  const id = db.prepare('insert into pg_post(pid,text,ts,by) values(?,?,?,?)').run(p.id, text, Date.now(), q.user).lastInsertRowid;
  for (const f of db.prepare('select user from pg_follow where pid=? limit 500').all(p.id)) notify(f.user, 'social', `${p.name}: ${text.slice(0, 90)}`, 'page:' + p.id);
  r.json({ ok: true, id });
}));
app.post('/api/pages/:id/delpost', auth, ok((q, r) => {
  const p = pgGet(r, q.params.id); if (!p) return;
  if (p.owner !== q.user && !isSA(q.user)) return bad(r, 'Not allowed.', 403);
  db.prepare('delete from pg_post where id=? and pid=?').run(+q.body?.pid, p.id); r.json({ ok: true });
}));
app.post('/api/pages/:id/delete', auth, ok((q, r) => {
  const p = pgGet(r, q.params.id); if (!p) return;
  if (p.owner !== q.user && !isSA(q.user)) return bad(r, 'Not allowed.', 403);
  db.prepare('delete from pg_post where pid=?').run(p.id); db.prepare('delete from pg_follow where pid=?').run(p.id); db.prepare('delete from pg_page where id=?').run(p.id);
  if (p.owner !== q.user) alog(q.user, p.owner, 'page-delete', p.name); r.json({ ok: true });
}));

app.get('/api/groups', auth, ok((q, r) => {
  const u = q.user, L = effLv(u), qs = String(q.query?.q || '').trim().toLowerCase();
  const mine = db.prepare("select g.* from grp g where g.owner=? or exists(select 1 from grp_members m where m.gid=g.id and m.user=? and m.role in ('member','mod','pending')) order by g.ts desc").all(u, u).map(g => ({ ...grpOut(g), role: grpRoleOf(g, u) }));
  const invites = db.prepare("select g.id,g.name,m.by from grp_members m join grp g on g.id=m.gid where m.user=? and m.role='invited' order by m.ts desc").all(u);
  const ids = new Set(mine.map(g => g.id));
  const discover = db.prepare('select * from grp order by ts desc limit 200').all().filter(g => !ids.has(g.id) && (!qs || g.name.toLowerCase().includes(qs) || g.descr.toLowerCase().includes(qs))).map(grpOut).sort((a, b) => b.members - a.members).slice(0, 40);
  const owned = db.prepare('select count(*) n from grp where owner=?').get(u).n, maxG = isSA(u) ? 20 : tier(L, GRP_MAX);
  r.json({ mine, invites, discover, create: { minLv: GRP_MIN_LV, ok: L >= GRP_MIN_LV, owned, max: maxG } });
}));
app.get('/api/groups/:id', auth, ok((q, r) => {
  const g = db.prepare('select * from grp where id=?').get(+q.params.id); if (!g) return bad(r, 'Group not found', 404);
  const u = q.user, role = grpRoleOf(g, u), mgr = grpMgr(g, u), OL = effLv(g.owner);
  if (g.type === 'private' && !role && !isSA(u)) return r.json({ id: g.id, name: g.name, descr: g.descr, type: g.type, owner: g.owner, role: null, locked: true });
  const mem = db.prepare("select user,role from grp_members where gid=? and role in ('member','mod') order by role desc, ts limit 300").all(g.id).map(x => ({ user: x.user, role: x.role, level: lvOf(x.user) }));
  const rooms = db.prepare('select room from grp_rooms where gid=?').all(g.id).map(x => ({ room: x.room, count: roomNamesV(x.room).size }));
  const mods = mem.filter(x => x.role === 'mod').length;
  const out = { ...grpOut(g), role, mgr, ts: g.ts, member: [{ user: g.owner, role: 'owner', level: lvOf(g.owner) }, ...mem], roomsList: rooms,
    limits: { rooms: rooms.length, roomMax: isSA(g.owner) ? 10 : tier(OL, GRP_ROOMS), mods, modMax: isSA(g.owner) ? 30 : tier(OL, GRP_MODS), modLv: GRP_MOD_LV } };
  if (mgr) {
    out.pending = db.prepare("select user from grp_members where gid=? and role='pending'").all(g.id).map(x => x.user);
    out.mine = db.prepare('select name from rooms where owner=? and name not in (select room from grp_rooms)').all(u).map(x => x.name).filter(n => !gameOf(n));
  }
  r.json(out);
}));
app.post('/api/groups', auth, ok((q, r) => {
  const u = q.user, L = effLv(u);
  if (L < GRP_MIN_LV) return bad(r, `Creating a group unlocks at Level ${GRP_MIN_LV}.`, 403);
  const name = String(q.body?.name || '').trim().replace(/\s+/g, ' '), descr = String(q.body?.descr || '').trim().slice(0, 200), type = ['public', 'private', 'approval'].includes(q.body?.type) ? q.body.type : 'public';
  if (!/^[A-Za-z0-9 ._-]{3,24}$/.test(name)) return bad(r, 'Group name: 3–24 characters (letters, numbers, space . _ -)');
  const maxG = isSA(u) ? 20 : tier(L, GRP_MAX);
  if (db.prepare('select count(*) n from grp where owner=?').get(u).n >= maxG) return bad(r, `At Level ${L} you can own up to ${maxG} group${maxG > 1 ? 's' : ''}. Level up to create more.`, 403);
  if (db.prepare('select 1 from grp where lower(name)=lower(?)').get(name)) return bad(r, 'That group name is taken', 409);
  const id = db.prepare('insert into grp(name,descr,owner,type,ts) values(?,?,?,?,?)').run(name, descr, u, type, Date.now()).lastInsertRowid;
  r.json({ ok: true, id: Number(id) });
}));
const grpOf = (q, r) => { const g = db.prepare('select * from grp where id=?').get(+q.params.id); if (!g) bad(r, 'Group not found', 404); return g; };
app.post('/api/groups/:id/join', auth, ok((q, r) => {
  const g = grpOf(q, r); if (!g) return; const u = q.user, role = grpRoleOf(g, u);
  if (role === 'owner' || role === 'member' || role === 'mod') return bad(r, 'You are already in this group');
  if (role === 'declined' && g.type !== 'public') return bad(r, 'You declined an invite to this group');
  if (g.type === 'private' && role !== 'invited') return bad(r, 'This group is private: you can only join by invitation', 403);
  const st = g.type === 'approval' && role !== 'invited' ? 'pending' : 'member';
  db.prepare('insert or replace into grp_members(gid,user,role,ts,by) values(?,?,?,?,?)').run(g.id, u, st, Date.now(), '');
  if (st === 'pending') { notify(g.owner, 'social', `${u} asked to join your group ${g.name}`, 'group:' + g.id); db.prepare("select user from grp_members where gid=? and role='mod'").all(g.id).forEach(m => notify(m.user, 'social', `${u} asked to join the group ${g.name}`, 'group:' + g.id)); }
  r.json({ ok: true, state: st });
}));
app.post('/api/groups/:id/leave', auth, ok((q, r) => {
  const g = grpOf(q, r); if (!g) return; if (g.owner === q.user) return bad(r, 'You own this group. Delete it instead of leaving.');
  db.prepare("delete from grp_members where gid=? and user=? and role!='declined'").run(g.id, q.user); r.json({ ok: true });
}));
app.post('/api/groups/:id/answer', auth, ok((q, r) => {   // accept / decline an invitation
  const g = grpOf(q, r); if (!g) return; if (grpRoleOf(g, q.user) !== 'invited') return bad(r, 'No invitation found');
  if (q.body?.accept) { db.prepare("update grp_members set role='member',ts=? where gid=? and user=?").run(Date.now(), g.id, q.user); notify(g.owner, 'social', `${q.user} joined your group ${g.name}`, 'group:' + g.id); }
  else db.prepare("update grp_members set role='declined' where gid=? and user=?").run(g.id, q.user);
  r.json({ ok: true });
}));
app.post('/api/groups/:id/manage', auth, ok((q, r) => {   // approve / reject / kick / mod / unmod / edit / link / unlink
  const g = grpOf(q, r); if (!g) return; const u = q.user, b = q.body || {}, a = b.a, t = String(b.user || '').trim();
  const owner = g.owner === u || isSA(u);
  if (!grpMgr(g, u)) return bad(r, 'Only the group owner and moderators can do that', 403);
  const tr = t ? grpRoleOf(g, t) : null;
  if (a === 'approve' || a === 'reject') {
    if (tr !== 'pending') return bad(r, 'No such request');
    if (a === 'approve') { db.prepare("update grp_members set role='member',ts=? where gid=? and user=?").run(Date.now(), g.id, t); notify(t, 'social', `You were accepted into the group ${g.name}`, 'group:' + g.id); }
    else db.prepare('delete from grp_members where gid=? and user=?').run(g.id, t);
  } else if (a === 'kick') {
    if (!tr || tr === 'owner') return bad(r, 'Cannot remove that person'); if (tr === 'mod' && !owner) return bad(r, 'Only the owner can remove a moderator', 403);
    db.prepare('delete from grp_members where gid=? and user=?').run(g.id, t);
  } else if (a === 'mod') {
    if (!owner) return bad(r, 'Only the group owner can add moderators', 403);
    if (tr !== 'member') return bad(r, 'Pick a member of the group');
    if (lvOf(t) < GRP_MOD_LV) return bad(r, `A moderator must be Level ${GRP_MOD_LV} or higher`);
    const mx = isSA(g.owner) ? 30 : tier(effLv(g.owner), GRP_MODS), n = db.prepare("select count(*) n from grp_members where gid=? and role='mod'").get(g.id).n;
    if (n >= mx) return bad(r, `This group can have ${mx} moderators. The owner's level sets the limit.`);
    db.prepare("update grp_members set role='mod' where gid=? and user=?").run(g.id, t); notify(t, 'social', `You are now a moderator of the group ${g.name}`, 'group:' + g.id); refreshGrpRooms(g);
  } else if (a === 'unmod') {
    if (!owner) return bad(r, 'Only the group owner can do that', 403); db.prepare("update grp_members set role='member' where gid=? and user=? and role='mod'").run(g.id, t); refreshGrpRooms(g);
  } else if (a === 'edit') {
    if (!owner) return bad(r, 'Only the group owner can edit the group', 403);
    const type = ['public', 'private', 'approval'].includes(b.type) ? b.type : g.type; db.prepare('update grp set descr=?,type=? where id=?').run(String(b.descr ?? g.descr).trim().slice(0, 200), type, g.id);
  } else if (a === 'link') {
    const room = String(b.room || '');
    const rr = db.prepare('select name,owner from rooms where name=?').get(room); if (!rr || gameOf(room)) return bad(r, 'Room not found');
    if (rr.owner !== u && !isSA(u)) return bad(r, 'You can only link chat rooms that you own', 403);
    if (db.prepare('select 1 from grp_rooms where room=?').get(room)) return bad(r, 'That room is already linked to a group');
    const mx = isSA(g.owner) ? 10 : tier(effLv(g.owner), GRP_ROOMS), n = db.prepare('select count(*) n from grp_rooms where gid=?').get(g.id).n;
    if (n >= mx) return bad(r, `This group can link ${mx} chat room${mx > 1 ? 's' : ''}. The owner's level sets the limit.`);
    db.prepare('insert into grp_rooms(room,gid,by,ts) values(?,?,?,?)').run(room, g.id, u, Date.now()); try { castRoomCfg(room); } catch {}
  } else if (a === 'unlink') {
    const room = String(b.room || ''); const x = db.prepare('select * from grp_rooms where room=? and gid=?').get(room, g.id); if (!x) return bad(r, 'Room is not linked');
    if (x.by !== u && !owner) return bad(r, 'Only the owner or whoever linked it can unlink', 403);
    db.prepare('delete from grp_rooms where room=?').run(room); try { castRoomCfg(room); } catch {}
  } else if (a === 'delete') {
    if (!owner) return bad(r, 'Only the group owner can delete the group', 403);
    const rs = db.prepare('select room from grp_rooms where gid=?').all(g.id);
    db.prepare('delete from grp_rooms where gid=?').run(g.id); db.prepare('delete from grp_members where gid=?').run(g.id); db.prepare('delete from grp where id=?').run(g.id);
    rs.forEach(x => { try { castRoomCfg(x.room); } catch {} });
  } else return bad(r, 'Unknown action');
  r.json({ ok: true });
}));
app.post('/api/groups/:id/invite', auth, ok((q, r) => {
  const g = grpOf(q, r); if (!g) return; const e = groupInvite(g, q.user, String(q.body?.user || '').trim()); if (e) return bad(r, e); r.json({ ok: true });
}));
function groupInvite(g, u, name) {   // returns an error text, or '' when the invitation was sent. One invitation per friend per group.
  const t = db.prepare('select name from users where lower(name)=lower(?)').get(name)?.name;
  if (!t) return 'User not found'; if (t === u) return "You can't invite yourself";
  const role = grpRoleOf(g, u); if (!role && !isSA(u)) return 'Join the group first';
  if (g.type !== 'public' && !grpMgr(g, u)) return 'In a ' + g.type + ' group only the owner and moderators can invite';
  if (isBlocked(u, t)) return "You can't invite this user";
  const tr = grpRoleOf(g, t);
  if (tr === 'owner' || tr === 'member' || tr === 'mod') return `${t} is already in this group`;
  if (tr === 'invited' || tr === 'declined') return `${t} was already invited to this group once`;
  db.prepare('insert or replace into grp_members(gid,user,role,ts,by) values(?,?,?,?,?)').run(g.id, t, 'invited', Date.now(), u);
  notify(t, 'social', `${u} invited you to the group ${g.name}`, 'group:' + g.id); return '';
}

// ---------- room commands: /announce (repeating), /broadcast, /invite, /description, group-wide kick and ban ----------
const ANN_MIN = 120, ANN_MAX = 2600;
function parseAnnounce(line) {
  let t = line.replace(/^\/announce(ment)?\s*/i, '').trim();
  if (!t || /^off$/i.test(t)) return { text: '', iv: 0 };
  let iv = 300; const m = /^([\s\S]*?)\s+(\d{3,4})$/.exec(t);
  if (m && +m[2] >= ANN_MIN && +m[2] <= ANN_MAX) { t = m[1]; iv = +m[2]; }
  return { text: t.slice(0, 320), iv };
}
setInterval(() => {
  try {
    const now = Date.now();
    for (const c of db.prepare("select room,announce,announce_int iv from room_cfg where announce!='' and announce_int>0 and announce_at<=?").all(now)) {
      db.prepare('update room_cfg set announce_at=? where room=?').run(now + c.iv * 1000, c.room);
      if ((members.get(c.room) || new Set()).size) cast(c.room, { t: 'msg', room: c.room, user: '', text: `📣 (Announcement): ${c.announce}`, kind: 'notea', ts: now });
    }
    for (const c of db.prepare('select room from room_cfg where live=1 and live_at<?').all(now - 4 * 3600e3)) liveEnd(c.room, 'The live session ended automatically after 4 hours.');
  } catch (e) { console.log('[ticker]', e.message); }
}, 15000).unref?.();
function inviteCmd(ws, tgt) {
  const u = ws.user, room = ws.room;
  if (!tgt) return reply(ws, 'Usage: /invite username');
  const g = groupOfRoom(room);
  if (g) { const e = groupInvite(g, u, tgt); return reply(ws, e || `Invitation to the group ${g.name} sent to ${tgt}.`, e ? 'err' : 'ok'); }
  const t = db.prepare('select name from users where lower(name)=lower(?)').get(tgt)?.name;
  if (!t || t === u) return reply(ws, 'User not found. Usage: /invite username', 'err'); if (isBlocked(u, t)) return reply(ws, "You can't invite this user.", 'err');
  const k = u + '>' + t + '>' + room; INV_ROOM.set(k, INV_ROOM.get(k) || 0);
  if (Date.now() - INV_ROOM.get(k) < 600e3) return reply(ws, `You already invited ${t} to this room a moment ago.`, 'err');
  INV_ROOM.set(k, Date.now()); notify(t, 'social', `${u} invited you to the chatroom ${room}`, 'room:' + room); reply(ws, `Invitation sent to ${t}.`, 'ok');
}
const INV_ROOM = new Map();
function descCmd(ws, text) {
  if (!canMod(ws.room, ws.user)) return reply(ws, 'You need room moderator permission for that.', 'err');
  if (/^dm:/.test(ws.room)) return reply(ws, 'Descriptions are for chat rooms.', 'err');
  db.prepare('update rooms set descr=? where name=?').run(text.trim().slice(0, 200), ws.room); castRoomCfg(ws.room);
  reply(ws, text.trim() ? 'Room description updated.' : 'Room description removed.', 'ok');
}

// ---------- gift commands: /gift list|new|featured|popular|recent|search|display|category|rate|gifts , /store ----------
const giftStats = () => {
  const sent = {}; db.prepare('select gift,sum(n) n from gift_inv group by gift').all().forEach(x => sent[x.gift] = x.n);
  const rate = {}; db.prepare('select gift,avg(rate) a,count(*) n from gift_rate group by gift').all().forEach(x => rate[x.gift] = { avg: Math.round(x.a * 10) / 10, n: x.n });
  return { sent, rate };
};
const giftCat = c => c <= 50 ? 'budget' : c <= 500 ? 'classic' : c <= 5000 ? 'premium' : 'luxury';
const giftLine = (k, g, st) => `${g.img ? '🎁' : g.e || '🎁'} ${g.n} · ${Number(g.c).toLocaleString()} coins (receiver gets ${Number(g.r ?? Math.floor(g.c / 2)).toLocaleString()})${st.rate[k] ? ' · ⭐' + st.rate[k].avg : ''}`;
function giftCmd(ws, a) {
  const sub = (a[0] || '').toLowerCase(), u = ws.user, all = allGifts(), st = giftStats(), keys = Object.keys(all);
  const show = (title, list) => reply(ws, `**${title}**\n` + (list.length ? list.slice(0, 15).map(k => giftLine(k, all[k], st)).join('\n') + (list.length > 15 ? `\n…and ${list.length - 15} more` : '') : 'Nothing here yet.') + '\nSend one with /gift username giftname', 'info');
  if (sub === 'list') return show('All gifts', keys);
  if (sub === 'new') { const nw = db.prepare('select key from gifts where active=1 order by ts desc limit 15').all().map(x => x.key).filter(k => all[k]); return show('New gifts', nw.length ? nw : keys); }
  if (sub === 'popular') return show('Popular gifts', [...keys].sort((x, y) => (st.sent[y] || 0) - (st.sent[x] || 0)));
  if (sub === 'featured') { const top = [...keys].sort((x, y) => (st.rate[y]?.avg || 0) - (st.rate[x]?.avg || 0) || (st.sent[y] || 0) - (st.sent[x] || 0)); return show('Featured gifts (top rated)', top); }
  if (sub === 'recent') {
    const rows = db.prepare("select title from txs where user=? and kind in ('gift','gs') and amount<0 order by id desc limit 12").all(u).map(x => x.title.replace(/^Sent /, '').replace(/ ·.*$/, ''));
    return reply(ws, rows.length ? '**Gifts you sent recently**\n' + rows.join('\n') : 'You have not sent any gifts yet.', 'info');
  }
  if (sub === 'search') { const q = a.slice(1).join(' ').toLowerCase().trim(); if (!q) return reply(ws, 'Usage: /gift search text', 'err'); return show(`Gifts matching "${q}"`, keys.filter(k => k.includes(q) || String(all[k].n).toLowerCase().includes(q))); }
  if (sub === 'category') {
    const c = (a[1] || '').toLowerCase(); if (!['budget', 'classic', 'premium', 'luxury'].includes(c)) return reply(ws, 'Usage: /gift category budget|classic|premium|luxury\n(budget up to 50 coins · classic up to 500 · premium up to 5,000 · luxury above)', 'err');
    return show(`${c[0].toUpperCase() + c.slice(1)} gifts`, keys.filter(k => giftCat(all[k].c) === c));
  }
  if (sub === 'display') {
    const gd = giftDef(a.slice(1).join(' ')); if (!gd) return reply(ws, 'Gift not found. Try /gift search text', 'err');
    const k = gd.key, rt = st.rate[k];
    return reply(ws, `**${gd.n}**\nPrice: ${gd.c.toLocaleString()} coins · receiver gets ${gd.r.toLocaleString()} coins\nCategory: ${giftCat(gd.c)}\nSent ${st.sent[k] || 0} times · Rating: ${rt ? `⭐${rt.avg} (${rt.n} rating${rt.n > 1 ? 's' : ''})` : 'not rated yet'}\nSend: /gift username ${gd.n}`, 'info');
  }
  if (sub === 'rate') {
    const n = parseInt(a[a.length - 1], 10), gd = giftDef(a.slice(1, -1).join(' '));
    if (!gd || !(n >= 1 && n <= 5)) return reply(ws, 'Usage: /gift rate giftname 1-5', 'err');
    const e = rateGift(u, gd.key, n); return reply(ws, e || `Thanks! You rated ${gd.n} ${n}/5.`, e ? 'err' : 'ok');
  }
  if (sub === 'gifts') {
    const who = (a[1] || u).replace(/^@/, ''); if (!profile(who)) return reply(ws, 'User not found. Usage: /gift gifts [username]', 'err');
    const rows = db.prepare("select title from txs where user=? and kind in ('gift','gs') and amount>0 order by id desc limit 12").all(who).map(x => x.title.replace(/ ·.*$/, ''));
    return reply(ws, rows.length ? `**Gifts ${who} received recently**\n` + rows.join('\n') : `${who} has not received any gifts yet.`, 'info');
  }
  return null;
}
function rateGift(u, key, n) {
  const had = db.prepare('select 1 from gift_inv where user=? and gift=? and n>0').get(u, key);
  const g = allGiftsAny(key), sent = g && db.prepare("select 1 from txs where user=? and kind in ('gift','gs') and amount<0 and title like ? limit 1").get(u, `Sent ${g.n} to%`);
  if (!had && !sent) return 'You can rate a gift after you have sent or received it.';
  db.prepare('insert or replace into gift_rate(gift,user,rate,ts) values(?,?,?,?)').run(key, u, n, Date.now()); return '';
}
app.get('/api/gifts/stats', auth, ok((q, r) => { const st = giftStats(), o = {}; for (const k of Object.keys(allGifts())) o[k] = { sent: st.sent[k] || 0, avg: st.rate[k]?.avg || 0, n: st.rate[k]?.n || 0, mine: db.prepare('select rate from gift_rate where gift=? and user=?').get(k, q.user)?.rate || 0 }; r.json(o); }));
app.post('/api/gifts/:key/rate', auth, ok((q, r) => {
  const gd = giftDef(q.params.key), n = parseInt(q.body?.rate, 10); if (!gd || !(n >= 1 && n <= 5)) return bad(r, 'Pick 1 to 5 stars');
  const e = rateGift(q.user, gd.key, n); if (e) return bad(r, e, 403); r.json({ ok: true });
}));

// ---------- verified artists & live chat (mig33: "chat, gift and join the conversation with popular stars") ----------
const LIVE_TALLY = new Map();   // room -> Map(user -> coins gifted during the live session)
const isArtist = u => !!db.prepare('select 1 from artists where user=?').get(u);
function artistCmd(ws, a) {
  if (!isSA(ws.user)) return reply(ws, 'Only staff can manage artists.', 'err');
  const sub = (a[0] || '').toLowerCase(), t = db.prepare('select name from users where lower(name)=lower(?)').get((a[1] || '').replace(/^@/, ''))?.name;
  if (sub === 'list') return reply(ws, '**Verified artists**\n' + (db.prepare('select user from artists order by ts').all().map(x => x.user).join(', ') || 'none yet'), 'info');
  if (!['add', 'del'].includes(sub) || !t) return reply(ws, 'Usage: /artist add username · /artist del username · /artist list', 'err');
  if (sub === 'del') { db.prepare('delete from artists where user=?').run(t); return reply(ws, `${t} is no longer an artist.`, 'ok'); }
  db.prepare('insert or ignore into artists(user,title,ts) values(?,?,?)').run(t, '', Date.now()); db.prepare('update users set verified=1 where name=?').run(t);
  let rn = `${t} Live`.replace(/[^A-Za-z0-9 ]/g, ''); if (rn.length < 5) rn = (rn + ' Live room').slice(0, 20); rn = rn.slice(0, 20);
  if (!db.prepare('select 1 from rooms where lower(name)=lower(?)').get(rn)) db.prepare("insert into rooms(name,cat,owner,descr,minlv) values(?,?,?,?,0)").run(rn, 'user', t, `Live chat with ${t}`);
  notify(t, 'system', `You are now a verified artist. Go to your room "${rn}" and type /live to start a live chat.`, 'room:' + rn);
  reply(ws, `${t} is now a verified artist. Their room is "${rn}". They start a live chat with /live [title].`, 'ok');
}
function liveCmd(ws, a) {
  const u = ws.user, room = ws.room;
  if (!isArtist(u)) return reply(ws, 'Only verified artists can go live.', 'err');
  if (/^dm:/.test(room) || ownerOf(room) !== u) return reply(ws, 'Go live in a room you own (your artist room).', 'err');
  if ((a[0] || '').toLowerCase() === 'off') { if (!cfg(room).live) return reply(ws, 'You are not live.', 'err'); return liveEnd(room, `${u} ended the live chat.`); }
  const title = a.join(' ').trim().slice(0, 80) || `${u} is live`;
  setCfg(room, 'live', 1); setCfg(room, 'live_title', title); setCfg(room, 'live_at', Date.now()); LIVE_TALLY.set(room, new Map());
  cast(room, { t: 'msg', room, user: '', text: `🔴 LIVE: ${u} is live now — ${title}. Send gifts to show your support!`, kind: 'notea', ts: Date.now() });
  const fl = db.prepare('select a from friends where b=? limit 300').all(u);
  fl.forEach(x => notify(x.a, 'social', `🔴 ${u} is live now: ${title}`, 'room:' + room));
  reply(ws, `You are live in ${room}. Type /live off to end. Fans were notified.`, 'ok');
}
function liveEnd(room, why) {
  const top = [...(LIVE_TALLY.get(room) || new Map()).entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  setCfg(room, 'live', 0); LIVE_TALLY.delete(room);
  cast(room, { t: 'msg', room, user: '', text: `⚫ ${why}${top.length ? ' Top supporters: ' + top.map(([n, c], i) => `${['🥇', '🥈', '🥉'][i]} ${n} (${c.toLocaleString()})`).join('  ') : ''}`, kind: 'notea', ts: Date.now() });
}
function supportersCmd(ws) {
  const t = LIVE_TALLY.get(ws.room); if (!cfg(ws.room).live || !t) return reply(ws, 'No live chat is running in this room.', 'err');
  const top = [...t.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  reply(ws, top.length ? '**Top supporters tonight**\n' + top.map(([n, c], i) => `${i + 1}. ${n} — ${c.toLocaleString()} coins`).join('\n') : 'No gifts yet. Be the first!', 'info');
}
const liveGift = (room, from, coins) => { try { if (room && LIVE_TALLY.has(room)) { const m = LIVE_TALLY.get(room); m.set(from, (m.get(from) || 0) + coins); } } catch {} };

// ---------- friend referrals (mig33: "Refer friends & earn free credits") ----------
const REF_WELCOME = 200, REF_REWARD = 500, REF_LV = 5, REF_MAX = 50;
function refRecord(invitee, inviterRaw) {
  const inv = db.prepare('select name from users where lower(name)=lower(?)').get(String(inviterRaw || ''))?.name;
  if (!inv || inv === invitee) return;
  db.prepare('insert or ignore into referrals(invitee,inviter,ts) values(?,?,?)').run(invitee, inv, Date.now());
  db.prepare('update users set coins=coins+? where name=?').run(REF_WELCOME, invitee); addTx(invitee, 'other', `Welcome bonus (invited by ${inv})`, REF_WELCOME);
  notify(inv, 'social', `${invitee} joined with your invite link. You earn ${REF_REWARD} coins when they reach Level ${REF_LV}.`, 'user:' + invitee);
}
function refPay(name, level) {
  const x = db.prepare('select * from referrals where invitee=? and paid=0').get(name); if (!x || level < REF_LV) return;
  const same = db.prepare('select 1 from user_ips a join user_ips b on a.ip=b.ip where a.user=? and b.user=? limit 1').get(name, x.inviter);
  const done = db.prepare('select count(*) n from referrals where inviter=? and paid=1').get(x.inviter).n;
  if (same) { db.prepare("update referrals set paid=2,note='same network' where invitee=?").run(name); return; }
  if (done >= REF_MAX) { db.prepare("update referrals set paid=2,note='limit reached' where invitee=?").run(name); return; }
  db.prepare('update referrals set paid=1 where invitee=?').run(name);
  db.prepare('update users set coins=coins+? where name=?').run(REF_REWARD, x.inviter); addTx(x.inviter, 'other', `Referral reward: ${name} reached Level ${REF_LV}`, REF_REWARD);
  notify(x.inviter, 'rewards', `${name} reached Level ${REF_LV}! You earned ${REF_REWARD} coins for inviting them.`, 'user:' + name);
  wss.clients.forEach(w => { if (w.user === x.inviter) send(w, { t: 'coins', coins: coins(x.inviter) }); });
}
app.get('/api/referral', auth, ok((q, r) => {
  const rows = db.prepare('select invitee,paid,note from referrals where inviter=? order by ts desc limit 200').all(q.user).map(x => ({ name: x.invitee, level: lvOf(x.invitee), state: x.paid === 1 ? 'paid' : x.paid === 2 ? 'void' : 'waiting', note: x.note }));
  r.json({ code: q.user, left: Math.max(0, REF_MAIL_DAY - db.prepare('select count(*) n from ref_mail where user=? and ts>?').get(q.user, Date.now() - 864e5).n), welcome: REF_WELCOME, reward: REF_REWARD, level: REF_LV, max: REF_MAX, list: rows, earned: rows.filter(x => x.state === 'paid').length * REF_REWARD, by: db.prepare('select inviter from referrals where invitee=?').get(q.user)?.inviter || '' });
}));
const REF_MAIL_DAY = 20;
db.exec('create table if not exists ref_mail(user text, email text, ts int)');
app.post('/api/referral/email', auth, async (q, r) => {
  try {
    const em = String(q.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(em) || em.length > 120) return bad(r, 'Enter a valid email address.');
    if (!mailer) return bad(r, 'Email sending is not set up on this server yet.', 503);
    const used = db.prepare('select count(*) n from ref_mail where user=? and ts>?').get(q.user, Date.now() - 864e5).n;
    if (used >= REF_MAIL_DAY) return bad(r, 'You have used all invites for today. Try again tomorrow.', 429);
    if (db.prepare('select 1 from users where lower(email)=?').get(em)) return bad(r, 'That email is already on Migv33.');
    if (db.prepare('select 1 from ref_mail where email=? and ts>?').get(em, Date.now() - 7 * 864e5)) return bad(r, 'That email was invited recently.');
    const host = String(q.headers['x-forwarded-host'] || q.get('host') || '').split(',')[0], proto = String(q.headers['x-forwarded-proto'] || q.protocol).split(',')[0];
    const link = `${proto}://${host}/?ref=${encodeURIComponent(q.user)}`;
    await mailer.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: em, subject: `${q.user} invited you to Migv33`,
      text: `${q.user} invited you to Migv33 - chat rooms, games and gifts.\n\nSign up with this link and get ${REF_WELCOME} free coins:\n${link}\n\nIf you do not know ${q.user}, you can ignore this email.` });
    db.prepare('insert into ref_mail(user,email,ts) values(?,?,?)').run(q.user, em, Date.now());
    r.json({ ok: true, left: REF_MAIL_DAY - used - 1 });
  } catch (e) { console.log('[refmail]', e.message); bad(r, 'Could not send the invite. Please try again.', 502); }
});
app.get('/api/ref/:name', (q, r) => { const n = db.prepare('select name from users where lower(name)=lower(?)').get(String(q.params.name)); r.json({ name: n ? n.name : '' }); });

// ---------- level perks (mig33: higher levels bring free credits, exclusive gifts and new abilities) ----------
const PERK_GIFT_LV = [[5, '#4aa8e8'], [10, '#2e9d4f'], [20, '#f7931e'], [30, '#9b59d0'], [40, '#e8431a'], [50, '#c0392b'], [60, '#14a3a3'], [70, '#d4a017'], [80, '#e8337a'], [90, '#3b7ddd'], [100, '#111827']];
try {
  fs.mkdirSync('public/levelgifts', { recursive: true });
  for (const [L, col] of PERK_GIFT_LV) {
    const f = `public/levelgifts/L${L}.svg`;
    if (!fs.existsSync(f)) fs.writeFileSync(f, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="${col}"/><path d="M32 10l6.5 13.6 15 2-11 10.4 2.8 14.8L32 43.2 18.7 50.8l2.8-14.8-11-10.4 15-2z" fill="#fff"/><text x="32" y="38" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="${L >= 100 ? 11 : 14}" fill="${col}">${L}</text></svg>`);
    db.prepare("insert or ignore into gifts(key,name,icon,cost,recv,active,ts) values(?,?,?,?,?,0,?)").run('lvl' + L, `Level ${L} Star`, `/levelgifts/L${L}.svg`, 0, 0, Date.now());
  }
} catch (e) { console.log('[perks]', e.message); }
const perkGift = L => PERK_GIFT_LV.some(x => x[0] === L) ? { key: 'lvl' + L, name: `Level ${L} Star`, img: `/levelgifts/L${L}.svg` } : null;
const abilityAt = L => {
  const o = [];
  if (L === GRP_MOD_LV) o.push('Can be a group moderator');
  if (L === GRP_MIN_LV) o.push('Create chatrooms and groups', 'Transfer coins to friends', `Your rooms hold ${ROOM_CAP_BASE} people, +${ROOM_CAP_STEP} per level up to ${ROOM_CAP_MAX}`);
  if (L > GRP_MIN_LV && GRP_MAX.some(x => x[0] === L)) o.push(`Own up to ${tier(L, GRP_MAX)} groups · link ${tier(L, GRP_ROOMS)} rooms per group · ${tier(L, GRP_MODS)} group moderators`);
  return o;
};
function grantPerks(name, level) {
  for (const [L] of PERK_GIFT_LV) {
    if (L > level) continue; const k = 'gift' + L;
    if (db.prepare('select 1 from perk_claimed where user=? and k=?').get(name, k)) continue;
    db.prepare('insert into perk_claimed(user,k,ts) values(?,?,?)').run(name, k, Date.now());
    db.prepare('insert into gift_inv(user,gift,n) values(?,?,1) on conflict(user,gift) do update set n=n+1').run(name, 'lvl' + L);
    notify(name, 'rewards', `Level ${L} reward: you received the exclusive "Level ${L} Star" gift!`, 'user:' + name);
  }
}
app.get('/api/levelperks', auth, ok((q, r) => {
  const xp = xpOf(q.user), lv = level(xp); grantPerks(q.user, lv);
  const list = []; for (let L = 1; L <= 120; L++) { const coins = levelReward(L), gift = perkGift(L), ab = abilityAt(L); if (coins || gift || ab.length) list.push({ level: L, coins, gift, abilities: ab }); }
  const next = list.find(x => x.level > lv) || null;
  r.json({ level: lv, xp, need: lvStep(lv), into: xp - CUM[lv], list, next: next && next.level });
}));

// ---------- Facebook friends (only friends who also joined Migv33: that is all Facebook's API allows) ----------
db.exec(`create table if not exists fb_links(user text primary key, fbid text unique, name text, ts int);
create table if not exists fb_edges(a text, b text, primary key(a,b))`);
const FB_ID = process.env.FB_APP_ID || '', FB_SECRET = process.env.FB_APP_SECRET || '', FB_V = 'v19.0';
const fbRedirect = q => process.env.FB_REDIRECT || `${String(q.headers['x-forwarded-proto'] || q.protocol).split(',')[0]}://${q.headers['x-forwarded-host'] || q.get('host')}/api/fb/callback`;
app.get('/api/fb', auth, ok((q, r) => {
  const link = db.prepare('select name from fb_links where user=?').get(q.user);
  const friends = link ? db.prepare('select b from fb_edges where a=?').all(q.user).map(x => x.b).map(n => ({ ...withPres({ name: n, ...db.prepare('select presence,xp,status_text,role from users where name=?').get(n) }), friend: db.prepare("select 1 from friends where status='accepted' and ((a=? and b=?) or (a=? and b=?))").get(q.user, n, n, q.user) ? 1 : 0 })) : [];
  r.json({ configured: !!(FB_ID && FB_SECRET), linked: !!link, fbName: link?.name || '', friends });
}));
app.get('/api/fb/start', auth, ok((q, r) => {
  if (!(FB_ID && FB_SECRET)) return bad(r, 'Facebook connection is not set up on this server yet.', 503);
  const state = jwt.sign({ fb: q.user }, SECRET, { expiresIn: '10m' });
  r.json({ url: `https://www.facebook.com/${FB_V}/dialog/oauth?client_id=${encodeURIComponent(FB_ID)}&redirect_uri=${encodeURIComponent(fbRedirect(q))}&state=${encodeURIComponent(state)}&scope=public_profile,user_friends` });
}));
app.get('/api/fb/callback', async (q, r) => {
  const hostN = String(q.headers['x-forwarded-host'] || q.get('host') || '').toLowerCase(), done = s => r.redirect((/^(www\.)?migv33\.com$/.test(hostN) ? 'https://app.migv33.com' : '') + '/?fb=' + s);
  try {
    if (!(FB_ID && FB_SECRET) || !q.query.code) return done('no');
    const user = jwt.verify(String(q.query.state || ''), SECRET).fb; if (!user) return done('no');
    const g = async p => (await fetch(`https://graph.facebook.com/${FB_V}/${p}`)).json();
    const tk = await g(`oauth/access_token?client_id=${encodeURIComponent(FB_ID)}&redirect_uri=${encodeURIComponent(fbRedirect(q))}&client_secret=${encodeURIComponent(FB_SECRET)}&code=${encodeURIComponent(String(q.query.code))}`);
    if (!tk.access_token) return done('no');
    const me = await g(`me?fields=id,name&access_token=${tk.access_token}`); if (!me.id) return done('no');
    if (db.prepare('select 1 from fb_links where fbid=? and user!=?').get(me.id, user)) return done('used');
    db.prepare('insert or replace into fb_links(user,fbid,name,ts) values(?,?,?,?)').run(user, me.id, String(me.name || '').slice(0, 60), Date.now());
    let url = `me/friends?limit=200&access_token=${tk.access_token}`;
    for (let i = 0; i < 10 && url; i++) {   // every friend who also uses Migv33 and allowed it; the access token is never stored
      const d = await g(url);
      for (const f of d.data || []) { const o = db.prepare('select user from fb_links where fbid=?').get(f.id); if (o && o.user !== user) { db.prepare('insert or ignore into fb_edges(a,b) values(?,?)').run(user, o.user); db.prepare('insert or ignore into fb_edges(a,b) values(?,?)').run(o.user, user); } }
      url = d.paging?.next ? d.paging.next.replace(`https://graph.facebook.com/${FB_V}/`, '') : '';
    }
    done('ok');
  } catch (e) { console.log('[fb]', e.message); done('no'); }
});
app.post('/api/fb/unlink', auth, ok((q, r) => { db.prepare('delete from fb_links where user=?').run(q.user); db.prepare('delete from fb_edges where a=? or b=?').run(q.user, q.user); r.json({ ok: true }); }));

// ---------- Room animations: /slap /kiss /punch /hug /welcome /brb /kick /gift play a short cartoon in everyone's chat ----------
function animCast(ws, kind, t) {
  const room = ws.room, u = ws.user; if (!room) return false;
  const dmRoom = room.startsWith('dm:'), now = Date.now();
  let who = '';
  if (t) {
    const names = dmRoom ? room.slice(3).split(':') : [...new Set([...(members.get(room) || [])].map(w => w.user))];
    who = names.find(n => n.toLowerCase() === String(t).toLowerCase() && n !== u) || '';
    if (!who && kind !== 'welcome') return false;   // the other person has to be here to be slapped, kissed, kicked...
  }
  if (['slap', 'kiss', 'punch', 'hug', 'kick', 'gift', 'poke', 'highfive'].includes(kind) && !who) return false;
  if (now - (ws._anAt || 0) < 5000) return false; ws._anAt = now;   // one cartoon per person every 5 seconds
  const mu = db.prepare('select until from mutes where room=? and user=?').get(room, u);
  if ((mu && mu.until > now) || (!canMod(room, u) && cfg(room).silence_until > now)) return false;
  cast(room, { t: 'anim', room, kind, from: u, to: who });
  return true;
}
// ---------- Admin Bot ----------
// A built-in staff-badged account that welcomes new users, answers /rules, auto-moderates obvious spam / flooding / abuse in public rooms and
// lets staff broadcast announcements. Turn it off with the env var ADMIN_BOT=off. Moderators, room owners, admins and staff are never screened.
const ABOT = 'Admin Bot', ABOT_ON = (process.env.ADMIN_BOT || 'on').toLowerCase() !== 'off';
const AB_RULES = ['📜 Chat rules:', '1. Be respectful: no abuse, hate speech or threats.', '2. No spam, flooding or advertising.', '3. No scam links, adult content or sharing of personal details.', '4. Do not beg for coins, gifts or ranks.', '5. Moderators have the final say. Problems? Use /report or the Help page.'];
const AB_BAD = /\b(fuck(?:er|ing|ed)?|motherfucker|bitch(?:es)?|asshole|slut|whore|bastard|madarchod|behenchod|bhenchod|khankir\s*chele|magir\s*chele)\b/i;
const AB_LINK = /(https?:\/\/|www\.)\S+|\b[a-z0-9-]{2,}\.(?:com|net|org|xyz|info|ru|tk|ly|link|click|shop|top|site|online)\b/i;
const abCast = (room, text) => cast(room, { t: 'msg', room, user: ABOT, text, kind: 'msg', ts: Date.now(), role: 'staff', xp: 0 });
const abTell = (ws, text) => send(ws, { t: 'msg', room: ws.room, user: ABOT, text, kind: 'msg', ts: Date.now(), role: 'staff', xp: 0 });
const AB_W = new Map(), AB_RT = new Map(), AB_STRIKE = new Map();
const abJoined = u => { const j = db.prepare('select joined from users where name=?').get(u)?.joined; return j ? (Date.parse(j) || +j || 0) : 0; };
function abWelcome(ws, room) {   // one short greeting for brand-new accounts: once per user and room a day, at most one per room every 20 s
  if (!ABOT_ON || isSA(ws.user) || isInv(ws.user) || gameOf(room)) return;
  const j = abJoined(ws.user); if (!j || Date.now() - j > 3 * 864e5) return;
  const k = ws.user + '|' + room, now = Date.now();
  if (now - (AB_W.get(k) || 0) < 864e5 || now - (AB_RT.get(room) || 0) < 20e3) return;
  AB_W.set(k, now); AB_RT.set(room, now);
  setTimeout(() => { if ([...(members.get(room) || [])].some(w => w.user === ws.user)) abCast(room, `Welcome to ${room}, ${ws.user}! 👋 Please be kind and avoid spam. Type /rules to see the chat rules.`); }, 1500);
}
function abSilence(ws, secs, why) {
  db.prepare('insert or replace into mutes values(?,?,?)').run(ws.room, ws.user, Date.now() + secs * 1000);
  abCast(ws.room, `⚠️ ${ws.user} was silenced for ${fmt(secs)} (${why}).`);
}
// Returns true when the message was stopped. Only public rooms, only people without moderator powers.
function abScreen(ws, text) {
  if (!ABOT_ON || !ws.room || ws.room.startsWith('dm:') || canMod(ws.room, ws.user)) return false;
  const now = Date.now(), st = ws._ab || (ws._ab = { t: [], last: '', same: 0, at: 0 });
  st.t = st.t.filter(x => now - x < 8000); st.t.push(now);
  const norm = text.toLowerCase().replace(/\s+/g, ' ');
  if (norm === st.last && now - st.at < 20000) st.same++; else st.same = 1;
  st.last = norm; st.at = now;
  if (st.t.length > 6 || st.same >= 3) { st.t = []; st.same = 0; abSilence(ws, 120, 'flooding'); return true; }
  const strike = why => {
    const s = AB_STRIKE.get(ws.user) || { n: 0, at: 0 }; if (now - s.at > 3600e3) s.n = 0; s.n++; s.at = now; AB_STRIKE.set(ws.user, s);
    if (s.n >= 3) { s.n = 0; abSilence(ws, 600, why); } else abTell(ws, `⚠️ Your message was not sent: ${why}. Warning ${s.n}/3. Type /rules to read the chat rules.`);
    return true;
  };
  if (AB_BAD.test(text)) return strike('abusive language is not allowed');
  if (AB_LINK.test(text) && now - abJoined(ws.user) < 864e5) return strike('new accounts cannot post links during their first day');
  return false;
}
function abCommand(ws, c, a, line) {   // /rules, /adminbot, /announce — returns true when handled
  if (c === 'rules') { AB_RULES.forEach((l, i) => setTimeout(() => abTell(ws, l), i * 120)); return true; }
  if (c === 'adminbot') { [`I am the Admin Bot${ABOT_ON ? '' : ' (currently switched off)'}.`, 'I welcome new members, stop spam and abuse, and post official announcements.', 'Commands: /rules · /announce text (staff only)'].forEach((l, i) => setTimeout(() => abTell(ws, l), i * 120)); return true; }
  if (c === 'announce') {
    if (!isSA(ws.user)) { reply(ws, 'Only staff and admins can send announcements.'); return true; }
    const all = /^all$/i.test(a[0] || ''), txt = line.replace(/^\/announce\s*(all\s+)?/i, '').trim().slice(0, 300);
    if (!txt) { reply(ws, 'Usage: /announce your message   (this room)   or   /announce all your message   (every public room)'); return true; }
    const rooms = all ? [...members.keys()].filter(r => !r.startsWith('dm:') && (members.get(r)?.size || 0) > 0) : [ws.room];
    for (const r of rooms) abCast(r, '📢 ' + txt);
    if (all) reply(ws, `Announcement sent to ${rooms.length} room(s).`);
    return true;
  }
  return false;
}
function command(ws, line) {
  const [raw, ...a] = line.slice(1).trim().split(/\s+/);
  const c = (raw || '').toLowerCase(), u = ws.user, room = ws.room, dm = room.startsWith('dm:');
  const other = dm ? room.slice(3).split(':').find(x => x !== u) : null, tgt = a[0] ? a[0].replace(/^@/, '') : null;
  const online = () => [...new Set([...(members.get(room) || [])].map(w => w.user))].filter(n => n !== u);
  const speak = fn => { if (speakOk(ws)) fn(); };
  if (['rules', 'adminbot', 'announce'].includes(c) && abCommand(ws, c, a, line)) return;
  if (c === 'poll') {
    if (dm) return reply(ws, 'Polls are for chat rooms.');
    const parts = line.replace(/^\/poll\s*/i, '').split('|'), p = pollClean(parts[0], parts.slice(1));
    if (!p) return reply(ws, 'Usage: /poll question | option 1 | option 2 | …  (2 to 8 options)');
    return speak(() => { const id = pollMake('room', room, u, p); say(room, u, '[poll:' + id + ']', 'poll'); });
  }
  if (c === 'balance') return reply(ws, `Your balance: ${coins(u)} coins.`);
  if (c === 'invite') return inviteCmd(ws, tgt);
  if (c === 'description' || c === 'desc') return descCmd(ws, line.replace(/^\/\w+\s*/, ''));
  if (c === 'store') return send(ws, { t: 'open', page: 'gshop' });
  if (c === 'artist') return artistCmd(ws, a);
  if (c === 'live') return liveCmd(ws, a);
  if (c === 'supporters') return supportersCmd(ws);
  if (c === 'group') { const g = groupOfRoom(room); if (!g) return reply(ws, 'This room is not linked to a group.'); const o = grpOut(g); return reply(ws, `**Group: ${g.name}** (${g.type})\nOwner: ${g.owner}\nMembers: ${o.members} · Linked rooms: ${o.rooms}\n${g.descr || ''}`, 'info'); }
  if (c === 'packet' || c === 'luckypacket') return dropPacket(ws, +a[0], +a[1]);
  if (c === 'grab') return grabPacket(ws);
  if (c === 'gift' || c === 'g') {
    if (c === 'gift' && a[0] && giftCmd(ws, a) !== null) return;
    const mi = a.indexOf('-m'), note = mi > -1 ? a.slice(mi + 1).join(' ').slice(0, 100) : '', p = mi > -1 ? a.slice(0, mi) : a;
    if (!p.length) return reply(ws, 'Usage: /gift username giftname   or   /gift all giftname');
    if (p[0].toLowerCase() === 'all') return dm ? reply(ws, 'Gift shower is unavailable in private chat.') : p[1] ? speak(() => shower(ws, p.slice(1).join(' '))) : reply(ws, 'Usage: /gift all giftname');
    if (dm && giftDef(p.join(' '))) return giftOne(ws, other, p.join(' '), note);
    if (p[1]) return giftOne(ws, p[0].replace(/^@/, ''), p.slice(1).join(' '), note);
    const gt = p[0].replace(/^@/, '');
    if (profile(gt) && gt.toLowerCase() !== u.toLowerCase()) return speak(() => { say(room, u, `** ${u} hands ${gt} a gift 🎁 **`, 'emote'); animCast(ws, 'gift', gt); });   // /gift name = a free pretend gift; /gift name giftname = a real one
    return reply(ws, 'Usage: /gift username giftname');
  }
  if (c === 'f' || c === 'follow') return friendAct(ws, tgt || other);
  if (c === 'block' || c === 'unblock') {
    if (!tgt || tgt === u || !profile(tgt)) return reply(ws, `Usage: /${c} username`);
    if (c === 'block') { db.prepare('insert or ignore into blocks values(?,?)').run(u, tgt); return reply(ws, `${tgt} blocked. Neither of you will see the other's chatroom messages.`); }
    db.prepare('delete from blocks where a=? and b=?').run(u, tgt); return reply(ws, `${tgt} unblocked.`);
  }
  if (c === 'tag') { const p = tgt && profile(tgt); const tb = p && db.prepare('select parent from tags where user=?').get(tgt)?.parent; return reply(ws, p ? (tb ? `${tgt} is tagged by ${tb}.` : `${tgt} has no tag yet.`) : 'Usage: /tag username'); }
  if (c === 'whois') { const p = tgt && profile(tgt); return reply(ws, p ? `username: **${p.name}** [${p.role}]\nlevel: ${p.level}${p.country ? '\ncountry: ' + p.country : ''}${p.gender ? '\ngender: ' + p.gender : ''}` : 'Usage: /whois username', p ? 'info' : 'err'); }
  const act = (txt, kind = 'emote') => speak(() => say(room, u, `** ${txt} **`, kind));
  const rnd = n => Math.floor(Math.random() * n);
  if (c === 'me') return act((u + ' ' + a.join(' ')).trim().slice(0, 200));
  if (c === 'roll') return act(`${u} rolls ${1 + rnd(100)}`);
  if (c === 'sing') return act(`${u} sings ${SONGS[rnd(SONGS.length)]}`);
  if (c === 'getmyluck') { const L = () => rnd(101); return act(`${u}'s luck for day : ❤️ love ${L()}%, 💰 money ${L()}%, 💪 health ${L()}%, 🏆 success ${L()}%`, 'emotep'); }
  if (c === 'findmymatch') {
    let pool = online(); if (!pool.length) pool = db.prepare("select name from users where lower(name)!=? and name!=? and banned=0 order by random() limit 1").all(STAFF_USER, u).map(x => x.name);
    const who = pool[rnd(pool.length)]; if (!who) return reply(ws, 'Nobody else is here to match with.');
    return act(`${u} has been matched with ${who}!\n💘 Compatibility: ${rnd(101)}%`, 'emotep');
  }
  if (c === 'flames') {
    if (!tgt || !profile(tgt)) return reply(ws, 'Usage: /flames username');
    return act(`🔥 FLAMES : ${u} vs ${tgt} = ${flames(u, tgt)}`, 'emotep');
  }
  // moderation
  if (c === 'dmod' && !tgt) return;
  if (['ban', 'unban', 'unkick', 'bump', 'mod', 'dmod', 'smod', 'dsmod'].includes(c)) return moderate(ws, c, tgt);
  if (c === 'kick') {
    if (tgt && !dm && canMod(room, u)) return moderate(ws, 'kick', tgt);   // moderators: the real 1-hour kick
    if (tgt) { if (!profile(tgt)) return reply(ws, 'User not found.'); return speak(() => { say(room, u, `** ${u} kicks ${tgt} across the room ⚽ **`, 'emote'); animCast(ws, 'kick', tgt); }); }   // everyone else: just for fun
    return speak(() => say(room, u, '⚽ ' + u + ' kick'));
  }
  if (c === 'silence') return !a[0] ? reply(ws, 'Usage: /silence <seconds> or /silence <username> <seconds>') : /^\d+$/.test(a[0]) ? moderate(ws, 'silenceall', null, +a[0]) : moderate(ws, 'silence', tgt, +a[1] || 600);
  if (c === 'unsilence') return tgt ? moderate(ws, 'unsilence', tgt) : moderate(ws, 'unsilenceall');
  if (c === 'lock' || c === 'unlock') return moderate(ws, c);
  if (c === 'broadcast') return moderate(ws, 'broadcast', null, 0, a.join(' '));
  if (c === 'announce' || c === 'announcement') { const p = parseAnnounce(line); return moderate(ws, 'announce', null, p.iv, p.text); }
  // fun actions
  if (ACT_REQ.has(c) || ACT_SOLO.has(c) || ACT_OPT.has(c)) {
    if (ACT_REQ.has(c) && !tgt) return reply(ws, `Usage: /${c} username`);
    const t = !ACT_SOLO.has(c) && tgt ? tgt : null;
    if (t && !profile(t)) return reply(ws, 'User not found.');
    const V = ACTV[c], verb = V ? (t ? V[0] : V[1]) : null;
    if (['slap', 'kiss', 'punch', 'hug', 'welcome', 'brb', 'poke', 'dance', 'clap', 'cry', 'laugh', 'flex', 'highfive', 'hfive'].includes(c)) animCast(ws, c === 'hfive' ? 'highfive' : c, t);
    return act(`${verb && verb[0] === '=' ? '' : u + ' '}${(verb && verb[0] === '=' ? verb.slice(1) : verb || (t ? `${c}${/s$/.test(c) ? '' : 's'} {t}` : `${c}${/s$/.test(c) ? '' : 's'}`)).replace(/\{t\}/g, t || '').replace(/\{u\}/g, u)}`.trim());
  }
  reply(ws, 'Unknown command. Open Explore → Command List.');
}

// ---------- WebSocket ----------
// Keepalive: phones drop sockets silently; ping often so dead sockets are noticed quickly and live ones are never mistaken for dead
db.exec('create table if not exists room_seen(user text, room text, ts int, primary key(user,room))');
db.exec('create table if not exists room_since(user text, room text, ts int, primary key(user,room))');   // when this person walked into the room: a reload shows everything said since then
// remember who is in which room (survives a server restart), so a quick reconnect is not announced as a new entry
const seenUp = db.transaction(() => { const st = db.prepare('insert into room_seen(user,room,ts) values(?,?,?) on conflict(user,room) do update set ts=excluded.ts'); for (const w of wss.clients) if (w.user && w.room && !w.room.startsWith('dm:')) st.run(w.user, w.room, Date.now()); });
setInterval(() => { try { seenUp(); } catch {} }, 1e3).unref();
setInterval(() => { try { db.prepare('delete from room_seen where ts<?').run(Date.now() - 3600e3); db.exec('delete from room_since where not exists(select 1 from room_seen s where s.user=room_since.user and s.room=room_since.room)'); } catch {} }, 60e3).unref();
const recentlyIn = (u, room) => db.prepare('select 1 from room_seen where user=? and room=? and ts>?').get(u, room, Date.now() - 3600e3);
setInterval(() => { for (const w of wss.clients) { if (w._alive === false && !(w.hiddenAt && Date.now() - w.hiddenAt < AWAY_MS)) { try { w.terminate(); } catch {} continue; } w._alive = false; try { w.ping(); } catch {} } }, 30e3).unref();
wss.on('connection', (ws, req) => {
  ws.ip = wsIp(req); ws.ua = String(req.headers['user-agent'] || '').slice(0, 200);
  if (IPB.has(ws.ip)) { try { ws.send(JSON.stringify({ t: 'error', error: 'blocked' })); ws.close(); } catch {} return; }
  ws._alive = true; ws.on('pong', () => { ws._alive = true; }); ws.on('message', () => { ws._alive = true; });
  ws.on('message', raw => { try { onWsMessage(ws, raw); } catch (e) { console.error('[ws]', e); try { send(ws, { t: 'msg', room: ws.room, user: '', text: 'Something went wrong with that command.', kind: 'err', ts: Date.now() }); } catch {} } });
  ws.on('close', () => closeWs(ws));
});
/* ---------- 1-to-1 audio / video calls (WebRTC; the server only passes signals between the two people) ---------- */
const calls = new Map();   // id -> { id, from, to, kind, state: 'ring' | 'live', fromWs, toWs, timer, t0 }
const callOf = u => { for (const c of calls.values()) if (c.from === u || c.to === u) return c; return null; };
const mainSocks = u => [...wss.clients].filter(w => w.user === u && !w.emb && w.readyState === 1);
const lastInvite = new Map();
// Call charges: the caller pays per second while the call is live; the call ends when the coins run out
const CALL_RATE = { audio: 5, video: 10 };
function callBill(c) {
  const rate = CALL_RATE[c.kind] || 5; c.paid = 0;
  const tick = () => {
    if (!calls.has(c.id) || c.state !== 'live') return;
    const ch = db.prepare('update users set coins=coins-? where name=? and coins>=?').run(rate, c.from, rate).changes;
    if (!ch) return callEnd(c, 'nocoins', c.from);
    c.paid += rate; refreshCoins(c.from);
  };
  tick(); c.billT = setInterval(tick, 1000);
}
// Push ringing: sent now and repeated every 12 s while the call is still ringing, so the phone keeps alerting
function callPush(c) {
  const ring = () => { if (!calls.has(c.id) || c.state !== 'ring') return; PUSH.send(c.to, { t: 'call', id: c.id, key: c.key, from: c.from, kind: c.kind }, { ttl: 45, urgency: 'high', topic: 'call' }); };
  ring(); c.pushT = setInterval(ring, 12e3);
}
function callEnd(c, reason, by) {
  if (!calls.has(c.id)) return;
  clearTimeout(c.timer); clearInterval(c.pushT); clearInterval(c.billT); calls.delete(c.id);
  if (c.paid) { try { addTx(c.from, 'other', `${c.kind === 'video' ? 'Video' : 'Audio'} call with ${c.to} (${Math.round(c.paid / (CALL_RATE[c.kind] || 5))} sec)`, -c.paid); } catch (e) { console.log('[call bill]', e.message); } }
  if (c.push) PUSH.send(c.to, { t: 'call_end', id: c.id, from: c.from, kind: c.kind, answered: c.state === 'live', missed: c.state === 'ring' && (reason === 'noanswer' || reason === 'cancelled') }, { ttl: 600, urgency: 'high', topic: 'call' });
  const o = { t: 'call_end', id: c.id, reason, by: by || '' };
  mainSocks(c.from).forEach(w => send(w, o)); mainSocks(c.to).forEach(w => send(w, o));
  try {
    const live = c.state === 'live', status = live ? 'answered' : reason === 'declined' ? 'declined' : 'missed';
    db.prepare('insert into call_log(a,b,kind,status,dur,ts) values(?,?,?,?,?,?)').run(c.from, c.to, c.kind, status, live ? Math.round((Date.now() - c.t0) / 1000) : 0, Date.now());
    for (const u of [c.from, c.to]) db.prepare('delete from call_log where (a=? or b=?) and id not in (select id from call_log where a=? or b=? order by id desc limit 100)').run(u, u, u, u);
  } catch (e) { console.log('[call_log]', e.message); }
  if (c.state === 'ring' && (reason === 'noanswer' || reason === 'cancelled' || reason === 'offline')) notify(c.to, 'social', `Missed ${c.kind} call from ${c.from}`, 'user:' + c.from);
}
function callMsg(ws, m) {
  const me = ws.user, id = String(m.id || '');
  if (m.t === 'call_invite') {
    const to = String(m.to || '').slice(0, 40), kind = m.kind === 'video' ? 'video' : 'audio';
    const fail = reason => send(ws, { t: 'call_end', id: '', reason, to });
    if (Date.now() - (lastInvite.get(me) || 0) < 2500) return fail('wait');
    lastInvite.set(me, Date.now());
    const u = db.prepare('select name,banned from users where lower(name)=lower(?)').get(to);
    if (!u || u.banned || u.name === me) return fail('nouser');
    if (isBlocked(me, u.name)) return fail('blocked');
    { const cp = db.prepare('select call_priv from users where name=?').get(u.name)?.call_priv || 'everyone';
      if (cp === 'nobody' || (cp === 'friends' && !db.prepare("select 1 from friends where status='accepted' and ((a=? and b=?) or (a=? and b=?))").get(me, u.name, u.name, me))) return fail('private'); }
    if (callOf(me)) return fail('inacall');
    if (coins(me) < (CALL_RATE[kind] || 5)) return fail('nocoins');
    if (callOf(u.name)) return fail('busy');
    const socks = mainSocks(u.name);
    const pres = db.prepare('select presence from users where name=?').get(u.name)?.presence;
    // app closed (no connection): ring the phone/computer with a push notification if the user allowed it
    const seen = socks.some(w => w.vis !== false);   // some open window is on screen right now
    const viaPush = !seen && PUSH.has(u.name);
    // An offline user can still be called. With no connection and no push, the caller sees "Calling…" for up to 15 s while we wait for the
    // user's internet to come back; when they connect the call rings ("Ringing…"), otherwise it ends as unreachable.
    const waiting = !socks.length && !viaPush;
    const c = { id: Math.random().toString(36).slice(2, 12), from: me, to: u.name, kind, state: 'ring', fromWs: ws, toWs: null, t0: Date.now(), key: crypto.randomBytes(12).toString('hex'), push: viaPush, waiting };
    c.timer = setTimeout(() => callEnd(c, waiting ? 'offline' : 'noanswer'), waiting ? 15e3 : viaPush ? 60e3 : 45e3);
    calls.set(c.id, c);
    if (waiting) { send(ws, { t: 'call_wait', id: c.id, to: u.name, kind }); return; }
    send(ws, { t: 'call_ringing', id: c.id, to: u.name, kind });
    socks.forEach(w => send(w, { t: 'call_in', id: c.id, from: me, kind, role: roleOf(me), xp: xpOf(me) }));
    if (viaPush) callPush(c);
    return;
  }
  const c = calls.get(id);
  if (!c) return;
  if (m.t === 'call_accept') {
    if (ws.user !== c.to || c.state !== 'ring') return;
    clearTimeout(c.timer); clearInterval(c.pushT); c.state = 'live'; c.toWs = ws; c.t0 = Date.now();
    callBill(c); if (!calls.has(c.id)) return;
    if (c.push) PUSH.send(c.to, { t: 'call_end', id: c.id, from: c.from, kind: c.kind, answered: true }, { ttl: 60, urgency: 'high', topic: 'call' });   // stop the ringing notification
    mainSocks(c.to).forEach(w => { if (w !== ws) send(w, { t: 'call_end', id: c.id, reason: 'taken' }); });
    send(c.fromWs, { t: 'call_accepted', id: c.id });
  } else if (m.t === 'call_reject') {
    if (ws.user !== c.to || c.state !== 'ring') return;
    callEnd(c, 'declined', me);
  } else if (m.t === 'call_end') {
    if (ws.user !== c.from && ws.user !== c.to) return;
    callEnd(c, c.state === 'ring' ? 'cancelled' : 'ended', me);
  } else if (m.t === 'call_sig') {
    if (c.state !== 'live') return;
    const peer = ws === c.fromWs ? c.toWs : ws === c.toWs ? c.fromWs : null;
    const data = m.data && typeof m.data === 'object' ? m.data : null;
    if (!peer || !data || JSON.stringify(data).length > 24000) return;
    send(peer, { t: 'call_sig', id: c.id, data });
  }
}
function onWsMessage(ws, raw) {
  {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'auth') {
      try { const t = jwt.verify(m.token, SECRET), u = db.prepare('select name,banned,tv from users where id=?').get(t.id); if (!u || u.banned || (t.tv || 0) !== (u.tv || 0)) throw 0; ws.user = u.name; ws.tv = u.tv || 0; trackIp(u.name, ws.ip, ws.ua, 'ws'); ws.emb = !!m.emb; ws.vis = m.vis !== 0; } catch { return send(ws, { t: 'error', error: 'auth' }); }
      if (m.offline) db.prepare("update users set presence='offline' where name=?").run(ws.user);
      else db.prepare("update users set presence='online' where name=? and presence='offline'").run(ws.user);
      // The phone's connection dropped and came back (e.g. while the user was on Home/Friends): put them back in the room they were in, with the same 60-minute timer
      const gh = ghosts.get(ws.user);
      if (gh) { ghosts.delete(ws.user); clearTimeout(gh._ghostT); if (gh.room && !ws.room && members.has(gh.room)) { members.get(gh.room).delete(gh); ws.room = gh.room; ws.roomAt = gh.roomAt; members.get(gh.room).add(ws); gh.room = null; } }
      send(ws, { t: 'ready', user: ws.user, coins: coins(ws.user), gifts: allGifts(), ucols: activeColors(), ufx: activeFx() });
      try { chResume(ws); } catch {}
      if (!ws.emb) for (const c of calls.values()) if (c.to === ws.user && c.state === 'ring') {
        send(ws, { t: 'call_in', id: c.id, from: c.from, kind: c.kind, role: roleOf(c.from), xp: xpOf(c.from) });
        if (c.waiting) { c.waiting = false; clearTimeout(c.timer); c.timer = setTimeout(() => callEnd(c, 'noanswer'), 45e3); send(c.fromWs, { t: 'call_ringing', id: c.id, to: c.to, kind: c.kind }); }   // the user came online: now it rings
      }
      if (!ws.emb && goneAt.has(ws.user)) { goneAt.delete(ws.user); setImmediate(() => userRooms(ws.user).forEach(castRoster)); }
      return online();
    }
    if (!ws.user) return;
    if (typeof m.t === 'string' && m.t.startsWith('call_')) return callMsg(ws, m);
    if (m.t === 'tabs') {
      const old = ws.tabs || new Set();
      ws.tabs = new Set((Array.isArray(m.rooms) ? m.rooms : []).slice(0, 30).map(x => String(x).slice(0, 60)));
      for (const r1 of new Set([...old, ...ws.tabs])) if (old.has(r1) !== ws.tabs.has(r1) && r1 !== ws.room) castRoster(r1);
      for (const r1 of old) if (!ws.tabs.has(r1) && r1 !== ws.room) purgeRoomMsgs(r1);
      return;
    }
    if (m.t === 'leave') {   // the user closed a room tab on purpose
      const r1 = String(m.room || '');
      if (r1 && ws.room === r1) leaveRoom(ws);
      else if (r1 && ws.user) { try { db.prepare('delete from room_seen where user=? and room=?').run(ws.user, r1); db.prepare('delete from room_since where user=? and room=?').run(ws.user, r1); } catch {} }
      if (r1 && ws.room !== r1) { try { ws.tabs && ws.tabs.delete(r1); } catch {} purgeRoomMsgs(r1); }
      return;
    }
    if (/^song_/.test(m.t)) return onSong(ws, m);
    if (m.t === 'bye') { ws._bye = true; return; }
    if (m.t === 'ludo') return ludoAct(ws, m);
    if (m.t === 'chess') return chessAct(ws, m);
    if (m.t === 'vis') { ws.vis = !!m.v; if (m.v) send(ws, { t: 'vis_ok' }); const was = ws.hiddenAt; if (m.v) { ws._bgOut = 0; ws._bgAll = 0; } ws.hiddenAt = m.v ? 0 : Date.now(); if (m.v && was && Date.now() - was > AWAY_MS) { goneAt.delete(ws.user); online(); userRooms(ws.user).forEach(castRoster); } return; }   // app on screen (true) or in the background (false)   // the browser/tab is closing: show offline without the grace period
    if (m.t === 'logout') {   // signed out: offline, out of every room
      if (!ws.user) return;
      if (m.endpoint) { try { PUSH.drop(ws.user, m.endpoint); } catch {} }
      const u0 = ws.user;
      try { db.prepare("update users set presence='offline' where name=?").run(u0); } catch {}
      for (const w of wss.clients) if (w.user === u0) { try { w.tabs = new Set(); } catch {} }
      ghosts.delete(u0);
      const rooms0 = new Set(); for (const w of wss.clients) if (w.user === u0 && w.room) rooms0.add(w.room);
      for (const w of [...wss.clients]) if (w.user === u0 && w.room) leaveRoom(w);
      for (const r0 of rooms0) { try { db.prepare('delete from room_seen where user=? and room=?').run(u0, r0); db.prepare('delete from room_since where user=? and room=?').run(u0, r0); } catch {} purgeRoomMsgs(r0); }
      online(); return;
    }
    if (m.t === 'join') {
      const ok = roomOk(m.room) && (!/^dm:/.test(m.room) || m.room.slice(3).split(':').includes(ws.user));
      if (!ok) return;
      const bn = db.prepare('select until from bans where room=? and user=?').get(m.room, ws.user);
      if (bn) { if (bn.until === 0 || bn.until > Date.now()) return send(ws, { t: 'denied', room: m.room, error: bn.until ? (() => { const t = Math.round((bn.until - Date.now()) / 1000); return `You are suspended from this chatroom for ${Math.floor(t / 86400)} days ${Math.floor(t % 86400 / 3600)} hours ${Math.floor(t % 3600 / 60)} minutes ${t % 60} seconds.`; })() : 'You are banned from this chatroom.' }); db.prepare('delete from bans where room=? and user=?').run(m.room, ws.user); }
      if (!/^dm:/.test(m.room) && !isSA(ws.user)) {
        if (cfg(m.room).locked && !canMod(m.room, ws.user) && ![...(members.get(m.room) || [])].some(w => w.user === ws.user)) return send(ws, { t: 'denied', room: m.room, error: 'This chatroom is locked. Only the owner and moderators can enter.' });
        const cap = roomCapFor(db.prepare('select name,cat,owner,cap from rooms where name=?').get(m.room));
        if (cap) { const here = new Set([...(members.get(m.room) || [])].filter(w => w !== ws).map(w => w.user)); if (!here.has(ws.user) && here.size >= cap) return send(ws, { t: 'denied', room: m.room, error: `This room is full (${cap} users).` }); }
      }
      if (!/^dm:/.test(m.room) && !canMod(m.room, ws.user)) {
        const need = db.prepare('select minlv from rooms where name=?').get(m.room)?.minlv || 0;
        if (need && level(xpOf(ws.user)) < need) return send(ws, { t: 'denied', room: m.room, error: `This room needs level ${need} or higher to enter.` });
      }
      const sameRoom = ws.room === m.room;
      leaveRoom(ws, true);   // switching tabs/rooms is not leaving: no 'left' line, and the 60-minute 'entered' memory is kept
      ws.room = m.room; ws.roomAt = Date.now();
      if (!members.has(m.room)) members.set(m.room, new Set());
      // Tapping Rejoin is a fresh entry: everyone sees 'has entered' and the old chat is not shown again
      if (m.fresh && !/^dm:/.test(m.room)) { try { db.prepare('delete from room_seen where user=? and room=?').run(ws.user, m.room); db.prepare('delete from room_since where user=? and room=?').run(ws.user, m.room); } catch {} }
      const wasHere = !m.fresh && (sameRoom || [...members.get(m.room)].some(w => w.user === ws.user && w !== ws) || !!recentlyIn(ws.user, m.room));
      members.get(m.room).add(ws);
      const isDm = /^dm:/.test(m.room);
      let sinceTs = 0;
      if (!isDm) { try { const row = db.prepare('select ts from room_since where user=? and room=?').get(ws.user, m.room); if (wasHere && row) sinceTs = row.ts; else db.prepare('insert or replace into room_since(user,room,ts) values(?,?,?)').run(ws.user, m.room, Date.now()); } catch {} }
      if (!isDm) send(ws, { t: 'roominfo', room: m.room, owner: ownerOf(m.room) || STAFF_USER, mods: db.prepare('select user from room_mods where room=?').all(m.room).map(x => x.user), supers: db.prepare('select user from room_mods where room=? and super=1').all(m.room).map(x => x.user), cap: db.prepare('select cap from rooms where name=?').get(m.room)?.cap || 0, descr: db.prepare('select descr from rooms where name=?').get(m.room)?.descr || '', minlv: db.prepare('select minlv from rooms where name=?').get(m.room)?.minlv || 0, announce: cfg(m.room).announce || '', users: roster(m.room), fav: !!db.prepare('select 1 from favs where user=? and room=?').get(ws.user, m.room) });
      if (!isDm) send(ws, songView(m.room));
      const hist = decorate(db.prepare('select id,reply_to,user,text,kind,ts,(select role from users where name=msgs.user) role,(select xp from users where name=msgs.user) xp from msgs where room=? and not exists(select 1 from blocks where (a=? and b=msgs.user) or (b=? and a=msgs.user)) order by id desc limit 50').all(m.room, ws.user, ws.user).reverse());
      const roomHist = (!isDm && sinceTs && !m.have) ? decorate(db.prepare('select id,reply_to,user,text,kind,ts,(select role from users where name=msgs.user) role,(select xp from users where name=msgs.user) xp from msgs where room=? and ts>=? and not exists(select 1 from blocks where (a=? and b=msgs.user) or (b=? and a=msgs.user)) order by id desc limit 100').all(m.room, sinceTs, ws.user, ws.user).reverse()) : [];
      send(ws, { t: 'history', room: m.room, items: isDm ? hist : roomHist });   // rooms: you only see what is said while you are inside
      if (!isDm) { if (!wasHere && !isInv(ws.user)) entMark(ws.user, m.room); if (!wasHere && !isInv(ws.user)) cast(m.room, { t: 'enter', room: m.room, user: ws.user, role: roleOf(ws.user), xp: xpOf(ws.user), ts: Date.now() }); castRoster(m.room); }
      if (!isDm && !wasHere) abWelcome(ws, m.room);
      if (tp && isTpRoom(m.room)) { ensureTp(m.room); setTimeout(() => send(ws, { t: 'tp', room: m.room, view: tp.getView(m.room, ws.user) }), 50); }
      if (!isDm && gameOf(m.room) && gameOf(m.room) !== 'tp') { ws._gp = null; gpSend(m.room, ws); }
      if (games.has(m.room)) send(ws, unoState(games.get(m.room), ws.user));
    } else if (!ws.room) return;
    else if (m.t === 'typing') {   // "…" bubble for the others in the room (throttled, never stored)
      const now = Date.now(); if (now - (ws._typAt || 0) < 1500 || isInv(ws.user)) return; ws._typAt = now;
      members.get(ws.room)?.forEach(w => { if (w !== ws && w.user !== ws.user && !isBlocked(ws.user, w.user)) send(w, { t: 'typing', room: ws.room, user: ws.user }); });
    }
    else if (m.t === 'react') {   // emoji reaction on a chat line: tap the same emoji again to take it back, another emoji replaces it
      const now = Date.now(); if (now - (ws._rxAt || 0) < 300) return; ws._rxAt = now;
      const id = +m.id | 0, emo = String(m.emo || ''); if (!id || !REACT_SET.includes(emo)) return;
      const q = db.prepare('select id,room,kind from msgs where id=?').get(id); if (!q || q.room !== ws.room || !['msg', 'image', 'voice'].includes(q.kind)) return;
      if (!speakOk(ws)) return;
      const cur = db.prepare('select emo from msg_react where mid=? and user=?').get(id, ws.user);
      if (cur && cur.emo === emo) db.prepare('delete from msg_react where mid=? and user=?').run(id, ws.user); else db.prepare('insert or replace into msg_react(mid,user,emo) values(?,?,?)').run(id, ws.user, emo);
      cast(ws.room, { t: 'react', room: ws.room, id, rx: rxOf(id) });
    }
    else if (m.t === 'msg') {
      ws.roomAt = Date.now();   // talking restarts the 60-minute idle timer
      const text = String(m.text || '').trim().slice(0, 500);
      if (!text) return;
      if (/^\/botlimit(\s|$)/i.test(text)) return botLimit(ws, text);
      if (/^\/bot(\s|$)/i.test(text)) return botCommand(ws, text).catch(e => console.error('[bot]', e));
      if (text[0] === '/') return command(ws, text);
      if (text[0] === '!') return gameRoute(ws, text);
      if (!speakOk(ws)) return;
      if (abScreen(ws, text)) return;
      const o = { user: ws.user, text, kind: 'msg', ts: Date.now(), role: roleOf(ws.user), xp: xpOf(ws.user) };
      let rto = 0; if (m.reply) { const q = db.prepare('select id,room from msgs where id=?').get(+m.reply | 0); if (q && q.room === ws.room) rto = q.id; }
      o.id = Number(db.prepare('insert into msgs(room,user,text,kind,ts,reply_to) values(?,?,?,?,?,?)').run(ws.room, o.user, o.text, o.kind, o.ts, rto).lastInsertRowid); actAdd(o.user, 'msg', 1);
      if (rto) o.rp = rpOf(rto);
      if (!ws.room.startsWith('dm:')) notifyMentions(text, ws.user, `in ${ws.room}`, 'room:' + ws.room);
      addXp(ws.user, 1); lbAdd('active', ws.user, 1); roomXp(ws.room, 1);
      cast(ws.room, { t: 'msg', room: ws.room, ...o });
    } else if (m.t === 'media') {
      ws.roomAt = Date.now();
      const url = String(m.url || ''), kind = m.kind === 'voice' ? 'voice' : 'image';
      if (!MEDIA_URL.test(url) || !fs.existsSync('.' + url)) return;
      if (!speakOk(ws)) return;
      const dur = Math.max(0, Math.min(300, Math.round(+m.dur || 0)));
      const o = { user: ws.user, text: kind === 'voice' ? url + '|' + dur : url, kind, ts: Date.now(), role: roleOf(ws.user), xp: xpOf(ws.user) };
      o.id = Number(db.prepare('insert into msgs(room,user,text,kind,ts) values(?,?,?,?,?)').run(ws.room, o.user, o.text, o.kind, o.ts).lastInsertRowid);
      cast(ws.room, { t: 'msg', room: ws.room, ...o });
    } else if (m.t === 'gift') { ws.roomAt = Date.now(); giftOne(ws, m.to, m.gift); }
    else if (m.t === 'mod') moderate(ws, m.act, String(m.user || ''), (+m.minutes || 10) * 60);
    else if (m.t === 'uno') unoAct(ws.room, ws.user, m);
  }
}
// ---------- Fun Zone: Ludo (server-authoritative multiplayer) ----------
// The server owns the dice and the board. Before every roll it publishes sha256(secret:dice); the secret and dice are revealed with the roll so anyone can verify the result was fixed beforehand.
// ---------- Chess (Fun Zone): live games between two players, server keeps the clocks and checks every move ----------
const CE = (() => { const m = { exports: {} }; new Function('module', 'self', fs.readFileSync(fileURLToPath(new URL('./public/chess-engine.js', import.meta.url)), 'utf8'))(m, undefined); return m.exports; })();
db.exec(`create table if not exists chess_rating(user text primary key, r int default 1200, w int default 0, l int default 0, d int default 0);
create table if not exists chess_games(id integer primary key autoincrement, ts int, white text, black text, result text, reason text, tc text, plies int, pgn text);
create index if not exists chess_games_ts on chess_games(ts)`);
const CHESS = new Map(); let chessSeq = 0;
const CH_TC = { '1+0': [60, 0], '3+0': [180, 0], '3+2': [180, 2], '5+0': [300, 0], '10+0': [600, 0], '15+10': [900, 10], '30+0': [1800, 0] };
const chSocks = u => [...wss.clients].filter(w => w.user === u && w.readyState === 1);
const chRating = u => db.prepare('select r,w,l,d from chess_rating where user=?').get(u) || { r: 1200, w: 0, l: 0, d: 0 };
const chActive = u => { for (const t of CHESS.values()) if (t.st !== 'done' && (t.w === u || t.b === u || (t.st === 'wait' && t.host === u))) return t; return null; };
const chRecent = u => { for (const t of CHESS.values()) if (t.st === 'done' && (t.w === u || t.b === u)) return t; return null; };
function chView(t, u) {
  const now = Date.now(), live = t.st === 'play', clk = { w: t.clk.w, b: t.clk.b };
  if (live) clk[t.s.t] = Math.max(0, clk[t.s.t] - (now - t.ts));
  const st = CE.status(t.s);
  return { id: t.id, w: t.w, b: t.b, wr: t.w ? chRating(t.w).r : 0, br: t.b ? chRating(t.b).r : 0, tc: t.tcs, st: t.st, fen: CE.toFEN(t.s), turn: t.s.t, moves: t.moves, last: t.last, clk, live, you: t.w === u ? 'w' : t.b === u ? 'b' : 's', check: !t.s ? false : CE.inCheck(t.s), over: t.st === 'done' ? { result: t.result, reason: t.reason, winner: t.winner, delta: t.delta || null } : null, draw: t.drawBy || '', rem: [...(t.rem || [])], host: t.host, watchers: t.spec.size, ended: st.over };
}
const chTell = (t, users, o) => { for (const x of users) for (const w of chSocks(x)) send(w, o); };
const chPeople = t => [t.w, t.b, ...t.spec].filter(Boolean);
function chSync(t) { for (const x of new Set(chPeople(t))) for (const w of chSocks(x)) send(w, { t: 'chess', a: 'table', table: chView(t, x) }); }
function chLobby() {
  const open = [...CHESS.values()].filter(t => t.st === 'wait').map(t => ({ id: t.id, host: t.host, r: chRating(t.host).r, tc: t.tcs, col: t.pref })).slice(-30).reverse();
  const live = [...CHESS.values()].filter(t => t.st === 'play').map(t => ({ id: t.id, w: t.w, b: t.b, wr: chRating(t.w).r, br: chRating(t.b).r, tc: t.tcs, n: t.moves.length })).slice(-12).reverse();
  return { open, live };
}
function chCastLobby() { const l = chLobby(); for (const w of wss.clients) if (w._chs && w.readyState === 1) send(w, { t: 'chess', a: 'lobby', ...l, me: chRating(w.user) }); }
function chResume(ws) { const t = chActive(ws.user); if (t) send(ws, { t: 'chess', a: 'table', table: chView(t, ws.user), resume: true }); }
function chArm(t) {
  clearTimeout(t.timer); if (t.st !== 'play') return;
  const side = t.s.t, left = t.clk[side] - (Date.now() - t.ts);
  t.timer = setTimeout(() => { if (t.st === 'play' && t.s.t === side) chEnd(t, side === 'w' ? '0-1' : '1-0', t.moves.length < 2 ? 'aborted' : 'timeout', t.moves.length < 2 ? '' : (side === 'w' ? 'b' : 'w')); }, Math.max(50, left + 60));
}
function chEnd(t, result, reason, winner) {
  if (t.st === 'done') return;
  clearTimeout(t.timer); t.st = 'done'; t.result = reason === 'aborted' ? '*' : result; t.reason = reason; t.winner = winner || ''; t.drawBy = ''; t.rem = new Set();
  const plies = t.moves.length;
  if (reason !== 'aborted' && plies >= 6 && t.w && t.b && t.w !== t.b) {
    const a = chRating(t.w), b = chRating(t.b), ea = 1 / (1 + Math.pow(10, (b.r - a.r) / 400)), sa = t.winner === 'w' ? 1 : t.winner === 'b' ? 0 : 0.5;
    const ka = a.w + a.l + a.d < 30 ? 32 : 20, kb = b.w + b.l + b.d < 30 ? 32 : 20;
    const da = Math.round(ka * (sa - ea)), db2 = Math.round(kb * ((1 - sa) - (1 - ea)));
    const up = (u, r0, d, col) => db.prepare('insert into chess_rating(user,r,w,l,d) values(?,?,?,?,?) on conflict(user) do update set r=?, w=w+?, l=l+?, d=d+?').run(u, Math.max(100, r0 + d), col === 1 ? 1 : 0, col === 0 ? 1 : 0, col === .5 ? 1 : 0, Math.max(100, r0 + d), col === 1 ? 1 : 0, col === 0 ? 1 : 0, col === .5 ? 1 : 0);
    up(t.w, a.r, da, sa); up(t.b, b.r, db2, 1 - sa);
    t.delta = { w: da, b: db2, wr: Math.max(100, a.r + da), br: Math.max(100, b.r + db2) };
  }
  if (reason !== 'aborted') { try { db.prepare('insert into chess_games(ts,white,black,result,reason,tc,plies,pgn) values(?,?,?,?,?,?,?,?)').run(Date.now(), t.w, t.b, t.result, reason, t.tcs, plies, t.moves.map((m, i) => (i % 2 ? '' : (i / 2 + 1) + '. ') + m.san).join(' ')); } catch {} }
  chSync(t); chCastLobby();
  t.gc = setTimeout(() => { if (CHESS.get(t.id) === t) CHESS.delete(t.id); }, 15 * 60e3);
}
function chStart(t, w, b) {
  t.w = w; t.b = b; t.st = 'play'; t.s = CE.fromFEN(); t.moves = []; t.last = null; t.clk = { w: t.base * 1000, b: t.base * 1000 }; t.ts = Date.now(); t.drawBy = ''; t.rem = new Set(); t.off = {};
  chArm(t); chSync(t); chCastLobby();
}
function chessAct(ws, m) {
  const u = ws.user; if (!u) return; const a = String(m.a || '');
  const err = e => send(ws, { t: 'chess', a: 'err', error: e });
  if (a === 'sub') { ws._chs = true; send(ws, { t: 'chess', a: 'lobby', ...chLobby(), me: chRating(u) }); const t = chActive(u); if (t) send(ws, { t: 'chess', a: 'table', table: chView(t, u) }); return; }
  if (a === 'unsub') { ws._chs = false; return; }
  if (a === 'top') { send(ws, { t: 'chess', a: 'top', list: db.prepare('select user,r,w,l,d from chess_rating where w+l+d>0 order by r desc limit 15').all() }); return; }
  if (a === 'create') {
    if (chActive(u)) return err('You already have a chess game open.');
    const tcs = String(m.tc || ''); if (!CH_TC[tcs]) return err('Pick a time setting.');
    const t = { id: String(++chessSeq), host: u, pref: ['w', 'b'].includes(m.col) ? m.col : 'r', tcs, base: CH_TC[tcs][0], inc: CH_TC[tcs][1], st: 'wait', w: '', b: '', s: CE.fromFEN(), moves: [], last: null, clk: { w: 0, b: 0 }, ts: 0, spec: new Set(), rem: new Set(), off: {} };
    CHESS.set(t.id, t); t.timer = setTimeout(() => { if (t.st === 'wait') { CHESS.delete(t.id); chTell(t, [t.host], { t: 'chess', a: 'left' }); chCastLobby(); } }, 10 * 60e3);
    chTell(t, [u], { t: 'chess', a: 'table', table: { ...chView(t, u), you: 'w', w: u } }); chCastLobby(); return;
  }
  if (a === 'cancel') { const t = chActive(u); if (!t || t.st !== 'wait') return; clearTimeout(t.timer); CHESS.delete(t.id); send(ws, { t: 'chess', a: 'left' }); for (const w of chSocks(u)) send(w, { t: 'chess', a: 'left' }); chCastLobby(); return; }
  if (a === 'join') {
    const t = CHESS.get(String(m.id || '')); if (!t || t.st !== 'wait') return err('That game is no longer open.');
    if (t.host === u) return err('This is your own game.');
    if (chActive(u)) return err('Finish your current chess game first.');
    clearTimeout(t.timer);
    const hostWhite = t.pref === 'w' ? true : t.pref === 'b' ? false : Math.random() < .5;
    hostWhite ? chStart(t, t.host, u) : chStart(t, u, t.host); return;
  }
  if (a === 'watch') { const t = CHESS.get(String(m.id || '')); if (!t || t.st === 'wait') return err('Game not found.'); if (t.w !== u && t.b !== u) t.spec.add(u); send(ws, { t: 'chess', a: 'table', table: chView(t, u) }); return; }
  if (a === 'unwatch') { for (const t of CHESS.values()) t.spec.delete(u); return; }
  if (a === 'leave') { for (const t of CHESS.values()) t.spec.delete(u); const r = chRecent(u); if (r && r.st === 'done') { /* keep it for rematch */ } send(ws, { t: 'chess', a: 'left' }); return; }
  const t = m.id ? CHESS.get(String(m.id)) : (chActive(u) || chRecent(u)); if (!t || (t.w !== u && t.b !== u)) return err('No game found.');
  const side = t.w === u ? 'w' : 'b', opp = side === 'w' ? t.b : t.w;
  if (a === 'move') {
    if (t.st !== 'play') return; if (t.s.t !== side) return err('Not your turn.');
    const f = +m.from, to = +m.to, pr = ['q', 'r', 'b', 'n'].includes(String(m.promo || '').toLowerCase()) ? String(m.promo).toLowerCase() : 'q';
    if (!(f >= 0 && f < 64 && to >= 0 && to < 64)) return err('Illegal move.');
    const list = CE.moves(t.s), c = list.filter(x => x.f === f && x.t === to); if (!c.length) { send(ws, { t: 'chess', a: 'table', table: chView(t, u) }); return err('Illegal move.'); }
    const mv = c.length > 1 ? c.find(x => x.p === pr) : c[0];
    const now = Date.now(); t.clk[side] -= now - t.ts;
    if (t.clk[side] <= 0) { t.clk[side] = 0; return chEnd(t, side === 'w' ? '0-1' : '1-0', t.moves.length < 2 ? 'aborted' : 'timeout', t.moves.length < 2 ? '' : (side === 'w' ? 'b' : 'w')); }
    const san = CE.san(t.s, mv, list); CE.make(t.s, mv);
    if (t.moves.length >= 2) t.clk[side] += t.inc * 1000;
    t.moves.push({ san, f: mv.f, t: mv.t }); t.last = [mv.f, mv.t]; t.ts = now; t.drawBy = '';
    const st = CE.status(t.s);
    if (st.over) return chEnd(t, st.winner === 'w' ? '1-0' : st.winner === 'b' ? '0-1' : '1/2-1/2', st.result, st.winner);
    chArm(t); chSync(t); return;
  }
  if (a === 'resign') { if (t.st !== 'play') return; return chEnd(t, side === 'w' ? '0-1' : '1-0', t.moves.length < 2 ? 'aborted' : 'resign', t.moves.length < 2 ? '' : (side === 'w' ? 'b' : 'w')); }
  if (a === 'abort') { if (t.st !== 'play' || t.moves.length >= 2) return; return chEnd(t, '*', 'aborted', ''); }
  if (a === 'draw') { if (t.st !== 'play') return; if (t.drawBy && t.drawBy !== u) return chEnd(t, '1/2-1/2', 'agreement', ''); if (t.moves.length < 2) return err('Play a few moves first.'); t.drawBy = u; chSync(t); return; }
  if (a === 'drawdec') { if (t.st !== 'play' || !t.drawBy || t.drawBy === u) return; t.drawBy = ''; chSync(t); return; }
  if (a === 'rematch') {
    if (t.st !== 'done' || !t.w || !t.b) return; t.rem.add(u);
    if (t.rem.size < 2) { chSync(t); return; }
    clearTimeout(t.gc); CHESS.delete(t.id);
    const n = { id: String(++chessSeq), host: t.host, pref: 'r', tcs: t.tcs, base: t.base, inc: t.inc, st: 'wait', w: '', b: '', s: CE.fromFEN(), moves: [], last: null, clk: { w: 0, b: 0 }, ts: 0, spec: new Set(), rem: new Set(), off: {} };
    CHESS.set(n.id, n); chStart(n, t.b, t.w); return;
  }
}
// a player whose phone is off or disconnected for a minute loses the game (or it is aborted when the game had barely started)
setInterval(() => {
  const now = Date.now();
  for (const t of CHESS.values()) {
    if (t.st === 'wait') { if (!chSocks(t.host).length) { t.offAt = t.offAt || now; if (now - t.offAt > 120e3) { clearTimeout(t.timer); CHESS.delete(t.id); chCastLobby(); } } else t.offAt = 0; continue; }
    if (t.st !== 'play') continue;
    const off = ['w', 'b'].filter(s => !chSocks(t[s]).length);
    for (const s of ['w', 'b']) { if (off.includes(s)) t.off[s] = t.off[s] || now; else t.off[s] = 0; }
    const gone = off.filter(s => now - t.off[s] > 60e3);
    if (gone.length === 2 || (gone.length === 1 && t.moves.length < 2)) chEnd(t, '*', 'aborted', '');
    else if (gone.length === 1) chEnd(t, gone[0] === 'w' ? '0-1' : '1-0', 'abandoned', gone[0] === 'w' ? 'b' : 'w');
  }
}, 10e3);

const LUDO = new Map(); let ludoSeq = 0; const LD_LIVES = 6;
const LD_INVT = new Map();   // user -> time of last invite (10 s cooldown)   // a missed turn costs one chance; losing all 6 loses the game
const LD_START = [0, 13, 26, 39], LD_SAFE = new Set([0, 13, 26, 39, 8, 21, 34, 47]), LD_FEES = [0, 50, 100, 500, 1000], LD_TURNS = [15, 25, 40, 60];
const LD_RULES = { startAt: 6, sixAgain: true, sixOut: true, safe: true, oneCut: false, oneSkip: false, sixOut3: false, sixSkip: true, capAgain: true, homeAgain: true, mustCutHome: false, mustCut: false, mustOut: false, barrier: false };
const ldRules = (cur, inp) => { const r = { ...cur }; if (inp && typeof inp === 'object') { for (const k of Object.keys(LD_RULES)) if (k in inp) r[k] = k === 'startAt' ? (+inp[k] === 1 ? 1 : 6) : !!inp[k]; } return r; };
const ldAbs = (c, rel) => (LD_START[c] + rel) % 52;
const ldSocks = u => [...wss.clients].filter(w => w.user === u && w.readyState === 1);
const ldOf = u => [...LUDO.values()].find(t => t.seats.some(s => s.user === u && !s.gone));
const ldHumans = t => t.seats.filter(s => !s.bot && !s.gone);
function ldCommit(t) { const s = crypto.randomBytes(8).toString('hex'), d = crypto.randomInt(1, 7); t.pre = { s, d, h: crypto.createHash('sha256').update(s + ':' + d).digest('hex') }; }
const ldCur = t => t.seats[t.turn];
const ldMate = c => (c + 2) % 4;
// Team Up: once a player has all four tokens home, they move their teammate's tokens instead
function ldCol(t) { const s = ldCur(t); if (t.mode === 'team' && t.tok[s.c].every(p => p === 56) && t.seats.some(x => x.c === ldMate(s.c) && !x.out)) return ldMate(s.c); return s.c; }
const ldFoe = (t, col, o) => o.c !== col && !o.out && !(t.mode === 'team' && o.c === ldMate(col));
const ldSafeAt = (t, a) => LD_START.includes(a) || (t.rules.safe && LD_SAFE.has(a));
// Barrier rule (Hard mode): two coins of one colour (in Team Up: of one team) on the same track cell are a pair. A pair cannot be cut and
// opponents may land on top of it. When the landing player then has two coins of their own on that cell, every opposing coin there is cut.
function ldTeamN(t, col, a, skip) { // how many coins of col's team stand on absolute cell a (not counting coin `skip` of col)
  let n = 0; const cs = t.mode === 'team' ? [col, ldMate(col)] : [col];
  for (const c of cs) t.tok[c].forEach((q, i) => { if (q >= 0 && q <= 50 && ldAbs(c, q) === a && !(c === col && i === skip)) n++; });
  return n;
}
function ldCutList(t, col, np, skip, extra = 0) { // opposing coins [c, i] that landing on relative cell np would cut
  if (np > 50) return []; const a = ldAbs(col, np); if (ldSafeAt(t, a)) return [];
  const own = ldTeamN(t, col, a, skip) + 1 + extra, out = [], seen = new Set();
  for (const o of t.seats) if (ldFoe(t, col, o)) {
    const team = t.mode === 'team' ? [o.c, ldMate(o.c)] : [o.c], key = Math.min(...team); if (seen.has(key)) continue; seen.add(key);
    const here = []; for (const c of team) t.tok[c].forEach((q, i) => { if (q >= 0 && q <= 50 && ldAbs(c, q) === a) here.push([c, i]); });
    if (here.length >= 2 && own < 2) continue;   // a pair is safe (both modes) unless the lander also has a pair there
    out.push(...here);
  }
  return out;
}
function ldCapN(t, col, np, extra = 0) { return ldCutList(t, col, np, -1, extra).length; }
function ldBlocked(t, col, p, np) { // Hard mode: an opposing pair (never on a safe/start cell) cannot be passed. Landing on it is allowed (stacking / cutting it with your own pair).
  for (let r = p === -1 ? 0 : p + 1; r <= Math.min(np, 50); r++) {
    const a = ldAbs(col, r);
    if (ldSafeAt(t, a)) continue;
    if (r === np) continue;   // landing on top of a pair is allowed (stack); only passing over it is blocked
    const seen = new Set();
    for (const o of t.seats) if (ldFoe(t, col, o)) {
      const team = t.mode === 'team' ? [o.c, ldMate(o.c)] : [o.c], key = Math.min(...team); if (seen.has(key)) continue; seen.add(key);
      if (team.reduce((n, c) => n + t.tok[c].filter(q => q >= 0 && q <= 50 && ldAbs(c, q) === a).length, 0) >= 2) return true;
    }
  }
  return false;
}
// Barrier rule: two coins of one colour on the same track cell (not a safe / start cell, not in the home lane) move only together,
// and only with an even roll: both coins move half the roll (2 -> 1 step each, 4 -> 2, 6 -> 3).
function ldPair(t, col, k) {
  // Hard mode (barrier on): a pair moves together, only with an even roll (each coin moves half the roll). Normal mode: coins move one by one.
  if (!t.rules.barrier) return -1; const tk = t.tok[col], p = tk[k];
  if (p < 1 || p > 50 || ldSafeAt(t, ldAbs(col, p))) return -1;
  return tk.findIndex((q, i) => i !== k && q === p);
}
function ldLegal(t) {
  const d = t.d, col = ldCol(t), tk = t.tok[col], R = t.rules; let out = [];
  if (!d) return out;
  const outRoll = d === R.startAt || (d === 6 && R.sixOut);
  tk.forEach((p, k) => {
    let np; const j = ldPair(t, col, k);
    if (p === -1) { if (!outRoll) return; np = 0; } else { if (p === 56) return; let st = d; if (j >= 0) { if (d % 2) return; st = d / 2; } np = p + st; if (np > 56) return; }
    if (np > 50 && p <= 50 && R.mustCutHome && !t.cut[col]) return;
    if (R.barrier && ldBlocked(t, col, p, np)) return;
    out.push(k);
  });
  if (R.mustCut) { const c = out.filter(k => ldPair(t, col, k) < 0 && ldCapN(t, col, tk[k] === -1 ? 0 : tk[k] + d) > 0); if (c.length) out = c; }
  if (R.mustOut && outRoll) { const o = out.filter(k => tk[k] === -1); if (o.length) out = o; }
  return out;
}
function ldView(t, me) {
  const s = t.st === 'play' ? ldCur(t) : null;
  return { id: t.id, host: t.host, fee: t.fee, max: t.max, mode: t.mode, rules: t.rules, n: t.n, botLvl: t.botLvl, ctl: s ? ldCol(t) : null, priv: !!t.priv, turnS: t.turnMs / 1000, inv: t.seats.some(s => s.user === me) ? [...t.inv] : [], voice: [...t.voice], spec: !t.seats.some(s => s.user === me), watchers: t.spec ? t.spec.size : 0, ready: t.st === 'end' ? [...(t.ready || [])] : [], st: t.st, seats: t.seats.filter(x => !x.gone).map(x => ({ user: x.user, bot: !!x.bot, c: x.c, out: !!x.out, w: x.wins || 0, lives: x.bot ? LD_LIVES : Math.max(0, LD_LIVES - (x.miss || 0)) })), tok: t.st === 'lobby' ? [0, 1, 2, 3].map(() => Array(t.n).fill(-1)) : t.tok, turn: s ? s.user : null, d: t.d, left: Math.max(0, (t.deadline || 0) - Date.now()), commit: t.pre ? t.pre.h : null, last: t.last || null, legal: s && s.user === me ? ldLegal(t) : [], winner: t.winner || null, order: t.order || [], pot: t.fee * t.paid, msg: t.msg || '' };
}
function ldSync(t) { for (const s of t.seats) if (!s.bot) for (const w of ldSocks(s.user)) send(w, { t: 'ludo', a: 'table', table: ldView(t, s.user) }); for (const u of t.spec || []) for (const w of ldSocks(u)) send(w, { t: 'ludo', a: 'table', table: ldView(t, u) }); }
const ldWatching = u => [...LUDO.values()].find(t => t.spec && t.spec.has(u));
function ldLobby() { return [...LUDO.values()].filter(t => (t.st === 'lobby' || t.st === 'play') && !t.priv).map(t => ({ id: t.id, host: t.host, fee: t.fee, max: t.max, mode: t.mode, st: t.st, n: t.seats.length, names: t.seats.map(s => s.user) })); }
function ldCastLobby() { const l = ldLobby(); for (const w of wss.clients) if (w._lud && w.readyState === 1) send(w, { t: 'ludo', a: 'lobby', list: l, live: [...LUDO.values()].filter(t => t.st === 'play').length }); }
function ldLobbyTimer(t) { clearTimeout(t.timer); t.timer = setTimeout(() => { if (t.st !== 'lobby') return; for (const x of ldHumans(t)) for (const w of ldSocks(x.user)) send(w, { t: 'ludo', a: 'left', why: 'Table closed (idle for 10 minutes)' }); ldDrop(t); }, 600000); }
const ldAllReady = t => t.st === 'end' && t.ready && t.ready.size > 0 && ldHumans(t).every(x => t.ready.has(x.user));
function ldReset(t) {   // Play Again: same table, same settings, back to the lobby
  clearTimeout(t.timer); t.ready = new Set(); t.seats = t.seats.filter(s => !s.gone); for (const s of t.seats) { s.out = false; s.miss = 0; s.paid = false; s.done = false; } t.order = []; t.holding = false;
  t.st = 'lobby'; t.tok = [0, 1, 2, 3].map(() => Array(t.n).fill(-1)); t.cut = [false, false, false, false]; t.d = null; t.last = null; t.winner = null; t.msg = ''; t.pre = null; t.paid = 0; t.sixes = 0; t.ones = 0; t.tries = 0; t.turn = 0;
  if (!t.seats.some(s => s.user === t.host && !s.bot)) { const h = ldHumans(t)[0]; if (h) t.host = h.user; }
  ldLobbyTimer(t); ldSync(t); ldCastLobby();
}
function ldDrop(t) { for (const x of t.seats) if (!x.bot) for (const w of ldSocks(x.user)) send(w, { t: 'ludo', a: 'left' }); for (const u of t.spec || []) for (const w of ldSocks(u)) send(w, { t: 'ludo', a: 'left', why: 'The game has ended' }); clearTimeout(t.timer); LUDO.delete(t.id); ldCastLobby(); }
function ldErr(ws, error) { send(ws, { t: 'ludo', a: 'err', error }); }
function ldNext(t, again) {
  if (again) { t.sixes = t.sixes || 0; } else { t.sixes = 0; t.ones = 0; let n = t.turn; for (let i = 0; i < t.seats.length; i++) { n = (n + 1) % t.seats.length; if (!t.seats[n].out && !t.seats[n].done) break; } t.turn = n; }
  t.tries = 0; t.hold = false; t.d = null; t.msg = ''; ldCommit(t); ldArm(t); ldSync(t);
}
function ldArm(t) {
  t.holding = false; clearTimeout(t.timer); if (t.st !== 'play') return;
  const s = ldCur(t), fast = s.bot || !hasSock(s.user), ms = fast ? 1200 : t.turnMs;
  t.deadline = Date.now() + ms;
  t.timer = setTimeout(() => ldAuto(t), ms);
}
function ldAuto(t) {
  if (t.st !== 'play') return;
  const s = ldCur(t);
  if (!s.bot) { s.miss = (s.miss || 0) + 1; if (s.miss >= LD_LIVES) return ldForfeit(t, s, 'ran out of all ' + LD_LIVES + ' chances'); }
  if (!s.bot) {   // a missed turn costs a chance, and the front coin is played automatically
    const left = Math.max(0, LD_LIVES - s.miss), note = `${s.user} missed a turn (${left} of ${LD_LIVES} chances left) — front coin auto-played`;
    if (t.d == null) ldRoll(t);
    if (t.st === 'play' && t.d != null && !t.holding && ldCur(t) === s) { const lg = ldLegal(t); if (lg.length) { ldMove(t, ldFront(t)); if (t.st === 'play') t.msg = note; ldSync(t); return; } }
    if (t.st === 'play' && !t.holding) { t.msg = note; ldHold(t); } else if (t.st === 'play') { t.msg = note; ldSync(t); }
    return;
  }
  if (t.d == null) ldRoll(t); else ldMove(t, ldPick(t));
}
function ldPick(t) {
  const s = ldCur(t), col = ldCol(t), tk = t.tok[col], lg = ldLegal(t); let best = lg[0], bs = -1;
  if (s.bot && t.botLvl === 'easy') return lg[crypto.randomInt(lg.length)];
  for (const k of lg) {
    const p = tk[k], pj = ldPair(t, col, k), np = p === -1 ? 0 : p + (pj >= 0 ? t.d / 2 : t.d); let sc = np;
    if (np === 56) sc += 200; else if (p === -1) sc += 60;
    sc += ldCapN(t, col, np, pj >= 0 ? 1 : 0) * 120; if (np <= 50 && ldSafeAt(t, ldAbs(col, np))) sc += 15;
    if (sc > bs) { bs = sc; best = k; }
  }
  return best;
}
function ldFront(t) { // the coin furthest along the track among the legal moves
  const col = ldCol(t), tk = t.tok[col], lg = ldLegal(t); let best = lg[0], bp = -2;
  for (const k of lg) if (tk[k] > bp) { bp = tk[k]; best = k; }
  return best;
}
function ldRoll(t) {
  const s = ldCur(t), R = t.rules; if (t.d != null) return;
  const d = t.pre.d; t.last = { user: s.user, d, s: t.pre.s, h: t.pre.h }; t.d = d;
  t.sixes = d === 6 ? (t.sixes || 0) + 1 : 0; t.ones = d === 1 ? (t.ones || 0) + 1 : 0;
  const col = ldCol(t);
  if (t.sixes >= 3) {
    if (R.sixOut3 && t.tok[col].includes(-1)) { const k = t.tok[col].indexOf(-1); t.tok[col][k] = 0; t.msg = `${s.user} rolled three 6s — a coin comes out`; return ldHold(t); }
    if (R.sixSkip) { t.msg = `${s.user} rolled three 6s in a row — turn lost`; return ldHold(t); }
  }
  if (t.ones >= 3) {
    t.ones = 0;
    if (R.oneCut) { let bk = -1, bp = -1; t.tok[col].forEach((p, k) => { if (p >= 0 && p <= 50 && p > bp) { bp = p; bk = k; } }); if (bk >= 0) { t.tok[col][bk] = -1; t.msg = `${s.user} rolled three 1s — a coin goes back`; } }
    if (R.oneSkip) { t.msg = `${s.user} rolled three 1s in a row — turn lost`; return ldHold(t); }
  }
  const lg = ldLegal(t);
  if (!lg.length) {
    const tc = t.tok[col], yard = tc.every(p => p === -1 || p === 56);
    t.msg = `${s.user} rolled ${d} — no move`; return ldHold(t);
  }
  ldArm(t); ldSync(t);
  if (lg.length === 1) { const ref = t.last; setTimeout(() => { if (t.st === 'play' && t.last === ref && t.d === d) ldMove(t, lg[0]); }, 900); }   // only one possible move: play it automatically
}
// show the roll for a moment, then pass the turn (or let the same player roll again)
function ldHold(t, retry) {
  t.holding = true; clearTimeout(t.timer); t.deadline = Date.now() + 1400; ldSync(t);
  t.timer = setTimeout(() => { if (t.st !== 'play') return; if (retry) { const tries = t.tries; t.d = null; ldCommit(t); t.tries = tries; t.msg = ''; ldArm(t); ldSync(t); } else ldNext(t, false); }, 1400);
}
function ldMove(t, k) {
  const s = ldCur(t), lg = ldLegal(t); if (t.d == null || !lg.includes(k)) return;
  const R = t.rules, col = ldCol(t), tk = t.tok[col], d = t.d, p = tk[k], pj = ldPair(t, col, k), np = p === -1 ? 0 : p + (pj >= 0 ? d / 2 : d); let cap = false;
  if (np <= 50) {
    for (const [c, i] of ldCutList(t, col, np, k, pj >= 0 ? 1 : 0)) { t.tok[c][i] = -1; cap = true; }
  }
  // splitting a pair that has an opposing coin on top of it: the coin left behind is cut
  let left = null;
  if (pj < 0 && p >= 1 && p <= 50 && !ldSafeAt(t, ldAbs(col, p))) {
    const a0 = ldAbs(col, p), mine = [];
    for (const c of (t.mode === 'team' ? [col, ldMate(col)] : [col])) t.tok[c].forEach((q, i) => { if (q >= 1 && q <= 50 && ldAbs(c, q) === a0 && !(c === col && i === k)) mine.push([c, i]); });
    const foe = t.seats.some(o => ldFoe(t, col, o) && t.tok[o.c].some(q => q >= 0 && q <= 50 && ldAbs(o.c, q) === a0));
    if (mine.length === 1 && foe) left = mine[0];
  }
  if (left) t.tok[left[0]][left[1]] = -1;
  tk[k] = np; if (pj >= 0) tk[pj] = np; if (cap) t.cut[col] = true;
  t.msg = cap ? `${s.user} captured a token!` : left ? `${s.user} split a pair — the coin left behind was cut` : np === 56 ? `${s.user} brought a token home` : '';
  if (t.mode === 'team' ? (tk.every(x => x === 56) && t.tok[ldMate(col)].every(x => x === 56)) : tk.every(x => x === 56)) {
    if (t.fee === 0 && t.mode === 'classic') {   // free board: keep playing for 2nd, 3rd; the last one left is the loser
      s.done = true; (t.order = t.order || []).push(s.user);
      const rest = t.seats.filter(x => !x.out && !x.done);
      if (rest.length <= 1) { if (rest[0]) { rest[0].done = true; t.order.push(rest[0].user); } return ldWin(t, t.seats.find(x => x.user === t.order[0]) || s); }
      t.msg = `${s.user} finished ${['1st', '2nd', '3rd'][t.order.length - 1] || t.order.length + 'th'}!`; return ldNext(t, false);
    }
    return ldWin(t, s);
  }
  const extra = !s.done && ((d === 6 && R.sixAgain) || (cap && R.capAgain) || (np === 56 && R.homeAgain));
  if (extra) { t.d = null; t.tries = 0; ldCommit(t); ldArm(t); ldSync(t); } else ldNext(t, false);
}
function ldWin(t, s) {
  clearTimeout(t.timer); t.st = 'end'; t.d = null; t.ready = new Set();
  const wn = t.mode === 'team' ? t.seats.filter(x => x.c === s.c || x.c === ldMate(s.c)) : [s]; t.winner = wn.map(x => x.user).join(' & '); for (const x of wn) x.wins = (x.wins || 0) + 1; t.msg = `${t.winner} ${wn.length > 1 ? 'win' : 'wins'}!`;
  if (t.order && t.order.length > 1 && t.fee === 0) t.msg = t.order.map((u, i) => (i === t.order.length - 1 ? 'Loser' : ['1st', '2nd', '3rd'][i]) + ': ' + u).join(' · ');
  if (t.fee > 0 && t.paid > 0) {
    const pot = t.fee * t.paid, names = ldHumans(t).map(x => x.user).concat(t.seats.filter(x => x.gone && x.paid).map(x => x.user));
    const hw = wn.filter(x => !x.bot && !x.gone), share = hw.length ? Math.floor(pot / wn.length) : 0;
    if (share) db.transaction(() => { for (const x of hw) { db.prepare('update users set coins=coins+? where name=?').run(share, x.user); addTx(x.user, 'game', 'Ludo: win', share); } })();
    db.prepare('delete from lc_pending where room=?').run('ludo:' + t.id); pushCoins(...names);
  }
  for (const x of t.seats) if (!x.bot) { try { mev(x.user, 'game'); } catch {} }
  for (const x of wn) if (!x.bot) { try { addXp(x.user, 20); } catch {} }
  ldSync(t); ldCastLobby(); t.timer = setTimeout(() => ldDrop(t), 300000);
}
function ldForfeit(t, s, why) {
  s.out = true; if (!s.done) t.tok[s.c] = Array(t.n).fill(-1); t.msg = `${s.user} ${why || 'left the game'}`;
  const live = t.seats.filter(x => !x.out);
  if (!live.some(x => !x.bot)) { // nobody human left
    const refund = t.fee > 0 && t.paid > 0; if (refund) { lcRefundRoom('ludo:' + t.id); pushCoins(...t.seats.filter(x => !x.bot).map(x => x.user)); }
    return ldDrop(t);
  }
  if (t.fee === 0 && t.mode === 'classic' && (t.order || []).length) { const rest = live.filter(x => !x.done); if (rest.length <= 1) { if (rest[0]) { rest[0].done = true; t.order.push(rest[0].user); } return ldWin(t, t.seats.find(x => x.user === t.order[0]) || live[0]); } }
  if (live.length === 1 || (t.mode === 'team' && live.every(x => x.c % 2 === live[0].c % 2))) return ldWin(t, live[0]);
  if (ldCur(t) === s) { t.turn = (t.turn + t.seats.length - 1) % t.seats.length; ldNext(t, false); } else ldSync(t);
}
// Live voice costs LD_VOICE_RATE coins per second for each person in it (voice MESSAGES are free).
const LD_VOICE_RATE = 5;
function ldVoiceOff(t, u, reason) {
  if (!t.voice.delete(u)) return false;
  const paid = (t.vacc && t.vacc[u]) || 0; if (t.vacc) delete t.vacc[u];
  if (paid) { try { addTx(u, 'game', `Ludo live voice (${Math.round(paid / LD_VOICE_RATE)}s)`, -paid); } catch {} }
  if (reason) for (const w of ldSocks(u)) send(w, { t: 'ludo', a: 'vstop', reason });
  if (!t.voice.size && t.vt) { clearInterval(t.vt); t.vt = null; }
  return true;
}
function ldVoiceTick(t) {
  if (LUDO.get(t.id) !== t) { for (const u of [...t.voice]) ldVoiceOff(t, u); clearInterval(t.vt); t.vt = null; return; }
  t.vacc = t.vacc || {}; const paid = [], out = [];
  for (const u of [...t.voice]) {
    const ok = db.prepare('update users set coins=coins-? where name=? and coins>=?').run(LD_VOICE_RATE, u, LD_VOICE_RATE).changes;
    if (ok) { t.vacc[u] = (t.vacc[u] || 0) + LD_VOICE_RATE; paid.push(u); } else out.push(u);
  }
  if (paid.length) pushCoins(...paid);
  for (const u of out) ldVoiceOff(t, u, 'Live voice stopped: you ran out of coins');
  if (out.length) { ldSync(t); pushCoins(...out); }
}
function ldLeave(user) {
  for (const x of LUDO.values()) if (x.voice && ldVoiceOff(x, user)) setImmediate(() => ldSync(x));
  const w0 = ldWatching(user); if (w0) { w0.spec.delete(user); for (const w of ldSocks(user)) send(w, { t: 'ludo', a: 'left' }); }
  const t = ldOf(user); if (!t) return;
  const s = t.seats.find(x => x.user === user);
  if (t.st === 'lobby') {
    t.seats = t.seats.filter(x => x !== s);
    if (!ldHumans(t).length) return ldDrop(t);
    if (t.host === user) t.host = ldHumans(t)[0].user;
    ldSync(t); ldCastLobby();
  } else if (t.st === 'play') { s.gone = true; for (const w of ldSocks(user)) send(w, { t: 'ludo', a: 'left' }); ldForfeit(t, s, 'left the game'); ldCastLobby(); }
  else { s.gone = true; if (t.ready) t.ready.delete(user); if (!ldHumans(t).length) return ldDrop(t); if (ldAllReady(t)) return ldReset(t); ldSync(t); }
  for (const w of ldSocks(user)) send(w, { t: 'ludo', a: 'left' });
}
const mode0 = m => m.mode === 'team' ? 4 : ([2, 3, 4].includes(+m.max) ? +m.max : 4);
function ludoAct(ws, m) {
  const u = ws.user; if (!u) return; const a = String(m.a || ''), t0 = ldOf(u);
  if (a === 'watch') {
    const t = LUDO.get(String(m.id)); if (!t || t.st === 'lobby') return ldErr(ws, 'This game is not running'); if (t0) return ldErr(ws, 'You are already at a table');
    if (t.priv && !t.inv.has(u)) return ldErr(ws, 'This table is private'); if (t.spec.size >= 20) return ldErr(ws, 'Too many spectators');
    const o = ldWatching(u); if (o) o.spec.delete(u); t.spec.add(u); ldSync(t); return;
  }
  if (a === 'sub') { ws._lud = true; send(ws, { t: 'ludo', a: 'lobby', list: ldLobby(), live: [...LUDO.values()].filter(t => t.st === 'play').length }); const tw = t0 || ldWatching(u); if (tw) send(ws, { t: 'ludo', a: 'table', table: ldView(tw, u) }); return; }
  if (a === 'unsub') { ws._lud = false; return; }
  if (a === 'create') {
    if (t0) return ldErr(ws, 'You are already at a table'); const fee = +m.fee | 0, max = mode0(m), turn = LD_TURNS.includes(+m.turn) ? +m.turn : 25, mode = m.mode === 'team' ? 'team' : 'classic';
    if (!(fee === 0 || (fee >= 1 && fee <= 100000))) return ldErr(ws, 'Invalid entry'); if (fee && coins(u) < fee) return ldErr(ws, 'Not enough coins for this entry');
    const t = { id: String(++ludoSeq), spec: new Set(), voice: new Set(), chat: [], host: u, fee, max, priv: !!m.priv, mode, turnMs: turn * 1000, inv: new Set(), st: 'lobby', seats: [{ user: u, c: 0 }], tok: [0, 1, 2, 3].map(() => [-1, -1, -1, -1]), n: Math.min(4, Math.max(1, +m.n | 0 || 4)), botLvl: m.botLvl === 'easy' ? 'easy' : 'hard', rules: ldRules(LD_RULES, m.rules), cut: [false, false, false, false], ones: 0, turn: 0, d: null, paid: 0, sixes: 0 };
    LUDO.set(t.id, t); ldLobbyTimer(t); ldSync(t); ldCastLobby(); return;
  }
  if (a === 'join') {
    if (t0) return ldErr(ws, 'You are already at a table'); const t = LUDO.get(String(m.id));
    if (t && t.st === 'play') {   // invited into a running game: the table grows to 4 seats
      if (!t.inv.has(u)) return ldErr(ws, 'You need an invitation to join a running game');
      const used = new Set(t.seats.map(x => x.c)), c = [1, 3, 0, 2].find(x => !used.has(x)); if (c === undefined) return ldErr(ws, 'Table is full');
      if (t.fee && coins(u) < t.fee) return ldErr(ws, 'Not enough coins for this entry');
      const cur = ldCur(t), seat = { user: u, c };
      if (t.fee) { db.transaction(() => { db.prepare('update users set coins=coins-? where name=? and coins>=?').run(t.fee, u, t.fee); db.prepare('insert into lc_pending values(?,?,?)').run('ludo:' + t.id, u, t.fee); addTx(u, 'game', 'Ludo: entry fee', -t.fee); seat.paid = true; t.paid++; })(); pushCoins(u); }
      const o = ldWatching(u); if (o) o.spec.delete(u); t.inv.delete(u); t.seats.push(seat); t.seats.sort((x, y) => x.c - y.c); t.turn = t.seats.indexOf(cur); t.max = 4; t.msg = u + ' joined as ' + ['Red', 'Green', 'Yellow', 'Blue'][c];
      ldSync(t); ldCastLobby(); return;
    }
    if (!t || t.st !== 'lobby') return ldErr(ws, 'This table is no longer open'); if (t.priv && !t.inv.has(u)) return ldErr(ws, 'This table is invite-only'); if (t.seats.length >= t.max) return ldErr(ws, 'Table is full');
    if (t.fee && coins(u) < t.fee) return ldErr(ws, 'Not enough coins for this entry');
    const used = new Set(t.seats.map(x => x.c)), c = [0, 2, 1, 3].find(x => !used.has(x)); t.seats.push({ user: u, c }); ldSync(t); ldCastLobby(); return;
  }
  if (a === 'leave') return ldLeave(u);
  const tt = t0 || ldWatching(u);
  if (a === 'chat' || a === 'vmsg' || a === 'vjoin' || a === 'vleave' || a === 'vsig' || a === 'chatlog') {
    if (!tt) return;
    const mem = [...tt.seats.filter(x => !x.bot && !x.gone).map(x => x.user), ...tt.spec];
    if (a === 'chatlog') return send(ws, { t: 'ludo', a: 'chatlog', items: tt.chat });
    if (a === 'chat') {
      const text = String(m.text || '').replace(/\s+/g, ' ').trim().slice(0, 200); if (!text) return;
      if (Date.now() - (ws._ldc || 0) < 600) return; ws._ldc = Date.now();
      const o = { from: u, text, ts: Date.now() }; tt.chat.push(o); if (tt.chat.length > 50) tt.chat.shift();
      for (const x of mem) for (const w of ldSocks(x)) send(w, { t: 'ludo', a: 'chat', ...o }); return;
    }
    if (a === 'vjoin') {
      if (coins(u) < LD_VOICE_RATE) return ldErr(ws, `Live voice costs ${LD_VOICE_RATE} coins per second — you don't have enough coins`);
      tt.voice.add(u); if (!tt.vt) tt.vt = setInterval(() => ldVoiceTick(tt), 1000); ldSync(tt); return;
    }
    if (a === 'vleave') { ldVoiceOff(tt, u); ldSync(tt); return; }
    if (a === 'vmsg') {   // voice message: free, delivered to everyone at the table (they auto-play it)
      const au = String(m.audio || ''); if (au.length > 420000 || !/^data:audio\/(webm|ogg|mp4|mpeg|wav|aac|x-m4a)(;codecs=[a-z0-9.,-]+)?;base64,[A-Za-z0-9+\/=]+$/i.test(au)) return ldErr(ws, 'That voice message could not be sent');
      if (Date.now() - (ws._ldv || 0) < 1200) return; ws._ldv = Date.now();
      const o = { from: u, text: '', vm: 1, dur: Math.max(1, Math.min(30, Math.round(+m.dur || 1))), ts: Date.now(), id: Date.now() + '' + Math.floor(Math.random() * 1000) };
      tt.chat.push({ ...o, audio: au }); if (tt.chat.length > 50) tt.chat.shift();
      const keep = tt.chat.filter(x => x.audio); if (keep.length > 6) for (const x of keep.slice(0, keep.length - 6)) delete x.audio;
      for (const x of mem) for (const w of ldSocks(x)) send(w, { t: 'ludo', a: 'chat', ...o, audio: au }); return;
    }
    if (a === 'vsig') { const to = String(m.to || ''); if (!mem.includes(to) || !tt.voice.has(u) || !tt.voice.has(to)) return; for (const w of ldSocks(to)) send(w, { t: 'ludo', a: 'vsig', from: u, data: m.data }); return; }
  }
  if (!t0) return ldErr(ws, 'You are not at a table');
  const t = t0;
  if (a === 'invite') {
    if (t.st === 'end' || (t.st === 'lobby' && t.host !== u)) return;
    { const wait = Math.ceil(((LD_INVT.get(u) || 0) + 10000 - Date.now()) / 1000); if (wait > 0) return ldErr(ws, `Please wait ${wait}s before sending another invite`); }
    const to = String(m.to || '').trim(); const row = db.prepare('select name from users where name=? collate nocase').get(to);
    if (!row) return ldErr(ws, 'No such user'); const n = row.name; if (n === u || t.seats.some(x => x.user === n)) return ldErr(ws, 'Already at this table');
    if (db.prepare('select 1 from blocks where (a=? and b=?) or (a=? and b=?)').get(u, n, n, u)) return ldErr(ws, 'You cannot invite this user');
    if (t.st === 'lobby' && t.seats.length >= t.max) return ldErr(ws, 'Table is full');
    LD_INVT.set(u, Date.now()); const join = t.st === 'play' && t.mode === 'classic' && t.seats.length < 4, watch = t.st === 'play' && !join; t.inv.add(n); for (const w of ldSocks(n)) send(w, { t: 'ludo', a: 'invite', id: t.id, from: u, fee: t.fee, max: t.st === 'play' ? 4 : t.max, watch, join });
    notify(n, 'game', join ? `${u} invited you to join a running Ludo game${t.fee ? ' (' + t.fee + ' coins entry)' : ''}` : t.st === 'play' ? `${u} invited you to watch a Ludo game` : `${u} invited you to play Ludo${t.fee ? ' (' + t.fee + ' coins entry)' : ''}`, ''); ldSync(t); send(ws, { t: 'ludo', a: 'ok', msg: 'Invitation sent to ' + n }); return;
  }
  if (a === 'color') { if (t.st !== 'lobby') return; const c = +m.c, me = t.seats.find(x => x.user === u); if (![0, 1, 2, 3].includes(c) || t.seats.some(x => x.c === c)) return ldErr(ws, 'That colour is taken'); me.c = c; ldSync(t); return; }
  if (a === 'kick') { if (t.host !== u || t.st !== 'lobby') return; const x = t.seats.find(y => y.c === +m.c && y.user !== u); if (!x) return; t.seats = t.seats.filter(y => y !== x); if (!x.bot) { t.inv.delete(x.user); for (const w of ldSocks(x.user)) send(w, { t: 'ludo', a: 'left', why: 'The host removed you from the table' }); } ldSync(t); ldCastLobby(); return; }
  if (a === 'set') {
    if (t.host !== u || t.st !== 'lobby') return; const mode = m.mode === 'team' ? 'team' : 'classic', max = mode === 'team' ? 4 : ([2, 3, 4].includes(+m.max) ? +m.max : t.max), turn = LD_TURNS.includes(+m.turn) ? +m.turn : t.turnMs / 1000;
    if (max < t.seats.length) return ldErr(ws, 'Remove a player first'); t.mode = mode; t.max = max; if (m.n !== undefined) t.n = Math.min(4, Math.max(1, +m.n | 0 || 4)); if (m.botLvl) t.botLvl = m.botLvl === 'easy' ? 'easy' : 'hard'; if (m.rules) t.rules = ldRules(t.rules, m.rules); t.turnMs = turn * 1000; ldSync(t); ldCastLobby(); return;
  }
  if (a === 'team') {   // 4 players at a running classic table can switch to Team Up (Red+Yellow vs Green+Blue)
    const hs = t.seats.find(x => x.user === t.host); if (t.st !== 'play' || t.mode !== 'classic' || !(t.host === u || (hs && hs.gone))) return;
    if (t.seats.length !== 4 || t.seats.some(x => x.gone || x.out)) return ldErr(ws, 'Team Up needs 4 active players');
    t.mode = 'team'; t.msg = 'Team Up: Red + Yellow vs Green + Blue'; ldSync(t); ldCastLobby(); return;
  }
  if (a === 'again') { if (t.st !== 'end') return; if (!t.ready) t.ready = new Set(); t.ready.add(u); if (ldAllReady(t)) ldReset(t); else ldSync(t); return; }
  if (a === 'bot') {
    if (t.host !== u || t.st !== 'lobby') return; if (t.fee) return ldErr(ws, 'Bots can only play free tables'); if (t.seats.length >= t.max) return;
    const used = new Set(t.seats.map(x => x.c)), c = (m.c !== undefined && [0, 1, 2, 3].includes(+m.c) && !used.has(+m.c)) ? +m.c : [0, 2, 1, 3].find(x => !used.has(x)); let n = 1; while (t.seats.some(x => x.user === 'Bot ' + n)) n++;
    t.seats.push({ user: 'Bot ' + n, bot: true, c }); ldSync(t); ldCastLobby(); return;
  }
  if (a === 'start') {
    if (t.host !== u || t.st !== 'lobby') return; if (t.seats.length < 2) return ldErr(ws, 'Need at least 2 players'); if (t.mode === 'team' && t.seats.length !== 4) return ldErr(ws, 'Team Up needs exactly 4 players');
    if (t.fee) {
      const poor = t.seats.filter(x => !x.bot && coins(x.user) < t.fee);
      if (poor.length) { for (const p of poor) { t.seats = t.seats.filter(x => x !== p); for (const w of ldSocks(p.user)) send(w, { t: 'ludo', a: 'left', why: 'Not enough coins' }); } ldErr(ws, poor.map(x => x.user).join(', ') + ' could not pay the entry and was removed'); ldSync(t); ldCastLobby(); return; }
      if (t.seats.length < 2) return ldErr(ws, 'Need at least 2 players');
      db.transaction(() => { for (const s of t.seats) if (!s.bot) { db.prepare('update users set coins=coins-? where name=? and coins>=?').run(t.fee, s.user, t.fee); db.prepare('insert into lc_pending values(?,?,?)').run('ludo:' + t.id, s.user, t.fee); addTx(s.user, 'game', 'Ludo: entry fee', -t.fee); s.paid = true; t.paid++; } })();
      pushCoins(...ldHumans(t).map(x => x.user));
    }
    if (t.seats.length === 2) { const h = t.seats.find(x => x.user === t.host) || t.seats[0], o = t.seats.find(x => x !== h); o.c = (h.c + 2) % 4; }   // two players sit in opposite corners
    t.seats.sort((x, y) => x.c - y.c); t.tok = [0, 1, 2, 3].map(() => Array(t.n).fill(-1)); t.cut = [false, false, false, false]; t.ones = 0; t.st = 'play'; t.turn = 0; t.sixes = 0; t.msg = ''; ldCommit(t); ldArm(t); ldSync(t); ldCastLobby(); return;
  }
  if (t.st !== 'play') return;
  const s = ldCur(t); if (s.user !== u || t.hold) return;
  if (a === 'roll') return ldRoll(t);
  if (a === 'move') return ldMove(t, +m.k);
}
// a crash in the middle of a Ludo game: give every entry fee back at the next start
for (const { room } of db.prepare("select distinct room from lc_pending where room like 'ludo:%'").all()) { lcRefundRoom(room); console.log('[Ludo] refunded interrupted game', room); }
const ghosts = new Map();
const ROOM_GRACE = AWAY_MS;   // minimised / dropped connections stay in their room this long
function closeWs(ws) {
  if (ws.user && !ws.emb && !hasSock(ws.user)) {
    const u0 = ws.user, rooms0 = userRooms(u0); if (ws.room) rooms0.push(ws.room);
    goneAt.set(u0, ws._bye ? Date.now() - AWAY_MS : Date.now());
    const upd = () => { if (hasSock(u0)) return; online(); [...new Set(rooms0)].filter(x => !x.startsWith('dm:')).forEach(castRoster); };
    setImmediate(upd); if (!ws._bye) setTimeout(upd, AWAY_MS + 1e3);
  }
  try { if (ws.user && !hasSock(ws.user)) for (const x of LUDO.values()) if (x.voice && ldVoiceOff(x, ws.user)) ldSync(x); } catch {}
  try { if (ws.user && !hasSock(ws.user)) { const lt = ldOf(ws.user); if (lt && lt.st === 'lobby') ldLeave(ws.user); } } catch {}
  try { for (const c of [...calls.values()]) if (c.fromWs === ws || c.toWs === ws) callEnd(c, c.state === 'ring' ? 'cancelled' : 'dropped', ws.user); } catch {}
  // an explicit exit (tab closed / Leave) leaves at once; a dropped connection (app minimised, bad network) keeps the room for a grace period
  const r0 = ws.room;
  const otherTabs = ws.tabs && ws.user ? [...ws.tabs].filter(x => x !== r0 && !x.startsWith('dm:')) : [];
  const doLeave = () => {
    leaveRoom(ws);
    for (const t of otherTabs) {
      if (roomNames(t).has(ws.user)) continue;
      try { db.prepare('delete from room_seen where user=? and room=?').run(ws.user, t); db.prepare('delete from room_since where user=? and room=?').run(ws.user, t); } catch {}
      if (entTake(ws.user, t)) cast(t, { t: 'leave', room: t, user: ws.user, role: roleOf(ws.user), xp: xpOf(ws.user), ts: Date.now() }); castRoster(t);
    }
    online();
  };
  if (ws._bye || !ws.user) doLeave();
  else setTimeout(() => { if (hasSock(ws.user)) { try { leaveRoom(ws, true); } catch {} return; } doLeave(); }, ROOM_GRACE);
  online();
}
// Faster lookups for the busiest pages (rooms, friends, profiles, wallet). Safe to run on every start.
for (const sql of ['create index if not exists msgs_room on msgs(room,id)', 'create index if not exists friends_b on friends(b)', 'create index if not exists footprints_o on footprints(owner,ts)', 'create index if not exists posts_user on posts(user,id)', 'create index if not exists txs_user on txs(user,id)', 'create index if not exists comments_post on comments(post)']) { try { db.exec(sql); } catch (e) { console.error('[index]', e.message); } }
process.on('uncaughtException', e => console.error('[uncaught]', e));
process.on('unhandledRejection', e => console.error('[unhandled]', e));

server.listen(PORT, () => console.log('Migv33 running on :' + PORT));
// Backend auto-restart: when the GitHub auto-update changes server code, exit so systemd starts the new version (the front end then reloads by itself).
{
  const codeHash = () => { const h = crypto.createHash('sha1'); try { for (const f of fs.readdirSync(ROOT).filter(x => /\.(js|cjs|mjs)$/.test(x) || x === 'package.json').sort()) h.update(f).update(fs.readFileSync(path.join(ROOT, f))); } catch {} return h.digest('hex'); };
  let base = codeHash(), pending = '', sup = false;
  for (const u of ['/etc/systemd/system/migv33.service', '/lib/systemd/system/migv33.service']) { try { if (/^\s*Restart\s*=\s*(always|on-failure|on-abnormal)/m.test(fs.readFileSync(u, 'utf8'))) sup = true; } catch {} }
  if (!sup) console.log('[auto-restart] off: add "Restart=always" to the migv33 systemd service to let the server restart itself after updates');
  else setInterval(() => {
    const now = codeHash();
    if (now === base) { pending = ''; return; }
    if (now !== pending) { pending = now; return; }   // wait until the files stop changing (the update may still be writing)
    console.log('[auto-restart] backend code changed, restarting'); setTimeout(() => process.exit(1), 500);
  }, 10e3).unref();
}
