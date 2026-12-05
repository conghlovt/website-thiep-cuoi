"""Build side-by-side audit sheets only; never modify any template image."""
from pathlib import Path
from PIL import Image, ImageDraw
import json
from workspace_paths import resolve_recorded_path

ROOT = Path(__file__).resolve().parents[1]
FEATURE = ROOT / 'specs/005-template-footer-clean-images'
items = json.loads((FEATURE / 'ai-staged-results.json').read_text(encoding='utf-8-sig'))
items.sort(key=lambda item: item['candidateId'])
for page in range((len(items) + 7) // 8):
    sheet = Image.new('RGB', (1280, 1160), 'white')
    label = ImageDraw.Draw(sheet)
    for index, item in enumerate(items[page * 8:(page + 1) * 8]):
        x, y = index % 2 * 640, index // 2 * 290
        label.text((x + 5, y + 2), f'{item["candidateId"]}: ORIGINAL / AI', fill='black')
        for side, filename in enumerate([resolve_recorded_path(item['source']), ROOT / 'THIEP_CUOI_ONL/fe/web/public' / item['cleanedUrl'].lstrip('/')]):
            image = Image.open(filename).convert('RGB')
            image.thumbnail((310, 260))
            sheet.paste(image, (x + side * 320, y + 24))
    sheet.save(FEATURE / f'ai-review-{page}.jpg', quality=95)
print(f'{len(items)} staged edits in {(len(items) + 7) // 8} audit sheets')
