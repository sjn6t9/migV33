#!/bin/bash
# AL-HAQQ OVERSEAS: www.aho.bd (and aho.bd) move to the AL-HAQQ portal (deploy/aho-portal.sh), like mamandmam.bd:
#   www.aho.bd        -> the portal (public site + job seeker sign-in); aho.bd redirects there (done by the portal)
#   candidate.aho.bd  -> the portal's own job seeker panel (sign-in, register, dashboard)
#   old.aho.bd        -> the old PHP website, kept as it was
# Old links keep working: aho.bd/about.php -> /#about etc.; /assets/ and /uploads/ are still served from the old site.
# The old site's blog posts and testimonials (MySQL) are copied into the portal once.
# Only switches when the portal answers; if the web server or the checks fail, everything is put back.
# Run once, as root, by scripts/site-setup.cjs. Log: /var/log/mam-site-aho-portal-www.log
set -uo pipefail
LOG=/var/log/mam-site-aho-portal-www.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
ENVF=/etc/aho-portal.env; SVC=aho-portal; OLD=/var/www/aho.bd
for i in $(seq 1 180); do
  busy=0; for u in mam-site-aho-portal mam-site-aho-portal-accounts mam-site-aho-portal-live; do systemctl is-active -q "$u" && busy=1; done
  [ $busy = 0 ] && break; sleep 10
done
[ -f /var/lib/mam-site/aho-portal-live.done ] || fail "the panels are not live yet (deploy/aho-portal-live.sh); will try again on the next update"
PORT=$(grep '^PORT=' "$ENVF" | cut -d= -f2); DATA=$(grep '^DATA_DIR=' "$ENVF" | cut -d= -f2); DATA=${DATA:-/var/lib/aho-portal}
curl -sf --max-time 10 "http://127.0.0.1:$PORT/api/health" >/dev/null || fail "the portal does not answer on 127.0.0.1:$PORT; nothing changed"
say "START (portal on 127.0.0.1:$PORT)"

say "1/5 old site content (blog posts, testimonials) for the portal"
IMP="$DATA/import"; mkdir -p "$IMP"
q() { mysql -N -r -B aho_bd -e "$1" 2>/dev/null; }
{
  echo '{"blogs":['
  q "SELECT JSON_OBJECT('title',title,'content',content,'created_at',created_at,'category',category) FROM blogs WHERE status=1 ORDER BY created_at" | paste -sd, -
  echo '],"testimonials":['
  q "SELECT JSON_OBJECT('client_name',client_name,'designation',designation,'comment',comment,'country',country,'rating',rating) FROM testimonials WHERE status=1 ORDER BY id" | paste -sd, -
  echo ']}'
} > "$IMP/content.json.tmp"
if node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));console.log(`  ${d.blogs.length} blog post(s), ${d.testimonials.length} testimonial(s)`)' "$IMP/content.json.tmp"; then
  mv "$IMP/content.json.tmp" "$IMP/content.json"
else
  rm -f "$IMP/content.json.tmp"; say "  could not read the old content (skipped; the switch goes on)"
fi
chown -R ahoapp:ahoapp "$IMP"; chmod -R go-rwx "$IMP"

say "2/5 portal settings: www.aho.bd main, candidate.aho.bd job seeker panel"
cp "$ENVF" "$ENVF.bak.www"
setenv() { if grep -q "^$1=" "$ENVF"; then sed -i "s#^$1=.*#$1=$2#" "$ENVF"; else echo "$1=$2" >> "$ENVF"; fi; }
setenv CANONICAL_HOST www.aho.bd; setenv CANDIDATE_HOST candidate.aho.bd; setenv OLD_SITE_DIR "$OLD"
chmod 600 "$ENVF"
systemctl restart $SVC; sleep 4
curl -sf --max-time 10 "http://127.0.0.1:$PORT/api/health" >/dev/null || { cp "$ENVF.bak.www" "$ENVF"; systemctl restart $SVC; fail "portal did not restart with the new settings (settings restored)"; }
journalctl -u $SVC -n 60 --no-pager | grep -E "seed|copied|skipped" | tail -5

say "3/5 DNS: old.aho.bd"
ZONE=/etc/mam-dns/zones/aho.bd.json
if [ -f "$ZONE" ]; then
  cp "$ZONE" "$ZONE.bak.www"
  node -e 'const fs=require("fs"),f=process.argv[1];const z=JSON.parse(fs.readFileSync(f,"utf8"));z.old=[["A","@self"]];fs.writeFileSync(f,JSON.stringify(z,null,2)+"\n");' "$ZONE" \
    && { chmod 644 "$ZONE"; systemctl restart mam-dns 2>/dev/null; } || { cp "$ZONE.bak.www" "$ZONE"; say "  could not add old.aho.bd"; }
