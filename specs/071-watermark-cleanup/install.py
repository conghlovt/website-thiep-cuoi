import json,pathlib,shutil,base64,xml.etree.ElementTree as ET,re
b=pathlib.Path('THIEP_CUOI_ONL/frontend');out=pathlib.Path('specs/071-watermark-cleanup');folder=b/'public/images/covers/cleaned/batch071';folder.mkdir(parents=True,exist_ok=True)
p=b/'src/features/invitation/cleanedTemplateAssets.json';mapping=json.loads(p.read_text(encoding='utf-8-sig'));before=json.loads((out/'cleanedTemplateAssets-before.json').read_text(encoding='utf-8-sig'));findings=json.loads(pathlib.Path('specs/070-covered-watermark-audit/findings.json').read_text());generated={r['id']:r['path'] for r in json.loads((out/'generated-results.json').read_text(encoding='utf-8-sig')) if r.get('path')};replacements={};installed=[];ET.register_namespace('','http://www.w3.org/2000/svg')
# These pairs have the same full photograph, frame and pixel dimensions.
for alias,master in [(857,103),(773,804)]:
 if master in generated:generated[alias]=generated[master]
for r in findings:
 id=r['id']
 if id not in generated:continue
 clean=folder/f'asset-{id:04}.png';shutil.copyfile(generated[id],clean);newurl='/images/covers/cleaned/batch071/'+clean.name;encoded='data:image/png;base64,'+base64.b64encode(clean.read_bytes()).decode();old=r['url'];fulls=set();paths={old}
 for k,v in before.items():
  if old==v.get('url') or old in v.get('crops',{}).values():
   fulls.add(v['url']);paths.add(v['url']);paths.update(v.get('crops',{}).values())
 for oldurl in sorted(paths):
  target=newurl
  if oldurl.endswith('.svg'):
   file=b/'public'/oldurl.lstrip('/');root=ET.parse(file).getroot();images=[e for e in root.iter() if e.tag.endswith('image')]
   if len(images)!=1:raise ValueError('Unexpected image count '+oldurl)
   el=images[0];el.attrib.pop('{http://www.w3.org/1999/xlink}href',None);el.set('href',encoded);name=f'asset-{id:04}-'+re.sub('[^a-zA-Z0-9_-]','_',file.stem)+'.svg';ET.ElementTree(root).write(folder/name,encoding='utf-8',xml_declaration=True);target='/images/covers/cleaned/batch071/'+name
  replacements[oldurl]=target
  mapping[oldurl]={'url':target,'crops':{}}
 installed.append({'id':id,'codes':r['codes'],'source':old,'url':replacements[old],'full':newurl,'variants':len(paths),'generated':generated[id]})
# Restored archives can enter through their CDN crop URL before source.media mapping.
restored=json.loads((b/'src/features/invitation/restoredTemplateAssets.json').read_text(encoding='utf-8-sig'))
for key,v in restored.items():
 if v.get('url') in replacements or any(u in replacements for u in v.get('crops',{}).values()):
  if key not in mapping:mapping[key]=json.loads(json.dumps(v))
  for crop,u in v.get('crops',{}).items():
   if u in replacements:mapping[key].setdefault('crops',{})[crop]=replacements[u]
for config in (b/'public/legacy/cinelove/config').glob('*.json'):
 data=json.loads(config.read_text(encoding='utf-8-sig'))
 if not isinstance(data,dict):continue
 for remote,local in data.get('media',{}).items():
  if local in replacements:mapping[remote]={'url':replacements[local],'crops':{}}
# Rewrite existing canonical entries and exact aliases while preserving each crop's geometry.
for key,v in list(mapping.items()):
 if v.get('url') in replacements:v['url']=replacements[v['url']]
 for crop,url in list(v.get('crops',{}).items()):
  if url in replacements:v['crops'][crop]=replacements[url]
p.write_text(json.dumps(mapping,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
profile_changes=[]
for name in ['weddingCoverV5Profiles','portraitEntryProfiles','editorialEntryProfiles','atelierEntryProfiles','signatureEntryProfiles','heirloomEntryProfiles']:
 file=b/'src/features/invitation'/f'{name}.json';data=json.loads(file.read_text(encoding='utf-8-sig'));changed=[]
 def rewrite(v):
  if isinstance(v,str):return replacements.get(v,v)
  if isinstance(v,list):return [rewrite(x) for x in v]
  if isinstance(v,dict):return {k:rewrite(x) for k,x in v.items()}
  return v
 for slug,v in data.items():
  new=rewrite(v)
  if new!=v:changed.append(v['code']);data[slug]=new
 if changed:file.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');profile_changes+=changed
(out/'installed.json').write_text(json.dumps(installed,ensure_ascii=False,indent=2),encoding='utf-8');(out/'url-replacements.json').write_text(json.dumps(replacements,indent=2),encoding='utf-8');(out/'profile-changes.json').write_text(json.dumps(sorted(set(profile_changes+json.loads((out/'profile-changes.json').read_text()) if (out/'profile-changes.json').exists() else profile_changes)),indent=2),encoding='utf-8');print('Installed',len(installed),'findings,',len(replacements),'asset URLs; covers',profile_changes)


