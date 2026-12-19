{
const cv=document.getElementById('merch3d');
if(window.THREE&&cv){
const T=THREE,GOLD='#d4b06a',MAR='#5a1424';
const ITEMS=[
 {id:'hoodie',n:['SIRAT zip hoodie','Hoodie zip SIRAT'],d:['Deep maroon fleece zip-up. Small gold INKSPIRE crest on the chest, and SIRAT with the gold moth across the back. Spin it round to see the back print.','Hoodie zip maroon tebal. Lambang INKSPIRE emas kecil di dada, dan tulisan SIRAT bersama rama-rama emas di belakang. Pusingkan untuk melihat cetakan belakang.']},
 {id:'mirror',n:['Moth hand mirror','Cermin tangan rama-rama'],d:['An antique-brass hand mirror with a moth crowning the frame, roses on the sides and a pale stone above the handle.','Cermin tangan tembaga antik dengan rama-rama di puncak bingkai, bunga ros di sisi dan batu pucat di atas pemegang.']},
 {id:'book',n:['SIRAT journaling book','Buku jurnal SIRAT'],d:['Maroon leather-look hardcover with the gold-foiled moth and a ribbon marker, for writing down the sayings you grew up with.','Kulit keras rona kulit maroon dengan rama-rama emas dan reben penanda, untuk mencatat pantang larang yang anda dengar sejak kecil.']},
 {id:'candle',n:['Amber candle','Lilin Amber'],d:['Scented candle in deep red glass with a brushed gold lid and the Inkspire moth label.','Lilin wangi dalam gelas merah pekat dengan penutup emas berus dan label rama-rama Inkspire.']},
 {id:'pen',n:['Premium pen in coffin case','Pen premium dalam kotak keranda'],d:['Maroon fountain pen with gold bands and nib, resting in a coffin-shaped leather case. A wink at the dark side of our stories.','Pen dakwat maroon dengan cincin dan mata pen emas, dalam kotak kulit berbentuk keranda. Sindiran kecil kepada sisi gelap kisah-kisah kami.']}
];
let cur=0,k=document.documentElement.lang==='ms'?1:0;
const rnd=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
rnd.setPixelRatio(Math.min(devicePixelRatio,2));rnd.outputColorSpace=T.SRGBColorSpace;rnd.toneMapping=T.ACESFilmicToneMapping;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,50);cam.position.set(0,.15,6.2);
// soft studio environment for metals
{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
gr.addColorStop(0,'#fff4dc');gr.addColorStop(.35,'#c99a6a');gr.addColorStop(.6,'#5e1d3c');gr.addColorStop(1,'#1a0710');g.fillStyle=gr;g.fillRect(0,0,512,256);
g.fillStyle='#ffffff';g.fillRect(60,40,90,40);g.fillRect(330,60,120,30);
const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;
const pm=new T.PMREMGenerator(rnd);sc.environment=pm.fromEquirectangular(t).texture;}
sc.add(new T.HemisphereLight(0xfff1dd,0x3a1025,.9));
const key=new T.DirectionalLight(0xffe2b8,2.2);key.position.set(3,4,5);sc.add(key);
const rim=new T.DirectionalLight(0xc6a15b,1.2);rim.position.set(-4,2,-3);sc.add(rim);
const pivot=new T.Group();sc.add(pivot);
const M=(c,r=.6,m=0,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const gold=M(GOLD,.28,1),brass=M('#8a6a3d',.38,1),maroon=M(MAR,.55,0),cream=M('#efe4cc',.9);
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const moth=(g,x,y,s,col)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=col;g.fillStyle=col;g.lineWidth=2.4;
 for(const sd of[-1,1]){g.save();g.scale(sd,1);
  g.beginPath();g.moveTo(4,-6);g.bezierCurveTo(40,-52,96,-48,100,-20);g.bezierCurveTo(86,0,40,4,4,2);g.closePath();g.stroke();
  g.beginPath();g.moveTo(4,4);g.bezierCurveTo(50,6,78,30,62,56);g.bezierCurveTo(40,66,16,40,4,14);g.closePath();g.stroke();
  g.beginPath();g.arc(56,-22,9,0,7);g.stroke();g.beginPath();g.arc(56,-22,3.5,0,7);g.fill();
  g.beginPath();g.arc(40,32,7,0,7);g.stroke();g.beginPath();g.arc(40,32,2.6,0,7);g.fill();
  for(let i=0;i<5;i++){g.beginPath();g.moveTo(10,-2);g.lineTo(30+i*15,-30+i*6);g.globalAlpha=.45;g.stroke();g.globalAlpha=1}
  g.beginPath();g.moveTo(2,-26);g.quadraticCurveTo(14,-46,26,-50);g.stroke();
 g.restore()}
 g.beginPath();g.ellipse(0,6,5,30,0,0,7);g.fill();g.beginPath();g.arc(0,-26,6,0,7);g.fill();g.restore()};
const leather=(g,w,h,base)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<w*h/90;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.08})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}};
const serif=(px)=>`700 ${px}px "Playfair Display",Georgia,serif`;
const B={};
// ---------- hoodie ----------
B.hoodie=()=>{const g=new T.Group(),fab=M('#6b1a2c',.95),rib=M('#581523',.95);
 const s=new T.Shape();s.moveTo(-.95,-1.35);s.lineTo(-.98,.55);s.quadraticCurveTo(-.95,.95,-.55,1.05);s.lineTo(-.22,1.12);s.quadraticCurveTo(0,1.02,.22,1.12);s.lineTo(.55,1.05);s.quadraticCurveTo(.95,.95,.98,.55);s.lineTo(.95,-1.35);s.closePath();
 const body=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.42,bevelEnabled:true,bevelThickness:.16,bevelSize:.12,bevelSegments:6,curveSegments:24}),fab);body.position.z=-.21;g.add(body);
 const hem=new T.Mesh(new T.BoxGeometry(2.1,.22,.7),rib);hem.position.y=-1.4;g.add(hem);
 for(const sd of[-1,1]){const sl=new T.Group();const arm=new T.Mesh(new T.CylinderGeometry(.27,.22,2.1,24),fab);arm.position.y=-1.05;sl.add(arm);
  const cuff=new T.Mesh(new T.CylinderGeometry(.2,.2,.24,24),rib);cuff.position.y=-2.18;sl.add(cuff);
  sl.position.set(sd*.92,.82,0);sl.rotation.z=sd*.22;g.add(sl)}
 const hood=new T.Mesh(new T.SphereGeometry(.5,32,24),fab);hood.scale.set(1,.85,.75);hood.position.set(0,1.12,-.3);g.add(hood);
 const zip=new T.Mesh(new T.BoxGeometry(.035,2.55,.03),gold);zip.position.set(0,-.1,.39);g.add(zip);
 const pull=new T.Mesh(new T.BoxGeometry(.07,.16,.03),gold);pull.position.set(0,1.02,.42);g.add(pull);
 for(const sd of[-1,1]){const str=new T.Mesh(new T.CylinderGeometry(.015,.015,.6,8),cream);str.position.set(sd*.16,.78,.4);g.add(str);const tip=new T.Mesh(new T.CylinderGeometry(.025,.025,.08,8),gold);tip.position.set(sd*.16,.45,.4);g.add(tip)}
 const pk=new T.Mesh(new T.PlaneGeometry(1.5,.62),M('#61182a',.95));pk.position.set(0,-.88,.38);g.add(pk);
 const crest=tex(256,256,(c,w,h)=>{c.fillStyle=GOLD;c.font=serif(120);c.textAlign='center';c.fillText('IS',128,140);c.font=serif(40);c.fillText('INKSPIRE',128,200);c.strokeStyle=GOLD;c.lineWidth=4;c.beginPath();c.ellipse(128,100,70,40,-.4,0,7);c.stroke()});
 const cr=new T.Mesh(new T.PlaneGeometry(.38,.38),new T.MeshStandardMaterial({map:crest,transparent:true,metalness:.6,roughness:.4}));cr.position.set(.45,.52,.385);g.add(cr);
 const back=tex(512,512,(c,w,h)=>{c.fillStyle='#efd9a8';c.font=serif(130);c.textAlign='center';c.fillText('SIRAT',256,150);moth(c,256,330,2.2,'#e3c07e')});
 const bk=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshStandardMaterial({map:back,transparent:true,metalness:.5,roughness:.45}));bk.position.set(0,.05,-.385);bk.rotation.y=Math.PI;g.add(bk);
 g.scale.setScalar(.78);g.position.y=.1;return g};
