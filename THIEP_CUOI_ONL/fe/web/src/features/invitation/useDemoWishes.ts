import { useMemo } from 'react';
import type { GuestWish } from './demoWishes';
import { PREVIEW_MESSAGES_CONFIG } from './previewMessagesConfig';

function readWishes(key: string): GuestWish[] {
  try {
    const data: unknown = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (Array.isArray(data) && data.length <= PREVIEW_MESSAGES_CONFIG.storage.maxMessages && data.every(item => item &&
      ['id', 'senderName', 'avatarColor', 'avatarInitial', 'message', 'timeAgo'].every(field => typeof item[field] === 'string'))) {
      const seedIds = new Set(PREVIEW_MESSAGES_CONFIG.seeds.map(wish => wish.id));
      const localMessages = data.filter(item => !seedIds.has(item.id));
      return [...localMessages, ...PREVIEW_MESSAGES_CONFIG.seeds]
        .slice(0, PREVIEW_MESSAGES_CONFIG.storage.maxMessages);
    }
  } catch { /* A blocked or invalid session store falls back to seed data. */ }
  return PREVIEW_MESSAGES_CONFIG.seeds.map(wish => ({ ...wish }));
}

/** Demo-only fixtures and local additions, never actual guest submissions. */
export function useDemoWishes(templateId: string) {
  const key = `${PREVIEW_MESSAGES_CONFIG.storage.prefix}${templateId}`;
  const wishes = useMemo(() => readWishes(key), [key]);
  return { wishes };
}
