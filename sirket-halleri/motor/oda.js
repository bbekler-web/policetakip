// 2. bölümün toplantı odası. Beat'lerdeki "oda" değerleri bir sonrakine taşınır:
// saat, karanlik (0-1), mum (0 yok | boy px), yanik, tabela, tabak (kurabiye sayısı, 'yarim' = 4 yarım), grafik (duvar|el|yok), kutu
const ODA={},MASAX=1035,odaHal=(TL,b)=>{if(!TL.odaHazir){let o={};for(const x of TL.beats){x.O=o={...o,...x.oda}}TL.odaHazir=1}return b.O};
function odaArka(c,saat){
  let g=c.createLinearGradient(0,0,0,830);g.addColorStop(0,'#d9ebe4');g.addColorStop(1,'#b4d3cb');c.fillStyle=g;c.fillRect(0,0,1920,830);
  c.fillStyle='#8fb5ad';c.fillRect(0,650,1920,180);c.fillStyle='#6f978f';c.fillRect(0,644,1920,8);c.fillRect(0,816,1920,16);for(let i=0;i<13;i++){c.fillStyle='#7da69d';c.fillRect(i*150+60,656,4,158)}
  g=c.createLinearGradient(0,830,0,1080);g.addColorStop(0,'#7c6a86');g.addColorStop(1,'#5f4f6b');c.fillStyle=g;c.fillRect(0,832,1920,248);
  const gok={14:['#7cc7ee','#d9f1f7'],18:['#5a4a94','#ff9d5c'],23:['#0a1030','#232a5c']}[saat];
  c.save();shape(c,'#fff',rr(100,120,600,400,8));c.beginPath();c.rect(116,136,568,368);c.clip();g=c.createLinearGradient(0,136,0,504);g.addColorStop(0,gok[0]);g.addColorStop(1,gok[1]);c.fillStyle=g;c.fillRect(116,136,568,368);
  if(saat===14){c.fillStyle='#ffe27a';c.beginPath();c.arc(590,215,40,0,7);c.fill();c.fillStyle='#ffffffcc';for(const[x,y]of[[200,220],[420,260]])for(const[a,d,r]of[[0,0,26],[28,-10,33],[60,0,26]]){c.beginPath();c.arc(x+a,y+d,r,0,7);c.fill()}}
  if(saat===18){c.fillStyle='#ffce6b';c.beginPath();c.arc(560,400,52,0,7);c.fill()}
  if(saat===23){c.fillStyle='#fdf6d8';c.beginPath();c.arc(580,210,38,0,7);c.fill();c.fillStyle=gok[0];c.beginPath();c.arc(564,200,34,0,7);c.fill();c.fillStyle='#fff';for(let i=0;i<26;i++)c.fillRect(120+rnd(i)*560,140+rnd(i+40)*170,3,3)}
  for(let i=0;i<12;i++){const h=80+rnd(i+5)*150,x=112+i*49;c.fillStyle=saat===14?(i%2?'#8fb0c9':'#a5c3d6'):saat===18?(i%2?'#4b3a6b':'#5d4679'):(i%2?'#161b3c':'#1e2449');c.fillRect(x,504-h,47,h);for(let j=0;j<h/26-1;j++)for(let m=0;m<2;m++)if(rnd(i*9+j*3+m)>(saat===23?.72:.4)){c.fillStyle=saat===14?'#ffffff88':'#ffe08a';c.fillRect(x+9+m*18,514-h+j*26,10,12)}}
  c.restore();c.fillStyle='#fff';c.fillRect(300,136,12,368);c.fillRect(490,136,12,368);shape(c,'#f4ead8',rr(86,514,628,20,5),4);
  shape(c,'#273c75',rr(800,84,480,100,14));yaz(c,'TOPLANTI ODASI',1040,122,42);yaz(c,'"Kısa keselim."',1040,160,22,'#ffd75e',{w:600});
  shape(c,'#ffe9a8',rr(1185,235,180,220,6));yaz(c,'BUGÜNKÜ',1275,275,25,INK);yaz(c,'GÜNDEM',1275,305,25,INK);c.strokeStyle='#b59d5a';c.lineWidth=4;for(const y of[345,380,415]){c.beginPath();c.moveTo(1210,y);c.lineTo(1340,y);c.stroke()}
  shape(c,'#fff',ell(1450,170,58,58),7);for(let i=0;i<12;i++){c.fillStyle=INK;c.beginPath();c.arc(1450+Math.sin(i*.5236)*45,170-Math.cos(i*.5236)*45,3.4,0,7);c.fill()}const a=saat%12*.5236;c.strokeStyle=INK;c.lineCap='round';c.lineWidth=8;c.beginPath();c.moveTo(1450,170);c.lineTo(1450+Math.sin(a)*28,170-Math.cos(a)*28);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(1450,170);c.lineTo(1450,130);c.stroke();
  shape(c,'#fff',rr(1492,520,38,56,6),4);shape(c,'#dfe3ea',rr(1503,532,16,30,3),3);
}
function grafik(c,x,y,s,yuzu){ // yuzu -1: arkadan görünür (yazı aynalı, çizgi yükselir), 1: önden (çizgi çakılır)
  c.save();c.translate(x,y);c.scale(s*(Math.abs(yuzu)<.04?.04:yuzu),s);shape(c,'#ffffff',rr(-160,-110,320,220,8),7);yaz(c,'SATIŞLAR',0,-78,34,INK);svg(c,'M-130 -50 L-130 82 L132 82',null,5);c.strokeStyle='#d8433f';c.lineWidth=11;c.lineJoin=c.lineCap='round';c.beginPath();for(const p of[[-116,-42],[-70,-26],[-34,-38],[10,16],[48,6],[112,68]])c.lineTo(...p);c.stroke();if(yuzu>0){c.beginPath();c.moveTo(82,70);c.lineTo(112,68);c.lineTo(104,38);c.stroke()}else{c.beginPath();c.moveTo(-90,-52);c.lineTo(-116,-42);c.lineTo(-104,-16);c.stroke()}c.restore()}
