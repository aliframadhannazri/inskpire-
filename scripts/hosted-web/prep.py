import os, re, sys, shutil
src, dst = sys.argv[1], sys.argv[2]
shutil.rmtree(dst, ignore_errors=True); shutil.copytree(src, dst)
n=0
for root,_,files in os.walk(os.path.join(dst,'_expo')):
    for f in files:
        if f.endswith('.js'):
            p=os.path.join(root,f); s=open(p,encoding='utf-8').read()
            c=s.count('"/__BASE__/'); n+=c
            s=s.replace('"/__BASE__/','window.__B+"')
            open(p,'w',encoding='utf-8').write(s)
print('replaced',n)
h=open(os.path.join(dst,'index.html')).read()
scripts=re.findall(r'<script src="/__BASE__/([^"]+)" defer></script>',h)
h=re.sub(r'<script src="/__BASE__/[^"]+" defer></script>','',h)
h=h.replace('<link rel="icon" href="/__BASE__/favicon.ico"/>','<link rel="icon" href="favicon.ico"/><meta name="theme-color" content="#2D030B"/>')
h=h.replace('<title>Inkspire</title>','<title>Inkspire</title>\n    <meta name="claude:search" content="The Inkspire mobile app for the SIRAT magazine: a 3D stage of 25 short reels about Malaysian pantang larang, a 3D reading room with an audiobook narrator, a shop with the SIRAT merch, the podcast and a demo RM13.90 unlock for the full issue. Crimson, burgundy and off-white, phone-first.">')
h=h.replace('httpEquiv','http-equiv')
boot='''<script>
(function(){
  window.__B = new URL('./', location.href).href; window.__INKSPIRE_OFFLINE__ = true;
  try { history.replaceState(null, '', '/__BASE__/' + location.hash); } catch (e) {}
  %s.forEach(function (s) { var el = document.createElement('script'); el.src = window.__B + s; el.async = false; document.body.appendChild(el); });
})();
</script>''' % repr(scripts).replace("'",'"')
h=h.replace('</body>', boot+'\n</body>')
open(os.path.join(dst,'index.html'),'w').write(h)
leftover=[]
for root,_,files in os.walk(dst):
    for f in files:
        if f.endswith(('.js','.html')):
            s=open(os.path.join(root,f),encoding='utf-8').read()
            for m in re.finditer(r'.{30}__BASE__.{30}',s): leftover.append(m.group(0))
print(len(leftover)); print('\n'.join(leftover[:8]))