fi

say "4/5 web server (Caddy)"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
restore_env() { cp "$ENVF.bak.www" "$ENVF"; systemctl restart $SVC; }
grep -qE '^aho\.bd, www\.aho\.bd \{$' "$CF" || { restore_env; fail "no 'aho.bd, www.aho.bd {' block in $CF (settings restored)"; }
cp "$CF" "$CF.bak.www"
# the PHP site's block becomes old.aho.bd (top-level block: ends at the first "}" in column 1)
awk '
  /^aho\.bd, www\.aho\.bd \{$/ { print "# old aho.bd PHP website (deploy/aho-portal-www.sh)"; print "old.aho.bd {"; inb=1; next }
  inb && /^}$/ { inb=0 }
  { print }' "$CF.bak.www" | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}' > "$CF.new"
{
  printf '\n# AL-HAQQ OVERSEAS portal on the main domain (deploy/aho-portal-www.sh)\naho.bd, www.aho.bd {\n'
  printf '\tencode gzip\n\trequest_body {\n\t\tmax_size 30MB\n\t}\n'
  printf '\t# panels live on their own subdomains\n'
  for pair in admin:admin agent:agent employee:employer candidate:candidate; do
    f=${pair%%:*}; s=${pair#*:}
    printf '\t@%s_moved path /%s /%s/*\n\troute @%s_moved {\n\t\turi strip_prefix /%s\n\t\tredir https://%s.aho.bd{uri} 301\n\t}\n' "$f" "$f" "$f" "$f" "$f" "$s"
  done
  printf '\t# pages of the old PHP website\n'
  printf '\tredir /index.php / 301\n'
  printf '\t@old_about path /about.php\n\tredir @old_about /#about 301\n'
  printf '\t@old_services path /services.php\n\tredir @old_services /#services 301\n'
  printf '\t@old_contact path /contact.php\n\tredir @old_contact /#contact 301\n'
  printf '\t@old_blog path /blog.php /blog-detail.php\n\tredir @old_blog /#blog 301\n'
  printf '\t@old_jobs path /jobs.php /job-details.php\n\tredir @old_jobs /#jobs 301\n'
  printf '\t@old_php {\n\t\tpath *.php\n\t\tnot path /admin/* /agent/* /employee/* /candidate/*\n\t}\n\tredir @old_php / 301\n'
  printf '\t# images and files of the old website (shared links, old uploads)\n'
  printf '\t@old_files path /assets/* /uploads/*\n\thandle @old_files {\n\t\troot * %s\n\t\tfile_server\n\t}\n' "$OLD"
  printf '\treverse_proxy 127.0.0.1:%s\n}\n' "$PORT"
} >> "$CF.new"
restore_all() { cp "$CF.bak.www" "$CF"; systemctl reload caddy; restore_env; }
if ! caddy validate --config "$CF.new" --adapter caddyfile >/dev/null 2>&1; then
  caddy validate --config "$CF.new" --adapter caddyfile 2>&1 | tail -5; rm -f "$CF.new"; restore_env
  fail "Caddy rejected the new blocks (nothing changed)"
fi
cp "$CF.new" "$CF"; rm -f "$CF.new"
systemctl reload caddy || { restore_all; fail "Caddy reload failed (old setup restored)"; }

say "5/5 check"
sleep 5; bad=0
chk() { # host path expect-code grep-text
  local out; out=$(curl -s -o /tmp/aho-www-check.html -w '%{http_code} %{redirect_url}' --max-time 25 --resolve "$1:443:127.0.0.1" -k "https://$1$2")
  local ok=no; [ -z "$4" ] || grep -q "$4" /tmp/aho-www-check.html && ok=yes; [ -z "$4" ] && ok=yes
  say "  https://$1$2 -> $out (expect $3${4:+, '$4'}: $ok)"
  [ "${out%% *}" = "$3" ] && [ $ok = yes ]
}
chk www.aho.bd / 200 "AL-HAQQ" || bad=1
chk aho.bd / 301 "" || bad=1
chk candidate.aho.bd / 200 '"candidate":true' || bad=1
chk www.aho.bd /about.php 301 "" || bad=1
chk admin.aho.bd / 200 "AL-HAQQ" || bad=1
chk old.aho.bd / 200 "AL HAQQ" || say "  (old.aho.bd may need a minute for its certificate; not a reason to undo)"
rm -f /tmp/aho-www-check.html
[ $bad = 0 ] || { restore_all; fail "checks failed (old setup restored)"; }
touch /var/lib/mam-site/aho-portal-www.done
say "RESULT: www.aho.bd runs the AL-HAQQ portal; candidate.aho.bd is the job seeker panel; old website at old.aho.bd"
