"""Publish reviewed image_gen results; only metadata/SVG framing, no raster editing."""
from pathlib import Path
from workspace_paths import resolve_recorded_path
from urllib.parse import urlsplit, parse_qs
import base64
import hashlib
import json
import re
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
FEATURE = ROOT / 'specs/005-template-footer-clean-images'
PUBLIC = ROOT / 'THIEP_CUOI_ONL/fe/web/public'


def index_crop_references(references):
    indexed = {}
    for reference in references:
        key = re.sub(r'\.[^/.]+$', '', urlsplit(reference).path.lstrip('/'))
        indexed.setdefault(key, []).append(reference)
    return indexed


def publish_catalog_images(manifest):
    registry = ROOT / 'THIEP_CUOI_ONL/fe/web/src/services'
    catalog = json.loads((registry / 'fullTemplateCatalog.json').read_text(encoding='utf-8'))
    images = {}
    for template in catalog:
        for field in ('thumbnailUrl', 'showcaseUrl'):
            url = template[field]
            decoded = url.replace('&amp;', '&')
            replacement = manifest.get(decoded)
            resolved = replacement['url'] if replacement else url
            if not replacement:
                match = re.search(r'(?:assets|img|cdn)\.cinelove\.me/((?:templates/assets|uploads)/[^/?#]+/[^/?#.]+)', decoded, re.I)
                replacement = manifest.get(match[1]) if match else None
                if replacement:
                    crop = re.search(r'[?&]crop=([\d.,-]+)', decoded)
                    encoded_crop = re.search(r'\.crop_([\d_]+)_', decoded, re.I)
                    crop = crop[1] if crop else encoded_crop[1].replace('_', ',') if encoded_crop else None
                    resolved = replacement['crops'].get(crop, url) if crop else replacement['url']
            if resolved != url:
                images[url] = resolved
    (registry / 'catalogImageUrls.json').write_text(json.dumps(images, sort_keys=True, separators=(',', ':')) + '\n', encoding='utf-8')


def make_views(key, image_url, dimensions, references):
    image_path = PUBLIC / image_url.lstrip('/')
    width, height = dimensions
    crops = {}
    for reference in references.get(key, []) if isinstance(references, dict) else references:
        if key != re.sub(r'\.[^/.]+$', '', urlsplit(reference).path.lstrip('/')):
            continue
        crop = parse_qs(urlsplit(reference).query).get('crop', [None])[0]
        if not crop or crop in crops:
            continue
        if not re.fullmatch(r'-?\d+(?:\.\d+)?(?:,-?\d+(?:\.\d+)?){3}', crop):
            raise ValueError(f'Invalid source crop {crop}')
        x, y, crop_width, crop_height = map(float, crop.split(','))
        assert crop_width > 0 and crop_height > 0
        # Some archived caches already contain the requested crop. Applying
        # the original offset again puts their pixels outside the SVG viewport.
        if (width, height) == (crop_width, crop_height):
            x = y = 0
        view_width, view_height = crop_width, crop_height
        # Some recovered caches contain a different pre-cropped variant and
        # cannot satisfy the old source rectangle. Keep all available pixels
        # in the viewport instead of cutting off heads or rendering blank space.
        if x >= 0 and y >= 0 and (x + crop_width > width or y + crop_height > height):
            x = y = 0
            view_width, view_height = width, height
        # A code-native crop view preserves the source geometry without raster edits.
        mime = Image.MIME.get(Image.open(image_path).format, 'image/png')
        encoded = base64.b64encode(image_path.read_bytes()).decode('ascii')
        filename = image_path.stem + '-crop-' + crop.replace(',', '_') + '.svg'
        target = image_path.parent / filename
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{crop_width}" height="{crop_height}" '
               f'viewBox="{x} {y} {view_width} {view_height}" preserveAspectRatio="xMidYMid slice">'
               f'<image width="{width}" height="{height}" preserveAspectRatio="none" '
               f'href="data:{mime};base64,{encoded}"/></svg>')
        if not target.is_file() or target.read_text(encoding='utf-8') != svg:
            target.write_text(svg, encoding='utf-8')
        crops[crop] = image_url.rsplit('/', 1)[0] + '/' + filename
    return {'url': image_url, 'crops': crops}


