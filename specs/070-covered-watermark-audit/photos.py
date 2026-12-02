import json,pathlib,base64,io,xml.etree.ElementTree as ET
from PIL import Image,ImageDraw,ImageOps
root=pathlib.Path('THIEP_CUOI_ONL/frontend');d={}
for name in ['weddingCoverV5Profiles','portraitEntryProfiles','editorialEntryProfiles','atelierEntryProfiles','signatureEntryProfiles','heirloomEntryProfiles']:d.update(json.loads((root/'src/features/invitation'/f'{name}.json').read_text(encoding='utf-8-sig')))
items=[]
for slug,p in sorted(d.items(),key=lambda x:int(''.join(filter(str.isdigit,x[1]['code'])))):
 if not p.get('hidePhoto'):items.append((p['code'],p['photo_clean_url']))
 if p.get('secondaryPhoto'):items.append((p['code']+' secondary',p['secondaryPhoto']['url']))
for start in range(0,len(items),12):
 sheet=Image.new('RGB',(1800,1800),'#eee');draw=ImageDraw.Draw(sheet)
 for k,(code,url) in enumerate(items[start:start+12]):
  file=root/'public'/url.lstrip('/')
  try:
   if file.suffix=='.svg':
    tree=ET.parse(file);el=next(e for e in tree.getroot().iter() if e.tag.endswith('image'));href=el.attrib.get('href') or el.attrib.get('{http://www.w3.org/1999/xlink}href');im=Image.open(io.BytesIO(base64.b64decode(href.split(',')[1])))
   else:im=Image.open(file)
   im=im.convert('RGB');im.thumbnail((445,565));sheet.paste(im,(k%4*450+(450-im.width)//2,k//4*600+30))
  except Exception as e:draw.text((k%4*450+4,k//4*600+50),str(e)[:45],fill='red')
  draw.text((k%4*450+8,k//4*600+8),code,fill='black')
 sheet.save(f'specs/070-covered-watermark-audit/photos-{start//12+1}.jpg',quality=94)
