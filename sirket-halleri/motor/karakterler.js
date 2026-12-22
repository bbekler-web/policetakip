// Sabit kadro: görünüm burada tanımlanır, bütün bölümler aynı tanımı kullanır.
const INK = '#2b2233';
const KADRO = {
  rifat:  { ad:'Rıfat Bey', unvan:'Patron', skin:'#eeb28c', w:236, s:1.0, rx:104, ry:100, top:'#2d3f6b', topDark:'#22315a', shirt:'#fff', tie:'#c8343c', leg:'#22315a', hair:'#8b8b94', suit:true },
  selin:  { ad:'Selin', unvan:'Muhasebe', skin:'#f6c9a4', w:158, s:.93, rx:88, ry:96, top:'#efb02e', topDark:'#cf9019', shirt:'#fff7e6', leg:'#39405e', hair:'#46271f' },
  burak:  { ad:'Burak', unvan:'Satış', skin:'#e9b187', w:180, s:1.04, rx:86, ry:102, top:'#79bde8', topDark:'#5aa0cf', shirt:'#fff', tie:'#ee7430', leg:'#4a4a55', hair:'#5f3718' },
  nermin: { ad:'Nermin Hanım', unvan:'İnsan Kaynakları', skin:'#f7d0b4', w:190, s:.94, rx:94, ry:95, top:'#9a6cc0', topDark:'#7d50a3', shirt:'#fbeef8', leg:'#553a70', hair:'#b0492c' },
  hayri:  { ad:'Hayri Abi', unvan:'Çaycı', skin:'#dca27a', w:184, s:.95, rx:90, ry:98, top:'#9c2f3f', topDark:'#7c2231', shirt:'#fff', leg:'#3a3a44', hair:'#dcdce2' },
};
const POZ = { // sol el x,y  sağ el x,y (ayak ortasına göre)
  idle:[-112,-225,112,-225], phone:[-112,-225,62,-385], hips:[-92,-268,92,-268], point:[-112,-225,235,-425],
  pointL:[-235,-425,112,-225], shrug:[-215,-420,215,-420], face:[-112,-225,104,-552], cheer:[-165,-660,165,-660],
  tray:[-72,-330,72,-330], cross:[48,-345,-48,-355], stop:[-178,-500,178,-500], simit:[-112,-225,92,-395], pray:[-14,-375,14,-375],
};
const MIMIK = { // kaş eğimi, kaş yüksekliği, göz açıklığı, bebek boyu, ağız kıvrımı, ağız eni
  notr:[0,0,1,1,.15,1], mutlu:[.05,6,.9,1.1,1,1.15], endise:[.45,8,1.1,.85,-.6,.85], sok:[.25,24,1.38,.6,-.3,.6],
  kizgin:[-.5,-8,.78,.9,-.8,1], ukala:[-.18,8,.7,1,.75,.85], uzgun:[.5,2,.75,1.1,-1,.9], donuk:[0,-4,.6,1,-.1,.8],
};
const lerp=(a,b,p)=>a+(b-a)*p, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=p=>{p=clamp(p);return p*p*(3-2*p)};
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};

function shape(c,fill,path,lw=5){c.beginPath();path(c);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke()}}
const ell=(x,y,rx,ry,r=0)=>c=>c.ellipse(x,y,Math.max(rx,.1),Math.max(ry,.1),r,0,7);
const rr=(x,y,w,h,r)=>c=>c.roundRect(x,y,w,h,r);
const poly=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()};
const curve=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3])};
const svg=(c,d,fill,lw=5)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke(p)}};

