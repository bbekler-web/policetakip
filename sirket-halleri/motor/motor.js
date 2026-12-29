// Zaman çizelgesindeki herhangi bir anı çizer: ciz(ctx, TL, t)
function iz(TL){ // karakter başına anahtar kareler
  const keys={},simit=[],door=[{t:-9,v:0}],confetti=[],freeze=[];
  for(const b of TL.beats){
    for(const [id,ch] of Object.entries(b.set||{})){const arr=keys[id]??=[];const prev=arr.at(-1);
      const st={x:-400,on:false,layer:'back',poz:null,look:null,ek:null,snap:false,...(prev?{...prev,snap:false,kay:false,yon:0,hiz:0}:{}),...ch,t:b.t+(ch.at||0)};
      st.d=(ch.x!=null&&prev&&prev.on&&!ch.snap)?Math.max(.3,Math.abs(ch.x-prev.x)/(ch.v||430)):0;arr.push(st)}
    if(b.door!=null)door.push({t:b.t+(b.doorAt||0),v:b.door,d:b.doorD||.5});
    for(const [a,x,y,m,s,bb] of b.simit||[])simit.push({t:b.t+a,x,y,m,s,b:bb});
    if(b.confetti)confetti.push(b.t);if(b.freeze)freeze.push(b.t);
  }
  return{keys,simit,door,confetti,freeze};
}
function durum(TL,id,t,b){
  const ks=TL.iz.keys[id];if(!ks)return null;let cur=null,x,dy=0,rot=0,kafa=0,tabak=0,walk=0,pt=9;
  for(const k of ks){if(k.t>t+1e-6)break;
    if(!cur){x=k.x;dy=k.dy||0;rot=k.rot||0;kafa=k.kafa||0;tabak=k.tabak??0}else{
      const q=k.d?clamp((t-k.t)/k.d):1;x=lerp(x,k.x,k.d?ease(q)*.3+q*.7:1);walk=(k.d&&q<1&&!k.kay)?1:0;
      const p=k.snap?1:ease((t-k.t)/(k.hiz||.3));dy=lerp(dy,k.dy||0,p);rot=lerp(rot,k.rot||0,p);kafa=lerp(kafa,k.kafa||0,p);tabak=lerp(tabak,k.tabak??0,p)}
    if(!cur||k.poz!==cur.poz)pt=t-k.t;cur=k}
  if(!cur||!cur.on)return null;
  const konus=B=>B&&(B.say===id||B.koro?.includes(id));
  const bak=B=>{if(!B)return[0,0,0];const k=ks.filter(k=>k.t<=B.t+.01).at(-1)||cur;
    if(k.look==='cam')return[0,0,0];if(k.look==='down')return[.1,.9,0];if(k.look==='left')return[-1,0,-1];if(k.look==='right')return[1,0,1];
    const h=k.look&&TL.iz.keys[k.look]?k.look:konus(B)?(B.cam2?null:B.to):(B.say?(B.cam2?null:B.say):B.focus);
    if(!h||h===id)return[0,0,0];const hk=TL.iz.keys[h]?.filter(k=>k.t<=t).at(-1);if(!hk)return[0,0,0];const u=clamp((hk.x-x)/300,-1,1);return[u,0,Math.sign(u)]};
  const i=TL.beats.indexOf(b),a=bak(TL.beats[i-1]),z=bak(b),p=ease((t-b.t)/.2);
  let yonu=cur.yon||0;if(!yonu)for(let j=i;j>=0&&!yonu;j--){if(TL.beats[j].scene!==b.scene)break;yonu=bak(TL.beats[j])[2]}yonu=yonu||(x>1150?-1:1);
  if(walk)yonu=Math.sign(cur.x-x)||yonu;
  let open=0,kn=0,genis=.6;if(konus(b)&&b.env){const u=(t-b.t-b.pre)*TL.fps;if(u>=0&&u<b.env.length){const j=Math.floor(u);kn=1;open=lerp(b.env[j],b.env[j+1]||0,u-j);const m=b.text[Math.floor(u/b.env.length*b.text.length)]||'a',s=b.text.slice(Math.floor(u/b.env.length*b.text.length)).match(/[aeıioöuüAEIİOÖUÜ]/)?.[0]||m;genis='oöuüOÖUÜ'.includes(s)?.1:'eiEİ'.includes(s)?1:.7}}
  if(b.agiz?.[id]){open=b.agiz[id]*(.8+.2*Math.sin(t*12));kn=1}
  return{...cur,x,dy,rot,kafa,tabak,lx:lerp(a[0],z[0],p),ly:lerp(a[1],z[1],p),yonu,open,konus:kn,genis,walk,pt};
}
const ayak=q=>q.layer==='front'?1065:985, olcek=q=>q.layer==='front'?1.05:1;
function kameraHedef(TL,b,t){
  const c=b.cam||(b.say?b.say:null);if(!c||c==='genis')return{x:960,y:540,z:1};
  if(typeof c==='object')return c;
  const ids=c.split('+').map(s=>s.split('@')),yakin=ids[0][1]?+ids[0][1]:null;
  const qs=ids.map(([id])=>{const q=durum(TL,id,Math.max(t,b.t+.01),b);return q||{x:960,layer:'back'}});
  const mn=Math.min(...qs.map(q=>q.x)),mx=Math.max(...qs.map(q=>q.x)),k=1;
  const z=yakin||(ids.length>1?(TL.dikey?Math.min(1.5,(TL.tam?607:950)/(mx-mn+290)):Math.min(1.5,1920/(mx-mn+640))):1.72);
  const by=ayak(qs[0])+(qs[0].dy||0)-535*k*olcek(qs[0]);
  return{x:(mn+mx)/2,y:by+(z>2?20:95),z};
}
function kamera(TL,b,t){
  const i=TL.beats.indexOf(b);let k=kameraHedef(TL,b,t);
  if(b.glide&&i>0){const o=kameraHedef(TL,TL.beats[i-1],b.t),p=ease((t-b.t)/b.glide);k={x:lerp(o.x,k.x,p),y:lerp(o.y,k.y,p),z:lerp(o.z,k.z,p)}}
  // aynı plan sürüyorsa yavaş yaklaşma başa sarmaz
  const pl=x=>x&&!x.card&&!x.insert&&!x.push&&!x.glide?JSON.stringify(x.cam||x.say||'genis'):null;let a=i,z=i;if(pl(b)){while(pl(TL.beats[a-1])===pl(b))a--;while(pl(TL.beats[z+1])===pl(b))z++}
  const bas=TL.beats[a].t,sur=TL.beats[z].t+TL.beats[z].dur-bas;k={...k};k.z*=1+.035*(t-bas)/Math.max(sur,1.5)+(b.push||0)*ease((t-b.t)/b.dur);
  if(b.shake){const a=Math.exp(-(t-b.t)*4)*b.shake;k.x+=Math.sin(t*70)*a;k.y+=Math.cos(t*63)*a}
  if(TL.tam){if(b.dal)k.z*=lerp(b.dal,1,ease((t-b.t)/.4));k.z=Math.max(1,k.z);k.y-=62/k.z}
  const hw=(TL.tam?304:TL.dikey?470:960)/k.z,hh=540/k.z;k.x=clamp(k.x,hw-(TL.mekan&&k.z>1.2?300:0),1920-hw);k.y=clamp(k.y,hh,1080-hh);return k;
}
function ofisCiz(c,t){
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
  // bitki
  shape(c,'#b8543a',poly(1392,832,1382,742,1482,742,1472,832));for(let i=0;i<7;i++){const a=-1.57+(i-3)*.38+Math.sin(t*.9+i)*.015;c.save();c.translate(1432,744);c.rotate(a);shape(c,i%2?'#4f9d5d':'#3d8650',ell(66,0,66,16),4);c.restore()}
}
function kapi(c,door,yazi=1){let g;
  shape(c,'#a86c3c',rr(1558,250,284,584,6));c.fillStyle='#4a3550';c.fillRect(1576,268,248,564);if(door>.01){g=c.createLinearGradient(1576,0,1824,0);g.addColorStop(0,'#ffefb8');g.addColorStop(1,'#caa36a');c.fillStyle=g;c.fillRect(1576,268,248,564)}
  const w=248*(1-door*.86),sk=door*46;shape(c,'#cf8d50',poly(1824,268,1824-w,268-sk*.4,1824-w,832+sk*.5,1824,832));if(door<.6){const m=1824-w/2;c.save();c.translate(m,0);c.scale(w/248,1);shape(c,'#ffd75e',rr(-82,350,164,52,6),4);if(yazi)yaz(c,'ÇEKİNİZ',0,378,28,INK);else{c.fillStyle='#b8912f';for(let i=0;i<7;i++)c.fillRect(-58+i*17,370+(i%2)*3,12,13)}shape(c,'#b87840',rr(-88,470,176,300,6),4);shape(c,'#ffd75e',ell(-100,590,12,12),4);c.restore()}
  shape(c,'#2f9e4f',rr(1610,196,180,44,8),4);yaz(c,'ÇIKIŞ ➜',1700,219,25);
}
const ARKA={};
function ofis(c,t,door,b,z=1){
  if(!ARKA.n){for(const k of['n','f']){const o=document.createElement('canvas');o.width=2880;o.height=1620;const x=o.getContext('2d');if(k==='n'){x.scale(1.5,1.5);ofisCiz(x,3);const g=x.createRadialGradient(960,480,300,960,540,1200);g.addColorStop(0,'#fff0');g.addColorStop(1,'#3a1c1838');x.fillStyle=g;x.fillRect(0,0,1920,1080)}else{x.filter='blur(5px)';x.drawImage(ARKA.n,0,0)}ARKA[k]=o}}
  c.drawImage(z>1.35?ARKA.f:ARKA.n,0,0,1920,1080);kapi(c,door);
}
function masa(c,x,t,tip){
  c.save();c.translate(x,0);c.fillStyle='#0002';c.beginPath();c.ellipse(0,1046,230,18,0,0,7);c.fill();
  shape(c,'#8a5a36',rr(-190,812,380,226,6));shape(c,'#7a4d2c',rr(-172,832,150,190,4),4);shape(c,'#7a4d2c',rr(22,832,150,190,4),4);for(const X of[-97,97])shape(c,'#e6c15a',rr(X-20,850,40,10,5),3);
  shape(c,'#c98a52',rr(-222,784,444,32,8));
  // monitör arkası, sola kaydırılmış
  shape(c,'#c9ced8',rr(-198,770,76,14,4),4);shape(c,'#aab1bf',rr(-170,740,20,34,2),4);shape(c,'#dfe3ea',rr(-216,672,112,74,10));shape(c,'#b7bdc9',ell(-160,709,9,9),3);
  if(tip==='selin'){for(let i=0;i<5;i++)shape(c,i%2?'#fff':'#ffe9a8',rr(108+(i%2)*5,768-i*13,92,13,2),3)}
  if(tip==='burak'){shape(c,'#e4574c',rr(128,740,40,44,6),4);svg(c,'M168 750 Q190 760 168 772',null,5)}
  if(tip==='bos'){}
  c.restore();
}
function yazici(c,t){c.save();shape(c,'#e8ebf0',rr(760,600,400,190,16));shape(c,'#c9ced8',rr(800,560,320,50,8));shape(c,'#4a5060',rr(800,700,320,30,6));const p=(t*.5)%1;shape(c,'#fff',rr(830,716,260,30+p*90,2),4);shape(c,'#3bd16f',ell(1115,650,9,9),3);shape(c,'#5d6470',rr(1010,634,80,32,5),3);
  shape(c,'#b8783a',rr(500,560,170,220,6));c.fillStyle='#fff';c.fillRect(514,574,142,192);shape(c,'#e9b187',ell(585,655,40,46),4);svg(c,'M545 640 Q548 596 588 600 Q628 598 625 640 Q606 618 545 640 Z','#333',4);for(const X of[571,600])shape(c,INK,ell(X,655,4,5),1);svg(c,'M568 678 Q585 692 602 678',null,4);yaz(c,'KEMAL',585,735,25,INK);
  shape(c,'#d99a4e',ell(1290,772,50,16),4);svg(c,'M1268 768 L1262 750 M1300 766 L1312 752',null,4);c.restore()}

