import { useEffect, useState } from "react";
import { authService, type UserProfile } from "../../services/authService";

export function notifyAccountSession() {
  window.dispatchEvent(new Event("lovea-session-change"));
}

export function useAccountSession() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    let mounted = true,
      revision = 0;
    const refresh = async () => {
      const current = ++revision;
      try {
        const profile = await authService.getCurrentUser();
        if (mounted && current === revision) { setUser(profile); setStatus('ready'); }
      } catch {
        if (mounted && current === revision) { setUser(null); setStatus('error'); }
      }
    };
    const changed = () => { setUser(null); setStatus('loading'); void refresh(); };
    const storageChanged = (event: StorageEvent) => { if (event.key === null || event.key === 'tc_auth_token') changed(); };
    void refresh();
    window.addEventListener("lovea-session-change", changed);
    window.addEventListener("storage", storageChanged);
    return () => {
      mounted = false;
      window.removeEventListener("lovea-session-change", changed);
      window.removeEventListener("storage", storageChanged);
    };
  }, []);
  return {
    user,
    status,
    retry: notifyAccountSession,
    logout: async (): Promise<boolean> => {
      try {
        await authService.logout();
        notifyAccountSession();
        return true;
      } catch {
        window.alert('Chưa thể đăng xuất an toàn. Vui lòng kiểm tra kết nối và thử lại.');
        return false;
      }
    },
  };
}
