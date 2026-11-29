/* Employment Offer Letter and Individual Employment Contract for European countries, drawn page by page (A4, 200 dpi)
   from the office's template: the company, the worker (from the passport entry / Pre EC), the job, the work
   authorisation, dates, pay and place of work. Italy keeps its own legal words (CCNL, Nulla Osta, Sportello Unico,
   INPS, contratto di soggiorno); other countries get the same clauses in general words with their own law. */
import { penSig } from "./contract.js";
import { EUROPE } from "./constants.js";

export const EU_COUNTRIES = [...new Set([...EUROPE, "Cyprus"])].filter(c => c !== "Vatican City");
export const isEurope = c => EU_COUNTRIES.includes(c);
const ADJ = { "Albania": "Albanian", "Andorra": "Andorran", "Austria": "Austrian", "Belarus": "Belarusian", "Belgium": "Belgian", "Bosnia and Herzegovina": "Bosnian", "Bulgaria": "Bulgarian", "Croatia": "Croatian",
  "Cyprus": "Cypriot", "Czech Republic": "Czech", "Denmark": "Danish", "Estonia": "Estonian", "Finland": "Finnish", "France": "French", "Germany": "German", "Greece": "Greek", "Hungary": "Hungarian", "Iceland": "Icelandic",
  "Ireland": "Irish", "Italy": "Italian", "Kosovo": "Kosovan", "Latvia": "Latvian", "Liechtenstein": "Liechtenstein", "Lithuania": "Lithuanian", "Luxembourg": "Luxembourg", "Malta": "Maltese", "Moldova": "Moldovan",
  "Monaco": "Monegasque", "Montenegro": "Montenegrin", "Netherlands": "Dutch", "North Macedonia": "North Macedonian", "Norway": "Norwegian", "Poland": "Polish", "Portugal": "Portuguese", "Romania": "Romanian",
  "Russia": "Russian", "San Marino": "Sammarinese", "Serbia": "Serbian", "Slovakia": "Slovak", "Slovenia": "Slovenian", "Spain": "Spanish", "Sweden": "Swedish", "Switzerland": "Swiss", "Ukraine": "Ukrainian", "United Kingdom": "UK" };
const CUR = { "Albania": "ALL", "Belarus": "BYN", "Bosnia and Herzegovina": "BAM", "Czech Republic": "CZK", "Denmark": "DKK", "Hungary": "HUF", "Iceland": "ISK", "Liechtenstein": "CHF", "Moldova": "MDL", "North Macedonia": "MKD",
  "Norway": "NOK", "Poland": "PLN", "Romania": "RON", "Russia": "RUB", "Serbia": "RSD", "Sweden": "SEK", "Switzerland": "CHF", "Ukraine": "UAH", "United Kingdom": "GBP" };
export const euCurrency = c => CUR[c] || "EUR";
const the = c => (/^(Czech Republic|Netherlands|United Kingdom)$/.test(c) ? `the ${c}` : c);

// the starting values for a worker (the office fills the rest; the last entries of the same company come back)
export function euDefaults(v, country) {
  const B = v.bmet || {}, isIt = country === "Italy", today = new Date().toISOString().slice(0, 10);
  return { company: "", companyAddress: "", taxCode: "", vat: "", social: "", rep: "", repRole: "proprietor", offerAddress: "", email: "", mobile: "",
    name: (v.job?.nameEn || v.name || "").toUpperCase(), passport: v.passport || "", gender: v.gender || "Male", dob: B.dob || "", nationality: "Bangladeshi",
    authOffice: isIt ? "Forlì-Cesena" : "", protocol: "", protocolDate: "", offerDate: today, contractDate: today,
    job: "General Worker", department: "", workArea: "", cba: isIt ? "Nulla Osta al Lavoro Subordinato" : "", sector: "", start: "", term: "fixed", from: "", until: "",
    workplace: "", offerWorkplace: "", hours: "40", schedule: "08 hours per day", salary: "800", currency: euCurrency(country), extras: "Bonus", frequency: "Monthly", method: "Bank",
    empType: "Full-Time", duration: "2 Years (Renewable)", accommodation: "Company", transport: "Provided", sigSalt: "" };
}

