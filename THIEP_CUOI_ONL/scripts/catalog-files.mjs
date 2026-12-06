import fs from 'node:fs'
import path from 'node:path'

const frontendRelative = 'fe/web/src/services/fullTemplateCatalog.json'
const backendRelative = 'be/src/main/resources/data/fullTemplateCatalog.json'

function validateCatalog(items) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('Catalog must be a non-empty array')
  const ids = new Set()
  for (const item of items) {
    if (!item || typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id)) {
      throw new Error('Catalog contains a missing or duplicate template ID')
    }
    ids.add(item.id)
  }
  return items
}

export function readFrontendCatalog(rootDir) {
  const buffer = fs.readFileSync(path.join(rootDir, frontendRelative))
  const items = validateCatalog(JSON.parse(buffer.toString('utf8').replace(/^\uFEFF/, '')))
  return { buffer, items }
}

function writeIfChanged(destination, buffer) {
  if (fs.existsSync(destination) && fs.readFileSync(destination).equals(buffer)) return
  fs.writeFileSync(destination, buffer)
}

// The reviewed frontend catalog is canonical; syncing never rewrites or regenerates it.
export function syncBackendCatalog(rootDir) {
  const { buffer, items } = readFrontendCatalog(rootDir)
  writeIfChanged(path.join(rootDir, backendRelative), buffer)
  return items.length
}

export function checkCatalogs(rootDir) {
  const { buffer, items } = readFrontendCatalog(rootDir)
  const backend = path.join(rootDir, backendRelative)
  return {
    count: items.length,
    equal: fs.existsSync(backend) && fs.readFileSync(backend).equals(buffer),
  }
}

// Builders serialize once so both consumers always receive exactly the same bytes.
export function writeCatalogs(rootDir, items) {
  validateCatalog(items)
  const buffer = Buffer.from(JSON.stringify(items, null, 2), 'utf8')
  for (const relative of [frontendRelative, backendRelative]) {
    writeIfChanged(path.join(rootDir, relative), buffer)
  }
}
