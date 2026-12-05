from pathlib import Path
base=Path('specs/111-codebase-cleanup/browser-checks')
p=base/'browser.cjs';s=p.read_text().replace('edge?9397:9396','edge?9407:9406').replace("const folder=edge?'evidence-edge':'evidence'", "const folder=(process.env.QA_PHASE||'after')+(edge?'-edge':'')");p.write_text(s,encoding='utf-8')
p=base/'smoke.cjs';s=p.read_text().replace("['login', 5183, '/dang-nhap'],", "['login', 5183, '/dang-nhap'], ['about',5183,'/ve-lovea'], ['pricing',5183,'/bang-gia'], ['support',5183,'/ho-tro'], ['guide',5183,'/huong-dan'], ['legal',5183,'/phap-ly'],")
s=s.replace("'/smoke-results.json'", "'/smoke-'+(process.env.QA_PHASE||'after')+'.json'")
p.write_text(s,encoding='utf-8')
