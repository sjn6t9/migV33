// Booking one flight: the travellers as in their passports, copies of the papers, and how to reach them. The agency confirms the fare; nothing is paid here.
import { useEffect, useRef, useState } from "react"; import { useSite, wa } from "./site.js"; import { KIND, TITLES, abroad, checkTrip, halfYear, seats } from "./trip.js"; import { useMe } from "./Account.jsx"; import { Lines, Legs, Money, cost, date, iso, lands } from "./Flights.jsx";
const Box = ({ label, hint, wrong, id, children, ...p }) => <div className={"field" + (wrong ? " bad" : "")}><label htmlFor={id}>{label}{hint && <small> {hint}</small>}</label>{children ? children({ id, "aria-invalid": !!wrong || undefined, "aria-describedby": wrong ? id + "e" : undefined }) : <input id={id} aria-invalid={!!wrong || undefined} aria-describedby={wrong ? id + "e" : undefined} {...p} />}{wrong && <span className="err" id={id + "e"}>{wrong}</span>}</div>;

/* travellers kept in this browser only, when the visitor asks for it; copies of papers are never kept */
const KEEP = ["title", "given", "last", "dob", "nation", "pass", "exp", "ffAir", "ffNo"], saved = () => { try { const l = JSON.parse(localStorage.getItem("travellers")); return Array.isArray(l) ? l.filter(p => p && typeof p.last === "string") : []; } catch { return []; } };
const store = l => { try { l.length ? localStorage.setItem("travellers", JSON.stringify(l.slice(0, 20))) : localStorage.removeItem("travellers"); } catch { /* private mode */ } };
const name = p => [p.given, p.last].filter(Boolean).join(" ");

/* a photo is made a clear JPEG of a sensible size first; a PDF goes as it is */
const asUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function ready(f) {
  if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) { if (f.size > 2.5 * 1048576) throw "This PDF is over 2.5 MB. Add a photo of the page instead."; return asUrl(f); }
  let b; try { b = await createImageBitmap(f, { imageOrientation: "from-image" }); } catch { throw "This file cannot be read. Use a JPG, PNG, WebP or PDF."; }
  for (const [side, q] of [[2200, .85], [1800, .75], [1500, .65]]) { const k = Math.min(1, side / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); const u = c.toDataURL("image/jpeg", q); if (u.length < 3.2e6) return u; }
  throw "This photo is too large. Take a new one of the page.";
}
function Copy({ id, label, hint, value, fname, set, wrong }) {
  const [st, setSt] = useState(""), input = useRef(null), busy = st === "busy";
  const take = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; setSt("busy");
    try { const r = await fetch("/api/book/file", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: await ready(f) }) }), j = await r.json().catch(() => ({})); if (!j.ok) throw j.why === "limit" ? "Too many files in the last hour. Send the copy on WhatsApp." : j.why === "file" ? "This file cannot be read. Use a JPG, PNG, WebP or PDF." : 0; set(j.id, f.name); setSt(""); }
    catch (x) { setSt(typeof x === "string" ? x : "The file was not added. Check your connection and try again."); } };
  const bad = (st && !busy && st) || wrong;
  return <div className={"field copy" + (bad ? " bad" : "")}><span className="lab" id={id + "l"}>{label}{hint && <small> {hint}</small>}</span>
    <input ref={input} type="file" hidden accept="image/*,application/pdf" onChange={take} />
    <button type="button" id={id} className={"box" + (value ? " has" : "")} aria-labelledby={`${id}l ${id}v`} aria-invalid={!!bad || undefined} aria-describedby={id + "e"} disabled={busy} onClick={() => input.current.click()}><span id={id + "v"}>{busy ? "Adding…" : value ? fname : "Choose a file"}</span></button>
    {value && !busy ? <span className="sub">Added. <button type="button" className="link" onClick={() => set("", "")}>Remove</button></span> : !bad && <span className="sub">JPG, PNG, WebP or PDF, up to 2.5 MB</span>}<span className="err" id={id + "e"} role="status">{bad}</span></div>;
}

