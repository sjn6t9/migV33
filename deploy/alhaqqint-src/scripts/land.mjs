// Land dots for the globe: evenly spread points (Fibonacci sphere) that fall on land, as [lon, lat] x 10.
import { geoContains } from "d3-geo"; import { feature } from "topojson-client"; import { createRequire } from "node:module"; import fs from "node:fs";
const w = createRequire(import.meta.url)("world-atlas/land-110m.json"), land = feature(w, w.objects.land);
const N = 11000, out = [];
for (let i = 0; i < N; i++) {
  const lat = Math.asin(1 - 2 * (i + .5) / N) * 180 / Math.PI, lon = ((i * 137.50776405) % 360) - 180;
  if (lat > -58 && geoContains(land, [lon, lat])) out.push(Math.round(lon * 10), Math.round(lat * 10));
}
fs.writeFileSync("src/land.json", JSON.stringify(out)); console.log(out.length / 2, "dots");