function kol(c,sx,sy,hx,hy,side,renk,skin,kisa){
  const a=112,b=108;let dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy);const m=a+b-2;
  if(d>m){dx*=m/d;dy*=m/d;d=m;hx=sx+dx;hy=sy+dy}
  const al=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),th=Math.atan2(dy,dx)+al*side*(1-2*Math.max(ease((-side*(hx-sx)-45)/55)*ease((hy+590)/60),ease((-470-hy)/50)*(1-ease((-side*(hx-sx)-40)/35)))); // yana açılan kolda dirsek aşağı bakar
  const ex=sx+Math.cos(th)*a,ey=sy+Math.sin(th)*a;
  const seg=(col,w)=>{c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.lineTo(hx,hy);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
  shape(c,skin,ell(hx,hy,25,25));
  c.save();const g=.86;const cx=lerp(ex,hx,g),cy=lerp(ey,hy,g);
  const s2=(col,w)=>{c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.lineTo(cx,cy);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
  s2(INK,56);s2(renk,46);c.restore();
  // el, kolun üstünde
  shape(c,skin,ell(lerp(ex,hx,1.08),lerp(ey,hy,1.08),24,24));
  return [lerp(ex,hx,1.08),lerp(ey,hy,1.08)];
}
function nesne(c,p,x,y){
  if(p==='phone'){c.save();c.translate(x,y-22);c.rotate(-.12);shape(c,'#22242e',rr(-22,-40,44,80,8));c.fillStyle='#9fe3ff';c.fillRect(-16,-32,32,60);c.restore()}
  if(p==='simit')simit(c,x+4,y-34,0);
  if(p==='file'){shape(c,'#d9a441',rr(x-85,y-110,170,130,8));for(let i=0;i<5;i++){c.fillStyle=i%2?'#fff':'#ece6d8';c.fillRect(x-78,y-126+i*4,156,4)}shape(c,'#fff',rr(x-52,y-72,104,44,4),3);yaz(c,'ZAM SÖZLERİ',x,y-50,12,'#c8343c')}
}
function simit(c,x,y,r){c.save();c.translate(x,y);c.rotate(r);for(const [w,k] of [[34,INK],[25,'#c67a2e']]){c.beginPath();c.arc(0,0,34,0,7);c.lineWidth=w;c.strokeStyle=k;c.stroke()}c.fillStyle='#ffe9b8';for(let i=0;i<18;i++){const a=i*.35+.1*rnd(i),q=28+rnd(i+9)*12;c.beginPath();c.ellipse(Math.cos(a)*q,Math.sin(a)*q,3.6,2,a,0,7);c.fill()}c.restore()}
function ortaNesne(c,p,x,y,t){
  if(p==='cay'){shape(c,'#c9ced8',ell(x,y,125,20));for(const k of [-68,0,68]){const X=x+k;svg(c,`M${X-20} ${y-66} Q${X-10} ${y-38} ${X-18} ${y-12} Q${X} ${y-2} ${X+18} ${y-12} Q${X+10} ${y-38} ${X+20} ${y-66} Z`,'#c4401c',4);c.fillStyle='#ffffff99';c.fillRect(X-17,y-64,34,9);c.strokeStyle='#ffffffaa';c.lineWidth=5;c.beginPath();for(let i=0;i<8;i++)c.lineTo(X+Math.sin(t*3+i*.8+k)*6,y-76-i*7);c.stroke()}}
  if(p==='kurabiye'){for(const [a,b] of [[-48,-16],[0,-18],[48,-16],[-24,-40],[24,-40],[0,-62]]){shape(c,'#d99a4e',ell(x+a,y+b,31,18),4);c.fillStyle='#5a3216';for(let i=0;i<4;i++){c.beginPath();c.arc(x+a-14+i*9,y+b-5+(i%2)*8,3.5,0,7);c.fill()}}shape(c,'#fff',ell(x,y+4,118,17))}
}
function yaz(c,s,x,y,size,col='#fff',o={}){c.font=`${o.w||900} ${size}px Inter,"Noto Color Emoji",sans-serif`;c.textAlign=o.al||'center';c.textBaseline=o.bl||'middle';if(o.st){c.lineJoin='round';c.strokeStyle=o.stc||INK;c.lineWidth=o.st;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}

// q: {hands[4], face[6], lx, ly, open, talk, prop, walk, tilt}
function karakter(c,id,x,y,sc,q,t){
  const K=KADRO[id],seed=id.charCodeAt(0)+id.length*7,W=K.w,k=K.s*sc;
  c.save();c.translate(x,y);c.scale(k,k);
  c.fillStyle='#0002';c.beginPath();c.ellipse(0,4,W*.62,18,0,0,7);c.fill();
  const adim=Math.sin(t*13)*q.walk,nefes=Math.sin(t*2.1+seed)*2.4;
  for(const s of [-1,1]){const lx=s*W*.24,up=Math.max(0,s*adim)*34;
    shape(c,K.leg,rr(lx-W*.2,-250,W*.4,238-up,12));shape(c,'#241d2b',curve(lx-34,-up,lx-34,-32-up,lx,-32-up,lx+46*s+(s>0?0:0),-32-up,lx+(s>0?48:34),-up));c.beginPath();c.moveTo(lx-34,-up);c.lineTo(lx+48,-up);c.stroke()}
  c.translate(0,-Math.abs(adim)*10+nefes);c.rotate((q.tilt||0)*.05);
  const H=W/2,ust=-455;
  if(id==='selin'){svg(c,`M-84 -600 Q-128 -500 -96 -432 Q0 -400 96 -432 Q128 -500 84 -600 Z`,K.hair)}
  // gövde
  svg(c,`M${-H*.8} ${ust+16} Q0 ${ust-22} ${H*.8} ${ust+16} Q${H+6} ${ust+40} ${H*(K.suit?1.12:1)} -330 L${H*.95} -225 Q0 -205 ${-H*.95} -225 L${-H*(K.suit?1.12:1)} -330 Q${-H-6} ${ust+40} ${-H*.8} ${ust+16} Z`,id==='hayri'?K.shirt:K.top);
  if(K.suit){svg(c,`M-46 ${ust+2} L0 -300 L46 ${ust+2} Z`,'#fff',4);svg(c,`M-13 ${ust+12} L13 ${ust+12} L20 -335 L0 -308 L-20 -335 Z`,K.tie,4);svg(c,`M-48 ${ust+2} L-72 -390 L-44 -378 L0 -298 L44 -378 L72 -390 L48 ${ust+2}`,null);svg(c,`M0 -298 L0 -214`,null,4);for(const b of[-272,-244]){c.fillStyle='#e6c15a';c.beginPath();c.arc(13,b,6,0,7);c.fill()}svg(c,'M58 -352 L88 -352 L80 -374 L73 -360 L64 -376 Z','#fff',3)}
  if(id==='burak'){svg(c,`M-40 ${ust+4} L0 -415 L40 ${ust+4}`,'#fff',4);svg(c,`M-4 -428 L16 -428 L26 -318 L10 -292 L-6 -318 Z`,K.tie,4);svg(c,'M46 -372 L78 -372 L78 -338 L46 -338 Z',K.topDark,3);svg(c,'M54 -386 L54 -360',null,5)}
  if(id==='selin'){svg(c,`M-34 ${ust+2} Q0 -400 34 ${ust+2} Z`,K.shirt,4);svg(c,`M-52 ${ust+6} L-20 -330 L-20 -215 M52 ${ust+6} L20 -330 L20 -215`,null,4);svg(c,'M-20 -330 L0 -405 L20 -330 L20 -214 L-20 -214 Z',K.shirt,4)}
  if(id==='nermin'){svg(c,`M-40 ${ust+4} Q0 -380 40 ${ust+4} Z`,K.shirt,4);for(let i=-4;i<=4;i++){shape(c,'#fffdf5',ell(i*10,-424+(16-i*i)*1.1,6.5,6.5),2.5)}svg(c,'M0 -402 L0 -214',null,4);for(const b of[-370,-325,-280,-240]){c.fillStyle='#fbeef8';c.beginPath();c.arc(12,b,5,0,7);c.fill()}shape(c,'#ffd75e',rr(46,-376,44,26,4),3)}
  if(id==='hayri'){svg(c,`M${-H*.72} ${ust+12} L-28 ${ust+2} L0 -350 L28 ${ust+2} L${H*.72} ${ust+12} L${H*.93} -226 Q0 -206 ${-H*.93} -226 Z`,K.top);svg(c,'M0 -350 L0 -214',null,4);for(const b of[-325,-285,-245]){c.fillStyle='#e6c15a';c.beginPath();c.arc(12,b,5,0,7);c.fill()}}
  // boyun
  svg(c,`M-26 -490 L-28 -446 Q0 -424 28 -446 L26 -490 Z`,K.skin,4);
  // baş
  c.save();c.translate(0,-478);c.rotate((q.tilt||0)*.09+Math.sin(t*1.3+seed)*.012+q.open*.02);c.translate(0,-82-q.open*5);
  kafa(c,id,K,q,t,seed);c.restore();
  // kollar
  const g=q.talk*16,h=q.hands,kc=id==='hayri'?K.shirt:K.top;
  const L=kol(c,-H*.86,ust+44,h[0]+Math.sin(t*5.3)*g,h[1]+Math.sin(t*4.1+1)*g,1,kc,K.skin);
  if(q.prop==='cay'||q.prop==='kurabiye')ortaNesne(c,q.prop,0,h[1]-8,t);
  const sx=h[2]+Math.sin(t*4.7+2)*g,sy=h[3]+Math.sin(t*5.9)*g;
  if(q.prop&&q.prop!=='cay'&&q.prop!=='kurabiye'&&q.prop!=='file')nesne(c,q.prop,sx,sy);
  if(q.prop==='file')nesne(c,'file',0,h[3]+20);
  kol(c,H*.86,ust+44,sx,sy,-1,kc,K.skin);
  if(id==='hayri')svg(c,`M-78 ${ust+4} Q-52 ${ust-8} -34 ${ust+4} L-40 -330 L-84 -330 Z`,'#f3f6fa',4),svg(c,'M-82 -346 L-41 -346 M-81 -358 L-41 -358',null,3);
  c.restore();
}
function kafa(c,id,K,q,t,seed){
  const rx=K.rx,ry=K.ry,fx=q.lx*24,fy=q.ly*12,f=q.face;
  if(id==='nermin'){shape(c,K.hair,ell(-fx*.5,-ry-24,46,40));svg(c,`M-${rx+12} 10 Q-${rx+22} -118 0 -122 Q${rx+22} -118 ${rx+12} 10 Q${rx} 46 ${rx-22} 40 L-${rx-22} 40 Q-${rx} 46 -${rx+12} 10 Z`,K.hair)}
  if(id==='rifat'){for(const s of[-1,1])shape(c,K.hair,ell(s*(rx-4),-14,24,42))}
  if(id==='hayri'){for(const s of[-1,1])shape(c,K.hair,ell(s*(rx-6),-18,20,38))}
  for(const s of[-1,1])if(id!=='selin'){shape(c,K.skin,ell(s*(rx+2)-fx*.25,8,17,23))}
  if(id==='nermin')for(const s of[-1,1])shape(c,'#ffd75e',ell(s*(rx+5)-fx*.25,38,8,8),3);
  const cene=id==='rifat'?1.0:id==='burak'?.82:.8;
  svg(c,`M${-rx} -10 C${-rx} ${-ry*1.28} ${rx} ${-ry*1.28} ${rx} -10 C${rx} ${ry*.62} ${rx*cene*.62} ${ry} 0 ${ry} C${-rx*cene*.62} ${ry} ${-rx} ${ry*.62} ${-rx} -10 Z`,K.skin);
  if(id==='burak'){c.fillStyle='#8a5a3a30';c.beginPath();c.ellipse(fx*.5,58,56,34,0,0,7);c.fill()}
  c.save();c.translate(fx,fy);
  // yanak
  c.fillStyle='#ef6f6a'+(id==='nermin'||id==='selin'?'55':'30');for(const s of[-1,1]){c.beginPath();c.ellipse(s*52,30,17,11,0,0,7);c.fill()}
  // gözler
  const kp=(t*.27+seed*.37)%1,bl=kp<.035?Math.abs(kp/.0175-1):1,eo=f[2]*bl;
  for(const s of[-1,1]){const X=s*35,Y=-8;
    if(eo<.18){svg(c,`M${X-20} ${Y} Q${X} ${Y+8} ${X+20} ${Y}`,null,5)}
    else{c.save();shape(c,'#fff',ell(X,Y,21,25*eo),4.5);c.beginPath();c.ellipse(X,Y,19,23*eo,0,0,7);c.clip();const px=X+q.lx*9,py=Y+q.ly*9;c.fillStyle=INK;c.beginPath();c.arc(px,py,11*f[3],0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(px+4,py-4,3.6*f[3],0,7);c.fill();c.restore();
      if(id==='selin'||id==='nermin')svg(c,`M${X+s*17} ${Y-13*eo} L${X+s*29} ${Y-19*eo}`,null,5)}
    // kaş
    c.save();c.translate(X,-46-f[1]);c.rotate(s*f[0]);const kw=id==='rifat'||id==='hayri'?12:id==='burak'?10:7;c.beginPath();c.moveTo(-20,2);c.quadraticCurveTo(0,-7,20,2);c.lineCap='round';c.lineWidth=kw;c.strokeStyle=id==='rifat'?'#6d6d78':id==='hayri'?'#b9b9c4':K.hair;c.stroke();c.restore()}
  if(id==='selin'){for(const s of[-1,1])shape(c,'#ffffff18',ell(s*35,-7,31,31),5);svg(c,'M-5 -9 Q0 -14 5 -9',null,5)}
  // burun
  const nb=id==='rifat'?1.35:id==='hayri'?1.25:1;shape(c,K.skin,c=>{c.moveTo(-9*nb,18);c.quadraticCurveTo(-13*nb,34*nb,2,34*nb);c.quadraticCurveTo(14*nb,33*nb,9*nb,17)},4.5);
  // ağız
  const my=id==='rifat'||id==='hayri'?64:60,mw=27*f[5]*(1-.18*q.open),cv=f[4]*11,o=q.open*27;
  if(o<2.5)svg(c,`M${-mw} ${my-cv*.5} Q0 ${my+cv} ${mw} ${my-cv*.5}`,null,5.5);
  else{const p=new Path2D(`M${-mw} ${my-cv*.4} Q0 ${my-4+cv*.3} ${mw} ${my-cv*.4} Q${mw*.9} ${my+o*1.15} 0 ${my+o*1.2} Q${-mw*.9} ${my+o*1.15} ${-mw} ${my-cv*.4} Z`);c.fillStyle='#6b1f2b';c.fill(p);c.save();c.clip(p);c.fillStyle='#fff';c.fillRect(-mw,my-14,mw*2,18);c.fillStyle='#e8787c';c.beginPath();c.ellipse(0,my+o*1.15,mw*.6,o*.45,0,0,7);c.fill();c.restore();c.strokeStyle=INK;c.lineWidth=5;c.stroke(p)}
  if(id==='rifat')svg(c,`M0 40 Q-30 34 -56 58 Q-30 66 0 55 Q30 66 56 58 Q30 34 0 40 Z`,'#77777f',4);
  if(id==='hayri')svg(c,`M0 42 Q-26 36 -46 54 Q-24 59 0 53 Q24 59 46 54 Q26 36 0 42 Z`,'#e6e6ec',4);
  if(q.ter){c.fillStyle='#7ed0f5';for(let i=0;i<3;i++){const p=(t*.8+i*.33)%1,X=(i%2?-1:1)*(74-i*4),Y=-60+p*90;c.globalAlpha=1-p;c.beginPath();c.moveTo(X,Y-13);c.quadraticCurveTo(X+10,Y+6,X,Y+8);c.quadraticCurveTo(X-10,Y+6,X,Y-13);c.fill()}c.globalAlpha=1}
  c.restore();
  // saç
  const p=fx*.45;
  if(id==='rifat'){svg(c,`M-30 -112 Q-10 -132 10 -113 M-8 -116 Q14 -134 32 -110`,null,4)}
  if(id==='selin')svg(c,`M-${rx+8} 44 Q-${rx+24} -122 0 -124 Q${rx+24} -122 ${rx+8} 44 Q${rx-10} 20 ${rx-8} -30 Q${50+p} -48 ${34+p} -78 Q${-10+p} -44 -${rx-10} -40 Q-${rx-8} 20 -${rx+8} 44 Z`,K.hair);
  if(id==='burak')svg(c,`M-${rx+3} -4 Q-${rx+14} -66 -72 -92 Q-66 -142 -12 -134 Q14 -162 58 -138 Q50 -128 62 -122 Q104 -98 ${rx+3} -4 Q${rx-8} -30 ${rx-14} -58 Q30 -66 ${-4+p} -86 Q-40 -56 -${rx-14} -58 Q-${rx-8} -30 -${rx+3} -4 Z`,K.hair);
  if(id==='nermin')svg(c,`M-${rx+4} 0 Q-${rx+12} -108 0 -112 Q${rx+12} -108 ${rx+4} 0 Q${rx-10} -58 ${p-14} -80 Q-${rx-22} -58 -${rx+4} 0 Z`,K.hair);
  if(id==='hayri'){svg(c,`M-${rx+6} -44 Q-${rx} -128 0 -130 Q${rx} -128 ${rx+6} -44 Q0 -72 -${rx+6} -44 Z`,'#5d6470');svg(c,`M-${rx-8+0} -50 Q${p} -88 ${rx-8} -50 Q${p+4} -28 -${rx-8} -50 Z`,'#474d58')}
}
