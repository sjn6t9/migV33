// www.alhaqqint.com server: the home page filled with the panel's settings (page.mjs, built from deploy/alhaqqint-src), the admin panel (admin.mjs),
// flight search and exchange rates (flights.mjs), flight booking requests (book.mjs: POST /api/book), and the inquiry form: POST /api/inquiry (JSON) -> an email to info@alhaqqint.com, with Reply-To set to the visitor.
// The request is also kept for the panel. Runs on 127.0.0.1 behind Caddy as the service "alhaqqint-form" (deploy/alhaqqint-form.sh).
import http from "node:http";
import fs from "node:fs";
import nodemailer from "nodemailer";
import { popular, rates, search } from "./flights.mjs"; import { hotels } from "./hotels.mjs"; import { jobs, photo as jobPhoto } from "./jobs.mjs"; import { book, tidyBookings } from "./book.mjs"; import { upload } from "./docs.mjs"; import { arrive, leave, me, photoOf, ticketOf, whoIs } from "./users.mjs"; import { world } from "./world.mjs"; import { page, robots, route, sitemap } from "./page.mjs"; import { admin, doc, fares, keep, media, roomFor, site, version } from "./admin.mjs";

const env = process.env, PORT = Number(env.PORT || 3190), TO = env.MAIL_TO || "info@alhaqqint.com", FROM = env.MAIL_FROM || "noreply@alhaqqint.com";
// the signing key is published at mail._domainkey.aho.bd; alhaqqint.com itself allows this server in its SPF record. Once
// mail._domainkey.alhaqqint.com is there too, SIGN can become alhaqqint.com
const SIGN = env.DKIM_DOMAIN || "aho.bd"; let key = ""; try { key = fs.readFileSync(`${env.CREDENTIALS_DIRECTORY}/dkim`, "utf8"); } catch { /* unsigned */ }
const mailer = nodemailer.createTransport({
  host: env.SMTP_HOST || "201.18.199.223", port: Number(env.SMTP_PORT || 25), secure: false, ignoreTLS: true, name: "www.alhaqqint.com",
  connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
  ...(key ? { dkim: { domainName: SIGN, keySelector: "mail", privateKey: key } } : {}),
});

// tickets go to customers anywhere, so they leave through this server's own mail program, which sends out only what comes from inside the server
const outside = nodemailer.createTransport({ host: env.OUT_HOST || "127.0.0.1", port: Number(env.OUT_PORT || 25), secure: false, ignoreTLS: true, name: "www.alhaqqint.com", connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 30000, ...(key ? { dkim: { domainName: SIGN, keySelector: "mail", privateKey: key } } : {}) });
const deliver = m => outside.sendMail({ from: { name: "AL-HAQQ INTERNATIONAL", address: FROM }, replyTo: site.contact.email, ...m });
const clean = () => { try { tidyBookings(); } catch (e) { console.error("tidy:", e.message); } }; clean(); setInterval(clean, 36e5);

const HOUR = 3600e3, hits = new Map(); let all = [];
function limited(ip) { // 5 an hour from one address, 60 an hour in total
  const t = Date.now(); all = all.filter(x => t - x < HOUR);
  for (const [k, v] of hits) { const r = v.filter(x => t - x < HOUR); r.length ? hits.set(k, r) : hits.delete(k); }
  const mine = hits.get(ip) || []; if (mine.length >= 5 || all.length >= 60) return true;
  hits.set(ip, [...mine, t]); all.push(t); return false;
}
const line = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);
const send = (res, code, body, more) => { res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...more }); res.end(JSON.stringify(body)); };

// the home page is made again when the settings, the built files or the year change
const PAGE = env.PAGE_FILE || "/var/www/alhaqqint.com/page.html"; let made = { id: "" };
function front(res, kind = "home", l = "en") {
  const id = `${version} ${fs.statSync(PAGE).mtimeMs} ${new Date().getFullYear()}`; if (made.id !== id) made = { id }; const html = made[kind + l] ||= page(fs.readFileSync(PAGE, "utf8"), site, kind, l);
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" }); res.end(html);
}
const ask = v => mailer.sendMail({ from: { name: "AL-HAQQ INTERNATIONAL Website", address: FROM }, to: TO, subject: `Admin panel sign-in code: ${v}`,
  text: `Your sign-in code for admin.alhaqqint.com is ${v}\n\nIt works for 15 minutes, only in the browser that asked for it. If you did not ask for it, ignore this email and do not share the code.\n` });

