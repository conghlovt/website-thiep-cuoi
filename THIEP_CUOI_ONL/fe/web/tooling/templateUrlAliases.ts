export const LOVEA_TEMPLATE_PREFIX = '/templates/lovea/'
export const ARCHIVED_TEMPLATE_PREFIX = '/legacy/cinelove/cinelove.me/template/'

/** Map only the exact public Lovea namespace; decoded path segments stay bounded. */
export function resolveLoveaTemplatePath(pathname: string): string | undefined {
  if (!pathname.startsWith(LOVEA_TEMPLATE_PREFIX)) return undefined
  const relative = pathname.slice(LOVEA_TEMPLATE_PREFIX.length)
  const hasControlCharacter = Array.from(relative).some(character => {
    const code = character.charCodeAt(0)
    return code < 32 || code === 127
  })
  if (relative.includes('\\') || hasControlCharacter || relative.split('/').some(segment => segment === '.' || segment === '..')) {
    throw new Error('Unsafe template alias path')
  }
  if (!relative.includes('/') && relative !== 'preview.html' && relative.endsWith('.html') && relative.length > 5) {
    const slug = relative.slice(0, -5)
    if (slug === '.' || slug === '..') throw new Error('Unsafe template detail slug')
    return ARCHIVED_TEMPLATE_PREFIX + slug + '/preview.html'
  }
  return ARCHIVED_TEMPLATE_PREFIX + relative
}

/** Original relative assets retain their archived base without copying or rewriting them. */
export function withArchivedTemplateBase(html: string, slug: string): string {
  if (/<base\b/i.test(html)) return html
  const base = `<base href="${ARCHIVED_TEMPLATE_PREFIX}${encodeURIComponent(slug)}/">`
  return /<head(?:\s[^>]*)?>/i.test(html)
    ? html.replace(/<head(?:\s[^>]*)?>/i, match => match + base)
    : base + html
}

/** Static hosts receive the same prepared preview route; navigation never opens its cover. */
export function createLoveaDetailRedirect(slug: string, absolute = false): string {
  const target = `${absolute ? LOVEA_TEMPLATE_PREFIX : './'}${encodeURIComponent(slug)}/preview.html`
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Thiệp cưới Lovea</title><style>body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;background:#fff8ef;color:#7b1028;font:16px/1.5 system-ui,sans-serif}main{max-width:36rem;padding:1.5rem;text-align:center}a{display:inline-block;padding:.75rem;color:inherit;text-underline-offset:.25em;outline-offset:.3em}a:hover{color:#3d0714}a:focus-visible{outline:2px solid currentColor}</style></head><body><main><a href="${target}">Xem thiệp Lovea</a><noscript><p>Chọn liên kết trên để xem thiệp.</p></noscript></main><script>location.replace(${JSON.stringify(target)}+location.search+location.hash)</script></body></html>`
}
