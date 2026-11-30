#!/bin/bash
# aho.bd panel subdomains: admin.aho.bd, agent.aho.bd, employer.aho.bd, candidate.aho.bd each serve their own panel
# from the same aho.bd files (/var/www/aho.bd/<folder>). aho.bd/admin/ etc. keep working as before.
# Run once, as root, by scripts/site-setup.cjs (after deploy/aho.sh). Safe to run again. Log: /var/log/mam-site-aho-subdomains.log
set -uo pipefail
LOG=/var/log/mam-site-aho-subdomains.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
WWW=/var/www/aho.bd
ZONE=/etc/mam-dns/zones/aho.bd.json
# subdomain -> panel folder
PANELS="admin:admin agent:agent employer:employee candidate:candidate"

# The aho.bd site must already be on this server
[ -f /var/lib/mam-site/aho.done ] || [ -d "$WWW/admin" ] || { say "aho.bd is not on this server yet; will try again on the next update"; exit 1; }

say "1/2 DNS: A records for the panel subdomains"
if [ -f "$ZONE" ]; then
  cp "$ZONE" "$ZONE.bak.subdomains"
  node -e '
    const fs = require("fs"), f = process.argv[1];
    const z = JSON.parse(fs.readFileSync(f, "utf8"));
    for (const h of ["admin", "agent", "employer", "candidate"]) z[h] = [["A", "@self"]];
    fs.writeFileSync(f, JSON.stringify(z, null, 2) + "\n");
  ' "$ZONE" || { cp "$ZONE.bak.subdomains" "$ZONE"; fail "could not update $ZONE"; }
  chmod 644 "$ZONE"
  systemctl restart mam-dns 2>/dev/null; sleep 1
  MYIP=$(curl -s4 --max-time 8 https://api.ipify.org)
  command -v dig >/dev/null && for h in admin agent employer candidate; do say "  $h.aho.bd -> $(dig +short @${MYIP:-127.0.0.1} $h.aho.bd A)"; done
else
  fail "no DNS zone file for aho.bd ($ZONE)"
fi

say "2/2 Web server (Caddy)"
systemctl is-active --quiet caddy || fail "Caddy is not running"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
FPM=$(grep -oE 'php_fastcgi[[:space:]]+unix/[^[:space:]{]+' "$CF" | head -1 | awk '{print $2}')
[ -n "$FPM" ] || FPM="unix/$(ls /run/php/php*-fpm.sock 2>/dev/null | head -1)"
[ "$FPM" != "unix/" ] || fail "no PHP-FPM socket found"

block() { # $1 = subdomain, $2 = folder, $3 = 1 to rewrite redirect headers
  local h=$1 d=$2 hd=""
  [ "$3" = 1 ] && hd="
		header_down Location \"^https?://(www\\.)?aho\\.bd/$d/(.*)\$\" \"https://$h.aho.bd/\$2\""
  cat <<CADDY

# aho.bd panel subdomain (deploy/aho-subdomains.sh)
$h.aho.bd {
	root * $WWW
	encode gzip
	request_body {
		max_size 64MB
	}
	route {
		# links to another panel go to that panel's own subdomain
		@to_admin path /admin/*
		redir @to_admin https://admin.aho.bd{re.toadm.1} 302
		@to_agent path /agent/*
		redir @to_agent https://agent.aho.bd{re.toagt.1} 302
		@to_employer path /employee/*
		redir @to_employer https://employer.aho.bd{re.toemp.1} 302
		@to_candidate path /candidate/*
		redir @to_candidate https://candidate.aho.bd{re.tocan.1} 302
		# the subdomain's home is its panel's login page (it moves on to the dashboard when signed in)
		rewrite / /$d/login.php
		# every address that exists in the panel folder is served from there; the rest (assets, uploads) as is
		@panel file /$d{path}
		rewrite @panel /$d{path}
	}
	@hidden path /includes/* /*/includes/* /error_log /*/error_log /*.sql /*.sql.gz /.ht* /*/.ht*
	respond @hidden 403
	php_fastcgi $FPM {$hd
	}
	file_server
}
CADDY
}

# the cross-panel redirects above need the path without its folder: use path_regexp matchers instead
sub_block() { block "$@" | sed -E \
  -e 's#@to_admin path /admin/\*#@to_admin path_regexp toadm ^/admin(/.*)$#' \
  -e 's#@to_agent path /agent/\*#@to_agent path_regexp toagt ^/agent(/.*)$#' \
  -e 's#@to_employer path /employee/\*#@to_employer path_regexp toemp ^/employee(/.*)$#' \
  -e 's#@to_candidate path /candidate/\*#@to_candidate path_regexp tocan ^/candidate(/.*)$#'; }

write_blocks() { # $1 = 1 with redirect-header rewriting, 0 without
  local own
  for p in $PANELS; do
    h=${p%%:*}; d=${p##*:}
    # a panel does not redirect its own folder
    case $h in admin) own=to_admin;; agent) own=to_agent;; employer) own=to_employer;; candidate) own=to_candidate;; esac
    sub_block "$h" "$d" "$1" | sed -E "/@$own path_regexp/d; /redir @$own /d"
  done
}

cp "$CF" "$CF.bak.subdomains"
# drop an earlier copy of these blocks, then append fresh ones
awk '
  /^# aho.bd panel subdomain \(deploy\/aho-subdomains.sh\)$/ {skip=1; next}
  skip && /^}$/ {skip=0; next}
  !skip' "$CF.bak.subdomains" | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}' > "$CF.new"
write_blocks 1 >> "$CF.new"
if caddy validate --config "$CF.new" --adapter caddyfile >/dev/null 2>&1; then
  say "Caddy config ok (panel redirects stay on the subdomain)"
else
  say "Caddy did not accept header_down here; using the blocks without it"
  caddy validate --config "$CF.new" --adapter caddyfile 2>&1 | tail -3
  awk '
    /^# aho.bd panel subdomain \(deploy\/aho-subdomains.sh\)$/ {skip=1; next}
    skip && /^}$/ {skip=0; next}
    !skip' "$CF.bak.subdomains" | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}' > "$CF.new"
  write_blocks 0 >> "$CF.new"
  caddy validate --config "$CF.new" --adapter caddyfile >/dev/null 2>&1 || { caddy validate --config "$CF.new" --adapter caddyfile 2>&1 | tail -5; rm -f "$CF.new"; fail "Caddy rejected the subdomain blocks (Caddyfile unchanged)"; }
fi
cp "$CF.new" "$CF"; rm -f "$CF.new"
if systemctl reload caddy; then say "Caddy reloaded: certificates for the 4 subdomains are fetched on their first visit"
else cp "$CF.bak.subdomains" "$CF"; systemctl reload caddy; fail "Caddy reload failed (old Caddyfile restored)"; fi

sleep 3
for h in admin agent employer candidate; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 --resolve "$h.aho.bd:443:127.0.0.1" "https://$h.aho.bd/" -k)
  say "  https://$h.aho.bd/ -> HTTP $code"
done
touch /var/lib/mam-site/aho-subdomains.done
say "RESULT: admin.aho.bd, agent.aho.bd, employer.aho.bd and candidate.aho.bd are set up"
