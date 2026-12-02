from pathlib import Path
import json
root=Path('THIEP_CUOI_ONL/frontend');p=root/'src/features/invitation/quartetEntryProfiles.json';a=json.loads(p.read_text(encoding='utf8'))
def l(k,t,b,s,c,font='serif'):return dict(key=k,text=t,box=b,size=s,color=c,font=font)
for n in [122,129,135,153]:
 q=a['thiep-cuoi-'+str(n)];q.pop('ornament',None);q.pop('secondaryPhoto',None);bg='#FFF9EF';geom='';overlay='';color=q['accent'];q['buttonBorder']='0 solid transparent'
 if n==122:
  bg='#EEE6DB';q.update(photo_box_px=[140,80,920,960],photoPosition='center top',backdrop='#D9D0C5',buttonBackground='#FFF5E8',catalogOpeningLabel='Mở nếp phong thư',printOpening={'kind':'panels','split':'diagonal','count':2,'distance':130,'angle':8})
  geom='<path d="M90 45H1110V1150H90Z" fill="#FFF9F0"/><path d="M0 650L600 305 1200 650V1600H0Z" fill="#9B1C29"/>'
  overlay='<defs><linearGradient id="left" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#B62C39"/><stop offset="1" stop-color="#821B27"/></linearGradient><linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#AC2935"/><stop offset="1" stop-color="#811E2B"/></linearGradient></defs><path d="M0 650L650 1050 0 1600Z" fill="url(#left)"/><path d="M1200 650L550 1050 1200 1600Z" fill="url(#left)"/><path d="M0 1600V1020L600 790 1200 1020V1600Z" fill="url(#front)"/><path d="M0 1020L600 790 1200 1020" fill="none" stroke="#D38478" stroke-width="2"/><path d="M50 1550L385 1270 M1150 1550L815 1270" stroke="#C16461" stroke-width="2"/>'
  q['text_layers']=[l('bride','Hà Nhi',[160,975,880,125],122,'#FFF4E4'),l('ampersand','&',[540,1110,120,80],72,'#E6BA95','italic'),l('groom','Mạnh Đạt',[120,1200,960,125],122,'#FFF4E4'),l('date','28/12/2026',[180,1350,840,80],62,'#FFF4E4'),l('button','Mở thiệp',[350,1460,500,100],62,'#81202B','sans')]
 elif n==129:
  bg='#F6F0DD';q.update(photo_box_px=[95,620,700,650],photoPosition='center top',backdrop='#DDD5BF',buttonBackground='#685634',catalogOpeningLabel='Tách cuống vé cưới',printOpening={'kind':'panels','split':'x','count':2,'distance':135,'angle':5,'splitAt':75})
  geom='<path d="M900 0H1200V1600H900Z" fill="#E6DBB9"/><path d="M900 60V1540" stroke="#AB9768" stroke-width="3" stroke-dasharray="12 15"/><path d="M95 555H795" stroke="#AB9768" stroke-width="3"/>'
  q['text_layers']=[l('groom','Hồng Đăng',[90,75,720,150],122,color),l('ampersand','&',[90,260,120,80],80,color,'italic'),l('bride','Thu Nhi',[90,365,720,145],143,color),l('title','Thiệp\nmời\ncưới',[940,180,210,650],85,color),l('date','20/05/2050',[90,1360,720,95],65,color),l('button','Mở thiệp',[950,1200,200,270],62,'#FFFAEE','sans')]
 elif n==135:
  bg='#FCF6EC';q.update(photo_box_px=[65,600,535,680],photoPosition='center 67%',backdrop='#E7D9CC',buttonBackground='#922A2C',catalogOpeningLabel='Lật bìa tạp chí cưới',printOpening={'kind':'sheet','origin':'0% 50%','transform':'perspective(1600px) rotateY(-112deg) translateX(-14%)'})
  geom='<path d="M630 570H1200V1280H630Z" fill="#922A2C"/><path d="M65 1280H1200" stroke="#922A2C" stroke-width="3"/>'
  q['text_layers']=[l('groom','Tuấn Trần',[65,65,1070,300],196,color),l('ampersand','&',[900,380,230,130],123,color,'italic'),l('title','Thiệp mời cưới',[65,415,760,85],63,color),l('bride','Nhật Hạ',[685,725,450,390],180,'#FFF6E8'),l('date','20/05/2050',[150,1325,900,90],66,color),l('button','Mở thiệp',[320,1460,560,100],63,'#FFF6E8','sans')]
 else:
  bg='#EDE5DC';q.update(photo_box_px=[455,90,665,990],photoPosition='center top',backdrop='#D9CEC4',buttonBackground='#AA2634',catalogOpeningLabel='Hạ bộ ảnh cưới',printOpening={'kind':'sheet','origin':'50% 100%','transform':'translateY(135%) rotate(7deg)'},secondaryPhoto={'url':'/legacy/cinelove/inpainted/f58857baa8318aea7d553d66.webp','box':[85,800,550,680],'position':'center 25%'})
  overlay='<path d="M60 80H565V725H60Z" fill="#FFF9EE"/><path d="M710 1120H1150V1580H710Z" fill="#FFF9EE"/>'
  q['text_layers']=[l('groom','Trang Tuấn',[110,155,405,270],130,color),l('ampersand','&',[260,430,110,80],75,'#9C7154','italic'),l('bride','Hải Ly',[110,540,405,120],112,color),l('title','Thiệp mời\ncưới',[740,1150,380,130],57,color,'italic'),l('date','29/12/2025',[725,1330,410,85],65,color),l('button','Mở thiệp',[740,1460,380,100],62,'#FFF9EE','sans')]
 d=root/'public/images/covers/v5'/q['code'];(d/'paper.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600"><path fill="{bg}" d="M0 0H1200V1600H0Z"/>{geom}</svg>');(d/'overlay.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600">{overlay}</svg>')
