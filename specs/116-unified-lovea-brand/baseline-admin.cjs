const fs = require('node:fs');
const path = require('node:path');
process.env.QA_ORIGIN = 'http://localhost:5184';
const { connect } = require('../114-lovea-editor-v2/browser-checks/browser.cjs');
(async () => {
  const b = await connect();
  try {
    await b.viewport(1440, 960);
    await b.navigate('/admin/settings/general', '!!document.querySelector("form")');
    const result = await b.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    fs.writeFileSync(path.join(__dirname, 'admin-before.png'), Buffer.from(result.data, 'base64'));
  } finally { await b.close(); }
})();
