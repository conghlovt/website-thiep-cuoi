from PIL import Image,ImageDraw
import pathlib
out=pathlib.Path('specs/071-watermark-cleanup');files=sorted((out/'screenshots').glob('*body-1440.jpg'))
for start in range(0,len(files),10):
 s=Image.new('RGB',(2000,1100),'#eee8df');d=ImageDraw.Draw(s)
 for j,p in enumerate(files[start:start+10]):
  im=Image.open(p);im.thumbnail((390,510));s.paste(im,((j%5)*400,30+(j//5)*550));d.text(((j%5)*400,8+(j//5)*550),p.name,fill='black')
 s.save(out/f'desktop-check-{start//10}.jpg',quality=95)
