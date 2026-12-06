/* The recruiting agency's undertaking (রিক্রুটিং এজেন্সির অঙ্গীকারনামা), printed on stamp paper for BMET:
   the table of workers (name, address and mobile, passport, visa, job and salary, employer, migration cost), the
   undertaking in Bangla with the country, the number of workers and the office that signs, and the office's signature
   and seal at the foot of every page. US Letter at 200 dpi, like the office's Word file. */
export const PW = 1700, PH = 2200;
const L = 200, R = 1500, TOP = 270; // the bottom of the writing depends on the signature and seal (see layout)
const BN = '"Noto Sans Bengali", "Nirmala UI", Vrinda, sans-serif', EN = 'Calibri, Carlito, "Segoe UI", Arial, sans-serif', SEAL = 'Arial, "Liberation Sans", Helvetica, sans-serif';
const COLS = [113, 184, 468, 636, 808, 1032, 1447, 1587]; // ক্রম | কর্মী | পাসপোর্ট | ভিসা | পেশা ও বেতন | নিয়োগকর্তা | ব্যয়
const HEADS = ["ক্রম", "কর্মীর নাম ঠিকানা ও মোবাইল নম্বর", "পাসপোর্ট নম্বর", "ভিসার নম্বর", "পেশার নাম ও বেতন ।", "নিয়োগকর্তার নাম, ঠিকানা ও টেলিফোন নম্বর", "অভিবাসন ব্যয়"];

export const bnNum = s => String(s ?? "").replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
const WORDS = "এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই একশত".split(" ");
/** "০৪ (চার)" for 4 */
export const countBn = n => (n >= 1 && n <= 100 ? `${bnNum(String(n).padStart(2, "0"))} (${WORDS[n - 1]})` : bnNum(n));

const COUNTRY_BN = { Italy: "ইতালি", Kuwait: "কুয়েত", Qatar: "কাতার", "Saudi Arabia": "সৌদি আরব", KSA: "সৌদি আরব", Fiji: "ফিজি", Malaysia: "মালয়েশিয়া", "United Arab Emirates": "সংযুক্ত আরব আমিরাত", UAE: "সংযুক্ত আরব আমিরাত",
  Oman: "ওমান", Bahrain: "বাহরাইন", Jordan: "জর্ডান", Lebanon: "লেবানন", Iraq: "ইরাক", Libya: "লিবিয়া", Egypt: "মিশর", Singapore: "সিঙ্গাপুর", Japan: "জাপান", "South Korea": "দক্ষিণ কোরিয়া", Korea: "দক্ষিণ কোরিয়া",
  Brunei: "ব্রুনাই", Maldives: "মালদ্বীপ", Mauritius: "মরিশাস", Romania: "রোমানিয়া", Poland: "পোল্যান্ড", Croatia: "ক্রোয়েশিয়া", Serbia: "সার্বিয়া", Portugal: "পর্তুগাল", Greece: "গ্রিস", Hungary: "হাঙ্গেরি",
  Bulgaria: "বুলগেরিয়া", Albania: "আলবেনিয়া", Malta: "মাল্টা", Cyprus: "সাইপ্রাস", Lithuania: "লিথুয়ানিয়া", Latvia: "লাটভিয়া", Estonia: "এস্তোনিয়া", Slovakia: "স্লোভাকিয়া", "Czech Republic": "চেক প্রজাতন্ত্র",
  Slovenia: "স্লোভেনিয়া", "Bosnia and Herzegovina": "বসনিয়া ও হার্জেগোভিনা", "North Macedonia": "উত্তর মেসিডোনিয়া", Montenegro: "মন্টিনিগ্রো", Germany: "জার্মানি", France: "ফ্রান্স", Spain: "স্পেন",
  "United Kingdom": "যুক্তরাজ্য", Russia: "রাশিয়া", Belarus: "বেলারুশ", Ukraine: "ইউক্রেন", Moldova: "মলদোভা", Austria: "অস্ট্রিয়া", Belgium: "বেলজিয়াম", Netherlands: "নেদারল্যান্ডস", Denmark: "ডেনমার্ক",
  Sweden: "সুইডেন", Norway: "নরওয়ে", Finland: "ফিনল্যান্ড", Iceland: "আইসল্যান্ড", Ireland: "আয়ারল্যান্ড", Switzerland: "সুইজারল্যান্ড", Luxembourg: "লুক্সেমবার্গ", Turkey: "তুরস্ক", Seychelles: "সেশেলস",
  "Hong Kong": "হংকং", Thailand: "থাইল্যান্ড", Vietnam: "ভিয়েতনাম", Cambodia: "কম্বোডিয়া", Laos: "লাওস", "Sri Lanka": "শ্রীলঙ্কা", Nepal: "নেপাল", Afghanistan: "আফগানিস্তান", Uzbekistan: "উজবেকিস্তান",
  Kazakhstan: "কাজাখস্তান", Kyrgyzstan: "কিরগিজস্তান", Mongolia: "মঙ্গোলিয়া", "Papua New Guinea": "পাপুয়া নিউগিনি", Palau: "পালাউ", Australia: "অস্ট্রেলিয়া", "New Zealand": "নিউজিল্যান্ড", Canada: "কানাডা" };
