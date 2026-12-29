import { useEffect, useMemo, useRef, useState } from "react"; import { LazyMotion, domAnimation, MotionConfig, m, useScroll, useSpring, useTransform } from "motion/react";
import Globe from "./Globe.jsx"; import Umrah from "./Umrah.jsx"; import { REG, cards, partOf, usePics } from "./Every.jsx"; import Board, { Faq } from "./Board.jsx"; import World from "./World.jsx"; import { SPOTS, WORLD } from "./world.js"; import Services from "./Services.jsx"; import Booking, { Launch, TABS } from "./Booking.jsx"; import Rates from "./Rates.jsx"; import Account, { Face, Me, useMe } from "./Account.jsx"; import { Mark } from "./Logo.jsx"; import { firstCur, keepCur, loadRates } from "./money.js"; import { DHAKA, L, SiteCtx, bnOf, isBn, km, lang, map, num, photo, setLang, setTheme, tel, theme, useSite, wa, where, pathOf } from "./site.js";

const Chat = () => <svg width="1.25rem" height="1.25rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z" /></svg>;
const Phone = () => <svg width="1.25rem" height="1.25rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" /></svg>;
const NAV = bmet => { const home = where.kind === "home" ? "" : pathOf("home"); return [[L("Flights", "ফ্লাইট"), "#flights"], [L("Hotels", "হোটেল"), "#hotels"], [L("Visa", "ভিসা"), "#visa"], ...(bmet.on ? [["BMET", home + "#bmet"]] : []), [L("Umrah", "উমরাহ"), pathOf("umrah")], [L("Destinations", "গন্তব্য"), home + "#destinations"], [L("Services", "সেবা"), home + "#services"], [L("Rates", "রেট"), home + "#rates"], [L("How it works", "যেভাবে কাজ করি"), home + "#how"], [L("Contact", "যোগাযোগ"), "#contact"]]; };
const Sun = () => <svg width="1.3rem" height="1.3rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>;
const Moon = () => <svg width="1.2rem" height="1.2rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" /></svg>;
// Day / Night: the button shows the mode it switches to
export const ThemeBtn = ({ wide }) => { const night = theme.now === "night", t = night ? L("Day mode", "দিনের মোড") : L("Night mode", "রাতের মোড"); return <button type="button" className={wide ? "thm-m only-m" : "thm"} aria-label={t} title={t} aria-pressed={night} onClick={() => setTheme(night ? "day" : "night")}>{night ? <Sun /> : <Moon />}{wide && <span>{t}</span>}</button>; };
// English / Bangla: the button shows the other language, written in that language
export const LangBtn = ({ className = "lng" }) => <button type="button" className={className} lang={isBn() ? "en" : "bn"} aria-label={isBn() ? "Show the site in English" : "সাইট বাংলায় দেখুন"} onClick={() => setLang(isBn() ? "en" : "bn")}>{isBn() ? "English" : "বাংলা"}</button>;

