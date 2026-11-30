// Generate Employment Contract: the country's form filled with the worker's and company's details,
// Arabic words the office can correct, new barcodes, and (if ticked) the worker's signature cut from the
// passport copy and a company signature. Download as PDF, or keep it with the passport entry.
import React from "react";
import { LuDownload, LuSave, LuSignature, LuRefreshCw, LuUpload, LuX, LuTriangleAlert, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { store } from "../store.js";
import { act, toast, closeModal, readAsDataUrl } from "../actions.js";
import { Field } from "./shared.jsx";
import { drawContract, canvasPdf, inkFrom, nameAr, jobAr, companyAr, companyEn, addrAr, newBarcodes, contractFor, pdfPicture, penSig, penStyleOf, PEN_STYLES } from "../contract.js";
import { isImgCopy } from "./Passports.jsx";
import { isEurope, euDefaults, drawEuContract, euCurrency } from "../euContract.js";
import { kwDefaults, drawKwContract } from "../kwContract.js";
import { mvDefaults, drawMvContract, workTypeOf } from "../mvContract.js";

const saveBlob = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

/* drag on the passport copy to mark where the signature is */
function SigCrop({ src, crop, setCrop }) {
  const box = React.useRef(null), start = React.useRef(null);
  const at = e => { const r = box.current.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  const down = e => { e.preventDefault(); box.current.setPointerCapture(e.pointerId); start.current = at(e); };
  const move = e => { if (!start.current) return; const [x0, y0] = start.current, [x1, y1] = at(e); setCrop([Math.min(x0, x1), Math.min(y0, y1), Math.max(0.01, Math.abs(x1 - x0)), Math.max(0.01, Math.abs(y1 - y0))], false); };
  const up = () => { if (start.current) { start.current = null; setCrop(null, true); } };
  return <div className="sigcrop" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <img src={src} alt="Passport copy" draggable={false} />
    <span className="sigcrop-r" style={{ left: `${crop[0] * 100}%`, top: `${crop[1] * 100}%`, width: `${crop[2] * 100}%`, height: `${crop[3] * 100}%` }} />
  </div>;
}

export function ContractMaker(props) { return props.v.country === "Maldives" ? <MvContractMaker {...props} /> : props.v.country === "Kuwait" ? <KwContractMaker {...props} /> : isEurope(props.v.country) ? <EuContractMaker {...props} /> : <QatarContractMaker {...props} />; }

/* Maldives: EMPLOYMENT CONTRACT on the employer's form; the work permit entry pass (visa copy) fills the employer and the job */
function MvContractMaker({ v, sig: sig0 }) {
  const J = v.job || {};
  const [d, setD] = React.useState(() => mvDefaults(v));
  const set = x => setD(o => ({ ...o, ...x }));
  const [sig, setSig] = React.useState(sig0 !== false), [coSig, setCoSig] = React.useState(null), [url, setUrl] = React.useState(""), [busy, setBusy] = React.useState(false), page = React.useRef(null), [sigPrev, setSigPrev] = React.useState(null);
  const P = usePassportSig(v);
  React.useEffect(() => { let live = true; const t = setTimeout(async () => {
    try {
      try { await document.fonts.load(`40px "Times New Roman"`); } catch { /* the system's serif then */ }
      const workerSig = sig && P.copyImg ? await inkFrom(P.copyImg, P.crop) : null; if (live) setSigPrev(workerSig ? { url: workerSig.toDataURL("image/png"), ink: workerSig.inkShare } : null);
      const companySig = sig && coSig ? await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = coSig; }) : null;
      const c = drawMvContract(d, { signatures: sig, workerSig, companySig }); if (!live) return;
      page.current = [c]; setUrl(c.toDataURL("image/jpeg", 0.7));
    } catch (e) { if (live) toast(e.message || "Could not draw the contract."); }
  }, 350); return () => { live = false; clearTimeout(t); }; }, [JSON.stringify(d), sig, P.cropDone, coSig, P.copyImg]);
  const file = `Employment contract ${v.passport || v.name}.pdf`;
  const download = async () => { if (page.current) saveBlob(await canvasPdf(page.current), file); };
  const keep = async () => { if (!page.current) return; if (!v.id) return toast("Save the passport first, then save the contract with it.");
    setBusy(true); const blob = await canvasPdf(page.current); const data = await readAsDataUrl(blob);
    const { company, name, job, sigSalt, ...mv } = d;
    const r = await act("admin.passport", { op: "contract", id: v.id, file: { name: file, data }, job: { ...J, company, jobTitle: job, nameEn: name, sigSalt, mv } });
    setBusy(false); if (r) closeModal(); };
  const saved = (store.S.passports || []).find(p => p.id === v.id)?.contract;
  const F = (k, label, o = {}) => <Field label={label} hint={o.hint} full={o.full}><input type="text" value={d[k] || ""} placeholder={o.ph} onChange={e => { const val = o.up ? e.target.value.toUpperCase() : e.target.value;
    // the work type follows the job title until it is changed by hand
    set({ [k]: val, ...(k === "job" && (!d.workType || d.workType === workTypeOf(d.job)) ? { workType: workTypeOf(val) } : {}) }); }} /></Field>;
  // the work permit entry pass (the visa copy): the employer, the job, the salary and the work site
  const [reading, setReading] = React.useState(false);
  const readVisa = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (!/pdf/i.test(f.type)) return toast("Choose the work permit entry pass PDF.");
    setReading(true); const r = await act("visa.read", { data: await readAsDataUrl(f), country: "Maldives" }); setReading(false); const x = r?.visa; if (!x) return;
    set({ ...(x.company ? { company: x.company.toUpperCase() } : {}), ...(x.companyReg ? { coReg: x.companyReg } : {}), ...(x.jobTitle ? { job: x.jobTitle, jobDesc: x.jobTitle, workType: workTypeOf(x.jobTitle) } : {}), ...(x.accommodation ? { coAddress: x.accommodation } : {}), ...(x.salaryUsd ? { salary: `${x.salaryUsd}/-` } : {}),
      ...(x.workSite ? { workSite: x.workSite } : {}), ...(x.issued ? { commence: x.issued, date: x.issued } : {}), ...(x.dob ? { dob: x.dob } : {}), ...(!d.name && x.name ? { name: x.name } : {}), ...(!d.passport && x.passport ? { passport: x.passport } : {}) });
    if (x.passport && v.passport && x.passport !== String(v.passport).replace(/\s+/g, "").toUpperCase()) toast(`Careful: this work permit is for passport ${x.passport}.`);
    else toast("From the work permit: employer, address, job, salary, work site and the issue date. Check them before saving."); };
  return <div className="ctm">
    <div className="ctm-head"><h3><LuSignature /> Employment contract · Maldives</h3><span className="muted small" data-notr>{`${v.name} · ${v.passport || ""}`}</span></div>
    <div className="ctm-grid">
      <div className="ctm-form">
        <div className="ctm-scan"><label className="btn"><LuUpload /> {reading ? "Reading…" : "Work permit entry pass (PDF)"}<input type="file" accept="application/pdf,.pdf" hidden disabled={reading} onChange={readVisa} /></label>
          <span className="muted small">The employer, job, salary and work site are read from it. A visa copy uploaded with the passport is read already.</span></div>
        <div className="ctm-sec"><b>Employer</b></div>
        <div className="fgrid">
          {F("company", "Company name", { up: true, full: true })}{F("coAddress", "Address", { full: true })}{F("coContact", "Contact details / e-mail", { full: true })}
          {F("coCountry", "Country of origin")}{F("coReg", "Registration number / ID card")}
          <label className="chk full"><input type="checkbox" checked={!!d.pad} onChange={e => set({ pad: e.target.checked ? "1" : "" })} /> Max Construction's pad at the foot of the page</label>
        </div>
        <div className="ctm-sec"><b>Employee</b></div>
        <div className="fgrid">
          {F("name", "Name", { up: true })}{F("passport", "Passport number", { up: true })}{F("address", "Permanent address", { full: true })}
          {F("nationality", "Nationality")}{F("dob", "Date of birth", { ph: "DD/MM/YYYY" })}{F("emergency", "Emergency contact (name and contact)", { full: true })}{F("contact", "Employee contact no")}
        </div>
        <div className="ctm-sec"><b>Employment</b></div>
        <div className="fgrid">
          {F("job", "Job title / occupation")}{F("workType", "Work type")}{F("salary", "Basic salary (USD)", { ph: "400/-" })}{F("payDay", "Date of salary payment")}
          {F("workSite", "Work site", { full: true })}{F("commence", "Date of commence", { ph: "DD/MM/YYYY" })}{F("jobDesc", "Job description")}
          {F("hours", "Working hours")}{F("status", "Work status")}{F("duration", "Contract duration")}{F("designation", "Signatory's designation")}{F("date", "Date (at the signature)", { ph: "DD/MM/YYYY" })}
        </div>
        <label className="chk mt12"><input type="checkbox" checked={sig} onChange={e => setSig(e.target.checked)} /> Worker and company signatures</label>
        {sig && <SigPanel P={P} sigPrev={sigPrev} coSig={coSig} setCoSig={setCoSig} company={d.company} pick={d.sigSalt} onPick={n => set({ sigSalt: n })} />}
      </div>
      <div className="ctm-prev">{url ? <img src={url} alt="Employment contract" /> : <div className="muted center">Drawing…</div>}</div>
    </div>
    <div className="row between mt14">
      <span className="muted small">{saved ? `Saved with the passport on ${new Date(saved.at).toLocaleDateString("en-GB")}` : ""}</span>
      <div className="row6"><button type="button" className="btn" disabled={!url} onClick={download}><LuDownload /> Download PDF</button>
        <button type="button" className="btn pri" disabled={!url || busy} onClick={keep} title={v.id ? "Keep this with the passport entry" : "Save the passport first"}><LuSave /> Save with passport</button></div>
    </div>
  </div>;
}

