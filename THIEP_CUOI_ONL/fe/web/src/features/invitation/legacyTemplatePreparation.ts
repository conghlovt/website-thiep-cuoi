import { installL53Envelope } from './l53Envelope.js'
import {getWeddingCoverV5,installWeddingCoverV5} from './weddingCoverV5.js'
import { TEMPLATE_FONT_FACES } from './fonts/templateFontRegistry.js'
import { TEMPLATE_ENVELOPE_DEFAULTS } from './templateEnvelopeDefaults.js'
import { resolveCleanTemplateImageUrl, rewriteCleanTemplateImageUrls } from './templateCleanImages.js'
import restoredAssetsJson from './restoredTemplateAssets.json' with { type: 'json' }
import type { TemplateImageOverrides } from './templateCleanImages.js'
import type { SourceTemplate } from './sourceTemplateTypes.js'
import { applyC42Presentation, installArchivedInteractions } from './archivedTemplateRepairs.js'
import { applyTemplateLayoutCorrections } from './templateLayoutCorrections.js'
import { installBespokeEntryCover } from './bespokeEntryCovers.js'
import { hasCollectionEntryCover, installCollectionEntryCover } from './collectionEntryCovers.js'
import { replayOpeningHero } from './heroOpeningMotion.js'
import { brandLoveaPreviewHead } from './loveaPreviewMetadata.js'
import { brandLoveaTemplateDefaults } from './loveaTemplateBrand.js'
import { removeTemplateProviderBrand } from './templateProviderBrand.js'

