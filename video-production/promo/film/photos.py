# Grades the magazine's own photographs into the film palette and crops them for each aspect.
import numpy as np
from PIL import Image,ImageFilter
D='/tmp/ph/';O='/home/user/promo/film/shared/assets/'
st=np.array([[0,20,8,19],[.22,42,13,26],[.45,110,26,42],[.68,190,120,104],[1,240,230,214]],float)
def grade(im):
    a=np.asarray(im.convert('RGB'),np.float32)/255;l=a@np.array([.3,.59,.11],np.float32);lo,hi=np.percentile(l,[1,99]);l=np.clip((l-lo)/(hi-lo+1e-4),0,1);l=l*l*(3-2*l)*.6+l*.4
    d=np.stack([np.interp(l,st[:,0],st[:,k])for k in(1,2,3)],-1);return Image.fromarray(np.clip(d*.74+a*255*.26,0,255).astype('uint8'))
def crop(im,w,h,fx,fy,z=1):
    s=max(w/im.width,h/im.height)*z;im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,70,2))
    x=min(max(im.width*fx-w/2,0),im.width-w);y=min(max(im.height*fy-h/2,0),im.height-h);return im.crop((int(x),int(y),int(x)+w,int(y)+h))
pg=Image.open(D+'pg8.png').convert('RGB');W,H=pg.size
boy=pg.crop((int(W*.092),int(H*.06),int(W*.498),int(H*.945)))
S={'v1':(boy,.5,.52,.5,.5),'v2':(Image.open(D+'x19-000.png'),.5,.5,.5,.5),'v3':(Image.open(D+'x38-000.png'),.5,.5,.5,.5),'v4':(Image.open(D+'p58-000.jpg'),.42,.6,.42,.6),
 'f1':(Image.open(D+'x20-000.png'),.6,.4,.5,.4),'f2':(Image.open(D+'p31-000.jpg'),.5,.5,.5,.5),'f3':(Image.open(D+'p48-001.png'),.6,.55,.55,.55),'f4':(Image.open(D+'p35-000.jpg'),.5,.35,.5,.5),'f5':(Image.open(D+'p17-000.png'),.35,.3,.35,.4)}
for k,(im,a,b,c,d) in S.items():
    g=grade(im);
    if k=='v1': # wide: extend the studio backdrop so the face sits on the right
        w=Image.new('RGB',(1996,1124));f=crop(g,900,1124,.5,.5);w.paste(tuple(int(x) for x in np.asarray(f)[80:400,:30].mean((0,1))),(0,0,1996,1124));m=Image.new('L',f.size,255);r=np.minimum(1,np.arange(900)/90);m=Image.fromarray((np.tile(r*r[::-1].clip(0,1),(1124,1))*255).astype('uint8'));w.paste(f,(960,0),m);w.save(O+k+'_h.jpg',quality=90)
    elif k in('v3','v4'):
        w=Image.new('RGB',(1996,1124),(31,13,29));m=Image.fromarray((np.tile(np.clip(np.arange(1496)/420,0,1)**1.5,(1124,1))*255).astype('uint8'));w.paste(crop(g,1496,1124,a,b if k=='v3' else .52),(500,0),m);w.save(O+k+'_h.jpg',quality=90)
    else: crop(g,1996,1124,a,b).save(O+k+'_h.jpg',quality=90)
    z,d=dict(v1=(1.12,.6),v3=(1.3,.9),v4=(1.3,.86)).get(k,(1,d));crop(g,1124,1996,c,d,z).save(O+k+'_v.jpg',quality=90)
