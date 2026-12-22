import cv2,numpy as np,json,os
OUT='/home/user/policetakip/sirket-halleri/karakterler'; os.makedirs(OUT,exist_ok=True)
L=lambda n:cv2.imread(f'spr/{n}.png',-1).copy()
INK=(24,18,20); SK=(126,181,253)
SIL={'hayri_memnun':[[(425,290),(549,290),(549,568),(486,565),(484,470),(440,352)]],
'selin_parmak':[[(150,690),(198,690),(220,703),(268,706),(318,699),(368,689),(420,685),(420,800),(150,800)]]}
ETEK={'nermin_parmak','nermin_sok','selin_parmak'} # alt kenarı tam olanlar
CENE={ # çene çizgisi, dönme noktası, tam boya oran
'burak_on':([(0,480),(240,480),(290,522),(345,560),(410,573),(470,560),(508,524),(530,490),(560,480),(876,480)],(410,545),1),
'selin_on':([(0,530),(60,548),(130,554),(190,545),(255,512),(270,482),(305,494),(345,482),(355,505),(385,545),(450,552),(520,545),(598,520)],(305,480),1),
'rifat_on':([(0,420),(190,420),(205,470),(240,507),(300,543),(370,560),(430,553),(480,523),(520,480),(550,440),(696,430)],(375,520),1),
'nermin_on':([(0,560),(120,568),(190,583),(235,578),(262,548),(285,538),(330,554),(380,558),(420,547),(430,564),(500,564),(540,547),(608,520)],(340,540),1),
'hayri_on':([(0,470),(225,470),(240,500),(275,537),(330,573),(400,601),(450,608),(520,593),(580,548),(610,500),(640,470),(821,470)],(430,580),1),
'burak_yumruk':([(0,360),(130,352),(150,388),(180,412),(215,434),(250,443),(290,428),(330,388),(360,350),(491,350)],(240,425),1.33),
'burak_sok':([(0,400),(85,397),(130,407),(160,432),(210,451),(260,443),(300,412),(325,370),(345,330)],(205,435),1.33),
'burak_bezgin':([(0,338),(60,338),(85,388),(125,408),(165,428),(205,435),(245,418),(270,382),(290,320),(321,200)],(195,420),1.33),
'selin_ciddi':([(0,410),(45,428),(90,438),(150,432),(170,388),(230,377),(240,402),(255,427),(310,432),(345,402),(411,380)],(225,372),1.27),
'selin_kahkaha':([(0,395),(40,418),(80,433),(140,420),(155,374),(190,377),(225,364),(232,392),(250,412),(300,407),(366,370)],(190,368),1.27),
'rifat_sok':([(0,312),(58,308),(60,338),(70,370),(102,406),(152,431),(205,428),(255,403),(290,345),(303,280),(367,190)],(200,400),1.36),
'nermin_gulen':([(0,405),(60,412),(130,427),(165,412),(180,388),(220,400),(260,402),(290,390),(300,397),(350,352),(449,335)],(235,388),1.32),
'nermin_parmak':([(0,378),(60,388),(95,378),(110,362),(150,388),(200,400),(240,388),(270,353),(300,332),(396,320)],(190,380),1.32),
'hayri_memnun':([(0,300),(125,297),(145,332),(200,372),(260,394),(310,394),(360,372),(400,332),(412,290),(549,280)],(285,380),1.5),
'hayri_basparmak':([(0,238),(50,240),(84,236),(89,275),(101,312),(118,338),(150,364),(180,381),(212,376),(282,354),(322,304),(336,240),(411,200)],(210,350),1.5),
'hayri_kahkaha':([(0,215),(80,222),(85,262),(105,302),(160,342),(230,362),(290,347),(340,302),(360,250),(400,240)],(225,350),1.5),
}
BUTUN={'burak_panik':((222,435),1.33),'selin_parmak':((262,368),1.26),'rifat_gozluk':((195,415),1.36),'nermin_sok':((225,378),1.32)}
# göz: cx,cy,rx,ry, bebek x,y,r (0: dokunma, sadece kırp) ; ağız: x,y,rx,ry
YUZ={
'burak_on':([(320,305,43,57,337,306,12),(436,288,47,58,424,295,11)],(413,456,64,46)),
'burak_yumruk':([(234,237,36,44,248,241,10),(313,228,26,37,313,237,9)],(258,352,76,58)),
'burak_sok':([(172,239,35,45,187,240,10),(256,222,28,39,248,234,8)],(230,366,42,43)),
'burak_panik':([(184,240,35,43,196,243,10),(263,234,28,39,256,238,8)],(228,362,68,42)),
'burak_bezgin':([(145,262,31,18,0,0,0),(235,260,24,18,0,0,0)],(183,370,44,18)),
'selin_on':([(230,303,43,24,0,0,0),(365,293,43,27,0,0,0)],(305,407,64,28)),
'selin_parmak':([(205,220,28,14,0,0,0),(318,217,17,20,0,0,0)],(260,312,46,18)),
'selin_ciddi':([(172,225,38,20,0,0,0),(283,213,30,22,0,0,0)],(232,311,44,20)),
'selin_kahkaha':([],(185,297,66,49)),
'rifat_on':([(327,262,36,34,340,260,15),(459,260,29,33,440,256,12)],(398,414,72,20)),
'rifat_gozluk':([(177,212,26,19,180,212,13),(270,215,17,22,262,222,12)],(222,322,48,16)),
'rifat_sok':([(147,173,33,38,157,179,9),(222,161,27,33,214,168,8)],(206,316,56,47)),
'nermin_on':([(305,335,44,23,0,0,0),(425,330,30,24,0,0,0)],(378,447,72,30)),
'nermin_gulen':([],(240,324,58,24)),
'nermin_parmak':([(178,222,30,32,180,223,12)],(234,312,34,16)),
'nermin_sok':([(174,212,27,35,180,212,10),(245,196,23,29,241,196,9)],(233,312,25,32)),
'hayri_on':([(378,275,41,48,373,290,17),(502,266,33,42,489,278,14)],(470,478,70,22)),
'hayri_memnun':([],(312,296,50,16)),'hayri_kahkaha':([],(235,240,80,62)),
'hayri_basparmak':([],(222,290,46,24)),
}
for n,d in(('rifat_gozluk',44),('burak_yumruk',16),('nermin_parmak',20)):
    g,m=YUZ[n]; YUZ[n]=([(x+d,y,a,b,px+d,py,r) for x,y,a,b,px,py,r in g],(m[0]+d,)+m[1:])
    if n in CENE: l,pv,o=CENE[n]; CENE[n]=([(0,l[0][1])]+[(x+d,y) for x,y in l]+[(700,l[-1][1])],(pv[0]+d,pv[1]),o)
    else: pv,o=BUTUN[n]; BUTUN[n]=((pv[0]+d,pv[1]),o)
