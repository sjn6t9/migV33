# Migv33 — Google Play submission pack

## 1. App details (use these exactly)
- App name: **Migv33**
- Package name (applicationId): **com.migv33.app** (can never be changed after first upload)
- Default language: English (United States)
- App or game: **App** — Category: **Social** (alt: Communication)
- Free app, no ads, no in-app purchases (virtual coins are earned in-app; confirm no real-money purchase/cash-out exists)
- Website: https://migv33.com — Support email: support@migv33.com
- Privacy policy URL: https://migv33.com/privacy.html
- Terms: https://migv33.com/terms.html
- Account deletion URL (Data safety form asks for it): https://migv33.com/privacy.html  (section on deleting your account; explains Settings → Delete account, and email "Delete my account")
- Target audience: **18+ only** (policy already says 18+)

## 2. Store listing text
**Short description (max 80):**
Chat rooms, private chats, friends, calls and games — all in one app.

**Full description (max 4000):**
Migv33 is a social chat community. Join public chat rooms from many countries, make friends, send private messages, photos and voice messages, and relax with fun games.

• Chat rooms — join and switch between multiple rooms; swipe left/right between open rooms
• Friends & private chat — add friends, send photos and voice messages, make audio and video calls
• Games — play with friends using free in-app coins (no real money)
• Profile — avatar, cover photo, level and XP, gifts
• Notifications — calls and messages even when the app is closed
• Day and Night mode

For adults 18+. Be kind: you can block and report users. Questions: support@migv33.com

## 3. Graphics (in this folder)
- app-icon-512.png — 512×512 icon
- feature-graphic-1024x500.png — feature graphic
- screenshot-1..4 — phone screenshots 1080×1920 (made from a TEST server with empty data; replace with real screenshots from the live app before publishing if you want fuller-looking rooms)

## 4. Build the Android file (.aab) — easiest way, no Android Studio
1. Push/deploy this commit so migv33.com serves the new /manifest.json and /icons/*.
2. Open https://www.pwabuilder.com → enter `https://migv33.com` → Start.
3. Package for stores → **Android** → Google Play. Set: Package ID `com.migv33.app`, App name `Migv33`, Version 1 / 1.0.0, Signing key: **Create new**.
4. Download the zip. It contains the **.aab**, the **signing keystore + passwords file**, and an `assetlinks.json`.
   **Keep the keystore + passwords safe in 2 places. If lost you cannot update the app.**
5. Upload the .aab in Play Console (see §5). Turn on **Play App Signing** (default).
6. Play Console → Test and release → **App integrity → App signing**: copy the **SHA-256 certificate fingerprint** (the *App signing key*, not upload key). Put it into `public/.well-known/assetlinks.json`:
```
[{"relation":["delegate_permission/common.handle_all_urls"],
  "target":{"namespace":"android_app","package_name":"com.migv33.app",
  "sha256_cert_fingerprints":["AA:BB:...:FF"]}}]
```
   Deploy it (requires `systemctl restart migv33` once for the new /.well-known route). Check https://migv33.com/.well-known/assetlinks.json opens. Without this the app shows a browser address bar.

## 5. Play Console checklist
1. Create app → name, language, App, Free, accept declarations.
2. **App access**: login is required → add a reviewer test account (username + password) with instructions.
3. **Ads**: No.
4. **Content rating** questionnaire: category Social/Communication; users can interact + share user-generated content = Yes; simulated gambling-style games (Teen Patti/Dice/Lowcard with virtual coins, no real money) = declare as *simulated gambling*; expect Mature/17+ or similar rating.
5. **Target audience**: 18+ only. Not for children.
6. **Data safety** (matches your privacy policy):
   - Collected: Personal info (username/ID, name, optional email, date of birth, gender, country), Photos, Audio (voice messages/calls), Messages (chat, mail), User IDs, App activity (coins, XP, game history), Device/notification token (web push). 
   - Purpose: app functionality, account management. Not for ads. Not sold. 
   - Shared with third parties: No (confirm nothing is sent to analytics/ad SDKs).
   - Encrypted in transit: Yes (HTTPS). Users can request deletion: Yes (in app + URL above).
7. **Privacy policy**: add URL above. (I fixed one line that wrongly said passwords are handled by Firebase — your server hashes them itself. Please re-read the whole policy once.)
8. **Government/financial/health apps**: none. **News app**: No.
9. **User-generated content policy** (Google requires): in-app **report** and **block** for users + a moderation process + terms. You have block (Settings → Privacy) and a report option; make sure *report message/user* is easy to find, and reply to reports.
10. Store listing: paste §2 text, upload §3 graphics.
11. Production release: upload .aab. New personal developer accounts must first run **closed testing with 12+ testers for 14 days** before Production — plan for that.

## 6. Risks to know about
- **Simulated gambling games**: allowed with correct rating, but if coins can ever be bought or cashed out for real money the app will be rejected (real-money gambling needs a licence).
- **Thin wrapper**: this is a website packaged as an app (Trusted Web Activity). It is accepted if the site works well as an app, has push notifications (it has) and is not just a plain website. Keep push notifications and install-style behaviour working.
- Calls/voice need microphone/camera permission inside Chrome; the first call will ask the user.
