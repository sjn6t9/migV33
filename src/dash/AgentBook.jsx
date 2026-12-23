// Agent list: agents written by name (not registered on the site). A new name typed as the agent anywhere
// (passport entry, Fiji entry, clearance, money receipt) is saved here by the server; details can be added later.
import React from "react";
import { LuPencil, LuTrash2, LuSearch, LuPlus, LuWallet, LuCheck, LuX, LuArrowLeft, LuReceipt, LuBookUser, LuEye } from "react-icons/lu";
import { store, commit, bdtFmt, fdate, balanceOf, LABEL } from "../store.js";
import { Statement } from "./Statement.jsx";
import { agentRows, tidyDesc, agentWay } from "../statement.js";
import { act, openModal, closeModal, confirmBox, toast } from "../actions.js";
import { Field } from "./shared.jsx";
import { Empty } from "../ui.jsx";
import { AgentHistory } from "./AgentHistory.jsx";

export const bookAgents = () => store.S.agentBook || [];
const key = v => String(v || "").trim().replace(/\s+/g, " ").toLowerCase();
export const regAgents = () => (store.S.users || []).filter(u => u.role === "agent").map(u => ({ id: u.id, name: u.agent?.business || u.name, phone: u.agent?.phone || u.phone || "" }));
/* every agent name to offer in an Agent field: registered agents and the agent list */
export const agentNames = () => [...new Set([...regAgents().map(a => a.name), ...bookAgents().map(a => a.name)])].sort((a, b) => a.localeCompare(b));
/* an Agent field: type a name, or open the list and pick any agent — registered (with an agent ID) or from the agent list.
   It behaves like a text input (value / onChange(e)), so a new name can still be typed. */