ELSIL=[(733,770),(1000,700),(1000,1140),(712,1140),(712,958),(742,948),(757,938),(794,936),(794,892),(745,880),(733,872)]
TEPSI=[]
KOL=[(232,520),(246,480),(290,462),(297,440),(285,420),(286,390),(322,372),(326,310),(395,290),(411,300),(411,560),(380,625),(300,660),(246,625)]
def fill(a,pts,c): cv2.fillPoly(a,[np.array(pts,np.int32)],c,cv2.LINE_AA)
def krem(a,yy): # saçtaki zemin artıkları -> saç rengi
    r=a[:yy]; m=(r[...,:3].min(2)>95)&(r[...,2].astype(int)-r[...,0]<98)&(r[...,3]>0); m=cv2.dilate(m.astype(np.uint8),np.ones((3,3)))>0; r[m,:3]=(22,42,78)
def ten(a,x,y,rx,ry):
    H,W=a.shape[:2]; Y,X=np.mgrid[:H,:W]; d=((X-x)/rx)**2+((Y-y)/ry)**2; m=(d>1)&(d<1.7)&(a[...,3]>250)&(a[...,2]>215)&(a[...,2].astype(int)-a[...,0]>70)&(a[...,1]>140)
    return np.median(a[m][:,:3],0) if m.sum()>50 else np.array(SK)
def agizsiz(a,m):
    x,y,rx,ry=m; c=ten(a,x,y,rx,ry); k=np.zeros(a.shape[:2],np.uint8); cv2.ellipse(k,(x,y),(rx+7,ry+7),0,0,360,255,-1); k=cv2.GaussianBlur(k,(9,9),0)[...,None]/255.
    b=a.copy(); b[...,:3]=(b[...,:3]*(1-k)+c*k).astype(np.uint8); return b
