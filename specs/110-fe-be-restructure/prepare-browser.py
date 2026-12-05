from pathlib import Path
p=Path('specs/110-fe-be-restructure/browser-checks/browser.cjs')
s=p.read_text(encoding='utf-8').replace('edge?9387:9386','edge?9397:9396')
s=s.replace("'--user-data-dir=D:/developer/Website/specs/109-all-screen-ui-audit/browser-checks/.tmp-screens-'+(edge?'edge':'chrome')+'-profile'", "'--user-data-dir='+path.join(__dirname,'.tmp-screens-'+(edge?'edge':'chrome')+'-profile')")
p.write_text(s,encoding='utf-8')
