# JPG pictures for social pages, the link preview and the phone icon; and the one-page guide for the designer
from kit import *; from playwright.sync_api import sync_playwright
import math,random
K='AL-HAQQ-INTERNATIONAL-logo'; R=lambda n:open(f'{K}/svg/{n}.svg').read(); font=lambda n:f'file://{os.path.abspath(K)}/fonts/{n}'
CSS=f'<meta charset="utf-8"><style>@font-face{{font-family:M;src:url({font("Marcellus-Regular.ttf")})}}@font-face{{font-family:A;src:url({font("AlbertSans-Variable.ttf")});font-weight:100 900}}*{{box-sizing:border-box;margin:0}}body{{background:{NAVY};color:#fff;font:500 28px A;overflow:hidden;position:relative}}svg{{display:block}}.p{{position:absolute}}</style>'
# routes leaving Dhaka, the site's own theme, as a quiet background
def routes(w,h,x,y,ends): return f'<svg class="p" style="left:0;top:0" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'+''.join(f'<path d="M{x} {y}Q{(x+a)/2} {min(y,b)-abs(a-x)*.32} {a} {b}" fill="none" stroke="#f0c063" stroke-opacity=".3" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="{a}" cy="{b}" r="5" fill="#f0c063" fill-opacity=".55"/>' for a,b in ends)+'</svg>'
def pic(b,name,w,h,html):
    g=b.new_page(viewport={'width':w,'height':h}); open('_p.html','w').write(CSS+f'<body style="width:{w}px;height:{h}px">'+html); g.goto('file://'+os.path.abspath('_p.html')); g.evaluate('document.fonts.ready'); g.wait_for_timeout(200); g.screenshot(path=name,type='jpeg',quality=93); g.close()
with sync_playwright() as p:
    b=p.chromium.launch(); S=K+'/social/'
    c=lambda n,w,h,k:f'<div class="p" style="left:{(w-k)/2}px;top:50%;transform:translateY(-50%);width:{k}px">{R(n)}</div>'
    pic(b,S+'profile-1080.jpg',1080,1080,c('ahi-mark-on-dark',1080,1080,640))
    pic(b,S+'facebook-cover-1640x624.jpg',1640,624,routes(1640,624,820,560,[(130,330),(300,470),(1370,440),(1530,300)])+f'<div class="p" style="left:430px;top:175px;width:780px">{R("ahi-horizontal-on-dark")}</div>')
    pic(b,S+'post-frame-1080x1350.jpg',1080,1350,routes(1080,1350,540,1230,[(90,930),(960,860),(250,1080)])+f'<div class="p" style="left:190px;top:330px;width:700px">{R("ahi-stacked-on-dark")}</div>')
    pic(b,'share.jpg',1200,630,routes(1200,630,600,590,[(70,350),(210,480),(1010,470),(1130,330)])+f'<div class="p" style="left:250px;top:125px;width:700px">{R("ahi-horizontal-on-dark")}</div><p class="p" style="left:0;width:1200px;text-align:center;top:430px;color:#d5def7">Air tickets, visas and Umrah from Dhaka</p><p class="p" style="left:0;width:1200px;text-align:center;top:482px;color:#f0c063">www.alhaqqint.com</p>')
    t=tile(r=0).replace('<svg ','<svg width="512" height="512" ')
    pic(b,'icon-512.jpg',512,512,t); pic(b,'apple-touch-icon.jpg',180,180,t.replace('width="512" height="512"','width="180" height="180"',1))
    # guide
    h=lambda s:f'<h2>{s}</h2>'; sw=lambda c,n,u:f'<li><i style="background:{c}"></i><b>{n}</b>{c.upper()}<br>RGB {int(c[1:3],16)}, {int(c[3:5],16)}, {int(c[5:],16)}<br>{u}</li>'
    g=b.new_page(); open('_p.html','w').write(CSS+f'''<style>@page{{size:A4;margin:0}}body{{background:#fff;color:{NAVY};font:450 10.5pt/1.5 A;padding:13mm 18mm 8mm;overflow:visible}}h1{{font:400 22pt M;margin-bottom:3mm}}h2{{font:400 13pt M;margin:6mm 0 2mm}}.r{{display:flex;gap:6mm}}.r>div{{flex:1;padding:5mm;border-radius:2mm;display:flex;align-items:center;justify-content:center}}.r svg{{width:100%}}ul{{list-style:none;padding:0;display:flex;gap:5mm}}li{{flex:1;font-size:9pt}}li i{{display:block;height:16mm;border-radius:1.5mm;border:.2mm solid #ccd;margin-bottom:2mm}}li b{{display:block}}</style><body>
<h1>AL-HAQQ INTERNATIONAL logo guide</h1><p>The letters a, h, i. A flight path rises from the a and lands on an eight-point star, which is also the dot of the i.</p>
<div class="r" style="margin-top:4mm"><div style="background:#e9eef9">{R("ahi-horizontal-colour")}</div><div style="background:{NAVY}">{R("ahi-horizontal-on-dark")}</div></div>
<div class="r" style="margin-top:4mm"><div style="background:#e9eef9">{R("ahi-stacked-colour")}</div><div style="border:.2mm solid #ccd">{R("ahi-mark-one-colour-black")}</div><div style="border:.2mm solid #ccd"><div style="width:26mm">{R("ahi-app-icon")}</div></div></div>
{h("Colours")}<ul>{sw(NAVY,"Lapis","Letters, dark ground")}{sw(GOLD,"Gold","Route and star on dark")}{sw(DGOLD,"Deep gold","Route and star on white")}{sw("#1f3c96","Royal","Buttons, links")}{sw("#e9eef9","Mist","Light ground")}</ul>
{h("Type")}<p><span style="font:400 15pt M">Marcellus</span> for the name and headings. <b>Albert Sans</b> for the slogan and text. Both are free (SIL Open Font License) and are in the fonts folder.</p>
{h("Using it")}<p>Keep empty space around the logo equal to the width of the letter i. Do not print the full logo narrower than 30 mm; below 8 mm use ahi-small-icon, which has no route line. On photos, use the white version.</p>
{h("Changing it")}<p>Open editable-master/ahi-logo-master.svg in Illustrator, CorelDRAW, Figma or Inkscape after installing the two fonts. Each letter, the route, the star, the name and the slogan is on its own named layer, with live strokes and live text. The guides layer is hidden. The svg and pdf folders hold the finished versions as outlines, ready to print.</p>'''); g.goto('file://'+os.path.abspath('_p.html')); g.wait_for_timeout(300); g.pdf(path=K+'/logo-guide.pdf',prefer_css_page_size=True,print_background=True); b.close()