const RENK={'Burak':'#1557b0','Selin':'#5b2a91','Rıfat Bey':'#b3261e','Nermin Hanım':'#c2317f'};
function sohbet(c,b,t){
  const d=t-b.t,g=c.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'#12397c');g.addColorStop(1,b.kotu?'#8f1d2c':'#5b2a91');c.fillStyle=g;c.fillRect(0,0,1920,1080);
  c.save();c.translate(960,560);c.rotate(t*.05);c.fillStyle='#ffffff0d';for(let i=0;i<14;i++){c.rotate(Math.PI/7);c.beginPath();c.moveTo(0,0);c.lineTo(1500,-140);c.lineTo(1500,140);c.fill()}c.restore();
  const e=b.surer?1:1-Math.pow(1-clamp(d/.3),3),tt=b.titret?Math.sin(t*50)*7*Math.exp(-Math.max(0,d-.3)*2):0;c.save();c.translate(960+tt,540+(1-e)*900);c.rotate(-.02);const zz=1.08+.04*d/b.dur;c.scale(zz,zz);
  shape(c,'#1d1f29',rr(-420,-505,840,1120,64),8);c.beginPath();c.roundRect(-395,-480,790,1090,44);c.save();c.clip();c.fillStyle='#efe7dc';c.fillRect(-395,-480,790,1100);c.fillStyle='#1f7a68';c.fillRect(-395,-480,790,140);
  shape(c,'#ffd23c',ell(-325,-408,42,42),4);yaz(c,'🏢',-325,-406,42);yaz(c,'Şirket Ailesi',-262,-430,40,'#fff',{al:'left'});
  const dots='.'.repeat(1+Math.floor(d*3)%3);yaz(c,b.yazan?`${b.yazan} yazıyor${dots}`:'Rıfat Bey, Selin, Nermin, +43',-262,-380,28,b.yazan?'#ffe27a':'#d5efe8',{al:'left',w:600});
  let y=-312;for(const m of b.mesajlar||[]){const p=m.at?clamp((d-m.at)/.22):1;if(p<=0)continue;const n=m.s.length,bu=m.buyuk||34,H=62+n*(bu*1.36)+14,W=m.w||660;c.save();c.translate(-365,y);const q=1+Math.sin(p*3.14)*.07;c.scale(q*lerp(.6,1,p),q*lerp(.6,1,p));
    if(m.gul){shape(c,'#fff0f6',rr(0,0,W,330,22),4);yaz(c,m.k,26,32,28,RENK[m.k],{al:'left'});for(let i=0;i<16;i++){const a=rnd(i)*W,u=60+rnd(i+30)*230,s=Math.max(0,Math.sin(t*5+i*1.7))*17;c.fillStyle='#ffc400';c.beginPath();for(let k=0;k<8;k++){const r=k%2?s*.3:s;c.lineTo(a+Math.cos(k*.785)*r,u+Math.sin(k*.785)*r)}c.fill()}yaz(c,'🌹',W/2,140,130);yaz(c,m.s[0],W/2,262,58,'#c2317f',{st:10,stc:'#fff'});c.restore();y+=350;continue}
    shape(c,m.k==='Burak'?'#dff6c8':'#fff',rr(0,0,W,H,22),4);yaz(c,m.k,26,34,28,RENK[m.k]||INK,{al:'left'});m.s.forEach((l,i)=>{if(m.gizli){c.fillStyle='#6f7a68';let X=26;for(const w of l.split(' ')){c.beginPath();c.roundRect(X,62+i*46,w.length*18,28,8);c.fill();X+=w.length*18+14}}else yaz(c,l,26,62+bu*.62+i*bu*1.36,bu,INK,{al:'left',w:700})});c.restore();y+=H+18}
  if(b.yazan&&d>.2){shape(c,'#fff',rr(-365,y,190,78,30),4);for(let i=0;i<3;i++){c.fillStyle='#8b8b94';c.beginPath();c.arc(-318+i*48,y+40-Math.max(0,Math.sin(d*8-i*.8))*14,12,0,7);c.fill()}}
  if(b.sil){c.fillStyle='#0008';c.fillRect(-395,-480,790,1100);shape(c,'#fff',rr(-290,-80,580,400,28),6);yaz(c,'Mesaj silinsin mi?',0,-18,42,INK);const bas=d>.75;shape(c,'#eef0f4',rr(-250,36,500,88,18),4);yaz(c,'Herkesten sil',0,81,38,'#1f7a68');shape(c,bas?'#d8433f':'#eef0f4',rr(-250,146,500,88,18),4);yaz(c,'Benden sil',0,191,38,bas?'#fff':'#1f7a68');yaz(c,'Vazgeç',0,280,32,'#888',{w:600});const k=ease(d/.65);yaz(c,'👆',lerp(330,70,k),lerp(520,232,k)+(bas?0:22),120)}
  c.restore();c.restore();
  if(b.serit&&d>.3){const p=1+Math.sin(d*9)*.02;c.save();c.translate(960,b.dikey?760:950);if(b.dikey)c.scale(.8,.8);c.scale(p,p);c.rotate(.015);shape(c,'#d8232f',rr(-520,-66,1040,132,30),9);yaz(c,b.serit+dots,-455,2,72,'#fff',{al:'left'});c.restore()}
}
function logo(c,x,y,s,r=-.025){c.save();c.translate(x,y);c.scale(s,s);c.rotate(r);shape(c,'#0d2f6b',rr(-560,-92,1120,190,16),0);shape(c,'#1557b0',rr(-566,-102,1132,186,16),7);yaz(c,'ŞİRKET HALLERİ A.Ş.',0,-6,96,'#fff',{st:16,stc:'#0a2350'});c.rotate(-.012);shape(c,'#ffd21f',rr(-400,76,860,72,8),6);yaz(c,'İş hayatının komik gerçekleri!',30,113,44,INK,{w:800});c.restore()}
const BOS=(o={})=>({lx:0,ly:0,open:0,konus:0,genis:.6,walk:0,pt:9,yonu:1,...o});
function jenerik(c,TL,b,t,son){
  ZUM=.4;const d=(t-b.t)*(!son&&b.dur<3?2.5:1);const X=[270,615,960,1305,1650],id=['burak','selin','rifat','nermin','hayri'],bg=['#bcd9fb','#dcc8f5','#bcdcf8','#fbc9dc','#cfe6bf'],pz=['mutlu','parmak','notr','gulen','kahkaha'];
  if(!son){c.fillStyle='#f6f1ea';c.fillRect(0,0,1920,1080);
    id.forEach((k,i)=>{const p=1-Math.pow(1-clamp((d-.1-i*.1)/.3),3);c.save();c.translate(X[i],(i%2?-1:1)*1100*(1-p));shape(c,bg[i],rr(-164,20,328,1100,26),0);c.restore();const s=clamp((d-.55-i*.14)/.35),y=1-Math.pow(1-s,3);if(s>0){c.save();c.beginPath();c.rect(X[i]-200,0,400,1080);karakter(c,k,X[i],1205+(1-y)*800-Math.sin(s*3.14)*40,1.14,BOS({poz:pz[i],pt:d-.55-i*.14}),t);c.restore();
        const n=clamp((d-.9-i*.14)/.2);c.save();c.translate(X[i],1010);c.scale(n,n);c.rotate(i%2?.03:-.03);shape(c,KADRO[k].renk,rr(-150,-36,300,72,14),6);yaz(c,KADRO[k].ad.toLocaleUpperCase('tr'),0,2,36,'#fff');c.restore()}});
    const q=clamp((d-1.5)/.3);if(q>0)logo(c,960,150,lerp(2.2,1.18,1-Math.pow(1-q,3))*(1+Math.sin(clamp((d-1.8)/.3)*3.14)*.04));
    const r=clamp((d-2.3)/.25);if(r){c.save();c.translate(960,392);c.scale(r,r);shape(c,'#d8232f',rr(-470,-42,940,84,42),6);yaz(c,`${TL.no}. BÖLÜM: ${TL.baslik}`,0,3,42,'#fff');c.restore()}
  }else bitis(c,TL,d,t);
}
// YouTube bitiş ekranı: iki 16:9 video alanı ve bir abone dairesi boş bırakılır, etiketler bu alanların dışındadır
const BITIS={sol:[80,290,680,382.5],sag:[1160,290,680,382.5],abone:[960,470,140]};
function bitis(c,TL,d,t){
  const g=c.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'#1a63c4');g.addColorStop(1,'#0f2f6e');c.fillStyle=g;c.fillRect(0,0,1920,1080);
  c.save();c.translate(960,470);c.rotate(t*.04);c.fillStyle='#ffffff12';for(let i=0;i<18;i++){c.rotate(Math.PI/9);c.beginPath();c.moveTo(0,0);c.lineTo(1300,-110);c.lineTo(1300,110);c.fill()}c.restore();
  logo(c,960,92,.66);
  const pop=(x,y,g,f)=>{const p=clamp((d-g)/.35);if(p<.15)return;const s=ease(p)*(1+Math.sin(p*3.14)*.08);c.save();c.translate(x,y);c.scale(s,s);f();c.restore()};
  const kutu=([x,y,w,h],bas,renk,ic,g)=>pop(x+w/2,y+h/2,g,()=>{shape(c,'#0a2350',rr(-w/2-10,-h/2-10,w+20,h+20,16),0);shape(c,'#12397c',rr(-w/2,-h/2,w,h,8),0);yaz(c,ic,0,0,52,'#ffffff88');
    shape(c,renk,rr(-w/2-10,-h/2-78,w+20,64,14),6);let b=38;c.font=`900 ${b}px Inter`;const e=c.measureText(bas).width;if(e>w-30)b*=(w-30)/e;yaz(c,bas,0,-h/2-45,b,renk==='#ffd21f'?INK:'#fff')});
  kutu(BITIS.sol,'SIRADAKİ: '+TL.sonraki.toLocaleUpperCase('tr'),'#ffd21f','ÇOK YAKINDA',.45);kutu(BITIS.sag,'TÜM BÖLÜMLER','#5b2a91','ŞİRKET HALLERİ',.55);
  const [ax,ay,ar]=BITIS.abone;pop(ax,ay,.65,()=>{shape(c,'#fff',ell(0,0,ar+12,ar+12),6);shape(c,'#d8232f',ell(0,0,ar,ar),0);simit(c,0,4,.2,2,1,t)});
  pop(ax,ay+212,.75,()=>{const n=1+Math.max(0,Math.sin(t*5))*.04;c.scale(n,n);shape(c,'#d8232f',rr(-150,-36,300,72,36),6);yaz(c,'ABONE OL',0,2,42)});
  for(const [k,x,p,y,g] of [['selin',440,'parmak',1,.2],['burak',190,'mutlu',1,.1],['rifat',1452,'notr',1,.3],['hayri',1672,'basparmak',1,.4]]){const q=1-Math.pow(1-clamp((d-g)/.35),3);if(q>0)karakter(c,k,x,1405+(1-q)*500,1.02,BOS({poz:p,yonu:y,lx:x<960?.5:-.5,ly:-.5,pt:d-g}),t)}
  pop(962,850,.05,()=>{const v=1+Math.max(0,Math.sin(d*4))*.035;c.scale(v,v);shape(c,'#fff',rr(-345,-78,690,156,26),7);const w=TL.soru.split(' ');let n=1,en=1e9;for(let i=1;i<w.length;i++){const f=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length);if(f<en){en=f;n=i}}yaz(c,w.slice(0,n).join(' '),0,-28,44,INK);yaz(c,w.slice(n).join(' '),0,28,44,INK)});
  pop(962,962,.25,()=>{shape(c,'#ffd21f',rr(-190,-30,380,60,30),5);yaz(c,'Yorumlara yazın!',0,2,36,INK)});
  const u=d-2.2;if(u>0&&u<4)simit(c,560+u*215,1034,0,.72,1,t,1);
}
function ara(c,b,t){const d=t-b.t;c.fillStyle='#ffd21f';c.fillRect(0,0,1920,1080);c.save();c.translate(960,540);c.rotate(d*.15);c.fillStyle='#ffc000';for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(0,0);c.lineTo(1300,-160);c.lineTo(1300,160);c.fill()}c.restore();
  shape(c,'#fff',ell(960,360,190,190),14);c.save();c.translate(960,360);for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.fillStyle=INK;c.fillRect(-5,-172,10,24)}for(const [v,l,w] of [[9,140,11],[.75,95,16]]){c.save();c.rotate(d*v*(b.geri?-1:1));c.lineCap='round';c.lineWidth=w;c.strokeStyle=INK;c.beginPath();c.moveTo(0,20);c.lineTo(0,-l);c.stroke();c.restore()}c.restore();
  yaz(c,b.yazi,960,760,170,'#fff',{st:42});if(b.alt)yaz(c,b.alt,960,910,60,INK,{w:800})}
