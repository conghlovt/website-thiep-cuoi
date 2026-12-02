import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Connect, type Plugin } from 'vite'
import { prepareCineLovePreviewHtml } from './src/features/invitation/legacyTemplatePreparation.js'
import type { SourceTemplate } from './src/features/invitation/sourceTemplateTypes.js'

function legacyTemplatesMiddlewarePlugin(): Plugin {
  const publicDir = path.resolve(import.meta.dirname || process.cwd(), 'public')
  const cineloveRoot = path.join(publicDir, 'legacy', 'cinelove', 'cinelove.me')
  const cineloveExternal = path.join(publicDir, 'legacy', 'cinelove', '_external')
  const readSourceTemplate = (slug: string): SourceTemplate | undefined => {
    const source = path.join(publicDir, 'legacy/cinelove/config', `${slug}.json`)
    if (!fs.existsSync(source)) return undefined
    const parsed = JSON.parse(fs.readFileSync(source, 'utf-8')) as SourceTemplate
    if (parsed?.media) {
      parsed.media = Object.fromEntries(
        Object.entries(parsed.media).filter(([, local]) => {
          if (!local) return false
          const diskPath = path.join(publicDir, local.split('?')[0].replace(/^\/+/, ''))
          return fs.existsSync(diskPath)
        })
      )
    }
    return parsed
  }

  // 1x1 PNG trong suốt hợp lệ (68 bytes) để không bao giờ trả về index.html (text/html) cho ảnh trang trí bị thiếu trong bản zip
  const TRANSPARENT_PNG_BUFFER = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==',
    'base64'
  )

  const getMimeType = (filePath: string): string => {
    const ext = path.extname(filePath).toLowerCase()
    switch (ext) {
      case '.js':
        return 'application/javascript; charset=utf-8'
      case '.css':
        return 'text/css; charset=utf-8'
      case '.json':
        return 'application/json; charset=utf-8'
      case '.svg':
        return 'image/svg+xml'
      case '.webp':
        return 'image/webp'
      case '.png':
        return 'image/png'
      case '.jpg':
      case '.jpeg':
      case '.jfif':
        return 'image/jpeg'
      case '.gif':
        return 'image/gif'
      case '.avif':
        return 'image/avif'
      case '.ico':
        return 'image/x-icon'
      case '.woff2':
        return 'font/woff2'
      case '.woff':
        return 'font/woff'
      case '.ttf':
        return 'font/ttf'
      case '.otf':
        return 'font/otf'
      case '.mp3':
        return 'audio/mpeg'
      default:
        return 'application/octet-stream'
    }
  }

  const createLegacyMiddleware = (): Connect.NextHandleFunction => {
    return (req, res, next) => {
      if (!req.url) return next()

      const parsed = new URL(req.url, 'http://127.0.0.1:5173')
      const pathname = decodeURIComponent(parsed.pathname)

      if (pathname === '/favicon.ico') {
        const directFavicon = path.join(publicDir, 'favicon.ico')
        if (!fs.existsSync(directFavicon)) {
          const svgFavicon = path.join(publicDir, 'favicon.svg')
          if (fs.existsSync(svgFavicon)) {
            res.statusCode = 200
            res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8')
            fs.createReadStream(svgFavicon).pipe(res)
          } else {
            res.statusCode = 204
            res.end()
          }
          return
        }
      }

      // Ảnh/tài nguyên có thật trong public/ (vd: /images/hero-phones-clean.png) → để Vite phục vụ,
      // tránh bị fallback thay bằng ảnh PNG trong suốt 1x1.
      if (!pathname.startsWith('/legacy/') && /\.(webp|png|jpg|jpeg|jfif|svg|gif|avif|ico)$/i.test(pathname)) {
        const directFile = path.join(publicDir, pathname.replace(/^\/+/, ''))
        if (fs.existsSync(directFile) && fs.statSync(directFile).isFile()) return next()
      }

        // Xử lý trang preview.html của CineLove: giữ nguyên 100% HTML/CSS SSR gốc,
        // loại bỏ Next.js hydration lỗi thiếu chunk và kích hoạt đầy đủ hiệu ứng mở màn, nhạc, cuộn trang & scroll-reveal
        if (pathname.startsWith('/legacy/cinelove/cinelove.me/template/') && pathname.endsWith('/preview.html')) {
          const filePath = path.join(publicDir, pathname.replace(/^\/+/, ''))
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            let html = fs.readFileSync(filePath, 'utf-8')
            const slug = pathname.split('/').at(-2) || ''
            html = prepareCineLovePreviewHtml(html, slug, readSourceTemplate(slug))
            res.statusCode = 200
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(html)
            return
          }
          res.statusCode = 404
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end('Template not found')
          return
        }

        // Xử lý các đường dẫn tuyệt đối /_next/, /images/, /fonts/, /font/, /_external/ từ các trang mẫu thiệp
        if (
          pathname.startsWith('/_next/') ||
          pathname.startsWith('/images/') ||
          pathname.startsWith('/fonts/') ||
          pathname.startsWith('/font/') ||
          pathname.startsWith('/_external/')
        ) {
          // Ánh xạ 2 icon thanh công cụ dưới cùng của CineLove bị thiếu trong bản zip
          if (pathname === '/_next/static/media/gift-box.7c16c184.png') {
            const giftFallback = path.join(cineloveExternal, 'assets.cinelove.me/gifts/thumb/biubiu.png')
            if (fs.existsSync(giftFallback)) {
              res.statusCode = 200
              res.setHeader('Content-Type', 'image/png')
              fs.createReadStream(giftFallback).pipe(res)
              return
            }
          }
          if (pathname === '/_next/static/media/like.b9cae076.png') {
            const heartFallback = path.join(cineloveExternal, 'assets.cinelove.me/assets/plugins/calen_heart_1.png')
            if (fs.existsSync(heartFallback)) {
              res.statusCode = 200
              res.setHeader('Content-Type', 'image/png')
              fs.createReadStream(heartFallback).pipe(res)
              return
            }
          }

          const candidates: string[] = []
          const relPath = pathname.replace(/^\/+/, '')

          if (pathname.startsWith('/_external/')) {
            const extRel = pathname.replace(/^\/_external\/+/, '')
            candidates.push(path.join(cineloveExternal, extRel))
          } else {
            candidates.push(path.join(cineloveRoot, relPath))

            // CineLove lưu các file có query ?dpl=xxx thành .dpl_xxx.js hoặc .dpl_xxx.css
            const dpl = parsed.searchParams.get('dpl')
            if (dpl) {
              const ext = path.extname(relPath)
              const baseWithoutExt = relPath.slice(0, -ext.length)
              candidates.push(path.join(cineloveRoot, `${baseWithoutExt}.dpl_${dpl}${ext}`))
            }
          }

          for (const candidate of candidates) {
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
              res.statusCode = 200
              res.setHeader('Content-Type', getMimeType(candidate))
              fs.createReadStream(candidate).pipe(res)
              return
            }
          }

          // Nếu không tìm thấy trực tiếp nhưng thuộc _next/static của CineLove (có hậu tố .dpl_* bất kỳ)
          if (pathname.startsWith('/_next/static/')) {
            const ext = path.extname(relPath)
            const dir = path.join(cineloveRoot, path.dirname(relPath))
            const baseName = path.basename(relPath, ext)
            if (fs.existsSync(dir)) {
              const matched = fs
                .readdirSync(dir)
                .find((f) => f.startsWith(`${baseName}.dpl_`) && f.endsWith(ext))
              if (matched) {
                const fullMatch = path.join(dir, matched)
                res.statusCode = 200
                res.setHeader('Content-Type', getMimeType(fullMatch))
                fs.createReadStream(fullMatch).pipe(res)
                return
              }
            }
          }

          // Không bao giờ để các yêu cầu hình ảnh bị rơi xuống SPA fallback (trả về index.html gây icon ảnh lỗi)
          if (/\.(webp|png|jpg|jpeg|jfif|svg|gif|avif|ico)$/i.test(pathname)) {
            res.statusCode = 200
            res.setHeader('Content-Type', 'image/png')
            res.setHeader('Cache-Control', 'public, max-age=3600')
            res.end(TRANSPARENT_PNG_BUFFER)
            return
          }
        }

      next()
    }
  }

  return {
    name: 'legacy-templates-middleware',
    writeBundle(options) {
      const outputDir = path.resolve(import.meta.dirname || process.cwd(), options.dir || 'dist')
      const templateDir = path.join(cineloveRoot, 'template')
      if (fs.existsSync(templateDir)) {
        for (const entry of fs.readdirSync(templateDir, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue
          const source = path.join(templateDir, entry.name, 'preview.html')
          if (!fs.existsSync(source)) continue
          const destination = path.join(outputDir, 'legacy/cinelove/cinelove.me/template', entry.name, 'preview.html')
          fs.mkdirSync(path.dirname(destination), { recursive: true })
          fs.writeFileSync(destination, prepareCineLovePreviewHtml(fs.readFileSync(source, 'utf-8'), entry.name, readSourceTemplate(entry.name)))
        }
      }
    },
    configureServer(server) {
      server.middlewares.use(createLegacyMiddleware())
    },
    configurePreviewServer(server) {
      server.middlewares.use(createLegacyMiddleware())
    },
  }
}

export default defineConfig({
  plugins: [legacyTemplatesMiddlewarePlugin(), react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    proxy: {
      '/api/v1': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
