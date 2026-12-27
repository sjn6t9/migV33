// Small JSON files in the service's private folder (STATE_DIRECTORY, readable by this service alone), each written whole and then swapped in.
import fs from "node:fs"; import path from "node:path";
export const DIR = process.env.STATE_DIRECTORY || "/tmp";
export const read = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); } catch { return d; } };
export const write = (f, v) => { const p = path.join(DIR, f); fs.writeFileSync(p + ".new", JSON.stringify(v), { mode: 0o600 }); fs.renameSync(p + ".new", p); };
