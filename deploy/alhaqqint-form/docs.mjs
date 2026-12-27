// Travellers' passport and visa copies, and the tickets sent back to them. Kept encrypted in the service's private folder, never in the web
// folder; only a signed-in panel can open one. A copy that never became part of a booking is deleted after a day.
import crypto from "node:crypto"; import fs from "node:fs"; import path from "node:path"; import { DIR } from "./store.mjs";
const TMP = path.join(DIR, "docs", "new"), KEEP = path.join(DIR, "docs", "kept"), HOUR = 36e5, ID = /^[a-f0-9]{32}$/; for (const d of [TMP, KEEP]) fs.mkdirSync(d, { recursive: true, mode: 0o700 });
const KF = path.join(DIR, "docs.key"); if (!fs.existsSync(KF)) fs.writeFileSync(KF, crypto.randomBytes(32), { mode: 0o600 }); const KEY = fs.readFileSync(KF);
const TYPES = [["application/pdf", b => b.toString("latin1", 0, 5) === "%PDF-"], ["image/jpeg", b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff], ["image/webp", b => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP"]];
export const MAX = 2.5 * 1024 * 1024;
export function decode(data) { const m = /^data:[\w/+.-]*;base64,([A-Za-z0-9+/]+=*)$/.exec(String(data || "")), b = m && Buffer.from(m[1], "base64"); if (!b || b.length < 100 || b.length > MAX) return null; const t = TYPES.findIndex(x => x[1](b)); return t < 0 ? null : { t, b }; }
function put(dir, f) { const id = crypto.randomBytes(16).toString("hex"), iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", KEY, iv), x = Buffer.concat([c.update(f.b), c.final()]); fs.writeFileSync(path.join(dir, id), Buffer.concat([Buffer.from([f.t]), iv, c.getAuthTag(), x]), { mode: 0o600 }); return id; }
export const keepDoc = f => put(KEEP, f);
export function openDoc(id) { if (!ID.test(id)) return null; try { const r = fs.readFileSync(path.join(KEEP, id)), d = crypto.createDecipheriv("aes-256-gcm", KEY, r.subarray(1, 13)); d.setAuthTag(r.subarray(13, 29)); return { type: TYPES[r[0]][0], body: Buffer.concat([d.update(r.subarray(29)), d.final()]) }; } catch { return null; } }
export const waiting = id => ID.test(id) && fs.existsSync(path.join(TMP, id)), claim = id => fs.renameSync(path.join(TMP, id), path.join(KEEP, id));
export const drop = ids => { for (const id of ids) if (ID.test(id)) fs.rmSync(path.join(KEEP, id), { force: true }); };
export function sweep() { for (const f of fs.readdirSync(TMP)) try { const p = path.join(TMP, f); if (Date.now() - fs.statSync(p).mtimeMs > 24 * HOUR) fs.rmSync(p); } catch { /* next time */ } }

const sent = new Map(); // 40 an hour from one address (nine travellers, two copies each, twice), 300 in total, and at most 400 waiting
export function upload(d, ip) {
  const t = Date.now(); for (const [k, v] of sent) { const r = v.filter(x => t - x < HOUR); r.length ? sent.set(k, r) : sent.delete(k); }
  const mine = sent.get(ip) || []; if (mine.length >= 40 || [...sent.values()].flat().length >= 300 || fs.readdirSync(TMP).length >= 400) return [429, { ok: false, why: "limit" }]; sent.set(ip, [...mine, t]);
  const f = decode(d.data); return f ? [200, { ok: true, id: put(TMP, f) }] : [400, { ok: false, why: "file" }];
}