// ---------- mirror ----------
B.mirror=()=>{const g=new T.Group();
 const frame=new T.Mesh(new T.TorusGeometry(1,.09,20,96),brass);frame.scale.set(.74,1,1);g.add(frame);
 const outer=new T.Mesh(new T.TorusGeometry(1.14,.05,16,96),brass);outer.scale.set(.74,1,1);g.add(outer);
 const glass=new T.Mesh(new T.CircleGeometry(.96,64),M('#e8e6e3',.02,1));glass.scale.set(.74,1,1);glass.position.z=.01;g.add(glass);
 const backp=new T.Mesh(new T.CircleGeometry(1.1,64),brass);backp.scale.set(.74,1,1);backp.rotation.y=Math.PI;backp.position.z=-.04;g.add(backp);
 const bead=new T.SphereGeometry(.028,10,8);for(let i=0;i<64;i++){const a=i/64*Math.PI*2,b=new T.Mesh(bead,brass);b.position.set(Math.cos(a)*1.05*.74,Math.sin(a)*1.05,.06);g.add(b)}
 for(const [x,y] of[[-.8,.55],[.8,.55],[-.82,-.35],[.82,-.35]]){const r=new T.Mesh(new T.TorusKnotGeometry(.07,.035,48,8,2,3),brass);r.position.set(x,y,.06);g.add(r)}
 const mt=tex(512,256,(c)=>{moth(c,256,140,1.9,'#fff')});
 const mm=new T.Mesh(new T.PlaneGeometry(.95,.48),new T.MeshStandardMaterial({color:'#9c7a46',alphaMap:mt,transparent:true,metalness:1,roughness:.35,side:T.DoubleSide}));mm.position.set(0,1.16,.08);g.add(mm);
 const prof=[[0,0],[.13,.02],[.16,.12],[.1,.3],[.085,.7],[.11,.95],[.15,1.05],[.12,1.18],[.06,1.25],[0,1.27]].map(([x,y])=>new T.Vector2(x,y));
 const h=new T.Mesh(new T.LatheGeometry(prof,32),brass);h.rotation.z=Math.PI;h.position.y=-1.08;g.add(h);
 const gem=new T.Mesh(new T.SphereGeometry(.09,24,16),M('#c9b7d8',.15,.2,{emissive:'#2a1a33'}));gem.scale.z=.6;gem.position.set(0,-1.22,.08);g.add(gem);
 g.scale.setScalar(.92);g.position.y=.35;return g};
