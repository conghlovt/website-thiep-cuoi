const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const mode = process.argv[2] || 'public';
process.env.QA_BROWSER = mode === 'templates' ? 'chrome' : 'edge';
process.env.QA_ORIGIN = 'http://localhost:5183';
const { connect } = require('./browser.cjs');
const root = path.resolve(__dirname, '../../..');
const report = { mode, startedAt: new Date().toISOString(), checks: [], templates: [], screenshots: [] };
let browser;
const save = () => fs.writeFileSync(path.join(__dirname, mode + '.json'), JSON.stringify(report, null, 2));
const check = (name, passed, evidence) => {
  report.checks.push({ name, passed: !!passed, evidence });
  if (!passed) console.log('FAIL', name, JSON.stringify(evidence));
};
function scan() {
  const provider = /cinelove|cine\s+love|chungdoi|chung[-_]doi|chung\s+đôi\s*[×&]/i;
  const docs = [{ name: 'page', doc: document }];
  for (const [index, frame] of [...document.querySelectorAll('iframe')].entries()) {
    try { if (frame.contentDocument?.body) docs.push({ name: 'iframe-' + index, doc: frame.contentDocument }); } catch {}
  }
  return docs.map(({ name, doc }) => {
    const text = doc.body?.innerText || '';
    const hits = [...text.matchAll(new RegExp(provider.source, 'gi'))].map(match => text.slice(Math.max(0, match.index - 60), match.index + 110));
    const attributes = [...doc.querySelectorAll('[aria-label],[alt],[title]')].filter(node => node.getClientRects().length).flatMap(node =>
      ['aria-label', 'alt', 'title'].filter(key => provider.test(node.getAttribute(key) || '')).map(key => ({ tag: node.tagName, key, text: node.getAttribute(key) })));
    const links = [...doc.querySelectorAll('a[href]')].filter(node => node.getClientRects().length).flatMap(node => {
      const href = node.getAttribute('href') || '';
      if (/^(?:https?:|mailto:)/i.test(href) && /(?:[\w-]+\.)?(?:cinelove\.me|chungdoi\.(?:com|vn))/i.test(href)) return [{ text: node.textContent.trim().slice(0, 90), href }];
      return [];
    });
    const metadata = [...doc.head.querySelectorAll('meta[content]')].map(node => ({ key: node.getAttribute('name') || node.getAttribute('property'), content: node.content })).filter(item => provider.test(item.content));
    const controls = [...doc.querySelectorAll('input:not([type="password"]),textarea,select')].filter(node => node.getClientRects().length && provider.test(node.value || '')).map(node => ({ tag: node.tagName, value: node.value, label: node.getAttribute('aria-label') || node.id }));
    const prose = [...text.matchAll(/.{0,30}chung\s+đôi.{0,35}/gi)].map(match => match[0]).slice(0, 6);
    return { document: name, title: doc.title, titleClean: !provider.test(doc.title), hits, attributes, links, metadata, controls, prose };
  });
}
async function inspect(name, route, ready = '!!document.querySelector("h1")') {
  await browser.navigate(route, ready);
  await browser.wait(400);
  const evidence = await browser.run('(' + scan.toString() + ')()');
  const clean = evidence.every(item => item.titleClean && !item.hits.length && !item.attributes.length && !item.links.length && !item.metadata.length && !item.controls.length);
  check(name, clean, evidence);
  save();
  return evidence;
}
async function revealPage() {
  const height = await browser.run('document.documentElement.scrollHeight');
  for (let y = 0; y < height; y += 700) {
    await browser.run(`window.scrollTo({top:${y},behavior:'instant'})`);
    await browser.wait(60);
  }
  await browser.wait(600);
  await browser.run('window.scrollTo({top:0,behavior:"instant"})');
  await browser.wait(200);
}
async function publicPages() {
  const routes = [['home', '/'], ['about', '/ve-lovea'], ['catalog', '/mau-thiep'], ['pricing', '/bang-gia'], ['support', '/ho-tro'], ['guide', '/huong-dan'], ['legal', '/phap-ly'], ['privacy', '/phap-ly?tab=privacy'], ['login', '/dang-nhap'], ['register', '/dang-ky'], ['my-pages', '/pages'], ['not-found', '/lovea-brand-missing-page']];
  for (const width of [1440, 768, 390]) {
    await browser.viewport(width, width === 390 ? 844 : 960, width === 390);
    for (const [name, route] of routes) {
      await inspect(name + '-' + width, route);
      if (['home', 'about', 'pricing', 'support'].includes(name) && width !== 768) {
        await revealPage();
        const after = await browser.run('(' + scan.toString() + ')()');
        check(name + '-revealed-' + width, after.every(item => item.titleClean && !item.hits.length && !item.attributes.length && !item.links.length && !item.metadata.length && !item.controls.length), after);
        report.screenshots.push(await browser.shot(name + '-' + width));
        await browser.run('window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})');
        await browser.wait(150);
        report.screenshots.push(await browser.shot(name + '-footer-' + width));
      }
      if (name === 'home' && width === 390) {
        await browser.touch('.lovea-menu-button');
        check('Mobile public menu shows Lovea', !(await browser.run('(' + scan.toString() + ')()')).some(item => item.hits.length));
        report.screenshots.push(await browser.shot('public-menu-390'));
        await browser.press('Escape', 'Escape', 27);
      }
    }
    console.log('Public viewport', width, 'completed'); save();
  }
  // Use a dedicated existing QA account; do not change public users or invitations.
  const sql = "SELECT email FROM editor_v2_qa_d9cddc8e2e0e.users WHERE email LIKE 'matrix-%@example.invalid' ORDER BY created_at LIMIT 1";
  const email = execFileSync('docker', ['exec', 'thiepcuoi_postgres', 'psql', '-U', 'postgres', '-d', 'wedding_invitation', '-Atc', sql], { encoding: 'utf8' }).trim();
  if (!/^matrix-\d+@example\.invalid$/.test(email)) throw Error('Expected owned QA account missing');
  const response = await fetch('http://localhost:8095/api/v1/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'Qa-Only-Editor-2026' }) });
  const auth = (await response.json()).data;
  if (!response.ok || !auth?.token) throw Error('QA login failed');
  process.env.QA_ORIGIN = 'http://localhost:5185';
  await browser.navigate('/', '!!document.body');
  await browser.run(`localStorage.setItem('tc_auth_token',${JSON.stringify(auth.token)})`);
  const views = ['', 'invitations', 'wedding-profile', 'websites', 'favorites', 'wishes', 'rsvp', 'plans', 'profile', 'support'];
  for (const width of [1440, 768, 390]) {
    await browser.viewport(width, width === 390 ? 844 : 960, width === 390);
    for (const view of views) await inspect('account-' + (view || 'overview') + '-' + width, '/dashboard/' + view, '!!document.querySelector(".dash-page-heading")');
    await browser.navigate('/', '!!document.querySelector(".account-menu-trigger")');
    await browser.touch('.account-menu-trigger');
    const menu = await browser.run('(' + scan.toString() + ')()');
    check('Authenticated avatar menu ' + width, menu.every(item => !item.hits.length && !item.attributes.length && !item.links.length));
    report.screenshots.push(await browser.shot('account-menu-' + width));
    await browser.press('Escape', 'Escape', 27);
    await browser.navigate('/editor-template/thiep-cuoi-122', '!!document.querySelector(".editor-toolbar")');
    await browser.until('document.querySelector("iframe")?.style.opacity === "1"', 25000);
    const editor = await browser.run('(' + scan.toString() + ')()');
    check('Editor and its rendered invitation ' + width, editor.every(item => item.titleClean && !item.hits.length && !item.attributes.length && !item.links.length && !item.metadata.length && !item.controls.length), editor);
    report.screenshots.push(await browser.shot('editor-' + width));
    console.log('Account viewport', width, 'completed'); save();
  }
  await browser.run('localStorage.removeItem("tc_auth_token")');
}
async function templates() {
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'THIEP_CUOI_ONL/fe/web/src/services/fullTemplateCatalog.json'), 'utf8'));
  const triggers = fs.readFileSync(path.join(root, 'THIEP_CUOI_ONL/fe/web/src/features/invitation/sourceOpening.ts'), 'utf8').match(/export const LOVEA_OPENING_TRIGGERS\s*=\s*\[([\s\S]*?)\]\.join/)?.[1] || '';
  const selectors = ['[data-v5-open]', '[data-v5-cover] button', '[data-cl-collection-cover] button', '[data-cl-entry-cover] button', '.slr-ui-open-button', '.ip-opening-container button', '.photobooth-opening__cta', '.photobooth-opening button', ...[...triggers.matchAll(/'([^']+)'/g)].map(match => match[1])];
  for (const [index, template] of catalog.entries()) {
    const row = { code: template.code, route: template.demoUrl };
    try {
      await browser.viewport(index % 2 ? 390 : 1440, index % 2 ? 844 : 960, !!(index % 2));
      row.cover = await inspect(template.code + '-cover', template.demoUrl, '!!document.getElementById("lovea-source-template")');
      const target = await browser.run(`(()=>{for(const selector of ${JSON.stringify(selectors)}){const n=[...document.querySelectorAll(selector)].find(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&s.display!=='none'&&s.visibility!=='hidden'});if(n){n.focus();const r=n.getBoundingClientRect();return{selector,x:r.x+r.width/2,y:r.y+r.height/2}}}return null})()`);
      row.openedBy = target?.selector || 'No separate opening control';
      if (target) {
        await browser.send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, x: target.x, y: target.y });
        await browser.send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, x: target.x, y: target.y });
        await browser.wait(700);
      }
      await browser.run('window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})');
      await browser.wait(250);
      row.interior = await browser.run('(' + scan.toString() + ')()');
      row.passed = [...row.cover, ...row.interior].every(item => item.titleClean && !item.hits.length && !item.attributes.length && !item.links.length && !item.metadata.length && !item.controls.length);
      check(template.code + '-interior', row.passed, row.interior);
      if (!row.passed || index % 10 === 0) report.screenshots.push(await browser.shot('template-' + template.code + '-footer'));
    } catch (error) { row.error = error.message; row.passed = false; check(template.code + '-completed', false, error.message); }
    report.templates.push(row); save();
    if ((index + 1) % 10 === 0 || index === catalog.length - 1) console.log('Templates', index + 1, '/', catalog.length, 'checked');
  }
}
(async () => {
  try {
    browser = await connect();
    await browser.navigate('/', '!!document.body');
    await browser.run('localStorage.removeItem("tc_auth_token")');
    if (mode === 'templates') await templates(); else await publicPages();
  } catch (error) { report.error = error.message; check('Audit completes', false, error.message); }
  finally {
    if (browser) { report.runtimeExceptions = browser.exceptions.map(item => item.exception?.description || item.text); await browser.close(); }
    report.finishedAt = new Date().toISOString();
    report.passed = report.checks.filter(item => item.passed).length; report.total = report.checks.length;
    save(); console.log(JSON.stringify({ mode, passed: report.passed, total: report.total, templates: report.templates.length, runtimeExceptions: report.runtimeExceptions?.length }));
    if (report.error || report.checks.some(item => !item.passed)) process.exitCode = 1;
  }
})();
