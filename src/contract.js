// Employment contract: the country's contract form (a clean scan of the real form) with the worker's and the
// company's details written in the right places — English/Latin on the left, Arabic on the right —
// new barcodes with their numbers, and (if wanted) the worker's signature from the passport copy and a company signature.
import { arPart } from "./vcardLocale.js";

/* ---------- Arabic for names and jobs ---------- */
const EXTRA = { asif: "آصف", shahidullah: "شهيد الله", abdullah: "عبد الله", ullah: "الله", shahid: "شهيد", rakib: "راكب", sabbir: "صابر", sumon: "سومون",
  razaul: "رضاء الحق", haque: "حق", hoque: "حق", haq: "حق", kader: "قادر", nishan: "نيشان", rifat: "رفعت", malitha: "ماليثا", rayhan: "ريحان", rayhan2: "ريحان",
  prodhan: "برادهان", naeem: "نعيم", munna: "منا", humayun: "همايون", saikot: "سايكوت", das: "داس", sujon: "سوجون", jony: "جوني", babu: "بابو", mia: "ميا", miah: "ميا" };
// letter by letter, for names not in the list (a good start that the office can correct)
const PH = [["sh", "ش"], ["kh", "خ"], ["gh", "غ"], ["th", "ث"], ["ch", "تش"], ["dh", "ذ"], ["ph", "ف"], ["oo", "و"], ["ee", "ي"], ["ai", "اي"], ["ay", "اي"], ["ou", "و"],
  ["a", "ا"], ["b", "ب"], ["c", "ك"], ["d", "د"], ["e", "ي"], ["f", "ف"], ["g", "ج"], ["h", "ه"], ["i", "ي"], ["j", "ج"], ["k", "ك"], ["l", "ل"], ["m", "م"], ["n", "ن"],
  ["o", "و"], ["p", "ب"], ["q", "ق"], ["r", "ر"], ["s", "س"], ["t", "ت"], ["u", "و"], ["v", "ف"], ["w", "و"], ["x", "كس"], ["y", "ي"], ["z", "ز"]];
function phon(w) {
  let s = w.toLowerCase().replace(/[^a-z]/g, ""), out = "";
  for (let i = 0; i < s.length;) { const hit = PH.find(([k]) => s.startsWith(k, i)); if (!hit) { i++; continue; }
    // short vowels inside a word are usually not written in Arabic
    if (out && i + hit[0].length < s.length && ["a", "e", "i", "o", "u"].includes(hit[0]) && !["aa", "ee", "oo"].includes(s.substr(i, 2))) { i++; continue; }
    out += hit[1]; i += hit[0].length; }
  return out;
}
export const nameAr = name => String(name || "").trim().split(/\s+/).filter(Boolean).map(w => arPart(w.replace(/\.$/, "")) || EXTRA[w.toLowerCase().replace(/\.$/, "")] || phon(w)).join(" ");
const JOBS = { driver: "سائق", "light driver": "سائق خفيف", "heavy driver": "سائق ثقيل", "house driver": "سائق خاص", "private driver": "سائق خاص", "bus driver": "سائق حافلة",
  labour: "عامل", labor: "عامل", labourer: "عامل", laborer: "عامل", worker: "عامل", "general labour": "عامل عادي", "general worker": "عامل عادي", helper: "مساعد",
  cleaner: "عامل نظافة", "cleaning worker": "عامل نظافة", electrician: "كهربائي", plumber: "سباك", carpenter: "نجار", mason: "بناء", "steel fixer": "حداد مسلح",
  welder: "لحام", painter: "دهان", cook: "طباخ", waiter: "نادل", "security guard": "حارس أمن", guard: "حارس", salesman: "بائع", "sales man": "بائع", mechanic: "ميكانيكي",
  technician: "فني", "ac technician": "فني تكييف", housemaid: "عاملة منزلية", "house maid": "عاملة منزلية", farmer: "مزارع", "agricultural worker": "عامل زراعي",
  shepherd: "راعي غنم", tailor: "خياط", barber: "حلاق", gardener: "عامل حدائق", storekeeper: "أمين مخزن", "store keeper": "أمين مخزن", accountant: "محاسب",
  engineer: "مهندس", nurse: "ممرض", supervisor: "مشرف", foreman: "رئيس عمال", scaffolder: "عامل سقالات", "pipe fitter": "فني تمديدات", cashier: "أمين صندوق",
  baker: "خباز", butcher: "جزار", "office boy": "مراسل", receptionist: "موظف استقبال", "delivery man": "عامل توصيل", rider: "سائق دراجة", "camel herder": "راعي إبل" };
export const jobAr = j => JOBS[String(j || "").trim().toLowerCase()] || "";

// a company name in Arabic from the English one: common words translated, other words written in Arabic letters
const CO_WORDS = { trading: "للتجارة", trade: "للتجارة", contracting: "والمقاولات", contractors: "للمقاولات", contract: "للمقاولات", company: "شركة", co: "شركة", services: "للخدمات", service: "للخدمات",
  group: "مجموعة", construction: "للإنشاءات", cleaning: "للتنظيف", transport: "للنقل", transportation: "للنقل", engineering: "للهندسة", general: "العامة", maintenance: "للصيانة",
  restaurant: "مطعم", hotel: "فندق", cafe: "مقهى", international: "الدولية", holding: "القابضة", industries: "للصناعات", industrial: "الصناعية", electrical: "الكهربائية",
  security: "للأمن", manpower: "للقوى العاملة", recruitment: "للتوظيف", farm: "مزرعة", real: "", estate: "العقارية", "&": "و", and: "و", llc: "ذ.م.م", wll: "ذ.م.م", "w.l.l": "ذ.م.م", "w.l.l.": "ذ.م.م", qatar: "قطر", doha: "الدوحة" };
/* an English company name in Arabic, in Arabic order: "شركة" first, then what it is (مطعم ومقهى), then its own name,
   then its trades (للتجارة والمقاولات) and the legal form (ذ.م.م) — "Great Hookah Trend Restaurant & Cafe Company"
   → "شركة مطعم ومقهى جريت هوكه ترند" */
