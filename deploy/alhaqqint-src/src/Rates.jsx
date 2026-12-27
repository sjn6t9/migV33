import { useEffect, useId, useRef, useState } from "react"; import { useSite } from "./site.js"; import { CUR, TOP, cur, exact } from "./money.js";
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function find(t, rates) {
  const all = CUR.filter(c => !rates || rates[c.code]), q = plain(t.trim()); if (!q) return [...TOP.map(cur), ...all.filter(c => !TOP.includes(c.code))];
  return all.map(c => [c.code.toLowerCase() === q ? 0 : c.key.startsWith(q) || c.key.includes("|" + q) ? 1 : c.code.toLowerCase().startsWith(q) ? 2 : c.key.includes(" " + q) ? 3 : q.length > 2 && c.key.includes(q) ? 4 : 9, (TOP.indexOf(c.code) + 1 || 99) - (c.code === "USD" ? 5 : 0), c]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
function Pick({ label, value, set, rates }) {
  const id = useId(), [t, setT] = useState(null), [i, setI] = useState(0), ul = useRef(null), list = t === null ? [] : find(t, rates), v = cur(value);
  useEffect(() => { if (t !== null) { const u = ul.current, l = u?.children[i]; if (l) { if (l.offsetTop < u.scrollTop) u.scrollTop = l.offsetTop; else if (l.offsetTop + l.offsetHeight > u.scrollTop + u.clientHeight) u.scrollTop = l.offsetTop + l.offsetHeight - u.clientHeight; } } }, [i, t]);
  const pick = c => { if (c) set(c.code); setT(null); }, open = e => { setT(""); setI(0); e.target.select(); };
  const key = e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (t === null) return setT(""); setI(x => Math.max(0, Math.min(list.length - 1, x + (e.key === "ArrowDown" ? 1 : -1)))); } else if (e.key === "Enter" && t !== null) { e.preventDefault(); pick(list[i]); } else if (e.key === "Escape" && t !== null) { e.preventDefault(); setT(null); } };
  return <div className="field"><label htmlFor={id}>{label}</label>
    <input id={id} role="combobox" aria-expanded={t !== null} aria-controls={id + "l"} aria-autocomplete="list" aria-activedescendant={t !== null && list[i] ? id + list[i].code : undefined} autoComplete="off" spellCheck="false" placeholder={v.name} value={t !== null ? t : `${v.code}, ${v.name}`} onFocus={open} onClick={e => t === null && open(e)} onChange={e => { setT(e.target.value); setI(0); }} onKeyDown={key} onBlur={() => setT(null)} />
    <span className="sub">{t !== null ? "Type a country or currency" : v.where}</span>
    {t !== null && <ul className="drop" id={id + "l"} role="listbox" aria-label={label} ref={ul}>{list.length ? list.map((c, k) => <li key={c.code} id={id + c.code} role="option" aria-selected={k === i} onPointerDown={e => e.preventDefault()} onClick={e => { pick(c); e.currentTarget.closest(".field").querySelector("input").blur(); }}><span><b>{c.name}</b><small>{c.where.length > 60 ? c.where.slice(0, c.where.lastIndexOf(",", 60)) + " and more" : c.where}</small></span><i>{c.code}</i></li>) : <li className="none">No currency matches “{t}”. Try the country name.</li>}</ul>}
  </div>;
}
export default function Rates({ data, home }) {
  const { text } = useSite(), [amt, setAmt] = useState("1"), [a, setA] = useState("USD"), [b, setB] = useState("BDT"), touched = useRef(false), r = data?.rates;
  useEffect(() => { if (!touched.current) { setB(home); setA(home === "USD" ? "BDT" : "USD"); } }, [home]);
  const put = f => x => { touched.current = true; f(x); }, n = parseFloat(amt.replace(/,/g, "")) || 0, one = r ? r[b] / r[a] : NaN, day = data?.at ? new Date(data.at * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const side = TOP.filter(c => c !== b).slice(0, 10);
  return <section id="rates" className="rates"><div className="wrap">
    <div className="two"><h2>{text.ratesTitle}</h2><p>{text.ratesLead}</p></div>
    <div className="rt"><div className="conv">
      <div className="field"><label htmlFor="amt">Amount</label><input id="amt" inputMode="decimal" autoComplete="off" value={amt} maxLength="14" onChange={e => setAmt(e.target.value.replace(/[^\d.,]/g, ""))} onFocus={e => e.target.select()} /></div>
      <Pick label="From" value={a} set={put(setA)} rates={r} />
      <div className="to"><button type="button" className="turn link" onClick={() => { touched.current = true; setA(b); setB(a); }}>Swap</button>
      <Pick label="To" value={b} set={put(setB)} rates={r} /></div>
      <div className="ans" aria-live="polite">{r ? <><p>{exact(n, a)} is</p><strong>{exact(n * one, b)}</strong><p>{exact(1, a)} = {exact(one, b)}</p></> : <p>{data === null ? "Rates could not be loaded. Refresh the page to try again." : "Loading today’s rates…"}</p>}</div>
    </div>
    <div className="tab"><h3>One unit in {cur(b).name}</h3><ul>{side.map(c => <li key={c}><button type="button" aria-pressed={c === a} onClick={() => put(setA)(c)}><span><b>{c}</b>{cur(c).name}</span><em>{r ? exact(r[b] / r[c], b) : "–"}</em></button></li>)}</ul></div></div>
    <p className="tip">{day && `Rates of ${day}. `}These are mid-market guide rates; a bank or money changer gives its own rate. <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a></p>
  </div></section>;
}
