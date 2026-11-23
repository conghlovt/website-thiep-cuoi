"""Decode and cross-check CineLove archives into deterministic per-template data.

Run from any directory. This importer reads archives as data, never executes their
scripts, and preserves original node records including unknown component props.
"""
from collections import Counter
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryFile
from urllib.parse import urlsplit, unquote, parse_qs
import json
import re
import shutil
import zipfile
import base64

ROOT = Path(__file__).resolve().parents[1]
ARCHIVES = ROOT / 'reference-assets/archives'
PUBLIC = ROOT / 'THIEP_CUOI_ONL/frontend/public'
DESTINATION = PUBLIC / 'legacy/cinelove/config'
REPORTS = ROOT / 'specs/006-cinelove-source-runtime'
ORIGINAL = ARCHIVES / '1cinelove.me.zip'
SUPPLEMENT = ARCHIVES / 'CineLove_188_BoSung_FullNguonGoc_Va_JSON.zip'
MEDIA_PATTERN = re.compile(r'https?://[^\s"\'<>\\)]+', re.I)


def fingerprint(path):
    digest = sha256()
    with path.open('rb') as source:
        for block in iter(lambda: source.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def write_json(path, value):
    content = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')) + '\n'
    if path.is_file() and path.read_text(encoding='utf-8') == content:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + '.pending')
    temporary.write_text(content, encoding='utf-8')
    temporary.replace(path)


def decode_lzutf8(encoded):
    import base64
    data = base64.b64decode(encoded, validate=True)
    output = bytearray()
    position = 0
    while position < len(data):
        value = data[position]
        literal = value >> 6 != 3 or (
            position + 1 < len(data) and data[position + 1] >> 7 == 1
        )
        if literal:
            output.append(value)
            position += 1
            continue
        length = value & 31
        short_distance = value >> 5 == 6
        consumed = 2 if short_distance else 3
        if position + consumed > len(data):
            raise ValueError('Truncated LZUTF8 back-reference')
        distance = data[position + 1] if short_distance else (
            data[position + 1] << 8 | data[position + 2]
        )
        if not 0 < distance <= len(output):
            raise ValueError('Invalid LZUTF8 back-reference')
        start = len(output) - distance
        for offset in range(length):
            output.append(output[start + offset])
        position += consumed
    return json.loads(output.decode('utf-8'))


def decode_template(html):
    payloads = []
    for match in re.finditer(r'self\.__next_f\.push\((\[.*?\])\)</script>', html, re.S):
        record = json.loads(match.group(1))
        if len(record) > 1 and isinstance(record[1], str):
            payloads.append(record[1])
    payload = ''.join(payloads)
    marker = '"templateData":'
    position = payload.find(marker)
    if position < 0:
        raise ValueError('Missing template metadata in Flight data')
    metadata, _ = json.JSONDecoder().raw_decode(payload[position + len(marker):])
    reference = metadata['templateData']
    if not isinstance(reference, str) or not reference.startswith('$'):
        raise ValueError('Unsupported source template reference')
    match = re.search(r'(?:^|\n)' + re.escape(reference[1:]) + r':T([0-9a-f]+),', payload)
    if not match:
        raise ValueError('Missing compressed template text record')
    length = int(match.group(1), 16)
    nodes = decode_lzutf8(payload[match.end():match.end() + length])
    return metadata, nodes


def validate_graph(nodes):
    errors = []
    if 'ROOT' not in nodes:
        return ['Missing ROOT']
    for identity, node in nodes.items():
        references = node.get('nodes', []) + list(node.get('linkedNodes', {}).values())
        for child in references:
            if child not in nodes:
                errors.append(f'{identity} references missing child {child}')
            elif nodes[child].get('parent') != identity:
                errors.append(f'{child} has inconsistent parent')
        parent = node.get('parent')
        if parent and parent not in nodes:
            errors.append(f'{identity} references missing parent {parent}')
    visiting, visited = set(), set()

    def visit(identity):
        if identity in visiting:
            errors.append(f'Cycle at {identity}')
            return
        if identity in visited or identity not in nodes:
            return
        visiting.add(identity)
        node = nodes[identity]
        for child in node.get('nodes', []) + list(node.get('linkedNodes', {}).values()):
            visit(child)
        visiting.remove(identity)
        visited.add(identity)

    visit('ROOT')
    errors.extend(f'Unreachable node {identity}' for identity in nodes.keys() - visited)
    return errors


