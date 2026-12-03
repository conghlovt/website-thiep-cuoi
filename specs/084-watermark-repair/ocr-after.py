import json,pathlib,re,time,sys
from concurrent.futures import ProcessPoolExecutor,as_completed
from difflib import SequenceMatcher
from PIL import Image,ImageEnhance
base=pathlib.Path('specs/084-watermark-repair')
def marked(s):
 s=re.sub('[^a-z0-9]','',s.lower())
 return bool(re.search(r'(?:[cs]in[eac]?l[oa0]v|cinelo[yv]|zenlov|c[il1]n.{0,3}lov|cinelov)',s)) or (7<=len(s)<=17 and s[:2] in ['ci','si','cl','zi'] and SequenceMatcher(None,s,'cineloveme').ratio()>=.68)
def scan(a):
 global engine
 if 'engine' not in globals():
  import cv2
  cv2.setNumThreads(1)
  from rapidocr_onnxruntime import RapidOCR
  engine=RapidOCR(intra_op_num_threads=1,inter_op_num_threads=1)
 image=Image.open(base/a['image']).convert('RGB');image.thumbnail((1400,1400));texts=[];hits=[]
 for angle in [0,-24]:
  view=image if angle==0 else image.rotate(angle,expand=True,fillcolor='white')
  import numpy as np
  result,_=engine(np.array(view))
  for points,text,score in result or []:
   item={'text':text,'confidence':float(score),'angle':angle,'points':points};texts.append(item)
   if marked(text):hits.append(item)
 return {'digest':a['digest'],'hits':hits,'texts':texts,'size':a['size'],'checkedAt':time.time()}
if __name__=='__main__':
 rows=json.loads((base/'after-assets.json').read_text(encoding='utf8'));cache={}
 if (base/'ocr-after.jsonl').exists():
  for line in (base/'ocr-after.jsonl').read_text(encoding='utf8').splitlines():
   try:r=json.loads(line);cache[r['digest']]=r
   except Exception:pass
 todo=[a for a in rows if a['digest'] not in cache and (a['priorReview'] is None or a['priorReview'] in ['watermark','residue'])]
 print('OCR queued',len(todo),'prior checked',len(rows)-len(todo),flush=True)
 with ProcessPoolExecutor(max_workers=4) as pool, (base/'ocr-after.jsonl').open('a',encoding='utf8') as f:
  futures={pool.submit(scan,a):a for a in todo}
  for i,future in enumerate(as_completed(futures)):
   a=futures[future]
   try:r=future.result();f.write(json.dumps(r,ensure_ascii=False)+'\n');f.flush()
   except Exception as e:r={'digest':a['digest'],'error':str(e)};f.write(json.dumps(r)+'\n');f.flush()
   if i%25==0 or r.get('hits'):print(i+1,'/',len(todo),'asset',a['id'],'hits',[h['text'] for h in r.get('hits',[])],flush=True)
