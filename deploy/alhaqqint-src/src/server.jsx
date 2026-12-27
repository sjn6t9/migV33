import { renderToString } from "react-dom/server"; import App from "./App.jsx"; import { DEFAULTS, clean, digitsTel } from "./site.js";
export { DEFAULTS, clean }; export { abroad, checkTrip, KIND } from "./trip.js";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), json = o => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
// the whole page for these settings, from the built index.html
export function page(template, s) {
  const put = { "<!--app-->": renderToString(<App site={s} />), "%TITLE%": esc(s.text.seoTitle), "%DESC%": esc(s.text.seoDesc),
    "<!--ld-->": `<script type="application/ld+json">${json({ "@context": "https://schema.org", "@type": "TravelAgency", name: "AL-HAQQ INTERNATIONAL", url: "https://www.alhaqqint.com/", logo: "https://www.alhaqqint.com/icon-512.jpg", image: "https://www.alhaqqint.com/share.jpg", slogan: s.text.slogan, email: s.contact.email, telephone: digitsTel(s.contact.phone), address: s.contact.address, ...(s.contact.facebook && { sameAs: [s.contact.facebook] }) })}</script>`,
    "<!--site-->": `<script>window.__SITE__=${json(s)}</script>` };
  return template.replace(/<!--(?:app|ld|site)-->|%(?:TITLE|DESC)%/g, k => put[k]);
}
