// The open jobs of AL-HAQQ OVERSEAS (RL 2584) for the Visa window: read from www.aho.bd, where they are posted. Asked again after 10 minutes;
// while www.aho.bd does not answer, the last list stays in use for up to 3 days.
import { read, write } from "./store.mjs";
const SITE = process.env.AHO_URL || "https://www.aho.bd", FILE = "jobs.json", MIN = 6e4; let kept = read(FILE, null), tried = 0, wait = null; const pics = new Map();
const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, n), num = v => Math.max(0, Number(v) || 0);
async function fresh() {
  const r = await fetch(SITE + "/api/state", { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error("HTTP " + r.status); const s = await r.json(); if (!Array.isArray(s.jobs)) throw new Error("no jobs in the answer");
  const photo = t => { const k = t.toLowerCase(), P = s.profPhotos || {}, id = P[k] || Object.entries(P).find(([n]) => n && k.includes(n))?.[1]; return /^[a-z0-9]{6,40}$/i.test(id || "") ? id : ""; };
  const list = s.jobs.filter(j => /^[a-z0-9]{4,40}$/i.test(j?.id || "") && j.title).slice(0, 200).map(j => ({ id: j.id, title: txt(j.title, 100), cat: txt(j.category, 60), country: txt(j.country, 60), city: txt(j.city, 60), min: num(j.salaryMin), max: num(j.salaryMax), cur: /^[A-Z]{3}$/.test(j.currency) ? j.currency : "", hour: j.period === "hour",
    bdt: num(j.salaryMin) * num(s.settings?.rates?.[j.currency]), type: txt(j.type, 30), years: num(j.contract), exp: num(j.experience), seats: num(j.vacancies), age: txt(j.age, 20), until: /^\d{4}-\d\d-\d\d/.test(j.deadline || "") ? j.deadline.slice(0, 10) : "", has: (Array.isArray(j.benefits) ? j.benefits : []).slice(0, 8).map(b => txt(b, 40)), about: txt(j.description, 4000), need: txt(j.requirements, 4000), tag: ["urgent", "new", "upcoming"].includes(j.label) ? j.label : "", at: txt(j.created, 30), pic: photo(j.title) }))
    .sort((a, b) => (b.tag === "urgent") - (a.tag === "urgent") || b.at.localeCompare(a.at));
  kept = { at: Date.now(), list }; try { write(FILE, kept); } catch { /* kept in memory */ }
}
export async function jobs() {
  if (Date.now() - (kept?.at || 0) > 10 * MIN && Date.now() - tried > MIN) { tried = Date.now(); wait = fresh().catch(e => console.error("jobs:", e.message)).finally(() => wait = null); }
  if (wait && (!kept || Date.now() - kept.at > 60 * MIN)) await wait;
  return kept && Date.now() - kept.at < 3 * 1440 * MIN ? [200, { ok: true, list: kept.list }] : [503, { ok: false }];
}
// a job's photo, only for jobs in the list; PNG files are not passed on
export async function photo(id) {
  if (!kept?.list.some(j => j.pic === id)) return null; if (pics.has(id)) return pics.get(id);
  const r = await fetch(`${SITE}/api/files/${id}`, { signal: AbortSignal.timeout(20000) }), type = (r.headers.get("content-type") || "").split(";")[0]; if (!r.ok) return null;
  const v = /^image\/(webp|jpeg|avif)$/.test(type) && Number(r.headers.get("content-length") || 0) < 3e6 ? { type, body: Buffer.from(await r.arrayBuffer()) } : null; if (pics.size > 40) pics.delete(pics.keys().next().value); pics.set(id, v); return v;
}
