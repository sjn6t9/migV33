// Flight search for www.alhaqqint.com. Two sources, both free to start with, used in this order:
//   1. SerpApi (Google Flights): live flights and prices; the free plan has 250 searches a month
//   2. Travelpayouts (Aviasales data): lowest fares other people found in the last days; free, used when 1 is off or used up
// The keys are typed in the admin panel and kept only on the server.
import crypto from "node:crypto"; import { read, write } from "./store.mjs";
const NOT_SOLD = new Set(["TLV", "HFA", "ETM"]); // the airports of Israel are not in the search
const E = process.env, SERP = E.SERP_URL || "https://serpapi.com", TP = E.TP_URL || "https://api.travelpayouts.com", FX = E.FX_URL || "https://open.er-api.com/v6/latest/USD";
let keys = read("keys.json", {});
const get = async (url, headers) => { const r = await fetch(url, { headers, signal: AbortSignal.timeout(45000) }); return { ok: r.ok, status: r.status, body: await r.json().catch(() => ({})) }; };

/* ---- limits: the free plan is small, so one visitor cannot use it up ---- */
const used = new Map(), HOUR = 3600e3;
export function limited(ip) { const t = Date.now(); for (const [k, v] of used) if (v.every(x => t - x > 24 * HOUR)) used.delete(k);
  const v = (used.get(ip) || []).filter(x => t - x < 24 * HOUR); if (v.filter(x => t - x < HOUR).length >= 10 || v.length >= 25) return true; used.set(ip, [...v, t]); return false; }

/* ---- exchange rates: exchangerate-api.com, new once a day; the owner's own key when there is one, else the same service's open address ---- */
const FXK = E.FXK_URL || "https://v6.exchangerate-api.com/v6", STORE = "rates.json"; let fx = read(STORE, null), fxWait = null, fxTry = 0;
async function fresh() {
  for (const u of [keys.exchange && `${FXK}/${keys.exchange}/latest/USD`, FX]) if (u) try {
    const { body: b } = await get(u), all = b.rates || b.conversion_rates; if (b.result !== "success" || !(all?.BDT > 0)) continue;
    fx = { ok: true, at: b.time_last_update_unix, next: b.time_next_update_unix * 1000 || Date.now() + 24 * HOUR, rates: Object.fromEntries(Object.entries(all).filter(([k, v]) => /^[A-Z]{3}$/.test(k) && v > 0)) };
    try { write(STORE, fx); } catch { /* kept in memory */ } return;
  } catch { /* try the next one */ }
}
export async function rates() { // yesterday's rates stay in use while a new try fails; tries are an hour apart
  if ((!fx || Date.now() > fx.next + 6e5) && Date.now() - fxTry > (fx ? HOUR : 6e4)) { fxTry = Date.now(); fxWait = fresh().finally(() => fxWait = null); }
  if (fxWait && !fx) await fxWait; return fx && Date.now() - fx.at * 1000 < 7 * 24 * HOUR ? fx : null;
}
export const taka = () => fx?.rates.BDT || 0; const today = async () => (await rates())?.rates.BDT || 0;

/* ---- the agency's own dollar rate and charge, put on top here, so the page only ever gets the final guide price ---- */
export const FARES = { on: true, rate: 0, pct: 0, fee: 0, hotels: true, hotelPct: 0 };
export const cleanFares = f => { const n = (v, b) => Math.max(0, Math.min(b, Math.round((Number(v) || 0) * 100) / 100)), rate = n(f?.rate, 1000); return { on: f?.on !== false, rate: rate >= 50 ? rate : 0, pct: n(f?.pct, 100), fee: n(f?.fee, 100000), hotels: f?.hotels !== false, hotelPct: n(f?.hotelPct, 100) }; };
const priced = async (v, q, f) => put(v, q, f, f.rate || await today());
function put(v, q, f, bdt) {
  const heads = v.mode === "live" ? q.adults + q.children + q.infants : 1, add = bdt ? f.fee * heads / bdt : 0;
  return { ...v, bdt, list: v.list.map(x => ({ ...x, price: Math.round((x.price * (1 + f.pct / 100) + add) * 100) / 100 })) };
}
/* searches by month and route, for the panel */
let stats = read("stats.json", {}), dirty = null;
export function count(kind, r) { const k = day().slice(0, 7), s = stats[k] ||= { n: 0, routes: {} }, m = kind === "hotel" ? s.places ||= {} : s.routes; if (kind === "hotel") s.h = (s.h || 0) + 1; else s.n++; if (Object.hasOwn(m, r) || Object.keys(m).length < 500) m[r] = (Object.hasOwn(m, r) ? m[r] : 0) + 1; for (const m of Object.keys(stats).sort().slice(0, -3)) delete stats[m];
  dirty ||= setTimeout(() => { dirty = null; try { write("stats.json", stats); } catch { /* next time */ } }, 5000); }

