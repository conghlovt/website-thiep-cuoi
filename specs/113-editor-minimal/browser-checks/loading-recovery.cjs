const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

// Reuse the shared CDP transport with a separate port/profile, so this slower
// failure-path suite can run alongside the ordinary editor regression checks.
const browser = process.env.QA_BROWSER === 'edge' ? 'edge' : 'chrome';
const port = browser === 'edge' ? 9419 : 9417;
const transport = fs.readFileSync(path.join(__dirname, 'browser.cjs'), 'utf8');
assert.match(transport, /const port=edge\?\d+:\d+/, 'The shared CDP port declaration changed; update the isolated adapter.');
const isolatedTransport = transport
  .replace(/const port=edge\?\d+:\d+/, `const port=${port}`)
  .replaceAll('.tmp-minimal-', '.tmp-minimal-loading-');
assert.notEqual(isolatedTransport, transport, 'The shared CDP port declaration changed; update the isolated adapter.');
const adapter = new Module(path.join(__dirname, 'loading-browser-adapter.cjs'), module);
adapter.filename = path.join(__dirname, 'loading-browser-adapter.cjs');
adapter.paths = module.paths;
adapter._compile(isolatedTransport, adapter.filename);

(async () => {
  const b = await adapter.exports.connect();
  const rows = [], failedRequests = [], heldRequests = [];
  let hold = false;
  const output = path.join(__dirname, `loading-recovery-${browser}.json`);
  const persist = () => fs.writeFileSync(output, JSON.stringify({ browser, rows, failedRequestCount: failedRequests.length, exceptions: b.exceptions }, null, 2));
  const check = (name, passed, details = {}) => {
    rows.push({ name, passed, ...details });
    persist();
    assert.equal(passed, true, name);
    console.log(`PASS ${name}`);
  };
  const interceptDocuments = () => b.send('Fetch.enable', { patterns: [{ urlPattern: '*preview*', resourceType: 'Document', requestStage: 'Request' }] });
  const activate = async (selector, key = 'Enter') => {
    await b.run(`document.querySelector(${JSON.stringify(selector)}).focus()`);
    await b.press(key === 'Space' ? ' ' : key, key, key === 'Space' ? 32 : 13);
  };
  try {
    await b.viewport(390, 844, true);
    b.on('Fetch.requestPaused', request => {
      if (hold) heldRequests.push(request.requestId);
      else {
        failedRequests.push(request.request.url);
        b.send('Fetch.failRequest', { requestId: request.requestId, errorReason: 'ConnectionFailed' }).catch(() => {});
      }
    });
    await interceptDocuments();
    await b.navigate('/editor-template/thiep-cuoi-122', '!!document.querySelector(".editor-toolbar")');
    await b.until('!!document.querySelector(".editor-load-state [role=alert]")');
    const canvasError = await b.run(`(() => {
      const overlay = document.querySelector('.editor-load-state');
      const button = overlay.querySelector('button');
      return { text: overlay.innerText, buttonHeight: button.getBoundingClientRect().height, hidden: document.querySelector('.editor-canvas-frame iframe').getAttribute('aria-hidden') };
    })()`);
    check('Canvas network failure exposes a named alert and a 44px retry action', canvasError.buttonHeight >= 44 && canvasError.hidden === 'true' && !!canvasError.text, canvasError);

    await b.send('Fetch.disable');
    await activate('.editor-load-state button');
    await b.until('document.querySelector(".editor-canvas-frame iframe").style.opacity === "1" && !document.querySelector(".editor-canvas-placement > .editor-load-state")', 25000);
    check('Enter retries the canvas and restores invitation content', true);

    await b.run('window.__loadingAuditDocument = document.querySelector(".editor-canvas-frame iframe").contentDocument');
    await b.viewport(768, 900, true);
    await b.wait(100);
    await b.run('document.querySelector("[aria-controls=editor-library-panel]").click()');
    await b.wait(80);
    await b.press('Escape', 'Escape', 27);
    await b.run(`(() => {
      const input = document.querySelector('.editor-title-field input');
      const original = input.value;
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(input, original + ' QA'); input.dispatchEvent(new Event('input', { bubbles: true }));
      setTimeout(() => { set.call(input, original); input.dispatchEvent(new Event('input', { bubbles: true })); }, 20);
    })()`);
    await b.wait(100);
    check('Resize, panel interaction and title edits preserve the canvas document', await b.run('window.__loadingAuditDocument === document.querySelector(".editor-canvas-frame iframe").contentDocument'));

    await interceptDocuments();
    await b.run('document.querySelectorAll(".editor-toolbar-actions button")[2].click()');
    await b.until('!!document.querySelector(".editor-preview-load-state [role=alert]")');
    check('Preview network failure exposes an alert and retry', await b.run('!!document.querySelector(".editor-preview-load-state button") && document.querySelector(".editor-preview-frame iframe").getAttribute("aria-hidden") === "true"'));
    await b.send('Fetch.disable');
    await activate('.editor-preview-load-state button', 'Space');
    await b.until('document.querySelector(".editor-preview-frame iframe")?.style.opacity === "1" && !document.querySelector(".editor-preview-load-state")', 25000);
    check('Space retries the preview and restores invitation content', true);
    await b.press('Escape', 'Escape', 27);
    await b.wait(100);
    check('Escape closes the recovered preview', await b.run('!document.querySelector(".editor-preview-modal[open]")'));

    hold = true;
    await interceptDocuments();
    await b.run('document.querySelectorAll(".editor-toolbar-actions button")[2].click()');
    await b.wait(8400);
    check('A pending preview offers retry after eight seconds', await b.run('!!document.querySelector(".editor-preview-load-state button") && !document.querySelector(".editor-preview-load-state [role=alert]")'));
    await b.wait(12100);
    check('A pending preview reports failure after twenty seconds', await b.run('!!document.querySelector(".editor-preview-load-state [role=alert]")'));
    for (const requestId of heldRequests) await b.send('Fetch.failRequest', { requestId, errorReason: 'ConnectionFailed' }).catch(() => {});
    hold = false;
    await b.send('Fetch.disable');
    await activate('.editor-preview-load-state button');
    await b.until('document.querySelector(".editor-preview-frame iframe")?.style.opacity === "1"', 25000);
    check('Enter recovers a timed-out preview', true);
    assert.equal(b.exceptions.length, 0, 'No uncaught browser exceptions');
    console.log(JSON.stringify({ browser, passed: rows.length, total: 9, uncaught: b.exceptions.length }));
  } finally {
    persist();
    await b.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