p.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
p=root/'src/features/invitation/weddingCoverV5.ts';s=p.read_text(encoding='utf8');start=s.index("    @font-face{font-family:'Cover Calligraphy'");end=s.index('    @container(max-width:280px)',start)
s=s[:start]+'''    [data-v5-cover][data-v5-composition^='quartet-'] .v5-open{border-radius:2px;min-height:44px;box-shadow:none}
    [data-v5-composition^='quartet-'] :is([data-copy-key='bride'],[data-copy-key='groom']){font-family:'Cover Serif',Georgia,serif!important;text-transform:none}
    [data-v5-cover][data-v5-composition='quartet-122'] .v5-paper{background:#9B1C29}
    [data-v5-composition='quartet-122'] .v5-photo-wrap{border:10px solid #FFF9EF}
    [data-v5-composition='quartet-129'] .v5-paper{mask:radial-gradient(circle at 75% 0,transparent 0 2.7cqw,#000 2.9cqw) top/100% 51% no-repeat,radial-gradient(circle at 75% 100%,transparent 0 2.7cqw,#000 2.9cqw) bottom/100% 51% no-repeat}
    [data-v5-composition='quartet-129'] .v5-photo-wrap{border-radius:0}
    [data-v5-composition='quartet-129'] :is([data-copy-key='groom'],[data-copy-key='bride'],[data-copy-key='ampersand']){justify-content:flex-start;text-align:left}
    [data-v5-cover][data-v5-composition='quartet-129'] .v5-open{flex-direction:column;gap:5px;padding:8px 2px;white-space:normal}
    [data-v5-composition='quartet-129'] .v5-open span{white-space:normal;overflow-wrap:normal}
    [data-v5-composition='quartet-135'] [data-copy-key='groom']{justify-content:flex-start;text-align:left;letter-spacing:-.035em}
    [data-v5-composition='quartet-135'] [data-copy-key='bride']{line-height:1.05;text-wrap:balance}
    [data-v5-composition='quartet-153'] .v5-photo-wrap{border:14px solid #FFF9EE;border-bottom-width:55px;transform:rotate(6deg);box-shadow:0 14px 30px rgba(62,44,32,.18)}
    [data-v5-composition='quartet-153'] .v5-secondary-photo{border:14px solid #FFF9EE;border-bottom-width:50px;transform:rotate(-7deg);box-shadow:0 12px 26px rgba(62,44,32,.15)}
    [data-v5-composition='quartet-153'] [data-copy-key='groom']{line-height:1.15}
    [data-v5-cover][data-v5-composition='quartet-153'] .v5-open{padding:0 .3em;gap:3px}
''' +s[end:]
block='''    if (deliberateQuartet && ['bride', 'groom'].includes(layer.key) && layer.font === 'italic') {
      element.style.setProperty('font-family', '"Cover Calligraphy", cursive', 'important');
      element.style.fontStyle = 'normal';
      element.style.lineHeight = '1.3';
    }
''';s=s.replace(block,'')
s=s.replace('const before = i * 100 / config.count;\n                  const after = 100 - (i + 1) * 100 / config.count;', '''const before = 'splitAt' in config && config.count === 2 ? (i === 0 ? 0 : config.splitAt) : i * 100 / config.count;
                  const after = 'splitAt' in config && config.count === 2 ? (i === 0 ? 100 - config.splitAt : 0) : 100 - (i + 1) * 100 / config.count;''')
p.write_text(s,encoding='utf8')
for p in [root/'src/services/fullTemplateCatalog.json',Path('THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json')]:
 c=json.loads(p.read_text(encoding='utf8'))
 for i in c:
  q=a.get(i['originalSlug'])
  if q:i.update(openingEffectLabel=q['catalogOpeningLabel'],openingEffectType={'CL122':'ENVELOPE','CL129':'SLIDING_DOOR','CL135':'BOOK','CL153':'PHOTO_FRAME'}[q['code']])
 p.write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
