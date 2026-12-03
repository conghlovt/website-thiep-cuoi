const fs = require('fs');
const crypto = require('crypto');
const assert = require('assert/strict');
const base = 'specs/082-remaining-wedding-covers/';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const entries = read(base + 'inventory.json');
const expected = new Set(entries.map(e => e.slug));

(async () => {
  const result = { renders: {}, interactions: 0, demos: 0, sourceUnchanged: true, catalogs: {}, links: [] };
  for (const mode of ['mobile', 'narrow', 'desktop']) {
    const rows = read(base + mode + '-audit.json');
    assert.equal(rows.length, entries.length);
    for (const row of rows) {
      assert(!row.normal.hidden && row.normal.fonts && row.normal.images, row.code + ' assets');
      for (const copy of row.long.copies) {
        assert(!copy.overflow, row.code + ' ' + copy.key + ' overflow');
        if (copy.key === 'guest') assert(copy.font >= 16, row.code + ' guest size');
        if (copy.key === 'button') assert(copy.rect.height >= 44, row.code + ' button size');
      }
    }
    result.renders[mode] = { checked: rows.length, failures: 0 };
  }
  const cases = read(base + 'interactions.json');
  assert.equal(cases.length, 38);
  for (const { code, before, after } of cases) {
    assert(!before.hidden && !before.opening, code + ' automatically opened');
    assert(after.hidden && !after.pending && !after.temporary && !after.inert, code + ' cleanup');
    assert(after.opacity === '1' && after.filter === 'none' && !after.focusInCover && !after.qa.earlyScroll, code + ' visibility');
  }
  result.interactions = cases.length;
  const demos = read(base + 'demo-flow.json');
  assert.equal(demos.length, 19);
  for (const { code, before, after } of demos) {
    assert(!before.hidden && before.scroll === 0, code + ' early demo');
    assert(after.hidden && after.scroll > 0 && !after.qa.early && after.qa.firstScroll >= after.qa.opened, code + ' demo timing');
  }
  result.demos = demos.length;
  for (const entry of entries) {
    const raw = fs.readFileSync('THIEP_CUOI_ONL/frontend/public/legacy/cinelove/config/' + entry.slug + '.json');
    assert.equal(crypto.createHash('sha256').update(raw).digest('hex'), entry.sourceHash, entry.code + ' source changed');
  }
  const allowed = ['thumbnailUrl', 'showcaseUrl', 'hasEnvelope', 'openingEffectType', 'openingEffectLabel', 'demoUrl'];
  const strip = row => Object.fromEntries(Object.entries(row).filter(([key]) => !allowed.includes(key)));
  for (const kind of ['frontend', 'backend']) {
    const before = read(base + kind + '-catalog-before.json');
    const file = kind === 'frontend' ? 'frontend/src/services/' : 'backend/src/main/resources/data/';
    const after = read('THIEP_CUOI_ONL/' + file + 'fullTemplateCatalog.json');
    assert.equal(after.length, before.length);
    let changed = 0;
    for (let i = 0; i < after.length; i++) {
      assert.deepEqual(strip(after[i]), strip(before[i]));
      if (JSON.stringify(after[i]) !== JSON.stringify(before[i])) {
        assert(expected.has(after[i].originalSlug), 'Unexpected catalog change');
        changed++;
      }
    }
    assert.equal(changed, 19);
    result.catalogs[kind] = { total: after.length, changed };
  }
  for (const path of ['index.html', 'covers-overview.jpg', 'long-names-overview.jpg', 'opening-frames.jpg']) {
    const url = 'http://127.0.0.1:5173/reports/illustrated-nineteen/' + path;
    const response = await fetch(url);
    assert.equal(response.status, 200, url);
    result.links.push({ url, status: response.status });
  }
  fs.writeFileSync(base + 'final-verification.json', JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result));
})().catch(error => { console.error(error.message); process.exitCode = 1; });
