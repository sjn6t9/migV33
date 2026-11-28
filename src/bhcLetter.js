/* The letter to the Bangladesh High Commission for Fiji visa verification, drawn page by page on the agency's pad:
   the addressee, subject, the request, the table of workers (companies spanning their workers' rows), the closing,
   the copy to BMET and the signature. A4 at 200 dpi. */
const PW = 1654, PH = 2339, L = 171, R = 1491, TOP = 330, BOTTOM = 2075;
const SERIF = '"Times New Roman", Tinos, "Liberation Serif", Times, serif', SANS = 'Calibri, Carlito, "Segoe UI", Arial, sans-serif';
const ONES = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
export function words(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
  if (n < 1000) return ONES[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " and " + words(n % 100) : "");
  return String(n);
}
const COLS = [L, 251, 645, 787, 958, R]; // SL | Worker Name | Passport No. | Visa (WP No.) | Company Name & Address
const coKey = c => `${(c?.name || "").trim().toLowerCase()}|${(c?.address || "").trim().toLowerCase()}`;

function wrap(g, text, w) { // lines of text that fit the width
  const out = [];
  for (const para of String(text || "").split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const t = line ? line + " " + word : word;
      if (g.measureText(t).width <= w || !line) line = t; else { out.push(line); line = word; }
    }
    out.push(line);
  }
  return out;
}
// a justified paragraph (the last line left), first line indented
function para(g, text, x, y, w, lh, indent = 0) {
  const ws = String(text).split(/\s+/).filter(Boolean); let line = [], first = true;
  const flush = last => {
    const x0 = x + (first ? indent : 0), avail = w - (first ? indent : 0), widths = line.map(t => g.measureText(t).width), tot = widths.reduce((a, b) => a + b, 0);
    const gap = !last && line.length > 1 ? (avail - tot) / (line.length - 1) : g.measureText(" ").width;
    let cx = x0; line.forEach((t, i) => { g.fillText(t, cx, y); cx += widths[i] + gap; });
    y += lh; line = []; first = false;
  };
  for (const t of ws) {
    const test = [...line, t].join(" "), avail = w - (first ? indent : 0);
    if (line.length && g.measureText(test).width > avail) flush(false);
    line.push(t);
  }
  if (line.length) flush(true);
  return y;
}
const coLines = c => [["Company: ", c.name], ["Address: ", c.address], ["E-Mail: ", c.email], ["Phone: ", c.phone]].filter(([, v]) => v && String(v).trim());

