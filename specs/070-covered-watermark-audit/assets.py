import json,pathlib,io,base64,xml.etree.ElementTree as ET,urllib.parse,hashlib
from PIL import Image,ImageDraw
out=pathlib.Path('specs/070-covered-watermark-audit');pub=pathlib.Path('THIEP_CUOI_ONL/frontend/public');rows=json.loads((out/'rendered-inventory.json').read_text())+json.loads((out/'body-inventory.json').read_text());unique={}
for row in rows:
 for a in row.get('images',[]):
  url=a['url'];url=urllib.parse.urlsplit(url).path;key=url
  unique.setdefault(key,{'url':url,'codes':[],'placements':[]})
  if row['code'] not in unique[key]['codes']:unique[key]['codes'].append(row['code'])
  unique[key]['placements'].append({'code':row['code'],'cover':a['cover'],'node':a['node']})
assets=[];(out/'assets').mkdir(exist_ok=True)
for url,a in unique.items():
 try:
  file=pub/urllib.parse.unquote(url).lstrip('/')
  if file.suffix.lower()=='.svg':
   tree=ET.parse(file);els=[e for e in tree.getroot().iter() if e.tag.endswith('image')]
   if not els:continue
   href=els[0].attrib.get('href') or els[0].attrib.get('{http://www.w3.org/1999/xlink}href')
   if href.startswith('data:'):im=Image.open(io.BytesIO(base64.b64decode(href.split(',')[1])))
   else:im=Image.open(pub/href.lstrip('/'))
  else:im=Image.open(file)
  if max(im.size)<200:continue
  raw=im.convert('RGB');digest=hashlib.sha256(raw.tobytes()).hexdigest()
  prior=next((b for b in assets if b['digest']==digest),None)
  if prior:
   prior['codes']=list(dict.fromkeys(prior['codes']+a['codes']));prior['placements']+=a['placements'];continue
  a.update(id=len(assets)+1,digest=digest,size=im.size);raw.save(out/'assets'/f"{a['id']:03}.jpg",quality=95);assets.append(a)
 except Exception as e:a['error']=str(e)
(out/'assets.json').write_text(json.dumps(assets,indent=2));print('templates',len(rows),'unique assets',len(assets),'rendered URLs',len(unique))
for start in range(0,len(assets),20):
 sheet=Image.new('RGB',(1800,2000),'#eee');draw=ImageDraw.Draw(sheet)
 for k,a in enumerate(assets[start:start+20]):
  im=Image.open(out/'assets'/f"{a['id']:03}.jpg");im.thumbnail((355,465));sheet.paste(im,(k%5*360+(360-im.width)//2,k//5*500+30));draw.text((k%5*360+5,k//5*500+8),str(a['id'])+' '+','.join(a['codes'])[:40],fill='black')
 sheet.save(out/f'assets-{start//20+1:02}.jpg',quality=93)
