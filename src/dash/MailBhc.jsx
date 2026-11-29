// Passport Entry › Mail to BHC: the letter to the Bangladesh High Commission to verify Fiji work permits.
// Workers are added by passport number (details from RAIMS Pre EC Check, or typed), each with the work permit number,
// the company and the agent; the letter is made as a PDF and kept with the day it was mailed.
import React from "react";
import { LuMail, LuPlus, LuX, LuSearch, LuShieldCheck, LuRefreshCw, LuFileDown, LuEye, LuSend, LuSettings, LuChevronDown, LuChevronRight, LuTrash2, LuUpload, LuFileSpreadsheet, LuPencil, LuSave } from "react-icons/lu";
import { store, fdate } from "../store.js";
import { act, toast, confirmBox, readUpload, readAsDataUrl } from "../actions.js";
import { canvasPdf } from "../contract.js";
import { drawBhcLetter, loadImg } from "../bhcLetter.js";
import { Field } from "./shared.jsx";
import { Empty } from "../ui.jsx";
import { saveBlob, xlsx } from "../receipt.js";
import { agentsList } from "./Passports.jsx";
import { AgentDatalist } from "./AgentBook.jsx";

const bhc = () => store.S.bhc || { letters: [], companies: [], settings: {} };
const blankCo = { name: "", address: "", email: "", phone: "" };
const newRow = co => ({ k: Math.random().toString(36).slice(2), passport: "", name: "", wp: "", ref: "", agentId: "", company: co ? { ...co, auto: true } : { ...blankCo }, bmet: null, pre: "" });
const today = () => new Date().toISOString().slice(0, 10);

function CompanyPick({ value, onChange }) {
  const list = bhc().companies, [open, setOpen] = React.useState(!value.name);
  // a saved company (or the one copied from the row above) fills its address, e-mail and phone; typing another
  // name starts them empty, while a company typed here keeps its own when its name is corrected
  const pick = name => { const c = list.find(x => x.name === name);
    if (c) return onChange({ name: c.name, address: c.address || "", email: c.email || "", phone: c.phone || "", auto: true });
    onChange(value.auto ? { ...blankCo, name } : { ...value, name }); if (name) setOpen(true); };
  return <div className="bhc-co">
    <div className="row6"><input type="text" value={value.name} list="bhc-companies" placeholder="Company name" aria-label="Company name" onChange={e => pick(e.target.value)} />
      <button type="button" className="btn sm link" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? <LuChevronDown /> : <LuChevronRight />} Address</button></div>
    {open && <div className="bhc-co-more">
      <input type="text" value={value.address} placeholder="Address" aria-label="Company address" onChange={e => onChange({ ...value, address: e.target.value, auto: false })} />
      <div className="row6"><input type="email" value={value.email} placeholder="E-Mail" aria-label="Company e-mail" onChange={e => onChange({ ...value, email: e.target.value, auto: false })} />
        <input type="text" value={value.phone} placeholder="Phone" aria-label="Company phone" onChange={e => onChange({ ...value, phone: e.target.value, auto: false })} /></div></div>}
    {!open && (value.address || value.email || value.phone) && <span className="muted small" data-notr>{[value.address, value.email, value.phone].filter(Boolean).join(" · ")}</span>}
  </div>;
}

