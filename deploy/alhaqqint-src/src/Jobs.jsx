// The Visa part of the window: the open jobs posted on www.aho.bd by AL-HAQQ OVERSEAS (read by deploy/alhaqqint-form/jobs.mjs).
import { useEffect, useState } from "react"; import { useSite, wa } from "./site.js"; import { exact } from "./money.js"; import { many } from "./Flights.jsx";
const day = s => new Date(s + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), n = v => v.toLocaleString("en-US");
const pay = j => j.min ? `${j.cur} ${n(j.min)}${j.max > j.min ? ` to ${n(j.max)}` : ""}` : "Ask us", TAG = { urgent: "Urgent", new: "New", upcoming: "Upcoming" }, link = j => "https://www.aho.bd/job/" + j.id;
const Lines = ({ t }) => { const L = t.split("\n").map(x => x.trim()).filter(Boolean); return <ul lang={/[\u0980-\u09ff]/.test(t) ? "bn" : undefined}>{L.map((x, i) => <li key={i}>{x.replace(/^[*•-]\s*/, "")}</li>)}</ul>; };
function Job({ j }) {
  const { contact } = useSite(), [open, setOpen] = useState(false), msg = `Assalamu Alaikum, I am interested in this job: ${j.title}, ${j.city ? j.city + ", " : ""}${j.country}.\n${link(j)}`;
  return <li className="fare job"><div className="shot">{j.pic && <img src={"/api/jobs/pic/" + j.pic} alt="" loading="lazy" onError={e => { e.currentTarget.style.display = "none"; }} />}</div>
    <div className="stay-t">{j.tag && <em className={"tag " + j.tag}>{TAG[j.tag]}</em>}<h4>{j.title}</h4><p>{[j.city, j.country].filter(Boolean).join(", ")}</p><p>{[many(j.seats, "place", "places"), j.years && `${many(j.years, "year", "years")} contract`, j.exp ? `${j.exp} years’ experience or more` : "no experience needed", j.age && `age ${j.age}`].filter(Boolean).join(", ")}</p>{!!j.has.length && <p className="am">Included: {j.has.join(", ").toLowerCase()}</p>}{j.until && <p>Apply by {day(j.until)}</p>}</div>
    <div className="pr"><b>{pay(j)}</b><span>{j.min ? j.hour ? "an hour" : "a month" : ""}</span>{j.bdt > 0 && <span>about {exact(Math.round(j.bdt), "BDT")}</span>}</div>
    <div className="go"><a className="btn blue small" href={link(j)} target="_blank" rel="noopener">Apply on aho.bd</a><div><a className="link" href={wa(contact, msg)} target="_blank" rel="noopener">WhatsApp</a>{(j.about || j.need) && <button type="button" className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide" : "Details"}</button>}</div></div>
    {open && <div className="job-d">{j.about && <div><h5>The job</h5><Lines t={j.about} /></div>}{j.need && <div><h5>What you need</h5><Lines t={j.need} /></div>}</div>}
  </li>;
}
export default function Jobs({ shown, plan }) {
  const [st, setSt] = useState(null), [land, setLand] = useState(""), [cat, setCat] = useState(""), load = () => { setSt(null); fetch("/api/jobs").then(r => r.json()).then(j => setSt(j.ok ? j.list : false)).catch(() => setSt(false)); };
  useEffect(() => { if (shown && !st) load(); }, [shown]);
  const all = st || [], of = k => [...new Set(all.map(j => j[k]).filter(Boolean))].sort(), lands = of("country"), cats = of("cat"), list = all.filter(j => (!land || j.country === land) && (!cat || j.cat === cat)), seats = all.reduce((a, j) => a + j.seats, 0);
  const pick = (t, v, set, L) => L.length > 1 && <label className="pickl">{t}<select value={v} onChange={e => set(e.target.value)}><option value="">All</option>{L.map(x => <option key={x}>{x}</option>)}</select></label>;
  return <div className="res">
    {st === null && <div className="load"><p>Loading open jobs…</p><i /></div>}
    {st === false && <div className="ask"><h3>The job list did not load</h3><p>Try again, or see the jobs on the agency’s own site.</p><button type="button" className="btn blue" onClick={load}>Try again</button> <a className="link" href="https://www.aho.bd/#jobs" target="_blank" rel="noopener">Open aho.bd</a></div>}
    {st && <><div className="res-h first"><h3>Jobs abroad with a work visa<small>{all.length ? `${many(all.length, "job", "jobs")}, ${many(seats, "place", "places")}. ` : ""}Posted by AL-HAQQ OVERSEAS, Government licensed recruiting agency, RL 2584.</small></h3><div className="sort">{pick("Country", land, setLand, lands)}{pick("Trade", cat, setCat, cats)}</div></div>
      {all.length ? <ul className="fares">{list.map(j => <Job key={j.id} j={j} />)}</ul> : <p className="tip">No jobs are open today. New ones appear here as soon as they are posted.</p>}{!!all.length && !list.length && <p className="tip">No job matches both choices. Choose “All” in one of them.</p>}</>}
    <div className="ask visit"><h3>Going for a visit or Umrah instead?</h3><p>We check your papers, fill in the form and book the appointment. The embassy decides.</p><button type="button" className="btn blue" onClick={() => plan("Visit visa", "")}>Ask about a visa</button></div>
  </div>;
}
