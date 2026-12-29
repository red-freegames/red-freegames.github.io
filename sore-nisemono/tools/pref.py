# 都道府県の形（Natural Earth、パブリックドメイン）：python3 -I tools/pref.py ne_10m_admin_1_states_provinces.shp tools/pref.json（pyshp が要る）
# 元：https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_1_states_provinces.zip
import shapefile,json,sys
r=shapefile.Reader(sys.argv[1]);o={}
for s in r.iterShapeRecords():
    d=s.record.as_dict()
    if d['adm0_a3']!='JPN':continue
    p=list(s.shape.parts)+[len(s.shape.points)];o[d['iso_3166_2'][3:]]={'n':d.get('name_ja')or d['name'],'r':[[[round(x,4),round(y,4)]for x,y in s.shape.points[a:b]]for a,b in zip(p,p[1:])if b-a>3]}
print(len(o),{k:(v['n'],len(v['r']),max(map(len,v['r'])))for k,v in sorted(o.items())})
json.dump({k:v['r']for k,v in sorted(o.items())},open(sys.argv[2],'w'))
