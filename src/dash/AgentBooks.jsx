/* Agent panel › My Accounts: the agent's own bookkeeping, private to them.
   - Cash book: their own money in / money out, plus the payments they take from or give to their people
   - My agents / My clients: an account for each person, with charges, payments and a running balance (who owes whom) */
import React from "react";
import { LuPlus, LuPencil, LuTrash2, LuArrowLeft, LuWallet, LuUsers, LuUserRound, LuSearch, LuEye, LuPhone, LuFileSpreadsheet } from "react-icons/lu";
import { xlsx } from "../receipt.js";
import { store } from "../store.js";
import { act, confirmBox, toast } from "../actions.js";
import { Statement } from "./Statement.jsx";
import { Field } from "./shared.jsx";
import { Empty, useDayView } from "../ui.jsx";

const today = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
const amt = n => Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const METHODS = ["Cash", "bKash", "Nagad", "Rocket", "Bank", "Cheque", "Other"];
// what each kind of entry means for a person's account (debit: they owe me more · credit: they owe me less)
const P_TYPES = {
  agent: [["charge", "Charge / bill to the agent (they owe me)"], ["received", "Payment received from the agent"], ["paid", "Payment given to the agent"], ["bill", "Bill from the agent (I owe them)"]],
  client: [["charge", "Service charge (the client owes me)"], ["received", "Payment received from the client"], ["paid", "Paid / refunded to the client"], ["bill", "Cost to pay for the client (I owe them)"]]
};
const T_LABEL = { charge: "Charge", received: "Payment received", paid: "Payment given", bill: "Bill (I owe)", in: "Money in", out: "Money out" };
const book = () => store.S.agBook || { people: [], entries: [] };
export const personBalance = (id, E = book().entries) => E.filter(e => e.personId === id).reduce((s, e) => s + (e.type === "charge" || e.type === "paid" ? e.amount : -e.amount), 0);
/* how much of each passport's charge is paid: a person's payments (and bills) cover their charges oldest first */
export function ppPaidMap(B = book()) {
  const out = {}, by = {};
  for (const e of B.entries) if (e.personId) (by[e.personId] ||= []).push(e);
  for (const L of Object.values(by)) {
    let credit = L.filter(e => e.type === "received" || e.type === "bill").reduce((s, e) => s + e.amount, 0);
    for (const e of L.filter(e => e.type === "charge" || e.type === "paid").sort((a, b) => (a.date || "").localeCompare(b.date || "") || String(a.at).localeCompare(String(b.at)))) {
      const cover = Math.min(e.amount, Math.max(0, credit)); credit -= cover;
      if (e.ppId) out[e.ppId] = { amount: e.amount, paid: cover, due: e.amount - cover };
    }
  }
  return out;
}
const owesText = b => (b > 0 ? "Owes you" : b < 0 ? "You owe them" : "Settled");

