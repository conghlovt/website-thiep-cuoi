"""Verify cleanup invariants without changing application data or generated catalogs."""
from pathlib import Path
import argparse
import hashlib
import json
import sys
from urllib.parse import unquote, urlsplit
from workspace_paths import resolve_recorded_path

ROOT = Path(__file__).resolve().parents[1]


def catalog_demo_path(public_root, pathname):
    """Resolve Lovea's public namespace to preserved source assets, within public/."""
    decoded = unquote(pathname)
    prefix = '/templates/lovea/'
    if decoded.startswith(prefix):
        relative = decoded[len(prefix):]
        if ('\\' in relative or any(ord(character) < 32 or ord(character) == 127 for character in relative)
                or any(segment in ('.', '..') for segment in relative.split('/'))):
            return None
        if '/' not in relative and relative != 'preview.html' and relative.endswith('.html') and len(relative) > 5:
            slug = relative[:-5]
            if slug in ('.', '..'):
                return None
            relative = slug + '/preview.html'
        decoded = '/legacy/cinelove/cinelove.me/template/' + relative
    target = (public_root / decoded.lstrip('/')).resolve()
    return target if target.is_relative_to(public_root.resolve()) else None


def file_digest(source):
    digest = hashlib.sha256()
    with source.open('rb') as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def historical_policy(root, operations, canonical_archives, failures):
    """Optional history must match an exact recorded move, never an active archive."""
    path = root / 'reference-assets/retention-policy.json'
    try:
        policy = json.loads(path.read_text(encoding='utf-8'))
        if not isinstance(policy, dict) or policy.get('schemaVersion') != 1 or not isinstance(policy.get('historicalArtifacts'), list):
            raise ValueError('Unsupported retention policy schema')
        moves = {op['destination']: op for op in operations if op['action'] == 'move'}
        result = {}
        for entry in policy['historicalArtifacts']:
            if not isinstance(entry, dict) or not isinstance(entry.get('destination'), str):
                raise ValueError('Historical artifact must declare a destination')
            destination = entry['destination']
            move = moves.get(destination)
            if destination in result or not move or any(entry.get(key) != move.get(key) for key in ('source', 'sha256')):
                raise ValueError(f'Retention policy does not match an exact historical move: {destination}')
            if destination in canonical_archives:
                raise ValueError(f'Canonical archive cannot be optional history: {destination}')
            if any(not isinstance(entry.get(key), str) or not entry[key].strip() for key in ('reason', 'evidence')):
                raise ValueError(f'Retention policy needs reason and evidence: {destination}')
            result[destination] = entry
        return result
    except (OSError, ValueError, KeyError, TypeError) as invalid:
        failures.append(f'Invalid retention policy: {invalid}')
        return {}