const Person = () => <svg width="1.5rem" height="1.5rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c.6-4.400 3.700-7 8-7s7.400 2.600 8 7" /></svg>;
function Header() {
  const { user, open: account } = useMe();
  const { contact, notice, text, bmet } = useSite();
  const [open, setOpen] = useState(false), [solid, setSolid] = useState(false);
  useEffect(() => { const f = () => setSolid(scrollY > 24); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => { const f = e => e.key === "Escape" && setOpen(false); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  return <header className={"head" + (solid || open ? " solid" : "")}>{notice.on && <p className="notice">{notice.link ? <a href={notice.link} target="_blank" rel="noopener">{bnOf(notice, "text")}</a> : bnOf(notice, "text")}</p>}<div className="wrap bar">
    <a href={where.kind === "home" ? "#top" : pathOf("home")} className="logo" onClick={() => setOpen(false)}><Mark /><span className="nm"><span>AL-HAQQ <b>INTERNATIONAL</b></span><small>{bnOf(text, "slogan")}</small></span></a>
    <nav id="menu" className={open ? "open" : ""} aria-label={L("Main", "প্রধান")}><div className="mtools only-m"><LangBtn className="lng-m" /><ThemeBtn wide /></div>{NAV(bmet).filter(x => !x[1].endsWith("#how")).map(([t, h]) => <a key={h} href={h} aria-current={h === pathOf(where.kind) ? "page" : undefined} onClick={() => setOpen(false)}>{t}</a>)}<a className="only-m" href={tel(contact.phone)}>{contact.phone}</a></nav>
    <ThemeBtn /><LangBtn /><button type="button" className="me" aria-label={user ? L("Your account", "আপনার account") : L("Log in or sign up", "লগইন বা নতুন account")} title={user ? L("Your account", "আপনার account") : L("Log in or sign up", "লগইন বা নতুন account")} onClick={() => { setOpen(false); account(); }}>{user?.name ? <Face user={user} /> : <Person />}<span className="me-t">{user ? L("Account", "Account") : L("Log in", "লগইন")}</span></button>
    <button type="button" className={"burger" + (open ? " x" : "")} aria-label={open ? L("Close menu", "মেনু বন্ধ করুন") : L("Open menu", "মেনু খুলুন")} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><i /><i /></button>
  </div></header>;
}

const clock = (tz, d) => d ? new Intl.DateTimeFormat(isBn() ? "bn-BD" : "en-GB", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true }).format(d) : "\u2013";
function gap(tz, d) { // hours from Dhaka
  if (!d) return "\u2013"; const at = z => new Date(d.toLocaleString("en-US", { timeZone: z })).getTime(), h = Math.round((at(tz) - at(DHAKA.tz)) / 36e5 * 4) / 4, n = Math.abs(h), part = n % .5;
  if (part) { const H = Math.floor(n), M = (n - H) * 60, late = h < 0; return L(`${H ? H + " h " : ""}${M} min ${late ? "behind" : "ahead"}`, `${H ? num(H) + " ঘণ্টা " : ""}${num(M)} মিনিট ${late ? "পিছিয়ে" : "এগিয়ে"}`); } // Nepal and a few others
  return h ? L(`${Math.abs(h)} ${Math.abs(h) === 1 ? "hour" : "hours"} ${h < 0 ? "behind" : "ahead"}`, `${num(Math.abs(h))} ঘণ্টা ${h < 0 ? "পিছিয়ে" : "এগিয়ে"}`) : L("Same time", "একই সময়");
}
const Arrow = ({ back, ...p }) => <button type="button" className="arw" {...p}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></svg></button>;
const FEW = 7; // more destinations than this and the names and photos become rows that slide
const MORE = [["MED", "Prince Mohammad Bin Abdulaziz International Airport", "Saudi Arabia", "সৌদি আরব"], ["CXB", "Cox’s Bazar Airport", "Bangladesh", "বাংলাদেশ"], ["PMO", "Falcone Borsellino Airport", "Italy", "ইতালি"]].map(([code, name, country, countryBn]) => ({ code, name, country, countryBn }));
// the airport a route ends at, in words
const port = p => { const w = p.name ? p : SPOTS.find(x => x.code === p.code) || MORE.find(x => x.code === p.code); return w ? `${w.name} (${w.code}), ${w.via ? L(`for ${w.country}`, `${w.countryBn} যাওয়ার জন্য`) : bnOf(w, "country")}` : `${p.city} (${p.code})`; };
function Hero({ i, setI, fly, plan, PLACES, ALL }) {
  const { contact, text, off } = useSite(), [auto, setAuto] = useState(true), [now, setNow] = useState(null), box = useRef(null), row = useRef(null), many = PLACES.length > FEW, p = ALL[i], [all, setAll] = useState(false);
  useEffect(() => { const r = row.current, b = r.children[i]; if (many && b) r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: "smooth" }); }, [i, many]);
  // the panel's destinations first, then every other country, each airport once
  const step = (from, d) => { let k = from; do k = (k + d + ALL.length) % ALL.length; while (k >= PLACES.length && (ALL[k].via || ALL[k].shut || PLACES.some(x => x.code === ALL[k].code))); return k; };
  const go = n => { setAuto(false); setI(step(i, n)); }, to = w => { setAuto(false); setAll(false); setI(ALL.indexOf(w)); };
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  const [landed, setLanded] = useState(null);
  useEffect(() => { // each route is flown once; until the visitor picks one, the next follows a moment after the landing
    if (landed !== p || !auto || all) return; const t = setTimeout(() => { setLanded(null); setI(x => step(x, 1)); }, 2200); return () => clearTimeout(t);
  }, [landed, p, auto, all]);
  return <section className="hero" id="top" ref={box}><div className="wrap hero-in">
    <div className="hero-t">
      <h1>{bnOf(text, "heroTitle")}</h1>
      <p className="lead">{bnOf(text, "heroLead")}</p>
      <div className="route">
        <div className={"picks" + (many ? " many" : "")}>{many && <Arrow back aria-label={L("Previous place", "আগের জায়গা")} onClick={() => go(-1)} />}<div className="pick" ref={row} role="group" aria-label={L("Show the route from Dhaka to", "ঢাকা থেকে রুট দেখুন")}>{PLACES.map((x, k) => <button type="button" key={x.code} aria-pressed={k === i} onClick={() => { setAuto(false); setI(k); }}>{x.city}</button>)}</div>{many && <Arrow aria-label={L("Next place", "পরের জায়গা")} onClick={() => go(1)} />}</div>
        <div className="port"><p>{port(p)}{p.shut && <small>{L("No passenger flights there now", "এখন সেখানে যাত্রীবাহী ফ্লাইট বন্ধ")}</small>}</p><button type="button" className="link" onClick={() => setAll(true)}>{L("All countries", "সব দেশ")}</button></div>
        <dl><div><dt>{L("From Dhaka", "ঢাকা থেকে")}</dt><dd>{num(km(DHAKA, p))} {L("km", "কিমি")}</dd></div><div><dt>{L("Time there now", "সেখানে এখন")}</dt><dd>{clock(p.tz, now)}</dd></div><div><dt>{L("Compared with Dhaka", "ঢাকার তুলনায়")}</dt><dd>{gap(p.tz, now)}</dd></div></dl>
      </div>
      <div className="acts">{p.shut ? <button type="button" className="btn gold" onClick={() => plan(p.country)}>{L("Ask us about this trip", "এই যাত্রা নিয়ে জানতে চান")}</button> : <button type="button" className="btn gold" onClick={() => fly(p.code)}>{L(`Search flights to ${p.city}`, `${p.city} যাওয়ার ফ্লাইট খুঁজুন`)}</button>}<a className="btn line" href={wa(contact)} target="_blank" rel="noopener"><Chat />{L("Message us on WhatsApp", "WhatsApp-এ মেসেজ দিন")}</a></div>
    </div>
    <Globe place={p} off={off} onDrag={() => setAuto(false)} onPick={to} onLand={() => setLanded(p)} />
    <World open={all} off={off} now={p} pick={to} close={() => setAll(false)} />
  </div></section>;
}

