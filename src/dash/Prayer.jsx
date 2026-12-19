/* Prayer times (নামাজের সময়সূচি) in the admin / staff and agent panels: today's time of each prayer, worked out for the
   person's city, beside the jamaat time of their own mosque (which they set themselves). From 5 minutes before a jamaat a
   sound plays every 30 seconds until they press "আমি নামাজ পড়বো". */
import React from "react";
import { LuSave, LuVolume2, LuVolumeX, LuMoonStar, LuSun, LuMoon, LuCheck, LuX, LuChevronLeft, LuChevronRight, LuUsers, LuSunrise, LuSunset, LuSunDim, LuHouse, LuHourglass, LuCircleCheck, LuLock, LuPlus, LuTrash2 } from "react-icons/lu";
import { Avatar, IdName, Loader, Wait } from "../ui.jsx";
import { openModal, confirmBox } from "../actions.js";
import { store } from "../store.js";
import { act } from "../actions.js";
import { tone } from "../sound.js";
import { CITIES, PRAYERS, prayerTimes, hm, toMin, toHHMM, bdNow } from "../prayer.js";

const J = () => store.S.myJamaat || {};
/* today's times, shared by the header, the page and the reminder: muslimbangla.com (through the server), else worked out here */
let today = { key: "", web: null, asking: "" };
const listeners = new Set();
export function todayTimes(city) {
  city = city || J().city || "dhaka"; const key = `${city}|${bdNow().day}`;
  if (today.key !== key && today.asking !== key) { today.asking = key;
    act("prayer.times", { city }, { quiet: true }).then(r => { today = { key, web: r?.times ? r : null, asking: "" }; listeners.forEach(f => f()); }); }
  const calc = prayerTimes(new Date(), city), web = today.key === key ? today.web : null;
  return { T: web ? { ...calc, ...Object.fromEntries(Object.entries(web.times).filter(([, v]) => v != null)) } : calc, web };
}
const useToday = city => { const [, t] = React.useState(0); React.useEffect(() => { const f = () => t(x => x + 1); listeners.add(f); return () => listeners.delete(f); }, []); return todayTimes(city); };
/** a prayer's jamaat time (minutes): Maghrib follows the start of its time unless the person set their own */
export const jamaatOf = (k, T, j = J()) => (k === "maghrib" && (j.maghribAuto !== false || !j.maghrib) ? T.maghrib : toMin(j[k]));
const XPS = { fajr: 1500, dhuhr: 500, asr: 500, maghrib: 500, isha: 1000 };
const xpOf = k => (store.S.salahXps || XPS)[k === "jumuah" ? "dhuhr" : k] || 500;
const bnN2 = n => String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
const ORDER = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
/* the XP a prayer earns now: double when the prayer before it (Fajr's: last night's Isha) was prayed */
const prevDone = k => { const i = ORDER.indexOf(k === "jumuah" ? "dhuhr" : k); return i === 0 ? !!store.S.myIshaY : i > 0 && (store.S.mySalah || []).includes(ORDER[i - 1]); };
const xpNow = k => xpOf(k) * (prevDone(k) ? 2 : 1);
const isOffice = () => ["admin", "staff"].includes((store.S.users || []).find(x => x.id === store.S.session)?.role);
const ackKey = (uid, day, p) => `mam.salah.${uid}.${day}.${p}`;
const acked = (uid, day, p) => { try { return !!localStorage.getItem(ackKey(uid, day, p)); } catch { return false; } };
const doAck = (uid, day, p) => { try { localStorage.setItem(ackKey(uid, day, p), "1"); } catch {} };

/** the jamaat that is due now (from 5 minutes before it to 10 minutes after), if not yet answered */
function dueJamaat(uid) {
  const j = J(); if (!uid || j.sound === false || !store.S.myJamaat) return null;
  const n = bdNow(), { T } = todayTimes(j.city);
  for (const [k, name] of PRAYERS) {
    const key = k === "dhuhr" && n.friday && j.jumuah ? "jumuah" : k, at = key === "jumuah" ? toMin(j.jumuah) : jamaatOf(k, T, j); if (at == null) continue;
    // the golden ring lasts until the next prayer time starts (Isha: until Fajr tomorrow)
    const until = { fajr: T.dhuhr, dhuhr: T.asr, asr: T.maghrib, maghrib: T.isha, isha: T.fajr + 1440 }[k];
    if ((store.S.mySalah || []).includes(k)) continue; // answered already (on any device)
    if (n.min >= at - 5 && n.min <= at + 10 && !acked(uid, n.day, key)) return { key, name: key === "jumuah" ? "জুমার" : name, at, left: Math.ceil(at - n.min), day: n.day, until };
  }
  return null;
}

