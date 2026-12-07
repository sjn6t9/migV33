/* Prayer times (নামাজের সময়সূচি) in the admin / staff and agent panels: today's time of each prayer, worked out for the
   person's city, beside the jamaat time of their own mosque (which they set themselves). From 5 minutes before a jamaat a
   sound plays every 30 seconds until they press "আমি নামাজ পড়বো". */
import React from "react";
import { LuSave, LuVolume2, LuVolumeX, LuMoonStar } from "react-icons/lu";
import { store } from "../store.js";
import { act } from "../actions.js";
import { tone } from "../sound.js";
import { CITIES, PRAYERS, prayerTimes, hm, toMin, bdNow } from "../prayer.js";

const J = () => store.S.myJamaat || {};
const ackKey = (uid, day, p) => `mam.salah.${uid}.${day}.${p}`;
const acked = (uid, day, p) => { try { return !!localStorage.getItem(ackKey(uid, day, p)); } catch { return false; } };
const doAck = (uid, day, p) => { try { localStorage.setItem(ackKey(uid, day, p), "1"); } catch {} };

/** the jamaat that is due now (from 5 minutes before it to 10 minutes after), if not yet answered */
function dueJamaat(uid) {
  const j = J(); if (!uid || j.sound === false) return null;
  const n = bdNow();
  for (const [k, name] of PRAYERS) {
    const key = k === "dhuhr" && n.friday && j.jumuah ? "jumuah" : k, at = toMin(j[key]); if (at == null) continue;
    if (n.min >= at - 5 && n.min <= at + 10 && !acked(uid, n.day, key)) return { key, name: key === "jumuah" ? "জুমার" : name, at, left: Math.ceil(at - n.min), day: n.day };
  }
  return null;
}

/** always on in the panels: the reminder card and its sound */
export function PrayerAlarm() {
  const uid = store.S.session, [, tick] = React.useState(0), last = React.useRef(0);
  React.useEffect(() => { const t = setInterval(() => tick(x => x + 1), 5000); return () => clearInterval(t); }, []);
  const due = dueJamaat(uid);
  React.useEffect(() => { if (!due) return; const nowMs = Date.now(); if (nowMs - last.current >= 30000) { last.current = nowMs; tone("salah"); } });
  if (!due) return null;
  return <div className="salah-alarm" role="alert">
    <LuMoonStar />
    <div><b data-notr>{due.name} নামাজের জামাত {hm(due.at)}</b><span className="small" data-notr>{due.left > 0 ? `আর ${String(due.left).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d])} মিনিট বাকি` : "জামাত শুরু হয়েছে"}</span></div>
    <button className="btn pri" onClick={() => { doAck(uid, due.day, due.key); last.current = 0; tick(x => x + 1); }} data-notr>আমি নামাজ পড়বো</button>
  </div>;
}

