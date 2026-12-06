from pathlib import Path
import hashlib,json,subprocess,zipfile
from urllib.parse import urlsplit,unquote

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
APP=ROOT/'THIEP_CUOI_ONL'
status=subprocess.check_output(['git','status','--porcelain=v1'],cwd=ROOT).decode('utf-8')
(HERE/'status-before.txt').write_text(status,encoding='utf-8')
paths=[]
for relative in ['fe/web/src','fe/web/tooling','fe/admin/src','be/src','shared/editor-manifests']:
    paths.extend(file for file in (APP/relative).rglob('*') if file.is_file())
for relative in ['fe/web/package.json','fe/web/package-lock.json','fe/web/vite.config.ts','fe/admin/package.json','fe/admin/package-lock.json','be/pom.xml']:
    paths.append(APP/relative)
archive=ROOT/'.tmp-publish/code-before115.zip'
assert not archive.exists(),'Preserve previous snapshot; choose a new name.'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as bundle:
    for file in paths:bundle.write(file,file.relative_to(ROOT))
catalog=json.loads((APP/'fe/web/src/services/fullTemplateCatalog.json').read_text(encoding='utf-8'))
protected=[APP/'fe/web/src/services/fullTemplateCatalog.json',APP/'be/src/main/resources/data/fullTemplateCatalog.json']
protected.extend(APP/'fe/web/public'/unquote(urlsplit(item['demoUrl']).path).lstrip('/') for item in catalog)
protected.extend((APP/'shared/editor-manifests').glob('*.json'))
fingerprints={file.relative_to(ROOT).as_posix():hashlib.sha256(file.read_bytes()).hexdigest() for file in protected}
(HERE/'protected-before.json').write_text(json.dumps(fingerprints,indent=2),encoding='utf-8')
(HERE/'snapshot.json').write_text(json.dumps({'sourceFiles':len(paths),'protectedFiles':len(protected),'snapshot':'.tmp-publish/code-before115.zip','snapshotBytes':archive.stat().st_size},indent=2),encoding='utf-8')
print(json.dumps({'sourceFiles':len(paths),'protectedFiles':len(protected),'snapshotBytes':archive.stat().st_size}))
