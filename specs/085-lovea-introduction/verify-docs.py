import pathlib,re,json,hashlib
import yaml
root=pathlib.Path(__file__).resolve().parents[2];base=root/'specs/085-lovea-introduction';frontend=root/'THIEP_CUOI_ONL/fe/web'
read=lambda p:p.read_text(encoding='utf-8-sig')
spec=read(base/'spec.md');tasks=read(base/'tasks.md');design=read(fe/web/'DESIGN.md')
required={f'FR-{i:03}' for i in range(1,18)}
actual=set(re.findall(r'^- \*\*(FR-\d{3})\*\*:',spec,re.M));assert actual==required
task_lines=re.findall(r'^- \[[ x]\] (T\d{3}) (.+)$',tasks,re.M);assert len(task_lines)==26 and len(set(t[0] for t in task_lines))==26
coverage={fr:[ident for ident,line in task_lines if fr in line] for fr in sorted(required)};assert all(coverage.values())
assert not re.search(r'\[NEEDS CLARIFICATION|\[FEATURE NAME\]|\$ARGUMENTS',spec)
assert len(set(re.findall(r'\*\*(SC-\d{3})\*\*',spec)))==7
parts=design.split('---',2);tokens=yaml.safe_load(parts[1]);expected=['Overview','Colors','Typography','Layout','Elevation & Depth','Shapes','Components',"Do's and Don'ts"]
assert re.findall(r'^## (.+)$',design,re.M)==expected
allowed={'backgroundColor','textColor','typography','rounded','padding','size','height','width'}
for component in tokens['components'].values():assert set(component)<=allowed
for reference in re.findall(r'\{([\w.-]+)\}',parts[1]):
 value=tokens
 for key in reference.split('.'):value=value[key]
def luminance(color):
 c=[int(color[i:i+2],16)/255 for i in [1,3,5]];c=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c];return sum(v*w for v,w in zip(c,[.2126,.7152,.0722]))
ratios={}
for fg,bg in [('ink','ivory'),('muted-wine','ivory'),('muted-wine','blush'),('paper','wine'),('paper','wine-hover'),('ivory','wine-deep'),('wine','ivory')]:
 a,b=sorted([luminance(tokens['colors'][fg]),luminance(tokens['colors'][bg])]);ratio=(b+.05)/(a+.05);assert ratio>=4.5,(fg,bg,ratio);ratios[fg+' / '+bg]=round(ratio,2)
hash_path=base/'baseline-hashes.json';raw=hash_path.read_bytes();baseline=json.loads(raw.decode('utf-16') if raw.startswith(b'\xff\xfe') else raw.decode('utf-8-sig'))
protected=[row for row in baseline if pathlib.Path(row['Path']).parent==root]
for row in protected:assert hashlib.sha256(pathlib.Path(row['Path']).read_bytes()).hexdigest().upper()==row['Hash'],row['Path']
assets=['/images/covers/v5/'+code+'/preview.jpg' for code in ['CL122','CL66','CL74','CL149']]+['/images/covers/v5/CL122/photo.webp']
for asset in assets:assert (fe/web/'public'/asset.lstrip('/')).exists(),asset
for variant in ['normal','italic']:
 for subset in ['vietnamese','latin','latin-ext']:assert (fe/web/'public/fonts/covers'/f'noto-serif-display-400-{variant}-{subset}.woff2').exists() or (variant=='normal' and (fe/web/'public/fonts/covers'/f'noto-serif-display-400-{subset}.woff2').exists())
for name in ['plan.md','research.md','media-plan.md','data-model.md','contracts/marketing-ui.md','quickstart.md','checklists/requirements.md','evidence/home-1440-top.jpg','evidence/home-390-top.jpg']:assert (base/name).is_file(),name
for doc in list(base.glob('*.md'))+[fe/web/'DESIGN.md',fe/web/'PRODUCT.md']:
 for target in re.findall(r'\]\(([^)]+)\)',read(doc)):
  if '://' in target or target.startswith('#'):continue
  assert (doc.parent/target.split('#')[0]).exists(),(doc.name,target)
print(json.dumps({'requirements':17,'covered':17,'completedTasks':len(re.findall(r'^- \[x\] T',tasks,re.M)),'remainingTasks':len(re.findall(r'^- \[ \] T',tasks,re.M)),'successCriteria':7,'designSections':8,'contrastRatios':ratios,'unchangedProtectedRootFiles':len(protected),'verifiedMediaFiles':len(assets),'uiImplementation':'local; see verification.md for limits'},ensure_ascii=True,indent=2))
