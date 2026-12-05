from pathlib import Path
import zipfile,json
root=Path.cwd();here=root/'specs/111-codebase-cleanup'
with zipfile.ZipFile(here/'removed-source.zip') as z:
 entries={str(root/name):z.read(name).decode('utf-8') for name in z.namelist()}
for rel in ['tooling/legacyTemplatesPlugin.ts','src/services/templateIdentity.ts','src/features/cinelove-editor/cineLoveAutosave.ts']:
 entries[str(root/'THIEP_CUOI_ONL/fe/web'/rel)]=(here/'baseline'/rel).read_text(encoding='utf-8')
(here/'.tmp-archived-sources.json').write_text(json.dumps(entries),encoding='utf-8')