export const countryBn = c => COUNTRY_BN[c] || c || "";

// telephone numbers with the country's calling code in front, each kept apart: "96512345678 / 0131 813689" → "+965 12345678, +39 0131 813689"
const CALLING = { Italy: "39", Kuwait: "965", Qatar: "974", "Saudi Arabia": "966", KSA: "966", "United Arab Emirates": "971", UAE: "971", Oman: "968", Bahrain: "973", Jordan: "962", Lebanon: "961", Iraq: "964",
  Libya: "218", Egypt: "20", Singapore: "65", Malaysia: "60", Japan: "81", "South Korea": "82", Korea: "82", Brunei: "673", Maldives: "960", Mauritius: "230", Fiji: "679", Romania: "40", Poland: "48", Croatia: "385",
  Serbia: "381", Portugal: "351", Greece: "30", Hungary: "36", Bulgaria: "359", Albania: "355", Malta: "356", Cyprus: "357", Lithuania: "370", Latvia: "371", Estonia: "372", Slovakia: "421", "Czech Republic": "420",
  Slovenia: "386", "Bosnia and Herzegovina": "387", "North Macedonia": "389", Montenegro: "382", Germany: "49", France: "33", Spain: "34", "United Kingdom": "44", Russia: "7", Belarus: "375", Ukraine: "380",
  Moldova: "373", Austria: "43", Belgium: "32", Netherlands: "31", Denmark: "45", Sweden: "46", Norway: "47", Finland: "358", Iceland: "354", Ireland: "353", Switzerland: "41", Luxembourg: "352", Turkey: "90",
  Seychelles: "248", "Hong Kong": "852", Thailand: "66", Vietnam: "84", Cambodia: "855", "Sri Lanka": "94", Nepal: "977", Australia: "61", "New Zealand": "64", Canada: "1", "Papua New Guinea": "675", Palau: "680",
  Kazakhstan: "7", Uzbekistan: "998", Kyrgyzstan: "996", Mongolia: "976", Laos: "856", Afghanistan: "93", Bangladesh: "880" };
const CODES = [...new Set(Object.values(CALLING))].sort((a, b) => b.length - a.length);
export const callingCode = c => CALLING[c] || "";
export function phoneFmt(v, country) {
  const cc = CALLING[country] || "";
  return String(v || "").split(/\s*(?:[,;\/\n|]|\s{2,}|\bor\b)\s*/i).map(x => x.trim()).filter(x => /\d{4,}/.test(x)).map(x => {
    const intl = /^(\+|00)/.test(x), body = x.replace(/^(\+|00)\s*/, "").replace(/[^\d\s-]/g, "").trim(), dg = body.replace(/\D/g, "");
    let code = "", rest = body;
    if (intl) { code = CODES.find(c => dg.startsWith(c)) || ""; }
    else if (cc && dg.startsWith(cc) && dg.length >= cc.length + 7) code = cc;
    if (code) { let n = code.length; rest = body.replace(/^[\s-]*/, ""); while (n > 0 && rest) { if (/\d/.test(rest[0])) n--; rest = rest.slice(1); } rest = rest.replace(/^[\s-]+/, ""); }
    else if (cc) { code = cc; rest = body.replace(/^0+(?=\d{6})/, ""); }
    return code ? `+${code} ${rest.replace(/\s+/g, " ")}`.trim() : x;
  }).join(", ");
}

export const STAMP_OFFICE = { name: "মো: আল মামুন খান", role: "ব্যবস্থাপনা অংশীদার", office: "আল হাক্ক ওভারসীজ", rl: "2584", seal: "MD. AL MAMUN KHAN\nMANAGING PARTNER\nAL-HAQQ OVERSEAS\nRL-2584" };

