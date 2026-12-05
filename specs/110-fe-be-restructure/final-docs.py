from pathlib import Path
p=Path('specs/110-fe-be-restructure/verification.vi.md');s=p.read_text(encoding='utf-8-sig')
s=s.replace('2.580 nodes, 6.379 edges, 129 communities','2.590 nodes, 6.414 edges, 132 communities')
s=s.replace('Vite web trước: 69,6 giây; sau: 29,91 giây.','Vite web trước: 69,6 giây; sau lần đầu: 29,91 giây; build web cuối sau khi chốt module tooling: 33,73 giây.')
p.write_text(s,encoding='utf-8')
p=Path('specs/110-fe-be-restructure/tasks.md');s=p.read_text(encoding='utf-8-sig').replace('- [ ] T012','- [x] T012');p.write_text(s,encoding='utf-8')
