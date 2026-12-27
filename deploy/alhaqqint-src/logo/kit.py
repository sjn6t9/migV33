# The ahi logo, drawn from clean circles, straight lines and two curves; every file below is made from this one source.
import math, os, shutil, cairosvg
from fontTools.ttLib import TTFont; from fontTools.pens.svgPathPen import SVGPathPen; from fontTools.pens.transformPen import TransformPen; from fontTools.pens.boundsPen import BoundsPen
from fontTools.varLib.instancer import instantiateVariableFont
SRC=os.path.dirname(os.path.abspath(__file__))+'/../'; SLOGAN='True to every journey'
NAVY,GOLD,DGOLD,WHITE='#14265c','#f0c063','#bd852c','#ffffff'
top=[(84,300),(270,6),(745,-46),(966,112)]; bot=[(934,146),(735,20),(300,62),(84,300)]
def at(b,x):
    lo,hi=0,1; f=lambda t:sum(math.comb(3,j)*(1-t)**(3-j)*t**j*b[j][0] for j in range(4)); g=lambda t:sum(math.comb(3,j)*(1-t)**(3-j)*t**j*b[j][1] for j in range(4)); inc=f(1)>f(0)
    for _ in range(50):
        m=(lo+hi)/2
        if (f(m)<x)==inc: lo=m
        else: hi=m
    return g(lo)
y1,y2=round(at(bot,520)+30),round(at(bot,608)+30)
def star(x,y,r):
    ri=r*math.cos(math.pi/4)/math.cos(math.pi/8); return 'M'+'L'.join(f'{x+(r if i%2==0 else ri)*math.sin(i*math.pi/8):.1f} {y-(r if i%2==0 else ri)*math.cos(i*math.pi/8):.1f}' for i in range(16))+'Z'
P=dict(a='M352 334.3A200 200 0 1 0 352 665.7V700H440V300H352ZM240 388A112 112 0 1 1 240 612A112 112 0 1 1 240 388Z',
 h=f'M520 {y1}L608 {y2}V334.3A200 200 0 0 1 920 500V700H832V500A112 112 0 0 0 608 500V700H520Z', i='M1000 344H1088V700H1000Z',
 route='M84 300C270 6 745 -46 966 112L934 146C735 20 300 62 84 300Z', star=star(1044,214,86))
