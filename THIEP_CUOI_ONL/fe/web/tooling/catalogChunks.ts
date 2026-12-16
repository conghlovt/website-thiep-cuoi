import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import type { Plugin } from 'vite'

const catalogs = /\/(templateAnimationCatalog|cleanedTemplateAssets)\.json$/
const prefix = '\0lovea-catalog:'

// Keep the synchronous dictionary API and the original order of keys. Splitting at
// record boundaries lets the browser reuse unchanged parts after a catalog update.
export function catalogChunks(): Plugin {
  const parts = new Map<string, string>()
  return {
    name: 'lovea-catalog-chunks',
    apply: 'build',
    enforce: 'pre',
    config() {
      return { build: { rolldownOptions: { output: { codeSplitting: { groups: [
        { name: 'react', test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
        { name: 'routing', test: /[\\/]node_modules[\\/](react-router|react-router-dom)[\\/]/ },
        { debugName: 'invitation-catalogs', name: (id: string) => id.startsWith(prefix) ? id.slice(prefix.length) : null },
      ] } } } } }
    },
    resolveId: {
      filter: { id: /lovea-catalog:|templateAnimationCatalog\.json$|cleanedTemplateAssets\.json$/ },
      async handler(source, importer) {
        if (source.startsWith(prefix)) return source
        if (!catalogs.test(source)) return
        const resolved = await this.resolve(source, importer, { skipSelf: true })
        if (resolved) return resolved.id + '.catalog.js'
      },
    },
    load(id) {
      if (parts.has(id)) return parts.get(id)
      if (!id.endsWith('.catalog.js')) return
      const file = id.slice(0, -'.catalog.js'.length)
      if (!catalogs.test(file)) return
      this.addWatchFile(file)
      const data = JSON.parse(readFileSync(file, 'utf8'))
      const imports: string[] = []
      const names: string[] = []
      let records: string[] = []
      let size = 0
      function flush() {
        if (!records.length) return
        const name = 'part' + names.length
        const key = prefix + basename(file, '.json') + '-' + names.length
        parts.set(key, 'export default JSON.parse(' + JSON.stringify('{' + records.join(',') + '}') + ')')
        imports.push('import ' + name + ' from ' + JSON.stringify(key))
        names.push(name)
        records = []
        size = 0
      }
      for (const [key, value] of Object.entries(data)) {
        const record = JSON.stringify(key) + ':' + JSON.stringify(value)
        const bytes = Buffer.byteLength(JSON.stringify(record))
        if (size + bytes > 380_000) flush()
        records.push(record)
        size += bytes + 1
      }
      flush()
      return imports.join('\n') + '\nexport default Object.assign({}, ' + names.join(',') + ')'
    },
  }
}