/** always on in the panels: at the jamaat, a window with the hadith (set by the admin) that stays until one of its two
    buttons is pressed: "আমি নামাজ পড়বো" (XP and the ring) or "আমি নামাজ পড়বো না" (a du'a, then it closes) */
export function PrayerAlarm() {
  const uid = store.S.session, [, tick] = React.useState(0), last = React.useRef(0), [no, setNo] = React.useState(false);
  React.useEffect(() => { const t = setInterval(() => tick(x => x + 1), 5000); return () => clearInterval(t); }, []);
  const due = dueJamaat(uid);
  React.useEffect(() => { if (!due) return; const nowMs = Date.now(); if (nowMs - last.current >= 30000) { last.current = nowMs; tone("salah"); } });
  React.useEffect(() => { if (!due && !no) return; const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = o; }; }, [!!due || no]);
  if (!due && !no) return null;
  const hadith = store.S.salahText?.popup || "", xp = !!store.S.users?.find(x => x.id === uid)?.idc || store.S.users?.find(x => x.id === uid)?.role === "agent";
  const yes = () => { doAck(uid, due.day, due.key); last.current = 0; tick(x => x + 1); act("prayer.go", { p: due.key, until: Math.round(due.until) }); };
  const nope = () => { doAck(uid, due.day, due.key); last.current = 0; setNo(true); setTimeout(() => setNo(false), 4500); if (isOffice()) act("prayer.no", { p: due.key }, { quiet: true }); };
  return <div className="sp-bg" role="presentation" data-notr>
    <div className="sp-win" role="alertdialog" aria-modal="true" aria-labelledby="sp-h">
      {no ? <div className="sp-dua"><LuMoonStar /><b>আল্লাহ আপনাকে হেদায়েত দান করুক ----আমীন</b></div> : <>
        <div className="sp-head"><span className="sp-ico"><LuMoonStar /></span><div><b id="sp-h">{due.name} নামাজের জামাত {hm(due.at)}</b>
          <span className="small">{due.left > 0 ? `আর ${bnN2(due.left)} মিনিট বাকি` : "জামাত শুরু হয়েছে"}</span></div></div>
        {hadith && <div className="sp-text">{hadith}</div>}
        <div className="sp-btns">
          <button type="button" className="btn sp-no" onClick={nope}><LuX /> <span>আমি নামাজ পড়বো না{xp && isOffice() && <small className="sp-xp minus">−{bnN2(xpOf(due.key))} XP</small>}</span></button>
          <button type="button" className="btn pri sp-yes" onClick={yes}><LuCheck /> <span>আমি নামাজ পড়বো{xp && <small className="sp-xp">+{xpNow(due.key)} XP{prevDone(due.key) ? " · ডাবল" : ""}</small>}</span></button>
        </div></>}
    </div>
  </div>;
}

