import cv2,numpy as np
from scipy import ndimage as ni
S='/home/user/work/src/';O='/home/user/work/out/'
def crop(img,box,size,interp=cv2.INTER_CUBIC):
    x0,y0,x1,y1=box;return cv2.resize(img[y0:y1,x0:x1],size,interpolation=interp)
def normal(h,k):
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)
    n=np.dstack([-gx*k,gy*k,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    return ((n*.5+.5)*255).round().astype(np.uint8)[...,::-1]
def save(n,i): cv2.imwrite(O+n+'.webp',i,[cv2.IMWRITE_WEBP_QUALITY,90])
def inflate(m,r):
    d=np.minimum(ni.distance_transform_edt(m),r)/r;h=np.sqrt(1-(1-d)**2);return h
# ---------- jacket
p=cv2.imread(S+'hoodie.jpg')
mf=cv2.imread(O+'hood_front_m.png',0)>0;mb=cv2.imread(O+'hood_back_m.png',0)>0
cx,cb,dy=228,577,8
W=205;X=slice(cx-W,cx+W)
front=p[200:720,X].copy();mF=mf[200:720,X]
M=np.float32([[1,0,-(cb-cx)],[0,1,dy]])
back=cv2.warpAffine(p,M,(800,800))[200:720,X];mB=cv2.warpAffine(mb.astype(np.uint8),M,(800,800))[200:720,X]>0
half=mF[:,:W];sym=np.concatenate([half,half[:,::-1]],1)
yy,xx=np.mgrid[:520,:2*W];dx=np.abs(xx-W)
hoodzone=(yy<95)&(dx<62+yy*.55)
sym|=mB&hoodzone&(dx<80); sym=ni.binary_fill_holes(sym); sym=cv2.GaussianBlur(sym.astype(np.float32),(0,0),2.5)>.5
mar=np.array([42,24,92],np.uint8)
def fill(img,m,c=None):
    # extend cloth colours outside their mask
    idx=ni.distance_transform_edt(~ni.binary_erosion(m,iterations=5),return_distances=False,return_indices=True)
    o=img[idx[0],idx[1]];bl=cv2.GaussianBlur(o,(0,0),6);a=cv2.GaussianBlur((~ni.binary_erosion(m,iterations=4)).astype(np.float32),(0,0),2)[...,None]
    return (o*(1-a)+bl*a).astype(np.uint8)
F=fill(front,mF)
# inner hood where the hanger was
hg=(yy<62)&(dx<40)&(~mF);F=np.where(cv2.GaussianBlur(hg.astype(np.float32),(0,0),3)[...,None]>.35,(np.array([26,13,48])*(0.7+yy[...,None]/140)).clip(0,255).astype(np.uint8),F)
tors=mB&((dx<112)|hoodzone);tors=ni.binary_erosion(tors,iterations=3)
Bk=np.where(tors[...,None],back,F[:,::-1])
# plain sleeves from the front, torso from the back; hide the zip where neither covers
a=cv2.GaussianBlur(tors.astype(np.float32),(0,0),3)[...,None]
fs=F[:,::-1].astype(np.float32); core=(dx<112)&~tors; fs[core]=cv2.GaussianBlur(np.where(core[...,None],np.array([46,24,96],np.float32),fs).astype(np.float32),(0,0),4)[core]
Bk=(back*a+fs*(1-a)).astype(np.uint8)
def rm(img,boxes):
    f=img.astype(np.float32);q=(f[...,1]+6)/(f[...,2]+8);m=np.zeros(img.shape[:2],bool)
    for (x0,y0,x1,y1) in boxes: m[y0:y1,x0:x1]=q[y0:y1,x0:x1]>.42
    wood=(f[...,0]<f[...,1]-1)&(f[...,2]<105);w2=np.zeros_like(wood);w2[40:130,70:130]=wood[40:130,70:130];w2[40:130,285:350]=wood[40:130,285:350]
    if len(boxes)==1 and boxes[0][0]<200: m|=ni.binary_dilation(w2,iterations=2)
    m=ni.binary_dilation(m,iterations=4);k=(~m).astype(np.float32)[...,None]
    num=cv2.GaussianBlur(f*k,(0,0),22);den=cv2.GaussianBlur(k,(0,0),22)[...,None]
    fil=num/np.maximum(den,1e-3)
    rng=np.random.default_rng(3);fil+=cv2.GaussianBlur(rng.normal(0,3.5,m.shape).astype(np.float32),(0,0),.8)[...,None]
    a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)[...,None];return (f*(1-a)+fil*a).clip(0,255).astype(np.uint8)
cv2.imwrite(O+'dbgF.png',F);cv2.imwrite(O+'dbgB.png',Bk)
F2=rm(F,[(240,125,300,205)]);B2=rm(Bk,[(95,125,315,290)])
size=(1024,1300);bx=(0,0,2*W,520)
for n,i in(('jacket-front',F2),('jacket-back',B2)):
    u=crop(i,bx,size,cv2.INTER_LANCZOS4);u=cv2.addWeighted(u,1.35,cv2.GaussianBlur(u,(0,0),3),-.35,0);save(n,u)
    g=cv2.cvtColor(u,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;save(n+'-n',normal(cv2.GaussianBlur(g,(0,0),1.6)-cv2.GaussianBlur(g,(0,0),30),9))
al=cv2.GaussianBlur(crop(sym.astype(np.float32),bx,size,cv2.INTER_LINEAR),(0,0),3)
h=inflate(sym,46);h=cv2.GaussianBlur(h.astype(np.float32),(0,0),5)*sym
g=cv2.GaussianBlur(cv2.cvtColor(F2,cv2.COLOR_BGR2GRAY).astype(np.float32)/255,(0,0),5);
h=h*(1-.0)+0
save('jacket-mask',(np.dstack([al*0,cv2.resize(h,size),al])*255).clip(0,255).astype(np.uint8))
# ---------- mirror
p=cv2.imread(S+'mirror.jpg');d=np.abs(p.astype(int)-227).sum(2)
hs=cv2.cvtColor(p,cv2.COLOR_BGR2HSV).astype(int)
br=ni.binary_opening((hs[...,1]>45)|(hs[...,2]<110),iterations=1)
yy,xx=np.mgrid[:800,:800]
C=(398.5,278,135.5,181)
rr=np.sqrt(((xx-C[0])/C[2])**2+((yy-C[1])/C[3])**2)
m=br|((d>45)&(rr>1.0));m=ni.binary_closing(m,iterations=2);l,n=ni.label(m);m=l==(1+np.argmax(ni.sum(m,l,range(1,n+1))))
holes=~m;l,n=ni.label(holes);sz=ni.sum(holes,l,range(n+1));m|=(sz[l]<60)&holes
bx=(210,30,590,770);size=(1024,1994)
dbg=p.copy();dbg[~m]=(200,60,200);cv2.ellipse(dbg,((C[0],C[1]),(2*C[2],2*C[3]),0),(0,255,0),1);cv2.imwrite(O+'dbgM.png',dbg)
P=fill(p,m);u=crop(P,bx,size,cv2.INTER_LANCZOS4);save('mirror-frame',u)
g=cv2.cvtColor(u,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;save('mirror-frame-n',normal(cv2.GaussianBlur(g,(0,0),1.6)-cv2.GaussianBlur(g,(0,0),40),7))
al=cv2.GaussianBlur(crop(m.astype(np.float32),bx,size,cv2.INTER_LINEAR),(0,0),2.5)
h=cv2.GaussianBlur(inflate(m,16).astype(np.float32),(0,0),2.5)*m
save('mirror-mask',(np.dstack([al*0,crop(h.astype(np.float32),bx,size,cv2.INTER_LINEAR),al])*255).clip(0,255).astype(np.uint8))
# ---------- pin
p=cv2.imread(S+'pin.jpg');m=cv2.imread(O+'pin_m.png',0)>0
bx=(24,180,772,622);size=(1536,908)
P=fill(p,m);u=crop(P,bx,size,cv2.INTER_LANCZOS4);save('pin',u)
hs=cv2.cvtColor(P,cv2.COLOR_BGR2HSV).astype(np.float32);b,g,r=[P[...,i].astype(np.float32) for i in range(3)]
warm=((r-b)/(r+20)); met=np.clip((warm-.17)/.12,0,1)*np.clip((r-48)/30,0,1)
rim=np.clip(1-(ni.distance_transform_edt(m)-3.5)/2,0,1);met=np.maximum(met,rim)
yy,xx=np.mgrid[:800,:800]; 
met=cv2.GaussianBlur(met.astype(np.float32),(0,0),.7)
al=cv2.GaussianBlur(crop(m.astype(np.float32),bx,size,cv2.INTER_LINEAR),(0,0),1.5)
save('pin-mask',(np.dstack([crop(met,bx,size),crop(met,bx,size)*0,al])*255).clip(0,255).astype(np.uint8))
g=cv2.cvtColor(u,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;M2=crop(met,bx,size)
save('pin-n',normal(cv2.GaussianBlur(g*.5+M2*.5,(0,0),1.8),5))
cs,_=cv2.findContours(cv2.resize((cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)*255).astype(np.uint8),None,fx=2,fy=2)[2*bx[1]:2*bx[3],2*bx[0]:2*bx[2]]//128,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
c=max(cs,key=cv2.contourArea);c=cv2.approxPolyDP(c,1.1,True)[:,0].astype(float);c[:,0]/=2*(bx[2]-bx[0]);c[:,1]/=2*(bx[3]-bx[1])
import json;json.dump([[round(float(a),4),round(float(b),4)] for a,b in c],open(O+'pin-outline.json','w'));print(len(c))
