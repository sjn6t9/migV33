// Job pictures: the country's flag (drawn here as SVG, so it looks the same on every phone and computer) and the
// profession's picture (the photo the office uploaded for that job in the job list, or a drawn picture of the trade).
// renderJobPoster draws one poster with every chosen job, for Facebook / WhatsApp.
import React from "react";
import { LuWrench, LuHardHat, LuPaintRoller, LuHammer, LuZap, LuFlame, LuTractor, LuTruck, LuCar, LuChefHat, LuUtensils, LuSparkles, LuShieldCheck, LuScissors, LuShirt, LuStethoscope, LuBrickWall, LuGrid3X3, LuSprout, LuForklift, LuPackage, LuShoppingCart, LuHotel, LuDroplet, LuClipboardList, LuBriefcase, LuDrill, LuBus, LuFactory, LuWheat, LuWarehouse } from "react-icons/lu";
import { COUNTRIES, HOURS_PER_MONTH } from "./constants.js";

/* ---------- flags (3:2) ---------- */
const UNION = `<clipPath id="uj-s"><path d="M0,0v30h60V0z"/></clipPath><clipPath id="uj-t"><path d="M30,15h30v15zv15H0zH0V0zV0h30z"/></clipPath>
<g clip-path="url(#uj-s)"><path d="M0,0v30h60V0z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#uj-t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></g>`;
const star = (cx, cy, n, R, r) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n, d = i % 2 ? r : R; return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`; }).join(" ");
const FLAGS = {
  "Saudi Arabia": () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 500"><rect width="750" height="500" fill="#006C35"/>
    <text x="375" y="235" font-family="'Noto Naskh Arabic','Amiri','Traditional Arabic','Arial',sans-serif" font-size="92" font-weight="700" fill="#fff" text-anchor="middle" direction="rtl">لا إله إلا الله محمد رسول الله</text>
    <path d="M175,330 h360 l45,-14 l-45,-6 h-360 z" fill="#fff"/><rect x="150" y="300" width="22" height="50" rx="6" fill="#fff"/><path d="M535,306 q40,-18 70,10 q-35,-8 -70,14z" fill="#fff"/></svg>`,
  "Malaysia": () => { const W = 1400, H = 700, s = H / 14;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>${Array.from({ length: 7 }, (_, i) => `<rect y="${i * 2 * s}" width="${W}" height="${s}" fill="#CC0001"/>`).join("")}
      <rect width="${W / 2}" height="${s * 8}" fill="#010066"/><circle cx="270" cy="200" r="150" fill="#FFCC00"/><circle cx="310" cy="200" r="128" fill="#010066"/>
      <polygon points="${star(500, 200, 14, 130, 55)}" fill="#FFCC00"/></svg>`; },
  "Fiji": () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><rect width="1200" height="600" fill="#68BFE5"/><g transform="scale(10)">${UNION}</g>
    <g transform="translate(780,150)"><path d="M0,0h240v190q0,95-120,140q-120-45-120-140z" fill="#fff" stroke="#8a6d3b" stroke-width="5"/><path d="M0,0h240v70h-240z" fill="#C8102E"/>
    <path d="M70,52 q20,-30 50,-12 q25,-22 50,4 q-10,18 -38,14 q-30,10 -62,-6z" fill="#FFD100"/><path d="M110,70v260M0,190h240" stroke="#C8102E" stroke-width="26"/>
    <circle cx="55" cy="130" r="22" fill="#5a8f29"/><path d="M165,110 h40 v40 h-40z" fill="#7a5a2c"/><circle cx="60" cy="240" r="20" fill="#2f6e2a"/><path d="M160,225 l30,-20 l30,20 l-30,20z" fill="#3a6fb0"/></g></svg>`,
  "Bangladesh": () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600"><rect width="1000" height="600" fill="#006A4E"/><circle cx="450" cy="300" r="200" fill="#F42A41"/></svg>`
};
const svgUrl = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export const flagUrl = country => (FLAGS[country] ? svgUrl(FLAGS[country]()) : "");

/* ---------- the profession's picture ---------- */
const TRADES = [[/plumb|pipe/i, LuDroplet], [/mason|brick|block/i, LuBrickWall], [/plaster/i, LuPaintRoller], [/paint/i, LuPaintRoller], [/tile|marble|floor/i, LuGrid3X3], [/weld|fabricat/i, LuFlame],
  [/carpent|joiner|wood|furniture/i, LuHammer], [/foreman|supervis|manager/i, LuClipboardList], [/agri|farm|garden|plant/i, LuSprout], [/harvest|wheat|palm/i, LuWheat], [/tractor/i, LuTractor],
  [/heavy|truck|trailer|lorry/i, LuTruck], [/bus/i, LuBus], [/driver|chauffeur/i, LuCar], [/forklift/i, LuForklift], [/electric/i, LuZap], [/mechanic|technician|fitter|ac |hvac/i, LuWrench], [/drill|steel|rebar|scaffold/i, LuDrill],
  [/cook|chef|kitchen/i, LuChefHat], [/waiter|restaurant|barista/i, LuUtensils], [/clean|housekeep|janitor/i, LuSparkles], [/security|guard/i, LuShieldCheck], [/barber|salon|beaut/i, LuScissors],
  [/tailor|garment|sew|textile/i, LuShirt], [/nurse|care|hospital/i, LuStethoscope], [/factory|production|operator|machine/i, LuFactory], [/store|warehouse/i, LuWarehouse], [/pack|loader|labou?r|helper/i, LuPackage],
  [/sales|shop|cashier/i, LuShoppingCart], [/hotel|reception/i, LuHotel], [/construct|build|civil/i, LuHardHat]];
