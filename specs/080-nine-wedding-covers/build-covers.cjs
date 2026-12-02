const fs=require('fs'),path=require('path');
const out='THIEP_CUOI_ONL/frontend/public/images/covers/v5',profiles={};
const entries=require('./inventory.json');
const layer=(key,text,box,size,color='#252320',font='serif')=>({key,text,box,size,color,font});
const svg=(body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 1200 1600">${body}</svg>`;
const rect=(x,y,w,h,fill,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const line=(x,y,x2,y2,color)=>`<path d="M${x} ${y}L${x2} ${y2}" fill="none" stroke="${color}" stroke-width="2"/>`;
const configs={
 CL07:{photo:0,bg:'#FAF8F3',ink:'#811C27',backdrop:'#D9D4CF',names:['Minh Anh','Hoàng Nam'],nameNodes:['fLoHeWrlPm'],date:'27/05/2025',dateNode:'8DVvrx8i3i',calendar:'FTU0wNomev',photoBox:[90,440,1020,610],nameBoxes:[[90,80,1000,135],[90,230,1000,135]],dateBox:[90,1070,1020,75],size:116,art:'red-cut',motion:{kind:'panels',split:'diagonal',count:2,distance:130,angle:9},label:'Tách hai mảnh giấy chéo',type:'CURTAIN'},
 CL109:{photo:6,bg:'#F1F0EC',ink:'#20211F',backdrop:'#D5D4D0',names:['Ngọc Anh','Minh Quân'],nameNodes:['PLfw5wQBXF','R-8bkk35w5'],date:'18/09/2025',dateNode:'qrgDIjhhiT',photoBox:[300,470,800,650],nameBoxes:[[80,70,1000,150],[250,250,870,150]],dateBox:[80,470,140,650],size:130,art:'bw-letter',motion:{kind:'sheet',origin:'left center',transform:'perspective(1200px) rotateY(-105deg) translateX(-16%)'},label:'Lật trang thư đen trắng',type:'BOOK'},
 CL06:{photo:6,bg:'#171719',ink:'#F8F0E7',backdrop:'#343035',names:['Khánh Linh','Nhật Nam'],nameNodes:['5Bc1vlS3Ft'],date:'20/05/2050',dateNode:'dXTOz9ghEA',photoBox:[180,360,840,650],nameBoxes:[[80,70,1040,110],[80,200,1040,110]],dateBox:[100,1060,1000,85],size:106,art:'album',motion:{kind:'sheet',origin:'center bottom',transform:'translateY(-125%) rotate(-12deg)'},label:'Nhấc bìa album retro',type:'PHOTO_FRAME',button:'#E8A6BB',buttonInk:'#271C24'},
 CL66:{photo:3,bg:'#FCF8F1',ink:'#8D2028',backdrop:'#D8C6BF',names:['Thu Phương','Minh Hải'],nameNodes:['xYg1etsWs-','_yxf9vjmjp'],date:'28/11/2026',dateNode:'vSSW1ZCuhb',photoBox:[70,150,610,900],nameBoxes:[[725,240,390,250],[725,650,390,250]],dateBox:[90,1070,1020,75],size:99,art:'red-letter',motion:{kind:'panels',split:'x',splitAt:59,count:2,distance:130,angle:0},label:'Mở nếp thư lệch',type:'ENVELOPE'},
 CL72:{photo:4,bg:'#F8F6EF',ink:'#302E29',backdrop:'#D9D7CD',names:['Hiểu Quyên','Tuấn Tú'],nameNodes:['NR2k2JFynI','ES20VZOLFE'],date:'29/11/2026',dateNode:'CEZk82s4be',photoBox:[260,360,680,680],nameBoxes:[[70,60,1060,115],[70,210,1060,115]],dateBox:[90,1060,1020,85],size:116,art:'gallery',motion:{kind:'panels',split:'y',count:2,distance:130,angle:0},label:'Vén hai màn giấy dọc',type:'CURTAIN'},
 CL95:{photo:2,bg:'#FCFAF5',ink:'#242422',backdrop:'#D7D3CC',names:['BẢO NGỌC','GIA HUY'],nameNodes:['38XWhSK5mS','1q4L_3JCuk'],date:'30/11/2026',dateNode:'u_7IZ5ijlT',photoBox:[90,780,1020,345],nameBoxes:[[90,120,1020,150],[90,360,1020,150]],dateBox:[90,570,1020,145],size:136,art:'date-print',motion:{kind:'wipe',clip:'circle(0% at 50% 50%)',startClip:'circle(100% at 50% 50%)'},label:'Khép màn giấy vào tâm',type:'CURTAIN'},
 CL64:{photo:14,bg:'#F2EBDD',ink:'#244034',backdrop:'#273F35',names:['Minh Trang','Mạnh Dũng'],nameNodes:[],date:'28/11/2026',dateNode:'y1ZzaxUY5f',photoBox:[0,0,1200,820],nameBoxes:[[85,855,1030,90],[85,960,1030,90]],dateBox:[85,1070,1030,75],size:100,art:'forest-letter',motion:{kind:'panels',split:'x',count:2,distance:140,angle:0},label:'Mở hai cánh rừng',type:'SLIDING_DOOR'},
 CL94:{photo:1,bg:'#222320',ink:'#F6F1E7',backdrop:'#C8C7C1',names:['Diễm My','Minh Quân'],nameNodes:['QgzcsajjTh','ARPzm9_cyp'],date:'30/11/2026',dateNode:'UicVPvea0O',photoBox:[610,180,500,875],nameBoxes:[[80,280,470,210],[80,690,470,210]],dateBox:[80,1060,1030,85],size:110,art:'arch-window',motion:{kind:'sheet',origin:'right center',transform:'perspective(1200px) rotateY(105deg) translateX(18%)'},label:'Mở cánh cửa sổ cổ điển',type:'BOOK',button:'#E8E3D8',buttonInk:'#222320'},
 CL45:{photo:2,bg:'#F4F3EF',ink:'#252527',backdrop:'#D4D3D0',names:['Vuong Bao Anh','Nguyen Vu Ky'],nameNodes:['oXjbji93lX','iz4nrG4uJk'],date:'28/03/2027',dateNode:'RRP5rX_8eD',english:true,photoBox:[110,85,980,730],nameBoxes:[[80,860,1040,85],[80,970,1040,85]],dateBox:[80,1070,1040,75],size:82,art:'fine-print',motion:{kind:'sheet',origin:'center top',transform:'translateY(-125%)'},label:'Rút tờ ảnh trắng đen',type:'PHOTO_FRAME'}
};
for(const e of entries){
 const c=configs[e.code],dir=path.join(out,e.code);fs.mkdirSync(dir,{recursive:true});const photos=require('./'+e.code+'-photos.json'),photo=photos[c.photo],ext=path.extname(photo.path),file='photo'+ext;
 fs.copyFileSync('THIEP_CUOI_ONL/frontend/public'+photo.path,path.join(dir,file));
 let art=rect(0,0,1200,1600,c.bg),overlay='';
 if(c.art==='red-cut'){art+='<path d="M1090 0H1200V1140L1090 1070Z" fill="#811C27"/>'+line(90,392,1030,392,'#811C27');overlay='<path d="M1010 420L1130 455L1130 550Z" fill="#811C27"/>';}
 if(c.art==='bw-letter')art+=line(80,430,1120,430,'#8C8D87')+line(240,470,240,1120,'#8C8D87')+rect(280,450,840,690,'none','#8C8D87');
 if(c.art==='album'){art+=rect(145,325,910,725,'#F5EBDD')+'<circle cx="1070" cy="280" r="86" fill="none" stroke="#E8A6BB" stroke-width="3"/><circle cx="1070" cy="280" r="60" fill="none" stroke="#E8A6BB" stroke-width="2"/><circle cx="1070" cy="280" r="13" fill="#E8A6BB"/>';}
 if(c.art==='red-letter')art+=rect(705,110,445,950,'#8D2028')+rect(50,130,650,940,'none','#8D2028');
 if(c.art==='gallery')art+=rect(220,320,760,760,'#E7E3D9')+line(100,400,100,1040,'#B8B3A7')+line(1100,400,1100,1040,'#B8B3A7');
 if(c.art==='date-print')art+=line(90,65,1110,65,'#242422')+line(90,740,1110,740,'#242422')+rect(75,765,1050,375,'#242422');
 if(c.art==='forest-letter'){art+=rect(0,0,1200,840,'#244034');overlay='<path d="M1040 820H1200V660Z" fill="#E3D5BC"/>';}
 if(c.art==='arch-window')art+=rect(45,50,1110,1500,'none','#AAA99F')+line(565,180,565,1055,'#AAA99F');
 if(c.art==='fine-print')art+=rect(85,60,1030,780,'none','#252527')+line(80,1145,1120,1145,'#8C8A83');
 fs.writeFileSync(path.join(dir,'paper.svg'),svg(art));fs.writeFileSync(path.join(dir,'overlay.svg'),svg(overlay));fs.writeFileSync(path.join(dir,'blank.svg'),svg(''));
 if(e.code==='CL95')c.dateBox=[90,555,1020,180];
 const names=c.nameBoxes.map((box,i)=>layer(i?'groom':'bride',c.names[i],box,c.size,c.art==='red-letter'?'#FFF6E9':c.ink));
 const p={code:e.code,title:'Thiệp mời cưới',size:[1200,1600],photo_file:file,photo_box_px:c.photoBox,paper_background:'paper.svg',frame_layer:'blank.svg',decoration:'overlay.svg',button_layer:'blank.svg',text_layers:[...names,layer('date',c.date,c.dateBox,c.code==='CL95'?130:58,c.ink),layer('invitation','Trân trọng kính mời',[90,1165,1020,60],43,c.ink),layer('guest','Quý khách',[90,1235,1020,155],62,c.ink),layer('button','Mở thiệp',[340,1420,520,160],58,c.buttonInk||'#FFF9EF')],photoNodes:[photo.id],effect:'fold',nameNodes:c.nameNodes,dateNode:c.dateNode,backdrop:c.backdrop,accent:c.ink,gestureHint:'',brideFirst:true,photoPosition:c.art==='fine-print'?'center top':c.art==='red-letter'?'center top':'center 35%',buttonBackground:c.button||c.ink,buttonBorder:'0 solid transparent',buttonShadow:'none',editorialCover:true,separateAmpersand:true,datePrefix:'',coverDesign:'signature',catalogOpeningLabel:c.label,catalogOpeningType:c.type,signatureOpening:'print-composition',coverComposition:'folio-'+e.n,printOpening:c.motion};
 if(c.calendar)p.sourceCalendarNode=c.calendar;if(c.english)p.sourceEnglishDate=true;
 profiles[e.slug]=p;
}
fs.writeFileSync('THIEP_CUOI_ONL/frontend/src/features/invitation/folioEntryProfiles.json',JSON.stringify(profiles,null,2)+'\n');
fs.writeFileSync('specs/080-nine-wedding-covers/designs.json',JSON.stringify(configs,null,2));
console.log('Created',Object.keys(profiles).length,'cover profiles');
