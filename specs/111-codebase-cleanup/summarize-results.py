from pathlib import Path
import hashlib
import json

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
WEB = ROOT / 'THIEP_CUOI_ONL/fe/web'


def read(name):
    return json.loads((HERE / name).read_text(encoding='utf-8-sig'))


before = read('bundles-before.json')
after = {p.name: {'bytes': p.stat().st_size} for p in (WEB / 'dist/assets').iterdir() if p.is_file()}
def main_bundle(items, extension):
    return next(value['bytes'] for name, value in items.items() if name.startswith('index-') and name.endswith(extension))

source = read('cleanup-unused-source.json')
generated = read('cleanup-generated.json')
preserved = read('preservation-result.json')
dependencies = read('dependency-result.json')
optimization = read('optimization-results.json')
old_inventory = json.loads((ROOT / 'specs/110-fe-be-restructure/inventory-after.json').read_text(encoding='utf-8'))
backend = {key: info for key, info in old_inventory.items() if key.startswith('backend/src/')}
changed_backend = [key for key, info in backend.items() if hashlib.sha256((ROOT / 'THIEP_CUOI_ONL/be' / key[len('backend/'):]).read_bytes()).hexdigest() != info['sha256']]
result = {
    'deletedSource': {'files': len(source), 'bytes': sum(x['bytes'] for x in source)},
    'oldGeneratedState': {'directories': len(generated), 'files': sum(x['files'] for x in generated), 'bytes': sum(x['bytes'] for x in generated), 'failures': [x for x in generated if x['status'] != 'removed']},
    'dependencies': dependencies,
    'mainBundles': {'cssBeforeBytes': main_bundle(before, '.css'), 'cssAfterBytes': main_bundle(after, '.css'),
                    'jsBeforeBytes': main_bundle(before, '.js'), 'jsAfterBytes': main_bundle(after, '.js')},
    'backendSourcesCompared': len(backend), 'changedBackendSources': changed_backend,
    'preservation': preserved, 'optimization': {key: optimization[key] for key in ['count', 'allPassed', 'equivalentCases', 'lookup', 'preview']},
    'browserChecks': {browser: {'interaction': read('browser-checks/results-' + browser + '.json')['count'], 'identity': read('browser-checks/identity-' + browser + '.json')['count']} for browser in ['chrome','edge']},
    'render': read('render-comparison.json'),
}
(HERE / 'summary.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
print(json.dumps({key: result[key] for key in ['deletedSource','oldGeneratedState','dependencies','mainBundles','backendSourcesCompared','changedBackendSources','render']}, indent=2))
