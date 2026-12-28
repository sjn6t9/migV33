import { useEffect, useState } from "react"; import { L, bnOf, isBn, useSite } from "./site.js"; import { ROUTES, boardOf } from "./routes.js"; import { fare } from "./money.js";
const date = s => new Date(s + "T12:00:00").toLocaleDateString(L("en-GB", "bn-BD"), { day: "numeric", month: "long" }), dayOf = t => new Date(t + 6 * 36e5).toISOString().slice(0, 10);
/* Fares from Dhaka on the home page: the lowest fare customers' own searches found in the last days (flights.mjs `popular`), so it uses none of the monthly searches */
export default function Board({ open, rates, money }) {
  const { board, text } = useSite(), [got, setGot] = useState(null);
  useEffect(() => { fetch("/api/popular").then(r => r.json()).then(j => { if (j.ok) setGot(j); }).catch(() => {}); }, []);
  return <section className="board" id="fares"><div className="wrap"><div className="two"><h2>{bnOf(text, "faresTitle")}</h2><p>{bnOf(text, "faresLead")}</p></div>
    <ul>{boardOf(board.pins, got?.most).map(c => { const f = got?.fares[c], taka = f && fare(f.price, "BDT", { BDT: f.bdt }), other = f && money !== "BDT" && fare(f.price, money, rates?.rates); return <li key={c}><button type="button" onClick={() => open("flights", { code: c, out: f?.out })}>
      <b>{ROUTES[c][isBn() ? 1 : 0]}<small>DAC – {c}</small></b>
      {taka ? <span><strong>{L(`from ${taka}`, `${taka} থেকে`)}</strong>{other && <em>{L(`about ${other}`, `প্রায় ${other}`)}</em>}<small>{L(`For ${date(f.out)}, seen ${date(dayOf(f.at))}`, `${date(f.out)} যাত্রার, ${date(dayOf(f.at))} দেখা`)}</small></span> : <span className="see">{L("See fares", "ভাড়া দেখুন")}</span>}
    </button></li>; })}</ul></div></section>;
}
/* questions and answers, written in the panel; hidden until they are switched on there */
export function Faq() {
  const { faq, text } = useSite(); if (!faq.on || !faq.list.length) return null;
  return <section className="um-q" id="faq"><div className="wrap"><h2>{bnOf(text, "faqTitle")}</h2><div>{faq.list.map((x, i) => <details key={i}><summary>{bnOf(x, "q")}<span className="plus" aria-hidden="true" /></summary><p>{bnOf(x, "a")}</p></details>)}</div></div></section>;
}
