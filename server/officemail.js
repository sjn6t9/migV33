// The office's own mailbox (info@<domain>) inside the admin panel: read it over IMAP, send over SMTP (a copy goes to the
// Sent folder), like a webmail. Uses the `imapflow`, `mailparser` and `nodemailer` packages (installed with the app).
// One IMAP connection is kept open and shared; every folder operation takes the folder's lock.
let IF = null, PARSE = null, NM = null, COMPOSER = null;
async function libs() {
  if (!IF) IF = (await import("imapflow")).ImapFlow;
  if (!PARSE) PARSE = (await import("mailparser")).simpleParser;
  if (!NM) NM = (await import("nodemailer")).default;
  if (!COMPOSER) COMPOSER = (await import("nodemailer/lib/mail-composer/index.js")).default;
}
const addr = a => (a || []).map(x => ({ name: x.name || "", address: x.address || "" }));
const parsedAddr = a => (a?.value || []).map(x => ({ name: x.name || "", address: x.address || "" }));

export function officeMail(getConf, onError = () => {}) {
  let client = null, connecting = null;
  const conf = () => { const c = getConf(); if (!c?.user || !c?.pass || !c?.host) { const e = new Error("The office mailbox is not connected yet."); e.code = 400; throw e; } return c; };
  async function conn() {
    await libs(); const c = conf();
    if (client?.usable) return client;
    if (connecting) return connecting;
    connecting = (async () => {
      const port = Number(c.port) || 993;
      const cl = new IF({ host: c.host, port, secure: port !== 143, auth: { user: c.user, pass: c.pass }, logger: false, tls: { rejectUnauthorized: false, servername: c.host }, socketTimeout: 5 * 60e3, disableAutoIdle: true });
      cl.on("error", e => onError(e)); cl.on("close", () => { if (client === cl) client = null; });
      await cl.connect(); client = cl; return cl;
    })();
    try { return await connecting; } finally { connecting = null; }
  }
  const reset = () => { try { client?.close(); } catch {} client = null; };
  async function box(path, fn) {
    let cl;
    try { cl = await conn(); } catch (e) { reset(); throw friendly(e); }
    const lock = await cl.getMailboxLock(path || "INBOX").catch(e => { throw friendly(e); });
    try { return await fn(cl); } catch (e) { if (/closed|ECONNRESET|socket|timeout/i.test(e.message)) reset(); throw friendly(e); } finally { lock.release(); }
  }
  function friendly(e) {
    const m = String(e?.responseText || e?.message || e);
    const x = new Error(/AUTHENTICATIONFAILED|Invalid credentials|auth/i.test(m) ? "The mailbox did not accept the email address or password." : /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EHOSTUNREACH/i.test(m) ? `The mail server could not be reached (${m.slice(0, 80)}).` : m.slice(0, 200));
    x.code = e?.code === 400 ? 400 : 502; return x;
  }

  async function folders() {
    let cl; try { cl = await conn(); } catch (e) { reset(); throw friendly(e); }
    const L = await cl.list({ statusQuery: { unseen: true, messages: true } }).catch(e => { throw friendly(e); });
    const ORDER = ["\\Inbox", "\\Sent", "\\Drafts", "\\Junk", "\\Trash", "\\Archive"];
    const ib = await unseen().catch(() => null);
    for (const f of L) if (f.path === "INBOX" && ib != null && f.status) f.status.unseen = ib;
    return L.filter(f => !f.flags?.has?.("\\Noselect")).map(f => ({ path: f.path, name: f.path === "INBOX" ? "Inbox" : f.name, use: f.path === "INBOX" ? "\\Inbox" : f.specialUse || "", unseen: f.status?.unseen || 0, total: f.status?.messages || 0 }))
      .sort((a, b) => ((ORDER.indexOf(a.use) + 1 || 99) - (ORDER.indexOf(b.use) + 1 || 99)) || a.name.localeCompare(b.name));
  }
  async function specialPath(use, fallback) { const F = await folders(); return (F.find(f => f.use === use) || F.find(f => f.name.toLowerCase() === fallback.toLowerCase()))?.path || fallback; }

  async function list(path = "INBOX", { before = 0, q = "", size = 30 } = {}) {
    return box(path, async cl => {
      const query = q ? { or: [{ from: q }, { to: q }, { subject: q }, { body: q }] } : { all: true };
      let uids = (await cl.search(query, { uid: true })) || [];
      uids = uids.sort((a, b) => b - a); if (before) uids = uids.filter(u => u < before);
      const page = uids.slice(0, size), out = [];
      if (page.length) for await (const m of cl.fetch(page.join(","), { uid: true, envelope: true, flags: true, internalDate: true, size: true, bodyStructure: true }, { uid: true })) {
        const att = JSON.stringify(m.bodyStructure || {}).includes('"disposition":"attachment"');
        out.push({ uid: m.uid, subject: m.envelope?.subject || "(no subject)", from: addr(m.envelope?.from), to: addr(m.envelope?.to), date: (m.envelope?.date || m.internalDate || new Date()).toISOString(),
          seen: m.flags?.has("\\Seen") || false, flagged: m.flags?.has("\\Flagged") || false, answered: m.flags?.has("\\Answered") || false, att, size: m.size || 0 });
      }
      out.sort((a, b) => b.uid - a.uid);
      return { items: out, more: uids.length > size, total: uids.length };
    });
  }
  const cache = new Map(); // the last messages opened, for their attachments
  async function parsed(path, uid) {
    const k = `${path}\n${uid}`;
    if (cache.has(k)) { await box(path, cl => cl.messageFlagsAdd(String(uid), ["\\Seen"], { uid: true })).catch(() => {}); return cache.get(k); } // opened again: read
    const m = await box(path, async cl => { const r = await cl.fetchOne(String(uid), { source: true, flags: true }, { uid: true }); if (!r) { const e = new Error("This email is not in the folder any more."); e.code = 404; throw e; }
      await cl.messageFlagsAdd(String(uid), ["\\Seen"], { uid: true }).catch(() => {}); return r; });
    const p = await PARSE(m.source, { skipImageLinks: true });
    cache.set(k, p); if (cache.size > 20) cache.delete(cache.keys().next().value);
    return p;
  }
  async function get(path, uid) {
    const p = await parsed(path, uid);
    // pictures inside the email (cid:) are shown from the attachment link
    let html = p.html || "";
    (p.attachments || []).forEach((a, i) => { if (a.cid && html) html = html.split(`cid:${a.cid}`).join(`/api/omail/att?f=${encodeURIComponent(path)}&u=${uid}&i=${i}&inline=1`); });
    return { uid, subject: p.subject || "(no subject)", from: parsedAddr(p.from), to: parsedAddr(p.to), cc: parsedAddr(p.cc), replyTo: parsedAddr(p.replyTo), date: (p.date || new Date()).toISOString(),
      messageId: p.messageId || "", references: [].concat(p.references || []), html, text: p.text || "",
      attachments: (p.attachments || []).map((a, i) => ({ i, name: a.filename || `attachment-${i + 1}`, type: a.contentType || "application/octet-stream", size: a.size || a.content?.length || 0, inline: !!(a.cid && html.includes(`&i=${i}&`)) })) };
  }
  async function attachment(path, uid, i) { const p = await parsed(path, uid), a = p.attachments?.[i]; if (!a) { const e = new Error("Attachment not found."); e.code = 404; throw e; } return { name: a.filename || `attachment-${i + 1}`, type: a.contentType || "application/octet-stream", data: a.content }; }
  async function flag(path, uid, set) {
    return box(path, async cl => {
      for (const [f, on] of [["\\Seen", set.seen], ["\\Flagged", set.flagged]]) if (on === true) await cl.messageFlagsAdd(String(uid), [f], { uid: true }); else if (on === false) await cl.messageFlagsRemove(String(uid), [f], { uid: true });
      return true;
    });
  }
  async function move(path, uid, to) {
    const dest = to === "trash" ? await specialPath("\\Trash", "Trash") : to === "junk" ? await specialPath("\\Junk", "Junk") : to === "inbox" ? "INBOX" : to;
    return box(path, async cl => {
      if (path === dest) { await cl.messageDelete(String(uid), { uid: true }); return "deleted"; } // already in the Trash: delete for good
      await cl.messageMove(String(uid), dest, { uid: true }); return dest;
    });
  }
  async function send(mail) {
    await libs(); const c = conf();
    const port = Number(c.smtpPort) || 465;
    const t = NM.createTransport({ host: c.smtpHost || c.host, port, secure: port === 465, auth: { user: c.user, pass: c.pass }, tls: { rejectUnauthorized: false, servername: c.smtpHost || c.host }, connectionTimeout: 20000 });
    const info = await t.sendMail(mail).catch(e => { const x = new Error(`The email was not sent: ${String(e.response || e.message).slice(0, 200)}`); x.code = 502; throw x; });
    // a copy in Sent, as the mail server does not keep one for mail sent this way
    try { const raw = await new COMPOSER({ ...mail, messageId: info.messageId }).compile().build(); const sent = await specialPath("\\Sent", "Sent"); const cl = await conn(); await cl.append(sent, raw, ["\\Seen"]); } catch (e) { onError(e); }
    if (mail.answer) try { await box(mail.answer.path, cl => cl.messageFlagsAdd(String(mail.answer.uid), ["\\Answered"], { uid: true })); } catch {}
    return info.messageId;
  }
  /* new mail in the Inbox since the last look (uid above `after`) */
  async function fresh(after) {
    return box("INBOX", async cl => {
      await cl.noop().catch(() => {}); const all = (await cl.search({ all: true }, { uid: true })) || [];
      const next = Math.max(cl.mailbox.uidNext || 0, all.length ? Math.max(...all) + 1 : 0); if (!after) return { next, items: [] };
      if (next <= after + 1) return { next, items: [] };
      const out = [];
      for await (const m of cl.fetch(`${after + 1}:*`, { uid: true, envelope: true, flags: true }, { uid: true })) if (m.uid > after && !m.flags?.has("\\Seen")) out.push({ uid: m.uid, subject: m.envelope?.subject || "(no subject)", from: addr(m.envelope?.from)[0] || {} });
      return { next, items: out.slice(-10) };
    });
  }
  /* how many emails in the Inbox are not read yet (asked of the Inbox itself, not a cached count) */
  async function unseen() { return box("INBOX", async cl => { await cl.noop().catch(() => {}); return ((await cl.search({ seen: false }, { uid: true })) || []).length; }); }
  async function test() { reset(); const F = await folders(); return F; }
  /* live: a second connection waits on the Inbox (IMAP IDLE); the mail server tells it at once when an email arrives */
  let W = null, wTimer = null, wOn = null, wTries = 0;
  function stopWatch() { clearTimeout(wTimer); wTimer = null; const w = W; W = null; try { w?.close(); } catch {} }
  function watch(onNew) {
    wOn = onNew || wOn; stopWatch();
    const again = () => { if (W) return; clearTimeout(wTimer); wTimer = setTimeout(() => watch(), Math.min(5 * 60e3, 5e3 * 2 ** Math.min(wTries++, 6))); wTimer.unref?.(); };
    (async () => {
      await libs(); const c = getConf(); if (!c?.user || !c?.pass || !c?.host) return;
      const port = Number(c.port) || 993;
      const cl = new IF({ host: c.host, port, secure: port !== 143, auth: { user: c.user, pass: c.pass }, logger: false, tls: { rejectUnauthorized: false, servername: c.host }, maxIdleTime: 20 * 60e3 });
      cl.on("error", e => onError(e)); cl.on("close", () => { if (W === cl) { W = null; again(); } });
      cl.on("exists", () => { try { wOn?.(); } catch {} });
      await cl.connect(); await cl.mailboxOpen("INBOX"); W = cl; wTries = 0; cl.idle().catch(() => {}); // wait for news (imapflow goes back to waiting by itself)
    })().catch(e => { onError(e); again(); });
  }
  return { folders, list, get, attachment, flag, move, send, fresh, test, reset, watch, stopWatch, unseen };
}
