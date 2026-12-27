#!/bin/bash
# www.alhaqqint.com flight search: the site's small server (deploy/alhaqqint-form) gets flights.mjs and a private folder for
# the search keys (/var/lib/alhaqqint-form, typed by the owner on /setup/); Caddy passes all of /api/ to it.
# Needs deploy/alhaqqint-form.sh first. Only the alhaqqint.com service and site block are changed.
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-alhaqqint-api.log
set -uo pipefail
LOG=/var/log/mam-site-alhaqqint-api.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
SRC=/opt/mam-overseas/deploy/alhaqqint-form; APP=/opt/alhaqqint-form; SITE=/etc/caddy/alhaqqint.caddy; SVC=alhaqqint-form; UNIT=/etc/systemd/system/$SVC.service
[ -f /var/lib/mam-site/alhaqqint-form.done ] && [ -f "$UNIT" ] && [ -f "$SITE" ] || fail "the form service is not set up yet; will try again on the next update"

say "1/2 service"
PORT=$(grep -oE '^Environment=PORT=[0-9]+' "$UNIT" | grep -oE '[0-9]+$'); [ -n "$PORT" ] || fail "no port in $UNIT"
cp -a "$APP/server.mjs" "$APP/server.mjs.bak"; cp -a "$UNIT" "$UNIT.bak"
cp "$SRC/server.mjs" "$SRC/flights.mjs" "$APP/" && chmod 644 "$APP"/*.mjs || fail "could not copy the code"
grep -q '^StateDirectory=' "$UNIT" || sed -i 's/^DynamicUser=yes$/DynamicUser=yes\nStateDirectory=alhaqqint-form\nStateDirectoryMode=0700/' "$UNIT"
back() { cp -a "$APP/server.mjs.bak" "$APP/server.mjs"; cp -a "$UNIT.bak" "$UNIT"; systemctl daemon-reload; systemctl restart $SVC; }
systemctl daemon-reload; systemctl restart $SVC; sleep 3
curl -sf --max-time 10 "http://127.0.0.1:$PORT/" >/dev/null || { journalctl -u $SVC -n 20 --no-pager; back; fail "the new service did not start (old one restored)"; }
rm -f "$UNIT.bak"

say "2/2 web server (Caddy)"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
cp -a "$SITE" "$SITE.bak"; sed -i 's#handle /api/inquiry {#handle /api/* {#' "$SITE"
caddy validate --config "$CF" --adapter caddyfile >/tmp/alhaqqint-caddy.log 2>&1 || { tail -5 /tmp/alhaqqint-caddy.log; cp -a "$SITE.bak" "$SITE"; fail "Caddy rejected the change (old site block restored)"; }
systemctl reload caddy || { cp -a "$SITE.bak" "$SITE"; systemctl reload caddy; fail "Caddy reload failed (old site block restored)"; }
sleep 2; say "  /api/flights -> HTTP $(curl -s -o /dev/null -w '%{http_code}' --max-time 20 https://www.alhaqqint.com/api/flights)"
touch /var/lib/mam-site/alhaqqint-api.done
say "RESULT: flight search is ready (keys: https://www.alhaqqint.com/setup/)"