# simple mark for very small sizes: no route line, bigger star
PS=dict(P,h='M520 90H608V334.3A200 200 0 0 1 920 500V700H832V500A112 112 0 0 0 608 500V700H520Z',star=star(1044,196,104)); PS.pop('route')
def mark(ink,acc,p=P,ids=True): return ''.join(f'<path id="{ {"a":"letter-a","h":"letter-h","i":"letter-i"}.get(k,k)}" fill="{acc if k in("route","star") else ink}" fill-rule="evenodd" d="{d}"/>' if ids else f'<path fill="{acc if k in("route","star") else ink}" fill-rule="evenodd" d="{d}"/>' for k,d in p.items())
import glob
MF=TTFont(glob.glob(SRC+'node_modules/@fontsource/marcellus/files/marcellus-latin-400-normal.woff2')[0]); AF=TTFont(glob.glob(SRC+'node_modules/@fontsource-variable/albert-sans/files/albert-sans-latin-wght-normal.woff2')[0]); AF=instantiateVariableFont(AF,{'wght':500})
def text(font,s,size,track=0,x=0,y=0):
    gs=font.getGlyphSet(); cm=font.getBestCmap(); k=size/font['head'].unitsPerEm; pen=SVGPathPen(gs,ntos=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')); bp=BoundsPen(gs)
    for c in s:
        g=gs[cm[ord(c)]]; t=(k,0,0,-k,x,y); g.draw(TransformPen(pen,t)); g.draw(TransformPen(bp,t)); x+=g.width*k+track
    return pen.getCommands(),bp.bounds
def T(font,s,size,track,x,y,fill,id):
    d,b=text(font,s,size,track,x,y); return f'<path id="{id}" fill="{fill}" d="{d}"/>',b
def svg(vb,body,bg=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(f"{v:g}" for v in vb)}">{bg}{body}</svg>\n'
def horizontal(ink,acc,sl):
    n,b=T(MF,'AL-HAQQ',256,8,1236,410,ink,'name-1'); x0=b[0]
    _,q=T(MF,'INTERNATIONAL',134,0,0,0,'',''); tr=(b[2]-x0-(q[2]-q[0]))/12; n2,_=T(MF,'INTERNATIONAL',134,tr,x0-q[0],580,acc,'name-2'); s,e=T(AF,SLOGAN,94,0,x0-4,698,sl,'slogan')
    return f'<g id="mark">{mark(ink,acc)}</g><g id="name">{n}{n2}</g>{s}',(0,-20,max(b[2],e[2])+40,770),b[2]
def wide(ink,acc,sl):
    n,b=T(MF,'AL-HAQQ',210,6,1190,640,ink,'name-1'); n2,c=T(MF,'INTERNATIONAL',210,6,b[2]+76,640,acc,'name-2'); X=c[2]+90; s,e=T(AF,SLOGAN,118,1,X+90,637,sl,'slogan')
    return f'<g id="mark">{mark(ink,acc)}</g><g id="name">{n}{n2}</g><path id="divider" fill="{acc}" d="M{X:.0f} 480h7v170h-7z"/>{s}',(0,-20,e[2]+40,760)
def stacked(ink,acc,sl):
    out=[];W=1700
    def mid(font,s,size,tr,y,fill,id):
        _,b=T(font,s,size,tr,0,0,'',''); return T(font,s,size,tr,(W-b[2]-b[0])/2,y,fill,id)[0]
    return f'<g id="mark" transform="translate({W/2-586:g} 30)">{mark(ink,acc)}</g><g id="name">{mid(MF,"AL-HAQQ INTERNATIONAL",116,3,930,ink,"name-line")}</g>{mid(AF,SLOGAN,78,1,1054,sl,"slogan")}',(0,0,W,1130)
def tile(p=P,s=.62,r=220,dy=0,size=1024):
    y0=-10 if p is P else 90; h=700-y0; w=1048; k=size*s/w
    return svg((0,0,size,size),f'<g id="mark" transform="translate({size/2-(40+w/2)*k:.1f} {size/2-(y0+h/2)*k+dy:.1f}) scale({k:.4f})">{mark(WHITE,GOLD,p)}</g>',f'<rect id="background" width="{size}" height="{size}" rx="{r}" fill="{NAVY}"/>')
def master():
    # live strokes, circles and text on named layers, for redesigning
    L=lambda id,body,hide=False:f'<g id="{id}" inkscape:groupmode="layer" inkscape:label="{id}"{" style=\'display:none\'" if hide else ""}>{body}</g>'
    s88=f'fill="none" stroke="{NAVY}" stroke-width="88"'
    body=L('guides','<g fill="none" stroke="#e0508c" stroke-width="2"><path d="M-40 700H2700M-40 300H2700M-40 60H2700"/><circle cx="240" cy="500" r="200"/><circle cx="720" cy="500" r="200"/></g>',True)
    body+=L('letter-a',f'<circle cx="240" cy="500" r="156" {s88}/><path d="M396 300V700" {s88}/>')+L('letter-h',f'<path d="M564 700V{(y1+y2)//2}" {s88}/><path d="M564 500A156 156 0 0 1 876 500V700" {s88}/>')+L('letter-i',f'<path d="M1044 344V700" {s88}/>')
    body+=L('route',f'<path fill="{DGOLD}" d="{P["route"]}"/>')+L('star',f'<path fill="{DGOLD}" d="{P["star"]}"/>')
    body+=L('name',f'<text x="1236" y="410" font-family="Marcellus" font-size="256" letter-spacing="8" fill="{NAVY}">AL-HAQQ</text><text x="1236" y="580" font-family="Marcellus" font-size="134" letter-spacing="8" fill="{DGOLD}">INTERNATIONAL</text>')+L('slogan',f'<text x="1236" y="698" font-family="Albert Sans" font-weight="500" font-size="94" fill="#3d4c7d">{SLOGAN}</text>')
    body+=L('colours',''.join(f'<rect x="{40+n*210}" y="800" width="190" height="120" fill="{c}" stroke="#ccc"/><text x="{40+n*210}" y="960" font-family="Albert Sans" font-size="34" fill="#14265c">{c}</text>' for n,c in enumerate([NAVY,'#1f3c96',GOLD,DGOLD,'#e9eef9',WHITE])))
    return f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="-40 -40 2700 1040">{body}</svg>\n'
if __name__=='__main__':
    K='AL-HAQQ-INTERNATIONAL-logo'; shutil.rmtree(K,ignore_errors=True)
    for d in ('svg','pdf','editable-master','fonts','social'): os.makedirs(f'{K}/{d}')
    V={'colour':(NAVY,DGOLD,'#3d4c7d'),'on-dark':(WHITE,GOLD,'#d5def7'),'one-colour-navy':(NAVY,)*3,'one-colour-black':('#000000',)*3,'one-colour-white':(WHITE,)*3}
    F={}
    for v,c in V.items():
        F[f'ahi-mark-{v}']=svg((20,-20,1130,740),f'<g id="mark">{mark(c[0],c[1])}</g>')
        b,vb,_=horizontal(*c); F[f'ahi-horizontal-{v}']=svg(vb,b); b,vb=wide(*c); F[f'ahi-wide-{v}']=svg(vb,b); b,vb=stacked(*c); F[f'ahi-stacked-{v}']=svg(vb,b)
    F['ahi-app-icon']=tile(); F['ahi-small-icon']=tile(PS,.76,200)
    for n,s in F.items(): open(f'{K}/svg/{n}.svg','w').write(s); cairosvg.svg2pdf(bytestring=s.encode(),write_to=f'{K}/pdf/{n}.pdf')
    # a sheet to look at
    e=lambda n,x,y,w,bg:f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;padding:24px;background:{bg}">{F[n]}</div>'
    open('sheet.html','w').write('<body style="margin:0;background:#fff">'+e('ahi-horizontal-colour',0,0,600,'#fff')+e('ahi-horizontal-on-dark',650,0,600,NAVY)+e('ahi-stacked-colour',0,260,420,'#fff')+e('ahi-stacked-on-dark',480,270,420,NAVY)+e('ahi-wide-colour',0,620,1200,'#fff')+e('ahi-wide-on-dark',0,790,1200,NAVY)+e('ahi-mark-one-colour-black',950,250,250,'#fff')+e('ahi-app-icon',960,440,110,'#fff')+e('ahi-small-icon',1110,440,32,'#fff')+e('ahi-small-icon',1190,440,16,'#fff')+e('ahi-mark-colour',1110,520,40,'#fff')+'</body>')

    open(f'{K}/editable-master/ahi-logo-master.svg','w').write(master())
    nm=SRC+'node_modules/@fontsource'
    for f,o in ((glob.glob(nm+'/marcellus/files/marcellus-latin-400-normal.woff2')[0],'Marcellus-Regular.ttf'),(glob.glob(nm+'-variable/albert-sans/files/albert-sans-latin-wght-normal.woff2')[0],'AlbertSans-Variable.ttf')):
        t=TTFont(f); t.flavor=None; t.save(f'{K}/fonts/{o}')
    shutil.copy(nm+'/marcellus/LICENSE',f'{K}/fonts/Marcellus-LICENSE.txt'); shutil.copy(nm+'-variable/albert-sans/LICENSE',f'{K}/fonts/AlbertSans-LICENSE.txt')
