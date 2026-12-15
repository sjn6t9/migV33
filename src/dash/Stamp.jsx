// Passport Entry › Stamp: the recruiting agency's undertaking (রিক্রুটিং এজেন্সির অঙ্গীকারনামা) for BMET, on stamp paper.
// Workers are added by passport number: their details come from the passport entries, then RAIMS Pre EC Check; the
// country, the number of workers and the office that signs can be changed. Stamps are kept and can be corrected later.
import React from "react";
import { LuPlus, LuX, LuShieldCheck, LuFileDown, LuEye, LuPencil, LuTrash2, LuUpload, LuSave, LuChevronDown, LuChevronRight, LuSearch, LuCheck, LuStamp } from "react-icons/lu";
import { store, fdate } from "../store.js";
import { act, toast, confirmBox, readUpload } from "../actions.js";
import { canvasPdf } from "../contract.js";
import { loadImg } from "../bhcLetter.js";
import { drawStamp, countBn, countryBn, STAMP_OFFICE, phoneFmt, callingCode } from "../stampDoc.js";
import { Field } from "./shared.jsx";
import { Empty } from "../ui.jsx";
import { saveBlob } from "../receipt.js";
import { passports, CountrySelect } from "./Passports.jsx";
import { AgentDatalist, AgentInput } from "./AgentBook.jsx";

