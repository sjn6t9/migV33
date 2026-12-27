// Customers' accounts on www.alhaqqint.com. There are no passwords: a person proves an email address with a 6-digit code, or signs in with
// Google or Apple. A device stays signed in for 60 days. Google and Apple need only their public client IDs (typed in the panel): they send
// back a signed identity token, checked here against their published keys, so no secret is stored.
import crypto from "node:crypto"; import { read, write } from "./store.mjs"; import { bookings } from "./book.mjs"; import { claim, drop, openDoc, waiting } from "./docs.mjs";
const E = process.env, SITE = E.SITE_ORIGIN || "https://www.alhaqqint.com", DAY = 864e5, HOUR = 36e5, STAY = 60 * DAY;
const WAYS = {
  google: { auth: E.G_AUTH || "https://accounts.google.com/o/oauth2/v2/auth", certs: E.G_CERTS || "https://www.googleapis.com/oauth2/v3/certs", iss: ["https://accounts.google.com", "accounts.google.com"], type: "id_token", scope: "openid email profile", id: /^[\w-]{10,100}\.apps\.googleusercontent\.com$/ },
  apple: { auth: E.A_AUTH || "https://appleid.apple.com/auth/authorize", certs: E.A_CERTS || "https://appleid.apple.com/auth/keys", iss: ["https://appleid.apple.com"], type: "code id_token", scope: "name email", id: /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+){1,8}$/ },
};
// what is used until the panel saves something else; a client ID is public (it is in the address of Google's sign-in page)
const START = { google: E.G_CLIENT ?? "329264044891-2bia3ltbubar2s6989robshdmn68cibs.apps.googleusercontent.com", apple: E.A_CLIENT ?? "com.alhaqqint.web" };
export let users = read("users.json", []), ways = { ...START, ...read("ways.json", {}) }; let sessions = read("user-sessions.json", []); // sessions: [{ h: hash of the cookie, u: user id, at }]
const hash = v => crypto.createHash("sha256").update(v).digest("hex"), rnd = n => crypto.randomBytes(n).toString("base64url");
const text = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n), okEmail = v => v.length <= 150 && /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(v), okPhone = v => /^[+\d][\d ()-]{6,39}$/.test(v), mailOf = v => text(v, 151).toLowerCase();
const saveUsers = l => { write("users.json", l); users = l; }, saveSess = l => { l = l.filter(s => Date.now() - s.at < STAY).slice(0, 50000); write("user-sessions.json", l); sessions = l; };
const no = (c, why) => [c, { ok: false, why }], byMail = e => users.find(u => u.email === e), cookieOf = (req, n) => new RegExp(`(?:^|;\\s*)${n}=([\\w-]{43})(?:;|$)`).exec(req.headers.cookie || "")?.[1];
// signed in with Google or Apple: a photo, name and number are asked for before the flight search and visa jobs open. The email sign-up asks for the name and number itself
const ready = u => !!(u.name && u.phone && (u.photo || !(u.google || u.apple)));
const mask = u => ({ photo: (u.photo || "").slice(0, 8), ready: ready(u), name: u.name, phone: u.phone, email: u.email, google: !!u.google, apple: !!u.apple });
export function whoIs(req) { const c = cookieOf(req, "__Host-u"); if (!c) return null; const h = hash(c), s = sessions.find(x => x.h === h && Date.now() - x.at < STAY); return s && users.find(u => u.id === s.u) || null; }
const signIn = u => { const c = rnd(32); saveSess([{ h: hash(c), u: u.id, at: Date.now() }, ...sessions]); saveUsers(users.map(x => x.id === u.id ? { ...x, seen: Date.now() } : x)); return `__Host-u=${c}; Path=/; Max-Age=${STAY / 1000}; HttpOnly; Secure; SameSite=Lax`; };
const signOut = "__Host-u=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax";
const create = p => { const u = { id: crypto.randomUUID(), at: Date.now(), seen: Date.now(), name: "", phone: "", email: "", google: "", apple: "", ...p }; saveUsers([u, ...users]); return u; };

