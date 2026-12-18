// BMET Clearance › Passport entry: the office's list of passports (full name, passport number, country, gender, reference).
// The same list is offered when making money receipts, account entries and BMET clearance applications.
import React from "react";
import { LuPlus, LuX, LuSearch, LuPencil, LuTrash2, LuCheck, LuReceipt, LuBookUser, LuFileSpreadsheet, LuShieldCheck, LuRefreshCw, LuSignature, LuUpload, LuFileText } from "react-icons/lu";
import { store } from "../store.js";
import { act, openModal, toast, confirmBox, readUpload } from "../actions.js";
import { contractFor, companyEn } from "../contract.js";
import { isEurope } from "../euContract.js";
// a contract form exists: Qatar's own form, or the Europe offer letter and contract
export const hasContract = c => !!contractFor(c) || isEurope(c) || c === "Kuwait" || c === "Maldives";
import { Field } from "./shared.jsx";
import { Empty, useDayView } from "../ui.jsx";
import { COUNTRIES, MIDDLE_EAST, ASIA, EUROPE } from "../constants.js";
import { xlsx } from "../receipt.js";
import { AgentDatalist, AgentInput } from "./AgentBook.jsx";
import { bhcItemOf } from "./Stamp.jsx";

export const passports = () => store.S.passports || [];
/* the passports of one entry list: "bmet", "ksa" or "fiji" */
export const inList = k => p => (p.lists || [p.fiji && "fiji", p.info && "ksa", !p.fiji && !p.info && "bmet"].filter(Boolean)).includes(k);
export const agentsList = () => store.S.users.filter(u => u.role === "agent").map(u => ({ id: u.id, name: u.agent?.business || u.name })).sort((a, b) => a.name.localeCompare(b.name));
const countries = () => [...new Set([...Object.keys(COUNTRIES), ...passports().map(p => p.country)])];
/* our destination countries first, then every country of the Middle East and Asia */
export function CountrySelect({ value, onChange, placeholder = "— Choose —", label }) {
  const ours = countries().filter(Boolean), me = MIDDLE_EAST.filter(c => !ours.includes(c)), as = ASIA.filter(c => !ours.includes(c)), eu = EUROPE.filter(c => !ours.includes(c) && !me.includes(c));
  return <select value={value || ""} onChange={e => onChange(e.target.value)} aria-label={label}><option value="">{placeholder}</option>
    <optgroup label="Our destinations">{ours.map(c => <option key={c}>{c}</option>)}</optgroup>
    {me.length > 0 && <optgroup label="Middle East">{me.map(c => <option key={c}>{c}</option>)}</optgroup>}
    {as.length > 0 && <optgroup label="Asia">{as.map(c => <option key={c}>{c}</option>)}</optgroup>}
    {eu.length > 0 && <optgroup label="Europe">{eu.map(c => <option key={c}>{c}</option>)}</optgroup>}</select>;
}
export const ppMatch = q => { const s = q.trim().toLowerCase(), n = s.replace(/\s+/g, ""); return p => !s || p.passport.toLowerCase().includes(n) || p.name.toLowerCase().includes(s) || String(p.bmet?.regNo || "").toLowerCase().includes(n) || String(p.bmet?.nid || "").includes(n) || (p.ref || "").toLowerCase().includes(s) || p.country.toLowerCase().includes(s); };
/* one passport entered in any list (BMET, KSA, Fiji), by its number */
export const ppNo = v => String(v || "").replace(/\s+/g, "").toUpperCase();
/* BMET Passport Entry and Visa applications entry (KSA / Fiji) keep their own entry of a passport, each with its own agent */
export const ppSide = p => ((p.lists || []).includes("bmet") ? "bmet" : "visa");
export const findPP = (no, side) => { const n = ppNo(no); if (n.length < 6) return null; const L = passports().filter(p => p.passport === n); return (side ? L.find(p => ppSide(p) === side) : L[0]) || null; };
/* the entry of the other side, to copy its details into a new entry here */
export const findOther = (no, side) => findPP(no, side === "bmet" ? "visa" : "bmet");
export const ppListNames = p => (p.lists || []).map(l => ({ bmet: "BMET Passport Entry", ksa: "KSA Visa entry", fiji: "Fiji Visa entry" }[l] || l)).join(", ");
// dates: the BMET fields are written DD-MM-YYYY, the visa fields are calendar dates (YYYY-MM-DD)
export const toDmy = v => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || "")); return m ? `${m[3]}-${m[2]}-${m[1]}` : String(v || ""); };
export const toIso = v => { const s = String(v || "").trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; const m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s); return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : ""; };
/* what a passport already entered elsewhere gives a BMET Passport Entry form (everything can still be changed) */
export const fillBmetFrom = p => { const I = p.info || {}, B = p.bmet || {};
  return { name: p.name || "", gender: p.gender || "", country: p.country || "", ref: p.ref || "", agentId: p.agentId || "", mobile: p.mobile || "",
    bmet: { ...Object.fromEntries(Object.entries({ father: I.fatherName, mother: I.motherName, dob: toDmy(I.dob), address: I.address, issueDate: toDmy(I.issueDate), expiryDate: toDmy(I.expiryDate), profession: p.fiji?.profession, mobile: p.mobile }).filter(([, v]) => v)), ...B },
    job: { ...(p.job || {}) } }; };