function telefonCiz(c,x,y,r=0,s=1,ekran='#9fe3ff'){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);shape(c,'#22242e',rr(-16,-30,32,60,7),4);c.fillStyle=ekran;c.fillRect(-11,-23,22,42);c.restore()}
function kutu(c,x,y,s,dolu){c.save();c.translate(x,y);c.scale(s,s);if(dolu)for(let i=0;i<4;i++)telefonCiz(c,-48+i*32,-66,(i-1.5)*.13);shape(c,'#c98d47',poly(-86,-62,86,-62,76,34,-76,34));shape(c,'#fff',rr(-62,-42,124,44,6),4);yaz(c,'TELEFON',0,-19,24,INK);c.restore()}
function yarim(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);shape(c,'#d99a4e',c=>{c.moveTo(0,-26);c.ellipse(0,0,36,26,0,-1.57,1.57,true);c.lineTo(5,14);c.lineTo(-5,4);c.lineTo(5,-8);c.closePath()},4);c.fillStyle='#5a3216';for(const[a,b]of[[-20,-6],[-12,10],[-10,-14]]){c.beginPath();c.arc(a,b,4,0,7);c.fill()}c.restore()}
function tabakCiz(c,x,y,n){
  if(n==='tek')yarim(c,x,y-34,1.45);
  else if(n==='yarim')for(const i of[0,1,2,3])yarim(c,x-54+i*42,y-20-(i%2)*4);
  else{const P=[[-46,-14],[0,-16],[46,-14],[-24,-36],[24,-36],[0,-58]].slice(0,n);for(const[a,b]of P){shape(c,'#d99a4e',ell(x+a,y+b,31,19),4);c.fillStyle='#5a3216';for(let i=0;i<4;i++){c.beginPath();c.arc(x+a-15+i*10,y+b-5+(i%2)*8,3.6,0,7);c.fill()}}}
  shape(c,'#fff',ell(x,y+4,104,17),4)}
