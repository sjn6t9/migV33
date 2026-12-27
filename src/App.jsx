import { VisaFileForm, WafidImport, WafidBookmarkHelp } from "./dash/Visa.jsx";
import { Headlines } from "./Headlines.jsx";
import { Captcha, captchaOk, resetCaptcha } from "./Captcha.jsx";
import React, { useState, useEffect, useSyncExternalStore } from "react";
import { LuMenu, LuBell, LuCheck, LuMoon, LuSun, LuLanguages, LuLogOut, LuLayoutDashboard, LuLogIn, LuUserPlus, LuSend, LuMailCheck, LuRefreshCw, LuDownload, LuFileText, LuKeyRound, LuWifiOff, LuPhone, LuMail, LuMegaphone, LuCamera, LuSettings2, LuChevronRight, LuMonitor, LuTriangleAlert } from "react-icons/lu";
import { FaWhatsapp, FaFacebookF, FaYoutube, FaLinkedinIn, FaTiktok } from "react-icons/fa6";
import { ChatWidget } from "./Chat.jsx";
import { TeamChatWidget } from "./TeamChat.jsx";
import { ShareJob } from "./Share.jsx";
import { store, subscribe, getVersion, touch, me, user, job, unread, PAGES, fdate, kb, candOf, worker, clPerson, LABEL, CL_STAGES, CL_DOCS , findMember, bdtFmt, balanceOf } from "./store.js";
import { mailUnread } from "./dash/Mail.jsx";
import { PrayerBar, QazaLine } from "./dash/Prayer.jsx";
import { openModal, closeModal, signOut, toast, formData, setClStatus, downloadFile, fileExt, act, afterLogin, readUpload, DOC_TYPES, confirmBox, dashHash, setTab } from "./actions.js";
import { Logo, Toast, ModalFrame, Pill, ClPipe, CardDownload, Avatar, Drawer, Loader, useFinish, MeCard } from "./ui.jsx";
import { CardAdmin, AgentDocsView, DocView, RaimsCard, AGENT_DOCS } from "./dash/shared.jsx";
import { Home, Jobs, JobDetail, Services, About, Blog, Post, Contact, Track, Setup, Team, waLink, VerifyLetterPadPage } from "./pages/Public.jsx";
import { Dashboard } from "./dash/Dashboard.jsx";
import { ClPayForm, ClFixForm } from "./dash/Agent.jsx";
import { MrEntry, MrView, MrAccount, VerifyReceipt, DueReceipt, DueView } from "./dash/Receipts.jsx";
import { SalaryPay, SalaryView, VerifySalary, MrRefund } from "./dash/Accounts.jsx";
import { VerifyStatement } from "./dash/Statements.jsx";
import { StatusCell, ClPayCell, ClPayModal, AgentReceiveModal, ClReturnForm } from "./dash/Admin.jsx";
import { LANGS, getLang, setLang, t, onLang } from "./i18n.js";
import { VisitingCard, VerifyMember, VerifyBody } from "./VCard.jsx";
import { currentTheme, toggleTheme, savedTheme, setTheme } from "./theme.js";
import { SITE } from "./site.js";
import { LuPencil, LuUser, LuBuilding2, LuExternalLink, LuShieldCheck, LuUpload, LuTrash2, LuLock, LuEye, LuEyeOff, LuStamp, LuPlaneTakeoff, LuWallet, LuUsers, LuFileCheck2, LuBadgeCheck } from "react-icons/lu";
import { AgentBookEdit, AgentInfoModal, AgentAliasEdit } from "./dash/AgentBook.jsx";
import { XpDayModal } from "./dash/XpDay.jsx";
import { ContractMaker } from "./dash/ContractMaker.jsx";

