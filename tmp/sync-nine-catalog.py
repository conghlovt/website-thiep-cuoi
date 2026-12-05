import json
from pathlib import Path
profiles=json.loads(Path('THIEP_CUOI_ONL/frontend/src/features/invitation/atelierEntryProfiles.json').read_text(encoding='utf8'))
for name in ['THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json','THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json']:
 p=Path(name);a=json.loads(p.read_text(encoding='utf8'));count=0
 for v in a:
  slug=v.get('originalSlug')
  if slug not in profiles:continue
  c=profiles[slug]['code'];v.update(thumbnailUrl=f'/images/covers/v5/{c}/preview.jpg',showcaseUrl=f'/images/covers/v5/{c}/preview.jpg',hasEnvelope=True,openingEffectType='ENVELOPE',openingEffectLabel='Mở bìa theo bố cục');count+=1
 assert count==9,count
 p.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