function Places({ plan, fly, PLACES }) {
  const { text, off } = useSite(), [i, setI] = useState(0), [slim, setSlim] = useState(false), row = useRef(null), first = useRef(true), pics = usePics(), [part, setPart] = useState("");
  // the panel's destinations first, then every country, one after another in the same row
  const every = useMemo(() => [...PLACES.map(p => ({ p, key: p.code, part: partOf(p.code) })), ...cards(pics, off)], [PLACES, pics, off]), list = every.filter(c => !part || c.part === part), n = list.length, many = n > FEW, swipe = many && slim;
  useEffect(() => { const q = matchMedia("(max-width: 860px)"), f = () => setSlim(q.matches); f(); q.addEventListener("change", f); return () => q.removeEventListener("change", f); }, []);
  useEffect(() => { // brings the opened photo to the middle; the widths are worked out, as they are still changing
    if (first.current) { first.current = false; return; } if (!many || slim) return; const r = row.current, k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, step = 102 * k; r.scrollTo({ left: i * step - (r.clientWidth - Math.min(640 * k, r.clientWidth * .6)) / 2, behavior: "smooth" });
  }, [i]);
  const go = d => { if (swipe) { const r = row.current; r.scrollBy({ left: d * (r.children[0].offsetWidth + 10), behavior: "smooth" }); } else setI((i + d + n) % n); };
  const choose = k => { setPart(k); first.current = i !== 0; setI(0); row.current.scrollTo({ left: 0 }); };
  return <section id="destinations" className="places"><div className="wrap">
    <div className="two"><h2>{bnOf(text, "placesTitle")}</h2><p>{bnOf(text, "placesLead")}</p></div>
    <div className="regs" role="group" aria-label={L("Part of the world", "পৃথিবীর কোন অংশ")}>{REG().filter(([k]) => !k || every.length === PLACES.length || every.some(c => c.part === k)).map(([k, t]) => <button type="button" key={k} aria-pressed={k === part} onClick={() => choose(k)}>{t}</button>)}</div>
    <div className={"panels" + (many ? " many" : "")} ref={row}>{list.map(({ p, w, key, sight, src, title = bnOf(p, "title"), text: t = bnOf(p, "text") }, k) => { const on = k === i || swipe; return <article key={key} className={(on ? "on" : "") + (title.length > 22 ? " long" : "")} onClick={() => setI(k)}>
      {w ? <img src={src} alt={sight} loading="lazy" decoding="async" /> : <img src={photo(p.img, 1100)} srcSet={p.img.startsWith("unsplash:") ? [700, 1100, 1600].map(x => `${photo(p.img, x)} ${x}w`).join(", ") : undefined} sizes="(max-width: 860px) 92vw, 60vw" alt={p.alt} loading="lazy" decoding="async" style={{ objectPosition: `${p.pos}% 50%` }} />}
      <h3><button type="button" aria-expanded={on} onClick={() => setI(k)}>{title}</button></h3>
      <div className="panel-t" inert={!on}><p>{w && <b>{sight}</b>}{t}</p><div><button type="button" className="btn white small" onClick={e => { e.stopPropagation(); plan(w ? w.country : p.title); }}>{L("Plan this trip", "এই ট্রিপ সাজান")}</button>{w && !w.shut && <button type="button" className="link" onClick={e => { e.stopPropagation(); fly(w.code); }}>{L("Find flights", "ফ্লাইট খুঁজুন")}</button>}</div></div>
    </article>; })}</div>
    <div className="arws"><a className="link" href="/media/world/credits" target="_blank" rel="noopener">{L("Photo credits", "ছবির কৃতজ্ঞতা")}</a>{many && <><Arrow back aria-label={L("Previous place", "আগের জায়গা")} onClick={() => go(-1)} /><Arrow aria-label={L("Next place", "পরের জায়গা")} onClick={() => go(1)} /></>}</div>
  </div></section>;
}

