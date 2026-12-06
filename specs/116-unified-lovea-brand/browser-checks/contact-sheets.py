"""Contact sheets from actual QA screenshots; no source artwork is changed."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent
report = json.loads((ROOT / 'catalog-six-states.json').read_text(encoding='utf-8-sig'))
folder = ROOT / 'visual-review'
folder.mkdir(exist_ok=True)
font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 13)
labels = ['Original', 'Editor', 'Information', 'Photo', 'Preview', 'Published']
templates = sorted(report['templates'], key=lambda row: (not row['code'].startswith('C'), int(''.join(filter(str.isdigit, row['code'])) or 0)))
pages = []
for start in range(0, len(templates), 8):
    rows = templates[start:start + 8]
    sheet = Image.new('RGB', (1056, 38 + len(rows) * 316), '#f5f1ec')
    draw = ImageDraw.Draw(sheet)
    draw.text((12, 10), f'Lovea unified brand - actual six-state renders / {start + 1}-{start + len(rows)}', font=font, fill='#790c24')
    for row_index, row in enumerate(rows):
        for state_index, state in enumerate(row['states']):
            x, y = state_index * 176 + 6, row_index * 316 + 38
            draw.text((x + 2, y), row['code'] + ' / ' + labels[state_index], font=font, fill='#302826')
            source = ROOT / row.get('screenshotDirectory', report.get('screenshotDirectory', '.tmp-lovea-matrix')) / state.get('shot', '')
            if not source.is_file():
                draw.text((x + 2, y + 30), 'Pending screenshot', font=font, fill='#790c24')
                continue
            picture = Image.open(source).convert('RGB')
            if state_index in (1, 2, 3) and picture.width == 1440:
                picture = picture.crop((490, 197, 950, 838))
            elif state_index == 4 and picture.width == 1440:
                picture = picture.crop((523, 158, 917, 932))
            elif state_index == 5 and picture.width == 1440:
                picture = picture.crop((470, 0, 970, 960))
            picture = ImageOps.contain(picture, (164, 288), Image.Resampling.LANCZOS)
            sheet.paste(picture, (x + (164 - picture.width) // 2, y + 21))
    name = f'six-states-{start // 8 + 1:02}.jpg'
    sheet.save(folder / name, quality=86)
    pages.append({'file': name, 'codes': [row['code'] for row in rows]})
(folder / 'index.json').write_text(json.dumps({'templates': len(templates), 'pages': pages}, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'templates': len(templates), 'pages': len(pages)}))