const PW = 1654, PH = 2339, L = 178, R = 1478, TOP = 250, BOTTOM = 2160;
const SANS = 'Arial, "Liberation Sans", Helvetica, sans-serif', HEAD = 'Calibri, Carlito, "Segoe UI", Arial, sans-serif';
const BODY = 27, LH = 38;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dmy = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "") || /^(\d{2})[-/.](\d{2})[-/.](\d{4})$/.exec(s || ""); if (!m) return s || ""; const [y, mo, d] = m[1].length === 4 ? [m[1], m[2], m[3]] : [m[3], m[2], m[1]]; return `${d}/${mo}/${y}`; };
const long = s => { const t = dmy(s), m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t); return m ? `${+m[1]} ${MONTHS[+m[2] - 1]} ${m[3]}` : t; };

/* text with bold parts, wrapped and justified */
export function layout(g, runs, w, size, indent = 0, fam = SANS) {
  // a word starts a new chunk when it had a space before it (inside or between runs)
  const chunks = []; let prevEndSpace = true;
  for (const [t, b] of runs) { const s = String(t); const toks = s.match(/\s+|[^\s]+/g) || []; for (const tk of toks) { if (/^\s+$/.test(tk)) { prevEndSpace = true; continue; }
    if (!prevEndSpace && chunks.length) chunks[chunks.length - 1].parts.push([tk, !!b]); else chunks.push({ parts: [[tk, !!b]] }); prevEndSpace = false; } }
  const mw = ch => ch.parts.reduce((s, [t, b]) => { g.font = `${b ? "bold " : ""}${size}px ${fam}`; return s + g.measureText(t).width; }, 0);
  g.font = `${size}px ${fam}`; const space = g.measureText(" ").width;
  const lines = []; let cur = [], cw = 0, first = true;
  for (const ch of chunks) { const w0 = mw(ch), avail = w - (first ? indent : 0);
    if (cur.length && cw + space + w0 > avail) { lines.push({ ch: cur, w: cw, first }); cur = []; cw = 0; first = false; }
    cw += (cur.length ? space : 0) + w0; cur.push({ ...ch, w: w0 }); }
  if (cur.length) lines.push({ ch: cur, w: cw, first, last: true });
  return lines;
}
export function drawLines(g, lines, x, y, w, size, lh, { justify = true, indent = 0, color = "#111", fam = SANS } = {}) {
  for (const ln of lines) {
    const x0 = x + (ln.first ? indent : 0), avail = w - (ln.first ? indent : 0);
    g.font = `${size}px ${fam}`; const space = g.measureText(" ").width;
    const gap = justify && !ln.last && ln.ch.length > 1 ? space + (avail - ln.w) / (ln.ch.length - 1) : space;
    let cx = x0;
    for (const ch of ln.ch) { for (const [t, b] of ch.parts) { g.font = `${b ? "bold " : ""}${size}px ${fam}`; g.fillStyle = color; g.fillText(t, cx, y); cx += g.measureText(t).width; } cx += gap; }
    y += lh;
  }
  return y;
}

