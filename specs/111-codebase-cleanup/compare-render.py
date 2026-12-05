from pathlib import Path
import json
p=Path('specs/111-codebase-cleanup')
b=json.loads((p/'browser-checks/smoke-before.json').read_text(encoding='utf-8'))
a=json.loads((p/'browser-checks/smoke-after.json').read_text(encoding='utf-8'))
changed=[{'name':x['name'],'width':x['width']} for x,y in zip(b['rows'],a['rows']) if x!=y]
r={'renderCases':a['count'],'passed':a['allPassed'],'metricsChanged':changed}
(p/'render-comparison.json').write_text(json.dumps(r,indent=2),encoding='utf-8')
print(json.dumps(r));print('Before orphans:',[len(x['unreachable']) for x in json.loads((p/'import-audit-before.json').read_text(encoding='utf-8'))]);print('After orphans:',[len(x['unreachable']) for x in json.loads((p/'import-audit.json').read_text(encoding='utf-8'))])