/** the menu page: today's times and the jamaat times */
export function PrayerTimes() {
  const j0 = J(), [f, setF] = React.useState(() => ({ fajr: j0.fajr || "", dhuhr: j0.dhuhr || "", asr: j0.asr || "", maghrib: j0.maghrib || "", isha: j0.isha || "", jumuah: j0.jumuah || "", mosque: j0.mosque || "", city: j0.city || "dhaka", sound: j0.sound !== false, maghribAuto: j0.maghribAuto !== false || !j0.maghrib }));
  const [busy, setBusy] = React.useState(false), [, tick] = React.useState(0);
  React.useEffect(() => { const t = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(t); }, []);
  // today's times from muslimbangla.com (read by the server once a day); worked out here when that site cannot be reached
  const { T, web } = useToday(f.city), n = bdNow();
  const rows = PRAYERS.map(([k, name]) => [k, name, T[k]]);
  const next = rows.find(([, , t]) => t > n.min) || rows[0];
  const save = async () => { setBusy(true); await act("me.jamaat", f); setBusy(false); setSaved("ok"); };
  // a change is saved by itself a moment later (no need to press the button)
  const [saved, setSaved] = React.useState(""), first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSaved("…"); const t = setTimeout(async () => { const r = await act("me.jamaat", f, { quiet: true }); setSaved(r && !r.error ? "ok" : "err"); }, 700);
    return () => clearTimeout(t);
  }, [JSON.stringify(f)]);
  const city = CITIES.find(c => c[0] === f.city) || CITIES[0];
  const role = (store.S.users || []).find(x => x.id === store.S.session)?.role, locked = role === "staff" && !!j0.office;
  return <div className="salah">
    <div className="ec-head"><div><h2 data-notr>নামাজের সময়সূচি</h2><p className="muted small" data-notr>আজকের নামাজের সময় ({city[1]}) এবং আপনার মসজিদের জামাতের সময়। জামাতের ৫ মিনিট আগে থেকে ৩০ সেকেন্ড পর পর সাউন্ড হবে, "আমি নামাজ পড়বো" চাপলে বন্ধ হবে।</p></div></div>
    <MySalah T={T} />
    {role === "admin" && <SalahTexts />}
    <div className="card mt16">
      {locked && <p className="ms-note" data-notr><LuLock /> জামাতের সময় অফিস থেকে (Admin{j0.setBy ? `: ${j0.setBy}` : ""}) দেওয়া হয়েছে, আপনার জন্য অটো সেট আছে। আপনি শুধু সাউন্ড চালু/বন্ধ করতে পারবেন।</p>}
      {role === "admin" && <p className="ms-note" data-notr>এখানে দেওয়া জামাতের সময় অফিসের সব Admin ও Staff-এর জন্য অটো সেট হয়ে যাবে।</p>}
      <fieldset className="ms-fs" disabled={locked}>
      <div className="salah-top"><label className="small" data-notr>শহর <select value={f.city} onChange={e => setF({ ...f, city: e.target.value })}>{CITIES.map(c => <option key={c[0]} value={c[0]}>{c[1]}</option>)}</select></label>
        <span className="muted small" data-notr>সূর্যোদয় {hm(T.sunrise)}</span></div>
      <div className="tbl"><table className="salah-tbl"><thead><tr><th data-notr>ওয়াক্ত</th><th data-notr>শুরুর সময়</th><th data-notr>মসজিদের জামাত</th></tr></thead><tbody>
        {rows.map(([k, name, t]) => <tr key={k} className={next[0] === k ? "next" : ""}>
          <td data-notr><b>{name}</b>{next[0] === k && <span className="salah-next">পরের ওয়াক্ত</span>}</td>
          <td className="num salah-start" data-notr>{hm(t)}</td>
          <td>{k === "maghrib" && f.maghribAuto
            ? <><b className="num" data-notr>{hm(T.maghrib)}</b> <span className="muted small" data-notr>ওয়াক্ত শুরুর সাথে (অটো)</span> <button type="button" className="btn sm link" onClick={() => setF({ ...f, maghribAuto: false, maghrib: f.maghrib || toHHMM(T.maghrib) })} data-notr>নিজে দিন</button></>
            : <><input type="time" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} aria-label={`${name} জামাত`} />{f[k] && <span className="muted small" data-notr> {hm(toMin(f[k]))}</span>}
              {k === "maghrib" && <button type="button" className="btn sm link" onClick={() => setF({ ...f, maghribAuto: true })} data-notr>অটো করুন</button>}</>}</td>
        </tr>)}
        <tr><td data-notr><b>জুমা</b> <span className="muted small">(শুক্রবার, যোহরের বদলে)</span></td><td className="num salah-start" data-notr>{hm(T.dhuhr)}</td>
          <td><input type="time" value={f.jumuah} onChange={e => setF({ ...f, jumuah: e.target.value })} aria-label="জুমার জামাত" />{f.jumuah && <span className="muted small" data-notr> {hm(toMin(f.jumuah))}</span>}</td></tr>
      </tbody></table></div>
      <div className="fgrid mt12">
        <label className="field"><span className="lbl" data-notr>মসজিদের নাম</span><input type="text" value={f.mosque} onChange={e => setF({ ...f, mosque: e.target.value })} maxLength={80} placeholder="যেমন: বায়তুল মোকাররম" data-notr /></label>
      </div></fieldset>
      <div className="fgrid mt8">
        <label className="row6 small" style={{ alignSelf: "end" }}><input type="checkbox" checked={f.sound} onChange={e => setF({ ...f, sound: e.target.checked })} /> {f.sound ? <LuVolume2 /> : <LuVolumeX />} <span data-notr>জামাতের আগে সাউন্ড</span></label>
      </div>
      <div className="row tight mt14"><button className="btn pri" onClick={save} disabled={busy}><LuSave /> <span data-notr>জামাতের সময় সেভ করুন</span></button>
        <button className="btn" onClick={() => tone("salah")} data-notr><LuVolume2 /> সাউন্ড শুনুন</button>
        {saved && <span className={`small ${saved === "err" ? "bad" : "muted"}`} data-notr>{saved === "…" ? "সেভ হচ্ছে…" : saved === "ok" ? "✓ সেভ হয়েছে" : "সেভ হয়নি, আবার চেষ্টা করুন"}</span>}</div>
      <p className="muted small mt8" data-notr>{web ? <>সময়ের সূত্র: <a href={web.source} target="_blank" rel="noopener noreferrer">muslimbangla.com</a> (আজকের সময়সূচি)।</> : "muslimbangla.com থেকে এখন সময় আনা যায়নি, তাই সময় এখানে হিসাব করা হয়েছে: ইসলামিক ফাউন্ডেশন বাংলাদেশের পদ্ধতি (ফজর ও এশা ১৮°, আসর হানাফি), ১-২ মিনিট পার্থক্য হতে পারে।"} সাউন্ডের জন্য প্যানেলটা খোলা রাখুন এবং একবার পেজে ক্লিক করুন।</p>
    </div>
    {["admin", "staff"].includes((store.S.users || []).find(x => x.id === store.S.session)?.role) && <WhoPrayed T={T} />}
  </div>;
}


