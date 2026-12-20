// Shared back office of MAM & MAM OVERSEAS and AL-HAQQ OVERSEAS (the same file in both programs).
//
// With SHARED_DIR set, the agents, staff, BMET clearances, the agents' accounts (ledger), money receipts, statements,
// salaries, office accounts and the staff day (attendance, prayer, XP) live in SHARED_DIR/shared.json, which both
// programs read and write; uploaded files go to SHARED_DIR/files. Everything else (website, jobs, job seekers,
// employers, settings, the agency's own logins to RAIMS / WFTT) stays in each program's own db.json.
// Without SHARED_DIR nothing changes.
//
// How two programs share one file safely:
// • before each request a program reloads the shared part if the file changed (cheap: one stat call);
// • when it saves, it takes a lock file, and if the other program wrote in the meantime it merges both changes entry
//   by entry (three-way: what it loaded, its own version, the file now). Different entries never overwrite each other;
//   if both changed the same entry, the later save wins; counters take the higher number.
// • every new entry is tagged with the agency that made it (agency: "mam" | "aho").
import fs from "node:fs";
import path from "node:path";

// whole keys of the database that are shared
export const SHARED_KEYS = ["clearances", "workers", "ledger", "passports", "visa", "tickets", "agentBook", "agBooks", "agentLog", "staffLog",
  "khata", "mr", "dueReceipts", "salary", "statements", "personal", "notifications", "attendance", "salah", "salahNo", "salahText",
  "officeJamaat", "xpCarry", "manualWork", "clSeq", "clDescFix", "preEcWatch", "suspendNotes", "files", "brands"];
// users: these roles are shared (one login for both agencies); job seekers and employers stay with their website
export const SHARED_ROLES = new Set(["admin", "staff", "agent"]);
// fields of a shared ID that stay with each agency: the link to that agency's Expert Team profile (name photo and
// designation shown on cards, receipts and slips) and the plain title. In the book they live in user.local[agency].
const LOCAL_USER_KEYS = ["memberId", "title"];
function toShared(u, ag) {
  const c = { ...u }, L = {};
  for (const k of LOCAL_USER_KEYS) if (k in c) { L[k] = c[k]; delete c[k]; }
  c.local = { ...(isObj(u.local) ? u.local : {}), [ag]: L };
  return c;
}
function fromShared(u, ag) {
  const L = isObj(u.local) && isObj(u.local[ag]) ? u.local[ag] : {};
  for (const k of LOCAL_USER_KEYS) { if (L[k] !== undefined && L[k] !== null) u[k] = L[k]; else delete u[k]; }
}
// office: these parts are shared; the rest (the agency's own leaders) is not
export const OFFICE_KEYS = ["entries", "delegates", "from"];

const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const hasIds = a => Array.isArray(a) && a.length > 0 && a.every(x => isObj(x) && typeof x.id === "string");

/** three-way merge: b = what we loaded, o = ours now, t = the file now */
export function merge3(b, o, t) {
  if (same(o, b)) return t;
  if (same(t, b)) return o;
  if (same(o, t)) return o;
  if (o === undefined || t === undefined) return o === undefined ? (same(t, b) ? undefined : t) : (same(o, b) ? undefined : o);
  if (typeof o === "number" && typeof t === "number") return Math.max(o, t);   // counters (receipt numbers…)
  if (isObj(o) && isObj(t)) {
    const out = {}, bb = isObj(b) ? b : {};
    for (const k of new Set([...Object.keys(t), ...Object.keys(o)])) { const v = merge3(bb[k], o[k], t[k]); if (v !== undefined) out[k] = v; }
    return out;
  }
  if (Array.isArray(o) && Array.isArray(t) && (hasIds(o) || hasIds(t)) && [...o, ...t].every(x => isObj(x) && typeof x.id === "string")) {
    const bm = new Map((Array.isArray(b) ? b : []).filter(x => isObj(x) && x.id).map(x => [x.id, x]));
    const om = new Map(o.map(x => [x.id, x])), tm = new Map(t.map(x => [x.id, x]));
    const order = [...t.map(x => x.id), ...o.map(x => x.id).filter(id => !tm.has(id))];
    const out = [];
    for (const id of order) { const v = merge3(bm.get(id), om.get(id), tm.get(id)); if (v !== undefined) out.push(v); }
    return out;
  }
  return o;   // the same value changed on both sides: the later save (ours) wins
}

