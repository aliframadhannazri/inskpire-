// node capture.js <h|v> <shots> : steps the showcase frame by frame into clips/<shot>_<h|v>.mp4
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');(async()=>{const[,,o,ss]=process.argv,[w,h]=o==='v'?[1080,1920]:[1920,1080],FPS=30;
 fs.mkdirSync(__dirname+'/clips',{recursive:true});const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:640,height:640}});
 await p.goto('file://'+__dirname+'/index.html#film');await p.waitForFunction('window.__ready');
 for(const n of ss){const N=Math.round(await p.evaluate(n=>__len[n],n)*FPS)+2;const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',''+FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','14','-preset','fast','-threads','1',`${__dirname}/clips/${n}_${o}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let i=0;i<N;i++){const d=await p.evaluate(([n,t,w,h])=>__shot(n,t,w,h),[n,i/FPS,w,h]);if(!f.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>f.stdin.once('drain',r))}
  f.stdin.end();await new Promise(r=>f.on('close',r));console.log(n,o,N)}
 await b.close()})()
