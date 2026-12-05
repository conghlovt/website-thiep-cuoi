import manifest from './interior-strips.json';

export const STRIP_WIDTH = 500;
export const STRIP_HEIGHT = 1000;
const MAX_DECODED_IMAGES = 16;
type StripDocument = { height: number; count: number; revision?: string };
type Asset = { image: HTMLImageElement; ready: boolean; promise: Promise<HTMLImageElement> };
const documents: Record<string, StripDocument> = manifest;
const assets = new Map<string, Asset>();
const targets = new Map<Element, string>();
let observer: IntersectionObserver | undefined;

export const getStripDocument = (slug: string): StripDocument | undefined => documents[slug];
export const stripUrl = (slug: string, index: number) => `/images/card-interiors/${encodeURIComponent(slug)}/${index}.webp?v=${documents[slug]?.revision || '1'}`;

/** Bounded decoded-image LRU; no invitation runtime, media, timers or DOM per idle card. */
export function prepareStrip(slug: string, index = 0, urgent = false): Asset {
  const url = stripUrl(slug, index);
  const cached = assets.get(url);
  if (cached) {
    assets.delete(url); assets.set(url, cached);
    if (urgent) cached.image.fetchPriority = 'high';
    return cached;
  }
  const image = new Image(STRIP_WIDTH, Math.min(STRIP_HEIGHT, (documents[slug]?.height || STRIP_HEIGHT) - index * STRIP_HEIGHT));
  image.alt = ''; image.draggable = false; image.decoding = 'async'; image.fetchPriority = urgent ? 'high' : 'low';
  const asset: Asset = { image, ready: false, promise: Promise.resolve(image) };
  asset.promise = new Promise<HTMLImageElement>((resolve, reject) => {
    image.onload = () => {
      void image.decode().catch(() => {}).then(() => {
        image.onload = null; image.onerror = null; asset.ready = true; resolve(image);
      });
    };
    image.onerror = () => { image.onload = null; image.onerror = null; if (assets.get(url) === asset) assets.delete(url); reject(Error('Card preview image unavailable')); };
    image.src = url;
  });
  void asset.promise.catch(() => {});
  assets.set(url, asset);
  while (assets.size > MAX_DECODED_IMAGES) assets.delete(assets.keys().next().value!);
  return asset;
}

/** Prepare only the first strip near the viewport; share one observer across duplicate rails. */
export function prepareVisibleCard(element: Element, slug: string): () => void {
  if (!getStripDocument(slug)) return () => {};
  observer ??= new IntersectionObserver(entries => {
    if (document.hidden) return;
    for (const entry of entries) {
      const target = targets.get(entry.target);
      if (entry.isIntersecting && target) prepareStrip(target);
    }
  }, { rootMargin: '240px 120px' });
  targets.set(element, slug); observer.observe(element);
  return () => { observer?.unobserve(element); targets.delete(element); if (!targets.size) { observer?.disconnect(); observer = undefined; } };
}
