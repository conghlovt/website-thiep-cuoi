"""Read-only inventory; generated profiles are candidates, never implicit delete targets."""
from pathlib import Path
import json
import os

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
SKIP = {'.git', 'node_modules', 'public', 'data_pg5433', 'uploads', 'reference-assets',
        'spec-kit', '.agents', '.codex', '.gemini', 'target', 'dist'}


def measure(directory):
    count = size = 0
    largest = []
    for folder, dirs, files in os.walk(directory):
        dirs[:] = [d for d in dirs if not os.path.islink(os.path.join(folder, d))]
        for name in files:
            file = Path(folder) / name
            try:
                length = file.stat().st_size
            except OSError:
                continue
            count += 1
            size += length
            if length > 50_000_000:
                largest.append({'file': str(file.relative_to(ROOT)), 'bytes': length})
    return {'files': count, 'bytes': size, 'largeFiles': largest[:5]}


candidates = []
for folder, dirs, files in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in SKIP and not os.path.islink(os.path.join(folder, d))]
    for directory in list(dirs):
        full = Path(folder) / directory
        is_profile = (full / 'Local State').is_file() and (full / 'Default').is_dir()
        is_scratch_root = full.parent == ROOT and (directory.startswith('.tmp-') or directory == 'tmp')
        is_python_cache = directory == '__pycache__'
        if is_profile or is_scratch_root or is_python_cache:
            candidates.append({'path': full.relative_to(ROOT).as_posix(),
                               'kind': 'browser-profile' if is_profile else 'python-cache' if is_python_cache else 'scratch-review',
                               **measure(full), 'children': sorted(p.name for p in full.iterdir())[:15]})
            if is_profile or is_python_cache:
                dirs.remove(directory)
            # Scratch roots remain traversable so profiles can be selected separately.
(HERE / 'storage-audit.json').write_text(json.dumps(candidates, indent=2), encoding='utf-8')
print(json.dumps(candidates, indent=2))
