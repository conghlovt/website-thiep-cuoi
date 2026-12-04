/**
 * Template Helper Functions (Chung Đôi & CineLove)
 * Hỗ trợ làm sạch watermark, mở phong bì mượt mà và chạy video chuyển động tự động.
 * Đã loại bỏ hoàn toàn cơ chế can thiệp DOM / inline edit để đảm bảo 100% không bị lỗi trắng màn hình.
 */

import { applyPerTemplateAnimations, checkPerTemplateScrollReveals } from './animations/animationEngine';
import { ensureTemplateFonts, getTemplateFontState } from './fonts/templateFontLoader';
import type { TemplateImageOverrides } from './templateCleanImages';
import { applySourceTemplate, getSourceTemplate } from './sourceTemplateRuntime';
import { CINELOVE_OPENING_TRIGGERS, dismissFullscreenOpeningImmediately, hasFullscreenOpeningOverlay, setSourceOpening } from './sourceOpening';

export { dismissFullscreenOpeningImmediately, hasFullscreenOpeningOverlay };

export function getTemplateImageOverrides(_doc: Document): TemplateImageOverrides {
  return {};
}

/**
 * Tự động phát hiện template slug từ tài liệu iframe hoặc window location
 */
export function detectTemplateSlugFromDoc(doc: Document): string {
  try {
    const loc = doc.defaultView?.location?.href || '';
    const slugRe = /thiep-(?:cuoi|sinh-nhat|tat-nien|tot-nghiep|trung-thu|valentine|ky-yeu|tan-gia|bw)-[a-z0-9-]+|mau-den-trang|phong-bi-do/i;
    const match = loc.match(slugRe) || loc.match(/c\d+/i);
    if (match) return match[0];

    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname;
      const pMatch = pathname.match(slugRe) || pathname.match(/c\d+/i);
      if (pMatch) return pMatch[0];
    }
  } catch {}
  return '';
}

/** Scrub any remaining visible CineLove / ZenLove brand/credit text in runtime DOM nodes. */
export function stripCineLoveTextNodes(doc: Document): void {
  if (!doc || !doc.body || !doc.createTreeWalker) return;
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  const emptiedContainers = new Set<HTMLElement>();
  while ((node = walker.nextNode())) {
    const parentTag = node.parentElement?.tagName;
    if (parentTag === 'SCRIPT' || parentTag === 'STYLE') continue;
    const raw = node.nodeValue || '';
    if (!/cin+elove|zenlove/i.test(raw)) continue;
    const cleaned = raw
      .replace(/(?:designed\s+by|created\s+by|design)\s+(?:cin+elove|zenlove)\.me/gi, '')
      .replace(/thiết\s+kế\s+thiệp(?:\s+cưới)?(?:\s+online)?\s+tại\s+(?:cin+elove|zenlove)(?:\.me)?/gi, '')
      .replace(/thiệp\s+online\s+tại\s+(?:cin+elove|zenlove)/gi, '')
      .replace(/https?:\/\/(?:cin+elove|zenlove)\.me\/?/gi, '')
      .replace(/tập\s+đoàn\s+công\s+nghệ\s+cin+elove/gi, 'Ban Tổ Chức')
      .replace(/trung\s+tâm\s+ti[eêệ]c\s+cưới\s+cin+elove/gi, 'Trung Tâm Tiệc Cưới Grand Palace')
      .replace(/nhà\s+hàng\s+cin+elove/gi, 'Nhà Hàng Grand Palace')
      .replace(/khách\s+sạn\s+cin+elove/gi, 'Khách sạn Grand Palace')
      .replace(/(?:cin+elove|zenlove)\.me/gi, '')
      .replace(/\b(?:cin+elove|zenlove)\b/gi, '');
    if (cleaned !== raw) {
      node.nodeValue = cleaned;
      const outer = node.parentElement?.closest<HTMLElement>('.text-box-component[data-node-id]');
      if (outer && !outer.hasAttribute('data-cl-dirty')) emptiedContainers.add(outer);
    }
  }
  for (const outer of emptiedContainers) {
    if (!(outer.textContent || '').replace(/\s+/g, '').trim()) {
      outer.style.setProperty('display', 'none', 'important');
    }
  }
}

/**
 * Ẩn toàn bộ watermark, thanh header/footer ngoài lề của trang gốc chungdoi.com / cinelove
 */
