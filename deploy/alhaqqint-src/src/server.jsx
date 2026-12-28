import { renderToString } from "react-dom/server"; import App from "./App.jsx"; import { FAQ } from "./Umrah.jsx"; import { DEFAULTS, KINDS, ORIGIN, clean, digitsTel, lang, metaOf, pathOf, where } from "./site.js";
export { DEFAULTS, clean }; export { WORLD } from "./world.js"; export { default as SIGHTS } from "./sights.json"; export { abroad, checkTrip, KIND } from "./trip.js";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), json = o => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
const agency = s => ({ "@type": "TravelAgency", "@id": ORIGIN + "/#agency", name: "AL-HAQQ INTERNATIONAL", url: ORIGIN + "/", logo: ORIGIN + "/icon-512.jpg", image: ORIGIN + "/share.jpg", slogan: s.text.slogan, email: s.contact.email, telephone: digitsTel(s.contact.phone), address: { "@type": "PostalAddress", streetAddress: s.contact.address, addressLocality: "Dhaka", addressCountry: "BD" }, areaServed: "BD", ...(s.contact.facebook && { sameAs: [s.contact.facebook] }) });
const facts = (s, kind, l) => [agency(s), ...(kind === "umrah" ? [
  { "@type": "BreadcrumbList", itemListElement: [["AL-HAQQ INTERNATIONAL", "home"], [l === "bn" ? "উমরাহ" : "Umrah", "umrah"]].map(([name, k], i) => ({ "@type": "ListItem", position: i + 1, name, item: ORIGIN + pathOf(k, l) })) },
  { "@type": "FAQPage", mainEntity: FAQ(s.umrah).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ...s.umrah.packages.filter(p => p.on).map(p => ({ "@type": "TouristTrip", name: `Umrah: ${p.name}, ${p.days} days`, provider: { "@id": ORIGIN + "/#agency" }, offers: { "@type": "Offer", price: p.price, priceCurrency: "BDT", url: ORIGIN + pathOf("umrah", l) } })),
] : [{ "@type": "WebSite", name: "AL-HAQQ INTERNATIONAL", url: ORIGIN + "/", inLanguage: ["en", "bn"] }, ...(s.faq.on && s.faq.list.length ? [{ "@type": "FAQPage", mainEntity: s.faq.list.map(x => ({ "@type": "Question", name: l === "bn" && x.qBn || x.q, acceptedAnswer: { "@type": "Answer", text: l === "bn" && x.aBn || x.a } })) }] : [])])];
// one page of the site for these settings, from the built index.html
export function page(template, s, kind = "home", l = "en") {
  const before = [lang.now, where.kind]; lang.now = l; where.kind = kind;
  try {
    const [title, desc] = metaOf(s, kind, l), url = ORIGIN + pathOf(kind, l), put = { "<!--app-->": renderToString(<App site={s} />), "%TITLE%": esc(title), "%DESC%": esc(desc),
      "<!--ld-->": `<link rel="alternate" hreflang="en" href="${ORIGIN + pathOf(kind, "en")}"><link rel="alternate" hreflang="bn" href="${ORIGIN + pathOf(kind, "bn")}"><link rel="alternate" hreflang="x-default" href="${ORIGIN + pathOf(kind, "en")}"><script type="application/ld+json">${json({ "@context": "https://schema.org", "@graph": facts(s, kind, l) })}</script>`,
      "<!--site-->": `<script>window.__SITE__=${json(s)};window.__PAGE__=${json({ kind, lang: l })}</script>` };
    return template.replace(/<!--(?:app|ld|site)-->|%(?:TITLE|DESC)%/g, k => put[k]).replace('<html lang="en"', `<html lang="${l}"`).replace('rel="canonical" href="https://www.alhaqqint.com/"', `rel="canonical" href="${url}"`).replace('property="og:url" content="https://www.alhaqqint.com/"', `property="og:url" content="${url}"`);
  } finally { [lang.now, where.kind] = before; }
}
// the addresses for search engines
export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${KINDS.flatMap(k => ["en", "bn"].map(l => `<url><loc>${ORIGIN + pathOf(k, l)}</loc>${["en", "bn"].map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${ORIGIN + pathOf(k, x)}"/>`).join("")}</url>`)).join("")}<url><loc>${ORIGIN}/privacy.html</loc></url></urlset>\n`;
export const robots = `User-agent: *\nDisallow: /api/\n\nSitemap: ${ORIGIN}/sitemap.xml\n`;
// /bn/umrah -> { kind, lang }, or { to } for an address written another way
export function route(p) { for (const kind of KINDS) for (const l of ["en", "bn"]) { const a = pathOf(kind, l); if (p === a) return { kind, l }; if (p.replace(/\/$/, "") === a.replace(/\/$/, "")) return { to: a }; } return null; }