/** make `cur` equal to `next` while keeping the same objects (a request still working on an entry keeps a live reference) */
export function syncInto(cur, next) {
  if (Array.isArray(cur) && Array.isArray(next)) {
    const byId = new Map(cur.filter(x => isObj(x) && typeof x.id === "string").map(x => [x.id, x]));
    const out = next.map(x => { const c = isObj(x) && typeof x.id === "string" ? byId.get(x.id) : undefined; return c ? syncInto(c, x) : x; });
    cur.length = 0; cur.push(...out); return cur;
  }
  if (isObj(cur) && isObj(next)) {
    for (const k of Object.keys(cur)) if (!(k in next)) delete cur[k];
    for (const [k, v] of Object.entries(next)) cur[k] = (isObj(cur[k]) && isObj(v)) || (Array.isArray(cur[k]) && Array.isArray(v)) ? syncInto(cur[k], v) : v;
    return cur;
  }
  return next;
}

export function createShared({ dir, agency, getDb, bump, log = console }) {
  const FILE = path.join(dir, "shared.json"), LOCK = path.join(dir, "shared.lock");
  let baseText = "", baseObj = null, lastM = 0;
  const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

  function part(db) {
    const S = {};
    for (const k of SHARED_KEYS) if (db[k] !== undefined) S[k] = db[k];
    S.users = (db.users || []).filter(u => SHARED_ROLES.has(u.role)).map(u => toShared(u, agency));
    S.office = {}; for (const k of OFFICE_KEYS) if (db.office?.[k] !== undefined) S.office[k] = db.office[k];
    return S;
  }
  function apply(db, S) {
    for (const k of SHARED_KEYS) { if (S[k] !== undefined) db[k] = db[k] !== undefined ? syncInto(db[k], S[k]) : S[k]; }
    const local = (db.users || []).filter(u => !SHARED_ROLES.has(u.role));
    const ids = new Set((S.users || []).map(u => u.id));
    db.users = syncInto(db.users || [], [...(S.users || []), ...local.filter(u => !ids.has(u.id))]);
    for (const u of db.users) if (ids.has(u.id)) fromShared(u, agency);
    if (!db.office) db.office = {};
    for (const k of OFFICE_KEYS) { if (S.office?.[k] !== undefined) db.office[k] = db.office[k] !== undefined ? syncInto(db.office[k], S.office[k]) : S.office[k]; else delete db.office[k]; }
  }
  // new entries (ids not in what we loaded) get the agency that made them
  function tag(S) {
    const known = new Set(); const walkIds = v => { for (const x of v || []) if (isObj(x) && x.id) known.add(x.id); };
    const lists = obj => { const out = []; for (const v of Object.values(obj || {})) { if (Array.isArray(v)) out.push(v); else if (isObj(v)) for (const w of Object.values(v)) if (Array.isArray(w)) out.push(w); } return out; };
    if (baseObj) for (const a of lists(baseObj)) walkIds(a);
    for (const a of lists(S)) for (const x of a) if (isObj(x) && typeof x.id === "string" && !x.agency && !known.has(x.id) && !(x.size && x.mime)) x.agency = agency;
  }
  function lock() {
    for (let i = 0; i < 400; i++) {
      try { fs.closeSync(fs.openSync(LOCK, "wx")); return true; } catch (e) {
        if (e.code !== "EEXIST") throw e;
        try { if (Date.now() - fs.statSync(LOCK).mtimeMs > 15000) fs.unlinkSync(LOCK); } catch {}
        sleep(15);
      }
    }
    throw new Error("The shared accounts book is busy. Please try again.");
  }
  const unlock = () => { try { fs.unlinkSync(LOCK); } catch {} };
  function write(text) { const tmp = `${FILE}.${process.pid}.tmp`; fs.writeFileSync(tmp, text, { mode: 0o664 }); fs.renameSync(tmp, FILE); lastM = fs.statSync(FILE).mtimeMs; }

  /** load the shared part if the other program changed it */
  function refresh(force) {
    let st; try { st = fs.statSync(FILE); } catch { return false; }
    if (!force && st.mtimeMs === lastM) return false;
    const text = fs.readFileSync(FILE, "utf8"); if (!force && text === baseText) { lastM = st.mtimeMs; return false; }
    const S = JSON.parse(text); apply(getDb(), S); baseText = text; baseObj = JSON.parse(text); lastM = st.mtimeMs; bump?.();
    return true;
  }
  /** write our shared part (merging with the other program's changes) */
  function persist() {
    const db = getDb(); tag(part(db)); const ours = JSON.parse(JSON.stringify(part(db)));
    lock();
    try {
      let now = ""; try { now = fs.readFileSync(FILE, "utf8"); } catch {}
      let out = ours;
      if (now && now !== baseText) { out = merge3(baseObj || {}, ours, JSON.parse(now)); log.log?.("[shared] merged changes from the other agency's program"); }
      const text = JSON.stringify(out);
      if (text !== now) write(text);
      if (out !== ours) apply(db, out);
      baseText = text; baseObj = JSON.parse(text);
    } finally { unlock(); }
  }
  /** start: take the file (made by the setup script), or create it from this database */
  function start() {
    fs.mkdirSync(path.join(dir, "files"), { recursive: true });
    if (fs.existsSync(FILE)) refresh(true);
    else { lock(); try { if (!fs.existsSync(FILE)) { const text = JSON.stringify(part(getDb())); write(text); baseText = text; baseObj = JSON.parse(text); } } finally { unlock(); } refresh(true); }
  }
  return { start, refresh, persist, filesDir: path.join(dir, "files"), agency };
}

