/* Passport Entry › NOC: the guardian's no-objection and consent letter (অভিভাবকের অনাপত্তিপত্র ও সম্মতিপত্র) for a worker going abroad.
   One PDF: page 1 the letter (the guardian and the witness sign it by hand), page 2 the guardian's NID (front and back) with
   the mobile number, page 3 the witness's NID with the mobile number. A4 at 200 dpi, like the office's Word file. */
import React from "react";
import { LuFileDown, LuEye, LuX, LuUpload, LuTrash2, LuUserRound, LuRotateCcw } from "react-icons/lu";
import { store, clPerson } from "../store.js";
import { act, toast, compressImage } from "../actions.js";
import { canvasPdf } from "../contract.js";
import { loadImg } from "../bhcLetter.js";
import { countryBn } from "../stampDoc.js";
import { saveBlob } from "../receipt.js";
import { Field } from "./shared.jsx";
import { passports, PassportPick, CountrySelect } from "./Passports.jsx";

const PW = 1654, PH = 2339, L = 150, R = 1504;
const FONT = 'Calibri, Carlito, "Noto Sans Bengali", "Nirmala UI", Vrinda, Arial, sans-serif';
const bn = s => String(s ?? "").replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
const up = s => String(s || "").trim().toUpperCase();
const ppKey = v => String(v || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();

/* the guardian's relation to the worker → how the letter names the worker */
const RELS = ["বাবা", "মা", "স্বামী", "স্ত্রী", "ভাই", "বোন", "চাচা", "মামা", "আইনগত অভিভাবক"];
const childWord = (female) => (female ? "কন্যা/স্ত্রী" : "পুত্র/স্বামী");

// a paragraph of runs [{t, b}] (b: bold) broken into lines that fit the width; each line a list of [text, bold]
function runLines(g, runs, w, size) {
  const words = [];
  for (const r of runs) String(r.t).split(/(\s+)/).forEach(p => { if (p === "") return; if (/^\s+$/.test(p)) words.push({ sp: true }); else words.push({ t: p, b: !!r.b }); });
  const lines = []; let cur = [], cw = 0;
  const wd = x => { g.font = `${x.b ? "bold " : ""}${size}px ${FONT}`; return g.measureText(x.t).width; };
  g.font = `${size}px ${FONT}`; const sp = g.measureText(" ").width;
  let pendingSp = false;
  for (const x of words) {
    if (x.sp) { pendingSp = cur.length > 0; continue; }
    const ww = wd(x), add = (pendingSp ? sp : 0) + ww;
    if (cur.length && cw + add > w) { lines.push(cur); cur = []; cw = 0; pendingSp = false; }
    cur.push({ ...x, sp: pendingSp && cur.length > 0 }); cw += (cur.length > 1 && pendingSp ? sp : 0) + ww; pendingSp = false;
  }
  if (cur.length) lines.push(cur);
  return { lines, sp };
}
function drawRuns(g, runs, x, y, w, size, lh, { justify = false } = {}) {
  const { lines, sp } = runLines(g, runs, w, size);
  lines.forEach((ln, i) => {
    const ws = ln.map(z => { g.font = `${z.b ? "bold " : ""}${size}px ${FONT}`; return g.measureText(z.t).width; });
    const gaps = ln.filter((z, k) => k > 0 && z.sp).length, used = ws.reduce((a, b) => a + b, 0) + gaps * sp;
    const extra = justify && i < lines.length - 1 && gaps ? (w - used) / gaps : 0;
    let cx = x;
    ln.forEach((z, k) => { if (k > 0 && z.sp) cx += sp + extra; g.font = `${z.b ? "bold " : ""}${size}px ${FONT}`; g.fillText(z.t, cx, y); cx += ws[k]; });
    y += lh;
  });
  return y;
}

/** the three pages, as canvases */
export async function drawNoc(v) {
  try { await Promise.all([document.fonts.load(`30px "Noto Sans Bengali"`, "অনাপত্তিপত্র"), document.fonts.load(`bold 30px "Noto Sans Bengali"`, "অনাপত্তিপত্র")]); } catch { /* the system's Bangla font */ }
  const mk = () => { const c = document.createElement("canvas"); c.width = PW; c.height = PH; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, PW, PH); g.fillStyle = "#111"; g.textBaseline = "alphabetic"; return [c, g]; };
  const [c1, g] = mk(), W = R - L, F = 27, LH = 44;
  const G = v.guardian, X = v.witness, K = v.worker, cb = v.countryBn || countryBn(v.country);
  let y = 210;
  // the title, bold and underlined
  g.font = `bold 42px ${FONT}`; g.textAlign = "center"; const T = "অভিভাবকের অনাপত্তিপত্র ও সম্মতিপত্র"; g.fillText(T, PW / 2, y);
  const tw = g.measureText(T).width; g.fillRect(PW / 2 - tw / 2, y + 10, tw, 3); g.textAlign = "left"; y += 110;
  const para = (runs, gap = 18, opt) => { y = drawRuns(g, runs, L, y, W, F, LH, opt) + gap; };
  para([{ t: "আমি নিম্নস্বাক্ষরকারী " }, { t: up(G.name), b: 1 }, { t: " পিতা/স্বামী/মাতা/আইনগত অভিভাবক, জাতীয় পরিচয়পত্র নং " }, { t: G.nid, b: 1 }, { t: " বর্তমান ঠিকানা " }, { t: up(G.address), b: 1 },
    { t: " এই মর্মে ঘোষণা ও প্রত্যয়ন করছি যে, আমার " + childWord(K.female) + " " }, { t: up(K.name), b: 1 }, { t: " পাসপোর্ট নং " }, { t: up(K.passport) + ",", b: 1 }, { t: ` ${cb} ` }, { t: up(v.employer), b: 1 },
    { t: " কোম্পানীতে/নিয়োগকর্তার কাছে " }, { t: up(v.job), b: 1 }, { t: " পদে কর্মসংস্থানের উদ্দেশ্যে বিদেশ গমনের সিদ্ধান্ত গ্রহণ করেছেন।" }], 34);
  para([{ t: "আমি তার বিদেশে কর্মসংস্থানের উদ্দেশ্যে গমনের বিষয়ে সম্পূর্ণ অবগত আছি এবং এ বিষয়ে আমার কোনো আপত্তি নেই। তিনি নিজ ইচ্ছায়, সুস্থ মস্তিষ্কে এবং কারও প্ররোচনা বা জবরদস্তি ব্যতিরেকে বিদেশে কর্মসংস্থানের জন্য সম্মতি প্রদান করেছেন।" }], 6, { justify: true });
  para([{ t: "আমি আরও ঘোষণা করছি যে-" }], 6);
  const items = [
    [{ t: `${cb} ` }, { t: up(v.employer), b: 1 }, { t: " কোম্পানীতে/নিয়োগকর্তার কাছে " }, { t: up(v.job), b: 1 }, { t: " পদে বিদেশে কর্মসংস্থানের উদ্দেশ্যে তার গমনের বিষয়ে আমার পূর্ণ সম্মতি রয়েছে এবং এ বিষয়ে আমার কোন আপত্তি নেই।" }],
    [{ t: "চাকরির প্রকৃতি, কর্মস্থল, বেতন-ভাতা, আবাসন, কর্মপরিবেশ এবং অন্যান্য সুযোগ-সুবিধা সম্পর্কে আমি সম্পূর্ণভাবে অবহিত আছি।" }],
    [{ t: "বিদেশে অবস্থানকালে কোন জরুরি পরিস্থিতি, দুর্ঘটনা, অসুস্থতা বা অন্য কোনো প্রয়োজন দেখা দিলে আমি অভিভাবক হিসেবে সংশ্লিষ্ট রিক্রুটিং এজেন্সির সাথে সমন্বয়পূর্বক প্রয়োজনীয় সহযোগিতা প্রদান করব এবং সকল প্রকার দায়িত্ব গ্রহণ করবো।" }],
    [{ t: "কর্মীর সাথে আমার পারিবারিক সম্পর্ক সত্য এবং এ মর্মে প্রদত্ত সকল তথ্য সঠিক।" }],
    [{ t: "এই অনাপত্তিপত্র আমি স্বেচ্ছায়, কোনো প্রকার চাপ, ভয়ভীতি বা প্ররোচনা ব্যতিরেকে প্রদান করছি।" }],
    [{ t: "প্রয়োজনবোধে জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো (বিএমইটি), প্রবাসী কল্যাণ ও বৈদেশিক কর্মসংস্থান মন্ত্রণালয় বা অন্য কোনো সরকারি কর্তৃপক্ষের নিকট উপস্থিত হয়ে এই সম্মতির সত্যতা নিশ্চিত করতে আমি বাধ্য থাকবো।" }],
  ];
  items.forEach((r, i) => para([{ t: `${bn(i + 1)}। ` }, ...r], 4, { justify: true }));
  y += 40;
  const [sigG, sigX] = await Promise.all([G.sig, X.sig].map(f => (f ? loadImg(f) : null)));
  const block = (title, rows, sign, sigImg) => {
    g.font = `bold ${F + 1}px ${FONT}`; g.fillText(title, L, y); const w = g.measureText(title).width; g.fillRect(L, y + 7, w, 2); y += LH + 8;
    for (const [l, val] of rows) { y = drawRuns(g, [{ t: `${l} : ` }, { t: val || "", b: 1 }], L, y, W, F, LH); }
    if (sign) {
      // the signature beside the label, its paper's white left out (multiply), sitting on the line; room is made above it so it never covers the address
      const sw = sigImg ? Math.min(380, sigImg.width * Math.min(100, sigImg.height) / sigImg.height) : 0, sh = sigImg ? sw * sigImg.height / sigImg.width : 0;
      if (sigImg) y += Math.max(0, sh - 46);
      g.font = `${F}px ${FONT}`; g.fillText(sign, L, y); const sx = L + g.measureText(sign).width + 20;
      if (sigImg) { g.save(); g.globalCompositeOperation = "multiply"; g.drawImage(sigImg, sx, y + 12 - sh, sw, sh); g.restore(); }
      y += LH; }
    y += 34;
  };
  block("কর্মীর তথ্য", [["নাম", up(K.name)], ["পাসপোর্ট নং", up(K.passport)], ["জাতীয় পরিচয়পত্র/জন্মনিবন্ধন নং", K.nid], ["স্থায়ী ঠিকানা", up(K.address)]]);
  block("অভিভাবকের তথ্য", [["নাম", up(G.name)], ["সম্পর্ক", G.rel], ["জাতীয় পরিচয়পত্র নং", G.nid], ["মোবাইল নং", G.mobile], ["স্থায়ী ঠিকানা", up(G.address)]], "অভিভাবকের স্বাক্ষর :", sigG);
  block("স্বাক্ষীর তথ্য", [["নাম", up(X.name)], ["সম্পর্ক", X.rel], ["জাতীয় পরিচয়পত্র নং", X.nid], ["মোবাইল নং", X.mobile], ["স্থায়ী ঠিকানা", up(X.address)]], "স্বাক্ষীর স্বাক্ষর :", sigX);
  const pages = [c1];
  // pages 2 and 3: an NID, front and back, and the mobile number under it
  for (const P of [G, X]) {
    const [c, h] = mk(); pages.push(c);
    const imgs = (await Promise.all([P.front, P.back].map(f => (f ? loadImg(f) : null)))).filter(Boolean);
    let yy = 200; const maxW = 950, maxH = imgs.length > 1 ? 700 : 1400;
    for (const im of imgs) { const s = Math.min(maxW / im.width, maxH / im.height), w = im.width * s, hh = im.height * s; h.drawImage(im, (PW - w) / 2, yy, w, hh); yy += hh + 70; }
    if (!imgs.length) { h.font = `30px ${FONT}`; h.fillStyle = "#999"; h.textAlign = "center"; h.fillText(`${P === G ? "অভিভাবকের" : "স্বাক্ষীর"} জাতীয় পরিচয়পত্রের কপি`, PW / 2, 600); h.textAlign = "left"; h.fillStyle = "#111"; yy = 700; }
    if (P.mobile) { h.font = `76px ${FONT}`; h.textAlign = "center"; h.fillText(String(P.mobile).trim(), PW / 2, Math.min(yy + 60, PH - 150)); h.textAlign = "left"; }
  }
  return pages;
}

