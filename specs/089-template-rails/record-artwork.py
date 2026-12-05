"""Record existing artwork origins, embedding metadata without changing pixels."""
import hashlib
import json
import subprocess
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[2]
frontend = root / 'THIEP_CUOI_ONL/fe/web'
catalog = json.loads((frontend / 'src/services/fullTemplateCatalog.json').read_text(encoding='utf-8'))
mapping = json.loads((frontend / 'src/services/catalogImageUrls.json').read_text(encoding='utf-8'))
engine = Path.home() / '.impeccable/bin/0.1.32/impeccable.exe'
origins = {}
rows = []
for item in catalog:
    thumbnail = mapping.get(item['thumbnailUrl'], item['thumbnailUrl'])
    poster = '/images/interiors/' + item['originalSlug'] + '.webp'
    selected = poster if '/covers/' in thumbnail else thumbnail
    rows.append({'slug': item['originalSlug'], 'asset': selected, 'kind': 'interior screenshot' if selected == poster else 'existing corresponding catalog artwork', 'sourceThumbnail': item['thumbnailUrl']})
    origins[poster] = 'Existing actual invitation interior screenshot; local original demo: ' + item['demoUrl'] + '; capture provenance: specs/088-interior-parallax/interior-manifest.json. No image generation in spec089.'
    if selected != poster:
        origins[selected] = 'Existing local catalog artwork for ' + item['originalSlug'] + '; canonical source asset: ' + item['thumbnailUrl'] + '; existing cleaned asset mapping: src/services/catalogImageUrls.json. Reused without pixel editing in spec089.'

for url, origin in origins.items():
    file = frontend / 'public' / url.lstrip('/')
    before = hashlib.sha256(Image.open(file).tobytes()).hexdigest()
    result = subprocess.run([str(engine), 'embed-prompt', str(file), '--prompt', origin], capture_output=True, text=True)
    if result.returncode:
        raise RuntimeError(result.stdout + result.stderr)
    assert hashlib.sha256(Image.open(file).tobytes()).hexdigest() == before, file

old_file = root / 'specs/088-interior-parallax/interior-manifest.json'
old_manifest = json.loads(old_file.read_text(encoding='utf-8'))
for item in old_manifest['rows']:
    file = frontend / 'public' / item['asset'].lstrip('/')
    item['sha256'] = hashlib.sha256(file.read_bytes()).hexdigest()
    item['bytes'] = file.stat().st_size
old_file.write_text(json.dumps(old_manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for item in rows:
    file = frontend / 'public' / item['asset'].lstrip('/')
    item['sha256'] = hashlib.sha256(file.read_bytes()).hexdigest()
    item['bytes'] = file.stat().st_size
(Path(__file__).parent / 'artwork-manifest.json').write_text(json.dumps({'conditions': 'Existing corresponding cleaned artwork39, actual interior screenshots118. Origins embedded as metadata only; decoded pixels verified unchanged. No generated replacement images or source invitation changes.', 'rows': rows}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
scan = subprocess.run([str(engine), 'embed-prompt', '--scan', *[str(frontend / 'public' / url.lstrip('/')) for url in origins]], capture_output=True, text=True)
(Path(__file__).parent / 'artwork-scan.log').write_text(scan.stdout + scan.stderr, encoding='utf-8')
print(f'Recorded {len(rows)} selections; metadata only, {len(origins)} assets, all decoded pixels unchanged. Scan exit={scan.returncode}')
