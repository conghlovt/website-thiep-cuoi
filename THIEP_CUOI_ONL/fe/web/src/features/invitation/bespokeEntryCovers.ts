/**
 * Bìa thiệp thiết kế riêng theo phong cách từng mẫu Chữ Hỷ Truyền Thống (`TRAD_SONG_HY`).
 * Lưu ý: `installBespokeEntryCover` được giữ hoàn toàn self-contained (không tham chiếu biến ngoài hàm)
 * để có thể serialize bằng `.toString()` vào trang preview tĩnh lẫn gọi trực tiếp trong runtime TS.
 */

export const BESPOKE_ENTRY_COVER_SLUGS = ['thiep-cuoi-83', 'thiep-cuoi-164'] as const;

export interface BespokeEntryCoverNames {
  coupleNames?: string;
  guestName?: string;
  dateLabel?: string;
}

/** Cập nhật đồng bộ tên người mời (Cô dâu & Chú rể), tên khách mời và ngày cưới lên bìa thiệp đang gắn. */
export function syncBespokeEntryCoverNames(doc: Document, names: BespokeEntryCoverNames): void {
  if (!doc) return;
  const cover = doc.getElementById('cl-bespoke-entry-cover');
  if (!cover) return;

  const isBook = cover.getAttribute('data-cl-entry-cover') === 'book';
  const sanitize = (raw: string | undefined, maxLen: number): string => {
    if (!raw) return '';
    return raw.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, maxLen);
  };

  const couple = sanitize(names.coupleNames, 60);
  if (couple) {
    const showCoupleBand = couple.toLowerCase() !== 'lê quốc & nguyễn nhi';
    cover.querySelectorAll<HTMLElement>('[data-cl-cover-role="couple"]').forEach((el) => {
      el.textContent = couple;
      if (isBook) el.style.display = showCoupleBand ? 'flex' : 'none';
    });
    cover.querySelectorAll<HTMLElement>('[data-cl-cover-role="inner-couple"]').forEach((el) => {
      el.textContent = couple;
    });
  }

  const guest = sanitize(names.guestName, 60);
  if (guest) {
    cover.querySelectorAll<HTMLElement>('[data-cl-cover-role="guest"]').forEach((el) => {
      el.textContent = guest;
      if (isBook) el.style.display = 'flex';
    });
    cover.querySelectorAll<HTMLElement>('[data-cl-cover-role="inner-guest"]').forEach((el) => {
      el.textContent = guest;
    });
  }

  const date = sanitize(names.dateLabel, 48);
  if (date) {
    cover.querySelectorAll<HTMLElement>('[data-cl-cover-role="date"]').forEach((el) => {
      el.textContent = date;
    });
  }
}

/**
 * Gắn bìa thiệp thiết kế riêng hòa quyện theo phong cách & màu sắc của từng mẫu.
 * Hỗ trợ đọc động tên khách mời (`?khach=` / `?guest=` / `?to=`) và tên người mời từ nội dung thiệp.
 */