/* ---- email codes: a code belongs to the browser that asked for it and dies after 5 wrong tries or 15 minutes ---- */
const codes = new Map(), asked = new Map();
function tooMany(k, most) { const t = Date.now(), r = (asked.get(k) || []).filter(x => t - x < HOUR); if (asked.size > 5000) for (const [a, v] of asked) if (v.every(x => t - x > HOUR)) asked.delete(a); if (r.length >= most) return true; asked.set(k, [...r, t]); return false; }
async function sendCode(email, more, ip, mail) {
  if (tooMany("ip " + ip, 12) || tooMany("to " + email, 5) || tooMany("all", 300)) return no(429, "limit");
  const v = String(crypto.randomInt(1e5, 1e6)), id = crypto.randomUUID(); for (const [k, c] of codes) if (Date.now() > c.until) codes.delete(k);
  try { await mail({ to: email, subject: `${v} is your AL-HAQQ INTERNATIONAL code`, text: `Your code is ${v}\n\nType it on www.alhaqqint.com within 15 minutes. If you did not ask for it, ignore this email. Never give the code to anyone; our staff will not ask for it.\n`,
    html: `<!doctype html><html><body style="margin:0;background:#e9eef9;font-family:Arial,Helvetica,sans-serif;color:#0d1a42;font-size:16px;line-height:1.5"><div style="max-width:520px;margin:0 auto;padding:20px"><div style="background:#14265c;color:#fff;padding:18px 26px;border-radius:6px 6px 0 0;font-size:18px">AL-HAQQ INTERNATIONAL</div><div style="background:#fff;padding:26px;border-radius:0 0 6px 6px"><p style="margin:0">Your code is</p><p style="margin:4px 0 16px;font-size:34px;letter-spacing:6px;color:#1f3c96"><b>${v}</b></p><p style="margin:0">Type it on www.alhaqqint.com within 15 minutes. If you did not ask for it, ignore this email. Never give the code to anyone; our staff will not ask for it.</p></div></div></body></html>` }); }
  catch (e) { console.error("code not emailed:", e.message); return no(502, "down"); }
  codes.set(id, { v, email, tries: 0, until: Date.now() + 15 * 6e4, ...more }); return [200, { ok: true, id }];
}
const done = u => [200, { ok: true, user: mask(users.find(x => x.id === u.id)) }];

const ST = ["new", "talk", "paid", "done", "off"], mineOf = u => bookings.filter(b => b.user === u.id || b.email.toLowerCase() === u.email);
export async function me(req, url, d, ip, mail) { // -> [code, answer, extra headers]
  const u = whoIs(req), path = url.slice(8); // after /api/me/
  if (req.method === "GET") {
    if (url === "/api/me") return [200, { ok: true, user: u && mask(u), ways: { google: !!ways.google, apple: !!ways.apple } }];
    if (!u) return no(401, "login");
    if (path === "bookings") return [200, { ok: true, list: mineOf(u).slice(0, 100).map(b => ({ id: b.id, ref: b.ref, at: b.at, status: ST.includes(b.status) ? b.status : "new", from: b.q.from, to: b.q.to, out: b.q.out, back: b.q.back, bdt: b.bdt, each: b.each, legs: b.legs, people: b.people.map(p => [p.title, p.given, p.last].filter(Boolean).join(" ")), ticket: b.ticket && b.status === "done" ? { pnr: b.ticket.pnr, nums: b.ticket.nums, info: b.ticket.info, price: b.ticket.price, pdf: !!b.ticket.doc } : null })) }];
    return no(404, "none");
  }
  if (req.headers.origin !== SITE) return no(403, "none");
  if (path === "code") { // log in, sign up, or a new address for someone signed in
    const email = mailOf(d.email); if (!okEmail(email)) return no(400, "email"); if (d.change) { if (!u) return no(401, "login"); return sendCode(email, { change: u.id }, ip, mail); }
    const name = text(d.name, 100), phone = text(d.phone, 40); if (d.join && (name.length < 2 || !okPhone(phone))) return no(400, name.length < 2 ? "name" : "phone"); return sendCode(email, d.join ? { name, phone } : {}, ip, mail);
  }
  if (path === "enter") {
    const c = codes.get(String(d.id)), v = String(d.code || "").replace(/\D/g, ""); if (!c || c.proved || Date.now() > c.until || c.tries >= 5) return no(403, "expired");
    c.tries++; if (v.length !== 6 || !crypto.timingSafeEqual(Buffer.from(v), Buffer.from(c.v))) return no(403, "code"); const has = byMail(c.email);
    if (c.change) { codes.delete(String(d.id)); if (!u || u.id !== c.change) return no(401, "login"); if (has && has.id !== u.id) return no(409, "used"); saveUsers(users.map(x => x.id === u.id ? { ...x, email: c.email } : x)); return done(u); }
    if (!has && !c.name) { c.proved = true; c.until = Date.now() + 30 * 6e4; return [200, { ok: true, need: "details" }]; } // a new address on the log in form: the name and phone come next
    codes.delete(String(d.id)); const x = has || create({ name: c.name, phone: c.phone, email: c.email }), ck = signIn(x); return [...done(x), { "Set-Cookie": ck }];
  }
  if (path === "finish") {
    const c = codes.get(String(d.id)), name = text(d.name, 100), phone = text(d.phone, 40); if (!c?.proved || Date.now() > c.until) return no(403, "expired"); if (name.length < 2) return no(400, "name"); if (!okPhone(phone)) return no(400, "phone");
    codes.delete(String(d.id)); const x = byMail(c.email) || create({ name, phone, email: c.email }), ck = signIn(x); return [...done(x), { "Set-Cookie": ck }];
  }
  if (!u) return no(401, "login");
  if (path === "save") { const name = text(d.name, 100), phone = text(d.phone, 40); if (name.length < 2) return no(400, "name"); if (!okPhone(phone)) return no(400, "phone"); let photo = u.photo || "";
    if (d.photo) { const id = String(d.photo); if (!waiting(id)) return no(400, "photo"); claim(id); if (!openDoc(id)?.type.startsWith("image/")) { drop([id]); return no(400, "photo"); } if (photo) drop([photo]); photo = id; }
    saveUsers(users.map(x => x.id === u.id ? { ...x, name, phone, photo } : x)); return done(u); }
  if (path === "logout") { const h = hash(cookieOf(req, "__Host-u")); saveSess(sessions.filter(s => d.all ? s.u !== u.id : s.h !== h)); return [200, { ok: true }, { "Set-Cookie": signOut }]; }
  if (path === "delete") { dropUser(u.id); return [200, { ok: true }, { "Set-Cookie": signOut }]; }
  return no(404, "none");
}
export function dropUser(id) { const u = users.find(u => u.id === id); if (!u) return false; if (u.photo) drop([u.photo]); saveSess(sessions.filter(s => s.u !== id)); saveUsers(users.filter(u => u.id !== id)); return true; }
export function photoOf(req) { const u = whoIs(req); return u?.photo ? openDoc(u.photo) : null; }
export function ticketOf(req, id) { const u = whoIs(req), b = u && mineOf(u).find(b => b.id === id); return b?.status === "done" && b.ticket?.doc ? { ref: b.ref, ...openDoc(b.ticket.doc) } : null; }

