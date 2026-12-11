import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, ShieldCheck, LoaderCircle } from "lucide-react";
import { authService } from "../../../services/authService";
import { ApiError } from "../../../services/apiClient";
import { accountReturnPath } from "../../../services/billingService";
import { LoveaImage } from "../LoveaImage";
import { notifyAccountSession } from "../useAccountSession";
import { usePublicMetadata } from "../usePublicMetadata";
import { SocialSignIn } from "../account/SocialSignIn";
import { useSocialSignIn } from "../account/useSocialSignIn";
import "../../../styles/lovea-pages.css";
import "../../../styles/lovea-account-compact.css";

type AccountMode = "login" | "register";
function AccountPanel({ mode }: { mode: AccountMode }) {
  const register = mode === "register";
  const navigate = useNavigate();
  const socialErrorBox = useRef<HTMLDivElement>(null);
  const social = useSocialSignIn(socialErrorBox);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const errorBox = useRef<HTMLDivElement>(null);
  const mounted = useRef(true);
  const busy = pending || social.completing || social.redirecting !== null;
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") || "").trim();
    const password = String(values.get("password") || "");
    const fullName = String(values.get("fullName") || "").trim();
    setError(""); social.dismissError(); setPending(true);
    try {
      if (register && !fullName) throw new Error("Vui lòng nhập họ và tên.");
      const response = register ? await authService.register(email, password, fullName) : await authService.login(email, password);
      if (!response?.token || !response.user) throw new Error("Chưa nhận được xác nhận từ máy chủ. Vui lòng thử lại.");
      notifyAccountSession();
      if (mounted.current) navigate(accountReturnPath(), { replace: true });
    } catch (reason) {
      if (!mounted.current) return;
      const message = reason instanceof ApiError
        ? reason.status === 401 ? "Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại."
          : reason.status >= 500 ? "Máy chủ tài khoản chưa sẵn sàng. Vui lòng thử lại sau." : reason.message
        : reason instanceof TypeError ? "Không thể kết nối máy chủ. Kiểm tra kết nối và thử lại."
          : reason instanceof Error ? reason.message : "Chưa thể tiếp tục. Vui lòng thử lại.";
      setError(message); requestAnimationFrame(() => errorBox.current?.focus());
    } finally { if (mounted.current) setPending(false); }
  };
  return <div className="lovea-account-paper">
    <nav className="account-mode-nav" aria-label="Đăng nhập hoặc tạo tài khoản">
      <Link to="/dang-nhap" aria-current={!register ? "page" : undefined}>Đăng nhập</Link>
      <Link to="/dang-ky" aria-current={register ? "page" : undefined}>Đăng ký</Link>
    </nav>
    <h1>{register ? "Tạo tài khoản" : "Đăng nhập"}</h1>
    <p className="account-intro">{register ? "Tạo thiệp, lưu thiết kế và quản lý lời mời." : "Tiếp tục với thiệp và lời mời của bạn."}</p>
    <SocialSignIn providers={social.providers} status={social.status} redirecting={social.redirecting} disabled={busy} onStart={id => { setError(""); social.start(id); }} onRetry={social.retry} />
    <div ref={socialErrorBox} role={social.error ? "alert" : undefined} tabIndex={-1} className={social.error ? "lovea-account-error" : undefined}>{social.error}</div>
    {social.completing && <p className="account-completing" role="status"><LoaderCircle size={17} className="lovea-spinner" aria-hidden="true" />Đang hoàn tất đăng nhập…</p>}
    <div className="account-email-divider" aria-hidden="true">hoặc dùng email</div>
    <form className="lovea-account-form" onSubmit={submit} aria-busy={busy}>
      <fieldset disabled={busy}>
        <legend className="lovea-visually-hidden">{register ? "Đăng ký bằng email" : "Đăng nhập bằng email"}</legend>
        {register && <label htmlFor="lovea-full-name">Họ và tên<input id="lovea-full-name" name="fullName" autoComplete="name" maxLength={150} required /></label>}
        <label htmlFor="lovea-email">Email<input id="lovea-email" type="email" name="email" autoComplete="email" required maxLength={254} inputMode="email" /></label>
        <label htmlFor="lovea-password">Mật khẩu{register && <span className="lovea-field-hint">6–50 ký tự</span>}</label>
        <div className="lovea-password-field"><input id="lovea-password" name="password" type={showPassword ? "text" : "password"} autoComplete={register ? "new-password" : "current-password"} required minLength={register ? 6 : undefined} maxLength={register ? 50 : undefined} aria-describedby={register ? "lovea-password-hint" : undefined} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={showPassword}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        {register && <span id="lovea-password-hint" className="lovea-visually-hidden">Mật khẩu từ 6 đến 50 ký tự.</span>}
        {register && <label className="lovea-agreement"><input type="checkbox" name="agreement" required /><span>Tôi đồng ý với <Link to="/phap-ly?tab=terms">Điều khoản</Link> và <Link to="/phap-ly?tab=privacy">Chính sách bảo mật</Link>.</span></label>}
        <button className="lovea-button lovea-account-submit" type="submit">{pending ? <><LoaderCircle size={18} className="lovea-spinner" aria-hidden="true" />Đang xử lý…</> : <>{register ? "Tạo tài khoản" : "Đăng nhập"}<ArrowRight size={17} aria-hidden="true" /></>}</button>
      </fieldset>
      <div ref={errorBox} role={error ? "alert" : undefined} tabIndex={-1} className={error ? "lovea-account-error" : undefined}>{error}</div>
    </form>
    <div className="lovea-account-privacy"><ShieldCheck size={17} aria-hidden="true" /><p>Thông tin của bạn được xử lý theo <Link to="/phap-ly?tab=privacy">Chính sách bảo mật</Link>.</p></div>
  </div>;
}
export function AccountPage({ mode }: { mode: AccountMode }) {
  usePublicMetadata(mode === "register" ? "Tạo tài khoản Lovea" : "Đăng nhập vào Lovea", mode === "register" ? "/dang-ky" : "/dang-nhap", "Bắt đầu tạo thiệp và quản lý lời mời của bạn trên Lovea.");
  return <div className="lovea-marketing lovea-public-page lovea-account-page">
    <section className="lovea-account-scene" aria-label="Tài khoản Lovea">
      <div className="lovea-account-photo"><LoveaImage src="/images/covers/v5/L122/photo.webp" alt="Cặp đôi trong ngày cưới dưới vòm hoa trắng" width="1024" height="1536" loading="lazy" decoding="async" /><div className="account-photo-caption">Kể câu chuyện tình yêu<br /><em>theo cách của bạn.</em></div></div>
      <AccountPanel key={mode} mode={mode} />
    </section>
  </div>;
}
