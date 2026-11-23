"""Recover source media with bounded memory and explicit failure records."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlsplit, unquote
from urllib.request import Request, urlopen
import json
import re
import time
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'THIEP_CUOI_ONL/frontend/public'
FEATURE = ROOT / 'specs/006-cinelove-source-runtime'
USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36'


def validate(path):
    with path.open('rb') as source:
        prefix = source.read(128)
    if prefix.lstrip().lower().startswith((b'<!doctype html', b'<html')):
        raise ValueError('Server returned HTML instead of media')
    extension = path.suffix.lower()
    if extension == '.svg':
        root = ET.parse(path).getroot()
        if not root.tag.endswith('svg'):
            raise ValueError('Invalid SVG')
    elif extension in ('.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.jfif'):
        from PIL import Image
        with Image.open(path) as image:
            image.verify()
    elif extension == '.mp3' and not (
        prefix.startswith((b'ID3', b'RIFF', b'OggS')) or prefix[:1] == b'\xff' or b'ftyp' in prefix
    ):
        raise ValueError('Invalid audio header')
    elif extension in ('.mp4', '.webm') and b'ftyp' not in prefix and not prefix.startswith(b'\x1aE\xdf\xa3'):
        raise ValueError('Invalid video header')
    elif extension in ('.woff', '.woff2', '.ttf', '.otf') and prefix[:4] not in (b'wOFF', b'wOF2', b'OTTO', b'\x00\x01\x00\x00'):
        raise ValueError('Invalid font header')


def recover(item):
    source_url = item['sourceUrl']
    normalized_url = re.sub(r'^https?://assets\.cinelove\.me/(?:url\()?((?:https?://).+)', r'\1', source_url).rstrip(')')
    parts = urlsplit(normalized_url)
    relative = Path('legacy/cinelove/_external') / parts.netloc / unquote(parts.path).lstrip('/')
    target = (PUBLIC / relative).resolve()
    if not target.is_relative_to(PUBLIC.resolve()):
        return {**item, 'status': 'invalid-path'}
    if target.is_file():
        return {**item, 'status': 'already-local', 'localUrl': '/' + relative.as_posix()}
    try:
        target.parent.mkdir(parents=True, exist_ok=True)
    except OSError as failure:
        return {**item, 'status': 'unavailable', 'error': str(failure)}
    temporary = target.with_name(target.stem + '.download' + target.suffix)
    error = None
    for attempt in range(2):
        try:
            headers = {'User-Agent': USER_AGENT, 'Referer': 'https://cinelove.me/'}
            if parts.netloc == 'h5cdn.hunbei.com':
                headers.update({'Referer': 'https://h5.hunbei.com/', 'Origin': 'https://h5.hunbei.com'})
            request = Request(normalized_url.split('?')[0], headers=headers)
            with urlopen(request, timeout=15) as response, temporary.open('wb') as output:
                while block := response.read(256 * 1024):
                    output.write(block)
            validate(temporary)
            digest = sha256()
            with temporary.open('rb') as source:
                for block in iter(lambda: source.read(256 * 1024), b''):
                    digest.update(block)
            temporary.replace(target)
            return {**item, 'status': 'recovered', 'localUrl': '/' + relative.as_posix(),
                    'bytes': target.stat().st_size, 'sha256': digest.hexdigest()}
        except Exception as failure:
            error = str(failure)
            temporary.unlink(missing_ok=True)
            if '404' in error or '410' in error:
                break
            time.sleep(.3 * (attempt + 1))
    return {**item, 'status': 'unavailable', 'error': error}


def main():
    inventory = json.loads((FEATURE / 'media-inventory.json').read_text(encoding='utf-8'))
    # Requests for transformed photo variants share an exact original path.
    jobs = {}
    for item in inventory:
        if item['status'] == 'unresolved':
            normalized = re.sub(r'^https?://assets\.cinelove\.me/(?:url\()?((?:https?://).+)', r'\1', item['sourceUrl']).rstrip(')')
            parts = urlsplit(normalized)
            jobs.setdefault((parts.netloc, parts.path), item)
    target = FEATURE / 'media-recovery.jsonl'
    done = set()
    if target.is_file():
        for line in target.read_text(encoding='utf-8').splitlines():
            result = json.loads(line)
            retry_mask = result.get('status') == 'unavailable' and 'h5cdn.hunbei.com' in result['sourceUrl']
            if result.get('status') in ('recovered', 'already-local'):
                local = result.get('localUrl')
                if not local or not (PUBLIC / local.lstrip('/')).is_file():
                    continue
            if result.get('error') not in ('Invalid MP3 header', 'Invalid audio header') and not retry_mask:
                done.add(result['sourceUrl'])
    pending = [item for item in jobs.values() if item['sourceUrl'] not in done]
    print(f'Media recovery jobs {len(pending)}', flush=True)
    with target.open('a', encoding='utf-8') as output, ThreadPoolExecutor(max_workers=3) as pool:
        for index, future in enumerate(as_completed([pool.submit(recover, item) for item in pending]), 1):
            result = future.result()
            output.write(json.dumps(result, ensure_ascii=True) + '\n')
            output.flush()
            if index % 25 == 0 or result['status'] == 'unavailable':
                print(f'{index}/{len(pending)} {result["status"]} {result["sourceUrl"]}', flush=True)


if __name__ == '__main__':
    main()
