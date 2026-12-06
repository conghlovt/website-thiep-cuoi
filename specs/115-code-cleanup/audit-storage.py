"""Only inventory regenerable caches; never follow Windows junctions or symlinks."""
from pathlib import Path
import json
import os
import stat

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
SKIP={'.git','node_modules','public','data_pg5433','uploads','uploads-private','reference-assets','spec-kit','.agents','.codex','.gemini','target','dist','.tmp-editor-v2-media-private','.tmp-publish','.tmp-editor-v2-baseline'}
def reparse(path):
    value=os.lstat(path)
    return stat.S_ISLNK(value.st_mode) or bool(getattr(value,'st_file_attributes',0)&0x400)
def size(path):
    files=total=0
    for base,dirs,names in os.walk(path,followlinks=False):
        dirs[:]=[name for name in dirs if not reparse(Path(base)/name)]
        for name in names:
            file=Path(base)/name
            if not reparse(file):files+=1;total+=file.stat().st_size
    return {'files':files,'bytes':total}
entries=[]
for base,dirs,names in os.walk(ROOT,followlinks=False):
    dirs[:]=[name for name in dirs if name not in SKIP and not reparse(Path(base)/name)]
    for name in list(dirs):
        path=Path(base)/name
        profile=(path/'Local State').is_file() and (path/'Default').is_dir()
        bytecode=name=='__pycache__'
        if profile or bytecode:
            entries.append({'path':path.relative_to(ROOT).as_posix(),'kind':'qa-browser-profile' if profile else 'python-bytecode',**size(path)})
            dirs.remove(name)
(HERE/'storage-audit.json').write_text(json.dumps(entries,indent=2),encoding='utf-8')
print(json.dumps({'candidates':len(entries),'files':sum(e['files'] for e in entries),'bytes':sum(e['bytes'] for e in entries)}))