const CO_TYPE = { company: "شركة", co: "شركة", "co.": "شركة", group: "مجموعة", establishment: "مؤسسة", est: "مؤسسة", "est.": "مؤسسة" };
const CO_NOUN = { restaurant: "مطعم", restaurants: "مطاعم", cafe: "مقهى", café: "مقهى", coffee: "مقهى", hotel: "فندق", farm: "مزرعة", bakery: "مخبز", salon: "صالون", clinic: "عيادة", workshop: "ورشة", factory: "مصنع", market: "سوق", supermarket: "سوبرماركت", hypermarket: "هايبرماركت" };
const CO_LEGAL = { llc: "ذ.م.م", wll: "ذ.م.م", "w.l.l": "ذ.م.م", "w.l.l.": "ذ.م.م", "l.l.c": "ذ.م.م", "l.l.c.": "ذ.م.م", spc: "ش.ش.و" };
// a brand word written out with its vowels, as Gulf company names are: Great → جريت, Mango → مانجو, Geotus → جيوتوس
const BRAND = { kuwait: "الكويت", qatar: "قطر", doha: "الدوحة", gulf: "الخليج", arabia: "العربية", arabian: "العربية", national: "الوطنية", united: "المتحدة", modern: "الحديثة", golden: "الذهبي", star: "ستار", city: "سيتي", new: "نيو" };
function brandAr(w) {
  let s = w.toLowerCase().replace(/[^a-z]/g, ""), out = ""; if (!s) return "";
  if (BRAND[s]) return BRAND[s];
  s = s.replace(/ah$/, "a").replace(/e$/, s.length > 3 ? "" : "e");
  const P2 = [["sh", "ش"], ["kh", "خ"], ["gh", "غ"], ["th", "ث"], ["ch", "تش"], ["dh", "ذ"], ["ph", "ف"], ["ea", "ي"], ["ee", "ي"], ["oo", "و"], ["ou", "و"], ["ai", "اي"], ["ay", "اي"], ["ck", "ك"], ["qu", "كو"]];
  for (let i = 0; i < s.length;) {
    const two = P2.find(([k]) => s.startsWith(k, i)); if (two) { out += two[1]; i += 2; continue; }
    const c = s[i], prev = s[i - 1];
    if (c === prev && !"aeiou".includes(c)) { i++; continue; }
    out += c === "a" ? (i === 0 ? "ا" : "ا") : c === "e" || c === "i" ? (i === 0 ? "ا" : "ي") : c === "o" || c === "u" ? (i === 0 ? "او" : "و") : (PH.find(([k]) => k === c) || [, ""])[1];
    i++;
  }
  return out;
}
export const companyAr = n => {
  const T = [], N = [], NM = [], ACT = [], LG = []; let and = false;
  for (const w of String(n || "").trim().split(/\s+/).filter(Boolean)) {
    const k = w.toLowerCase().replace(/[(),]/g, "");
    if (k === "&" || k === "and") { and = true; continue; }
    if (k === "general") { ACT.push({ t: "العامة", and: false, post: true }); and = false; continue; }
    if (CO_TYPE[k]) T.push(CO_TYPE[k]); else if (CO_LEGAL[k]) LG.push(CO_LEGAL[k]);
    else if (CO_NOUN[k]) N.push({ t: CO_NOUN[k], and }); else if (k in CO_WORDS && !["&", "and", "company", "co", "llc", "wll", "w.l.l", "w.l.l.", "restaurant", "hotel", "cafe", "farm"].includes(k)) { if (CO_WORDS[k]) ACT.push({ t: CO_WORDS[k], and }); }
    else if (k === "al" || k === "el") NM.push("ال");
    else NM.push(brandAr(w));
    and = false;
  }
  const join = (list, all) => list.map((x, i) => i && (x.and || all) ? (x.t.startsWith("لل") ? "وال" + x.t.slice(2) : x.t.startsWith("و") ? x.t : "و" + x.t) : x.t.replace(/^و(?=ال)/, "")).join(" ");
  const act = ACT.filter(x => !x.post), post = ACT.filter(x => x.post); // "General Trading" → "للتجارة العامة"
  return [T.join(" "), join(N), NM.join(" ").replace(/(^| )ال /g, "$1ال"), join(act, true), post.map(x => x.t).join(" "), LG.join(" ")].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
};
const arSize = (g, alif) => { g.font = `100px ${ARAB}`; const m = g.measureText("ا"); const r = (m.actualBoundingBoxAscent || 70) / 100; return Math.max(24, Math.min(70, Math.round(alif / r))); };

/* ---------- barcode (Code 128) ---------- */
const C128 = "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" ");
function code128(text) {
  const s = String(text); let codes;
  if (/^\d+$/.test(s) && s.length % 2 === 0) codes = [105, ...s.match(/\d\d/g).map(Number)]; // set C: two digits per symbol
  else codes = [104, ...[...s].map(ch => Math.max(0, Math.min(94, ch.charCodeAt(0) - 32)))]; // set B
  const check = codes.reduce((t, c, i) => t + c * (i || 1), 0) % 103;
  return [...codes, check, 106].map(c => C128[c]).join("");
}
function drawBarcode(g, text, x, y, w, h, numY, font) {
  const pat = code128(text), units = [...pat].reduce((t, d) => t + +d, 0), u = w / units; let cx = x;
  g.fillStyle = "#000"; [...pat].forEach((d, i) => { const bw = +d * u; if (i % 2 === 0) g.fillRect(Math.round(cx), y, Math.max(1, Math.round(bw)), h); cx += bw; });
  g.font = font; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(text, x + w / 2, numY);
}