def media_urls(value):
    urls = set()
    if isinstance(value, dict):
        for child in value.values():
            urls.update(media_urls(child))
    elif isinstance(value, list):
        for child in value:
            urls.update(media_urls(child))
    elif isinstance(value, str):
        for match in MEDIA_PATTERN.finditer(value):
            url = match.group(0).rstrip(';},')
            parts = urlsplit(url)
            if re.search(r'\.(?:png|jpe?g|webp|gif|svg|avif|mp3|mp4|webm|woff2?|ttf|otf)$', parts.path, re.I):
                urls.add(url)
        if re.match(r'^(?:templates/|mp3/|assets/|resources/|uploads/)', value):
            urls.add('https://assets.cinelove.me/' + value)
    return urls


def crop_view(image_url, crop):
    if not re.fullmatch(r'-?\d+(?:\.\d+)?(?:,-?\d+(?:\.\d+)?){3}', crop):
        return None
    from PIL import Image
    image_path = PUBLIC / image_url.lstrip('/')
    if not image_path.is_file() or image_path.suffix == '.svg':
        return None
    with Image.open(image_path) as image:
        width, height = image.size
        mime = Image.MIME.get(image.format, 'image/png')
    x, y, crop_width, crop_height = map(float, crop.split(','))
    if crop_width <= 0 or crop_height <= 0:
        return None
    # A cache with the requested dimensions is already cropped; retain its
    # pixels instead of applying the source-image offset a second time.
    if (width, height) == (crop_width, crop_height):
        x = y = 0
    view_width, view_height = crop_width, crop_height
    if x >= 0 and y >= 0 and (x + crop_width > width or y + crop_height > height):
        x = y = 0
        view_width, view_height = width, height
    filename = sha256((image_url + crop).encode()).hexdigest()[:24] + '.svg'
    target = DESTINATION / 'crops' / filename
    target.parent.mkdir(parents=True, exist_ok=True)
    encoded = base64.b64encode(image_path.read_bytes()).decode('ascii')
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{crop_width}" height="{crop_height}" '
        f'viewBox="{x} {y} {view_width} {view_height}" preserveAspectRatio="xMidYMid slice"><image width="{width}" height="{height}" '
        f'preserveAspectRatio="none" href="data:{mime};base64,{encoded}"/></svg>'
    )
    if not target.is_file() or target.read_text(encoding='utf-8') != svg:
        target.write_text(svg, encoding='utf-8')
    return '/legacy/cinelove/config/crops/' + filename


def local_media(url, replacements, variants):
    url = re.sub(r'^https?://assets\.cinelove\.me/(?:url\()?((?:https?://).+)', r'\1', url).rstrip(')')
    parts = urlsplit(url)
    key = unquote(parts.path).lstrip('/')
    source_match = re.match(r'(templates/assets/[^/]+/[^/.]+)', key)
    canonical = source_match[1] if source_match else re.sub(r'\.[^./]+$', '', key)
    crop = parse_qs(parts.query).get('crop', [None])[0]
    invalid_crop = crop is not None and re.fullmatch(r'0(?:\.0+)?,0(?:\.0+)?,0(?:\.0+)?,0(?:\.0+)?', crop)
    if invalid_crop:
        crop = None
    replacement = replacements.get(canonical)
    if replacement:
        if crop:
            cropped_url = replacement.get('crops', {}).get(crop) or crop_view(replacement['url'], crop)
            return (cropped_url, 'source-crop-view') if cropped_url else (None, 'unresolved-crop')
        return replacement['url'], 'reviewed-image-registry'
    relative = Path('legacy/cinelove/_external') / parts.netloc / key
    if (PUBLIC / relative).is_file():
        local_url = '/' + relative.as_posix()
        if crop:
            cropped_url = crop_view(local_url, crop)
            return (cropped_url, 'source-crop-view') if cropped_url else (None, 'unresolved-crop')
        return local_url, 'invalid-source-crop-full-original' if invalid_crop else 'archived-original'
    identity = re.search(r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}', Path(key).name, re.I)
    if identity and identity[0].lower() in variants and not parts.query:
        return variants[identity[0].lower()], 'archived-source-variant'
    return None, 'unresolved'


