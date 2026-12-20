#!/bin/bash
# AL-HAQQ OVERSEAS: the real panel addresses move to the new panels (deploy/aho-portal.sh):
#   admin.aho.bd  agent.aho.bd  employer.aho.bd  candidate.aho.bd  -> the AL-HAQQ panels program
#   admin2/agent2/employer2/candidate2.aho.bd                       -> redirect to the real addresses
#   oldadmin.aho.bd                                                 -> the old PHP admin panel, kept for its old data
# Only switches when the new program answers; otherwise nothing changes and it tries again on the next update.
# If the web server does not take the change, the old Caddyfile and settings are put back.
# Run once, as root, by scripts/site-setup.cjs. Log: /var/log/mam-site-aho-portal-live.log
set -uo pipefail
LOG=/var/log/mam-site-aho-portal-live.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
ENVF=/etc/aho-portal.env; SVC=aho-portal
# started in the same pass as the two scripts before it: wait for them (up to 30 minutes)
for i in $(seq 1 180); do systemctl is-active -q mam-site-aho-portal || systemctl is-active -q mam-site-aho-portal-accounts || break; sleep 10; done
sleep 5
for u in mam-site-aho-portal mam-site-aho-portal-accounts; do
  systemctl is-active -q "$u" && fail "$u is still running; will try again on the next update"
done
[ -f "$ENVF" ] || fail "AL-HAQQ panels not installed yet; will try again on the next update"
PORT=$(grep '^PORT=' "$ENVF" | cut -d= -f2)
curl -sf --max-time 10 "http://127.0.0.1:$PORT/api/health" >/dev/null || fail "the AL-HAQQ panels program does not answer on 127.0.0.1:$PORT; nothing changed"
say "START (program on 127.0.0.1:$PORT)"

say "1/4 program settings: real addresses"
cp "$ENVF" "$ENVF.bak.live"
sed -i -e 's/^ADMIN_HOST=.*/ADMIN_HOST=admin.aho.bd/' -e 's/^AGENT_HOST=.*/AGENT_HOST=agent.aho.bd/' \
       -e 's/^EMPLOYER_HOST=.*/EMPLOYER_HOST=employer.aho.bd/' -e 's/^CANONICAL_HOST=.*/CANONICAL_HOST=candidate.aho.bd/' "$ENVF"
systemctl restart $SVC; sleep 3
curl -sf --max-time 10 "http://127.0.0.1:$PORT/api/health" >/dev/null || { cp "$ENVF.bak.live" "$ENVF"; systemctl restart $SVC; fail "program did not restart with the new addresses (settings restored)"; }

say "2/4 DNS: oldadmin.aho.bd"
ZONE=/etc/mam-dns/zones/aho.bd.json
if [ -f "$ZONE" ]; then
  cp "$ZONE" "$ZONE.bak.live"
  node -e 'const fs=require("fs"),f=process.argv[1];const z=JSON.parse(fs.readFileSync(f,"utf8"));z.oldadmin=[["A","@self"]];fs.writeFileSync(f,JSON.stringify(z,null,2)+"\n");' "$ZONE" \
    && { chmod 644 "$ZONE"; systemctl restart mam-dns 2>/dev/null; } || { cp "$ZONE.bak.live" "$ZONE"; say "  could not add oldadmin (old PHP admin stays unreachable)"; }
fi

say "3/4 web server (Caddy)"
systemctl is-active --quiet caddy || { cp "$ENVF.bak.live" "$ENVF"; systemctl restart $SVC; fail "Caddy is not running"; }
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
cp "$CF" "$CF.bak.live"
# the old PHP admin block becomes oldadmin.aho.bd (without its redirects to the other panels, so their upload
# folders are still served there for the old records)
awk '
  /^# aho.bd old PHP admin \(deploy\/aho-portal-live.sh\)$/ {print; take=1; next}
  /^# aho.bd panel subdomain \(deploy\/aho-subdomains.sh\)$/ {hdr=1; next}
  hdr && /^admin\.aho\.bd \{$/ {take=1; hdr=0; print "# aho.bd old PHP admin (deploy/aho-portal-live.sh)"; print "oldadmin.aho.bd {"; next}
  hdr {hdr=0}
  take { print; if ($0 ~ /^}$/) take=0 }' "$CF.bak.live" \
  | awk '/^[[:space:]]*route @to_(admin|agent|employer|candidate) \{$/ {skip=1; next} skip { if ($0 ~ /^[[:space:]]*}$/) skip=0; next } {print}' \
  | sed -E -e '/@to_(admin|agent|employer|candidate) path/d' -e '/redir @to_/d' -e '/links to another panel/d' \
           -e 's#https://admin\.aho\.bd/#https://oldadmin.aho.bd/#g' > /tmp/aho-oldadmin.caddy
