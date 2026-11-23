const http = require('http');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');

async function testPage() {
  console.log('Ensuring Chrome is running...');
  await ensureChrome();
  console.log('Chrome is ready on port', CDP_PORT);

  // 1. Create a new target page using PUT
  const target = await new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: CDP_PORT,
      path: '/json/new?about:blank',
      method: 'PUT'
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    req.end();
  });

  console.log('Target created:', target.id);

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 1;
  const pending = new Map();

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const msgId = id++;
      pending.set(msgId, { resolve, reject });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  ws.onmessage = (event) => {
    const res = JSON.parse(event.data);
    if (res.id && pending.has(res.id)) {
      const { resolve, reject } = pending.get(res.id);
      pending.delete(res.id);
      if (res.error) reject(res.error);
      else resolve(res.result);
    }
  };

  await new Promise(resolve => ws.onopen = resolve);
  console.log('Connected to target WebSocket');

  // Enable Page & DOM
  await send('Page.enable');
  await send('DOM.enable');

  // Set device metrics override to 375x812 (iPhone X/12)
  await send('Emulation.setDeviceMetricsOverride', {
    width: 375,
    height: 812,
    deviceScaleFactor: 2,
    mobile: true
  });
  console.log('Set viewport to 375x812 mobile emulation');

  // Navigate to template
  const templatePath = 'file:///d:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html';
  await send('Page.navigate', { url: templatePath });

  // Wait for load & styles
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Evaluate bounding boxes in page
  const evalResult = await send('Runtime.evaluate', {
    expression: `(() => {
      const boxes = Array.from(document.querySelectorAll('.text-box-component'));
      return {
        totalBoxes: boxes.length,
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        sampleBoxes: boxes.slice(0, 8).map(b => {
          const rect = b.getBoundingClientRect();
          const text = (b.innerText || '').trim();
          return {
            text: text.slice(0, 30),
            x: Math.round(rect.x),
            y: Math.round(rect.y),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            overflowsRight: rect.right > window.innerWidth
          };
        })
      };
    })()`,
    returnByValue: true
  });

  console.log('Results from Headless Chrome:');
  console.log(JSON.stringify(evalResult.result.value, null, 2));

  // Close target
  await send('Target.closeTarget', { targetId: target.id }).catch(() => {});
  ws.close();
  console.log('CDP Test Complete!');
  stopChrome();
  process.exit(0);
}

testPage().catch(err => {
  console.error('Error in testPage:', err);
  stopChrome();
  process.exit(1);
});