const PATH = "M20 150C170 150 200 60 350 60S560 130 690 110S900 20 1080 24";
function How() {
  const { text, steps } = useSite();
  const ref = useRef(null), { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] }), v = useSpring(scrollYProgress, { stiffness: 120, damping: 28 }), off = useTransform(v, x => Math.max(0, Math.min(100, x * 100)) + "%");
  return <section id="how" className="how" ref={ref}><div className="wrap">
    <h2>{bnOf(text, "howTitle")}</h2>
    <svg className="flight" viewBox="0 0 1100 180" aria-hidden="true"><path d={PATH} fill="none" stroke="#b9c4e2" strokeWidth="2.500" strokeDasharray="2 9" strokeLinecap="round" /><m.path d={PATH} fill="none" stroke="#c08a1e" strokeWidth="3" strokeLinecap="round" style={{ pathLength: v }} />
      <m.g style={{ offsetPath: `path("${PATH}")`, offsetDistance: off, offsetRotate: "auto" }}><path d="M22 0C22-3 17-4 12-4L4-4-6-18-11-18-5-4-13-4-17-9-20-9-18 0-20 9-17 9-13 4-5 4-11 18-6 18 4 4 12 4C17 4 22 3 22 0Z" fill="#14265c" /></m.g></svg>
    <ol>{steps.map((s, k) => <li key={k}><span className="n" aria-hidden="true">{num(k + 1)}</span><h3>{bnOf(s, "t")}</h3><p>{bnOf(s, "d")}</p></li>)}</ol>
  </div></section>;
}

