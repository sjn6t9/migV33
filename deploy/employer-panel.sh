#!/bin/bash
# The employer panel at employer.<domain> (MAM & MAM Overseas portal): one-time setup on the VPS, run as root:
#   bash /opt/mam-overseas/deploy/employer-panel.sh            (domain read from the app's settings)
#   bash /opt/mam-overseas/deploy/employer-panel.sh mamandmam.bd
# What it does (nothing else is changed):
#   1. the portal's own DNS server answers employer.<domain> (the code is already in git; the DNS server is restarted)
#   2. Caddy gets a block for employer.<domain> -> the app (HTTPS is fetched on the first visit)
# The app sends employers to employer.<domain> by itself once that address reaches it (checked every 5 minutes);
# until then employers keep signing in on the public site, so running this late breaks nothing.
set -euo pipefail
say() { printf '\n== %s\n' "$*"; }
fail() { echo "ERROR: $*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || fail "run as root"

SVC=mam-overseas
ENVF=$(systemctl cat $SVC 2>/dev/null | grep -oE '^EnvironmentFile=.*' | head -1 | cut -d= -f2)
[ -n "$ENVF" ] && [ -f "$ENVF" ] || fail "the $SVC service was not found"
PORT=$(grep '^PORT=' "$ENVF" | cut -d= -f2)
DOMAIN="${1:-}"
if [ -z "$DOMAIN" ]; then
  DOMAIN=$(grep -E '^CANONICAL_HOST=' "$ENVF" | cut -d= -f2 || true)
  [ -n "$DOMAIN" ] || DOMAIN=$(grep -E '^(ADMIN_HOST|AGENT_HOST)=' "$ENVF" | head -1 | cut -d= -f2 | sed -E 's/^(admin|agent)\.//')
fi
[ -n "$DOMAIN" ] || fail "give the domain: bash $0 mamandmam.bd"
PN="employer.$DOMAIN"

say "1/2 DNS: $PN"
if systemctl is-enabled --quiet mam-dns 2>/dev/null; then systemctl restart mam-dns; sleep 1
  command -v dig >/dev/null && echo "  $PN -> $(dig +short @127.0.0.1 "$PN" A || true)"
else echo "  this server does not run the domain's DNS: add an A record for $PN with this server's IP at the DNS provider"; fi

say "2/2 Caddy: $PN -> 127.0.0.1:$PORT"
systemctl is-active --quiet caddy || fail "Caddy is not running"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
if grep -qE "^[[:space:]]*(https?://)?$PN([ ,{]|$)" "$CF"; then echo "  $PN is already in $CF"
else
  cp "$CF" "$CF.bak.employer"
  printf '\n%s {\n\tencode gzip\n\trequest_body {\n\t\tmax_size 30MB\n\t}\n\treverse_proxy 127.0.0.1:%s\n}\n' "$PN" "$PORT" >> "$CF"
  if caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1 && systemctl reload caddy; then echo "  added (HTTPS is automatic)"
  else cp "$CF.bak.employer" "$CF"; systemctl reload caddy || true; fail "Caddy rejected the block; the old Caddyfile was restored"; fi
fi
systemctl restart $SVC
sleep 3
say "RESULT"
curl -s --max-time 20 "https://$PN/api/health" && echo && echo "employer panel: https://$PN (employers who sign in on https://$DOMAIN are sent there within 5 minutes)" \
  || echo "https://$PN does not answer yet (DNS or the certificate may need a few minutes). The app switches over by itself once it does."
