const assert = require('node:assert/strict');
const fs = require('node:fs');
const { connect } = require('../specs/114-lovea-editor-v2/browser-checks/browser.cjs');

const source = fs.readFileSync('THIEP_CUOI_ONL/fe/web/src/services/catalogData.ts', 'utf8');
const block = source.slice(source.indexOf('export const GUIDE_ARTICLES:'), source.indexOf('export const FAQ_ITEMS:'));
const articles = [...block.matchAll(/id: '(guide-\d+)'[\s\S]*?title: '([^']+)'[\s\S]*?category: '([^']+)'[\s\S]*?summary: '([^']+)'/g)]
  .map(match => ({ id: match[1], title: match[2], category: match[3], summary: match[4] }));
assert.equal(articles.length, 5);
const checks = [];
let browser;
async function current(id, label) {
  const expected = articles.find(article => article.id === id);
  await browser.until(`document.querySelector('#lovea-guide-article h2')?.textContent === ${JSON.stringify(expected.title)} && document.title === ${JSON.stringify(expected.title + ' | Lovea')}`);
  const result = await browser.run(`({title:document.title, description:document.querySelector('meta[name="description"]').content, canonical:document.querySelector('link[rel="canonical"]').href, article:document.querySelector('#lovea-guide-article h2').textContent, pressed:document.querySelectorAll('.lovea-document-body button[aria-controls="lovea-guide-article"][aria-pressed="true"]').length})`);
  assert.equal(result.title, expected.title + ' | Lovea');
  assert.equal(result.description, expected.summary);
  assert.equal(new URL(result.canonical).pathname + new URL(result.canonical).search, '/huong-dan?article=' + id);
  assert.equal(result.pressed, 1);
  checks.push(label + ': ' + id);
}
async function shot(name) {
  const result = await browser.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync('.tmp-publish/' + name + '.png', Buffer.from(result.data, 'base64'));
}
async function clickArticle(id) {
  const title = articles.find(article => article.id === id).title;
  await browser.run(`Array.from(document.querySelectorAll('.lovea-document-body button[aria-controls="lovea-guide-article"]')).find(button=>button.querySelector('h2').textContent===${JSON.stringify(title)}).click()`);
}

(async () => {
  browser = await connect();
  try {
    await browser.viewport(1440, 1000);
    for (const article of articles) {
      await browser.navigate('/huong-dan?article=' + article.id, '!!document.querySelector("#lovea-guide-article")');
      await current(article.id, 'direct link + title/description/canonical');
    }
    await browser.run('window.__guideBeforeReload=true');
    await browser.send('Page.reload');
    await browser.until('!window.__guideBeforeReload && !!document.querySelector("#lovea-guide-article")');
    await current('guide-5', 'reload');
    await browser.navigate('/huong-dan?article=missing&category=missing', '!!document.querySelector("#lovea-guide-article")');
    await current('guide-1', 'invalid query fallback');
    await browser.run(`history.pushState({usr:{articleId:'guide-4'},key:'legacy-guide'},'', '/huong-dan');dispatchEvent(new PopStateEvent('popstate',{state:history.state}))`);
    await current('guide-4', 'legacy location.state');
    await browser.navigate('/huong-dan?article=guide-2', '!!document.querySelector("#lovea-guide-article")');
    await browser.run(`history.replaceState({...history.state,usr:{articleId:'guide-4'}},'',location.href);dispatchEvent(new PopStateEvent('popstate',{state:history.state}))`);
    await current('guide-2', 'query takes priority over legacy state');
    await browser.navigate('/huong-dan?article=guide-1', '!!document.querySelector("#lovea-guide-article")');
    await clickArticle('guide-3'); await current('guide-3', 'article click');
    await clickArticle('guide-5'); await current('guide-5', 'second article click');
    await browser.run('history.back()'); await current('guide-3', 'back');
    await browser.run('history.back()'); await current('guide-1', 'second back');
    await browser.run('history.forward()'); await current('guide-3', 'forward');
    await browser.run(`Array.from(document.querySelectorAll('.lovea-document-chip')).find(button=>button.textContent===${JSON.stringify(articles[2].category)}).click()`);
    await current('guide-3', 'category click');
    assert.equal(await browser.run(`document.querySelectorAll('.lovea-document-body button[aria-controls="lovea-guide-article"]').length`), 1);
    await browser.run(`document.querySelector('.lovea-document-chip').click()`);
    await current('guide-3', 'clear category keeps article');
    assert.equal(await browser.run(`document.querySelectorAll('.lovea-document-body button[aria-controls="lovea-guide-article"]').length`), 5);
    await browser.run('history.back()'); await current('guide-3', 'category back');
    assert.equal(await browser.run(`document.querySelectorAll('.lovea-document-body button[aria-controls="lovea-guide-article"]').length`), 1);
    await browser.navigate('/huong-dan?article=guide-4&category=' + encodeURIComponent(articles[4].category), '!!document.querySelector("#lovea-guide-article")');
    await current('guide-4', 'article wins conflicting category');
    assert.equal(await browser.run(`document.querySelectorAll('.lovea-document-body button[aria-controls="lovea-guide-article"]').length`), 5);
    const supportLink = await browser.run(`document.querySelector('.lovea-public-document nav a').getAttribute('href')`);
    assert.equal(supportLink, '/ho-tro'); checks.push('breadcrumb links to actual support route');
    for (const width of [1440, 768, 390]) {
      await browser.viewport(width, width === 390 ? 844 : 1000, width === 390);
      await browser.navigate('/huong-dan?article=guide-3', '!!document.querySelector("#lovea-guide-article")');
      await current('guide-3', 'responsive ' + width);
      await browser.wait(200);
      assert.ok(await browser.run('document.documentElement.scrollWidth <= innerWidth + 1'), 'no document overflow ' + width);
      await shot('guide-after-' + width + '-top');
      await browser.run(`document.querySelector('#lovea-guide-article').scrollIntoView({block:'start',behavior:'instant'})`);
      await browser.wait(150); await shot('guide-after-' + width + '-article');
      checks.push('no horizontal overflow ' + width);
    }
    assert.equal(browser.exceptions.length, 0, 'runtime exceptions');
    fs.writeFileSync('.tmp-publish/support-guide-checks.json', JSON.stringify({ passed: true, checks, runtimeErrors: browser.exceptions }, null, 2));
    console.log(JSON.stringify({ passed: true, checks: checks.length, runtimeErrors: browser.exceptions.length }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
