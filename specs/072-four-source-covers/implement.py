from pathlib import Path
import json,hashlib,shutil
root=Path('THIEP_CUOI_ONL/frontend');out=Path('specs/072-four-source-covers');codes=[122,129,135,153]
protected=list((root/'public/legacy/cinelove/config').glob('*.json'))+list((root/'src/features/invitation').glob('*Profiles.json'))
(out/'baseline-hashes.json').write_text(json.dumps({str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in protected},indent=2))
for name,p in [('services',root/'src/services/fullTemplateCatalog.json'),('backend',Path('THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json'))]:shutil.copyfile(p,out/(name+'-catalog-before.json'))
rows=json.loads((out/'source-audit.json').read_text(encoding='utf8'))
photos={129:'/legacy/cinelove/inpainted/a377ea61e46dbe025a80e52c.webp',135:'/legacy/cinelove/inpainted/267f87182f43e8d18f47920d.webp',153:'/legacy/cinelove/inpainted/31913845331dacefe2f89ef6.webp'}
profiles={}
def layer(k,t,box,size,color,font='serif'):return dict(key=k,text=t,box=box,size=size,color=color,font=font)
for n in codes:
 color={122:'#AB1828',129:'#67542F',135:'#8E2426',153:'#B0172B'}[n];bg={122:'#FFFDFA',129:'#F6F1E9',135:'#F8F1E7',153:'#FFFDF8'}[n]
 p=dict(code='CL'+str(n),title='Thiệp mời cưới',size=[1200,1600],photo_file='photo.webp' if n!=122 else 'blank.svg',photo_box_px=[0,0,1200,800],paper_background='paper.svg',frame_layer='blank.svg',decoration='blank.svg',button_layer='blank.svg',text_layers=[],photoNodes=[],photo_clean_url=photos.get(n,''),effect='fold',nameNodes=[],dateNode='',backdrop={122:'#EFE7E3',129:'#E5DFD3',135:'#E8DCCF',153:'#E7DFD6'}[n],accent=color,gestureHint='',brideFirst=True,photoPosition='center 25%',buttonBackground=color,buttonBorder='0 solid transparent',buttonShadow='none',editorialCover=True,separateAmpersand=True,datePrefix='',coverDesign='signature',catalogOpeningLabel='',signatureOpening='print-composition',coverComposition='quartet-'+str(n))
 d=root/'public/images/covers/v5'/p['code'];d.mkdir(parents=True,exist_ok=True)
 blank='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600"/>';(d/'blank.svg').write_text(blank)
 geom=''
 if n==122:
  p.update(hidePhoto=True,nameNodes=['93EhaxtEoT','HWmLmBLBvi'],dateNode='EQgwgU6iyE',catalogOpeningLabel='Tách hai nếp thư',printOpening={'kind':'panels','split':'y','count':2,'distance':120,'angle':0})
  p['text_layers']=[layer('bride','Hà Nhi',[100,310,1000,200],165,color,'italic'),layer('ampersand','&',[440,565,320,200],180,color,'italic'),layer('groom','Mạnh Đạt',[80,825,1040,200],160,color,'italic'),layer('title','Thiệp mời cưới',[150,1140,900,80],64,color,'italic'),layer('date','28/12/2026',[100,1280,1000,85],66,color),layer('button','Mở thiệp',[310,1430,580,115],65,'#FFFDFA','sans')]
  geom=f'<rect x="50" y="50" width="1100" height="1500" fill="none" stroke="{color}" stroke-width="2"/><path d="M90 660H370 M830 660H1110 M190 200H1010 M190 1080H1010" stroke="{color}" stroke-width="2"/><path d="M50 50H160V160H50 M1150 1550H1040V1440H1150" fill="{color}" opacity=".07"/>'
 elif n==129:
  p.update(photo_box_px=[235,80,730,850],photoNodes=['TdHcO04nPH'],nameNodes=['Avop19BUse'],brideFirst=False,dateNode='L_F5R-Ky_y',catalogOpeningLabel='Rút vòm ảnh ánh sao',printOpening={'kind':'sheet','origin':'50% 100%','transform':'translateY(-135%) rotate(-5deg)'},ornament={'url':'/legacy/cinelove/restored/c46e8ece-4699-4edc-9322-7d5b01332fd0/01251528-ef39-4612-b7fa-5e9d77cdd9ae.png','box':[870,800,190,190]})
  p['text_layers']=[layer('groom','Hồng Đăng',[80,980,1040,115],103,color),layer('ampersand','&',[550,1100,100,65],62,color,'italic'),layer('bride','Thu Nhi',[80,1170,1040,115],103,color),layer('date','20/05/2050',[100,1315,1000,80],66,color),layer('button','Mở thiệp',[310,1430,580,115],65,'#FFFDFA','sans')]
  geom=f'<path d="M195 930V450A405 405 0 0 1 1005 450V930 M165 930V450A435 435 0 0 1 1035 450V930" fill="none" stroke="#B8A574" stroke-width="2"/><path d="M95 1100H370 M830 1100H1105" stroke="#B8A574" stroke-width="2"/>'
 elif n==135:
  p.update(photo_box_px=[440,640,650,590],photoNodes=['0Kk2vTG8tW'],nameNodes=['WDx9BtG-1k'],brideFirst=False,dateNode='UfNK5_0w06',photoPosition='center 66%',catalogOpeningLabel='Lật trang lời hẹn',printOpening={'kind':'sheet','origin':'0% 50%','transform':'perspective(1600px) rotateY(-108deg) translateX(-16%)'})
  p['text_layers']=[layer('groom','Tuấn Trần',[110,125,1000,155],135,color),layer('ampersand','&',[110,300,200,125],115,color,'italic'),layer('bride','Nhật Hạ',[110,440,1000,155],135,color),layer('title','Thiệp mời\ncưới',[100,790,300,210],66,color,'italic'),layer('date','20/05/2050',[100,1290,1000,80],66,color),layer('button','Mở thiệp',[310,1430,580,115],65,'#FFFDFA','sans')]
  geom=f'<path d="M80 80H1120V1250H400V620H80Z" fill="none" stroke="{color}" stroke-width="2"/><path d="M100 1385H1100" stroke="{color}" stroke-width="2"/>'
 else:
  p.update(photo_box_px=[90,80,1020,760],photoNodes=['MgdsGE1sRj'],nameNodes=['-_r306EMNc','Ho15mLhjJH'],brideFirst=False,dateNode='WasT3iVjkw',photoPosition='center 25%',catalogOpeningLabel='Mở hai cánh thư cưới',printOpening={'kind':'panels','split':'x','count':2,'distance':130,'angle':6})
  p['text_layers']=[layer('groom','Trang Tuấn',[100,900,1000,120],106,color),layer('ampersand','&',[550,1035,100,70],66,color,'italic'),layer('bride','Hải Ly',[100,1120,1000,120],106,color),layer('date','29/12/2025',[100,1295,1000,85],66,color),layer('button','Mở thiệp',[310,1430,580,115],65,'#FFFDFA','sans')]
  geom=f'<rect x="50" y="40" width="1100" height="1520" fill="none" stroke="{color}" stroke-width="3"/><path d="M50 890H280V865H70V40 M1150 890H920V865H1130V40 M50 1240H280 M920 1240H1150" fill="none" stroke="{color}" stroke-width="3"/>'
 (d/'paper.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600"><path fill="{bg}" d="M0 0H1200V1600H0Z"/>{geom}</svg>')
 if n!=122:shutil.copyfile(root/'public'/photos[n].lstrip('/'),d/'photo.webp')
 profiles['thiep-cuoi-'+str(n)]=p
