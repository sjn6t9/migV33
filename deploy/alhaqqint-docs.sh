#!/bin/bash
# www.alhaqqint.com: lets the booking form send passport and visa copies (up to 4 MB a request) to its own server at /api/book/file.
# Every other address keeps its 20 KB limit. Only the alhaqqint.com site block (/etc/caddy/alhaqqint.caddy) is changed.
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-alhaqqint-docs.log
set -uo pipefail
LOG=/var/log/mam-site-alhaqqint-docs.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
SITE=/etc/caddy/alhaqqint.caddy; UNIT=/etc/systemd/system/alhaqqint-form.service
[ -f /var/lib/mam-site/alhaqqint-admin.done ] && [ -f "$SITE" ] || fail "the site is not set up yet; will try again on the next update"
PORT=$(grep -oE '^Environment=PORT=[0-9]+' "$UNIT" | grep -oE '[0-9]+$'); [ -n "$PORT" ] || fail "no port in $UNIT"
if ! grep -q '/api/book/file' "$SITE"; then
  CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
  cp -a "$SITE" "$SITE.bak" || fail "could not back up $SITE"
  awk -v port="$PORT" '!done && /^\thandle \/api\/\* \{/ { print "\thandle /api/book/file {\n\t\trequest_body {\n\t\t\tmax_size 4MB\n\t\t}\n\t\treverse_proxy 127.0.0.1:" port "\n\t}"; done = 1 } { print }' "$SITE.bak" > "$SITE"
  grep -q '/api/book/file' "$SITE" || { cp -a "$SITE.bak" "$SITE"; fail "the place for the new block was not found"; }
  caddy validate --config "$CF" --adapter caddyfile >/tmp/alhaqqint-caddy.log 2>&1 || { tail -5 /tmp/alhaqqint-caddy.log; cp -a "$SITE.bak" "$SITE"; fail "Caddy rejected the change (old site block restored)"; }
  systemctl reload caddy || { cp -a "$SITE.bak" "$SITE"; systemctl reload caddy; fail "Caddy reload failed (old site block restored)"; }
  sleep 4; H=$(curl -s --max-time 20 https://www.alhaqqint.com/); [[ "$H" == *AL-HAQQ* ]] || { cp -a "$SITE.bak" "$SITE"; systemctl reload caddy; fail "the home page did not load (old site block restored)"; }
fi
touch /var/lib/mam-site/alhaqqint-docs.done
say "RESULT: the booking form can send copies"
