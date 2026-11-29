// Passport Entry › Stamp: the recruiting agency's undertaking (রিক্রুটিং এজেন্সির অঙ্গীকারনামা) for BMET, on stamp paper.
// Workers are added by passport number: their details come from the passport entries, then RAIMS Pre EC Check; the
// country, the number of workers and the office that signs can be changed. Stamps are kept and can be corrected later.
import React from "react";
import { LuPlus, LuX, LuShieldCheck, LuFileDown, LuEye, LuPencil, LuTrash2, LuUpload, LuSave, LuChevronDown, LuChevronRight, LuSearch } from "react-icons/lu";
import { store, fdate } from "../store.js";
import { act, toast, confirmBox, readUpload } from "../actions.js";
import { canvasPdf } from "../contract.js";
import { loadImg } from "../bhcLetter.js";
import { drawStamp, countBn, countryBn, STAMP_OFFICE } from "../stampDoc.js";
import { Field } from "./shared.jsx";
import { Empty } from "../ui.jsx";
import { saveBlob } from "../receipt.js";
import { passports, CountrySelect } from "./Passports.jsx";

const ST = () => store.S.stamps || { list: [], offices: [] };
const today = () => new Date().toISOString().slice(0, 10);
const FIELDS = ["name", "address", "mobile", "visaNo", "job", "salary", "employer", "empAddress", "empPhone", "cost"];
const newRow = prev => ({ k: Math.random().toString(36).slice(2), passport: "", ...Object.fromEntries(FIELDS.map(f => [f, ""])), job: prev?.job || "", salary: prev?.salary || "", cost: prev?.cost || "", pre: "", filled: "" });
const ppKey = v => String(v || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
// "Village …, Upazila: Keraniganj, District: Dhaka, Bangladesh" → "KERANIGANJ, DHAKA" (upazila and district)
export const shortAddr = a => { const p = String(a || "").split(/[,\n;]/).map(x => x.replace(/^[^:]{1,24}:\s*/, "").trim()).filter(x => x && !/^bangladesh$/i.test(x) && !/^\d{3,5}$/.test(x)); return p.slice(-2).join(", ").toUpperCase(); };
const cur = c => (String(c || "").toUpperCase() === "EUR" ? "EURO" : String(c || "").toUpperCase());
// what the office's own passport entry knows about the worker
function fromEntry(p) {
  const J = p.job || {}, E = J.eu || {}, K = J.kw || {}, B = p.bmet || {};
  return { name: (J.nameEn || p.name || "").toUpperCase(), address: shortAddr(B.address || p.info?.address), mobile: B.mobile || p.mobile || "", visaNo: J.visaNo || "",
    job: String(E.job || K.job || J.jobTitle || B.profession || "").toUpperCase(), salary: E.salary ? `${E.salary} ${cur(E.currency)}`.trim() : "",
    employer: E.company || K.company || J.company || "", empAddress: E.companyAddress || K.companyAddress || J.companyAddress || "", empPhone: E.mobile || K.mobile || J.companyMobile || "" };
}
const lastOffice = () => { const t = ST().list[0]; return t?.office ? { ...STAMP_OFFICE, ...t.office } : { ...STAMP_OFFICE }; };
const blank = () => ({ id: "", date: today(), country: "", countryBn: "", bnAuto: true, count: "", countAuto: true, office: lastOffice(), signatures: true, rows: [newRow(ST().list[0]?.items?.[0])], sig: null });
const fromRec = t => ({ id: t.id, no: t.no, date: t.date, country: t.country, countryBn: t.countryBn || countryBn(t.country), bnAuto: !t.countryBn || t.countryBn === countryBn(t.country),
  count: t.count || countBn(t.items.length), countAuto: !t.count || t.count === countBn(t.items.length), office: { ...STAMP_OFFICE, ...t.office }, signatures: t.signatures !== false,
  rows: t.items.map(x => ({ ...newRow(), ...x, filled: x.passport })), sig: null });

// the signature and seal images for an office: its own uploaded signature, or the built-in ones of Al-Haqq (RL 2584)
async function officeImages(office, sigUpload) {
  const saved = ST().offices.find(o => o.office.toLowerCase() === String(office.office || "").toLowerCase() && o.rl === office.rl);
  const own = sigUpload?.data || saved?.sig || "";
  const isDef = String(office.rl).trim() === STAMP_OFFICE.rl;
  const [signature, seal] = await Promise.all([loadImg(own || (isDef ? "/api/stamp/signature" : "")), loadImg(isDef && !own ? "/api/stamp/seal" : "")]);
  return { signature, seal, sigCustom: !!own };
}
const toDoc = (v, n) => ({ country: v.country, countryBn: v.countryBn || countryBn(v.country), count: v.countAuto ? countBn(n) : v.count, office: v.office, signatures: v.signatures });

function StampForm({ init, onDone }) {
  const [v, setV] = React.useState(init), [busy, setBusy] = React.useState(""), [prev, setPrev] = React.useState(null), [offOpen, setOffOpen] = React.useState(false);
  const set = x => setV(o => ({ ...o, ...x }));
  const setRow = (k, x) => setV(o => ({ ...o, rows: o.rows.map(r => r.k === k ? { ...r, ...x } : r) }));
  const setOff = x => setV(o => { const of = { ...o.office, ...x };
    if (x.rl !== undefined) of.seal = /RL-\s*\d*/i.test(of.seal) ? of.seal.replace(/RL-\s*\d*/i, `RL-${x.rl}`) : of.seal; // the seal's RL follows the RL
    return { ...o, office: of }; });
  const pickOffice = name => { const o = ST().offices.find(x => x.office === name); if (o) setV(s => ({ ...s, office: { name: o.name, role: o.role, office: o.office, rl: o.rl, seal: o.seal } })); else setOff({ office: name }); };
  const ready = v.rows.filter(r => r.passport.trim() || r.name.trim());
  const fill = async r => { // the worker's details: the office's passport entry, then RAIMS Pre EC Check
    const pp = ppKey(r.passport); if (pp.length < 6 || r.filled === pp) return;
    if (v.rows.some(x => x.k !== r.k && ppKey(x.passport) === pp)) return toast(`Passport ${pp} is in the list already.`);
    const p = passports().find(x => ppKey(x.passport) === pp), got = p ? fromEntry(p) : {};
    const keep = Object.fromEntries(Object.entries(got).filter(([, x]) => x));
    setRow(r.k, { passport: pp, ...keep, filled: pp, pre: p ? "entry" : "" });
    if (p && !v.country) set({ country: p.country, ...(v.bnAuto ? { countryBn: countryBn(p.country) } : {}) });
    if ((!keep.name || !keep.address || !keep.mobile) && store.S.raimsReady) {
      setRow(r.k, { pre: "…" });
      const x = await act("raims.preEc", { passport: pp, returnee: "no" }, { quiet: true });
      if (x?.ok && x.entry?.name) { const b = x.entry.bmet || {};
        setRow(r.k, { pre: "found", ...(keep.name ? {} : { name: String(x.entry.name).toUpperCase() }), ...(keep.address || !b.address ? {} : { address: shortAddr(b.address) }), ...(keep.mobile || !b.mobile ? {} : { mobile: b.mobile }) });
      } else setRow(r.k, { pre: p ? "entry" : "none" });
    }
  };
  const check = () => {
    if (!ready.length) { toast("Add at least one worker."); return false; }
    for (const r of ready) {
      if (ppKey(r.passport).length < 6) { toast("Check the passport number."); return false; }
      if (r.name.trim().length < 2) { toast(`Enter the name for passport ${r.passport}.`); return false; }
    }
    if (!v.country && !v.countryBn.trim()) { toast("Choose the country."); return false; }
    if (!v.office.name.trim() || !v.office.office.trim()) { toast("Enter the office that signs."); return false; }
    return true;
  };
  const items = () => ready.map(({ k, pre, filled, ...x }) => ({ ...x, passport: ppKey(x.passport) }));
  const make = async () => { const im = await officeImages(v.office, v.sig); return drawStamp({ ...toDoc(v, ready.length), office: { ...v.office, sigCustom: im.sigCustom }, items: items() }, im); };
  const fileName = () => `Stamp_${v.countryBn || v.country || ""}_${ready.length}_Persons.pdf`.replace(/\s+/g, "_");
  const preview = async () => { if (!check()) return; setBusy("preview"); try { const pages = await make(); setPrev(pages.map(c => c.toDataURL("image/jpeg", 0.8))); } finally { setBusy(""); } };
  const save = async (pdf) => {
    if (!check()) return; setBusy(pdf ? "pdf" : "save");
    try {
      const d = toDoc(v, ready.length);
      const r = await act("stamp", { op: "save", id: v.id || undefined, date: v.date, country: v.country, countryBn: d.countryBn, count: d.count, office: v.office, signatures: v.signatures, items: items(), sig: v.sig || undefined });
      if (!r?.ok) return;
      if (pdf) saveBlob(await canvasPdf(await make(), "letter"), fileName());
      toast(v.id ? `Stamp ${r.no} corrected.` : `Stamp ${r.no} saved: ${ready.length} workers.`); onDone();
    } finally { setBusy(""); }
  };
  const pickSig = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { set({ sig: await readUpload(f, { imageMax: 900 }) }); } catch (err) { toast(err.message); } };
  const n = ready.length;

  return <div className="card bhc-new">
    <div className="row between"><b>{v.id ? `Correct stamp ${v.no}` : "New stamp"}</b><label className="row6 small">Date <input type="date" value={v.date} onChange={e => set({ date: e.target.value || today() })} /></label></div>
    <p className="muted small">Type the passport number: the details come from the passport entry, then from RAIMS Pre EC Check. Anything can be changed.</p>
    <div className="bhc-row stp-head">
      <span />
      <Field label="Country"><CountrySelect value={v.country} onChange={c => set({ country: c, ...(v.bnAuto ? { countryBn: countryBn(c) } : {}) })} label="Country" /></Field>
      <Field label="Country (in the stamp, Bangla)"><input type="text" value={v.countryBn} maxLength={60} placeholder="ইতালি" onChange={e => set({ countryBn: e.target.value, bnAuto: !e.target.value })} /></Field>
      <Field label="Number of workers"><input type="text" value={v.countAuto ? countBn(n) : v.count} maxLength={60} onChange={e => set({ count: e.target.value, countAuto: !e.target.value })} />
        {!v.countAuto && <button type="button" className="btn sm link" onClick={() => set({ countAuto: true })}>{`Count again (${countBn(n)})`}</button>}</Field>
      <Field label="Signature and seal"><label className="chk"><input type="checkbox" checked={v.signatures} onChange={e => set({ signatures: e.target.checked })} /> On every page</label></Field>
      <Field label="Office that signs" full><div className="bhc-co">
        <div className="row6"><input type="text" value={v.office.office} list="stamp-offices" maxLength={120} placeholder="আল হাক্ক ওভারসীজ" aria-label="Office name" onChange={e => pickOffice(e.target.value)} />
          <label className="row6 small">RL <input type="text" value={v.office.rl} maxLength={10} style={{ width: 80 }} aria-label="RL number" onChange={e => setOff({ rl: e.target.value.replace(/[^0-9]/g, "") })} /></label>
          <button type="button" className="btn sm link" onClick={() => setOffOpen(!offOpen)} aria-expanded={offOpen}>{offOpen ? <LuChevronDown /> : <LuChevronRight />} Signer</button></div>
        {offOpen ? <div className="bhc-co-more">
          <div className="row6"><input type="text" value={v.office.name} maxLength={120} placeholder="মো: আল মামুন খান" aria-label="Name of the signer" onChange={e => setOff({ name: e.target.value })} />
            <input type="text" value={v.office.role} maxLength={120} placeholder="ব্যবস্থাপনা অংশীদার" aria-label="Signer's position" onChange={e => setOff({ role: e.target.value })} /></div>
          <textarea rows={4} value={v.office.seal} maxLength={300} aria-label="Seal (under the signature)" placeholder={STAMP_OFFICE.seal} onChange={e => setOff({ seal: e.target.value })} />
          <div className="row6 wrap"><label className="btn sm"><LuUpload /> {v.sig ? "Signature chosen" : "Signature (PNG)"}<input type="file" accept="image/*" hidden onChange={pickSig} /></label>
            {v.sig && <button type="button" className="btn sm link" onClick={() => set({ sig: null })}><LuX /> Remove</button>}
            <span className="muted small">The signature is kept with the office.</span></div>
        </div> : <span className="muted small" data-notr>{`${v.office.name}, ${v.office.role}, মেসার্স ${v.office.office} (আরএল নং-${v.office.rl})`}</span>}
      </div></Field>
    </div>
    <div className="bhc-rows">
      {v.rows.map((r, i) => <div key={r.k} className="bhc-row">
        <span className="bhc-sl">{i + 1}.</span>
        <Field label="Passport No."><div className="preec-pp"><input type="text" value={r.passport} maxLength={20} placeholder="A01234567" style={{ textTransform: "uppercase" }} onChange={e => setRow(r.k, { passport: e.target.value.toUpperCase(), pre: "" })} onBlur={() => fill(r)} />
          <button type="button" className="btn sm" disabled={r.pre === "…"} title="Fill the details" onClick={() => fill({ ...r, filled: "" })}><LuShieldCheck /> {r.pre === "…" ? "…" : "Fill"}</button></div>
          {r.pre === "entry" && <span className="small ok-txt">From the passport entry</span>}{r.pre === "found" && <span className="small ok-txt">Found in Pre EC</span>}{r.pre === "none" && <span className="small bhc-warn">Not found — type the details</span>}</Field>
        <Field label="Worker Name"><input type="text" value={r.name} maxLength={120} onChange={e => setRow(r.k, { name: e.target.value.toUpperCase() })} /></Field>
        <Field label="Address (upazila, district)"><input type="text" value={r.address} maxLength={300} placeholder="KERANIGANJ, DHAKA" onChange={e => setRow(r.k, { address: e.target.value.toUpperCase() })} /></Field>
        <Field label="Mobile"><input type="text" value={r.mobile} maxLength={30} placeholder="01XXXXXXXXX" onChange={e => setRow(r.k, { mobile: e.target.value })} /></Field>
        <span />
        <Field label="Visa No."><input type="text" value={r.visaNo} maxLength={40} onChange={e => setRow(r.k, { visaNo: e.target.value.toUpperCase() })} /></Field>
        <Field label="Job"><input type="text" value={r.job} maxLength={120} placeholder="GENERAL WORKER" onChange={e => setRow(r.k, { job: e.target.value.toUpperCase() })} /></Field>
        <Field label="Salary"><input type="text" value={r.salary} maxLength={60} placeholder="800 EURO" onChange={e => setRow(r.k, { salary: e.target.value })} /></Field>
        <Field label="Migration cost"><input type="text" value={r.cost} maxLength={40} placeholder="1,65,000/-" onChange={e => setRow(r.k, { cost: e.target.value })} /></Field>
        <span />
        <Field label="Employer"><input type="text" value={r.employer} maxLength={120} onChange={e => setRow(r.k, { employer: e.target.value })} /></Field>
        <Field label="Employer's address"><input type="text" value={r.empAddress} maxLength={300} onChange={e => setRow(r.k, { empAddress: e.target.value })} /></Field>
        <Field label="Employer's telephone"><input type="text" value={r.empPhone} maxLength={40} onChange={e => setRow(r.k, { empPhone: e.target.value })} /></Field>
        <span />
        {v.rows.length > 1 && <button type="button" className="btn sm link bhc-x" aria-label="Remove worker" onClick={() => set({ rows: v.rows.filter(x => x.k !== r.k) })}><LuX /></button>}
      </div>)}
    </div>
    <div className="row6 wrap mt10">
      <button type="button" className="btn sm" onClick={() => set({ rows: [...v.rows, newRow(v.rows[v.rows.length - 1])] })}><LuPlus /> Add worker</button>
      <span className="grow" />
      <span className="muted small">{`${n} workers`}</span>
      {v.id && <button type="button" className="btn sm link" onClick={onDone}><LuX /> Cancel</button>}
      <button type="button" className="btn sm" disabled={!!busy} onClick={preview}><LuEye /> {busy === "preview" ? "…" : "Preview"}</button>
      <button type="button" className="btn sm" disabled={!!busy} onClick={() => save(false)}><LuSave /> {busy === "save" ? "…" : v.id ? "Save changes" : "Save"}</button>
      <button type="button" className="btn sm pri" disabled={!!busy} onClick={() => save(true)}><LuFileDown /> {busy === "pdf" ? "…" : "Generate stamp (PDF)"}</button>
    </div>
    {prev && <div className="bhc-prev mt10">{prev.map((src, i) => <img key={i} src={src} alt={`Stamp page ${i + 1}`} />)}<button type="button" className="btn sm link" onClick={() => setPrev(null)}><LuX /> Close preview</button></div>}
    <datalist id="stamp-offices">{ST().offices.map(o => <option key={o.id} value={o.office}>{`RL ${o.rl}`}</option>)}</datalist>
  </div>;
}

