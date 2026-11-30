#!/bin/bash
# aho.bd updates itself from its own GitHub repository (sjn6t9/aho-bd, private): a read-only deploy key, and a timer
# that every 2 minutes copies a new commit over /var/www/aho.bd (uploads, config.php, admin.zip are never touched)
# and runs new sql/*.sql files once. Progress: /var/log/mam-site-aho-git.log
set -uo pipefail
LOG=/var/log/mam-site-aho-git.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
KEY=/root/.ssh/aho_deploy
mkdir -p /root/.ssh && chmod 700 /root/.ssh
[ -f "$KEY" ] || ssh-keygen -q -t ed25519 -N "" -C "aho.bd server (read-only deploy key)" -f "$KEY"
ssh-keyscan -t ed25519,rsa github.com 2>/dev/null >> /root/.ssh/known_hosts; sort -u -o /root/.ssh/known_hosts /root/.ssh/known_hosts
say "DEPLOY KEY (add to github.com/sjn6t9/aho-bd → Settings → Deploy keys, read-only): $(cat $KEY.pub)"
cat > /usr/local/bin/aho-update <<'UP'
#!/bin/bash
# copies a new commit of sjn6t9/aho-bd over the live aho.bd files
LOG=/var/log/mam-site-aho-git.log; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
export GIT_SSH_COMMAND="ssh -i /root/.ssh/aho_deploy -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o BatchMode=yes"
R=/opt/aho-bd; WWW=/var/www/aho.bd; ST=/var/lib/mam-site; mkdir -p "$ST"
if [ ! -d "$R/.git" ]; then git clone -q git@github.com:sjn6t9/aho-bd.git "$R" 2>/tmp/aho-clone.err || { grep -q "denied\|not found\|Repository not found" /tmp/aho-clone.err && [ ! -f "$ST/aho.waitkey" ] && { say "waiting for the deploy key to be added on GitHub"; touch "$ST/aho.waitkey"; }; exit 0; }; say "repository cloned"; fi
git -C "$R" fetch -q origin main 2>/dev/null || exit 0
NEW=$(git -C "$R" rev-parse origin/main); OLD=$(cat "$ST/aho.rev" 2>/dev/null)
[ "$NEW" = "$OLD" ] && exit 0
git -C "$R" reset -q --hard origin/main
( cd "$R" && tar -cf - --exclude=./.git --exclude=./includes/config.php --exclude=./uploads --exclude='*/uploads' --exclude=error_log --exclude=./admin.zip --exclude=./sql --exclude=./CLAUDE.md --exclude=./.gitignore . ) | tar -xf - -C "$WWW"
chown -R www-data:www-data "$WWW"
touch "$ST/aho.sql.done"
for f in $(ls "$R"/sql/*.sql 2>/dev/null | sort); do b=$(basename "$f"); grep -qx "$b" "$ST/aho.sql.done" && continue
  if mysql aho_bd < "$f"; then echo "$b" >> "$ST/aho.sql.done"; say "database: ran $b"; else say "database: $b FAILED (will try again next time)"; fi; done
echo "$NEW" > "$ST/aho.rev"; say "live: $(git -C "$R" log -1 --format='%h %s')"
UP
chmod 755 /usr/local/bin/aho-update
cat > /etc/systemd/system/aho-update.service <<'S'
[Unit]
Description=aho.bd: copy new commits from GitHub
[Service]
Type=oneshot
ExecStart=/usr/local/bin/aho-update
S
cat > /etc/systemd/system/aho-update.timer <<'T'
[Unit]
Description=aho.bd: check GitHub every 2 minutes
[Timer]
OnBootSec=1min
OnUnitActiveSec=2min
[Install]
WantedBy=timers.target
T
systemctl daemon-reload; systemctl enable -q --now aho-update.timer
say "timer on: aho.bd follows sjn6t9/aho-bd (main) every 2 minutes"
touch /var/lib/mam-site/aho-git.done
