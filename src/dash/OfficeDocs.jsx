/* Office documents: the office's important papers in folders, behind a PIN (admin and staff). Files can be viewed,
   downloaded and sent to a colleague; the admin connects the office's Dropbox, where these and Payments & receipts
   are saved every day. */
import React from "react";
import { LuFolderLock, LuFolder, LuFolderPlus, LuUpload, LuDownload, LuEye, LuSend, LuTrash2, LuLock, LuKeyRound, LuInbox, LuSearch, LuPencil, LuFolderInput, LuCloud, LuCloudOff, LuRefreshCw, LuX, LuFileText, LuFileImage, LuFileSpreadsheet, LuFile, LuMail, LuFileBadge as LuFileStamp, LuFileUser, LuSignature, LuFolderOpen, LuLockOpen, LuChevronRight } from "react-icons/lu";
import { store, commit, me, fdate } from "../store.js";
import { act, toast, confirmBox, readAsDataUrl, openModal } from "../actions.js";
import { passports, hasContract } from "./Passports.jsx";
import { Empty } from "../ui.jsx";
import { LuNotebookPen } from "react-icons/lu";
import { LetterPadTool } from "./LetterPad.jsx";

const kb = n => n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
const iconOf = n => /\.(jpe?g|png|webp|gif)$/i.test(n) ? LuFileImage : /\.(xlsx?|csv)$/i.test(n) ? LuFileSpreadsheet : /\.(pdf|docx?|txt)$/i.test(n) ? LuFileText : LuFile;
const when = s => { try { return new Date(s).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return s; } };

function PinBox({ setup, admin }) {
  const [pin, setPin] = React.useState(""), [pin2, setPin2] = React.useState(""), [busy, setBusy] = React.useState(false);
  const go = async e => { e.preventDefault();
    if (setup) { if (pin !== pin2) return toast("The two PINs are not the same."); setBusy(true); await act("docs.pin", { pin }); setBusy(false); return; }
    setBusy(true); const r = await act("docs.unlock", { pin }, { quiet: false }); setBusy(false); if (!r) setPin(""); };
  if (setup && !admin) return <div className="card od-pin"><LuFolderLock className="od-big" /><h3>Office documents</h3><p className="muted">The admin has not set the PIN yet. Ask the admin to set it.</p></div>;
  return <form className="card od-pin" onSubmit={go}>
    <LuFolderLock className="od-big" /><h3>{setup ? "Set the PIN for office documents" : "Enter the PIN"}</h3>
    <p className="muted small">{setup ? "4 to 8 digits. Give it to the staff who may open the office documents." : "Office documents open for 30 minutes after the PIN."}</p>
    <input className="od-pinin" type="password" inputMode="numeric" autoComplete="off" maxLength={8} value={pin} autoFocus onChange={e => setPin(e.target.value.replace(/\D/g, ""))} placeholder="••••" aria-label="PIN" />
    {setup && <input className="od-pinin" type="password" inputMode="numeric" autoComplete="off" maxLength={8} value={pin2} onChange={e => setPin2(e.target.value.replace(/\D/g, ""))} placeholder="Again" aria-label="PIN again" />}
    <button className="btn pri" disabled={busy || pin.length < 4}><LuKeyRound /> {busy ? "…" : setup ? "Save PIN" : "Open"}</button>
  </form>;
}

function SendBox({ f, people, onClose }) {
  const [to, setTo] = React.useState([]), [note, setNote] = React.useState(""), uid = store.S.session;
  return <div className="od-send"><b>Send "{f.ref.name}" to</b>
    <div className="od-people">{people.filter(p => p.id !== uid).map(p => <label key={p.id} className={`od-pp${to.includes(p.id) ? " on" : ""}`}><input type="checkbox" checked={to.includes(p.id)} onChange={e => setTo(e.target.checked ? [...to, p.id] : to.filter(x => x !== p.id))} /> {p.name} <i>{p.title}</i></label>)}</div>
    <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="A note (optional)" maxLength={300} />
    <div className="row6"><button className="btn sm pri" disabled={!to.length} onClick={async () => { if (await act("docs.file", { op: "send", id: f.id, to, note })) onClose(); }}><LuSend /> Send</button><button className="btn sm" onClick={onClose}>Cancel</button></div>
  </div>;
}