function konfeti(c,TL,t){for(const s of TL.iz.confetti){if(t<s)continue;const fr=TL.iz.freeze.find(f=>f>=s);const kes=TL.iz.freeze.length&&TL.iz.freeze[0]<t?TL.iz.freeze[0]:t;if(TL.konfetiBit&&t>TL.konfetiBit)return;const a=kes-s;
  for(let i=0;i<190;i++){const y=-120-rnd(i)*620+a*(250+rnd(i+50)*150),x=rnd(i+99)*1920+Math.sin(a*3+i)*32;if(y>1060)continue;c.save();c.translate(x,y);c.rotate(a*5*(rnd(i+7)-.5)+i);c.scale(1,Math.cos(a*7+i)*.7+.3);c.fillStyle=['#e4574c','#ffd75e','#3bb273','#4f86e8','#c667d6'][i%5];c.fillRect(-9,-6,18,12);c.restore()}}}
function simitDurum(TL,t){let a=null,z=null;for(const k of TL.iz.simit){if(k.t<=t)a=k;else{z=k;break}}if(!a||a.m==='yok')return null;const p=z&&z.t-a.t<4?clamp((t-a.t)/(z.t-a.t)):0;return{x:lerp(a.x,z?.x??a.x,p),y:a.m==='dus'?lerp(a.y,z.y,p*p):lerp(a.y,z?.y??a.y,p)-(a.m==='sek'?Math.sin(p*3.14)*90:0),s:lerp(a.s||1,z?.s||a.s||1,p),m:a.m,b:a.b||1}}
function sahne(c,TL,b,t){
  const k=kamera(TL,b,t);ZUM=k.z*OLCEK;let door=0;for(const e of TL.iz.door)if(e.t<=t)door=lerp(door,e.v,ease((t-e.t)/(e.d||.01)));
  if(b.insert==='yazici'){const d=t-b.t,z=1+.35*ease(d/b.dur);c.save();if(TL.tam){const p=ease((d-.7)/.6),q=1.1+.25*p;c.translate(960,540);c.scale(q,q);c.translate(-lerp(930,630,p),-560)}else if(TL.dikey){c.translate(960,540);c.scale(z*1.12,z*1.12);c.translate(-770,-600)}else{c.translate(860,640);c.scale(z,z);c.translate(-860,-640)}ofis(c,t,0,b);shape(c,'#8a5a36',rr(420,812,1000,280,6));shape(c,'#c98a52',rr(380,784,1080,36,8));c.translate(Math.sin(t*46)*2,0);yazici(c,t);c.fillStyle='#10204466';c.fillRect(-300,-200,2600,1600);const g=c.createRadialGradient(900,620,120,900,640,640);g.addColorStop(0,'#fff3c455');g.addColorStop(1,'#fff3c400');c.fillStyle=g;c.fillRect(0,0,1920,1080);c.restore();return}
  c.save();c.translate(960,540);c.scale(k.z,k.z);c.translate(-k.x,-k.y);if(TL.mekan==='toplanti')odaSahne(c,TL,b,t,k,door);else{ofis(c,t,door,b,k.z);
  const l=Object.keys(TL.iz.keys).map(id=>[id,durum(TL,id,t,b)]).filter(e=>e[1]),ciz1=([id,q])=>karakter(c,id,q.x,ayak(q),olcek(q),q,t);
  const arka=l.filter(e=>e[1].layer!=='front'),on=l.filter(e=>e[1].layer==='front'),sm=simitDurum(TL,t);
  const zipla=o=>{const e=TL.beats.find(o=>o.masaVur&&o.t<=t&&t<o.t+1.2);return e?Math.abs(Math.sin((t-e.t-.18)*13))*22*Math.exp(-(t-e.t)*4)*(t>e.t+.18):0};
  const ms=(x,n)=>{c.save();if(n==='selin')c.translate(0,-zipla());masa(c,x,t,n);c.restore()};
  const smc=()=>sm&&simit(c,sm.x,sm.y,sm.m==='yuv'||sm.m==='sek'?t*9:sm.m==='dus'?t*4:0,sm.s,sm.m==='kos'||sm.m==='dur'?sm.b:0,t,sm.m==='kos'||sm.m==='dur');
  if(sm&&sm.y<900&&sm.m==='kos')smc();
  if(b.cam2){arka.filter(e=>e[0]!==b.say).forEach(ciz1);ms(960,'burak');if(sm&&!(sm.y<900&&sm.m==='kos'))smc();on.filter(e=>e[0]!==b.say).forEach(ciz1);c.fillStyle=`rgba(22,16,48,${.52*ease((t-b.t)/.2)})`;c.fillRect(-50,-50,2020,1180);const e=l.find(e=>e[0]===b.say);if(e)ciz1(e);if(e&&e[1].layer!=='front')ms(420,'selin')}
  else{arka.forEach(ciz1);ms(420,'selin');ms(960,'burak');if(sm&&!(sm.y<900&&sm.m==='kos'))smc();on.forEach(ciz1)}
  konfeti(c,TL,t)}c.restore();
  const d=t-b.t;
  if(b.hiz){c.strokeStyle='#ffffffb0';for(let i=0;i<34;i++){const a=i/34*6.283+rnd(i+Math.floor(t*12))*.12,r=640+rnd(i*3+Math.floor(t*12))*260;c.lineWidth=5+rnd(i)*13;c.beginPath();c.moveTo(960+Math.cos(a)*r,540+Math.sin(a)*r*.7);c.lineTo(960+Math.cos(a)*1400,540+Math.sin(a)*1000);c.stroke()}}
  if(b.simsek){const f=[.1,.16,.42].some(q=>d>q&&d<q+.07);c.fillStyle=f?'#ffffffcc':`rgba(12,16,60,${.62*clamp(d/.1)*(1-ease((d-b.dur+.3)/.3))})`;c.fillRect(0,0,1920,1080)}
  if(b.isim){const K=KADRO[b.isim],p=ease((d-.1)/.25)*(1-ease((d-b.dur+.25)/.25));c.save();if(TL.dikey)c.translate(430-1100*(1-p),-835);else c.translate(b.isimSag?1220+760*(1-p):-760*(1-p),0);c.rotate(-.012);shape(c,K.renk,rr(70,880,560,126,18),7);c.fillStyle='#ffd21f';c.fillRect(74,898,16,90);yaz(c,K.ad,118,922,54,'#fff',{al:'left'});yaz(c,K.unvan,118,972,32,'#ffe27a',{al:'left',w:700});c.restore()}
  if(b.yazi){const p=ease((d-(b.yaziAt||.1))/.18);c.save();c.translate(960,930);c.scale(p,p);c.rotate(-.02);yaz(c,b.yazi,(b.yaziX||960)-960,(b.yaziY||930)-930,b.yaziBoy||92,'#ffd21f',{st:26});c.restore()}
}
// Shorts: 1080x1920; üstte başlık, ortada sahne (y 250-1470), altta YouTube düğmelerine ayrılan alan
function altyazi(c,b,t,TL={}){
  if(!b.say||!b.env)return;const u=(t-b.t-b.pre)/(b.env.length/25);if(u<0||u>1.02)return;
  const P=[];for(const w of b.text.split(' ')){const l=P.at(-1);if(l&&(l+' '+w).length<=17&&!/[.!?]$/.test(l))P[P.length-1]+=' '+w;else P.push(w)}
  const n=P.reduce((a,p)=>a+p.length+3,0);let a=0,i=0;for(;i<P.length-1;i++){if(a+P[i].length+3>u*n)break;a+=P[i].length+3}
  const p=clamp((u-a/n)*b.env.length/25/.12),q=.8+.2*ease(p)+Math.sin(p*3.14)*.06;c.save();c.translate(TL.tam?540:510,b.altY||(TL.tam&&b.say==='hayri'?1540:1375));c.scale(q,q);yaz(c,P[i].toLocaleUpperCase('tr'),0,0,82,i%2?'#ffd21f':'#fff',{st:24});c.restore()}
