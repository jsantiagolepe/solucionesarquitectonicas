import cv2,numpy as np,sys
D='/mnt/user-data/uploads/ap-arquitectura-web/public/img/'
def load(n):
    if n.startswith('pr-'):
        im=cv2.imread(f'src/{n}.jpg')
        if n=='pr-fachada1': im=im[47:945]
        return im
    return cv2.imread(D+n+'.webp')
WM={'pr-ventanal':(350,730,615,815),'pr-cocina2':(195,672,455,750),'pr-bano1':(172,288,432,368),'pr-bano2':(62,474,322,552),'pr-sala':(294,806,554,880)}
def clean(im,box):
    x0,y0,x1,y1=box;r=im[y0:y1,x0:x1].copy();g=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY)
    bgd=cv2.medianBlur(g,31);d=cv2.subtract(g,bgd)
    m=(d>14).astype(np.uint8)*255
    m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    im[y0:y1,x0:x1]=cv2.inpaint(r,m,5,cv2.INPAINT_TELEA);return im
def ventanal(im):
    o=im.copy()
    L=lambda y:403+(378-403)*(y-590)/402;R=lambda y:527+(547-527)*(y-590)/402
    im=clean(im,WM['pr-ventanal'])
    # ladrillo: se repite el tramo de arriba; debajo queda el muro liso
    im[734:764,348:606]=o[704:734,348:606]
    w=o[822:830,352:606].astype(np.float32).mean(0);w=cv2.GaussianBlur(w[None],(0,0),9)[0]
    base=im[700:704].mean()
    for y in range(766,818): im[y,352:606]=np.clip(w+np.random.default_rng(y).normal(0,1.2,w.shape),0,255)
    im[764:766,348:606]=(im[763:764,348:606].astype(int)*.5+im[766:767,348:606].astype(int)*.5).astype(np.uint8)
    for f in (L,R):
        c=np.median(o[850:950,[int(round(f(900)))]].reshape(-1,3),0).tolist()
        cv2.line(im,(int(f(600)*16),600*16),(int(f(991)*16),991*16),c,11,cv2.LINE_AA,4)
    return im
def bg(name,s,ox,oy,sky=None,H=1190):
    im=load(name)
    if name in WM: im=clean(im,WM[name]) if name!='pr-ventanal' else ventanal(im)
    if name=='pr-cocina2': im[688:719,186:240]=im[657:688,186:240];im[719:750,186:240]=im[657:688,186:240]
    h,w=im.shape[:2];W2,H2=round(w*s),round(h*s)
    b=cv2.resize(im,(W2,H2),interpolation=cv2.INTER_LANCZOS4)
    if s>1.15: b=cv2.bilateralFilter(b,5,12,3);b=cv2.addWeighted(b,1.45,cv2.GaussianBlur(b,(0,0),2.2*s/1.5),-.45,0)
    out=np.zeros((H,1080,3),np.uint8)
    x0=-ox;assert x0>=0 and x0+1080<=W2,(name,x0,W2)
    ys=max(0,-oy);yd=max(0,oy);n=min(H-yd,H2-ys);assert yd+n>=1178,(name,yd+n)
    out[yd:yd+n]=b[ys:ys+n,x0:x0+1080]
    if yd:
        strip=out[yd:yd+14].astype(np.float32).mean(0)
        if sky:
            a,c=sky;xs=np.arange(1080);v=np.r_[0:40,a:c]
            for k in range(3): strip[:,k]=np.interp(xs,xs[v],strip[v,k])
        strip=cv2.GaussianBlur(strip[None],(0,0),60,borderType=cv2.BORDER_REPLICATE)[0]
        ext=np.repeat(strip[None],yd+70,0)
        rng=np.random.default_rng(1);ext+=rng.normal(0,1.6,ext.shape)
        al=np.ones((yd+70,1,1),np.float32);al[yd:]=np.linspace(1,0,70)[:,None,None]
        if sky:
            mk=np.zeros((1,1080,1),np.float32);mk[0,sky[0]:sky[1]]=1;mk=cv2.GaussianBlur(mk[0],(0,0),12).reshape(1,1080,1)
            al=np.where(np.arange(yd+70)[:,None,None]<yd,1,al*mk)
        out[:yd+70]=np.clip(ext*al+out[:yd+70]*(1-al),0,255).astype(np.uint8)
    return out
def plano(y0,top,s=2.0,x0=0):
    im=cv2.cvtColor(load('plano-planta-baja'),cv2.COLOR_BGR2GRAY);im[:75,:118]=255
    b=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)
    b=cv2.addWeighted(b,1.8,cv2.GaussianBlur(b,(0,0),2),-.8,0)
    inv=np.clip(((255-b).astype(np.float32)/255-.10)/.62,0,1)
    a=np.zeros((1190,1080),np.float32);seg=inv[y0:y0+1190-top,x0:x0+1080];a[top:top+seg.shape[0],:seg.shape[1]]=seg
    return (19+(244-19)*a[...,None].repeat(3,2)*.88).astype(np.uint8)
B={
'muro':('casa-muro',1.5,0,-30),
'cochera':('casa-cochera',1.5,-180,110),
'esquina':('casa-esquina',1.7,-475,290),
'unnivel':('casa-un-nivel',1.25,-60,30),
'jardin':('casa-jardin',1.5,-192,250),
'celosia':('casa-celosia',2.08,-10,215),
'obra1':('obra-1',1.75,-430,200),
'obra2':('obra-2',1.6,-430,380),
'obra3':('obra-3',1.5,-150,410),
'escalera':('piedra-1',1.5,0,-150),
'murop':('piedra-2',1.5,0,0),
'nicho':('piedra-3',1.5,0,-60),
'plafon':('piedra-5',1.5,0,0),
'prf2':('pr-fachada2',1.3,-105,20),
'prf1':('pr-fachada1',1.174,0,475,(330,1079)),
'prventanal':('pr-ventanal',1.19,-7,0),
'prbarra':('pr-barra',1.19,-7,0),
'prcocina1':('pr-cocina1',1.19,-7,0),
'prcocina2':('pr-cocina2',1.19,-7,0),
'prbano1':('pr-bano1',1.19,-7,0),
'prbano2':('pr-bano2',1.19,-7,0),
'prcloset':('pr-closet',1.19,-7,45),
'prsala':('pr-sala',1.19,-7,0)}
if __name__=='__main__':
    for k,v in B.items(): cv2.imwrite(f'bg/{k}.jpg',bg(*v),[cv2.IMWRITE_JPEG_QUALITY,93])
    cv2.imwrite('bg/plano.jpg',plano(52,440),[cv2.IMWRITE_JPEG_QUALITY,95]);cv2.imwrite('bg/plano2.jpg',plano(700,440),[cv2.IMWRITE_JPEG_QUALITY,95])
    from PIL import Image,ImageDraw
    ks=list(B)+['plano'];
    for p in range(2):
        q=ks[p*12:p*12+12];S=Image.new('RGB',(6*330,2*385),'white');d=ImageDraw.Draw(S)
        for i,k in enumerate(q):
            im=Image.open(f'bg/{k}.jpg').resize((324,357));x,y=(i%6)*330,(i//6)*385;S.paste(im,(x,y))
            for u in range(0,1080,100): d.line([(x+u*.3,y+350),(x+u*.3,y+357)],fill='yellow');
            for u in range(200,1190,200): d.line([(x,y+u*.3),(x+8,y+u*.3)],fill='yellow')
            d.text((x+3,y+360),k,fill='red')
        S.save(f'bgs{p}.png')