function NewLetter({ edit = null, onDone = () => {} }) { // edit: a letter already made, to correct
  const [rows, setRows] = React.useState(() => edit ? edit.items.map(x => ({ ...newRow(), ...x, company: { ...blankCo, ...x.company }, pre: x.bmet?.regNo ? "found" : "" })) : [newRow()]), [date, setDate] = React.useState(edit?.date || today()), [busy, setBusy] = React.useState(""), [prev, setPrev] = React.useState(null);
  const ags = agentsList();
  const set = (k, x) => setRows(rs => rs.map(r => r.k === k ? { ...r, ...x } : r));
  const pre = async r => { // the worker's details from RAIMS Pre EC Check
    const pp = r.passport.replace(/\s+/g, "").toUpperCase(); if (pp.length < 6) return;
    if (rows.some(x => x.k !== r.k && x.passport.replace(/\s+/g, "").toUpperCase() === pp)) return toast(`Passport ${pp} is in the list already.`);
    set(r.k, { pre: "…" });
    const x = await act("raims.preEc", { passport: pp, returnee: "no" }, { quiet: true });
    if (x?.ok && x.entry?.name) set(r.k, { passport: pp, name: x.entry.name, bmet: x.entry.bmet || null, pre: "found" });
    else set(r.k, { passport: pp, bmet: null, pre: "none" });
  };
  const ready = rows.filter(r => r.passport.trim() || r.name.trim() || r.wp.trim());
  const check = () => {
    if (!ready.length) { toast("Add at least one worker."); return false; }
    for (const r of ready) {
      if (r.passport.replace(/\s+/g, "").length < 6) { toast("Check the passport number."); return false; }
      if (r.name.trim().length < 2) { toast(`Enter the name for passport ${r.passport}.`); return false; }
      if (!r.wp.trim()) { toast(`Enter the work permit number for ${r.name}.`); return false; }
      if (!r.company.name.trim()) { toast(`Enter the company for ${r.name}.`); return false; }
    }
    return true;
  };
  const make = async () => {
    const S = bhc().settings, [lh, sg] = await Promise.all([loadImg(S.letterhead), loadImg(S.signature)]);
    return drawBhcLetter({ settings: S, items: ready.map(r => ({ ...r, passport: r.passport.replace(/\s+/g, "").toUpperCase() })), date: new Date(date + "T12:00:00") }, { letterhead: lh, signature: sg });
  };
  const fileName = () => `Letter_${ready.length}_Persons.pdf`;
  const preview = async () => { if (!check()) return; setBusy("preview"); const pages = await make(); setPrev(pages.map(c => c.toDataURL("image/jpeg", 0.8))); setBusy(""); };
  const download = async () => { if (!check()) return; setBusy("pdf"); saveBlob(await canvasPdf(await make()), fileName()); setBusy(""); };
  const send = async () => {
    if (!check()) return;
    if (edit) return sendNow();
    confirmBox(`Save this letter as mailed to BHC on ${fdate(date)}? ${ready.length} workers will be added to the mailed list.`, () => sendNow(), "Save as mailed");
  };
  const sendNow = async () => {
    setBusy("send"); const blob = await canvasPdf(await make()), data = await readAsDataUrl(blob);
    const r = await act("bhc", { op: edit ? "update" : "send", ...(edit ? { id: edit.id } : {}), date, items: ready.map(({ passport, name, wp, ref, agentId, company, bmet }) => ({ passport, name, wp, ref, agentId, company, bmet })), pdf: { name: fileName(), type: "application/pdf", size: blob.size, data } });
    setBusy(""); if (r?.ok) { toast(edit ? `Letter ${r.no} corrected.` : `Letter ${r.no} saved: ${ready.length} workers.`); setRows([newRow()]); setPrev(null); onDone(); }
  };
  const mailto = () => { const S = bhc().settings, n = ready.length;
    location.href = `mailto:${encodeURIComponent(S.mailTo || "")}?subject=${encodeURIComponent(`${S.subject || "Fiji visa verification."} (${n} persons)`)}&body=${encodeURIComponent(`Dear Sir,\n\nPlease find attached the letter for Fiji visa verification of ${n} persons.\n\nWith best regards,\n`)}`; };

  return <div className="card bhc-new">
    <div className="row between"><b>{edit ? `Correct letter ${edit.no}` : "New letter"}</b><label className="row6 small">Date <input type="date" value={date} onChange={e => setDate(e.target.value || today())} /></label></div>
    <p className="muted small">Type the passport number: the name comes from RAIMS Pre EC Check. When it is not there yet, type the name; the details show in the list below once RAIMS has them.</p>
    <div className="bhc-rows">
      {rows.map((r, i) => <div key={r.k} className="bhc-row">
        <span className="bhc-sl">{i + 1}.</span>
        <Field label="Passport No."><div className="preec-pp"><input type="text" value={r.passport} maxLength={20} placeholder="A01234567" style={{ textTransform: "uppercase" }} onChange={e => set(r.k, { passport: e.target.value.toUpperCase(), pre: "" })} onBlur={() => r.pre === "" && pre(r)} />
          {store.S.raimsReady && <button type="button" className="btn sm" disabled={r.pre === "…"} title="Fill from RAIMS Pre EC Check" onClick={() => pre(r)}><LuShieldCheck /> {r.pre === "…" ? "…" : "Pre EC"}</button>}</div>
          {r.pre === "found" && <span className="small ok-txt">Found in Pre EC</span>}{r.pre === "none" && <span className="small bhc-warn">Not in Pre EC yet — type the name</span>}</Field>
        <Field label="Worker Name"><input type="text" value={r.name} maxLength={120} onChange={e => set(r.k, { name: e.target.value.toUpperCase() })} /></Field>
        <Field label="Visa (WP No.)"><input type="text" value={r.wp} maxLength={40} placeholder="PWDS…" style={{ textTransform: "uppercase" }} onChange={e => set(r.k, { wp: e.target.value.toUpperCase() })} /></Field>
        <Field label="Agent / Ref."><input type="text" value={r.ref} list="pp-ref-agents" maxLength={120} placeholder="Agent or reference" onChange={e => { const a = ags.find(x => x.name === e.target.value); set(r.k, { ref: e.target.value, agentId: a ? a.id : "" }); }} /></Field>
        <Field label="Company Name & Address" full><CompanyPick value={r.company} onChange={c => set(r.k, { company: c })} /></Field>
        {rows.length > 1 && <button type="button" className="btn sm link bhc-x" aria-label="Remove worker" onClick={() => setRows(rs => rs.filter(x => x.k !== r.k))}><LuX /></button>}
      </div>)}
    </div>
    <div className="row6 wrap mt10">
      <button type="button" className="btn sm" onClick={() => setRows(rs => [...rs, newRow(rs[rs.length - 1]?.company)])}><LuPlus /> Add worker</button>
      <span className="grow" />
      <span className="muted small">{`${ready.length} workers`}</span>
      <button type="button" className="btn sm" disabled={!!busy} onClick={preview}><LuEye /> {busy === "preview" ? "…" : "Preview"}</button>
      <button type="button" className="btn sm" disabled={!!busy} onClick={download}><LuFileDown /> {busy === "pdf" ? "…" : "Generate letter (PDF)"}</button>
      <button type="button" className="btn sm" onClick={mailto} disabled={!ready.length}><LuMail /> Open e-mail</button>
      {edit && <button type="button" className="btn sm link" onClick={onDone}><LuX /> Cancel</button>}
      <button type="button" className="btn sm pri" disabled={!!busy} onClick={send}>{edit ? <LuSave /> : <LuSend />} {busy === "send" ? "…" : edit ? "Save changes" : "Save as mailed"}</button>
    </div>
    {prev && <div className="bhc-prev mt10">{prev.map((src, i) => <img key={i} src={src} alt={`Letter page ${i + 1}`} />)}<button type="button" className="btn sm link" onClick={() => setPrev(null)}><LuX /> Close preview</button></div>}
    <datalist id="bhc-companies">{bhc().companies.map(c => <option key={c.id} value={c.name} />)}</datalist>
    <AgentDatalist id="pp-ref-agents" />
  </div>;
}

