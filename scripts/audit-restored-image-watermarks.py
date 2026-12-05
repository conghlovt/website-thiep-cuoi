"""OCR analysis only: locate CineLove domain marks in restored originals."""
from pathlib import Path
from workspace_paths import resolve_recorded_path
from concurrent.futures import ProcessPoolExecutor, as_completed
from PIL import Image
import json
import math
import re
from difflib import SequenceMatcher
import os

ROOT = Path(__file__).resolve().parents[1]
FEATURE = ROOT / 'specs/005-template-footer-clean-images'
OCR = None


def initialize():
    global OCR
    cuda = os.environ.get('CINELOVE_OCR_CUDA') == '1'
    if cuda:
        import torch  # Preloads CUDA/cuDNN DLLs for ONNX Runtime on Windows.
    from rapidocr_onnxruntime import RapidOCR
    OCR = RapidOCR(intra_op_num_threads=1, inter_op_num_threads=1,
                   det_thresh=.12, det_box_thresh=.22, text_score=.25,
                   det_use_cuda=cuda, cls_use_cuda=cuda, rec_use_cuda=cuda)
    if cuda:
        # RapidOCR defaults to exhaustive cuDNN tuning for every input shape.
        # Heuristic kernels avoid repeated benchmarks and VRAM spikes on4GB GPUs.
        options = {'arena_extend_strategy': 'kSameAsRequested', 'cudnn_conv_algo_search': 'HEURISTIC',
                   'cudnn_conv_use_max_workspace': '0'}
        for engine in (OCR.text_det.infer, OCR.text_cls.infer, OCR.text_rec.session):
            engine.session.set_providers([('CUDAExecutionProvider', options), 'CPUExecutionProvider'])


def is_watermark(text, slope):
    normalized = re.sub('[^a-z]', '', text.lower())
    if 'cineloveme' in normalized or 'cineloveem' in normalized:
        return True
    if not 5 <= len(normalized) <= 14:
        return False
    score = SequenceMatcher(None, normalized, 'cineloveme').ratio()
    # Short fragments must be slanted; ordinary company/venue placeholder text
    # saying CineLove remains part of the design and must not be erased.
    if score >= .75 and (normalized.startswith(('cin', 'cim')) or 'loveme' in normalized):
        return len(normalized) >= 9 or slope >= .12
    return False


def analyze(source, enhanced=False):
    import numpy as np
    try:
        original = Image.open(resolve_recorded_path(source['original'])).convert('RGB')
        small = original.copy()
        small.thumbnail((1800, 1800))
        if enhanced and max(small.size) < 900:
            factor = min(3, 1200 / max(small.size))
            small = small.resize((round(small.width * factor), round(small.height * factor)), Image.Resampling.LANCZOS)
        detections = []
        variants = [small]
        if enhanced:
            import cv2
            gray = cv2.createCLAHE(clipLimit=3, tileGridSize=(8, 8)).apply(np.array(small.convert('L')))
            variants.append(Image.fromarray(gray).convert('RGB'))
        for variant, angle in ((variant, angle) for variant in variants for angle in (0, -24)):
            rotated = variant.rotate(angle, expand=True)
            results, _ = OCR(np.array(rotated))
            for points, text, confidence in results or []:
                normalized = re.sub('[^a-z]', '', text.lower())
                if not ('cin' in normalized or 'lov' in normalized):
                    continue
                radians = math.radians(angle)
                restored = []
                for x, y in points:
                    cx, cy = x - rotated.width / 2, y - rotated.height / 2
                    ox = math.cos(radians) * cx - math.sin(radians) * cy + small.width / 2
                    oy = math.sin(radians) * cx + math.cos(radians) * cy + small.height / 2
                    restored.append([ox * original.width / small.width, oy * original.height / small.height])
                slope = abs((restored[1][1] - restored[0][1]) / max(1, abs(restored[1][0] - restored[0][0])))
                if not is_watermark(text, slope):
                    continue
                detections.append({'text': text, 'confidence': float(confidence), 'points': restored})
        return {'version': 2, 'sha256': source['sha256'], 'original': source['original'], 'sourcePath': source['path'],
                'watermark': bool(detections), 'detections': detections}
    except Exception as error:
        return {'sha256': source['sha256'], 'original': source['original'], 'error': str(error)}


def main():
    records = json.loads((FEATURE / 'restored-image-sources.json').read_text(encoding='utf-8'))
    unique = {source['sha256']: source for source in records if source['status'] != 'unavailable'}
    for candidate in json.loads((FEATURE / 'asset-candidates.json').read_text(encoding='utf-8')):
        unique.setdefault(candidate['sha256'], {'sha256': candidate['sha256'], 'original': candidate['path'],
                          'path': candidate.get('sourceKey', candidate['path'])})
    output = FEATURE / 'watermark-audit-v2.jsonl'
    completed = set()
    if output.is_file():
        for line in output.read_text(encoding='utf-8').splitlines():
            completed.add(json.loads(line)['sha256'])
    pending = [source for digest, source in unique.items() if digest not in completed]
    marked = 0
    workers = 1 if os.environ.get('CINELOVE_OCR_CUDA') == '1' else 4
    with output.open('a', encoding='utf-8') as handle, ProcessPoolExecutor(max_workers=workers, initializer=initialize) as pool:
        futures = [pool.submit(analyze, source) for source in pending]
        for count, future in enumerate(as_completed(futures), 1):
            result = future.result()
            handle.write(json.dumps(result, ensure_ascii=True) + '\n')
            handle.flush()
            marked += bool(result.get('watermark'))
            if count % 100 == 0:
                print(f'OCR {count}/{len(pending)} new sources; detected {marked}', flush=True)
    print(f'DONE {len(pending)} new sources; detected {marked}', flush=True)


if __name__ == '__main__':
    main()