function Contact({ dest, setDest, msg, setMsg }) {
  const { contact, text } = useSite(), [st, setSt] = useState("idle");
  async function send(e) {
    e.preventDefault(); const f = e.currentTarget, data = Object.fromEntries(new FormData(f)); setSt("busy");
    try {
      const r = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); if (!r.ok) throw 0;
      f.reset(); setDest(""); setMsg(""); setSt("sent");
    } catch { setSt("fail"); }
  }
  return <section id="contact" className="contact"><div className="wrap con">
    <div className="con-t"><h2>{bnOf(text, "contactTitle")}</h2><p>{bnOf(text, "contactLead")}</p>
      <ul>{tel(contact.phone) === tel(contact.whatsapp) ? <li><span>{L("Phone and WhatsApp", "ফোন ও WhatsApp")}</span><a href={tel(contact.phone)}>{contact.phone}</a></li> : <><li><span>{L("Phone", "ফোন")}</span><a href={tel(contact.phone)}>{contact.phone}</a></li><li><span>WhatsApp</span><a href={wa(contact)} target="_blank" rel="noopener">{contact.whatsapp}</a></li></>}<li><span>{L("Email", "ইমেইল")}</span><a href={"mailto:" + contact.email}>{contact.email}</a></li><li><span>{L("Office", "অফিস")}</span><a href={map(contact)} target="_blank" rel="noopener">{bnOf(contact, "address")}</a></li>{contact.hours && <li><span>{L("Office hours", "অফিস খোলার সময়")}</span><p>{bnOf(contact, "hours")}</p></li>}</ul></div>
    <form onSubmit={send}>
      <label>{L("Full name", "পুরো নাম")}<input name="name" required maxLength="100" autoComplete="name" /></label>
      <label>{L("Email", "ইমেইল")}<input name="email" type="email" required maxLength="150" autoComplete="email" /></label>
      <label>{L("Phone or WhatsApp", "ফোন বা WhatsApp")} <small>{L("optional", "না দিলেও চলে")}</small><input name="phone" type="tel" maxLength="40" autoComplete="tel" /></label>
      <label>{L("Destination or service", "গন্তব্য বা সেবা")}<input id="dest" name="destination" required maxLength="200" value={dest} onChange={e => setDest(e.target.value)} /></label>
      <label className="full">{L("Dates, travellers, anything else", "তারিখ, কতজন যাবেন, আর যা বলতে চান")} <small>{L("optional", "না দিলেও চলে")}</small><textarea name="message" rows="5" maxLength="4000" value={msg} onChange={e => setMsg(e.target.value)} /></label>
      <input name="website" className="trap" tabIndex="-1" autoComplete="off" aria-hidden="true" />
      <button className="btn blue full" disabled={st === "busy"}>{st === "busy" ? L("Sending…", "পাঠানো হচ্ছে…") : L("Send inquiry", "পাঠিয়ে দিন")}</button>
      <p className={"note full " + st} role="status">{st === "sent" && L("Inquiry sent. We will reply to your email or phone.", "পাঠানো হয়েছে। আমরা আপনার ইমেইল বা ফোনে উত্তর দেব।")}{st === "fail" && (isBn() ? <>পাঠানো যায়নি। <a href={wa(contact)} target="_blank" rel="noopener">WhatsApp-এ পাঠান</a> বা {contact.phone} নম্বরে ফোন করুন।</> : <>Your inquiry was not sent. <a href={wa(contact)} target="_blank" rel="noopener">Send it on WhatsApp</a> or call {contact.phone}.</>)}</p>
    </form></div></section>;
}