export const intro = d => `আমি, ${d.office?.name || ""}, ${d.office?.role || ""}, মেসার্স ${d.office?.office || ""} (আরএল নং-${bnNum(d.office?.rl || "")}), এই মর্মে অঙ্গীকার করছি যে, ${d.countryBn || countryBn(d.country)} দেশে বৈধ কর্মসংস্থানের উদ্দেশ্যে উপরে বর্ণিত ${d.count || countBn((d.items || []).length)} জন কর্মীদের বহির্গমন ছাড়পত্র গ্রহণের নিমিত্তে দাখিলকৃত ভিসা, কর্মসংস্থানচুক্তি, চাহিদাপত্র, ক্ষমতাপত্র, নিয়োগপত্র এবং অন্যান্য প্রয়োজনীয় কাগজপত্র যাচাই-বাছাইপূর্বক জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো (বিএমইটি)-তে উপস্থাপন করা হয়েছে এবং তা আমার জ্ঞান ও বিশ্বাসমতে সঠিক, বৈধ ও কার্যকর।`;
const CLAUSES = [
  "কর্মীদের বিদেশে প্রেরণের ক্ষেত্রে বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন, ২০১৩, বৈদেশিক কর্মসংস্থান ও অভিবাসী (রিক্রুটিং এজেন্ট লাইসেন্স এবং সাব-এজেন্ট নিবন্ধন ও আচরণ) বিধিমালা, ২০২৪, প্রবাসী কল্যাণ ও বৈদেশিক কর্মসংস্থান মন্ত্রণালয়, জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো (বিএমইটি) এবং বাংলাদেশ সরকারের জারিকৃত সকল নীতিমালা, পরিপত্র, নির্দেশনা ও আদেশ যথাযথভাবে অনুসরণ করা হয়েছে এবং ভবিষ্যতেও অনুসরণ করা হবে।",
  "কর্মীদের নিকট হতে সরকার কর্তৃক নির্ধারিত অভিবাসন ব্যয় ছাড়া অতিরিক্ত কোনো অর্থ গ্রহণ করা হয়নি এবং ভবিষ্যতেও গ্রহণ করা হবে না।",
  "কর্মীদেরকে বিদেশে গমনের পূর্বে চাকরির প্রকৃতি, কর্মস্থল, বেতন-ভাতা, কর্মঘণ্টা, আবাসন, চিকিৎসা সুবিধা, নিরাপত্তা ব্যবস্থা, বীমা সুবিধা এবং অন্যান্য সুযোগ-সুবিধা সম্পর্কে অবহিত করা হয়েছে।",
  "কর্মীরা গন্তব্য দেশে পৌঁছানোর পর সংশ্লিষ্ট নিয়োগকর্তা অথবা তার অনুমোদিত প্রতিনিধি কর্তৃক বিমানবন্দর থেকে গ্রহণ করা হবে এবং নিরাপদে নির্ধারিত কর্মস্থলে পৌঁছানোর ব্যবস্থা নিশ্চিত করা হবে।",
  "কর্মীদেরকে ভিসা ও কর্মসংস্থানচুক্তিতে বর্ণিত পেশা ও কর্মস্থল ব্যতীত অন্য কোনো পেশা বা প্রতিষ্ঠানে নিয়োগ দেওয়া হবে না এবং কোনো তৃতীয় পক্ষের নিকট হস্তান্তর করা হবে না।",
  "বহির্গমন ছাড়াপত্র গ্রহণের পর কর্মীদেরকে অনুমোদিত গন্তব্য দেশ ব্যতীত অন্য কোনো দেশে প্রেরণ করা হবে না এবং কোনো প্রকার ট্রানজিট বা স্থানান্তরের মাধ্যমে অন্য দেশে কর্মসংস্থানের ব্যবস্থা করা হবে না।",
  "কর্মীরা গন্তব্য দেশে পৌঁছানোর পর কর্মসংস্থান চুক্তি অনুযায়ী বেতন-ভাতা, আবাসন, চিকিৎসা সুবিধা, নিরাপত্তা এবং অন্যান্য সুযোগ-সুবিধা প্রাপ্ত হচ্ছে কি না তা রিক্রুটিং এজেন্সি নিয়মিতভাবে তদারকি করবে।",
  "কর্মীর কর্মসংস্থান, বেতন-ভাতা, কর্মপরিবেশ অথবা নিরাপত্তা সংক্রান্ত কোনো সমস্যা দেখা দিলে রিক্রুটিং এজেন্সি তা দ্রুত সমাধানের জন্য নিয়োগকর্তা, সংশ্লিষ্ট কর্তৃপক্ষ এবং বাংলাদেশ মিশনের সাথে সমন্বয় করবে।",
  "যুদ্ধ, সশস্ত্র সংঘাত, সন্ত্রাসী হামলা, রাজনৈতিক অস্থিতিশীলতা, প্রাকৃতিক দুর্যোগ অথবা অন্য কোনো জরুরি পরিস্থিতির কারণে কর্মীদের জীবন ও নিরাপত্তা ঝুঁকির সম্মুখীন হলে তাদের সুরক্ষা নিশ্চিতকরণে প্রয়োজনীয় সহযোগিতা প্রদান করা হবে এবং বাংলাদেশ সরকারের নির্দেশনা অনুযায়ী ব্যবস্থা গ্রহণ করা হবে।",
  "কর্মী বিদেশে গমনের পর নিয়োগকর্তা কর্তৃক কর্মসংস্থান চুক্তির মৌলিক শর্ত লঙ্ঘিত হলে অথবা কর্মীকে অবৈধভাবে কর্মহীন, আশ্রয়হীন বা অনিরাপদ অবস্থায় রাখা হলে রিক্রুটিং এজেন্সি আইনানুগ দায়-দায়িত্ব পালন করবে এবং কর্মীর স্বার্থ সংরক্ষণে প্রয়োজনীয় ব্যবস্থা গ্রহণ করবে।",
  "কর্মী সংক্রান্ত সকল তথ্য, নথি ও যোগাযোগের রেকর্ড সংরক্ষণ করা হবে এবং প্রয়োজনবোধে জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো (বিএমইটি), প্রবাসী কল্যাণ ও বৈদেশিক কর্মসংস্থান মন্ত্রণালয় অথবা অন্যান্য সরকারি কর্তৃপক্ষের নিকট উপস্থাপন করা হবে।",
  "দাখিলকৃত ভিসা, কর্মসংস্থান চুক্তি বা অন্যান্য দলিলাদি জাল, ভুয়া, বিভ্রান্তিকর অথবা প্রতারণামূলক নয় এবং এ সংক্রান্ত কোনো অসঙ্গতি পরবর্তীতে প্রমাণিত হলে তার সম্পূর্ণ দায়ভার রিক্রুটিং এজেন্সি বহন করবে।",
];
const DECLARE = "আমি ঘোষণা করছি যে, উপরোক্ত সকল তথ্য ও অঙ্গীকার সত্য ও সঠিক। অঙ্গীকারনামার কোনো শর্ত ভঙ্গ হলে অথবা কোনো তথ্য অসত্য প্রমাণিত হলে প্রবাসী কল্যাণ ও বৈদেশিক কর্মসংস্থান মন্ত্রণালয়, জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো (বিএমইটি), বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন, ২০১৩ এবং প্রচলিত ও সময়ে সময়ে জারিকৃত অন্যান্য আইন, বিধি, আদেশ অনুযায়ী আমার ও আমার রিক্রুটিং এজেন্সির বিরুদ্ধে প্রয়োজনীয় প্রশাসনিক, আর্থিক ও আইনগত ব্যবস্থা গ্রহণ করতে পারবে।";
const SIGNED = "আমি সম্পূর্ণ সুস্থ মস্তিষ্কে, স্বেচ্ছায় এবং কারও প্ররোচনা ব্যতিরেকে এই অঙ্গীকারনামায় স্বাক্ষর করলাম।";

