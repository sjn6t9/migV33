#!/bin/bash
# aho.bd: the admin panel lives only on admin.aho.bd. Every aho.bd/admin... address now redirects (301) to the same
# page on admin.aho.bd (aho.bd/admin/login.php -> admin.aho.bd/login.php). Needs deploy/aho-subdomains.sh first.
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-aho-admin-move.log
set -uo pipefail
LOG=/var/log/mam-site-aho-admin-move.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }

[ -f /var/lib/mam-site/aho-subdomains.done ] || { say "admin.aho.bd is not set up yet; will try again on the next update"; exit 1; }
systemctl is-active --quiet caddy || fail "Caddy is not running"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
grep -qE '^aho\.bd, www\.aho\.bd \{' "$CF" || fail "no aho.bd block in $CF"

if grep -q 'deploy/aho-admin-move.sh' "$CF"; then
  say "redirect already in place"
else
  cp "$CF" "$CF.bak.adminmove"
  awk '
    { print }
    /^aho\.bd, www\.aho\.bd \{$/ && !done {
      print "\t# the admin panel lives on admin.aho.bd (deploy/aho-admin-move.sh)"
      print "\t@admin_moved path_regexp admmoved ^/admin(/.*)?$"
      print "\troute @admin_moved {"
      print "\t\turi strip_prefix /admin"
      print "\t\tredir https://admin.aho.bd{uri} 301"
      print "\t}"
      done = 1
    }' "$CF.bak.adminmove" > "$CF.new"
  caddy validate --config "$CF.new" --adapter caddyfile >/dev/null 2>&1 || { caddy validate --config "$CF.new" --adapter caddyfile 2>&1 | tail -5; rm -f "$CF.new"; fail "Caddy rejected the redirect (Caddyfile unchanged)"; }
  cp "$CF.new" "$CF"; rm -f "$CF.new"
  systemctl reload caddy || { cp "$CF.bak.adminmove" "$CF"; systemctl reload caddy; fail "Caddy reload failed (old Caddyfile restored)"; }
  say "Caddy: aho.bd/admin now redirects to admin.aho.bd"
fi

sleep 2
for p in /admin /admin/ /admin/login.php /admin/dashboard.php?x=1; do
  r=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 15 --resolve "aho.bd:443:127.0.0.1" -k "https://aho.bd$p")
  say "  aho.bd$p -> $r"
done
touch /var/lib/mam-site/aho-admin-move.done
say "RESULT: aho.bd/admin is retired; the admin panel is at https://admin.aho.bd"