def apply_original_source_repairs(manifest, restored, policy):
    keys = set(policy.get('originalSourceKeys', []))
    if not keys:
        return
    records = json.loads((FEATURE / 'restored-image-sources.json').read_text(encoding='utf-8'))
    candidates = json.loads((FEATURE / 'asset-candidates.json').read_text(encoding='utf-8'))
    protected = {}
    evidence = []
    for record in records:
        key = re.sub(r'\.[^/.]+$', '', record['path'])
        if key not in keys or key not in restored:
            continue
        original = restored[key]
        target = PUBLIC / original['url'].lstrip('/')
        assert hashlib.sha256(target.read_bytes()).hexdigest() == record['sha256'], target
        prior = manifest.get(key)
        if prior:
            manifest[prior['url']] = {'url': original['url'], 'crops': {}}
            for crop, url in prior['crops'].items():
                if crop not in original['crops']:
                    original['crops'].update(make_views(key, original['url'], record['size'],
                        ['https://assets.cinelove.me/' + key + '.jpg?crop=' + crop])['crops'])
                manifest[url] = {'url': original['crops'][crop], 'crops': {}}
        manifest[key] = original
        for alias in list(manifest):
            if alias == key or not re.search(re.escape(key) + r'(?:[.?/#]|$)', alias):
                continue
            crop_match = re.search(r'[?&]crop=([\d.,-]+)', alias)
            encoded_crop = re.search(r'\.crop_([\d_]+)_', alias, re.I)
            crop = crop_match[1] if crop_match else encoded_crop[1].replace('_', ',') if encoded_crop else None
            if crop and crop not in original['crops']:
                original['crops'].update(make_views(key, original['url'], record['size'],
                    ['https://assets.cinelove.me/' + key + '.jpg?crop=' + crop])['crops'])
            manifest[alias] = {'url': original['crops'][crop] if crop else original['url'], 'crops': {}}
        for candidate in candidates:
            aliases = candidate.get('aliases', [])
            reference = next((alias for alias in aliases if key in alias), None)
            if not reference:
                continue
            crop = parse_qs(urlsplit(reference).query).get('crop', [None])[0]
            if crop and crop not in original['crops']:
                original['crops'].update(make_views(key, original['url'], record['size'], [reference])['crops'])
            for alias in aliases:
                manifest[alias] = {'url': original['crops'][crop] if crop else original['url'], 'crops': {}}
        protected[record['sha256']] = original
        evidence.append({'sourceKey': key, 'url': original['url'], 'sha256': record['sha256']})
    assert {record['sourceKey'] for record in evidence} == keys, 'Protected original not available'
    for filename in ['ai-results.json', 'local-inpainting-results.jsonl']:
        file = FEATURE / filename
        items = json.loads(file.read_text(encoding='utf-8-sig')) if file.suffix == '.json' else (
            json.loads(line) for line in file.read_text(encoding='utf-8').splitlines())
        for item in items:
            original = protected.get(item.get('sourceSha256') or item.get('sha256'))
            url = item.get('cleanedUrl') or item.get('url')
            if original and url:
                manifest[url] = {'url': original['url'], 'crops': {}}
    report = ROOT / 'specs/010-c42-seven-repairs/original-image-verification.json'
    report.parent.mkdir(parents=True, exist_ok=True)
    report.write_text(json.dumps(evidence, indent=2) + '\n', encoding='utf-8')


