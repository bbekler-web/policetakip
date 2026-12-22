// Zaman çizelgesindeki herhangi bir anı çizer: ciz(ctx, TL, t)
const KAPI=1700,POZ_S=.28;
function iz(TL){ // karakter başına anahtar kareler
  const keys={},door=[{t:-9,v:0}],confetti=[],freeze=[];
  for(const b of TL.beats){
    for(const [id,ch] of Object.entries(b.set||{})){const arr=keys[id]??=[];const prev=arr.at(-1);
      const st={x:-400,on:false,layer:'back',poz:'idle',mood:'notr',prop:null,look:null,ter:false,...(prev||{}),...ch,t:b.t+(ch.at||0)};
      st.d=(ch.x!=null&&prev&&prev.on&&!ch.snap)?Math.max(.3,Math.abs(ch.x-prev.x)/(ch.v||430)):0;arr.push(st)}
    if(b.door!=null)door.push({t:b.t+(b.doorAt||0),v:b.door,d:b.doorD||.5});
    if(b.confetti)confetti.push(b.t);if(b.freeze)freeze.push(b.t);
  }
  return{keys,door,confetti,freeze};
}
function durum(TL,id,t,b){
  const ks=TL.iz.keys[id];if(!ks)return null;let cur=null,x,h,f,walk=0,lx=0,ly=0;
  for(const k of ks){if(k.t>t+1e-6)break;const p=ease((t-k.t)/POZ_S),H=POZ[k.poz],F=MIMIK[k.mood];
    if(!cur){x=k.x;h=[...H];f=[...F]}else{
      if(k.x!==cur.x||k.d){const q=k.d?clamp((t-k.t)/k.d):1;x=lerp(x,k.x,k.d?ease(q)*.4+q*.6:1);walk=(k.d&&q<1)?1:0}
      h=h.map((v,i)=>lerp(v,H[i],p));f=f.map((v,i)=>lerp(v,F[i],p))}
    cur=k}
  if(!cur||!cur.on)return null;
  // bakış: elle verilmişse o, yoksa konuşana dön
  const bak=B=>{if(!B)return[0,0];const k=ks.filter(k=>k.t<=B.t+.01).at(-1)||cur;
    if(k.look==='cam')return[0,0];if(k.look==='down')return[.15,1];if(k.look==='left')return[-1,0];if(k.look==='right')return[1,0];
    let hedef=k.look&&TL.iz.keys[k.look]?k.look:(B.say&&B.say!==id?(B.cam2?null:B.say):(B.say===id?(B.cam2?null:B.to):B.focus));
    if(!hedef||hedef===id)return[0,0];const hk=TL.iz.keys[hedef]?.filter(k=>k.t<=t).at(-1);if(!hk)return[0,0];return[clamp((hk.x-x)/420,-1,1),0]};
  const i=TL.beats.indexOf(b),a=bak(TL.beats[i-1]),z=bak(b),p=ease((t-b.t)/.25);lx=lerp(a[0],z[0],p);ly=lerp(a[1],z[1],p);
  if(walk)lx=Math.sign(cur.x-x)*.8;
  let open=0,talk=0;if((b.say===id||b.koro?.includes(id))&&b.env){const u=(t-b.t-b.pre)*TL.fps,j=Math.floor(u);if(j>=0&&j<b.env.length){open=lerp(b.env[j],b.env[j+1]||0,u-j);talk=clamp(u/6)*clamp((b.env.length-u)/6)}}
  if(b.agiz?.[id])open=b.agiz[id];
  return{...cur,x,hands:h,face:f,lx,ly,open,talk,walk,tilt:(b.say===id?Math.sin(t*2.2)*.5:0)};
}
const ayak=q=>q.layer==='front'?1065:985, olcek=q=>q.layer==='front'?1.06:1;
function kameraHedef(TL,b,t){
  const c=b.cam||(b.say?b.say:null);if(!c||c==='genis')return{x:960,y:540,z:1};
  if(typeof c==='object')return c;
  const ids=c.split('+').map(s=>s.split('@')),yakin=ids[0][1]?+ids[0][1]:null;
  const qs=ids.map(([id])=>{const q=durum(TL,id,Math.max(t,b.t+.01),b);return q||{x:960,layer:'back'}});
  const mn=Math.min(...qs.map(q=>q.x)),mx=Math.max(...qs.map(q=>q.x)),k=KADRO[ids[0][0]].s;
  const z=yakin||(ids.length>1?Math.min(1.55,1920/(mx-mn+720)):1.72);
  const by=ayak(qs[0])-545*k*olcek(qs[0]);
  return{x:(mn+mx)/2,y:by+(z>2?20:95),z};
}
function kamera(TL,b,t){
  const i=TL.beats.indexOf(b);let k=kameraHedef(TL,b,t);
  if(b.glide&&i>0){const o=kameraHedef(TL,TL.beats[i-1],b.t),p=ease((t-b.t)/b.glide);k={x:lerp(o.x,k.x,p),y:lerp(o.y,k.y,p),z:lerp(o.z,k.z,p)}}
  k={...k};k.z*=1+.035*(t-b.t)/Math.max(b.dur,1.5)+(b.push||0)*ease((t-b.t)/b.dur);
  if(b.shake){const a=Math.exp(-(t-b.t)*4)*b.shake;k.x+=Math.sin(t*70)*a;k.y+=Math.cos(t*63)*a}
  const hw=960/k.z,hh=540/k.z;k.x=clamp(k.x,hw,1920-hw);k.y=clamp(k.y,hh,1080-hh);return k;
}
function ofis(c,t,door,b){
  let g=c.createLinearGradient(0,0,0,830);g.addColorStop(0,'#f7e3c4');g.addColorStop(1,'#f1cfa3');c.fillStyle=g;c.fillRect(0,0,1920,830);
  c.fillStyle='#e2b98a';c.fillRect(0,640,1920,190);c.fillStyle='#c9986a';c.fillRect(0,634,1920,8);c.fillRect(0,816,1920,16);
  for(let i=0;i<20;i++){c.fillStyle='#d3a676';c.fillRect(i*100+48,646,3,168)}
  g=c.createLinearGradient(0,830,0,1080);g.addColorStop(0,'#8c9db5');g.addColorStop(1,'#73849e');c.fillStyle=g;c.fillRect(0,832,1920,248);
  c.strokeStyle='#ffffff18';c.lineWidth=3;for(let i=-6;i<16;i++){c.beginPath();c.moveTo(960+(i-5)*170,832);c.lineTo(960+(i-5)*290,1080);c.stroke()}for(const y of[870,930,1010]){c.beginPath();c.moveTo(0,y);c.lineTo(1920,y);c.stroke()}
  // pencereler
  for(const X of[90,470]){c.save();shape(c,'#fff',rr(X,130,320,400,8));c.beginPath();c.rect(X+16,146,288,368);c.clip();g=c.createLinearGradient(0,146,0,514);g.addColorStop(0,'#7cc7ee');g.addColorStop(1,'#d9f1f7');c.fillStyle=g;c.fillRect(X,146,320,368);
    c.fillStyle='#ffffffcc';for(let i=0;i<2;i++){const cx=X+((t*7+i*230+X)%460)-70,cy=210+i*62;for(const[a,d,r]of[[0,0,24],[26,-9,30],[56,0,24]]){c.beginPath();c.arc(cx+a,cy+d,r,0,7);c.fill()}}
    for(let i=0;i<7;i++){const h=90+rnd(i+X)*150,bx=X+i*46;c.fillStyle=i%2?'#8fb0c9':'#a5c3d6';c.fillRect(bx,514-h,44,h);c.fillStyle='#fff6c8aa';for(let j=0;j<h/26-1;j++)for(let m=0;m<2;m++)if(rnd(i*9+j*3+m)>.4)c.fillRect(bx+8+m*17,524-h+j*26,10,12)}
    c.restore();c.fillStyle='#fff';c.fillRect(X+153,146,14,368);c.fillRect(X+16,318,288,12);shape(c,'#f4ead8',rr(X-14,524,348,20,5),4)}
  // tabela
  shape(c,'#273c75',rr(870,96,470,104,14));yaz(c,'ŞİRKET HALLERİ A.Ş.',1105,136,37);yaz(c,'"Biz bir aileyiz."',1105,175,22,'#ffd75e',{w:600});
  // grafik panosu
  shape(c,'#fff',rr(880,236,300,214,8));yaz(c,'MORAL GRAFİĞİ',1030,264,21,'#2b2233');svg(c,'M906 300 L906 426 L1156 426',null,4);c.strokeStyle='#d8433f';c.lineWidth=8;c.lineJoin='round';c.beginPath();[[912,306],[965,326],[1008,316],[1056,370],[1096,362],[1146,418]].forEach(p=>c.lineTo(...p));c.stroke();
  // ayın elemanı
  shape(c,'#b8783a',rr(1220,246,124,160,6));c.fillStyle='#fff';c.fillRect(1231,257,102,138);yaz(c,'AYIN ELEMANI',1282,272,11.5,'#2b2233');shape(c,'#c9ced8',rr(1252,300,60,50,6),3);yaz(c,'YAZICI',1282,376,17,'#c8343c');
  // saat
  shape(c,'#fff',ell(1450,170,54,54),7);for(let i=0;i<12;i++){c.fillStyle=INK;c.beginPath();c.arc(1450+Math.sin(i*.5236)*42,170-Math.cos(i*.5236)*42,3,0,7);c.fill()}const s=Math.floor(t)*.1047;svg(c,`M1450 170 L1431 146 M1450 170 L1484 150`,null,6);c.strokeStyle='#d8433f';c.lineWidth=3;c.beginPath();c.moveTo(1450,170);c.lineTo(1450+Math.sin(s)*40,170-Math.cos(s)*40);c.stroke();
  // kapı
  shape(c,'#a86c3c',rr(1558,250,284,584,6));c.fillStyle='#4a3550';c.fillRect(1576,268,248,564);if(door>.01){g=c.createLinearGradient(1576,0,1824,0);g.addColorStop(0,'#ffefb8');g.addColorStop(1,'#caa36a');c.fillStyle=g;c.fillRect(1576,268,248,564)}
  const w=248*(1-door*.86),sk=door*46;shape(c,'#cf8d50',poly(1824,268,1824-w,268-sk*.4,1824-w,832+sk*.5,1824,832));if(door<.6){const m=1824-w/2;c.save();c.translate(m,0);c.scale(w/248,1);shape(c,'#ffd75e',rr(-82,350,164,52,6),4);yaz(c,'MÜDÜRİYET',0,377,23,INK);shape(c,'#b87840',rr(-88,470,176,300,6),4);shape(c,'#ffd75e',ell(-100,590,12,12),4);c.restore()}
  // bitki
  shape(c,'#b8543a',poly(1392,832,1382,742,1482,742,1472,832));for(let i=0;i<7;i++){const a=-1.57+(i-3)*.38+Math.sin(t*.9+i)*.015;c.save();c.translate(1432,744);c.rotate(a);shape(c,i%2?'#4f9d5d':'#3d8650',ell(66,0,66,16),4);c.restore()}
}
function masa(c,x,t,tip){
  c.save();c.translate(x,0);c.fillStyle='#0002';c.beginPath();c.ellipse(0,1046,230,18,0,0,7);c.fill();
  shape(c,'#8a5a36',rr(-190,812,380,226,6));shape(c,'#7a4d2c',rr(-172,832,150,190,4),4);shape(c,'#7a4d2c',rr(22,832,150,190,4),4);for(const X of[-97,97])shape(c,'#e6c15a',rr(X-20,850,40,10,5),3);
  shape(c,'#c98a52',rr(-222,784,444,32,8));
  // monitör arkası, sola kaydırılmış
  shape(c,'#c9ced8',rr(-168,770,76,14,4),4);shape(c,'#aab1bf',rr(-140,740,20,34,2),4);shape(c,'#dfe3ea',rr(-204,650,148,96,10));shape(c,'#b7bdc9',ell(-130,698,11,11),3);
  if(tip==='selin'){for(let i=0;i<5;i++)shape(c,i%2?'#fff':'#ffe9a8',rr(108+(i%2)*5,768-i*13,92,13,2),3)}
  if(tip==='burak'){shape(c,'#e4574c',rr(128,740,40,44,6),4);svg(c,'M168 750 Q190 760 168 772',null,5)}
  if(tip==='bos'){}
  c.restore();
}
function yazici(c,t){c.save();shape(c,'#e8ebf0',rr(760,600,400,190,16));shape(c,'#c9ced8',rr(800,560,320,50,8));shape(c,'#4a5060',rr(800,700,320,30,6));const p=(t*.5)%1;shape(c,'#fff',rr(830,716,260,30+p*90,2),4);shape(c,'#3bd16f',ell(1115,650,9,9),3);shape(c,'#5d6470',rr(1010,634,80,32,5),3);
  shape(c,'#b8783a',rr(500,560,170,220,6));c.fillStyle='#fff';c.fillRect(514,574,142,192);shape(c,'#e9b187',ell(585,655,40,46),4);svg(c,'M545 640 Q548 596 588 600 Q628 598 625 640 Q606 618 545 640 Z','#333',4);for(const X of[571,600])shape(c,INK,ell(X,655,4,5),1);svg(c,'M568 678 Q585 692 602 678',null,4);yaz(c,'KEMAL',585,735,25,INK);
  shape(c,'#d99a4e',ell(1290,772,50,16),4);svg(c,'M1268 768 L1262 750 M1300 766 L1312 752',null,4);c.restore()}

