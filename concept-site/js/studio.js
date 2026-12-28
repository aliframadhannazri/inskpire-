{
const cv=document.getElementById('merch3d');
const stage=cv&&cv.parentElement;
if(window.THREE&&cv){
const T=THREE,TRIM='#e6dfd2',RED='#b91c1c',MAR='#5a1424';
// n and d: [English, Bahasa Melayu]. tip: one line of styling or ritual, [English, Bahasa Melayu].
const ITEMS=[
 {id:'hoodie',p:'RM89.90',uy:0,y:.5,n:['SIRAT Jacket','Jaket SIRAT'],d:['Maroon zip jacket with the INKSPIRE emblem on the chest and the SIRAT moth on the back. Spin it round to see the back print.','Jaket zip maroon dengan lambang INKSPIRE di dada dan rama-rama SIRAT di belakang. Pusingkan untuk melihat cetakan belakang.'],tip:['Half-zip it over a tee and add the Moth Enamel Pin.','Gayakan atas baju-T dengan Pin Enamel Rama-rama.']},
 {id:'mirror',p:'RM29.90',uy:-.4,y:-.4,n:['SIRAT Hand Mirror','Cermin Tangan SIRAT'],d:['Antique brass hand mirror with the SIRAT moth on the frame.','Cermin tangan tembaga antik dengan rama-rama SIRAT di puncak bingkainya.'],tip:['Tilt it slowly and watch the shadows in the glass.','Condongkan perlahan, lihat bayang di kacanya.']},
 {id:'book',p:'RM39.90',uy:-.4,y:-.4,n:['SIRAT Diary','Diari SIRAT'],d:['Maroon hardcover diary with the gold-foiled moth and a ribbon marker, for the taboos and folklore passed down in your family.','Diari kulit keras maroon dengan rama-rama emas dan reben penanda, untuk mencatat pantang larang dan cerita rakyat keluarga anda.'],tip:['Write before bed and keep your place with the ribbon.','Tulis sebelum tidur, tandakan halaman dengan reben.']},
 {id:'candle',p:'RM14.90',uy:-.4,y:-.4,n:['SIRAT Aromatherapy Candle','Lilin Aromaterapi SIRAT'],d:['Aromatherapy candle in deep red glass with a gold lid.','Lilin aromaterapi dalam gelas merah pekat berpenutup emas.'],tip:['Lift the lid, light the wick and read SIRAT by its glow.','Buka tudung, nyalakan, baca SIRAT dalam cahayanya.']},
 {id:'pen',p:'RM59.90',uy:-.4,y:-.4,n:['INKSPIRE Pen','INKSPIRE Pen'],d:['Maroon and gold INKSPIRE pen in a coffin-shaped case.','Pen INKSPIRE maroon dan emas, dalam kotak berbentuk keranda.'],tip:['Hold it at 45 degrees and let the nib glide.','Pegang condong 45 darjah, biar mata pena meluncur.']}
];
const LABEL={studio:['Studio view','Paparan Studio'],use:['How to use / wear','Cara Guna / Pakai']};
let cur=0,k=document.documentElement.lang==='ms'?1:0,mode='studio',yawGoal=0,easeFrames=0;
const S=ITEMS.map(()=>({t:0,goal:0}));
const rnd=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
rnd.setPixelRatio(Math.min(devicePixelRatio,2));rnd.outputColorSpace=T.SRGBColorSpace;rnd.toneMapping=T.ACESFilmicToneMapping;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,50);cam.position.set(0,.15,6.2);
// soft studio environment for metals
{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
gr.addColorStop(0,'#fff4f0');gr.addColorStop(.35,'#c9a090');gr.addColorStop(.6,'#5E0B15');gr.addColorStop(1,'#2D030B');g.fillStyle=gr;g.fillRect(0,0,512,256);
g.fillStyle='#ffffff';g.fillRect(60,40,90,40);g.fillRect(330,60,120,30);
const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;
const pm=new T.PMREMGenerator(rnd);sc.environment=pm.fromEquirectangular(t).texture;}
sc.add(new T.HemisphereLight(0xfff1f0,0x3B0712,.9));
const key=new T.DirectionalLight(0xffe2dc,2.2);key.position.set(3,4,5);sc.add(key);
const rim=new T.DirectionalLight(0xdc2626,1.2);rim.position.set(-4,2,-3);sc.add(rim);
const pivot=new T.Group();sc.add(pivot);
const M=(c,r=.6,m=0,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const trim=M(TRIM,.28,1),brass=M('#b9b1a4',.3,1),maroon=M(MAR,.55,0),cream=M('#efe4cc',.9);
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
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
/** Eased progress over the stretch of the in-use timeline between two points. */
const part=(t,from,to)=>smooth((t-from)/(to-from));
const lerp=(a,b,k)=>a+(b-a)*k;
const B={};
// ---------- jacket: studio, then worn on a tailor's form with the pin on the chest ----------
B.hoodie=()=>{const g=new T.Group(),fab=M('#6b1a2c',.95),rib=M('#581523',.95);
 const wear=new T.Group(),form=new T.Group();
 const s=new T.Shape();s.moveTo(-.95,-1.35);s.lineTo(-.98,.55);s.quadraticCurveTo(-.95,.95,-.55,1.05);s.lineTo(-.22,1.12);s.quadraticCurveTo(0,1.02,.22,1.12);s.lineTo(.55,1.05);s.quadraticCurveTo(.95,.95,.98,.55);s.lineTo(.95,-1.35);s.closePath();
 const body=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.42,bevelEnabled:true,bevelThickness:.16,bevelSize:.12,bevelSegments:6,curveSegments:24}),fab);body.position.z=-.21;wear.add(body);
 const hem=new T.Mesh(new T.BoxGeometry(2.1,.22,.7),rib);hem.position.y=-1.4;wear.add(hem);
 for(const sd of[-1,1]){const sl=new T.Group();const arm=new T.Mesh(new T.CylinderGeometry(.27,.22,2.1,24),fab);arm.position.y=-1.05;sl.add(arm);
  const cuff=new T.Mesh(new T.CylinderGeometry(.2,.2,.24,24),rib);cuff.position.y=-2.18;sl.add(cuff);
  sl.position.set(sd*.92,.82,0);sl.rotation.z=sd*.22;wear.add(sl)}
 const hood=new T.Mesh(new T.SphereGeometry(.5,32,24),fab);hood.scale.set(1,.85,.75);hood.position.set(0,1.12,-.3);wear.add(hood);
 const zip=new T.Mesh(new T.BoxGeometry(.035,2.55,.03),trim);zip.position.set(0,-.1,.39);wear.add(zip);
 const pull=new T.Mesh(new T.BoxGeometry(.07,.16,.03),trim);pull.position.set(0,1.02,.42);wear.add(pull);
 for(const sd of[-1,1]){const str=new T.Mesh(new T.CylinderGeometry(.015,.015,.6,8),cream);str.position.set(sd*.16,.78,.4);wear.add(str);const tip=new T.Mesh(new T.CylinderGeometry(.025,.025,.08,8),trim);tip.position.set(sd*.16,.45,.4);wear.add(tip)}
 const pk=new T.Mesh(new T.PlaneGeometry(1.5,.62),M('#61182a',.95));pk.position.set(0,-.88,.38);wear.add(pk);
 const crest=tex(256,256,(c)=>{c.fillStyle=TRIM;c.font=serif(120);c.textAlign='center';c.fillText('IS',128,140);c.font=serif(40);c.fillText('INKSPIRE',128,200);c.strokeStyle=TRIM;c.lineWidth=4;c.beginPath();c.ellipse(128,100,70,40,-.4,0,7);c.stroke()});
 const cr=new T.Mesh(new T.PlaneGeometry(.38,.38),new T.MeshStandardMaterial({map:crest,transparent:true,metalness:.6,roughness:.4}));cr.position.set(.45,.52,.385);wear.add(cr);
 const back=tex(512,512,(c)=>{c.fillStyle='#f3dede';c.font=serif(130);c.textAlign='center';c.fillText('SIRAT',256,150);moth(c,256,330,2.2,'#f3d0d0')});
 const bk=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshStandardMaterial({map:back,transparent:true,metalness:.5,roughness:.45}));bk.position.set(0,.05,-.385);bk.rotation.y=Math.PI;wear.add(bk);
 // The tailor's form in a plain tee, for wearing the jacket.
 const tee=M('#17120f',.95),linen=M('#e2d2b6',.9);
 const turned=(pts,mat,deep)=>{const m=new T.Mesh(new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),48),mat);m.scale.z=deep;form.add(m)};
 turned([[.5,-1.2],[.52,-.4],[.56,.2],[.58,.5],[.53,.72],[.42,.86],[.31,.95],[.262,1.02]],tee,.7);
 turned([[.262,1.02],[.2,1.1],[.18,1.2]],linen,.8);
 const pole=new T.Mesh(new T.CylinderGeometry(.035,.035,.6,16),trim);pole.position.y=-1.5;form.add(pole);
 // The enamel pin, on the chest opposite the crest.
 const pinTex=tex(256,256,(c)=>{c.fillStyle='#f5f2eb';c.beginPath();c.arc(128,128,124,0,7);c.fill();c.strokeStyle=RED;c.lineWidth=12;c.beginPath();c.arc(128,128,108,0,7);c.stroke();moth(c,128,128,.8,RED)});
 const pin=new T.Mesh(new T.CircleGeometry(.14,48),new T.MeshStandardMaterial({map:pinTex,transparent:true,roughness:.35,metalness:.1}));
 pin.position.set(-.42,.5,.41);pin.rotation.set(-.06,.18,.08);pin.visible=false;
 g.add(wear,form,pin);
 g.scale.setScalar(.78);g.position.y=.1;
 g.userData.use=(t)=>{
   const rise=part(t,0,.6),worn=part(t,.18,.78),pinned=part(t,.74,1);
   form.visible=rise>.001;form.position.y=(1-rise)*-.5;form.scale.setScalar(.6+.4*rise);
   wear.scale.set(1-.1*worn,1,1-.14*worn);
   hood.visible=worn<.5;
   pin.visible=pinned>.001;pin.scale.setScalar(pinned+.0001);
 };
 g.userData.use(0,0);
 return g};
