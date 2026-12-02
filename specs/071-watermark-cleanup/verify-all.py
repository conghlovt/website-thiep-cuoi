import pathlib,json,subprocess,os
out=pathlib.Path('specs/071-watermark-cleanup');codes=sorted({c for r in json.loads((out/'installed.json').read_text()) for c in r['codes']})
for width in [390,1440]:
 for code in codes:
  current=json.loads((out/'render-verification.json').read_text())
  if any(r['code']==code and r['width']==width and not r['oldReferences'] and all(x['loaded'] for x in r['loaded']) for r in current):continue
  env=dict(os.environ,QA_CODE=code,QA_WIDTH=str(width))
  for attempt in range(3):
   try:
    r=subprocess.run(['node','specs/071-watermark-cleanup/verify.cjs'],env=env,timeout=75,capture_output=True,text=True);print(r.stdout.strip(),flush=True)
    if r.returncode==0:break
    print(r.stderr[-500:],flush=True)
   except subprocess.TimeoutExpired:print('Retry timeout',code,width,flush=True)
  else:raise RuntimeError((code,width))
print('Completed',len(codes)*2,flush=True)
