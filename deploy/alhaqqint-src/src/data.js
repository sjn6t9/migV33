export const PHONE = "+880 1715-330358", TEL = "tel:+8801715330358", EMAIL = "info@alhaqqint.com";
export const ADDRESS = "50, Naya Paltan, DIT Extension Road, Dhaka-1000";
export const MAP = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("50 Naya Paltan, DIT Extension Road, Dhaka-1000");
export const wa = t => "https://wa.me/8801715330358?text=" + encodeURIComponent(t || "Assalamu Alaikum, I have a travel inquiry.");
export const DHAKA = { city: "Dhaka", code: "DAC", lat: 23.8433, lon: 90.3978, tz: "Asia/Dhaka" };
const img = id => w => `https://images.unsplash.com/photo-${id}?fit=crop&w=${w}&q=72&fm=webp`;
export const PLACES = [
  { city: "Dubai", code: "DXB", lat: 25.2528, lon: 55.3644, tz: "Asia/Dubai", title: "Dubai", img: img("1512453979798-5ea266f8880c"), pos: "42% 50%", alt: "Dubai skyline with the Burj Khalifa at sunset",
    text: "City hotels, desert safaris and yacht cruises, with help through arrival at the airport." },
  { city: "Madinah", code: "MED", lat: 24.5534, lon: 39.7051, tz: "Asia/Riyadh", title: "Madinah and Makkah", img: img("1591604129939-f1efa4d9f7fa"), pos: "78% 50%", alt: "Al-Masjid an-Nabawi in Madinah with its green dome",
    text: "Guided Umrah packages covering visa, flights, hotels and transport between the two cities." },
  { city: "Malé", code: "MLE", lat: 4.1918, lon: 73.529, tz: "Indian/Maldives", title: "Maldives", img: img("1514282401047-d79a71a590e8"), pos: "50% 50%", alt: "Overwater villas on a turquoise lagoon in the Maldives",
    text: "Overwater villas and private islands, with the seaplane or speedboat transfer arranged for you." },
  { city: "Paris", code: "CDG", lat: 49.0097, lon: 2.5479, tz: "Europe/Paris", title: "Paris", img: img("1502602898657-3e91760cbb34"), pos: "64% 50%", alt: "The Eiffel Tower beside the Seine in Paris",
    text: "Schengen visa help, flights and small hotels within walking distance of what you came to see." },
  { city: "Zurich", code: "ZRH", lat: 47.4582, lon: 8.5555, tz: "Europe/Zurich", title: "Swiss Alps", img: img("1530122037265-a5f1f91d3b99"), pos: "60% 50%", alt: "Lauterbrunnen valley with cliffs, chalets and a river",
    text: "Mountain villages by train, planned around the weather and the pace your family likes." },
];
const R = Math.PI / 180;
export function km(a, b) {
  const h = Math.sin((b.lat - a.lat) * R / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin((b.lon - a.lon) * R / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(h)) / 10) * 10;
}
export const STEPS = [
  { t: "Tell us the trip", d: "Where, when and how many people. A message or a phone call is enough." },
  { t: "Compare options", d: "We send flights, hotels and a clear price. Change anything you like." },
  { t: "Papers and visa", d: "We list the documents, book the appointment and check your file before it goes in." },
  { t: "Fly", d: "Tickets and itinerary in your hand, and our number to call if plans change." },
];
