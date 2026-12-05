import json,base64,shutil,xml.etree.ElementTree as ET
from pathlib import Path
b=Path('THIEP_CUOI_ONL/frontend');folder=b/'public/images/covers/v5/CL74';p=b/'src/features/invitation/cleanedTemplateAssets.json';a=json.loads(p.read_text(encoding='utf8'));src=b/'public/legacy/cinelove/restored/886291fa-0b1d-4006-b5d0-316839e9c488';gen=Path('C:/Users/ChienCong/.codex/generated_images/01a2349d-db4e-7aa3-a2db-02e843ec814c')
for stem,name,generated in [('8b9a5e90-6480-4663-bf47-9189435f576e','veil-clean.png','exec-e8df64ec-bc34-4721-947d-e21322b5093f.png'),('db399b56-31ba-4ab7-af5a-6eadaa45acee','seated-clean.png','exec-fbd32eb6-3baf-46df-8816-6b5a7869017e.png')]:
 newurl='/images/covers/v5/CL74/'+name;shutil.copyfile(gen/generated,folder/name);key='templates/assets/886291fa-0b1d-4006-b5d0-316839e9c488/'+stem;entry={'url':newurl,'crops':{}};rest='/legacy/cinelove/restored/886291fa-0b1d-4006-b5d0-316839e9c488/'+stem
 a[rest+'.jpg']={'url':newurl,'crops':{}}
 for old in src.glob(stem+'-crop-*.svg'):
  root=ET.parse(old).getroot();img=root.find('{http://www.w3.org/2000/svg}image');img.set('href','data:image/png;base64,'+base64.b64encode((gen/generated).read_bytes()).decode('ascii'));newName=name[:-4]+'-'+old.name.split('-crop-')[1];ET.register_namespace('','http://www.w3.org/2000/svg');ET.ElementTree(root).write(folder/newName,encoding='utf8');crop=old.name.split('-crop-')[1][:-4].replace('_',',');cropurl='/images/covers/v5/CL74/'+newName;entry['crops'][crop]=cropurl;a[rest+'-crop-'+old.name.split('-crop-')[1]]={'url':cropurl,'crops':{}}
 a[key]=entry
p.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print('Three affected source photographs now resolve to clean assets.')
