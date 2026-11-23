"""Localize reviewed repairs to damaged regions; keep good cleaned pixels exact."""
from pathlib import Path
import hashlib
import json
import shutil
import cv2
import numpy as np
from PIL import Image, ImageOps, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'THIEP_CUOI_ONL/frontend/public'
REPORT = ROOT / 'specs/011-c42-clean-photo-repair'
OUTPUT = PUBLIC / 'legacy/cinelove/repaired'


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    generated = json.loads((REPORT / 'generated-inputs.json').read_text())
    local_inputs = ROOT / 'reference-assets/retouch-c42-reviewed/generated'
    local_inputs.mkdir(parents=True, exist_ok=True)
    for item in generated:
        target = local_inputs / (item['id'] + '.png')
        shutil.copyfile(item['path'], target)
        item['local'] = str(target.relative_to(ROOT))
    cases = {
        '55189485e5f7e2697890ca02': (528, 366, 645, 450),
        'ad0f143931a00abacb7a03b2': (920, 1040, 1045, 1130),
        'e713bf2fe96b4c412e36b898': (210, 78, 270, 145),
        'ec727ae6766cb8962c99adec': (190, 75, 385, 185),
        'a54218b161ebbea382506e13': (632, 300, 710, 377),
    }
    by_id = {item['id']: item for item in generated}
    evidence = []
    for identity, rectangle in cases.items():
        base_path = PUBLIC / f'legacy/cinelove/inpainted/{identity}.webp'
        base = np.array(Image.open(base_path).convert('RGB'))
        height, width = base.shape[:2]
        if identity == 'a54218b161ebbea382506e13':
            # Same actual photograph, wider clean frame: recover authentic eye pixels.
            donor_path = PUBLIC / 'legacy/cinelove/inpainted/cf9a57e86329b9226fa19daa.webp'
            donor = np.array(Image.open(donor_path).convert('RGB'))
            sift = cv2.SIFT_create(nfeatures=7000)
            first, fd = sift.detectAndCompute(cv2.cvtColor(donor, cv2.COLOR_RGB2GRAY), None)
            second, sd = sift.detectAndCompute(cv2.cvtColor(base, cv2.COLOR_RGB2GRAY), None)
            matches = [a for a, b in cv2.BFMatcher().knnMatch(fd, sd, k=2) if a.distance < .7 * b.distance]
            matrix, inliers = cv2.estimateAffinePartial2D(
                np.float32([first[m.queryIdx].pt for m in matches]),
                np.float32([second[m.trainIdx].pt for m in matches]),
                method=cv2.RANSAC, ransacReprojThreshold=1.5)
            assert matrix is not None and int(inliers.sum()) > 100
            donor = cv2.warpAffine(donor, matrix, (width, height))
            method = {'method': 'registered clean pixels from same photograph', 'donor': str(donor_path.relative_to(ROOT)),
                      'inliers': int(inliers.sum()), 'matrix': matrix.tolist()}
        else:
            donor_path = ROOT / by_id[identity]['local']
            donor = np.array(Image.open(donor_path).convert('RGB').resize((width, height), Image.Resampling.LANCZOS))
            method = {'method': 'localized built-in image_gen repair', 'generated': str(donor_path.relative_to(ROOT))}
        x1, y1, x2, y2 = rectangle
        mask = np.zeros((height, width), np.float32)
        mask[y1:y2, x1:x2] = 1
        mask = cv2.GaussianBlur(mask, (25, 25), 4)
        result = np.rint(base * (1 - mask[..., None]) + donor * mask[..., None]).astype(np.uint8)
        assert np.array_equal(base[mask == 0], result[mask == 0])
        destination = OUTPUT / (identity + '-v2.webp')
        Image.fromarray(result).save(destination, lossless=True, quality=100, method=6)
        decoded = np.array(Image.open(destination).convert('RGB'))
        assert np.array_equal(result, decoded)
        evidence.append({'id': identity, 'url': '/' + destination.relative_to(PUBLIC).as_posix(),
                         'size': [width, height], 'rectangle': rectangle,
                         'outsideRegionExact': True, 'editedFraction': float(np.mean(mask > 0)),
                         'sha256': hashlib.sha256(destination.read_bytes()).hexdigest(), **method})
    (REPORT / 'localized-repair-verification.json').write_text(json.dumps(evidence, indent=2) + '\n')
    (REPORT / 'generated-inputs.json').write_text(json.dumps(generated, indent=2) + '\n')
    sheet = Image.new('RGB', (800, len(evidence) * 260), '#eee')
    draw = ImageDraw.Draw(sheet)
    for index, item in enumerate(evidence):
        paths = [PUBLIC / f'legacy/cinelove/inpainted/{item["id"]}.webp', PUBLIC / item['url'].lstrip('/')]
        for column, file in enumerate(paths):
            with Image.open(file) as photo:
                x1, y1, x2, y2 = item['rectangle']
                crop = photo.crop((max(0, x1-70), max(0, y1-70), min(photo.width, x2+70), min(photo.height, y2+70))).convert('RGB')
                tile = ImageOps.contain(crop, (390, 230))
                sheet.paste(tile, (column*400, index*260+25))
        draw.text((5, index*260+5), item['id'] + ' before / repaired', fill='black')
    sheet.save(REPORT / 'localized-review.jpg', quality=95)
    print(json.dumps(evidence))


if __name__ == '__main__':
    main()
