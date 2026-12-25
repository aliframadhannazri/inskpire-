import cv2,numpy as np
from scipy import ndimage as ni
S='/home/user/work/src/';O='/home/user/work/out/'
p=cv2.imread(S+'hoodie.jpg')
b,g,r=[p[...,i].astype(float) for i in range(3)]
ratio=(b-g)/(r+8)   # maroon: b>g ; wood: b<g
ratio=cv2.GaussianBlur(ratio,(0,0),2)
out=np.zeros((800,800,3),np.uint8)+90
for name,(x0,y0,x1,y1) in {'front':(28,205,430,715),'back':(424,205,790,700)}.items():
    gc=np.full((800,800),cv2.GC_BGD,np.uint8)
    gc[y0:y1,x0:x1]=np.where(ratio[y0:y1,x0:x1]>.0,cv2.GC_PR_FGD,cv2.GC_PR_BGD)
    core=np.zeros((800,800),bool)
    if name=='front': core[300:640,150:330]=1; 
    else: core[260:620,490:690]=1
    gc[core]=cv2.GC_FGD
    gc[ratio<-.12]=np.where(core[ratio<-.12],cv2.GC_FGD,cv2.GC_BGD)
    bg=np.zeros((1,65));fg=np.zeros((1,65))
    cv2.grabCut(p,gc,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
    m=(gc==1)|(gc==3)
    m=ni.binary_opening(m,iterations=2);l,n=ni.label(m);m=l==(1+np.argmax(ni.sum(m,l,range(1,n+1))));m=ni.binary_fill_holes(ni.binary_closing(m,iterations=4))
    m=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2)>.5
    cv2.imwrite(O+f'hood_{name}_m.png',m.astype(np.uint8)*255);out[m]=p[m];print(name,[q.min() for q in np.where(m)],[q.max() for q in np.where(m)])
cv2.imwrite(O+'hood_cut.png',out)