const CAT = { Construction: LuHardHat, Agriculture: LuSprout, "Driving & Transport": LuTruck };
const tradeIcon = j => (TRADES.find(([re]) => re.test(j.title || "")) || [])[1] || CAT[j.category] || LuBriefcase;
// the icon's SVG markup, read from the react-icons element tree (no rendering needed)
const kebab = k => k.replace(/[A-Z]/g, m => "-" + m.toLowerCase());
const attrs = o => Object.entries(o || {}).filter(([k, v]) => k !== "children" && k !== "key" && v != null && typeof v !== "object").map(([k, v]) => ` ${k === "className" ? "class" : /^(viewBox)$/.test(k) ? k : kebab(k)}="${String(v).replace(/"/g, "&quot;")}"`).join("");
const node = e => (!e || typeof e !== "object") ? "" : Array.isArray(e) ? e.map(node).join("") : `<${e.type}${attrs(e.props)}>${node(e.props?.children)}</${e.type}>`;
const markup = C => { const e = C({}), a = { ...(e.props.attr || {}), stroke: "#ffffff", strokeWidth: 1.6, color: "#ffffff" }; return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"${attrs(a)}>${node(e.props.children)}</svg>`; };
export function tradeUrl(j) {
  const icon = markup(tradeIcon(j)).replace("<svg ", '<svg x="40" y="40" ');
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00916b"/><stop offset="1" stop-color="#004d38"/></linearGradient></defs><rect width="200" height="200" rx="36" fill="url(#g)"/><circle cx="160" cy="40" r="60" fill="#ffffff" opacity=".07"/>${icon}</svg>`);
}
/* the photo the office uploaded for this profession (Job list), else the drawn picture */
export const profPhoto = (j, photos = {}) => { const k = String(j.title || "").trim().toLowerCase(); const hit = photos[k] || Object.entries(photos).find(([n]) => n && k.includes(n))?.[1]; return hit ? `/api/files/${hit}` : ""; };
export function loadImage(src) {
  return new Promise(res => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; setTimeout(() => res(i.complete && i.naturalWidth ? i : null), 5000); });
}
export async function jobPics(j, photos) {
  const [p, f] = await Promise.all([loadImage(profPhoto(j, photos)), loadImage(flagUrl(j.country))]);
  return { prof: p || await loadImage(tradeUrl(j)), flag: f };
}
/* a picture cut to fill a rounded box (cover) */
export function drawCover(g, img, x, y, w, h, r) {
  g.save(); rr(g, x, y, w, h, r); g.clip();
  const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s; g.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); g.restore();
}
export function drawFlag(g, img, x, y, h) { const w = h * 1.5; g.save(); rr(g, x, y, w, h, Math.max(3, h * .1)); g.clip(); g.drawImage(img, x, y, w, h); g.restore(); g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 1.5; rr(g, x, y, w, h, Math.max(3, h * .1)); g.stroke(); return w; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------- the poster: every chosen job, one under another ---------- */
const GREEN = "#006a4e", DEEP = "#004d38", RED = "#d01c32", INK = "#0f241d", MUTED = "#55695f", LINE = "#d5e3dc";
const DISPLAY = "Inter, 'Anek Bangla', Arial, sans-serif", BODY = "Inter, 'Noto Sans Bengali', Arial, sans-serif";
const fmt = n => Number(n || 0).toLocaleString("en-US");
const fit = (g, t, w) => { t = String(t || ""); if (g.measureText(t).width <= w) return t; while (t.length > 1 && g.measureText(t + "…").width > w) t = t.slice(0, -1); return t + "…"; };
export async function renderJobPoster(jobs, { settings = {}, photos = {}, title = "", site = "www.mamandmam.bd" } = {}) {
  try { await document.fonts?.ready; } catch {}
  const W = 1080, HEAD = 330, ROW = 232, GAP = 18, FOOT = 220, n = jobs.length;
  const H = HEAD + 40 + n * ROW + (n - 1) * GAP + 40 + FOOT;
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const [logo, ...pics] = await Promise.all([loadImage("/brand/logo-w320.webp?v=2"), ...jobs.map(j => jobPics(j, photos))]);
  g.fillStyle = "#f3f7f5"; g.fillRect(0, 0, W, H);
  // header
  const hg = g.createLinearGradient(0, 0, W, HEAD); hg.addColorStop(0, "#00785a"); hg.addColorStop(.5, GREEN); hg.addColorStop(1, DEEP); g.fillStyle = hg; g.fillRect(0, 0, W, HEAD);
  rr(g, 56, 48, 184, 115, 22); g.fillStyle = "#fff"; g.fill(); if (logo) g.drawImage(logo, 60, 52, 176, 110);
  g.fillStyle = "#fff"; g.font = `800 40px ${DISPLAY}`; g.fillText("MAM & MAM OVERSEAS LTD.", 266, 98);
  g.font = `500 25px ${BODY}`; g.fillStyle = "rgba(255,255,255,.88)"; g.fillText("Government licensed recruiting agency · RL 1217", 266, 140);
  g.font = `800 36px ${DISPLAY}`; const hire = "WE ARE HIRING", hw = g.measureText(hire).width + 64;
  rr(g, 56, 204, hw, 72, 36); g.fillStyle = RED; g.fill(); g.fillStyle = "#fff"; g.fillText(hire, 88, 253);
  g.font = `700 30px ${BODY}`; g.fillStyle = "rgba(255,255,255,.95)";
  g.fillText(fit(g, title || `${n} job${n > 1 ? "s" : ""} · ${fmt(jobs.reduce((t, j) => t + (Number(j.vacancies) || 0), 0))} vacancies`, W - 56 - hw - 110), 56 + hw + 26, 252);
  // the jobs
  let y = HEAD + 40;
  jobs.forEach((j, i) => {
    const X = 40, CW = W - 80, P = pics[i];
    rr(g, X, y, CW, ROW, 26); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = LINE; g.lineWidth = 2; g.stroke();
    g.fillStyle = i % 2 ? GREEN : RED; rr(g, X, y + 24, 8, ROW - 48, 4); g.fill();
    if (P.prof) drawCover(g, P.prof, X + 28, y + 26, 180, 180, 24);
    const tx = X + 236, tw = CW - 236 - 28; let ty = y + 58;
    g.font = `800 42px ${DISPLAY}`; g.fillStyle = INK; g.fillText(fit(g, j.title, tw), tx, ty);
    ty += 48; let fx = tx; if (P.flag) { fx += drawFlag(g, P.flag, tx, ty - 34, 42) + 14; }
    g.font = `700 28px ${BODY}`; g.fillStyle = RED; g.fillText(fit(g, `${String(j.country || "").toUpperCase()} · ${j.city || ""}`, tw - (fx - tx)), fx, ty);
    ty += 50; const cur = j.currency || COUNTRIES[j.country] || "", hourly = j.period === "hour";
    g.font = `800 34px ${DISPLAY}`; g.fillStyle = GREEN; const sal = `${cur} ${fmt(j.salaryMin)}${j.salaryMax > j.salaryMin ? ` – ${fmt(j.salaryMax)}` : ""}${hourly ? " /hour" : " /month"}`; g.fillText(sal, tx, ty);
    const rate = Number(settings.rates?.[cur] || 0); let sw = g.measureText(sal).width;
    if (rate) { g.font = `600 24px ${BODY}`; g.fillStyle = MUTED; const bdt = `≈ BDT ${fmt(Math.round(j.salaryMin * rate * (hourly ? HOURS_PER_MONTH : 1)))}${hourly ? "/month" : ""}`; if (sw + 24 + g.measureText(bdt).width <= tw) g.fillText(bdt, tx + sw + 24, ty); }
    ty += 46; g.font = `600 24px ${BODY}`; g.fillStyle = MUTED;
    const facts = [`${fmt(j.vacancies)} vacancies`, j.contract && `${j.contract} yr contract`, j.age && `Age ${j.age}`, j.experience ? `${j.experience}+ yr experience` : "No experience needed", ...(j.benefits || []).slice(0, 3)].filter(Boolean);
    let cx = tx; for (const f of facts) { const w = g.measureText(f).width + 30; if (cx + w > tx + tw) break; rr(g, cx, ty - 28, w, 40, 20); g.fillStyle = "#e9f3ee"; g.fill(); g.fillStyle = DEEP; g.fillText(f, cx + 15, ty); cx += w + 10; }
    y += ROW + GAP;
  });
  // footer
  const fy = H - FOOT; g.fillStyle = DEEP; g.fillRect(0, fy, W, FOOT); g.fillStyle = RED; g.fillRect(0, fy, W, 6);
  g.fillStyle = "#fff"; g.font = `800 40px ${DISPLAY}`; g.fillText("Apply now · এখনই আবেদন করুন", 56, fy + 74);
  g.font = `600 30px ${BODY}`; g.fillStyle = "rgba(255,255,255,.92)"; g.fillText(`${site}/jobs`, 56, fy + 124);
  g.font = `500 26px ${BODY}`; g.fillStyle = "rgba(255,255,255,.82)";
  g.fillText([settings.phone && `Call ${settings.phone}`, settings.whatsapp && `WhatsApp +${settings.whatsapp}`].filter(Boolean).join("   ·   ") || "Never pay anyone outside our office", 56, fy + 172);
  return await new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error("Could not create the poster."))), "image/jpeg", 0.92));
}
