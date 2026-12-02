import json,pathlib
p=pathlib.Path('specs/070-covered-watermark-audit');a=json.loads((p/'assets.json').read_text());confirmed=[102,103,222,223,237,471,521,526,533,687,707,731,768,781,797,804,1012,1029,1045,1127,1151,1180];residual=[16,49,53,151,212,265,311,376,773,832,833,834,857,892,991,998,999,1044,1239,1243,1245]
rows=[]
for ids,status in [(confirmed,'watermark'),(residual,'residue')]:
 for i in ids:rows.append({**a[i-1],'status':status})
(p/'findings.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8');print('confirmed',sorted(set(c for r in rows if r['status']=='watermark' for c in r['codes'])));print('residue',sorted(set(c for r in rows if r['status']=='residue' for c in r['codes'])))