/* ---------- forms per country ---------- */
const LATIN = "Arial, Helvetica, sans-serif", SERIF = "'Times New Roman', Times, serif", ARAB = "'Times New Roman', 'Traditional Arabic', 'Geeza Pro', 'Noto Naskh Arabic', serif";
// the company address as Qatar writes it: zone, street, building
const qaAddr = a => { const n = String(a || "").match(/\d+/g) || []; return { zone: n[0] || "", street: n[1] || "", bldg: n[2] || "" }; };
export const CONTRACTS = {
  Qatar: {
    img: "/contracts_qatar.jpg?v=1", w: 2480, h: 3508,
    draw(g, d, fit) {
      g.fillStyle = "#111";
      drawBarcode(g, d.attNo, 81, 208, 300, 99, 341, `32px ${SERIF}`);
      drawBarcode(g, d.contractNo, 2061, 208, 337, 99, 341, `32px ${SERIF}`);
      // left (Bangla form, Latin values)
      // "ঠিকানাঃ এলাকাঃ" then the worker's home address (the form's ", রোডঃ … বিল্ডিংঃ" are cleared)
      g.fillStyle = "#fff"; g.fillRect(334, 572, 1225 - 334, 56); g.fillStyle = "#111";
      g.textAlign = "left"; fit(d.address, 342, 611, 870, 34, LATIN);
      fit(d.name.toUpperCase(), 340, 720, 870, 39, LATIN); fit(d.visaNo, 526, 882, 680, 38, LATIN);
      // the job title at its own size; the rest of the line ("পদে চাকুরী করবে") moves right or left to follow it
      { const job = String(d.jobTitle || "").toUpperCase(), L = 606, gap = 18, rx = 772, rw = 1060 - rx, ry = 1005, rh = 60, maxRight = 1232; // 1240: the line between the columns
        let z = 34; g.font = `${z}px ${LATIN}`; while (job && L + g.measureText(job).width + gap + rw > maxRight && z > 20) { z -= 1; g.font = `${z}px ${LATIN}`; }
        const jw = job ? g.measureText(job).width : 146, nx = Math.round(L + jw + gap);
        if (nx !== rx) { const rest = g.getImageData(rx, ry, rw, rh); g.fillStyle = "#fff"; g.fillRect(rx, ry, rw, rh); g.putImageData(rest, nx, ry); g.fillStyle = "#111"; }
        g.textAlign = "left"; if (job) g.fillText(job, L, 1044); }
      // right (Arabic)
      // Arabic sized from the height of an alif in the form (about 24 px), whatever Arabic font the browser has
      const az = arSize(g, 24);
      g.direction = "rtl"; g.textAlign = "right";
      fit((d.companyAr || "").trim(), 2347, 554, 860, az, ARAB);
      fit(d.nameAr, 2196, 721, 690, az, ARAB); fit(d.jobAr, 1654, 1050, 210, az, ARAB);
      g.direction = "ltr"; g.textAlign = "right"; fit(d.visaNo, 2007, 890, 400, 37, SERIF);
      // "وعنوانه:" then the address in Arabic letters (the form's "(المنطقة: الشارع: المبنى: )" are cleared)
      g.fillStyle = "#fff"; g.fillRect(1330, 580, 2242 - 1330, 52); g.fillStyle = "#111";
      g.direction = "rtl"; g.textAlign = "right"; fit(d.addressAr, 2236, 615, 890, az, ARAB); g.direction = "ltr";
      g.textAlign = "left";
    },
    sig: { worker: [230, 2830, 520, 190], company: [1700, 2820, 620, 170], companyText: [2010, 3045] }
  }
};
export const contractFor = country => CONTRACTS[country] || null;

