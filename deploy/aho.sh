#!/bin/bash
# aho.bd (AL HAQQ OVERSEAS, a PHP + MySQL site) moved here from its old cPanel hosting. Run once, as root, by
# scripts/site-setup.cjs. Its e-mail stays on the old hosting: this server's DNS answers aho.bd with the old MX, SPF
# and DKIM records, and the site's own names point here. Progress: /var/log/mam-site-aho.log (no passwords in it).
set -uo pipefail
LOG=/var/log/mam-site-aho.log; touch "$LOG"; chmod 644 "$LOG"
exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
fail() { say "FAILED: $*"; exit 1; }
SRC="https://aho.bd/_mvneyifvnx44cepsttcrgx6ent"
OLDIP=199.188.206.41
WWW=/var/www/aho.bd
WORK=/var/tmp/aho-move
STATE=/var/lib/mam-site; mkdir -p "$STATE" /etc/mam-site; chmod 700 /etc/mam-site
MYIP=$(curl -s4 --max-time 8 https://api.ipify.org || hostname -I | awk '{print $1}')
say "START (this server $MYIP)"

say "1/7 PHP and MariaDB"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq >/dev/null 2>&1
apt-get install -y -qq php-fpm php-cli php-mysql php-mbstring php-curl php-gd php-xml php-zip php-intl mariadb-server unzip curl >/dev/null || fail "apt-get install"
systemctl enable -q --now mariadb || fail "mariadb did not start"
FPM=$(ls /run/php/php*-fpm.sock 2>/dev/null | head -1); FPMSVC=$(systemctl list-units --type=service --no-legend 'php*-fpm*' | awk '{print $1}' | head -1)
[ -n "$FPMSVC" ] && systemctl enable -q --now "$FPMSVC"; FPM=$(ls /run/php/php*-fpm.sock 2>/dev/null | head -1)
[ -n "$FPM" ] || fail "php-fpm socket not found"
PHPV=$(php -r 'echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;'); say "php $PHPV, fpm $FPM"
for ini in /etc/php/$PHPV/fpm/php.ini; do sed -i 's/^upload_max_filesize.*/upload_max_filesize = 64M/; s/^post_max_size.*/post_max_size = 64M/; s/^;\?date.timezone.*/date.timezone = Asia\/Dhaka/' "$ini"; done
systemctl restart "$FPMSVC"

say "2/7 Download from the old hosting"
FREE=$(df -Pm /var/tmp | awk 'NR==2{print $4}'); say "free disk: ${FREE} MB"; [ "${FREE:-0}" -gt 4000 ] || fail "less than 4 GB free"
mkdir -p "$WORK"; cd "$WORK"
get() { curl -fsSL --retry 3 --retry-delay 5 --resolve "aho.bd:443:$OLDIP" -o "$2" "$1" || fail "download $3"; say "got $3: $(du -h "$2" | cut -f1)"; }
[ -s db.sql.gz ] || get "$SRC/db.sql.gz" db.sql.gz "the database"
[ -s site.tar.gz.ok ] || { get "$SRC/site.tar.gz" site.tar.gz "the site files"; touch site.tar.gz.ok; }
[ -s admin.zip.ok ] || { get "https://aho.bd/admin.zip" admin.zip "admin.zip"; touch admin.zip.ok; }
gzip -t db.sql.gz || fail "the database file is damaged"; gzip -t site.tar.gz || fail "the site archive is damaged"

say "3/7 Site files"
rm -rf "$WORK/x"; mkdir -p "$WORK/x"; tar -xzf site.tar.gz -C "$WORK/x" || fail "unpacking"
TOP=$(dirname "$(find "$WORK/x" -maxdepth 5 -name index.php -path '*' | awk '{print length, $0}' | sort -n | head -1 | cut -d' ' -f2-)")
[ -f "$TOP/index.php" ] || fail "index.php not found in the archive"
mkdir -p "$WWW"; cp -a "$TOP/." "$WWW/"; cp admin.zip "$WWW/admin.zip"
say "files: $(find "$WWW" -type f | wc -l), $(du -sh "$WWW" | cut -f1)"

say "4/7 Database"
PWF=/etc/mam-site/aho.db; [ -s "$PWF" ] || { openssl rand -hex 18 > "$PWF"; chmod 600 "$PWF"; }; PW=$(cat "$PWF")
mysql -e "CREATE DATABASE IF NOT EXISTS aho_bd CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER IF NOT EXISTS 'aho_bd'@'localhost' IDENTIFIED BY '$PW'; ALTER USER 'aho_bd'@'localhost' IDENTIFIED BY '$PW'; GRANT ALL PRIVILEGES ON aho_bd.* TO 'aho_bd'@'localhost'; FLUSH PRIVILEGES;" || fail "creating the database"
if [ ! -f "$STATE/aho.db.loaded" ]; then
  zcat db.sql.gz | sed -E '/^(CREATE DATABASE|USE )/d' | mysql aho_bd || fail "loading the database"
  touch "$STATE/aho.db.loaded"
fi
say "tables: $(mysql -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='aho_bd'")"
CFG="$WWW/includes/config.php"
if [ -f "$CFG" ]; then
  sed -i -E "s/define\('DB_HOST',[^)]*\)/define('DB_HOST', 'localhost')/; s/define\('DB_USER',[^)]*\)/define('DB_USER', 'aho_bd')/; s/define\('DB_NAME',[^)]*\)/define('DB_NAME', 'aho_bd')/; s#define\('SITE_URL',[^)]*\)#define('SITE_URL', 'https://aho.bd/')#" "$CFG"
  php -r '$f=$argv[1]; $s=file_get_contents($f); $s=preg_replace("/define\\(\x27DB_PASS\x27,[^)]*\\)/", "define(\x27DB_PASS\x27, \x27".trim(file_get_contents($argv[2]))."\x27)", $s); file_put_contents($f,$s);' "$CFG" "$PWF"
  say "config.php now uses the new database"
