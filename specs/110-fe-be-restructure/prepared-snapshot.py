from pathlib import Path
import hashlib,json
base=Path('THIEP_CUOI_ONL/frontend/dist')
files=base.glob('legacy/cinelove/cinelove.me/template/*/preview.html')
result={p.relative_to(base).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in files}
Path('specs/110-fe-be-restructure/prepared-before.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print('Prepared production documents:',len(result))
