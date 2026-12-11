import { useCallback, useEffect, useState, type RefObject } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { authService, type OAuthProvider, type OAuthProviderId } from "../../../services/authService";
import { notifyAccountSession } from "../useAccountSession";
import { accountReturnPath } from "../../../services/billingService";

const callbackMessages: Record<string, string> = {
  access_denied: "Bạn đã hủy đăng nhập. Bạn có thể thử lại hoặc dùng email.",
  provider_unavailable: "Cách đăng nhập này hiện chưa sẵn sàng. Vui lòng dùng email.",
  email_required: "Tài khoản này chưa chia sẻ email. Hãy thử Google hoặc đăng nhập bằng email.",
  email_unverified: "Email của tài khoản chưa được xác minh. Vui lòng xác minh hoặc dùng email để đăng nhập.",
  email_conflict: "Email này đã có tài khoản Lovea. Vui lòng đăng nhập bằng email để tiếp tục.",
  session_expired: "Phiên đăng nhập đã hết hạn. Vui lòng thử lại.",
  oauth_failed: "Chưa thể hoàn tất đăng nhập. Vui lòng thử lại hoặc dùng email.",
};

export function useSocialSignIn(errorRef: RefObject<HTMLDivElement | null>) {
  const [providers, setProviders] = useState<OAuthProvider[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [revision, setRevision] = useState(0);
  const [redirecting, setRedirecting] = useState<OAuthProviderId | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useSearchParams();
  const navigate = useNavigate();
  const outcome = search.get("oauth");
  const reason = search.get("reason");
  const callbackError = outcome && outcome !== "success"
    ? reason && Object.hasOwn(callbackMessages, reason) ? callbackMessages[reason] : callbackMessages.oauth_failed
    : "";
  const completing = outcome === "success" && !error;
  const clearCallback = useCallback(() => setSearch(current => { const next = new URLSearchParams(current); next.delete("oauth"); next.delete("reason"); return next; }, { replace: true }), [setSearch]);
  const dismissError = () => { setError(""); if (outcome && outcome !== "success") clearCallback(); };

  useEffect(() => {
    const controller = new AbortController();
    void authService.getOAuthProviders(controller.signal).then(data => {
      if (!controller.signal.aborted) { setProviders(data); setStatus("ready"); }
    }).catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    if (!outcome) return;
    let active = true;
    if (outcome !== "success") {
      const frame = requestAnimationFrame(() => errorRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
    void authService.exchangeOAuth().then(() => {
      if (active) { notifyAccountSession(); navigate(accountReturnPath(), { replace: true }); }
    }).catch(() => {
      if (!active) return;
      setError(callbackMessages.session_expired);
      clearCallback();
      requestAnimationFrame(() => errorRef.current?.focus());
    });
    return () => { active = false; };
  }, [outcome, navigate, clearCallback, errorRef]);

  useEffect(() => {
    const restore = (event: PageTransitionEvent) => { if (event.persisted) setRedirecting(null); };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  const retry = useCallback(() => { setStatus("loading"); setRevision(value => value + 1); }, []);
  const start = (id: OAuthProviderId) => {
    const provider = providers.find(item => item.id === id);
    if (status !== "ready" || !provider?.enabled || redirecting || completing) return;
    dismissError(); setRedirecting(id);
    window.location.assign(`/oauth2/authorization/${id}`);
  };
  return { providers, status, redirecting, completing, error: error || callbackError, retry, start, dismissError };
}
