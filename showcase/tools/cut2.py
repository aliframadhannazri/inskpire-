import cv2,numpy as np
from scipy import ndimage as ni
A='/home/user/work/old/netlify/website/img/';D='/home/user/work/pub/img/'
import os;os.makedirs(D,exist_ok=True)
def sv(n,p,m,H=900):
    a=(cv2.GaussianBlur(m.astype(np.float32),(0,0),.9)*255);a=np.clip((a-90)*1.6,0,255)
    ys,xs=np.where(m);y0,y1,x0,x1=max(ys.min()-3,0),ys.max()+4,max(xs.min()-3,0),xs.max()+4
    o=np.dstack([p,a.astype(np.uint8)])[y0:y1,x0:x1];s=min(1,H/max(o.shape[:2]));o=cv2.resize(o,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    cv2.imwrite(D+n+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,86]);print(n,o.shape,os.path.getsize(D+n+'.webp')//1024)
for n in('candle','journal','pen'):
    p=cv2.imread(A+f'm-{n}.jpg');bg=np.median(p[:30].reshape(-1,3),0)
    d=np.abs(p.astype(int)-bg).sum(2);m=(d>26)
    out=~m;l,k=ni.label(out);bl=set(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))-{0};m=~np.isin(l,list(bl));m=ni.binary_opening(m,iterations=1);l,k=ni.label(m);m=l==(1+np.argmax(ni.sum(m,l,range(1,k+1))));m=ni.binary_erosion(m,iterations=1);sv(n,p,m)
O='/home/user/work/out/'
p=cv2.imread('/home/user/work/src/hoodie.jpg');sv('jacket',p,cv2.imread(O+'hood_front_m.png',0)>0)
p=cv2.imread('/home/user/work/src/pin.jpg');sv('pin',p,ni.binary_erosion(cv2.imread(O+'pin_m.png',0)>0))
p=cv2.imread('/home/user/work/src/mirror.jpg');d=np.abs(p.astype(int)-227).sum(2);
m=cv2.imread(O+'mirror-mask.webp')
yy,xx=np.mgrid[:800,:800];fr=np.zeros((800,800),bool);q=cv2.resize(m[...,2],(380,740))>128;fr[30:770,210:590]=q
fr|=((xx-398.5)/134)**2+((yy-278)/180)**2<1;sv('mirror',p,fr)
