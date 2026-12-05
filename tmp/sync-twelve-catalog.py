import json
from pathlib import Path
r=Path('specs/066-twelve-signature-covers');profiles=json.loads(Path('THIEP_CUOI_ONL/frontend/src/features/invitation/signatureEntryProfiles.json').read_text(encoding='utf8'))
labels=['Mở khẩu độ tròn','Vén hai cánh đỏ','Vén chéo bản in','Hạ vé mời hoàng hôn','Tháo dải giấy','Gập mở thư','Mở khung oval','Tách hai chân dung','Trao hai ảnh','Nhấc tem ảnh','Mở khung kiến trúc','Tách dấu hỷ']
for name,prefix in [('THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json','services'),('THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json','data')]:
 p=Path(name);before=json.loads((r/(prefix+'-'+p.name+'.before')).read_text(encoding='utf8'));a=json.loads(p.read_text(encoding='utf8'));count=0
 for v in a:
  slug=v.get('originalSlug')
  if slug not in profiles:continue
  c=profiles[slug]['code'];label=labels[list(profiles).index(slug)];v.update(thumbnailUrl=f'/images/covers/v5/{c}/preview.jpg',showcaseUrl=f'/images/covers/v5/{c}/preview.jpg',hasEnvelope=True,openingEffectType='ENVELOPE',openingEffectLabel=label);count+=1
 assert count==12,count
 assert all(old==new for old,new in zip(before,a) if old.get('originalSlug') not in profiles)
 p.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