let navSeq = 0, dashSeq = -1, dashFromAddr = false; // navSeq counts address changes (link, Back/Forward); dashSeq is the last one applied to the dashboard
function useHash() {
  const [h, setH] = useState(location.hash.slice(1) || "home");
  useEffect(() => {
    const f = () => { navSeq++; setH(location.hash.slice(1) || "home"); store.ui.navOpen = false; touch(); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", f); window.addEventListener("popstate", f);
    return () => { window.removeEventListener("hashchange", f); window.removeEventListener("popstate", f); };
  }, []);
  return h;
}

export default function App() {
  useSyncExternalStore(subscribe, getVersion);
  useEffect(() => onLang(() => touch()), []);
  useWayReturn();
  const h = useHash();
  let page = h, arg = null;
  if (h.startsWith("job-")) { page = "job"; arg = h.slice(4); }
  else if (h.startsWith("post-")) { page = "post"; arg = h.slice(5); }
  else if (h === "setup" || h.startsWith("setup-")) { page = "setup"; arg = h.slice(6); }
  else if (h.startsWith("verify-")) { page = "verify"; arg = h.slice(7); }
  else if (h.startsWith("receipt-")) { page = "receipt"; arg = h.slice(8); }
  else if (h.startsWith("salary-")) { page = "salary"; arg = h.slice(7); }
  else if (h.startsWith("statement-")) { page = "statement"; arg = h.slice(10); }
  else if (h.startsWith("lp-")) { page = "lp"; arg = decodeURIComponent(h.slice(3)); }
  else if (h.startsWith("dashboard/")) { page = "dashboard"; arg = h.slice(10); }
  else if (h === "wafid-import") page = "wafid";
  else if (!PAGES.includes(h) && h !== "dashboard") page = "home";
  const panelSite = SITE.admin ? "admin" : SITE.agent ? "agent" : SITE.employer ? "employer" : null; // admin.<domain>, agent.<domain> or employer.<domain>
  if (panelSite && h.startsWith("handoff-")) { page = "handoff"; arg = h.slice(8); }
  else if (panelSite && !["dashboard", "setup", "job", "post", "verify", "receipt", "salary", "statement", "wafid", "lp"].includes(page)) page = "dashboard"; // the panel opens straight to the dashboard
  // the address names the dashboard section: opening or reloading #dashboard/<section> opens that section
  const u0 = me();
  if (page === "dashboard" && u0 && dashSeq !== navSeq) { dashSeq = navSeq; dashFromAddr = true; if (u0.role in store.ui.tab) { const t = arg || "overview"; if (dashHash() !== (t === "overview" ? "dashboard" : `dashboard/${t}`)) { store.ui.tab[u0.role] = t; if (t !== "post") store.ui.editJob = null; } } }
  useEffect(() => { // a section opened from inside the page (not by the address): put it in the address, so Back and reload work
    if (page !== "dashboard" || !me()) return;
    const want = "#" + dashHash(), fromAddr = dashFromAddr; dashFromAddr = false;
    // the address was just opened and only tidied (e.g. #dashboard/pay → its first section): replace it; a section picked inside the page: a new history step
    if (location.hash !== want) history[location.hash.startsWith("#dashboard") && !fromAddr ? "pushState" : "replaceState"](null, "", want);
  });
  useEffect(() => {
    if (page !== "handoff") return;
    history.replaceState(null, "", "#dashboard"); // the one-time pass leaves the address bar at once
    act("auth.handoff", { token: arg }, { quiet: true }).then(() => window.dispatchEvent(new HashChangeEvent("hashchange")));
  }, [page, arg]);

  // SEO: title + meta description per page (managed from Admin › SEO)
  useEffect(() => {
    const S = store.S; const key = page === "job" ? "jobs" : page === "post" ? "blog" : PAGES.includes(page) ? page : "home";
    const seo = S.seo[key] || S.seo.home || { title: "Mam & Mam Overseas Ltd.", desc: "" };
    let title = seo.title;
    if (page === "job" && job(arg)) title = `${job(arg).title} in ${job(arg).city} | Mam & Mam Overseas Ltd.`;
    if (page === "post") { const p = S.posts.find(x => x.id === arg); if (p) title = `${p.title} | Mam & Mam Overseas Ltd.`; }
    if (page === "dashboard") title = "Dashboard | Mam & Mam Overseas Ltd.";
    if (page === "verify") title = "Verify team member | Mam & Mam Overseas Ltd.";
    if (page === "receipt") title = "Verify money receipt | Mam & Mam Overseas Ltd.";
    if (page === "salary") title = "Verify salary receipt | Mam & Mam Overseas Ltd.";
    if (page === "statement") title = "Verify statement | Mam & Mam Overseas Ltd.";
    document.title = t(title);
    document.querySelector('meta[name="description"]')?.setAttribute("content", seo.desc);
  });

  const boot = useFinish(!!(store.loaded || store.offline)); // the start-up loader runs to 100% before the site appears
  // the start-up screen in the page itself (see scripts/assemble.mjs) shows until the server has answered, then runs to 100% and fades
  const preEl = typeof document !== "undefined" ? document.getElementById("pre") : null;
  const preReady = !!(store.loaded || store.offline) || ["verify", "receipt", "salary", "statement", "handoff", "lp"].includes(page);
  useEffect(() => { if (preReady) window.__preDone?.(); }, [preReady]);
  if (page === "verify") return <><VerifyMember id={arg} /><Toast /></>;
  if (page === "lp") return <><VerifyLetterPadPage no={arg} /><Toast /></>;
  if (page === "receipt") return <><VerifyReceipt token={arg} /><Toast /></>;
  if (page === "salary") return <><VerifySalary token={arg} /><Toast /></>;
  if (page === "statement") return <><VerifyStatement token={arg} /><Toast /></>;
  // until the server has answered, we do not know who is signed in: show a short loading screen, not the sign-in form
  if (preEl && page !== "handoff" && !(store.loaded || store.offline)) return null; // the start-up screen covers the page
  if (!preEl && boot !== "done" && page !== "handoff") return <div className="boot-splash"><Logo size={72} /><Loader size={Math.min(380, window.innerWidth - 60)} finish={boot === "finish"} /></div>;
  if (panelSite) return (
    <>
      <PanelHeader kind={panelSite} dash={!!me() && !["handoff", "setup", "job", "post"].includes(page)} />
      {store.offline && <div className="demo-strip"><div className="wrap"><span><LuWifiOff /> Cannot reach the server. Check your internet connection; the page will work again when it is back.</span></div></div>}
      <main>{page === "handoff" ? <section className="sec"><div className="wrap"><p className="muted">Signing you in…</p></div></section> : page === "setup" && panelSite === "admin" ? <Setup token={arg} /> : page === "job" ? <JobDetail id={arg} /> : page === "post" ? <Post id={arg} /> : page === "wafid" && me() ? <WafidImport /> : me() ? <Dashboard /> : <PanelSignIn kind={panelSite} />}</main>
      <ModalHost />
      {(panelSite === "agent" || panelSite === "employer") && <ChatWidget assistant={false} />}
      {me() && (me().role === "admin" || me().role === "staff") && <TeamChatWidget me={me()} />}
      <Toast />
    </>
  );

  const body = {
    home: <Home />, jobs: <Jobs />, services: <Services />, track: <Track />, team: <Team />, about: <About />, blog: <Blog />, contact: <Contact />,
    dashboard: <Dashboard />, job: <JobDetail id={arg} />, post: <Post id={arg} />, setup: <Setup token={arg} />, wafid: me() ? <WafidImport /> : <Dashboard />
  }[page];
  const navOn = page === "job" ? "jobs" : page === "post" ? "blog" : page;

  return (
    <>
      <Header navOn={navOn} />
      <Headlines />
      {store.offline && <div className="demo-strip"><div className="wrap"><span><LuWifiOff /> Cannot reach the server. Check your internet connection; the page will work again when it is back.</span></div></div>}
      <main>{body}</main>
      <Footer />
      <ModalHost />
      <ChatWidget onAgent={() => openModal("auth", { mode: "register", role: "agent" })} />
      {!SITE.main && me() && (me().role === "admin" || me().role === "staff") && <TeamChatWidget me={me()} />}
      <Toast />
    </>
  );
}

function Header({ navOn }) {
  const u = me(); const ui = store.ui;
  const links = [["home", "Home"], ["jobs", "Jobs"], ["services", "Services"], ["track", "Track/Verify"], ["about", "About"], ["team", "Expert Team"], ["blog", "Blog"], ["contact", "Contact"]];
  const panel = { admin: "Admin panel", staff: "Staff panel", employer: "Employer panel", agent: "Agent panel", candidate: "My dashboard" };
  return (
    <header className="top">
    <div className="utilbar"><div className="wrap"><div className="util-l">
      {store.S.settings.phone ? <a href={`tel:${store.S.settings.phone.replace(/[^\d+]/g, "")}`}><LuPhone /> <span className="num">{store.S.settings.phone}</span></a> : null}
      {store.S.settings.email ? <a className="util-mail" href={`mailto:${store.S.settings.email}`}><LuMail /> {store.S.settings.email}</a> : null}
      <span className="util-lic">Government licensed recruiting agency · RL 1217</span></div><div className="util-r"><AgentBalanceChip /><Prefs /></div></div></div>
    <div className="wrap topbar">
      <button className="btn menu-btn" onClick={() => { ui.navOpen = true; touch(); }} aria-label="Open menu" aria-expanded={!!ui.navOpen}><LuMenu /></button>
      <a className="logo" href="#home" aria-label="Mam & Mam Overseas Ltd. home"><Logo /><div><b>MAM &amp; MAM OVERSEAS LTD.</b><span>Recruiting Licence RL 1217</span></div></a>
      <nav className="main">{links.map(([k, t]) => <a key={k} href={`#${k}`} className={navOn === k ? "on" : ""}>{t}</a>)}</nav>
      <Drawer open={!!ui.navOpen} onClose={() => { ui.navOpen = false; touch(); }} label="Site menu"
        title={<a className="logo drawer-logo" href="#home" onClick={() => { ui.navOpen = false; touch(); }}><Logo size={40} /><div><b>MAM &amp; MAM OVERSEAS LTD.</b><span>Recruiting Licence RL 1217</span></div></a>}>
        <nav className="drawer-nav">{links.map(([k, t]) => <a key={k} href={`#${k}`} className={navOn === k ? "on" : ""} onClick={() => { ui.navOpen = false; touch(); }}>{t}</a>)}
          {u && <a href="#dashboard" className={navOn === "dashboard" ? "on" : ""} onClick={() => { ui.navOpen = false; touch(); }}><LuLayoutDashboard /> {panel[u.role]}</a>}</nav>
        {(store.S.settings.phone || store.S.settings.email) && <div className="drawer-contact">
          {store.S.settings.phone && <a href={`tel:${store.S.settings.phone.replace(/[^\d+]/g, "")}`}><LuPhone /> <span className="num">{store.S.settings.phone}</span></a>}
          {store.S.settings.email && <a href={`mailto:${store.S.settings.email}`}><LuMail /> {store.S.settings.email}</a>}</div>}
        <p className="drawer-lic">Government licensed recruiting agency · RL 1217</p>
      </Drawer>
      <div className="acct">
        {u ? <>
          <a className="btn sm pri" href="#dashboard"><LuLayoutDashboard /> {panel[u.role]}</a>
          {["admin", "staff", "agent"].includes(u.role) && <MailBtn key={"m" + u.id} u={u} />}<NotifBell key={u.id} u={u} />
          <button className="btn sm" onClick={() => openModal("password")} aria-label="Change password" title="Change password"><LuKeyRound /></button>
          <button className="btn sm" onClick={signOut} aria-label="Sign out" title="Sign out"><LuLogOut /><span className="hide-lg">Sign out</span></button>
        </> : <>
          <a className="btn sm acc" href="#jobs"><LuSend /> Apply now</a>
          <button className="btn sm" onClick={() => openModal("auth", { mode: "login" })}><LuLogIn /> Sign in</button>
        </>}
      </div>
    </div></header>
  );
}

/* bell in the header: unread count and the latest notifications */
/* notification sound for admin / staff: a short chime, repeated every 5 seconds until the bell is clicked */
let AC = null;
const unlockAudio = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch {} };
if (typeof window !== "undefined") ["pointerdown", "keydown", "touchstart"].forEach(ev => window.addEventListener(ev, unlockAudio, { passive: true }));
/* the notification sound: a soft three-note message chime (like a phone's message tone), with a bell-like overtone */
function chime() {
  try {
    unlockAudio(); if (!AC || AC.state !== "running") return; const t = AC.currentTime;
    const out = AC.createGain(); out.gain.value = 0.55; out.connect(AC.destination);
    [[1174.66, 0], [1567.98, 0.12], [2349.32, 0.24]].forEach(([f, d], k) => {
      for (const [mul, vol, type] of [[1, 0.42, "sine"], [2, 0.08, "sine"], [3.01, 0.035, "triangle"]]) {
        const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f * mul;
        const len = k === 2 ? 1.1 : 0.55;
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(vol, t + d + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
        o.connect(g).connect(out); o.start(t + d); o.stop(t + d + len + 0.05);
      }
    });
  } catch {}
}
/* admin / staff: only these notices ring — a file approved, or something waiting for approval / for you to confirm */
const RINGS = /\bapproved\b|approval|asks you to confirm|lets you confirm|open approvals|waiting for you to confirm/i;
const ackKey = uid => `mam.bellAck.${uid}`;
const getAck = uid => { try { return localStorage.getItem(ackKey(uid)); } catch { return null; } };
const setAck = (uid, at) => { try { localStorage.setItem(ackKey(uid), at || ""); } catch {} };
/* where a notification leads: the panel page it is about (read from its text) */
store.notifTab = (t, r) => notifTab(t, r); // the menu uses it for its New marks
function notifTab(text, role) {
  const t = String(text || ""), staff = role === "admin" || role === "staff";
  const R = [
    [/New BMET clearance application|Clearance applications/i, staff ? "apps" : "clearance"],
    [/BMET clearance|clearance card|Clearance status|EC Ref|IC No|RAIMS/i, "clearance"],
    [/^New mail from/i, "mail"],
    [/personal account/i, staff ? "personal" : "overview"],
    [/asks you to confirm|money with you|Money with me|gave BDT .* to the office/i, staff ? "mymoney" : "overview"],
    [/salary/i, staff ? "mysalary" : "overview"],
    [/Money receipt|receipt/i, staff ? "receipts" : role === "agent" ? "account" : "overview"],
    [/payment|Payment|BDT|৳|due|Due/, staff ? "ledger" : role === "agent" ? "account" : "overview"],
    [/ticket|PNR|flight/i, "tickets"],
    [/visa|MOFA/i, staff ? "visa" : "overview"],
    [/office IP|network|attendance/i, staff ? "attendance" : "overview"],
    [/job|application/i, staff ? (/live|approved|moderation/i.test(t) ? "jobs" : "apps") : role === "agent" ? "jobs" : "applications"],
    [/account has been approved|Welcome|earlier records/i, "overview"],
  ];
  return (R.find(([re]) => re.test(t)) || [0, "overview"])[1];
}
/* mail sound: three soft rising notes, unlike the bell's chime */
function mailChime() {
  try {
    unlockAudio(); if (!AC || AC.state !== "running") return; const t = AC.currentTime;
    [[659.3, 0], [880, 0.12], [1174.7, 0.24]].forEach(([f, d]) => {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.3, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.35);
      o.connect(g).connect(AC.destination); o.start(t + d); o.stop(t + d + 0.4);
    });
  } catch {}
}
const mailAckKey = uid => `mam.mailAck.${uid}`;
/* mail button beside the bell: unread mail count; a sound when new mail comes in (repeated for the office until it is opened) */
function MailBtn({ u }) {
  const office = u.role === "admin" || u.role === "staff";
  const L = (store.S.mail || []).filter(m => (office ? m.dir === "in" && !m.readOffice : m.dir === "out" && !m.readAgent));
  const n = mailUnread(office), newest = L.reduce((a, m) => (m.at > a ? m.at : a), "");
  const [ack, setAckS] = useState(() => { try { const a = localStorage.getItem(mailAckKey(u.id)); if (a == null) { localStorage.setItem(mailAckKey(u.id), newest); return newest; } return a; } catch { return newest; } });
  const ringing = !!newest && newest > (ack || "");
  useEffect(() => { if (!ringing) return; mailChime(); if (!office) return; const t = setInterval(mailChime, 8000); return () => clearInterval(t); }, [ringing, newest]);
  const open = () => { try { localStorage.setItem(mailAckKey(u.id), newest); } catch {} setAckS(newest); setTab(u.role, "mail"); };
  return <button type="button" className={`btn sm bell-btn mail-btn${ringing ? " ringing" : ""}`} onClick={open} aria-label={n ? `Mail, ${n} unread` : "Mail"} title="Mail"><LuMail />{n > 0 && <span className="count">{n > 99 ? "99+" : n}</span>}</button>;
}
function NotifBell({ u }) {
  const [pos, setPos] = useState(null); const ref = React.useRef(null);
  const N = store.S.notifications.filter(n => n.uid === u.id).slice(0, 40); const n = N.filter(x => !x.read).length;
  const staff = u.role === "admin" || u.role === "staff", newest = N.find(x => !x.read && !/^New mail from/i.test(x.text) && (x.ring || (staff && RINGS.test(x.text))))?.at || ""; // office: approvals only; agents: notices that ring (e.g. an application back to them)
  const [ack, setAckS] = useState(() => { const a = getAck(u.id); if (a == null) { setAck(u.id, newest); return newest; } return a; });
  const ringing = !!newest && newest > (ack || "");
  useEffect(() => { if (!ringing) return; chime(); const t = setInterval(chime, 30000); return () => clearInterval(t); }, [ringing, newest]); // every 30 s until the bell is pressed
  const stopRing = () => { const at = N[0]?.at || newest; setAck(u.id, at); setAckS(at); };
  useEffect(() => {
    if (!pos) return;
    const off = e => { if (ref.current && !ref.current.contains(e.target)) setPos(null); };
    const esc = e => { if (e.key === "Escape") setPos(null); };
    const re = () => setPos(null);
    document.addEventListener("mousedown", off); document.addEventListener("keydown", esc); window.addEventListener("resize", re);
    return () => { document.removeEventListener("mousedown", off); document.removeEventListener("keydown", esc); window.removeEventListener("resize", re); };
  }, [pos]);
  const toggle = e => { stopRing(); if (pos) return setPos(null); const r = e.currentTarget.getBoundingClientRect(), w = Math.min(380, window.innerWidth - 16); setPos({ top: r.bottom + 8, left: Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)), width: w }); };
  return <div className="bell" ref={ref}>
    <button className={`btn sm bell-btn${ringing ? " ringing" : ""}`} onClick={toggle} aria-label={n ? `Notifications, ${n} new` : "Notifications"} title="Notifications" aria-expanded={!!pos}><LuBell />{n > 0 && <span className="count">{n > 99 ? "99+" : n}</span>}</button>
    {pos && <div className="bell-pop" style={pos} role="dialog" aria-label="Notifications">
      <div className="bell-head"><b>Notifications</b><button className="btn sm link" disabled={!n} onClick={() => act("notif.readAll", {}, { quiet: true })}><LuCheck /> Mark all read</button></div>
      <div className="bell-list">{N.length ? N.map(x => <button type="button" key={x.id} className={`bell-item${x.read ? "" : " new"}`} onClick={() => { setPos(null); if (!x.read) act("notif.read", { id: x.id }, { quiet: true }); setTab(u.role, notifTab(x.text, u.role)); }}><span className="bell-dot" /><div><div>{x.text}</div><div className="muted small">{fdate(x.at)}</div></div><LuChevronRight className="bell-go" /></button>)
        : <p className="muted small bell-empty">No notifications.</p>}</div>
    </div>}
  </div>;
}

