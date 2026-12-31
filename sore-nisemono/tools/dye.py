# paint.py から読みこまれる：色ちがいのニセモノを、絵の具ごと塗りかえたように見せる（2026-12-30、本人の指示「違和感を極限まで下げる」）
#  1. 色は、本物の絵の具から採る（同じ絵の別の場所か、近い時代の絵）。明るさごとの色の変わり方（影で沈む、光で白ける）も写す
#  2. 明るさ・筆あと・ひび割れは、もとの絵のまま。黒い服だけは、その色の布として見える明るさまで少し上げる
#  3. 境目は、髪の毛や布のほつれまで分ける切り抜き（closed-form matting）。色は前と後ろを分けてから変えるので、ふちに元の色が残らない
# 必要：pip install pymatting opencv-contrib-python-headless
# 範囲は、いままで通り各関数の多角形で決める。色は下の DYE に「題材-番号」で書く。DYE に無いものは、昔の塗り方のまま
import warnings;warnings.filterwarnings('ignore')
CUR=[None]
def lab(im):return cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2Lab)
def unlab(l):return np.clip(cv2.cvtColor(l.astype(np.float32),cv2.COLOR_Lab2BGR)*255,0,255)
def curve(px,n=14):
    '''明るさごとの色：[(L,a,b)...]'''
    px=px[np.argsort(px[:,0])];c=np.array([np.median(q,0) for q in np.array_split(px,n) if len(q)]);k=np.array([.25,.5,.25])
    for j in(1,2):c[1:-1,j]=np.convolve(c[:,j],k,'valid')
    return c
def along(c,L):
    c=np.array(c,np.float32);lo,hi=c[0,0],c[-1,0];x=np.clip(L,lo,hi);s=np.where(L<lo,np.clip(L/max(lo,1),0,1),np.where(L>hi,np.clip((101-L)/max(101-hi,1),0,1)**.6,1))
    return np.stack([np.interp(x,c[:,0],c[:,1])*s,np.interp(x,c[:,0],c[:,2])*s],-1)
# 絵の具の見本：(絵, 多角形, 色あいの範囲, あざやかさの下限)
REF={'apron':('milk',[(480,640),(640,620),(790,880),(780,1040),(640,960)],(95,128),60),'turban':('pearl',[(330,200),(560,140),(700,240),(700,480),(420,360)],(92,125),30),
'ochre':('pearl',[(330,1190),(420,900),(620,760),(740,900),(760,1190)],(8,30),40),'crimson':('louis',[(205,0),(844,0),(844,700),(735,470),(735,170),(480,130),(330,60)],(0,9),90),
'rose':('schubert',[(5,10),(150,10),(150,600),(60,640),(5,640)],(0,14),20),'velvet':('arnolfini',[(560,370),(640,340),(790,360),(800,640),(877,900),(877,1190),(600,1190),(520,800)],(32,75),40),
'scarf':('beethoven',[(560,560),(720,420),(765,530),(640,580),(560,860),(470,870)],(0,10),90),'hair':('schubert',[(330,230),(420,165),(540,180),(560,230),(430,240),(390,330),(330,330)],(0,30),10),
'teal':('luther',[(0,0),(150,0),(110,200),(0,260)],(70,110),20),'olive':('washington',[(0,0),(988,0),(988,300),(760,240),(300,180),(0,500)],(10,40),20),
'beni':('yoshitsune',[(230,360),(430,420),(470,500),(570,400),(720,690),(540,800),(330,880),(130,640)],(0,10),95),'ai':('tadataka',[(150,680),(400,640),(560,760),(540,900),(250,850)],(95,120),30),
'moegi':('tadataka',[(620,460),(800,430),(850,700),(700,760),(620,640)],(38,80),40),'kinu':('godaigo',[(420,420),(640,330),(800,400),(840,560),(640,600),(400,640)],(8,28),60),
'jacket':('fue',[(210,250),(430,240),(470,540),(200,540)],(90,130),20)}
AI=[(6,1,-5),(18,1,-12),(32,0,-17),(48,-2,-18),(68,-4,-13),(90,-2,-2)];SUOU=[(6,9,3),(18,20,8),(30,26,12),(45,28,15),(65,22,15),(90,6,8)];KOKE=[(8,-3,3),(22,-8,8),(40,-11,14),(60,-11,18),(82,-6,16)];CHA=[(8,3,4),(22,8,11),(40,12,20),(60,11,25),(85,4,16)]
KAMI=[(5,1,3),(15,3,9),(28,5,16),(45,7,23),(65,6,24),(85,3,15)];KON=[(5,1,-5),(14,3,-13),(26,4,-20),(42,1,-21),(62,-2,-15),(85,-1,-3)]
SILV=[(5,0,0),(40,-1,2),(70,-1,5),(100,0,6)]
_C={}
def pig(r,im):
    if isinstance(r,list):return r
    if isinstance(r,tuple):s=r;src=im if r[0] is None else None
    else:
        if r in _C:return _C[r]
        s=REF[r];src=None
    if src is None:src=cv2.imread(os.path.join(SRC,s[0]+'.png'))
    h=cv2.cvtColor(src,cv2.COLOR_BGR2HSV);lo,hi=s[2];q=((h[...,0]>=lo)&(h[...,0]<=hi))if lo<=hi else((h[...,0]>=lo)|(h[...,0]<=hi));q&=(h[...,1]>=s[3])&(h[...,2]>12)&(poly(src,s[1])>0)
    c=curve(lab(src)[q]);assert q.sum()>400,(r,q.sum())
    if isinstance(r,str):_C[r]=c
    return c
