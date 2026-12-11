import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Copy, Download, Eye, EyeOff, LockKeyhole, Moon, Sun } from 'lucide-react';
import { AdminAuthProvider, useAdminAuth } from './AdminAuthContext';
import { adminAuthApi, type MfaEnrollment } from './adminAuthApi';
import { OwnerWorkspace } from './OwnerWorkspace';
import './admin-auth.css';

function Brand() {
  return <span className="owner-brand"><img src="/lovea-mark.svg" width="36" height="36" alt="" /><span>Lovea <span>Control Center</span></span></span>;
}
function ThemeControl() {
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('lovea_control_theme') === 'dark'; } catch { return false; } });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('lovea_control_theme', dark ? 'dark' : 'light'); } catch { /* Theme is optional. */ }
  }, [dark]);
  return <button className="owner-icon-button" type="button" onClick={() => setDark(!dark)} aria-label={dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>;
}
function ErrorText({ text }: { text: string }) { return text ? <p className="owner-error" role="alert">{text}</p> : null; }
function LoadingSession() {
  const auth = useAdminAuth();
  return <div className="owner-loading"><Brand />{auth.error ? <><ErrorText text={auth.error} /><button className="glass-btn-secondary owner-button" onClick={() => { void auth.refresh(); }}>Thử lại</button></> : <p role="status">Đang kiểm tra phiên đăng nhập…</p>}</div>;
}
function safeReturnPath(value: unknown) { return typeof value === 'string' && (value === '/admin' || value.startsWith('/admin/')) && !value.startsWith('/admin/login') ? value : '/admin'; }

