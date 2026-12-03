import pathlib,json,hashlib,xml.etree.ElementTree as ET,base64,io
from PIL import Image
pub=pathlib.Path('THIEP_CUOI_ONL/frontend/public');out=pathlib.Path('specs/084-watermark-repair');findings=json.loads(pathlib.Path('specs/083-full-watermark-audit/findings.json').read_text(encoding='utf8'));registry=json.loads(pathlib.Path('THIEP_CUOI_ONL/frontend/src/features/invitation/cleanedTemplateAssets.json').read_text(encoding='utf8'));groups={}
(out/'inputs').mkdir(exist_ok=True)
for a in findings:
 p=pub/a['url'].lstrip('/');crop=None
 if p.suffix=='.svg':
  r=ET.parse(p).getroot();e=next(e for e in r.iter() if e.tag.endswith('image'));href=e.attrib.get('href') or e.attrib.get('{http://www.w3.org/1999/xlink}href');raw=base64.b64decode(href.split(',')[1]);im=Image.open(io.BytesIO(raw));crop={k:v for k,v in r.attrib.items()};digest=hashlib.sha256(im.convert('RGB').tobytes()).hexdigest()
 else:raw=p.read_bytes();im=Image.open(p);digest=hashlib.sha256(im.convert('RGB').tobytes()).hexdigest()
 g=groups.setdefault(digest,{'id':len(groups)+1,'digest':digest,'size':im.size,'input':str(out/'inputs'/(digest[:16]+'.png')),'views':[],'candidates':[]});g['views'].append({'id':a['id'],'url':a['url'],'crop':crop,'aliases':a['aliases'],'placements':a['placements']});im.save(g['input'])
for g in groups.values():
 urls={v['url'] for v in g['views']}
 for k,v in registry.items():
  if k in urls or v['url'] in urls or any(u in urls for u in v.get('crops',{}).values()):g['candidates'].append({'key':k,'url':v['url'],'crops':v.get('crops',{})})
(out/'groups.json').write_text(json.dumps(list(groups.values()),ensure_ascii=False,indent=2),encoding='utf8');(out/'registry-before.json').write_text(json.dumps(registry,ensure_ascii=False,indent=2),encoding='utf8')
for g in groups.values():print(g['id'],g['size'],[v['id'] for v in g['views']],len(g['candidates']),g['input'])