function sohbet(c,b,t){
  const d=t-b.t,g=c.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'#3b2a63');g.addColorStop(1,'#c44d58');c.fillStyle=g;c.fillRect(0,0,1920,1080);
  c.strokeStyle='#ffffff10';c.lineWidth=60;for(let i=0;i<9;i++){c.beginPath();c.moveTo(i*300-300,1080);c.lineTo(i*300+200,0);c.stroke()}
  const e=1-Math.pow(1-clamp(d/.35),3);c.save();c.translate(960,540+(1-e)*900);c.rotate(-.025);const zz=1+.03*d/b.dur;c.scale(zz,zz);
  shape(c,'#1d1f29',rr(-370,-505,740,1120,64),7);c.beginPath();c.roundRect(-345,-480,690,1070,44);c.save();c.clip();c.fillStyle='#efe7dc';c.fillRect(-345,-480,690,1100);c.fillStyle='#1f7a68';c.fillRect(-345,-480,690,150);
  shape(c,'#ffd75e',ell(-272,-402,42,42),4);yaz(c,'🏢',-272,-400,42);yaz(c,'Şirket Ailesi',-212,-424,38,'#fff',{al:'left'});
  const v=b.insert,yaziyor=v==='yaziyor';const dots='.'.repeat(1+Math.floor(d*3)%3);yaz(c,yaziyor?`Rıfat Bey yazıyor${dots}`:'Rıfat, Selin, Nermin, Burak, +43',-212,-376,27,yaziyor?'#ffe27a':'#d5efe8',{al:'left',w:600});
  const bal=(y,h,ad,col,lines,bg='#fff',x=-315,w=560)=>{shape(c,bg,rr(x,y,w,h,22),4);yaz(c,ad,x+26,y+34,27,col,{al:'left'});lines.forEach((l,i)=>yaz(c,l,x+26,y+82+i*46,33,INK,{al:'left',w:600}))};
  bal(-300,122,'Nermin Hanım','#8a4fc0',['Bugün hava ne güzel 🌸']);
  if(v==='sil'){bal(-140,170,'Burak','#e0662a',['▓▓▓▓▓ ▓▓▓ ▓▓▓▓▓','▓▓▓ ▓▓▓▓▓▓ 🐟'],'#dff6c8');c.fillStyle='#0007';c.fillRect(-345,-480,690,1100);
    shape(c,'#fff',rr(-280,-60,560,390,28),5);yaz(c,'Mesaj silinsin mi?',0,0,38,INK);const bas=d>.9;shape(c,'#eef0f4',rr(-240,50,480,84,18),4);yaz(c,'Herkesten sil',0,93,34,'#1f7a68');shape(c,bas?'#d8433f':'#eef0f4',rr(-240,156,480,84,18),4);yaz(c,'Benden sil',0,199,34,bas?'#fff':'#1f7a68');yaz(c,'İptal',0,284,30,'#888');
    const hx=lerp(260,60,ease(d/.8)),hy=lerp(480,225,ease(d/.8));yaz(c,'👆',hx,hy+(bas?0:20),110)}
  else if(v==='mesaj'){bal(-140,216,'Burak','#e0662a',['Patron zam sözünü yine','unuttu, adamda balık','hafızası var 🐟'],'#dff6c8');if(d>1){shape(c,'#ffd75e',rr(40,110,270,64,32),4);yaz(c,'👀 Görüldü: 47',175,143,29,INK)}}
  else{bal(-140,170,'Burak','#e0662a',['▓▓▓▓▓ ▓▓▓ ▓▓▓▓▓','▓▓▓ ▓▓▓▓▓▓ 🐟'],'#dff6c8');if(d>.5){shape(c,'#fff',rr(-315,70,230,84,30),4);for(let i=0;i<3;i++){c.fillStyle='#8b8b94';c.beginPath();c.arc(-250+i*50,112-Math.max(0,Math.sin(d*8-i*.8))*14,12,0,7);c.fill()}}}
  c.restore();c.restore();
  if(yaziyor&&d>.4){const p=1+Math.sin(d*9)*.02;c.save();c.translate(960,965);c.scale(p,p);shape(c,'#d8433f',rr(-470,-62,940,124,30),8);yaz(c,`RIFAT BEY YAZIYOR${dots}`,-405,2,68,'#fff',{al:'left'});c.restore()}
}
function jenerik(c,TL,b,t,son){
  const d=t-b.t;let g=c.createRadialGradient(960,540,100,960,540,1200);g.addColorStop(0,'#ffcf4d');g.addColorStop(1,'#f08a2c');c.fillStyle=g;c.fillRect(0,0,1920,1080);
  c.save();c.translate(960,620);c.rotate(d*.12);c.fillStyle='#ffffff22';for(let i=0;i<14;i++){c.rotate(Math.PI/7);c.beginPath();c.moveTo(0,0);c.lineTo(1500,-150);c.lineTo(1500,150);c.fill()}c.restore();
  const pop=(at,D=.35)=>{const p=clamp((d-at)/D);return p<=0?0:1+Math.pow(1-p,2)*Math.sin(p*9)*.6-(1-p)*(1-p)};
  const q0={lx:0,ly:0,open:0,talk:0,walk:0,tilt:0,prop:null};
  if(!son){
    [['nermin','tray','mutlu','kurabiye'],['burak','shrug','ukala',null],['rifat','hips','mutlu',null],['selin','cross','donuk',null],['hayri','tray','ukala','cay']].forEach(([id,p,m,pr],i)=>{const s=ease((d-.25-i*.16)/.3);karakter(c,id,300+i*330,1190+(1-s)*750,1.02,{...q0,hands:POZ[p],face:MIMIK[m],prop:pr},t)});
    const p=pop(.1);c.save();c.translate(960,190);c.scale(p,p);c.rotate(-.02);yaz(c,'ŞİRKET HALLERİ A.Ş.',0,0,158,'#fff',{st:34});c.restore();
    const r=pop(1.4);if(r){c.save();c.translate(960,338);c.scale(r,r);shape(c,'#273c75',rr(-490,-46,980,92,46),7);yaz(c,`${TL.no}. Bölüm: ${TL.baslik}`,0,3,42,'#ffe27a');c.restore()}
  }else{
    yaz(c,'ŞİRKET HALLERİ A.Ş.',960,110,92,'#fff',{st:24});
    // YouTube bitiş ekranı kartları için ayrılan alanlar
    shape(c,'#273c75',rr(130,250,800,450,24),8);yaz(c,'SIRADAKİ BÖLÜM',530,420,54,'#ffe27a');yaz(c,TL.sonraki,530,505,42);
    shape(c,'#d8433f',ell(1270,470,170,170),8);yaz(c,'ABONE OL',1270,474,48);
    karakter(c,'selin',1660,1130,1.15,{...q0,lx:-.7,hands:POZ.pointL,face:MIMIK.ukala},t);
    karakter(c,'hayri',330,1390,1,{...q0,hands:POZ.tray,face:MIMIK.mutlu,prop:'cay',ly:-.4},t);
    yaz(c,'Sizin patron en son hangi sözü unuttu?',930,830,46,'#fff',{st:14});yaz(c,'Yorumlara yazın! 👇',930,905,46,'#ffe27a',{st:14});
  }
}
function konfeti(c,TL,t){for(const s of TL.iz.confetti){if(t<s)continue;const fr=TL.iz.freeze.find(f=>f>=s);const kes=TL.iz.freeze.length&&TL.iz.freeze[0]<t?TL.iz.freeze[0]:t;if(TL.konfetiBit&&t>TL.konfetiBit)return;const a=kes-s;
  for(let i=0;i<190;i++){const y=-120-rnd(i)*620+a*(250+rnd(i+50)*150),x=rnd(i+99)*1920+Math.sin(a*3+i)*32;if(y>1060)continue;c.save();c.translate(x,y);c.rotate(a*5*(rnd(i+7)-.5)+i);c.scale(1,Math.cos(a*7+i)*.7+.3);c.fillStyle=['#e4574c','#ffd75e','#3bb273','#4f86e8','#c667d6'][i%5];c.fillRect(-9,-6,18,12);c.restore()}}}
