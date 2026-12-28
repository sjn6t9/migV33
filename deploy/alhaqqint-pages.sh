#!/bin/bash
# www.alhaqqint.com: the pages /umrah, /bn/ and /bn/umrah, robots.txt and sitemap.xml come from the site's own server (alhaqqint-form).
# Only the alhaqqint.com site block (/etc/caddy/alhaqqint.caddy) is changed.
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-alhaqqint-pages.log
set -uo pipefail
LOG=/var/log/mam-site-alhaqqint-pages.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
SITE=/etc/caddy/alhaqqint.caddy; UNIT=/etc/systemd/system/alhaqqint-form.service
[ -f /var/lib/mam-site/alhaqqint-admin.done ] && [ -f "$SITE" ] || fail "the site is not set up yet; will try again on the next update"
PORT=$(grep -oE '^Environment=PORT=[0-9]+' "$UNIT" | grep -oE '[0-9]+$'); [ -n "$PORT" ] || fail "no port in $UNIT"
sleep 5; H=$(curl -sf --max-time 10 "http://127.0.0.1:$PORT/umrah"); [[ "$H" == *'"kind":"umrah"'* ]] || fail "the service does not serve the page yet; will try again on the next update"
if ! grep -q '@pages path' "$SITE"; then
  CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
  cp -a "$SITE" "$SITE.bak" || fail "could not back up $SITE"
  undo() { cp -a "$SITE.bak" "$SITE"; }
  awk -v port="$PORT" '!done && /^\t@home path / { print "\t@pages path /umrah /umrah/ /bn /bn/ /bn/umrah /bn/umrah/ /robots.txt /sitemap.xml\n\thandle @pages {\n\t\treverse_proxy 127.0.0.1:" port " {\n\t\t\tlb_try_duration 3s\n\t\t}\n\t}"; done = 1 } { print }' "$SITE.bak" > "$SITE"
  grep -q '@pages path' "$SITE" || { undo; fail "the place for the new block was not found"; }
  caddy validate --config "$CF" --adapter caddyfile >/tmp/alhaqqint-caddy.log 2>&1 || { tail -5 /tmp/alhaqqint-caddy.log; undo; fail "Caddy rejected the change (old site block restored)"; }
  systemctl reload caddy || { undo; systemctl reload caddy; fail "Caddy reload failed (old site block restored)"; }
  sleep 4; H=$(curl -s --max-time 20 https://www.alhaqqint.com/); [[ "$H" == *AL-HAQQ* ]] || { undo; systemctl reload caddy; fail "the home page did not load (old site block restored)"; }
fi
C=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 https://www.alhaqqint.com/umrah); [ "$C" = 200 ] || fail "/umrah -> HTTP $C"
touch /var/lib/mam-site/alhaqqint-pages.done
say "RESULT: https://www.alhaqqint.com/umrah is up"
