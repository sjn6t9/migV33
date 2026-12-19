#!/bin/bash
# AL-HAQQ OVERSEAS panels (deploy/aho-portal.sh): one-time copy of MAM & MAM's admin/staff and agent IDs, so the same
# email/username + password signs in on the AL-HAQQ panels too. Only the accounts (with their photos/documents) are
# copied; MAM's clearances, money, files of candidates etc. are not. After the copy the two systems stay separate:
# a password changed or an ID added later on one side does not reach the other.
# Also sets the AL-HAQQ e-mail sender (info@aho.bd at the old aho.bd mail hosting); its password is typed by the admin
# in Settings > Email, never stored here.
# Run once, as root, by scripts/site-setup.cjs. Log: /var/log/mam-site-aho-portal-accounts.log (counts only).
set -uo pipefail
LOG=/var/log/mam-site-aho-portal-accounts.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
AENV=/etc/aho-portal.env; MENV=/etc/mam-overseas.env
# started in the same pass as deploy/aho-portal.sh: wait for it (up to 20 minutes)
for i in $(seq 1 120); do systemctl is-active -q mam-site-aho-portal || break; sleep 10; done
systemctl is-active -q mam-site-aho-portal && fail "the panels setup (deploy/aho-portal.sh) is still running; will try again on the next update"
[ -f "$AENV" ] && [ -d /opt/aho-portal ] || fail "AL-HAQQ panels not installed yet (deploy/aho-portal.sh); will try again on the next update"
ADATA=$(grep '^DATA_DIR=' "$AENV" | cut -d= -f2); ADATA=${ADATA:-/var/lib/aho-portal}
MDATA=$(grep '^DATA_DIR=' "$MENV" 2>/dev/null | cut -d= -f2); MDATA=${MDATA:-/var/lib/mam-overseas}
[ -f "$MDATA/db.json" ] || fail "MAM data not found ($MDATA/db.json)"
say "START"

say "1/3 e-mail sender"
for kv in SMTP_HOST=mail.aho.bd SMTP_PORT=465 SMTP_USER=info@aho.bd MAIL_FROM=info@aho.bd; do
  grep -q "^${kv%%=*}=" "$AENV" || echo "$kv" >> "$AENV"
done
chmod 600 "$AENV"

say "2/3 copy the IDs"
IMP="$ADATA/import"; rm -rf "$IMP"; mkdir -p "$IMP/files"
node - "$MDATA" "$IMP" <<'EOF' || fail "could not read the MAM IDs"
const fs = require("fs"), path = require("path");
const [mdata, imp] = process.argv.slice(2);
const mam = JSON.parse(fs.readFileSync(path.join(mdata, "db.json"), "utf8"));
const files = mam.files || {}, out = [], n = {};
const walk = (v, seen) => { if (!v || typeof v !== "object") return;
  if (typeof v.id === "string" && files[v.id]) seen.add(v.id);
  for (const k of Object.keys(v)) walk(v[k], seen); };
for (const u of mam.users || []) {
  if (!["admin", "staff", "agent"].includes(u.role) || u.status === "deleted") continue;
  const x = structuredClone(u); delete x.otpOk; delete x.verify; delete x.memberId; delete x.reset;
  const seen = new Set(); walk(x, seen); const fl = [];
  for (const fid of seen) { const src = path.join(mdata, "files", fid);
    if (/^[\w-]+$/.test(fid) && fs.existsSync(src)) { fs.copyFileSync(src, path.join(imp, "files", fid)); fl.push(files[fid]); } }
  out.push({ user: x, files: fl }); n[u.role] = (n[u.role] || 0) + 1;
}
fs.writeFileSync(path.join(imp, "accounts.json"), JSON.stringify({ from: "MAM & MAM", at: new Date().toISOString(), users: out }));
console.log("prepared: " + Object.entries(n).map(([k, v]) => `${v} ${k}`).join(", "));
EOF
chown -R ahoapp:ahoapp "$IMP"; chmod -R go-rwx "$IMP"

say "3/3 restart the AL-HAQQ panels (they take the IDs in on start)"
systemctl restart aho-portal
for i in $(seq 1 20); do sleep 2; ls "$IMP"/accounts.json.done-* >/dev/null 2>&1 && break; done
journalctl -u aho-portal -n 40 --no-pager | grep -E "Accounts copied|Account copy skipped" | tail -1
ls "$IMP"/accounts.json.done-* >/dev/null 2>&1 || fail "the panels did not take the IDs in (see journalctl -u aho-portal)"
rm -rf "$IMP"
touch /var/lib/mam-site/aho-portal-accounts.done
say "RESULT: done"
