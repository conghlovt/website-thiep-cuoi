import json,pathlib,math
from PIL import Image,ImageOps,ImageDraw
root=pathlib.Path('THIEP_CUOI_ONL/frontend');d={}
for name in ['weddingCoverV5Profiles','portraitEntryProfiles','editorialEntryProfiles','atelierEntryProfiles','signatureEntryProfiles','heirloomEntryProfiles']:d.update(json.loads((root/'src/features/invitation'/f'{name}.json').read_text(encoding='utf-8-sig')))
items=sorted(d.items(),key=lambda x:int(''.join(filter(str.isdigit,x[1]['code']))))
for start in range(0,len(items),15):
 sheet=Image.new('RGB',(1500,1500),'#ddd');draw=ImageDraw.Draw(sheet)
 for k,(slug,p) in enumerate(items[start:start+15]):
  file=root/'public/images/covers/v5'/p['code']/'preview.jpg'
  if file.exists():
   im=Image.open(file).convert('RGB');im.thumbnail((296,464));x=k%5*300+(300-im.width)//2;y=k//5*500+30;sheet.paste(im,(x,y))
  draw.text((k%5*300+8,k//5*500+8),p['code'],fill='black')
 sheet.save(f'specs/070-covered-watermark-audit/covers-{start//15+1}.jpg',quality=92)