export function cleanTemplateWatermarks(doc: Document) {
  if (!doc || !doc.body) return;
  applySourceTemplate(doc);
  stripCineLoveTextNodes(doc);
  const fontsReady = ensureTemplateFonts(doc);

  if (!doc.getElementById('cd-kill-watermarks-style')) {
    const styleEl = doc.createElement('style');
    styleEl.id = 'cd-kill-watermarks-style';
    styleEl.textContent = `
      body > nav,
      body > header,
      body > footer,
      nav.fixed.bottom-0,
      nav[aria-hidden="true"],
      .siteNav_header__9kioC,
      .navbar,
      [data-bot-screenshot-id*="bottom-nav"],
      [data-video-hide="true"],
      a[href*="m.me/"],
      [aria-label*="Messenger"],
      .fixed.bottom-20.right-4,
      .fixed.bottom-6.right-6,
      .fixed.bottom-4.right-4,
      a[href*="chungdoi.com"],
      a[href*="cinelove"],
      div[class*="homeFooter"],
      div[class*="siteNav"],
      div[class*="marketingFooter"],
      .watermark,
      .watermark-content,
      .watermark-link,
      [class*="watermark"],
      #cinelove-toolbar,
      #blessing-box,
      .received-gifts-wrapper,
      #cinelove-animation-box,
      .toolbar-toggle-button,
      .toolbar-toggle-pill,
      .toolbar-toggle-has-thumbnail,
      [aria-label="Đóng thanh công cụ"],
      [aria-label="Mở thanh công cụ"] {
        display: none !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }

      /* Chuẩn hóa container cho iframe nhúng card feed */
      .fixed.top-2.left-2.z-50,
      .guest-ui_btn__XnG2z,
      .guest-ui_nestedLoading___AAHA > .absolute,
      [data-autoscroll-root] > .absolute.inset-0.bg-white,
      [data-autoscroll-root] > .bg-white.z-50 {
        display: none !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      .guest-ui_nestedLoading___AAHA,
      .guest-ui_spinContainer__fVctq {
        height: 100% !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      html, body {
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      /* Ẩn hoàn toàn toàn bộ thanh cuộn trên toàn bộ các container nhưng giữ nguyên cảm ứng vuốt & con lăn chuột */
      *,
      html,
      body,
      [data-autoscroll-root],
      [class*="customScroll"],
      .pc-content,
      .pc-container,
      #app-view-index,
      #root-page-container {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
      }
      *::-webkit-scrollbar,
      html::-webkit-scrollbar,
      body::-webkit-scrollbar,
      [data-autoscroll-root]::-webkit-scrollbar,
      [class*="customScroll"]::-webkit-scrollbar,
      .pc-content::-webkit-scrollbar,
      .pc-container::-webkit-scrollbar,
      #app-view-index::-webkit-scrollbar,
      #root-page-container::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }

      /* Chỉ khóa scroll ngoài nếu tài liệu có container cuộn nội bộ data-autoscroll-root (như CineLove) */
      html:has([data-autoscroll-root]),
      body:has([data-autoscroll-root]) {
        height: 100% !important;
        overflow: hidden !important;
      }
      /* Với các template cuộn theo trang (Chung Đôi, Luxury, v.v.), luôn cho phép cuộn trơn tru */
      html:not(:has([data-autoscroll-root])),
      body:not(:has([data-autoscroll-root])) {
        min-height: 100% !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        scroll-behavior: auto !important;
        -webkit-overflow-scrolling: touch !important;
      }
      .pc-container {
        background-color: transparent !important;
        height: 100% !important;
        width: 100% !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .pc-content {
        width: 100% !important;
        height: 100% !important;
        min-height: 100% !important;
        max-height: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        top: 0 !important;
        left: 0 !important;
        transform: none !important;
        border: none !important;
        box-shadow: none !important;
        border-radius: 0 !important;
      }
      #app-view-index {
        height: 100% !important;
      }
      [data-autoscroll-root] {
        height: 100% !important;
        overflow-y: auto !important;
        scroll-behavior: auto !important;
        -webkit-overflow-scrolling: touch !important;
      }

      /* ===================================================================== */
      /* HỆ THỐNG HIỆU ỨNG ĐA CHIỀU (MULTI-DIRECTIONAL REVEAL SYSTEM)         */
      /* Option B: data-transition-key + Option A: Fallback thông minh        */
      /* ===================================================================== */

      /* Chống tràn ngang cho toàn bộ khung thiệp */
      #root-page-container,
      #app-view-index,
      .pc-content,
      [data-autoscroll-root] {
        overflow-x: hidden !important;
      }

      /* 1. CineLove Transition Keys & Custom Reveal Effects */
      [data-transition-key],
      [data-cl-effect] {
        transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1),
                    transform 0.85s cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      html[data-cl-scaling="true"] [data-transition-key],
      html[data-cl-scaling="true"] [data-node-id] {
        transition: none !important;
      }

      /* Trượt từ 2 bên hoặc các hướng (Option B & Option A) */
      [data-cl-effect="slide-left"] {
        opacity: 0;
        transform: translateX(-45px);
      }
      [data-cl-effect="slide-right"] {
        opacity: 0;
        transform: translateX(45px);
      }
      [data-cl-effect="slide-up"] {
        opacity: 0;
        transform: translateY(35px);
      }
      [data-cl-effect="slide-down"] {
        opacity: 0;
        transform: translateY(-35px);
      }
      [data-cl-effect="zoom-in"] {
        opacity: 0;
        transform: scale(0.90);
      }
      [data-cl-effect="fade-in"] {
        opacity: 0;
      }

      /* Kích hoạt hoàn tất: Về tọa độ gốc, rõ nét và hiển thị đầy đủ */
      [data-transition-key].is-revealed,
      [data-cl-effect].is-revealed,
      .is-revealed.text-box-component,
      .is-revealed.photo-component,
      .is-revealed[data-node-id],
      [data-node-id].is-revealed {
        opacity: 1 !important;
        transform: var(--cl-rest-transform, none) !important;
        filter: none !important;
        visibility: visible !important;
      }

      /* 2. Hình ảnh cưới: Nở nhẹ và rõ nét dần chuẩn MeHappy */
      .cl-reveal-img,
      .photo-component,
      .photo-bg-wrap,
      .photo-box-component img,
      .gallery-item img,
      [class*="gallery"] img,
      [class*="album"] img {
        transition: opacity 0.95s cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      .is-revealed .cl-reveal-img,
      .is-revealed .photo-component,
      .is-revealed .photo-bg-wrap,
      .is-revealed .photo-box-component img,
      .is-revealed .gallery-item img,
      .is-revealed [class*="gallery"] img,
      .is-revealed [class*="album"] img,
      .cl-reveal-img.is-revealed,
      .photo-component.is-revealed,
      .photo-bg-wrap.is-revealed {
        opacity: 1 !important;
        filter: none !important;
      }

      /* 3. Text & Typography: Hiển thị sắc nét mượt mà */
      .cl-reveal-text,
      .text-box-component,
      .event-box-component,
      .calendar-box-component,
      .simple-map-container,
      .qr-box-component {
        transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      .is-revealed .cl-reveal-text,
      .is-revealed .text-box-component,
      .is-revealed .event-box-component,
      .is-revealed .calendar-box-component,
      .is-revealed .simple-map-container,
      .is-revealed .qr-box-component,
      .cl-reveal-text.is-revealed,
      .text-box-component.is-revealed,
      .event-box-component.is-revealed,
      .calendar-box-component.is-revealed,
      .simple-map-container.is-revealed,
      .qr-box-component.is-revealed {
        opacity: 1 !important;
        filter: none !important;
      }

      /* 4. Chung Đôi & Các mẫu cuộn theo trang (Chỉ áp dụng translateY cho các thẻ không phải data-node-id) */
      .cl-scroll-reveal-item:not([data-node-id]) {
        opacity: 0;
        transform: translateY(24px);
        transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1),
                    transform 0.85s cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      .cl-scroll-reveal-item:not([data-node-id]).is-revealed {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }

      /* ===================================================================== */
      /* BẢO VỆ CHỮ: KHÔNG RỚT TỪ LỖI & CĂN GIỮA KHUNG THIỆP                 */
      /* ===================================================================== */
      .cl-name-nowrap,
      .cl-name-nowrap div,
      .cl-name-nowrap span {
        white-space: nowrap !important;
        word-break: keep-all !important;
      }

      /* Đảm bảo khung 500px của CineLove luôn căn giữa */
      #root-page-container {
        margin: 0 auto !important;
      }
    `;
    (doc.head || doc.body).appendChild(styleEl);
    const win = doc.defaultView;
    const resize = () => trimTemplateTrailingWhitespace(doc);
    win?.addEventListener('resize', resize);
    win?.addEventListener('pagehide', () => win.removeEventListener('resize', resize), { once: true });

  }

  // Tự động kiểm tra và giải quyết an toàn va chạm chữ & cắt khoảng trắng thừa cuối thiệp (chỉ 1 lần / document)
  if (doc.documentElement.dataset.clFontsScheduled !== 'true') {
    doc.documentElement.dataset.clFontsScheduled = 'true';
    void fontsReady.then(() => {
      if (!doc.defaultView || doc.documentElement.dataset.clLayoutPrepared === 'true') return;
      doc.documentElement.dataset.clLayoutPrepared = 'true';
      preventTextCollisions(doc);
      trimTemplateTrailingWhitespace(doc);
    });
  }
}