export function AgentInput({ value, onChange, extra = [], className = "", self = true, ...rest }) {
  const [open, setOpen] = React.useState(false), [hi, setHi] = React.useState(0), ref = React.useRef(null);
  React.useEffect(() => { if (!open) return; const f = e => { if (!ref.current?.contains(e.target)) setOpen(false); }; document.addEventListener("pointerdown", f); return () => document.removeEventListener("pointerdown", f); }, [open]);
  const all = [...(self ? [{ name: "Self", kind: "self", sub: "No agent: written in the worker's own name" }] : []), ...extra.map(n => ({ name: n, kind: "" })), ...(store.S.users || []).filter(u => u.role === "agent" && u.status !== "deleted").map(u => ({ name: u.agent?.business || u.name, kind: "reg", sub: [u.agent?.business && u.name !== u.agent.business ? u.name : "", u.agent?.phone || u.phone].filter(Boolean).join(" · ") })),
    ...bookAgents().map(b => ({ name: b.name, kind: "book", sub: [b.fullName, b.mobile].filter(Boolean).join(" · ") }))];
  const seen = new Set(), uniq = all.filter(a => { const k = key(a.name); if (!k || seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => (b.kind === "self") - (a.kind === "self") || (b.kind === "") - (a.kind === "") || a.name.localeCompare(b.name));
  const q = key(value), list = (q && !uniq.some(a => key(a.name) === q) ? uniq.filter(a => key(a.name).includes(q) || key(a.sub).includes(q)) : uniq).slice(0, 200);
  const pick = n => { onChange({ target: { value: n } }); setOpen(false); };
  return <span className={`ag-in ${className}`} ref={ref}>
    <input type="text" autoComplete="off" {...rest} value={value} onFocus={() => { setOpen(true); setHi(0); }} onClick={() => setOpen(true)}
      onChange={e => { onChange(e); setOpen(true); setHi(0); }}
      onKeyDown={e => { if (open && list.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); setHi(h => (h + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length); }
        else if (open && e.key === "Enter" && list[hi] && key(value) !== key(list[hi].name)) { e.preventDefault(); pick(list[hi].name); } else if (e.key === "Escape") setOpen(false); rest.onKeyDown?.(e); }} />
    {open && list.length > 0 && <div className="ag-pop" role="listbox">{list.map((a, i) => <button type="button" role="option" aria-selected={i === hi} key={a.kind + a.name} className={i === hi ? "on" : ""} onMouseEnter={() => setHi(i)} onClick={() => pick(a.name)}>
      <span className="ag-n" data-notr>{a.name}</span>{a.kind && <span className={`ag-k ${a.kind}`}>{a.kind === "reg" ? "Registered" : a.kind === "self" ? "Self" : "Agent list"}</span>}{a.sub ? <small className="muted" data-notr>{a.sub}</small> : null}</button>)}</div>}
  </span>;
}
export const AgentDatalist = ({ id }) => <datalist id={id}>{agentNames().map(n => <option key={n} value={n} />)}</datalist>;
export const bookByName = n => bookAgents().find(a => key(a.name) === key(n));

/* account rows of a list agent (for the statement): clearance fees and dues, balance updates, money receipts made with this agent name */
export function bookRows(a) {
  const S = store.S, k = key(a.name), rows = [];
  for (const c of (S.clearances || []).filter(c => !c.agentId && key(c.agentName) === k)) {
    const w = (S.workers || []).find(x => x.id === c.workerId), d = c.created.slice(0, 10);
    const facts = ` · Applicant: ${w?.name || "—"} · Passport no: ${String(w?.passport || c.passport || "—").toUpperCase()} · Country: ${c.country || "—"}`;
    const rq = (amount, rate, qty) => ({ rate: rate || amount, qty: qty || 1 }), rt = (amount, rate, qty) => `${amt(rate || amount)}X${qty || 1}`;
    const cd0 = String(c.card?.sentAt || c.created).slice(0, 10);
    if (c.fee > 0 && !c.feeSkipped && (!c.feeAtCard || c.card)) rows.push({ id: `${c.id}f`, cl: { cid: c.id, part: "f" }, date: c.feeAtCard ? cd0 : d, at: c.feeAtCard ? c.card.sentAt : c.created, /* a fee given with the file is owed once its card is sent */ details: `BMET clearance processing${facts}`, rate: rt(c.fee, c.feeRate, c.feeQty), rq: rq(c.fee, c.feeRate, c.feeQty), debit: c.fee, credit: 0 });
    if (c.due > 0) rows.push({ id: `${c.id}d`, cl: { cid: c.id, part: "d" }, date: d, at: c.created, details: `Previous due${facts}`, rate: rt(c.due, c.dueRate, c.dueQty), rq: rq(c.due, c.dueRate, c.dueQty), debit: c.due, credit: 0 });
    // the clearance card fee and Others fee given with Send Card (registered agents get them as ledger charges on the server)
    const cd = String(c.card?.sentAt || c.created).slice(0, 10), ca = c.card?.sentAt || c.created;
    if (c.card?.fee > 0 && !c.card.feeSkipped) rows.push({ id: `${c.id}c`, cl: { cid: c.id, part: "c" }, date: cd, at: ca, details: `BMET clearance card fee${facts}`, rate: rt(c.card.fee, c.card.feeRate, c.card.feeQty), rq: rq(c.card.fee, c.card.feeRate, c.card.feeQty), debit: c.card.fee, credit: 0 });
    if (c.card?.other?.amount > 0 && !c.card.feeSkipped) rows.push({ id: `${c.id}o`, cl: { cid: c.id, part: "o" }, date: cd, at: ca, details: `${c.card.other.label || "Stamp fee"}${facts}`, rate: rt(c.card.other.amount, c.card.other.rate, c.card.other.qty), rq: rq(c.card.other.amount, c.card.other.rate, c.card.other.qty), debit: c.card.other.amount, credit: 0 });
  }
  for (let i = rows.length - 1; i >= 0; i--) if (rows[i].cl) { const c = (S.clearances || []).find(x => x.id === rows[i].cl.cid); if (c?.off?.[rows[i].cl.part]) rows.splice(i, 1); } // deleted by the admin
  for (const e of a.entries || []) rows.push({ id: e.id, date: e.date, at: e.at, details: e.desc, ref: e.ref, rq: e.type === "charge" ? { rate: e.rate || e.amount, qty: e.qty || 1 } : null, rate: e.type === "charge" ? `${amt(e.rate || e.amount)}X${e.qty || 1}` : e.opening ? "ADVANCE" : agentWay(e.method || "Cash"), debit: e.type === "charge" ? e.amount : 0, credit: e.type === "payment" ? e.amount : 0, entry: e });
  for (const r of (S.mr?.receipts || []).filter(r => !r.agentId && key(r.payer?.agent) === k && !r.void))
    rows.push({ id: r.id, date: r.date, at: r.created, details: `Money receipt ${r.no}${r.payer?.name && key(r.payer.name) !== k ? ": " + r.payer.name : ""}${r.purpose ? ` · ${r.purpose}` : ""}`, ref: r.ref, rate: agentWay(r.method, r.channel), debit: 0, credit: r.amount, pending: r.status !== "approved", receipt: r });
  return rows.map(r => ({ ...r, details: tidyDesc(r.details) }));
}
const amt = n => Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
export function bookAccount(a) {
  const rows = bookRows(a), live = rows.filter(r => !r.pending);
  const owed = live.reduce((s, r) => s + r.debit, 0), paid = live.reduce((s, r) => s + r.credit, 0);
  return { owed, paid, due: owed - paid, pps: agentPassports({ book: a }).length };
}
/* passports brought by an agent: the office passport lists, and workers of clearance files (not already in a list) */
export function agentPassports({ reg, book }) {
  const S = store.S, k = key(book ? book.name : "");
  const mine = p => reg ? p.agentId === reg.id : !p.agentId && key(p.ref) === k;
  // each passport's BMET clearance file (the latest), so the agent's list shows where the worker's file is
  const W = Object.fromEntries((S.workers || []).map(w => [w.id, w])), norm = v => String(v || "").replace(/\s+/g, "").toUpperCase(), byPP = {};
  for (const c of S.clearances || []) { const n = norm(W[c.workerId]?.passport || c.passport || (S.users || []).find(u => u.id === c.candidateId)?.profile?.passportNo); if (n && (!byPP[n] || String(c.created) > String(byPP[n].created))) byPP[n] = c; }
  const pp = (S.passports || []).filter(mine).map(p => ({ id: p.id, name: p.name, passport: p.passport, country: p.country, lists: p.lists || [], vstatus: p.vstatus || {}, cl: byPP[norm(p.passport)], at: p.at, src: "pp" }));
  const seen = new Set(pp.map(p => String(p.passport).toUpperCase()));
  const ws = (S.workers || []).filter(w => (reg ? w.agentId === reg.id : !w.agentId && key(w.agentName) === k) && !seen.has(String(w.passport).toUpperCase()))
    .map(w => { const c = [...(S.clearances || [])].reverse().find(x => x.workerId === w.id); return { id: w.id, name: w.name, passport: w.passport, country: c?.country || "", lists: c ? ["clearance"] : [], cl: c, at: w.created, src: "worker" }; });
  return [...pp, ...ws].sort((x, y) => String(y.at || "").localeCompare(String(x.at || "")));
}
const LIST_NAME = { bmet: "BMET", ksa: "KSA", fiji: "Fiji", clearance: "BMET clearance" };

const FIELDS = [["fullName", "Full name", "text"], ["mobile", "Mobile number", "tel"], ["email", "Email", "email"], ["agency", "Agency name", "text"], ["address", "Address", "text"]];

/* Agents (main menu): registered agents and the agent list; click a name for passports and account */
export function AgentsPage({ AddForm, canLedger, canMr }) {
  const ui = store.ui; const v = ui.agentView;
  const [q, setQ] = React.useState(""), [kind, setKind] = React.useState("");
  const S = store.S;
  const reg = v?.k === "reg" && (S.users || []).find(x => x.id === v.id), book = v?.k === "book" && bookAgents().find(x => x.id === v.id);
  if (reg || book) return <AgentDetail reg={reg} book={book} AddForm={AddForm} canLedger={canLedger} canMr={canMr} />;
  const open = (k, id) => { ui.agentView = { k, id }; commit(); window.scrollTo?.({ top: 0 }); };
  const all = [
    ...(S.users || []).filter(u => u.role === "agent").map(u => ({ k: "reg", id: u.id, name: u.agent?.business || u.name, fullName: u.name, mobile: u.agent?.phone || u.phone || "", email: u.email || "", agency: u.agent?.business || "", address: u.agent?.address || "", due: balanceOf(u.id), pps: agentPassports({ reg: { id: u.id } }).length })),
    ...bookAgents().map(a => { const b = bookAccount(a); return { k: "book", id: a.id, name: a.name, fullName: a.fullName, mobile: a.mobile, email: a.email, agency: a.agency, address: a.address, due: b.due, pps: b.pps }; })
  ].sort((x, y) => x.name.localeCompare(y.name));
  const s = key(q), list = all.filter(a => (!kind || a.k === kind) && (!s || [a.name, a.fullName, a.mobile, a.email, a.agency, a.address].some(x => key(x).includes(s))));
  const totalDue = all.reduce((t, a) => t + (a.due > 0 ? a.due : 0), 0);
  return <>
    <div className="ec-head"><div><h2>Agents</h2><p className="muted small">Registered agents and agents written by name. A new agent name written in an entry (passport, clearance, money receipt) is added here. Click a name to see the passports and the account.</p></div>
      <button className="btn pri" onClick={() => openModal("agentBook", {})}><LuPlus /> Add agent</button></div>
    <div className="vf-tiles"><div className="vf-tile"><b>{all.length}</b><span>Agents</span></div><div className="vf-tile"><b>{all.filter(a => a.k === "reg").length}</b><span>Registered</span></div>
      <div className="vf-tile bad"><b>{bdtFmt(totalDue)}</b><span>Total due</span></div></div>
    <div className="card">
      <div className="vf-tools"><select value={kind} onChange={e => setKind(e.target.value)} aria-label="Type"><option value="">All agents</option><option value="reg">Registered agents</option><option value="book">Written by name</option></select><span className="grow" />
        <label className="ec-search mr-search"><input type="text" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, mobile, email, agency" aria-label="Search agents" /><LuSearch /></label></div>
      {list.length ? <div className="tbl vf-tbl"><table><thead><tr><th>SL</th><th>Agent name</th><th>Full name</th><th>Mobile</th><th>Passports</th><th>Actions</th></tr></thead><tbody>
        {list.map((a, i) => <tr key={a.k + a.id}>
          <td className="num">{i + 1}</td>
          <td><button type="button" className="ag-link" onClick={() => open(a.k, a.id)} data-notr>{a.name}</button>{a.k === "reg" && <div><span className="ec-badge s-approved">Registered</span></div>}</td>
          <td data-notr>{a.fullName || "—"}</td><td className="num" data-notr>{a.mobile || "—"}</td><td className="num">{a.pps}</td>
          <td className="nowrap"><button className="btn sm" onClick={() => openModal("agentInfo", { k: a.k, id: a.id })}><LuEye /> View</button>
            <button className="btn sm" onClick={() => open(a.k, a.id)}><LuWallet /> Open</button>
            {a.k === "book" && <><button className="btn sm" onClick={() => openModal("agentBook", { id: a.id })}><LuPencil /> Update</button>
              <button className="btn sm link danger" aria-label={`Remove ${a.name}`} onClick={() => confirmBox(`Remove ${a.name} from the agents? Entries already made keep the name.`, () => act("admin.agentBook", { op: "delete", id: a.id }), "Remove")}><LuTrash2 /></button></>}</td>
        </tr>)}
      </tbody></table></div> : <Empty>{q || kind ? "No agent matches." : "No agents yet."}</Empty>}
    </div>
  </>;
}

/* Agents › View: everything about one agent (the list shows only the name, full name, mobile and passports) */
export function AgentInfoModal({ k, id }) {
  const S = store.S, reg = k === "reg" && (S.users || []).find(x => x.id === id), b = k === "book" && bookAgents().find(x => x.id === id);
  if (!reg && !b) return <p className="muted">Agent not found.</p>;
  const acc = b ? bookAccount(b) : null, due = reg ? balanceOf(reg.id) : acc.due, pps = reg ? agentPassports({ reg: { id: reg.id } }).length : acc.pps;
  const rows = reg ? [["Agent name", reg.agent?.business || reg.name], ["Full name", reg.name], ["Mobile", reg.agent?.phone || reg.phone], ["Email", reg.email], ["Agency name", reg.agent?.ownName || reg.agent?.business], ["Address", reg.agent?.address], ["Account", "Registered agent (has an agent ID and signs in to the agent panel)"]]
    : [["Agent name", b.name], ["Full name", b.fullName], ["Mobile", b.mobile], ["Email", b.email], ["Agency name", b.agency], ["Address", b.address], ["Account", "Written by name (no agent ID)"]];
  const go = () => { closeModal(); store.ui.agentView = { k, id }; commit(); };
  return <div>
    <h3 data-notr>{rows[0][1]}</h3>
    <dl className="ag-info">{rows.map(([l, v]) => <React.Fragment key={l}><dt>{l}</dt><dd data-notr={l !== "Account" ? "" : undefined}>{v || "—"}</dd></React.Fragment>)}
      <dt>Passports</dt><dd>{pps}</dd>
      <dt>Balance</dt><dd className={due > 0 ? "bad b" : ""}>{due > 0 ? `Due ${bdtFmt(due)}` : due < 0 ? `Advance ${bdtFmt(-due)}` : "Settled"}</dd></dl>
    <div className="row tight mt14"><button className="btn pri" onClick={go}><LuWallet /> Open passports &amp; account</button>
      {b && <button className="btn" onClick={() => openModal("agentBook", { id: b.id })}><LuPencil /> Update</button>}
      <button className="btn" onClick={closeModal}>Close</button></div>
  </div>;
}
/* charge rows whose passport is charged more than once in the same account get r.dup = the passport (shown marked; the admin can delete one) */
export function markDupPassports(rows) {
  const pp = r => (/(?:Passport[\s\u00a0]no|PP[\s\u00a0]No)[\s\u00a0]*:[\s\u00a0]*([A-Z0-9]{6,})/i.exec(String(r.details || "")) || [])[1]?.toUpperCase();
  const n = {}; for (const r of rows) { const p = r.debit > 0 && pp(r); if (p) n[p] = (n[p] || 0) + 1; }
  return rows.map(r => { const p = r.debit > 0 && pp(r); return p && n[p] > 1 ? { ...r, dup: p } : r; });
}
function AgentDetail({ reg, book, AddForm, canLedger, canMr }) {
  const S = store.S, ui = store.ui;
  const name = reg ? reg.agent?.business || reg.name : book.name;
  const info = reg ? [reg.agent?.ownName && `Agency: ${reg.agent.ownName}`, reg.name, reg.agent?.phone || reg.phone, reg.email, reg.agent?.address].filter(Boolean) : [book.fullName, book.mobile, book.email, book.agency, book.address].filter(Boolean);
  const pps = agentPassports(reg ? { reg: { id: reg.id } } : { book });
  const bhcDate = pp => { const n = String(pp || "").replace(/\s+/g, "").toUpperCase(); let d = ""; for (const L of S.bhc?.letters || []) if (L.items.some(x => x.passport === n) && String(L.date) > d) d = L.date; return d; };
  const rows = markDupPassports(reg ? agentRows(S.ledger || [], reg.id) : bookRows(book));
  const isAdmin = (S.users || []).find(x => x.id === S.session)?.role === "admin";
  const delBtn = (msg, fn) => <button className="btn sm link danger" aria-label="Delete entry" onClick={() => confirmBox(msg, fn, "Delete")}><LuTrash2 /></button>;
  const back = () => { ui.agentView = null; commit(); };
  const mr = () => openModal("mrEntry", reg ? { agentId: reg.id } : { book: book.id });
  return <>
    <div className="ec-head"><div><button className="btn sm link" onClick={back}><LuArrowLeft /> Agents</button>
      <h2 data-notr>{name} {reg && <span className="ec-badge s-approved">Registered</span>}</h2><p className="muted small" data-notr>{info.join(" · ") || "No details yet"}</p></div>
      <div className="row6">{book && <button className="btn" onClick={() => openModal("agentBook", { id: book.id })}><LuPencil /> Update</button>}
        {reg && <button className="btn" onClick={() => openModal("agentAlias", { id: reg.id })}><LuPencil /> Agent Name</button>}
        {(canLedger || canMr) && <button className="btn" onClick={() => openModal("dueReceipt", reg ? { agentId: reg.id } : { book: book.id })}><LuReceipt /> Due receipt</button>}
        {(canLedger || canMr) && <button className="btn pri" onClick={() => openModal("agentReceive", reg ? { agentId: reg.id } : { book: book.id })}><LuWallet /> Receive payment</button>}
        {canMr && <button className="btn pri" onClick={mr}><LuReceipt /> Money receipt</button>}</div></div>
    <div className="card">
      <h3 className="bulk-h"><LuBookUser /> Passports <span className="bulk-count">{pps.length}</span></h3>
      {pps.length ? <div className="tbl vf-tbl"><table><thead><tr><th>SL</th><th>Name</th><th>Passport</th><th>Country</th><th>Entry</th><th>Status</th><th>Added</th></tr></thead><tbody>
        {pps.map((p, i) => <tr key={p.src + p.id}><td className="num">{i + 1}</td><td className="b" data-notr>{p.name}</td><td className="num" data-notr>{p.passport}</td><td>{p.country || "—"}</td>
          <td>{p.lists.map(l => LIST_NAME[l] || l).join(", ") || "—"}</td>
          <td>{p.cl ? <span className={`ec-badge s-${p.cl.status}`}>{p.cl.status === "custom" ? p.cl.statusText : LABEL[p.cl.status] || p.cl.status}</span> : bhcDate(p.passport) ? <><span className="ec-badge s-bhc">Mail sent to BHC</span> <span className="muted small">{fdate(bhcDate(p.passport))}</span></> : Object.entries(p.vstatus || {}).map(([l, x]) => `${LIST_NAME[l] || l}: ${x.s}`).join(" · ") || "—"}</td>
          <td className="nowrap small">{p.at ? fdate(p.at) : "—"}</td></tr>)}
      </tbody></table></div> : <Empty>No passports from this agent yet.</Empty>}
    </div>
    <div className="card mt14">
      <h3 className="bulk-h"><LuWallet /> Account</h3>
      <Statement key={name} title={name} sub={info.join(" · ")} rows={rows}
        onRate={(store.S.users || []).find(x => x.id === store.S.session)?.role === "admin" ? (r, v) => (reg ? act("admin.ledgerEdit", { id: r.id, ...v })
          : r.cl ? act("admin.agentBook", { op: "clFeeEdit", ...r.cl, ...v }) : act("admin.agentBook", { op: "entryEdit", id: book.id, eid: r.id, ...v })) : undefined}
        actions={r => reg ? (canLedger && !r.src?.mr ? <button className="btn sm link danger" aria-label="Delete entry" onClick={() => confirmBox("Delete this entry from the account?", () => act("admin.ledgerDelete", { id: r.id }), "Delete")}><LuTrash2 /></button> : null)
          : r.cl && r.dup && isAdmin ? delBtn(`Delete this entry from the account?\n${String(r.details).split(" · ")[0]} ${bdtFmt(r.debit)} · passport ${r.dup}`, () => act("admin.agentBook", { op: "clFeeDelete", ...r.cl }))
          : r.entry ? <button className="btn sm link danger" aria-label="Delete entry" onClick={() => confirmBox("Delete this entry from the account?", () => act("admin.agentBook", { op: "entryDelete", id: book.id, eid: r.entry.id }), "Delete")}><LuTrash2 /></button>
          : r.pending ? <span className="ec-badge pay-pending">Waiting for approval</span> : null} />
      {AddForm && (reg ? canLedger : true) && <AddForm sel={reg || book} book={!!book} title="Balance update" />}
    </div>
    {reg && <AgentHistory key={reg.id} agentId={reg.id} />}
  </>;
}

/* modal: add an agent, or update the details of one */
export function AgentBookEdit({ id }) {
  const a = id && bookAgents().find(x => x.id === id);
  const [v, setV] = React.useState(() => ({ name: a?.name || "", ...Object.fromEntries(FIELDS.map(([k]) => [k, a?.[k] || ""])) }));
  const [busy, setBusy] = React.useState(false);
  const save = async e => {
    e.preventDefault(); if (!a && !(v.name.trim() || v.agency.trim() || v.fullName.trim())) return toast("Enter the agent name.");
    setBusy(true); const r = await act("admin.agentBook", { op: "save", id: a?.id, ...v }); setBusy(false); if (r) closeModal();
  };
  return <form onSubmit={save} noValidate>
    <h3>{a ? `Update agent: ${a.name}` : "Add agent"}</h3>
    <p className="muted small mb14">All fields are optional.</p>
    <div className="fgrid">
      <Field label="Agent Name" hint={a ? "The name the office knows this agent by — every entry, file and receipt under the old name follows it" : "As it is written in entries"} full><input type="text" value={v.name} maxLength={120} onChange={e => setV({ ...v, name: e.target.value })} /></Field>
      {FIELDS.map(([k, l, t]) => <Field key={k} label={l} full={k === "address"}>{k === "address" ? <textarea className="short" value={v[k]} maxLength={500} onChange={e => setV({ ...v, [k]: e.target.value })} />
        : <input type={t} value={v[k]} maxLength={k === "agency" ? 150 : 120} onChange={e => setV({ ...v, [k]: e.target.value })} />}</Field>)}
    </div>
    <div className="row between mt14"><button type="button" className="btn" onClick={closeModal}><LuX /> Cancel</button><button className="btn pri" disabled={busy}><LuCheck /> {a ? "Save" : "Add agent"}</button></div>
  </form>;
}

/* Visa applications entry: status of a worker in one list (KSA or Fiji) */
export const VSTATUS = ["New", "Documents received", "File Processing", "Medical done", "MOFA done", "Visa applied", "Visa issued", "Fingerprint done", "BMET clearance", "Ticket booked", "Flight Done", "Flown", "On hold", "Cancelled"];
/* each status has its own colour; the whole row of the worker takes it */
const VS_COLOR = { "New": "#64748b", "Documents received": "#0ea5e9", "File Processing": "#6366f1", "Medical done": "#14b8a6", "MOFA done": "#8b5cf6", "Visa applied": "#f59e0b", "Visa issued": "#22c55e",
  "Fingerprint done": "#ec4899", "BMET clearance": "#0d9488", "Ticket booked": "#3b82f6", "Flight Done": "#15803d", "Flown": "#15803d", "On hold": "#ea580c", "Cancelled": "#dc2626" };
export const vsColor = s => VS_COLOR[s] || (s ? `hsl(${[...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)} 55% 45%)` : "");
export const vsRow = (p, list) => { const c = vsColor(p.vstatus?.[list]?.s || ""); return c ? { className: "vs-row", style: { "--vs": c } } : {}; };
export function VStatusCell({ p, list, noDate }) {
  const cur = p.vstatus?.[list]?.s || ""; const [custom, setCustom] = React.useState(false); const [t, setT] = React.useState("");
  const set = s => act("admin.passport", { op: "status", id: p.id, list, status: s }, { quiet: true });
  if (custom) return <div className="row6 nowrap"><input type="text" value={t} maxLength={60} autoFocus placeholder="Write the status" onChange={e => setT(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); if (t.trim()) { set(t.trim()); setCustom(false); } } }} style={{ width: 150 }} aria-label="Custom status" />
    <button className="btn sm pri" aria-label="Save status" onClick={() => { if (t.trim()) { set(t.trim()); setCustom(false); } }}><LuCheck /></button><button className="btn sm" aria-label="Cancel" onClick={() => setCustom(false)}><LuX /></button></div>;
  return <div><select className={`vs-sel${cur ? " on" : ""}`} style={cur ? { "--vs": vsColor(cur) } : undefined} value={cur} aria-label="Status" onChange={e => { if (e.target.value === "__custom") { setT(VSTATUS.includes(cur) ? "" : cur); setCustom(true); } else set(e.target.value); }}>
    <option value="">— Set status —</option>{[...VSTATUS, ...(cur && !VSTATUS.includes(cur) ? [cur] : [])].map(x => <option key={x} value={x}>{x}</option>)}<option value="__custom">Custom…</option></select>
    {cur && !noDate && <div className="muted tiny-d">{fdate(p.vstatus[list].at)}</div>}</div>;
}

