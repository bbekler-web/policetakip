// Sabit kadro. Çizimler karakterler/ klasöründeki referans setinden gelir; yüz, kıyafet ve oranlar burada değişmez.
const INK='#181214';
const KADRO={
  burak:{ad:'Burak',unvan:'Satış',renk:'#1557b0'}, selin:{ad:'Selin',unvan:'Muhasebe',renk:'#5b2a91'},
  rifat:{ad:'Rıfat Bey',unvan:'Patron',renk:'#173e7c'}, nermin:{ad:'Nermin Hanım',unvan:'İnsan Kaynakları',renk:'#c2317f'},
  hayri:{ad:'Hayri Abi',unvan:'Çaycı',renk:'#2f8a35'} };
// poz: [gövde, baş (yoksa tek parça), yöne göre döner mi, ayakta bacak gerekir mi]
const POZ={
  burak:{saskin:['burak_on_govde','burak_on_bas',0,0],sok:['burak_on_govde','burak_sok_bas',1,0],bezgin:['burak_on_govde','burak_bezgin_bas',1,0],mutlu:['burak_yumruk_govde','burak_yumruk_bas',1,1],panik:['burak_panik',null,1,1]},
  selin:{notr:['selin_on_govde','selin_on_bas',0,0],ciddi:['selin_on_govde','selin_ciddi_bas',1,0],kahkaha:['selin_on_govde','selin_kahkaha_bas',1,0],parmak:['selin_parmak',null,1,1]},
  rifat:{notr:['rifat_on_govde','rifat_on_bas',0,0],gozluksuz:['rifat_on_govde','rifat_gozluksuz_bas',0,0],sok:['rifat_on_govde','rifat_sok_bas',1,0],gozluk:['rifat_gozluk',null,1,1],kizgin:['rifat_kizgin',null,1,1],yan:['rifat_yan',null,1,2]},
  nermin:{notr:['nermin_on_govde','nermin_on_bas',0,0],gulen:['nermin_on_govde','nermin_gulen_bas',1,0],parmak:['nermin_parmak_govde','nermin_parmak_bas',1,1],sok:['nermin_sok',null,1,1],yan:['nermin_yan',null,1,2]},
  hayri:{notr:['hayri_on_govde','hayri_on_bas',0,0],memnun:['hayri_on_govde','hayri_memnun_bas',1,0],kahkaha:['hayri_on_govde','hayri_kahkaha_bas',1,0],basparmak:['hayri_basparmak_govde','hayri_basparmak_bas',1,0]} };
const OLCEK=.36, RES={};
const lerp=(a,b,p)=>a+(b-a)*p, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=p=>{p=clamp(p);return p*p*(3-2*p)};
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};

function shape(c,fill,path,lw=5){c.beginPath();path(c);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke()}}
const ell=(x,y,rx,ry,r=0)=>c=>c.ellipse(x,y,Math.max(rx,.1),Math.max(ry,.1),r,0,7);
const rr=(x,y,w,h,r)=>c=>c.roundRect(x,y,w,h,r);
const poly=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()};
const curve=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3])};
const svg=(c,d,fill,lw=5)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke(p)}};

