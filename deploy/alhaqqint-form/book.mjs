// Flight bookings from www.alhaqqint.com. A visitor's request gets a number, is kept for the panel and is emailed to the agency. Nothing is
// reserved or paid here: the staff buy the ticket, then confirm it in the panel with the airline's code, and the customer gets the email.
import crypto from "node:crypto"; import { read, write } from "./store.mjs"; import { abroad, checkTrip, KIND } from "./page.mjs"; import { fareOf, near, query, taka } from "./flights.mjs"; import { claim, decode, drop, keepDoc, openDoc, sweep, waiting } from "./docs.mjs";
export const STATES = ["new", "talk", "paid", "done", "off"]; export let bookings = read("bookings.json", []); const DAY = 864e5, AZ = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const files = b => [...b.people.flatMap(p => [p.passDoc, p.visaDoc]), b.ticket?.doc].filter(Boolean);
function save(l) { write("bookings.json", l); const left = new Set(l.map(b => b.id)), gone = bookings.filter(b => !left.has(b.id)); bookings = l; for (const b of gone) drop(files(b)); }
const s = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]+/g, " ").trim().slice(0, n), int = v => Math.max(0, Math.min(9999, Math.trunc(Number(v)) || 0));
// passport numbers and copies are removed 30 days after the trip
export function tidyBookings() {
  sweep(); const old = new Set(bookings.filter(b => b.people.some(p => p.pass || p.passDoc || p.visaDoc) && (b.q.back || b.q.out) < near(-30)).map(b => b.id)); if (!old.size) return; const ids = [];
  const next = bookings.map(b => old.has(b.id) ? { ...b, people: b.people.map(({ pass, exp, passDoc, visaDoc, ...p }) => (ids.push(passDoc, visaDoc), p)), cleared: true } : b); save(next); drop(ids.filter(Boolean));
}
// what the visitor's page says about a flight that this server no longer remembers (searches are kept for 3 hours)
const told = f => f && typeof f === "object" ? { price: Math.max(0, Math.min(1e6, Number(f.price) || 0)), min: int(f.min), each: f.each === true, legs: (Array.isArray(f.legs) ? f.legs : []).slice(0, 6).map(l => ({ from: s(l?.from, 3), fromName: s(l?.fromName, 80), dep: s(l?.dep, 16), to: s(l?.to, 3), toName: s(l?.toName, 80), arr: s(l?.arr, 16), min: int(l?.min), airline: s(l?.airline, 60), no: s(l?.no, 10) })) } : null;
const CABIN = ["", "Economy", "Premium economy", "Business", "First"], full = p => [p.title, p.given, p.last].filter(Boolean).join(" ");

