import fs from 'node:fs'
import path from 'node:path'
import type { Connect, Plugin } from 'vite'
import { prepareLoveaPreviewHtml } from '../src/features/invitation/legacyTemplatePreparation.js'
import { resolveCleanTemplateImageUrl } from '../src/features/invitation/templateCleanImages.js'
import type { SourceTemplate } from '../src/features/invitation/sourceTemplateTypes.js'
import { PreparedTemplateCache } from './preparedTemplateCache.js'
import { canonicalLoveaAssetPath } from '../src/utils/loveaAssetPath.js'
import { ARCHIVED_TEMPLATE_PREFIX, LOVEA_TEMPLATE_PREFIX, createLoveaDetailRedirect, resolveLoveaTemplatePath, withArchivedTemplateBase } from './templateUrlAliases.js'

export function legacyTemplatesMiddlewarePlugin(projectRoot: string): Plugin {
  const preparedTemplates = new PreparedTemplateCache()
  const publicDir = path.resolve(projectRoot, 'public')
  const archivedRoot = path.join(publicDir, 'legacy', 'cinelove', 'cinelove.me')
  const archivedExternal = path.join(publicDir, 'legacy', 'cinelove', '_external')
  const realPublicDir = fs.existsSync(publicDir) ? fs.realpathSync(publicDir) : publicDir
  const isInsideDirectory = (directory: string, filePath: string): boolean => {
    const relative = path.relative(directory, filePath)
    return relative === '' || (!path.isAbsolute(relative) && relative !== '..' && !relative.startsWith(`..${path.sep}`))
  }
  const isGoogleCredentialsPath = (filePath: string): boolean =>
    /^client_secret.*\.json$/i.test(filePath.replace(/\\/g, '/').split('/').at(-1) || '')
  const isPublicPath = (filePath: string): boolean => {
    if (!isInsideDirectory(publicDir, filePath) || isGoogleCredentialsPath(filePath)) return false
    try {
      const realPath = fs.realpathSync(filePath)
      return isInsideDirectory(realPublicDir, realPath) && !isGoogleCredentialsPath(realPath)
    } catch {
      return false
    }
  }
  const isPublicFile = (filePath: string): boolean => isPublicPath(filePath) && fs.statSync(filePath).isFile()
  const readSourceTemplate = (slug: string): SourceTemplate | undefined => {
    const source = path.join(publicDir, 'legacy/cinelove/config', `${slug}.json`)
    if (!isPublicFile(source)) return undefined
    const parsed = JSON.parse(fs.readFileSync(source, 'utf-8')) as SourceTemplate
    if (parsed?.media) {
      parsed.media = Object.fromEntries(
        Object.entries(parsed.media).map(([key, local]) => [key, local ? resolveCleanTemplateImageUrl(local) : local] as const).filter(([, local]) => {
          if (!local) return false
          const diskPath = path.join(publicDir, local.split('?')[0].replace(/^\/+/, ''))
          return isPublicFile(diskPath)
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

      let parsed: URL
      let pathname: string
      let loveaAlias: string | undefined
      try {
        parsed = new URL(req.url, 'http://127.0.0.1:5183')
        pathname = decodeURIComponent(parsed.pathname)
        // Inspect the unnormalized path too, so encoded/raw dot segments cannot
        // leave the alias namespace before the archive containment check runs.
        const requestedPath = req.url.startsWith('/') ? decodeURIComponent(req.url.split(/[?#]/)[0]) : pathname
        loveaAlias = resolveLoveaTemplatePath(requestedPath) || resolveLoveaTemplatePath(pathname)
      } catch {
        res.statusCode = 400
        res.end('Invalid request path')
        return
      }
      if (loveaAlias) pathname = loveaAlias
      const canonicalAsset = canonicalLoveaAssetPath(pathname)
      if (canonicalAsset !== pathname && isPublicFile(path.join(publicDir, canonicalAsset))) {
        res.statusCode = 302
        res.setHeader('Location', canonicalAsset + parsed.search)
        res.end()
        return
      }
      // Retired internal setup guides must not fall back to the public SPA.
      if (pathname === '/screenshots/lovea-account-setup.html' || pathname === '/screenshots/lovea-oauth-setup.md') {
        res.statusCode = 410
        res.setHeader('Cache-Control', 'no-store')
        res.end()
        return
      }
      // This middleware reads files itself, before Vite's filesystem checks.
      if (isGoogleCredentialsPath(pathname) || !isInsideDirectory(publicDir, path.join(publicDir, pathname.replace(/^\/+/, '')))) {
        res.statusCode = 403
        res.end('Forbidden')
        return
      }

      const replacement = resolveCleanTemplateImageUrl(pathname)
      if (replacement !== pathname && replacement.startsWith('/') && isPublicFile(path.join(publicDir, replacement))) {
        res.statusCode = 302
        res.setHeader('Location', replacement)
        res.end()
        return
      }

      // Saved detail-page bookmarks lead to the branded prepared wedding, while
      // the archived source file stays immutable and is never read as product UI.
      const nativeDetail = !loveaAlias && pathname.startsWith(ARCHIVED_TEMPLATE_PREFIX)
        ? pathname.slice(ARCHIVED_TEMPLATE_PREFIX.length) : undefined
      if (nativeDetail && !nativeDetail.includes('/') && nativeDetail !== 'preview.html' && nativeDetail.endsWith('.html')) {
        const slug = nativeDetail.slice(0, -5)
        const preview = path.join(archivedRoot, 'template', slug, 'preview.html')
        const unsafeCharacter = Array.from(slug).some(character => {
          const code = character.charCodeAt(0)
          return character === '\\' || code < 32 || code === 127
        })
        if (slug && slug !== '.' && slug !== '..' && !unsafeCharacter && isPublicFile(preview)) {
          res.statusCode = 302
          res.setHeader('Location', LOVEA_TEMPLATE_PREFIX + encodeURIComponent(slug) + '/preview.html' + parsed.search)
          res.setHeader('Cache-Control', 'no-store')
          res.end()
        } else {
          res.statusCode = 404
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end('Template not found')
        }
        return
      }

      if (pathname === '/favicon.ico') {
        const directFavicon = path.join(publicDir, 'favicon.ico')
        if (!isPublicFile(directFavicon)) {
          const svgFavicon = path.join(publicDir, 'favicon.svg')
          if (isPublicFile(svgFavicon)) {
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
        if (isPublicFile(directFile)) return next()
      }

        // Prepare Lovea previews from the preserved source HTML/CSS,
        // loại bỏ Next.js hydration lỗi thiếu chunk và kích hoạt đầy đủ hiệu ứng mở màn, nhạc, cuộn trang & scroll-reveal
        if (pathname.startsWith('/legacy/cinelove/cinelove.me/template/') && pathname.endsWith('/preview.html')) {
          const filePath = path.join(publicDir, pathname.replace(/^\/+/, ''))
          if (isPublicFile(filePath)) {
            const slug = pathname.split('/').at(-2) || ''
            // Validate paths/media on every request. Only the expensive HTML
            // preparation is reused; changes to source/config/media invalidate it.
            const source = readSourceTemplate(slug)
            const stat = fs.statSync(filePath)
            const version = JSON.stringify([stat.mtimeMs, stat.size, source])
            const html = preparedTemplates.getOrCreate(slug, version, () =>
              prepareLoveaPreviewHtml(fs.readFileSync(filePath, 'utf-8'), slug, source))
            res.statusCode = 200
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(loveaAlias ? withArchivedTemplateBase(html, slug) : html)
            return
          }
          res.statusCode = 404
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end('Template not found')
          return
        }

        // Canonical relative assets share the source tree and the same realpath
        // and credential checks. Missing files remain genuine 404 responses.
        if (loveaAlias) {
          const filePath = path.join(publicDir, pathname.replace(/^\/+/, ''))
          if (isPublicFile(filePath)) {
            res.statusCode = 200
            res.setHeader('Content-Type', getMimeType(filePath))
            fs.createReadStream(filePath).pipe(res)
          } else {
            res.statusCode = 404
            res.setHeader('Content-Type', 'text/plain; charset=utf-8')
            res.end('Template resource not found')
          }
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
          // Preserve two toolbar icon aliases from the original archive.
          if (pathname === '/_next/static/media/gift-box.7c16c184.png') {
            const giftFallback = path.join(archivedExternal, 'assets.cinelove.me/gifts/thumb/biubiu.png')
            if (isPublicFile(giftFallback)) {
              res.statusCode = 200
              res.setHeader('Content-Type', 'image/png')
              fs.createReadStream(giftFallback).pipe(res)
              return
            }
          }
          if (pathname === '/_next/static/media/like.b9cae076.png') {
            const heartFallback = path.join(archivedExternal, 'assets.cinelove.me/assets/plugins/calen_heart_1.png')
            if (isPublicFile(heartFallback)) {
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
            candidates.push(path.join(archivedExternal, extRel))
          } else {
            candidates.push(path.join(archivedRoot, relPath))

            // The archive stores query ?dpl=xxx as .dpl_xxx.js or .dpl_xxx.css.
            const dpl = parsed.searchParams.get('dpl')
            if (dpl) {
              const ext = path.extname(relPath)
              const baseWithoutExt = relPath.slice(0, -ext.length)
              candidates.push(path.join(archivedRoot, `${baseWithoutExt}.dpl_${dpl}${ext}`))
            }
          }

          for (const candidate of candidates) {
            if (isPublicFile(candidate)) {
              res.statusCode = 200
              res.setHeader('Content-Type', getMimeType(candidate))
              fs.createReadStream(candidate).pipe(res)
              return
            }
          }

          // Resolve an archived _next/static resource with a stored .dpl_* suffix.
          if (pathname.startsWith('/_next/static/')) {
            const ext = path.extname(relPath)
            const dir = path.join(archivedRoot, path.dirname(relPath))
            const baseName = path.basename(relPath, ext)
            if (isPublicPath(dir) && fs.statSync(dir).isDirectory()) {
              const matched = fs
                .readdirSync(dir)
                .find((f) => f.startsWith(`${baseName}.dpl_`) && f.endsWith(ext))
              if (matched) {
                const fullMatch = path.join(dir, matched)
                if (!isPublicFile(fullMatch)) return next()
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

  function writePreviews(outputDir: string) {
    const templateDir = path.join(archivedRoot, 'template')
    if (isPublicPath(templateDir) && fs.statSync(templateDir).isDirectory()) {
      for (const entry of fs.readdirSync(templateDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        const source = path.join(templateDir, entry.name, 'preview.html')
        if (!isPublicFile(source)) continue
        const destination = path.join(outputDir, 'legacy/cinelove/cinelove.me/template', entry.name, 'preview.html')
        const canonicalDestination = path.join(outputDir, 'templates/lovea', entry.name, 'preview.html')
        const canonicalDetail = path.join(outputDir, 'templates/lovea', entry.name + '.html')
        const oldDetail = path.join(outputDir, 'legacy/cinelove/cinelove.me/template', entry.name + '.html')
        const html = prepareLoveaPreviewHtml(fs.readFileSync(source, 'utf-8'), entry.name, readSourceTemplate(entry.name))
        fs.mkdirSync(path.dirname(destination), { recursive: true })
        fs.writeFileSync(destination, html)
        fs.mkdirSync(path.dirname(canonicalDestination), { recursive: true })
        fs.writeFileSync(canonicalDestination, withArchivedTemplateBase(html, entry.name))
        fs.writeFileSync(canonicalDetail, createLoveaDetailRedirect(entry.name))
        fs.writeFileSync(oldDetail, createLoveaDetailRedirect(entry.name, true))
      }
    }
  }

  // Copy independent static files concurrently, outside the JS bundling pass.
  // Avoid writing the raw previews that writePreviews immediately replaces.
  async function copyPublicFiles(outputDir: string) {
    const files: [string, string][] = []
    async function copy(directory: string, target: string) {
      await fs.promises.mkdir(target, { recursive: true })
      for (const entry of await fs.promises.readdir(directory, { withFileTypes: true })) {
        const source = path.join(directory, entry.name)
        const destination = path.join(target, entry.name)
        if (entry.isDirectory()) await copy(source, destination)
        else if (entry.isFile() && !isGoogleCredentialsPath(source)) {
          if (entry.name === 'preview.html' && path.dirname(directory) === path.join(archivedRoot, 'template')) continue
          files.push([source, destination])
        }
      }
    }
    await copy(publicDir, outputDir)
    for (let start = 0; start < files.length; start += 16) {
      await Promise.all(files.slice(start, start + 16).map(([from, to]) => fs.promises.copyFile(from, to)))
    }
  }

  let staged = false
  return {
    name: 'legacy-templates-middleware',
    async buildApp(builder) {
      const client = builder.environments.client
      if (!client || !client.config.build.write || client.config.build.watch || !client.config.build.copyPublicDir) return
      const output = path.resolve(projectRoot, client.config.build.outDir)
      // Vite normally empties dist synchronously during renderStart. Clear the
      // generated template copies first, only for the default clean build.
      if (output === path.join(projectRoot, 'dist') && client.config.build.emptyOutDir !== false &&
          !Array.isArray(client.config.build.rolldownOptions.output) && !client.config.build.rolldownOptions.output?.dir && fs.existsSync(output) &&
          fs.realpathSync(output) === path.join(fs.realpathSync(projectRoot), 'dist')) {
        await fs.promises.rm(path.join(output, 'legacy'), { recursive: true, force: true })
      }
      staged = true
      client.config.build.copyPublicDir = false
      try {
        await builder.build(client)
        console.time('Static assets and invitation previews')
        await copyPublicFiles(output)
        writePreviews(output)
        console.timeEnd('Static assets and invitation previews')
      } finally {
        client.config.build.copyPublicDir = true
        staged = false
      }
    },
    writeBundle(options) {
      if (!staged) writePreviews(path.resolve(projectRoot, options.dir || 'dist'))
    },
    configureServer(server) {
      server.middlewares.use(createLegacyMiddleware())
    },
    configurePreviewServer(server) {
      server.middlewares.use(createLegacyMiddleware())
    },
  }
}

