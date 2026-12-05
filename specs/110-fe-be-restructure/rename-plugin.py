from pathlib import Path
root=Path.cwd();here=root/'specs/110-fe-be-restructure';app=root/'THIEP_CUOI_ONL'
files=[app/'fe/web/vite.config.ts',app/'fe/web/README.md',app/'docs/architecture.md',app/'docs/fe-be-restructure.md']
files += list(here.glob('*.md'))
for p in files:
 text=p.read_text(encoding='utf-8-sig');new=text.replace('build/legacyTemplatesPlugin','tooling/legacyTemplatesPlugin')
 if new!=text:p.write_text(new,encoding='utf-8')
old=(here/'.tmp-before-tooling/THIEP_CUOI_ONL/fe/web/vite.config.ts').read_text(encoding='utf-8')
print('Original Vite config lines:',len(old.splitlines()))
print('Current Vite config lines:',len((app/'fe/web/vite.config.ts').read_text(encoding='utf-8').splitlines()))