// ---------- mirror: in use it sways, and old shadow figures surface in the glass ----------
B.mirror=()=>{const g=new T.Group();let time=0;
 const frame=new T.Mesh(new T.TorusGeometry(1,.09,20,96),brass);frame.scale.set(.74,1,1);g.add(frame);
 const outer=new T.Mesh(new T.TorusGeometry(1.14,.05,16,96),brass);outer.scale.set(.74,1,1);g.add(outer);
 const glass=new T.Mesh(new T.CircleGeometry(.96,64),M('#e8e6e3',.02,1));glass.scale.set(.74,1,1);glass.position.z=.01;g.add(glass);
 const backp=new T.Mesh(new T.CircleGeometry(1.1,64),brass);backp.scale.set(.74,1,1);backp.rotation.y=Math.PI;backp.position.z=-.04;g.add(backp);
 const bead=new T.SphereGeometry(.028,10,8);for(let i=0;i<64;i++){const a=i/64*Math.PI*2,b=new T.Mesh(bead,brass);b.position.set(Math.cos(a)*1.05*.74,Math.sin(a)*1.05,.06);g.add(b)}
 for(const [x,y] of[[-.8,.55],[.8,.55],[-.82,-.35],[.82,-.35]]){const r=new T.Mesh(new T.TorusKnotGeometry(.07,.035,48,8,2,3),brass);r.position.set(x,y,.06);g.add(r)}
 const mt=tex(512,256,(c)=>{moth(c,256,140,1.9,'#fff')});
 const mm=new T.Mesh(new T.PlaneGeometry(.95,.48),new T.MeshStandardMaterial({color:'#c9c1b3',alphaMap:mt,transparent:true,metalness:1,roughness:.35,side:T.DoubleSide}));mm.position.set(0,1.16,.08);g.add(mm);
 const prof=[[0,0],[.13,.02],[.16,.12],[.1,.3],[.085,.7],[.11,.95],[.15,1.05],[.12,1.18],[.06,1.25],[0,1.27]].map(([x,y])=>new T.Vector2(x,y));
 const h=new T.Mesh(new T.LatheGeometry(prof,32),brass);h.rotation.z=Math.PI;h.position.y=-1.08;g.add(h);
 const gem=new T.Mesh(new T.SphereGeometry(.09,24,16),M('#c9b7d8',.15,.2,{emissive:'#2a1a33'}));gem.scale.z=.6;gem.position.set(0,-1.22,.08);g.add(gem);
 // A dancer, a prince and a tree, drawn as shadow figures on the glass.
 const fig=tex(256,256,(c)=>{c.fillStyle='#000';c.strokeStyle='#000';c.lineCap='round';c.lineWidth=12;
   c.beginPath();c.arc(128,64,18,0,7);c.fill();
   c.beginPath();c.moveTo(108,90);c.lineTo(148,90);c.lineTo(156,172);c.lineTo(128,204);c.lineTo(100,172);c.closePath();c.fill();
   c.beginPath();c.moveTo(110,100);c.lineTo(62,80);c.lineTo(48,56);c.stroke();
   c.beginPath();c.moveTo(146,100);c.lineTo(196,128);c.lineTo(212,150);c.stroke();
   c.beginPath();c.moveTo(118,200);c.lineTo(98,250);c.stroke();c.beginPath();c.moveTo(138,200);c.lineTo(162,250);c.stroke()});
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uFig:{value:fig},uShow:{value:0},uTilt:{value:0},uTime:{value:0}},
   vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
   fragmentShader:`uniform sampler2D uFig; uniform float uShow,uTilt,uTime; varying vec2 vUv;
     void main(){
       vec2 p=(vUv-.5)*2.;
       // The figures slide against the frame as the glass tilts.
       float a=texture2D(uFig,vec2(.5+p.x*.5-uTilt*.25,.5+p.y*.5)).a;
       float band=p.x*.8+p.y*.45-uTilt*2.1;
       float sweep=exp(-band*band*2.2);
       float woken=smoothstep(.06,.34,abs(uTilt));
       float light=uShow*woken*(.55+.45*sweep)*smoothstep(1.02,.8,length(p));
       float glint=pow(max(0.,sin(band*9.+uTime*.8)),22.)*sweep*.5;
       vec3 lamp=mix(vec3(.93,.55,.2),vec3(1.,.84,.55),sweep)+glint;
       vec3 c=mix(lamp,vec3(.13,.02,.03),a);
       gl_FragColor=vec4(c,light*mix(.72,.94,a));
     }`});
 const shimmer=new T.Mesh(new T.CircleGeometry(.96,64),mat);shimmer.scale.set(.74,1,1);shimmer.position.z=.03;shimmer.renderOrder=3;g.add(shimmer);
 g.scale.setScalar(.92);g.position.y=.35;
 g.userData.use=(t,dt)=>{const k=part(t,.1,1);time+=dt;g.rotation.z=Math.sin(time*.9)*.5*k;mat.uniforms.uShow.value=k;mat.uniforms.uTilt.value=g.rotation.z;mat.uniforms.uTime.value=time};
 g.userData.use(0,0);
 return g};
