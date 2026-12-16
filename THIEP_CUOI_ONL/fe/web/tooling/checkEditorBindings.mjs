// Run with the local web and API servers running. No login or persistent drafts.
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'

const origin = 'http://127.0.0.1:5183'
const response = await fetch(origin + '/api/v1/templates/admin-catalog')
const { data: templates } = await response.json()
if (!templates?.length) throw new Error('Empty template catalog')
const browser = await chromium.launch()
const results = []
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  for (const { code, slug } of templates) {
    try {
      if (results.length % 10 === 0) await page.goto(origin + '/dang-nhap', { waitUntil: 'domcontentloaded' })
      const result = await page.evaluate(async slug => {
        const { createDefaultPageSettings, resolveLoveaTemplate } = await import('/src/features/lovea-editor/loveaAutosave.ts')
        const { scanLoveaNodes, applyDesignStateToCanvas, synchronizeSharedDataToOverrides } = await import('/src/features/lovea-editor/loveaCanvasBridge.ts')
        const template = resolveLoveaTemplate(slug)
        const settings = createDefaultPageSettings(template)
        const frame = document.createElement('iframe')
        frame.width = '390'
        frame.height = '844'
        try {
          const url = new URL(template.demoUrl, location.href)
          if (url.origin !== location.origin) throw new Error('Local templates only')
          const source = await fetch(url)
          if (!source.ok) throw new Error('Template unavailable')
          const html = await source.text()
          // No template scripts or remote assets in this isolated text regression.
          frame.sandbox = 'allow-same-origin'
          const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">`
          await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error('Frame load timed out')), 15000)
            frame.onload = () => { clearTimeout(timer); resolve() }
            frame.srcdoc = policy + html
            document.body.append(frame)
          })
          const doc = frame.contentDocument
          const nodes = scanLoveaNodes(doc)
          const fields = ['weddingDate', 'venueName', 'map', 'calendar', 'dayOfWeek', 'lunarDate']
          settings.venueAddress = 'Sảnh Sen QA'
          Object.assign(settings.sharedData, {
            weddingDate: '2028-08-19', venueName: 'Sảnh Sen QA', personalizedFields: fields
          })
          const design = synchronizeSharedDataToOverrides(nodes, {}, settings.sharedData, fields)
          applyDesignStateToCanvas(doc, design, settings, false, nodes)
          const text = doc.body.innerText.normalize('NFC')
          const deadlineCopy = /trước ngày\s+\d{1,2}\.\d{1,2}\.\d{4}|RSVP until \d/iu
          if (['cl-thiep-cuoi-59', 'cl-thiep-cuoi-127', 'cl-mau-den-trang'].includes(slug)) {
            if (deadlineCopy.test(text)) throw new Error('Unexpected sample RSVP deadline')
            settings.rsvpDeadline = '2028-07-17'
            applyDesignStateToCanvas(doc, design, settings, false, nodes)
            if (!/17\.07\.2028|17 July 2028/i.test(doc.body.innerText)) throw new Error('Missing RSVP deadline')
            settings.rsvpDeadline = ''
            applyDesignStateToCanvas(doc, design, settings, false, nodes)
            if (deadlineCopy.test(doc.body.innerText)) throw new Error('Deadline was not cleared')
          }
          const venue = /sảnh\s*sen\s*qa/iu.test(text)
          const year = text.includes('2028')
          const review = text.split('\n').filter(line =>
            /20(?!28)[2-5]\d|palace|promes center|adora center|tư gia|trung tâm tiệc cưới|happy banquet hall/iu.test(line))
          return { year, venue, review, nodes: nodes.length }
        } finally {
          frame.remove()
        }
      }, slug)
      results.push({ code, ...result })
    } catch (error) {
      results.push({ code, error: error.message })
    }
    if (results.length % 10 === 0) console.log(results.length, templates.length)
  }
} finally {
  await browser.close()
}
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(results, null, 2), { flag: 'wx' })
const failures = results.filter(row => !row.venue || !row.year || !row.nodes)
console.log({ total: results.length, failures, review: results.filter(row => row.review?.length).map(row => row.code) })
if (failures.length) process.exitCode = 1


