import json
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
b=Path('THIEP_CUOI_ONL/frontend');pub=b/'public'; r=pub/'legacy/cinelove'
a=json.loads((b/'src/features/invitation/cleanedTemplateAssets.json').read_text(encoding='utf8'))
files={p.name:p for p in r.rglob('*') if p.is_file()}
out=Image.new('RGB',(1150,780),'#ddd'); draw=ImageDraw.Draw(out)
for row,n in enumerate([65,59,147,160,139,140]):
 d=json.loads((r/f'config/thiep-cuoi-{n}.json').read_text(encoding='utf8')); seen=set(); i=0
 for k,v in d['nodes'].items():
  key=(v.get('props',{}).get('imgKey') or '').split('?')[0]
  if not key or key in seen:continue
  seen.add(key); url=a.get(key.rsplit('.',1)[0],{}).get('url'); f=pub/url.lstrip('/') if url else files.get(key.split('/')[-1])
  try:
   im=Image.open(f)
   if min(im.size)<230:continue
   im.thumbnail((110,105)); out.paste(im.convert('RGB'),(i*115,row*130));draw.text((i*115,row*130+106),k,fill='black')
   i+=1
   if i>=10:break
  except (OSError,AttributeError):pass
out.save('tmp/dec-assets.jpg')