def apply_reviewed_photo_repairs(manifest, restored, policy):
    files = []
    if policy.get('reviewedPhotoRepairsFile'):
        files.append(policy['reviewedPhotoRepairsFile'])
    files.extend(policy.get('additionalReviewedPhotoRepairsFiles', []))
    if not files:
        return
    approved = []
    for filename in files:
        approved.extend(json.loads((ROOT / filename).read_text(encoding='utf-8')))
    records = {re.sub(r'\.[^/.]+$', '', item['path']): item for item in
               json.loads((FEATURE / 'restored-image-sources.json').read_text(encoding='utf-8'))
               if item.get('sha256')}
    references = index_crop_references(json.loads((FEATURE / 'remote-photo-refs.json').read_text(encoding='utf-8')))
    old_outputs = json.loads((FEATURE / 'ai-results.json').read_text(encoding='utf-8-sig'))
    old_outputs += [json.loads(line) for line in (FEATURE / 'local-inpainting-results.jsonl').read_text(encoding='utf-8').splitlines()]
    candidates = json.loads((FEATURE / 'asset-candidates.json').read_text(encoding='utf-8'))
    for item in approved:
        key = item['sourceKey']
        record = records.get(key)
        if not record and item.get('sourcePath'):
            src_file = PUBLIC / item['sourcePath'].lstrip('/')
            if src_file.is_file():
                from PIL import Image
                with Image.open(src_file) as im:
                    sz = list(im.size)
                record = {
                    'path': key,
                    'url': item['sourcePath'],
                    'sha256': hashlib.sha256(src_file.read_bytes()).hexdigest(),
                    'size': sz,
                }
                records[key] = record
                if key not in restored:
                    restored[key] = make_views(key, item['sourcePath'], sz, references)
        assert item['review'] == 'accepted' and item['sourceSha256'] == record['sha256']
        target = (PUBLIC / item['url'].lstrip('/')).resolve()
        assert target.is_relative_to(PUBLIC.resolve()) and target.is_file()
        assert hashlib.sha256(target.read_bytes()).hexdigest() == item['outputSha256']
        value = make_views(key, item['url'], record['size'], references)
        previous = manifest.get(key, restored[key])
        substitutions = {previous['url']: value['url'], restored[key]['url']: value['url']}

        def crop_url(crop):
            if crop not in value['crops']:
                value['crops'].update(make_views(key, item['url'], record['size'],
                    ['https://assets.cinelove.me/' + key + '.jpg?crop=' + crop])['crops'])
            return value['crops'][crop]

        for prior in (previous, restored[key]):
            for crop, url in prior['crops'].items():
                substitutions[url] = crop_url(crop)
        for alias, prior in list(manifest.items()):
            if re.search(re.escape(key) + r'(?:[.?/#]|$)', alias):
                crop_match = re.search(r'[?&]crop=([\d.,-]+)', alias)
                encoded_crop = re.search(r'\.crop_([\d_]+)_', alias, re.I)
                crop = crop_match[1] if crop_match else encoded_crop[1].replace('_', ',') if encoded_crop else None
                manifest[alias] = {'url': crop_url(crop) if crop else value['url'], 'crops': {}}
            elif prior['url'] in substitutions:
                manifest[alias] = {'url': substitutions[prior['url']], 'crops': {}}
        for url, replacement in substitutions.items():
            manifest[url] = {'url': replacement, 'crops': {}}
        for prior in old_outputs:
            if (prior.get('sourceSha256') or prior.get('sha256')) != item['sourceSha256']:
                continue
            url = prior.get('cleanedUrl') or prior.get('url')
            if not url:
                continue
            manifest[url] = {'url': value['url'], 'crops': {}}
            path = PUBLIC / url.lstrip('/')
            for view in path.parent.glob(path.stem + '-crop-*.svg'):
                crop = view.stem.split('-crop-', 1)[1].replace('_', ',')
                manifest['/' + view.relative_to(PUBLIC).as_posix()] = {'url': crop_url(crop), 'crops': {}}
        for candidate in candidates:
            aliases = candidate.get('aliases', [])
            reference = next((alias for alias in aliases if key in alias), None)
            if reference:
                crop = parse_qs(urlsplit(reference).query).get('crop', [None])[0]
                for alias in aliases:
                    manifest[alias] = {'url': crop_url(crop) if crop else value['url'], 'crops': {}}
        manifest[key] = value


