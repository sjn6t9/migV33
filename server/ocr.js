// Reading scanned passport and Kuwait visa pages (the pictures inside a PDF from a phone scanner) with Tesseract OCR,
// when it is installed on the server (tesseract-ocr with the English and Arabic data).
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const ocrReady = () => new Promise(res => execFile("tesseract", ["--list-langs"], { timeout: 8000 }, (e, out, err) => res(!e && /\bara\b/.test(String(out) + String(err)) && /\beng\b/.test(String(out) + String(err)))));

// the JPEG pictures in a PDF, largest first (one per scanned page)
export function pdfJpegs(buf) {
  const s = buf.toString("latin1"), out = []; let i = 0;
  while ((i = s.indexOf("/DCTDecode", i)) >= 0) {
    const st = s.indexOf("stream", i); if (st < 0) break; let a = st + 6; if (s[a] === "\r") a++; if (s[a] === "\n") a++;
    const e = s.indexOf("endstream", a); if (e < 0) break;
    const w = +(/\/Width\s+(\d+)/.exec(s.slice(Math.max(0, i - 400), st)) || [])[1] || 0, h = +(/\/Height\s+(\d+)/.exec(s.slice(Math.max(0, i - 400), st)) || [])[1] || 0;
    let b = buf.subarray(a, e); const end = b.lastIndexOf(Buffer.from([0xff, 0xd9])); if (end > 0) b = b.subarray(0, end + 2);
    if (b[0] === 0xff && b[1] === 0xd8 && w * h > 200000) out.push({ jpg: Buffer.from(b), w, h });
    i = e;
  }
  return out;
}
const run = (args, ms = 60000) => new Promise((res, rej) => execFile("tesseract", args, { timeout: ms, maxBuffer: 16 * 1024 * 1024 }, (e, out) => e ? rej(e) : res(String(out))));
const tmp = (ext, data) => { const f = path.join(os.tmpdir(), `mamocr-${process.pid}-${Math.random().toString(36).slice(2)}.${ext}`); fs.writeFileSync(f, data); return f; };
// words with their boxes
async function words(file, lang, psm = 11) {
  const tsv = await run([file, "stdout", "-l", lang, "--psm", String(psm), "tsv"]);
  return tsv.split("\n").slice(1).map(l => l.split("\t")).filter(c => c.length >= 12 && c[11].trim()).map(c => ({ x: +c[6], y: +c[7], w: +c[8], h: +c[9], t: c[11].trim(), line: `${c[2]}-${c[3]}-${c[4]}` }));
}
async function text(file, lang, psm) { return (await run([file, "stdout", "-l", lang, "--psm", String(psm)])).trim(); }

const magick = (args, ms = 30000) => new Promise((res, rej) => execFile("convert", args, { timeout: ms }, e => e ? rej(e) : res()));
const arScore = t => (t.match(/[ء-ي]/g) || []).length + (/شرك|مؤسس|مجموع|مطاعم|مطعم|مصنع|فندق/.test(t) ? 40 : 0);

/* each page: the passport data page (MRZ "P<BGD…") gives the passport number, the name and where the holder's
   signature is; the Kuwait e-visa page gives the occupation and the sponsor (company) in Arabic */
