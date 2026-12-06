/**
 * Shared Animation Engine (Per-Template Animation System)
 * Xử lý vòng đời chuyển động riêng biệt cho từng mẫu thiệp cưới Lovea.
 */

import { normalizeTemplateSlug, parseTransitionKey } from './transitionKey';
import type { AnimationElementConfig, TemplateAnimationConfig } from './animationRegistry';
import { injectContinuousKeyframes } from './animationKeyframes';
import { applySourceTemplate, getSourceTemplate } from '../sourceTemplateRuntime';
import { replayOpeningHero } from '../heroOpeningMotion';

export interface AnimationEngineOptions {
  thresholdRatio?: number; // mặc định 0.70 (tương ứng 1/3 viewport từ đáy)
  fallbackTimeoutMs?: number; // Visibility recheck interval, defaults to 3800ms.
  cardPreview?: boolean; // Fast reveal timing for compact catalog card live hover previews.
}

const FULLSCREEN_COVER_SELECTOR =
  '.slr-root, .ip-opening-container, .photobooth-opening, .opening-envelope-splash, .card-opening-overlay, .card-opening-container, .canvas-sliding-door, .canvas-sliding-door--overlay, .animated-image-overlay, .animated-background, .animated-image-container';

function hasClosedFullscreenCover(doc: Document): boolean {
  if (doc.documentElement.hasAttribute('data-v5-pending')) return true;
  if (doc.documentElement.dataset.clCoverOpen === 'true') return false;
  const win = doc.defaultView;
  const overlays = doc.querySelectorAll<HTMLElement>(FULLSCREEN_COVER_SELECTOR);
  for (const el of overlays) {
    if (el.classList.contains('o') || el.classList.contains('lovea-opening-dismissed') || el.classList.contains('cinelove-opening-dismissed')) continue;
    if (el.style.display === 'none' || el.style.opacity === '0') continue;
    const style = win?.getComputedStyle(el);
    if (style && (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0')) continue;
    return true;
  }
  return false;
}

/**
 * Trả về transform và opacity ban đầu của phần tử theo loại hiệu ứng
 */
export function getInitialStyleForType(type: string): {
  transform: string;
  opacity: string;
  filter: string;
} {
  const t = (type || '').toLowerCase();
  if (t.includes('slide-up') || t === 'up' || t === 'bottom') {
    return { transform: 'translateY(35px)', opacity: '0', filter: 'blur(2px)' };
  }
  if (t.includes('slide-down') || t === 'down' || t === 'top') {
    return { transform: 'translateY(-35px)', opacity: '0', filter: 'blur(2px)' };
  }
  if (t.includes('slide-left') || t === 'left') {
    return { transform: 'translateX(-45px)', opacity: '0', filter: 'blur(2px)' };
  }
  if (t.includes('slide-right') || t === 'right') {
    return { transform: 'translateX(45px)', opacity: '0', filter: 'blur(2px)' };
  }
  if (t.includes('scale-in') || t.includes('zoom-in') || t === 'zoom' || t === 'scale') {
    return { transform: 'scale(0.90)', opacity: '0', filter: 'blur(2px)' };
  }
  if (t.includes('scale-out')) {
    return { transform: 'scale(1.10)', opacity: '0', filter: 'blur(2px)' };
  }
  if (t.includes('bounce')) {
    return { transform: 'scale(0.85)', opacity: '0', filter: 'blur(2px)' };
  }
  if (t === 'flip-in') {
    return { transform: 'rotateY(90deg)', opacity: '0', filter: 'none' };
  }
  if (t === 'rotate-in') {
    return { transform: 'rotate(-180deg)', opacity: '0', filter: 'none' };
  }
  if (t === 'soft-up') {
    return { transform: 'translateY(22px)', opacity: '0', filter: 'none' };
  }
  if (t === 'soft-down') {
    return { transform: 'translateY(-18px)', opacity: '0', filter: 'none' };
  }
  if (t === 'soft-left') {
    return { transform: 'translateX(-24px)', opacity: '0', filter: 'none' };
  }
  if (t === 'soft-right') {
    return { transform: 'translateX(24px)', opacity: '0', filter: 'none' };
  }
  if (t === 'soft-zoom') {
    return { transform: 'scale(0.95)', opacity: '0', filter: 'none' };
  }
  if (t === 'soft-fade') {
    return { transform: 'none', opacity: '0', filter: 'none' };
  }
  // Mặc định: fade-in
  return { transform: 'none', opacity: '0', filter: 'blur(2px)' };
}

interface BoundAnimation {
  node: HTMLElement;
  config: AnimationElementConfig;
  initialTransform: string;
  style: string | null;
  revealed: boolean;
  revealedAtScrollTop?: number;
}

interface AnimationSession {
  slug: string;
  editor: boolean;
  cardPreview: boolean;
  check: () => void;
  cleanup: () => void;
}

const sessions = new WeakMap<Document, AnimationSession>();

/** Reveal the transition child, retaining the layout transform on its parent. */
export function revealElement(el: HTMLElement): void {
  el.classList.add('is-revealed');
  el.style.setProperty('opacity', '1', 'important');
  el.style.setProperty('filter', 'none', 'important');
  el.style.setProperty('visibility', 'visible', 'important');
  el.style.setProperty('transform', el.style.getPropertyValue('--cl-rest-transform') || 'none', 'important');
}

/** Auto-scroll and manual scrolling share the same viewport checks. */
export function checkPerTemplateScrollReveals(doc: Document): boolean {
  const session = sessions.get(doc);
  session?.check();
  return Boolean(session);
}

export function applyPerTemplateAnimations(
  doc: Document,
  templateSlug: string,
  isEditorMode = false,
  options?: AnimationEngineOptions
): () => void {
  const win = doc.defaultView;
  if (!doc.body || !win) return () => {};
  applySourceTemplate(doc);
  templateSlug = normalizeTemplateSlug(templateSlug);
  const cardPreview = Boolean(options?.cardPreview);
  const previous = sessions.get(doc);
  if (previous?.slug === templateSlug && previous.editor === isEditorMode && previous.cardPreview === cardPreview) {
    previous.check();
    return previous.cleanup;
  }
  previous?.cleanup();
  injectContinuousKeyframes(doc);

  let config: TemplateAnimationConfig | null = null;
  const source = getSourceTemplate(doc);
  let ready = Boolean(source);
  const media = win.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollRoot = doc.querySelector<HTMLElement>('[data-autoscroll-root], [class*="customScroll"]');
  const bound = new Map<HTMLElement, BoundAnimation>();
  const threshold = options?.thresholdRatio ?? (cardPreview ? 1.18 : 0.88);
  let disposed = false;
  let frame = 0;

  // Per-template explicit choreography presets (C50 depth layering & C31 click/entrance motion).
  const C50_LAYER0_BG = new Set([
    '4E_OOLu_pV', 'WoMcUWOI1W', 'aSlHlyYFmP', 'NQbmpaYkHz', 'DO5eqiM5s3',
    '95oxLhjfhU', '7RKveMw06C', 'sVbIO_bW0C', 'nHqFKi9676', 'KLD1JUro-B',
  ]);
  const C50_LAYER1_FRAME = new Set([
    '_kPpGALz2k', '2K6-CSD7tD', '36Lmyihi4k', 'GyLt36LsHF', 'xDkKx9eoVs',
    'Bcs36e0kbN', 'FJNNw1Dskw', 'YpEd0Uk55T', 'pETfO9SG2U',
  ]);
  const C50_LAYER2_PHOTO = new Set([
    'iQMJ3YODnR', '3ak24rsxfK', '67HoY2e_t5', '6UP6dIvD1F', 'FJBtMbnysT',
    '5-8ttxNDPu', '22H8dMyjWG', '1Zn8vR7m4S', 'gZ1ge6xEQL', 'vf92aZN8bf',
    'RvDB4iTV7a', 'bZ3XCTPFvH', 'hWfWHYodVF', 'Ezn3njR_1n', 'z9qLqHzUH7',
    'sLZwmb4zWe', 'QlAHxZlOVN', 'tRI9Emw4t5', 'VNzAIAxaiL', 'FAifHJ9bvQ',
  ]);
  const C31_HERO_ORDER: Record<string, { type: string; delay: number; duration: number }> = {
    EkUSS0cuM4: { type: 'fade-in', delay: 0.04, duration: 0.6 },
    W1P7nKJNEW: { type: 'fade-in', delay: 0.1, duration: 0.55 },
    Tf2ZidyUhx: { type: 'slide-right', delay: 0.12, duration: 0.65 },
    xMdHKzSXwK: { type: 'fade-in', delay: 0.2, duration: 0.65 },
    PX2a0XtyX7: { type: 'slide-up', delay: 0.26, duration: 0.65 },
    'Jy1kX-lbj6': { type: 'slide-up', delay: 0.32, duration: 0.65 },
    'xS5-rynlEc': { type: 'scale-in', delay: 0.22, duration: 0.8 },
    jzm8b_dOon: { type: 'zoom-in', delay: 0.38, duration: 0.6 },
    D7DU4UPvNn: { type: 'slide-up', delay: 0.44, duration: 0.72 },
    u68hT1884a: { type: 'slide-down', delay: 0.48, duration: 0.6 },
    rdhccjuxnL: { type: 'zoom-in', delay: 0.52, duration: 0.65 },
    'GaEn-R-J3b': { type: 'slide-up', delay: 0.16, duration: 0.75 },
  };

  const bindNodes = () => {
    const nodes = doc.querySelectorAll<HTMLElement>(
      '[data-transition-key], .text-box-component, .photo-component, .event-box-component, .calendar-box-component, .simple-map-container, .qr-box-component'
    );
    const hasFullscreenCover = Boolean(doc.querySelector(FULLSCREEN_COVER_SELECTOR));
    const pageRoot = doc.getElementById('root-page-container');
    const sourceCanvasWidth = Number(source?.canvas.width);
    const rootCssWidth = pageRoot ? parseFloat(pageRoot.style.width || '') || pageRoot.getBoundingClientRect().width : 0;
    const canvasWidth: number = (Number.isFinite(sourceCanvasWidth) && sourceCanvasWidth > 0 ? sourceCanvasWidth : 0) || rootCssWidth || 500;
    const resolveRawConfig = (node: HTMLElement): AnimationElementConfig | undefined => {
      const nodeId = node.getAttribute('data-node-id') || '';
      const key = node.getAttribute('data-transition-key') || '';
      const sourceNode = source?.nodes[nodeId];
      const transition = sourceNode?.props.transition;
      let elementConfig = parseTransitionKey(key) || config?.elements[nodeId];
      if (transition) {
        elementConfig = {
          id: `${nodeId}-source`, targetNodeId: nodeId,
          type: transition.effectEnabled === false ? 'none' : transition.effectType || 'fade-in',
          duration: transition.effectDuration ?? 1.3, delay: transition.effectDelay ?? 0,
          easing: transition.effectEasing || 'ease-out', once: elementConfig?.once ?? false,
        };
      }
      if (!elementConfig && sourceNode) {
        elementConfig = { id: `${nodeId}-static`, targetNodeId: nodeId, type: 'none',
          duration: 0, delay: 0, easing: 'linear', once: true };
      }
      return elementConfig;
    };
    const hasAnyConfiguredTransition = Array.from(nodes).some((node) => {
      if (node.closest('nav, header, footer, button, .audio-toggle, .watermark')) return false;
      const cfg = resolveRawConfig(node);
      return Boolean(cfg && cfg.type !== 'none');
    });

    nodes.forEach((node) => {
      if (bound.has(node) || node.closest('nav, header, footer, button, .audio-toggle, .watermark')) return;
      // The positioned box and transition child repeat the same Node ID.
      if (!node.hasAttribute('data-transition-key') && node.querySelector('[data-transition-key]')) return;
      if (node.parentElement?.closest('[data-transition-key]')) return;
      const nodeId = node.getAttribute('data-node-id') || '';
      const key = node.getAttribute('data-transition-key') || '';
      const sourceNode = source?.nodes[nodeId];
      const outer = (node.closest<HTMLElement>('[data-node-id]') || node);
      const topVal = parseFloat(outer.style.top || '') || outer.offsetTop || 0;
      const leftVal = parseFloat(outer.style.left || '') || node.offsetLeft || 0;
      const widthVal = parseFloat(outer.style.width || '') || outer.getBoundingClientRect().width || 0;
      const heightVal = parseFloat(outer.style.height || '') || outer.getBoundingClientRect().height || 0;
      const isFullBackdrop = widthVal >= canvasWidth * 0.92 && heightVal >= 480 && topVal < 60;

      let elementConfig = resolveRawConfig(node);
      if (!isEditorMode && templateSlug === 'thiep-cuoi-50' && elementConfig) {
        if (C50_LAYER0_BG.has(nodeId)) {
          elementConfig = { ...elementConfig, type: 'fade-in', duration: 0.45, delay: 0, easing: 'ease-out', once: false };
        } else if (C50_LAYER1_FRAME.has(nodeId)) {
          elementConfig = { ...elementConfig, type: 'zoom-in', duration: 0.48, delay: 0.24, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', once: false };
        } else if (C50_LAYER2_PHOTO.has(nodeId)) {
          elementConfig = { ...elementConfig, type: 'slide-up', duration: 0.52, delay: 0.48, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', once: false };
        } else {
          const isOverlayMedia = sourceNode?.type.resolvedName === 'PhotoBox' || sourceNode?.type.resolvedName === 'MaterialBox';
          elementConfig = {
            ...elementConfig,
            type: isOverlayMedia ? 'zoom-in' : 'fade-in',
            duration: 0.46,
            delay: 0.66,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            once: false,
          };
        }
      } else if (!isEditorMode && templateSlug === 'thiep-cuoi-31' && C31_HERO_ORDER[nodeId] && elementConfig) {
        const preset = C31_HERO_ORDER[nodeId];
        elementConfig = {
          ...elementConfig,
          type: preset.type,
          duration: preset.duration,
          delay: preset.delay,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          once: false,
        };
      } else if (!isEditorMode && elementConfig && (templateSlug === 'thiep-cuoi-137' || templateSlug === 'thiep-cuoi-152' || templateSlug === 'thiep-tat-nien-2')) {
        let motionType = 'soft-up';
        let delay = 0.16;
        let duration = 0.74;
        if (templateSlug === 'thiep-cuoi-137') {
          const bg137 = new Set(['UY6sKnhb6z', 'BuEwePx2Z3', 'ZX2rkJ9qx3', 'JUDfozWuhE']);
          const zoom137 = new Set(['VZbUOnYH48', 'oR3m2kolXE', '28eWJXCRGQ', 'W2FTG8Kykl', 'cUP1gPVs8B', 'OGFg5pMN11', 'LZ1fT25Jtg', 'Dd_7yVfniX']);
          const left137 = new Set(['W5pRjO_DuH', '9I1a4gEgYN', '5D40CcHc3q', 'PL86Ro0Wne', 'xtqdcb_zYi', 'HPpXEH2G2e', 'V4MnizVXrr', 'lJw5NlmZEv', 'l-6by5eTuV', 'hOJSOnvW2w']);
          const right137 = new Set(['Jy5FNwUpQu', '9bKYW3zP1_', 'JSNMszI4Rc', '2kelgzWMxv', 'aRTgrbtbQy', 'SHDet9wnDu', '-PlK4nZamF', 'R8gCR9ryO4', 'FAKVBB5S1z', 'Rdpd6bSoMm', 'nXzUURPir9', 'XEdYriRauN', 'jm7BqDQQ0R', 'zOdxkZifL2', 'e2FfB6FXWO']);
          if (bg137.has(nodeId)) {
            motionType = 'soft-fade'; delay = 0; duration = 0.72;
          } else if (zoom137.has(nodeId)) {
            motionType = 'soft-zoom'; delay = 0.1; duration = 0.85;
          } else if (left137.has(nodeId)) {
            motionType = 'soft-left'; delay = 0.16; duration = 0.78;
          } else if (right137.has(nodeId)) {
            motionType = 'soft-right'; delay = 0.16; duration = 0.78;
          } else if (nodeId === '-0wbBAGUp-') {
            motionType = 'soft-down'; delay = 0.12; duration = 0.72;
          }
        } else if (templateSlug === 'thiep-cuoi-152') {
          const bg152 = new Set(['veBDdSZhuu', 'nSlNOahjVB', '31xkpWjctM', '1L2ratW-ER', 'guFdGs2ivB', 'ycqN7hGcnE', 'Cj4aF2ZGR-']);
          const zoom152 = new Set(['Y40sMCtN3U', 'VrKN13dAdl', '5styqPhblx', 'm6eTUyoX0z', 'gEGMSQ5ARf', 'd1x6xvdEuK', 'cNVehZdZ94', 'tACf84B-S5']);
          const left152 = new Set(['OtaftSWMlZ', '35LklMEvAi', 'MJf8gcF24P', 'xcY5ZCVpfX', 'DiuhoqqIh7', 'cUYvDY2q_U', 'Cbt4lRWxyJ', 'qZZA0VRhxJ', 'XFiEGX1Dty', 'JQlo3POEyu', 'lzaLSdWaC0', 'Q4cesSmOXQ', 'BynuKwd8Sf', 'bu4E4do2cx', 'JmTgCGMi1q', 'TWkBUMnnle', 'F87q4gK6hu']);
          const right152 = new Set(['2ocefhakUu', 'Cg2zwROrYk', 'OKayWCtas6', 'bfbAo79imp', 'IeXLHDQS3h', 'BtMDyFenfW', 'H_FWC2oTUu', 'snwCnSofZV', 'QiIpNlnOUH', 'lXxLEigRU3', 'rbYlucPh_Y', 'k_e7av-YSw', '5ALUYVsC7h', 'VEiFgw-1Vv', 'XcrHuSO-Kz', 'b9w_L9UrXa', 'eAf0-IYzpQ', 'Guq3kCm1fE']);
          const down152 = new Set(['KVUtRaSfmp', '2OJXZjGooy', 'IqBcDdpmlH', '39Tf7tFiTW']);
          if (bg152.has(nodeId)) {
            motionType = 'soft-fade'; delay = 0; duration = 0.7;
          } else if (zoom152.has(nodeId)) {
            motionType = 'soft-zoom'; delay = 0.1; duration = 0.84;
          } else if (left152.has(nodeId)) {
            motionType = 'soft-left'; delay = 0.16; duration = 0.76;
          } else if (right152.has(nodeId)) {
            motionType = 'soft-right'; delay = 0.16; duration = 0.76;
          } else if (down152.has(nodeId)) {
            motionType = 'soft-down'; delay = 0.12; duration = 0.72;
          }
        } else {
          const bg174 = new Set(['ZCmS9NsiUO', 'GmNpW-_tby', 'rOAOSOCgyT', '89GPJ4Pgxr']);
          const zoom174 = new Set(['T3MgIvqrTz', 'i06B8iVhjB', '5DWWcvW3DX', 'ip8VJGi36d', 'x4-AQBnpVq', 'Yj7aDVc9Nl']);
          const left174 = new Set(['afC1iD9Wtk', 'SUTpSY3shU', '3uqcBIJjuR', 'wdAdT47VjR', 'RTHmucH4FG', 'oUtYLkiIQq']);
          const right174 = new Set(['Mo-LCPzj34', 'XF4QEhvcHO', '1W5UQss-hK', '_Ic-P8PmfU', '3Vth354_DB', '63y7WQllnK', 'jC2wET4Ok-', 'i32k8nQH_z']);
          const dots174 = ['ziI1uUVLXV', 'USeO_1O7pS', '4N7Eq8_A_n', 'rr7yCBXtn_', 'gSBoFqdY5w', 'SFv7fBI0-Y', 'B8Fqnx76q0'];
          const dotIdx = dots174.indexOf(nodeId);
          if (nodeId === '8QMPakyb5T') {
            motionType = 'soft-fade'; delay = 0.05; duration = 0.72;
          } else if (bg174.has(nodeId)) {
            motionType = 'soft-fade'; delay = 0; duration = 0.7;
          } else if (zoom174.has(nodeId)) {
            motionType = 'soft-zoom'; delay = nodeId === 'T3MgIvqrTz' ? 0 : 0.12; duration = 0.82;
          } else if (dotIdx !== -1) {
            motionType = 'soft-left'; delay = 0.12 + dotIdx * 0.05; duration = 0.68;
          } else if (left174.has(nodeId)) {
            motionType = 'soft-left'; delay = 0.14; duration = 0.76;
          } else if (right174.has(nodeId)) {
            motionType = 'soft-right'; delay = 0.16; duration = 0.76;
          }
        }
        elementConfig = {
          ...elementConfig,
          type: motionType,
          duration,
          delay,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          once: true,
        };
      }
      if (!elementConfig) {
        let type = 'slide-up';
        if (node.matches('.photo-component') || node.querySelector('img')) type = 'scale-in';
        else if (leftVal > 0 && leftVal < canvasWidth * 0.38) type = 'slide-left';
        else if (leftVal > canvasWidth * 0.54) type = 'slide-right';
        elementConfig = { id: `${nodeId}-fallback`, targetNodeId: nodeId, type, duration: 1.3, delay: 0, easing: 'ease-out', once: false };
      } else if (!isEditorMode && !isFullBackdrop && elementConfig.type === 'none') {
        const isTextBox = sourceNode?.type.resolvedName === 'TextBox' || node.classList.contains('text-box-component') || Boolean(node.querySelector('[contenteditable]'));
        if (!hasAnyConfiguredTransition) {
          let fallbackType = 'slide-up';
          if (sourceNode?.type.resolvedName === 'PhotoBox' || node.classList.contains('photo-component') || node.querySelector('img')) {
            fallbackType = 'scale-in';
          } else if (leftVal > 0 && leftVal < canvasWidth * 0.35 && widthVal < canvasWidth * 0.65) {
            fallbackType = 'slide-left';
          } else if (leftVal > canvasWidth * 0.52 && widthVal < canvasWidth * 0.65) {
            fallbackType = 'slide-right';
          }
          elementConfig = {
            ...elementConfig,
            type: fallbackType,
            duration: 0.78,
            delay: topVal < 400 ? 0.08 : 0,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            once: false,
          };
        } else if (hasFullscreenCover && topVal < 780 && (isTextBox || (topVal < 260 && heightVal > 0 && heightVal < 180))) {
          elementConfig = {
            ...elementConfig,
            type: isTextBox ? 'slide-up' : 'slide-down',
            duration: 0.85,
            delay: 0.14,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          };
        }
      }
      if (!isEditorMode && hasFullscreenCover && topVal < 820 && elementConfig.type !== 'none' && elementConfig.delay > 0.75) {
        elementConfig = {
          ...elementConfig,
          delay: Number((0.35 + (elementConfig.delay - 0.75) * 0.28).toFixed(2)),
        };
      }
      if (!isEditorMode && !cardPreview && elementConfig.type !== 'none' && templateSlug !== 'thiep-cuoi-50' && templateSlug !== 'thiep-cuoi-31') {
        const nextDelay = elementConfig.delay > 0.45
          ? Number(Math.min(0.60, 0.30 + (elementConfig.delay - 0.45) * 0.35).toFixed(2))
          : elementConfig.delay;
        const nextDuration = elementConfig.duration > 1.05
          ? Number(Math.min(1.05, elementConfig.duration * 0.68).toFixed(2))
          : elementConfig.duration;
        if (nextDelay !== elementConfig.delay || nextDuration !== elementConfig.duration) {
          elementConfig = { ...elementConfig, delay: nextDelay, duration: nextDuration };
        }
      }
      const hasCuratedPreset =
        templateSlug === 'thiep-cuoi-137' ||
        templateSlug === 'thiep-cuoi-152' ||
        templateSlug === 'thiep-tat-nien-2';
      if (!isEditorMode && !cardPreview && !hasCuratedPreset && elementConfig.type !== 'none' && node.dataset.clDepthDelay) {
        elementConfig = { ...elementConfig, delay: Number(node.dataset.clDepthDelay) };
      }
      if (!isEditorMode && cardPreview && elementConfig.type !== 'none') {
        elementConfig = {
          ...elementConfig,
          duration: Number(Math.min(elementConfig.duration || 0.28, 0.28).toFixed(2)),
          delay: templateSlug === 'thiep-cuoi-50'
            ? Number(Math.min((elementConfig.delay || 0) * 0.25, 0.18).toFixed(2))
            : Number(Math.min(elementConfig.delay || 0, 0.03).toFixed(2)),
        };
      }
      const initial = getInitialStyleForType(elementConfig.type);
      const sourceTransform = node.style.transform || 'none';
      const isCuratedSoft = (elementConfig.type || '').startsWith('soft-');
      const restTransform = isCuratedSoft
        ? sourceTransform.includes('rotate(') && !sourceTransform.includes('translate') && !sourceTransform.includes('scale')
          ? sourceTransform
          : 'none'
        : key
          ? 'none'
          : sourceTransform;
      const initialTransform = isCuratedSoft
        ? [restTransform, initial.transform].filter((value) => value !== 'none').join(' ') || 'none'
        : key && sourceTransform !== 'none'
          ? sourceTransform
          : [restTransform, initial.transform].filter((value) => value !== 'none').join(' ') || 'none';
      const item: BoundAnimation = {
        node, config: elementConfig, initialTransform,
        style: node.getAttribute('style'), revealed: false,
      };
      bound.set(node, item);
      node.style.setProperty('--cl-rest-transform', restTransform);
      node.setAttribute('data-cl-animation-bound', 'true');
      node.setAttribute('data-cl-anim-type', elementConfig.type);
      node.setAttribute('data-cl-anim-delay', String(elementConfig.delay));
      node.setAttribute('data-cl-anim-duration', String(elementConfig.duration));
      node.setAttribute('data-cl-once', String(elementConfig.once));
      const isStaticCover =
        node.dataset.clStaticCover === 'true' ||
        Boolean(node.closest('[data-cl-static-cover="true"]'));
      const coverGated = !cardPreview && hasClosedFullscreenCover(doc);
      const isAlreadyVisibleInitial =
        !coverGated && !['thiep-cuoi-137', 'thiep-cuoi-152'].includes(templateSlug) && (node.dataset.revealed === '1' || node.classList.contains('is-revealed'));
      if (isEditorMode || media.matches || elementConfig.type === 'none' || isStaticCover || isAlreadyVisibleInitial) {
        item.revealed = true;
        item.revealedAtScrollTop = scrollRoot ? scrollRoot.scrollTop : win.scrollY;
        node.style.setProperty('transition', 'none', 'important');
        revealElement(node);
      } else {
        delete node.dataset.revealed;
        node.classList.remove('is-revealed');
        node.style.setProperty('transition', 'none', 'important');
        node.style.setProperty('transform', initialTransform, 'important');
        node.style.setProperty('opacity', '0', 'important');
        node.style.setProperty('filter', 'none', 'important');
      }
    });
  };

  const check = () => {
    if (disposed) return;
    if (!isEditorMode && !cardPreview && !media.matches && hasClosedFullscreenCover(doc)) {
      return;
    }
    const currentScrollTop = scrollRoot ? scrollRoot.scrollTop : win.scrollY;
    const viewport = scrollRoot?.getBoundingClientRect();
    const top = Math.max(0, viewport?.top ?? 0);
    const bottom = Math.min(win.innerHeight, viewport?.bottom ?? win.innerHeight);
    const docScroller = (doc.scrollingElement || doc.documentElement) as HTMLElement | null;
    const activeScroller = scrollRoot || docScroller;
    const atEnd = Boolean(
      activeScroller &&
      activeScroller.scrollHeight > activeScroller.clientHeight + 4 &&
      activeScroller.scrollTop + activeScroller.clientHeight >= activeScroller.scrollHeight - 36
    );
    const rawBoundary = atEnd ? bottom + 24 : top + (bottom - top) * threshold;
    const boundary = cardPreview ? Math.max(rawBoundary, top + (bottom - top) + 60) : rawBoundary;

    const toReveal: BoundAnimation[] = [];
    const toReset: BoundAnimation[] = [];

    bound.forEach((item) => {
      const { node, config: anim } = item;
      const isStatic =
        isEditorMode ||
        media.matches ||
        anim.type === 'none' ||
        (!cardPreview && (node.dataset.clStaticCover === 'true' || Boolean(node.closest('[data-cl-static-cover="true"]'))));
      if (isStatic) {
        if (!item.revealed) toReveal.push(item);
        return;
      }
      if (
        item.revealed &&
        (anim.once ||
          (item.revealedAtScrollTop !== undefined &&
            currentScrollTop >= item.revealedAtScrollTop))
      ) {
        return;
      }
      const rect = node.getBoundingClientRect();
      // Initially collapsed scale/flip effects use the visible layout parent's bounds.
      const position = rect.width && rect.height ? rect : node.parentElement!.getBoundingClientRect();
      if (position.top <= boundary) {
        if (!item.revealed) toReveal.push(item);
      } else if (item.revealed && !anim.once && position.top > bottom) {
        toReset.push(item);
      }
    });

    for (const item of toReveal) {
      const { node, config: anim } = item;
      item.revealed = true;
      item.revealedAtScrollTop = currentScrollTop;
      const duration = media.matches || isEditorMode ? 0 : anim.duration;
      node.style.setProperty('transition', `transform ${duration}s ${anim.easing} ${anim.delay}s, opacity ${duration}s ${anim.easing} ${anim.delay}s`, 'important');
      revealElement(node);
    }
    for (const item of toReset) {
      const { node } = item;
      item.revealed = false;
      item.revealedAtScrollTop = undefined;
      node.classList.remove('is-revealed');
      node.style.setProperty('transition', 'none', 'important');
      node.style.setProperty('transform', item.initialTransform, 'important');
      node.style.setProperty('opacity', '0', 'important');
    }
  };

  const scheduleCheck = () => {
    if (!frame && !disposed) frame = win.requestAnimationFrame(() => { frame = 0; check(); });
  };
  const Observer = win.IntersectionObserver;
  const observer = Observer ? new Observer(scheduleCheck, {
    root: scrollRoot,
    rootMargin: cardPreview ? '80px 0px 80px 0px' : '0px 0px -8% 0px',
    threshold: cardPreview ? 0.01 : 0.05,
  }) : null;
  bound.forEach(({ node }) => observer?.observe(node));
  const mutations = new win.MutationObserver((records) => {
    if (!ready) return;
    if (!records.some((record) => Array.from(record.addedNodes).some((node) => node.nodeType === 1))) return;
    bindNodes();
    bound.forEach(({ node }) => observer?.observe(node));
    scheduleCheck();
  });
  mutations.observe(doc.body, { childList: true, subtree: true });
  scrollRoot?.addEventListener('scroll', scheduleCheck, { passive: true });
  win.addEventListener('scroll', scheduleCheck, { passive: true });
  win.addEventListener('resize', scheduleCheck);
  media.addEventListener('change', scheduleCheck);
  let coverOpenTimer = 0;
  const handleCoverOpen = () => {
    if (disposed) return;
    if (coverOpenTimer) win.clearTimeout(coverOpenTimer);
    coverOpenTimer = win.setTimeout(() => {
      coverOpenTimer = 0;
      scheduleCheck();
    }, 90);
  };
  const handleCoverClose = () => {
    if (disposed) return;
    if (coverOpenTimer) { win.clearTimeout(coverOpenTimer); coverOpenTimer = 0; }
    bound.forEach((item) => {
      if (isEditorMode || media.matches || item.config.type === 'none' || item.node.dataset.clStaticCover === 'true') return;
      item.revealed = false;
      item.revealedAtScrollTop = undefined;
      item.node.classList.remove('is-revealed');
      item.node.style.setProperty('transition', 'none', 'important');
      item.node.style.setProperty('transform', item.initialTransform, 'important');
      item.node.style.setProperty('opacity', '0', 'important');
    });
  };
  const replayHeroMotion = () => {
    if (disposed || isEditorMode || media.matches) return;
    if (['CL96', 'CL77'].includes(doc.documentElement.dataset.v5SingleEntry || '') ||
      doc.querySelector('[data-v5-design="album-leaf"], [data-v5-design="signature"]')) return;
    replayOpeningHero(doc);
    // Their shared hero replay is deliberately subtle and fully opaque.
    // Do not also run the generic fade/slide on the same content surfaces.
    if (['thiep-cuoi-93', 'thiep-cuoi-65', 'thiep-cuoi-86', 'thiep-cuoi-160'].includes(templateSlug)) return;
    bound.forEach((item) => {
      const { node, config: anim } = item;
      if (node.closest('[data-cl-dirty]')) return;
      if (node.dataset.clHeroAnimating === 'true' || (node.dataset.clHeroLayer && node.dataset.clStaticCover === 'true')) return;
      if (anim.type === 'none') return;
      const rect = node.getBoundingClientRect();
      if (rect.top > win.innerHeight + 120) return;
      if (typeof node.animate === 'function') {
        const init = getInitialStyleForType(anim.type);
        const startTransform = init.transform === 'none' ? 'translateY(14px)' : init.transform;
        const restTransform = node.style.getPropertyValue('--cl-rest-transform') || 'none';
        node.animate(
          [
            { opacity: 0.15, transform: startTransform },
            { opacity: 1, transform: restTransform },
          ],
          {
            duration: Math.round((anim.duration || 0.65) * 1000),
            delay: Math.round((anim.delay || 0) * 1000),
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          }
        );
      }
    });
  };
  doc.addEventListener('cl:cover-open', handleCoverOpen);
  doc.addEventListener('cl:cover-open', replayHeroMotion);
  doc.addEventListener('cl:cover-close', handleCoverClose);
  doc.addEventListener('cl:replay-hero-motion', replayHeroMotion);
  // Recover missed observer events while keeping off-screen effects ready.
  const fallbackTimer = win.setInterval(scheduleCheck, options?.fallbackTimeoutMs ?? 3800);
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    if (coverOpenTimer) win.clearTimeout(coverOpenTimer);
    win.clearInterval(fallbackTimer);
    win.cancelAnimationFrame(frame);
    observer?.disconnect();
    mutations.disconnect();
    scrollRoot?.removeEventListener('scroll', scheduleCheck);
    win.removeEventListener('scroll', scheduleCheck);
    win.removeEventListener('resize', scheduleCheck);
    win.removeEventListener('pagehide', cleanup);
    media.removeEventListener('change', scheduleCheck);
    doc.removeEventListener('cl:cover-open', handleCoverOpen);
    doc.removeEventListener('cl:cover-open', replayHeroMotion);
    doc.removeEventListener('cl:cover-close', handleCoverClose);
    doc.removeEventListener('cl:replay-hero-motion', replayHeroMotion);
    const original = doc.createElement('div');
    bound.forEach(({ node, style }) => {
      original.style.cssText = style || '';
      // Retain content, dimensions and other edits made while the engine was active.
      for (const property of ['opacity', 'transform', 'filter', 'visibility', 'transition', 'will-change', '--cl-rest-transform']) {
        const value = original.style.getPropertyValue(property);
        if (value) node.style.setProperty(property, value, original.style.getPropertyPriority(property));
        else node.style.removeProperty(property);
      }
      node.classList.remove('is-revealed');
      node.removeAttribute('data-cl-animation-bound');
      node.removeAttribute('data-cl-anim-type');
      node.removeAttribute('data-cl-anim-delay');
      node.removeAttribute('data-cl-anim-duration');
      node.removeAttribute('data-cl-once');
    });
    sessions.delete(doc);
  };
  win.addEventListener('pagehide', cleanup, { once: true });
  sessions.set(doc, { slug: templateSlug, editor: isEditorMode, cardPreview, check, cleanup });
  const initialize = () => {
    if (disposed) return;
    ready = true;
    bindNodes();
    // Commit initial styles before revealing the visible source nodes.
    void doc.body.offsetHeight;
    bound.forEach(({ node }) => observer?.observe(node));
    if (cardPreview) check();
    else scheduleCheck();
  };
  if (source) initialize();
  else {
    // Only documents predating normalized source data need the full legacy
    // catalog. Keep loading it out of the normal preview/editor bundle.
    void import('./animationRegistry').then(registry => {
      config = registry.getTemplateAnimationConfig(templateSlug);
      initialize();
    }).catch(initialize);
  }
  return cleanup;
}