/* Kuwait: Employment Agreement (Contract) */
function KwContractMaker({ v, sig: sig0 }) {
  const J = v.job || {};
  const [d, setD] = React.useState(() => { const x = kwDefaults(v); return { ...x, companyAr: x.companyAr || companyAr(x.company) }; });
  const set = x => setD(o => ({ ...o, ...x }));
  const [sig, setSig] = React.useState(sig0 !== false), [coSig, setCoSig] = React.useState(null), [url, setUrl] = React.useState(""), [busy, setBusy] = React.useState(false), pages = React.useRef(null), [sigPrev, setSigPrev] = React.useState(null);
  const P = usePassportSig(v), imgs = React.useRef(null);
  React.useEffect(() => { let live = true; const t = setTimeout(async () => {
    try {
      if (!imgs.current) { const ld = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); imgs.current = { flag: await ld("/contracts/kw_flag.png"), stamp: await ld("/contracts/kw_stamp.png") }; }
      const workerSig = sig && P.copyImg ? await inkFrom(P.copyImg, P.crop) : null; if (live) setSigPrev(workerSig ? { url: workerSig.toDataURL("image/png"), ink: workerSig.inkShare } : null);
      const companySig = sig && coSig ? await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = coSig; }) : null;
      const cs = await drawKwContract(d, { signatures: sig, workerSig, companySig, ...imgs.current }); if (!live) return;
      pages.current = cs; setUrl(cs[0].toDataURL("image/jpeg", 0.7));
    } catch (e) { if (live) toast(e.message || "Could not draw the contract."); }
  }, 350); return () => { live = false; clearTimeout(t); }; }, [JSON.stringify(d), sig, P.cropDone, coSig, P.copyImg]);
  const file = `Employment contract ${v.passport || v.name}.pdf`;
  const download = async () => { if (pages.current) saveBlob(await canvasPdf(pages.current), file); };
  const keep = async () => { if (!pages.current) return; if (!v.id) return toast("Save the passport first, then save the contract with it.");
    setBusy(true); const blob = await canvasPdf(pages.current); const data = await readAsDataUrl(blob);
    const r = await act("admin.passport", { op: "contract", id: v.id, file: { name: file, data }, job: { ...J, company: d.company, companyAr: d.companyAr, jobTitle: d.job, nameEn: d.name, sigSalt: d.sigSalt, kw: { salary: d.salary, hours: d.hours, years: d.years } } });
    setBusy(false); if (r) closeModal(); };
  const saved = (store.S.passports || []).find(p => p.id === v.id)?.contract;
  const F = (k, label, o = {}) => <Field label={label} hint={o.hint}><input type={o.type || "text"} dir={o.dir} value={d[k] || ""} placeholder={o.ph} onChange={e => set(o.on ? o.on(e.target.value) : { [k]: e.target.value })} /></Field>;
  // the passport and visa scan (one PDF): signature from the passport page, the job and the company from the e-visa
  const [reading, setReading] = React.useState(false);
  const readDocs = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (!/pdf/i.test(f.type)) return toast("Choose the passport and visa PDF.");
    setReading(true); const r = await act("kw.readDocs", { data: await readAsDataUrl(f) }); setReading(false); if (!r) return;
    const co = r.companyAr ? companyEn(r.companyAr) : "";
    set({ ...(r.job ? { job: r.job } : {}), ...(r.companyAr ? { companyAr: r.companyAr, company: co || d.company } : {}), ...(!d.passport && r.passport ? { passport: r.passport } : {}), ...(!d.name && r.name ? { name: r.name } : {}) });
    if (r.passportPage) P.usePage(r.passportPage, r.sigBox);
    const got = [r.passportPage && "signature", r.job && "job", r.companyAr && "company"].filter(Boolean);
    toast(got.length ? `From the scan: ${got.join(", ")}. Check them before saving.` : "Nothing could be read from this scan. Fill the fields by hand.");
    if (r.passport && v.passport && r.passport !== String(v.passport).replace(/\s+/g, "").toUpperCase()) toast(`Careful: the scanned passport is ${r.passport}.`); };
  return <div className="ctm">
    <div className="ctm-head"><h3><LuSignature /> Employment contract · Kuwait</h3><span className="muted small" data-notr>{`${v.name} · ${v.passport || ""}`}</span></div>
    <div className="ctm-grid">
      <div className="ctm-form">
        <div className="ctm-scan"><label className="btn"><LuUpload /> {reading ? "Reading the scan…" : "Passport & visa scan (PDF)"}<input type="file" accept="application/pdf,.pdf" hidden disabled={reading} onChange={readDocs} /></label>
          <span className="muted small">The worker's signature comes from the passport page, the job and the company from the e-visa.</span></div>
        <div className="fgrid">
          {F("company", "Company name (English)", { on: x => ({ company: x, companyAr: companyAr(x) }) })}
          {F("companyAr", "Company name (Arabic)", { dir: "rtl", hint: "Made from the English name; correct it if needed" })}
          {F("name", "Worker's name")}{F("passport", "Passport No", { on: x => ({ passport: x.toUpperCase() }) })}
          {F("job", "Job (profession)", { ph: "Waiter" })}{F("salary", "Monthly salary (KWD)")}{F("hours", "Hours per day")}{F("years", "Agreement period (years)")}
        </div>
        <label className="chk mt12"><input type="checkbox" checked={sig} onChange={e => setSig(e.target.checked)} /> Worker and company signatures</label>
        {sig && <SigPanel P={P} sigPrev={sigPrev} coSig={coSig} setCoSig={setCoSig} company={d.company} pick={d.sigSalt} onPick={n => set({ sigSalt: n })} />}
      </div>
      <div className="ctm-prev">{url ? <img src={url} alt="Employment contract" /> : <div className="muted center">Drawing…</div>}</div>
    </div>
    <div className="row between mt14">
      <span className="muted small">{saved ? `Saved with the passport on ${new Date(saved.at).toLocaleDateString("en-GB")}` : ""}</span>
      <div className="row6"><button type="button" className="btn" disabled={!url} onClick={download}><LuDownload /> Download PDF</button>
        <button type="button" className="btn pri" disabled={!url || busy} onClick={keep} title={v.id ? "Keep this with the passport entry" : "Save the passport first"}><LuSave /> Save with passport</button></div>
    </div>
  </div>;
}