// ---------- diary: the moth cover opens over cream pages with a ribbon ----------
B.book=()=>{const g=new T.Group(),W=1.4,H=2,D=.42;
 const cover=tex(512,732,(c,w,h)=>{leather(c,w,h,'#5c1622');c.strokeStyle=TRIM;c.lineWidth=4;c.strokeRect(26,26,w-52,h-52);c.lineWidth=1.5;c.strokeRect(38,38,w-76,h-76);
  c.fillStyle=TRIM;c.font=serif(120);c.textAlign='center';c.fillText('SIRAT',w/2,200);moth(c,w/2,390,1.9,TRIM);
  c.beginPath();c.moveTo(80,620);c.lineTo(w-80,600);c.stroke();c.font=serif(40);c.fillText('INKSPIRE',w/2,672)});
 const spine=tex(128,732,(c,w,h)=>{leather(c,w,h,'#521320');c.fillStyle=TRIM;for(const y of[70,90,640,660])c.fillRect(14,y,w-28,5);c.save();c.translate(w/2,h/2);c.rotate(Math.PI/2);c.font=serif(44);c.textAlign='center';c.fillText('SIRAT',0,14);c.restore()});
 const pages=tex(256,64,(c,w,h)=>{c.fillStyle='#efe2c4';c.fillRect(0,0,w,h);c.strokeStyle='#c9b48c';for(let y=2;y<h;y+=3){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}});
 const pm=new T.MeshStandardMaterial({map:pages,roughness:.9}),plain=M('#5a1622',.6);
 const block=new T.Mesh(new T.BoxGeometry(W-.1,H-.1,D-.1),pm);g.add(block);
 const back=new T.Mesh(new T.BoxGeometry(W,H,.04),plain);back.position.z=-D/2+.02;g.add(back);
 // The front cover hinges on the spine.
 const hinge=new T.Group();hinge.position.set(-W/2,0,D/2-.02);g.add(hinge);
 const front=new T.Mesh(new T.BoxGeometry(W,H,.05),[pm,new T.MeshStandardMaterial({map:spine,roughness:.55}),pm,pm,new T.MeshStandardMaterial({map:cover,roughness:.5,metalness:.1}),plain]);front.position.x=W/2;hinge.add(front);
 const rb=new T.Mesh(new T.PlaneGeometry(.08,.5),M('#7d1b2d',.5,0,{side:T.DoubleSide}));rb.position.set(-.2,-1.2,0);rb.rotation.z=.15;g.add(rb);
 g.rotation.y=-.35;
 g.userData.use=(t)=>{hinge.rotation.y=-part(t,0,.7)*2.9};
 g.userData.use(0,0);
 return g};
