#!/bin/bash
# aho.bd: keep the homepage team photos on aho.bd itself instead of loading them from alhaqqoverseas.com.
# Downloads them once into /var/www/aho.bd/assets/images/team/ (not in git; a deploy never deletes them).
# Run once, as root, by scripts/site-setup.cjs. Safe to run again. Log: /var/log/mam-site-aho-team-photos.log
set -uo pipefail
LOG=/var/log/mam-site-aho-team-photos.log; touch "$LOG"; chmod 644 "$LOG"; exec >>"$LOG" 2>&1
say() { echo "[$(date '+%F %T')] $*"; }
WWW=/var/www/aho.bd
DIR=$WWW/assets/images/team
[ -d "$WWW" ] || { say "aho.bd is not on this server yet; will try again on the next update"; exit 1; }
mkdir -p "$DIR"
is_image() { # PNG, JPEG, GIF or WEBP by their first bytes (works without the "file" command)
  local h; h=$(head -c 12 "$1" | od -An -tx1 | tr -d ' \n')
  case $h in 89504e47*|ffd8ff*|47494638*|52494646????????57454250*) return 0;; *) return 1;; esac
}

URLS="
https://alhaqqoverseas.com/wp-content/uploads/2026/05/resized_image_1.png
https://alhaqqoverseas.com/wp-content/uploads/2026/05/resized_image_3.png
https://alhaqqoverseas.com/wp-content/uploads/2026/05/resized_image_4.png
https://alhaqqoverseas.com/wp-content/uploads/2026/05/resized_image_5.png
https://alhaqqoverseas.com/wp-content/uploads/2026/05/resized_new_image.png
https://alhaqqoverseas.com/wp-content/uploads/2026/06/IMG_0953.jpg
https://alhaqqoverseas.com/wp-content/uploads/2026/06/PHOTO-2026-06-14-15-05-51.jpg
"
ok=0; bad=0
for u in $URLS; do
  f=$DIR/$(basename "$u")
  if [ -s "$f" ] && is_image "$f"; then say "  have $(basename "$f")"; ok=$((ok+1)); continue; fi
  if curl -fsSL --max-time 60 -A 'Mozilla/5.0 (aho.bd photo copy)' -o "$f.part" "$u" \
     && [ "$(stat -c %s "$f.part")" -gt 1000 ] && is_image "$f.part"; then
    mv "$f.part" "$f"; chmod 644 "$f"; say "  saved $(basename "$f") ($(stat -c %s "$f") bytes)"; ok=$((ok+1))
  else
    rm -f "$f.part"; say "  FAILED $u"; bad=$((bad+1))
  fi
done
chown -R www-data:www-data "$DIR" 2>/dev/null
say "RESULT: $ok photo(s) on aho.bd, $bad failed"
# only mark done when every photo is here, so a failed one is retried on the next update
[ "$bad" -eq 0 ] && touch /var/lib/mam-site/aho-team-photos.done
exit 0
