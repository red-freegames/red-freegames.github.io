"""切り抜いた絵（<id>-c.webp）のふちに残った、背景の緑・紫をのぞく：python3 tools/despill.py art/<id>-c.webp …  要 numpy pillow scipy"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
for f in sys.argv[1:]:
    im=Image.open(f).convert('RGBA');a=np.asarray(im).astype('f4').copy();al=a[...,3]
    d=edt(al>40);w=np.clip((11-d)/5,0,1)*(al>0);r,g,b=a[...,0],a[...,1],a[...,2]
    mg=np.clip(np.minimum(r,b)-g,0,None);gr=np.clip(g-np.maximum(r,b),0,None)
    ed=(al>0)&(d<4);inn=d>14;sc=lambda s:s[ed].mean()-(.9*s[inn].mean() if inn.any() else 0)
    m,n=sc(mg),sc(gr)
    if max(m,n)<2.2:continue
    if m>n:k=mg*w;a[...,0]-=k;a[...,2]-=k
    else:a[...,1]-=gr*w
    Image.fromarray(a.clip(0,255).astype('u1'),'RGBA').save(f,quality=86,method=6,alpha_quality=90);print(f.split('/')[-1][:-7],'紫' if m>n else '緑',round(float(max(m,n)),1))