// ---------- candle: the lid comes off, the wick catches and the glass glows ----------
B.candle=()=>{const g=new T.Group(),time=0;let clock=0;
 const glass=new T.Mesh(new T.CylinderGeometry(.72,.7,1.6,64,1,true),M('#8e1422',.12,.1,{transparent:true,opacity:.62,side:T.DoubleSide}));g.add(glass);
 const base=new T.Mesh(new T.CylinderGeometry(.7,.7,.12,64),M('#6d0f1a',.2,.1));base.position.y=-.74;g.add(base);
 const rimR=new T.Mesh(new T.TorusGeometry(.72,.025,12,64),M('#a3182a',.1,.2));rimR.rotation.x=Math.PI/2;rimR.position.y=.8;g.add(rimR);
 const wax=new T.Mesh(new T.CylinderGeometry(.66,.66,1.3,64),cream);wax.position.y=-.1;g.add(wax);
 const wick=new T.Mesh(new T.CylinderGeometry(.015,.015,.16,8),M('#3a2a1f',.9));wick.position.y=.62;g.add(wick);
 const flame=new T.Mesh(new T.ConeGeometry(.1,.34,20),new T.MeshBasicMaterial({color:'#ffb440',transparent:true,opacity:.92}));flame.position.y=.8;flame.visible=false;g.add(flame);
 const core=new T.Mesh(new T.ConeGeometry(.045,.2,16),new T.MeshBasicMaterial({color:'#fff4d6'}));core.position.y=.72;core.visible=false;g.add(core);
 const lamp=new T.PointLight(0xffb35c,0,3);lamp.position.y=1;g.add(lamp);
 const lab=tex(512,384,(c,w,h)=>{c.fillStyle='#e8dcc0';c.fillRect(0,0,w,h);c.strokeStyle='#8a7350';c.lineWidth=3;c.strokeRect(18,18,w-36,h-36);
  c.fillStyle='#6d5a3f';c.font=serif(76);c.textAlign='center';c.fillText('INKSPIRE',w/2,140);c.fillRect(70,190,120,2);c.fillRect(w-190,190,120,2);moth(c,w/2,192,.55,'#6d5a3f');c.font='500 52px Georgia,serif';c.fillText('AMBER',w/2,300)});
 const label=new T.Mesh(new T.CylinderGeometry(.735,.735,.75,48,1,true,-.55,1.1),new T.MeshStandardMaterial({map:lab,roughness:.85}));label.position.y=-.05;g.add(label);
 // The lid sits on the glass until it is lifted away.
 const lid=new T.Mesh(new T.CylinderGeometry(.76,.76,.1,64),trim);lid.position.set(0,.86,0);g.add(lid);
 g.position.set(.3,-.05,0);g.scale.setScalar(1.05);
 g.userData.use=(t,dt)=>{
   clock+=dt;
   const up=part(t,0,.25),over=part(t,.2,.6),glow=part(t,.7,1);
   lid.position.set(-1.35*over,.86+up*.5-over*1,0);lid.rotation.z=over*1.25;
   const flicker=.88+.07*Math.sin(clock*8.3)+.05*Math.sin(clock*13.9+1);
   flame.visible=core.visible=glow>.01;
   flame.scale.set(.6+.4*glow,flicker*glow+.001,1);core.scale.set(.6+.4*glow,flicker*glow+.001,1);
   lamp.intensity=2.2*glow*flicker;
   setGlow(glow*flicker);
 };
 g.userData.use(0,0);
 return g};
