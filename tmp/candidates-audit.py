import json,pathlib
from PIL import Image,ImageDraw,ImageEnhance
p=pathlib.Path('specs/070-covered-watermark-audit');ids=[16,49,53,103,143,151,212,222,223,237,265,311,318,376,471]
a=json.loads((p/'assets.json').read_text())
for start in range(0,len(ids),6):
 s=Image.new('RGB',(1800,1400),'#ddd');d=ImageDraw.Draw(s)
 for k,i in enumerate(ids[start:start+6]):
  im=Image.open(p/'assets'/f'{i:03}.jpg');im.thumbnail((595,660));s.paste(im,(k%3*600+(600-im.width)//2,k//3*700+30));d.text((k%3*600+5,k//3*700+5),str(i)+' '+','.join(a[i-1]['codes']),fill='black')
 s.save(p/f'candidates-{start//6+1}.jpg',quality=96)
