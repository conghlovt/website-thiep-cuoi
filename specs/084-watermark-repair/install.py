import json,pathlib,shutil,base64,xml.etree.ElementTree as ET,re,math,hashlib
from PIL import Image
b=pathlib.Path('specs/084-watermark-repair');pub=pathlib.Path('THIEP_CUOI_ONL/frontend/public');folder=pub/'images/covers/cleaned/batch084';folder.mkdir(parents=True,exist_ok=True);ET.register_namespace('','http://www.w3.org/2000/svg');ns='{http://www.w3.org/2000/svg}'
groups=json.loads((b/'groups.json').read_text(encoding='utf8'));before=json.loads((b/'registry-before.json').read_text(encoding='utf8'));mapping=json.loads(pathlib.Path('THIEP_CUOI_ONL/frontend/src/features/invitation/cleanedTemplateAssets.json').read_text(encoding='utf8'));findings=json.loads(pathlib.Path('specs/083-full-watermark-audit/findings.json').read_text(encoding='utf8'));ocr={x['digest']:x for x in map(json.loads,pathlib.Path('specs/083-full-watermark-audit/ocr.jsonl').read_text(encoding='utf8').splitlines())};generated={r['id']:r for r in json.loads((b/'generated.json').read_text(encoding='utf8'))}
chosen={1:'/images/covers/cleaned/batch071/asset-1012.png',2:'/legacy/cinelove/inpainted/89a95cf500753c3a61fc22d3.webp',3:'/legacy/cinelove/inpainted/7fd04c0f2eba5a0f37a1ffaf.webp',4:'/legacy/cinelove/inpainted/c531353eb5a5bdf7a5444aed.webp',5:'/legacy/cinelove/inpainted/343fd0111eb2a085227a08c6.webp',6:'/legacy/cinelove/inpainted/196ca18ad6573d7fbd49676d.webp',7:'/images/covers/cleaned/batch071/asset-1151.png',8:'/legacy/cinelove/inpainted/25a15a8ce07a449a9f29b28c.png',9:'/images/covers/cleaned/batch071/asset-0533.png',10:'/legacy/cinelove/inpainted/2c816a1baaf1904da3af9b1a.webp',11:'/legacy/cinelove/inpainted/96133f2d1e67c961251e49aa.webp',13:'/legacy/cinelove/inpainted/f61932890261854a6e369fa4.webp',14:'/legacy/cinelove/inpainted/2c816a1baaf1904da3af9b1a.webp',16:'/legacy/cinelove/inpainted/e46759995a915be1e457f3c6.webp'}
replacement={};installed=[];patches=[]
restored=json.loads((pub.parent/'src/features/invitation/restoredTemplateAssets.json').read_text(encoding='utf8'))
generated.update({r['id']:r for r in json.loads((b/'generated-extra.json').read_text(encoding='utf8'))})
generated[2733]=json.loads((b/'generated-skirt.json').read_text(encoding='utf8'))
# Reuse a single retouch through the original collage coordinates for narrower
# views of the same photograph; never resize a portrait into a landscape crop.
shared={2180:(1517,0,-5,510,401),2188:(1517,0,-8,510,401),2193:(1521,5,8,238,353)}
for key in [10,11,14,16]:chosen.pop(key)
manual={
1537:[[(90,46),(195,1),(206,20),(99,65)]],
2184:[[(91,60),(196,14),(208,34),(99,79)],[(177,237),(281,192),(294,214),(184,261)]],
2306:[[(273,313),(367,273),(377,295),(286,334)]],
2478:[[(161,88),(205,71),(212,95),(171,110)],[(364,761),(412,744),(419,775),(370,789)]],
1517:[[(88,49),(192,5),(201,24),(98,68)],[(154,194),(228,159),(237,179),(165,216)],[(185,220),(310,163),(321,187),(198,244)],[(210,344),(292,310),(302,332),(220,365)],[(288,385),(375,346),(385,367),(299,404)]],
1525:[[(66,54),(143,19),(154,39),(77,75)],[(121,245),(205,205),(218,228),(131,265)],[(182,427),(264,392),(278,414),(192,450)]],
1521:[[(42,47),(107,18),(117,36),(49,65)],[(80,184),(148,155),(157,177),(89,204)],[(128,328),(194,297),(204,318),(137,347)]]}
manual[2180]=[[(x,y-5) for x,y in p] for p in manual[1517]]
manual[2188]=[[(x,y-8) for x,y in p] for p in manual[1517]]
manual[2193]=[[(x+5,y+8) for x,y in p] for p in manual[1521]]
for key in [2180,2188]:
 manual[key]+=[[(68,45),(217,-18),(231,18),(83,84)],[(137,198),(301,126),(326,192),(151,267)]]
