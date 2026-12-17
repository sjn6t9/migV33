// Tiny authoritative DNS server for the agency's own domain (Node built-ins only).
//
// It answers for the zones in DNS_ZONES (default mamandmam.bd):
//   <zone>, www.<zone>, mail.<zone>, admin.<zone>, agent.<zone>, employer.<zone>  ->  A  DNS_IP
//   NS  -> ns1.<zone>, ns2.<zone> (A -> DNS_IP); DNS_NS can name others
//   SOA -> first name server
//   MX 10 mail.<zone>, SPF and DMARC TXT records, and the DKIM key from
//   /etc/mam-dns/dkim-<zone>.txt (written by deploy/mail.sh) as mail._domainkey.<zone>
// Every other question gets REFUSED, so it is not an open resolver.
//
// Env: DNS_IP (required), DNS_ZONES, DNS_NS, DNS_BIND (default DNS_IP), DNS_PORT (default 53)
"use strict";
const dgram = require("dgram");
const net = require("net");

const IP = (process.env.DNS_IP || "").trim();
if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(IP)) { console.error("DNS_IP must be an IPv4 address"); process.exit(1); }
const ZONES = (process.env.DNS_ZONES || "mamandmam.bd").toLowerCase().split(/[,\s]+/).filter(Boolean);
// name servers: the zone's own ns1.<zone> and ns2.<zone> (answered here with DNS_IP), so the domain needs no other domain.
// An old DNS_NS that names migv33.tech is ignored: that domain is being given up.
const NS_ENV = (process.env.DNS_NS || "").toLowerCase().split(/[,\s]+/).filter(Boolean).filter((n) => !/(^|\.)migv33\.tech$/.test(n));
const nsFor = (zone) => (NS_ENV.length ? NS_ENV : [`ns1.${zone}`, `ns2.${zone}`]);
const BIND = process.env.DNS_BIND || IP;
const PORT = Number(process.env.DNS_PORT || 53);
const TTL = 300;
const SERIAL = Number(new Date().toISOString().slice(0, 10).replace(/-/g, "") + "01");

const T = { A: 1, NS: 2, SOA: 6, MX: 15, TXT: 16, ANY: 255 };
const fs = require("fs");
const DKIM_DIR = process.env.DNS_DKIM_DIR || "/etc/mam-dns";

function encName(name) {
  const parts = name.replace(/\.$/, "").split(".").filter(Boolean);
  const bufs = parts.map((p) => { const b = Buffer.from(p, "ascii"); return Buffer.concat([Buffer.from([b.length]), b]); });
  return Buffer.concat([...bufs, Buffer.from([0])]);
}
function u16(n) { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; }
function u32(n) { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; }

// a resource record whose owner name is a pointer (offset into the message)
function rr(ptr, type, rdata, ttl = TTL) {
  return Buffer.concat([u16(0xc000 | ptr), u16(type), u16(1), u32(ttl), u16(rdata.length), rdata]);
}
function soaData(zone) {
  return Buffer.concat([encName(nsFor(zone)[0]), encName("hostmaster." + zone), u32(SERIAL), u32(3600), u32(600), u32(1209600), u32(TTL)]);
}
function aData(ip) { return Buffer.from(ip.split(".").map(Number)); }
function txtData(text) { // split into 255-byte character-strings
  const b = Buffer.from(text, "utf8"), parts = [];
  for (let i = 0; i < b.length; i += 255) { const c = b.subarray(i, i + 255); parts.push(Buffer.from([c.length]), c); }
  return Buffer.concat(parts.length ? parts : [Buffer.from([0])]);
}
function dkimText(zone) { try { return fs.readFileSync(`${DKIM_DIR}/dkim-${zone}.txt`, "utf8").replace(/\s+/g, " ").trim(); } catch { return ""; } }

// A zone with its own records (a site moved here whose e-mail stays elsewhere): /etc/mam-dns/zones/<zone>.json
//   { "@": [["A","1.2.3.4"], ["MX",5,"mx1.example.com"], ["TXT","v=spf1 …"]], "www": [["A","1.2.3.4"]], … }
// NS and SOA come from here; "@" is the zone itself; names not listed do not exist.
function zoneFile(zone) { try { return JSON.parse(fs.readFileSync(`${DKIM_DIR}/zones/${zone}.json`, "utf8")); } catch { return null; } }
function fromFile(Z, name, zone) {
  const key = name === zone ? "@" : name.slice(0, -(zone.length + 1));
  const list = Z[key]; const out = [];
  if (name === zone) out.push(...nsFor(zone).map((n) => ({ type: T.NS, data: encName(n) })), { type: T.SOA, data: soaData(zone) });
  if (!list && nsFor(zone).includes(name)) return [{ type: T.A, data: aData(IP) }]; // the zone's own name servers (ns1.<zone>) are this server
  if (!list) { if (name === zone) return out; return Object.keys(Z).some((k) => k.endsWith("." + key)) ? [] : null; } // empty non-terminal
  for (const r of list) {
    if (r[0] === "A") out.push({ type: T.A, data: aData(r[1] === "@self" ? IP : r[1]) });
    else if (r[0] === "MX") out.push({ type: T.MX, data: Buffer.concat([u16(+r[1]), encName(r[2])]) });
    else if (r[0] === "TXT") out.push({ type: T.TXT, data: txtData(String(r[1])) });
  }
  return out;
}
// every record of a name in the zone: [{ type, data }], or null if the name does not exist
function recordsFor(name, zone) {
  const Z = zoneFile(zone); if (Z) return fromFile(Z, name, zone);
  const A = { type: T.A, data: aData(IP) };
  if (name === zone) return [A, ...nsFor(zone).map((n) => ({ type: T.NS, data: encName(n) })), { type: T.SOA, data: soaData(zone) },
    { type: T.MX, data: Buffer.concat([u16(10), encName("mail." + zone)]) }, { type: T.TXT, data: txtData(`v=spf1 a mx ip4:${IP} ~all`) }];
  if (name === "ns1." + zone || name === "ns2." + zone || name === "www." + zone || name === "mail." + zone || name === "admin." + zone || name === "agent." + zone || name === "employer." + zone) return [A];
  if (name === "_dmarc." + zone) return [{ type: T.TXT, data: txtData(`v=DMARC1; p=none; adkim=r; aspf=r`) }];
  if (name === "mail._domainkey." + zone) { const k = dkimText(zone); return k ? [{ type: T.TXT, data: txtData(k) }] : null; }
  if (name === "_domainkey." + zone && dkimText(zone)) return []; // empty non-terminal
  return null;
}

