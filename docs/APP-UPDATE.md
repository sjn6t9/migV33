# MigV33 অ্যাপ আপডেট সিস্টেম

MigV33 Android অ্যাপ আসলে migv33.com ওয়েবসাইট (TWA)। প্যাকেজ: `com.migv33.twa` (কখনো বদলানো যাবে না)।

## ক) সাধারণ আপডেট — ৯০% ক্ষেত্রে (Play Console লাগে না)
নতুন feature, design, bug fix, চ্যাট/গেম পরিবর্তন — সব এভাবে:
1. Claude-কে পরিবর্তন বলো → Claude `main`-এ push করে।
2. VPS-এর cron নিজে pull করে (দরকার হলে হাতে: `cd /opt/migv33 && git pull`)।
3. শুধু `server.js` বা `package.json` বদলালে: `systemctl restart migv33`।
4. ফোনে অ্যাপ বন্ধ করে খুললেই নতুন version। Google review লাগে না।

## খ) নতুন AAB — কেবল এই ক্ষেত্রে
অ্যাপের নাম/আইকন বদল, Google-এর নতুন target Android বাধ্যতামূলক হলে, manifest/theme/display mode-এর বড় পরিবর্তন।
1. pwabuilder.com → `https://migv33.com` → Android package।
2. Package ID `com.migv33.twa`; **আগের একই signing.keystore** ব্যবহার করো।
3. Version code আগেরটার চেয়ে ১ বেশি (এখন 1 → পরেরটা 2)। Version name-ও বাড়াও (1.0.0.0 → 1.1.0.0)।
4. ডাউনলোড করা zip থেকে `.aab` নাও।
5. Play Console → MigV33 → Test and release → (এখন Closed testing; Production চালু হলে Production) → Create new release → AAB আপলোড → Release notes → Review → Rollout।
6. Review শেষে (কয়েক ঘণ্টা–৩ দিন) update live।

Release notes:
```
<en-US>
What's new:
- [এক লাইনে কী বদলেছে]
- Bug fixes and improvements
</en-US>
```

## গ) Store listing (screenshot/description/icon)
Play Console → Grow → Store presence → Main store listing → Edit → Save → Send for review। AAB লাগে না।

## ঘ) অবশ্য-রক্ষণীয়
- `signing.keystore` + পাসওয়ার্ড হারালে অ্যাপ আর আপডেট করা যাবে না। অন্তত ২ জায়গায় backup রাখো; কারো সাথে শেয়ার করো না। Claude-কে চ্যাটে পাসওয়ার্ড দিও না।
- `https://migv33.com/.well-known/assetlinks.json`-এর fingerprint অ্যাপ-সাইনিং key-র সাথে মিলতে হবে। Play App Signing চালু থাকলে Play Console → App integrity → App signing key certificate-এর SHA-256-ও ওই ফাইলে যোগ করতে হবে। না মিললে অ্যাপে address bar দেখা যায়।
- Facebook-এর জন্য এই ৩ পাতা সবসময় live: `/privacy.html`, `/terms.html`, `/data-deletion.html`।
- Production-এ যেতে: কমপক্ষে ১২ tester opt-in করে ১৪ দিন থাকতে হবে, তারপর "Apply for production"। Opt-in লিংক: https://play.google.com/apps/testing/com.migv33.twa

## ঙ) Claude দিয়ে কাজের ধাপ
| তুমি বলবে | Claude করবে |
|---|---|
| "MigV33-তে [পরিবর্তন] করো" | কোড বদলায়, test করে, push করে; restart লাগলে বলে দেয় |
| "নতুন AAB বানাও" | PWABuilder-এর ধাপ/ফাইল তৈরিতে সাহায্য, version বাড়ানো; keystore ফাইল তুমি দাও, পাসওয়ার্ড তুমি নিজে বসাও |
| "Play Console-এ release দাও" | Release notes লিখে দেয়; আপলোড, রোলআউট আর সাবমিট তুমি নিজে করো |
| "Listing-এর screenshot বানাও" | ছবি/লেখা বানায়; Play Console-এ বসাও তুমি |
