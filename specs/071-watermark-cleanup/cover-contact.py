from PIL import Image,ImageDraw
import pathlib
out=pathlib.Path('specs/071-watermark-cleanup');files=sorted((out/'screenshots').glob('*cover-390.jpg'));s=Image.new('RGB',(len(files)*220,540),'#eee8df');d=ImageDraw.Draw(s)
for j,p in enumerate(files):
 im=Image.open(p);im.thumbnail((210,500));s.paste(im,(j*220,30));d.text((j*220,8),p.name,fill='black')
s.save(out/'cover-check.jpg',quality=95)
