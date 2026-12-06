import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkCatalogs, readFrontendCatalog, syncBackendCatalog, writeCatalogs } from './catalog-files.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const publicDir = path.join(rootDir, 'fe/web', 'public')

const modes = ['--sync-catalog', '--check-catalog', '--sync-covers'].filter(flag => process.argv.includes(flag))
if (modes.length > 1) throw new Error('Choose only one catalog operation')
if (modes[0] === '--check-catalog') {
  const result = checkCatalogs(rootDir)
  console.log(result.equal ? `Catalogs match (${result.count} templates)` : 'Frontend and backend catalogs differ; run npm run catalog:sync from the app root')
  process.exit(result.equal ? 0 : 1)
}
if (modes[0] === '--sync-catalog') {
  const count = syncBackendCatalog(rootDir)
  console.log(`Synchronized ${count} templates from the reviewed frontend catalog to backend`)
  process.exit(0)
}

const retiredSlugs = new Set(JSON.parse(fs.readFileSync(path.join(rootDir, 'fe/web/src/services/retiredTemplateSlugs.json'), 'utf8')))

// Physical imported assets retain their provenance; public catalog URLs use Lovea.
const archivedTemplatesDir = path.join(publicDir, 'legacy', 'cinelove', 'cinelove.me', 'template')
const archivedTemplatePrefix = '/legacy/cinelove/cinelove.me/template/'
const loveaTemplatePrefix = '/templates/lovea/'
const sourceAliases = new Set(['LOVEA', 'CINELOVE', 'CHUNGDOI'])
const canonicalTemplateUrl = url => typeof url === 'string' && url.startsWith(archivedTemplatePrefix)
  ? loveaTemplatePrefix + url.slice(archivedTemplatePrefix.length) : url

// Replacement covers are the authority for catalog thumbnails and opening filters.
function applyCoverCatalogUpdates(items) {
  items = items.filter(item => !retiredSlugs.has(item.originalSlug))
  for (const item of items) {
    if (sourceAliases.has(String(item.source).trim().toUpperCase())) item.source = 'LOVEA'
    item.demoUrl = canonicalTemplateUrl(item.demoUrl)
    item.detailUrl = canonicalTemplateUrl(item.detailUrl)
  }
  const invitationDir = path.join(rootDir, 'fe/web', 'src', 'features', 'invitation')
  const profiles = Object.assign({}, ...['weddingCoverV5Profiles.json', 'portraitEntryProfiles.json', 'editorialEntryProfiles.json', 'folioEntryProfiles.json', 'experimentalEntryProfiles.json', 'illustratedEntryProfiles.json']
    .map(file => JSON.parse(fs.readFileSync(path.join(invitationDir, file), 'utf8'))))
  const effects = {
    autumn: ['BOOK', 'Lật bìa mùa thu & Dolly-In'],
    doors: ['SLIDING_DOOR', 'Mở song môn hỷ sự'],
    fold: ['ENVELOPE', 'Mở bìa gập'],
    vellum: ['CURTAIN', 'Vén giấy can mờ'],
    ribbon: ['CURTAIN', 'Kéo ruy băng đỏ mở thiệp'],
    tag: ['MOTION_INTRO', 'Kéo thẻ Hỷ đỏ mở bìa'],
    diptych: ['SLIDING_DOOR', 'Mở dấu ấn Hỷ & Diptych đỏ đô'],
    album: ['BOOK', 'Lật bìa album'],
    'blush-envelope': ['ENVELOPE', 'Mở phong bì hồng'],
    'rose-seal': ['BOOK', 'Mở từ nếp bìa hoa hồng'],
    'silver-vellum': ['PHOTO_FRAME', 'Mở bìa ảnh Silver Light'],
  }
  const designEffects = {
    envelope: ['ENVELOPE', 'Mở nắp phong thư và rút thiệp'],
    'garden-doors': ['SLIDING_DOOR', 'Mở hai cánh giấy xanh'],
    'sea-frame': ['PHOTO_FRAME', 'Mở bìa ảnh biển'],
    'arch-vellum': ['CURTAIN', 'Vén giấy can khung vòm'],
    'blush-fold': ['ENVELOPE', 'Kéo đai hồng và mở cánh thiệp'],
    'print-reveal': ['CURTAIN', 'Mở bìa in theo nếp giấy'],
    'paper-window': ['PHOTO_FRAME', 'Mở rộng cửa sổ ảnh'],
    'album-leaf': ['PHOTO_FRAME', 'Lật bìa album'],
  }
  for (const item of items) {
    const profile = profiles[item.originalSlug]
    if (!profile || item.source !== 'LOVEA') continue
    const effect = profile.catalogOpeningType
      ? [profile.catalogOpeningType, profile.catalogOpeningLabel]
      : profile.coverDesign ? designEffects[profile.coverDesign] : effects[profile.effect]
    if (!effect) throw new Error(`Unknown cover effect: ${profile.effect}`)
    const thumbnail = `/images/covers/v5/${profile.code}/preview.jpg`
    if (!fs.existsSync(path.join(publicDir, thumbnail))) throw new Error(`Missing cover preview: ${thumbnail}`)
    item.thumbnailUrl = thumbnail
    item.hasEnvelope = true
    if (profile.coverComposition?.startsWith('avant-')) item.demoUrl = item.demoUrl.split('?')[0] + '?cover=avant-1'
    if (profile.coverComposition?.startsWith('illustrated-')) item.demoUrl = item.demoUrl.split('?')[0] + '?cover=illustrated-1'
    ;[item.openingEffectType, item.openingEffectLabel] = effect
    if (profile.catalogOpeningLabel) item.openingEffectLabel = profile.catalogOpeningLabel
  }
  return items
}

