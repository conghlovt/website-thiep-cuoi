import json,shutil,base64,xml.etree.ElementTree as ET
from pathlib import Path
b=Path('THIEP_CUOI_ONL/frontend');folder=b/'public/images/covers/v5/CL74';source=Path('C:/Users/ChienCong/.codex/generated_images/01a2349d-db4e-7aa3-a2db-02e843ec814c/exec-be2e7963-e940-47d5-b13f-86de905f76c0.png');shutil.copyfile(source,folder/'photo-clean.png')
r=Path('specs/069-cl74-watermark');r.mkdir(exist_ok=True)
p=b/'src/features/invitation/heirloomEntryProfiles.json';d=json.loads(p.read_text(encoding='utf8'));(r/'profile-before.json').write_text(json.dumps(d['thiep-cuoi-74'],ensure_ascii=False,indent=2),encoding='utf8');d['thiep-cuoi-74']['photo_clean_url']='/images/covers/v5/CL74/photo-clean.png';p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
p=b/'src/features/invitation/cleanedTemplateAssets.json';assets=json.loads(p.read_text(encoding='utf8'));stem='templates/assets/886291fa-0b1d-4006-b5d0-316839e9c488/3de1501a-feb3-40a4-bacd-9d802efb707a';rest='/legacy/cinelove/restored/886291fa-0b1d-4006-b5d0-316839e9c488/3de1501a-feb3-40a4-bacd-9d802efb707a';replacement={'url':'/images/covers/v5/CL74/photo-clean.png','crops':{}}
encoded=base64.b64encode(source.read_bytes()).decode('ascii');changes=[]
for crop in ['3,228,1018,1590','57,143,463,463']:
 old=b/'public'/((rest+'-crop-'+crop.replace(',','_')+'.svg').lstrip('/'));root=ET.parse(old).getroot();image=root.find('{http://www.w3.org/2000/svg}image');image.set('href','data:image/png;base64,'+encoded);newName='photo-clean-crop-'+crop.replace(',','_')+'.svg';ET.register_namespace('','http://www.w3.org/2000/svg');ET.ElementTree(root).write(folder/newName,encoding='utf-8');newurl='/images/covers/v5/CL74/'+newName;replacement['crops'][crop]=newurl;assets[rest+'-crop-'+crop.replace(',','_')+'.svg']={'url':newurl,'crops':{}};changes.append(newurl)
assets[stem]=replacement;assets[rest+'.jpg']={'url':replacement['url'],'crops':{}}
p.write_text(json.dumps(assets,ensure_ascii=False,indent=2)+'\n',encoding='utf8');(r/'image-replacements.json').write_text(json.dumps({'photo':replacement,'restoredAliases':changes},indent=2));print('CL74 clean image and two original crop geometries installed.')
