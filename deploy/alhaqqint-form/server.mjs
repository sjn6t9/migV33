// www.alhaqqint.com inquiry form: POST /api/inquiry (JSON) -> an email to info@alhaqqint.com, with Reply-To set to the visitor.
// Nothing is stored. Runs on 127.0.0.1 behind Caddy as the service "alhaqqint-form" (deploy/alhaqqint-form.sh).
import http from "node:http";
import fs from "node:fs";
import nodemailer from "nodemailer";

const env = process.env, PORT = Number(env.PORT || 3190), TO = env.MAIL_TO || "info@alhaqqint.com", FROM = env.MAIL_FROM || "noreply@aho.bd";
let key = ""; try { key = fs.readFileSync(`${env.CREDENTIALS_DIRECTORY}/dkim`, "utf8"); } catch { /* unsigned */ }
const mailer = nodemailer.createTransport({
  host: env.SMTP_HOST || "201.18.199.223", port: Number(env.SMTP_PORT || 25), secure: false, ignoreTLS: true, name: "www.alhaqqint.com",
  connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
  ...(key ? { dkim: { domainName: FROM.split("@")[1], keySelector: "mail", privateKey: key } } : {}),
});

const HOUR = 3600e3, hits = new Map(); let all = [];
function limited(ip) { // 5 an hour from one address, 60 an hour in total
  const t = Date.now(); all = all.filter(x => t - x < HOUR);
  for (const [k, v] of hits) { const r = v.filter(x => t - x < HOUR); r.length ? hits.set(k, r) : hits.delete(k); }
  const mine = hits.get(ip) || []; if (mine.length >= 5 || all.length >= 60) return true;
  hits.set(ip, [...mine, t]); all.push(t); return false;
}
const line = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);
const send = (res, code, body) => { res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(body)); };

http.createServer((req, res) => {
  if (req.method === "GET") return send(res, 200, { ok: true });
  if (req.method !== "POST") return send(res, 405, { ok: false });
  if (!/^application\/json/i.test(req.headers["content-type"] || "")) return send(res, 415, { ok: false });
  let raw = "", big = false;
  req.setEncoding("utf8");
  req.on("data", c => { if (raw.length + c.length > 16384) big = true; else raw += c; });
  req.on("end", async () => {
    if (big) return send(res, 413, { ok: false });
    let d; try { d = JSON.parse(raw); } catch { return send(res, 400, { ok: false }); }
    if (!d || typeof d !== "object") return send(res, 400, { ok: false });
    if (d.website) return send(res, 200, { ok: true }); // hidden field: only robots fill it
    const name = line(d.name, 100), email = line(d.email, 150), phone = line(d.phone, 40), dest = line(d.destination, 200);
    const msg = String(d.message ?? "").replace(/\r/g, "").trim().slice(0, 4000);
    if (!name || !dest || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(email)) return send(res, 400, { ok: false });
    const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress).split(",").pop().trim();
    if (limited(ip)) return send(res, 429, { ok: false });
    try {
      await mailer.sendMail({
        from: { name: "AL-HAQQ INTERNATIONAL Website", address: FROM }, to: TO, replyTo: { name, address: email },
        subject: `Travel inquiry: ${dest} - ${name}`,
        text: `New inquiry from www.alhaqqint.com\n\nName: ${name}\nEmail: ${email}\nPhone / WhatsApp: ${phone || "-"}\nDestination / Service: ${dest}\n\nDetails:\n${msg || "-"}\n\nPress Reply to answer ${name} directly.\n`,
      });
      send(res, 200, { ok: true });
    } catch (e) { console.error("inquiry not sent:", e.message); send(res, 502, { ok: false }); }
  });
}).listen(PORT, "127.0.0.1", () => console.log(`inquiry form on 127.0.0.1:${PORT}`));
