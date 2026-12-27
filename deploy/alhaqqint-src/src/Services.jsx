import { useState } from "react"; import { AnimatePresence, m } from "motion/react";
const CABINS = [["Economy", "34K"], ["Business", "7A"], ["First", "1A"]];
const Bars = ({ x, y, h }) => { let p = x; return [3, 1, 2, 4, 1, 3, 1, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2].map((w, i) => { const r = <rect key={i} x={p} y={y} width={w * 1.25} height={h} />; p += w * 1.25 + 2; return r; }); };

function Pass({ place }) {
  const [c, setC] = useState(1);
  return <div className="art-wrap">
    <svg viewBox="0 0 520 250" role="img" aria-label={`Sample boarding pass, Dhaka to ${place.city}, ${CABINS[c][0]}`}>
      <path d="M18 0H362a14 14 0 0 0 28 0H502a18 18 0 0 1 18 18V232a18 18 0 0 1-18 18H390a14 14 0 0 0-28 0H18a18 18 0 0 1-18-18V18A18 18 0 0 1 18 0Z" fill="#fff" />
      <path d="M0 58V18A18 18 0 0 1 18 0H362a14 14 0 0 0 14 14V58Z" fill="#14265c" /><path d="M376 58V14A14 14 0 0 0 390 0H502a18 18 0 0 1 18 18V58Z" fill="#14265c" />
      <text x="26" y="36" fill="#f3dfae" fontSize="17" className="disp">AL-HAQQ INTERNATIONAL</text><text x="398" y="36" fill="#fff" fontSize="15">{CABINS[c][0]}</text>
      <path d="M376 72V236" stroke="#b9c4e2" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
      <g fill="#0d1a42" className="disp"><text x="26" y="132" fontSize="50">DAC</text><text x="348" y="132" fontSize="50" textAnchor="end">{place.code}</text><text x="398" y="112" fontSize="26">{place.code}</text></g>
      <g fill="#50608c" fontSize="14"><text x="26" y="156">Dhaka</text><text x="348" y="156" textAnchor="end">{place.city}</text><text x="26" y="196">Passenger</text><text x="178" y="196">Seat</text><text x="398" y="138">Seat</text></g>
      <g fill="#0d1a42" fontSize="17" fontWeight="600"><text x="26" y="218">Your name</text><text x="178" y="218">{CABINS[c][1]}</text><text x="398" y="160">{CABINS[c][1]}</text></g>
      <path d="M146 116C172 92 206 92 230 116" fill="none" stroke="#c08a1e" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 7" /><path d="M197 98l-14 6 4-6-4-6z" fill="#c08a1e" />
      <g fill="#0d1a42"><Bars x={398} y={182} h={40} /></g>
    </svg>
    <div className="seg" role="group" aria-label="Cabin">{CABINS.map((x, i) => <button key={x[0]} type="button" aria-pressed={i === c} onClick={() => setC(i)}>{x[0]}</button>)}</div>
  </div>;
}
const Visa = () => <svg viewBox="0 0 520 320" role="img" aria-label="An open passport with entry stamps">
  <path d="M30 26H250Q260 26 260 38V300Q260 290 246 290H30Q14 290 14 274V42Q14 26 30 26Z" fill="#fff" /><path d="M490 26H270Q260 26 260 38V300Q260 290 274 290H490Q506 290 506 274V42Q506 26 490 26Z" fill="#f4f6fc" />
  <g stroke="#c9d3ee" fill="none">{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <circle key={i} cx="383" cy="158" r={18 + i * 13} />)}{[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx="137" cy="158" r={18 + i * 15} />)}</g>
  <g transform="rotate(-11 130 116)" fill="none" stroke="#1f3c96" strokeWidth="3"><rect x="52" y="76" width="156" height="82" rx="10" /><rect x="59" y="83" width="142" height="68" rx="6" strokeWidth="1.2" /><g fill="#1f3c96" stroke="none" textAnchor="middle"><text x="130" y="112" fontSize="21" className="disp">Dhaka</text><text x="130" y="136" fontSize="14">Departure</text></g></g>
  <m.g initial={{ scale: 1.7, opacity: 0, rotate: 24 }} animate={{ scale: 1, opacity: 1, rotate: 12 }} transition={{ delay: .35, duration: .28, ease: "easeIn" }} style={{ transformOrigin: "383px 158px", transformBox: "view-box" }} fill="none" stroke="#a87211" strokeWidth="3.5"><circle cx="383" cy="158" r="72" /><circle cx="383" cy="158" r="62" strokeWidth="1.3" /><g fill="#a87211" stroke="none" textAnchor="middle"><text x="383" y="155" fontSize="21" className="disp">Visa ready</text><text x="383" y="178" fontSize="13">Have a good trip</text></g></m.g>
  <g transform="rotate(5 150 232)" fill="none" stroke="#6b7bb0" strokeWidth="2.4"><path d="M86 210h128l16 22-16 22H86l-16-22z" /><text x="150" y="238" fontSize="16" fill="#6b7bb0" stroke="none" textAnchor="middle">File checked</text></g>
