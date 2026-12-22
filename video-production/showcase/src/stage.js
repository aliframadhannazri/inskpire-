// The 3D stage: SIRAT 01 magazine, ring and floating pantang cards. State in, frame out: no hidden clock.
import * as T from 'three';
import {CARDS,P,svg} from './motifs.js';
import cover from './img/cover.jpg';import p2 from './img/p2.jpg';import p8 from './img/p8.jpg';import p9 from './img/p9.jpg';
import p43 from './img/p43.jpg';import p44 from './img/p44.jpg';import p57 from './img/p57.jpg';import p58 from './img/p58.jpg';
const W=2.1,H=2.97,SEG=22;
const load=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});
const tex=(img,an)=>{const t=new T.Texture(img);t.colorSpace=T.SRGBColorSpace;t.anisotropy=an;t.needsUpdate=true;return t};
export async function makeStage(canvas,{shadows=true}={}){
  const R=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=shadows;R.shadowMap.type=T.PCFSoftShadowMap;
  const an=Math.min(8,R.capabilities.getMaxAnisotropy());
  const sc=new T.Scene();sc.fog=new T.Fog(P.plum,9,26);
  const cam=new T.PerspectiveCamera(32,1,.05,80);
  sc.add(new T.HemisphereLight('#fff4e6','#7a4038',1.75));
  const key=new T.DirectionalLight('#fff1dc',2.1);key.position.set(-3.5,5,6);key.castShadow=shadows;key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:20});key.shadow.bias=-.0008;key.shadow.normalBias=.02;key.shadow.radius=5;sc.add(key);
  const rim=new T.PointLight('#c8304a',38,16);rim.position.set(4,1,-2.5);sc.add(rim);
  // ground: burgundy gradient wall behind everything
  const bc=document.createElement('canvas');bc.width=bc.height=512;const bx=bc.getContext('2d');
  const g=bx.createRadialGradient(220,190,10,256,256,370);g.addColorStop(0,'#7a1a2b');g.addColorStop(.42,P.maroon);g.addColorStop(.72,'#38101b');g.addColorStop(1,P.plum);bx.fillStyle=g;bx.fillRect(0,0,512,512);
  sc.background=tex(bc,1);
  const im=Object.fromEntries(await Promise.all(Object.entries({cover,p2,p8,p9,p43,p44,p57,p58}).map(async([k,u])=>[k,tex(await load(u),an)])));
  // magazine
  const mag=new T.Group();sc.add(mag);const book=new T.Group();mag.add(book);
  const mat=(m,c)=>new T.MeshLambertMaterial({map:m||null,color:c||'#fff'});
  const edge=new T.MeshLambertMaterial({color:'#dccfba'});
  const block=new T.Mesh(new T.BoxGeometry(W-.03,H-.04,.09),[edge,edge,edge,edge,mat(im.p58),mat(null,P.maroon)]);block.position.set(W/2-.01,0,-.05);block.castShadow=block.receiveShadow=true;book.add(block);
  const back=new T.Mesh(new T.BoxGeometry(W,H,.012),mat(null,P.burgundy));back.position.set(W/2,0,-.102);back.castShadow=true;book.add(back);
  const spine=new T.Mesh(new T.BoxGeometry(.012,H,.112),mat(null,P.crimson));spine.position.set(-.004,0,-.05);book.add(spine);
  const leaves=[[im.cover,null],[im.p2,im.p8],[im.p9,im.p43],[im.p44,im.p57]].map(([f,b],i)=>{
    const gf=new T.PlaneGeometry(W,H,SEG,1);const gb=gf.clone();const uv=gb.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,1-uv.getX(k));
    const mf=mat(f),mb=mat(b,b?null:P.maroon);mf.side=T.FrontSide;mb.side=T.BackSide;
    const a=new T.Mesh(gf,mf),z=new T.Mesh(gb,mb);a.castShadow=z.castShadow=true;a.receiveShadow=z.receiveShadow=true;a.frustumCulled=z.frustumCulled=false;book.add(a,z);
    return{gf,gb,i}});
  const bend=(L,p)=>{ // p 0 closed .. 1 turned
    const th=p*Math.PI,b=Math.sin(th)*1.15,n=SEG,ds=W/n;let x=0,z=0;const xs=[0],zs=[0];
    for(let k=0;k<n;k++){const u=(k+.5)/n,ph=th+b*(.55-u);x+=Math.cos(ph)*ds;z+=Math.sin(ph)*ds;xs.push(x);zs.push(z)}
    const N=leaves.length,z0=(1-p)*(.002+(N-L.i)*.004)+p*(.002+L.i*.004);
    for(const q of[L.gf,L.gb]){const v=q.attributes.position;for(let r=0;r<2;r++)for(let k=0;k<=n;k++)v.setXYZ(r*(n+1)+k,xs[k],r?-H/2:H/2,zs[k]+z0);v.needsUpdate=true;q.computeVertexNormals()}
  };
  // ring
  const ring=new T.Mesh(new T.TorusGeometry(2.25,.018,12,160),new T.MeshStandardMaterial({color:P.beige,roughness:.4,emissive:P.beige,emissiveIntensity:.45}));sc.add(ring);
  // cards
  await document.fonts.load('700 60px Playfair');await document.fonts.load('600 20px InterV');
  const pal=[[P.beige,P.burgundy,P.crimson],[P.burgundy,P.beige,P.crimson],[P.beige,P.crimson,P.plum]];
  const cards=await Promise.all(CARDS.map(async([id,cat,title],i)=>{
    const[f,g2,a]=pal[i%3],c=document.createElement('canvas');c.width=640;c.height=900;const x=c.getContext('2d');
    x.beginPath();x.roundRect(0,0,640,900,34);x.fillStyle=g2;x.fill();x.lineWidth=2;x.strokeStyle=f;x.globalAlpha=.35;x.beginPath();x.roundRect(26,26,588,848,20);x.stroke();x.globalAlpha=1;
    x.fillStyle=f;x.textAlign='center';x.font='600 21px InterV';x.letterSpacing='5px';x.fillText(cat.toUpperCase(),322,86);x.letterSpacing='0px';
    x.drawImage(await load('data:image/svg+xml,'+encodeURIComponent(svg(id,f,g2,a))),80,130,480,480);
    x.font='700 56px Playfair';title.split('\n').forEach((l,k)=>{let s=56;x.font=`700 ${s}px Playfair`;while(x.measureText(l).width>540){s-=2;x.font=`700 ${s}px Playfair`}x.fillText(l,320,706+k*66)});
    const m=new T.Mesh(new T.PlaneGeometry(1.28,1.8),new T.MeshLambertMaterial({map:tex(c,an),transparent:true,alphaTest:.5,side:T.DoubleSide}));m.castShadow=true;m.userData={id};sc.add(m);return m}));
  const api={R,sc,cam,mag,book,ring,cards,W,H,
    size(w,h,dpr=1){R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()},
    // open: 0..1 cover, flips: progress of each inner leaf
    draw(s){
      const ps=[s.open||0,...(s.flips||[0,0,0])];leaves.forEach((L,i)=>bend(L,ps[i]));
      book.position.x=-W/2*(1-ps[0]);mag.visible=s.mag!==false;mag.position.set(...(s.pos||[0,0,0]));mag.rotation.set(...(s.rot||[0,0,0]));mag.scale.setScalar(s.scale||1);
      ring.visible=!!s.ring;if(s.ring){ring.position.set(...(s.ring.pos||s.pos||[0,0,0]));ring.rotation.set(...s.ring.rot);ring.scale.setScalar(s.ring.scale||1)}
      cards.forEach((m,i)=>{const c=s.cards&&s.cards(i);m.visible=!!c;if(c){m.position.set(...c.pos);m.rotation.set(...(c.rot||[0,0,0]));m.scale.setScalar(c.scale||1)}});
      cam.position.set(...s.cam);cam.up.set(Math.sin(s.roll||0),Math.cos(s.roll||0),0);cam.lookAt(...(s.look||[0,0,0]));if(s.fov&&s.fov!==cam.fov){cam.fov=s.fov;cam.updateProjectionMatrix()}
      R.render(sc,cam)}};
  return api;
}
export const E={cl:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp:(a,b,t)=>a+(b-a)*t,io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out:t=>1-Math.pow(1-t,4),expo:t=>t>=1?1:1-Math.pow(2,-10*t),seg:(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))};
// deterministic card field used by the page and by the film
export const field=(i,sx=1,sy=1)=>{const a=i*2.39996,r=1.75+(i%3)*.42;return[Math.cos(a)*r*1.35*sx,Math.sin(a)*r*.95*sy,-2.2-i*1.75]};
