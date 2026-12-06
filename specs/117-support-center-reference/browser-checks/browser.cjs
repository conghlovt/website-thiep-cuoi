const fs = require('node:fs');
const path = require('node:path');
const transport = require('../../114-lovea-editor-v2/browser-checks/browser.cjs');
exports.connect = async () => {
  const browser = await transport.connect();
  browser.shot = async (name, full = false) => {
    const folder = path.join(__dirname, process.env.QA_PHASE || 'after');
    fs.mkdirSync(folder, { recursive: true });
    const clip = full ? await browser.run('({x:0,y:0,width:innerWidth,height:Math.min(16000,document.documentElement.scrollHeight),scale:1})') : undefined;
    const result = await browser.send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: full, ...(clip ? { clip } : {}) });
    const file = path.join(folder, name + '.png');
    fs.writeFileSync(file, Buffer.from(result.data, 'base64'));
    return path.relative(path.dirname(__dirname), file).replaceAll('\\', '/');
  };
  return browser;
};