# drop the PHP panel blocks, the review block and any earlier copy of this script's blocks
awk '
  /^# aho.bd panel subdomain \(deploy\/aho-subdomains.sh\)$/ ||
  /^# AL-HAQQ OVERSEAS panels \(deploy\/aho-portal.sh\)$/ ||
  /^# AL-HAQQ OVERSEAS panels live \(deploy\/aho-portal-live.sh\)$/ ||
  /^# AL-HAQQ OVERSEAS review addresses \(deploy\/aho-portal-live.sh\)$/ ||
  /^# aho.bd old PHP admin \(deploy\/aho-portal-live.sh\)$/ {skip=1; next}
  skip && /^}$/ {skip=0; next}
  !skip' "$CF.bak.live" | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}' > "$CF.new"
{
  printf '\n# AL-HAQQ OVERSEAS panels live (deploy/aho-portal-live.sh)\nadmin.aho.bd, agent.aho.bd, employer.aho.bd, candidate.aho.bd {\n'
  printf '\tencode gzip\n\trequest_body {\n\t\tmax_size 30MB\n\t}\n'
  printf '\t# old links from the PHP panels and the aho.bd website\n'
  printf '\tredir /register.php /#register 302\n\t@oldphp path *.php\n\tredir @oldphp / 302\n'
  printf '\treverse_proxy 127.0.0.1:%s\n}\n' "$PORT"
  printf '\n# AL-HAQQ OVERSEAS review addresses (deploy/aho-portal-live.sh)\nadmin2.aho.bd, agent2.aho.bd, employer2.aho.bd, candidate2.aho.bd {\n'
  printf '\t@a host admin2.aho.bd\n\tredir @a https://admin.aho.bd{uri} 301\n\t@g host agent2.aho.bd\n\tredir @g https://agent.aho.bd{uri} 301\n'
  printf '\t@e host employer2.aho.bd\n\tredir @e https://employer.aho.bd{uri} 301\n\tredir https://candidate.aho.bd{uri} 301\n}\n'
  [ -s /tmp/aho-oldadmin.caddy ] && { echo; cat /tmp/aho-oldadmin.caddy; }
} >> "$CF.new"
rm -f /tmp/aho-oldadmin.caddy
restore() { cp "$CF.bak.live" "$CF"; systemctl reload caddy; cp "$ENVF.bak.live" "$ENVF"; systemctl restart $SVC; }
if ! caddy validate --config "$CF.new" --adapter caddyfile >/dev/null 2>&1; then
  caddy validate --config "$CF.new" --adapter caddyfile 2>&1 | tail -5; rm -f "$CF.new"
  cp "$ENVF.bak.live" "$ENVF"; systemctl restart $SVC; fail "Caddy rejected the new blocks (nothing changed)"
fi
cp "$CF.new" "$CF"; rm -f "$CF.new"
systemctl reload caddy || { restore; fail "Caddy reload failed (old panels restored)"; }

say "4/4 check"
sleep 4; bad=0
for h in admin agent employer candidate; do
  code=$(curl -s -o /tmp/aho-live-check.html -w '%{http_code}' --max-time 25 --resolve "$h.aho.bd:443:127.0.0.1" -k "https://$h.aho.bd/")
  grep -q "AL-HAQQ" /tmp/aho-live-check.html && ok=yes || ok=no
  say "  https://$h.aho.bd/ -> HTTP $code, new panels: $ok"
  [ "$code" = 200 ] && [ $ok = yes ] || bad=1
done
rm -f /tmp/aho-live-check.html
[ $bad = 0 ] || { restore; fail "the real addresses did not show the new panels (old panels restored)"; }
touch /var/lib/mam-site/aho-portal.done   # the review setup must not put its own block back
touch /var/lib/mam-site/aho-portal-live.done
say "RESULT: admin/agent/employer/candidate.aho.bd now run the AL-HAQQ panels; old PHP admin at oldadmin.aho.bd"
