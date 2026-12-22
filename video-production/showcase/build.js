const e=require('esbuild'),fs=require('fs');
e.build({entryPoints:[__dirname+'/src/page.js'],bundle:true,minify:true,format:'iife',outdir:'/tmp/sc',loader:{'.jpg':'dataurl','.woff2':'dataurl'},logLevel:'error'}).then(()=>{
 const h=fs.readFileSync(__dirname+'/src/shell.html','utf8');
 fs.writeFileSync(__dirname+'/index.html',h.replace('/*CSS*/',()=>fs.readFileSync('/tmp/sc/page.css','utf8')).replace('/*JS*/',()=>fs.readFileSync('/tmp/sc/page.js','utf8').replace(/<\/script/g,'<\\/script')));console.log(fs.statSync(__dirname+'/index.html').size)});
