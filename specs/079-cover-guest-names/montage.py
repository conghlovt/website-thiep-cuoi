import json, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

base = Path('specs/079-cover-guest-names')
entries = json.loads((base / 'covers.json').read_text(encoding='utf-8'))
font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 18)
for page, group in enumerate([entries[i:i+20] for i in range(0,len(entries),20)], 1):
    out=Image.new('RGB',(1000,math.ceil(len(group)/5)*570),'#ede7df')
    draw=ImageDraw.Draw(out)
    for i,entry in enumerate(group):
        image=Image.open(base/'after-mobile'/f"{entry['code']}.jpg").convert('RGB')
        image.thumbnail((190,530))
        x,y=(i%5)*200,(i//5)*570
        out.paste(image,(x+(200-image.width)//2,y+30))
        draw.text((x+12,y+5),entry['code'],font=font,fill='#4e332a')
    out.save(base/f'covers-overview-{page}.jpg',quality=90)
thumbs=[]
for page in range(1,5):
    image=Image.open(base/f'covers-overview-{page}.jpg')
    image.thumbnail((500,1140))
    thumbs.append(image)
all_covers=Image.new('RGB',(1000,2280),'#ede7df')
for i,image in enumerate(thumbs):all_covers.paste(image,((i%2)*500,(i//2)*1140))
all_covers.save(base/'covers-overview.jpg',quality=92)
print('Created overview of 79 rendered covers')
