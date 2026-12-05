from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageOps
base=Path('THIEP_CUOI_ONL/frontend')
covers=base/'public/images/covers/v5'
profiles=base/'src/features/invitation/editorialEntryProfiles.json'
data=json.loads(profiles.read_text(encoding='utf8'))

def build(n, image, title, ink, backdrop, button, boxes, sizes, pale=()):
    image.convert('RGB').save(covers/f'CL{n}'/'edition.webp',quality=93)
    entry=data[f'thiep-cuoi-{n}']
    entry.update(title=title,paper_background='edition.webp',accent=ink,backdrop=backdrop,buttonBackground=button)
    for layer, box, size in zip(entry['text_layers'],boxes,sizes):
        key=layer['key']
        layer.update(box=box,size=size,color='#FFF7ED' if key=='button' else '#FFF3E4' if key in pale else ink)
        if key=='title':layer['text']=title
    return entry

# CL65: a typographic love letter on warm ivory, edged with translucent blush paper.
im=Image.new('RGB',(1200,1600),'#FCF2E8')
g=ImageDraw.Draw(im)
g.polygon([(0,0),(1200,0),(1200,265),(0,355)],fill='#EED2C6')
g.polygon([(0,1170),(1200,1080),(1200,1600),(0,1600)],fill='#F0D9CD')
g.line([(0,355),(1200,265)],fill='#B77D63',width=3)
g.line([(0,1170),(1200,1080)],fill='#B77D63',width=3)
g.line((432,767,535,767),fill='#BB8469',width=2)
g.line((665,767,768,767),fill='#BB8469',width=2)
g.line((430,1064,770,1064),fill='#BB8469',width=2)
build(65,im,'Thi\u1ec7p c\u01b0\u1edbi','#703925','#E6C7BB','#773A2D',
 [[120,125,960,119],[80,830,1040,155],[540,715,120,104],[80,520,1040,160],[145,1190,910,70],[100,1280,1000,65],[100,1344,1000,65],[347,1455,506,112]],
 [86,116,78,116,64,56,62,54])

# CL59: a rose-border specimen becomes a cropped botanical strip beside burgundy stationery.
src=Image.open(covers/'CL59'/'motif.webp').convert('RGB')
im=Image.new('RGB',(1200,1600),'#F9EDE8')
strip=ImageOps.fit(src.crop((0,105,345,1490)),(268,1600),method=Image.Resampling.LANCZOS)
im.paste(strip,(932,0))
g=ImageDraw.Draw(im)
g.rectangle((0,0,48,1600),fill='#652236')
g.line((917,0,917,1600),fill='#A26865',width=3)
g.line((128,415,835,415),fill='#AB696A',width=3)
g.line((128,1115,835,1115),fill='#AB696A',width=3)
build(59,im,'Save the Date','#652236','#E1C4C8','#652236',
 [[112,187,740,130],[109,789,746,150],[425,698,116,74],[109,535,746,153],[120,973,724,76],[110,1174,744,75],[110,1256,744,82],[236,1400,492,120]],
 [82,101,65,107,64,56,68,55])

# CL147: a panoramic studio print over a muted gold rule and walnut-toned typography.
im=Image.new('RGB',(1200,1600),'#FBF3E7')
g=ImageDraw.Draw(im)
g.rectangle((0,0,1200,975),fill='#D6C3A9')
g.rectangle((0,0,1200,222),fill='#6D563D')
g.rectangle((38,258,1162,952),fill='#FFF8ED')
g.line((66,1175,1134,1175),fill='#AA8D65',width=2)
g.line((425,1466,775,1466),fill='#BEA27E',width=2)
v=build(147,im,'The Wedding Of','#5B4734','#D5C2A8','#6D563D',
 [[90,52,1020,135],[650,1009,480,125],[550,1012,100,118],[70,1009,480,125],[100,1200,1000,72],[110,1284,980,62],[110,1347,980,78],[346,1460,508,108]],
 [78,82,63,82,60,54,66,53],('title',))
v.update(photo_box_px=[50,270,1100,670],photoPosition='center 43%')
profiles.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
