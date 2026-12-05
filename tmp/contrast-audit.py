import json,pathlib
from PIL import Image,ImageEnhance,ImageDraw
p=pathlib.Path('specs/070-covered-watermark-audit');ids=[16,22,49,53,58,59,77,78,80,84,88,90,91,97,99,101,103,104,105,106,107,108,109,110,112,114,116,118,119,120,122,124,125,127,128,130,131,133,135,136,137,138,140,141,142,143,149,150,151];assets=json.loads((p/'assets.json').read_text())
for start in range(0,len(ids),12):
 sheet=Image.new('RGB',(1800,1800),'#ddd');d=ImageDraw.Draw(sheet)
 for k,i in enumerate(ids[start:start+12]):
  im=Image.open(p/'assets'/f'{i:03}.jpg');im=ImageEnhance.Contrast(im).enhance(2);im.thumbnail((445,565));sheet.paste(im,(k%4*450+(450-im.width)//2,k//4*600+30));d.text((k%4*450+5,k//4*600+8),str(i)+' '+','.join(assets[i-1]['codes']),fill='black')
 sheet.save(p/f'contrast-{start//12+1}.jpg',quality=95)
