// Everything on the site that the admin panel can change: the starting values, and the one check that both the panel's server and the page use.
import { createContext, useContext } from "react";
export const DHAKA = { city: "Dhaka", code: "DAC", lat: 23.8433, lon: 90.3978, tz: "Asia/Dhaka" };
const U = id => "unsplash:" + id;
export const DEFAULTS = {
  contact: { phone: "+880 1715-330358", whatsapp: "+880 1715-330358", email: "info@alhaqqint.com", address: "50, Naya Paltan, DIT Extension Road, Dhaka-1000", map: "", hours: "", facebook: "" },
  notice: { on: false, text: "", link: "" },
  text: {
    slogan: "True to every journey",
    seoTitle: "AL-HAQQ INTERNATIONAL | Air tickets, visas, Umrah and holidays from Dhaka", seoDesc: "Travel agency in Naya Paltan, Dhaka. International air tickets, visa support, Umrah packages, corporate travel and private holidays.",
    heroTitle: "Wherever you’re headed, it starts in Dhaka.", heroLead: "Air tickets, visas, Umrah and private holidays, arranged by one team in Naya Paltan.",
    flightsTitle: "Search flights, hotels and visa jobs", flightsLead: "Guide prices in your own currency. We confirm and book with you.",
    placesTitle: "Five places to start from", placesLead: "Have somewhere else in mind? Tell us and we will plan that instead.",
    servicesTitle: "One office for the whole journey", howTitle: "From first message to take-off",
    ratesTitle: "Check an exchange rate", ratesLead: "For the money of any country, before you travel or send money home.",
    contactTitle: "Tell us about your trip", contactLead: "Send the basics and we will reply with options. If you would rather talk, call or visit the office.",
  },
  places: [
    { city: "Dubai", code: "DXB", lat: 25.2528, lon: 55.3644, tz: "Asia/Dubai", title: "Dubai", img: U("1512453979798-5ea266f8880c"), pos: 42, alt: "Dubai skyline with the Burj Khalifa at sunset", text: "City hotels, desert safaris and yacht cruises, with help through arrival at the airport.", on: true },
    { city: "Madinah", code: "MED", lat: 24.5534, lon: 39.7051, tz: "Asia/Riyadh", title: "Madinah and Makkah", img: U("1591604129939-f1efa4d9f7fa"), pos: 78, alt: "Al-Masjid an-Nabawi in Madinah with its green dome", text: "Guided Umrah packages covering visa, flights, hotels and transport between the two cities.", on: true },
    { city: "Malé", code: "MLE", lat: 4.1918, lon: 73.529, tz: "Indian/Maldives", title: "Maldives", img: U("1514282401047-d79a71a590e8"), pos: 50, alt: "Overwater villas on a turquoise lagoon in the Maldives", text: "Overwater villas and private islands, with the seaplane or speedboat transfer arranged for you.", on: true },
    { city: "Paris", code: "CDG", lat: 49.0097, lon: 2.5479, tz: "Europe/Paris", title: "Paris", img: U("1502602898657-3e91760cbb34"), pos: 64, alt: "The Eiffel Tower beside the Seine in Paris", text: "Schengen visa help, flights and small hotels within walking distance of what you came to see.", on: true },
    { city: "Zurich", code: "ZRH", lat: 47.4582, lon: 8.5555, tz: "Europe/Zurich", title: "Swiss Alps", img: U("1530122037265-a5f1f91d3b99"), pos: 60, alt: "Lauterbrunnen valley with cliffs, chalets and a river", text: "Mountain villages by train, planned around the weather and the pace your family likes.", on: true },
  ],
  services: [
    { id: "air", t: "Air tickets", d: "Economy, business and first class on international airlines. We compare routes and fares, and explain the change and refund rules before you pay.", on: true },
    { id: "visa", t: "Visa support", d: "A clear document list, form filling, appointment booking and a check of the whole file before it goes to the embassy. The decision is always the embassy's.", on: true },
    { id: "umrah", t: "Umrah", d: "Guided packages for individuals, families and groups, with visa, flights, hotels and transport handled together.", on: true },
    { id: "work", t: "Company travel", d: "One contact for your team's tickets, visas and hotels, with every trip kept on a single schedule.", on: true },
  ],
  steps: [
    { t: "Tell us the trip", d: "Where, when and how many people. A message or a phone call is enough." },
    { t: "Compare options", d: "We send flights, hotels and a clear price. Change anything you like." },
    { t: "Papers and visa", d: "We list the documents, book the appointment and check your file before it goes in." },
    { t: "Fly", d: "Tickets and itinerary in your hand, and our number to call if plans change." },
  ],
};
const str = (v, n) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]+/g, " ").trim().slice(0, n), url = v => { const s = str(v, 400); return /^https:\/\/[^\s"'<>\\]+$/.test(s) ? s : ""; };
export const photoOk = v => /^unsplash:[\w-]{8,60}$/.test(v) || /^\/media\/[a-f0-9]{16,64}\.(webp|jpg)$/.test(v) || (url(v) === v && !!v && !/\.png(\?|$)/i.test(v));
const zone = z => { try { new Intl.DateTimeFormat("en", { timeZone: z }); return true; } catch { return false; } };
// what is saved, with anything missing or wrong put back to its starting value
export function clean(s) {
  s = s && typeof s === "object" ? s : {}; const D = DEFAULTS, c = s.contact || {}, n = s.notice || {}, t = s.text || {}, or = (v, d, k) => str(v, k) || d;
  const places = (Array.isArray(s.places) ? s.places : D.places).slice(0, 12).filter(p => p && /^[A-Z]{3}$/.test(p.code) && str(p.city, 40) && Math.abs(+p.lat) <= 90 && Math.abs(+p.lon) <= 180 && zone(p.tz) && photoOk(p.img))
    .map(p => ({ city: str(p.city, 40), code: p.code, lat: +p.lat, lon: +p.lon, tz: p.tz, title: or(p.title, str(p.city, 40), 60), img: p.img, pos: Math.max(0, Math.min(100, Math.round(+p.pos) || 0)), alt: or(p.alt, or(p.title, p.city, 60), 160), text: str(p.text, 260), on: p.on !== false }));
  return {
    contact: { phone: or(c.phone, D.contact.phone, 40), whatsapp: or(c.whatsapp, D.contact.whatsapp, 40), email: /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(str(c.email, 120)) ? str(c.email, 120) : D.contact.email, address: or(c.address, D.contact.address, 200), map: url(c.map), hours: str(c.hours, 120), facebook: url(c.facebook) },
    notice: { on: n.on === true && !!str(n.text, 200), text: str(n.text, 200), link: url(n.link) },
    text: Object.fromEntries(Object.entries(D.text).map(([k, d]) => [k, or(t[k], d, k === "slogan" ? 48 : 320)])),
    places: places.some(p => p.on) ? places : D.places,
    services: D.services.map(d => { const x = (Array.isArray(s.services) ? s.services : []).find(y => y?.id === d.id) || d; return { id: d.id, t: or(x.t, d.t, 50), d: or(x.d, d.d, 400), on: x.on !== false }; }),
    steps: D.steps.map((d, i) => { const x = (Array.isArray(s.steps) ? s.steps : [])[i] || d; return { t: or(x.t, d.t, 50), d: or(x.d, d.d, 200) }; }),
  };
}
const digits = p => { const d = String(p).replace(/\D/g, ""); return d.startsWith("0") && !d.startsWith("00") ? "88" + d : d.replace(/^00/, ""); }; // 017… is a Bangladeshi number
export const digitsTel = p => "+" + digits(p), tel = p => "tel:+" + digits(p), wa = (c, t) => `https://wa.me/${digits(c.whatsapp)}?text=${encodeURIComponent(t || "Assalamu Alaikum, I have a travel inquiry.")}`;
export const map = c => c.map || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.address);
export const photo = (img, w) => img.startsWith("unsplash:") ? `https://images.unsplash.com/photo-${img.slice(9)}?fit=crop&w=${w}&q=72&fm=webp` : img;
const R = Math.PI / 180;
export function km(a, b) { const h = Math.sin((b.lat - a.lat) * R / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin((b.lon - a.lon) * R / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h)) / 10) * 10; }
export const SiteCtx = createContext(DEFAULTS); export const useSite = () => useContext(SiteCtx);
