import copy,json
from pathlib import Path
b=Path('THIEP_CUOI_ONL/frontend'); pub=b/'public'; r=pub/'legacy/cinelove'; p=b/'src/features/invitation/editorialEntryProfiles.json'
data=json.loads(p.read_text(encoding='utf8')); assets=json.loads(p.with_name('cleanedTemplateAssets.json').read_text(encoding='utf8'))
files={f.name:f for f in r.rglob('*') if f.is_file()}
# code, title, name nodes (bride then groom), date nodes, photo node prefix, colors, photo box, crop
rows=[
(65,'Wedding Invitation',['6FuBoVrrle','oYx2tb9cKp'],'xyE5bNFvUg','2Qh4','#E9EBDD','#344735','#C9D0BE','#354833',[104,272,992,740],'center 50%'),
(59,'L\u1ec5 th\u00e0nh h\u00f4n',['FB9fusYAlw','gkcdOyCWca'],'_Hdec0Iu63','Bn1lZ','#681D2C','#FFF1E3','#DCC0C0','#F6DED0',[220,176,760,686],'center 18%'),
(147,'The Wedding Of',['rz8yroJJwB','1ntTMveseN'],['POvR6bh2zV','ToHOugtD-U','YEAR'],'1_Jva','#EADDC8','#4C3D2D','#D9CDB9','#584331',[486,236,664,996],'center 50%'),
(160,'Wedding Invitation',['Eqd-5LSFy4'],'jyi-8mMRMp','aK2pRv','#1D2723','#FFEDBD','#AFBBB2','#F0DCAA',[0,0,1200,934],'center 62%'),
(139,'L\u1ec5 th\u00e0nh h\u00f4n',['UFC1U3bd18','QKmUdfqap6'],'z3mfIzIQNM','7Mh5','#F7F3ED','#601F2F','#D6C1C6','#F4DED5',[545,190,655,980],'center 46%'),
(140,'Wedding Invitation',['R7dR70Ry0a','Q4MHpX9Hfs'],'-oz2OIiCCS','HHNN','#E9E8DD','#283830','#BFC9BD','#27382F',[246,257,708,708],'center 43%')]
shapes={
65:'<circle cx="1040" cy="336" r="248" fill="#CED6BF"/><circle cx="120" cy="950" r="154" fill="#CBD5BC"/><path d="M380 1190h440" stroke="#829073" stroke-width="2"/>',
59:'<path fill="#7C2837" d="M0 292 1200 0v1120L0 1412Z"/><path d="M69 74h1062v1450H69zM205 161h790v716H205zM476 1146h248" fill="none" stroke="#DFAC9B" stroke-width="3"/>',
147:'<path fill="#D2BB98" d="M444 0h756v1600H444Z"/><path d="M55 215h1095M55 1246h1095" stroke="#91795D" stroke-width="3"/><circle cx="177" cy="1088" r="94" fill="none" stroke="#91795D" stroke-width="2"/><circle cx="215" cy="1088" r="94" fill="none" stroke="#91795D" stroke-width="2"/>',
160:'<path fill="#C4A86A" d="M0 888 1200 921v42L0 936Z"/><path d="M91 1215h1018" stroke="#957A50" stroke-width="2"/>',
139:'<path fill="#702538" d="M0 0h1200v118H0zM0 1170h1200v430H0z"/><path d="M58 219h430M58 1104h430" stroke="#9E6571" stroke-width="3"/><path d="m268 1030 18 18-18 18-18-18z" fill="#702538"/>',
140:'<circle cx="600" cy="611" r="510" fill="#27322D"/><g fill="none" stroke="#667368" stroke-width="2"><circle cx="600" cy="611" r="485"/><circle cx="600" cy="611" r="468"/><circle cx="600" cy="611" r="452"/><circle cx="600" cy="611" r="422"/><circle cx="600" cy="611" r="406"/><circle cx="600" cy="611" r="386"/></g>'}
layout={
65:[[90,58,1020,94],[70,148,482,100],[555,151,90,94],[648,148,482,100],[100,1082,1000,72],[100,1210,1000,68],[100,1287,1000,78],[342,1431,516,115]],
59:[[90,39,1020,100],[84,900,465,126],[550,913,100,100],[650,900,465,126],[100,1050,1000,73],[100,1172,1000,67],[100,1254,1000,78],[341,1400,518,113]],
147:[[70,52,1050,115],[55,340,380,160],[55,515,380,95],[55,615,380,155],[55,842,380,86],[90,1275,1020,64],[90,1341,1020,76],[350,1451,500,110]],
160:[[90,956,1020,67],[56,1040,494,133],[554,1050,92,112],[650,1040,494,133],[90,1236,1020,76],[85,1320,1030,65],[85,1379,1030,66],[345,1454,510,112]],
139:[[85,145,1030,76],[44,350,476,137],[44,501,476,90],[44,595,476,128],[48,806,465,91],[100,1201,1000,65],[100,1274,1000,83],[340,1407,520,112]],
140:[[100,36,1000,68],[45,1150,512,113],[559,1150,82,113],[643,1150,512,113],[100,1266,1000,65],[100,1338,1000,55],[100,1394,1000,53],[340,1460,520,108]]}
for n,title,names,date,photo,paper,ink,back,button,box,pos in rows:
 slug=f'thiep-cuoi-{n}';code=f'CL{n}';v=copy.deepcopy(data['thiep-cuoi-79'])
 cfg=json.loads((r/f'config/{slug}.json').read_text(encoding='utf8'))['nodes']
 photo=next(k for k in cfg if k.startswith(photo))
 key=cfg[photo]['props']['imgKey'].split('?')[0]
 url=assets.get(key.rsplit('.',1)[0],{}).get('url') or '/'+files[key.split('/')[-1]].relative_to(pub).as_posix()
 v.update(code=code,title=title,nameNodes=names,dateNode=date if isinstance(date,str) else '',brideFirst=n not in [160],photoNodes=[photo],photo_clean_url=url,photo_box_px=box,photoPosition=pos,backdrop=back,accent=ink,buttonBackground=button,coverDesign='album-leaf',catalogOpeningLabel='L\u1eadt b\u00eca album')
 if n==147:
  date[-1]=next(k for k,vv in cfg.items() if 'năm 2026' in (vv.get('props',{}).get('text') or '').lower())
  v['dateNodes']=date
 for l,rect,size in zip(v['text_layers'],layout[n],[60,83,61,83,58,55,67,55]):
  l.update(box=rect,size=size,color=ink)
  if l['key']=='title':l['text']=title
  if n==139 and l['key'] in ['invitation','guest']:l['color']='#FFF1E3'
  if l['key']=='button':l['color']='#4D2630' if n in [59,139] else '#2C261A' if n==160 else '#FFFAEF'
 folder=pub/f'images/covers/v5/{code}';folder.mkdir(parents=True,exist_ok=True)
 (folder/'blank.svg').write_bytes((pub/'images/covers/v5/CL79/blank.svg').read_bytes())
 (folder/'paper.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600" preserveAspectRatio="none"><rect width="1200" height="1600" fill="{paper}"/>{shapes[n]}</svg>',encoding='utf8')
 data[slug]=v
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')


