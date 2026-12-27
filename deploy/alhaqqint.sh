#!/bin/bash
# www.alhaqqint.com (AL-HAQQ INTERNATIONAL travel website): a static site in /var/www/alhaqqint.com, served by the
# existing Caddy. alhaqqint.com redirects to www. Other sites, DNS zones and e-mail are not changed.
# The DNS is at Cloudflare: this waits until both names point to this server, then adds the site (Caddy gets HTTPS).
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-alhaqqint.log
set -uo pipefail
LOG=/var/log/mam-site-alhaqqint.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
SRC=/opt/mam-overseas/deploy/alhaqqint; WWW=/var/www/alhaqqint.com; SITE=/etc/caddy/alhaqqint.caddy
IP=201.18.199.223

say "1/3 website files"
[ -f "$SRC/index.html" ] && [ -f "$SRC/style.css" ] || fail "no website files in $SRC"
mkdir -p "$WWW" && install -m 644 "$SRC/index.html" "$SRC/style.css" "$WWW/" || fail "could not copy the files"
chmod 755 "$WWW"

say "2/3 waiting for DNS (www.alhaqqint.com and alhaqqint.com -> $IP)"
points_here() { curl -s --max-time 10 -H 'accept: application/dns-json' "https://cloudflare-dns.com/dns-query?name=$1&type=A" | grep -qF "\"data\":\"$IP\""; }
ready=0
for i in $(seq 1 10080); do   # every 2 minutes, up to 14 days
  if points_here www.alhaqqint.com && points_here alhaqqint.com; then ready=1; break; fi
  sleep 120
done
[ $ready = 1 ] || fail "DNS does not point here yet; will try again on the next update"

say "3/3 web server (Caddy)"
systemctl is-active --quiet caddy || fail "Caddy is not running"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
[ -f "$CF" ] || fail "no Caddyfile at $CF"
cp -a "$CF" "$CF.bak.alhaqqint" || fail "could not back up $CF"
undo() { cp -a "$CF.bak.alhaqqint" "$CF"; rm -f "$SITE"; }
cat > "$SITE" <<'CADDY'
# www.alhaqqint.com (deploy/alhaqqint.sh)
www.alhaqqint.com {
	root * /var/www/alhaqqint.com
	encode gzip
	file_server
}
alhaqqint.com {
	redir https://www.alhaqqint.com{uri} permanent
}
CADDY
chmod 644 "$SITE"
grep -qF "import $SITE" "$CF" || printf '\nimport %s\n' "$SITE" >> "$CF"
caddy validate --config "$CF" --adapter caddyfile >/tmp/alhaqqint-caddy.log 2>&1 || { tail -5 /tmp/alhaqqint-caddy.log; undo; fail "Caddy rejected the new site (old Caddyfile restored)"; }
systemctl reload caddy || { undo; systemctl reload caddy; fail "Caddy reload failed (old Caddyfile restored)"; }

sleep 40
say "  https://www.alhaqqint.com/ -> HTTP $(curl -s -o /dev/null -w '%{http_code}' --max-time 20 https://www.alhaqqint.com/)"
mkdir -p /var/lib/mam-site && touch /var/lib/mam-site/alhaqqint.done
say "RESULT: www.alhaqqint.com is set up"
