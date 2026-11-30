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