(root/'src/features/invitation/quartetEntryProfiles.json').write_text(json.dumps(profiles,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
path=root/'src/features/invitation/weddingCoverV5.ts';s=path.read_text(encoding='utf8');s=s.replace("import heirloomProfiles from './heirloomEntryProfiles.json' with { type: 'json' };","import heirloomProfiles from './heirloomEntryProfiles.json' with { type: 'json' };\nimport quartetProfiles from './quartetEntryProfiles.json' with { type: 'json' };");s=s.replace('...signatureProfiles, ...heirloomProfiles };','...signatureProfiles, ...heirloomProfiles, ...quartetProfiles };')
s=s.replace("    @container(max-width:280px)","    [data-v5-composition='quartet-129'] .v5-photo-wrap{border-radius:48% 48% 0 0}\n    [data-v5-composition='quartet-135'] :is([data-copy-key='bride'],[data-copy-key='groom'],[data-copy-key='ampersand']){justify-content:flex-start;text-align:left}\n    [data-v5-composition^='quartet-'] :is([data-copy-key='bride'],[data-copy-key='groom']){font-family:'Cover Serif',Georgia,serif!important;text-transform:none}\n    @container(max-width:280px)")
path.write_text(s,encoding='utf8')
for path in [root/'src/services/fullTemplateCatalog.json',Path('THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json')]:
 catalog=json.loads(path.read_text(encoding='utf8'))
 for item in catalog:
  p=profiles.get(item['originalSlug'])
  if p:item.update(thumbnailUrl=f"/images/covers/v5/{p['code']}/preview.jpg",showcaseUrl=f"/images/covers/v5/{p['code']}/preview.jpg",hasEnvelope=True,openingEffectType='FLIP',openingEffectLabel=p['catalogOpeningLabel'])
 path.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(out/'spec.md').write_text('''# Bốn bìa theo thiệp nguồn\n\nPhạm vi CL122, CL129, CL135, CL153: thay bìa, chuyển động mở và thumbnail; giữ nguyên cấu hình và nội dung thiệp.\n\nTên và ngày lấy từ render thật; ưu tiên ngày lễ. CL122 dùng 28/12/2026; CL129, CL135 giữ 20/05/2050; CL153 giữ 29/12/2025. Ghi chênh lệch lịch, thứ, âm lịch trong báo cáo.\n\nChỉ mở do thao tác, không cuộn trước khi mở xong, nội dung sẵn sàng bên dưới, không fade lần hai. Hỗ trợ bàn phím, focus, reduced motion. Kiểm tra từng mẫu trên mobile và desktop, chụp thumbnail sau font và ảnh tải xong.\n''',encoding='utf8')
(out/'plan.md').write_text('''# Kế hoạch và hướng thiết kế\n\nKế thừa cơ chế signature có sẵn, bổ sung profile độc lập và CSS giới hạn theo quartet. Không đổi cấu hình mẫu nguồn. Đối chiếu hash toàn bộ config và profile cũ, danh mục chỉ đổi bốn mục.\n\nCL122: chữ lớn đỏ trên giấy trắng ngà, hai nếp thư tách dọc; không dùng ảnh có chữ sẵn. CL129: chân dung trong khung vòm đôi và sao vàng gốc, rút vòm lên. CL135: tên lệch trái và cửa sổ nắm tay, lật giấy theo gáy trái. CL153: ảnh biển, nét khung đỏ và tên dưới ảnh, hai cánh thư tách ngang. Mỗi bìa một điểm nhấn.\n\nDùng Chrome CDP kiểm tra thật và ghi bằng chứng tương tác, trạng thái nội dung, thời điểm cuộn; build, lint, kiểm tra danh mục rồi cập nhật graph.\n''',encoding='utf8')
(out/'tasks.md').write_text('''# Tasks\n- [x] Đối chiếu nguồn và các bìa gần đây.\n- [x] Thiết kế và triển khai đủ bốn profile.\n- [ ] Kiểm tra render, thao tác và chuyển động.\n- [ ] Chụp thumbnail và kiểm tra kho mẫu.\n- [ ] Build, kiểm tra phạm vi, cập nhật Graphify, bàn giao.\n''',encoding='utf8')