function dikeySon(c,TL,d,t){
  if(TL.hizli)d=d*2.2+.12;const [A,B]=TL.sonKadro||[['rifat','gozluk'],['burak','panik']];
  const g=c.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#1a63c4');g.addColorStop(1,'#8f1d2c');c.fillStyle=g;c.fillRect(0,0,1080,1920);
  c.save();c.translate(540,800);c.rotate(t*.06);c.fillStyle='#ffffff14';for(let i=0;i<14;i++){c.rotate(Math.PI/7);c.beginPath();c.moveTo(0,0);c.lineTo(1500,-150);c.lineTo(1500,150);c.fill()}c.restore();
  logo(c,540,150,.8);const pop=(y,g,f)=>{const p=clamp((d-g)/.3);if(p<.15)return;const s=ease(p)*(1+Math.sin(p*3.14)*.1);c.save();c.translate(540,y);c.scale(s,s);f();c.restore()};
  ZUM=.8;karakter(c,A[0],A[0]==='rifat'?690:740,2010,A[0]==='rifat'?2.05:1.8,BOS({poz:A[1],pt:d,lx:-.4}),t);karakter(c,B[0],250,2010,1.75,BOS({poz:B[1],pt:d,lx:.6,ek:B[0]==='burak'?['ter']:null}),t);
  TL.soru.split('|').forEach((x,i)=>pop(395+i*135,.15+i*.15,()=>yaz(c,x,0,0,Math.min(i?138:92,(i?1380:1500)/x.length),i?'#ffd21f':'#fff',{st:34})));
  pop(1390,.7,()=>{const n=1+Math.max(0,Math.sin(t*5))*.04;c.scale(n,n);shape(c,'#d8232f',rr(-440,-66,880,132,40),9);yaz(c,TL.cagri||'CEVABI TAM BÖLÜMDE',0,3,Math.min(70,1260/(TL.cagri||'CEVABI TAM BÖLÜMDE').length))})}