/* ---------- the form ---------- */
const person = rel => ({ name: "", rel, nid: "", mobile: "", address: "", front: "", back: "", sig: "" });
const blank = () => ({ worker: { name: "", passport: "", nid: "", address: "", female: false }, country: "", countryBn: "", employer: "", job: "", guardian: person("বাবা"), witness: person("মা"), sameAddr: true });

// what the office already knows about a passport: the passport entries (BMET / visa) and the stamps made before
function known(pp) {
  const k = ppKey(pp); if (!k) return null;
  const L = passports().filter(p => ppKey(p.passport) === k);
  const cl = (store.S.clearances || []).find(c => ppKey(clPerson(c)?.passport) === k), cp = cl ? clPerson(cl) : null;
  if (!L.length && !cl) return null;
  const pick = f => { for (const p of L) { const v = f(p); if (v) return v; } return ""; };
  const st = (store.S.stamps?.list || []).find(t => (t.items || []).some(x => ppKey(x.passport) === k)), si = st?.items.find(x => ppKey(x.passport) === k);
  const J = p => p.job || {};
  return {
    worker: { name: pick(p => p.name) || cp?.name || "", passport: k, nid: pick(p => p.bmet?.nid), address: pick(p => p.bmet?.address || p.info?.address), female: /^f/i.test(pick(p => p.gender)) },
    country: st?.country || cl?.country || pick(p => p.country), employer: si?.employer || cl?.employer || pick(p => J(p).eu?.company || J(p).kw?.company || J(p).company),
    job: si?.job || pick(p => J(p).eu?.job || J(p).kw?.job || J(p).jobTitle || p.bmet?.profession || p.fiji?.profession),
    father: pick(p => p.bmet?.father || p.info?.fatherName), mother: pick(p => p.bmet?.mother || p.info?.motherName),
  };
}