function EntryForm({ person }) {
  const types = person ? P_TYPES[person.kind] : [["in", "Money in"], ["out", "Money out"]];
  const [f, setF] = React.useState({ type: types[0][0], amount: "", date: today(), method: "Cash", desc: "", ref: "" });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const save = async e => {
    e.preventDefault(); if (!(Number(f.amount) > 0)) return toast("Enter the amount.");
    const viaWho = !person && who; // money in from a person = their payment (their due goes down); money out to a person = paid to them
    const r = await act("agbook.entry", { ...f, ...(viaWho ? { type: f.type === "in" ? "received" : "paid" } : {}), personId: person?.id || who || "" }); if (r) setF({ ...f, amount: "", desc: "", ref: "" });
  };
  const cashSide = f.type === "received" || f.type === "paid" || !person;
  const [who, setWho] = React.useState(""); // cash book: the agent or client the money came from / went to
  const people = person ? [] : book().people.slice().sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name));
  return <form className="card fgrid agb-form" onSubmit={save}>
    <h3 className="full">{person ? `New entry for ${person.name}` : "New entry in my cash book"}</h3>
    <Field label="Type"><select value={f.type} onChange={set("type")}>{types.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
    {!person && people.length > 0 && <Field label={f.type === "in" ? "From (optional)" : "To (optional)"} hint={who ? (f.type === "in" ? "Counts as their payment: their due goes down" : "Counts as paid to them") : "One of your agents or clients"}>
      <select value={who} onChange={e => setWho(e.target.value)}><option value="">{f.type === "in" ? "Not from an agent / client" : "Not to an agent / client"}</option>
        <optgroup label="My agents">{people.filter(x => x.kind === "agent").map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>
        <optgroup label="My clients">{people.filter(x => x.kind === "client").map(x => <option key={x.id} value={x.id}>{`${x.name}${x.passport ? ` · ${x.passport}` : ""}`}</option>)}</optgroup></select></Field>}
    <Field label="Amount (BDT)"><input type="number" min="1" step="any" inputMode="decimal" value={f.amount} onChange={set("amount")} required placeholder="0" /></Field>
    <Field label="Date"><input type="date" value={f.date} max={today()} onChange={set("date")} required /></Field>
    {cashSide && <Field label="Paid by"><select value={f.method} onChange={set("method")}>{METHODS.map(m => <option key={m}>{m}</option>)}</select></Field>}
    <Field label="Details" full><input type="text" value={f.desc} onChange={set("desc")} maxLength={300} placeholder={person ? "e.g. Saudi visa processing · passport A1234567" : "e.g. Office rent for December"} /></Field>
    {cashSide && <Field label="Reference (optional)"><input type="text" value={f.ref} onChange={set("ref")} maxLength={60} placeholder="Transaction ID / cheque no." /></Field>}
    <div className="full"><button className="btn pri" type="submit"><LuPlus /> Save entry</button></div>
  </form>;
}

function PersonForm({ kind, p, onDone }) {
  const [f, setF] = React.useState({ name: p?.name || "", phone: p?.phone || "", address: p?.address || "", passport: p?.passport || "", note: p?.note || "" });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const save = async e => { e.preventDefault(); const r = await act("agbook.person", { ...f, kind, op: p ? "edit" : "add", id: p?.id }); if (r) onDone(r.id || p?.id); };
  return <form className="card fgrid agb-form" onSubmit={save}>
    <h3 className="full">{p ? `Edit ${p.name}` : kind === "client" ? "New client account" : "New agent account"}</h3>
    <Field label={kind === "client" ? "Client name" : "Agent name"}><input type="text" value={f.name} onChange={set("name")} required maxLength={120} autoFocus /></Field>
    <Field label="Mobile"><input type="tel" value={f.phone} onChange={set("phone")} maxLength={30} placeholder="01XXXXXXXXX" /></Field>
    {kind === "client" && <Field label="Passport no."><input type="text" value={f.passport} onChange={set("passport")} maxLength={20} /></Field>}
    <Field label="Address"><input type="text" value={f.address} onChange={set("address")} maxLength={200} /></Field>
    <Field label="Note" full><input type="text" value={f.note} onChange={set("note")} maxLength={300} placeholder={kind === "client" ? "e.g. Saudi visa, cleaner" : "e.g. Comilla area agent"} /></Field>
    <div className="full row"><button className="btn pri" type="submit">{p ? "Save" : "Make account"}</button><button className="btn" type="button" onClick={() => onDone(null)}>Cancel</button></div>
  </form>;
}

const delEntry = r => <button className="btn sm ghost" title="Delete this entry" onClick={() => confirmBox(`Delete this entry of ${amt(r.e.amount)} BDT?`, () => act("agbook.entry", { op: "delete", id: r.e.id }), "Delete")}><LuTrash2 /></button>;

function CashBook() {
  const B = book(), P = Object.fromEntries(B.people.map(p => [p.id, p]));
  const rows = B.entries.filter(e => !e.personId || e.type === "received" || e.type === "paid").map(e => {
    const p = P[e.personId], inn = e.type === "in" || e.type === "received";
    const who = p ? `${e.type === "received" ? "From" : "To"} ${p.kind === "client" ? "client" : "agent"} ${p.name}` : "";
    return { id: e.id, e, date: e.date, at: e.at, ref: e.ref, rate: e.method || "", debit: inn ? e.amount : 0, credit: inn ? 0 : e.amount,
      details: [who || T_LABEL[e.type], e.desc].filter(Boolean).join(" · ") };
  });
  return <>
    <EntryForm />
    <Statement title="My cash book" sub={store.S.users?.find(x => x.id === store.S.session)?.agent?.business || ""} kind="CASH BOOK" rows={rows} cash rateHead="PAID BY"
      heads={["Money in", "Money out"]} balText={b => (b < 0 ? "Short (more out than in)" : "Cash in hand")} actions={r => (r.e && !r.e.personId ? delEntry(r) : null)} empty="No entries yet. Add your first money in or money out above." />
    <p className="muted small mt8">Payments you receive from or give to your agents and clients come into the cash book by themselves. Delete those from the person's account.</p>
  </>;
}

function PersonPage({ p, back }) {
  const [edit, setEdit] = React.useState(false);
  const E = book().entries.filter(e => e.personId === p.id);
  const rows = E.map(e => ({ id: e.id, e, date: e.date, at: e.at, ref: e.ref, rate: e.method && (e.type === "received" || e.type === "paid") ? e.method : "",
    details: [T_LABEL[e.type], e.desc].filter(Boolean).join(" · "), debit: e.type === "charge" || e.type === "paid" ? e.amount : 0, credit: e.type === "received" || e.type === "bill" ? e.amount : 0 }));
  const b = personBalance(p.id);
  return <>
    <div className="row between wrap mb12">
      <button className="btn sm" onClick={back}><LuArrowLeft /> All {p.kind === "client" ? "clients" : "agents"}</button>
      <div className="row"><button className="btn sm" onClick={() => setEdit(!edit)}><LuPencil /> Edit</button>
        <button className="btn sm danger" onClick={() => confirmBox(`Delete ${p.name}'s account and all ${E.length} entries? This cannot be undone.`, async () => { if (await act("agbook.person", { op: "delete", id: p.id })) back(); }, "Delete")}><LuTrash2 /> Delete</button></div>
    </div>
    {edit ? <PersonForm kind={p.kind} p={p} onDone={() => setEdit(false)} /> : <div className="card agb-head">
      <div><h2 data-notr>{p.name}</h2><div className="muted small" data-notr>{[p.kind === "client" ? "Client" : "Agent", p.phone, p.passport && `Passport ${p.passport}`, p.address].filter(Boolean).join(" · ")}</div>
        {p.note && <div className="small mt4" data-notr>{p.note}</div>}</div>
      <div className={`agb-bal ${b > 0 ? "due" : b < 0 ? "owe" : ""}`}><span>{owesText(b)}</span><b className="num">{amt(Math.abs(b))}</b></div>
    </div>}
    <EntryForm person={p} />
    <Statement title={p.name} sub={[p.kind === "client" ? "Client" : "Agent", p.phone].filter(Boolean).join(" · ")} kind="ACCOUNT STATEMENT" rows={rows} rateHead="PAID BY"
      heads={[p.kind === "client" ? "Charged" : "Charged / given", "Received / billed"]} balText={owesText} actions={delEntry} empty="No entries yet." />
  </>;
}

function People({ kind, open }) {
  const [q, setQ] = React.useState(""), [adding, setAdding] = React.useState(false);
  const B = book(), list = B.people.filter(p => p.kind === kind), ql = q.trim().toLowerCase();
  const shown = list.filter(p => !ql || [p.name, p.phone, p.passport, p.address].some(v => String(v || "").toLowerCase().includes(ql)))
    .map(p => ({ p, b: personBalance(p.id, B.entries), n: B.entries.filter(e => e.personId === p.id).length })).sort((a, b) => b.b - a.b || a.p.name.localeCompare(b.p.name));
  const owe = list.reduce((s, p) => { const b = personBalance(p.id, B.entries); return b > 0 ? s + b : s; }, 0), iOwe = list.reduce((s, p) => { const b = personBalance(p.id, B.entries); return b < 0 ? s - b : s; }, 0);
  const word = kind === "client" ? "client" : "agent";
  return <>
    <div className="agb-tiles">
      <div><span>{kind === "client" ? "Clients" : "Agents"}</span><b className="num">{list.length}</b></div>
      <div className="due"><span>{kind === "client" ? "Clients owe you" : "Agents owe you"}</span><b className="num">{amt(owe)}</b></div>
      <div className="owe"><span>You owe them</span><b className="num">{amt(iOwe)}</b></div>
    </div>
    <div className="row between wrap mt12">
      <div className="search-in"><LuSearch /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={`Search ${word}: name, mobile${kind === "client" ? ", passport" : ""}`} /></div>
      <button className="btn pri" onClick={() => setAdding(!adding)}><LuPlus /> {`New ${word}`}</button>
    </div>
    {adding && <div className="mt12"><PersonForm kind={kind} onDone={id => { setAdding(false); if (id) open(id); }} /></div>}
    {shown.length ? <div className="tbl mt12"><table className="agb-tbl"><thead><tr><th>Name</th><th>Mobile</th>{kind === "client" && <th>Passport</th>}<th>Entries</th><th className="r">Balance</th><th></th></tr></thead><tbody>
      {shown.map(({ p, b, n }) => <tr key={p.id} className="click" onClick={() => open(p.id)}>
        <td><b data-notr>{p.name}</b>{p.note && <div className="muted small" data-notr>{p.note}</div>}</td>
        <td className="num">{p.phone ? <a href={`tel:${p.phone}`} onClick={e => e.stopPropagation()}><LuPhone /> {p.phone}</a> : "—"}</td>
        {kind === "client" && <td className="num" data-notr>{p.passport || "—"}</td>}
        <td className="num">{n}</td>
        <td className={`r num agb-b ${b > 0 ? "due" : b < 0 ? "owe" : ""}`}><b>{amt(Math.abs(b))}</b><div className="small">{owesText(b)}</div></td>
        <td><button className="btn sm" onClick={e => { e.stopPropagation(); open(p.id); }}><LuEye /> Open</button></td></tr>)}
    </tbody></table></div> : <Empty>{q ? `No ${word} matches your search.` : `No ${word} accounts yet. Press "New ${word}" to make one.`}</Empty>}
  </>;
}

export function AgentBooks() {
  const [view, setView] = React.useState("cash"), [pid, setPid] = React.useState(null);
  const B = book(), p = pid && B.people.find(x => x.id === pid);
  const cashBal = B.entries.reduce((s, e) => s + (e.type === "in" || e.type === "received" ? e.amount : e.type === "out" || e.type === "paid" ? -e.amount : 0), 0);
  const n = k => B.people.filter(x => x.kind === k).length;
  return <>
    <div className="row between wrap"><div><h1>My Accounts</h1><p className="muted">Your own accounts: your cash book, and the accounts of your agents and clients. Only you can see these.</p></div>
      <div className="agb-cash"><span>Cash in hand</span><b className="num">{amt(cashBal)}</b></div></div>
    <div className="mr-seg mt12" role="tablist">{[["cash", "Cash book", LuWallet, B.entries.filter(e => !e.personId).length], ["agent", "My agents", LuUsers, n("agent")], ["client", "My clients", LuUserRound, n("client")]].map(([k, l, I, c]) =>
      <button key={k} type="button" role="tab" aria-selected={view === k && !p} className={view === k ? "on" : ""} onClick={() => { setView(k); setPid(null); }}><I /> {l}<span>{c}</span></button>)}</div>
    <div className="mt14">{p ? <PersonPage key={p.id} p={p} back={() => setPid(null)} /> : view === "cash" ? <CashBook /> : <People key={view} kind={view} open={setPid} />}</div>
  </>;
}

/* ---------- Agent panel › Passport Entry: the agent's own list of passports (with or after BMET clearance) ----------
   Each passport is written under the agent who brought the worker; "Self" writes the worker's own name.
   A new agent name is saved in My Accounts › My agents. The list can be downloaded (Excel). */
const CL_WORD = { pending: "Applied", received: "Received", returned: "Back to you", sent_bmet: "Sent to BMET", final: "Final approval", approved: "Approved", rejected: "Rejected" };
export function AgentPassports() {
  const S = store.S, B = book(), L = B.passports || [], me = S.session;
  const myCl = (S.clearances || []).filter(c => c.agentId === me);
  const wOf = c => (S.workers || []).find(w => w.id === c.workerId) || {};
  const clFor = pp => { const c = myCl.filter(c => String(wOf(c).passport || "").replace(/\s+/g, "").toUpperCase() === pp).sort((a, b) => String(b.created).localeCompare(String(a.created)))[0]; return c; };
  const empty = { id: "", name: "", passport: "", country: "Saudi Arabia", mobile: "", agent: "", note: "", clId: "", rate: "" };
  const paidMap = ppPaidMap(B);
  const [f, setF] = React.useState(empty), [q, setQ] = React.useState(""), [show, setShow] = React.useState(!L.length);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const inList = new Set(L.map(p => p.passport));
  const pickable = myCl.filter(c => c.status !== "rejected" && !inList.has(String(wOf(c).passport || "").replace(/\s+/g, "").toUpperCase()))
    .sort((a, b) => (b.status === "approved") - (a.status === "approved") || String(b.created).localeCompare(String(a.created)));
  const pickCl = id => { const c = myCl.find(x => x.id === id); if (!c) return; const w = wOf(c); setF({ ...f, clId: c.id, name: w.name || "", passport: String(w.passport || "").toUpperCase(), country: c.country || f.country, mobile: w.phone || "" }); };
  const save = async e => {
    e.preventDefault();
    const r = await act("agbook.passport", { ...f, op: f.id ? "edit" : "add" }); if (r) { setF({ ...empty, agent: f.agent, country: f.country }); if (f.id) setShow(false); }
  };
  const ql = q.trim().toLowerCase();
  const list0 = L.filter(p => !ql || [p.name, p.passport, p.agent, p.mobile, p.country].some(v => String(v || "").toLowerCase().includes(ql)));
  const dv = useDayView(list0, p => p.at, { min: 30, off: !!ql, label: "passports" }), list = dv.list;
  const download = () => xlsx("Passports", [["SL", "Full name", "Passport No.", "Country", "Agent", "Mobile", "Rate (BDT)", "Paid", "Due", "BMET clearance", "Note", "Added"].map(v => ({ v, s: 1 })),
    ...list0.map((p, i) => { const c = clFor(p.passport); const m = paidMap[p.id]; return [i + 1, p.name, p.passport, p.country, p.self ? `${p.agent} (Self)` : p.agent, p.mobile, p.rate > 0 ? p.rate : "", m ? m.paid : "", m ? m.due : "", c ? CL_WORD[c.status] || c.status : "", p.note, String(p.at || "").slice(0, 10)]; })],
    [6, 28, 16, 16, 24, 16, 12, 12, 12, 18, 26, 12], `passport-entry-${today()}.xlsx`);
  const agents = B.people.filter(p => p.kind === "agent").map(p => p.name).sort((a, b) => a.localeCompare(b));
  return <>
    <div className="row between wrap"><div><h1>Passport Entry</h1><p className="muted">Keep a list of your workers' passports, when you apply for BMET clearance or after it. Write "Self" when the worker came on their own; an agent's name is saved in My Accounts › My agents.</p></div>
      <div className="row"><button className="btn" disabled={!list0.length} onClick={download}><LuFileSpreadsheet /> Download list (Excel)</button>
        <button className="btn pri" onClick={() => { setF(empty); setShow(!show || !!f.id); }}><LuPlus /> New entry</button></div></div>
    {show && <form className="card fgrid agb-form mt12" onSubmit={save}>
      <h3 className="full">{f.id ? `Edit ${f.passport}` : "New passport entry"}</h3>
      {!f.id && pickable.length > 0 && <Field label="From my BMET clearance files" full hint="Pick a file to fill in the worker, or type below"><select value={f.clId} onChange={e => pickCl(e.target.value)}>
        <option value="">Choose a clearance file (optional)</option>{pickable.map(c => { const w = wOf(c); return <option key={c.id} value={c.id}>{`${w.name || "—"} · ${String(w.passport || "").toUpperCase()} · ${c.country} · ${CL_WORD[c.status] || c.status}`}</option>; })}</select></Field>}
      <Field label="Worker's full name"><input type="text" value={f.name} onChange={set("name")} required maxLength={120} /></Field>
      <Field label="Passport no."><input type="text" value={f.passport} onChange={e => setF({ ...f, passport: e.target.value.toUpperCase() })} required maxLength={20} style={{ textTransform: "uppercase" }} /></Field>
      <Field label="Country"><input type="text" value={f.country} onChange={set("country")} maxLength={60} list="agpp-countries" /><datalist id="agpp-countries">{["Saudi Arabia", "Malaysia", "Fiji", "Qatar", "Oman", "Kuwait", "UAE", "Bahrain", "Jordan", "Singapore"].map(c => <option key={c} value={c} />)}</datalist></Field>
      <Field label="Agent" hint={/^\s*self\s*$/i.test(f.agent) || !f.agent.trim() ? "Self: written in the worker's own name" : agents.some(a => a.toLowerCase() === f.agent.trim().toLowerCase()) ? "One of My agents" : "A new name is saved in My agents"}>
        <input type="text" value={f.agent} onChange={set("agent")} maxLength={120} list="agpp-agents" placeholder="Self (or an agent's name)" />
        <datalist id="agpp-agents"><option value="Self" />{agents.map(a => <option key={a} value={a} />)}</datalist></Field>
      <Field label="Rate / price (BDT)" hint={Number(f.rate) > 0 ? `Added to ${!f.agent.trim() || /^\s*self\s*$/i.test(f.agent) ? "the worker's client account" : `${f.agent.trim()}'s account`} in My Accounts` : "Optional. With a rate, it is added to My Accounts"}>
        <input type="number" min="0" step="any" inputMode="decimal" value={f.rate} onChange={set("rate")} placeholder="0" /></Field>
      <Field label="Mobile (optional)"><input type="tel" value={f.mobile} onChange={set("mobile")} maxLength={30} /></Field>
      <Field label="Note (optional)"><input type="text" value={f.note} onChange={set("note")} maxLength={300} /></Field>
      <div className="full row"><button className="btn pri" type="submit"><LuPlus /> {f.id ? "Save" : "Save entry"}</button>{(f.id || L.length > 0) && <button type="button" className="btn" onClick={() => { setF(empty); setShow(false); }}>Close</button>}</div>
    </form>}
    <div className="row between wrap mt12">
      <div className="search-in"><LuSearch /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, passport, agent, mobile" /></div>
      <span className="muted small">{`${L.length} passports · ${L.filter(p => p.self).length} Self`}</span>
    </div>
    <div className="mt8">{dv.bar}</div>
    {list.length ? <div className="tbl mt8"><table className="agb-tbl agpp-tbl"><thead><tr><th>SL</th><th>Full name</th><th>Passport No.</th><th>Country</th><th>Agent</th><th className="r">Rate</th><th>BMET clearance</th><th>Added</th><th></th></tr></thead><tbody>
      {list.map((p, i) => { const c = clFor(p.passport); return <tr key={p.id}>
        <td className="num">{i + 1}</td>
        <td><b data-notr>{p.name}</b>{p.mobile && <div className="muted small num">{p.mobile}</div>}{p.note && <div className="muted small" data-notr>{p.note}</div>}</td>
        <td className="num" data-notr>{p.passport}</td><td data-notr>{p.country || "—"}</td>
        <td><span data-notr>{p.agent}</span>{p.self && <> <span className="ec-badge s-approved" title="No agent: written in the worker's own name">Self</span></>}</td>
        <td className="r num">{p.rate > 0 ? <>{amt(p.rate)}{(() => { const m = paidMap[p.id]; return m ? <div className={`small ${m.due > 0.004 ? "bad" : "pe-paid"}`}>{m.due <= 0.004 ? "Paid" : m.paid > 0 ? `Due ${amt(m.due)}` : "Due"}</div> : null; })()}</> : <span className="muted">—</span>}</td>
        <td>{c ? <span className={`ec-badge s-${c.status}`}>{CL_WORD[c.status] || c.status}</span> : <span className="muted small">—</span>}</td>
        <td className="num small">{String(p.at || "").slice(0, 10).split("-").reverse().join("-")}</td>
        <td className="nowrap"><button className="btn sm ghost" title="Edit" onClick={() => { setF({ id: p.id, name: p.name, passport: p.passport, country: p.country || "", mobile: p.mobile || "", agent: p.self ? "" : p.agent, note: p.note || "", clId: p.clId || "", rate: p.rate > 0 ? String(p.rate) : "" }); setShow(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}><LuPencil /></button>
          <button className="btn sm ghost" title="Remove" onClick={() => confirmBox(`Remove passport ${p.passport} (${p.name}) from your list?`, () => act("agbook.passport", { op: "delete", id: p.id }), "Remove")}><LuTrash2 /></button></td>
      </tr>; })}
    </tbody></table></div> : <Empty>{q ? "No passport matches your search." : dv.on ? "No passports on this day." : "No passports yet. Press \"New entry\", or add them when you apply for BMET clearance."}</Empty>}
  </>;
}
