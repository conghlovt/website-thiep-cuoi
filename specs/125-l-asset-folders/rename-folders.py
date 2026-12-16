"""Case-preserving directory/path migration. Never rewrites template IDs or applied migrations."""
from pathlib import Path
import os,re,json,hashlib,shutil,sys

ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent
SKIP={'.git','node_modules','target','dist','data_pg5433','.venv','venv','__pycache__','.agents','.codex','.gemini','spec-kit','.tmp-audit-tools','uploads','uploads-private'}
TEXT={'.ts','.tsx','.js','.jsx','.mjs','.cjs','.py','.ps1','.cmd','.bat','.json','.md','.txt','.html','.css','.yml','.yaml','.toml','.svg','.gitignore'}
def new_name(name):
 return re.sub(r'(?i)(?<![a-z0-9])cl(?=$|[0-9_-])',lambda m:'L' if m[0][0].isupper() else 'l',name)
def safe(p):
 p=p.resolve();assert p.is_relative_to(ROOT) and p!=ROOT,p
 return p
def walk():
 for current,dirs,files in os.walk(ROOT,followlinks=False):
  dirs[:]=[d for d in dirs if d not in SKIP and not Path(current,d).is_symlink()
    and os.path.normcase(str(Path(current,d).resolve()))==os.path.normcase(str(Path(current,d).absolute()))]
  yield Path(current),dirs,files
folders=[] if '--finish' in sys.argv else [p/d for p,dirs,_ in walk() for d in dirs if re.match(r'(?i)^cl(?=$|[0-9_-])',d)]
original_paths=json.loads((OUT/'original-folders.json').read_text(encoding='utf-8'))
mapping={Path(p).name:new_name(Path(p).name) for p in original_paths}
assert folders or '--finish' in sys.argv,'No folders to rename; use --finish only to finish the recorded migration.'
for p in folders:
 safe(p);assert not p.with_name(new_name(p.name)).exists(),p
def canonical_relative(p):return Path(*[mapping.get(part,part) for part in p.relative_to(ROOT).parts])
hashes={}
for p in folders:
 if str(p).startswith(str(ROOT/'THIEP_CUOI_ONL/fe/web/public')):
  for file in p.rglob('*'):
   if file.is_file():hashes[str(canonical_relative(file))]=hashlib.sha256(file.read_bytes()).hexdigest()
renamed=[]
for old in sorted(folders,key=lambda p:len(p.parts),reverse=True):
 dest=old.with_name(new_name(old.name));safe(dest)
 try:old.rename(dest)
 except PermissionError:
  # Some Windows worktree providers reject directory renames. Materialize the
  # exact same bytes first, verify every file, then remove only the old copy.
  shutil.copytree(old,dest)
  originals=[p for p in old.rglob('*') if p.is_file()]
  assert all(hashlib.sha256(p.read_bytes()).digest()==hashlib.sha256((dest/p.relative_to(old)).read_bytes()).digest() for p in originals),'Copy verification failed'
  safe(old);shutil.rmtree(old)
 renamed.append({'old':str(old.relative_to(ROOT)),'new':str(canonical_relative(old))})
