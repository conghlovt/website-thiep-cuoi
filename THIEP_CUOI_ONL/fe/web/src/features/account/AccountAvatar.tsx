import { useState } from 'react';
import type { UserProfile } from '../../services/authService';

function photoUrl(value?: string | null) {
  if (!value || value.length > 2048) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && (url.hostname === 'googleusercontent.com' || url.hostname.endsWith('.googleusercontent.com')) && !url.username && !url.password && !url.hash && (!url.port || url.port === '443') ? url.href : null;
  } catch { return null; }
}

export function AccountAvatar({ user, size = 36 }: { user: Pick<UserProfile, 'fullName' | 'avatarUrl'>; size?: number }) {
  const [failed, setFailed] = useState<string | null>(null);
  const source = photoUrl(user.avatarUrl);
  const words = user.fullName.trim().split(/\s+/).filter(Boolean);
  const initials = (words.length > 1 ? words[0][0] + words.at(-1)![0] : words[0]?.slice(0, 2) || 'L').toLocaleUpperCase('vi');
  return <span className="account-avatar" style={{ width: size, height: size }} aria-hidden="true">
    {source && failed !== source ? <img src={source} width={size} height={size} alt="" referrerPolicy="no-referrer" decoding="async" onError={() => setFailed(source)} /> : <span>{initials}</span>}
  </span>;
}