/** the menu page: today's times and the jamaat times */
export function PrayerTimes() {
  const j0 = J(), [f, setF] = React.useState(() => ({ fajr: j0.fajr || "", dhuhr: j0.dhuhr || "", asr: j0.asr || "", maghrib: j0.maghrib || "", isha: j0.isha || "", jumuah: j0.jumuah || "", mosque: j0.mosque || "", city: j0.city || "dhaka", sound: j0.sound !== false }));
  const [busy, setBusy] = React.useState(false), [, tick] = React.useState(0);
  React.useEffect(() => { const t = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(t); }, []);
  // today's times from muslimbangla.com (read by the server once a day); worked out here when that site cannot be reached
  const [web, setWeb] = React.useState(null);
  React.useEffect(() => { let on = true; setWeb(null); act("prayer.times", { city: f.city }, { quiet: true }).then(r => { if (on && r?.times) setWeb(r); }); return () => { on = false; }; }, [f.city, bdNow().day]);
  const calc = prayerTimes(new Date(), f.city), T = web ? { ...calc, ...Object.fromEntries(Object.entries(web.times).filter(([, v]) => v != null)) } : calc, n = bdNow();
  const rows = PRAYERS.map(([k, name]) => [k, name, T[k]]);
  const next = rows.find(([, , t]) => t > n.min) || rows[0];
  const save = async () => { setBusy(true); await act("me.jamaat", f); setBusy(false); };
  const city = CITIES.find(c => c[0] === f.city) || CITIES[0];
  return <div className="salah">
    <div className="ec-head"><div><h2 data-notr>নামাজের সময়সূচি</h2><p className="muted small" data-notr>আজকের নামাজের সময় ({city[1]}) এবং আপনার মসজিদের জামাতের সময়। জামাতের ৫ মিনিট আগে থেকে ৩০ সেকেন্ড পর পর সাউন্ড হবে, "আমি নামাজ পড়বো" চাপলে বন্ধ হবে।</p></div></div>
    <div className="card">
      <div className="salah-top"><label className="small" data-notr>শহর <select value={f.city} onChange={e => setF({ ...f, city: e.target.value })}>{CITIES.map(c => <option key={c[0]} value={c[0]}>{c[1]}</option>)}</select></label>
        <span className="muted small" data-notr>সূর্যোদয় {hm(T.sunrise)}</span></div>
      <div className="tbl"><table className="salah-tbl"><thead><tr><th data-notr>ওয়াক্ত</th><th data-notr>শুরুর সময়</th><th data-notr>মসজিদের জামাত</th></tr></thead><tbody>
        {rows.map(([k, name, t]) => <tr key={k} className={next[0] === k ? "next" : ""}>
          <td data-notr><b>{name}</b>{next[0] === k && <span className="salah-next">পরের ওয়াক্ত</span>}</td>
          <td className="num" data-notr>{hm(t)}</td>
          <td><input type="time" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} aria-label={`${name} জামাত`} />{f[k] && <span className="muted small" data-notr> {hm(toMin(f[k]))}</span>}</td>
        </tr>)}
        <tr><td data-notr><b>জুমা</b> <span className="muted small">(শুক্রবার, যোহরের বদলে)</span></td><td className="num" data-notr>{hm(T.dhuhr)}</td>
          <td><input type="time" value={f.jumuah} onChange={e => setF({ ...f, jumuah: e.target.value })} aria-label="জুমার জামাত" />{f.jumuah && <span className="muted small" data-notr> {hm(toMin(f.jumuah))}</span>}</td></tr>
      </tbody></table></div>
      <div className="fgrid mt12">
        <label className="field"><span className="lbl" data-notr>মসজিদের নাম</span><input type="text" value={f.mosque} onChange={e => setF({ ...f, mosque: e.target.value })} maxLength={80} placeholder="যেমন: বায়তুল মোকাররম" data-notr /></label>
        <label className="row6 small" style={{ alignSelf: "end" }}><input type="checkbox" checked={f.sound} onChange={e => setF({ ...f, sound: e.target.checked })} /> {f.sound ? <LuVolume2 /> : <LuVolumeX />} <span data-notr>জামাতের আগে সাউন্ড</span></label>
      </div>
      <div className="row tight mt14"><button className="btn pri" onClick={save} disabled={busy}><LuSave /> <span data-notr>জামাতের সময় সেভ করুন</span></button>
        <button className="btn" onClick={() => tone("salah")} data-notr><LuVolume2 /> সাউন্ড শুনুন</button></div>
      <p className="muted small mt8" data-notr>{web ? <>সময়ের সূত্র: <a href={web.source} target="_blank" rel="noopener noreferrer">muslimbangla.com</a> (আজকের সময়সূচি)।</> : "muslimbangla.com থেকে এখন সময় আনা যায়নি, তাই সময় এখানে হিসাব করা হয়েছে: ইসলামিক ফাউন্ডেশন বাংলাদেশের পদ্ধতি (ফজর ও এশা ১৮°, আসর হানাফি), ১-২ মিনিট পার্থক্য হতে পারে।"} সাউন্ডের জন্য প্যানেলটা খোলা রাখুন এবং একবার পেজে ক্লিক করুন।</p>
    </div>
  </div>;
}
