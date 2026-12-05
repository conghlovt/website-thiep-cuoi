import json,pathlib
p=pathlib.Path('specs/070-covered-watermark-audit');a=json.loads((p/'findings.json').read_text());m=json.loads(pathlib.Path('THIEP_CUOI_ONL/frontend/src/features/invitation/cleanedTemplateAssets.json').read_text(encoding='utf-8-sig'))
for r in a:
 print(r['id'],','.join(r['codes']),r['url'])
 matches=[(k,v['url']) for k,v in m.items() if v.get('url')==r['url'] or r['url'] in v.get('crops',{}).values()]
 print(' keys:',matches[:2])
