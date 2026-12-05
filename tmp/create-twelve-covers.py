import json,copy
from pathlib import Path
b=Path('THIEP_CUOI_ONL/frontend');pub=b/'public';r=Path('specs/066-twelve-signature-covers');photos=json.loads(Path('tmp/twelve-photos-all.json').read_text())+json.loads(Path('tmp/twelve-photos.json').read_text());seed=json.loads((b/'src/features/invitation/atelierEntryProfiles.json').read_text(encoding='utf8'))['thiep-cuoi-149'];out={}
# Original node ids: bride, groom; ceremony date node(s). No invented factual copy.
rows=[
(46,'3G6YWNez3O',['gn0hgVmVaD','Mfku3HbDcr'],'uEFLMzEjSU','#E8D6D9','#663E49','#C7ABB2',[180,90,840,840],'center 32%','round-aperture',[[80,975,1040,80],[60,1080,1080,100],[555,1185,90,55],[60,1250,1080,100],[80,1360,1040,65],[80,0,1040,0],[80,0,1040,0],[300,1450,600,110]]),
(38,'ZTJtZS5U8G',['Sn2MVw2BS8','Lr4wSp9Hjg'],['gWfqITRa0Q','dNlbbMWgUx','uya9IM7a9n'],'#781F25','#FFF0DA','#431D24',[100,340,1000,920],'center 36%','red-curtain',[[100,70,1000,70],[70,162,1060,95],[550,263,100,60],[70,1270,1060,100],[80,1370,1040,65],[0,0,0,0],[0,0,0,0],[300,1465,600,100]]),
(36,'IkXvYRGDBV',['GBEUQKCVHn'],'YuiYG4w7iI','#F2F2EF','#262824','#C2C5C0',[380,100,760,1160],'center 38%','diagonal-peel',[[70,1290,1060,70],[55,300,325,220],[150,550,100,100],[55,710,325,220],[70,1380,1060,65],[0,0,0,0],[0,0,0,0],[300,1470,600,100]]),
(57,'C9Z1NCcZHb',['sV0a1_yGJO','80jGxlJjDB'],['g28ylIyUKT','VtKg_8wxV1','RbYhUBTK4k'],'#462E35','#FFF0DF','#CDB59D',[0,0,1200,1600],'center 35%','sunset-ticket',[[80,1030,1040,65],[60,1130,490,100],[550,1130,100,90],[650,1130,490,100],[80,1290,1040,80],[0,0,0,0],[0,0,0,0],[300,1440,600,110]]),
(11,'LEMSOx_ser',['4kej30I0PI','U6_Th1tjMp'],'LkqxWR2gJh','#7B1020','#FBE9C2','#4D1520',[80,110,1040,1040],'center 27%','sash-release',[[80,40,1040,60],[70,1165,500,100],[550,1165,100,90],[650,1165,480,100],[80,1310,1040,70],[0,0,0,0],[0,0,0,0],[300,1450,600,110]]),
(4,'ZFQD4i7zFE',[],'SgZUONXNGE','#EEE4D7','#684B43','#D3C4B4',[70,200,1060,680],'center 36%','letter-unfold',[[70,95,1060,80],[70,1010,1060,100],[0,0,0,0],[70,1125,1060,100],[70,1320,1060,80],[0,0,0,0],[0,0,0,0],[300,1450,600,110]]),
(14,'fIuE9nNQl0',['YAIK55ziSw','n7GdggpyTf'],'YlTNicCz_r','#E5D0BD','#5F3F35','#C6AD98',[160,410,880,800],'center 30%','oval-reveal',[[80,45,1040,70],[70,150,1060,95],[550,250,100,55],[70,320,1060,95],[80,1310,1040,80],[0,0,0,0],[0,0,0,0],[300,1450,600,110]]),
(31,'hYgeqH6bcw',['AmfzegW7m3','Gp2SpQAkLO'],'d39O-FhTQT','#5F4429','#FFF0CE','#C6AD8A',[80,290,490,790],'center 32%','paired-portraits',[[80,45,1040,75],[30,160,570,100],[550,1120,100,70],[600,1240,570,100],[80,1350,1040,70],[0,0,0,0],[0,0,0,0],[300,1460,600,100]]),
(18,'icVzaU77xr',['s3hKivv4PE','PwlvqDwiJb'],'GfmjN0Njnb','#FAF3E8','#8F2429','#D6B6AA',[75,240,860,490],'center 22%','photo-exchange',[[80,40,1040,70],[100,130,1000,90],[550,760,100,70],[100,1260,1000,90],[80,1360,1040,65],[0,0,0,0],[0,0,0,0],[300,1460,600,100]]),
(37,'M7FwEcDzry',['UAgovIxkVj','LO9l4yQP4E'],'EIX8atW_Yl','#E7E6D4','#414E3B','#B7BDA8',[140,490,920,700],'center 35%','stamp-lift',[[80,45,1040,70],[70,160,1060,110],[550,280,100,60],[70,350,1060,110],[80,1320,1040,70],[0,0,0,0],[0,0,0,0],[300,1450,600,110]]),
(32,'6BVT9mxyop',['HbE69B-zsP','1TLBI_QSOP'],'mll8rIEPyD','#A34425','#FFF0D6','#D0AB8B',[220,130,760,1020],'center 30%','chapel-fold',[[80,35,1040,65],[30,1190,520,110],[550,1200,100,90],[650,1190,520,110],[80,1340,1040,70],[0,0,0,0],[0,0,0,0],[300,1460,600,100]]),
(33,'ms8YXRz8jE',['7Lg-qHn1_R'],'f1outwMtJ2','#FFF9F0','#AB2534','#DBC5BB',[0,0,0,0],'center 35%','seal-quadrants',[[80,720,1040,80],[70,850,1060,110],[550,980,100,65],[70,1100,1060,110],[80,1320,1040,80],[0,0,0,0],[0,0,0,0],[300,1450,600,110]])]
shapes={46:'<circle cx="600" cy="510" r="454" fill="none" stroke="#A07882" stroke-width="2"/><circle cx="600" cy="510" r="470" fill="none" stroke="#BC99A2" stroke-width="1"/>',38:'<path d="M65 70v1460h1070V70" fill="none" stroke="#C2A27B" stroke-width="2"/>',36:'<path d="M355 80h800v1190H355z" fill="#252824"/><path d="M60 225h255" stroke="#A9ADA5" stroke-width="2"/>',57:'<path d="M55 985h1090v570H55z" fill="#462E35"/>',11:'<path d="M0 1135h1200v190H0z" fill="#F8EACF"/>',4:'<path d="m40 170 1120 30-20 730L60 900Z" fill="#FFFBF4"/><path d="M90 960h1020" stroke="#BDA58F" stroke-width="2"/>',14:'<ellipse cx="600" cy="810" rx="470" ry="430" fill="none" stroke="#AB876F" stroke-width="2"/>',31:'<path d="M60 270h530v830H60zM610 430h530v830H610z" fill="#9E7950"/>',18:'<path d="M0 220h975v530H0zM225 880h975v530H225z" fill="#8F2429"/>',37:'<path d="M105 455h990v770H105z" fill="#FCF9EA"/><path d="M120 470h960v740H120z" fill="none" stroke="#9AA38A" stroke-width="4" stroke-dasharray="8 15"/>',32:'<path d="M180 90h840v1090H180z" fill="#6E2E20"/><path d="M160 70h880v1130H160z" fill="none" stroke="#E2B887" stroke-width="3"/>',33:'<path d="M80 1280h1040" stroke="#B9575C" stroke-width="2"/>'}
def photo_url(n,k):
 found=[v[2] for v in photos if v[0]==n and v[1]==k]
 assert found,(n,k)
 return found[0]
