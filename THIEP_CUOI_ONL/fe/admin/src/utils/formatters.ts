import type { InvitationStatus, OrderStatus } from '../types/admin';

export function formatVnd(amount: number): string {
  const rounded = Math.round(amount);
  return `${new Intl.NumberFormat('vi-VN').format(rounded)} ₫`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('vi-VN').format(value);
}

export function formatShortDate(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function slugifyVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getReadableTextOnHex(hex: string): '#ffffff' | '#111827' {
  const clean = hex.trim().replace(/^#/, '');
  let r = 0;
  let g = 0;
  let b = 0;

  if (/^[0-9a-f]{3}$/i.test(clean)) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
  } else if (/^[0-9a-f]{6}$/i.test(clean)) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
  } else {
    return '#ffffff';
  }

  const toLinear = (channel: number) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };

  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.52 ? '#111827' : '#ffffff';
}

export type SemanticBadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

export function getOrderStatusMeta(
  status: OrderStatus,
  refundRequested?: boolean
): { label: string; tone: SemanticBadgeTone } {
  switch (status) {
    case 'PAID':
      return {
        label: refundRequested ? 'Đã thu · Xin hoàn' : 'Đã thanh toán',
        tone: 'success',
      };
    case 'PENDING':
      return { label: 'Chờ thanh toán', tone: 'warning' };
    case 'REFUNDED':
      return { label: 'Đã hoàn tiền', tone: 'info' };
    case 'PARTIALLY_REFUNDED':
      return { label: 'Đã hoàn một phần', tone: 'info' };
    case 'CANCELLED':
      return { label: 'Đã hủy', tone: 'neutral' };
    case 'EXPIRED': return { label: 'Đã hết hạn', tone: 'neutral' };
    case 'FAILED': return { label: 'Chưa thành công', tone: 'danger' };
    case 'REVIEW_REQUIRED': return { label: 'Cần đối soát', tone: 'warning' };
  }
}

export function getInvitationStatusMeta(status: InvitationStatus): {
  label: string;
  tone: SemanticBadgeTone;
} {
  switch (status) {
    case 'PUBLISHED':
      return { label: 'Đã xuất bản', tone: 'success' };
    case 'PUBLISH_ERROR':
      return { label: 'Lỗi xuất bản', tone: 'danger' };
    case 'DRAFT':
      return { label: 'Bản nháp', tone: 'warning' };
    case 'ARCHIVED':
      return { label: 'Đã lưu trữ', tone: 'neutral' };
  }
}
