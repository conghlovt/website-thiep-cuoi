import pathlib,json
from PIL import Image,ImageOps
import numpy as np
b=pathlib.Path('specs/084-watermark-repair');pub=pathlib.Path('THIEP_CUOI_ONL/frontend/public');gs=json.loads((b/'groups.json').read_text(encoding='utf8'));targets=[g for g in gs if g['id'] in [12,15,17,18,19]]
def feature(im):
 im=ImageOps.grayscale(im).resize((33,32));a=np.array(im);return (a[:,1:]>a[:,:-1]).flatten()
pool=[]
for folder in [pub/'legacy/cinelove/inpainted',pub/'legacy/cinelove/cleaned',pub/'legacy/cinelove/repaired',pub/'images/covers/cleaned']:
 for f in folder.rglob('*'):
  if f.suffix.lower() not in ['.webp','.png','.jpg','.jpeg']:continue
  try:
   im=Image.open(f);pool.append((f,im.size,feature(im)))
  except Exception:pass
out=[]
for g in targets:
 im=Image.open(g['input']);feat=feature(im);ratio=im.width/im.height;rank=[]
 for f,size,other in pool:
  if abs(size[0]/size[1]/ratio-1)>.025:continue
  distance=int(np.count_nonzero(feat!=other));rank.append((distance,'/'+f.relative_to(pub).as_posix(),size))
 rank.sort();out.append({'group':g['id'],'matches':rank[:8]});print(g['id'],rank[:4])
(b/'matches.json').write_text(json.dumps(out,indent=2),encoding='utf8')
