# Grades SIRAT 01's own photographs for the 4:22 video parts (16:9, with room to push in).
import sys;sys.argv=['x']
from PIL import Image
src=open('/home/user/promo/film/photos.py').read().split("pg=Image.open")[0];exec(src)
O='/home/user/promo/redo/img/';I='/home/user/live/netlify/website/'
o=lambda f:Image.open(f).convert('RGB')
w=o(I+'issue/p52.jpg');W,H=w.size
S=dict(lantern=(o(D+'p63-001.jpg'),.5,.4,1),boy=(boy_:=o(D+'pg8.png').crop((int(1),1,2,2)),0,0,1),sweep=(o(D+'x19-002.png'),.5,.42,1),broom=(o(D+'x19-000.png'),.5,.5,1),kitchen=(o(D+'x20-000.png'),.6,.4,1),hearth=(o(D+'x20-001.png'),.5,.55,1),eclipse=(o(D+'p57-000.png'),.5,.47,1),family=(o(D+'p58-000.jpg'),.5,.5,1),dining=(o(D+'p31-000.jpg'),.5,.5,1),steam=(o(D+'p30-000.jpg'),.5,.5,1),feet=(o(D+'p48-001.png'),.5,.5,1),cry=(o(D+'p34-001.png'),.5,.42,1),grave=(o(D+'p37-000.jpg'),.5,.55,1),clock=(o(D+'p39-000.jpg'),.6,.45,1),watch=(o(D+'x38-000.png'),.5,.5,1),cny=(o(D+'p35-000.jpg'),.5,.42,1),bed=(o(D+'p43-000.jpg'),.5,.6,1),wed=(o(D+'p17-000.png'),.35,.28,1),mother=(o(D+'p61-000.jpg'),.3,.4,1),pillow=(o(D+'p13-000.jpg'),.5,.65,1),write=(w.crop((0,int(H*.52),W,int(H*.955))),.5,.5,1),mirror=(o(I+'img/m-mirror.jpg'),.5,.5,1),jacket=(o(I+'img/m-hoodie.jpg'),.5,.4,1))
pg=o(D+'pg8.png');a,b=pg.size;S['boy']=(pg.crop((int(a*.1),int(b*.2),int(a*.49),int(b*.8))),.5,.42,1)
for k,(im,x,y,z) in S.items(): crop(grade(im),1996,1124,x,y,z).save(O+k+'.jpg',quality=92)