function wrap(g, text, w) {
  const out = [];
  for (const para of String(text || "").split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const t = line ? line + " " + word : word;
      if (g.measureText(t).width <= w || !line) line = t; else { out.push(line); line = word; }
    }
    if (line || !out.length) out.push(line);
  }
  return out;
}
// a justified paragraph's lines (the last left)
function lines(g, text, w) {
  const ws = String(text).split(/\s+/).filter(Boolean), out = []; let cur = [];
  for (const t of ws) { if (cur.length && g.measureText([...cur, t].join(" ")).width > w) { out.push(cur); cur = []; } cur.push(t); }
  if (cur.length) out.push(cur); return out;
}
function drawJust(g, ls, x, y, w, lh, ends) { // y: the top of the first line; ends: the paragraph's last line is among them
  ls.forEach((ln, i) => {
    const last = ends && i === ls.length - 1, ws = ln.map(t => g.measureText(t).width), tot = ws.reduce((a, b) => a + b, 0);
    const gap = !last && ln.length > 1 ? (w - tot) / (ln.length - 1) : g.measureText(" ").width;
    let cx = x; ln.forEach((t, k) => { g.fillText(t, cx, y + lh * 0.7); cx += ws[k] + gap; }); y += lh;
  });
  return y;
}
const salaryLine = it => it.salary ? (/salary/i.test(it.salary) ? it.salary : `Salary : ${it.salary}`) : "";
const cells = it => [
  [String(it.name || "").toUpperCase(), it.address ? `(${String(it.address).replace(/^\(|\)$/g, "").toUpperCase()})` : "", it.mobile || ""],
  [it.passport || ""], [it.visaNo || ""],
  [String(it.job || "").toUpperCase(), salaryLine(it)],
  [String(it.employer || "").toUpperCase(), it.empAddress ? `Address: ${it.empAddress}` : "", ...String(it.empPhone || "").split(/\s*,\s*/)],
  [it.cost || ""],
];

