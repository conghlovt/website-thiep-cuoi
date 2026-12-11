import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { adminAuthApi, AdminApiError, anonymousSession, type OwnerSession } from './adminAuthApi';

interface AuthContextValue {
  session: OwnerSession;
  loading: boolean;
  error: string;
  notice: string;
  acceptSession: (session: OwnerSession) => void;
  refresh: () => Promise<void>;
  handleFailure: (error: unknown) => Promise<void>;
  signOut: (all?: boolean) => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<OwnerSession>(anonymousSession);
  const [loading, setLoading] = useState(true), [error, setError] = useState(''), [notice, setNotice] = useState('');
  const current = useRef(session), sequence = useRef(0), request = useRef<AbortController | null>(null);
  const acceptSession = useCallback((next: OwnerSession) => {
    // A completed login/MFA/logout supersedes any earlier background session read.
    request.current?.abort(); sequence.current++;
    const allowed = next.state === 'ANONYMOUS' || next.user?.role === 'OWNER';
    const verified = allowed ? next : anonymousSession;
    current.current = verified; setSession(verified); setError('');
    setNotice(allowed ? '' : 'Tài khoản không có quyền Owner. Vui lòng đăng nhập bằng tài khoản quản trị được cấp.');
    setLoading(false);
  }, []);
  const load = useCallback(async (showLoading = false) => {
    request.current?.abort(); const controller = new AbortController(); request.current = controller;
    const version = ++sequence.current;
    if (showLoading) setLoading(true);
    try {
      const next = await adminAuthApi.session(controller.signal);
      if (controller.signal.aborted || version !== sequence.current) return;
      const expired = current.current.state !== 'ANONYMOUS' && next.state === 'ANONYMOUS';
      acceptSession(next);
      if (expired) setNotice('Phiên đăng nhập đã hết hạn hoặc bị thu hồi. Vui lòng đăng nhập lại.');
    } catch (failure) {
      if (controller.signal.aborted || version !== sequence.current) return;
      if (failure instanceof AdminApiError && [401, 403].includes(failure.status)) {
        current.current = anonymousSession; setSession(anonymousSession);
        setNotice('Phiên quản trị không còn khả dụng. Vui lòng đăng nhập lại.'); setError('');
      } else setError(failure instanceof Error ? failure.message : 'Chưa kiểm tra được phiên đăng nhập.');
    } finally { if (!controller.signal.aborted && version === sequence.current) setLoading(false); }
  }, [acceptSession]);
  const refresh = useCallback(() => load(true), [load]);
  const handleFailure = useCallback(async (failure: unknown) => {
    if (failure instanceof AdminApiError && [401, 403].includes(failure.status)) await load();
  }, [load]);
  const signOut = useCallback(async (all = false) => {
    await (all ? adminAuthApi.logoutAll : adminAuthApi.logout)(current.current.csrfToken);
    request.current?.abort(); sequence.current++;
    acceptSession(anonymousSession);
    setNotice(all ? 'Đã đăng xuất khỏi mọi thiết bị.' : 'Đã đăng xuất.');
  }, [acceptSession]);

  useEffect(() => {
    void load(true);
    return () => { request.current?.abort(); sequence.current++; };
  }, [load]);
  useEffect(() => {
    if (session.state === 'ANONYMOUS') return;
    const check = () => { if (document.visibilityState === 'visible') void load(); };
    window.addEventListener('focus', check);
    const interval = window.setInterval(check, 60_000);
    const expiry = session.expiresAt ? Date.parse(session.expiresAt) - Date.now() + 250 : Infinity;
    const timer = Number.isFinite(expiry) ? window.setTimeout(() => { void load(); }, Math.min(2_147_483_647, Math.max(250, expiry))) : undefined;
    return () => { window.removeEventListener('focus', check); window.clearInterval(interval); window.clearTimeout(timer); };
  }, [session.state, session.expiresAt, load]);
  return <AuthContext.Provider value={{ session, loading, error, notice, acceptSession, refresh, handleFailure, signOut }}>{children}</AuthContext.Provider>;
}

export function useAdminAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('Admin authentication provider is missing.');
  return value;
}
