import os,re,json,sys
root=sys.argv[1]
os.rename(root+'/_expo', root+'/x')
def safe(n): return n.replace('[id]','id').replace('+not-found','notfound')
ren={}
for d,_,fs in os.walk(root):
    for f in fs:
        n=safe(f)
        if n.startswith('_'): n='u'+n
        if n!=f: os.rename(os.path.join(d,f), os.path.join(d,n)); ren[f]=n
for d,_,fs in os.walk(root):
    for f in fs:
        if f.endswith(('.js','.html')):
            p=os.path.join(d,f); s=open(p,encoding='utf-8').read(); o=s
            s=s.replace('"_expo/static/js/web/','"x/static/js/web/')
            for a,b in ren.items(): s=s.replace('x/static/js/web/'+a,'x/static/js/web/'+b)
            if s!=o: open(p,'w',encoding='utf-8').write(s)
files=[{'as':os.path.relpath(os.path.join(d,f),root),'path':os.path.join(d,f)} for d,_,fs in os.walk(root) for f in fs]
print(len(files), 'files')
