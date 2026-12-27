// Puts the rendered page into index.html, so it shows (and search engines read it) before the JavaScript runs.
import fs from "node:fs"; import { render } from "../.ssr/server.js";
const f = "../alhaqqint/index.html", s = fs.readFileSync(f, "utf8");
const font = fs.readdirSync("../alhaqqint/assets").filter(x => /^(marcellus-latin-400|albert-sans-latin-wght).*woff2$/.test(x))
  .map(x => `<link rel="preload" href="/assets/${x}" as="font" type="font/woff2" crossorigin>`).join("");
fs.writeFileSync(f, s.replace("<!--app-->", render()).replace("<!--fonts-->", font)); fs.rmSync(".ssr", { recursive: true });
