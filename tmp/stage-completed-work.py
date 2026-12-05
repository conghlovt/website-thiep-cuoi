import pathlib,subprocess,re,sys
root=pathlib.Path.cwd()
def git(*args,**kwargs):return subprocess.check_output(['git',*args],**kwargs)
def add(paths):
 paths=[str(p).replace('\\','/') for p in paths]
 for i in range(0,len(paths),80):subprocess.run(['git','add','--',*paths[i:i+80]],check=True)
def blob(path,content):
 digest=git('hash-object','-w','--stdin',input=content).decode().strip();subprocess.run(['git','update-index','--add','--cacheinfo','100644',digest,path],check=True)
group=sys.argv[1]
if group=='covers':
 paths=['THIEP_CUOI_ONL/frontend/src/features/invitation/illustratedEntryProfiles.json','THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json','THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json','THIEP_CUOI_ONL/backend/src/main/resources/db/migration/V9__sync_nineteen_illustrated_covers.sql','THIEP_CUOI_ONL/scripts/build-full-catalog.mjs','THIEP_CUOI_ONL/frontend/public/reports/illustrated-nineteen']
 codes=['CL05','CL10','CL12','CL120','CL125','CL126','CL13','CL158','CL163','CL21','CL26','CL27','CL47','CL50','CL58','CL62','CL67','CL82','CL89']
 paths += ['THIEP_CUOI_ONL/frontend/public/images/covers/v5/'+code for code in codes]
 b=pathlib.Path('specs/082-remaining-wedding-covers')
 paths += [p for p in b.iterdir() if p.is_file() and (p.suffix in ['.md','.cjs','.py'] or p.name in ['designs.json','report-data.json','final-verification.json','gallery-verification.json','interactions.json','mobile-audit.json','desktop-audit.json','narrow-audit.json','covers-overview.jpg','long-names-overview.jpg','opening-frames.jpg','gallery-CL126.jpg','gallery-CL47.jpg'])]
 paths += [b/p for p in ['mobile','desktop','narrow','opening']]
 add(paths)
 path='THIEP_CUOI_ONL/frontend/src/features/invitation/weddingCoverV5.ts';head=git('show','HEAD:'+path).decode('utf8');current=pathlib.Path(path).read_text(encoding='utf8');pattern=r'export function getWeddingCoverV5\(.*?\n\}'
 version=re.sub(pattern,re.search(pattern,head,re.S).group(),current,flags=re.S).replace("import { resolveCleanTemplateImageUrl } from './templateCleanImages.js';\n",'')
 blob(path,version.encode('utf8'))
elif group=='watermarks':
 paths=['THIEP_CUOI_ONL/frontend/src/features/invitation/'+p for p in ['CineLoveFeedPreview.tsx','cleanedTemplateAssets.json','legacyTemplatePreparation.ts','templateCleanImages.ts','templateLayoutCorrections.ts','weddingCoverV5.ts']]
 paths+=['THIEP_CUOI_ONL/tests/layout-qa/verify-clean-images.mjs','THIEP_CUOI_ONL/frontend/public/images/covers/cleaned/batch084','THIEP_CUOI_ONL/frontend/public/reports/watermark-audit','THIEP_CUOI_ONL/frontend/public/reports/watermark-repair']
 for name in ['083-full-watermark-audit','084-watermark-repair']:
  b=pathlib.Path('specs')/name
  paths += [p for p in b.iterdir() if p.is_file() and p.suffix in ['.md','.cjs','.py','.mjs','.ps1','.json','.jsonl']]
  if name.startswith('083'):paths += [b/'videos/review.json',b/'videos/overview.jpg']
 add(paths)
elif group=='lovea':
 add(['THIEP_CUOI_ONL/frontend/PRODUCT.md','THIEP_CUOI_ONL/frontend/DESIGN.md','specs/085-lovea-introduction'])
elif group=='graph':add(['graphify-out/graph.json','graphify-out/graph.html','graphify-out/manifest.json'])
else:raise ValueError(group)
names=git('diff','--cached','--name-only').decode().splitlines()
assert 'AGENTS.md' not in names
assert not any(p.endswith(('.zip','.z01','.log')) or p.startswith(('.agents/','.gemini/','tmp/')) for p in names)
print(group, len(names),'staged files')
