/* Flight search on the home page, the same search as www.alhaqqint.com: any airport in the world, one way first, fares in taka first.
   It opens over the page as its own window. Flights and exchange rates come from the alhaqqint.com flight server
   (www.alhaqqint.com/api/flights and /api/rates, which allow this site), so the search keys stay on that server. */
import React, { useEffect, useId, useRef, useState } from "react";
import { LuPlane, LuArrowLeftRight, LuSearch, LuX } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa";
import list from "./currencies.json";
import { store } from "./store.js";

export const AIR_API = "https://www.alhaqqint.com";

/* ---- money (a fare comes in US dollars) ---- */
const CUR = list.map(([code, name]) => ({ code, name })), cur = c => CUR.find(x => x.code === c);
const MONEY = ["BDT", "USD", "SAR", "AED", "QAR", "KWD", "OMR", "BHD", "MYR", "SGD", "GBP", "EUR", "INR"];
const ZONE = { Riyadh: "SAR", Dubai: "AED", Qatar: "QAR", Kuwait: "KWD", Muscat: "OMR", Bahrain: "BHD", Kuala_Lumpur: "MYR", Kuching: "MYR", Singapore: "SGD", London: "GBP", Kolkata: "INR", Calcutta: "INR", Male: "MVR", Maldives: "MVR", Fiji: "FJD" };
function firstCur() { try { const s = localStorage.getItem("mam.cur"); if (cur(s)) return s; } catch { /* private mode */ } return ZONE[Intl.DateTimeFormat().resolvedOptions().timeZone?.split("/").pop()] || "BDT"; }
const keepCur = c => { try { localStorage.setItem("mam.cur", c); } catch { /* private mode */ } };
const loc = c => c === "BDT" || c === "INR" ? "en-IN" : "en-US", sign = (c, n) => c === "BDT" ? "৳" + n : c === "USD" ? "$" + n : `${c} ${n}`;
function fare(usd, c, rates) { const r = c === "USD" ? 1 : rates?.[c]; if (!r) return ""; const v = usd * r, step = c === "USD" ? 1 : v > 20000 ? 100 : v > 2000 ? 10 : 1; return sign(c, (Math.round(v / step) * step).toLocaleString(loc(c))); }
let ratesWait = null;
const loadRates = () => ratesWait ||= fetch(`${AIR_API}/api/rates`).then(r => r.json()).then(j => j.ok ? j : null).catch(() => { ratesWait = null; return null; });

/* ---- airports (4,000+, loaded the first time a box opens) ---- */
let data = null, wait = null;
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const load = () => wait ||= fetch("/airports.json").then(r => { if (!r.ok) throw 0; return r.json(); })
  .then(j => data = j.a.map(([code, city, name, cc, more]) => ({ code, city, name, country: j.c[cc] || cc, key: plain(`${city}|${name}|${j.c[cc]}|${more || ""}`) }))).catch(() => { wait = null; return []; });
