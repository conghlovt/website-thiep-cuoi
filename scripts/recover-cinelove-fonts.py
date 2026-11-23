"""Recover exact used font faces from the archived CineLove font catalog."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request, urlopen
import json
import re
import zipfile
from hashlib import sha256

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'THIEP_CUOI_ONL/frontend/public'
CONFIG = PUBLIC / 'legacy/cinelove/config'
REPORTS = ROOT / 'specs/006-cinelove-source-runtime'
HEADERS = {'User-Agent': 'Mozilla/5.0', 'Referer': 'https://cinelove.me/'}


def family_name(value):
    return value.split(',')[0].strip().strip('"\'')


def retrieve(record):
    css_url = 'https://assets.cinelove.me/' + record['cssKey']
    try:
        with urlopen(Request(css_url, headers=HEADERS), timeout=15) as response:
            css = response.read().decode('utf-8-sig')
        faces = []
        for block in re.findall(r'@font-face\s*\{([^}]+)\}', css):
            fields = dict(re.findall(r'([\w-]+)\s*:\s*([^;]+)', block))
            matches = re.findall(r'url\(["\']?([^\)"\']+)', fields.get('src', ''))
            if not matches or 'font-family' not in fields:
                continue
            source_url = urljoin(css_url, matches[0])
            name = record['id'] + '-' + source_url.rsplit('/', 1)[-1].split('?')[0]
            target = PUBLIC / 'legacy/cinelove/fonts/source' / name
            if not target.is_file():
                with urlopen(Request(source_url, headers=HEADERS), timeout=15) as response:
                    data = response.read()
                if data[:4] not in (b'wOFF', b'wOF2', b'OTTO', b'\x00\x01\x00\x00'):
                    raise ValueError('Invalid font header')
                target.parent.mkdir(parents=True, exist_ok=True)
                temporary = target.with_suffix(target.suffix + '.pending')
                temporary.write_bytes(data)
                temporary.replace(target)
            face = {'family': family_name(fields['font-family']), 'url': '/legacy/cinelove/fonts/source/' + name,
                    'weight': fields.get('font-weight', '400').replace('normal', '400'),
                    'style': fields.get('font-style', 'normal'), 'sourceUrl': source_url}
            if 'unicode-range' in fields:
                face['unicodeRange'] = fields['unicode-range']
            faces.append(face)
        return {'requestedFamily': record['name'], 'faces': faces, 'cssUrl': css_url, 'status': 'recovered'}
    except Exception as error:
        return {'requestedFamily': record['name'], 'faces': [], 'cssUrl': css_url,
                'status': 'unavailable', 'error': str(error)}


def main():
    used = set()
    for source in CONFIG.glob('*.json'):
        if source.name in ('index.json', 'fonts.json'):
            continue
        template = json.loads(source.read_text(encoding='utf-8'))
        for node in template['nodes'].values():
            value = node['props'].get('fontFamily')
            if isinstance(value, str):
                used.add(family_name(value))
        opening = template['metadata'].get('openingEffect') or {}
        for key, value in opening.items():
            if 'font' in key.lower() and isinstance(value, str):
                used.add(family_name(value))
    catalog = {}
    with zipfile.ZipFile(ROOT / 'reference-assets/archives/1cinelove.me.zip') as archive:
        for name in archive.namelist():
            if not name.endswith('.js'):
                continue
            script = archive.read(name).decode('utf-8', errors='replace')
            for match in re.finditer(r'\{"id":"[^"{}]+","name":"[^"{}]+","category":"[^"{}]+","cssKey":"[^"{}]+"[^{}]*\}', script):
                record = json.loads(match.group(0))
                catalog[record['name'].lower()] = record
    jobs = [catalog[family.lower()] for family in sorted(used) if family.lower() in catalog]
    previous_path = REPORTS / 'font-recovery.json'
    previous = json.loads(previous_path.read_text(encoding='utf-8')) if previous_path.is_file() else {}
    cached = {item['requestedFamily']: item for item in previous.get('results', [])
              if item['status'] == 'recovered' and item['faces'] and
              all((PUBLIC / face['url'].lstrip('/')).is_file() for face in item['faces'])}
    results = [cached[job['name']] for job in jobs if job['name'] in cached]
    jobs = [job for job in jobs if job['name'] not in cached]
    with ThreadPoolExecutor(max_workers=3) as pool:
        for index, future in enumerate(as_completed([pool.submit(retrieve, job) for job in jobs]), 1):
            result = future.result()
            results.append(result)
            if index % 25 == 0:
                print(f'Font recovery {index}/{len(jobs)}', flush=True)
    results.sort(key=lambda item: item['requestedFamily'])
    faces = [face for item in results for face in item['faces']]
    local_faces = [
        {'family': 'Lora', 'url': '/legacy/cinelove/_external/assets.cinelove.me/assets/video-templates/fonts/lora/1d37d1e34c77be80f011.ttf', 'weight': '400', 'style': 'normal'},
        {'family': 'Lora', 'url': '/legacy/cinelove/_external/assets.cinelove.me/assets/video-templates/fonts/lora/26243fda8cd938cc2734.ttf', 'weight': '400', 'style': 'italic'},
        {'family': 'Playfair Display', 'url': '/legacy/chungdoi/chungdoi.com/fonts/PlayfairDisplay-Variable.ttf', 'weight': '400 900', 'style': 'normal'},
    ]
    faces.extend(face for face in local_faces if (PUBLIC / face['url'].lstrip('/')).is_file())
    for alias, source_family in [('Scarlet Bradley.regular', 'scarlet-bradley.regular'),
                                 ('PingFangSaTuoTi mmep4nxy sci47n8f', 'PingFangSaTuoTi')]:
        original_face = next((face for face in faces if face['family'] == source_family), None)
        if original_face:
            faces.append({**original_face, 'family': alias, 'aliasOf': source_family})
    # Exact Google faces and unicode ranges are already listed in the archived
    # CineLove CSS. Expose the source node's Cinzel-Regular family alias.
    with zipfile.ZipFile(ROOT / 'reference-assets/archives/1cinelove.me.zip') as archive:
        for name in archive.namelist():
            if not name.endswith('.css'):
                continue
            css = archive.read(name).decode('utf-8', errors='replace')
            for block in re.findall(r'@font-face\s*\{([^}]+)\}', css):
                fields = dict(re.findall(r'([\w-]+)\s*:\s*([^;]+)', block))
                if family_name(fields.get('font-family', '')) != 'Cinzel':
                    continue
                urls = re.findall(r'url\(["\']?([^\)"\']+)', fields.get('src', ''))
                if not urls:
                    continue
                source_url = urls[0]
                filename = 'cinzel-' + source_url.rsplit('/', 1)[-1]
                target = PUBLIC / 'legacy/cinelove/fonts/source' / filename
                if not target.is_file():
                    with urlopen(Request(source_url, headers=HEADERS), timeout=15) as response:
                        data = response.read()
                    if data[:4] != b'wOF2':
                        raise ValueError('Invalid archived Cinzel font')
                    target.write_bytes(data)
                face = {'family': 'Cinzel-Regular', 'url': '/legacy/cinelove/fonts/source/' + filename,
                        'weight': fields.get('font-weight', '400'), 'style': fields.get('font-style', 'normal'),
                        'sourceUrl': source_url, 'aliasOf': 'Cinzel', 'unicodeRange': fields.get('unicode-range', '')}
                if face not in faces:
                    faces.append(face)
    for face in faces:
        face['sha256'] = sha256((PUBLIC / face['url'].lstrip('/')).read_bytes()).hexdigest()
    faces.sort(key=lambda face: (face['family'], face['style'], face['weight'], face['url']))
    (CONFIG / 'fonts.json').write_text(json.dumps(faces, ensure_ascii=False, sort_keys=True) + '\n', encoding='utf-8')
    report = {'usedFamilies': sorted(used), 'catalogFamilies': len(catalog), 'results': results,
              'familiesWithoutCatalogEntry': sorted(family for family in used if family.lower() not in catalog),
              'unresolvedFamilies': sorted(family for family in used if family not in ('Arial', 'inherit', '微软雅黑')
                                           and family.lower() not in {face['family'].lower() for face in faces})}
    (REPORTS / 'font-recovery.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'usedFamilies': len(used), 'requestedFamilies': len(jobs), 'recoveredFaces': len(faces),
                      'unavailable': sum(item['status'] != 'recovered' for item in results)}))


if __name__ == '__main__':
    main()
