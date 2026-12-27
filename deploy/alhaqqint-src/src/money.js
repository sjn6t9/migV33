import list from "./currencies.json";
const ALSO = { SAR: "ksa|jeddah|makkah|madinah", AED: "uae|dubai|abu dhabi", GBP: "uk|england|london", USD: "usa|america", MYR: "kuala lumpur", QAR: "doha", EUR: "europe" };
export const CUR = list.map(([code, name, where]) => ({ code, name, where, key: `${name}|${where.replace(/, /g, "|")}|${ALSO[code] || ""}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() }));
export const cur = c => CUR.find(x => x.code === c);
export const TOP = ["BDT", "USD", "SAR", "AED", "QAR", "KWD", "OMR", "BHD", "MYR", "SGD", "GBP", "EUR", "INR"];
// first visit: the money of the place the phone's clock is set to; anywhere else, and in Bangladesh, taka
const ZONE = { Riyadh: "SAR", Dubai: "AED", Qatar: "QAR", Kuwait: "KWD", Muscat: "OMR", Bahrain: "BHD", Kuala_Lumpur: "MYR", Kuching: "MYR", Singapore: "SGD", London: "GBP", Kolkata: "INR", Calcutta: "INR", Karachi: "PKR", Kathmandu: "NPR", Colombo: "LKR", Male: "MVR", Maldives: "MVR", Bangkok: "THB", Jakarta: "IDR", Tokyo: "JPY", Seoul: "KRW", Shanghai: "CNY", Hong_Kong: "HKD", Istanbul: "TRY", Amman: "JOD", Beirut: "LBP", Baghdad: "IQD", Brunei: "BND", Sydney: "AUD", Melbourne: "AUD", Brisbane: "AUD", Perth: "AUD", Toronto: "CAD", Vancouver: "CAD", Edmonton: "CAD", New_York: "USD", Chicago: "USD", Los_Angeles: "USD", Denver: "USD", Rome: "EUR", Paris: "EUR", Berlin: "EUR", Madrid: "EUR", Athens: "EUR", Lisbon: "EUR", Vienna: "EUR", Brussels: "EUR", Amsterdam: "EUR", Dublin: "EUR", Helsinki: "EUR", Zurich: "CHF", Stockholm: "SEK", Oslo: "NOK", Copenhagen: "DKK", Warsaw: "PLN", Bucharest: "RON", Johannesburg: "ZAR", Cairo: "EGP" };
export function firstCur() { try { const s = localStorage.getItem("cur"); if (cur(s)) return s; } catch { /* private mode */ } return ZONE[Intl.DateTimeFormat().resolvedOptions().timeZone?.split("/").pop()] || "BDT"; }
export const keepCur = c => { try { localStorage.setItem("cur", c); } catch { /* private mode */ } };
export const loadRates = () => fetch("/api/rates").then(r => r.json()).then(j => j.ok ? j : null).catch(() => null);

const loc = c => c === "BDT" || c === "INR" ? "en-IN" : "en-US", sign = (c, n) => c === "BDT" ? "৳" + n : c === "USD" ? "$" + n : `${c} ${n}`;
// a fare (in dollars) in another currency, rounded the way people quote it
export function fare(usd, c, rates) { const r = c === "USD" ? 1 : rates?.[c]; if (!r) return ""; const v = usd * r, step = c === "USD" ? 1 : v > 20000 ? 100 : v > 2000 ? 10 : 1; return sign(c, (Math.round(v / step) * step).toLocaleString(loc(c))); }
export function exact(v, c) { if (!isFinite(v)) return "–"; return sign(c, v.toLocaleString(loc(c), v && Math.abs(v) < 1 ? { maximumSignificantDigits: 4 } : { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })); }
