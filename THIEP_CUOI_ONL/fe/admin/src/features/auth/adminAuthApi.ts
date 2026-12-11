export interface OwnerProfile { id: string; email: string; fullName: string; role: string }
export interface OwnerSession {
  state: 'ANONYMOUS' | 'MFA_SETUP_REQUIRED' | 'MFA_REQUIRED' | 'AUTHENTICATED';
  user: OwnerProfile | null;
  csrfToken: string | null;
  expiresAt: string | null;
}
export interface OwnerSessionDevice { id: string; createdAt: string; expiresAt: string; lastSeenAt: string; current: boolean }
export interface OwnerDashboard { totalCustomers: number; totalInvitations: number; publishedInvitations: number; totalTemplates: number; pendingOrders: number }
export interface MfaEnrollment { secret: string; otpauthUri: string }
export interface MfaResult { session: OwnerSession; recoveryCodes: string[] }

export const anonymousSession: OwnerSession = { state: 'ANONYMOUS', user: null, csrfToken: null, expiresAt: null };

export class AdminApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.name = 'AdminApiError'; this.status = status; }
}

export async function adminRequest<T>(path: string, options: { method?: string; body?: unknown; csrf?: string | null; signal?: AbortSignal } = {}): Promise<T> {
  const method = options.method || 'GET';
  const headers = new Headers({ Accept: 'application/json' });
  if (method !== 'GET' && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (options.csrf) headers.set('X-Admin-CSRF', options.csrf);
  let response: Response;
  try {
    response = await fetch(path, { method, headers, credentials: 'include', cache: 'no-store',
      body: method === 'GET' ? undefined : options.body instanceof FormData ? options.body : JSON.stringify(options.body ?? {}), signal: options.signal });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new AdminApiError('Chưa kết nối được máy chủ. Kiểm tra mạng và thử lại.', 0);
  }
  if (response.status === 204) return undefined as T;
  const envelope = await response.json().catch(() => null) as { success?: boolean; message?: string; data?: T } | null;
  if (!response.ok || !envelope || envelope.success === false) {
    throw new AdminApiError(envelope?.message || (response.status === 429 ? 'Bạn thử quá nhiều lần. Vui lòng chờ rồi thử lại.' : 'Chưa xử lý được yêu cầu. Vui lòng thử lại.'), response.status);
  }
  return envelope.data as T;
}

export const adminAuthApi = {
  session: (signal?: AbortSignal) => adminRequest<OwnerSession>('/api/v1/admin-auth/session', { signal }),
  login: (email: string, password: string) => adminRequest<OwnerSession>('/api/v1/admin-auth/login', { method: 'POST', body: { email, password } }),
  enroll: (csrf: string | null) => adminRequest<MfaEnrollment>('/api/v1/admin-auth/mfa/enroll', { method: 'POST', csrf }),
  verify: (code: string, csrf: string | null) => adminRequest<MfaResult>('/api/v1/admin-auth/mfa/verify', { method: 'POST', body: { code }, csrf }),
  recover: (code: string, csrf: string | null) => adminRequest<MfaResult>('/api/v1/admin-auth/mfa/recover', { method: 'POST', body: { code }, csrf }),
  logout: (csrf: string | null) => adminRequest<void>('/api/v1/admin-auth/logout', { method: 'POST', csrf }),
  logoutAll: (csrf: string | null) => adminRequest<void>('/api/v1/admin-auth/logout-all', { method: 'POST', csrf }),
  sessions: (signal?: AbortSignal) => adminRequest<OwnerSessionDevice[]>('/api/v1/admin/sessions', { signal }),
  revoke: (id: string, csrf: string | null) => adminRequest<void>(`/api/v1/admin/sessions/${encodeURIComponent(id)}`, { method: 'DELETE', csrf }),
  dashboard: (signal?: AbortSignal) => adminRequest<OwnerDashboard>('/api/v1/admin/dashboard', { signal }),
};