</svg>;
const Umrah = () => <svg viewBox="0 0 520 340" role="img" aria-label="The Kaaba seen through a mosque arch at dusk">
  <defs><clipPath id="arch"><path d="M110 340V170C110 96 190 70 260 14C330 70 410 96 410 170V340Z" /></clipPath><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b3485" /><stop offset=".62" stopColor="#6d7fc4" /><stop offset="1" stopColor="#f3cf85" /></linearGradient></defs>
  <g clipPath="url(#arch)"><rect width="520" height="340" fill="url(#dusk)" /><path d="M322 92a21 21 0 1 0 14 34 26 26 0 0 1-14-34Z" fill="#fff3d1" />
    <g fill="#142660"><path d="M144 300V150l8-26 8 26v150zM360 300V150l8-26 8 26v150z" /><path d="M139 176h26v8h-26zM355 176h26v8h-26zM139 222h26v8h-26zM355 222h26v8h-26z" /><path d="M110 262h300v80H110z" /></g>
    <g fill="#f3cf85" opacity=".85">{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => <path key={i} d={`M${121 + i * 29} 296v-14q7-11 14 0v14z`} />)}</g>
    <path d="M110 306h300v40H110z" fill="#fbf4e2" /><path d="M208 316V214l52-12 52 12v102l-52 14z" fill="#0c0f1c" /><path d="M260 202v128l52-14V214z" fill="#1a1f33" /><path d="M208 238l52-9 52 9v11l-52-9-52 9z" fill="#dfb04e" /><path d="M276 324v-50l18 3v42z" fill="#dfb04e" /></g>
  <path d="M110 340V170C110 96 190 70 260 14C330 70 410 96 410 170V340" fill="none" stroke="#c08a1e" strokeWidth="5" /><path d="M94 340V166C94 84 182 58 260-4" fill="none" stroke="#c08a1e" strokeWidth="1.5" /><path d="M426 340V166C426 84 338 58 260-4" fill="none" stroke="#c08a1e" strokeWidth="1.5" />
</svg>;
const ROWS = [["Sales team", 0, 3, "#c08a1e"], ["Engineers", 1, 5, "#1f3c96"], ["Directors", 3, 2, "#6f86cf"], ["Visitors", 4, 3, "#14265c"]];
const Work = () => <svg viewBox="0 0 520 320" role="img" aria-label="A week of company trips on one calendar">
  <rect width="520" height="320" rx="18" fill="#fff" /><g fill="#50608c" fontSize="14">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => <text key={d} x={148 + i * 53} y="42" textAnchor="middle">{d}</text>)}</g>
  <g stroke="#e1e7f6">{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <path key={i} d={`M${122 + i * 53} 58V296`} />)}</g>
  {ROWS.map(([n, s, l, c], i) => <g key={n}><text x="22" y={98 + i * 58} fontSize="15" fontWeight="600" fill="#0d1a42">{n}</text>
    <m.rect x={126 + s * 53} y={74 + i * 58} height="38" rx="8" fill={c} initial={{ width: 0 }} animate={{ width: l * 53 - 8 }} transition={{ delay: .1 + i * .09, duration: .5, ease: [.2, .8, .2, 1] }} /></g>)}
</svg>;
const LIST = [
  { t: "Air tickets", a: Pass, ask: "Air ticket", d: "Economy, business and first class on international airlines. We compare routes and fares, and explain the change and refund rules before you pay." },
  { t: "Visa support", a: Visa, ask: "Visa support", d: "A clear document list, form filling, appointment booking and a check of the whole file before it goes to the embassy. The decision is always the embassy's." },
  { t: "Umrah", a: Umrah, ask: "Umrah package", d: "Guided packages for individuals, families and groups, with visa, flights, hotels and transport handled together." },
  { t: "Company travel", a: Work, ask: "Company travel", d: "One contact for your team's tickets, visas and hotels, with every trip kept on a single schedule." },
];
export default function Services({ place, plan }) {
  const [i, setI] = useState(0), Art = LIST[i].a;
  return <section id="services" className="services"><div className="wrap">
    <h2>One office for the whole journey</h2>
    <div className="svc">
      <div className="svc-art"><AnimatePresence mode="wait" initial={false}><m.div key={i} className="svc-in" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .22 }}><Art place={place} /></m.div></AnimatePresence></div>
      <ul className="svc-list">{LIST.map((s, k) => <li key={s.t} className={k === i ? "on" : ""}>
        <h3><button type="button" aria-expanded={k === i} aria-controls={"svc" + k} onClick={() => setI(k)}>{s.t}<span className="plus" aria-hidden="true" /></button></h3>
        <div className="fold" id={"svc" + k} inert={k !== i}><div><p>{s.d}</p><button type="button" className="link" onClick={() => plan(s.ask)}>Ask about {s.t === "Umrah" ? s.t : s.t.toLowerCase()}</button></div></div>
      </li>)}</ul>
    </div></div></section>;
}