def main():
    policy_path = ROOT / 'THIEP_CUOI_ONL/fe/web/src/features/invitation/templateImagePolicy.json'
    if policy_path.is_file() and json.loads(policy_path.read_text(encoding='utf-8')).get('mode') == 'originals':
        import importlib.util
        spec = importlib.util.spec_from_file_location('original_images', ROOT / 'scripts/restore-original-image-manifest.py')
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        module.restore_originals()
        return
    results = json.loads((FEATURE / 'ai-results.json').read_text(encoding='utf-8-sig'))
    candidates = json.loads((FEATURE / 'asset-candidates.json').read_text(encoding='utf-8'))
    remote_refs = index_crop_references(json.loads((FEATURE / 'remote-photo-refs.json').read_text(encoding='utf-8')))
    restored = {}
    restore_records = FEATURE / 'restored-image-sources.json'
    if restore_records.is_file():
        for source in json.loads(restore_records.read_text(encoding='utf-8')):
            if source['status'] == 'unavailable':
                continue
            key = re.sub(r'\.[^/.]+$', '', source['path'])
            restored[key] = make_views(key, source['url'], source['size'], source['urls'])
    manifest = {}
    for item in results:
        if not item.get('review', '').startswith('visually'):
            continue
        source = resolve_recorded_path(item['source'])
        if not source.is_file():
            continue
        assert hashlib.sha256(source.read_bytes()).hexdigest() == item['sourceSha256'], source
        candidate = candidates[item['candidateId']]
        if candidate.get('aliases'):
            if not (PUBLIC / item['cleanedUrl'].lstrip('/')).is_file():
                continue
            for alias in candidate['aliases']:
                manifest[alias] = {'url': item['cleanedUrl'], 'crops': {}}
            continue
        match = re.search(r'(templates/assets/[^/]+/[^/.]+)', str(source).replace('\\', '/'))
        key = candidate.get('sourceKey') or (match.group(1) if match else None)
        if not key:
            continue
        cleaned = PUBLIC / item['cleanedUrl'].lstrip('/')
        if not cleaned.is_file():
            continue
        manifest[key] = make_views(key, item['cleanedUrl'], candidate['size'], remote_refs)
    # Local inpainting supersedes generated variants only after independent OCR
    # validation and exact outside-mask/alpha checks.
    by_hash = {}
    if restore_records.is_file():
        for source in json.loads(restore_records.read_text(encoding='utf-8')):
            if source['status'] != 'unavailable':
                by_hash.setdefault(source['sha256'], []).append({'key': re.sub(r'\.[^/.]+$', '', source['path'])})
    for candidate in candidates:
        match = re.search(r'(templates/assets/[^/]+/[^/.]+)', candidate['path'].replace('\\', '/'))
        key = candidate.get('sourceKey') or (match.group(1) if match else None)
        by_hash.setdefault(candidate['sha256'], []).append({'key': key, 'aliases': candidate.get('aliases', [])})
    ext_root = PUBLIC / 'legacy/cinelove/_external'
    if ext_root.is_dir():
        for ext_file in ext_root.rglob('*'):
            if not ext_file.is_file() or ext_file.suffix.lower() not in ('.png', '.jpg', '.jpeg', '.webp', '.jfif'):
                continue
            sp = ext_file.relative_to(PUBLIC / 'legacy/cinelove').as_posix()
            if any(skip in sp for skip in ('long_thumbnail', 'cinelove-template-thumbnail', 'featured_thumbnail')):
                continue
            digest = hashlib.sha256(ext_file.read_bytes()).hexdigest()
            rel = re.sub(r'^_external/[^/]+/', '', sp)
            canonical = re.match(r'(templates/assets/[^/]+/[^/.]+)', rel)
            key = canonical.group(1) if canonical else re.sub(r'\.[^/.]+$', '', rel)
            aliases = ['/legacy/cinelove/' + sp, 'https://' + sp[len('_external/'):]]
            by_hash.setdefault(digest, []).append({'key': key, 'aliases': aliases})
    local_file = FEATURE / 'local-inpainting-results.jsonl'
    qc_file = FEATURE / 'local-inpainting-residuals.jsonl'
    local = {}
    if local_file.is_file():
        for line in local_file.read_text(encoding='utf-8').splitlines():
            try:
                item = json.loads(line)
            except ValueError:
                continue
            if item.get('version', 0) >= 8 and item['status'] == 'processed':
                local[item['sha256']] = item
    qc = {}
    if qc_file.is_file():
        for line in qc_file.read_text(encoding='utf-8').splitlines():
            try:
                item = json.loads(line)
            except ValueError:
                continue
            qc[item['outputSha256']] = item
    published = []
    for digest, item in local.items():
        target = PUBLIC / item['url'].lstrip('/')
        output_hash = hashlib.sha256(target.read_bytes()).hexdigest()
        review = qc.get(output_hash)
        if not review or review.get('watermark') is not False or review.get('error'):
            continue
        assert item['outsideMaskExact'] and item['alphaExact']
        for source in by_hash.get(digest, []):
            if source.get('key'):
                manifest[source['key']] = make_views(source['key'], item['url'], item['size'], remote_refs)
            for alias in source.get('aliases', []):
                manifest[alias] = {'url': item['url'], 'crops': {}}
        published.append({'sourceSha256': digest, 'outputSha256': output_hash, 'url': item['url']})
    recoveries_file = FEATURE / 'image-source-recoveries.json'
    if recoveries_file.is_file():
        for recovery in json.loads(recoveries_file.read_text(encoding='utf-8')):
            replacement = recovery.get('replacementKey')
            value = manifest.get(replacement) or restored.get(replacement) if replacement else None
            if not value:
                value = make_views(recovery['sourceKey'], recovery['url'], recovery['size'], remote_refs)
            restored[recovery['sourceKey']] = value
            if replacement and replacement in manifest:
                manifest[recovery['sourceKey']] = manifest[replacement]
    restored_output = ROOT / 'THIEP_CUOI_ONL/fe/web/src/features/invitation/restoredTemplateAssets.json'
    policy = json.loads(policy_path.read_text(encoding='utf-8')) if policy_path.is_file() else {}
    apply_original_source_repairs(manifest, restored, policy)
    apply_reviewed_photo_repairs(manifest, restored, policy)
    restored_output.write_text(json.dumps(restored, indent=2) + '\n', encoding='utf-8')
    (FEATURE / 'local-publication.json').write_text(json.dumps(published, indent=2) + '\n', encoding='utf-8')
    output = ROOT / 'THIEP_CUOI_ONL/fe/web/src/features/invitation/cleanedTemplateAssets.json'
    output.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
    publish_catalog_images({**restored, **manifest})
    print(f'Published {len(manifest)} reviewed image mappings ({len(published)} local AI outputs), {len(restored)} restored/recovered sources, {sum(len(x["crops"]) for x in manifest.values())} cleaned crop views')


if __name__ == '__main__':
    main()