/* a signature photo: whitened and cropped to the ink, so it sits on the signature line */
async function trimSig(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const sc = Math.min(1, 1000 / Math.max(img.width, img.height)), w = Math.round(img.width * sc), h = Math.round(img.height * sc);
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), px = d.data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, lum = 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2];
      if (lum > 185) { px[i] = px[i + 1] = px[i + 2] = 255; } else { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    g.putImageData(d, 0, 0);
    if (x1 < 0) return c.toDataURL("image/jpeg", 0.9);
    const m = 6, cx = Math.max(0, x0 - m), cy = Math.max(0, y0 - m), cw = Math.min(w, x1 + m) - cx, ch = Math.min(h, y1 + m) - cy;
    const o = document.createElement("canvas"); o.width = cw; o.height = ch; o.getContext("2d").drawImage(c, cx, cy, cw, ch, 0, 0, cw, ch);
    return o.toDataURL("image/png");
  } finally { URL.revokeObjectURL(url); }
}
function NidPick({ label, value, onChange, sig }) {
  const ref = React.useRef(null);
  const pickFile = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp)$/i.test(f.name)) return toast(sig ? "Choose a photo (JPG or PNG) of the signature." : "Choose a photo (JPG or PNG) of the NID.");
    try { onChange(sig ? await trimSig(f) : await compressImage(f, 1600, 0.85)); } catch { toast("This photo could not be read."); } };
  return <div className={`noc-nid${sig ? " sig" : ""}`}>
    <span className="small muted">{label}</span>
    {value ? <div className="noc-nid-img"><img src={value} alt={label} /><button type="button" className="btn sm link danger" onClick={() => onChange("")} aria-label={`Remove ${label}`}><LuTrash2 /></button></div>
      : <button type="button" className="btn sm" onClick={() => ref.current?.click()}><LuUpload /> Upload</button>}
    <input ref={ref} type="file" accept="image/*" hidden onChange={pickFile} />
  </div>;
}

