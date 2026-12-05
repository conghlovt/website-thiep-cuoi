const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { connect } = require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');

(async () => {
  const b = await connect();
  const rows = [];
  try {
    for (const width of [390, 1440]) {
      await b.viewport(width, width === 390 ? 844 : 1000, width === 390);
      for (const number of [1,2,9,16,20,23,28,30,34,39,52,55]) {
        await b.navigate('/legacy/cinelove/cinelove.me/template/thiep-cuoi-' + number + '/preview.html?khach=QA%20Merge', "!!document.querySelector('#cl-collection-entry-cover')");
        await b.run(`Promise.all([...document.querySelectorAll('.cl-collection-panel')].map(element=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src=getComputedStyle(element).backgroundImage.slice(5,-2)})))`);
        await b.wait(150);
        const before = await b.run(`(()=>{const r=document.querySelector('#cl-collection-entry-cover');return{coverCount:document.querySelectorAll('[data-cl-collection-cover]').length,v5:document.querySelectorAll('[data-v5-cover]').length,visible:getComputedStyle(r).display!=='none',bride:r.querySelector('[data-cl-cover-role="bride"]')?.textContent,groom:r.querySelector('[data-cl-cover-role="groom"]')?.textContent,date:r.querySelector('[data-cl-cover-role="date"]')?.textContent,guest:r.querySelector('[data-cl-cover-role="guest"]')?.textContent}})()`);
        assert.equal(before.coverCount, 1); assert.equal(before.v5, 0); assert.ok(before.visible);
        assert.ok(before.bride && before.groom && before.date, JSON.stringify({number,width,before}));
        assert.equal(before.guest, 'QA Merge');
        const clipped = await b.run(`(()=>{const stage=document.querySelector('.cl-collection-stage').getBoundingClientRect();return [...document.querySelectorAll('.cl-collection-field')].filter(e=>{const r=e.getBoundingClientRect();return r.left<stage.left-1||r.right>stage.right+1}).map(e=>e.dataset.clCoverRole)})()`);
        assert.deepEqual(clipped, [], `Text boxes outside artwork: ${number}/${width}`);
        if ([1,20,52].includes(number)) await b.shot('collection-' + number + '-' + width);
        await b.run(`window.__collectionEvents=[];document.addEventListener('cl:cover-open',()=>window.__collectionEvents.push({ready:document.querySelector('#cl-collection-entry-cover').dataset.clCollectionOpened,display:getComputedStyle(document.querySelector('#cl-collection-entry-cover')).display}));document.querySelector('#cl-collection-entry-cover button').focus()`);
        if (number % 3 === 0) await b.press(' ', 'Space', 32);
        else if (number % 3 === 1) await b.press('Enter', 'Enter', 13);
        else if (width === 390) await b.touch('#cl-collection-entry-cover button');
        else {
          const point = await b.run(`(()=>{const r=document.querySelector('#cl-collection-entry-cover button').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
          await b.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
          await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
        }
        await b.until(`document.querySelector('#cl-collection-entry-cover').dataset.clCollectionOpened==='true'`);
        const after = await b.run(`({events:window.__collectionEvents,content:!!document.querySelector('#root-page-container')&&getComputedStyle(document.querySelector('#root-page-container')).display!=='none',cover:getComputedStyle(document.querySelector('#cl-collection-entry-cover')).display})`);
        assert.ok(after.content); assert.equal(after.cover,'none'); assert.equal(after.events.length,1);
        assert.ok(after.events.every(event=>event.ready==='true'&&event.display==='none'),JSON.stringify(after));
        if (number === 1) {
          await b.run(`import('/src/features/invitation/sourceOpening.ts').then(module=>{window.__qaSourceOpening=module;module.setSourceOpening(document,true)})`);
          assert.equal(await b.run(`getComputedStyle(document.querySelector('#cl-collection-entry-cover')).display`),'none','Repeated open must not restore the completed overlay');
          await b.run(`window.__qaSourceOpening.setSourceOpening(document,false)`);
          assert.equal(await b.run(`getComputedStyle(document.querySelector('#cl-collection-entry-cover')).display`),'grid');
          await b.run(`window.__qaSourceOpening.setSourceOpening(document,true)`);
          await b.until(`document.querySelector('#cl-collection-entry-cover').dataset.clCollectionOpened==='true'`);
          assert.equal(await b.run(`getComputedStyle(document.querySelector('#cl-collection-entry-cover')).display`),'none');
        }
        rows.push({number,width,passed:true,bride:before.bride,groom:before.groom,date:before.date});
      }
    }
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await b.navigate('/legacy/cinelove/cinelove.me/template/thiep-cuoi-1/preview.html',"!!document.querySelector('#cl-collection-entry-cover')");
    await b.run(`document.querySelector('#cl-collection-entry-cover button').focus()`);
    await b.press('Enter','Enter',13);
    await b.until(`document.querySelector('#cl-collection-entry-cover').dataset.clCollectionOpened==='true'`,2000);
    assert.equal(b.exceptions.length,0,JSON.stringify(b.exceptions));
    const output = path.join(__dirname, '../artifacts/collection-entry-opening.json');
    fs.mkdirSync(path.dirname(output),{recursive:true});
    fs.writeFileSync(output,JSON.stringify({count:rows.length,allPassed:true,reducedMotion:true,uncaught:0,rows},null,2));
    console.log(JSON.stringify({count:rows.length,allPassed:true,reducedMotion:true,uncaught:0}));
  } finally { await b.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});
