from pathlib import Path
s=Path('specs/083-full-watermark-audit/evidence.cjs').read_text(encoding='utf8')
s=s.replace("baseDir='specs/083-full-watermark-audit',assets=require('./assets.json')", "baseDir='specs/084-watermark-repair',installed=require('./installed.json'),original=require('../083-full-watermark-audit/assets.json'),assets=installed.map(r=>({...original.find(a=>a.id===r.id),url:r.url}))")
s=s.replace("let candidates=assets.filter(a=>a.priorReview==='watermark');", "let candidates=assets;")
s=s.replace("const state=await run(`", "const state=await run(`",1)
s=s.replace("rows.push({id:a.id,placement,width,file,...state});", "rows.push({id:a.id,expected:a.url,placement,width,file,wrapperBrand:await run(`document.body.innerText.includes('CineLove')`),...state});")
Path('specs/084-watermark-repair/evidence.cjs').write_text(s,encoding='utf8')