const day = (n = 0) => new Date(Date.now() + 6 * HOUR + n * 864e5).toISOString().slice(0, 10), DATE = /^\d{4}-\d\d-\d\d$/, int = (v, a, b) => Math.max(a, Math.min(b, Math.trunc(Number(v)) || 0));
export function query(d) {
  const q = { from: String(d.from || "").toUpperCase(), to: String(d.to || "").toUpperCase(), out: String(d.out || ""), back: d.back ? String(d.back) : "", adults: int(d.adults, 1, 9), children: int(d.children, 0, 8), infants: int(d.infants, 0, 4), cabin: int(d.cabin, 1, 4) || 1 };
  const okDay = x => DATE.test(x) && !isNaN(Date.parse(x)) && x >= day(-1) && x <= day(360);
  if (!/^[A-Z]{3}$/.test(q.from) || !/^[A-Z]{3}$/.test(q.to) || NOT_SOLD.has(q.from) || NOT_SOLD.has(q.to) || q.from === q.to || !okDay(q.out) || (q.back && (!okDay(q.back) || q.back < q.out)) || q.adults + q.children + q.infants > 9 || q.infants > q.adults) return null;
  return q;
}

async function live(q) {
  const r = { body: await serp({ engine: "google_flights", departure_id: q.from, arrival_id: q.to, outbound_date: q.out, type: q.back ? "1" : "2", travel_class: String(q.cabin), adults: String(q.adults), children: String(q.children), infants_on_lap: String(q.infants), currency: "USD", hl: "en", gl: "bd", ...(q.back && { return_date: q.back }) }) }; if (!r.body) return [];
  const seg = f => ({ from: f.departure_airport?.id, fromName: f.departure_airport?.name, dep: f.departure_airport?.time, to: f.arrival_airport?.id, toName: f.arrival_airport?.name, arr: f.arrival_airport?.time, min: f.duration, airline: f.airline, no: f.flight_number, plane: f.airplane });
  return [...(r.body.best_flights || []).map(x => [x, 1]), ...(r.body.other_flights || []).map(x => [x, 0])].filter(([x]) => x.price && x.flights?.length).slice(0, 40)
    .map(([x, best]) => ({ id: crypto.createHash("sha256").update(x.price + x.flights.map(f => f.flight_number + f.departure_airport?.time).join()).digest("hex").slice(0, 12), price: x.price, best: !!best, min: x.total_duration, legs: x.flights.map(seg), stops: (x.layovers || []).map(l => ({ at: l.id, name: l.name, min: l.duration, night: !!l.overnight })) }));
}
async function recent(q) {
  const ask = async (out, back) => { const p = new URLSearchParams({ origin: q.from, destination: q.to, departure_at: out, one_way: String(!q.back), currency: "usd", market: "us", sorting: "price", limit: "12", unique: "false" }); if (back) p.set("return_at", back);
    const r = await get(`${TP}/aviasales/v3/prices_for_dates?${p}`, { "X-Access-Token": keys.travelpayouts }); if (!r.ok) throw new Error(`recent source: ${r.status}`); return r.body.data || []; };
  let a = await ask(q.out, q.back); if (!a.length) a = await ask(q.out.slice(0, 7), q.back.slice(0, 7));
  return a.map(x => ({ price: x.price, code: x.airline, no: x.flight_number, out: String(x.departure_at || "").slice(0, 10), back: String(x.return_at || "").slice(0, 10), stops: x.transfers, min: x.duration_to || x.duration, from: x.origin_airport, to: x.destination_airport }));
}

/* one SerpApi search, also used for hotels: the answer, null when nothing was found, or an error */
export const near = day, on = () => !!keys.serpapi;
export async function serp(q) {
  const p = new URLSearchParams({ ...q, api_key: keys.serpapi }); let r = await get(`${SERP}/search.json?${p}`);
  if (/`?gl`?\b/.test(r.body?.error || "")) { p.delete("gl"); r = await get(`${SERP}/search.json?${p}`); }
  const err = String(r.body?.error || ""); if (/hasn't returned any results|no results/i.test(err)) return null;
  if (err || !r.ok) throw new Error(`live source: ${r.status} ${/run out|limit|throughput/i.test(err) ? "searches used up" : "refused"}`); return r.body;
}

/* the lowest fares customers' searches found from Dhaka (one adult, economy, one way), for the home page's fare board. It never searches by itself */
let seen = read("seen.json", {}); const KEEP = 7 * 24 * HOUR;
function note(q, list) {
  if (q.from !== "DAC" || q.back || q.adults !== 1 || q.children || q.infants || q.cabin !== 1 || !list.length) return;
  const low = Math.min(...list.map(x => x.price)); if (!(low > 0)) return;
  seen[q.to] = [{ usd: low, out: q.out, at: Date.now() }, ...(seen[q.to] || []).filter(x => x.out !== q.out)].slice(0, 12);
  for (const c of Object.keys(seen)) { seen[c] = seen[c].filter(x => Date.now() - x.at < KEEP); if (!seen[c].length) delete seen[c]; } try { write("seen.json", seen); } catch { /* kept in memory */ }
}
export async function popular(f) {
  const n = {}; for (const m of Object.values(stats)) for (const [r, k] of Object.entries(m.routes || {})) if (r.startsWith("DAC ")) n[r.slice(4)] = (n[r.slice(4)] || 0) + k;
  const bdt = f.rate || await today(), out = {}; if (f.on && bdt) for (const [c, v] of Object.entries(seen)) { const ok = v.filter(x => Date.now() - x.at < KEEP && x.out >= day()).sort((a, b) => a.usd - b.usd)[0]; if (ok) out[c] = { price: Math.round((ok.usd * (1 + f.pct / 100) + f.fee / bdt) * 100) / 100, bdt, out: ok.out, at: ok.at }; }
  return { ok: true, most: Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 30), fares: out };
}

