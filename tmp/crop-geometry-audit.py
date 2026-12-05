import json,pathlib,xml.etree.ElementTree as E
from PIL import Image
p=pathlib.Path('THIEP_CUOI_ONL/frontend');m=json.loads((p/'src/features/invitation/cleanedTemplateAssets.json').read_text(encoding='utf-8-sig'));rows=json.loads(pathlib.Path('specs/070-covered-watermark-audit/findings.json').read_text())
for r in rows:
 if not r['url'].endswith('.svg'):continue
 root=E.parse(p/'public'/r['url'].lstrip('/')).getroot();el=next(x for x in root.iter() if x.tag.endswith('image'));h=el.attrib.get('href') or el.attrib.get('{http://www.w3.org/1999/xlink}href');v=[v for v in m.values() if r['url'] in v.get('crops',{}).values()];full=v[0]['url'] if v else None
 print(r['id'],'svg',root.attrib,'img',{k:v for k,v in el.attrib.items() if not k.endswith('href')},'href',h[:65], 'canonical',full, Image.open(p/'public'/full.lstrip('/')).size if full else '')