manual[2193]+=[[(48,44),(112,16),(122,38),(56,64)]]
def data(path):
 path=pathlib.Path(path);ext=path.suffix.lower();return 'data:image/'+({'jpg':'jpeg','jpeg':'jpeg','webp':'webp','png':'png'}.get(ext[1:],'png'))+';base64,'+base64.b64encode(path.read_bytes()).decode()
def polygons(a):
 w,h=a['size'];out=[]
 for hit in ocr[a['digest']]['hits']:
  points=hit['points'];angle=hit['angle']
  if angle:
   rw,rh=Image.new('RGB',(w,h)).rotate(angle,expand=True).size;theta=math.radians(angle);c,s=math.cos(theta),math.sin(theta)
   points=[(c*(x-rw/2)-s*(y-rh/2)+w/2,s*(x-rw/2)+c*(y-rh/2)+h/2) for x,y in points]
  cx=sum(p[0] for p in points)/len(points);cy=sum(p[1] for p in points)/len(points)
  # Expand the narrow text quadrilateral so outlined letters and feathering fit.
  out.append([(x+(x-cx)/max(math.hypot(x-cx,y-cy),1)*7,y+(y-cy)/max(math.hypot(x-cx,y-cy),1)*7) for x,y in points])
 return out
for g in groups:
 if g['id'] in chosen:
  original=pub/chosen[g['id']].lstrip('/');im=Image.open(original);ratio=im.width/im.height/(g['size'][0]/g['size'][1]);assert abs(ratio-1)<.025,(g['id'],im.size,g['size'])
  master=folder/('source-'+str(g['id'])+original.suffix);shutil.copy2(original,master);encoded=data(master)
  for v in g['views']:
   for index,alias in enumerate(v['aliases']):
    if alias.endswith('.svg'):
     root=ET.parse(pub/alias.lstrip('/')).getroot();el=next(e for e in root.iter() if e.tag.endswith('image'));el.attrib.pop('{http://www.w3.org/1999/xlink}href',None);el.set('href',encoded);name='view-'+str(v['id'])+('' if index==0 else '-alias-'+str(index))+'.svg';ET.ElementTree(root).write(folder/name,encoding='utf8',xml_declaration=True)
    else:name=master.name
    replacement[alias]='/images/covers/cleaned/batch084/'+name
   new=replacement[v['url']]
   installed.append({'id':v['id'],'group':g['id'],'source':v['url'],'url':new,'method':'reviewed existing same photograph','master':chosen[g['id']]})
 else:
  for v in g['views']:
   a=next(a for a in findings if a['id']==v['id']);gen=pathlib.Path(generated[shared.get(v['id'],(v['id'],))[0]]['path']);patch=folder/('patch-'+str(v['id'])+'.png');shutil.copy2(gen,patch);w,h=a['size'];root=ET.Element(ns+'svg',{'width':str(w),'height':str(h),'viewBox':f'0 0 {w} {h}'})
   if v['id']==2733:
    # This already reviewed retouch retains the original faces. Repair just the
    # final ghost letters in the lower skirt, never replace the whole portrait.
    base=pub/'legacy/cinelove/inpainted/f58857baa8318aea7d553d66.webp';base_el=ET.SubElement(root,ns+'image',{'width':str(w),'height':str(h),'href':data(base),'preserveAspectRatio':'none'});pts=[[(274,603),(337,576),(353,611),(290,639)]]
   else:
    source_root=ET.parse(pub/v['url'].lstrip('/')).getroot();source_el=next(e for e in source_root.iter() if e.tag.endswith('image'));view=list(map(float,source_root.attrib['viewBox'].split()));x,y,_,_=view;attrs=dict(source_el.attrib);attrs['x']=str(float(attrs.get('x',0))-x);attrs['y']=str(float(attrs.get('y',0))-y);ET.SubElement(root,ns+'image',attrs);pts=polygons(a)+manual.get(v['id'],[])
   defs=ET.SubElement(root,ns+'defs');flt=ET.SubElement(defs,ns+'filter',{'id':'edge','x':'-15%','y':'-15%','width':'130%','height':'130%'});ET.SubElement(flt,ns+'feGaussianBlur',{'stdDeviation':'2.5'})
   placement=(2733,250,550,150,125) if v['id']==2733 else shared.get(v['id'],(v['id'],0,0,w,h))
   sections=[pts]
   if v['id'] in [1517,2180,2188]:
    sections=[[p for p in pts if min(y for x,y in p)<270],[p for p in pts if min(y for x,y in p)>=270]]
    tone=ET.SubElement(defs,ns+'filter',{'id':'fabric-tone','color-interpolation-filters':'sRGB'});transfer=ET.SubElement(tone,ns+'feComponentTransfer')
    for channel,offset in zip('RGB',[10/255,13/255,15/255]):ET.SubElement(transfer,ns+'feFunc'+channel,{'type':'linear','slope':'1','intercept':str(offset)})
   for index,section in enumerate(sections):
    maskid='repair-'+str(index);mask=ET.SubElement(defs,ns+'mask',{'id':maskid,'maskUnits':'userSpaceOnUse','x':'0','y':'0','width':str(w),'height':str(h)});ET.SubElement(mask,ns+'rect',{'width':str(w),'height':str(h),'fill':'black'});area=ET.SubElement(mask,ns+'g',{'fill':'white','filter':'url(#edge)'})
    for p in section:ET.SubElement(area,ns+'polygon',{'points':' '.join(f'{x:.3f},{y:.3f}' for x,y in p),'stroke':'white','stroke-width':'8','stroke-linejoin':'round'})
    attrs={'x':str(placement[1]),'y':str(placement[2]),'width':str(placement[3]),'height':str(placement[4]),'href':data(patch),'preserveAspectRatio':'none','mask':f'url(#{maskid})'}
    if index==1:attrs['filter']='url(#fabric-tone)'
    ET.SubElement(root,ns+'image',attrs)
   name='view-'+str(v['id'])+'.svg';ET.ElementTree(root).write(folder/name,encoding='utf8',xml_declaration=True);new='/images/covers/cleaned/batch084/'+name
   for alias in v['aliases']:replacement[alias]=new
   record={'id':v['id'],'group':g['id'],'source':v['url'],'url':new,'method':'localized built-in image_gen patch over original crop','patch':str(patch),'polygons':pts,'size':[w,h],'generatorSource':str(gen)};installed.append(record);patches.append(record)
