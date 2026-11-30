/* Maldives: EMPLOYMENT CONTRACT, written out fresh in the layout of the employer's form (Max Construction Maldives):
   straight border, even lines, every value from the passport entry and the work permit entry pass. Max Construction's
   pad (offices, CIN, e-mail) goes at the foot when it is their contract. The company signs with a pen signature, the
   worker with the signature from the passport copy. 1944 × 2779 px (A4-like, as the form). */
import { penSig } from "./contract.js";

export const MV_W = 1944, MV_H = 2779;
const ARIAL = 'Arial, "Liberation Sans", Helvetica, sans-serif';
// what the scanned form already says (kept as scanned while unchanged)
export const MV_FORM = {
  company: "MAX CONSTRUCTION MALDIVES PVT LTD",
  coAddress: "#403 4th Floor G. New Wave, Bodurasgefaanu Magu, Male'.", coContact: "Mr. P. Sowmyan / p.sowmyan@sascapital.com.mv", coCountry: "Maldives", coReg: "C14892022",
  address: "Gazipur, Burichong, Kharataia Gazipur – 3520, Cumila, Bangladesh", nationality: "Bangladeshi", dob: "13/09/2002", passport: "A19537237",
  emergency: "Mr. Abdul Latif, +8801714347086", contact: "+880 1891512818",
  payDay: "10th every month", workSite: "Development of Dhaalu Maadheli Resort Island, Maadheli Island, Dh, Maadheli, Maldives.",
  hours: "8 hours", status: "permanent", duration: "2 years", designation: "Director",
};
/** the work type that goes with a job title / occupation */
export function workTypeOf(job) {
  const j = String(job || "").toLowerCase(); if (!j.trim()) return "";
  const T = [[/deliver|driver|motorcycle|rider|courier|chauffeur/, "Delivery / Driving"], [/construct|mason|carpenter|plumb|electric|weld|steel|painter|scaffold|labou?r|tile|fabricat|shutter|bar bend/, "Construction"],
    [/cook|chef|waiter|waitress|restaurant|cafe|kitchen|barista|bakery|baker|food|steward|dishwash/, "Restaurant / Food service"], [/clean|housekeep|laundry|janitor|room attend/, "Cleaning / Housekeeping"],
    [/resort|hotel|reception|bell|guest/, "Hospitality"], [/fish|boat|seaman|deckhand|marine|diver/, "Fishing / Marine"], [/farm|agri|garden|landscap|plant/, "Agriculture / Gardening"],
    [/sales|shop|cashier|store|retail/, "Sales"], [/mechanic|technician|engineer|maintenance|a\/c|hvac/, "Technical / Maintenance"], [/security|guard|watchman/, "Security"], [/nurse|care|doctor|medical/, "Health care"], [/office|account|clerk|admin/, "Office"]];
  for (const [re, t] of T) if (re.test(j)) return t;
  return String(job).replace(/\b\w/g, c => c.toUpperCase());
}
const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`; };
const isMax = c => /max\s*construction/i.test(String(c || ""));

/** the contract's fields from a passport entry (worker) and its job (from the work permit entry pass) */
export function mvDefaults(v) {
  const J = v.job || {}, B = v.bmet || {}, M = J.mv || {}, mob = String(B.mobile || v.mobile || "").replace(/\D/g, "");
  const phone = mob ? `+880 ${mob.replace(/^880/, "").replace(/^0?/, "")}` : "";
  const max = isMax(J.company);
  const d = {
    company: String(J.company || "").toUpperCase(), coAddress: J.companyAddress || J.accommodation || (max ? MV_FORM.coAddress : ""), coContact: [J.companyEmail, J.companyMobile].filter(Boolean).join(" / ") || (max ? MV_FORM.coContact : ""),
    coCountry: "Maldives", coReg: J.companyReg || (max ? MV_FORM.coReg : ""),
    name: String(J.nameEn || v.name || "").toUpperCase(), address: String(B.address || "").replace(/\s+/g, " ").trim(), nationality: "Bangladeshi", dob: String(B.dob || "").replace(/-/g, "/"), passport: String(v.passport || "").toUpperCase(),
    emergency: B.father ? `Mr. ${B.father}${phone ? `, ${phone.replace(/\s/g, "")}` : ""}` : "", contact: phone,
    job: J.jobTitle || "", workType: workTypeOf(J.jobTitle), salary: J.salaryUsd ? `${J.salaryUsd}/-` : "", payDay: MV_FORM.payDay, workSite: J.workSite || "", commence: J.visaIssued || today(), jobDesc: J.jobTitle || "",
    hours: MV_FORM.hours, status: MV_FORM.status, duration: MV_FORM.duration, designation: MV_FORM.designation, date: J.visaIssued || today(), pad: max ? "1" : "", sigSalt: J.sigSalt || "",
  };
  return { ...d, ...M };
}

const TIMES = '"Times New Roman", Tinos, "Liberation Serif", Times, serif';
const L = 174, R = 1770, TOP = 190, BOT = 2405, FS = 40, LH = 54;
// a value with ordinals as superscripts ("10th", "4th Floor"), as the form writes them
const parts = t => String(t || "").split(/(\d+)(st|nd|rd|th)\b/).reduce((o, x, i, a) => { if (i % 3 === 0) { if (x) o.push([x, 0]); } else if (i % 3 === 1) o.push([x + "\u0000" + a[i + 1], 1]); return o; }, []);
function richW(g, t, size) { let w = 0; for (const [x, sup] of parts(t)) { if (sup) { const [n, o] = x.split("\u0000"); g.font = `${size}px ${TIMES}`; w += g.measureText(n).width; g.font = `${Math.round(size * 0.62)}px ${TIMES}`; w += g.measureText(o).width; } else { g.font = `${size}px ${TIMES}`; w += g.measureText(x).width; } } g.font = `${size}px ${TIMES}`; return w; }
function rich(g, t, x, y, size) { for (const [s0, sup] of parts(t)) { if (sup) { const [n, o] = s0.split("\u0000"); g.font = `${size}px ${TIMES}`; g.fillText(n, x, y); x += g.measureText(n).width; g.font = `${Math.round(size * 0.62)}px ${TIMES}`; g.fillText(o, x, y - size * 0.38); x += g.measureText(o).width; } else { g.font = `${size}px ${TIMES}`; g.fillText(s0, x, y); x += g.measureText(s0).width; } } g.font = `${size}px ${TIMES}`; }
function lines(g, text, w1, w2, size) { // the words on a first line of w1, then lines of w2
  const out = []; let cur = "", w = w1;
  for (const word of String(text || "").split(/\s+/).filter(Boolean)) { const t = cur ? `${cur} ${word}` : word; if (richW(g, t, size) > w && cur) { out.push(cur); cur = word; w = w2; } else cur = t; }
  if (cur) out.push(cur); return out;
}

/** the contract page as a canvas */
export function drawMvContract(d, { workerSig = null, companySig = null, signatures = true } = {}) {
  const c = document.createElement("canvas"); c.width = MV_W; c.height = MV_H; const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, MV_W, MV_H); g.fillStyle = "#111"; g.textBaseline = "alphabetic";
  g.strokeStyle = "#222"; g.lineWidth = 3; g.strokeRect(L, TOP, R - L, BOT - TOP); // the border, straight on all four sides
  g.font = `bold 46px ${TIMES}`; g.textAlign = "center"; g.fillText("EMPLOYMENT CONTRACT", MV_W / 2, 300); g.textAlign = "left";
  const SECS = [
    ["1.", "Details of Employer;", [["Name", "company"], ["Address", "coAddress"], ["Contact Details / Email address", "coContact"], ["Country of origin", "coCountry"], ["Registration Number/ID Card", "coReg"]]],
    ["2.", "Details of Employee;", [["Name", "name"], ["Permanent Address", "address"], ["Nationality", "nationality"], ["Date of Birth", "dob"], ["Passport Number", "passport"], ["Emergency Contact Details (name and contact)", "emergency"], ["Employee Contact no", "contact"]]],
    ["3.", "Details of Employment;", [["Job Title / Occupation", "job"], ["Work Type", "workType"], ["Basic Salary (USD)", "salary"], ["Date of Salary payment", "payDay"], ["Work site", "workSite"], ["Date of Commence", "commence"], ["Job Description", "jobDesc"], ["Working Hours", "hours"], ["Work Status (Permanent / Contract)", "status"], ["Contract Duration (if Contracted employee)", "duration"]]],
  ];
  // the lines first, to fit the page: the row height shrinks a little if a long address or work site needs more lines
  const layout = lh => { const out = []; let y = 400;
    for (const [no, head, rows] of SECS) { out.push({ t: "head", no, head, y }); y += lh;
      for (const [lab, k] of rows) { g.font = `${FS}px ${TIMES}`; const lw = g.measureText(`${lab}: `).width;
        const ls = lines(g, String(d[k] ?? "").trim(), R - 40 - (372 + lw), R - 40 - 372, FS); out.push({ t: "row", lab, ls, y, lw }); y += lh * Math.max(1, ls.length); }
      y += lh * 0.35; }
    out.push({ t: "sign", y }); return { out, y }; };
  let lh = LH, lay = layout(lh); while (lay.y > 1960 && lh > 44) { lh -= 2; lay = layout(lh); }
  for (const it of lay.out) {
    if (it.t === "head") { g.font = `${FS}px ${TIMES}`; g.fillText(it.no, 214, it.y); g.fillText(it.head, 272, it.y); }
    if (it.t === "row") { g.fillRect(320, it.y - 20, 11, 11); g.font = `${FS}px ${TIMES}`; g.fillText(`${it.lab}:`, 372, it.y);
      it.ls.forEach((t, i) => rich(g, t, i ? 372 : 372 + it.lw, it.y + i * lh, FS)); }
  }
  // 4. Details of Signatory
  let y = lay.y + lh * 0.2; g.font = `${FS}px ${TIMES}`; g.fillText("4.", 214, y); g.fillText("Details of Signatory;", 272, y);
  y += lh; const co = String(d.company || "").toUpperCase(); if (co) { let z = FS; g.font = `${z}px ${TIMES}`; while (z > 26 && g.measureText(co).width > R - 60 - 272) { z--; g.font = `${z}px ${TIMES}`; } g.fillText(co, 272, y); }
  y += lh; g.font = `${FS}px ${TIMES}`; g.fillText(`Designation: ${d.designation || ""}`, 272, y);
  // signatures: the company's above "Signature:", the worker's above "2nd Party"
  const sy = Math.max(y + 190, BOT - 160);
  g.font = `${FS}px ${TIMES}`; g.fillText("Signature:", 272, sy); g.fillText(`Date: ${d.date || ""}`, 272, sy + lh); g.fillText("Company Seal:", 272, sy + lh * 2);
  const p2 = 1240; g.fillText("2nd Party", p2, sy);
  if (signatures) {
    if (companySig) { const h = 115, w = Math.min(360, h * companySig.width / companySig.height); g.drawImage(companySig, 280, sy - 45 - h, w, h); }
    else if (d.company) penSig(g, d.company, 280, sy - 175, 340, 130, +d.sigSalt || 0);
    if (workerSig) { g.font = `${FS}px ${TIMES}`; const cx = p2 + g.measureText("2nd Party").width / 2, h = 110, w = Math.min(380, h * workerSig.width / workerSig.height); g.drawImage(workerSig, cx - w / 2, sy - 45 - h, w, h); }
  }
  // Max Construction's pad, below the border
  if (d.pad) { const A = 'Arial, "Liberation Sans", Helvetica, sans-serif', fy = BOT + 70; g.fillStyle = "#333";
    g.font = `bold 30px ${A}`; g.fillText("Regd. Office:", 210, fy); g.fillText("CIN: C14892022", 640, fy + 14); g.fillText("Admin. Office", 1100, fy + 14);
    g.font = `29px ${A}`;
    ["6th Floor, Unit 6-A, Faamudheyrige Building", "Magu, Male Orchid Magu, Male, Maldives, Te: (960) 9958847", "E-mail: projects@sascapital.com.mv"].forEach((t, i) => g.fillText(t, 210, fy + 42 + i * 38));
    ["G. New Wave 403, Bodurasgefaanu", "Maldives. 20106, Te: (960) 9958847", "E-mail: projects@sascapital.com.mv"].forEach((t, i) => g.fillText(t, 1100, fy + 56 + i * 38)); }
  return c;
}
