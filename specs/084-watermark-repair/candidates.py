import json,pathlib
from PIL import Image,ImageDraw,ImageFont
b=pathlib.Path('specs/084-watermark-repair');gs=json.loads((b/'groups.json').read_text(encoding='utf8'));pub=pathlib.Path('THIEP_CUOI_ONL/frontend/public');rows=[]
for g in gs:
 urls=[c['url'] for c in g['oldCleanCandidates'] if (pub/c['url'].lstrip('/')).exists()]
 urls += [c['url'] for c in g['candidates'] if c['url'] not in [v['url'] for v in g['views']] and (pub/c['url'].lstrip('/')).suffix!='.svg']
 if g['id']==7:urls.insert(0,'/images/covers/cleaned/batch071/asset-1151.png')
 if g['id']==9:urls.insert(0,'/images/covers/cleaned/batch071/asset-0533.png')
 for u in dict.fromkeys(urls):rows.append({'group':g['id'],'url':u})
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',21)
for start in range(0,len(rows),9):
 sheet=Image.new('RGB',(1500,1740),'#eee');d=ImageDraw.Draw(sheet)
 for i,r in enumerate(rows[start:start+9]):
  im=Image.open(pub/r['url'].lstrip('/'));im.thumbnail((485,530));x,y=i%3*500,i//3*580;sheet.paste(im.convert('RGB'),(x+(500-im.width)//2,y+40));d.text((x+5,y+5),str(start+i)+' / group '+str(r['group']),font=font,fill='black')
 sheet.save(b/('candidates-'+str(start//9+1)+'.jpg'),quality=95)
(b/'candidates.json').write_text(json.dumps(rows,indent=2),encoding='utf8');print('Candidates',len(rows));print(list(enumerate(rows)))
