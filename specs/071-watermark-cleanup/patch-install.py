import pathlib,json
p=pathlib.Path('specs/071-watermark-cleanup/install.py')
s=p.read_text();needle='# Rewrite existing canonical entries'
insert='''# Restored archives can enter through their CDN crop URL before source.media mapping.
restored=json.loads((b/'src/features/invitation/restoredTemplateAssets.json').read_text(encoding='utf-8-sig'))
for key,v in restored.items():
 if v.get('url') in replacements or any(u in replacements for u in v.get('crops',{}).values()):
  if key not in mapping:mapping[key]=json.loads(json.dumps(v))
  for crop,u in v.get('crops',{}).items():
   if u in replacements:mapping[key].setdefault('crops',{})[crop]=replacements[u]
for config in (b/'public/legacy/cinelove/config').glob('*.json'):
 data=json.loads(config.read_text(encoding='utf-8-sig'))
 for remote,local in data.get('media',{}).items():
  if local in replacements:mapping[remote]={'url':replacements[local],'crops':{}}
'''
assert needle in s;s=s.replace(needle,insert+needle);p.write_text(s)
