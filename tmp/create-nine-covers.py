import json,copy
from pathlib import Path
base=Path('THIEP_CUOI_ONL/frontend');pub=base/'public';profiles={};photos=json.loads(Path('tmp/nine-photos.json').read_text());seed=json.loads((base/'src/features/invitation/editorialEntryProfiles.json').read_text(encoding='utf8'))['thiep-cuoi-79']
# Each composition has independent geometry; factual text is read from original nodes.
rows=[
(149,'nJHKtbQxpY',['bPDbFJEkLL','q-P8WTU1iR'],['yXqjkQUYu_','vMzub-nJ68','FSsZCR4I_u'],'#F5EDE8','#771D30','#D9C7C4',[90,80,910,960],'center 40%','side-slip',[[80,1090,1040,80],[60,1200,490,100],[550,1200,100,100],[650,1200,490,100],[80,1330,1040,70],[75,1430,430,75],[75,1505,430,65],[650,1440,450,115]]),
(151,'71RRq2ab1m',['53b9mYmx4Y','YF3WotFzpb'],'mUKpeCIdFY','#EDEEDC','#39452A','#BFC7AB',[270,365,660,800],'center 42%','shutter',[[70,55,1060,85],[70,160,1060,100],[540,265,120,70],[70,1200,1060,105],[70,1315,1060,70],[70,1400,480,65],[70,1465,480,70],[650,1430,460,115]]),
(131,'p8qqnvJ_w-',['k1I2Nuvafy','UM3RdMCubk'],'XzYl73-Hnb','#8B1220','#FFF2D4','#56111C',[690,150,450,1040],'center 38%','type-part',[[80,60,1040,75],[55,260,600,180],[250,510,160,110],[55,700,600,170],[70,1010,560,90],[70,1220,1060,70],[70,1310,1060,70],[310,1430,580,115]]),
(132,'Aiza4T7irn',['JHxI-gATPf','wxI_UAKDNW'],'665szvr6ha','#F7F8EE','#2C3D22','#D8DDBF',[0,0,1200,1010],'center 42%','photo-bloom',[[55,1040,1090,65],[40,1130,500,120],[550,1135,100,100],[660,1130,500,120],[60,1270,1080,80],[60,1385,470,70],[60,1460,470,70],[650,1400,480,120]]),
(137,'UY6sKnhb6z',['nXzUURPir9','V4MnizVXrr'],'l-6by5eTuV','#F3F0E8','#7D2633','#D7D3C9',[530,0,670,1190],'center 36%','duet',[[40,65,450,160],[40,300,450,220],[165,570,180,110],[40,730,450,220],[50,1080,440,90],[90,1260,1020,65],[90,1340,1020,70],[315,1450,570,115]]),
(146,'0mGKJd3CgM',['0uoxm_8D-Q','MhkVOEYZV_'],['wf0P4XkFK1','TRiQ8ANbWI','QbkNsCUCNy'],'#F1F0E3','#44563C','#CED3BF',[65,490,1070,780],'center 40%','lift',[[75,45,1050,70],[65,150,1070,110],[550,265,100,70],[65,350,1070,110],[65,1300,1070,85],[65,1410,490,65],[65,1480,490,65],[650,1420,480,115]]),
(130,'5TNe_B3Ng4',['eFNA7bpVvy','wKUKxeFz7o'],'V1ipb1gjZ6','#F9F3F0','#8A1E36','#DFC9CE',[100,405,1000,800],'center 40%','ribbon-cut',[[65,50,1070,80],[60,170,500,160],[550,195,100,90],[660,170,480,160],[70,1255,1060,85],[70,1380,470,65],[70,1455,470,70],[650,1410,480,115]]),
(142,'0ouarLp3hV',['nwqmbtd-Ev','oe9U4xDQAn'],['uj9igtdw_d','-sEN2duz1r','TGUd1vddY3'],'#563B2F','#FFF0D9','#CABBAB',[0,0,1200,980],'center 35%','curtain-up',[[65,1010,1070,75],[60,1120,500,120],[550,1130,100,90],[660,1120,480,120],[65,1270,1070,90],[65,1410,470,65],[65,1480,470,65],[650,1420,480,115]]),
(152,'5styqPhblx',['2ocefhakUu','OtaftSWMlZ'],'Cy-fiQShVM','#173F34','#F3EBCF','#BBCAC1',[80,465,1040,780],'center 48%','gate',[[70,50,1060,90],[80,170,1040,105],[550,280,100,65],[80,345,1040,105],[80,1280,1040,80],[80,1400,480,65],[80,1470,480,70],[650,1410,470,120]])]
shapes={149:'<path d="M1040 0h160v1090h-160z" fill="#771D30"/><path d="M45 1070h1110" stroke="#771D30" stroke-width="3"/>',151:'<path d="M80 380h1040v770H80z" fill="#57653C"/><path d="M230 330h740v870H230z" fill="none" stroke="#9CA777" stroke-width="3"/>',131:'<path d="M660 155v1040M65 1170h1070" stroke="#DBB787" stroke-width="2"/>',132:'<path d="M0 1250h1200v110H0z" fill="#D6DA95"/>',137:'<path d="M20 1210h1160" stroke="#A58272" stroke-width="2"/>',146:'<path d="M30 485h1140v800H30z" fill="#D2D9C3"/><path d="M70 1295h1060" stroke="#7B886B" stroke-width="2"/>',130:'<path d="M45 380h1110v845H45z" fill="none" stroke="#9C2443" stroke-width="5"/><path d="M68 393h1064v820H68z" fill="none" stroke="#D49AA9" stroke-width="2"/>',142:'<path d="M0 960h1200v35H0z" fill="#C5A77F"/>',152:'<path d="M50 445h1100v820H50z" fill="none" stroke="#BBCDA1" stroke-width="2"/>'}
for n,photo,names,date,paper,ink,back,box,pos,motion,layout in rows:
 v=copy.deepcopy(seed);v.update(code=f'CL{n}',title='Thiệp mời cưới',photoNodes=[photo],nameNodes=names,dateNode=date if isinstance(date,str) else '',photo_box_px=box,photoPosition=pos,photo_clean_url=next(r[2] for r in photos if r[0]==n and r[1]==photo),backdrop=back,accent=ink,buttonBackground=ink,coverDesign='atelier',atelierOpening=motion,catalogOpeningLabel='Mở bìa theo bố cục',gestureHint='')
 if isinstance(date,list):v['dateNodes']=date
 for l,rect in zip(v['text_layers'],layout):
  l.update(box=rect,size=88 if l['key'] in ['bride','groom'] else 59 if l['key'] in ['date','button'] else 52,color=ink)
  if l['key']=='title':l['text']='Thiệp mời cưới'
  if l['key']=='button':l['text']='Mở thiệp';l['color']=paper
 folder=pub/f'images/covers/v5/CL{n}';folder.mkdir(parents=True,exist_ok=True)
 (folder/'blank.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
 (folder/'paper.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600" preserveAspectRatio="none"><rect width="1200" height="1600" fill="{paper}"/>{shapes[n]}</svg>')
 profiles[f'thiep-cuoi-{n}']=v
(base/'src/features/invitation/atelierEntryProfiles.json').write_text(json.dumps(profiles,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
report=Path('specs/065-nine-atelier-covers');report.mkdir(exist_ok=True)
(report/'spec.md').write_text('''# Bìa mới cho chín mẫu CL149, CL151, CL131, CL132, CL137, CL146, CL130, CL142, CL152

Chỉ thay bìa, chuyển động mở và ảnh đại diện. Giữ nội dung gốc. Tên/ảnh lấy từ từng cấu hình gốc; ngày ưu tiên lễ thành hôn. Bìa chờ click/touch/Enter/Space. Không video hoặc con trỏ mô phỏng. Nội dung hiện rõ khi mở xong, demo chỉ cuộn sau sự kiện mở. Reduced motion dùng chuyển cảnh 160ms.

Kiểm tra Chrome: mobile 390×844, desktop 1440×900, reduced motion, thao tác, ảnh, chữ, focus, thời điểm cuộn. Không sửa các thay đổi có sẵn.
''',encoding='utf8')
(report/'plan.md').write_text('''# Kế hoạch

Dùng cơ chế bìa V5 hiện có với dữ liệu atelier riêng; không đổi các profile ngoài phạm vi. Tạo hình học SVG cho lớp giấy, dùng ảnh gốc được đối chiếu bằng ảnh chụp và contact sheet. Mỗi mẫu dùng bố cục và chuyển động theo vật liệu. Tạo preview.jpg từ bản render thật và cập nhật hai danh mục. Xác minh build và trình duyệt, cập nhật Graphify.

## Direction contract

Bề mặt Experience, kế thừa màu và phong cách của từng thiệp. CL149 giấy ảnh đỏ rượu; CL151 khung olive; CL131 chữ đỏ trang trọng; CL132 ảnh đồng cỏ sáng; CL137 bố cục song song; CL146 giấy xanh và ảnh ngang; CL130 ảnh studio viền đỏ lệch; CL142 ảnh vườn và chân giấy nâu; CL152 ảnh biệt thự trên xanh rừng. Điểm nhấn chính là ảnh, riêng CL131 lấy chữ làm điểm nhấn. Tên và ngày đặt ngoài vùng gương mặt.
''',encoding='utf8')
(report/'tasks.md').write_text('- [x] Đối chiếu nguồn và ngày lễ\n- [x] Xác lập chín bố cục\n- [ ] Triển khai bìa và chuyển động\n- [ ] Đồng bộ thumbnail\n- [ ] Kiểm tra desktop/mobile/reduced motion và build\n- [ ] Báo cáo và cập nhật graph\n',encoding='utf8')
