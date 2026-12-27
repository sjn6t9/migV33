#!/bin/bash
# www.alhaqqint.com: the inquiry form's mail service (deploy/alhaqqint-form/server.mjs) and its address /api/inquiry in Caddy.
# Needs deploy/alhaqqint.sh first. Only the alhaqqint.com site block is changed; the mail server's settings are not touched.
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-alhaqqint-form.log
set -uo pipefail
LOG=/var/log/mam-site-alhaqqint-form.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
SRC=/opt/mam-overseas; APP=/opt/alhaqqint-form; SITE=/etc/caddy/alhaqqint.caddy; SVC=alhaqqint-form
[ -f /var/lib/mam-site/alhaqqint.done ] && [ -f "$SITE" ] || fail "www.alhaqqint.com is not set up yet; will try again on the next update"

say "1/2 mail service"
[ -d "$SRC/node_modules/nodemailer" ] || fail "nodemailer is missing in $SRC"
mkdir -p "$APP/node_modules" && cp "$SRC/deploy/alhaqqint-form/server.mjs" "$APP/" && cp -r "$SRC/node_modules/nodemailer" "$APP/node_modules/" || fail "could not copy the service"
chmod -R a+rX "$APP"
systemctl stop $SVC 2>/dev/null
PORT=3190; while ss -ltn | awk '{print $4}' | grep -qE "[:.]$PORT\$"; do PORT=$((PORT + 1)); done
DKIM=/etc/opendkim/keys/mamandmam.bd/mail.private   # the key published for aho.bd too (deploy/aho-shared.sh)
CRED=""; [ -f "$DKIM" ] && CRED="LoadCredential=dkim:$DKIM"
cat > /etc/systemd/system/$SVC.service <<UNIT
[Unit]
Description=www.alhaqqint.com inquiry form
After=network.target

[Service]
DynamicUser=yes
WorkingDirectory=$APP
Environment=PORT=$PORT
$CRED
ExecStart=$(command -v node) server.mjs
Restart=always
RestartSec=5
MemoryMax=150M
ProtectHome=true
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload; systemctl enable -q $SVC; systemctl restart $SVC; sleep 3
curl -sf --max-time 10 "http://127.0.0.1:$PORT/" >/dev/null || { journalctl -u $SVC -n 20 --no-pager; fail "the service does not answer on 127.0.0.1:$PORT"; }

say "2/2 web server (Caddy)"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
cp -a "$SITE" "$SITE.bak"
cat > "$SITE" <<CADDY
# www.alhaqqint.com (deploy/alhaqqint.sh, deploy/alhaqqint-form.sh)
www.alhaqqint.com {
	encode gzip
	handle /api/inquiry {
		request_body {
			max_size 20KB
		}
		reverse_proxy 127.0.0.1:$PORT
	}
	handle {
		root * /var/www/alhaqqint.com
		file_server
	}
}
alhaqqint.com {
	redir https://www.alhaqqint.com{uri} permanent
}
CADDY
caddy validate --config "$CF" --adapter caddyfile >/tmp/alhaqqint-caddy.log 2>&1 || { tail -5 /tmp/alhaqqint-caddy.log; cp -a "$SITE.bak" "$SITE"; fail "Caddy rejected the change (old site block restored)"; }
systemctl reload caddy || { cp -a "$SITE.bak" "$SITE"; systemctl reload caddy; fail "Caddy reload failed (old site block restored)"; }
sleep 3
say "  /api/inquiry -> HTTP $(curl -s -o /dev/null -w '%{http_code}' --max-time 20 https://www.alhaqqint.com/api/inquiry)"
touch /var/lib/mam-site/alhaqqint-form.done
say "RESULT: the inquiry form sends to info@alhaqqint.com"
