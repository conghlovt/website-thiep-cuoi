"""Recover damaged paper and same-template fallbacks; preserve source references."""
from pathlib import Path
from PIL import Image, ImageFile
import base64
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
FEATURE = ROOT / 'specs/005-template-footer-clean-images'
PUBLIC = ROOT / 'THIEP_CUOI_ONL/frontend/public'


def main():
    output = PUBLIC / 'legacy/cinelove/recovered'
    output.mkdir(parents=True, exist_ok=True)
    records = []
    raw = ROOT / 'reference-assets/before-retouch/recovery-probes/df9e78e2-original.bin'
    ImageFile.LOAD_TRUNCATED_IMAGES = True
    paper = Image.open(raw).convert('RGBA')
    paper.load()
    # The visible paper and curled corner are intact; its empty alpha tail was
    # truncated. Re-encoding the decoded pixels fixes the broken PNG container.
    paper.save(output / 'c8-paper.png')
    records.append({'sourceKey': 'templates/assets/9afa4639-e512-4490-8a28-def233513413/df9e78e2-ab8c-4aea-9927-a2c768714623',
                    'url': '/legacy/cinelove/recovered/c8-paper.png', 'size': paper.size,
                    'kind': 'repaired truncated original PNG', 'rawOriginal': str(raw.relative_to(ROOT)),
                    'rawOriginalSha256': hashlib.sha256(raw.read_bytes()).hexdigest()})
    cover = PUBLIC / 'legacy/cinelove/_external/assets.cinelove.me/templates/assets/7927269f-331e-4379-990d-4892553c357b/2854a48d-0d57-4461-952f-e5fc5b092c32.png'
    image = Image.open(cover).convert('RGB')
    width, height = image.size
    background = '#%02x%02x%02x' % image.getpixel((10, 10))
    encoded = base64.b64encode(cover.read_bytes()).decode('ascii')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}">'
           f'<defs><clipPath id="art"><rect y="{height*.62}" width="{width}" height="{height*.38}"/>'
           f'<rect x="{width*.44}" y="{height*.11}" width="{width*.13}" height="{height*.07}"/></clipPath></defs>'
           f'<rect width="{width}" height="{height}" fill="{background}"/>'
           f'<image width="{width}" height="{height}" href="data:image/png;base64,{encoded}" clip-path="url(#art)"/></svg>')
    (output / 'housewarming-cover-background.svg').write_text(svg, encoding='utf-8')
    records.append({'sourceKey': 'templates/assets/7927269f-331e-4379-990d-4892553c357b/010e0be4-7b58-4ca4-a29c-7bcf874e03c8',
                    'url': '/legacy/cinelove/recovered/housewarming-cover-background.svg', 'size': image.size,
                    'kind': 'background reconstructed from this same template cover; cover text excluded to avoid duplicate native text',
                    'reference': str(cover.relative_to(ROOT)), 'sourceSha256': hashlib.sha256(cover.read_bytes()).hexdigest()})
    gallery = PUBLIC / 'legacy/cinelove/_external/assets.cinelove.me/templates/assets/8b8e5edb-b83d-4ef5-b7e7-00053db0f4fd/e32ec92a-ed2b-45ee-9b4f-67a48f742571.jpg'
    assert gallery.is_file()
    records.append({'sourceKey': 'templates/assets/8b8e5edb-b83d-4ef5-b7e7-00053db0f4fd/2b517682-acf8-4dbc-b2a5-f0f90647bee1',
                    'replacementKey': 'templates/assets/8b8e5edb-b83d-4ef5-b7e7-00053db0f4fd/e32ec92a-ed2b-45ee-9b4f-67a48f742571',
                    'url': '/' + gallery.relative_to(PUBLIC).as_posix(), 'size': Image.open(gallery).size,
                    'kind': 'same-template existing album photo fallback; deleted Photo5 original was not recoverable',
                    'reference': str(gallery.relative_to(ROOT)), 'sourceSha256': hashlib.sha256(gallery.read_bytes()).hexdigest()})
    (FEATURE / 'image-source-recoveries.json').write_text(json.dumps(records, indent=2) + '\n', encoding='utf-8')
    print('Recovered/renderable replacements:', len(records))


if __name__ == '__main__':
    main()
