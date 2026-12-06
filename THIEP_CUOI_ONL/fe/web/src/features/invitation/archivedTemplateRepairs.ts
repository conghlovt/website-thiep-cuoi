/// <reference lib="dom" />
/// <reference lib="dom" />
/** Self-contained functions also serialized into standalone archived previews. */
export function installArchivedInteractions(doc: Document): void {
  // Opening covers keep one deliberate action: the primary “Mở thiệp” control.
  doc.querySelectorAll<HTMLElement>('.ip-skip-btn, [data-cl-cover-skip]').forEach(button => button.remove());
  if (!doc.getElementById('cl-hide-legacy-cover-skip')) {
    const skipStyle = doc.createElement('style');
    skipStyle.id = 'cl-hide-legacy-cover-skip';
    skipStyle.textContent = '.ip-skip-btn,[data-cl-cover-skip]{display:none!important}';
    doc.head.append(skipStyle);
  }
  const scrubBrand = (value: string) => value
    .replace(/thiết\s+kế\s+thiệp(?:\s+cưới)?(?:\s+online)?\s+tại\s+(?:cin+e*love?|zenlove)(?:\.me)?/gi, 'Thiệp cưới online')
    .replace(/(?:designed\s+by|created\s+by|design\s+by|powered\s+by)\s+(?:cin+e*love?|zenlove)(?:\.me)?/gi, '')
    .replace(/(?:cin+e*love?|zenlove)\s+thiệp\s+cưới\s+online/gi, '')
    .replace(/trung\s+tâm\s+ti[eêệ]c\s+cưới\s+(?:cin+e*love?|zenlove)/gi, 'Trung Tâm Tiệc Cưới Grand Palace')
    .replace(/nhà\s+hàng\s+(?:cin+e*love?|zenlove)/gi, 'Nhà Hàng Grand Palace')
    .replace(/khách\s+sạn\s+(?:cin+e*love?|zenlove)/gi, 'Khách sạn Grand Palace')
    .replace(/\b(?:cin+e*love?|zenlove)(?:\.me)?\s+palace\b/gi, 'Grand Palace')
    .replace(/\b(?:cin+e*love?|zenlove)(?:\.me)?\b/gi, 'Grand Palace')
    .replace(/\s+/g, ' ')
    .trim();
  doc.querySelectorAll<HTMLElement>('.text-box-component [contenteditable]').forEach(editable => {
    if (editable.closest('[data-cl-dirty]')) return;
    const rawEditable = editable.textContent || '';
    if (/\b(?:cin+e*love?|zenlove)(?:\.me)?\b/i.test(rawEditable)) {
      const isCreditOnly = /^(?:thiết\s+kế\s+thiệp(?:\s+cưới)?(?:\s+online)?\s+tại|(?:designed|created|design|powered)\s+by)\s+(?:cin+e*love?|zenlove)(?:\.me)?$/i
        .test(rawEditable.normalize('NFC').replace(/\s+/g, ' ').trim());
      if (isCreditOnly) {
        const outer = editable.closest<HTMLElement>('[data-node-id]');
        if (outer) outer.style.setProperty('display', 'none', 'important');
        return;
      }
      const walker = doc.createTreeWalker(editable, NodeFilter.SHOW_TEXT);
      let textNode = walker.nextNode();
      while (textNode) {
        if (/\b(?:cin+e*love?|zenlove)(?:\.me)?\b/i.test(textNode.nodeValue || '')) {
          textNode.nodeValue = scrubBrand(textNode.nodeValue || '');
        }
        textNode = walker.nextNode();
      }
    }
  });
  if (doc.documentElement.dataset.clInteractions === 'ready') return;
  doc.documentElement.dataset.clInteractions = 'ready';
  const hints: HTMLElement[] = [];
  const seenHints = new Set<HTMLElement>();
  const legacyHint = doc.querySelector<HTMLElement>('[data-node-id="Q0QXN8NnYV"]');
  if (legacyHint) { seenHints.add(legacyHint); hints.push(legacyHint); }
  doc.querySelectorAll<HTMLElement>('.text-box-component, .animated-envelope-component').forEach(node => {
    const candidates = node.classList.contains('animated-envelope-component')
      ? Array.from(node.parentElement?.children || []).filter((el): el is HTMLElement => el instanceof HTMLElement && el !== node)
      : [node];
    for (const box of candidates) {
      if (seenHints.has(box)) continue;
      const top = parseFloat(box.style.top || '0');
      if (Number.isFinite(top) && top > 950) continue;
      const text = (box.textContent || '').normalize('NFC').replace(/\s+/g, ' ').trim();
      if (/^(?:chạm|nhấn|bấm)\s*(?:để|vào\s+để)?\s*mở(?:\s+thiệp)?$/i.test(text)) {
        seenHints.add(box);
        hints.push(box);
      }
    }
  });
  let source: {
    slug?: string;
    nodes?: Record<string, { type: { resolvedName: string }; props: Record<string, unknown> }>;
    media?: Record<string, string>;
  } = {};
  try { source = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}'); } catch { /* Older documents. */ }
  const nodesEntries = Object.entries(source.nodes || {});
  const sourceMedia = source.media || {};
  const resolveLocalShapeUrl = (imgKey: string): string => {
    const raw = String(imgKey || '').trim();
    if (!raw) return '';
    if (raw.startsWith('/legacy/')) return raw;
    const abs = /^(?:templates|assets|resources|uploads|mp3)\//.test(raw) ? `https://assets.cinelove.me/${raw}` : raw;
    if (sourceMedia[abs]) return sourceMedia[abs];
    if (sourceMedia[raw]) return sourceMedia[raw];
    const match = /^https?:\/\/([^/]+)\/(.+)$/i.exec(abs);
    return match ? `/legacy/cinelove/_external/${match[1]}/${match[2]}` : abs;
  };
  for (const [identity, node] of nodesEntries) {
    if (node.type?.resolvedName !== 'MaterialBox') continue;
    const props = node.props || {};
    if (props.materialType !== 'svg' || typeof props.imgKey !== 'string') continue;
    const outer = doc.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(identity)}"]`);
    if (!outer || outer.hasAttribute('data-cl-dirty')) continue;
    const mc = outer.querySelector<HTMLElement>('.material-component');
    if (!mc || mc.childElementCount > 0 || mc.dataset.clMaterialSvg === 'true') continue;
    const shapeUrl = resolveLocalShapeUrl(props.imgKey);
    if (!shapeUrl) continue;
    mc.dataset.clMaterialSvg = 'true';
    const radii = Array.isArray(props.borderRadius)
      ? props.borderRadius.map(v => `${Number(v) || 0}px`).join(' ')
      : '';
    if (radii && radii !== '0px 0px 0px 0px') {
      mc.style.borderRadius = radii;
      mc.style.overflow = 'hidden';
    }
    const borderSize = Number(props.borderSize) || 0;
    if (borderSize > 0) {
      mc.style.border = `${borderSize}px ${String(props.borderStyle || 'solid')} ${String(props.borderColor || 'currentColor')}`;
    }
    const bs = props.boxShadow as { offsetX?: number; offsetY?: number; blur?: number; spread?: number; color?: string } | undefined;
    if (props.hasShadow && bs && typeof bs === 'object') {
      mc.style.boxShadow = `${Number(bs.offsetX) || 0}px ${Number(bs.offsetY) || 0}px ${Number(bs.blur) || 0}px ${Number(bs.spread) || 0}px ${String(bs.color || 'rgba(0,0,0,0.5)')}`;
    }
    const fill = doc.createElement('div');
    fill.dataset.clMaterialFill = 'true';
    fill.style.width = '100%';
    fill.style.height = '100%';
    const shapeColor = typeof props.color === 'string' && props.color.trim() ? props.color : '#999999';
    const isPlainRectShape = /(?:^|\/)5j9b0oqlp77r51ggbqxnzp\.svg$/i.test(props.imgKey);
    fill.style.backgroundColor = shapeColor;
    if (!isPlainRectShape) {
      fill.style.setProperty('-webkit-mask-image', `url("${shapeUrl}")`);
      fill.style.setProperty('mask-image', `url("${shapeUrl}")`);
      fill.style.setProperty('-webkit-mask-size', '100% 100%');
      fill.style.setProperty('mask-size', '100% 100%');
      fill.style.setProperty('-webkit-mask-repeat', 'no-repeat');
      fill.style.setProperty('mask-repeat', 'no-repeat');
      fill.style.setProperty('-webkit-mask-position', 'center');
      fill.style.setProperty('mask-position', 'center');
      if (shapeUrl.startsWith('/') && typeof doc.defaultView?.fetch === 'function') {
        void doc.defaultView.fetch(shapeUrl).then(r => (r.ok ? r.text() : '')).then(markup => {
          if (!markup || !mc.isConnected || mc.querySelector('[data-cl-timeline-line]')) return;
          const parsed = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
          if (!parsed || parsed.nodeName.toLowerCase() !== 'svg') return;
          const svg = doc.importNode(parsed, true);
          svg.setAttribute('preserveAspectRatio', 'none');
          svg.setAttribute('width', '100%');
          svg.setAttribute('height', '100%');
          svg.setAttribute('aria-hidden', 'true');
          (svg as unknown as HTMLElement).style.display = 'block';
          svg.querySelectorAll('style').forEach(styleEl => styleEl.remove());
          svg.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line').forEach(shape => {
            const currentFill = shape.getAttribute('fill');
            if (currentFill !== 'none') {
              shape.setAttribute('fill', shapeColor);
              (shape as unknown as HTMLElement).style.fill = shapeColor;
            }
            const currentStroke = shape.getAttribute('stroke');
            if (currentStroke && currentStroke !== 'none') {
              shape.setAttribute('stroke', shapeColor);
              (shape as unknown as HTMLElement).style.stroke = shapeColor;
            }
          });
          mc.replaceChildren(svg);
        }).catch(() => {});
      }
    }
    mc.append(fill);
  }
  const normFont = (value: string) => value.replace(/["']/g, '').trim().toLowerCase();
  const parseRgb = (value: string): [number, number, number] | null => {
    const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(value.trim());
    if (hex) {
      const raw = hex[1];
      if (raw.length === 3) {
        return [parseInt(raw[0] + raw[0], 16), parseInt(raw[1] + raw[1], 16), parseInt(raw[2] + raw[2], 16)];
      }
      return [parseInt(raw.slice(0, 2), 16), parseInt(raw.slice(2, 4), 16), parseInt(raw.slice(4, 6), 16)];
    }
    const rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(value.trim());
    return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : null;
  };
  const isC02Template =
    doc.querySelector('[data-source-template]')?.getAttribute('data-source-template') === 'thiep-cuoi-2' ||
    Boolean(doc.querySelector('[data-node-id="-9xJI-GdzK"]'));
  if (!doc.getElementById('cl-sharp-typography')) {
    const sharpStyle = doc.createElement('style');
    sharpStyle.id = 'cl-sharp-typography';
    sharpStyle.textContent = `
      [data-cl-sharp="c02-poem"] [contenteditable] {
        color: #141414 !important;
        font-weight: 600 !important;
        -webkit-text-stroke: 0.55px #141414 !important;
        text-shadow: 0 0 0.45px rgba(20, 20, 20, 0.55) !important;
        -webkit-font-smoothing: antialiased !important;
      }
      [data-cl-sharp="c02-hairline"] [contenteditable] {
        color: #1a1a1a !important;
        font-weight: 600 !important;
        -webkit-text-stroke: 0.35px #1a1a1a !important;
        text-shadow: 0 0 0.3px rgba(20, 20, 20, 0.4) !important;
        -webkit-font-smoothing: antialiased !important;
      }
      [data-cl-sharp="poem"] [contenteditable] {
        color: #111111 !important;
        font-weight: 400 !important;
        font-synthesis: none !important;
        -webkit-text-stroke: 0.24px #111111 !important;
        text-shadow: none !important;
        -webkit-font-smoothing: antialiased !important;
      }
      [data-cl-sharp="hairline"] [contenteditable] {
        color: #141414 !important;
        font-weight: 400 !important;
        font-synthesis: none !important;
        -webkit-text-stroke: 0.14px rgba(20, 20, 20, 0.45) !important;
        text-shadow: none !important;
        -webkit-font-smoothing: antialiased !important;
      }
      [data-cl-sharp="grey"] [contenteditable] {
        color: #222222 !important;
        font-weight: 600 !important;
        -webkit-text-stroke: 0.25px #222222 !important;
        -webkit-font-smoothing: antialiased !important;
      }
      [data-cl-sharp="white-shadow"] [contenteditable] {
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.42) !important;
        -webkit-text-stroke: 0px transparent !important;
        font-synthesis: none !important;
        -webkit-font-smoothing: antialiased !important;
      }
      [data-cl-sharp="c02-white-shadow"] [contenteditable] {
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85), 0 0 10px rgba(0, 0, 0, 0.55), 0 0 2px rgba(0, 0, 0, 0.92) !important;
        -webkit-text-stroke: 0.28px rgba(255, 255, 255, 0.38) !important;
        -webkit-font-smoothing: antialiased !important;
      }
      [data-cl-sharp="c02-white-shadow"][data-cl-sharp-bold="true"] [contenteditable],
      [data-cl-sharp="white-shadow"][data-cl-sharp-bold="true"] [contenteditable] {
        font-weight: 600 !important;
      }
      [data-cl-sharp="red-halo"] [contenteditable] {
        color: #c81010 !important;
        -webkit-text-stroke: 0.3px #c81010 !important;
        text-shadow: 0 0 6px rgba(255, 255, 255, 0.82), 0 1px 2px rgba(255, 255, 255, 0.6) !important;
        -webkit-font-smoothing: antialiased !important;
      }
      [data-cl-sharp="border-dark"] .material-component {
        border-color: #4a4a4a !important;
      }
      #root-page-container [data-node-id] [contenteditable] p {
        margin: 0;
      }
    `;
    doc.head.append(sharpStyle);
  }
  if (isC02Template) {
    const dividerOuter = doc.querySelector<HTMLElement>('[data-node-id="-9xJI-GdzK"]');
    if (dividerOuter && !dividerOuter.hasAttribute('data-cl-dirty')) {
      dividerOuter.dataset.clSharp = 'border-dark';
    }
  }
  doc.querySelectorAll<HTMLElement>('.text-box-component [contenteditable]').forEach(editable => {
    if (editable.closest('[data-cl-dirty]')) return;
    const outerNode = editable.closest<HTMLElement>('[data-node-id]');
    const nodeId = outerNode?.getAttribute('data-node-id') || '';
    const nodeProps = nodeId ? source.nodes?.[nodeId]?.props : undefined;
    const rawFont = editable.style.fontFamily || String(nodeProps?.fontFamily || '');
    const font = normFont(rawFont);
    const computedColor = editable.style.color || String(nodeProps?.color || '');
    const rgb = parseRgb(computedColor);
    const isWhite = Boolean(rgb && rgb[0] >= 240 && rgb[1] >= 240 && rgb[2] >= 240);
    const isNeutralDarkOrGrey = Boolean(
      rgb &&
      rgb[0] <= 165 &&
      rgb[1] <= 165 &&
      rgb[2] <= 165 &&
      Math.max(rgb[0], rgb[1], rgb[2]) - Math.min(rgb[0], rgb[1], rgb[2]) <= 20
    );
    if (outerNode && font === 'soul note display' && isNeutralDarkOrGrey) {
      outerNode.dataset.clSharp = isC02Template ? 'c02-poem' : 'poem';
    } else if (
      outerNode &&
      ['belinda avenue', 'mallong', 'bethanwhite', 'faugllin balseyn', 'signora', 'scarlet bradley.regular'].includes(font) &&
      isNeutralDarkOrGrey
    ) {
      outerNode.dataset.clSharp = isC02Template ? 'c02-hairline' : 'hairline';
    } else if (outerNode && isC02Template && isNeutralDarkOrGrey && rgb && Math.max(rgb[0], rgb[1], rgb[2]) >= 40) {
      outerNode.dataset.clSharp = 'grey';
    }
    if (outerNode && isWhite) {
      const currentShadow = editable.style.textShadow || '';
      const hasTransparentShadow = !currentShadow || /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0(?:\.0+)?\s*\)|^none$/i.test(currentShadow);
      if (hasTransparentShadow) {
        outerNode.dataset.clSharp = isC02Template ? 'c02-white-shadow' : 'white-shadow';
        if ((isC02Template && ['quicksand', 'signora', 'mallong'].includes(font)) || font === 'quicksand') {
          outerNode.dataset.clSharpBold = 'true';
        }
      }
    }
    if (outerNode && isC02Template && nodeId === 'DSA699KhxI') {
      outerNode.dataset.clSharp = 'red-halo';
    }
  });
  const DEFAULT_VENUE_ADDRESS = 'Trung tâm Tiệc cưới Grand Palace, 48 Lê Văn Lương, Hà Nội';
  const hasConcreteLocality = (value: string) =>
    /(?:hà nội|hồ chí minh|tp\.?\s*hcm|hải phòng|đà nẵng|quận|phường|đường|phố|lê văn lương|miếu đầm|hoàng mai|yên lãng|tây sơn|hàng mã|bạch đằng|quốc oai|số\s+\d+|tp\.|thái bình|bắc ninh|nam định|hưng yên|hải dương|quảng ninh|thanh hóa|nghệ an|đồng nai|bình dương|cần thơ|huế|nha trang|đà lạt|vũng tàu|tỉnh|huyện|thị xã)/i.test(value);
  const currentSourceSlug = String(source.slug || doc.querySelector<HTMLElement>('[data-source-template]')?.getAttribute('data-source-template') || '');
  const extractCandidates = (mapTop: number | null, maxDist: number, mapLeft: number | null = null) => {
    const items: Array<{ dist: number; horizDist: number; text: string; score: number }> = [];
    for (const [, other] of nodesEntries) {
      if (!['TextBox', 'DynamicText'].includes(other.type?.resolvedName || '')) continue;
      const oTop = typeof other.props?.top === 'number' ? other.props.top : null;
      if (oTop === null) continue;
      const dist = mapTop === null ? 0 : Math.abs(oTop - mapTop);
      if (dist > maxDist) continue;
      const oLeft = typeof other.props?.left === 'number' ? other.props.left : null;
      const horizDist = mapLeft !== null && oLeft !== null ? Math.abs(oLeft - mapLeft) : 0;
      const raw = String(other.props?.text || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]|\uFE0F)/gu, ' ')
        .normalize('NFC')
        .replace(/\s+/g, ' ')
        .trim();
      if (!raw || raw.length < 5 || raw.length > 100) continue;
      if (/^(?:địa điểm|địa chỉ|address|xem chỉ đường|chỉ đường|chỉ đường bản đồ|timeline|dress code|xác nhận|lời ngỏ|rsvp)/i.test(raw)) continue;
      if (/^thiệp\s+cưới\s+online$|^thiết\s+kế\s+thiệp/i.test(raw)) continue;
      if (/^\d{1,2}[:h]\d{2}|^\(?(?:tức|nhằm)\s+ngày|\d{2}[./]\d{2}[./]202\d|thời gian\s*\/\s*time/i.test(raw)) continue;
      if (/chúng tôi|tình yêu|cuộc đời|hạnh phúc không|vui lòng xác nhận|wedding\s+invitation|cùng\s+lưu\s+lại|khoảnh\s+khắc|vào\s+(?:thứ|chủ\s+nhật)|save\s+the\s+date|happy\s+wedding|thiệp\s+mời|thánh\s+lễ\s+hôn\s+phối|^đón\s+khách|^khai\s+tiệc|^lễ\s+rước\s+dâu|tổ\s+chức\s+tại\s*:?$|được\s+cử\s+hành\s+tại|buổi\s+lễ\s+này|flow\s+of\s+time|dòng\s+chảy\s+thời\s+gian|^tiệc\s+cưới$|^lễ\s+cưới$|^<\s*lễ\s+cưới\s*>$/i.test(raw)) continue;
      const cleaned = scrubBrand(raw);
      let score = 0;
      if (hasConcreteLocality(cleaned)) score += 4;
      if (/(?:tòa nhà|nhà hàng|trung tâm|khách sạn|adora|grand palace|tư gia)/i.test(cleaned)) score += 2;
      if (cleaned.includes(',') || cleaned.includes(' - ')) score += 1;
      if (mapLeft !== null && oLeft !== null && horizDist <= 180) score += 2;
      if (score > 0) items.push({ dist, horizDist, text: cleaned, score });
    }
    items.sort((a, b) => (b.score - a.score) || ((a.dist + a.horizDist * 1.5) - (b.dist + b.horizDist * 1.5)));
    return items;
  };
  const inferMapAddress = (mapProps: Record<string, unknown>): string => {
    const mapTop = typeof mapProps.top === 'number' ? mapProps.top : null;
    const mapLeft = typeof mapProps.left === 'number' ? mapProps.left : null;
    if (currentSourceSlug === 'thiep-cuoi-13') {
      const nearby13 = extractCandidates(mapTop, 360, mapLeft);
      const daewoo = nearby13.find(c => /daewoo|kim mã/i.test(c.text));
      if (daewoo) return daewoo.text;
    }
    const direct = String(mapProps.address || mapProps.mapQuery || '').trim();
    if (direct) {
      const cleaned = scrubBrand(direct).replace(/(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]|\uFE0F)/gu, ' ').replace(/\s+/g, ' ').trim();
      if (cleaned && !/^(?:thiệp\s+cưới\s+online|grand\s+palace)$/i.test(cleaned)) {
        if (/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(cleaned)) return cleaned;
        if (/^52\s+miếu\s+đầm$/i.test(cleaned)) return '52 Miếu Đầm, Mễ Trì, Nam Từ Liêm, Hà Nội';
        if (hasConcreteLocality(cleaned)) return cleaned;
        // Venue-only map props often accompany an explicit street address in
        // the invitation. Use that nearby address instead of inventing the
        // shared demo venue's street (e.g. Promes Center on Xuan Thuy).
        const locality = extractCandidates(mapTop, 560, mapLeft)
          .find(item => hasConcreteLocality(item.text))?.text.replace(/^tại\s+/i, '');
        return locality && !cleaned.includes(locality) ? `${cleaned}, ${locality}` : cleaned;
      }
    }
    const nearby = extractCandidates(mapTop, 560, mapLeft);
    if (nearby.length > 0 && hasConcreteLocality(nearby[0].text)) {
      const first = nearby[0].text.replace(/^tại\s+/i, '');
      const second = nearby[1]?.text.replace(/^tại\s+/i, '');
      const secondValid = Boolean(
        second &&
          !first.includes(second) &&
          !second.includes(first) &&
          (hasConcreteLocality(second) || /(?:tòa nhà|nhà hàng|trung tâm|khách sạn|sảnh|palace|center|tư gia)/i.test(second)),
      );
      return secondValid ? `${first}, ${second}` : first;
    }
    const anywhereConcrete = extractCandidates(mapTop, Number.POSITIVE_INFINITY, mapLeft).filter(item => hasConcreteLocality(item.text));
    if (nearby.length > 0 && anywhereConcrete.length > 0) {
      const first = nearby[0].text.replace(/^tại\s+/i, '');
      const locality = anywhereConcrete[0].text.replace(/^tại\s+/i, '');
      return first === locality || first.includes(locality) ? first : `${first}, ${locality}`;
    }
    if (anywhereConcrete.length > 0) {
      return anywhereConcrete[0].text.replace(/^tại\s+/i, '');
    }
    if (nearby.length > 0) {
      const label = nearby[0].text.replace(/^tại\s+/i, '');
      return `${label}, 48 Lê Văn Lương, Hà Nội`;
    }
    return '';
  };
  doc.querySelectorAll<HTMLElement>('.wax-seal').forEach(seal => {
    if (seal.style.backgroundImage.includes('assets.cinelove.me/assets/plugins/wax-seal.webp')) {
      seal.style.backgroundImage = 'url("/legacy/cinelove/_external/assets.cinelove.me/assets/plugins/wax-seal.webp")';
    }
  });
  const mapEntries = nodesEntries.filter(([, node]) => ['UnifiedMap', 'SimpleMap'].includes(node.type.resolvedName));
  const resolvedByNode = new Map<string, string>();
  const resolvedMapAddresses: Array<{ top: number; address: string }> = [];
  for (const [identity, node] of mapEntries) {
    const address = inferMapAddress(node.props || {});
    if (address) {
      resolvedByNode.set(identity, address);
      if (typeof node.props?.top === 'number') resolvedMapAddresses.push({ top: node.props.top, address });
    }
  }
  const fallbackTemplateAddress = resolvedMapAddresses[0]?.address || DEFAULT_VENUE_ADDRESS;
  for (const [identity] of mapEntries) {
    const address = resolvedByNode.get(identity) || fallbackTemplateAddress;
    if (resolvedMapAddresses.length === 0) resolvedMapAddresses.push({ top: 0, address });
    const outer = doc.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(identity)}"]`);
    const frame = outer?.querySelector<HTMLIFrameElement>('iframe');
    if (!frame || !frame.parentElement) continue;
    const query = encodeURIComponent(address);
    frame.src = `https://maps.google.com/maps?q=${query}&z=15&output=embed`;
    frame.title = address;
    frame.loading = 'lazy';
    frame.style.cssText += ';height:calc(100% - 44px);width:100%;border:0;display:block;pointer-events:auto';
    if (!frame.parentElement.querySelector('[data-cl-map-address]')) {
      const link = doc.createElement('a');
      link.dataset.clMapAddress = 'true';
      link.href = `https://www.google.com/maps/search/?api=1&query=${query}`;
      link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.textContent = address + ' ↗';
      link.title = 'Mở địa chỉ trên Google Maps';
      link.style.cssText = 'position:absolute;bottom:0;left:0;right:0;min-height:44px;box-sizing:border-box;padding:6px 8px;background:#fff;color:#7b3434;font:12px/1.3 Arial,sans-serif;text-align:center;z-index:2;pointer-events:auto';
      frame.parentElement.append(link);
    }
  }
  for (const [identity, node] of nodesEntries) {
    const rawHyperlink = typeof node.props?.hyperlink === 'string' ? node.props.hyperlink.trim() : '';
    const isPlaceholderBrand = /^https?:\/\/(?:www\.)?cinelove\.me\/?$/i.test(rawHyperlink);
    const outer = doc.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(identity)}"]`);
    const label = (outer?.textContent || '').normalize('NFC').replace(/\s+/g, ' ').trim();
    const isMapDirectionLabel = /^(?:xem\s+)?(?:chỉ\s*đường|đường\s*đi|bản\s*đồ|google\s*maps)$/i.test(label);
    let hyperlink = rawHyperlink && /^https?:\/\//i.test(rawHyperlink) && !isPlaceholderBrand ? rawHyperlink : '';
    if (!hyperlink && ((isPlaceholderBrand && /chỉ\s*đường|đường\s*đi|bản\s*đồ|maps|địa\s*chỉ/i.test(label)) || isMapDirectionLabel)) {
      let resolvedAddress = '';
      if (resolvedMapAddresses.length > 0) {
        const btnTop = typeof node.props?.top === 'number' ? node.props.top : 0;
        const nearest = [...resolvedMapAddresses].sort((a, b) => Math.abs(a.top - btnTop) - Math.abs(b.top - btnTop))[0];
        resolvedAddress = nearest?.address || '';
      }
      if (!resolvedAddress) {
        resolvedAddress = inferMapAddress(node.props || {}) || fallbackTemplateAddress;
      }
      if (resolvedAddress) {
        hyperlink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(resolvedAddress)}`;
      }
    }
    if (hyperlink && outer && !outer.querySelector('[data-cl-hyperlink="true"]')) {
      const anchor = doc.createElement('a');
      anchor.dataset.clHyperlink = 'true';
      anchor.href = hyperlink;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.setAttribute('aria-label', label || 'Mở liên kết');
      anchor.title = label || 'Mở liên kết';
      anchor.style.cssText = 'position:absolute;inset:0;z-index:3;display:block;background:transparent;cursor:pointer;pointer-events:auto;text-decoration:none';
      outer.style.cursor = 'pointer';
      outer.style.pointerEvents = 'auto';
      outer.append(anchor);
    }
  }
  doc.querySelectorAll<HTMLFormElement>('.rsvp-form form, form.rsvp-form, .rsvp-form-container form').forEach(form => {
    const checkedLabel = form.querySelector('input[type="radio"]:checked')?.closest('label');
    const checkedClass = Array.from(checkedLabel?.classList || []).find(name => name.includes('radioChecked'));
    const synchronize = () => {
      form.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach(input => {
        if (checkedClass) input.closest('label')?.classList.toggle(checkedClass, input.checked);
      });
    };
    form.addEventListener('change', synchronize);
    form.querySelectorAll<HTMLElement>('input,select,button,label').forEach(control => {
      control.style.pointerEvents = 'auto';
    });
    synchronize();
  });
  doc.querySelectorAll<HTMLButtonElement>('.rsvp-form-container button[aria-haspopup="dialog"]').forEach(triggerBtn => {
    if (triggerBtn.dataset.clRsvpBound === 'true') return;
    triggerBtn.dataset.clRsvpBound = 'true';
    triggerBtn.style.pointerEvents = 'auto';
    const nodeEl = triggerBtn.closest<HTMLElement>('[data-node-id]');
    const nodeId = nodeEl?.getAttribute('data-node-id') || '';
    const nodeProps = (nodeId && source.nodes?.[nodeId]?.props ? source.nodes[nodeId].props : {}) as Record<string, unknown>;
    const strProp = (key: string, fallback: string) =>
      typeof nodeProps[key] === 'string' && String(nodeProps[key]).trim() ? String(nodeProps[key]).trim() : fallback;
    const titleText = strProp('titleText', 'Xác nhận tham dự');
    const nameLabel = strProp('nameLabel', 'Họ và tên');
    const attendLabel = strProp('attendLabel', 'Bạn sẽ tham dự chứ?');
    const attendYesText = strProp('attendYesText', 'Có, tôi sẽ tham dự');
    const attendNoText = strProp('attendNoText', 'Tôi bận, rất tiếc không thể tham dự');
    const attendeeCountLabel = strProp('attendeeCountLabel', 'Số lượng người tham dự');
    const submitText = strProp('submitText', 'Gửi xác nhận');
    const bgColor = strProp('backgroundColor', '#ffffff');
    const textColor = strProp('color', strProp('textColor', '#2b2b2b'));
    const btnColor = strProp('buttonColor', '#474747');
    const btnTextColor = strProp('buttonTextColor', '#ffffff');
    const enableAttendeeCount = nodeProps.enableAttendeeCount !== false;
    if (nodeId === 'y4bk20Makr' || nodeId === '-wiNrnqaq7') {
      const rsvpContainer = triggerBtn.closest<HTMLElement>('.rsvp-form-container');
      const innerHost =
        triggerBtn.parentElement && triggerBtn.parentElement !== rsvpContainer
          ? triggerBtn.parentElement
          : (rsvpContainer?.querySelector<HTMLElement>('[data-transition-key]') || rsvpContainer);
      if (rsvpContainer && innerHost) {
        if (nodeEl) {
          nodeEl.style.overflow = 'visible';
        }
        rsvpContainer.style.overflow = 'visible';
        const isCrimson = nodeId === 'y4bk20Makr';
        const palette = isCrimson
          ? {
              bg: 'linear-gradient(180deg, #fffdf7 0%, #fff6e5 100%)',
              border: '#d4af37',
              title: '#7c0b12',
              label: '#4a1c1a',
              inputBg: '#ffffff',
              inputBorder: '#dfc58a',
              radioBg: '#fffaf0',
              btnBg: '#8b0b14',
              btnText: '#fdebb7',
              shadow: '0 10px 26px rgba(68, 5, 10, 0.18)',
              pad: '16px 18px',
              gap: '8px',
              titleSize: '18px',
              ctrlH: '34px',
              rowPad: '5px 10px',
              fontFamily: '"Quicksand", "Be Vietnam Pro", Arial, sans-serif',
            }
          : {
              bg: 'linear-gradient(180deg, #fdfbfc 0%, #f6eff2 100%)',
              border: '#cbb8c0',
              title: '#4f3842',
              label: '#4a3a41',
              inputBg: '#ffffff',
              inputBorder: '#d6c6cd',
              radioBg: '#ffffff',
              btnBg: '#6c515c',
              btnText: '#ffffff',
              shadow: '0 8px 22px rgba(70, 48, 58, 0.10)',
              pad: '12px 14px',
              gap: '5px',
              titleSize: '15.5px',
              ctrlH: '29px',
              rowPad: '4px 8px',
              fontFamily: '"Quicksand", "Be Vietnam Pro", Arial, sans-serif',
            };
        innerHost.innerHTML = '';
        innerHost.style.cssText = [
          'width: 100%',
          'height: 100%',
          'box-sizing: border-box',
          `padding: ${palette.pad}`,
          `background: ${palette.bg}`,
          `border: 1.5px solid ${palette.border}`,
          'border-radius: 14px',
          `box-shadow: ${palette.shadow}`,
          `color: ${palette.label}`,
          `font-family: ${palette.fontFamily}`,
          'display: flex',
          'flex-direction: column',
          'justify-content: space-between',
          'pointer-events: auto',
          'text-align: left',
        ].join(';');
        const inlineForm = doc.createElement('form');
        inlineForm.className = 'cl-inline-rsvp-hydrated';
        inlineForm.style.cssText = `display:flex;flex-direction:column;gap:${palette.gap};width:100%;height:100%;justify-content:space-between;margin:0;padding:0;`;

        const heading = doc.createElement('div');
        heading.textContent = titleText;
        heading.style.cssText = `font-size:${palette.titleSize};font-weight:700;color:${palette.title};text-align:center;letter-spacing:0.02em;line-height:1.25;margin-bottom:2px;`;

        const nameGroup = doc.createElement('div');
        nameGroup.style.cssText = 'display:flex;flex-direction:column;gap:4px;';
        const nameLbl = doc.createElement('label');
        nameLbl.textContent = nameLabel;
        nameLbl.style.cssText = `font-size:12px;font-weight:600;color:${palette.label};`;
        const nameInput = doc.createElement('input');
        nameInput.type = 'text';
        nameInput.required = true;
        nameInput.placeholder = 'Nhập họ và tên của bạn';
        nameInput.style.cssText = `width:100%;height:${palette.ctrlH};box-sizing:border-box;padding:0 11px;border-radius:8px;border:1px solid ${palette.inputBorder};background:${palette.inputBg};color:#261a1d;font-size:13px;outline:none;`;
        nameGroup.append(nameLbl, nameInput);

        const attendGroup = doc.createElement('div');
        attendGroup.style.cssText = 'display:flex;flex-direction:column;gap:5px;';
        const attendLbl = doc.createElement('div');
        attendLbl.textContent = attendLabel;
        attendLbl.style.cssText = `font-size:12px;font-weight:600;color:${palette.label};`;
        const radioName = `cl_attend_${nodeId}`;
        const makeRadioRow = (val: string, labelTxt: string, checked: boolean) => {
          const row = doc.createElement('label');
          row.style.cssText = `display:flex;align-items:center;gap:8px;padding:${palette.rowPad};border-radius:8px;border:1px solid ${palette.inputBorder};background:${palette.radioBg};font-size:12px;color:#2c1e22;cursor:pointer;line-height:1.25;`;
          const radio = doc.createElement('input');
          radio.type = 'radio';
          radio.name = radioName;
          radio.value = val;
          radio.checked = checked;
          radio.style.cssText = `accent-color:${palette.btnBg};margin:0;flex:0 0 auto;`;
          const span = doc.createElement('span');
          span.textContent = labelTxt;
          row.append(radio, span);
          return row;
        };
        attendGroup.append(
          attendLbl,
          makeRadioRow('yes', attendYesText, true),
          makeRadioRow('no', attendNoText, false)
        );

        const countGroup = doc.createElement('div');
        countGroup.style.cssText = enableAttendeeCount ? 'display:flex;flex-direction:column;gap:4px;' : 'display:none;';
        const countLbl = doc.createElement('label');
        countLbl.textContent = attendeeCountLabel;
        countLbl.style.cssText = `font-size:12px;font-weight:600;color:${palette.label};`;
        const countSelect = doc.createElement('select');
        countSelect.style.cssText = `width:100%;height:${palette.ctrlH};box-sizing:border-box;padding:0 10px;border-radius:8px;border:1px solid ${palette.inputBorder};background:${palette.inputBg};color:#261a1d;font-size:13px;outline:none;`;
        ['1 người', '2 người', '3 người', '4 người', '5 người'].forEach((optTxt, idx) => {
          const opt = doc.createElement('option');
          opt.value = String(idx + 1);
          opt.textContent = optTxt;
          countSelect.appendChild(opt);
        });
        countGroup.append(countLbl, countSelect);

        const footerWrap = doc.createElement('div');
        footerWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;margin-top:2px;';
        const submitBtn = doc.createElement('button');
        submitBtn.type = 'submit';
        submitBtn.textContent = submitText;
        submitBtn.style.cssText = `width:100%;height:${palette.ctrlH};border:0;border-radius:9px;background:${palette.btnBg};color:${palette.btnText};font-size:13.5px;font-weight:700;cursor:pointer;letter-spacing:0.02em;`;
        const statusMsg = doc.createElement('div');
        statusMsg.style.cssText = `font-size:11.5px;font-weight:600;color:${palette.title};text-align:center;min-height:15px;line-height:1.25;`;
        footerWrap.append(submitBtn, statusMsg);

        inlineForm.append(heading, nameGroup, attendGroup, countGroup, footerWrap);
        inlineForm.addEventListener('submit', ev => {
          ev.preventDefault();
          ev.stopPropagation();
          const guestName = nameInput.value.trim();
          if (!guestName) {
            statusMsg.textContent = 'Vui lòng nhập họ và tên của bạn.';
            nameInput.focus();
            return;
          }
          const picked = inlineForm.querySelector<HTMLInputElement>(`input[name="${radioName}"]:checked`)?.value || 'yes';
          statusMsg.textContent = picked === 'yes'
            ? `Đã ghi nhận xác nhận của ${guestName} (${countSelect.value} người).`
            : `Đã ghi nhận phản hồi của ${guestName}.`;
          submitBtn.textContent = 'Đã gửi xác nhận ✓';
        });
        innerHost.appendChild(inlineForm);
        return;
      }
    }

    const openRsvpDialog = () => {
      doc.querySelector('[data-cl-rsvp-dialog="true"]')?.remove();
      triggerBtn.setAttribute('aria-expanded', 'true');

      const overlay = doc.createElement('div');
      overlay.dataset.clRsvpDialog = 'true';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', titleText);
      overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,0.58);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';

      const card = doc.createElement('div');
      card.style.cssText = `background:${bgColor};color:${textColor};width:min(100%,350px);max-height:90vh;overflow-y:auto;border-radius:16px;padding:22px 18px 18px;box-shadow:0 18px 42px rgba(0,0,0,0.28);position:relative;font-family:Arial,sans-serif;box-sizing:border-box;pointer-events:auto;`;

      const closeBtn = doc.createElement('button');
      closeBtn.type = 'button';
      closeBtn.dataset.clRsvpClose = 'true';
      closeBtn.setAttribute('aria-label', 'Đóng');
      closeBtn.textContent = '×';
      closeBtn.style.cssText = 'position:absolute;top:10px;right:12px;border:none;background:transparent;font-size:22px;line-height:1;cursor:pointer;color:inherit;padding:4px 8px;pointer-events:auto;';

      const heading = doc.createElement('h3');
      heading.textContent = titleText;
      heading.style.cssText = 'margin:0 0 14px;font-size:16px;font-weight:700;text-align:center;';

      const form = doc.createElement('form');
      form.className = 'rsvp-form';
      form.noValidate = true;
      form.style.cssText = 'display:flex;flex-direction:column;gap:12px;';

      const nameField = doc.createElement('div');
      nameField.style.cssText = 'display:flex;flex-direction:column;gap:4px;';
      const nameLbl = doc.createElement('label');
      nameLbl.htmlFor = 'cl-rsvp-name-input';
      nameLbl.textContent = nameLabel;
      nameLbl.style.cssText = 'font-size:12px;font-weight:600;opacity:0.88;';
      const nameInput = doc.createElement('input');
      nameInput.id = 'cl-rsvp-name-input';
      nameInput.type = 'text';
      nameInput.name = 'rsvp-name';
      nameInput.placeholder = 'Nhập tên của bạn';
      nameInput.value = '';
      nameInput.style.cssText = 'width:100%;padding:10px 12px;border:1px solid rgba(0,0,0,0.22);border-radius:8px;font-size:13px;box-sizing:border-box;background:#fff;color:#222;pointer-events:auto;';
      nameField.append(nameLbl, nameInput);

      const radioGroup = doc.createElement('div');
      radioGroup.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
      const radioLegend = doc.createElement('div');
      radioLegend.textContent = attendLabel;
      radioLegend.style.cssText = 'font-size:12px;font-weight:600;opacity:0.88;';
      radioGroup.append(radioLegend);

      const makeRadio = (val: 'yes' | 'no', labelText: string, isDefault: boolean) => {
        const lbl = doc.createElement('label');
        lbl.className = isDefault ? 'rsvp-radio-option radioChecked' : 'rsvp-radio-option';
        lbl.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;pointer-events:auto;';
        const radio = doc.createElement('input');
        radio.type = 'radio';
        radio.name = 'rsvp-attendance';
        radio.value = val;
        radio.checked = isDefault;
        radio.style.cssText = 'pointer-events:auto;margin:0;';
        const span = doc.createElement('span');
        span.textContent = labelText;
        span.style.cssText = 'pointer-events:auto;';
        lbl.append(radio, span);
        return lbl;
      };
      radioGroup.append(makeRadio('yes', attendYesText, true), makeRadio('no', attendNoText, false));

      form.append(nameField, radioGroup);

      if (nodeId !== 'v-u14-TdBw' && (nodeProps.enableGuestSide === true || nodeId === '95XdUA15tN')) {
        const groomTxt = strProp('guestSideGroomText', strProp('groomSideLabel', 'Nhà trai'));
        const brideTxt = strProp('guestSideBrideText', strProp('brideSideLabel', 'Nhà gái'));
        if (nodeId === '95XdUA15tN' || nodeId === 'v-u14-TdBw') {
          const sideGroup = doc.createElement('div');
          sideGroup.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
          const sideLegend = doc.createElement('div');
          sideLegend.textContent = strProp('guestSideLabel', 'Khách mời của');
          sideLegend.style.cssText = 'font-size:12px;font-weight:600;opacity:0.88;';
          const sideRow = doc.createElement('div');
          sideRow.setAttribute('role', 'radiogroup');
          sideRow.setAttribute('aria-label', sideLegend.textContent);
          sideRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 14px;';
          const options = [['groom', groomTxt, true], ['bride', brideTxt, false], ['both', 'Cả hai nhà', false]] as const;
          for (const [value, label, isDefault] of options) {
            const lbl = doc.createElement('label');
            lbl.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;pointer-events:auto;';
            const rb = doc.createElement('input');
            rb.type = 'radio';
            rb.name = 'rsvp-guest-side';
            rb.value = value;
            rb.checked = isDefault;
            rb.style.cssText = 'pointer-events:auto;margin:0;';
            const span = doc.createElement('span');
            span.textContent = label;
            lbl.append(rb, span);
            sideRow.append(lbl);
          }
          sideGroup.append(sideLegend, sideRow);
          form.append(sideGroup);
        } else {
          const sideLabel = doc.createElement('label');
          sideLabel.htmlFor = 'cl-rsvp-guest-side';
          sideLabel.textContent = strProp('guestSideLabel', 'Khách của');
          sideLabel.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;';
          const side = doc.createElement('select');
          side.id = 'cl-rsvp-guest-side';
          side.name = 'rsvp-guest-side';
          side.style.cssText = 'width:100%;padding:10px 12px;border:1px solid rgba(0,0,0,.22);border-radius:8px;background:#fff;color:#222;font-size:13px;pointer-events:auto;';
          for (const [value, label] of [['groom', groomTxt], ['bride', brideTxt], ['both', 'Cả hai nhà']]) {
            const option = doc.createElement('option');
            option.value = value;
            option.textContent = label;
            side.append(option);
          }
          sideLabel.append(side);
          form.append(sideLabel);
        }
      }

      if (enableAttendeeCount) {
        const countField = doc.createElement('div');
        countField.style.cssText = 'display:flex;flex-direction:column;gap:4px;';
        const countLbl = doc.createElement('label');
        countLbl.htmlFor = 'rsvp-attendee-count';
        countLbl.textContent = attendeeCountLabel;
        countLbl.style.cssText = 'font-size:12px;font-weight:600;opacity:0.88;';
        const countSelect = doc.createElement('select');
        countSelect.id = 'rsvp-attendee-count';
        countSelect.name = 'rsvp-attendee-count';
        countSelect.style.cssText = 'width:100%;padding:9px 10px;border:1px solid rgba(0,0,0,0.22);border-radius:8px;font-size:13px;background:#fff;color:#222;pointer-events:auto;';
        for (let n = 1; n <= 5; n++) {
          const opt = doc.createElement('option');
          opt.value = String(n);
          opt.textContent = `${n} người`;
          countSelect.append(opt);
        }
        countField.append(countLbl, countSelect);
        form.append(countField);
      }

      const submitBtn = doc.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.textContent = submitText;
      submitBtn.style.cssText = `width:100%;padding:10px 14px;border:none;border-radius:999px;background:${btnColor};color:${btnTextColor};font-size:13px;font-weight:600;cursor:pointer;pointer-events:auto;margin-top:2px;`;
      form.append(submitBtn);

      const syncRadios = () => {
        form.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach(input => {
          input.closest('label')?.classList.toggle('radioChecked', input.checked);
        });
      };
      form.addEventListener('change', syncRadios);
      form.addEventListener('submit', ev => {
        if (ev.defaultPrevented) return;
        ev.preventDefault();
        let notice = form.querySelector<HTMLElement>('[data-demo-submit-notice="true"]');
        if (!notice) {
          notice = doc.createElement('p');
          notice.dataset.demoSubmitNotice = 'true';
          notice.setAttribute('role', 'alert');
          notice.style.cssText = 'margin:6px 0 0;padding:8px 10px;border-radius:8px;background:#fff4e5;color:#8a3c00;font-size:12px;line-height:1.4';
          form.append(notice);
        }
        notice.textContent = 'Đây là bản demo nên không thể gửi thông tin.';
      });

      const closeDialog = () => {
        overlay.remove();
        triggerBtn.setAttribute('aria-expanded', 'false');
        doc.removeEventListener('keydown', onKeyDown);
        triggerBtn.focus();
      };
      const onKeyDown = (ev: KeyboardEvent) => {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          closeDialog();
        }
      };

      closeBtn.addEventListener('click', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        closeDialog();
      });
      overlay.addEventListener('click', ev => {
        if (ev.target === overlay) closeDialog();
      });
      card.append(closeBtn, heading, form);
      overlay.append(card);
      doc.body.append(overlay);
      doc.addEventListener('keydown', onKeyDown);
      nameInput.focus();
    };

    triggerBtn.addEventListener('click', ev => {
      ev.preventDefault();
      ev.stopPropagation();
      openRsvpDialog();
    });
  });
  doc.querySelectorAll<HTMLElement>('.youtube-embed-wrapper').forEach(wrapper => {
    if (wrapper.dataset.clYoutubeHydrated === 'true') return;
    if (wrapper.querySelector('iframe')) {
      wrapper.dataset.clYoutubeHydrated = 'true';
      return;
    }
    const nodeEl = wrapper.closest<HTMLElement>('[data-node-id]');
    const nodeId = nodeEl?.getAttribute('data-node-id') || '';
    const nodeProps = (nodeId && source.nodes?.[nodeId]?.props ? source.nodes[nodeId].props : {}) as Record<string, unknown>;
    const rawUrl = [nodeProps.youtubeUrl, nodeProps.embedUrl, nodeProps.url]
      .find((value): value is string => typeof value === 'string' && value.trim().length > 0) || '';
    const idMatch =
      rawUrl.match(/[?&]v=([a-zA-Z0-9_-]{11})/) ||
      rawUrl.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/) ||
      rawUrl.match(/embed\/([a-zA-Z0-9_-]{11})/) ||
      rawUrl.match(/shorts\/([a-zA-Z0-9_-]{11})/);
    const videoId = idMatch?.[1];
    if (!videoId) return;
    wrapper.dataset.clYoutubeHydrated = 'true';
    wrapper.style.pointerEvents = 'auto';
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.height = '100%';
    wrapper.style.overflow = 'hidden';
    const iframe = doc.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${videoId}?rel=0`;
    iframe.title = typeof nodeProps.title === 'string' && nodeProps.title.trim() ? nodeProps.title.trim() : 'Video kỷ niệm';
    iframe.setAttribute('frameborder', '0');
    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    iframe.setAttribute('allowfullscreen', '');
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = '0';
    iframe.style.display = 'block';
    wrapper.innerHTML = '';
    wrapper.appendChild(iframe);
  });
  const envelopes = doc.querySelectorAll<HTMLElement>('.envelope-container');
  envelopes.forEach(envelope => {
    envelope.setAttribute('role', 'button'); envelope.tabIndex = 0;
    envelope.setAttribute('aria-label', 'Chạm để mở thiệp');
    envelope.setAttribute('aria-expanded', String(envelope.classList.contains('open')));
    envelope.addEventListener('click', () => {
      envelope.setAttribute('aria-expanded', 'true');
      for (const hint of hints) {
        hint.style.visibility = 'hidden';
        hint.style.opacity = '0';
        hint.style.pointerEvents = 'none';
      }
    });
    envelope.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); envelope.click(); }
    });
  });
  for (const hint of hints) {
    hint.dataset.clCoverHint = 'true';
    hint.setAttribute('role', 'button'); hint.tabIndex = 0; hint.style.cursor = 'pointer';
    hint.style.pointerEvents = 'auto';
    hint.addEventListener('click', () => envelopes[0]?.click());
    hint.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); hint.click(); }
    });
  }
  // Interactive click trigger on play bar / play icon inside thiep-cuoi-31 so user tap toggles music & triggers entrance motion.
  const c31PlayBar = doc.querySelector<HTMLElement>('[data-node-id="rdhccjuxnL"]');
  const c31PlayCaret = doc.querySelector<HTMLElement>('[data-node-id="u68hT1884a"]');
  if (c31PlayBar || c31PlayCaret) {
    const triggerC31Motion = () => {
      const audio = doc.querySelector<HTMLAudioElement>('audio');
      const audioToggle = doc.querySelector<HTMLElement>('.audio-toggle');
      if (audio) {
        if (audio.paused) {
          audio.muted = false;
          audio.play().catch(() => {});
          audioToggle?.classList.add('mrotate');
        } else {
          audio.pause();
          audioToggle?.classList.remove('mrotate');
        }
      }
      if (c31PlayBar && typeof c31PlayBar.animate === 'function') {
        c31PlayBar.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(0.96)' }, { transform: 'scale(1)' }],
          { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
      doc.dispatchEvent(new CustomEvent('cl:replay-hero-motion'));
    };
    for (const el of [c31PlayBar, c31PlayCaret]) {
      if (!el || el.dataset.clC31Bound === 'true') continue;
      el.dataset.clC31Bound = 'true';
      el.style.cursor = 'pointer';
      el.style.pointerEvents = 'auto';
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.setAttribute('aria-label', 'Phát nhạc và hiệu ứng mở thiệp');
      el.addEventListener('click', ev => { ev.stopPropagation(); triggerC31Motion(); });
      el.addEventListener('keydown', (ev: KeyboardEvent) => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); triggerC31Motion(); }
      });
    }
  }
  doc.querySelectorAll<HTMLElement>('.photo-gallery-wrapper').forEach(wrapper => {
    if (wrapper.dataset.clGalleryBound === 'true') return;
    wrapper.dataset.clGalleryBound = 'true';
    const outer = wrapper.closest<HTMLElement>('[data-node-id]');
    const nodeId = outer?.getAttribute('data-node-id') || '';
    const galleryNode = nodeId ? source.nodes?.[nodeId] : undefined;
    const stage = wrapper.querySelector<HTMLElement>('.relative.flex-1')
      || (wrapper.firstElementChild?.firstElementChild as HTMLElement | null);
    const mainImg = stage?.querySelector<HTMLImageElement>('img');
    const thumbScroll = wrapper.querySelector<HTMLElement>('.overflow-x-auto');
    const thumbButtons = Array.from(thumbScroll?.querySelectorAll<HTMLButtonElement>('button') || []);
    const configPhotos = Array.isArray(galleryNode?.props?.photos)
      ? (galleryNode.props.photos as Array<{ alt?: string; imageKey?: string }>)
      : [];
    const count = Math.max(thumbButtons.length, configPhotos.length);
    const photos: Array<{ src: string; alt: string }> = [];
    for (let idx = 0; idx < count; idx++) {
      const thumbImg = thumbButtons[idx]?.querySelector<HTMLImageElement>('img') || null;
      const rawKey = typeof configPhotos[idx]?.imageKey === 'string' ? configPhotos[idx].imageKey!.trim() : '';
      const resolvedFromConfig = rawKey ? resolveLocalShapeUrl(rawKey) : '';
      const thumbSrc = thumbImg?.getAttribute('src') || '';
      const src = resolvedFromConfig || thumbSrc;
      const alt = configPhotos[idx]?.alt || thumbImg?.getAttribute('alt') || `Photo ${idx + 1}`;
      if (thumbImg && resolvedFromConfig) {
        thumbImg.src = resolvedFromConfig;
      }
      if (src) photos.push({ src, alt });
    }
    if (!stage || !mainImg || photos.length === 0) return;
    if (photos[0]?.src) {
      mainImg.src = photos[0].src;
      mainImg.alt = photos[0].alt;
    }
    mainImg.loading = 'eager';
    mainImg.decoding = 'async';
    mainImg.style.cssText += ';position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:2;will-change:opacity,transform;backface-visibility:hidden;transform:translateZ(0)';
    const imgContainer = mainImg.parentElement || stage;
    let backdropImg = imgContainer.querySelector<HTMLDivElement>('[data-cl-gallery-backdrop="true"]');
    if (!backdropImg) {
      backdropImg = doc.createElement('div');
      backdropImg.dataset.clGalleryBackdrop = 'true';
      backdropImg.setAttribute('aria-hidden', 'true');
      backdropImg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;background-size:contain;background-position:center;background-repeat:no-repeat;pointer-events:none;z-index:1;opacity:0;will-change:opacity,transform;backface-visibility:hidden;transform:translateZ(0)';
      imgContainer.append(backdropImg);
    }
    const WinImage = doc.defaultView?.Image || Image;
    const preloaded: HTMLImageElement[] = photos.map(p => {
      const img = new WinImage();
      img.decoding = 'async';
      img.src = p.src;
      if (typeof img.decode === 'function') void img.decode().catch(() => {});
      return img;
    });
    (wrapper as unknown as { _clPreloaded?: HTMLImageElement[] })._clPreloaded = preloaded;
    wrapper.style.pointerEvents = 'auto';
    stage.style.pointerEvents = 'auto';
    if (!wrapper.hasAttribute('tabindex')) wrapper.tabIndex = 0;
    const stageButtons = Array.from(stage.querySelectorAll<HTMLButtonElement>('button'));
    const prevBtn = stageButtons.find(b => b.className.includes('left-2')) || stageButtons[0] || null;
    const nextBtn = stageButtons.find(b => b.className.includes('right-2') && b.className.includes('top-1/2')) || stageButtons[1] || null;
    const fullscreenBtn = stageButtons.find(b => b.className.includes('top-2')) || stageButtons[2] || null;
    for (const btn of [...stageButtons, ...thumbButtons]) {
      btn.type = 'button';
      btn.style.pointerEvents = 'auto';
    }
    prevBtn?.setAttribute('aria-label', 'Ảnh trước');
    nextBtn?.setAttribute('aria-label', 'Ảnh tiếp theo');
    fullscreenBtn?.setAttribute('aria-label', 'Xem toàn màn hình');
    let currentIndex = 0;
    let autoTimer: ReturnType<typeof setInterval> | null = null;
    let activeBackAnim: Animation | null = null;
    const setActivePhoto = (nextIndex: number, direction?: 'next' | 'prev') => {
      const nextIdx = ((nextIndex % photos.length) + photos.length) % photos.length;
      if (direction && nextIdx === currentIndex) return;
      const prevSrc = mainImg.getAttribute('src') || '';
      currentIndex = nextIdx;
      wrapper.dataset.clGalleryIndex = String(currentIndex);
      const item = photos[currentIndex];
      mainImg.src = item.src;
      mainImg.alt = item.alt;
      const reducedMotion = doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (direction && prevSrc && prevSrc !== item.src && !reducedMotion && typeof mainImg.animate === 'function') {
        backdropImg!.style.backgroundImage = `url("${prevSrc}")`;
        backdropImg!.style.opacity = '1';
        mainImg.getAnimations?.().forEach(a => a.cancel());
        backdropImg!.getAnimations?.().forEach(a => a.cancel());
        const offsetX = direction === 'prev' ? -18 : 18;
        const exitX = direction === 'prev' ? 14 : -14;
        const timing = { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' as const };
        mainImg.animate(
          [
            { opacity: 0, transform: `translate3d(${offsetX}px, 0, 0) scale(1.015)` },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          timing
        );
        const backAnim = backdropImg!.animate(
          [
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
            { opacity: 0, transform: `translate3d(${exitX}px, 0, 0) scale(0.985)` },
          ],
          timing
        );
        activeBackAnim = backAnim;
        backAnim.onfinish = () => {
          if (activeBackAnim === backAnim) backdropImg!.style.opacity = '0';
        };
      }
      thumbButtons.forEach((btn, idx) => {
        const active = idx === currentIndex;
        btn.classList.toggle('border-blue-500', active);
        btn.classList.toggle('shadow-lg', active);
        btn.classList.toggle('shadow-blue-500/30', active);
        btn.classList.toggle('border-transparent', !active);
        if (active) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
        const ring = btn.querySelector<HTMLElement>('.border-white.pointer-events-none');
        if (active && !ring) {
          const borderOverlay = doc.createElement('div');
          borderOverlay.className = 'absolute inset-0 border-2 border-white pointer-events-none';
          btn.append(borderOverlay);
        } else if (!active && ring) {
          ring.remove();
        }
      });
      const activeBtn = thumbButtons[currentIndex];
      if (thumbScroll && activeBtn && thumbScroll.scrollWidth > thumbScroll.clientWidth + 4 && typeof thumbScroll.scrollTo === 'function') {
        const targetLeft = Math.max(0, activeBtn.offsetLeft - (thumbScroll.clientWidth - activeBtn.offsetWidth) / 2);
        thumbScroll.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }
      const lightboxImg = doc.querySelector<HTMLImageElement>('[data-cl-gallery-lightbox-img="true"]');
      if (lightboxImg) {
        lightboxImg.src = item.src;
        lightboxImg.alt = item.alt;
      }
    };
    const stopAutoPlay = () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    };
    const startAutoPlay = () => {
      stopAutoPlay();
      if (photos.length <= 1 || doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      autoTimer = setInterval(() => {
        if (!doc.hidden) setActivePhoto(currentIndex + 1, 'next');
      }, 3200);
    };
    const openLightbox = () => {
      doc.querySelector('[data-cl-gallery-lightbox="true"]')?.remove();
      const overlay = doc.createElement('div');
      overlay.dataset.clGalleryLightbox = 'true';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Xem ảnh toàn màn hình');
      overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.88);display:flex;align-items:center;justify-content:center;padding:16px';
      const img = doc.createElement('img');
      img.dataset.clGalleryLightboxImg = 'true';
      img.src = photos[currentIndex].src;
      img.alt = photos[currentIndex].alt;
      img.style.cssText = 'max-width:100%;max-height:90vh;object-fit:contain;border-radius:8px;display:block';
      const makeBtn = (label: string, text: string, css: string) => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', label);
        b.textContent = text;
        b.style.cssText = css;
        return b;
      };
      const btnBase = 'position:fixed;width:40px;height:40px;border-radius:9999px;border:none;background:rgba(255,255,255,0.9);color:#111;font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:100000';
      const closeBtn = makeBtn('Đóng xem toàn màn hình', '×', `${btnBase};top:16px;right:16px`);
      const lbPrev = makeBtn('Ảnh trước', '‹', `${btnBase};left:16px;top:50%;transform:translateY(-50%)`);
      const lbNext = makeBtn('Ảnh tiếp theo', '›', `${btnBase};right:16px;top:50%;transform:translateY(-50%)`);
      const closeOverlay = () => {
        overlay.remove();
        doc.removeEventListener('keydown', onKey);
      };
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === 'Escape') closeOverlay();
        else if (ev.key === 'ArrowLeft') { setActivePhoto(currentIndex - 1, 'prev'); startAutoPlay(); }
        else if (ev.key === 'ArrowRight') { setActivePhoto(currentIndex + 1, 'next'); startAutoPlay(); }
      };
      overlay.addEventListener('click', ev => { if (ev.target === overlay) closeOverlay(); });
      closeBtn.addEventListener('click', ev => { ev.stopPropagation(); closeOverlay(); });
      lbPrev.addEventListener('click', ev => { ev.stopPropagation(); setActivePhoto(currentIndex - 1, 'prev'); startAutoPlay(); });
      lbNext.addEventListener('click', ev => { ev.stopPropagation(); setActivePhoto(currentIndex + 1, 'next'); startAutoPlay(); });
      overlay.append(img, lbPrev, lbNext, closeBtn);
      doc.body.append(overlay);
      doc.addEventListener('keydown', onKey);
    };
    prevBtn?.addEventListener('click', ev => {
      ev.preventDefault(); ev.stopPropagation();
      setActivePhoto(currentIndex - 1, 'prev');
      startAutoPlay();
    });
    nextBtn?.addEventListener('click', ev => {
      ev.preventDefault(); ev.stopPropagation();
      setActivePhoto(currentIndex + 1, 'next');
      startAutoPlay();
    });
    fullscreenBtn?.addEventListener('click', ev => {
      ev.preventDefault(); ev.stopPropagation();
      openLightbox();
    });
    thumbButtons.forEach((btn, idx) => {
      btn.addEventListener('click', ev => {
        ev.preventDefault(); ev.stopPropagation();
        const dir = idx < currentIndex ? 'prev' : 'next';
        setActivePhoto(idx, dir);
        startAutoPlay();
      });
    });
    let swipeStartX = 0;
    let swipeStartY = 0;
    stage.addEventListener('pointerdown', ev => {
      swipeStartX = ev.clientX;
      swipeStartY = ev.clientY;
    });
    stage.addEventListener('pointerup', ev => {
      const dx = ev.clientX - swipeStartX;
      const dy = ev.clientY - swipeStartY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        const dir = dx < 0 ? 'next' : 'prev';
        setActivePhoto(currentIndex + (dx < 0 ? 1 : -1), dir);
        startAutoPlay();
      }
    });
    wrapper.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); setActivePhoto(currentIndex - 1, 'prev'); startAutoPlay(); }
      else if (ev.key === 'ArrowRight') { ev.preventDefault(); setActivePhoto(currentIndex + 1, 'next'); startAutoPlay(); }
    });
    wrapper.addEventListener('pointerenter', stopAutoPlay);
    wrapper.addEventListener('pointerleave', startAutoPlay);
    setActivePhoto(0);
    startAutoPlay();
  });

  // Shared fallback Gift Modal for PluginQrBox nodes that lack native QR/modal handlers in standalone/guest previews.
  doc.querySelectorAll<HTMLElement>('.qr-box-component').forEach(qrBox => {
    const outer = qrBox.closest<HTMLElement>('[data-node-id]');
    if (outer?.hasAttribute('data-cl-dirty') || qrBox.querySelector('[data-cl-gift-card]') || qrBox.dataset.clQrFallbackBound === 'true') return;
    qrBox.dataset.clQrFallbackBound = 'true';
    qrBox.style.cursor = 'pointer';
    qrBox.style.pointerEvents = 'auto';
    if (!qrBox.hasAttribute('role')) qrBox.setAttribute('role', 'button');
    if (!qrBox.hasAttribute('tabindex')) qrBox.tabIndex = 0;
    if (!qrBox.getAttribute('aria-label')) qrBox.setAttribute('aria-label', 'Mở hộp quà mừng cưới');
    const openFallbackGiftModal = () => {
      const isEditor = Boolean(
        doc.body?.classList.contains('cl-editor-mode') ||
        doc.getElementById('root-page-container')?.classList.contains('cl-editor-active') ||
        doc.getElementById('lovea-studio-editor-styles')
      );
      if (isEditor || doc.getElementById('cinelove-gift-qr-modal') || doc.getElementById('lovea-gift-qr-modal-overlay') || doc.querySelector('[data-cl-gift-modal]')) return;
      const overlay = doc.createElement('div');
      overlay.dataset.clGiftModal = 'true';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Hộp quà mừng cưới');
      overlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(18,12,10,0.68);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Be Vietnam Pro",Arial,sans-serif;';
      overlay.innerHTML = `
        <div style="width:100%;max-width:410px;background:#fffdf9;border:1.5px solid rgba(196,154,92,0.55);border-radius:18px;padding:20px 18px 18px;box-shadow:0 20px 48px rgba(0,0,0,0.28);position:relative;color:#2b2320;text-align:center;">
          <button type="button" data-cl-gift-close="true" aria-label="Đóng hộp mừng cưới" style="position:absolute;top:12px;right:12px;width:30px;height:30px;border-radius:50%;border:1px solid #e2d8ce;background:#fff;color:#4a3f3a;font-size:16px;cursor:pointer;display:grid;place-items:center;">×</button>
          <div style="font:700 17px/1.3 'Be Vietnam Pro',Arial,sans-serif;color:#7d2125;margin-bottom:4px;">Hộp Quà Mừng Cưới</div>
          <div style="font:400 12.5px/1.45 'Be Vietnam Pro',Arial,sans-serif;color:#6c5c55;margin-bottom:14px;">Quét mã QR để gửi lời chúc &amp; tấm lòng đến cô dâu chú rể</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div style="background:#fdf6f0;border:1px solid rgba(196,154,92,0.45);border-radius:12px;padding:10px 6px;">
              <img src="/legacy/cinelove/assets/qr-demo-groom.svg" alt="QR Chú rể" style="width:100%;max-width:136px;aspect-ratio:1/1;background:#fff;padding:6px;border-radius:8px;box-sizing:border-box;display:block;margin:0 auto 8px;"/>
              <div style="font:600 11.5px/1.3 'Be Vietnam Pro',Arial,sans-serif;color:#5a171a;white-space:nowrap;">Mừng cưới Chú rể</div>
            </div>
            <div style="background:#fdf6f0;border:1px solid rgba(196,154,92,0.45);border-radius:12px;padding:10px 6px;">
              <img src="/legacy/cinelove/assets/qr-demo-bride.svg" alt="QR Cô dâu" style="width:100%;max-width:136px;aspect-ratio:1/1;background:#fff;padding:6px;border-radius:8px;box-sizing:border-box;display:block;margin:0 auto 8px;"/>
              <div style="font:600 11.5px/1.3 'Be Vietnam Pro',Arial,sans-serif;color:#5a171a;white-space:nowrap;">Mừng cưới Cô dâu</div>
            </div>
          </div>
        </div>
      `;
      const onKeyDown = (ke: KeyboardEvent) => { if (ke.key === 'Escape') closeModal(); };
      const closeModal = () => {
        doc.removeEventListener('keydown', onKeyDown);
        overlay.remove();
      };
      overlay.addEventListener('click', ev => {
        const targetEl = ev.target && typeof (ev.target as HTMLElement).closest === 'function' ? (ev.target as HTMLElement) : null;
        if (ev.target === overlay || targetEl?.closest('[data-cl-gift-close]')) closeModal();
      });
      doc.addEventListener('keydown', onKeyDown);
      doc.body.append(overlay);
    };
    qrBox.addEventListener('click', () => { doc.defaultView?.setTimeout(openFallbackGiftModal, 0); });
    qrBox.addEventListener('keydown', (ev: KeyboardEvent) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        qrBox.click();
      }
    });
  });

  // Ensure background/particle videos autoplay silently without getting paused by browser policy.
  doc.querySelectorAll<HTMLVideoElement>('[data-node-id] video:not([controls])').forEach(video => {
    video.muted = true;
    video.setAttribute('muted', '');
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.loop = true;
    video.setAttribute('loop', '');
    video.autoplay = true;
    video.setAttribute('autoplay', '');
    const tryPlay = () => {
      if (video.paused) {
        void video.play().catch(() => {});
      }
    };
    tryPlay();
    if (video.dataset.clVideoAutoplay !== 'true') {
      video.dataset.clVideoAutoplay = 'true';
      video.addEventListener('canplay', tryPlay);
    }
  });
}

export function applyC42Presentation(doc: Document, slug: string): void {
  if ((slug === 'thiep-cuoi-137' || slug === 'thiep-cuoi-152') && !doc.documentElement.dataset.clLazyPhotosBound) {
    doc.documentElement.dataset.clLazyPhotosBound = 'true';
    const pending = [...doc.querySelectorAll<HTMLElement>('[data-cl-lazy-background]')];
    const hydrate = (element: HTMLElement) => {
      const url = element.dataset.clLazyBackground;
      if (!url) return;
      if (element.closest('[data-cl-dirty]')) {
        delete element.dataset.clLazyBackground;
        return;
      }
      element.style.backgroundImage = `url(${JSON.stringify(url)})`;
      delete element.dataset.clLazyBackground;
      element.dataset.clLazyPhotoLoaded = 'true';
    };
    const win = doc.defaultView;
    if (win && 'IntersectionObserver' in win) {
      const observer = new win.IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          hydrate(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
        if (!doc.querySelector('[data-cl-lazy-background]')) observer.disconnect();
      }, { rootMargin: '500px 0px' });
      pending.forEach(element => observer.observe(element));
      win.addEventListener('pagehide', () => observer.disconnect(), { once: true });
    } else pending.forEach(hydrate);
  }
  if (slug === 'phong-bi-do' || slug === 'mau-den-trang') {
    let audio = doc.querySelector<HTMLAudioElement>('audio');
    if (!audio) {
      // This archive omitted its source track. Supply the local wedding track used
      // by the matching invitation family so both viewer and standalone play cleanly.
      audio = doc.createElement('audio');
      audio.dataset.clFallbackMusic = 'true';
      audio.src = '/legacy/cinelove/_external/assets.cinelove.me/mp3/5ec93b83-af0e-467b-8e2f-0209295fe912.mp3';
      audio.preload = 'auto';
      audio.loop = true;
      doc.body.append(audio);
    }
    if (!doc.getElementById('cl-fallback-audio-style')) {
      const audioStyle = doc.createElement('style');
      audioStyle.id = 'cl-fallback-audio-style';
      audioStyle.textContent = `
        @keyframes clAudioRotate { to { transform: rotate(1turn); } }
        #audio-control-wrapper.cl-injected-audio {
          position: fixed;
          right: 12px;
          top: 12px;
          z-index: 1000;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        #audio-control-wrapper.cl-injected-audio .audio-toggle {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(24, 24, 28, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 50%;
          overflow: hidden;
          position: relative;
        }
        #audio-control-wrapper.cl-injected-audio .audio-toggle.mrotate {
          animation: clAudioRotate 5s linear infinite;
        }
        #audio-control-wrapper.cl-injected-audio .music-icon {
          width: 18px;
          height: 18px;
          object-fit: contain;
          display: block;
        }
        #audio-control-wrapper.cl-injected-audio .icon-cancel {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          transition: opacity 0.2s ease;
        }
        #audio-control-wrapper.cl-injected-audio .icon-line {
          width: 24px;
          height: 2px;
          background: #ffffff;
          transform: rotate(-45deg);
          box-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
        }
        @media (prefers-reduced-motion: reduce) {
          #audio-control-wrapper.cl-injected-audio .audio-toggle.mrotate { animation: none !important; }
        }
      `;
      doc.head.append(audioStyle);
    }
    let audioBtn = doc.getElementById('audio-control-wrapper');
    if (!audioBtn) {
      audioBtn = doc.createElement('div');
      audioBtn.id = 'audio-control-wrapper';
      audioBtn.className = 'cl-injected-audio cursor-pointer';
      audioBtn.setAttribute('role', 'button');
      audioBtn.tabIndex = 0;
      audioBtn.setAttribute('aria-label', 'Bật hoặc tắt nhạc nền');
      audioBtn.innerHTML =
        '<div class="audio-toggle"><img src="/legacy/cinelove/_external/assets.cinelove.me/assets/audio-1.png" alt="music icon" class="music-icon"><div class="icon-cancel"><div class="icon-line"></div></div></div>';
      (doc.getElementById('app-view-index') || doc.body).prepend(audioBtn);
    }
    const syncAudioUi = () => {
      const liveAudio = doc.querySelector<HTMLAudioElement>('audio');
      const liveBtn = doc.getElementById('audio-control-wrapper');
      const playing = Boolean(liveAudio && !liveAudio.paused && !liveAudio.muted);
      liveBtn?.querySelector('.audio-toggle')?.classList.toggle('mrotate', playing);
      const cancel = liveBtn?.querySelector<HTMLElement>('.icon-cancel');
      if (cancel) cancel.style.opacity = playing ? '0' : '1';
    };
    syncAudioUi();
    if (audio.dataset.clSyncBound !== 'true') {
      audio.dataset.clSyncBound = 'true';
      audio.addEventListener('play', syncAudioUi);
      audio.addEventListener('pause', syncAudioUi);
      audio.addEventListener('volumechange', syncAudioUi);
    }
    if (audioBtn.dataset.clAudioBound !== 'true') {
      audioBtn.dataset.clAudioBound = 'true';
      const toggleAudio = (ev: Event) => {
        ev.stopPropagation();
        const liveAudio = doc.querySelector<HTMLAudioElement>('audio');
        if (!liveAudio) return;
        if (liveAudio.paused || liveAudio.muted) {
          delete liveAudio.dataset.clUserPaused;
          liveAudio.muted = false;
          void liveAudio.play().then(syncAudioUi).catch(syncAudioUi);
        } else {
          liveAudio.dataset.clUserPaused = 'true';
          liveAudio.pause();
          syncAudioUi();
        }
      };
      audioBtn.addEventListener('click', toggleAudio);
      audioBtn.addEventListener('keydown', (ev: KeyboardEvent) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggleAudio(ev);
        }
      });
    }
    if (slug === 'phong-bi-do' && doc.documentElement.dataset.clFallbackUnlockBound !== 'true') {
      doc.documentElement.dataset.clFallbackUnlockBound = 'true';
      const unlockAudioOnGesture = (ev: Event) => {
        if (ev.type === 'keydown' && (ev as KeyboardEvent).key !== 'Enter' && (ev as KeyboardEvent).key !== ' ') return;
        const target = ev.target instanceof doc.defaultView!.Element ? ev.target : null;
        if (target?.closest('#audio-control-wrapper, input, textarea, select, button, a')) return;
        const liveAudio = doc.querySelector<HTMLAudioElement>('audio');
        if (!liveAudio || liveAudio.dataset.clUserPaused === 'true') return;
        liveAudio.muted = false;
        void liveAudio.play().then(() => {
          syncAudioUi();
          doc.removeEventListener('click', unlockAudioOnGesture, true);
          doc.removeEventListener('touchend', unlockAudioOnGesture, true);
          doc.removeEventListener('keydown', unlockAudioOnGesture, true);
        }).catch(() => {});
      };
      doc.addEventListener('click', unlockAudioOnGesture, true);
      doc.addEventListener('touchend', unlockAudioOnGesture, true);
      doc.addEventListener('keydown', unlockAudioOnGesture, true);
    }
  }
  // The archived display fonts lose Vietnamese strokes at phone scale.
  // Apply body typography before the measured layout repairs below run.
  if (slug === 'thiep-cuoi-108' || slug === 'thiep-cuoi-89') {
    let definitions: Record<string, { type?: { resolvedName?: string }; props?: Record<string, unknown> }> = {};
    try { definitions = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}').nodes || {}; } catch { /* Older archive. */ }
    for (const [id, definition] of Object.entries(definitions)) {
      const props = definition.props || {};
      const bodyFont = slug === 'thiep-cuoi-108' ? /Loving Ambros/i : /Signora|Logate|Hastegi/i;
      if (definition.type?.resolvedName !== 'TextBox' || !bodyFont.test(String(props.fontFamily)) || Number(props.fontSize) > (slug === 'thiep-cuoi-108' ? 22 : 30)) continue;
      const outer = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
      const editable = outer?.querySelector<HTMLElement>('[contenteditable]');
      if (!editable || outer?.closest('[data-cl-dirty]')) continue;
      const typography = slug === 'thiep-cuoi-108'
        ? { 'font-family': '"Times New Roman", "PlayfairDisplay", serif', 'font-size': '19px', 'font-weight': '400', 'letter-spacing': 'normal', 'line-height': '1.45', 'text-shadow': 'none', '-webkit-text-stroke': '0px', color: '#70402b' }
        : {
            'font-family': '"Quicksand", "Be Vietnam Pro", Arial, sans-serif',
            'font-size': '17.5px',
            'font-weight': '500',
            'letter-spacing': 'normal',
            'line-height': '1.5',
            'text-shadow': 'none',
            '-webkit-text-stroke': '0px',
            color: id === 'Ck9PCT1cKc' ? '#4b5c8a' : id === 'nwSA6bodEg' ? '#a90505' : '#2b2421',
          };
      for (const element of [editable, ...editable.querySelectorAll<HTMLElement>('*')]) {
        for (const [property, value] of Object.entries(typography)) {
          element.style.setProperty(property, value, 'important');
        }
      }
      editable.style.setProperty('height', 'auto', 'important');
      editable.style.setProperty('white-space', 'normal', 'important');
      const walker = doc.createTreeWalker(editable, 4);
      let content = walker.nextNode();
      while (content) {
        content.nodeValue = (content.nodeValue || '').normalize('NFC').replace(/[\u200b\ufeff]/g, '').replace(/\u00a0/g, ' ').replace(/ {2,}/g, ' ');
        content = walker.nextNode();
      }
    }
  }
  if (slug === 'thiep-cuoi-65') {
    const date = doc.querySelector<HTMLElement>('[data-node-id="i_8GaBqZeo"]');
    const editable = date?.querySelector<HTMLElement>('[contenteditable]');
    if (editable && date && !date.closest('[data-cl-dirty]')) {
      const walker = doc.createTreeWalker(editable, 4);
      let node = walker.nextNode();
      while (node) {
        node.nodeValue = (node.nodeValue || '').replace(/[０-９]/g, digit => String.fromCharCode(digit.charCodeAt(0) - 0xfee0));
        node = walker.nextNode();
      }
      date.style.setProperty('left', '110px', 'important');
      date.style.setProperty('width', '280px', 'important');
      date.style.setProperty('height', 'auto', 'important');
      date.style.setProperty('min-height', '42px', 'important');
      date.style.setProperty('overflow', 'visible', 'important');
      date.style.setProperty('z-index', '120', 'important');
      for (const wrapper of date.querySelectorAll<HTMLElement>('div')) {
        wrapper.style.setProperty('height', 'auto', 'important');
        wrapper.style.setProperty('min-height', '0', 'important');
        wrapper.style.setProperty('overflow', 'visible', 'important');
      }
      for (const element of [editable, ...editable.querySelectorAll<HTMLElement>('*')]) {
        element.style.setProperty('font-family', '"PlayfairDisplay", "Times New Roman", serif', 'important');
        element.style.setProperty('font-size', '22px', 'important');
        element.style.setProperty('line-height', '1.45', 'important');
        element.style.setProperty('height', 'auto', 'important');
        element.style.setProperty('overflow', 'visible', 'important');
        element.style.setProperty('white-space', 'nowrap', 'important');
        element.style.setProperty('color', '#796124', 'important');
      }
    }
    const ceremonyDate = doc.querySelector<HTMLElement>('[data-node-id="xyE5bNFvUg"]');
    const ceremonyEd = ceremonyDate?.querySelector<HTMLElement>('[contenteditable]');
    if (ceremonyDate && ceremonyEd && !ceremonyDate.closest('[data-cl-dirty]')) {
      ceremonyDate.style.setProperty('height', 'auto', 'important');
      ceremonyDate.style.setProperty('overflow', 'visible', 'important');
      ceremonyDate.querySelectorAll<HTMLElement>('div').forEach(wrapper => {
        wrapper.style.setProperty('height', 'auto', 'important');
        wrapper.style.setProperty('overflow', 'visible', 'important');
      });
    }
  }
  const hasEnvelope = Boolean(doc.querySelector('.envelope-container'));
  const fullscreenOpeningSelector =
    '.slr-root, .ip-opening-container, .photobooth-opening, .opening-envelope-splash, .card-opening-overlay, .card-opening-container, .canvas-sliding-door, .canvas-sliding-door--overlay, .animated-image-overlay, .animated-background, .animated-image-container';
  const hasFullscreenOpening = Boolean(doc.querySelector(fullscreenOpeningSelector));

  // Sanitize broken remote opening texture URLs and polish dark sliding door seals/tap hints (e.g. CL-127).
  doc.querySelectorAll<HTMLElement>('.canvas-sliding-door, .opening-envelope-page .canvas-bg').forEach(el => {
    const inline = el.getAttribute('style') || '';
    if (!inline) return;
    let fixed = inline
      .replace(/https?:\/\/(?:assets|img|cdn)\.cinelove\.me\/assets\/opening-effects\/opening-envelope\//gi, '/legacy/cinelove/_external/assets.cinelove.me/assets/opening-effects/opening-envelope/')
      .replace(/--sliding-door-texture:\s*url\([^)]*textures\/[^)]+\)\s*;?/gi, '--sliding-door-texture:linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.08) 100%);');
    if (slug === 'thiep-cuoi-127' && el.classList.contains('canvas-sliding-door')) {
      fixed = fixed.replace(/--sliding-door-tap-hint-color:\s*[^;]+/i, '--sliding-door-tap-hint-color:#f7e6c9');
      const sealImg = el.querySelector<HTMLImageElement>('.canvas-sliding-door__seal');
      if (sealImg) {
        sealImg.src = '/legacy/cinelove/_external/assets.cinelove.me/assets/opening-effects/seals/seal-01.png';
        sealImg.style.setProperty('filter', 'drop-shadow(0 12px 24px rgba(0,0,0,0.55)) drop-shadow(0 0 18px rgba(247,230,201,0.38))', 'important');
      }
      const tapHint = el.querySelector<HTMLElement>('.canvas-sliding-door__tap-hint');
      if (tapHint) {
        tapHint.style.setProperty('bottom', '72px', 'important');
        tapHint.style.setProperty('left', '50%', 'important');
        tapHint.style.setProperty('transform', 'translateX(-50%)', 'important');
        tapHint.style.setProperty('width', 'auto', 'important');
        tapHint.style.setProperty('max-width', 'calc(100% - 24px)', 'important');
      }
      const tapHintText = el.querySelector<HTMLElement>('.canvas-sliding-door__tap-hint-text');
      if (tapHintText) {
        tapHintText.style.setProperty('color', '#f7e6c9', 'important');
        tapHintText.style.setProperty('background', 'rgba(32, 6, 9, 0.72)', 'important');
        tapHintText.style.setProperty('border', '1px solid rgba(247, 230, 201, 0.45)', 'important');
        tapHintText.style.setProperty('padding', '6px 14px', 'important');
        tapHintText.style.setProperty('border-radius', '999px', 'important');
        tapHintText.style.setProperty('font-weight', '600', 'important');
        tapHintText.style.setProperty('font-size', '11px', 'important');
        tapHintText.style.setProperty('white-space', 'nowrap', 'important');
      }
    }
    if (fixed !== inline) el.setAttribute('style', fixed);
  });

  // Ensure curtain panel CSS custom properties always resolve locally offline and render a centerpiece seal/CTA on plain curtains.
  const curtainContainer = doc.querySelector<HTMLElement>('.card-opening-container:not([data-cl-entry-cover])');
  if (curtainContainer) {
    let variant = 'default';
    doc.querySelectorAll<HTMLElement>('.card-opening-panel').forEach(panel => {
      const inline = panel.getAttribute('style') || '';
      const fixed = inline.replace(
        /https?:\/\/(?:assets|img|cdn)\.cinelove\.me\/assets\/opening-effects\//gi,
        '/legacy/cinelove/_external/assets.cinelove.me/assets/opening-effects/'
      );
      if (fixed !== inline) panel.setAttribute('style', fixed);
      if (fixed.includes('curtain-blue')) variant = 'blue';
      else if (fixed.includes('curtain-pink')) variant = 'pink';
      else if (fixed.includes('curtain-yellow')) variant = 'yellow';
      else if (fixed.includes('curtain-red')) variant = 'red';
    });
    if (variant !== 'red' && !curtainContainer.querySelector('[data-cl-curtain-emblem]')) {
      const palette = variant === 'blue'
        ? { ink: '#25485b', border: 'rgba(37, 72, 91, 0.28)', accent: '#3d6f89', pill: '#2c5870', glass: 'rgba(255, 255, 255, 0.90)' }
        : variant === 'pink'
          ? { ink: '#7d2944', border: 'rgba(143, 52, 82, 0.25)', accent: '#b84b6e', pill: '#9c3556', glass: 'rgba(255, 249, 251, 0.92)' }
          : { ink: '#6b4d1d', border: 'rgba(122, 90, 34, 0.28)', accent: '#9e7835', pill: '#7d5d25', glass: 'rgba(255, 252, 244, 0.92)' };
      if (!doc.getElementById('cl-curtain-emblem-style')) {
        const st = doc.createElement('style');
        st.id = 'cl-curtain-emblem-style';
        st.textContent = `
          [data-cl-curtain-emblem] {
            position: absolute;
            inset: 0;
            z-index: 5;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            pointer-events: none;
            transition: opacity 0.35s ease, transform 0.35s ease;
          }
          .card-opening-container.o [data-cl-curtain-emblem],
          .card-opening-container.lovea-opening-dismissed [data-cl-curtain-emblem],
          html[data-cl-cover-open="true"] .card-opening-container [data-cl-curtain-emblem] {
            opacity: 0 !important;
            transform: scale(0.92) !important;
            pointer-events: none !important;
          }
          .cl-curtain-badge {
            pointer-events: auto;
            cursor: pointer;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
            width: min(264px, 78vw);
            padding: 24px 20px 20px;
            border-radius: 999px 999px 26px 26px;
            background: var(--cl-emblem-glass);
            border: 1.5px solid var(--cl-emblem-border);
            box-shadow: 0 18px 40px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9);
            text-align: center;
            backdrop-filter: blur(8px);
          }
          .cl-curtain-crest {
            width: 52px;
            height: 52px;
            border-radius: 999px;
            display: grid;
            place-items: center;
            border: 1.5px solid var(--cl-emblem-border);
            color: var(--cl-emblem-accent);
            background: rgba(255, 255, 255, 0.72);
          }
          .cl-curtain-kicker {
            font: 600 10.5px/1.2 "Quicksand", system-ui, sans-serif;
            letter-spacing: 0.22em;
            text-transform: uppercase;
            color: var(--cl-emblem-accent);
          }
          .cl-curtain-title {
            font: 600 18.5px/1.28 "Quicksand", "Times New Roman", serif;
            text-wrap: balance;
            color: var(--cl-emblem-ink);
          }
          .cl-curtain-cta {
            margin-top: 2px;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 8px 16px;
            border-radius: 999px;
            border: 0;
            background: var(--cl-emblem-pill);
            color: #ffffff;
            font: 600 12px/1.1 system-ui, -apple-system, sans-serif;
            letter-spacing: 0.03em;
            box-shadow: 0 8px 18px rgba(15, 23, 42, 0.16);
            animation: clCurtainPulse 2.2s ease-in-out infinite;
          }
          @keyframes clCurtainPulse {
            0%, 100% { transform: translateY(0) scale(1); }
            50% { transform: translateY(-2px) scale(1.03); }
          }
          @media (prefers-reduced-motion: reduce) {
            .cl-curtain-cta { animation: none !important; }
            [data-cl-curtain-emblem] { transition: none !important; }
          }
        `;
        doc.head.append(st);
      }
      const rootTexts = Array.from(doc.querySelectorAll<HTMLElement>('#root-page-container [contenteditable], #root-page-container .text-box-component'))
        .map(el => (el.textContent || '').normalize('NFC').replace(/\s+/g, ' ').trim())
        .filter(t => t.length > 2 && t.length < 44);
      const coupleHeading = rootTexts.find(t => t.includes('&') && !/https?:|©/i.test(t));
      const emblem = doc.createElement('div');
      emblem.setAttribute('data-cl-curtain-emblem', 'true');
      emblem.style.setProperty('--cl-emblem-ink', palette.ink);
      emblem.style.setProperty('--cl-emblem-border', palette.border);
      emblem.style.setProperty('--cl-emblem-accent', palette.accent);
      emblem.style.setProperty('--cl-emblem-pill', palette.pill);
      emblem.style.setProperty('--cl-emblem-glass', palette.glass);
      const badge = doc.createElement('div');
      badge.className = 'cl-curtain-badge';
      badge.setAttribute('role', 'button');
      badge.setAttribute('tabindex', '0');
      badge.setAttribute('aria-label', 'Chạm để mở thiệp cưới');
      const crest = doc.createElement('div');
      crest.className = 'cl-curtain-crest';
      crest.setAttribute('aria-hidden', 'true');
      const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 36 28');
      svg.setAttribute('width', '26');
      svg.setAttribute('height', '20');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2');
      const c1 = doc.createElementNS(svg.namespaceURI, 'circle');
      c1.setAttribute('cx', '13.5'); c1.setAttribute('cy', '14'); c1.setAttribute('r', '8.5');
      const c2 = doc.createElementNS(svg.namespaceURI, 'circle');
      c2.setAttribute('cx', '22.5'); c2.setAttribute('cy', '14'); c2.setAttribute('r', '8.5');
      svg.append(c1, c2);
      crest.append(svg);
      const kicker = doc.createElement('div');
      kicker.className = 'cl-curtain-kicker';
      kicker.textContent = 'Thiệp Mời Cưới';
      const title = doc.createElement('div');
      title.className = 'cl-curtain-title';
      title.textContent = coupleHeading || 'Save The Date';
      const cta = doc.createElement('span');
      cta.className = 'cl-curtain-cta';
      cta.textContent = 'Chạm để mở thiệp';
      badge.addEventListener('keydown', (ev: KeyboardEvent) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          badge.click();
        }
      });
      badge.append(crest, kicker, title, cta);
      emblem.append(badge);
      curtainContainer.append(emblem);
    }
  }

  // Protect cover/above-the-fold layers on templates WITHOUT a fullscreen opening overlay so initial paint
  // does not flash to opacity:0 when iframe onLoad runs, while leaving curtain/door-gated heroes ready to animate after click.
  const coverIds = slug === 'thiep-cuoi-44'
    ? ['tOyavd5ccU', 'sDWBwnt-dP', 'dlerpDjJNE', 'DlZvF0QJ6C', 'jYeSlbfrAb', 'jHNKbtDtTs', 'uNAvnXCWU6', '6q4meqWtlk']
    : slug === 'thiep-cuoi-42'
      ? ['Q0QXN8NnYV', 'T_GUXbKvJQ', 'gGIGEA6OsO', 'h3Pzqu3N04', 'jEwFwxPy6x', 'kwkIyNdroq', 'qwGJp4zhBD', 'rP4afTQMIg']
      : [];
  const staticCoverSelectors = coverIds.map(id => `[data-node-id="${id}"] [data-transition-key]`);
  for (const sel of staticCoverSelectors) {
    const layer = doc.querySelector<HTMLElement>(sel);
    if (!layer || layer.dataset.clHeroAnimating === 'true') continue;
    layer.dataset.clStaticCover = 'true';
    layer.classList.add('is-revealed');
    layer.style.setProperty('transition', 'none', 'important');
    layer.style.setProperty('opacity', '1', 'important');
    layer.style.setProperty('transform', 'none', 'important');
    layer.style.setProperty('filter', 'none', 'important');
  }
  const pageContainer = doc.getElementById('root-page-container');
  const rootWidth = pageContainer ? parseFloat(pageContainer.style.width || '') || pageContainer.getBoundingClientRect().width : 500;
  const coverFoldLimit = ['thiep-cuoi-65', 'thiep-cuoi-86', 'thiep-cuoi-160', 'thiep-cuoi-93'].includes(slug)
    ? 1320
    : rootWidth > 0 && rootWidth < 360 ? 360 : 620;
  const excludedCoverAncestor =
    '.slr-root, .ip-opening-container, .animated-image-overlay, .animated-background, .animated-image-container, .photobooth-opening, .opening-envelope-splash, .card-opening-overlay, .card-opening-container, .canvas-sliding-door, .canvas-sliding-door--overlay, .envelope-container';
  if (!hasFullscreenOpening) {
    doc.querySelectorAll<HTMLElement>('#root-page-container [data-node-id]').forEach(outer => {
      if (outer.style.position !== 'absolute') return;
      if (outer.closest('[data-cl-dirty]')) return;
      const top = parseFloat(outer.style.top || '');
      if (!Number.isFinite(top) || top >= coverFoldLimit) return;
      if (outer.closest(excludedCoverAncestor)) return;
      // Leave thiep-cuoi-31 hero lower elements free to replay & animate smoothly while keeping cover crisp.
      const layers = outer.querySelectorAll<HTMLElement>('[data-transition-key]');
      if (layers.length > 0) {
        layers.forEach(layer => {
          if (layer.dataset.clStaticCover === 'true') return;
          layer.dataset.clStaticCover = 'true';
          layer.classList.add('is-revealed');
          layer.style.setProperty('transition', 'none', 'important');
          layer.style.setProperty('opacity', '1', 'important');
          layer.style.setProperty('transform', 'none', 'important');
          layer.style.setProperty('filter', 'none', 'important');
        });
      } else if (outer.dataset.clStaticCover !== 'true') {
        outer.dataset.clStaticCover = 'true';
        outer.classList.add('is-revealed');
        outer.style.setProperty('transition', 'none', 'important');
        outer.style.setProperty('opacity', '1', 'important');
        outer.style.setProperty('filter', 'none', 'important');
      }
    });
  }
  // Global TextBox whiteSpace normalization for standalone previews when HTML tags (<br>/<div>/<p>) carry source newlines.
  doc.querySelectorAll<HTMLElement>('#root-page-container [data-node-id] [contenteditable]').forEach(ed => {
    const outer = ed.closest<HTMLElement>('[data-node-id]');
    if (!outer || ed.closest('[data-cl-dirty]')) return;
    if (ed.querySelector('br, div, p')) {
      ed.style.whiteSpace = 'normal';
    }
  });
  // Global .calendar .template-two alignment & legibility fix (CL-031, CL-020).
  if (doc.querySelector('.calendar .template-two') && !doc.getElementById('cl-calendar-template-two-fix')) {
    const calStyle = doc.createElement('style');
    calStyle.id = 'cl-calendar-template-two-fix';
    calStyle.textContent = `
      .calendar .template-two .two-date {
        color: #2b2121 !important;
        font-weight: 500 !important;
      }
      .calendar .template-two .two-date .shadow {
        top: 1.5% !important;
        left: 0 !important;
        width: 100% !important;
        height: 14.5% !important;
        border-radius: 999px !important;
        z-index: 1 !important;
        opacity: 1 !important;
      }
      .calendar .template-two .two-date > .body-week {
        color: #ffffff !important;
        font-weight: 700 !important;
        z-index: 10 !important;
        position: relative !important;
        text-shadow: none !important;
      }
      .calendar .template-two .two-date > div > div {
        position: relative;
        z-index: 2;
      }
      .calendar .template-two .two-date .colorF {
        color: #ffffff !important;
        font-weight: 700 !important;
        position: relative !important;
        z-index: 4 !important;
      }
      .calendar .template-two img.heart-date {
        z-index: 3 !important;
      }
    `;
    doc.head.append(calStyle);
  }
  // Helper for concise self-contained node style updates (no external closures).
  const tuneNode = (
    id: string,
    cfg: {
      top?: string; left?: string; width?: string; height?: string; zIndex?: string;
      display?: string; opacity?: string; overflow?: string;
      fontSize?: string; lineHeight?: string; color?: string; textAlign?: string;
      textShadow?: string; whiteSpace?: string; stripLeadingBr?: boolean;
    }
  ) => {
    const outer = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
    if (!outer || outer.hasAttribute('data-cl-dirty')) return;
    if (cfg.display) outer.style.setProperty('display', cfg.display, 'important');
    if (cfg.top) outer.style.setProperty('top', cfg.top, 'important');
    if (cfg.left) outer.style.setProperty('left', cfg.left, 'important');
    if (cfg.width) outer.style.setProperty('width', cfg.width, 'important');
    if (cfg.height) outer.style.setProperty('height', cfg.height, 'important');
    if (cfg.zIndex) outer.style.setProperty('z-index', cfg.zIndex, 'important');
    if (cfg.overflow) outer.style.setProperty('overflow', cfg.overflow, 'important');
    if (cfg.opacity) {
      outer.style.setProperty('opacity', cfg.opacity, 'important');
      const inner = outer.querySelector<HTMLElement>('[data-transition-key] > div');
      if (inner) inner.style.setProperty('opacity', cfg.opacity, 'important');
    }
    const ed = outer.querySelector<HTMLElement>('[contenteditable]');
    if (ed) {
      if (cfg.stripLeadingBr && ed.firstChild?.nodeName === 'BR') {
        ed.removeChild(ed.firstChild);
      }
      if (cfg.overflow) ed.style.setProperty('overflow', cfg.overflow, 'important');
      if (cfg.whiteSpace) ed.style.setProperty('white-space', cfg.whiteSpace, 'important');
      if (cfg.fontSize) ed.style.setProperty('font-size', cfg.fontSize, 'important');
      if (cfg.lineHeight) ed.style.setProperty('line-height', cfg.lineHeight, 'important');
      if (cfg.textAlign) ed.style.setProperty('text-align', cfg.textAlign, 'important');
      if (cfg.textShadow) {
        ed.style.setProperty('text-shadow', cfg.textShadow, 'important');
      }
      if (cfg.color) {
        outer.removeAttribute('data-cl-sharp');
        outer.removeAttribute('data-cl-sharp-bold');
        if (!cfg.textShadow) ed.style.setProperty('text-shadow', 'none', 'important');
        ed.style.setProperty('color', cfg.color, 'important');
        ed.querySelectorAll<HTMLElement>('*').forEach(ch => ch.style.setProperty('color', cfg.color!, 'important'));
      }
    }
  };

  if (slug === 'thiep-cuoi-65') {
    let nodes: Record<string, { type?: { resolvedName?: string }; props?: Record<string, unknown> }> = {};
    try { nodes = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}').nodes || {}; } catch { /* Older archive. */ }
    for (const [id, node] of Object.entries(nodes)) {
      if (node.type?.resolvedName === 'TextBox' && node.props?.color === '#BAA86A') {
        tuneNode(id, { color: '#796124', textShadow: 'none' });
      }
    }
    // Hide stray decorative stickers that overlap content/photos
    for (const id of ['cpck84Jx46', '4rlRU7ttI1', 'Ak4F8RVy45', 'gZ1BZmqnnS']) {
      const el = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
      if (el && !el.closest('[data-cl-dirty]')) {
        el.style.setProperty('display', 'none', 'important');
      }
    }
  }

  if (slug === 'thiep-cuoi-105') {
    // Insert a reading interval after the collage. Moving the following group
    // from source coordinates keeps repeated preparation idempotent.
    let source: { nodes?: Record<string, { props?: Record<string, unknown> }>; canvas?: { height?: number } } = {};
    try { source = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}'); } catch { /* Older archive. */ }
    const following = Object.entries(source.nodes || {}).filter(([, node]) => Number(node.props?.top) >= 5220);
    const ids = ['_UUqTsPnsK', ...following.map(([id]) => id)];
    if (!ids.some(id => doc.querySelector(`[data-node-id="${id}"]`)?.closest('[data-cl-dirty]'))) {
      tuneNode('_UUqTsPnsK', { top: '5310px', left: '20px', width: '460px', height: 'auto', fontSize: '18px', lineHeight: '1.4', textAlign: 'center' });
      for (const [id, node] of following) {
        let layout = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
        // Map/phone node ids belong to their transition child, while position
        // belongs to an unlabelled absolute ancestor.
        while (layout && layout.id !== 'root-page-container' && layout.style.position !== 'absolute') layout = layout.parentElement;
        if (layout && layout.id !== 'root-page-container') {
          layout.dataset.cl105LayoutNode = id;
          layout.style.setProperty('top', `${Number(node.props?.top) + 220}px`, 'important');
        }
      }
      let flowStyle = doc.getElementById('cl105-reading-interval');
      if (!flowStyle) { flowStyle = doc.createElement('style'); flowStyle.id = 'cl105-reading-interval'; doc.head.append(flowStyle); }
      flowStyle.textContent = following.map(([id, node]) => `[data-cl105-layout-node="${id}"]:not([data-cl-dirty]){top:${Number(node.props?.top) + 220}px!important}`).join('\n');
      const root = doc.getElementById('root-page-container');
      if (root) {
        root.dataset.cl105OriginalHeight ||= root.style.height;
        root.style.height = `${(source.canvas?.height || parseFloat(root.dataset.cl105OriginalHeight || '0')) + 220}px`;
      }
    } else doc.getElementById('cl105-reading-interval')?.remove();
  }

  if (slug === 'thiep-cuoi-117' || slug === 'thiep-cuoi-147') {
    // The original white footer copy crosses the pale portrait background.
    const footerIds = slug === 'thiep-cuoi-117'
      ? ['rjCZL_9vmf', 'Z3Lpk0DCqV'] : ['L2gfwaqASI', 'XRa6m9SnU_'];
    for (const id of footerIds) {
      tuneNode(id, { color: '#4e101c', textShadow: 'none' });
      const editable = doc.querySelector<HTMLElement>(`[data-node-id="${id}"] [contenteditable]`);
      if (editable && !editable.closest('[data-cl-dirty]')) {
        editable.style.setProperty('background', 'rgba(255,248,237,.9)', 'important');
        editable.style.setProperty('border-radius', '6px', 'important');
      }
    }
  }

  const alignCalendarDate = (id: string) => {
    const outer = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
    if (!outer || outer.hasAttribute('data-cl-dirty')) return;
    let nodes: Record<string, { type?: { resolvedName?: string }; props?: Record<string, unknown> }> = {};
    try { nodes = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}').nodes || {}; } catch { return; }
    const countdown = Object.values(nodes).find(node => node.type?.resolvedName === 'PluginCountDown');
    const selected = String(countdown?.props?.selectedDate || '');
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(selected);
    if (!match) return;
    const [, year, month, day] = match.map(Number);
    const calendar = outer.querySelector<HTMLElement>('.calendar');
    const grid = calendar?.querySelector<HTMLElement>('.one-body, .two-date');
    if (!calendar || !grid || calendar.dataset.clAlignedDate === selected) return;
    const heart = grid.querySelector<HTMLImageElement>('.heart-date')?.cloneNode(true);
    const weekdays = Array.from(grid.children).filter(el => el.classList.contains('body-week'));
    const extras = Array.from(grid.children).filter(el => el.classList.contains('shadow') || el.classList.contains('body-year'));
    if (weekdays.length !== 7) return;
    const cells: HTMLElement[] = [];
    const offset = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const days = new Date(year, month, 0).getDate();
    for (let index = 0; index < offset + days; index++) {
      const cell = doc.createElement('div');
      const number = doc.createElement('div');
      if (index < offset) cell.className = 'empty';
      else {
        const value = index - offset + 1;
        number.textContent = String(value);
        if (value === day) {
          number.className = 'colorF';
          if (heart) cell.append(heart.cloneNode(true));
        }
      }
      cell.append(number); cells.push(cell);
    }
    grid.replaceChildren(...weekdays, ...cells, ...extras);
    const oneHeading = calendar.querySelector('.one-head');
    if (oneHeading) oneHeading.textContent = `${month}.${year}`;
    const twoHeading = calendar.querySelector('.two-head');
    if (twoHeading?.children.length === 2) {
      twoHeading.children[0].textContent = String(month);
      twoHeading.children[1].textContent = String(year);
    }
    calendar.dataset.clAlignedDate = selected;
    calendar.setAttribute('aria-label', `Lịch tháng ${month} năm ${year}, ngày cưới ${day}`);
  };

  if (slug === 'thiep-cuoi-99') alignCalendarDate('oqA4_Sd6Pk');

  if (slug === 'thiep-cuoi-105') {
    alignCalendarDate('wSkPuWHVst');
    // Remove pale-green washes, box overlays, and stray slash marks
    const greenOverlayIds = [
      '0-gLsWEr_B', 'BYXwoZGo2l', 'G1yjx3kzrZ', 'GHq6KhoeIl', 'J8Dqhasj5g',
      'Owks7jryq6', 'QWnF99Y2yR', 'V-kot7OhXO', '_wu2G-KeED',
      'wK5pj3c2Tj', '1TDuiK0MUI', '-z9Q_kKij8', 'AyH0AMx9lE', 'wBAPoLuzxa',
      'HYwh8irNH4', '6cNy88JjCt', 'RVncJmKFm8', 'sirOn-pbae',
      'jQ2vHgvPDT', 'l7SjB7VToA', 'nI8XA_KENG', 'tYVzghmP2D',
    ];
    for (const id of greenOverlayIds) {
      const overlay = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
      if (overlay && !overlay.closest('[data-cl-dirty]')) {
        overlay.style.setProperty('display', 'none', 'important');
      }
    }
    const lockStaticVisible = (el: HTMLElement | null) => {
      if (!el) return;
      el.dataset.clStaticCover = 'true';
      el.classList.add('is-revealed');
      el.style.setProperty('opacity', '1', 'important');
      el.style.setProperty('visibility', 'visible', 'important');
      el.style.setProperty('transform', 'none', 'important');
      el.style.setProperty('transition', 'none', 'important');
    };
    // Uniformly align timeline icons with their corresponding labels
    const timelineIcons = [
      ['aNrU4FfbYG', '6340px'],
      ['sdpPG_Y1Kn', '6440px'],
      ['1pOJTj0ll2', '6540px'],
      ['rAfn94HnXA', '6640px'],
    ] as const;
    for (const [id, top] of timelineIcons) {
      const icon = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
      if (!icon || icon.closest('[data-cl-dirty]')) continue;
      tuneNode(id, { left: '124px', top, width: '78px', height: '56px', zIndex: '71', opacity: '1' });
      lockStaticVisible(icon);
      lockStaticVisible(icon.querySelector<HTMLElement>('[data-transition-key]'));
      icon.querySelectorAll<HTMLElement>('.photo-component, .photo-bg-wrap, img').forEach(child => {
        child.style.setProperty('width', '100%', 'important');
        child.style.setProperty('height', '100%', 'important');
        child.style.setProperty('opacity', '1', 'important');
        if (child.tagName === 'IMG') child.style.setProperty('object-fit', 'contain', 'important');
      });
    }
    // Timeline labels: uniform geometry, static visibility, transparent serif typography
    const timelineLabels = [
      ['0hXPQPqQ7h', '6345px'],
      ['C7SnOFBn8U', '6445px'],
      ['FPUljmXcga', '6545px'],
      ['MS1WecbpnD', '6645px'],
    ] as const;
    for (const [id, top] of timelineLabels) {
      const label = doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
      if (!label || label.closest('[data-cl-dirty]')) continue;
      tuneNode(id, {
        left: '294px', top, width: '122px', height: '46px',
        fontSize: '17px', lineHeight: '1.3', textAlign: 'center', zIndex: '72', opacity: '1',
      });
      lockStaticVisible(label);
      lockStaticVisible(label.querySelector<HTMLElement>('[data-transition-key]'));
      const text = label.querySelector<HTMLElement>('[contenteditable]');
      if (text) {
        text.style.setProperty('background-color', 'transparent', 'important');
        text.style.setProperty('padding', '0px', 'important');
        text.style.setProperty('border-radius', '0px', 'important');
        text.style.setProperty('box-sizing', 'border-box', 'important');
        text.style.setProperty('color', '#34452d', 'important');
        text.style.setProperty('text-shadow', 'none', 'important');
        text.style.setProperty('font-family', '"Times New Roman", "PlayfairDisplay", serif', 'important');
        text.style.setProperty('font-weight', '600', 'important');
        text.style.setProperty('text-align', 'center', 'important');
        text.querySelectorAll<HTMLElement>('*').forEach(ch => {
          ch.style.setProperty('text-align', 'center', 'important');
          ch.style.setProperty('color', '#34452d', 'important');
        });
      }
    }
  }

  if (slug === 'thiep-cuoi-93') {
    // Keep the full portrait's 2:3 aspect ratio while reserving a separate
    // band for the countdown before the ceremony heading.
    tuneNode('of1df0zma8', { left: '50px', width: '400px', height: '600px' });
  }

  if (slug === 'thiep-cuoi-108') {
    const welcome = doc.querySelector<HTMLElement>('[data-node-id="IKZ3t4W9cF"]');
    const editable = welcome?.querySelector<HTMLElement>('[contenteditable]');
    if (editable && !welcome?.hasAttribute('data-cl-dirty')) {
      // Hard spaces pushed the second line into the next photo. Keep both
      // lines in the authored gap between the two photographs.
      editable.innerHTML = 'Welcome To Our<br>Wedding';
      tuneNode('IKZ3t4W9cF', {
        top: '1485px', left: '10px', width: '480px', fontSize: '40px',
        lineHeight: '1.1', textAlign: 'center', whiteSpace: 'normal',
      });
    }
  }

  if (slug === 'thiep-cuoi-82') {
    const welcome = doc.querySelector<HTMLElement>('[data-node-id="INGmLzgRSy"]');
    const editable = welcome?.querySelector<HTMLElement>('[contenteditable]');
    if (editable && !welcome?.hasAttribute('data-cl-dirty')) {
      editable.innerHTML = editable.innerHTML.replace(/wellcome/gi, 'Welcome');
    }
    const date = doc.querySelector<HTMLElement>('[data-node-id="AA7Ex_irNF"]');
    const dateText = date?.querySelector<HTMLElement>('[contenteditable]');
    if (dateText && !date?.hasAttribute('data-cl-dirty')) {
      dateText.innerHTML = dateText.innerHTML.replace(/tháng(?=\d)/gi, 'tháng ');
    }
  }

  if (slug === 'thiep-cuoi-23') {
    const rsvp = doc.querySelector<HTMLElement>('[data-node-id="5FgShL9Np_"]');
    if (rsvp && !rsvp.hasAttribute('data-cl-dirty')) {
      rsvp.style.setProperty('left', '12px', 'important');
      rsvp.style.setProperty('width', '191px', 'important');
      rsvp.style.setProperty('top', '2776px', 'important');
      rsvp.style.setProperty('height', 'auto', 'important');
      rsvp.style.setProperty('z-index', '38', 'important');
      if (!doc.getElementById('cl-c23-rsvp-fit')) {
        const st = doc.createElement('style');
        st.id = 'cl-c23-rsvp-fit';
        st.textContent = `
          [data-node-id="5FgShL9Np_"] > div > div {
            min-width: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            box-sizing: border-box !important;
          }
          [data-node-id="5FgShL9Np_"] form,
          [data-node-id="5FgShL9Np_"] [data-transition-key] > div > div {
            padding: 8px 10px !important;
            box-sizing: border-box !important;
          }
          [data-node-id="5FgShL9Np_"] h1,
          [data-node-id="5FgShL9Np_"] h2,
          [data-node-id="5FgShL9Np_"] h3,
          [data-node-id="5FgShL9Np_"] .text-base,
          [data-node-id="5FgShL9Np_"] .text-lg {
            font-size: 9.5px !important;
            line-height: 1.25 !important;
            margin-bottom: 6px !important;
          }
          [data-node-id="5FgShL9Np_"] label,
          [data-node-id="5FgShL9Np_"] span,
          [data-node-id="5FgShL9Np_"] p {
            font-size: 7.5px !important;
            line-height: 1.3 !important;
          }
          [data-node-id="5FgShL9Np_"] input[type="text"],
          [data-node-id="5FgShL9Np_"] textarea,
          [data-node-id="5FgShL9Np_"] select {
            height: 20px !important;
            min-height: 20px !important;
            padding: 2px 6px !important;
            font-size: 7.5px !important;
          }
          [data-node-id="5FgShL9Np_"] input[type="radio"] {
            width: 10px !important;
            height: 10px !important;
          }
          [data-node-id="5FgShL9Np_"] button[type="submit"],
          [data-node-id="5FgShL9Np_"] button {
            height: 22px !important;
            min-height: 22px !important;
            padding: 2px 8px !important;
            font-size: 8px !important;
            margin-top: 4px !important;
          }
          [data-node-id="5FgShL9Np_"] .space-y-4 > * + *,
          [data-node-id="5FgShL9Np_"] .space-y-3 > * + * {
            margin-top: 5px !important;
          }
        `;
        doc.head.append(st);
      }
    }
    tuneNode('5HfYBGdflM', { top: '2958px', left: '6px', width: '203px', zIndex: '39', lineHeight: '1.45' });
    tuneNode('o871RElSj8', { top: '3048px' });
    tuneNode('FNgrJlYyB0', { top: '3106px' });
  } else if (slug === 'thiep-cuoi-11') {
    tuneNode('COIXaFVC2U', { left: '16px', width: '234px', zIndex: '8', textAlign: 'left' });
    tuneNode('tJ-9N-21hR', { top: '6792px', zIndex: '10' });
    tuneNode('fUIhhNOXa5', { zIndex: '15' });
    tuneNode('16HrL5y9qg', { zIndex: '2' });
  } else if (slug === 'thiep-cuoi-30') {
    tuneNode('0-lm8TUz-f', { top: '3536px', zIndex: '6', color: '#6b5e50' });
    tuneNode('jr_T7b84Mk', { top: '3578px' });
  } else if (slug === 'thiep-cuoi-12') {
    tuneNode('o_1eCpiveS', { left: '306px', width: '112px' });
    tuneNode('fCvsfkhwPc', { opacity: '0.94' });
  } else if (slug === 'thiep-cuoi-4') {
    for (const roseId of ['me6yYxFzh-', 'C4JKLxymok', 'S0MImB76UJ', 'BdOBLoYFEI', 'hNKFzIzEbm', '-78FcfDaS7']) {
      tuneNode(roseId, { color: '#a64d4d' });
    }
  } else if (slug === 'thiep-cuoi-41') {
    tuneNode('QNPOSdoxQV', { top: '1136px', left: '170px', width: '160px', height: 'auto', overflow: 'visible', lineHeight: '1.25', zIndex: '4' });
    tuneNode('3ViMNs46Yr', { top: '1164px', left: '14px', width: '148px', height: 'auto', overflow: 'visible', lineHeight: '1.3', fontSize: '28px' });
    tuneNode('1HwzpQFSkg', { top: '1164px', left: '338px', width: '148px', height: 'auto', overflow: 'visible', lineHeight: '1.3', fontSize: '28px' });
    tuneNode('EvB4nAmg5P', { top: '1252px', height: 'auto', overflow: 'visible', zIndex: '4' });
    tuneNode('idxpdmf0sX', { top: '1288px', height: 'auto', overflow: 'visible', zIndex: '4' });
    tuneNode('PW40HG03x-', { top: '1316px', height: 'auto', overflow: 'visible', lineHeight: '1.35', stripLeadingBr: true, zIndex: '4' });
    tuneNode('JFLej2mrlS', { top: '1384px', height: 'auto', overflow: 'visible', zIndex: '4' });
    tuneNode('cE-m8sQEzQ', { top: '3714px', left: '26px', width: '448px', height: 'auto', overflow: 'visible', fontSize: '18px', textAlign: 'center', lineHeight: '1.46', color: '#6b6b6b', zIndex: '4' });
    const poem41 = doc.querySelector<HTMLElement>('[data-node-id="cE-m8sQEzQ"]');
    if (poem41 && !poem41.hasAttribute('data-cl-dirty')) {
      const ed41 = poem41.querySelector<HTMLElement>('[contenteditable]');
      if (ed41 && ed41.innerHTML.includes('ắng đọng')) {
        ed41.innerHTML = ed41.innerHTML
          .replace(/(qua bốn mùa,\s*)l(<\/span>)/i, '$1$2')
          .replace(/(<span[^>]*>\s*)ắng đọng/i, '$1lắng đọng');
      }
    }
    tuneNode('AkHJ6zTISE', { top: '3876px', left: '46px', width: '408px', height: '72px', zIndex: '5' });
    const cd41 = doc.querySelector<HTMLElement>('[data-node-id="AkHJ6zTISE"]');
    if (cd41 && !cd41.hasAttribute('data-cl-dirty')) {
      const cdBox = cd41.querySelector<HTMLElement>('.countdown');
      if (cdBox) {
        cdBox.classList.remove('vertical');
        cdBox.classList.add('horizontal');
      }
      if (!doc.getElementById('cl-c41-countdown-polish')) {
        const st41 = doc.createElement('style');
        st41.id = 'cl-c41-countdown-polish';
        st41.textContent = `
          [data-node-id="AkHJ6zTISE"] .countdown {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 14px !important;
            width: 100% !important;
            height: 100% !important;
            background-color: transparent !important;
          }
          [data-node-id="AkHJ6zTISE"] .countdown > div {
            flex: 1 1 0 !important;
            max-width: 84px !important;
            height: 68px !important;
            margin: 0 !important;
            border-radius: 6px !important;
            background-color: #a92323 !important;
            color: #ffffff !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 2px !important;
            box-shadow: 0 3px 10px rgba(169, 35, 35, 0.22) !important;
          }
          [data-node-id="AkHJ6zTISE"] .countdown > div > div:first-child {
            font-size: 19px !important;
            font-weight: 700 !important;
            line-height: 1.15 !important;
          }
          [data-node-id="AkHJ6zTISE"] .countdown > div > div:last-child {
            font-size: 13px !important;
            line-height: 1.2 !important;
            opacity: 0.94 !important;
          }
        `;
        doc.head.append(st41);
      }
    }
    tuneNode('ExDWLXcyv5', { width: '256px', lineHeight: '1.55', zIndex: '5' });
    tuneNode('NKKWM6uHXO', { top: '7836px', lineHeight: '1.72', fontSize: '14.5px', zIndex: '10' });
  } else if (slug === 'thiep-cuoi-21') {
    for (const tid of ['dLOrvtaFLX', 'faWCtrVrfM', 'OSNgiA_PRR', 'PUiqEeLLZX', 'pzguLD21r3', 'qIG7PUJnVm', 'QzdK8XLF4b', 'XXE8G5H2FS', 'rqPCUL73mF', '3amSQ1moN5']) {
      tuneNode(tid, { zIndex: '22' });
    }
    tuneNode('pCCVUyJdao', { zIndex: '12' });
    tuneNode('3aeEd8GOHd', { top: '2218px', left: '4px', width: '76px', height: '78px', zIndex: '10' });
    tuneNode('faWCtrVrfM', { top: '2170px', left: '88px', width: '330px', zIndex: '22' });
    tuneNode('pzguLD21r3', { left: '96px', width: '266px', zIndex: '22' });
    tuneNode('qIG7PUJnVm', { top: '3714px', zIndex: '22' });
  } else if (slug === 'thiep-cuoi-14') {
    tuneNode('kFLdq9Geby', { top: '654px', zIndex: '88', color: '#6b5848' });
    tuneNode('4ZffkAWwjM', { zIndex: '88', color: '#3f3126' });
    tuneNode('SGrhJTolzD', { top: '4792px', left: '36px', width: '428px', height: 'auto', overflow: 'visible', textAlign: 'center', lineHeight: '1.42', zIndex: '51' });
    const en14 = doc.querySelector<HTMLElement>('[data-node-id="SGrhJTolzD"]');
    if (en14 && !en14.hasAttribute('data-cl-dirty')) {
      const edEn14 = en14.querySelector<HTMLElement>('[contenteditable]');
      if (edEn14 && edEn14.innerHTML.includes('with you.</span>y')) {
        edEn14.innerHTML = edEn14.innerHTML.replace('with you.</span>y', 'with you.</span>');
      }
    }
    tuneNode('t2RvsxEB6l', { top: '4882px', left: '36px', width: '428px', textAlign: 'center', color: '#4a3b30', zIndex: '54' });
    const loveTop14 = doc.querySelector<HTMLElement>('[data-node-id="t2RvsxEB6l"]');
    if (loveTop14 && !loveTop14.hasAttribute('data-cl-dirty')) {
      const edTop14 = loveTop14.querySelector<HTMLElement>('[contenteditable]');
      if (edTop14 && /Anh yêu em(?:\s|&nbsp;)+Anh biết mà/i.test(edTop14.innerHTML)) {
        edTop14.innerHTML = 'Anh yêu em — Anh biết mà';
      }
    }
    tuneNode('oMnqoob6U2', { top: '4922px', left: '36px', width: '428px', height: 'auto', overflow: 'visible', textAlign: 'center', lineHeight: '1.58', color: '#3f3126', zIndex: '55' });
    const poemMid14 = doc.querySelector<HTMLElement>('[data-node-id="oMnqoob6U2"]');
    if (poemMid14 && !poemMid14.hasAttribute('data-cl-dirty')) {
      const flexMid14 = poemMid14.querySelector<HTMLElement>('[data-transition-key] > div');
      if (flexMid14) flexMid14.style.setProperty('justify-content', 'center', 'important');
      const edMid14 = poemMid14.querySelector<HTMLElement>('[contenteditable]');
      if (edMid14) {
        const firstDiv = edMid14.firstElementChild;
        if (firstDiv && firstDiv.tagName === 'DIV' && firstDiv.textContent?.trim() === '/') {
          firstDiv.textContent = '/';
        }
        if (edMid14.innerHTML.includes('Cùng nhau nương tựa, cùng nhau gìn giữ')) {
          edMid14.innerHTML = edMid14.innerHTML.replace(
            'Cùng nhau nương tựa, cùng nhau gìn giữ',
            'Cùng nhau nương tựa,<br>cùng nhau gìn giữ'
          );
        }
      }
    }
    tuneNode('_q-tp6gcks', { top: '5504px', left: '286px', width: '196px', fontSize: '19px', lineHeight: '1.38', textAlign: 'center', color: '#4a3b30', zIndex: '85' });
    const love14 = doc.querySelector<HTMLElement>('[data-node-id="_q-tp6gcks"]');
    if (love14 && !love14.hasAttribute('data-cl-dirty')) {
      const ed14 = love14.querySelector<HTMLElement>('[contenteditable]');
      if (ed14 && /Anh yêu em(?:\s|&nbsp;)+Anh biết mà/i.test(ed14.innerHTML)) {
        ed14.innerHTML = 'Anh yêu em<br>Anh biết mà';
      }
    }
    tuneNode('EgYPeysvFD', { top: '8456px', left: '42px', width: '416px', lineHeight: '1.42', zIndex: '88' });
    tuneNode('-tO403yixv', { top: '8812px', width: '76px', height: '76px', zIndex: '75' });
  } else if (slug === 'thiep-cuoi-10') {
    tuneNode('N4k4bH1Pms', { left: '61px', top: '1720px', zIndex: '6' });
    tuneNode('BFqJqd08hy', { left: '84px', width: '108px', top: '1723px', fontSize: '17.5px', whiteSpace: 'nowrap', textAlign: 'center', zIndex: '6' });
    tuneNode('bsT8vQdCS3', { left: '308px', top: '1720px', zIndex: '6' });
    tuneNode('JHg6wqiO7F', { left: '330px', width: '108px', top: '1723px', fontSize: '17.5px', whiteSpace: 'nowrap', textAlign: 'center', zIndex: '6' });
    tuneNode('DIqzBHdDXB', { zIndex: '6' });
  } else if (slug === 'thiep-cuoi-31') {
    tuneNode('Tf2ZidyUhx', { left: '216px', width: '218px', fontSize: '17.5px', whiteSpace: 'nowrap' });
  } else if (slug === 'thiep-cuoi-3') {
    tuneNode('2tUx7iUM3B', { top: '2990px', zIndex: '6' });
  } else if (slug === 'thiep-cuoi-15') {
    tuneNode('VwW0owVo9t', { top: '12px', left: '16px', width: '408px', height: '58px' });
    tuneNode('Va3I9-NE6q', { top: '86px' });
    tuneNode('05sGp3w38c', { top: '132px', zIndex: '5' });
    tuneNode('iwxnB5RgXM', { top: '174px' });
    tuneNode('4QQU2zVDtK', { left: '302px', width: '178px', top: '5176px', textAlign: 'left' });
    tuneNode('2z9f2ymf82', { left: '302px', width: '178px', top: '5216px', lineHeight: '1.45', textAlign: 'left' });
    tuneNode('31aGZEllKW', { textShadow: '0 1px 3px rgba(0, 0, 0, 0.58)' });
    tuneNode('H_ua4ZAR6n', { top: '4922px', zIndex: '8', textShadow: '0 1px 3px rgba(0, 0, 0, 0.58)' });
    tuneNode('nJtGQ_uiO5', { top: '4960px', zIndex: '9', textShadow: '0 1px 3px rgba(0, 0, 0, 0.58)' });
    tuneNode('GlXZ9LS4wA', { top: '4992px', zIndex: '8', textShadow: '0 1px 3px rgba(0, 0, 0, 0.58)' });
    tuneNode('BtQr6Cxltb', { top: '5764px', fontSize: '21px', lineHeight: '1.42', zIndex: '18' });
    tuneNode('cZqQKFreR4', { top: '6158px' });
    const cal15 = doc.querySelector<HTMLElement>('[data-node-id="Eajom7rRlW"]');
    if (cal15 && !cal15.hasAttribute('data-cl-dirty')) {
      cal15.style.setProperty('opacity', '1', 'important');
      const inner = cal15.querySelector<HTMLElement>('[data-transition-key] > div');
      if (inner) inner.style.setProperty('opacity', '1', 'important');
      if (!doc.getElementById('cl-c15-calendar-polish')) {
        const st15 = doc.createElement('style');
        st15.id = 'cl-c15-calendar-polish';
        st15.textContent = `
          [data-node-id="Eajom7rRlW"] .template-one .one-back {
            background-color: rgba(255, 255, 255, 0.94) !important;
            border-radius: 10px !important;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12) !important;
          }
          [data-node-id="Eajom7rRlW"] .template-one .one-head {
            color: #ffffff !important;
            font-weight: 700 !important;
          }
          [data-node-id="Eajom7rRlW"] .template-one .one-body {
            color: #1f1f1f !important;
            font-weight: 600 !important;
          }
          [data-node-id="Eajom7rRlW"] .template-one .body-week {
            color: #4a1c52 !important;
            font-weight: 700 !important;
          }
          [data-node-id="Eajom7rRlW"] .template-one .body-year {
            opacity: 0.12 !important;
            color: #8c3796 !important;
          }
          [data-node-id="Eajom7rRlW"] .template-one .colorF {
            color: #ffffff !important;
            font-weight: 700 !important;
            position: relative !important;
            z-index: 4 !important;
          }
        `;
        doc.head.append(st15);
      }
    }
  } else if (slug === 'thiep-cuoi-18') {
    const cal18 = doc.querySelector<HTMLElement>('[data-node-id="f6ZwczMyi0"]');
    if (cal18 && !cal18.hasAttribute('data-cl-dirty')) {
      cal18.style.setProperty('opacity', '1', 'important');
      cal18.style.setProperty('z-index', '6', 'important');
      const inner18 = cal18.querySelector<HTMLElement>('[data-transition-key] > div');
      if (inner18) {
        inner18.style.setProperty('opacity', '1', 'important');
        inner18.style.setProperty('background-color', 'rgba(255, 248, 246, 0.88)', 'important');
        inner18.style.setProperty('border-radius', '12px', 'important');
        inner18.style.setProperty('box-shadow', '0 8px 24px rgba(72, 10, 10, 0.22)', 'important');
        inner18.style.setProperty('padding', '10px 8px', 'important');
      }
      if (!doc.getElementById('cl-c18-calendar-polish')) {
        const st18 = doc.createElement('style');
        st18.id = 'cl-c18-calendar-polish';
        st18.textContent = `
          [data-node-id="f6ZwczMyi0"] .calendar,
          [data-node-id="f6ZwczMyi0"] .template-three {
            opacity: 1 !important;
            color: #7d1410 !important;
          }
          [data-node-id="f6ZwczMyi0"] .template-three > div > div {
            color: #7d1410 !important;
            font-weight: 600 !important;
          }
          [data-node-id="f6ZwczMyi0"] .template-three .heart-date {
            opacity: 1 !important;
            filter: saturate(1.2) contrast(1.08) !important;
          }
          [data-node-id="f6ZwczMyi0"] .template-three .colorF {
            color: #ffffff !important;
            font-weight: 700 !important;
            position: relative !important;
            z-index: 4 !important;
          }
        `;
        doc.head.append(st18);
      }
    }
  } else if (slug === 'thiep-cuoi-20') {
    tuneNode('NnmxfGZBHy', { left: '172px', width: '214px', fontSize: '22px' });
    tuneNode('U_pLh_vNY8', { left: '22px', width: '198px', textAlign: 'right', zIndex: '20' });
    tuneNode('pfRakCi-8s', { left: '278px', width: '200px', textAlign: 'left', zIndex: '20' });
    tuneNode('1LFw8GbpBB', { left: '396px', width: '88px', textAlign: 'center', lineHeight: '1.55', zIndex: '30' });
  } else if (slug === 'thiep-cuoi-50') {
    tuneNode('I2vRY9XMgQ', { display: 'none' });
    tuneNode('VQfTrP_maO', { left: '14px', width: '206px', fontSize: '13.5px', lineHeight: '1.45' });
    tuneNode('DCBsHX31Ef', { left: '280px', width: '206px', fontSize: '13.5px', lineHeight: '1.45' });
    tuneNode('Y-X8HtrdIY', { top: '1004px' });
    tuneNode('ZWvey_snca', { top: '1004px' });
    tuneNode('KqR0eBzVnR', { top: '202px' });
    tuneNode('YJmz7VZbgJ', { top: '264px', zIndex: '25' });
    tuneNode('UM6FitQ6-b', { top: '314px' });
  } else if (slug === 'thiep-cuoi-81') {
    tuneNode('fhwNWK_E2p', { display: 'none' });
  } else if (slug === 'thiep-cuoi-33') {
    tuneNode('qdvLGIFlmz', { left: '72px', width: '368px' });
    tuneNode('5ExluwQ_Id', { left: '34px', width: '306px' });
    tuneNode('0nA1EaFn0c', { left: '348px', width: '66px' });
    tuneNode('jE2njJZ9EB', { left: '352px', width: '64px' });
    tuneNode('i9g2oWXtbT', { left: '350px', width: '66px', overflow: 'visible' });
    tuneNode('8Z_YZKVuyZ', { left: '350px', width: '66px', overflow: 'visible' });
    tuneNode('mfta5uBCwL', { left: '420px', width: '68px' });
    tuneNode('WrkkPQXDzF', { left: '424px', width: '62px' });
    tuneNode('GshYiRp3C4', { left: '422px', width: '66px', overflow: 'visible' });
    tuneNode('zloaf2TRzb', { left: '420px', width: '68px', overflow: 'visible' });
    const cal33 = doc.querySelector<HTMLElement>('[data-node-id="Ol53qeOFxL"]');
    if (cal33 && !cal33.hasAttribute('data-cl-dirty')) {
      cal33.style.setProperty('opacity', '1', 'important');
      cal33.style.setProperty('z-index', '8', 'important');
      if (!doc.getElementById('cl-c33-calendar-polish')) {
        const st33 = doc.createElement('style');
        st33.id = 'cl-c33-calendar-polish';
        st33.textContent = `
          [data-node-id="Ol53qeOFxL"] .calendar,
          [data-node-id="Ol53qeOFxL"] .template-two {
            opacity: 1 !important;
            background-color: rgba(255, 255, 255, 0.90) !important;
            border-radius: 10px !important;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14) !important;
          }
          [data-node-id="Ol53qeOFxL"] .template-two .two-date {
            color: #2b1c1c !important;
            font-weight: 600 !important;
          }
          [data-node-id="Ol53qeOFxL"] .template-two .two-head {
            color: #ba2727 !important;
            font-weight: 700 !important;
          }
        `;
        doc.head.append(st33);
      }
    }
  } else if (slug === 'thiep-cuoi-13') {
    const cal13 = doc.querySelector<HTMLElement>('[data-node-id="wn7NkNV5h9"]');
    if (cal13 && !cal13.hasAttribute('data-cl-dirty')) {
      cal13.style.setProperty('opacity', '1', 'important');
      cal13.style.setProperty('z-index', '6', 'important');
      const inner13 = cal13.querySelector<HTMLElement>('[data-transition-key] > div');
      if (inner13) inner13.style.setProperty('opacity', '1', 'important');
      if (!doc.getElementById('cl-c13-calendar-polish')) {
        const st13 = doc.createElement('style');
        st13.id = 'cl-c13-calendar-polish';
        st13.textContent = `
          [data-node-id="wn7NkNV5h9"] .template-one .one-back {
            background-color: rgba(255, 249, 234, 0.96) !important;
            border-radius: 10px !important;
            box-shadow: 0 6px 18px rgba(124, 71, 11, 0.14) !important;
          }
          [data-node-id="wn7NkNV5h9"] .template-one .one-head {
            background-color: #c98821 !important;
            color: #ffffff !important;
            font-weight: 700 !important;
          }
          [data-node-id="wn7NkNV5h9"] .template-one .body-week {
            color: #7c470b !important;
            font-weight: 700 !important;
          }
          [data-node-id="wn7NkNV5h9"] .template-one .one-body {
            color: #4a2a06 !important;
            font-weight: 600 !important;
          }
          [data-node-id="wn7NkNV5h9"] .template-one .body-year {
            opacity: 0.14 !important;
            color: #c98821 !important;
          }
          [data-node-id="wn7NkNV5h9"] .template-one .colorF {
            color: #ffffff !important;
            font-weight: 700 !important;
            position: relative !important;
            z-index: 4 !important;
          }
        `;
        doc.head.append(st13);
      }
    }
  } else if (slug === 'thiep-cuoi-32') {
    tuneNode('5QvIKu4Fep', { left: '12px', width: '176px', fontSize: '21px' });
    tuneNode('l3o1gJPeYR', { left: '186px', width: '24px' });
    tuneNode('yQsUXYIAQM', { left: '208px', width: '220px', fontSize: '18.5px', whiteSpace: 'nowrap' });
    tuneNode('ol7kVf2F4V', { left: '212px', width: '212px' });
    tuneNode('hGo3mUYM08', { top: '7172px', height: '398px', opacity: '0.92', zIndex: '4' });
    tuneNode('lUgL6H8J8-', { top: '7194px', zIndex: '6' });
    tuneNode('lIzcD16-jF', { top: '7276px', zIndex: '6' });
    if (!doc.getElementById('cl-c32-calendar-polish')) {
      const st32 = doc.createElement('style');
      st32.id = 'cl-c32-calendar-polish';
      st32.textContent = `
        [data-node-id="hGo3mUYM08"] .material-component,
        [data-node-id="hGo3mUYM08"] [data-cl-material-fill] {
          background-color: rgba(255, 250, 246, 0.92) !important;
          border-radius: 12px !important;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16) !important;
        }
        [data-node-id="lUgL6H8J8-"] .countdown > div {
          color: #5c1717 !important;
          font-weight: 700 !important;
        }
        [data-node-id="lIzcD16-jF"] .calendar,
        [data-node-id="lIzcD16-jF"] .template-three {
          color: #3b1111 !important;
          font-weight: 600 !important;
        }
        [data-node-id="lIzcD16-jF"] .template-three .colorF {
          color: #ffffff !important;
          font-weight: 700 !important;
          position: relative !important;
          z-index: 4 !important;
        }
      `;
      doc.head.append(st32);
    }
  } else if (slug === 'thiep-cuoi-22') {
    tuneNode('1T_lsemHSf', { left: '352px', top: '859px', width: '24px', height: '24px' });
    tuneNode('gG6EK3pbhq', { left: '380px', top: '860px', width: '90px', whiteSpace: 'nowrap' });
    tuneNode('jU06_GvFFl', { top: '8938px', height: '38px' });
    tuneNode('DUddzc6v3S', { top: '8944px', height: '28px', lineHeight: '1.2', textAlign: 'center' });
    tuneNode('xs27eVvdrT', { top: '9150px', height: '38px' });
    tuneNode('yBvrQYC_jl', { top: '9156px', height: '28px', lineHeight: '1.2', textAlign: 'center' });
    tuneNode('rG91WEHRV9', { top: '9252px', height: '312px' });
    tuneNode('RMrnTMKwhu', { top: '9260px', height: '32px', lineHeight: '1.25' });
    tuneNode('8LsE0ySs06', { top: '9298px' });
  } else if (slug === 'thiep-cuoi-75') {
    tuneNode('QiBMsSO5qO', { left: '232px' });
    tuneNode('vQJfJn-bn3', { left: '303px' });
    tuneNode('254V8J9HxY', { left: '229px' });
    tuneNode('UyffIrLXxB', { top: '4104px', height: 'auto', overflow: 'visible', lineHeight: '1.36' });
    tuneNode('3jwPmUNvAY', { top: '4216px', height: '286px' });
    if (!doc.getElementById('cl-c75-calendar-polish')) {
      const st75 = doc.createElement('style');
      st75.id = 'cl-c75-calendar-polish';
      st75.textContent = `
        [data-node-id="sSSTgaPhSs"] .calendar,
        [data-node-id="sSSTgaPhSs"] .template-three {
          background-color: rgba(24, 18, 18, 0.50) !important;
          border-radius: 6px !important;
          padding: 6px !important;
          color: #ffffff !important;
          font-weight: 600 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.65) !important;
        }
        [data-node-id="sSSTgaPhSs"] .template-three .colorF {
          color: #ffffff !important;
          font-weight: 700 !important;
          position: relative !important;
          z-index: 4 !important;
        }
      `;
      doc.head.append(st75);
    }
  } else if (slug === 'thiep-cuoi-79') {
    tuneNode('fXQn4FQ2au', { left: '12px', width: '435px', overflow: 'visible' });
    tuneNode('FuFKa5cvf-', { left: '88px', width: '400px', overflow: 'visible' });
    tuneNode('dp5oo6_lhf', { left: '14px', width: '435px', overflow: 'visible' });
    tuneNode('tukBUFJNx9', { left: '92px', width: '396px', overflow: 'visible' });
  } else if (slug === 'thiep-cuoi-26') {
    tuneNode('x0T5DpMEuF', { left: '10px', width: '182px', fontSize: '20.5px', whiteSpace: 'nowrap' });
    tuneNode('sOE5s3mX7S', { left: '192px', width: '20px' });
    tuneNode('ZGD8Kl5vmT', { left: '214px', width: '216px', fontSize: '20px', whiteSpace: 'nowrap' });
  } else if (slug === 'thiep-cuoi-9') {
    tuneNode('Qb84XWL24Q', { textShadow: '0 1px 4px rgba(0, 0, 0, 0.78), 0 0 10px rgba(0, 0, 0, 0.48)' });
  } else if (slug === 'thiep-cuoi-74') {
    tuneNode('gX8MkJQ0N1', { overflow: 'visible', height: 'auto', lineHeight: '1.4' });
    tuneNode('LSbEwdY3N3', { overflow: 'visible', height: 'auto', lineHeight: '1.4' });
    tuneNode('il-IRdfgo_', { overflow: 'visible', height: 'auto', lineHeight: '1.4' });
  } else if (slug === 'thiep-cuoi-63') {
    tuneNode('vbhN-i_Fb5', { zIndex: '112' });
    if (!doc.getElementById('cl-63-cal-fix')) {
      const st63 = doc.createElement('style');
      st63.id = 'cl-63-cal-fix';
      st63.textContent = `
        [data-node-id="7LeACDl--I"] {
          overflow: hidden !important;
          border-radius: 6px !important;
        }
        [data-node-id="7LeACDl--I"] .template-two {
          width: 100% !important;
          height: 100% !important;
          box-sizing: border-box !important;
          overflow: hidden !important;
          background: #ffffff !important;
        }
        [data-node-id="7LeACDl--I"] .template-two .two-head {
          width: 100% !important;
          box-sizing: border-box !important;
        }
        [data-node-id="7LeACDl--I"] .template-two .two-date {
          width: 100% !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
          background: #ffffff !important;
        }
      `;
      doc.head.append(st63);
    }
  } else if (slug === 'thiep-cuoi-91') {
    tuneNode('vrzoyxtC7Q', { left: '140px', width: '220px' });
    if (!doc.getElementById('cl-91-cal-fix')) {
      const st91 = doc.createElement('style');
      st91.id = 'cl-91-cal-fix';
      st91.textContent = `
        [data-node-id="vrzoyxtC7Q"] {
          background-color: rgba(255, 255, 255, 0.90) !important;
          border-radius: 999px !important;
          padding: 1px 12px !important;
          box-sizing: border-box !important;
        }
        [data-node-id="Q-9pp4VsUB"] {
          background-color: rgba(255, 253, 250, 0.94) !important;
          border-radius: 12px !important;
          padding: 8px !important;
          box-sizing: border-box !important;
        }
        [data-node-id="Q-9pp4VsUB"] .calendar * {
          color: #1f1b18 !important;
          font-weight: 600 !important;
        }
        [data-node-id="Q-9pp4VsUB"] .calendar .colorF,
        [data-node-id="Q-9pp4VsUB"] .calendar .colorF * {
          color: #ffffff !important;
          font-weight: 700 !important;
          position: relative !important;
          z-index: 4 !important;
        }
      `;
      doc.head.append(st91);
    }
  } else if (slug === 'thiep-cuoi-72') {
    tuneNode('m3U0s1BrXN', { width: '412px' });
    if (!doc.getElementById('cl-72-cal-fix')) {
      const st72 = doc.createElement('style');
      st72.id = 'cl-72-cal-fix';
      st72.textContent = `
        [data-node-id="Ihy1jc2UxW"] {
          background-color: rgba(255, 252, 248, 0.88) !important;
          backdrop-filter: blur(4px) !important;
          border-radius: 12px !important;
          padding: 8px !important;
          box-sizing: border-box !important;
        }
        [data-node-id="Ihy1jc2UxW"] .calendar .template-three * {
          color: #1e1b18 !important;
          font-weight: 600 !important;
        }
        [data-node-id="Ihy1jc2UxW"] .calendar .colorF,
        [data-node-id="Ihy1jc2UxW"] .calendar .colorF * {
          color: #ffffff !important;
          font-weight: 700 !important;
          position: relative !important;
          z-index: 4 !important;
        }
      `;
      doc.head.append(st72);
    }
  } else if (slug === 'thiep-cuoi-68') {
    tuneNode('cj1awSovOk', { left: '162px', width: '310px', lineHeight: '1.65', color: '#2b2623' });
    if (!doc.getElementById('cl-68-contrast-fix')) {
      const st68 = doc.createElement('style');
      st68.id = 'cl-68-contrast-fix';
      st68.textContent = `
        [data-node-id="i-o3EqIpAn"] {
          background-color: rgba(255, 249, 238, 0.94) !important;
          border: 1px solid rgba(168, 134, 72, 0.45) !important;
          border-radius: 10px !important;
          padding: 4px 0 !important;
        }
        [data-node-id="i-o3EqIpAn"] * {
          color: #2f261e !important;
          opacity: 1 !important;
        }
        [data-node-id="zD47plfkic"] .calendar *:not(.body-year) {
          color: #2f2a27 !important;
          opacity: 1 !important;
        }
        [data-node-id="zD47plfkic"] .calendar .body-year {
          color: rgba(255, 204, 102, 0.22) !important;
          opacity: 0.22 !important;
          z-index: 0 !important;
          pointer-events: none !important;
        }
        [data-node-id="zD47plfkic"] .calendar .colorF,
        [data-node-id="zD47plfkic"] .calendar .colorF * {
          color: #ffffff !important;
          font-weight: 700 !important;
          position: relative !important;
          z-index: 4 !important;
        }
      `;
      doc.head.append(st68);
    }
  } else if (slug === 'thiep-cuoi-103') {
    tuneNode('Hs9Uh9aEp-', { left: '310px' });
    if (!doc.getElementById('cl-103-cal-fix')) {
      const st103 = doc.createElement('style');
      st103.id = 'cl-103-cal-fix';
      st103.textContent = `
        [data-node-id="AA4DK07ZQo"] {
          background-color: rgba(255, 252, 248, 0.88) !important;
          backdrop-filter: blur(4px) !important;
          border-radius: 12px !important;
          padding: 8px !important;
          box-sizing: border-box !important;
        }
        [data-node-id="AA4DK07ZQo"] .calendar * {
          color: #1f1b18 !important;
          font-weight: 600 !important;
        }
        [data-node-id="AA4DK07ZQo"] .calendar .colorF,
        [data-node-id="AA4DK07ZQo"] .calendar .colorF * {
          color: #ffffff !important;
          font-weight: 700 !important;
          position: relative !important;
          z-index: 4 !important;
        }
      `;
      doc.head.append(st103);
    }
  } else if (slug === 'thiep-cuoi-76') {
    tuneNode('1k8ER8f_cC', { width: '408px', fontSize: '15px' });
    tuneNode('wqGMkz9RF9', { color: '#596275' });
  } else if (slug === 'thiep-cuoi-80') {
    tuneNode('LlL5OXQdZf', { width: '410px' });
    tuneNode('v8fUzVf12n', { color: '#596275' });
    const el80 = doc.querySelector<HTMLElement>('[data-node-id="3ycKji6M06"]');
    if (el80 && !el80.hasAttribute('data-cl-dirty')) {
      tuneNode('3ycKji6M06', { left: '16px', width: '156px', zIndex: '50' });
      const target80 = el80.querySelector<HTMLElement>('[contenteditable]') || el80;
      if (/wellcome/i.test(target80.innerHTML)) {
        target80.innerHTML = target80.innerHTML.replace(/wellcome/gi, 'welcome');
      }
    }
  } else if (slug === 'thiep-cuoi-104') {
    tuneNode('KtV_bNRCff', { left: '145px', width: '340px', overflow: 'visible' });
    tuneNode('8B_pwLcKvd', { left: '136px', width: '300px' });
    tuneNode('-4JDjZdFDG', { top: '2776px', lineHeight: '1.52' });
    if (!doc.getElementById('cl-104-date-fit')) {
      const st104 = doc.createElement('style');
      st104.id = 'cl-104-date-fit';
      st104.textContent = `[data-node-id="8B_pwLcKvd"] [contenteditable] { font-size: 15px !important; line-height: 1.7 !important; }`;
      doc.head.append(st104);
    }
    const el104 = doc.querySelector<HTMLElement>('[data-node-id="KtV_bNRCff"]');
    if (el104 && !el104.hasAttribute('data-cl-dirty')) {
      const target104 = el104.querySelector<HTMLElement>('[contenteditable]') || el104;
      if (/Tiêc/.test(target104.innerHTML)) {
        target104.innerHTML = target104.innerHTML.replace(/Tiêc/g, 'Tiệc');
      }
    }
  } else if (slug === 'thiep-cuoi-84') {
    tuneNode('NEhDyr6QBi', { left: '8px', width: '234px' });
    if (!doc.getElementById('cl-84-cal-fix')) {
      const st84 = doc.createElement('style');
      st84.id = 'cl-84-cal-fix';
      st84.textContent = `
        [data-node-id="1WKTSei_Xq"] {
          background-color: rgba(255, 252, 248, 0.88) !important;
          backdrop-filter: blur(4px) !important;
          border-radius: 12px !important;
          padding: 6px !important;
          box-sizing: border-box !important;
        }
        [data-node-id="1WKTSei_Xq"] .calendar * {
          color: #1f1b18 !important;
          font-weight: 600 !important;
        }
        [data-node-id="1WKTSei_Xq"] .calendar .colorF,
        [data-node-id="1WKTSei_Xq"] .calendar .colorF * {
          color: #ffffff !important;
          font-weight: 700 !important;
          position: relative !important;
          z-index: 4 !important;
        }
      `;
      doc.head.append(st84);
    }
  } else if (slug === 'thiep-cuoi-62') {
    tuneNode('rLeK-ejDQX', { textShadow: '0 2px 10px rgba(24, 14, 34, 0.65), 0 1px 3px rgba(0, 0, 0, 0.55)' });
    tuneNode('SisEdBJ555', { textShadow: '0 2px 10px rgba(24, 14, 34, 0.65), 0 1px 3px rgba(0, 0, 0, 0.55)' });
    tuneNode('itIpQcSavm', { textShadow: '0 2px 10px rgba(24, 14, 34, 0.65), 0 1px 3px rgba(0, 0, 0, 0.55)' });
    tuneNode('mP2ERPRdze', { opacity: '0.82' });
    if (!doc.getElementById('cl-62-cal-backdrop')) {
      const st62 = doc.createElement('style');
      st62.id = 'cl-62-cal-backdrop';
      st62.textContent = `[data-node-id="mP2ERPRdze"] { backdrop-filter: blur(3px) !important; }`;
      doc.head.append(st62);
    }
    const el62a = doc.querySelector<HTMLElement>('[data-node-id="NgflaL-vlR"]');
    if (el62a && !el62a.hasAttribute('data-cl-dirty')) {
      const t62a = el62a.querySelector<HTMLElement>('[contenteditable]') || el62a;
      if (/DựTiệc/.test(t62a.innerHTML)) t62a.innerHTML = t62a.innerHTML.replace(/DựTiệc/g, 'Dự Tiệc');
    }
    const el62b = doc.querySelector<HTMLElement>('[data-node-id="sl2922XQxO"]');
    if (el62b && !el62b.hasAttribute('data-cl-dirty')) {
      const t62b = el62b.querySelector<HTMLElement>('[contenteditable]') || el62b;
      if (/QUy/.test(t62b.innerHTML)) t62b.innerHTML = t62b.innerHTML.replace(/QUy/g, 'Quy');
    }
  } else if (slug === 'thiep-cuoi-64') {
    const el64 = doc.querySelector<HTMLElement>('[data-node-id="kSo44WSTsl"]');
    if (el64 && !el64.hasAttribute('data-cl-dirty')) {
      el64.style.setProperty('display', 'none', 'important');
    }
  }
  if (slug === 'thiep-cuoi-8') {
    const node8 = (identity: string) => doc.querySelector<HTMLElement>(`[data-node-id="${identity}"]`);
    const editable8 = (identity: string) => node8(identity)?.querySelector<HTMLElement>('[contenteditable]');
    // 1. Hide covered duplicate text placeholders & behind-RSVP form stubs bleeding under cards/photos.
    for (const hiddenId of [
      'uNsbRSIVMs', 'nBLw8LaZvG', '4epIi9bDSU', '0ADGls6QqG', 'FHZWNW8_B1',
      '9HJzXw4Hym', 'vGLx1ZNIiH', 'gtW4UQxtjJ', '3NI4KTNbma', '5NlxvTmXX4', '5ixtxEtlBG', 'q85Crwttrr',
    ]) {
      const el = node8(hiddenId);
      if (el && !el.hasAttribute('data-cl-dirty')) el.style.setProperty('display', 'none', 'important');
    }
    // 2. Trim truncated grey band at bottom of bottom-most Polaroid sZq9pnqnKT so zero grey strip leaks above RSVP.
    const bottomPolaroid = node8('sZq9pnqnKT');
    if (bottomPolaroid && !bottomPolaroid.hasAttribute('data-cl-dirty')) {
      bottomPolaroid.style.setProperty('height', '184px', 'important');
      bottomPolaroid.style.setProperty('overflow', 'hidden', 'important');
      const img = bottomPolaroid.querySelector<HTMLImageElement>('img');
      if (img) {
        img.style.setProperty('height', '242px', 'important');
        img.style.setProperty('max-height', 'none', 'important');
        img.style.setProperty('object-fit', 'cover', 'important');
        img.style.setProperty('object-position', 'center top', 'important');
      }
      const bgEl = bottomPolaroid.querySelector<HTMLElement>('.material-component, [style*="background-image"]');
      if (bgEl) {
        bgEl.style.setProperty('height', '242px', 'important');
        bgEl.style.setProperty('background-position', 'center top', 'important');
      }
    }
    // 3. Inject crisp typography polish removing faux-bold/stroke blur on single-weight display fonts (Signora).
    if (!doc.getElementById('cl-c08-polish')) {
      const c08Style = doc.createElement('style');
      c08Style.id = 'cl-c08-polish';
      c08Style.textContent = `
        [data-node-id] [contenteditable] {
          font-synthesis: none;
          text-rendering: optimizeLegibility;
          -webkit-font-smoothing: antialiased;
        }
      `;
      doc.head.append(c08Style);
    }
    const groomCutout = node8('oluVqYzABr');
    if (groomCutout && !groomCutout.hasAttribute('data-cl-dirty')) {
      groomCutout.style.setProperty('left', '236px', 'important');
      groomCutout.style.setProperty('width', '260px', 'important');
    }
    // 4. Reposition covered verse/caption boxes so every line clears ribbons, borders & Polaroids cleanly.
    const verseClearance: Array<{ id: string; top?: string; left?: string; width?: string; zIndex?: string; fontSize?: string; lineHeight?: string }> = [
      { id: 'nAVY9r0OiB', top: '860px', zIndex: '4' },
      { id: 'QWDKQJT-dp', left: '254px', width: '234px', zIndex: '6', fontSize: '15px', lineHeight: '1.52' },
      { id: 'FRppO_ofLD', left: '10px', width: '214px', zIndex: '6', fontSize: '15px', lineHeight: '1.52' },
      { id: 'VLja0-5_GR', left: '80px', width: '398px', zIndex: '5' },
      { id: 'fM12om4JsW', top: '7132px', left: '22px', width: '324px', zIndex: '4', fontSize: '18px', lineHeight: '1.34' },
      { id: 'CLdIf6FiFK', top: '7386px', left: '198px', width: '258px', zIndex: '5', fontSize: '17.5px', lineHeight: '1.34' },
      { id: 'JdY-4pCT-H', top: '8018px', left: '26px', width: '448px', zIndex: '4', fontSize: '21px', lineHeight: '1.32' },
      { id: 'T0susAG5vS', left: '266px', width: '206px' },
      { id: 'Dfcaigpj4c', top: '8690px', left: '14px', width: '472px', zIndex: '5', fontSize: '20px', lineHeight: '1.34' },
      { id: '0yyUXM48xq', zIndex: '6' },
    ];
    for (const spec of verseClearance) {
      const outer = node8(spec.id);
      if (!outer || outer.hasAttribute('data-cl-dirty')) continue;
      if (spec.top) outer.style.setProperty('top', spec.top, 'important');
      if (spec.left) outer.style.setProperty('left', spec.left, 'important');
      if (spec.width) outer.style.setProperty('width', spec.width, 'important');
      if (spec.zIndex) outer.style.setProperty('z-index', spec.zIndex, 'important');
      const ed = editable8(spec.id);
      if (ed) {
        // Collapse accidental <br>\n pairs into single line breaks when pre-wrap is active.
        if (ed.querySelector('br')) {
          const walker = doc.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
          let tn = walker.nextNode();
          while (tn) {
            if (tn.nodeValue) tn.nodeValue = tn.nodeValue.replace(/^\n+|\n+$/g, '');
            tn = walker.nextNode();
          }
        }
        if (spec.fontSize) ed.style.setProperty('font-size', spec.fontSize, 'important');
        if (spec.lineHeight) ed.style.setProperty('line-height', spec.lineHeight, 'important');
      }
    }
    doc.querySelectorAll<HTMLElement>('#root-page-container [data-cl-sharp]').forEach(el => {
      el.removeAttribute('data-cl-sharp');
      el.removeAttribute('data-cl-sharp-bold');
    });
    // 5. Crisp native font strokes (no faux-bold / no -webkit-text-stroke halo) with high-contrast inks.
    const paperDarkInkIds = new Set([
      'dHJ23x9FZU', 'sc3fFtdavS', 'n7a4BrhDxD', 'aSi3wdl-wC', 'I0aojlm1rj', '7xmC8S2kbn',
      'BGTbCsf-MR', 'VLja0-5_GR', 'OBBZooLkhV', 'fM12om4JsW', 'CLdIf6FiFK', 'HsbW9bYJ6Y',
      'JdY-4pCT-H', 'Dfcaigpj4c', '0yyUXM48xq', 'QWDKQJT-dp', 'FRppO_ofLD',
    ]);
    const crimsonLightInkIds = new Set([
      'R5jXNlPlF6', 'Cqv1_QvV7D', 'hIS2V4kzDE', '26BGmKKuqT', '32VoslXKUz', 'nAVY9r0OiB',
      'QZmdSpKyFp', '56iHqRCL86', 'Tp7uMNlN2O', 'a0OElb4x_U', '-lvSeXo4h5', 'wyM2S2Hvss',
      'D7Ev1lY1r1', 'T0susAG5vS',
    ]);
    const sansBoldIds = new Set(['aSi3wdl-wC', 'I0aojlm1rj', '7xmC8S2kbn', 'BGTbCsf-MR', 'VLja0-5_GR', 'HsbW9bYJ6Y', 'hIS2V4kzDE', 'a0OElb4x_U']);
    doc.querySelectorAll<HTMLElement>('#root-page-container [data-node-id]').forEach(outer => {
      if (outer.hasAttribute('data-cl-dirty')) return;
      const nid = outer.getAttribute('data-node-id') || '';
      const ed = outer.querySelector<HTMLElement>('[contenteditable]');
      if (!ed) return;
      if (paperDarkInkIds.has(nid)) {
        outer.removeAttribute('data-cl-sharp');
        outer.removeAttribute('data-cl-sharp-bold');
        const ink = nid === 'QWDKQJT-dp' || nid === 'FRppO_ofLD' ? '#420e0e' : '#4d1010';
        ed.style.setProperty('color', ink, 'important');
        ed.style.setProperty('font-weight', sansBoldIds.has(nid) ? '600' : '400', 'important');
        ed.style.setProperty('text-shadow', 'none', 'important');
        ed.style.setProperty('-webkit-text-stroke', '0px transparent', 'important');
        ed.querySelectorAll<HTMLElement>('*').forEach(child => {
          child.style.setProperty('color', ink, 'important');
          child.style.setProperty('font-weight', sansBoldIds.has(nid) ? '600' : '400', 'important');
          child.style.setProperty('text-shadow', 'none', 'important');
          child.style.setProperty('-webkit-text-stroke', '0px transparent', 'important');
        });
      } else if (crimsonLightInkIds.has(nid)) {
        outer.removeAttribute('data-cl-sharp');
        outer.removeAttribute('data-cl-sharp-bold');
        ed.style.setProperty('color', '#fffaf7', 'important');
        ed.style.setProperty('font-weight', sansBoldIds.has(nid) ? '600' : '400', 'important');
        ed.style.setProperty('text-shadow', '0 1px 1.5px rgba(58, 8, 8, 0.22)', 'important');
        ed.style.setProperty('-webkit-text-stroke', '0px transparent', 'important');
        ed.querySelectorAll<HTMLElement>('*').forEach(child => {
          child.style.setProperty('color', '#fffaf7', 'important');
          child.style.setProperty('font-weight', sansBoldIds.has(nid) ? '600' : '400', 'important');
          child.style.setProperty('text-shadow', 'none', 'important');
          child.style.setProperty('-webkit-text-stroke', '0px transparent', 'important');
        });
      }
    });
  }
  if (!hasEnvelope && slug !== 'thiep-cuoi-42' && slug !== 'thiep-cuoi-44') return;
  if (!doc.getElementById('cl-c42-idle-cover')) {
    const style = doc.createElement('style');
    style.id = 'cl-c42-idle-cover';
    style.textContent = `
      html:not([data-cl-cover-open="true"]) .envelope-container,
      html:not([data-cl-cover-open="true"]) .envelope-shadow::after { animation-play-state: paused !important; }
      html:not([data-cl-cover-open="true"]) .envelope-container.close .flap,
      html:not([data-cl-cover-open="true"]) .envelope-container.close .letter { transition: none !important; }
      @media (prefers-reduced-motion: reduce) {
        .envelope-container, .envelope-shadow::after, .envelope-container .heart { animation: none !important; }
        .envelope-container .flap, .envelope-container .letter { transition: none !important; }
      }
    `;
    doc.head.append(style);
  }
  if (slug !== 'thiep-cuoi-42') return;
  const node = (identity: string) => doc.querySelector<HTMLElement>(`[data-node-id="${identity}"]`);
  const editable = (identity: string) => node(identity)?.querySelector<HTMLElement>('[contenteditable]');
  const paragraph = editable('yzG9SiFPMT');
  if (paragraph && !node('yzG9SiFPMT')?.hasAttribute('data-cl-dirty')) {
    node('yzG9SiFPMT')?.style.setProperty('top', '1180px');
    paragraph.style.whiteSpace = 'normal';
    paragraph.style.lineHeight = '1.45';
    paragraph.style.fontSize = '15px';
    const fit = () => {
      if (!paragraph.isConnected || node('yzG9SiFPMT')?.hasAttribute('data-cl-dirty')) return;
      paragraph.style.fontSize = '15px';
      for (let size = 15; size > 12 && paragraph.scrollHeight > 202; size -= .25) {
        paragraph.style.fontSize = `${size - .25}px`;
      }
    };
    doc.defaultView?.requestAnimationFrame(fit);
    void doc.fonts.ready.then(fit);
    if (!paragraph.dataset.clFitBound) {
      paragraph.dataset.clFitBound = 'true';
      doc.defaultView?.addEventListener('resize', fit);
    }
  }
  const date = editable('dgk-5_grgZ');
  if (date && !node('dgk-5_grgZ')?.hasAttribute('data-cl-dirty')) {
    date.style.color = '#8b2f30';
    date.style.fontFamily = '"Times New Roman", "PlayfairDisplay", serif';
    date.style.letterSpacing = '2px';
    date.style.fontWeight = '500';
  }
  for (const identity of ['4Q3-6-pwwI', 'pr66tJKC64', 'scGhyU0cqJ']) {
    const label = node(identity);
    if (!label || label.hasAttribute('data-cl-dirty')) continue;
    label.style.left = '251px'; label.style.width = '219px';
    editable(identity)?.style.setProperty('text-align', 'left');
  }
  const timeline = node('aYUE311Jkd')?.hasAttribute('data-cl-dirty') ? null
    : node('aYUE311Jkd')?.querySelector<HTMLElement>('.material-component');
  if (!node('aYUE311Jkd')?.hasAttribute('data-cl-dirty')) {
    node('aYUE311Jkd')?.style.setProperty('transform', 'none');
  }
  if (timeline && !timeline.querySelector('[data-cl-timeline-line]')) {
    timeline.style.width = '100%'; timeline.style.height = '100%';
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 227.618 192.792');
    svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%');
    svg.dataset.clTimelineLine = 'true'; svg.setAttribute('aria-hidden', 'true');
    const line = doc.createElementNS(svg.namespaceURI, 'line');
    for (const [key, value] of Object.entries({ x1: '114', x2: '114', y1: '0', y2: '192.792', stroke: '#b87979', 'stroke-width': '1.4' })) line.setAttribute(key, value);
    svg.append(line); timeline.replaceChildren(svg);
  }
}
