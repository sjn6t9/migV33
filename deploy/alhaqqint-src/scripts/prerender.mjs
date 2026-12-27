// index.html keeps its marks as page.html (the server fills them with the admin panel's settings on every change); index.html itself is
// filled with the starting values and is what visitors get if that server is down. The page renderer goes to the server's folder.
import fs from "node:fs"; import { DEFAULTS, clean, page } from "../.ssr/server.js";
const D = "../alhaqqint/", s = fs.readFileSync(D + "index.html", "utf8");
const font = fs.readdirSync(D + "assets").filter(x => /^(marcellus-latin-400|albert-sans-latin-wght).*woff2$/.test(x)).map(x => `<link rel="preload" href="/assets/${x}" as="font" type="font/woff2" crossorigin>`).join("");
const t = s.replace("<!--fonts-->", font); fs.writeFileSync(D + "page.html", t); fs.writeFileSync(D + "index.html", page(t, clean(DEFAULTS)));
fs.copyFileSync(".ssr/server.js", "../alhaqqint-form/page.mjs"); fs.rmSync(".ssr", { recursive: true });