/**
 * Tự động tính toán đáy nội dung thiệp và co khít chiều cao canvas (#root-page-container)
 * Loại bỏ hoàn toàn khoảng trắng thừa ở cuối thiệp và thêm 50px đệm chân trang (Option A)
 */
export function trimTemplateTrailingWhitespace(doc: Document): void {
  if (!doc || !doc.body) return;
  if (getTemplateFontState(doc) === 'loading') return;
  const rootContainer = doc.getElementById('root-page-container');
  const win = doc.defaultView;
  if (!rootContainer || !win) return;

  applyCineLoveResponsiveScaling(doc);
  const rootRect = rootContainer.getBoundingClientRect();
  const scale = rootRect.width / rootContainer.offsetWidth;
  if (!scale) return;

  const candidateNodes = Array.from(
    rootContainer.querySelectorAll<HTMLElement>(
      '[data-node-id], .text-box-component, .photo-component, .photo-box-component, .event-box-component, .calendar-box-component, .simple-map-container, .qr-box-component, .cl-scroll-reveal-item'
    )
  ).filter((node) => {
    // Bỏ qua các element bị ẩn hoặc watermark / bottom nav
    if (node.offsetParent === null || !node.getClientRects().length) return false;
    // Measure positioned layout boxes, excluding their duplicated transition children.
    if (win.getComputedStyle(node).position !== 'absolute') return false;
    if (node.parentElement?.closest('[data-node-id]')) return false;
    if (node.closest('.watermark, nav, header, footer, [data-bot-screenshot-id*="bottom-nav"]')) return false;
    return true;
  });

  if (candidateNodes.length === 0) return;

  let maxBottom = 0;
  for (const node of candidateNodes) {
    const bottom = (node.getBoundingClientRect().bottom - rootRect.top) / scale;
    if (bottom > maxBottom) {
      maxBottom = bottom;
    }
  }

  // Nếu tìm thấy tọa độ đáy hợp lệ (> 400px)
  if (maxBottom > 400) {
    const optimalHeight = Math.ceil(maxBottom + 50); // 50px padding đệm chân trang
    rootContainer.style.setProperty('height', `${optimalHeight}px`, 'important');
    rootContainer.style.setProperty('min-height', `${optimalHeight}px`, 'important');
    // The exported editor canvas has a second fixed-height wrapper inside the root.
    for (const child of Array.from(rootContainer.children)) {
      if (child instanceof win.HTMLElement && child.style.height && !child.hasAttribute('data-node-id')) {
        child.style.height = `${optimalHeight}px`;
      }
    }
    rootContainer.style.setProperty('overflow', 'clip', 'important');
  }

  // Đảm bảo .pc-content luôn là viewport frame 100% không bị dịch chuyển bởi margin: auto
  const pcContent = doc.querySelector<HTMLElement>('.pc-content');
  if (pcContent) {
    pcContent.style.setProperty('height', '100%', 'important');
    pcContent.style.setProperty('min-height', '100%', 'important');
    pcContent.style.setProperty('max-height', '100%', 'important');
    pcContent.style.setProperty('margin', '0', 'important');
    pcContent.style.setProperty('top', '0px', 'important');
    pcContent.style.setProperty('left', '0px', 'important');
    pcContent.style.setProperty('transform', 'none', 'important');
  }
}

/**
 * Xử lý an toàn các điểm va chạm chữ cụ thể (như ký tự & đè lên tên cô dâu/chú rể)
 * TUYỆT ĐỐI TUÂN THỦ:
 * 1. Không bao giờ ẩn element (không dùng display: none).
 * 2. Không can thiệp tọa độ X (left) gốc của thiết kế.
 * 3. Không ép line-height chung cho toàn bộ template.
 * 4. Không ép layout cứng nhắc.
 */
export function preventTextCollisions(doc: Document): void {
  if (!doc || !doc.body) return;
  if (getTemplateFontState(doc) === 'loading') return;

  const textBoxes = Array.from(
    doc.querySelectorAll<HTMLElement>('.text-box-component')
  ).filter((el) => {
    return el.style.position === 'absolute' || (el.ownerDocument?.defaultView?.getComputedStyle(el).position === 'absolute');
  });

  if (textBoxes.length === 0) return;

  // 1. Giữ tên cô dâu, chú rể không bị ngắt rớt từ đơn lẻ (như rớt chữ 'Huy' xuống dòng 2)
  for (const box of textBoxes) {
    // Rotated display lettering is part of the template artwork.
    if (/rotate\((?!0(?:deg)?\))/.test(box.style.transform)) continue;
    const textEl =
      box.querySelector<HTMLElement>('[contenteditable]') ||
      box.querySelector<HTMLElement>('div[disabled]') ||
      box.querySelector<HTMLElement>('div > div > div') ||
      box;
    const rawText = (textEl.innerText || textEl.textContent || '').trim();
    if (!rawText) continue;

    const fs = parseFloat(textEl.style.fontSize || textEl.ownerDocument?.defaultView?.getComputedStyle(textEl).fontSize || '16') || 16;
    const isAmp = /^[\s&+\u2665\u2764]+$/.test(rawText) || rawText === '&' || rawText === '+' || rawText.toLowerCase() === 'và';

    const isAddressOrLongDesc =
      rawText.toLowerCase().includes('địa chỉ') ||
      rawText.toLowerCase().includes('phường') ||
      rawText.toLowerCase().includes('quận') ||
      rawText.toLowerCase().includes('đường') ||
      rawText.length > 32;

    const originalText = textEl.getAttribute('data-cl-orig-text');
    const contentChanged = box.hasAttribute('data-cl-dirty') &&
      originalText !== null && rawText !== originalText.trim();
    const isCoupleName = contentChanged &&
      !isAddressOrLongDesc &&
      (rawText.toLowerCase().includes('chú rể') ||
       rawText.toLowerCase().includes('cô dâu') ||
       (fs >= 24 && rawText.length <= 30 && !rawText.includes('\n')));

    if (isCoupleName) {
      textEl.style.whiteSpace = 'nowrap';
      textEl.style.wordBreak = 'keep-all';

      // Nếu tên quá dài vượt khỏi width container gốc, điều chỉnh font size nhẹ nhàng để vừa vặn
      const boxW = box.offsetWidth || parseFloat(box.style.width || '0') || 200;
      const scrollW = textEl.scrollWidth || 0;
      if (scrollW > boxW + 4 && boxW > 80) {
        const ratio = Math.max(0.70, (boxW - 4) / scrollW);
        const newFs = Math.floor(fs * ratio * 10) / 10;
        textEl.style.fontSize = `${newFs}px`;
      }
    }

    // 2. Chống va chạm ký tự ampersand (&) với tên bên trên
    if (isAmp) {
      const ampTop = parseFloat(box.style.top || '0') || 0;
      if (ampTop <= 0) continue;

      // Tìm box ngay phía trên ampersand trong phạm vi lân cận (khoảng cách Y < 120px)
      const above = textBoxes.find((b) => {
        if (b === box) return false;
        const bTop = parseFloat(b.style.top || '0') || 0;
        return bTop > 0 && bTop < ampTop && (ampTop - bTop) < 120;
      });

      if (above?.hasAttribute('data-cl-dirty')) {
        const abTop = parseFloat(above.style.top || '0') || 0;
        const abHeight = above.offsetHeight || 40;
        const abBottom = abTop + abHeight;

        // Nếu phần tử trên chèn xuống mép của &
        if (abBottom > ampTop - 4) {
          const newAmpTop = Math.round(abBottom + 6);
          box.style.top = `${newAmpTop}px`;
        }
      }
    }
  }
}