def bebeksiz(a,goz):
    for (x,y,rx,ry,px,py,r) in goz:
        if r:
            m=np.zeros(a.shape[:2],np.uint8); cv2.circle(m,(px,py),r+4,255,-1); e=np.zeros_like(m); cv2.ellipse(e,(x,y),(rx-1,ry-1),0,0,360,255,-1); a[(m>0)&(e>0),:3]=(252,254,254)
META={}
def kaydet(n,a,m,**kw):
    ys,xs=np.where(a[...,3]>8); x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    cv2.imwrite(f'{OUT}/{n}.png',a[y0:y1,x0:x1],[cv2.IMWRITE_PNG_COMPRESSION,9]); META[n]={'ox':int(x0),'oy':int(y0),**m,**kw}
def biyik(a,box):
    x0,y0,x1,y1=box; m=np.zeros(a.shape[:2],np.uint8); s=a[y0:y1,x0:x1]; d=((s[...,:3].max(2)<105)).astype(np.uint8); d=cv2.morphologyEx(d,cv2.MORPH_CLOSE,np.ones((5,5))); n,l,st,_=cv2.connectedComponentsWithStats(d); i=1+np.argmax(st[1:,4]); m[y0:y1,x0:x1]=(l==i)*255; b=a.copy(); b[...,3]=cv2.GaussianBlur(m,(3,3),0); return b
BIY={'hayri_on':(325,368,600,474),'hayri_memnun':(195,205,392,302),'hayri_kahkaha':(140,150,345,238),'hayri_basparmak':(145,215,310,304)}
def yuzlu(n,a,piv,s,ad=None):
    g,m=YUZ[n]; bebeksiz(a,g); kw=dict(piv=piv,s=s,goz=g,agiz=m,ten=[int(v) for v in ten(a,*m)[::-1]]); ad=ad or n
    kaydet(ad,a,{},**kw)
    b=agizsiz(a,m)
    if n in BIY:
        k=biyik(a,BIY[n]); al=k[...,3:]/255.; b[...,:3]=(b[...,:3]*(1-al)+k[...,:3]*al).astype(np.uint8); kaydet(ad+'_by',k,{})
    kaydet(ad+'_m',b,{})
