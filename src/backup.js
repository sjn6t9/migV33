// Dropbox backup (runs on the server, bundled to server/backup-sheets.mjs): every section of Payments & receipts as an
// Excel workbook laid out the way the website shows it — the same lists, the same columns and the same payment
// histories (Date · Details · Rate · Debit · Credit · Balance) built by the same code the pages use.
import { store, balanceOf, clPerson } from "./store.js";
import { book, OFFICE, TAGLINE, tk, rDate, monthName, receiptsSheet } from "./receipt.js";
import { withBalance, agentRows, accountRows, statementSheet, sdate, amt, balWord } from "./statement.js";
import { holdings, officeRows, okEntry, holderName, bossWord, leadersList, txRows, SAL, done, team, titleOf, way, dhakaDay, holderOf } from "./dash/Accounts.jsx";
import { bookAgents, bookRows, bookAccount, agentPassports } from "./dash/AgentBook.jsx";
import { dueAgents } from "./dash/Receipts.jsx";

const B = v => ({ v, s: 1 }), M = v => ({ v: Number(v) || 0, s: 2 }), MB = v => ({ v: Number(v) || 0, s: 4 });
const top = (title, day, note) => [[{ v: OFFICE.name, s: 3 }], [TAGLINE], [], [B(title)], [`Saved on ${sdate(day)} (as shown on the website)`], ...(note ? [[note]] : []), []];
const blob = async b => new Uint8Array(await b.arrayBuffer());
/* one payment history sheet, as the Statement on the page */
const hist = (name, st, rows, day) => statementSheet({ kind: "PAYMENT HISTORY", to: day, ...st, calc: withBalance(rows, "", "", st.noOpen) }, name);