def main():
    DESTINATION.mkdir(parents=True, exist_ok=True)
    REPORTS.mkdir(parents=True, exist_ok=True)
    provenance = {'originalArchive': ORIGINAL.name, 'originalSha256': fingerprint(ORIGINAL),
                  'supplementArchive': SUPPLEMENT.name, 'supplementSha256': fingerprint(SUPPLEMENT)}
    replacement_root = ROOT / 'THIEP_CUOI_ONL/frontend/src/features/invitation'
    replacements = {}
    for name in ['restoredTemplateAssets.json', 'cleanedTemplateAssets.json']:
        replacements.update(json.loads((replacement_root / name).read_text(encoding='utf-8')))
    index, asset_index = [], {}
    components, openings, continuous = Counter(), Counter(), Counter()
    comparisons, graph_errors = [], []
    prepared_templates = []
    node_total = 0
    font_file = DESTINATION / 'fonts.json'
    fonts = json.loads(font_file.read_text(encoding='utf-8')) if font_file.is_file() else []
    variants = {}
    external = PUBLIC / 'legacy/cinelove/_external'
    for path in sorted(external.rglob('*')):
        identity = re.match(r'([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})', path.name, re.I)
        if path.is_file() and identity and path.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp', '.jfif') and '.crop_' not in path.name:
            variants.setdefault(identity[1].lower(), '/' + path.relative_to(PUBLIC).as_posix())
    # Spill the nested22.8MB archive to disk instead of retaining another source
    # archive copy or extracting untrusted paths into the workspace.
    with zipfile.ZipFile(SUPPLEMENT) as outer, TemporaryFile() as temporary:
        member = 'CineLove_188_DaGiaiNen_KiemTra_Assets.zip'
        with outer.open(member) as source:
            shutil.copyfileobj(source, temporary, length=1024 * 1024)
        temporary.seek(0)
        with zipfile.ZipFile(temporary) as supplemental, zipfile.ZipFile(ORIGINAL) as original:
            paths = sorted(name for name in original.namelist() if re.fullmatch(
                r'cinelove\.me/template/[^/]+/preview\.html', name))
            for path in paths:
                slug = path.split('/')[-2]
                source_bytes = original.read(path)
                html = source_bytes.decode('utf-8')
                metadata, nodes = decode_template(html)
                supplemental_path = f'du_lieu_188/editable_json/{slug}.json'
                supplied = json.loads(supplemental.read(supplemental_path))
                if supplied != nodes:
                    raise ValueError(f'Supplemental JSON differs from original source for {slug}')
                errors = validate_graph(nodes)
                graph_errors.extend({'slug': slug, 'error': error} for error in errors)
                counts = Counter(node.get('type', {}).get('resolvedName', 'unknown') for node in nodes.values())
                components.update(counts)
                for node in nodes.values():
                    motion = node.get('props', {}).get('continuousAnimation', {})
                    if motion.get('type') not in (None, 'none'):
                        continuous[motion['type']] += 1
                opening = metadata.get('openingEffect') or {}
                opening_type = opening.get('type', 'none')
                openings[opening_type] += 1
                urls = sorted(media_urls(nodes) | media_urls(metadata) | media_urls(html))
                media = {}
                for url in urls:
                    local_url, status = local_media(url, replacements, variants)
                    if local_url:
                        media[url] = local_url
                    asset = asset_index.setdefault(url, {'sourceUrl': url, 'localUrl': local_url,
                                                        'status': status, 'templates': []})
                    asset['templates'].append(slug)
                source_hash = sha256(source_bytes).hexdigest()
                used_fonts = {str(node['props'].get('fontFamily', '')).split(',')[0].strip().strip('"\'').lower()
                              for node in nodes.values()}
                if opening.get('invitationFontFamily'):
                    used_fonts.add(str(opening['invitationFontFamily']).strip('"\'').lower())
                opening_fonts = {re.sub('[^a-z0-9]', '', value.lower()) for key, value in opening.items()
                                 if 'font' in key.lower() and isinstance(value, str)}
                normalized = {'schemaVersion': 1, 'slug': slug, 'rootId': 'ROOT', 'metadata': metadata,
                              'canvas': nodes['ROOT']['props'], 'nodes': nodes, 'assets': urls, 'media': media,
                              'fonts': [font for font in fonts if font['family'].lower() in used_fonts or font['family'] in html
                                        or re.sub('[^a-z0-9]', '', font['family'].lower()) in opening_fonts],
                              'provenance': {**provenance, 'sourceMember': path, 'sourceSha256': source_hash,
                                             'supplementMember': member + '/' + supplemental_path,
                                             'supplementMatches': True}}
                prepared_templates.append(normalized)
                index.append({'slug': slug, 'name': metadata.get('templateName', slug),
                              'nodeCount': len(nodes), 'components': dict(counts), 'openingType': opening_type,
                              'url': f'/legacy/cinelove/config/{slug}.json', 'sourceSha256': source_hash})
                comparisons.append({'slug': slug, 'nodes': len(nodes), 'supplementMatches': True})
                node_total += len(nodes)
    if len(index) != 188 or graph_errors:
        raise ValueError(f'Expected188 valid graphs, got {len(index)} with errors {graph_errors[:5]}')
    for template in prepared_templates:
        write_json(DESTINATION / f'{template["slug"]}.json', template)
    write_json(DESTINATION / 'index.json', {'schemaVersion': 1, 'templates': index})
    write_json(REPORTS / 'source-audit.json', {'templates': len(index), 'nodesIncludingRoots': node_total,
               'components': dict(components), 'openingTypes': dict(openings), 'continuousTypes': dict(continuous),
               'provenance': provenance, 'comparisons': comparisons, 'graphErrors': graph_errors})
    write_json(REPORTS / 'media-inventory.json', sorted(asset_index.values(), key=lambda asset: asset['sourceUrl']))
    font_report = REPORTS / 'font-recovery.json'
    font_gaps = json.loads(font_report.read_text(encoding='utf-8')).get('unresolvedFamilies', []) if font_report.is_file() else []
    write_json(REPORTS / 'source-gaps.json', {
        'unavailableMedia': [asset for asset in asset_index.values() if asset['status'] == 'unresolved'],
        'unavailableFontFamilies': font_gaps,
        'derivedMediaVariants': [asset for asset in asset_index.values() if asset['status'] == 'archived-source-variant'],
        'invalidCropRecoveries': [asset for asset in asset_index.values() if asset['status'] == 'invalid-source-crop-full-original'],
        'existingRecoveries': 'specs/005-template-footer-clean-images/image-source-recoveries.json',
    })
    print(json.dumps({'templates': len(index), 'nodes': node_total, 'componentTypes': len(components),
                      'continuousNodes': sum(continuous.values()), 'mediaUrls': len(asset_index),
                      'unresolvedMedia': sum(asset['status'] == 'unresolved' for asset in asset_index.values())}))


if __name__ == '__main__':
    main()
