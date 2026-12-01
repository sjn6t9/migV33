/* Company profile: an A4, print-ready page built on every request from the live site data
   (settings, About page, team, jobs), so it always matches the website. "Download PDF" prints it. */
import QRCode from "../src/vendor/qrcode/index.js";
import QRErrorCorrectLevel from "../src/vendor/qrcode/QRErrorCorrectLevel.js";
import { COUNTRIES } from "../src/constants.js";
import I from "./profileIcons.js";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ic = n => I[n] || "";
const REGION = { "Saudi Arabia": "Middle East", Malaysia: "Southeast Asia", Fiji: "Pacific", Kuwait: "Middle East", Qatar: "Middle East", Oman: "Middle East", Bahrain: "Middle East", "United Arab Emirates": "Middle East", Jordan: "Middle East", Maldives: "South Asia", Singapore: "Southeast Asia", Brunei: "Southeast Asia", Japan: "East Asia", "South Korea": "East Asia", Romania: "Europe", Croatia: "Europe", Serbia: "Europe", Poland: "Europe" };
const fmtPhone = p => { const d = String(p || "").replace(/\D/g, ""); return /^8801\d{9}$/.test(d) ? `+880 ${d.slice(3, 7)}-${d.slice(7)}` : String(p || ""); };
const initials = n => n.replace(/^Md\.?\s*/i, "").split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join("").toUpperCase();
const RL = s => String(s || "RL 1217").replace(/RL[\s-]*(\d+)/i, "RL $1");

function qrSvg(text) {
  const q = new QRCode(-1, QRErrorCorrectLevel.M); q.addData(text); q.make();
  const n = q.getModuleCount(), z = 2; let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + z} ${r + z}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 2 * z} ${n + 2 * z}" shape-rendering="crispEdges" role="img" aria-label="QR code: ${esc(text)}"><path d="${d}" fill="#03482e"/></svg>`;
}

const SERVICES = [
  ["UsersRound", "Candidate sourcing", "Job advertised and candidates gathered to match your trade, experience and age requirements."],
  ["ClipboardCheck", "Screening & selection", "Experience checked, trade tests run, interviews arranged in person or by video."],
  ["FileCheck", "Document verification", "Passport, certificates and experience letters verified before submission."],
  ["Stethoscope", "Medical coordination", "Tests booked and followed up at approved centres, including GAMCA for the Gulf."],
  ["Stamp", "Visa & contract", "Visa, employment contract and employer paperwork processed by our team."],
  ["Landmark", "Embassy & attestation", "Attestation, embassy documents and work permit applications handled."],
  ["IdCard", "BMET clearance", "Registration, fingerprinting, emigration clearance and smart card."],
  ["GraduationCap", "Pre-departure briefing", "Work rules, worker rights, money transfer and local contacts explained."],
  ["Plane", "Air ticketing", "Flights booked for the confirmed date, arrival details shared with you."],
  ["SearchCheck", "Online file tracking", "Live status of every worker's application, clearance and ticket."],
];
const STEPS = [
  ["Demand received", "Demand letter, power of attorney and job details: trade, numbers, salary, benefits."],
  ["Sourcing", "Candidates matching your requirements are shortlisted."],
  ["Selection", "You or your representative interview and trade-test the shortlist."],
  ["Medical", "Selected workers are tested at an approved medical centre."],
  ["Visa & contract", "Visa processed and the employment contract signed."],
  ["BMET clearance", "Emigration clearance completed, smart card issued."],
  ["Pre-departure", "Workers briefed on the job, the country's rules and their rights."],
  ["Deployment", "Flight booked and arrival details sent to you."],
];
const WHY = [
  ["ShieldCheck", "Licensed & compliant", "Government licence {RL}; every worker leaves with BMET emigration clearance."],
  ["UserCheck", "Screened candidates", "Documents checked and trade skills tested before you interview."],
  ["Scale", "Ethical recruitment", "Salary, terms and costs explained before signing; official channels only."],
  ["Radar", "Transparent tracking", "Each worker's file tracked online, from medical to flight."],
  ["HeartHandshake", "Support after arrival", "We keep in touch with workers and help resolve issues with the employer."],
  ["PhoneCall", "One point of contact", "A single office team runs your order from demand letter to deployment."],
];

