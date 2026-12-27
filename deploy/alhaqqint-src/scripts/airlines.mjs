// Airline marks for the flight list: one small SVG per IATA code in public/air. Run by hand in a folder holding the unpacked npm packages
// soaring-symbols, flyt-wingsuit and flyt-wingsuit-symbol: node airlines.mjs <out>. The marks belong to the airlines and are shown only to identify them.
// Then run airlines-crop.py in the same folder: it crops each mark to its artwork and lists any that no longer look like the original.
import fs from "node:fs"; import { optimize } from "svgo";
const OUT = process.argv[2], W = "x-flyt-wingsuit-1.4.1/package/data/", F = "x-flyt-wingsuit-symbol-1.4.1.tgz/package/logos/symbol/", S = "x-soaring-symbols-0.6.6/package/dist/";
const all = JSON.parse(fs.readFileSync(W + "airlines.json")).airlines, by = JSON.parse(fs.readFileSync(W + "by-iata.json")), slug = Object.fromEntries(all.map(a => [a.slug, a]));
const src = {}, soar = {}; for (const a of JSON.parse(fs.readFileSync(S + "airlines.json"))) if (a.iata && !/cargo/i.test(a.name)) (soar[a.iata] ||= []).push(a.slug);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); let n = 0, bytes = 0; const bad = [];
for (const c of new Set([...Object.keys(by), ...Object.keys(soar)])) {
  if (!/^[A-Z0-9]{2}$/.test(c)) continue; const s = [].concat(by[c] || [])[0], a = slug[s], tries = [];
  if (soar[c]?.length === 1 || (soar[c] && c !== "AZ" && c !== "SL")) tries.push(`${S}airlines/${soar[c][0]}/icon.svg`);
  if (a?.status === "active" && a.category === "airline") tries.push(F + s + ".svg");
  let ok = false; for (const f of tries) { if (!fs.existsSync(f)) continue; let x; try { x = optimize(fs.readFileSync(f, "utf8"), { multipass: true, floatPrecision: 2, plugins: ["preset-default", "removeScripts"] }).data; } catch { continue; }
    if (x.length > 40000 || /<(script|foreignObject|image|a)\b|\son\w+=|data:|href="(?!#)/i.test(x) || !/viewBox/.test(x)) continue; fs.writeFileSync(`${OUT}/${c}.svg`, x); src[c] = f; n++; bytes += x.length; ok = true; break; }
  if (!ok && tries.length) bad.push(c);
}
console.log(n, bytes, bad.length, bad.join(" "));
fs.writeFileSync("src.json", JSON.stringify(src));