export async function readPassportVisa(buf) { return readScanPages(pdfJpegs(buf)); }
// a photo (JPEG, PNG or WebP) as one page
export async function imagePage(buf) {
  const f = tmp("img", buf), j = f.replace(/\.img$/, ".jpg");
  try {
    await magick([f, "-auto-orient", "-quality", "92", j]);
    const dim = await new Promise((res, rej) => execFile("identify", ["-format", "%w %h", j], { timeout: 15000 }, (e, o) => e ? rej(e) : res(String(o))));
    const [w, h] = dim.trim().split(/\s+/).map(Number); return { jpg: fs.readFileSync(j), w, h };
  } finally { fs.rmSync(f, { force: true }); fs.rmSync(j, { force: true }); }
}
export async function readScanPages(pages) {
  const out = { pages: pages.length };
  for (const [n, p] of pages.entries()) {
    const f = tmp("jpg", p.jpg), g = f.replace(/\.jpg$/, ".png"); // the page twice as large, grey, full contrast: OCR reads it far better
    try {
      await magick([f, "-resize", "200%", "-colorspace", "Gray", "-normalize", g]);
      const W = await words(g, "eng", 11), H = p.h * 2, Wd = p.w * 2;
      const mrz = W.find(x => /^P<[A-Z]{3}/.test(x.t));
      if (mrz && out.passportPage === undefined) { // the bio page: the holder's signature sits above the MRZ, right of the centre
        out.passportPage = n; out.passportJpg = p.jpg;
        out.sigBox = [0.6, Math.max(0, (mrz.y - H * 0.079) / H), 0.21, 0.037];
        const lines = Object.values(W.reduce((m, x) => ((m[x.line] ||= []).push(x), m), {})).map(l => l.sort((a, b) => a.x - b.x).map(x => x.t).join("").replace(/\s+/g, ""));
        const l1 = lines.find(l => /^P<[A-Z]{3}/.test(l)), l2 = lines.find(l => /^[A-Z][0-9]{7,8}[0-9<][A-Z]{3}[0-9]{6}/.test(l));
        if (l1) { const [sur = "", given = ""] = l1.slice(5).split(/<</); const clean = t => t.replace(/<+/g, " ").replace(/[^A-Z ]/g, "").trim(); out.name = `${clean(given)} ${clean(sur)}`.trim(); }
        if (l2) out.passport = l2.slice(0, 9).replace(/<$/, "");
      }
      const occ = W.find(x => /^occupation$/i.test(x.t));
      if (occ && out.job === undefined) {
        // the occupation: the words on the next line under "Occupation", on its side of the page
        const below = W.filter(x => x.y > occ.y + occ.h * 0.8 && x.y < occ.y + occ.h * 4 && x.x > occ.x - Wd * 0.06 && x.x < occ.x + Wd * 0.3 && /[A-Za-z/&]/.test(x.t)).sort((a, b) => a.y - b.y);
        const ln = below.length ? below.filter(x => Math.abs(x.y - below[0].y) < occ.h * 0.8) : [];
        out.job = ln.sort((a, b) => a.x - b.x).map(x => x.t).join(" ").replace(/[^A-Za-z /&-]/g, "").replace(/\s+/g, " ").trim();
        if (!/^[A-Z][A-Z /&-]{2,}$/.test(out.job)) out.job = ""; // the visa prints the occupation in capitals: anything else was misread
        // the sponsor: the Arabic line just above the visa's MRZ line ("V…KWT…"), on the right
        const vz = W.find(x => /^V[A-Z<]{0,3}KWT/i.test(x.t)) || W.filter(x => /<<</.test(x.t)).sort((a, b) => a.y - b.y)[0];
        if (vz) {
          let best = "";
          for (const k of [4.7, 4.2, 5.2, 3.7]) {
            const y0 = Math.max(0, Math.round(vz.y - vz.h * k)), hh = Math.round(vz.h * 2.5), c = g.replace(/\.png$/, `-c${k}.png`);
            await magick([g, "-crop", `${Math.round(Wd * 0.4)}x${hh}+${Math.round(Wd * 0.48)}+${y0}`, "+repage", "-resize", "200%", c]);
            // the words Tesseract is sure of (noise at the crop's edge reads as short, low-confidence words)
            const tsv = await run([c, "stdout", "-l", "ara", "--psm", "7", "tsv"]).catch(() => "");
            const ws = tsv.split("\n").slice(1).map(l => l.split("\t")).filter(x => x.length >= 12 && x[11].trim()).map(x => ({ c: +x[10], t: x[11].trim(), x: +x[6] }));
            const t = ws.filter(x => x.c >= 35).sort((a, b) => b.x - a.x).map(x => x.t).join(" ").replace(/[^؀-ۿ ]/g, " ").replace(/\s+/g, " ").trim(); fs.rmSync(c, { force: true });
            if (arScore(t) > arScore(best)) best = t;
          }
          out.companyAr = best.replace(/^ركه\b/, "شركه").replace(/^الكفيل:?\s*/, "").split(" ").filter(Boolean).reduce((a, t) => (a.push(t), a), []).join(" ").replace(/^(\S{1,2}\s+)+|(\s+\S{1,2})+$/g, "").trim(); // short bits of noise at either end
        }
      }
    } catch (e) { out.error = String(e.message || e).slice(0, 200); }
    finally { fs.rmSync(f, { force: true }); fs.rmSync(g, { force: true }); }
  }
  return out;
}