export default function App({ site }) {
  const [, relang] = useState(lang.now); lang.set = relang; const [, retheme] = useState(theme.now); theme.set = retheme;
  useEffect(() => { try { if (lang.now === "bn" || localStorage.getItem("ahi_lang") === "bn") setLang("bn"); if (document.documentElement.classList.contains("night")) setTheme("night"); } catch { /* English, Day */ } }, []);
  const { contact } = site, PLACES = site.places.filter(p => p.on), ALL = [...PLACES, ...WORLD.filter(w => !site.off.includes(w.cc))];
  const [i, setI] = useState(0), [dest, setDest] = useState(""), [msg, setMsg] = useState(""), [want, setWant] = useState(null), [dock, setDock] = useState(false);
  useEffect(() => { // on wide screens the WhatsApp button shows between the first screen and the contact form, which have their own
    const f = () => setDock(scrollY > innerHeight * .8 && document.getElementById("contact").getBoundingClientRect().top > innerHeight * .75);
    f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  const [rates, setRates] = useState(undefined), [money, setMoneyRaw] = useState("BDT"), setMoney = c => { setMoneyRaw(c); keepCur(c); };
  useEffect(() => { setMoneyRaw(firstCur()); loadRates().then(setRates); }, []);
  const [user, setUser] = useState(null), [ways, setWays] = useState({}), [acct, setAcct] = useState("");
  useEffect(() => { const h = /^#account(?:-(\w+))?$/.exec(location.hash); if (h) history.replaceState(null, "", location.pathname); fetch("/api/me").then(r => r.json()).then(j => { if (j.ok) { setUser(j.user); setWays(j.ways); } }).catch(() => {}).finally(() => { if (h) setAcct(h[1] ? "fail:" + h[1] : "in"); }); }, []);
  const meVal = { user, ways, set: setUser, open: k => setAcct(k || "in") };
  const [air, setAir] = useState(""), mine = useRef(false);
  useEffect(() => { const f = () => { const h = location.hash.slice(1), on = TABS.some(t => t[0] === h) ? h : ""; if (!on) mine.current = false; setAir(on); }; f(); addEventListener("hashchange", f); addEventListener("popstate", f); return () => { removeEventListener("hashchange", f); removeEventListener("popstate", f); }; }, []);
  const book = (tab, w) => { if (w) setWant({ ...w }); mine.current = true; location.hash = tab; }, fly = code => book("flights", code && { code }), turn = tab => { history.replaceState(null, "", "#" + tab); setAir(tab); };
  // someone who came in with Google or Apple gives a picture, name and number once before the flight search or visa part opens
  const wait = !!user && !user.ready && (air === "flights" || air === "visa"); useEffect(() => { if (!wait) return; history.replaceState(null, "", location.pathname); mine.current = false; setAir(""); setAcct("go:" + air); }, [wait, air]);
  const shut = () => { if (mine.current) history.back(); else { history.replaceState(null, "", location.pathname); setAir(""); } };
  const planFlight = (t, m) => { history.replaceState(null, "", location.pathname); mine.current = false; setAir(""); setTimeout(() => plan(t, m), 30); };
  const plan = (t, m) => { if (t) setDest(t); if (m) setMsg(m); document.getElementById("contact").scrollIntoView(); setTimeout(() => document.querySelector("#contact input[name=name]")?.focus({ preventScroll: true }), 700); };
  return <SiteCtx.Provider value={site}><Me.Provider value={meVal}><LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">
    <a className="skip" href={where.kind === "home" ? "#destinations" : "#packages"}>{L("Skip to content", "মূল অংশে যান")}</a>
    <Header /><main>{where.kind === "umrah" ? <Umrah plan={plan} book={book} /> : <><Hero i={i} setI={setI} fly={fly} plan={plan} PLACES={PLACES} ALL={ALL} /><Launch open={book} />{site.board.on && <Board open={book} rates={rates} money={money} />}<Places plan={plan} fly={fly} PLACES={PLACES} /><Services place={ALL[i]} plan={plan} /><How /><Rates data={rates} home={money} /><Faq /></>}<Contact dest={dest} setDest={setDest} msg={msg} setMsg={setMsg} /></main>
    <footer><div className="wrap foot"><div className="logo"><Mark /><span className="nm"><span>AL-HAQQ <b>INTERNATIONAL</b></span><small>{bnOf(site.text, "slogan")}</small></span></div><nav aria-label={L("Footer", "নিচের মেনু")}>{NAV(site.bmet).map(([t, h]) => <a key={h} href={h}>{t}</a>)}{contact.facebook && <a href={contact.facebook} target="_blank" rel="noopener">Facebook</a>}<a href="/privacy.html">{L("Privacy", "গোপনীয়তা")}</a></nav><p>© {new Date().getFullYear()} AL-HAQQ INTERNATIONAL. {L("All rights reserved.", "সর্বস্বত্ব সংরক্ষিত।")}</p></div></footer>
    <Booking tab={wait ? "" : air} go={turn} want={want} onClose={shut} plan={planFlight} data={rates} money={money} setMoney={setMoney} />
    <Account show={acct} close={() => setAcct("")} find={k => { setAcct(""); setTimeout(() => book(k), 30); }} />
    <div className={"dock" + (dock ? " show" : "")}><a href={tel(contact.phone)} className="only-m"><Phone />{L("Call", "ফোন")}</a><a href={wa(contact)} target="_blank" rel="noopener"><Chat />WhatsApp</a></div>
  </MotionConfig></LazyMotion></Me.Provider></SiteCtx.Provider>;
}
