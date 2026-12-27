import { useEffect, useId, useRef, useState } from "react"; import { useSite, wa } from "./site.js"; import { CUR, TOP as MONEY, cur, fare } from "./money.js"; import Book from "./Book.jsx";
let data = null, wait = null, land = [];
export const lands = () => land; // [["BD", "Bangladesh"], ...] once the airports are loaded
export const load = () => wait ||= fetch("/airports.json").then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => { land = Object.entries(j.c).sort((a, b) => a[1].localeCompare(b[1])); return data = j.a.map(([code, city, name, cc, more]) => ({ code, city, name, country: j.c[cc] || cc, key: plain(`${city}|${name}|${j.c[cc]}|${more || ""}`) })); }).catch(() => { wait = null; return []; });
export const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const TOP = ["DAC", "CGP", "ZYL", "DXB", "JED", "MED", "RUH", "DOH", "KUL", "SIN", "BKK", "LHR"], byCode = c => data?.find(a => a.code === c);
export const cities = () => { const s = new Set(); return (data || []).filter(a => { const k = a.city + a.country; return !s.has(k) && s.add(k); }); };
function match(t) {
  const q = plain(t.trim()); if (!q) return TOP.map(byCode).filter(Boolean);
  const s = []; for (const [i, a] of data.entries()) { const c = a.code.toLowerCase(), n = c === q ? 0 : a.key.startsWith(q) ? 1 : c.startsWith(q) && q.length > 1 ? 2 : a.key.includes("|" + q) ? 3 : a.key.includes(" " + q) ? 4 : q.length > 2 && a.key.includes(q) ? 5 : -1; if (n >= 0) s.push([n * 1e5 + i, a]); }
  return s.sort((x, y) => x[0] - y[0]).slice(0, 30).map(x => x[1]);
}
function Airport({ label, value, set, bad }) {
  const id = useId(), [t, setT] = useState(null), [i, setI] = useState(0), [ready, setReady] = useState(!!data), list = t !== null && ready ? match(t) : [], ul = useRef(null);
  const open = async e => { setT(""); setI(0); e.target.select(); if (!data) await load(); setReady(!!data); }, pick = a => { if (a) set(a); setT(null); };
  useEffect(() => { ul.current?.children[i]?.scrollIntoView({ block: "nearest" }); }, [i]);
  const key = e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (t === null) return setT(""); setI(x => Math.max(0, Math.min(list.length - 1, x + (e.key === "ArrowDown" ? 1 : -1)))); } else if (e.key === "Enter" && t !== null) { e.preventDefault(); pick(list[i]); } else if (e.key === "Escape" && t !== null) { e.preventDefault(); setT(null); } };
  return <div className={"field air" + (bad ? " bad" : "")}><label htmlFor={id}>{label}</label>
    <input id={id} role="combobox" aria-expanded={t !== null} aria-controls={id + "l"} aria-autocomplete="list" aria-activedescendant={t !== null && list[i] ? id + list[i].code : undefined} aria-invalid={bad || undefined} autoComplete="off" spellCheck="false" placeholder={t !== null && value ? value.city : "City, country or airport"}
      value={t !== null ? t : value ? `${value.city} (${value.code})` : ""} onFocus={open} onClick={e => t === null && open(e)} onChange={e => { setT(e.target.value); setI(0); }} onKeyDown={key} onBlur={() => { if (t?.trim() && list.length && (list[0].code.toLowerCase() === t.trim().toLowerCase() || list.length === 1)) set(list[0]); setT(null); }} />
    <span className="sub">{value ? `${value.name}, ${value.country}` : "\u00a0"}</span>
    {t !== null && <ul className="drop" id={id + "l"} role="listbox" aria-label={label} ref={ul}>{!ready ? <li className="none">Loading airports…</li> : !list.length ? <li className="none">No airport matches “{t}”. Try the city or country.</li> :
      list.map((a, k) => <li key={a.code} id={id + a.code} role="option" aria-selected={k === i} onPointerDown={e => e.preventDefault()} onClick={e => { pick(a); e.currentTarget.closest(".field").querySelector("input").blur(); }}><span><b>{a.city}</b>, {a.country}<small>{a.name}</small></span><i>{a.code}</i></li>)}</ul>}
  </div>;
}
export const many = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const CABIN = ["", "Economy", "Premium economy", "Business", "First"];
const people = q => [many(q.adults, "adult", "adults"), q.children && many(q.children, "child", "children"), q.infants && many(q.infants, "infant", "infants")].filter(Boolean).join(", ");
export const iso = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const date = s => new Date(s + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }), hm = m => m ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : "";
export const time = s => { const [h, m] = (s || "").slice(-5).split(":"); return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`; }, plus = (a, b) => Math.round((Date.parse(b?.slice(0, 10)) - Date.parse(a?.slice(0, 10))) / 864e5) || 0;
export const Money = ({ v, m }) => { const a = fare(v, m.cur, m.rates), b = m.cur === "USD" ? fare(v, "BDT", m.rates) : fare(v, "USD"); return a ? <><b>{a}</b><span>{b}</span></> : <b>{fare(v, "USD")}</b>; };
export const cost = (v, m) => [...new Set([fare(v, m.cur, m.rates), fare(v, "BDT", m.rates), fare(v, "USD")].filter(Boolean))].join(", ");
const names = { BG: "Biman Bangladesh Airlines", BS: "US-Bangla Airlines", QR: "Qatar Airways", EK: "Emirates", EY: "Etihad Airways", FZ: "flydubai", G9: "Air Arabia", SV: "Saudia", KU: "Kuwait Airways", WY: "Oman Air", GF: "Gulf Air", TK: "Turkish Airlines", SQ: "Singapore Airlines", MH: "Malaysia Airlines", AK: "AirAsia", TG: "Thai Airways", CX: "Cathay Pacific", CZ: "China Southern", MU: "China Eastern", "6E": "IndiGo", AI: "Air India", UL: "SriLankan Airlines", J9: "Jazeera Airways", XY: "flynas", OV: "SalamAir", OD: "Batik Air Malaysia" };
const Stop = n => n ? many(n, "stop", "stops") : "Direct";

function People({ q, put }) {
  const [open, setOpen] = useState(false), box = useRef(null);
  useEffect(() => { if (!open) return; const f = e => { if (e.key === "Escape") e.preventDefault(); if (e.key === "Escape" || (e.type === "pointerdown" && !box.current.contains(e.target))) setOpen(false); }; addEventListener("pointerdown", f); addEventListener("keydown", f); return () => { removeEventListener("pointerdown", f); removeEventListener("keydown", f); }; }, [open]);
  const total = q.adults + q.children + q.infants, row = (k, t, s, min, max) => <div className="step"><span>{t}<small>{s}</small></span><button type="button" aria-label={`Fewer ${t.toLowerCase()}`} disabled={q[k] <= min} onClick={() => put({ [k]: q[k] - 1, ...(k === "adults" && q.infants > q.adults - 1 ? { infants: q.adults - 1 } : {}) })}>−</button><output>{q[k]}</output><button type="button" aria-label={`More ${t.toLowerCase()}`} disabled={q[k] >= max || total >= 9} onClick={() => put({ [k]: q[k] + 1 })}>+</button></div>;
  return <div className="field ppl" ref={box}><span className="lab" id="pl">Travellers and cabin</span><button type="button" className="box" aria-expanded={open} aria-labelledby="pl pv" onClick={() => setOpen(!open)}><span id="pv">{people(q)}</span></button><span className="sub">{CABIN[q.cabin]}</span>
    {open && <div className="drop pop">{row("adults", "Adults", "12 and over", 1, 9)}{row("children", "Children", "2 to 11", 0, 8)}{row("infants", "Infants", "Under 2, on lap", 0, q.adults)}
      <div className="cab" role="group" aria-label="Cabin">{CABIN.slice(1).map((c, k) => <button type="button" key={c} aria-pressed={q.cabin === k + 1} onClick={() => put({ cabin: k + 1 })}>{c}</button>)}</div><button type="button" className="btn blue small" onClick={() => setOpen(false)}>Done</button></div>}
  </div>;
}

/* an airline's mark, found by the two letters of its flight number; its code is shown when there is no mark for it */
export function Air({ no }) { const c = /^([A-Z\d]{2}) ?\d/.exec(no || "")?.[1], [bad, setBad] = useState(""); return <span className="mk" aria-hidden="true">{c && bad !== c ? <img src={`/air/${c}.svg?2`} alt="" loading="lazy" decoding="async" onError={() => setBad(c)} /> : c}</span>; }
export const Lines = ({ legs }) => <ul className="lines">{legs.filter((l, i) => legs.findIndex(k => k.airline === l.airline) === i).map(l => <li key={l.airline}><Air no={l.no} /><b>{l.airline}</b></li>)}</ul>;
export const Legs = ({ f }) => <ol className="legs">{f.legs.map((l, k) => <li key={k}><b>{time(l.dep)} {l.fromName} ({l.from})</b><span>{l.airline} {l.no}, {hm(l.min)}{l.plane ? `, ${l.plane}` : ""}</span><b>{time(l.arr)} {l.toName} ({l.to})</b>{f.stops[k] && <em>{hm(f.stops[k].min)} between flights in {f.stops[k].name}{f.stops[k].night ? ", overnight" : ""}</em>}</li>)}</ol>;
function Fare({ f, m, book, chat, tag }) {
  const [open, setOpen] = useState(false), a = f.legs[0], z = f.legs.at(-1), d = plus(a.dep, z.arr);
  return <li className="fare"><div className="fare-m">
    <div className="al">{tag && <em className="tag">{tag}</em>}<Lines legs={f.legs} /><span>{f.legs.map(l => l.no).join(", ")}</span></div>
    <div className="tm"><div><b>{time(a.dep)}</b><span>{a.from}</span></div><div className="ln"><span>{hm(f.min)}</span><i>{f.stops.map((s, k) => <u key={k} />)}</i><span>{Stop(f.stops.length)}{f.stops.length ? ` in ${f.stops.map(s => s.at).join(", ")}` : ""}</span></div><div><b>{time(z.arr)}{d > 0 && <sup>+{d}</sup>}</b><span>{z.to}</span></div></div>
    <div className="pr"><Money v={f.price} m={m} /></div>
    <div className="go"><button type="button" className="btn blue small" onClick={() => book(f)}>Book this flight</button><div><a className="link" href={chat(f)} target="_blank" rel="noopener">WhatsApp</a><button type="button" className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide details" : "Details"}</button></div></div></div>
    {open && <Legs f={f} />}
  </li>;
}

export const MoneyPick = ({ money, setMoney, has }) => <label className="pickl">Prices in<select value={money} onChange={e => setMoney(e.target.value)}><optgroup label="Often used">{MONEY.filter(has).map(c => <option key={c} value={c}>{c}, {cur(c).name}</option>)}</optgroup><optgroup label="All currencies">{CUR.filter(c => has(c.code) && !MONEY.includes(c.code)).map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}</optgroup></select></label>;

/* the flight part of the search window (Booking.jsx) */
export default function Flights({ want, plan, data, money, setMoney }) {
  const { contact } = useSite();
  const [q, setQ] = useState({ from: { code: "DAC", city: "Dhaka", name: "Hazrat Shahjalal International", country: "Bangladesh" }, to: null, out: "", back: "", round: false, adults: 1, children: 0, infants: 0, cabin: 1 });
  const [st, setSt] = useState({ s: "idle" }), [bad, setBad] = useState(false), [sort, setSort] = useState("best"), [direct, setDirect] = useState(false), [line, setLine] = useState(""), [min, setMin] = useState(""), res = useRef(null), run = useRef(0), [pick, setPick] = useState(null), at = useRef(0);
  const put = p => { setQ(x => ({ ...x, ...p })); setBad(false); };
  useEffect(() => { setMin(iso(0)); put({ out: iso(21), back: iso(28) }); }, []);
  useEffect(() => { if (want) setPick(null); if (want) load().then(() => { const a = byCode(want.code); if (a) put({ to: a }); }); }, [want]);
  const text = (x, extra) => `${x.round ? "Round trip" : "One way"}: ${x.from.city} (${x.from.code}) to ${x.to.city} (${x.to.code})\nLeaving ${date(x.out)} ${x.out.slice(0, 4)}${x.round ? `, returning ${date(x.back)} ${x.back.slice(0, 4)}` : ""}\n${people(x)}, ${CABIN[x.cabin].toLowerCase()}${extra ? "\n" + extra : ""}`;
  const send = (x, extra) => plan(`Flight ${x.from.code} to ${x.to.code}`, text(x, extra));
  async function go(e) {
    e.preventDefault(); if (!q.from || !q.to || q.from.code === q.to.code || !q.out || (q.round && (!q.back || q.back < q.out))) return setBad(true);
    const n = ++run.current, at = { ...q }; setSt({ s: "busy", q: at }); setDirect(false); setLine(""); setSort("best"); const show = () => setTimeout(() => res.current?.scrollIntoView({ block: "start" }), 60); show();
    try {
      const r = await fetch("/api/flights", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ from: q.from.code, to: q.to.code, out: q.out, back: q.round ? q.back : "", adults: q.adults, children: q.children, infants: q.infants, cabin: q.cabin }) }), j = await r.json();
      if (n === run.current) { setSt(j.ok ? { s: "ok", q: at, ...j } : { s: "no", why: j.why, q: at }); show(); }
    } catch { if (n === run.current) setSt({ s: "no", why: "down", q: at }); }
  }
  const m = { cur: money, rates: data?.rates || st.bdt ? { ...data?.rates, ...(st.bdt && { BDT: st.bdt }) } : null }, has = c => c === "USD" || m.rates?.[c];
  const x = st.q, live = st.mode === "live", len = f => live ? f.stops.length : f.stops;
  let list = st.s === "ok" ? st.list.filter(f => (!direct || !len(f)) && (!line || !live || f.legs.some(l => l.airline === line))) : []; if (sort === "price" || !live) list = [...list].sort((a, b) => a.price - b.price); else if (sort === "time") list = [...list].sort((a, b) => a.min - b.min);
  const lines = live ? [...new Set(st.list.flatMap(f => f.legs.map(l => l.airline)))].sort() : [], low = live ? Math.min(...st.list.map(f => f.price)) : 0, quick = live ? Math.min(...st.list.map(f => f.min)) : 0;
  const tag = f => [f.price === low && "Lowest price", f.min === quick && "Fastest"].filter(Boolean).join(", ");
  const about = f => (live ? `${f.legs.map(l => `${l.no} ${l.from} ${time(l.dep)} to ${l.to} ${time(l.arr)}`).join("; ")}\nGuide price seen: ${cost(f.price, m)}` : `${f.code} ${f.no || ""} on ${date(f.out)}\nGuide price seen: ${cost(f.price, m)}`), chat = f => wa(contact, "Assalamu Alaikum, please confirm this fare.\n" + text(x, about(f)));
  const same = bad && q.from && q.to && q.from.code === q.to.code;
  const book = f => { at.current = res.current.closest(".win-b").scrollTop; setPick(live ? f : { ...f, legs: [{ from: f.from, to: f.to, dep: f.out, airline: names[f.code] || f.code, no: `${f.code} ${f.no || ""}`.trim() }] }); }, back = () => { setPick(null); setTimeout(() => { res.current.closest(".win-b").scrollTop = at.current; }, 0); };
  return <>{pick && <Book x={x} f={pick} m={m} live={live} trip={text(x)} back={back} />}<div hidden={!!pick}>
    <form className="fly" onSubmit={go} noValidate>
      <div className="seg trip" role="group" aria-label="Trip type"><button type="button" aria-pressed={!q.round} onClick={() => put({ round: false })}>One way</button><button type="button" aria-pressed={q.round} onClick={() => put({ round: true, back: q.back < q.out ? q.out : q.back })}>Round trip</button></div>
      <div className="row"><Airport label="From" value={q.from} set={a => put({ from: a })} bad={bad && !q.from} />
        <button type="button" className="swap" aria-label="Swap from and to" onClick={() => put({ from: q.to, to: q.from })}><svg width="1.25rem" height="1.25rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" /></svg></button>
        <Airport label="To" value={q.to} set={a => put({ to: a })} bad={bad && (!q.to || same)} /></div>
      <div className="row b"><div className="field"><label htmlFor="fo">Leaving</label><input id="fo" type="date" min={min} value={q.out} onChange={e => put({ out: e.target.value, ...(q.back < e.target.value ? { back: e.target.value } : {}) })} /><span className="sub">{q.out ? date(q.out) : "\u00a0"}</span></div>
        {q.round && <div className="field"><label htmlFor="fb">Returning</label><input id="fb" type="date" min={q.out || min} value={q.back} onChange={e => put({ back: e.target.value })} /><span className="sub">{q.back ? date(q.back) : "\u00a0"}</span></div>}
        <People q={q} put={put} /><button className="btn gold find" disabled={st.s === "busy"}>{st.s === "busy" ? "Searching…" : "Search flights"}</button></div>
      <p className="note fail" role="alert">{bad && (same ? "From and To are the same airport. Change one of them." : !q.to ? "Choose where you are flying to." : !q.from ? "Choose where you are flying from." : "Check the dates. The return must be on or after the day you leave.")}</p>
    </form>
    <div className="res" ref={res} aria-live="polite">
      {st.s === "busy" && <div className="load"><p>Looking for flights from {x.from.city} to {x.to.city}. This can take up to 30 seconds.</p><i /></div>}
      {st.s === "no" && <div className="ask"><h3>{x.from.city} to {x.to.city}: let us check this for you</h3><p>{st.why === "limit" ? "You have searched many times in a short while, so online results are paused for you." : "Online fares are not available right now."} Send us these dates and we will reply with flights and prices.</p><button type="button" className="btn blue" onClick={() => send(x)}>Send this request</button></div>}
      {st.s === "ok" && !st.list.length && <div className="ask"><h3>No flights found on these dates</h3><p>Try a day earlier or later, or a bigger airport nearby. We can also check for you.</p><button type="button" className="btn blue" onClick={() => send(x)}>Ask us to check</button></div>}
      {st.s === "ok" && !!st.list.length && <><div className="res-h"><h3>{x.from.city} to {x.to.city}<small>{date(x.out)}{x.round ? ` to ${date(x.back)}` : ""}, {people(x)}</small></h3>
        <div className="sort">{live && <div className="seg" role="group" aria-label="Sort">{[["best", "Best"], ["price", "Cheapest"], ["time", "Fastest"]].map(([k, t]) => <button type="button" key={k} aria-pressed={sort === k} onClick={() => setSort(k)}>{t}</button>)}</div>}<MoneyPick money={money} setMoney={setMoney} has={has} />{lines.length > 1 && <label className="pickl">Airline<select value={line} onChange={e => setLine(e.target.value)}><option value="">All airlines</option>{lines.map(l => <option key={l}>{l}</option>)}</select></label>}<label className="chk"><input type="checkbox" checked={direct} onChange={e => setDirect(e.target.checked)} />Direct only</label></div></div>
        <ul className="fares">{list.map((f, k) => live ? <Fare key={x.out + sort + k + f.price} f={f} m={m} book={book} chat={chat} tag={tag(f)} /> : <li className="fare" key={k}><div className="fare-m rec"><div className="al"><Lines legs={[{ airline: names[f.code] || f.code, no: `${f.code} ${f.no || 0}` }]} /><span>{f.code} {f.no}, {f.from} to {f.to}</span></div><div className="al"><b>{date(f.out)}{f.back ? ` to ${date(f.back)}` : ""}</b><span>{Stop(f.stops)}{f.min ? `, ${hm(f.min)}` : ""}</span></div><div className="pr"><Money v={f.price} m={m} /></div><div className="go"><button type="button" className="btn blue small" onClick={() => book(f)}>Book this flight</button></div></div></li>)}</ul>
        {!list.length && <p className="tip">No flights match these filters. Untick “Direct only” or choose “All airlines” to see the rest.</p>}
        <p className="tip">{live ? `Guide prices${x.round ? " for the whole round trip" : ""}, for everyone in your search.${x.round ? " Times shown are for the outbound flight; we confirm the return with you." : ""}` : "Lowest prices found by other travellers in the last few days, for one adult in economy. They may have changed."} The final fare is confirmed when we book.{m.rates && money !== "USD" ? <> Prices in {cur(money).name} are converted from US dollars at today’s rate, <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">rates by Exchange Rate API</a>.</> : ""} Airline names and logos belong to the airlines.</p></>}
    </div></div></>;
}

