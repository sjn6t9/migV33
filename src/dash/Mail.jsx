/* Mail between the office (admin / staff with "Mail") and the agents, with attachments of any common document type.
   office = the admin panel's view (all agents); otherwise the agent's own view (they write to the office). */
import React from "react";
import { LuMail, LuSend, LuPaperclip, LuX, LuDownload, LuEye, LuReply, LuSearch, LuTrash2, LuArrowLeft, LuPlus, LuFileText, LuImage } from "react-icons/lu";
import { store, user, commit } from "../store.js";
import { act, toast, confirmBox, readAsDataUrl, downloadFile } from "../actions.js";
import { Empty } from "../ui.jsx";

const ui = store.ui;
const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.gif,.heic,.heif,.tif,.tiff,.bmp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.txt,.csv,.rtf,.zip,.rar,.7z,.mp4,.mov";
const MAXMB = 10;
const kb = n => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const when = at => { const d = new Date(at); if (isNaN(d)) return ""; const today = new Date().toDateString() === d.toDateString();
  return today ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
const full = at => { const d = new Date(at); return isNaN(d) ? "" : d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); };
const agentLabel = a => (a ? `${a.agent?.business || a.name}${a.agent?.business && a.name ? ` · ${a.name}` : ""}` : "Agent");

function Attach({ files, setFiles }) {
  const ref = React.useRef(null);
  const add = list => {
    const next = [...files];
    for (const f of list) { if (f.size > MAXMB * 1048576) { toast(`${f.name} is larger than ${MAXMB} MB.`); continue; } if (next.length >= 10) { toast("Up to 10 files in one mail."); break; } next.push(f); }
    setFiles(next); if (ref.current) ref.current.value = "";
  };
  return <div className="mail-att">
    <label className="btn sm"><LuPaperclip /> Attach files<input ref={ref} type="file" multiple accept={ACCEPT} hidden onChange={e => add([...e.target.files])} /></label>
    <span className="muted small">PDF, JPG, PNG, Word, Excel, PowerPoint, text, ZIP… up to {MAXMB} MB each</span>
    {files.length > 0 && <ul className="mail-files">{files.map((f, i) => <li key={i}>{/^image\//.test(f.type) ? <LuImage /> : <LuFileText />}<span data-notr>{f.name}</span><small className="muted">{kb(f.size)}</small>
      <button type="button" className="btn sm link danger" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}><LuX /></button></li>)}</ul>}
  </div>;
}
const packFiles = async files => Promise.all(files.map(async f => ({ name: f.name, data: await readAsDataUrl(f) })));

/* the office mailbox address shown to agents (the server delivers there too) */
export const officeEmail = () => { const e = String(store.S.settings?.email || "").trim(); return /@mamandmam\.bd$/i.test(e) ? e : "info@mamandmam.bd"; };
function Compose({ office, onDone, onCancel }) {
  const agents = (store.S.users || []).filter(u => u.role === "agent" && u.status !== "deleted").sort((a, b) => agentLabel(a).localeCompare(agentLabel(b)));
  const [to, setTo] = React.useState(ui.mailTo ? [ui.mailTo] : []); const [q, setQ] = React.useState(""); const [subject, setSubject] = React.useState(""); const [body, setBody] = React.useState("");
  const [files, setFiles] = React.useState([]); const [busy, setBusy] = React.useState(false);
  React.useEffect(() => { ui.mailTo = null; }, []);
  const send = async e => {
    e.preventDefault(); if (office && !to.length) return toast("Choose the agent(s) to write to.");
    setBusy(true); try { const r = await act("mail.send", { to, subject, body, files: await packFiles(files) }); if (r) onDone(r.thread); } catch (err) { toast(err.message); } setBusy(false);
  };
  const shown = q.trim() ? agents.filter(a => `${agentLabel(a)} ${a.email || ""} ${a.agent?.phone || ""}`.toLowerCase().includes(q.trim().toLowerCase())) : agents;
  return <form className="card mail-compose" onSubmit={send}>
    <div className="row"><h3 className="grow">New mail</h3><button type="button" className="btn sm link" onClick={onCancel}><LuX /> Cancel</button></div>
    {office ? <div className="f"><label><b>To</b> <span className="muted small">{to.length ? `${to.length} agent${to.length > 1 ? "s" : ""} chosen` : "choose one or more agents"}</span></label>
      {to.length > 0 && <div className="mail-chips">{to.map(id => <span key={id} className="chip" data-notr>{agentLabel(user(id))}<button type="button" aria-label="Remove" onClick={() => setTo(to.filter(x => x !== id))}><LuX /></button></span>)}</div>}
      <div className="mail-pick"><div className="search-in"><LuSearch /><input type="search" placeholder="Search agents" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div className="mail-pick-list">{shown.slice(0, 60).map(a => <label key={a.id} className="mail-pick-row"><input type="checkbox" checked={to.includes(a.id)} onChange={e => setTo(e.target.checked ? [...to, a.id] : to.filter(x => x !== a.id))} /><span data-notr>{agentLabel(a)}</span><small className="muted" data-notr>{a.email}</small></label>)}
          {!shown.length && <p className="muted small">No agent found.</p>}</div>
        {shown.length > 1 && <button type="button" className="btn sm link" onClick={() => setTo([...new Set([...to, ...shown.map(a => a.id)])])}>Choose all {shown.length} shown</button>}</div></div>
      : <div className="f"><label><b>To</b></label><input type="email" readOnly value={officeEmail()} aria-label="To" className="mail-to-fixed" data-notr /></div>}
    <label className="f"><b>Subject</b><input type="text" required maxLength={200} value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Visa copies of 5 workers" /></label>
    <label className="f"><b>Message</b><textarea rows={7} maxLength={20000} value={body} onChange={e => setBody(e.target.value)} placeholder="Write your message" /></label>
    <Attach files={files} setFiles={setFiles} />
    <div className="row mt12"><button className="btn pri" type="submit" disabled={busy}><LuSend /> {busy ? "Sending…" : "Send"}</button>
      <span className="muted small">{office ? "The agent sees it in their agent panel (Mail) and gets it by email with the attachments, sent from " : "The office sees it in the admin panel and gets it at "}<span data-notr>{officeEmail()}</span></span></div>
  </form>;
}