function LoginPage() {
  const auth = useAdminAuth(), location = useLocation();
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState(''), [recovery, setRecovery] = useState(false), [enrollment, setEnrollment] = useState<MfaEnrollment | null>(null);
  const [codes, setCodes] = useState<string[]>([]), [savedCodes, setSavedCodes] = useState(false);
  const [pending, setPending] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState('');
  const codeRef = useRef<HTMLInputElement | null>(null);
  const stage = auth.session.state;
  useEffect(() => {
    setCode(''); setError(''); setMessage('');
    if (stage !== 'MFA_SETUP_REQUIRED') setEnrollment(null);
    if (stage === 'ANONYMOUS') { setCodes([]); setSavedCodes(false); setPassword(''); }
  }, [stage]);
  useEffect(() => { if (stage === 'MFA_REQUIRED' || enrollment) codeRef.current?.focus(); }, [stage, enrollment]);
  if (auth.loading) return <LoadingSession />;
  if (stage === 'AUTHENTICATED' && !codes.length) return <Navigate to={safeReturnPath((location.state as { from?: unknown } | null)?.from)} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault(); if (pending) return; setPending(true); setError(''); setMessage('');
    try {
      if (stage === 'ANONYMOUS') {
        auth.acceptSession(await adminAuthApi.login(email.trim(), password)); setPassword('');
      } else {
        const result = await (recovery ? adminAuthApi.recover : adminAuthApi.verify)(code.trim(), auth.session.csrfToken);
        if (result.recoveryCodes?.length) { setCodes(result.recoveryCodes); setSavedCodes(false); }
        auth.acceptSession(result.session); setCode(''); setEnrollment(null);
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Chưa đăng nhập được. Vui lòng thử lại.');
      if (stage !== 'ANONYMOUS') await auth.handleFailure(failure);
    } finally { setPending(false); }
  }
  async function enroll() {
    setPending(true); setError('');
    try { setEnrollment(await adminAuthApi.enroll(auth.session.csrfToken)); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Chưa tạo được khóa xác thực.'); await auth.handleFailure(failure); }
    finally { setPending(false); }
  }
  async function backToLogin() {
    setPending(true); setError('');
    try { await auth.signOut(); setEnrollment(null); setCode(''); setRecovery(false); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Chưa kết thúc được phiên.'); }
    finally { setPending(false); }
  }
  async function copy(value: string, label: string) {
    try { await navigator.clipboard.writeText(value); setMessage(label); }
    catch { setError('Trình duyệt chưa cho sao chép. Hãy chọn nội dung và sao chép thủ công.'); }
  }
  const downloadCodes = () => {
    const blob = new Blob(['Lovea Control Center — mã khôi phục\nMỗi mã chỉ sử dụng một lần. Giữ tệp này riêng tư.\n\n', codes.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'lovea-recovery-codes.txt'; anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const title = codes.length ? 'Lưu mã khôi phục' : stage === 'MFA_SETUP_REQUIRED' ? 'Thiết lập xác thực hai bước' : stage === 'MFA_REQUIRED' ? (recovery ? 'Dùng mã khôi phục' : 'Xác thực tài khoản') : 'Đăng nhập quản trị';
  return <div className="owner-auth-page">
    <header className="owner-auth-header"><Brand /><ThemeControl /></header>
    <main className="owner-auth-main">
      <section className="owner-auth-sheet" aria-labelledby="owner-auth-heading">
        <LockKeyhole className="owner-auth-symbol" size={26} aria-hidden="true" />
        <h1 id="owner-auth-heading">{title}</h1>
        <p className="owner-intro">{codes.length ? 'Các mã này chỉ hiển thị một lần. Cất ở nơi riêng tư để vào lại khi không còn ứng dụng xác thực.' : stage === 'ANONYMOUS' ? 'Dùng tài khoản Owner để vào Lovea Control Center.' : stage === 'MFA_SETUP_REQUIRED' ? 'Bảo vệ tài khoản Owner bằng ứng dụng Google Authenticator, Microsoft Authenticator hoặc ứng dụng tương thích.' : recovery ? 'Nhập một mã chưa sử dụng. Mã sẽ hết hiệu lực sau khi đăng nhập thành công.' : 'Nhập mã sáu số đang hiển thị trong ứng dụng xác thực của bạn.'}</p>
        {auth.notice && !codes.length && <p className="owner-notice" role="status">{auth.notice}</p>}
        {auth.error && <><ErrorText text={auth.error} /><button className="owner-link-button" type="button" onClick={() => { void auth.refresh(); }}>Kiểm tra lại kết nối</button></>}
        {codes.length ? <>
          <ul className="owner-recovery-codes" aria-label="Mã khôi phục">{codes.map(value => <li key={value}><code>{value}</code></li>)}</ul>
          <div className="owner-action-row"><button className="glass-btn-secondary owner-button" type="button" onClick={() => { void copy(codes.join('\n'), 'Đã sao chép mã khôi phục.'); }}><Copy size={17} />Sao chép</button><button className="glass-btn-secondary owner-button" type="button" onClick={downloadCodes}><Download size={17} />Tải mã</button></div>
          <label className="owner-check"><input type="checkbox" checked={savedCodes} onChange={event => setSavedCodes(event.target.checked)} />Tôi đã cất các mã khôi phục ở nơi an toàn</label>
          <button className="glass-btn-primary owner-button owner-full" type="button" disabled={!savedCodes} onClick={() => { setCodes([]); setMessage(''); }}>Vào Control Center</button>
        </> : stage === 'MFA_SETUP_REQUIRED' && !enrollment ? <button className="glass-btn-primary owner-button owner-full" type="button" disabled={pending} onClick={() => { void enroll(); }}>{pending ? 'Đang chuẩn bị…' : 'Tạo khóa xác thực'}</button> : <>
          {enrollment && <div className="owner-enrollment">
            <p>Trong ứng dụng xác thực, chọn <strong>Thêm tài khoản → Nhập khóa thiết lập</strong>. Loại khóa: dựa trên thời gian.</p>
            <label>Khóa thiết lập<input className="glass-input owner-secret" type="text" readOnly value={enrollment.secret} onFocus={event => event.target.select()} /></label>
            <button className="glass-btn-secondary owner-button owner-full" type="button" onClick={() => { void copy(enrollment.secret, 'Đã sao chép khóa thiết lập.'); }}><Copy size={17} />Sao chép khóa</button>
            {enrollment.otpauthUri.startsWith('otpauth://totp/') && <a className="owner-link" href={enrollment.otpauthUri}>Mở ứng dụng xác thực trên thiết bị này <ArrowUpRight size={15} /></a>}
          </div>}
          <form onSubmit={event => { void submit(event); }}>
            {stage === 'ANONYMOUS' ? <>
              <label htmlFor="owner-email">Email<input id="owner-email" className="glass-input" type="email" autoComplete="username" required maxLength={255} value={email} onChange={event => setEmail(event.target.value)} disabled={pending} autoFocus /></label>
              <label htmlFor="owner-password">Mật khẩu<span className="owner-password-field"><input id="owner-password" className="glass-input" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required maxLength={200} value={password} onChange={event => setPassword(event.target.value)} disabled={pending} /><button type="button" className="owner-icon-button" aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button></span></label>
            </> : <label htmlFor="owner-code">{recovery ? 'Mã khôi phục' : 'Mã xác thực sáu số'}<input ref={codeRef} id="owner-code" className="glass-input owner-code" type="text" inputMode={recovery ? 'text' : 'numeric'} autoComplete={recovery ? 'off' : 'one-time-code'} required minLength={recovery ? 1 : 6} maxLength={recovery ? 100 : 6} pattern={recovery ? undefined : '[0-9]{6}'} value={code} onChange={event => setCode(recovery ? event.target.value : event.target.value.replace(/\D/g, '').slice(0, 6))} disabled={pending} /></label>}
            <button className="glass-btn-primary owner-button owner-full" type="submit" disabled={pending}>{pending ? 'Đang xác thực…' : stage === 'ANONYMOUS' ? 'Tiếp tục đăng nhập' : 'Xác minh và đăng nhập'}</button>
          </form>
        </>}
        <ErrorText text={error} />{message && <p className="owner-notice" role="status">{message}</p>}
        {stage === 'MFA_REQUIRED' && <button type="button" className="owner-link-button" disabled={pending} onClick={() => { setRecovery(!recovery); setCode(''); setError(''); }}>{recovery ? 'Dùng mã từ ứng dụng xác thực' : 'Không dùng được ứng dụng? Dùng mã khôi phục'}</button>}
        {stage !== 'ANONYMOUS' && !codes.length && <button type="button" className="owner-back-button" disabled={pending} onClick={() => { void backToLogin(); }}><ArrowLeft size={16} />Quay lại đăng nhập</button>}
      </section>
    </main>
    <footer className="owner-auth-footer">Nền tảng thiệp cưới trực tuyến Lovea</footer>
  </div>;
}

export default function AdminAuthApp() {
  return <BrowserRouter><AdminAuthProvider><Routes><Route path="/admin/login" element={<LoginPage />} /><Route path="/admin/*" element={<OwnerWorkspace />} /><Route path="*" element={<Navigate to="/admin" replace />} /></Routes></AdminAuthProvider></BrowserRouter>;
}
