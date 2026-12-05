from pathlib import Path
p=Path('specs/070-covered-watermark-audit/inventory-body.cjs');s=p.read_text();a=s.index('for(const m of bg.matchAll');b=s.index('for(const url of urls)',a);s=s[:a]+'''if(bg.startsWith('url('))urls.push(bg.slice(4,-1).replaceAll(String.fromCharCode(34),'').replaceAll(String.fromCharCode(39),''));'''+s[b:];p.write_text(s)