const mumXY=O=>[MASAX,O.tabak==='yarim'?776:O.tabak>4?744:784];
function mumCiz(c,x,y,h,yanik,t){
  if(h<45)shape(c,'#ffd3e2',c=>{c.moveTo(x-34,y+4);c.bezierCurveTo(x-30,y-10,x-14,y-6,x-11,y-h);c.lineTo(x+11,y-h);c.bezierCurveTo(x+13,y-8,x+26,y-14,x+38,y+4);c.closePath()},4);
  else{shape(c,'#ffd3e2',rr(x-10,y-h,20,h,4),4);c.save();c.beginPath();c.rect(x-8,y-h+2,16,h-4);c.clip();c.strokeStyle='#e6457f';c.lineWidth=6;for(let i=0;i<6;i++){c.beginPath();c.moveTo(x-12,y-i*20);c.lineTo(x+12,y-i*20-14);c.stroke()}c.restore()}
  svg(c,`M${x} ${y-h} L${x+1} ${y-h-9}`,null,4);if(yanik)alev(c,x,y-h-8,1,t)}
function alev(c,x,y,s,t){const f=1+Math.sin(t*17)*.08+Math.sin(t*29)*.05;c.save();c.translate(x,y);c.scale(s,s*f);c.rotate(Math.sin(t*7)*.06);c.fillStyle='#ff9a1f';c.beginPath();c.moveTo(0,-46);c.quadraticCurveTo(20,-12,0,2);c.quadraticCurveTo(-20,-12,0,-46);c.fill();c.fillStyle='#fff2a8';c.beginPath();c.moveTo(0,-28);c.quadraticCurveTo(10,-8,0,0);c.quadraticCurveTo(-10,-8,0,-28);c.fill();c.restore()}
function canta(c,x,y){c.strokeStyle=INK;c.lineWidth=15;c.beginPath();c.arc(x,y-78,30,3.2,6.2);c.stroke();c.strokeStyle='#8f2458';c.lineWidth=7;c.beginPath();c.arc(x,y-78,30,3.2,6.2);c.stroke();shape(c,'#c2317f',poly(x-48,y-78,x+48,y-78,x+58,y+8,x-58,y+8));shape(c,'#ffd75e',rr(x-12,y-62,24,18,4),4)}
// masadaki telefonlar: herkesin önünde bir tane; davet yalnızca Burak'ınkine düşer
const TELX={selin:262,rifat:556,burak:872,nermin:1172};
function masaTelefon(c,O,b,t){
  const d=t-b.t;Object.keys(TELX).forEach((id,i)=>{if(b.telefonlar==='dagit'?d<.67+i*.28:!O.tel)return;
    const x=TELX[id],y=806,geldi=id==='burak'&&b.davetGeldi!=null&&d>b.davetGeldi,ekran=b.davetGeldi==null?'#9fe3ff':geldi?'#fff3a8':'#3a4252';
    if(geldi){const g=c.createRadialGradient(x,y-10,6,x,y-10,120);g.addColorStop(0,'#fff3a8cc');g.addColorStop(1,'#fff3a800');c.fillStyle=g;c.fillRect(x-130,y-130,260,158)}
    shape(c,'#22242e',poly(x-40,y-20,x+40,y-20,x+50,y+18,x-50,y+18),5);c.fillStyle=ekran;c.beginPath();poly(x-29,y-14,x+29,y-14,x+37,y+11,x-37,y+11)(c);c.fill();
    if(geldi){const p=clamp((d-b.davetGeldi)/.2),s=ease(p)*(1+Math.sin(p*3.14)*.15);c.save();c.translate(x+42,y-30);c.scale(s,s);shape(c,'#e0252f',ell(0,0,23,23),5);yaz(c,'1',0,2,34,'#fff');c.restore()}})}
