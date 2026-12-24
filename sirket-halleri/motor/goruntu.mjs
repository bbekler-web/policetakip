// Kullanım: node goruntu.mjs <zaman.json> <cikti.mp4|klasor> [--kare 1.5,3,...] [--kapak dosya.png]
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {spawn} from 'child_process';import {fileURLToPath} from 'url';
const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch{pw=require('/opt/node22/lib/node_modules/playwright')}
const dir=path.dirname(fileURLToPath(import.meta.url)),[tl,out,...arg]=process.argv.slice(2),TL=JSON.parse(fs.readFileSync(tl));
const kd=path.join(dir,'../karakterler'),META=JSON.parse(fs.readFileSync(path.join(kd,'parcalar.json'))),DATA=Object.fromEntries(Object.keys(META).map(n=>[n,'data:image/png;base64,'+fs.readFileSync(path.join(kd,n+'.png')).toString('base64')]));
const br=await pw.chromium.launch();
async function sayfa(){const p=await br.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.setContent(TL.dikey?'<canvas id=k width=1080 height=1920></canvas>':'<canvas id=k width=1920 height=1080></canvas>');
  for(const f of['karakterler.js','motor.js','oda.js','kapaklar.js'])await p.addScriptTag({path:path.join(dir,f)});
  await p.evaluate(([M,D])=>yukle(M,D),[META,DATA]);
  await p.evaluate(TL=>{window.TL=TL;window.c=k.getContext('2d',{willReadFrequently:true});window.al=(t,q=.93)=>{ciz(c,TL,t);return k.toDataURL('image/jpeg',q).slice(23)}},TL);return p}
const kare=arg.indexOf('--kare'),kap=arg.indexOf('--kapak');
if(kap>=0){const p=await sayfa();fs.writeFileSync(arg[kap+1],Buffer.from(await p.evaluate(()=>{kapak(c,TL);const o=document.createElement('canvas');o.width=1280;o.height=720;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(k,0,0,1280,720);return o.toDataURL('image/png').slice(22)}),'base64'))}
if(kare>=0){fs.mkdirSync(out,{recursive:true});const L=arg[kare+1].split(',');await Promise.all([0,1,2,3].map(async w=>{const p=await sayfa();for(let i=w;i<L.length;i+=4)fs.writeFileSync(path.join(out,`k${(+L[i]).toFixed(1).padStart(6,'0')}.jpg`),Buffer.from(await p.evaluate(t=>al(t,.8),+L[i]),'base64'))}))}
else if(kap<0){const N=Math.round(TL.sure*TL.fps),W=4,parca=[];let bitti=0;
  await Promise.all([...Array(W).keys()].map(async w=>{const a=Math.floor(N*w/W),z=Math.floor(N*(w+1)/W),f=`${out}.p${w}.mp4`;parca[w]=f;const p=await sayfa();
    const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',TL.fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f],{stdio:['pipe','inherit','inherit']});const son=new Promise((r,j)=>ff.on('close',c=>c?j(Error('ffmpeg '+c)):r()));
    for(let i=a;i<z;i++){const b=Buffer.from(await p.evaluate(t=>al(t),i/TL.fps),'base64');if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r));if(++bitti%500===0)console.log(`${bitti}/${N} kare`)}
    ff.stdin.end();await son}));
  fs.writeFileSync(out+'.txt',parca.map(f=>`file '${path.resolve(f)}'`).join('\n'));
  await new Promise((r,j)=>spawn('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',out+'.txt','-c','copy',out],{stdio:'inherit'}).on('close',c=>c?j(Error('birlestirme')):r()));parca.concat(out+'.txt').forEach(f=>fs.unlinkSync(f))}
await br.close();