// ---------- book ----------
B.book=()=>{const g=new T.Group(),W=1.4,H=2,D=.42;
 const cover=tex(512,732,(c,w,h)=>{leather(c,w,h,'#5c1622');c.strokeStyle=GOLD;c.lineWidth=4;c.strokeRect(26,26,w-52,h-52);c.lineWidth=1.5;c.strokeRect(38,38,w-76,h-76);
  c.fillStyle=GOLD;c.font=serif(120);c.textAlign='center';c.fillText('SIRAT',w/2,200);moth(c,w/2,390,1.9,GOLD);
  c.beginPath();c.moveTo(80,620);c.lineTo(w-80,600);c.stroke();c.font=serif(40);c.fillText('INKSPIRE',w/2,672)});
 const spine=tex(128,732,(c,w,h)=>{leather(c,w,h,'#521320');c.fillStyle=GOLD;for(const y of[70,90,640,660])c.fillRect(14,y,w-28,5);c.save();c.translate(w/2,h/2);c.rotate(Math.PI/2);c.font=serif(44);c.textAlign='center';c.fillText('SIRAT',0,14);c.restore()});
 const pages=tex(256,64,(c,w,h)=>{c.fillStyle='#efe2c4';c.fillRect(0,0,w,h);c.strokeStyle='#c9b48c';for(let y=2;y<h;y+=3){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}});
 const pm=new T.MeshStandardMaterial({map:pages,roughness:.9}),plain=M('#5a1622',.6);
 const mats=[pm,new T.MeshStandardMaterial({map:spine,roughness:.55}),pm,pm,new T.MeshStandardMaterial({map:cover,roughness:.5,metalness:.1}),plain];
 const box=new T.Mesh(new T.BoxGeometry(W,H,D),mats);g.add(box);
 const rb=new T.Mesh(new T.PlaneGeometry(.08,.5),M('#7d1b2d',.5,0,{side:T.DoubleSide}));rb.position.set(-.2,-1.2,0);rb.rotation.z=.15;g.add(rb);
 g.rotation.y=-.35;return g};
