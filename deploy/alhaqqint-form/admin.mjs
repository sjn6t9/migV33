// The admin panel's server side (admin.alhaqqint.com). Signing in takes a code sent to the agency's own mailbox; a device then stays signed
// in for 30 days. Every call here needs that sign-in, the panel's own address, and a request made by the panel itself.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
import { DIR, read, write } from "./store.mjs"; import { DEFAULTS, clean } from "./page.mjs"; import { bookings, change, confirm } from "./book.mjs"; import { openDoc } from "./docs.mjs"; import { dropUser, forPanel, saveWays, ways } from "./users.mjs"; import { cleanFares, FARES, saveKeys, status } from "./flights.mjs";
const HOST = process.env.ADMIN_HOST || "admin.alhaqqint.com", ORIGIN = process.env.ADMIN_ORIGIN || `https://${HOST}`, DAY = 864e5, MEDIA = path.join(DIR, "media");
fs.mkdirSync(MEDIA, { recursive: true });
// twelve destinations were added on 27 December 2026. A site already saved from the panel gets them once; one removed there later stays removed
function withNew(s) {
  if (read("places-added.json", 0) >= 1) return s;
  if (s) { const t = s.text || {}; if (t.placesTitle === "Five places to start from") delete t.placesTitle; if (t.placesTitleBn === "শুরু করার মতো পাঁচটি জায়গা") delete t.placesTitleBn; if (Array.isArray(s.places)) s.places.push(...DEFAULTS.places.slice(5).filter(p => !s.places.some(x => x?.code === p.code))); write("site.json", clean(s)); }
  write("places-added.json", 1); return s;
}
export let site = clean(withNew(read("site.json", null)) || DEFAULTS), fares = cleanFares(read("fares.json", FARES)), version = 1;
let inbox = read("inquiries.json", []), sessions = read("sessions.json", []); // sessions: [{ h: hash of the cookie, at, seen, ua }]
const hash = v => crypto.createHash("sha256").update(v).digest("hex"), text = (v, n) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]+/g, " ").trim().slice(0, n);

/* ---- customers' requests: kept for a year, the newest 3000 ---- */
export function keep(q) { inbox = [{ id: crypto.randomUUID(), at: Date.now(), status: "new", note: "", ...q }, ...inbox].filter(x => Date.now() - x.at < 365 * DAY).slice(0, 3000); write("inquiries.json", inbox); }

/* ---- sign-in: a code belongs to the browser that asked for it, so nobody else can use up its tries ---- */
const codes = new Map(), asked = new Map();
function tooMany(ip) { const t = Date.now(); for (const [k, v] of asked) { const r = v.filter(x => t - x < 36e5); r.length ? asked.set(k, r) : asked.delete(k); } const mine = asked.get(ip) || []; if (mine.length >= 5 || [...asked.values()].flat().length >= 30) return true; asked.set(ip, [...mine, t]); return false; }
const cookie = (v, age) => ({ "Set-Cookie": `__Host-s=${v}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict` });
function who(req) { const c = /(?:^|;\s*)__Host-s=([\w-]{43})(?:;|$)/.exec(req.headers.cookie || ""); if (!c) return null; const h = hash(c[1]), s = sessions.find(x => x.h === h && Date.now() - x.at < 30 * DAY); if (s && Date.now() - s.seen > 36e5) { s.seen = Date.now(); write("sessions.json", sessions); } return s || null; }
/* MAM's admin and staff (the IDs of admin.mamandmam.bd) sign in with their own password and a code to their own email. The MAM program
   checks both; it answers only this service (deploy/alhaqqint-staff.sh sets MAM_STAFF_URL and STAFF_KEY). */
