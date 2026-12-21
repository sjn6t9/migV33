// Admin panel › Mail › the office mailbox (info@<domain>): Inbox, Sent, Junk, Trash…; read, reply, reply all, forward,
// write new email with attachments. The server talks to the agency's own mail server (IMAP / SMTP).
import React from "react";
import { LuInbox, LuSend, LuPaperclip, LuX, LuDownload, LuReply, LuReplyAll, LuForward, LuSearch, LuTrash2, LuArrowLeft, LuPencil, LuRefreshCw, LuMailOpen, LuMail, LuStar,
  LuShieldAlert, LuFileText, LuLoaderCircle, LuFolder, LuSettings, LuArchive, LuFilePen } from "react-icons/lu";
import { store } from "../store.js";
import { act, toast, confirmBox, readAsDataUrl } from "../actions.js";
import { Empty } from "../ui.jsx";

const ICON = { "\\Inbox": LuInbox, "\\Sent": LuSend, "\\Drafts": LuFilePen, "\\Junk": LuShieldAlert, "\\Trash": LuTrash2, "\\Archive": LuArchive };
const kb = n => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const when = at => { const d = new Date(at); if (isNaN(d)) return ""; const t = new Date(); if (t.toDateString() === d.toDateString()) return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(d.getFullYear() !== t.getFullYear() ? { year: "numeric" } : {}) }); };
const full = at => { const d = new Date(at); return isNaN(d) ? "" : d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); };
const who = a => (a ? a.name || a.address : "");
const whoFull = a => (a ? (a.name ? `${a.name} <${a.address}>` : a.address) : "");
const list = L => (L || []).map(whoFull).join(", ");
const call = async (type, p) => { const r = await act(type, p, { quiet: true }); return r; };
const attUrl = (f, uid, i) => `/api/omail/att?f=${encodeURIComponent(f)}&u=${uid}&i=${i}`;

/* admin: connect the mailbox (address + password; the mail server's names are filled in) */
function Connect({ O, onDone }) {
  const [v, setV] = React.useState({ user: O.user || "", pass: "", host: O.host || "", port: O.port || 993, smtpHost: O.smtpHost || "", smtpPort: O.smtpPort || 465, name: O.name || "" });
  const [busy, setBusy] = React.useState(false), [more, setMore] = React.useState(false);
  const set = k => e => setV(o => ({ ...o, [k]: e.target.value }));
  const go = async e => { e.preventDefault(); setBusy(true); const r = await act("omail.conf", v); setBusy(false); if (r) onDone?.(); };
  return <form className="card om-conn" onSubmit={go}>
    <h3 className="m0"><LuMail /> {O.on ? "Office mailbox settings" : "Connect the office mailbox"}</h3>
    <p className="muted small">The office email (for example {O.user || "info@mamandmam.bd"}) opens here: read, reply and send like a webmail. The password stays on the server; only the admin can change it.</p>
    <div className="fgrid">
      <label className="field"><span>Email address</span><input type="email" value={v.user} onChange={set("user")} placeholder="info@mamandmam.bd" required /></label>
      <label className="field"><span>Password {O.hasPass && <small className="muted">(leave empty to keep it)</small>}</span><input type="password" autoComplete="new-password" value={v.pass} onChange={set("pass")} required={!O.hasPass} /></label>
      <label className="field"><span>Name on sent email</span><input type="text" value={v.name} onChange={set("name")} placeholder="Mam & Mam Overseas Ltd." /></label>
    </div>
    <button type="button" className="btn sm link" onClick={() => setMore(m => !m)}><LuSettings /> {more ? "Hide the mail server" : "Mail server (filled in)"}</button>
    {more && <div className="fgrid mt8">
      <label className="field"><span>IMAP server</span><input type="text" value={v.host} onChange={set("host")} placeholder="mail.mamandmam.bd" /></label>
      <label className="field"><span>IMAP port</span><input type="number" value={v.port} onChange={set("port")} /></label>
      <label className="field"><span>SMTP server</span><input type="text" value={v.smtpHost} onChange={set("smtpHost")} placeholder="mail.mamandmam.bd" /></label>
      <label className="field"><span>SMTP port</span><input type="number" value={v.smtpPort} onChange={set("smtpPort")} /></label>
    </div>}
    <div className="row6 mt12"><button className="btn pri" disabled={busy}>{busy ? <><LuLoaderCircle className="spin" /> Connecting…</> : "Save and connect"}</button>
      {O.on && <button type="button" className="btn link danger" onClick={() => confirmBox("Disconnect the office mailbox from the admin panel? The email stays on the mail server.", () => act("omail.conf", { op: "remove" }), "Disconnect")}>Disconnect</button>}
      {onDone && O.on && <button type="button" className="btn link" onClick={onDone}>Cancel</button>}</div>
  </form>;
}