export function profilePage(db, origin) {
  const s = db.settings || {}, a = db.about || {}, host = String(origin || "https://mamandmam.bd").replace(/^https?:\/\//, "").replace(/^www\./, "");
  const web = `www.${host}`, url = `https://${web}`;
  const rl = RL((a.stats || []).find(x => /licen/i.test(x.label || ""))?.value || a.credentials);
  const name = "MAM & MAM OVERSEAS LTD.";
  const jobs = (db.jobs || []).filter(j => j.status === "active");
  const countries = [...new Set([...Object.keys(COUNTRIES), ...jobs.map(j => j.country)])].filter(Boolean);
  const live = new Set(jobs.map(j => j.country));
  const trades = [...new Set(jobs.map(j => String(j.title || "").trim()).filter(Boolean))].slice(0, 14);
  const vacancies = jobs.reduce((n, j) => n + (Number(j.vacancies) || 0), 0);
  const stat = re => (a.stats || []).find(x => re.test(x.label || "") && String(x.value || "").trim());
  const established = stat(/establish/i), deployed = stat(/worker|sent|deploy/i);
  const tiles = [
    [rl.replace(" ", "&nbsp;"), "Government recruiting licence"],
    established && [esc(established.value), "Established"],
    deployed && [esc(deployed.value), "Workers deployed abroad"],
    [String(countries.length), "Destination countries"],
    vacancies > 0 && [String(vacancies), "Open vacancies right now"],
    ["8", "Clear steps, demand to deployment"],
  ].filter(Boolean).slice(0, 4);
  const paras = String(a.overview || "").split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
  const lead = paras.shift() || "MAM & MAM Overseas Ltd. is a government licensed recruiting agency in Bangladesh.";
  const team = [...(db.team || [])].sort((x, y) => (x.order ?? 99) - (y.order ?? 99));
  const rank = t => (/chairman/i.test(t) ? 0 : /managing director/i.test(t) ? 1 : /director/i.test(t) ? 2 : 9);
  const mgmt = team.filter(m => rank(m.title || "") < 9).sort((x, y) => rank(x.title) - rank(y.title)).slice(0, 4);
  const md = team.find(m => /managing director/i.test(m.title || ""));
  const mv = [a.mission, a.vision].filter(m => m && m.title);
  const contact = [
    s.address && ["MapPin", "Head office", esc(s.address)],
    s.phone && ["Phone", "Office phone", `${esc(fmtPhone(s.phone))}${s.whatsapp && String(s.whatsapp).replace(/\D/g, "") === String(s.phone).replace(/\D/g, "") ? " (phone &amp; WhatsApp)" : ""}`],
    s.whatsapp && String(s.whatsapp).replace(/\D/g, "") !== String(s.phone || "").replace(/\D/g, "") && ["MessageCircle", "WhatsApp", esc(fmtPhone(s.whatsapp))],
    s.email && ["Mail", "Email", `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`],
    ["Globe", "Website", `<a href="${url}">${web}</a>`],
    md && md.phone && ["UserRound", "Managing Director", `${esc(md.name)} · ${esc(md.phone)}`],
    s.hours && ["Clock", "Office hours", `${esc(s.hours)} (Bangladesh time)`],
  ].filter(Boolean);
  const head = (eye, title) => `<div class="ph"><img src="/brand/logo-192.webp" alt=""><span>Company Profile</span></div><div class="eyebrow">${eye}</div><h2>${title}</h2>`;
  const foot = n => `<div class="pf"><span>${name} · Recruiting Licence ${rl}</span><span>${web}</span><span class="pn">${String(n).padStart(2, "0")}</span></div>`;
  const updated = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>MAM-MAM-Overseas-Company-Profile</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Company profile of MAM &amp; MAM Overseas Ltd., government licensed recruiting agency ${rl}, Bangladesh.">
<link rel="icon" href="/brand/favicon-32.png"><meta property="og:title" content="Company Profile · MAM &amp; MAM Overseas Ltd. (${rl})"><meta property="og:image" content="${url}/brand/company-profile-cover.webp">
<style>
@font-face{font-family:Inter;src:url(/fonts/inter.woff) format("woff");font-weight:100 900;font-display:swap}
@page{size:A4;margin:0}
:root{--g:#05613e;--gd:#03482e;--gl:#e9f3ee;--r:#e30613;--ink:#14201b;--mute:#5b6b63;--line:#dfe7e2}
*{box-sizing:border-box;margin:0;padding:0}
html{background:#e8ece9}
body{font-family:Inter,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact;font-size:10.5pt;line-height:1.55}
a{color:inherit;text-decoration:none}
svg{display:block;flex:none}
.bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;padding:10px 16px;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--line);font-size:14px}
.bar img{width:30px;height:30px}.bar b{color:var(--gd)}.bar small{color:var(--mute);display:block;font-size:12px}
.bar .sp{flex:1}
.bar a,.bar button{font:inherit;font-weight:600;border-radius:99px;padding:8px 16px;border:1px solid var(--line);background:#fff;color:var(--gd);cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.bar button{background:var(--g);border-color:var(--g);color:#fff}
.bar a,.bar button{white-space:nowrap}
@media (max-width:520px){.bar{gap:8px;padding:8px 10px;font-size:13px}.bar a{display:none}.bar button{padding:7px 12px}}
.sheets{padding:24px 0}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;background:#fff;margin:0 auto 10mm;padding:20mm 18mm 22mm;page-break-after:always;break-after:page;box-shadow:0 2px 18px rgba(0,0,0,.12)}
@media print{html{background:#fff}.bar{display:none}.sheets{padding:0}.page{margin:0;box-shadow:none}}
@media screen and (max-width:820px){.page{zoom:calc((100vw - 16px) / 210mm)}.sheets{padding:8px 0}.bar small{display:none}}
.ph{position:absolute;top:10mm;left:18mm;right:18mm;display:flex;align-items:center;gap:8px;font-size:8pt;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);border-bottom:1px solid var(--line);padding-bottom:3mm}
.ph img{width:28px;height:28px}.ph span{margin-left:auto}
.pf{position:absolute;bottom:9mm;left:18mm;right:18mm;display:flex;gap:6mm;font-size:7.5pt;color:var(--mute);border-top:1px solid var(--line);padding-top:3mm}
.pf .pn{margin-left:auto;font-weight:700;color:var(--g)}
.eyebrow{margin-top:8mm;color:var(--r);font-size:8.5pt;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
h2{font-size:25pt;line-height:1.12;letter-spacing:-.02em;color:var(--gd);margin:2mm 0 6mm;font-weight:800}
h3{font-size:11.5pt;color:var(--gd);font-weight:700}
p{color:#2c3a33}
.lead{font-size:12pt;line-height:1.5;color:var(--ink);font-weight:500;margin-bottom:5mm}
.ico{display:grid;place-items:center;font-size:20px}
.cover{padding:0;background:var(--gd);color:#fff}
.cv-img{position:absolute;inset:0;background:url(/scenery/misty-sunrise-1280.webp) center 40%/cover}
.cv-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(3,72,46,.15) 0%,rgba(3,72,46,.55) 42%,rgba(3,40,26,.96) 74%,#02301f 100%)}
.cv-top{position:absolute;top:16mm;left:18mm;right:18mm;display:flex;align-items:center;gap:5mm}
.cv-logo{width:30mm;height:30mm;background:#fff;border-radius:7mm;padding:2.5mm;box-shadow:0 6px 24px rgba(0,0,0,.25)}
.cv-logo img{width:100%;height:100%}
.cv-badge{margin-left:auto;border:1px solid rgba(255,255,255,.55);border-radius:99px;padding:2mm 4.5mm;font-size:8.5pt;font-weight:600;letter-spacing:.12em;text-transform:uppercase;background:rgba(255,255,255,.08)}
.cv-body{position:absolute;left:18mm;right:18mm;bottom:40mm}
.cv-kicker{font-size:10pt;letter-spacing:.32em;text-transform:uppercase;font-weight:600;color:#cfe6da}
.cv-title{font-size:52pt;line-height:.98;font-weight:800;letter-spacing:-.035em;margin:4mm 0 5mm}
.cv-title em{font-style:normal;color:#ff4a4a}
.cv-rule{width:22mm;height:1.6mm;background:var(--r);border-radius:2px;margin-bottom:6mm}
.cv-name{font-size:17pt;font-weight:700}
.cv-sub{font-size:11pt;color:#cfe6da;margin-top:1.5mm;max-width:140mm}
.cv-foot{position:absolute;left:18mm;right:18mm;bottom:15mm;display:flex;gap:9mm;font-size:9pt;color:#d6eadf;border-top:1px solid rgba(255,255,255,.25);padding-top:4mm}
.cv-foot b{color:#fff;font-weight:600;display:block;font-size:7.5pt;letter-spacing:.14em;text-transform:uppercase;opacity:.75;margin-bottom:.6mm}
.cols{display:grid;grid-template-columns:1.25fr 1fr;gap:9mm}
.cols p+p{margin-top:3.2mm}
.side-img{height:46mm;border-radius:4mm;background:url(/scenery/green-fields-768.webp) center/cover;position:relative;overflow:hidden}
.side-img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(3,72,46,.88))}
.side-img span{position:absolute;left:5mm;bottom:4mm;right:5mm;z-index:1;color:#fff;font-weight:600;font-size:9.5pt;line-height:1.35}
.facts{margin-top:5mm;border:1px solid var(--line);border-radius:4mm;overflow:hidden}
.facts div{display:flex;justify-content:space-between;gap:4mm;padding:2.6mm 4mm;font-size:9pt;border-top:1px solid var(--line)}
.facts div:first-child{border-top:0}
.facts dt{color:var(--mute)}.facts dd{font-weight:600;text-align:right}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:7mm 0 6mm}
.stat{background:var(--gl);border-radius:4mm;padding:5mm 4mm 4.5mm}
.stat strong{display:block;font-size:19pt;line-height:1;font-weight:800;color:var(--g);letter-spacing:-.02em}
.stat span{display:block;margin-top:2mm;font-size:8.5pt;color:var(--mute);line-height:1.3}
.mv{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.mv>div{border-radius:4mm;padding:5mm 5.5mm;border:1px solid var(--line)}
.mv>div:first-child{background:var(--gd);color:#fff;border-color:var(--gd)}
.mv>div:first-child h3{color:#fff}.mv>div:first-child p,.mv>div:first-child li{color:#d6eadf}
.mv .ico{width:10mm;height:10mm;border-radius:3mm;margin-bottom:3.5mm;background:var(--gl);color:var(--g)}
.mv>div:first-child .ico{background:rgba(255,255,255,.12);color:#fff}
.mv p{font-size:9.5pt;margin-top:1.5mm}
.mv ul{list-style:none;margin-top:3mm;font-size:8.8pt}
.mv li{display:flex;gap:2mm;margin-top:1.4mm}
.mv li::before{content:"";width:1.6mm;height:1.6mm;border-radius:50%;background:var(--r);margin-top:1.7mm;flex:none}
.svc{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.card{display:flex;gap:4mm;padding:4.6mm 5mm;border:1px solid var(--line);border-radius:4mm;background:#fff}
.card .ico{width:11mm;height:11mm;border-radius:3mm;background:var(--gl);color:var(--g);flex:none}
.card p{font-size:8.8pt;margin-top:.8mm;color:var(--mute);line-height:1.45}
.band{margin-top:7mm;border-radius:4mm;background:linear-gradient(110deg,var(--gd),var(--g));color:#fff;padding:6mm 7mm;display:flex;align-items:center;gap:6mm}
.band strong{font-size:13pt}.band p{color:#d6eadf;font-size:9.5pt;margin-top:1mm}
.band .pill{margin-left:auto;background:var(--r);color:#fff;border-radius:99px;padding:2.5mm 5mm;font-weight:700;font-size:9pt;white-space:nowrap}
.proc{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;margin-top:2mm}.proc+.proc{margin-top:7mm}
.st .n{width:11mm;height:11mm;border-radius:50%;background:var(--g);color:#fff;display:grid;place-items:center;font-weight:800;font-size:11pt;position:relative;z-index:1;box-shadow:0 0 0 2mm #fff}
.st h3{margin-top:3.5mm;font-size:10.5pt}.st p{font-size:8.6pt;color:var(--mute);margin-top:1mm;line-height:1.45}
.track{position:absolute;top:5.3mm;left:5.5mm;right:calc((100% - 15mm) / 4 - 5.5mm);height:.5mm;background:repeating-linear-gradient(90deg,var(--g) 0 2mm,transparent 2mm 3.5mm)}
.why{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-top:3mm}
.why .card{flex-direction:column;gap:2mm;padding:4.2mm 4.6mm}.why .card .ico{width:9.5mm;height:9.5mm}
.sec2{margin-top:9mm}
.ctry{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}
.cc{border:1px solid var(--line);border-radius:4mm;padding:4.5mm 5mm;display:flex;align-items:center;gap:3.5mm}
.cc.main{border-color:var(--g);background:var(--gl)}
.cc .ico{width:10mm;height:10mm;border-radius:50%;background:#fff;color:var(--g);border:1px solid var(--line);font-size:17px}
.cc strong{display:block;font-size:11pt}.cc span{font-size:8.5pt;color:var(--mute)}
.cc em{display:inline-block;margin-top:1.2mm;font-style:normal;font-size:6.5pt;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#fff;background:var(--g);border-radius:99px;padding:.6mm 2.2mm}
.trades{margin-top:6mm;display:flex;flex-wrap:wrap;gap:2mm;align-items:center}.trades b{font-size:9pt;color:var(--gd);margin-right:2mm}
.trades span{font-size:8.6pt;border:1px solid var(--line);border-radius:99px;padding:1mm 3.2mm;background:#fafcfb}
.team{display:grid;grid-template-columns:repeat(var(--n,3),1fr);gap:4mm}
.tm{border:1px solid var(--line);border-radius:4mm;padding:5.5mm 4mm;text-align:center}
.tm .av{width:19mm;height:19mm;border-radius:50%;margin:0 auto 3.5mm;background:linear-gradient(135deg,var(--g),var(--gd)) center/cover;color:#fff;display:grid;place-items:center;font-weight:800;font-size:14pt;box-shadow:0 0 0 1mm var(--gl)}
.tm strong{display:block;font-size:10.5pt}.tm span{font-size:8.6pt;color:var(--r);font-weight:600}
.back{background:var(--gd);color:#fff}
.back .ph,.back .pf{border-color:rgba(255,255,255,.18);color:#b8d6c6}
.back .ph img{background:#fff;border-radius:5px;padding:2px}.back .pf .pn{color:#fff}
.back h2{color:#fff}.back .eyebrow{color:#ff6b6b}.back .lead{color:#d6eadf}
.rows{margin-top:4mm;border-top:1px solid rgba(255,255,255,.18)}
.row{display:flex;gap:5mm;align-items:center;padding:2.8mm 0;border-bottom:1px solid rgba(255,255,255,.18)}
.row .ico{width:11mm;height:11mm;border-radius:3mm;background:rgba(255,255,255,.1);color:#fff;flex:none}
.row b{display:block;font-size:7.5pt;letter-spacing:.14em;text-transform:uppercase;color:#9fc7b3;font-weight:600}
.row span{font-size:11.5pt;font-weight:600}
.start{margin-top:5mm;display:flex;gap:8mm;align-items:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.18);border-radius:5mm;padding:4.5mm 6mm}
.start ul{list-style:none;margin-top:3mm}
.start li{display:flex;gap:3mm;margin-top:2.2mm;font-size:10pt;color:#e4f1ea}
.start li::before{content:"";width:2mm;height:2mm;border-radius:50%;background:#ff6b6b;margin-top:2mm;flex:none}
.qr{margin-left:auto;text-align:center;font-size:8pt;color:#b8d6c6;line-height:1.35}
.qr svg{width:25mm;height:25mm;background:#fff;border-radius:3mm;margin:0 auto 2mm}
.seal{position:absolute;left:18mm;right:18mm;bottom:19mm;display:flex;align-items:center;gap:5mm;background:#fff;color:var(--ink);border-radius:5mm;padding:4mm 6mm}
.seal img{width:18mm;height:18mm}
.seal strong{display:block;font-size:13pt;color:var(--gd)}.seal p{font-size:9pt;color:var(--mute);margin-top:1mm}
.seal .lic{margin-left:auto;text-align:center;border:1.5px solid var(--r);color:var(--r);border-radius:3mm;padding:3mm 5mm;font-weight:800;font-size:15pt;line-height:1}
.seal .lic small{display:block;font-size:6.5pt;letter-spacing:.14em;font-weight:700;margin-bottom:1mm}
</style></head><body>
<div class="bar"><img src="/brand/logo-96.webp" alt=""><div><b>Company Profile</b><small>Updated automatically from ${web} · ${updated}</small></div><span class="sp"></span><a href="${url}/#about">Website</a><button type="button" onclick="window.print()">${ic("Download")} Download PDF</button></div>
<main class="sheets">

<section class="page cover">
  <div class="cv-img"></div><div class="cv-shade"></div>
  <div class="cv-top"><div class="cv-logo"><img src="/brand/logo-512.png" alt="MAM &amp; MAM Overseas logo"></div><div class="cv-badge">Govt. Licence ${rl}</div></div>
  <div class="cv-body">
    <div class="cv-kicker">Overseas Recruitment · Bangladesh</div>
    <div class="cv-title">Company<br><em>Profile</em></div>
    <div class="cv-rule"></div>
    <div class="cv-name">${name}</div>
    <div class="cv-sub">${esc(a.tagline || "Skilled Bangladeshi workers for employers abroad, recruited through a legal, transparent and fully documented process.")}</div>
  </div>
  <div class="cv-foot"><div><b>Licence</b>${rl} · BMET approved</div><div><b>Website</b>${web}</div>${s.email ? `<div><b>Email</b>${esc(s.email)}</div>` : ""}${s.phone ? `<div><b>Phone</b>${esc(fmtPhone(s.phone))}</div>` : ""}</div>
</section>

<section class="page">
  ${head("Who we are", "Your trusted recruitment<br>partner in Bangladesh")}
  <div class="cols">
    <div><p class="lead">${esc(lead)}</p>${paras.slice(0, 3).map(p => `<p>${esc(p)}</p>`).join("")}</div>
    <div>
      <div class="side-img"><span>${esc(a.commitment || "Honest information, legal processing, and support for every worker before and after departure.")}</span></div>
      <dl class="facts">
        <div><dt>Legal name</dt><dd>MAM &amp; MAM Overseas Ltd.</dd></div>
        <div><dt>Recruiting licence</dt><dd>${rl}</dd></div>
        <div><dt>Approval</dt><dd>BMET, Govt. of Bangladesh</dd></div>
        ${established ? `<div><dt>Established</dt><dd>${esc(established.value)}</dd></div>` : ""}
        ${s.address ? `<div><dt>Head office</dt><dd>${esc(String(s.address).split(",").slice(-2).join(",").trim())}</dd></div>` : ""}
      </dl>
    </div>
  </div>
  <div class="stats" style="grid-template-columns:repeat(${tiles.length},1fr)">${tiles.map(([v, l]) => `<div class="stat"><strong>${v}</strong><span>${l}</span></div>`).join("")}</div>
  ${mv.length ? `<div class="mv">${mv.map((m, i) => `<div><div class="ico">${ic(i ? "Eye" : "Target")}</div><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p>${(m.points || []).length ? `<ul>${m.points.slice(0, 4).map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}</div>`).join("")}</div>` : ""}
  ${foot(2)}
</section>

<section class="page">
  ${head("What we do", "End-to-end services<br>for employers")}
  <p class="lead">Send us a demand letter. We handle everything until the worker arrives at your site.</p>
  <div class="svc">${SERVICES.map(([i, t, d]) => `<div class="card"><div class="ico">${ic(i)}</div><div><h3>${t}</h3><p>${d}</p></div></div>`).join("")}</div>
  <div class="band"><div><strong>One agency, one accountable team.</strong><p>From the demand letter to the worker's arrival, every step is handled and tracked by our own office.</p></div>${s.email ? `<span class="pill">${esc(s.email)}</span>` : ""}</div>
  ${foot(3)}
</section>

<section class="page">
  ${head("How we work", "From demand letter<br>to deployment")}
  <p class="lead">Every order follows the same eight steps, with an update to you at each one.</p>
  ${[0, 4].map(o => `<div class="proc"><div class="track"></div>${STEPS.slice(o, o + 4).map(([t, d], i) => `<div class="st"><div class="n">${o + i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>`).join("")}
  <div class="sec2"><div class="eyebrow">Why employers choose us</div><h2 style="font-size:19pt;margin-bottom:4mm">Reliable workers, handled the right way</h2>
    <div class="why">${WHY.map(([i, t, d]) => `<div class="card"><div class="ico">${ic(i)}</div><h3>${t}</h3><p>${d.replace("{RL}", rl)}</p></div>`).join("")}</div>
  </div>
  ${foot(4)}
</section>

<section class="page">
  ${head("Where we recruit for", "Destination countries")}
  <p class="lead">We recruit for employers in ${countries.length > 1 ? `${countries.slice(0, -1).join(", ")} and ${countries.at(-1)}` : countries[0] || "several countries"}.${live.size ? ` Open job orders right now: ${[...live].join(", ")}.` : ""}</p>
  <div class="ctry">${countries.slice(0, 9).map(c => `<div class="cc${live.has(c) ? " main" : ""}"><div class="ico">${ic("MapPin")}</div><div><strong>${esc(c)}</strong><span>${REGION[c] || "&nbsp;"}</span>${live.has(c) ? "<br><em>Hiring now</em>" : ""}</div></div>`).join("")}</div>
  ${trades.length ? `<div class="trades"><b>Trades in demand</b>${trades.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
  ${mgmt.length ? `<div class="sec2"><div class="eyebrow">Leadership</div><h2 style="font-size:19pt;margin-bottom:5mm">Management</h2>
    <div class="team" style="--n:${mgmt.length}">${mgmt.map(m => `<div class="tm"><div class="av"${m.photo?.id ? ` style="background-image:url(/api/files/${esc(m.photo.id)})"` : ""}>${m.photo?.id ? "" : esc(initials(m.name || ""))}</div><strong>${esc(m.name)}</strong><span>${esc(m.title)}</span></div>`).join("")}</div></div>` : ""}
  <div class="band" style="margin-top:9mm"><div class="ico" style="font-size:30px">${ic("ShieldCheck")}</div><div><strong>Licensed. Compliant. Accountable.</strong><p>Every worker we deploy is recruited under licence ${rl} and leaves Bangladesh with BMET emigration clearance.</p></div></div>
  ${foot(5)}
</section>

<section class="page back">
  ${head("Get in touch", "Let's build your<br>workforce together")}
  <p class="lead">Send your demand letter or enquiry and our office will guide you through the next steps.</p>
  <div class="rows">${contact.map(([i, k, v]) => `<div class="row"><div class="ico">${ic(i)}</div><div><b>${k}</b><span>${v}</span></div></div>`).join("")}</div>
  <div class="start"><div><div class="eyebrow" style="margin-top:0">To start an order, send us</div><ul>
    <li>Demand letter with trade, number of workers, salary and benefits</li>
    <li>Power of attorney in favour of ${name}</li>
    <li>Visa or work permit approval and the employment contract</li></ul></div>
    <div class="qr">${qrSvg(url)}<span>Scan to visit<br>${web}</span></div></div>
  <div class="seal"><img src="/brand/logo-192.webp" alt=""><div><strong>${name}</strong><p>Government licensed recruiting agency, Bangladesh</p></div><div class="lic"><small>LICENCE</small>${rl}</div></div>
  ${foot(6)}
</section>
</main>
<script>if(/[?&]print=1/.test(location.search)){addEventListener("load",function(){(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){window.print()},300)})})}</script>
</body></html>`;
}
