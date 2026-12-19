#!/bin/bash
# AL-HAQQ OVERSEAS panels: a copy of this portal for aho.bd (sjn6t9/aho-bd, branch "portal") with its OWN program,
# data and settings: nothing is shared with MAM & MAM. For review first, at the test addresses
#   admin2.aho.bd  agent2.aho.bd  employer2.aho.bd  candidate2.aho.bd
# (the PHP panels at admin./agent./employer./candidate.aho.bd are not touched).
#   code /opt/aho-portal · data /var/lib/aho-portal (user "ahoapp") · settings /etc/aho-portal.env · service aho-portal
#   updates itself from the "portal" branch every 2 minutes (read-only deploy key of deploy/aho-git.sh)
# The one-time link for the first admin account is written to /var/lib/aho-portal-setup/link.txt (readable by the
# web server only) and shown to a super admin of the PHP admin panel (admin/portal-setup.php). Never in git.
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-aho-portal.log
set -uo pipefail
LOG=/var/log/mam-site-aho-portal.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
APP=/opt/aho-portal; DATA=/var/lib/aho-portal; ENVF=/etc/aho-portal.env; SVC=aho-portal; BR=portal
HOSTS="admin2.aho.bd agent2.aho.bd employer2.aho.bd candidate2.aho.bd"
KEY=/root/.ssh/aho_deploy
[ -f "$KEY" ] || fail "no aho.bd deploy key yet (deploy/aho-git.sh); will try again on the next update"
export GIT_SSH_COMMAND="ssh -i $KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o BatchMode=yes"
command -v node >/dev/null || fail "Node.js is missing"

say "1/5 code (sjn6t9/aho-bd, branch $BR)"
if [ -d "$APP/.git" ]; then
  git -C "$APP" fetch -q origin "$BR" && git -C "$APP" reset -q --hard "origin/$BR" || fail "git fetch failed"
else
  rm -rf "$APP"; git clone -q -b "$BR" git@github.com:sjn6t9/aho-bd.git "$APP" || fail "git clone failed"
fi
( cd "$APP" && npm install --omit=dev --no-audit --no-fund --loglevel=error ) || fail "npm install failed"
id ahoapp >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --shell /usr/sbin/nologin ahoapp
mkdir -p "$DATA" && chown -R ahoapp:ahoapp "$DATA" && chmod 750 "$DATA"

say "2/5 settings and service"
if [ ! -f "$ENVF" ]; then
  PORT=3200
  while ss -ltn | awk '{print $4}' | grep -qE "[:.]$PORT\$"; do PORT=$((PORT + 1)); done
  {
    echo "PORT=$PORT"; echo "HOST=127.0.0.1"; echo "DATA_DIR=$DATA"; echo "SETUP_TOKEN=$(openssl rand -hex 20)"
    echo "ADMIN_HOST=admin2.aho.bd"; echo "AGENT_HOST=agent2.aho.bd"; echo "EMPLOYER_HOST=employer2.aho.bd"
    echo "CANONICAL_HOST=candidate2.aho.bd"; echo "LOGIN_OTP=off"
  } > "$ENVF"
  chmod 600 "$ENVF"
fi
PORT=$(grep '^PORT=' "$ENVF" | cut -d= -f2); TOKEN=$(grep '^SETUP_TOKEN=' "$ENVF" | cut -d= -f2)
ADMIN=$(grep '^ADMIN_HOST=' "$ENVF" | cut -d= -f2)
NODE_BIN=$(command -v node)
cat > /etc/systemd/system/$SVC.service <<EOF
[Unit]
Description=AL-HAQQ OVERSEAS panels (aho.bd)
After=network.target

[Service]
User=ahoapp
Group=ahoapp
WorkingDirectory=$APP
EnvironmentFile=$ENVF
ExecStart=$NODE_BIN server/server.js
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=true
ReadWritePaths=$DATA

[Install]
WantedBy=multi-user.target
EOF
cat > /usr/local/bin/$SVC-update <<EOF
#!/bin/bash
# copies a new commit of sjn6t9/aho-bd (branch $BR) into $APP and restarts the AL-HAQQ panels
export GIT_SSH_COMMAND="ssh -i $KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o BatchMode=yes"
cd $APP || exit 0
git fetch -q origin $BR || exit 0
if [ "\$(git rev-parse HEAD)" != "\$(git rev-parse origin/$BR)" ]; then
  git reset -q --hard origin/$BR
  npm install --omit=dev --no-audit --no-fund --loglevel=error
  systemctl restart $SVC
  echo "[\$(date '+%F %T')] live: \$(git log -1 --format='%h %s')" >> /var/log/$SVC-update.log