function Compose({ init, onClose, onSent }) {
  const me = (store.S.users || []).find(x => x.id === store.S.session);
  const [v, setV] = React.useState(() => ({ to: "", cc: "", bcc: "", subject: "", body: `\n\n— ${me?.name || ""}\n${store.S.omail?.name || "Mam & Mam Overseas Ltd."}`, ...init }));
  const [files, setFiles] = React.useState(init.files || []), [busy, setBusy] = React.useState(false), [cc, setCc] = React.useState(!!(init.cc || init.bcc));
  const set = k => e => setV(o => ({ ...o, [k]: e.target.value }));
  const add = L => { const next = [...files]; for (const f of L) { if (f.size > 15 * 1048576) { toast(`${f.name} is larger than 15 MB.`); continue; } if (next.length >= 10) break; next.push(f); } setFiles(next); };
  const send = async e => {
    e.preventDefault(); setBusy(true);
    const packed = await Promise.all(files.map(async f => (f.data ? f : f.url ? { name: f.name, data: await readAsDataUrl(await (await fetch(f.url)).blob()) } : { name: f.name, data: await readAsDataUrl(f) })));
    const r = await act("omail.send", { to: v.to, cc: v.cc, bcc: v.bcc, subject: v.subject, body: v.body, quote: v.quote, files: packed, inReplyTo: v.inReplyTo, references: v.references, answer: v.answer });
    setBusy(false); if (r) { onSent?.(); onClose(); }
  };
  return <form className="card om-compose" onSubmit={send}>
    <div className="row between"><h3 className="m0"><LuPencil /> {init.title || "New email"}</h3><button type="button" className="btn sm link" onClick={onClose} aria-label="Close"><LuX /></button></div>
    <p className="muted small">{`From: ${store.S.omail?.user || ""}`}</p>
    <label className="om-row"><span>To</span><input type="text" value={v.to} onChange={set("to")} placeholder="name@example.com, another@example.com" required autoFocus={!init.to} />
      {!cc && <button type="button" className="btn sm link" onClick={() => setCc(true)}>Cc / Bcc</button>}</label>
    {cc && <><label className="om-row"><span>Cc</span><input type="text" value={v.cc} onChange={set("cc")} /></label><label className="om-row"><span>Bcc</span><input type="text" value={v.bcc} onChange={set("bcc")} /></label></>}
    <label className="om-row"><span>Subject</span><input type="text" value={v.subject} onChange={set("subject")} maxLength={300} /></label>
    <textarea className="om-body" value={v.body} onChange={set("body")} rows={12} autoFocus={!!init.to} />
    {v.quote && <details className="om-quote"><summary className="small muted">The earlier email is added below your message</summary><pre>{v.quote}</pre></details>}
    <div className="row6 wrap-r mt8">
      <label className="btn sm"><LuPaperclip /> Attach<input type="file" multiple hidden onChange={e => { add([...e.target.files]); e.target.value = ""; }} /></label>
      {files.map((f, i) => <span key={i} className="om-chip"><LuFileText /> <span data-notr>{f.name}</span>{f.size ? <small className="muted">{kb(f.size)}</small> : null}<button type="button" className="btn sm link" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}><LuX /></button></span>)}
    </div>
    <div className="row6 mt12"><button className="btn pri" disabled={busy}>{busy ? <><LuLoaderCircle className="spin" /> Sending…</> : <><LuSend /> Send</>}</button><button type="button" className="btn link" onClick={onClose}>Discard</button></div>
  </form>;
}

