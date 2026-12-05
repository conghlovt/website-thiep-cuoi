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
    pending.get(m.id)?.(m.result);
    pending.delete(m.id);
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      pending.set(++id, r);
      ws.send(JSON.stringify({ id, method, params }));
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
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (expression) => {
    for (let n = 0; n < 200; n++) {
      if (await run(expression)) return;
      await pause(60);
    }
    throw Error("Timeout " + expression);
  };
  const visit = async (path, selector) => {
    const priorOrigin = await run("performance.timeOrigin");
    await send("Page.navigate", { url: "http://127.0.0.1:5173" + path });
    await until(
      `performance.timeOrigin!==${priorOrigin}&&document.readyState==='complete'&&!!document.querySelector(${JSON.stringify(selector)})`,
    );
    await run("document.fonts.ready");
  };
  const point = async (selector) => {
    await run(
      `document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',inline:'center',behavior:'instant'})`,
    );
    await pause(100);
    return run(
      `(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`,
    );
  };
  const hover = async (selector) => {
    const p = await point(selector);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...p });
  };
  const click = async (selector) => {
    const p = await point(selector);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...p });
    await pause(80);
    await send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      ...p,
      button: "left",
      clickCount: 1,
    });
    await send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      ...p,
      button: "left",
      clickCount: 1,
    });
    await pause(130);
  };
  fs.mkdirSync("specs/089-template-rails/evidence", { recursive: true });
  const motion = {
    normal: [],
    reduced: [],
    limitations: [
      "Native motion-capture refused both captures: Page did not reach rest before the interaction. CDP frames and DOM measurements substitute; no frame-time/FPS or physical-device claim.",
    ],
  };
  const snapshot = async (mode, label) => {
    const dir = `specs/089-template-rails/motion/${mode}`;
    fs.mkdirSync(dir, { recursive: true });
    const state = await run(
      `({tracks:[...document.querySelectorAll('.lovea-wall-track')].map(e=>({x:new DOMMatrixReadOnly(getComputedStyle(e).transform).m41,state:getComputedStyle(e).animationPlayState,name:getComputedStyle(e).animationName})),scroll:document.querySelector('.lovea-interior-live')?.contentDocument?.querySelector('[data-interior-scroll-root]')?.scrollTop??null})`,
    );
    const shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(`${dir}/${label}.png`, Buffer.from(shot.data, "base64"));
    motion[mode].push({ label, ...state });
    return state;
  };
  await send("Page.enable");
  await send("Page.bringToFront");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1200,
    mobile: false,
    deviceScaleFactor: 1,
  });
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  await visit("/", ".lovea-template-wall");
  assert.equal(
    await run(`document.querySelectorAll('.lovea-wall-row').length`),
    2,
  );
  assert.equal(
    await run(
      `new Set([...document.querySelectorAll('[data-copy="0"] [data-template-id]')].map(e=>e.dataset.templateId)).size`,
    ),
    157,
  );
  await run(
    `document.querySelector('.lovea-template-wall').scrollIntoView({block:'start',behavior:'instant'})`,
  );
  await pause(200);
  assert.deepEqual(
    await run(
      `[...document.querySelectorAll('.lovea-wall-track')].map(e=>getComputedStyle(e).animationDirection)`,
    ),
    ["normal", "reverse"],
  );
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
  const movingStart = await snapshot("normal", "01-moving");
  await pause(700);
  const movingEnd = await snapshot("normal", "02-moving");
  assert.ok(movingEnd.tracks[0].x < movingStart.tracks[0].x);
  assert.ok(movingEnd.tracks[1].x > movingStart.tracks[1].x);
  await hover(
    '.lovea-wall-row:first-child [data-copy="0"] .lovea-showcase-visual',
  );
  await until(
    `document.querySelector('.lovea-interior-live')?.dataset.ready==='true'`,
  );
  const start = await run(
    `(()=>{const d=document.querySelector('.lovea-interior-live').contentDocument;return (d.querySelector('[data-interior-scroll-root]')||d.scrollingElement).scrollTop})()`,
  );
  await snapshot("normal", "03-hover-ready");
  await pause(500);
  await snapshot("normal", "04-hover-middle");
  await pause(500);
  await snapshot("normal", "05-hover-later");
  const end = await run(
    `(()=>{const d=document.querySelector('.lovea-interior-live').contentDocument;return (d.querySelector('[data-interior-scroll-root]')||d.scrollingElement).scrollTop})()`,
  );
  assert.ok(end > start + 10, JSON.stringify({ start, end }));
  assert.equal(
    await run(
      `document.querySelector('.lovea-interior-live').contentDocument.querySelectorAll('[data-v5-cover]').length`,
    ),
    0,
  );
  assert.ok(
    await run(
      `[...document.querySelectorAll('.lovea-wall-track')].every(e=>getComputedStyle(e).animationPlayState==='paused')`,
    ),
  );
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
  await until(`!document.querySelector('.lovea-interior-live')`);
  await click(".lovea-wall-pause");
  assert.equal(
    await run(`document.querySelector('.lovea-template-wall').dataset.paused`),
    "true",
  );
  const frozen = await run(
    `new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.lovea-wall-track')).transform).m41`,
  );
  await pause(500);
  assert.equal(
    await run(
      `new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.lovea-wall-track')).transform).m41`,
    ),
    frozen,
  );
  await click(".lovea-wall-pause");
  assert.equal(
    await run(`document.querySelector('.lovea-template-wall').dataset.paused`),
    "false",
  );
  const renders = [];
  for (const width of [1440, 390, 320]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width,
      height: 1000,
      mobile: width < 600,
      deviceScaleFactor: 1,
    });
    for (const route of ["/", "/mau-thiep"]) {
      await visit(
        route,
        route === "/" ? ".lovea-template-wall" : ".lovea-catalog-grid",
      );
      await run(
        route === "/"
          ? `document.querySelector('.lovea-template-wall').scrollIntoView({block:'start',behavior:'instant'})`
          : `document.querySelector('.lovea-catalog-grid').scrollIntoView({block:'start',behavior:'instant'})`,
      );
      await pause(400);
      const state = await run(
        `({overflow:document.documentElement.scrollWidth>innerWidth,innerWidth,columns:document.querySelector('.lovea-catalog-grid')?getComputedStyle(document.querySelector('.lovea-catalog-grid')).gridTemplateColumns:null})`,
      );
      assert.equal(state.overflow, false);
      assert.equal(state.innerWidth, width);
      if (route === "/mau-thiep" && width < 600) {
        assert.ok(
          await run(
            `([...document.querySelectorAll('.lovea-catalog-card')].every(card=>{const c=card.getBoundingClientRect();const [a,b]=[...card.querySelectorAll('.lovea-catalog-actions button')].map(e=>e.getBoundingClientRect());return a.left>=c.left-1&&b.right<=c.right+1&&a.height>=44&&b.height>=44&&(a.bottom<=b.top+1||a.right<=b.left+1)}))`,
          ),
          "mobile action bounds/overlap",
        );
      }
      const shot = await send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 90,
      });
      fs.writeFileSync(
        `specs/089-template-rails/evidence/${route === "/" ? "home" : "catalog"}-${width}.jpg`,
        Buffer.from(shot.data, "base64"),
      );
      renders.push({ route, width, ...state });
    }
  }
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    mobile: false,
    deviceScaleFactor: 1,
  });
  await visit("/mau-thiep?q=CL-122", ".lovea-catalog-grid");
  await hover(".lovea-showcase-visual");
  await until(
    `document.querySelector('.lovea-interior-live')?.dataset.ready==='true'`,
  );
  let focusShot = await send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 90,
  });
  fs.writeFileSync(
    "specs/089-template-rails/evidence/catalog-hover-1440.jpg",
    Buffer.from(focusShot.data, "base64"),
  );
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
  await run(`document.querySelector('.lovea-showcase-visual').focus()`);
  focusShot = await send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 90,
  });
  fs.writeFileSync(
    "specs/089-template-rails/evidence/catalog-focus-1440.jpg",
    Buffer.from(focusShot.data, "base64"),
  );
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1200,
    mobile: false,
    deviceScaleFactor: 1,
  });
  await visit("/", ".lovea-template-wall");
  await run(
    `document.querySelector('.lovea-template-wall').scrollIntoView({block:'start',behavior:'instant'})`,
  );
  await snapshot("reduced", "01-static");
  await hover(".lovea-wall-row:first-child .lovea-showcase-visual");
  await pause(300);
  await snapshot("reduced", "02-hover");
  await pause(1000);
  await snapshot("reduced", "03-later");
  assert.equal(
    await run(`document.querySelectorAll('.lovea-interior-live').length`),
    0,
  );
  assert.ok(
    await run(
      `[...document.querySelectorAll('.lovea-wall-track')].every(e=>getComputedStyle(e).animationName==='none')`,
    ),
  );
  await visit("/mau-thiep?q=CL-122", ".lovea-catalog-grid");
  await run(`document.querySelector('.lovea-showcase-visual').focus()`);
  await send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Enter",
    code: "Enter",
    windowsVirtualKeyCode: 13,
    nativeVirtualKeyCode: 13,
    text: "\r",
  });
  await send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Enter",
    code: "Enter",
    windowsVirtualKeyCode: 13,
    nativeVirtualKeyCode: 13,
  });
  await until(
    `location.pathname.includes('/template/')&&!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-v5-cover]')`,
  );
  assert.equal(
    await run(
      `document.querySelector('iframe').contentDocument.querySelector('[data-v5-cover]').hidden`,
    ),
    false,
  );
  await visit("/mau-thiep?q=CL-122", ".lovea-catalog-grid");
  await run(`document.querySelector('.lovea-showcase-visual').focus()`);
  await send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: " ",
    code: "Space",
    windowsVirtualKeyCode: 32,
    nativeVirtualKeyCode: 32,
    text: " ",
  });
  await send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: " ",
    code: "Space",
    windowsVirtualKeyCode: 32,
    nativeVirtualKeyCode: 32,
  });
  await until(
    `location.pathname.includes('/template/')&&!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-v5-cover]')`,
  );
  assert.equal(
    await run(
      `document.querySelector('iframe').contentDocument.querySelector('[data-v5-cover]').hidden`,
    ),
    false,
  );
  fs.writeFileSync(
    "specs/089-template-rails/motion/report.json",
    JSON.stringify(motion, null, 2),
  );
  fs.writeFileSync(
    "specs/089-template-rails/evidence/checks.json",
    JSON.stringify(
      {
        templates: 157,
        rows: 2,
        directions: ["normal", "reverse"],
        hoverScroll: { start, end },
        hoverPausesRows: true,
        leaveDisposesFrame: true,
        pauseControl: true,
        reducedStatic: true,
        demoCoverClosed: true,
        keyboardEnterSpace: true,
        mobileActionBounds: true,
        renders,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS full157/opposite rails; actual hover scroll; pause/cleanup/reduced; responsive grid; demo cover",
  );
  ws.close();
  await fetch(base + "/json/close/" + tab.id);
})();
