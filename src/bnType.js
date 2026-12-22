// Bangla typing with an English keyboard, the way Avro Phonetic does it: "ami bangla likhi" -> "আমি বাংলা লিখি".
// Each word is kept in English letters while it is typed and shown in Bangla; consonants next to each other join (k + t = ক্ত).
const CONS = [
  ["chh", "ছ"], ["kh", "খ"], ["gh", "ঘ"], ["Ng", "ঙ"], ["ch", "ছ"], ["jh", "ঝ"], ["NG", "ঞ"], ["Th", "ঠ"], ["Dh", "ঢ"], ["th", "থ"], ["dh", "ধ"], ["ph", "ফ"], ["bh", "ভ"],
  ["Sh", "ষ"], ["sh", "শ"], ["Rh", "ঢ়"], ["k", "ক"], ["g", "গ"], ["c", "চ"], ["j", "জ"], ["J", "জ"], ["T", "ট"], ["D", "ড"], ["N", "ণ"], ["t", "ত"], ["d", "দ"], ["n", "ন"],
  ["p", "প"], ["f", "ফ"], ["b", "ব"], ["v", "ভ"], ["m", "ম"], ["z", "য"], ["r", "র"], ["l", "ল"], ["S", "শ"], ["s", "স"], ["h", "হ"], ["R", "ড়"], ["q", "ক"], ["x", "ক্স"],
  ["y", "য়"], ["Y", "য়"], ["w", "ও"], ["K", "ক"], ["G", "গ"], ["C", "চ"], ["P", "প"], ["F", "ফ"], ["B", "ব"], ["V", "ভ"], ["M", "ম"], ["L", "ল"], ["H", "হ"], ["Z", "য"], ["Q", "ক"], ["X", "ক্স"]];
// vowels: [typed, after a consonant (kar), on its own]
const VOW = [["rri", "ৃ", "ঋ"], ["OU", "ৌ", "ঔ"], ["OI", "ৈ", "ঐ"], ["ou", "ৌ", "ঔ"], ["oi", "ৈ", "ঐ"], ["ee", "ী", "ঈ"], ["oo", "ু", "উ"],
  ["a", "া", "আ"], ["A", "া", "আ"], ["i", "ি", "ই"], ["I", "ী", "ঈ"], ["u", "ু", "উ"], ["U", "ূ", "ঊ"], ["e", "ে", "এ"], ["E", "ে", "এ"], ["o", "", "অ"], ["O", "ো", "ও"]];
const SIGN = [["ng", "ং"], ["^", "ঁ"], [":", "ঃ"], ["`", ""]];
const DIG = "০১২৩৪৫৬৭৮৯";
// consonants that join (যুক্তবর্ণ) when typed together; others stay apart (amra = আমরা)
const JOIN = new Set(("ক্ক ক্ট ক্ত ক্ব ক্ম ক্র ক্ল ক্ষ ক্স গ্ধ গ্ন গ্ব গ্ম গ্র গ্ল ঘ্ন ঘ্র ঙ্ক ঙ্খ ঙ্গ ঙ্ঘ চ্চ চ্ছ চ্ঞ জ্জ জ্ঝ জ্ঞ জ্ব জ্র ঞ্চ ঞ্ছ ঞ্জ ঞ্ঝ ট্ট ট্র ড্ড ড্র ঢ্র " +
  "ণ্ট ণ্ঠ ণ্ড ণ্ঢ ণ্ণ ণ্ব ণ্ম ত্ত ত্থ ত্ন ত্ব ত্ম ত্র থ্র দ্দ দ্ধ দ্ব দ্ভ দ্ম দ্র ধ্ন ধ্ব ধ্র ন্ট ন্ঠ ন্ড ন্ত ন্থ ন্দ ন্ধ ন্ন ন্ব ন্ম ন্স প্ট প্ত প্ন প্প প্র প্ল প্স " +
  "ফ্র ফ্ল ব্জ ব্দ ব্ধ ব্ব ব্র ব্ল ভ্র ম্ন ম্প ম্ফ ম্ব ম্ভ ম্ম ম্ল ল্ক ল্গ ল্ট ল্ড ল্প ল্ম ল্ল শ্চ শ্ছ শ্ন শ্ব শ্ম শ্র শ্ল ষ্ক ষ্ট ষ্ঠ ষ্ণ ষ্প ষ্ফ ষ্ম " +
  "স্ক স্খ স্ট স্ত স্থ স্ন স্প স্ফ স্ব স্ম স্র স্ল হ্ন হ্ব হ্ম হ্র হ্ল").split(" "));