const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
// a scanned passport PDF is usually one picture inside: take the largest JPEG out of the file, so its signature can be used
export async function pdfPicture(src) {
  const buf = new Uint8Array(await (await fetch(src)).arrayBuffer()); let best = null;
  for (let i = 0; i < buf.length - 3; i++) {
    if (buf[i] !== 0xFF || buf[i + 1] !== 0xD8 || buf[i + 2] !== 0xFF) continue;
    // the picture ends at the last FFD9 before the stream ends
    let end = -1; const lim = Math.min(buf.length - 1, i + 40e6);
    for (let j = i + 4; j < lim; j++) { if (buf[j] === 0x65 && buf[j + 1] === 0x6E && buf[j + 2] === 0x64 && buf[j + 3] === 0x73 && buf[j + 4] === 0x74) break; if (buf[j] === 0xFF && buf[j + 1] === 0xD9) end = j + 2; }
    if (end > 0 && (!best || end - i > best[1] - best[0])) best = [i, end]; if (end > 0) i = end;
  }
  if (!best) return "";
  return URL.createObjectURL(new Blob([buf.slice(best[0], best[1])], { type: "image/jpeg" }));
}
// a signature cut from a photo: the paper and the passport's printed pattern go, the pen ink stays (dark blue)
export async function inkFrom(src, crop) {
  const img = await loadImg(src), [cx, cy, cw, ch] = crop.map((v, i) => Math.round(v * (i % 2 ? img.height : img.width)));
  const c = document.createElement("canvas"); c.width = Math.max(1, cw); c.height = Math.max(1, ch); const g = c.getContext("2d");
  g.drawImage(img, cx, cy, cw, ch, 0, 0, cw, ch);
  const px = g.getImageData(0, 0, cw, ch), a = px.data, n = a.length / 4;
  const lum = new Float32Array(n); for (let i = 0; i < n; i++) lum[i] = 0.3 * a[i * 4] + 0.59 * a[i * 4 + 1] + 0.11 * a[i * 4 + 2];
  const sorted = Float32Array.from(lum).sort(), paper = sorted[Math.floor(n * 0.6)], dark = sorted[Math.floor(n * 0.01)];
  // ink: clearly darker than the paper, and in the darker part of what is there (light security print is left out)
  const cut = Math.min(paper - 55, dark + (paper - dark) * 0.45);
  let ink = 0;
  for (let i = 0; i < n; i++) { const k = Math.max(0, Math.min(1, (cut - lum[i]) / 35)); a[i * 4] = 15; a[i * 4 + 1] = 30; a[i * 4 + 2] = 90; a[i * 4 + 3] = Math.round(k * 255); if (k > 0.5) ink++; }
  // straight lines of the passport page's boxes and frames around the signature are not ink: rows and columns that are
  // mostly ink (or near the crop's edges, a third) are cleared with a pixel either side
  const on = i => a[i * 4 + 3] > 128, clr = i => { if (a[i * 4 + 3]) { a[i * 4 + 3] = 0; } };
  const rowsOff = [], colsOff = [];
  for (let y = 0; y < ch; y++) { let k = 0; for (let x = 0; x < cw; x++) if (on(y * cw + x)) k++; const edge = y < ch * 0.12 || y > ch * 0.88; if (k > cw * (edge ? 0.33 : 0.55)) rowsOff.push(y); }
  for (let x = 0; x < cw; x++) { let k = 0; for (let y = 0; y < ch; y++) if (on(y * cw + x)) k++; const edge = x < cw * 0.08 || x > cw * 0.92; if (k > ch * (edge ? 0.33 : 0.6)) colsOff.push(x); }
  for (const y of rowsOff) for (let d = -2; d <= 2; d++) { const yy = y + d; if (yy >= 0 && yy < ch) for (let x = 0; x < cw; x++) clr(yy * cw + x); }
  for (const x of colsOff) for (let d = -2; d <= 2; d++) { const xx = x + d; if (xx >= 0 && xx < cw) for (let y = 0; y < ch; y++) clr(y * cw + xx); }
  if (rowsOff.length || colsOff.length) { ink = 0; for (let i = 0; i < n; i++) if (a[i * 4 + 3] > 128) ink++; }
  g.putImageData(px, 0, 0); c.inkShare = ink / n; return c;
}
// a company signature drawn as with a pen when no picture is given: 20 hands (loops and humps, a round initial with a
// zigzag, an oval with a tail, slanted letters, initials and a name, spirals, chains of loops, tall hooks …). The
// number 1–20 picks the hand; with none, the company name picks one. Its slant, size and ink come from the name too,
// so every company's signature is its own and stays the same until another is chosen.
export const PEN_STYLES = 20;
const seedOf = text => [...String(text || "Company")].reduce((t, ch) => (t * 31 + ch.charCodeAt(0)) >>> 0, 7) || 1;
export const penStyleOf = (text, pick) => (+pick >= 1 && +pick <= PEN_STYLES ? +pick : (seedOf(text) % PEN_STYLES) + 1);
export function penSig(g, text, x, y, w, h, pick = 0) {
  const style = penStyleOf(text, pick) - 1;
  let seed = (seedOf(text) ^ (style * 2654435761)) >>> 0 || 1;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), R = (a, b) => a + rnd() * (b - a);
  for (let i = 0; i < 5; i++) rnd();
  const mid = y + h * R(0.45, 0.6), S = [];
  const loop = (cx, cy, rx, ry, a0, turns, step = 0.07, shrink = 0) => { const P = []; for (let t = 0; t <= turns; t += step) { const a = a0 - t * Math.PI * 2, k = 1 - t * shrink; P.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return P; };
  const humps = (x0, x1, n, lo, hi) => { const P = [], st = (x1 - x0) / n; let cx = x0; for (let i = 0; i < n; i++) { P.push([cx + st * 0.45, mid - h * R(lo, hi)], [cx + st, mid + h * R(0.02, 0.12)]); cx += st; } return P; };
  switch (style) {
    case 0: { const x0 = x + w * R(0.03, 0.1), P = [[x0 - 10, mid + h * 0.1], [x0 + w * 0.05, y + h * R(0.05, 0.25)], [x0 + w * 0.09, mid - h * 0.1], [x0 + w * 0.02, mid + h * 0.15], [x0 + w * 0.08, mid + h * 0.05]];
      P.push(...humps(x0 + w * 0.1, x + w * 0.72, 6, 0.15, 0.5)); P.push([x + w * 0.76, mid - h * 0.12], [x + w * 0.62, mid + h * 0.3], [x + w * 0.22, mid + h * 0.36], [x + w * 0.55, mid + h * 0.26], [x + w * 0.95, mid - h * 0.08]); S.push(P); break; }
    case 1: { const cx = x + w * 0.16, r = h * 0.34; const P = loop(cx, mid - h * 0.05, r * 1.2, r, Math.PI * 0.9, 1.15, 0.08); P.push(...humps(cx + r, x + w * 0.8, 9, 0.1, 0.32)); S.push(P);
      S.push([[x + w * 0.08, mid + h * 0.04], [x + w * 0.5, mid - h * 0.05], [x + w * 0.94, mid - h * 0.2]]); break; }
    case 2: { const cx = x + w * 0.36, P = [[x + w * 0.04, mid + h * 0.2], ...loop(cx, mid, w * 0.24, h * 0.32, Math.PI, 1.6, 0.07, 0.15)]; P.push([cx + w * 0.3, mid + h * 0.15], [x + w * 0.8, mid - h * 0.15], [x + w * 0.95, mid + h * 0.12]); S.push(P);
      const dx = x + w * 0.9, dy = mid - h * 0.3; S.push([[dx, dy], [dx + 3, dy + 2], [dx + 5, dy]]); break; }
    case 3: { const P = [], n = 6, st = (w * 0.62) / n; let cx = x + w * 0.08; P.push([cx, mid + h * 0.12]);
      for (let i = 0; i < n; i++) { const tall = i % 2 === 0; P.push([cx + st * 0.25, mid - h * (tall ? 0.45 : 0.18)], [cx + st * 0.4, mid + h * 0.1], [cx + st * 0.75, mid - h * 0.08], [cx + st, mid + h * 0.08]); cx += st; }
      S.push(P); const u = mid + h * 0.26; S.push([[x + w * 0.08, u], [x + w * 0.5, u + 3], [cx + w * 0.05, u - h * 0.04]]); S.push([[x + w * 0.2, u + h * 0.1], [cx - w * 0.05, u + h * 0.08]]); break; }
    case 4: { const i0 = x + w * 0.06; S.push([[i0, mid + h * 0.2], [i0 + w * 0.06, y + h * 0.12], [i0 + w * 0.1, mid + h * 0.2], [i0 + w * 0.04, mid], [i0 + w * 0.16, mid - h * 0.05]]);
      const P = [[x + w * 0.34, mid], ...humps(x + w * 0.34, x + w * 0.8, 5, 0.1, 0.38)]; P.push([x + w * 0.85, mid + h * 0.25], [x + w * 0.38, mid + h * 0.36]); S.push(P); break; }
    case 5: { // a chain of tall loops, like "llll", with an underline
      const P = [[x + w * 0.04, mid + h * 0.1]]; let cx = x + w * 0.08; for (let i = 0; i < 6; i++) { P.push([cx + w * 0.05, mid - h * 0.48], [cx + w * 0.02, mid - h * 0.4], [cx + w * 0.04, mid + h * 0.1]); cx += w * 0.1; }
      P.push([cx + w * 0.06, mid - h * 0.05]); S.push(P); S.push([[x + w * 0.05, mid + h * 0.3], [x + w * 0.5, mid + h * 0.24], [x + w * 0.92, mid + h * 0.3]]); break; }
    case 6: { // a big "S" swing, then a flat stroke
      S.push([[x + w * 0.22, y + h * 0.12], [x + w * 0.06, mid - h * 0.2], [x + w * 0.2, mid], [x + w * 0.24, mid + h * 0.3], [x + w * 0.04, mid + h * 0.36]]);
      S.push([[x + w * 0.26, mid + h * 0.05], ...humps(x + w * 0.28, x + w * 0.6, 4, 0.05, 0.2), [x + w * 0.96, mid - h * 0.02]]); break; }
    case 7: { // a spiral, then a wave
      const P = loop(x + w * 0.16, mid, w * 0.12, h * 0.36, Math.PI / 2, 2.2, 0.05, 0.4); const e = P[P.length - 1];
      for (let t = 0; t <= 1; t += 0.05) P.push([e[0] + t * w * 0.75, mid + Math.sin(t * Math.PI * 4) * h * 0.15 * (1 - t)]); S.push(P); break; }
    case 8: { // tall narrow zigzag and a ring at the end
      const P = [[x + w * 0.05, mid + h * 0.2]]; let cx = x + w * 0.06; for (let i = 0; i < 7; i++) { P.push([cx + w * 0.04, mid - h * 0.45], [cx + w * 0.08, mid + h * 0.2]); cx += w * 0.08; }
      P.push(...loop(cx + w * 0.08, mid - h * 0.05, w * 0.06, h * 0.18, Math.PI, 1.1)); S.push(P); break; }
    case 9: { // two initials with dots and a long swash under them
      S.push([[x + w * 0.08, mid + h * 0.25], [x + w * 0.14, y + h * 0.1], [x + w * 0.2, mid + h * 0.25], [x + w * 0.11, mid + h * 0.02], [x + w * 0.22, mid]]);
      S.push([[x + w * 0.3, y + h * 0.15], [x + w * 0.3, mid + h * 0.28], [x + w * 0.42, mid - h * 0.2], [x + w * 0.36, mid + h * 0.05], [x + w * 0.46, mid + h * 0.26]]);
      for (const dx of [0.25, 0.5]) S.push([[x + w * dx, mid + h * 0.24], [x + w * dx + 3, mid + h * 0.26], [x + w * dx + 5, mid + h * 0.24]]);
      S.push([[x + w * 0.04, mid + h * 0.42], [x + w * 0.45, mid + h * 0.34], [x + w * 0.95, mid + h * 0.1]]); break; }
    case 10: { // a tight ball of loops and a slash through it
      S.push(loop(x + w * 0.3, mid, w * 0.14, h * 0.28, 0, 3.2, 0.06, 0.25).map(([a, b], i) => [a + i * 0.9, b]));
      S.push([[x + w * 0.1, mid + h * 0.3], [x + w * 0.55, mid - h * 0.25], [x + w * 0.92, mid - h * 0.38]]); break; }
    case 11: { // rising steeply to the right, with loops
      const P = []; for (let i = 0; i <= 6; i++) { const bx = x + w * (0.05 + i * 0.13), by = y + h * (0.85 - i * 0.11); P.push([bx, by], [bx + w * 0.04, by - h * 0.28], [bx + w * 0.02, by - h * 0.18], [bx + w * 0.07, by - h * 0.05]); }
      S.push(P); S.push([[x + w * 0.05, y + h * 0.95], [x + w * 0.95, y + h * 0.25]]); break; }
    case 12: { // a big "D" bowl and a tail
      S.push([[x + w * 0.1, y + h * 0.1], [x + w * 0.1, mid + h * 0.35], ...loop(x + w * 0.1, mid - h * 0.02, w * 0.16, h * 0.4, Math.PI / 2, 0.5, 0.05).reverse().map(([a, b]) => [2 * (x + w * 0.1) - a + w * 0.32, b])]);
      S.push([[x + w * 0.32, mid + h * 0.1], ...humps(x + w * 0.34, x + w * 0.7, 4, 0.08, 0.28), [x + w * 0.74, mid + h * 0.3], [x + w * 0.95, mid + h * 0.36]]); break; }
    case 13: { // cursive "eee" loops along a wave
      const P = [[x + w * 0.04, mid + h * 0.1]]; let cx = x + w * 0.08; for (let i = 0; i < 7; i++) { P.push([cx + w * 0.05, mid - h * 0.18], [cx + w * 0.02, mid - h * 0.22], [cx + w * 0.01, mid], [cx + w * 0.09, mid + h * 0.08]); cx += w * 0.1; }
      P.push([cx + w * 0.08, mid - h * 0.3]); S.push(P); break; }
    case 14: { // two short words and a full stop
      S.push([[x + w * 0.05, mid], ...humps(x + w * 0.05, x + w * 0.38, 4, 0.12, 0.36)]); S.push([[x + w * 0.46, mid + h * 0.02], ...humps(x + w * 0.46, x + w * 0.86, 5, 0.1, 0.3)]);
      S.push([[x + w * 0.9, mid + h * 0.12], [x + w * 0.9 + 3, mid + h * 0.14], [x + w * 0.9 + 5, mid + h * 0.12]]); break; }
    case 15: { // sharp "N" strokes and a double underline
      const P = [[x + w * 0.05, mid + h * 0.25]]; let cx = x + w * 0.05; for (let i = 0; i < 5; i++) { P.push([cx + w * 0.02, mid - h * 0.38], [cx + w * 0.09, mid + h * 0.25], [cx + w * 0.11, mid - h * 0.38]); cx += w * 0.12; }
      S.push(P); S.push([[x + w * 0.04, mid + h * 0.36], [cx + w * 0.1, mid + h * 0.32]]); S.push([[x + w * 0.14, mid + h * 0.44], [cx, mid + h * 0.42]]); break; }
    case 16: { // a long underline arc first, then the letters riding on it
      S.push([[x + w * 0.96, mid + h * 0.2], [x + w * 0.5, mid + h * 0.42], [x + w * 0.04, mid + h * 0.22], [x + w * 0.08, mid - h * 0.3]]);
      S.push([[x + w * 0.14, mid + h * 0.05], ...humps(x + w * 0.15, x + w * 0.75, 7, 0.08, 0.3), [x + w * 0.82, mid - h * 0.2]]); break; }
    case 17: { // a chain of figure-eights
      const P = []; for (let i = 0; i < 4; i++) { const cx = x + w * (0.14 + i * 0.2); for (let t = 0; t <= 1.001; t += 0.06) { const a = t * Math.PI * 2; P.push([cx + Math.sin(a) * w * 0.07, mid + Math.sin(a * 2) * h * 0.2]); } }
      P.push([x + w * 0.95, mid - h * 0.15]); S.push(P); break; }
    case 18: { // tall hooks like "JJJ" and a swoosh back to the left
      const P = []; let cx = x + w * 0.12; for (let i = 0; i < 5; i++) { P.push([cx, y + h * 0.1], [cx + w * 0.01, mid + h * 0.25], [cx - w * 0.04, mid + h * 0.3], [cx - w * 0.05, mid + h * 0.18], [cx + w * 0.08, mid - h * 0.05]); cx += w * 0.14; }
      S.push(P); S.push([[cx, mid + h * 0.1], [x + w * 0.5, mid + h * 0.4], [x + w * 0.04, mid + h * 0.3]]); break; }
    default: { // an initial inside a ring, and a trailing line
      S.push(loop(x + w * 0.16, mid, w * 0.13, h * 0.42, Math.PI * 0.6, 1.05, 0.05));
      S.push([[x + w * 0.1, mid + h * 0.2], [x + w * 0.16, mid - h * 0.25], [x + w * 0.22, mid + h * 0.2], [x + w * 0.13, mid + h * 0.04], [x + w * 0.2, mid + h * 0.02]]);
      S.push([[x + w * 0.31, mid], ...humps(x + w * 0.32, x + w * 0.66, 4, 0.06, 0.2), [x + w * 0.96, mid - h * 0.1]]); }
  }
  // a little slant and a size of its own, like a real hand
  const slant = R(-0.25, 0.08), sc = R(0.9, 1);
  const tf = ([px, py]) => [x + (px - x) * sc + (mid - py) * slant, mid + (py - mid) * sc];
  const ink = ["#13247a", "#0d1f6b", "#1b2f8f", "#111a4d", "#1a1a1a"][Math.floor(rnd() * 5)], wid = R(4.5, 7);
  g.save(); g.strokeStyle = ink; g.lineCap = "round"; g.lineJoin = "round";
  for (const P0 of S) {
    const P = P0.map(tf), C = [];
    for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      for (let t = 0; t < 1; t += 0.08) { const t2 = t * t, t3 = t2 * t;
        C.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
    C.push(P[P.length - 1]);
    for (let i = 1; i < C.length; i++) { const [ax, ay] = C[i - 1], [bx, by] = C[i], f = i / C.length;
      // the pen presses harder on down-strokes and lifts at the start and end
      const down = by > ay ? 1.25 : 0.8, taper = Math.min(1, f * 12, (1 - f) * 8);
      g.lineWidth = Math.max(1.2, wid * down * taper); g.globalAlpha = 0.88 + 0.12 * taper; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
  }
  g.restore();
}
const fitIn = (g, el, x, y, w, h) => { const s = Math.min(w / el.width, h / el.height); g.drawImage(el, x + (w - el.width * s) / 2, y + (h - el.height * s) / 2, el.width * s, el.height * s); };

/* the finished page as a canvas */
export async function drawContract(country, d) {
  const T = contractFor(country); if (!T) throw new Error("No contract form for this country yet.");
  const bg = await loadImg(T.img); const c = document.createElement("canvas"); c.width = T.w; c.height = T.h; const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, T.w, T.h); g.drawImage(bg, 0, 0, T.w, T.h);
  // text fitted into its space: smaller (never below 60%) and then narrower if it is long
  const fit = (text, x, y, maxW, size, family, weight = "") => { const s = String(text || ""); if (!s) return; let z = size; g.font = `${weight} ${z}px ${family}`;
    while (g.measureText(s).width > maxW && z > size * 0.6) { z -= 1; g.font = `${weight} ${z}px ${family}`; }
    const w = g.measureText(s).width; if (w > maxW) { g.save(); g.translate(x, y); g.scale(maxW / w, 1); g.fillText(s, 0, 0); g.restore(); } else g.fillText(s, x, y); };
  T.draw(g, d, fit);
  if (d.signatures) {
    const [wx, wy, ww, wh] = T.sig.worker, [kx, ky, kw, kh] = T.sig.company;
    if (d.workerSig) fitIn(g, d.workerSig, wx, wy, ww, wh);
    if (d.companySig) fitIn(g, d.companySig, kx, ky, kw, kh); else penSig(g, d.company || d.companyAr, kx, ky, kw, kh, +d.sigSalt || 0);
    const [tx, ty] = T.sig.companyText; g.fillStyle = "#111"; g.textAlign = "center"; g.direction = "ltr";
    [[d.company, 36, "bold"], [d.companyReg && `Registration No: ${d.companyReg}`, 32, ""], [d.companyMobile && `Mobile: ${d.companyMobile}`, 32, ""]].filter(([t]) => t)
      .forEach(([t, z, wt], i) => fit(t, tx, ty + i * 46, 760, z, LATIN, wt));
  }
  return c;
}

/* ---------- a PDF from canvases (each page a JPEG, A4) ---------- */
export async function canvasPdf(cs, size = "a4") { // size: "a4" or "letter"
  const pages = Array.isArray(cs) ? cs : [cs], imgs = [];
  for (const c of pages) { const jpg = await new Promise(r => c.toBlob(r, "image/jpeg", 0.88)); imgs.push({ c, b: new Uint8Array(await jpg.arrayBuffer()) }); }
  const [W, H] = size === "letter" ? [612, 792] : [595.28, 841.89], enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = x => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push("\nendobj\n"); };
  const N = imgs.length, pg = i => 3 + i * 3; // page, image, content
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => push(`<< /Type /Pages /Kids [${imgs.map((_, i) => `${pg(i)} 0 R`).join(" ")}] /Count ${N} >>`));
  imgs.forEach(({ c, b }, i) => {
    obj(pg(i), () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${pg(i) + 1} 0 R >> >> /Contents ${pg(i) + 2} 0 R >>`));
    obj(pg(i) + 1, () => { push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${b.length} >>\nstream\n`); push(b); push("\nendstream"); });
    const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    obj(pg(i) + 2, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  });
  const last = pg(N - 1) + 2, xref = len;
  push(`xref\n0 ${last + 1}\n0000000000 65535 f \n${Array.from({ length: last }, (_, k) => `${String(offs[k + 1]).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${last + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}
// numbers for the two barcodes when none are given: attestation (10 digits) and contract (12 digits), like the form's own
export const newBarcodes = () => { const y = new Date().getFullYear(), r = n => String(Math.floor(Math.random() * 10 ** n)).padStart(n, "0"); return { attNo: `${y}${r(6)}`, contractNo: `1${y}${r(7)}` }; };

/* English company name from the Arabic one (as on the Qatar visa "Sponsor Name"): known words are translated,
   the proper name is written out in Latin letters */
const CO_EN = { "مطاعم": "Restaurants", "المطاعم": "Restaurants", "الكويت": "Kuwait", "الكويتية": "Kuwaiti", "تجارة": "Trading", "التجارة": "Trading", "خدمات": "Services", "الخدمات": "Services", "مقاولات": "Contracting", "المقاولات": "Contracting", "شركة": "Company", "مجموعة": "Group",
  "انشاءات": "Construction", "الانشاءات": "Construction", "إنشاءات": "Construction", "الإنشاءات": "Construction", "تنظيف": "Cleaning", "التنظيف": "Cleaning", "نقل": "Transport", "النقل": "Transport",
  "هندسة": "Engineering", "الهندسة": "Engineering", "العامة": "General", "عامة": "General", "صيانة": "Maintenance", "الصيانة": "Maintenance", "مطعم": "Restaurant", "فندق": "Hotel", "مقهى": "Cafe",
  "الدولية": "International", "دولية": "International", "القابضة": "Holding", "صناعات": "Industries", "الصناعات": "Industries", "الصناعية": "Industrial", "الكهربائية": "Electrical", "كهرباء": "Electrical",
  "أمن": "Security", "الأمن": "Security", "الامن": "Security", "توظيف": "Recruitment", "التوظيف": "Recruitment", "مزرعة": "Farm", "العقارية": "Real Estate", "عقارات": "Real Estate", "قطر": "Qatar", "الدوحة": "Doha",
  "استيراد": "Import", "الاستيراد": "Import", "تصدير": "Export", "التصدير": "Export", "التسويق": "Marketing", "تسويق": "Marketing", "الاستشارات": "Consulting", "استشارات": "Consulting", "مؤسسة": "Establishment",
  "ذ.م.م": "W.L.L", "ذمم": "W.L.L", "الضيافة": "Hospitality", "ضيافة": "Hospitality", "الأغذية": "Foodstuff", "المواد": "Materials", "مواد": "Materials", "البناء": "Building", "بناء": "Building", "الحديثة": "Modern",
  "التكنولوجيا": "Technology", "تكنولوجيا": "Technology", "الزراعة": "Agriculture", "زراعة": "Agriculture", "السيارات": "Cars", "تأجير": "Rental", "لتأجير": "Rental", "الليموزين": "Limousine", "ليموزين": "Limousine",
  "التوريدات": "Supplies", "توريدات": "Supplies", "الالكترونيات": "Electronics", "المحدودة": "Limited", "الخليج": "Gulf", "العربية": "Arabia", "الشرق": "East", "الأوسط": "Middle", "وشركاه": "& Partners", "وشركاؤه": "& Partners" };
const AR_LAT = { "ا": "a", "أ": "a", "إ": "i", "آ": "a", "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "h", "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z",
  "ع": "a", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "ة": "a", "و": "o", "ي": "i", "ى": "a", "ئ": "e", "ؤ": "o", "ء": "" };
function latin(w) {
  let s = ""; const vow = (w.slice(1).match(/[اويى]/g) || []).length, lastW = w.lastIndexOf("و");
  for (let i = 0; i < w.length; i++) { const c = w[i], n = w[i + 1];
    if (c === "ي" && i === 0) { s += "y"; continue; }
    if (c === "و" && i === 0) { s += "w"; continue; }
    if (c === "ي" && i === 1 && n === "و") { s += "e"; continue; } // جيو… is "Geo…"
    if (c === "ي" && n && /[اوي]/.test(n)) { s += "y"; continue; }
    if (c === "ج" && n === "ي" && w[i + 2] === "و") { s += "g"; continue; }
    if (c === "و") { s += vow === 1 ? "oo" : i === lastW && vow > 1 ? "u" : "o"; continue; }
    s += AR_LAT[c] ?? ""; }
  s = s.replace(/aa+/g, "a").replace(/ii+/g, "ee").replace(/([bcdfghjklmnpqrstvwxz])\1+/g, "$1");
  if (/^[^aeiou]{2}/.test(s) && !/^(th|sh|kh|gh|dh)/.test(s)) s = s[0] + "a" + s.slice(1);
  else if (/^[^aeiou]+$/.test(s)) s = s.replace(/^(.)/, "$1a");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const EN_PLACE = new Set(["Qatar", "Doha", "Kuwait", "Gulf", "Arabia", "East", "Middle", "International", "Modern", "General"]);
export function companyEn(ar) {
  // a word ending in ه written for ة (شركه, سفينه) reads as ة
  const words = String(ar || "").replace(/[ً-ٟـ]/g, "").trim().split(/\s+/).filter(Boolean).map(w => w.length > 2 && /ه$/.test(w) && CO_EN[w.slice(0, -1) + "ة"] ? w.slice(0, -1) + "ة" : w); if (!words.length) return "";
  const out = [], kinds = [];
  for (let w of words) {
    let and = false;
    if (CO_EN[w]) { out.push(CO_EN[w]); kinds.push("k"); continue; }
    if (/^و/.test(w) && w.length > 3 && (CO_EN[w.slice(1)] || CO_EN[w.slice(1).replace(/^ل/, "ال")])) { and = true; w = w.slice(1); }
    let base = CO_EN[w] || CO_EN[w.replace(/^لل/, "ال")] || CO_EN[w.replace(/^ل/, "")] || CO_EN[w.replace(/^ال/, "")];
    if (base) { out.push((and ? "& " : "") + base); kinds.push("k"); continue; }
    out.push(/^ال../.test(w) ? "Al " + latin(w.replace(/ه$/, "ة").slice(2)) : latin(w.replace(/ه$/, "ة"))); kinds.push("n");
  }
  // what the company is (مطاعم, فندق …) comes after its name in English: "شركة مطاعم سفينة الكويت" → "Safina Kuwait Restaurants Company"
  const firstName = kinds.indexOf("n");
  if (firstName > 0) { const lead = out.slice(0, firstName), keep = lead.filter(t => /^(Company|Group|Establishment)$/.test(t)), move = lead.filter(t => !keep.includes(t) && !EN_PLACE.has(t));
    let rest = out.slice(firstName); const lastName = rest.reduce((m, t, i) => (kinds[firstName + i] === "n" || EN_PLACE.has(t) ? i : m), 0);
    rest = [...rest.slice(0, lastName + 1), ...move, ...rest.slice(lastName + 1)]; out.splice(0, out.length, ...keep, ...lead.filter(t => EN_PLACE.has(t)), ...rest); }
  // "شركة النور للمقاولات" reads "Al Noor Contracting Company" in English
  while (out.length > 1 && /^(Company|Group|Establishment)$/.test(out[0])) { const t = out.shift(); out.splice(out[out.length - 1] === "W.L.L" ? out.length - 1 : out.length, 0, t); }
  return out.join(" ").replace(/\s+/g, " ").trim();
}

/* the worker's home address in Arabic letters (the contract's Arabic side): address words translated, places written out */
const ADDR_AR = { vill: "قرية", village: "قرية", gram: "قرية", po: "مكتب البريد", post: "مكتب البريد", "post office": "مكتب البريد", ps: "مركز الشرطة", thana: "ثانة", upazila: "أوبازيلا", upozila: "أوبازيلا",
  district: "محافظة", dist: "محافظة", zila: "محافظة", division: "قسم", road: "شارع", house: "منزل", ward: "حي", union: "اتحاد", bangladesh: "بنغلاديش", dhaka: "دكا", chittagong: "شيتاغونغ", chattogram: "شيتاغونغ",
  sylhet: "سيلهيت", khulna: "خولنا", rajshahi: "راجشاهي", barisal: "باريسال", rangpur: "رانغبور", mymensingh: "ميمنسينغ", comilla: "كوميلا", cumilla: "كوميلا", tangail: "تانجايل", gazipur: "غازيبور",
  narayanganj: "نارايانغانج", noakhali: "نواخالي", feni: "فيني", brahmanbaria: "براهمانباريا", chandpur: "شاندبور", lakshmipur: "لاكشميبور", bogura: "بوجرا", bogra: "بوجرا", pabna: "بابنا", jessore: "جيسور", jashore: "جيسور",
  kishoreganj: "كيشورغانج", sirajganj: "سيراجغانج", faridpur: "فريدبور", munshiganj: "مونشيغانج", narsingdi: "نارسينغدي", habiganj: "حبيغانج", moulvibazar: "مولفي بازار", sunamganj: "سونامغانج", cox: "كوكس", bazar: "بازار" };
export function addrAr(en) {
  return String(en || "").replace(/[,;]+/g, " ، ").split(/\s+/).filter(Boolean).map(w => {
    if (w === "،") return w;
    const k = w.toLowerCase().replace(/[.:\-]+$/g, "").replace(/^[.:\-]+/, ""), tail = /[:\-]$/.test(w) ? ":" : "";
    if (!k) return ""; if (/^\d+[\w/-]*$/.test(k)) return k; if (/[^\x00-\x7F]/.test(w)) return w; // numbers and other scripts as they are
    return (ADDR_AR[k] || nameAr(k)) + tail;
  }).filter(Boolean).join(" ").replace(/\s+،/g, "،").replace(/،\s*$/, "").trim();
}
