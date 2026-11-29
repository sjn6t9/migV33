/* Kuwait: Employment Agreement (Contract), one A4 page (200 dpi), as the office's form: the company's name at the top
   like its letter pad (English and Arabic, between the two Kuwait flags), the worker's name and passport, the job and
   the salary in clause 1, and the signatures — the company's under "Signature of the First Party" with its name, the
   worker's (from the passport copy) under "Signature of the 2nd Party" with name and passport number. */
import { penSig } from "./contract.js";
import { layout, drawLines } from "./euContract.js";

const PW = 1654, PH = 2339, SERIF = '"Times New Roman", Tinos, "Liberation Serif", Times, serif', ARAB = '"Times New Roman", "Traditional Arabic", "Geeza Pro", "Noto Naskh Arabic", serif';
const L = 82, NUM = 150, TX = 292, R = 1572, SIZE = 30, LH = 50;
const sup = n => (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");

export function kwDefaults(v) {
  const J = v.job || {};
  return { company: J.company || "", companyAr: J.companyAr || "", name: J.nameEn || v.name || "", passport: v.passport || "", job: J.jobTitle || "", salary: "100", hours: "8", years: "2", sigSalt: J.sigSalt || "", ...(J.kw || {}) };
}

export async function drawKwContract(d, { workerSig = null, companySig = null, signatures = true, flag = null, stamp = null } = {}) {
  const c = document.createElement("canvas"); c.width = PW; c.height = PH; const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, PW, PH); g.fillStyle = "#111"; g.textBaseline = "alphabetic";
  const v = x => String(x || "").trim();
  // the company's pad: flags at the corners, the English name, the Arabic name, a double rule
  if (flag) { g.drawImage(flag, 72, 60, 180, 180); g.drawImage(flag, PW - 72 - 180, 60, 180, 180); }
  const fit = (t, font, max, size) => { let z = size; g.font = `${font.replace("{z}", z)}`; while (z > 22 && g.measureText(t).width > max) { z--; g.font = font.replace("{z}", z); } return z; };
  g.textAlign = "center";
  fit(v(d.company).toUpperCase(), `bold {z}px ${SERIF}`, PW - 560, 52); g.fillStyle = "#0b4a2a"; g.fillText(v(d.company).toUpperCase(), PW / 2, 128);
  g.direction = "rtl"; fit(v(d.companyAr), `bold {z}px ${ARAB}`, PW - 560, 54); g.fillText(v(d.companyAr), PW / 2, 206); g.direction = "ltr";
  g.fillStyle = "#0b4a2a"; g.fillRect(L, 262, R - L, 5); g.fillRect(L, 273, R - L, 2); g.fillStyle = "#111";
  // the title and the first party
  g.font = `44px ${SERIF}`; g.fillText("EMPLOYMENT AGREEMENT (CONTRACT)", PW / 2, 360);
  g.font = `bold 32px Calibri, Carlito, "Segoe UI", Arial, sans-serif`; const fp = `${v(d.company)}`, fpw = g.measureText(fp).width;
  g.textAlign = "left"; g.font = `32px ${SERIF}`; const as = "  ........ As 1", asw = g.measureText(as).width + g.measureText("ST").width * 0.7 + g.measureText(" Party").width;
  let x0 = Math.max(L, PW / 2 - (fpw + asw) / 2);
  g.font = `bold 32px Calibri, Carlito, "Segoe UI", Arial, sans-serif`; g.fillText(fp, x0, 440, R - L - asw); x0 += Math.min(fpw, R - L - asw);
  g.font = `32px ${SERIF}`; g.fillText(as, x0, 440); x0 += g.measureText(as).width; g.font = `20px ${SERIF}`; g.fillText("ST", x0, 426); x0 += g.measureText("ST").width; g.font = `32px ${SERIF}`; g.fillText(" Party", x0, 440);
  // the second party
  let y = 530;
  const P = (runs, x, w, opts = {}) => { const ls = layout(g, runs, w, SIZE, opts.indent || 0, SERIF); y = drawLines(g, ls, x, y, w, SIZE, opts.lh || LH, { justify: opts.justify !== false, fam: SERIF }); };
  P([["Name ", false], [v(d.name), true], [" Passport No ", false], [v(d.passport), true], [" Bangladeshi as 2nd Party both has agreed on the following points and undertake to implement accordingly:-", false]], L, R - L, { lh: 46 });
  y += 40;
  const clauses = [
    [["That 1st Party will pay an amount of ", false], [`KWD ${v(d.salary)}/-`, true], [" only to the 2nd party as his monthly salary to serve him as a. ", false], [v(d.job), true], [" That party will pay air ticket to the 2nd party for joining his duties in the Kuwait and back home after the 2nd contracting period.", false]],
    `Working hours will be ${v(d.hours)} (${["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"][+d.hours] || v(d.hours)}) hours per day and ${(+d.hours || 8) * 6} hours per week and overtime as per Kuwait Laws.`,
    "If the 2nd party refuses to continue to work he cannot work with some other Kuwait party unless the 1st party allows him to do so otherwise he will have to go back to his country at his own expenses.",
    "1st party shall have the right terminate to the service of the 2nd party during probation of three (3) months if found unsuitable and the 2nd party shall go back home at the cost of the 1st party.",
    "In case one 2nd party becomes ill or is affiliates during the course of work and the illness is due to the job then the 1st party will bear all charges for his medical treatments so long as this agreement is valid or shall arrange to send his back to his country.",
    "If the 1st party desire to close to establishment.",
    "2nd party is allowed and annual leave according to Kuwait Laws.",
    "1st party should provide 2nd party return Air Ticket when he is granted annual leaves.",
    "The 1st party shall grant leave to the 2nd party annual holidays e.s eid holiday etc.",
    "The 2nd party shall observe the local Kuwait Laws and traditions.",
    `The period of this Agreement is for ${v(d.years)}(${["", "One", "Two", "Three", "Four", "Five"][+d.years] || v(d.years)}) years starting from signing the contract by the two parties.`,
    "Regarding all other matters not covered by the above provisions the Kuwait",
    "Laws and standard rules of the Kuwait shall apply."];
  clauses.forEach((cl, i) => { g.font = `${SIZE}px ${SERIF}`; g.fillText(`${i + 1}.`, NUM, y); const runs = Array.isArray(cl) ? cl : [[cl, false]]; const top = y;
    P(runs, TX, R - TX, { lh: i === 0 ? 52 : 44 }); y += i === 0 ? 20 : 10; void top; });
  // signatures
  y += 24; const c1 = 470, c2 = 1060;
  g.font = `${SIZE}px ${SERIF}`; g.textAlign = "center"; g.fillText("(Signature of the First Party)", c1, y); g.fillText("(Signature of the 2nd Party)", c2, y);
  const sy = y + 30;
  if (stamp) { g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.9; g.drawImage(stamp, 110, Math.min(sy + 270, PH - 300), 250, 250); /* the Kuwait seal, below the first party name */ g.restore(); }
  if (signatures) {
    if (companySig) { const h = 140, w = Math.min(440, h * companySig.width / companySig.height); g.drawImage(companySig, c1 - w / 2, sy, w, h); }
    else penSig(g, d.company, c1 - 210, sy, 420, 150, +d.sigSalt || 0);
    if (workerSig) { const h = 130, w = Math.min(440, h * workerSig.width / workerSig.height); g.drawImage(workerSig, c2 - w / 2, sy + 10, w, h); }
  }
  g.fillStyle = "#111"; g.font = `bold 28px ${SERIF}`;
  const wrapC = (t, cx, yy, max) => { for (const ln of layout(g, [[t, true]], max, 28, 0, SERIF)) { g.fillText(ln.ch.map(ch => ch.parts.map(p => p[0]).join("")).join(" "), cx, yy); yy += 36; } return yy; };
  wrapC(v(d.company), c1, sy + 190, 520);
  let yy = wrapC(v(d.name), c2, sy + 190, 520); g.font = `28px ${SERIF}`; g.fillText(`Passport No: ${v(d.passport)}`, c2, yy);
  g.textAlign = "left";
  return [c];
}
