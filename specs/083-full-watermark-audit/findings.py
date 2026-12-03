import json,pathlib,math
from PIL import Image,ImageDraw,ImageFont
b=pathlib.Path('specs/083-full-watermark-audit');assets=json.loads((b/'assets.json').read_text(encoding='utf8'));ocr={x['digest']:x for x in map(json.loads,(b/'ocr.jsonl').read_text(encoding='utf8').splitlines())};selected=[x for x in assets if ocr.get(x['digest'],{}).get('hits') or x['priorReview'] in ['watermark','residue']]
for x in selected:x['ocrHits']=ocr.get(x['digest'],{}).get('hits',[])
(b/'findings.json').write_text(json.dumps(selected,ensure_ascii=False,indent=2),encoding='utf8');font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',19)
for start in range(0,len(selected),12):
 sheet=Image.new('RGB',(1600,1800),'#e8e3dc');draw=ImageDraw.Draw(sheet)
 for i,x in enumerate(selected[start:start+12]):
  im=Image.open(b/x['image']);im.thumbnail((390,550));xx,yy=i%4*400,i//4*600;sheet.paste(im,(xx+(400-im.width)//2,yy+36));draw.text((xx+6,yy+5),str(x['id'])+' '+','.join(sorted(set(p['code'] for p in x['placements']))),font=font,fill='black')
 sheet.save(b/('findings-'+str(start//12+1)+'.jpg'),quality=95)
print('Flags',len(selected),'templates',len(set(p['code'] for x in selected for p in x['placements'])))
