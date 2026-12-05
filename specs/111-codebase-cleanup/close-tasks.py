from pathlib import Path
p=Path('specs/111-codebase-cleanup/tasks.md');s=p.read_text(encoding='utf-8-sig')
for n in range(2,13):s=s.replace(f'- [ ] T{n:03}',f'- [x] T{n:03}')
p.write_text(s,encoding='utf-8')
