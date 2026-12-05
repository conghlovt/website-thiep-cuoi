import json,pathlib
base=pathlib.Path('THIEP_CUOI_ONL/frontend'); public=base/'public';root=public/'legacy/cinelove'
# Each composition follows the actual invitation, using its own local photograph.
rows=[(39,'CL39','Save the Date','#FCF9F5','#862C36','fold','gtx1PNzpRD',['PkcSU4zHst','6yzbZEBvXW'],'',True,[120,220,960,650]),(2,'CL02','We got married','#EFF1E8','#344A39','album','VOkwY8CwrX',['8_Hm1R3U-7','EqAsle3Atj'],'6tJI5g6w7X',True,[560,120,570,930]),(1,'CL01','We got married','#F3F7F8','#315A70','fold','CS1OvejgF9',['Dq5MAPUzkG','HEcRyi0Nbg'],'C1KVhYepXI',False,[0,210,1200,650]),(16,'CL16','Wedding','#E4DED3','#544B40','vellum','EPZyWcklmV',['kXWUGIfoln','R0vMEaQkTz'],'5JZHLqpWRG',True,[480,90,620,880]),(23,'CL23','Our love','#FFFCFA','#97334F','album','QIXfEFshPU',['nR__me_Dys','hWGCQ0LitJ'],'1pDEkZ1j0u',False,[180,185,840,675])]
profiles={}
for n,code,title,bg,ink,effect,photo,names,date,brideFirst,box in rows:
 d=json.loads((root/f'config/thiep-cuoi-{n}.json').read_text(encoding='utf8'));name=d['nodes'][photo]['props']['imgKey'].split('?')[0].split('/')[-1];source=next(root.rglob(name));url='/'+source.relative_to(public).as_posix()
 out=public/f'images/covers/v5/{code}';out.mkdir(parents=True,exist_ok=True)
 (out/'blank.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600"/>')
 geom=f'<rect width="1200" height="1600" fill="{bg}"/>'
 if n==39:geom+=f'<path d="M55 80H1145V1520H55Z" fill="none" stroke="{ink}" stroke-width="2"/><path d="M600 80V170M600 900V950" stroke="{ink}" opacity=".35"/>'
 if n==2:geom+='<path d="M520 0H1200V1090H520Z" fill="#D6DECF"/><path d="M60 100V1020" stroke="#788572" stroke-width="2"/>'
 if n==1:geom+='<path d="M0 855Q300 805 600 855T1200 855V910H0Z" fill="#DCE9EC"/>'
 if n==16:geom+='<path d="M60 70H390V900H60Z" fill="#D2C9BB"/><path d="M130 1010H1070" stroke="#A99D8C" stroke-width="2"/>'
 if n==23:geom+='<path d="M160 165H1040V880H160Z" fill="#F0E4E4"/><path d="M500 925H700" stroke="#97334F" stroke-width="2"/>'
 (out/'paper.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600">{geom}</svg>')
 def layer(key,text,b,size,font='serif'):return dict(key=key,text=text,box=b,size=size,font=font,color=ink)
 layers=[layer('title',title,[100,80,1000,110],78,'italic')]
 if n in [2,16]:layers=[layer('title',title if n==16 else 'With\nyou',[80,260,380,260],100,'italic')]
 layers += [layer('bride','Tên cô dâu',[90,960,1020,100],78,'italic'),layer('groom','& Tên chú rể',[90,1070,1020,100],78,'italic'),layer('date','Ngày cưới',[100,1200,1000,64],49),layer('invitation','Trân trọng kính mời',[100,1300,1000,60],48,'italic'),layer('guest','Quý khách',[90,1368,1020,66],52),layer('button','Mở thiệp  ›',[330,1470,540,95],52)]
 profiles[f'thiep-cuoi-{n}']=dict(code=code,title=title,size=[1200,1600],photo_file='blank.svg',photo_box_px=box,paper_background='paper.svg',frame_layer='blank.svg',decoration='blank.svg',button_layer='blank.svg',text_layers=layers,photoNodes=[photo],photo_clean_url=url,effect=effect,nameNodes=names,dateNode=date,backdrop=bg,accent=ink,gestureHint='Chạm để mở thiệp',brideFirst=brideFirst,photoPosition='center 35%',buttonBackground=ink,buttonBorder='0 solid transparent',buttonShadow='none',editorialCover=True)
 profiles[f'thiep-cuoi-{n}']['text_layers'][-1]['color']=bg
 if n==39:profiles[f'thiep-cuoi-{n}']['dateNodes']=['pnJuuV6lsM','4JjGAZWdPb','n5UeryTiVP']
(base/'src/features/invitation/editorialEntryProfiles.json').write_text(json.dumps(profiles,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