// ---------- candle ----------
let flame=null;
B.candle=()=>{const g=new T.Group();
 const glass=new T.Mesh(new T.CylinderGeometry(.72,.7,1.6,64,1,true),M('#8e1422',.12,.1,{transparent:true,opacity:.62,side:T.DoubleSide}));g.add(glass);
 const base=new T.Mesh(new T.CylinderGeometry(.7,.7,.12,64),M('#6d0f1a',.2,.1));base.position.y=-.74;g.add(base);
 const rimR=new T.Mesh(new T.TorusGeometry(.72,.025,12,64),M('#a3182a',.1,.2));rimR.rotation.x=Math.PI/2;rimR.position.y=.8;g.add(rimR);
 const wax=new T.Mesh(new T.CylinderGeometry(.66,.66,1.3,64),cream);wax.position.y=-.1;g.add(wax);
 const wick=new T.Mesh(new T.CylinderGeometry(.015,.015,.16,8),M('#3a2a1f',.9));wick.position.y=.62;g.add(wick);
 flame=new T.Mesh(new T.ConeGeometry(.05,.2,16),new T.MeshBasicMaterial({color:'#ffcf73'}));flame.position.y=.79;g.add(flame);
 const fl=new T.PointLight(0xffb35c,1.2,3);fl.position.y=.9;g.add(fl);
 const lab=tex(512,384,(c,w,h)=>{c.fillStyle='#e8dcc0';c.fillRect(0,0,w,h);c.strokeStyle='#8a7350';c.lineWidth=3;c.strokeRect(18,18,w-36,h-36);
  c.fillStyle='#6d5a3f';c.font=serif(76);c.textAlign='center';c.fillText('INKSPIRE',w/2,140);c.fillRect(70,190,120,2);c.fillRect(w-190,190,120,2);moth(c,w/2,192,.55,'#6d5a3f');c.font='500 52px Georgia,serif';c.fillText('AMBER',w/2,300)});
 const label=new T.Mesh(new T.CylinderGeometry(.735,.735,.75,48,1,true,-.55,1.1),new T.MeshStandardMaterial({map:lab,roughness:.85}));label.position.y=-.05;g.add(label);
 const lid=new T.Mesh(new T.CylinderGeometry(.76,.76,.1,64),gold);lid.position.set(-1.15,-.1,.25);lid.rotation.set(0,0,1.25);g.add(lid);
 g.position.set(.3,-.05,0);g.scale.setScalar(1.05);return g};