# Exact local paths, their browser absolute forms, and canonical source aliases
# must all converge; every crop retains its own geometry.
replacement['/legacy/cinelove/inpainted/f58857baa8318aea7d553d66.webp']='/images/covers/cleaned/batch084/view-2733.svg'
for old,new in list(replacement.items()):
 mapping[old]={'url':new,'crops':{}}
for key,value in before.items():
 if key in replacement:continue
 # Always resolve original registry destinations so reruns cannot retain an
 # earlier alias's crop geometry.
 value=json.loads(json.dumps(value))
 if value['url'] in replacement:value['url']=replacement[value['url']]
 for crop,url in list(value.get('crops',{}).items()):
  if url in replacement:value['crops'][crop]=replacement[url]
 mapping[key]=value
for config in (pub/'legacy/cinelove/config').glob('*.json'):
 source=json.loads(config.read_text(encoding='utf8'))
 if not isinstance(source,dict):continue
 for key,url in source.get('media',{}).items():
  if url in replacement:
   mapping[key]={'url':replacement[url],'crops':{}}
   match=re.search(r'(?:assets|img|cdn)\.cinelove\.me/((?:templates/assets|uploads)/[^/?#]+/[^/?#.]+)',key)
   if match:
    canonical=match[1];entry=mapping.setdefault(canonical,{'url':restored[canonical]['url'],'crops':{}});crop=re.search(r'[?&]crop=([\d.,-]+)',key)
    if entry['url'].startswith('http'):entry['url']=restored[canonical]['url']
    if crop:entry['crops'][crop[1]]=replacement[url]
    else:entry['url']=replacement[url]
registry=pathlib.Path('THIEP_CUOI_ONL/frontend/src/features/invitation/cleanedTemplateAssets.json');registry.write_text(json.dumps(mapping,ensure_ascii=False,indent=2)+'\n',encoding='utf8');(b/'installed.json').write_text(json.dumps(installed,ensure_ascii=False,indent=2),encoding='utf8');(b/'replacements.json').write_text(json.dumps(replacement,indent=2),encoding='utf8');(b/'patches.json').write_text(json.dumps(patches,indent=2),encoding='utf8');print('Installed',len(installed),'views,',len(replacement),'URL aliases;',len(patches),'localized generated patches')
