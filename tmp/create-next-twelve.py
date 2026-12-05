import json,copy
from pathlib import Path
b=Path('THIEP_CUOI_ONL/frontend');pub=b/'public';r=Path('specs/068-twelve-source-matched-covers');photos=json.loads(Path('tmp/next-twelve-photos.json').read_text());seed=json.loads((b/'src/features/invitation/signatureEntryProfiles.json').read_text(encoding='utf8'))['thiep-cuoi-46'];out={}
rows=[
(35,'JSJKLGZwqV',['wwc8T4QFkX','pbsW4jv2PF'],'1lz06plCql','#FFFDF9','#B7080A','#EBDAD6',[90,480,1020,720],'center 18%','red-margin',[[80,35,1040,65],[80,140,1040,110],[550,265,100,55],[80,340,1040,110]]),
(81,'acY7xYHCql',['swf5LOYyFG'],'XmInlH3m12','#F5F1DE','#292D23','#D7D7BC',[80,60,1040,840],'center 15%','garden-letter',[[80,935,1040,65],[80,1030,1040,110],[550,1150,100,50],[80,1210,1040,110]]),
(106,'jbcWuTNVWm',['rF9YiqpXcB','IEN03FrU7W'],'ZuWTnGHPA1','#EDE8DF','#8D3435','#C9B6AC',[190,100,820,1000],'center 23%','wine-window',[[80,20,1040,65],[50,1160,500,130],[550,1185,100,80],[650,1160,500,130]]),
(74,'wuvpXrmbnb',['qTgzngIjBJ','kBSd8okLoB'],'OqjDDs1WfL','#FCF8F0','#9A262B','#D5CBC0',[420,100,710,1030],'center 20%','linen-fold',[[80,1180,1040,65],[50,310,350,240],[165,580,120,80],[50,720,350,300]]),
(71,'slFTdkngD0',['h289Y7XiHA','u8pgJIHoBX'],['VqZTWq9mvw','oemZtr_2aB','DHjzq_Yzxu'],'#FEFCF8','#252525','#C4C0B8',[270,60,850,960],'center 28%','black-bow',[[80,20,1040,65],[80,1050,1040,110],[550,1160,100,50],[80,1210,1040,110]]),
(93,'-4ZkfQnIOL',['7yyCGQP-SM','HRIC-GIPbG'],'dcUu0Jmv2V','#F5F0E4','#8F171C','#CFC4B3',[100,400,1000,800],'center 24%','theatre',[[80,55,1040,75],[50,190,500,150],[550,225,100,80],[650,190,500,150]]),
(90,'1NlFAFU-4x',['nm6N7MxgQe','ZY7gEkv-9c'],['gvcO5ajXsO','_zcSSWPuhQ','4BPi1w1ZBf'],'#EFE3DC','#4E3125','#CFB9AE',[0,240,1200,810],'center 16%','sunset-spread',[[80,45,1040,70],[60,1110,490,130],[550,1135,100,80],[650,1110,490,130]]),
(86,'JKOx6Gz_h0',['z0p8YgGk59','RWfODot17g'],['XVjkG0wZKt','sFR-xJ9y2Y','dtqyo999ER'],'#F4F1DA','#5D6042','#BFC0A8',[120,430,960,800],'center 35%','olive-seal',[[80,35,1040,65],[80,140,1040,110],[550,265,100,55],[80,335,1040,110]]),
(165,'b2op7Syj0M',['xMlyjrpNWT','ePUb_EVlfH'],'A1TxezAjS3','#FFFCF3','#89551E','#D9C6A6',[70,740,1060,460],'center 20%','gold-folio',[[80,35,1040,65],[80,200,1040,150],[550,390,100,80],[80,520,1040,150]]),
(51,'pSEot8hEia',['XJnZfJxoBp','aTCEF52ZsB'],'mUOyxsOBvB','#5E0516','#FFFAEF','#400E17',[0,0,660,1200],'center 18%','scarlet-invite',[[80,1220,1040,65],[700,150,450,330],[860,550,100,80],[700,730,450,260]]),
(128,'v3W09zw4go',['Q8uoTMaX6E','0rTeJd-Pag'],'','#FFFCF8','#855331','#D7B99C',[140,450,920,740],'center 18%','copper-arch',[[80,25,1040,65],[80,120,1040,110],[550,245,100,55],[80,320,1040,110]]),
(136,'F10mmFJ3iM',['RAkmPKBL8B','drku_X8b4O'],['VlslBiJeDT','Sc28lGY4Zw','gUDVVkxM59'],'#FDFBF5','#785C2D','#CFC8B7',[100,60,1000,940],'center 15%','pearl-letter',[[80,20,1040,60],[50,1130,500,120],[550,1150,100,80],[650,1130,500,120]])]
openings={
35:{'kind':'panels','split':'x','count':3,'distance':115,'angle':-4},
81:{'kind':'sheet','transform':'translateY(-115%) rotate(-4deg)','origin':'left top'},
106:{'kind':'sheet','transform':'perspective(1200px) rotateX(105deg)','origin':'center top'},
74:{'kind':'sheet','transform':'perspective(1200px) rotateY(105deg) translateX(15%)','origin':'right center'},
71:{'kind':'panels','split':'y','count':2,'distance':115,'angle':0},
93:{'kind':'panels','split':'x','count':2,'distance':125,'angle':0},
90:{'kind':'panels','split':'diagonal','count':2,'distance':110,'angle':7},
86:{'kind':'sheet','transform':'translateX(115%) rotate(2deg)','origin':'center'},
165:{'kind':'wipe','clip':'inset(0 0 100% 0)'},
51:{'kind':'panels','split':'diagonal','count':2,'distance':110,'angle':-7},
128:{'kind':'wipe','clip':'polygon(100% 0,100% 0,100% 0,100% 0)','startClip':'polygon(0 0,100% 0,100% 100%,0 100%)'},
136:{'kind':'sheet','transform':'translateY(115%) rotate(4deg)','origin':'right bottom'}}
shapes={
35:'<path d="M0 0h48v1600H0zM1152 0h48v1600h-48z" fill="#D30909"/><path d="M70 460h1060v760H70z" fill="none" stroke="#D30909" stroke-width="3"/>',
81:'<path d="M0 0h1200v920H0z" fill="#DDE2CD"/><path d="M62 922h1076" stroke="#A5A586" stroke-width="2"/>',
106:'<path d="M150 80h900v1040H150z" fill="#8D3435"/><path d="M170 90h860v1020H170z" fill="none" stroke="#B98178" stroke-width="2"/>',
74:'<path d="M400 0h800v1170H400z" fill="#E7DDD0"/><path d="M60 1110h300" stroke="#B70000" stroke-width="3"/>',
71:'<path d="M0 0h310v1035H0z" fill="#252525"/><path d="M250 40h890v1000H250z" fill="none" stroke="#8E8B81" stroke-width="2"/>',
93:'<path d="M0 110h1200v250H0z" fill="#8F171C"/><path d="M80 380h1040v840H80z" fill="#272A24"/>',
90:'<path d="M0 210h1200v55H0zM0 1030h1200v45H0z" fill="#B78C77"/><path d="M100 1270h1000" stroke="#9F7A67" stroke-width="2"/>',
86:'<path d="M70 470h1060v760H70z" fill="#E8E6C8"/><path d="M95 495h1010v710H95z" fill="none" stroke="#B3B28D" stroke-width="2"/>',
165:'<path d="M70 120h1060M70 700h1060M70 1235h1060" stroke="#C4995E" stroke-width="2"/><path d="M45 730h1110v480H45z" fill="none" stroke="#C4995E" stroke-width="2"/>',
51:'<path d="M0 0h680v1210H0z" fill="#8D2430"/><path d="M60 1310h1080" stroke="#C49383" stroke-width="2"/>',
128:'<path d="M100 430h1000v780H100z" fill="#B2815B"/><path d="M80 410h1040v820H80z" fill="none" stroke="#D6BDA5" stroke-width="2"/>',
136:'<path d="M80 45h1040v970H80z" fill="#D4CFBF"/><path d="M100 1080h1000" stroke="#B2A17C" stroke-width="2"/>'}
def url(n,k):return next(x[2] for x in photos if x[:2]==[n,k])
for n,photo,names,date,paper,ink,back,box,pos,composition,layout in rows:
 v=copy.deepcopy(seed);v.update(code=f'CL{n}',title='Thiệp mời cưới',photoNodes=[photo],nameNodes=names,dateNode=date if isinstance(date,str) else '',photo_box_px=box,photoPosition=pos,photo_clean_url=url(n,photo),backdrop=back,accent=ink,buttonBackground=ink,signatureOpening='print-composition',printOpening=openings[n],coverComposition=composition,catalogOpeningLabel='Mở bản in theo bố cục',brideFirst=n!=81)
 v.pop('dateNodes',None);v.pop('secondaryPhoto',None);v.pop('ornament',None);v.pop('hidePhoto',None)
 if isinstance(date,list):v['dateNodes']=date
 for l,rect in zip(v['text_layers'][:4],layout):l['box']=rect
 for l in v['text_layers']:
  l['color']=ink
  if l['key']=='title':l['text']='Thiệp mời cưới'
  if l['key']=='date':l['box']=[80,1330,1040,80]
  if l['key']=='button':l['box']=[300,1450,600,110];l['color']=paper
 if n==93:
  for l in v['text_layers']:
   if l['key'] in ['bride','groom','ampersand']:l['color']='#FFF8ED'
 if n==106:v['sourceEnglishDate']=True
 if n==128:v['sourceCalendarNode']='TvhFDaX9It'
 if n==86:v['photoContain']=True
 if n==136:v['ornament']={'url':url(n,'uWoNd8EwrH'),'box':[60,975,1080,110]}
 folder=pub/f'images/covers/v5/CL{n}';folder.mkdir(parents=True,exist_ok=True)
 (folder/'blank.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
 (folder/'paper.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600" preserveAspectRatio="none"><rect width="1200" height="1600" fill="{paper}"/>{shapes[n]}</svg>')
 out['phong-bi-do' if n==51 else f'thiep-cuoi-{n}']=v
(b/'src/features/invitation/heirloomEntryProfiles.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(r/'spec.md').write_text('''# Bìa 12 mẫu đối chiếu nguồn

Phạm vi CL35,81,106,74,71,93,90,86,165,51,128,136. CL51 là phong-bi-do theo hồ sơ batch036, không phải thiep-cuoi-51. Chỉ thêm bìa, chuyển động và ảnh danh mục. Không đổi nội dung cấu hình/HTML gốc hoặc các bìa trước. Ưu tiên ngày lễ, kể cả lịch trong phần thời gian nếu có ngày khác ở footer; giữ nguyên năm tương lai và chính tả tên gốc.

Bìa chờ click/touch/Enter/Space; không video/con trỏ. Bản in di chuyển cùng ảnh và chữ, không để lại giấy trắng. Nội dung sau mở rõ ngay, không thêm fade; cuộn chỉ bắt đầu sau hoàn tất. Reduced motion 160ms. Tên/ngày/nút đọc được trên điện thoại, giữ hai gương mặt trong vùng cắt, không chồng chữ. Kiểm tra desktop/mobile và khung hình giữa chuyển động. Chụp thumbnail sau tải font/ảnh và đồng bộ cả hai danh mục.
''',encoding='utf8')
(r/'plan.md').write_text('''# Kế hoạch

Tách dữ liệu heirloomEntryProfiles để giới hạn 12 mã. Dùng renderer signature đã sửa lỗi giấy trắng; bổ sung chuyển động bản in theo dữ liệu. Chỉ hỗ trợ đọc ngày tiếng Anh và lịch nguồn trên các profile yêu cầu, không thay đổi cách đọc của mẫu cũ. Lưu hash cấu hình và danh mục trước sửa, đối chiếu sau hoàn tất. Kiểm tra nguồn ở chế độ giảm chuyển động để không nhầm màu đang fade.

## Direction contract

Experience, màu dựa trên thiệp thực tế: CL35 trắng đỏ tươi với mép giấy đỏ; CL81 thư ảnh vườn nền ngà; CL106 khung đỏ rượu trên be; CL74 ảnh đứng và nếp giấy lệch; CL71 khối đen trắng và ảnh đôi; CL93 sân khấu đỏ với ảnh tối; CL90 ảnh hoàng hôn trên giấy nâu hồng; CL86 chân dung tách nền trên ngà olive; CL165 tên lớn, chỉ vàng và ảnh ngang; CL51 ảnh đỏ bên trái và tên bên phải; CL128 khung ảnh màu đồng trên giấy trắng; CL136 ảnh studio và chuỗi ngọc trai gốc. Mỗi mẫu có một điểm nhấn chính; các họa tiết còn lại chỉ hỗ trợ. Chuyển động phải đưa toàn bộ bản in rời đi hoặc chia thành các cánh đã in đủ, không tách ảnh khỏi tờ giấy trống.
''',encoding='utf8')
(r/'tasks.md').write_text('- [x] Xem nguồn, màu, ảnh, tên và ngày\n- [x] Xác định CL51 và các dữ liệu mâu thuẫn\n- [x] Chốt 12 bố cục\n- [ ] Triển khai renderer và profile\n- [ ] Kiểm tra render, mặt, chữ, khung giữa chuyển động\n- [ ] Thumbnail và danh mục\n- [ ] Mobile/desktop/reduced, build và phạm vi\n- [ ] Graphify và báo cáo\n',encoding='utf8')