def verify_workspace(root=ROOT, *, strict_history=False, path_resolver=resolve_recorded_path):
    root = Path(root).resolve()
    app = root / 'THIEP_CUOI_ONL'
    failures = []
    warnings = []
    history = []
    archive_root = root / 'reference-assets/archives'
    manifest = json.loads((archive_root / 'manifest.json').read_text(encoding='utf-8'))
    operations = json.loads((root / 'specs/004-repository-cleanup/operations.json').read_text(encoding='utf-8-sig'))
    canonical_archives = {'reference-assets/archives/' + entry['name'] for entry in manifest['files']}
    optional_history = historical_policy(root, operations, canonical_archives, failures)
    archive_operations = {Path(op['destination']).name: op for op in operations
                          if op['action'] == 'move' and op['destination'].startswith('reference-assets/archives/')}
    for entry in manifest['files']:
        source = archive_root / entry['name']
        if not source.is_file():
            failures.append(f'Missing original archive: {entry["name"]}')
            continue
        actual = file_digest(source)
        before = archive_operations.get(entry['name'], {})
        if source.stat().st_size != entry['bytes'] or actual != entry['sha256'] or actual != before.get('sha256'):
            failures.append(f'Archive checksum/size differs from pre-move record: {entry["name"]}')
    expected_archives = {'1cinelove.me.zip'} | {
        'cinelove.me-1794389573457.' + suffix for suffix in ('zip', 'z01', 'z02', 'z03')}
    if {entry['name'] for entry in manifest['files']} != expected_archives:
        failures.append('Original archive manifest must contain all five canonical CineLove archive files')
    catalog = json.loads((app / 'fe/web/src/services/fullTemplateCatalog.json').read_text(encoding='utf-8'))
    for template in catalog:
        url = urlsplit(template['demoUrl'])
        if url.scheme or url.netloc:
            failures.append(f'Unexpected external demo URL: {template["id"]}')
            continue
        target = catalog_demo_path(app / 'fe/web/public', url.path)
        if target is None or not target.is_file():
            failures.append(f'Missing/invalid catalog demo: {template["id"]}')
    retired_path = app / 'fe/web/src/services/retiredTemplateSlugs.json'
    retired = set(json.loads(retired_path.read_text(encoding='utf-8'))) if retired_path.exists() else set()
    expected_active = 188 - len(retired)
    if len(catalog) != expected_active:
        failures.append(f'Expected {expected_active} active templates, got {len(catalog)}')
    if any(template['originalSlug'] in retired for template in catalog):
        failures.append('Retired template remains in active catalog')
    backend_catalog = json.loads((app / 'be/src/main/resources/data/fullTemplateCatalog.json').read_text(encoding='utf-8'))
    if backend_catalog != catalog:
        failures.append('Frontend and backend catalogs differ')
    for base in (app / 'fe/web/src', app / 'be/src'):
        for source in base.rglob('*'):
            if source.is_file() and source.suffix in ('.bak', '.old', '.tmp'):
                failures.append(f'Source backup remains: {source.relative_to(root)}')
    for folder in ('fe/web/src/app/router', 'fe/web/src/features', 'be/src/main/java/vn/thiepcuoi',
                   'be/src/main/resources/db/migration', 'tests/layout-qa', 'docs'):
        if not (app / folder).is_dir():
            failures.append(f'Missing documented application directory: {folder}')
    for op in operations:
        if (root / op['source']).exists():
            failures.append(f'Old cleanup path remains: {op["source"]}')
        if op['action'] != 'move':
            continue
        destination = op['destination']
        target = path_resolver(destination).resolve()
        if not target.is_relative_to(root):
            failures.append(f'Moved path escapes the workspace: {destination}')
            continue
        if destination not in optional_history:
            if not target.exists():
                failures.append(f'Moved path missing: {destination}')
            continue

        available = target.exists()
        history.append({'destination': destination, 'available': available,
                        'reason': optional_history[destination]['reason'],
                        'evidence': optional_history[destination]['evidence']})
        if not available:
            message = f'Historical artifact unavailable: {destination}'
            warnings.append(message)
            if strict_history:
                failures.append(f'Moved path missing: {destination}')
        elif op.get('sha256') and (not target.is_file() or
                target.stat().st_size != op['bytes'] or file_digest(target) != op['sha256']):
            failures.append(f'Historical artifact checksum/size differs from pre-move record: {destination}')
        elif not op.get('sha256') and not target.is_dir():
            failures.append(f'Historical directory is not a directory: {destination}')
    result = {'archives': len(manifest['files']), 'catalogDemos': len(catalog),
              'catalogsEqual': backend_catalog == catalog, 'strictHistory': strict_history,
              'historicalArtifacts': history, 'warnings': warnings, 'failures': failures}
    return result


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--strict-history', action='store_true',
                        help='Also require original historical investigation evidence that is no longer active.')
    args = parser.parse_args(argv)
    result = verify_workspace(strict_history=args.strict_history)
    print(json.dumps(result, indent=2))
    return bool(result['failures'])


if __name__ == '__main__':
    sys.exit(main())
