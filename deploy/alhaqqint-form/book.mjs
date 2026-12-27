// Flight booking requests from www.alhaqqint.com. No ticket is issued and no money is taken here: the request gets a number, is kept for the
// panel, and is emailed to the agency, whose staff confirm the fare and issue the ticket.
import crypto from "node:crypto"; import { read, write } from "./store.mjs"; import { checkTrip, KIND } from "./page.mjs"; import { fareOf, near, query, taka } from "./flights.mjs";
export const STATES = ["new", "talk", "paid", "done", "off"]; export let bookings = read("bookings.json", []); const DAY = 864e5, AZ = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const save = l => { write("bookings.json", l); bookings = l; };
const s = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]+/g, " ").trim().slice(0, n), int = v => Math.max(0, Math.min(9999, Math.trunc(Number(v)) || 0));
// what the visitor's page says about a flight that this server no longer remembers (searches are kept for 3 hours)
const told = f => f && typeof f === "object" ? { price: Math.max(0, Math.min(1e6, Number(f.price) || 0)), min: int(f.min), each: f.each === true, legs: (Array.isArray(f.legs) ? f.legs : []).slice(0, 6).map(l => ({ from: s(l?.from, 3), fromName: s(l?.fromName, 80), dep: s(l?.dep, 16), to: s(l?.to, 3), toName: s(l?.toName, 80), arr: s(l?.arr, 16), min: int(l?.min), airline: s(l?.airline, 60), no: s(l?.no, 10) })) } : null;
const CABIN = ["", "Economy", "Premium economy", "Business", "First"];

export function book(d, fares, limited) { // -> [code, answer, email]
  const q = query(d.q || {}); if (!q) return [400, { ok: false, why: "input" }];
  const { people, contact, wrong } = checkTrip(d, q, near(0)); if (Object.keys(wrong).length) return [400, { ok: false, why: "fields", wrong }];
  const known = fareOf(q, d.id, fares), f = known || told(d.fare); if (!f || !f.legs.length || !f.price) return [400, { ok: false, why: "input" }];
  if (limited()) return [429, { ok: false, why: "limit" }];
  let ref; do ref = "AHI-" + Array.from({ length: 6 }, () => AZ[crypto.randomInt(AZ.length)]).join(""); while (bookings.some(b => b.ref === ref));
  const bdt = known ? known.bdt : fares.rate || taka() || 0, b = { id: crypto.randomUUID(), ref, at: Date.now(), status: "new", q, people, ...contact, note: "", ask: contact.note, usd: f.price, bdt: Math.round(f.price * bdt), seen: !!known, each: !!f.each, min: f.min, legs: f.legs };
  save([b, ...bookings].filter(x => Date.now() - x.at < 365 * DAY).slice(0, 3000));
  const n = q.adults + q.children + q.infants, first = [people[0].given, people[0].last].filter(Boolean).join(" ");
  const text = `New flight booking request from www.alhaqqint.com\n\nBooking number: ${ref}\n${q.back ? "Round trip" : "One way"}: ${q.from} to ${q.to}, ${CABIN[q.cabin]}\nLeaving: ${q.out}${q.back ? `\nReturning: ${q.back} (choose the return flight with the customer)` : ""}\n\nFlights\n${f.legs.map(l => `${l.airline} ${l.no}: ${l.from} ${l.dep} to ${l.to} ${l.arr}`).join("\n")}\n\nPrice shown: ${bdt ? `BDT ${b.bdt.toLocaleString("en-IN")}, ` : ""}USD ${f.price} for ${f.each ? "one adult" : `${n} ${n === 1 ? "traveller" : "travellers"}`}${known ? "" : "\nThis search was too old to check, so compare the flight and price before you answer."}\n\nTravellers\n${people.map((p, i) => `${i + 1}. ${KIND[p.kind]}, ${p.sex === "M" ? "male" : "female"}\n   Surname: ${p.last}\n   Given name: ${p.given || "-"}\n   Date of birth: ${p.dob}`).join("\n")}\n\nEmail: ${contact.email}\nPhone / WhatsApp: ${contact.phone}\nNote: ${contact.note || "-"}\n\nNothing is reserved or paid yet. Confirm the fare with the customer before issuing the ticket.\nPanel: https://admin.alhaqqint.com/#book\n`;
  return [200, { ok: true, ref }, { subject: `Flight booking ${ref}: ${q.from} to ${q.to}, ${q.out}, ${first}`, text, replyTo: { name: first, address: contact.email } }];
}
export function change(d) { // from the panel
  const x = bookings.find(b => b.id === d.id); if (!x) return false; if (d.remove === true) { save(bookings.filter(b => b !== x)); return true; }
  save(bookings.map(b => b === x ? { ...b, ...(STATES.includes(d.status) && { status: d.status }), ...(typeof d.note === "string" && { note: s(d.note, 1000) }) } : b)); return true;
}
