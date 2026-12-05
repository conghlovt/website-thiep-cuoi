const fs = require("fs"),
  assert = require("node:assert/strict");
const {
  ensureChrome,
  CDP_PORT,
} = require("../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness");
(async () => {
  await ensureChrome();
  const base = `http://127.0.0.1:${CDP_PORT}`,
    tab = await (
      await fetch(base + "/json/new?about:blank", { method: "PUT" })
    ).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    const p = pending.get(m.id);
    if (p) {
      clearTimeout(p.timer);
      pending.delete(m.id);
      m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      const timer = setTimeout(() => {
        pending.delete(n);
        reject(Error(method));
      }, 20000);
      pending.set(n, { resolve, reject, timer });
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  const run = async (expression) => {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails));
    return r.result?.value;
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (exp) => {
    for (let n = 0; n < 150; n++) {
      if (await run(exp)) return;
      await wait(30);
    }
    throw Error("Timeout " + exp);
  };
  const media = (reduce) =>
    send("Emulation.setEmulatedMedia", {
      features: [
        {
          name: "prefers-reduced-motion",
          value: reduce ? "reduce" : "no-preference",
        },
      ],
    });
  const visit = async () => {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
    const old = await run("performance.timeOrigin");
    await send("Page.navigate", { url: "http://127.0.0.1:5173/" });
    await until(
      `performance.timeOrigin!==${old}&&!!document.querySelector('.lovea-home-motion')&&document.readyState==='complete'`,
    );
    await run("document.fonts.ready");
    await wait(50);
  };
  const expose = async (selector) => {
    await run(
      `(()=>{const e=document.querySelector(${JSON.stringify(selector)});scrollTo({top:scrollY+e.getBoundingClientRect().top-140,behavior:'instant'});e.querySelectorAll('img').forEach(i=>i.loading='eager')})()`,
    );
  };
  const hover = async (selector) => {
    const p = await run(
      `(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`,
    );
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...p });
  };
  const root = "specs/091-home-audit-motion/motion",
    report = { normal: {}, reduced: {} };
  const snap = async (mode, name, index, selector) => {
    const dir = `${root}/${mode}/${name}`;
    fs.mkdirSync(dir, { recursive: true });
    const state = await run(
      `(()=>{const e=document.querySelector(${JSON.stringify(selector)}),s=getComputedStyle(e),r=e.getBoundingClientRect();return {enter:e.dataset.loveaEnter,translate:s.translate,scale:s.scale,clip:s.clipPath,opacity:s.opacity,x:r.x,y:r.y,width:r.width,height:r.height,animations:e.getAnimations().filter(a=>a.playState==='running').length,managed:document.querySelectorAll('[data-lovea-enter="running"]').length}})()`,
    );
    const image = await send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 90,
    });
    fs.writeFileSync(`${dir}/${index}.jpg`, Buffer.from(image.data, "base64"));
    return state;
  };
  try {
    await send("Page.enable");
    await send("Page.bringToFront");
    await send("Emulation.setFocusEmulationEnabled", { enabled: true });
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 1000,
      mobile: false,
      deviceScaleFactor: 1,
    });
    for (const reduced of [false, true]) {
      const mode = reduced ? "reduced" : "normal";
      await media(reduced);
      for (const [name, selector] of Object.entries({
        text: ".lovea-guest-intro h2",
        image: ".lovea-editor-image",
        cards: ".lovea-price-card",
      })) {
        await visit();
        await expose(selector);
        if (!reduced)
          await until(
            `document.querySelector(${JSON.stringify(selector)}).dataset.loveaEnter==='running'`,
          );
        else await wait(100);
        const frames = [];
        for (let n = 0; n < 4; n++) {
          if (n) await wait(n === 3 ? 400 : 100);
          frames.push(await snap(mode, name, n, selector));
        }
        await until(
          `document.querySelector(${JSON.stringify(selector)}).dataset.loveaEnter==='done'`,
        );
        assert.equal(
          await run(
            `getComputedStyle(document.querySelector(${JSON.stringify(selector)})).opacity`,
          ),
          "1",
        );
        assert.ok(frames.every((s) => s.opacity === "1" && s.managed <= 4));
        if (reduced) assert.ok(frames.every((s) => s.animations === 0));
        await run('scrollTo({top:0,behavior:"instant"})');
        await wait(100);
        await expose(selector);
        await wait(50);
        assert.equal(
          await run(
            `document.querySelector(${JSON.stringify(selector)}).dataset.loveaEnter`,
          ),
          "done",
        );
        report[mode][name] = frames;
      }
      await visit();
      const selector = ".lovea-cinema-copy .lovea-button:first-child";
      const before = await snap(mode, "button", 0, selector);
      await hover(selector);
      const frames = [before];
      for (let n = 1; n < 4; n++) {
        await wait(n === 1 ? 40 : 100);
        frames.push(await snap(mode, "button", n, selector));
      }
      assert.ok(
        frames.every(
          (s) =>
            Math.abs(s.x - before.x) < 0.25 && Math.abs(s.y - before.y) < 0.25,
        ),
      );
      report[mode].button = frames;
      if (reduced) {
        assert.equal(
          await run(
            `getComputedStyle(document.querySelector(${JSON.stringify(selector)})).transitionDuration`,
          ),
          "0.12s",
        );
      }
    }
    await media(false);
    await visit();
    await expose(".lovea-editor-image");
    await until(
      `document.querySelector('.lovea-editor-image').dataset.loveaEnter==='running'`,
    );
    await media(true);
    await run(
      `getComputedStyle(document.querySelector('.lovea-editor-image')).translate`,
    );
    await run(`new Promise(requestAnimationFrame)`);
    await run(`new Promise(requestAnimationFrame)`);
    await wait(80);
    const interrupt = await run(
      `({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,items:[...document.querySelectorAll('[data-lovea-enter="running"]')] .length})`,
    );
    assert.equal(interrupt.items, 0);
    await media(false);
    await visit();
    await expose(".lovea-price-card");
    await until(
      `document.querySelector('.lovea-price-card').dataset.loveaEnter==='running'`,
    );
    await run(`document.querySelector('.lovea-price-card a').focus()`);
    await wait(60);
    assert.equal(
      await run(
        `document.querySelector('.lovea-price-card').dataset.loveaEnter`,
      ),
      "done",
    );
    await visit();
    await expose(".lovea-editor-image");
    await until(
      `document.querySelector('.lovea-editor-image').dataset.loveaEnter==='running'`,
    );
    await run(`scrollTo({top:0,behavior:'instant'})`);
    await wait(60);
    assert.equal(
      await run(
        `document.querySelector('.lovea-editor-image').dataset.loveaEnter`,
      ),
      "done",
    );
    await visit();
    await expose(".lovea-editor-image");
    await until(
      `document.querySelector('.lovea-editor-image').dataset.loveaEnter==='running'`,
    );
    await run(
      `window.__detachedMotion=[...document.querySelectorAll('[data-lovea-enter="running"]')];document.querySelector('.lovea-cinema-copy .lovea-button').click()`,
    );
    await until(`!!document.querySelector('.lovea-catalog-grid')`);
    assert.equal(
      await run(
        `document.querySelector('.lovea-home-motion')===null&&__detachedMotion.every(e=>!e.isConnected&&e.getAnimations().filter(a=>a.playState==='running').length===0)`,
      ),
      true,
    );
    const fallback = await send("Page.addScriptToEvaluateOnNewDocument", {
      source: "Element.prototype.animate=undefined;",
    });
    await visit();
    await expose(".lovea-editor-image");
    await wait(120);
    assert.equal(
      await run(
        `document.querySelector('.lovea-editor-image').dataset.loveaEnter`,
      ),
      "done",
    );
    assert.equal(
      await run(
        `getComputedStyle(document.querySelector('.lovea-editor-image')).opacity`,
      ),
      "1",
    );
    await send("Page.removeScriptToEvaluateOnNewDocument", {
      identifier: fallback.identifier,
    });
    report.checks = {
      onceOnly: true,
      visibleFallback: true,
      reducedInterrupt: true,
      focusInterrupt: true,
      offscreenFinish: true,
      unmountCleanup: true,
      stableHoverTargets: true,
      maxFour: true,
      textOpacityOne: true,
    };
    report.limits =
      "Chromium CDP discrete frames; no FPS or physical device claim.";
    fs.writeFileSync(`${root}/report.json`, JSON.stringify(report, null, 2));
    console.log(
      "PASS one-shot text/image/card entrances; button geometry; reduced/fallback/interrupt/focus/offscreen/unmount;4active max",
    );
  } finally {
    ws.close();
    await fetch(base + "/json/close/" + tab.id);
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
