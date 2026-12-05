import type { CSSProperties } from 'react';
import { DEFAULT_WISHES } from './demoWishes';

/** Shared by every template detail popup, regardless of template collection. */
export const PREVIEW_MESSAGES_CONFIG = {
  seeds: DEFAULT_WISHES,
  storage: {
    prefix: 'template-demo-wishes:v1:',
    maxMessages: 100,
  },
  limits: {
    senderName: 80,
    message: 500,
  },
  floating: {
    enabled: true,
    visibleByDefault: true,
    intervalMs: 2200,
    transitionMs: 450,
    maxQueued: 7,
    reducedMotionCount: 3,
  },
  layout: {
    regionHeightPercent: 100 / 3,
    bottomPx: 46,
    leftPx: 8,
    rightPx: 52,
    gapPx: 3,
    fontSizePx: 10,
    maxLines: 1,
    panelHeightPercent: 75,
  },
  theme: {
    bubbleText: '#563747',
    bubbleBackground: 'linear-gradient(135deg, rgb(255 247 250 / 93%), rgb(247 230 238 / 89%))',
    glassBackground: 'linear-gradient(140deg, rgb(255 255 255 / 83%), rgb(255 229 238 / 66%) 55%, rgb(240 232 255 / 72%))',
    accentBackground: 'linear-gradient(145deg, rgb(255 110 160 / 82%), rgb(210 24 98 / 84%))',
    glassBlurPx: 20,
    bubbleBlurPx: 10,
  },
  copy: {
    title: 'Lời chúc · Bản xem thử',
    composerPlaceholder: 'Gửi lời chúc…',
    senderPlaceholder: 'Tên của bạn',
    confirmLabel: 'Xác nhận',
    submitNotice: 'Đây là bản demo nên không thể gửi thông tin. Vui lòng tạo thiệp để sử dụng tính năng này.',
  },
};

/** CSS variables keep layout and glass styling connected to the same settings. */
export const PREVIEW_MESSAGES_STYLE = {
  '--preview-wish-region': `${PREVIEW_MESSAGES_CONFIG.layout.regionHeightPercent}%`,
  '--preview-wish-bottom': `${PREVIEW_MESSAGES_CONFIG.layout.bottomPx}px`,
  '--preview-wish-left': `${PREVIEW_MESSAGES_CONFIG.layout.leftPx}px`,
  '--preview-wish-right': `${PREVIEW_MESSAGES_CONFIG.layout.rightPx}px`,
  '--preview-wish-gap': `${PREVIEW_MESSAGES_CONFIG.layout.gapPx}px`,
  '--preview-wish-font-size': `${PREVIEW_MESSAGES_CONFIG.layout.fontSizePx}px`,
  '--preview-wish-lines': PREVIEW_MESSAGES_CONFIG.layout.maxLines,
  '--preview-wish-transition': `${PREVIEW_MESSAGES_CONFIG.floating.transitionMs}ms`,
  '--preview-wish-text': PREVIEW_MESSAGES_CONFIG.theme.bubbleText,
  '--preview-wish-background': PREVIEW_MESSAGES_CONFIG.theme.bubbleBackground,
  '--preview-glass-background': PREVIEW_MESSAGES_CONFIG.theme.glassBackground,
  '--preview-glass-accent': PREVIEW_MESSAGES_CONFIG.theme.accentBackground,
  '--preview-glass-blur': `${PREVIEW_MESSAGES_CONFIG.theme.glassBlurPx}px`,
  '--preview-bubble-blur': `${PREVIEW_MESSAGES_CONFIG.theme.bubbleBlurPx}px`,
  '--preview-message-panel-height': `${PREVIEW_MESSAGES_CONFIG.layout.panelHeightPercent}%`,
} as CSSProperties;
