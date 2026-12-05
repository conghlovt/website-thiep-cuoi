const fs = require('node:fs');
const { connect } = require('./browser.cjs');

(async () => {
  const browser = await connect();
  const result = { renders: [], states: {}, google: {}, runtimeErrors: [] };
  try {
    for (const route of ['/dang-nhap', '/dang-ky']) {
      for (const width of [320, 390, 820, 1440]) {
        await browser.viewport(width, 900, width < 600);
        await browser.send('Emulation.setTouchEmulationEnabled', { enabled: width < 900 });
        await browser.navigate(route, '!!document.querySelector(".lovea-account-form")');
        await browser.until('document.querySelector("[data-provider=google]")?.disabled === false');
        await browser.run('Promise.all([...document.images].filter(i => i.getClientRects().length).map(i => i.decode().catch(() => {})))');
        const checks = await browser.run(`(() => {
          const buttons = [...document.querySelectorAll('[data-provider]')];
          const controls = [...document.querySelectorAll('.lovea-account-paper input, .lovea-account-paper button')];
          return {
            googleOnly: buttons.length === 1 && buttons[0].dataset.provider === 'google',
            noFacebook: !document.querySelector('[data-provider=facebook]') && !document.querySelector('.lovea-account-paper').innerText.toLowerCase().includes('facebook'),
            noOverflow: document.documentElement.scrollWidth <= innerWidth,
            googleTouchTarget: buttons[0].getBoundingClientRect().height >= 44,
            controlsInViewport: controls.every(node => { const rect = node.getBoundingClientRect(); return rect.left >= 0 && rect.right <= innerWidth; }),
            emailAvailable: !document.querySelector('input[name=email]').disabled && !document.querySelector('input[name=password]').disabled,
            noUnusedStatusSpace: getComputedStyle(document.querySelector('.account-social-status')).display === 'none'
          };
        })()`);
        result.renders.push({ route, width, ...checks });
        await browser.shot(`${route.slice(1)}-${width}`);
      }
    }

    await browser.viewport(390, 900, true);
    await browser.navigate('/dang-nhap', '!!document.querySelector(".lovea-account-form")');
    result.states.emailValidation = await browser.run('!document.querySelector(".lovea-account-form").checkValidity()');
    await browser.touch('.lovea-password-field button');
    result.states.passwordReveal = await browser.run('document.querySelector("input[name=password]").type === "text"');
    await browser.touch('.lovea-password-field button');
    result.states.passwordHide = await browser.run('document.querySelector("input[name=password]").type === "password"');

    let providerMode = 'missing';
    let providerRequests = 0;
    const stopInterception = browser.on('Fetch.requestPaused', async event => {
      providerRequests += 1;
      const body = providerMode === 'error'
        ? { success: false, message: 'QA: provider temporarily unavailable' }
        : { success: true, data: providerMode === 'missing' ? [] : [{ id: 'google', enabled: true, authorizationUrl: '/oauth2/authorization/google' }, { id: 'facebook', enabled: true, authorizationUrl: '/oauth2/authorization/facebook' }] };
      await browser.send('Fetch.fulfillRequest', {
        requestId: event.requestId,
        responseCode: providerMode === 'error' ? 503 : 200,
        responseHeaders: [{ name: 'Content-Type', value: 'application/json' }],
        body: Buffer.from(JSON.stringify(body)).toString('base64')
      });
    });
    await browser.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/v1/auth/oauth/providers' }] });
    await browser.navigate('/dang-nhap', '!!document.querySelector(".lovea-account-form")');
    await browser.until('document.querySelector(".account-social-status")?.textContent.includes("Google hiện chưa sẵn sàng")');
    result.states.unavailable = await browser.run('document.querySelector("[data-provider=google]").disabled && !document.querySelector("input[name=email]").disabled');
    await browser.shot('google-unavailable-mobile');

    providerMode = 'error';
    await browser.navigate('/dang-ky', '!!document.querySelector(".lovea-account-form")');
    await browser.until('document.querySelector(".account-social-status button")?.textContent.includes("Thử lại")');
    result.states.error = await browser.run('document.querySelector("[data-provider=google]").disabled && document.querySelector(".account-social-status").textContent.includes("Chưa thể kết nối đăng nhập Google")');
    providerMode = 'legacy';
    await browser.touch('.account-social-status button');
    await browser.until('document.querySelector("[data-provider=google]")?.disabled === false');
    result.states.retryAndIgnoreLegacyFacebook = await browser.run('document.querySelectorAll("[data-provider]").length === 1 && !document.querySelector(".lovea-account-paper").textContent.includes("Facebook")');
    result.states.providerRetrySent = providerRequests >= 3;
    stopInterception();
    await browser.send('Fetch.disable');

    await browser.navigate('/dang-nhap', '!!document.querySelector(".lovea-account-form")');
    await browser.until('document.querySelector("[data-provider=google]")?.disabled === false');
    await browser.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    await browser.run('document.activeElement?.blur()');
    for (let step = 0; step < 25; step += 1) {
      await browser.press('Tab', 'Tab', 9);
      if (await browser.run('document.activeElement.dataset.provider === "google"')) break;
    }
    result.google.keyboardFocus = await browser.run('document.activeElement.dataset.provider === "google" && getComputedStyle(document.activeElement).outlineStyle !== "none"');
    await browser.press('Enter', 'Enter', 13);
    await browser.until('location.hostname === "accounts.google.com"', 20000);
    result.google.keyboardRedirect = await browser.run('location.hostname === "accounts.google.com"');
    result.runtimeErrors = browser.exceptions;
    result.allPassed = result.renders.every(item => Object.entries(item).filter(([key]) => !['route', 'width'].includes(key)).every(([, value]) => value === true)) && Object.values(result.states).every(Boolean) && Object.values(result.google).every(Boolean) && result.runtimeErrors.length === 0;
    fs.writeFileSync(__dirname + '/ui-results.json', JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result));
    if (!result.allPassed) process.exitCode = 1;
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