print('Renamed',len(renamed),'folders',flush=True)
# Only change a known folder basename next to path separators. Bare CL codes stay intact.
names='|'.join(re.escape(n) for n in sorted(mapping,key=len,reverse=True))
path_before=re.compile(r'(?<![a-zA-Z0-9_-])('+names+r')(?=[/\\])')
path_after=re.compile(r'(?<=[/\\])('+names+r')(?=$|[\s\x22\x27`/\\?#:)\],])')
changed=[]
for parent,dirs,files in walk():
 dirs[:]=[d for d in dirs if not d.startswith('.tmp') and d not in {'.chrome-profile','.edge-profile','archives'}]
 if parent.name=='public':dirs[:]=[d for d in dirs if d not in {'legacy','screenshots'}]
 for name in files:
  p=parent/name
  if p.suffix.lower() not in TEXT and name!='.gitignore':continue
  if os.path.normcase(str(p.resolve()))!=os.path.normcase(str(p.absolute())):continue
  if p==Path(__file__).resolve() or OUT in p.parents:continue
  if 'db/migration' in p.as_posix() or 'reference-assets/archives' in p.as_posix():continue
  if p.stat().st_size>20*1024*1024 or name.startswith('client_secret') or name.endswith('.log'):continue
  try:before=p.read_text(encoding='utf-8')
  except (UnicodeError,OSError):continue
  if not any(token in before for token in ['/CL','/cl','\\CL','\\cl','CL/','cl/','covers/v5/${','entry-covers/${',"profile.code, 'preview.jpg'"]):continue
  after=path_before.sub(lambda m:mapping[m[1]],before)
  after=path_after.sub(lambda m:mapping[m[1]],after)
  # Dynamic builders must map only the folder value, never the profile identity.
  after=after.replace('/images/covers/v5/${profile.code}/','/images/covers/v5/${profile.code.replace(/^CL(?=\\d)/, \'L\')}/')
  after=after.replace('/images/covers/v5/${cover.code}/','/images/covers/v5/${cover.code.replace(/^CL(?=\\d)/, \'L\')}/')
  after=after.replace('/images/entry-covers/${config.code}/','/images/entry-covers/${config.code.replace(/^CL(?=\\d)/, \'L\')}/')
  if p.name=='preview-metadata.test.mjs':after=after.replace("profile.code, 'preview.jpg'","profile.code.replace(/^CL(?=\\d)/, 'L'), 'preview.jpg'")
  if after!=before:p.write_text(after,encoding='utf-8');changed.append(str(p.relative_to(ROOT)))
assert all((ROOT/rel).is_file() for rel in hashes),'Missing moved asset'
# Text assets may contain deliberately updated paths; binary artwork must remain byte-identical.
binary_hashes={rel:sha for rel,sha in hashes.items() if Path(rel).suffix.lower() not in TEXT}
assert all(hashlib.sha256((ROOT/rel).read_bytes()).hexdigest()==sha for rel,sha in binary_hashes.items()),'Artwork changed'
recorded=[{'old':str(Path(p)),'new':str(Path(*[mapping.get(part,part) for part in Path(p).parts]))} for p in original_paths]
(OUT/'rename-inventory.json').write_text(json.dumps({'folders':recorded,'changedTextFiles':changed,'binaryAssetsVerified':len(binary_hashes),'note':'Snapshot aliases are listed for traceability; only actual directories are mutated. Windows fallback copies were verified byte-for-byte before old copies were removed.'},indent=2),encoding='utf-8')
print('Updated',len(changed),'text files; verified',len(binary_hashes),'binary assets unchanged',flush=True)
# Explicit, audited obsolete captures from the superseded strip/poster preview engine.
removed=[]
for rel in ['THIEP_CUOI_ONL/fe/web/public/images/card-interiors','THIEP_CUOI_ONL/fe/web/public/images/interiors']:
 directory=safe(ROOT/rel)
 assert directory.is_relative_to(ROOT/'THIEP_CUOI_ONL/fe/web/public/images')
 files=[p for p in directory.rglob('*') if p.is_file()]
 removed.append({'directory':rel,'files':len(files),'bytes':sum(p.stat().st_size for p in files)})
 shutil.rmtree(directory)
# Old frontend stub contains no files. Remove empty directories only.
old_frontend=safe(ROOT/'THIEP_CUOI_ONL/frontend')
assert not any(p.is_file() for p in old_frontend.rglob('*')),'Unexpected content in frontend stub'
for current,dirs,files in os.walk(old_frontend,topdown=False):Path(current).rmdir()
(OUT/'cleanup-inventory.json').write_text(json.dumps(removed,indent=2),encoding='utf-8')
print('Removed',sum(item['files'] for item in removed),'obsolete preview captures and empty frontend stub',flush=True)
