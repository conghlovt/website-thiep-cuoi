from pathlib import Path
import json,hashlib,shutil
root=Path('THIEP_CUOI_ONL/frontend');out=Path('specs/075-cl135-love-letter');p=root/'src/features/invitation/quartetEntryProfiles.json';a=json.loads(p.read_text(encoding='utf8'));(out/'profiles-before.json').write_text(json.dumps(a,ensure_ascii=False,indent=2),encoding='utf8')
protected=list((root/'public/legacy/cinelove/config').glob('*.json'))+[x for x in (root/'src/features/invitation').glob('*Profiles.json') if x.name!='quartetEntryProfiles.json']
(out/'baseline-hashes.json').write_text(json.dumps({str(x):hashlib.sha256(x.read_bytes()).hexdigest() for x in protected},indent=2))
for n in [122,129,153]:
 (out/('CL'+str(n)+'-assets-before.json')).write_text(json.dumps({str(x):hashlib.sha256(x.read_bytes()).hexdigest() for x in (root/'public/images/covers/v5'/('CL'+str(n))).iterdir()},indent=2))
for name,path in [('frontend',root/'src/services/fullTemplateCatalog.json'),('backend',Path('THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json'))]:shutil.copyfile(path,out/(name+'-catalog-before.json'))
q=a['thiep-cuoi-135'];q.update(photo_box_px=[130,570,940,670],photoPosition='center 75%',coverComposition='quartet-135-love-letter',backdrop='#E9DFD3',catalogOpeningLabel='Lật mở thư tình',printOpening={'kind':'sheet','origin':'50% 0%','transform':'perspective(1600px) rotateX(108deg) translateY(-12%)'})
def l(k,t,b,s,c,font='serif'):return dict(key=k,text=t,box=b,size=s,color=c,font=font)
q['text_layers']=[l('groom','Tuấn Trần',[150,110,900,150],115,'#872A31'),l('ampersand','&',[510,285,180,90],74,'#A7805C','italic'),l('bride','Nhật Hạ',[150,390,900,150],122,'#872A31'),l('date','20/05/2050',[180,1300,840,85],66,'#872A31'),l('button','Mở thiệp',[310,1450,580,110],65,'#FFF8EC','sans')]
p.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
d=root/'public/images/covers/v5/CL135';heart='M500 760C430 700 60 470 60 240C60 60 320 -30 500 170C680 -30 940 60 940 240C940 470 570 700 500 760Z'
(d/'heart-mask.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800"><path d="{heart}" fill="white"/></svg>')
(d/'paper.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600"><path d="M0 0H1200V1600H0Z" fill="#FFF8EC"/><path d="M90 90V310 M90 90H280 M1110 90V310 M1110 90H920 M90 1510V1290 M90 1510H220 M1110 1510V1290 M1110 1510H980" stroke="#CEB69A" stroke-width="2" fill="none"/></svg>')
(d/'overlay.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600"><svg x="110" y="550" width="980" height="710" viewBox="0 0 1000 800"><path d="{heart}" fill="none" stroke="#A34C4B" stroke-width="1.5"/></svg><path d="M420 1255H780" stroke="#CEB69A" stroke-width="2"/></svg>')
p=root/'src/features/invitation/weddingCoverV5.ts';s=p.read_text(encoding='utf8');needle='    @container(max-width:280px)';s=s.replace(needle,"""    [data-v5-composition='quartet-135-love-letter'] .v5-photo-wrap{background:transparent;mask:url('/images/covers/v5/CL135/heart-mask.svg') center/100% 100% no-repeat;-webkit-mask:url('/images/covers/v5/CL135/heart-mask.svg') center/100% 100% no-repeat}
    [data-v5-cover][data-v5-composition='quartet-135-love-letter'] .v5-open{border-radius:999px;background:#872A31;letter-spacing:.01em}
"""+needle);p.write_text(s,encoding='utf8')
for path in [root/'src/services/fullTemplateCatalog.json',Path('THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json')]:
 c=json.loads(path.read_text(encoding='utf8'))
 for item in c:
  if item['originalSlug']=='thiep-cuoi-135':item['openingEffectLabel']=q['catalogOpeningLabel']
 path.write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
for f in ['capture-thumbnails.cjs','verify.cjs','verify-catalog.cjs']:
 s=Path('specs/074-quartet-font-repair',f).read_text(encoding='utf8').replace('074-quartet-font-repair','075-cl135-love-letter')
 if f=='verify.cjs':s=s.replace('let entries=Object.entries(profiles);','let entries=Object.entries(profiles).filter(([,p])=>p.code===\'CL135\');').replace("if(entries.length!==4)throw Error('Expected four covers');","if(entries.length!==1)throw Error('Expected CL135');")
 if f=='verify-catalog.cjs':s=s.replace('of Object.entries(profiles)){','of Object.entries(profiles)){if(p.code!==\'CL135\')continue;')
 (out/f).write_text(s,encoding='utf8')
(out/'plan.md').write_text('''# Bìa CL135 thư tình\n\nChỉ CL135: giấy kem và đỏ rượu kế thừa thiệp gốc; hai tên cùng cấp và bố cục cân đối, ảnh nắm tay trong cửa trái tim hình học, ngày lễ rõ và nút mở phía dưới. Giữ font tiếng Việt đã sửa, không sửa dữ liệu bên trong. Mở bằng lật thư lên từ mép trên; reduced motion giữ 160ms. Kiểm tra render mobile/desktop, tương tác và focus, dữ liệu/ảnh các mẫu khác không đổi, thumbnail mới và kho mẫu, build và Graphify.\n''',encoding='utf8')
print('CL135 updated')