const Nation = ({ list, ...p }) => <select {...p}>{!list.length && <option value={p.value}>{p.value === "BD" ? "Bangladesh" : p.value}</option>}{list.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>;
const empty = kind => ({ title: kind === "adult" ? "Mr" : "", given: "", last: "", dob: "", nation: "BD", pass: "", exp: "", passDoc: "", passName: "", visaDoc: "", visaName: "", ffAir: "", ffNo: "" });
export default function Book({ x, f, m, live, trip, back }) { // x: the search, f: the flight, trip: "One way: Dhaka (DAC) to ..."
  const { contact } = useSite(), who = seats(x), [people, setPeople] = useState(() => who.map(empty)), [c, setC] = useState({ email: "", phone: "", note: "" }), [wrong, setWrong] = useState({}), [st, setSt] = useState(""), [ref, setRef] = useState(""), top = useRef(null), form = useRef(null), trap = useRef(null);
  const [shut, setShut] = useState({}), { user, open: account } = useMe(), [mine, setMine] = useState(saved), [keep, setKeep] = useState(false);
  const q = { from: x.from.code, to: x.to.code, out: x.out, back: x.round ? x.back : "", adults: x.adults, children: x.children, infants: x.infants, cabin: x.cabin }, n = who.length, far = abroad(q), end = q.back || q.out;
  useEffect(() => { top.current.focus({ preventScroll: true }); top.current.closest(".win-b").scrollTop = 0; }, [ref]);
  useEffect(() => { if (user) setC(o => ({ ...o, phone: o.phone || user.phone, email: o.email || user.email })); }, [user]);
  const clear = l => setWrong(w => { const o = { ...w }; for (const k of l) delete o[k]; return o; }), put = (i, p) => { setPeople(l => l.map((y, k) => k === i ? { ...y, ...p } : y)); clear(Object.keys(p).map(k => k + i)); }, set = p => { setC(o => ({ ...o, ...p })); clear(Object.keys(p)); };
  const show = w => { setWrong(w); setShut({}); setSt("fields"); setTimeout(() => form.current?.querySelector("[aria-invalid=true]")?.focus(), 60); };
  const use = (i, k) => { const p = mine[k]; if (p) put(i, { ...Object.fromEntries(KEEP.map(y => [y, String(p[y] ?? "")])), title: TITLES[who[i]].includes(p.title) ? p.title : "" }); };
  async function send(e) {
    e.preventDefault(); if (st === "busy") return; const r = checkTrip({ people, ...c }, q, iso(0)); if (Object.keys(r.wrong).length) return show(r.wrong); setSt("busy");
    try {
      const a = await fetch("/api/book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q, id: f.id, fare: { price: f.price, min: f.min, legs: f.legs, each: !live }, people: people.map(({ passName, visaName, ...p }) => p), ...c, website: trap.current.value }) }), j = await a.json();
      if (j.ok) { if (keep) { const now = people.map(p => Object.fromEntries(KEEP.map(k => [k, p[k]]))), same = (a, b) => name(a).toLowerCase() === name(b).toLowerCase() && a.dob === b.dob; store([...now, ...saved().filter(o => !now.some(p => same(o, p)))]); } setRef(j.ref); setSt("ok"); } else if (j.why === "fields") show(j.wrong); else setSt(j.why === "limit" ? "limit" : "fail");
    } catch { setSt("fail"); }
  }
  const legs = f.legs.map(l => `${l.airline} ${l.no}, ${l.from} to ${l.to}`).join("\n"), chat = wa(contact, `Assalamu Alaikum, ${ref ? `my booking number is ${ref}.` : "I want to book this flight."}\n${trip}\n${legs}\nPrice seen: ${cost(f.price, m)}`);
  const flight = <aside className="bk-f"><h4>{x.from.city} to {x.to.city}</h4><p>{date(x.out)}{x.round ? ` to ${date(x.back)}` : ""}</p><Lines legs={f.legs} />{live ? <Legs f={f} /> : null}{x.round && <p>We choose the return flight with you.</p>}<div className="pr"><Money v={f.price} m={m} /><small>{live ? `Guide price for ${n === 1 ? "1 traveller" : `all ${n} travellers`}` : "Guide price for one adult"}</small></div></aside>;
  if (ref) return <div className="bk"><div className="bk-m done"><h3 tabIndex="-1" ref={top}>Booking request sent</h3><p>Your booking number is</p><strong>{ref}</strong><p>We check the fare and seats, then call or message you on {c.phone}. No seat is held and nothing is paid until you agree to the final price.</p><p>When the ticket is confirmed, we email it to {c.email}{user ? " and show it in your account" : ""}.</p><div className="acts"><a className="btn blue" href={chat} target="_blank" rel="noopener">Send the number on WhatsApp</a><button type="button" className="btn pale" onClick={back}>Back to flights</button></div></div>{flight}</div>;
  return <div className="bk"><form className="bk-m" ref={form} onSubmit={send} noValidate>
    <button type="button" className="link" onClick={back}>Back to flights</button><h3 tabIndex="-1" ref={top}>Book this flight</h3><p>Write everything exactly as in the passport. We confirm the fare with you before anything is paid.</p>{!user && <p className="hint"><button type="button" className="link" onClick={() => account()}>Log in or sign up</button> to follow this booking and find your ticket later. You can also book without an account.</p>}
    {who.map((k, i) => { const p = people[i], w = y => wrong[y + i], on = y => e => put(i, { [y]: e.target.value }), open = !shut[i]; return <fieldset key={i} className="pax"><legend className="pax-h"><button type="button" aria-expanded={open} aria-controls={"px" + i} onClick={() => setShut(o => ({ ...o, [i]: open }))}><span>Traveller {i + 1}<small>{KIND[k]}{!open && name(p) ? `, ${name(p)}` : ""}</small></span><i className={"plus" + (open ? " less" : "")} aria-hidden="true" /></button></legend>
      <div id={"px" + i} hidden={!open}>
        {!!mine.length && <div className="old"><Box id={"bv" + i} label="Use a saved traveller">{a => <select {...a} value="" onChange={e => use(i, e.target.value)}><option value="">Choose a name</option>{mine.map((o, y) => <option key={y} value={y}>{name(o)}</option>)}</select>}</Box><button type="button" className="link" onClick={() => { store([]); setMine([]); }}>Forget saved travellers</button></div>}
        <div className="g4"><Box id={"bt" + i} label="Title" wrong={w("title")}>{a => <select {...a} value={p.title} onChange={on("title")}>{!p.title && <option value="">Choose</option>}{TITLES[k].map(t => <option key={t}>{t}</option>)}</select>}</Box>
          <Box id={"bg" + i} label="Given name" value={p.given} maxLength={60} autoComplete={i ? "off" : "given-name"} spellCheck="false" wrong={w("given")} onChange={on("given")} />
          <Box id={"bl" + i} label="Surname" value={p.last} maxLength={60} autoComplete={i ? "off" : "family-name"} spellCheck="false" wrong={w("last")} onChange={on("last")} />
          <Box id={"bd" + i} label="Date of birth" type="date" min="1900-01-01" max={iso(0)} value={p.dob} autoComplete={i ? "off" : "bday"} wrong={w("dob")} onChange={on("dob")} /></div>
        <p className="sub">Only one name in the passport? Write it under Surname and leave Given name empty.</p>
        {far && <><div className="g3"><Box id={"bn" + i} label="Nationality" wrong={w("nation")}>{a => <Nation {...a} list={lands()} value={p.nation} onChange={on("nation")} />}</Box>
          <Box id={"bp" + i} label="Passport number" value={p.pass} maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck="false" wrong={w("pass")} onChange={on("pass")} />
          <Box id={"bx" + i} label="Passport expiry date" type="date" min={iso(0)} value={p.exp} autoComplete="off" wrong={w("exp")} onChange={on("exp")} /></div>
          {p.exp > end && p.exp < halfYear(end) && <p className="heed">This passport has less than 6 months left after the trip. Many countries refuse entry then, so renew it or ask us first.</p>}
          <div className="g2"><Copy id={"bc" + i} label="Passport copy" value={p.passDoc} fname={p.passName} wrong={w("passDoc")} set={(d, t) => put(i, { passDoc: d, passName: t })} /><Copy id={"bz" + i} label="Visa copy" hint="optional" value={p.visaDoc} fname={p.visaName} wrong={w("visaDoc")} set={(d, t) => put(i, { visaDoc: d, visaName: t })} /></div></>}
        <div className="g2"><Box id={"ba" + i} label="Frequent flyer airline" hint="optional" value={p.ffAir} maxLength={60} autoComplete="off" onChange={on("ffAir")} /><Box id={"bf" + i} label="Frequent flyer number" hint="optional" value={p.ffNo} maxLength={30} autoComplete="off" onChange={on("ffNo")} /></div>
      </div></fieldset>; })}
    <fieldset className="pax"><legend>Contact</legend><div className="g2"><Box id="bp" label="Phone or WhatsApp" type="tel" maxLength={40} autoComplete="tel" value={c.phone} wrong={wrong.phone} onChange={e => set({ phone: e.target.value })} /><Box id="be" label="Email" type="email" maxLength={150} autoComplete="email" value={c.email} wrong={wrong.email} onChange={e => set({ email: e.target.value })} />
      <label className="full" htmlFor="bn">Anything else <small>optional</small><textarea id="bn" rows="3" maxLength="1000" value={c.note} onChange={e => set({ note: e.target.value })} /></label></div>
      <label className="chk"><input type="checkbox" checked={keep} onChange={e => setKeep(e.target.checked)} />Save these travellers for next time</label><p className="sub wrap-t">Saved only in this browser, without the copies. Leave it off on a shared computer.</p></fieldset>
    <input ref={trap} name="website" className="trap" tabIndex="-1" autoComplete="off" aria-hidden="true" />
    <button className="btn gold" disabled={st === "busy"}>{st === "busy" ? "Sending…" : "Send booking request"}</button>
    <p className="note fail" role="alert">{st === "fields" && !!Object.keys(wrong).length && "Correct the marked boxes, then send again."}{(st === "fail" || st === "limit") && <>{st === "limit" ? "Too many requests from this connection in the last hour." : "Your booking request was not sent."} <a href={chat} target="_blank" rel="noopener">Send it on WhatsApp</a> or call {contact.phone}.</>}</p>
    {far && <p className="tip">Passport details are used only to issue your ticket. Copies are stored encrypted, and everything from the passport is deleted 30 days after the trip.</p>}
  </form>{flight}</div>;
}
