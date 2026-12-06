// Preserve each raw browser report, then combine unique catalog identities.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const definitions = [
  { file: 'catalog-six-states-chrome.json', browser: 'chrome', folder: '.tmp-lovea-matrix' },
  { file: 'catalog-six-states-edge.json', browser: 'edge', folder: '.tmp-lovea-matrix-edge' },
];
const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../THIEP_CUOI_ONL/fe/web/src/services/fullTemplateCatalog.json'), 'utf8'));
const order = new Map(catalog.map((item, index) => [item.id, index]));
const combined = new Map(), overlaps = [], sourceReports = [];
for (const definition of definitions) {
  const report = JSON.parse(fs.readFileSync(path.join(__dirname, definition.file), 'utf8'));
  assert.equal(report.setupError, undefined, definition.file);
  assert.equal(report.catalogCount, 157, definition.file);
  sourceReports.push({ file: definition.file, browser: definition.browser,
    templates: report.templates.length, startedAt: report.startedAt, finishedAt: report.finishedAt,
    intentionalShardPause: !!report.pausedForCorrection });
  for (const entry of report.templates) {
    assert.ok(order.has(entry.templateId), entry.templateId);
    assert.equal(entry.states.length, 6, entry.code);
    assert.ok(entry.passed && entry.states.every(state => state.passed), entry.code + ': unresolved failed attempt');
    assert.equal(entry.runtimeErrors.length, 0, entry.code + ': runtime exception');
    const row = { ...entry, browser: definition.browser,
      screenshotDirectory: report.screenshotDirectory || definition.folder };
    for (const state of row.states) assert.ok(fs.existsSync(path.join(__dirname, row.screenshotDirectory, state.shot)), row.code + ': screenshot missing');
    if (combined.has(row.templateId)) overlaps.push(row.templateId);
    else combined.set(row.templateId, row);
  }
}
assert.equal(combined.size, 157, 'Unique catalog coverage');
const templates = [...combined.values()].sort((a, b) => order.get(a.templateId) - order.get(b.templateId));
const report = {
  startedAt: sourceReports.map(row => row.startedAt).sort()[0],
  finishedAt: sourceReports.map(row => row.finishedAt).sort().at(-1),
  method: 'Actual catalog sources and six-state production renderers with real isolated API and private photo upload; Chrome and Edge shards merged by stable template identity. Raw reports retained.',
  catalogCount: 157, templates, sourceReports, duplicatePassedIdentities: overlaps,
  totalStates: templates.reduce((count, row) => count + row.states.length, 0),
  passedStates: templates.flatMap(row => row.states).filter(state => state.passed).length,
  runtimeExceptions: templates.reduce((count, row) => count + row.runtimeErrors.length, 0),
  protectedStyleDifferences: templates.flatMap(row => row.states.find(state => state.name === 'untouched-editor').evidence.protectedStyleDifferences),
  motionChanges: templates.flatMap(row => row.motionChanges || []),
  unresolvedSemanticTemplates: templates.filter(row => row.unverifiedFields.length).map(row => ({ code: row.code, fields: row.unverifiedFields })),
};
assert.equal(report.totalStates, 942);
assert.equal(report.passedStates, 942);
fs.writeFileSync(path.join(__dirname, 'catalog-six-states.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ templates: templates.length, states: report.totalStates,
  passed: report.passedStates, runtimeExceptions: report.runtimeExceptions,
  styleDifferences: report.protectedStyleDifferences.length, motionChanges: report.motionChanges.length,
  unresolvedSemanticTemplates: report.unresolvedSemanticTemplates.length, overlaps: overlaps.length }));