// Update only the existing cover entries, preserving all other curated catalog data.
if (process.argv.includes('--sync-covers')) {
  const { items } = readFrontendCatalog(rootDir)
  writeCatalogs(rootDir, applyCoverCatalogUpdates(items))
  console.log('Synchronized replacement covers in frontend and backend catalogs')
  process.exit(0)
}

function inferColorInfo(text) {
  const lower = text.toLowerCase()
  if (lower.includes('đỏ') || lower.includes('rượu vang') || lower.includes('burgundy') || lower.includes('hỷ') || lower.includes('son')) {
    return { colorTag: 'DO_HY', primaryColor: '#8f1d2c', accentColor: '#f3d8b6' }
  }
  if (lower.includes('hồng') || lower.includes('pink') || lower.includes('blush') || lower.includes('pastel') || lower.includes('đào')) {
    return { colorTag: 'HONG_PASTEL', primaryColor: '#c86d7d', accentColor: '#fcebef' }
  }
  if (lower.includes('xanh lá') || lower.includes('xanh rừng') || lower.includes('sage') || lower.includes('vườn') || lower.includes('forest') || lower.includes('green') || lower.includes('xanh')) {
    if (lower.includes('xanh dương') || lower.includes('xanh biển') || lower.includes('navy') || lower.includes('blue') || lower.includes('thanh hoa')) {
      return { colorTag: 'XANH_DUONG', primaryColor: '#2c5282', accentColor: '#e6f0fa' }
    }
    return { colorTag: 'XANH_LA', primaryColor: '#3f624d', accentColor: '#eaf2ec' }
  }
  if (lower.includes('xanh dương') || lower.includes('biển') || lower.includes('navy') || lower.includes('blue')) {
    return { colorTag: 'XANH_DUONG', primaryColor: '#2c5282', accentColor: '#e6f0fa' }
  }
  if (lower.includes('đen') || lower.includes('black') || lower.includes('dark') || lower.includes('tối')) {
    return { colorTag: 'DEN_SANG_TRONG', primaryColor: '#222020', accentColor: '#d4af37' }
  }
  if (lower.includes('vàng') || lower.includes('gold') || lower.includes('nâu') || lower.includes('kem') || lower.includes('beige') || lower.includes('cổ điển') || lower.includes('hoàng gia')) {
    return { colorTag: 'KEM_VANG', primaryColor: '#9c7a44', accentColor: '#f7f0e4' }
  }
  return { colorTag: 'TRANG_TINH_KHIET', primaryColor: '#8b5e5e', accentColor: '#f5ebe6' }
}