/* modal: the office's own name for a registered agent — shown to the office everywhere, never to the agent */
export function AgentAliasEdit({ id }) {
  const a = (store.S.users || []).find(x => x.id === id); const own = a?.agent?.ownName || a?.agent?.business || a?.name || "";
  const [v, setV] = React.useState(a?.agent?.ownName ? a.agent.business : ""); const [busy, setBusy] = React.useState(false);
  if (!a) return null;
  const save = async e => { e.preventDefault(); setBusy(true); const r = await act("admin.agentAlias", { id, alias: v }); setBusy(false); if (r) closeModal(); };
  return <form onSubmit={save} noValidate>
    <h3>{`Agent Name: ${own}`}</h3>
    <p className="muted small mb14">The name the office knows this agent by. It is shown to the office everywhere (lists, files, accounts); the agent still sees their own agency name ({own}). Leave empty to use the agency name.</p>
    <div className="fgrid">
      <Field label="Agent Name" full><input type="text" value={v} maxLength={120} placeholder={own} autoFocus onChange={e => setV(e.target.value)} /></Field>
      <Field label="Agency name (from the agent)"><input type="text" value={own} disabled /></Field>
      <Field label="Full name"><input type="text" value={a.name || ""} disabled /></Field>
    </div>
    <div className="row between mt14"><button type="button" className="btn" onClick={closeModal}><LuX /> Cancel</button><button className="btn pri" disabled={busy}><LuCheck /> Save</button></div>
  </form>;
}
