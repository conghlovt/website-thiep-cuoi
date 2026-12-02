import json,pathlib,shutil,base64,xml.etree.ElementTree as ET
b=pathlib.Path('THIEP_CUOI_ONL/frontend');out=pathlib.Path('specs/071-watermark-cleanup');folder=b/'public/images/covers/cleaned/batch071';folder.mkdir(parents=True,exist_ok=True);p=b/'src/features/invitation/cleanedTemplateAssets.json'
if not (out/'cleanedTemplateAssets-before.json').exists():shutil.copyfile(p,out/'cleanedTemplateAssets-before.json')
profiles=['weddingCoverV5Profiles','portraitEntryProfiles','editorialEntryProfiles','atelierEntryProfiles','signatureEntryProfiles','heirloomEntryProfiles']
for name in profiles:
 target=out/(name+'-before.json')
 if not target.exists():shutil.copyfile(b/'src/features/invitation'/f'{name}.json',target)
print('Backed up current image mapping and six profile files')
