// Film captures of the showcase. shot(name,t) -> stage state. v = vertical frame.
import {E,field} from './stage.js';const{lerp,io,out,expo,seg}=E;
export const LEN={a:2.5,b:2.5,c:3.75,d:2.5};
export function shot(n,t,v){
  const far=v?1.62:1; // vertical needs distance
  if(n==='a'){ // masthead close-up -> hero tilt
    const k=out(seg(t,0,1.25)),d=t*.09;
    return{rot:[lerp(.1,-.1,k),lerp(.75,-.42,k)+d,lerp(-.22,.06,k)],pos:[v?0:lerp(.2,1.2,k),v?lerp(-1.1,1.2,k):lerp(-.95,0,k),lerp(3.6,.55,k)],cam:[0,0,6.9*far],look:[0,0,0],
      ring:{rot:[1.25+t*.25,.3+t*.35,0],scale:lerp(.2,.98,out(seg(t,.35,1.4)))}}}
  if(n==='b'){ // cover opens, pages turn
    const o=io(seg(t,.0,.75)),f=[io(seg(t,.35,1.05)),io(seg(t,.85,1.55)),io(seg(t,1.4,2.15))],z=out(seg(t,0,2.5));
    return{open:o,flips:f,rot:[lerp(-.18,-.52,z),lerp(-.3,.1,z),lerp(.04,-.03,z)],pos:[0,v?1.0:.12,0],cam:[0,lerp(.2,.5,z),lerp(6.2,5.6,z)*(v?2.3:1.02)],look:[0,0,0]}}
  if(n==='c'){ // dive through the card field, SIRAT waits at the end
    const k=seg(t,0,3.75),z=lerp(4.5,-15.2,io(k)*.72+k*.28);
    return{cards:i=>{const p=field(i,v?.5:1,v?1.35:.92);return{pos:[p[0],p[1]+Math.sin(t*1.1+i)*.06,p[2]],rot:[Math.sin(i*3.1)*.12,-Math.sign(p[0])*.34+Math.sin(t*.8+i)*.09,Math.sin(i*1.7)*.07]}},
      pos:[0,0,-22.6],rot:[0,(1-out(seg(t,2.2,3.75)))*-.9,0],scale:1.02,ring:{pos:[0,0,-22.8],rot:[.0,.0,0],scale:1.05},cam:[Math.sin(k*3.1)*.35,Math.sin(k*4)*.14,z],look:[0,0,z-8],roll:Math.sin(k*3.1)*.05}}
  const k=out(seg(t,0,1.1)); // d: closing hero
  return{rot:[lerp(.5,-.06,k),lerp(1.9,.38,k)-t*.1,lerp(-.3,-.05,k)],pos:[v?0:-1.35,v?1.2:0,lerp(-6,.55,k)],cam:[0,0,6.9*far],look:[0,0,0],ring:{rot:[1.35-t*.2,-.3+t*.3,0],scale:1}}
}