// Giữ alias tương thích
export const resolveAllTemplateCollisions = preventTextCollisions;
export function applyCineLoveResponsiveScaling(doc: Document): void {
  const root = doc.getElementById('root-page-container');
  const viewport = root?.parentElement;
  if (!root || !viewport) return;
  const width = parseFloat(root.style.width) || root.offsetWidth;
  if (!width || !viewport.clientWidth) return;
  // CSS zoom scales layout and scroll geometry together; suppress transitions during scale update.
  doc.documentElement.dataset.clScaling = 'true';
  root.style.setProperty('zoom', String(Math.min(1, viewport.clientWidth / width)));
  root.style.setProperty('transform', 'none', 'important');
  root.style.setProperty('margin-bottom', '0px', 'important');
  void root.offsetWidth;
  doc.defaultView?.requestAnimationFrame(() => {
    delete doc.documentElement.dataset.clScaling;
  });
}

/**
 * Mở phong bì và kích hoạt lớp thiệp chính bên trong cho cả 2 hệ thống mẫu (Chung Đôi & CineLove)
 */
export function triggerOpenEnvelope(doc: Document, callbacks?: any) {
  if (!doc) return;
  callbacks?.onEnvelopeToggle?.(true);
  const alreadyOpen = doc.documentElement.dataset.clCoverOpen === 'true';

  // 1. Đối với mẫu Chung Đôi
  const cdEnv = doc.querySelector<HTMLElement>('[data-landing-screenshot-id="invite-envelope"]');
  if (cdEnv && !alreadyOpen) {
    cdEnv.setAttribute('data-cd-envelope-open', 'true');
    cdEnv.style.transition = 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s ease';
    cdEnv.style.transform = 'translateY(-100%)';
    cdEnv.style.opacity = '0';
    cdEnv.style.pointerEvents = 'none';
    setTimeout(() => {
      if (cdEnv.getAttribute('data-cd-envelope-open') === 'true') {
        cdEnv.style.display = 'none';
      }
    }, 600);
  }

  // 2. Đối với mẫu CineLove (hỗ trợ cả 5 kiểu mở thiệp)
  // 2A. Classic Envelope (.envelope-container)
  if (!alreadyOpen) {
    setSourceOpening(doc, true);
  }

  // 3. Kích hoạt lớp thiệp chính bên trong (loại bỏ display: none mặc định)
  if (!alreadyOpen) {
    const mainCards = doc.querySelectorAll<HTMLElement>(
      '[data-video-preload="true"], .demo-page > div, main, [data-testid="song-hy-red-template"], #root-page-container'
    );
    mainCards.forEach((card) => {
      card.setAttribute('data-cd-revealed', 'true');
      card.style.display = 'block';
    });
  }

  // Tự động phát âm thanh và xoay đĩa nhạc khi mở thiệp
  try {
    const audio = doc.querySelector<HTMLAudioElement>('audio');
    if (audio && audio.paused && audio.dataset.clUserPaused !== 'true') {
      audio.muted = false;
      audio.play().catch(() => {});
    }
    const isPlaying = Boolean(audio && !audio.paused && !audio.muted);
    const audioToggle = doc.querySelector<HTMLElement>('.audio-toggle');
    if (audioToggle) {
      audioToggle.classList.toggle('mrotate', isPlaying);
    }
    const cancelIcon = doc.querySelector<HTMLElement>('#audio-control-wrapper .icon-cancel');
    if (cancelIcon) {
      cancelIcon.style.opacity = isPlaying ? '0' : '1';
    }
  } catch {}
}

/**
 * Đóng phong bì lại khi người dùng muốn xem lại mặt trước bìa thư
 */
export function restoreEnvelope(doc: Document) {
  if (!doc) return;

  // 1. Mẫu Chung Đôi
  const cdEnv = doc.querySelector<HTMLElement>('[data-landing-screenshot-id="invite-envelope"]');
  if (cdEnv) {
    cdEnv.removeAttribute('data-cd-envelope-open');
    cdEnv.style.display = '';
    cdEnv.style.transform = '';
    cdEnv.style.opacity = '';
    cdEnv.style.pointerEvents = '';
  }

  // 2. Mẫu CineLove
  setSourceOpening(doc, false);
}

let activeDemoAnimationId: number | null = null;
let activeDemoDoc: Document | null = null;
let activeMotionSpeed = 42;

export function setMotionDemoSpeed(newSpeed: number) {
  activeMotionSpeed = Math.max(10, Math.min(180, newSpeed));
}

export function setTemplateAudioMuted(doc: Document | null | undefined, muted: boolean) {
  const targetDoc = doc || activeDemoDoc;
  if (!targetDoc) return;
  try {
    const audio = targetDoc.querySelector<HTMLAudioElement>('audio');
    if (audio) {
      audio.muted = muted;
      if (muted) {
        audio.dataset.clUserPaused = 'true';
      } else {
        delete audio.dataset.clUserPaused;
        if (audio.paused) {
          audio.play().catch(() => {});
        }
      }
    }
    const audioToggle = targetDoc.querySelector<HTMLElement>('.audio-toggle');
    if (audioToggle) {
      audioToggle.classList.toggle('mrotate', !muted);
    }
    const cancelIcon = targetDoc.querySelector<HTMLElement>('#audio-control-wrapper .icon-cancel');
    if (cancelIcon) {
      cancelIcon.style.opacity = muted ? '1' : '0';
    }
  } catch {}
}

export function stopMotionDemo(doc?: Document) {
  if (activeDemoAnimationId !== null) {
    cancelAnimationFrame(activeDemoAnimationId);
    activeDemoAnimationId = null;
  }
  const targetDoc = doc || activeDemoDoc;
  if (targetDoc) {
    targetDoc.documentElement.style.scrollBehavior = '';
  }
  activeDemoDoc = null;
  window.postMessage({ type: 'MOTION_DEMO_STOPPED' }, '*');
}

export interface MotionDemoOptions {
  speed?: number; // px per second, default 42
  autoOpenEnvelope?: boolean; // default true
  playAudio?: boolean; // default true
  delayAfterOpenMs?: number; // default 0ms để nhấn mở thiệp là tự động cuộn xuống luôn
  onProgress?: (progressPercent: number) => void;
  onStop?: () => void;
}

/**
 * Gắn sự kiện 1-chạm mở phong bì/rèm/cánh cổng và tự động cuộn xuống luôn ngay khi mở
 */
