// The hotel part of the search window. It uses the flight search's money, dates and city list.
import { useEffect, useId, useRef, useState } from "react"; import { useSite, wa } from "./site.js"; import { fare } from "./money.js"; import { MoneyPick, cities, cost, date, iso, load, many, plain } from "./Flights.jsx";
const TOP = [["Makkah", "Saudi Arabia"], ["Madinah", "Saudi Arabia"], ["Dubai", "United Arab Emirates"], ["Cox's Bazar", "Bangladesh"], ["Dhaka", "Bangladesh"], ["Kuala Lumpur", "Malaysia"], ["Bangkok", "Thailand"], ["Singapore", "Singapore"], ["Istanbul", "Turkey"], ["Kolkata", "India"], ["Malé", "Maldives"], ["London", "United Kingdom"]].map(([city, country]) => ({ city, country }));
function match(t, ready) {
  const q = plain(t.trim()); if (!q) return TOP; const all = [...TOP, ...(ready ? cities().filter(a => !TOP.some(x => x.city === a.city && x.country === a.country)) : [])];
  return all.map((a, i) => { const c = plain(a.city), n = c.startsWith(q) ? 0 : c.includes(" " + q) ? 1 : plain(a.country).startsWith(q) ? 2 : -1; return [n * 1e5 + i, a]; }).filter(x => x[0] >= 0).sort((x, y) => x[0] - y[0]).slice(0, 12).map(x => x[1]);
}
const full = a => a.city === a.country ? a.city : `${a.city}, ${a.country}`;
function Place({ value, set, bad }) { // a city from the list, or any words: an area, a landmark, a hotel's name
  const id = useId(), [open, setOpen] = useState(false), [i, setI] = useState(-1), [typed, setTyped] = useState(false), [ready, setReady] = useState(false), list = open ? match(typed ? value : "", ready) : [];
  const show = e => { e.target.select(); setTyped(false); setI(-1); setOpen(true); load().then(() => setReady(true)); }, pick = a => { set(full(a)); setOpen(false); };
  const key = e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); setI(x => Math.max(-1, Math.min(list.length - 1, x + (e.key === "ArrowDown" ? 1 : -1)))); } else if (e.key === "Enter" && open && list[i]) { e.preventDefault(); pick(list[i]); } else if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); } };
  return <div className={"field air" + (bad ? " bad" : "")}><label htmlFor={id}>City, area or hotel name</label>
    <input id={id} role="combobox" aria-expanded={open && !!list.length} aria-controls={id + "l"} aria-autocomplete="list" aria-activedescendant={list[i] ? id + i : undefined} aria-invalid={bad || undefined} autoComplete="off" spellCheck="false" maxLength="80" placeholder="Makkah, Dubai Marina, Hilton…" value={value} onFocus={show} onClick={e => !open && show(e)} onChange={e => { set(e.target.value); setTyped(true); setOpen(true); setI(-1); }} onKeyDown={key} onBlur={() => setOpen(false)} />
    {open && !!list.length && <ul className="drop" id={id + "l"} role="listbox" aria-label="Places">{list.map((a, k) => <li key={full(a)} id={id + k} role="option" aria-selected={k === i} onPointerDown={e => e.preventDefault()} onClick={e => { pick(a); e.currentTarget.closest(".field").querySelector("input").blur(); }}><span><b>{a.city}</b>, {a.country}</span></li>)}</ul>}
  </div>;
}
const guests = q => [many(q.adults, "adult", "adults"), q.ages.length && many(q.ages.length, "child", "children")].filter(Boolean).join(", ");
function Guests({ q, put }) {
  const [open, setOpen] = useState(false), box = useRef(null), n = q.ages.length;
  useEffect(() => { if (!open) return; const f = e => { if (e.key === "Escape") e.preventDefault(); if (e.key === "Escape" || (e.type === "pointerdown" && !box.current.contains(e.target))) setOpen(false); }; addEventListener("pointerdown", f); addEventListener("keydown", f); return () => { removeEventListener("pointerdown", f); removeEventListener("keydown", f); }; }, [open]);
  const row = (t, s, v, min, max, to) => <div className="step"><span>{t}<small>{s}</small></span><button type="button" aria-label={`Fewer ${t.toLowerCase()}`} disabled={v <= min} onClick={() => to(-1)}>−</button><output>{v}</output><button type="button" aria-label={`More ${t.toLowerCase()}`} disabled={v >= max} onClick={() => to(1)}>+</button></div>;
  return <div className="field ppl" ref={box}><span className="lab" id="gl">Guests, one room</span><button type="button" className="box" aria-expanded={open} aria-labelledby="gl gv" onClick={() => setOpen(!open)}><span id="gv">{guests(q)}</span></button>
    {open && <div className="drop pop">{row("Adults", "18 and over", q.adults, 1, 6, d => put({ adults: q.adults + d }))}{row("Children", "1 to 17", n, 0, 4, d => put({ ages: d > 0 ? [...q.ages, 8] : q.ages.slice(0, -1) }))}
      {!!n && <div className="ages">{q.ages.map((a, k) => <label key={k}>Child {k + 1} age<select value={a} onChange={e => put({ ages: q.ages.map((x, j) => j === k ? +e.target.value : x) })}>{Array.from({ length: 17 }, (_, y) => <option key={y} value={y + 1}>{y + 1}</option>)}</select></label>)}</div>}
      <button type="button" className="btn blue small" onClick={() => setOpen(false)}>Done</button></div>}
  </div>;
}
export default function Hotels({ want, plan, data, money, setMoney }) {
  const { contact } = useSite(), [q, setQ] = useState({ place: "", in: "", out: "", adults: 2, ages: [] }), [min, setMin] = useState(""), [bad, setBad] = useState(false), [st, setSt] = useState({ s: "idle" }), [sort, setSort] = useState("best"), [stars, setStars] = useState(0), res = useRef(null), run = useRef(0);
  const put = p => { setQ(x => ({ ...x, ...p })); setBad(false); }, next = (d, n) => { const t = new Date(d + "T12:00:00"); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };
  useEffect(() => { setMin(iso(0)); put({ in: iso(21), out: iso(24) }); }, []); useEffect(() => { if (want) put({ place: want.place }); }, [want]);
  const nights = q.in && q.out ? Math.round((Date.parse(q.out) - Date.parse(q.in)) / 864e5) : 0, okPlace = q.place.trim().length > 1, okDays = nights >= 1 && nights <= 30;
  const text = (x, extra) => `Hotel in ${x.place}\n${date(x.in)} to ${date(x.out)} ${x.out.slice(0, 4)}, ${many(x.nights, "night", "nights")}\n${guests(x)}${extra ? "\n" + extra : ""}`, send = (x, extra) => plan(`Hotel, ${x.place}`, text(x, extra));
  async function go(e) {
    e.preventDefault(); if (!okPlace || !okDays) return setBad(true); const n = ++run.current, at = { ...q, place: q.place.trim(), nights }; setSt({ s: "busy", q: at }); setSort("best"); setStars(0); const show = () => setTimeout(() => res.current?.scrollIntoView({ block: "start" }), 60); show();
    try { const r = await fetch("/api/hotels", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ place: at.place, in: q.in, out: q.out, adults: q.adults, ages: q.ages }) }), j = await r.json(); if (n === run.current) { setSt(j.ok ? { s: "ok", q: at, ...j } : { s: "no", why: j.why, q: at }); show(); } }
    catch { if (n === run.current) setSt({ s: "no", q: at }); }
  }
  const x = st.q, m = { cur: money, rates: data?.rates || st.bdt ? { ...data?.rates, ...(st.bdt && { BDT: st.bdt }) } : null }, has = c => c === "USD" || m.rates?.[c], show = v => fare(v, m.cur, m.rates) || fare(v, "USD");
  let list = st.s === "ok" ? st.list.filter(h => h.stars >= stars) : []; if (sort === "price") list = [...list].sort((a, b) => a.total - b.total); if (sort === "rate") list = [...list].sort((a, b) => b.rate - a.rate || b.votes - a.votes);
  const about = h => `${h.name}${h.stars ? `, ${h.stars} star` : ""}\nGuide price seen for ${many(x.nights, "night", "nights")}: ${cost(h.total, m)}`, chat = h => wa(contact, "Assalamu Alaikum, please confirm this hotel.\n" + text(x, about(h)));
  return <>
    <form className="fly" onSubmit={go} noValidate>
      <Place value={q.place} set={v => put({ place: v })} bad={bad && !okPlace} />
      <div className="row b"><div className="field"><label htmlFor="hi">Check in</label><input id="hi" type="date" min={min} value={q.in} onChange={e => e.target.value && put({ in: e.target.value, ...(q.out <= e.target.value ? { out: next(e.target.value, 1) } : {}) })} /><span className="sub">{q.in ? date(q.in) : "\u00a0"}</span></div>
        <div className="field"><label htmlFor="ho">Check out</label><input id="ho" type="date" min={q.in ? next(q.in, 1) : min} value={q.out} onChange={e => put({ out: e.target.value })} /><span className="sub">{nights > 0 ? `${date(q.out)}, ${many(nights, "night", "nights")}` : "\u00a0"}</span></div>
        <Guests q={q} put={put} /><button className="btn gold find" disabled={st.s === "busy"}>{st.s === "busy" ? "Searching…" : "Search hotels"}</button></div>
      <p className="note fail" role="alert">{bad && (!okPlace ? "Write a city, an area or a hotel’s name." : nights > 30 ? "Choose 30 nights or fewer. For a longer stay, send us a message." : "Check out must be after check in.")}</p>
    </form>
    <div className="res" ref={res} aria-live="polite">
      {st.s === "busy" && <div className="load"><p>Looking for hotels in {x.place}. This can take up to 30 seconds.</p><i /></div>}
      {st.s === "no" && <div className="ask"><h3>{x.place}: let us check this for you</h3><p>{st.why === "limit" ? "You have searched many times in a short while, so online results are paused for you." : "Online hotel prices are not available right now."} Send us these dates and we will reply with hotels and prices.</p><button type="button" className="btn blue" onClick={() => send(x)}>Send this request</button></div>}
      {st.s === "ok" && !st.list.length && <div className="ask"><h3>No hotels found for these dates</h3><p>Try a bigger city nearby or other dates. We can also check for you.</p><button type="button" className="btn blue" onClick={() => send(x)}>Ask us to check</button></div>}
      {st.s === "ok" && !!st.list.length && <><div className="res-h"><h3>{x.place}<small>{date(x.in)} to {date(x.out)}, {many(x.nights, "night", "nights")}, {guests(x)}</small></h3>
        <div className="sort"><div className="seg" role="group" aria-label="Sort">{[["best", "Best"], ["price", "Cheapest"], ["rate", "Top rated"]].map(([k, t]) => <button type="button" key={k} aria-pressed={sort === k} onClick={() => setSort(k)}>{t}</button>)}</div><MoneyPick money={money} setMoney={setMoney} has={has} /><label className="pickl">Stars<select value={stars} onChange={e => setStars(+e.target.value)}><option value="0">Any</option>{[3, 4, 5].map(n => <option key={n} value={n}>{n === 5 ? "5 stars" : `${n} stars or more`}</option>)}</select></label></div></div>
        <ul className="fares">{list.map((h, k) => <li className="fare stay" key={h.name + k}><div className="shot">{h.pic && <img src={h.pic} alt="" loading="lazy" referrerPolicy="no-referrer" onError={e => { e.currentTarget.style.display = "none"; }} />}</div>
          <div className="stay-t"><h4>{h.name}</h4><p>{[h.stars ? `${h.stars} star hotel` : h.rent ? "Holiday rental" : "", h.rate ? `${h.rate.toFixed(1)} out of 5${h.votes ? ` from ${h.votes.toLocaleString("en-US")} reviews` : ""}` : ""].filter(Boolean).join(", ")}</p>{h.near.map(n => <p key={n}>{n}</p>)}{!!h.has.length && <p className="am">{h.has.join(", ")}</p>}{h.free && <p className="ok">Free cancellation offered</p>}</div>
          <div className="pr"><b>{show(h.total)}</b><span>for {many(st.nights, "night", "nights")}</span><span>{show(h.total / st.nights)} a night</span></div>
          <div className="go"><button type="button" className="btn blue small" onClick={() => send(x, about(h))}>Ask for this hotel</button><a className="link" href={chat(h)} target="_blank" rel="noopener">WhatsApp</a></div></li>)}</ul>
        {!list.length && <p className="tip">No hotel here has that many stars. Choose “Any” to see the rest.</p>}
        <p className="tip">Guide prices from Google Hotels for one room. The room, its price and the cancellation rules are confirmed when we book.</p></>}
    </div></>;
}