// tam ekran Shorts: bant ve logo yok, tek satır büyük başlık
function tamCiz(c,TL,b,t){
  const ek=b.insert&&b.insert!=='yazici',S=ek?1220/1080:1920/1080;c.fillStyle='#12397c';c.fillRect(0,0,1080,1920);
  c.save();c.translate(540-960*S,ek?350:0);c.scale(S,S);if(ek){b.dikey=true;sohbet(c,b,t)}else sahne(c,TL,b,t);c.restore();
  if(b!==TL.beats[0])return altyazi(c,b,t,TL); // başlık yalnızca ilk planda
  const g=c.createLinearGradient(0,0,0,520);g.addColorStop(0,'#0b1430b0');g.addColorStop(1,'#0b143000');c.fillStyle=g;c.fillRect(0,0,1080,520);
  TL.baslik.forEach((x,i)=>{c.font='900 100px Inter';yaz(c,x,540,170+i*130,Math.min(i?150:104,100*880/c.measureText(x).width),i?'#ffd21f':'#fff',{st:26})});altyazi(c,b,t,TL)}
function dikeyCiz(c,TL,t){
  const b=TL.beats.findLast(b=>b.t<=t+1e-6)||TL.beats[0],S=1220/1080;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  if(b.card==='son'){dikeySon(c,TL,t-b.t,t);return}
  if(TL.tam)return tamCiz(c,TL,b,t);
  c.fillStyle='#12397c';c.fillRect(0,0,1080,1920);c.save();c.beginPath();c.rect(0,250,1080,1220);c.clip();c.translate(540-960*S,250);c.scale(S,S);
  if(b.insert&&b.insert!=='yazici'){b.dikey=true;sohbet(c,b,t)}else sahne(c,TL,b,t);c.restore();
  c.fillStyle='#ffd21f';c.fillRect(0,242,1080,10);c.fillRect(0,1468,1080,10);TL.baslik.forEach((x,i)=>{c.font='900 76px Inter';const m=Math.min(70,76*900/c.measureText(x).width);yaz(c,x,540,106+i*82,m,i?'#ffd21f':'#fff',{st:14})});
  logo(c,500,1590,.72);altyazi(c,b,t,TL)}