function Settings() {
  const S = bhc().settings, [v, setV] = React.useState({ to: S.to, subject: S.subject, cc: S.cc, signer: S.signer, mailTo: S.mailTo || "" }), [files, setFiles] = React.useState({});
  const pick = k => async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { const up = await readUpload(f, { imageMax: k === "letterhead" ? 2480 : 900 }); setFiles(x => ({ ...x, [k]: up })); } catch (err) { toast(err.message); } };
  const save = async () => { const r = await act("bhc", { op: "settings", settings: { ...v, ...files } }); if (r?.ok) { toast("Saved."); setFiles({}); } };
  return <div className="card bhc-set">
    <div className="grid2">
      <Field label="To"><textarea rows={3} value={v.to} onChange={e => setV({ ...v, to: e.target.value })} /></Field>
      <Field label="Subject"><input type="text" value={v.subject} onChange={e => setV({ ...v, subject: e.target.value })} /></Field>
      <Field label="Copy to (left, under Enclosure)"><textarea rows={5} value={v.cc} onChange={e => setV({ ...v, cc: e.target.value })} /></Field>
      <Field label="Signed by (right, under the signature)"><textarea rows={5} value={v.signer} onChange={e => setV({ ...v, signer: e.target.value })} /></Field>
      <Field label="BHC e-mail (for Open e-mail)"><input type="email" value={v.mailTo} onChange={e => setV({ ...v, mailTo: e.target.value })} placeholder="mission@…" /></Field>
      <Field label="Letter pad and signature"><div className="row6 wrap">
        <label className="btn sm"><LuUpload /> {files.letterhead ? "Pad chosen" : "Letter pad (A4 picture)"}<input type="file" accept="image/*" hidden onChange={pick("letterhead")} /></label>
        <label className="btn sm"><LuUpload /> {files.signature ? "Signature chosen" : "Signature (PNG)"}<input type="file" accept="image/*" hidden onChange={pick("signature")} /></label></div></Field>
    </div>
    <button type="button" className="btn sm pri mt10" onClick={save}>Save</button>
  </div>;
}

