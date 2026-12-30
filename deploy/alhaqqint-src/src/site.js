// Everything on the site that the admin panel can change: the starting values, and the one check that both the panel's server and the page use.
import { ROUTES, SHOWN } from "./routes.js";
import { createContext, useContext } from "react";
export const DHAKA = { city: "Dhaka", code: "DAC", lat: 23.8433, lon: 90.3978, tz: "Asia/Dhaka" };
const U = id => "unsplash:" + id;
export const DEFAULTS = {
  contact: { phone: "+880 1715-330358", whatsapp: "+880 1715-330358", email: "info@alhaqqint.com", address: "50, Naya Paltan, DIT Extension Road, Dhaka-1000", map: "", hours: "", facebook: "" },
  notice: { on: false, text: "", link: "" },
  text: {
    slogan: "True to every journey",
    seoTitle: "AL-HAQQ INTERNATIONAL | Air tickets, visas, Umrah and holidays from Dhaka", seoDesc: "Travel agency in Naya Paltan, Dhaka. International air tickets, visa support, Umrah packages, corporate travel and private holidays.",
    heroTitle: "Wherever you’re headed, it starts in Dhaka.", heroLead: "Air tickets, visas, Umrah and private holidays, arranged by one team in Naya Paltan.",
    flightsTitle: "Search flights, hotels and visa jobs", flightsLead: "Guide prices in your own currency. We confirm and book with you.",
    faresTitle: "Fares from Dhaka", faresLead: "The lowest one-way fare seen in recent searches, for one adult. Choose a city to see today’s price.",
    bmetTitle: "BMET clearance for work abroad", bmetLead: "Open an account, apply online and follow it until the smart card. AL-HAQQ OVERSEAS handles it, a Government licensed recruiting agency, RL 2584.",
    faqTitle: "Questions people ask",
    placesTitle: "Places to start from", placesLead: "Have somewhere else in mind? Tell us and we will plan that instead.",
    servicesTitle: "One office for the whole journey", howTitle: "From first message to take-off",
    ratesTitle: "Check an exchange rate", ratesLead: "For the money of any country, before you travel or send money home.",
    contactTitle: "Tell us about your trip", contactLead: "Send the basics and we will reply with options. If you would rather talk, call or visit the office.",
  },
  places: [
    { city: "Dubai", code: "DXB", lat: 25.2528, lon: 55.3644, tz: "Asia/Dubai", title: "Dubai", img: U("1512453979798-5ea266f8880c"), pos: 42, alt: "Dubai skyline with the Burj Khalifa at sunset", text: "City hotels, desert safaris and yacht cruises, with help through arrival at the airport.", on: true },
    { city: "Madinah", code: "MED", lat: 24.5534, lon: 39.7051, tz: "Asia/Riyadh", title: "Madinah and Makkah", img: U("1591604129939-f1efa4d9f7fa"), pos: 78, alt: "Al-Masjid an-Nabawi in Madinah with its green dome", text: "Guided Umrah packages covering visa, flights, hotels and transport between the two cities.", on: true },
    { city: "Malé", code: "MLE", lat: 4.1918, lon: 73.529, tz: "Indian/Maldives", title: "Maldives", img: U("1514282401047-d79a71a590e8"), pos: 50, alt: "Overwater villas on a turquoise lagoon in the Maldives", text: "Overwater villas and private islands, with the seaplane or speedboat transfer arranged for you.", on: true },
    { city: "Paris", code: "CDG", lat: 49.0097, lon: 2.5479, tz: "Europe/Paris", title: "Paris", img: U("1502602898657-3e91760cbb34"), pos: 64, alt: "The Eiffel Tower beside the Seine in Paris", text: "Schengen visa help, flights and small hotels within walking distance of what you came to see.", on: true },
    { city: "Zurich", code: "ZRH", lat: 47.4582, lon: 8.5555, tz: "Europe/Zurich", title: "Swiss Alps", img: U("1530122037265-a5f1f91d3b99"), pos: 60, alt: "Lauterbrunnen valley with cliffs, chalets and a river", text: "Mountain villages by train, planned around the weather and the pace your family likes.", on: true },
    { city: "Singapore", code: "SIN", lat: 1.35, lon: 103.994, tz: "Asia/Singapore", title: "Singapore", img: U("1686455746285-4a921419bc6c"), pos: 50, alt: "Marina Bay Sands and the ArtScience Museum in Singapore", text: "Gardens, food courts and family parks, all a short train ride apart. An easy first trip abroad.", on: true },
    { city: "Nadi", code: "NAN", lat: -17.762, lon: 177.438, tz: "Pacific/Fiji", title: "Fiji", img: U("1706066954162-d557cc64a163"), pos: 45, alt: "A white beach and turquoise reef in Fiji, seen from above", text: "Island resorts and quiet reefs, a boat ride from Nadi airport. We plan the long flight and the stops.", on: true },
    { city: "Doha", code: "DOH", lat: 25.273, lon: 51.608, tz: "Asia/Qatar", title: "Doha, Qatar", img: U("1662050196100-6f8afc83d585"), pos: 50, alt: "The towers of Doha across the bay", text: "The Corniche, Souq Waqif and the desert, as a holiday of its own or a stop on a longer flight.", on: true },
    { city: "Brunei", code: "BWN", lat: 4.944, lon: 114.928, tz: "Asia/Brunei", title: "Brunei", img: U("1709808971463-270bae12b837"), pos: 50, alt: "Omar Ali Saifuddien Mosque in Brunei, framed by carved arches", text: "Golden-domed mosques, the water village and rainforest, in a small and quiet country.", on: true },
    { city: "Tokyo", code: "HND", lat: 35.55, lon: 139.787, tz: "Asia/Tokyo", title: "Tokyo, Japan", img: U("1593839154339-377e24b3ba32"), pos: 27, alt: "Tokyo Tower above the city in the evening", text: "Old temples, bright streets and Mount Fuji within a day’s trip. We help with the visa papers.", on: true },
    { city: "Islamabad", code: "ISB", lat: 33.549, lon: 72.826, tz: "Asia/Karachi", title: "Kashmir", img: U("1651135135875-a6d458a9462d"), pos: 55, alt: "A river through the green Neelum Valley in Kashmir", text: "Fly to Islamabad, then go by road to Muzaffarabad and the Neelum Valley. Ask us about the season and permits.", on: true },
    { city: "Kabul", code: "KBL", lat: 34.566, lon: 69.212, tz: "Asia/Kabul", title: "Kabul, Afghanistan", img: U("1637443966109-8f1d88ea113b"), pos: 45, alt: "Kabul below its hills at sunset", text: "For family visits and work. Talk to us first about the visa, flight days and the latest safety advice.", on: true },
    { city: "Istanbul", code: "IST", lat: 41.275, lon: 28.732, tz: "Europe/Istanbul", title: "Istanbul, Türkiye", img: U("1763965368246-5e89755e4455"), pos: 60, alt: "Ortaköy Mosque beside the Bosphorus at sunset", text: "The great mosques, the bazaars and a ferry on the Bosphorus, with visa papers and hotel arranged together.", on: true },
    { city: "Cox’s Bazar", code: "CXB", lat: 21.458, lon: 91.963, tz: "Asia/Dhaka", title: "Cox’s Bazar", img: U("1738858647904-d54aed1b3c73"), pos: 50, alt: "Painted moon boats on the beach at Cox’s Bazar", text: "An hour from Dhaka by air. Sea-view hotels, Marine Drive and Inani, for a weekend or longer.", on: true },
    { city: "New York", code: "JFK", lat: 40.639, lon: -73.779, tz: "America/New_York", title: "New York, USA", img: U("1499092346589-b9b6be3e94b2"), pos: 55, alt: "Lower Manhattan and the Brooklyn Bridge in New York", text: "Family visits, study or a holiday. We help with the visa form, the interview date and the flights.", on: true },
    { city: "Palermo", code: "PMO", lat: 38.176, lon: 13.091, tz: "Europe/Rome", title: "Palermo, Italy", img: U("1629035125571-26da2893cc43"), pos: 40, alt: "Domes and rooftops of old Palermo below the hills", text: "Sicily’s old capital, with markets, domes and beaches close by. Schengen visa help and flights through Rome or Milan.", on: true },
    { city: "Amman", code: "AMM", lat: 31.723, lon: 35.993, tz: "Asia/Amman", title: "Palestine", img: U("1712410246639-d5cd985b7191"), pos: 50, alt: "The Dome of the Rock in the Al-Aqsa compound, Jerusalem", text: "Al-Aqsa and Jerusalem, reached through Jordan. Entry and passport rules are strict, so ask us what is possible before you plan.", on: true },
  ],
  board: { on: true, pins: [] }, // the fares from Dhaka: airports to show first
  bmet: { on: true, link: "https://candidate.aho.bd/#dashboard/clearance" }, // where people apply for BMET clearance (until 30 December 2026 agent.aho.bd/#bmet; a saved copy of that address counts as this one)
  faq: { on: false, list: [ // questions on the home page, off until the agency has read them
    {"q": "Is the price on the site final?", "qBn": "সাইটে যে দাম দেখি, সেটাই কি চূড়ান্ত?", "a": "It is a guide price. Fares can change within hours, so we check again and tell you the final price before you pay.", "aBn": "এটা আনুমানিক দাম। ভাড়া কয়েক ঘণ্টায়ও বদলাতে পারে, তাই টাকা দেওয়ার আগে আবার দেখে চূড়ান্ত দাম জানাই।"},
    {"q": "How do I book a ticket?", "qBn": "টিকিট বুক করব কীভাবে?", "a": "Search a flight, choose one and send the passengers’ details. We contact you, confirm the price and tell you how to pay.", "aBn": "ফ্লাইট খুঁজে একটা বেছে নিন, যাত্রীদের তথ্য পাঠান। আমরা যোগাযোগ করে দাম নিশ্চিত করি আর টাকা দেওয়ার উপায় জানাই।"},
    {"q": "When do I get my ticket?", "qBn": "টিকিট কখন পাব?", "a": "We issue it once your payment has reached us. It comes to your email as a PDF and stays in your account on this site.", "aBn": "আপনার টাকা আমাদের কাছে পৌঁছালে টিকিট করি। PDF আকারে ইমেইলে যায়, এই সাইটে আপনার account-এও থাকে।"},
    {"q": "Can I change or cancel a ticket?", "qBn": "টিকিট বদলানো বা বাতিল করা যাবে?", "a": "It depends on the airline and the fare. Some tickets can be changed or refunded for a charge, some cannot. We tell you the rule of your ticket before you pay.", "aBn": "এটা এয়ারলাইন আর ভাড়ার ধরনের উপর নির্ভর করে। কিছু টিকিট চার্জ দিয়ে বদলানো বা ফেরত দেওয়া যায়, কিছু যায় না। আপনার টিকিটের নিয়ম টাকা দেওয়ার আগেই জানিয়ে দিই।"},
    {"q": "How long does a refund take?", "qBn": "রিফান্ড পেতে কত দিন লাগে?", "a": "The airline approves the refund and sends it to us first. We tell you the expected time when you cancel, and pay you once it reaches us.", "aBn": "এয়ারলাইন আগে রিফান্ড অনুমোদন করে আমাদের কাছে পাঠায়। বাতিলের সময় আনুমানিক কত দিন লাগবে জানাই, আর টাকা পৌঁছালে আপনাকে দিয়ে দিই।"},
    {"q": "What if my visa is refused?", "qBn": "ভিসা না হলে কী হবে?", "a": "The decision is the embassy’s, and its fee is normally not returned. Before you apply we tell you in writing which costs can come back and which cannot.", "aBn": "সিদ্ধান্ত দূতাবাসের, আর তাদের ফি সাধারণত ফেরত হয় না। কোন খরচ ফেরত পাবেন আর কোনটা পাবেন না, আবেদনের আগেই লিখে জানাই।"},
    {"q": "What do you need from me to book?", "qBn": "বুকিং করতে কী কী লাগবে?", "a": "Each passenger’s name as in the passport, date of birth, passport number and expiry date. Many countries ask for a passport that is valid for six more months.", "aBn": "প্রত্যেক যাত্রীর পাসপোর্ট অনুযায়ী নাম, জন্মতারিখ, পাসপোর্ট নম্বর ও মেয়াদ। অনেক দেশ পাসপোর্টে আরও ছয় মাস মেয়াদ চায়।"},
    {"q": "Can I come to your office?", "qBn": "অফিসে এসে কথা বলা যাবে?", "a": "Yes. We are at 50, Naya Paltan, DIT Extension Road, Dhaka. Call before you come, so that someone is free to help you.", "aBn": "হ্যাঁ। ঠিকানা ৫০, নয়াপল্টন, ডিআইটি এক্সটেনশন রোড, ঢাকা। আসার আগে ফোন করলে আপনার জন্য সময় রাখতে পারি।"},
  ] },
  off: [], // countries (two letters) switched off in the panel
  umrah: { licence: "", licenceBn: "", packages: [["economy", "Economy", "ইকোনমি"], ["standard", "Standard", "স্ট্যান্ডার্ড"], ["premium", "Premium", "প্রিমিয়াম"]].map(([id, name, nameBn]) => ({ id, name, nameBn, on: false, inc: ["visa", "ticket", "hotel", "road", "visit", "guide"] })) },
  services: [
    { id: "air", t: "Air tickets", d: "Economy, business and first class on international airlines. We compare routes and fares, and explain the change and refund rules before you pay.", on: true },
    { id: "visa", t: "Visa support", d: "A clear document list, form filling, appointment booking and a check of the whole file before it goes to the embassy. The decision is always the embassy's.", on: true },
    { id: "umrah", t: "Umrah", d: "Guided packages for individuals, families and groups, with visa, flights, hotels and transport handled together.", on: true },
    { id: "work", t: "Company travel", d: "One contact for your team's tickets, visas and hotels, with every trip kept on a single schedule.", on: true },
  ],
  steps: [
    { t: "Tell us the trip", d: "Where, when and how many people. A message or a phone call is enough." },
    { t: "Compare options", d: "We send flights, hotels and a clear price. Change anything you like." },
    { t: "Papers and visa", d: "We list the documents, book the appointment and check your file before it goes in." },
    { t: "Fly", d: "Tickets and itinerary in your hand, and our number to call if plans change." },
  ],
};
// the starting Bangla texts, shown with the Bangla button until the admin panel gives others
export const BN = {
  address: "৫০, নয়াপল্টন, ডিআইটি এক্সটেনশন রোড, ঢাকা-১০০০",
  text: { slogan: "প্রতিটি যাত্রায় বিশ্বস্ত", heroTitle: "যেখানেই যান, শুরু ঢাকা থেকে।", heroLead: "এয়ার টিকিট, ভিসা, উমরাহ আর পারিবারিক ভ্রমণ, নয়াপল্টনের এক টিমের হাতে।",
    flightsTitle: "ফ্লাইট, হোটেল আর ভিসার চাকরি খুঁজুন", flightsLead: "আপনার নিজের মুদ্রায় আনুমানিক দাম। নিশ্চিত করে বুক করি আপনার সঙ্গে কথা বলে।",
    faresTitle: "ঢাকা থেকে ভাড়া", faresLead: "সাম্প্রতিক সার্চে পাওয়া সবচেয়ে কম একমুখী ভাড়া, একজনের। আজকের দাম দেখতে শহর বেছে নিন।",
    bmetTitle: "বিদেশে কাজে যেতে BMET Clearance", bmetLead: "Account খুলে অনলাইনে আবেদন করুন, স্মার্ট কার্ড পর্যন্ত অগ্রগতি দেখুন। কাজটা করে AL-HAQQ OVERSEAS, সরকার অনুমোদিত রিক্রুটিং এজেন্সি, RL 2584।",
    faqTitle: "যা অনেকে জানতে চান",
    placesTitle: "শুরু করার মতো কিছু জায়গা", placesLead: "অন্য কোথাও যেতে চান? জানান, সেটাই সাজিয়ে দেব।",
    servicesTitle: "পুরো যাত্রার জন্য এক অফিস", howTitle: "প্রথম মেসেজ থেকে উড়ে যাওয়া পর্যন্ত",
    ratesTitle: "মুদ্রার রেট দেখুন", ratesLead: "যেকোনো দেশের টাকার রেট, ভ্রমণের আগে বা দেশে টাকা পাঠানোর আগে।",
    contactTitle: "আপনার ভ্রমণের কথা বলুন", contactLead: "মূল তথ্যগুলো পাঠান, আমরা কয়েকটা উপায় জানিয়ে উত্তর দেব। কথা বলতে চাইলে ফোন করুন বা অফিসে আসুন।" },
  places: { DXB: ["দুবাই", "সিটি হোটেল, মরুভূমির সাফারি আর ইয়ট ক্রুজ, এয়ারপোর্টে পৌঁছানো পর্যন্ত সাহায্যসহ।"], MED: ["মদিনা ও মক্কা", "গাইডসহ উমরাহ প্যাকেজ: ভিসা, ফ্লাইট, হোটেল আর দুই শহরের মাঝে যাতায়াত।"],
    MLE: ["মালদ্বীপ", "পানির উপরের ভিলা আর নিজস্ব দ্বীপ, সি-প্লেন বা স্পিডবোটের ব্যবস্থাসহ।"], CDG: ["প্যারিস", "শেনজেন ভিসায় সাহায্য, ফ্লাইট আর দেখার জায়গার কাছে হেঁটে যাওয়ার দূরত্বে ছোট হোটেল।"],
    ZRH: ["সুইস আল্পস", "ট্রেনে পাহাড়ি গ্রাম, আবহাওয়া আর আপনার পরিবারের পছন্দমতো গতিতে সাজানো।"],
    SIN: ["সিঙ্গাপুর", "বাগান, খাবারের বাজার আর পরিবারের পার্ক, সব ট্রেনে অল্প দূরে। প্রথম বিদেশ ভ্রমণের জন্য সহজ।"],
    NAN: ["ফিজি", "নাদি এয়ারপোর্ট থেকে নৌকায় দ্বীপের রিসোর্ট আর শান্ত সমুদ্র। লম্বা ফ্লাইট আর বিরতি আমরা সাজিয়ে দিই।"],
    DOH: ["দোহা, কাতার", "কর্নিশ, সুক ওয়াকিফ আর মরুভূমি, আলাদা ছুটি হিসেবে বা লম্বা ফ্লাইটের মাঝে বিরতিতে।"],
    BWN: ["ব্রুনাই", "সোনালি গম্বুজের মসজিদ, পানির উপরের গ্রাম আর রেইনফরেস্ট, ছোট আর শান্ত এক দেশে।"],
    HND: ["টোকিও, জাপান", "পুরনো মন্দির, ঝলমলে রাস্তা আর এক দিনের পথে মাউন্ট ফুজি। ভিসার কাগজে আমরা সাহায্য করি।"],
    ISB: ["কাশ্মীর", "ইসলামাবাদ পর্যন্ত ফ্লাইট, তারপর সড়কপথে মুজাফফরাবাদ ও নীলম ভ্যালি। মৌসুম আর অনুমতির কথা আগে জেনে নিন।"],
    KBL: ["কাবুল, আফগানিস্তান", "পারিবারিক সফর আর কাজের জন্য। ভিসা, ফ্লাইটের দিন আর নিরাপত্তার সর্বশেষ খবর আগে আমাদের কাছে জেনে নিন।"],
    IST: ["ইস্তাম্বুল, তুরস্ক", "বড় বড় মসজিদ, বাজার আর বসফরাসে ফেরি, ভিসার কাগজ আর হোটেল একসঙ্গে সাজানো।"],
    CXB: ["কক্সবাজার", "ঢাকা থেকে আকাশপথে এক ঘণ্টা। সাগরমুখী হোটেল, মেরিন ড্রাইভ আর ইনানী, দুই দিন বা তার বেশি।"],
    JFK: ["নিউ ইয়র্ক, আমেরিকা", "পরিবারের কাছে যাওয়া, পড়াশোনা বা ছুটি। ভিসার ফর্ম, ইন্টারভিউর তারিখ আর ফ্লাইটে আমরা সাহায্য করি।"],
    PMO: ["পালের্মো, ইতালি", "সিসিলির পুরনো রাজধানী, বাজার, গম্বুজ আর কাছেই সমুদ্র। শেনজেন ভিসায় সাহায্য, ফ্লাইট রোম বা মিলান হয়ে।"],
    AMM: ["ফিলিস্তিন", "আল-আকসা ও জেরুজালেম, জর্ডান হয়ে যেতে হয়। প্রবেশ ও পাসপোর্টের নিয়ম কড়া, তাই পরিকল্পনার আগে কী সম্ভব জেনে নিন।"] },
  services: { air: ["এয়ার টিকিট", "আন্তর্জাতিক এয়ারলাইন্সে ইকোনমি, বিজনেস ও ফার্স্ট ক্লাস। রুট আর ভাড়া মিলিয়ে দেখি, টাকা দেওয়ার আগে বদল ও রিফান্ডের নিয়ম বুঝিয়ে বলি।"],
    visa: ["ভিসা সহায়তা", "কাগজের পরিষ্কার তালিকা, ফর্ম পূরণ, অ্যাপয়েন্টমেন্ট আর দূতাবাসে জমার আগে পুরো ফাইল যাচাই। সিদ্ধান্ত সবসময় দূতাবাসের।"],
    umrah: ["উমরাহ", "একা, পরিবার বা দলের জন্য গাইডসহ প্যাকেজ; ভিসা, ফ্লাইট, হোটেল আর যাতায়াত একসঙ্গে।"],
    work: ["কোম্পানি ট্রাভেল", "আপনার টিমের টিকিট, ভিসা আর হোটেলের জন্য একজন যোগাযোগকারী, সব সফর এক তালিকায়।"] },
  steps: [["ভ্রমণের কথা বলুন", "কোথায়, কবে, কতজন। একটা মেসেজ বা ফোনই যথেষ্ট।"], ["উপায়গুলো মিলিয়ে দেখুন", "ফ্লাইট, হোটেল আর পরিষ্কার দাম পাঠাই। যা খুশি বদলাতে পারেন।"],
    ["কাগজ ও ভিসা", "কাগজের তালিকা দিই, অ্যাপয়েন্টমেন্ট নিই, জমার আগে ফাইল যাচাই করি।"], ["উড়ে যান", "টিকিট আর ভ্রমণসূচি আপনার হাতে, পরিকল্পনা বদলালে ফোন করার নম্বরও।"]],
};
export const ASKS = 15; // questions that can be kept
export const MOST = 24; // destinations that can be kept
const str = (v, n) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]+/g, " ").trim().slice(0, n), url = v => { const s = str(v, 400); return /^https:\/\/[^\s"'<>\\]+$/.test(s) ? s : ""; };
export const photoOk = v => /^unsplash:[\w-]{8,60}$/.test(v) || /^\/media\/[a-f0-9]{16,64}\.(webp|jpg)$/.test(v) || (url(v) === v && !!v && !/\.png(\?|$)/i.test(v));
export const INCS = ["visa", "ticket", "hotel", "road", "visit", "guide", "food"], PACKS = 12;
export const packReady = p => p.price > 0 && p.days > 0 && !!(p.hotelMak || p.hotelMad); // a package shows only with a price, its days and a hotel
const whole = (v, m) => Math.max(0, Math.min(m, Math.round(+v) || 0));
function pack(p, i) {
  const o = { id: /^[a-z0-9]{3,20}$/.test(p.id) ? p.id : "p" + (i + 100), name: str(p.name, 60) || "Umrah", nameBn: str(p.nameBn, 60), price: whole(p.price, 9999999), days: whole(p.days, 90), nightsMak: whole(p.nightsMak, 90), nightsMad: whole(p.nightsMad, 90), share: whole(p.share, 8), inc: INCS.filter(k => Array.isArray(p.inc) && p.inc.includes(k)) };
  for (const [k, n] of [["hotelMak", 80], ["hotelMad", 80]]) o[k] = str(p[k], n); for (const [k, n] of [["distMak", 80], ["distMad", 80], ["air", 80], ["dates", 80], ["note", 300]]) { o[k] = str(p[k], n); o[k + "Bn"] = str(p[k + "Bn"], n); }
  o.on = p.on === true && packReady(o); return o;
}
const zone = z => { try { new Intl.DateTimeFormat("en", { timeZone: z }); return true; } catch { return false; } };
// what is saved, with anything missing or wrong put back to its starting value
export function clean(s) {
  s = s && typeof s === "object" ? s : {}; const D = DEFAULTS, c = s.contact || {}, n = s.notice || {}, t = s.text || {}, or = (v, d, k) => str(v, k) || d;
  const places = (Array.isArray(s.places) ? s.places : D.places).slice(0, MOST).filter(p => p && /^[A-Z]{3}$/.test(p.code) && str(p.city, 40) && Math.abs(+p.lat) <= 90 && Math.abs(+p.lon) <= 180 && zone(p.tz) && photoOk(p.img))
    .map(p => ({ city: str(p.city, 40), code: p.code, lat: +p.lat, lon: +p.lon, tz: p.tz, title: or(p.title, str(p.city, 40), 60), img: p.img, pos: Math.max(0, Math.min(100, Math.round(+p.pos) || 0)), alt: or(p.alt, or(p.title, p.city, 60), 160), text: str(p.text, 260), titleBn: str(p.titleBn, 60) || (BN.places[p.code] && p.title === D.places.find(d => d.code === p.code)?.title ? BN.places[p.code][0] : ""), textBn: str(p.textBn, 260) || (BN.places[p.code] && str(p.text, 260) === D.places.find(d => d.code === p.code)?.text ? BN.places[p.code][1] : ""), on: p.on !== false }));
  return {
    contact: { phone: or(c.phone, D.contact.phone, 40), whatsapp: or(c.whatsapp, D.contact.whatsapp, 40), email: /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(str(c.email, 120)) ? str(c.email, 120) : D.contact.email, address: or(c.address, D.contact.address, 200), map: url(c.map), hours: str(c.hours, 120), facebook: url(c.facebook), hoursBn: str(c.hoursBn, 120), addressBn: str(c.addressBn, 200) || (or(c.address, D.contact.address, 200) === D.contact.address ? BN.address : "") },
    notice: { on: n.on === true && !!str(n.text, 200), text: str(n.text, 200), textBn: str(n.textBn, 200), link: url(n.link) },
    text: Object.fromEntries(Object.entries(D.text).flatMap(([k, d]) => [[k, or(t[k], d, k === "slogan" ? 48 : 320)], ...(k.startsWith("seo") ? [] : [[k + "Bn", str(t[k + "Bn"], k === "slogan" ? 60 : 400) || (or(t[k], d, 320) === d ? BN.text[k] : "")]])])),
    places: places.some(p => p.on) ? places : D.places,
    board: { on: s.board?.on !== false, pins: [...new Set((Array.isArray(s.board?.pins) ? s.board.pins : []).filter(c => typeof c === "string" && Object.hasOwn(ROUTES, c)))].slice(0, SHOWN) },
    bmet: { on: s.bmet?.on !== false, link: url(s.bmet?.link).replace(/^https:\/\/agent\.aho\.bd\/#bmet$/, "") || D.bmet.link },
    faq: { on: s.faq?.on === true, list: (Array.isArray(s.faq?.list) ? s.faq.list : D.faq.list).slice(0, ASKS).map(x => ({ q: str(x?.q, 160), qBn: str(x?.qBn, 160), a: str(x?.a, 600), aBn: str(x?.aBn, 600) })).filter(x => x.q && x.a) },
    off: [...new Set((Array.isArray(s.off) ? s.off : []).filter(c => typeof c === "string" && /^[A-Z]{2}$/.test(c)))].slice(0, 300),
    umrah: { licence: str(s.umrah?.licence, 200), licenceBn: str(s.umrah?.licenceBn, 200), packages: (Array.isArray(s.umrah?.packages) ? s.umrah.packages : D.umrah.packages).filter(p => p && typeof p === "object").slice(0, PACKS).map(pack) },
    services: D.services.map(d => { const x = (Array.isArray(s.services) ? s.services : []).find(y => y?.id === d.id) || d; return { id: d.id, t: or(x.t, d.t, 50), d: or(x.d, d.d, 400), tBn: str(x.tBn, 60) || (or(x.t, d.t, 50) === d.t ? BN.services[d.id][0] : ""), dBn: str(x.dBn, 500) || (or(x.d, d.d, 400) === d.d ? BN.services[d.id][1] : ""), on: x.on !== false }; }),
    steps: D.steps.map((d, i) => { const x = (Array.isArray(s.steps) ? s.steps : [])[i] || d; return { t: or(x.t, d.t, 50), d: or(x.d, d.d, 200), tBn: str(x.tBn, 60) || (or(x.t, d.t, 50) === d.t ? BN.steps[i][0] : ""), dBn: str(x.dBn, 260) || (or(x.d, d.d, 200) === d.d ? BN.steps[i][1] : "") }; }),
  };
}
const digits = p => { const d = String(p).replace(/\D/g, ""); return d.startsWith("0") && !d.startsWith("00") ? "88" + d : d.replace(/^00/, ""); }; // 017… is a Bangladeshi number
export const digitsTel = p => "+" + digits(p), tel = p => "tel:+" + digits(p), wa = (c, t) => `https://wa.me/${digits(c.whatsapp)}?text=${encodeURIComponent(t || "Assalamu Alaikum, I have a travel inquiry.")}`;
export const map = c => c.map || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.address);
export const photo = (img, w) => img.startsWith("unsplash:") ? `https://images.unsplash.com/photo-${img.slice(9)}?fit=crop&w=${w}&q=72&fm=webp` : img;
const R = Math.PI / 180;
export function km(a, b) { const h = Math.sin((b.lat - a.lat) * R / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin((b.lon - a.lon) * R / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h)) / 10) * 10; }
export const SiteCtx = createContext(DEFAULTS); export const useSite = () => useContext(SiteCtx);
/* the site's language: English first (the server-made page is English); the Bangla button switches every text, kept per browser in
   localStorage "ahi_lang". L(en, bn) picks a text; bnOf(o, k) the admin's Bangla copy of a setting, or the English one if there is none. */
export const lang = { now: "en", set: () => {} };
// the site's pages, each with an English and a Bangla address, so that Google can show both
export const ORIGIN = "https://www.alhaqqint.com", KINDS = ["home", "umrah"], where = { kind: "home" };
export const pathOf = (kind, l = lang.now) => (l === "bn" ? "/bn" : "") + (kind === "umrah" ? "/umrah" : "/");
export const metaOf = (s, kind, l) => kind === "umrah" ? (l === "bn" ? ["উমরাহ প্যাকেজ, ঢাকা থেকে | AL-HAQQ INTERNATIONAL", "ঢাকা থেকে উমরাহ প্যাকেজ: ভিসা, এয়ার টিকিট, মক্কা ও মদিনায় হোটেল আর যাতায়াত। ভিসার কাগজের তালিকা দেখুন, দাম জানতে ফোন বা WhatsApp করুন। নয়াপল্টন, ঢাকা।"] : ["Umrah packages from Dhaka, Bangladesh | AL-HAQQ INTERNATIONAL", "Umrah from Dhaka with visa, air ticket, hotels in Makkah and Madinah and transport. See what the visa needs and ask for a price by phone or WhatsApp. Naya Paltan, Dhaka."])
  : l === "bn" ? ["AL-HAQQ INTERNATIONAL | ঢাকা থেকে এয়ার টিকিট, ভিসা, উমরাহ ও ভ্রমণ", "নয়াপল্টন, ঢাকার ট্রাভেল এজেন্সি। আন্তর্জাতিক এয়ার টিকিট, ভিসা সহায়তা, উমরাহ প্যাকেজ, হোটেল আর পারিবারিক ভ্রমণ।"] : [s.text.seoTitle, s.text.seoDesc];
export const L = (en, bn) => lang.now === "bn" ? bn : en, isBn = () => lang.now === "bn";
export const bnOf = (o, k) => (lang.now === "bn" && o?.[k + "Bn"]) || o?.[k];
export const num = (n, o) => Number(n).toLocaleString(lang.now === "bn" ? "bn-BD" : "en-US", o);
/* Day / Night: Day first; the choice is kept per browser in localStorage "ahi_theme" and set on <html> as class "night"
   (index.html sets it before the page paints, so a Night visitor never sees a white flash) */
export const theme = { now: "day", set: () => {} };
export function setTheme(v) { theme.now = v === "night" ? "night" : "day"; try { localStorage.setItem("ahi_theme", theme.now); } catch { /* this visit only */ } if (typeof document !== "undefined") { document.documentElement.classList.toggle("night", theme.now === "night"); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.now === "night" ? "#070d24" : "#14265c"); } theme.set(theme.now); }
export function setLang(v) { lang.now = v === "bn" ? "bn" : "en"; try { localStorage.setItem("ahi_lang", lang.now); } catch { /* this visit only */ } if (typeof document !== "undefined") { document.documentElement.lang = lang.now; const to = pathOf(where.kind); if (location.pathname !== to) history.replaceState(history.state, "", to + location.search + location.hash); document.title = metaOf(window.__SITE__ || DEFAULTS, where.kind, lang.now)[0]; } lang.set(lang.now); }

export const ICON = { bmet: "M3 5h18v14H3zM6.500 10h5M6.500 14h3.500M13.500 12.800l2 2 3.500-4", flights: "M21 15.500 13.500 11V5.500a1.500 1.500 0 0 0-3 0V11L3 15.500v2l7.500-2.300V19L8.500 20.500V22l3.500-1 3.500 1v-1.500L13.500 19v-3.800L21 17.500z", hotels: "M4 21V4h10v17M14 10h6v11M2 21h20M7.500 8h3M7.500 12h3M7.500 16h3M17 14h0M17 17.500h0", visa: "M5 3h14v18H5zM12 7a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM8.500 10.500h7M9 17.500h6" }; // drawings of the flight, hotel and visa parts