function parseQuestion(msg) {
  if (msg.length < 12) return null;
  if (msg.readUInt16BE(4) !== 1) return null; // exactly one question
  let off = 12; const labels = [];
  while (true) {
    if (off >= msg.length) return null;
    const len = msg[off];
    if (len === 0) { off++; break; }
    if (len > 63 || off + 1 + len > msg.length) return null;
    labels.push(msg.toString("ascii", off + 1, off + 1 + len)); off += 1 + len;
  }
  if (off + 4 > msg.length) return null;
  return { name: labels.join(".").toLowerCase(), qtype: msg.readUInt16BE(off), qclass: msg.readUInt16BE(off + 2), end: off + 4 };
}

function answer(msg) {
  if (msg.length < 12) return null;
  const id = msg.readUInt16BE(0), flags = msg.readUInt16BE(2);
  if (flags & 0x8000) return null; // a response, ignore
  const opcode = (flags >> 11) & 0xf, rd = flags & 0x0100;
  const q = parseQuestion(msg);
  const header = (rcode, aa, an, ns) => Buffer.concat([u16(id), u16(0x8000 | (opcode << 11) | (aa ? 0x0400 : 0) | rd | rcode), u16(q ? 1 : 0), u16(an), u16(ns), u16(0)]);
  if (!q || opcode !== 0) return Buffer.concat([u16(id), u16(0x8000 | (opcode << 11) | rd | 4), u16(0), u16(0), u16(0), u16(0)]); // NOTIMP
  const question = msg.subarray(12, q.end);
  const zone = ZONES.find((z) => q.name === z || q.name.endsWith("." + z));
  if (!zone || (q.qclass !== 1 && q.qclass !== 255)) return Buffer.concat([header(5, false, 0, 0), question]); // REFUSED

  const QP = 12; // the question name starts at byte 12
  const recs = recordsFor(q.name, zone);
  const ans = (recs || []).filter((r) => q.qtype === T.ANY ? true : r.type === q.qtype).map((r) => rr(QP, r.type, r.data));
  if (ans.length) return Buffer.concat([header(0, true, ans.length, 0), question, ...ans]);
  // name exists but has no record of this type (NODATA), or the name does not exist (NXDOMAIN)
  const rcode = recs ? 0 : 3;
  const zoneName = encName(zone);
  const soa = Buffer.concat([zoneName, u16(T.SOA), u16(1), u32(TTL), u16(soaData(zone).length), soaData(zone)]);
  return Buffer.concat([header(rcode, true, 0, 1), question, soa]);
}

const udp = dgram.createSocket({ type: "udp4", reuseAddr: true });
udp.on("message", (msg, r) => { try { const out = answer(msg); if (out) udp.send(out, r.port, r.address); } catch (e) { console.error("udp", e.message); } });
udp.on("error", (e) => { console.error("udp error", e.message); process.exit(1); });
udp.bind(PORT, BIND, () => console.log(`DNS (udp) on ${BIND}:${PORT} for ${ZONES.join(", ")} -> ${IP}`));

const tcp = net.createServer((sock) => {
  let buf = Buffer.alloc(0);
  sock.setTimeout(10000, () => sock.destroy());
  sock.on("data", (d) => {
    buf = Buffer.concat([buf, d]);
    if (buf.length > 4096) return sock.destroy();
    while (buf.length >= 2 && buf.length >= 2 + buf.readUInt16BE(0)) {
      const len = buf.readUInt16BE(0), msg = buf.subarray(2, 2 + len); buf = buf.subarray(2 + len);
      try { const out = answer(msg); if (out) sock.write(Buffer.concat([u16(out.length), out])); } catch (e) { sock.destroy(); }
    }
  });
  sock.on("error", () => {});
});
tcp.on("error", (e) => { console.error("tcp error", e.message); process.exit(1); });
tcp.listen(PORT, BIND, () => console.log(`DNS (tcp) on ${BIND}:${PORT}`));

module.exports = { answer };
