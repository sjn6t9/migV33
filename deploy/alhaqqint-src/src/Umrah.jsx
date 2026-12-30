import { L, bnOf, isBn, num, photo, useSite, wa } from "./site.js";
const taka = n => "৳" + Number(n).toLocaleString(isBn() ? "bn-BD" : "en-IN"), HERO = "unsplash:1591604129939-f1efa4d9f7fa";
export const INC = { visa: ["Umrah visa", "উমরাহ ভিসা"], ticket: ["Return air ticket", "যাওয়া-আসার এয়ার টিকিট"], hotel: ["Hotels in Makkah and Madinah", "মক্কা ও মদিনায় হোটেল"], road: ["Transport between the cities and airport", "শহর আর এয়ারপোর্টের মাঝে যাতায়াত"], visit: ["Ziyarah in Makkah and Madinah", "মক্কা ও মদিনায় জিয়ারত"], guide: ["A guide with the group", "দলের সঙ্গে গাইড"], food: ["Meals", "খাবার"] };
const Stay = ({ city, hotel, dist, nights }) => hotel ? <div><dt>{city}</dt><dd>{hotel}<small>{[nights > 0 && L(`${nights} ${nights === 1 ? "night" : "nights"}`, `${num(nights)} রাত`), dist].filter(Boolean).join(", ")}</small></dd></div> : null;
const Pack = ({ p, plan }) => { const { contact } = useSite(), name = bnOf(p, "name"), out = Object.keys(INC).filter(k => !p.inc.includes(k)); return <article className="pack">
  <div className="pack-h"><h3>{name}</h3><p>{L(`${p.days} days`, `${num(p.days)} দিন`)}{p.dates && <>, {bnOf(p, "dates")}</>}</p></div>
  <dl><Stay city={L("Makkah", "মক্কা")} hotel={p.hotelMak} dist={bnOf(p, "distMak")} nights={p.nightsMak} /><Stay city={L("Madinah", "মদিনা")} hotel={p.hotelMad} dist={bnOf(p, "distMad")} nights={p.nightsMad} />{p.air && <div><dt>{L("Flight", "ফ্লাইট")}</dt><dd>{bnOf(p, "air")}</dd></div>}</dl>
  <div className="pack-i"><p><b>{L("Included", "যা আছে")}</b>{p.inc.map(k => L(...INC[k])).join(", ")}</p>{!!out.length && <p><b>{L("Not included", "যা নেই")}</b>{out.map(k => L(...INC[k])).join(", ")}</p>}{p.note && <p>{bnOf(p, "note")}</p>}</div>
  <div className="pack-p"><strong>{taka(p.price)}</strong><span>{L("per person", "জনপ্রতি")}{p.share > 0 && L(`, ${p.share} to a room`, `, এক রুমে ${num(p.share)} জন`)}</span><button type="button" className="btn blue" onClick={() => plan(`Umrah: ${p.name}`)}>{L("Ask for this package", "এই প্যাকেজ নিন")}</button><a className="link" href={wa(contact, `Assalamu Alaikum, I am interested in this Umrah package: ${p.name}, ${p.days} days, ${"BDT " + p.price} per person.`)} target="_blank" rel="noopener">WhatsApp</a></div>
</article>; };
// general rules for travellers from Bangladesh, checked December 2026
const NEED = () => [
  [L("Passport", "পাসপোর্ট"), L("Valid for at least six months from the travel date, with two blank pages.", "যাত্রার তারিখ থেকে অন্তত ছয় মাস মেয়াদ আর দুটো খালি পাতা।")],
  [L("Photo", "ছবি"), L("A recent passport-size photo on a white background.", "সাদা ব্যাকগ্রাউন্ডে সাম্প্রতিক পাসপোর্ট সাইজের ছবি।")],
  [L("Meningitis vaccine", "মেনিনজাইটিস টিকা"), L("The ACWY vaccine certificate. Ask your doctor about it well before you travel.", "ACWY টিকার সনদ। যাত্রার বেশ আগে ডাক্তারের সঙ্গে কথা বলে নিন।")],
  [L("Hotel and transport", "হোটেল ও যাতায়াত"), L("Both must be confirmed before the visa can be issued.", "ভিসার আগেই দুটো নিশ্চিত থাকতে হয়।")],
  [L("Return ticket", "ফিরতি টিকিট"), L("The names on the ticket and passport must match exactly.", "টিকিট আর পাসপোর্টের নাম হুবহু এক হতে হবে।")],
  [L("Fingerprints and face", "আঙুলের ছাপ ও মুখের ছবি"), L("Registered in the Saudi Visa Bio app when the visa is applied for.", "ভিসার আবেদনের সময় Saudi Visa Bio অ্যাপে নিবন্ধন করতে হয়।")],
];
export const FAQ = u => [
  [L("Can I get the visa first and choose the hotel later?", "আগে ভিসা নিয়ে পরে হোটেল ঠিক করা যাবে?"), L("No. The Saudi system ties the Umrah visa to a confirmed hotel and transport, so we settle those with you first.", "না। সৌদি নিয়মে নিশ্চিত হোটেল আর যাতায়াতের সঙ্গে ভিসা যুক্ত থাকে, তাই আগে এগুলো আপনার সঙ্গে ঠিক করি।")],
  [L("Can I perform Hajj on an Umrah visa?", "উমরাহ ভিসায় কি হজ করা যায়?"), L("No. Hajj needs its own visa and registration.", "না। হজের জন্য আলাদা ভিসা ও নিবন্ধন লাগে।")],
  [L("Can our family travel on its own dates?", "পরিবার নিয়ে নিজেদের তারিখে যাওয়া যাবে?"), L("Yes. Tell us the month, the number of people and the kind of hotel you want, and we will price it for you.", "হ্যাঁ। কোন মাসে, কতজন আর কেমন হোটেল চান জানান, আমরা দাম হিসাব করে জানাব।")],
  [L("Who handles the Umrah visa?", "উমরাহ ভিসার কাজ কে করে?"), u.licence ? bnOf(u, "licence") : L("In Bangladesh, Umrah travel must go through an agency registered with the Ministry of Religious Affairs. Ask us for the agency’s name and licence number before you pay.", "বাংলাদেশ থেকে উমরাহ যাত্রা ধর্ম বিষয়ক মন্ত্রণালয়ে নিবন্ধিত এজেন্সির মাধ্যমে হতে হয়। টাকা দেওয়ার আগে আমাদের কাছে এজেন্সির নাম ও লাইসেন্স নম্বর জেনে নিন।")],
];
/* /umrah and /bn/umrah: the packages come from the admin panel's Umrah part */
export default function Umrah({ plan, book }) {
  const { umrah, contact } = useSite(), list = umrah.packages.filter(p => p.on);
  return <>
    <section className="um-hero" id="top"><img src={photo(HERO, 1600)} srcSet={[800, 1200, 1600, 2200].map(w => `${photo(HERO, w)} ${w}w`).join(", ")} sizes="100vw" alt={L("Al-Masjid an-Nabawi in Madinah with its green dome", "মদিনায় মসজিদে নববী ও তার সবুজ গম্বুজ")} fetchPriority="high" /><div className="wrap">
      <h1>{L("Umrah packages from Dhaka", "ঢাকা থেকে উমরাহ প্যাকেজ")}</h1>
      <p className="lead">{L("Visa, flights, hotels near the Haram and transport, arranged together for one person, a family or a group.", "ভিসা, ফ্লাইট, হারামের কাছে হোটেল আর যাতায়াত, একা, পরিবার বা দলের জন্য একসঙ্গে সাজানো।")}</p>
      <div className="acts"><button type="button" className="btn gold" onClick={() => plan("Umrah")}>{L("Ask for a price", "দাম জানতে চান")}</button><a className="btn line" href={wa(contact, "Assalamu Alaikum, I would like to know about Umrah packages.")} target="_blank" rel="noopener">{L("Message us on WhatsApp", "WhatsApp-এ মেসেজ দিন")}</a></div>
    </div></section>
    <section id="packages" className="um-p"><div className="wrap">
      {list.length ? <><div className="two"><h2>{L("Packages and prices", "প্যাকেজ ও দাম")}</h2><p>{L("Prices are in taka. Fares and hotel rates change, so we confirm the total in writing before you pay.", "দাম টাকায়। ভাড়া আর হোটেলের দাম বদলায়, তাই টাকা দেওয়ার আগে মোট দাম লিখে নিশ্চিত করি।")}</p></div><div className="packs">{list.map(p => <Pack key={p.id} p={p} plan={plan} />)}</div></>
        : <div className="um-ask"><h2>{L("Your dates, your hotel, one price", "আপনার তারিখ, আপনার হোটেল, এক দাম")}</h2><p>{L("Tell us three things and we will send you a price: the month, how many people, and how close to the Haram you want to stay.", "তিনটা কথা জানান, আমরা দাম পাঠাব: কোন মাসে, কতজন, আর হারামের কত কাছে থাকতে চান।")}</p><button type="button" className="btn blue" onClick={() => plan("Umrah")}>{L("Send your details", "তথ্য পাঠান")}</button></div>}
      <p className="um-l">{L("Want to compare for yourself?", "নিজে মিলিয়ে দেখতে চান?")} <button type="button" className="link" onClick={() => book("flights", { code: "JED" })}>{L("Flights to Jeddah", "জেদ্দার ফ্লাইট")}</button> <button type="button" className="link" onClick={() => book("hotels", { place: "Makkah, Saudi Arabia" })}>{L("Hotels in Makkah", "মক্কার হোটেল")}</button> <button type="button" className="link" onClick={() => book("hotels", { place: "Madinah, Saudi Arabia" })}>{L("Hotels in Madinah", "মদিনার হোটেল")}</button></p>
    </div></section>
    <section className="um-n" id="umrah-visa"><div className="wrap"><div className="two"><h2>{L("What you need for the visa", "ভিসার জন্য যা লাগে")}</h2><p>{L("Usual requirements for Bangladeshi passports, checked in December 2026. Rules change, so we confirm the list for your trip.", "বাংলাদেশি পাসপোর্টের সাধারণ শর্ত, ডিসেম্বর ২০২৬-এ যাচাই করা। নিয়ম বদলায়, তাই আপনার যাত্রার তালিকা আমরা নিশ্চিত করে দিই।")}</p></div>
      <dl>{NEED().map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
    <section className="um-q"><div className="wrap"><h2>{L("Questions people ask", "যা অনেকে জানতে চান")}</h2><div>{FAQ(umrah).map(([q, a]) => <details key={q}><summary>{q}<span className="plus" aria-hidden="true" /></summary><p>{a}</p></details>)}</div></div></section>
  </>;
}