def holes(m,a):
    n,l,s,_=cv2.connectedComponentsWithStats((m==0).astype(np.uint8),connectivity=4);o=m.copy()
    for i in range(1,n):
        if s[i,4]<a:o[l==i]=255
    return o
def outline(im,m,r,e,v=None):
    '''多角形の範囲を出発点に、色と形から本当の輪郭を求める（GrabCut）。r 外へ探す幅、e 内側の確かな所までの幅'''
    k=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1));H,W=m.shape;z=(W//2,H//2)
    fg=cv2.erode(np.pad(m,1,mode='edge'),k(e),borderValue=255)[1:-1,1:-1];g=np.full(m.shape,cv2.GC_PR_BGD,np.uint8);g[m>0]=cv2.GC_PR_FGD;g[fg>0]=cv2.GC_FGD;g[cv2.dilate(m,k(r))==0]=cv2.GC_BGD
    if v is not None:g[v>0]=cv2.GC_BGD
    a=cv2.resize(g,z,interpolation=cv2.INTER_NEAREST);cv2.setRNGSeed(1);cv2.grabCut(cv2.resize(im,z,interpolation=cv2.INTER_AREA),a,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    o=np.where((a==1)|(a==3),255,0).astype(np.uint8);o=cv2.morphologyEx(o,cv2.MORPH_OPEN,k(1));o=np.where(cv2.GaussianBlur(cv2.resize(o,(W,H),interpolation=cv2.INTER_LINEAR),(0,0),1.2)>127,255,0).astype(np.uint8)
    n,l,t,_=cv2.connectedComponentsWithStats(o)
    for i in range(1,n):
        if t[i,4]<250:o[l==i]=0
    return o
def matte(im,m,band,out):
    from pymatting import estimate_alpha_cf,estimate_foreground_ml
    k=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
    pad=np.pad(m,1,mode='edge');fg=cv2.erode(pad,k(band),borderValue=255)[1:-1,1:-1]>0;bg=cv2.dilate(m,k(out))==0
    ys,xs=np.where(~bg);y0,y1,x0,x1=max(0,ys.min()-8),ys.max()+9,max(0,xs.min()-8),xs.max()+9;S=np.s_[y0:y1,x0:x1]
    t=np.full(m.shape,.5);t[fg]=1;t[bg]=0;c=im[S][...,::-1]/255.
    a=np.zeros(m.shape,np.float32);q=estimate_alpha_cf(c,t[S],laplacian_kwargs=dict(epsilon=1e-6));a[S]=np.clip((q-.04)/.92,0,1)
    F,B=estimate_foreground_ml(c,a[S].astype(np.float64),return_background=True);f=im.astype(np.float32);b=f.copy();f[S]=F[...,::-1]*255;b[S]=B[...,::-1]*255;return a,f,b
def dye(im,m,ref,c=1.,lw=0.,ls=1.,keep=.3,band=7,out=7,hole=400,soft_=0,cast=.08,Lt=None,veto=None,gc=0,e=9,fl=9,dt=.8):
    '''ref の絵の具で塗りかえる。c あざやかさ、lw 明るさを見本に寄せる割合、ls 明暗の強さ、keep もとの色むらを残す割合、soft_>0 なら細かい模様むけの簡単なぼかし'''
    m=holes(m,hole);V=None
    if veto is not None:
        h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32);V=cv2.morphologyEx(veto(h[...,0],h[...,1],h[...,2]).astype(np.uint8)*255,cv2.MORPH_OPEN,np.ones((2,2)));m[V>0]=0
    if gc:m=holes(outline(im,m,gc,e,V),60)
    if soft_:
        g=cv2.ximgproc.guidedFilter(im,m.astype(np.float32)/255,soft_,(.06*255)**2);a=np.clip((g-.12)/.76,0,1);f=b=im.astype(np.float32)
    else:a,f,b=matte(im,m,band,out)
    if V is not None:a=a*(1-cv2.GaussianBlur(cv2.dilate(V,np.ones((3,3))),(0,0),.8).astype(np.float32)/255)
    s=lab(f);C=np.array(pig(ref,im),np.float32);px=s[a>.95];cs=curve(px);L=s[...,0];mu=np.median(px[:,0]);T=np.median(C[:,0])if Lt is None else Lt
    L2=(L-mu)*ls+mu+(T-mu)*lw
    if T<mu and lw>=.3:q=mu+(T-mu)*lw;L0=cv2.GaussianBlur(L*a,(0,0),9)/np.maximum(cv2.GaussianBlur(a,(0,0),9),.02);L2=np.where(L0>fl,fl+(L0-fl)*(q-fl)/(mu-fl),L0)+(L-L0)*dt;L2=np.where(L<fl,np.maximum(L2,L),np.maximum(L2,fl*.8)) # 暗くする時は、影が黒くつぶれないように縮める
    L2=np.clip(L2,0,100)
    ab=along(C,L2)*c+keep*(s[...,1:]-along(cs,L));w=lab(im)[...,1:].reshape(-1,2).mean(0);ab=ab*(1-cast)+w*cast*np.clip(L2/50,0,1)[...,None]
    n=unlab(np.dstack([L2,ab]));A=a[...,None]
    if soft_:return np.clip(im*(1-A)+n*A,0,255).astype(np.uint8)
    # もとの絵との差だけを足すので、範囲の外は1画素も変わらない
    return np.clip(im.astype(np.float32)+(n-f)*A,0,255).astype(np.uint8)
_recol=recol
def recol(im,m,fn,f=1.2):
    s=DYE.get(CUR[0]);return _recol(im,m,fn,f)if s is None else dye(im,m,**{k:v for k,v in s.items() if k!='d'})
ALL=[(0,0),(3000,0),(3000,3000),(0,3000)]
DYE={
'pearl-2':dict(ref='ochre',c=.95,d='頭の布が、黄土色です。本当は、青です。',gc=40,e=8,band=3,out=4),
'scream-1':dict(ref=(None,ALL,(95,125),40),c=1,soft_=8,d='空が、青いです。本当は、赤い夕焼けです。'),
'mikaeri-1':dict(ref=KOKE,c=1.3,soft_=3,d='着物が、緑です。本当は、赤です。'),
'parasol-2':dict(ref='rose',c=1.3,lw=.2,d='日傘が、赤です。本当は、緑です。'),
'milk-2':dict(ref='velvet',c=.95,d='エプロンが、緑です。本当は、青です。',gc=30,e=8,band=3,out=4),
'fujin-1':dict(ref='beni',c=.95,lw=.12,soft_=4),
'napoleon-1':dict(d='マントが、青です。本当は、赤みのある黄色です。',ref='apron',c=.75,lw=.25,gc=18,e=6,band=3,out=4),
'yatsuhashi-1':dict(ref='beni',c=.9,soft_=3,lw=.3),'yatsuhashi-2':dict(ref=[(5,10,8),(20,24,17),(35,32,27),(50,34,32),(70,24,27)],c=.85,lw=.05,ls=1.1,band=2,out=2),
'suiren-1':dict(ref=[(5,8,4),(25,24,14),(45,34,22),(65,26,18),(85,12,10)],c=.9,lw=.4,soft_=5),
'jigazo-1':dict(ref=(None,ALL,(95,125),50),c=1,soft_=5),
'mugi-2':dict(ref=(None,ALL,(36,80),60),c=1,soft_=6),
'beethoven-1':dict(ref=KON,c=1,gc=14,e=6,band=3,out=4),
'odoriko-1':dict(ref=[(10,6,5),(35,15,9),(60,17,10),(80,10,9),(100,1,3)],c=.9,d='手前の子の衣装が、うすい赤です。本当は、白です。'),
'kiss-1':dict(ref=[(5,0,2),(40,-1,7),(70,-1,10),(100,0,8)],keep=.18,soft_=3,cast=0),
'terrace-1':dict(ref=(None,[(150,560),(760,560),(700,760),(150,900)],(5,17),110),c=1,lw=.35,soft_=6,d='店の日よけが、オレンジ色です。本当は、明るい黄色です。'),
'fue-1':dict(veto=lambda h,s,v:(h>12)&(h<40)&(v>70)|(s<60)&(v>110),ref=KON,c=1,lw=.45,Lt=22,d='ズボンが、紺色です。本当は、赤です。',gc=16,e=6,band=3,out=4),
'ophelia-1':dict(d='ドレスが、うす紅色です。本当は、くすんだ銀色です。',ref=[(5,6,3),(20,16,7),(40,23,9),(60,20,8),(85,8,5)],c=.62,keep=.45),
'yoritomo-1':dict(d='着物が、えんじ色です。本当は、黒です。',veto=lambda h,s,v:v>98,ref=SUOU,c=1,lw=.45,ls=1.2,gc=16,e=10,band=3,out=4),
'mozart-1':dict(ref=KON,c=1,gc=16,e=10,band=3,out=4),
'bach-1':dict(ref=KAMI,c=1,lw=1,Lt=29,gc=18,e=14,band=3,out=4),
'ieyasu-1':dict(veto=lambda h,s,v:(v>120)|((h>45)&(h<106)&(s>45)&(v>45))|((s>110)&(v>75)&((h<14)|(h>168))),ref=AI,c=1,lw=.4,ls=1.2,gc=14,e=8,band=3,out=4),
'shinshitsu-1':dict(ref=(None,ALL,(95,115),60),c=1),
'galette-1':dict(ref='scarf',c=.8,lw=.45,soft_=5),
'nobunaga-1':dict(ref=AI,c=1,soft_=3,d='着物が、青です。本当は、緑です。'),
'hideyoshi-1':dict(d='着物が、水色です。本当は、白です。',ref='ai',c=1,lw=.45,gc=14,e=5,band=3,out=4),
'atake-1':dict(ref='beni',c=.7,soft_=3),
'meninas-1':dict(ref='turban',c=.42,gc=10,e=8,band=3,out=4),
'mimi-1':dict(ref=(None,ALL,(98,125),60),c=.95,soft_=6,d='コートが、青です。本当は、緑です。'),
'arnolfini-1':dict(ref='apron',c=.8,gc=14,e=8,band=3,out=4),
'chugoku-2':dict(ref='velvet',c=.8),'pudding-1':dict(ref=(None,[(560,430),(700,390),(960,420),(980,900),(640,560)],(100,120),60),c=.95),
'bigstick-1':dict(ref=CHA,c=1,d='上着が、茶色です。本当は、青です。'),
'unclesam-2':dict(lw=.4,Lt=22,ref=(None,[(560,480),(870,600),(850,900),(560,900)],(105,130),60),c=1,d='ちょうネクタイが、紺色です。本当は、赤です。',gc=12,e=5,band=3,out=4),
'louis-1':dict(ref='velvet',c=.95,d='手前のカーテンが、緑です。本当は、赤です。',gc=10,e=5,band=3,out=4),
'elizabeth-1':dict(ref=KAMI,c=.8,lw=1,Lt=22,gc=10,e=5,band=3,out=4),
'henry-1':dict(ref='velvet',c=.55,d='後ろのかべが、緑です。本当は、青です。',gc=16,e=10,band=3,out=4),
'luther-1':dict(d='服が、えんじ色です。本当は、黒です。',ref='crimson',c=.7,lw=.15,gc=16,e=10,band=3,out=4),'columbus-1':dict(d='ぼうしが、えんじ色です。本当は、黒です。',veto=lambda h,s,v:(h>4)&(h<22)&(v>58)&(s>70),ref='crimson',c=.75,lw=.4,gc=14,e=8,band=3,out=4),
'washington-1':dict(ref=KAMI,c=1,lw=1,Lt=27,gc=18,e=20,band=11,out=6),
'rousseau-1':dict(veto=lambda h,s,v:(s<78)&(v>128),ref='turban',c=.8,lw=.15,gc=24,e=12,band=3,out=4),
'descartes-1':dict(d='服が、えんじ色です。本当は、黒です。',ref='crimson',c=.7,lw=.3,ls=1.2,gc=12,e=14,band=3,out=4),
'newton-1':dict(ref=KAMI,c=1,lw=1,Lt=26,gc=16,e=16,band=3,out=4),
'shakespeare-1':dict(d='服が、えんじ色です。本当は、黒です。',ref='crimson',c=.7,lw=.3,gc=16,e=12,band=3,out=4),
'handel-1':dict(ref=KAMI,c=1.1,lw=1,Lt=20,dt=.7,band=14,out=14),
'haydn-1':dict(ref='velvet',c=.6,lw=.25,gc=12,e=10,band=3,out=4),
'vivaldi-1':dict(ref=[(0,2,3),(50,3,6),(100,1,5)],lw=1,Lt=26,keep=.5,band=8,out=8),
'chopin-1':dict(ref='olive',c=1.1,d='後ろのかべが、緑っぽい色です。本当は、赤茶色です。',gc=18,e=12,band=3,out=4),
'taikan-1':dict(ref=KON,c=1.2,soft_=3),
'dokuritsu-1':dict(ref='velvet',c=.8,band=3,out=4),
'takauji-1':dict(ref=AI,c=1,lw=.45,veto=lambda h,s,v:(v>105)|((s>110)&(v>60)&((h<14)|(h>168))),hole=60,gc=16,e=10,band=3,out=4),'masamune-1':dict(veto=lambda h,s,v:(s>120)&(v>90)&((h<12)|(h>168)),ref=AI,c=1,lw=.45,gc=10,e=5,band=3,out=4),
'yoshimune-1':dict(veto=lambda h,s,v:(s>120)&(v>110)&((h<14)|(h>168)),d='着物が、えんじ色です。本当は、黒です。',ref=SUOU,c=1,lw=.45,gc=12,e=8,band=3,out=4),
'chatnoir-1':dict(ref=[(5,1,-6),(25,1,-20),(45,-2,-28),(65,-5,-22),(85,-4,-10)],c=1.1,band=2,out=2,keep=.1),
'kakitsu-1':dict(ref='beni',c=1.15,lw=.25,soft_=2),'kohaku-1':dict(ref=[(5,1,-6),(25,1,-20),(45,-2,-28),(65,-5,-22),(85,-4,-10)],c=.9,lw=.35,Lt=38,soft_=4),
'almond-1':dict(ref=[(20,12,4),(45,18,6),(62,20,7),(80,15,5),(95,5,2)],c=1,soft_=3),'almond-2':dict(ref=[(30,20,4),(60,28,6),(80,22,5),(95,10,3)],c=1,lw=.1,soft_=2),
'vertum-1':dict(ref=[(15,-8,10),(35,-18,26),(55,-24,38),(75,-20,40),(90,-8,22)],c=1,band=3,out=4),
'japonaise-1':dict(ref=KON,c=1.35,lw=.15,band=2,out=3),'japonaise-2':dict(ref=[(5,1,1),(20,2,4),(40,3,7),(70,3,9)],c=1,lw=.9,Lt=15,band=3,out=4),
'gokotsu-1':dict(ref=[(5,1,-6),(25,1,-20),(45,-2,-28),(65,-5,-22),(85,-4,-10)],c=1,band=2,out=2),'delaware-2':dict(ref=[(5,-4,3),(20,-12,8),(40,-16,14),(60,-14,16)],c=1,band=2,out=3),
'theresia-1':dict(ref=[(5,1,-6),(25,1,-20),(45,-2,-28),(65,-5,-22),(85,-4,-10)],c=1,band=2,out=3),'ekaterina-1':dict(ref='crimson',c=1,band=2,out=3),'ekaterina-2':dict(ref=[(5,-4,3),(20,-14,8),(40,-20,14),(60,-16,16)],c=1,band=2,out=3),
'erasmus-1':dict(ref=SUOU,c=1.1,lw=.6,Lt=26,gc=12,e=8,band=3,out=4),'copernicus-1':dict(ref=[(5,-3,-3),(25,-13,-6),(45,-19,-7),(65,-17,-5)],c=1,band=3,out=4),
'qianlong-1':dict(ref=[(5,1,-6),(25,1,-20),(45,-2,-28),(65,-5,-22),(85,-4,-10)],c=1.1,band=2,out=2),'yoshimitsu-1':dict(ref=KOKE,c=1.2,soft_=2),
'hasekura-1':dict(ref=[(5,-4,3),(25,-14,8),(45,-22,14),(65,-18,16),(85,-8,10)],c=1,soft_=2),
'murasaki-1':dict(ref=[(5,1,-6),(25,1,-20),(45,-2,-28),(65,-5,-22),(85,-4,-10)],c=.95,band=2,out=2),'norinaga-1':dict(ref=[(5,-4,3),(25,-14,8),(45,-22,14),(65,-18,16),(85,-8,10)],c=1,band=2,out=2),
'norinaga-2':dict(ref=[(30,35,15),(60,42,16),(80,34,12),(95,14,5)],c=1,lw=.35,Lt=66,soft_=1),'peter-1':dict(ref='crimson',c=1,band=2,out=3),
'kuroneko-2':dict(ref=[(5,-4,3),(25,-14,8),(45,-22,14),(65,-18,16),(85,-8,10)],c=1,band=2,out=2),'reiko-1':dict(ref=[(5,1,-6),(25,1,-20),(45,-2,-28),(65,-5,-22),(85,-4,-10)],c=1.1,band=2,out=2),'jishi-1':dict(ref='beni',c=.75,lw=.3,Lt=48,soft_=2),
'shake-1':dict(ref=[(5,2,3),(25,3,7),(50,4,10),(80,3,9)],c=1,lw=.45,Lt=62,band=2,out=3),'gachet-1':dict(ref=[(5,1,-6),(25,1,-20),(45,-2,-28),(65,-5,-22),(85,-4,-10)],c=1,lw=.15,band=2,out=3),'gachet-2':dict(ref=[(5,-4,3),(25,-14,8),(45,-22,14),(65,-18,16),(85,-8,10)],c=1.1,band=2,out=3),
'victoria-1':dict(ref=[(5,1,-6),(25,1,-20),(45,-2,-28),(65,-5,-22),(85,-4,-10)],c=1,band=2,out=3),
'taishi-2':dict(ref=[(5,-3,-2),(25,-14,-3),(45,-22,-4),(65,-20,-4),(90,-6,0)],c=1,band=2,out=3),
'wanderer-1':dict(ref=SUOU,c=1.1,lw=.35,gc=10,e=6,band=3,out=3),
'taishi-1':dict(ref='crimson',c=.9,soft_=4),
'swing-1':dict(ref=[(5,1,-6),(25,1,-16),(45,-1,-22),(65,-4,-20),(80,-5,-13),(95,-2,-4)],c=1,band=3,out=4),
'bar-1':dict(ref=[(15,-8,12),(35,-20,30),(55,-28,46),(72,-24,50),(90,-10,28)],c=.95,band=2,out=2),
'bar-2':dict(ref=[(5,1,1),(20,2,4),(40,3,7),(70,3,9)],c=1,lw=.9,Lt=16,band=3,out=4),
'cards-1':dict(ref=[(5,-4,-3),(20,-11,-7),(40,-18,-9),(60,-18,-6),(80,-10,0)],c=1,band=3,out=3),
'irene-1':dict(ref=[(5,12,5),(25,34,16),(45,46,24),(65,40,17),(85,16,7)],c=1,lw=.1,band=2,out=3),
'etoile-1':dict(ref=[(10,-2,-8),(40,-5,-20),(65,-7,-22),(85,-7,-15),(98,-3,-5)],c=1,veto=lambda h,s,v:(s>95)&((h<18)|(h>165)),band=3,out=6),
'shingen-1':dict(ref=SUOU,c=.75,lw=.1,d='着物が、赤茶色です。本当は、黒っぽい紺色です。',veto=lambda h,s,v:(v>128)&(s>105)&(h<35),band=3,out=3),
'rikyu-1':dict(ref=SUOU,c=.8,lw=.1,d='着物が、赤茶色です。本当は、黒っぽい色です。',gc=12,e=8,band=3,out=4),
'godaigo-1':dict(veto=lambda h,s,v:((h>38)&(h<100)&(s>50))|((s<70)&(v>140)),ref=AI,c=1,gc=40,e=10,band=3,out=4),'yoshitsune-1':dict(ref=AI,c=1.1,gc=24,e=7,band=3,out=4),
'mitsuhide-1':dict(ref=KOKE,c=1,d='後ろの色が、緑です。本当は、赤です。',gc=12,e=8,band=3,out=4),
'genji-1':dict(ref=KOKE,c=1,d='まん中の布の仕切り（几帳）が、緑です。本当は、茶色です。'),
'tadataka-1':dict(ref='kinu',c=.8,d='着物が、茶色です。本当は、緑です。',gc=12,e=6,band=3,out=4),'tadataka-2':dict(ref='ai',c=1.1),
'nanban-1':dict(ref=SUOU,c=1,lw=.45,soft_=3),
}
