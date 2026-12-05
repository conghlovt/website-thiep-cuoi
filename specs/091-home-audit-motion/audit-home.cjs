const fs = require("fs");
const {
  ensureChrome,
  CDP_PORT,
} = require("../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness");
(async () => {
  await ensureChrome();
  const base = `http://127.0.0.1:${CDP_PORT}`;
  const tab = await (
    await fetch(base + "/json/new?about:blank", { method: "PUT" })
  ).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (pending.has(m.id)) {
      pending.get(m.id)(m.result);
      pending.delete(m.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      pending.set(++id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression) =>
    (
      await send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      })
    ).result?.value;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const results = [];
  try {
    await send("Page.enable");
    await send("Page.bringToFront");
    await send("Emulation.setFocusEmulationEnabled", { enabled: true });
    for (const width of [1440, 390, 320]) {
      await send("Emulation.setDeviceMetricsOverride", {
        width,
        height: 1000,
        mobile: width < 600,
        deviceScaleFactor: 1,
      });
      await send("Page.navigate", { url: "http://127.0.0.1:5173/" });
      for (let n = 0; n < 150; n++) {
        if (await run(`!!document.querySelector('.lovea-home-continuation')`))
          break;
        await pause(60);
      }
      await run("document.fonts.ready");
      const state = await run(
        `(()=>{const root=document.querySelector('.lovea-marketing');const controls=[...root.querySelectorAll('button,a,input,summary')].filter(e=>!e.closest('[aria-hidden="true"]')&&getComputedStyle(e).display!=='none');return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,unnamed:controls.filter(e=>!e.getAttribute('aria-label')&&!e.textContent.trim()&&!e.getAttribute('placeholder')).map(e=>e.outerHTML.slice(0,160)),small:controls.map(e=>{const r=e.getBoundingClientRect();return {name:e.getAttribute('aria-label')||e.textContent.trim().slice(0,50),width:r.width,height:r.height}}).filter(r=>r.width>0&&r.height>0&&(r.width<24||r.height<24)),h1:root.querySelectorAll('h1').length,inputLabel:!!root.querySelector('label[for="lovea-guest-name"]'),gallery:root.querySelectorAll('.lovea-wall-row').length};})()`,
      );
      results.push(state);
    }
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 1000,
      mobile: false,
      deviceScaleFactor: 1,
    });
    await run(`document.querySelector('.lovea-guest-support button').focus()`);
    const focus = await run(
      `(()=>{const e=document.activeElement,s=getComputedStyle(e);return {outline:s.outlineColor,width:s.outlineWidth,style:s.outlineStyle,background:getComputedStyle(document.querySelector('.lovea-guest-chapter')).backgroundColor}})()`,
    );
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    const reduced = await run(
      `(()=>{const s=getComputedStyle(document.querySelector('.lovea-guest-support button'));return {transitionDuration:s.transitionDuration,property:s.transitionProperty}})()`,
    );
    const out = process.argv[2] || "before";
    fs.writeFileSync(
      `specs/091-home-audit-motion/audit-${out}.json`,
      JSON.stringify({ results, focus, reduced }, null, 2),
    );
    console.log(JSON.stringify({ results, focus, reduced }));
  } finally {
    ws.close();
    await fetch(base + "/json/close/" + tab.id);
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
