from pathlib import Path
p=Path('specs/070-covered-watermark-audit/inventory-body.cjs');s=p.read_text();s=s.replace("d.querySelectorAll('img,[style]')","d.querySelectorAll('*')");s=s.replace("e.style.backgroundImage||''","d.defaultView.getComputedStyle(e).backgroundImage||''");p.write_text(s)
