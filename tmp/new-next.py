import json,pathlib,copy
b=pathlib.Path('THIEP_CUOI_ONL/frontend'); pub=b/'public';r=pub/'legacy/cinelove'; p=b/'src/features/invitation/editorialEntryProfiles.json'; d=json.loads(p.read_text(encoding='utf8'))
assets=json.loads(p.with_name('cleanedTemplateAssets.json').read_text(encoding='utf8'))
rows=[
(68,30,'T?nh y?u v?nh c?u',['Eqd-5LSFy4'],'jyi-8mMRMp',True,'on3khOg0Ov','#222D25','#FFF1CE','#D6D4C7','center 43%'),
(103,9,'Duy?n l?nh g?p g?',['77w3EpREQe'],'6JlcxI-WKC',False,'S_zqMQ86U5','#20392F','#FFF4DC','#CCD7CC','center 52%'),
(76,20,'Save the Date',['0lk8KELkrU'],'cQF2TZAdyC',False,'jta6qCI2bN','#FBF5EF','#65424A','#E6D8D2','center 48%'),
(80,34,'Thi?p m?i c??i',['lfUhlS5wNu','KWSWYv3Z4H'],['GWYYzp2G4q','YOSuogiMhR','pT6hVKj4kx'],True,'EoCkU7gjqE','#FFF4EA','#912E3C','#EAD2CA','center 42%'),
(108,55,'Thi?p m?i c??i',['k_JtnKgFq-'],'soNW2UFxQE',False,'TjdRFvQI7c','#F5E7CF','#674730','#DCC7AD','center 39%'),
(105,28,'Khu v??n b? m?t',['sYfdaeCV9_'],'bfaJYLUMfx',False,'S_Ise-8xZy','#F6F6E9','#344B32','#DCE3CF','center 34%')]
for n,ref,title,names,date,first,photo,paper,ink,back,pos in rows:
 v=copy.deepcopy(d[f'thiep-cuoi-{ref}']); code=f'CL{n:02}'; slug=f'thiep-cuoi-{n}'
 cfg=json.loads((r/f'config/{slug}.json').read_text(encoding='utf8'));key=cfg['nodes'][photo]['props']['imgKey'].split('?')[0]
 url=assets.get(key.rsplit('.',1)[0],{}).get('url') or '/'+next(r.rglob(key.split('/')[-1])).relative_to(pub).as_posix()
 v.pop('dateNodes',None)
 v.update(code=code,title=title,nameNodes=names,dateNode=date if isinstance(date,str) else '',brideFirst=first,photoNodes=[photo],photo_clean_url=url,photoPosition=pos,backdrop=back,accent=ink,buttonBackground=ink)
 if isinstance(date,list):v['dateNodes']=date
 if n in [68,103,108]:v['buttonBackground']='#FFF4DC'
 if n==108:v.update(envelopePocket='#674730',envelopeFlap='#825D40')
 if n==76:v['paperBand']='#E7CCD0'
 if n==80:v['photo_box_px']=[135,160,930,680];v['paperBand']='#DBA9AB'
 for l in v['text_layers']:
  if l['key']=='title':l['text']=title
  l['color']=ink
  if l['key']=='button':l['color']=paper if n not in [68,103,108] else (ink if n==108 else paper)
  if n==108 and l['key'] in ['date','invitation','guest']:l['color']='#FFF4DC'
  if n==108 and l['key'] in ['bride','groom']:l['size']=76
 out=pub/f'images/covers/v5/{code}';out.mkdir(parents=True,exist_ok=True)
 sr=pub/f'images/covers/v5/CL{ref:02}'
 (out/'blank.svg').write_bytes((sr/'blank.svg').read_bytes())
 svg=(sr/'paper.svg').read_text().replace('#F2EDE3',paper).replace('#F8F2E8',paper).replace('#FBF6F2',paper).replace('#194459',paper).replace('#243C3C',paper).replace('#192D2C',paper).replace('#FAF8F0',paper).replace('#F2EBDC',paper).replace('#F7F5ED',paper)
 (out/'paper.svg').write_text(svg,encoding='utf8')
 d[slug]=v
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
