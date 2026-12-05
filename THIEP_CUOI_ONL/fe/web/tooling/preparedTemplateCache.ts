/** Bounded, per-server LRU. File/media validation stays with the caller. */
export class PreparedTemplateCache {
  private readonly entries = new Map<string, { version: string; html: string; bytes: number }>()
  private usedBytes = 0
  private readonly maxEntries: number
  private readonly maxBytes: number

  constructor(maxEntries = 16, maxBytes = 16 * 1024 * 1024) {
    this.maxEntries = maxEntries
    this.maxBytes = maxBytes
  }

  get size() { return this.entries.size }
  get bytes() { return this.usedBytes }

  getOrCreate(key: string, version: string, prepare: () => string): string {
    const cached = this.entries.get(key)
    if (cached) {
      this.entries.delete(key)
      if (cached.version === version) {
        this.entries.set(key, cached)
        return cached.html
      }
      this.usedBytes -= cached.bytes
    }
    const html = prepare()
    const bytes = Buffer.byteLength(html, 'utf8') + Buffer.byteLength(version, 'utf8')
    if (bytes > this.maxBytes || this.maxEntries < 1) return html
    while (this.entries.size >= this.maxEntries || this.usedBytes + bytes > this.maxBytes) {
      const oldest = this.entries.keys().next().value
      if (oldest === undefined) break
      this.usedBytes -= this.entries.get(oldest)!.bytes
      this.entries.delete(oldest)
    }
    this.entries.set(key, { version, html, bytes })
    this.usedBytes += bytes
    return html
  }
}
