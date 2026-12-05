import json,hashlib,re,collections
from pathlib import Path
from PIL import Image,ImageDraw
root=Path('THIEP_CUOI_ONL/frontend/public');files={p.name.lower():p for p in (root/'legacy/cinelove').rglob('*') if p.is_file()};assets=json.loads(Path('THIEP_CUOI_ONL/frontend/src/features/invitation/cleanedTemplateAssets.json').read_text(encoding='utf8'));out=Image.new('RGB',(1400,2400),'#ddd');d=ImageDraw.Draw(out);rows=[];audit={};hashes={}
for row,n in enumerate([35,81,106,74,71,93,90,86,165,51,128,136]):
 slug='phong-bi-do' if n==51 else f'thiep-cuoi-{n}';p=root/f'legacy/cinelove/config/{slug}.json';raw=p.read_bytes();hashes[str(p)]=hashlib.sha256(raw).hexdigest();cfg=json.loads(raw)['nodes'];seen=set();j=0
 audit[str(n)]={'slug':slug,'colors':collections.Counter(v.get('props',{}).get('color') for v in cfg.values()).most_common(8),'dates':[]}
 for k,v in sorted(cfg.items(),key=lambda kv:kv[1].get('props',{}).get('top',0)):
  props=v.get('props',{});text=re.sub('<[^>]*>',' ',props.get('text','')).strip()
  if text and (re.search(r'\b20\d\d\b',text) or 'âm lịch' in text):audit[str(n)]['dates'].append({'node':k,'top':props.get('top'),'text':text})
  key=props.get('imgKey','').split('?')[0]
  if not key or key in seen or key.lower().endswith(('.svg','.gif')):continue
  seen.add(key);asset=assets.get(key.rsplit('.',1)[0],{}).get('url');url=asset or json.loads(raw).get('media',{}).get('https://assets.cinelove.me/'+key);p=root/url.lstrip('/') if url else files.get(key.split('/')[-1].lower())
  if not p or not p.exists():continue
  try:
   im=Image.open(p).convert('RGB')
   if im.width<300 or im.height<250:continue
   if j<10:
    im.thumbnail((130,160));x=j*140;y=row*200;out.paste(im,(x,y+25));d.text((x,y),f'{n} {k}',fill='black');rows.append([n,k,'/'+p.relative_to(root).as_posix()]);j+=1
  except:pass
out.save('tmp/next-twelve-photos.jpg');Path('tmp/next-twelve-photos.json').write_text(json.dumps(rows),encoding='utf8');r=Path('specs/068-twelve-source-matched-covers');r.mkdir(exist_ok=True);(r/'source-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf8');(r/'baseline-hashes.json').write_text(json.dumps(hashes,indent=2))
for name in ['THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json','THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json']:
 p=Path(name);(r/(p.parent.name+'-catalog-before.json')).write_bytes(p.read_bytes())