export function MailBhc() {
  const B = bhc(), me = (store.S.users || []).find(x => x.id === store.S.session), [q, setQ] = React.useState(""), [open, setOpen] = React.useState(null), [set, setSet] = React.useState(false), [ed, setEd] = React.useState({ key: 1, L: null });
  const edit = L => { setEd(e => ({ key: e.key + 1, L })); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const all = B.letters.flatMap(L => L.items.map((it, i) => ({ ...it, L, i })));
  const ql = q.trim().toLowerCase();
  const list = ql ? all.filter(x => [x.name, x.passport, x.wp, x.company?.name, x.ref].join(" ").toLowerCase().includes(ql)) : all;
  const pending = all.filter(x => !x.bmet?.regNo).length;
  const recheck = async () => { const r = await act("bhc", { op: "recheck" }); if (r?.ok) toast("Checking Pre EC again. The list updates as RAIMS answers."); };
  const remove = L => confirmBox(`Remove letter ${L.no} (${L.items.length} workers) from the list?`, () => act("bhc", { op: "remove", id: L.id }), "Remove");
  const excel = () => xlsx("Mail to BHC", [["SL", "Worker Name", "Passport No.", "Visa (WP No.)", "Company", "Agent / Ref.", "Mailed", "Letter", "Persons in letter", "BMET Reg. No", "BIO Finger", "Availability", "NID", "Date of Birth"].map(v => ({ v, s: 1 })),
    ...list.map((x, i) => [i + 1, x.name, x.passport, x.wp, x.company?.name, x.ref, x.L.date, x.L.no, x.L.items.length, x.bmet?.regNo || "", x.bmet?.finger || "", x.bmet?.available || "", x.bmet?.nid || "", x.bmet?.dob || ""])]);
  return <>
    <div className="ec-head"><div><h2>Mail to BHC</h2><p className="muted small">Letters to the Bangladesh High Commission to verify Fiji work permits, and the workers mailed in each.</p></div>
      {me?.role === "admin" && <button type="button" className="btn sm" onClick={() => setSet(!set)}><LuSettings /> Letter details</button>}</div>
    {set && <Settings />}
    <NewLetter key={ed.key} edit={ed.L} onDone={() => setEd(e => ({ key: e.key + 1, L: null }))} />

    <div className="ec-tools mt14"><b>{`Letters mailed (${B.letters.length})`}</b></div>
    {B.letters.length ? <div className="tbl ec-tbl"><table><thead><tr><th>Letter</th><th>Mailed</th><th>Persons</th><th>Companies</th><th>Agents</th><th></th></tr></thead><tbody>
      {B.letters.map(L => <React.Fragment key={L.id}><tr>
        <td className="b"><button type="button" className="btn sm link" onClick={() => setOpen(open === L.id ? null : L.id)} aria-expanded={open === L.id}>{open === L.id ? <LuChevronDown /> : <LuChevronRight />} {`Letter ${L.no}`}</button>{L.edited && <div className="muted small">{`Corrected ${fdate(L.edited)}`}</div>}</td>
        <td>{fdate(L.date)}</td><td className="num b">{L.items.length}</td>
        <td data-notr>{[...new Set(L.items.map(x => x.company?.name).filter(Boolean))].join(", ")}</td>
        <td data-notr>{[...new Set(L.items.map(x => x.ref).filter(Boolean))].join(", ") || "—"}</td>
        <td className="row6">{L.pdf && <a className="btn sm" href={L.pdf.data} download={L.pdf.name}><LuFileDown /> PDF</a>}<button type="button" className="btn sm" onClick={() => edit(L)}><LuPencil /> Edit</button>{me?.role === "admin" && <button type="button" className="btn sm link" aria-label="Remove letter" onClick={() => remove(L)}><LuTrash2 /></button>}</td></tr>
        {open === L.id && <tr className="bhc-open"><td colSpan={6}><ol className="bhc-ol">{L.items.map((x, i) => <li key={i} data-notr><b>{x.name}</b> · {x.passport} · {x.wp} · {x.company?.name}{x.ref ? ` · ${x.ref}` : ""}</li>)}</ol></td></tr>}
      </React.Fragment>)}</tbody></table></div> : <Empty>No letter mailed yet.</Empty>}

    <div className="ec-tools mt14">
      <b>{`Workers mailed (${all.length})`}</b><span className="grow" />
      <label className="ec-search mr-search"><input type="text" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, passport, work permit, company or agent" aria-label="Search workers mailed" /><LuSearch /></label>
      {pending > 0 && store.S.raimsReady && <button type="button" className="btn soft" onClick={recheck}><LuRefreshCw /> {`Check Pre EC again (${pending})`}</button>}
      <button type="button" className="btn" disabled={!list.length} onClick={excel}><LuFileSpreadsheet /> Excel</button>
    </div>
    {list.length ? <div className="tbl ec-tbl grid"><table><thead><tr><th>SL</th><th>Worker Name</th><th>Passport No.</th><th>Visa (WP No.)</th><th>Company</th><th>Agent / Ref.</th><th>Mailed</th><th>BMET Reg. No</th><th>BIO Finger</th><th>Availability</th><th>NID</th><th>Date of Birth</th></tr></thead><tbody>
      {list.map((x, i) => <tr key={x.L.id + x.i}>
        <td>{i + 1}</td><td className="b" data-notr>{x.name}{x.bmet?.nameBn && x.bmet.nameBn !== x.name && <div className="muted small">{x.bmet.nameBn}</div>}</td>
        <td className="num ec-ref" data-notr>{x.passport}</td><td className="num" data-notr>{x.wp}</td><td data-notr>{x.company?.name}</td><td data-notr>{x.ref || "—"}</td>
        <td>{fdate(x.L.date)}<div className="muted small">{`Letter ${x.L.no} · ${x.L.items.length} persons`}</div></td>
        {x.bmet?.regNo ? <><td className="num" data-notr>{x.bmet.regNo}</td>
          <td><span className={`ec-badge ${/success/i.test(x.bmet.finger) ? "s-approved" : "s-rejected"}`}>{x.bmet.finger || "—"}</span></td>
          <td><span className={`ec-badge ${/^available/i.test(x.bmet.available) ? "s-approved" : "s-rejected"}`}>{x.bmet.available || "—"}</span></td>
          <td className="num" data-notr>{x.bmet.nid || "—"}</td><td className="num">{x.bmet.dob || "—"}</td></>
          : <td colSpan={5} className="muted small">Not in Pre EC yet</td>}
      </tr>)}</tbody></table></div> : <Empty>{q ? "No worker matches." : "No worker mailed yet."}</Empty>}
  </>;
}
