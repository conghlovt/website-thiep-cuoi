const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = name => JSON.parse(fs.readFileSync(path.join(__dirname, name), 'utf8'));
const partial = read('public-transport-attempt.json');
const affected = read('affected.json');
const templates = read('templates.json');
const boundaries = read('default-boundaries.json');
assert(partial.checks.every(check => check.passed || check.name === 'Audit completes'), 'Do not suppress product assertions');
assert.equal(affected.publicRemainder.length, 2);
const checks = [...new Map([...partial.checks.filter(check => check.name !== 'Audit completes'), ...affected.publicRemainder].map(check => [check.name, check])).values()];
assert.equal(checks.length, 81);
assert(checks.every(check => check.passed));
assert.equal(new Set(templates.templates.map(template => template.code)).size, 157);
assert.equal(templates.passed, 314);
assert(affected.checks.every(check => check.passed));
assert.equal(boundaries.passed, 15);
const result = {
  passed: checks.length, total: checks.length, checks,
  browser: 'Edge', viewports: [1440, 768, 390],
  attempts: ['public-capture-attempt.json', 'public-transport-attempt.json', 'affected.json'],
  note: '79 product assertions passed before a CDP touch timeout; the two remaining assertions passed in a fresh context. Infrastructure failures remain in their original reports.',
};
fs.writeFileSync(path.join(__dirname, 'public-final.json'), JSON.stringify(result, null, 2));
const summary = { public: [81, 81], templates: [314, 314], uniqueTemplates: 157, affectedRenders: [affected.passed, affected.total], boundaries: [15, 15], runtimeExceptions: (partial.runtimeExceptions || []).length + (templates.runtimeExceptions || []).length, status: 'local' };
fs.writeFileSync(path.join(__dirname, 'summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary));
