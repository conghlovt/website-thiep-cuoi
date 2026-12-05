from pathlib import Path
from PIL import Image
import hashlib
import json
import shutil
import sys

root = Path(__file__).resolve().parents[3]
assets = root / 'specs/098-about-reference/assets'
shipping = root / 'THIEP_CUOI_ONL/fe/web/public/media/lovea/about-reference'
name, source = sys.argv[1:3]
prompts = json.loads((assets / 'audience-prompts.json').read_text(encoding='utf-8'))
original = assets / 'originals' / f'{name}.png'
shutil.copy2(source, original)
image = Image.open(original).convert('RGB')
image.thumbnail((960, 960), Image.Resampling.LANCZOS)
target = shipping / f'{name}.webp'
image.save(target, 'WEBP', quality=88, method=6)
sidecar = {
    'generator': 'built-in image_gen',
    'prompt': prompts[name],
    'original': str(original.relative_to(root)),
    'sourceOutput': str(source),
    'width': image.width,
    'height': image.height,
    'sha256': hashlib.sha256(target.read_bytes()).hexdigest(),
}
Path(str(target) + '.json').write_text(json.dumps(sidecar, indent=2) + '\n', encoding='utf-8')
manifest_path = assets / 'audience-manifest.json'
manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
manifest[name] = {
    'path': str(target.relative_to(root)),
    'width': image.width,
    'height': image.height,
    'bytes': target.stat().st_size,
    'sha256': sidecar['sha256'],
    'generation': 'built-in image_gen',
    'inspected': True,
    'compScore': 'unscored',
}
manifest_path.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
print(json.dumps(manifest[name]))
