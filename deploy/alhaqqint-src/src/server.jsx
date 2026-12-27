import { renderToString } from "react-dom/server"; import App from "./App.jsx"; import { DEFAULTS, clean, digitsTel, photo } from "./site.js";
export { DEFAULTS, clean };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), json = o => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
// the whole page for these settings, from the built index.html
export function page(template, s) {
  const put = { "<!--app-->": renderToString(<App site={s} />), "%TITLE%": esc(s.text.seoTitle), "%DESC%": esc(s.text.seoDesc), "%PHOTO%": esc(photo(s.places.find(p => p.on).img, 1200).replace("fm=webp", "fm=jpg").replace(/^\//, "https://www.alhaqqint.com/")),
    "<!--ld-->": `<script type="application/ld+json">${json({ "@context": "https://schema.org", "@type": "TravelAgency", name: "AL-HAQQ INTERNATIONAL", url: "https://www.alhaqqint.com/", email: s.contact.email, telephone: digitsTel(s.contact.phone), address: s.contact.address, ...(s.contact.facebook && { sameAs: [s.contact.facebook] }) })}</script>`,
    "<!--site-->": `<script>window.__SITE__=${json(s)}</script>` };
  return template.replace(/<!--(?:app|ld|site)-->|%(?:TITLE|DESC|PHOTO)%/g, k => put[k]);
}
