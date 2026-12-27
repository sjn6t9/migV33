# crops every mark to its ink, and checks it still looks like the original file
import json,glob,re,io,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
import numpy as np
R=os.getcwd(); src=json.load(open('src.json')); N=400; bad=[]
def ink(im): a=np.asarray(im.convert('RGBA'))[...,3]>6; ys,xs=np.where(a); return (xs.min(),ys.min(),xs.max()+1,ys.max()+1) if len(xs) else None
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':N,'height':N}); g.goto('file://'+R+'/sheet.html')
    def shot(u):
        g.set_content(f'<style>body{{margin:0}}img{{width:{N}px;height:{N}px;object-fit:contain;display:block}}</style>'); g.evaluate("u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r();i.onerror=x;i.src=u;document.body.append(i)})",'data:image/svg+xml;base64,'+__import__('base64').b64encode(open(u,'rb').read()).decode()); return Image.open(io.BytesIO(g.screenshot(omit_background=True)))
    for c,f in src.items():
        try:
            o=f'air/{c}.svg'; s=open(o).read(); i=shot(o); q=ink(i); v=[float(x) for x in re.split(r'[ ,]+',re.search(r'viewBox="([^"]+)"',s)[1].strip())]
            head=re.match(r'<svg[^>]*>',s)[0]; k=N/max(v[2],v[3]); ox=(N-v[2]*k)/2; oy=(N-v[3]*k)/2; W=re.search(r'\swidth="([\d.]+)',head); H=re.search(r'\sheight="([\d.]+)',head)
            if W and H and abs(float(W[1])/float(H[1])-v[2]/v[3])>.02: raise ValueError('ratio')
            x0,y0,x1,y1=(q[0]-ox)/k+v[0],(q[1]-oy)/k+v[1],(q[2]-ox)/k+v[0],(q[3]-oy)/k+v[1]; pad=max(x1-x0,y1-y0)*.01
            h2=re.sub(r'\s(width|height|viewBox)="[^"]*"','',head)[:-1]+f' viewBox="{x0-pad:.2f} {y0-pad:.2f} {x1-x0+2*pad:.2f} {y1-y0+2*pad:.2f}">'; open(o,'w').write(h2+s[len(head):])
            A=shot(o); A=A.crop(ink(A)).resize((90,90)); O=shot(f); O=O.crop(ink(O)).resize((90,90)); w=Image.new('RGBA',(90,90),'white'); d=np.abs(np.asarray(Image.alpha_composite(w,A.convert('RGBA'))).astype(int)-np.asarray(Image.alpha_composite(w,O.convert('RGBA'))).astype(int)).mean()
            if d>9: bad.append((c,round(d,1)))
        except Exception as e: bad.append((c,str(e)[:40]))
print(len(src),'bad',bad)
