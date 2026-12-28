import { useEffect, useState } from "react"; import { L, bnOf } from "./site.js"; import { WORLD } from "./world.js"; import SIGHTS from "./sights.json";
// which countries have a photo on the server ({ NP: version }); asked for once
let got = null, wait = null; const ask = () => wait ||= fetch("/media/world/list.json").then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => got = j).catch(() => { wait = null; return {}; });
export function usePics(on = true) { const [p, set] = useState(got || {}); useEffect(() => { if (on) ask().then(set); }, [on]); return p; }
export const Pic = ({ cc, pics, small }) => pics[cc] ? <img className="wpic" src={`/media/world/${cc}${small ? "-s" : ""}.jpg?v=${pics[cc]}`} alt={small ? "" : SIGHTS[cc][0]} loading="lazy" decoding="async" width={small ? 330 : 960} height={small ? 220 : 640} /> : small ? <span className="wpic" /> : null;
export const REG = () => [["", L("All", "সব")], ["as", L("Asia", "এশিয়া")], ["me", L("Middle East", "মধ্যপ্রাচ্য")], ["eu", L("Europe", "ইউরোপ")], ["af", L("Africa", "আফ্রিকা")], ["am", L("Americas", "আমেরিকা")], ["pa", L("Pacific", "প্রশান্ত মহাসাগর")]];
// the part of the world one of the panel's destinations is in, by its airport
const OWN = { MED: "me", CXB: "as", PMO: "eu", AMM: "me" }; export const partOf = code => { const w = WORLD.find(x => x.code === code && !x.via); return OWN[code] || (w ? SIGHTS[w.cc][1] : ""); };
/* the countries with a photo, as cards for the slider that starts with the panel's destinations */
export const cards = (pics, off) => WORLD.filter(w => pics[w.cc] && !off.includes(w.cc)).map(w => ({ w, key: w.cc, part: SIGHTS[w.cc][1], sight: SIGHTS[w.cc][0], src: `/media/world/${w.cc}.jpg?v=${pics[w.cc]}`,
  title: bnOf(w, "country"), text: w.shut ? L("No passenger flights now.", "এখন যাত্রীবাহী ফ্লাইট বন্ধ।") : w.via ? L(`Fly to ${w.city} (${w.code}), then go on from there.`, `${w.city} (${w.code}) পর্যন্ত ফ্লাইট, সেখান থেকে বাকি পথ।`) : L(`Flights from Dhaka to ${w.city} (${w.code}).`, `ঢাকা থেকে ${w.city} (${w.code}) পর্যন্ত ফ্লাইট।`) }));
