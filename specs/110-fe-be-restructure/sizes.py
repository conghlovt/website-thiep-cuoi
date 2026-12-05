from pathlib import Path
import os,json
app=Path('THIEP_CUOI_ONL').resolve()
for sub in ['frontend','frontend-admin','backend']:
 count=size=0;largest=[]
 for folder,dirs,files in os.walk('\\\\?\\'+str(app/sub)):
  dirs[:]=[d for d in dirs if d not in {'node_modules','dist','target','.git','__pycache__'}]
  for name in files:
   p=os.path.join(folder,name);s=os.stat(p).st_size;count+=1;size+=s
   if s>100_000_000:largest.append((os.path.relpath(p,str(app)),s))
 print(json.dumps({'root':sub,'files':count,'MiB':round(size/1048576,1),'large':largest[:8]}),flush=True)