/* ---------- a passport copy (the data page, a scan or a photo): the MRZ gives the name, passport number, nationality,
   date of birth, sex and expiry; the printed labels give place of birth, issue date, issuing authority and, on the older
   passports, the father's and mother's names and the address. Whatever cannot be read stays empty. ---------- */
const MON = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
const isoDay = (y, m, d) => (y && m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : "");
const yymmdd = (t, past) => { const v = String(t).replace(/O/g, "0").replace(/[IL]/g, "1").replace(/S/g, "5").replace(/B/g, "8"); if (!/^\d{6}$/.test(v)) return "";
  const yy = +v.slice(0, 2), now = new Date().getUTCFullYear() % 100, y = past ? (yy > now ? 1900 + yy : 2000 + yy) : 2000 + yy; return isoDay(y, +v.slice(2, 4), +v.slice(4, 6)); };
const printedDay = t => { const m = /(\d{1,2})\s*[ /.-]?\s*([A-Z]{3})[A-Z]*\s*[ /.-]?\s*((?:19|20)\d{2})/i.exec(String(t)); return m && MON[m[2].toUpperCase()] ? isoDay(+m[3], MON[m[2].toUpperCase()], +m[1]) : ""; };
// words → rows (words whose middles are on one level), left to right
const toRows = W => { const rows = [];
  for (const w of [...W].sort((a, b) => a.y + a.h / 2 - (b.y + b.h / 2))) { const m = w.y + w.h / 2, r = rows.find(r => Math.abs(r.m - m) < Math.max(r.h, w.h) * 0.55);
    if (r) { r.w.push(w); r.h = Math.max(r.h, w.h); } else rows.push({ m, h: w.h, w: [w] }); }
  for (const r of rows) { r.w.sort((a, b) => a.x - b.x); r.y = Math.min(...r.w.map(w => w.y)); r.t = r.w.map(w => w.t).join(" "); }
  return rows.sort((a, b) => a.y - b.y); };
// the MRZ name line: "<" is often read as K, so "ISLAMK<SUJON<<<KKK" → surname ISLAM, given names SUJON
const mrzName = l1 => { let r = l1.slice(5); const kk = r.search(/K<(?!<)/), dd = r.indexOf("<<"); if (kk >= 0 && (dd < 0 || kk < dd)) r = r.slice(0, kk) + "<<" + r.slice(kk + 2);
  const i = r.indexOf("<<"), sur = i < 0 ? r : r.slice(0, i), giv = i < 0 ? "" : r.slice(i + 2).replace(/<[<K\s]*$/, "").replace(/[<K]{3,}.*$/, "");
  const clean = t => t.replace(/<+/g, " ").replace(/[^A-Z ]/g, "").replace(/\s+/g, " ").trim(); return { surname: clean(sur), given: clean(giv) }; };