fi
EOF
chmod 755 /usr/local/bin/$SVC-update
cat > /etc/systemd/system/$SVC-update.service <<EOF
[Unit]
Description=AL-HAQQ OVERSEAS panels: update from GitHub
[Service]
Type=oneshot
ExecStart=/usr/local/bin/$SVC-update
EOF
cat > /etc/systemd/system/$SVC-update.timer <<EOF
[Unit]
Description=AL-HAQQ OVERSEAS panels: check GitHub every 2 minutes
[Timer]
OnBootSec=2min
OnUnitActiveSec=2min
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable -q --now $SVC $SVC-update.timer
systemctl restart $SVC
sleep 3
curl -sf "http://127.0.0.1:$PORT/api/health" >/dev/null && say "app is running on 127.0.0.1:$PORT" || { journalctl -u $SVC -n 30 --no-pager; fail "the app did not start"; }

# the one-time admin link: only the web server (PHP admin, super admin page) can read it
mkdir -p /var/lib/aho-portal-setup
printf 'https://%s/#setup-%s\n' "$ADMIN" "$TOKEN" > /var/lib/aho-portal-setup/link.txt
chown -R root:www-data /var/lib/aho-portal-setup; chmod 750 /var/lib/aho-portal-setup; chmod 640 /var/lib/aho-portal-setup/link.txt

say "3/5 DNS records for the test addresses"
ZONE=/etc/mam-dns/zones/aho.bd.json
if [ -f "$ZONE" ]; then
  cp "$ZONE" "$ZONE.bak.portal"
  node -e '
    const fs = require("fs"), f = process.argv[1];
    const z = JSON.parse(fs.readFileSync(f, "utf8"));
    for (const h of ["admin2", "agent2", "employer2", "candidate2"]) z[h] = [["A", "@self"]];
    fs.writeFileSync(f, JSON.stringify(z, null, 2) + "\n");
  ' "$ZONE" || { cp "$ZONE.bak.portal" "$ZONE"; fail "could not update $ZONE"; }
  chmod 644 "$ZONE"; systemctl restart mam-dns 2>/dev/null; sleep 1
else
  fail "no DNS zone file for aho.bd ($ZONE)"
fi

say "4/5 web server (Caddy)"
systemctl is-active --quiet caddy || fail "Caddy is not running"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
cp "$CF" "$CF.bak.portal"
awk '
  /^# AL-HAQQ OVERSEAS panels \(deploy\/aho-portal.sh\)$/ {skip=1; next}
  skip && /^}$/ {skip=0; next}
  !skip' "$CF.bak.portal" | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}' > "$CF.new"
printf '\n# AL-HAQQ OVERSEAS panels (deploy/aho-portal.sh)\n%s {\n\tencode gzip\n\trequest_body {\n\t\tmax_size 30MB\n\t}\n\treverse_proxy 127.0.0.1:%s\n}\n' "$(echo $HOSTS | sed 's/ /, /g')" "$PORT" >> "$CF.new"
if caddy validate --config "$CF.new" --adapter caddyfile >/dev/null 2>&1; then
  cp "$CF.new" "$CF"; rm -f "$CF.new"
  systemctl reload caddy || { cp "$CF.bak.portal" "$CF"; systemctl reload caddy; fail "Caddy reload failed (old Caddyfile restored)"; }
  say "Caddy: $HOSTS -> 127.0.0.1:$PORT (certificates on first visit)"
else
  caddy validate --config "$CF.new" --adapter caddyfile 2>&1 | tail -5; rm -f "$CF.new"; fail "Caddy rejected the block (Caddyfile unchanged)"
fi

say "5/5 check"
sleep 3
for h in $HOSTS; do
  say "  https://$h/ -> HTTP $(curl -s -o /dev/null -w '%{http_code}' --max-time 25 --resolve "$h:443:127.0.0.1" -k "https://$h/")"
done
touch /var/lib/mam-site/aho-portal.done
say "RESULT: AL-HAQQ panels are up for review at $HOSTS"
