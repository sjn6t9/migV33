// public/airport-geo.json { DXB: [lat, lon, "Asia/Dubai"] } for adding a destination in the admin panel. Usage: node scripts/geo.mjs airports.csv
import fs from "node:fs"; import tz from "tz-lookup";
const rows = fs.readFileSync(process.argv[2], "utf8").split("\n"), codes = new Set(JSON.parse(fs.readFileSync("public/airports.json", "utf8")).a.map(a => a[0])), out = {};
const cells = l => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map(m => m[1].replace(/^"|"$/g, "")), h = cells(rows[0]), I = k => h.indexOf(k);
for (const l of rows.slice(1)) { const c = cells(l), code = c[I("iata_code")]; if (codes.has(code) && c[I("scheduled_service")] === "yes") { const a = +(+c[I("latitude_deg")]).toFixed(3), b = +(+c[I("longitude_deg")]).toFixed(3); out[code] = [a, b, tz(a, b)]; } }
fs.writeFileSync("public/airport-geo.json", JSON.stringify(out)); console.log(Object.keys(out).length, out.DXB, out.KUL);