function Dropbox({ D }) {
  const [key, setKey] = React.useState(D.appKey || ""); // the steps and the key show only while Dropbox is not connected
  return <div className="card od-dbx">
    <div className="row between od-wr"><b className="row6">{D.connected ? <LuCloud /> : <LuCloudOff />} Dropbox backup {D.connected && <span className="ec-badge s-approved">Connected</span>}</b>
      {D.connected && <div className="row6"><button className="btn sm" disabled={D.running} onClick={() => act("dropbox.backup", {})}><LuRefreshCw /> {D.running ? "Backing up…" : "Back up now"}</button>
        <button className="btn sm link danger" onClick={() => confirmBox("Disconnect Dropbox? Nothing already in Dropbox is deleted.", () => act("dropbox.disconnect", {}), "Disconnect")}>Disconnect</button></div>}</div>
    {D.connected ? <p className="small">Account: <b data-notr>{D.account?.name}{D.account?.email ? ` · ${D.account.email}` : ""}</b>. Every night after 2 am, the office documents and everything in Payments &amp; receipts (Money receipts, Agent accounts, Main account, Transaction history, Other accounts, Passport Delivery List, Due Amount List, Salary accounts, Statements, the full data and every attached slip) are saved in Dropbox › Apps › your app, in a folder for each day.</p>
      : <p className="small">Connect the office's Dropbox: the office documents and Payments &amp; receipts are then saved there every day.</p>}
    {D.last && <p className={`small ${D.last.ok ? "ok-txt" : "err-txt"}`}>Last backup: {when(D.last.at)} · {D.last.msg}</p>}
    {!D.connected && <>
      <ol className="small od-steps">
        <li>Sign in at <a href="https://www.dropbox.com/developers/apps" target="_blank" rel="noopener">dropbox.com/developers/apps</a> with the office's Dropbox account and press <b>Create app</b>.</li>
        <li>Choose <b>Scoped access</b>, then <b>App folder</b>, give a name (e.g. MAM Office Backup) and create it.</li>
        <li>On the <b>Permissions</b> tab tick <b>files.content.write</b> and <b>files.content.read</b>, then press <b>Submit</b>.</li>
        <li>On the <b>Settings</b> tab, under Redirect URIs, add <code data-notr>{D.redirect}</code> and press Add.</li>
        <li>Copy the <b>App key</b> from the Settings tab, paste it below and press <b>Connect Dropbox</b>.</li>
      </ol>
      <div className="row6 od-wr"><input type="text" value={key} onChange={e => setKey(e.target.value.trim())} placeholder="Dropbox app key" aria-label="Dropbox app key" data-notr />
        <button className="btn sm pri" disabled={!key} onClick={async () => { const r = await act("dropbox.connect", { appKey: key }, { quiet: true }); if (r?.url) location.href = r.url; }}><LuCloud /> Connect Dropbox</button></div>
    </>}
  </div>;
}

/* Employment contract: pick a passport from BMET Passport Entry and make its contract (the same as its "Contract" button) */
function ContractTool() {
  const [q, setQ] = React.useState(""), ql = q.trim().toLowerCase();
  const all = passports().filter(p => (p.lists || ["bmet"]).includes("bmet") && hasContract(p.country));
  const list = (ql ? all.filter(p => `${p.name} ${p.passport} ${p.country} ${p.ref || ""}`.toLowerCase().includes(ql)) : all).slice(0, 60);
  return <div>
    <div className="row between od-wr od-bar"><div><h3 className="m0">Employment Contract Generator</h3><p className="muted small m0">Choose a passport saved in BMET Passport Entry. Countries with a contract form only.</p></div>
      <label className="od-search"><LuSearch /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Name, passport, country, Ref." autoFocus /></label></div>
    {list.length ? <div className="od-list">{list.map(p => <div key={p.id} className="od-item">
      <span className="od-ico"><LuSignature /></span>
      <div className="od-info"><b data-notr>{p.name}</b><span className="muted small" data-notr>{p.passport} · {p.country}{p.ref ? ` · ${p.ref}` : ""}</span></div>
      <div className="od-acts"><button className="btn sm pri" onClick={() => openModal("contract", { v: { ...p, id: p.id, job: p.job || {}, ppCopyRef: p.ppCopy ? { ...p.ppCopy, data: `/api/files/${p.ppCopy.id}` } : null }, sig: true })}>
        <LuSignature /> {p.contract ? "Contract ✓ · open" : "Generate contract"}</button></div></div>)}</div>
      : <Empty>{ql ? "No passport matches." : "No passport in BMET Passport Entry has a country with a contract form yet."}</Empty>}
  </div>;
}

export function OfficeDocs({ tools } = {}) {
  const S = store.S, D = S.docs || {}, u = me(), admin = u?.role === "admin", ui = store.ui;
  const [q, setQ] = React.useState(""), [send, setSend] = React.useState(null), [busy, setBusy] = React.useState(false), [chPin, setChPin] = React.useState(false), [, tick] = React.useState(0), [lockFor, setLockFor] = React.useState(null), [open0, setOpen0] = React.useState({});
  React.useEffect(() => { const m = new URLSearchParams(location.search).get("dbx"); if (m) { toast(m); history.replaceState(null, "", location.pathname + location.hash); } }, []);
  React.useEffect(() => { if (!D.until) return; const t = setInterval(() => { if (Date.parse(D.until) < Date.now()) { act("docs.lock", {}, { quiet: true }); } tick(x => x + 1); }, 30000); return () => clearInterval(t); }, [D.until]);
  if (!D.hasPin) return <><h2>Office documents</h2><PinBox setup admin={admin} /></>;
  if (!D.open) return <><h2>Office documents</h2><PinBox /></>;
  const folders = D.folders || [], files = D.files || [], uid = S.session, tool = tools && ["bhc", "stamp", "noc", "contract", "letterpad"].includes(ui.docTool) ? ui.docTool : "files";
  const sel = ui.docFolder === "received" || folders.some(f => f.id === ui.docFolder) ? ui.docFolder : folders.find(f => !f.parent)?.id || "";
  const byId = id => folders.find(f => f.id === id), pathOf = f => { const out = []; let x = f, n = 0; while (x && n++ < 30) { out.unshift(x); x = x.parent ? byId(x.parent) : null; } return out; };
  const kids = id => folders.filter(f => (f.parent || "") === (id || "")).sort((a, b) => a.name.localeCompare(b.name));
  const expanded = id => open0[id] ?? (sel && sel !== "received" && pathOf(byId(sel)).some(x => x.id === id));
  const setSel = id => { ui.docFolder = id; commit(); };
  const received = files.filter(x => (x.sentTo || []).some(s => s.uid === uid));
  const ql = q.trim().toLowerCase(), list = (ql ? files.filter(x => `${x.ref.name} ${x.note} ${x.byName}`.toLowerCase().includes(ql)) : sel === "received" ? received : files.filter(x => x.folder === sel));
  const cur = folders.find(f => f.id === sel), curLocked = !!cur?.locked;
  const upload = async e => { const F = [...(e.target.files || [])]; e.target.value = ""; if (!F.length || !cur) return;
    const big = F.find(f => f.size > 20 * 1048576); if (big) return toast(`${big.name} is larger than 20 MB.`);
    setBusy(true); try { for (const f of F) await act("docs.file", { op: "add", folder: cur.id, files: [{ name: f.name, data: await readAsDataUrl(f) }] }, { quiet: F.length > 1 }); if (F.length > 1) toast(`${F.length} files saved in "${cur.name}".`); } finally { setBusy(false); } };
  const newFolder = parent => { const n = prompt(parent ? `Name of the new folder inside "${parent.name}"` : "Name of the new folder"); if (n && n.trim()) act("docs.folder", { op: "add", name: n.trim(), parent: parent?.id || "" }).then(r => { if (r?.id) setSel(r.id); }); };
  const tree = (pid, depth) => kids(pid).map(f => { const sub = kids(f.id).length > 0, ex = expanded(f.id);
    return <React.Fragment key={f.id}>
      <div className={`od-f${sel === f.id && !ql ? " on" : ""}`} style={{ paddingLeft: 8 + depth * 14 }}>
        <button type="button" className="od-tw" aria-label={ex ? "Close" : "Open"} onClick={() => setOpen0({ ...open0, [f.id]: !ex })} style={{ visibility: sub ? "visible" : "hidden" }}><LuChevronRight style={{ transform: ex ? "rotate(90deg)" : "" }} /></button>
        <button type="button" className="od-fn" onClick={() => setSel(f.id)} data-notr>{f.hasPin ? (f.locked ? <LuLock className="od-lk" /> : <LuLockOpen className="od-lk" />) : <LuFolder />} <span>{f.name}</span>{!f.locked && <i>{f.n}</i>}</button></div>
      {sub && ex && tree(f.id, depth + 1)}</React.Fragment>; });
  const left = Math.max(0, Math.round((Date.parse(D.until) - Date.now()) / 60000));
  return <div className="od">
    <div className="row between od-wr"><h2 className="row6"><LuFolderLock /> Office documents</h2>
      <div className="row6 od-wr"><span className="muted small">Locks in {left} min</span>
        {admin && <button className="btn sm" onClick={() => setChPin(!chPin)}><LuKeyRound /> Change PIN</button>}
        <button className="btn sm" onClick={() => act("docs.lock", {}, { quiet: true })}><LuLock /> Lock</button></div></div>
    {chPin && <ChangePin onDone={() => setChPin(false)} />}
    {tools && <nav className="pay-tabs od-tabs" aria-label="Office documents">{[["files", "Documents", LuFolderOpen], ["bhc", "Mail to BHC", LuMail], ["stamp", "Stamp", LuFileStamp], ["noc", "NOC", LuFileUser], ["contract", "Employment Contract", LuSignature], ["letterpad", "Letter Pad", LuNotebookPen]].map(([k, l, I]) =>
      <button key={k} className={tool === k ? "on" : ""} aria-current={tool === k ? "page" : undefined} onClick={() => { ui.docTool = k; commit(); }}><I /> {l}</button>)}</nav>}
    {tool === "contract" ? <ContractTool /> : tool === "letterpad" ? <LetterPadTool /> : tool !== "files" ? tools[tool] : <>
    {admin && D.dropbox && <Dropbox D={D.dropbox} />}
    <div className="od-grid">
      <aside className="od-side">
        <button className="btn sm pri od-new" onClick={() => newFolder(null)}><LuFolderPlus /> New folder</button>
        <button className={`od-f${sel === "received" && !ql ? " on" : ""}`} onClick={() => setSel("received")}><LuInbox /> <span>Received</span>{received.length > 0 && <i>{received.length}</i>}</button>
        {tree("", 0)}
        {!folders.length && <p className="muted small">No folder yet. Make one with "New folder".</p>}
      </aside>
      <section className="od-main">
        <div className="row between od-wr od-bar">
          <b data-notr className="od-crumb">{ql ? `Search: ${q}` : sel === "received" ? "Received" : cur ? pathOf(cur).map((x, i, a) => <React.Fragment key={x.id}>{i > 0 && <LuChevronRight />}<button type="button" className={i === a.length - 1 ? "on" : ""} onClick={() => setSel(x.id)}>{x.name}</button></React.Fragment>) : ""}</b>
          <div className="row6 od-wr">
            <label className="od-search"><LuSearch /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search all files" /></label>
            {cur && !ql && !curLocked && <>
              <button className="btn sm" onClick={() => newFolder(cur)}><LuFolderPlus /> Folder inside</button>
              {cur.hasPin ? <><button className="btn sm" onClick={() => act("docs.folder", { op: "close", id: cur.id }, { quiet: true })}><LuLock /> Lock now</button>
                  {(admin || cur.by === uid) && <button className="btn sm" onClick={() => setLockFor(cur.id)}><LuKeyRound /> Change PIN</button>}
                  {(admin || cur.by === uid) && <button className="btn sm link" onClick={() => confirmBox(`Remove the PIN of "${cur.name}"? Everyone who opens Office documents can then open it.`, () => act("docs.folder", { op: "unlockpin", id: cur.id }), "Remove")}><LuLockOpen /> Remove lock</button>}</>
                : (admin || cur.by === uid) && <button className="btn sm" onClick={() => setLockFor(cur.id)}><LuLock /> Lock with PIN</button>}
              <button className="btn sm" onClick={() => { const n = prompt("New name of the folder", cur.name); if (n && n.trim() && n.trim() !== cur.name) act("docs.folder", { op: "rename", id: cur.id, name: n.trim() }); }}><LuPencil /> Rename</button>
              {(admin || cur.by === uid) && <button className="btn sm link danger" onClick={() => confirmBox(`Delete the folder "${cur.name}"? It must be empty.`, () => act("docs.folder", { op: "delete", id: cur.id }), "Delete")}><LuTrash2 /></button>}
              <label className={`btn sm pri${busy ? " disabled" : ""}`}><LuUpload /> {busy ? "Uploading…" : "Upload files"}<input type="file" multiple hidden disabled={busy} onChange={upload} /></label></>}
          </div></div>
        {lockFor && cur && lockFor === cur.id && !curLocked && <FolderPinSet f={cur} onDone={() => setLockFor(null)} />}
        {cur && !ql && curLocked ? <FolderOpen f={cur} /> : <>
        {cur && !ql && kids(cur.id).length > 0 && <div className="od-subs">{kids(cur.id).map(f => <button key={f.id} className="od-sub" onClick={() => setSel(f.id)} data-notr>{f.hasPin ? (f.locked ? <LuLock /> : <LuLockOpen />) : <LuFolder />} <span>{f.name}</span>{!f.locked && <i>{f.n}</i>}</button>)}</div>}
        {list.length ? <div className="od-list">{list.map(x => { const I = iconOf(x.ref.name), f = folders.find(y => y.id === x.folder), mine = (x.sentTo || []).filter(s => s.uid === uid);
          return <div key={x.id} className="od-item">
            <span className="od-ico"><I /></span>
            <div className="od-info"><b data-notr>{x.ref.name}</b>
              <span className="muted small" data-notr>{kb(x.ref.size || 0)} · {x.byName} · {when(x.at)}{(ql || sel === "received") && f ? ` · ${f.name}` : ""}</span>
              {x.note && <span className="small" data-notr>{x.note}</span>}
              {mine.map((s, i) => <span key={i} className="small od-from" data-notr><LuSend /> {s.fromName} sent this {when(s.at)}{s.note ? `: ${s.note}` : ""}</span>)}
              {send === x.id && <SendBox f={x} people={D.people || []} onClose={() => setSend(null)} />}</div>
            <div className="od-acts">
              <a className="btn sm" href={x.ref.data} target="_blank" rel="noopener"><LuEye /> View</a>
              <a className="btn sm" href={x.ref.data} download={x.ref.name}><LuDownload /></a>
              <button className="btn sm" onClick={() => setSend(send === x.id ? null : x.id)}><LuSend /> Send</button>
              <button className="btn sm" title="Rename" aria-label="Rename" onClick={() => { const ext = (/\.[a-z0-9]{1,6}$/i.exec(x.ref.name) || [""])[0], base = ext ? x.ref.name.slice(0, -ext.length) : x.ref.name;
                const n = prompt("New name of the document", base); if (n && n.trim() && n.trim() !== base) act("docs.file", { op: "rename", id: x.id, name: n.trim() + (ext && !n.trim().toLowerCase().endsWith(ext.toLowerCase()) ? ext : "") }); }}><LuPencil /></button>
              <select className="od-move" value="" onChange={e => e.target.value && act("docs.file", { op: "move", id: x.id, folder: e.target.value })} aria-label="Move to folder" title="Move to folder">
                <option value="">Move…</option>{folders.filter(y => y.id !== x.folder && !y.locked).map(y => <option key={y.id} value={y.id}>{pathOf(y).map(z => z.name).join(" › ")}</option>)}</select>
              {(admin || x.by === uid) && <button className="btn sm link danger" onClick={() => confirmBox(`Delete "${x.ref.name}"?`, () => act("docs.file", { op: "delete", id: x.id }), "Delete")} aria-label="Delete"><LuTrash2 /></button>}
            </div>
          </div>; })}</div>
          : <Empty>{ql ? "No file matches." : sel === "received" ? "Nothing has been sent to you yet." : folders.length ? "No files in this folder. Press Upload files." : "Make a folder first."}</Empty>}</>}
      </section>
    </div></>}
  </div>;
}

function ChangePin({ onDone }) {
  const [old, setOld] = React.useState(""), [pin, setPin] = React.useState("");
  return <form className="card row6 od-wr od-chpin" onSubmit={async e => { e.preventDefault(); if (await act("docs.pin", { old, pin })) onDone(); }}>
    <input type="password" inputMode="numeric" maxLength={8} value={old} onChange={e => setOld(e.target.value.replace(/\D/g, ""))} placeholder="Current PIN" aria-label="Current PIN" />
    <input type="password" inputMode="numeric" maxLength={8} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ""))} placeholder="New PIN (4–8 digits)" aria-label="New PIN" />
    <button className="btn sm pri" disabled={old.length < 4 || pin.length < 4}>Save PIN</button><button type="button" className="btn sm" onClick={onDone}><LuX /></button>
  </form>;
}

