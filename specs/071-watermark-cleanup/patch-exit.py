import pathlib
p=pathlib.Path('specs/071-watermark-cleanup/verify.cjs');s=p.read_text();s=s.rstrip()+'.then(()=>process.exit(process.exitCode||0))\n';p.write_text(s)
