// Office documents › Letter Pad: the office's letter pad as an A4 page (logo left, office names in the middle, QR code with the pad number
// right, the logo as a watermark), with the letter written on it, ready to print or save as PDF
import { drawQR } from "./qr.js";
import { loadImg } from "./bhcLetter.js";
import { bnDigits } from "./bnType.js";

export const PW = 1654, PH = 2339; // A4 at 200 dpi
const EN = "Inter, 'Segoe UI', Arial, sans-serif", BN = "'Noto Sans Bengali', 'Nirmala UI', Vrinda, sans-serif", BODY = "Inter, 'Noto Sans Bengali', Arial, sans-serif";
const M = 110; // page side margin

async function fontsReady() {
  if (!document.fonts?.load) return;
  await Promise.race([Promise.all(["800 54px Inter", "700 30px Inter", "500 26px Inter", "400 30px Inter", `600 40px ${BN}`, `400 30px ${BN}`].map(f => document.fonts.load(f, "MAM মাম").catch(() => null))), new Promise(r => setTimeout(r, 2500))]);
}
/** the link in the QR code: the verify page with this pad's number, or the website */
export const lpQrText = (c, no, base) => c.qr === "site" || !no ? `https://${String(c.site || "").replace(/^https?:\/\//, "")}` : `${String(base || "").replace(/\/$/, "")}/lp/${encodeURIComponent(no)}`;

function fit(g, text, font, size, max, weight = "") { let s = size; do { g.font = `${weight} ${s}px ${font}`.trim(); if (g.measureText(text).width <= max) break; s -= 1; } while (s > 12); return s; }
function wrap(g, text, max) { // lines; a line that ends a paragraph is marked, it is not stretched when the text is justified
  const out = [];
  for (const para of String(text || "").split(/\r?\n/)) {
    if (!para.trim()) { out.push(Object.assign(new String(""), { end: true })); continue; }
    let line = "";
    for (const w of para.split(/(\s+)/)) {
      const t = line + w;
      if (g.measureText(t.trimEnd()).width > max && line.trim()) { out.push(new String(line.trimEnd())); line = w.trimStart(); } else line = t;
    }
    out.push(Object.assign(new String(line.trimEnd()), { end: true }));
  }
  return out;
}
/** a line spread from the left margin to the right one (the spaces between words grow) */
function justify(g, line, x, y, w) {
  const words = String(line).split(/\s+/).filter(Boolean);
  if (words.length < 2) return g.fillText(String(line), x, y);
  const used = words.reduce((a, t) => a + g.measureText(t).width, 0), gap = (w - used) / (words.length - 1);
  if (gap > g.measureText(" ").width * 4) return g.fillText(String(line), x, y); // too few words to spread well
  let cx = x; for (const t of words) { g.fillText(t, cx, y); cx += g.measureText(t).width + gap; }
}