// ---------- pen: uncapped, tilted to the writing position ----------
B.pen=()=>{const g=new T.Group();
 const s1=new T.Shape();[[ -.36,1.5],[.36,1.5],[.62,.62],[.4,-1.5],[-.4,-1.5],[-.62,.62]].forEach(([x,y],i)=>i?s1.lineTo(x,y):s1.moveTo(x,y));s1.closePath();
 const leatherT=tex(256,512,(c,w,h)=>leather(c,w,h,'#5a1622'));
 const lm=new T.MeshStandardMaterial({map:leatherT,roughness:.6});
 const tray=new T.Mesh(new T.ExtrudeGeometry(s1,{depth:.28,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:3}),lm);g.add(tray);
 const inner=new T.Mesh(new T.ShapeGeometry(s1),M('#f1e6cf',1));inner.scale.set(.86,.9,1);inner.position.z=.325;g.add(inner);
 const pen=new T.Group();const barrel=new T.Mesh(new T.CylinderGeometry(.08,.07,1.5,32),M('#6b0f1f',.18,.2));pen.add(barrel);
 const cap=new T.Group();const capBody=new T.Mesh(new T.CylinderGeometry(.085,.085,.62,32),M('#6b0f1f',.18,.2));capBody.position.y=.31;cap.add(capBody);
 const capTop=new T.Mesh(new T.SphereGeometry(.085,24,12,0,Math.PI*2,0,Math.PI/2),M('#6b0f1f',.18,.2));capTop.position.y=.62;cap.add(capTop);
 cap.position.y=.75;pen.add(cap);
 for(const y of[.2,-.62]){const r=new T.Mesh(new T.CylinderGeometry(.085,.085,y>0?.12:.05,32),trim);r.position.y=y;pen.add(r)}
 const clip=new T.Mesh(new T.BoxGeometry(.03,.5,.03),trim);clip.position.set(0,.5,.09);pen.add(clip);
 const nib=new T.Mesh(new T.ConeGeometry(.06,.3,24),trim);nib.rotation.z=Math.PI;nib.position.y=-.9;pen.add(nib);
 pen.position.set(0,.05,.42);g.add(pen);
 const lidT=tex(512,1024,(c,w,h)=>{leather(c,w,h,'#5a1622');c.fillStyle=TRIM;c.strokeStyle=TRIM;moth(c,w/2,300,1,TRIM);c.font=serif(64);c.textAlign='center';c.fillText('INKSPIRE',w/2,470);c.fillRect(w/2-40,510,80,4)});
 const lid=new T.Mesh(new T.ExtrudeGeometry(s1,{depth:.12,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2}),[new T.MeshStandardMaterial({map:lidT,roughness:.55}),lm]);
 // map the face UVs from shape coords
 {const p=lid.geometry.attributes.position,uv=lid.geometry.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+.65)/1.3,(p.getY(i)+1.55)/3.1);uv.needsUpdate=true}
 lid.position.set(1.5,0,.05);g.add(lid);
 g.position.x=-.75;g.scale.setScalar(.95);
 g.userData.use=(t)=>{
   // The case opens, the cap comes off the top, and the pen tilts into the writing position.
   const open=part(t,0,.3),off=part(t,.25,.5),tilt=part(t,.45,.8);
   tray.scale.setScalar(Math.max(.001,1-open));inner.scale.set(.86*Math.max(.001,1-open),.9*Math.max(.001,1-open),1);
   lid.scale.setScalar(Math.max(.001,1-open));
   tray.position.x=-open*.6;lid.position.x=1.5+open*.6;
   cap.position.y=.75+off*.9;cap.rotation.z=off*.5;
   pen.rotation.z=-tilt*.9;
 };
 g.userData.use(0,0);
 return g};
