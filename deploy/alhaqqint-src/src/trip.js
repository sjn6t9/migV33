// A flight booking's travellers and contact, checked the same way in the visitor's form and on the server.
import { L } from "./site.js";
const DATE = /^\d{4}-\d\d-\d\d$/, NAME = /^[A-Za-z][A-Za-z .'’-]{0,59}$/, HOME = new Set(["DAC", "CGP", "ZYL", "BZL", "CXB", "JSR", "RJH", "SPD"]);
const age = (dob, on) => { const [y, m, d] = dob.split("-"), [Y, M, D] = on.split("-"); return Y - y - (M < m || (M === m && D < d) ? 1 : 0); };
const day = v => DATE.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
export const KIND = { get adult() { return L("Adult", "প্রাপ্তবয়স্ক"); }, get child() { return L("Child", "শিশু"); }, get infant() { return L("Infant", "কোলের শিশু"); } }, TITLES = { adult: ["Mr", "Mrs", "Ms"], child: ["Master", "Miss"], infant: ["Master", "Miss"] };
export const abroad = q => !(HOME.has(q.from) && HOME.has(q.to)); // passports are asked for unless the whole flight is inside Bangladesh
export const seats = q => [...Array(q.adults).fill("adult"), ...Array(q.children).fill("child"), ...Array(q.infants).fill("infant")];
export const halfYear = d => { const [y, m, n] = d.split("-").map(Number); return new Date(Date.UTC(y, m + 5, n)).toISOString().slice(0, 10); };
const s = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n), doc = v => /^[a-f0-9]{32}$/.test(v) ? v : "";
// -> { people, contact, wrong }: wrong holds a sentence for each field that has to be corrected, under the field's own name
export function checkTrip(d, q, today) {
  const wrong = {}, list = Array.isArray(d.people) ? d.people : [], end = q.back || q.out, far = abroad(q), latin = L("Use English letters, as in the passport.", "পাসপোর্টের মতো ইংরেজি অক্ষরে লিখুন।");
  const people = seats(q).map((kind, i) => { const p = list[i] || {}, title = TITLES[kind].includes(p.title) ? p.title : "", bad = (k, t) => { wrong[`${k}${i}`] = t; };
    const x = { kind, title, sex: title === "Mr" || title === "Master" ? "M" : title ? "F" : "", given: s(p.given, 60), last: s(p.last, 60), dob: s(p.dob, 10), ffAir: s(p.ffAir, 60), ffNo: s(p.ffNo, 30) };
    if (!title) bad("title", L("Choose one.", "একটা বাছুন।")); if (x.given && !NAME.test(x.given)) bad("given", latin); if (!NAME.test(x.last)) bad("last", x.last ? latin : L("Enter the surname.", "পদবি (Surname) লিখুন।"));
    if (!day(x.dob) || x.dob > today || x.dob < "1900-01-01") bad("dob", L("Enter the date of birth.", "জন্মতারিখ দিন।"));
    else { const a = age(x.dob, q.out); if (kind === "adult" && a < 12) bad("dob", L("Under 12 on the day of travel. Search again with this person as a child.", "যাত্রার দিন বয়স ১২-র কম। এঁকে শিশু হিসেবে নিয়ে আবার খুঁজুন।")); if (kind === "child" && (a < 2 || a > 11)) bad("dob", L("A child must be 2 to 11 on the day of travel.", "যাত্রার দিন শিশুর বয়স ২ থেকে ১১ বছর হতে হবে।")); if (kind === "infant" && age(x.dob, end) > 1) bad("dob", L("An infant must be under 2 for the whole trip.", "পুরো যাত্রায় কোলের শিশুর বয়স ২-এর কম থাকতে হবে।")); }
    if (far) {
      Object.assign(x, { nation: /^[A-Z]{2}$/.test(p.nation) ? p.nation : "", pass: s(p.pass, 20).replace(/[ -]/g, "").toUpperCase(), exp: s(p.exp, 10), passDoc: doc(p.passDoc), visaDoc: doc(p.visaDoc) });
      if (!x.nation) bad("nation", L("Choose the nationality.", "জাতীয়তা বাছুন।")); if (!/^[A-Z0-9]{5,15}$/.test(x.pass)) bad("pass", x.pass ? L("Use only the letters and digits of the passport number.", "পাসপোর্ট নম্বরের শুধু অক্ষর আর সংখ্যা দিন।") : L("Enter the passport number.", "পাসপোর্ট নম্বর দিন।"));
      if (!day(x.exp)) bad("exp", L("Enter the expiry date.", "মেয়াদ শেষের তারিখ দিন।")); else if (x.exp <= end) bad("exp", L("This passport expires before the trip ends.", "যাত্রা শেষের আগেই এই পাসপোর্টের মেয়াদ শেষ।")); if (!x.passDoc) bad("passDoc", L("Add a copy of the passport.", "পাসপোর্টের কপি দিন।"));
    }
    return x; });
  const contact = { email: s(d.email, 150), phone: s(d.phone, 40), note: String(d.note ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, 1000) };
  if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(contact.email)) wrong.email = L("Enter an email address, such as name@example.com.", "একটা ইমেইল ঠিকানা দিন, যেমন name@example.com।"); if (!/^[+\d][\d ()-]{6,}$/.test(contact.phone)) wrong.phone = L("Enter a phone number with digits only.", "শুধু সংখ্যা দিয়ে ফোন নম্বর দিন।");
  return { people, contact, wrong };
}
