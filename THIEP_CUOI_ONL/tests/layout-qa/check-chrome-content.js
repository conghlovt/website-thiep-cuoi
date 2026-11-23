const http = require('http');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');

async function testPage() {
  await ensureChrome();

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

  await send('Page.enable');
  await send('DOM.enable');

  const templatePath = 'file:///D:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html';
  await send('Page.navigate', { url: templatePath });

  await new Promise(resolve => setTimeout(resolve, 2000));

  const pageInfo = await send('Runtime.evaluate', {
    expression: `({
      url: window.location.href,
      title: document.title,
      bodyLength: document.body.innerHTML.length,
      snippet: document.body.innerHTML.slice(0, 300)
    })`,
    returnByValue: true
  });

  console.log('Page info in Chrome:', pageInfo.result.value);

  await send('Target.closeTarget', { targetId: target.id }).catch(() => {});
  ws.close();
  stopChrome();
}

testPage().catch(err => {
  console.error(err);
  stopChrome();
});
