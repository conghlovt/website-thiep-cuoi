from pathlib import Path
s=Path('specs/083-full-watermark-audit/verify-report.cjs').read_text(encoding='utf8').replace('083-full-watermark-audit','084-watermark-repair').replace('watermark-audit','watermark-repair')
s=s.replace("assert.equal(summary.renderErrors.length,0);assert.equal(summary.newOcrChecked,summary.newOcrTarget);assert.equal(summary.suspects,0);", "assert.equal(summary.ocrHits,0);assert.equal(summary.viewportChecks,24);assert.equal(summary.oldBadActiveUrls,0);")
s=s.replace('(?:assets|evidence)', '(?:before|after|renders)').replace('findings-overview','before-after')
s=s.replace("'index.html',...paths", "'index.html',...paths,...[...html.matchAll(/href=\"(\/template\/[^\"]+)\"/g)].map(m=>'../../../'+m[1].slice(1))")
s=s.replace("document.querySelectorAll('tbody tr').length===157", "document.querySelectorAll('tbody tr').length===12").replace('assert.equal(check.rows,157)','assert.equal(check.rows,12)')
start=s.index('await run(`const input=');end=s.index('const shot=',start);s=s[:start]+s[end:]
s=s.replace('filterRows:1','filterRows:null').replace('157 rows, 25 findings, mobile/desktop filter and layout','12 rows, 25 comparisons, mobile/desktop layout')
Path('specs/084-watermark-repair/verify-report.cjs').write_text(s,encoding='utf8')
