/* One admin / staff ID's XP for a day, item by item: sign-in, each piece of work, live chat replies, office arrival, prayers.
   Opened by clicking a person (Staff ranking, Accounts, the side menu's own card). Admins see anyone's; staff their own. */
import React from "react";
import { LuChevronLeft, LuChevronRight, LuLogIn, LuBriefcase, LuHand, LuMessagesSquare, LuDoorOpen, LuMoonStar } from "react-icons/lu";
import { store } from "../store.js";
import { act } from "../actions.js";
import { Avatar, IdName, Loader, Wait } from "../ui.jsx";

const ICON = { login: LuLogIn, work: LuBriefcase, manual: LuHand, chat: LuMessagesSquare, office: LuDoorOpen, salah: LuMoonStar };
const bdToday = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
const shift = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const t12 = hm => { if (!hm) return ""; const [h, m] = hm.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };

export function XpDayModal({ id }) {
  const [day, setDay] = React.useState(bdToday()), [d, setD] = React.useState(null), [err, setErr] = React.useState("");
  React.useEffect(() => { let live = true; setD(null); setErr("");
    act("xp.day", { id, day }, { quiet: true }).then(r => { if (!live) return; if (!r || r.error) setErr(r?.error || "Could not load."); else setD(r); });
    return () => { live = false; }; }, [id, day]);
  const u = (store.S.users || []).find(x => x.id === id), today = bdToday();
  const photo = d?.idc?.photo || u?.idc?.photo;
  const label = new Date(day + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const by = {}; for (const i of d?.items || []) by[i.kind] = (by[i.kind] || 0) + i.xp;
  return <div className="xpd">
    <div className="xpd-head"><Avatar name={d?.name || u?.name} src={photo} size={52} gold={d?.idc?.goldUntil} />
      <div>{d?.idc ? <IdName name={d.name} idc={d.idc} /> : <b data-notr>{u?.name || ""}</b>}</div>
      <div className="xpd-total"><b className="num">+{d ? d.total.toLocaleString("en") : "…"}</b><span>XP</span></div></div>
    <div className="sr-nav mt12">
      <button type="button" className="btn sm" onClick={() => setDay(shift(day, -1))}><LuChevronLeft /> Previous day</button>
      <b className="sr-when">{day === today ? "Today · " : day === shift(today, -1) ? "Yesterday · " : ""}{label}</b>
      <button type="button" className="btn sm" disabled={day >= today} onClick={() => setDay(shift(day, 1))}>Next day <LuChevronRight /></button>
    </div>
    {err ? <div className="notice mt12">{err}</div> : <Wait ready={!(!d)} className="mt12">{() => (<>
      {d.items.length > 0 && <div className="xpd-sum mt12">{[["work", "Work"], ["manual", "Manual work"], ["salah", "Prayers"], ["office", "Office"], ["chat", "Live chat"], ["login", "Sign-in"]].filter(([k]) => by[k]).map(([k, l]) =>
        <span key={k} className={`xpd-chip k-${k}`}>{React.createElement(ICON[k])} {l} <b className="num">+{by[k].toLocaleString("en")}</b></span>)}</div>}
      {d.items.length ? <ol className="xpd-list mt12">{d.items.map((i, n) => <li key={n} className={`k-${i.kind}`}>
        <span className="xpd-ic">{React.createElement(ICON[i.kind] || LuBriefcase)}</span>
        <span className="xpd-t num">{t12(i.t)}</span>
        <span className="xpd-w">{i.area && <em>{i.area}</em>}<span data-notr>{i.what}</span></span>
        <b className="xpd-x num">+{i.xp}</b></li>)}</ol>
        : <p className="muted mt12">No XP on this day.</p>}
    </>)}</Wait>}
  </div>;
}
