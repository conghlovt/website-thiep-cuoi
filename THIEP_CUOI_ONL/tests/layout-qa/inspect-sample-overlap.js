const fs = require('fs');
const path = require('path');
const { parseCineLoveDOM, estimateTextWidth } = require('./layout-geometry-engine');
const { runAllAssertions } = require('./layout-assertions');
const { TEST_DATASETS, VIEWPORTS } = require('./test-datasets');

const CATALOG_PATH = path.resolve('THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json');
const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));

// Find thiep-cuoi-42 or first CineLove template
const item = catalog.find(t => t.id.includes('42')) || catalog.find(t => t.source === 'CINELOVE');
console.log('Sample Template:', item.id, item.name, item.demoUrl);

const fullPath = path.resolve('THIEP_CUOI_ONL/frontend/public', item.demoUrl.replace(/^\//, ''));
const html = fs.readFileSync(fullPath, 'utf8');
const parsed = parseCineLoveDOM(html);

console.log('Parsed boxes count:', parsed.textBoxes.length);
// Check sample overlap
for (let i = 0; i < parsed.textBoxes.length; i++) {
  const b1 = parsed.textBoxes[i];
  for (let j = i + 1; j < parsed.textBoxes.length; j++) {
    const b2 = parsed.textBoxes[j];
    // Check if b1 and b2 intersect
    const x1 = Math.max(b1.left, b2.left);
    const y1 = Math.max(b1.top, b2.top);
    const x2 = Math.min(b1.left + b1.width, b2.left + b2.width);
    const y2 = Math.min(b1.top + b1.height, b2.top + b2.height);
    if (x2 > x1 && y2 > y1) {
      console.log(`Overlap in template original:
        Box 1: "${b1.originalText}" [top: ${b1.top}, left: ${b1.left}, w: ${b1.width}, h: ${b1.height}]
        Box 2: "${b2.originalText}" [top: ${b2.top}, left: ${b2.left}, w: ${b2.width}, h: ${b2.height}]
      `);
    }
  }
}
