"""Read-only comparison of template identities, documents and preview images.

Image similarity creates review candidates; it never authorizes deletion of a
template. Shared photographs alone are not evidence of a duplicate layout.
"""
from collections import defaultdict
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse
import json
import re
import numpy as np
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'THIEP_CUOI_ONL/frontend/public'
CATALOG = ROOT / 'THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json'


class BodyFingerprint(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.body = False
        self.ignored = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == 'body':
            self.body = True
        if tag in ('script', 'style'):
            self.ignored += 1
        if self.body and not self.ignored:
            # Retain layout/style/asset attributes; omit transient framework IDs.
            attrs = [(key, re.sub(r'\s+', ' ', value or '').strip()) for key, value in attrs
                     if key not in ('nonce', 'data-reactroot')]
            self.parts.append([tag, sorted(attrs)])

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.ignored = max(0, self.ignored - 1)
        elif self.body and not self.ignored:
            self.parts.append(['/' + tag])
        if tag == 'body':
            self.body = False

    def handle_data(self, value):
        if self.body and not self.ignored and value.strip():
            self.parts.append(re.sub(r'\s+', ' ', value).strip())


def image_info(url):
    file = PUBLIC / unquote(urlsplit(url).path).lstrip('/')
    if not file.is_file():
        return {'url': url, 'error': 'missing local image'}
    try:
        with Image.open(file) as image:
            rgba = image.convert('RGBA')
            rgb = Image.new('RGB', rgba.size, 'white')
            rgb.paste(rgba, mask=rgba.getchannel('A'))
            pixels = sha256(str(rgba.size).encode() + rgba.tobytes()).hexdigest()
            gray = np.array(rgb.convert('L').resize((32, 32), Image.Resampling.LANCZOS), dtype=float)
            axis = np.arange(32)
            basis = np.cos(np.pi * (2 * axis + 1)[None, :] * axis[:, None] / 64)
            low = (basis @ gray @ basis.T)[:8, :8]
            bits = low > np.median(low.flatten()[1:])
            phash = sum(int(value) << index for index, value in enumerate(bits.flatten()))
            return {'url': url, 'bytesSha256': sha256(file.read_bytes()).hexdigest(),
                    'pixelsSha256': pixels, 'size': rgba.size, 'pHash': f'{phash:016x}'}
    except Exception as error:
        return {'url': url, 'error': str(error)}


def groups(items, key):
    buckets = defaultdict(list)
    for item in items:
        value = key(item)
        if value:
            buckets[value].append(item['id'])
    return [ids for ids in buckets.values() if len(ids) > 1]


def source_graph_info(slug, media_hashes):
    config = PUBLIC / 'legacy/cinelove/config' / (slug + '.json')
    if not config.is_file():
        return None
    source = json.loads(config.read_text(encoding='utf-8'))
    nodes = source['nodes']

    def normalized(value):
        if isinstance(value, dict):
            return {key: normalized(child) for key, child in value.items()}
        if isinstance(value, list):
            return [normalized(child) for child in value]
        if isinstance(value, str):
            pattern = r'(?:https?://(?:assets|img|cdn)\.cinelove\.me/)?(templates/assets/[^/\s]+/[^.?/#\s]+)(?:\.[a-zA-Z0-9]+)?'
            return re.sub(pattern, lambda match: 'image-sha256:' + media_hashes[match[1]]
                          if match[1] in media_hashes else match[0], value)
        return value

    def canonical(identity):
        node = nodes[identity]
        props = {key: value for key, value in node['props'].items() if key != 'data-template'}
        return {'type': node['type'], 'props': normalized(props),
                'children': [canonical(child) for child in node.get('nodes', [])],
                'linkedNodes': {key: canonical(child) for key, child in node.get('linkedNodes', {}).items()}}

    display_fields = ('audioKey', 'audioIcon', 'audioIconColor', 'audioDuration',
                      'openingEffect', 'snowflakeEffect', 'showBottomToolbar', 'templateType')
    signature = {'tree': canonical('ROOT'),
                 'presentation': normalized({key: source['metadata'].get(key) for key in display_fields})}
    counts = defaultdict(int)
    for node in nodes.values():
        counts[node['type']['resolvedName']] += 1
    return {'nodeCount': len(nodes), 'canvas': source['canvas'], 'componentCounts': dict(counts),
            'sourceGraphSha256': sha256(json.dumps(signature, sort_keys=True).encode()).hexdigest()}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', default='specs/009-template-duplicate-audit')
    args = parser.parse_args()
    output = ROOT / args.output
    output.mkdir(parents=True, exist_ok=True)
    catalog = json.loads(CATALOG.read_text(encoding='utf-8'))
    overrides = json.loads((CATALOG.parent / 'catalogImageUrls.json').read_text(encoding='utf-8'))
    originals = json.loads((ROOT / 'specs/005-template-footer-clean-images/restored-image-sources.json').read_text(encoding='utf-8'))
    media_hashes = {re.sub(r'\.[^/.]+$', '', item['path']): item['sha256']
                    for item in originals if item.get('sha256')}
    records, issues, cache = [], [], {}
    for item in catalog:
        record = {key: item[key] for key in ('id', 'source', 'name', 'originalSlug', 'demoUrl')}
        file = PUBLIC / item['demoUrl'].lstrip('/')
        if file.is_file():
            raw = file.read_bytes()
            body = BodyFingerprint()
            body.feed(raw.decode('utf-8'))
            record.update(documentSha256=sha256(raw).hexdigest(),
                          bodySha256=sha256(json.dumps(body.parts, ensure_ascii=False).encode()).hexdigest())
        else:
            issues.append({'id': item['id'], 'error': 'missing template document'})
        record['images'] = []
        if item['source'] == 'CINELOVE':
            record['sourceGraph'] = source_graph_info(item['originalSlug'], media_hashes)
        for field in ('thumbnailUrl', 'showcaseUrl'):
            url = overrides.get(item[field], item[field])
            if url not in cache:
                cache[url] = image_info(url)
            record['images'].append({'field': field, **cache[url]})
            if cache[url].get('error'):
                issues.append({'id': item['id'], 'field': field, **cache[url]})
        records.append(record)

    left = [item for item in records if item['source'] == 'CINELOVE']
    right = [item for item in records if item['source'] == 'CHUNGDOI']
    candidates = []
    for first in left:
        for second in right:
            pairs = [(a, b) for a in first['images'] for b in second['images'] if 'pHash' in a and 'pHash' in b]
            if not pairs:
                continue
            a, b = min(pairs, key=lambda pair: (int(pair[0]['pHash'], 16) ^ int(pair[1]['pHash'], 16)).bit_count())
            distance = (int(a['pHash'], 16) ^ int(b['pHash'], 16)).bit_count()
            candidates.append({'cinelove': first['id'], 'chungdoi': second['id'],
                               'distance': distance, 'firstImage': a['url'], 'secondImage': b['url'],
                               'exactPixels': a['pixelsSha256'] == b['pixelsSha256']})
    candidates.sort(key=lambda item: item['distance'])
    image_owners = defaultdict(set)
    for item in records:
        for img in item['images']:
            if img.get('pixelsSha256'):
                image_owners[img['pixelsSha256']].add(item['id'])
    shared_images = [sorted(ids) for ids in image_owners.values() if len(ids) > 1]
    result = {'templates': len(records), 'counts': {'CINELOVE': len(left), 'CHUNGDOI': len(right)},
              'crossSourcePairsCompared': len(left) * len(right),
              'duplicateIds': groups(records, lambda item: item['id']),
              'sharedDemoUrls': groups(records, lambda item: item['demoUrl']),
              'identicalDocuments': groups(records, lambda item: item.get('documentSha256')),
              'identicalBodySnapshots': groups(records, lambda item: item.get('bodySha256')),
              'identicalSourceGraphs': groups(records, lambda item: (item.get('sourceGraph') or {}).get('sourceGraphSha256')),
              'sharedPreviewPixels': shared_images,
              'crossSourceExactPreviewPixels': [item for item in candidates if item['exactPixels']],
              'nearPreviewCandidates': [item for item in candidates if item['distance'] <= 12],
              'closestCrossSourcePairs': candidates[:24], 'issues': issues,
              'deletionRule': 'Never delete based only on names, codes, shared photos or image similarity. Confirm full layout/content equivalence first.',
              'records': records}
    (output / 'audit.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    # The closest cover pairs are a visual review aid, not duplicate decisions.
    pairs = candidates[:12]
    sheet = Image.new('RGB', (720, len(pairs) * 230), '#eeeeee')
    draw = ImageDraw.Draw(sheet)
    for index, pair in enumerate(pairs):
        for column, field in enumerate(('firstImage', 'secondImage')):
            with Image.open(PUBLIC / pair[field].lstrip('/')) as image:
                tile = ImageOps.contain(image.convert('RGB'), (340, 195))
                sheet.paste(tile, (column * 360 + (340 - tile.width) // 2, index * 230 + 26))
        draw.text((8, index * 230 + 6), f'{pair["cinelove"]} | {pair["chungdoi"]}  distance={pair["distance"]}', fill='black')
    sheet.save(output / 'closest-preview-pairs.jpg', quality=88)
    summary = {key: value for key, value in result.items() if key != 'records'}
    (output / 'summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({key: value for key, value in summary.items() if key not in ('closestCrossSourcePairs', 'nearPreviewCandidates', 'sharedPreviewPixels')}, ensure_ascii=True))


if __name__ == '__main__':
    main()
