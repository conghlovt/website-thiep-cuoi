import json,pathlib,copy
b=pathlib.Path('THIEP_CUOI_ONL/frontend'); pub=b/'public';r=pub/'legacy/cinelove'; p=b/'src/features/invitation/editorialEntryProfiles.json'; d=json.loads(p.read_text(encoding='utf8'))
assets=json.loads(p.with_name('cleanedTemplateAssets.json').read_text(encoding='utf8'))
rows=[
(28,16,'Thiệp mời cưới',['T9khLIm9LT','2ZBrpt1U10'],'ikMVw3_HRY',True,'KjLDrIEkQg','#F7F5ED','#684037','#E7E5D7','center 22%'),
(30,1,'Wedding',['wik0AjT6Q-','2coc2yNRRQ'],'ZVPb02Q2mi',True,'wS7GCAgV76','#243C3C','#FFF3D2','#CDD8D4','center 50%'),
(55,39,'Lễ Vu Quy',['npW2lKE6eU','5o--23UImz'],['9NJK6Rb6BP','vmCkOybaCi','LqnMVwwzfi'],True,'7Up8Rg0gvG','#F2EBDC','#294C41','#D6DBCE','center 35%'),
(20,23,'Invitation',['NnmxfGZBHy'],'rOPI9w0ntm',False,'WiA5HJ5zGf','#FAF8F0','#28483D','#E5E8D9','center 35%'),
(34,23,'Về chung một nhà',['c55t70FDr5'],'h1Apmu9YZk',False,'9Fbi08uJKw','#FBF6EF','#832E37','#E6D9D3','center 40%'),
(9,1,'Vượt qua các vì sao',['pKALFHsmR5','trvDSJOcvl'],'IeH5_oFzT8',True,'zOMKK3gTgB','#192D2C','#F6EBCB','#C9D1C1','center 43%')]
for n,ref,title,names,date,first,photo,paper,ink,back,pos in rows:
 v=copy.deepcopy(d[f'thiep-cuoi-{ref}']); code=f'CL{n:02}'; slug=f'thiep-cuoi-{n}'
 cfg=json.loads((r/f'config/{slug}.json').read_text(encoding='utf8'));key=cfg['nodes'][photo]['props']['imgKey'].split('?')[0]
 url=assets.get(key.rsplit('.',1)[0],{}).get('url') or '/'+next(r.rglob(key.split('/')[-1])).relative_to(pub).as_posix()
 v.pop('dateNodes',None)
 v.update(code=code,title=title,nameNodes=names,dateNode=date if isinstance(date,str) else '',brideFirst=first,photoNodes=[photo],photo_clean_url=url,photoPosition=pos,backdrop=back,accent=ink,buttonBackground=ink)
 if isinstance(date,list):v['dateNodes']=date
 if n in [30,9,55]:v['buttonBackground']='#FFF5E2'
 if n==55:v['envelopePocket']='#294C41';v['envelopeFlap']='#396153'
 if n==20:v['paperBand']='#DCE7CD';v['photo_box_px']=[105,190,990,620]
 if n==34:v['photo_box_px']=[230,155,740,740]
 if n==28:v['photo_box_px']=[285,150,630,745]
 for l in v['text_layers']:
  if l['key']=='title':l['text']=title
  l['color']=ink
  if l['key']=='button':l['color']=paper if n not in [9,30,55] else ('#294C41' if n==55 else paper)
  if n==55 and l['key'] in ['date','invitation','guest']:l['color']='#FFF4DD'
 if n in [30,9]:
  for l in v['text_layers']:
   if l['key']=='title':l['box']=[80,75,1040,125]
 if n==55:
  for l in v['text_layers']:
   if l['key'] in ['bride','groom']:l['size']=78
 out=pub/f'images/covers/v5/{code}';out.mkdir(parents=True,exist_ok=True)
 sr=pub/f'images/covers/v5/CL{ref:02}'
 (out/'blank.svg').write_bytes((sr/'blank.svg').read_bytes())
 svg=(sr/'paper.svg').read_text().replace('#F2EDE3',paper).replace('#F8F2E8',paper).replace('#FBF6F2',paper).replace('#194459',paper)
 (out/'paper.svg').write_text(svg,encoding='utf8')
 d[slug]=v
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
