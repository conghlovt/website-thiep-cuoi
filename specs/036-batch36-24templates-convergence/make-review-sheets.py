"""Arrange QA screenshots at native invitation scale for direct visual review."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw

base = Path(sys.argv[1])
out = base / 'sections'
out.mkdir(exist_ok=True)
for row in json.loads((base / 'report.json').read_text(encoding='utf-8')):
    paths = sorted(base.glob(f"{row['code']}-{row['width']}-[0-9][0-9].png"))
    width = 390 if row['width'] == 390 else 370
    for index in range(0, len(paths), 4):
        sheet = Image.new('RGB', (width * 4, 870), '#ddd')
        draw = ImageDraw.Draw(sheet)
        for column, path in enumerate(paths[index:index + 4]):
            screenshot = Image.open(path)
            if row['width'] != 390:
                screenshot = screenshot.crop((206, 15, 576, 785))
            sheet.paste(screenshot, (column * width, 26))
            draw.text((column * width + 4, 5), path.name, fill='black')
        sheet.save(out / f"{row['code']}-{row['width']}-sheet-{index // 4}.png")
