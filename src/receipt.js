// Money receipts: drawn on a canvas (A5 landscape, 1600 × 1131 px) and saved as PNG, PDF or Excel (.xlsx).
// PDF and Excel files are written here directly, with no extra libraries.
import { drawQR } from "./qr.js";
import { store } from "./store.js";

const W = 1600, H = 1131;
let GREEN = "#006a4e", DEEP = "#004d38", RED = "#d01c32", INK = "#14231d", MUTED = "#5b6b64", LINE = "#cfdad5", TINT = "#eef6f2";
/* colours of each agency: a receipt keeps the colours of the agency that issued it, whichever program draws it */
const PAL = {
  aho: ["#0e7d8b", "#0b5f68", "#d9822b", "#10222b", "#5f7680", "#cddde2", "#eaf5f7"],
  mam: ["#006a4e", "#004d38", "#d01c32", "#14231d", "#5b6b64", "#cfdad5", "#eef6f2"],
};
function usePal(ag) { const p = PAL[ag]; if (p) [GREEN, DEEP, RED, INK, MUTED, LINE, TINT] = p; }

const F = "Inter, 'Noto Sans Bengali', 'Noto Kufi Arabic', Hind, Arial, sans-serif";
export const TAGLINE = "Government Licensed Recruiting Agency • Recruiting Licence Number: RL1217";
export const OFFICE = { name: "MAM & MAM OVERSEAS LTD.", site: "www.mamandmam.bd", email: "info@mamandmam.bd", licence: "RL 1217" };

/* ---------- amount in words (Bangladeshi system: crore, lakh, thousand) ---------- */
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = n => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""));
const three = n => [n >= 100 ? ONES[Math.floor(n / 100)] + " Hundred" : "", two(n % 100)].filter(Boolean).join(" ");
function intWords(n) {
  if (n === 0) return "Zero";
  const parts = []; const crore = Math.floor(n / 1e7); n %= 1e7;
  if (crore) parts.push(intWords(crore) + " Crore");
  const lakh = Math.floor(n / 1e5); n %= 1e5; if (lakh) parts.push(two(lakh) + " Lakh");
  const th = Math.floor(n / 1000); n %= 1000; if (th) parts.push(two(th) + " Thousand");
  if (n) parts.push(three(n));
  return parts.join(" ");
}
export function takaWords(amount) {
  const a = Math.round(Number(amount || 0) * 100); const tk = Math.floor(a / 100), ps = a % 100;
  return `Taka ${intWords(tk)}${ps ? ` and ${two(ps)} Paisa` : ""} Only`;
}
export const payText = r => [r.method, r.channel].filter(Boolean).join(" · ") + (r.ref ? ` · ${r.method === "Cheque" ? "Cheque No. " : ""}${r.ref}` : "");
/** balance lines for the receipt: agent account (due / advance) or the payer's set price */
export function balLines(b) {
  if (!b) return null;
  const end = b.after > 0 ? [b.kind === "agent" ? "New due" : "Due", b.after] : b.after < 0 ? ["Advance", -b.after] : ["Fully paid", 0];
  return b.kind === "agent" ? [[b.before >= 0 ? "Previous due" : "Previous advance", Math.abs(b.before)], ["Paid now", b.paid], end]
    : [["Total price", b.price], ["Paid before", b.before], ["Paid now", b.paid], end];
}
export const tk = n => Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const rDate = d => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "");