const STAFF_URL = process.env.MAM_STAFF_URL || "", STAFF_KEY = process.env.STAFF_KEY || "";
async function mam(op, body) {
  if (!STAFF_URL || !STAFF_KEY) return { why: "nostaff" };
  try {
    const r = await fetch(STAFF_URL + "/api/internal/staff", { method: "POST", headers: { "Content-Type": "application/json", "X-Staff-Key": STAFF_KEY }, body: JSON.stringify({ op, ...body }), signal: AbortSignal.timeout(20000) });
    const j = await r.json().catch(() => ({})); if (r.ok && j.ok) return j;
    const e = String(j.error || ""); return { why: /password is wrong/i.test(e) ? "pass" : /not active/i.test(e) ? "inactive" : /expired|Sign in again/i.test(e) ? "expired" : /not correct/i.test(e) ? "code" : /Too many/i.test(e) ? "limit" : /Wait a minute/i.test(e) ? "wait" : /emailed/i.test(e) ? "mail" : "down" };
  } catch { return { why: "down" }; }
}
const open = (req, who) => { const s = crypto.randomBytes(32).toString("base64url"), t = Date.now(); sessions = [{ h: hash(s), at: t, seen: t, ua: text(req.headers["user-agent"], 160), ...who }, ...sessions.filter(x => t - x.at < 30 * DAY)].slice(0, 60); write("sessions.json", sessions); return [200, { ok: true }, cookie(s, 30 * 86400)]; };
// a staff sign-in ends when that ID is suspended or deleted on admin.mamandmam.bd (checked every 10 minutes; kept if MAM cannot be reached)
async function still(me) {
  if (!me.uid || Date.now() - (me.chk || 0) < 6e5) return true;
  const r = await mam("alive", { id: me.uid }); if (r.why) return true;
  me.chk = Date.now(); if (r.name) me.name = text(r.name, 80);
  if (!r.active) { sessions = sessions.filter(s => s !== me); write("sessions.json", sessions); return false; }
  write("sessions.json", sessions); return true;
}
export const isAdmin = req => req.headers.host === HOST;
export const roomFor = req => isAdmin(req) && ["/api/admin/photo", "/api/admin/ticket"].includes(req.url) && who(req) ? 3.8e6 : isAdmin(req) && who(req) ? 2e5 : 16384; // largest body
export const doc = (req, id) => isAdmin(req) && who(req) ? openDoc(id) : null;

function photo(d) {
  const m = /^data:image\/(webp|jpeg);base64,([A-Za-z0-9+/]+=*)$/.exec(String(d.data || "")); if (!m) return [400, { ok: false, why: "photo" }];
  const b = Buffer.from(m[2], "base64"), webp = b.length > 100 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP", jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (!(m[1] === "webp" ? webp : jpg)) return [400, { ok: false, why: "photo" }];
  if (fs.readdirSync(MEDIA).length >= 200) return [400, { ok: false, why: "full" }];
  const f = hash(b).slice(0, 32) + (webp ? ".webp" : ".jpg"); fs.writeFileSync(path.join(MEDIA, f), b, { mode: 0o600 }); return [200, { ok: true, url: "/media/" + f }];
}
function tidy() { const used = JSON.stringify(site); for (const f of fs.readdirSync(MEDIA)) try { const p = path.join(MEDIA, f); if (!used.includes(f) && Date.now() - fs.statSync(p).mtimeMs > DAY) fs.rmSync(p); } catch { /* next time */ } }
export function media(url) { const f = /^\/media\/([a-f0-9]{32}\.(webp|jpg))$/.exec(url); try { return f && { type: f[2] === "webp" ? "image/webp" : "image/jpeg", body: fs.readFileSync(path.join(MEDIA, f[1])) }; } catch { return null; } }