function Thread({ office, id, back }) {
  const msgs = (store.S.mail || []).filter(m => m.thread === id).sort((a, b) => String(a.at).localeCompare(String(b.at)));
  const [body, setBody] = React.useState(""); const [files, setFiles] = React.useState([]); const [busy, setBusy] = React.useState(false);
  const unread = msgs.some(m => (office ? !m.readOffice : !m.readAgent));
  React.useEffect(() => { if (unread) act("mail.read", { thread: id }, { quiet: true }); }, [id, unread]);
  if (!msgs.length) return <Empty>This conversation was not found.</Empty>;
  const ag = user(msgs[0].agentId);
  const reply = async e => {
    e.preventDefault(); if (!body.trim() && !files.length) return toast("Write the reply or attach a file.");
    setBusy(true); try { const r = await act("mail.send", { thread: id, body, files: await packFiles(files) }); if (r) { setBody(""); setFiles([]); } } catch (err) { toast(err.message); } setBusy(false);
  };
  return <div className="mail-thread">
    <div className="row mb12"><button className="btn sm" onClick={back}><LuArrowLeft /> All mail</button><span className="grow" />
      {office && store.S.users.find(x => x.id === store.S.session)?.role === "admin" && <button className="btn sm link danger" onClick={() => confirmBox("Delete this whole conversation and its files? The agent will not see it any more.", async () => { if (await act("mail.delete", { thread: id })) back(); }, "Delete")}><LuTrash2 /> Delete</button>}</div>
    <h2 className="mail-subj" data-notr>{msgs[0].subject}</h2>
    {office && <p className="muted small mb12">With <b data-notr>{agentLabel(ag)}</b>{ag?.email ? <> · <span data-notr>{ag.email}</span></> : null}</p>}
    {msgs.map(m => { const mine = office ? m.dir === "out" : m.dir === "in"; return <article key={m.id} className={`mail-msg${mine ? " mine" : ""}`}>
      <header><b data-notr>{m.dir === "out" ? (office ? m.byName : "Mam & Mam Overseas Ltd.") : (office ? agentLabel(ag) : "You")}</b>{m.dir === "out" && !office && <span className="muted small"> · <span data-notr>{m.byName}</span></span>}<span className="grow" /><time className="muted small">{full(m.at)}</time></header>
      {m.body && <div className="mail-body" data-notr>{m.body}</div>}
      {(m.files || []).length > 0 && <ul className="mail-files">{m.files.map(f => <li key={f.id}>{/\.(jpe?g|png|webp|gif|heic|bmp|tiff?)$/i.test(f.name) ? <LuImage /> : <LuFileText />}<span data-notr>{f.name}</span><small className="muted">{kb(f.size || 0)}</small>
        {/\.(pdf|jpe?g|png|webp|gif)$/i.test(f.name) && <a className="btn sm link" href={`${f.data}?inline=1`} target="_blank" rel="noopener" aria-label={`Open ${f.name}`}><LuEye /></a>}
        <button type="button" className="btn sm" onClick={() => downloadFile(f.data, f.name)}><LuDownload /> Download</button></li>)}</ul>}
      {office && m.dir === "out" && m.emailed === false && <p className="muted small">Not sent by email (no email address or email is not set up); the agent sees it in their panel.</p>}
    </article>; })}
    <form className="card mail-reply" onSubmit={reply}>
      <label className="f"><b><LuReply /> Reply</b><textarea rows={4} maxLength={20000} value={body} onChange={e => setBody(e.target.value)} placeholder="Write your reply" /></label>
      <Attach files={files} setFiles={setFiles} />
      <div className="mt12"><button className="btn pri" type="submit" disabled={busy}><LuSend /> {busy ? "Sending…" : "Send reply"}</button></div>
    </form>
  </div>;
}

