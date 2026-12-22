// node build.js : writes wide/ (16:9) and tall/ (9:16) from film.html
const fs=require('fs');const D=__dirname;
const B='#EDE3D2',C='#8B1E2F',G='#4A0E17',L='#1F0D1D',M='#5C1624';
const st=(c,w)=>`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const fib=Array.from({length:36},(_,i)=>{const a=i/36*6.28318,r=i%2?190:172;return`<path d="M${500+108*Math.cos(a)} ${500+108*Math.sin(a)}L${500+r*Math.cos(a)} ${500+r*Math.sin(a)}"/>`}).join('');
const snake='M96 262C40 214 62 100 160 78S342 116 334 214 250 336 178 326 92 268 128 226';
const art={
v1:`<g class="ring"><circle cx="200" cy="200" r="110" ${st(B,7)}/></g><g id="lips"><ellipse cx="232" cy="200" rx="26" ry="30" fill="${M}"/><ellipse cx="232" cy="200" rx="26" ry="30" ${st(B,9)}/></g><path class="wv" d="M276 180c10 12 10 28 0 40" ${st(B,6)}/><path class="wv" d="M294 164c18 22 18 50 0 72" ${st(B,6)}/><path class="wv" d="M312 148c26 32 26 72 0 104" ${st(B,6)}/><path id="sn1" d="${snake}" ${st(L,32)} stroke-dasharray="1000"/><path id="sn2" d="${snake}" ${st(B,5)} stroke-dasharray="2 20"/><g id="snh"><path d="M118 238c-6-26 14-46 36-44 20 2 28 22 18 38-12 18-40 26-54 6z" fill="${L}"/><circle cx="150" cy="212" r="6" fill="${B}"/><path id="tong" d="M172 214l24-8m-10 3l12 8" ${st(B,4)}/></g>`,
v2:`<g id="moon"><circle cx="200" cy="170" r="110" fill="${B}"/></g><circle id="bite" cx="238" cy="146" r="96" fill="${L}"/><g id="broom"><path d="M296 60L176 262" ${st(B,9)}/><path d="M160 246l38 24-44 82-86-52z" fill="${C}"/><path d="M168 262l-70 48m84-38l-54 62m-8-88l-44 28" ${st(L,4)}/></g>${[[214,338,16],[262,322,13],[304,342,11],[338,326,9]].map(c=>`<g class="coin"><circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${B}"/><rect x="${c[0]-c[2]*.28}" y="${c[1]-c[2]*.28}" width="${c[2]*.56}" height="${c[2]*.56}" fill="${L}"/></g>`).join('')}`,
v3:`<g id="clkA"><g id="clk"><circle cx="200" cy="200" r="110" fill="#fff" fill-opacity=".35"/><circle cx="200" cy="200" r="110" ${st(G,9)}/>${Array.from({length:12},(_,i)=>{const t=i/12*6.28318,a=i%3?96:84;return`<path d="M${200+a*Math.sin(t)} ${200-a*Math.cos(t)}L${200+98*Math.sin(t)} ${200-98*Math.cos(t)}" ${st(G,i%3?4:7)}/>`}).join('')}<path id="rib" d="M200 316V84" ${st(C,22)} stroke-dasharray="300"/><path id="hm" d="M200 200V122" ${st(G,9)}/><path id="hh" d="M200 200l46 28" ${st(G,11)}/><circle cx="200" cy="200" r="9" fill="${G}"/></g><g id="bow"><path d="M200 90c-54-66-104-22-64 2 20 8 48 4 64-2 54-66 104-22 64 2-20 8-48 4-64-2z" fill="${C}"/><path d="M200 90l-40 44m40-44l40 44" ${st(C,14)}/><circle cx="200" cy="90" r="13" fill="${G}"/></g></g>`,
v4:`<g id="v4art"><g id="rys">${Array.from({length:32},(_,i)=>{const a=i/32*6.28318,r=i%2?178:158;return`<path class="ry" stroke-dasharray="60" d="M${200+126*Math.cos(a)} ${200+126*Math.sin(a)}L${200+r*Math.cos(a)} ${200+r*Math.sin(a)}" ${st(B,5)}/>`}).join('')}</g><g id="sun"><circle cx="200" cy="200" r="112" fill="${B}"/></g><circle id="mn" cx="200" cy="200" r="108" fill="${L}"/></g>`};
const copy={v1:['Jangan bersiul|dalam rumah.','Don’t whistle indoors.',C,B],v2:['Jangan sapu|waktu malam.','Don’t sweep at night.',L,B],v3:['Jangan hadiahkan|jam.','Never gift a clock.',B,G],v4:['Mengandung?|Jangan keluar|waktu gerhana.','Expecting? Stay in during an eclipse.',G,B]};
const split=s=>s.split('|').map(l=>`<span class="ln"><span>${l}</span></span>`).join('');
function make(o){const v=o==='v',W=v?1080:1920,H=v?1920:1080,cy=v?640:540,cx=v?[540,540,540,540]:[1370,1370,1370,1370],S=v?860:1000;
 const ps_=v?'linear-gradient(0deg,rgba(31,13,29,.96) 30%,rgba(31,13,29,.8) 45%,rgba(31,13,29,0) 62%)':'linear-gradient(90deg,rgba(31,13,29,.95) 0,rgba(31,13,29,.82) 34%,rgba(31,13,29,0) 64%)';
 const pw=v?404:432,ps=pw*2110/975; // phone screen size
 const vig=['v1','v2','v3','v4'].map((id,i)=>{const[bm,en,g,f]=copy[id],n=bm.split('|').length,t=5+i*1.875;
  // each vignette stays under the next one while the next ground opens over it
  return`<div id="${id}" class="scene clip" data-start="${t.toFixed(3)}" data-duration="1.875" data-track-index="${i%2}" style="z-index:${3+i};background:${L}"><img class="pho" src="assets/${id}_${o}.jpg"><div class="veil" style="background:${ps_}"></div><div class="gnd veil" style="background:${g}"><svg class="abs" style="left:${cx[i]-S/2}px;top:${cy-S/2}px" width="${S}" height="${S}" viewBox="0 0 400 400">${art[id]}</svg></div><div class="abs txt" style="color:${f};${v?`top:${n===3?985:1035}px`:`top:${540-(n*131+84)/2}px`}"><div class="bm" ${id==='v3'||id==='v4'?`style="font-size:${v?92:118}px"`:''}>${split(bm)}</div><div class="en">${en}</div></div></div>`}).join('\n');
 const m={O:o,W,H,V:v,fib,vig,cx:JSON.stringify(cx),cy,
  eye:v?'left:40px;top:300px;width:1000px;height:1000px;':'left:560px;top:70px;width:960px;height:960px;',
  w1:v?'left:110px;top:270px;font-size:236px;font-style:italic':'left:110px;top:40px;font-size:290px;font-style:italic',
  w2:v?'left:720px;top:470px;font-size:96px':'left:130px;top:820px;font-size:120px',
  w3:v?'left:112px;top:1000px;font-size:226px;font-weight:700;color:#4A0E17':'right:90px;top:690px;font-size:300px;font-weight:700;color:#4A0E17',
  w4:v?'left:120px;top:1255px;color:#4A0E17;margin:0;font-size:46px':'left:130px;top:460px;color:#4A0E17;margin:0;font-size:50px',
  pscrim:v?'linear-gradient(180deg,rgba(31,13,29,.9) 0,rgba(31,13,29,.72) 34%,rgba(31,13,29,.25) 60%)':'linear-gradient(90deg,rgba(31,13,29,.93) 0,rgba(31,13,29,.75) 40%,rgba(31,13,29,.2) 70%)',
  t2:v?'top:1050px':'top:385px',
  scrim:v?'linear-gradient(0deg,rgba(31,13,29,.95) 0,rgba(31,13,29,.9) 36%,rgba(31,13,29,0) 52%)':'linear-gradient(0deg,rgba(31,13,29,.94) 0,rgba(31,13,29,.78) 22%,rgba(31,13,29,0) 46%)',
  t4:v?'top:1040px;':'top:800px;',
  b6:v?split('Siapa yang|mula melarang?'):'Siapa yang mula melarang?',b7:v?split('Kongsi kisah|keluarga anda.'):split('Kongsi kisah|keluarga|anda.'),
  ph:v?`left:${540-(pw+28)/2}px;top:${100}px;width:${pw+28}px;height:${ps+28}px`:`left:1130px;top:${540-(ps+28)/2}px;width:${pw+28}px;height:${ps+28}px`,
  r5:v?'left:90px;top:120px;width:900px;height:900px':'left:861px;top:40px;width:1000px;height:1000px',
  t5:v?'top:1050px':'top:330px',pw,ps:ps.toFixed(2),hd:(160*pw/975).toFixed(2),bd:((2110-160-116)*pw/975).toFixed(2),
  t7:v?'top:330px':'top:330px',kc:v?'left:120px;top:640px;width:768px;':'left:960px;top:150px;width:850px;',
  tp7:v?'left:700px;top:1222px':'left:1640px;top:802px',fl7:v?'left:-900px;top:-378px;width:3200px;height:3200px':'left:-360px;top:-1198px;width:4000px;height:4000px',
  t8:v?'top:1050px':'top:395px;left:1010px',s8:v?'font-size:176px':'font-size:196px',s8e:v?'font-size:60px':'font-size:66px;margin-top:10px',
  b4:v?split('25 kisah|pantang larang.'):'25 kisah pantang larang.',e9:v?'Baca 25 kisahnya, jawab sendiri.<br>Read all 25 and answer it yourself.':'Baca 25 kisahnya, jawab sendiri. <span style="opacity:.8">Read all 25 and answer it yourself.</span>',
  ly:v?600:355,r9:v?'left:240px;top:300px;width:600px;height:600px':'left:705px;top:100px;width:510px;height:510px',
  logo:v?'left:265px;top:345px;width:550px':'left:725px;top:95px;width:470px',y9:v?880:555,f9:v?88:112,fu:v?44:40};
 let h=fs.readFileSync(D+'/film.html','utf8').replace(/@(\w+)@/g,(_,k)=>{if(!(k in m))throw k;return m[k]});
 const out=D+'/'+(v?'tall':'wide');fs.mkdirSync(out,{recursive:true});fs.rmSync(out+'/assets',{recursive:true,force:true});fs.cpSync(D+'/shared/assets',out+'/assets',{recursive:true});
 for(const f of['a','b','c','d'])fs.rmSync(`${out}/assets/${f}_${v?'h':'v'}.mp4`,{force:true});
 fs.writeFileSync(out+'/index.html',h);if(!fs.existsSync(out+'/hyperframes.json'))fs.writeFileSync(out+'/hyperframes.json','{}')}
make('h');make('v');