const TOP = ["DAC", "CGP", "ZYL", "RUH", "JED", "DMM", "MED", "DXB", "DOH", "KWI", "MCT", "KUL", "SIN", "MLE", "NAN"], byCode = c => data?.find(a => a.code === c);
function match(t) {
  const q = plain(t.trim()); if (!q) return TOP.map(byCode).filter(Boolean);
  const s = []; for (const [i, a] of data.entries()) { const c = a.code.toLowerCase(), n = c === q ? 0 : a.key.startsWith(q) ? 1 : c.startsWith(q) && q.length > 1 ? 2 : a.key.includes("|" + q) ? 3 : a.key.includes(" " + q) ? 4 : q.length > 2 && a.key.includes(q) ? 5 : -1; if (n >= 0) s.push([n * 1e5 + i, a]); }
  return s.sort((x, y) => x[0] - y[0]).slice(0, 30).map(x => x[1]);
}
function Airport({ label, value, set, bad }) {
  const id = useId(), [t, setT] = useState(null), [i, setI] = useState(0), [ready, setReady] = useState(!!data), list = t !== null && ready ? match(t) : [], ul = useRef(null);
  const open = async e => { setT(""); setI(0); e.target.select(); if (!data) await load(); setReady(!!data); }, pick = a => { if (a) set(a); setT(null); };
  useEffect(() => { ul.current?.children[i]?.scrollIntoView({ block: "nearest" }); }, [i]);
  const key = e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (t === null) return setT(""); setI(x => Math.max(0, Math.min(list.length - 1, x + (e.key === "ArrowDown" ? 1 : -1)))); } else if (e.key === "Enter" && t !== null) { e.preventDefault(); pick(list[i]); } else if (e.key === "Escape" && t !== null) { e.preventDefault(); e.stopPropagation(); setT(null); } };
  return <div className={"afl-field afl-air" + (bad ? " bad" : "")}><label htmlFor={id}>{label}</label>
    <input id={id} role="combobox" aria-expanded={t !== null} aria-controls={id + "l"} aria-autocomplete="list" aria-activedescendant={t !== null && list[i] ? id + list[i].code : undefined} aria-invalid={bad || undefined} autoComplete="off" spellCheck="false" placeholder={t !== null && value ? value.city : "City, country or airport"}
      value={t !== null ? t : value ? `${value.city} (${value.code})` : ""} onFocus={open} onClick={e => t === null && open(e)} onChange={e => { setT(e.target.value); setI(0); }} onKeyDown={key} onBlur={() => { if (t?.trim() && list.length && (list[0].code.toLowerCase() === t.trim().toLowerCase() || list.length === 1)) set(list[0]); setT(null); }} />
    <span className="afl-sub">{value ? `${value.name}, ${value.country}` : "\u00a0"}</span>
    {t !== null && <ul className="afl-drop" id={id + "l"} role="listbox" aria-label={label} ref={ul}>{!ready ? <li className="none">Loading airports…</li> : !list.length ? <li className="none">No airport matches “{t}”. Try the city or country.</li> :
      list.map((a, k) => <li key={a.code} id={id + a.code} role="option" aria-selected={k === i} onPointerDown={e => e.preventDefault()} onClick={e => { pick(a); e.currentTarget.closest(".afl-field").querySelector("input").blur(); }}><span><b>{a.city}</b>, {a.country}<small>{a.name}</small></span><i>{a.code}</i></li>)}</ul>}
  </div>;
}