/* the worker's signature from the passport copy (shared by the forms): the picture inside a PDF copy, the crop box and its preview */
function usePassportSig(v) {
  const copy = v.ppCopy?.data ? v.ppCopy : v.ppCopyRef || null;
  const [copyImg, setCopyImg] = React.useState(isImgCopy(copy) ? copy.data : ""), [pdfNote, setPdfNote] = React.useState("");
  React.useEffect(() => { if (!copy || isImgCopy(copy)) return; let live = true;
    pdfPicture(copy.data).then(u => { if (!live) return; if (u) setCopyImg(u); else setPdfNote("This PDF has no scanned picture inside, so the signature cannot be taken from it. Upload the passport copy as a photo (JPG/PNG)."); })
      .catch(() => live && setPdfNote("The passport copy PDF could not be read. Upload it as a photo (JPG/PNG).")); return () => { live = false; }; }, []);
  const [crop, setCropS] = React.useState([0.05, 0.62, 0.42, 0.14]), [cropDone, setCropDone] = React.useState(0);
  const setCrop = (c, done) => { if (c) setCropS(c); if (done) setCropDone(n => n + 1); };
  // another picture (the passport page found in an uploaded scan) with the signature's place already marked
  const usePage = (url, box) => { setCopyImg(url); setPdfNote(""); if (box) setCropS(box); setCropDone(n => n + 1); };
  return { copy, copyImg, pdfNote, crop, cropDone, setCrop, usePage };
}