/* the NID number from the card's front, the address from its back (read on the server) */
async function readNid(data, side, set) {
  toast(side === "front" ? "Reading the NID number…" : "Reading the address…");
  const r = await act("noc.readNid", { data, side }, { quiet: true });
  if (!r || r.error) return;
  if (side === "front") { if (r.nid) { set({ nid: r.nid }); toast(`NID number ${r.nid} read from the card. Check it.`); } else toast("The NID number could not be read from this photo. Enter it by hand."); }
  else { if (r.address) { set({ address: r.address }); toast("Address read from the back of the card. Check it."); } else toast("The address could not be read from this photo. Enter it by hand."); }
}
function PersonFields({ title, p, set, hint }) {
  return <div className="card noc-person">
    <h4><LuUserRound /> {title}</h4>{hint && <p className="muted small">{hint}</p>}
    <div className="fgrid">
      <Field label="Name"><input type="text" value={p.name} onChange={e => set({ name: e.target.value })} maxLength={80} data-notr /></Field>
      <Field label="Relation to the worker"><input type="text" list="noc-rels" value={p.rel} onChange={e => set({ rel: e.target.value })} maxLength={30} /></Field>
      <Field label="NID number"><input type="text" inputMode="numeric" value={p.nid} onChange={e => set({ nid: e.target.value.replace(/[^\d]/g, "") })} maxLength={17} /></Field>
      <Field label="Mobile number"><input type="tel" value={p.mobile} onChange={e => set({ mobile: e.target.value })} maxLength={20} placeholder="01XXXXXXXXX" /></Field>
      <Field label="Address" full><input type="text" value={p.address} onChange={e => set({ address: e.target.value })} maxLength={160} data-notr /></Field>
    </div>
    <div className="noc-nids"><NidPick label="NID front" value={p.front} onChange={front => { set({ front }); if (front) readNid(front, "front", set); }} /><NidPick label="NID back" value={p.back} onChange={back => { set({ back }); if (back) readNid(back, "back", set); }} /><NidPick label="Signature" sig value={p.sig} onChange={sig => set({ sig })} /></div>
  </div>;
}