/* the separate panels: admin.<domain> and agent.<domain> */
function PanelHeader({ kind, dash }) {
  const u = me(), ext = kind === "agent" || kind === "employer", label = kind === "agent" ? "Agent panel" : kind === "employer" ? "Employer panel" : "Admin panel";
  return (
    <header className={`top admin-top${ext ? " agent-top" : ""}`}>
      <div className="utilbar"><div className="wrap"><div className="util-l"><span className="util-lic"><LuShieldCheck /> {label} · Mam &amp; Mam Overseas Ltd.</span></div>
        {ext ? <Prefs /> : <div className="prefs panel-tools">{/* admin / staff: language is in Settings */}
          {SITE.main && <a className="btn sm icon" href={SITE.main} target="_blank" rel="noopener noreferrer" aria-label="View website" title="View website"><LuExternalLink /></a>}
          {u && ["admin", "staff", "agent"].includes(u.role) && <MailBtn key={"m" + u.id} u={u} />}{u && <NotifBell key={u.id} u={u} />}
          <ThemeBtn /></div>}</div></div>
      <div className="wrap topbar">
        {dash && <button className="btn menu-btn panel-menu" onClick={() => { store.ui.railOpen = true; touch(); }} aria-label="Open menu" aria-expanded={!!store.ui.railOpen}><LuMenu /></button>}
        <a className="logo" href="#dashboard" aria-label={`${label} home`}><Logo /><div><b>MAM &amp; MAM OVERSEAS LTD.</b><span>{label}</span></div></a>
        {u && ["admin", "staff", "agent"].includes(u.role) && <PrayerBar />}
        {ext && <div className="acct">
          {SITE.main && <a className="btn sm" href={SITE.main} target="_blank" rel="noopener noreferrer"><LuExternalLink /> <span className="hide-sm">View website</span></a>}
          {u && <>
            {["admin", "staff", "agent"].includes(u.role) && <MailBtn key={"m" + u.id} u={u} />}<NotifBell key={u.id} u={u} />
            {ext && <>{/* admin and staff change the password and log out from Settings, at the bottom of the menu */}
              <button className="btn sm mob-only" onClick={() => openModal("password")} aria-label="Change password" title="Change password"><LuKeyRound /></button>
              <button className="btn sm mob-only" onClick={SITE.main ? agentSignOut : signOut} aria-label="Sign out" title="Sign out"><LuLogOut /><span className="hide-lg">Sign out</span></button></>}
            <ProfileMenu u={u} kind={kind} />
          </>}
        </div>}
        {!ext && u && <div className="acct"><ProfileMenu u={u} kind={kind} /></div>}
      </div>
      {u && ["admin", "staff"].includes(u.role) && <QazaLine name={u.name} />}
    </header>
  );
}