export function bindOpeningAndAutoScroll(
  doc: Document,
  onOpenAndScroll: () => void
): () => void {
  if (!doc) return () => {};

  const triggerSelectors = [
    CINELOVE_OPENING_TRIGGERS,
    // Chung Đôi triggers
    '[data-landing-screenshot-id="invite-envelope"]',
    '[data-cd-envelope="true"]',
    '.envelope-cover-container',
    '.envelope-wrapper',
    '.envelope',
    'button[aria-label*="mở" i]',
    'button[aria-label*="open" i]',
    '[data-envelope-toggle]',
    '.wax-seal',
    '.seal-button',
  ].join(', ');

  let hasTriggered = false;
  const sourceSlug = getSourceTemplate(doc)?.slug || '';
  const deliberateCover = !doc.querySelector('[data-cl-collection-cover]') && (Boolean(doc.querySelector('.envelope-container')) || sourceSlug === 'thiep-cuoi-42' || sourceSlug === 'thiep-cuoi-44');
  const fireOpen = () => {
    if (deliberateCover && doc.documentElement.dataset.clCoverOpen === 'true') return;
    if (hasTriggered && doc.documentElement.dataset.clCoverOpen !== 'false') return;
    hasTriggered = true;
    onOpenAndScroll();
  };

  const elements = doc.querySelectorAll<HTMLElement>(triggerSelectors);
  elements.forEach((el) => {
    if (el.hasAttribute('data-cl-scroll-open-bound')) return;
    el.setAttribute('data-cl-scroll-open-bound', '1');
    el.style.cursor = 'pointer';
    el.addEventListener('click', fireOpen);
    el.addEventListener('pointerup', fireOpen);
  });

  // Capture phase listener để đón trước cả khi event bubble bị stopPropagation
  const captureHandler = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (deliberateCover) {
      if (target.closest('.envelope-container, .animated-envelope-component, [data-node-id="Q0QXN8NnYV"], [data-node-id="uNAvnXCWU6"], [data-cl-cover-hint="true"]')) fireOpen();
      return;
    }
    
    // 1. Chạm đúng selector phong bì / nắp / dấu sáp
    if (target.closest(triggerSelectors) || target.closest('[class*="envelope"], [class*="opening"], [class*="seal"], .front, .flap, .pocket, .wax-seal, .letter')) {
      fireOpen();
      return;
    }

    // 2. Chạm vào chữ "Chạm để mở thiệp" hoặc nút mở
    const text = (target.textContent || '').trim().toLowerCase();
    if (
      text.includes('mở thiệp') ||
      text.includes('xem thiệp') ||
      text.includes('open invitation') ||
      text.includes('chạm để mở') ||
      ((target.tagName === 'BUTTON' || target.getAttribute('role') === 'button') && (text.includes('mở') || text.includes('open')))
    ) {
      fireOpen();
      return;
    }

    // 3. Nếu phong bì đang đóng (.envelope-container.close tồn tại), bất kỳ click nào ở khu vực nửa trên (hero) đều kích hoạt mở thiệp & tự động cuộn
    const closedEnv = doc.querySelector<HTMLElement>('.envelope-container.close, [data-landing-screenshot-id="invite-envelope"]:not([data-cd-envelope-open="true"])');
    if (closedEnv) {
      const rect = target.getBoundingClientRect();
      if (rect.top < 850) {
        fireOpen();
      }
    }
  };

  doc.addEventListener('click', captureHandler, true);
  doc.addEventListener('pointerup', captureHandler, true);

  // MutationObserver giám sát khi các class mở thiệp được thêm vào bởi script nội bộ của template
  const mutationObs = new (doc.defaultView?.MutationObserver || MutationObserver)((mutations) => {
    for (const m of mutations) {
      if (m.type === 'attributes' && m.attributeName === 'class') {
        const target = m.target as HTMLElement;
        if (
          target.classList.contains('open') ||
          target.classList.contains('is-open') ||
          target.classList.contains('exiting')
        ) {
          fireOpen();
          break;
        }
      }
    }
  });

  if (doc.body) {
    try {
      mutationObs.observe(doc.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
    } catch {}
  }

  return () => {
    hasTriggered = false;
    elements.forEach((el) => {
      el.removeEventListener('click', fireOpen);
      el.removeEventListener('pointerup', fireOpen);
    });
    doc.removeEventListener('click', captureHandler, true);
    doc.removeEventListener('pointerup', captureHandler, true);
    try {
      mutationObs.disconnect();
    } catch {}
  };
}

/**
 * Chạy video demo mô phỏng chuyển động cuộn trang tự động mượt mà
 */
/**
 * Tìm scroll root thực sự của template (data-autoscroll-root hoặc container có overflow)
 * Tuyệt đối không chọn #root-page-container vì nó là nội dung bên trong, không có thuộc tính overflow!
 */
export function getTemplateScrollRoot(doc: Document): HTMLElement {
  if (!doc) return (typeof document !== 'undefined' ? document.documentElement : null) as HTMLElement;

  // 1. CineLove autoscroll container (chuẩn template CineLove feed)
  const autoScroll = doc.querySelector<HTMLElement>('[data-autoscroll-root]');
  if (autoScroll) return autoScroll;

  // 2. Custom scroll container
  const customScroll = doc.querySelector<HTMLElement>('[class*="customScroll"], [data-cd-scroll-container]');
  if (customScroll) return customScroll;

  // 3. Tìm element có overflow-y: auto / scroll và scrollHeight > clientHeight
  const candidates = [
    doc.getElementById('app-view-index'),
    doc.querySelector<HTMLElement>('.pc-content'),
    doc.querySelector<HTMLElement>('.pc-container'),
    doc.scrollingElement as HTMLElement,
    doc.documentElement,
    doc.body,
  ];
  for (const el of candidates) {
    if (el && el.scrollHeight > el.clientHeight + 10) {
      return el;
    }
  }

  return (doc.scrollingElement || doc.documentElement || doc.body) as HTMLElement;
}

/**
 * Trình chiếu tự động (Motion Demo) cuộn mượt toàn bộ nội dung thiệp
 */
