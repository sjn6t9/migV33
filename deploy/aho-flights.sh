#!/bin/bash
# aho.bd: the flight search of www.alhaqqint.com on aho.bd. The aho-portal program passes each search to the alhaqqint
# service on this server (deploy/alhaqqint-form.sh picks its port, 3190 or the next free one); this writes that address
# into /etc/aho-portal.env as AHI_FLIGHTS_URL and restarts aho-portal. The env file is backed up and put back on failure.
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-aho-flights.log
set -uo pipefail
LOG=/var/log/mam-site-aho-flights.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
ENVF=/etc/aho-portal.env; SVC=aho-portal; AHI=alhaqqint-form
[ -f "$ENVF" ] || fail "aho-portal is not set up on this server"
[ -f /var/lib/mam-site/alhaqqint-form.done ] || fail "the alhaqqint.com service is not set up yet; will try again on the next update"
sleep 20 # let the auto-updaters finish their own restarts
PORT=$(systemctl show -p Environment "$AHI" | grep -oE 'PORT=[0-9]+' | head -1 | cut -d= -f2)
[ -n "$PORT" ] || fail "could not read the port of $AHI"
curl -sf --max-time 10 "http://127.0.0.1:$PORT/api/rates" >/dev/null || say "note: $AHI answers no exchange rates yet (searches still go through)"
URL="http://127.0.0.1:$PORT"
if grep -q "^AHI_FLIGHTS_URL=$URL\$" "$ENVF"; then say "already set to $URL"; exit 0; fi
cp -a "$ENVF" "$ENVF.bak-flights"
if grep -q '^AHI_FLIGHTS_URL=' "$ENVF"; then sed -i "s#^AHI_FLIGHTS_URL=.*#AHI_FLIGHTS_URL=$URL#" "$ENVF"; else echo "AHI_FLIGHTS_URL=$URL" >> "$ENVF"; fi
chmod 600 "$ENVF"
APORT=$(grep '^PORT=' "$ENVF" | cut -d= -f2)
systemctl restart $SVC; sleep 5
if ! curl -sf --max-time 10 "http://127.0.0.1:$APORT/api/health" >/dev/null; then
  journalctl -u $SVC -n 20 --no-pager; cp -a "$ENVF.bak-flights" "$ENVF"; systemctl restart $SVC; fail "aho-portal did not come back; old settings restored"
fi
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 -H "Host: www.aho.bd" "http://127.0.0.1:$APORT/api/ahi/rates")
say "DONE: aho.bd flight search uses $URL (rates check: HTTP $code)"