export async function readPassportBio(pages) {
  const out = {};
  for (const p of pages) {
    const f = tmp("jpg", p.jpg), g = f.replace(/\.jpg$/, ".png"), g2 = f.replace(/\.jpg$/, "-b.png");
    try {
      await magick([f, "-auto-orient", "-resize", p.w * p.h > 6e6 ? "100%" : "200%", "-colorspace", "Gray", "-normalize", g]);
      const R = toRows(await words(g, "eng", 11));
      // the MRZ: two lines of 44 characters at the foot of the data page (a visa's MRZ starts with V and is skipped)
      const flat = R.map(r => r.t.replace(/\s+/g, "").toUpperCase().replace(/[«‹]/g, "<"));
      const i1 = flat.findIndex(t => /^P[<K]?[A-Z]{3}[A-Z<]{4,}/.test(t) && /<|KK/.test(t.slice(5)));
      const mrz = i1 >= 0 && !out.passport;
      if (mrz) {
        const l1 = flat[i1].replace(/^PK/, "P<"), l2 = flat.slice(i1 + 1).find(t => /^[A-Z0-9<]{9}[0-9O<][A-Z<]{3}[0-9OIS]{6}/.test(t)) || "";
        const nm = mrzName(l1); out.surname = nm.surname; out.given = nm.given; out.mrzName = `${nm.given} ${nm.surname}`.trim();
        if (l2) {
          out.passport = l2.slice(0, 9).replace(/<+$/, "");
          const nat = l2.slice(10, 13); out.nationalityCode = nat; if (nat === "BGD") out.nationality = "BANGLADESHI";
          out.dob = yymmdd(l2.slice(13, 19), true); out.sex = { M: "Male", F: "Female" }[l2[20]] || ""; out.expiry = yymmdd(l2.slice(21, 27), false);
          const pn = l2.slice(28, 42).replace(/<+/g, ""); if (/^\d{10,17}$/.test(pn)) out.personalNo = pn;
        }
      }
      // the personal data page (label on the left, value on its right): Name, Father's Name, Mother's Name, Spouse's Name, Permanent Address
      const LABELS = [["name", /^Name\b/i], ["fatherName", /Father['’]?s?\s*Name/i], ["motherName", /Mother['’]?s?\s*Name/i], ["spouseName", /Spouse['’]?s?\s*Name/i], ["address", /Permanent\s*Address/i]];
      const isLabel = r => /Name|Address|Contact|Relationship|Telephone|Emergency/i.test(r.w[0]?.t || "") || /^(Father|Mother|Spouse|Permanent|Emergency|Telephone|Relationship)/i.test(r.t);
      const val = (re, k) => { const i = R.findIndex(r => re.test(r.t) || re.test(r.w.slice(0, 3).map(w => w.t).join(" "))); if (i < 0) return "";
        const r = R[i], cap = t => /^[A-Z0-9][A-Z0-9,./()+-]+$/.test(t) && /[A-Z0-9]{2}/.test(t), k0 = r.w.findIndex(w => cap(w.t)), lw = k0 < 0 ? r.w : r.w.slice(0, k0), lx = Math.max(...(lw.length ? lw : r.w.slice(0, 1)).map(w => w.x + w.w));
        let v = r.w.filter(w => w.x > lx && /^[A-Z0-9,./()+-]+:?$/.test(w.t = w.t.replace(/!/g, "I"))).map(w => w.t).join(" "), vx = (r.w.find(w => w.x > lx) || {}).x;
        if (!v) { const nx = R.find((x, j) => j > i && j < i + 3 && x.y < r.y + r.h * 1.6 && !isLabel(x)); if (nx) { v = nx.t; vx = nx.w[0].x; } }
        if (k === "address" && v && vx) for (const x of R.slice(i + 1, i + 3)) { if (isLabel(x) || Math.abs(x.w[0].x - vx) > r.h * 1.5 || x.y > r.y + r.h * 5) break; v += ", " + x.t; }
        return v.replace(/\s+/g, " ").replace(/[^A-Z0-9 ,./()+-]/g, "").replace(/^[\s:,.-]+|[\s:,.-]+$/g, "").trim(); };
      for (const [k, re] of LABELS) if (!out[k]) { const v = val(re, k); if (v && v.length >= 3 && (k === "address" || /^[A-Z. ]+$/.test(v))) out[k] = v; }
      // the data page's printed fields (small print on a coloured background): read again with more contrast, then pick by pattern
      if (mrz) {
        await magick([f, "-auto-orient", "-resize", p.w * p.h > 6e6 ? "125%" : "250%", "-colorspace", "Gray", "-level", "20%,70%", g2]);
        const R2 = toRows(await words(g2, "eng", 11)), T = R2.map(r => r.t).join("\n");
        const days = [...T.matchAll(/(\d{1,2})\s?([A-Z]{3})\s?((?:19|20)\d{2})/g)].map(m => printedDay(m[0])).filter(Boolean);
        const iss = days.filter(d => d !== out.dob && d !== out.expiry && (!out.dob || d > out.dob)).sort().pop(); if (iss) out.issueDate = iss;
        const au = [...T.matchAll(/\b((?:DIP|RPO|BMRP|DPO|MRP|BHC|BDE)\s?\/\s?[A-Z]{2,}(?: [A-Z]{2,4}\b)?|[A-Z]{2,5}\/[A-Z]{3,})/g)].map(m => m[1].replace(/\s*\/\s*/, "/")).filter(t => !/^P\/|BGD/.test(t)).sort((a, b) => b.length - a.length)[0];
        if (au) out.authority = au.replace(/^(\S+\/)(DH)\s?(AKA)$/, "$1DHAKA").replace(/ (?!AKA$)\S+$/, "").replace(/\/DH(?:A|AK)?$/, "/DHAKA");
        // place of birth: on the sex row ("M  MANIKGANJ  DIP/DHAKA"), the word(s) after the single letter
        const sr = R2.find(r => /^[MF]$/.test(r.w[0]?.t || "") && r.w.length > 1 && /^[A-Z]{3,}/.test(r.w[1].t));
        if (sr) { const bp = sr.w.slice(1).map(w => w.t).filter(t => /^[A-Z][A-Z-]{2,}$/.test(t) && !(out.authority || "").includes(t)).join(" "); if (bp) out.birthPlace = bp; }
        if (!out.dob) { const d = days.sort()[0]; if (d) out.dob = d; }
      }
    } catch (e) { out.error = String(e.message || e).slice(0, 200); }
    finally { for (const x of [f, g, g2]) fs.rmSync(x, { force: true }); }
    if (out.passport && out.fatherName) break;
  }
  // the name as printed on the personal data page; otherwise from the MRZ
  if (!out.name || !/^[A-Z][A-Z. ]{2,}$/.test(out.name)) out.name = out.mrzName || out.name || "";
  delete out.mrzName;
  return out;
}

/* ---------- Bangladesh NID card: the NID number (front) and the address (back) ----------
   The Bangla address needs Tesseract's Bangla data ("ben"). The server's packages have English and Arabic only, and the
   app cannot install packages, so the Bangla data is fetched once into the app's own folder (with a copy of the English data:
   Tesseract reads every language from one folder). */
const BN_DIGITS = "০১২৩৪৫৬৭৮৯", toLatinDigits = s => String(s).replace(/[০-৯]/g, d => BN_DIGITS.indexOf(d));
let tdDir = null, tdBusy = null;
async function systemTessdata() {
  const out = await new Promise(res => execFile("tesseract", ["--list-langs"], { timeout: 8000 }, (e, o, er) => res(String(o) + String(er))));
  const m = /"([^"]+)"/.exec(out); return m ? m[1] : "";
}
export async function bnTessdata(dataDir) {
  if (tdDir) return tdDir;
  if (tdBusy) return tdBusy;
  tdBusy = (async () => {
    const sys = await systemTessdata();
    if (sys && fs.existsSync(path.join(sys, "ben.traineddata"))) return (tdDir = sys); // installed with the system's packages
    const dir = path.join(dataDir, "tessdata"); fs.mkdirSync(dir, { recursive: true });
    for (const l of ["eng", "osd"]) { const to = path.join(dir, `${l}.traineddata`), from = sys && path.join(sys, `${l}.traineddata`); if (!fs.existsSync(to) && from && fs.existsSync(from)) fs.copyFileSync(from, to); }
    const ben = path.join(dir, "ben.traineddata");
    if (!fs.existsSync(ben) || fs.statSync(ben).size < 100000) {
      const r = await fetch("https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main/ben.traineddata");
      if (!r.ok) throw new Error(`Bangla OCR data: HTTP ${r.status}`);
      const b = Buffer.from(await r.arrayBuffer()); if (b.length < 100000) throw new Error("Bangla OCR data: the file is too small.");
      fs.writeFileSync(ben + ".part", b); fs.renameSync(ben + ".part", ben);
    }
    return (tdDir = dir);
  })().finally(() => { tdBusy = null; });
  return tdBusy;
}
const runIn = (dir, args, ms = 60000) => run(dir ? ["--tessdata-dir", dir, ...args] : args, ms);
async function prep(buf, extra = []) { // the photo upright, twice as large, grey and sharp
  const f = tmp("img", buf), g = f.replace(/\.img$/, ".png");
  await magick([f, "-auto-orient", "-resize", "2000x2000>", "-resize", "150%", "-colorspace", "Gray", "-normalize", ...extra, g]); fs.rmSync(f, { force: true }); return g;
}
/* the NID number on the front: "ID NO: 2358478291" (old card), "NID No. 123 456 7890" (smart card); 10, 13 or 17 digits */
export async function readNidFront(buf, dataDir) {
  const g = await prep(buf);
  try {
    let dir = null; try { dir = await bnTessdata(dataDir); } catch { /* English is enough for the number */ }
    const txt = toLatinDigits(await runIn(dir, [g, "stdout", "-l", dir ? "eng+ben" : "eng", "--psm", "6"]));
    const ok = d => [10, 13, 17].includes(d.length);
    const lab = /(?:N\s*I\s*D|I\s*D)\s*(?:N\s*[O0o]|No|NO)?\s*[.:;,]?\s*([0-9][0-9 ]{8,22}[0-9])/i.exec(txt);
    if (lab) { const d = lab[1].replace(/\s+/g, ""); if (ok(d)) return { nid: d }; }
    const runs = (txt.match(/[0-9][0-9 ]{8,22}[0-9]/g) || []).map(x => x.replace(/\s+/g, "")).filter(ok);
    // the date of birth and the like are not 10/13/17 digits; the longest left is the number
    return { nid: runs.sort((a, b) => b.length - a.length)[0] || "", text: txt.slice(0, 600) };
  } finally { fs.rmSync(g, { force: true }); }
}
/* the address on the back: the text after "ঠিকানা:" up to the blood group / place of birth line */
export async function readNidBack(buf, dataDir) {
  const dir = await bnTessdata(dataDir);
  const g = await prep(buf);
  try {
    const raw = await runIn(dir, [g, "stdout", "-l", "ben+eng", "--psm", "6"]);
    const txt = raw.replace(/\r/g, ""), L = txt.split("\n").map(x => x.trim()).filter(Boolean);
    // the address line: "ঠিকানা:" (often read a little wrong: "ঠকানা", "ঠকালা", "কানা"), else the line(s) before the blood group
    const isLab = l => /(ঠি?\s*ক[ািী]?\s*[নল]\s*া|^[^:]{0,6}কা\s*না)\s*[:ঃ;.]/.test(l), isEnd = l => /রক্ত|Blood|জন্মস্থান|জন্ম স্থান|মুদ্রণ|প্রদানের তারিখ|স্বাক্ষর/i.test(l);
    let at = L.findIndex(isLab), lines = [];
    const notice = l => /অনুরোধ|সম্পত্তি|সম্প[ঞত্তি]+|পোস্ট অফিস|পোষ্ট অফিস|কার্ডটি|গণপ্রজাতন্ত্রী/.test(l);
    if (at < 0) { // no label read: the line with the most Bangla words and a comma, between the notice and the signature / blood group
      const bn = l => (l.match(/[\u0980-\u09FF]+/g) || []).length;
      const cand = L.map((l, k) => ({ l, k })).filter(({ l }) => !notice(l) && !isEnd(l) && /,/.test(l) && bn(l) >= 2).sort((x, y) => bn(y.l) - bn(x.l));
      if (cand.length) at = cand[0].k; else { const e = L.findIndex(isEnd); if (e > 0) at = e - 1; }
    }
    if (at >= 0) for (let k = at; k < Math.min(L.length, at + 3) && !isEnd(L[k]) && !notice(L[k]) && (k === at || /,/.test(L[k])); k++) lines.push(k === at && isLab(L[k]) ? L[k].replace(/^.*?[:ঃ;]\s*/, "") : L[k]);
    let a = lines.join(", ")
      .split(/\s+/).filter(w => !/[A-Za-z]/.test(w) && !/^[|_—–=\\/'"`~^*]+$/.test(w)).join(" ")   // OCR noise: Latin letters and stray marks (the address is in Bangla)
      .replace(/[\u0980-\u09FF/]+\s*[:ঃ;]\s*/g, "")                                                    // the labels: গ্রাম/রাস্তা:, ডাকঘর:, উপজেলা: …
      .replace(/(^|[\s,])(ঠি?কা?[নল]া|কা[নল]া|ঠকা[নল]া|গ্রাম[^\s,]{0,4}?(?:রাস্তা|রান্তা|রাস্তো|স্তা|ন্তা)|গ্রাম\/?\s*রাস্তা|বাসা\/?\s*হোল্ডিং|[ডভ]াকঘ্?ব?র|উপজেলা|থানা|জেলা)(?=[\s,]|$)/g, "$1")   // … also when the colon was not read
      .replace(/[^\s,()\-০-৯0-9\u0980-\u09FF]+/g, " ")
      .replace(/\s*,\s*(,\s*)+/g, ", ").replace(/\s{2,}/g, " ").replace(/^[\s,:\-|]+|[\s,:\-|]+$/g, "").trim();
    return { address: a.slice(0, 200), text: txt.slice(0, 800) };
  } finally { fs.rmSync(g, { force: true }); }
}