/** the first shared book, made once by the setup script from both databases: MAM's entries win where the same entry is in
 *  both (the AHO copies of MAM's agents and staff), AHO's own entries come in tagged agency: "aho" */
export function initialShared(mamDb, ahoDb) {
  const holder = db => ({ users: [], office: {}, ...db });
  const pick = db => { const S = {}; for (const k of SHARED_KEYS) if (db[k] !== undefined) S[k] = db[k];
    S.users = (db.users || []).filter(u => SHARED_ROLES.has(u.role)); S.office = {}; for (const k of OFFICE_KEYS) if (db.office?.[k] !== undefined) S.office[k] = db.office[k]; return S; };
  const M = JSON.parse(JSON.stringify(pick(holder(mamDb)))), A = JSON.parse(JSON.stringify(pick(holder(ahoDb))));
  M.users = M.users.map(u => toShared(u, "mam")); A.users = A.users.map(u => toShared(u, "aho")); // each keeps its own title
  const ids = new Set(); const each = (o, fn) => { for (const v of Object.values(o)) { if (Array.isArray(v)) v.forEach(fn); else if (isObj(v)) for (const w of Object.values(v)) if (Array.isArray(w)) w.forEach(fn); } };
  each(M, x => { if (isObj(x) && x.id) ids.add(x.id); });
  const nos = new Set(); each(M, x => { if (isObj(x) && typeof x.no === "string") nos.add(x.no); });
  each(A, x => { if (isObj(x) && typeof x.id === "string" && !ids.has(x.id) && !x.agency && !(x.size && x.mime)) {
    x.agency = "aho";
    if (typeof x.no === "string" && nos.has(x.no)) x.no = `AH-${x.no}`;   // an AHO receipt made before the shared book with a number MAM also used
  } });
  return merge3({}, M, A);
}