/* … and a KSA visa entry form */
export const fillKsaFrom = p => { const I = p.info || {}, B = p.bmet || {};
  return { name: p.name || "", gender: p.gender || "", agentId: p.agentId || "", ref: p.ref || "", mobile: p.mobile || "",
    info: { ...Object.fromEntries(Object.entries({ fatherName: B.father, motherName: B.mother, dob: toIso(B.dob), address: B.address, issueDate: toIso(B.issueDate), expiryDate: toIso(B.expiryDate) }).filter(([, v]) => v)), ...I } }; };
/** text for an account line, like the office sheet: "1 FIJI PP (A0123456) · Name" */
export const ppLine = p => `1 ${p.country.toUpperCase()} PP (${p.passport}) · ${p.name}`;
const fdate = iso => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/* the agent a BMET entry is written under: a registered agent, or a Ref. that is not the worker's own name (Self) */
const agKey = p => p.agentId ? `a:${p.agentId}` : p.ref && p.ref.trim().toLowerCase() !== String(p.name || "").trim().toLowerCase() ? `r:${p.ref.trim().toLowerCase()}` : "";
/* the day a passport's BMET clearance was approved (the newest approved file of that passport) */
export function approvedOn(pp) {
  const n = ppNo(pp), ws = new Set((store.S.workers || []).filter(w => ppNo(w.passport) === n).map(w => w.id)); let best = "";
  for (const c of store.S.clearances || []) if (ws.has(c.workerId) && c.status === "approved") { const h = [...(c.history || [])].reverse().find(x => x.s === "approved"); const at = h?.at || c.updated || c.at || ""; if (at > best) best = at; }
  return best;
}
function agentInfo(key, list) {
  if (key.startsWith("a:")) { const u = (store.S.users || []).find(x => x.id === key.slice(2)) || {}, A = u.agent || {};
    return { name: A.business || u.name || "", fullName: u.name || "", agency: A.ownName && A.ownName !== A.business ? A.ownName : "", mobile: A.phone || u.phone || "", email: u.email || "", address: [A.address, A.district].filter(Boolean).join(", ") }; }
  const nm = list[0]?.ref || "", b = (store.S.agentBook || []).find(x => x.name.trim().toLowerCase() === key.slice(2)) || {};
  return { name: b.name || nm, fullName: b.fullName || "", agency: b.agency || "", mobile: b.mobile || "", email: b.email || "", address: b.address || "" };
}