/* "আজ কোন ওয়াক্ত পড়েছি": each prayer of today with its state. A prayer said at home (Fajr / Isha …) is marked here by hand
   once its time has started (last night's Isha until today's Fajr); a hand mark can be taken back, a jamaat one cannot. */
const PICON = { fajr: LuSunrise, dhuhr: LuSun, asr: LuSunDim, maghrib: LuSunset, isha: LuMoonStar };
function MySalah({ T, onDone }) {
  const S = store.S, [, tick] = React.useState(0), [busy, setBusy] = React.useState("");
  React.useEffect(() => { const i = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(i); }, []);
  const n = bdNow(), j = J(), done = new Set(S.mySalah || []), man = new Set(S.mySalahManual || []), said = new Set(S.mySalahNo || []), xp = !!(S.users || []).find(x => x.id === S.session)?.idc || S.users?.find(x => x.id === S.session)?.role === "agent";
  const ends = { fajr: T.sunrise, dhuhr: T.asr, asr: T.maghrib, maghrib: T.isha, isha: T.fajr + 1440 }, night = n.min < T.fajr;
  const mark = async (k, on, y) => { setBusy(k); await act("prayer.mark", { p: k, on, yesterday: !!y }); setBusy(""); };
  const rows = PRAYERS.map(([k, name]) => {
    const y = k === "isha" && night, st = y ? (S.myIshaY || "") : done.has(k) ? (man.has(k) ? "manual" : "jamaat") : "";
    const started = y || n.min >= T[k] - 1, nm = k === "dhuhr" && n.friday && j.jumuah ? "জুমা" : name;
    const state = st ? st : !started ? "later" : n.min < ends[k] ? "now" : "late";
    return { k, nm: y ? "এশা (গত রাত)" : nm, at: T[k], y, state };
  });
  const cnt = rows.filter(r => r.state === "jamaat" || r.state === "manual").length;
  return <div className="card ms" data-notr>
    <div className="row between wrap ms-head"><h3 className="row6"><LuCircleCheck /> আজ কোন ওয়াক্ত পড়েছি</h3>
      <span className="ms-count"><b className="num">{bnN(cnt)}</b>/{bnN(5)} ওয়াক্ত</span></div>
    <p className="muted small">বাসায় বা অন্য কোথাও পড়লে (যেমন ফজর/এশা) ওয়াক্ত শুরু হওয়ার পর এখানে "পড়েছি" চাপুন{xp ? ` (ফজর +${bnN2(xpOf("fajr"))}, এশা +${bnN2(xpOf("isha"))}, যোহর/আসর/মাগরিব +${bnN2(xpOf("dhuhr"))} XP; আগের ওয়াক্ত পড়া থাকলে ডাবল XP)` : ""}। ভুল হলে নিজের দেওয়া চিহ্ন আবার চেপে তুলে দিতে পারবেন।</p>
    <ul className="ms-list">{rows.map(r => { const I = PICON[r.k]; return <li key={r.k} className={`ms-row ${r.state}`}>
      <span className={`ms-ico ${r.k}`}><I /></span>
      <span className="ms-name"><b>{r.nm}</b><small className="num">{r.y ? "ফজরের আগ পর্যন্ত" : hm(r.at)}</small></span>
      {r.state === "jamaat" ? <span className="ms-chip ok"><LuCheck /> পড়েছি · জামাতে</span>
        : r.state === "manual" ? <button type="button" className="ms-chip ok" disabled={busy === r.k} title="চিহ্ন তুলে দিতে চাপুন"
            onClick={() => confirmBox(`${r.nm}-এর "পড়েছি" চিহ্ন তুলে দেবেন?${xp ? ` এর ${bnN2(xpOf(r.k))} XP-ও বাদ যাবে।` : ""}`, () => mark(r.k, false, r.y), "তুলে দিন")}><LuHouse /> পড়েছি</button>
        : r.state === "later" ? <span className="ms-chip wait"><LuHourglass /> আসছে</span>
        : <button type="button" className={`ms-chip mark${r.state === "late" ? " late" : ""}`} disabled={busy === r.k} onClick={() => mark(r.k, true, r.y)}>{busy === r.k ? "…" : <><LuCheck /> পড়েছি{xp && !r.y ? <small className="ms-xp">{`+${bnN2(xpNow(r.k))}${prevDone(r.k) ? " ডাবল" : ""}`}</small> : null}</>}</button>}
      {r.state === "late" && !said.has(r.k) && <small className="ms-miss">পড়া হয়নি?</small>}
      {said.has(r.k) && !r.y && r.state !== "jamaat" && r.state !== "manual" && xp && <small className="ms-miss">{`"পড়বো না" · −${bnN2(xpOf(r.k))} XP`}</small>}
    </li>; })}</ul>
  </div>;
}