/* panel header, right: the profile button. Admin / staff: the ID card (picture from Expert Team, name, level, XP);
   agents: their picture, which they can change. Below: Day / Night / System, Language, Settings and Log out. */
function ProfileMenu({ u, kind }) {
  const [open, setOpen] = React.useState(false), [busy, setBusy] = React.useState(false), [, setN] = React.useState(0), ref = React.useRef(null);
  React.useEffect(() => { if (!open) return; const f = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; const k = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", f); document.addEventListener("keydown", k); return () => { document.removeEventListener("pointerdown", f); document.removeEventListener("keydown", k); }; }, [open]);
  const ext = kind === "agent" || kind === "employer", office = !ext && !!u.idc;
  // office IDs show the picture from Expert Team (the same as on the ID card); agents their own picture
  const src = office ? (u.idc.photo || (store.S.team || []).find(m => m.id === u.memberId)?.photo?.data || "") : u.photo?.id ? `/api/files/${u.photo.id}` : "";
  const pick = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; if (!/^image\//.test(f.type)) return toast("Choose a photo (JPG or PNG).");
    setBusy(true); try { await act("me.photo", { file: await readUpload(f, { imageMax: 600 }) }); } catch (err) { toast(err.message); } setBusy(false); };
  const sub = kind === "agent" ? u.agent?.business || "Agent" : kind === "employer" ? u.company?.name || "Employer" : u.role === "admin" ? "Admin" : u.title || "Staff";
  const out = ext ? (SITE.main ? agentSignOut : signOut) : signOut;
  const theme = savedTheme(), l = getLang();
  return <div className="prof" ref={ref}>
    <button className="prof-btn" onClick={() => setOpen(o => !o)} aria-haspopup="menu" aria-expanded={open} aria-label="Profile" title="Profile"><Avatar name={u.name} src={src} size={36} gold={office ? u.idc.goldUntil : u.goldUntil} /></button>
    {open && <div className="prof-pop" role="menu">
      {office ? <div className="prof-id" onClick={e => { if (e.target.closest("button")) setOpen(false); }}><MeCard /></div> : <>
        <div className="prof-head"><Avatar name={u.name} src={src} size={72} gold={u.goldUntil} /><div><b data-notr>{u.name}</b><span className="muted small" data-notr>{sub}</span></div></div>
        <label className={`btn sm prof-item${busy ? " disabled" : ""}`}><LuCamera /> {busy ? "Saving…" : "Change Profile Picture"}<input type="file" accept="image/*" hidden onChange={pick} disabled={busy} /></label>
        {src && <button className="btn sm link danger prof-item" onClick={() => act("me.photo", { remove: true })}><LuTrash2 /> Remove picture</button>}
        {kind === "agent" && (() => { const miss = AGENT_DOCS.filter(([k]) => !u.agent?.docs?.[k]); return miss.length ? <div className="prof-warn" role="alert"><LuTriangleAlert /><div><b>Documents not uploaded</b><span>Upload these to complete your agent profile:</span><span className="prof-miss">{miss.map(x => <i key={x[0]}>{x[1]}</i>)}</span>
          <button type="button" className="btn sm prof-warn-btn" onClick={() => { setOpen(false); setTab("agent", "profile"); }}><LuUpload /> Upload documents</button></div></div> : null; })()}</>}
      <hr />
      <div className="prof-row"><span className="prof-lbl">{theme === "dark" ? <LuMoon /> : theme === "light" ? <LuSun /> : <LuMonitor />} Theme</span>
        <div className="prof-seg" role="radiogroup" aria-label="Theme">{[["light", "Day", LuSun], ["dark", "Night", LuMoon], ["", "System", LuMonitor]].map(([v, lb, I]) =>
          <button key={lb} type="button" role="radio" aria-checked={theme === v} className={theme === v ? "on" : ""} onClick={() => { setTheme(v); setN(n => n + 1); }}><I /> {lb}</button>)}</div></div>
      <label className="prof-row"><span className="prof-lbl"><LuLanguages /> Language</span>
        <select value={l} aria-label="Language" data-notr onChange={async e => { const ok = await setLang(e.target.value); if (!ok) toast("The language could not be loaded. Check your connection and try again."); setN(n => n + 1); }}>
          {LANGS.map(x => <option key={x.code} value={x.code}>{x.name}</option>)}</select></label>
      <hr />
      {ext ? <button className="btn sm prof-item" onClick={() => { setOpen(false); openModal("password"); }}><LuSettings2 /> Settings · change password</button>
        : <button className="btn sm prof-item" onClick={() => { setOpen(false); setTab(u.role, "mysettings"); }}><LuSettings2 /> Settings</button>}
      <button className="btn sm prof-item prof-out" onClick={() => { setOpen(false); out(); }}><LuLogOut /> Log out</button>
    </div>}
  </div>;
}
/* agents came from the public site, so signing out of the agent panel takes them back to its home page */
async function agentSignOut() {
  const r = await act("auth.logout", {}, { quiet: true });
  if (r) location.href = `${SITE.main}/#home`;
}

function PanelSignIn({ kind }) {
  const busy = store.ui.busy; const agent = kind === "agent", emp = kind === "employer";
  const [show, setShow] = useState(false), [caps, setCaps] = useState(false), [reg, setReg] = useState(false);
  // a new agent registers right here on the agent panel (no trip to the main website)
  const register = async e => {
    const [d] = formData(e);
    if (d.pass !== d.pass2) return toast("Passwords do not match. Type the same password in both fields.");
    if (!captchaOk(d)) return;
    const r = await act("auth.register", { ...d, role: emp ? "employer" : "agent" }, { quiet: true }); resetCaptcha();
    if (!r) return;
    if (emp) { store.ui.tab.employer = "company"; toast("Account created. The agency will approve it soon."); afterLogin(r); return; }
    store.ui.tab.agent = "profile";
    // a 6-digit code goes to the agent's email; the account is made once the code is entered
    if (r.verify) { openModal("verify", { uid: r.verify, email: r.email, sent: r.sent, code: r.code }); return; }
    toast("Account created. The agency will approve it soon."); afterLogin(r);
  };
  const login = async e => {
    const [d] = formData(e);
    if (!captchaOk(d)) return;
    const r = await act("auth.login", { email: d.email, pass: d.pass, captcha: d.captcha }); resetCaptcha();
    if (r?.otp) { openModal("otp", { otp: r.otp, email: r.email, code: r.code }); return; }
    if (r?.verify) { toast(r.msg); openModal("verify", { uid: r.verify, email: r.email }); return; } // registered but the email code was never entered
    if (r) afterLogin(r);
  };
  const points = emp ? [[LuBuilding2, "Your company profile and verification"], [LuPlaneTakeoff, "Post jobs with the demand letter and papers"], [LuUsers, "Applicants for your jobs, step by step"]]
    : agent
    ? [[LuStamp, "BMET clearance applications and Pre EC Check"], [LuUsers, "Your workers, files and job applications"], [LuWallet, "Payments, account balance and money receipts"]]
    : [[LuFileCheck2, "BMET clearance, passports and visa files"], [LuUsers, "Agents, staff and office work"], [LuWallet, "Payments, receipts and statements"]];
  const capsKey = e => setCaps(!!e.getModifierState?.("CapsLock"));
  return (
    <section className="signin-wrap"><div className="signin">
      <aside className="signin-side">
        <div className="signin-brand"><span className="signin-logo"><Logo size={52} /></span><div><b>MAM &amp; MAM OVERSEAS LTD.</b><span>Government licensed recruiting agency · RL 1217</span></div></div>
        <div className="signin-pitch"><span className="signin-tag">{emp ? <><LuBuilding2 /> Employer panel</> : agent ? <><LuPlaneTakeoff /> Agent panel</> : <><LuShieldCheck /> Admin panel</>}</span>
          <h2>{emp ? "Hire Bangladeshi workers through a licensed agency." : agent ? "Everything for your workers, in one place." : "Run the agency's work from one place."}</h2>
          <ul>{points.map(([I, l]) => <li key={l}><span><I /></span>{l}</li>)}</ul></div>
        <p className="signin-foot"><LuBadgeCheck /> Licensed by the Government of Bangladesh · RL 1217</p>
      </aside>
      {(agent || emp) && reg ? <form className="signin-form" onSubmit={register} key="reg">
        <div className="signin-mlogo"><Logo size={56} /></div>
        <h1>{emp ? "Register your company" : "Create an agent account"}</h1>
        <p className="muted">{emp ? "The agency checks and approves new employer accounts." : "Register your office. The agency checks and approves new agent accounts."}</p>
        <label className="signin-f"><span>Full name</span><div className="signin-in"><LuUser aria-hidden="true" /><input type="text" name="name" required autoFocus autoComplete="name" placeholder="Your full name" /></div></label>
        {emp ? <>
        <label className="signin-f"><span>Company name</span><div className="signin-in"><LuBuilding2 aria-hidden="true" /><input type="text" name="company" required autoComplete="organization" placeholder="Your company" /></div></label>
        <label className="signin-f"><span>Mobile number</span><div className="signin-in"><LuPhone aria-hidden="true" /><input type="tel" name="ephone" autoComplete="tel" placeholder="+966 5x xxx xxxx" inputMode="tel" /></div></label></> : <>
        <label className="signin-f"><span>Business / office name</span><div className="signin-in"><LuBuilding2 aria-hidden="true" /><input type="text" name="business" required autoComplete="organization" placeholder="e.g. Malek Travels" /></div></label>
        <label className="signin-f"><span>Mobile number</span><div className="signin-in"><LuPhone aria-hidden="true" /><input type="tel" name="aphone" required autoComplete="tel" placeholder="01XXXXXXXXX" inputMode="tel" /></div></label></>}
        <label className="signin-f"><span>Email</span><div className="signin-in"><LuMail aria-hidden="true" /><input type="email" name="email" required autoComplete="email" placeholder="name@example.com" inputMode="email" /></div></label>
        <div className="signin-two">
          <label className="signin-f"><span>Password</span><div className="signin-in"><LuLock aria-hidden="true" /><input type={show ? "text" : "password"} name="pass" minLength={6} required autoComplete="new-password" placeholder="Min. 6 characters" />
            <button type="button" className="signin-eye" onClick={() => setShow(x => !x)} aria-label={show ? "Hide password" : "Show password"} title={show ? "Hide password" : "Show password"}>{show ? <LuEyeOff /> : <LuEye />}</button></div></label>
          <label className="signin-f"><span>Confirm password</span><div className="signin-in"><LuLock aria-hidden="true" /><input type={show ? "text" : "password"} name="pass2" minLength={6} required autoComplete="new-password" placeholder="Type it again" /></div></label>
        </div>
        <Captcha action="register" />
        <button className="btn pri signin-btn" type="submit" disabled={busy}>{busy ? <span className="boot-dots sm"><i /><i /><i /></span> : <><LuUserPlus /> {emp ? "Create employer account" : "Create agent account"}</>}</button>
        <p className="muted small signin-alt">Already have an account? <a href="#" onClick={e => { e.preventDefault(); setReg(false); }}>Sign in</a></p>
      </form> :
      <form className="signin-form" onSubmit={login} key="login">
        <div className="signin-mlogo"><Logo size={56} /></div>
        <h1>{emp ? "Employer sign in" : agent ? "Agent sign in" : "Welcome back"}</h1>
        <p className="muted">{emp ? "Sign in with your registered employer account." : agent ? "Sign in with your registered agent account." : "For the agency's admin and staff only."}</p>
        <label className="signin-f"><span>{agent || emp ? "Email" : "Email or username"}</span><div className="signin-in"><LuMail aria-hidden="true" /><input type={agent || emp ? "email" : "text"} name="email" required autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus placeholder={agent || emp ? "name@example.com" : "name@example.com or username"} inputMode="email" /></div></label>
        <label className="signin-f"><span>Password</span><div className="signin-in"><LuLock aria-hidden="true" /><input type={show ? "text" : "password"} name="pass" required autoComplete="current-password" placeholder="Your password" onKeyUp={capsKey} onKeyDown={capsKey} />
          <button type="button" className="signin-eye" onClick={() => setShow(x => !x)} aria-label={show ? "Hide password" : "Show password"} title={show ? "Hide password" : "Show password"}>{show ? <LuEyeOff /> : <LuEye />}</button></div>
          {caps && <em className="signin-caps">Caps Lock is on.</em>}</label>
        <Captcha action="login" />
        <button className="btn pri signin-btn" type="submit" disabled={busy}>{busy ? <span className="boot-dots sm"><i /><i /><i /></span> : <><LuLogIn /> Sign in</>}</button>
        <p className="signin-safe"><LuShieldCheck /> You stay signed in on this device for 30 days, or until you sign out.</p>
        {(agent || emp || SITE.main) && (agent || emp
          ? <p className="muted small signin-alt">{emp ? "New employer?" : "New agent?"} <a href="#" onClick={e => { e.preventDefault(); setReg(true); }}>{emp ? "Register your company" : "Create an agent account"}</a></p>
          : <p className="muted small signin-alt">Job seeker, employer or agent? <a href={SITE.main}>Go to the website</a></p>)}
      </form>}
    </div></section>
  );
}

function ThemeBtn() {
  const [, setN] = useState(0); const dark = currentTheme() === "dark";
  return <button className="btn sm icon" onClick={() => { toggleTheme(); setN(n => n + 1); }} aria-label={dark ? "Day mode" : "Night mode"} title={dark ? "Day mode" : "Night mode"}>{dark ? <LuSun /> : <LuMoon />}</button>;
}
/* agent: what they owe the agency (Due) or their advance (Balance), next to the language button; opens Payment history */
function AgentBalanceChip() {
  const u = me(); if (u?.role !== "agent" || !store.S.ledger) return null;
  const bal = balanceOf(u.id); if (!bal) return null;
  const due = bal > 0;
  return <button type="button" className={`bal-chip ${due ? "due" : "adv"}`} onClick={() => setTab("agent", "account")} title="Payment history">
    <span>{due ? "Due" : "Balance"}</span><b className="num" data-notr>{`৳ ${Math.abs(bal).toLocaleString("en-US")}`}</b></button>;
}
function Prefs() {
  const [, setN] = useState(0); const dark = currentTheme() === "dark"; const l = getLang();
  return (
    <div className="prefs">
      <label className="langsel" title="Language" data-notr>
        <LuLanguages aria-hidden="true" />
        <select value={l} aria-label="Language" onChange={async e => { const ok = await setLang(e.target.value); if (!ok) toast("The language could not be loaded. Check your connection and try again."); setN(n => n + 1); }}>
          {LANGS.map(x => <option key={x.code} value={x.code}>{x.name}</option>)}
        </select>
      </label>
      <button className="btn sm icon" onClick={() => { toggleTheme(); setN(n => n + 1); }} aria-label={dark ? "Day mode" : "Night mode"} title={dark ? "Day mode" : "Night mode"}>{dark ? <LuSun /> : <LuMoon />}</button>
    </div>
  );
}

function Footer() {
  const s = store.S.settings; const staffView = ["admin", "staff"].includes(me()?.role); const V = ({ v }) => (v ? v : <span className="unset">Not set yet (Admin › Settings)</span>);
  const reg = role => e => { e.preventDefault(); openModal("auth", { mode: "register", role }); };
  return (
    <footer className="bot"><div className="wrap">
      <div className="cols">
        <div><Logo size={84} className="foot-logo" /><h4>MAM &amp; MAM OVERSEAS LTD.</h4><p className="muted">Licensed recruiting agency<br />Recruiting Licence No. <b className="num ink">RL 1217</b></p>
          <div className="social">{[[s.whatsapp && waLink(s.whatsapp), FaWhatsapp, "WhatsApp"], [s.social?.facebook, FaFacebookF, "Facebook"], [s.social?.youtube, FaYoutube, "YouTube"], [s.social?.linkedin, FaLinkedinIn, "LinkedIn"], [s.social?.tiktok, FaTiktok, "TikTok"]]
            .filter(([h]) => h).map(([h, I, l]) => <a key={l} href={h} target="_blank" rel="noopener noreferrer" aria-label={l} title={l}><I /></a>)}</div></div>
        <div><h4>For job seekers</h4><ul><li><a href="#jobs">Browse jobs</a></li><li><a href="#" onClick={reg("candidate")}>Create profile &amp; upload CV</a></li><li><a href="#track">Track your file</a></li><li><a href="#blog">Guides &amp; checklists</a></li></ul></div>
        <div><h4>For employers</h4><ul><li><a href="#services">Recruitment services</a></li><li><a href="#team">Our expert team</a></li><li><a href="#" onClick={reg("employer")}>Register your company</a></li><li><a href="#contact">Send a demand</a></li><li><a href="/company-profile" target="_blank" rel="noopener">Company profile</a></li></ul></div>
        <div><h4>For agents</h4><ul><li><a href="#" onClick={reg("agent")}>Register as an agent</a></li><li><a href="#" onClick={e => { e.preventDefault(); openModal("auth", { mode: "login" }); }}>Agent sign-in</a></li><li className="muted">BMET clearance &amp; job applications</li></ul></div>
        <div><h4>Contact</h4><ul>{(s.phone || staffView) && <li>Phone: <V v={s.phone} /></li>}{(s.email || staffView) && <li>Email: <V v={s.email} /></li>}{(s.address || staffView) && <li><V v={s.address} /></li>}<li className="muted">{s.hours}</li><li><a href="#contact">Send us a message →</a></li></ul></div>
      </div>
      <p className="muted small mt24">© {new Date().getFullYear()} Mam &amp; Mam Overseas Ltd. · RL 1217 · All rights reserved. <a href="/privacy.html" target="_blank" rel="noopener">Privacy policy</a></p>
    </div></footer>
  );
}

/* ---------------- modals ---------------- */
function ModalHost() {
  const m = store.ui.modal; if (!m) return null;
  const close = closeModal;
  return (
    <ModalFrame onClose={close} wide={m.type === "contract" || m.type === "docView" || m.type === "dueView" || m.type === "share" || m.type === "vcard" || m.type === "mrEntry" || m.type === "dueReceipt" || m.type === "mrView" || m.type === "mrAccount" || m.type === "salaryPay" || m.type === "salaryView" || m.type === "visaFile"} className={m.type === "memberCheck" ? "modal-verify" : ""}>
      {m.type === "confirm" && <>
        <h3>Please confirm</h3><p className="confirm-msg" style={{ whiteSpace: "pre-line" }}>{m.msg}</p>
        <div className="row wrap"><button className="btn pri" autoFocus onClick={() => { closeModal(); m.onYes(); }}>{m.yes}</button>{m.alt && <button className="btn" onClick={() => { closeModal(); m.alt.onClick(); }}>{m.alt.label}</button>}<button className="btn" onClick={close}>Cancel</button></div>
      </>}
      {m.type === "auth" && <Auth mode={m.mode} role={m.role || "candidate"} />}
      {m.type === "cand" && <CandidateCard aid={m.aid} />}
      {m.type === "verify" && <VerifyEmail uid={m.uid} email={m.email} sent={m.sent} code={m.code} />}
      {m.type === "otp" && <LoginCode otp={m.otp} email={m.email} code={m.code} />}
      {m.type === "password" && <ChangePassword />}
      {m.type === "share" && <ShareJob jobId={m.jobId} />}
      {m.type === "vcard" && <VisitingCard teamId={m.teamId} />}
      {m.type === "memberCheck" && <VerifyBody m={findMember(m.key)} onClose={close} />}
      {m.type === "agentdocs" && user(m.uid) && <AgentDocsView u={user(m.uid)} />}
      {m.type === "clearance" && <ClearanceCard cid={m.cid} admin={m.admin} />}
      {m.type === "agentReceive" && <AgentReceiveModal agentId={m.agentId} book={m.book} />}
      {m.type === "clPayCheck" && <ClPayModal cid={m.cid} lid={m.lid} />}
      {m.type === "clPay" && <ClPayForm cid={m.cid} />}
      {m.type === "clFix" && <ClFixForm cid={m.cid} />}
      {m.type === "clReturn" && <ClReturnForm cid={m.cid} />}
      {m.type === "wafidHelp" && <WafidBookmarkHelp />}
      {m.type === "visaFile" && <VisaFileForm key={m.id || "new"} id={m.id} />}
      {m.type === "agentBook" && <AgentBookEdit id={m.id} />}
      {m.type === "agentInfo" && <AgentInfoModal k={m.k} id={m.id} />}
      {m.type === "xpDay" && <XpDayModal id={m.id} />}
      {m.type === "agentAlias" && <AgentAliasEdit id={m.id} />}
      {m.type === "contract" && <ContractMaker v={m.v} sig={m.sig} />}
      {m.type === "docView" && <DocView src={m.src} name={m.name} label={m.label} />}
      {m.type === "dueView" && <DueView agentKey={m.agentKey} />}
      {m.type === "dueReceipt" && <DueReceipt agentId={m.agentId} book={m.book} />}
      {m.type === "mrRefund" && <MrRefund no={m.no} />}
      {m.type === "mrEntry" && <MrEntry key={m.aid || m.pp || m.agentId || m.book || "new"} aid={m.aid} pp={m.pp} agentId={m.agentId} book={m.book} />}
      {m.type === "mrView" && <MrView rid={m.rid} fresh={m.fresh} />}
      {m.type === "mrAccount" && <MrAccount key={m.aid} aid={m.aid} />}
      {m.type === "salaryPay" && <SalaryPay key={m.uid} uid={m.uid} />}
      {m.type === "salaryView" && <SalaryView id={m.id} fresh={m.fresh} />}
    </ModalFrame>
  );
}

/* Continue with Google / Apple (public site only). The page leaves for them and comes back signed in, so a job being applied for is remembered. */
function WayButtons() {
  const ways = store.S.signInWith || []; if (!ways.length) return null;
  const keep = () => { try { store.ui.apply?.jobId ? sessionStorage.setItem("mam_apply", JSON.stringify(store.ui.apply)) : sessionStorage.removeItem("mam_apply"); } catch {} };
  return <><div className="way-btns">{ways.includes("google") && <a className="btn btn-google" href="/api/auth/google" onClick={keep}><svg viewBox="0 0 256 262" aria-hidden="true"><path fill="#4285f4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" /><path fill="#34a853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" /><path fill="#fbbc05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z" /><path fill="#eb4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" /></svg> <span>Continue with Google</span></a>}{ways.includes("apple") && <a className="btn btn-apple" href="/api/auth/apple" onClick={keep}><svg viewBox="0 0 256 315" aria-hidden="true"><path fill="currentColor" d="M213.803 167.03c.442 47.58 41.74 63.413 42.197 63.615c-.35 1.116-6.599 22.563-21.757 44.716c-13.104 19.153-26.705 38.235-48.13 38.63c-21.05.388-27.82-12.483-51.888-12.483c-24.061 0-31.582 12.088-51.51 12.871c-20.68.783-36.428-20.71-49.64-39.793c-27-39.033-47.633-110.3-19.928-158.406c13.763-23.89 38.36-39.017 65.056-39.405c20.307-.387 39.475 13.662 51.889 13.662c12.406 0 35.699-16.895 60.186-14.414c10.25.427 39.026 4.14 57.503 31.186c-1.49.923-34.335 20.044-33.978 59.822M174.24 50.199c10.98-13.29 18.369-31.79 16.353-50.199c-15.826.636-34.962 10.546-46.314 23.828c-10.173 11.763-19.082 30.589-16.678 48.633c17.64 1.365 35.66-8.964 46.64-22.262" /></svg> <span>Continue with Apple</span></a>}</div><div className="or-line"><span>or</span></div></>;
}
const SIGNIN_MSG = { again: "The sign-in did not finish. Please try again.", email: "No email address was shared. Try again and allow the email.", password: "Sign in with your email and password for this account.", suspended: "This account is suspended. Contact the agency." };
function useWayReturn() {
  useEffect(() => {
    const why = new URLSearchParams(location.search).get("signin");
    if (why) { history.replaceState(null, "", location.pathname + (location.hash || "#home")); if (SIGNIN_MSG[why]) { toast(SIGNIN_MSG[why]); if (!me()) openModal("auth", { mode: "login" }); } return; }
    let a = null; try { a = JSON.parse(sessionStorage.getItem("mam_apply")); sessionStorage.removeItem("mam_apply"); } catch {}
    if (a?.jobId && me()?.role === "candidate" && location.hash.startsWith("#dashboard")) { store.ui.apply = a; setTab("candidate", "applications"); }
  }, []);
}

function Auth({ mode, role: initialRole }) {
  const [role, setRole] = useState(initialRole);
  const busy = store.ui.busy;
  const login = async e => {
    const [d] = formData(e);
    if (!captchaOk(d)) return;
    const r = await act("auth.login", { email: d.email, pass: d.pass, captcha: d.captcha }); resetCaptcha();
    if (!r) return;
    if (r.verify) { toast(r.msg); openModal("verify", { uid: r.verify, email: r.email }); return; }
    if (r.otp) { openModal("otp", { otp: r.otp, email: r.email, code: r.code }); return; }
    afterLogin(r);
  };
  const register = async e => {
    const [d] = formData(e);
    if (d.pass !== d.pass2) return toast("Passwords do not match. Type the same password in both fields.");
    if (!captchaOk(d)) return;
    const r = await act("auth.register", { ...d, role }, { quiet: true }); resetCaptcha();
    if (!r) return;
    if (role === "employer") store.ui.tab.employer = "company";
    if (role === "agent") store.ui.tab.agent = "profile";
    if (r.verify) { if (!store.ui.apply) store.ui.tab.candidate = "profile"; openModal("verify", { uid: r.verify, email: r.email, sent: r.sent, code: r.code }); return; }
    toast("Account created. The agency will approve it soon."); afterLogin(r);
  };
  const tabBtn = (m, t) => <button className={mode === m ? "on" : ""} onClick={() => openModal("auth", { mode: m, role })}>{t}</button>;
  return (
    <>
      <div className="modal-brand"><Logo size={56} /></div>
      <h3>{mode === "login" ? "Sign in" : "Create an account"}</h3>
      <div className="tabs2">{tabBtn("login", "Sign in")}{tabBtn("register", "Register")}</div>
      {(mode === "login" || role === "candidate" || !role) && <WayButtons />}
      {mode === "login" ? (
        <form className="stack12" onSubmit={login}>
          <label className="f">Email or username<input type="text" name="email" required autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus /></label>
          <label className="f">Password<input type="password" name="pass" required autoComplete="current-password" /></label>
          <Captcha action="login" />
          <button className="btn pri" type="submit" disabled={busy}><LuLogIn /> Sign in</button>
          <p className="muted small">Forgot your password? Contact the office and we will reset it.</p>
        </form>
      ) : (
        <form className="stack12" onSubmit={register} key={role}>
          <div className="row">{[["candidate", "Job seeker"], ["employer", "Employer"], ["agent", "Agent"]].map(([v, t]) =>
            <label key={v} className="check"><input type="radio" name="role" value={v} checked={role === v} onChange={() => setRole(v)} /> {t}</label>)}</div>
          <label className="f">Full name<input type="text" name="name" required autoFocus autoComplete="name" /></label>
          {role === "employer" && <label className="f">Company name<input type="text" name="company" required /></label>}
          {role === "agent" && <div className="fgrid"><label className="f">Business / office name<input type="text" name="business" required /></label><label className="f">Mobile number<input type="tel" name="aphone" required /></label></div>}
          <label className="f">Email<input type="email" name="email" required autoComplete="email" />{role === "candidate" && <span className="hint">We send a verification code to this email</span>}</label>
          {role === "candidate" && <label className="f">Mobile number<input type="tel" name="mobile" required placeholder="01XXXXXXXXX" autoComplete="tel" /></label>}
          <div className="fgrid">
            <label className="f">Password<input type="password" name="pass" minLength={6} required autoComplete="new-password" /><span className="hint">At least 6 characters</span></label>
            <label className="f">Confirm password<input type="password" name="pass2" minLength={6} required autoComplete="new-password" /></label>
          </div>
          <Captcha action="register" />
          <button className="btn pri" type="submit" disabled={busy}><LuUserPlus /> Create Account</button>
        </form>
      )}
    </>
  );
}

/* admin / staff sign-in: the 6-digit code sent by email */
function LoginCode({ otp, email, code }) {
  const [shown, setShown] = useState(code || "");
  const submit = async e => { const [d] = formData(e); const r = await act("auth.otp", { otp, code: String(d.code).trim() }); if (r) afterLogin(r); };
  const resend = async () => { const r = await act("auth.otpResend", { otp }); if (r?.code) setShown(r.code); };
  return (
    <>
      <h3><LuShieldCheck /> Sign-in code</h3>
      <p className="mt8">For safety, admin and staff sign in with a code as well. We sent a 6-digit code to <b>{email}</b>. It is valid for 10 minutes.</p>
      {shown && <div className="notice mt12"><b>Test mode:</b> your code is <b className="num code">{shown}</b></div>}
      <form className="stack12 mt14" onSubmit={submit}>
        <label className="f">Code from the email<input type="text" name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoFocus autoComplete="one-time-code" placeholder="6 digits" /></label>
        <div className="row"><button className="btn pri" type="submit" disabled={store.ui.busy}>Sign in</button><button type="button" className="btn" onClick={resend}><LuRefreshCw /> Send a new code</button></div>
        <p className="muted small">Signing in here signs this account out on any other device.</p>
      </form>
    </>
  );
}

function VerifyEmail({ uid: id, email, sent, code }) {
  const [shown, setShown] = useState(code || "");
  const submit = async e => { const [d] = formData(e); const r = await act("auth.verify", { uid: id, code: String(d.code).trim() }); afterLogin(r); };
  const resend = async () => { const r = await act("auth.resend", { uid: id }); if (r?.code) setShown(r.code); };
  return (
    <>
      <h3><LuMailCheck /> Verify your email</h3>
      <p className="mt8">We sent a 6-digit code to <b>{email}</b>. Enter it below to activate your account. The code is valid for 30 minutes.</p>
      {sent === false && !shown && <div className="notice mt12">The email could not be sent right now. Tap “Send a new code” in a minute, or contact the office.</div>}
      {shown && <div className="notice mt12"><b>Test mode:</b> email sending is not set up on this server yet. Your code is <b className="num code">{shown}</b></div>}
      <form className="stack12 mt14" onSubmit={submit}>
        <label className="f">Verification code<input type="text" name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoFocus autoComplete="one-time-code" placeholder="6 digits" /></label>
        <div className="row"><button className="btn pri" type="submit" disabled={store.ui.busy}>Verify email</button><button type="button" className="btn" onClick={resend}><LuRefreshCw /> Send a new code</button></div>
      </form>
    </>
  );
}

function ChangePassword() {
  const submit = async e => { const [d] = formData(e); const form = e.currentTarget; const r = await act("auth.changePassword", d); if (r) { form.reset(); closeModal(); } };
  return (
    <>
      <h3><LuKeyRound /> Change password</h3>
      <form className="stack12 mt14" onSubmit={submit}>
        {me()?.noPass ? <p className="muted small">You sign in with Google or Apple. Set a password here if you also want to sign in with your email.</p> : <label className="f">Current password<input type="password" name="old" required autoComplete="current-password" autoFocus /></label>}
        <div className="fgrid">
          <label className="f">New password<input type="password" name="pass" minLength={8} required autoComplete="new-password" /><span className="hint">At least 8 characters</span></label>
          <label className="f">Confirm new password<input type="password" name="pass2" minLength={8} required autoComplete="new-password" /></label>
        </div>
        <button className="btn pri" type="submit">Change password</button>
      </form>
    </>
  );
}

function CandidateCard({ aid }) {
  const a = store.S.applications.find(x => x.id === aid); if (!a) return null;
  const c = candOf(a); const p = c.profile || {}; const j = job(a.jobId);
  const rows = [["Passport no.", p.passportNo], ["Trade", p.trade], ["Experience", `${p.experience ?? "—"} years`], ["Home district", p.district], ["Mobile", p.phone], ["Email", c.email], ["Passport", (p.passport || "") + (p.passportExpiry ? ` (expires ${fdate(p.passportExpiry)})` : "")], ["Languages", p.languages], ["Skills", p.skills], ["Preferred countries", p.countries]];
  return (
    <>
      <div className="row"><Avatar name={c.name} src={p.photo?.data} size={56} /><h3>{c.name}</h3></div>
      <p className="muted small mb14 mt8">Applied for {j?.title} on {fdate(a.appliedAt)}{c.via ? ` via agent ${c.via}` : ""} · <Pill s={a.status} /></p>
      <table><tbody>{rows.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v || "—"}</td></tr>)}</tbody></table>
      {p.passportFile && <div className="row between notice mt14"><span><LuFileText /> Passport copy · {p.passportFile.name}</span><button className="btn sm" onClick={() => downloadFile(p.passportFile.data, `Passport-${(p.passportNo || c.name).replace(/[^\w-]/g, "")}.${fileExt(p.passportFile)}`)}><LuDownload /> Download</button></div>}
      <div className="notice mt14">{p.cv ? <>CV file: <b>{p.cv.name}</b> ({kb(p.cv.size)}). On the live server this opens and downloads from secure storage.</> : c.via ? "Submitted by an agent. Documents are held by the agency." : "No CV uploaded."}</div>
      <h4 className="mt16 mb6">Status history</h4>{a.history.map((h, i) => <div key={i} className="small">{fdate(h.at)} — {h.s === "custom" ? h.t : LABEL[h.s]}</div>)}
    </>
  );
}