/* the company's pen signature: 20 hands, one after another (◀ ▶), or picked from all of them */
function PenSigPick({ company, value, onPick }) {
  const cur = penStyleOf(company, value), [all, setAll] = React.useState(false);
  const go = n => onPick(String(((cur - 1 + n + PEN_STYLES) % PEN_STYLES) + 1));
  return <div className="pensig">
    <div className="row6"><button type="button" className="btn sm icon" aria-label="Previous signature" onClick={() => go(-1)}><LuChevronLeft /></button>
      <span className="pensig-n">{`Signature ${cur} of ${PEN_STYLES}`}</span>
      <button type="button" className="btn sm icon" aria-label="Next signature" onClick={() => go(1)}><LuChevronRight /></button>
      <button type="button" className="btn sm link" onClick={() => setAll(!all)} aria-expanded={all}>{all ? "Close" : "See all 20"}</button></div>
    {all && <div className="pensig-grid">{Array.from({ length: PEN_STYLES }, (_, i) => <PenThumb key={i} company={company} n={i + 1} on={cur === i + 1} onClick={() => { onPick(String(i + 1)); setAll(false); }} />)}</div>}
  </div>;
}
function PenThumb({ company, n, on, onClick }) {
  const ref = React.useRef(null);
  React.useEffect(() => { const c = ref.current; if (!c) return; const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); penSig(g, company || "Company", 10, 6, 300, 100, n); }, [company, n]);
  return <button type="button" className={`pensig-t${on ? " on" : ""}`} onClick={onClick} aria-label={`Signature ${n}`} aria-pressed={on}><canvas ref={ref} width="320" height="112" /><span>{n}</span></button>;
}
function SigPanel({ P, sigPrev, coSig, setCoSig, onPick, pick, company }) {
  const pickCo = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (!/^image\//.test(f.type)) return toast("Choose a picture (PNG or JPG) of the signature.");
    const raw = await readAsDataUrl(f); const ink = await inkFrom(raw, [0, 0, 1, 1]); setCoSig(ink.toDataURL("image/png")); };
  return <div className="ctm-sig">
    <b>Worker's signature</b>
    {P.copyImg ? <><p className={P.cropDone ? "muted small" : "small ctm-warn"}>{P.cropDone ? "Drag again to change it." : "Drag on the passport copy around the worker's signature (the red box shows what is taken)."}</p>
        <SigCrop src={P.copyImg} crop={P.crop} setCrop={P.setCrop} />
        <div className="ctm-sigprev"><span className="muted small">On the contract:</span>{sigPrev?.url && <img src={sigPrev.url} alt="Worker's signature" />}
          {sigPrev && sigPrev.ink < 0.004 && <span className="ctm-warn small"><LuTriangleAlert /> No signature found in the box — drag around the signature.</span>}</div></>
      : <p className="muted small">{P.pdfNote || (P.copy ? "Reading the passport copy…" : "No passport copy in this entry, so the worker's signature space stays empty. Add the passport copy in the passport entry.")}</p>}
    <b className="mt12">Company signature</b>
    <p className="muted small">{coSig ? "Your signature picture is used." : `A pen signature is drawn for ${company || "the company"}. Or upload a picture of the real one:`}</p>
    {!coSig && <PenSigPick company={company} value={pick} onPick={onPick} />}<div className="row6"><label className="btn sm"><LuUpload /> Signature picture<input type="file" accept="image/*" hidden onChange={pickCo} /></label>{coSig && <button type="button" className="btn sm" onClick={() => setCoSig(null)}><LuX /> Pen signature</button>}</div>
  </div>;
}

