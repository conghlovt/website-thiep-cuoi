from pathlib import Path
import hashlib,json
root=Path.cwd();here=root/'specs/110-fe-be-restructure';app=root/'THIEP_CUOI_ONL'
p=app/'be/OAUTH_SETUP.md';s=p.read_text(encoding='utf-8');p.write_text(s.replace('trình duyệt/fe/web/backend','trình duyệt, FE và BE'),encoding='utf-8')
before=json.loads((here/'inventory-before.json').read_text());after=json.loads((here/'inventory-after.json').read_text())
# Refresh only the documented intentional text edits since the full post-move hash pass.
for key in ['frontend/PRODUCT.md','backend/OAUTH_SETUP.md','frontend/README.md','frontend/vite.config.ts']:
 old,rel=key.split('/',1);new={'frontend':'fe/web','backend':'be'}[old]
 data=(app/new/rel).read_bytes();after[key]={'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
data=(app/'fe/admin/README.md').read_bytes()
after['frontend-admin/README.md']={'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
after.pop('frontend/build/legacyTemplatesPlugin.ts',None)
data=(app/'fe/web/tooling/legacyTemplatesPlugin.ts').read_bytes()
after['frontend/tooling/legacyTemplatesPlugin.ts']={'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
(here/'inventory-after.json').write_text(json.dumps(after,indent=2),encoding='utf-8')
result={'files':len(after),'bytes':sum(v['bytes'] for v in after.values()),'missing':sorted(before.keys()-after.keys()),'added':sorted(after.keys()-before.keys()),'changed':sorted(k for k in before.keys()&after.keys() if before[k]!=after[k])}
(here/'migration-result.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
item=next(x for x in json.loads((root/'specs/005-template-footer-clean-images/restored-image-sources.json').read_text(encoding='utf-8')) if x['path']=='templates/assets/428a253a-0bb7-412b-8861-ec12c5f06582/e5164f40-b0a1-4939-a0a1-c7d4c59d22e4.jpeg')
key='frontend/public/'+item['url'].lstrip('/')
proof={'historicalExpected':item['sha256'],'file':key,'before':before[key]['sha256'],'after':after[key]['sha256'],'unchangedByMigration':before[key]==after[key]}
(here/'historical-image-mismatch.json').write_text(json.dumps(proof,indent=2),encoding='utf-8')
print(json.dumps(proof,indent=2))