export function installBespokeEntryCover(doc: Document, slug: string): void {
  if (!doc || !doc.body || !doc.head) return;
  if (slug !== 'thiep-cuoi-83' && slug !== 'thiep-cuoi-164') return;
  if (doc.getElementById('cl-bespoke-entry-cover')) return;

  const readParamFromUrl = (search: string): string => {
    if (!search) return '';
    try {
      const sp = new URLSearchParams(search);
      return sp.get('khach') || sp.get('guest') || sp.get('to') || '';
    } catch {
      return '';
    }
  };

  const readNodeText = (nodeId: string): string => {
    const el = doc.querySelector<HTMLElement>(`[data-node-id="${nodeId}"] [contenteditable]`)
      || doc.querySelector<HTMLElement>(`[data-node-id="${nodeId}"]`);
    return (el?.textContent || '').normalize('NFC').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  };

  let rawGuest = readParamFromUrl(doc.defaultView?.location?.search || '');
  if (!rawGuest) {
    try {
      if (typeof window !== 'undefined' && window.parent && window.parent !== doc.defaultView) {
        rawGuest = readParamFromUrl(window.parent.location.search || '');
      }
    } catch {
      // Ignore cross-origin parent read
    }
  }
  const guestName = (rawGuest || 'Quý Khách & Gia Đình').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 60);

  let styleEl = doc.getElementById('cl-bespoke-entry-cover-style') as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = doc.createElement('style');
    styleEl.id = 'cl-bespoke-entry-cover-style';
    styleEl.textContent = `
      #cl-bespoke-entry-cover {
        position: fixed;
        inset: 0;
        z-index: 99990;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        font-family: "Palatino Linotype", "Book Antiqua", Georgia, "Times New Roman", serif;
        box-sizing: border-box;
      }
      #cl-bespoke-entry-cover *, #cl-bespoke-entry-cover *::before, #cl-bespoke-entry-cover *::after {
        box-sizing: border-box;
      }
      .cl-ec-stage {
        position: relative;
        width: 100%;
        max-width: 480px;
        height: 100%;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .cl-ec-han {
        font-family: "Songti SC", "SimSun", "PMingLiU", Georgia, serif;
        line-height: 1;
      }
      .cl-ec-script {
        font-family: "Playfair Display", "Times New Roman", Georgia, serif;
        font-style: italic;
      }
      @keyframes clEcSway {
        0%, 100% { transform: rotate(-2.2deg); }
        50% { transform: rotate(2.2deg); }
      }
      @keyframes clEcPulse {
        0%, 100% { transform: scale(1); opacity: 0.9; }
        50% { transform: scale(1.04); opacity: 1; }
      }
      .cl-ec-hint-pulse {
        animation: clEcPulse 2.3s ease-in-out infinite;
      }

      /* ========== CL-083: SÁCH CƯỚI 3D TRUYỀN THỐNG QUẠT ĐỎ & TRANG LẬT LỤA ========== */
      @keyframes clEcBookFloatPetal {
        0% {
          transform: translate3d(0, -10vh, 0) rotate(0deg);
          opacity: 0;
        }
        12% {
          opacity: 0.72;
        }
        88% {
          opacity: 0.55;
        }
        100% {
          transform: translate3d(28px, 108vh, 0) rotate(240deg);
          opacity: 0;
        }
      }
      @keyframes clEcBookSheenSweep {
        0%, 62% {
          transform: translateX(-145%) skewX(-22deg);
          opacity: 0;
        }
        72% {
          opacity: 0.45;
        }
        88% {
          transform: translateX(220%) skewX(-22deg);
          opacity: 0;
        }
        100% {
          transform: translateX(220%) skewX(-22deg);
          opacity: 0;
        }
      }
      @keyframes clEcBookButtonGlow {
        0%, 100% {
          box-shadow: 0 0 0 1px rgba(247, 219, 148, 0.35), 0 0 14px rgba(247, 206, 118, 0.25);
          opacity: 0.65;
        }
        50% {
          box-shadow: 0 0 0 2px rgba(255, 232, 166, 0.75), 0 0 26px rgba(247, 206, 118, 0.58);
          opacity: 1;
        }
      }
      .cl-ec-theme-83 {
        background: radial-gradient(ellipse at 50% 42%, #721319 0%, #3d060a 56%, #1c0204 100%);
      }
      .cl-ec-theme-83::before {
        content: "";
        position: absolute;
        width: min(88vw, 560px);
        height: min(88vw, 560px);
        border-radius: 50%;
        background: radial-gradient(circle, rgba(242, 198, 110, 0.24) 0%, rgba(168, 30, 38, 0.14) 44%, transparent 72%);
        pointer-events: none;
        z-index: 1;
      }
      .cl-ec-petal {
        position: absolute;
        top: -24px;
        width: 11px;
        height: 15px;
        border-radius: 75% 15% 75% 15%;
        background: radial-gradient(circle at 35% 30%, #ffd9e2 0%, #f48da8 68%, #d44d73 100%);
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.22);
        pointer-events: none;
        z-index: 2;
        animation: clEcBookFloatPetal 9.5s linear infinite;
        transition: opacity 0.45s ease;
      }
      .cl-ec-book-stage {
        position: relative;
        z-index: 3;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 10px;
      }
      .cl-ec-book-scene {
        position: relative;
        width: min(92vw, calc(90vh * 0.75), 460px);
        aspect-ratio: 3 / 4;
        max-height: 90vh;
        perspective: 2100px;
        perspective-origin: 42% 50%;
      }
      .cl-ec-book-body {
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.08s;
        will-change: transform;
      }
      .cl-ec-book-floor-shadow {
        position: absolute;
        inset: 4px 2px -6px 2px;
        border-radius: 6px 14px 14px 6px;
        box-shadow: 0 28px 64px rgba(0, 0, 0, 0.62), 0 10px 24px rgba(0, 0, 0, 0.42);
        transform: translateZ(-6px);
        pointer-events: none;
        transition: opacity 0.55s ease 0.45s;
      }
      .cl-ec-book-spine {
        position: absolute;
        left: -7px;
        top: 2px;
        bottom: 2px;
        width: 12px;
        border-radius: 5px 0 0 5px;
        background:
          linear-gradient(180deg,
            transparent 0% 9%,
            rgba(232, 198, 122, 0.78) 9% 10.2%,
            transparent 10.2% 13%,
            rgba(232, 198, 122, 0.65) 13% 14%,
            transparent 14% 86%,
            rgba(232, 198, 122, 0.65) 86% 87%,
            transparent 87% 89.8%,
            rgba(232, 198, 122, 0.78) 89.8% 91%,
            transparent 91% 100%),
          linear-gradient(90deg, #4b0509 0%, #8e1118 46%, #59060b 100%);
        box-shadow: inset -1px 0 2px rgba(246, 214, 146, 0.35), -4px 6px 14px rgba(0, 0, 0, 0.42);
        transform: rotateY(-14deg) translateZ(0px);
        pointer-events: none;
      }
      .cl-ec-book-pages {
        position: absolute;
        right: -7px;
        top: 5px;
        bottom: 5px;
        width: 8px;
        border-radius: 0 6px 6px 0;
        background: repeating-linear-gradient(
          90deg,
          #f5ebd5 0px,
          #e3d0af 1px,
          #fbf4e6 2px
        );
        border-right: 1.5px solid #cba252;
        box-shadow: inset 1px 0 3px rgba(96, 48, 18, 0.25), 3px 4px 12px rgba(0, 0, 0, 0.32);
        transform: translateZ(-1.5px);
        pointer-events: none;
        transition: opacity 0.45s ease 0.2s;
      }
      .cl-ec-book-inner-page {
        position: absolute;
        inset: 0;
        border-radius: 3px 14px 14px 3px;
        background: linear-gradient(135deg, #fffdf8 0%, #f8eedc 58%, #efe0c3 100%);
        box-shadow:
          inset 24px 0 34px -14px rgba(82, 22, 14, 0.34),
          inset 0 0 0 1px rgba(201, 159, 82, 0.45);
        transform: translateZ(-2px);
        overflow: hidden;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 10% 11%;
        text-align: center;
        color: #5d1712;
        pointer-events: none;
      }
      .cl-ec-book-inner-frame {
        position: relative;
        width: 100%;
        height: 100%;
        border: 1.5px solid rgba(196, 152, 72, 0.65);
        border-radius: 8px;
        padding: 10% 8%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: min(1.8vh, 14px);
      }
      .cl-ec-book-inner-frame::before {
        content: "";
        position: absolute;
        inset: 5px;
        border: 1px solid rgba(196, 152, 72, 0.35);
        border-radius: 5px;
        pointer-events: none;
      }
      .cl-ec-book-inner-watermark {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        font-size: min(36vw, 24vh, 172px);
        color: rgba(168, 28, 36, 0.06);
        pointer-events: none;
        user-select: none;
      }
      .cl-ec-book-inner-kicker {
        position: relative;
        margin: 0;
        font-size: min(2.6vw, 1.8vh, 12px);
        font-weight: 700;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: #8f1622;
      }
      .cl-ec-book-inner-couple {
        position: relative;
        margin: 0;
        font-size: min(5.4vw, 3.6vh, 27px);
        font-weight: 700;
        color: #930d16;
        line-height: 1.25;
      }
      .cl-ec-book-inner-rule {
        position: relative;
        width: 64px;
        height: 1px;
        background: linear-gradient(90deg, transparent, #c49848, transparent);
      }
      .cl-ec-book-inner-invite {
        position: relative;
        margin: 0;
        font-size: min(3.1vw, 2.0vh, 13.5px);
        color: #6b4225;
      }
      .cl-ec-book-inner-guest {
        position: relative;
        margin: 0;
        font-size: min(4.3vw, 2.8vh, 21px);
        font-weight: 700;
        color: #54120e;
        line-height: 1.3;
        word-break: break-word;
      }
      .cl-ec-book-inner-date {
        position: relative;
        margin: 4px 0 0;
        font-size: min(2.8vw, 1.8vh, 13px);
        font-weight: 600;
        color: #7c4a26;
      }
      .cl-ec-book-inner-shadow {
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, rgba(45, 6, 8, 0.42) 0%, rgba(45, 6, 8, 0.18) 45%, transparent 100%);
        pointer-events: none;
        opacity: 1;
        transition: opacity 0.9s ease 0.12s;
      }
      .cl-ec-book-flyleaf {
        position: absolute;
        inset: 2px 3px 2px 1px;
        border-radius: 3px 12px 12px 3px;
        transform-origin: 0% 50%;
        transform-style: preserve-3d;
        backface-visibility: visible;
        -webkit-backface-visibility: visible;
        pointer-events: none;
        will-change: transform, opacity;
      }
      .cl-ec-book-flyleaf-2 {
        z-index: 3;
        transform: translateZ(0px) rotateY(0deg);
        background: linear-gradient(105deg, rgba(255, 251, 244, 0.78) 0%, rgba(246, 234, 212, 0.66) 100%);
        border: 1px solid rgba(212, 175, 100, 0.35);
        box-shadow: inset 18px 0 26px -14px rgba(102, 30, 20, 0.24), 4px 0 12px rgba(0, 0, 0, 0.08);
        transition: transform 0.98s cubic-bezier(0.24, 0.88, 0.28, 1) 0.26s, opacity 0.32s ease 0.92s;
      }
      .cl-ec-book-flyleaf-1 {
        z-index: 4;
        transform: translateZ(1px) rotateY(0deg);
        background: linear-gradient(100deg, rgba(255, 250, 240, 0.94) 0%, rgba(248, 236, 214, 0.86) 100%);
        border: 1px solid rgba(204, 164, 84, 0.5);
        box-shadow: inset 20px 0 28px -12px rgba(92, 22, 14, 0.28), 6px 0 16px rgba(0, 0, 0, 0.14);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 1.02s cubic-bezier(0.24, 0.88, 0.28, 1) 0.15s, opacity 0.35s ease 0.88s;
      }
      .cl-ec-book-flyleaf-1::before {
        content: "";
        position: absolute;
        inset: 14px;
        border: 1px solid rgba(196, 152, 72, 0.42);
        border-radius: 6px;
      }
      .cl-ec-book-flyleaf-1::after {
        content: "囍";
        font-family: "Songti SC", "SimSun", "PMingLiU", Georgia, serif;
        font-size: min(15vw, 10vh, 64px);
        color: rgba(184, 138, 62, 0.14);
      }
      .cl-ec-book-cover {
        position: absolute;
        inset: 0;
        z-index: 6;
        transform-origin: 0% 50%;
        transform-style: preserve-3d;
        transform: translateZ(2px) rotateY(0deg);
        transition: transform 1.15s cubic-bezier(0.24, 0.88, 0.22, 1);
        will-change: transform;
      }
      .cl-ec-book-face {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        overflow: hidden;
      }
      .cl-ec-book-front {
        border-radius: 3px 14px 14px 3px;
        background: #f5e9d4;
        border: 1px solid rgba(226, 193, 120, 0.55);
        box-shadow:
          inset 0 0 0 1px rgba(255, 245, 220, 0.35),
          2px 8px 22px rgba(0, 0, 0, 0.28);
        transform: translateZ(1.5px);
      }
      .cl-ec-book-art {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        pointer-events: none;
      }
      .cl-ec-book-hinge {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 2.8%;
        width: 7px;
        background: linear-gradient(90deg, rgba(64, 18, 12, 0.26) 0%, rgba(255, 248, 232, 0.35) 55%, transparent 100%);
        pointer-events: none;
        z-index: 2;
      }
      .cl-ec-book-sheen {
        position: absolute;
        top: -12%;
        bottom: -12%;
        left: 0;
        width: 44%;
        background: linear-gradient(
          90deg,
          transparent 0%,
          rgba(255, 244, 212, 0.14) 38%,
          rgba(255, 248, 228, 0.42) 52%,
          rgba(255, 244, 212, 0.14) 66%,
          transparent 100%
        );
        pointer-events: none;
        z-index: 3;
        animation: clEcBookSheenSweep 5.6s ease-in-out infinite;
      }
      .cl-ec-book-cta-glow {
        position: absolute;
        bottom: 5.0%;
        left: 24.5%;
        width: 51%;
        height: 8.8%;
        border-radius: 999px;
        pointer-events: none;
        z-index: 4;
        animation: clEcBookButtonGlow 2.4s ease-in-out infinite;
      }
      .cl-ec-book-corner-hint {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 34px;
        height: 34px;
        background: linear-gradient(135deg, transparent 52%, rgba(255, 246, 226, 0.42) 72%, rgba(212, 172, 92, 0.55) 100%);
        border-radius: 0 0 14px 0;
        pointer-events: none;
        z-index: 4;
        transition: opacity 0.25s ease;
      }
      .cl-ec-book-couple-band {
        position: absolute;
        top: 62.4%;
        left: 8%;
        width: 84%;
        height: 8.8%;
        display: none;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 0 7%;
        border-radius: 999px;
        background: radial-gradient(ellipse 52% 48% at 50% 50%, #f7ebd8 58%, rgba(247, 235, 216, 0.92) 74%, rgba(247, 235, 216, 0.42) 88%, rgba(247, 235, 216, 0) 100%);
        color: #a11419;
        font-size: min(5.3vw, 3.6vh, 25px);
        font-weight: 700;
        line-height: 1.15;
        text-shadow: 0 1px 0 rgba(255, 250, 240, 0.85);
        z-index: 5;
        pointer-events: none;
      }
      .cl-ec-book-guest-band {
        position: absolute;
        top: 74.3%;
        left: 12%;
        width: 76%;
        height: 12.5%;
        box-sizing: border-box;
        display: none;
        flex-direction: column;
        gap: 2px;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 0 6%;
        border-radius: 999px;
        background: #f6ead7;
        color: #8d0f17;
        font-family: "Palatino Linotype", "Book Antiqua", Georgia, "Times New Roman", serif;
        font-size: clamp(12px, 3.3vw, 16px);
        font-weight: 700;
        line-height: 1.18;
        word-break: break-word;
        z-index: 5;
        pointer-events: none;
      }
      .cl-ec-book-guest-band::before {
        content: 'Trân trọng kính mời';
        display: block;
        font-size: 12px;
        line-height: 1.1;
        font-weight: 400;
      }
      .cl-ec-book-back {
        border-radius: 14px 3px 3px 14px;
        background:
          repeating-linear-gradient(45deg, rgba(232, 198, 122, 0.06) 0 1px, transparent 1px 14px),
          repeating-linear-gradient(-45deg, rgba(232, 198, 122, 0.06) 0 1px, transparent 1px 14px),
          linear-gradient(155deg, #8b1018 0%, #64090f 55%, #460509 100%);
        border: 1.5px solid #c9a154;
        box-shadow: inset -18px 0 30px -10px rgba(24, 2, 4, 0.55);
        transform: rotateY(180deg) translateZ(1.5px);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .cl-ec-book-back-frame {
        width: calc(100% - 28px);
        height: calc(100% - 28px);
        border: 1px solid rgba(230, 198, 124, 0.58);
        border-radius: 9px 3px 3px 9px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        box-shadow: inset 0 0 0 4px rgba(230, 198, 124, 0.14);
      }
      .cl-ec-book-back-crest {
        width: min(19vw, 13vh, 84px);
        height: min(19vw, 13vh, 84px);
        border-radius: 50%;
        border: 1.5px solid rgba(236, 204, 132, 0.65);
        background: radial-gradient(circle, rgba(236, 204, 132, 0.14) 0%, transparent 72%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgba(245, 217, 152, 0.84);
        font-size: min(9vw, 6.2vh, 38px);
      }
      .cl-ec-book-back-caption {
        font-size: min(2.4vw, 1.5vh, 11px);
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: rgba(245, 217, 152, 0.7);
      }

      @media (hover: hover) {
        #cl-bespoke-entry-cover.cl-ec-theme-83:not(.is-open):hover .cl-ec-book-cover {
          transform: translateZ(2px) rotateY(-11deg);
        }
        #cl-bespoke-entry-cover.cl-ec-theme-83:not(.is-open):hover .cl-ec-book-flyleaf-1 {
          transform: translateZ(1px) rotateY(-4deg);
        }
      }

      /* Open state CL-083: Book Opening */
      #cl-bespoke-entry-cover.cl-ec-theme-83.is-open .cl-ec-book-body {
        transform: translateX(1.5%) scale(0.975);
      }
      @media (min-width: 720px) {
        #cl-bespoke-entry-cover.cl-ec-theme-83.is-open .cl-ec-book-body {
          transform: translateX(14%) scale(1.05);
        }
      }
      #cl-bespoke-entry-cover.cl-ec-theme-83.is-open .cl-ec-book-cover {
        transform: translateZ(2px) rotateY(-168deg);
      }
      #cl-bespoke-entry-cover.cl-ec-theme-83.is-open .cl-ec-book-flyleaf-1 {
        transform: translateZ(1px) rotateY(-158deg);
        opacity: 0.2;
      }
      #cl-bespoke-entry-cover.cl-ec-theme-83.is-open .cl-ec-book-flyleaf-2 {
        transform: translateZ(0px) rotateY(-148deg);
        opacity: 0;
      }
      #cl-bespoke-entry-cover.cl-ec-theme-83.is-open .cl-ec-book-inner-shadow {
        opacity: 0;
      }
      #cl-bespoke-entry-cover.cl-ec-theme-83.is-open .cl-ec-book-pages {
        opacity: 0.35;
      }
      #cl-bespoke-entry-cover.cl-ec-theme-83.is-open .cl-ec-book-floor-shadow {
        opacity: 0.3;
      }
      #cl-bespoke-entry-cover.cl-ec-theme-83.is-open .cl-ec-petal {
        opacity: 0;
      }

      /* ========== CL-164: PHONG BÌ MÙA THU LÁ VÀNG NÂU & CAM ========== */
      .cl-ec-theme-164 {
        background: linear-gradient(175deg, #4b2009 0%, #712804 48%, #3c1807 100%);
        perspective: 1150px;
      }
      .cl-ec-env-shell-164 {
        position: relative;
        width: calc(100% - 36px);
        max-width: 376px;
        padding: 16px 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        transition: transform 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.16s, opacity 0.58s ease 0.35s;
      }
      .cl-ec-top-header-164 {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 4px;
        color: #f6e7cf;
        font-size: 10.5px;
        letter-spacing: 0.2em;
        text-transform: uppercase;
      }
      .cl-ec-env-body-164 {
        position: relative;
        width: 100%;
        min-height: 356px;
        border-radius: 18px;
        background: linear-gradient(165deg, #ceb89c 0%, #b89875 62%, #a27e5a 100%);
        border: 1.5px solid #f2dec1;
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.44), inset 0 0 0 1px rgba(113, 40, 4, 0.22);
        overflow: visible;
        padding-top: 152px;
        padding-bottom: 18px;
        padding-left: 16px;
        padding-right: 16px;
      }
      .cl-ec-env-flap-164 {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 154px;
        transform-origin: top center;
        transform-style: preserve-3d;
        transition: transform 0.72s cubic-bezier(0.4, 0, 0.2, 1);
        z-index: 4;
        pointer-events: none;
      }
      .cl-ec-env-flap-svg-164 {
        width: 100%;
        height: 100%;
        display: block;
        filter: drop-shadow(0 6px 10px rgba(72, 26, 4, 0.28));
      }
      .cl-ec-wax-164 {
        position: absolute;
        left: 50%;
        top: 148px;
        transform: translate(-50%, -50%);
        z-index: 6;
        width: 72px;
        height: 72px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 28%, #f8f1e6, #e5d5be 78%);
        border: 2.5px solid #712804;
        box-shadow: 0 8px 20px rgba(60, 22, 5, 0.42), inset 0 0 0 4px rgba(113, 40, 4, 0.16);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #712804;
        font-size: 34px;
        font-weight: 700;
        transition: transform 0.42s ease, opacity 0.35s ease;
      }
      .cl-ec-card-164 {
        position: relative;
        z-index: 3;
        background: rgba(251, 246, 238, 0.97);
        border: 1.5px solid #9c6a3e;
        border-radius: 14px;
        padding: 36px 14px 16px;
        text-align: center;
        color: #4f1d04;
        box-shadow: 0 10px 24px rgba(72, 26, 4, 0.18);
        transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.12s;
      }
      .cl-ec-kicker-164 {
        margin: 0;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: #964e22;
      }
      .cl-ec-guest-164 {
        margin: 5px 0 0;
        font-size: clamp(16px, 4.2vw, 19px);
        font-weight: 700;
        color: #3f1603;
        line-height: 1.3;
        word-break: break-word;
      }
      .cl-ec-divider-164 {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        margin: 9px 0;
        color: #9c6a3e;
        font-size: 11px;
      }
      .cl-ec-divider-164 span.line {
        width: 36px;
        height: 1px;
        background: rgba(156, 106, 62, 0.55);
      }
      .cl-ec-from-lbl-164 {
        margin: 0;
        font-size: 11px;
        color: #7c4928;
      }
      .cl-ec-couple-164 {
        margin: 3px 0 0;
        font-size: clamp(18px, 4.6vw, 22px);
        font-weight: 700;
        color: #712804;
        line-height: 1.25;
      }
      .cl-ec-date-164 {
        margin: 6px 0 0;
        font-size: 11.5px;
        font-weight: 600;
        color: #7c4928;
      }
      .cl-ec-cta-164 {
        display: inline-block;
        padding: 7px 16px;
        border-radius: 999px;
        background: #f6ead6;
        border: 1px solid #d4b07e;
        color: #5c2204;
        font-size: 12px;
        font-weight: 700;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
      }

      /* Open state CL-164 */
      #cl-bespoke-entry-cover.is-open .cl-ec-wax-164 {
        transform: translate(-50%, -50%) scale(0.55) rotate(-18deg);
        opacity: 0;
      }
      #cl-bespoke-entry-cover.is-open .cl-ec-env-flap-164 {
        transform: rotateX(176deg);
        z-index: 1;
      }
      #cl-bespoke-entry-cover.is-open .cl-ec-card-164 {
        transform: translateY(-22px);
      }
      #cl-bespoke-entry-cover.is-open .cl-ec-env-shell-164 {
        transform: translateY(34%) scale(0.95);
        opacity: 0;
      }

      @media (prefers-reduced-motion: reduce) {
        #cl-bespoke-entry-cover *,
        #cl-bespoke-entry-cover *::before,
        #cl-bespoke-entry-cover *::after {
          animation: none !important;
          transition: opacity 0.15s ease !important;
        }
      }
    `;
    doc.head.appendChild(styleEl);
  }

  const root = doc.createElement('div');
  root.id = 'cl-bespoke-entry-cover';
  root.setAttribute('role', 'button');
  root.setAttribute('tabindex', '0');
  root.setAttribute('data-cl-cover-slug', slug);

  if (slug === 'thiep-cuoi-83') {
    root.setAttribute('data-cl-entry-cover', 'book');
    root.setAttribute('aria-label', 'Chạm để mở cuốn thiệp cưới CL-083');
    root.className = 'cl-ec-theme-83';

    const coupleText = readNodeText('f2DMaD_45S') || 'Lê Quốc & Nguyễn Nhi';
    const timeText = readNodeText('WO3xrWQ1Ro');
    const dayText = readNodeText('SmnEYh_AVN');
    const dateText = [timeText, dayText].filter(Boolean).join(' · ') || 'Thứ Hai · 16h30 · 30.11.2026';

    const petalConfigs = [
      { left: '8%', delay: '0s', duration: '9.5s' },
      { left: '24%', delay: '1.8s', duration: '11.2s' },
      { left: '42%', delay: '3.6s', duration: '10.4s' },
      { left: '66%', delay: '0.9s', duration: '11.8s' },
      { left: '82%', delay: '2.7s', duration: '9.9s' },
      { left: '92%', delay: '4.4s', duration: '10.8s' },
    ];
    for (const cfg of petalConfigs) {
      const petal = doc.createElement('span');
      petal.className = 'cl-ec-petal';
      petal.setAttribute('aria-hidden', 'true');
      petal.style.left = cfg.left;
      petal.style.animationDelay = cfg.delay;
      petal.style.animationDuration = cfg.duration;
      root.appendChild(petal);
    }

    const stage = doc.createElement('div');
    stage.className = 'cl-ec-book-stage';

    const scene = doc.createElement('div');
    scene.className = 'cl-ec-book-scene';

    const body = doc.createElement('div');
    body.className = 'cl-ec-book-body';

    const floorShadow = doc.createElement('div');
    floorShadow.className = 'cl-ec-book-floor-shadow';
    floorShadow.setAttribute('aria-hidden', 'true');

    const spine = doc.createElement('div');
    spine.className = 'cl-ec-book-spine';
    spine.setAttribute('aria-hidden', 'true');

    const pages = doc.createElement('div');
    pages.className = 'cl-ec-book-pages';
    pages.setAttribute('aria-hidden', 'true');

    const innerPage = doc.createElement('div');
    innerPage.className = 'cl-ec-book-inner-page';
    const innerFrame = doc.createElement('div');
    innerFrame.className = 'cl-ec-book-inner-frame';

    const innerWatermark = doc.createElement('span');
    innerWatermark.className = 'cl-ec-han cl-ec-book-inner-watermark';
    innerWatermark.setAttribute('aria-hidden', 'true');
    innerWatermark.textContent = '囍';

    const innerKicker = doc.createElement('p');
    innerKicker.className = 'cl-ec-book-inner-kicker';
    innerKicker.textContent = 'NHÀ CÓ HỶ · THIỆP MỜI CƯỚI';

    const innerCouple = doc.createElement('p');
    innerCouple.className = 'cl-ec-script cl-ec-book-inner-couple';
    innerCouple.setAttribute('data-cl-cover-role', 'inner-couple');
    innerCouple.textContent = coupleText;

    const innerRule = doc.createElement('div');
    innerRule.className = 'cl-ec-book-inner-rule';

    const innerInvite = doc.createElement('p');
    innerInvite.className = 'cl-ec-book-inner-invite';
    innerInvite.textContent = 'Trân trọng kính mời';

    const innerGuest = doc.createElement('p');
    innerGuest.className = 'cl-ec-book-inner-guest';
    innerGuest.setAttribute('data-cl-cover-role', 'inner-guest');
    innerGuest.textContent = guestName;

    const innerDate = doc.createElement('p');
    innerDate.className = 'cl-ec-book-inner-date';
    innerDate.setAttribute('data-cl-cover-role', 'date');
    innerDate.textContent = dateText;

    const innerShadow = doc.createElement('div');
    innerShadow.className = 'cl-ec-book-inner-shadow';
    innerShadow.setAttribute('aria-hidden', 'true');

    innerFrame.append(innerWatermark, innerKicker, innerCouple, innerRule, innerInvite, innerGuest, innerDate);
    innerPage.append(innerFrame, innerShadow);

    const flyleaf2 = doc.createElement('div');
    flyleaf2.className = 'cl-ec-book-flyleaf cl-ec-book-flyleaf-2';
    flyleaf2.setAttribute('aria-hidden', 'true');

    const flyleaf1 = doc.createElement('div');
    flyleaf1.className = 'cl-ec-book-flyleaf cl-ec-book-flyleaf-1';
    flyleaf1.setAttribute('aria-hidden', 'true');

    const cover = doc.createElement('div');
    cover.className = 'cl-ec-book-cover';

    const frontFace = doc.createElement('div');
    frontFace.className = 'cl-ec-book-face cl-ec-book-front';

    const art = doc.createElement('img');
    art.className = 'cl-ec-book-art';
    art.src = '/legacy/cinelove/assets/cl83-book-cover.jpg';
    art.alt = 'Bìa thiệp cưới truyền thống quạt đỏ CL-083';
    art.decoding = 'sync';
    art.loading = 'eager';

    const hinge = doc.createElement('div');
    hinge.className = 'cl-ec-book-hinge';
    hinge.setAttribute('aria-hidden', 'true');

    const sheen = doc.createElement('div');
    sheen.className = 'cl-ec-book-sheen';
    sheen.setAttribute('aria-hidden', 'true');

    const ctaGlow = doc.createElement('div');
    ctaGlow.className = 'cl-ec-book-cta-glow';
    ctaGlow.setAttribute('aria-hidden', 'true');

    const cornerHint = doc.createElement('div');
    cornerHint.className = 'cl-ec-book-corner-hint';
    cornerHint.setAttribute('aria-hidden', 'true');

    const coupleBand = doc.createElement('div');
    coupleBand.className = 'cl-ec-script cl-ec-book-couple-band';
    coupleBand.setAttribute('data-cl-cover-role', 'couple');
    coupleBand.textContent = coupleText;
    coupleBand.style.display = coupleText.toLowerCase() !== 'lê quốc & nguyễn nhi' ? 'flex' : 'none';

    const guestBand = doc.createElement('div');
    guestBand.className = 'cl-ec-book-guest-band';
    guestBand.setAttribute('data-cl-cover-role', 'guest');
    guestBand.textContent = guestName;
    guestBand.style.display = 'flex';

    frontFace.append(art, hinge, sheen, ctaGlow, cornerHint, coupleBand, guestBand);

    const backFace = doc.createElement('div');
    backFace.className = 'cl-ec-book-face cl-ec-book-back';
    backFace.setAttribute('aria-hidden', 'true');

    const backFrame = doc.createElement('div');
    backFrame.className = 'cl-ec-book-back-frame';

    const backCrest = doc.createElement('div');
    backCrest.className = 'cl-ec-han cl-ec-book-back-crest';
    backCrest.textContent = '囍';

    const backCaption = doc.createElement('div');
    backCaption.className = 'cl-ec-book-back-caption';
    backCaption.textContent = 'LỄ THÀNH HÔN';

    backFrame.append(backCrest, backCaption);
    backFace.appendChild(backFrame);

    cover.append(frontFace, backFace);
    body.append(floorShadow, spine, pages, innerPage, flyleaf2, flyleaf1, cover);
    scene.appendChild(body);
    stage.appendChild(scene);
    root.appendChild(stage);
  } else {
    root.setAttribute('data-cl-entry-cover', 'envelope');
    root.setAttribute('aria-label', 'Chạm dấu sáp Chữ Hỷ để mở phong bì thiệp cưới');
    root.className = 'cl-ec-theme-164';

    const rawCouple = readNodeText('k_JtnKgFq-');
    const coupleText = rawCouple || 'Minh Khang & Ngọc Anh';
    const rawDate = readNodeText('soNW2UFxQE');
    const dateMatch = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/);
    const dateText = dateMatch
      ? `${dateMatch[3]} . ${dateMatch[2]} . ${dateMatch[1]}${dateMatch[4] ? ` · ${dateMatch[4]}` : ''}`
      : rawDate || '20 . 11 . 2026';

    const stage = doc.createElement('div');
    stage.className = 'cl-ec-stage';

    const shell = doc.createElement('div');
    shell.className = 'cl-ec-env-shell-164';

    const topHeader = doc.createElement('div');
    topHeader.className = 'cl-ec-top-header-164';
    const hLeft = doc.createElement('span');
    hLeft.textContent = 'WEDDING INVITATION';
    const hRight = doc.createElement('span');
    hRight.textContent = 'MÙA THU LÁ VÀNG';
    topHeader.append(hLeft, hRight);

    const envBody = doc.createElement('div');
    envBody.className = 'cl-ec-env-body-164';

    // Autumn metasequoia leaf corner ornaments (SVG)
    const leafBg = doc.createElement('div');
    leafBg.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:16px;z-index:1;';
    leafBg.innerHTML = `<svg viewBox="0 0 360 360" fill="none" style="width:100%;height:100%;opacity:0.42" aria-hidden="true">
      <rect x="8" y="8" width="344" height="344" rx="14" stroke="#f5e7d2" stroke-width="1" stroke-dasharray="4 4" />
      <path d="M12 342 C40 315, 58 286, 70 250 M32 332 L54 316 M46 308 L70 296 M56 286 L78 278" stroke="#712804" stroke-width="1.6" stroke-linecap="round" />
      <ellipse cx="57" cy="314" rx="7" ry="3" transform="rotate(-24 57 314)" fill="#b75522" />
      <ellipse cx="72" cy="294" rx="7" ry="3" transform="rotate(-18 72 294)" fill="#cf742f" />
      <ellipse cx="79" cy="276" rx="6" ry="2.8" transform="rotate(-12 79 276)" fill="#d68b38" />
      <path d="M348 342 C320 315, 302 286, 290 250 M328 332 L306 316 M314 308 L290 296" stroke="#712804" stroke-width="1.6" stroke-linecap="round" />
      <ellipse cx="303" cy="314" rx="7" ry="3" transform="rotate(24 303 314)" fill="#b75522" />
      <ellipse cx="288" cy="294" rx="7" ry="3" transform="rotate(18 288 294)" fill="#cf742f" />
    </svg>`;
    envBody.appendChild(leafBg);

    const flap = doc.createElement('div');
    flap.className = 'cl-ec-env-flap-164';
    flap.innerHTML = `<svg class="cl-ec-env-flap-svg-164" viewBox="0 0 360 154" preserveAspectRatio="none" aria-hidden="true">
      <path d="M 18,0 H 342 A 18,18 0 0 1 359,13 L 180,148 L 1,13 A 18,18 0 0 1 18,0 Z" fill="#b4926c" />
      <path d="M 2,12 L 180,146 L 358,12" fill="none" stroke="#f5e7d2" stroke-width="2" />
      <path d="M 10,12 L 180,136 L 350,12" fill="none" stroke="#712804" stroke-width="0.9" stroke-opacity="0.45" />
    </svg>`;
    envBody.appendChild(flap);

    const wax = doc.createElement('div');
    wax.className = 'cl-ec-wax-164 cl-ec-han';
    wax.textContent = '囍';
    envBody.appendChild(wax);

    const card = doc.createElement('div');
    card.className = 'cl-ec-card-164';
    const kicker = doc.createElement('p');
    kicker.className = 'cl-ec-kicker-164';
    kicker.textContent = 'TRÂN TRỌNG KÍNH MỜI';
    const guestEl = doc.createElement('p');
    guestEl.className = 'cl-ec-guest-164';
    guestEl.setAttribute('data-cl-cover-role', 'guest');
    guestEl.textContent = guestName;

    const divWrap = doc.createElement('div');
    divWrap.className = 'cl-ec-divider-164';
    const l1 = doc.createElement('span');
    l1.className = 'line';
    const leafIcon = doc.createElement('span');
    leafIcon.textContent = '🍂 囍 🍂';
    const l2 = doc.createElement('span');
    l2.className = 'line';
    divWrap.append(l1, leafIcon, l2);

    const fromLbl = doc.createElement('p');
    fromLbl.className = 'cl-ec-from-lbl-164';
    fromLbl.textContent = 'Lời mời trân trọng từ:';
    const coupleEl = doc.createElement('p');
    coupleEl.className = 'cl-ec-script cl-ec-couple-164';
    coupleEl.setAttribute('data-cl-cover-role', 'couple');
    coupleEl.textContent = coupleText;
    const dateEl = doc.createElement('p');
    dateEl.className = 'cl-ec-date-164';
    dateEl.setAttribute('data-cl-cover-role', 'date');
    dateEl.textContent = dateText;

    card.append(kicker, guestEl, divWrap, fromLbl, coupleEl, dateEl);
    envBody.appendChild(card);

    const cta = doc.createElement('span');
    cta.className = 'cl-ec-cta-164 cl-ec-hint-pulse';
    cta.textContent = 'Chạm dấu sáp 囍 để mở phong bì';

    shell.append(topHeader, envBody, cta);
    stage.appendChild(shell);
    root.appendChild(stage);
  }

  root.addEventListener('keydown', (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      root.click();
    }
  });

  doc.body.appendChild(root);
}