function sahne(c,TL,b,t){
  const k=kamera(TL,b,t);c.save();c.translate(960,540);c.scale(k.z,k.z);c.translate(-k.x,-k.y);
  let door=0;for(const e of TL.iz.door)if(e.t<=t)door=lerp(door,e.v,ease((t-e.t)/(e.d||.01)));
  if(b.insert==='yazici'){c.restore();c.save();ofis(c,t,0,b);shape(c,'#8a5a36',rr(420,812,1000,260,6));shape(c,'#c98a52',rr(380,784,1080,36,8));yazici(c,t);c.restore();return}
  ofis(c,t,door,b);
  const l=Object.keys(TL.iz.keys).map(id=>[id,durum(TL,id,t,b)]).filter(e=>e[1]);
  const ciz1=([id,q])=>karakter(c,id,q.x,ayak(q),olcek(q),q,t);
  const arka=l.filter(e=>e[1].layer!=='front'),on=l.filter(e=>e[1].layer==='front');
  const masalar=()=>{masa(c,420,t,'selin');masa(c,960,t,'burak')};
  if(b.cam2){ // kameraya konuşma: diğerleri kararır
    arka.filter(e=>e[0]!==b.say).forEach(ciz1);masa(c,960,t,'burak');on.filter(e=>e[0]!==b.say).forEach(ciz1);
    c.fillStyle=`rgba(30,18,50,${.5*ease((t-b.t)/.25)})`;c.fillRect(0,0,1920,1080);
    const e=l.find(e=>e[0]===b.say);if(e)ciz1(e);if(e&&e[1].layer!=='front')masa(c,420,t,'selin')}
  else{arka.forEach(ciz1);masalar();
    if(b.dosya||TL.beats.some(o=>o.dosya&&o.t<=t&&o.scene===b.scene)){const o=TL.beats.find(o=>o.dosya),a=t-o.t,y=lerp(-150,0,Math.pow(clamp(a/.28),2));c.save();c.translate(960,770+y);nesne(c,'file',0,0);c.restore();const s=a-.28;if(s>0&&s<2.2)for(let i=0;i<26;i++){const an=rnd(i)*6.28,r=Math.sqrt(s)*(90+rnd(i+3)*190);c.globalAlpha=.55*(1-s/2.2);c.fillStyle='#d9c7ae';c.beginPath();c.arc(960+Math.cos(an)*r,770-Math.abs(Math.sin(an))*r*.6,18+s*26*rnd(i+8),0,7);c.fill()}c.globalAlpha=1}
    on.forEach(ciz1)}
  const dr=TL.beats.find(o=>o.simitDus&&o.t<=t&&o.scene===b.scene);if(dr){const a=t-dr.t,T=.62;let y=590+a*a*1000,r=a*5;if(a>T){const s=a-T;y=975-Math.abs(Math.sin(s*7))*70*Math.exp(-s*3.5);r=T*5+Math.min(s,1)*3}simit(c,1180+Math.min(a,1.6)*60,Math.min(y,975),r)}
  konfeti(c,TL,t);c.restore();
  if(b.isim){const K=KADRO[b.isim],p=ease((t-b.t-.15)/.3)*(1-ease((t-b.t-b.dur+.3)/.3));c.save();c.translate(b.isimSag?1220+760*(1-p):-760*(1-p),0);shape(c,'#273c75',rr(70,870,560,130,18),7);c.fillStyle='#ffd75e';c.fillRect(74,888,16,94);yaz(c,K.ad,120,914,54,'#fff',{al:'left'});yaz(c,K.unvan,120,966,32,'#ffe27a',{al:'left',w:700});c.restore()}
  if(b.yazi){const p=ease((t-b.t-.1)/.2);c.save();c.translate(960,930);c.scale(p,p);c.rotate(-.02);yaz(c,b.yazi,0,0,92,'#ffe27a',{st:26});c.restore()}
}
function ciz(c,TL,t){
  TL.iz??=iz(TL);let b=TL.beats.findLast(b=>b.t<=t+1e-6)||TL.beats[0];
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  if(b.card==='jenerik')jenerik(c,TL,b,t,false);else if(b.card==='son')jenerik(c,TL,b,t,true);
  else if(b.insert&&b.insert!=='yazici')sohbet(c,b,t);else sahne(c,TL,b,t);
  // sahne geçişi: çapraz perde
  for(const o of TL.beats)if(o.gecis&&Math.abs(t-o.t)<.32){const p=(t-o.t)/.32;c.fillStyle='#273c75';c.beginPath();const x=p*2700;c.moveTo(x-250,0);c.lineTo(x+2350,0);c.lineTo(x+2050,1080);c.lineTo(x-550,1080);c.fill();c.fillStyle='#ffd75e';c.beginPath();c.moveTo(x-330,0);c.lineTo(x-250,0);c.lineTo(x-550,1080);c.lineTo(x-630,1080);c.fill()}
  if(t<.25){c.fillStyle=`rgba(0,0,0,${1-t/.25})`;c.fillRect(0,0,1920,1080)}
  if(t>TL.sure-.6){c.fillStyle=`rgba(0,0,0,${clamp((t-TL.sure+.6)/.6)})`;c.fillRect(0,0,1920,1080)}
}
function kapak(c,TL){ // YouTube küçük resmi
  const q0={lx:0,ly:0,open:0,talk:0,walk:0,tilt:0,prop:null};c.setTransform(1,0,0,1,0,0);
  const g=c.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'#3b2a63');g.addColorStop(1,'#e0463e');c.fillStyle=g;c.fillRect(0,0,1920,1080);
  c.save();c.translate(1330,560);c.fillStyle='#ffffff14';for(let i=0;i<14;i++){c.rotate(Math.PI/7);c.beginPath();c.moveTo(0,0);c.lineTo(1900,-160);c.lineTo(1900,160);c.fill()}c.restore();
  karakter(c,'rifat',1620,1540,1.75,{...q0,lx:-.9,hands:POZ.phone,face:MIMIK.kizgin,prop:'phone'},1);
  karakter(c,'burak',1000,1620,1.85,{...q0,lx:.6,hands:POZ.face,face:MIMIK.sok,open:.7,ter:true},1);
  yaz(c,'YANLIŞ',400,190,190,'#ffe27a',{st:44});yaz(c,'GRUBA',400,385,190,'#fff',{st:44});yaz(c,'ATTI!',400,580,190,'#fff',{st:44});
  c.save();c.translate(440,850);c.rotate(-.04);shape(c,'#fff',rr(-370,-85,740,170,36),9);yaz(c,'Rıfat Bey yazıyor...',0,2,62,'#1f7a68');c.restore();
}