export function book(d, fares, limited, user) { // -> [code, answer, email]
  const q = query(d.q || {}); if (!q) return [400, { ok: false, why: "input" }];
  const { people, contact, wrong } = checkTrip(d, q, near(0)), ids = people.flatMap(p => [p.passDoc, p.visaDoc]).filter(Boolean);
  people.forEach((p, i) => { if (p.passDoc && !waiting(p.passDoc)) wrong["passDoc" + i] = "Add the passport copy again."; if (p.visaDoc && !waiting(p.visaDoc)) wrong["visaDoc" + i] = "Add the visa copy again."; });
  if (Object.keys(wrong).length) return [400, { ok: false, why: "fields", wrong }]; if (new Set(ids).size !== ids.length) return [400, { ok: false, why: "input" }];
  const known = fareOf(q, d.id, fares), f = known || told(d.fare); if (!f || !f.legs.length || !f.price) return [400, { ok: false, why: "input" }];
  if (limited()) return [429, { ok: false, why: "limit" }];
  let ref; do ref = "AHI-" + Array.from({ length: 6 }, () => AZ[crypto.randomInt(AZ.length)]).join(""); while (bookings.some(b => b.ref === ref));
  const bdt = known ? known.bdt : fares.rate || taka() || 0, b = { id: crypto.randomUUID(), ref, at: Date.now(), status: "new", ...(user && { user }), q, people, ...contact, note: "", ask: contact.note, usd: f.price, bdt: Math.round(f.price * bdt), seen: !!known, each: !!f.each, min: f.min, legs: f.legs };
  ids.forEach(claim); save([b, ...bookings].filter(x => Date.now() - x.at < 365 * DAY).slice(0, 3000));
  const n = people.length;
  const text = `New flight booking request from www.alhaqqint.com\n\nBooking number: ${ref}\n${q.back ? "Round trip" : "One way"}: ${q.from} to ${q.to}, ${CABIN[q.cabin]}\nLeaving: ${q.out}${q.back ? `\nReturning: ${q.back} (choose the return flight with the customer)` : ""}\n\nFlights\n${f.legs.map(l => `${l.airline} ${l.no}: ${l.from} ${l.dep} to ${l.to} ${l.arr}`).join("\n")}\n\nPrice shown: ${bdt ? `BDT ${b.bdt.toLocaleString("en-IN")}, ` : ""}USD ${f.price} for ${f.each ? "one adult" : `${n} ${n === 1 ? "traveller" : "travellers"}`}${known ? "" : "\nThis search was too old to check, so compare the flight and price before you answer."}\n\nTravellers\n${people.map((p, i) => `${i + 1}. ${full(p)} (${KIND[p.kind].toLowerCase()})`).join("\n")}\n\nEmail: ${contact.email}\nPhone / WhatsApp: ${contact.phone}\nNote: ${contact.note || "-"}\n\n${abroad(q) ? "Passport details and copies are only in the panel, not in this email.\n" : ""}Nothing is reserved or paid yet. Open the panel to confirm the ticket:\nhttps://admin.alhaqqint.com/#book\n`;
  return [200, { ok: true, ref }, { subject: `Flight booking ${ref}: ${q.from} to ${q.to}, ${q.out}, ${full(people[0])}`, text, replyTo: { name: full(people[0]), address: contact.email } }];
}
const put = (x, p) => save(bookings.map(b => b.id === x.id ? { ...b, ...p } : b));
export function change(d) { // from the panel
  const x = bookings.find(b => b.id === d.id); if (!x) return false; if (d.remove === true) { save(bookings.filter(b => b !== x)); return true; }
  put(x, { ...(STATES.includes(d.status) && (d.status !== "done" || x.ticket) && { status: d.status }), ...(typeof d.note === "string" && { note: s(d.note, 1000) }) }); return true;
}

