# 名画のニセモノを作る：python3 -I tools/paint.py 元絵のフォルダ（id.png、長辺1100〜1200px） [id ...]
# できるもの：img/id-0.webp（本物）、img/id-1.webp〜（ニセモノ）、tools/paint-番号入り一覧 paint.json
import sys,os,json,math
import cv2,numpy as np
SRC=sys.argv[1];ONLY=sys.argv[2:];HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'../img')
rng=np.random.default_rng(7)
def poly(im,*ps):
    m=np.zeros(im.shape[:2],np.uint8)
    for p in ps:cv2.fillPoly(m,[np.array(p,np.int32)],255)
    return m
def ell(im,cx,cy,rx,ry,a=0):
    m=np.zeros(im.shape[:2],np.uint8);cv2.ellipse(m,(cx,cy),(rx,ry),a,0,360,255,-1);return m
def soft(m,s):return cv2.GaussianBlur(m,(0,0),s).astype(np.float32)[...,None]/255
def mix(a,b,m):return np.clip(a*(1-m)+b*m,0,255).astype(np.uint8)
def fill(im,m,pad=140,feather=1.6):
    '''まわりの絵の具をずらして、くりぬいた所を埋める'''
    ys,xs=np.where(m);y0,y1,x0,x1=max(0,ys.min()-pad),min(im.shape[0],ys.max()+pad),max(0,xs.min()-pad),min(im.shape[1],xs.max()+pad)
    c=im[y0:y1,x0:x1];cm=m[y0:y1,x0:x1];lab=cv2.cvtColor(c,cv2.COLOR_BGR2Lab);d=np.zeros_like(lab);cv2.xphoto.inpaint(lab,np.where(cm>0,0,255).astype(np.uint8),d,cv2.xphoto.INPAINT_SHIFTMAP)
    d=cv2.cvtColor(d,cv2.COLOR_Lab2BGR);o=im.copy();o[y0:y1,x0:x1]=mix(c,d,np.maximum(soft(cm,feather),(cm>0)[...,None].astype(np.float32)));return o
def copy(im,m,dx,dy,f=2.5,src=None):
    '''(dx,dy)だけ離れた所の絵を、m の中へ写す'''
    s=np.roll(im if src is None else src,(-dy,-dx),(0,1));return mix(im,s,soft(m,f))
def clone(im,m,dx,dy):
    s=np.roll(im,(-dy,-dx),(0,1));ys,xs=np.where(m);c=(int(xs.min()+xs.max())//2,int(ys.min()+ys.max())//2);return cv2.seamlessClone(s,im,m,c,cv2.NORMAL_CLONE)
def flip(im):return im[:,::-1].copy()
def flipin(im,cx,m,f=5):
    s=np.zeros_like(im);w=im.shape[1]
    xs=np.clip(2*cx-np.arange(w),0,w-1);return mix(im,im[:,xs],soft(m,f))
def recol(im,m,fn,f=1.2):
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32);return mix(im,cv2.cvtColor(np.clip(fn(h),0,255).astype(np.uint8),cv2.COLOR_HSV2BGR),soft(m,f))
def hue(im,m,lo,hi):
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)[...,0];return np.where((h>=lo)&(h<=hi)&(m>0),255,0).astype(np.uint8)
def warp(im,*ps):
    '''(x,y,dx,dy,r)：(x,y)のまわりを(dx,dy)だけ引っぱる'''
    h,w=im.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32);mx,my=X.copy(),Y.copy()
    for x,y,dx,dy,r in ps:
        g=np.exp(-((X-x)**2+(Y-y)**2)/(2*(r/2)**2));mx-=dx*g;my-=dy*g
    return cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def grain(im,m,s):return mix(im,im+rng.normal(0,s,im.shape[:2])[...,None],soft(m,1.5))
def box(im,x0,y0,x1,y1,p=12):
    h,w=im.shape[:2];return[round(v,1)for v in((x0-p)/w*100,(y0-p)/h*100,(x1-x0+2*p)/w*100,(y1-y0+2*p)/h*100)]
exec(open(os.path.join(HERE,'dye.py')).read())
exec(open(os.path.join(HERE,'gone.py')).read())
ITEMS=[]
def add(id,n,by,lv,t,fakes,**o):
    global rng
    if ONLY and id not in ONLY:return
    rng=np.random.default_rng(7) # 1点だけ作り直しても、全部作り直しても、同じ絵になる
    p=os.path.join(SRC,id+'.png')
    if not os.path.exists(p):print('絵がない',id);return
    im=cv2.imread(p);h,w=im.shape[:2]
    def out(k,i):cv2.imwrite(os.path.join(OUT,f'{id}-{k}.webp'),i,[cv2.IMWRITE_WEBP_QUALITY,82]);return f'{id}-{k}.webp'
    it={**dict(id=id,g='art',n=n,by=by,lv=lv,ar=round(w/h,4),r=out(0,im),f=[],t=t),**o}
    for k,(d,l,fn)in enumerate(fakes(im) if callable(fakes) else fakes):
        CUR[0]=f'{id}-{k+1}';d=DYE.get(CUR[0],{}).get('d',d);r=fn(im);i,b=r if isinstance(r,tuple)else(r,None);assert i.shape==im.shape;f=dict(s=out(k+1,i),d=d,lv=l)
        if b:f['b']=b
        it['f'].append(f)
    ITEMS.append(it);print(id)