export function PassportEntry({ title } = {}) {
  const [q, setQ] = React.useState(""); const [edit, setEdit] = React.useState(null); const [n, setN] = React.useState(50); const [ag, setAg] = React.useState(""), [from, setFrom] = React.useState(""), [to, setTo] = React.useState("");
  const all = passports().filter(inList("bmet"));
  // Agent: the agents with passports here, and, when one is chosen, only that agent's passports with the approval date
  const agOpts = React.useMemo(() => { const m = new Map(); for (const p of all) { const k = agKey(p); if (!k) continue; const o = m.get(k) || { k, name: p.ref || "", n: 0 }; o.n++; m.set(k, o); }
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name)); }, [all]);
  // one agent: a date range picks the passports approved on those days (Date by Date)
  const bdDay = iso => iso ? new Date(Date.parse(iso) + 6 * 3600e3).toISOString().slice(0, 10) : "";
  const inRange = p => { if (!ag || (!from && !to)) return true; const d = bdDay(approvedOn(p.passport)); return !!d && (!from || d >= from) && (!to || d <= to); };
  const mine = ag ? all.filter(p => agKey(p) === ag) : all, list0 = mine.filter(ppMatch(q)).filter(inRange), agi = ag ? agentInfo(ag, mine) : null;
  const mob = p => p.bmet?.mobile || p.mobile || "";
  const pdf = async () => { const { agentPassportsPdf } = await import("../agentPpPdf.js");
    await agentPassportsPdf({ ...agi, period: from || to ? `Approved: ${from ? fdate(from) : "Start"} – ${to ? fdate(to) : "Today"}` : "" },
      list0.map(p => { const a = approvedOn(p.passport); return { name: p.name, passport: p.passport, mobile: mob(p), country: p.country, approved: a ? fdate(a) : "" }; })); };
  const dv = useDayView(list0, p => p.at, { min: 30, off: !!q, label: "passports" }), list = dv.list; // day by day; a search looks through every day
  const miss = mine.filter(p => !p.bmet?.regNo).length; const [filling, setFilling] = React.useState(false);
  const fill = async () => { setFilling(true); await act("admin.passport", { op: "raimsFill" }); setTimeout(() => setFilling(false), 4000); };
  const exportXlsx = () => xlsx("Passports", [["Full name", "Bangali Name", "Passport No.", "BMET Reg. No", "BIO Finger", "Availability", "NID", "Date of Birth", "Father's Name", "Mother's Name", "Mobile", "Country", "Gender", "Ref.", "Added"].map(v => ({ v, s: 1 })), ...list0.map(p => [p.name, p.bmet?.nameBn || "", p.passport, p.bmet?.regNo || "", p.bmet?.finger || "", p.bmet?.available || "", p.bmet?.nid || "", p.bmet?.dob || "", p.bmet?.father || "", p.bmet?.mother || "", p.bmet?.mobile || "", p.country, p.gender, p.ref, p.at.slice(0, 10)])], [28, 22, 15, 18, 12, 14, 15, 12, 22, 22, 15, 16, 10, 26, 12], `passports-${new Date().toISOString().slice(0, 10)}.xlsx`);
  return <>
    <div className="ec-head"><div><h2>{title || "Passport entry"}</h2><p className="muted small">Enter passports once; use them in BMET clearance applications, money receipts and account entries. A Ref. that is one of our agents lets that agent use the passport too.</p></div></div>
    <PassportForm />
    <div className="ec-tools mt14">
      <b>{`Passports (${mine.length})`}</b>
      <select className="pp-agsel" value={ag} onChange={e => { setAg(e.target.value); setN(50); if (!e.target.value) { setFrom(""); setTo(""); } }} aria-label="Agent"><option value="">All agents</option>
        {agOpts.map(o => <option key={o.k} value={o.k}>{`${o.name} (${o.n})`}</option>)}</select>
      <span className="grow" />
      <label className="ec-search mr-search"><input type="text" value={q} onChange={e => { setQ(e.target.value); setN(50); }} placeholder="Search name, passport number, country or Ref." aria-label="Search passports" /><LuSearch /></label>
      {miss > 0 && store.S.raims?.saved && <button className="btn soft" disabled={filling} onClick={fill} title="Reads BMET Reg. No, BIO Finger, Availability, NID and Date of Birth from RAIMS Pre EC Check"><LuRefreshCw /> {`Fill from RAIMS (${miss})`}</button>}
      <button className="btn" disabled={!list.length} onClick={exportXlsx}><LuFileSpreadsheet /> Excel</button>
      {agi && <button className="btn" disabled={!list0.length} onClick={pdf}><LuFileText /> PDF</button>}
    </div>
    {agi && <div className="pp-agcard" data-notr><b>{agi.name}</b>
      {[["Full name", agi.fullName], ["Agency", agi.agency], ["Mobile", agi.mobile], ["E-mail", agi.email], ["Address", agi.address]].filter(([, v]) => v).map(([l, v]) => <span key={l}><i>{l}:</i> {v}</span>)}
      <span><i>Passports:</i> {mine.length} · <i>Approved:</i> {mine.filter(p => approvedOn(p.passport)).length}</span>
      <span className="pp-range"><i>Approved from</i><input type="date" value={from} max={to || undefined} onChange={e => { setFrom(e.target.value); setN(50); }} aria-label="Approved from" />
        <i>to</i><input type="date" value={to} min={from || undefined} onChange={e => { setTo(e.target.value); setN(50); }} aria-label="Approved to" />
        {(from || to) && <><b className="pp-rn">{list0.length} passport(s)</b><button type="button" className="btn sm link" onClick={() => { setFrom(""); setTo(""); }}><LuX /> Clear</button></>}</span></div>}
    <div className="mt8">{dv.bar}</div>
    {list.length ? <div className="tbl ec-tbl grid"><table><thead><tr><th>SL</th><th>Full name</th><th>Passport No.</th><th>{agi ? "Mobile" : "BMET Reg. No"}</th>{agi ? <th>Approved</th> : <><th>BIO Finger</th><th>Availability</th></>}<th>NID</th><th>Date of Birth</th><th>Country</th><th>Male/Female</th><th>Ref.</th><th>Added</th><th>Actions</th></tr></thead><tbody>
      {list.slice(0, n).map((p, i) => edit === p.id ? <EditRow key={p.id} p={p} onDone={() => setEdit(null)} /> : <tr key={p.id}>
        <td>{i + 1}</td><td className="b" data-notr>{p.name}{p.bmet?.nameBn && p.bmet.nameBn !== p.name && <div className="muted small">{p.bmet.nameBn}</div>}</td><td className="num ec-ref" data-notr>{p.passport}</td>
        <td className="num nowrap" data-notr>{agi ? mob(p) || "—" : p.bmet?.regNo || "—"}</td>
        {agi ? <td className="nowrap">{(() => { const a = approvedOn(p.passport); return a ? <span className="ec-badge s-approved nowrap">{fdate(a)}</span> : <span className="muted small">Not yet</span>; })()}</td> : <>
        <td>{p.bmet?.finger ? <span className={`ec-badge ${/success/i.test(p.bmet.finger) ? "s-approved" : "s-rejected"}`}>{p.bmet.finger}</span> : "—"}</td>
        <td>{p.bmet?.available ? <span className={`ec-badge ${/^available/i.test(p.bmet.available) ? "s-approved" : "s-rejected"}`}>{p.bmet.available}</span> : "—"}</td></>}
        <td className="num" data-notr>{p.bmet?.nid || "—"}</td><td className="num nowrap" data-notr>{p.bmet?.dob || "—"}</td><td>{p.country}</td><td>{p.gender}</td><td data-notr>{p.ref || "—"}</td>
        <td className="num small">{fdate(p.at)}<div className="muted">{p.by}</div></td>
        <td><div className="row6 nowrap pp-acts">
          {/* Receipt and Contract one above the other, so Edit and Delete stay in view */}
          <div className="pp-acts-stack"><button className="btn sm" title="Money receipt for this passport" onClick={() => openModal("mrEntry", { pp: p.id })}><LuReceipt /> Receipt</button>
          {hasContract(p.country) && <button className="btn sm" title={p.contract ? "Employment contract saved — open or make again" : "Generate Employment Contract"}
            onClick={() => openModal("contract", { v: { ...p, id: p.id, job: p.job || {}, ppCopyRef: p.ppCopy ? { ...p.ppCopy, data: `/api/files/${p.ppCopy.id}` } : null }, sig: true })}><LuSignature /> {p.contract ? "Contract ✓" : "Contract"}</button>}</div>
          <button className="ec-ico view" aria-label="Edit" title="Edit" onClick={() => setEdit(p.id)}><LuPencil /></button>
          <button className="ec-ico pdf" aria-label="Delete" title="Delete" onClick={() => confirmBox(`Delete passport ${p.passport} (${p.name}) from the list?`, () => act("admin.passport", { op: "delete", id: p.id, list: "bmet" }), "Delete")}><LuTrash2 /></button>
        </div></td>
      </tr>)}
    </tbody></table></div> : <Empty>{q ? "No passport matches your search." : "No passports yet. Add the first one above."}</Empty>}
    {list.length > n && <div className="center mt14"><button className="btn" onClick={() => setN(n + 100)}>Show more</button></div>}
  </>;
}

