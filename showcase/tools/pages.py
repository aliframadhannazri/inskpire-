# Renders the web pages from the Canva export (new.pdf). Removes the Jendela Loka teaser from the cover, as Alif asked for this site.
import fitz,re,io
from PIL import Image
P='public/'
d=fitz.open('new.pdf')
pg=d[0]
ls=[]
for b in pg.get_text('dict')['blocks']:
    for l in b.get('lines',[]):
        t=''.join(s['text'] for s in l['spans']).strip()
        if t: ls.append((t,l['bbox']))
hit=False
for t,b in sorted(ls,key=lambda x:x[1][1]):
    if 'JENDELA' in t: hit=True
    if hit and b[0]>300 and b[1]<760: print('drop',t,[round(x) for x in b]); pg.add_redact_annot(fitz.Rect(b)+(1,1,-1,-1),fill=False)
pg.apply_redactions(images=0,graphics=0,text=0)
def im(n,w,h):
    p=d[n-1]; z=w*1.6/p.rect.width
    x=p.get_pixmap(matrix=fitz.Matrix(z,z)); i=Image.frombytes('RGB',(x.width,x.height),x.samples); return i.resize((w,h),Image.LANCZOS)
im(1,1024,1448).save(P+'tex/page-1.webp',quality=86); im(72,1024,1448).save(P+'tex/page-72.webp',quality=84)
im(1,900,1273).save(P+'img/cover.webp',quality=86)
for n in [8,9,16,17,30,31,38,39,56,57]: im(n,680,962).save(P+f'tex/page-{n}.webp',quality=80)
import glob,os
old={int(re.findall(r'p(\d+)',f)[0]) for f in glob.glob(P+'issue/p*.jpg')}
new=[8,9,11,13,16,17,19,20,21,23,25,26,27,30,31,33,34,35,37,38,39,41,42,43,46,47,48,50,51,53,55,56,57,59,60,61,62]
for n in new: im(n,1000,1415).save(P+f'issue/p{n}.jpg',quality=80,progressive=True)
for n in old-set(new): os.remove(P+f'issue/p{n}.jpg')
print('removed',old-set(new))
