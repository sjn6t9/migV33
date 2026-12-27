#!/bin/bash
# admin.alhaqqint.com: the admin panel of www.alhaqqint.com (deploy/alhaqqint/admin.html + the alhaqqint-form service), and the
# home page now comes from that service so the panel's settings show in it. If the service is down, the built page is served instead.
# Needs deploy/alhaqqint-api.sh first. Only the alhaqqint.com site block (/etc/caddy/alhaqqint.caddy) is changed.
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-alhaqqint-admin.log
set -uo pipefail
LOG=/var/log/mam-site-alhaqqint-admin.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
IP=201.18.199.223; SITE=/etc/caddy/alhaqqint.caddy; UNIT=/etc/systemd/system/alhaqqint-form.service
[ -f /var/lib/mam-site/alhaqqint-api.done ] && [ -f "$UNIT" ] && [ -f "$SITE" ] || fail "the site's service is not set up yet; will try again on the next update"
PORT=$(grep -oE '^Environment=PORT=[0-9]+' "$UNIT" | grep -oE '[0-9]+$'); [ -n "$PORT" ] || fail "no port in $UNIT"

say "1/3 service"
[ -f /opt/alhaqqint-form/page.mjs ] && [ -f /var/www/alhaqqint.com/page.html ] || fail "the new files are not copied yet; will try again on the next update"
sleep 5; H=$(curl -sf --max-time 10 "http://127.0.0.1:$PORT/")   # kept in a variable: with pipefail, "curl | grep -q" fails on a long page
[[ "$H" == *AL-HAQQ* ]] || { journalctl -u alhaqqint-form -n 20 --no-pager; fail "the service does not serve the home page"; }

say "2/3 waiting for DNS (admin.alhaqqint.com -> $IP)"
points_here() { curl -s --max-time 10 -H 'accept: application/dns-json' "https://cloudflare-dns.com/dns-query?name=$1&type=A" | grep -qF "\"data\":\"$IP\""; }
ready=0
for i in $(seq 1 10080); do   # every 2 minutes, up to 14 days
  if points_here admin.alhaqqint.com; then ready=1; break; fi
  sleep 120
done
[ $ready = 1 ] || fail "DNS does not point here yet; will try again on the next update"

say "3/3 web server (Caddy)"
CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
cp -a "$SITE" "$SITE.bak" || fail "could not back up $SITE"
undo() { cp -a "$SITE.bak" "$SITE"; systemctl reload caddy; }
cat > "$SITE" <<CADDY
# www.alhaqqint.com and admin.alhaqqint.com (deploy/alhaqqint-admin.sh)
www.alhaqqint.com {
	encode gzip
	root * /var/www/alhaqqint.com
	redir /setup https://admin.alhaqqint.com/ 302
	redir /setup/* https://admin.alhaqqint.com/ 302
	handle /api/* {
		request_body {
			max_size 20KB
		}
		reverse_proxy 127.0.0.1:$PORT
	}
	handle /media/* {
		reverse_proxy 127.0.0.1:$PORT
	}
	@private path /admin.html /page.html
	handle @private {
		respond 404
	}
	@home path / /index.html
	handle @home {
		reverse_proxy 127.0.0.1:$PORT {
			lb_try_duration 3s
			@down status 5xx
			handle_response @down {
				rewrite * /index.html
				file_server
			}
		}
	}
	handle {
		file_server
	}
	handle_errors {
		@page expression \`{http.error.status_code} >= 500 && {http.request.orig_uri.path} in ["/", "/index.html"]\`
		handle @page {
			rewrite * /index.html
			file_server {
				status 200
			}
		}
	}
}
alhaqqint.com {
	redir https://www.alhaqqint.com{uri} permanent
}
admin.alhaqqint.com {
	encode gzip
	root * /var/www/alhaqqint.com
	header {
		X-Robots-Tag "noindex, nofollow"
		X-Frame-Options DENY
		X-Content-Type-Options nosniff
		Referrer-Policy no-referrer
		Strict-Transport-Security "max-age=31536000"
		Content-Security-Policy "default-src 'self'; img-src 'self' https: data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
	}
	handle /api/* {
		request_body {
			max_size 4MB
		}
		reverse_proxy 127.0.0.1:$PORT
	}
	handle /media/* {
		reverse_proxy 127.0.0.1:$PORT
	}
	@files path /assets/* /airports.json /airport-geo.json /favicon.svg
	handle @files {
		file_server
	}
	handle {
		header Cache-Control no-cache
		rewrite * /admin.html
		file_server
	}
}
CADDY
chmod 644 "$SITE"
caddy validate --config "$CF" --adapter caddyfile >/tmp/alhaqqint-caddy.log 2>&1 || { tail -5 /tmp/alhaqqint-caddy.log; undo; fail "Caddy rejected the change (old site block restored)"; }
systemctl reload caddy || { undo; fail "Caddy reload failed (old site block restored)"; }
sleep 5
H=$(curl -s --max-time 20 https://www.alhaqqint.com/); [[ "$H" == *AL-HAQQ* ]] || { undo; fail "the home page did not load (old site block restored)"; }
for i in $(seq 1 24); do C=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 https://admin.alhaqqint.com/); [ "$C" = 200 ] && break; sleep 10; done   # the certificate takes a moment
say "  https://admin.alhaqqint.com/ -> HTTP $C"
touch /var/lib/mam-site/alhaqqint-admin.done
say "RESULT: the admin panel is at https://admin.alhaqqint.com/"