function Reader({ folder, uid, onBack, onChanged, compose }) {
  const [m, setM] = React.useState(null), [err, setErr] = React.useState(""), frame = React.useRef(null);
  React.useEffect(() => { let on = true; setM(null); setErr(""); call("omail.get", { folder, uid }).then(r => { if (!on) return; if (r?.mail) { setM(r.mail); onChanged?.(); } else setErr("This email could not be opened."); }); return () => { on = false; }; }, [folder, uid]);
  if (err) return <div className="card"><button className="btn sm link" onClick={onBack}><LuArrowLeft /> Back</button><p className="err-txt">{err}</p></div>;
  if (!m) return <div className="card"><span className="muted row6"><LuLoaderCircle className="spin" /> Opening…</span></div>;
  const mine = (store.S.omail?.user || "").toLowerCase();
  const quote = `On ${full(m.date)}, ${whoFull(m.from[0])} wrote:\n${(m.text || "").split("\n").map(l => `> ${l}`).join("\n")}`;
  const reSub = /^re:/i.test(m.subject) ? m.subject : `Re: ${m.subject}`, refs = [...m.references, m.messageId].filter(Boolean);
  const replyTo = (m.replyTo.length ? m.replyTo : m.from).map(x => x.address).join(", ");
  const others = [...m.to, ...m.cc].map(x => x.address).filter(a => a && a.toLowerCase() !== mine && !replyTo.includes(a)).join(", ");
  const answer = { path: folder, uid: m.uid };
  const doc = m.html ? `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>body{font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#1a1a1a;margin:0;padding:4px;word-wrap:break-word}img{max-width:100%;height:auto}table{max-width:100%}</style></head><body>${m.html}</body></html>` : "";
  const fit = () => { try { const d = frame.current?.contentDocument; if (d) frame.current.style.height = `${Math.min(4000, d.documentElement.scrollHeight + 10)}px`; } catch {} };
  return <div className="card om-read">
    <div className="row between wrap-r"><button className="btn sm link" onClick={onBack}><LuArrowLeft /> Back</button>
      <div className="row6 wrap-r">
        <button className="btn sm" onClick={() => compose({ title: "Reply", to: replyTo, subject: reSub, quote, inReplyTo: m.messageId, references: refs, answer })}><LuReply /> Reply</button>
        {others && <button className="btn sm" onClick={() => compose({ title: "Reply all", to: replyTo, cc: others, subject: reSub, quote, inReplyTo: m.messageId, references: refs, answer })}><LuReplyAll /> Reply all</button>}
        <button className="btn sm" onClick={() => compose({ title: "Forward", subject: /^fwd?:/i.test(m.subject) ? m.subject : `Fwd: ${m.subject}`, quote: `---------- Forwarded message ----------\nFrom: ${whoFull(m.from[0])}\nDate: ${full(m.date)}\nSubject: ${m.subject}\nTo: ${list(m.to)}\n\n${m.text || ""}`,
          files: m.attachments.filter(a => !a.inline).map(a => ({ name: a.name, size: a.size, url: attUrl(folder, m.uid, a.i) })) })}><LuForward /> Forward</button>
        <button className="btn sm" title="Mark as unread" onClick={async () => { await call("omail.flag", { folder, uid: m.uid, seen: false }); onBack(true); }}><LuMail /></button>
        <button className="btn sm link danger" title="Delete" onClick={async () => { const r = await act("omail.move", { folder, uid: m.uid, to: "trash" }); if (r) onBack(true); }}><LuTrash2 /></button>
      </div></div>
    <h2 className="om-subj" data-notr>{m.subject}</h2>
    <div className="om-head small" data-notr><div><b>{who(m.from[0])}</b> <span className="muted">{m.from[0]?.address && `<${m.from[0].address}>`}</span></div>
      <div className="muted">{`To: ${list(m.to)}`}{m.cc.length ? ` · Cc: ${list(m.cc)}` : ""}</div><div className="muted">{full(m.date)}</div></div>
    <div className="om-msg" data-notr>{m.html ? <iframe ref={frame} title="Email" sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin" srcDoc={doc} onLoad={fit} className="om-frame" /> : <pre className="om-text">{m.text}</pre>}</div>
    {m.attachments.filter(a => !a.inline).length > 0 && <div className="om-atts">{m.attachments.filter(a => !a.inline).map(a => <a key={a.i} className="om-chip" href={attUrl(folder, m.uid, a.i)} target="_blank" rel="noopener" data-notr><LuDownload /> {a.name} <small className="muted">{kb(a.size)}</small></a>)}</div>}
  </div>;
}

export function OfficeEmail() {
  const O = store.S.omail || {}, admin = (store.S.users || []).find(x => x.id === store.S.session)?.role === "admin";
  const [folders, setFolders] = React.useState([]), [folder, setFolder] = React.useState("INBOX"), [L, setL] = React.useState(null), [q, setQ] = React.useState(""), [err, setErr] = React.useState("");
  const [open, setOpen] = React.useState(null), [comp, setComp] = React.useState(null), [setup, setSetup] = React.useState(false), [busy, setBusy] = React.useState(false);
  const loadFolders = React.useCallback(async () => { const r = await call("omail.folders", {}); if (r?.folders) setFolders(r.folders); }, []);
  const load = React.useCallback(async (more = false) => {
    setBusy(true); setErr("");
    const r = await call("omail.list", { folder, q: q.trim(), before: more && L?.items.length ? L.items[L.items.length - 1].uid : 0 });
    setBusy(false); if (!r) { setErr("The mailbox could not be opened just now. Press Refresh to try again."); return; }
    setL(o => (more && o ? { ...r, items: [...o.items, ...r.items] } : r));
  }, [folder, q, L]);
  React.useEffect(() => { if (O.on) { loadFolders(); } }, [O.on]);
  React.useEffect(() => { if (O.on) { setL(null); load(false); } }, [O.on, folder]);
  // a new email (the server hears it from the mail server at once): the folders and the open list are loaded again
  const seenNew = React.useRef(`${O.newest}/${O.unread}`);
  React.useEffect(() => { const k = `${O.newest}/${O.unread}`; if (!O.on || k === seenNew.current) return; seenNew.current = k; loadFolders(); load(false); }, [O.newest, O.unread]);
  React.useEffect(() => { if (!O.on) return; const t = setInterval(() => { if (!open && !comp && document.visibilityState === "visible") { loadFolders(); load(false); } }, 45e3); return () => clearInterval(t); }, [O.on, open, comp, folder, q]);
  if (!O.on || setup) return admin ? <Connect O={O} onDone={setup ? () => setSetup(false) : null} /> : <Empty>The admin has not connected the office mailbox ({O.user || "info@"}) yet.</Empty>;
  const compose = init => { setComp(init); setOpen(null); };
  const F = folders.length ? folders : [{ path: "INBOX", name: "Inbox", use: "\\Inbox", unseen: O.unread || 0 }];
  const cur = F.find(f => f.path === folder);
  return <div className="om">
    <div className="om-top row between wrap-r">
      <div className="row6"><h2 className="m0"><LuMail /> <span data-notr>{O.user}</span></h2></div>
      <div className="row6 wrap-r">
        <form className="om-search" onSubmit={e => { e.preventDefault(); setOpen(null); load(false); }}><LuSearch /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={`Search ${cur?.name || "mail"}`} /></form>
        <button className="btn" onClick={() => { loadFolders(); load(false); }} disabled={busy} aria-label="Refresh"><LuRefreshCw className={busy ? "spin" : ""} /></button>
        <button className="btn pri" onClick={() => compose({})}><LuPencil /> Write email</button>
        {admin && <button className="btn link" onClick={() => setSetup(true)} aria-label="Mailbox settings"><LuSettings /></button>}
      </div>
    </div>
    <div className="om-folders">{F.map(f => { const I = ICON[f.use] || LuFolder; return <button key={f.path} className={`om-f${f.path === folder ? " on" : ""}`} onClick={() => { setFolder(f.path); setOpen(null); setComp(null); }}>
      <I /> <span data-notr>{f.name}</span>{(() => { const n = f.use === "\\Inbox" && O.unread != null ? O.unread : f.unseen; return n > 0 && f.use !== "\\Sent" && f.use !== "\\Trash" ? <b className="om-n">{n}</b> : null; })()}</button>; })}</div>
    {comp && <Compose key={JSON.stringify(comp).slice(0, 80)} init={comp} onClose={() => setComp(null)} onSent={() => { loadFolders(); load(false); }} />}
    {!comp && open ? <Reader folder={folder} uid={open} onBack={ch => { setOpen(null); if (ch) { loadFolders(); load(false); } }} onChanged={() => { loadFolders(); setL(o => o && { ...o, items: o.items.map(x => (x.uid === open ? { ...x, seen: true } : x)) }); }} compose={compose} />
      : !comp && <div className="card om-list">
        {err && <p className="err-txt">{err}</p>}
        {!L ? <span className="muted row6"><LuLoaderCircle className="spin" /> Loading…</span> : !L.items.length ? <Empty>{q ? "No email found." : "No email in this folder."}</Empty>
          : <ul>{L.items.map(x => { const sent = cur?.use === "\\Sent" || cur?.use === "\\Drafts";
            return <li key={x.uid} className={x.seen ? "" : "unread"}><button className="om-it" onClick={() => setOpen(x.uid)}>
              <span className="om-who" data-notr>{sent ? `To: ${x.to.map(who).join(", ")}` : x.from.map(who).join(", ")}</span>
              <span className="om-sub" data-notr>{x.flagged && <LuStar className="om-star" />}{x.subject}</span>
              <span className="om-meta">{x.att && <LuPaperclip aria-label="Has attachments" />}{x.answered && <LuReply aria-label="Answered" />}<span>{when(x.date)}</span></span>
            </button></li>; })}</ul>}
        {L?.more && <button className="btn sm mt10" disabled={busy} onClick={() => load(true)}>Older email</button>}
      </div>}
  </div>;
}
