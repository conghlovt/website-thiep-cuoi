const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser-data-truth.cjs');
const checks = [], cases = [];
let b;
const check = (name, passed, evidence) => { checks.push({ name, passed: Boolean(passed), evidence }); if (!passed) console.log('FAIL', name, JSON.stringify(evidence)); };
const edit = async (selector, value) => {
  await b.run(`(()=>{const n=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(n,${JSON.stringify(value)});n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  await b.wait(150);
};
const record = () => b.run(`JSON.parse(localStorage.getItem('cinelove_pages_v1')).find(p=>location.pathname.endsWith(p.pageId))`);
const snapshot = () => b.run(`(()=>{const f=document.querySelector('iframe'),d=f.contentDocument;const clean=s=>(s||'').replace(/\\s+/g,' ').trim();return{cover:[...d.querySelectorAll('[data-v5-cover] [data-copy-key], [data-cl-collection-cover] [data-cl-cover-role]')].map(n=>({key:n.dataset.copyKey||n.dataset.clCoverRole,text:clean(n.textContent)})),body:[...d.querySelectorAll('#root-page-container [contenteditable]')].map(n=>({id:n.closest('[data-node-id]')?.dataset.nodeId,text:clean(n.textContent),original:clean(n.getAttribute('data-cl-orig-text'))})),calendars:[...d.querySelectorAll('.calendar.componentBOX')].map(n=>clean(n.textContent)),outer:document.documentElement.scrollHeight>innerHeight}})()`);
(async () => {
  b = await connect();
  try {
    b.on('Page.javascriptDialogOpening', () => b.send('Page.handleJavaScriptDialog', { accept: true }));
    await b.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] });
    b.on('Fetch.requestPaused', async e => {
      const data = { success: false, message: 'QA isolated; no real API writes', data: null };
      await b.send('Fetch.fulfillRequest', { requestId: e.requestId, responseCode: e.request.method === 'OPTIONS' ? 200 : 401, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }, { name: 'Access-Control-Allow-Origin', value: 'http://localhost:5183' }, { name: 'Access-Control-Allow-Headers', value: 'authorization,content-type' }], body: Buffer.from(JSON.stringify(data)).toString('base64') });
    });
    await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `if(location.origin==='http://localhost:5183')localStorage.removeItem('tc_auth_token');` });
    for (const id of [122, 66, 157, 1, 20]) {
      await b.viewport(1440, 900);
      await b.navigate('/', '!!document.body');
      await b.run(`localStorage.removeItem('cinelove_pages_v1')`);
      await b.navigate('/editor-template/thiep-cuoi-' + id, '!!document.querySelector(".editor-toolbar")');
      await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);
      await b.wait(1400);
      const fresh = await record(), initial = await snapshot();
      const initialUi = await b.run(`({groom:document.querySelector('#editor-groom-name').value,bride:document.querySelector('#editor-bride-name').value,library:document.querySelector('#editor-library-panel').textContent})`);
      check('Fresh draft has no content overrides CL' + id, Object.keys(fresh.designState).length === 0, fresh.designState);
      check('Fresh inner text remains original CL' + id, initial.body.every(n => !n.original || n.text.replace(/\s+/g,'').toLowerCase() === n.original.replace(/\s+/g,'').toLowerCase()), initial.body.filter(n => n.original && n.text.replace(/\s+/g,'').toLowerCase() !== n.original.replace(/\s+/g,'').toLowerCase()));
      check('Initial source extraction has no personalizedFields CL' + id, !fresh.settings.sharedData.personalizedFields?.length, fresh.settings.sharedData.personalizedFields);
      if (id === 122) {
        check('CL122 roles follow reviewed bride-first source', initialUi.bride === 'Hà Nhi' && initialUi.groom === 'Mạnh Đạt', initialUi);
        check('CL122 ceremony date preserves future source year', initialUi.library.includes('28/12/2026'), initialUi.library.slice(0,700));
      }
      const groom = 'QA Chú Rể ' + id, bride = 'QA Cô Dâu ' + id;
      await edit('#editor-groom-name', groom);
      await edit('#editor-bride-name', bride);
      const personalized = await record();
      check('Explicit name fields retain provenance CL' + id, ['groomName', 'brideName'].every(field => personalized.settings.sharedData.personalizedFields?.includes(field)), personalized.settings.sharedData.personalizedFields);
      const after = await snapshot();
      check('Name edit does not change original calendar CL' + id, JSON.stringify(after.calendars) === JSON.stringify(initial.calendars), {before:initial.calendars,after:after.calendars});
      check('Explicit shared names reach active cover CL' + id, after.cover.some(n => n.text === groom) && after.cover.some(n => n.text === bride), after.cover);
      await b.navigate('/editor/' + personalized.pageId, '!!document.querySelector(".editor-toolbar")');
      await b.until(`document.querySelector('iframe')?.style.opacity==='1'`); await b.wait(1350);
      const reloaded = await record(), reload = await snapshot();
      check('Reload keeps personal data CL' + id, reloaded.settings.sharedData.groomName === groom && reloaded.settings.sharedData.brideName === bride, reloaded.settings.sharedData);
      check('Reload keeps personalized cover roles CL' + id, reload.cover.some(n => n.text === groom) && reload.cover.some(n => n.text === bride), reload.cover);
      if (id === 122) {
        check('Fresh CL122 cover retains reviewed names/date', initial.cover.some(n=>n.text==='Hà Nhi') && initial.cover.some(n=>n.text==='Mạnh Đạt') && initial.cover.some(n=>n.text==='28/12/2026'), initial.cover);
        await b.run(`document.querySelectorAll('.editor-library-rail button')[2].click()`);
        await edit('#editor-library-panel input[type=date]', '2029-02-17');
        const dated = await record(), datedView = await snapshot();
        check('Explicit future date has provenance and reaches cover', dated.settings.sharedData.weddingDate==='2029-02-17' && dated.settings.sharedData.personalizedFields.includes('weddingDate') && datedView.cover.some(n=>n.text==='17/02/2029'), {shared:dated.settings.sharedData,cover:datedView.cover});
        await b.navigate('/editor/' + dated.pageId, '!!document.querySelector(".editor-toolbar")');
        await b.until(`document.querySelector('iframe')?.style.opacity==='1'`); await b.wait(1300);
        check('Explicit future date persists after reload', (await record()).settings.sharedData.weddingDate==='2029-02-17' && (await snapshot()).cover.some(n=>n.text==='17/02/2029'));
        const stored = await record();
        stored.localRevision += 1;stored.settings.sharedData.groomName='Giữ nguyên dữ liệu người dùng';stored.settings.sharedData.weddingDate='2031-08-09';delete stored.settings.sharedData.personalizedFields;
        await b.run(`localStorage.setItem('cinelove_pages_v1',JSON.stringify([${JSON.stringify(stored)}]))`);
        await b.navigate('/editor/'+stored.pageId,'!!document.querySelector(".editor-toolbar")');
        await b.until(`document.querySelector('iframe')?.style.opacity==='1'`); await b.wait(1300);
        check('Existing user draft is not automatically migrated', JSON.stringify((await record()).settings.sharedData)===JSON.stringify(stored.settings.sharedData),(await record()).settings.sharedData);
      }
      cases.push({ id, initialUi, initialStoredShared: fresh.settings.sharedData, initialCover: initial.cover, personalizedFields: personalized.settings.sharedData.personalizedFields, reloadCover: reload.cover });
      if (id === 122 || id === 20) await b.shot('data-truth-personalized-' + id);
    }
    check('No uncaught exceptions', b.exceptions.length === 0, b.exceptions);
  } finally {
    const report = { count: checks.length, passed: checks.filter(x => x.passed).length, allPassed: checks.every(x => x.passed), checks, cases, limits: 'Chrome CDP in isolated profile; API intercepted, no real database writes/publication; original template files unchanged.' };
    fs.writeFileSync(path.join(__dirname, 'data-truth-results.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ count: report.count, passed: report.passed, allPassed: report.allPassed }));
    await b.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