function inferStyle(text, rawCategory = '') {
  const lower = (text + ' ' + rawCategory).toLowerCase()
  if (lower.includes('truyền thống') || lower.includes('traditional') || lower.includes('hỷ') || lower.includes('long phụng') || lower.includes('đông á') || lower.includes('cổ phục') || lower.includes('lễ giáo')) {
    return 'TRADITIONAL'
  }
  if (lower.includes('hoa') || lower.includes('vườn') || lower.includes('floral') || lower.includes('garden') || lower.includes('thiên nhiên') || lower.includes('lá')) {
    return 'FLORAL'
  }
  if (lower.includes('sang trọng') || lower.includes('luxury') || lower.includes('hoàng gia') || lower.includes('lâu đài') || lower.includes('baroque') || lower.includes('cung điện') || lower.includes('quý tộc')) {
    return 'LUXURY'
  }
  if (lower.includes('điện ảnh') || lower.includes('cinematic') || lower.includes('magazine') || lower.includes('tạp chí') || lower.includes('film') || lower.includes('photobooth')) {
    return 'CINEMATIC'
  }
  if (lower.includes('tối giản') || lower.includes('minimal') || lower.includes('clean') || lower.includes('đơn giản') || lower.includes('tinh gọn')) {
    return 'MINIMAL'
  }
  if (lower.includes('hiện đại') || lower.includes('modern') || lower.includes('trẻ trung')) {
    return 'MODERN'
  }
  return 'ROMANTIC'
}

function inferEventType(slug, genreText) {
  const s = (slug + ' ' + genreText).toLowerCase()
  if (s.includes('thiep-cuoi') || s.includes('thiệp cưới')) {
    return { eventType: 'WEDDING', genreLabel: 'Thiệp cưới' }
  }
  if (s.includes('sinh-nhat') || s.includes('thoi-noi') || s.includes('sinh nhật') || s.includes('thôi nôi')) {
    return { eventType: 'BIRTHDAY', genreLabel: 'Sinh nhật & Thôi nôi' }
  }
  if (s.includes('tot-nghiep') || s.includes('ky-yeu') || s.includes('tốt nghiệp') || s.includes('kỷ yếu')) {
    return { eventType: 'GRADUATION', genreLabel: 'Tốt nghiệp & Kỷ yếu' }
  }
  return { eventType: 'EVENT', genreLabel: genreText || 'Sự kiện & Dịp lễ' }
}

function decodeHtmlEntities(str) {
  if (!str) return ''
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<!--\s*-->/g, '')
    .trim()
}

const catalog = []
const frontendPath = path.join(rootDir, 'fe/web/src/services/fullTemplateCatalog.json')
const curatedById = new Map(fs.existsSync(frontendPath)
  ? readFrontendCatalog(rootDir).items.map(item => [item.id, item])
  : [])

