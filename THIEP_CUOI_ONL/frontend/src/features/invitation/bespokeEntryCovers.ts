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

  const sanitize = (raw: string | undefined, maxLen: number): string => {
    if (!raw) return '';
    return raw.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, maxLen);
  };

  const couple = sanitize(names.coupleNames, 60);
  if (couple) {
    cover.querySelectorAll<HTMLElement>('[data-cl-cover-role="couple"]').forEach((el) => {
      el.textContent = couple;
    });
  }

  const guest = sanitize(names.guestName, 60);
  if (guest) {
    cover.querySelectorAll<HTMLElement>('[data-cl-cover-role="guest"]').forEach((el) => {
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

      /* ========== CL-083: CỬA ĐÔI TRUYỀN THỐNG QUẠT ĐỎ & VIỀN VÀNG ========== */
      .cl-ec-theme-83 {
        background: #3d0509;
      }
      .cl-ec-door {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 50%;
        background: linear-gradient(175deg, #981018 0%, #780a10 55%, #58060a 100%);
        background-image:
          radial-gradient(circle at 24% 22%, rgba(226, 193, 120, 0.14) 0 1px, transparent 1.5px),
          radial-gradient(circle at 76% 78%, rgba(226, 193, 120, 0.14) 0 1px, transparent 1.5px),
          linear-gradient(175deg, #981018 0%, #780a10 55%, #58060a 100%);
        background-size: 26px 26px, 26px 26px, 100% 100%;
        transition: transform 0.92s cubic-bezier(0.65, 0, 0.35, 1), opacity 0.45s ease 0.48s;
        will-change: transform;
        z-index: 2;
      }
      .cl-ec-door--left {
        left: 0;
        border-right: 1.5px solid rgba(226, 193, 120, 0.85);
        box-shadow: inset -12px 0 28px rgba(0, 0, 0, 0.25);
      }
      .cl-ec-door--right {
        right: 0;
        border-left: 1.5px solid rgba(226, 193, 120, 0.85);
        box-shadow: inset 12px 0 28px rgba(0, 0, 0, 0.25);
      }
      .cl-ec-lattice {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 14px;
        background-color: #f9f3e6;
        background-image:
          repeating-linear-gradient(45deg, transparent 0 5px, rgba(182, 145, 76, 0.48) 5px 7px, transparent 7px 12px),
          repeating-linear-gradient(-45deg, transparent 0 5px, rgba(182, 145, 76, 0.48) 5px 7px, transparent 7px 12px);
        border-right: 1px solid #d4af64;
        border-left: 1px solid #d4af64;
      }
      .cl-ec-lattice--left { left: 0; }
      .cl-ec-lattice--right { right: 0; }
      .cl-ec-lantern-wrap {
        position: absolute;
        top: -2px;
        z-index: 4;
        transform-origin: top center;
        animation: clEcSway 3.6s ease-in-out infinite;
        pointer-events: none;
      }
      .cl-ec-center-ui-83 {
        position: relative;
        z-index: 5;
        width: calc(100% - 56px);
        max-width: 340px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: clamp(12px, 2.8vh, 22px);
        padding: 16px 8px;
        transition: opacity 0.42s ease, transform 0.65s ease;
        pointer-events: none;
      }
      .cl-ec-top-card-83 {
        width: 100%;
        text-align: center;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(84, 6, 10, 0.92);
        border: 1.5px solid #e2c178;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.35);
      }
      .cl-ec-kicker-83 {
        margin: 0;
        font-size: 11px;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: #f3d796;
      }
      .cl-ec-couple-83 {
        margin: 5px 0 0;
        font-size: clamp(17px, 4.6vw, 24px);
        font-weight: 700;
        color: #fff7ea;
        line-height: 1.25;
      }
      .cl-ec-seal-83 {
        width: clamp(78px, 19vw, 94px);
        height: clamp(78px, 19vw, 94px);
        border-radius: 20px;
        background: radial-gradient(circle at 32% 28%, #b8151f, #6a070d 82%);
        border: 2.5px solid #e6c67c;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.48), inset 0 0 0 4px rgba(230, 198, 124, 0.28);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.38s ease 0.08s;
      }
      .cl-ec-seal-inner-83 {
        width: calc(100% - 14px);
        height: calc(100% - 14px);
        border-radius: 13px;
        background: #fff9f0;
        border: 1.5px solid #c22b2b;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #c61919;
        font-size: clamp(36px, 9vw, 44px);
        font-weight: 700;
      }
      .cl-ec-bottom-card-83 {
        width: 100%;
        text-align: center;
        padding: 14px 16px;
        border-radius: 16px;
        background: rgba(255, 249, 240, 0.97);
        border: 2px solid #d5ab59;
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36);
        color: #5b1b15;
      }
      .cl-ec-invite-lbl-83 {
        margin: 0;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: #8f1622;
      }
      .cl-ec-guest-83 {
        margin: 5px 0 0;
        font-size: clamp(16px, 4.2vw, 19px);
        font-weight: 700;
        color: #46110e;
        line-height: 1.3;
        word-break: break-word;
      }
      .cl-ec-divider-83 {
        width: 58px;
        height: 1px;
        background: #d5ab59;
        margin: 8px auto;
      }
      .cl-ec-date-83 {
        margin: 0;
        font-size: 12px;
        font-weight: 600;
        color: #6b4225;
      }
      .cl-ec-cta-83 {
        display: inline-block;
        margin-top: 9px;
        padding: 6px 14px;
        border-radius: 999px;
        background: #8f1118;
        color: #f9e3ad;
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.04em;
      }

      /* Open state CL-083 */
      #cl-bespoke-entry-cover.is-open .cl-ec-door--left {
        transform: translateX(-104%);
      }
      #cl-bespoke-entry-cover.is-open .cl-ec-door--right {
        transform: translateX(104%);
      }
      #cl-bespoke-entry-cover.is-open .cl-ec-seal-83 {
        transform: scale(1.2) rotate(8deg);
        opacity: 0;
      }
      #cl-bespoke-entry-cover.is-open .cl-ec-center-ui-83 {
        opacity: 0;
        transform: scale(0.94);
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
    root.setAttribute('data-cl-entry-cover', 'sliding-door');
    root.setAttribute('aria-label', 'Chạm ấn Chữ Hỷ để mở cửa thiệp cưới');
    root.className = 'cl-ec-theme-83';

    const coupleText = readNodeText('f2DMaD_45S') || 'Lê Quốc & Nguyễn Nhi';
    const timeText = readNodeText('WO3xrWQ1Ro');
    const dayText = readNodeText('SmnEYh_AVN');
    const dateText = [timeText, dayText].filter(Boolean).join(' · ') || 'Thứ Hai · 16h30 · 30.11.2026';

    const stage = doc.createElement('div');
    stage.className = 'cl-ec-stage';

    const leftDoor = doc.createElement('div');
    leftDoor.className = 'cl-ec-door cl-ec-door--left';
    const leftLattice = doc.createElement('div');
    leftLattice.className = 'cl-ec-lattice cl-ec-lattice--left';
    leftDoor.appendChild(leftLattice);

    const rightDoor = doc.createElement('div');
    rightDoor.className = 'cl-ec-door cl-ec-door--right';
    const rightLattice = doc.createElement('div');
    rightLattice.className = 'cl-ec-lattice cl-ec-lattice--right';
    rightDoor.appendChild(rightLattice);

    const makeLantern = (leftPos: string, heightPx: number, delaySec: string) => {
      const wrap = doc.createElement('div');
      wrap.className = 'cl-ec-lantern-wrap';
      wrap.style.left = leftPos;
      wrap.style.animationDelay = delaySec;
      wrap.innerHTML = `<svg width="34" height="${heightPx}" viewBox="0 0 34 72" fill="none" aria-hidden="true">
        <line x1="17" y1="0" x2="17" y2="18" stroke="#e6c67c" stroke-width="1.4" />
        <rect x="11" y="17" width="12" height="4" rx="1.5" fill="#e6c67c" />
        <ellipse cx="17" cy="34" rx="13" ry="15" fill="#c8191f" stroke="#e6c67c" stroke-width="1.5" />
        <ellipse cx="17" cy="34" rx="6.5" ry="15" stroke="#e6c67c" stroke-width="0.9" stroke-opacity="0.7" />
        <rect x="12" y="48" width="10" height="4" rx="1.5" fill="#e6c67c" />
        <line x1="14" y1="52" x2="13" y2="66" stroke="#e6c67c" stroke-width="1.3" />
        <line x1="17" y1="52" x2="17" y2="69" stroke="#e6c67c" stroke-width="1.3" />
        <line x1="20" y1="52" x2="21" y2="66" stroke="#e6c67c" stroke-width="1.3" />
      </svg>`;
      return wrap;
    };
    leftDoor.appendChild(makeLantern('26px', 70, '0s'));
    rightDoor.appendChild(makeLantern('calc(100% - 60px)', 62, '0.9s'));

    const centerUi = doc.createElement('div');
    centerUi.className = 'cl-ec-center-ui-83';

    const topCard = doc.createElement('div');
    topCard.className = 'cl-ec-top-card-83';
    const kicker = doc.createElement('p');
    kicker.className = 'cl-ec-kicker-83';
    kicker.textContent = 'NHÀ CÓ HỶ · THIỆP MỜI CƯỚI';
    const coupleEl = doc.createElement('p');
    coupleEl.className = 'cl-ec-script cl-ec-couple-83';
    coupleEl.setAttribute('data-cl-cover-role', 'couple');
    coupleEl.textContent = coupleText;
    topCard.append(kicker, coupleEl);

    const sealOuter = doc.createElement('div');
    sealOuter.className = 'cl-ec-seal-83';
    const sealInner = doc.createElement('div');
    sealInner.className = 'cl-ec-seal-inner-83 cl-ec-han';
    sealInner.textContent = '囍';
    sealOuter.appendChild(sealInner);

    const bottomCard = doc.createElement('div');
    bottomCard.className = 'cl-ec-bottom-card-83';
    const inviteLbl = doc.createElement('p');
    inviteLbl.className = 'cl-ec-invite-lbl-83';
    inviteLbl.textContent = 'TRÂN TRỌNG KÍNH MỜI';
    const guestEl = doc.createElement('p');
    guestEl.className = 'cl-ec-guest-83';
    guestEl.setAttribute('data-cl-cover-role', 'guest');
    guestEl.textContent = guestName;
    const divLine = doc.createElement('div');
    divLine.className = 'cl-ec-divider-83';
    const dateEl = doc.createElement('p');
    dateEl.className = 'cl-ec-date-83';
    dateEl.setAttribute('data-cl-cover-role', 'date');
    dateEl.textContent = dateText;
    const cta = doc.createElement('span');
    cta.className = 'cl-ec-cta-83 cl-ec-hint-pulse';
    cta.textContent = 'Chạm ấn 囍 để mở cửa hỷ ▸';
    bottomCard.append(inviteLbl, guestEl, divLine, dateEl, cta);

    centerUi.append(topCard, sealOuter, bottomCard);
    stage.append(leftDoor, rightDoor, centerUi);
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