export function MailBox({ office }) {
  const M = store.S.mail || []; const [q, setQ] = React.useState(""); const [view, setView] = React.useState("all");
  const open = ui.mailOpen, setOpen = v => { ui.mailOpen = v; commit(); };
  if (ui.mailCompose) return <Compose office={office} onCancel={() => { ui.mailCompose = false; commit(); }} onDone={t => { ui.mailCompose = false; ui.mailOpen = t; commit(); }} />;
  if (open) return <Thread office={office} id={open} back={() => setOpen(null)} />;
  const threads = Object.values(M.reduce((o, m) => { (o[m.thread] ||= []).push(m); return o; }, {})).map(list => {
    list.sort((a, b) => String(a.at).localeCompare(String(b.at))); const last = list[list.length - 1];
    return { id: list[0].thread, subject: list[0].subject, agentId: list[0].agentId, last, n: list.length, files: list.reduce((t, m) => t + (m.files || []).length, 0),
      unread: list.filter(m => (office ? !m.readOffice : !m.readAgent)).length, started: list[0].dir, both: list.some(m => m.dir === "in") };
  }).sort((a, b) => String(b.last.at).localeCompare(String(a.last.at)));
  const unreadAll = threads.filter(t => t.unread).length;
  const ql = q.trim().toLowerCase();
  const shown = threads.filter(t => (view === "unread" ? t.unread : view === "in" ? t.both : view === "out" ? t.started === "out" : true))
    .filter(t => !ql || `${t.subject} ${agentLabel(user(t.agentId))} ${t.last.body}`.toLowerCase().includes(ql));
  const tabs = [["all", "All", threads.length], ["unread", "Unread", unreadAll], ["in", office ? "From agents" : "From me", threads.filter(t => t.both).length], ["out", office ? "Sent by office" : "From the office", threads.filter(t => t.started === "out").length]];
  return <>
    <div className="row mb12"><h2 className="grow"><LuMail /> Mail</h2><button className="btn pri" onClick={() => { ui.mailCompose = true; commit(); }}><LuPlus /> New mail</button></div>
    <p className="muted">{office ? "Mail with the agents. Attach PDF, JPG and other documents; the agent gets it in their panel and by email." : "Write to the office and send documents (PDF, JPG and more). The office's mail comes here too."}</p>
    <div className="row mb12 wrap mail-bar"><div className="mr-seg" role="tablist">{tabs.map(([k, l, n]) => <button key={k} role="tab" aria-selected={view === k} className={view === k ? "on" : ""} onClick={() => setView(k)}>{l}<span>{n}</span></button>)}</div>
      <span className="grow" /><div className="search-in"><LuSearch /><input type="search" placeholder="Search mail" value={q} onChange={e => setQ(e.target.value)} /></div></div>
    {shown.length ? <ul className="mail-list">{shown.map(t => <li key={t.id} className={t.unread ? "unread" : ""}><button type="button" onClick={() => setOpen(t.id)}>
      <span className="mail-who" data-notr>{office ? agentLabel(user(t.agentId)) : t.last.dir === "out" ? "Mam & Mam Overseas Ltd." : "You"}{t.n > 1 && <small className="muted"> ({t.n})</small>}</span>
      <span className="mail-sub"><b data-notr>{t.subject}</b><span className="muted" data-notr>{` — ${String(t.last.body || (t.last.files?.length ? "Attachment" : "")).slice(0, 120)}`}</span></span>
      <span className="mail-meta">{t.files > 0 && <LuPaperclip aria-label={`${t.files} attachments`} />}{t.unread > 0 && <span className="badge">{t.unread}</span>}<time className="muted small">{when(t.last.at)}</time></span>
    </button></li>)}</ul> : <Empty>{threads.length ? "No mail matches." : office ? "No mail yet. Write to an agent with New mail." : "No mail yet. Write to the office with New mail."}</Empty>}
  </>;
}
export const mailUnread = office => { const s = new Set(); for (const m of store.S.mail || []) if (office ? !m.readOffice : !m.readAgent) s.add(m.thread); return s.size + (office ? Number(store.S.omail?.unread) || 0 : 0); }; // with the unread email in the office mailbox