const ST = () => store.S.stamps || { list: [], offices: [] };
const today = () => new Date().toISOString().slice(0, 10);
const FIELDS = ["name", "address", "mobile", "visaNo", "job", "salary", "employer", "empAddress", "empPhone", "cost"];
const newRow = prev => ({ k: Math.random().toString(36).slice(2), passport: "", agent: "", fee: prev?.fee || "", due: prev?.due || "", ...Object.fromEntries(FIELDS.map(f => [f, ""])), job: prev?.job || "", salary: prev?.salary || "", cost: prev?.cost || "", pre: "", filled: "" });
const ppKey = v => String(v || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
// "Village …, Upazila: Keraniganj, District: Dhaka, Bangladesh" → "KERANIGANJ, DHAKA" (upazila and district)
// (RAIMS: "…, Charfashion, Bhola, Barisal 8340" → "CHARFASHION, BHOLA": the post code and the division are left out)
const DIVISIONS = /^(dhaka|chattogram|chittagong|rajshahi|khulna|barisal|barishal|sylhet|rangpur|mymensingh)$/i;
export const shortAddr = a => { const p = String(a || "").split(/[,\n;]/).map(x => x.replace(/^[^:]{1,24}:\s*/, "").replace(/[\s-]*\d{4}$/, "").trim()).filter(x => x && !/^bangladesh$/i.test(x) && !/^\d{3,5}$/.test(x));
  if (p.length >= 3 && DIVISIONS.test(p[p.length - 1])) p.pop(); return p.slice(-2).join(", ").toUpperCase(); };
const cur = c => (String(c || "").toUpperCase() === "EUR" ? "EURO" : String(c || "").toUpperCase());
// what the office's own passport entry knows about the worker
function fromEntry(p) {
  const J = p.job || {}, E = J.eu || {}, K = J.kw || {}, B = p.bmet || {};
  return { name: (J.nameEn || p.name || "").toUpperCase(), address: shortAddr(B.address || p.info?.address), mobile: B.mobile || p.mobile || "", visaNo: J.visaNo || "",
    job: String(E.job || K.job || J.jobTitle || B.profession || "").toUpperCase(), salary: E.salary ? `${E.salary} ${cur(E.currency)}`.trim() : "",
    employer: E.company || K.company || J.company || "", empAddress: E.companyAddress || K.companyAddress || J.companyAddress || "", empPhone: E.mobile || K.mobile || J.companyMobile || "" };
}
// an employer's telephone already known to the office: from stamps made before and from passport entries
const coKey = v => String(v || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, " ").trim();
export function knownPhone(employer) {
  const k = coKey(employer); if (!k) return "";
  for (const t of ST().list) for (const x of t.items || []) if (x.empPhone && coKey(x.employer) === k) return x.empPhone;
  for (const p of passports()) { const J = p.job || {};
    for (const [n, m] of [[J.eu?.company, J.eu?.mobile], [J.kw?.company, J.kw?.mobile], [J.company, J.companyMobile]]) if (m && coKey(n) === k) return m; }
  return "";
}
// Add bulk: the agent a worker is already known under (registered worker, or the passport entry)
const agentsAll = () => (store.S.users || []).filter(x => x.role === "agent");
const agName = a => a.agent?.business || a.name;
const findAg = t => agentsAll().find(a => agName(a).trim().toLowerCase() === String(t || "").trim().toLowerCase());
/* Mail to BHC › Workers mailed: the newest letter's line for a passport (agent / Ref., work permit, company, Pre EC details) */
export function bhcItemOf(pp) {
  const k = ppKey(pp); if (k.length < 6) return null;
  for (const L of store.S.bhc?.letters || []) { const it = (L.items || []).find(x => ppKey(x.passport) === k); if (it) return it; }
  return null;
}
const fromBhc = it => { const c = it.company || {}, B = it.bmet || {};
  return { name: String(it.name || "").toUpperCase(), visaNo: String(it.wp || "").toUpperCase(), employer: c.name || "", empAddress: c.address || "", empPhone: c.phone || "", mobile: B.mobile || "", address: shortAddr(B.address) }; };
function agentOf(pp) {
  const k = ppKey(pp), w = (store.S.workers || []).find(y => ppKey(y.passport) === k), p = passports().find(y => ppKey(y.passport) === k && (y.lists || []).includes("bmet")) || passports().find(y => ppKey(y.passport) === k), b = bhcItemOf(k);
  const a = agentsAll().find(x => x.id === (w?.agentId || p?.agentId || b?.agentId));
  return a ? agName(a) : w?.agentName || p?.ref || b?.ref || "";
}
const lastOffice = () => { const t = ST().list[0]; return t?.office ? { ...STAMP_OFFICE, ...t.office } : { ...STAMP_OFFICE }; };
const NOTICK = { country: false, countryBn: false, count: false, sig: false };
const blank = () => ({ id: "", ic: "", rid: "", bulk: false, bulked: false, visaType: "Work visa", ok: { ...NOTICK }, date: today(), country: "", countryBn: "", bnAuto: true, count: "", countAuto: true, office: lastOffice(), signatures: true, rows: [newRow(ST().list[0]?.items?.[0])], sig: null });
const fromRec = t => ({ id: t.id, no: t.no, ic: t.icNo || "", rid: t.raimsId || "", bulk: false, bulked: !!t.bulked, visaType: "Work visa", ok: { ...NOTICK }, date: t.date, country: t.country, countryBn: t.countryBn || countryBn(t.country), bnAuto: !t.countryBn || t.countryBn === countryBn(t.country),
  count: t.count || countBn(t.items.length), countAuto: !t.count || t.count === countBn(t.items.length), office: { ...STAMP_OFFICE, ...t.office }, signatures: t.signatures !== false,
  rows: t.items.map(x => ({ ...newRow(), ...x, filled: x.passport })).concat(t.items.length ? [] : [newRow()]), sig: null });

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
  const TICKS = { country: ["country"], countryBn: ["country", "countryBn", "bnAuto"], count: ["count", "countAuto"], sig: ["signatures", "office", "sig"] };
  const set = x => setV(o => { const ok = { ...o.ok }; for (const [t, ks] of Object.entries(TICKS)) if (ks.some(k => k in x)) ok[t] = false; return { ...o, ...x, ok }; });
  const tick = (t, on) => setV(o => ({ ...o, ok: { ...o.ok, [t]: on }, ...(t === "count" ? { okN: o.rows.filter(r => r.passport.trim() || r.name.trim()).length } : {}) }));
  const nNow = v.rows.filter(r => r.passport.trim() || r.name.trim()).length, countOk = v.ok.count && v.okN === nNow; // a worker added or removed: count again
  const allOk = v.ok.country && v.ok.countryBn && countOk && v.ok.sig;
  const setRow = (k, x) => setV(o => ({ ...o, rows: o.rows.map(r => r.k === k ? { ...r, ...x } : r) }));
  const setOff = x => setV(o => { const of = { ...o.office, ...x };
    if (x.rl !== undefined) of.seal = /RL-\s*\d*/i.test(of.seal) ? of.seal.replace(/RL-\s*\d*/i, `RL-${x.rl}`) : of.seal; // the seal's RL follows the RL
    return { ...o, office: of, ok: { ...o.ok, sig: false } }; });
  const pickOffice = name => { const o = ST().offices.find(x => x.office === name); if (o) setV(s => ({ ...s, office: { name: o.name, role: o.role, office: o.office, rl: o.rl, seal: o.seal } })); else setOff({ office: name }); };
  const ready = v.rows.filter(r => r.passport.trim() || r.name.trim());
  const fill = async r => { // the worker's details: the office's passport entry, then RAIMS Pre EC Check
    const pp = ppKey(r.passport); if (pp.length < 6 || r.filled === pp) return;
    if (v.rows.some(x => x.k !== r.k && ppKey(x.passport) === pp)) return toast(`Passport ${pp} is in the list already.`);
    const p = passports().find(x => ppKey(x.passport) === pp && (x.lists || []).includes("bmet")) || passports().find(x => ppKey(x.passport) === pp), b = bhcItemOf(pp);
    // the passport entry first; what it lacks comes from Mail to BHC › Workers mailed
    const keep = { ...Object.fromEntries(Object.entries(b ? fromBhc(b) : {}).filter(([, x]) => x)), ...Object.fromEntries(Object.entries(p ? fromEntry(p) : {}).filter(([, x]) => x)) };
    setRow(r.k, { passport: pp, ...keep, ...(r.agent ? {} : { agent: agentOf(pp) }), filled: pp, pre: p ? "entry" : b ? "bhc" : "" });
    const ctry = p?.country || (b ? "Fiji" : ""); if (ctry && !v.country) set({ country: ctry, ...(v.bnAuto ? { countryBn: countryBn(ctry) } : {}) });
    if ((!keep.name || !keep.address || !keep.mobile) && store.S.raimsReady) {
      setRow(r.k, { pre: "…" });
      const x = await act("raims.preEc", { passport: pp, returnee: "no" }, { quiet: true });
      if (x?.ok && x.entry?.name) { const b = x.entry.bmet || {};
        setRow(r.k, { pre: "found", ...(keep.name ? {} : { name: String(x.entry.name).toUpperCase() }), ...(keep.address || !b.address ? {} : { address: shortAddr(b.address) }), ...(keep.mobile || !b.mobile ? {} : { mobile: b.mobile }) });
      } else setRow(r.k, { pre: p ? "entry" : "none" });
    }
  };
  /* RAIMS: an IC number or RAIMS number → one row for each worker of that clearance, with the details RAIMS has */
  const [rq, setRq] = React.useState(""), [rbusy, setRbusy] = React.useState(false);
  const raims = async () => {
    const q = rq.trim(); if (q.length < 3) return toast("Enter the IC number, the RAIMS link or its number.");
    setRbusy(true); const r = await act("admin.raims", { op: "lookup", q, stamp: true }); setRbusy(false);
    if (r?.problem) return toast(r.problem); if (!r?.people?.length) return;
    const ic = r.people.find(x => x.ic)?.ic || (/^IC/i.test(q) ? q.toUpperCase() : v.ic), rid = /^\d{4,10}$/.test(q) ? q : v.rid;
    const have = new Set(v.rows.map(x => ppKey(x.passport)).filter(Boolean));
    const fresh = r.people.filter(x => x.passport && !have.has(ppKey(x.passport)));
    const tmpl = v.rows.find(x => x.passport.trim()) || v.rows[v.rows.length - 1];
    const made = fresh.map(x => { const p = passports().find(y => ppKey(y.passport) === ppKey(x.passport) && (y.lists || []).includes("bmet")) || passports().find(y => ppKey(y.passport) === ppKey(x.passport)), e = p ? fromEntry(p) : {}, I = x.info || {};
      const pickv = k => (k === "salary" ? String(I[k] || "").replace(/\bEUR\b/i, "EURO") : I[k]) || e[k] || "";
      const money = c => /^\d{4,}$/.test(String(c || "").replace(/[,\s]/g, "")) ? `${Number(String(c).replace(/[,\s]/g, "")).toLocaleString("en-IN")}/-` : c;
      return { ...newRow(tmpl), passport: ppKey(x.passport), name: String(x.name || e.name || "").toUpperCase(), address: shortAddr(I.address) || e.address || "", mobile: pickv("mobile"), visaNo: pickv("visaNo"),
        job: pickv("job") || tmpl?.job || "", salary: pickv("salary") || tmpl?.salary || "", employer: pickv("employer"), empAddress: pickv("empAddress"), empPhone: (() => { const ph = pickv("empPhone") || knownPhone(pickv("employer")); return phoneFmt(ph, x.country || v.country) || ph; })(), cost: money(I.cost) || tmpl?.cost || "", agent: agentOf(x.passport), filled: ppKey(x.passport), pre: "raims" }; });
    const ctry = r.people.map(x => x.country).find(Boolean) || "";
    // the details came from RAIMS: the four fields are ticked (they can be unticked)
    // the rows in the RAIMS file's serial order; rows not in the file stay after them
    const rank = new Map(r.people.map((x, i) => [ppKey(x.passport), i])), at = x => rank.has(ppKey(x.passport)) ? rank.get(ppKey(x.passport)) : 1e6;
    setV(o => { const rows = [...o.rows.filter(x => x.passport.trim() || x.name.trim()), ...made].map((x, i) => [x, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(([x]) => x);
      return { ...o, ic, rid, rows, ok: { country: true, countryBn: true, count: true, sig: true }, okN: rows.length,
        ...(ctry && !o.country ? { country: ctry, ...(o.bnAuto ? { countryBn: countryBn(ctry) } : {}) } : {}) }; });
    toast(`${made.length} workers added from RAIMS${fresh.length < r.people.length ? ` (${r.people.length - fresh.length} already in the list)` : ""}.`);
    // what RAIMS did not give (name, address, mobile): the passport entry, then Pre EC Check, one by one
    for (const m of made) if ((!m.name || !m.address || !m.mobile) && store.S.raimsReady) {
      const x = await act("raims.preEc", { passport: m.passport, returnee: "no" }, { quiet: true });
      if (x?.ok && x.entry) { const b = x.entry.bmet || {}; setV(o => ({ ...o, rows: o.rows.map(rw => rw.k !== m.k ? rw : { ...rw, ...(rw.name ? {} : { name: String(x.entry.name || "").toUpperCase() }), ...(rw.address || !b.address ? {} : { address: shortAddr(b.address) }), ...(rw.mobile || !b.mobile ? {} : { mobile: b.mobile }) }) })); }
    }
  };
  React.useEffect(() => { const q = rq.trim(); if (!/^\d{6,10}$/.test(q) || rbusy) return; const t = setTimeout(raims, 900); return () => clearTimeout(t); }, [rq]);
  const check = () => {
    if (!ready.length) { toast("Add at least one worker."); return false; }
    for (const r of ready) {
      if (ppKey(r.passport).length < 6) { toast("Check the passport number."); return false; }
      if (r.name.trim().length < 2) { toast(`Enter the name for passport ${r.passport}.`); return false; }
    }
    if (!v.country && !v.countryBn.trim()) { toast("Choose the country."); return false; }
    if (!v.office.name.trim() || !v.office.office.trim()) { toast("Enter the office that signs."); return false; }
    if (v.bulk) for (const r of ready) if (!r.agent.trim()) { toast(`Add bulk: select the agent or write a name for ${r.name || r.passport}.`); return false; }
    if (!allOk) { toast("Tick Country, Country (in the stamp, Bangla), Number of workers and Signature and seal after checking them."); return false; }
    return true;
  };
  const items = () => ready.map(({ k, pre, filled, agent, fee, due, ...x }) => ({ ...x, passport: ppKey(x.passport) }));
  const make = async () => { const im = await officeImages(v.office, v.sig); return drawStamp({ ...toDoc(v, ready.length), office: { ...v.office, sigCustom: im.sigCustom }, items: items() }, im); };
  const fileName = () => `Stamp_${v.countryBn || v.country || ""}_${ready.length}_Persons.pdf`.replace(/\s+/g, "_");
  const preview = async () => { if (!check()) return; setBusy("preview"); try { const pages = await make(); setPrev(pages.map(c => c.toDataURL("image/jpeg", 0.8))); } finally { setBusy(""); } };
  const save = async (pdf) => {
    if (!check()) return; setBusy(pdf ? "pdf" : "save");
    try {
      const d = toDoc(v, ready.length);
      let bulked = v.bulked; const said = [];
      // BMET Passport Entry: every worker of the stamp, except the passports entered before
      const pe = await act("admin.passport", { op: "add", list: "bmet", skip: true, rows: ready.map(r => { const ag = (r.agent || "").trim() || agentOf(r.passport), a = findAg(ag), b = bhcItemOf(r.passport);
        return { name: r.name.trim(), passport: ppKey(r.passport), country: v.country, gender: v.gender || "Male", mobile: r.mobile || "", ...(a ? { agentId: a.id } : { ref: ag }),
          ...(b?.bmet ? { bmet: b.bmet } : {}), job: { visaNo: r.visaNo || b?.wp || "", company: r.employer || b?.company?.name || "", companyAddress: r.empAddress || b?.company?.address || "", companyMobile: r.empPhone || b?.company?.phone || "" } }; }) }, { quiet: true });
      if (!pe) return; said.push(pe.added ? `${pe.added} passport(s) entered in BMET Passport Entry` : "every passport was already in BMET Passport Entry");
      if (v.bulk) { // BMET clearance files for the same workers (Add bulk); workers who already have a file are left out
        const b = await act("admin.clearanceBulk", { skipExisting: true, country: v.country, employer: "", visaType: v.visaType, flightDate: "", notes: "",
          rows: ready.map(r => { const a = findAg(r.agent); return { passport: ppKey(r.passport), name: r.name.trim(), icNo: v.ic, raimsId: v.rid, phone: r.mobile.trim(), ...(a ? { agentId: a.id } : { agentName: r.agent.trim() }), fee: r.fee, due: r.due }; }) }, { quiet: true });
        if (!b) return; bulked = true; setV(o => ({ ...o, bulked: true, bulk: false }));
        said.push(b.made ? `${b.made} clearance file(s) made${b.skipped ? `, ${b.skipped} already had one` : ""}` : "every worker already had a clearance file");
      }
      const r = await act("stamp", { op: "save", id: v.id || undefined, bulked, icNo: v.ic, raimsId: v.rid, date: v.date, country: v.country, countryBn: d.countryBn, count: d.count, office: v.office, signatures: v.signatures, items: items(), sig: v.sig || undefined });
      if (!r?.ok) return;
      if (pdf) saveBlob(await canvasPdf(await make(), "letter"), fileName());
      toast(`${v.id ? `Stamp ${r.no} corrected.` : `Stamp ${r.no} saved: ${ready.length} workers.`} ${said.join("; ")}.`); onDone();
    } finally { setBusy(""); }
  };
  const pickSig = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { set({ sig: await readUpload(f, { imageMax: 900 }) }); } catch (err) { toast(err.message); } };
  const n = ready.length;

  return <div className="card bhc-new">
    <div className="row between"><b>{v.id ? `Correct stamp ${v.no}` : "New stamp"}</b><label className="row6 small">Date <input type="date" value={v.date} onChange={e => set({ date: e.target.value || today() })} /></label></div>
    <p className="muted small">Enter the RAIMS number or IC number: its workers come into the list with their details, like Add bulk. A passport number can also be typed in a row. Tick the four fields after checking them, then generate.</p>
    <div className="stp-raims mt10">
      <Field label="RAIMS number or IC number"><div className="preec-pp"><input type="text" value={rq} maxLength={400} placeholder="RAIMS number, e.g. 1701417" autoCapitalize="off" spellCheck={false}
        onChange={e => { const x = e.target.value, m = /individual\/(\d+)\/show/i.exec(x); setRq(m ? m[1] : x); }} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); raims(); } }} />
        <button type="button" className="btn sm pri" disabled={rbusy || !store.S.raimsReady} onClick={raims}><LuSearch /> {rbusy ? "Searching RAIMS…" : "Search"}</button></div></Field>
      <Field label="IC number"><input type="text" value={v.ic} maxLength={40} placeholder="IC-2026-RL1217-000000" autoCapitalize="characters" onChange={e => set({ ic: e.target.value.toUpperCase().replace(/\s+/g, "") })} /></Field>
      {!store.S.raimsReady && <p className="muted small">Set the RAIMS sign-in first (RAIMS button above).</p>}
    </div>
    <div className="bhc-row stp-head">
      <span />
      <Field label={<Tick on={v.ok.country} set={x => tick("country", x)} label="Country" />}><CountrySelect value={v.country} onChange={c => set({ country: c, ...(v.bnAuto ? { countryBn: countryBn(c) } : {}) })} label="Country" /></Field>
      <Field label={<Tick on={v.ok.countryBn} set={x => tick("countryBn", x)} label="Country (in the stamp, Bangla)" />}><input type="text" value={v.countryBn} maxLength={60} placeholder="ইতালি" onChange={e => set({ countryBn: e.target.value, bnAuto: !e.target.value })} /></Field>
      <Field label={<Tick on={countOk} set={x => tick("count", x)} label="Number of workers" />}><input type="text" value={v.countAuto ? countBn(n) : v.count} maxLength={60} onChange={e => set({ count: e.target.value, countAuto: !e.target.value })} />
        {!v.countAuto && <button type="button" className="btn sm link" onClick={() => set({ countAuto: true })}>{`Count again (${countBn(n)})`}</button>}</Field>
      <Field label={<Tick on={v.ok.sig} set={x => tick("sig", x)} label="Signature and seal" />}><select value={v.signatures ? "1" : "0"} onChange={e => set({ signatures: e.target.value === "1" })} aria-label="Signature and seal">
        <option value="1">On every page</option><option value="0">Without (sign by hand)</option></select></Field>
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
          {r.pre === "raims" && <span className="small ok-txt">From RAIMS</span>}{r.pre === "entry" && <span className="small ok-txt">From the passport entry</span>}{r.pre === "bhc" && <span className="small ok-txt">From Mail to BHC</span>}{r.pre === "found" && <span className="small ok-txt">Found in Pre EC</span>}{r.pre === "none" && <span className="small bhc-warn">Not found — type the details</span>}</Field>
        <Field label="Worker Name"><input type="text" value={r.name} maxLength={120} onChange={e => setRow(r.k, { name: e.target.value.toUpperCase() })} /></Field>
        <Field label="Address (upazila, district)"><input type="text" value={r.address} maxLength={300} placeholder="KERANIGANJ, DHAKA" onChange={e => setRow(r.k, { address: e.target.value.toUpperCase() })} /></Field>
        <Field label="Mobile"><input type="text" value={r.mobile} maxLength={30} placeholder="01XXXXXXXXX" onChange={e => setRow(r.k, { mobile: e.target.value })} /></Field>
        <span />
        <Field label="Visa No."><input type="text" value={r.visaNo} maxLength={40} onChange={e => setRow(r.k, { visaNo: e.target.value.toUpperCase() })} /></Field>
        <Field label="Job"><input type="text" value={r.job} maxLength={120} placeholder="GENERAL WORKER" onChange={e => setRow(r.k, { job: e.target.value.toUpperCase() })} /></Field>
        <Field label="Salary"><input type="text" value={r.salary} maxLength={60} placeholder="800 EURO" onChange={e => setRow(r.k, { salary: e.target.value })} /></Field>
        <Field label="Migration cost"><input type="text" value={r.cost} maxLength={40} placeholder="1,65,000/-" onChange={e => setRow(r.k, { cost: e.target.value })} /></Field>
        <span />
        <Field label="Employer (optional)"><input type="text" value={r.employer} maxLength={120} onChange={e => setRow(r.k, { employer: e.target.value })}
          onBlur={() => { if (!r.empPhone.trim()) { const ph = knownPhone(r.employer); if (ph) setRow(r.k, { empPhone: phoneFmt(ph, v.country) || ph }); } }} /></Field>
        <Field label="Employer's address (optional)"><input type="text" value={r.empAddress} maxLength={300} onChange={e => setRow(r.k, { empAddress: e.target.value })} /></Field>
        <Field label="Employer's telephone (optional)" hint="With the country code; more than one: separate with a comma"><input type="text" value={r.empPhone} maxLength={120} placeholder={`+${callingCode(v.country) || "39"} 0131 813689`}
          onChange={e => setRow(r.k, { empPhone: e.target.value })} onBlur={e => { const f = phoneFmt(e.target.value, v.country); if (f && f !== e.target.value) setRow(r.k, { empPhone: f }); }} /></Field>
        <span />
        {v.rows.length > 1 && <button type="button" className="btn sm link bhc-x" aria-label="Remove worker" onClick={() => set({ rows: v.rows.filter(x => x.k !== r.k) })}><LuX /></button>}
      </div>)}
    </div>
    <div className="stp-bulk mt10">
      <p className="small muted stp-pe"><LuCheck /> On Save / Generate, the workers go to Passport Entry › BMET Passport Entry; passports entered before are left out.
        <span className="row6">Male / Female: <select value={v.gender || "Male"} onChange={e => setV(o => ({ ...o, gender: e.target.value }))} aria-label="Male or Female"><option>Male</option><option>Female</option></select></span></p>
      {v.bulked && <span className="small ok-txt"><LuCheck /> Add bulk was done for this stamp before. Tick it again to add only the new workers.</span>}
      <>
        <label className="chk"><input type="checkbox" checked={v.bulk} onChange={e => setV(o => ({ ...o, bulk: e.target.checked, rows: o.rows.map(r => r.agent || !r.passport ? r : { ...r, agent: agentOf(r.passport) }) }))} /> <LuStamp /> Also Add bulk: make BMET clearance files for these workers (optional)</label>
        {v.bulk && <>
          <p className="muted small">The files are made with the country, IC number and RAIMS number above when the stamp is saved or generated. Each worker needs an agent.</p>
          <div className="stp-bulk-com"><Field label="Visa type"><select value={v.visaType} onChange={e => setV(o => ({ ...o, visaType: e.target.value }))}>{["Work visa", "Free visa", "Group visa", "Other"].map(x => <option key={x}>{x}</option>)}</select></Field></div>
          <div className="tbl"><table><thead><tr><th>#</th><th>Passport No.</th><th>Worker Name</th><th>Agent *</th><th>Processing fee</th><th>Due amount</th></tr></thead><tbody>
            {ready.map((r, i) => <tr key={r.k}><td>{i + 1}</td><td className="num" data-notr>{r.passport}</td><td data-notr>{r.name}</td>
              <td><AgentInput value={r.agent} maxLength={120} className={r.agent.trim() ? "" : "need"} aria-label="Agent" onChange={e => setRow(r.k, { agent: e.target.value })} /></td>
              <td><input type="number" min="0" value={r.fee} aria-label="Processing fee" onChange={e => setRow(r.k, { fee: e.target.value })} /></td>
              <td><input type="number" min="0" value={r.due} aria-label="Due amount" onChange={e => setRow(r.k, { due: e.target.value })} /></td></tr>)}
          </tbody></table></div>
          <AgentDatalist id="stamp-agents" />
        </>}</>
    </div>
    <div className="row6 wrap mt10">
      <button type="button" className="btn sm" onClick={() => set({ rows: [...v.rows, newRow(v.rows[v.rows.length - 1])] })}><LuPlus /> Add worker</button>
      <span className="grow" />
      <span className="muted small">{`${n} workers`}</span>
      {v.id && <button type="button" className="btn sm link" onClick={onDone}><LuX /> Cancel</button>}
      <button type="button" className="btn sm" disabled={!!busy} onClick={preview}><LuEye /> {busy === "preview" ? "…" : "Preview"}</button>
      <button type="button" className="btn sm" disabled={!!busy} onClick={() => save(false)}><LuSave /> {busy === "save" ? "…" : v.id ? "Save changes" : "Save"}</button>
      <button type="button" className="btn sm pri" disabled={!!busy || !allOk} title={allOk ? "" : "Tick Country, Country (in the stamp, Bangla), Number of workers and Signature and seal after checking them."} onClick={() => save(true)}><LuFileDown /> {busy === "pdf" ? "…" : "Generate stamp (PDF)"}</button>
    </div>
    {!allOk && <p className="muted small stp-need">Tick Country, Country (in the stamp, Bangla), Number of workers and Signature and seal after checking them.</p>}
    {prev && <div className="bhc-prev mt10">{prev.map((src, i) => <img key={i} src={src} alt={`Stamp page ${i + 1}`} />)}<button type="button" className="btn sm link" onClick={() => setPrev(null)}><LuX /> Close preview</button></div>}
    <datalist id="stamp-offices">{ST().offices.map(o => <option key={o.id} value={o.office}>{`RL ${o.rl}`}</option>)}</datalist>
  </div>;
}