/* ---- Google and Apple ---- */
const trips = new Map(), keys = {}; // trips: a sign-in on its way, by its state
export function leave(way) { // -> where to send the browser, and the cookie that ties the answer to it
  const w = WAYS[way]; if (!w || !ways[way]) return null; for (const [k, t] of trips) if (Date.now() > t.until) trips.delete(k); if (trips.size > 5000) return null;
  const state = rnd(32), nonce = rnd(16); trips.set(state, { way, nonce, until: Date.now() + 15 * 6e4 });
  return { to: `${w.auth}?${new URLSearchParams({ client_id: ways[way], redirect_uri: `${SITE}/api/auth/${way}`, response_type: w.type, response_mode: "form_post", scope: w.scope, state, nonce, ...(way === "google" && { prompt: "select_account" }) })}`, cookie: `__Host-o=${state}; Path=/; Max-Age=900; HttpOnly; Secure; SameSite=None` };
}
async function keyFor(way, kid) {
  const k = keys[way] ||= { at: 0, list: [] }; if (Date.now() - k.at > 6 * HOUR || (!k.list.some(x => x.kid === kid) && Date.now() - k.at > 6e4)) { const r = await fetch(WAYS[way].certs, { signal: AbortSignal.timeout(15000) }), j = await r.json(); if (Array.isArray(j.keys)) { k.list = j.keys; k.at = Date.now(); } }
  const x = k.list.find(x => x.kid === kid && x.kty === "RSA"); if (!x) throw new Error("unknown key"); return crypto.createPublicKey({ key: x, format: "jwk" });
}
async function claims(way, token, nonce) {
  const [h, p, s] = String(token).split("."), part = v => JSON.parse(Buffer.from(v, "base64url").toString("utf8")), head = part(h); if (head.alg !== "RS256" || !s) throw new Error("wrong token");
  if (!crypto.verify("RSA-SHA256", Buffer.from(`${h}.${p}`), await keyFor(way, head.kid), Buffer.from(s, "base64url"))) throw new Error("wrong signature");
  const c = part(p); if (!WAYS[way].iss.includes(c.iss) || c.aud !== ways[way] || !(c.exp * 1000 > Date.now() - 6e4) || c.nonce !== nonce || !c.sub) throw new Error("token not for this sign-in"); return c;
}
export async function arrive(req, way, body) { // -> [address to go to, cookies]
  const f = new URLSearchParams(body), state = String(f.get("state") || ""), t = trips.get(state), gone = "__Host-o=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None"; trips.delete(state);
  const bad = why => ["/#account-" + why, [gone]]; if (!t || t.way !== way || Date.now() > t.until || cookieOf(req, "__Host-o") !== state) return bad("again"); if (f.get("error")) return bad("stopped");
  try {
    const c = await claims(way, f.get("id_token"), t.nonce), email = c.email_verified === true || c.email_verified === "true" ? mailOf(c.email) : "", sub = String(c.sub).slice(0, 200); let u = users.find(x => x[way] === sub);
    if (!u) { if (!okEmail(email)) return bad("email"); u = byMail(email); if (u) saveUsers(users.map(x => x.id === u.id ? { ...x, [way]: sub } : x)); else { let n = c.name; if (way === "apple") try { const x = JSON.parse(f.get("user")).name; n = `${x.firstName || ""} ${x.lastName || ""}`; } catch { /* sent only the first time */ } u = create({ name: text(n, 100), email, [way]: sub }); } }
    return ["/#account", [gone, signIn(u)]];
  } catch (e) { console.error(`${way} sign-in:`, e.message); return bad("again"); }
}
export function saveWays(d) { const next = { google: text(d.google, 200), apple: text(d.apple, 200) }; for (const k of Object.keys(next)) if (next[k] && !WAYS[k].id.test(next[k])) return no(400, k); write("ways.json", next); ways = next; return [200, { ok: true, ways }]; }
export const forPanel = () => users.map(({ google, apple, ...u }) => ({ ...u, google: !!google, apple: !!apple }));
