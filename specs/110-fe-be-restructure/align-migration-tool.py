from pathlib import Path
p=Path('specs/110-fe-be-restructure/extract-vite.py');s=p.read_text(encoding='utf-8-sig').replace("web/'build'","web/'tooling'").replace('build/legacyTemplatesPlugin','tooling/legacyTemplatesPlugin');p.write_text(s,encoding='utf-8')
