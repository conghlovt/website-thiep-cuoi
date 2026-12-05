from PIL import Image,ImageEnhance,ImageDraw
import json,pathlib
p=pathlib.Path('specs/070-covered-watermark-audit');a=json.loads((p/'assets.json').read_text());ids=[49,103,143,151];sheet=Image.new('RGB',(1600,1400),'white');d=ImageDraw.Draw(sheet)
for k,i in enumerate(ids):
 im=Image.open(p/'assets'/f'{i:03}.jpg');w,h=im.size;box=(0,0,w,int(h*.32)) if i!=143 else (0,int(h*.73),w,h);im=im.crop(box);im=ImageEnhance.Contrast(im).enhance(3);im.thumbnail((790,650));sheet.paste(im,(k%2*800,k//2*700+35));d.text((k%2*800+5,k//2*700+5),str(i)+' '+','.join(a[i-1]['codes']),fill='black')
sheet.save(p/'faint-details.jpg')
