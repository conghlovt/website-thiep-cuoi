const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));
const AxeBuilder = require(path.resolve('.tmp-control-center-qa/node_modules/@axe-core/playwright')).default;
const origin = process.env.QA_ORIGIN || 'http://localhost:5183';
const out = path.join(__dirname, 'recipient-greeting'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.evaluate(async () => {
      const React = await import('/node_modules/.vite/deps/react.js');
      const client = await import('/node_modules/.vite/deps/react-dom_client.js');
      const createRoot = client.createRoot || client.default.createRoot;
      const { PublicInvitationEngagement } = await import('/src/features/invitation/PublicInvitationEngagement.tsx');
      const host = document.createElement('main');
      const title = document.createElement('h1'); title.textContent = 'Isolated recipient greeting QA'; host.append(title);
      const target = document.createElement('div'); host.append(target);
      const iframe = document.createElement('iframe'); iframe.hidden = true; iframe.title = 'Empty test canvas';
      document.body.replaceChildren(host, iframe);
      const root = createRoot(target);
      window.__renderRecipient = (recipient, showBottomToolbar = true) => root.render((React.createElement || React.default.createElement)(PublicInvitationEngagement, {
        recipient, settings: { pageName: 'QA invitation', showBottomToolbar, sharedData: { events: [] } }, iframe: { current: iframe }, ready: true, demo: true,
      }));
      window.__renderRecipient('Chị Nguyễn Hương');
    });
    const greeting = page.locator('.invitation-recipient-greeting');
    await greeting.waitFor({ timeout: 60000 });
    assert.match(await greeting.innerText(), /^Kính mời Chị Nguyễn Hương$/);
    await page.screenshot({ path: path.join(out, 'desktop.png') });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(out, 'mobile.png') });
    const geometry = await greeting.evaluate(element => { const rect = element.getBoundingClientRect(); return { left: rect.left, right: rect.right, width: innerWidth, scroll: document.documentElement.scrollWidth }; });
    assert.ok(geometry.left >= 0 && geometry.right <= geometry.width && geometry.scroll <= geometry.width);
    const axe = await new AxeBuilder({ page }).include('.lovea-guest-tools').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    assert.deepEqual(axe.violations.map(item => item.id), []);
    await page.evaluate(() => window.__renderRecipient('Chị ' + 'Nguyễn Hương '.repeat(12)));
    const longName = await greeting.evaluate(element => ({ right: element.getBoundingClientRect().right, width: innerWidth, scroll: document.documentElement.scrollWidth }));
    assert.ok(longName.right <= longName.width && longName.scroll <= longName.width);
    await page.evaluate(() => window.__renderRecipient(undefined));
    await greeting.waitFor({ state: 'detached' });
    assert.equal(await page.locator('.invitation-recipient-greeting').count(), 0);
    await page.evaluate(() => window.__renderRecipient('  '));
    assert.equal(await page.locator('.invitation-recipient-greeting').count(), 0);
    await page.evaluate(() => window.__renderRecipient('Chị Nguyễn Hương', false));
    await page.locator('.lovea-guest-tools').waitFor({ state: 'detached' });
    const results = { passed: true, isolatedComponent: true, network: 'Synthetic recipient props and empty canvas; real public API evidence belongs to root live-flow test.', personalizedText: 'Kính mời Chị Nguyễn Hương', noGenericGreeting: true, whitespaceRecipientHidden: true, toolbarOptOutPreserved: true, desktop: [1440, 900], mobile: [390, 844], noOverflow: true, longNameWrap: true, axeViolations: axe.violations.length };
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results));
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message.replace(/([?&]g=)[A-Za-z0-9_-]+/g, '$1[redacted]')); process.exitCode = 1; });
