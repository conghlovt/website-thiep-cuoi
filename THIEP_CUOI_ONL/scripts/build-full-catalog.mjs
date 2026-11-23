import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const publicDir = path.join(rootDir, 'frontend', 'public')

const chungdoiTemplatesDir = path.join(publicDir, 'legacy', 'chungdoi', 'chungdoi.com', 'vi', 'mau-thiep')
const cineloveTemplatesDir = path.join(publicDir, 'legacy', 'cinelove', 'cinelove.me', 'template')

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

// 1. Quét tất cả mẫu Chung Đôi (95 mẫu)
if (fs.existsSync(chungdoiTemplatesDir)) {
  const files = fs.readdirSync(chungdoiTemplatesDir).filter((f) => f.endsWith('.html') && f !== 'index.html')
  let cdIndex = 1
  for (const file of files) {
    const slug = file.replace(/\.html$/, '')
    const demoPath = path.join(chungdoiTemplatesDir, slug, 'demo.html')
    if (!fs.existsSync(demoPath)) continue

    const html = fs.readFileSync(path.join(chungdoiTemplatesDir, file), 'utf8')

    // Tìm JSON-LD CreativeWork
    let name = slug
    let description = ''
    let rawCategory = ''
    const ldMatches = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || []
    for (const ldBlock of ldMatches) {
      try {
        const jsonText = ldBlock.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '')
        const parsed = JSON.parse(jsonText)
        if (parsed['@type'] === 'CreativeWork') {
          if (parsed.name) name = parsed.name
          if (parsed.description) description = parsed.description
          if (parsed.category) rawCategory = parsed.category
        }
      } catch {
        // Bỏ qua block lỗi
      }
    }

    // Tìm ảnh portrait local
    let thumbnailUrl = ''
    const portraitMatch = html.match(/src="\.\.\/\.\.\/\.\.\/_external\/(assets\.chungdoi\.com\/template-previews\/vi\/portrait\/[^"]+)"/)
    if (portraitMatch) {
      thumbnailUrl = `/legacy/chungdoi/_external/${portraitMatch[1]}`
    } else {
      const landscapeMatch = html.match(/https:\/\/(assets\.chungdoi\.com\/template-previews\/vi\/landscape\/[^"]+)/)
      if (landscapeMatch) {
        thumbnailUrl = `/legacy/chungdoi/_external/${landscapeMatch[1]}`
      }
    }

    // Tìm ảnh showcase
    let showcaseUrl = ''
    const showcaseMatch = html.match(/src="\.\.\/\.\.\/\.\.\/_external\/(assets\.chungdoi\.com\/template-showcase\/vi\/[^"]+)"/)
    if (showcaseMatch) {
      showcaseUrl = `/legacy/chungdoi/_external/${showcaseMatch[1]}`
    }

    // Tìm các badge
    const badgeMatches = [...html.matchAll(/<span class="badge badge-sm[^"]*">([^<]+)<\/span>/g)]
    const tags = badgeMatches.map((m) => decodeHtmlEntities(m[1])).filter(Boolean)
    if (tags.length === 0) {
      tags.push('Mở phong bì 3D', 'Bản đồ & RSVP', 'Mừng cưới QR')
    }

    const code = `CD-${String(cdIndex).padStart(2, '0')}`
    const style = inferStyle(`${name} ${description} ${tags.join(' ')}`, rawCategory)
    const { colorTag, primaryColor, accentColor } = inferColorInfo(`${name} ${description} ${tags.join(' ')}`)

    catalog.push({
      id: `cd-${slug}`,
      code,
      slug: `cd-${slug}`,
      originalSlug: slug,
      name,
      source: 'CHUNGDOI',
      eventType: 'WEDDING',
      genreLabel: 'Thiệp cưới',
      style,
      tier: 'FREE',
      tierLabel: 'Tạo miễn phí',
      primaryColor,
      accentColor,
      colorTag,
      thumbnailUrl,
      showcaseUrl: showcaseUrl || thumbnailUrl,
      demoUrl: `/legacy/chungdoi/chungdoi.com/vi/mau-thiep/${slug}/demo.html`,
      detailUrl: `/legacy/chungdoi/chungdoi.com/vi/mau-thiep/${slug}.html`,
      description: description || `Mẫu thiệp cưới ${name} từ bộ sưu tập Chung Đôi với hiệu ứng mở thiệp, lịch cưới, bản đồ và xác nhận tham dự.`,
      tags: tags.slice(0, 5),
      viewsCount: 18500 + ((cdIndex * 1379) % 42000),
      likesCount: 620 + ((cdIndex * 83) % 1900),
      usesCount: 3400 + ((cdIndex * 419) % 15000),
      hasMusic: true,
      hasEnvelope: true,
      hasRsvp: true,
      hasQrGift: true,
      isFeatured: cdIndex <= 12,
    })
    cdIndex++
  }
}

// 2. Quét tất cả mẫu CineLove (188 mẫu)
if (fs.existsSync(cineloveTemplatesDir)) {
  const files = fs.readdirSync(cineloveTemplatesDir).filter((f) => f.endsWith('.html'))
  // Sắp xếp tự nhiên để thiep-cuoi-165..1 hoặc theo thứ tự hợp lý
  files.sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }))

  let clIndex = 1
  for (const file of files) {
    const slug = file.replace(/\.html$/, '')
    const previewPath = path.join(cineloveTemplatesDir, slug, 'preview.html')
    if (!fs.existsSync(previewPath)) continue

    const html = fs.readFileSync(path.join(cineloveTemplatesDir, file), 'utf8')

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

    catalog.push({
      id: `cl-${slug}`,
      code,
      slug: `cl-${slug}`,
      originalSlug: slug,
      name,
      source: 'CINELOVE',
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
      demoUrl: `/legacy/cinelove/cinelove.me/template/${slug}/preview.html`,
      detailUrl: `/legacy/cinelove/cinelove.me/template/${slug}.html`,
      description: description || `Mẫu ${name} từ bộ sưu tập CineLove với hiệu ứng mở thiệp điện ảnh, nhạc nền và xác nhận tham dự.`,
      tags: tags.length > 0 ? tags.slice(0, 5) : ['Hiệu ứng mở màn', 'Nhạc nền', 'Bản đồ & RSVP'],
      viewsCount,
      likesCount,
      usesCount,
      hasMusic: true,
      hasEnvelope: true,
      hasRsvp: true,
      hasQrGift: true,
      isFeatured: eventType === 'WEDDING' && clIndex > 140 && clIndex <= 156,
    })
    clIndex++
  }
}

// Sắp xếp để các mẫu nổi bật và thiệp cưới mới nhất lên đầu
catalog.sort((a, b) => {
  if (a.eventType === 'WEDDING' && b.eventType !== 'WEDDING') return -1
  if (a.eventType !== 'WEDDING' && b.eventType === 'WEDDING') return 1
  return b.viewsCount - a.viewsCount
})

const outPath = path.join(rootDir, 'frontend', 'src', 'services', 'fullTemplateCatalog.json')
fs.writeFileSync(outPath, JSON.stringify(catalog, null, 2), 'utf8')

const cdCount = catalog.filter((t) => t.source === 'CHUNGDOI').length
const clCount = catalog.filter((t) => t.source === 'CINELOVE').length
const weddingCount = catalog.filter((t) => t.eventType === 'WEDDING').length
console.log(`Đã tạo danh mục đầy đủ: tổng ${catalog.length} mẫu (Chung Đôi: ${cdCount}, CineLove: ${clCount}, Thiệp cưới: ${weddingCount}) -> ${outPath}`)

