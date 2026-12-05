import { LoaderCircle } from "lucide-react";
import type { OAuthProvider, OAuthProviderId } from "../../../services/authService";

interface Props {
  providers: OAuthProvider[];
  status: "loading" | "ready" | "error";
  redirecting: OAuthProviderId | null;
  disabled: boolean;
  onStart: (provider: OAuthProviderId) => void;
  onRetry: () => void;
}
export function SocialSignIn({ providers, status, redirecting, disabled, onStart, onRetry }: Props) {
  const googleReady = providers.some(item => item.id === "google" && item.enabled);
  return <div className="account-social-block">
    <div className="lovea-social-options">
      <button type="button" data-provider="google" aria-describedby="lovea-social-note" disabled={disabled || status !== "ready" || !googleReady} onClick={() => onStart("google")}>
        {redirecting === "google" ? <LoaderCircle size={20} className="lovea-spinner" aria-hidden="true" /> : <img src="/media/lovea/account/google-g.png" width="20" height="20" alt="" />}
        <span>{redirecting === "google" ? "Đang chuyển đến Google" : "Tiếp tục với Google"}</span>
      </button>
    </div>
    <div id="lovea-social-note" className="account-social-status" aria-live="polite">
      {status === "loading" ? "Đang kiểm tra đăng nhập Google…" : status === "error" ? <><span>Chưa thể kết nối đăng nhập Google.</span><button type="button" onClick={onRetry} disabled={disabled}>Thử lại</button></> : !googleReady ? "Google hiện chưa sẵn sàng. Bạn có thể dùng email." : null}
    </div>
  </div>;
}