/* ---------- drawing ---------- */
function loadImg(src) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fitFont(g, text, max, size, weight) { let s = size; g.font = `${weight} ${s}px ${F}`; while (g.measureText(text).width > max && s > 14) { s--; g.font = `${weight} ${s}px ${F}`; } }
function clip(g, text, max) { if (g.measureText(text).width <= max) return text; let t = text; while (t.length > 1 && g.measureText(t + "…").width > max) t = t.slice(0, -1); return t + "…"; }
function wrap(g, text, max) { const out = []; let line = ""; for (const w of String(text).split(/\s+/)) { const t = line ? line + " " + w : w; if (g.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }

async function fontsReady() {
  if (!document.fonts?.load) return;
  await Promise.race([Promise.all(["800 40px Inter", "700 30px Inter", "500 30px Inter", "600 30px 'Noto Sans Bengali'"].map(f => document.fonts.load(f, "MAM বাংলা").catch(() => null))), new Promise(r => setTimeout(r, 2000))]);
}

/** the agency that made a record (shared back office of MAM and AL-HAQQ): name, licence, contacts, logo, website */
export function brandOf(rec, settings = {}) {
  const S = store.S || {}, own = S.agency || "mam", ag = rec?.agency || S.defaultAgency || own, b = ag !== own && S.brands?.[ag];
  usePal(b ? ag : own);
  if (!b) return { name: OFFICE.name, tagline: TAGLINE, site: OFFICE.site, email: settings.email || OFFICE.email, address: settings.address || "", phone: settings.phone || "", logo: "/brand/logo-w320.webp?v=2", base: window.__SITE__?.main || location.origin };
  return { name: b.name, tagline: b.tagline, site: b.site, email: b.email, address: b.address || "", phone: b.phone || "", logo: b.logo, base: b.verify };
}
export const receiptUrl = r => r.token ? `${brandOf(r).base.replace(/\/$/, "")}/r/${r.token}` : "";
/** Draw receipt `r` (from the server) with the office details in `settings`. Returns a canvas. */
export async function drawReceipt(r, settings = {}) {
  const B = brandOf(r, settings);
  await fontsReady();
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const [logo, sigR, sigA] = await Promise.all([loadImg(B.logo), r.received?.sigUrl ? loadImg(r.received.sigUrl) : null, r.approved?.sigUrl ? loadImg(r.approved.sigUrl) : null]);
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);

  // faint logo behind the details
  if (logo) { g.globalAlpha = .05; const lw = 640, lh = lw * logo.height / logo.width; g.drawImage(logo, (W - lw) / 2, 330 + (560 - lh) / 2, lw, lh); g.globalAlpha = 1; }

  // header band
  const hb = g.createLinearGradient(0, 0, W, 230); hb.addColorStop(0, GREEN); hb.addColorStop(1, DEEP); g.fillStyle = hb; g.fillRect(0, 0, W, 230);
  g.globalAlpha = .07; g.fillStyle = "#fff"; g.beginPath(); g.arc(W - 120, 20, 220, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
  g.fillStyle = RED; g.fillRect(0, 230, W, 8);
  rr(g, 56, 40, 236, 150, 22); g.fillStyle = "#fff"; g.fill();
  if (logo) { const lh = 136, lw = Math.min(222, lh * logo.width / logo.height); g.drawImage(logo, 56 + (236 - lw) / 2, 47, lw, lh); }
  g.fillStyle = "#fff"; g.textAlign = "left";
  fitFont(g, B.name, 820, 52, 800); g.fillText(B.name, 326, 98);
  fitFont(g, B.tagline, 870, 25, 500); g.globalAlpha = .93; g.fillText(B.tagline, 326, 138); g.globalAlpha = 1;
  g.font = `500 21px ${F}`; g.globalAlpha = .85;
  const contact = [B.address, B.phone].filter(Boolean).join("  ·  ");
  if (contact) g.fillText(clip(g, contact, 880), 326, 174);
  g.fillText(`${B.site}  ·  ${B.email}`, 326, 204); g.globalAlpha = 1;
  // title pill
  rr(g, W - 376, 78, 320, 74, 37); g.fillStyle = "#fff"; g.fill();
  g.fillStyle = RED; g.textAlign = "center"; g.font = `800 32px ${F}`; g.fillText(r.kind === "due" ? "DUE RECEIPT" : "MONEY RECEIPT", W - 216, 127);

  // receipt no. and date
  g.textAlign = "left"; g.fillStyle = MUTED; g.font = `600 22px ${F}`; g.fillText("Receipt No.", 70, 300);
  g.fillStyle = INK; g.font = `800 34px ${F}`; g.fillText(r.no, 70, 342);
  g.textAlign = "right"; g.fillStyle = MUTED; g.font = `600 22px ${F}`; g.fillText("Date", W - 70, 300);
  g.fillStyle = INK; g.font = `800 34px ${F}`; g.fillText(rDate(r.date), W - 70, 342);
  g.fillStyle = LINE; g.fillRect(70, 368, W - 140, 2);

  // details
  const p = r.payer || {};
  const field = (label, value, x, y, w) => {
    g.textAlign = "left"; g.fillStyle = MUTED; g.font = `600 21px ${F}`; g.fillText(label, x, y);
    g.fillStyle = INK; fitFont(g, value || "—", w, 30, 600); g.fillText(clip(g, value || "—", w), x, y + 40);
    g.strokeStyle = LINE; g.setLineDash([3, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 56); g.lineTo(x + w, y + 56); g.stroke(); g.setLineDash([]);
  };
  const L = 70, CW = (W - 140 - 50) / 2, R2 = L + CW + 50;
  field(r.kind === "due" ? "Due from" : "Received with thanks from", p.name, L, 420, W - 140);
  field("Passport No.", p.passport, L, 520, CW); field("Mobile", p.mobile, R2, 520, CW);
  field("Email", p.email, L, 620, CW); field("Agent", p.agent, R2, 620, CW);
  r.kind === "due" ? field("Details", r.purpose, L, 720, W - 140) : field("Purpose of payment", r.purpose, L, 720, CW); if (r.kind !== "due") field("Payment method" + (r.ref ? (r.method === "Mobile banking" ? " · Transaction ID" : r.method === "Cheque" ? " · Cheque No." : " · Transaction / Ref No.") : ""), [r.method, r.channel, r.ref].filter(Boolean).join(" · "), R2, 720, CW);

  // amount in words (+ balance) + amount box
  const bl = r.status === "approved" ? balLines(r.balance) : null, ww = bl ? 560 : 960;
  rr(g, L, 812, ww, 96, 14); g.fillStyle = TINT; g.fill();
  g.fillStyle = MUTED; g.font = `600 20px ${F}`; g.fillText("Amount in words", L + 24, 846);
  g.fillStyle = GREEN; g.font = `700 26px ${F}`; let wl = wrap(g, takaWords(r.amount), ww - 50);
  if (wl.length > 1) { g.font = `700 20px ${F}`; wl = wrap(g, takaWords(r.amount), ww - 50).slice(0, 2); }
  wl.forEach((t, i) => g.fillText(t, L + 24, (wl.length > 1 ? 872 : 884) + i * 24));
  if (bl) { // balance after this payment
    const x0 = L + ww + 20, w0 = 1050 - x0, rowH = bl.length > 3 ? 21 : 27;
    rr(g, x0, 812, w0, 96, 14); g.strokeStyle = LINE; g.lineWidth = 2; g.stroke();
    bl.forEach(([lab, v], i) => {
      const y = 812 + 14 + (96 - 28 - rowH * bl.length) / 2 + rowH * (i + 1) - 4, last = i === bl.length - 1;
      g.textAlign = "left"; g.fillStyle = last ? (lab === "Advance" || lab === "Fully paid" ? GREEN : RED) : MUTED; g.font = `${last ? 800 : 600} ${bl.length > 3 ? 17 : 19}px ${F}`; g.fillText(lab, x0 + 18, y);
      g.textAlign = "right"; g.fillStyle = last ? g.fillStyle : INK; g.fillText(tk(v), x0 + w0 - 18, y);
    });
    g.textAlign = "left";
  }
  const bx = 1070, bw = W - 70 - bx;
  rr(g, bx, 812, bw, 96, 14); g.fillStyle = r.kind === "due" ? RED : GREEN; g.fill();
  g.fillStyle = "#fff"; g.textAlign = "left"; g.font = `600 20px ${F}`; g.globalAlpha = .9; g.fillText(r.kind === "due" ? "Amount due (BDT)" : "Amount (BDT)", bx + 24, 846); g.globalAlpha = 1;
  g.textAlign = "right"; fitFont(g, tk(r.amount), bw - 48, 40, 800); g.fillText(tk(r.amount), bx + bw - 24, 892);

  // note
  g.textAlign = "left";
  if (r.note) { g.fillStyle = MUTED; g.font = `500 20px ${F}`; g.fillText(clip(g, "Note: " + r.note, 960), L, 944); }

  // QR code: opens this receipt on the website, so anyone can check it
  const url = receiptUrl(r);
  if (url) { drawQR(g, url, W / 2 - 62, 924, 124, INK); g.textAlign = "center"; g.fillStyle = MUTED; g.font = `600 15px ${F}`; g.fillText("Scan to verify", W / 2, 1066); }
  const sig = (x, label, s, img) => {
    if (img) { const mh = 84, mw = 300, k = Math.min(mw / img.width, mh / img.height); const w = img.width * k, h = img.height * k; g.drawImage(img, x + 190 - w / 2, 1018 - h, w, h); }
    g.fillStyle = INK; g.fillRect(x, 1022, 380, 2); g.textAlign = "center";
    if (s?.name) { g.font = `700 21px ${F}`; g.fillText(clip(g, s.name + (s.title ? ", " + s.title : ""), 380), x + 190, 1047); }
    g.fillStyle = MUTED; g.font = `600 17px ${F}`; g.fillText(label, x + 190, 1071);
  };
  sig(L, r.kind === "due" ? "Prepared by" : "Received by", r.received, sigR); sig(W - 70 - 380, "Authorized signature", r.approved, sigA);

  // footer
  g.fillStyle = GREEN; g.fillRect(0, H - 44, W, 44);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `500 19px ${F}`;
  g.fillText(r.kind === "due" ? `Due receipt · not a payment · ${B.name} · ${B.site}` : `Computer generated receipt · ${B.name} · ${B.site}`, W / 2, H - 15);

  const stamp = r.void ? ["CANCELLED", RED] : r.status !== "approved" ? ["NOT APPROVED YET", "#c98e1e"] : null;
  if (stamp) {
    g.save(); g.translate(W / 2, 640); g.rotate(-0.22); g.globalAlpha = .85; g.strokeStyle = stamp[1]; g.lineWidth = 10; g.font = `800 ${r.void ? 96 : 76}px ${F}`;
    const tw = g.measureText(stamp[0]).width + 120; rr(g, -tw / 2, -80, tw, 160, 24); g.stroke(); g.fillStyle = stamp[1]; g.textAlign = "center"; g.fillText(stamp[0], 0, r.void ? 34 : 27); g.restore();
  }
  return c;
}

/* ---------- saving ---------- */
function save(blob, name) { const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
const enc = new TextEncoder();

export async function receiptPng(r, settings) { const c = await drawReceipt(r, settings); save(await new Promise(res => c.toBlob(res, "image/png")), `${r.no}.png`); }

/** One-page PDF (A5 landscape) holding the receipt as a JPEG image. */
export async function receiptPdf(r, settings) { save(await receiptPdfBlob(r, settings), `${r.no}.pdf`); }
export async function receiptPdfBlob(r, settings) { return pdfFromCanvases([await drawReceipt(r, settings)], 595.28, 419.53, `${r.kind === "due" ? "Due receipt" : "Money receipt"} ${r.no}`); }

/** A PDF with one page per canvas (each page is the canvas as a JPEG), page size in points. */
export async function pdfFromCanvases(canvases, pw, ph, title = "") {
  const jpgs = await Promise.all(canvases.map(async c => new Uint8Array(await (await new Promise(res => c.toBlob(res, "image/jpeg", .92))).arrayBuffer())));
  const parts = [], offs = []; let len = 0; const n = canvases.length;
  const push = x => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (k, body) => { offs[k] = len; push(`${k} 0 obj\n`); body(); push("\nendobj\n"); };
  // objects: 1 catalog, 2 pages, 3 info, then per page i: page 4+3i, content 5+3i, image 6+3i
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => push(`<< /Type /Pages /Kids [${canvases.map((_, i) => `${4 + 3 * i} 0 R`).join(" ")}] /Count ${n} >>`));
  obj(3, () => push(`<< /Title (${String(title).replace(/[()\\]/g, "").replace(/[^\x20-\x7e]/g, "")}) /Producer (${OFFICE.site}) >>`));
  const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
  canvases.forEach((c, i) => {
    const pg = 4 + 3 * i;
    obj(pg, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${pg + 2} 0 R >> >> /Contents ${pg + 1} 0 R >>`));
    obj(pg + 1, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    obj(pg + 2, () => { push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgs[i].length} >>\nstream\n`); push(jpgs[i]); push("\nendstream"); });
  });
  const total = 4 + 3 * n, xref = len;
  push(`xref\n0 ${total}\n0000000000 65535 f \n${Array.from({ length: total - 1 }, (_, k) => String(offs[k + 1]).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}
export function saveBlob(blob, name) { save(blob, name); }
export { loadImg, rr, fitFont, clip, fontsReady, F as FONT, GREEN, DEEP, RED, INK, MUTED, LINE, TINT };

/* ---- Excel: a minimal .xlsx (zip, stored) with inline strings ---- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function zip(files, type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
  const parts = [], central = []; let off = 0;
  const u16 = n => [n & 255, (n >> 8) & 255], u32 = n => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];
  for (const [name, text] of files) {
    const nb = enc.encode(name), data = text instanceof Uint8Array ? text : enc.encode(text), crc = crc32(data);
    const head = [...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nb.length), ...u16(0)];
    parts.push(new Uint8Array([0x50, 0x4b, 3, 4, ...head]), nb, data);
    central.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...head, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nb);
    off += 30 + nb.length + data.length;
  }
  const csize = central.reduce((s, b) => s + b.length, 0);
  return new Blob([...parts, ...central, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(csize), ...u32(off), 0, 0])], { type });
}
const x = s => String(s ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
const col = i => { let s = ""; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
/** rows: arrays of cells; a cell is a string, a number, or { v, s } with style 1 = bold, 2 = money, 3 = bold title, 4 = bold money */
const sheetXml = (rows, widths = []) => {
  const body = rows.map((row, ri) => `<row r="${ri + 1}">${row.map((cell, ci) => {
    if (cell === null || cell === undefined || cell === "") return "";
    const c = typeof cell === "object" ? cell : { v: cell }, ref = col(ci) + (ri + 1), st = c.s ? ` s="${c.s}"` : "";
    return typeof c.v === "number" ? `<c r="${ref}"${st}><v>${c.v}</v></c>` : `<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${x(c.v)}</t></is></c>`;
  }).join("")}</row>`).join("");
  const cols = widths.length ? `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` : "";
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${cols}<sheetData>${body}</sheetData></worksheet>`;
};
/** a workbook of one or more sheets: [{ name, rows, widths }] → Blob (.xlsx). Sheet names are made unique and at most 31 characters. */
export function book(sheets) {
  const used = new Set(), names = sheets.map(sh => { const b = String(sh.name || "Sheet").replace(/[\\/?*:[\]]/g, " ").replace(/\s+/g, " ").trim().slice(0, 31) || "Sheet"; let n = b, k = 2;
    while (used.has(n.toLowerCase())) n = `${b.slice(0, 31 - String(k).length - 1)} ${k++}`; used.add(n.toLowerCase()); return n; });
  const N = sheets.length, seq = Array.from({ length: N }, (_, i) => i + 1);
  return zip([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${seq.map(i => `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${seq.map(i => `<sheet name="${x(names[i - 1])}" sheetId="${i}" r:id="rId${i}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${seq.map(i => `<Relationship Id="rId${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`).join("")}<Relationship Id="rId${N + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="15"/><color rgb="FF006A4E"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...sheets.map((sh, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(sh.rows, sh.widths)])
  ]);
}
export function xlsx(sheetName, rows, widths = [], filename = "export.xlsx") { save(book([{ name: sheetName, rows, widths }]), filename); }

const signer = s => s ? s.name + (s.title ? `, ${s.title}` : "") : "";
export function receiptXlsx(r, settings = {}) {
  const B = brandOf(r, settings);
  const p = r.payer || {};
  xlsx(r.no, [
    [{ v: B.name, s: 3 }], [B.tagline], [[B.address, B.phone, B.site].filter(Boolean).join(" · ")], [],
    [{ v: "MONEY RECEIPT", s: 3 }], [{ v: "Receipt No.", s: 1 }, r.no], [{ v: "Date", s: 1 }, rDate(r.date)], [],
    [{ v: "Received with thanks from", s: 1 }, p.name], [{ v: "Passport No.", s: 1 }, p.passport], [{ v: "Mobile", s: 1 }, p.mobile], [{ v: "Email", s: 1 }, p.email], [{ v: "Agent", s: 1 }, p.agent], [],
    [{ v: "Purpose of payment", s: 1 }, r.purpose], [{ v: "Payment method", s: 1 }, r.method], [{ v: r.method === "Mobile banking" ? "Mobile banking service" : "Bank", s: 1 }, r.channel], [{ v: "Transaction / Ref No.", s: 1 }, r.ref],
    [{ v: "Amount (BDT)", s: 1 }, { v: r.amount, s: 4 }], [{ v: "Amount in words", s: 1 }, takaWords(r.amount)], [{ v: "Note", s: 1 }, r.note],
    ...(balLines(r.balance) || []).map(([l, v], i, a) => [{ v: l, s: 1 }, { v, s: i === a.length - 1 ? 4 : 2 }]),
    [{ v: "Received by", s: 1 }, signer(r.received)], [{ v: "Authorized signature", s: 1 }, signer(r.approved)], [{ v: "Verify online", s: 1 }, receiptUrl(r)],
    ...(r.void ? [[], [{ v: "Status", s: 1 }, `CANCELLED${r.void.reason ? " · " + r.void.reason : ""}`]] : [])
  ], [28, 60], `${r.no}.xlsx`);
}

/** A list of receipts (e.g. the current search) as one Excel sheet. */
export function receiptsXlsx(list, title = "Money receipts") { const sh = receiptsSheet(list, title); xlsx(sh.name, sh.rows, sh.widths, `money-receipts-${new Date().toISOString().slice(0, 10)}.xlsx`); }
export function receiptsSheet(list, title = "Money receipts") {
  const head = ["Receipt No.", "Date", "Name", "Passport No.", "Mobile", "Email", "Agent", "Purpose", "Method", "Bank / service", "Ref No.", "Amount (BDT)", "Due after (BDT)", "Received by", "Approved by", "Status"].map(v => ({ v, s: 1 }));
  const live = list.filter(r => !r.void && r.status === "approved");
  return { name: "Receipts", rows: [[{ v: `${OFFICE.name} · ${title}`, s: 3 }], [], head,
    ...list.map(r => [r.no, r.date, r.payer?.name, r.payer?.passport, r.payer?.mobile, r.payer?.email, r.payer?.agent, r.purpose, r.method, r.channel, r.ref, { v: r.amount, s: 2 }, r.balance ? { v: r.balance.after, s: 2 } : "", signer(r.received), signer(r.approved), r.void ? "Cancelled" : r.status === "approved" ? "Approved" : "Waiting for approval"]),
    [], ["", "", "", "", "", "", "", "", "", "", { v: "Total approved", s: 1 }, { v: live.reduce((s, r) => s + r.amount, 0), s: 4 }]
  ], widths: [15, 12, 24, 15, 15, 24, 20, 24, 14, 22, 16, 15, 15, 22, 22, 18] };
}

/* ---------------- salary payment receipt (A5 landscape, like the money receipt) ---------------- */
export const salaryUrl = p => (p.token ? `${brandOf(p).base.replace(/\/$/, "")}/s/${p.token}` : "");
export const monthName = m => { const [y, mo] = String(m || "").split("-"); return y && mo ? new Date(Date.UTC(+y, +mo - 1, 1)).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }) : ""; };
export async function drawSalary(p, settings = {}) {
  const B = brandOf(p, settings);
  await fontsReady();
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const [logo, sig, rsig] = await Promise.all([loadImg(B.logo), p.by?.sigUrl ? loadImg(p.by.sigUrl) : null, p.recv?.sigUrl ? loadImg(p.recv.sigUrl) : null]);
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  if (logo) { g.globalAlpha = .05; const lw = 640, lh = lw * logo.height / logo.width; g.drawImage(logo, (W - lw) / 2, 330 + (560 - lh) / 2, lw, lh); g.globalAlpha = 1; }
  const hb = g.createLinearGradient(0, 0, W, 230); hb.addColorStop(0, GREEN); hb.addColorStop(1, DEEP); g.fillStyle = hb; g.fillRect(0, 0, W, 230);
  g.fillStyle = RED; g.fillRect(0, 230, W, 8);
  rr(g, 56, 40, 236, 150, 22); g.fillStyle = "#fff"; g.fill();
  if (logo) { const lh = 136, lw = Math.min(222, lh * logo.width / logo.height); g.drawImage(logo, 56 + (236 - lw) / 2, 47, lw, lh); }
  g.fillStyle = "#fff"; g.textAlign = "left"; fitFont(g, B.name, 760, 52, 800); g.fillText(B.name, 326, 98);
  fitFont(g, B.tagline, 800, 25, 500); g.globalAlpha = .93; g.fillText(B.tagline, 326, 138);
  g.font = `500 21px ${F}`; g.globalAlpha = .85; const contact = [B.address, B.phone].filter(Boolean).join("  ·  "); if (contact) g.fillText(clip(g, contact, 800), 326, 174);
  g.fillText(`${B.site}  ·  ${B.email}`, 326, 204); g.globalAlpha = 1;
  rr(g, W - 420, 78, 364, 74, 37); g.fillStyle = "#fff"; g.fill(); g.fillStyle = RED; g.textAlign = "center"; g.font = `800 28px ${F}`; g.fillText("SALARY RECEIPT", W - 238, 126);
  // number, month, date
  g.textAlign = "left"; g.fillStyle = MUTED; g.font = `600 22px ${F}`; g.fillText("Receipt No.", 70, 300); g.fillStyle = INK; g.font = `800 34px ${F}`; g.fillText(p.no, 70, 342);
  const att = p.att && p.att.days?.length ? p.att : null, dd = d => new Date(d + "T00:00:00Z"), short = d => dd(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" });
  const work = att ? att.days.filter(x => x.s !== "H") : [], pres = work.filter(x => x.s === "P").length;
  if (att && p.period === "weekly") {
    // weekly salary: the days since the last salary, between the receipt number and the date
    g.textAlign = "center"; g.fillStyle = MUTED; g.font = `600 20px ${F}`; g.fillText(`Attendance ${short(att.from)} – ${short(att.to)} · ${monthName(p.month)} · present ${pres}/${work.length}`, W / 2, 292);
    const n = att.days.length, cw = Math.min(78, 760 / n), x0 = W / 2 - (cw * n) / 2;
    att.days.forEach((x, i) => {
      const cx = x0 + i * cw + cw / 2, col = x.s === "P" ? "#16a34a" : x.s === "A" ? RED : "#94a3b8";
      rr(g, cx - cw / 2 + 4, 304, cw - 8, 56, 10); g.fillStyle = x.s === "H" ? "#f1f5f9" : x.s === "P" ? "#dcfce7" : "#fee2e2"; g.fill();
      g.fillStyle = INK; g.font = `700 15px ${F}`; g.fillText(dd(x.d).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }) + " " + x.d.slice(8), cx, 324);
      g.fillStyle = col; g.font = `800 20px ${F}`; g.fillText(x.s === "P" ? "✓" : x.s === "A" ? "✕" : "Off", cx, 350);
    });
  } else {
    g.textAlign = "center"; g.fillStyle = MUTED; g.font = `600 22px ${F}`; g.fillText("Salary month", W / 2, 300); g.fillStyle = GREEN; g.font = `800 34px ${F}`; g.fillText(monthName(p.month), W / 2, 342);
  }
  g.textAlign = "right"; g.fillStyle = MUTED; g.font = `600 22px ${F}`; g.fillText("Paid on", W - 70, 300); g.fillStyle = INK; g.font = `800 34px ${F}`; g.fillText(rDate(p.date), W - 70, 342);
  if (att && p.period !== "weekly") {
    // monthly salary: under the date on the right
    const abs = work.filter(x => x.s === "A").map(x => x.d.slice(8));
    g.font = `700 18px ${F}`; g.fillStyle = GREEN; g.fillText(`Present ${pres}/${work.length} days (${short(att.from)} – ${short(att.to)})`, W - 70, 370);
    g.font = `600 16px ${F}`; g.fillStyle = abs.length ? RED : MUTED; g.fillText(clip(g, abs.length ? `Absent: ${abs.join(", ")}` : "No absence", 560), W - 70, 392);
  }
  g.fillStyle = LINE; g.fillRect(70, att ? 400 : 368, W - 140, 2);
  const field = (label, value, x, y, w) => {
    g.textAlign = "left"; g.fillStyle = MUTED; g.font = `600 21px ${F}`; g.fillText(label, x, y);
    g.fillStyle = INK; fitFont(g, value || "—", w, 30, 600); g.fillText(clip(g, value || "—", w), x, y + 40);
    g.strokeStyle = LINE; g.setLineDash([3, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 56); g.lineTo(x + w, y + 56); g.stroke(); g.setLineDash([]);
  };
  const L = 70, CW = 600, R2 = L + CW + 50;
  field("Paid to", p.name, L, 420, CW); field("Designation", p.title || (p.role === "admin" ? "Admin" : "Staff"), L, 520, CW);
  field("Payment method", [p.method, p.channel, p.ref].filter(Boolean).join(" · "), L, 620, CW);
  // salary breakdown box
  const bx = R2, bw = W - 70 - bx; rr(g, bx, 400, bw, 290, 16); g.strokeStyle = LINE; g.lineWidth = 2; g.stroke();
  const rows = [["Salary", tk(p.basic)], ...(p.bonus ? [["Bonus / allowance", "+ " + tk(p.bonus)]] : []), ...(p.deduct ? [["Deduction", "− " + tk(p.deduct)]] : []), ["Net salary", tk(p.net), 1], ...(p.paid !== p.net ? [["Paid now", tk(p.paid), 1]] : [])];
  const due = Math.round((p.net - p.paid) * 100) / 100; if (due) rows.push([due > 0 ? "Still to pay" : "Paid in advance", tk(Math.abs(due)), 2]);
  rows.forEach(([l, v, k], i) => { const y = 448 + i * 48; g.textAlign = "left"; g.fillStyle = k === 2 ? RED : k ? INK : MUTED; g.font = `${k ? 800 : 600} 24px ${F}`; g.fillText(l, bx + 24, y); g.textAlign = "right"; g.fillText(v, bx + bw - 24, y);
    if (k === 1 && i && !rows[i - 1][2]) { g.fillStyle = LINE; g.fillRect(bx + 20, y - 34, bw - 40, 2); } });
  // amount paid + words
  rr(g, L, 712, W - 140, 96, 14); g.fillStyle = TINT; g.fill();
  g.textAlign = "left"; g.fillStyle = MUTED; g.font = `600 20px ${F}`; g.fillText("Amount paid in words", L + 24, 746);
  g.fillStyle = GREEN; g.font = `700 24px ${F}`; g.fillText(clip(g, takaWords(p.paid), 900), L + 24, 784);
  g.textAlign = "right"; g.fillStyle = GREEN; fitFont(g, `BDT ${tk(p.paid)}`, 400, 40, 800); g.fillText(`BDT ${tk(p.paid)}`, W - 70 - 24, 786);
  if (p.note) { g.textAlign = "left"; g.fillStyle = MUTED; g.font = `500 20px ${F}`; g.fillText(clip(g, "Note: " + p.note, 1000), L, 846); }
  // QR + signatures
  const url = salaryUrl(p);
  if (url) { drawQR(g, url, W / 2 - 62, 900, 124, INK); g.textAlign = "center"; g.fillStyle = MUTED; g.font = `600 15px ${F}`; g.fillText("Scan to verify", W / 2, 1042 + 24); }
  const sigLine = (x, label, name, img) => {
    if (img) { const mh = 84, mw = 300, k = Math.min(mw / img.width, mh / img.height); const w = img.width * k, h = img.height * k; g.drawImage(img, x + 190 - w / 2, 1018 - h, w, h); }
    g.fillStyle = INK; g.fillRect(x, 1022, 380, 2); g.textAlign = "center";
    if (name) { g.font = `700 21px ${F}`; g.fillText(clip(g, name, 380), x + 190, 1047); }
    g.fillStyle = MUTED; g.font = `600 17px ${F}`; g.fillText(label, x + 190, 1071);
  };
  sigLine(L, p.status === "received" ? "Received by" : "Received by (not confirmed yet)", p.name, p.status === "received" ? rsig : null); sigLine(W - 70 - 380, "Authorized signature", p.by ? p.by.name + (p.by.title ? ", " + p.by.title : "") : "", sig);
  g.fillStyle = GREEN; g.fillRect(0, H - 44, W, 44); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `500 19px ${F}`;
  g.fillText(`Computer generated salary receipt · ${B.name} · ${B.site}`, W / 2, H - 15);
  const stamp = p.void ? ["CANCELLED", RED, 96] : p.status === "problem" ? ["NOT RECEIVED", RED, 80] : p.status !== "received" ? ["NOT CONFIRMED YET", "#c98e1e", 70] : null;
  if (stamp) { g.save(); g.translate(W / 2, 600); g.rotate(-0.22); g.globalAlpha = .85; g.font = `800 ${stamp[2]}px ${F}`; const tw = g.measureText(stamp[0]).width + 110; g.strokeStyle = stamp[1]; g.lineWidth = 10; rr(g, -tw / 2, -80, tw, 160, 24); g.stroke(); g.fillStyle = stamp[1]; g.textAlign = "center"; g.fillText(stamp[0], 0, stamp[2] * 0.36); g.restore(); }
  return c;
}
export async function salaryPng(p, s) { const c = await drawSalary(p, s); save(await new Promise(res => c.toBlob(res, "image/png")), `${p.no}.png`); }
export async function salaryPdfBlob(p, s) { return pdfFromCanvases([await drawSalary(p, s)], 595.28, 419.53, `Salary receipt ${p.no}`); }
export async function salaryPdf(p, s) { save(await salaryPdfBlob(p, s), `${p.no}.pdf`); }
