// src/currencies.json: [code, name, countries that use it], for the currencies the rate service has. Usage: node scripts/currencies.mjs
import m from "country-to-currency"; import fs from "node:fs";
const map = m.default || m, R = new Intl.DisplayNames("en", { type: "region" }), C = new Intl.DisplayNames("en", { type: "currency" }), by = {};
for (const [cc, c] of Object.entries(map)) { const n = R.of(cc); if (n && n !== cc) (by[c] ||= []).push(n.replace("Türkiye", "Turkey")); }
const FIRST = { USD: "United States", EUR: "Germany", GBP: "United Kingdom", AUD: "Australia", NZD: "New Zealand", CHF: "Switzerland", DKK: "Denmark", NOK: "Norway", MAD: "Morocco", ILS: "Israel" };
const out = Object.entries(by).filter(([c]) => C.of(c) !== c).map(([c, l]) => [c, C.of(c), [FIRST[c], ...l.filter(x => x !== FIRST[c]).sort()].filter(Boolean).join(", ")]).sort((a, b) => a[1].localeCompare(b[1]));
fs.writeFileSync("src/currencies.json", JSON.stringify(out)); console.log(out.length, out.find(x => x[0] === "MYR"), out.find(x => x[0] === "SAR"), out.find(x => x[0] === "KWD"));