/* Europe: Employment Offer Letter and Individual Employment Contract */
function EuContractMaker({ v, sig: sig0 }) {
  const J = v.job || {};
  const others = (store.S.passports || []).filter(p => p.job?.eu?.company && p.id !== v.id).map(p => p.job.eu);
  const [d, setD] = React.useState(() => ({ ...euDefaults(v, v.country), ...(J.eu || {}), name: J.eu?.name || (J.nameEn || v.name || "").toUpperCase(), passport: v.passport || J.eu?.passport || "", currency: J.eu?.currency || euCurrency(v.country) }));
  const set = x => setD(o => ({ ...o, ...x }));
  const [sig, setSig] = React.useState(sig0 !== false), [coSig, setCoSig] = React.useState(null), [urls, setUrls] = React.useState([]), [busy, setBusy] = React.useState(false), pages = React.useRef(null), [sigPrev, setSigPrev] = React.useState(null);
  const P = usePassportSig(v);
  React.useEffect(() => { let live = true; const t = setTimeout(async () => {
    try {
      const workerSig = sig && P.copyImg ? await inkFrom(P.copyImg, P.crop) : null; if (live) setSigPrev(workerSig ? { url: workerSig.toDataURL("image/png"), ink: workerSig.inkShare } : null);
      const companySig = sig && coSig ? await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = coSig; }) : null;
      const cs = await drawEuContract(v.country, d, { signatures: sig, workerSig, companySig }); if (!live) return;
      pages.current = cs; setUrls(cs.map(c => c.toDataURL("image/jpeg", 0.6)));
    } catch (e) { if (live) toast(e.message || "Could not draw the contract."); }
  }, 400); return () => { live = false; clearTimeout(t); }; }, [JSON.stringify(d), sig, P.cropDone, coSig, P.copyImg]);
  // a company used before: its details come back
  const pickCompany = name => { const o = others.find(x => x.company === name); if (!o) return set({ company: name });
    set(Object.fromEntries(["company", "companyAddress", "taxCode", "vat", "social", "rep", "repRole", "offerAddress", "email", "mobile", "authOffice", "protocol", "protocolDate", "job", "department", "workArea", "cba", "sector", "workplace", "offerWorkplace", "hours", "schedule", "salary", "currency", "extras", "frequency", "method", "empType", "duration", "accommodation", "transport", "start", "term", "from", "until"].map(k => [k, o[k] || ""]))); };
  const file = `Offer letter and employment contract ${v.passport || v.name}.pdf`;
  const download = async () => { if (!pages.current) return; saveBlob(await canvasPdf(pages.current), file); };
  const keep = async () => { if (!pages.current) return; if (!v.id) return toast("Save the passport first, then save the contract with it.");
    setBusy(true); const blob = await canvasPdf(pages.current); const data = await readAsDataUrl(blob);
    const r = await act("admin.passport", { op: "contract", id: v.id, file: { name: file, data }, job: { ...J, jobTitle: d.job, company: d.company, companyAddress: d.companyAddress, companyEmail: d.email, companyMobile: d.mobile, sigSalt: d.sigSalt, eu: d } }); setBusy(false); if (r) closeModal(); };
  const saved = (store.S.passports || []).find(p => p.id === v.id)?.contract;
  const F = (k, label, o = {}) => <Field label={label} hint={o.hint}><input type={o.type || "text"} value={d[k] || ""} placeholder={o.ph} onChange={e => k === "company" ? pickCompany(e.target.value) : set({ [k]: o.up ? e.target.value.toUpperCase() : e.target.value })} list={o.list} /></Field>;
  return <div className="ctm">
    <div className="ctm-head"><h3><LuSignature /> {`Offer letter & employment contract · ${v.country}`}</h3><span className="muted small" data-notr>{`${v.name} · ${v.passport || ""}`}</span></div>
    <div className="ctm-grid">
      <div className="ctm-form">
        <b className="ctm-sec">Company (employer)</b>
        <div className="fgrid">
          {F("company", "Company name", { list: "eu-companies", up: false })}
          {F("companyAddress", "Registered / business address")}
          {F("taxCode", "Tax code")}{F("vat", "VAT No.")}
          {F("social", v.country === "Italy" ? "INPS registration number" : "Social security registration number")}
          {F("rep", "Represented by", { ph: "Mr. …" })}{F("repRole", "As its", { ph: "proprietor" })}
          {F("offerAddress", "Address on the offer letter", { hint: "Empty: the registered address" })}
          {F("email", "E-mail")}{F("mobile", "Mobile")}
        </div>
        <b className="ctm-sec">Worker</b>
        <div className="fgrid">
          {F("name", "Name", { up: true })}{F("passport", "Passport", { up: true })}
          <Field label="Male/Female"><div className="seg2">{["Male", "Female"].map(x => <button key={x} type="button" className={d.gender === x ? "on" : ""} onClick={() => set({ gender: x })}>{x}</button>)}</div></Field>
          {F("dob", "Date of birth", { hint: "From Pre EC (dd-mm-yyyy)" })}{F("nationality", "Nationality")}
        </div>
        <b className="ctm-sec">Work authorisation</b>
        <div className="fgrid">
          {F("protocol", v.country === "Italy" ? "Nulla Osta Protocol No. (Company Registration No.)" : "Work authorisation No. (Company Registration No.)", { up: true })}
          {F("protocolDate", "Issued on", { type: "date" })}{F("authOffice", v.country === "Italy" ? "Sportello Unico for" : "Issued by (office)")}
        </div>
        <b className="ctm-sec">Job, place and dates</b>
        <div className="fgrid">
          {F("job", "Job title / position")}{F("department", "Department")}{F("workArea", "Department / work area (contract)")}{F("sector", "Sector")}
          {F("cba", v.country === "Italy" ? "CCNL" : "Collective agreement")}
          {F("workplace", "Place of work (contract)")}{F("offerWorkplace", "Work location (offer letter)", { hint: "Empty: the place of work" })}
          {F("offerDate", "Offer letter date", { type: "date" })}{F("start", "Commencement", { type: "date" })}
          <Field label="Duration"><div className="seg2">{[["fixed", "Fixed-term"], ["permanent", "Permanent"]].map(([k, l]) => <button key={k} type="button" className={d.term === k ? "on" : ""} onClick={() => set({ term: k })}>{l}</button>)}</div></Field>
          {d.term !== "permanent" && <>{F("from", "From", { type: "date" })}{F("until", "Until", { type: "date" })}</>}
          {F("contractDate", "Date under the employer's signature", { type: "date" })}
        </div>
        <b className="ctm-sec">Pay and conditions</b>
        <div className="fgrid">
          {F("salary", "Monthly gross salary")}{F("currency", "Currency")}{F("hours", "Hours per week")}{F("schedule", "Arranged as")}
          {F("extras", "Allowances / bonuses")}{F("frequency", "Payment frequency")}{F("method", "Payment method")}{F("empType", "Employment type")}
          {F("duration", "Contract duration (offer letter)")}{F("accommodation", "Accommodation")}{F("transport", "Transportation")}
        </div>
        <datalist id="eu-companies">{[...new Set(others.map(o => o.company))].map(c => <option key={c} value={c} />)}</datalist>
        <label className="chk mt12"><input type="checkbox" checked={sig} onChange={e => setSig(e.target.checked)} /> Worker and company signatures</label>
        {sig && <SigPanel P={P} sigPrev={sigPrev} coSig={coSig} setCoSig={setCoSig} company={d.company} pick={d.sigSalt} onPick={n => set({ sigSalt: n })} />}
      </div>
      <div className="ctm-prev ctm-pages">{urls.length ? urls.map((u, i) => <img key={i} src={u} alt={`Page ${i + 1}`} />) : <div className="muted center">Drawing…</div>}</div>
    </div>
    <div className="row between mt14">
      <span className="muted small">{saved ? `Saved with the passport on ${new Date(saved.at).toLocaleDateString("en-GB")}` : ""}</span>
      <div className="row6"><button type="button" className="btn" disabled={!urls.length} onClick={download}><LuDownload /> Download PDF</button>
        <button type="button" className="btn pri" disabled={!urls.length || busy} onClick={keep} title={v.id ? "Keep this with the passport entry" : "Save the passport first"}><LuSave /> Save with passport</button></div>
    </div>
  </div>;
}