/* the panel header, between the name and the profile: the prayer time now, its jamaat, the time left and the next prayer */
/* Bangla possessive: ফজর → ফজরের, এশা → এশার, জুমা → জুমার (after a vowel sign only র) */
const ofBn = w => /[\u09BE-\u09CC]$/.test(w) ? w + "র" : w + "ের";
const NAMES = { fajr: "ফজর", dhuhr: "যোহর", asr: "আসর", maghrib: "মাগরিব", isha: "এশা" };
const bnN = x => String(x).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
export function PrayerBar() {
  const j = J(), { T } = useToday(j.city), [, t] = React.useState(0);
  React.useEffect(() => { const i = setInterval(() => t(x => x + 1), 30000); return () => clearInterval(i); }, []);
  const n = bdNow(), m = n.min;
  // the parts of the day: each prayer until the next one starts (Fajr until sunrise; then a gap until Dhuhr)
  const parts = [["fajr", T.fajr, T.sunrise], [null, T.sunrise, T.dhuhr], ["dhuhr", T.dhuhr, T.asr], ["asr", T.asr, T.maghrib], ["maghrib", T.maghrib, T.isha], ["isha", T.isha, T.fajr + 1440]];
  let cur = parts.find(([, a, b]) => m >= a && m < b) || (m < T.fajr ? ["isha", T.isha - 1440, T.fajr] : parts[5]);
  const [k, a, b] = cur, left = Math.max(0, Math.round(b - m)), pct = Math.min(100, Math.max(0, ((m - a) / (b - a)) * 100));
  const order = ["fajr", "dhuhr", "asr", "maghrib", "isha"], nextK = k ? order[(order.indexOf(k) + 1) % 5] : "dhuhr";
  const friday = n.friday && j.jumuah, label = x => (x === "dhuhr" && friday ? "জুমা" : NAMES[x]);
  const jam = k ? (k === "dhuhr" && friday ? toMin(j.jumuah) : jamaatOf(k, T, j)) : null, nextJam = nextK === "dhuhr" && friday ? toMin(j.jumuah) : jamaatOf(nextK, T, j);
  const period = k === "fajr" ? "dawn" : !k || k === "dhuhr" ? "day" : k === "asr" ? "noon" : k === "maghrib" ? "dusk" : "night";
  const city = (CITIES.find(c => c[0] === (j.city || "dhaka")) || CITIES[0])[1];
  const lh = left >= 60 ? `${bnN(Math.floor(left / 60))} ঘ ${bnN(left % 60)} মি` : `${bnN(left)} মি`;
  const go = () => { location.hash = "#dashboard/prayer"; };
  const toJam = jam != null ? Math.round(jam - m) : null;
  return <div className="pbar" data-notr>
    <button type="button" className={`pcard ${period}`} onClick={go} title="নামাজের সময়সূচি">
      <span className="pcard-ico">{period === "night" || period === "dusk" ? <LuMoon /> : <LuSun />}</span>
      <span className="pcard-main"><small>{city} · {bnN(n.day.split("-").reverse().join("/"))}</small>
        <span className="pcard-row"><b>{k ? label(k) : "সূর্যোদয়ের পর"}</b><span className="pcard-time">{k ? hm(a) : hm(T.sunrise)}</span></span>
        <span className={`pcard-track${k && left <= 15 ? " end" : ""}`}><i style={{ width: `${100 - pct}%` }} /></span>
        <small>{k ? `বাকি ${lh}` : `যোহর আসতে ${lh}`} · পরের: <b>{label(nextK)}</b> {hm(T[nextK])}</small></span>
    </button>
    <button type="button" className="pcard jam" onClick={go} title="মসজিদের জামাতের সময়">
      <span className="pcard-main"><small><LuMoonStar /> {`${ofBn(label(k || nextK))} জামাত`}</small>
        {(k ? jam : nextJam) != null
          ? <><span className="pcard-big">{hm(k ? jam : nextJam)}</span><small>{k && toJam != null ? (toJam > 0 ? `জামাত আসতে ${toJam >= 60 ? `${bnN(Math.floor(toJam / 60))} ঘ ` : ""}${bnN(toJam % 60)} মি` : "জামাত হয়ে গেছে") : "মসজিদের সময়"}</small></>
          : <><span className="pcard-big none">—</span><small>সময় দিন</small></>}</span>
    </button>
  </div>;
}

