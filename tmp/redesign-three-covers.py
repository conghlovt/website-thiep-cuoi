import json
from pathlib import Path
import cv2
from PIL import Image,ImageOps,ImageDraw
b=Path('THIEP_CUOI_ONL/frontend'); pub=b/'public'; r=pub/'legacy/cinelove'; p=b/'src/features/invitation/editorialEntryProfiles.json'
data=json.loads(p.read_text(encoding='utf8'))
def asset(n,k):
    nodes=json.loads((r/f'config/thiep-cuoi-{n}.json').read_text(encoding='utf8'))['nodes']
    key=nodes[k]['props']['imgKey'].split('?')[0].split('/')[-1]
    return Image.open(next(r.rglob(key))).convert('RGBA')
def place(image, part, size, xy):
    part=ImageOps.contain(part,size,Image.Resampling.LANCZOS)
    image.alpha_composite(part,xy)
def save(n,image):
    folder=pub/f'images/covers/v5/CL{n}'
    image.convert('RGB').save(folder/'motif.webp','WEBP',quality=93)
def configure(n,title,ink,back,btn,layout,sizes,hide=False):
    v=data[f'thiep-cuoi-{n}']
    v.update(title=title,paper_background='motif.webp',accent=ink,backdrop=back,buttonBackground=btn)
    if hide:
        v.update(hidePhoto=True,photoNodes=[],photo_clean_url=f'/images/covers/v5/CL{n}/blank.svg')
    for l,box,size in zip(v['text_layers'],layout,sizes):
        l.update(box=box,size=size,color='#FFF7EF' if l['key']=='button' else ink)
        if l['key']=='title': l['text']=title
    return v

# CL65: the glass bell and rose carry the same story as the first chapter.
im=Image.new('RGBA',(1200,1600),'#FFF7F1')
texture=ImageOps.fit(asset(65,'0_TXcujljb'),im.size)
im=Image.blend(im,texture,.29)
g=ImageDraw.Draw(im)
g.rounded_rectangle((178,184,1022,1096),radius=420,fill='#F8E7E0')
g.rounded_rectangle((192,198,1008,1082),radius=405,outline='#D8A889',width=2)
g.line((442,1304,758,1304),fill='#BB8265',width=2)
place(im,asset(65,'HaDlFts__U'),(790,875),(205,218))
save(65,im)
configure(65,'Thi\u1ec7p c\u01b0\u1edbi','#793D2D','#F0DDD6','#813F33',
    [[110,58,980,90],[648,1112,482,113],[552,1116,96,102],[70,1112,482,113],[100,1238,1000,68],[100,1320,1000,56],[100,1378,1000,64],[350,1460,500,100]],
    [86,75,60,75,59,55,64,53],True)

# CL59: hold the flowers still and set live text inside their paper opening.
video=r/'_external/assets.cinelove.me/assets/video-bg/rose-floral-frame.mp4'
cap=cv2.VideoCapture(str(video)); ok,frame=cap.read(); cap.release()
if not ok: raise RuntimeError('Could not read the CL59 rose frame')
im=Image.fromarray(cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))
im=im.crop((0,120,1076,1815)).resize((1200,1600),Image.Resampling.LANCZOS)
save(59,im)
configure(59,'Save the Date','#742A3E','#F0DADB','#742A3E',
    [[323,465,554,78],[323,719,554,83],[475,658,250,60],[323,564,554,89],[330,815,540,65],[330,891,540,62],[330,950,540,70],[405,1040,390,105]],
    [66,66,50,68,56,51,57,51],True)

# CL147: put the original gold flowers around a centered, framed portrait.
im=Image.new('RGBA',(1200,1600),'#FAF3E9')
g=ImageDraw.Draw(im)
g.rectangle((53,48,1147,1550),outline='#B29A72',width=2)
g.rectangle((225,318,975,1041),fill='#FFF9F0',outline='#B29A72',width=3)
place(im,asset(147,'0RlqYqEuHc'),(246,548),(64,268))
place(im,asset(147,'Ol72IftxgW'),(248,620),(886,535))
g.line((434,1169,766,1169),fill='#B29A72',width=2)
save(147,im)
v=configure(147,'The Wedding Of','#665137','#E3D3BE','#665137',
    [[110,75,980,89],[654,174,468,106],[554,180,92,96],[78,174,470,106],[100,1081,1000,74],[100,1200,1000,62],[100,1272,1000,79],[339,1425,522,113]],
    [61,85,65,85,62,58,72,56])
v.update(photo_box_px=[242,336,716,684],photoPosition='center 42%')
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