const all = async me => ({ ok: true, me: { name: me.name || "", email: me.email || "", staff: !!me.uid }, site, defaults: DEFAULTS, fares, inbox, bookings, users: forPanel(), ways, ...await status(), devices: sessions.filter(s => Date.now() - s.at < 30 * DAY).map(s => ({ id: s.h.slice(0, 12), at: s.at, seen: s.seen, ua: s.ua, name: s.name || "", me: s === me })) });
// -> [code, body, extra headers]
export async function admin(req, d, ip, mail, deliver) {
  const no = (c, why) => [c, { ok: false, why }], url = req.url.split("?")[0].slice(11); // after /api/admin/
  if (!isAdmin(req) || (req.method === "POST" && req.headers.origin !== ORIGIN)) return no(404, "none");
  if (req.method === "POST" && url === "code") {
    if (tooMany(ip)) return no(429, "limit"); const v = String(crypto.randomInt(1e7, 1e8)), id = crypto.randomUUID(); for (const [k, c] of codes) if (Date.now() > c.until) codes.delete(k);
    await mail(v); codes.set(id, { v, until: Date.now() + 15 * 6e4, tries: 0 }); return [200, { ok: true, id }];
  }
  if (req.method === "POST" && url === "login") {
    const c = codes.get(String(d.id)), v = String(d.code || "").replace(/\D/g, ""); if (!c || Date.now() > c.until || c.tries >= 5) return no(403, "expired");
    c.tries++; if (v.length !== 8 || !crypto.timingSafeEqual(Buffer.from(v), Buffer.from(c.v))) return no(403, "code"); codes.delete(String(d.id));
    return open(req, {});
  }
  if (req.method === "POST" && url === "staff") { // step 1: email or username and password -> a code to that person's email
    const r = await mam("login", { email: text(d.email, 200), pass: String(d.pass ?? "").slice(0, 200), ip }); if (r.why) return no(r.why === "limit" ? 429 : 403, r.why);
    return [200, { ok: true, ticket: r.ticket, email: r.email, ...(r.code ? { code: r.code } : {}) }];
  }
  if (req.method === "POST" && url === "staffcode") { // step 2: the code
    const r = await mam(d.again ? "resend" : "otp", { ticket: text(d.ticket, 80), code: text(d.code, 12), ip }); if (r.why) return no(r.why === "limit" || r.why === "wait" ? 429 : 403, r.why);
    if (d.again) return [200, { ok: true, email: r.email, ...(r.code ? { code: r.code } : {}) }];
    const u = r.user || {}; return open(req, { uid: text(u.id, 80), name: text(u.name, 80), email: text(u.email, 200), chk: Date.now() });
  }
  const me = who(req); if (!me || !await still(me)) return no(401, "login");
  if (req.method === "GET") return url === "data" ? [200, await all(me)] : no(404, "none");
  if (url === "logout") { sessions = d.all ? [] : sessions.filter(s => s !== me); write("sessions.json", sessions); return [200, { ok: true }, cookie("", 0)]; }
  if (url === "device") { sessions = sessions.filter(s => s === me || s.h.slice(0, 12) !== d.id); write("sessions.json", sessions); return [200, await all(me)]; }
  if (url === "save") {
    if (d.part === "fares") { fares = cleanFares(d.value); write("fares.json", fares); return [200, { ok: true, fares }]; }
    if (d.part === "dest") { const v = d.value || {}, next = clean({ ...site, places: v.places, off: v.off }); if (next.places.length !== v.places?.length) return no(400, "places"); site = next; version++; write("site.json", site); tidy(); return [200, { ok: true, site }]; } // the destinations and the countries that are off
    if (!Object.hasOwn(DEFAULTS, d.part)) return no(400, "input");
    const next = clean({ ...site, [d.part]: d.value }); if (d.part === "places" && next.places.length !== d.value?.length) return no(400, "places");
    site = next; version++; write("site.json", site); tidy(); return [200, { ok: true, site }];
  }
  if (url === "inquiry") {
    const x = inbox.find(i => i.id === d.id); if (!x) return no(404, "none");
    if (d.remove) inbox = inbox.filter(i => i !== x); else { if (["new", "talk", "done"].includes(d.status)) x.status = d.status; if (typeof d.note === "string") x.note = text(d.note, 1000); }
    write("inquiries.json", inbox); return [200, { ok: true, inbox }];
  }
  if (url === "booking") return change(d) ? [200, { ok: true, bookings }] : no(404, "none");
  if (url === "ways") return saveWays(d);
  if (url === "user") return d.remove === true && dropUser(String(d.id)) ? [200, { ok: true, users: forPanel() }] : no(404, "none");
  if (url === "ticket") return confirm(d, deliver, site.contact);
  if (url === "keys") { const r = await saveKeys(d); return r[0] === 200 ? [200, await all(me)] : r; }
  if (url === "photo") return photo(d);
  return no(404, "none");
}