// the flight search and exchange rates are also used by the home page of www.mamandmam.bd (same owner); nothing else is open to other sites
const SHARE = /^https:\/\/(www\.)?mamandmam\.bd$/, SHARED = new Set(["/api/flights", "/api/rates"]);
let files = 0; // copies arriving now
http.createServer((req, res) => {
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress).split(",").pop().trim(), url = req.url.split("?")[0];
  const origin = String(req.headers.origin || "");
  if (SHARED.has(url) && SHARE.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin); res.setHeader("Vary", "Origin");
    if (req.method === "OPTIONS") { res.writeHead(204, { "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" }); return res.end(); }
  }
  if (req.method === "GET" || req.method === "HEAD") try {
    if (url === "/" || url === "/index.html") return front(res);
    const at = route(url); if (at?.to) { res.writeHead(301, { Location: at.to }); return res.end(); } if (at) return front(res, at.kind, at.l);
    if (url === "/robots.txt" || url === "/sitemap.xml") { res.writeHead(200, { "Content-Type": url === "/robots.txt" ? "text/plain; charset=utf-8" : "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" }); return res.end(url === "/robots.txt" ? robots : sitemap()); }
    if (url.startsWith("/media/world/")) { const f = world(url); if (!f) return send(res, 404, { ok: false }); res.writeHead(200, { "Content-Type": f.type, "Cache-Control": `public, max-age=${f.keep}`, "X-Content-Type-Options": "nosniff" }); return res.end(f.body); }
    if (url.startsWith("/media/")) { const f = media(url); if (!f) return send(res, 404, { ok: false }); res.writeHead(200, { "Content-Type": f.type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" }); return res.end(f.body); }
    if (url.startsWith("/api/admin/doc/")) { const f = doc(req, url.slice(15)); if (!f) return send(res, 404, { ok: false }); res.writeHead(200, { "Content-Type": f.type, "Content-Length": f.body.length, "Content-Disposition": f.type === "application/pdf" ? "attachment; filename=copy.pdf" : "inline", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }); return res.end(f.body); }
    if (url.startsWith("/api/admin/")) return admin(req, {}, ip).then(r => send(res, ...r)).catch(e => { console.error("panel:", e.message); send(res, 502, { ok: false, why: "down" }); });
  } catch (e) { console.error("page:", e.message); return send(res, 503, { ok: false }); }
  if (url === "/api/me" || url.startsWith("/api/me/") || url.startsWith("/api/auth/")) {
    const go = (to, c) => { res.writeHead(303, { Location: to, "Set-Cookie": c, "Cache-Control": "no-store" }); res.end(); }, way = url.slice(10);
    if (req.method === "GET" && url.startsWith("/api/auth/")) { const w = leave(way); return w ? go(w.to, w.cookie) : go("/#account-again", []); }
    if (req.method === "GET" && url === "/api/me/photo") { const f = photoOf(req); if (!f) return send(res, 404, { ok: false }); res.writeHead(200, { "Content-Type": f.type, "Content-Length": f.body.length, "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" }); return res.end(f.body); }
    if (req.method === "GET" && url.startsWith("/api/me/ticket/")) { const f = ticketOf(req, url.slice(15)); if (!f?.body) return send(res, 404, { ok: false }); res.writeHead(200, { "Content-Type": "application/pdf", "Content-Length": f.body.length, "Content-Disposition": `attachment; filename=${f.ref}-ticket.pdf`, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }); return res.end(f.body); }
    if (req.method === "GET") return me(req, url, {}, ip).then(r => send(res, ...r)).catch(e => { console.error("account:", e.message); send(res, 502, { ok: false, why: "down" }); });
    if (req.method === "POST" && url.startsWith("/api/auth/")) { // Google and Apple send the browser back with a form
      let b = ""; req.setEncoding("utf8"); req.on("data", c => { if (b.length < 20000) b += c; }); req.on("end", () => arrive(req, way, b).then(r => go(...r)).catch(e => { console.error("sign-in:", e.message); go("/#account-again", []); })); return;
    }
  }
  if (req.method === "GET" && url === "/api/jobs") return jobs().then(r => send(res, ...r)).catch(() => send(res, 503, { ok: false }));
  if (req.method === "GET" && url.startsWith("/api/jobs/pic/")) return jobPhoto(url.slice(14)).catch(() => null).then(f => { if (!f) return send(res, 404, { ok: false }); res.writeHead(200, { "Content-Type": f.type, "Cache-Control": "public, max-age=604800", "X-Content-Type-Options": "nosniff" }); res.end(f.body); });
  if (req.method === "GET" && url === "/api/popular") return popular(fares).then(r => send(res, 200, r)).catch(() => send(res, 503, { ok: false }));
  if (req.method === "GET" && url === "/api/rates") return rates().then(r => send(res, r ? 200 : 503, r || { ok: false }));
  if (req.method === "GET") return send(res, 200, { ok: true });
  if (req.method !== "POST") return send(res, 405, { ok: false });
  if (!/^application\/json/i.test(req.headers["content-type"] || "")) return send(res, 415, { ok: false });
  const file = url === "/api/book/file"; if (file && files >= 6) return send(res, 503, { ok: false, why: "down" }); if (file) { files++; res.on("close", () => files--); }
  let raw = "", big = false; const room = file ? 3.6e6 : roomFor(req);
  req.setEncoding("utf8");
  req.on("data", c => { if (raw.length + c.length > room) big = true; else raw += c; });
  req.on("end", async () => {
    if (big) return send(res, 413, { ok: false });
    let d; try { d = JSON.parse(raw); } catch { return send(res, 400, { ok: false }); }
    if (!d || typeof d !== "object") return send(res, 400, { ok: false });
    try {
      if (url === "/api/flights") return send(res, ...await search(d, ip, fares));
      if (url === "/api/hotels") return send(res, ...await hotels(d, ip, fares));
      if (file) return send(res, ...upload(d, ip));
      if (url.startsWith("/api/me/")) return send(res, ...await me(req, url, d, ip, deliver));
      if (url.startsWith("/api/admin/")) return send(res, ...await admin(req, d, ip, ask, deliver));
    } catch (e) { console.error("request failed:", e.message); return send(res, 502, { ok: false, why: "down" }); }
    if (url === "/api/book") {
      if (d.website) return send(res, 400, { ok: false, why: "input" }); // hidden field: only robots fill it
      let r; try { r = book(d, fares, () => limited(ip), whoIs(req)?.id); } catch (e) { console.error("booking not kept:", e.message); return send(res, 502, { ok: false, why: "down" }); }
      send(res, r[0], r[1]); if (r[2]) mailer.sendMail({ from: { name: "AL-HAQQ INTERNATIONAL Website", address: FROM }, to: TO, ...r[2] }).catch(e => console.error("booking not emailed:", e.message)); return; // it is in the panel either way
    }
    if (url !== "/api/inquiry") return send(res, 404, { ok: false });
    if (d.website) return send(res, 200, { ok: true });
    const name = line(d.name, 100), email = line(d.email, 150), phone = line(d.phone, 40), dest = line(d.destination, 200);
    const msg = String(d.message ?? "").replace(/\r/g, "").trim().slice(0, 4000);
    if (!name || !dest || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(email)) return send(res, 400, { ok: false });
    if (limited(ip)) return send(res, 429, { ok: false });
    let kept = false; try { keep({ name, email, phone, dest, msg }); kept = true; } catch (e) { console.error("inquiry not kept:", e.message); }
    try {
      await mailer.sendMail({
        from: { name: "AL-HAQQ INTERNATIONAL Website", address: FROM }, to: TO, replyTo: { name, address: email },
        subject: `Travel inquiry: ${dest} - ${name}`,
        text: `New inquiry from www.alhaqqint.com\n\nName: ${name}\nEmail: ${email}\nPhone / WhatsApp: ${phone || "-"}\nDestination / Service: ${dest}\n\nDetails:\n${msg || "-"}\n\nPress Reply to answer ${name} directly.\n`,
      });
      send(res, 200, { ok: true });
    } catch (e) { console.error("inquiry not emailed:", e.message); send(res, kept ? 200 : 502, { ok: kept }); } // it is in the panel either way
  });
}).listen(PORT, "127.0.0.1", () => console.log(`inquiry form on 127.0.0.1:${PORT}`));