/** draw the pad (and the letter on it); returns the A4 pages as canvases */
export async function drawLetterPad(c, letter = {}, { base = "", preview = false } = {}) {
  await fontsReady();
  const logo = await loadImg(c.logo?.data || "/brand/logo-w640.webp?v=2");
  const pages = [];
  // the layout of the office's letter pad design (measured on the AL-HAQQ pad, A4 at 200 dpi): colour bands at the top and the bottom,
  // logo left, names in the middle with the licence in a pill, QR code with the pad number right, contacts and address across, two lines, Ref / Date
  const SERIF = "Georgia, 'Times New Roman', 'Noto Serif', serif";
  const page = () => {
    const cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; const g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, PW, PH);
    if (logo && c.mark > 0) { const w = 1000, h = w * logo.height / logo.width; g.globalAlpha = Math.min(0.3, c.mark / 100); g.drawImage(logo, (PW - w) / 2, 1230 - h / 2, w, h); g.globalAlpha = 1; }
    g.fillStyle = c.color1; g.fillRect(0, 0, PW, 22); g.fillStyle = c.color2; g.fillRect(0, 23, PW, 4);
    g.fillStyle = c.color2; g.fillRect(0, 2306, PW, 3); g.fillStyle = c.color1; g.fillRect(0, 2312, PW, PH - 2312);
    if (logo) { const bw = 300, bh = 200, sc = Math.min(bw / logo.width, bh / logo.height), w = logo.width * sc, h = logo.height * sc; g.drawImage(logo, 120 + (bw - w) / 2, 48 + (bh - h) / 2, w, h); } // the logo as large as fits beside the names
    const qx = 1366, qs = 160; drawQR(g, lpQrText(c, letter.no, base), qx - 6, 59, qs + 12, "#111");
    const no = letter.no || (preview ? "LP000000000" : "");
    g.textAlign = "center"; g.fillStyle = "#222"; fit(g, no, EN, 21, 190, "800"); g.fillText(no, qx + qs / 2, 250);
    const cx = PW / 2;
    g.fillStyle = c.color1; fit(g, c.nameEn, SERIF, 84, 790, "700"); g.fillText(c.nameEn, cx, 138); // bold, and a little heavier with an outline of its own colour
    g.strokeStyle = c.color1; g.lineWidth = 1.6; g.lineJoin = "round"; g.strokeText(c.nameEn, cx, 138);
    g.fillStyle = "#1d1d1f"; fit(g, c.nameBn, BN, 48, 640, "700"); g.fillText(c.nameBn, cx, 186);
    // the licence line in a pill
    fit(g, c.licence, EN, 22, 700, "700"); const tw = g.measureText(c.licence).width, pw = Math.max(606, tw + 56), px = cx - pw / 2;
    g.fillStyle = c.color2; g.beginPath(); if (g.roundRect) g.roundRect(px, 210, pw, 43, 21.5); else g.rect(px, 210, pw, 43); g.fill();
    g.fillStyle = "#fff"; g.fillText(c.licence, cx, 239);
    const contact = [c.phone && `Mobile: ${c.phone}`, c.email && `Email: ${c.email}`, c.site && `Web: ${c.site}`].filter(Boolean).join("   |   ");
    g.fillStyle = "#1d1d1f"; fit(g, contact, EN, 27, PW - 240, "600"); g.fillText(contact, cx, 300);
    g.fillStyle = "#444"; fit(g, c.address, BODY, 24, PW - 240, "400"); if (c.address) g.fillText(c.address, cx, 334);
    g.fillStyle = c.color1; g.fillRect(110, 355, 1434, 5); g.fillStyle = c.color2; g.fillRect(110, 366, 1434, 2);
    g.textAlign = "left";
    pages.push(cv); return { g, y: 418 };
  };
  let { g, y } = page();
  const W = PW - 2 * M, LH = 46, BOTTOM = PH - 140;
  // Ref and Date are the pad's own words (English); the signature block is in the language chosen for it (letter.lang); "Subject" follows the subject's own language
  const bn = letter.lang === "bn", T = bn ? { regards: "বিনীত,", mobile: "মোবাইল:", email: "ই-মেইল:" } : { regards: "With Best Regards,", mobile: "Mobile:", email: "E-mail:" };
  Object.assign(T, { ref: "Ref:", date: "Date:", subject: /[\u0980-\u09FF]/.test(letter.subject || "") ? "বিষয়:" : "Subject:" });
  const refDate = (gg, yy) => { gg.fillStyle = "#111"; gg.font = `700 28px ${EN}`; gg.textAlign = "left"; gg.fillText(T.ref, 112, yy); gg.fillText(T.date, 1184, yy);
    gg.font = `500 28px ${BODY}`;
    if (letter.date && !letter.blank) { const d = new Date(letter.date + "T12:00:00Z"), ds = `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`; gg.font = `700 28px ${EN}`; const lw = gg.measureText(T.date + "  ").width; gg.font = `500 28px ${BODY}`; gg.fillText(ds, 1184 + lw + 6, yy); } };
  refDate(g, y); y += LH * 1.7;
  if (letter.blank) return pages;
  const lines = (text, font) => { g.font = font; return wrap(g, text, W); };
  const put = (ls, font, gap = 0, just = false) => { for (const l of ls) { if (y > BOTTOM) { ({ g, y } = page()); y += LH * 0.6; } g.font = font; g.fillStyle = "#111";
    if (just && !l.end) justify(g, l, M, y, W); else g.fillText(String(l), M, y); y += LH; } y += gap; };
  if (letter.to) put(lines(letter.to, `400 30px ${BODY}`), `400 30px ${BODY}`, LH * 0.6);
  if (letter.subject) { const f = `700 31px ${BODY}`; const ls = lines(`${T.subject} ${letter.subject}`, f); put(ls, f, LH * 0.6); }
  if (letter.body) put(lines(letter.body, `400 30px ${BODY}`), `400 30px ${BODY}`, 0, true); // the letter is justified: even on the left and the right
  // the signature block right after the letter: "With Best Regards," the signature, then the name and contacts
  const sg = letter.signer;
  if (sg) {
    const sig = sg.sig?.data ? await loadImg(sg.sig.data) : null, SH = 120;
    const nm = bn ? sg.nameBn || sg.name : sg.name, tl = bn ? sg.titleBn || sg.title : sg.title, og = bn ? sg.orgBn || sg.org : sg.org, mb = bn ? bnDigits(sg.mobile) : sg.mobile;
    const rows = [[nm, `700 30px ${BODY}`], [tl, `400 29px ${BODY}`], [og, `400 29px ${BODY}`], [sg.mobile && `${T.mobile} ${mb}`, `400 29px ${BODY}`], [sg.email && `${T.email} ${sg.email}`, `400 29px ${BODY}`]].filter(r => r[0]);
    y += LH * 0.8;
    if (y + LH + SH + rows.length * LH > BOTTOM + LH) { ({ g, y } = page()); y += LH * 0.6; }
    g.fillStyle = "#111"; g.font = `400 30px ${BODY}`; g.fillText(T.regards, M, y); y += 14;
    if (sig) { const sc = Math.min(420 / sig.width, SH / sig.height), w = sig.width * sc, h = sig.height * sc; const op = g.globalCompositeOperation; g.globalCompositeOperation = "multiply"; g.drawImage(sig, M, y + (SH - h) / 2, w, h); g.globalCompositeOperation = op; }
    y += SH + LH * 0.75;
    for (const [t, f] of rows) { g.font = f; g.fillStyle = "#111"; g.fillText(t, M, y); y += LH * 0.95; }
  }
  return pages;
}