export function startMotionDemo(
  doc: Document,
  optionsOrStop?: MotionDemoOptions | (() => void)
): () => void {
  if (!doc) return () => {};
  if (doc.documentElement.dataset.clLayoutPrepared !== 'true') {
    doc.documentElement.dataset.clLayoutPrepared = 'true';
    resolveAllTemplateCollisions(doc);
  }

  const options: MotionDemoOptions =
    typeof optionsOrStop === 'function' ? { onStop: optionsOrStop } : optionsOrStop || {};
  let reportedProgress = -1;
  const reportProgress = (percentage: number) => {
    if (percentage === reportedProgress) return;
    reportedProgress = percentage;
    options.onProgress?.(percentage);
  };

  stopMotionDemo(doc);
  activeMotionSpeed = options.speed || 56;

  if (options.autoOpenEnvelope !== false && doc.documentElement.dataset.clCoverOpen !== 'true') {
    triggerOpenEnvelope(doc);
  }

  if (options.playAudio !== false) {
    try {
      const audio = doc.querySelector<HTMLAudioElement>('audio');
      if (audio && audio.paused) {
        audio.muted = false;
        audio.play().catch(() => {});
      }
      const audioToggle = doc.querySelector<HTMLElement>('.audio-toggle');
      if (audioToggle && !audioToggle.classList.contains('mrotate')) {
        audioToggle.classList.add('mrotate');
      }
    } catch {}
  }

  const initialRoot = getTemplateScrollRoot(doc);
  if (initialRoot && 'style' in initialRoot) {
    (initialRoot as HTMLElement).style.setProperty('overflow-y', 'auto', 'important');
    (initialRoot as HTMLElement).style.setProperty('touch-action', 'auto', 'important');
    (initialRoot as HTMLElement).style.setProperty('scroll-behavior', 'auto', 'important');
  }
  doc.documentElement.style.setProperty('overflow-y', 'auto', 'important');
  if (doc.body) {
    doc.body.style.setProperty('overflow-y', 'auto', 'important');
  }

  const targetWin = doc.defaultView || window;
  const isInternalRoot =
    Boolean(initialRoot) &&
    initialRoot !== doc.documentElement &&
    initialRoot !== doc.scrollingElement &&
    initialRoot !== doc.body;
  const readMaxScroll = (): number => {
    if (isInternalRoot) {
      return Math.max(0, initialRoot.scrollHeight - initialRoot.clientHeight);
    }
    const docHeight = Math.max(
      doc.documentElement.scrollHeight,
      doc.body ? doc.body.scrollHeight : 0,
      doc.documentElement.offsetHeight
    );
    const winHeight = targetWin.innerHeight || doc.documentElement.clientHeight || 800;
    return Math.max(0, docHeight - winHeight);
  };
  let cachedMaxScroll = readMaxScroll();
  let frameCounter = 0;

  let isRunning = true;
  let lastTime = performance.now();
  const startTime = Date.now();

  // Biến tích lũy cuộn số thực (float) để không bao giờ bị làm tròn về 0 khi delta nhỏ
  let currentScrollY = isInternalRoot
    ? initialRoot.scrollTop
    : (targetWin.scrollY || doc.documentElement.scrollTop || (doc.body ? doc.body.scrollTop : 0) || 0);

  let touchStartY = 0;
  const handleTouchStart = (e: any) => {
    if (e.touches && e.touches[0]) {
      touchStartY = e.touches[0].clientY;
    }
  };

  const handleUserScroll = (e: any) => {
    // Bỏ qua các tương tác trong 1500ms đầu để không vô tình ngắt auto-scroll khi người dùng vừa chạm mở thiệp
    if (Date.now() - startTime < 1500) return;
    
    // Đối với wheel: chỉ ngắt khi người dùng lăn chuột chủ đích (> 18px)
    if (e.type === 'wheel') {
      if (Math.abs(e.deltaY) < 18) return;
    }
    
    // Đối với touchmove: chỉ ngắt khi người dùng vuốt rõ ràng (> 35px)
    if (e.type === 'touchmove' && e.touches && e.touches[0]) {
      const diff = Math.abs(e.touches[0].clientY - touchStartY);
      if (diff < 35) return;
    }

    if (!isRunning) return;
    cleanup();
    options.onStop?.();
  };

  const cleanup = () => {
    isRunning = false;
    if (activeDemoAnimationId !== null) {
      cancelAnimationFrame(activeDemoAnimationId);
      activeDemoAnimationId = null;
    }
    targetWin.removeEventListener('wheel', handleUserScroll);
    targetWin.removeEventListener('touchstart', handleTouchStart);
    targetWin.removeEventListener('touchmove', handleUserScroll);
    initialRoot?.removeEventListener('wheel', handleUserScroll);
    initialRoot?.removeEventListener('touchstart', handleTouchStart);
    initialRoot?.removeEventListener('touchmove', handleUserScroll);
  };

  targetWin.addEventListener('wheel', handleUserScroll, { passive: true });
  targetWin.addEventListener('touchstart', handleTouchStart, { passive: true });
  targetWin.addEventListener('touchmove', handleUserScroll, { passive: true });
  initialRoot?.addEventListener('wheel', handleUserScroll, { passive: true });
  initialRoot?.addEventListener('touchstart', handleTouchStart, { passive: true });
  initialRoot?.addEventListener('touchmove', handleUserScroll, { passive: true });

  activeDemoDoc = doc;

  const step = (now: number) => {
    if (!isRunning) return;
    const delta = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
    lastTime = now;

    frameCounter++;
    if (frameCounter % 24 === 0 || currentScrollY >= cachedMaxScroll - 24) {
      cachedMaxScroll = readMaxScroll();
    }

    if (cachedMaxScroll > 10) {
      currentScrollY += activeMotionSpeed * delta;
      if (isInternalRoot) {
        initialRoot.scrollTop = currentScrollY;
        const pct = Math.min(100, Math.round((currentScrollY / cachedMaxScroll) * 100));
        reportProgress(pct);
        if (currentScrollY >= cachedMaxScroll - 4) {
          initialRoot.scrollTop = cachedMaxScroll;
          checkTemplateScrollReveals(doc);
          reportProgress(100);
          cleanup();
          options.onStop?.();
          return;
        }
      } else {
        targetWin.scrollTo({ top: currentScrollY, behavior: 'auto' });
        doc.documentElement.scrollTop = currentScrollY;
        if (doc.body) doc.body.scrollTop = currentScrollY;
        const pct = Math.min(100, Math.round((currentScrollY / cachedMaxScroll) * 100));
        reportProgress(pct);
        if (currentScrollY >= cachedMaxScroll - 4) {
          targetWin.scrollTo({ top: cachedMaxScroll, behavior: 'auto' });
          doc.documentElement.scrollTop = cachedMaxScroll;
          if (doc.body) doc.body.scrollTop = cachedMaxScroll;
          checkTemplateScrollReveals(doc);
          reportProgress(100);
          cleanup();
          options.onStop?.();
          return;
        }
      }
    }

    activeDemoAnimationId = requestAnimationFrame(step);
  };

  // Tự động cuộn xuống luôn ngay lập tức khi mở thiệp (delay mặc định = 0ms)
  const delay = options.delayAfterOpenMs ?? 0;
  if (delay <= 0) {
    if (isRunning) {
      lastTime = performance.now();
      cachedMaxScroll = readMaxScroll();
      checkTemplateScrollReveals(doc);
      activeDemoAnimationId = requestAnimationFrame(step);
    }
  } else {
    window.setTimeout(() => {
      if (isRunning) {
        lastTime = performance.now();
        cachedMaxScroll = readMaxScroll();
        currentScrollY = isInternalRoot
          ? initialRoot.scrollTop
          : (targetWin.scrollY || doc.documentElement.scrollTop || (doc.body ? doc.body.scrollTop : 0) || 0);
        checkTemplateScrollReveals(doc);
        activeDemoAnimationId = requestAnimationFrame(step);
      }
    }, delay);
  }

  return cleanup;
}