for n in list(CENE)+list(BUTUN):
    a=L(n)
    if CENE.get(n,(0,0,2))[2]!=1: a[-14:,:,3]=0 if n not in ETEK else a[-14:,:,3]
    for p in SIL.get(n,[]):
        k=np.zeros(a.shape[:2],np.uint8); fill(k,p,255); a[k>0,3]=0
    if n=='selin_parmak': # omuz ve saç kenarındaki lila zemin
        k=np.zeros(a.shape[:2],np.uint8)
        for q2 in([(128,392),(174,398),(168,428),(130,440)],[(318,408),(327,432),(341,436),(351,470),(357,496),(372,496),(372,425),(340,402)],[(360,368),(388,368),(388,394),(370,388)],[(357,655),(382,655),(392,762),(374,762)],[(60,360),(100,360),(100,400),(60,400)]): fill(k,q2,1)
        k=cv2.dilate(((k>0)&(a[...,:3].min(2)>120)).astype(np.uint8),np.ones((5,5))); a[k>0,3]=0
        k=cv2.dilate(k,np.ones((17,17))); m=(a[...,3]>100).astype(np.uint8); o=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))); m[(k>0)&(o==0)]=0
        nb,lab,st,_=cv2.connectedComponentsWithStats(m); a[(cv2.dilate((lab==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((3,3)))==0),3]=0
    if n=='selin_parmak': cv2.polylines(a,[np.array([(334,438),(347,458),(357,488),(362,518),(357,548),(352,590),(351,630),(356,662),(352,684)],np.int32)],False,INK+(255,),8,cv2.LINE_AA)
    if n in('burak_yumruk','burak_sok','burak_panik','burak_bezgin'): krem(a,{'burak_yumruk':170,'burak_sok':120,'burak_panik':130,'burak_bezgin':150}[n])
    if n in('burak_panik','burak_yumruk'):
        x0,x1,t0,t1=(104,333,201,268) if n=='burak_panik' else (116,361,238,306); H=a.shape[0]-14; a=cv2.copyMakeBorder(a,0,30,0,0,cv2.BORDER_CONSTANT)
        X=np.arange(a.shape[1]); u=((X-(x0+x1)/2)/((x1-x0)/2)); y=(H-2-13*np.clip(np.abs(u),0,1)**4).astype(int); Y=np.arange(a.shape[0])[:,None]
        dis=(Y>y)&(Y>H-60); a[dis,3]=0; pts=np.array([(v,y[v]) for v in range(x0+2,x1-1)],np.int32); cv2.polylines(a,[pts],False,INK+(255,),6,cv2.LINE_AA)
        c=tuple(int(v) for v in np.median(a[H-60:H-30,t0+15:t1-15,:3].reshape(-1,3),0))+(255,)
        uc=np.array([(t0+4,H-12),(t1-4,H-12),((t0+t1)//2,H+26)],np.int32); cv2.fillPoly(a,[uc],c,cv2.LINE_AA); cv2.polylines(a,[uc[[0,2,1]]],False,INK+(255,),7,cv2.LINE_AA)
    if n in BUTUN: yuzlu(n,a,*BUTUN[n]); 
    if n=='rifat_gozluk':
        for ek in('','_m'):
          r=cv2.imread(f'{OUT}/{n}{ek}.png',-1); hsv=(r[...,2].astype(int)-r[...,0]>60)&(r[...,2]>150); f=r[...,:3].astype(float); f[hsv]=f[hsv]*np.array([.62,.58,1.0]); r[...,:3]=f.clip(0,255); cv2.imwrite(f'{OUT}/rifat_kizgin{ek}.png',r); META['rifat_kizgin'+ek]=dict(META[n+ek]); 'ten' in META['rifat_kizgin'+ek] and META['rifat_kizgin'+ek].update(ten=[253,105,78])
    if n in BUTUN: continue
    line,piv,s=CENE[n]; W=a.shape[1]; k=np.zeros(a.shape[:2],np.uint8); fill(k,[(0,0)]+line+[(W,0)],255); K=cv2.GaussianBlur(k,(3,3),0)/255.
    bas=a.copy(); bas[...,3]=(bas[...,3]*K).astype(np.uint8)
    if n=='selin_kahkaha':
        for x,y in((130,212),(243,203)): cv2.ellipse(bas,(x,y),(46,40),-4,0,360,INK+(255,),5,cv2.LINE_AA)
        cv2.line(bas,(176,206),(198,204),INK+(255,),5,cv2.LINE_AA); cv2.line(bas,(85,206),(58,200),INK+(255,),5,cv2.LINE_AA)
    if n=='rifat_on':
        z=bas.copy(); c=tuple(int(v) for v in ten(z,398,414,72,20))+(255,)
        m=np.zeros(z.shape[:2],np.uint8)
        fill(m,[(238,226),(352,218),(378,232),(425,226),(448,214),(500,216),(530,222),(533,262),(527,322),(458,322),(446,300),(430,285),(412,262),(385,262),(368,285),(362,312),(350,330),(262,330),(246,300),(238,262)],255)
        kk=cv2.GaussianBlur(m,(5,5),0)[...,None]/255.; z[...,:3]=(z[...,:3]*(1-kk)+np.array(c[:3])*kk).astype(np.uint8)
        cv2.fillPoly(z,[np.array([(192,262),(238,238),(246,258),(242,272),(200,282)],np.int32)],(120,118,120,255),cv2.LINE_AA)
        cv2.line(z,(536,215),(541,330),INK+(255,),7,cv2.LINE_AA)
        def cz(p,w): 
            t=np.linspace(0,1,24)[:,None]; p=np.array(p,float); b=(1-t)**2*p[0]+2*t*(1-t)*p[1]+t*t*p[2]; cv2.polylines(z,[b.round().astype(np.int32)],False,INK+(255,),w,cv2.LINE_AA)
        cz([(278,262),(322,284),(366,268)],9); cz([(436,266),(470,284),(508,258)],9)
        for p in([(262,248),(272,256),(280,262)],[(260,272),(270,270),(282,268)],[(508,258),(518,252),(526,244)],[(290,296),(322,306),(350,296)],[(456,298),(478,304),(500,290)]): cz(p,4)
        cz([(378,300),(366,318),(366,340)],6); cz([(440,290),(452,312),(456,330)],6)
        for x in(292,398): # kafadaki gözlük
            cv2.rectangle(z,(x,62),(x+84,122),(240,225,205,255),-1); cv2.rectangle(z,(x,62),(x+84,122),INK+(255,),10,cv2.LINE_AA); cv2.line(z,(x+18,104),(x+46,76),(255,255,255,255),6,cv2.LINE_AA)
        cv2.line(z,(376,84),(398,84),INK+(255,),10,cv2.LINE_AA); cv2.line(z,(292,80),(222,128),INK+(255,),10,cv2.LINE_AA); cv2.line(z,(482,80),(520,122),INK+(255,),10,cv2.LINE_AA)
        YUZ['rifat_x']=([],YUZ['rifat_on'][1]); yuzlu('rifat_x',z,piv,s,ad='rifat_gozluksuz_bas')
    if n=='burak_bezgin': cv2.polylines(bas,[np.array([(59,338),(67,370),(83,396),(112,412),(150,427)],np.int32)],False,INK+(255,),7,cv2.LINE_AA)
    if n=='hayri_basparmak': cv2.polylines(bas,[np.array([(84,236),(88,275),(100,311),(117,336),(150,362),(180,379)],np.int32)],False,INK+(255,),6,cv2.LINE_AA)
    yuzlu(n,bas,piv,s,ad=n+'_bas')
    if s==1 or n in('burak_yumruk','nermin_parmak'):
        g=a.copy(); g[...,3]=(g[...,3]*(1-K)).astype(np.uint8); x,y=piv; w={'burak':70,'selin':44,'rifat':98,'nermin':80,'hayri':120}[n.split('_')[0]]/s
        if s!=1: w=22
        u=np.zeros_like(g); cv2.rectangle(u,(int(x-w),int(y-60/s)),(int(x+w),int(y+50/s)),(105,160,238,255),-1); cv2.rectangle(u,(int(x-w),int(y-60/s)),(int(x+w),int(y+50/s)),INK+(255,),6)
        if n=='selin_on':
            v=np.zeros_like(u); cv2.rectangle(v,(215,430),(400,560),(16,26,52,255),-1); v[u[...,3]>0]=u[u[...,3]>0]; u=v
        al=g[...,3:]/255.; o=u.copy(); o[...,:3]=u[...,:3]*(1-al)+g[...,:3]*al; o[...,3]=np.maximum(u[...,3],g[...,3]); kaydet(n+'_govde',o,{},piv=piv,s=s)
    if s==1:
        c=n.split('_')[0]; g=a.copy(); H,W=g.shape[:2]; k=np.zeros((H,W),np.uint8)
        if c=='burak':
            cv2.rectangle(g,(388,985),(470,1046),(16,34,62,255),-1); cv2.rectangle(g,(388,1000),(468,1043),INK+(255,),17); cv2.rectangle(g,(388,1000),(468,1043),(120,165,205,255),7); cv2.line(g,(330,1046),(520,1046),INK+(255,),7,cv2.LINE_AA)
            fill(k,[(296,994),(594,988),(603,1130),(628,1290),(W,1500),(W,H),(0,H),(0,1500),(270,1290)],255)
        elif c=='selin': fill(k,[(130,828),(370,828),(W,960),(W,H),(0,H),(0,960)],255)
        elif c=='nermin':
            m=a[1230,400,:3]; fill(g,[(150,1010),(515,1010),(538,1070),(553,1150),(111,1150),(127,1070)],tuple(int(v) for v in np.median(a[1158:1172,250:500,:3].reshape(-1,3),0))+(255,))
            for l in([(150,1010),(127,1070),(112,1154)],[(515,1010),(538,1070),(552,1154)]): cv2.polylines(g,[np.array(l,np.int32)],False,INK+(255,),9,cv2.LINE_AA)
            fill(k,[(146,1010),(519,1010),(543,1070),(557,1150),(W,1160),(W,H),(0,H),(0,1160),(107,1150),(122,1070)],255)
        elif c=='rifat': k[1040:]=255
        else: k[1130:]=255
        g[...,3]=(g[...,3]*(k/255.)).astype(np.uint8); kaydet(c+'_bacak',g,{},piv=piv,s=1)
        if c=='hayri': # baş parmak: sağlam gövde + kaldırılan kol
            b2=cv2.imread(f'{OUT}/hayri_on_govde.png',-1); M0=META['hayri_on_govde']; z=np.zeros((1900,1000,4),np.uint8); z[M0['oy']:M0['oy']+b2.shape[0],M0['ox']:M0['ox']+b2.shape[1]]=b2
            sil=np.zeros(z.shape[:2],np.uint8); fill(sil,ELSIL,255); z[sil>0,3]=0; z[:503,:250,3]=0
            b3=z[845:975,690:810]; sk=cv2.dilate(((b3[...,2].astype(int)-b3[...,0]>60)&(b3[...,2]>150)&(np.arange(690,810)[None,:]>717)).astype(np.uint8),np.ones((3,3)))>0; b3[sk,3]=0
            for l in TEPSI: cv2.polylines(z,[np.array(l,np.int32)],False,INK+(255,),9,cv2.LINE_AA)
            e=L('hayri_basparmak'); ek=np.zeros(e.shape[:2],np.uint8); fill(ek,KOL,255); e[...,3]=cv2.min(e[...,3],ek)
            f=1.45; T=np.float32([[f,0,790-(5985-5689)*f],[0,f,770-(3730-3180)*f]]); e=e.astype(np.float32); e[...,:3]*=e[...,3:]/255; e=cv2.warpAffine(e,T,(1000,1900)); al=e[...,3:]/255.
            z[...,:3]=(z[...,:3]*(1-al)+e[...,:3]).clip(0,255).astype(np.uint8); z[...,3]=np.maximum(z[...,3],e[...,3].astype(np.uint8)); kaydet('hayri_basparmak_govde',z,{},piv=piv,s=1)
BEL={ # üst gövdenin bel yüksekliği, bacağın bel yüksekliği, yatay kaydırma
'burak_panik':(750,994,-42),'burak_yumruk_govde':(783,994,-60),'selin_parmak':(694,832,80),'nermin_parmak_govde':(757,1022,8),'nermin_sok':(750,1022,-75),'rifat_gozluk':(797,1040+1,44),'rifat_kizgin':(797,1040+1,44)}
for n,b in BEL.items(): META[n]['bel']=b
KALCA={'rifat_yan':1190,'nermin_yan':1500}
for n,y in KALCA.items():
    a=L(n); H=a.shape[0]; u=a.copy(); u[y:,:,3]=0; b=a.copy(); b[:y-110 if n[0]=='r' else y-40,:,3]=0; p=(230,540) if n[0]=='r' else (250,560)
    kaydet(n,u,{},piv=p,s=1); kaydet(n+'_bacak',b,{},piv=p,s=1,kalca=y-60)
for n in('burak','selin','rifat','nermin','hayri'): META[n+'_bacak']['taban']=int(L(n+'_on').shape[0]-14)
json.dump(META,open(OUT+'/parcalar.json','w'))
# kontrol
def put(c,n,x,y,s):
    m=META[n]; i=cv2.imread(f'{OUT}/{n}.png',-1); i=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); X,Y=int(x+m['ox']*s),int(y+m['oy']*s); h,w=i.shape[:2]; X0,Y0=max(X,0),max(Y,0); i=i[Y0-Y:min(h,c.shape[0]-Y),X0-X:min(w,c.shape[1]-X)]; q=c[Y0:Y0+i.shape[0],X0:X0+i.shape[1]]; al=i[...,3:]/255.; q[:]=q*(1-al)+i[...,:3]*al
c=np.full((1440,2400,3),(90,190,90),np.uint8); S=.38
def poz(X,Y,k,g,b,bacak=True):
    pf=META[k+'_bacak']['piv']; 
    if bacak: put(c,k+'_bacak',X-pf[0]*S,Y-pf[1]*S,S)
    for n in(g,b):
        if n: m=META[n if 'piv' in META[n] else n[:-2]]; s=S*m['s']; put(c,n,X-m['piv'][0]*s,Y-m['piv'][1]*s,s)
R=[('burak','burak_on_govde','burak_sok_bas'),('burak','burak_on_govde','burak_bezgin_bas'),('burak','burak_yumruk_govde','burak_yumruk_bas'),('burak','burak_panik',None),('selin','selin_on_govde','selin_ciddi_bas'),('selin','selin_on_govde','selin_kahkaha_bas'),('selin','selin_parmak',None),
('rifat','rifat_on_govde','rifat_gozluksuz_bas'),('rifat','rifat_on_govde','rifat_sok_bas'),('rifat','rifat_kizgin',None),('nermin','nermin_on_govde','nermin_gulen_bas'),('nermin','nermin_parmak_govde','nermin_parmak_bas'),('nermin','nermin_sok',None),('hayri','hayri_on_govde','hayri_kahkaha_bas'),('hayri','hayri_basparmak_govde','hayri_basparmak_bas')]
for i,(k,g,b) in enumerate(R): poz(170+(i%8)*300,230+(i//8)*720,k,g,b)
cv2.imwrite('kontrol.png',c)
