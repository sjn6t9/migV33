// A flight booking's travellers and contact, checked the same way in the visitor's form and on the server.
const DATE = /^\d{4}-\d\d-\d\d$/, NAME = /^[A-Za-z][A-Za-z .'’-]{0,59}$/;
const age = (dob, on) => { const [y, m, d] = dob.split("-"), [Y, M, D] = on.split("-"); return Y - y - (M < m || (M === m && D < d) ? 1 : 0); };
export const KIND = { adult: "Adult", child: "Child", infant: "Infant" };
export const seats = q => [...Array(q.adults).fill("adult"), ...Array(q.children).fill("child"), ...Array(q.infants).fill("infant")];
const s = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
// -> { people, contact, wrong }: wrong holds a sentence for each field that has to be corrected, under the field's own name
export function checkTrip(d, q, today) {
  const wrong = {}, list = Array.isArray(d.people) ? d.people : [], end = q.back || q.out;
  const people = seats(q).map((kind, i) => { const p = list[i] || {}, x = { kind, given: s(p.given, 60), last: s(p.last, 60), dob: s(p.dob, 10), sex: p.sex === "M" || p.sex === "F" ? p.sex : "" }, bad = (k, t) => { wrong[`${k}${i}`] = t; };
    if (x.given && !NAME.test(x.given)) bad("given", "Use English letters, as in the passport."); if (!NAME.test(x.last)) bad("last", x.last ? "Use English letters, as in the passport." : "Enter the surname."); if (!x.sex) bad("sex", "Choose one.");
    if (!DATE.test(x.dob) || isNaN(Date.parse(x.dob)) || new Date(x.dob).toISOString().slice(0, 10) !== x.dob || x.dob > today || x.dob < "1900-01-01") bad("dob", "Enter the date of birth.");
    else { const a = age(x.dob, q.out); if (kind === "adult" && a < 12) bad("dob", "Under 12 on the day of travel. Search again with this person as a child."); if (kind === "child" && (a < 2 || a > 11)) bad("dob", "A child must be 2 to 11 on the day of travel."); if (kind === "infant" && age(x.dob, end) > 1) bad("dob", "An infant must be under 2 for the whole trip."); }
    return x; });
  const contact = { email: s(d.email, 150), phone: s(d.phone, 40), note: String(d.note ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, 1000) };
  if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(contact.email)) wrong.email = "Enter an email address, such as name@example.com."; if (!/^[+\d][\d ()-]{6,}$/.test(contact.phone)) wrong.phone = "Enter a phone number with digits only.";
  return { people, contact, wrong };
}