// =========================================================================
// KIẾN TRÚC HIỆU ỨNG MEHAPPY (DISPLAY ANIMATION ENGINE)
// Re-engineered từ https://465-6543-534.mehappy.info/
// Bảo vệ tuyệt đối layout tuyệt đối của CineLove (Zero overflow & Zero collision)
// =========================================================================

export type MeHappyEffect =
  | 'fadeInUp'
  | 'fadeInDown'
  | 'fadeInLeft'
  | 'fadeInRight'
  | 'bounceIn'
  | 'zoomIn';

/**
 * Kích hoạt hiệu ứng xuất hiện mềm mại (Reveal) cho phần tử và con của nó chuẩn MeHappy
 */
export function triggerNodeReveal(target: HTMLElement): void {
  if (target.classList.contains('is-revealed')) return;
  target.classList.add('is-revealed');
  target.style.opacity = '1';
  target.style.visibility = 'visible';

  // 1. Text & Transition keys bên trong xuất hiện so le tuần tự nhịp nhàng (65ms giống MeHappy)
  const textChildren = target.querySelectorAll<HTMLElement>(
    '.cl-reveal-text, .text-box-component, [data-transition-key], [data-cl-effect], h1, h2, h3, h4, p, blockquote'
  );
  if (target.matches('.cl-reveal-text, .text-box-component, [data-transition-key], [data-cl-effect], h1, h2, h3, h4, p, blockquote')) {
    target.classList.add('is-revealed');
    target.style.opacity = '1';
    target.style.visibility = 'visible';
  }
  textChildren.forEach((t, tIdx) => {
    window.setTimeout(() => {
      t.classList.add('is-revealed');
      t.style.opacity = '1';
      t.style.visibility = 'visible';
    }, Math.min(tIdx * 65, 450));
  });

  // 2. Hình ảnh cưới nở nhẹ & sắc nét dần (80ms)
  const photoChildren = target.querySelectorAll<HTMLElement>(
    '.cl-reveal-img, .photo-component, .photo-bg-wrap, img'
  );
  if (target.matches('.cl-reveal-img, .photo-component, .photo-bg-wrap, img')) {
    target.classList.add('is-revealed');
    target.style.opacity = '1';
    target.style.visibility = 'visible';
  }
  photoChildren.forEach((p, pIdx) => {
    window.setTimeout(() => {
      p.classList.add('is-revealed');
      p.style.opacity = '1';
      p.style.visibility = 'visible';
    }, Math.min(pIdx * 80, 500));
  });
}

/**
 * Quét toàn bộ DOM để đánh dấu các thẻ hình ảnh và text cần hiệu ứng chuẩn MeHappy
 * Kết hợp Option B (data-transition-key) và Option A có điều kiện (vị trí/loại phần tử)
 */
export function scanAndPrepareRevealNodes(doc: Document): HTMLElement[] {
  if (!doc || !doc.body) return [];

  // 1. Phân loại Hình ảnh
  const allImgs = doc.querySelectorAll<HTMLImageElement>('img');
  allImgs.forEach((img, idx) => {
    img.decoding = 'async';
    const isIcon =
      img.classList.contains('music-icon') ||
      img.classList.contains('icon') ||
      (img.getAttribute('width') === '1' && img.getAttribute('height') === '1') ||
      img.closest('.audio-toggle, .watermark, button, .wax-seal, [class*="seal"]');

    if (!isIcon) {
      img.classList.add('cl-reveal-img');
    }

    const rect = img.getBoundingClientRect();
    if (idx < 2 || rect.top < 650) {
      img.loading = 'eager';
      img.setAttribute('fetchpriority', 'high');
    } else {
      img.loading = 'lazy';
    }
  });

  const photoWrappers = doc.querySelectorAll<HTMLElement>(
    '.photo-component, .photo-bg-wrap, .photo-box-component img, [class*="gallery"] img, [class*="album"] img'
  );
  photoWrappers.forEach((el) => {
    el.classList.add('cl-reveal-img');
  });

  // 2. Phân loại Text & Typography
  const textElements = doc.querySelectorAll<HTMLElement>(
    '.text-box-component, h1, h2, h3, h4, p, blockquote, .event-box-component, .calendar-box-component, .simple-map-container, .qr-box-component'
  );
  textElements.forEach((el) => {
    if (el.closest('nav, header, footer, button, .audio-toggle, .watermark, .feedLayout_sideFoot__AckKV')) {
      return;
    }
    el.classList.add('cl-reveal-text');
  });

  // 3. Sections & Containers
  const candidateSections = Array.from(
    doc.querySelectorAll<HTMLElement>(
      '[data-transition-key], section, article, [class*="section"], [class*="card"], [class*="timeline"], [class*="gallery"], [class*="album"], [class*="story"], [class*="couple"], .event-box-component, .calendar-box-component, .qr-box-component, .simple-map-container, [data-node-id]'
    )
  );

  const revealNodes: HTMLElement[] = [];
  candidateSections.forEach((node) => {
    const parent = node.parentElement?.closest(
      '[data-transition-key], section, article, [class*="section"], [class*="card"]'
    );
    if (!parent || parent === node) {
      node.classList.add('cl-scroll-reveal-item');
      revealNodes.push(node);
    }
  });

  if (revealNodes.length === 0) {
    const standaloneItems = doc.querySelectorAll<HTMLElement>('.cl-reveal-img, .cl-reveal-text, [data-transition-key]');
    standaloneItems.forEach((item) => {
      item.classList.add('cl-scroll-reveal-item');
      revealNodes.push(item);
    });
  }

  // 4. Gán hiệu ứng đa hướng: Option B làm nền tảng kết hợp Option A có điều kiện
  revealNodes.forEach((node) => {
    if (node.hasAttribute('data-cl-effect')) return;

    const transitionKey = (node.getAttribute('data-transition-key') || '').toLowerCase();
    if (transitionKey) {
      // Option B: Kế thừa chuẩn transition-key gốc từ template zip
      if (transitionKey.includes('left')) {
        node.setAttribute('data-cl-effect', 'slide-left');
      } else if (transitionKey.includes('right')) {
        node.setAttribute('data-cl-effect', 'slide-right');
      } else if (transitionKey.includes('up') || transitionKey.includes('bottom')) {
        node.setAttribute('data-cl-effect', 'slide-up');
      } else if (transitionKey.includes('down') || transitionKey.includes('top')) {
        node.setAttribute('data-cl-effect', 'slide-down');
      } else if (transitionKey.includes('zoom') || transitionKey.includes('scale')) {
        node.setAttribute('data-cl-effect', 'zoom-in');
      } else {
        node.setAttribute('data-cl-effect', 'fade-in');
      }
    } else {
      // Option A có điều kiện: Fallback thông minh theo vị trí ngang và loại phần tử
      const isPhoto =
        node.matches('.photo-component, .photo-bg-wrap, .photo-box-component, img') ||
        node.querySelector('img') !== null;

      if (isPhoto) {
        node.setAttribute('data-cl-effect', 'zoom-in');
      } else {
        const left = parseFloat(node.style.left || '0') || node.offsetLeft || 0;
        if (left < 190 && left > 0) {
          node.setAttribute('data-cl-effect', 'slide-left');
        } else if (left > 270) {
          node.setAttribute('data-cl-effect', 'slide-right');
        } else {
          node.setAttribute('data-cl-effect', 'slide-up');
        }
      }
    }
  });

  return revealNodes;
}