export function NocMaker() {
  const [v, setV] = React.useState(blank), [prev, setPrev] = React.useState(null), [busy, setBusy] = React.useState("");
  const set = x => setV(o => ({ ...o, ...x })), setW = x => setV(o => ({ ...o, worker: { ...o.worker, ...x } }));
  const setP = (k, x) => setV(o => { const n = { ...o, [k]: { ...o[k], ...x } }; if (k === "guardian" && o.sameAddr && "address" in x && !o.witness.back) n.witness = { ...n.witness, address: x.address }; return n; });
  const [src, setSrc] = React.useState(""), last = React.useRef("");
  // a passport number: RAIMS Pre EC first; what it does not give (or when it finds nothing) comes from the office's own records
  const lookup = async pp => {
    const k = ppKey(pp); if (k.length < 8 || last.current === k) return; last.current = k;
    let got = false;
    if (store.S.raimsReady) {
      setSrc("…");
      const r = await act("raims.preEc", { passport: k, returnee: "no" }, { quiet: true });
      if (last.current !== k) return;
      if (r?.ok && r.entry?.name) { const e = r.entry, b = e.bmet || {};
        setV(o => ({ ...o, worker: { ...o.worker, passport: k, name: up(e.name), ...(b.nid ? { nid: String(b.nid).replace(/\D/g, "") } : {}), ...(b.address ? { address: up(b.address) } : {}), ...(e.gender ? { female: /^f/i.test(e.gender) } : {}) },
          guardian: { ...o.guardian, ...(b.father ? { name: up(b.father) } : {}), ...(b.address && !o.guardian.address ? { address: up(b.address) } : {}) },
          witness: { ...o.witness, ...(b.mother ? { name: up(b.mother) } : {}), ...(b.address && !o.witness.address ? { address: up(b.address) } : {}) } }));
        got = true; }
    }
    const fromRec = fill(k, got);
    setSrc(got ? (fromRec ? "raims+rec" : "raims") : fromRec ? "rec" : "none");
    toast(got ? "Filled from RAIMS Pre EC. Check and change anything you need." : fromRec ? (store.S.raimsReady ? "RAIMS Pre EC had nothing for this passport: filled from the office's records." : "Filled from the office's records.") : "No details found for this passport. Enter them by hand.");
  };
  const fill = (pp, keepFilled) => { const K = known(pp); if (!K) return false;
    if (keepFilled) { // Pre EC filled the worker and the parents: the records only fill what is still empty
      setV(o => ({ ...o, worker: { ...o.worker, ...Object.fromEntries(Object.entries(K.worker).filter(([f, x]) => x !== "" && !o.worker[f])) }, country: o.country || K.country, employer: o.employer || K.employer, job: o.job || K.job,
        guardian: { ...o.guardian, name: o.guardian.name || K.father }, witness: { ...o.witness, name: o.witness.name || K.mother } }));
      return true; }
    setV(o => ({ ...o, worker: { ...o.worker, ...Object.fromEntries(Object.entries(K.worker).filter(([, x]) => x !== "")) }, country: K.country || o.country, employer: K.employer || o.employer, job: K.job || o.job,
      guardian: { ...o.guardian, name: o.guardian.name || K.father, address: o.guardian.address || K.worker.address }, witness: { ...o.witness, name: o.witness.name || K.mother, address: o.witness.address || K.worker.address } }));
    return true; };
  const check = () => {
    const miss = [[v.worker.name, "the worker's name"], [v.worker.passport, "the passport number"], [v.country, "the country"], [v.employer, "the employer / company"], [v.job, "the job"],
      [v.guardian.name, "the guardian's name"], [v.guardian.nid, "the guardian's NID number"], [v.witness.name, "the witness's name"], [v.witness.nid, "the witness's NID number"]].find(([x]) => !String(x || "").trim());
    if (miss) { toast(`Enter ${miss[1]}.`); return false; }
    if (!v.guardian.front || !v.witness.front) toast("Tip: upload the NID copies (front and back) of both; they go on pages 2 and 3.");
    return true;
  };
  const name = () => `${up(v.worker.name).replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "") || "WORKER"}_NOC.pdf`;
  const preview = async () => { if (!check()) return; setBusy("p"); try { setPrev((await drawNoc(v)).map(c => c.toDataURL("image/jpeg", 0.8))); } finally { setBusy(""); } };
  const download = async () => { if (!check()) return; setBusy("d"); try { saveBlob(await canvasPdf(await drawNoc(v), "a4"), name()); } finally { setBusy(""); } };
  return <>
    <div className="ec-head"><div><h2>NOC</h2><p className="muted small">The guardian's no-objection and consent letter (অভিভাবকের অনাপত্তিপত্র ও সম্মতিপত্র). The PDF has 3 pages: the letter, the guardian's NID copy and the witness's NID copy (front and back, with the mobile number). The guardian and the witness sign page 1 by hand.</p></div>
      <button className="btn" onClick={() => { setV(blank()); setPrev(null); setSrc(""); last.current = ""; }}><LuRotateCcw /> New NOC</button></div>
    <datalist id="noc-rels">{RELS.map(r => <option key={r} value={r} />)}</datalist>
    <div className="card">
      <h4>Worker</h4>
      {src && <p className="small muted">{src === "…" ? "Looking up RAIMS Pre EC…" : src === "raims" ? "From RAIMS Pre EC." : src === "raims+rec" ? "From RAIMS Pre EC; the country, employer and job from the office's records." : src === "rec" ? "From the office's records (passport entries, clearances and stamps)." : "Nothing found for this passport: enter the details by hand."}</p>}
      <div className="fgrid">
        <Field label={<span className="field-head">Passport number<PassportPick onPick={p => { setW({ passport: ppKey(p.passport) }); lookup(p.passport); }} /></span>}>
          <input type="text" value={v.worker.passport} onChange={e => { const no = e.target.value.toUpperCase(); setW({ passport: no }); if (ppKey(no).length >= 9) lookup(no); }} onBlur={e => lookup(e.target.value)} maxLength={20} placeholder="A01234567" style={{ textTransform: "uppercase" }} /></Field>
        <Field label="Name"><input type="text" value={v.worker.name} onChange={e => setW({ name: e.target.value })} maxLength={80} data-notr /></Field>
        <Field label="NID / birth registration number"><input type="text" inputMode="numeric" value={v.worker.nid} onChange={e => setW({ nid: e.target.value.replace(/[^\d]/g, "") })} maxLength={17} /></Field>
        <Field label="Gender"><select value={v.worker.female ? "f" : "m"} onChange={e => setW({ female: e.target.value === "f" })}><option value="m">Male (পুত্র/স্বামী)</option><option value="f">Female (কন্যা/স্ত্রী)</option></select></Field>
        <Field label="Permanent address" full><input type="text" value={v.worker.address} onChange={e => setW({ address: e.target.value })} maxLength={160} data-notr /></Field>
        <Field label="Country"><CountrySelect value={v.country} onChange={c => set({ country: c, countryBn: "" })} /></Field>
        <Field label="Country in Bangla" hint="As written in the letter"><input type="text" value={v.countryBn || countryBn(v.country)} onChange={e => set({ countryBn: e.target.value })} maxLength={40} /></Field>
        <Field label="Employer / company"><input type="text" value={v.employer} onChange={e => set({ employer: e.target.value })} maxLength={120} data-notr /></Field>
        <Field label="Job"><input type="text" value={v.job} onChange={e => set({ job: e.target.value })} maxLength={80} data-notr /></Field>
      </div>
    </div>
    <div className="noc-people">
      <PersonFields title="Guardian (signs the letter)" hint="Usually the father." p={v.guardian} set={x => setP("guardian", x)} />
      <PersonFields title="Witness" hint="Usually the mother." p={v.witness} set={x => setP("witness", x)} />
    </div>
    <label className="row6 small mt8"><input type="checkbox" checked={v.sameAddr} onChange={e => set({ sameAddr: e.target.checked })} /> The witness lives at the guardian's address</label>
    <div className="row tight mt14">
      <button className="btn" onClick={preview} disabled={!!busy}><LuEye /> {busy === "p" ? "Making…" : "Preview"}</button>
      <button className="btn pri" onClick={download} disabled={!!busy}><LuFileDown /> {busy === "d" ? "Making…" : "Download PDF"}</button>
    </div>
    {prev && <div className="bhc-prev mt10">{prev.map((src, i) => <img key={i} src={src} alt={`NOC page ${i + 1}`} />)}<button type="button" className="btn sm link" onClick={() => setPrev(null)}><LuX /> Close preview</button></div>}
  </>;
}
