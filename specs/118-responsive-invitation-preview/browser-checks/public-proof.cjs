process.env.QA_BROWSER = 'edge';
process.env.QA_ORIGIN = 'http://localhost:5183';
process.env.QA_PHASE = 'public-proof';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { connect } = require('./browser.cjs');

(async () => {
  const browser = await connect();
  const report = { browser: 'Edge (Chromium), CDP port 9461', origin: process.env.QA_ORIGIN,
    route: '/thiep-mau?templateId=cl-thiep-cuoi-<number>',
    routeEvidence: 'AppRouter.tsx: /thiep-mau and /thiep/:slug render InvitationViewPage; /template/:slug/preview renders TemplateFeedPreviewPage.',
    themeObservation: 'The installed style is selected at load while the entry cover exists. themeAfterOpening is recomputed only for observation; opening can remove collection cover DOM, so it may fall back to a reviewed profile. The applied color is compared with the installed CSS declaration.',
    sourceSha256: createHash('sha256').update(fs.readFileSync(path.resolve(__dirname, '../../../THIEP_CUOI_ONL/fe/web/src/features/invitation/invitationSurround.ts'))).digest('hex'),
    generatedAt: new Date().toISOString(), requests: [], blockedWrites: [], results: [] };
  browser.on('Network.requestWillBeSent', event => {
    const url = new URL(event.request.url);
    if (url.pathname.startsWith('/api/')) report.requests.push({ method: event.request.method, path: url.pathname });
  });
  browser.on('Fetch.requestPaused', event => {
    const request = event.request;
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
      report.blockedWrites.push({ method: request.method, path: new URL(request.url).pathname });
      void browser.send('Fetch.fulfillRequest', { requestId: event.requestId, responseCode: 409,
        responseHeaders: [{ name: 'Content-Type', value: 'application/json' }], body: Buffer.from('{"error":"QA blocks business writes"}').toString('base64') });
    } else void browser.send('Fetch.continueRequest', { requestId: event.requestId });
  });
  await browser.send('Network.enable');
  await browser.send('Fetch.enable', { patterns: [{ urlPattern: '*://localhost:5183/api/*', requestStage: 'Request' }] });
  try {
    const shots = new Set(['39:1440', '39:390', '47:768', '162:1440', '17:1440', '17:390']);
    for (const number of [39, 47, 162, 17]) {
      for (const [width, height] of [[1440, 1000], [768, 1024], [390, 844]]) {
        await browser.viewport(width, height, width <= 600);
        await browser.navigate('/thiep-mau?templateId=cl-thiep-cuoi-' + number,
          '!!document.querySelector("iframe")');
        await browser.until('document.querySelector("iframe")?.style.opacity === "1" && !!document.querySelector("iframe")?.contentDocument?.getElementById("lovea-invitation-surround")', 25000);
        await browser.wait(1500);
        const before = await browser.run(`(() => {
          const doc = document.querySelector('iframe').contentDocument;
          const cover = doc.getElementById('cl-collection-entry-cover') || doc.getElementById('cl-bespoke-entry-cover') || doc.querySelector('[data-v5-cover], [data-cl-entry-cover]');
          const scroll = doc.querySelector('[data-autoscroll-root]') || doc.scrollingElement;
          return { open: doc.documentElement.dataset.clCoverOpen || null, pending: doc.documentElement.dataset.v5Pending || null,
            cover: cover && { hidden: cover.hidden, ariaHidden: cover.getAttribute('aria-hidden'), opacity: doc.defaultView.getComputedStyle(cover).opacity },
            scrollTop: scroll.scrollTop };
        })()`);
        assert.notEqual(before.open, 'true', 'A cover opened without interaction.');
        assert.ok(before.cover, 'The entry cover must exist before interaction.');
        assert.equal(before.cover.hidden, false);
        assert.notEqual(before.cover.ariaHidden, 'true');
        assert.ok(Number(before.cover.opacity) > .9);
        assert.equal(before.scrollTop, 0, 'Invitation scrolled before interaction.');
        const opened = await browser.run(`(() => {
          const doc = document.querySelector('iframe').contentDocument;
          const button = doc.querySelector('.v5-open, #cl-collection-entry-cover button, #cl-bespoke-entry-cover button');
          if (!button) return false;
          button.click(); return true;
        })()`);
        assert.equal(opened, true, 'Expected an explicit opening control.');
        await browser.wait(2200);
        const proof = await browser.run(`(async () => {
          const frame = document.querySelector('iframe'), doc = frame.contentDocument, win = doc.defaultView;
          const { resolveInvitationSurround } = await import('/src/features/invitation/invitationSurround.ts');
          const theme = resolveInvitationSurround({ doc, templateSlug: 'thiep-cuoi-${number}' });
          const owned = doc.getElementById('lovea-invitation-surround');
          const root = doc.getElementById('root-page-container');
          const cover = doc.getElementById('cl-collection-entry-cover') || doc.getElementById('cl-bespoke-entry-cover') || doc.querySelector('[data-v5-cover], [data-cl-entry-cover]');
          const scroll = doc.querySelector('[data-autoscroll-root]') || doc.scrollingElement;
          const round = value => Math.round(value * 1000) / 1000;
          const rect = element => { const r = element.getBoundingClientRect(); return { x:round(r.x), y:round(r.y), width:round(r.width), height:round(r.height) }; };
          const describe = element => element && (element.id || element.tagName + '.' + element.className);
          const hash = value => { let result = 2166136261; for (let i = 0; i < value.length; i++) result = Math.imul(result ^ value.charCodeAt(i), 16777619); return (result >>> 0).toString(16); };
          const artwork = () => ({ root:rect(root), parent:describe(root.parentElement), rootStyle:root.getAttribute('style'), rootBackground:win.getComputedStyle(root).background,
            rootContentHash:hash(root.innerHTML), sourceFingerprint:root.dataset.sourceFingerprint,
            cover:cover && { rect:rect(cover), parent:describe(cover.parentElement), hidden:cover.hidden, style:cover.getAttribute('style'), background:win.getComputedStyle(cover).background },
            nodes:[...root.querySelectorAll('[data-node-id]')].slice(0, 6).map(element => ({ id:element.dataset.nodeId, rect:rect(element), parent:describe(element.parentElement) })) });
          const cssRule = owned.sheet.cssRules[0].cssRules[0];
          const themed = { color:win.getComputedStyle(doc.body).backgroundColor, image:win.getComputedStyle(doc.body).backgroundImage };
          const withTheme = artwork(), parent = root.parentElement;
          owned.sheet.disabled = true;
          const baseline = { bodyColor:win.getComputedStyle(doc.body).backgroundColor, bodyImage:win.getComputedStyle(doc.body).backgroundImage, artwork:artwork() };
          owned.sheet.disabled = false;
          return { template:'CL${number}', viewport:{ width:innerWidth, height:innerHeight, iframeWidth:win.innerWidth }, themeAfterOpening:theme,
            mediaMatches:win.matchMedia('(min-width: 601px)').matches, themed, baseline,
            declared:{ color:cssRule.style.backgroundColor === 'initial' ? 'rgba(0, 0, 0, 0)' : cssRule.style.backgroundColor,
              image:cssRule.style.backgroundImage === 'initial' ? 'none' : cssRule.style.backgroundImage },
            css:{ media:owned.sheet.cssRules[0].conditionText, selector:cssRule.selectorText, text:owned.textContent, parent:owned.parentElement.tagName, isLastBodyChild:doc.body.lastElementChild === owned, count:doc.querySelectorAll('[data-lovea-invitation-surround]').length },
            artworkUnchanged:JSON.stringify(withTheme) === JSON.stringify(baseline.artwork), parentUnchanged:root.parentElement === parent, artwork:withTheme,
            afterOpen:{ open:doc.documentElement.dataset.clCoverOpen || null, pending:doc.documentElement.dataset.v5Pending || null, scrollTop:scroll.scrollTop,
              cover:cover && { hidden:cover.hidden, ariaHidden:cover.getAttribute('aria-hidden'), opacity:win.getComputedStyle(cover).opacity } } };
        })()`);
        assert.equal(proof.css.selector, 'html, body');
        assert.equal(proof.css.count, 1);
        assert.equal(proof.css.parent, 'BODY');
        assert.equal(proof.artworkUnchanged, true, 'Surround changes artwork geometry/content.');
        assert.equal(proof.parentUnchanged, true);
        assert.equal(proof.mediaMatches, width > 600);
        assert.deepEqual(proof.themed, width > 600 ? proof.declared : {color:proof.baseline.bodyColor,image:proof.baseline.bodyImage});
        assert.equal(proof.afterOpen.scrollTop, 0, 'Public preview auto-scrolled without a demo parameter.');
        if (shots.has(number + ':' + width)) proof.screenshot = await browser.shot('public-CL' + number + '-' + width + '-opened');
        report.results.push({ beforeInteraction:before, ...proof });
        console.log(JSON.stringify({template:proof.template,width,themeAfterOpening:proof.themeAfterOpening,body:proof.themed,mobileUnchanged:width<=600?proof.themed.color===proof.baseline.bodyColor:null,artworkUnchanged:proof.artworkUnchanged,noAutoOpen:before.open!=='true',noAutoScroll:proof.afterOpen.scrollTop===0,screenshot:proof.screenshot}));
      }
    }
    assert.equal(report.blockedWrites.length, 0, 'A business write was attempted.');
    assert.equal(browser.exceptions.length, 0, 'Browser runtime exceptions.');
    report.runtimeExceptions = browser.exceptions;
    report.status = 'passed';
  } catch (error) {
    report.status = 'failed'; report.error = error.stack; throw error;
  } finally {
    fs.writeFileSync(path.join(__dirname, 'public-proof.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
