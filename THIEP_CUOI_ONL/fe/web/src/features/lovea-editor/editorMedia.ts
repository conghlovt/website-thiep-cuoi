import { getStoredToken, requestApi } from '../../services/apiClient';
import { canonicalLoveaAssetPath } from '../../utils/loveaAssetPath';
import type { LoveaNodeOverride } from './loveaTypes';

export interface EditorMediaAsset {
  id: string; url: string; previewUrl: string; thumbnailUrl: string; fileName: string;
  sizeBytes: number; contentType: string; width: number; height: number; usageCount: number; createdAt: string;
}
export interface EditorMediaPage { items: EditorMediaAsset[]; total: number; hasNext: boolean }
let cacheAccount: string | null = null;
const previews = new Map<string, string>();
function cacheForAccount() {
  const account = getStoredToken();
  if (account !== cacheAccount) { previews.clear(); cacheAccount = account; }
  return account;
}
export function rememberMediaAssets(assets: EditorMediaAsset[]): void {
  cacheForAccount(); for (const asset of assets) previews.set(asset.url, asset.previewUrl);
}
export function resolveEditorImageUrl(url: string): string { cacheForAccount(); return previews.get(url) || canonicalLoveaAssetPath(url); }
export function editorMediaIds(design: Record<string, LoveaNodeOverride>, extraUrls: Array<string | undefined> = []): string[] {
  return [...new Set([...Object.values(design).map(node => node.imageUrl), ...extraUrls].flatMap(url => url?.match(/^\/api\/v1\/media\/([a-f0-9-]{36})\/content$/i)?.[1] || []))];
}
export function resolveEditorDesignImages(design: Record<string, LoveaNodeOverride>): Record<string, LoveaNodeOverride> {
  let changed = false;
  const result = Object.fromEntries(Object.entries(design).map(([id, node]) => {
    const imageUrl = node.imageUrl && resolveEditorImageUrl(node.imageUrl);
    if (imageUrl && imageUrl !== node.imageUrl) { changed = true; return [id, { ...node, imageUrl }]; }
    return [id, node];
  }));
  return changed ? result : design;
}
export async function hydrateEditorMedia(ids: string[], signal?: AbortSignal): Promise<void> {
  const account = cacheForAccount();
  if (!account || !ids.length) return;
  const assets = await requestApi<EditorMediaAsset[]>('/api/v1/media/resolve', { method: 'POST', body: JSON.stringify(ids), signal });
  if (account !== getStoredToken()) return;
  rememberMediaAssets(assets);
}
export async function listEditorMedia(query: string, order: string, page: number, signal?: AbortSignal, kind = 'image'): Promise<EditorMediaPage> {
  const token = getStoredToken();
  const result = await requestApi<EditorMediaPage>(`/api/v1/media?${new URLSearchParams({ query, order, page: String(page), size: '24', kind })}`, { signal });
  if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi.');
  rememberMediaAssets(result.items); return result;
}
async function imageThumbnail(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    if (bitmap.width * bitmap.height > 40_000_000) throw new Error('Ảnh vượt giới hạn 40 megapixel.');
    const ratio = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(bitmap.width * ratio)); canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext('2d'); if (!context) throw new Error('Trình duyệt chưa xử lý được ảnh này.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Chưa tạo được ảnh thu nhỏ.')), 'image/png'));
  } finally { bitmap.close(); }
}
export async function uploadEditorMedia(file: File, signal?: AbortSignal): Promise<EditorMediaAsset> {
  if (!getStoredToken()) throw new Error('Vui lòng đăng nhập để tải ảnh vào thư viện riêng. Ảnh hiện tại được giữ nguyên.');
  if (!file.size || file.size > 20 * 1024 * 1024) throw new Error('Tệp phải có dung lượng tối đa 20 MB.');
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/mp3'].includes(file.type)) throw new Error('Chọn ảnh JPG, PNG, WebP, GIF hoặc tệp MP3.');
  const token = getStoredToken();
  const form = new FormData(); form.set('file', file);
  if (file.type.startsWith('image/')) {
    try { form.set('thumbnail', await imageThumbnail(file), 'thumbnail.png'); }
    catch { throw new Error('Chưa đọc được ảnh này. Hãy dùng ảnh JPG, PNG hoặc WebP hợp lệ, tối đa 40 megapixel.'); }
  }
  if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Chưa tải tệp lên tài khoản khác.');
  if (signal?.aborted) throw new DOMException('Upload cancelled', 'AbortError');
  const asset = await requestApi<EditorMediaAsset>('/api/v1/media/upload', { method: 'POST', body: form, signal });
  if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Chưa thay ảnh trong thiệp.');
  rememberMediaAssets([asset]); return asset;
}
export async function migrateBase64Media(design: Record<string, LoveaNodeOverride>): Promise<Record<string, LoveaNodeOverride>> {
  const token = getStoredToken();
  const next = { ...design };
  const migrated = new Map<string, string>();
  for (const [id, node] of Object.entries(design)) {
    if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Chưa chuyển ảnh sang tài khoản khác.');
    if (!node.imageUrl?.startsWith('data:image/')) continue;
    let url = migrated.get(node.imageUrl);
    if (!url) {
      const blob = await (await fetch(node.imageUrl)).blob();
      if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Chưa tải ảnh lên tài khoản khác.');
      const asset = await uploadEditorMedia(new File([blob], `anh-khoi-phuc-${id}.png`, { type: blob.type }));
      url = asset.url; migrated.set(node.imageUrl, url);
    }
    next[id] = { ...node, imageUrl: url };
  }
  return next; // Caller replaces only after every upload succeeds and a full backup exists.
}
