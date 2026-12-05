import json
from pathlib import Path
r=Path('specs/068-twelve-source-matched-covers');profiles=json.loads(Path('THIEP_CUOI_ONL/frontend/src/features/invitation/heirloomEntryProfiles.json').read_text(encoding='utf8'))
labels=['Tách ba mép giấy','Nâng thư ảnh vườn','Gập thư ảnh xe cưới','Lật nếp giấy','Mở hai nửa bản in','Vén rèm ảnh cưới','Tách chéo bản ảnh','Trượt bản in olive','Vén tờ thư vàng','Mở chéo bản in đỏ','Mở khung ảnh đồng','Hạ thư ngọc trai']
for name,prefix in [('THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json','services'),('THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json','data')]:
 p=Path(name);a=json.loads(p.read_text(encoding='utf8'));before=json.loads((r/(prefix+'-catalog-before.json')).read_text(encoding='utf8'));count=0
 for v in a:
  slug=v.get('originalSlug')
  if slug not in profiles:continue
  code=profiles[slug]['code'];v.update(thumbnailUrl=f'/images/covers/v5/{code}/preview.jpg',showcaseUrl=f'/images/covers/v5/{code}/preview.jpg',hasEnvelope=True,openingEffectType='ENVELOPE',openingEffectLabel=labels[list(profiles).index(slug)]);count+=1
 assert count==12
 assert all(old==new for old,new in zip(before,a) if old.get('originalSlug') not in profiles)
 p.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
