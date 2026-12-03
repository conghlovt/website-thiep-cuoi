from pathlib import Path
from PIL import Image,ImageDraw
from rapidocr_onnxruntime import RapidOCR
import cv2,json,re
cv2.setNumThreads(1);engine=RapidOCR(intra_op_num_threads=1,inter_op_num_threads=1);b=Path('specs/083-full-watermark-audit/videos');rows=json.loads((b/'frames.json').read_text());sheet=Image.new('RGB',(1050,1890),'#eee');d=ImageDraw.Draw(sheet)
for i,r in enumerate(rows):
 result,_=engine(str(b/r['name']));r['texts']=[x[1] for x in result or []];r['flags']=[s for s in r['texts'] if re.search('cine|love|zen',s,re.I)];im=Image.open(b/r['name']);im.thumbnail((340,580));sheet.paste(im,(i%3*350,i//3*630+35));d.text((i%3*350+5,i//3*630+5),r['code']+' '+str(round(r['time'],2))+'s',fill='black')
(b/'review.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8');sheet.save(b/'overview.jpg');print('Video samples',len(rows),'flags',sum(bool(r['flags']) for r in rows))
