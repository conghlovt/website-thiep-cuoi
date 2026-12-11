import type { LoveaPhotoCrop } from './loveaTypes';

export interface FaceBox { x: number; y: number; width: number; height: number }
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** CSS background-position describes alignment of the excess image, not a focal point. */
export function fitFaces(imageWidth: number, imageHeight: number, frameWidth: number, frameHeight: number, faces: FaceBox[]): LoveaPhotoCrop {
  const imageAspect = imageWidth / imageHeight, frameAspect = frameWidth / frameHeight;
  const width = Math.min(1, frameAspect / imageAspect), height = Math.min(1, imageAspect / frameAspect);
  let cx = .5, cy = .5;
  if (faces.length) {
    const left = Math.min(...faces.map(face => face.x)), right = Math.max(...faces.map(face => face.x + face.width));
    const top = Math.min(...faces.map(face => face.y)), bottom = Math.max(...faces.map(face => face.y + face.height));
    // A narrow frame cannot crop a wide group without losing a face. Fit the full photo instead.
    if (right - left > width || bottom - top > height) return { x: .5, y: .5, zoom: 1, imageAspect, frameAspect, fit: 'contain' };
    cx = (left + right) / 2;
    cy = (top + bottom) / 2 + (bottom - top) * .25;
    // Keep all faces, with some headroom, whenever the cover rectangle permits it.
    if (right - left <= width) cx = clamp(cx, right - width / 2, left + width / 2);
    if (bottom - top <= height) cy = clamp(cy, bottom - height / 2, top + height / 2);
  }
  return { x: width >= .999 ? .5 : clamp((cx - width / 2) / (1 - width)), y: height >= .999 ? .5 : clamp((cy - height / 2) / (1 - height)), zoom: 1, imageAspect, frameAspect };
}

let detector: Promise<import('@mediapipe/tasks-vision').FaceDetector> | undefined;
async function getDetector() {
  detector ??= import('@mediapipe/tasks-vision').then(({ FaceDetector }) => FaceDetector.createFromOptions({
    wasmLoaderPath: '/vendor/face-detection/vision_wasm_internal.js',
    wasmBinaryPath: '/vendor/face-detection/vision_wasm_internal.wasm',
  }, { baseOptions: { modelAssetPath: '/vendor/face-detection/blaze_face_short_range.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: .45 })).catch(reason => { detector = undefined; throw reason; });
  return detector;
}

export async function detectPhotoCrop(file: File, frame: { width: number; height: number }, signal: AbortSignal) {
  signal.throwIfAborted();
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas'); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let faces: FaceBox[] = [], detectionFailed = false;
    try {
      const engine = await getDetector(); signal.throwIfAborted();
      faces = engine.detect(canvas).detections.flatMap(item => item.boundingBox ? [{ x: item.boundingBox.originX / canvas.width, y: item.boundingBox.originY / canvas.height, width: item.boundingBox.width / canvas.width, height: item.boundingBox.height / canvas.height }] : []);
    } catch (reason) { signal.throwIfAborted(); detectionFailed = true; void reason; }
    signal.throwIfAborted();
    return { crop: fitFaces(bitmap.width, bitmap.height, Math.max(1, frame.width), Math.max(1, frame.height), faces), faceCount: faces.length, detectionFailed };
  } finally { bitmap.close(); }
}
