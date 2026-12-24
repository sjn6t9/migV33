# Migv33 — Google Play-তে submit করার ধাপ (বাংলা)

## ধাপ ০ — আগে সার্ভার ঠিক করুন (VPS-এ একবার)
hPanel web terminal-এ:
cd /opt/migv33 && systemctl restart migv33
তারপর ব্রাউজারে খুলে দেখুন (সবগুলো খুলতে হবে):
- https://migv33.com/manifest.json
- https://migv33.com/icons/icon-512.png
- https://migv33.com/privacy.html
- https://migv33.com/.well-known/assetlinks.json  (এখন [] দেখাবে — ঠিক আছে)

## ধাপ ১ — Google Play Developer অ্যাকাউন্ট
1. https://play.google.com/console → সাইন আপ (Google account), ফি ২৫ ডলার (এককালীন)।
2. পরিচয় যাচাই (ID + ঠিকানা) করুন — কয়েক দিন লাগতে পারে।
3. ব্যক্তিগত অ্যাকাউন্ট হলে Production-এ যাওয়ার আগে ১২ জন টেস্টার নিয়ে ১৪ দিন Closed testing লাগবে।

## ধাপ ২ — .aab ফাইল বানান (PWABuilder, কোড লাগে না)
1. https://www.pwabuilder.com → URL: https://migv33.com → Start।
2. Package for stores → Android → Generate package।
3. Package ID: com.migv33.app | App name: Migv33 | Version: 1 / 1.0.0 | Signing key: Create new।
4. Download করুন। জিপের ভেতর: .aab ফাইল, signing keystore + পাসওয়ার্ডের ফাইল, assetlinks.json।
5. keystore ফাইল ও পাসওয়ার্ড দুই জায়গায় রাখুন (Google Drive + ফোন/পেনড্রাইভ)। হারালে অ্যাপ আপডেট করা যাবে না।

## ধাপ ৩ — Play Console-এ অ্যাপ তৈরি
1. Create app → নাম Migv33 → ভাষা English (US) → App → Free → ঘোষণাগুলো টিক দিন।
2. Dashboard-এর কাজগুলো একে একে শেষ করুন:
   - App access: লগইন লাগে → একটা টেস্ট অ্যাকাউন্টের username/password দিন (রিভিউয়ারের জন্য)।
   - Ads: No।
   - Content rating: প্রশ্নপত্র পূরণ করুন — Social/Communication, ইউজার কনটেন্ট শেয়ার = Yes, simulated gambling (ভার্চুয়াল কয়েনে Teen Patti/Dice) = Yes, real money = No।
   - Target audience: 18+ only।
   - Data safety: playstore/PLAY-STORE-GUIDE.md-এর ৫ নম্বর ধাপের তালিকা অনুযায়ী।
   - Privacy policy: https://migv33.com/privacy.html
   - Account deletion URL: https://migv33.com/privacy.html
3. Main store listing: playstore/PLAY-STORE-GUIDE.md থেকে ছোট ও বড় বর্ণনা কপি করুন; app-icon-512.png, feature-graphic-1024x500.png আর স্ক্রিনশট (screenshot-*.png) আপলোড করুন।

## ধাপ ৪ — আপলোড ও টেস্ট
1. Test and release → Testing → Closed testing → Create track → Create release।
2. .aab আপলোড করুন (Play App Signing চালু রাখুন) → Release name 1.0.0 → Save → Review → Start rollout।
3. Testers: ১২+ জনের Gmail ঠিকানা দিন, তাদের opt-in লিংক পাঠান। ১৪ দিন টেস্ট চালিয়ে যান।

## ধাপ ৫ — assetlinks ঠিক করুন (না করলে অ্যাপে ব্রাউজারের বার দেখাবে)
1. Play Console → Test and release → App integrity → App signing → "App signing key certificate" থেকে SHA-256 কপি করুন।
2. GitHub repo (sjn6t9/migV33) → public/.well-known/assetlinks.json খুলে নিচেরটা বসান (AA:BB… এর জায়গায় আপনার SHA-256):
[{"relation":["delegate_permission/common.handle_all_urls"],"target":{"namespace":"android_app","package_name":"com.migv33.app","sha256_cert_fingerprints":["AA:BB:CC:..."]}}]
3. VPS auto-pull করবে; https://migv33.com/.well-known/assetlinks.json খুলে দেখুন।

## ধাপ ৬ — Production
১৪ দিন পর Dashboard → Apply for production → প্রশ্নের উত্তর দিন → Production release → Review-এ পাঠান। রিভিউ ৩–৭ দিন লাগতে পারে।

## সতর্কতা
- কয়েন কখনো টাকা দিয়ে কেনা/ভাঙানো গেলে Google অ্যাপ বাতিল করবে।
- রিপোর্ট ও ব্লক অপশন সহজে খুঁজে পাওয়া যেতে হবে।
- প্রাইভেসি পলিসি আসল ডেটা-ব্যবহারের সাথে মিলতে হবে।
