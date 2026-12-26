import sys,os
from posts import P,OSCURO
from playwright.sync_api import sync_playwright
from PIL import Image
LOGO='M343 475H430C500 475 515 525 515 610V745C515 840 470 873 400 873C330 873 301 820 301 745C301 670 330 635 405 635H860C930 635 959 600 959 561C959 522 930 487 860 487H626V768'
def html(p):
    n,t,k,l1,l2,f,ej,_,_=p;Y=456
    g=('rgba(19,19,19,.86) 0%,rgba(19,19,19,.72) 46%,rgba(19,19,19,.30) 78%,rgba(19,19,19,0) 100%' if f in OSCURO else 'rgba(19,19,19,.74) 0%,rgba(19,19,19,.56) 48%,rgba(19,19,19,0) 100%')
    gh=820 if f in OSCURO else 760
    xs=[x for x,_ in ej];ax=''
    if ej:
        ax='<svg width="1080" height="1350" style="position:absolute;left:0;top:0" fill="none" stroke="#F4F4F4" stroke-width="1.5">'
        ax+='<path d="'+''.join(f'M{a+22} {Y}H{b-22}' for a,b in zip(xs,xs[1:]))+'" opacity=".75"/><path d="'+''.join(f'M{x} {Y+22}V{y}' for x,y in ej)+'" stroke-dasharray="22 7 4 7" opacity=".62"/>'
        for i,x in enumerate(xs): ax+=f'<circle cx="{x}" cy="{Y}" r="22"/><text x="{x}" y="{Y+7}" fill="#F4F4F4" stroke="none" font-family="JetBrains Mono" font-size="20" text-anchor="middle">{"ABCD"[i]}</text>'
        ax+='</svg>'
    return f'''<div id="p" style="position:relative;width:1080px;height:1350px;overflow:hidden;background:#131313;color:#F4F4F4;font-family:'Inter Tight';font-weight:300">
<img src="bg/{f}.jpg" style="position:absolute;left:0;top:0;width:1080px;height:1190px">
{'' if f.startswith('plano') else f'<div style="position:absolute;left:0;top:0;width:1080px;height:{gh}px;background:linear-gradient(180deg,{g})"></div>'}
{ax}
<div style="position:absolute;left:64px;right:64px;top:44px;display:flex;justify-content:space-between;align-items:center">
<div style="display:flex;align-items:center;gap:20px"><svg width="92" height="60" viewBox="260 430 750 490" fill="none" stroke="#F4F4F4" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"><path d="{LOGO}"/></svg><div style="width:1.5px;height:76px;background:#F4F4F4"></div><div style="font-size:27px;line-height:1.05"><strong style="font-weight:600">Soluciones</strong><br>en arquitectura<br>e inmobiliaria</div></div>
<div style="font-family:'JetBrains Mono';font-weight:400;font-size:25px;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap">Arquitectos en Colima</div></div>
<div class="t" data-m="112" style="position:absolute;left:60px;top:180px;height:112px;line-height:112px;font-size:112px;letter-spacing:-.055em;white-space:nowrap">{l1}</div>
<div class="t" data-m="128" style="position:absolute;left:60px;top:292px;height:128px;line-height:128px;font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:128px;letter-spacing:-.025em;white-space:nowrap">{l2}</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:172px;box-sizing:border-box;padding:0 64px;background:#F4F4F4;color:#131313;display:flex;align-items:center;justify-content:space-between">
<div style="display:flex;flex-direction:column;gap:10px"><div class="e">WhatsApp</div><div style="font-weight:400;font-size:56px;line-height:58px;letter-spacing:-.035em;white-space:nowrap">312 138 8912</div></div>
<div style="width:1px;height:92px;background:rgba(19,19,19,.25)"></div>
<div style="display:flex;flex-direction:column;gap:10px"><div class="e">Página web</div><div style="font-weight:400;font-size:39px;line-height:58px;letter-spacing:-.02em;white-space:nowrap">www.solucionesenarquitectura.com</div></div>
</div></div>'''
CSS='''<style>@font-face{font-family:"Inter Tight";src:url(assets/inter-tight.woff2);font-weight:100 900}@font-face{font-family:"Instrument Serif";src:url(assets/instrument-serif-italic.woff2);font-style:italic}@font-face{font-family:"JetBrains Mono";src:url(assets/jetbrains-mono.woff2);font-weight:100 800}body{margin:0}.e{font-family:"JetBrains Mono";font-weight:400;font-size:22px;line-height:26px;letter-spacing:.12em;text-transform:uppercase;color:#555}</style>'''
os.makedirs('out',exist_ok=True)
sel=[int(a) for a in sys.argv[1:]] or [p[0] for p in P]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);pg=b.new_page(viewport={'width':1080,'height':1350})
    for p in P:
        if p[0] not in sel: continue
        open('t.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+html(p));pg.goto('file:///home/claude/post/t.html')
        r=pg.evaluate("""async()=>{await document.fonts.ready;const o=[];for(const e of document.querySelectorAll('.t')){let s=+e.dataset.m;while(e.getBoundingClientRect().width>956&&s>60){s--;e.style.fontSize=s+'px'}o.push(s+'/'+Math.round(e.getBoundingClientRect().width))}return o.join(' ')+' '+[...document.fonts].map(f=>f.status[0]).join('')}""")
        pg.screenshot(path='t.png');Image.open('t.png').convert('RGB').save(f'out/{p[0]:02d}.jpg',quality=92,subsampling=0);print(p[0],r)
    b.close()