const built={};
let obj=null,yaw=-.4,pitch=.08,vy=.004,drag=false,lx=0,ly=0,idle=0,moved=0,px=0,py=0;
/** The lamp glow of a lit candle shows around the card. */
const setGlow=v=>{if(stage)stage.style.boxShadow=v>.001?`inset 0 0 ${Math.round(60+120*v)}px rgba(255,150,60,${(.5*v).toFixed(3)})`:''};
const txt=()=>{const it=ITEMS[cur];document.getElementById('mname').textContent=it.n[k];document.getElementById('mdesc').textContent=it.d[k];document.getElementById('mprice').textContent=it.p;document.getElementById('mtip').textContent=it.tip[k];
 document.getElementById('mpick').innerHTML=ITEMS.map((m,i)=>`<button data-i="${i}" aria-pressed="${i===cur}">${m.n[k]}</button>`).join('');
 document.querySelectorAll('#mpick button').forEach(b=>b.onclick=()=>show(+b.dataset.i));
 const on=mode==='use';
 const ms=document.getElementById('mStudio'),mu=document.getElementById('mUse');
 ms.textContent=LABEL.studio[k];mu.textContent=LABEL.use[k];
 ms.setAttribute('aria-pressed',String(!on));mu.setAttribute('aria-pressed',String(on));};
