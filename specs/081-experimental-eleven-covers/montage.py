import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
base=Path('specs/081-experimental-eleven-covers')
entries=json.loads((base/'inventory.json').read_text(encoding='utf-8'))
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',24)
for name,folder in [('covers-overview','mobile'),('long-names-overview','narrow')]:
    rowheight=630 if folder=='mobile' else 884
    canvas=Image.new('RGB',(1170,((len(entries)+2)//3)*rowheight),'#ede7df');draw=ImageDraw.Draw(canvas)
    for i,e in enumerate(entries):
        source=base/folder/f"{e['code']}{'-long' if folder=='narrow' else ''}.jpg"
        if folder=='mobile':source=Path('THIEP_CUOI_ONL/frontend/public/images/covers/v5')/e['code']/'preview.jpg'
        im=Image.open(source).convert('RGB');im.thumbnail((380,844))
        x,y=i%3*390,i//3*rowheight
        canvas.paste(im,(x+(390-im.width)//2,y+36));draw.text((x+14,y+4),e['code'],font=font,fill='#4e332a')
    canvas.save(base/f'{name}.jpg',quality=91)
canvas=Image.new('RGB',(780,len(entries)*600),'#ede7df');draw=ImageDraw.Draw(canvas)
for i,e in enumerate(entries):
    for j,moment in enumerate(['250','550','after']):
        im=Image.open(base/'opening'/f"{e['code']}-{moment}.jpg").convert('RGB');im.thumbnail((250,550))
        canvas.paste(im,(j*260+(260-im.width)//2,i*600+40))
        draw.text((j*260+8,i*600+4),f"{e['code']} {moment}",font=font,fill='#4e332a')
canvas.save(base/'opening-frames.jpg',quality=85)
print('Created cover, guest-name and opening-frame overviews')