/* BMET details, laid out as RAIMS Pre EC Check shows them */
export const BMET_FIELDS = [["regNo", "BMET Registration No"], ["finger", "BIO Finger"], ["available", "Availability"], ["nameBn", "Bangali Name"], ["nid", "NID Number"], ["dob", "Date of Birth"], ["father", "Father's Name"], ["mother", "Mother's Name"], ["mobile", "Mobile"], ["profession", "Profession"], ["address", "Permanent Address"], ["training", "Training"], ["pdo", "PDO Completed"], ["issueDate", "Passport Issue Date"], ["expiryDate", "Passport Expire Date"]];
function Fields({ v, set, idx, lookup }) {
  const ags = agentsList(), refAgent = v.agentId && ags.find(a => a.id === v.agentId);
  const [busy, setBusy] = React.useState(false);
  const B = v.bmet || {}, setB = x => set({ bmet: { ...B, ...x } });
  const ready = !!v.country && String(v.passport || "").replace(/\s+/g, "").length >= 6;
  const fill = async () => { // the passport's details from RAIMS (Pre EC Check)
    const pp = String(v.passport || "").replace(/\s+/g, ""); if (pp.length < 6) return toast("Enter the passport number first.");
    setBusy(true); const r = await act("raims.preEc", { passport: pp, returnee: "no" }, { quiet: true }); setBusy(false);
    if (!r?.ok) return toast(r?.problem || "RAIMS did not show a result for this passport.");
    // a new Pre EC check replaces what an earlier one filled: the name, Male/Female and all the RAIMS details are this passport's
    const e = r.entry || {}; set({ name: e.name || "", ...(e.gender ? { gender: e.gender } : {}), bmet: { ...(e.bmet || {}) } });
    toast("Filled from RAIMS Pre EC Check.");
  };
  return <>
    <Field label="Country"><CountrySelect value={v.country} onChange={c => set({ country: c })} /></Field>
    <Field label="Passport number"><div className="preec-pp"><input type="text" value={v.passport} onChange={e => { const no = e.target.value.toUpperCase(), k = lookup && !findPP(no, "bmet") && findOther(no, "bmet");
        const b = lookup && !findPP(no, "bmet") && !k && bhcItemOf(no);
        if (k && k.id !== v.from) { const F = fillBmetFrom(k); set({ ...F, passport: no, country: F.country || v.country, from: k.id }); toast(`Filled from ${ppListNames(k) || "the passport list"}. Check and change anything you need — the agent here can be a different one.`); }
        else if (b && v.from !== "bhc:" + ppNo(no)) { // Mail to BHC › Workers mailed: name, agent / Ref., Pre EC details, work permit and company
          const ag = (store.S.users || []).find(u => u.id === b.agentId && u.role === "agent"), c = b.company || {};
          set({ passport: no, from: "bhc:" + ppNo(no), name: b.name || v.name, country: v.country || "Fiji", ref: ag ? (ag.agent?.business || ag.name) : b.ref || v.ref, agentId: ag ? ag.id : "",
            bmet: { ...(v.bmet || {}), ...(b.bmet || {}) }, job: { ...(v.job || {}), visaNo: b.wp || "", company: c.name || "", companyAddress: c.address || "", companyMobile: c.phone || "" } });
          toast("Filled from Mail to BHC › Workers mailed (name, Agent / Ref., work permit, company and Pre EC details). Check and change anything you need."); }
        else set({ passport: no, ...(!k && v.from ? { from: "" } : {}) }); }} maxLength={20} placeholder="A01234567" style={{ textTransform: "uppercase" }} />
      {store.S.raimsReady && <button type="button" className="btn sm" disabled={busy} title="Fill from RAIMS Pre EC Check" onClick={fill}><LuShieldCheck /> {busy ? "…" : "Pre EC"}</button>}</div></Field>
    {!ready ? <p className="full muted small pp-wait">Choose the country and enter the passport number — the other fields for that country then show here.</p> : <>
    <Field label="Full name"><input type="text" value={v.name} onChange={e => set({ name: e.target.value })} maxLength={120} placeholder="As in the passport" aria-label={`Full name${idx ? ` ${idx}` : ""}`} /></Field>
    <Field label="Male/Female"><div className="seg2" role="radiogroup">{["Male", "Female"].map(g => <button key={g} type="button" role="radio" aria-checked={v.gender === g} className={v.gender === g ? "on" : ""} onClick={() => set({ gender: g })}>{g}</button>)}</div></Field>
    <Field label="BMET Registration No"><input type="text" value={B.regNo || ""} maxLength={40} onChange={e => setB({ regNo: e.target.value.toUpperCase() })} placeholder="RBM2026…" /></Field>
    <Field label="NID Number"><input type="text" inputMode="numeric" value={B.nid || ""} maxLength={20} onChange={e => setB({ nid: e.target.value })} /></Field>
    <Field label="Date of Birth"><input type="text" value={B.dob || ""} maxLength={12} onChange={e => setB({ dob: e.target.value })} placeholder="DD-MM-YYYY" /></Field>
    <Field label="Bangali Name"><input type="text" value={B.nameBn || ""} maxLength={120} onChange={e => setB({ nameBn: e.target.value })} /></Field>
    <Field label="Father's Name"><input type="text" value={B.father || ""} maxLength={120} onChange={e => setB({ father: e.target.value })} /></Field>
    <Field label="Mother's Name"><input type="text" value={B.mother || ""} maxLength={120} onChange={e => setB({ mother: e.target.value })} /></Field>
    <Field label="Mobile"><input type="tel" value={B.mobile || ""} maxLength={20} onChange={e => setB({ mobile: e.target.value })} /></Field>
    {(B.finger || B.available) && <Field label="BIO Finger · Availability"><div className="row6"><span className={`ec-badge ${/success/i.test(B.finger) ? "s-approved" : "s-rejected"}`}>{B.finger || "—"}</span><span className={`ec-badge ${/^available/i.test(B.available) ? "s-approved" : "s-rejected"}`}>{B.available || "—"}</span></div></Field>}
    <Field label="Ref." hint={refAgent ? `${refAgent.name} can use this passport in the agent panel.` : "An agent, or who referred the person"}>
      <AgentInput value={v.ref} onChange={e => { const a = ags.find(x => x.name === e.target.value); set({ ref: e.target.value, agentId: a ? a.id : "" }); }} maxLength={120} placeholder="Agent or reference" /></Field>
    <Field label="Worker's address" hint="Filled from RAIMS Pre EC Check" full><input type="text" value={B.address || ""} maxLength={600} onChange={e => setB({ address: e.target.value })} placeholder="Village, post office, upazila, district" /></Field>
    <JobFields v={v} set={set} />
  </>}
  </>;
}
export const isImgCopy = c => !!c && (/^data:image\//.test(c.data || "") || (/^\/api\/files\//.test(c.data || "") && !/\.pdf$/i.test(c.name || "")));
/* work and company details for the employment contract, and the passport copy (all optional) */
export const JOB_FIELDS = [["visaNo", "Visa Number", "e.g. 382026213657"], ["jobTitle", "Job title / occupation", "e.g. Driver"], ["company", "Department / work company name", "e.g. Red Mango Trading & Contracting"],
  ["companyReg", "Company registration", ""], ["companyEmail", "Company e-mail", "name@company.com"], ["companyMobile", "Company mobile", "+974 …"], ["companyAddress", "Company address", "e.g. Zone 31, Street 8111, Building 11"]];
function CopyPick({ copy, onPick, onClear, label, busy }) {
  return <div className="fpick has-or-not">
    <label className="fpick-btn"><input className="fpick-in" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={onPick} aria-label={label} />{busy ? <LuRefreshCw className="spin" /> : <LuUpload />}<span>{busy ? "Reading…" : copy ? "Change file" : "Choose file"}</span></label>
    {copy && <div className="fpick-files"><div className="fpick-item">{isImgCopy(copy) ? <img src={copy.data} alt="" /> : <span className="fpick-doc"><LuFileText /><em>PDF</em></span>}
      <span className="fpick-meta"><b data-notr>{copy.name || label}</b></span></div>
      <button type="button" className="fpick-x" onClick={onClear} aria-label="Remove file"><LuX /></button></div>}
  </div>;
}
function JobFields({ v, set }) {
  const J = v.job || {}, setJ = x => set({ job: { ...J, ...x } });
  const pick = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
    try { set({ ppCopy: await readUpload(f, { imageMax: 2200 }) }); } catch (err) { toast(err.message); } };
  const copy = v.ppCopy === null ? null : v.ppCopy?.data ? v.ppCopy : v.ppCopyRef || null;
  const vcopy = v.visaCopy === null ? null : v.visaCopy?.data ? v.visaCopy : v.visaCopyRef || null;
  const [reading, setReading] = React.useState(false);
  const pickVisa = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
    let up; try { up = await readUpload(f, { imageMax: 2200 }); } catch (err) { return toast(err.message); }
    set({ visaCopy: up });
    if (v.country === "Kuwait") { // the Kuwait e-visa (scan or photo): the job and the company, read by OCR
      setReading(true); const r = await act("visa.read", { data: up.data, country: "Kuwait" }); setReading(false);
      const x = r?.visa; if (!x) return;
      if (x.passport && v.passport && x.passport !== v.passport.replace(/\s+/g, "").toUpperCase()) toast(`Careful: this file is for passport ${x.passport}.`);
      const company = x.companyAr ? companyEn(x.companyAr) : "";
      set({ visaCopy: up, job: { ...J, ...(x.jobTitle ? { jobTitle: x.jobTitle } : {}), ...(x.companyAr ? { companyAr: x.companyAr, companyArVisa: x.companyAr } : {}), ...(company ? { company } : {}) }, ...(!v.name.trim() && x.name ? { name: x.name } : {}) });
      return toast(`From the visa: ${[x.jobTitle && "job", company && "company"].filter(Boolean).join(", ")}. Check them below.`);
    }
    if (v.country === "Maldives") { // the work permit entry pass printed from Xpat: the employer, the job, the salary, the work site
      if (!/^data:application\/pdf/.test(up.data || "")) return;
      setReading(true); const r = await act("visa.read", { data: up.data, country: "Maldives" }); setReading(false);
      const x = r?.visa; if (!x) return;
      if (x.passport && v.passport && x.passport !== v.passport.replace(/\s+/g, "").toUpperCase()) toast(`Careful: this work permit is for passport ${x.passport}.`);
      const B = v.bmet || {};
      set({ visaCopy: up, job: { ...J, ...(x.visaNo ? { visaNo: x.visaNo } : {}), ...(x.jobTitle ? { jobTitle: x.jobTitle } : {}), ...(x.company ? { company: x.company } : {}), ...(x.companyReg ? { companyReg: x.companyReg } : {}),
        ...(x.salaryUsd ? { salaryUsd: x.salaryUsd } : {}), ...(x.workSite ? { workSite: x.workSite } : {}), ...(x.issued ? { visaIssued: x.issued } : {}), ...(x.accommodation ? { accommodation: x.accommodation } : {}) },
        ...(!v.name.trim() && x.name ? { name: x.name } : {}), ...(x.dob && !B.dob ? { bmet: { ...B, dob: x.dob.replace(/\//g, "-") } } : {}) });
      return toast(`From the work permit: ${[x.visaNo && "entry pass number", x.jobTitle && "job", x.company && "employer", x.salaryUsd && "salary", x.workSite && "work site", x.issued && "issue date", x.accommodation && "address"].filter(Boolean).join(", ")}. Check them below.`);
    }
    if (v.country !== "Qatar" || !/^data:application\/pdf/.test(up.data || "")) return;
    setReading(true); const r = await act("visa.read", { data: up.data }, { quiet: true }); setReading(false);
    const x = r?.visa; if (!x) return;
    if (x.passport && v.passport && x.passport !== v.passport.replace(/\s+/g, "").toUpperCase()) toast(`Careful: this visa is for passport ${x.passport}.`);
    const company = x.company || (x.companyAr ? companyEn(x.companyAr) : "");
    set({ visaCopy: up, job: { ...J, ...(x.visaNo ? { visaNo: x.visaNo } : {}), ...(x.jobTitle ? { jobTitle: x.jobTitle.charAt(0) + x.jobTitle.slice(1).toLowerCase() } : {}), ...(x.jobAr ? { jobAr: x.jobAr } : {}),
      ...(x.companyAr ? { companyAr: x.companyAr, companyArVisa: x.companyAr } : {}), ...(company ? { company } : {}), ...(x.nameAr ? { nameAr: x.nameAr, nameArVisa: x.nameAr } : {}), ...(x.jobAr ? { jobArVisa: x.jobAr } : {}), ...(x.name ? { nameEn: x.name } : {}) }, ...(!v.name.trim() && x.name ? { name: x.name } : {}) });
    toast(`From the visa: ${[x.visaNo && "visa number", x.jobTitle && "job title", company && "company"].filter(Boolean).join(", ")}.`); };
  const T = contractFor(v.country);
  return <>
    {T && <><div className="full pp-sec"><b>{`Work & company · ${v.country}`}</b><span className="muted small"> — optional; used in the employment contract</span>
    </div>
    {JOB_FIELDS.map(([k, l, ph]) => <Field key={k} label={l} full={k === "companyAddress" || k === "company"}><input type={k === "companyEmail" ? "email" : k === "companyMobile" ? "tel" : "text"} value={J[k] || ""} maxLength={k === "companyAddress" ? 300 : 160} placeholder={ph}
      onChange={e => setJ({ [k]: k === "visaNo" ? e.target.value.replace(/\s+/g, "") : e.target.value })} /></Field>)}</>}
    {v.country === "Maldives" && <><div className="full pp-sec"><b>Work & company · Maldives</b><span className="muted small"> — read from the work permit entry pass (visa copy); used in the employment contract</span></div>
      {[["visaNo", "Entry pass number", "WP00000000"], ["jobTitle", "Job title / occupation", "e.g. Cleaner, restaurant"], ["company", "Employer", "e.g. Max Construction Maldives Pvt Ltd"], ["companyReg", "Employer registration number", "e.g. C14892022"],
        ["salaryUsd", "Basic salary (USD)", "e.g. 400"], ["visaIssued", "Entry pass issued (date of commence)", "DD/MM/YYYY"], ["workSite", "Work site", "e.g. Maahoo Cafe (ST00076836)"], ["accommodation", "Accommodation address (employer's address)", "e.g. Nasreenu Mage, GA. Vilingili, Maldives"]].map(([k, l, ph]) =>
        <Field key={k} label={l} full={k === "workSite" || k === "accommodation"}><input type="text" value={J[k] || ""} maxLength={k === "workSite" || k === "accommodation" ? 300 : 160} placeholder={ph} onChange={e => setJ({ [k]: e.target.value })} /></Field>)}</>}
    {v.country === "Kuwait" && <><div className="full pp-sec"><b>Work & company · Kuwait</b><span className="muted small"> — read from the visa copy; used in the employment contract</span></div>
      <Field label="Job title / occupation"><input type="text" value={J.jobTitle || ""} maxLength={160} placeholder="e.g. WAITRESS / WAITER" onChange={e => setJ({ jobTitle: e.target.value })} /></Field>
      <Field label="Company name (English)"><input type="text" value={J.company || ""} maxLength={160} placeholder="e.g. Safina Kuwait Restaurants Company" onChange={e => setJ({ company: e.target.value })} /></Field>
      <Field label="Company name (Arabic)"><input type="text" dir="rtl" value={J.companyAr || ""} maxLength={160} placeholder="شركة …" onChange={e => setJ({ companyAr: e.target.value })} /></Field></>}
    <Field label="Passport copy (optional)" hint="A photo or scan of the passport page; its signature can go on the contract">
      <CopyPick copy={copy} onPick={pick} onClear={() => set({ ppCopy: null })} label="Passport copy" /></Field>
    <Field label="Visa copy (optional)" hint={v.country === "Qatar" ? "The visa PDF printed from MOI: visa number, job title and company are read from it" : v.country === "Kuwait" ? "The e-visa scan or photo: the job and the company are read from it" : v.country === "Maldives" ? "The work permit entry pass PDF from Xpat: the employer, job, salary and work site are read from it" : "The visa PDF or a photo of it"}>
      <CopyPick copy={vcopy} onPick={pickVisa} onClear={() => set({ visaCopy: null })} label="Visa copy" busy={reading} /></Field>
  </>;
}
/* Generate Employment Contract: the tick for signatures, and the button (opens the contract with these details) */
function ContractBar({ v, id }) {
  const [sig, setSig] = React.useState(true); const T = hasContract(v.country), eu = isEurope(v.country);
  const go = () => { if (!v.country) return toast("Choose the country first.");
    if (!T) return toast(`There is no employment contract form for ${v.country} yet.`);
    if (!v.name.trim()) return toast("Enter the full name first.");
    openModal("contract", { v: { ...v, id }, sig }); };
  return <div className="pp-contract">
    <label className="chk"><input type="checkbox" checked={sig} onChange={e => setSig(e.target.checked)} /> Worker and company signatures on the contract</label>
    <button type="button" className="btn" onClick={go} title="Make the employment contract"><LuSignature /> {eu ? "Generate Employment Contract and Offer Letter" : "Generate Employment Contract"}</button>
  </div>;
}
const blank = (k = Math.random().toString(36).slice(2), country = "") => ({ k, name: "", passport: "", country, gender: "", ref: "", agentId: "", bmet: {}, job: {} });
function PassportForm() {
  const [rows, setRows] = React.useState(() => [blank()]); const [busy, setBusy] = React.useState(false);
  const set = (i, v) => setRows(rows.map((r, j) => (j === i ? { ...r, ...v } : r)));
  const add = async e => {
    e.preventDefault();
    for (const [i, r] of rows.entries()) {
      const at = rows.length > 1 ? ` (row ${i + 1})` : "";
      if (r.name.trim().length < 2) return toast(`Enter the full name${at}.`);
      if (!/^[A-Z0-9]{6,15}$/.test(r.passport.replace(/\s+/g, ""))) return toast(`Check the passport number${at}.`);
      if (!r.country) return toast(`Choose the country${at}.`);
      if (!r.gender) return toast(`Choose Male or Female${at}.`);
    }
    setBusy(true); const res = await act("admin.passport", { op: "add", rows: rows.map(({ k, from, ...r }) => r) }); setBusy(false);
    if (res) { const l = rows[rows.length - 1]; setRows([blank(undefined, l.country)]); }
  };
  return <form className="card ledger-add" onSubmit={add} noValidate>
    <h4>Add passport</h4>
    {rows.map((r, i) => <div key={r.k} className={`fgrid${rows.length > 1 ? " mr-line" : ""}`}>
      {rows.length > 1 && <div className="mr-line-head full"><b>{`Passport ${i + 1}`}</b><button type="button" className="btn sm link danger" onClick={() => setRows(rows.filter((_, j) => j !== i))}><LuX /> Remove</button></div>}
      <Fields v={r} set={v => set(i, v)} idx={rows.length > 1 ? i + 1 : 0} lookup />
      {(() => { const k = findPP(r.passport, "bmet"); return k ? <p className="full notice small">{`Passport ${k.passport} is already in BMET Passport Entry (${k.name}). Use Edit in the list below to change it.`}</p> : null; })()}
    </div>)}
    <AgentDatalist id="pp-ref-agents" />
    <div className="row6 mt8"><button type="button" className="btn sm" onClick={() => { const l = rows[rows.length - 1]; setRows([...rows, blank(undefined, l.country)]); }}><LuPlus /> Add another passport</button></div>
    <div className="mt14 pp-save-row"><button className="btn pri" disabled={busy}>{rows.length > 1 ? `Save ${rows.length} passports` : "Save passport"}</button>
      {rows.length === 1 && hasContract(rows[0].country) && <ContractBar v={rows[0]} id={findPP(rows[0].passport, "bmet")?.id} />}</div>
  </form>;
}
function EditRow({ p, onDone }) {
  const [v, setV] = React.useState({ name: p.name, passport: p.passport, country: p.country, gender: p.gender, ref: p.ref || "", agentId: p.agentId || "", bmet: { ...(p.bmet || {}) }, job: { ...(p.job || {}) },
    ppCopyRef: p.ppCopy ? { ...p.ppCopy, data: `/api/files/${p.ppCopy.id}` } : null, visaCopyRef: p.visaCopy ? { ...p.visaCopy, data: `/api/files/${p.visaCopy.id}` } : null });
  const save = async () => { const { ppCopyRef, visaCopyRef, ...rest } = v; if (await act("admin.passport", { op: "update", id: p.id, ...rest })) onDone(); };
  return <tr className="sel"><td colSpan={13}><div className="fgrid pp-edit"><Fields v={v} set={x => setV({ ...v, ...x })} />
    <AgentDatalist id="pp-ref-agents" />
    <div className="full row6 pp-save-row"><button type="button" className="btn sm pri" onClick={save}><LuCheck /> Save</button><button type="button" className="btn sm" onClick={onDone}><LuX /> Cancel</button>
      {hasContract(v.country) && <ContractBar v={v} id={p.id} />}</div></div></td></tr>;
}

/* a small search to pick a passport; used in account entry forms ("details" gets the passport line) */
export function PassportPick({ onPick, label = "From passport list" }) {
  const [open, setOpen] = React.useState(false); const [q, setQ] = React.useState(""); const ref = React.useRef(null);
  React.useEffect(() => { if (!open) return; const f = e => { if (!ref.current?.contains(e.target)) setOpen(false); }; document.addEventListener("pointerdown", f); return () => document.removeEventListener("pointerdown", f); }, [open]);
  if (!passports().length) return null;
  const list = passports().filter(ppMatch(q)).slice(0, 8);
  return <span className="pp-pick" ref={ref}>
    <button type="button" className="btn sm link" onClick={() => setOpen(!open)}><LuBookUser /> {label}</button>
    {open && <div className="pp-pop"><label className="ec-search"><input type="text" value={q} onChange={e => setQ(e.target.value)} placeholder="Name or passport number" autoFocus aria-label="Find a passport" /><LuSearch /></label>
      <div className="mr-found">{list.length ? list.map(p => <button type="button" key={p.id} onClick={() => { onPick(p); setOpen(false); setQ(""); }}><LuBookUser /><span><b data-notr>{p.name}</b><small data-notr>{[p.passport, p.country, p.gender, p.ref].filter(Boolean).join(" · ")}</small></span></button>)
        : <p className="muted small">No passport found.</p>}</div></div>}
  </span>;
}
