import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const publicDir = path.join(root, 'THIEP_CUOI_ONL/frontend/public');
const configDir = path.join(publicDir, 'legacy/cinelove/config');
const reportDir = path.join(root, 'specs/006-cinelove-source-runtime');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const index = read(path.join(configDir, 'index.json'));
const audit = read(path.join(reportDir, 'source-audit.json'));
assert.equal(index.templates.length, 188);
assert.equal(new Set(index.templates.map(template => template.slug)).size, 188);
assert.equal(audit.comparisons.length, 188);
assert.ok(audit.comparisons.every(comparison => comparison.supplementMatches));
assert.deepEqual(audit.graphErrors, []);
let nodes = 0;
let continuous = 0;
let localized = 0;
const componentTypes = new Set();
const motionTypes = new Set(['none', 'rotate', 'wiggle', 'wobble', 'float', 'pulse', 'shake', 'bounce']);
for (const entry of index.templates) {
  const template = read(path.join(publicDir, entry.url));
  assert.equal(template.schemaVersion, 1);
  assert.equal(template.slug, entry.slug);
  assert.equal(template.provenance.supplementMatches, true);
  assert.equal(template.provenance.sourceSha256, entry.sourceSha256);
  assert.equal(Object.keys(template.nodes).length, entry.nodeCount);
  assert.deepEqual(template.canvas, template.nodes.ROOT.props);
  for (const [identity, node] of Object.entries(template.nodes)) {
    nodes++;
    componentTypes.add(node.type.resolvedName);
    assert.ok(node.props && Array.isArray(node.nodes) && node.linkedNodes);
    if (identity !== 'ROOT') assert.ok(template.nodes[node.parent], `${entry.slug}/${identity} parent`);
    for (const child of [...node.nodes, ...Object.values(node.linkedNodes)]) {
      assert.equal(template.nodes[child]?.parent, identity, `${entry.slug}/${identity} child`);
    }
    const motion = node.props.continuousAnimation;
    if (motion) {
      assert.ok(motionTypes.has(motion.type), `${entry.slug}/${identity}: ${motion.type}`);
      if (motion.type !== 'none') continuous++;
    }
  }
  for (const [url, local] of Object.entries(template.media)) {
    assert.ok(template.assets.includes(url));
    assert.ok(local.startsWith('/legacy/cinelove/'));
    assert.ok(fs.existsSync(path.join(publicDir, local)), `${entry.slug}: ${local}`);
    localized++;
  }
  for (const font of template.fonts || []) {
    assert.ok(fs.existsSync(path.join(publicDir, font.url)), `${entry.slug}: ${font.family}`);
  }
}
assert.equal(nodes, audit.nodesIncludingRoots);
assert.equal(componentTypes.size, 22);
const result = { templates: 188, nodes, componentTypes: componentTypes.size, continuous,
  localizedReferences: localized, sourceComparisons: 188, graphFailures: 0 };
fs.writeFileSync(path.join(reportDir, 'source-verification.json'), JSON.stringify(result, null, 2));
console.log('Source configuration checks passed', result);
