import cv2,numpy as np,glob,os
from scipy import ndimage as ni
O='/home/user/work/out/';D='/home/user/work/pub/tex/';os.makedirs(D,exist_ok=True)
yy,xx=np.mgrid[:1024,:1536]
# rosette lattice
def lattice(p):
    r=yy//p;x=(xx+(r%2)*p/2)%p-p/2;y=yy%p-p/2
    a=np.arctan2(y,x);q=np.hypot(x,y);petal=(q<p*.34*np.abs(np.cos(2*a))**.6)&(q>p*.07);return petal
for f in sorted(glob.glob(O+'sc-*.png')):
    id=os.path.basename(f)[3:-4]
    s=cv2.imread(f,0)<128
    d=ni.distance_transform_edt(np.pad(s,40,mode='edge'))[40:-40,40:-40]
    up=yy<925
    dash=((xx//11+yy//11)%3)>0
    cut=(d>8.5)&(d<11.6)&dash&up
    cut|=(d>17)&lattice(24)&up
    n=cv2.imread(O+'nc-'+id+'.png').astype(int);cut&=~((n[...,2]>200)&(n[...,1]<80))
    # keep only cuts in big bodies
    s2=s&~cut
    sd=ni.distance_transform_edt(s2)-ni.distance_transform_edt(~s2)
    g=np.clip(128+sd*9,0,255).astype(np.uint8)
    cv2.imwrite(D+id+'.webp',g,[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite(O+'cut-'+id+'.png',np.where(s2,20,245).astype(np.uint8))
    print(id,os.path.getsize(D+id+'.webp')//1024)
