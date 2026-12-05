from pathlib import Path
import json,hashlib
root=Path.cwd();here=root/'specs/110-fe-be-restructure'
records=json.loads((here/'tooling-edits.json').read_text())
for x in records:
 p=root/x['path']
 if p.is_file():x['final']=hashlib.sha256(p.read_bytes()).hexdigest()
(here/'tooling-edits.json').write_text(json.dumps(records,indent=2),encoding='utf-8')
p=here/'tasks.md';s=p.read_text(encoding='utf-8-sig')
for n in range(2,12):s=s.replace(f'- [ ] T{n:03}',f'- [x] T{n:03}')
p.write_text(s,encoding='utf-8')
