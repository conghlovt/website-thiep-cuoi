import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { prepareCineLovePreviewHtml } from './src/features/invitation/legacyTemplatePreparation.js'
import type { SourceTemplate } from './src/features/invitation/sourceTemplateTypes.js'

function legacyTemplatesMiddlewarePlugin(): Plugin {
  const publicDir = path.resolve(import.meta.dirname || process.cwd(), 'public')
  const chungdoiRoot = path.join(publicDir, 'legacy', 'chungdoi', 'chungdoi.com')
  const chungdoiExternal = path.join(publicDir, 'legacy', 'chungdoi', '_external')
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

  return {
    name: 'legacy-templates-middleware',
    writeBundle(options) {
      const outputDir = path.resolve(import.meta.dirname || process.cwd(), options.dir || 'dist')
      const templateDir = path.join(cineloveRoot, 'template')
      for (const entry of fs.readdirSync(templateDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        const source = path.join(templateDir, entry.name, 'preview.html')
        if (!fs.existsSync(source)) continue
        const destination = path.join(outputDir, 'legacy/cinelove/cinelove.me/template', entry.name, 'preview.html')
        fs.mkdirSync(path.dirname(destination), { recursive: true })
        fs.writeFileSync(destination, prepareCineLovePreviewHtml(fs.readFileSync(source, 'utf-8'), entry.name, readSourceTemplate(entry.name)))
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next()

        const parsed = new URL(req.url, 'http://127.0.0.1:5173')
        const pathname = decodeURIComponent(parsed.pathname)

        // Ảnh/tài nguyên có thật trong public/ (vd: /images/hero-phones-clean.png) → để Vite phục vụ,
        // tránh bị fallback thay bằng ảnh PNG trong suốt 1x1.
        if (!pathname.startsWith('/legacy/') && /\.(webp|png|jpg|jpeg|jfif|svg|gif|avif|ico)$/i.test(pathname)) {
          const directFile = path.join(publicDir, pathname.replace(/^\/+/, ''))
          if (fs.existsSync(directFile) && fs.statSync(directFile).isFile()) return next()
        }

        // Mock /api/geo cho Chung Đôi để không bị treo hoặc 502
        if (pathname === '/api/geo') {
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ country: 'VN' }))
          return
        }

        // Mock Google Tag Manager / g9df để không bị lỗi SyntaxError: Unexpected token '<'
        if (pathname.startsWith('/g9df')) {
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
          res.end('// GTM mock')
          return
        }

        // Mock backend API cho Chung Đôi (khi truy cập từ LAN/IP hoặc localhost)
        if (pathname.startsWith('/backend-api/') || pathname.startsWith('/api/invite/')) {
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          if (pathname.includes('/comments')) {
            res.end(JSON.stringify({ comments: [] }))
          } else if (pathname.includes('/view') || pathname.includes('/track/') || pathname.includes('client-errors')) {
            res.end(JSON.stringify({ success: true }))
          } else {
            // Trả về đối tượng invitation hợp lệ để React Query không bị lỗi 404
            res.end(
              JSON.stringify({
                invitation: {
                  id: 'demo-invitation',
                  slug: 'demo',
                  data: {},
                },
                viewLimitExceeded: false,
                trialExpired: false,
              })
            )
          }
          return
        }

        // Tự động điều hướng các link nhầm như /minimalism-tim/ hoặc /minimalism-tim.html về /minimalism-tim/demo.html
        if (
          pathname.startsWith('/legacy/chungdoi/chungdoi.com/vi/mau-thiep/') &&
          !pathname.endsWith('/demo.html') &&
          !/\.(webp|png|jpg|jpeg|jfif|svg|gif|avif|ico|css|js|woff|woff2|ttf|mp3)$/i.test(pathname)
        ) {
          const match = pathname.match(/\/mau-thiep\/([^/]+)/)
          if (match && match[1]) {
            const rawSlug = match[1].replace(/\.html$/, '')
            res.statusCode = 302
            res.setHeader('Location', `/legacy/chungdoi/chungdoi.com/vi/mau-thiep/${rawSlug}/demo.html${parsed.search}`)
            res.end()
            return
          }
        }

        // Xử lý trang demo.html của Chung Đôi: ẩn thanh header Chung Đôi, nút chat nổi m.me và xử lý ảnh trang trí bị thiếu
        if (pathname.startsWith('/legacy/chungdoi/chungdoi.com/vi/mau-thiep/') && pathname.endsWith('/demo.html')) {
          const filePath = path.join(publicDir, pathname.replace(/^\/+/, ''))
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            let html = fs.readFileSync(filePath, 'utf-8')
            html = html.replace(/loading="lazy"/gi, 'loading="eager"')

            // Nếu người dùng truyền dữ liệu từ Trình Tạo & Chỉnh Sửa Thiệp (?editorData=...), ghi đè trực tiếp vào RSC payload & HTML SSR
            const editorDataRaw = parsed.searchParams.get('editorData')
            if (editorDataRaw) {
              try {
                const ed = JSON.parse(editorDataRaw) as Record<string, unknown>
                const escRsc = (val: unknown): string =>
                  String(val ?? '')
                    .replace(/\\/g, '\\\\')
                    .replace(/"/g, '\\"')
                    .replace(/\r?\n/g, '\\\\n')

                const origGroomShortMatch = html.match(/\\"groomShortName\\":\\"([^\\"]+)\\"/)
                const origBrideShortMatch = html.match(/\\"brideShortName\\":\\"([^\\"]+)\\"/)
                const origGroomShort = origGroomShortMatch ? origGroomShortMatch[1] : ''
                const origBrideShort = origBrideShortMatch ? origBrideShortMatch[1] : ''

                if (ed.groomShortName && origGroomShort) {
                  html = html.split(`>${origGroomShort}<`).join(`>${String(ed.groomShortName)}<`)
                }
                if (ed.brideShortName && origBrideShort) {
                  html = html.split(`>${origBrideShort}<`).join(`>${String(ed.brideShortName)}<`)
                }

                const simpleStringFields = [
                  'groomFullName',
                  'brideFullName',
                  'groomShortName',
                  'brideShortName',
                  'groomFather',
                  'groomMother',
                  'brideFather',
                  'brideMother',
                  'date',
                  'time',
                  'banquetTime',
                  'ceremonyDate',
                  'groomAccountName',
                  'groomAccountNumber',
                  'brideAccountName',
                  'brideAccountNumber',
                ]
                for (const field of simpleStringFields) {
                  if (typeof ed[field] === 'string' && ed[field]) {
                    const re = new RegExp(`\\\\"${field}\\\\":\\\\"[^\\\\"]*\\\\"`, 'g')
                    html = html.replace(re, `\\"${field}\\":\\"${escRsc(ed[field])}\\"`)
                  }
                }

                if (typeof ed.musicTrackId === 'string' && ed.musicTrackId) {
                  html = html.replace(
                    /\\"musicTrackId\\":\\"[^\\"]*\\"/g,
                    `\\"musicTrackId\\":\\"${escRsc(ed.musicTrackId)}\\"`
                  )
                  html = html.replace(
                    /data-music-track-id="[^"]*"/g,
                    `data-music-track-id="${String(ed.musicTrackId)}"`
                  )
                }

                const localizedFields = [
                  'address',
                  'groomAddress',
                  'brideAddress',
                  'thankYouNote',
                  'groomBirthOrder',
                  'brideBirthOrder',
                ]
                for (const field of localizedFields) {
                  if (typeof ed[field] === 'string' && ed[field]) {
                    const re = new RegExp(`\\\\"${field}\\\\":\\{[^}]+\\}`, 'g')
                    html = html.replace(
                      re,
                      `\\"${field}\\":{\\"vi\\":\\"${escRsc(ed[field])}\\",\\"en\\":\\"${escRsc(ed[field])}\\",\\"zh-Hant\\":\\"${escRsc(ed[field])}\\"}`
                    )
                  }
                }
              } catch {
                // Ignore malformed editorData JSON
              }
            }
            const injectHead = `<style>
              body > nav,
              body > header,
              body > footer,
              nav,
              header,
              footer,
              .footer,
              .navbar,
              [data-bot-screenshot-id*="bottom-nav"],
              [data-video-hide="true"],
              a[href*="m.me/"],
              [aria-label*="Messenger"],
              .fixed.bottom-20.right-4,
              .fixed.bottom-6.right-6,
              .fixed.bottom-4.right-4,
              a[href*="chungdoi.com"],
              a[href*="cinelove"],
              div[class*="homeFooter"],
              div[class*="siteNav"],
              div[class*="marketingFooter"],
              img[src*="bat.bing.net"],
              img[src*="mc.yandex.ru"],
              img[src*="facebook.com/tr"] {
                display: none !important;
                visibility: hidden !important;
                pointer-events: none !important;
              }
              img[src^="/images/themes/"],
              img[src^="/images/giftbox/"],
              img[src^="/images/envelope/"] {
                color: transparent !important;
              }
              html::-webkit-scrollbar, body::-webkit-scrollbar {
                width: 0px !important;
                background: transparent !important;
              }
              html, body {
                scrollbar-width: none !important;
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
                height: 100% !important;
                min-height: 100vh !important;
                overflow-x: hidden !important;
                overflow-y: auto !important;
                -webkit-overflow-scrolling: touch !important;
              }
              .demo-page {
                min-height: 100vh !important;
                width: 100% !important;
                display: block !important;
              }
            </style>
            <script>
              (function() {
                // Bản đồ 25 bài hát gốc của Chung Đôi được lưu cục bộ trong /legacy/chungdoi/music/
                var CHUNGDOI_LOCAL_TRACKS = {
                  "romantic-011": { id: "romantic-011", title: "Em Đồng Ý (I Do)", artist: "Đức Phúc x 911", duration: 215, url: "/legacy/chungdoi/music/em-dong-y-i-do.mp3", status: "ready", tags: ["love", "vietnamese"] },
                  "romantic-033": { id: "romantic-033", title: "Nothing's Going to Change My Love for You", artist: "Westlife", duration: 229, url: "/legacy/chungdoi/music/nothings-going-to-change-my-love-for-you.mp3", status: "ready", tags: ["love", "english"] },
                  "upbeat-011": { id: "upbeat-011", title: "Một Nhà", artist: "Da LAB", duration: 186, url: "/legacy/chungdoi/music/mot-nha-da-lab.mp3", status: "ready", tags: ["upbeat", "vietnamese"] },
                  "romantic-028": { id: "romantic-028", title: "My Love", artist: "Westlife", duration: 232, url: "/legacy/chungdoi/music/my-love-westlife.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-074": { id: "romantic-074", title: "Photograph", artist: "Ed Sheeran", duration: 274, url: "/legacy/chungdoi/music/photograph.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-001": { id: "romantic-001", title: "Perfect", artist: "Ed Sheeran", duration: 263, url: "/legacy/chungdoi/music/perfect-ed-sheeran.mp3", status: "ready", tags: ["love", "english"] },
                  "upbeat-007": { id: "upbeat-007", title: "Ngày Xuân Vui Cưới (Giao Hưởng)", artist: "IOF VIET NAM", duration: 217, url: "/legacy/chungdoi/music/ngay-xuan-vui-cuoi.mp3", status: "ready", tags: ["upbeat", "vietnamese"] },
                  "romantic-004": { id: "romantic-004", title: "Thinking Out Loud", artist: "Ed Sheeran", duration: 281, url: "/legacy/chungdoi/music/thinking-out-loud.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-005": { id: "romantic-005", title: "I Wanna Grow Old With You", artist: "Westlife", duration: 240, url: "/legacy/chungdoi/music/grow-old-with-you.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-015": { id: "romantic-015", title: "Một Đời", artist: "14 Casper & Bon Nghiêm", duration: 328, url: "/legacy/chungdoi/music/mot-doi.mp3", status: "ready", tags: ["love", "vietnamese"] },
                  "romantic-010": { id: "romantic-010", title: "Hơn Cả Yêu", artist: "Đức Phúc", duration: 248, url: "/legacy/chungdoi/music/hon-ca-yeu-duc-phuc.mp3", status: "ready", tags: ["love", "vietnamese"] },
                  "romantic-036": { id: "romantic-036", title: "I Think They Call This Love (Cover)", artist: "Matthew Ifield", duration: 196, url: "/legacy/chungdoi/music/i-think-they-call-this-love-cover.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-024": { id: "romantic-024", title: "Ordinary (Wedding Version)", artist: "Alex Warren", duration: 187, url: "/legacy/chungdoi/music/ordinary-alex-warren.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-002": { id: "romantic-002", title: "Beautiful In White", artist: "Shane Filan", duration: 234, url: "/legacy/chungdoi/music/beautiful-in-white.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-009": { id: "romantic-009", title: "Cầu Hôn", artist: "Văn Mai Hương", duration: 240, url: "/legacy/chungdoi/music/cau-hon-van-mai-huong.mp3", status: "ready", tags: ["love", "vietnamese"] },
                  "romantic-013": { id: "romantic-013", title: "Lễ Đường", artist: "Kai Đinh", duration: 249, url: "/legacy/chungdoi/music/le-duong.mp3", status: "ready", tags: ["love", "vietnamese"] },
                  "upbeat-008": { id: "upbeat-008", title: "Xứng Đôi Cưới Thôi", artist: "Lê Thiện Hiếu", duration: 202, url: "/legacy/chungdoi/music/xung-doi-cuoi-thoi.mp3", status: "ready", tags: ["upbeat", "vietnamese"] },
                  "romantic-012": { id: "romantic-012", title: "Là Anh", artist: "Phạm Lịch", duration: 200, url: "/legacy/chungdoi/music/la-anh.mp3", status: "ready", tags: ["love", "vietnamese"] },
                  "romantic-038": { id: "romantic-038", title: "I Do", artist: "911", duration: 203, url: "/legacy/chungdoi/music/i-do-911.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-022": { id: "romantic-022", title: "Can't Help Falling In Love", artist: "Kina Grannis", duration: 202, url: "/legacy/chungdoi/music/cant-help-falling-in-love-kina-grannis.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-003": { id: "romantic-003", title: "You Are The Reason", artist: "Calum Scott", duration: 195, url: "/legacy/chungdoi/music/you-are-the-reason.mp3", status: "ready", tags: ["love", "english"] },
                  "romantic-039": { id: "romantic-039", title: "Ngày Mình Chung Đôi", artist: "Hùng Min", duration: 294, url: "/legacy/chungdoi/music/ngay-minh-chung-doi.mp3", status: "ready", tags: ["love", "vietnamese"] },
                  "romantic-014": { id: "romantic-014", title: "50 Năm Về Sau", artist: "F47 & meChill & Đặng Thanh Tuyền", duration: 299, url: "/legacy/chungdoi/music/50-nam-ve-sau.mp3", status: "ready", tags: ["love", "vietnamese"] },
                  "upbeat-006": { id: "upbeat-006", title: "Cưới Thôi", artist: "Masew x Masiu x B Ray", duration: 180, url: "/legacy/chungdoi/music/cuoi-thoi-masew.mp3", status: "ready", tags: ["upbeat", "vietnamese"] },
                  "classic-001": { id: "classic-001", title: "Can't Help Falling In Love", artist: "Elvis Presley", duration: 180, url: "/legacy/chungdoi/music/cant-help-falling-in-love.mp3", status: "ready", tags: ["classic", "english"] }
                };
                var DEFAULT_TRACK = CHUNGDOI_LOCAL_TRACKS["romantic-002"];

                // Chặn các request fetch tới api.chungdoi.com/api/music-tracks để trả về ngay file MP3 cục bộ
                var origFetch = window.fetch;
                if (origFetch) {
                  window.fetch = function(input, init) {
                    var urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
                    if (urlStr.indexOf('/api/music-tracks/') !== -1) {
                      var parts = urlStr.split('/api/music-tracks/');
                      var trackId = decodeURIComponent((parts[1] || '').split('?')[0]);
                      var track = CHUNGDOI_LOCAL_TRACKS[trackId] || DEFAULT_TRACK;
                      return Promise.resolve(new Response(JSON.stringify({ success: true, track: track }), {
                        status: 200,
                        headers: { 'Content-Type': 'application/json' }
                      }));
                    }
                    if (urlStr.indexOf('/api/music-tracks') !== -1) {
                      var allTracks = Object.keys(CHUNGDOI_LOCAL_TRACKS).map(function(k) { return CHUNGDOI_LOCAL_TRACKS[k]; });
                      return Promise.resolve(new Response(JSON.stringify({ success: true, tracks: allTracks }), {
                        status: 200,
                        headers: { 'Content-Type': 'application/json' }
                      }));
                    }
                    if (urlStr.indexOf('api.chungdoi.com/api/invite/') !== -1 && urlStr.indexOf('/comments') !== -1) {
                      return Promise.resolve(new Response(JSON.stringify({ comments: [] }), {
                        status: 200,
                        headers: { 'Content-Type': 'application/json' }
                      }));
                    }
                    return origFetch.apply(this, arguments);
                  };
                }

                // Tự động gắn src cục bộ cho thẻ <audio data-music-track-id="...">
                function attachLocalAudioSrc() {
                  var audioEl = document.querySelector('audio[data-music-track-id]') || document.querySelector('audio');
                  if (!audioEl) return;
                  var tid = audioEl.getAttribute('data-music-track-id') || 'romantic-002';
                  var trackObj = CHUNGDOI_LOCAL_TRACKS[tid] || DEFAULT_TRACK;
                  if (trackObj && (!audioEl.src || audioEl.src.indexOf('cdn.chungdoi.com') !== -1)) {
                    audioEl.src = trackObj.url;
                    audioEl.volume = 0.55;
                    audioEl.loop = true;
                    audioEl.preload = 'auto';
                  }
                }
                document.addEventListener('DOMContentLoaded', attachLocalAudioSrc);

                // Hàm mở phong bì Chung Đôi mượt mà, không bao giờ điều hướng iframe ra ngoài
                function handleOpenChungDoiEnvelope(immediate) {
                  var env = document.querySelector('[data-landing-screenshot-id="invite-envelope"]');
                  if (env) {
                    if (immediate) {
                      env.style.display = 'none';
                    } else {
                      env.style.transition = 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.6s ease';
                      env.style.transform = 'translateY(-100%)';
                      env.style.opacity = '0';
                      env.style.pointerEvents = 'none';
                      setTimeout(function() {
                        env.style.display = 'none';
                      }, 700);
                    }
                  }
                  // QUAN TRỌNG: Mở toàn bộ nội dung thiệp bên trong (vốn bị ẩn data-video-preload="true")
                  var wrappers = document.querySelectorAll('[data-video-preload="true"], .demo-page > div');
                  for (var i = 0; i < wrappers.length; i++) {
                    var w = wrappers[i];
                    if (!w.getAttribute('data-landing-screenshot-id')) {
                      w.style.display = 'block';
                      w.removeAttribute('aria-hidden');
                    }
                  }
                  attachLocalAudioSrc();
                  var audioEl = document.querySelector('audio[data-music-track-id]') || document.querySelector('audio');
                  if (audioEl && audioEl.paused) {
                    audioEl.play().catch(function() {});
                  }
                }

                // Mở ngay phong bì nếu có ?open=true
                if (window.location.search.indexOf('open=true') !== -1 && window.location.search.indexOf('screenshot=true') === -1) {
                  window.addEventListener('DOMContentLoaded', function() { handleOpenChungDoiEnvelope(true); });
                  window.addEventListener('load', function() { setTimeout(function() { handleOpenChungDoiEnvelope(true); }, 100); });
                }

                // Chặn triệt để mọi cú click vào liên kết href="." hoặc nút Mở thiệp
                document.addEventListener('click', function(e) {
                  var target = e.target;
                  var link = target && target.closest ? target.closest('a') : null;
                  var env = target && target.closest ? target.closest('[data-landing-screenshot-id="invite-envelope"]') : null;
                  var text = (target && target.textContent ? target.textContent : '').trim();

                  if (env || text.indexOf('Mở thiệp') !== -1 || (link && link.closest('[data-landing-screenshot-id="invite-envelope"]'))) {
                    e.preventDefault();
                    e.stopPropagation();
                    handleOpenChungDoiEnvelope(false);
                    return false;
                  }

                  if (link) {
                    var href = link.getAttribute('href') || '';
                    var targetAttr = link.getAttribute('target');
                    if (href.indexOf('tel:') === 0 || href.indexOf('mailto:') === 0) return;
                    if (targetAttr === '_blank' && (href.indexOf('maps.google') !== -1 || href.indexOf('goo.gl/maps') !== -1)) return;
                    e.preventDefault();
                    e.stopPropagation();
                    return false;
                  }
                }, true);

                // Trình phát chuyển động demo (Motion Demo) tự động cuộn dọc và phát nhạc
                var motionDemoRaf = null;
                var isMotionRunning = false;
                function startMotionScroll() {
                  handleOpenChungDoiEnvelope(true);
                  if (isMotionRunning) return;
                  isMotionRunning = true;
                  var speed = 48;
                  var lastTime = performance.now();
                  function step(now) {
                    if (!isMotionRunning) return;
                    var dt = (now - lastTime) / 1000;
                    lastTime = now;
                    if (dt < 0.2) {
                      var maxScroll = Math.max(
                        document.body ? document.body.scrollHeight : 0,
                        document.documentElement ? document.documentElement.scrollHeight : 0
                      ) - window.innerHeight;
                      if (maxScroll > 20) {
                        var nextScroll = (window.scrollY || document.documentElement.scrollTop || 0) + (speed * dt);
                        if (nextScroll >= maxScroll + 10) {
                          nextScroll = 0;
                        }
                        window.scrollTo(0, nextScroll);
                      }
                    }
                    motionDemoRaf = requestAnimationFrame(step);
                  }
                  motionDemoRaf = requestAnimationFrame(step);
                }

                function stopMotionScroll() {
                  isMotionRunning = false;
                  if (motionDemoRaf) {
                    cancelAnimationFrame(motionDemoRaf);
                    motionDemoRaf = null;
                  }
                }

                window.addEventListener('message', function(e) {
                  if (!e || !e.data) return;
                  if (e.data.type === 'START_MOTION_DEMO') {
                    startMotionScroll();
                  } else if (e.data.type === 'STOP_MOTION_DEMO') {
                    stopMotionScroll();
                  } else if (e.data.type === 'OPEN_ENVELOPE') {
                    handleOpenChungDoiEnvelope(false);
                  }
                });

                ['wheel', 'touchstart', 'mousedown'].forEach(function(evt) {
                  window.addEventListener(evt, function() {
                    if (isMotionRunning) {
                      stopMotionScroll();
                      if (window.parent && window.parent !== window) {
                        window.parent.postMessage({ type: 'MOTION_DEMO_STOPPED' }, '*');
                      }
                    }
                  }, { passive: true });
                });

                // Trong chế độ xem trực tiếp ở cột trái Popup (autoscroll=1), tắt tiếng để không tự phát nhạc chồng chéo khi chưa bấm Xem Demo
                var isSilentPreview = window.location.search.indexOf('autoscroll=1') !== -1;
                if (!isSilentPreview) {
                  var hasStartedMusic = false;
                  function tryPlayDemoMusic() {
                    attachLocalAudioSrc();
                    var audioEl = document.querySelector('audio[data-music-track-id]') || document.querySelector('audio');
                    if (audioEl && audioEl.paused) {
                      audioEl.play().then(function() {
                        hasStartedMusic = true;
                      }).catch(function() {});
                    }
                  }
                  ['click', 'touchstart', 'touchend'].forEach(function(evtName) {
                    document.addEventListener(evtName, function() {
                      if (!hasStartedMusic) {
                        tryPlayDemoMusic();
                      }
                    }, { passive: true });
                  });
                }

                window.addEventListener('error', function(e) {
                  var t = e.target;
                  if (t && t.tagName === 'IMG') {
                    t.style.display = 'none';
                  }
                }, true);
                window.addEventListener('load', function(e) {
                  var t = e.target;
                  if (t && t.tagName === 'IMG' && t.naturalWidth === 1 && t.naturalHeight === 1) {
                    t.style.opacity = '0';
                    t.style.pointerEvents = 'none';
                  }
                }, true);
                function makeImagesEager(root) {
                  if (!root || !root.querySelectorAll) return;
                  var imgs = root.querySelectorAll('img');
                  for (var i = 0; i < imgs.length; i++) {
                    var img = imgs[i];
                    if (img.loading === 'lazy' || img.getAttribute('loading') === 'lazy') {
                      img.loading = 'eager';
                      img.setAttribute('loading', 'eager');
                    }
                    var s = img.getAttribute('src') || '';
                    if (s.indexOf('bat.bing.net') !== -1 || s.indexOf('mc.yandex.ru') !== -1) {
                      img.removeAttribute('src');
                      img.style.display = 'none';
                    }
                  }
                }
                if ('MutationObserver' in window) {
                  var mo = new MutationObserver(function() {
                    makeImagesEager(document);
                  });
                  document.addEventListener('DOMContentLoaded', function() {
                    makeImagesEager(document);
                    mo.observe(document.documentElement, { childList: true, subtree: true });
                  });
                }
                // Tự động cuộn dọc mượt mà khi hiển thị trong khung Popup Modal (autoscroll=1)
                if (window.location.search.indexOf('autoscroll=1') !== -1) {
                  window.addEventListener('load', function() {
                    var scrollPos = 0;
                    var speed = 42; // px per second
                    var paused = false;
                    var lastTime = 0;
                    var pauseTimer = null;

                    window.addEventListener('mouseenter', function() { paused = true; });
                    window.addEventListener('mouseleave', function() {
                      paused = false;
                      scrollPos = window.scrollY || document.documentElement.scrollTop || 0;
                    });
                    window.addEventListener('wheel', function() {
                      paused = true;
                      scrollPos = window.scrollY || document.documentElement.scrollTop || 0;
                      if (pauseTimer) clearTimeout(pauseTimer);
                      pauseTimer = setTimeout(function() {
                        scrollPos = window.scrollY || document.documentElement.scrollTop || 0;
                        paused = false;
                      }, 2500);
                    }, { passive: true });
                    window.addEventListener('touchstart', function() {
                      paused = true;
                    }, { passive: true });

                    function step(timestamp) {
                      if (!lastTime) lastTime = timestamp;
                      var dt = (timestamp - lastTime) / 1000;
                      lastTime = timestamp;
                      if (!paused && dt < 0.2) {
                        var maxScroll = Math.max(
                          document.body ? document.body.scrollHeight : 0,
                          document.documentElement ? document.documentElement.scrollHeight : 0
                        ) - window.innerHeight;
                        if (maxScroll > 20) {
                          scrollPos += speed * dt;
                          if (scrollPos >= maxScroll + 15) {
                            scrollPos = 0;
                          }
                          window.scrollTo(0, scrollPos);
                        }
                      }
                      requestAnimationFrame(step);
                    }
                    setTimeout(function() {
                      requestAnimationFrame(step);
                    }, 500);
                  });
                }
              })();
            </script>`
            html = html.replace('</head>', `${injectHead}</head>`)
            res.statusCode = 200
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(html)
            return
          }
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
            candidates.push(path.join(chungdoiExternal, extRel))
            candidates.push(path.join(cineloveExternal, extRel))
          } else {
            candidates.push(path.join(chungdoiRoot, relPath))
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

            // Nếu là dynamic chunk .js của Chung Đôi không có trong bản zip (như Faro telemetry 92367, 48682, 61381...)
            const chunkMatch = path.basename(relPath).match(/^(\d+)\.[0-9a-f]+\.js$/)
            if (chunkMatch) {
              const chunkId = Number(chunkMatch[1])
              res.statusCode = 200
              res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
              res.end(`(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[${chunkId}],{${chunkId}:function(e,t){
                t.initializeFaro=function(){};
                t.getWebInstrumentations=function(){return[]};
                t.TracingInstrumentation=function(){};
                t.VietQRCard=function(){return null};
                t.VietQRForm=function(){return null};
                t.TWBankCard=function(){return null};
                t.TWBankForm=function(){return null};
                t.UploadQRCard=function(){return null};
                t.UploadQRForm=function(){return null};
                t.NoteCard=function(){return null};
                t.NoteForm=function(){return null};
                t.renderTimelineImage=async function(){return null};
                t.gsap={registerPlugin:function(){},to:function(){},fromTo:function(){},set:function(){},context:function(fn){try{if(fn)fn()}catch(e){}return{revert:function(){}}},timeline:function(){var tl={to:function(){return tl},fromTo:function(){return tl},set:function(){return tl},kill:function(){}};return tl}};
                t.default=function(){return null};
              }}]);`)
              return
            }
          }

          // Nếu là icon trái tim đánh dấu ngày cưới trên lịch của Chung Đôi
          if (pathname.endsWith('/calendar-heart.webp') || pathname.endsWith('/heart.webp') || pathname.endsWith('/tim.webp')) {
            const heartPath = path.join(cineloveExternal, 'assets.cinelove.me/assets/plugins/calen_heart_1.png')
            if (fs.existsSync(heartPath)) {
              res.statusCode = 200
              res.setHeader('Content-Type', 'image/png')
              fs.createReadStream(heartPath).pipe(res)
              return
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
      })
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