// Discover the imported template collection while retaining stable template IDs.
if (fs.existsSync(archivedTemplatesDir)) {
  const files = fs.readdirSync(archivedTemplatesDir).filter((f) => f.endsWith('.html') && !retiredSlugs.has(f.replace(/\.html$/, '')))
  // Sắp xếp tự nhiên để thiep-cuoi-165..1 hoặc theo thứ tự hợp lý
  files.sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }))

  let clIndex = 1
  for (const file of files) {
    const slug = file.replace(/\.html$/, '')
    const previewPath = path.join(archivedTemplatesDir, slug, 'preview.html')
    if (!fs.existsSync(previewPath)) continue

    const html = fs.readFileSync(path.join(archivedTemplatesDir, file), 'utf8')

    let name = slug
    let code = `CL-${clIndex}`
    let description = ''
    let genre = 'Thiệp cưới'
    let viewsCount = 15000
    let likesCount = 500
    let isFree = false

    const ldMatches = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || []
    for (const ldBlock of ldMatches) {
      try {
        const jsonText = ldBlock.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '')
        const parsed = JSON.parse(jsonText)
        if (parsed['@type'] === 'CreativeWork') {
          if (parsed.name) name = parsed.name
          if (parsed.identifier) code = parsed.identifier
          if (parsed.description) description = parsed.description
          if (parsed.genre) genre = parsed.genre
          if (typeof parsed.isAccessibleForFree === 'boolean') isFree = parsed.isAccessibleForFree
          if (Array.isArray(parsed.interactionStatistic)) {
            for (const stat of parsed.interactionStatistic) {
              if (stat.interactionType?.includes('ViewAction')) viewsCount = Number(stat.userInteractionCount) || viewsCount
              if (stat.interactionType?.includes('LikeAction')) likesCount = Number(stat.userInteractionCount) || likesCount
            }
          }
        }
      } catch {
        // Bỏ qua block lỗi
      }
    }

    // Tìm gói dịch vụ (Miễn phí / Gói Basic / Gói Pro / Gói VIP)
    let tierLabel = isFree ? 'Miễn phí' : 'Gói Basic'
    const badgeMatch = html.match(/class="Display_badge__[^"]*">([^<]+)<\/span>/)
    if (badgeMatch) {
      tierLabel = decodeHtmlEntities(badgeMatch[1])
    }
    let tier = 'BASIC'
    if (tierLabel.toLowerCase().includes('miễn phí') || isFree) {
      tier = 'FREE'
    } else if (tierLabel.toLowerCase().includes('pro') || tierLabel.toLowerCase().includes('vip') || tierLabel.toLowerCase().includes('premium')) {
      tier = 'PREMIUM'
    }

    // Tìm poster local
    let thumbnailUrl = ''
    const posterMatch = html.match(/class="templateDetail_poster__[^"]*"[^>]+src="\.\.\/\.\.\/_external\/([^"]+)"/)
    if (posterMatch) {
      thumbnailUrl = `/legacy/cinelove/_external/${posterMatch[1]}`
    } else {
      const ogMatch = html.match(/property="og:image"\s+content="https:\/\/(assets\.cinelove\.me\/[^"]+)"/)
      if (ogMatch) {
        thumbnailUrl = `/legacy/cinelove/_external/${ogMatch[1]}`
      }
    }

    // Tìm danh sách tính năng
    const featureMatches = [...html.matchAll(/class="templateDetail_featureLabel__[^"]*">([^<]+)<\/span>/g)]
    const tags = featureMatches.map((m) => decodeHtmlEntities(m[1])).filter(Boolean)

    // Tìm lượt dùng
    let usesCount = Math.round(viewsCount * 1.4)
    const statsMatches = [...html.matchAll(/<strong>([\d.]+)<\/strong>\s*lượt dùng/g)]
    if (statsMatches[0]) {
      usesCount = Number(statsMatches[0][1].replace(/\./g, '')) || usesCount
    }

    const { eventType, genreLabel } = inferEventType(slug, genre)
    const style = inferStyle(`${name} ${description} ${tags.join(' ')}`, genre)
    const { colorTag, primaryColor, accentColor } = inferColorInfo(`${name} ${description}`)

    const generated = {
      id: `cl-${slug}`,
      code,
      slug: `cl-${slug}`,
      originalSlug: slug,
      name,
      source: 'LOVEA',
      eventType,
      genreLabel,
      style,
      tier,
      tierLabel,
      primaryColor,
      accentColor,
      colorTag,
      thumbnailUrl,
      showcaseUrl: thumbnailUrl,
      demoUrl: `${loveaTemplatePrefix}${slug}/preview.html`,
      detailUrl: `${loveaTemplatePrefix}${slug}.html`,
      description: description || `Mẫu ${name} từ bộ sưu tập Lovea với hiệu ứng mở thiệp điện ảnh, nhạc nền và xác nhận tham dự.`,
      tags: tags.length > 0 ? tags.slice(0, 5) : ['Hiệu ứng mở màn', 'Nhạc nền', 'Bản đồ & RSVP'],
      viewsCount,
      likesCount,
      usesCount,
      hasMusic: true,
      hasEnvelope: true,
      hasRsvp: true,
      hasQrGift: true,
      isFeatured: eventType === 'WEDDING' && clIndex > 140 && clIndex <= 156,
    }
    // Fill new source entries without discarding reviewed names, taxonomy or custom metadata.
    catalog.push({ ...generated, ...curatedById.get(generated.id) })
    clIndex++
  }
}

// Sắp xếp để các mẫu nổi bật và thiệp cưới mới nhất lên đầu
catalog.sort((a, b) => {
  if (a.eventType === 'WEDDING' && b.eventType !== 'WEDDING') return -1
  if (a.eventType !== 'WEDDING' && b.eventType === 'WEDDING') return 1
  return b.viewsCount - a.viewsCount
})

writeCatalogs(rootDir, applyCoverCatalogUpdates(catalog))

const loveaCount = catalog.filter((t) => t.source === 'LOVEA').length
const weddingCount = catalog.filter((t) => t.eventType === 'WEDDING').length
console.log(`Đã tạo danh mục đầy đủ cho frontend và backend: tổng ${catalog.length} mẫu (Lovea: ${loveaCount}, Thiệp cưới: ${weddingCount})`)

