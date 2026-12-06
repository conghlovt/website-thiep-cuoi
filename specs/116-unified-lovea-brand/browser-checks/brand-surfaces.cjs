process.env.QA_BROWSER = 'edge';
process.env.QA_ORIGIN = 'http://localhost:5185';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { connect } = require('./browser.cjs');
const checks = [];
let browser;
const check = (name, passed, evidence) => {
  checks.push({ name, passed: !!passed, evidence });
  if (!passed) console.log('FAIL', name, JSON.stringify(evidence));
};
async function api(route, token, method = 'GET', body) {
  const response = await fetch('http://127.0.0.1:8095/api/v1' + route, {
    method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (!response.ok) throw Error('API ' + response.status + ': ' + result.message);
  return result.data;
}
async function edit(selector, value) {
  await browser.run(`(()=>{const n=document.querySelector(${JSON.stringify(selector)});if(!n)throw Error('Missing input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(n,${JSON.stringify(value)});n.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await browser.wait(180);
}
(async () => {
  try {
    browser = await connect();
    for (const width of [1440, 390]) {
      await browser.viewport(width, width === 390 ? 844 : 960, width === 390);
      for (const [name, route] of [['home','/'], ['about','/ve-lovea'], ['catalog','/mau-thiep'], ['pricing','/bang-gia'], ['support','/ho-tro'], ['account','/dang-nhap']]) {
        await browser.navigate(route, '!!document.querySelector("h1")');
        await browser.wait(700);
        const evidence = await browser.run(`({lovea:document.body.innerText.includes('Lovea'),oldBrand:/cinelove|chungdoi/i.test(document.body.innerText),fits:document.documentElement.scrollWidth<=innerWidth+1,title:document.title})`);
        check(name + ' Lovea branding and viewport ' + width, evidence.lovea && !evidence.oldBrand && evidence.fits, evidence);
        await browser.shot(name + '-' + width);
      }
    }
    await browser.navigate('/mau-thiep/cinelove', '!!document.querySelector("h1")');
    await browser.wait(200);
    check('Old catalog route forwards to Lovea', await browser.run(`!location.pathname.includes('cinelove')`));

    await browser.viewport(500, 900);
    for (const [name, route] of [['canonical','/templates/lovea/thiep-cuoi-122/preview.html'], ['legacy','/legacy/cinelove/cinelove.me/template/thiep-cuoi-122/preview.html']]) {
      await browser.navigate(route, '!!document.querySelector("#root-page-container")');
      await browser.wait(350);
      check(name + ' prepared preview has canonical metadata and clean visible brand', await browser.run(`!!document.getElementById('lovea-source-template')&&!/cinelove|chungdoi/i.test(document.body.innerText)`));
      check(name + ' cover remains closed before viewer action', await browser.run(`document.documentElement.hasAttribute('data-v5-pending')`));
      await browser.run(`document.querySelector('[data-v5-open],[data-cl-collection-cover] button,[data-cl-entry-cover] button').focus()`);
      await browser.press('Enter', 'Enter', 13);
      await browser.until(`!document.documentElement.hasAttribute('data-v5-pending')`, 18000);
      check(name + ' opens with keyboard into visible invitation', await browser.run(`Number(getComputedStyle(document.body).opacity)===1`));
      await browser.shot('demo-' + name);
    }

    process.env.QA_ORIGIN = 'http://localhost:5184';
    await browser.viewport(1440, 960);
    await browser.navigate('/admin/settings/general', '!!document.querySelector("form")');
    await browser.run(`(async()=>{const seed=structuredClone((await import('/src/data/seedData.ts')).INITIAL_ADMIN_STORE);seed.settings.general.brandName='Chung \\u0110\\u00f4i \\u00d7 CineLove'.replace(/\\\\u([0-9a-f]{4})/gi,(_,n)=>String.fromCharCode(parseInt(n,16)));seed.settings.general.publicDomain='thiep.chungdoi-cinelove.vn';seed.settings.general.supportEmail='configured@example.invalid';seed.settings.general.tagline='User configured tagline';seed.orders[0].transferContent='KEEP-EXISTING-ORDER';seed.settings.payments.accountNumber='KEEP-EXISTING-ACCOUNT';seed.templates.forEach((t,i)=>t.source=i%2?'CHUNGDOI':'CINELOVE');localStorage.removeItem('lovea_admin_store_v1');localStorage.removeItem('lovea_admin_theme_v1');localStorage.setItem('cdcl_admin_store_v1',JSON.stringify(seed));localStorage.setItem('cdcl_admin_theme_v1','dark')})()`);
    const oldStore = await browser.run(`localStorage.getItem('cdcl_admin_store_v1')`);
    await browser.navigate('/admin/settings/general', '!!document.querySelector("form")');
    await browser.wait(250);
    const admin = await browser.run(`(()=>{const s=JSON.parse(localStorage.getItem('lovea_admin_store_v1'));return {brand:s.settings.general.brandName,source:s.templates.every(t=>t.source==='LOVEA'),order:s.orders[0].transferContent==='KEEP-EXISTING-ORDER',account:s.settings.payments.accountNumber==='KEEP-EXISTING-ACCOUNT',contact:s.settings.general.supportEmail==='configured@example.invalid',theme:localStorage.getItem('lovea_admin_theme_v1'),visibleOld:/cinelove|chungdoi/i.test(document.body.innerText)}})()`);
    check('Admin old store becomes Lovea', admin.brand === 'Lovea' && admin.source && !admin.visibleOld, admin);
    check('Admin migration preserves contacts, bank configuration and orders', admin.order && admin.account && admin.contact);
    check('Admin migration preserves old backup and dark theme', admin.theme === 'dark' && await browser.run(`localStorage.getItem('cdcl_admin_store_v1')===${JSON.stringify(oldStore)}`));
    await browser.shot('admin-desktop');
    await browser.viewport(390, 844, true);
    await browser.wait(200);
    check('Admin rebrand fits mobile', await browser.run(`document.documentElement.scrollWidth<=innerWidth+1`));
    await browser.shot('admin-mobile');

    process.env.QA_ORIGIN = 'http://localhost:5185';
    const query = "SELECT json_build_object('email',u.email,'invitation',w.id) FROM editor_v2_qa_d9cddc8e2e0e.users u JOIN editor_v2_qa_d9cddc8e2e0e.wedding_invitations w ON w.user_id=u.id WHERE u.email LIKE 'matrix-%@example.invalid' AND w.editor_data->>'engine'='CINELOVE_CANVAS_V1' AND w.editor_data->>'sourceTemplateId'='cl-thiep-cuoi-122' ORDER BY u.created_at LIMIT 1";
    const legacy = JSON.parse(execFileSync('docker', ['exec','thiepcuoi_postgres','psql','-U','postgres','-d','wedding_invitation','-Atc',query], { encoding: 'utf8' }).trim());
    if (!/^matrix-\d+@example\.invalid$/.test(legacy.email)) throw Error('No verified historical QA identity');
    const auth = await api('/auth/login', null, 'POST', { email: legacy.email, password: 'Qa-Only-Editor-2026' });
    const before = await api('/invitations/' + legacy.invitation, auth.token);
    check('Fixture is an actual persisted pre-rebrand engine', JSON.parse(before.editorData).engine === 'CINELOVE_CANVAS_V1');
    await browser.viewport(1440, 960);
    await browser.navigate('/', '!!document.body');
    await browser.run(`localStorage.setItem('tc_auth_token',${JSON.stringify(auth.token)})`);
    await browser.navigate('/editor/' + legacy.invitation, '!!document.querySelector(".editor-toolbar")');
    await browser.until(`document.querySelector('iframe')?.style.opacity==='1'`, 25000);
    check('Old persisted document opens in branded editor', await browser.run(`!!document.querySelector('.editor-toolbar')&&!/cinelove|chungdoi/i.test(document.querySelector('.editor-toolbar').innerText)`));
    await edit('#editor-groom-name', 'Lovea Migration QA');
    await browser.run(`[...document.querySelectorAll('.editor-toolbar-actions button')].find(n=>n.textContent==='Lưu nháp').click()`);
    await browser.until(`document.querySelector('.editor-toolbar-status').textContent.includes('Đã đồng bộ')`, 25000);
    const saved = await api('/invitations/' + legacy.invitation, auth.token);
    check('Old draft saves as canonical engine with real server acknowledgement', JSON.parse(saved.editorData).engine === 'LOVEA_CANVAS_V1' && saved.draftRevision > before.draftRevision);
    check('Rebrand save leaves the previously published snapshot exact', saved.publishedSnapshot === before.publishedSnapshot && saved.publishedRevision === before.publishedRevision);
    await browser.shot('legacy-document-editor');
    const pages = await browser.run(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:${auth.user.id}'))`);
    const current = pages.find(page => page.backendId === legacy.invitation);
    const published = await browser.run(`(async()=>{const m=await import('/src/features/lovea-editor/loveaAutosave.ts');return m.publishLoveaPage(m.getLoveaPageById(${JSON.stringify(current.pageId)}),true)})()`);
    const after = await api('/invitations/' + legacy.invitation, auth.token);
    check('Explicit publication uses canonical Lovea engine', !!published.serverPublishedRevision && JSON.parse(JSON.parse(after.publishedSnapshot).editorData).engine === 'LOVEA_CANVAS_V1');
    const revisions = await api('/invitations/' + legacy.invitation + '/revisions', auth.token);
    check('Historical revisions remain retained after migration/save/publish', revisions.length > 1);
  } catch (error) {
    check('Scenario completes', false, error.message);
    if (browser) await browser.shot('brand-failure');
  } finally {
    if (browser) {
      check('No browser runtime exception', browser.exceptions.length === 0, browser.exceptions.map(error => error.exception?.description || error.text));
      await browser.close();
    }
    fs.writeFileSync(path.join(__dirname, 'brand-surfaces.json'), JSON.stringify({ passed: checks.filter(check => check.passed).length, total: checks.length, checks }, null, 2));
    console.log(JSON.stringify({ passed: checks.filter(check => check.passed).length, total: checks.length }));
    if (checks.some(check => !check.passed)) process.exitCode = 1;
  }
})();