export function StampMaker() {
  const T = ST(), me = store.S.me, [form, setForm] = React.useState(() => ({ key: 1, init: blank() })), [q, setQ] = React.useState(""), [open, setOpen] = React.useState(null), [busy, setBusy] = React.useState("");
  const done = () => setForm(f => ({ key: f.key + 1, init: blank() }));
  const edit = t => { setForm(f => ({ key: f.key + 1, init: fromRec(t) })); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const pdf = async t => { setBusy(t.id); try { const im = await officeImages(t.office, null);
    saveBlob(await canvasPdf(await drawStamp({ ...t, office: { ...t.office, sigCustom: im.sigCustom } }, im), "letter"), `Stamp_${t.no}_${t.items.length}_Persons.pdf`); } finally { setBusy(""); } };
  const remove = t => confirmBox(`Remove stamp ${t.no} (${t.items.length} workers)?`, () => act("stamp", { op: "remove", id: t.id }), "Remove");
  const ql = q.trim().toLowerCase();
  const list = ql ? T.list.filter(t => [t.country, t.countryBn, t.office?.office, ...t.items.flatMap(x => [x.name, x.passport, x.employer])].join(" ").toLowerCase().includes(ql)) : T.list;
  return <>
    <div className="ec-head"><div><h2>Stamp</h2><p className="muted small">The recruiting agency's undertaking (অঙ্গীকারনামা) for BMET, printed on stamp paper.</p></div></div>
    <StampForm key={form.key} init={form.init} onDone={done} />
    <div className="ec-tools mt14"><b>{`Stamps made (${T.list.length})`}</b><span className="grow" />
      <label className="ec-search mr-search"><input type="text" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, passport, country, employer or office" aria-label="Search stamps" /><LuSearch /></label></div>
    {list.length ? <div className="tbl ec-tbl"><table><thead><tr><th>Stamp</th><th>Date</th><th>Country</th><th>Persons</th><th>Office</th><th>Made by</th><th></th></tr></thead><tbody>
      {list.map(t => <React.Fragment key={t.id}><tr>
        <td className="b"><button type="button" className="btn sm link" onClick={() => setOpen(open === t.id ? null : t.id)} aria-expanded={open === t.id}>{open === t.id ? <LuChevronDown /> : <LuChevronRight />} {`Stamp ${t.no}`}</button>{t.edited && <div className="muted small">{`Corrected ${fdate(t.edited)}`}</div>}</td>
        <td>{fdate(t.date)}</td><td data-notr>{t.country || t.countryBn}</td><td className="num b">{t.items.length}</td>
        <td data-notr>{`${t.office?.office || ""} (RL ${t.office?.rl || ""})`}</td><td data-notr>{t.byName || "—"}</td>
        <td className="row6"><button type="button" className="btn sm" disabled={busy === t.id} onClick={() => pdf(t)}><LuFileDown /> {busy === t.id ? "…" : "PDF"}</button>
          <button type="button" className="btn sm" onClick={() => edit(t)}><LuPencil /> Edit</button>
          {me?.role === "admin" && <button type="button" className="btn sm link" aria-label="Remove stamp" onClick={() => remove(t)}><LuTrash2 /></button>}</td></tr>
        {open === t.id && <tr className="bhc-open"><td colSpan={7}><ol className="bhc-ol">{t.items.map((x, i) => <li key={i} data-notr><b>{x.name}</b> · {x.passport}{x.visaNo ? ` · ${x.visaNo}` : ""}{x.employer ? ` · ${x.employer}` : ""}</li>)}</ol></td></tr>}
      </React.Fragment>)}</tbody></table></div> : <Empty>{q ? "No stamp matches." : "No stamp made yet."}</Empty>}
  </>;
}
