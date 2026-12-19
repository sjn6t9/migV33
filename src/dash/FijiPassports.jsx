// Passport Entry › Fiji Passport Entry: trade, experience, returnee, reference, and what was handed in with the passport
import React from "react";
import { LuCheck, LuSearch, LuPencil, LuTrash2, LuX, LuFileSpreadsheet, LuReceipt, LuUpload, LuEye, LuScanLine } from "react-icons/lu";
import { store } from "../store.js";
import { act, confirmBox, openModal, toast, readUpload } from "../actions.js";
import { Field } from "./shared.jsx";
import { Empty } from "../ui.jsx";
import { passports, inList, CountrySelect, findPP, findOther } from "./Passports.jsx";
import { xlsx } from "../receipt.js";
import { PpCopyRead, PP_LABEL } from "./PpCopy.jsx";
import { ModalFrame } from "../ui.jsx";
import { AgentDatalist, VStatusCell, vsRow, AgentInput } from "./AgentBook.jsx";

const agentsList = () => store.S.users.filter(u => u.role === "agent").map(u => ({ id: u.id, name: u.agent?.business || u.name })).sort((a, b) => a.name.localeCompare(b.name));
const DOCS = [["photo", "Photo"], ["police", "Police clearance"], ["medical", "Medical report"]];
const PI = ["fatherName", "motherName", "dob", "birthPlace", "address", "issuePlace", "issueDate", "expiryDate"];
const blank = () => ({ name: "", passport: "", ref: "", agentId: "", mobile: "", gender: "", info: {}, fiji: { profession: "", experience: "", returnee: "no", prevCountry: "", submitted: "original", docs: [], note: "" } });
const day = iso => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "");

