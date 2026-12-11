import type { OpeningEffectType, ScrollEffectPreset, TemplateLayoutSection } from '../types/admin';

export const OPENING_EFFECT_LABELS: Record<OpeningEffectType, string> = {
  NONE: 'Mở thẳng không bìa',
  ENVELOPE: 'Phong bì sáp niêm phong',
  SLIDING_DOOR: 'Cánh cửa lùa đôi',
  CURTAIN: 'Màn nhung kéo rèm',
  PHOTO_FRAME: 'Khung ảnh nổi 3D',
  IPHONE_SCREEN: 'Màn hình thông báo iPhone',
  MOTION_INTRO: 'Intro chữ chuyển động',
  PHOTOBOOTH: 'Dải ảnh Photobooth',
};

export const SCROLL_EFFECT_LABELS: Record<ScrollEffectPreset, string> = {
  FADE_UP: 'Trượt lên êm (Fade Up)',
  PARALLAX_DRIFT: 'Trôi chiều sâu (Parallax)',
  SCALE_REVEAL: 'Phóng nhẹ mở khung (Scale)',
  STAGGER_CASCADE: 'Xuất hiện tuần tự (Stagger)',
  SOFT_BLUR: 'Lấy nét mềm (Soft Focus)',
};

export const DEFAULT_LAYOUT_SECTIONS: TemplateLayoutSection[] = [
  { id: 'sec-cover', key: 'cover', label: 'Bìa mở màn & Tên cặp đôi', enabled: true, order: 1 },
  { id: 'sec-invite', key: 'invite', label: 'Lời mời & Thông tin hai họ', enabled: true, order: 2 },
  { id: 'sec-story', key: 'story', label: 'Chuyện tình yêu & Cột mốc', enabled: true, order: 3 },
  { id: 'sec-album', key: 'album', label: 'Album ảnh cưới tương tác', enabled: true, order: 4 },
  { id: 'sec-countdown', key: 'countdown', label: 'Lịch cưới & Đồng hồ đếm ngược', enabled: true, order: 5 },
  { id: 'sec-map', key: 'map', label: 'Địa điểm & Bản đồ chỉ đường', enabled: true, order: 6 },
  { id: 'sec-rsvp', key: 'rsvp', label: 'Sổ lưu bút & Xác nhận tham dự', enabled: true, order: 7 },
];