/** the pages, as canvases. d: { country, countryBn, count, office, items, signatures }; img: { signature, seal }.
    The undertaking is always 3 pages: with many workers, the table and the text are drawn a little smaller (down to 60%)
    so that everything still fits inside the stamp paper's margins on 3 pages. */
export const STAMP_PAGES = 3;
export async function drawStamp(d, img = {}) {
  try { await Promise.all([document.fonts.load(`30px "Noto Sans Bengali"`, "অঙ্গীকারনামা"), document.fonts.load(`bold 30px "Noto Sans Bengali"`, "অঙ্গীকারনামা")]); } catch { /* the system's Bangla font then */ }
  const steps = []; for (let x = 100; x >= 60; x -= 3) steps.push(x / 100);
  // first keep the table at full size and make only the text a little smaller; then both together
  for (const b of steps) if (layout(d, img, 1, b, true) <= STAMP_PAGES) return layout(d, img, 1, b, false);
  for (const x of steps) if (layout(d, img, x, x, true) <= STAMP_PAGES) return layout(d, img, x, x, false);
  return layout(d, img, 0.6, 0.6, false); // too many workers even at the smallest size: more pages
}
function layout(d, { signature = null, seal = null } = {}, s, bs, dry) {
  const items = d.items || [], pages = []; let count = 0;
  // the office's signature and seal sit low on the page (just above the paper's bottom margin); the table and the text end above them
  const sealText = String(d.office?.seal || "").trim(), isDef = !!seal && sealText === STAMP_OFFICE.seal && !d.office?.sigCustom;
  const sealLines = sealText.split("\n").filter(Boolean), FOOT_END = PH - 120;
  const footH = isDef ? 364 * seal.height / seal.width : 140 + sealLines.reduce((t, _, i, a) => t + (i === 1 && a.length > 2 ? 31 : 40), 0) + 12;
  const FOOT_TOP = FOOT_END - footH, BOTTOM = Math.min(FOOT_TOP - 30, PH - 330);
  const foot = g => {
    if (d.signatures === false) return;
    const cx = 1266;
    if (isDef) { const w = 364, h = w * seal.height / seal.width; g.drawImage(seal, cx - w / 2, FOOT_TOP, w, h); return; }
    let y = FOOT_TOP;
    if (signature) { const h = 120, w = Math.min(320, h * signature.width / signature.height); g.drawImage(signature, cx - w / 2 + 20, y, w, w * signature.height / signature.width); }
    y += 140;
    g.fillStyle = "#23238e"; g.textAlign = "center";
    sealLines.forEach((t, i, a) => { const small = i === 1 && a.length > 2; g.font = `${small ? 27 : 37}px ${SEAL}`; y += small ? 31 : 40; g.fillText(t, cx, y); });
    g.textAlign = "left"; g.fillStyle = "#111";
  };
  // a dry run measures on one small canvas and draws nothing
  const probe = dry ? document.createElement("canvas").getContext("2d") : null;
  if (probe) { for (const k of ["fillText", "fillRect", "strokeRect", "beginPath", "moveTo", "lineTo", "stroke", "drawImage"]) probe[k] = () => {}; }
  const page = () => { count++; if (dry) return probe; const c = document.createElement("canvas"); c.width = PW; c.height = PH; const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, PW, PH); g.fillStyle = "#111"; g.textBaseline = "alphabetic"; foot(g); pages.push(c); return g; };
  const S = v => v * s;
  let g = page(), y = TOP + S(20);
  g.font = `bold ${S(44)}px ${BN}`; g.textAlign = "center"; g.fillText("রিক্রুটিং এজেন্সির অঙ্গীকারনামা", PW / 2, y); g.textAlign = "left"; y += S(58);

  // the table of workers
  const TF = S(24), TLH = S(30), HF = S(22), MINF = Math.min(17, TF);
  const head = () => {
    g.font = `bold ${HF}px ${BN}`; const hl = HEADS.map((t, i) => wrap(g, t, COLS[i + 1] - COLS[i] - 14)), hh = Math.max(...hl.map(x => x.length)) * S(30) + S(34);
    hl.forEach((ls, i) => { g.textAlign = "center"; ls.forEach((t, k) => g.fillText(t, (COLS[i] + COLS[i + 1]) / 2, y + S(30) + k * S(30))); g.textAlign = "left"; });
    g.strokeStyle = "#111"; g.lineWidth = 1.5; g.strokeRect(COLS[0], y, COLS[7] - COLS[0], hh);
    for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(COLS[i], y); g.lineTo(COLS[i], y + hh); g.stroke(); }
    y += hh;
  };
  head();
  // a cell's lines: a smaller size when a word (a long visa or passport number) is wider than its column, broken as a last resort
  const fit = (ps, w) => {
    for (let z = TF; z >= MINF; z -= 0.5) { g.font = `${z}px ${EN}`; const ls = ps.flatMap(p => wrap(g, p, w)); if (ls.every(t => g.measureText(t).width <= w)) return { z, ls }; }
    g.font = `${MINF}px ${EN}`; const ls = [];
    for (const t of ps.flatMap(p => wrap(g, p, w))) { let cur = ""; for (const ch of t) { if (cur && g.measureText(cur + ch).width > w) { ls.push(cur); cur = ""; } cur += ch; } if (cur) ls.push(cur); }
    return { z: MINF, ls };
  };
  items.forEach((it, n) => {
    const cl = cells(it).map((ps, i) => fit(ps.filter(Boolean), COLS[i + 2] - COLS[i + 1] - 16));
    const h = Math.max(1, ...cl.map(x => x.ls.length)) * TLH + S(18);
    if (y + h > BOTTOM) { g = page(); y = TOP; head(); }
    g.font = `${TF}px ${BN}`; g.fillText(bnNum(String(n + 1).padStart(2, "0")), COLS[0] + 10, y + S(30));
    cl.forEach(({ z, ls }, i) => { g.font = `${z}px ${EN}`; ls.forEach((t, k) => g.fillText(t, COLS[i + 1] + 8, y + S(30) + k * TLH)); });
    g.strokeStyle = "#111"; g.lineWidth = 1.5; g.strokeRect(COLS[0], y, COLS[7] - COLS[0], h);
    for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(COLS[i], y); g.lineTo(COLS[i], y + h); g.stroke(); }
    y += h;
  });

  // the undertaking: a short list keeps the first page to itself (the text on pages 2 and 3); a long list's text follows it on page 2
  const B = v => v * bs;
  if (count === 1) { g = page(); y = TOP + B(20) - B(46) * 1.2; }
  const BF = B(29), BLH = B(46), W = R - L;
  const para = (text, gapBefore = BLH * 0.7, keep = 0) => { // keep: lines of the next paragraph that must follow on the same page
    g.font = `${BF}px ${BN}`; const ls = lines(g, text, W); y += gapBefore; let i = 0;
    while (i < ls.length) {
      const room = Math.floor((BOTTOM - y) / BLH), left = ls.length - i;
      let take = room >= left ? left : left - room === 1 ? room - 1 : room; // two lines at least on the next page
      if (take < Math.min(2, left) || (!i && keep && room < left + keep + 1)) { g = page(); y = TOP + B(20); continue; }
      g.font = `${BF}px ${BN}`; y = drawJust(g, ls.slice(i, i + take), L, y, W, BLH, i + take === ls.length);
      i += take; if (i < ls.length) { g = page(); y = TOP + B(20); }
    }
  };
  para(intro({ ...d, items }), BLH * 1.2);
  para("আমি আরো অঙ্গীকার করছি যে", BLH * 0.7, 2);
  CLAUSES.forEach((t, i) => para(`${bnNum(i + 1)}। ${t}`));
  para(DECLARE, BLH * 1.4);
  para(SIGNED);
  return dry ? count : pages;
}
