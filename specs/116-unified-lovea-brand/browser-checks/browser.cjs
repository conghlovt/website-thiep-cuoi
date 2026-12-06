// Reuse the proven CDP transport; keep this feature's screenshots together.
const fs = require('node:fs');
const path = require('node:path');
const transport = require('../../114-lovea-editor-v2/browser-checks/browser.cjs');

exports.connect = async () => {
  const browser = await transport.connect();
  browser.shot = async name => {
    const folder = path.join(__dirname, process.env.QA_BROWSER === 'edge' ? 'after-edge' : 'after');
    fs.mkdirSync(folder, { recursive: true });
    const result = await browser.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    fs.writeFileSync(path.join(folder, name + '.png'), Buffer.from(result.data, 'base64'));
  };
  return browser;
};
