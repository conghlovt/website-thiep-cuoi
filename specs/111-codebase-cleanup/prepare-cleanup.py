"""Create exact cleanup allowlist and recoverable archive; does not delete files."""
from pathlib import Path
import hashlib
import json
import shutil
import zipfile

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
WEB = ROOT / 'THIEP_CUOI_ONL/fe/web'
REMOVALS = [
    'features/marketing/LoveaGuestExperience.tsx', 'features/marketing/LoveaProductProof.tsx',
    'features/marketing/LoveaTrustAndHelp.tsx', 'features/marketing/useCollectionParallax.ts',
    'features/marketing/useHomeContinuity.ts', 'features/marketing/useHomeMotion.ts',
    'pages/PricingPage.tsx', 'services/mediaService.ts', 'services/orderService.ts',
    'styles/coverflow.css', 'styles/lovea-cinema.css', 'styles/lovea-gallery.css',
    'styles/lovea-home-continuation.css', 'styles/lovea-home-motion.css', 'styles/lovea-parallax.css',
]
audit = json.loads((HERE / 'import-audit.json').read_text(encoding='utf-8'))[0]
unreachable = {item['file'] for item in audit['unreachable']}
manifest = []
if (HERE / 'removed-source.zip').exists():
    raise SystemExit('Cleanup preparation is one-time; preserving the existing source archive.')
with zipfile.ZipFile(HERE / 'removed-source.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for relative in REMOVALS:
        file = WEB / 'src' / relative
        key = file.relative_to(ROOT).as_posix()
        assert key in unreachable, key
        data = file.read_bytes()
        archive.writestr(key, data)
        manifest.append({'path': key, 'kind': 'unused-source', 'files': 1, 'bytes': len(data),
                         'sha256': hashlib.sha256(data).hexdigest(),
                         'reason': 'No entrypoint reachability, importers or executable/tooling consumers; superseded implementation.'})
for item in json.loads((HERE / 'storage-audit.json').read_text(encoding='utf-8')):
    if item['kind'] in {'browser-profile', 'python-cache'}:
        manifest.append({key: item[key] for key in ['path', 'kind', 'files', 'bytes']} |
                        {'reason': 'Reproducible isolated QA browser state' if item['kind'] == 'browser-profile' else 'Reproducible Python bytecode'})
(HERE / 'cleanup-manifest.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')

for relative in ['package.json', 'package-lock.json', 'tooling/legacyTemplatesPlugin.ts',
                 'src/services/templateIdentity.ts', 'src/features/cinelove-editor/cineLoveAutosave.ts']:
    file = WEB / relative
    backup = HERE / 'baseline' / relative
    backup.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(file, backup)
lock = json.loads((WEB / 'package-lock.json').read_text())
(HERE / 'lock-versions-before.json').write_text(json.dumps({key: value.get('version') for key, value in lock['packages'].items() if key}, indent=2), encoding='utf-8')
dist = WEB / 'dist'
prepared = {file.relative_to(dist).as_posix(): hashlib.sha256(file.read_bytes()).hexdigest()
            for file in dist.glob('legacy/cinelove/cinelove.me/template/*/preview.html')}
(HERE / 'prepared-before.json').write_text(json.dumps(prepared, indent=2), encoding='utf-8')
bundles = {file.name: {'bytes': file.stat().st_size} for file in (dist / 'assets').iterdir() if file.is_file()}
(HERE / 'bundles-before.json').write_text(json.dumps(bundles, indent=2), encoding='utf-8')
print(json.dumps({'sourceFiles': len(REMOVALS), 'cleanupTargets': len(manifest), 'preparedTemplates': len(prepared),
                  'sourceBackupBytes': (HERE / 'removed-source.zip').stat().st_size}))
