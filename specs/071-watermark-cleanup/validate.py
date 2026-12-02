import pathlib,json
out=pathlib.Path('specs/071-watermark-cleanup');b=pathlib.Path('THIEP_CUOI_ONL/frontend/src/features/invitation');changes=[]
def diff(a,b,p=''):
 if isinstance(a,dict) and isinstance(b,dict):
  for k in set(a)|set(b):diff(a.get(k),b.get(k),p+'/'+k)
 elif a!=b:changes.append(p)
for snapshot in out.glob('*Profiles-before.json'):
 diff(json.loads(snapshot.read_text(encoding='utf-8-sig')),json.loads((b/snapshot.name.replace('-before','')).read_text(encoding='utf-8-sig')),snapshot.stem)
assert all(p.endswith('/photo_clean_url') for p in changes),changes
(out/'profile-validation.json').write_text(json.dumps({'changedFields':changes,'nonPhotoChanges':0},indent=2));print('Profile content unchanged; photo fields',len(changes))