const CABIN = ["", "Economy", "Premium economy", "Business", "First"], many = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const people = q => [many(q.adults, "adult", "adults"), q.children && many(q.children, "child", "children"), q.infants && many(q.infants, "infant", "infants")].filter(Boolean).join(", ");
const iso = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const date = s => new Date(s + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }), hm = m => m ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : "";
const time = s => { const [h, m] = (s || "").slice(-5).split(":"); return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`; }, plus = (a, b) => Math.round((Date.parse(b?.slice(0, 10)) - Date.parse(a?.slice(0, 10))) / 864e5) || 0;
const Money = ({ v, m }) => { const a = fare(v, m.cur, m.rates), b = m.cur === "USD" ? fare(v, "BDT", m.rates) : fare(v, "USD"); return a ? <><b>{a}</b><span>{b}</span></> : <b>{fare(v, "USD")}</b>; };
const cost = (v, m) => [...new Set([fare(v, m.cur, m.rates), fare(v, "BDT", m.rates), fare(v, "USD")].filter(Boolean))].join(", ");
const Stop = n => n ? many(n, "stop", "stops") : "Direct";
const waNo = s => String(s || "").replace(/[^\d]/g, "");

function People({ q, put }) {
  const [open, setOpen] = useState(false), box = useRef(null);
  useEffect(() => { if (!open) return; const f = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); } if (e.key === "Escape" || (e.type === "pointerdown" && !box.current.contains(e.target))) setOpen(false); }; addEventListener("pointerdown", f); addEventListener("keydown", f, true); return () => { removeEventListener("pointerdown", f); removeEventListener("keydown", f, true); }; }, [open]);
  const total = q.adults + q.children + q.infants, row = (k, t, s, min, max) => <div className="afl-step"><span>{t}<small>{s}</small></span><button type="button" aria-label={`Fewer ${t.toLowerCase()}`} disabled={q[k] <= min} onClick={() => put({ [k]: q[k] - 1, ...(k === "adults" && q.infants > q.adults - 1 ? { infants: q.adults - 1 } : {}) })}>−</button><output>{q[k]}</output><button type="button" aria-label={`More ${t.toLowerCase()}`} disabled={q[k] >= max || total >= 9} onClick={() => put({ [k]: q[k] + 1 })}>+</button></div>;
  return <div className="afl-field afl-ppl" ref={box}><span className="afl-lab" id="afl-pl">Travellers and cabin</span><button type="button" className="afl-box" aria-expanded={open} aria-labelledby="afl-pl afl-pv" onClick={() => setOpen(!open)}><span id="afl-pv">{people(q)}</span></button><span className="afl-sub">{CABIN[q.cabin]}</span>
    {open && <div className="afl-drop afl-pop">{row("adults", "Adults", "12 and over", 1, 9)}{row("children", "Children", "2 to 11", 0, 8)}{row("infants", "Infants", "Under 2, on lap", 0, q.adults)}
      <div className="afl-cab" role="group" aria-label="Cabin">{CABIN.slice(1).map((c, k) => <button type="button" key={c} aria-pressed={q.cabin === k + 1} onClick={() => put({ cabin: k + 1 })}>{c}</button>)}</div><button type="button" className="btn pri" onClick={() => setOpen(false)}>Done</button></div>}
  </div>;
}

function Fare({ f, m, ask, chat, tag, askLabel }) {
  const [open, setOpen] = useState(false), a = f.legs[0], z = f.legs.at(-1), names = [...new Set(f.legs.map(l => l.airline))], d = plus(a.dep, z.arr);
  return <li className="afl-fare"><div className="afl-fare-m">
    <div className="afl-al">{tag && <em className="afl-tag">{tag}</em>}<b>{names.join(" and ")}</b><span>{f.legs.map(l => l.no).join(", ")}</span></div>
    <div className="afl-tm"><div><b>{time(a.dep)}</b><span>{a.from}</span></div><div className="afl-ln"><span>{hm(f.min)}</span><i>{f.stops.map((s, k) => <u key={k} />)}</i><span>{Stop(f.stops.length)}{f.stops.length ? ` in ${f.stops.map(s => s.at).join(", ")}` : ""}</span></div><div><b>{time(z.arr)}{d > 0 && <sup>+{d}</sup>}</b><span>{z.to}</span></div></div>
    <div className="afl-pr"><Money v={f.price} m={m} /></div>
    <div className="afl-go"><button type="button" className="btn pri sm" onClick={() => ask(f)}>{askLabel}</button><div>{chat && <a className="afl-link" href={chat(f)} target="_blank" rel="noopener noreferrer"><FaWhatsapp /> WhatsApp</a>}<button type="button" className="afl-link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide details" : "Details"}</button></div></div></div>
    {open && <ol className="afl-legs">{f.legs.map((l, k) => <li key={k}><b>{time(l.dep)} {l.fromName} ({l.from})</b><span>{l.airline} {l.no}, {hm(l.min)}{l.plane ? `, ${l.plane}` : ""}</span><b>{time(l.arr)} {l.toName} ({l.to})</b>{f.stops[k] && <em>{hm(f.stops[k].min)} between flights in {f.stops[k].name}{f.stops[k].night ? ", overnight" : ""}</em>}</li>)}</ol>}
  </li>;
}

/* the window; want = an airport code to fly to (from the quick links), onAsk(text, query) = "Ask for this fare" */
export function AirSearch({ open, want, onClose, onAsk, inline, askLabel = "Ask for this fare" }) {
  const dlg = useRef(null), s = store.S.settings || {}, wa = waNo(s.whatsapp);
  const [money, setMoney] = useState(firstCur), [rates, setRates] = useState(null);
  const [q, setQ] = useState({ from: { code: "DAC", city: "Dhaka", name: "Hazrat Shahjalal International", country: "Bangladesh" }, to: null, out: iso(21), back: iso(28), round: false, adults: 1, children: 0, infants: 0, cabin: 1 });
  const [st, setSt] = useState({ s: "idle" }), [bad, setBad] = useState(false), [sort, setSort] = useState("best"), [direct, setDirect] = useState(false), [line, setLine] = useState(""), res = useRef(null), run = useRef(0);
  const put = p => { setQ(x => ({ ...x, ...p })); setBad(false); };
  useEffect(() => { if (inline) { load(); loadRates().then(setRates); } }, [inline]);
  useEffect(() => { if (inline) return; const d = dlg.current; if (open && !d.open) { d.showModal(); load(); loadRates().then(setRates); document.documentElement.classList.add("afl-lock"); } if (!open && d.open) d.close(); if (!open) document.documentElement.classList.remove("afl-lock"); }, [open]);
  useEffect(() => () => document.documentElement.classList.remove("afl-lock"), []);
  useEffect(() => { if (want) load().then(() => { const a = byCode(want); if (a) put({ to: a }); }); }, [want]);
  const pickMoney = c => { setMoney(c); keepCur(c); };
  const text = (x, extra) => `${x.round ? "Round trip" : "One way"}: ${x.from.city} (${x.from.code}) to ${x.to.city} (${x.to.code})\nLeaving ${date(x.out)} ${x.out.slice(0, 4)}${x.round ? `, returning ${date(x.back)} ${x.back.slice(0, 4)}` : ""}\n${people(x)}, ${CABIN[x.cabin].toLowerCase()}${extra ? "\n" + extra : ""}`;
  const send = (x, extra) => onAsk(text(x, extra), x);
  async function go(e) {
    e.preventDefault(); if (!q.from || !q.to || q.from.code === q.to.code || !q.out || (q.round && (!q.back || q.back < q.out))) return setBad(true);
    const n = ++run.current, at = { ...q }; setSt({ s: "busy", q: at }); setDirect(false); setLine(""); setSort("best"); const show = () => setTimeout(() => res.current?.scrollIntoView({ block: "start" }), 60); show();
    try {
      const r = await fetch(`${AIR_API}/api/flights`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ from: q.from.code, to: q.to.code, out: q.out, back: q.round ? q.back : "", adults: q.adults, children: q.children, infants: q.infants, cabin: q.cabin }) }), j = await r.json();
      if (n === run.current) { setSt(j.ok ? { s: "ok", q: at, ...j } : { s: "no", why: j.why, q: at }); show(); }
    } catch { if (n === run.current) setSt({ s: "no", why: "down", q: at }); }
  }
  const m = { cur: money, rates: rates?.rates || st.bdt ? { ...rates?.rates, ...(st.bdt && { BDT: st.bdt }) } : null }, has = c => c === "USD" || m.rates?.[c];
  const x = st.q, live = st.mode === "live", len = f => live ? f.stops.length : f.stops;
  let shown = st.s === "ok" ? st.list.filter(f => (!direct || !len(f)) && (!line || !live || f.legs.some(l => l.airline === line))) : []; if (sort === "price" || !live) shown = [...shown].sort((a, b) => a.price - b.price); else if (sort === "time") shown = [...shown].sort((a, b) => a.min - b.min);
  const lines = live ? [...new Set(st.list.flatMap(f => f.legs.map(l => l.airline)))].sort() : [], low = live ? Math.min(...st.list.map(f => f.price)) : 0, quick = live ? Math.min(...st.list.map(f => f.min)) : 0;
  const tag = f => [f.price === low && "Lowest price", f.min === quick && "Fastest"].filter(Boolean).join(", ");
  const about = f => (live ? `${f.legs.map(l => `${l.no} ${l.from} ${time(l.dep)} to ${l.to} ${time(l.arr)}`).join("; ")}\nGuide price seen: ${cost(f.price, m)}` : `${f.code} ${f.no || ""} on ${date(f.out)}\nGuide price seen: ${cost(f.price, m)}`);
  const ask = f => send(x, about(f)), chat = wa ? f => `https://wa.me/${wa}?text=${encodeURIComponent("Assalamu Alaikum, please confirm this fare.\n" + text(x, about(f)))}` : null;
  const same = bad && q.from && q.to && q.from.code === q.to.code;
  const body = <>
      <form className="afl-fly" onSubmit={go} noValidate>
        <div className="afl-seg" role="group" aria-label="Trip type"><button type="button" aria-pressed={!q.round} onClick={() => put({ round: false })}>One way</button><button type="button" aria-pressed={q.round} onClick={() => put({ round: true, back: q.back < q.out ? q.out : q.back })}>Round trip</button></div>
        <div className="afl-row"><Airport label="From" value={q.from} set={a => put({ from: a })} bad={bad && !q.from} />
          <button type="button" className="afl-swap" aria-label="Swap from and to" onClick={() => put({ from: q.to, to: q.from })}><LuArrowLeftRight /></button>
          <Airport label="To" value={q.to} set={a => put({ to: a })} bad={bad && (!q.to || same)} /></div>
        <div className="afl-row b"><div className="afl-field"><label htmlFor="afl-o">Leaving</label><input id="afl-o" type="date" min={iso(0)} value={q.out} onChange={e => put({ out: e.target.value, ...(q.back < e.target.value ? { back: e.target.value } : {}) })} /><span className="afl-sub">{q.out ? date(q.out) : "\u00a0"}</span></div>
          {q.round && <div className="afl-field"><label htmlFor="afl-b">Returning</label><input id="afl-b" type="date" min={q.out || iso(0)} value={q.back} onChange={e => put({ back: e.target.value })} /><span className="afl-sub">{q.back ? date(q.back) : "\u00a0"}</span></div>}
          <People q={q} put={put} /><button className="btn pri afl-find" disabled={st.s === "busy"}><LuSearch /> {st.s === "busy" ? "Searching…" : "Search flights"}</button></div>
        <p className="afl-note" role="alert">{bad && (same ? "From and To are the same airport. Change one of them." : !q.to ? "Choose where you are flying to." : !q.from ? "Choose where you are flying from." : "Check the dates. The return must be on or after the day you leave.")}</p>
      </form>
      <div className="afl-res" ref={res} aria-live="polite">
        {st.s === "busy" && <div className="afl-load"><p>Looking for flights from {x.from.city} to {x.to.city}. This can take up to 30 seconds.</p><i /></div>}
        {st.s === "no" && <div className="afl-ask"><h3>{x.from.city} to {x.to.city}: let us check this for you</h3><p>{st.why === "limit" ? "You have searched many times in a short while, so online results are paused for you." : "Online fares are not available right now."} Send us these dates and we will reply with flights and prices.</p><button type="button" className="btn pri" onClick={() => send(x)}>Send this request</button></div>}
        {st.s === "ok" && !st.list.length && <div className="afl-ask"><h3>No flights found on these dates</h3><p>Try a day earlier or later, or a bigger airport nearby. We can also check for you.</p><button type="button" className="btn pri" onClick={() => send(x)}>Ask us to check</button></div>}
        {st.s === "ok" && !!st.list.length && <><div className="afl-res-h"><h3>{x.from.city} to {x.to.city}<small>{date(x.out)}{x.round ? ` to ${date(x.back)}` : ""}, {people(x)}</small></h3>
          <div className="afl-sort">{live && <div className="afl-seg" role="group" aria-label="Sort">{[["best", "Best"], ["price", "Cheapest"], ["time", "Fastest"]].map(([k, t]) => <button type="button" key={k} aria-pressed={sort === k} onClick={() => setSort(k)}>{t}</button>)}</div>}
            <label className="afl-pick">Prices in<select value={money} onChange={e => pickMoney(e.target.value)}><optgroup label="Often used">{MONEY.filter(has).map(c => <option key={c} value={c}>{c}, {cur(c)?.name}</option>)}</optgroup><optgroup label="All currencies">{CUR.filter(c => has(c.code) && !MONEY.includes(c.code)).map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}</optgroup></select></label>
            {lines.length > 1 && <label className="afl-pick">Airline<select value={line} onChange={e => setLine(e.target.value)}><option value="">All airlines</option>{lines.map(l => <option key={l}>{l}</option>)}</select></label>}
            <label className="afl-chk"><input type="checkbox" checked={direct} onChange={e => setDirect(e.target.checked)} />Direct only</label></div></div>
          <ul className="afl-fares">{shown.map((f, k) => live ? <Fare key={x.out + sort + k + f.price} f={f} m={m} ask={ask} chat={chat} tag={tag(f)} askLabel={askLabel} /> : <li className="afl-fare" key={k}><div className="afl-fare-m rec"><div className="afl-al"><b>{f.code} {f.no}</b><span>{f.from} to {f.to}</span></div><div className="afl-al"><b>{date(f.out)}{f.back ? ` to ${date(f.back)}` : ""}</b><span>{Stop(f.stops)}{f.min ? `, ${hm(f.min)}` : ""}</span></div><div className="afl-pr"><Money v={f.price} m={m} /></div><div className="afl-go"><button type="button" className="btn pri sm" onClick={() => ask(f)}>{askLabel}</button></div></div></li>)}</ul>
          {!shown.length && <p className="afl-tip">No flights match these filters. Untick “Direct only” or choose “All airlines” to see the rest.</p>}
          <p className="afl-tip">{live ? `Guide prices${x.round ? " for the whole round trip" : ""}, for everyone in your search.${x.round ? " Times shown are for the outbound flight; we confirm the return with you." : ""}` : "Lowest prices found by other travellers in the last few days, for one adult in economy. They may have changed."} The final fare is confirmed when we book.{m.rates && money !== "USD" ? <> Prices in {cur(money)?.name} are converted from US dollars at today’s rate, <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">rates by Exchange Rate API</a>.</> : ""}</p></>}
      </div></>;
  if (inline) return <div className="afl-inline">{body}</div>;
  return <dialog ref={dlg} className="afl" aria-labelledby="afl-h" onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === dlg.current) onClose(); }}><div className="afl-win">
    <div className="afl-win-h"><h2 id="afl-h"><LuPlane /> Search flights</h2><button type="button" className="afl-x" aria-label="Close flight search" onClick={onClose}><LuX /></button></div><div className="afl-win-b">{body}</div></div></dialog>;
}