MIR='左右が逆です。'

def brows(im):
    o=im.astype(np.float32);L=np.zeros(im.shape[:2],np.float32)
    for x0,x1,y,rise,tilt in((288,341,254,7,0),(378,452,252,8,2)):
        for i in range(330):
            u=rng.random();x=x0+(x1-x0)*u;c=y-rise*math.sin(math.pi*(.15+.8*u))+tilt*(u-.5)*2;th=5.6*math.sin(math.pi*min(1,.12+u*.95))**.6
            v=c+rng.normal(0,th*.5);a=(-.55 if x<360 else .55)*(1-u if x<360 else u)-(.25 if x>360 else -.25);ln=rng.uniform(4,8);cv2.line(L,(int(x*16),int(v*16)),(int((x+ln*math.cos(a))*16),int((v+ln*math.sin(a))*16)),1,1,cv2.LINE_AA,4)
    L=cv2.GaussianBlur(L,(0,0),1.5);m=np.clip(L*.5,0,.5)[...,None];o=o*(1-m)+np.array([14,30,52])*m
    return np.clip(o,0,255).astype(np.uint8),box(im,286,222,456,276,6)
add('mona','モナ・リザ','レオナルド・ダ・ヴィンチ',1,'本物のモナ・リザには、眉毛がありません。描いたあとで、消えてしまったという説もあります。',[
 ('眉毛が、描き足されています。',2,brows),
 (MIR+'本当は、向かって左を向いて座っています。',2,flip),
 ('口もとが下がって、笑っていません。',3,lambda im:(warp(im,(332,369,2,6,30),(396,364,-2,8,32)),box(im,328,356,398,384)))],demo=1)
def pearl(im):
    m=ell(im,641,650,33,38);cv2.fillPoly(m,[np.array([(560,730),(600,700),(640,686),(700,676),(700,760),(560,760)])],0);o=grain(cv2.inpaint(im,m,6,cv2.INPAINT_TELEA),m,2.5);return o,box(im,618,624,670,690)
def turban(im):
    m=hue(im,poly(im,[(300,190),(560,120),(760,230),(800,330),(880,480),(880,800),(800,800),(740,600),(620,540),(420,370),(330,360)]),92,125);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7)))
    def f(h):h[...,0]=(h[...,0]+76)%180;h[...,1]*=.95;return h
    return recol(im,m,f),box(im,325,170,690,480,0)
add('pearl','真珠の耳飾りの少女','ヨハネス・フェルメール',1,'耳飾りは、白い絵の具を2か所のせただけで描かれています。耳につなぐ金具は、見つかっていません。',[
 ('耳飾りの真珠が、ありません。',1,pearl),('頭の布が、赤になっています。本当は、青です。',1,turban),(MIR+'本当は、向かって左の肩ごしにふり向いています。',2,flip)])
def moon(im):
    return flipin(im,1000,ell(im,1000,153,70,70),6),box(im,935,85,1065,222,4)
def venus_star(im):
    m=ell(im,390,463,74,74);return copy(im,m,158,4,7),box(im,312,385,468,541,0)
add('starry','星月夜','フィンセント・ファン・ゴッホ',2,'星は11個、月は右上に1つ。いちばん明るい白い星は、夜明け前の金星だと言われています。',[
 ('月の向きが、左右逆です。本当は、左側が光っています。',3,moon),('糸杉の右にある、いちばん大きい白い星が、ありません。',2,venus_star),(MIR+'本当は、糸杉が左、月が右です。',2,flip)])
def two_men(im):
    m=cv2.dilate(poly(im,[(8,410),(66,405),(64,520),(50,640),(20,640),(14,520)],[(62,415),(118,418),(116,560),(106,655),(68,655),(64,540)]),np.ones((9,9)));return fill(im,m,170,8),box(im,8,405,120,655,4)
def blue_sky(im):
    m=poly(im,[(0,0),(905,0),(905,330),(560,370),(420,350),(0,330)])
    def f(h):h[...,0]=(h[...,0]+98)%180;h[...,1]*=.85;return h
    return recol(im,m,f,18)
add('scream','叫び','エドヴァルド・ムンク',2,'叫んでいるのは、この人ではありません。自然をつらぬく叫びを聞いて、耳をふさいでいる絵です。',[
 ('空が、青くなっています。本当は、赤い夕焼けです。',1,blue_sky),('橋の奥にいた、ふたりの人がいません。',2,two_men)])