/**
 * Kiểm tra vị trí hiển thị thực tế (getBoundingClientRect) và kích hoạt hiệu ứng khi cuộn tới 1/3 viewport
 */
export function checkTemplateScrollReveals(doc: Document): void {
  if (!doc || !doc.body) return;
  if (checkPerTemplateScrollReveals(doc)) return;
  const targetWin = doc.defaultView || window;
  const scrollContainer =
    doc.querySelector<HTMLElement>('[data-autoscroll-root]') ||
    doc.querySelector<HTMLElement>('[class*="customScroll"]') ||
    (doc.scrollingElement as HTMLElement) ||
    doc.documentElement;

  const containerHeight =
    scrollContainer && scrollContainer !== doc.documentElement && scrollContainer !== doc.body
      ? scrollContainer.clientHeight || targetWin.innerHeight || 800
      : targetWin.innerHeight || 800;

  // Điểm kích hoạt chuẩn 1/3 viewport: Khi mép trên phần tử tiến vào sâu 30% từ đáy màn hình (còn 70% chiều cao)
  const triggerThreshold = containerHeight * 0.70;

  const unrevealedItems = doc.querySelectorAll<HTMLElement>(
    '.cl-scroll-reveal-item:not(.is-revealed), .cl-reveal-img:not(.is-revealed), .cl-reveal-text:not(.is-revealed), [data-transition-key]:not(.is-revealed), [data-cl-effect]:not(.is-revealed)'
  );

  unrevealedItems.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top <= triggerThreshold && rect.bottom >= 0) {
      triggerNodeReveal(el);
    }
  });
}

/**
 * Thiết lập hệ thống Cinematic Scroll Reveal cho toàn bộ trang thiệp
 * Ưu tiên nạp cấu hình animation riêng của từng mẫu (Per-Template Animation System)
 */
export function setupCineLoveCinematicReveals(
  doc: Document,
  isEditorMode = false,
  explicitTemplateSlug?: string,
  cardPreview = false
): () => void {
  if (!doc) return () => {};
  resolveAllTemplateCollisions(doc);
  trimTemplateTrailingWhitespace(doc);

  // 1. Ưu tiên nạp cấu hình riêng của từng template từ Per-Template Animation Registry
  const slug = explicitTemplateSlug || getSourceTemplate(doc)?.slug || detectTemplateSlugFromDoc(doc);
  if (slug) {
    return applyPerTemplateAnimations(
      doc,
      slug,
      isEditorMode,
      cardPreview
        ? { cardPreview: true, thresholdRatio: 1.18, fallbackTimeoutMs: 420 }
        : undefined
    );
  }

  // 2. Fallback chung khi không xác định được templateSlug
  const revealNodes = scanAndPrepareRevealNodes(doc);

  if (isEditorMode) {
    const allRevealItems = doc.querySelectorAll<HTMLElement>(
      '.cl-scroll-reveal-item, .cl-reveal-img, .cl-reveal-text, [data-transition-key], [data-cl-effect], .photo-component, .text-box-component'
    );
    allRevealItems.forEach((el) => {
      el.classList.add('is-revealed');
      el.style.opacity = '1';
      el.style.filter = 'none';
      if (el.hasAttribute('data-transition-key') || el.hasAttribute('data-cl-effect')) {
        el.style.transform = 'none';
      }
    });
    return () => {};
  }

  const scrollContainer =
    doc.querySelector<HTMLElement>('[data-autoscroll-root]') ||
    doc.querySelector<HTMLElement>('[class*="customScroll"]') ||
    (doc.scrollingElement as HTMLElement) ||
    doc.documentElement;

  const observerRoot =
    scrollContainer &&
    scrollContainer !== doc.documentElement &&
    scrollContainer !== doc.body
      ? scrollContainer
      : null;

  // IntersectionObserver cấu hình ngưỡng 1/3 viewport từ đáy (-30% bottom margin)
  const observer = new (doc.defaultView?.IntersectionObserver || IntersectionObserver)(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target as HTMLElement;
          triggerNodeReveal(target);
          obs.unobserve(target);
        }
      });
    },
    {
      root: observerRoot,
      rootMargin: '0px 0px -30% 0px', // Ngưỡng 1/3 viewport từ đáy
      threshold: 0.15,
    }
  );

  revealNodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    // Khối Hero đầu trang (< 550px) tự động xuất hiện sau 150ms
    if (rect.top < 550) {
      node.classList.add('is-hero-item');
      window.setTimeout(() => {
        triggerNodeReveal(node);
      }, 150);
    } else {
      observer.observe(node);
    }
  });

  const onScroll = () => {
    checkTemplateScrollReveals(doc);
  };

  scrollContainer.addEventListener('scroll', onScroll, { passive: true });
  doc.defaultView?.addEventListener('scroll', onScroll, { passive: true });

  // Tự động kiểm tra lại khi cấu trúc DOM thay đổi (ví dụ khi ảnh tiệc cưới load xong)
  const mutationObs = new (doc.defaultView?.MutationObserver || MutationObserver)(() => {
    scanAndPrepareRevealNodes(doc);
    checkTemplateScrollReveals(doc);
    trimTemplateTrailingWhitespace(doc);
  });

  try {
    if (doc.body) {
      mutationObs.observe(doc.body, { childList: true, subtree: true });
    }
  } catch {}

  // Kiểm tra ngay lần đầu
  checkTemplateScrollReveals(doc);

  // Fallback an toàn: Sau 4 giây, tự động reveal bất kỳ item nào còn chưa hiển thị để bảo đảm 100% không mất chữ
  const fallbackTimer = window.setInterval(onScroll, 4000);

  return () => {
    window.clearInterval(fallbackTimer);
    observer.disconnect();
    mutationObs.disconnect();
    scrollContainer?.removeEventListener('scroll', onScroll);
    doc.defaultView?.removeEventListener('scroll', onScroll);
  };
}

// Stub compat
export function setupTemplateObserver(iframe: HTMLIFrameElement, ..._args: any[]): () => void {
  try {
    const doc = iframe.contentDocument;
    if (doc) cleanTemplateWatermarks(doc);
  } catch {}
  return () => {};
}

export function syncTemplateDom(..._args: any[]) {}
export function enableInlineEditing(..._args: any[]) {}
export function setDocumentText(..._args: any[]) {}