function cakmak(c,x,y,yanik,t){c.save();c.translate(x,y);c.rotate(-.2);c.translate(-x,-y); // Nermin Hanım'ın eli ve çakmağı
  shape(c,'#e8649c',poly(x+84,y+8,x+900,y+250,x+900,y+400,x+62,y+92));if(yanik)alev(c,x,y-34,.72,t);shape(c,'#c9ced8',rr(x-13,y-36,26,18,3),4);shape(c,'#3aa0e8',rr(x-16,y-18,32,66,6),4);
  shape(c,'#f3bd97',rr(x-2,y+10,74,72,26),4);for(let i=0;i<3;i++)shape(c,'#f3bd97',rr(x-24,y+14+i*20,46,20,10),4);shape(c,'#d4508a',poly(x+76,y+2,x+100,y+8,x+78,y+100,x+54,y+90),4);c.restore()}
function odaMasa(c,O,b,t){
  shape(c,'#7a4d2c',poly(130,838,1350,838,1318,1052,162,1052));for(const x of[330,640,950])c.fillStyle='#0002',c.fillRect(x+90,846,5,198);
  shape(c,'#c98a52',poly(168,782,1312,782,1392,836,88,836));shape(c,'#a86c3c',rr(84,834,1312,20,6));
  for(const[x,r]of[[420,-.06],[600,.05]]){c.save();c.translate(x,812);c.rotate(r);shape(c,'#fff',poly(-46,-14,40,-14,52,14,-56,14),3);c.restore()}
  canta(c,1290,806);masaTelefon(c,O,b,t);if(O.kutu)kutu(c,430,796,.95,!(b.telefonlar==='dagit'&&t-b.t>1.1)&&O.kutu!=='bos');
  if(O.tabak){const m=O.mum&&!(b.mumYak&&t-b.t<.95);tabakCiz(c,MASAX,808,O.tabak);if(m){const[x,y]=mumXY(O);mumCiz(c,x,y,O.mum,O.yanik&&!(b.mumYak&&t-b.t<2.1),t)}}
  if(b.mumYak){const d=t-b.t,[mx,my]=mumXY(O);if(d<.95){const p=ease((d-.25)/.7);c.save();c.translate(lerp(1290,mx,p),lerp(740,my,p)-Math.sin(p*3.14)*150);c.rotate((1-p)*5);mumCiz(c,0,0,O.mum,0,t);c.restore()}
    if(d>1){const p=ease((d-1)/.45)*(1-ease((d-2.5)/.4)),y=my-O.mum-2;cakmak(c,lerp(mx+520,mx+34,p),lerp(y+230,y+24,p),d>1.55&&d<2.6,t)}}
}
function odaIsik(TL,b,t){const v=b.O.karanlik||0,o=TL.beats[TL.beats.indexOf(b)-1]?.O?.karanlik||0;return b.isikD?lerp(o,v,ease((t-b.t-(b.isikAt||0))/b.isikD)):t-b.t<(b.isikAt||0)?o:v}
function odaSahne(c,TL,b,t,k,door){
  const O=odaHal(TL,b),kz=k.z>1.35?'f':'n',key=O.saat+kz;
  if(!ODA[key]){const q=ODA[O.saat+'n']||(()=>{const o=document.createElement('canvas');o.width=2880;o.height=1620;const x=o.getContext('2d');x.scale(1.5,1.5);odaArka(x,O.saat);return ODA[O.saat+'n']=o})();if(kz==='f'){const o=document.createElement('canvas');o.width=2880;o.height=1620;const x=o.getContext('2d');x.drawImage(q,0,0);x.filter='blur(5px)';x.drawImage(q,0,0);ODA[key]=o}}
  c.drawImage(ODA[key],0,0,75,1620,-400,0,402,1080);c.drawImage(ODA[key],0,0,1920,1080);
  const d=t-b.t,vur=b.omuz?Math.pow(Math.max(0,Math.sin((d-.05)/.62*6.283)),2):0;
  c.save();c.translate(vur>.85?5:0,0);kapi(c,door,O.tabela?1:0);c.restore();
  if(O.grafik==='duvar')grafik(c,960,340,1,-1);
  const l=Object.keys(TL.iz.keys).map(id=>[id,durum(TL,id,t,b)]).filter(e=>e[1]);
  if(b.omuz)for(const e of l)if(e[0]==='burak'){e[1].x+=vur*58;e[1].rot+=vur*.13}
  const cz=([id,q])=>{karakter(c,id,q.x,ayak(q),olcek(q),q,t);if(q.ek?.includes('kutu'))kutu(c,q.x-30,ayak(q)-330,1,!(b.telefonlar==='topla'&&d<1.2));
    if(q.ek?.includes('uyku'))for(let i=0;i<3;i++){const p=(t*.45+i/3+q.x*.01)%1;c.globalAlpha=Math.sin(p*3.14);yaz(c,'Z',q.x+70+p*60+Math.sin(p*9)*10,500-p*150,30+p*38,'#cfe3ff',{st:9});c.globalAlpha=1}};
  l.filter(e=>e[1].layer!=='front'&&!(b.mumYak&&e[0]==='nermin')).forEach(cz); // mumu yakan el onun, arkada ikinci kez görünmesin
  const B=l.find(e=>e[0]==='burak');if(O.grafik==='el'&&B){const x=B[1].x,y=668,s=b.cevir?-Math.cos(clamp((d-.15)/.45)*3.1416):(O.yuzu||-1);grafik(c,x,y,1,s);for(const m of[-1,1])if(Math.abs(s)>.5)for(let i=0;i<3;i++)shape(c,`rgb(${RES.burak_on_bas.ten||'240,176,130'})`,rr(x+m*158-17,y-28+i*19,34,19,9),4)}
  odaMasa(c,O,b,t);
  const sm=simitDurum(TL,t),smc=()=>{if(!sm)return;let{x,y}=sm,r=sm.m==='yuv'?t*9:sm.m==='dus'?t*4:0;if(sm.m==='kol'){const w=248*(1-door*.86);x=1824-w/2-100*w/248;y=618+Math.sin(t*9)*3;r=Math.sin(t*7)*.25}const kos=sm.m==='kos'||sm.m==='dur';simit(c,x,y,r,sm.s,kos||sm.m==='kol'?sm.b:0,t,kos||sm.m==='kol')};
  const kr=odaIsik(TL,b,t);if(kr<.3)smc();
  l.filter(e=>e[1].layer==='front').forEach(cz);
  if(b.telefonlar)[260,570,880,1190].forEach((X,i)=>{const p=clamp((d-.25-i*.28)/.42);if(p<=0||p>=1)return;const h=l.find(e=>e[0]==='hayri'),K=b.telefonlar==='topla'?[h[1].x-30,ayak(h[1])-390]:[430,740],[a,z]=b.telefonlar==='topla'?[[X,650],K]:[K,[X,790]];telefonCiz(c,lerp(a[0],z[0],p),lerp(a[1],z[1],p)-Math.sin(p*3.14)*230,p*9,1.5)});
  if(kr>.01){const y=O.yanik&&O.mum&&!(b.mumYak&&d<2.1);if(y){const[mx,my]=mumXY(O),f=1+Math.sin(t*13)*.02+Math.sin(t*23)*.015,g=c.createRadialGradient(mx,my-O.mum-20,10,mx,my-O.mum-20,1080*f);g.addColorStop(0,`rgba(255,180,80,${.22*kr})`);g.addColorStop(.3,`rgba(60,30,50,${.34*kr})`);g.addColorStop(.62,`rgba(18,16,52,${.72*kr})`);g.addColorStop(1,`rgba(6,8,34,${.95*kr})`);c.fillStyle=g}else c.fillStyle=`rgba(9,11,44,${.86*kr})`;c.fillRect(-420,-60,2400,1200);
    if(door>.03){c.save();c.globalCompositeOperation='screen';c.globalAlpha=Math.min(1,door*1.2)*kr;const w=248*(1-door*.86),g=c.createLinearGradient(0,268,0,1080);g.addColorStop(0,'#ffe9a8');g.addColorStop(.7,'#c79a55');g.addColorStop(1,'#33220a');c.fillStyle=g;c.beginPath();c.moveTo(1576,268);c.lineTo(1824-w,268);c.lineTo(1824-w,832);c.lineTo(1700,1080);c.lineTo(1330,1080);c.lineTo(1576,832);c.fill();c.restore()}}
  if(kr>=.3)smc();
}
function davet(c,b,t){ // Selin'in çıktısını aldığı toplantı daveti
  const d=t-b.t,g=c.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'#5b2a91');g.addColorStop(1,'#12397c');c.fillStyle=g;c.fillRect(0,0,1920,1080);
  const e=1-Math.pow(1-clamp(d/.35),3),z=1+.07*d/b.dur;c.save();c.translate(960,540+(1-e)*1000);c.rotate(-.025);c.scale(z,z);c.fillStyle='#0004';c.fillRect(-590,-410,1200,840);shape(c,'#fffdf6',rr(-600,-420,1200,840,6),7);
  shape(c,'#1557b0',rr(-600,-420,1200,120,[6,6,0,0]),7);yaz(c,'📅 TOPLANTI DAVETİ',0,-358,58);
  yaz(c,'Saat: 14.00    Kime: Herkes',-530,-240,44,'#555',{al:'left',w:700});['Beş dakika.','Önemli.','Rahatsız etmeyin.'].forEach((s,i)=>yaz(c,s,-530,-130+i*92,72,INK,{al:'left'}));
  c.strokeStyle='#bbb';c.lineWidth=4;c.beginPath();c.moveTo(-530,150);c.lineTo(530,150);c.stroke();yaz(c,'Gönderen:',-530,260,64,'#555',{al:'left',w:700});
  const p=clamp((d-b.dur*b.ac)/.18);if(p>0){const s=lerp(2.4,1,ease(p));c.translate(170,260);c.scale(s,s);c.rotate(-.03);shape(c,'#ffd21f',rr(-250,-78,500,156,16),7);yaz(c,'BURAK',0,4,112,'#d8232f',{st:14})}else{c.fillStyle='#bbb';c.beginPath();c.roundRect(-110,232,420,56,12);c.fill()}
  c.restore()}
