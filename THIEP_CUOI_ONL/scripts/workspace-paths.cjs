// Historical audit manifests keep their original paths. Translate only on read.
const path = require('node:path');
const { legacyRoots, applications } = require('../workspace-paths.json');
const workspaceRoot = path.resolve(__dirname, '../..');
const appRoot = path.resolve(__dirname, '..');

function resolveRecordedPath(recorded) {
  let relative = String(recorded).replaceAll('\\', '/');
  for (const [old, current] of Object.entries(legacyRoots)) {
    const prefix = `THIEP_CUOI_ONL/${old}`;
    if (relative === prefix || relative.startsWith(prefix + '/')) {
      relative = 'THIEP_CUOI_ONL/' + current + relative.slice(prefix.length);
      break;
    }
  }
  const target = path.resolve(workspaceRoot, relative);
  const fromRoot = path.relative(workspaceRoot, target);
  if (path.isAbsolute(fromRoot) || fromRoot === '..' || fromRoot.startsWith('..' + path.sep)) {
    throw new Error('Recorded path escapes the workspace');
  }
  return target;
}

module.exports = { workspaceRoot, appRoot, applications, resolveRecordedPath };