// ---------- pen + coffin case ----------
B.pen=()=>{const g=new T.Group();
 const s1=new T.Shape();[[ -.36,1.5],[.36,1.5],[.62,.62],[.4,-1.5],[-.4,-1.5],[-.62,.62]].forEach(([x,y],i)=>i?s1.lineTo(x,y):s1.moveTo(x,y));s1.closePath();
 const leatherT=tex(256,512,(c,w,h)=>leather(c,w,h,'#5a1622'));
 const lm=new T.MeshStandardMaterial({map:leatherT,roughness:.6});
 const tray=new T.Mesh(new T.ExtrudeGeometry(s1,{depth:.28,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:3}),lm);g.add(tray);
 const inner=new T.Mesh(new T.ShapeGeometry(s1),M('#f1e6cf',1));inner.scale.set(.86,.9,1);inner.position.z=.325;g.add(inner);
 const pen=new T.Group();const barrel=new T.Mesh(new T.CylinderGeometry(.08,.07,1.5,32),M('#6b0f1f',.18,.2));pen.add(barrel);
 const cap=new T.Mesh(new T.SphereGeometry(.08,24,12,0,Math.PI*2,0,Math.PI/2),M('#6b0f1f',.18,.2));cap.position.y=.75;pen.add(cap);
 for(const y of[.2,-.62]){const r=new T.Mesh(new T.CylinderGeometry(.085,.085,y>0?.12:.05,32),gold);r.position.y=y;pen.add(r)}
 const clip=new T.Mesh(new T.BoxGeometry(.03,.5,.03),gold);clip.position.set(0,.5,.09);pen.add(clip);
 const nib=new T.Mesh(new T.ConeGeometry(.06,.3,24),gold);nib.rotation.z=Math.PI;nib.position.y=-.9;pen.add(nib);
 pen.position.set(0,.05,.42);g.add(pen);
 const lidT=tex(512,1024,(c,w,h)=>{leather(c,w,h,'#5a1622');c.fillStyle=GOLD;c.strokeStyle=GOLD;moth(c,w/2,300,1,GOLD);c.font=serif(64);c.textAlign='center';c.fillText('INKSPIRE',w/2,470);c.fillRect(w/2-40,510,80,4)});
 const lid=new T.Mesh(new T.ExtrudeGeometry(s1,{depth:.12,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2}),[new T.MeshStandardMaterial({map:lidT,roughness:.55}),lm]);
 // map the face UVs from shape coords
 {const p=lid.geometry.attributes.position,uv=lid.geometry.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+.65)/1.3,(p.getY(i)+1.55)/3.1);uv.needsUpdate=true}
 lid.position.set(1.5,0,.05);g.add(lid);
 g.position.x=-.75;g.scale.setScalar(.95);return g};
const built={};
let obj=null,yaw=-.4,pitch=.08,vy=.004,drag=false,lx=0,ly=0,idle=0;
const show=i=>{cur=i;if(obj)pivot.remove(obj);obj=built[ITEMS[i].id]||(built[ITEMS[i].id]=B[ITEMS[i].id]());pivot.add(obj);flame=ITEMS[i].id==='candle'?obj.children.find(m=>m.geometry&&m.geometry.type==='ConeGeometry'):null;
 yaw=ITEMS[i].id==='hoodie'?.5:-.4;txt()};
const txt=()=>{const it=ITEMS[cur];document.getElementById('mname').textContent=it.n[k];document.getElementById('mdesc').textContent=it.d[k];
 document.getElementById('mpick').innerHTML=ITEMS.map((m,i)=>`<button data-i="${i}" aria-pressed="${i===cur}">${m.n[k]}</button>`).join('');
 document.querySelectorAll('#mpick button').forEach(b=>b.onclick=()=>show(+b.dataset.i))};
new MutationObserver(()=>{k=document.documentElement.lang==='ms'?1:0;txt()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
cv.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;vy=(e.clientX-lx)*.01;yaw+=vy;pitch=Math.max(-.6,Math.min(.6,pitch+(e.clientY-ly)*.006));lx=e.clientX;ly=e.clientY;idle=0});
const up=()=>{drag=false};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
document.getElementById('spinL').onclick=()=>{vy=-.12;idle=0};document.getElementById('spinR').onclick=()=>{vy=.12;idle=0};
cv.tabIndex=0;cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){vy=-.1;e.preventDefault()}if(e.key==='ArrowRight'){vy=.1;e.preventDefault()}});
const reduceM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let vis=false;new IntersectionObserver(es=>{vis=es[0].isIntersecting},{rootMargin:'100px'}).observe(cv);
const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;rnd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
new ResizeObserver(size).observe(cv);
let t0=0;const loop=t=>{requestAnimationFrame(loop);if(!vis)return;
 if(!drag){vy*=.94;idle++;if(idle>90&&!reduceM)vy+=(.006-vy)*.02;yaw+=vy}
 pivot.rotation.set(pitch,yaw,0);if(flame){const f=1+Math.sin(t*.02)*.08+Math.random()*.05;flame.scale.set(1,f,1)}
 rnd.render(sc,cam)};
const go=()=>{show(0);size();requestAnimationFrame(loop)};
(document.fonts?document.fonts.load('700 40px "Playfair Display"').catch(()=>{}):Promise.resolve()).then(go);
}
}
