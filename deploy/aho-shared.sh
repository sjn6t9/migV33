#!/bin/bash
# One back office for MAM & MAM OVERSEAS (admin.mamandmam.bd) and AL-HAQQ OVERSEAS (admin.aho.bd):
#   Payments & receipts, agent accounts, My Accounts, clearances and the admin/staff/agent IDs are kept in one shared
#   book, /var/lib/agency-shared/shared.json (server/shared.js). Both programs read and write it; every new entry is
#   tagged with the agency it was made in, and receipts/statements print that agency's name, licence, logo and colours.
#   AL-HAQQ numbers its papers AH-MR-…, AH-DR-…, AH-SP-…, AH-ST-…; MAM keeps MR-…, DR-…, SP-…, ST-….
# Also: AL-HAQQ admin/staff sign in with a code by email once a day per IP (like MAM), sent from noreply@aho.bd
# through this server's own mail service (deploy/mail.sh), signed with DKIM for aho.bd.
# Backups first; if either program does not come back, everything is put back.
# Run once, as root, by scripts/site-setup.cjs. Log: /var/log/mam-site-aho-shared.log
set -uo pipefail
LOG=/var/log/mam-site-aho-shared.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
MENV=/etc/mam-overseas.env; MSVC=mam-overseas; MAPP=/opt/mam-overseas
AENV=/etc/aho-portal.env;   ASVC=aho-portal;   AAPP=/opt/aho-portal
SH=/var/lib/agency-shared; GRP=agencyshare
VPS_IP=201.18.199.223

for i in $(seq 1 180); do
  busy=0; for u in mam-site-aho-portal mam-site-aho-portal-accounts mam-site-aho-portal-live mam-site-aho-portal-www; do systemctl is-active -q "$u" && busy=1; done
  [ $busy = 0 ] && break; sleep 10
done
sleep 30 # let the auto-updater finish its own restart of the MAM program
[ -f /var/lib/mam-site/aho-portal-www.done ] || fail "the AL-HAQQ portal is not fully set up yet; will try again on the next update"
[ -f "$MAPP/server/shared.js" ] || fail "MAM program has no shared book code yet"
# the AL-HAQQ program updates itself from its own branch every 2 minutes: wait for the shared book code there
for i in $(seq 1 60); do [ -f "$AAPP/server/shared.js" ] && break; sleep 10; done
[ -f "$AAPP/server/shared.js" ] || fail "AL-HAQQ program has no shared book code yet; will try again on the next update"
port() { grep '^PORT=' "$1" | cut -d= -f2; }
dat() { local d; d=$(grep '^DATA_DIR=' "$1" | cut -d= -f2); echo "${d:-$2}"; }
MPORT=$(port "$MENV"); APORT=$(port "$AENV")
MDATA=$(dat "$MENV" /var/lib/mam-overseas); ADATA=$(dat "$AENV" /var/lib/aho-portal)
if grep -q '^SHARED_DIR=' "$MENV" && grep -q '^SHARED_DIR=' "$AENV"; then say "already shared; nothing to do"; exit 0; fi
health() { curl -sf --max-time 10 "http://127.0.0.1:$1/api/health" >/dev/null; }
health "$MPORT" || fail "MAM program does not answer on $MPORT; nothing changed"
health "$APORT" || fail "AL-HAQQ program does not answer on $APORT; nothing changed"
say "START (MAM $MDATA on $MPORT, AL-HAQQ $ADATA on $APORT)"

say "1/6 backups"
STAMP=$(date +%Y%m%d-%H%M%S); BK=/var/backups/agency-shared-$STAMP; mkdir -p "$BK"; chmod 700 "$BK"
systemctl stop $MSVC $ASVC
cp -a "$MDATA/db.json" "$BK/mam-db.json" && cp -a "$ADATA/db.json" "$BK/aho-db.json" || { systemctl start $MSVC $ASVC; fail "could not back up the databases; nothing changed"; }
cp -a "$MENV" "$BK/mam.env"; cp -a "$AENV" "$BK/aho.env"
[ -f /etc/opendkim.conf ] && cp -a /etc/opendkim.conf "$BK/opendkim.conf"
ZONE=/etc/mam-dns/zones/aho.bd.json; [ -f "$ZONE" ] && cp -a "$ZONE" "$BK/aho.bd.json"
say "  saved in $BK"

restore() {
  say "RESTORING"
  systemctl stop $MSVC $ASVC
  cp -a "$BK/mam-db.json" "$MDATA/db.json"; cp -a "$BK/aho-db.json" "$ADATA/db.json"
  cp -a "$BK/mam.env" "$MENV"; cp -a "$BK/aho.env" "$AENV"
  [ -f "$BK/opendkim.conf" ] && { cp -a "$BK/opendkim.conf" /etc/opendkim.conf; systemctl restart opendkim; }
  [ -f "$BK/aho.bd.json" ] && { cp -a "$BK/aho.bd.json" "$ZONE"; systemctl restart mam-dns 2>/dev/null; }
  systemctl start $MSVC $ASVC; sleep 4
  health "$MPORT" && health "$APORT" && say "  both programs are back as before" || say "  check the programs by hand!"
}

say "2/6 shared folder and group"
getent group $GRP >/dev/null || groupadd --system $GRP
usermod -aG $GRP mamapp; usermod -aG $GRP ahoapp
mkdir -p "$SH/files"; chown -R mamapp:$GRP "$SH"; chmod 2770 "$SH" "$SH/files"