function QatarContractMaker({ v, sig: sig0 }) {
  const J = v.job || {}, T = contractFor(v.country);
  const [d, setD] = React.useState(() => ({ ...newBarcodes(), ...J, name: J.nameEn || v.name || "", nameAr: J.nameArVisa || J.nameAr || nameAr(J.nameEn || v.name), sigSalt: String(J.sigSalt || ""), jobAr: J.jobArVisa || J.jobAr || jobAr(J.jobTitle), companyAr: J.companyArVisa || J.companyAr || companyAr(J.company),
    visaNo: J.visaNo || "", address: v.bmet?.address || "", addressAr: addrAr(v.bmet?.address || ""), jobTitle: J.jobTitle || "", company: J.company || "", ...(J.attNo ? { attNo: J.attNo } : {}), ...(J.contractNo ? { contractNo: J.contractNo } : {}) }));
  // the Arabic exactly as on the visa: kept from the visa upload, or read again from the visa copy kept with the passport
  const [fromVisa, setFromVisa] = React.useState({ company: !!J.companyArVisa, job: !!J.jobArVisa, name: !!J.nameArVisa });
  React.useEffect(() => { if (!v.id || !v.visaCopy || (J.companyArVisa && J.nameArVisa)) return; let live = true;
    act("visa.read", { id: v.id }, { quiet: true }).then(r => { const x = r?.visa; if (!live || !x) return;
      setD(o => ({ ...o, ...(x.companyAr ? { companyAr: x.companyAr } : {}), ...(x.jobAr ? { jobAr: x.jobAr } : {}), ...(x.nameAr ? { nameAr: x.nameAr } : {}), ...(x.visaNo && !o.visaNo ? { visaNo: x.visaNo } : {}) }));
      setFromVisa({ company: !!x.companyAr, job: !!x.jobAr, name: !!x.nameAr }); }); return () => { live = false; }; }, []);
  const [sig, setSig] = React.useState(!!sig0), [crop, setCropS] = React.useState([0.05, 0.62, 0.42, 0.14]), [cropDone, setCropDone] = React.useState(0);
  const [coSig, setCoSig] = React.useState(null), [url, setUrl] = React.useState(""), [busy, setBusy] = React.useState(false), canvas = React.useRef(null);
  const copy = v.ppCopy?.data ? v.ppCopy : v.ppCopyRef || null;
  // a PDF passport copy: the scanned picture inside it is used
  const [copyImg, setCopyImg] = React.useState(isImgCopy(copy) ? copy.data : ""), [pdfNote, setPdfNote] = React.useState("");
  React.useEffect(() => { if (!copy || isImgCopy(copy)) return; let live = true;
    pdfPicture(copy.data).then(u => { if (!live) return; if (u) setCopyImg(u); else setPdfNote("This PDF has no scanned picture inside, so the signature cannot be taken from it. Upload the passport copy as a photo (JPG/PNG)."); })
      .catch(() => live && setPdfNote("The passport copy PDF could not be read. Upload it as a photo (JPG/PNG).")); return () => { live = false; }; }, []);
  const [sigPrev, setSigPrev] = React.useState(null);
  const set = x => setD(o => ({ ...o, ...x }));
  const setCrop = (c, done) => { if (c) setCropS(c); if (done) setCropDone(n => n + 1); };
  // the preview is drawn again shortly after any change
  React.useEffect(() => { let live = true; const t = setTimeout(async () => {
    try {
      const workerSig = sig && copyImg ? await inkFrom(copyImg, crop) : null; if (live) setSigPrev(workerSig ? { url: workerSig.toDataURL("image/png"), ink: workerSig.inkShare } : null);
      const companySig = sig && coSig ? await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = coSig; }) : null;
      const c = await drawContract(v.country, { ...d, signatures: sig, workerSig, companySig }); if (!live) return;
      canvas.current = c; setUrl(c.toDataURL("image/jpeg", 0.7));
    } catch (e) { if (live) toast(e.message || "Could not draw the contract."); }
  }, 350); return () => { live = false; clearTimeout(t); }; }, [JSON.stringify(d), sig, cropDone, coSig, copyImg]);
  const file = `Employment contract ${v.passport || v.name}.pdf`;
  const download = async () => { if (!canvas.current) return; saveBlob(await canvasPdf(canvas.current), file); };
  const keep = async () => { if (!canvas.current) return; if (!v.id) return toast("Save the passport first, then save the contract with it.");
    setBusy(true); const blob = await canvasPdf(canvas.current); const data = await readAsDataUrl(blob);
    const r = await act("admin.passport", { op: "contract", id: v.id, file: { name: file, data }, job: { ...J, ...d, ...(fromVisa.company ? { companyArVisa: d.companyAr } : {}), ...(fromVisa.job ? { jobArVisa: d.jobAr } : {}), ...(fromVisa.name ? { nameArVisa: d.nameAr } : {}) } }); setBusy(false); if (r) closeModal(); };
  const pickCo = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (!/^image\//.test(f.type)) return toast("Choose a picture (PNG or JPG) of the signature.");
    // white paper around the signature becomes see-through
    const raw = await readAsDataUrl(f); const ink = await inkFrom(raw, [0, 0, 1, 1]); setCoSig(ink.toDataURL("image/png")); };
  const saved = (store.S.passports || []).find(p => p.id === v.id)?.contract;
  if (!T) return <div><h3>Employment contract</h3><p className="muted">There is no contract form for {v.country || "this country"} yet.</p></div>;
  return <div className="ctm">
    <div className="ctm-head"><h3><LuSignature /> {`Employment contract · ${v.country}`}</h3><span className="muted small" data-notr>{`${v.name} · ${v.passport || ""}`}</span></div>
    <div className="ctm-grid">
      <div className="ctm-form">
        <p className="muted small">Check the Arabic words — they are written from the English and can be corrected here.</p>
        {/* Qatar MOI: visa number, the Arabic name and the company, copied from the MOI visa page or the printed visa */}
        <div className="fgrid">
          <Field label="Name (English)"><input type="text" value={d.name} onChange={e => set({ name: e.target.value })} /></Field>
          <Field label="Name (Arabic)"><input type="text" dir="rtl" value={d.nameAr} onChange={e => set({ nameAr: e.target.value })} /></Field>
          <Field label="Job title (English)"><input type="text" value={d.jobTitle} onChange={e => set({ jobTitle: e.target.value, ...(!fromVisa.job && jobAr(e.target.value) ? { jobAr: jobAr(e.target.value) } : {}) })} /></Field>
          <Field label="Job title (Arabic)"><input type="text" dir="rtl" value={d.jobAr} onChange={e => set({ jobAr: e.target.value })} /></Field>
          <Field label="Company (English)"><input type="text" value={d.company} onChange={e => set({ company: e.target.value, ...(fromVisa.company ? {} : { companyAr: companyAr(e.target.value) }) })} /></Field>
          <Field label="Company (Arabic)" hint={fromVisa.company ? "As on the visa" : undefined}><input type="text" dir="rtl" value={d.companyAr} onChange={e => set({ companyAr: e.target.value })} placeholder="اسم الشركة" /></Field>
          <Field label="Visa / ID number"><input type="text" value={d.visaNo} onChange={e => set({ visaNo: e.target.value.replace(/\s+/g, "") })} /></Field>
          <Field label="Worker's address" hint="From RAIMS Pre EC Check (the passport entry)"><input type="text" value={d.address} onChange={e => set({ address: e.target.value, addressAr: addrAr(e.target.value) })} /></Field>
          <Field label="Worker's address (Arabic)"><input type="text" dir="rtl" value={d.addressAr} onChange={e => set({ addressAr: e.target.value })} /></Field>
          <Field label="Barcode (left) — attestation no."><div className="row6"><input type="text" inputMode="numeric" value={d.attNo} onChange={e => set({ attNo: e.target.value.replace(/\D/g, "").slice(0, 20) })} /></div></Field>
          <Field label="Barcode (right) — contract no."><div className="row6"><input type="text" inputMode="numeric" value={d.contractNo} onChange={e => set({ contractNo: e.target.value.replace(/\D/g, "").slice(0, 20) })} />
            <button type="button" className="btn sm" title="New numbers" onClick={() => set(newBarcodes())}><LuRefreshCw /></button></div></Field>
        </div>
        <label className="chk mt12"><input type="checkbox" checked={sig} onChange={e => setSig(e.target.checked)} /> Worker and company signatures</label>
        {sig && <div className="ctm-sig">
          <b>Worker's signature</b>
          {copyImg ? <><p className={cropDone ? "muted small" : "small ctm-warn"}>{cropDone ? "Drag again to change it." : "Drag on the passport copy around the worker's signature (the red box shows what is taken)."}</p>
              <SigCrop src={copyImg} crop={crop} setCrop={setCrop} />
              <div className="ctm-sigprev"><span className="muted small">On the contract:</span>{sigPrev?.url && <img src={sigPrev.url} alt="Worker's signature" />}
                {sigPrev && sigPrev.ink < 0.004 && <span className="ctm-warn small"><LuTriangleAlert /> No signature found in the box — drag around the signature.</span>}</div></>
            : <p className="muted small">{pdfNote || (copy ? "Reading the passport copy…" : "No passport copy in this entry, so the worker's signature space stays empty. Add the passport copy in the passport entry.")}</p>}
          <b className="mt12">Company signature</b>
          <p className="muted small">{coSig ? "Your signature picture is used." : "A pen signature is drawn for the company. Or upload a picture of the real one:"}</p>
          {!coSig && <PenSigPick company={d.company || d.companyAr} value={d.sigSalt} onPick={n => set({ sigSalt: n })} />}<div className="row6"><label className="btn sm"><LuUpload /> Signature picture<input type="file" accept="image/*" hidden onChange={pickCo} /></label>{coSig && <button type="button" className="btn sm" onClick={() => setCoSig(null)}><LuX /> Remove</button>}</div>
          <p className="muted small">Under it: {[d.company, d.companyReg && `Reg. ${d.companyReg}`, d.companyMobile].filter(Boolean).join(" · ") || "add the company details in the passport entry"}</p>
        </div>}
      </div>
      <div className="ctm-prev">{url ? <img src={url} alt="Employment contract preview" /> : <div className="muted center">Drawing the contract…</div>}</div>
    </div>
    <div className="row between mt14">
      <span className="muted small">{saved ? `Saved with the passport on ${new Date(saved.at).toLocaleDateString("en-GB")}` : ""}</span>
      <div className="row6"><button type="button" className="btn" disabled={!url} onClick={download}><LuDownload /> Download PDF</button>
        <button type="button" className="btn pri" disabled={!url || busy} onClick={keep} title={v.id ? "Keep this contract with the passport entry" : "Save the passport first"}><LuSave /> Save with passport</button></div>
    </div>
  </div>;
}