/* who prayed (pressed "আমি নামাজ পড়বো") and who did not, prayer by prayer: for admins and staff, the office and the agents */
const SLOTS = [["fajr", "ফজর"], ["dhuhr", "যোহর"], ["asr", "আসর"], ["maghrib", "মাগরিব"], ["isha", "এশা"]];
const t12 = x => { const [h, m] = x.split(":").map(Number); return bnN(`${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`); };
function WhoPrayed({ T }) {
  const [day, setDay] = React.useState(""), [d, setD] = React.useState(null), [who, setWho] = React.useState("office"), [, tick] = React.useState(0);
  const load = React.useCallback(() => act("prayer.who", { day }, { quiet: true }).then(r => r && !r.error && setD(r)), [day]);
  React.useEffect(() => { setD(null); load(); const i = setInterval(load, 60000); return () => clearInterval(i); }, [load]);
  React.useEffect(() => { const i = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(i); }, []);
  const today = d?.today, cur = d?.day, isToday = cur && cur === today, n = bdNow();
  const shift = k => setDay(new Date(Date.parse((cur || today) + "T00:00:00Z") + k * 864e5).toISOString().slice(0, 10));
  // a prayer counts as missed once its time is over (today: when the next prayer time has started)
  const ends = { fajr: T.sunrise, dhuhr: T.asr, asr: T.maghrib, maghrib: T.isha, isha: 1440 };
  const state = (r, k) => r.done[k] ? "yes" : !isToday ? "no" : n.min >= ends[k] ? "no" : n.min >= T[k] ? "now" : "later";
  const list = d ? d[who] : [], admin = (store.S.users || []).find(x => x.id === store.S.session)?.role === "admin";
  const count = k => list.filter(r => r.done[k]).length;
  const label = cur ? new Date(cur + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }) : "…";
  const fri = cur && new Date(cur + "T00:00:00Z").getUTCDay() === 5;
  return <div className="card mt16 wp">
    <div className="row between wrap"><h3 className="row6" data-notr><LuUsers /> কে নামাজ পড়েছে</h3>
      <div className="mr-seg" role="tablist">{[["office", "অফিস"], ["agents", "এজেন্ট"]].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={who === k} className={who === k ? "on" : ""} onClick={() => setWho(k)} data-notr>{l}<span>{d ? d[k].length : 0}</span></button>)}</div></div>
    <div className="sr-nav mt8"><button type="button" className="btn sm" onClick={() => shift(-1)} disabled={!d}><LuChevronLeft /> Previous day</button>
      <b className="sr-when" data-notr>{isToday ? "আজ · " : ""}{label}</b>
      <button type="button" className="btn sm" onClick={() => shift(1)} disabled={!d || isToday}>Next day <LuChevronRight /></button></div>
    <p className="muted small mt8" data-notr>যারা জামাতের সময় "আমি নামাজ পড়বো" চেপেছে তাদের পাশে ✓, আর যারা বাসায় পড়ে নিজে "পড়েছি" দিয়েছে তাদের পাশে ঘরের চিহ্ন, সাথে সময়; ওয়াক্ত শেষ হয়ে গেলে যারা চাপেনি তাদের পাশে ✗। {admin ? "নামে ক্লিক করলে সেদিন কোন কাজে কত XP পেয়েছে তা দেখা যাবে।" : "নিজের নামে ক্লিক করলে সেদিনের XP দেখা যাবে।"}</p>
    {<Wait ready={!(!d)} className="mt12">{() => (!list.length ? <p className="muted mt12" data-notr>কেউ নেই।</p> :
    <div className="tbl mt8"><table className="wp-tbl"><thead><tr><th data-notr>নাম</th>{SLOTS.map(([k, l]) => <th key={k} data-notr>{k === "dhuhr" && fri ? "জুমা" : l}<small className="num">{bnN(count(k))}/{bnN(list.length)}</small></th>)}</tr></thead>
      <tbody>{list.map(r => <tr key={r.id}>
        <td>{(() => { const inner = <><Avatar name={r.name} src={r.photo} size={30} gold={r.idc?.goldUntil} />{r.idc ? <IdName name={r.name} idc={r.idc} compact title={false} /> : <b data-notr>{r.name}</b>}</>;
          return admin || r.id === store.S.session ? <button type="button" className="xp-link wp-who" onClick={() => openModal("xpDay", { id: r.id })}>{inner}</button> : <span className="wp-who">{inner}</span>; })()}</td>
        {SLOTS.map(([k, l]) => { const s = state(r, k); return <td key={k} className={`wp-c ${s}`} data-l={k === "dhuhr" && fri ? "জুমা" : l}>{s === "yes" ? <span className={`wp-yes${r.done[k].m ? " home" : ""}`} title={r.done[k].m ? "নিজে চিহ্ন দিয়েছে (বাসায়/অন্য কোথাও)" : "জামাতে"}>{r.done[k].m ? <LuHouse /> : <LuCheck />}<small className="num">{t12(r.done[k].t)}</small></span> : s === "no" ? <span className="wp-no" title="পড়েনি"><LuX /></span> : s === "now" ? <span className="wp-now" data-notr>চলছে</span> : <span className="muted">—</span>}</td>; })}
      </tr>)}</tbody></table></div>)}</Wait>}
  </div>;
}