function yaz(c,s,x,y,size,col='#fff',o={}){c.font=`${o.w||900} ${size}px Inter,"Noto Color Emoji",sans-serif`;c.textAlign=o.al||'center';c.textBaseline=o.bl||'middle';if(o.st){c.lineJoin='round';c.strokeStyle=o.stc||INK;c.lineWidth=o.st;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}
async function yukle(M,D){for(const n in M){const i=new Image();i.src=D[n];await i.decode();const w=i.width>>1,h=i.height>>1,y=document.createElement('canvas');y.width=w;y.height=h;const x=y.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);RES[n]={...M[n],b:await createImageBitmap(i),y:await createImageBitmap(y),w:i.width,h:i.height}}}
let ZUM=1;
function res(c,n,s=1){const r=RES[n];c.drawImage(ZUM*s<.62?r.y:r.b,r.ox,r.oy,r.w,r.h)}
function yuz(c,n,q,t){
  const r=RES[n];if(!r.agiz){res(c,n,r.s);return}
  const isir=q.ek?.includes('simit')&&n.includes('bezgin'),kon=!isir&&(q.konus||q.agizAc),[mx,my,rx,ry]=r.agiz,k=1/r.s;res(c,(kon||isir)&&RES[n+'_m']?n+'_m':n,r.s);
  const f=q.yon,kp=(t*.29+q.faz)%1,bl=kp<.03||q.ek?.includes('uyku')?1:0;
  for(const [x,y,ex,ey,px,py,pr] of r.goz){
    if(bl&&!q.gozAcik){c.save();c.beginPath();c.ellipse(x,y,ex-1,ey-1,0,0,7);c.fillStyle=`rgb(${r.ten})`;c.fill();c.beginPath();c.moveTo(x-ex+2,y+3);c.quadraticCurveTo(x,y+ey*.45,x+ex-2,y+3);c.strokeStyle=INK;c.lineWidth=7*k;c.lineCap='round';c.stroke();c.restore()}
    else if(pr){c.save();c.beginPath();c.ellipse(x,y,ex-2,ey-2,0,0,7);c.clip();const T=q.titre?Math.sin(t*60)*1.5:0,X=lerp(x,px,.5)+q.lx*f*ex*.42+T,Y=lerp(y,py,.6)+q.ly*ey*.45;c.fillStyle=INK;c.beginPath();c.ellipse(X,Y,pr*(q.kucuk||1),pr*1.12*(q.kucuk||1),0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X+pr*.3,Y-pr*.35,pr*.26,0,7);c.fill();c.restore()}}
  if(isir){const L=c=>{c.moveTo(mx-50,my-2);c.quadraticCurveTo(mx-4,my-24,mx+46,my-8)};
    shape(c,'#4b0d12',c=>{L(c);c.bezierCurveTo(mx+46,my+44,mx-40,my+52,mx-50,my-2)},7*k);simit(c,mx+2,my+46,.25,1.32);
    c.save();c.beginPath();L(c);c.lineTo(mx+60,my-90);c.lineTo(mx-60,my-90);c.closePath();c.clip();res(c,n+'_m',r.s);c.restore(); // üst dudak simidin önünde
    for(const X of[-19,1])shape(c,'#fff',rr(mx+X,my-15,19,19,[0,0,6,6]),4*k);
    shape(c,null,L,8*k);shape(c,null,curve(mx-58,my-12,mx-62,my+2,mx-52,my+10),5*k);shape(c,null,curve(mx+52,my-18,mx+58,my-4,mx+50,my+4),5*k)}
  if(kon){const o=q.open,w=rx*lerp(.5,.92,q.genis)*(1-.12*o),h=Math.max(ry,rx*.62)*o*1.05,l=7*k,yy=my-Math.min(h*.45,ry*.8);c.lineJoin=c.lineCap='round';c.strokeStyle=INK;c.lineWidth=l;
    if(h<6*k){c.beginPath();c.moveTo(mx-w,my-2);c.quadraticCurveTo(mx,my+5*k,mx+w,my-3);c.stroke()}
    else{const p=new Path2D(`M${mx-w} ${yy} Q${mx} ${yy-h*.16} ${mx+w} ${yy} C${mx+w*1.02} ${yy+h*.75} ${mx+w*.5} ${yy+h*1.15} ${mx} ${yy+h*1.15} C${mx-w*.5} ${yy+h*1.15} ${mx-w*1.02} ${yy+h*.75} ${mx-w} ${yy} Z`);c.fillStyle='#4b0d12';c.fill(p);c.save();c.clip(p);c.fillStyle='#d5473d';c.beginPath();c.ellipse(mx-w*.1,yy+h*1.12,w*.62,h*.42,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(mx,yy-h*.06,w*.8,h*.24,0,0,7);c.fill();c.restore();c.stroke(p)}}
  if(RES[n+'_by']){c.save();const o=kon?q.open:0;c.translate(0,-o*7);res(c,n+'_by',r.s);c.restore()}
  if(q.ek?.includes('sakal')&&n.includes('bezgin')){c.save();const p=new Path2D('M84 300 L96 392 L130 440 L150 425 L165 470 L188 440 L206 486 L222 438 L246 456 L254 412 L276 392 L286 300 Q262 330 236 336 Q184 318 146 340 Q108 338 84 300 Z');c.fillStyle='#4e2a16';c.fill(p);c.strokeStyle=INK;c.lineWidth=5;c.lineJoin='round';c.stroke(p);c.beginPath();c.moveTo(150,372);c.quadraticCurveTo(184,350,218,374);c.stroke();for(const [a,b] of [[120,372],[160,400],[210,402],[248,380]]){c.beginPath();c.moveTo(a,b);c.lineTo(a+4,b+24);c.lineWidth=3;c.stroke()}c.restore()}
}
const parca=(c,n,X,Y,f)=>{const r=RES[n];c.save();c.translate(X,Y);c.scale(r.s||1,r.s||1);if(r.piv)c.translate(-r.piv[0],-r.piv[1]);f();c.restore()};
function karakter(c,id,x,y,sc,q,t){
  const P=POZ[id][q.poz]||Object.values(POZ[id])[0],[g,b,don,bac]=P,B=RES[id+'_bacak'],NY=B.piv[1]-B.taban,s=OLCEK*sc;q.faz=id.charCodeAt(0)*.37%1;q.yon=don?q.yonu:1;
  c.save();c.translate(x,y);
  if(q.dy>90&&q.layer!=='front'){c.beginPath();c.rect(-900,-1500,1800,1400);c.clip()} // masanın arkasına çöker
  if(!q.dy){c.fillStyle='#0003';c.beginPath();c.ellipse(0,2,118*sc,15*sc,0,0,7);c.fill()}
  const ad=q.walk?Math.sin(t*11):0,a=q.pt,es=a<.34?1+Math.sin(a/.34*Math.PI*2)*-.055*(1-a/.34):1;
  c.translate(q.titre?Math.sin(t*75)*3:0,(q.dy||0)-Math.abs(ad)*13);c.rotate((q.rot||0)+(q.walk&&bac!==2?ad*.045:0));
  c.scale(s*q.yon*(2-es),s*es);c.transform(1,0,Math.sin(t*1.5+q.faz*9)*.008+(q.konus?Math.sin(t*3.4)*.012:0),1,0,0);
  const nef=Math.sin(t*2.3+q.faz*9)*4;
  if(bac===2){const K=RES[g+'_bacak'],R=RES[g];for(const [w,k] of [[-1,.75],[1,1]]){c.save();c.translate(0,K.kalca-B.taban);c.rotate(Math.sin(t*11)*w*(id==='rifat'?.2:.12)*(q.walk?1:0));c.translate(-R.piv[0],-K.kalca);res(c,g+'_bacak');if(k<1){c.globalCompositeOperation='source-over'}c.restore()}c.save();c.translate(-R.piv[0],-B.taban+nef*.3);res(c,g);c.restore();c.restore();return}
  if(bac===1){ // tek parça üst gövdenin altına bacakları oturt
    const [by,ly,sx]=RES[g].bel,r=RES[g],hy=NY+(by-r.piv[1])*r.s+nef;c.save();c.translate(sx,0);c.scale(1,hy/(ly-B.taban));parca(c,id+'_bacak',0,NY,()=>res(c,id+'_bacak'));c.restore()}
  if(!b){c.save();c.translate(0,NY+nef);c.rotate((q.konus?Math.sin(t*4.2)*.018:0)-q.open*.012);parca(c,g,0,0,()=>yuz(c,g,q,t));c.restore()}
  else{parca(c,g,0,NY+nef*.6,()=>res(c,g,RES[g].s));c.save();c.translate(0,NY+12+nef-q.open*13);c.rotate((q.kafa||0)+Math.sin(t*1.2+q.faz*7)*.014+(q.konus?Math.sin(t*3.9)*.04:0));parca(c,b,0,0,()=>yuz(c,b,q,t));c.restore()}
  if(q.yon<0)c.scale(-1,1);
  if(q.ek?.includes('helva'))helva(c,150,-820,t);
  if(q.ek?.includes('kurabiye'))kurabiye(c,(q.tabak??0)*-150,-985);
  if(q.ek?.includes('telefon')){c.save();c.translate(q.yon*190,NY-190);c.rotate(q.yon*.2);shape(c,'#22242e',rr(-32,-88,64,176,14),8);c.fillStyle='#9fe3ff';c.fillRect(-22,-70,44,130);c.restore()}
  if(q.ek?.includes('ter')){c.fillStyle='#7ed0f5';c.strokeStyle=INK;c.lineWidth=5;for(let i=0;i<4;i++){const p=(t*1.1+i*.25)%1,S=i%2?1:-1,X=S*(200+p*90),Y=NY-420-Math.sin(p*3.1)*70+p*150;c.globalAlpha=1-p*p;c.beginPath();c.moveTo(X,Y-26);c.quadraticCurveTo(X+20,Y+10,X,Y+15);c.quadraticCurveTo(X-20,Y+10,X,Y-26);c.fill();c.stroke()}c.globalAlpha=1}
  if(q.ek?.includes('ag')){c.strokeStyle='#f4f4f8dd';c.lineWidth=5;const X=-60,Y=NY-440;for(let i=0;i<7;i++){const a=.3+i*.42;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*620,Y+Math.sin(a)*620);c.stroke()}for(let r=110;r<620;r+=100){c.beginPath();for(let i=0;i<7;i++){const a=.3+i*.42,x=X+Math.cos(a)*r,y=Y+Math.sin(a)*r;if(!i)c.moveTo(x,y);else{const m=a-.21;c.quadraticCurveTo(X+Math.cos(m)*r*.86,Y+Math.sin(m)*r*.86,x,y)}}c.stroke()}
    const y=NY-250+Math.sin(t*1.6)*70,x=330;c.beginPath();c.moveTo(x,NY-560);c.lineTo(x,y);c.stroke();c.strokeStyle=INK;c.lineWidth=8;for(const s of[-1,1])for(let i=0;i<4;i++){c.beginPath();c.moveTo(x,y+30);c.quadraticCurveTo(x+s*52,y+i*20-22,x+s*66,y+28+i*20);c.stroke()}shape(c,'#3a3040',ell(x,y+32,34,38),6);for(const s of[-1,1]){shape(c,'#fff',ell(x+s*13,y+26,11,13),4);c.fillStyle=INK;c.beginPath();c.arc(x+s*11,y+28,5,0,7);c.fill()}}
  c.restore();
}
function helva(c,x,y,t){shape(c,'#f7f7fb',ell(x,y,205,34),8);shape(c,'#c98d47',c=>{c.moveTo(x-160,y-6);c.bezierCurveTo(x-150,y-190,x+150,y-190,x+160,y-6);c.quadraticCurveTo(x,y+26,x-160,y-6);c.closePath()},8);c.fillStyle='#e5b36d';c.beginPath();c.ellipse(x-40,y-95,60,30,-.4,0,7);c.fill();for(let i=0;i<11;i++){shape(c,'#f6e3bb',ell(x-110+i*22,y-30-Math.sin(i/10*3.14)*75+(i%3)*14,13,6,i),4)}c.strokeStyle='#ffffffaa';c.lineWidth=9;for(const k of[-50,40]){c.beginPath();for(let i=0;i<9;i++)c.lineTo(x+k+Math.sin(t*3+i*.8+k)*12,y-160-i*16);c.stroke()}}
function kurabiye(c,x,y){for(const [a,b] of [[-90,-34],[0,-38],[90,-34],[-46,-82],[46,-82],[0,-126]]){shape(c,'#d99a4e',ell(x+a,y+b,60,36),7);c.fillStyle='#5a3216';for(let i=0;i<4;i++){c.beginPath();c.arc(x+a-28+i*18,y+b-10+(i%2)*16,7,0,7);c.fill()}}shape(c,'#fff',ell(x,y+4,215,32),8)}
function simit(c,x,y,r,s=1,yz=0,t=0,kos=0){c.save();c.translate(x,y);c.scale(s,s);
  if(kos){c.strokeStyle=INK;c.lineWidth=7;c.lineCap='round';for(const k of[-1,1]){const a=Math.sin(t*22)*k;c.beginPath();c.moveTo(k*13,38);c.lineTo(k*13+a*17,62-Math.max(0,a)*9);c.lineTo(k*13+a*17+11,62-Math.max(0,a)*9);c.stroke()}}
  c.save();c.rotate(r);for(const [w,k] of [[35,INK],[26,'#c9782a']]){c.beginPath();c.arc(0,0,34,0,7);c.lineWidth=w;c.strokeStyle=k;c.stroke()}c.strokeStyle='#e79a48';c.lineWidth=7;c.beginPath();c.arc(-1,-1,38,3.4,5.4);c.stroke();c.fillStyle='#ffedc4';for(let i=0;i<22;i++){const a=i*.2856+.1*rnd(i),q=26+rnd(i+9)*16;c.beginPath();c.ellipse(Math.cos(a)*q,Math.sin(a)*q,3.8,2.1,a,0,7);c.fill()}c.restore();
  if(yz){for(const k of[-1,1]){shape(c,'#fff',ell(k*11,-32,11,14),3.5);c.fillStyle=INK;c.beginPath();c.arc(k*11+yz*5,-31,4.5,0,7);c.fill();c.lineWidth=5;c.strokeStyle=INK;c.beginPath();c.moveTo(k*19,-52);c.lineTo(k*4,-46);c.stroke()}}c.restore()}
