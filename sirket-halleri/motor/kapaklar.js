// 1. bölüm için A/B testi kapakları: b = "Benden sil" düğmesi, c = patron yazıyor
function isinZemin(c,x,y,a,b){const g=c.createRadialGradient(x,y,50,x,y,1500);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,1920,1080);c.save();c.translate(x,y);c.fillStyle='#ffffff1c';for(let i=0;i<14;i++){c.rotate(Math.PI/7);c.beginPath();c.moveTo(0,0);c.lineTo(2100,-170);c.lineTo(2100,170);c.fill()}c.restore()}
function kapakDeneme(c,tur){
  c.setTransform(1,0,0,1,0,0);ZUM=1;
  if(tur==='b'){isinZemin(c,1420,520,'#ffd84a','#f08a1c');
    karakter(c,'burak',1470,2560,3.75,BOS({poz:'panik',lx:-.7,ly:.1,kucuk:.7,ek:['ter']}),1);
    c.save();c.translate(530,520);c.rotate(-.035);shape(c,'#fff',rr(-440,-370,880,740,50),12);yaz(c,'Mesaj silinsin mi?',0,-262,82,INK);
    shape(c,'#e9ecf1',rr(-380,-170,760,170,30),6);yaz(c,'Herkesten sil',0,-82,88,'#1f7a68');shape(c,'#e0252f',rr(-380,60,760,220,34),10);yaz(c,'BENDEN SİL',0,174,122,'#fff');c.restore();
    yaz(c,'👆',820,905,250)}
  else{isinZemin(c,960,560,'#c8323a','#1b1030');
    karakter(c,'rifat',1520,2360,3.3,BOS({poz:'kizgin',yonu:-1,lx:-.7}),1);karakter(c,'burak',400,2170,2.75,BOS({poz:'panik',lx:.7,kucuk:.75,ek:['ter']}),1);
    c.save();c.translate(620,165);c.rotate(-.025);shape(c,'#fff',rr(-560,-105,1120,210,54),12);yaz(c,'Patron yazıyor...',0,4,122,'#1f7a68');c.restore();
    c.save();c.translate(925,900);c.rotate(-.04);shape(c,'#ffd21f',rr(-330,-100,660,200,34),11);yaz(c,'40 DAKİKA!',0,5,94,INK);c.restore()}
}