function ciz(c,TL,t){
  if(TL.dikey){TL.iz??=iz(TL);return dikeyCiz(c,TL,t)}
  TL.iz??=iz(TL);let b=TL.beats.findLast(b=>b.t<=t+1e-6)||TL.beats[0];
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  if(b.card==='ara')ara(c,b,t);else if(b.card==='jenerik')jenerik(c,TL,b,t,false);else if(b.card==='son')jenerik(c,TL,b,t,true);
  else if(b.insert==='davet')davet(c,b,t);else if(b.insert&&b.insert!=='yazici')sohbet(c,b,t);else sahne(c,TL,b,t);
  // sahne geçişi: çapraz perde
  for(const o of TL.beats)if(o.gecis&&Math.abs(t-o.t)<.32){const p=(t-o.t)/.32;c.fillStyle='#1557b0';c.beginPath();const x=p*2700;c.moveTo(x-250,0);c.lineTo(x+2350,0);c.lineTo(x+2050,1080);c.lineTo(x-550,1080);c.fill();c.fillStyle='#ffd21f';c.beginPath();c.moveTo(x-330,0);c.lineTo(x-250,0);c.lineTo(x-550,1080);c.lineTo(x-630,1080);c.fill()}
  if(t<.25){c.fillStyle=`rgba(0,0,0,${1-t/.25})`;c.fillRect(0,0,1920,1080)}
  if(t>TL.sure-.6){c.fillStyle=`rgba(0,0,0,${clamp((t-TL.sure+.6)/.6)})`;c.fillRect(0,0,1920,1080)}
}
function kapak(c,TL){ // YouTube küçük resmi
  if(TL.no===2)return kapak2(c,TL.dil);
  if(TL.kapak)return kapakDeneme(c,TL.kapak);
  c.setTransform(1,0,0,1,0,0);ZUM=.8;const g=c.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'#12397c');g.addColorStop(1,'#d8232f');c.fillStyle=g;c.fillRect(0,0,1920,1080);
  c.save();c.translate(1330,520);c.fillStyle='#ffffff16';for(let i=0;i<14;i++){c.rotate(Math.PI/7);c.beginPath();c.moveTo(0,0);c.lineTo(1900,-160);c.lineTo(1900,160);c.fill()}c.restore();
  karakter(c,'rifat',1560,1790,2.35,BOS({poz:'kizgin',yonu:-1,lx:-.7}),1);karakter(c,'burak',1010,1840,2.3,BOS({poz:'panik',lx:.6,ek:['ter']}),1);
  yaz(c,'YANLIŞ',385,170,180,'#ffd21f',{st:44});yaz(c,'GRUBA',385,355,180,'#fff',{st:44});yaz(c,'ATTI!',385,540,180,'#fff',{st:44});
  c.save();c.translate(425,800);c.rotate(-.04);shape(c,'#fff',rr(-380,-85,760,170,36),9);yaz(c,'Rıfat Bey yazıyor...',0,2,64,'#1f7a68');c.restore();
}
