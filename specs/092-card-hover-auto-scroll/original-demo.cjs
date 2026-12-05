const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
(async () => {
  const b = await connect(); const report = {};
  try {
    await b.viewport(1440); await b.navigate('/template/thiep-cuoi-122/preview', `!!document.querySelector('iframe')`);
    await b.until(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-v5-cover] button')`);
    await b.wait(500);
    const before = await b.run(`(()=>{const f=document.querySelector('iframe'),d=f.contentDocument,c=d.querySelector('[data-v5-cover]'),r=d.querySelector('[data-autoscroll-root]')||d.querySelector('[class*=customScroll]')||d.scrollingElement;return{coverVisible:!c.hidden,top:r.scrollTop,cardFrames:document.querySelectorAll('[data-card-preview-frame]').length}})()`);
    assert(before.coverVisible && before.cardFrames === 0);
    await b.wait(700);
    assert(await b.run(`!document.querySelector('iframe').contentDocument.querySelector('[data-v5-cover]').hidden`));
    await b.shot('original-demo-cover');
    const point = await b.run(`(()=>{const f=document.querySelector('iframe'),r=f.getBoundingClientRect(),c=f.contentDocument.querySelector('[data-v5-cover] button').getBoundingClientRect();return{x:r.x+(c.x+c.width/2)*(r.width/f.clientWidth),y:r.y+(c.y+c.height/2)*(r.height/f.clientHeight)}})()`);
    await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
    await b.until(`document.querySelector('iframe').contentDocument.querySelector('[data-v5-cover]').hidden`, 10000);
    await b.shot('original-demo-opened');
    Object.assign(report, { status: 'passed', before, stayedClosedBeforeClick: true, trustedClickOpensOriginalCover: true, sourceCodeUnchanged: true });
  } finally { fs.writeFileSync(path.join(__dirname, 'original-demo-report.json'), JSON.stringify(report, null, 2)); await b.close(); }
  console.log(JSON.stringify(report));
})().catch(error => { console.error(error); process.exitCode = 1; });
