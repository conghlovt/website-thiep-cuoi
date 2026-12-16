// Run with the web Vite server on localhost:5183. This exercises the canvas
// adapter in isolation. Account permissions are tested separately via the API.
const fs = require('node:fs')
const path = require('node:path')
const photos = require('../../fe/web/src/features/lovea-editor/reviewedWeddingPhotos.json')
const { chromium } = require('../../fe/web/node_modules/@playwright/test')
const root = path.join(__dirname, '../../shared/editor-manifests')
const origin = 'http://127.0.0.1:' + Number(process.env.QA_PORT || 5183)

async function exercise({ sourceUrl, nodes, coverId }) {
  const { applyDesignStateToCanvas: apply, getNodeElements: get, openLoveaGiftQrModal } =
    await import('/src/features/lovea-editor/loveaCanvasBridge.ts')
  const response = await fetch(sourceUrl)
  if (!response.ok) throw Error(sourceUrl)
  const html = await response.text()
  const results = []
  for (const width of [390, 1440]) {
    const frame = document.createElement('iframe')
    frame.width = width
    frame.height = width === 390 ? 844 : 900
    frame.sandbox = 'allow-same-origin'
    const loaded = new Promise(resolve => { frame.onload = resolve })
    frame.srcdoc = '<meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;;style-src &apos;unsafe-inline&apos;">' + html
    document.body.append(frame)
    await loaded
    const doc = frame.contentDocument
    // Capture the editor's initialized template styles before applying any overrides.
    apply(doc, {}, undefined, true)
    const selectors = {
      rsvp: 'form,.rsvp-form,input,select,textarea,button,label',
      envelope: '.flap,.pocket,.letter,.wax-seal,.words,.letter-image',
      qrgift: '.qr-box-component,img,button,svg',
    }
    function formatting(el, type) {
      const items = [el, ...el.querySelectorAll(selectors[type])].filter(item =>
        !(coverId && type === 'envelope' && item.matches('.letter-image')))
      return JSON.stringify(items.map(item => {
        const s = doc.defaultView.getComputedStyle(item)
        return [item.tagName, s.fontFamily, s.fontSize, s.fontWeight, s.textAlign,
          s.color, s.backgroundColor, s.backgroundImage, s.border, s.borderRadius,
          s.objectFit, s.objectPosition, item.getAttribute('src'), item.getAttribute('placeholder')]
      }))
    }
    const originals = new Map(nodes.filter(n => Object.hasOwn(selectors, n.type))
      .map(({ id, type }) => [id, formatting(get(doc, id).outerEl, type)]))
    const originalFits = new Map([...doc.querySelectorAll('.letter-image')].map(img => [img, img.style.objectFit]))
    const errors = []
    let checks = 0
    function check(id, mask, key, pass) {
      checks++
      if (!pass) errors.push({ id, mask, key })
    }
    // Cross visibility, opacity, content formatting and position. Reuse the
    // document across changes to catch stale overrides and duplicate elements.
    // Two more bits vary dimensions and switch between formatting presets.
    for (let mask = 63; mask >= 0; mask--) {
      const large = Boolean(mask & 16)
      const alternate = Boolean(mask & 32)
      const state = Object.create(null)
      for (const { id, type } of nodes) {
        const edit = state[id] = {
          nodeId: id, type, hidden: Boolean(mask & 1), opacity: mask & 2 ? 0.52 : 1,
          left: mask & 8 ? 23 : 19, top: mask & 8 ? 40 : 60,
          width: large ? 280 : 135, height: large ? 200 : 84,
        }
        if (type === 'text') Object.assign(edit, {
          text: 'QA ' + mask, color: mask & 4 ? '#123456' : '#654321',
          fontFamily: alternate ? 'Arial' : 'Georgia', fontWeight: large ? '700' : '400',
          fontSize: large ? '22px' : '15px', textAlign: alternate ? 'right' : 'center',
          letterSpacing: alternate ? '2px' : '0px', lineHeight: large ? '1.5' : '1.2',
        })
        if (type === 'photo') Object.assign(edit, {
          imageUrl: '/images/test-' + mask + '.jpg',
          bgPosition: mask & 4 ? '20% 30%' : '50% 50%',
          ...(alternate && { crop: { x: mask & 4 ? 0.2 : 0.5, y: mask & 4 ? 0.3 : 0.5,
            fit: large ? 'cover' : 'contain', zoom: large ? 1.5 : 1 } }),
        })
        if (type === 'calendar') Object.assign(edit, {
          calendarMonth: 2, calendarYear: alternate ? 2028 : 2029, calendarDays: [large ? 25 : 12],
        })
        if (type === 'map') edit.mapQuery = 'TestVenue' + mask
        if (type === 'countdown') edit.countdownTargetIso = (alternate ? '2028' : '2029') + '-12-01T10:00:00Z'
        if (type === 'video') edit.videoUrl = '/qa/video-' + mask + '.mp4'
      }
      apply(doc, state, undefined, true)
      for (const { id, type } of nodes) {
        const { outerEl, textEditableEl: text, photoBgEl } = get(doc, id)
        const edit = state[id]
        if (originals.has(id)) {
          check(id, mask, type + '-style', formatting(outerEl, type) === originals.get(id))
          if (type === 'rsvp') check(id, mask, 'controls', outerEl.querySelector('input,select,textarea'))
          if (type === 'envelope') {
            for (const part of ['.flap', '.pocket', '.letter']) check(id, mask, part, outerEl.querySelector(part))
            if (coverId) {
              const img = outerEl.querySelector('.letter-image')
              const contain = alternate && !large
              check(id, mask, 'letter-photo', img && img.src.endsWith(state[coverId].imageUrl))
              check(id, mask, 'letter-fit', img && img.style.objectFit === (contain ? 'contain' : originalFits.get(img)))
              check(id, mask, 'letter-position', img && img.style.objectPosition === (contain ? '50% 50%' : state[coverId].bgPosition))
            }
          }
          if (type === 'qrgift') {
            check(id, mask, 'qr-box', get(doc, id).qrBoxEl)
            const roles = ['bride', 'groom'].filter((_, i) => mask & (1 << i))
            const qrBankAccounts = roles.map(role => ({
              role, qrImageUrl: '/api/v1/media/00000000-0000-4000-8000-00000000000' + Number(role === 'bride') + '/content',
            }))
            openLoveaGiftQrModal(doc, { qrBankAccounts })
            const dialog = doc.querySelector('[data-cl-gift-modal]')
            const sections = dialog.querySelectorAll('section')
            check(id, mask, 'qr-count', sections.length === roles.length)
            if (!roles.length) check(id, mask, 'empty', dialog.textContent.includes('chưa được cấu hình'))
            roles.forEach((role, i) => {
              const label = role === 'bride' ? 'Cô dâu' : 'Chú rể'
              const img = sections[i]?.querySelector('img')
              check(id, mask, 'qr-' + role, sections[i]?.querySelector('h3')?.textContent === label &&
                img?.alt === 'Mã QR ' + label && img.src.endsWith(qrBankAccounts[i].qrImageUrl) &&
                img.style.display === 'block' && img.style.height === 'auto' && img.style.width.includes('180px'))
            })
            dialog.querySelector('button').click()
            check(id, mask, 'qr-close', !dialog.isConnected)
          }
        }
        check(id, mask, 'hidden', outerEl && (outerEl.style.display === 'none') === edit.hidden)
        check(id, mask, 'opacity', outerEl?.style.opacity === String(edit.opacity))
        check(id, mask, 'position', outerEl?.style.left === edit.left + 'px' && outerEl.style.top === edit.top + 'px')
        check(id, mask, 'size', outerEl?.style.width === edit.width + 'px' && outerEl.style.height === edit.height + 'px')
        if (type === 'countdown') check(id, mask, type,
          outerEl?.querySelector('.countdown')?.dataset.loveaCountdownTarget === edit.countdownTargetIso)
        if (type === 'video') check(id, mask, type, outerEl?.querySelector('video')?.getAttribute('src') === edit.videoUrl)
        if (type === 'map') check(id, mask, type,
          outerEl?.querySelector('[data-cl-open-map-btn]')?.href.includes(edit.mapQuery))
        if (type === 'calendar') {
          const day = outerEl?.querySelector('[data-calendar-day="' + edit.calendarDays[0] + '"] .heart-date')
          check(id, mask, type, day && Boolean(outerEl.querySelector('[data-calendar-day="29"]')) === alternate)
        }
        if (type === 'text') {
          const color = mask & 4 ? 'rgb(18, 52, 86)' : 'rgb(101, 67, 33)'
          check(id, mask, 'text', text?.textContent === edit.text && text.style.color === color)
          for (const key of ['fontFamily', 'fontSize', 'fontWeight', 'textAlign', 'lineHeight', 'letterSpacing'])
            check(id, mask, key, text?.style[key] === edit[key])
        }
        if (type === 'photo') {
          const photo = photoBgEl || outerEl?.querySelector('[data-qr-replacement]')
          check(id, mask, 'photo', photo?.style.backgroundImage.includes(edit.imageUrl) &&
            photo.style.backgroundPosition === (alternate && !large ? '50% 50%' : edit.bgPosition))
          if (alternate) check(id, mask, 'crop', large
            ? /^150%( auto)?$/.test(photo?.style.backgroundSize)
            : photo?.style.backgroundSize === 'contain')
        }
      }
    }
    apply(doc, {}, undefined, true)
    check('canvas', null, 'reset', !doc.querySelector('[data-qr-replacement],[data-cl-dirty="1"]'))
    results.push({ width, checks, errors })
    frame.remove()
  }
  return results
}

async function run() {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin) return route.abort()
      if (url.pathname === '/qa') return route.fulfill({ contentType: 'text/html', body: '<body></body>' })
      return route.continue()
    })
    await page.goto(origin + '/qa')
    for (const file of fs.readdirSync(root).filter(name => name.endsWith('.json'))) {
      const manifest = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
      const { templateCode: code, sourceUrl, nodes } = manifest
      const roles = photos[path.basename(file, '.json').replace(/^cl-/, '')] || {}
      const coverId = Object.keys(roles).find(id => roles[id] === 'cover-couple')
      const results = await page.evaluate(exercise, { sourceUrl, coverId, nodes: nodes.map(({ id, type }) => ({ id, type })) })
      console.log(JSON.stringify({ code, layers: nodes.length, results }))
      if (results.some(result => result.errors.length)) process.exitCode = 1
    }
  } finally {
    await browser.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