function ClFile({ c, f, label }) {
  const p = clPerson(c); const fname = `${label.replace(/\s+/g, "-")}-${(p.passport || c.id).replace(/[^\w-]/g, "")}.${fileExt(f)}`;
  const [view, setView] = React.useState(false);
  return <div className="stack6"><div className="row between filerow"><span><LuFileText /> <b>{label}</b> <span className="muted small">{f.name} · {kb(f.size)}</span></span>
    <span className="row6"><button className={`btn sm${view ? " pri" : ""}`} aria-expanded={view} onClick={() => setView(!view)}><LuEye /> {view ? "Hide" : "View"}</button><button className="btn sm" onClick={() => downloadFile(f.data, fname)}><LuDownload /> Download</button></span></div>
    {view && <DocView src={f.data} name={fname} label={label} />}</div>;
}

/* admin: add a missing passport / visa / contract copy to a clearance file */
function ClDocUpload({ c }) {
  const [kind, setKind] = React.useState(() => ["passport", "visa", "contract"].find(k => !c.files?.[k]) || "passport"); const [busy, setBusy] = React.useState(false);
  const up = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    setBusy(true); try { const file = await readUpload(f, { imageMax: 1800 }); await act("admin.clDoc", { id: c.id, kind, file }); } catch (err) { toast(err.message); } finally { setBusy(false); }
  };
  return <div className="row tight mt8 cl-docup"><select value={kind} onChange={e => setKind(e.target.value)}>{[["passport", "Passport copy"], ["visa", "Visa copy"], ["contract", "Employment contract"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
    <label className={`btn sm${busy ? " disabled" : ""}`}><LuUpload /> {busy ? "Uploading…" : c.files?.[kind] ? "Replace file" : "Upload file"}<input type="file" hidden accept={DOC_TYPES} onChange={up} disabled={busy} /></label></div>;
}
/* office only: rename the agent who filed a file ("Agent Name") — shown to the office everywhere, never to the agent */
function AgentRename({ id, name }) {
  const [ed, setEd] = useState(false), [v, setV] = useState(name || "");
  const a = store.S.users.find(x => x.id === id), own = a?.agent?.ownName;
  if (!ed) return <span className="ag-rn"><span data-notr>{name}</span>{own && own !== name && <span className="muted small" data-notr>{` (agency: ${own})`}</span>}
    <button type="button" className="btn sm link" onClick={() => { setV(name || ""); setEd(true); }} aria-label="Rename the agent" title="Rename (only the office sees it)"><LuPencil /> Rename</button></span>;
  const save = async e => { e.preventDefault(); if (await act("admin.agentAlias", { id, alias: v })) setEd(false); };
  return <form className="ag-rn-f" onSubmit={save}><input type="text" value={v} onChange={e => setV(e.target.value)} maxLength={120} autoFocus placeholder={own || name} />
    <button className="btn sm pri" type="submit">Save</button><button type="button" className="btn sm" onClick={() => setEd(false)}>Cancel</button>
    <span className="muted small full">Only the office sees this name; the agent still sees their own agency name.</span></form>;
}
function ClearanceCard({ cid, admin }) {
  const c = store.S.clearances.find(x => x.id === cid); if (!c) return null;
  const w = clPerson(c);
  const via = admin && c.agentId ? <AgentRename id={c.agentId} name={w.via} /> : w.via;
  const rows = [["Applicant", w.name], ["Filed by", via], ["Father's name", w.father], ["Passport no.", w.passport], ["Passport expiry", fdate(w.passportExpiry)], ["Date of birth", fdate(w.dob)], ["Mobile", w.phone], ["District", w.district], ["Trade", w.trade], ["Destination", c.country], ["Employer / sponsor", c.employer], ["Visa no.", c.visaNo], ["Visa type", c.visaType], ["Planned flight", c.flightDate ? fdate(c.flightDate) : ""], ...(c.icNo ? [["IC No.", c.icNo]] : []), ...(c.raimsId ? [["RAIMS ID No.", c.raimsId]] : []), ...(c.fee ? [["Processing fee", bdtFmt(c.fee)]] : []), ...(c.due ? [["Previous due", bdtFmt(c.due)]] : []), ["Notes", c.notes]].filter(([, v]) => v != null && String(v).trim() !== "" && String(v).trim() !== "—"); // empty fields are left out
  // an Approved file (office side): only what is needed to send the card, one under the other
  if (admin && c.status === "approved") return (
    <div className="cl-approved">
      <h3>BMET clearance: {w.name}</h3>
      <div className="row6"><b>Status</b> <Pill s={c.status} /></div>
      <table className="mt8"><tbody>{[["Applicant", w.name], ["Filed by", via], ["Passport no.", w.passport], ["Destination", c.country], ["IC No.", c.icNo || c.ref]].map(([k, v]) => <tr key={k}><th>{k}</th><td data-notr>{v || "—"}</td></tr>)}</tbody></table>
      <h4 className="mt16 mb6">Documents</h4>
      {c.files && (["passport", "visa", "contract"].some(k => c.files[k]) || c.files.others?.length)
        ? <div className="stack8">{[["passport", "Passport copy"], ["visa", "Visa copy"], ["contract", "Employment contract"]].filter(([k]) => c.files[k]).map(([k, l]) => <ClFile key={k} c={c} f={c.files[k]} label={l} />)}
          {(c.files.others || []).map((f, i) => <ClFile key={i} c={c} f={f} label={`Other document ${i + 1}`} />)}</div>
        : <p className="muted small">{c.docsPurged ? <>{"Documents deleted from the server 90 days after approval. The Clearance Card is kept."} <span data-notr>({fdate(c.docsPurged)})</span></> : "No documents uploaded."}</p>}
      <h4 className="mt16 mb6">History</h4>{c.history.map((h, i) => <div key={i} className="small">{fdate(h.at)} — {h.t || LABEL[h.s]}</div>)}
      <div className="mt16"><RaimsCard c={c} who={clPerson(c).kind === "agent" ? "agent" : "job seeker"} compact /></div>
    </div>
  );
  return (
    <>
      <h3>BMET clearance: {w.name}</h3>
      <p className="muted small mb14">{c.ref ? <><b data-notr>{c.ref}</b> · </> : null}Submitted {fdate(c.created)} by {w.via} · <Pill s={c.status} label={c.status === "custom" ? c.statusText : undefined} /></p>
      <ClPipe c={c} />
      <table className="mt14"><tbody>{rows.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v || "—"}</td></tr>)}</tbody></table>
      {c.files && ["passport", "visa", "contract"].some(k => c.files[k]) || c.files?.others?.length ? <><h4 className="mt16 mb6">Uploaded documents</h4>
        <div className="stack8">{[["passport", "Passport copy"], ["visa", "Visa copy"], ["contract", "Employment contract"]].filter(([k]) => c.files[k]).map(([k, l]) => <ClFile key={k} c={c} f={c.files[k]} label={l} />)}
          {(c.files.others || []).map((f, i) => <ClFile key={i} c={c} f={f} label={`Other document ${i + 1}`} />)}</div></> : null}
      {c.docsPurged && <p className="muted small mt8">Documents deleted from the server 90 days after approval. The Clearance Card is kept. <span data-notr>({fdate(c.docsPurged)})</span></p>}
      {admin && <ClDocUpload c={c} />}
      <h4 className="mt16 mb6">Documents ({(c.docs || []).length}/{CL_DOCS.length})</h4>
      <div className="row tight">{CL_DOCS.map(d => <span key={d} className={`chip${(c.docs || []).includes(d) ? "" : " missing"}`}>{(c.docs || []).includes(d) ? "✓ " : ""}{d}</span>)}</div>
      <h4 className="mt16 mb6">History</h4>{c.history.map((h, i) => <div key={i} className="small">{fdate(h.at)} — {h.t || LABEL[h.s]}{h.by && h.by !== "RAIMS" && h.t && /^Agent changed/.test(h.t) ? ` · ${h.by}` : ""}</div>)}
      {admin ? <div className="stack mt16">
        <label className="f">Update status</label><StatusCell c={c} wide />
        {c.agentId && <><h4 className="mb6">Payment</h4><ClPayCell c={c} /></>}
        <CardAdmin c={c} />
        {me()?.role === "admin" && <div className="divider"><button className="btn danger" onClick={() => confirmBox(`Delete the clearance file ${c.ref || ""} of ${w.name}? Its documents and the charges it added to the agent account are deleted too. This cannot be undone.`, async () => { if (await act("admin.clDelete", { id: c.id })) closeModal(); }, "Delete")}><LuTrash2 /> Delete this file</button><p className="muted small mt4">Only the admin can delete.</p></div>}
      </div> : <div className="mt16"><CardDownload c={c} /></div>}
    </>
  );
}