# Resolve the original ornament using the same media map as the archived page.
for n,photo,names,date,paper,ink,back,box,pos,motion,layout in rows:
 code=f'CL{n:02}';v=copy.deepcopy(seed);v.update(code=code,title='Thiệp mời cưới',photoNodes=[photo],nameNodes=names,dateNode=date if isinstance(date,str) else '',photo_box_px=box,photoPosition=pos,photo_clean_url=photo_url(n,photo),backdrop=back,accent=ink,buttonBackground=ink,coverDesign='signature',signatureOpening=motion,catalogOpeningLabel=motion,gestureHint='')
 v.pop('dateNodes',None);v.pop('atelierOpening',None)
 if isinstance(date,list):v['dateNodes']=date
 if n in [36,33]:v['brideFirst']=n==36
 for l,rect in zip(v['text_layers'],layout):
  l.update(box=rect,size=96 if l['key'] in ['bride','groom'] else 62 if l['key'] in ['date','button'] else 58,color=ink)
  if l['key']=='title':l['text']='Thiệp mời cưới'
  if l['key']=='button':l['text']='Mở thiệp';l['color']=paper
 v['text_layers']=[l for l in v['text_layers'] if l['box'][2]>0 and l['box'][3]>0]
 if n==4:
  for l in v['text_layers']:
   if l['key']=='bride':l['text']='Chúng mình'
   if l['key']=='groom':l['text']='kết hôn rồi!'
 if n==11:
  for l in v['text_layers']:
   if l['key'] in ['bride','groom','ampersand']:l['color']='#781020'
 if n==31:v['secondaryPhoto']={'url':photo_url(n,'DY7k7sxv1I'),'box':[630,450,490,790],'position':'center 30%'}
 if n==18:v['secondaryPhoto']={'url':photo_url(n,'s-ABIVGyfQ'),'box':[265,900,860,350],'position':'center 20%'}
 if n==33:
  v['hidePhoto']=True;v['ornament']={'url':photo_url(n,'EjuEyGjria'),'box':[310,110,580,580]}
 folder=pub/f'images/covers/v5/{code}';folder.mkdir(parents=True,exist_ok=True)
 (folder/'blank.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
 (folder/'paper.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600" preserveAspectRatio="none"><rect width="1200" height="1600" fill="{paper}"/>{shapes[n]}</svg>')
 out[f'thiep-cuoi-{n}']=v
(b/'src/features/invitation/signatureEntryProfiles.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(r/'spec.md').write_text('''# Mười hai bìa theo bản gốc

Phạm vi CL46, CL38, CL36, CL57, CL11, CL04, CL14, CL31, CL18, CL37, CL32, CL33. Chỉ thêm bìa, chuyển động và ảnh danh mục. Nội dung gốc và các mẫu ngoài phạm vi giữ nguyên. Ưu tiên ngày lễ thành hôn; không tự sửa năm, tên, thứ hay âm lịch. CL04 thiếu tên nên dùng câu có sẵn trong thiệp, ghi rõ trong báo cáo.

Bìa chờ click/touch/Enter/Space; không video/con trỏ mô phỏng. Demo chỉ cuộn sau sự kiện mở; không lớp mờ hoặc chuyển mờ thứ hai. Reduced motion 160ms. Kiểm tra render desktop/mobile, vùng mặt, font, nút, focus, replay, thời điểm cuộn. Thumbnail chụp sau khi font/ảnh/lớp tải hoàn tất. Đồng bộ đúng 12 dòng danh mục frontend/backend.
''',encoding='utf8')
(r/'plan.md').write_text('''# Kế hoạch triển khai

Dùng profile signature riêng để giới hạn thay đổi 12 mã, mở rộng renderer V5 bằng nhánh signature. Dùng ảnh gốc/ảnh làm sạch đang dùng của từng thiệp; CL31, CL18 dùng hai ảnh nhân vật. Sao lưu/hash cấu hình gốc và danh mục trước khi sửa. Không cần thay đổi API, schema backend hoặc nội dung thiệp.

## Direction contract

Bề mặt Experience kế thừa từng nguồn. CL46 ảnh tròn bụi hồng; CL38 chân dung đôi trên đỏ; CL36 bố cục đen trắng lệch; CL57 ảnh hoàng hôn với tấm thông tin nổi; CL11 dải giấy ngang trên ảnh đỏ; CL04 thư giấy và ảnh nắng; CL14 chân dung oval đào; CL31 hai ảnh so le ánh hổ phách; CL18 hai ảnh ngang đỏ và trắng; CL37 ảnh tem vườn; CL32 khung kiến trúc nhà thờ; CL33 dấu hỷ vuông nguyên bản làm điểm nhấn. Tránh lặp bố cục album/khung olive/ảnh tràn mép chân giấy của đợt 065.

Mỗi chuyển động bám phần vật lý tương ứng: khẩu độ tròn, rèm đỏ, vén chéo, vé hạ xuống, tháo dải giấy, gập thư, khẩu độ oval, hai ảnh rời, trao hai ảnh, nhấc tem, mở khung kiến trúc và tách dấu hỷ. Nội dung phía sau được bố trí sẵn trước khi kết thúc chuyển động.
''',encoding='utf8')
(r/'tasks.md').write_text('- [x] Xem thiệp gốc và đối chiếu dữ liệu\n- [x] Xác lập 12 bố cục\n- [ ] Triển khai bìa và chuyển động\n- [ ] Xem render và sửa vùng cắt\n- [ ] Chụp và đồng bộ ảnh kho mẫu\n- [ ] Kiểm thử, build, phạm vi thay đổi\n- [ ] Báo cáo và Graphify\n',encoding='utf8')




