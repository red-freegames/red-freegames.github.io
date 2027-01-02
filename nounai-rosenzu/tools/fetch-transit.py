# 駅の id を集めて、12時からの発車を1駅1回だけ取る（結果はためておき、2度は聞かない）
import json,sys,time,os,hashlib,urllib.request,urllib.parse,math,unicodedata
# 使い方：python3 fetch-transit.py <作業フォルダ> osaka nagoya → <作業フォルダ>/osaka.json など（api.js に渡す）
# 作業フォルダに先に置くもの：piuccio/open-data-jp-railway-stations の stations.json、piuccio/open-data-jp-railway-lines の lines.json、
#   smartnews-smri/japan-topography の市区町村の境界 <県番号>.json（大阪27、愛知23）。日付（下の date）は、祝日でない平日にする
D=sys.argv[1];S=json.load(open(D+'/stations.json'));LN={l['ekidata_id']:l['name_kanji'] for l in json.load(open(D+'/lines.json'))};os.makedirs(D+'/cache',exist_ok=True)
def polys(p,name):
    r=[];names=name if isinstance(name,list) else [name]
    for f in json.load(open(f'{D}/{p}.json'))['features']:
        q=f['properties']
        if (q.get('N03_003') or '') in names or (q.get('N03_004') or '') in names or (name=='23区' and (q.get('N03_004') or '').endswith('区')):
            g=f['geometry']
            if g:r+=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
    return r
def inside(ps,x,y):
    for P in ps:
        c=False;R=P[0];j=len(R)-1
        for i in range(len(R)):
            if (R[i][1]>y)!=(R[j][1]>y) and x<(R[j][0]-R[i][0])*(y-R[i][1])/(R[j][1]-R[i][1])+R[i][0]:c=not c
            j=i
        if c:return True
    return False
B='https://api.transit.ls8h.com/api/v1/';last=[0]
def get(path,**q):
    u=B+path+('?'+urllib.parse.urlencode(q) if q else '');k=D+'/cache/'+hashlib.md5(u.encode()).hexdigest()+'.json'
    if os.path.exists(k):return json.load(open(k))
    for n in range(4):
        time.sleep(max(0,last[0]+1.0-time.time()));last[0]=time.time()
        try:
            d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'timetable-research/1.0'}),timeout=40));json.dump(d,open(k,'w'),ensure_ascii=False);return d
        except Exception as e:
            print('ERR',e,path[:80],flush=True);time.sleep(5*(n+1))
CITY={'osaka':('27','大阪市',['大阪梅田','夢洲','大阪難波','大阪上本町','大阪阿部野橋','梅田','なんば','難波','JR難波','心斎橋','四ツ橋','大阪','北新地','西梅田','東梅田','新福島','中之島','渡辺橋','大江橋','なにわ橋','肥後橋','動物園前','西中島南方','野田阪神','玉川','JR淡路','城北公園通','JR野江','大阪天満宮','新加美','土居','滝井','北大阪急行 江坂','今宮戎','北畠','東粉浜','住吉鳥居前'],['布施','河内永和','JR河内永和','俊徳道','JR俊徳道','高井田中央','高井田','長田','荒本','久宝寺','守口市','守口','大日','門真市','門真南','尼崎','大物','江坂','八尾南','堺市','三国ケ丘','中百舌鳥','なかもず','堺','徳庵','JR長瀬','衣摺加美北','長瀬','弥刀','杉本町','浅香山','吹田','相川','庄内','杭瀬','出来島']),
'nagoya':('23','名古屋市',['太閤通','名鉄名古屋','近鉄名古屋','名鉄一宮'],['勝川','枇杷島','赤池','豊田本町','下小田井','清洲','尾張星の宮','味美','豊山','大府','共和','南大高','前後','中京競馬場前','名和','聚楽園','甚目寺','須ケ口','蟹江','近鉄蟹江','伏屋','戸田','印場','旭前','尾張旭','長久手古戦場','はなみずき通','杁ケ池公園','豊明','日進']),
'kobe':('28','神戸市',['神戸三宮','三ノ宮','三宮','高速神戸','三宮・花時計前'],['芦屋','阪神芦屋','芦屋川','朝霧','明石','山陽明石']),
'kyoto':('26','京都市',['京都河原町','祇園四条','三条京阪'],['六地蔵','宇治','黄檗','山科','京阪山科','向日町','東向日','長岡京','大津','びわ湖浜大津','追分','大谷','木幡','西向日']),
'fukuoka':('40',['福岡市','春日市','大野城市','太宰府市','筑紫野市','那珂川市','糸島市','宗像市','福津市','古賀市','新宮町','粕屋町','篠栗町','桂川町','飯塚市','須恵町','宇美町','志免町','基山町','鳥栖市'],['西鉄福岡（天神）','天神南','西鉄千早','西鉄香椎','西鉄二日市','西鉄五条','太宰府','西鉄新宮','福岡空港','橋本','貝塚','姪浜','筑前前原','赤間','鳥栖','桂川','宇美','西戸崎','桜並木','糸島高校前'],[])}
def run(c):
    p,n,ext,bey=CITY[c];ps=polys(p,n);names=[];out={}
    for g in S:
        x=[s for s in g['stations'] if '新幹線' not in LN.get(s['ekidata_line_id'],'')]
        if x and inside(ps,x[0]['lon'],x[0]['lat']):names+=[g['name_kanji']]+[y['name_kanji'] for y in x]
    names=list(dict.fromkeys(names+ext+bey));print(c,'駅名',len(names),flush=True);X=[a for P in ps for a in P[0]];cx=sum(a[0] for a in X)/len(X);cy=sum(a[1] for a in X)/len(X)
    for q in names:
        q=unicodedata.normalize('NFKC',q).split('(')[0]
        for s in (get('locations/suggest',q=q,limit=30) or {}).get('stations',[]):
            if s['kind']!='station' or math.hypot((s['lat']-cy)*111,(s['lon']-cx)*91)>30 or 'shinkansen' in s['feedId'] or 'bus' in s['feedId'].lower():continue
            i=inside(ps,s['lon'],s['lat'])
            if i or s['name'] in names:out[s['id']]={**s,'in':i}
    print(c,'id',len(out),flush=True)
    for i,k in enumerate(out):
        d=get('stations/'+urllib.parse.quote(k,safe='')+'/departures',date='20270113',time='11:58',limit=100);out[k]['dep']=[[x['tripId'],x['routeName'],x.get('headsign',''),x['departureSecs'],x.get('trainType','')] for x in (d or {}).get('departures',[])]
    json.dump(out,open(f'{D}/{c}.json','w'),ensure_ascii=False);print(c,'できた',sum(len(v['dep']) for v in out.values()),flush=True)
for c in sys.argv[2:]:run(c)
