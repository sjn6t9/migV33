import { useEffect, useState } from "react"; import { L, bnOf, num } from "./site.js"; import { WORLD } from "./world.js"; import SIGHTS from "./sights.json";
// which countries have a photo on the server ({ NP: version }); asked for once
let got = null, wait = null; const ask = () => wait ||= fetch("/media/world/list.json").then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => got = j).catch(() => { wait = null; return {}; });
export function usePics(on = true) { const [p, set] = useState(got || {}); useEffect(() => { if (on) ask().then(set); }, [on]); return p; }
export const Pic = ({ cc, pics, small }) => pics[cc] ? <img className="wpic" src={`/media/world/${cc}${small ? "-s" : ""}.jpg?v=${pics[cc]}`} alt={small ? "" : SIGHTS[cc][0]} loading="lazy" decoding="async" width={small ? 330 : 960} height={small ? 220 : 640} /> : small ? <span className="wpic" /> : null;
const REG = () => [["", L("All", "সব")], ["as", L("Asia", "এশিয়া")], ["me", L("Middle East", "মধ্যপ্রাচ্য")], ["eu", L("Europe", "ইউরোপ")], ["af", L("Africa", "আফ্রিকা")], ["am", L("Americas", "আমেরিকা")], ["pa", L("Pacific", "প্রশান্ত মহাসাগর")]], STEP = 12;
/* every country with a photo, under the panel's destinations */
export default function Every({ plan, fly }) {
  const pics = usePics(), [reg, setReg] = useState(""), [n, setN] = useState(STEP), all = WORLD.filter(w => pics[w.cc]), list = all.filter(w => !reg || SIGHTS[w.cc][1] === reg); if (!all.length) return null;
  return <div className="every"><div className="every-h"><h3>{L("Every country", "সব দেশ")}</h3><div className="regs" role="group" aria-label={L("Part of the world", "পৃথিবীর কোন অংশ")}>{REG().map(([k, t]) => <button type="button" key={k} aria-pressed={k === reg} onClick={() => { setReg(k); setN(STEP); }}>{t}</button>)}</div></div>
    <ul>{list.slice(0, n).map(w => <li key={w.cc}><div className="shot2"><Pic cc={w.cc} pics={pics} /><span>{SIGHTS[w.cc][0]}</span></div><h4>{bnOf(w, "country")}</h4><p>{w.shut ? L("No passenger flights now", "এখন যাত্রীবাহী ফ্লাইট বন্ধ") : w.via ? L(`Through ${w.city} (${w.code})`, `${w.city} (${w.code}) হয়ে`) : `${w.city} (${w.code})`}</p>
      <div>{!w.shut && <button type="button" className="link" aria-label={L(`Flights to ${w.country}`, `${w.countryBn} যাওয়ার ফ্লাইট`)} onClick={() => fly(w.code)}>{L("Flights", "ফ্লাইট")}</button>}<button type="button" className="link" aria-label={L(`Plan a trip to ${w.country}`, `${w.countryBn} ট্রিপ সাজান`)} onClick={() => plan(w.country)}>{L("Plan a trip", "ট্রিপ সাজান")}</button></div></li>)}</ul>
    <div className="every-m">{list.length > n && <button type="button" className="btn blue" onClick={() => setN(n + STEP * 2)}>{L(`Show more (${list.length - n})`, `আরও দেখুন (${num(list.length - n)})`)}</button>}<a className="link" href="/media/world/credits" target="_blank" rel="noopener">{L("Photo credits", "ছবির কৃতজ্ঞতা")}</a></div>
  </div>;
}
