/* Maldives: EMPLOYMENT CONTRACT on the employer's scanned form (Max Construction Maldives' pad). The blanks are filled,
   and every value that belongs to one worker or employer (address, date of birth, passport, contacts, work site…) is
   covered and written again when it differs from the form. The company signs with a pen signature, the worker with the
   signature from the passport copy. 1944 × 2779 px, the scan's own size. */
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
// [field, value x, baseline y, second line (x, baseline) or null]
const ROWS = {
  company: [488, 445], coAddress: [523, 503], coContact: [893, 555], coCountry: [671, 608], coReg: [864, 665],
  name: [488, 766], address: [700, 828, [373, 875]], nationality: [581, 933], dob: [584, 984], passport: [658, 1039], emergency: [1135, 1098], contact: [733, 1145],
  job: [742, 1302], workType: [572, 1352], salary: [702, 1406], payDay: [766, 1461], workSite: [545, 1520, [370, 1563]], commence: [695, 1616], jobDesc: [646, 1668],
  hours: [633, 1722], status: [950, 1779], duration: [1073, 1832], designation: [486, 2042],
};
const RIGHT = 1752, FS = 35; // the form's right border is at x ≈ 1760
const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`; };
const isMax = c => /max\s*construction/i.test(String(c || ""));

/** the contract's fields from a passport entry (worker) and its job (from the work permit entry pass) */
export function mvDefaults(v) {
  const J = v.job || {}, B = v.bmet || {}, M = J.mv || {}, mob = String(B.mobile || v.mobile || "").replace(/\D/g, "");
  const phone = mob ? `+880 ${mob.replace(/^880/, "").replace(/^0?/, "")}` : "";
  const max = isMax(J.company);
  const d = {
    company: String(J.company || "").toUpperCase(), coAddress: J.companyAddress || (max ? MV_FORM.coAddress : ""), coContact: [J.companyEmail, J.companyMobile].filter(Boolean).join(" / ") || (max ? MV_FORM.coContact : ""),
    coCountry: "Maldives", coReg: J.companyReg || (max ? MV_FORM.coReg : ""),
    name: String(J.nameEn || v.name || "").toUpperCase(), address: String(B.address || "").replace(/\s+/g, " ").trim(), nationality: "Bangladeshi", dob: String(B.dob || "").replace(/-/g, "/"), passport: String(v.passport || "").toUpperCase(),
    emergency: B.father ? `Mr. ${B.father}${phone ? `, ${phone.replace(/\s/g, "")}` : ""}` : "", contact: phone,
    job: J.jobTitle || "", workType: "", salary: J.salaryUsd ? `${J.salaryUsd}/-` : "", payDay: MV_FORM.payDay, workSite: J.workSite || "", commence: today(), jobDesc: J.jobTitle || "",
    hours: MV_FORM.hours, status: MV_FORM.status, duration: MV_FORM.duration, designation: MV_FORM.designation, date: today(), pad: max ? "1" : "", sigSalt: J.sigSalt || "",
  };
  return { ...d, ...M };
}

// the scan's own paper colour around a place, to cover a value without a white patch
function paper(g, x, y, w, h) {
  try { const D = g.getImageData(Math.max(0, x), Math.max(0, y), Math.max(1, w), Math.max(1, h)).data, v = []; for (let i = 0; i < D.length; i += 16) v.push(D[i] + D[i + 1] + D[i + 2]);
    v.sort((a, b) => b - a); const k = Math.floor(v.length * 0.2); let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < D.length; i += 16) if (D[i] + D[i + 1] + D[i + 2] >= v[k]) { r += D[i]; gg += D[i + 1]; b += D[i + 2]; n++; }
    return n ? `rgb(${Math.round(r / n)},${Math.round(gg / n)},${Math.round(b / n)})` : "#fff"; } catch { return "#fff"; }
}
function fit(g, text, w, size) { let s = size; g.font = `${s}px ${ARIAL}`; while (s > 18 && g.measureText(text).width > w) { s--; g.font = `${s}px ${ARIAL}`; } }
function wrap2(g, text, w1, w2) { // two lines at most: the first after the label, the second from the margin
  const ws = String(text).split(/\s+/).filter(Boolean); let a = "", i = 0;
  for (; i < ws.length; i++) { const t = a ? `${a} ${ws[i]}` : ws[i]; if (g.measureText(t).width > w1 && a) break; a = t; }
  return [a, ws.slice(i).join(" ")];
}

/** the contract page as a canvas; tpl: the scanned form (Image) */
export function drawMvContract(d, { tpl, workerSig = null, companySig = null, signatures = true } = {}) {
  const c = document.createElement("canvas"); c.width = MV_W; c.height = MV_H; const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, MV_W, MV_H); if (tpl) g.drawImage(tpl, 0, 0, MV_W, MV_H);
  g.textBaseline = "alphabetic"; g.fillStyle = "#151515";
  const cover = (x, y0, y1) => { const col = paper(g, x - 4, y0, RIGHT - x, y1 - y0); g.fillStyle = col; g.fillRect(x - 4, y0, RIGHT - x + 4, y1 - y0); g.fillStyle = "#151515"; };
  g.font = `38px ${ARIAL}`; g.textAlign = "center"; g.fillText("EMPLOYMENT CONTRACT", 972, 300); g.textAlign = "left";
  for (const [k, [x, y, two]] of Object.entries(ROWS)) {
    const val = String(d[k] ?? "").trim(), form = MV_FORM[k];
    if (form !== undefined && val === form) continue; // as scanned
    if (form !== undefined || k === "company" || k === "name") { if (form !== undefined) cover(x, y - 36, y + 12); if (two && form !== undefined) cover(two[0], two[1] - 36, two[1] + 12); }
    if (!val) continue;
    g.font = `${FS}px ${ARIAL}`;
    if (two) { const [a, b] = wrap2(g, val, RIGHT - x, RIGHT - two[0]); g.fillText(a, x, y); if (b) { fit(g, b, RIGHT - two[0], FS); g.fillText(b, two[0], two[1]); } }
    else { fit(g, val, RIGHT - x, FS); g.fillText(val, x, y); }
  }
  // 4. Details of Signatory: the company; the date at the foot
  if (d.company) { fit(g, String(d.company).toUpperCase(), RIGHT - 276, 38); g.fillText(String(d.company).toUpperCase(), 276, 1990); }
  if (d.date) { g.font = `${FS}px ${ARIAL}`; g.fillText(d.date, 372, 2304); }
  g.font = `${FS}px ${ARIAL}`; g.fillText("2nd Party", 1206, 2236);
  // the pad at the foot belongs to Max Construction: covered for another employer
  if (!d.pad) { const col = paper(g, 160, 2440, 1620, 260); g.fillStyle = col; g.fillRect(150, 2420, 1650, 290); g.fillStyle = "#151515"; }
  if (signatures) {
    if (companySig) { const h = 120, w = Math.min(420, h * companySig.width / companySig.height); g.drawImage(companySig, 450, 2130, w, h); }
    else if (d.company) penSig(g, d.company, 440, 2110, 420, 150, +d.sigSalt || 0);
    if (workerSig) { const h = 110, w = Math.min(400, h * workerSig.width / workerSig.height); g.drawImage(workerSig, 1190, 2100, w, h); }
  }
  return c;
}
