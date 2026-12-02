import pathlib,json,xml.etree.ElementTree as E
out=pathlib.Path('specs/071-watermark-cleanup');b=pathlib.Path('THIEP_CUOI_ONL/frontend/public');r=json.loads((out/'url-replacements.json').read_text());n=0
for old,new in r.items():
 assert (b/new.lstrip('/')).exists(),new
 if old.endswith('.svg'):
  def shape(path):
   root=E.parse(path).getroot()
   for e in root.iter():
    for k in list(e.attrib):
     if k.endswith('href'):del e.attrib[k]
   return E.tostring(root)
  assert shape(b/old.lstrip('/'))==shape(b/new.lstrip('/')),(old,new)
  n+=1
(out/'crop-validation.json').write_text(json.dumps({'assetUrls':len(r),'svgGeometryPreserved':n,'missingFiles':0},indent=2));print('Validated',len(r),'URLs;',n,'SVG crop geometries unchanged')
