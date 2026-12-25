# trace the gold moth on the diary cover into a clean vector
import cv2,numpy as np,potrace
p=cv2.imread('/home/user/work/old/netlify/website/img/journal.jpg')
c=p[228:396,150:450].astype(np.float32)
c=cv2.resize(c,None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC);c=cv2.GaussianBlur(c,(0,0),3)
gold=c[...,1]-.35*c[...,2]   # green channel separates gold from maroon
gold=(gold-gold.min())/(gold.max()-gold.min())
loc=cv2.GaussianBlur(gold,(0,0),40)
m=gold>np.maximum(.42,loc*1.02)
# symmetrise about the body axis, using the left wing
cols=np.where(m.any(0))[0]
best=min(range(960,1060),key=lambda a:-(m[:, a-700:a]&m[:, a:a+700][:, ::-1]).sum())
print('axis',best,cols.min(),cols.max())
L=m[:,:best];m2=np.zeros((m.shape[0],best*2),bool);m2[:,:best]=L;m2[:,best:]=L[:,::-1];m=m2
bm=potrace.Bitmap(~m);pl=bm.trace(turdsize=60,alphamax=1.1,opttolerance=.6)
h,w=m.shape;d=''
f=lambda q:f'{q.x:.0f},{q.y:.0f}'
for cv in pl:
    d+='M'+f(cv.start_point)
    for s in cv.segments: d+=('L'+f(s.c)+'L'+f(s.end_point)) if s.is_corner else ('C'+f(s.c1)+' '+f(s.c2)+' '+f(s.end_point))
    d+='Z'
# solid silhouette
from scipy import ndimage as ni
sil=ni.binary_fill_holes(ni.binary_closing(m,iterations=14));sil=ni.binary_opening(sil,iterations=3)
l,n=ni.label(sil);sil=l==(1+np.argmax(ni.sum(sil,l,range(1,n+1))))
sil=cv2.GaussianBlur(sil.astype(np.float32),(0,0),4)>.5
d2=''
for cv in potrace.Bitmap(~sil).trace(turdsize=500,alphamax=1.2,opttolerance=1.2):
    d2+='M'+f(cv.start_point)
    for s in cv.segments: d2+=('L'+f(s.c)+'L'+f(s.end_point)) if s.is_corner else ('C'+f(s.c1)+' '+f(s.c2)+' '+f(s.end_point))
    d2+='Z'
open('/home/user/work/out/moth.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><path fill="#C5A059" fill-rule="evenodd" d="{d}"/></svg>')
open('/home/user/work/out/moth-solid.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><path fill="#C5A059" d="{d2}"/></svg>')
print(w,h,len(d),len(d2))
