"""Restore original image registries without deleting retouched alternatives."""
from pathlib import Path
from workspace_paths import resolve_recorded_path
import hashlib
import importlib.util
import json
import re
import shutil
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parents[1]
FEATURE = ROOT / 'specs/005-template-footer-clean-images'
PUBLIC = ROOT / 'THIEP_CUOI_ONL/fe/web/public'
REGISTRY = ROOT / 'THIEP_CUOI_ONL/fe/web/src/features/invitation'
POLICY = REGISTRY / 'templateImagePolicy.json'


def restore_originals():
    spec = importlib.util.spec_from_file_location('image_manifest', ROOT / 'scripts/build-clean-image-manifest.py')
    helper = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(helper)
    refs = helper.index_crop_references(json.loads((FEATURE / 'remote-photo-refs.json').read_text(encoding='utf-8')))
    records = json.loads((FEATURE / 'restored-image-sources.json').read_text(encoding='utf-8'))
    candidates = json.loads((FEATURE / 'asset-candidates.json').read_text(encoding='utf-8'))
    restored, aliases, verified, derived_aliases = {}, {}, [], []

    def publish(source, destination, digest):
        data = source.read_bytes()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f'Original checksum mismatch: {source}')
        if not destination.is_file() or destination.read_bytes() != data:
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, destination)
        verified.append({'url': '/' + destination.relative_to(PUBLIC).as_posix(), 'sha256': digest})
        return verified[-1]['url']

    for record in records:
        if record['status'] == 'unavailable':
            continue
        url = publish(resolve_recorded_path(record['original']), PUBLIC / record['url'].lstrip('/'), record['sha256'])
        key = re.sub(r'\.[^/.]+$', '', record['path'])
        restored[key] = helper.make_views(key, url, record['size'], record['urls'])

    for candidate in candidates:
        source = ROOT / candidate['path']
        if not source.is_file():
            # An old resized envelope cache was removed during repository cleanup.
            # Recreate its view from the full original, retaining the source crop.
            replacement = None
            for alias in candidate.get('aliases', []):
                key = re.sub(r'\.[^/.]+$', '', urlsplit(alias).path.lstrip('/'))
                original = restored.get(key)
                if original:
                    crop = parse_qs(urlsplit(alias).query).get('crop', [None])[0]
                    if crop and crop not in original['crops']:
                        from PIL import Image
                        with Image.open(PUBLIC / original['url'].lstrip('/')) as image:
                            dimensions = image.size
                        original['crops'].update(helper.make_views(key, original['url'], dimensions, [alias])['crops'])
                    replacement = {'url': original['crops'][crop] if crop else original['url'], 'crops': {}}
                    break
            if not replacement:
                raise FileNotFoundError(source)
            for alias in candidate['aliases']:
                aliases[alias] = replacement
            derived_aliases.append({'missingResizedCache': candidate['path'], 'originalView': replacement['url']})
            continue
        if source.is_relative_to(PUBLIC):
            destination = source
        else:
            destination = PUBLIC / 'legacy/cinelove/originals' / (candidate['sha256'][:24] + source.suffix)
        url = publish(source, destination, candidate['sha256'])
        match = re.search(r'(templates/assets/[^/]+/[^/.]+)', source.as_posix())
        key = candidate.get('sourceKey') or (match[1] if match else None)
        if key and key not in restored:
            restored[key] = helper.make_views(key, url, candidate['size'], refs)
        for alias in candidate.get('aliases', []):
            aliases[alias] = {'url': url, 'crops': {}}

    # Retain previously documented missing-source repairs; these are not watermark edits.
    for recovery in json.loads((FEATURE / 'image-source-recoveries.json').read_text(encoding='utf-8')):
        replacement = restored.get(recovery.get('replacementKey'))
        restored[recovery['sourceKey']] = replacement or helper.make_views(
            recovery['sourceKey'], recovery['url'], recovery['size'], refs)

    # Saved editor documents may still contain a previous retouched local URL.
    # Resolve those URLs back to originals as well, including their crop views.
    originals_by_hash = {item['sha256']: item['url'] for item in verified}
    retouched = {}
    for item in json.loads((FEATURE / 'ai-results.json').read_text(encoding='utf-8-sig')):
        if item['sourceSha256'] in originals_by_hash:
            retouched[item['cleanedUrl']] = originals_by_hash[item['sourceSha256']]
    for line in (FEATURE / 'local-inpainting-results.jsonl').read_text(encoding='utf-8').splitlines():
        item = json.loads(line)
        if item.get('url') and item.get('sha256') in originals_by_hash:
            retouched[item['url']] = originals_by_hash[item['sha256']]
    for old_url, original_url in retouched.items():
        aliases[old_url] = {'url': original_url, 'crops': {}}
        old_path = PUBLIC / old_url.lstrip('/')
        for crop_path in old_path.parent.glob(old_path.stem + '-crop-*.svg'):
            crop = crop_path.stem.split('-crop-', 1)[1].replace('_', ',')
            from PIL import Image
            with Image.open(PUBLIC / original_url.lstrip('/')) as image:
                dimensions = image.size
            view = helper.make_views('original', original_url, dimensions,
                                     ['https://assets.cinelove.me/original.jpg?crop=' + crop])
            aliases['/' + crop_path.relative_to(PUBLIC).as_posix()] = {'url': view['crops'][crop], 'crops': {}}

    for name, value in [('restoredTemplateAssets.json', restored),
                        ('cleanedTemplateAssets.json', {**restored, **aliases})]:
        (REGISTRY / name).write_text(json.dumps(value, indent=2) + '\n', encoding='utf-8')
    helper.publish_catalog_images({**restored, **aliases})
    (FEATURE / 'local-publication.json').write_text('[]\n', encoding='utf-8')
    report = {'mode': 'originals', 'verifiedOriginalFiles': len(verified),
              'sourceMappings': len(restored), 'archiveAliases': len(aliases),
              'activeRetouchedImages': 0, 'verified': verified,
              'derivedAliasesFromOriginal': derived_aliases,
              'note': 'Original embedded watermarks retained. Prior missing-source recoveries retained.'}
    (FEATURE / 'original-image-restoration.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({key: value for key, value in report.items() if key != 'verified'}))


if __name__ == '__main__':
    POLICY.write_text('{"mode":"originals","reason":"User requested restoration of all original images after retouching damage."}\n', encoding='utf-8')
    restore_originals()
