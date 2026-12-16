import { useEffect, useRef, useState } from 'react';
import { BANKS, generateQR } from 'vietqr';
import { resolveEditorImageUrl, uploadEditorMedia } from './editorMedia';
import type { LoveaBankAccount, LoveaPageSettings } from './loveaTypes';

type Role = LoveaBankAccount['role'];
const supportedBanks = BANKS.filter(bank => bank.transferSupported === 1).sort((left, right) => left.shortName.localeCompare(right.shortName, 'vi'));

export function EditorGiftSettings({ settings, onChange }: { settings: LoveaPageSettings; onChange: (patch: Partial<LoveaPageSettings>) => void }) {
  const [busyRole, setBusyRole] = useState<Role | null>(null);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const accounts = settings.qrBankAccounts || [];

  const getAccount = (role: Role): LoveaBankAccount => accounts.find(item => item.role === role) || {
    id: role, role, bankName: '', bankBin: '', accountNumber: '', accountHolder: '',
  };

  const saveAccount = (account: LoveaBankAccount) => {
    onChange({ qrBankAccounts: [...accounts.filter(item => item.role !== account.role), account] });
  };

  const updateAccount = (role: Role, patch: Partial<LoveaBankAccount>) => {
    const current = getAccount(role);
    const detailsChanged = ['bankBin', 'bankName', 'accountNumber', 'accountHolder'].some(key =>
      Object.prototype.hasOwnProperty.call(patch, key) && patch[key as keyof LoveaBankAccount] !== current[key as keyof LoveaBankAccount]);
    saveAccount({ ...current, ...patch, ...(detailsChanged ? { qrImageUrl: undefined } : {}) });
  };

  const withBusy = async (role: Role, action: (signal: AbortSignal) => Promise<void>) => {
    const next = new AbortController();
    controller.current?.abort();
    controller.current = next;
    setBusyRole(role);
    setError('');
    try {
      await action(next.signal);
    } catch (cause) {
      if (!next.signal.aborted) setError(cause instanceof Error ? cause.message : 'Chưa tạo hoặc tải được mã QR.');
    } finally {
      if (!next.signal.aborted) setBusyRole(null);
    }
  };

  const uploadQr = async (role: Role, file: File, signal: AbortSignal) => {
    const asset = await uploadEditorMedia(file, signal);
    if (!signal.aborted) saveAccount({ ...getAccount(role), qrImageUrl: asset.url });
  };

  const createQr = (role: Role) => withBusy(role, async signal => {
    const account = getAccount(role);
    if (!account.bankBin || !account.accountNumber.trim() || !account.accountHolder.trim()) {
      throw new Error('Chọn ngân hàng, nhập số tài khoản và tên chủ tài khoản trước khi tạo QR.');
    }
    const result = await generateQR({
      acqId: account.bankBin,
      accountNo: account.accountNumber.trim(),
      accountName: account.accountHolder.trim(),
      media: 'png',
    });
    if (result.code !== '00' || !result.data?.qrDataURL?.startsWith('data:image/png;base64,')) {
      throw new Error(result.desc || 'Thông tin tài khoản chưa hợp lệ; hãy kiểm tra ngân hàng, số tài khoản và tên chủ tài khoản.');
    }
    const response = await fetch(result.data.qrDataURL);
    if (!response.ok) throw new Error('Chưa chuyển được mã QR thành ảnh. Hãy thử lại.');
    const blob = await response.blob();
    const file = new File([blob], `vietqr-${role}.png`, { type: 'image/png' });
    await uploadQr(role, file, signal);
  });

  const ready = accounts.filter(account => /^\/api\/v1\/media\/[a-f0-9-]{36}\/content$/i.test(account.qrImageUrl || ''));
  return <details open className="rounded-xl border border-rose-200 bg-rose-50/40 px-3 py-3">
    <summary className="cursor-pointer text-sm font-semibold text-gray-900">Mã QR mừng cưới · Cô dâu & Chú rể</summary>
    <div className="space-y-4 pt-3 text-sm">
      <p className="text-xs leading-5 text-gray-600">Nhập thông tin để tạo QR ngay trên thiết bị, hoặc tải ảnh QR từ ứng dụng ngân hàng. Mỗi người có thể có một mã riêng.</p>
      {(['groom', 'bride'] as const).map(role => {
        const account = getAccount(role);
        const label = role === 'groom' ? 'chú rể' : 'cô dâu';
        const busy = busyRole !== null;
        return <section key={role} aria-label={`Mã QR ${label}`} className="space-y-2 rounded-lg border border-rose-100 bg-white p-3">
          <h3 className="font-semibold">QR {label}</h3>
          {account.qrImageUrl && <img className="h-32 w-32 rounded border border-gray-200 bg-white object-contain p-1" src={resolveEditorImageUrl(account.qrImageUrl)} alt={`Mã QR ${label}`} />}
          {!account.qrImageUrl && <p className="text-xs text-gray-600">Chưa có mã QR {label}.</p>}
          <label className="block text-xs font-medium" htmlFor={`gift-bank-${role}`}>Ngân hàng</label>
          <select id={`gift-bank-${role}`} value={account.bankBin || ''} disabled={busy} onChange={event => {
            const bank = supportedBanks.find(item => item.bin === event.currentTarget.value);
            updateAccount(role, { bankBin: bank?.bin || '', bankName: bank?.shortName || '' });
          }} className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm text-gray-900">
            <option value="">Chọn ngân hàng</option>
            {supportedBanks.map(bank => <option key={bank.bin} value={bank.bin}>{bank.shortName}</option>)}
          </select>
          <label className="block text-xs font-medium" htmlFor={`gift-account-${role}`}>Số tài khoản</label>
          <input id={`gift-account-${role}`} type="text" autoComplete="off" maxLength={25} value={account.accountNumber} disabled={busy} onChange={event => updateAccount(role, { accountNumber: event.currentTarget.value })} placeholder="Nhập số tài khoản" className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm text-gray-900" />
          <label className="block text-xs font-medium" htmlFor={`gift-holder-${role}`}>Tên chủ tài khoản</label>
          <input id={`gift-holder-${role}`} type="text" autoComplete="off" maxLength={50} value={account.accountHolder} disabled={busy} onChange={event => updateAccount(role, { accountHolder: event.currentTarget.value })} placeholder="Nhập đúng tên trên tài khoản" className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm text-gray-900" />
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" disabled={busy} onClick={() => createQr(role)} className="rounded-full bg-[#790c24] px-3 py-2 text-xs font-semibold text-white disabled:opacity-60">{busyRole === role ? 'Đang tạo QR…' : account.qrImageUrl && account.bankBin ? 'Tạo lại QR' : 'Tạo mã QR'}</button>
            <label className={`cursor-pointer rounded-full border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-800 ${busy ? 'pointer-events-none opacity-60' : ''}`}>
              {account.qrImageUrl ? 'Thay bằng ảnh QR' : 'Tải ảnh QR'}
              <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={event => {
                const file = event.currentTarget.files?.[0]; event.currentTarget.value = '';
                if (file) void withBusy(role, signal => uploadQr(role, file, signal));
              }} />
            </label>
            {account.qrImageUrl && <button type="button" disabled={busy} onClick={() => updateAccount(role, { qrImageUrl: undefined })} className="rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-[#790c24]">Xóa QR</button>}
          </div>
        </section>;
      })}
      <label className="flex items-start gap-2"><input type="checkbox" checked={settings.giftConfigVersion === 1 && settings.giftEnabled === true} onChange={event => onChange({ giftEnabled: event.target.checked, giftConfirmed: false, giftConfigVersion: 1 })} /> Hiển thị hộp quà trên thiệp</label>
      {settings.giftConfigVersion === 1 && settings.giftEnabled && <div aria-live="polite" className="space-y-2">
        {ready.length === 0 ? <>
          <p>Tạo hoặc tải ảnh QR của ít nhất một người để mở phần xác nhận.</p>
          {(['bride', 'groom'] as const).map(role => <button key={role} type="button" className="mr-3 py-2 underline" onClick={() => document.getElementById('gift-bank-' + role)?.focus()}>Thêm QR {role === 'bride' ? 'cô dâu' : 'chú rể'}</button>)}
        </> : <>
          <p>Khách sẽ thấy mã QR của {ready.map(a => a.role === 'bride' ? 'cô dâu' : 'chú rể').join(' và ')}.</p>
          <label className="flex min-h-11 cursor-pointer items-start gap-2"><input className="size-5 shrink-0 accent-rose-800" type="checkbox" disabled={busyRole !== null} checked={settings.giftConfirmed === true} onChange={event => onChange({ giftConfirmed: event.target.checked })} /> Tôi đã kiểm tra QR và đồng ý hiển thị cho khách.</label>
        </>}
      </div>}
      {busyRole && <p role="status">{busyRole === 'groom' ? 'Đang xử lý QR chú rể…' : 'Đang xử lý QR cô dâu…'}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  </details>;
}
