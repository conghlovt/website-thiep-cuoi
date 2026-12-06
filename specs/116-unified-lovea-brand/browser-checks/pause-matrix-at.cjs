// Gracefully pause this feature's own matrix at a completed-template boundary.
// No browser, server or user process is killed by this monitor.
const fs = require('node:fs');
const path = require('node:path');
const cutoff = Number(process.argv[2]);
if (!Number.isSafeInteger(cutoff) || cutoff < 1 || cutoff > 157) throw Error('Expected an exact template cutoff');
const reportPath = path.join(__dirname, 'catalog-six-states.json');
const controlPath = path.join(__dirname, '.tmp-lovea-matrix.pause');
const started = Date.now();
(async () => {
  while (Date.now() - started < 60 * 60 * 1000) {
    try {
      const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
      if (report.templates.length >= cutoff) {
        fs.writeFileSync(controlPath, 'Intentional browser-shard boundary after ' + report.templates.length + ' completed templates.\n');
        console.log(JSON.stringify({ cutoff, completed: report.templates.length, gracefulPauseRequested: true }));
        return;
      }
    } catch (error) {
      if (!['ENOENT'].includes(error.code) && !(error instanceof SyntaxError)) throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw Error('Matrix cutoff monitor timed out');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
