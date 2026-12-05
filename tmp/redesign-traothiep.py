import json,pathlib
base=pathlib.Path('THIEP_CUOI_ONL/frontend');p=base/'src/features/invitation/editorialEntryProfiles.json';d=json.loads(p.read_text(encoding='utf8'))
for slug,v in d.items():
 n=int(slug.split('-')[-1]);ink={39:'#77242D',2:'#F5F0DA',1:'#F7FAFC',16:'#534739',23:'#71394B'}[n];v.update(separateAmpersand=True,datePrefix='',gestureHint='',buttonShadow='none',buttonBorder='0 solid transparent')
 def l(key,text,box,size,font='serif',color=ink):return dict(key=key,text=text,box=box,size=size,font=font,color=color)
 if n==39:
  v.update(coverDesign='envelope',backdrop='#E9E0D8',accent='#77242D',photo_box_px=[130,390,940,620],photoPosition='center 16%',buttonBackground='#FFF6E8')
  layers=[l('title','Thiệp mời cưới',[100,60,1000,90],58,'italic'),l('bride','Tên cô dâu',[100,170,1000,100],94),l('ampersand','&',[520,270,160,65],62,'italic'),l('groom','Tên chú rể',[100,330,1000,100],94),l('date','Ngày cưới',[170,1050,860,65],56,'sans','#FFF4DD'),l('invitation','Trân trọng kính mời',[110,1210,980,65],52,'serif','#FFF4DD'),l('guest','Quý khách',[110,1280,980,85],62,'serif','#FFF4DD'),l('button','Mở thiệp',[340,1430,520,125],58,'sans','#77242D')]
  v['photo_box_px']=[130,460,940,530]
  paper='<rect width="1200" height="1600" fill="#F8F2E8"/><path d="M100 1020H1100" stroke="#BD8B80"/>'
 elif n==2:
  v.update(coverDesign='garden-doors',backdrop='#122E27',accent='#F5F0DA',photo_box_px=[0,0,1200,1600],hidePhoto=True,buttonBackground='#F1EBD9')
  layers=[l('title','Thiệp mời cưới',[150,240,900,100],62,'serif'),l('bride','Tên cô dâu',[100,470,1000,150],116,'italic'),l('ampersand','&',[500,640,200,100],83,'italic','#BFCDAA'),l('groom','Tên chú rể',[100,750,1000,150],116,'italic'),l('date','Ngày cưới',[150,970,900,70],60,'sans'),l('invitation','Trân trọng kính mời',[100,1140,1000,65],52,'serif','#D5DFCC'),l('guest','Quý khách',[100,1220,1000,100],64),l('button','Mở thiệp',[330,1400,540,130],58,'sans','#173D32')]
  paper='<defs><linearGradient id="g"><stop stop-color="#143C31"/><stop offset=".48" stop-color="#214F40"/><stop offset=".5" stop-color="#183E32"/><stop offset="1" stop-color="#12382E"/></linearGradient></defs><rect width="1200" height="1600" fill="url(#g)"/><path d="M600 55V1545" stroke="#9BAE88" opacity=".45"/><path d="M65 170V65H170M1030 65H1135V170M65 1430V1535H170M1030 1535H1135V1430" fill="none" stroke="#ACBA96" stroke-width="2"/><path d="M480 375H720M480 1080H720" stroke="#9BAE88"/>'
 elif n==1:
  v.update(coverDesign='sea-frame',backdrop='#D8E6EB',accent='#194459',photo_box_px=[0,0,1200,1130],photoPosition='center 73%',buttonBackground='#F6FAFB')
  layers=[l('title','We got married',[90,70,1020,110],80,'italic'),l('bride','Tên cô dâu',[100,805,1000,110],100),l('ampersand','&',[530,925,140,65],60,'italic'),l('groom','Tên chú rể',[100,995,1000,110],100),l('date','Ngày cưới',[110,1170,980,70],60,'sans'),l('invitation','Trân trọng kính mời',[100,1270,1000,60],52),l('guest','Quý khách',[100,1340,1000,75],62),l('button','Mở thiệp',[340,1450,520,115],58,'sans','#194459')]
  paper='<rect width="1200" height="1600" fill="#194459"/>'
 elif n==16:
  v.update(coverDesign='arch-vellum',backdrop='#D8D0C2',accent='#64513F',photo_box_px=[230,150,740,740],photoPosition='center 20%',buttonBackground='#65513F')
  layers=[l('title','Wedding',[180,35,840,95],70,'italic'),l('bride','Tên cô dâu',[100,950,1000,110],91,'italic'),l('ampersand','&',[530,1060,140,60],58,'italic'),l('groom','Tên chú rể',[100,1120,1000,110],91,'italic'),l('date','Ngày cưới',[100,1250,1000,60],56,'sans'),l('invitation','Trân trọng kính mời',[100,1330,1000,55],49),l('guest','Quý khách',[100,1390,1000,65],56),l('button','Mở thiệp',[350,1480,500,100],56,'sans','#FFFAF0')]
  paper='<rect width="1200" height="1600" fill="#F2EDE3"/><path d="M65 150V65H160M1040 65H1135V150M65 1450V1535H160M1040 1535H1135V1450" fill="none" stroke="#B09B80" stroke-width="2"/>'
 else:
  v.update(coverDesign='blush-fold',backdrop='#ECE1E0',accent='#71394B',photo_box_px=[270,155,660,720],photoPosition='center 25%',buttonBackground='#71394B')
  layers=[l('title','Our love',[100,50,1000,80],60,'italic'),l('bride','Tên cô dâu',[90,980,480,170],74),l('ampersand','&',[560,1010,80,95],70,'italic'),l('groom','Tên chú rể',[630,980,480,170],74),l('date','Ngày cưới',[150,1200,900,65],59,'sans'),l('invitation','Trân trọng kính mời',[100,1300,1000,60],52),l('guest','Quý khách',[100,1370,1000,70],60),l('button','Mở thiệp',[340,1470,520,100],56,'sans','#FFF9F6')]
  paper='<rect width="1200" height="1600" fill="#FBF6F2"/><path d="M0 0L170 1600M1200 0L1030 1600" stroke="#DCC7C7" stroke-width="2"/><path d="M0 920H1200V1160H0Z" fill="#ECD9DA"/>'
 v['text_layers']=layers
 (base/f'public/images/covers/v5/{v["code"]}/paper.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600">'+paper+'</svg>',encoding='utf8')
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
