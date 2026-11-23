const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:5174';
const output = path.resolve(__dirname, '../../../', process.env.REPAIR_OUTPUT_DIR || 'specs/010-c42-seven-repairs');
const reviewedAssets = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../specs/011-c42-clean-photo-repair/reviewed-assets.json'), 'utf8'));
const unmarkedDesignUrls = reviewedAssets.filter(item => item.method === 'unmarked design resource').map(item => item.url);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map();
  let sequence = 0;
  ws.onmessage = event => {
    const message = JSON.parse(event.data), item = pending.get(message.id);
    if (!item) return;
    pending.delete(message.id); message.error ? item.reject(message.error) : item.resolve(message.result);
  };
  await new Promise(resolve => { ws.onopen = resolve; });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++sequence, { resolve, reject }); ws.send(JSON.stringify({ id: sequence, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const waitFor = async expression => {
    for (let attempt = 0; attempt < 120; attempt++) {
      if (await evaluate(expression)) return;
      await pause(100);
    }
    throw Error('Timeout: ' + expression);
  };
  const ready = async () => {
    await waitFor(`document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-42"]') !== null && !!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-42"]')`);
    await evaluate(`window.fd=document.querySelector('iframe').contentDocument`);
    await evaluate(`Promise.race([fd.fonts.ready,new Promise(resolve=>setTimeout(resolve,2000))])`);
    await pause(300);
  };
  const click = async selector => {
    await evaluate(`fd.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);
    await pause(100);
    const point = await evaluate(`(()=>{const f=document.querySelector('iframe').getBoundingClientRect(),r=fd.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:f.left+r.left+r.width/2,y:f.top+r.top+r.height/2}})()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
  };
  const results = [];
  const capture = async name => {
    const screenshot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(output, name + '.png'), Buffer.from(screenshot.data, 'base64'));
  };
  try {
    await send('Page.enable'); await send('Network.enable');
    // Prove the address/link remains available when the external provider cannot load.
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    for (const width of [390, 768, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: baseUrl + '/preview/thiep-cuoi-42' });
      await pause(600); await ready();
      assert.equal(await evaluate(`fd.documentElement.dataset.clCoverOpen`), 'false', 'Preview must start closed');
      const originalPhotos = await evaluate(`[...fd.querySelectorAll('.photo-component,.photo-box-component,.photo-bg-wrap,.letter')].flatMap(node=>[node,...node.querySelectorAll('[style],img')]).map(node=>(node.getAttribute('style')||'')+' '+(node.getAttribute('src')||'')).filter(value=>/\\/cinelove\\/restored\\//.test(value)&&!${JSON.stringify(unmarkedDesignUrls)}.some(url=>value.includes(url)))`);
      assert.deepEqual(originalPhotos, [], 'C42 photographs must stay watermark-free; originals are reference only');
      if (width === 390 && !process.env.REPAIR_PRODUCTION) await capture('cover-390');
      // Touch, not a synthetic element.click(), must open the cover.
      const point = await evaluate(`(()=>{const f=document.querySelector('iframe').getBoundingClientRect(),r=fd.querySelector('.envelope-container').getBoundingClientRect();return{x:f.left+r.left+r.width/2,y:f.top+r.top+r.height/2}})()`);
      await send('Emulation.setTouchEmulationEnabled', { enabled: true });
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, radiusX: 1, radiusY: 1 }] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await waitFor(`fd.documentElement.dataset.clCoverOpen === 'true'`);
      assert.equal(await evaluate(`fd.querySelector('[data-node-id="Q0QXN8NnYV"]').style.visibility`), 'hidden');
      await send('Emulation.setTouchEmulationEnabled', { enabled: false });
      const layout = await evaluate(`(()=>{
        const para=fd.querySelector('[data-node-id="yzG9SiFPMT"] [contenteditable]'), photo=fd.querySelector('[data-node-id="jJi9lL6Inm"]');
        const p=para.getBoundingClientRect(),b=photo.getBoundingClientRect(),date=fd.querySelector('[data-node-id="dgk-5_grgZ"] [contenteditable]');
        const map=fd.querySelector('[data-node-id="6h36zPFUAd"] iframe'),link=fd.querySelector('[data-cl-map-address]');
        const line=fd.querySelector('[data-cl-timeline-line]');
        return {paragraphBottom:p.bottom,photoBottom:b.bottom,paragraphHeight:p.height,paragraphFont:fd.defaultView.getComputedStyle(para).fontSize,
          dateColor:fd.defaultView.getComputedStyle(date).color,dateFont:fd.defaultView.getComputedStyle(date).fontFamily,
          mapUrl:map.src,address:link.textContent,mapLink:link.href,lineHeight:line.getBoundingClientRect().height,
          interactions:fd.documentElement.dataset.clInteractions,
          lineWidth:line.querySelector('line').getBoundingClientRect().width};})()`);
      assert.ok(layout.paragraphBottom <= layout.photoBottom - 2, JSON.stringify(layout));
      assert.equal(layout.dateColor, 'rgb(139, 47, 48)'); assert.ok(layout.dateFont.includes('Georgia'));
      assert.equal(new URL(layout.mapUrl).searchParams.get('output'), 'embed');
      assert.ok(new URL(layout.mapUrl).searchParams.get('q').includes('18A'));
      assert.ok(layout.address.includes('18A') && layout.mapLink.includes('query='));
      assert.equal(await evaluate(`fd.querySelector('[data-cl-map-address]').textContent.startsWith(JSON.parse(fd.getElementById('cinelove-source-template').textContent).nodes['6h36zPFUAd'].props.address)`), true);
      assert.ok(layout.lineHeight > 50, JSON.stringify(layout));
      assert.ok(layout.lineWidth < 3, 'Timeline must be vertical, not rotated horizontal');
      if (width === 390 && !process.env.REPAIR_PRODUCTION) {
        for (const [identity, name] of [['jJi9lL6Inm','invitation-390'],['aYUE311Jkd','timeline-390'],['6h36zPFUAd','map-offline-fallback-390']]) {
          await evaluate(`fd.querySelector('[data-node-id="${identity}"]').scrollIntoView({block:'center'})`);
          await pause(1600); await capture(name);
        }
        await evaluate(`fd.querySelector('[style*="/repaired/a54218b161ebbea382506e13-v2.webp"]').scrollIntoView({block:'center'})`);
        await pause(1800); await capture('repaired-gallery-eye-390');
      }
      await click('input[name="rsvp-attendance"][value="no"] + span');
      const no = await evaluate(`(()=>{const input=fd.querySelector('input[name="rsvp-attendance"][value="no"]');return{checked:input.checked,styled:input.closest('label').className.includes('radioChecked')}})()`);
      assert.deepEqual(no, { checked: true, styled: true });
      await click('input[name="rsvp-attendance"][value="yes"] + span');
      assert.equal(await evaluate(`fd.querySelector('input[name="rsvp-attendance"][value="yes"]').checked`), true);
      await click('#rsvp-attendee-count');
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      assert.equal(await evaluate(`fd.querySelector('#rsvp-attendee-count').value`), '2');
      const count = await evaluate(`fd.querySelectorAll('[data-cl-map-address]').length`);
      assert.equal(count, 1);
      await evaluate(`[...document.querySelectorAll('button')].find(button=>button.textContent.includes('Phát lại')).click()`);
      await pause(600); await ready();
      assert.equal(await evaluate(`fd.documentElement.dataset.clCoverOpen`), 'false');
      assert.equal(await evaluate(`fd.querySelector('[data-node-id="Q0QXN8NnYV"]').style.visibility`), 'visible');
      if (width === 390) {
        await evaluate(`fd.querySelector('.envelope-container').focus()`);
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        await waitFor(`fd.documentElement.dataset.clCoverOpen === 'true'`);
      }
      results.push({ width, tap: true, replayClosed: true, ...layout, rsvp: true, countSelected: 2 });
    }
    if (!process.env.REPAIR_PRODUCTION) {
      const compatibility = await evaluate(`(async()=>{
        const bridge=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');
        const repairs=await import('/src/features/invitation/archivedTemplateRepairs.ts');
        bridge.applyDesignStateToCanvas(fd,{'dgk-5_grgZ':{color:'#123456'},'6h36zPFUAd':{mapQuery:'Test venue, Hanoi'}},undefined,false);
        repairs.applyC42Presentation(fd,'thiep-cuoi-42');repairs.installArchivedInteractions(fd);
        const date=fd.querySelector('[data-node-id="dgk-5_grgZ"] [contenteditable]');
        return {color:fd.defaultView.getComputedStyle(date).color,mapQuery:new URL(fd.querySelector('[data-node-id="6h36zPFUAd"] iframe').src).searchParams.get('q'),links:fd.querySelectorAll('[data-cl-map-address]').length,lines:fd.querySelectorAll('[data-cl-timeline-line]').length};
      })()`);
      assert.deepEqual(compatibility,{color:'rgb(18, 52, 86)',mapQuery:'Test venue, Hanoi',links:1,lines:1});
    }
    await send('Page.navigate', { url: baseUrl + '/preview/thiep-cuoi-42?play=true' });
    await pause(600); await ready();
    assert.equal(await evaluate(`fd.documentElement.dataset.clCoverOpen`), 'true', 'Explicit autoplay still opens');
    const publicDir = path.resolve(__dirname, '../../frontend/public');
    const originals = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../specs/010-c42-seven-repairs/original-image-verification.json'), 'utf8'));
    for (const image of originals) {
      assert.equal(createHash('sha256').update(fs.readFileSync(path.join(publicDir, image.url))).digest('hex'), image.sha256);
    }
    const approved = reviewedAssets;
    for (const image of approved) {
      assert.equal(createHash('sha256').update(fs.readFileSync(path.join(publicDir, image.url))).digest('hex'), image.outputSha256);
    }
    fs.writeFileSync(path.join(output, process.env.REPAIR_PRODUCTION ? 'production-browser.json' : 'development-browser.json'), JSON.stringify({ results, explicitAutoplay: true, originalImages: originals.length, mapProviderBlockedForFallbackTest: true }, null, 2));
    console.log('C42 seven-repair checks passed', results.map(item=>({width:item.width,font:item.paragraphFont,rsvp:item.rsvp})), originals.length);
  } finally { await send('Page.close'); ws.close(); stopChrome(); }
}
main().catch(error => { console.error(error); stopChrome(); process.exitCode = 1; });
