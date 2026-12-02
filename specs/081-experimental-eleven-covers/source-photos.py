import json,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
base=Path('specs/081-experimental-eleven-covers')
entries=json.loads((base/'inventory.json').read_text(encoding='utf-8'))
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',16)
for e in entries:
    images=[];seen=set()
    for item in e['images']:
        path=item.get('path')
        if not path or path in seen:continue
        seen.add(path)
        try:
            image=Image.open(Path('THIEP_CUOI_ONL/frontend/public')/path.lstrip('/'))
            if min(image.size)<250:continue
            images.append((item,image.copy().convert('RGB')))
        except Exception:pass
    out=Image.new('RGB',(1000,max(1,math.ceil(len(images)/5))*265),'#e5e0d8');draw=ImageDraw.Draw(out)
    for i,(item,image) in enumerate(images):
        x,y=i%5*200,i//5*265
        image.thumbnail((190,225));out.paste(image,(x+(200-image.width)//2,y+27))
        draw.text((x+5,y+4),f"{i}: {item['id']}",font=font,fill='#171717')
    out.save(base/f"{e['code']}-photos.jpg",quality=90)
    (base/f"{e['code']}-photos.json").write_text(json.dumps([x[0] for x in images],indent=2),encoding='utf-8')
