from PIL import Image,ImageOps,ImageDraw
import pathlib,json
out=pathlib.Path('specs/071-watermark-cleanup')
rows=json.loads((out/'generated-results.json').read_text(encoding='utf-8-sig'))
for start in range(0,len(rows),8):
 sheet=Image.new('RGB',(1600,1000),'#e5e0d8');d=ImageDraw.Draw(sheet)
 for j,r in enumerate(rows[start:start+8]):
  im=Image.open(r['path']).convert('RGB');im.thumbnail((390,460));x=(j%4)*400+(400-im.width)//2;y=(j//4)*500+30;sheet.paste(im,(x,y));d.text(((j%4)*400+10,(j//4)*500+10),str(r['id']),fill='black')
 sheet.save(out/f'check-{start//8}.jpg',quality=95)
