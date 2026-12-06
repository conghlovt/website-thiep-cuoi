import { useSyncExternalStore } from 'react';
import { editorOwnerScope } from './editorStorage';

function subscribe(changed: () => void) {
  const storage = (event: StorageEvent) => { if (!event.key || event.key === 'tc_auth_token') changed(); };
  window.addEventListener('storage', storage);
  window.addEventListener('lovea-auth-change', changed);
  window.addEventListener('focus', changed);
  return () => { window.removeEventListener('storage', storage); window.removeEventListener('lovea-auth-change', changed); window.removeEventListener('focus', changed); };
}
export function useEditorAccountScope() { return useSyncExternalStore(subscribe, editorOwnerScope, () => 'guest'); }