const cache = new Map(), busy = new Map();
export async function search(d, ip, fares) {
  const q = query(d); if (!q) return [400, { ok: false, why: "input" }]; count("flight", `${q.from} ${q.to}`);
  if (!fares.on || (!keys.serpapi && !keys.travelpayouts)) return [503, { ok: false, why: "off" }];
  const id = JSON.stringify(q), c = cache.get(id); if (c && Date.now() - c.at < 3 * HOUR) return [200, await priced(c.v, q, fares)];
  if (!busy.has(id)) {
    if (limited(ip)) return [429, { ok: false, why: "limit" }];
    busy.set(id, (async () => {
      let v = null;
      if (keys.serpapi) try { v = { ok: true, mode: "live", list: await live(q) }; note(q, v.list); } catch (e) { console.error(e.message); }
      if (!v && keys.travelpayouts) try { v = { ok: true, mode: "recent", list: await recent(q) }; } catch (e) { console.error(e.message); }
      if (!v) return [502, { ok: false, why: "down" }];
      if (cache.size > 400) cache.delete(cache.keys().next().value); cache.set(id, { at: Date.now(), v }); return [200, v];
    })().catch(e => { console.error("flight search:", e.name); return [502, { ok: false, why: "down" }]; }).finally(() => busy.delete(id)));
  }
  const [code, v] = await busy.get(id); return [code, code === 200 ? await priced(v, q, fares) : v];
}

// one flight of a search made in the last hours, with the price the visitor saw (for book.mjs)
export function fareOf(q, id, f) { const c = cache.get(JSON.stringify(q)), bdt = f.rate || taka(); if (!c || c.v.mode !== "live" || Date.now() - c.at > 6 * HOUR) return null; const x = put(c.v, q, f, bdt).list.find(x => x.id === id); return x ? { ...x, bdt } : null; }

/* ---- for the admin panel ---- */
let left = { at: 0, v: null };
export async function status() {
  if (keys.serpapi && Date.now() - left.at > 6e4) { left.at = Date.now(); try { const r = await get(`${SERP}/account.json?api_key=${keys.serpapi}`); left.v = r.ok && !r.body.error ? { left: r.body.total_searches_left, of: r.body.searches_per_month } : null; } catch { left.v = null; } }
  const r = await rates(), has = k => keys[k] ? "…" + keys[k].slice(-4) : ""; // only the last 4 letters ever leave the server
  return { keys: { serpapi: has("serpapi"), travelpayouts: has("travelpayouts"), exchange: has("exchange") }, searches: keys.serpapi ? left.v : null, stats, usd: r?.rates.BDT || 0, ratesAt: r?.at || 0 };
}
export async function saveKeys(d) {
  const N = { serpapi: k => get(`${SERP}/account.json?api_key=${k}`).then(r => r.ok && !r.body.error), travelpayouts: k => get(`${TP}/aviasales/v3/prices_for_dates?origin=DAC&destination=DXB&currency=usd&limit=1`, { "X-Access-Token": k }).then(r => r.ok && r.body.success !== false), exchange: k => get(`${FXK}/${k}/latest/USD`).then(r => r.body.result === "success") };
  const name = String(d.name), k = String(d.key || "").trim(); if (!Object.hasOwn(N, name)) return [400, { ok: false, why: "input" }];
  if (k) { let good = false; try { good = /^[A-Za-z0-9_-]{16,128}$/.test(k) && await N[name](k); } catch { return [502, { ok: false, why: "down" }]; } if (!good) return [400, { ok: false, why: "key" }]; keys = { ...keys, [name]: k }; } else { keys = { ...keys }; delete keys[name]; }
  write("keys.json", keys); cache.clear(); left.at = 0; return [200, { ok: true }];
}
