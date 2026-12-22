// Kanal görselleri: node motor/kanal.mjs  -> kanal/ klasörüne yazar
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const kok=path.join(path.dirname(fileURLToPath(import.meta.url)),'..')+'/',rq=createRequire(import.meta.url);
let pw;try{pw=rq('playwright')}catch{pw=rq('/opt/node22/lib/node_modules/playwright')}
const M=JSON.parse(fs.readFileSync(kok+'karakterler/parcalar.json')),D=Object.fromEntries(Object.keys(M).map(n=>[n,'data:image/png;base64,'+fs.readFileSync(kok+'karakterler/'+n+'.png').toString('base64')]));
const b=await pw.chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exitCode=1});
await p.setContent('<canvas id=k></canvas>');for(const f of['karakterler.js','motor.js'])await p.addScriptTag({path:kok+'motor/'+f});
await p.evaluate(([M,D])=>yukle(M,D),[M,D]);
await p.evaluate(()=>{ZUM=2;
  window.isin=(c,x,y,r,col,n=14)=>{c.save();c.translate(x,y);c.fillStyle=col;for(let i=0;i<n;i++){c.rotate(Math.PI*2/n);c.beginPath();c.moveTo(0,0);c.lineTo(r,-r*Math.PI/n/2);c.lineTo(r,r*Math.PI/n/2);c.fill()}c.restore()};
  // kravatlı simit: dizinin maskotu
  window.maskot=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);
    shape(c,'#d8232f',poly(-8,58,8,58,17,104,0,122,-17,104),5);shape(c,'#b51c27',poly(-13,42,13,42,8,60,-8,60),5);
    simit(c,0,0,.3,1.12);
    for(const k of[-1,1]){shape(c,'#fff',ell(k*15,-31,15,19),4.5);c.fillStyle=INK;c.beginPath();c.arc(k*15+4*-k+3,-28,6.5,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(k*15-4*k+5,-31,2,0,7);c.fill();
      shape(c,null,k<0?curve(-32,-60,-20,-64,-6,-54):curve(6,-58,20,-70,33,-62),6)}
    c.restore()};
  const R={
   banner:[2560,1440,c=>{const g=c.createLinearGradient(0,0,2560,1440);g.addColorStop(0,'#1a63c4');g.addColorStop(1,'#0f2f6e');c.fillStyle=g;c.fillRect(0,0,2560,1440);isin(c,900,700,2600,'#ffffff12',18);
     const id=['burak','selin','rifat','nermin','hayri'],pz=['mutlu','parmak','notr','gulen','kahkaha'],bg=['#bcd9fb','#dcc8f5','#ffd21f','#fbc9dc','#cfe6bf'],X=[1262,1420,1582,1742,1913];
     const K=[1170,1342,1502,1664,1822,2050];id.forEach((_,i)=>{c.fillStyle=bg[i];c.beginPath();c.moveTo(K[i]+26,0);c.lineTo(K[i+1]+26,0);c.lineTo(K[i+1]-26,1440);c.lineTo(K[i]-26,1440);c.fill()});
     c.strokeStyle='#fff';c.lineWidth=8;for(const x of K){c.beginPath();c.moveTo(x+26,-5);c.lineTo(x-26,1445);c.stroke()}
     for(const i of[0,2,3,1,4])karakter(c,id[i],X[i],1215+(i%2?14:0),.97,BOS({poz:pz[i],yonu:i===0?1:-1}),1);
     logo(c,836,700,.55);maskot(c,1090,592,.6)}],
   'logo-simit':[800,800,c=>{c.fillStyle='#1557b0';c.fillRect(0,0,800,800);isin(c,400,400,700,'#ffffff1c',14);c.lineWidth=26;c.strokeStyle='#ffd21f';c.beginPath();c.arc(400,400,372,0,7);c.stroke();maskot(c,400,312,3.2)}],
   'logo-burak':[800,800,c=>{c.fillStyle='#1557b0';c.fillRect(0,0,800,800);c.save();c.beginPath();c.arc(400,400,372,0,7);c.clip();c.fillStyle='#ffd21f';c.fillRect(0,0,800,800);isin(c,400,360,700,'#ffb80066',14);karakter(c,'burak',402,2075,3.15,BOS({poz:'panik'}),1);c.restore();c.lineWidth=26;c.strokeStyle='#1557b0';c.beginPath();c.arc(400,400,372,0,7);c.stroke()}],
   'logo-yazi':[2400,640,c=>logo(c,1200,270,1.95)],
   filigran:[150,150,c=>maskot(c,75,55,.74)]};
  window.yap=n=>{const [w,h,f]=R[n];k.width=w;k.height=h;const c=k.getContext('2d');c.imageSmoothingQuality='high';f(c);return k.toDataURL('image/png').slice(22)};window.adlar=Object.keys(R)});
for(const n of await p.evaluate(()=>adlar))fs.writeFileSync(`${kok}kanal/${n}.png`,Buffer.from(await p.evaluate(n=>yap(n),n),'base64'));
await b.close();
