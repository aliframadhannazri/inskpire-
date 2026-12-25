import cv2,numpy as np
from scipy import ndimage as ni
S='/home/user/work/src/';O='/home/user/work/out/'
def big(m,k=1):
    l,n=ni.label(m);s=ni.sum(m,l,range(1,n+1));o=np.argsort(s)[::-1][:k];return [l==i+1 for i in o]
# pin
p=cv2.imread(S+'pin.jpg');g=p.min(2);m=ni.binary_fill_holes(cv2.GaussianBlur(g,(0,0),.8)<205);m=big(m)[0]
cv2.imwrite(O+'pin_m.png',m.astype(np.uint8)*255)
# mirror
p=cv2.imread(S+'mirror.jpg').astype(int);bg=p[5:40,5:40].reshape(-1,3).mean(0);d=np.abs(p-bg).sum(2)
hsv=cv2.cvtColor(p.astype(np.uint8),cv2.COLOR_BGR2HSV)
m=(d>45);m=big(m)[0]; cv2.imwrite(O+'mir_m.png',m.astype(np.uint8)*255);print(bg)
# hoodie
p=cv2.imread(S+'hoodie.jpg');h=cv2.cvtColor(p,cv2.COLOR_BGR2LAB).astype(int);hs=cv2.cvtColor(p,cv2.COLOR_BGR2HSV).astype(int)
b,gg,r=[p[...,i].astype(int) for i in range(3)]
m=(h[...,1]>140)&(b-gg>4)
m=ni.binary_closing(m,iterations=3);m=ni.binary_opening(m,iterations=2);m=ni.binary_fill_holes(m)
ms=big(m,2);print([ [x.min() for x in np.where(q)]+[x.max() for x in np.where(q)] for q in ms])
v=np.zeros((800,800,3),np.uint8)+90
v[ms[0]]=p[ms[0]];
if len(ms)>1: v[ms[1]]=p[ms[1]]
cv2.imwrite(O+'hood_cut.png',v)