/* a locked folder: its own PIN opens it (for 30 minutes on this account) */
function FolderOpen({ f }) {
  const [pin, setPin] = React.useState(""), [busy, setBusy] = React.useState(false);
  return <form className="card od-pin od-fpin" onSubmit={async e => { e.preventDefault(); setBusy(true); const r = await act("docs.folder", { op: "open", id: f.id, pin }); setBusy(false); if (!r) setPin(""); }}>
    <LuLock className="od-big" /><h3 data-notr>{f.name}</h3><p className="muted small">This folder is locked. Enter its PIN.</p>
    <input className="od-pinin" type="password" inputMode="numeric" autoComplete="off" maxLength={8} value={pin} autoFocus onChange={e => setPin(e.target.value.replace(/\D/g, ""))} placeholder="••••" aria-label="Folder PIN" />
    <button className="btn pri" disabled={busy || pin.length < 4}><LuLockOpen /> {busy ? "…" : "Open folder"}</button>
  </form>;
}
function FolderPinSet({ f, onDone }) {
  const [a, setA] = React.useState(""), [b, setB] = React.useState("");
  return <form className="card row6 od-wr od-chpin" onSubmit={async e => { e.preventDefault(); if (a !== b) return toast("The two PINs are not the same."); if (await act("docs.folder", { op: "lock", id: f.id, pin: a })) onDone(); }}>
    <b data-notr>PIN for "{f.name}"</b>
    <input type="password" inputMode="numeric" maxLength={8} value={a} onChange={e => setA(e.target.value.replace(/\D/g, ""))} placeholder="PIN (4–8 digits)" aria-label="Folder PIN" />
    <input type="password" inputMode="numeric" maxLength={8} value={b} onChange={e => setB(e.target.value.replace(/\D/g, ""))} placeholder="Again" aria-label="Folder PIN again" />
    <button className="btn sm pri" disabled={a.length < 4}><LuLock /> Lock folder</button><button type="button" className="btn sm" onClick={onDone}><LuX /></button>
  </form>;
}