const setMode=m=>{mode=m;S[cur].goal=m==='use'?1:0;yawGoal=m==='use'?ITEMS[cur].uy:ITEMS[cur].y;easeFrames=100;idle=0;txt()};
document.getElementById('mStudio').onclick=()=>setMode('studio');
document.getElementById('mUse').onclick=()=>setMode('use');
const show=i=>{cur=i;if(obj)pivot.remove(obj);const id=ITEMS[i].id;obj=built[id]||(built[id]=B[id]());pivot.add(obj);
 setGlow(0);S[i].goal=mode==='use'?1:0;yawGoal=mode==='use'?ITEMS[i].uy:ITEMS[i].y;yaw=ITEMS[i].y;easeFrames=0;
 obj.userData.use(S[i].t,0);txt()};
new MutationObserver(()=>{k=document.documentElement.lang==='ms'?1:0;txt()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
cv.addEventListener('pointerdown',e=>{drag=true;moved=0;lx=px=e.clientX;ly=py=e.clientY;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;moved+=Math.abs(e.clientX-lx)+Math.abs(e.clientY-ly);vy=(e.clientX-lx)*.01;yaw+=vy;pitch=Math.max(-.6,Math.min(.6,pitch+(e.clientY-ly)*.006));lx=e.clientX;ly=e.clientY;idle=0});
const up=e=>{if(drag&&e&&moved<6&&mode==='use'){S[cur].goal=S[cur].goal>.5?0:1}drag=false};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=false});
document.getElementById('kspinL').onclick=()=>{vy=-.12;idle=0};document.getElementById('kspinR').onclick=()=>{vy=.12;idle=0};
cv.tabIndex=0;cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){vy=-.1;e.preventDefault()}if(e.key==='ArrowRight'){vy=.1;e.preventDefault()}});
const reduceM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let vis=false;new IntersectionObserver(es=>{vis=es[0].isIntersecting},{rootMargin:'100px'}).observe(cv);
const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;rnd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
new ResizeObserver(size).observe(cv);
let last=0;
const loop=ms=>{requestAnimationFrame(loop);
 const dt=Math.min(.05,(ms-last)/1000);last=ms;if(!vis)return;
 // The in-use timeline runs over about 1.4 seconds, one way or the other.
 const st=S[cur];st.t+=Math.sign(st.goal-st.t)*Math.min(Math.abs(st.goal-st.t),dt/1.4);
 if(obj)obj.userData.use(st.t,dt);
 if(!drag){vy*=.94;idle++;if(mode==='studio'&&idle>90&&!reduceM)vy+=(.006-vy)*.02;yaw+=vy}
 if(easeFrames>0&&!drag){yaw+=(yawGoal-yaw)*.05;easeFrames--}
 pivot.rotation.set(pitch,yaw,0);
 rnd.render(sc,cam)};
const go=()=>{show(0);size();requestAnimationFrame(loop)};
(document.fonts?document.fonts.load('700 40px "Playfair Display"').catch(()=>{}):Promise.resolve()).then(go);
}
}
