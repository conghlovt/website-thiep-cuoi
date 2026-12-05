"""Verify cleanup invariants without changing application data or generated catalogs."""
from pathlib import Path
import hashlib
import json
import sys
from urllib.parse import unquote, urlsplit
from workspace_paths import resolve_recorded_path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'THIEP_CUOI_ONL'


def main():
    failures = []
    archive_root = ROOT / 'reference-assets/archives'
    manifest = json.loads((archive_root / 'manifest.json').read_text(encoding='utf-8'))
    operations = json.loads((ROOT / 'specs/004-repository-cleanup/operations.json').read_text(encoding='utf-8-sig'))
    archive_operations = {Path(op['destination']).name: op for op in operations
                          if op['action'] == 'move' and op['destination'].startswith('reference-assets/archives/')}
    for entry in manifest['files']:
        source = archive_root / entry['name']
        if not source.is_file():
            failures.append(f'Missing original archive: {entry["name"]}')
            continue
        digest = hashlib.sha256()
        with source.open('rb') as handle:
            for chunk in iter(lambda: handle.read(1024 * 1024), b''):
                digest.update(chunk)
        actual = digest.hexdigest()
        before = archive_operations.get(entry['name'], {})
        if source.stat().st_size != entry['bytes'] or actual != entry['sha256'] or actual != before.get('sha256'):
            failures.append(f'Archive checksum/size differs from pre-move record: {entry["name"]}')
    expected_archives = {'1cinelove.me.zip'} | {
        'cinelove.me-1794389573457.' + suffix for suffix in ('zip', 'z01', 'z02', 'z03')}
    if {entry['name'] for entry in manifest['files']} != expected_archives:
        failures.append('Original archive manifest must contain all five canonical CineLove archive files')
    catalog = json.loads((APP / 'fe/web/src/services/fullTemplateCatalog.json').read_text(encoding='utf-8'))
    for template in catalog:
        url = urlsplit(template['demoUrl'])
        if url.scheme or url.netloc:
            failures.append(f'Unexpected external demo URL: {template["id"]}')
            continue
        target = (APP / 'fe/web/public' / unquote(url.path).lstrip('/')).resolve()
        if not target.is_relative_to((APP / 'fe/web/public').resolve()) or not target.is_file():
            failures.append(f'Missing/invalid catalog demo: {template["id"]}')
    retired_path = APP / 'fe/web/src/services/retiredTemplateSlugs.json'
    retired = set(json.loads(retired_path.read_text(encoding='utf-8'))) if retired_path.exists() else set()
    expected_active = 188 - len(retired)
    if len(catalog) != expected_active:
        failures.append(f'Expected {expected_active} active templates, got {len(catalog)}')
    if any(template['originalSlug'] in retired for template in catalog):
        failures.append('Retired template remains in active catalog')
    backend_catalog = json.loads((APP / 'be/src/main/resources/data/fullTemplateCatalog.json').read_text(encoding='utf-8'))
    if backend_catalog != catalog:
        failures.append('Frontend and backend catalogs differ')
    for base in (APP / 'fe/web/src', APP / 'be/src'):
        for source in base.rglob('*'):
            if source.is_file() and source.suffix in ('.bak', '.old', '.tmp'):
                failures.append(f'Source backup remains: {source.relative_to(ROOT)}')
    for folder in ('fe/web/src/app/router', 'fe/web/src/features', 'be/src/main/java/vn/thiepcuoi',
                   'be/src/main/resources/db/migration', 'tests/layout-qa', 'docs'):
        if not (APP / folder).is_dir():
            failures.append(f'Missing documented application directory: {folder}')
    for op in operations:
        if (ROOT / op['source']).exists():
            failures.append(f'Old cleanup path remains: {op["source"]}')
        if op['action'] == 'move' and not resolve_recorded_path(op['destination']).exists():
            failures.append(f'Moved path missing: {op["destination"]}')
    result = {'archives': len(manifest['files']), 'catalogDemos': len(catalog),
              'catalogsEqual': backend_catalog == catalog, 'failures': failures}
    print(json.dumps(result, indent=2))
    return bool(failures)


if __name__ == '__main__':
    sys.exit(main())
