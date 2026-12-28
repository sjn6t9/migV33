import { useEffect, useMemo, useRef, useState } from "react"; import { L, bnOf } from "./site.js"; import { WORLD } from "./world.js"; import { plain } from "./Flights.jsx"; import { Pic, usePics } from "./Every.jsx";
const ALL = WORLD.map(w => ({ w, key: plain(`|${w.country}|${w.city}|${w.name}|${w.code}|`) + w.countryBn }));
/* Every country with one international airport, to pick the route the globe shows. */
export default function World({ open, off, now, pick, close }) {
  const dlg = useRef(null), box = useRef(null), [q, setQ] = useState(""), t = plain(q.trim()), pics = usePics(open);
  useEffect(() => { const d = dlg.current; if (open && !d.open) { setQ(""); d.showModal(); document.documentElement.classList.add("lock"); box.current.scrollTop = 0; } if (!open && d.open) { d.close(); document.documentElement.classList.remove("lock"); } }, [open]);
  const list = useMemo(() => ALL.filter(x => !off.includes(x.w.cc) && (!t || x.key.includes(t))).sort((a, b) => t ? (b.key.startsWith("|" + t) - a.key.startsWith("|" + t)) : 0).map(x => x.w), [t]);
  return <dialog ref={dlg} className="flights world" aria-label={L("Airports of the world", "সব দেশের এয়ারপোর্ট")} onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === dlg.current) close(); }}><div className="win">
    <div className="win-h"><h2>{L("Fly from Dhaka to any country", "ঢাকা থেকে যেকোনো দেশে")}</h2><button type="button" className="burger x" aria-label={L("Close", "বন্ধ করুন")} onClick={close}><i /><i /></button></div>
    <form className="world-q" onSubmit={e => { e.preventDefault(); if (t && list[0]) pick(list[0]); }}><div className="field"><label htmlFor="world-q">{L("Country, city or airport", "দেশ, শহর বা এয়ারপোর্ট")}</label><input id="world-q" type="text" autoComplete="off" spellCheck="false" value={q} onChange={e => setQ(e.target.value)} /></div></form>
    <div className="win-b" ref={box}>{list.length ? <ul>{list.map(w => <li key={w.cc}><button type="button" aria-pressed={w === now} onClick={() => pick(w)}><Pic cc={w.cc} pics={pics} small /><span><b>{bnOf(w, "country")}</b><small>{w.shut ? L("No passenger flights now", "এখন যাত্রীবাহী ফ্লাইট বন্ধ") : w.via ? L(`Through ${w.city}`, `${w.city} হয়ে`) : w.city}</small></span><i>{w.code}</i></button></li>)}</ul> : <p role="status">{L("No country matches. Try another spelling.", "এই নামে কোনো দেশ নেই। অন্য বানানে লিখে দেখুন।")}</p>}</div>
  </div></dialog>;
}
