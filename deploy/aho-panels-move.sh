#!/bin/bash
# aho.bd: the agent, employer and candidate panels live only on their subdomains, like admin.aho.bd.
#   aho.bd/agent/<page>?q     -> https://agent.aho.bd/<page>?q      (301)
#   aho.bd/employee/<page>?q  -> https://employer.aho.bd/<page>?q   (301)
#   aho.bd/candidate/<page>?q -> https://candidate.aho.bd/<page>?q  (301)
# Also makes the subdomains' links to another panel keep their ?query part.
# Needs deploy/aho-subdomains.sh first. Run once, as root, by scripts/site-setup.cjs. Safe to run again.
# Log: /var/log/mam-site-aho-panels-move.log
set -uo pipefail
LOG=/var/log/mam-site-aho-panels-move.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }

[ -f /var/lib/mam-site/aho-subdomains.done ] || { say "panel subdomains are not set up yet; will try again on the next update"; exit 1; }
systemctl is-active --quiet caddy || fail "Caddy is not running"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
grep -qE '^aho\.bd, www\.aho\.bd \{' "$CF" || fail "no aho.bd block in $CF"

cp "$CF" "$CF.bak.panelsmove"
cp "$CF" "$CF.new"

# 1) aho.bd block: redirect the three panel folders to their subdomains
if grep -q 'deploy/aho-panels-move.sh' "$CF.new"; then
  say "aho.bd redirects already in place"
else
  awk '
    { print }
    /^aho\.bd, www\.aho\.bd \{$/ && !done {
      print "\t# the agent, employer and candidate panels live on their subdomains (deploy/aho-panels-move.sh)"
      n = split("agent:agent employee:employer candidate:candidate", p, " ")
      for (i = 1; i <= n; i++) {
        split(p[i], kv, ":")
        print "\t@" kv[1] "_moved path_regexp " kv[1] "moved ^/" kv[1] "(/.*)?$"
        print "\troute @" kv[1] "_moved {"
        print "\t\turi strip_prefix /" kv[1]
        print "\t\tredir https://" kv[2] ".aho.bd{uri} 301"
        print "\t}"
      }
      done = 1
    }' "$CF.bak.panelsmove" > "$CF.new"
fi

# 2) subdomain blocks: cross-panel redirects keep the ?query (they used the regexp capture, which has no query)
for pair in admin:admin:toadm agent:agent:toagt employee:employer:toemp candidate:candidate:tocan; do
  folder=${pair%%:*}; rest=${pair#*:}; sub=${rest%%:*}; re=${rest##*:}
  m=$(case $folder in admin) echo to_admin;; agent) echo to_agent;; employee) echo to_employer;; candidate) echo to_candidate;; esac)
  sed -i -E "s#^([[:space:]]*)redir @$m https://$sub\.aho\.bd\{re\.$re\.1\} 302\$#\1route @$m {\n\1\turi strip_prefix /$folder\n\1\tredir https://$sub.aho.bd{uri} 302\n\1}#" "$CF.new"
done

if cmp -s "$CF.new" "$CF"; then
  say "nothing to change"
else
  caddy validate --config "$CF.new" --adapter caddyfile >/dev/null 2>&1 || { caddy validate --config "$CF.new" --adapter caddyfile 2>&1 | tail -5; rm -f "$CF.new"; fail "Caddy rejected the change (Caddyfile unchanged)"; }
  cp "$CF.new" "$CF"
  systemctl reload caddy || { cp "$CF.bak.panelsmove" "$CF"; systemctl reload caddy; fail "Caddy reload failed (old Caddyfile restored)"; }
  say "Caddy reloaded"
fi
rm -f "$CF.new"

sleep 2
for p in /agent/ /agent/login.php /employee/ /candidate/register.php '/candidate/x.php?a=1' /about.php; do
  r=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 15 --resolve "aho.bd:443:127.0.0.1" -k "https://aho.bd$p")
  say "  aho.bd$p -> $r"
done
touch /var/lib/mam-site/aho-panels-move.done
say "RESULT: aho.bd/agent, /employee and /candidate now redirect to agent., employer. and candidate.aho.bd"
