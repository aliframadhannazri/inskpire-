import {makeStage,E,field} from './stage.js';import {shot,LEN} from './shots.js';import './page.css';
const{lerp,io,seg,cl}=E,film=/film/.test(location.hash),$=q=>document.querySelector(q);
if(film)document.body.classList.add('film');
const EN={h1:'Myth<br>or logic?',s1:'SIRAT 01 follows Malaysian taboos back to where they began.',h2:'Twenty-five stories',s2:'Told by Malay, Chinese and Indian families.',h3:'Who started these rules?',s3:'Whistling, clocks, eclipses. Each rule began somewhere.',h4:'Answer it yourself',cta:'Read SIRAT 01'};
const BM={};document.querySelectorAll('[data-t]').forEach(e=>BM[e.dataset.t]=e.innerHTML);
document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{const en=b.lang==='en';document.documentElement.lang=en?'en':'ms';document.querySelectorAll('[data-t]').forEach(e=>e.innerHTML=(en?EN:BM)[e.dataset.t]);document.querySelectorAll('.lang button').forEach(o=>o.setAttribute('aria-pressed',o===b))});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const secs=[...document.querySelectorAll('section')];let inView=()=>secs.forEach(s=>{const r=s.getBoundingClientRect(),h=innerHeight;s.firstElementChild.classList.toggle('on',r.top<h*.35&&r.bottom>h*.9)});inView();
makeStage($('#stage')).then(S=>{
  if(film){window.__shot=(n,t,w,h)=>{const c=$('#stage');if(c.width!==w||c.height!==h){S.size(w,h);c.style.width=w+'px';c.style.height=h+'px'}S.draw(shot(n,t,h>w));return c.toDataURL('image/jpeg',.95)};window.__len=LEN;window.__ready=1;return}
  let px=0,py=0,tx=0,ty=0,p=0,last=0;
  const fit=()=>S.size(innerWidth,innerHeight,Math.min(devicePixelRatio,2));fit();addEventListener('resize',fit);
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}});
  const state=(p,time)=>{ // p 0..1 over the whole scroll
    const v=innerWidth<innerHeight,far=v?1.75:1;
    const a=io(seg(p,.06,.26)),back=io(seg(p,.46,.56)),dive=seg(p,.5,.9),end=io(seg(p,.86,1));
    const o=io(seg(p,.14,.26))*(1-back),f=[seg(p,.24,.32),seg(p,.31,.39),seg(p,.38,.46)].map(x=>io(x)*(1-back));
    const side=v?0:lerp(1.25,-.78,a),z=lerp(6.9*far+(v?3.4:1)*a*(1-back),-15.6+(v?3.6:0),io(dive)*.6+dive*.4);
    const far2=p>.55;
    return{open:far2?0:o,flips:far2?[0,0,0]:f,
      pos:far2?[v?0:1.25*end,v?.75:0,-22.6]:[lerp(side,0,back),v?.75:0,-3*back],
      rot:far2?[py*.35,-.35*(1-end)-.3*end+px*.6,0]:[-.1-.35*a*(1-back)+py*.4,lerp(-.42,.12,a)+px*.7,.05*(1-a)],
      ring:{pos:far2?[v?0:1.25*end,v?.75:0,-22.7]:undefined,rot:[1.25+time*.06+p*2,.3+time*.08,0],scale:p>.12&&!far2?0.001:1},
      cards:i=>{if(p<.48)return null;const c=field(i,v?.5:1,v?1.3:.92);return{pos:[c[0],c[1]+Math.sin(time*.8+i)*.05,c[2]],rot:[0,-Math.sign(c[0])*.34+px*.3,Math.sin(i*1.7)*.07]}},
      cam:[px*.25,-py*.15,z],look:[0,0,z-8]}};
  const loop=ms=>{const time=calm?0:ms/1000,dt=Math.min(.05,(ms-last)/1000);last=ms;const m=document.documentElement.scrollHeight-innerHeight,goal=cl(scrollY/m);
    p=calm?goal:p+(goal-p)*(1-Math.exp(-9*dt));px+=(tx-px)*(1-Math.exp(-6*dt));py+=(ty-py)*(1-Math.exp(-6*dt));inView();if(!window.__hold)S.draw(state(p,time));requestAnimationFrame(loop)};
  window.__peek=(q,x=0,y=0)=>{px=x;py=y;S.draw(state(q,2))};
  requestAnimationFrame(loop);window.__ready=1;
}).catch(e=>{console.error(e);secs.forEach(s=>s.firstElementChild.classList.add('on'))});
