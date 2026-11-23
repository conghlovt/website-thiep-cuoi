"""Cache exact public CDN image originals referenced by archived templates."""
from pathlib import Path
from urllib.parse import urlsplit, unquote
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image
from io import BytesIO
import hashlib
import json
import time

ROOT = Path(__file__).resolve().parents[1]
FEATURE = ROOT / 'specs/005-template-footer-clean-images'
CACHE = ROOT / 'reference-assets/before-retouch/cdn'
PUBLIC = ROOT / 'THIEP_CUOI_ONL/frontend/public/legacy/cinelove/restored'


def main():
    refs = json.loads((FEATURE / 'remote-photo-refs.json').read_text(encoding='utf-8'))
    sources = {}
    for url, templates in refs.items():
        parts = urlsplit(url)
        path = unquote(parts.path).lstrip('/')
        if not path.startswith('templates/assets/') or '..' in Path(path).parts:
            continue
        sources.setdefault(path, {'path': path, 'urls': [], 'templates': set()})
        sources[path]['urls'].append(url)
        sources[path]['templates'].update(templates)
    ordered = sorted(sources.values(), key=lambda x: ('thiep-cuoi-42' not in x['templates'], x['path']))
    for source in ordered:
        source['templates'] = sorted(source['templates'])
    records = []
    output = FEATURE / 'restored-image-sources.json'

    def download(source):
        relative = Path(source['path']).relative_to('templates/assets')
        original = CACHE / relative
        destination = PUBLIC / relative
        error = None
        for attempt in range(3):
            try:
                if original.is_file():
                    data = original.read_bytes()
                else:
                    host = ['cdn.cinelove.me', 'assets.cinelove.me', 'img.cinelove.me'][attempt]
                    request = Request('https://' + host + '/' + source['path'], headers={'User-Agent': 'Mozilla/5.0'})
                    with urlopen(request, timeout=18) as response:
                        if not response.headers.get('Content-Type', '').startswith('image/'):
                            raise ValueError('Source response is not an image')
                        data = response.read(100 * 1024 * 1024)
                image = Image.open(BytesIO(data))
                image.verify()
                original.parent.mkdir(parents=True, exist_ok=True)
                original.write_bytes(data)
                destination.parent.mkdir(parents=True, exist_ok=True)
                digest = hashlib.sha256(data).hexdigest()
                if not destination.is_file() or hashlib.sha256(destination.read_bytes()).hexdigest() != digest:
                    destination.write_bytes(data)
                image = Image.open(BytesIO(data))
                return {**source, 'original': str(original.relative_to(ROOT)),
                        'url': '/legacy/cinelove/restored/' + relative.as_posix(),
                        'size': image.size, 'format': image.format, 'bytes': len(data),
                        'sha256': digest, 'status': 'restored exact original'}
            except Exception as exc:
                error = str(exc)
                time.sleep(.2 * (attempt + 1))
        return {**source, 'status': 'unavailable', 'error': error}

    # Prioritize C42 before downloading the rest of the catalog.
    with ThreadPoolExecutor(max_workers=10) as pool:
        futures = [pool.submit(download, source) for source in ordered]
        for future in as_completed(futures):
            records.append(future.result())
            if len(records) % 25 == 0 or len(records) == len(ordered):
                temporary = output.with_suffix('.tmp')
                temporary.write_text(json.dumps(records, indent=2), encoding='utf-8')
                for retry in range(100):
                    try:
                        temporary.replace(output)
                        break
                    except PermissionError:
                        if retry == 99:
                            raise
                        time.sleep(.05)
            if len(records) % 100 == 0:
                print(f'Sources {len(records)}/{len(ordered)}; unavailable {sum(x["status"] == "unavailable" for x in records)}', flush=True)
    print(f'DONE {len(records)} sources; restored {sum(x["status"] != "unavailable" for x in records)}', flush=True)


if __name__ == '__main__':
    main()