export async function drawBhcLetter({ settings: S = {}, items = [], date = new Date() }, { letterhead, signature } = {}) {
  const pages = [];
  const page = () => { const c = document.createElement("canvas"); c.width = PW; c.height = PH; const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, PW, PH); if (letterhead) g.drawImage(letterhead, 0, 0, PW, PH);
    g.fillStyle = "#111"; g.textBaseline = "alphabetic"; pages.push(c); return g; };
  let g = page(), y = TOP + 26;
  const d = date instanceof Date ? date : new Date(date), dd = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  // addressee and date
  g.font = `33px ${SERIF}`; g.fillText("To,", L, y); g.textAlign = "right"; g.fillText(`Date : ${dd}`, R, y); g.textAlign = "left"; y += 38;
  for (const t of String(S.to || "").split("\n")) { g.fillText(t, L, y); y += 38; }
  y += 18; g.fillText("Subject: ", L, y); const sw = g.measureText("Subject: ").width; g.font = `bold 33px ${SERIF}`; g.fillText(S.subject || "Fiji visa verification.", L + sw + 8, y);
  y += 62; g.font = `33px ${SERIF}`; g.fillText("Dear Sir,", L, y); y += 52;
  const n = items.length;
  y = para(g, `This is for your kind notice that the ${n} (${words(n)}) work permit were issued by Fiji Immigration department for working purposes in Fiji, In order to ensure safe, orderly and regular migration, BMET thinks to be justified those work permit. Solicits your kind cooperation in this regard.`, L, y, R - L, 36, 116);
  y += 6;

  // the table: rows of workers; a company's cell spans its workers (one after another)
  const groups = []; items.forEach((it, i) => { const k = coKey(it.company), gp = groups[groups.length - 1]; if (gp && gp.k === k) gp.rows.push(i); else groups.push({ k, co: it.company || {}, rows: [i] }); });
  const ROW = 38, HEAD = 40, CF = 24, CLH = 29;
  g.font = `${CF}px ${SANS}`;
  const coWidth = COLS[5] - COLS[4] - 16;
  for (const gp of groups) { // the company text and the rows' heights
    const lines = []; for (const [lab, val] of coLines(gp.co)) { g.font = `bold ${CF}px ${SANS}`; const lw = g.measureText(lab).width; g.font = `${CF}px ${SANS}`;
      wrap(g, val, coWidth - lw).forEach((t, i) => lines.push({ lab: i ? "" : lab, lw, t })); }
    gp.lines = lines; const need = lines.length * CLH + 14, have = gp.rows.length * ROW;
    gp.rowH = Math.max(ROW, Math.ceil(need / gp.rows.length)); gp.h = gp.rowH * gp.rows.length; if (have >= need) gp.rowH = ROW, gp.h = have;
  }
  const head = () => {
    g.fillStyle = "#d9d9d9"; g.fillRect(COLS[0], y, R - L, HEAD); g.fillStyle = "#111"; g.font = `bold ${CF}px ${SANS}`; g.textAlign = "center";
    ["SL", "Worker Name", "Passport No.", "Visa (WP No.)", "Company Name & Address"].forEach((t, i) => g.fillText(t, (COLS[i] + COLS[i + 1]) / 2, y + 28));
    g.textAlign = "left"; g.strokeStyle = "#222"; g.lineWidth = 1.6; g.strokeRect(L, y, R - L, HEAD); for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(COLS[i], y); g.lineTo(COLS[i], y + HEAD); g.stroke(); }
    y += HEAD;
  };
  head();
  for (const gp of groups) {
    let rows = gp.rows.slice();
    while (rows.length) {
      // a company's workers stay together on one page when they fit on a page of their own
      const need = gp.lines.length * CLH + 14, fresh = BOTTOM - TOP - HEAD;
      if (rows.length * gp.rowH > BOTTOM - y && rows.length * gp.rowH <= fresh && y > TOP + HEAD + 1) { g = page(); y = TOP; head(); continue; }
      let take = Math.min(rows.length, Math.max(0, Math.floor((BOTTOM - y) / ROW)));
      if (!take) { g = page(); y = TOP; head(); continue; }
      // a part of a company split over pages still has room for the company whole
      while (take > 1 && take * Math.max(ROW, Math.ceil(need / take), take === rows.length ? gp.rowH : 0) > BOTTOM - y) take--;
      gp.rowH = Math.max(ROW, Math.ceil(need / take), take === rows.length ? gp.rowH : 0);
      const part = rows.slice(0, take), top = y;
      g.strokeStyle = "#222"; g.lineWidth = 1.6;
      for (const i of part) {
        const it = items[i]; g.font = `${CF}px ${SANS}`; g.fillText(`${i + 1}.`, COLS[0] + 10, y + gp.rowH / 2 + 8);
        g.font = `bold ${CF}px ${SANS}`; const nm = String(it.name || "").toUpperCase(); let z = CF; while (z > 16 && g.measureText(nm).width > COLS[2] - COLS[1] - 16) { z--; g.font = `bold ${z}px ${SANS}`; }
        g.fillText(nm, COLS[1] + 10, y + gp.rowH / 2 + 8); g.font = `bold ${CF}px ${SANS}`;
        g.fillText(it.passport || "", COLS[2] + 10, y + gp.rowH / 2 + 8); g.fillText(String(it.wp || "").toUpperCase(), COLS[3] + 10, y + gp.rowH / 2 + 8);
        g.beginPath(); g.moveTo(COLS[0], y + gp.rowH); g.lineTo(COLS[4], y + gp.rowH); g.stroke();
        y += gp.rowH;
      }
      // the company, centred in the rows it spans
      const ch = y - top, th = gp.lines.length * CLH; let ty = top + (ch - th) / 2 + CLH - 7;
      for (const ln of gp.lines) { if (ln.lab) { g.font = `bold ${CF}px ${SANS}`; g.fillText(ln.lab, COLS[4] + 10, ty); } g.font = `${CF}px ${SANS}`; g.fillText(ln.t, COLS[4] + 10 + ln.lw, ty); ty += CLH; }
      g.strokeRect(L, top, R - L, ch); for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(COLS[k], top); g.lineTo(COLS[k], y); g.stroke(); }
      rows = rows.slice(take);
      if (rows.length) { g = page(); y = TOP; head(); }
    }
  }
  // closing, the copy to BMET and the signature
  const sigLines = String(S.signer || "").split("\n").filter(Boolean), ccLines = String(S.cc || "").split("\n").filter(Boolean);
  const tail = 44 + 110 + Math.max(ccLines.length * 34 + 40, sigLines.length * 34 + 150);
  if (y + tail > BOTTOM + 60) { g = page(); y = TOP; }
  g.font = `33px ${SERIF}`; y += 48; g.fillText("Under the above circumstances, may I, request you to attest the working visas corresponding to a company of Fiji.", L + 40, y, R - L - 40);
  y += 96; g.fillText("Enclosure: As Stated", L + 40, y); const cx = R - 330; g.textAlign = "center"; g.fillText("With best regards,", cx, y); g.textAlign = "left";
  let yl = y + 92; g.font = `30px ${SERIF}`; for (const t of ccLines) { g.fillText(t, L + 40, yl); yl += 34; }
  const sy = y + 40; if (signature) { const sh = 120, sw2 = sh * (signature.width / signature.height); g.drawImage(signature, cx - sw2 / 2, sy, sw2, sh); }
  let yr = sy + 158; g.textAlign = "center"; for (const t of sigLines) { g.fillText(t, cx, yr); yr += 34; } g.textAlign = "left";
  return pages;
}
export const loadImg = src => new Promise(res => { if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
