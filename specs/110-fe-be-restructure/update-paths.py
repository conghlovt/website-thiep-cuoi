"""Migrate executable/configuration paths, leaving historical data/evidence intact."""
from pathlib import Path
import hashlib
import json
import re
import shutil

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
APP = ROOT / 'THIEP_CUOI_ONL'
SKIP = {'node_modules', 'dist', 'target', '.git', 'public', 'data_pg5433', 'artifacts', '__pycache__'}
EXECUTABLE = {'.js', '.cjs', '.mjs', '.ts', '.tsx', '.py', '.ps1', '.cmd', '.bat', '.sh'}


def files_below(base):
    if not base.exists():
        return
    for entry in base.iterdir():
        if entry.name.startswith('.tmp') or entry.name in SKIP:
            continue
        if entry.is_dir() and not entry.is_symlink():
            yield from files_below(entry)
        elif entry.is_file() and entry.suffix in EXECUTABLE:
            yield entry


def migrate(text):
    for old, new in [('frontend-admin', 'fe/admin'), ('frontend', 'fe/web'), ('backend', 'be')]:
        text = text.replace('THIEP_CUOI_ONL/' + old, 'THIEP_CUOI_ONL/' + new)
    for old, new in [('frontend-admin', ('fe', 'admin')), ('frontend', ('fe', 'web')), ('backend', ('be',))]:
        text = re.sub(r'(?<![\w-])' + old + r'(?P<separator>[/\\]+)',
                      lambda m: m['separator'].join(new) + m['separator'], text)
        # Literal path segments passed to path.join / Path. No production source
        # or package identity files are included in this executable-only pass.
        text = re.sub(r"(['\"])" + old + r"\1", lambda m: m[1] + '/'.join(new) + m[1], text)
    return text


candidates = set()
for base in [ROOT / 'scripts', APP / 'scripts', APP / 'tests', APP / 'docs']:
    candidates.update(files_below(base))
for feature in (ROOT / 'specs').iterdir():
    if feature.is_dir() and feature.name[:3].isdigit() and int(feature.name[:3]) < 110:
        candidates.update(files_below(feature))
for base in [ROOT / 'specs', APP / 'specs']:
    if base == APP / 'specs':
        candidates.update(files_below(base))
for name in ['start-all.bat', 'start-frontend.bat', 'start-backend.bat']:
    candidates.add(APP / name)

# Current operating context and architecture documentation, not historical reports.
for name in ['README.md', 'AGENTS.md', 'GEMINI.md', 'PRODUCT.md', 'DESIGN.md', '.gitignore', '.specify/memory/constitution.md']:
    if (ROOT / name).is_file():
        candidates.add(ROOT / name)
for name in ['README.md', '.gitignore', '.dockerignore', 'docs/architecture.md', 'tests/layout-qa/README.md',
             'fe/web/README.md', 'fe/web/PRODUCT.md', 'fe/web/DESIGN.md', 'be/README.md', 'be/OAUTH_SETUP.md']:
    if (APP / name).is_file():
        candidates.add(APP / name)
for entry in (ROOT / '.impeccable').rglob('*.md'):
    candidates.add(entry)

changes_file = HERE / 'tooling-edits.json'
changes = json.loads(changes_file.read_text(encoding='utf-8')) if changes_file.exists() else []
existing = {x['path']: x for x in changes}
for file in sorted(candidates):
    if file == ROOT / 'scripts/verify-workspace.py':
        continue  # Its explicit historical mapping intentionally names old roots.
    original = file.read_bytes()
    try:
        text = original.decode('utf-8')
    except UnicodeDecodeError:
        continue
    changed = migrate(text)
    if changed == text:
        continue
    relative = file.relative_to(ROOT)
    backup = HERE / '.tmp-before-tooling' / relative
    backup.parent.mkdir(parents=True, exist_ok=True)
    if not backup.exists():
        shutil.copyfile(file, backup)
    updated = changed.encode('utf-8')
    file.write_bytes(updated)
    record = existing.get(relative.as_posix())
    if record:
        record['after'] = hashlib.sha256(updated).hexdigest()
    else:
        changes.append({'path': relative.as_posix(), 'before': hashlib.sha256(original).hexdigest(),
                        'after': hashlib.sha256(updated).hexdigest()})
changes_file.write_text(json.dumps(changes, indent=2), encoding='utf-8')
print(json.dumps({'updated': len(changes), 'areas': sorted({str(Path(x['path']).parts[0]) for x in changes})}))
