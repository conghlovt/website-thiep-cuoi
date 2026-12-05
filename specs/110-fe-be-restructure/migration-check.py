"""Snapshot/verify relocation without changing source or runtime assets."""
from pathlib import Path
import hashlib
import json
import os
import sys

ROOT = Path(__file__).resolve().parents[2]
APP = ROOT / 'THIEP_CUOI_ONL'
HERE = Path(__file__).resolve().parent
MOVES = {'frontend': 'fe/web', 'frontend-admin': 'fe/admin', 'backend': 'be'}
EXCLUDE = {'node_modules', 'dist', 'target', '.git', '__pycache__'}


def long_path(path):
    return '\\\\?\\' + str(path.resolve()) if os.name == 'nt' else str(path)


def inventory(moved):
    result = {}
    for old, new in MOVES.items():
        base = long_path(APP / (new if moved else old))
        for folder, directories, files in os.walk(base):
            directories[:] = sorted(d for d in directories if d not in EXCLUDE)
            for name in sorted(files):
                source = os.path.join(folder, name)
                relative = os.path.relpath(source, base).replace('\\', '/')
                digest = hashlib.sha256()
                with open(source, 'rb') as stream:
                    for chunk in iter(lambda: stream.read(1024 * 1024), b''):
                        digest.update(chunk)
                result[f'{old}/{relative}'] = {'bytes': os.stat(source).st_size, 'sha256': digest.hexdigest()}
    return result


if __name__ == '__main__':
    moved = '--after' in sys.argv
    snapshot = inventory(moved)
    destination = HERE / ('inventory-after.json' if moved else 'inventory-before.json')
    destination.write_text(json.dumps(snapshot, indent=2), encoding='utf-8')
    summary = {'files': len(snapshot), 'bytes': sum(v['bytes'] for v in snapshot.values())}
    if moved:
        before = json.loads((HERE / 'inventory-before.json').read_text(encoding='utf-8'))
        summary.update(missing=sorted(before.keys() - snapshot.keys()), added=sorted(snapshot.keys() - before.keys()),
                       changed=sorted(k for k in before.keys() & snapshot.keys() if before[k] != snapshot[k]))
        (HERE / 'migration-result.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
    print(json.dumps(summary, indent=2))
    if moved and summary['missing']:
        sys.exit(1)
