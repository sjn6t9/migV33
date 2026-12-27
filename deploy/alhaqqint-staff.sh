#!/bin/bash
# admin.alhaqqint.com: MAM's admin and staff sign in with their admin.mamandmam.bd password and a code to their own email.
# The alhaqqint-form service asks the MAM program on this server (POST /api/internal/staff, answered only from 127.0.0.1,
# without a proxy header, with the shared key). This makes the key once (/etc/mam-site/staff.key), writes STAFF_KEY into
# /etc/mam-overseas.env, gives alhaqqint-form MAM_STAFF_URL + STAFF_KEY through a systemd drop-in, and restarts both.
# Everything is put back if MAM does not come back. Run once, as root, by scripts/site-setup.cjs. Safe to run again.
# Log: /var/log/mam-site-alhaqqint-staff.log
set -uo pipefail
LOG=/var/log/mam-site-alhaqqint-staff.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
MENV=/etc/mam-overseas.env; MSVC=mam-overseas; AHI=alhaqqint-form
DROP=/etc/systemd/system/$AHI.service.d; KEYF=/etc/mam-site/staff.key; AENV=/etc/alhaqqint-staff.env
[ -f "$MENV" ] || fail "the MAM program is not set up on this server"
[ -f /var/lib/mam-site/alhaqqint-admin.done ] || fail "admin.alhaqqint.com is not set up yet; will try again on the next update"
sleep 20 # let the auto-updaters finish their own restarts
MDIR=$(systemctl show -p WorkingDirectory --value $MSVC); MDIR=${MDIR:-/opt/mam-overseas}
grep -q 'internal/staff' "$MDIR/server/server.js" 2>/dev/null || fail "the MAM program ($MDIR) is not updated yet; will try again on the next update"
MPORT=$(grep '^PORT=' "$MENV" | cut -d= -f2); MPORT=${MPORT:-3100}
mkdir -p /etc/mam-site; chmod 700 /etc/mam-site
[ -s "$KEYF" ] || { openssl rand -hex 32 > "$KEYF"; chmod 600 "$KEYF"; }
KEY=$(cat "$KEYF")
URL="http://127.0.0.1:$MPORT"
ping() { curl -s -o /dev/null -w '%{http_code}' --max-time 10 -X POST -H "Content-Type: application/json" -H "X-Staff-Key: $KEY" \
  --data '{"op":"ping"}' "$URL/api/internal/staff"; }

say "1/2 MAM program ($MSVC on $MPORT)"
if [ "$(ping)" != 200 ]; then
  cp -a "$MENV" "$MENV.bak-staff"
  if grep -q '^STAFF_KEY=' "$MENV"; then sed -i "s#^STAFF_KEY=.*#STAFF_KEY=$KEY#" "$MENV"; else echo "STAFF_KEY=$KEY" >> "$MENV"; fi
  chmod 600 "$MENV"
  systemctl restart $MSVC; ok=0
  for i in $(seq 1 20); do sleep 3; curl -sf --max-time 5 "$URL/api/health" >/dev/null && { ok=1; break; }; done
  if [ $ok != 1 ]; then journalctl -u $MSVC -n 20 --no-pager; cp -a "$MENV.bak-staff" "$MENV"; systemctl restart $MSVC; fail "the MAM program did not come back; old settings restored"; fi
  [ "$(ping)" = 200 ] || fail "the MAM program does not accept the key (HTTP $(ping))"
fi

say "2/2 alhaqqint-form"
umask 077; printf 'STAFF_KEY=%s\n' "$KEY" > "$AENV"; chmod 600 "$AENV"
mkdir -p "$DROP"
cat > "$DROP/staff.conf" <<UNIT
[Service]
Environment=MAM_STAFF_URL=$URL
EnvironmentFile=$AENV
UNIT
systemctl daemon-reload; systemctl restart $AHI; sleep 4
systemctl is-active -q $AHI || { journalctl -u $AHI -n 20 --no-pager; rm -f "$DROP/staff.conf"; systemctl daemon-reload; systemctl restart $AHI; fail "alhaqqint-form did not start with the new settings; removed them"; }
say "DONE: admin.alhaqqint.com signs in MAM admin and staff through $URL"