const match = (list, s, i) => list.find(([k]) => s.startsWith(k, i));

/** one word typed in English letters, in Bangla */
export function toBangla(raw) {
  let out = "", prevC = false;
  for (let i = 0; i < raw.length;) {
    const ch = raw[i];
    if (/\d/.test(ch)) { out += DIG[+ch]; i++; prevC = false; continue; }
    const sg = match(SIGN, raw, i);
    if (sg && !(sg[0] === "ng" && prevC && /[aeiouAEIOU]/.test(raw[i + 2] || ""))) { out += sg[1]; i += sg[0].length; prevC = false; continue; }
    const v = match(VOW, raw, i);
    if (v) { out += prevC ? v[1] : v[2]; i += v[0].length; prevC = false; continue; }
    const c = match(CONS, raw, i);
    if (c) {
      if (prevC && (c[0] === "y" || c[0] === "Y" || c[0] === "Z")) out += "্য"; // য-ফলা
      else if (prevC && c[0] === "w") out += "্ব"; // ব-ফলা
      else { const last = out.slice(-1), first = c[1][0]; out += (prevC && (last === "র" || JOIN.has(last + "্" + first)) ? "্" : "") + c[1]; } // র before a consonant is রেফ
      i += c[0].length; prevC = !(c[0] === "w" && !out.endsWith("্ব")); // a "w" on its own is the vowel ও
      continue;
    }
    out += ch; i++; prevC = false;
  }
  return out;
}
/** a whole text typed in English letters, in Bangla (words and numbers; "." is "।") */
export const textToBangla = t => String(t || "").replace(/\.\./g, "\u0000").replace(/[A-Za-z^:`]+|\d/g, w => toBangla(w)).replace(/\./g, "।").replace(/\u0000/g, ".");
export const bnDigits = t => String(t ?? "").replace(/\d/g, d => DIG[+d]);

/**
 * typing in Bangla in a text box: onKeyDown={bnKeys(value, setValue)} on an <input> or <textarea>.
 * The word being typed is kept in English letters (so "k", "ka", "kar" become ক, কা, কার as you go).
 */
const cur = { el: null, start: 0, end: 0, raw: "" };
export function bnKeys(_value, setValue) {
  return e => {
    const el = e.currentTarget, k = e.key, s = el.selectionStart, t = el.value; // the box as it is now (fast typing runs ahead of the page)
    const put = (nt, p) => { el.value = nt; try { el.setSelectionRange(p, p); } catch {} setValue(nt); };
    if (e.ctrlKey || e.metaKey || e.altKey) { cur.el = null; return; }
    const live = cur.el === el && s === cur.end && el.selectionEnd === s;
    if (k === "Backspace" && live && cur.raw) {
      e.preventDefault(); cur.raw = cur.raw.slice(0, -1); const bn = cur.raw ? toBangla(cur.raw) : "";
      const nt = t.slice(0, cur.start) + bn + t.slice(cur.end); cur.end = cur.start + bn.length; if (!cur.raw) cur.el = null;
      put(nt, cur.start + bn.length); return;
    }
    if (k.length === 1 && /[A-Za-z^:`]/.test(k)) {
      e.preventDefault();
      if (!live) { cur.el = el; cur.start = s; cur.end = el.selectionEnd; cur.raw = ""; }
      cur.raw += k; const bn = toBangla(cur.raw), nt = t.slice(0, cur.start) + bn + t.slice(cur.end);
      cur.end = cur.start + bn.length; put(nt, cur.end); return;
    }
    if (k.length === 1 && /[\d.]/.test(k)) { // numbers in Bangla, "." is "।"
      e.preventDefault(); let a = el.selectionStart; const b = el.selectionEnd; let ch = k === "." ? "।" : DIG[+k];
      if (k === "." && a === b && t[a - 1] === "।") { a--; ch = "."; } // ".." is a full stop
      const nt = t.slice(0, a) + ch + t.slice(b);
      cur.el = null; put(nt, a + 1); return;
    }
    cur.el = null; // space, Enter, arrows and the rest: the word is done
  };
}
