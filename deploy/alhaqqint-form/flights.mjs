// Flight search for www.alhaqqint.com. Two sources, both free to start with, used in this order:
//   1. SerpApi (Google Flights): live flights and prices; the free plan has 250 searches a month
//   2. Travelpayouts (Aviasales data): lowest fares other people found in the last days; free, used when 1 is off or used up
// The keys are typed by the owner on /setup/ and kept only on the server (STATE_DIRECTORY/keys.json, readable by this service alone).
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
const E = process.env, FILE = path.join(E.STATE_DIRECTORY || "/tmp", "keys.json"), SERP = E.SERP_URL || "https://serpapi.com", TP = E.TP_URL || "https://api.travelpayouts.com", FX = E.FX_URL || "https://open.er-api.com/v6/latest/USD";
let keys = {}; try { keys = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { /* none yet */ }
const get = async (url, headers) => { const r = await fetch(url, { headers, signal: AbortSignal.timeout(45000) }); return { ok: r.ok, status: r.status, body: await r.json().catch(() => ({})) }; };

/* ---- limits: the free plan is small, so one visitor cannot use it up ---- */
const used = new Map(), HOUR = 3600e3;
function limited(ip) { const t = Date.now(); for (const [k, v] of used) if (v.every(x => t - x > 24 * HOUR)) used.delete(k);
  const v = (used.get(ip) || []).filter(x => t - x < 24 * HOUR); if (v.filter(x => t - x < HOUR).length >= 10 || v.length >= 25) return true; used.set(ip, [...v, t]); return false; }

/* ---- exchange rates: exchangerate-api.com, new once a day; the owner's own key when there is one, else the same service's open address ---- */
const FXK = E.FXK_URL || "https://v6.exchangerate-api.com/v6", STORE = path.join(E.STATE_DIRECTORY || "/tmp", "rates.json"); let fx = null, fxWait = null, fxTry = 0;
try { fx = JSON.parse(fs.readFileSync(STORE, "utf8")); } catch { /* first start */ }
async function fresh() {
  for (const u of [keys.exchange && `${FXK}/${keys.exchange}/latest/USD`, FX]) if (u) try {
    const { body: b } = await get(u), all = b.rates || b.conversion_rates; if (b.result !== "success" || !(all?.BDT > 0)) continue;
    fx = { ok: true, at: b.time_last_update_unix, next: b.time_next_update_unix * 1000 || Date.now() + 24 * HOUR, rates: Object.fromEntries(Object.entries(all).filter(([k, v]) => /^[A-Z]{3}$/.test(k) && v > 0)) };
    try { fs.writeFileSync(STORE, JSON.stringify(fx)); } catch { /* kept in memory */ } return;
  } catch { /* try the next one */ }
}
export async function rates() { // yesterday's rates stay in use while a new try fails; tries are an hour apart
  if ((!fx || Date.now() > fx.next + 6e5) && Date.now() - fxTry > (fx ? HOUR : 6e4)) { fxTry = Date.now(); fxWait = fresh().finally(() => fxWait = null); }
  if (fxWait && !fx) await fxWait; return fx && Date.now() - fx.at * 1000 < 7 * 24 * HOUR ? fx : null;
}
const taka = async () => (await rates())?.rates.BDT || 0;

const day = (n = 0) => new Date(Date.now() + 6 * HOUR + n * 864e5).toISOString().slice(0, 10), DATE = /^\d{4}-\d\d-\d\d$/, int = (v, a, b) => Math.max(a, Math.min(b, Math.trunc(Number(v)) || 0));
export function query(d) {
  const q = { from: String(d.from || "").toUpperCase(), to: String(d.to || "").toUpperCase(), out: String(d.out || ""), back: d.back ? String(d.back) : "", adults: int(d.adults, 1, 9), children: int(d.children, 0, 8), infants: int(d.infants, 0, 4), cabin: int(d.cabin, 1, 4) || 1 };
  const okDay = x => DATE.test(x) && !isNaN(Date.parse(x)) && x >= day(-1) && x <= day(360);
  if (!/^[A-Z]{3}$/.test(q.from) || !/^[A-Z]{3}$/.test(q.to) || q.from === q.to || !okDay(q.out) || (q.back && (!okDay(q.back) || q.back < q.out)) || q.adults + q.children + q.infants > 9 || q.infants > q.adults) return null;
  return q;
}

async function live(q) {
  const p = new URLSearchParams({ engine: "google_flights", departure_id: q.from, arrival_id: q.to, outbound_date: q.out, type: q.back ? "1" : "2", travel_class: String(q.cabin), adults: String(q.adults), children: String(q.children), infants_on_lap: String(q.infants), currency: "USD", hl: "en", gl: "bd", api_key: keys.serpapi });
  if (q.back) p.set("return_date", q.back);
  let r = await get(`${SERP}/search.json?${p}`);
  if (/`?gl`?\b/.test(r.body?.error || "")) { p.delete("gl"); r = await get(`${SERP}/search.json?${p}`); }
  const err = String(r.body?.error || "");
  if (/hasn't returned any results|no results/i.test(err)) return [];
  if (err || !r.ok) throw new Error(`live source: ${r.status} ${/run out|limit|throughput/i.test(err) ? "searches used up" : "refused"}`);
  const seg = f => ({ from: f.departure_airport?.id, fromName: f.departure_airport?.name, dep: f.departure_airport?.time, to: f.arrival_airport?.id, toName: f.arrival_airport?.name, arr: f.arrival_airport?.time, min: f.duration, airline: f.airline, no: f.flight_number, plane: f.airplane });
  return [...(r.body.best_flights || []).map(x => [x, 1]), ...(r.body.other_flights || []).map(x => [x, 0])].filter(([x]) => x.price && x.flights?.length).slice(0, 40)
    .map(([x, best]) => ({ price: x.price, best: !!best, min: x.total_duration, legs: x.flights.map(seg), stops: (x.layovers || []).map(l => ({ at: l.id, name: l.name, min: l.duration, night: !!l.overnight })) }));
}
async function recent(q) {
  const ask = async (out, back) => { const p = new URLSearchParams({ origin: q.from, destination: q.to, departure_at: out, one_way: String(!q.back), currency: "usd", market: "us", sorting: "price", limit: "12", unique: "false" }); if (back) p.set("return_at", back);
    const r = await get(`${TP}/aviasales/v3/prices_for_dates?${p}`, { "X-Access-Token": keys.travelpayouts }); if (!r.ok) throw new Error(`recent source: ${r.status}`); return r.body.data || []; };
  let a = await ask(q.out, q.back); if (!a.length) a = await ask(q.out.slice(0, 7), q.back.slice(0, 7));
  return a.map(x => ({ price: x.price, code: x.airline, no: x.flight_number, out: String(x.departure_at || "").slice(0, 10), back: String(x.return_at || "").slice(0, 10), stops: x.transfers, min: x.duration_to || x.duration, from: x.origin_airport, to: x.destination_airport }));
}

const cache = new Map(), busy = new Map();
export async function search(d, ip) {
  const q = query(d); if (!q) return [400, { ok: false, why: "input" }];
  if (!keys.serpapi && !keys.travelpayouts) return [503, { ok: false, why: "off" }];
  const id = JSON.stringify(q), c = cache.get(id); if (c && Date.now() - c.at < 3 * HOUR) return [200, c.v];
  if (!busy.has(id)) {
    if (limited(ip)) return [429, { ok: false, why: "limit" }];
    busy.set(id, (async () => {
      let v = null;
      if (keys.serpapi) try { v = { ok: true, mode: "live", list: await live(q) }; } catch (e) { console.error(e.message); }
      if (!v && keys.travelpayouts) try { v = { ok: true, mode: "recent", list: await recent(q) }; } catch (e) { console.error(e.message); }
      if (!v) return [502, { ok: false, why: "down" }];
      v.bdt = await taka(); if (cache.size > 400) cache.delete(cache.keys().next().value); cache.set(id, { at: Date.now(), v }); return [200, v];
    })().catch(e => { console.error("flight search:", e.name); return [502, { ok: false, why: "down" }]; }).finally(() => busy.delete(id)));
  }
  return busy.get(id);
}

/* ---- the owner's setup page: a code goes to the agency's own mailbox, and only that code can save a key ---- */
let code = null, sent = [];
export async function sendCode(mail) {
  sent = sent.filter(t => Date.now() - t < HOUR); if (sent.length >= 4) return [429, { ok: false, why: "limit" }]; sent.push(Date.now());
  const v = String(crypto.randomInt(1e7, 1e8)); await mail(v); code = { v, until: Date.now() + 15 * 60e3, tries: 0 }; return [200, { ok: true }];
}
export async function saveKeys(d) {
  const given = String(d.code || "").replace(/\D/g, "");
  if (!code || Date.now() > code.until || code.tries >= 5) return [403, { ok: false, why: "expired" }];
  code.tries++; if (given.length !== 8 || !crypto.timingSafeEqual(Buffer.from(given), Buffer.from(code.v))) return [403, { ok: false, why: "code" }];
  const s = String(d.serpapi || "").trim(), t = String(d.travelpayouts || "").trim(), x = String(d.exchange || "").trim(), good = k => /^[A-Za-z0-9_-]{16,128}$/.test(k), out = { ok: true };
  if (!s && !t && !x) return [400, { ok: false, why: "empty" }]; code.tries = 0;
  try {
    if (s) { const r = good(s) ? await get(`${SERP}/account.json?api_key=${s}`) : { ok: false }; if (!r.ok || r.body.error) return [400, { ok: false, why: "serpapi" }]; out.left = r.body.total_searches_left; }
    if (t) { const r = good(t) ? await get(`${TP}/aviasales/v3/prices_for_dates?origin=DAC&destination=DXB&currency=usd&limit=1`, { "X-Access-Token": t }) : { ok: false }; if (!r.ok || r.body.success === false) return [400, { ok: false, why: "travelpayouts" }]; }
    if (x) { const r = good(x) ? await get(`${FXK}/${x}/latest/USD`) : { body: {} }; if (r.body.result !== "success") return [400, { ok: false, why: "exchange" }]; }
  } catch { return [502, { ok: false, why: "down" }]; }
  keys = { ...keys, ...(s && { serpapi: s }), ...(t && { travelpayouts: t }), ...(x && { exchange: x }) };
  fs.writeFileSync(FILE + ".new", JSON.stringify(keys), { mode: 0o600 }); fs.renameSync(FILE + ".new", FILE); code = null; cache.clear(); return [200, out];
}
