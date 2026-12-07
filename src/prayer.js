/* prayer times for Bangladesh, worked out on the device (no outside service): the University of Islamic Sciences, Karachi
   angles (Fajr and Isha at 18°) with the Hanafi Asr, as the Islamic Foundation Bangladesh uses; a minute of caution is added
   to Dhuhr, Asr, Maghrib and Isha as the printed calendars do. */
export const CITIES = [
  ["dhaka", "ঢাকা", 23.8103, 90.4125], ["chattogram", "চট্টগ্রাম", 22.3569, 91.7832], ["sylhet", "সিলেট", 24.8949, 91.8687], ["rajshahi", "রাজশাহী", 24.3745, 88.6042],
  ["khulna", "খুলনা", 22.8456, 89.5403], ["barishal", "বরিশাল", 22.701, 90.3535], ["rangpur", "রংপুর", 25.7439, 89.2752], ["mymensingh", "ময়মনসিংহ", 24.7471, 90.4203],
  ["cumilla", "কুমিল্লা", 23.4607, 91.1809], ["narayanganj", "নারায়ণগঞ্জ", 23.6238, 90.5],
];
export const PRAYERS = [["fajr", "ফজর"], ["dhuhr", "যোহর"], ["asr", "আসর"], ["maghrib", "মাগরিব"], ["isha", "এশা"]];
const rad = d => (d * Math.PI) / 180, deg = r => (r * 180) / Math.PI;
const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
function sun(jd) { // declination and equation of time
  const D = jd - 2451545.0, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360), e = 23.439 - 0.00000036 * D;
  const RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - RA };
}
const julian = (y, m, d) => { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; };
/** today's times (minutes after midnight, Bangladesh time) for a city key, or [lat, lng] */
export function prayerTimes(date = new Date(), city = "dhaka") {
  const c = CITIES.find(x => x[0] === city) || CITIES[0], lat = c[2], lng = c[3], tz = 6;
  // the date in Bangladesh
  const bd = new Date(date.getTime() + (tz * 60 + date.getTimezoneOffset()) * 60000), jd = julian(bd.getFullYear(), bd.getMonth() + 1, bd.getDate()) - lng / 360;
  const at = (t, f) => { const s = sun(jd + t / 24); return f(s); };
  const noon = t => at(t, s => fix(12 - s.eqt, 24));
  const angleTime = (angle, t, ccw) => at(t, s => { const v = (1 / 15) * deg(Math.acos((-Math.sin(rad(angle)) - Math.sin(rad(s.decl)) * Math.sin(rad(lat))) / (Math.cos(rad(s.decl)) * Math.cos(rad(lat))))); return noon(t) + (ccw ? -v : v); });
  const asrTime = (factor, t) => at(t, s => { const a = -deg(Math.atan(1 / (factor + Math.tan(rad(Math.abs(lat - s.decl)))))); return angleTime(a, t, false); });
  // two passes, as the reference method does
  let T = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };
  for (let i = 0; i < 2; i++) { const p = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v / 24]));
    T = { fajr: angleTime(18, p.fajr * 24, true), sunrise: angleTime(0.833, p.sunrise * 24, true), dhuhr: noon(p.dhuhr * 24), asr: asrTime(2, p.asr * 24), sunset: angleTime(0.833, p.sunset * 24, false), isha: angleTime(18, p.isha * 24, false) }; }
  const shift = tz - lng / 15, min = (h, add = 0) => Math.round((h + shift) * 60) + add;
  return { fajr: min(T.fajr), sunrise: min(T.sunrise), dhuhr: min(T.dhuhr, 1), asr: min(T.asr, 1), maghrib: min(T.sunset, 1), isha: min(T.isha, 1) };
}
const BN = "০১২৩৪৫৬৭৮৯", bn = s => String(s).replace(/\d/g, d => BN[d]);
/** 13:05 → "১:০৫ PM" style in Bangla */
export const hm = m => { if (m == null || isNaN(m)) return "—"; m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60, h12 = h % 12 || 12;
  return bn(`${h12}:${String(mm).padStart(2, "0")}`) + (h < 12 ? " AM" : " PM"); };
export const toMin = v => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(v || "")); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
export const toHHMM = m => (m == null ? "" : `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
/** now in Bangladesh: minutes after midnight, the date (YYYY-MM-DD) and whether it is Friday */
export const bdNow = (d = new Date()) => { const b = new Date(d.getTime() + (360 + d.getTimezoneOffset()) * 60000); return { min: b.getHours() * 60 + b.getMinutes() + b.getSeconds() / 60, day: `${b.getFullYear()}-${String(b.getMonth() + 1).padStart(2, "0")}-${String(b.getDate()).padStart(2, "0")}`, friday: b.getDay() === 5 }; };
