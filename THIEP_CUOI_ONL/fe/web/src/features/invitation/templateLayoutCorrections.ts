/** Serialized into archived HTML as well as called by the source renderer.
 * Keep this function self-contained and preserve editor-owned node overrides.
 */
export function applyTemplateLayoutCorrections(doc: Document, slug: string): void {
  const targets = [
    '3', '15', '49', '87',
    '93', '65', '77', '160',
    '82', '86', '90', '96', '105', '108', '147', '165', '9', '37', '32', '22', '27', '25', '79', '70', '75', '66', '74', '89', '59', '117', '136',
    '102', '92', '63', '91', '97', '100', '72', '62', '76', '107', '98', '84',
    '139', '122', '127', '140', '144', '149', '151', '158',
    '116', '119', '120', '125', '126', '132', '133', '137', '143', '146', '150', '159', '115', '118',
    '124', '129', '130', '131', '134', '135', '138', '141', '142', '145', '152', '153', '161', '162', '164',
  ];
  const extraSlugs = [
    'phong-bi-do',
    'mau-den-trang', 'thiep-sinh-nhat-01', 'thiep-sinh-nhat-05', 'thiep-sinh-nhat-06', 'thiep-sinh-nhat-10',
    'thiep-tat-nien-6', 'thiep-tot-nghiep-1', 'thiep-tot-nghiep-8', 'thiep-trung-thu-1', 'thiep-trung-thu-2', 'thiep-valentine-1',
    'thiep-ky-yeu-1', 'thiep-ky-yeu-2', 'thiep-sinh-nhat-02', 'thiep-sinh-nhat-03', 'thiep-sinh-nhat-04',
    'thiep-sinh-nhat-07', 'thiep-sinh-nhat-08', 'thiep-sinh-nhat-09', 'thiep-tan-gia-1', 'thiep-tan-gia-2',
    'thiep-tat-nien-2', 'thiep-tat-nien-3', 'thiep-tat-nien-4', 'thiep-tat-nien-5',
    'thiep-tot-nghiep-2', 'thiep-tot-nghiep-3', 'thiep-tot-nghiep-4', 'thiep-tot-nghiep-6', 'thiep-tot-nghiep-7',
  ];
  const depthSlugs = [
    'thiep-cuoi-82', 'thiep-cuoi-108', 'thiep-cuoi-93', 'thiep-cuoi-77', 'thiep-cuoi-105',
    'thiep-cuoi-89', 'thiep-cuoi-65', 'thiep-cuoi-96', 'thiep-cuoi-91', 'thiep-cuoi-90', 'thiep-cuoi-97',
    'thiep-cuoi-86', 'thiep-cuoi-165', 'phong-bi-do', 'thiep-cuoi-147', 'thiep-cuoi-160',
    'thiep-cuoi-59', 'thiep-cuoi-117', 'thiep-cuoi-136', 'mau-den-trang',
    'thiep-cuoi-139', 'thiep-cuoi-122', 'thiep-cuoi-127', 'thiep-cuoi-140',
    'thiep-cuoi-144', 'thiep-cuoi-149', 'thiep-cuoi-151', 'thiep-cuoi-158',
    'thiep-cuoi-116', 'thiep-cuoi-119', 'thiep-cuoi-120', 'thiep-cuoi-125',
    'thiep-cuoi-126', 'thiep-cuoi-132', 'thiep-cuoi-133', 'thiep-cuoi-137',
    'thiep-cuoi-143', 'thiep-cuoi-146', 'thiep-cuoi-150', 'thiep-cuoi-159',
    'thiep-cuoi-115', 'thiep-cuoi-118',
    'thiep-cuoi-124', 'thiep-cuoi-129', 'thiep-cuoi-130', 'thiep-cuoi-131',
    'thiep-cuoi-134', 'thiep-cuoi-135', 'thiep-cuoi-138', 'thiep-cuoi-141',
    'thiep-cuoi-142', 'thiep-cuoi-145', 'thiep-cuoi-152', 'thiep-cuoi-153',
    'thiep-cuoi-161', 'thiep-cuoi-162', 'thiep-cuoi-164', 'thiep-sinh-nhat-01', 'thiep-sinh-nhat-05',
    'thiep-sinh-nhat-06', 'thiep-sinh-nhat-10', 'thiep-tat-nien-6', 'thiep-tot-nghiep-1',
    'thiep-tot-nghiep-8', 'thiep-trung-thu-1', 'thiep-trung-thu-2', 'thiep-valentine-1',
    'thiep-ky-yeu-1', 'thiep-ky-yeu-2', 'thiep-sinh-nhat-02', 'thiep-sinh-nhat-03', 'thiep-sinh-nhat-04',
    'thiep-sinh-nhat-07', 'thiep-sinh-nhat-08', 'thiep-sinh-nhat-09', 'thiep-tan-gia-1', 'thiep-tan-gia-2',
    'thiep-tat-nien-2', 'thiep-tat-nien-3', 'thiep-tat-nien-4', 'thiep-tat-nien-5',
    'thiep-tot-nghiep-2', 'thiep-tot-nghiep-3', 'thiep-tot-nghiep-4', 'thiep-tot-nghiep-6', 'thiep-tot-nghiep-7',
  ];
  if (!extraSlugs.includes(slug) && !targets.some(number => slug === `thiep-cuoi-${number}`)) return;
  const reviewedTemplates = ['164', '49', '3', '15', '75', '87', '96'];
  if (reviewedTemplates.some(number => slug === `thiep-cuoi-${number}`)) {
    const reviewStyleId = 'invitation-seven-template-readability';
    if (!doc.getElementById(reviewStyleId)) {
      const reviewStyle = doc.createElement('style');
      reviewStyle.id = reviewStyleId;
      reviewStyle.textContent = `
        #root-page-container form { font-size: 17px; line-height: 1.45; }
        #root-page-container form input:not([type="radio"]):not([type="checkbox"]),
        #root-page-container form select,
        #root-page-container form textarea { font-size: 18px; min-height: 44px; padding: 9px 12px; box-sizing: border-box; }
        #root-page-container form button[type="submit"] { min-height: 48px; font-size: 18px; }
        #root-page-container form input:focus-visible,
        #root-page-container form select:focus-visible,
        #root-page-container form textarea:focus-visible,
        #root-page-container form button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
        #root-page-container .calendar .one-head { font-family: Georgia, 'Times New Roman', serif !important; font-size: 26px !important; letter-spacing: .04em; font-variant-numeric: lining-nums tabular-nums; }
      `;
      doc.head.appendChild(reviewStyle);
    }
  }
  if (extraSlugs.includes(slug)) {
    for (const el of doc.querySelectorAll<HTMLElement>('[data-node-id]:not([data-cl-dirty]) [contenteditable]')) {
      const walker = doc.createTreeWalker(el, 4);
      let textNode = walker.nextNode();
      while (textNode) {
        if (textNode.nodeValue && /cinelove|zenlove/i.test(textNode.nodeValue)) {
          textNode.nodeValue = textNode.nodeValue
            .replace(/https?:\/\/(?:www\.)?(?:cin+e*love?|zenlove)\.me/gi, 'https://grandpalace.vn')
            .replace(/(?:cin+e*love?|zenlove)(?:\.me)?/gi, 'Grand Palace');
        }
        textNode = walker.nextNode();
      }
    }
  }
  const node = (id: string) => {
    const el = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
    if (el && el.style.position !== 'absolute' && el.parentElement?.style.position === 'absolute') {
      return el.parentElement;
    }
    return el;
  };
  const clean = (id: string) => {
    const raw = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
    if (!raw || raw.closest('[data-cl-dirty]')) return null;
    const el = node(id);
    return el && !el.closest('[data-cl-dirty]') ? el : null;
  };
  const applyDepthOrder = () => {
    if (!depthSlugs.includes(slug)) return;
    const sourceElement = (doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'));
    let sourceNodes: Record<string, { type?: { resolvedName?: string }; props?: Record<string, unknown> }> = {};
    try { sourceNodes = JSON.parse(sourceElement?.textContent || '{}').nodes || {}; } catch { /* Older archive. */ }
    const entries = Object.entries(sourceNodes).flatMap(([id, sourceNode]) => {
      const box = clean(id), props = sourceNode.props || {}, type = sourceNode.type?.resolvedName || '';
      const transition = props.transition as { effectEnabled?: boolean; effectDelay?: number } | undefined;
      const target = box?.querySelector<HTMLElement>('[data-transition-key]');
      if (!box || !target || target.getAttribute('data-node-id') !== id || target.closest('[data-cl-dirty]')) return [];
      const width = parseFloat(box.style.width) || box.offsetWidth;
      const height = parseFloat(box.style.height) || box.offsetHeight;
      const z = Number(props.zIndex) || 0;
      const background = width >= 450 && height >= 450 && z <= 1;
      const layer = background ? 0 : ['MaterialBox', 'GeometricBox', 'LineBox'].includes(type) ? 1 : ['TextBox', 'DynamicText'].includes(type) ? 3 : 2;
      return [{ id, box, target, layer, z, left: parseFloat(box.style.left) || 0, top: parseFloat(box.style.top) || 0, width, height,
        moving: transition?.effectEnabled !== false && Boolean(transition), delay: Number(transition?.effectDelay) || 0, dependencies: [] as string[] }];
    }).sort((a, b) => a.layer - b.layer);
    for (const foreground of entries) {
      if (foreground.moving) for (const underlay of entries) {
        if (!underlay.moving || underlay.layer >= foreground.layer || underlay.z > foreground.z) continue;
        const overlapWidth = Math.max(0, Math.min(foreground.left + foreground.width, underlay.left + underlay.width) - Math.max(foreground.left, underlay.left));
        const overlapHeight = Math.max(0, Math.min(foreground.top + foreground.height, underlay.top + underlay.height) - Math.max(foreground.top, underlay.top));
        if (overlapWidth * overlapHeight <= foreground.width * foreground.height * 0.5) continue;
        foreground.delay = Math.max(foreground.delay, underlay.delay + 0.12);
        foreground.dependencies.push(underlay.id);
      }
      foreground.target.dataset.clDepthLayer = String(foreground.layer);
      foreground.target.dataset.clDepthDelay = String(Number(foreground.delay.toFixed(3)));
      foreground.target.dataset.clDepthDependencies = foreground.dependencies.join(',');
      foreground.target.style.setProperty('--cl-depth-delay', `${foreground.delay}s`);
    }
    if (!doc.getElementById('cl-source-depth-order')) {
      const depthStyle = doc.createElement('style');
      depthStyle.id = 'cl-source-depth-order';
      depthStyle.textContent = `[data-cl-depth-layer]{transition-delay:var(--cl-depth-delay,0s)!important}
        @media(prefers-reduced-motion:reduce){[data-cl-depth-layer]{transition:none!important;animation:none!important}}`;
      doc.head.append(depthStyle);
    }
  };
  if (slug === 'thiep-cuoi-89') {
    const rows = [
      ['wgber8Ka8L', 'yOLs26BpVT'], ['5xlWAFdiwD', 'fw7TaP0RZY'],
      ['5J2WNfPsuF', 'EstXqv0MK8'], ['Tso6I6CQ3Z', 'i-58G_rVQL'],
      ['aPF5yHrj5u', 'JPSOdHVqM4'],
    ];
    const footer = [['wyLVubJSou', 11158.7], ['CIpG9n9xub', 11670.9], ['sFyztBsYgu', 11895.9]] as const;
    const repair = () => {
      const root = doc.getElementById('root-page-container');
      if (!root || root.hasAttribute('data-cl-dirty') ||
        [...rows.flat(), ...footer.map(([id]) => id)].some(id => node(id)?.hasAttribute('data-cl-dirty'))) return;
      // Body-font recovery also makes the long poem taller. Translate the
      // following source-coordinate group together, then reflow the notes and
      // footer from those same coordinates to keep repeated preparation stable.
      const poem = clean('-YAP_cRDyj')?.querySelector<HTMLElement>('[contenteditable]');
      const poemShift = poem ? Math.max(0, Math.ceil(5574.73 + poem.scrollHeight + 28 - 5825.86)) : 0;
      let sourceNodes: Record<string, { props?: Record<string, unknown> }> = {};
      try { sourceNodes = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}').nodes || {}; } catch { /* Older archive. */ }
      for (const [id, sourceNode] of Object.entries(sourceNodes)) {
        const originalTop = Number(sourceNode.props?.top);
        const baseTop = id === '2jfMxCTRue' ? 8390
          : id === 'TeLvO063u3' ? 8432
          : id === 'q9ofQr_Oo6' ? 8488
          : id === 'rSKoplR4oM' ? 8790
          : originalTop;
        if (originalTop >= 5825.86) clean(id)?.style.setProperty('top', `${baseTop + poemShift}px`, 'important');
      }
      clean('7KDJ6Fscu0')?.style.setProperty('height', 'auto', 'important');
      let top = 10648 + poemShift;
      for (const [textId, bulletId] of rows) {
        const box = clean(textId), bullet = clean(bulletId);
        const editable = box?.querySelector<HTMLElement>('[contenteditable]');
        if (!box || !editable) continue;
        editable.textContent = (editable.textContent || '').replace(/\s+/g, ' ').trim();
        for (const el of [editable, ...editable.querySelectorAll<HTMLElement>('*')]) {
          el.style.setProperty('font-family', '"Quicksand", "Be Vietnam Pro", Arial, sans-serif', 'important');
          el.style.setProperty('font-size', '17.5px', 'important');
          el.style.setProperty('font-weight', '500', 'important');
          el.style.setProperty('line-height', '1.5', 'important');
          el.style.setProperty('color', '#2b2421', 'important');
        }
        editable.style.setProperty('white-space', 'normal', 'important');
        box.style.setProperty('top', `${top}px`, 'important');
        box.style.setProperty('height', 'auto', 'important');
        bullet?.style.setProperty('top', `${top + 6}px`, 'important');
        top += Math.ceil(editable.scrollHeight) + 20;
      }
      const delta = Math.max(poemShift, top + 30 - 11158.7);
      for (const [id, originalTop] of footer) clean(id)?.style.setProperty('top', `${originalTop + delta}px`, 'important');
      const thanks = clean('CIpG9n9xub')?.querySelector<HTMLElement>('[contenteditable]');
      const drawing = clean('sFyztBsYgu');
      const drawingTop = Math.max(11895.9 + delta, 11670.9 + delta + (thanks?.scrollHeight || 0) + 30);
      drawing?.style.setProperty('top', `${drawingTop}px`, 'important');
      const height = `${Math.ceil(Math.max(12111 + delta, drawingTop + (drawing?.offsetHeight || 0) + 50))}px`;
      root.style.setProperty('height', height, 'important');
      root.style.setProperty('min-height', height, 'important');
    };
    if (doc.fonts?.status === 'loading') void doc.fonts.ready.then(repair);
    else repair();
  }
  const place = (id: string, styles: Record<string, string>) => {
    const el = clean(id);
    if (!el) return;
    for (const [key, value] of Object.entries(styles)) el.style.setProperty(key, value, 'important');
    const visual = el.querySelector<HTMLElement>('.material-component, .photo-component, .photo-box-component');
    if (visual) {
      if (styles.width) visual.style.width = '100%';
      if (styles.height) visual.style.height = '100%';
    }
  };
  const text = (id: string, styles: Record<string, string>, type: Record<string, string> = {}) => {
    place(id, styles);
    const el = clean(id);
    if (!el) return;
    const editable = el.querySelector<HTMLElement>('[contenteditable]');
    if (!editable) return;
    editable.style.setProperty('height', 'auto', 'important');
    editable.style.setProperty('overflow', 'visible', 'important');
    for (const child of [editable, ...editable.querySelectorAll<HTMLElement>('*')]) {
      for (const [key, value] of Object.entries(type)) child.style.setProperty(key, value, 'important');
    }
  };
  const style = (id: string, css: string) => {
    let el = doc.getElementById(id);
    if (!el) { el = doc.createElement('style'); el.id = id; doc.head.append(el); }
    if (el.textContent !== css) el.textContent = css;
  };
  const setCanvasHeight = (height: string) => {
    const root = doc.getElementById('root-page-container');
    const win = doc.defaultView;
    if (!root || root.hasAttribute('data-cl-dirty')) return;
    root.style.setProperty('height', height, 'important');
    root.style.setProperty('min-height', height, 'important');
    for (const child of root.children) {
      if (win && child instanceof win.HTMLElement && child.style.height && !child.hasAttribute('data-node-id')) {
        child.style.height = height;
      }
    }
  };
  if (slug === 'thiep-cuoi-89') {
    const sansFont = '"Quicksand", "Be Vietnam Pro", Arial, sans-serif';
    // Replacing the thin display font changes line metrics: normalize accidental
    // line splits and reflow adjacent paragraphs from measured heights.
    const normalizeLines = (id: string) => {
      const ed = clean(id)?.querySelector<HTMLElement>('[contenteditable]');
      if (!ed) return;
      const flat = (ed.textContent || '').normalize('NFC').replace(/\s+/g, ' ').trim();
      if (flat) ed.textContent = flat;
    };
    const reflowInvitation = () => {
      const first = clean('pghxxW2PjQ');
      const second = clean('CP84rlJZWw');
      if (!first || !second) return;
      normalizeLines('pghxxW2PjQ');
      normalizeLines('CP84rlJZWw');
      const type = {
        'font-family': sansFont,
        'font-size': '17.5px',
        'font-weight': '500',
        'line-height': '1.5',
        'text-align': 'center',
        'white-space': 'normal',
        color: '#2b2421',
      };
      text('pghxxW2PjQ', { top: '2168px', left: '14px', width: '472px', height: 'auto' }, type);
      const editable = first.querySelector<HTMLElement>('[contenteditable]');
      if (!editable) return;
      text('CP84rlJZWw', { top: `${2168 + editable.scrollHeight + 16}px`, left: '14px', width: '472px', height: 'auto' }, type);
      text('_gzUVYaq04', { left: '33px', width: '434px', height: 'auto' }, { ...type, 'text-align': 'left' });
      const quote = clean('_gzUVYaq04')?.querySelector<HTMLElement>('[contenteditable]');
      if (quote) {
        text('GRgvijN1qW', { top: `${3100.24 + quote.scrollHeight + 10}px`, left: '33px', width: '434px', height: 'auto' }, { ...type, 'text-align': 'left' });
      }
    };
    reflowInvitation();
    if (doc.fonts?.status === 'loading') void doc.fonts.ready.then(reflowInvitation);
    text('n_geFSIR7b', { left: '12px', width: '432px', height: 'auto' }, { 'font-family': sansFont, 'font-size': '19px', 'font-weight': '600', 'line-height': '1.35', color: '#2b2421' });
    text('Ck9PCT1cKc', { left: '12px', width: '286px', height: 'auto' }, { 'font-family': sansFont, 'font-size': '21px', 'font-weight': '700', 'line-height': '1.3', 'white-space': 'nowrap', color: '#4b5c8a' });
    text('A3qfktJGlu', { left: '310px', width: '176px', height: 'auto' }, { 'font-family': sansFont, 'font-size': '19px', 'font-weight': '600', 'line-height': '1.4', 'white-space': 'nowrap', color: '#2b2421' });
    text('B6c0McJnMT', { left: '14px', width: '216px', height: 'auto' }, { 'font-family': sansFont, 'font-size': '19px', 'font-weight': '600', 'line-height': '1.3', 'white-space': 'nowrap', color: '#2b2421' });
    text('vc8uWCb62C', { left: '270px', width: '216px', height: 'auto' }, { 'font-family': sansFont, 'font-size': '19px', 'font-weight': '600', 'line-height': '1.3', 'white-space': 'nowrap', color: '#2b2421' });
    text('2jfMxCTRue', { left: '60px', width: '380px', height: 'auto' }, { 'font-size': '16px', 'line-height': '1.3' });
    const introduction = clean('YUfZvxEQQC')?.querySelector<HTMLElement>('[contenteditable]');
    if (introduction) {
      const lines = introduction.innerText.split(/\n+/).map(line => line.trim()).filter(Boolean);
      const fragment = doc.createDocumentFragment();
      for (const line of lines) { const paragraph = doc.createElement('div'); paragraph.textContent = line; fragment.append(paragraph); }
      introduction.replaceChildren(fragment);
      text('YUfZvxEQQC', { left: '28px', width: '444px', height: 'auto' }, { 'font-family': sansFont, 'font-size': '17.5px', 'font-weight': '500', 'line-height': '1.5', 'text-align': 'center', color: '#2b2421' });
    }
    const teEl = clean('TeLvO063u3');
    if (teEl) {
      teEl.dataset.clStaticCover = 'true';
      teEl.classList.add('is-revealed');
      teEl.style.setProperty('opacity', '1', 'important');
      teEl.style.setProperty('transform', 'none', 'important');
      const teTk = teEl.querySelector<HTMLElement>('[data-transition-key]');
      if (teTk) {
        teTk.dataset.clStaticCover = 'true';
        teTk.classList.add('is-revealed');
        teTk.style.setProperty('opacity', '1', 'important');
        teTk.style.setProperty('transform', 'none', 'important');
      }
    }
    text('TeLvO063u3', { top: '8432px', left: '20px', width: '460px', height: 'auto', 'z-index': '65' }, { 'font-family': sansFont, 'font-size': '19px', 'font-weight': '700', 'text-align': 'center', 'letter-spacing': '0.5px', color: '#2b2421' });
    place('q9ofQr_Oo6', { top: '8488px' });
    text('rSKoplR4oM', { top: '8790px', left: '15px', width: '471px' }, { 'text-align': 'center' });
  }
  if (slug === 'thiep-cuoi-105') {
    // Pair each portrait with its role and name on the same vertical axis.
    place('c_Mbihby4i', { left: '65px', top: '1785px', width: '160px', height: '190px' });
    place('trCALwDb02', { left: '275px', top: '1785px', width: '160px', height: '190px' });
    const serifFont = '"Times New Roman", "PlayfairDisplay", serif';
    const roleType = { 'font-family': serifFont, 'font-size': '22px', color: '#34452d', 'line-height': '1.3', 'text-align': 'center', 'text-shadow': 'none', 'white-space': 'nowrap', 'word-break': 'keep-all', 'letter-spacing': 'normal' };
    const nameType = { ...roleType, 'font-size': '24px', 'font-weight': '600' };
    const brideName = clean('jZS8whnMx5')?.querySelector<HTMLElement>('[contenteditable]');
    if (brideName && /^yến chi$/i.test((brideName.textContent || '').trim())) {
      brideName.textContent = 'Yến Chi';
    }
    text('jG9PYaye0P', { left: '40px', top: '1982px', width: '210px', height: 'auto' }, roleType);
    text('Hs8LNFEPd9', { left: '250px', top: '1982px', width: '210px', height: 'auto' }, roleType);
    text('bl_qs3RL4C', { left: '40px', top: '2028px', width: '210px', height: 'auto' }, nameType);
    text('jZS8whnMx5', { left: '250px', top: '2028px', width: '210px', height: 'auto' }, nameType);
    place('u9_MSGEGxe', { left: '30px', top: '2920px', width: '440px', height: '238px' });
    clean('u9_MSGEGxe')?.querySelector<HTMLElement>('.photo-bg-wrap')?.style.setProperty('filter', 'brightness(.48) saturate(1.2)', 'important');
    text('lAEg89OCi2', { left: '40px', top: '3205px', width: '420px', height: 'auto' }, { ...roleType, 'font-size': '30px' });
    text('ADOw_GSDPk', { left: '35px', width: '330px', height: 'auto' }, { 'font-family': serifFont, 'font-size': '18.5px', 'line-height': '1.55', color: '#34452d', 'text-align': 'center' });
    text('QXikqHuwVV', { left: '20px', top: '7610px', width: '460px', height: 'auto' }, {
      'font-family': serifFont,
      'font-size': '16.5px',
      'font-style': 'italic',
      'line-height': '1.6',
      'text-align': 'center',
      color: '#34452d',
    });
    style('cl105-clean-layout', `
      [data-node-id="0-gLsWEr_B"]:not([data-cl-dirty]),
      [data-node-id="BYXwoZGo2l"]:not([data-cl-dirty]),
      [data-node-id="G1yjx3kzrZ"]:not([data-cl-dirty]),
      [data-node-id="GHq6KhoeIl"]:not([data-cl-dirty]),
      [data-node-id="J8Dqhasj5g"]:not([data-cl-dirty]),
      [data-node-id="Owks7jryq6"]:not([data-cl-dirty]),
      [data-node-id="QWnF99Y2yR"]:not([data-cl-dirty]),
      [data-node-id="V-kot7OhXO"]:not([data-cl-dirty]),
      [data-node-id="_wu2G-KeED"]:not([data-cl-dirty]),
      [data-node-id="wK5pj3c2Tj"]:not([data-cl-dirty]),
      [data-node-id="1TDuiK0MUI"]:not([data-cl-dirty]),
      [data-node-id="-z9Q_kKij8"]:not([data-cl-dirty]),
      [data-node-id="AyH0AMx9lE"]:not([data-cl-dirty]),
      [data-node-id="wBAPoLuzxa"]:not([data-cl-dirty]),
      [data-node-id="HYwh8irNH4"]:not([data-cl-dirty]),
      [data-node-id="6cNy88JjCt"]:not([data-cl-dirty]),
      [data-node-id="RVncJmKFm8"]:not([data-cl-dirty]),
      [data-node-id="sirOn-pbae"]:not([data-cl-dirty]),
      [data-node-id="jQ2vHgvPDT"]:not([data-cl-dirty]),
      [data-node-id="l7SjB7VToA"]:not([data-cl-dirty]),
      [data-node-id="nI8XA_KENG"]:not([data-cl-dirty]),
      [data-node-id="tYVzghmP2D"]:not([data-cl-dirty]) {
        display: none !important;
      }
      [data-node-id="aNrU4FfbYG"]:not([data-cl-dirty]),
      [data-node-id="sdpPG_Y1Kn"]:not([data-cl-dirty]),
      [data-node-id="1pOJTj0ll2"]:not([data-cl-dirty]),
      [data-node-id="rAfn94HnXA"]:not([data-cl-dirty]) {
        left: 124px !important;
        width: 78px !important;
        height: 56px !important;
        opacity: 1 !important;
        visibility: visible !important;
      }
      [data-node-id="aNrU4FfbYG"]:not([data-cl-dirty]) { top: 6340px !important; }
      [data-node-id="sdpPG_Y1Kn"]:not([data-cl-dirty]) { top: 6440px !important; }
      [data-node-id="1pOJTj0ll2"]:not([data-cl-dirty]) { top: 6540px !important; }
      [data-node-id="rAfn94HnXA"]:not([data-cl-dirty]) { top: 6640px !important; }
      [data-node-id="0hXPQPqQ7h"]:not([data-cl-dirty]),
      [data-node-id="C7SnOFBn8U"]:not([data-cl-dirty]),
      [data-node-id="FPUljmXcga"]:not([data-cl-dirty]),
      [data-node-id="MS1WecbpnD"]:not([data-cl-dirty]) {
        left: 294px !important;
        width: 122px !important;
        height: 46px !important;
        opacity: 1 !important;
        visibility: visible !important;
      }
      [data-node-id="0hXPQPqQ7h"]:not([data-cl-dirty]) { top: 6345px !important; }
      [data-node-id="C7SnOFBn8U"]:not([data-cl-dirty]) { top: 6445px !important; }
      [data-node-id="FPUljmXcga"]:not([data-cl-dirty]) { top: 6545px !important; }
      [data-node-id="MS1WecbpnD"]:not([data-cl-dirty]) { top: 6645px !important; }
      [data-node-id="aNrU4FfbYG"]:not([data-cl-dirty]) [data-transition-key],
      [data-node-id="sdpPG_Y1Kn"]:not([data-cl-dirty]) [data-transition-key],
      [data-node-id="1pOJTj0ll2"]:not([data-cl-dirty]) [data-transition-key],
      [data-node-id="rAfn94HnXA"]:not([data-cl-dirty]) [data-transition-key],
      [data-node-id="0hXPQPqQ7h"]:not([data-cl-dirty]) [data-transition-key],
      [data-node-id="C7SnOFBn8U"]:not([data-cl-dirty]) [data-transition-key],
      [data-node-id="FPUljmXcga"]:not([data-cl-dirty]) [data-transition-key],
      [data-node-id="MS1WecbpnD"]:not([data-cl-dirty]) [data-transition-key] {
        opacity: 1 !important;
        visibility: visible !important;
        transform: none !important;
        transition: none !important;
      }
      [data-node-id="aNrU4FfbYG"]:not([data-cl-dirty]) img,
      [data-node-id="sdpPG_Y1Kn"]:not([data-cl-dirty]) img,
      [data-node-id="1pOJTj0ll2"]:not([data-cl-dirty]) img,
      [data-node-id="rAfn94HnXA"]:not([data-cl-dirty]) img {
        object-fit: contain !important;
        width: 100% !important;
        height: 100% !important;
      }
      [data-node-id="0hXPQPqQ7h"]:not([data-cl-dirty]) [contenteditable],
      [data-node-id="C7SnOFBn8U"]:not([data-cl-dirty]) [contenteditable],
      [data-node-id="FPUljmXcga"]:not([data-cl-dirty]) [contenteditable],
      [data-node-id="MS1WecbpnD"]:not([data-cl-dirty]) [contenteditable] {
        background: transparent !important;
        text-align: center !important;
      }
    `);
    const tlStaticIds = [
      'aNrU4FfbYG', 'sdpPG_Y1Kn', '1pOJTj0ll2', 'rAfn94HnXA',
      '0hXPQPqQ7h', 'C7SnOFBn8U', 'FPUljmXcga', 'MS1WecbpnD',
    ];
    for (const id of tlStaticIds) {
      const el = clean(id);
      if (!el) continue;
      el.dataset.clStaticCover = 'true';
      el.classList.add('is-revealed');
      const tk = el.querySelector<HTMLElement>('[data-transition-key]');
      if (tk) {
        tk.dataset.clStaticCover = 'true';
        tk.classList.add('is-revealed');
      }
    }
  }
  if (slug === 'thiep-cuoi-108') {
    const serifFont108 = '"Times New Roman", "PlayfairDisplay", serif';
    for (const [first, second, top] of [['b3zyDkOffb', 'C2OBGkecYZ', 2928.12], ['7jO4MF2JOA', 'RuN9GQpO3J', 3438.667]] as const) {
      const paragraph = clean(first)?.querySelector<HTMLElement>('[contenteditable]');
      if (paragraph) text(second, { top: `${top + paragraph.scrollHeight + 18}px`, left: '12px', width: '476px' });
    }
    text('jw7q0P2Z3K', { top: '2620px', left: '12px', width: '476px' });
    text('GxtXNR6sVH', { height: 'auto' }, { 'font-family': serifFont108, 'font-size': '18.5px', 'line-height': '1.45' });
    text('HbDIZHH3lo', { left: '256px', top: '8332px', width: '232px', height: 'auto' }, { 'font-family': serifFont108, 'font-size': '16.5px', 'line-height': '1.45', 'white-space': 'normal', 'letter-spacing': 'normal' });
    for (const id of ['cgb_Siaip7', 'kwnXzrLmXK']) text(id, { left: '256px', width: '112px', height: 'auto' }, { 'font-family': serifFont108, 'font-size': '16.5px', 'line-height': '1.35', 'white-space': 'nowrap', 'word-break': 'keep-all', 'letter-spacing': 'normal' });
    for (const id of ['DIV2szkA1h', 'aH11r2x95A']) text(id, { left: '368px', width: '124px', height: 'auto' }, { 'font-family': serifFont108, 'font-size': '17px', 'line-height': '1.35', 'white-space': 'nowrap', 'word-break': 'keep-all', 'letter-spacing': 'normal' });
  }
  if (slug === 'thiep-cuoi-165') {
    place('HSjE1V9NY1', { height: 'auto', 'min-height': '166px' });
    const root165 = doc.getElementById('root-page-container');
    if (root165 && !root165.hasAttribute('data-cl-dirty') && !doc.getElementById('cl165-footer-accent')) {
      style('cl165-footer-accent-style', `
        @keyframes cl165HeartBeat {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50% { transform: scale(1.14); opacity: 1; }
        }
        #cl165-footer-accent {
          position: absolute;
          top: 6596px;
          left: 90px;
          width: 320px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          z-index: 46;
          pointer-events: none;
        }
        #cl165-footer-accent span.cl165-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(160, 108, 60, 0.5), transparent);
        }
        #cl165-footer-accent span.cl165-heart {
          color: #a45b3e;
          font-size: 13px;
          line-height: 1;
          animation: cl165HeartBeat 2.6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          #cl165-footer-accent span.cl165-heart { animation: none !important; }
        }
      `);
      const accent = doc.createElement('div');
      accent.id = 'cl165-footer-accent';
      accent.setAttribute('aria-hidden', 'true');
      accent.innerHTML = '<span class="cl165-line"></span><span class="cl165-heart">♥</span><span class="cl165-line"></span>';
      root165.append(accent);
    }
    text('JXztsReyDb', { top: '6624px', left: '16px', width: '468px', height: 'auto' }, { 'font-family': '"PlayfairDisplay", "Times New Roman", serif', 'font-size': '20px', 'line-height': '1.45', color: '#72402b', 'text-align': 'center' });
    const footer = clean('JXztsReyDb');
    for (const surface of footer ? [footer, ...footer.querySelectorAll<HTMLElement>('[data-transition-key]')] : []) {
      surface.dataset.clStaticCover = 'true';
      surface.style.setProperty('opacity', '1', 'important');
      surface.style.setProperty('transform', 'none', 'important');
    }
    setCanvasHeight('6696px');
  }
  if (slug === 'thiep-cuoi-86') {
    place('xExGJ7kh1s', { top: '7184px' });
    const root86 = doc.getElementById('root-page-container');
    if (root86 && !root86.hasAttribute('data-cl-dirty')) {
      let thanks = doc.getElementById('cl86-footer-thanks');
      if (!thanks) {
        thanks = doc.createElement('div');
        thanks.id = 'cl86-footer-thanks';
        root86.append(thanks);
      }
      thanks.style.cssText = 'position:absolute;top:7074px;left:30px;width:440px;margin:0;text-align:center;font:400 18px/1.55 "PlayfairDisplay","Times New Roman",serif;color:#57513a;z-index:60;';
      thanks.innerHTML =
        '<div style="font-size:13px;letter-spacing:6px;color:#8e7d5b;margin-bottom:6px;">— ✦ —</div>'
        + '<div style="font-size:21px;font-weight:600;color:#4a432e;margin-bottom:4px;">Minh Đức &amp; Ngân Hà</div>'
        + '<div style="font-size:17px;color:#57513a;">Cảm ơn bạn đã dành thời gian đến chung vui cùng chúng mình!</div>';
      setCanvasHeight('7262px');
    }
  }
  const qrPhoto = (id: string, rect: Record<string, string>, qrUrl: string, label: string, cardCss: string) => {
    const el = clean(id);
    if (!el) return;
    place(id, rect);
    el.classList.remove('text-box-component', 'qr-box-component', 'animation-wobble');
    el.dataset.clQrPhoto = 'true';
    el.dataset.clQrLabel = label;
    el.setAttribute('aria-label', label);
    el.style.removeProperty('animation-name');
    el.style.setProperty('animation', 'none', 'important');
    const host = el.querySelector<HTMLElement>('[data-transition-key]') || el;
    el.querySelectorAll<HTMLElement>('[style*="animation"], .animation-wobble').forEach(animEl => {
      animEl.classList.remove('animation-wobble');
      animEl.style.removeProperty('animation-name');
      animEl.style.setProperty('animation', 'none', 'important');
    });
    const existingWrap = host.querySelector<HTMLElement>('.photo-component .photo-bg-wrap');
    const hasCustomBg = existingWrap && existingWrap.style.backgroundImage && !existingWrap.closest('.qr-box-component');
    if (!hasCustomBg || host.querySelector('[contenteditable], .text-box-component, .qr-box-component')) {
      const preservedBg = existingWrap && !existingWrap.closest('.qr-box-component') && existingWrap.style.backgroundImage
        ? existingWrap.style.backgroundImage : `url("${qrUrl}")`;
      const photo = doc.createElement('div');
      photo.className = 'photo-component';
      photo.style.cssText = 'width:100%;height:100%;box-sizing:border-box;overflow:hidden;';
      const bgWrap = doc.createElement('div');
      bgWrap.className = 'photo-bg-wrap';
      bgWrap.style.cssText = 'width:100%;height:100%;background-size:contain;background-position:center;background-repeat:no-repeat;';
      bgWrap.style.backgroundImage = preservedBg;
      photo.append(bgWrap);
      host.replaceChildren(photo);
    }
    style(`cl-qr-photo-${id}`, `
      [data-node-id="${id}"]:not([data-cl-dirty]) > [data-transition-key],
      [data-node-id="${id}"]:not([data-cl-dirty]) .photo-component {
        width: 100% !important;
        height: 100% !important;
      }
      [data-node-id="${id}"]:not([data-cl-dirty]) .photo-component {
        ${cardCss}
      }
      [data-node-id="${id}"]:not([data-cl-dirty]) .photo-bg-wrap {
        width: 100% !important;
        height: 100% !important;
        background-size: contain !important;
        background-position: center !important;
        background-repeat: no-repeat !important;
      }
    `);
  };
  const countdownFrame = (
    id: string,
    rect: Record<string, string>,
    theme: { cardBg: string; cardBorder: string; cardShadow: string; captionColor: string; tileBg: string; tileBorder: string; tileShadow: string; numColor: string; unitColor: string; },
  ) => {
    const el = clean(id);
    if (!el) return;
    place(id, rect);
    el.dataset.clCountdownFramed = 'true';
    const box = el.querySelector<HTMLElement>('.countdown');
    const frameHost = box?.parentElement;
    if (frameHost && !frameHost.querySelector('[data-cl-countdown-caption]')) {
      const caption = doc.createElement('div');
      caption.dataset.clCountdownCaption = 'true';
      caption.textContent = 'ĐẾM NGƯỢC ĐẾN NGÀY TRỌNG ĐẠI';
      frameHost.prepend(caption);
    }
    style(`cl-countdown-frame-${id}`, `
      [data-node-id="${id}"][data-cl-countdown-framed]:not([data-cl-dirty]) .countdown {
        display: flex !important;
        flex-direction: row !important;
        align-items: stretch !important;
        justify-content: space-between !important;
        gap: 10px !important;
        width: 100% !important;
        height: auto !important;
        background: transparent !important;
        background-color: transparent !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      [data-node-id="${id}"][data-cl-countdown-framed]:not([data-cl-dirty]) [data-cl-countdown-caption] {
        flex: 0 0 auto;
        font: 600 10.5px/1.2 Arial, sans-serif !important;
        letter-spacing: 1.4px !important;
        text-transform: uppercase !important;
        color: ${theme.captionColor} !important;
        text-align: center !important;
        white-space: nowrap !important;
      }
      [data-node-id="${id}"][data-cl-countdown-framed]:not([data-cl-dirty]) .countdown > div {
        flex: 1 1 0 !important;
        min-width: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 2px !important;
        padding: 7px 4px !important;
        box-sizing: border-box !important;
        border-radius: 10px !important;
        background: ${theme.tileBg} !important;
        background-color: ${theme.tileBg} !important;
        border: 1px solid ${theme.tileBorder} !important;
        box-shadow: ${theme.tileShadow} !important;
      }
      [data-node-id="${id}"][data-cl-countdown-framed]:not([data-cl-dirty]) .countdown > div > div:first-child {
        font: 700 22px/1.1 Arial, sans-serif !important;
        color: ${theme.numColor} !important;
      }
      [data-node-id="${id}"][data-cl-countdown-framed]:not([data-cl-dirty]) .countdown > div > div:last-child {
        font: 500 11px/1.2 Arial, sans-serif !important;
        color: ${theme.unitColor} !important;
      }
    `);
    if (frameHost && box) {
      frameHost.style.setProperty('display', 'flex', 'important');
      frameHost.style.setProperty('flex-direction', 'column', 'important');
      frameHost.style.setProperty('justify-content', 'center', 'important');
      frameHost.style.setProperty('align-items', 'stretch', 'important');
      frameHost.style.setProperty('gap', '8px', 'important');
      frameHost.style.setProperty('padding', '10px 14px 12px', 'important');
      frameHost.style.setProperty('box-sizing', 'border-box', 'important');
      frameHost.style.setProperty('border-radius', '14px', 'important');
      frameHost.style.setProperty('background', theme.cardBg, 'important');
      frameHost.style.setProperty('border', `1.5px solid ${theme.cardBorder}`, 'important');
      frameHost.style.setProperty('box-shadow', theme.cardShadow, 'important');
      frameHost.style.setProperty('width', '100%', 'important');
      frameHost.style.setProperty('height', '100%', 'important');
    }
  };
  const luxuryGiftCard = (
    id: string,
    rect: Record<string, string>,
    theme: { accent: string; accentDark: string; gold: string; softBg: string; },
  ) => {
    const el = clean(id);
    if (!el) return;
    place(id, rect);
    el.dataset.clGiftStyled = 'true';
    el.querySelectorAll<HTMLElement>('.animation-wobble, [style*="animation"]').forEach(animEl => {
      animEl.classList.remove('animation-wobble');
      animEl.style.setProperty('animation', 'none', 'important');
    });
    const qrBox = el.querySelector<HTMLElement>('.qr-box-component');
    if (!qrBox) return;
    if (!qrBox.querySelector('[data-cl-gift-card]')) {
      const card = doc.createElement('div');
      card.dataset.clGiftCard = 'true';
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.setAttribute('aria-label', 'Mở hộp mừng cưới');
      card.innerHTML = `
        <div class="cl-gift-inner">
          <svg class="cl-gift-icon" viewBox="0 0 64 46" width="54" height="39" aria-hidden="true">
            <rect x="2" y="5" width="60" height="38" rx="6" fill="#fffaf3" stroke="${theme.accent}" stroke-width="2"/>
            <path d="M4 9 L32 27 L60 9" fill="none" stroke="${theme.gold}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M4 40 L23 23 M60 40 L41 23" fill="none" stroke="${theme.gold}" stroke-width="1.4" stroke-opacity="0.7" stroke-linecap="round"/>
            <circle cx="32" cy="24" r="9.5" fill="${theme.accent}" stroke="#fffaf3" stroke-width="1.6"/>
            <path d="M32 28.5 C27.2 25.4 26.8 20.8 29.5 19.6 C31 19 32 20.3 32 20.3 C32 20.3 33 19 34.5 19.6 C37.2 20.8 36.8 25.4 32 28.5 Z" fill="#fffaf3"/>
          </svg>
          <div class="cl-gift-subtitle">Gửi lời chúc &amp; tấm lòng đến cô dâu chú rể</div>
          <span class="cl-gift-cta">Mở hộp mừng cưới</span>
        </div>
      `;
      qrBox.append(card);
    }
    style(`cl-luxury-gift-${id}`, `
      @keyframes clGiftFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-3px); }
      }
      [data-node-id="${id}"][data-cl-gift-styled]:not([data-cl-dirty]) .qr-box-component {
        position: relative !important;
        width: 100% !important;
        height: 100% !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: transparent !important;
      }
      [data-node-id="${id}"][data-cl-gift-styled]:not([data-cl-dirty]) .qr-box-component > :not([data-cl-gift-card]) {
        display: none !important;
      }
      [data-node-id="${id}"][data-cl-gift-styled]:not([data-cl-dirty]) [data-cl-gift-card] {
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        padding: 8px;
        border-radius: 16px;
        background: linear-gradient(155deg, #fffdf9 0%, ${theme.softBg} 100%);
        border: 1.5px solid ${theme.gold};
        box-shadow: 0 10px 24px rgba(32, 20, 14, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.9);
        cursor: pointer;
        animation: clGiftFloat 3.6s ease-in-out infinite;
        transition: transform 0.25s ease, box-shadow 0.25s ease;
      }
      [data-node-id="${id}"][data-cl-gift-styled]:not([data-cl-dirty]) [data-cl-gift-card]:hover {
        box-shadow: 0 14px 28px rgba(32, 20, 14, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.95);
      }
      [data-node-id="${id}"][data-cl-gift-styled]:not([data-cl-dirty]) .cl-gift-inner {
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        padding: 14px 16px;
        border-radius: 11px;
        border: 1px solid ${theme.gold};
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        text-align: center;
      }
      [data-node-id="${id}"][data-cl-gift-styled]:not([data-cl-dirty]) .cl-gift-subtitle {
        font: 500 13.5px/1.45 "Be Vietnam Pro", Arial, sans-serif;
        color: #4b3d38;
        max-width: 240px;
      }
      [data-node-id="${id}"][data-cl-gift-styled]:not([data-cl-dirty]) .cl-gift-cta {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 9px 20px;
        border-radius: 999px;
        background: linear-gradient(135deg, ${theme.accent} 0%, ${theme.accentDark} 100%);
        color: #fffaf5 !important;
        font: 600 13px/1 "Be Vietnam Pro", Arial, sans-serif;
        letter-spacing: 0.4px;
        box-shadow: 0 4px 12px rgba(24, 14, 10, 0.22);
      }
      @media (prefers-reduced-motion: reduce) {
        [data-node-id="${id}"] [data-cl-gift-card] { animation: none !important; transition: none !important; }
      }
    `);
    const trigger = qrBox.querySelector<HTMLElement>('[data-cl-gift-card]');
    if (trigger && trigger.dataset.clGiftBound !== 'true') {
      trigger.dataset.clGiftBound = 'true';
      const openFallbackModal = () => {
        const isEditor = Boolean(
          doc.body?.classList.contains('cl-editor-mode') ||
          doc.getElementById('root-page-container')?.classList.contains('cl-editor-active') ||
          doc.getElementById('lovea-studio-editor-styles')
        );
        if (isEditor || doc.getElementById('cinelove-gift-qr-modal') || doc.querySelector('[data-cl-gift-modal]')) return;
        const overlay = doc.createElement('div');
        overlay.dataset.clGiftModal = 'true';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Hộp quà mừng cưới');
        overlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(18,12,10,0.68);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Be Vietnam Pro",Arial,sans-serif;';
        overlay.innerHTML = `
          <div style="width:100%;max-width:410px;background:#fffdf9;border:1.5px solid ${theme.gold};border-radius:18px;padding:20px 18px 18px;box-shadow:0 20px 48px rgba(0,0,0,0.28);position:relative;color:#2b2320;text-align:center;">
            <button type="button" data-cl-gift-close="true" aria-label="Đóng hộp mừng cưới" style="position:absolute;top:12px;right:12px;width:30px;height:30px;border-radius:50%;border:1px solid #e2d8ce;background:#fff;color:#4a3f3a;font-size:16px;cursor:pointer;display:grid;place-items:center;">×</button>
            <div style="font:700 17px/1.3 'Be Vietnam Pro',Arial,sans-serif;color:${theme.accent};margin-bottom:4px;">Hộp Quà Mừng Cưới</div>
            <div style="font:400 12.5px/1.45 'Be Vietnam Pro',Arial,sans-serif;color:#6c5c55;margin-bottom:14px;">Quét mã QR để gửi lời chúc &amp; tấm lòng đến cô dâu chú rể</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div style="background:${theme.softBg};border:1px solid ${theme.gold};border-radius:12px;padding:10px 6px;">
                <img src="/legacy/cinelove/assets/qr-demo-groom.svg" alt="QR Chú rể" style="width:100%;max-width:136px;aspect-ratio:1/1;background:#fff;padding:6px;border-radius:8px;box-sizing:border-box;display:block;margin:0 auto 8px;"/>
                <div style="font:600 11.5px/1.3 'Be Vietnam Pro',Arial,sans-serif;color:${theme.accentDark};white-space:nowrap;">Mừng cưới Chú rể</div>
              </div>
              <div style="background:${theme.softBg};border:1px solid ${theme.gold};border-radius:12px;padding:10px 6px;">
                <img src="/legacy/cinelove/assets/qr-demo-bride.svg" alt="QR Cô dâu" style="width:100%;max-width:136px;aspect-ratio:1/1;background:#fff;padding:6px;border-radius:8px;box-sizing:border-box;display:block;margin:0 auto 8px;"/>
                <div style="font:600 11.5px/1.3 'Be Vietnam Pro',Arial,sans-serif;color:${theme.accentDark};white-space:nowrap;">Mừng cưới Cô dâu</div>
              </div>
            </div>
          </div>
        `;
        const closeModal = () => {
          doc.removeEventListener('keydown', onKeyDown);
          overlay.remove();
        };
        const onKeyDown = (ke: KeyboardEvent) => {
          if (ke.key === 'Escape') closeModal();
        };
        overlay.addEventListener('click', ev => {
          const targetEl = ev.target && typeof (ev.target as HTMLElement).closest === 'function' ? (ev.target as HTMLElement) : null;
          if (ev.target === overlay || targetEl?.closest('[data-cl-gift-close]')) {
            closeModal();
          }
        });
        doc.addEventListener('keydown', onKeyDown);
        doc.body.append(overlay);
      };
      trigger.addEventListener('click', () => {
        doc.defaultView?.setTimeout(openFallbackModal, 0);
      });
      trigger.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          trigger.click();
        }
      });
    }
  };

  if (slug === 'thiep-cuoi-9') {
    text('-vSC1QoDUj', { left: '292px', width: '188px', top: '1250px', height: 'auto' }, { 'font-size': '19px', 'line-height': '1.5', 'text-align': 'center' });
    text('aN5huGVD1o', { left: '292px', width: '188px', top: '1320px', height: 'auto' }, { 'font-size': '18px', 'line-height': '1.6', 'text-align': 'center' });
    text('roFrUG_Y5b', { left: '40px', width: '420px', top: '1854px' }, { 'text-align': 'center' });
    text('X6EzzlKlAG', { left: '40px', width: '420px', top: '1896px', height: 'auto' }, { 'font-size': '18px', 'line-height': '1.45', 'text-align': 'center' });
    text('6eIUYrxeoo', { left: '40px', width: '420px', top: '6800px', height: 'auto' }, { 'font-size': '18px', 'line-height': '1.5', 'text-align': 'center' });
  }
  if (slug === 'thiep-cuoi-37') {
    // Preserve the animated GIF and its entrance, with the poem below it.
    place('Iy_tk9XxJW', { left: '160px', top: '1655px', width: '180px', height: '135px' });
    text('63erIl1Kjz', { left: '40px', top: '1810px', width: '420px', height: 'auto' }, { 'font-size': '20px', 'line-height': '1.5', 'text-align': 'center' });
    text('7H_i9w9B5z', { left: '106.5px', width: '287px' });
    place('8PydPYsVuF', { left: '94px', top: '6112px', width: '312px', height: '71px', 'z-index': '25' });
    place('VXvVDBpzLG', { left: '26px', top: '6105px', width: '78px', height: '78px', 'z-index': '22' });
    place('_ATJRYrdKK', { left: '405px', top: '6107px', width: '76px', height: '76px', 'z-index': '22' });
    style('cl-37-countdown-symmetry', `
      [data-node-id="8PydPYsVuF"]:not([data-cl-dirty]) .countdown { --spacing: 16px !important; gap: 16px !important; }
    `);
  }
  if (slug === 'thiep-cuoi-22') {
    const chapters = [
      { title: '31VGLSVWCR', subtitle: 'DJQehZdSUe', pill: 'P8UhNGqpdb', top: 3400, dots: ['KZC1WQihBP', 'rsBd7jQcvA', 'mar9XxIc_z'] },
      { title: 'ewdpTrBR7K', subtitle: 'fTlCD2AEsU', pill: 'Pufm-MTLdS', top: 4620, dots: ['bP78vy18V2', 'qEau1izGT5', 'N1JrhpSFgY'] },
      { title: 'NR8tPaIHCg', subtitle: 'L25I1WrIuf', pill: 'UbF6ivncPx', top: 5804, dots: ['nT8tpi-3wU', 'N6wgs17fpx', 'AYnB250kr_'] },
    ];
    for (const chapter of chapters) {
      text(chapter.title, { left: '100px', top: `${chapter.top}px`, width: '300px', height: '36px' }, { 'font-size': '25px', 'line-height': '1.4', 'text-align': 'center' });
      place(chapter.pill, { left: '194px', top: `${chapter.top + 49}px`, width: '112px', height: '32px' });
      text(chapter.subtitle, { left: '194px', top: `${chapter.top + 51}px`, width: '112px', height: '28px' }, { 'font-size': '21px', 'line-height': '1.25', 'text-align': 'center' });
      chapter.dots.forEach((id, index) => place(id, { left: '132px', top: `${chapter.top + index * 20}px`, width: '9px', height: '9px' }));
    }
  }
  if (slug === 'thiep-cuoi-27') {
    text('dAefYES8EY', { left: '80px', top: '8524px', width: '340px', height: '36px' }, { 'text-align': 'center', 'font-size': '24px' });
    place('0AVsAuCbaf', { left: '174px', top: '8514px', width: '58px', height: '58px' });
    place('dfJNUwHFni', { left: '76px', top: '8590px', width: '348px', height: '228px' });
    const rows = [
      ['PkIwUz5OCH', 'R02ED21u93', 'eohifp6Zyw'],
      ['0USJYnkQHu', 'PAsfOgTKiV', 'tpVO4ImTrm'],
      ['YJa0VpWQY5', 'vQeLfwLuU7', 'LvzQNtMfm2'],
    ];
    rows.forEach(([label, icon, line], index) => {
      const top = 8604 + index * 70;
      place(icon, { left: '104px', top: `${top + 6}px`, width: '36px', height: '36px' });
      place(line, { left: '158px', top: `${top}px`, width: '2px', height: '52px' });
      text(label, { left: '181px', top: `${top}px`, width: '230px', height: 'auto' }, { 'font-size': '20px', 'line-height': '1.3', 'text-align': 'left' });
    });
    place('-ZKkcjMgNY', { left: '110px', top: '8840px', width: '280px', height: '277px' });
  }
  if (slug === 'thiep-cuoi-79') {
    text('Zc10Bkvzsg', { left: '40px', top: '5020px', width: '420px', height: '38px', 'z-index': '80' }, { 'font-size': '27px', 'line-height': '1.3', 'text-align': 'center' });
    place('Fqs2K144n2', { left: '92px', top: '5120px', width: '140px', height: '140px' });
    place('tGeTfYG5fs', { left: '268px', top: '5120px', width: '140px', height: '158px' });
  }
  if (slug === 'thiep-cuoi-70') {
    place('NDcRfEGF2-', { left: '232px', top: '3092px', width: '240px', height: '359px' });
    text('ZtMWKMSdSH', { left: '24px', top: '3118px', width: '182px', height: 'auto', 'z-index': '28' }, { 'font-size': '21px', 'line-height': '1.5', 'text-align': 'center' });
    text('buWoldN4A-', { left: '24px', top: '3295px', width: '182px', height: 'auto', 'z-index': '28' }, { 'font-size': '18px', 'line-height': '1.5', 'text-align': 'center' });
  }
  if (slug === 'thiep-cuoi-66') {
    // The final texture was 1504px tall although the actual footer ends at 13155.
    place('D2sEsVthdK', { height: '1193px' });
    const trim = () => {
      const root = doc.getElementById('root-page-container');
      const win = doc.defaultView;
      if (!root || !win || root.hasAttribute('data-cl-dirty')) return;
      const bounds = root.getBoundingClientRect();
      const scale = bounds.width / root.offsetWidth;
      if (!scale) return;
      let bottom = 0;
      root.querySelectorAll<HTMLElement>('[data-node-id]').forEach(el => {
        if (el.parentElement?.closest('[data-node-id]') || win.getComputedStyle(el).position !== 'absolute' || !el.getClientRects().length) return;
        bottom = Math.max(bottom, (el.getBoundingClientRect().bottom - bounds.top) / scale);
      });
      if (bottom < 400) return;
      const height = `${Math.ceil(bottom + 50)}px`;
      root.style.setProperty('height', height, 'important');
      root.style.setProperty('min-height', height, 'important');
      for (const child of root.children) {
        if (child instanceof win.HTMLElement && child.style.height && !child.hasAttribute('data-node-id')) child.style.height = height;
      }
    };
    if (doc.fonts?.status === 'loading') void doc.fonts.ready.then(trim);
    else trim();
  }
  if (slug === 'thiep-cuoi-74') {
    text('P2afXXEWAi', { left: '24px', top: '1262px', width: '452px', height: 'auto', 'z-index': '25' }, { 'font-size': '15px', 'line-height': '1.75', 'text-align': 'center' });
    text('qUWH11qpW0', { left: '40px', top: '4254px', width: '420px', height: 'auto', 'z-index': '65' }, { 'font-size': '29px', 'line-height': '1.3', 'text-align': 'center' });
    place('_N5E6HCBzC', { top: '4320px' });
    const caption = clean('m63fo8_lR3')?.querySelector<HTMLElement>('[contenteditable]');
    // The source deliberately split each word into a block. A single-line
    // caption needs those authored blocks flattened as well as a wider box.
    if (caption) caption.textContent = 'Niềm hạnh phúc';
    text('m63fo8_lR3', { left: '32px', top: '5202px', width: '436px', height: 'auto' }, { 'font-size': '26px', 'line-height': '1.3', 'text-align': 'center' });
    text('krMSmFbpci', { left: '0px', top: '7798px', width: '500px', height: 'auto', 'z-index': '72' }, { 'line-height': '1.2', 'text-align': 'center' });
    const dateEl74 = clean('OqjDDs1WfL')?.querySelector<HTMLElement>('[contenteditable]');
    if (dateEl74 && /tháng11/i.test(dateEl74.innerHTML)) {
      dateEl74.innerHTML = dateEl74.innerHTML.replace(/tháng11/gi, 'tháng 11');
    }
    const countdown = clean('GXuNvIQgBf');
    countdown?.setAttribute('data-cl-countdown-cards', 'true');
    style('cl-74-countdown-cards', `
      [data-cl-countdown-cards]:not([data-cl-dirty]) .countdown { background:transparent!important;gap:12px!important;align-items:stretch!important;font-family:Arial,sans-serif!important; }
      [data-cl-countdown-cards]:not([data-cl-dirty]) .countdown>div { flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:4px;padding:10px 4px;box-sizing:border-box;background:#fff6f0!important;border:1px solid #dac7bc;border-radius:10px;color:#71382c!important;box-shadow:0 3px 10px #71382c0d; }
      [data-cl-countdown-cards]:not([data-cl-dirty]) .countdown>div>div:first-child { font-size:25px;font-weight:600;line-height:1.1; }
      [data-cl-countdown-cards]:not([data-cl-dirty]) .countdown>div>div:last-child { font-size:12px;line-height:1.2; }
    `);
  }

  if (slug === 'thiep-cuoi-32' || slug === 'thiep-cuoi-75') {
    const id = slug === 'thiep-cuoi-32' ? 'lIzcD16-jF' : 'sSSTgaPhSs';
    const calendar = clean(id)?.querySelector<HTMLElement>('.calendar');
    if (calendar) {
      let selectedDate = '';
      try {
        const source = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}');
        selectedDate = source.nodes?.[id]?.props?.selectedDate || '';
      } catch { /* No invented date when archived source data is missing. */ }
      const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(selectedDate);
      if (match) {
        const [, year, month] = match;
        let header = calendar.querySelector<HTMLElement>('[data-cl-calendar-heading]');
        if (!header) {
          header = doc.createElement('div'); header.dataset.clCalendarHeading = 'true';
          const weeks = doc.createElement('div'); weeks.dataset.clCalendarWeekdays = 'true';
          for (const day of ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']) {
            const cell = doc.createElement('span'); cell.textContent = day; weeks.append(cell);
          }
          calendar.prepend(header, weeks);
        }
        header.textContent = `THÁNG ${Number(month)} · ${year}`;
        calendar.dataset.clCompleteCalendar = 'true';
        calendar.setAttribute('aria-label', `Lịch tháng ${Number(month)} năm ${year}, ngày cưới ${Number(match[3])}`);
      }
    }
    style(`cl-complete-calendar-${slug}`, `
      [data-node-id="${id}"]:not([data-cl-dirty]) .calendar[data-cl-complete-calendar] { display:flex!important;flex-direction:column!important;box-sizing:border-box;padding:10px!important;gap:0!important;font-size:16px!important; }
      [data-node-id="${id}"]:not([data-cl-dirty]) [data-cl-calendar-heading] { flex:0 0 30px;text-align:center;font:600 18px/30px Arial,sans-serif;letter-spacing:1px; }
      [data-node-id="${id}"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] { flex:0 0 28px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));align-items:center;text-align:center;font:600 12px Arial,sans-serif; }
      [data-node-id="${id}"]:not([data-cl-dirty]) .calendar[data-cl-complete-calendar]>.template-three { display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr))!important;flex:1;min-height:0!important;height:auto!important;box-sizing:border-box;padding:0!important;background:transparent!important;grid-auto-rows:1fr!important; }
      [data-node-id="${id}"]:not([data-cl-dirty]) .calendar[data-cl-complete-calendar]>.template-three>div { display:flex;align-items:center;justify-content:center;width:auto!important;min-height:0!important; }
    `);
  }

  if (slug === 'thiep-cuoi-25' && !doc.querySelector('[data-cl-entry-cover]')) {
    // No opening metadata was exported for this template. Add an explicit,
    // gesture-gated cover rather than running the invitation on initial load.
    const cover = doc.createElement('div');
    cover.className = 'card-opening-container'; cover.dataset.clEntryCover = 'true';
    cover.setAttribute('role', 'button'); cover.tabIndex = 0; cover.setAttribute('aria-label', 'Chạm để mở thiệp');
    cover.innerHTML = '<div class="cl-entry-door cl-entry-door--left"></div><div class="cl-entry-door cl-entry-door--right"></div><div class="cl-entry-seal" aria-hidden="true">囍</div>';
    style('cl-25-entry-cover', `
      [data-cl-entry-cover] { position:fixed!important;inset:0!important;width:100%!important;height:100%!important;z-index:99999!important;cursor:pointer;background:transparent!important;overflow:hidden; }
      [data-cl-entry-cover] .cl-entry-door { position:absolute;top:0;bottom:0;width:50.2%;background:#fffbf3;transition:transform .95s cubic-bezier(.22,1,.36,1); }
      [data-cl-entry-cover] .cl-entry-door:after { content:'';position:absolute;inset:24px 12px;border:1px solid #ba1c23;border-radius:3px; }
      [data-cl-entry-cover] .cl-entry-door--left { left:0; }
      [data-cl-entry-cover] .cl-entry-door--right { right:0; }
      [data-cl-entry-cover] .cl-entry-seal { position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:104px;height:104px;border:1px solid #b71b22;border-radius:50%;color:#b71b22;background:#fffbf3;font:64px serif;transition:opacity .3s ease; }
      html[data-cl-cover-open="true"] [data-cl-entry-cover] .cl-entry-door--left { transform:translateX(-103%); }
      html[data-cl-cover-open="true"] [data-cl-entry-cover] .cl-entry-door--right { transform:translateX(103%); }
      html[data-cl-cover-open="true"] [data-cl-entry-cover] .cl-entry-seal { opacity:0; }
      @media(prefers-reduced-motion:reduce) { [data-cl-entry-cover] .cl-entry-door,[data-cl-entry-cover] .cl-entry-seal { transition:none; } }
    `);
    doc.documentElement.dataset.clCoverOpen = 'false';
    cover.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); cover.click(); }
    });
    cover.addEventListener('click', () => {
      if (doc.documentElement.hasAttribute('data-cl-shared-opening')) return;
      doc.documentElement.dataset.clCoverOpen = 'true';
      cover.style.pointerEvents = 'none';
      doc.defaultView?.setTimeout(() => { cover.style.display = 'none'; }, 1050);
      doc.dispatchEvent(new (doc.defaultView?.CustomEvent || CustomEvent)('cl:cover-open'));
    });
    doc.body.append(cover);
  }

  if (slug === 'thiep-cuoi-102') {
    const cardCss = 'background:#ffffff!important;border-radius:6px!important;padding:8px!important;box-sizing:border-box!important;box-shadow:0 2px 8px rgba(104,14,14,0.18)!important;';
    qrPhoto('0i_tp_R5fr', { left: '171px', top: '2871px', width: '152px', height: '152px', 'z-index': '64' }, '/legacy/cinelove/assets/qr-demo-groom.svg', '📱 Ảnh mã QR Chú rể (Anh Tuấn)', cardCss);
    qrPhoto('E1jKy9P2zo', { left: '175px', top: '3177px', width: '152px', height: '152px', 'z-index': '64' }, '/legacy/cinelove/assets/qr-demo-bride.svg', '📱 Ảnh mã QR Cô dâu (Thu Trang)', cardCss);
  }
  if (slug === 'thiep-cuoi-63') {
    const cardCss = 'background:#ffffff!important;border-radius:5px!important;padding:5px!important;box-sizing:border-box!important;box-shadow:0 2px 6px rgba(31,79,54,0.2)!important;';
    qrPhoto('hIuYp-Hsru', { left: '103.5px', top: '4633px', width: '88px', height: '88px', 'z-index': '95' }, '/legacy/cinelove/assets/qr-demo-bride.svg', '📱 Ảnh mã QR Cô dâu (Minh Anh)', cardCss);
    qrPhoto('sf25a1L_R2', { left: '328px', top: '4633px', width: '88px', height: '88px', 'z-index': '96' }, '/legacy/cinelove/assets/qr-demo-groom.svg', '📱 Ảnh mã QR Chú rể (Duy Nghĩa)', cardCss);
  }
  if (slug === 'thiep-cuoi-62') {
    const cardCss = 'background:#ffffff!important;border-radius:8px!important;padding:5px!important;box-sizing:border-box!important;border:1.5px solid #d5c7e8!important;box-shadow:0 3px 10px rgba(84,62,118,0.14)!important;';
    qrPhoto('z1C6BWjtU-', { left: '365px', top: '6601.5px', width: '96px', height: '96px', 'z-index': '89' }, '/legacy/cinelove/assets/qr-demo-bride.svg', '📱 Ảnh mã QR Cô dâu (Nguyễn Thị My)', cardCss);
    qrPhoto('45gEYJf1Cs', { left: '35px', top: '6832.5px', width: '96px', height: '96px', 'z-index': '90' }, '/legacy/cinelove/assets/qr-demo-groom.svg', '📱 Ảnh mã QR Chú rể (Lê Trọng Nhân)', cardCss);
  }
  if (slug === 'thiep-cuoi-92') {
    countdownFrame('rP6XbFWYif', { left: '42px', top: '4549px', width: '416px', height: '99px', 'z-index': '63' }, {
      cardBg: '#fffdf8',
      cardBorder: 'rgba(127, 5, 5, 0.24)',
      cardShadow: '0 6px 18px rgba(88, 22, 18, 0.08)',
      captionColor: '#7f0505',
      tileBg: '#faf4eb',
      tileBorder: 'rgba(127, 5, 5, 0.22)',
      tileShadow: '0 2px 6px rgba(127, 5, 5, 0.06)',
      numColor: '#7f0505',
      unitColor: '#6b4b43',
    });
  }
  if (slug === 'thiep-cuoi-91') {
    countdownFrame('SfUkGRAyze', { left: '40px', top: '3934px', width: '420px', height: '118px', 'z-index': '52' }, {
      cardBg: '#fff9f7',
      cardBorder: 'rgba(144, 10, 10, 0.26)',
      cardShadow: '0 6px 18px rgba(144, 10, 10, 0.08)',
      captionColor: '#900a0a',
      tileBg: '#ffffff',
      tileBorder: 'rgba(144, 10, 10, 0.22)',
      tileShadow: '0 2px 8px rgba(144, 10, 10, 0.08)',
      numColor: '#900a0a',
      unitColor: '#7a3f3f',
    });
  }
  if (slug === 'thiep-cuoi-76') {
    countdownFrame('dQ7PHKGl21', { left: '40px', top: '5696px', width: '420px', height: '118px', 'z-index': '38' }, {
      cardBg: '#fdf7fc',
      cardBorder: 'rgba(139, 27, 124, 0.24)',
      cardShadow: '0 6px 18px rgba(139, 27, 124, 0.08)',
      captionColor: '#8b1b7c',
      tileBg: '#ffffff',
      tileBorder: 'rgba(139, 27, 124, 0.22)',
      tileShadow: '0 2px 8px rgba(139, 27, 124, 0.08)',
      numColor: '#8b1b7c',
      unitColor: '#6e4769',
    });
  }
  if (slug === 'thiep-cuoi-84') {
    countdownFrame('Bz9NAFO8l0', { left: '40px', top: '5412px', width: '420px', height: '116px', 'z-index': '46' }, {
      cardBg: '#fffaf5',
      cardBorder: 'rgba(138, 2, 2, 0.26)',
      cardShadow: '0 6px 18px rgba(138, 2, 2, 0.1)',
      captionColor: '#8a0202',
      tileBg: '#8a0202',
      tileBorder: '#6e0101',
      tileShadow: '0 3px 10px rgba(138, 2, 2, 0.22)',
      numColor: '#ffffff',
      unitColor: '#fde6c8',
    });
  }
  if (slug === 'thiep-cuoi-100') {
    clean('EyPxi2Q6me')?.style.setProperty('display', 'none', 'important');
    luxuryGiftCard('voyA7xrMSf', { left: '95px', top: '2214px', width: '310px', height: '212px', 'z-index': '42' }, {
      accent: '#882925',
      accentDark: '#6d1e1b',
      gold: 'rgba(200, 155, 83, 0.55)',
      softBg: '#fdf6f0',
    });
  }
  if (slug === 'thiep-cuoi-98') {
    clean('EyPxi2Q6me')?.style.setProperty('display', 'none', 'important');
    luxuryGiftCard('zW6MJT84-N', { left: '95px', top: '3000px', width: '310px', height: '212px', 'z-index': '42' }, {
      accent: '#1f3a25',
      accentDark: '#162b1b',
      gold: 'rgba(196, 162, 89, 0.55)',
      softBg: '#f4f8f4',
    });
  }
  if (slug === 'thiep-cuoi-72') {
    const calendar = clean('Ihy1jc2UxW')?.querySelector<HTMLElement>('.calendar');
    if (calendar && !calendar.querySelector('[data-cl-calendar-weekdays]')) {
      const weeks = doc.createElement('div');
      weeks.dataset.clCalendarWeekdays = 'true';
      for (const day of ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']) {
        const cell = doc.createElement('span');
        cell.textContent = day;
        if (day === 'T7') cell.dataset.clWeekday = 'sat';
        if (day === 'CN') cell.dataset.clWeekday = 'sun';
        weeks.append(cell);
      }
      const grid = calendar.querySelector('.template-three');
      if (grid) calendar.insertBefore(weeks, grid);
      else calendar.prepend(weeks);
    }
    style('cl-72-calendar-weekdays', `
      [data-node-id="Ihy1jc2UxW"]:not([data-cl-dirty]) .calendar {
        display: flex !important;
        flex-direction: column !important;
        box-sizing: border-box !important;
        padding: 8px 10px 6px !important;
        gap: 0 !important;
      }
      [data-node-id="Ihy1jc2UxW"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] {
        flex: 0 0 34px;
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        align-items: center;
        justify-items: center;
        margin-bottom: 6px;
        padding: 0 !important;
        border-radius: 999px;
        background: linear-gradient(90deg, rgba(243, 150, 161, 0.16), rgba(243, 150, 161, 0.28), rgba(243, 150, 161, 0.16));
        border: 1px solid rgba(217, 91, 112, 0.3);
      }
      [data-node-id="Ihy1jc2UxW"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] span {
        font: 700 13px/1 Arial, sans-serif;
        letter-spacing: 0.3px;
        color: #6b3a44;
      }
      [data-node-id="Ihy1jc2UxW"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] span[data-cl-weekday="sat"] {
        color: #b83c54;
        font-weight: 800;
      }
      [data-node-id="Ihy1jc2UxW"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] span[data-cl-weekday="sun"] {
        background: #d95b70;
        color: #ffffff !important;
        border-radius: 999px;
        min-width: 34px;
        height: 24px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        box-shadow: 0 2px 6px rgba(217, 91, 112, 0.35);
      }
      [data-node-id="Ihy1jc2UxW"]:not([data-cl-dirty]) .calendar > .template-three {
        display: grid !important;
        grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
        flex: 1 !important;
        min-height: 0 !important;
        height: auto !important;
        grid-auto-rows: 1fr !important;
        padding: 0 !important;
        background: transparent !important;
      }
      [data-node-id="Ihy1jc2UxW"]:not([data-cl-dirty]) .calendar > .template-three > div {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: auto !important;
        min-height: 0 !important;
      }
    `);
  }
  if (slug === 'thiep-cuoi-107') {
    text('BJ2IrU8ID_', { left: '69px', top: '658px', width: '350px', height: 'auto', 'z-index': '25' }, { 'text-align': 'center', 'line-height': '1.35' });
    place('IcC6S-zIVA', { left: '52px', top: '838px', width: '174px', height: '90px', 'z-index': '15' });
    text('kWUOjlcqha', { left: '196px', top: '944px', width: '268px', height: 'auto', 'z-index': '22' }, { 'line-height': '1.35' });
    place('RuoUhXaQ3w', { left: '34px', top: '4036px', width: '222px', height: '392px', 'z-index': '3' });
    place('BTdwAg5mw5', { left: '24px', top: '4024px', width: '224px', height: '394px', 'z-index': '20' });
    place('oUOBRBtJ3z', { left: '341px', top: '4024px', width: '68px', height: '66px', 'z-index': '24' });
    text('GHUjCo4g6Y', { left: '274px', top: '4096px', width: '202px', height: 'auto', 'z-index': '27' }, { 'text-align': 'center', 'font-size': '16px', 'line-height': '1.4' });
    place('1Aq4JVLp8Y', { left: '344px', top: '4166px', width: '62px', height: '74px', 'z-index': '25' });
    text('wSRjTXfyuG', { left: '274px', top: '4246px', width: '202px', height: 'auto', 'z-index': '28' }, { 'text-align': 'center', 'font-size': '16px', 'line-height': '1.4' });
    place('Q3xPBEJltr', { left: '339px', top: '4316px', width: '72px', height: '66px', 'z-index': '26' });
    text('G1tuQzMHLC', { left: '274px', top: '4388px', width: '202px', height: 'auto', 'z-index': '29' }, { 'text-align': 'center', 'font-size': '16px', 'line-height': '1.4' });
    text('JY6_oELQNb', { left: '35px', top: '4510px', width: '430px', height: 'auto', 'z-index': '32' }, { 'text-align': 'center', 'line-height': '1.75' });
  }

  const calendarWeekdays = (
    id: string,
    theme: {
      cardBg?: string;
      cardBorder?: string;
      cardRadius?: string;
      cardBlur?: boolean;
      cardPadding?: string;
      dayColor?: string;
      pillBg: string;
      pillBorder: string;
      textColor: string;
      satColor: string;
      sunBg: string;
      sunColor?: string;
    },
  ) => {
    const outer = clean(id);
    const calendar = outer?.querySelector<HTMLElement>('.calendar');
    if (!outer || !calendar) return;
    if (!calendar.querySelector('[data-cl-calendar-weekdays]')) {
      const weeks = doc.createElement('div');
      weeks.dataset.clCalendarWeekdays = 'true';
      for (const day of ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']) {
        const cell = doc.createElement('span');
        cell.textContent = day;
        if (day === 'T7') cell.dataset.clWeekday = 'sat';
        if (day === 'CN') cell.dataset.clWeekday = 'sun';
        weeks.append(cell);
      }
      const grid = calendar.querySelector('.template-three');
      if (grid) calendar.insertBefore(weeks, grid);
      else calendar.prepend(weeks);
    }
    const cardBlurCss = theme.cardBlur === false ? '' : 'backdrop-filter:blur(4px)!important;';
    const cardCss = theme.cardBg
      ? `background-color:${theme.cardBg}!important;${cardBlurCss}border:${theme.cardBorder || 'none'}!important;border-radius:${theme.cardRadius || '12px'}!important;box-sizing:border-box!important;`
      : '';
    const dayCss = theme.dayColor
      ? `[data-node-id="${id}"]:not([data-cl-dirty]) .calendar > .template-three * { color: ${theme.dayColor} !important; font-weight: 600 !important; opacity: 1 !important; }`
      : '';
    style(`cl-cal-weekdays-${id}`, `
      ${cardCss ? `[data-node-id="${id}"]:not([data-cl-dirty]) { ${cardCss} }` : ''}
      [data-node-id="${id}"]:not([data-cl-dirty]) .calendar {
        display: flex !important;
        flex-direction: column !important;
        box-sizing: border-box !important;
        padding: ${theme.cardPadding || '8px 10px 6px'} !important;
        gap: 0 !important;
        opacity: 1 !important;
      }
      [data-node-id="${id}"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] {
        flex: 0 0 30px;
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        align-items: center;
        justify-items: center;
        margin-bottom: 6px;
        padding: 0 !important;
        border-radius: 999px;
        background: ${theme.pillBg};
        border: 1px solid ${theme.pillBorder};
      }
      [data-node-id="${id}"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] span {
        font: 700 12px/1 Arial, sans-serif;
        letter-spacing: 0.3px;
        color: ${theme.textColor};
      }
      [data-node-id="${id}"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] span[data-cl-weekday="sat"] {
        color: ${theme.satColor};
        font-weight: 800;
      }
      [data-node-id="${id}"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] span[data-cl-weekday="sun"] {
        background: ${theme.sunBg};
        color: ${theme.sunColor || '#ffffff'} !important;
        border-radius: 999px;
        min-width: 30px;
        height: 22px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
      }
      [data-node-id="${id}"]:not([data-cl-dirty]) .calendar > .template-three {
        display: grid !important;
        grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
        flex: 1 !important;
        min-height: 0 !important;
        height: auto !important;
        grid-auto-rows: 1fr !important;
        padding: 0 !important;
        background: transparent !important;
      }
      [data-node-id="${id}"]:not([data-cl-dirty]) .calendar > .template-three > div {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: auto !important;
        min-height: 0 !important;
      }
      ${dayCss}
      [data-node-id="${id}"]:not([data-cl-dirty]) .calendar .colorF,
      [data-node-id="${id}"]:not([data-cl-dirty]) .calendar .colorF * {
        color: #ffffff !important;
        font-weight: 700 !important;
        position: relative !important;
        z-index: 4 !important;
      }
    `);
  };

  // These source calendars contain dates only. Reuse the weekday treatment
  // without changing their selected wedding day or their surrounding artwork.
  const followupCalendar = {
    'thiep-cuoi-82': {
      id: '5B24vKsaep', ink: '#8b2435', background: '#fff0f2',
      padding: '62px 10px 8px',
    },
    'thiep-cuoi-90': {
      id: 'ak0AanByZv', ink: '#6b1d24', background: 'rgba(255, 246, 234, 0.86)',
      padding: '14px 12px 12px',
      cardBg: 'rgba(255, 248, 238, 0.44)', cardBorder: '1px solid rgba(196, 138, 92, 0.52)', cardRadius: '16px', cardBlur: true,
      dayColor: '#3a1414',
    },
    'thiep-cuoi-147': {
      id: 'iBZRHUYA-j', ink: '#641b20', background: '#fff2d3',
      padding: '10px 10px 8px',
      dayColor: '#fffdf8',
    },
  }[slug];
  if (followupCalendar) {
    calendarWeekdays(followupCalendar.id, {
      cardBg: followupCalendar.cardBg,
      cardBorder: followupCalendar.cardBorder,
      cardRadius: followupCalendar.cardRadius,
      cardBlur: followupCalendar.cardBlur,
      cardPadding: followupCalendar.padding,
      dayColor: followupCalendar.dayColor,
      pillBg: followupCalendar.background,
      pillBorder: followupCalendar.ink,
      textColor: followupCalendar.ink,
      satColor: followupCalendar.ink,
      sunBg: followupCalendar.ink,
    });
  }
  if (slug === 'thiep-cuoi-82') {
    text('GxHRtjqxge', { top: '1762px', left: '46px', width: '380px', height: '32px', 'z-index': '35' }, { 'font-size': '22px', 'line-height': '1.0' });
  }
  if (slug === 'thiep-cuoi-90') {
    const calendar = clean('ak0AanByZv')?.querySelector<HTMLElement>('.calendar');
    const weeks = calendar?.querySelector<HTMLElement>('[data-cl-calendar-weekdays]');
    const grid = calendar?.querySelector<HTMLElement>('.template-three');
    if (calendar && weeks && grid) {
      let selectedDate = '';
      try {
        selectedDate = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}').nodes?.ak0AanByZv?.props?.selectedDate || '';
      } catch { /* Keep the archived calendar if its date cannot be read. */ }
      const date = /^(\d{4})-(\d{2})-\d{2}$/.exec(selectedDate);
      if (date) {
        const sunday = [...weeks.children].find(cell => cell.textContent === 'CN');
        if (sunday) weeks.prepend(sunday);
        grid.querySelectorAll(':scope > .empty').forEach(cell => cell.remove());
        const offset = new Date(Number(date[1]), Number(date[2]) - 1, 1).getDay();
        for (let index = 0; index < offset; index++) {
          const cell = doc.createElement('div');
          cell.className = 'empty';
          cell.append(doc.createElement('div'));
          grid.prepend(cell);
        }
        calendar.dataset.clWeekStartsOn = 'sunday';
      }
    }
    text('jKVohwdjkn', { left: '2px', width: '196px', height: 'auto' }, { 'font-size': '14px', 'letter-spacing': 'normal', 'text-align': 'center', 'white-space': 'nowrap' });
    text('1dUIif__15', { left: '302px', width: '196px', height: 'auto' }, { 'font-size': '14px', 'letter-spacing': 'normal', 'text-align': 'center', 'white-space': 'nowrap' });
    style('cl90-calendar-polish', `
      [data-node-id="ak0AanByZv"]:not([data-cl-dirty]) {
        box-shadow: 0 10px 26px rgba(48, 18, 12, 0.16), inset 0 0 0 1px rgba(255, 250, 242, 0.45) !important;
        background: linear-gradient(180deg, rgba(255, 249, 240, 0.18) 0%, rgba(252, 236, 218, 0.12) 100%) !important;
        backdrop-filter: blur(1px) !important;
        -webkit-backdrop-filter: blur(1px) !important;
      }
      [data-node-id="ak0AanByZv"]:not([data-cl-dirty]) [data-cl-calendar-weekdays] {
        border-radius: 999px !important;
        box-shadow: 0 2px 8px rgba(72, 24, 24, 0.08) !important;
      }
      [data-node-id="ak0AanByZv"]:not([data-cl-dirty]) .calendar > .template-three * {
        text-shadow: 0 1px 4px rgba(255, 248, 240, 0.96), 0 0 8px rgba(255, 248, 240, 0.72) !important;
      }
      [data-node-id="ak0AanByZv"]:not([data-cl-dirty]) .calendar .colorF,
      [data-node-id="ak0AanByZv"]:not([data-cl-dirty]) .calendar .colorF * {
        text-shadow: 0 1px 2px rgba(48, 8, 12, 0.45) !important;
      }
    `);
  }
  if (slug === 'thiep-cuoi-96') {
    countdownFrame('fKbmyCQuWy', { left: '39.6px', top: '1456px', width: '420.7px', height: '98px', 'z-index': '53' }, {
      cardBg: 'linear-gradient(135deg, rgba(92, 16, 26, 0.94), rgba(128, 28, 39, 0.92))',
      cardBorder: 'rgba(233, 201, 186, 0.52)',
      cardShadow: '0 6px 18px rgba(36, 4, 8, 0.28), inset 0 0 0 1px rgba(247, 223, 176, 0.16)',
      captionColor: '#f5d8c8',
      tileBg: 'rgba(255, 240, 232, 0.12)',
      tileBorder: 'rgba(233, 201, 186, 0.38)',
      tileShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
      numColor: '#fff6ee',
      unitColor: '#e9c9ba',
    });
    text('hNCRVo_Tl3', { left: '13px', width: '475px' }, {
      'text-align': 'center',
      color: '#f3d9ca',
      'text-shadow': '0 1px 6px rgba(36, 4, 8, 0.5)',
    });
    // Lock guestbook avatar, heading, and form so scroll animations cannot hide or flicker them
    for (const id of ['9bnysBCEMM', 'hNCRVo_Tl3', 'P-IzWHXQU1']) {
      const gbNode = clean(id);
      if (!gbNode) continue;
      gbNode.dataset.clStaticCover = 'true';
      gbNode.classList.add('is-revealed');
      gbNode.style.setProperty('opacity', '1', 'important');
      gbNode.style.setProperty('visibility', 'visible', 'important');
      gbNode.style.setProperty('transition', 'none', 'important');
      const tk = gbNode.querySelector<HTMLElement>('[data-transition-key]');
      if (tk) {
        tk.dataset.clStaticCover = 'true';
        tk.classList.add('is-revealed');
        tk.style.setProperty('opacity', '1', 'important');
        tk.style.setProperty('visibility', 'visible', 'important');
        tk.style.setProperty('transform', tk.style.getPropertyValue('--cl-rest-transform') || 'none', 'important');
        tk.style.setProperty('transition', 'none', 'important');
      }
    }
    style('cl96-guestbook-photo-lock', `
      [data-node-id="9bnysBCEMM"]:not([data-cl-dirty]),
      [data-node-id="9bnysBCEMM"]:not([data-cl-dirty]) [data-transition-key],
      [data-node-id="9bnysBCEMM"]:not([data-cl-dirty]) .photo-component,
      [data-node-id="9bnysBCEMM"]:not([data-cl-dirty]) .photo-bg-wrap,
      [data-node-id="9bnysBCEMM"]:not([data-cl-dirty]) img,
      [data-node-id="hNCRVo_Tl3"]:not([data-cl-dirty]),
      [data-node-id="hNCRVo_Tl3"]:not([data-cl-dirty]) [data-transition-key],
      [data-node-id="P-IzWHXQU1"]:not([data-cl-dirty]),
      [data-node-id="P-IzWHXQU1"]:not([data-cl-dirty]) [data-transition-key] {
        opacity: 1 !important;
        visibility: visible !important;
        transform: none !important;
        transition: none !important;
        animation: none !important;
      }
      [data-node-id="9bnysBCEMM"]:not([data-cl-dirty]) img {
        display: block !important;
      }
    `);
  }
  if (slug === 'thiep-cuoi-65') {
    // Section y=3789: Resize main photo 41YKAJJx40 so secondary photos don't overlap
    place('41YKAJJx40', { left: '12px', width: '286px', top: '3789px' });
    // Side column photos
    place('CEDEKir3ex', { left: '310px', width: '176px', top: '3820px' });
    place('YTzU-GFuAA', { left: '310px', width: '176px', top: '3960px' });
    place('B8TkVcJYs6', { left: '310px', width: '176px', top: '4100px' });
  }
  if (slug === 'thiep-cuoi-97') {
    // Hide frosted overlay behind the gift box
    const backdrop = doc.querySelector<HTMLElement>('[data-node-id="EyPxi2Q6me"]');
    if (backdrop && !backdrop.closest('[data-cl-dirty]')) {
      backdrop.style.setProperty('display', 'none', 'important');
    }
    style('cl97-gift-clear-backdrop', `
      #lovea-gift-qr-modal-overlay, [data-cl-gift-modal], .gift-wrap-backdrop {
        background: transparent !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      [data-node-id="EyPxi2Q6me"] {
        display: none !important;
      }
    `);
    // Mark all invitation nodes static/revealed so hero transition cannot trap content at opacity 0
    doc.querySelectorAll<HTMLElement>('#root-page-container [data-node-id]').forEach(el => {
      if (el.closest('[data-cl-dirty]')) return;
      const nid = el.getAttribute('data-node-id') || '';
      if (nid === 'EyPxi2Q6me') return;
      el.dataset.clStaticCover = 'true';
      el.classList.add('is-revealed');
      el.style.setProperty('opacity', '1', 'important');
      el.style.setProperty('visibility', 'visible', 'important');
      const tk = el.hasAttribute('data-transition-key')
        ? el
        : el.querySelector<HTMLElement>('[data-transition-key]');
      if (tk) {
        tk.dataset.clStaticCover = 'true';
        tk.classList.add('is-revealed');
        tk.style.setProperty('opacity', '1', 'important');
        tk.style.setProperty('visibility', 'visible', 'important');
        tk.style.setProperty('transform', tk.style.getPropertyValue('--cl-rest-transform') || 'none', 'important');
      }
    });
    text('Mv5fW6Qdcl', { 'z-index': '40' }, {
      color: '#f8ebd8',
      'text-shadow': '0 1px 6px rgba(10, 18, 42, 0.6)',
    });
    place('xqKnrhxWp4', { top: '1666px', height: '190px' });
  }
  if (slug === 'thiep-cuoi-160') {
    const scrubNbsp = (id: string) => {
      const ed = clean(id)?.querySelector<HTMLElement>('[contenteditable]');
      if (!ed) return;
      const walker = doc.createTreeWalker(ed, 4);
      let tn = walker.nextNode();
      while (tn) {
        if (tn.nodeValue) tn.nodeValue = tn.nodeValue.replace(/\u00a0+/g, ' ');
        tn = walker.nextNode();
      }
    };
    scrubNbsp('WYfZHTs6Eg');
    scrubNbsp('cj1awSovOk');

    // 1. Hero banner & symmetrical INVITATION / WEDDING header
    place('RoCpg65AVr', { left: '27px', top: '514px', width: '446px', height: '115px' });
    text('WYfZHTs6Eg', { left: '10px', top: '764px', width: '480px', height: 'auto' }, { 'text-align': 'center', 'line-height': '1.45' });
    text('fD9fvxuJmJ', { left: '14px', top: '842px', width: '202px', height: 'auto' }, { 'text-align': 'right', 'font-size': '22px', 'line-height': '1.2' });
    place('9vT-tkVN3i', { left: '223px', top: '836px', width: '54px', height: '38px' });
    text('vI7cBBwtT1', { left: '284px', top: '842px', width: '202px', height: 'auto' }, { 'text-align': 'left', 'font-size': '22px', 'line-height': '1.2' });
    text('j8zYWTeF8I', { left: '20px', top: '896px', width: '460px', height: 'auto' }, { 'text-align': 'center' });

    // 2. Center hero portrait & couple name
    place('on3khOg0Ov', { left: '118.5px', top: '965px', width: '263px', height: '395px' });
    text('Eqd-5LSFy4', { left: '10px', top: '1392px', width: '480px', height: 'auto' }, { 'text-align': 'center', opacity: '1' });
    const eqdBox = clean('Eqd-5LSFy4');
    if (eqdBox) {
      eqdBox.dataset.clStaticCover = 'true';
      eqdBox.classList.add('is-revealed');
      const eqdTk = eqdBox.querySelector<HTMLElement>('[data-transition-key]');
      if (eqdTk) {
        eqdTk.dataset.clStaticCover = 'true';
        eqdTk.classList.add('is-revealed');
        eqdTk.style.setProperty('opacity', '1', 'important');
        eqdTk.style.setProperty('transform', 'none', 'important');
      }
    }

    // 3. Separate upper poem from vinyl record banner
    text('3YgchlTrZd', { left: '24px', top: '1448px', width: '320px', height: 'auto' }, { 'text-align': 'left', 'font-size': '15.5px', 'line-height': '1.55' });
    place('evh_5r2fDm', { left: '364px', top: '1456px', width: '48px', height: '84px' });
    place('YvYNO5or5e', { left: '26px', top: '1568px', width: '448px', height: '119px' });
    text('r0qFHFcXDg', { left: '56px', top: '1696px', width: '388px', height: 'auto' }, { 'text-align': 'center', 'font-size': '15.5px', 'line-height': '1.4' });

    // 4. Middle collage columns & countdown / wine bottle alignment
    place('f0LO-clmYW', { left: '20px', top: '2375px', width: '268px', height: '402px' });
    text('6wONaAWlDo', { left: '302px', top: '2456px', width: '178px', height: 'auto' }, { 'text-align': 'left', 'font-size': '16.5px', 'line-height': '1.5' });
    text('CHroKWS4Np', { left: '302px', top: '2632px', width: '178px', height: 'auto' }, { 'text-align': 'left', 'font-size': '14.5px', 'line-height': '1.55' });
    place('aXaAPaM1VQ', { left: '59px', top: '2942px', width: '81px', height: '119px' });
    place('i-o3EqIpAn', { left: '68.7px', top: '3074px', width: '62.3px', height: '275px' });
    place('aNsI44dYr3', { left: '198px', top: '2959px', width: '256px', height: '384px' });
    text('cj1awSovOk', { left: '32px', top: '3376px', width: '436px', height: 'auto' }, { 'text-align': 'center', 'font-size': '15.5px', 'line-height': '1.55' });
    place('jjQ41t4w8_', { left: '209px', top: '3476px', width: '82px', height: '130px' });

    // 5. RSVP heading cleanly below dark photo aK2pRvPZK2 (ends ~7779) + balanced footer
    text('pHwedlYlxZ', { left: '16px', top: '7812px', width: '468px', height: 'auto', 'z-index': '46' }, {
      'text-align': 'center',
      'font-size': '20px',
      'font-weight': '600',
      'line-height': '1.35',
      color: '#2b2421',
    });
    place('nJiCI31msK', { left: '66px', top: '7864px', width: '368px', height: '360px', 'z-index': '53' });
    text('_oQJizk7Cm', { left: '16px', top: '8260px', width: '468px', height: 'auto' }, { 'text-align': 'center', 'line-height': '1.55' });
    place('kzuW4Jy-e7', { left: '70px', top: '8422px', width: '360px', height: '240px' });
    place('kVa5jYwDW5', { left: '130px', top: '8680px', width: '240px', height: '47px' });
    text('1lx4D808qE', { left: '16px', top: '8746px', width: '468px', height: 'auto' }, { 'text-align': 'center' });
    setCanvasHeight('8830px');
  }
  if (slug === 'thiep-cuoi-91') {
    style('cl91-gift-clear-backdrop', `
      #lovea-gift-qr-modal-overlay, [data-cl-gift-modal], .gift-wrap-backdrop {
        background: transparent !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
    `);
    calendarWeekdays('Q-9pp4VsUB', {
      cardBg: 'rgba(255, 253, 250, 0.94)',
      cardBorder: '1px solid rgba(144, 10, 10, 0.18)',
      cardRadius: '12px',
      cardBlur: false,
      cardPadding: '10px 10px 8px',
      pillBg: '#fdf2f2',
      pillBorder: 'rgba(144, 10, 10, 0.25)',
      textColor: '#6d1b1b',
      satColor: '#900a0a',
      sunBg: '#900a0a',
      dayColor: '#1f1b18',
    });
    text('fUo3eFv9My', {}, { 'text-shadow': '0 1px 6px rgba(22, 34, 24, 0.55)' });
    const tyEd = clean('-edjBpX_bx')?.querySelector<HTMLElement>('[contenteditable]');
    if (tyEd && /thanh you/i.test(tyEd.textContent || '')) {
      tyEd.textContent = 'Thank You';
    }
  }

  const footerScrim = (id: string, bg = 'rgba(24, 16, 16, 0.54)', color = '#ffffff') => {
    const outer = clean(id);
    if (!outer) return;
    style(`cl-footer-scrim-${id}`, `
      [data-node-id="${id}"]:not([data-cl-dirty]) [contenteditable] {
        background: ${bg} !important;
        backdrop-filter: blur(3px) !important;
        border-radius: 10px !important;
        padding: 10px 14px !important;
        box-sizing: border-box !important;
        color: ${color} !important;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45) !important;
      }
      [data-node-id="${id}"]:not([data-cl-dirty]) [contenteditable] * {
        color: ${color} !important;
      }
    `);
  };

  const calLightTheme = (accent: string) => ({
    pillBg: 'rgba(255, 250, 246, 0.88)',
    pillBorder: 'rgba(255, 255, 255, 0.45)',
    textColor: '#3a2b28',
    satColor: accent,
    sunBg: accent,
  });

  if (slug === 'mau-den-trang') {
    place('KV5a4GIloh', { display: 'none' });
    text('8wSyEqNXA7', { left: '10px', width: '480px', height: 'auto' }, { 'text-align': 'center' });
    const ed45 = clean('P9mAoDsGxq')?.querySelector<HTMLElement>('[contenteditable]');
    if (ed45) {
      const walker45 = doc.createTreeWalker(ed45, 4 /* NodeFilter.SHOW_TEXT */);
      let tn = walker45.nextNode();
      while (tn) {
        if (tn.nodeValue) tn.nodeValue = tn.nodeValue.replace(/[\u00a0 ]{2,}/g, ' ');
        tn = walker45.nextNode();
      }
    }
    text('WU_68VPers', { left: '6px', width: '168px', 'z-index': '12' }, { color: '#262626' });
    text('OlG9-JsTkp', { left: '8px', width: '168px', 'z-index': '12' }, { color: '#262626' });
    text('LdPoBHw5-H', { left: '20px', width: '168px', 'z-index': '12' }, { color: '#262626' });
    text('eFa9SqFOO9', { left: '12px', width: '112px' }, { 'text-align': 'center' });
    text('Yl7eytdva-', { left: '130px', width: '112px' }, { 'text-align': 'center' });
    text('Lh2mDGjIri', { left: '248px', width: '112px' }, { 'text-align': 'center' });
    text('LYCVppzYy2', { left: '366px', width: '112px' }, { 'text-align': 'center' });
    calendarWeekdays('FFsYLOQeWE', {
      cardBg: 'rgba(24, 24, 26, 0.78)',
      cardBorder: '1px solid rgba(255, 255, 255, 0.22)',
      cardRadius: '10px',
      cardPadding: '6px 8px',
      dayColor: '#ffffff',
      pillBg: 'rgba(255, 255, 255, 0.14)',
      pillBorder: 'rgba(255, 255, 255, 0.28)',
      textColor: '#f5f5f5',
      satColor: '#f7d2d2',
      sunBg: '#c83737',
    });
  } else if (slug === 'thiep-cuoi-115') {
    place('HVShPRnNFi', { top: '5000px', height: '220px' });
    countdownFrame('OVf-eSZ3wp', { left: '40px', top: '5346px', width: '420px', height: '112px', 'z-index': '63' }, {
      cardBg: '#f7f9f4',
      cardBorder: 'rgba(93, 115, 63, 0.30)',
      cardShadow: '0 6px 18px rgba(48, 62, 32, 0.10)',
      captionColor: '#4c5f32',
      tileBg: '#5d733f',
      tileBorder: '#4b5e32',
      tileShadow: '0 3px 8px rgba(93, 115, 63, 0.24)',
      numColor: '#ffffff',
      unitColor: '#eef4e4',
    });
    footerScrim('BjDAhx4WPr', 'rgba(38, 46, 28, 0.62)');
  } else if (slug === 'thiep-cuoi-116') {
    countdownFrame('gA6R9JUDtO', { left: '40px', top: '6044px', width: '420px', height: '112px', 'z-index': '64' }, {
      cardBg: '#fdf7f7',
      cardBorder: 'rgba(125, 31, 42, 0.28)',
      cardShadow: '0 6px 18px rgba(125, 31, 42, 0.10)',
      captionColor: '#7d1f2a',
      tileBg: '#7d1f2a',
      tileBorder: '#63161f',
      tileShadow: '0 3px 8px rgba(125, 31, 42, 0.24)',
      numColor: '#ffffff',
      unitColor: '#fce8ea',
    });
    footerScrim('UEZtbSuZnx', 'rgba(42, 16, 20, 0.58)');
  } else if (slug === 'thiep-cuoi-118') {
    text('YOPzLCH6BP', { left: '46px', top: '4598px', width: '408px', height: 'auto' }, { 'line-height': '1.65', 'font-size': '15px' });
    text('S_-EmNEap6', { left: '46px', top: '4734px', width: '408px', height: 'auto' }, { 'line-height': '1.45', 'font-size': '15.5px' });
    text('z9S90DiXq1', { left: '192px', top: '6396px', width: '298px', height: 'auto' });
    place('cjeMD_Rw_C', { top: '8308px', height: '220px' });
    text('OmiBPlCk0y', { left: '26px', top: '1002px', width: '36px', height: '32px' });
    text('P2NMs0qtA3', { left: '446px', top: '8168px', width: '38px', height: '32px' });
    countdownFrame('wTGssuxhbp', { left: '42px', top: '4486px', width: '416px', height: '104px', 'z-index': '57' }, {
      cardBg: '#fffaf5',
      cardBorder: 'rgba(111, 6, 13, 0.26)',
      cardShadow: '0 6px 18px rgba(111, 6, 13, 0.12)',
      captionColor: '#6f060d',
      tileBg: '#6f060d',
      tileBorder: '#570409',
      tileShadow: '0 3px 8px rgba(111, 6, 13, 0.24)',
      numColor: '#ffffff',
      unitColor: '#fde6c8',
    });
  } else if (slug === 'thiep-cuoi-119') {
    const ed119 = clean('PblbBXioQS')?.querySelector<HTMLElement>('[contenteditable]');
    if (ed119) ed119.textContent = 'Save The Date';
    text('PblbBXioQS', { left: '10px', width: '480px', height: 'auto' }, { 'text-align': 'center' });
    calendarWeekdays('p6djUDSd_s', calLightTheme('#c94a58'));
    place('3cnSukkvhO', { top: '6368px', height: '220px' });
    footerScrim('0gfj7AgDyG', 'rgba(26, 38, 26, 0.62)');
  } else if (slug === 'thiep-cuoi-120') {
    place('n_JIGKwPeG', { display: 'none' });
    text('whSG2qjstl', { left: '196px', width: '114px' });
    text('SkvhU-fR1f', { left: '314px', width: '32px' }, { 'text-align': 'center' });
    text('QuQDd4mAdR', { left: '350px', width: '136px' });
    countdownFrame('K7OB89Llgk', { left: '42px', top: '6878px', width: '416px', height: '110px', 'z-index': '54' }, {
      cardBg: '#fff8f4',
      cardBorder: 'rgba(184, 58, 36, 0.28)',
      cardShadow: '0 6px 18px rgba(184, 58, 36, 0.12)',
      captionColor: '#b83a24',
      tileBg: '#b83a24',
      tileBorder: '#942c1a',
      tileShadow: '0 3px 8px rgba(184, 58, 36, 0.22)',
      numColor: '#ffffff',
      unitColor: '#fde8df',
    });
  } else if (slug === 'thiep-cuoi-122') {
    text('Pc9hSKfc_z', { top: '958px', height: 'auto' }, { 'line-height': '1.15' });
    text('tUCs-aYlPV', { top: '1122px', height: 'auto' }, { 'line-height': '1.15' });
    text('Dx4tN_pUil', { top: '1286px', height: 'auto' }, { 'line-height': '1.15' });
    text('q6aa4ykLVJ', { top: '1440px', height: 'auto' }, { 'line-height': '1.15' });
    text('cLOhnmeugd', { top: '2342px', height: '64px' });
    text('AVMTe7IGG6', { left: '10px', width: '480px', height: 'auto' }, { 'text-align': 'center' });
    calendarWeekdays('dizjsNXpAy', {
      cardBg: 'rgba(255, 252, 246, 0.90)',
      cardBorder: '1px solid rgba(146, 107, 15, 0.28)',
      cardRadius: '12px',
      cardPadding: '8px 10px 6px',
      dayColor: '#2c231c',
      pillBg: 'rgba(146, 107, 15, 0.12)',
      pillBorder: 'rgba(146, 107, 15, 0.28)',
      textColor: '#5c4616',
      satColor: '#926b0f',
      sunBg: '#c84b4b',
    });
  } else if (slug === 'thiep-cuoi-125') {
    place('BZETJ-LPTn', { 'z-index': '56' });
    place('8W6ZTa7R7t', { 'z-index': '56' });
    place('R4ft34ILoh', { 'z-index': '56' });
  } else if (slug === 'thiep-cuoi-127') {
    text('skVosYLnkY', { left: '14px', width: '220px', height: 'auto' }, { 'text-align': 'left' });
    text('NjX7bPpEzX', { left: '14px', width: '146px', height: 'auto' }, { 'text-align': 'left' });
    const tlTimes = ['tu6E3eiKj2', 'ggcHusiMK6', 'Op5uyhiCdl', 'wYsv0ljSgC'];
    const tlLabels = ['q1WStjo_MF', 'c0olqI8CT4', '981Fd3q4P3', 'WtmBi0vsed'];
    const tlLefts = [8, 130, 252, 374];
    tlTimes.forEach((id, i) => text(id, { left: `${tlLefts[i]}px`, top: '2663px', width: '116px', height: 'auto' }, { 'text-align': 'center' }));
    tlLabels.forEach((id, i) => text(id, { left: `${tlLefts[i]}px`, top: '2695px', width: '116px', height: 'auto' }, { 'text-align': 'center' }));
    const wd127 = ['8zlYj8Z0LU', '-dymQ_OnZa', 'EqNfenZfZK', '1FFyOT5oe6', 'GBtKPC2OXw', 'DNbwoSJmEf', '5307uRnNGv'];
    wd127.forEach((id) => place(id, { display: 'none' }));
    place('Iwz3x3Gk3G', { top: '3222px', height: '272px' });
    calendarWeekdays('Iwz3x3Gk3G', {
      cardBg: 'rgba(38, 10, 14, 0.76)',
      cardBorder: '1px solid rgba(255, 255, 255, 0.24)',
      cardRadius: '10px',
      cardPadding: '6px 8px',
      dayColor: '#ffffff',
      pillBg: 'rgba(255, 255, 255, 0.16)',
      pillBorder: 'rgba(255, 255, 255, 0.28)',
      textColor: '#ffffff',
      satColor: '#ffd6d6',
      sunBg: '#c83232',
    });
    const edCd127 = clean('T9fp8FztIB')?.querySelector<HTMLElement>('[contenteditable]');
    if (edCd127 && /coundown/i.test(edCd127.innerHTML)) {
      edCd127.innerHTML = edCd127.innerHTML.replace(/coundown/gi, 'Countdown');
    }
    place('T9fp8FztIB', { left: '16px' });
    place('LJZgtBrufH', { left: '62.5px', top: '3566px', width: '375px' });
    place('Lp0fWVn_Qn', { top: '4672px', height: '240px' });
    style('cl-127-cal-contrast', `
      [data-node-id="Iwz3x3Gk3G"]:not([data-cl-dirty]) .calendar,
      [data-node-id="Iwz3x3Gk3G"]:not([data-cl-dirty]) .template-three * {
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45) !important;
      }
    `);
  } else if (slug === 'thiep-cuoi-132') {
    text('kuDxUHuxs0', { top: '94px', height: '64px' });
    text('gzGtKCC74_', { top: '178px', height: 'auto' });
    text('wxI_UAKDNW', { left: '28px', top: '816px', width: '196px', height: 'auto' }, { 'text-shadow': '0 1px 4px rgba(0, 0, 0, 0.45)' });
    text('etINBRlvFh', { left: '224px', top: '812px', width: '52px', height: 'auto' }, { 'text-shadow': '0 1px 4px rgba(0, 0, 0, 0.45)' });
    text('JHxI-gATPf', { left: '276px', top: '816px', width: '196px', height: 'auto' }, { 'text-shadow': '0 1px 4px rgba(0, 0, 0, 0.45)' });
    place('Bt67HrlNB4', { left: '40px', top: '3455px', width: '310px', height: '445px' });
    text('0luOevWzyf', { left: '366px', top: '3472px', width: '96px', height: 'auto' }, { color: '#5b6e3f', 'text-align': 'left' });
    text('rzRSjD1lCn', { left: '362px', top: '3756px', width: '116px', height: 'auto' }, { color: '#4a5a35', 'text-align': 'left', 'font-size': '26px', 'line-height': '1.1' });
    text('6Hnik5-yZ3', { left: '362px', top: '3790px', width: '116px', height: 'auto' }, { color: '#4a5a35', 'text-align': 'left', 'font-size': '26px', 'line-height': '1.1' });
    place('fq3I6Ir3VZ', { left: '214px', top: '3945px', width: '250px', height: '376px' });
    text('rIIx-fRGKG', { left: '24px', top: '3955px', width: '150px', height: 'auto' }, { color: '#5b6e3f', 'text-align': 'left' });
    text('fyCfOcpWB0', { left: '16px', top: '4160px', width: '184px', height: 'auto' }, { color: '#4a5a35', 'text-align': 'left', 'line-height': '1.45' });
    text('zplq1xtoPE', { left: '43px', width: '185px', height: 'auto' }, { 'text-align': 'left', color: '#4a5a35' });
    text('0wtGbEWyMx', { left: '270px', width: '186px', height: 'auto' }, { 'text-align': 'right', color: '#4a5a35' });
    place('Qj8VEc2pVq', { left: '28px', top: '6855px', width: '256px', height: '384px' });
    text('IAK-nR4Bdt', { left: '304px', top: '6880px', width: '168px', height: 'auto' }, { color: '#4a5a35', 'text-align': 'left', 'white-space': 'nowrap' });
    text('_I-cUR0aYT', { left: '304px', top: '7020px', width: '176px', height: 'auto' }, { color: '#4a5a35', 'text-align': 'left', 'line-height': '1.5' });
    text('tReCyu3GFx', { left: '43px', width: '222px', height: 'auto' }, { 'text-align': 'left', color: '#4a5a35' });
    text('_6uF2LDAtb', { left: '270px', width: '186px', height: 'auto' }, { 'text-align': 'right', color: '#4a5a35' });
    text('uifCVCz1lj', { top: '9756px', height: 'auto' }, { color: '#4a5a35' });
  } else if (slug === 'thiep-cuoi-133') {
    calendarWeekdays('k-abRFZ0IK', {
      pillBg: 'rgba(197, 0, 0, 0.08)',
      pillBorder: 'rgba(197, 0, 0, 0.25)',
      textColor: '#442222',
      satColor: '#c50000',
      sunBg: '#c50000',
    });
    style('cl-133-countdown-fit', `
      [data-node-id="hZzTuURw6Y"]:not([data-cl-dirty]) [class*="countdown"] > div,
      [data-node-id="hZzTuURw6Y"]:not([data-cl-dirty]) [class*="countDown"] > div {
        padding: 4px 2px !important;
        line-height: 1.2 !important;
        overflow: visible !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
      }
    `);
    place('e-XWIV5E15', { top: '6728px', height: '230px' });
  } else if (slug === 'thiep-cuoi-137') {
    place('qsFGHRtTgV', { 'z-index': '10' });
    style('cl-137-petal-float', `
      @keyframes cl137PetalFloat {
        0%, 100% { transform: translateY(0) rotate(0deg); }
        50% { transform: translateY(-5px) rotate(2deg); }
      }
      [data-node-id="9I1a4gEgYN"]:not([data-cl-dirty]) > div > div,
      [data-node-id="9bKYW3zP1_"]:not([data-cl-dirty]) > div > div,
      [data-node-id="e2FfB6FXWO"]:not([data-cl-dirty]) > div > div,
      [data-node-id="2kelgzWMxv"]:not([data-cl-dirty]) > div > div,
      [data-node-id="-PlK4nZamF"]:not([data-cl-dirty]) > div > div,
      [data-node-id="Dd_7yVfniX"]:not([data-cl-dirty]) > div > div {
        animation: cl137PetalFloat 3.6s ease-in-out infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        [data-node-id="9I1a4gEgYN"] > div > div,
        [data-node-id="9bKYW3zP1_"] > div > div,
        [data-node-id="e2FfB6FXWO"] > div > div,
        [data-node-id="2kelgzWMxv"] > div > div,
        [data-node-id="-PlK4nZamF"] > div > div,
        [data-node-id="Dd_7yVfniX"] > div > div {
          animation: none !important;
        }
      }
    `);
    const root137 = doc.getElementById('root-page-container');
    if (root137 && !root137.hasAttribute('data-cl-dirty') && !doc.querySelector('[data-cl-animation-bound]')) {
      const zoomIds = new Set(['VZbUOnYH48', 'oR3m2kolXE', '28eWJXCRGQ', 'W2FTG8Kykl']);
      const leftIds = new Set(['W5pRjO_DuH', '9I1a4gEgYN', '5D40CcHc3q', 'PL86Ro0Wne', 'xtqdcb_zYi', 'HPpXEH2G2e', 'V4MnizVXrr', 'lJw5NlmZEv', 'l-6by5eTuV']);
      const rightIds = new Set(['Jy5FNwUpQu', '9bKYW3zP1_', 'JSNMszI4Rc', '2kelgzWMxv', 'aRTgrbtbQy', 'SHDet9wnDu', '-PlK4nZamF', 'R8gCR9ryO4', 'FAKVBB5S1z', 'Rdpd6bSoMm', 'nXzUURPir9', 'XEdYriRauN', 'jm7BqDQQ0R', 'zOdxkZifL2']);
      const bgIds = new Set(['UY6sKnhb6z', 'BuEwePx2Z3', 'ZX2rkJ9qx3', 'JUDfozWuhE']);
      const reduceMotion = Boolean(doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (!reduceMotion) {
        doc.querySelectorAll<HTMLElement>('[data-transition-key]').forEach(el => {
          const nid = el.getAttribute('data-node-id') || '';
          const parent = el.closest<HTMLElement>('[data-node-id]');
          if (!nid || parent?.hasAttribute('data-cl-dirty')) return;
          el.style.transition = 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.72s ease';
          if (el.dataset.revealed !== '1') {
            el.style.opacity = '0';
            el.style.transform = zoomIds.has(nid) ? 'scale(0.92)'
              : leftIds.has(nid) ? 'translateX(-38px)'
                : rightIds.has(nid) ? 'translateX(38px)'
                  : bgIds.has(nid) ? 'none' : 'translateY(32px)';
          }
        });
      }
    }
  } else if (slug === 'thiep-cuoi-164') {
    text('5O4pmyFsZG', { left: '10px', width: '480px', height: 'auto' }, {
      color: '#4a2f1f',
      'font-weight': '500',
      'text-shadow': 'none',
    });
    place('V4In8qeqEk', { left: '35px', top: '190px', width: '430px', height: '64px', 'z-index': '24' });
    const openingSubtitle164 = clean('V4In8qeqEk')?.querySelector<HTMLElement>('.photo-bg-wrap');
    if (openingSubtitle164) {
      openingSubtitle164.textContent = "IF SOMEONE ASKS ME WHY I LOVE YOU, I THINK I CAN ONLY ANSWER LIKE THIS: BECAUSE IT'S YOU, BECAUSE IT'S ME.";
      openingSubtitle164.style.setProperty('background-image', 'none', 'important');
      openingSubtitle164.style.setProperty('display', 'flex', 'important');
      openingSubtitle164.style.setProperty('align-items', 'center', 'important');
      openingSubtitle164.style.setProperty('justify-content', 'center', 'important');
      openingSubtitle164.style.setProperty('padding', '0 12px', 'important');
      openingSubtitle164.style.setProperty('box-sizing', 'border-box', 'important');
      openingSubtitle164.style.setProperty('font-family', 'Georgia, "Times New Roman", serif', 'important');
      openingSubtitle164.style.setProperty('font-size', '15px', 'important');
      openingSubtitle164.style.setProperty('font-weight', '600', 'important');
      openingSubtitle164.style.setProperty('line-height', '1.35', 'important');
      openingSubtitle164.style.setProperty('letter-spacing', '0.35px', 'important');
      openingSubtitle164.style.setProperty('text-align', 'center', 'important');
      openingSubtitle164.style.setProperty('color', '#4a2f1f', 'important');
      openingSubtitle164.style.setProperty('opacity', '0.94', 'important');
    }
    const liveImageText164 = (
      id: string,
      value: string,
      fontSize: string,
      fontWeight = '600'
    ) => {
      const imageText = clean(id)?.querySelector<HTMLElement>('.photo-bg-wrap');
      if (!imageText) return;
      imageText.textContent = value;
      imageText.style.setProperty('background-image', 'none', 'important');
      imageText.style.setProperty('display', 'flex', 'important');
      imageText.style.setProperty('align-items', 'center', 'important');
      imageText.style.setProperty('justify-content', 'center', 'important');
      imageText.style.setProperty('box-sizing', 'border-box', 'important');
      imageText.style.setProperty('padding', '0 6px', 'important');
      imageText.style.setProperty('font-family', 'Georgia, "Times New Roman", serif', 'important');
      imageText.style.setProperty('font-size', fontSize, 'important');
      imageText.style.setProperty('font-weight', fontWeight, 'important');
      imageText.style.setProperty('line-height', '1.35', 'important');
      imageText.style.setProperty('letter-spacing', '0.45px', 'important');
      imageText.style.setProperty('text-align', 'center', 'important');
      imageText.style.setProperty('color', '#4a2f1f', 'important');
      imageText.style.setProperty('opacity', '1', 'important');
    };
    for (const id of ['AnXTFCLV8E', 'YRGhTSbGvf']) {
      liveImageText164(id, 'WEDDING INVITATION', '15px', '500');
    }
    for (const id of ['mWsbE7kuj0', 'tBGQKkjBqM']) {
      liveImageText164(id, 'FOREVER LOVE', '14px', '500');
    }
    place('AnXTFCLV8E', { left: '20px', top: '14px', width: '220px', height: '18px' });
    place('mWsbE7kuj0', { left: '360px', top: '14px', width: '120px', height: '18px' });
    place('YRGhTSbGvf', { left: '20px', top: '8534px', width: '220px', height: '18px' });
    place('tBGQKkjBqM', { left: '360px', top: '8534px', width: '120px', height: '18px' });
    place('pqvNqcQflF', { left: '20px', width: '460px', height: '48px' });
    place('teRPyR0rq7', { left: '30px', width: '440px', height: '54px' });
    for (const id of ['pqvNqcQflF', 'teRPyR0rq7']) {
      liveImageText164(id, "I WANT TO HAVE ONE'S HEART UNTIL MY HAIR WHITE NOT LEAVE", '15px');
    }
    liveImageText164('oEMpqpRZFh', "WE'RE MARRIED", '28px', '500');
    text('k_JtnKgFq-', { left: '10px', width: '480px', height: 'auto' }, { color: '#4a3525' });
    text('soNW2UFxQE', { left: '10px', width: '480px', height: 'auto' }, { color: '#4a3525' });
    text('mSX2QlJqIX', { left: '10px', width: '480px', height: 'auto' }, { color: '#4a3525' });
    text('IKZ3t4W9cF', { left: '16px', top: '1492px', width: '468px', height: 'auto', 'z-index': '25' }, { 'font-size': '35px', 'line-height': '1.15', color: '#5c3a21' });
    place('4elQ9XGNKP', { top: '1582px', height: '536px' });
    for (const id of ['DeEGsr84Uq', 'Gi7P_dT-Df', '7jO4MF2JOA', 'Cvco-n2IPS', 'P6zDFwhcBp', 'qVsI74joik', 'odnGirwgZV', '7A7W2uFgHH', 'YTjPXgGtj6', 'j5GaSO3fKn']) {
      text(id, { left: '20px', width: '460px', height: 'auto' }, { color: '#4a3525' });
    }
    text('RuN9GQpO3J', { left: '20px', width: '460px', height: 'auto' }, { color: '#6b513e' });
    text('jw7q0P2Z3K', { left: '84px', top: '2606px', width: '396px', height: 'auto' }, { color: '#4a3525' });
    text('-2gY2unJjJ', { left: '132px', top: '2710px', width: '308px', height: 'auto' }, { color: '#5c3a21' });
    text('b3zyDkOffb', { left: '16px', top: '2848px', width: '468px', height: 'auto' }, { color: '#4a3525' });
    text('C2OBGkecYZ', { left: '16px', top: '2948px', width: '468px', height: 'auto' }, { color: '#6b513e' });
    text('-h0hQ1NKFx', { left: '24px', top: '4422px', width: '390px', height: 'auto' }, { color: '#4a3525' });
    text('2VjMKyVUy8', { left: '58px', top: '4522px', width: '360px', height: 'auto' }, { color: '#5c3a21' });
    text('Cmnk84DzQK', { left: '20px', top: '4642px', width: '460px', height: 'auto' }, { color: '#4a3525' });
    text('glurNS7g3R', { left: '20px', top: '4784px', width: '460px', height: 'auto' }, { color: '#6b513e' });
    place('Xi5w2k483I', { top: '7066px', height: '405px' });
    text('-7-nVV2HMV', { left: '16px', top: '7504px', width: '468px', height: 'auto', 'z-index': '91' }, { 'font-size': '34px', 'line-height': '1.15', color: '#5c3a21' });
    place('4lCafTOsZQ', { top: '7582px', height: '204px' });
    place('MKhBuiuonn', { top: '7582px', height: '204px' });
    place('C5mNDCod5H', { top: '7582px', height: '204px' });
    text('T0-ZjSw_NO', { left: '20px', top: '7844px', width: '460px', height: 'auto' }, { color: '#4a3525' });
    text('HbDIZHH3lo', { left: '268px', top: '8260px', width: '220px', height: 'auto' }, { color: '#4a3525', 'line-height': '1.45' });
    text('cgb_Siaip7', { left: '268px', top: '8365px', width: '98px', height: 'auto' }, { color: '#5c3a21' });
    text('DIV2szkA1h', { left: '366px', top: '8365px', width: '122px', height: 'auto' }, { color: '#4a3525' });
    text('kwnXzrLmXK', { left: '268px', top: '8409px', width: '98px', height: 'auto' }, { color: '#5c3a21' });
    text('aH11r2x95A', { left: '366px', top: '8409px', width: '122px', height: 'auto' }, { color: '#4a3525' });
    place('i4uJ5kAJlP', { display: 'none' });
    text('xSiwLDw4bl', { left: '0px', top: '10602px', width: '500px', height: 'auto' }, { color: '#4a3525' });
    place('nV1_8A9D-Q', { top: '10658px', height: 'auto' });
    text('GxtXNR6sVH', { left: '20px', top: '10925px', width: '460px', height: 'auto' }, { color: '#4a3525', 'line-height': '1.55' });
    text('QBC8sfuTvI', { left: '10px', top: '11220px', width: '480px', height: 'auto' }, { color: '#5c3a21' });
    const root164 = doc.getElementById('root-page-container');
    if (root164 && !root164.hasAttribute('data-cl-dirty')) {
      root164.style.setProperty('height', '11360px', 'important');
      root164.style.setProperty('min-height', '11360px', 'important');
    }
  } else if (slug === 'thiep-cuoi-139') {
    text('BOp9xL9B8A', { left: '292px', width: '196px' });
    place('95gFGrRjUf', { top: '6034px', height: '220px' });
    footerScrim('8FvhswFy9w', 'rgba(46, 12, 16, 0.62)');
  } else if (slug === 'thiep-cuoi-140') {
    text('SLwo76HI9E', { left: '20px', top: '8378px', width: '460px', height: 'auto', 'z-index': '35' }, { 'text-align': 'center', color: '#1f1f1f' });
    footerScrim('SLwo76HI9E', 'rgba(255, 255, 255, 0.80)', '#1f1f1f');
  } else if (slug === 'thiep-cuoi-143') {
    text('Aan6nh968P', { height: 'auto' }, { 'line-height': '1.05' });
    text('HUFRn-mavc', { top: '1986px', height: 'auto' }, { 'line-height': '1.05' });
    text('ovwFM_ai14', { left: '10px', width: '480px', height: 'auto' }, { 'text-align': 'center' });
    countdownFrame('FBcmWnw-s4', { left: '42px', top: '926px', width: '416px', height: '110px', 'z-index': '70' }, {
      cardBg: '#fdf7f7',
      cardBorder: 'rgba(122, 18, 22, 0.28)',
      cardShadow: '0 6px 18px rgba(122, 18, 22, 0.12)',
      captionColor: '#7a1216',
      tileBg: '#7a1216',
      tileBorder: '#5e0c10',
      tileShadow: '0 3px 8px rgba(122, 18, 22, 0.24)',
      numColor: '#ffffff',
      unitColor: '#fde8e8',
    });
    footerScrim('lg1NSxuoil', 'rgba(42, 10, 14, 0.62)');
  } else if (slug === 'thiep-cuoi-144') {
    calendarWeekdays('RpGDjLLHlJ', {
      pillBg: 'rgba(144, 39, 50, 0.10)',
      pillBorder: 'rgba(144, 39, 50, 0.28)',
      textColor: '#5c1a22',
      satColor: '#902732',
      sunBg: '#902732',
    });
    footerScrim('lbLzeqUXmF', 'rgba(46, 12, 16, 0.62)');
  } else if (slug === 'thiep-cuoi-146') {
    text('viRbi92edu', { left: '4px', width: '188px' });
    calendarWeekdays('h_vvPjemXY', calLightTheme('#4c794b'));
    place('rFBi2K-j6M', { top: '5898px', height: '210px' });
    footerScrim('S8W-_NRBR5', 'rgba(26, 38, 26, 0.62)');
  } else if (slug === 'thiep-cuoi-149') {
    text('GqmtgmbRQr', { left: '16px', width: '216px' });
    text('LY9tBFaGj_', { left: '266px', width: '216px' });
    countdownFrame('-QhhqMFqrq', { left: '42px', top: '1478px', width: '416px', height: '112px', 'z-index': '73' }, {
      cardBg: '#fff9f9',
      cardBorder: 'rgba(141, 12, 23, 0.28)',
      cardShadow: '0 6px 18px rgba(141, 12, 23, 0.12)',
      captionColor: '#8d0c17',
      tileBg: '#8d0c17',
      tileBorder: '#6d0911',
      tileShadow: '0 3px 8px rgba(141, 12, 23, 0.24)',
      numColor: '#ffffff',
      unitColor: '#fde6e8',
    });
    calendarWeekdays('7qlS9EeIt1', calLightTheme('#b22431'));
    footerScrim('MaGnNwasRz', 'rgba(46, 12, 16, 0.62)');
  } else if (slug === 'thiep-cuoi-150') {
    text('PeAOeAfYHB', { left: '10px', width: '290px', height: 'auto' });
    text('pckJDf4edy', { top: '716px', 'z-index': '75' }, { color: '#6f0e0e' });
    countdownFrame('zXPXHAhX-H', { left: '42px', top: '938px', width: '416px', height: '110px', 'z-index': '76' }, {
      cardBg: '#fff9f9',
      cardBorder: 'rgba(111, 14, 14, 0.28)',
      cardShadow: '0 6px 18px rgba(111, 14, 14, 0.12)',
      captionColor: '#6f0e0e',
      tileBg: '#6f0e0e',
      tileBorder: '#520a0a',
      tileShadow: '0 3px 8px rgba(111, 14, 14, 0.24)',
      numColor: '#ffffff',
      unitColor: '#fde6e6',
    });
    calendarWeekdays('DU2NhnW3ed', calLightTheme('#9e1b1b'));
    footerScrim('H-Hn6xsZEZ', 'rgba(46, 12, 16, 0.62)');
  } else if (slug === 'thiep-cuoi-151') {
    text('L4zOOK7KzX', { height: 'auto' }, { 'line-height': '1.05' });
    text('Ph8iBV-Eac', { top: '1986px', height: 'auto' }, { 'line-height': '1.05' });
    text('Fezjbi9mBX', { top: '716px', 'z-index': '75' }, { color: '#525530' });
    calendarWeekdays('rr-UFlKZnk', calLightTheme('#525530'));
    footerScrim('znok4h6r1z', 'rgba(38, 42, 24, 0.62)');
  } else if (slug === 'thiep-cuoi-158') {
    text('NMSQAfDouS', { left: '10px', width: '64px' }, { 'text-align': 'right' });
    text('BkkidZhibn', { left: '78px', width: '146px' }, { 'text-align': 'left' });
    text('S_3xEgGXTW', { left: '274px', width: '66px' }, { 'text-align': 'right' });
    text('LJS72BwiA7', { left: '344px', width: '146px' }, { 'text-align': 'left' });
    calendarWeekdays('ZP4Qc0qa27', {
      pillBg: 'rgba(247, 115, 34, 0.14)',
      pillBorder: 'rgba(247, 115, 34, 0.34)',
      textColor: '#754b23',
      satColor: '#d9570c',
      sunBg: '#f77322',
    });
    place('bGUU1zD2Bz', { top: '7660px', height: '240px' });
  } else if (slug === 'thiep-cuoi-159') {
    text('8gufM39Ahb', { height: 'auto' }, { 'line-height': '1.1' });
    text('WDx3mLI5_F', { height: 'auto' }, { 'line-height': '1.05' });
    text('3bUFJxMXBT', { left: '34px', width: '146px' });
  } else if (slug === 'thiep-sinh-nhat-01') {
    text('i96b4wtSK_', { left: '16px', width: '468px' }, { 'text-align': 'center' });
  } else if (slug === 'thiep-cuoi-124') {
    text('8oKEoM7ZKV', { left: '16px', width: '468px' });
    text('WvbFx1g3fx', { left: '12px', width: '240px' });
    text('S1umgwzLty', { left: '210px', width: '276px' });
    text('ocWsVeNRpC', { left: '210px', width: '276px' });
    text('WGQK7UfqY9', { left: '210px', width: '276px' });
    text('tE8XsYBf_g', { height: 'auto' }, { 'line-height': '1.2' });
    text('MXyTHKIPIV', { height: 'auto' }, { 'line-height': '1.2' });
  } else if (slug === 'thiep-cuoi-129') {
    text('bfFDK8ogbn', { top: '3166px', height: 'auto' }, { 'line-height': '1.1' });
    text('HoUIMrHNxp', { top: '3206px', height: 'auto' }, { 'line-height': '1.0' });
    text('UUgWD6ROHM', { left: '286px', top: '3212px', height: 'auto' }, { 'line-height': '1.1' });
    style('cl-129-countdown-fit', `
      [data-node-id="VPpG4EH9D2"]:not([data-cl-dirty]) [class*="countdown"] > div,
      [data-node-id="VPpG4EH9D2"]:not([data-cl-dirty]) [class*="countDown"] > div {
        padding: 4px 2px !important;
        line-height: 1.15 !important;
        overflow: visible !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
      }
    `);
  } else if (slug === 'thiep-cuoi-130') {
    text('puJwGQig5I', { top: '740px', height: 'auto' }, { 'line-height': '1.15' });
    text('JevHyYELQp', { top: '776px', height: 'auto' }, { 'line-height': '1.25' });
  } else if (slug === 'thiep-cuoi-131') {
    calendarWeekdays('6CYM8hBm-e', {
      pillBg: 'rgba(154, 16, 16, 0.08)',
      pillBorder: 'rgba(154, 16, 16, 0.25)',
      textColor: '#4c1a1a',
      satColor: '#9a1010',
      sunBg: '#b81d24',
    });
  } else if (slug === 'thiep-cuoi-134') {
    place('iwLndfWAaJ', { display: 'none' });
    text('ag90BYbV1K', { top: '2452px', height: 'auto' }, { 'line-height': '1.25' });
    text('UA8yltQHUP', { top: '2490px', height: 'auto' }, { 'line-height': '1.4' });
    text('n0U24e13vO', { top: '2590px', height: 'auto' }, { 'line-height': '1.25' });
    text('wMOcfubWoR', { top: '2624px', height: 'auto' }, { 'line-height': '1.4' });
    text('OUUjebRALG', { top: '3556px', height: 'auto' }, { 'line-height': '1.3' });
    text('yX99oBqk2N', { top: '3598px', height: 'auto' }, { 'line-height': '1.35' });
  } else if (slug === 'thiep-cuoi-138') {
    calendarWeekdays('3KH94TpbJs', {
      cardBg: 'transparent',
      dayColor: '#ffffff',
      pillBg: 'rgba(255, 255, 255, 0.14)',
      pillBorder: 'rgba(255, 255, 255, 0.28)',
      textColor: '#ffffff',
      satColor: '#ffd6d6',
      sunBg: '#c92a2a',
    });
    footerScrim('o1j8P5aE5r', 'rgba(46, 14, 18, 0.64)');
  } else if (slug === 'thiep-cuoi-141') {
    calendarWeekdays('QiKRV6UVdW', {
      pillBg: 'rgba(82, 74, 63, 0.14)',
      pillBorder: 'rgba(82, 74, 63, 0.28)',
      textColor: '#3f382f',
      satColor: '#6f5c43',
      sunBg: '#c84b4b',
    });
    footerScrim('xtxBD3TLGQ', 'rgba(34, 34, 34, 0.64)');
    style('cl-141-ty-shadow', `
      [data-node-id="6mwaehsdC1"]:not([data-cl-dirty]) [contenteditable] {
        text-shadow: 0 2px 6px rgba(0, 0, 0, 0.45) !important;
      }
    `);
  } else if (slug === 'thiep-cuoi-142') {
    text('DrpGV3lpIy', { left: '0px', width: '500px', height: 'auto' }, { 'line-height': '1.05' });
    text('C9q97qQseK', { left: '0px', width: '500px' });
    text('_54VcYkLKp', { left: '0px', width: '500px' });
    text('NWZHzbfsEw', { left: '8px', width: '92px', height: 'auto' });
    countdownFrame('fMf3eZi0IM', { left: '40px', top: '1664px', width: '420px', height: '104px', 'z-index': '65' }, {
      cardBg: 'rgba(255, 250, 244, 0.16)',
      cardBorder: 'rgba(255, 250, 244, 0.36)',
      cardShadow: '0 4px 14px rgba(0, 0, 0, 0.14)',
      captionColor: '#fffaf4',
      tileBg: 'rgba(64, 36, 22, 0.80)',
      tileBorder: 'rgba(255, 245, 232, 0.35)',
      tileShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
      numColor: '#ffffff',
      unitColor: '#f5e6d3',
    });
    footerScrim('YSWJZT8oWj', 'rgba(28, 34, 24, 0.66)');
  } else if (slug === 'thiep-cuoi-145') {
    const edCd145 = clean('1WkMLAhf3s')?.querySelector<HTMLElement>('[contenteditable]');
    if (edCd145 && /cowntdown/i.test(edCd145.innerHTML)) {
      edCd145.innerHTML = edCd145.innerHTML.replace(/cowntdown/gi, 'Countdown');
    }
    text('nruqHvw0zu', { height: 'auto' }, { 'line-height': '1.05' });
    countdownFrame('CD43wUsVny', { left: '42px', top: '5378px', width: '416px', height: '108px', 'z-index': '70' }, {
      cardBg: 'rgba(255, 250, 248, 0.94)',
      cardBorder: 'rgba(104, 13, 22, 0.30)',
      cardShadow: '0 6px 18px rgba(0, 0, 0, 0.16)',
      captionColor: '#680d16',
      tileBg: '#680d16',
      tileBorder: '#4c080f',
      tileShadow: '0 3px 8px rgba(104, 13, 22, 0.25)',
      numColor: '#ffffff',
      unitColor: '#fde8ea',
    });
    footerScrim('plfCFCtIYr', 'rgba(42, 12, 16, 0.66)');
  } else if (slug === 'thiep-cuoi-152') {
    calendarWeekdays('gEGMSQ5ARf', {
      cardBg: 'rgba(255, 252, 246, 0.90)',
      cardBorder: '1px solid rgba(90, 112, 72, 0.32)',
      cardRadius: '10px',
      cardPadding: '6px 8px',
      dayColor: '#222b1b',
      pillBg: 'rgba(90, 112, 72, 0.14)',
      pillBorder: 'rgba(90, 112, 72, 0.30)',
      textColor: '#364729',
      satColor: '#8d1f1f',
      sunBg: '#c83737',
    });
    text('Guq3kCm1fE', { left: '216px', width: '274px', height: 'auto' }, { 'line-height': '1.1' });
    text('JmTgCGMi1q', { left: '12px', width: '268px', height: 'auto' });
    text('TWkBUMnnle', { left: '12px', width: '140px', height: 'auto' });
    const ed152 = clean('TWkBUMnnle')?.querySelector<HTMLElement>('[contenteditable]');
    if (ed152) {
      const w152 = doc.createTreeWalker(ed152, 4 /* NodeFilter.SHOW_TEXT */);
      let tn = w152.nextNode();
      while (tn) {
        if (tn.nodeValue) tn.nodeValue = tn.nodeValue.replace(/[\u00a0 ]{2,}/g, ' ');
        tn = w152.nextNode();
      }
    }
    text('lzaLSdWaC0', { left: '16px', top: '7012px', width: '256px', height: 'auto' });
    text('BynuKwd8Sf', { top: '7998px', height: 'auto' });
    text('KVUtRaSfmp', { top: '14px', height: 'auto' }, { 'line-height': '1.2' });
  } else if (slug === 'thiep-cuoi-153') {
    text('FpKyda3zOy', { left: '12px', width: '234px' });
    text('JrpoOrfxvz', { left: '254px', width: '234px' });
    text('ROyIQKdvNA', { left: '10px', width: '200px', height: 'auto' });
    text('AAJkNQY6ez', { left: '24px', width: '456px', height: 'auto' });
    text('Q83xXjYlxg', { left: '10px', width: '200px', height: 'auto' });
    text('Ho15mLhjJH', { left: '24px', width: '456px', height: 'auto' });
    text('7t3nQQ2ZeV', { left: '16px', width: '280px', height: 'auto' }, { 'line-height': '1.1' });
    text('KAA1nbxsDF', { left: '16px', top: '3946px', width: '468px', height: 'auto' });
    text('oAmCwfGdYz', { left: '12px', width: '472px', height: 'auto' }, { 'line-height': '1.1' });
    text('23tddWpC-y', { left: '24px', width: '460px', height: 'auto' }, { 'line-height': '1.1' });
    text('Py_NgrVQME', { left: '24px', width: '452px', height: 'auto' }, { 'line-height': '1.1' });
    text('hwABKBGjRX', { left: '24px', top: '4654px', width: '452px', height: 'auto' });
    text('NjyYLI-jJJ', { top: '3640px', height: 'auto' });
    text('EY4-FcTvhd', { top: '3684px', height: 'auto' });
  } else if (slug === 'thiep-sinh-nhat-05') {
    const ed156 = clean('-Fjvu3VY2t')?.querySelector<HTMLElement>('[contenteditable]');
    if (ed156) {
      const w156 = doc.createTreeWalker(ed156, 4 /* NodeFilter.SHOW_TEXT */);
      let tn = w156.nextNode();
      while (tn) {
        if (tn.nodeValue) tn.nodeValue = tn.nodeValue.replace(/[\u00a0 ]{2,}/g, ' ').replace(/\u00a0+$/g, '');
        tn = w156.nextNode();
      }
    }
  } else if (slug === 'thiep-cuoi-162') {
    place('iAD3ajl7jL', { display: 'none' });
    const sans162 = '"Quicksand", "Be Vietnam Pro", Arial, sans-serif';
    doc.body?.classList.add('cl162-readable');
    style('cl162-readable-typography', `
      .cl162-readable [contenteditable] {
        font-family: ${sans162} !important;
        font-weight: 500 !important;
        letter-spacing: 0.01em !important;
        line-height: 1.5 !important;
        -webkit-font-smoothing: antialiased;
      }
    `);
    const palette162: Record<string, string> = {
      'CW9LForwBv': '#1b1f26',
      '3pjQ9OU_yL': '#475569',
      'jfD_cq9NhK': '#1f5878',
      '-W3mtrqPGO': '#1b1f26',
      'GHKc-YKY85': '#1b1f26',
      'cTVBhd1_vY': '#1b1f26',
      'ya_9nZwjJN': '#1b1f26',
      'R0hXwWwWBO': '#475569',
      'NsDKQAfO5Q': '#1b1f26',
      '9uQNHSml5K': '#9e6700',
      'tFkVUJ9fMS': '#1b1f26',
      'D-8j08bHKC': '#9e6700',
      '_CV-8iZBG7': '#1b1f26',
      '0MmlFTiJmo': '#1b1f26',
      'zA-rT4-XQK': '#222832',
      'zVvQcun5Tc': '#1b1f26',
      'sZPOfUmX-X': '#222832',
      '4y6ST7PYBX': '#1b1f26',
      'rXgGYga9w8': '#222832',
      '9jULNjbEtU': '#1b1f26',
      '3RBa6TnDt0': '#222832',
      'Itzu8IZ4zp': '#1b1f26',
      'XEV19xfd6n': '#8f0a0a',
      'YVe5MxqK7P': '#1f242d',
      '2sg4LPEorY': '#1b1f26',
      'qRN7QKqngP': '#1b1f26',
      'D9055wC6R8': '#1b1f26',
      'nwwo6QP1u9': '#1f242d',
      'SJAvCaU--k': '#1f242d',
      '3bfRS1Hkx0': '#840000',
      'rIpfp_iMh6': '#1f242d',
      'W_JOAfjWYk': '#840000',
    };
    const accent162 = new Set(['#840000', '#9e6700', '#1f5878', '#8f0a0a']);
    Object.entries(palette162).forEach(([id, col]) => {
      text(id, {}, {
        'font-family': sans162,
        color: col,
        'font-weight': accent162.has(col) ? '700' : '500',
        'line-height': '1.5',
      });
    });
    text('CW9LForwBv', { width: '416px', height: 'auto' }, { 'font-size': '19px', 'font-weight': '700', 'line-height': '1.3' });
    text('jfD_cq9NhK', { left: '30px', top: '122px', width: '218px', height: 'auto' }, { 'font-size': '15px', 'white-space': 'nowrap' });
    text('3pjQ9OU_yL', { left: '258px', top: '122px', width: '150px', height: 'auto' }, { 'font-size': '15px' });
    text('GHKc-YKY85', { left: '10px', width: '206px', height: 'auto' }, { 'font-size': '18.5px', 'white-space': 'nowrap' });
    const gName162 = clean('GHKc-YKY85')?.querySelector<HTMLElement>('[contenteditable]');
    if (gName162) gName162.textContent = (gName162.textContent || '').replace(/\s+/g, ' ').trim();
    text('-W3mtrqPGO', { left: '284px', width: '206px', height: 'auto' }, { 'font-size': '18.5px', 'white-space': 'nowrap' });
    const bName162 = clean('-W3mtrqPGO')?.querySelector<HTMLElement>('[contenteditable]');
    if (bName162) bName162.textContent = (bName162.textContent || '').replace(/\s+/g, ' ').trim();
    text('9uQNHSml5K', {}, { 'font-size': '17px', 'white-space': 'nowrap' });
    text('D-8j08bHKC', {}, { 'font-size': '17px', 'white-space': 'nowrap' });
    text('tFkVUJ9fMS', { width: '185px', height: 'auto' }, { 'font-size': '17px', 'white-space': 'nowrap' });
    text('_CV-8iZBG7', { width: '185px', height: 'auto' }, { 'font-size': '17px', 'white-space': 'nowrap' });
    text('3bfRS1Hkx0', {}, { 'font-weight': '700', 'line-height': '1.3' });
    text('rIpfp_iMh6', { height: 'auto' }, { 'font-size': '15.5px', 'line-height': '1.42' });
    text('W_JOAfjWYk', { top: '9590px', height: 'auto' }, { 'font-size': '28px', 'font-weight': '700', 'line-height': '1.3' });
  } else if (slug === 'thiep-sinh-nhat-06') {
    text('kq1Xp1jKXr', {}, { color: '#821d47' });
    text('zUzzBy8e6q', {}, { color: '#821d47' });
    text('HZMoyoqAr7', {}, { color: '#5a1d36' });
    text('3329e3CMqj', {}, { color: '#5a1d36' });
    style('cl-166-contrast', `
      [data-node-id="kq1Xp1jKXr"]:not([data-cl-dirty]) [contenteditable],
      [data-node-id="kq1Xp1jKXr"]:not([data-cl-dirty]) [contenteditable] *,
      [data-node-id="zUzzBy8e6q"]:not([data-cl-dirty]) [contenteditable],
      [data-node-id="zUzzBy8e6q"]:not([data-cl-dirty]) [contenteditable] * {
        color: #821d47 !important;
        -webkit-text-fill-color: #821d47 !important;
      }
      [data-node-id="HZMoyoqAr7"]:not([data-cl-dirty]) [contenteditable],
      [data-node-id="HZMoyoqAr7"]:not([data-cl-dirty]) [contenteditable] *,
      [data-node-id="3329e3CMqj"]:not([data-cl-dirty]) [contenteditable],
      [data-node-id="3329e3CMqj"]:not([data-cl-dirty]) [contenteditable] * {
        color: #5a1d36 !important;
        -webkit-text-fill-color: #5a1d36 !important;
      }
    `);
  } else if (slug === 'thiep-sinh-nhat-10') {
    calendarWeekdays('xZTM1m6_BU', {
      cardBg: 'transparent',
      dayColor: '#ffffff',
      pillBg: 'rgba(255, 255, 255, 0.14)',
      pillBorder: 'rgba(255, 255, 255, 0.28)',
      textColor: '#ffffff',
      satColor: '#e8f5e0',
      sunBg: '#d9534f',
    });
  } else if (slug === 'thiep-trung-thu-1') {
    style('cl-186-festive-bg', `
      #root-page-container:not([data-cl-dirty]) {
        background: linear-gradient(180deg, #9c161b 0%, #7d0f14 55%, #5e0a0e 100%) !important;
        background-color: #7d0f14 !important;
      }
      [data-node-id="2QEnDX8Eij"]:not([data-cl-dirty]),
      [data-node-id="vCYWufcYrE"]:not([data-cl-dirty]),
      [data-node-id="PYBKR7Y3dB"]:not([data-cl-dirty]) {
        mix-blend-mode: multiply !important;
      }
    `);
    place('hNeajwEuUU', { display: 'none' });
    place('rnfFxAtsFC', { display: 'none' });
    text('TVKHRQ6HBn', { left: '12px', width: '476px', height: 'auto' }, { 'line-height': '1.15' });
    text('UebFFeCiRI', { left: '12px', width: '476px', height: 'auto' }, { 'line-height': '1.15' });
    text('-NnyFUE9xh', { height: 'auto' }, { 'line-height': '1.1' });
    text('5Zthx-EaHi', { height: 'auto' }, { 'line-height': '1.1' });
  } else if (slug === 'thiep-trung-thu-2') {
    style('cl-187-festive-bg', `
      #root-page-container:not([data-cl-dirty]) {
        background: linear-gradient(180deg, #162447 0%, #1f3366 55%, #121c38 100%) !important;
        background-color: #162447 !important;
      }
      [data-node-id="XUrI6PZa9c"]:not([data-cl-dirty]) *,
      [data-node-id="gFbt-VJLJq"]:not([data-cl-dirty]) *,
      [data-node-id="-2ly2LEEUP"]:not([data-cl-dirty]) * {
        color: #ffe082 !important;
        -webkit-text-fill-color: #ffe082 !important;
        background-image: none !important;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 0.45) !important;
      }
      [data-node-id="kLVFVa7D4D"]:not([data-cl-dirty]) *,
      [data-node-id="p0Lt0GR42_"]:not([data-cl-dirty]) *,
      [data-node-id="pwUqW4LIEU"]:not([data-cl-dirty]) *,
      [data-node-id="975Z6KZscL"]:not([data-cl-dirty]) *,
      [data-node-id="0fhYN3pdmx"]:not([data-cl-dirty]) *,
      [data-node-id="Wezv8GLGaY"]:not([data-cl-dirty]) *,
      [data-node-id="BFkHYZsE3G"]:not([data-cl-dirty]) *,
      [data-node-id="CZ3GTM-Fz2"]:not([data-cl-dirty]) *,
      [data-node-id="dulZjtMLHG"]:not([data-cl-dirty]) * {
        color: #ffffff !important;
        -webkit-text-fill-color: #ffffff !important;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.35) !important;
      }
    `);
    text('XUrI6PZa9c', { top: '202px', height: 'auto' }, { 'line-height': '1.25' });
    text('gFbt-VJLJq', { top: '296px', height: 'auto' }, { 'line-height': '1.25' });
    place('Chpdp_I5AD', { display: 'none' });
    place('j223R4dMh-', { display: 'none' });
  } else if (slug === 'thiep-valentine-1') {
    text('AlzQDw1G-B', { top: '1220px', height: 'auto' }, { 'line-height': '1.2' });
    text('pSsS2BMmry', { top: '1244px', height: 'auto' }, { 'line-height': '1.2' });
    text('W4JKqFKz6t', { top: '1266px', height: 'auto' }, { 'line-height': '1.2' });
    text('jGqRQoI0Pg', { top: '1378px', height: 'auto' }, { 'line-height': '1.2' });
    text('u4VzPXZDS2', { top: '1406px', height: 'auto' }, { 'line-height': '1.2' });
    text('WYADsnpK8d', { top: '1546px', height: 'auto' }, { 'line-height': '1.25' });
    text('8grHT1Sx58', { top: '1582px', height: 'auto' }, { 'line-height': '1.2' });
    text('1ywjr1O01f', { top: '1606px', height: 'auto' }, { 'line-height': '1.2' });
    style('cl-188-cd-card', `
      [data-node-id="GtkL8lTk5M"]:not([data-cl-dirty]) {
        background: rgba(255, 240, 244, 0.92) !important;
        border: 1px solid rgba(138, 13, 13, 0.22) !important;
        border-radius: 10px !important;
        padding: 4px 8px !important;
        box-sizing: border-box !important;
        box-shadow: 0 3px 10px rgba(138, 13, 13, 0.12) !important;
      }
    `);
  } else if (slug === 'thiep-ky-yeu-1') {
    style('cl-111-cd-card', `
      [data-node-id="oK9brDbDcE"]:not([data-cl-dirty]) .countdown > div {
        background: rgba(255, 249, 232, 0.94) !important;
        border: 1px solid rgba(212, 175, 55, 0.38) !important;
        border-radius: 10px !important;
        padding: 6px 4px !important;
        box-shadow: 0 2px 8px rgba(43, 43, 43, 0.06) !important;
      }
    `);
  } else if (slug === 'thiep-ky-yeu-2') {
    text('1VtCJ4Y5FJ', { left: '145px', top: '1048px', width: '210px', height: 'auto' }, { 'line-height': '1.1' });
    text('P5hvgI0wP5', { left: '16px', top: '1096px', width: '152px', height: 'auto' }, { 'line-height': '1.1' });
    text('R-uqJIf2Yi', { left: '185px', top: '1084px', width: '130px', height: 'auto' }, { 'line-height': '1' });
    text('FU16nasLrZ', { left: '332px', top: '1096px', width: '152px', height: 'auto' }, { 'line-height': '1.1' });
  } else if (slug === 'thiep-sinh-nhat-02') {
    calendarWeekdays('dGX28UCIiR', {
      cardBg: 'rgba(255, 255, 255, 0.88)',
      cardBorder: '1px solid rgba(43, 116, 176, 0.25)',
      cardRadius: '14px',
      dayColor: '#1d4f7a',
      pillBg: 'rgba(43, 116, 176, 0.14)',
      pillBorder: 'rgba(43, 116, 176, 0.28)',
      textColor: '#1d4f7a',
      satColor: '#2b74b0',
      sunBg: '#2b74b0',
    });
  } else if (slug === 'thiep-sinh-nhat-03') {
    calendarWeekdays('U9A8Se3QWn', {
      cardBg: 'transparent',
      dayColor: '#1d56ab',
      pillBg: 'rgba(35, 109, 216, 0.12)',
      pillBorder: 'rgba(35, 109, 216, 0.26)',
      textColor: '#1d56ab',
      satColor: '#236dd8',
      sunBg: '#236dd8',
    });
  } else if (slug === 'thiep-sinh-nhat-04') {
    calendarWeekdays('aAfymUQ5D2', {
      cardBg: 'rgba(92, 6, 6, 0.55)',
      cardBorder: '1px solid rgba(248, 200, 132, 0.28)',
      cardRadius: '12px',
      dayColor: '#ffe3b3',
      pillBg: 'rgba(248, 200, 132, 0.16)',
      pillBorder: 'rgba(248, 200, 132, 0.34)',
      textColor: '#ffe3b3',
      satColor: '#ffd280',
      sunBg: '#c92a2a',
    });
    text('b8vuZQwxmJ', { top: '2054px', height: 'auto' }, { 'line-height': '1' });
    text('8jLM88zA2K', { top: '2098px', height: 'auto' });
    text('V7w9XJM4it', { left: '440px', width: '54px', height: 'auto' });
    text('lZqIqCHovx', { left: '440px', width: '54px', height: 'auto' });
    text('aHTPLu_IKK', { left: '440px', width: '54px', height: 'auto' });
    text('ZGetu1g4gH', { left: '440px', width: '54px', height: 'auto' });
    style('cl-155-cd-card', `
      [data-node-id="xDf3QK7Tt2"]:not([data-cl-dirty]) .countdown > div {
        background: rgba(92, 6, 6, 0.72) !important;
        border: 1px solid rgba(248, 200, 132, 0.38) !important;
        border-radius: 10px !important;
        padding: 6px 4px !important;
      }
    `);
  } else if (slug === 'thiep-sinh-nhat-08') {
    text('CLQRHZ3fqZ', { left: '168px', width: '76px', height: 'auto' }, { 'line-height': '1' });
  } else if (slug === 'thiep-sinh-nhat-09') {
    calendarWeekdays('P1h3S7hRfx', {
      cardBg: 'rgba(255, 245, 248, 0.85)',
      cardBorder: '1px solid rgba(238, 74, 132, 0.22)',
      cardRadius: '14px',
      dayColor: '#c82360',
      pillBg: 'rgba(238, 74, 132, 0.14)',
      pillBorder: 'rgba(238, 74, 132, 0.28)',
      textColor: '#c82360',
      satColor: '#ee4a84',
      sunBg: '#ee4a84',
    });
    text('eZTuIqYltQ', { left: '20px', width: '460px', height: 'auto' });
    text('-P9jL414aW', { left: '226px', width: '250px', height: 'auto' });
    style('cl-169-cd-card', `
      [data-node-id="T-v4fiJdhM"]:not([data-cl-dirty]) {
        background: rgba(255, 245, 248, 0.9) !important;
        border: 1px solid rgba(238, 74, 132, 0.28) !important;
        border-radius: 12px !important;
        padding: 6px 4px !important;
        box-sizing: border-box !important;
      }
    `);
  } else if (slug === 'thiep-tan-gia-1') {
    calendarWeekdays('VZvFnsvOZv', {
      cardBg: 'transparent',
      dayColor: '#7a2000',
      pillBg: 'rgba(163, 44, 1, 0.12)',
      pillBorder: 'rgba(163, 44, 1, 0.25)',
      textColor: '#7a2000',
      satColor: '#a32c01',
      sunBg: '#a32c01',
    });
    text('n63eYYZ01T', { left: '10px', width: '480px', height: 'auto' });
  } else if (slug === 'thiep-tan-gia-2') {
    calendarWeekdays('PVF4hcQ0l0', {
      cardBg: 'transparent',
      dayColor: '#4a1208',
      pillBg: 'rgba(197, 19, 21, 0.13)',
      pillBorder: 'rgba(197, 19, 21, 0.28)',
      textColor: '#7a1113',
      satColor: '#a51416',
      sunBg: '#c51315',
    });
    text('P8RziY_enX', { top: '2018px', height: 'auto' });
  } else if (slug === 'thiep-tat-nien-2') {
    text('YfWNH1LWqm', { left: '22px', width: '88px', height: 'auto' });
    text('eyDZrwTOgP', { left: '33px', width: '440px', height: 'auto' });
    text('-mSlBCK55C', { left: '33px', width: '440px', height: 'auto' });
    text('WG4DAhTwrV', { left: '33px', width: '440px', height: 'auto' });
    text('ttArX0T4vK', { left: '33px', width: '440px', height: 'auto' });
    text('ypXog4CXOp', { left: '33px', width: '440px', height: 'auto' });
    text('X_1cLYqhUy', { top: '1554px', height: 'auto' }, { 'font-size': '24px', 'line-height': '1.2' });
    text('c-IrwAi_5C', { top: '1608px', height: 'auto' }, { 'line-height': '1.3' });
    text('8lFOIzo4Gi', { top: '1652px', height: 'auto' });
  } else if (slug === 'thiep-tat-nien-3') {
    calendarWeekdays('0twrDqY4yP', {
      cardBg: 'transparent',
      dayColor: '#1f3666',
      pillBg: 'rgba(47, 77, 136, 0.12)',
      pillBorder: 'rgba(47, 77, 136, 0.26)',
      textColor: '#1f3666',
      satColor: '#2f4d88',
      sunBg: '#cf0909',
    });
    text('5ujFvFMO6G', { left: '56px', width: '426px', height: 'auto' });
    text('AIwT3BbOh6', { left: '46px', width: '184px', height: 'auto' });
    text('U2r38M6waK', { left: '248px', width: '145px', height: 'auto' });
    place('Wm-d8lwove', { display: 'none' });
    const urlEd175 = clean('-RYGxZHdUS')?.querySelector<HTMLElement>('[contenteditable]');
    if (urlEd175) urlEd175.textContent = 'https://grandpalace.vn';
  } else if (slug === 'thiep-tat-nien-4') {
    calendarWeekdays('sBv4YbnXGt', {
      cardBg: 'transparent',
      dayColor: '#1f1f1f',
      pillBg: 'rgba(158, 11, 15, 0.12)',
      pillBorder: 'rgba(158, 11, 15, 0.24)',
      textColor: '#7a090c',
      satColor: '#9e0b0f',
      sunBg: '#9e0b0f',
    });
    style('cl-176-compact-cal', `
      [data-node-id="sBv4YbnXGt"]:not([data-cl-dirty]) .cl-cal-weekdays {
        padding: 2px 4px 4px !important;
        gap: 2px !important;
      }
      [data-node-id="sBv4YbnXGt"]:not([data-cl-dirty]) .cl-cal-weekdays > span {
        font-size: 9px !important;
        padding: 2px 0 !important;
      }
      [data-node-id="sBv4YbnXGt"]:not([data-cl-dirty]) .calendar > .template-three {
        font-size: 11px !important;
      }
    `);
    for (const id176 of ['EBXEE9z-iY', 'vF_PRd9rdM']) {
      const ed176 = clean(id176)?.querySelector<HTMLElement>('[contenteditable]');
      if (ed176) {
        const w176 = doc.createTreeWalker(ed176, 4);
        let tn = w176.nextNode();
        while (tn) {
          if (tn.nodeValue) tn.nodeValue = tn.nodeValue.replace(/[\u00a0 ]{2,}/g, ' ').replace(/\u00a0+$/g, '');
          tn = w176.nextNode();
        }
      }
    }
  } else if (slug === 'thiep-tat-nien-5') {
    place('9b1Y3iYp1t', { display: 'none' });
    const logoHost = clean('otbybJR1Kj');
    if (logoHost) {
      const emblemSize = 92;
      place('otbybJR1Kj', {
        left: `${Math.round((500 - emblemSize) / 2)}px`,
        top: '774px',
        width: `${emblemSize}px`,
        height: `${emblemSize}px`,
        'border-radius': '9999px',
        overflow: 'hidden',
        border: '2px solid rgba(244, 212, 124, 0.92)',
        'box-shadow': '0 6px 18px rgba(105, 8, 12, 0.28)',
        'background-color': '#8a050b',
      });
      const inner = logoHost.querySelector<HTMLElement>('[data-transition-key]') || logoHost;
      inner.style.borderRadius = '9999px';
      inner.style.overflow = 'hidden';
      const imgEl = doc.createElement('img');
      imgEl.className = 'cl177-emblem-img';
      imgEl.src = '/legacy/cinelove/assets/corporate-gala-emblem.png';
      imgEl.alt = 'Logo doanh nghiệp';
      imgEl.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:9999px;display:block;';
      inner.replaceChildren(imgEl);
    }
  } else if (slug === 'thiep-tot-nghiep-2') {
    calendarWeekdays('EjG8Rtj0IN', {
      cardBg: 'transparent',
      dayColor: '#2c4c6b',
      pillBg: 'rgba(54, 91, 125, 0.13)',
      pillBorder: 'rgba(54, 91, 125, 0.26)',
      textColor: '#2c4c6b',
      satColor: '#365b7d',
      sunBg: '#d9534f',
    });
  } else if (slug === 'thiep-tot-nghiep-4') {
    text('MM5eYU8QPk', { left: '12px', width: '210px', height: 'auto' });
    text('CX1oD3AtWK', { left: '10px', width: '210px', height: 'auto' });
    text('AGsc67Tm9o', { left: '310px', width: '175px', height: 'auto' });
  }

  // Batch 44 post-pass refinements (synced for both React preview & standalone HTML)
  const lockStaticVisible = (id: string) => {
    const box = clean(id);
    if (!box) return;
    box.dataset.clStaticCover = 'true';
    box.classList.add('is-revealed');
    box.style.setProperty('opacity', '1', 'important');
    box.style.setProperty('visibility', 'visible', 'important');
    box.querySelectorAll<HTMLElement>('[data-transition-key]').forEach((tk) => {
      tk.dataset.clStaticCover = 'true';
      tk.dataset.revealed = '1';
      tk.classList.add('is-revealed');
      tk.style.setProperty('opacity', '1', 'important');
      tk.style.setProperty('visibility', 'visible', 'important');
      tk.style.setProperty('transform', 'none', 'important');
      tk.style.setProperty('filter', 'none', 'important');
    });
  };

  if (slug === 'thiep-cuoi-132') {
    const firstLove = clean('0luOevWzyf')?.querySelector<HTMLElement>('[contenteditable]');
    if (firstLove) firstLove.textContent = 'love';
    const secondYou = clean('rIIx-fRGKG')?.querySelector<HTMLElement>('[contenteditable]');
    if (secondYou) secondYou.textContent = 'you';
  } else if (slug === 'thiep-cuoi-124') {
    for (const [id, topPx] of [['S1umgwzLty', 3912], ['ocWsVeNRpC', 5252], ['WGQK7UfqY9', 6742]] as const) {
      text(id, { left: '222px', top: `${topPx}px`, width: '248px', height: 'auto' }, { 'line-height': '1.35' });
    }
  } else if (slug === 'thiep-cuoi-134') {
    place('Pgy9eq3lmZ', { left: '344px', top: '3811px', width: '92px', height: '339px' });
    style('cl134-countdown-align', `
      [data-node-id="Pgy9eq3lmZ"] > div,
      [data-node-id="Pgy9eq3lmZ"] .countdown-wrapper {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: space-between !important;
        width: 100% !important;
        height: 100% !important;
        box-sizing: border-box !important;
        padding: 12px 0 !important;
      }
    `);
  } else if (slug === 'thiep-cuoi-153') {
    text('KAA1nbxsDF', { left: '16px', top: '3940px', width: '326px', height: 'auto' }, { 'text-align': 'left' });
    const guestPhoto = clean('1XLAgvhK8p');
    if (guestPhoto) {
      place('1XLAgvhK8p', { left: '358px', top: '3884px', width: '108px', height: '112px' });
      guestPhoto.style.overflow = 'hidden';
      guestPhoto.style.borderRadius = '10px';
      guestPhoto.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)';
      const targetSrc = '/images/covers/cleaned/batch084/view-2733.svg';
      const inner = guestPhoto.querySelector<HTMLElement>('[data-transition-key]') || guestPhoto;
      const freshImg = doc.createElement('img');
      freshImg.src = targetSrc;
      freshImg.alt = 'Ảnh cô dâu chú rể';
      freshImg.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;border-radius:10px;';
      inner.style.removeProperty('mask-image');
      inner.style.removeProperty('-webkit-mask-image');
      inner.innerHTML = '';
      inner.appendChild(freshImg);
    }
    ['1XLAgvhK8p', 'l9L8GeHxUQ', '7t3nQQ2ZeV', 'KAA1nbxsDF'].forEach(lockStaticVisible);
    style('cl153-guestbook-photo-lock', `
      [data-node-id="1XLAgvhK8p"],
      [data-node-id="1XLAgvhK8p"] [data-transition-key],
      [data-node-id="1XLAgvhK8p"] img,
      [data-node-id="l9L8GeHxUQ"],
      [data-node-id="l9L8GeHxUQ"] [data-transition-key] {
        opacity: 1 !important;
        visibility: visible !important;
        transform: none !important;
        filter: none !important;
        animation: none !important;
      }
    `);
  } else if (slug === 'thiep-sinh-nhat-05') {
    place('13d2RG4qpR', { display: 'none' });
    place('NOagBG_qTq', { height: '186px', overflow: 'hidden' });
    setCanvasHeight('6790px');
  } else if (slug === 'thiep-valentine-1') {
    const serif188 = '"Lora Regular", "PlayfairDisplay", Georgia, serif';
    const sans188 = '"Quicksand", "Be Vietnam Pro", Arial, sans-serif';
    text('hqjXycd-2q', { top: '530px', left: '12px', width: '476px', height: 'auto' }, {
      'font-family': serif188,
      'font-size': '15.5px',
      'font-weight': '500',
      'line-height': '1.45',
      color: '#3b1f22',
    });
    text('7tLEJ2fpt6', { left: '234px', top: '646px', width: '116px', height: 'auto', 'z-index': '45', transform: 'rotate(11.3deg)' }, {
      'font-family': serif188,
      'font-size': '12.5px',
      'font-weight': '600',
      'line-height': '1.3',
      'text-align': 'center',
      color: '#4a151b',
    });
    place('pSsS2BMmry', { display: 'none' });
    text('AlzQDw1G-B', { left: '82px', top: '1226px', width: '178px', height: 'auto', transform: 'rotate(355deg)' }, {
      'font-family': sans188,
      'font-size': '14px',
      'font-weight': '700',
      'line-height': '1.3',
      color: '#3b1a1d',
    });
    text('W4JKqFKz6t', { left: '86px', top: '1256px', width: '170px', height: 'auto', transform: 'rotate(355deg)' }, {
      'font-family': sans188,
      'font-size': '13px',
      'font-weight': '600',
      'line-height': '1.3',
      color: '#5e3236',
    });
    text('jGqRQoI0Pg', { left: '254px', top: '1380px', width: '176px', height: 'auto', transform: 'rotate(12deg)' }, {
      'font-family': sans188,
      'font-size': '13.5px',
      'font-weight': '700',
      'line-height': '1.3',
      color: '#3b1a1d',
    });
    text('u4VzPXZDS2', { left: '252px', top: '1406px', width: '164px', height: 'auto', transform: 'rotate(12deg)' }, {
      'font-family': sans188,
      'font-size': '12.5px',
      'font-weight': '600',
      'line-height': '1.3',
      color: '#5e3236',
    });
    text('WYADsnpK8d', { left: '154px', top: '1554px', width: '168px', height: 'auto', transform: 'rotate(332.6deg)' }, {
      'font-family': sans188,
      'font-size': '10.5px',
      'font-weight': '500',
      'line-height': '1.25',
      color: '#3b1a1d',
    });
    text('8grHT1Sx58', { left: '170px', top: '1584px', width: '170px', height: 'auto', transform: 'rotate(332.6deg)' }, {
      'font-family': sans188,
      'font-size': '12.5px',
      'font-weight': '700',
      'line-height': '1.25',
      color: '#3b1a1d',
    });
    text('1ywjr1O01f', { left: '188px', top: '1606px', width: '155px', height: 'auto', transform: 'rotate(332.6deg)' }, {
      'font-family': sans188,
      'font-size': '11.5px',
      'font-weight': '600',
      'line-height': '1.25',
      color: '#5e3236',
    });
    place('QJNe9D303p', { height: '400px' });
    text('9d_9TpLPld', { left: '154px', top: '1824px', width: '288px', height: 'auto', transform: 'rotate(2.25deg)' }, {
      'font-family': sans188,
      'font-size': '11.8px',
      'font-weight': '500',
      'line-height': '1.44',
      color: '#2b1719',
    });
    place('ovCr16iRdm', { top: '2124px', left: '156px' });
    place('A-HzFLKOud', { top: '2126px' });
    setCanvasHeight('2260px');
  } else if (slug === 'thiep-tot-nghiep-1') {
    const serif179 = '"PlayfairDisplay", "Lora Regular", Georgia, serif';
    const sans179 = '"Quicksand", "Be Vietnam Pro", Arial, sans-serif';
    doc.body?.classList.add('cl179-readable');
    style('cl179-readable-typography', `
      .cl179-readable [contenteditable] {
        -webkit-font-smoothing: antialiased;
        line-height: 1.45 !important;
      }
      [data-node-id="rdwH3DARSn"] .photo-bg-wrap,
      [data-node-id="rdwH3DARSn"] img {
        filter: brightness(0.55) contrast(1.08) !important;
      }
    `);
    place('rdwH3DARSn', { 'background-color': '#0f2338', 'border-radius': '6px', overflow: 'hidden' });
    const bannerBg = clean('rdwH3DARSn')?.querySelector<HTMLElement>('.photo-bg-wrap, img');
    if (bannerBg) {
      bannerBg.style.setProperty('filter', 'brightness(0.55) contrast(1.08)', 'important');
    }
    text('80p2lCkxBu', { left: '234px', width: '196px', height: 'auto' }, { 'text-align': 'right' });
    lockStaticVisible('rdwH3DARSn');
    lockStaticVisible('jwVzGuxmcD');
    const navyAccent179: Record<string, [string, string]> = {
      '80p2lCkxBu': ['17px', serif179],
      '3j3iO6jKk7': ['16.5px', sans179],
      'BR_0LyfxSM': ['21px', serif179],
      'JHdY_mGFM3': ['20px', serif179],
      'xUFkODll4A': ['20px', serif179],
      'BC9Cz6HoW0': ['20px', serif179],
    };
    Object.entries(navyAccent179).forEach(([id, [fs, ff]]) => {
      text(id, { height: 'auto' }, {
        'font-family': ff,
        'font-size': fs,
        'font-weight': '700',
        color: '#144a75',
        'line-height': '1.35',
      });
    });
    const body179: Record<string, [string, string, string]> = {
      'cIAbD4OomT': ['15.5px', sans179, '600'],
      'YRNWq36Rxg': ['16px', sans179, '600'],
      'sAwSjKQrpj': ['16.5px', sans179, '600'],
      '0QGeLZIL9S': ['15.5px', sans179, '500'],
      '04u8Kh4CS9': ['22px', serif179, '700'],
      'pwfShVValS': ['19px', serif179, '700'],
      '6g0bejrZKl': ['15.5px', sans179, '500'],
      'KLXkEVbfWU': ['18px', sans179, '600'],
      'kDdZhKfWVG': ['18px', sans179, '600'],
      'q6JqkHPu53': ['15.5px', sans179, '500'],
    };
    Object.entries(body179).forEach(([id, [fs, ff, fw]]) => {
      text(id, { height: 'auto' }, {
        'font-family': ff,
        'font-size': fs,
        'font-weight': fw,
        color: '#1a222d',
        'line-height': '1.45',
      });
    });
    text('jwVzGuxmcD', { height: 'auto' }, {
      'font-family': serif179,
      'font-size': '28px',
      'font-weight': '700',
      color: '#ffffff',
      'text-shadow': '0 2px 10px rgba(0, 0, 0, 0.88)',
      'line-height': '1.25',
    });
    const tlTimes179 = ['zys4HCk2ie', 'jxM5mbgAo1', 'IgB7Rb_ebR', '_6MlPsR5nG', 'wibB73gvFD'];
    const tlDescs179 = ['N9c7GOtXqo', 'O8R8jmaYHs', 'Tj1YBsujZS', 'pEP4AZT4KK', 'Sb8MDQD8uX'];
    tlTimes179.forEach((id) => {
      text(id, { height: 'auto' }, {
        'font-family': sans179,
        'font-size': '16.5px',
        'font-weight': '700',
        color: '#144a75',
        'line-height': '1.35',
      });
    });
    tlDescs179.forEach((id) => {
      text(id, { height: 'auto' }, {
        'font-family': sans179,
        'font-size': '16px',
        'font-weight': '600',
        color: '#1a222d',
        'line-height': '1.35',
      });
    });
  } else if (slug === 'thiep-tat-nien-6') {
    place('y4bk20Makr', { overflow: 'visible' });
    lockStaticVisible('y4bk20Makr');
    place('srMBLiBHuM', { top: '1446px' });
  } else if (slug === 'thiep-tot-nghiep-8') {
    place('-wiNrnqaq7', { overflow: 'visible' });
    lockStaticVisible('-wiNrnqaq7');
  } else if (slug === 'thiep-tat-nien-4') {
    place('R8nHV2NNrR', { top: '2962px', height: 'auto' });
    place('0VPq-PiT9E', { top: '3028px', height: '254px', overflow: 'hidden', 'pointer-events': 'auto' });
    lockStaticVisible('R8nHV2NNrR');
    lockStaticVisible('0VPq-PiT9E');
  } else if (slug === 'thiep-tat-nien-2') {
    place('YfWNH1LWqm', { display: 'none' });
    const crestHost = clean('T3MgIvqrTz');
    if (crestHost) {
      place('T3MgIvqrTz', {
        'border-radius': '9999px',
        overflow: 'hidden',
        border: '2px solid rgba(244, 212, 124, 0.9)',
        'box-shadow': '0 6px 18px rgba(80, 5, 10, 0.35)',
        'background-color': '#8a050b',
      });
      const inner = crestHost.querySelector<HTMLElement>('[data-transition-key]') || crestHost;
      inner.style.position = 'relative';
      inner.style.borderRadius = '9999px';
      inner.style.overflow = 'hidden';
      const img = doc.createElement('img');
      img.className = 'cl174-emblem-img';
      img.src = '/legacy/cinelove/assets/corporate-gala-emblem.png';
      img.alt = 'Logo gala tất niên';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:9999px;display:block;';
      inner.replaceChildren(img);
    }
  } else if (slug === 'thiep-cuoi-152') {
    style('cl152-crest-accent', `
      @keyframes cl152CrestPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.06); }
      }
      [data-node-id="2OJXZjGooy"] img {
        animation: cl152CrestPulse 3.2s ease-in-out infinite;
        transform-origin: center center;
      }
      @media (prefers-reduced-motion: reduce) {
        [data-node-id="2OJXZjGooy"] img { animation: none !important; }
      }
    `);
  }

  // Latest positioning follow-ups: keep captions clear of real photo bounds.
  if (slug === 'thiep-cuoi-153') {
    for (const id of ['FpKyda3zOy', 'JrpoOrfxvz']) {
      text(id, { top: '1805px', height: 'auto' }, { 'font-size': '64px', 'line-height': '1.1', 'font-weight': '400' });
    }
  }
  if (slug === 'thiep-valentine-1') {
    text('AlzQDw1G-B', { top: '1242px', height: 'auto' });
    text('W4JKqFKz6t', { top: '1272px', height: 'auto' });
    text('jGqRQoI0Pg', { top: '1402px', height: 'auto' });
    text('u4VzPXZDS2', { top: '1432px', height: 'auto' });
    text('8grHT1Sx58', { top: '1594px', height: 'auto' });
    text('1ywjr1O01f', { top: '1616px', height: 'auto' });
  }
  if (slug === 'thiep-cuoi-90') {
    text('9zus71OXK_', { top: '3420px', height: 'auto' });
    // Reserve the added caption interval rather than overlap the next quote.
    let definitions: Record<string, { props?: Record<string, unknown> }> = {};
    try { definitions = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}').nodes || {}; } catch { /* Older archive. */ }
    const shifted = new Set<HTMLElement>();
    for (const [id, definition] of Object.entries(definitions)) {
      if (Number(definition.props?.top) < 3440 || !Number.isFinite(Number(definition.props?.top))) continue;
      const box = clean(id);
      if (!box || shifted.has(box)) continue;
      shifted.add(box);
      box.dataset.cl47OriginalTop ||= box.style.top || String(definition.props?.top);
      box.style.setProperty('top', `${parseFloat(box.dataset.cl47OriginalTop) + 60}px`, 'important');
    }
    place('2mefJX6KUQ', { height: '661.529px' });
    const root = doc.getElementById('root-page-container');
    if (root) {
      root.dataset.cl47OriginalHeight ||= root.style.height || '8406px';
      setCanvasHeight(`${parseFloat(root.dataset.cl47OriginalHeight) + 60}px`);
    }
  }

  applyDepthOrder();
  if (doc.fonts?.status === 'loading') void doc.fonts.ready.then(applyDepthOrder);

  // Override depth delays for curated motion templates & tighten CL-176 schedule delays
  if (slug === 'thiep-tat-nien-4') {
    const fastRows = [
      '7CAMlDaem3', '13h6ju2PnA',
      'JH8zZhvkYB', 'L7qfH_A_DW',
      '3CUP1J_x57', 'tKckEFsaTO',
      'Q5Y4YboOtz', '8W_E_anjMC',
      'pPg37S7zRU', 'nJmHksGQXP',
    ];
    fastRows.forEach((id, idx) => {
      const box = clean(id);
      if (!box) return;
      const delay = (0.06 + Math.floor(idx / 2) * 0.06).toFixed(2);
      box.querySelectorAll<HTMLElement>('[data-transition-key]').forEach((tk) => {
        tk.dataset.clDepthDelay = delay;
        tk.style.setProperty('--cl-depth-delay', `${delay}s`);
      });
    });
  }

  // Standalone choreography sync (embedded React uses animationEngine.ts)
  if (
    (slug === 'thiep-cuoi-137' || slug === 'thiep-cuoi-152' || slug === 'thiep-tat-nien-2') &&
    !doc.querySelector('[data-cl-animation-bound]') && !doc.documentElement.dataset.clCuratedMotion
  ) {
    const win = doc.defaultView;
    const reduced = win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const rootPage = doc.getElementById('root-page-container');
    if (rootPage && !reduced) {
      doc.documentElement.dataset.clCuratedMotion = 'true';
      const specFor = (id: string): [string, number, number] => {
        if (slug === 'thiep-cuoi-137') {
          const bg = new Set(['UY6sKnhb6z', 'BuEwePx2Z3', 'ZX2rkJ9qx3', 'JUDfozWuhE']);
          const zoom = new Set(['VZbUOnYH48', 'oR3m2kolXE', '28eWJXCRGQ', 'W2FTG8Kykl', 'cUP1gPVs8B', 'OGFg5pMN11', 'LZ1fT25Jtg', 'Dd_7yVfniX']);
          const left = new Set(['W5pRjO_DuH', '9I1a4gEgYN', '5D40CcHc3q', 'PL86Ro0Wne', 'xtqdcb_zYi', 'HPpXEH2G2e', 'V4MnizVXrr', 'lJw5NlmZEv', 'l-6by5eTuV', 'hOJSOnvW2w']);
          const right = new Set(['Jy5FNwUpQu', '9bKYW3zP1_', 'JSNMszI4Rc', '2kelgzWMxv', 'aRTgrbtbQy', 'SHDet9wnDu', '-PlK4nZamF', 'R8gCR9ryO4', 'FAKVBB5S1z', 'Rdpd6bSoMm', 'nXzUURPir9', 'XEdYriRauN', 'jm7BqDQQ0R', 'zOdxkZifL2', 'e2FfB6FXWO']);
          if (bg.has(id)) return ['none', 0, 0.72];
          if (zoom.has(id)) return ['scale(0.95)', 0.1, 0.85];
          if (left.has(id)) return ['translateX(-24px)', 0.16, 0.78];
          if (right.has(id)) return ['translateX(24px)', 0.16, 0.78];
          if (id === '-0wbBAGUp-') return ['translateY(-18px)', 0.12, 0.72];
          return ['translateY(22px)', 0.16, 0.74];
        }
        if (slug === 'thiep-cuoi-152') {
          const bg = new Set(['veBDdSZhuu', 'nSlNOahjVB', '31xkpWjctM', '1L2ratW-ER', 'guFdGs2ivB', 'ycqN7hGcnE', 'Cj4aF2ZGR-']);
          const zoom = new Set(['Y40sMCtN3U', 'VrKN13dAdl', '5styqPhblx', 'm6eTUyoX0z', 'gEGMSQ5ARf', 'd1x6xvdEuK', 'cNVehZdZ94', 'tACf84B-S5']);
          const left = new Set(['OtaftSWMlZ', '35LklMEvAi', 'MJf8gcF24P', 'xcY5ZCVpfX', 'DiuhoqqIh7', 'cUYvDY2q_U', 'Cbt4lRWxyJ', 'qZZA0VRhxJ', 'XFiEGX1Dty', 'JQlo3POEyu', 'lzaLSdWaC0', 'Q4cesSmOXQ', 'BynuKwd8Sf', 'bu4E4do2cx', 'JmTgCGMi1q', 'TWkBUMnnle', 'F87q4gK6hu']);
          const right = new Set(['2ocefhakUu', 'Cg2zwROrYk', 'OKayWCtas6', 'bfbAo79imp', 'IeXLHDQS3h', 'BtMDyFenfW', 'H_FWC2oTUu', 'snwCnSofZV', 'QiIpNlnOUH', 'lXxLEigRU3', 'rbYlucPh_Y', 'k_e7av-YSw', '5ALUYVsC7h', 'VEiFgw-1Vv', 'XcrHuSO-Kz', 'b9w_L9UrXa', 'eAf0-IYzpQ', 'Guq3kCm1fE']);
          const down = new Set(['KVUtRaSfmp', '2OJXZjGooy', 'IqBcDdpmlH', '39Tf7tFiTW']);
          if (bg.has(id)) return ['none', 0, 0.7];
          if (zoom.has(id)) return ['scale(0.95)', 0.1, 0.84];
          if (left.has(id)) return ['translateX(-24px)', 0.16, 0.76];
          if (right.has(id)) return ['translateX(24px)', 0.16, 0.76];
          if (down.has(id)) return ['translateY(-18px)', 0.12, 0.72];
          return ['translateY(22px)', 0.16, 0.74];
        }
        const bg = new Set(['ZCmS9NsiUO', 'GmNpW-_tby', 'rOAOSOCgyT', '89GPJ4Pgxr']);
        const zoom = new Set(['T3MgIvqrTz', 'i06B8iVhjB', '5DWWcvW3DX', 'ip8VJGi36d', 'x4-AQBnpVq', 'Yj7aDVc9Nl']);
        const left = new Set(['afC1iD9Wtk', 'SUTpSY3shU', '3uqcBIJjuR', 'wdAdT47VjR', 'RTHmucH4FG', 'oUtYLkiIQq']);
        const right = new Set(['Mo-LCPzj34', 'XF4QEhvcHO', '1W5UQss-hK', '_Ic-P8PmfU', '3Vth354_DB', '63y7WQllnK', 'jC2wET4Ok-', 'i32k8nQH_z']);
        const dots = ['ziI1uUVLXV', 'USeO_1O7pS', '4N7Eq8_A_n', 'rr7yCBXtn_', 'gSBoFqdY5w', 'SFv7fBI0-Y', 'B8Fqnx76q0'];
        const dIdx = dots.indexOf(id);
        if (id === '8QMPakyb5T') return ['none', 0.05, 0.72];
        if (bg.has(id)) return ['none', 0, 0.7];
        if (zoom.has(id)) return ['scale(0.95)', id === 'T3MgIvqrTz' ? 0 : 0.12, 0.82];
        if (dIdx !== -1) return ['translateX(-20px)', 0.12 + dIdx * 0.05, 0.68];
        if (left.has(id)) return ['translateX(-24px)', 0.14, 0.76];
        if (right.has(id)) return ['translateX(24px)', 0.16, 0.76];
        return ['translateY(22px)', 0.16, 0.74];
      };
      const tracked: Array<{ id: string; box: HTMLElement; target: HTMLElement }> = [];
      rootPage.querySelectorAll<HTMLElement>('[data-transition-key]').forEach((inner) => {
        const id = inner.getAttribute('data-node-id') || inner.parentElement?.getAttribute('data-node-id') || '';
        const box = inner.parentElement || inner;
        if (!id || id === 'ROOT' || id === 'YfWNH1LWqm' || box.closest('[data-cl-dirty]') || inner.closest('[data-cl-dirty]')) return;
        const [initTf, del, dur] = specFor(id);
        inner.dataset.clDepthDelay = String(del);
        inner.style.setProperty('--cl-depth-delay', `${del}s`);
        inner.dataset.clCuratedInitTf = initTf;
        inner.dataset.clCuratedDur = String(dur);
        inner.dataset.clCuratedDel = String(del);
        if (slug !== 'thiep-tat-nien-2' || inner.dataset.revealed !== '1') {
          delete inner.dataset.revealed;
          inner.classList.remove('is-revealed');
          inner.style.setProperty('opacity', '0', 'important');
          inner.style.setProperty('filter', 'none', 'important');
          inner.style.setProperty('transform', initTf, 'important');
          inner.style.setProperty(
            'transition',
            `opacity ${dur}s cubic-bezier(0.22, 1, 0.36, 1) ${del}s, transform ${dur}s cubic-bezier(0.22, 1, 0.36, 1) ${del}s`,
            'important'
          );
        }
        tracked.push({ id, box, target: inner });
      });
      const revealTracked = (entryTarget: HTMLElement) => {
        if (entryTarget.hasAttribute('data-cl-animation-bound')) return;
        if (entryTarget.dataset.revealed === '1') return;
        entryTarget.dataset.revealed = '1';
        entryTarget.classList.add('is-revealed');
        entryTarget.style.setProperty('opacity', '1', 'important');
        entryTarget.style.setProperty('transform', 'none', 'important');
        entryTarget.style.setProperty('filter', 'none', 'important');
      };
      const checkVisible = () => {
        const vh = win?.innerHeight || 844;
        tracked.forEach(({ box, target }) => {
          const rect = box.getBoundingClientRect();
          if (rect.top <= vh * 0.94 && rect.bottom >= -40) {
            revealTracked(target);
          }
        });
      };
      if (win && 'IntersectionObserver' in win) {
        const io = new win.IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const match = tracked.find((t) => t.box === entry.target);
            if (match) {
              revealTracked(match.target);
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.02, rootMargin: '0px 0px -20px 0px' });
        tracked.forEach(({ box }) => io.observe(box));
      }
      win?.addEventListener('scroll', checkVisible, { passive: true });
      doc.addEventListener('scroll', checkVisible, { capture: true, passive: true });
      doc.addEventListener('cl:cover-open', checkVisible);
      checkVisible();
    }
  }
}
