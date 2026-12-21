// Visa applications › KSA Visa › Embassy Files: each client's MOFA print and Enjaz print (the PDFs as downloaded from MOFA / Enjaz),
// with the visa details (visa no. and date, sponsor, profession, MOFA application ID), to print for the embassy and to find again.
import React from "react";
import { LuFilePlus2, LuSearch, LuPencil, LuTrash2, LuX, LuPrinter, LuFileText, LuExternalLink, LuSparkles, LuRotateCcw, LuSave, LuPaperclip, LuArrowLeft, LuFileSpreadsheet, LuRefreshCw, LuCheck } from "react-icons/lu";
import { store } from "../store.js";
import { act, confirmBox, toast, readUpload } from "../actions.js";
import { Empty, ModalFrame } from "../ui.jsx";
import { xlsx } from "../receipt.js";
import { CapInput, workType } from "./Visa.jsx";
import { occEn } from "../ksaDict.js";

const MOFA_URL = "https://visa.mofa.gov.sa/VisaPerson/GetApplicantData", ENJAZ_URL = "https://visa.mofa.gov.sa/Enjaz/GetVisaInformation/Person";
export const embassy = () => store.S.embassy || [];
const agents = () => store.S.users.filter(u => u.role === "agent").map(u => ({ id: u.id, name: u.agent?.alias || u.agent?.business || u.name })).sort((a, b) => a.name.localeCompare(b.name));
const nP = v => String(v || "").replace(/\s+/g, "").toUpperCase();
const BLANK = { name: "", passport: "", agentId: "", agent: "", visaNo: "", visaDate: "", sponsorName: "", sponsorId: "", profEn: "", profAr: "", appNo: "", mofaId: "" };
const when = v => (v ? new Date(v).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");

export function EmbassyFiles() {
  const [q, setQ] = React.useState(""), [ed, setEd] = React.useState(null), [n, setN] = React.useState(50), [pr, setPr] = React.useState(null);
  if (ed) return <EmbassyForm old={ed.id ? embassy().find(e => e.id === ed.id) : null} onDone={id => { setEd(null); if (id) setPr(id); }} />;
  const s = q.trim().toLowerCase(), sn = nP(q);
  const list = embassy().filter(e => !s || [e.name, e.agent, e.sponsorName, e.profEn].some(v => (v || "").toLowerCase().includes(s)) || [e.passport, e.visaNo, e.sponsorId, e.appNo, e.mofaId].some(v => nP(v).includes(sn)));
  const excel = () => xlsx("Embassy Files", [["SL", "Name", "Passport", "Visa No", "Visa Date", "MOFA Application ID", "Agent", "Sponsor Name", "Sponsor ID", "Profession", "Profession (Arabic)", "Last update"].map(v => ({ v, s: 1 })),
    ...list.map((e, i) => [i + 1, e.name, e.passport, e.visaNo, e.visaDate, e.appNo, e.agent, e.sponsorName, e.sponsorId, e.profEn, e.profAr, when(e.updated || e.at)])], [5, 26, 13, 14, 12, 16, 20, 26, 14, 20, 20, 20], `embassy-files-${new Date().toISOString().slice(0, 10)}.xlsx`);
  return <>
    <div className="ec-head"><div><h2>KSA Visa · Embassy Files</h2><p className="muted small">Each client's MOFA print and Enjaz print with the visa details, ready to print for the embassy.</p></div>
      <button className="btn pri" onClick={() => setEd({})}><LuFilePlus2 /> Add New Embassy File</button></div>
    <div className="card">
      <div className="vf-tools">
        <label className="ec-search mr-search"><input type="text" value={q} onChange={e => { setQ(e.target.value); setN(50); }} placeholder="Search name, passport, visa no., sponsor ID, MOFA ID" aria-label="Search embassy files" /><LuSearch /></label>
        {q && <button className="btn sm link" onClick={() => setQ("")}><LuX /> Clear</button>}
        <span className="grow" /><button className="btn" disabled={!list.length} onClick={excel}><LuFileSpreadsheet /> Excel</button>
      </div>
      {list.length ? <div className="tbl vf-tbl"><table><thead><tr><th>SL</th><th>Applicant</th><th>Passport</th><th>Visa No</th><th>MOFA ID</th><th>Agent</th><th>Sponsor ID</th><th>Visa Date</th><th>Profession</th><th>Action</th></tr></thead><tbody>
        {list.slice(0, n).map((e, i) => <tr key={e.id}>
          <td className="num">{list.length - i}</td><td><b>{e.name}</b></td><td className="num nowrap">{e.passport}</td><td className="num">{e.visaNo || "—"}</td><td className="num">{e.appNo || "—"}</td>
          <td><AgentPick e={e} /></td><td className="num">{e.sponsorId || "—"}</td><td className="num nowrap">{e.visaDate || "—"}</td><td>{e.profEn || e.profAr || "—"}</td>
          <td className="nowrap"><div className="row6 nowrap">
            {e.mofa || e.enjaz ? <button className="btn sm pri" onClick={() => setPr(e.id)}><LuPrinter /> PRINT</button> : <span className="muted small">No copy</span>}
            <button className="btn sm" onClick={() => setEd({ id: e.id })}><LuPencil /> Edit</button>
            <button className="btn sm link danger" aria-label={`Delete ${e.name}`} onClick={() => confirmBox(`Delete the embassy file of ${e.name} (${e.passport}) with its PDFs?`, () => act("admin.embassy", { op: "delete", id: e.id }), "Delete")}><LuTrash2 /></button></div>
</td>
        </tr>)}</tbody></table></div> : <Empty>{q ? "No embassy files match." : "No embassy files yet. Use Add New Embassy File to add the first one."}</Empty>}
      {list.length > n && <div className="mt8"><button className="btn sm" onClick={() => setN(n + 100)}>{`Show more (${list.length - n})`}</button></div>}
      <p className="muted small mt8">{`Showing ${Math.min(n, list.length)} of ${list.length} files`}</p>
    </div>
    {pr && <PrintPick e={embassy().find(x => x.id === pr)} onClose={() => setPr(null)} />}
  </>;
}

/* the details already in the office (HR Files, Passport Entry) for this passport or visa */
function lookup({ passport, visaNo, sponsorId, mofaId }) {
  const pp = nP(passport), vn = nP(visaNo), sp = nP(sponsorId), mo = nP(mofaId);
  const H = store.S.visa?.files || [];
  const h = (pp && H.find(f => nP(f.passport) === pp)) || (mo && H.find(f => nP(f.mofaId) === mo || nP(f.oldMofaId) === mo)) || (vn && H.find(f => nP(f.visaNo) === vn && (!sp || nP(f.sponsorId) === sp)));
  const p = !h && pp ? (store.S.passports || []).find(x => nP(x.passport) === pp) : null;
  if (h) return { name: h.name, passport: h.passport, agentId: h.agentId || "", agent: h.agentId ? "" : h.agent || "", visaNo: h.visaNo, visaDate: h.visaDate, sponsorName: h.sponsorName, sponsorId: h.sponsorId,
    profEn: h.enjazProfessionEn || h.professionEn || h.mofaProfession || "", profAr: h.enjazProfessionAr || h.professionAr || "", appNo: h.mofaId, mofaId: h.mofaId, from: "HR Files" };
  if (p) return { name: p.name, passport: p.passport, agentId: p.agentId || "", from: "Passport Entry" };
  return null;
}

function EmbassyForm({ old, onDone }) {
  const [f, setF] = React.useState(() => (old ? { ...BLANK, ...old } : BLANK)), [look, setLook] = React.useState({ passport: "", mofaId: "", visaNo: "", sponsorId: "" });
  const [files, setFiles] = React.useState({}), [msg, setMsg] = React.useState(""), [busy, setBusy] = React.useState(false);
  const set = k => e => setF(o => ({ ...o, [k]: e.target.value }));
  /* Get MOFA copy: the MOFA applicant page for this passport (the office types MOFA's image code); the page, with MOFA's own barcode, is kept as the MOFA copy */
  const [mc, setMc] = React.useState(null), [copy, setCopy] = React.useState(null); // copy: { key, size, appNo }
  const mcStart = async () => { const pp = nP(look.passport || f.passport); if (!pp) return toast("Enter the passport number.");
    setBusy(true); const m = await act("admin.visa", { op: "mofaStart", en: true }, { quiet: true }); setBusy(false);
    if (m?.sid) setMc({ sid: m.sid, img: m.img, code: "", pp, visaTypes: m.visaTypes || [], visaType: workType(m.visaTypes || []), nationality: m.nationality || "", natOpts: m.natOpts || [] }); };
  const mcNew = async () => { const r = await act("admin.visa", { op: "enjazCaptcha", sid: mc.sid }, { quiet: true }); if (r?.img) setMc({ ...mc, img: r.img, code: "", error: "" }); };
  const mcGo = async (code = mc.code) => { if (busy) return;
    setBusy(true); const r = await act("admin.visa", { op: "mofaSubmit", sid: mc.sid, code, passport: mc.pp, visaType: mc.visaType, nationality: mc.nationality, copy: true }, { quiet: true }); setBusy(false);
    if (!r) return;
    if (!r.ok) { setMc({ ...mc, code: "", error: r.problem || "Nothing found in MOFA for this passport.", img: r.img || mc.img, lines: r.lines }); return; }
    const x = r.found || {}, oc = x.occupationAr ? occEn(x.occupationAr) : "";
    if (x.mofaId) setLook(o => ({ ...o, mofaId: x.mofaId })); // MOFA ID: the application number MOFA gave
    setF(o => ({ ...o, passport: o.passport || mc.pp, ...(x.name && !o.name ? { name: x.name } : {}), ...(x.mofaId ? { appNo: x.mofaId, mofaId: x.mofaId } : {}), ...(x.visaNo && !o.visaNo ? { visaNo: x.visaNo } : {}),
      ...(x.occupationAr && !o.profAr ? { profAr: x.occupationAr } : {}), ...(!o.profEn && (oc || (/^[A-Za-z .,&/-]+$/.test(x.mofaProfession || "") && x.mofaProfession)) ? { profEn: oc || x.mofaProfession } : {}),
      ...(x.sponsorNameAr && !o.sponsorName ? { sponsorName: x.sponsorNameAr } : {}) }));
    setMc(null);
    if (r.copy) { setCopy({ ...r.copy, appNo: x.mofaId }); setFiles(o => { const n = { ...o }; delete n.mofa; return n; }); toast("MOFA copy received. It is saved with the file."); }
    else toast("Found in MOFA, but the page could not be kept. Upload the MOFA PDF instead.");
  };
  const fill = (by) => {
    const r = lookup(by); if (!r) { setMsg(""); return; }
    const done = []; setF(o => { const n = { ...o }; for (const [k, v] of Object.entries(r)) if (k !== "from" && v && !String(o[k] || "").trim()) { n[k] = v; done.push(k); } return n; });
    setMsg(`Filled from ${r.from}. Check the details before saving.`);
  };
  // CHECK, as in HR Files: what the office already has fills in at once, then MOFA / Enjaz asks for its image code (the only thing typed)
  const check = kind => {
    if (kind === "mofa") { if (!nP(look.passport)) return toast("Enter the passport number."); setF(o => ({ ...o, passport: o.passport || nP(look.passport) })); fill({ passport: look.passport, mofaId: look.mofaId }); setEj(null); mcStart(); }
    else { if (!nP(look.visaNo) || !nP(look.sponsorId)) return toast("Enter the visa number and the sponsor ID.");
      setF(o => ({ ...o, visaNo: o.visaNo || nP(look.visaNo), sponsorId: o.sponsorId || nP(look.sponsorId) })); fill({ visaNo: look.visaNo, sponsorId: look.sponsorId }); setMc(null); ejStart(); }
  };
  /* Enjaz: visa date, sponsor and occupation from the Enjaz page for this visa; the page itself is kept as the Enjaz copy */
  const [ej, setEj] = React.useState(null), [ejCopy, setEjCopy] = React.useState(null);
  const ejStart = async () => { setBusy(true); const m = await act("admin.visa", { op: "enjazStart", en: true }, { quiet: true }); setBusy(false);
    if (m?.sid) setEj({ sid: m.sid, img: m.img, code: "", visaNo: nP(look.visaNo), sponsorId: nP(look.sponsorId) }); };
  const ejNew = async () => { const r = await act("admin.visa", { op: "enjazCaptcha", sid: ej.sid }, { quiet: true }); if (r?.img) setEj({ ...ej, img: r.img, code: "", error: "" }); };
  const ejGo = async (code = ej.code) => { if (busy) return;
    setBusy(true); const r = await act("admin.visa", { op: "enjazSubmit", sid: ej.sid, code, visaNo: ej.visaNo, sponsorId: ej.sponsorId, copy: true }, { quiet: true }); setBusy(false);
    if (!r) return;
    if (!r.ok) { setEj({ ...ej, code: "", error: r.problem || "Nothing found in Enjaz for this visa.", img: r.img || ej.img, lines: r.lines }); return; }
    const x = r.found || {}, oc = (x.occupation || "").split(" / ")[0], ocE = occEn(oc);
    setF(o => ({ ...o, visaNo: o.visaNo || ej.visaNo, sponsorId: o.sponsorId || ej.sponsorId, ...(x.visaDate ? { visaDate: x.visaDate } : {}), ...(x.sponsorName && !o.sponsorName ? { sponsorName: x.sponsorName } : {}),
      ...(oc && !o.profAr ? { profAr: oc } : {}), ...(ocE && !o.profEn ? { profEn: ocE } : {}) }));
    setEj(null);
    if (r.copy) { setEjCopy(r.copy); setFiles(o => { const n = { ...o }; delete n.enjaz; return n; }); toast("Enjaz details filled in, and the Enjaz copy is kept."); }
    else toast("Enjaz details filled in.");
  };
  const pick = k => async e => { const fl = e.target.files?.[0]; e.target.value = ""; if (!fl) return; if (k === "mofa") setCopy(null); if (k === "enjaz") setEjCopy(null); if (!/\.pdf$/i.test(fl.name) && fl.type !== "application/pdf") return toast("Choose the PDF file.");
    try { const up = await readUpload(fl, { pdfMaxMB: 15 }); setFiles(x => ({ ...x, [k]: up })); } catch (err) { toast(err.message); } };
  const save = async e => {
    e.preventDefault(); if (busy) return;
    const need = [["name", "Name"], ["passport", "Passport No"], ["visaNo", "Visa No"], ["visaDate", "Visa Date"]].filter(([k]) => !String(f[k] || "").trim()); // the visa barcode needs the visa no. and date; sponsor, profession and Enjaz may stay empty
    if (need.length) return toast(`Fill in: ${need.map(x => x[1]).join(", ")}.`);
    setBusy(true); const r = await act("admin.embassy", { op: "save", id: old?.id, file: { ...f, mofa: undefined, mofaOrig: undefined, enjaz: undefined, ...files, ...(copy && files.mofa === undefined ? { mofaCopy: copy.key } : {}), ...(ejCopy && files.enjaz === undefined ? { enjazCopy: ejCopy.key } : {}) } }); setBusy(false);
    if (r?.ok) { toast(old ? "Embassy file updated." : "Embassy file saved."); onDone(r.id); } // the list opens with this file's PRINT pop-up
  };
  const fileRow = (k, label, hint) => { const cur = files[k] || (files[k] === null ? null : k === "mofa" && copy ? { name: "MOFA copy (from MOFA)" } : k === "enjaz" && ejCopy ? { name: "Enjaz copy (from Enjaz)" } : old?.[k]);
    return <div className="emb-file"><div><b>{label}</b><div className="muted small">{hint}</div></div>
      <div className="row6">{cur ? <><span className="small"><LuPaperclip /> {cur.name}</span>{!files[k] && cur.data && <a className="btn sm" href={cur.data} target="_blank" rel="noopener">View</a>}{k === "mofa" && !files[k] && !copy && old?.mofaOrig && <a className="btn sm link" href={old.mofaOrig.data} target="_blank" rel="noopener">Without barcode</a>}<button type="button" className="btn sm link danger" onClick={() => { if (k === "mofa") setCopy(null); if (k === "enjaz") setEjCopy(null); setFiles(x => ({ ...x, [k]: null })); }}><LuX /> Remove</button></> : null}
        <label className="btn sm"><LuPaperclip /> {cur ? "Change" : "Choose PDF"}<input type="file" accept="application/pdf,.pdf" hidden onChange={pick(k)} /></label></div></div>; };
  return <>
    <div className="ec-head"><div><h2>{old ? "Edit Embassy File" : "Add New Embassy File"}</h2><p className="muted small">KSA Visa · Embassy Files</p></div>
      <button className="btn" onClick={onDone}><LuArrowLeft /> File list</button></div>
    <fieldset className="card emb-set"><legend><LuSparkles /> Data fetching</legend>
      <div className="emb-grid emb-fetch">
        <span>Passport No:</span><input type="text" value={look.passport} onChange={e => setLook(o => ({ ...o, passport: e.target.value }))} />
        <span>MOFA ID:</span><input type="text" value={look.mofaId} placeholder="Optional" onChange={e => setLook(o => ({ ...o, mofaId: e.target.value }))} />
        <button type="button" className="btn dark" disabled={busy} onClick={() => check("mofa")}>CHECK</button>
        <a className="btn" href={MOFA_URL} target="_blank" rel="noopener noreferrer"><LuExternalLink /> MOFA</a>
        <span>Visa No:</span><input type="text" value={look.visaNo} onChange={e => setLook(o => ({ ...o, visaNo: e.target.value }))} />
        <span>Sponsor ID:</span><input type="text" value={look.sponsorId} onChange={e => setLook(o => ({ ...o, sponsorId: e.target.value }))} />
        <button type="button" className="btn dark" disabled={busy} onClick={() => check("enjaz")}>CHECK</button>
        <a className="btn" href={ENJAZ_URL} target="_blank" rel="noopener noreferrer"><LuExternalLink /> Enjaz</a>
      </div>
      {msg && <p className="small mt8">{msg}</p>}
      {mc && <div className="vf-mofa mt8">
        <p className="small"><b>{`MOFA · ${mc.pp}`}</b> · Type the image code. The client's MOFA copy comes when the passport has an entry in MOFA.</p>
        {(mc.visaTypes.length > 0 || (!mc.nationality && mc.natOpts?.length > 0)) && <div className="vf-cap">
          {mc.visaTypes.length > 0 && <select value={mc.visaType} onChange={e => setMc({ ...mc, visaType: e.target.value })} aria-label="Visa type">{mc.visaTypes.map(o => <option key={o.value} value={o.value}>{o.text}</option>)}</select>}
          {!mc.nationality && mc.natOpts?.length > 0 && <select value={mc.nationality} onChange={e => setMc({ ...mc, nationality: e.target.value })} aria-label="Nationality"><option value="">Nationality</option>{mc.natOpts.map(o => <option key={o.value} value={o.value}>{o.text}</option>)}</select>}</div>}
        <div className="vf-cap mt8">{mc.img ? <img src={mc.img} alt="Image code from MOFA" /> : <span className="muted small">No image</span>}
          <button type="button" className="btn sm" onClick={mcNew} aria-label="New image code"><LuRefreshCw /></button>
          <CapInput img={mc.img} value={mc.code} onChange={c => setMc({ ...mc, code: c })} onDone={mcGo} auto={!!mc.nationality || !mc.natOpts?.length} />
          <button type="button" className="btn pri" disabled={busy || !mc.code.trim()} onClick={() => mcGo()}>{busy ? "Getting…" : "Get MOFA copy"}</button>
          <button type="button" className="btn sm link" onClick={() => setMc(null)} aria-label="Close"><LuX /></button></div>
        {mc.error && <p className="small vf-err">{mc.error}</p>}
        {mc.lines?.length > 0 && <details className="vf-det small"><summary>What MOFA answered</summary><p className="muted">{mc.lines.join(" · ")}</p></details>}
      </div>}
      {ej && <div className="vf-mofa mt8">
        <p className="small"><b>{`Enjaz · Visa ${ej.visaNo}`}</b> · Type the image code to get the visa date, sponsor and profession.</p>
        <div className="vf-cap">{ej.img ? <img src={ej.img} alt="Image code from Enjaz" /> : <span className="muted small">No image</span>}
          <button type="button" className="btn sm" onClick={ejNew} aria-label="New image code"><LuRefreshCw /></button>
          <CapInput img={ej.img} value={ej.code} onChange={c => setEj({ ...ej, code: c })} onDone={ejGo} />
          <button type="button" className="btn pri" disabled={busy || !ej.code.trim()} onClick={() => ejGo()}>{busy ? "Getting…" : "Get details"}</button>
          <button type="button" className="btn sm link" onClick={() => setEj(null)} aria-label="Close"><LuX /></button></div>
        {ej.error && <p className="small vf-err">{ej.error}</p>}
        {ej.lines?.length > 0 && <details className="vf-det small"><summary>What Enjaz answered</summary><p className="muted">{ej.lines.join(" · ")}</p></details>}
      </div>}
      {ejCopy && <p className="small ok-txt mt8"><LuCheck /> Enjaz copy received. It is saved with this file when you press SAVE.</p>}
      {copy && <p className="small ok-txt mt8"><LuCheck /> {`MOFA copy received${copy.appNo ? ` (${copy.appNo})` : ""}. It is saved with this file when you press SAVE.`}</p>}
      <p className="muted small mt8">CHECK fills what the office already has (HR Files), then asks MOFA / Enjaz: type the image code and the MOFA copy (Passport No) or the visa date, sponsor, profession and Enjaz copy (Visa No + Sponsor ID) come by themselves.</p>
    </fieldset>
    <form onSubmit={save} onReset={e => { e.preventDefault(); setF(old ? { ...BLANK, ...old } : BLANK); setFiles({}); setMsg(""); setCopy(null); setMc(null); setEjCopy(null); setEj(null); }}>
      <fieldset className="card emb-set"><legend>Personal Info</legend>
        <div className="emb-grid emb-two">
          <span>Name: <i className="req">*</i></span><input type="text" value={f.name} onChange={set("name")} />
          <span>Passport No: <i className="req">*</i></span><input type="text" value={f.passport} onChange={e => setF(o => ({ ...o, passport: nP(e.target.value) }))} />
          <span>Agent:</span><select value={f.agentId || (f.agent ? "-" : "")} onChange={e => setF(o => ({ ...o, agentId: e.target.value === "-" ? "" : e.target.value, agent: e.target.value === "-" ? o.agent : "" }))}>
            <option value="">Office (no agent)</option>{agents().map(a => <option key={a.id} value={a.id}>{a.name}</option>)}{f.agent && !f.agentId && <option value="-">{f.agent}</option>}</select>
        </div></fieldset>
      <fieldset className="card emb-set"><legend>Visa Info</legend>
        <div className="emb-grid emb-two">
          <span>Visa No: <i className="req">*</i></span><input type="text" value={f.visaNo} onChange={set("visaNo")} />
          <span>Visa Date: <i className="req">*</i></span><input type="text" value={f.visaDate} placeholder="1448/06/12" onChange={set("visaDate")} />
          <span>Sponsor Name:</span><input type="text" value={f.sponsorName} onChange={set("sponsorName")} />
          <span>Sponsor ID:</span><input type="text" value={f.sponsorId} onChange={set("sponsorId")} />
          <span>Profession:</span><span className="emb-prof"><input type="text" value={f.profEn} placeholder="English" onChange={set("profEn")} /><input type="text" dir="rtl" lang="ar" value={f.profAr} placeholder="Arabic" onChange={set("profAr")} /></span>
          <span>MOFA Application ID:</span><input type="text" value={f.appNo} onChange={set("appNo")} />
        </div></fieldset>
      <div className="card emb-set">
        {fileRow("mofa", "MOFA copy", "Got with MOFA copy above, or the Applicant Data PDF downloaded from MOFA. On SAVE the visa barcode with Visa No and Visa Date is put at the top left of page 1; PRINT opens it.")}
        {fileRow("enjaz", "Enjaz copy", "Got with CHECK (Visa No + Sponsor ID) above, or the Enjaz print PDF.")}
      </div>
      <div className="row6 end mt14"><button type="reset" className="btn danger-btn"><LuRotateCcw /> RESET</button><button type="submit" className="btn dark" disabled={busy}><LuSave /> {busy ? "Saving…" : "SAVE"}</button></div>
    </form>
  </>;
}

/* PRINT: which copy to print, the MOFA copy (with the visa barcode) or the Enjaz copy; each opens with the print window */
function PrintPick({ e, onClose }) {
  if (!e) return null;
  const href = f => f.data + (/\.html$/i.test(f.name || "") ? "#print" : "");
  return <ModalFrame onClose={onClose}><div className="emb-print">
    <h3>{`Print · ${e.name}`}</h3><p className="muted small">{`${e.passport}${e.visaNo ? ` · Visa ${e.visaNo}` : ""}`}</p>
    <div className="emb-print-btns">
      {e.mofa ? <a className="btn pri" href={href(e.mofa)} target="_blank" rel="noopener" onClick={onClose}><LuPrinter /> MOFA copy</a> : <span className="muted small">No MOFA copy yet.</span>}
      {e.enjaz ? <a className="btn pri" href={href(e.enjaz)} target="_blank" rel="noopener" onClick={onClose}><LuPrinter /> Enjaz copy</a> : <span className="muted small">No Enjaz copy yet.</span>}
    </div>
    {e.mofa && !e.visaNo && <p className="small mt8 bhc-warn">No visa no. yet: the MOFA copy prints without the visa barcode. Add the visa with Edit.</p>}
  </div></ModalFrame>;
}
/* the agent of a saved file, chosen in the list */
function AgentPick({ e }) {
  const v = e.agentId || (e.agent ? "-" : "");
  return <select className="emb-ag" value={v} aria-label={`Agent of ${e.name}`} onChange={ev => { if (ev.target.value !== "-") act("admin.embassy", { op: "agent", id: e.id, agentId: ev.target.value }); }}>
    <option value="">Office</option>{agents().map(a => <option key={a.id} value={a.id}>{a.name}</option>)}{e.agent && !e.agentId && <option value="-">{e.agent}</option>}</select>;
}
