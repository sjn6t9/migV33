// Office documents › Letter Pad: the office's letter pad as an A4 page (logo left, office names in the middle, QR code with the pad number
// right, the logo as a watermark), with the letter written on it, ready to print or save as PDF
import { drawQR } from "./qr.js";
import { loadImg } from "./bhcLetter.js";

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
function wrap(g, text, max) {
  const out = [];
  for (const para of String(text || "").split(/\r?\n/)) {
    if (!para.trim()) { out.push(""); continue; }
    let line = "";
    for (const w of para.split(/(\s+)/)) {
      const t = line + w;
      if (g.measureText(t.trimEnd()).width > max && line.trim()) { out.push(line.trimEnd()); line = w.trimStart(); } else line = t;
    }
    out.push(line.trimEnd());
  }
  return out;
}

/** draw the pad (and the letter on it); returns the A4 pages as canvases */
export async function drawLetterPad(c, letter = {}, { base = "", preview = false } = {}) {
  await fontsReady();
  const logo = await loadImg(c.logo?.data || "/brand/logo-w640.webp?v=2");
  const pages = [];
  const page = () => {
    const cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; const g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, PW, PH);
    // watermark: the logo in the middle of the page
    if (logo && c.mark > 0) { const w = 980, h = w * logo.height / logo.width; g.globalAlpha = Math.min(0.3, c.mark / 100); g.drawImage(logo, (PW - w) / 2, (PH - h) / 2 + 60, w, h); g.globalAlpha = 1; }
    // header: logo left, QR right, names in the middle
    const top = 70, hh = 300, qr = 205, qx = PW - M - qr;
    if (logo) { const lh = 190, lw = Math.min(300, lh * logo.width / logo.height); g.drawImage(logo, M, top + 30, lw, lw * logo.height / logo.width); }
    drawQR(g, lpQrText(c, letter.no, base), qx, top + 18, qr, "#111");
    g.textAlign = "center"; g.fillStyle = "#222"; g.font = `600 22px ${EN}`; g.fillText("Letter Pad No.", qx + qr / 2, top + qr + 44);
    g.fillStyle = c.color2; fit(g, letter.no || (preview ? "XX-LP-000000-XXXX" : ""), EN, 25, qr + 50, "800"); g.fillText(letter.no || (preview ? "XX-LP-000000-XXXX" : ""), qx + qr / 2, top + qr + 76);
    const cx = PW / 2, mw = PW - 2 * (M + 330);
    g.fillStyle = c.color1; fit(g, c.nameEn, EN, 58, mw, "800"); g.fillText(c.nameEn, cx, top + 78);
    g.fillStyle = c.color2; fit(g, c.nameBn, BN, 44, mw, "700"); g.fillText(c.nameBn, cx, top + 136);
    g.fillStyle = "#222"; fit(g, c.licence, EN, 27, mw, "700"); g.fillText(c.licence, cx, top + 184);
    const contact = [c.phone && `Mobile: ${c.phone}`, c.email && `Email: ${c.email}`, c.site && `Web: ${c.site}`].filter(Boolean).join("   |   ");
    g.fillStyle = "#333"; fit(g, contact, EN, 25, mw + 120, "500"); g.fillText(contact, cx, top + 228);
    fit(g, c.address, BODY, 25, mw + 120, "400"); g.fillText(c.address, cx, top + 266);
    // lines under the header, and the footer
    const ly = top + hh + 20; g.fillStyle = c.color1; g.fillRect(M, ly, PW - 2 * M, 7); g.fillStyle = c.color2; g.fillRect(M, ly + 11, PW - 2 * M, 3);
    g.fillStyle = c.color2; g.fillRect(M, PH - 130, PW - 2 * M, 3); g.fillStyle = c.color1; g.fillRect(M, PH - 123, PW - 2 * M, 7);
    g.fillStyle = "#555"; g.font = `500 22px ${BODY}`;
    const foot = c.footer || [c.site, c.email].filter(Boolean).join("  •  ");
    g.fillText(foot, cx, PH - 80);
    g.textAlign = "left";
    pages.push(cv); return { g, y: ly + 70 };
  };
  let { g, y } = page();
  if (letter.blank) return pages;
  const W = PW - 2 * M, LH = 46, BOTTOM = PH - 180;
  // Ref and date
  g.fillStyle = "#111"; g.font = `500 30px ${BODY}`;
  if (letter.ref) g.fillText(`Ref: ${letter.ref}`, M, y);
  if (letter.date) { const d = new Date(letter.date + "T12:00:00Z"), t = `Date: ${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`; g.textAlign = "right"; g.fillText(t, PW - M, y); g.textAlign = "left"; }
  if (letter.ref || letter.date) y += LH * 1.6;
  const lines = (text, font) => { g.font = font; return wrap(g, text, W); };
  const put = (ls, font, gap = 0) => { for (const l of ls) { if (y > BOTTOM) { ({ g, y } = page()); } g.font = font; g.fillStyle = "#111"; g.fillText(l, M, y); y += LH; } y += gap; };
  if (letter.to) put(lines(letter.to, `400 30px ${BODY}`), `400 30px ${BODY}`, LH * 0.6);
  if (letter.subject) { const f = `700 31px ${BODY}`; const ls = lines(`Subject: ${letter.subject}`, f); put(ls, f, LH * 0.6); }
  if (letter.body) put(lines(letter.body, `400 30px ${BODY}`), `400 30px ${BODY}`);
  return pages;
}
