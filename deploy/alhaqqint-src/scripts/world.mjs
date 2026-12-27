// One international airport for every country (src/world.json): the 193 UN members apart from Israel, and Bangladesh as the start, with Palestine,
// Vatican City, Kosovo, Taiwan, Hong Kong and Macau. A country with no airport of its own has the one its visitors fly to (after "*", 1 at the end);
// Ukraine's are closed to passengers while the war lasts (2 at the end; checked December 2026).
import { readFileSync, writeFileSync } from "node:fs";
const at = f => JSON.parse(readFileSync(new URL("../public/" + f, import.meta.url))), { a, c } = at("airports.json"), geo = at("airport-geo.json");
const PICK = `AF KBL,AL TIA,DZ ALG,AD *BCN,AO NBJ,AG ANU,AR EZE,AM EVN,AU SYD,AT VIE,AZ GYD,BS NAS,BH BAH,BB BGI,BY MSQ,BE BRU,BZ BZE,BJ COO,BT PBH,BO VVI,BA SJJ,BW GBE,BR GRU,BN BWN,BG SOF,BF OUA,BI BJM,
CV RAI,KH KTI,CM NSI,CA YYZ,CF BGF,TD NDJ,CL SCL,CN PEK,CO BOG,KM HAH,CG BZV,CD FIH,CR SJO,CI ABJ,HR ZAG,CU HAV,CY LCA,CZ PRG,DK CPH,DJ JIB,DM DOM,DO SDQ,EC UIO,EG CAI,SV SAL,GQ SSG,ER ASM,EE TLL,SZ SHO,ET ADD,
FJ NAN,FI HEL,FR CDG,GA LBV,GM BJL,GE TBS,DE FRA,GH ACC,GR ATH,GD GND,GT GUA,GN CKY,GW OXB,GY GEO,HT CAP,HN XPL,HU BUD,IS KEF,IN DEL,ID CGK,IR IKA,IQ BGW,IE DUB,IT FCO,JM KIN,JP HND,JO AMM,KZ ALA,KE NBO,KI TRW,
KP FNJ,KR ICN,KW KWI,KG BSZ,LA VTE,LV RIX,LB BEY,LS MSU,LR ROB,LY MJI,LI *ZRH,LT VNO,LU LUX,MG TNR,MW LLW,MY KUL,MV MLE,ML BKO,MT MLA,MH MAJ,MR NKC,MU MRU,MX MEX,FM PNI,MD RMO,MC *NCE,MN UBN,ME TGD,MA CMN,
MZ MPM,MM RGN,NA WDH,NR INU,NP KTM,NL AMS,NZ AKL,NI MGA,NE NIM,NG LOS,MK SKP,NO OSL,OM MCT,PK ISB,PW ROR,PS *AMM,PA PTY,PG POM,PY ASU,PE LIM,PH MNL,PL WAW,PT LIS,QA DOH,RO OTP,RU SVO,RW KGL,KN SKB,LC UVF,VC SVD,
WS APW,SM *BLQ,ST TMS,SA JED,SN DSS,RS BEG,SC SEZ,SL FNA,SG SIN,SK BTS,SI LJU,SB HIR,SO MGQ,ZA JNB,SS JUB,ES MAD,LK CMB,SD KRT,SR PBM,SE ARN,CH ZRH,SY DAM,TJ DYU,TZ DAR,TH BKK,TL DIL,TG LFW,TO TBU,TT POS,TN TUN,
TR IST,TM ASB,TV FUN,UG EBB,AE DXB,GB LHR,US JFK,UY MVD,UZ TAS,VU VLI,VA *FCO,VE CCS,VN SGN,YE ADE,ZM LUN,ZW HRE,XK PRN,TW TPE,HK HKG,MO MFM`.split(/,\s*/);
// the cities people know, where the airport list has the village or district the runway is in; the flight search's own list gets the same names
const CITY = { TIA: "Tirana", ANU: "Saint John's", BRU: "Brussels", ZAG: "Zagreb", FRA: "Frankfurt", ATH: "Athens", SHO: "Manzini", XPL: "Tegucigalpa", ISB: "Islamabad", ROR: "Koror", PTY: "Panama City", MFM: "Macau", SKP: "Skopje", OTP: "Bucharest", LLW: "Lilongwe", MRU: "Port Louis", LJU: "Ljubljana", MVD: "Montevideo", CCS: "Caracas", MAJ: "Majuro", PNI: "Pohnpei", CAP: "Cap-Haïtien" };
let fixed = 0; for (const x of a) if (CITY[x[0]] && x[1] !== CITY[x[0]]) { x[4] = [x[4], x[1].toLowerCase()].filter(Boolean).join(" "); x[1] = CITY[x[0]]; fixed++; }
if (fixed) writeFileSync(new URL("../public/airports.json", import.meta.url), JSON.stringify({ c, a }));
const EN = { AD: "Andorra", LI: "Liechtenstein", SM: "San Marino", VA: "Vatican City", PS: "Palestine", UA: "Ukraine", MC: "Monaco", TR: "Türkiye", CZ: "Czechia" }, BN = { PS: "ফিলিস্তিন", SC: "সেশেলস", CD: "কঙ্গো গণতান্ত্রিক প্রজাতন্ত্র", CG: "কঙ্গো প্রজাতন্ত্র", BH: "বাহরাইন", BS: "বাহামা", CZ: "চেক প্রজাতন্ত্র", ZW: "জিম্বাবুয়ে", CI: "আইভরি কোস্ট", MK: "উত্তর মেসিডোনিয়া", DO: "ডোমিনিকান প্রজাতন্ত্র", GR: "গ্রিস", HK: "হংকং", MO: "ম্যাকাও", MM: "মিয়ানমার" };
const names = new Intl.DisplayNames(["bn"], { type: "region" }), miss = [];
const out = PICK.map(x => { const [cc, v] = x.trim().split(" "), code = v.replace("*", ""), p = a.find(y => y[0] === code), g = geo[code]; if (!p || !g || (v === code && p[3] !== cc)) { miss.push(x); return; }
  return [cc, EN[cc] || c[cc], BN[cc] || names.of(cc), code, p[1], (n => /Airport/.test(n) ? n : n + " Airport")(p[2].split(" / ")[0]), +g[0].toFixed(2), +g[1].toFixed(2), g[2], ...(v === code ? [] : [1])]; }).filter(Boolean).concat([["UA", "Ukraine", "ইউক্রেন", "KBP", "Kyiv", "Boryspil International Airport", 50.35, 30.89, "Europe/Kyiv", 2]]).sort((x, y) => x[1].localeCompare(y[1]));
if (miss.length) console.log("not in the list:", miss.join(", "));
writeFileSync(new URL("../src/world.json", import.meta.url), JSON.stringify(out)); console.log(out.length, "countries");
