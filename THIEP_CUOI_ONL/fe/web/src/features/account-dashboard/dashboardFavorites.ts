import { getAllTemplates } from '../../services/catalogService';

export const DASHBOARD_FAVORITES_EVENT = 'lovea-dashboard-favorites-change';
const allowedIds = new Set(getAllTemplates().filter(item => item.eventType === 'WEDDING').map(item => item.id));
const storageKey = (userId: string) => `lovea:dashboard:favorites:v1:${encodeURIComponent(userId.trim())}`;

export function readDashboardFavorites(userId: string): string[] {
  if (!userId.trim()) return [];
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey(userId)) ?? '[]');
    if (!Array.isArray(stored)) return [];
    return [...new Set(stored.filter((id): id is string => typeof id === 'string' && allowedIds.has(id)))];
  } catch { return []; }
}

export function toggleDashboardFavorite(userId: string, id: string): string[] {
  if (!userId.trim()) throw new Error('Vui lòng đăng nhập trước khi lưu mẫu yêu thích.');
  if (!allowedIds.has(id)) throw new Error('Mẫu thiệp này không còn trong bộ sưu tập cưới.');
  const current = readDashboardFavorites(userId);
  const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
  try { localStorage.setItem(storageKey(userId), JSON.stringify(next)); }
  catch { throw new Error('Chưa thể lưu mẫu yêu thích trên thiết bị này. Vui lòng thử lại.'); }
  window.dispatchEvent(new CustomEvent(DASHBOARD_FAVORITES_EVENT, { detail: { userId } }));
  return next;
}