export function FijiPassportEntry() {
  const [f, setF] = React.useState(blank), [edit, setEdit] = React.useState(null), [busy, setBusy] = React.useState(false), [q, setQ] = React.useState("");
  const set = v => setF(o => ({ ...o, ...v })), setI = v => setF(o => ({ ...o, info: { ...o.info, ...v } })), setJ = v => setF(o => ({ ...o, fiji: { ...o.fiji, ...v } })), J = f.fiji;
  const ags = agentsList(), refAgent = f.agentId && ags.find(a => a.id === f.agentId);
  const all = passports().filter(p => p.fiji && inList("fiji")(p)), s0 = q.trim().toLowerCase();
  const list = all.filter(p => !s0 || [p.name, p.passport, p.ref, p.fiji.profession, p.fiji.prevCountry].some(v => (v || "").toLowerCase().includes(s0)));
  // a passport already entered (e.g. in BMET) fills the name and reference
  const known = !edit && findPP(f.passport, "visa");
  const save = async e => {
    e.preventDefault(); setBusy(true);
    const r = await act("admin.passport", { op: "fiji", id: edit, name: f.name, passport: f.passport, ref: f.ref, agentId: f.agentId, mobile: f.agentId || f.ref.trim() ? "" : f.mobile, fiji: { ...J, experience: Number(J.experience) || 0 }, gender: f.gender, info: Object.fromEntries(PI.map(k => [k, f.info[k] || ""])), ...(f.ppCopy?.data ? { ppCopy: f.ppCopy } : {}) }); setBusy(false);
    if (r) { setF(blank()); setEdit(null); }
  };
  const start = p => { setEdit(p.id); setF({ name: p.name, passport: p.passport, ref: p.ref || "", agentId: p.agentId || "", mobile: p.mobile || "", fiji: { ...blank().fiji, ...p.fiji, experience: String(p.fiji.experience ?? "") }, ppCopy: p.ppCopy || undefined, gender: p.gender || "", info: Object.fromEntries(PI.map(k => [k, p.info?.[k] || ""])) }); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const docsText = p => DOCS.filter(([k]) => p.fiji.docs?.includes(k)).map(([, l]) => l);
  const excel = () => xlsx("Fiji passports", [["SL", "Full name", "Passport No.", "Profession", "Experience (years)", "Returnee", "Came back from", "Ref. / Agent", "Passport handed in", "Photo", "Police clearance", "Medical report", "Note", "Added"].map(v => ({ v, s: 1 })),
    ...list.map((p, i) => [i + 1, p.name, p.passport, p.fiji.profession, p.fiji.experience, p.fiji.returnee === "yes" ? "Yes" : "No", p.fiji.prevCountry, p.ref, p.fiji.submitted === "photocopy" ? "Photocopy" : "Original", ...DOCS.map(([k]) => (p.fiji.docs?.includes(k) ? "Yes" : "No")), p.fiji.note, day(p.fiji.at || p.at)])],
    [5, 24, 14, 18, 10, 9, 16, 22, 12, 7, 10, 10, 30, 12], `fiji-passports-${new Date().toISOString().slice(0, 10)}.xlsx`);
  return <>
    <div className="ec-head"><div><h2>Fiji Passport Entry</h2><p className="muted small">Passports for Fiji: trade, experience, whether the person worked abroad before, who referred them, and what was handed in with the passport.</p></div></div>
    <form className="card" onSubmit={save} noValidate>
      {edit && <p className="small"><span className="ec-badge">{`Editing ${f.passport}`}</span><button type="button" className="btn sm link" onClick={() => { setEdit(null); setF(blank()); }}><LuX /> Cancel</button></p>}
      <PpCopyRead value={f.ppCopy} onFile={v => set({ ppCopy: v })} onRead={x => { const top = {}, info = {}, done = [];
        if (x.name && !f.name.trim()) { top.name = x.name; done.push(PP_LABEL.name); } if (x.passport && !f.passport.trim()) { top.passport = x.passport; done.push(PP_LABEL.passport); }
        if (x.sex && !f.gender) { top.gender = x.sex; done.push(PP_LABEL.sex); }
        for (const [k, from] of [["fatherName", "fatherName"], ["motherName", "motherName"], ["address", "address"], ["dob", "dob"], ["birthPlace", "birthPlace"], ["issueDate", "issueDate"], ["expiryDate", "expiry"], ["issuePlace", "authority"]])
          if (x[from] && !String(f.info[k] || "").trim()) { info[k] = x[from]; done.push(PP_LABEL[from]); }
        setF(o => ({ ...o, ...top, info: { ...o.info, ...info } })); return done; }} />
      <div className="fgrid">
        <Field label={<span>Full name<span className="req"> *</span></span>}><input type="text" value={f.name} onChange={e => set({ name: e.target.value })} maxLength={120} placeholder="As in the passport" /></Field>
        <Field label={<span>Passport number<span className="req"> *</span></span>} hint={known ? `Already in the passport list (${known.name}); the Fiji details are added to it.` : ""}>
          <input type="text" value={f.passport} onChange={e => { const v = e.target.value.toUpperCase(); const k = !edit && (findPP(v, "visa") || findOther(v, "visa"));
            if (k && k.id !== f.from) { setF(o => ({ ...o, passport: v, from: k.id, name: k.name || o.name, ref: k.ref || "", agentId: k.agentId || "", mobile: k.mobile || o.mobile, fiji: { ...o.fiji, ...(k.fiji || {}), ...(!k.fiji?.profession && k.bmet?.profession ? { profession: k.bmet.profession } : {}), experience: String(k.fiji?.experience ?? o.fiji.experience ?? "") } })); toast("Filled from the passport list. Check and change anything you need."); }
            else set({ passport: v, ...(!k && f.from ? { from: "" } : {}) }); }} maxLength={20} placeholder="A01234567" autoComplete="off" /></Field>
        <div className="full fj-pp"><b className="small">Passport details <span className="muted">(optional · filled from the passport copy; Pre EC Check shows what differs)</span></b></div>
        <Field label="Father's name"><input type="text" value={f.info.fatherName || ""} onChange={e => setI({ fatherName: e.target.value })} maxLength={160} /></Field>
        <Field label="Mother's name"><input type="text" value={f.info.motherName || ""} onChange={e => setI({ motherName: e.target.value })} maxLength={160} /></Field>
        <Field label="Home address" full><input type="text" value={f.info.address || ""} onChange={e => setI({ address: e.target.value })} maxLength={1000} /></Field>
        <Field label="Sex"><select value={f.gender} onChange={e => set({ gender: e.target.value })}><option value="">Select</option><option>Male</option><option>Female</option></select></Field>
        <Field label="Date of birth"><input type="date" value={f.info.dob || ""} onChange={e => setI({ dob: e.target.value })} /></Field>
        <Field label="Birth place"><input type="text" value={f.info.birthPlace || ""} onChange={e => setI({ birthPlace: e.target.value })} maxLength={160} /></Field>
        <Field label="Issue date"><input type="date" value={f.info.issueDate || ""} onChange={e => setI({ issueDate: e.target.value })} /></Field>
        <Field label="Expiry date"><input type="date" value={f.info.expiryDate || ""} onChange={e => setI({ expiryDate: e.target.value })} /></Field>
        <Field label="Issue place"><input type="text" value={f.info.issuePlace || ""} onChange={e => setI({ issuePlace: e.target.value })} maxLength={160} placeholder="DIP/DHAKA" /></Field>
        <div className="full fj-pp"><b className="small">Work details</b></div>
        <Field label={<span>Profession<span className="req"> *</span></span>}><input type="text" value={J.profession} onChange={e => setJ({ profession: e.target.value })} maxLength={80} placeholder="e.g. Carpenter, Mason, Driver" /></Field>
        <Field label="Work experience (years)"><input type="number" min="0" max="50" step="1" inputMode="numeric" value={J.experience} onChange={e => setJ({ experience: e.target.value })} placeholder="0" /></Field>
        <Field label="Worked abroad before?"><div className="seg2" role="radiogroup" aria-label="Worked abroad before">{[["yes", "Returnee"], ["no", "Not a returnee"]].map(([k, l]) =>
          <button key={k} type="button" role="radio" aria-checked={J.returnee === k} className={J.returnee === k ? "on" : ""} onClick={() => setJ({ returnee: k, ...(k === "no" ? { prevCountry: "" } : {}) })}>{l}</button>)}</div></Field>
        {J.returnee === "yes" && <Field label={<span>Came back from (country)<span className="req"> *</span></span>}><CountrySelect value={J.prevCountry} onChange={c => setJ({ prevCountry: c })} placeholder="— Choose the country —" label="Came back from" /></Field>}
        <Field label="Reference / agent" hint={refAgent ? `Agent: ${refAgent.name}` : "Choose an agent or type who referred the person"}>
          <AgentInput value={f.ref} onChange={e => { const a = ags.find(x => x.name === e.target.value); set({ ref: e.target.value, agentId: a ? a.id : "" }); }} maxLength={120} placeholder="Agent or reference name" />
          <AgentDatalist id="fj-agents" /></Field>
        {!f.agentId && !f.ref.trim() && <Field label="Passenger's mobile number" hint="No agent: when the passenger makes an account on the portal with this number, they see this passport and its status there."><input type="tel" inputMode="tel" value={f.mobile} maxLength={20} placeholder="01XXXXXXXXX" onChange={e => set({ mobile: e.target.value })} /></Field>}
        <Field label="Passport handed in"><div className="seg2" role="radiogroup" aria-label="Passport handed in">{[["original", "Original passport"], ["photocopy", "Photocopy"]].map(([k, l]) =>
          <button key={k} type="button" role="radio" aria-checked={J.submitted === k} className={J.submitted === k ? "on" : ""} onClick={() => setJ({ submitted: k })}>{l}</button>)}</div></Field>
        <Field label="Handed in with the passport" full><div className="fj-docs">{DOCS.map(([k, l]) => <label key={k} className="check"><input type="checkbox" checked={J.docs.includes(k)} onChange={e => setJ({ docs: e.target.checked ? [...J.docs, k] : J.docs.filter(x => x !== k) })} /> {l}</label>)}</div></Field>
        <Field label="Note" full><textarea rows={2} value={J.note} maxLength={1000} onChange={e => setJ({ note: e.target.value })} placeholder="Anything else to remember" /></Field>
      </div>
      <div className="row6 mt14"><button className="btn pri" type="submit" disabled={busy}><LuCheck /> {edit ? "Save changes" : "Save passport"}</button></div>
    </form>
    <div className="card mt14">
      <div className="vf-tools"><b>{`Fiji passports (${all.length})`}</b><span className="grow" />
        <label className="ec-search mr-search"><input type="text" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, passport, profession, reference" aria-label="Search Fiji passports" /><LuSearch /></label>
        <button className="btn" disabled={!list.length} onClick={excel}><LuFileSpreadsheet /> Excel</button></div>
      {list.length ? <div className="tbl vf-tbl"><table><thead><tr><th>SL</th><th>Name</th><th>Passport</th><th>Profession</th><th>Experience</th><th>Returnee</th><th>Ref. / Agent</th><th>Status</th><th>Passport</th><th>Handed in</th><th>Note</th><th>Actions</th></tr></thead><tbody>
        {list.map((p, i) => <tr key={p.id} {...vsRow(p, "fiji")}>
          <td className="num">{list.length - i}</td><td className="b" data-notr>{p.name}</td><td className="num" data-notr>{p.passport}</td><td>{p.fiji.profession}</td><td className="num">{`${p.fiji.experience || 0} yr`}</td>
          <td>{p.fiji.returnee === "yes" ? <span className="vf-pill info">{`Yes · ${p.fiji.prevCountry}`}</span> : <span className="muted">No</span>}</td>
          <td data-notr>{p.ref || (p.mobile ? <span>{"Passenger · "}{p.mobile}</span> : <span className="muted">Office</span>)}</td>
          <td><VStatusCell p={p} list="fiji" noDate /><FijiDocs p={p} /></td>
          <td><span className={`vf-pill ${p.fiji.submitted === "photocopy" ? "wait" : "ok"}`}>{p.fiji.submitted === "photocopy" ? "Photocopy" : "Original"}</span></td>
          <td>{docsText(p).length ? docsText(p).join(", ") : <span className="muted">—</span>}</td>
          <td className="fj-note">{p.fiji.note || <span className="muted">—</span>}</td>
          <td className="nowrap"><button className="btn sm" title="Money receipt for this worker" onClick={() => openModal("mrEntry", { pp: p.id })}><LuReceipt /> Receipt</button><button className="btn sm" onClick={() => start(p)}><LuPencil /> Edit</button>
            <button className="btn sm link danger" aria-label={`Delete ${p.passport}`} onClick={() => confirmBox(`Delete passport ${p.passport} (${p.name})?`, () => act("admin.passport", { op: "delete", id: p.id, list: "fiji" }), "Delete")}><LuTrash2 /></button></td>
        </tr>)}
      </tbody></table></div> : <Empty>{q ? "No passports match." : "No Fiji passports yet. Add the first one above."}</Empty>}
    </div>
  </>;
}

/* under the status: once the visa is issued, Visa upload (the agent sees and downloads it) and Contract upload, both optional */
const issued = p => /visa\s*issued/i.test(p.vstatus?.fiji?.s || "");
function FijiDocs({ p }) {
  const [open, setOpen] = React.useState(false);
  if (!issued(p) && !p.fijiVisa && !p.fijiContract) return null;
  const n = [p.fijiVisa, p.fijiContract].filter(Boolean).length;
  return <>
    <button type="button" className={`fj-upbar${n ? " has" : ""}`} onClick={() => setOpen(true)} title="Visa and Contract upload">
      {n ? <LuCheck /> : <LuUpload />} {n ? `${[p.fijiVisa && "Visa", p.fijiContract && "Contract"].filter(Boolean).join(" · ")}` : "Upload"}</button>
    {open && <ModalFrame onClose={() => setOpen(false)}><FijiDocsBox p={p} onClose={() => setOpen(false)} /></ModalFrame>}
  </>;
}
function FijiDocsBox({ p: p0, onClose }) {
  const p = (store.S.passports || []).find(x => x.id === p0.id) || p0, [busy, setBusy] = React.useState("");
  const up = kind => async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setBusy(kind);
    try { await act("admin.passport", { op: "fijiFile", id: p.id, kind, file: await readUpload(f, { imageMax: 2200, pdfMaxMB: 10 }) }); } catch (err) { toast(err.message); } setBusy(""); };
  const Row = ({ kind, label, file, hint }) => <div className="fj-doc">
    <div><b>{label}</b> <span className="muted small">(Optional)</span><div className="muted small">{hint}</div></div>
    <span className="row6 nowrap">{file && <a className="btn sm" href={`/api/files/${file.id}`} target="_blank" rel="noopener"><LuEye /> View</a>}
      <label className={`btn sm${file ? "" : " pri"}`}><LuUpload /> {busy === kind ? "Uploading…" : file ? "Change" : "Upload"}<input type="file" accept="application/pdf,image/*" hidden disabled={!!busy} onChange={up(kind)} /></label>
      {file && <button type="button" className="btn sm link danger" aria-label={`Remove ${label}`} onClick={() => act("admin.passport", { op: "fijiFile", id: p.id, kind, file: null })}><LuTrash2 /></button>}</span>
  </div>;
  return <div className="fj-docs-box">
    <h3 className="m0">{`Visa and Contract · ${p.name}`}</h3><p className="muted small" data-notr>{p.passport}</p>
    <Row kind="visa" label="Visa" file={p.fijiVisa} hint={p.agentId ? "The agent can see and download it" : "Kept with the passport"} />
    <Row kind="contract" label="Contract" file={p.fijiContract} hint="Kept by the office" />
    <div className="row mt12" style={{ justifyContent: "flex-end" }}><button type="button" className="btn pri" onClick={onClose}><LuCheck /> Done</button></div>
  </div>;
}