export async function buildBackup(state, extra = {}) {
  store.S = state; const S = state, day = extra.day || new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10), out = [];
  const put = async (name, sheets) => out.push([`${name}.xlsx`, await blob(book(sheets))]);

  /* ---------- Money receipts: Receipts (as the Excel button) and Accounts (each with its payment history) ---------- */
  { const MR = S.mr || { accounts: [], receipts: [], charges: [] }, ok = r => r.status === "approved" && !r.void, paid = l => l.filter(r => !r.void).reduce((s, r) => s + r.amount, 0);
    const accR = id => MR.receipts.filter(r => r.accountId === id), payable = a => (a.price || 0) + (MR.charges || []).filter(c => c.accountId === a.id).reduce((s, c) => s + c.amount, 0);
    const due = (a, l) => { const d = a.agentId ? balanceOf(a.agentId) : payable(a) > 0 ? payable(a) - paid(l.filter(ok)) : null; return d === null ? "—" : d > 0 ? `Due ${tk(d)}` : d < 0 ? `Advance ${tk(-d)}` : "Paid"; };
    const rs = receiptsSheet(MR.receipts, "All receipts");
    const acc = { name: "Accounts", widths: [6, 26, 15, 15, 26, 22, 10, 16, 18], rows: [...top("Money receipts · Accounts", day),
      ["SL", "Name", "Mobile", "Passport No.", "Email", "Agent", "Receipts", "Total paid (BDT)", "Due / advance"].map(B),
      ...MR.accounts.map((a, i) => { const l = accR(a.id); return [i + 1, a.name || "—", a.mobile || "—", a.passport || "—", a.email || "—", a.agent || "—", l.length, M(paid(l.filter(ok))), due(a, l)]; })] };
    const each = MR.accounts.filter(a => !a.agentId).map(a => { const rows = accountRows(a, MR.charges || [], MR.receipts); return rows.length ? hist(a.name || a.passport || a.mobile || "Account", { title: a.name || a.passport || a.mobile || "Account", sub: [a.passport && `Passport ${a.passport}`, a.mobile, a.email].filter(Boolean).join(" · ") }, rows, day) : null; }).filter(Boolean);
    await put("Money receipts", [rs, acc, ...each]); }

  /* ---------- Agent accounts: the agent list, then each agent's payment history ---------- */
  { const all = [
      ...(S.users || []).filter(u => u.role === "agent").map(u => ({ k: "reg", id: u.id, name: u.agent?.business || u.name, fullName: u.name, mobile: u.agent?.phone || u.phone || "", email: u.email || "", due: balanceOf(u.id), pps: agentPassports({ reg: { id: u.id } }).length, rows: agentRows(S.ledger || [], u.id) })),
      ...bookAgents().map(a => { const b = bookAccount(a); return { k: "book", id: a.id, name: a.name, fullName: a.fullName, mobile: a.mobile, email: a.email, due: b.due, pps: b.pps, rows: bookRows(a) }; })];
    const dueTxt = d => (d > 0.004 ? `Due ${tk(d)}` : d < -0.004 ? `Advance ${tk(-d)}` : "Settled");
    const reg = (S.users || []).filter(u => u.role === "agent"), L0 = S.ledger || [];
    const regRows = reg.map(a => { const conf = L0.filter(l => l.agentId === a.id && l.status === "confirmed"), ch = conf.filter(l => l.type === "charge").reduce((s, l) => s + Number(l.amount), 0), pd = conf.filter(l => l.type === "payment").reduce((s, l) => s + Number(l.amount), 0);
      return [a.agent?.business || a.name, a.name, a.agent?.phone || "", M(ch), M(pd), MB(ch - pd), L0.filter(l => l.agentId === a.id && l.status === "pending").length || "—"]; });
    const list = { name: "Agents", widths: [28, 24, 16, 16, 16, 16, 20], rows: [...top("Agent accounts", day),
      [B("Agents"), reg.length], [B("Total due from agents"), MB(reg.reduce((t, a) => t + balanceOf(a.id), 0))], [B("Payments to confirm"), L0.filter(l => l.type === "payment" && l.status === "pending").length], [],
      ["Agent", "Full name", "Mobile", "Charges (BDT)", "Paid (BDT)", "Balance due", "Pending"].map(B), ...regRows, [], [],
      [B("Agents (registered and written by name)")],
      ["SL", "Agent name", "Full name", "Mobile", "Email", "Passports", "Due / advance (BDT)"].map(B),
      ...all.map((a, i) => [i + 1, a.name || "—", a.fullName || "—", a.mobile || "—", a.email || "—", a.pps, dueTxt(a.due)]),
      [], ["", "", "", "", "", B("Total due"), MB(all.reduce((t, a) => t + (a.due > 0 ? a.due : 0), 0))]] };
    await put("Agent accounts", [list, ...all.filter(a => a.rows.length).map(a => hist(a.name, { title: a.name, sub: [a.fullName, a.mobile, a.email].filter(Boolean).join(" · ") }, a.rows, day))]); }

  /* ---------- Main account: the summary boxes and tables, the statement, and each holder's entries ---------- */
  { const O = S.office || { entries: [], auto: [] }, all = [...O.entries, ...O.auto], H = holdings(all.filter(okEntry)), L = leadersList();
    const cash = H.find(h => h.kind === "cash") || { key: "cash", kind: "cash", name: "Cash in office", in: 0, out: 0, bal: 0 };
    const banks = H.filter(h => h.kind === "bank").sort((a, b) => b.bal - a.bal), wallets = H.filter(h => h.kind === "wallet").sort((a, b) => b.bal - a.bal);
    const people = [...L.map(l => H.find(h => h.key === `p:${l.k}`) || { key: `p:${l.k}`, kind: "person", k: l.k, in: 0, out: 0, bal: 0, vias: {} }), ...H.filter(h => h.kind === "person" && !L.some(l => `p:${l.k}` === h.key))];
    const sum = l => l.reduce((t, h) => t + h.bal, 0), total = H.filter(h => h.kind !== "person").reduce((t, h) => t + h.bal, 0);
    const group = (title, list) => [[B(`${title} · ${tk(sum(list))} BDT`)], ["Name", "Money in", "Money out", "Balance", ""].map(B),
      ...list.flatMap(h => [[holderName(h), M(h.in), M(h.out), MB(h.kind === "person" ? Math.abs(h.bal) : h.bal), h.kind === "person" ? bossWord(h.bal) : ""],
        ...Object.entries(h.vias || {}).map(([n, v]) => [`   ↳ ${n}`, M(v.in), M(v.out), M(v.in - v.out), ""])]), []];
    const summary = { name: "Summary", widths: [52, 16, 16, 16, 30], rows: [...top("Main account", day),
      [B("Cash in office"), MB(cash.bal)], [B("In banks"), MB(sum(banks))], [B("In mobile wallets"), MB(sum(wallets))], [B("Main account total"), MB(total)],
      [B("MD / Directors / Chairman (separate)"), MB(Math.abs(sum(people))), "", "", bossWord(sum(people))], [],
      ...group("Banks", banks), ...group("Mobile wallets", wallets), ...group("Managing Director, Directors and Chairman (their own accounts, not in the main account)", people)] };
    const st = { title: "Mam & Mam Overseas Ltd. · Main account", kind: "MAIN ACCOUNT", cash: true, times: true, heads: ["Money in", "Money out"] };
    const main = hist("Statement", st, officeRows(all.filter(e => okEntry(e) || e.status === "pending"), "", false), day);
    const per = [cash, ...banks, ...wallets, ...people].map(h => { const rows = officeRows(all, h.key, false); return rows.length ? hist(holderName(h).split(" · ")[0], { ...st, title: `Mam & Mam Overseas Ltd. · Main account · ${holderName(h)}`, ...(h.kind === "person" ? { balText: b => bossWord(b) } : {}) }, rows, day) : null; }).filter(Boolean);
    await put("Main account", [summary, main, ...per]); }

  /* ---------- Transaction history: every transaction, all dates, and what came in each day ---------- */
  { const O = S.office || { entries: [], auto: [] }, rows = txRows(O), L = leadersList(), days = {};
    const cols = ["Office (cash, bank, wallet)", ...L.map(l => l.title)];
    for (const r of rows) { const d = days[r.date] || (days[r.date] = { in: {}, agents: 0, out: 0 });
      if (r.e.type === "out") { d.out += r.credit; continue; } if (r.e.type !== "in") continue;
      const h = holderOf(r.e.method), k = h.kind === "person" ? (L.find(x => x.k === h.k) || { title: "Director" }).title : cols[0];
      d.in[k] = (d.in[k] || 0) + r.debit; if (r.e.auto === "agent") d.agents += r.debit; }
    const byDay = { name: "By day", widths: [14, ...cols.map(() => 20), 18, 18], rows: [...top("Transaction history · day by day", day),
      ["Date", ...cols.map(c => `Received · ${c}`), "Of that, from agents", "Money out (main account)"].map(B),
      ...Object.keys(days).sort().reverse().map(d => [sdate(d), ...cols.map(c => M(days[d].in[c] || 0)), M(days[d].agents), M(days[d].out)])] };
    await put("Transaction history", [hist("All dates", { title: "Mam & Mam Overseas Ltd. · Transaction history", kind: "TRANSACTION HISTORY", rateHead: "Received by", cash: true, times: true, noOpen: true, heads: ["Money in", "Money out"] }, rows, day), byDay]); }

  /* ---------- Other accounts: the list, then each account's statement ---------- */
  { const K = S.khata || [], bal = a => a.entries.reduce((t, e) => t + (e.type === "gave" ? e.amount : -e.amount), 0);
    const list = { name: "Accounts", widths: [28, 16, 16, 16, 16, 14], rows: [...top("Other accounts", day), ["Name", "Mobile", "Given", "Received", "Balance", "Last entry"].map(B),
      ...K.map(a => { const last = [...a.entries].sort((x, y) => String(y.date).localeCompare(String(x.date)))[0];
        return [a.name, a.mobile || "—", M(a.entries.filter(e => e.type === "gave").reduce((t, e) => t + e.amount, 0)), M(a.entries.filter(e => e.type === "got").reduce((t, e) => t + e.amount, 0)), MB(bal(a)), last ? rDate(last.date) : "—"]; })] };
    const each = K.filter(a => a.entries.length).map(a => hist(a.name, { title: `Mam & Mam Overseas Ltd. · ${a.name}`, sub: [a.mobile, a.note].filter(Boolean).join(" · "), kind: "ACCOUNT STATEMENT", heads: ["Given", "Received"], times: true, plain: true },
      a.entries.map(e => ({ id: e.id, date: e.date, at: e.at, details: e.desc || (e.type === "gave" ? "Given" : "Received"), ref: e.ref, rate: way(e.method), debit: e.type === "gave" ? e.amount : 0, credit: e.type === "got" ? e.amount : 0 })), day));
    await put("Other accounts", [list, ...each]); }

  /* ---------- Passport Delivery List: one sheet per month, as the month view's Excel ---------- */
  { const all = (S.clearances || []).filter(c => c.card?.sentAt).map(c => { const p = clPerson(c);
      return { at: c.card.sentAt, d: dhakaDay(c.card.sentAt), name: p.name || "", passport: String(p.passport || "").toUpperCase(), country: c.country || "", ic: c.icNo || c.ref || "", agent: p.via || "", fee: Number(c.card.fee || 0) }; })
      .sort((a, b) => a.at.localeCompare(b.at));
    const months = [...new Set(all.map(r => r.d.slice(0, 7)))].sort().reverse(), head = ["SL", "Date", "Name", "Passport Number", "Country", "IC Number", "Agent Name", "Card fee (BDT)"];
    const sheets = months.map(m => { const rows = all.filter(r => r.d.slice(0, 7) === m), total = rows.reduce((t, r) => t + r.fee, 0);
      const byC = Object.entries(rows.reduce((o, r) => { const k = r.country || "—"; o[k] = o[k] || { n: 0, fee: 0 }; o[k].n++; o[k].fee += r.fee; return o; }, {})).sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]));
      return { name: monthName(m), widths: [6, 12, 28, 16, 14, 26, 26, 16], rows: [[{ v: "Mam & Mam Overseas Ltd. · Passport Delivery List", s: 3 }], [monthName(m)], [],
        [B("Cards sent by country")], ...byC.map(([k, v]) => [k, v.n, M(v.fee)]), [B("Total"), B(rows.length), MB(total)], [], head.map(B),
        ...rows.map((r, i) => [i + 1, r.d.split("-").reverse().join("-"), r.name, r.passport, r.country, r.ic, r.agent, M(r.fee)]), ["", "", "", "", "", "", B("Total Amount"), MB(total)]] }; });
    await put("Passport Delivery List", sheets.length ? sheets : [{ name: "Passport delivery", rows: [...top("Passport Delivery List", day), ["No clearance card was sent yet."]] }]); }

  /* ---------- Due Amount List ---------- */
  { const list = dueAgents().sort((x, y) => y.due - x.due), total = list.reduce((t, a) => t + a.due, 0);
    const last = a => (S.dueReceipts || []).find(x => (a.k === "reg" ? x.agentId === a.id : x.book === a.id));
    await put("Due Amount List", [{ name: "Due Amount List", widths: [6, 28, 24, 16, 28, 16, 30], rows: [...top("Due Amount List", day, "Agents who owe the office now."),
      ["SL", "Agent Name", "Full Name", "Mobile Number", "Email Address", "Due (BDT)", "Last due receipt"].map(B),
      ...list.map((a, i) => { const l = last(a); return [i + 1, a.name, a.fullName || "—", a.mobile || "—", a.email || "—", M(a.due), l ? `${l.no} · ${rDate(l.date)}${l.mailed ? " · emailed" : ""}` : "None"]; }),
      ["", "", "", "", B("Total"), MB(total)]] }]); }

  /* ---------- Salary accounts: the list, then each person's salary history ---------- */
  { const people = team(), month = day.slice(0, 7), live = l => l.filter(done);
    const list = { name: "Salary accounts", widths: [26, 18, 28, 16, 18, 16], rows: [...top("Salary accounts", day), ["Name", "Designation", "Email", "Monthly salary", `Paid for ${monthName(month)}`, "Total paid"].map(B),
      ...people.map(p => { const pays = live(SAL().pays.filter(y => y.uid === p.id)), cur = pays.filter(y => y.month === month).reduce((t, y) => t + y.paid, 0);
        return [p.name, titleOf(p), p.email || "", SAL().profiles[p.id]?.monthly ? M(SAL().profiles[p.id].monthly) : "—", cur ? M(cur) : "Not paid", MB(pays.reduce((t, y) => t + y.paid, 0))]; })] };
    const each = people.map(x => { const rows = SAL().pays.filter(p => p.uid === x.id && !p.void).map(p => ({ id: p.id, date: p.date, details: `Salary ${monthName(p.month)} (${p.no})`, ref: p.ref, rate: way(p.method, p.channel), debit: p.net, credit: p.paid, pending: p.status !== "received" }));
      return rows.length ? hist(x.name, { title: x.name, sub: [titleOf(x), x.email].filter(Boolean).join(" · "), kind: "SALARY ACCOUNT", heads: ["Salary (net)", "Paid"], balText: b => (b > 0 ? "Still to pay" : b < 0 ? "Paid in advance" : "All paid") }, rows, day) : null; }).filter(Boolean);
    await put("Salary accounts", [list, ...each]); }

  /* ---------- Statements: every issued statement, and the newest ones in full ---------- */
  { const L = extra.statements || [], end = x => (x.cash ? "Balance" : x.kind === "staff" ? (x.balance > 0 ? "Still to pay" : x.balance < 0 ? "Paid in advance" : "All paid") : balWord(x.balance));
    const list = { name: "Issued statements", widths: [16, 18, 30, 12, 22, 16, 16, 22, 22, 26], rows: [...top("Statements · issued", day),
      ["Statement No.", "Issued", "Account", "Type", "Period", "Debit / money in", "Credit / money out", "Balance", "Issued by", "Emailed to"].map(B),
      ...L.map(x => [x.no, `${sdate(x.at.slice(0, 10))}`, x.title, x.label || x.kind, `${x.from ? sdate(x.from) : "Start"} – ${sdate(x.to || x.at.slice(0, 10))}`, M(x.debit), M(x.credit), `${end(x)} ${amt(x.cash ? x.balance : Math.abs(x.balance))}`, x.issuedBy || "", x.mailed?.to || ""])] };
    const each = L.slice(0, 150).map(x => statementSheet({ title: x.title, sub: x.sub, kind: `${x.label || "STATEMENT"} · ${x.no}`, cash: x.cash, heads: x.heads, from: x.from, to: x.to || x.at.slice(0, 10), calc: { rows: x.rows || [], debit: x.debit, credit: x.credit, balance: x.balance }, ...(x.kind === "staff" ? { balText: b => (b > 0 ? "Still to pay" : b < 0 ? "Paid in advance" : "All paid") } : {}) }, x.no));
    await put("Statements", [list, ...each]); }

  return out;
}
