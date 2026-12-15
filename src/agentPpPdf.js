// BMET Passport Entry › one agent's passports as a PDF (A4): the agent's details at the top, then each passport with the
// date its BMET clearance was approved.
import { TAGLINE, OFFICE, pdfFromCanvases, saveBlob, loadImg, rr, fitFont, clip, fontsReady, FONT as F, GREEN, DEEP, RED, INK, MUTED, LINE, TINT } from "./receipt.js";

const PW = 1240, PH = 1754, M = 40, RH = 38;
const COLS = [["SL", 64, "l"], ["Full name", 400, "l"], ["Passport No.", 170, "l"], ["Mobile", 190, "l"], ["Country", 160, "l"], ["Approved", 176, "l"]];

/** agent: { name, fullName, mobile, email, address, agency }; rows: [{ name, passport, regNo, country, approved }] */
export async function agentPassportsPdf(agent, rows) {
  await fontsReady(); const logo = await loadImg("/brand/logo-w320.webp?v=2");
  const info = [["Full name", agent.fullName], ["Agency", agent.agency], ["Mobile", agent.mobile], ["E-mail", agent.email], ["Address", agent.address]].filter(([, v]) => v && String(v).trim());
  const top0 = 330 + Math.max(1, Math.ceil(info.length / 2)) * 34 + 96; // first page: header, agent block, totals
  const per0 = Math.floor((PH - 60 - top0 - RH) / RH), per = Math.floor((PH - 60 - 84 - RH) / RH);
  const pages = []; { let i = 0; pages.push(rows.slice(0, per0)); i = per0; while (i < rows.length) { pages.push(rows.slice(i, i + per)); i += per; } }
  const approved = rows.filter(r => r.approved).length;
  const canvases = pages.map((chunk, pi) => {
    const c = document.createElement("canvas"); c.width = PW; c.height = PH; const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, PW, PH); let y;
    if (pi === 0) {
      const hb = g.createLinearGradient(0, 0, PW, 180); hb.addColorStop(0, GREEN); hb.addColorStop(1, DEEP); g.fillStyle = hb; g.fillRect(0, 0, PW, 180); g.fillStyle = RED; g.fillRect(0, 180, PW, 6);
      rr(g, M, 28, 190, 124, 18); g.fillStyle = "#fff"; g.fill(); if (logo) { const lh = 112, lw = Math.min(178, lh * logo.width / logo.height); g.drawImage(logo, M + (190 - lw) / 2, 34, lw, lh); }
      g.fillStyle = "#fff"; g.textAlign = "left"; fitFont(g, OFFICE.name, 640, 40, 800); g.fillText(OFFICE.name, 262, 78);
      fitFont(g, TAGLINE, 660, 19, 500); g.globalAlpha = .93; g.fillText(TAGLINE, 262, 112); g.font = `500 17px ${F}`; g.globalAlpha = .85; g.fillText(`${OFFICE.site}  ·  ${OFFICE.email}`, 262, 144); g.globalAlpha = 1;
      rr(g, PW - M - 250, 62, 250, 56, 28); g.fillStyle = "#fff"; g.fill(); g.fillStyle = RED; g.textAlign = "center"; g.font = `800 20px ${F}`; g.fillText("AGENT PASSPORTS", PW - M - 125, 98);
      g.textAlign = "left"; g.fillStyle = MUTED; g.font = `600 18px ${F}`; g.fillText("Agent", M, 232);
      g.fillStyle = INK; fitFont(g, agent.name, 760, 34, 800); g.fillText(clip(g, agent.name, 760), M, 274);
      g.textAlign = "right"; g.fillStyle = MUTED; g.font = `500 18px ${F}`;
      if (agent.period) { g.fillStyle = INK; g.font = `700 18px ${F}`; g.fillText(agent.period, PW - M, 236); g.fillStyle = MUTED; g.font = `500 18px ${F}`; }
      g.fillText(`Printed: ${new Date().toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}`, PW - M, 274);
      // the agent's details, two to a line
      y = 318; g.textAlign = "left";
      info.forEach(([l, v], k) => { const x = M + (k % 2) * ((PW - 2 * M) / 2), yy = y + Math.floor(k / 2) * 34, w = (PW - 2 * M) / 2 - 20;
        g.fillStyle = MUTED; g.font = `600 17px ${F}`; g.fillText(`${l}:`, x, yy); const lw = g.measureText(`${l}: `).width;
        g.fillStyle = INK; g.font = `700 17px ${F}`; g.fillText(clip(g, String(v).replace(/\s+/g, " "), w - lw), x + lw, yy); });
      y += Math.max(1, Math.ceil(info.length / 2)) * 34;
      [["Passports", rows.length], ["Approved", approved], ["Not approved yet", rows.length - approved]].forEach(([l, v], k) => {
        const w = (PW - 2 * M - 40) / 3, x = M + k * (w + 20); rr(g, x, y, w, 70, 12); g.fillStyle = k === 1 ? "#e6f6ea" : TINT; g.fill();
        g.fillStyle = MUTED; g.font = `600 16px ${F}`; g.fillText(l, x + 18, y + 28); g.fillStyle = k === 1 ? GREEN : INK; g.font = `800 26px ${F}`; g.fillText(String(v), x + 18, y + 58); });
      y += 96;
    } else {
      g.fillStyle = GREEN; g.fillRect(0, 0, PW, 8); g.textAlign = "left"; g.fillStyle = INK; g.font = `700 20px ${F}`; g.fillText(clip(g, `${OFFICE.name} · ${agent.name}`, PW - 2 * M - 200), M, 56);
      g.textAlign = "right"; g.fillStyle = MUTED; g.font = `500 17px ${F}`; g.fillText(`Page ${pi + 1} of ${pages.length}`, PW - M, 56); y = 84;
    }
    const TW = COLS.reduce((s, c) => s + c[1], 0);
    g.fillStyle = "#c9e3b2"; g.fillRect(M, y, TW, RH); g.strokeStyle = "#8aa57a"; g.lineWidth = 1.5; g.strokeRect(M, y, TW, RH);
    let x = M; g.fillStyle = INK; g.font = `800 17px ${F}`; g.textAlign = "left"; for (const [h, w] of COLS) { g.fillText(h, x + 10, y + 25); x += w; }
    y += RH;
    const base = pi === 0 ? 0 : per0 + (pi - 1) * per;
    chunk.forEach((r, k) => {
      g.fillStyle = k % 2 ? "#f6f8f7" : "#fff"; g.fillRect(M, y, TW, RH); g.strokeStyle = LINE; g.lineWidth = 1; g.strokeRect(M, y, TW, RH);
      const cells = [`${base + k + 1}.`, r.name, r.passport, r.mobile || "—", r.country || "", r.approved || "Not yet"];
      let cx = M; cells.forEach((v, ci) => { const w = COLS[ci][1];
        g.fillStyle = ci === 5 ? (r.approved ? GREEN : MUTED) : INK; g.font = `${ci === 1 || ci === 2 || (ci === 5 && r.approved) ? 700 : 500} 16px ${F}`;
        g.fillText(clip(g, String(v), w - 20), cx + 10, y + 25); cx += w; });
      let lx = M; for (const [, w] of COLS.slice(0, -1)) { lx += w; g.beginPath(); g.moveTo(lx, y); g.lineTo(lx, y + RH); g.stroke(); }
      y += RH;
    });
    g.fillStyle = GREEN; g.fillRect(0, PH - 40, PW, 40); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `500 16px ${F}`;
    g.fillText(`Computer generated · ${OFFICE.name} · ${OFFICE.site} · Page ${pi + 1} of ${pages.length}`, PW / 2, PH - 14);
    return c;
  });
  const blob = await pdfFromCanvases(canvases, 595.28, 841.89, `${agent.name} · Passports`);
  saveBlob(blob, `${String(agent.name).replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "_") || "Agent"}_Passports.pdf`);
}