// a tick before a field's name: the field was checked (Generate opens when all four are ticked)
function Tick({ on, set, label }) {
  return <span className={`stp-tick${on ? " on" : ""}`}><input type="checkbox" checked={on} onChange={e => set(e.target.checked)} aria-label={`${label}: checked`} onClick={e => e.stopPropagation()} />{on && <LuCheck aria-hidden="true" />}{label}</span>;
}
export function StampMaker() {
  const T = ST(), me = (store.S.users || []).find(x => x.id === store.S.session), [form, setForm] = React.useState(() => ({ key: 1, init: blank() })), [q, setQ] = React.useState(""), [open, setOpen] = React.useState(null), [busy, setBusy] = React.useState("");
  const done = () => setForm(f => ({ key: f.key + 1, init: blank() }));
  const edit = t => { setForm(f => ({ key: f.key + 1, init: fromRec(t) })); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const pdf = async t => { setBusy(t.id); try { const im = await officeImages(t.office, null);
    saveBlob(await canvasPdf(await drawStamp({ ...t, office: { ...t.office, sigCustom: im.sigCustom } }, im), "letter"), `Stamp_${t.no}_${t.items.length}_Persons.pdf`); } finally { setBusy(""); } };
  const remove = t => confirmBox(`Remove stamp ${t.no} (${t.items.length} workers)?`, () => act("stamp", { op: "remove", id: t.id }), "Remove");
  const ql = q.trim().toLowerCase();
  const list = ql ? T.list.filter(t => [t.icNo, t.raimsId, t.country, t.countryBn, t.office?.office, ...t.items.flatMap(x => [x.name, x.passport, x.employer])].join(" ").toLowerCase().includes(ql)) : T.list;
  return <>
    <div className="ec-head"><div><h2>Stamp</h2><p className="muted small">The recruiting agency's undertaking (অঙ্গীকারনামা) for BMET, printed on stamp paper.</p></div></div>
    <StampForm key={form.key} init={form.init} onDone={done} />
    <div className="ec-tools mt14"><b>{`Stamps made (${T.list.length})`}</b><span className="grow" />
      <label className="ec-search mr-search"><input type="text" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, passport, country, employer or office" aria-label="Search stamps" /><LuSearch /></label></div>
    {list.length ? <div className="tbl ec-tbl"><table><thead><tr><th>Stamp</th><th>Date</th><th>IC No.</th><th>Country</th><th>Persons</th><th>Office</th><th>Made by</th><th></th></tr></thead><tbody>
      {list.map(t => <React.Fragment key={t.id}><tr>
        <td className="b"><button type="button" className="btn sm link" onClick={() => setOpen(open === t.id ? null : t.id)} aria-expanded={open === t.id}>{open === t.id ? <LuChevronDown /> : <LuChevronRight />} {`Stamp ${t.no}`}</button>{t.edited && <div className="muted small">{`Corrected ${fdate(t.edited)}`}</div>}</td>
        <td>{fdate(t.date)}</td><td className="num" data-notr>{t.icNo || "—"}{t.raimsId && <div className="muted small">{`RAIMS ${t.raimsId}`}</div>}</td><td data-notr>{t.country || t.countryBn}</td><td className="num b">{t.items.length}</td>
        <td data-notr>{`${t.office?.office || ""} (RL ${t.office?.rl || ""})`}</td><td data-notr>{t.byName || "—"}</td>
        <td className="row6"><button type="button" className="btn sm" disabled={busy === t.id} onClick={() => pdf(t)}><LuFileDown /> {busy === t.id ? "…" : "PDF"}</button>
          <button type="button" className="btn sm" onClick={() => edit(t)}><LuPencil /> Edit</button>
          {me?.role === "admin" && <button type="button" className="btn sm link" aria-label="Remove stamp" onClick={() => remove(t)}><LuTrash2 /></button>}</td></tr>
        {open === t.id && <tr className="bhc-open"><td colSpan={8}><ol className="bhc-ol">{t.items.map((x, i) => <li key={i} data-notr><b>{x.name}</b> · {x.passport}{x.visaNo ? ` · ${x.visaNo}` : ""}{x.employer ? ` · ${x.employer}` : ""}</li>)}</ol></td></tr>}
      </React.Fragment>)}</tbody></table></div> : <Empty>{q ? "No stamp matches." : "No stamp made yet."}</Empty>}
  </>;
}