def dog(im):
    m=cv2.dilate(poly(im,[(415,600),(425,555),(452,515),(520,498),(548,470),(590,470),(590,492),(548,497),(530,520),(532,604),(505,604),(496,560),(474,556),(470,622),(420,625)]),np.ones((9,9)));return fill(im,m,120,2),box(im,418,468,588,622,2)
def white_girl(im):
    m=cv2.dilate(poly(im,[(470,284),(530,284),(530,330),(526,395),(515,430),(490,430),(474,395)]),np.ones((5,5)));return fill(im,m,110,2),box(im,474,282,526,428,4)
def monkey(im):
    m=cv2.dilate(poly(im,[(770,585),(800,566),(858,566),(858,600),(846,640),(828,650),(808,640),(800,655),(778,655),(772,620)]),np.ones((11,11)));return copy(im,m,-196,4,3),box(im,768,566,858,655,0)
add('jatte','グランド・ジャット島の日曜日の午後','ジョルジュ・スーラ',3,'小さな点だけで描いた、大きな絵です。横幅は約3メートル。完成まで、2年ほどかかりました。',[
 ('手前にいる、黒い犬がいません。',2,dog),('右の女の人が連れている、サルがいません。',3,monkey)])
def blue_kimono(im):
    m=poly(im,[(20,440),(200,440),(280,450),(400,560),(400,1080),(20,1080)]);h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);r=(((h[...,0]<7)|(h[...,0]>172))&(h[...,1]>120)&(m>0)).astype(np.uint8)*255
    def f(h):h[...,0]=(h[...,0]+108)%180;return h
    return recol(im,r,f,.8)
add('mikaeri','見返り美人','菱川師宣',2,'顔だけが見えて、体は後ろ向き。髪の形も帯の結び方も、当時の最新の流行です。切手にもなりました。',[
 ('着物が、青になっています。本当は、赤です。',1,blue_kimono),(MIR+'本当は、向かって右を見ています。',2,flip)])
def boy(im):
    m=cv2.dilate(poly(im,[(225,640),(262,630),(305,655),(306,700),(330,790),(322,835),(212,835),(204,780),(222,710)]),np.ones((13,13)));return copy(im,m,-122,0,6),box(im,206,632,326,832,6)
def red_parasol(im):
    m=hue(im,poly(im,[(235,150),(300,60),(400,8),(560,40),(632,120),(560,170),(525,215),(440,215),(405,262),(300,235)]),22,98);m=cv2.dilate(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9))),np.ones((3,3)))
    def f(h):h[...,0]=(177+(h[...,0]-60)*.12)%180;h[...,1]=h[...,1]*1.1+20;h[...,2]*=1.25;return h
    return recol(im,m,f),box(im,245,10,622,255,0)
add('parasol','散歩、日傘をさす女性','クロード・モネ',2,'モデルは、モネの妻カミーユと、息子のジャン。日傘は、緑です。',[
 ('左にいた男の子が、いません。',2,boy),('日傘が、赤くなっています。本当は、緑です。',2,red_parasol)])
def nofuji(im):
    m=poly(im,[(636,526),(660,510),(690,476),(708,474),(724,488),(745,512),(775,532),(785,538),(772,540),(740,539),(690,541),(672,535),(650,528)]);o=im.astype(np.float32)
    for y in range(470,545):
        a,b=im[y,598:628].mean(0),im[y,786:800].mean(0)
        if y>512:a,b=a512,b512
        else:a512,b512=a,b
        t=np.clip((np.arange(im.shape[1])-628)/158,0,1)[:,None];o[y]=a*(1-t)+b*t
    a=np.roll(im,72,0).astype(np.float32);o=o+np.clip(a-cv2.GaussianBlur(a,(0,0),5),-16,14)
    return mix(im,o,soft(cv2.dilate(m,np.ones((3,3))),1)),box(im,636,470,786,540,6)
def noboat(im):
    m=poly(im,[(880,470),(960,395),(1012,380),(1016,395),(985,440),(930,480),(890,500),(880,500)]);return fill(im,m,120,2),box(im,880,385,1014,500,4)
add('wave','神奈川沖浪裏','葛飾北斎',2,'大波の向こうに、小さく富士山。題名は「富嶽三十六景」の1枚で、主役は波ではなく富士山です。',[
 ('奥にあるはずの、富士山がありません。',2,nofuji),(MIR+'本当は、波が左から右へくずれます。',2,flip)],demo=1)
for _f in('paint2.py','paint3.py','paint4.py','paint5.py','paint6.py'):exec(open(os.path.join(HERE,_f)).read())
# いくつも同時に動かしてよい（鍵をかけて、順番に書きこむ）
import fcntl
with open(os.path.join(HERE,'.paint.lock'),'w')as _k:
    fcntl.flock(_k,fcntl.LOCK_EX);P=os.path.join(HERE,'paint.json');old={}if not ONLY or not os.path.exists(P)else{i['id']:i for i in json.load(open(P))}
    old.update({i['id']:i for i in ITEMS});json.dump(list(old.values()),open(P,'w'),ensure_ascii=False);print(len(old),'点')