/* ---- confirming a ticket: the airline's booking code, ticket numbers, the final price and the e-ticket go to the customer ---- */
const esc = v => String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const when = v => { const [d, t] = v.split(" "), x = new Date(d + "T12:00:00Z"); return isNaN(x) ? v : `${x.toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" })}${t ? ", " + t : ""}`; };
export function letter(b, c) { // c: the site's contact details
  const t = b.ticket, legs = b.legs.map(l => [`${l.airline} ${l.no}`, `${l.fromName || l.from} (${l.from}), ${when(l.dep)}`, `${l.toName || l.to} (${l.to})${l.arr ? ", " + when(l.arr) : ""}`]), who = b.people.map((p, i) => [full(p), t.nums[i]]), price = t.price ? `BDT ${t.price.toLocaleString("en-IN")}` : "";
  const text = `Your ticket is confirmed.\n\nAirline booking code (PNR): ${t.pnr}\nOur booking number: ${b.ref}\n\nTravellers\n${who.map(([n, k]) => `${n}${k ? `, ticket ${k}` : ""}`).join("\n")}\n\nFlights\n${legs.map(l => `${l[0]}\n  From ${l[1]}\n  To ${l[2]}`).join("\n")}\n${t.info ? `\n${t.info}\n` : ""}${price ? `\nTotal price: ${price}\n` : ""}\nTimes are local to each airport. Check every name against the passport and tell us today if anything is wrong.\n\nAL-HAQQ INTERNATIONAL\n${c.phone}\n${c.email}\n${c.address}\n`;
  const td = 'style="padding:10px 0;border-bottom:1px solid #cbd5ee;vertical-align:top"', html = `<!doctype html><html><body style="margin:0;background:#e9eef9;font-family:Arial,Helvetica,sans-serif;color:#0d1a42;font-size:16px;line-height:1.5"><div style="max-width:600px;margin:0 auto;padding:20px"><div style="background:#14265c;color:#fff;padding:20px 26px;border-radius:6px 6px 0 0;font-size:18px">AL-HAQQ INTERNATIONAL</div><div style="background:#fff;padding:26px;border-radius:0 0 6px 6px"><h1 style="font-size:24px;font-weight:normal;margin:0 0 18px">Your ticket is confirmed</h1><p style="margin:0">Airline booking code (PNR)</p><p style="margin:0 0 14px;font-size:30px;color:#1f3c96;letter-spacing:2px"><b>${esc(t.pnr)}</b></p><p style="margin:0 0 20px">Our booking number: ${esc(b.ref)}</p><h2 style="font-size:17px;margin:0">Travellers</h2><table style="width:100%;border-collapse:collapse;margin-bottom:22px">${who.map(([n, k]) => `<tr><td ${td}>${esc(n)}</td><td ${td} align="right">${k ? `Ticket ${esc(k)}` : ""}</td></tr>`).join("")}</table><h2 style="font-size:17px;margin:0">Flights</h2><table style="width:100%;border-collapse:collapse">${legs.map(l => `<tr><td ${td}><b>${esc(l[0])}</b><br>From ${esc(l[1])}<br>To ${esc(l[2])}</td></tr>`).join("")}</table>${t.info ? `<p style="margin:18px 0 0;white-space:pre-wrap">${esc(t.info)}</p>` : ""}${price ? `<p style="margin:18px 0 0">Total price: <b>${price}</b></p>` : ""}<p style="margin:18px 0 0">Times are local to each airport. Check every name against the passport and tell us today if anything is wrong.</p><p style="margin:22px 0 0;color:#50608c">${esc(c.phone)}<br>${esc(c.email)}<br>${esc(c.address)}</p></div></div></body></html>`;
  const f = t.doc && openDoc(t.doc); return { to: b.email, subject: `Ticket confirmed: ${b.q.from} to ${b.q.to}, ${b.q.out}, PNR ${t.pnr}`, text, html, ...(f && { attachments: [{ filename: `${b.ref}-ticket.pdf`, content: f.body, contentType: "application/pdf" }] }) };
}
export async function confirm(d, deliver, contact) { // -> [code, answer]
  const x = bookings.find(b => b.id === d.id); if (!x) return [404, { ok: false, why: "none" }]; const old = x.ticket;
  if (d.again !== true) {
    const pnr = s(d.pnr, 12).replace(/\s/g, "").toUpperCase(); if (!/^[A-Z0-9]{5,8}$/.test(pnr)) return [400, { ok: false, why: "pnr" }];
    let doc = old?.doc || ""; if (d.file) { const f = decode(d.file); if (!f || f.t !== 0) return [400, { ok: false, why: "pdf" }]; doc = keepDoc(f); }
    const nums = x.people.map((_, i) => s(d.nums?.[i], 20)), info = String(d.info ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, 600);
    put(x, { status: "done", ticket: { pnr, nums, info, price: Math.max(0, Math.min(1e8, Math.round(Number(d.price) || 0))), doc, at: Date.now(), mailed: 0 } }); if (old?.doc && old.doc !== doc) drop([old.doc]);
  } else if (!old) return [400, { ok: false, why: "pnr" }];
  let mailed = 0; const b = bookings.find(b => b.id === d.id); try { await deliver(letter(b, contact)); mailed = Date.now(); } catch (e) { console.error("ticket not emailed:", e.message); }
  const now = bookings.find(b => b.id === d.id); if (now?.ticket) put(now, { ticket: { ...now.ticket, mailed: mailed || (d.again ? now.ticket.mailed : 0) } }); return [200, { ok: true, bookings, mailed: !!mailed }];
}
