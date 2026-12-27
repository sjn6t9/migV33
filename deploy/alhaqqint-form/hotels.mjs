// Hotel search for www.alhaqqint.com: Google Hotels through SerpApi, with the same key and the same monthly searches as the flight search.
import { count, limited, near, on, rates, serp } from "./flights.mjs";
const HOUR = 3600e3, DAY = /^\d{4}-\d\d-\d\d$/, int = (v, a, b) => Math.max(a, Math.min(b, Math.trunc(Number(v)) || 0)), txt = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
export function query(d) {
  const q = { place: txt(d.place, 80), in: String(d.in || ""), out: String(d.out || ""), adults: int(d.adults, 1, 6), ages: (Array.isArray(d.ages) ? d.ages : []).slice(0, 4).map(a => int(a, 1, 17)) };
  const ok = x => DAY.test(x) && !isNaN(Date.parse(x)) && x >= near(-1) && x <= near(360); q.nights = Math.round((Date.parse(q.out) - Date.parse(q.in)) / 864e5);
  return q.place.length > 1 && ok(q.in) && ok(q.out) && q.nights >= 1 && q.nights <= 30 ? q : null;
}
const pic = u => /^https:\/\/[^\s"'<>\\]+$/.test(u || "") && !/\.png(\?|$)/i.test(u) ? u : "";
async function live(q) {
  const r = await serp({ engine: "google_hotels", q: /hotel|resort|inn\b|suites/i.test(q.place) ? q.place : q.place + " hotels", check_in_date: q.in, check_out_date: q.out, adults: String(q.adults), ...(q.ages.length && { children: String(q.ages.length), children_ages: q.ages.join(",") }), currency: "USD", hl: "en", gl: "bd" });
  if (!r) return [];
  // a search for one hotel by name gives that hotel alone, not a list
  const all = r.properties?.length ? r.properties : r.name && r.rate_per_night ? [r] : [];
  return all.map(x => { const night = Number(x.rate_per_night?.extracted_lowest) || 0, total = Number(x.total_rate?.extracted_lowest) || night * q.nights; return {
    name: txt(x.name, 120), rent: x.type === "vacation rental", stars: int(x.extracted_hotel_class ?? parseInt(x.hotel_class), 0, 5), rate: Math.round((Number(x.overall_rating) || 0) * 10) / 10, votes: int(x.reviews, 0, 1e7), total,
    pic: pic(x.images?.[0]?.thumbnail), near: (x.nearby_places || []).slice(0, 2).map(p => txt(p.name, 60) + (p.transportations?.[0]?.duration ? `, ${txt(p.transportations[0].duration, 20)} ${/walk/i.test(p.transportations[0].type) ? "walk" : /taxi|car|driv/i.test(p.transportations[0].type) ? "by car" : "by public transport"}` : "")),
    has: (x.amenities || []).slice(0, 5).map(a => txt(typeof a === "string" ? a : a?.name, 40).replace(/\s*\(\$\)/, " (paid)")).filter(Boolean), free: !!x.free_cancellation, from: txt(x.check_in_time, 12), till: txt(x.check_out_time, 12) }; }).filter(x => x.name && x.total > 0).slice(0, 30);
}
const cache = new Map(), busy = new Map();
export async function hotels(d, ip, f) {
  const q = query(d); if (!q) return [400, { ok: false, why: "input" }]; count("hotel", q.place.split(",")[0].toLowerCase());
  if (!f.hotels || !on()) return [503, { ok: false, why: "off" }];
  const priced = async list => ({ ok: true, nights: q.nights, bdt: f.rate || (await rates())?.rates.BDT || 0, list: list.map(x => ({ ...x, total: Math.round(x.total * (100 + f.hotelPct)) / 100 })) });
  const id = JSON.stringify({ ...q, place: q.place.toLowerCase() }), c = cache.get(id); if (c && Date.now() - c.at < 6 * HOUR) return [200, await priced(c.list)];
  if (!busy.has(id)) {
    if (limited(ip)) return [429, { ok: false, why: "limit" }];
    busy.set(id, live(q).then(list => { if (cache.size > 300) cache.delete(cache.keys().next().value); cache.set(id, { at: Date.now(), list }); return list; }).catch(e => { console.error("hotel search:", e.message); return null; }).finally(() => busy.delete(id)));
  }
  const list = await busy.get(id); return list ? [200, await priced(list)] : [502, { ok: false, why: "down" }];
}