say "3/6 one shared book from both databases"
if [ ! -f "$SH/shared.json" ]; then
  node --input-type=module -e '
    import fs from "node:fs"; import { pathToFileURL } from "node:url";
    const [m, a, out, lib] = process.argv.slice(1);
    const { initialShared } = await import(pathToFileURL(lib).href);
    const S = initialShared(JSON.parse(fs.readFileSync(m, "utf8")), JSON.parse(fs.readFileSync(a, "utf8")));
    fs.writeFileSync(out + ".tmp", JSON.stringify(S)); fs.renameSync(out + ".tmp", out);
    const n = k => Array.isArray(S[k]) ? S[k].length : S[k] && typeof S[k] === "object" ? Object.keys(S[k]).length : 0;
    console.log(`  users ${S.users.length}, clearances ${n("clearances")}, ledger ${n("ledger")}, files ${n("files")}`);
  ' "$MDATA/db.json" "$ADATA/db.json" "$SH/shared.json" "$MAPP/server/shared.js" || { restore; fail "could not join the two books"; }
fi
for d in "$MDATA/files" "$ADATA/files"; do [ -d "$d" ] && cp -an "$d/." "$SH/files/"; done
say "  $(ls "$SH/files" | wc -l) file(s) in the shared folder"
chown -R mamapp:$GRP "$SH"; find "$SH" -type d -exec chmod 2770 {} +; find "$SH" -type f -exec chmod 660 {} +

say "4/6 AL-HAQQ sign-in codes from noreply@aho.bd"
setenv() { if grep -q "^$2=" "$1"; then sed -i "s#^$2=.*#$2=$3#" "$1"; else echo "$2=$3" >> "$1"; fi; }
delenv() { sed -i "/^$2=/d" "$1"; }
if systemctl is-active -q postfix && systemctl is-active -q opendkim && grep -q '^Domain' /etc/opendkim.conf; then
  # sign aho.bd mail with the same DKIM key as mamandmam.bd (published for both domains)
  grep -qE '^Domain[[:space:]].*aho\.bd' /etc/opendkim.conf || sed -i -E 's/^(Domain[[:space:]]+)(.*)$/\1\2,aho.bd/' /etc/opendkim.conf
  systemctl restart opendkim
  MAMDOM=$(grep -E '^Domain' /etc/opendkim.conf | awk '{print $2}' | cut -d, -f1)
  KEY=$(cat "/etc/mam-dns/dkim-$MAMDOM.txt" 2>/dev/null)
  if [ -f "$ZONE" ]; then
    node -e '
      const fs = require("fs"), [f, ip, key] = process.argv.slice(1); const z = JSON.parse(fs.readFileSync(f, "utf8"));
      z["@"] = z["@"] || [];
      const spf = z["@"].find(r => r[0] === "TXT" && /^v=spf1/i.test(r[1]));
      if (spf) { if (!spf[1].includes("ip4:" + ip)) spf[1] = spf[1].replace(/^v=spf1/i, "v=spf1 ip4:" + ip); }
      else z["@"].push(["TXT", `v=spf1 mx a:mail.aho.bd ip4:${ip} include:spf.web-hosting.com ~all`]);
      if (key) z["mail._domainkey"] = [["TXT", key]];
      if (!z._dmarc) z._dmarc = [["TXT", "v=DMARC1; p=none; adkim=r; aspf=r"]];
      fs.writeFileSync(f, JSON.stringify(z, null, 2) + "\n");
    ' "$ZONE" "$VPS_IP" "$KEY" && { chmod 644 "$ZONE"; systemctl restart mam-dns 2>/dev/null; say "  aho.bd: SPF + DKIM + DMARC records"; } || say "  could not update the aho.bd records"
  fi
  setenv "$AENV" SMTP_LOCAL 1; setenv "$AENV" MAIL_FROM noreply@aho.bd
else
  say "  this server's mail service is not running; AL-HAQQ keeps its Settings › Email account"
fi
delenv "$AENV" LOGIN_OTP   # on by default: the code is asked once a day per IP

say "5/6 both programs on the shared book"
setenv "$MENV" SHARED_DIR "$SH"; setenv "$MENV" AGENCY mam
setenv "$AENV" SHARED_DIR "$SH"; setenv "$AENV" AGENCY aho
chmod 600 "$MENV" "$AENV"
systemctl start $MSVC; sleep 5
health "$MPORT" || { journalctl -u $MSVC -n 30 --no-pager; restore; fail "MAM program did not start on the shared book"; }
systemctl start $ASVC; sleep 5
health "$APORT" || { journalctl -u $ASVC -n 30 --no-pager; restore; fail "AL-HAQQ program did not start on the shared book"; }

say "6/6 checks"
ok=1
for p in "$MPORT admin.mamandmam.bd mam" "$APORT admin.aho.bd aho"; do
  set -- $p
  st=$(curl -sf --max-time 10 -H "Host: $2" "http://127.0.0.1:$1/api/state") || { ok=0; say "  $2: no state"; continue; }
  echo "$st" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s),b=Object.keys(j.brands||{});console.log(`  ${process.argv[1]}: agency ${j.agency}, brands ${b.join("+")}`);process.exit(j.agency===process.argv[2]?0:1)})' "$2" "$3" || ok=0
  curl -sf --max-time 10 -o /dev/null -H "Host: $2" "http://127.0.0.1:$1/api/brand-logo/$3" || say "  $2: logo not published yet"
done
journalctl -u $MSVC -u $ASVC --since "-2 min" --no-pager | grep -iE "shared|error" | tail -8
[ $ok = 1 ] || { restore; fail "a program did not report its agency"; }
say "DONE: one back office for both agencies (backups in $BK)"