/* admin / staff, under the prayer cards: the prayer headline. Red: this person's own prayers of today whose time is over and
   which they have not marked ("… ফজর ও যোহরের নামাজ আসরের সাথে ক্বাযা পড়ে নিন"). Green: the office people who prayed today,
   by name (never who did not), with a du'a. */
const ORDER5 = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
const andJoin = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ও ${a[a.length - 1]}`;
export function QazaLine({ name }) {
  const S = store.S, j = J(), { T } = useToday(j.city), [, t] = React.useState(0);
  React.useEffect(() => { const i = setInterval(() => t(x => x + 1), 30000); return () => clearInterval(i); }, []);
  if (!S.myJamaat && !S.mySalah) return null;
  const n = bdNow(), m = n.min, done = new Set(S.mySalah || []);
  let qaza = "";
  if (m >= T.fajr) {
    const ends = { fajr: T.sunrise, dhuhr: T.asr, asr: T.maghrib, maghrib: T.isha };
    const missed = ["fajr", "dhuhr", "asr", "maghrib"].filter(k => m >= ends[k] && !done.has(k)).map(k => NAMES[k]);
    if (missed.length) {
      const order = [["isha", T.isha], ["maghrib", T.maghrib], ["asr", T.asr], ["dhuhr", T.dhuhr]], cur = (order.find(([, a]) => m >= a) || ["dhuhr"])[0];
      const curName = cur === "dhuhr" && n.friday && j.jumuah ? "জুমা" : NAMES[cur];
      const list = missed.length === 1 ? ofBn(missed[0]) : `${missed.slice(0, -1).join(", ")} ও ${ofBn(missed[missed.length - 1])}`;
      qaza = `${name || ""} ${list} নামাজ ${ofBn(curName)} সাথে ক্বাযা পড়ে নিন`.trim();
    }
  }
  // who prayed: people with the same prayers in one sentence, most prayers first
  const groups = new Map();
  for (const x of S.officeSalah || []) { const sl = ORDER5.filter(k => x.slots.includes(k)); if (!sl.length) continue; const key = sl.join(","); if (!groups.has(key)) groups.set(key, { sl, names: [] }); groups.get(key).names.push(x.name); }
  const lines = [...groups.values()].sort((a, b) => b.sl.length - a.sl.length).map(g => {
    const nm = g.sl.map(k => k === "dhuhr" && n.friday && j.jumuah ? "জুমা" : NAMES[k]), last = nm.pop();
    return `${andJoin(g.names)} ${nm.length ? `${nm.join(", ")} ও ${ofBn(last)}` : ofBn(last)} নামাজ পড়েছেন`;
  });
  const TX = S.salahText || {}, dua = TX.dua ?? "", miss = qaza ? (TX.lines || []).filter(l => l.to === "missed").map(l => l.text) : [], forAll = (TX.lines || []).filter(l => l.to === "all").map(l => l.text);
  const prayed = lines.length ? `${lines.join("; ")}${dua ? `, ${dua}` : ""}` : "";
  if (!qaza && !prayed && !forAll.length) return null;
  // each headline its own colour, with a sign between them so one is told from the next
  const list = [qaza && ["qz-red", qaza], ...miss.map(t => ["qz-hadith", t]), prayed && ["qz-ok", prayed], ...forAll.map((t, i) => [`qz-all qz-c${i % 5}`, t])].filter(Boolean);
  const items = <>{list.map(([c, t], i) => <React.Fragment key={i}><span className={c}>{t}</span><i className="qz-sep" aria-hidden="true"><LuMoonStar /></i></React.Fragment>)}</>;
  const go = () => { location.hash = "#dashboard/prayer"; };
  return <div className={`wrap qaza${qaza ? "" : " ok"}`} role="status" data-notr>
    <button type="button" className="qaza-in" onClick={go} title="নামাজের সময়সূচি">
      <span className="qaza-lbl"><LuMoonStar /> {qaza ? "ক্বাযা" : "নামাজ"}</span>
      <span className="qaza-view"><span className="qaza-track" style={{ animationDuration: `${Math.max(16, Math.round((qaza.length + miss.join("").length + prayed.length + forAll.join("").length) / 6))}s` }}><span className="qz-set">{items}</span><span className="qz-set" aria-hidden="true">{items}</span></span></span>
    </button>
  </div>;
}

/* admin: the prayer texts — the hadith in the "আমি নামাজ পড়বো" window, the du'a after who prayed, and headline lines */
function SalahTexts() {
  const T0 = store.S.salahText || {}, [open, setOpen] = React.useState(false), [busy, setBusy] = React.useState(false);
  const [v, setV] = React.useState(() => ({ popup: T0.popup || "", dua: T0.dua || "", lines: (T0.lines || []).map(l => ({ ...l })) }));
  const setLine = (i, x) => setV(o => ({ ...o, lines: o.lines.map((l, k) => k === i ? { ...l, ...x } : l) }));
  const save = async () => { setBusy(true); await act("salah.text", v); setBusy(false); };
  return <div className="card mt16 st-card" data-notr>
    <button type="button" className="row between st-toggle" onClick={() => setOpen(!open)} aria-expanded={open}><b className="row6"><LuMoonStar /> নামাজের লেখা (Admin)</b>{open ? <LuChevronLeft style={{ transform: "rotate(-90deg)" }} /> : <LuChevronRight />}</button>
    {open && <>
      <p className="muted small">এগুলো Admin বদলাতে পারবেন। নাম, ওয়াক্ত আর ক্বাযার লেখা নিজে থেকে তৈরি হয়, সেগুলো এখানে নেই।</p>
      <label className="st-f"><span>"আমি নামাজ পড়বো" পপআপের হাদিস</span><textarea rows={5} value={v.popup} onChange={e => setV({ ...v, popup: e.target.value })} /></label>
      <label className="st-f"><span>যারা নামাজ পড়েছেন তাদের নামের পরের দোয়া</span><textarea rows={2} value={v.dua} onChange={e => setV({ ...v, dua: e.target.value })} /></label>
      <div className="st-f"><span>হেডলাইনের অন্যান্য লেখা</span>
        {v.lines.map((l, i) => <div key={l.id || i} className="st-line">
          <textarea rows={3} value={l.text} onChange={e => setLine(i, { text: e.target.value })} aria-label={`Headline ${i + 1}`} />
          <div className="row6"><select value={l.to} onChange={e => setLine(i, { to: e.target.value })} aria-label="কারা দেখবে">
            <option value="missed">যাদের ক্বাযা বাকি</option><option value="all">সবাই</option></select>
            <button type="button" className="btn sm link danger" onClick={() => setV(o => ({ ...o, lines: o.lines.filter((_, k) => k !== i) }))}><LuTrash2 /> মুছুন</button></div>
        </div>)}
        <button type="button" className="btn sm" onClick={() => setV(o => ({ ...o, lines: [...o.lines, { id: "", text: "", to: "all" }] }))}><LuPlus /> নতুন লেখা যোগ করুন</button>
      </div>
      <button type="button" className="btn pri mt10" disabled={busy} onClick={save}><LuSave /> {busy ? "…" : "সেভ করুন"}</button>
    </>}
  </div>;
}

/* admin / staff: when a prayer's time starts, today's prayer chart opens by itself (once per prayer), to tick what was prayed */
export function PrayerChart() {
  const uid = store.S.session, [, tick] = React.useState(0), [shut, setShut] = React.useState("");
  React.useEffect(() => { const t = setInterval(() => tick(x => x + 1), 20000); return () => clearInterval(t); }, []);
  if (!uid || !isOffice() || dueJamaat(uid)) return null;
  const n = bdNow(), { T } = todayTimes(J().city);
  const k = [...ORDER].reverse().find(x => T[x] != null && n.min >= T[x] && n.min < T[x] + 60); if (!k) return null;
  const key = `mam.salahChart.${uid}.${n.day}.${k}`; let seen = shut === key; try { seen = seen || !!localStorage.getItem(key); } catch {}
  if (seen) return null;
  const close = () => { try { localStorage.setItem(key, "1"); } catch {} setShut(key); };
  return <div className="sp-bg" role="presentation" data-notr onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div className="sp-win sp-chart" role="dialog" aria-modal="true" aria-label="আজ কোন ওয়াক্ত পড়েছি">
      <div className="row between"><b className="sp-chart-h">{`${ofBn(NAMES[k])} ওয়াক্ত শুরু হয়েছে`}</b><button type="button" className="btn sm link" onClick={close} aria-label="বন্ধ করুন"><LuX /></button></div>
      <p className="small muted">যে ওয়াক্তগুলো পড়েছেন সেগুলোতে "পড়েছি" চাপুন। এক ওয়াক্ত পড়লে পরের ওয়াক্তে ডাবল XP।</p>
      <MySalah T={T} />
      <div className="row mt10" style={{ justifyContent: "flex-end" }}><button type="button" className="btn pri" onClick={close}><LuCheck /> ঠিক আছে</button></div>
    </div>
  </div>;
}
