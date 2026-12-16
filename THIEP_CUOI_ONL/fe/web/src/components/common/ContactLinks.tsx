import { usePublicSettings, type PublicSettings } from '../../services/usePublicPlatform';

export function ContactLinks({ settings, className = '' }: { settings?: PublicSettings | null; className?: string }) {
  const phone = settings?.supportPhone?.replace(/[^\d+]/g, '');
  const email = settings?.supportEmail;
  const zalo = settings?.zaloOaUrl?.match(/^https:\/\/zalo\.me\/([a-z0-9._-]+)\/?(?:\?[^#]*)?$/i);
  const style = 'min-w-0 max-w-full [overflow-wrap:anywhere] ' + className;
  return <>
    {phone && <a className={style} href={'tel:' + phone.replace(/^0(?=\d{9}$)/, '+84')}>Gọi {settings?.supportPhone}</a>}
    {zalo && <a className={style} href={settings?.zaloOaUrl} target="_blank" rel="noopener noreferrer">Zalo {/^\d+$/.test(zalo[1]) ? zalo[1] : 'hỗ trợ'}</a>}
    {email && <a className={style} href={'mailto:' + email}>{email}</a>}
  </>;
}

export function PublicContacts() {
  const { data, loading, error, reload } = usePublicSettings();
  return <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
    {loading && !data && <span role="status">Đang tải thông tin liên hệ…</span>}
    {error && !data && <button type="button" className="underline" onClick={reload}>Tải lại thông tin liên hệ</button>}
    <ContactLinks settings={data} className="underline py-2"/>
  </div>;
}
