const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
 await p.goto('file:///home/user/promo/showcase/index.html#film');await p.waitForFunction('window.__ready',{timeout:40000});fs.mkdirSync('/tmp/look/s',{recursive:true});
 for(const[w,h,o]of[[640,360,'h'],[270,480,'v']])for(const[n,ts]of Object.entries({a:[0,.3,.7,1.5,2.4],b:[0,.6,1.1,1.7,2.4],c:[0,.9,1.7,2.6,3.7],d:[0,.3,.6,1.2,2.4]}))for(const t of ts){const t0=Date.now();const d=await p.evaluate(([n,t,w,h])=>__shot(n,t,w,h),[n,t,w,h]);fs.writeFileSync(`/tmp/look/s/${o}_${n}_${t.toFixed(1)}.jpg`,Buffer.from(d.split(',')[1],'base64'));if(t==ts[1])console.log(o,n,Date.now()-t0,'ms')}
 await b.close()})()