export async function drawEuContract(country, d, { workerSig = null, companySig = null, signatures = true } = {}) {
  const isIt = country === "Italy", adj = ADJ[country] || country, law = `${adj} law`, C = the(country);
  const cba = isIt ? "CCNL" : "collective agreement", male = d.gender !== "Female", title = male ? "Mr." : "Ms.", pron = male ? "male" : "female";
  const pages = []; let g, y;
  const page = () => { const c = document.createElement("canvas"); c.width = PW; c.height = PH; g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, PW, PH); g.textBaseline = "alphabetic"; g.fillStyle = "#111"; pages.push(c); y = TOP; };
  const need = h => { if (y + h > BOTTOM) page(); };
  const P = (runs, { size = BODY, lh = LH, after = 14, indent = 0, x = L, w = R - L, justify = true } = {}) => {
    const lines = layout(g, Array.isArray(runs) ? runs : [[runs, false]], w, size, indent);
    for (let i = 0; i < lines.length; i++) { need(lh); y = drawLines(g, [lines[i]], x, y, w, size, lh, { justify, indent: lines[i].first ? indent : 0 }); }
    y += after;
  };
  // a heading: its own line, the text below starts one line further down
  const H = (t, { size = 31, before = 22, after = 6 } = {}) => { need(before + size + LH * 3); y += before; g.font = `bold ${size}px ${HEAD}`; g.fillStyle = "#111"; g.fillText(t, L, y); y += LH + after; };
  const bullets = (items, { size = BODY } = {}) => { for (const it of items) { const lines = layout(g, Array.isArray(it) ? it : [[it, false]], R - L - 60, size);
    lines.forEach((ln, i) => { need(LH); if (i === 0) { g.font = `${size}px ${SANS}`; g.fillText("•", L + 14, y); } y = drawLines(g, [ln], L + 60, y, R - L - 60, size, LH, { justify: lines.length > 1 }); }); y += 4; } y += 8; };
  const v = x => String(x || "").trim();

  /* ---------- page 1: Employment Offer Letter ---------- */
  page(); y = 300;
  g.font = `bold 30px ${HEAD}`; g.textAlign = "center"; g.fillText("EMPLOYMENT OFFER LETTER", PW / 2, y); g.textAlign = "left"; y += 62;
  P([["Date: ", true], [dmy(d.offerDate), false]], { after: 4, justify: false });
  P([["Company Registration No. : ", true], [v(d.protocol), false]], { after: 18, justify: false });
  P("To:", { after: 0, justify: false }); P(`${title} ${v(d.name)}`, { after: 0, justify: false }); P(`Passport: ${v(d.passport)}`, { after: 0, justify: false }); P(`Nationality: ${v(d.nationality) || "Bangladeshi"}`, { after: 8, justify: false });
  H("Subject: Employment Offer", { before: 30, after: 6 });
  const sal = v(d.name).split(/\s+/).filter(Boolean); P(`Dear ${title} ${sal[0] || ""}`, { after: 22, justify: false });
  P(`We are pleased to offer you employment with ${v(d.company)} a company duly registered in ${C}, for the position of ${v(d.job)}. This offer is subject to the terms and conditions outlined below.`);
  H("Employment Details", { before: 18, after: 8 });
  bullets([`Position: ${v(d.job)}`, `Department: ${v(d.department) || v(d.workArea)}`, `Work Location: ${v(d.offerWorkplace) || v(d.workplace)}`, `Employment Type: ${v(d.empType)}`, `Contract Duration: ${v(d.duration)}`, "Commencement Date: Subject to visa approval and travel arrangements"]);
  H("Salary & Benefits", { before: 8, after: 8 });
  bullets([`Monthly Gross Salary: ${v(d.salary)} ${v(d.currency)}`, `Working Hours: ${v(d.hours)} hours per week`, `Overtime paid according to ${adj} Labour Law`, `Annual paid leave as per ${adj} Labour Law`, "Medical insurance provided by the employer",
    `Accommodation: ${v(d.accommodation)}`, `Transportation: ${v(d.transport)}`, "Other benefits according to company policy"]);
  H("Conditions of Employment", { before: 8, after: 8 });
  bullets([`Approval of the ${adj} work visa and residence permit.`, "Submission of all required documents.", "Successful completion of any required medical examination.", `Compliance with ${adj} labour and immigration laws.`]);
  P("Please sign and return a copy of this letter within 7 days if you accept this offer. We look forward to welcoming you to our team.", { after: 26 });
  P("Yours sincerely,", { after: 10, justify: false });
  // the company's pen signature, then its name and contact lines
  const sy = y; if (signatures) { if (companySig) { const h = 120, w = Math.min(420, h * companySig.width / companySig.height); g.drawImage(companySig, L, sy, w, h); } else penSig(g, d.company, L, sy, 420, 130, +d.sigSalt || 0); }
  y = sy + 160; g.fillStyle = "#111";
  for (const t of [v(d.company), d.offerAddress || d.companyAddress ? `Address : ${v(d.offerAddress) || v(d.companyAddress)}` : "", d.email ? `E-mail: ${v(d.email)}` : "", d.mobile ? `Mobile: ${v(d.mobile)}` : ""].filter(Boolean)) { g.font = `28px ${HEAD}`; g.fillText(t, L, y, R - L); y += 38; }

  /* ---------- the contract ---------- */
  page(); y = 320;
  g.font = `bold 44px ${SANS}`; g.textAlign = "center"; g.fillText("INDIVIDUAL EMPLOYMENT CONTRACT", PW / 2, y); g.textAlign = "left"; y += 60;
  H("BETWEEN", { before: 20, after: 4, size: 28 });
  P([[v(d.company), false], [`, with registered/business address at ${v(d.companyAddress)}`, false], [d.taxCode ? `, Tax Code ${v(d.taxCode)}` : "", false], [d.vat ? `, VAT No. ${v(d.vat)}` : "", false],
    [d.social ? `, ${isIt ? "INPS registration number" : "social security registration number"} stated in the administrative documents as ${v(d.social)}` : "", false],
    [`, represented by its ${v(d.repRole) || "proprietor"}${d.rep ? `, ${v(d.rep).match(/^(mr|ms|mrs)\.?\s/i) ? "" : "Mr. "}${v(d.rep)}` : ""} (the “Employer”);`, false]]);
  H("AND", { before: 4, after: 4, size: 28 });
  P([[`${title} `, false], [v(d.name), false], [`, born on ${long(d.dob) || "—"}, ${pron}, a citizen of Bangladesh, residing abroad in Bangladesh; passport/identity document number: `, false], [v(d.passport), true], [`; address in ${C}, if applicable: N/A (the “Employee”).`, false]]);
  P("The Employer and the Employee are collectively referred to as the “Parties”.", { after: 6 });
  H("RECITALS", { before: 12, after: 6, size: 28 });
  bullets(["The Employer has submitted an application to employ the Employee under a subordinate employment relationship.",
    isIt ? `A work authorisation (Nulla Osta al lavoro subordinato) was issued by the Single Immigration Desk (Sportello Unico per l’Immigrazione) for ${v(d.authOffice)}, Protocol No. ${v(d.protocol)}, dated ${long(d.protocolDate)}.`
      : `A work authorisation was issued by the competent immigration authority of ${C}${d.authOffice ? ` (${v(d.authOffice)})` : ""}, No. ${v(d.protocol)}, dated ${long(d.protocolDate)}.`,
    `The Employee has presented ${/^[AEIOU]/i.test(adj) ? "an" : "a"} ${adj} visa for subordinate employment, as indicated in the documents provided.`, "The recitals form an integral part of this Contract."]);
  H("1. HIRING, JOB TITLE AND DUTIES");
  P([["The Employer hires the Employee under a subordinate employment relationship to perform the following duties: Job title/occupation: ", false], [v(d.job), true], [`. Department/work area: ${v(d.workArea) || v(d.department)}. The duties shall be consistent with the applicable classification and collective agreement.`, false]]);
  H("2. APPLICABLE COLLECTIVE BARGAINING AGREEMENT");
  P(isIt ? `The employment relationship shall be governed by the following Italian National Collective Labour Agreement (CCNL): ${v(d.cba)}. Sector: ${v(d.sector) || v(d.workArea)}. Agreement/version and signatory organisations: trade unions and employer associations. The Employer shall make the applicable CCNL and the relevant employment information available to the Employee.`
    : `The employment relationship shall be governed by ${law} and by the following collective labour agreement, where applicable: ${v(d.cba) || "the collective agreement applicable to the sector"}. Sector: ${v(d.sector) || v(d.workArea)}. Agreement/version and signatory organisations: trade unions and employer associations. The Employer shall make the applicable collective agreement and the relevant employment information available to the Employee.`);
  H("3. COMMENCEMENT AND DURATION");
  P([["The employment relationship shall commence on ", false], [dmy(d.start), true], [`, subject to completion of the legal requirements governing entry into and residence in ${C} for employment purposes.`, false]], { after: 8 });
  P("Select and complete the applicable arrangement:", { after: 4, justify: false });
  const box = (on, runs) => { need(LH); g.strokeStyle = "#333"; g.lineWidth = 2; g.strokeRect(L + 30, y - 21, 22, 22); if (on) { g.lineWidth = 3.5; g.beginPath(); g.moveTo(L + 34, y - 10); g.lineTo(L + 40, y - 3); g.lineTo(L + 50, y - 18); g.stroke(); }
    const lines = layout(g, runs, R - L - 70, BODY); y = drawLines(g, lines, L + 66, y, R - L - 70, BODY, LH, { justify: false }); y += 2; };
  box(d.term === "permanent", [["Permanent employment (open-ended).", false]]);
  box(d.term !== "permanent", [["Fixed-term employment, from ", false], [d.term !== "permanent" ? dmy(d.from) : "__________", true], [" until ", false], [d.term !== "permanent" ? `${dmy(d.until)}.` : "__________.", true]]);
  y += 10;
  H("4. PLACE OF WORK");
  P([["The Employee’s usual place of work shall be: ", false], [v(d.workplace), true], [`. Any work at other locations shall be arranged in accordance with applicable law and the ${cba}.`, false]]);
  H("5. WORKING HOURS");
  P(`The ordinary working time shall be ${v(d.hours)} hours per week, arranged as follows: ${v(d.schedule)}. Daily scheduling, rest periods, overtime and any shift work shall be governed by applicable law and the ${cba}.`);
  H("6. REMUNERATION");
  P([["The Employee shall receive gross remuneration of ", false], [`${v(d.currency)} ${v(d.salary)}`, true], [` per month, payable in ${(v(d.frequency) || "monthly").toLowerCase()} instalments. Additional elements (allowances, bonuses, individual supplement or other payments), if any: ${v(d.extras) || "None"}. Payment frequency: ${v(d.frequency)}. Payment method: ${v(d.method)}. The Employer shall provide the Employee with an itemised payslip. Remuneration shall not be lower than the applicable statutory and ${cba} minimums.`, false]]);
  H("7. ANNUAL LEAVE, PERMITS AND REST PERIODS");
  P(`The Employee shall accrue annual leave, paid permits and rest periods in accordance with ${law} and the applicable ${cba}. The Employer shall inform the Employee of the procedures for requesting and taking leave.`);
  H("8. EMPLOYEE OBLIGATIONS");
  P("The Employee shall perform the assigned duties diligently, comply with lawful organisational and operational instructions, observe the agreed working schedule, and promptly notify the Employer of absences in accordance with company procedures and applicable law.");
  H("9. EMPLOYER OBLIGATIONS AND HEALTH AND SAFETY");
  P("The Employer shall fulfil the legal obligations relating to hiring, employment registration and notifications, social security and insurance contributions, and health and safety training and information. The Employer shall provide the mandatory employment documents. The Employee shall follow health and safety instructions and participate in required training.");
  H("10. SICKNESS, ACCIDENTS AND OTHER ABSENCES");
  P(`Sickness, workplace accidents, leave and other absences shall be governed by applicable law and the ${cba}. The Employee shall notify the Employer promptly and follow the required reporting procedures.`);
  H("11. TERMINATION OF EMPLOYMENT");
  P(`The employment relationship may end only in the cases and according to the procedures provided by applicable law and the ${cba}, including any required notice periods. For fixed-term employment, the statutory rules governing expiry and early termination shall apply.`);
  H("12. IMMIGRATION AND RESIDENCE DOCUMENTATION");
  P(isIt ? "The Parties shall cooperate in completing the administrative formalities connected with the hiring and the Employee’s residence for work purposes, including formalities before the Single Immigration Desk and other competent authorities. This Contract does not replace any separate residence/employment agreement (contratto di soggiorno) or other document that may be required under Italian immigration law."
    : `The Parties shall cooperate in completing the administrative formalities connected with the hiring and the Employee’s residence for work purposes, including formalities before the competent immigration authorities of ${C}. This Contract does not replace any separate residence or work permit agreement or other document that may be required under ${adj} immigration law.`);
  H("13. FINAL PROVISIONS");
  P(`Matters not expressly regulated by this Contract shall be governed by ${law} and the ${isIt ? "CCNL" : "collective agreement"} identified in Clause 2. Any contractual amendment shall be made in writing, without prejudice to mandatory legal requirements. The Employee confirms receipt of a copy of this Contract and of the employment information required by applicable law.`);

  /* ---------- signatures (kept together on one page) ---------- */
  page(); y = 300; // on a page of their own, as in the form
  H("SIGNATURES", { before: 30, after: 10, size: 28 });
  const cx2 = 890, rowY = y;
  g.font = `bold 28px ${HEAD}`; g.fillText(v(d.company), L + 8, rowY, 650); g.fillText(v(d.name), cx2 + 8, rowY, 560);
  g.fillText(`Date: ${dmy(d.contractDate)}`, L + 8, rowY + 40); g.fillText(`PASSPORT: ${v(d.passport)}`, cx2 + 8, rowY + 40);
  g.fillStyle = "#ececec"; g.fillRect(L, rowY + 58, 700, 40); g.fillRect(cx2 - 10, rowY + 58, 600, 40); g.fillStyle = "#111";
  g.fillText("THE EMPLOYER", L + 8, rowY + 88); g.fillText("THE EMPLOYEE", cx2 + 8, rowY + 88);
  const lineY = rowY + 300;
  if (signatures) {
    if (companySig) { const h = 130, w = Math.min(460, h * companySig.width / companySig.height); g.drawImage(companySig, L + 20, lineY - h - 6, w, h); }
    else penSig(g, d.company, L + 20, lineY - 160, 460, 150, +d.sigSalt || 0);
    if (workerSig) { const h = 120, w = Math.min(460, h * workerSig.width / workerSig.height); g.drawImage(workerSig, cx2 + 20, lineY - h - 4, w, h); }
  }
  g.strokeStyle = "#111"; g.lineWidth = 2; g.beginPath(); g.moveTo(L, lineY); g.lineTo(L + 520, lineY); g.moveTo(cx2, lineY + 12); g.lineTo(cx2 + 520, lineY + 12); g.stroke();
  g.font = `26px ${SANS}`; g.fillText("Signature", L + 10, lineY + 40); g.fillText("Signature", cx2 + 10, lineY + 52);
  y = lineY + 110;
  H("SUGGESTED ATTACHMENTS", { before: 10, after: 6, size: 28 });
  P(isIt ? "• Copy of the work authorisation (Nulla Osta); • copy of the visa/passport and required identity documents; • information sheet on the applicable CCNL and working conditions; • any health and safety documentation and training records."
    : "• Copy of the work authorisation; • copy of the visa/passport and required identity documents; • information sheet on the applicable collective agreement and working conditions; • any health and safety documentation and training records.");
  H("IMPORTANT NOTICE - PLEASE READ BEFORE SIGNING", { before: 8, after: 6, size: 30 });
  P(`This English-language draft has been prepared using the details visible in the documents supplied. Those documents do not specify the job duties, applicable ${isIt ? "CCNL" : "collective agreement"}, classification/grade, actual workplace, working hours, remuneration, start date, contract duration or probationary period. These items must be completed accurately by the Parties. Do not sign the Contract while required fields remain blank. Before use or submission to any authority, have the completed document reviewed by ${isIt ? "an Italian employment-law professional (such as a Consulente del Lavoro)" : `an employment-law professional in ${C}`} to confirm legal compliance, the applicable collective agreement and all immigration-related formalities. This draft is not a certified translation, legal opinion or guarantee of acceptance by any authority.`);
  return pages;
}