const KAPAK2={tr:['5 DAKİKA','9 SAAT!','İMDAT!'],en:['5 MINUTES','9 HOURS!','HELP!'],de:['5 MINUTEN','9 STUNDEN!','HILFE!'],es:['5 MINUTOS','¡9 HORAS!','¡SOCORRO!'],b:['TOPLANTI','9. SAAT!','"5 dakika" demişti']};
function kapak2(c,dil='tr'){const[K1,K2,K3]=KAPAK2[dil],sig=(s,p)=>{c.font=`900 ${p}px Inter`;return Math.min(p,p*800/c.measureText(s).width)};
  c.setTransform(1,0,0,1,0,0);ZUM=.8;const g=c.createRadialGradient(1330,560,60,1330,560,1300);g.addColorStop(0,'#ffb443');g.addColorStop(.35,'#8a3b5e');g.addColorStop(1,'#120f38');c.fillStyle=g;c.fillRect(0,0,1920,1080);
  karakter(c,'rifat',1640,1790,2.2,BOS({poz:'kizgin',yonu:-1,lx:-.7}),1);karakter(c,'burak',1090,1840,2.3,BOS({poz:'panik',lx:.4,ek:['ter']}),1);
  c.save();c.translate(1400,1010);c.scale(3,3);tabakCiz(c,0,0,'yarim');mumCiz(c,0,-32,26,1,1.3);c.restore();
  c.save();c.translate(475,215);c.rotate(-.04);yaz(c,K1,0,0,sig(K1,152),'#fff',{st:42});if(dil!=='b'){c.strokeStyle=INK;c.lineCap='round';c.lineWidth=46;c.beginPath();c.moveTo(-380,35);c.lineTo(380,-35);c.stroke();c.strokeStyle='#e8232f';c.lineWidth=26;c.beginPath();c.moveTo(-380,35);c.lineTo(380,-35);c.stroke()}c.restore();
  yaz(c,K2,470,475,sig(K2,184),'#ffd21f',{st:50});c.save();c.translate(400,820);c.rotate(-.04);shape(c,'#d8232f',rr(-340,-80,680,160,34),9);yaz(c,dil==='b'?K3:K3+' 🕯️',0,3,dil==='b'?64:86);c.restore()}