export function prepareLoveaPreviewHtml(html: string, templateSlug: string, source?: SourceTemplate): string {
  // Galleries and material interactions read media again after the initial HTML
  // rewrite. Give their serialized source the same reviewed URLs as the canvas.
  // Clone only the runtime media map; keep the archived source data untouched.
  if (source) source = {
    ...source,
    media: Object.fromEntries(Object.entries(source.media).map(([key, url]) => [key, resolveCleanTemplateImageUrl(url)])),
  }
  const canvasWidth = typeof source?.canvas.width === 'number' && source.canvas.width > 0 ? source.canvas.width : 500
  const sourceEnvelopeDefaults = Object.fromEntries(
    Object.entries(source?.nodes || {})
      .filter(([, node]) => node.type?.resolvedName === 'PluginAnimatedEnvelope' && typeof node.props?.imageUrl === 'string')
      .map(([id, node]) => {
        const rawUrl = String(node.props.imageUrl);
        const mapped = source?.media?.[rawUrl] || rawUrl;
        return [id, { imageUrl: resolveCleanTemplateImageUrl(mapped), sourceImageUrl: rawUrl }];
      })
  )
  const envelopeDefaults = {
    ...sourceEnvelopeDefaults,
    ...Object.fromEntries(Object.entries(TEMPLATE_ENVELOPE_DEFAULTS[templateSlug] || {}).map(
      ([id, defaults]) => [id, { ...defaults, imageUrl: resolveCleanTemplateImageUrl(defaults.imageUrl) }]
    )),
  }
  const sourceFamilies = new Set(source?.fonts?.map(font => font.family.toLowerCase()) || [])
  const availableFonts = [...TEMPLATE_FONT_FACES.filter(font => !sourceFamilies.has(font.family.toLowerCase())), ...(source?.fonts || [])]
  const fontStyles = '<style id="lovea-source-fonts">' + availableFonts
    .filter((font) => html.includes(font.family))
    .map((font) => `@font-face{font-family:"${font.family}";src:url("${font.url}");font-weight:${font.weight};font-style:${font.style};font-display:swap;${font.unicodeRange ? `unicode-range:${font.unicodeRange};` : ''}}`)
    .join('') + '</style>'
  // Loại bỏ các thẻ <script> của Next.js để tránh hydration error thay thế body bằng error.js
  html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  html = html.replace(/url\(https?:\/\/assets\.cinelove\.me\/url\((https?:\/\/[^)]+)\)\)/gi, 'url($1)')
    .replace(/https:\/\/assets\.cinelove\.me\/https:\/\//gi, 'https://')

  const restoredAssets: TemplateImageOverrides = restoredAssetsJson
  const templateAssets: TemplateImageOverrides = {}
  for (const match of html.matchAll(/(?:assets|img|cdn)\.cinelove\.me\/(templates\/assets\/[^/?#"'()<>\s]+\/[^/?#."'()<>\s]+)/gi)) {
    if (restoredAssets[match[1]]) templateAssets[match[1]] = restoredAssets[match[1]]
  }
  html = rewriteCleanTemplateImageUrls(html, templateAssets)
  if (source) {
    for (const [url, local] of Object.entries(source.media).sort(([first], [second]) => second.length - first.length)) {
      html = html.replaceAll(url, local).replaceAll(url.replaceAll('&', '&amp;'), local)
    }
  }
  const sourceImageData = '<script type="application/json" id="template-restored-images">'
    + JSON.stringify(templateAssets).replace(/</g, '\\u003c') + '</script>'
    + (source ? '<script type="application/json" id="lovea-source-template">'
      + JSON.stringify(source).replace(/</g, '\\u003c') + '</script>' : '')
  // Sửa các URL mask-image bị lỗi cú pháp từ bản gốc (vd: url(https://assets.cinelove.me/url(https://h5cdn.hunbei.com/...)))
  html = html.replace(
    /-webkit-mask-box-image-source:\s*url\(https:\/\/assets\.cinelove\.me\/url\([^)]+\)\)\s*;?/gi,
    '-webkit-mask-box-image-source:none;'
  )
  html = html.replace(
    /mask-image:\s*url\(https:\/\/assets\.cinelove\.me\/url\([^)]+\)\)\s*;?/gi,
    'mask-image:none;'
  )
  html = html.replace(/https:\/\/assets\.cinelove\.me\/https:\/\//gi, 'https://')
    .replaceAll('https://assets.cinelove.me/assets/plugins/wax-seal.webp', '/legacy/cinelove/_external/assets.cinelove.me/assets/plugins/wax-seal.webp')
    .replace(/https?:\/\/(?:assets|img|cdn)\.cinelove\.me\/assets\/opening-effects\/([^\s"'()<>;&]+)/gi, '/legacy/cinelove/_external/assets.cinelove.me/assets/opening-effects/$1')
  // Đổi loading="lazy" sang loading="eager" để trình duyệt tải ngay toàn bộ ảnh cưới bên trong khung scale
  const preserveLazyImages = templateSlug === 'thiep-cuoi-137' || templateSlug === 'thiep-cuoi-152'
  if (!preserveLazyImages) html = html.replace(/loading="lazy"/gi, 'loading="eager"')
  else html = html.replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" ')
  html = html.replace(/<img\b(?![^>]*\bdecoding=)/gi, '<img decoding="async" ')
  if (preserveLazyImages && source) {
    const heroImages = new Set<string>()
    const deferredImages = new Set<string>()
    for (const node of Object.values(source.nodes)) {
      if (node.type?.resolvedName !== 'PhotoBox' || typeof node.props.imgKey !== 'string') continue
      const raw = node.props.imgKey
      const absolute = /^https?:/.test(raw) ? raw : 'https://assets.cinelove.me/' + raw
      const url = resolveCleanTemplateImageUrl(source.media[absolute] || absolute, templateAssets)
      ;(Number(node.props.top) < 1200 ? heroImages : deferredImages).add(url)
    }
    html = html.replace(/<div\b[^>]*style="[^"]*"[^>]*>/gi, tag => {
      const background = /background-image:\s*url\((.*?)\)\s*;?/i.exec(tag)
      if (!background) return tag
      const url = background[1].replace(/&quot;|&#x27;|["']/g, '').replace(/&amp;/g, '&')
      if (!deferredImages.has(url) || heroImages.has(url)) return tag
      return tag.replace(background[0], '').replace('<div', '<div data-cl-lazy-background="' + url.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"')
    })
  }

  const enhancer = `
<style>
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: hidden !important;
    background: #181312 !important;
  }
  .pc-container {
    padding-top: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    background: transparent !important;
  }
  .pc-content {
    height: 100vh !important;
    width: 100% !important;
    max-width: 500px !important;
    margin: 0 auto !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }
  #app-view-index {
    width: 100% !important;
    height: 100% !important;
  }
  @media (min-width: 700px) {
    .pc-content, #app-view-index { max-width: none !important; }
  }
  #root-page-container {
    width: ${canvasWidth}px !important;
    min-width: ${canvasWidth}px !important;
    max-width: none !important;
    overflow: clip;
  }
  [data-transition-key] {
    transition-property: opacity, transform !important;
  }
  html[data-cl-scaling="true"] [data-transition-key],
  html[data-cl-scaling="true"] [data-node-id] {
    transition: none !important;
  }
  [data-autoscroll-root] {
    scroll-behavior: auto;
    -webkit-overflow-scrolling: touch;
  }
  .lovea-opening-dismissed,
  .cinelove-opening-dismissed {
    opacity: 0 !important;
    pointer-events: none !important;
    transition: opacity 0.85s ease, transform 0.85s ease !important;
  }
  img {
    color: transparent !important;
  }
  #cinelove-toolbar,
  #blessing-box,
  .received-gifts-wrapper,
  #cinelove-animation-box,
  .toolbar-toggle-button,
  .toolbar-toggle-pill,
  .toolbar-toggle-has-thumbnail,
  [aria-label="Đóng thanh công cụ"],
  [aria-label="Mở thanh công cụ"],
  .watermark,
  .watermark-content,
  .watermark-link {
    display: none !important;
    opacity: 0 !important;
    visibility: hidden !important;
    pointer-events: none !important;
  }
</style>
<script>
(function() {
  window.addEventListener('error', function(e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && !t.hasAttribute('onerror')) {
      t.style.display = 'none';
    }
  }, true);

  function initLoveaPreview() {
    var scrollRoot = document.querySelector('[data-autoscroll-root]');
    var pageContainer = document.getElementById('root-page-container');
    var envelopeDefaults = ${JSON.stringify(envelopeDefaults)};
    Object.keys(envelopeDefaults).forEach(function(nodeId) {
      var component = document.querySelector('.animated-envelope-component[data-node-id="' + nodeId + '"]');
      var letter = component && component.querySelector('.letter');
      if (!letter || letter.querySelector('img')) return;
      var image = document.createElement('img');
      image.className = 'letter-image ' + Array.from(letter.classList).filter(function(name) { return name.startsWith('jsx-'); }).join(' ');
      image.src = envelopeDefaults[nodeId].imageUrl;
      image.alt = 'Ảnh cưới trong phong bì';
      image.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
      letter.replaceChildren(image);
    });

    // 1. Xóa màn trắng loading che bên trên #root-page-container
    if (scrollRoot) {
      var children = Array.prototype.slice.call(scrollRoot.children);
      children.forEach(function(ch) {
        if (ch.id !== 'root-page-container' && ch.className && ch.className.indexOf('bg-white') !== -1 && ch.className.indexOf('z-50') !== -1) {
          ch.style.display = 'none';
        }
      });
    }

    // 2. Scale the original canvas to the available invitation viewport.
    var currentRatio = 1;
    function applyResponsiveScale() {
      if (!pageContainer || !scrollRoot) return;
      var vw = scrollRoot.clientWidth || window.innerWidth;
      currentRatio = vw / ${canvasWidth};
      document.documentElement.dataset.clScaling = 'true';
      pageContainer.style.zoom = String(currentRatio);
      pageContainer.style.transform = 'none';
      pageContainer.style.marginBottom = '0px';
      void pageContainer.offsetWidth;
      requestAnimationFrame(function() {
        delete document.documentElement.dataset.clScaling;
      });
    }
    applyResponsiveScale();
    window.addEventListener('resize', applyResponsiveScale);

    // 2b. Kích hoạt bộ đếm ngược (.countdown) sống động theo thời gian thực
    var countdownBoxes = Array.prototype.slice.call(document.querySelectorAll('.countdown'));
    if (countdownBoxes.length > 0) {
      var countdownTargets = ${JSON.stringify(Object.fromEntries(Object.entries(source?.nodes || {})
        .filter(([, node]) => node.type?.resolvedName === 'PluginCountDown' && typeof node.props?.selectedDate === 'string')
        .map(([id, node]) => [id, {
          date: String(node.props.selectedDate).slice(0, 10),
          time: typeof node.props.selectedTime === 'string' && /^[0-9]{2}:[0-9]{2}$/.test(node.props.selectedTime) ? node.props.selectedTime : '00:00',
        }]))) };
      var countdownRecords = countdownBoxes.map(function(box) {
        var outer = box.closest('[data-node-id]');
        var configured = outer && countdownTargets[outer.getAttribute('data-node-id')];
        if (!configured || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(configured.date)) return null;
        var targetTime = Date.parse(configured.date + 'T' + configured.time + ':00+07:00');
        return isFinite(targetTime) ? { box: box, targetTime: targetTime } : null;
      }).filter(Boolean);
      function updateCountdowns() {
        countdownRecords.forEach(function(record) {
          var override = record.box.getAttribute('data-lovea-countdown-target');
          var target = override === null ? record.targetTime : Date.parse(override);
          var diff = Math.max(0, Math.floor((target - Date.now()) / 1000));
          var vals = isFinite(target) ? [Math.floor(diff / 86400), Math.floor((diff % 86400) / 3600), Math.floor((diff % 3600) / 60), diff % 60] : ['--','--','--','--'];
          var cols = record.box.children;
          for (var i = 0; i < Math.min(4, cols.length); i++) {
            if (cols[i] && cols[i].children && cols[i].children[0]) {
              cols[i].children[0].textContent = String(vals[i]).padStart(2, '0');
            }
          }
        });
      }
      updateCountdowns();
      document.addEventListener('cl:countdown-data',updateCountdowns);
      if (countdownRecords.length) setInterval(updateCountdowns, 1000);
    }

    // 2c. Nút "Chỉnh sửa mẫu này" trong preview gửi sự kiện mở trình tạo thiệp của hệ thống
    var editBtns = Array.prototype.slice.call(document.querySelectorAll('button'));
    editBtns.forEach(function(btn) {
      if (btn.textContent && btn.textContent.indexOf('Chỉnh sửa mẫu này') !== -1) {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'OPEN_TEMPLATE_CREATOR' }, '*');
          }
        });
      }
    });

    // 2d. Kích hoạt hiệu ứng chuyển ảnh tự động cho các khung carousel (alt="carousel-1", "carousel-2"...)
    var carouselImgs = Array.prototype.slice.call(document.querySelectorAll('img[alt^="carousel-"]'));
    if (carouselImgs.length > 1) {
      var carouselGroups = [];
      carouselImgs.forEach(function(img) {
        var parent = img.parentElement;
        if (!parent) return;
        var existing = carouselGroups.find(function(g) { return g.parent === parent; });
        if (!existing) {
          existing = { parent: parent, imgs: [], index: 0 };
          carouselGroups.push(existing);
        }
        existing.imgs.push(img);
      });
      if (carouselGroups.length > 0) {
        setInterval(function() {
          carouselGroups.forEach(function(group) {
            if (group.imgs.length <= 1) return;
            group.imgs[group.index].style.opacity = '0';
            group.index = (group.index + 1) % group.imgs.length;
            group.imgs[group.index].style.opacity = '1';
          });
        }, 3200);
      }
    }

    // 3. Kích hoạt hiệu ứng xuất hiện (scroll-reveal) cho tất cả phần tử có [data-transition-key]
    // Lưu ý: Các phần tử có rotateY(90deg) hoặc scale(0.1) có boundingBox = 0 nên phải tính theo vị trí node cha hoặc mở toàn bộ
    var revealNodes = Array.prototype.slice.call(document.querySelectorAll('[data-transition-key]'));
    function revealNode(el) {
      if (!el || el.dataset.revealed === '1' || el.hasAttribute('data-cl-animation-bound')) return;
      el.dataset.revealed = '1';
      el.style.opacity = '1';
      el.style.transform = 'none';
    }
    function checkScrollReveal() {
      if (document.documentElement.hasAttribute('data-v5-pending')) return;
      var scrollTop = scrollRoot ? scrollRoot.scrollTop : window.scrollY;
      var viewH = (scrollRoot ? scrollRoot.clientHeight : window.innerHeight) || 850;
      var scroller = scrollRoot || document.scrollingElement;
      var atEnd = scroller && scrollTop > 0 && scrollTop + viewH >= scroller.scrollHeight - 36;
      var thresholdY = (scrollTop + (atEnd ? viewH + 24 : viewH * 0.70)) / (currentRatio || 1);
      revealNodes.forEach(function(node) {
        if (node.dataset.revealed === '1') return;
        var wrapper = node.parentElement || node;
        var topPx = parseFloat(wrapper.style.top);
        if (isNaN(topPx)) {
          topPx = wrapper.offsetTop || 0;
        }
        if (topPx <= thresholdY) {
          revealNode(node);
        }
      });
    }
    document.addEventListener('cl:cover-open', checkScrollReveal);
    var hasFullscreenCover = Boolean(document.querySelector(
      '.slr-root, .ip-opening-container, .photobooth-opening, .opening-envelope-splash, .card-opening-overlay, .card-opening-container, .canvas-sliding-door, .canvas-sliding-door--overlay, .animated-image-overlay, .animated-background, .animated-image-container, [data-cl-entry-cover]'
    ));
    if (!hasFullscreenCover || document.documentElement.dataset.clCoverOpen === 'true') {
      checkScrollReveal();
    }
    if (scrollRoot) {
      scrollRoot.addEventListener('scroll', checkScrollReveal, { passive: true });
    }
    // Some archived layouts scroll the document rather than the inner canvas.
    // Recheck after viewport changes too, so invitation content cannot remain
    // hidden after browser chrome collapses or the phone changes orientation.
    window.addEventListener('scroll', checkScrollReveal, { passive: true });
    window.addEventListener('resize', checkScrollReveal, { passive: true });
    // Mở toàn bộ phần tử còn lại sau 600ms để đảm bảo 100% ảnh cưới ở cuối trang luôn hiển thị đầy đủ


    // 4. Điều khiển nhạc nền (#audio-control-wrapper & thẻ <audio>)
    function getAudioEl() {
      return document.querySelector('audio');
    }
    function updateAudioUI(playing) {
      var audioBtn = document.getElementById('audio-control-wrapper');
      var cancelLine = audioBtn ? audioBtn.querySelector('.icon-cancel') : null;
      var toggle = audioBtn ? audioBtn.querySelector('.audio-toggle') : null;
      if (cancelLine) cancelLine.style.opacity = playing ? '0' : '1';
      if (toggle) toggle.classList.toggle('mrotate', Boolean(playing));
    }
    function playAudioSafe() {
      var audioEl = getAudioEl();
      if (!audioEl || audioEl.dataset.clUserPaused === 'true') return;
      audioEl.muted = false;
      audioEl.play().then(function() {
        updateAudioUI(true);
      }).catch(function() {
        updateAudioUI(false);
      });
    }
    var initialAudioBtn = document.getElementById('audio-control-wrapper');
    if (initialAudioBtn && initialAudioBtn.dataset.clAudioBound !== 'true') {
      initialAudioBtn.dataset.clAudioBound = 'true';
      initialAudioBtn.style.cursor = 'pointer';
      initialAudioBtn.addEventListener('click', function(e) {
        var audioEl = getAudioEl();
        if (!audioEl) return;
        e.stopPropagation();
        if (audioEl.paused || audioEl.muted) {
          delete audioEl.dataset.clUserPaused;
          playAudioSafe();
        } else {
          audioEl.dataset.clUserPaused = 'true';
          audioEl.pause();
          updateAudioUI(false);
        }
      });
    }

    // 5. Tự động cuộn mượt sau khi mở thiệp (dừng khi người dùng chạm hoặc lăn chuột)
    var autoScrollRaf = null;
    var userInteracted = false;
    function stopAutoScroll() {
      userInteracted = true;
      if (autoScrollRaf) {
        cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = null;
      }
    }
    function startAutoScroll() {
      if (!scrollRoot || userInteracted || document.documentElement.dataset.loveaScrollController === 'host') return;
      var lastTime = performance.now();
      function step(now) {
        if (userInteracted || !scrollRoot || document.documentElement.dataset.loveaScrollController === 'host') return;
        var dt = now - lastTime;
        if (dt >= 16) {
          scrollRoot.scrollTop += 0.65;
          lastTime = now;
        }
        if (scrollRoot.scrollTop + scrollRoot.clientHeight < scrollRoot.scrollHeight - 2) {
          autoScrollRaf = requestAnimationFrame(step);
        }
      }
      autoScrollRaf = requestAnimationFrame(step);
    }
    if (scrollRoot) {
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function(evt) {
        scrollRoot.addEventListener(evt, stopAutoScroll, { passive: true });
      });
    }

    // 6. Xử lý các màn hình mở thiệp (Opening overlays: Photobooth, Phong bì, Cửa trượt, Thiệp mở, Điện thoại...)
    var openingSelectors = [
      '.slr-root',
      '.ip-opening-container',
      '.photobooth-opening',
      '.opening-envelope-splash',
      '.canvas-sliding-door',
      '.card-opening-overlay',
      '.card-opening-container',
      '.animated-image-overlay',
      '.animated-background',
      '.animated-image-container',
      '.ip-opening-container',
      '[data-cl-entry-cover]'
    ];
    var openingEls = [];
    openingSelectors.forEach(function(sel) {
      var found = document.querySelectorAll(sel);
      Array.prototype.forEach.call(found, function(el) { if(!el.hasAttribute('data-cl-collection-cover'))openingEls.push(el); });
    });

    // Phong bì nằm bên trong #root-page-container (.animated-envelope-component / .envelope-container)
    var inlineEnvelopes = Array.prototype.slice.call(document.querySelectorAll('.animated-envelope-component, .envelope-container'));

    document.addEventListener('cl:entry-cover-activate', function() {playAudioSafe();});

    function unlockScrollAndOpen() {
      var collection = document.querySelector('[data-cl-collection-cover]');
      if (collection) {document.dispatchEvent(new CustomEvent('cl:cover-open'));return;}
      var cover = document.querySelector('[data-v5-cover]');
      if (cover) {cover.dispatchEvent(new CustomEvent('v5:open'));return;}
      if (document.documentElement.hasAttribute('data-cl-shared-opening')) return;
      document.documentElement.dataset.clCoverOpen = 'true';
      if (scrollRoot) {
        scrollRoot.style.overflowY = 'auto';
        scrollRoot.style.touchAction = 'pan-y';
      }
      var hasBookCover = false;
      openingEls.forEach(function(el) {
        if (el.hasAttribute && el.hasAttribute('data-cl-entry-cover')) {
          var isBook = el.getAttribute('data-cl-entry-cover') === 'book';
          if (isBook) hasBookCover = true;
          var immediate = window.location.search.indexOf('open=true') !== -1;
          el.style.pointerEvents = 'none';
          if (immediate) {
            el.classList.add('is-open');
            el.style.opacity = '0';
            el.style.display = 'none';
            return;
          }
          el.classList.add('is-open');
          setTimeout(function() {
            el.style.transition = isBook ? 'opacity 0.46s ease' : 'opacity 0.36s ease';
            el.style.opacity = '0';
          }, isBook ? 960 : 760);
          setTimeout(function() {
            el.style.display = 'none';
          }, isBook ? 1460 : 1180);
          return;
        }
        if (el.classList && el.classList.contains('card-opening-container')) {
          el.classList.add('o');
        }
        el.classList.add('lovea-opening-dismissed');
        setTimeout(function() {
          el.style.display = 'none';
        }, 1180);
      });
      inlineEnvelopes.forEach(function(env) {
        if (env.classList.contains('envelope-container')) {
          env.classList.remove('close');
          env.classList.add('open');
        }
        var inner = env.querySelector('.envelope-container');
        if (inner) {
          inner.classList.remove('close');
          inner.classList.add('open');
        }
      });
      checkScrollReveal();
      try {
        document.dispatchEvent(new CustomEvent('cl:cover-open'));
      } catch (err) {}
      if (window.location.search.indexOf('autoscroll=1') === -1) {
        playAudioSafe();
      }
      setTimeout(startAutoScroll, hasBookCover ? 1520 : 1100);
    }

    if (openingEls.length > 0 || inlineEnvelopes.length > 0) {
      openingEls.forEach(function(el) {
        el.style.cursor = 'pointer';
        el.addEventListener('click', unlockScrollAndOpen);
      });
      inlineEnvelopes.forEach(function(el) {
        el.style.cursor = 'pointer';
        el.addEventListener('click', unlockScrollAndOpen);
      });
      // Hỗ trợ query ?open=true để mở thẳng thiệp khi cần
      if (window.location.search.indexOf('open=true') !== -1) {
        unlockScrollAndOpen();
      }
    } else {
      // Nếu mẫu không có lớp phủ mở màn thì cho phép cuộn ngay
      if (scrollRoot) {
        scrollRoot.style.overflowY = 'auto';
        scrollRoot.style.touchAction = 'pan-y';
      }
      if (${JSON.stringify(templateSlug)} === 'phong-bi-do') {
        // CL051 has no cover control to unlock its recovered soundtrack.
        // Keep activation listeners attached until playback actually starts so a
        // blocked pointerdown never consumes the unlock before click/touchend.
        var unlockFallbackMusic = function(event) {
          if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
          if (event.target && event.target.closest && event.target.closest('#audio-control-wrapper,input,textarea,select,button,a')) return;
          var audioEl = getAudioEl();
          if (!audioEl || audioEl.dataset.clUserPaused === 'true') return;
          audioEl.muted = false;
          var attempt = audioEl.play();
          if (attempt && typeof attempt.then === 'function') {
            attempt.then(function() {
              updateAudioUI(true);
              document.removeEventListener('click', unlockFallbackMusic, true);
              document.removeEventListener('touchend', unlockFallbackMusic, true);
              document.removeEventListener('keydown', unlockFallbackMusic, true);
            }).catch(function() {
              updateAudioUI(false);
            });
          }
        };
        document.addEventListener('click', unlockFallbackMusic, true);
        document.addEventListener('touchend', unlockFallbackMusic, true);
        document.addEventListener('keydown', unlockFallbackMusic, true);
      }
    }

    // Lắng nghe lệnh từ Editor cha (LoveaEditor)
    window.addEventListener('message', function(e) {
      if (!e || !e.data) return;
      if (e.data.type === 'START_MOTION_DEMO') {
        userInteracted = false;
        unlockScrollAndOpen();
      } else if (e.data.type === 'STOP_MOTION_DEMO') {
        stopAutoScroll();
      } else if (e.data.type === 'OPEN_ENVELOPE') {
        unlockScrollAndOpen();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLoveaPreview);
  } else {
    initLoveaPreview();
  }
})();
</script>`

  const profile = getWeddingCoverV5(templateSlug)
  const collection = hasCollectionEntryCover(templateSlug)
  const v5 = collection ? undefined : profile
  const coverScript = collection ? `<script>(${installCollectionEntryCover.toString()})(document,${JSON.stringify(templateSlug)},${JSON.stringify(profile)});</script>` : v5 ? `<script>(${installWeddingCoverV5.toString()})(document,${JSON.stringify(v5)});</script>` : ''
  const repairs = `<script>(${installL53Envelope.toString()})(document,${JSON.stringify(templateSlug)});(${installArchivedInteractions.toString()})(document);(${applyC42Presentation.toString()})(document,${JSON.stringify(templateSlug)});(${applyTemplateLayoutCorrections.toString()})(document,${JSON.stringify(templateSlug)});${v5 ? '' : `(${installBespokeEntryCover.toString()})(document,${JSON.stringify(templateSlug)});`}(function(){var replay=${replayOpeningHero.toString()};var collectionActivated=false;function run(){if(!document.querySelector('[data-cl-animation-bound]'))replay(document);}document.addEventListener('cl:entry-cover-activate',function(){collectionActivated=true;run();});document.addEventListener('cl:cover-open',function(){if(!collectionActivated)run();});document.addEventListener('cl:cover-close',function(){collectionActivated=false;});if(!document.querySelector('.slr-root,.photobooth-opening,.opening-envelope-splash,.envelope-container,.animated-envelope-component,.card-opening-container,.canvas-sliding-door,.ip-opening-container,.animated-image-overlay,[data-cl-entry-cover]')){document.addEventListener('pointerdown',run,{once:true});function key(event){if(event.key==='Enter'||event.key===' '){run();document.removeEventListener('keydown',key);}}document.addEventListener('keydown',key);}})();</script>`
  const brandDefaults = `<script>(${removeTemplateProviderBrand.toString()})(document);(${brandLoveaTemplateDefaults.toString()})(document);</script>`
  // Archived toolbar thumbnails on C52/C53 point to an unavailable provider logo.
  const prepared = html
    .replaceAll('src="../../images/logos/cinelove-logo-square.png"', 'src="/favicon.svg"')
    .replace('</body>', `${fontStyles}${sourceImageData}${coverScript}${brandDefaults}${enhancer}${repairs}</body>`)
  const coverImage = profile?.code ? `/images/covers/v5/${profile.code.replace(/^CL(?=\d)/, 'L')}/preview.jpg` : undefined
  return brandLoveaPreviewHead(prepared, templateSlug, coverImage)
}
