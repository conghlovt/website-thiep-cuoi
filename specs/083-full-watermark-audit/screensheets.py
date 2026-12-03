from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json
b=Path('specs/083-full-watermark-audit');es=json.loads((b/'inventory.json').read_text(encoding='utf8'));font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18)
for mode in ['cover','body']:
 for start in range(0,len(es),20):
  ss=es[start:start+20];c=Image.new('RGB',(1250,2240),'#e6dfd4');d=ImageDraw.Draw(c)
  for i,e in enumerate(ss):
   im=Image.open(b/'screens'/(e['code']+'-'+mode+'.jpg'));im.thumbnail((245,530));x,y=i%5*250,i//5*560;c.paste(im,(x,y+25));d.text((x+5,y+3),e['code'],fill='black',font=font)
  c.save(b/(mode+'-sheet-'+str(start//20+1)+'.jpg'),quality=91)
print('Created',2*((len(es)+19)//20),'render contact sheets')
