import { getStoredToken } from '../../services/apiClient';

/** Namespace only. Authorization always belongs to the server's verified JWT. */
export function editorOwnerScope(): string {
  const token = getStoredToken();
  if (!token) return 'guest';
  try {
    const body = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const subject = JSON.parse(atob(body)).sub;
    if (typeof subject === 'string' && /^[a-f0-9-]{36}$/i.test(subject)) return subject;
  } catch { /* An invalid session must never read the guest or another owner's drafts. */ }
  return 'invalid-session';
}

export const editorPagesKey = () => `lovea_editor_pages_v2:${editorOwnerScope()}`;
export const editorBackupPrefix = () => `lovea_editor_backup_v2:${editorOwnerScope()}:`;
