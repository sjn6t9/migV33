// Inlines the esbuild output (build/main.js + build/main.css) into one dist/index.html.
import fs from "node:fs";
import crypto from "node:crypto";
import { RUNNER } from "../src/runnerSprite.js";
// static files (logo, icons, manifest) are copied as they are
fs.cpSync("public", "dist", { recursive: true });
// language dictionaries: i18n/keys.json + i18n/pats.json (English) and i18n/<code>.tsv ("index<TAB>translation", "P<index>" for patterns)
const keys = JSON.parse(fs.readFileSync("i18n/keys.json", "utf8")), pats = JSON.parse(fs.readFileSync("i18n/pats.json", "utf8"));
fs.mkdirSync("dist/i18n", { recursive: true });
const dicts = {};
for (const f of fs.readdirSync("i18n").filter(f => /^[a-z]{2}\.tsv$/.test(f))) {
  const code = f.slice(0, -4); const k = {}, p = [];
  for (const line of fs.readFileSync("i18n/" + f, "utf8").split(/\r?\n/)) {
    const m = line.match(/^(P?)(\d+)(?:\t|\s*\|\s?)(.+)$/); if (!m) continue;
    const tr = m[3].replace(/\\n/g, "\n").trim();
    if (m[1]) { if (pats[+m[2]] != null) p.push([pats[+m[2]].replace(/\\n|\n/g, " ").replace(/\s+/g, " ").trim(), tr.replace(/\s+/g, " ")]); } else if (keys[+m[2]] != null) k[keys[+m[2]]] = tr;
  }
  dicts[code] = JSON.stringify({ k, p });
}
const i18nV = crypto.createHash("sha1").update(Object.values(dicts).join("")).digest("hex").slice(0, 8);
for (const [code, json] of Object.entries(dicts)) { fs.writeFileSync(`dist/i18n/${code}.json`, json); console.log(`dist/i18n/${code}.json (${Math.round(json.length / 1024)} KB)`); }
const css = fs.readFileSync("build/main.css", "utf8");
const js = `var __I18N_V__=${JSON.stringify(i18nV)};` + fs.readFileSync("build/main.js", "utf8").replace(/<\/script/g, "<\\/script");
// The start-up screen is in the HTML itself, before the site's big style and script: the logo and the runner on the loading bar
// show within moments while the rest is still downloading. It counts 0% → 100% once (slower and slower while waiting);
// the site calls window.__preDone() when the server has answered, then it runs to 100% and fades out.
const PRE = `<div id="pre" class="boot-splash" aria-live="polite" role="status">
<img src="/brand/logo-w160.webp?v=2" srcset="/brand/logo-w160.webp?v=2 1x, /brand/logo-w320.webp?v=2 2x" width="115" height="72" alt="">
<div class="loader" id="pre-ld" style="--lw:min(380px,calc(100vw - 60px))"><div class="ld-track" style="padding-top:136px"><span class="ld-man" style="visibility:hidden"></span><div class="ld-bar"><i></i></div></div><span class="ld-txt">Loading… 0%</span></div>
</div>
<style>#pre{position:fixed;inset:0;z-index:2147483000;transition:opacity .3s;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#f3f7f5;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#pre.gone{opacity:0;pointer-events:none}#pre .loader{display:flex;flex-direction:column;align-items:center;gap:4px;max-width:100%}
#pre .ld-track{position:relative;width:var(--lw);max-width:100%}#pre .ld-man{position:absolute;bottom:22px;left:0;background-repeat:no-repeat;animation:pre-run .8s steps(16) infinite}
@keyframes pre-run{from{background-position:0 0}to{background-position:calc(var(--fw) * -16) 0}}
#pre .ld-bar{height:22px;border:2px solid #76869a;border-radius:6px;background:#fff;padding:2px;box-sizing:border-box;overflow:hidden;margin:0 4px}
#pre .ld-bar i{display:block;height:100%;width:0;border-radius:2px;background:linear-gradient(#bff5aa,#6ed75a 35%,#128a1c);-webkit-mask:repeating-linear-gradient(90deg,#000 0 11px,transparent 11px 14px);mask:repeating-linear-gradient(90deg,#000 0 11px,transparent 11px 14px)}
#pre .ld-txt{font-weight:700;font-size:13.5px;color:#14462a;font-variant-numeric:tabular-nums}
:root[data-theme=dark] #pre{background:#08130f}:root[data-theme=dark] #pre .ld-txt{color:#cfeedd}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) #pre{background:#08130f}:root:not([data-theme=light]) #pre .ld-txt{color:#cfeedd}}</style>
<script>(function(){var R=window.__RUNNER=${JSON.stringify(RUNNER)};
var el=document.getElementById("pre"),ld=document.getElementById("pre-ld"),man=ld.querySelector(".ld-man"),fill=ld.querySelector("i"),txt=ld.querySelector(".ld-txt"),tr=ld.querySelector(".ld-track");
var size=Math.min(380,(window.innerWidth||400)-60),h=Math.round(size*.37),w=Math.round(h*R.w/R.h);
ld.style.setProperty("--lw",size+"px");tr.style.paddingTop=(h-4)+"px";
man.style.cssText="visibility:hidden;width:"+w+"px;height:"+h+"px;margin-left:"+(-Math.round(w*75/120))+"px;--fw:"+w+"px;background-image:url("+R.src+");background-size:"+(w*R.frames)+"px "+h+"px";
var t0=0,p=0,fin=0,fp=0,go=false,raf=window.requestAnimationFrame||function(f){return setTimeout(function(){f(Date.now())},16)},now=function(){return window.performance?performance.now():Date.now()};
function tick(t){if(fin){p=Math.min(100,fp+(100-fp)*Math.min(1,(t-fin)/380))}else p=Math.max(p,99*(1-1/Math.pow(1+(t-t0)/1100,1.6)));
fill.style.width=p+"%";man.style.left=p+"%";txt.textContent="Loading… "+Math.floor(p)+"%";
if(fin&&p>=100){setTimeout(function(){el.className+=" gone";setTimeout(function(){el.parentNode&&el.parentNode.removeChild(el)},320)},120);return}raf(tick)}
function start(){if(go)return;go=true;t0=now();man.style.visibility="";raf(tick)}
var img=new Image();img.onload=start;img.src=R.src;if(img.complete)start();setTimeout(start,1500);
window.__preDone=function(){if(fin)return;start();fin=now();fp=p};})();</script>`;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#006a4e">
<meta name="color-scheme" content="light dark">
<script>try{if(/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1))document.querySelector('meta[name="viewport"]').setAttribute("content","width=device-width, initial-scale=1, maximum-scale=1");}catch(e){}</script>
<script>try{var t=localStorage.getItem("mam_theme");if(t)document.documentElement.dataset.theme=t;var l=localStorage.getItem("mam_lang");if(l==="ar")document.documentElement.dir="rtl";}catch(e){}</script>
<title>Mam &amp; Mam Overseas Ltd.</title>
<meta name="description" content="Mam & Mam Overseas Ltd. — licensed recruiting agency (RL 1217). Overseas jobs in Saudi Arabia, Malaysia and Fiji.">
<link rel="icon" href="/brand/favicon.ico?v=3" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/brand/favicon-32.png?v=3">
<link rel="icon" type="image/png" sizes="64x64" href="/brand/favicon-64.png?v=3">
<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png?v=2">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" as="image" href="/brand/logo-w160.webp?v=2">
<link rel="preload" as="font" type="font/woff" href="/fonts/inter.woff" crossorigin>
<!--og--><meta property="og:type" content="website">
<meta property="og:site_name" content="Mam &amp; Mam Overseas Ltd.">
<meta property="og:title" content="Mam &amp; Mam Overseas Ltd. · Licensed recruiting agency RL 1217">
<meta property="og:description" content="Overseas jobs in Saudi Arabia, Malaysia and Fiji through a government licensed recruiting agency (RL 1217).">
<meta property="og:url" content="__ORIGIN__/">
<meta property="og:image" content="__ORIGIN__/brand/og-image.png?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><!--/og-->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Hind:wght@400;500;600;700&family=Noto+Kufi+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
</head>
<body>
${PRE}
<style>${css}</style>
<div id="root"></div>
<script>${js}</script>
</body>
</html>`;
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/index.html", html);
console.log(`dist/index.html (${Math.round(html.length / 1024)} KB)`);
