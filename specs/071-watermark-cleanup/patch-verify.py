import pathlib
p=pathlib.Path('specs/071-watermark-cleanup/verify.cjs');s=p.read_text();s=s.replace("if(ready)break;await new Promise", "if(ready)break;if(i===100)await send('Page.reload',{ignoreCache:true});await new Promise");p.write_text(s)
