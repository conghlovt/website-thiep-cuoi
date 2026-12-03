import json,pathlib,io,base64,xml.etree.ElementTree as ET,urllib.parse,hashlib
from PIL import Image
out=pathlib.Path('specs/083-full-watermark-audit');pub=pathlib.Path('THIEP_CUOI_ONL/frontend/public');rows=json.loads((out/'inventory.json').read_text(encoding='utf8'));unique={}
for row in rows:
 for a in row.get('images',[]):
  url=urllib.parse.unquote(urllib.parse.urlsplit(a['url']).path)
  unique.setdefault(url,{'url':url,'placements':[]})['placements'].append({'code':row['code'],'slug':row['slug'],'cover':a['cover'],'node':a['node'],'surface':'cover' if a['cover'] else 'body'})
for e in json.loads((out/'thumbnails.json').read_text(encoding='utf8')):
 url=urllib.parse.unquote(urllib.parse.urlsplit(e['url']).path);unique.setdefault(url,{'url':url,'placements':[]})['placements'].append({'code':e['code'],'slug':e['slug'],'cover':False,'node':None,'surface':'thumbnail'})
old=json.loads(pathlib.Path('specs/070-covered-watermark-audit/assets.json').read_text(encoding='utf8'));old_by={e['digest']:e for e in old};flags={e['digest']:e['status'] for e in json.loads(pathlib.Path('specs/070-covered-watermark-audit/findings.json').read_text(encoding='utf8'))}
assets=[];by_digest={};skipped=[];(out/'assets').mkdir(exist_ok=True)
for url,a in unique.items():
 try:
  file=pub/url.lstrip('/');rawfile=file.read_bytes();underlying=None
  if file.suffix.lower()=='.svg':
   tree=ET.fromstring(rawfile);els=[e for e in tree.iter() if e.tag.endswith('image')]
   if not els:skipped.append({'url':url,'reason':'vector-only','brandText':bool(__import__('re').search(rb'cine\s*love|zen\s*love',rawfile,__import__('re').I))});continue
   el=els[0];href=el.attrib.get('href') or el.attrib.get('{http://www.w3.org/1999/xlink}href')
   if href.startswith('data:'):im=Image.open(io.BytesIO(base64.b64decode(href.split(',')[1])))
   else:im=Image.open(pub/href.lstrip('/'))
   im.load();underlying=hashlib.sha256(im.convert('RGB').tobytes()).hexdigest()
   if 'viewBox' in tree.attrib and 'transform' not in el.attrib:
    x,y,w,h=map(float,tree.attrib['viewBox'].replace(',',' ').split());ew=float(el.attrib.get('width',im.width));eh=float(el.attrib.get('height',im.height));ex=float(el.attrib.get('x',0));ey=float(el.attrib.get('y',0));im=im.crop((round((x-ex)*im.width/ew),round((y-ey)*im.height/eh),round((x+w-ex)*im.width/ew),round((y+h-ey)*im.height/eh)))
  else:im=Image.open(file);im.seek(0);im.load()
  if max(im.size)<70:skipped.append({'url':url,'reason':'small raster under 70px','placements':a['placements']});continue
  digest=hashlib.sha256(im.convert('RGB').tobytes()).hexdigest();prior=by_digest.get(digest)
  if prior:prior['placements']+=a['placements'];prior['aliases'].append(url);continue
  a.update(id=len(assets)+1,digest=digest,fileSha256=hashlib.sha256(rawfile).hexdigest(),size=im.size,aliases=[url]);prior_review=old_by.get(digest) or old_by.get(underlying)
  a['priorReview']=flags.get(digest) or flags.get(underlying) or ('reviewed-no-cinelove' if prior_review else None)
  a['priorId']=prior_review['id'] if prior_review else None
  if im.mode in ['RGBA','LA'] or 'transparency' in im.info:
   rgba=im.convert('RGBA');display=Image.new('RGBA',rgba.size,'white');display.alpha_composite(rgba);display=display.convert('RGB')
  else:display=im.convert('RGB')
  a['image']='assets/'+digest+'.jpg'
  if not (out/a['image']).exists():display.save(out/a['image'],quality=96)
  assets.append(a);by_digest[digest]=a
 except Exception as e:skipped.append({'url':url,'reason':str(e),'placements':a['placements']})
(out/'assets.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2),encoding='utf8');(out/'asset-skips.json').write_text(json.dumps(skipped,ensure_ascii=False,indent=2),encoding='utf8')
from collections import Counter
print('templates',len(rows),'unique raster',len(assets),'priorReview',dict(Counter(a['priorReview'] for a in assets)),'skips',len(skipped))