fi
grep -rl "alhaocmq_aho" "$WWW" --include=*.php 2>/dev/null | head -5 | sed 's/^/note: old database name still in /'
chown -R www-data:www-data "$WWW"; find "$WWW" -type d -exec chmod 755 {} +; find "$WWW" -type f -exec chmod 644 {} +; chmod 640 "$CFG" 2>/dev/null

say "5/7 Web server"
if systemctl is-active --quiet caddy; then
  CF=$(systemctl cat caddy 2>/dev/null | grep -oE -- '--config [^ ]+' | head -1 | cut -d' ' -f2); CF=${CF:-/etc/caddy/Caddyfile}
  usermod -aG www-data caddy 2>/dev/null
  if ! grep -qE '^[[:space:]]*aho\.bd' "$CF"; then
    cp "$CF" "$CF.bak.aho"
    cat >> "$CF" <<CADDY

aho.bd, www.aho.bd {
	root * $WWW
	encode gzip
	request_body {
		max_size 64MB
	}
	@hidden path /includes/* /error_log /*.sql /*.sql.gz /.ht*
	respond @hidden 403
	php_fastcgi unix/$FPM
	file_server
}
CADDY
    if caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1; then systemctl restart caddy; say "Caddy: aho.bd added (HTTPS by itself once the name points here)"
    else cp "$CF.bak.aho" "$CF"; caddy validate --config "$CF" --adapter caddyfile 2>&1 | tail -3; fail "Caddy rejected the aho.bd block (old Caddyfile restored)"; fi
  else systemctl restart caddy; say "Caddy: aho.bd already there"; fi
  WEB=caddy
elif systemctl is-active --quiet nginx; then
  if [ -d /etc/nginx/sites-available ]; then NC=/etc/nginx/sites-available/aho.bd; else NC=/etc/nginx/conf.d/aho.bd.conf; fi
  if [ ! -f "$NC" ]; then cat > "$NC" <<NGINX
server {
    listen 80;
    listen [::]:80;
    server_name aho.bd www.aho.bd;
    root $WWW;
    index index.php index.html;
    client_max_body_size 64m;
    location ~ ^/(includes/|error_log|\.ht) { deny all; }
    location / { try_files \$uri \$uri/ /index.php?\$query_string; }
    location ~ \.php\$ { include snippets/fastcgi-php.conf; fastcgi_pass unix:$FPM; }
}
NGINX
    [ -d /etc/nginx/sites-enabled ] && ln -sf "$NC" /etc/nginx/sites-enabled/aho.bd; fi
  nginx -t >/dev/null 2>&1 && systemctl reload nginx && say "nginx: aho.bd added" || { rm -f /etc/nginx/sites-enabled/aho.bd; fail "nginx rejected the aho.bd site"; }
  # HTTPS once aho.bd points here: try every 10 minutes
  cat > /usr/local/bin/aho-https <<'HT'
#!/bin/bash
grep -q "listen 443" /etc/nginx/sites-available/aho.bd 2>/dev/null && exit 0
ME=$(curl -s4 --max-time 8 https://api.ipify.org); [ "$(getent ahostsv4 aho.bd | awk '{print $1; exit}')" = "$ME" ] || exit 0
command -v certbot >/dev/null || apt-get install -y -qq certbot python3-certbot-nginx >/dev/null
certbot --nginx -d aho.bd -d www.aho.bd --non-interactive --agree-tos --register-unsafely-without-email --redirect >>/var/log/mam-site-aho.log 2>&1
HT
  chmod 755 /usr/local/bin/aho-https; echo "*/10 * * * * root /usr/local/bin/aho-https" > /etc/cron.d/aho-https
  WEB=nginx
else fail "no Caddy or nginx running"; fi

say "6/7 DNS for aho.bd (e-mail stays at the old hosting)"
mkdir -p /etc/mam-dns/zones; chmod 755 /etc/mam-dns /etc/mam-dns/zones
DKIM='v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAv1GKJ96dMjRTz2ljpYrVaoQGRTNeKZe1MMyVK1Am+MUuhoRfxQ91bgr+TKpU6rdt80Fs4jDnlvvDCeMxcO1w5iot07S3csmyalvCfbFXgK5RC5k6U+QgMm2DrEjDxyKg1JAKm34o2TMSP7xrKer0XmGBpGSQK7r0TE5KDz/j3ax3PoDH8OjN4h+yXMFwiQ2Z1jgzP1M3bSsROFDVWjSrlvTOVDJ9JtQfTrKpqbBvEB663y3FwFNkuJWQ112GQyQ2g8PE+2MuFsmt8Cfxofh6ftnJ1Ddd9FYvG0C3H682sY+OacCIwdXJ54km3zZmsxCfMadSCTm9fAvWznmGKpF15wIDAQAB;'
cat > /etc/mam-dns/zones/aho.bd.json <<JSON
{
  "@": [["A","@self"], ["MX",5,"mx1-hosting.jellyfish.systems"], ["MX",10,"mx2-hosting.jellyfish.systems"], ["MX",20,"mx3-hosting.jellyfish.systems"],
        ["TXT","v=spf1 +a +mx +ip4:199.188.205.21 +ip4:$MYIP include:spf.web-hosting.com ~all"]],
  "www": [["A","@self"]],
  "mail": [["A","$OLDIP"]], "webmail": [["A","$OLDIP"]], "cpanel": [["A","$OLDIP"]], "autoconfig": [["A","$OLDIP"]], "autodiscover": [["A","$OLDIP"]], "ftp": [["A","$OLDIP"]],
  "api": [["A","$OLDIP"]],
  "default._domainkey": [["TXT","$DKIM"]],
  "_dmarc": [["TXT","v=DMARC1; p=none;"]]
}
JSON
chmod 644 /etc/mam-dns/zones/aho.bd.json
if [ -f /etc/systemd/system/mam-dns.service ]; then
  grep -q "DNS_ZONES=[^ ]*aho.bd" /etc/systemd/system/mam-dns.service || sed -i -E 's/DNS_ZONES=([^ ]+)/DNS_ZONES=\1,aho.bd/' /etc/systemd/system/mam-dns.service
  systemctl daemon-reload; systemctl restart mam-dns; sleep 1
  systemctl is-active --quiet mam-dns && say "DNS: answering for aho.bd ($(grep -oE 'DNS_NS=[^ ]+' /etc/systemd/system/mam-dns.service))" || fail "mam-dns did not restart"
  command -v dig >/dev/null || apt-get install -y -qq dnsutils >/dev/null
  say "check: A $(dig +short @$MYIP aho.bd A) | MX $(dig +short @$MYIP aho.bd MX | tr '\n' ' ') | NS $(dig +short @$MYIP aho.bd NS | tr '\n' ' ')"
else say "note: mam-dns service not found; DNS for aho.bd not set"; fi

say "7/7 Test"
T=$(cd "$WWW" && sudo -u www-data php -d display_errors=1 -r '$_SERVER["HTTP_HOST"]="aho.bd"; $_SERVER["REQUEST_URI"]="/"; $_SERVER["SERVER_NAME"]="aho.bd"; $_SERVER["REQUEST_METHOD"]="GET"; include "index.php";' 2>&1 | head -c 200000)
say "home page: $(echo "$T" | grep -o '<title>[^<]*' | head -1 | sed 's/<title>//') | bytes $(echo "$T" | wc -c) | db errors: $(echo "$T" | grep -ci 'connection failed\|mysqli_sql_exception\|Access denied')"
touch "$STATE/aho.done"
say "RESULT: aho.bd is ready on this server ($WEB). Point aho.bd's name servers here to switch."
