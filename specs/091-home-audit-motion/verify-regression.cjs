const fs = require("fs");
const assert = require("node:assert/strict");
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
      const p = pending.get(m.id);
      clearTimeout(p.timer);
      m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result);
      pending.delete(m.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      const timer = setTimeout(() => {
        pending.delete(n);
        reject(Error("CDP timeout " + method));
      }, 20000);
      pending.set(n, { resolve, reject, timer });
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  const run = async (expression) => {
    try {
      const r = await send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      if (r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails));
      return r.result?.value;
    } catch (error) {
      throw Error(expression.slice(0, 180) + " " + error.message);
    }
  };
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (exp) => {
    for (let n = 0; n < 150; n++) {
      if (await run(exp)) return;
      await pause(70);
    }
    throw Error("Timeout " + exp);
  };
  const viewport = async (width) =>
    send("Emulation.setDeviceMetricsOverride", {
      width,
      height: 1000,
      mobile: width < 600,
      deviceScaleFactor: 1,
    });
  const media = async (reduce) =>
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
    const origin = await run("performance.timeOrigin");
    await send("Page.navigate", { url: "http://127.0.0.1:5173/" });
    await until(
      `performance.timeOrigin!==${origin}&&document.readyState==='complete'&&!!document.querySelector('.lovea-home-continuation')`,
    );
    await run("document.fonts.ready");
  };
  const view = async (selector) => {
    await run(
      `document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start',behavior:'instant'});scrollBy({top:-100,behavior:'instant'})`,
    );
    await pause(120);
    await run(
      `Promise.all([...document.querySelector(${JSON.stringify(selector)}).querySelectorAll('img')].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))`,
    );
  };
  const shot = async (path, selector) => {
    await view(selector);
    const bounds = await run(
      `(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:0,y:scrollY+r.top,width:innerWidth,height:Math.ceil(r.height),scale:1}})()`,
    );
    const r = await send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 86,
      captureBeyondViewport: true,
      clip: bounds,
    });
    fs.writeFileSync(path, Buffer.from(r.data, "base64"));
  };
  const click = async (selector) => {
    await view(selector);
    const p = await run(
      `(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`,
    );
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...p });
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
    await pause(60);
  };
  const dir = "specs/091-home-audit-motion/regression/evidence";
  fs.mkdirSync(dir, { recursive: true });
  const errors = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown")
      errors.push(m.params.exceptionDetails.text);
  });
  try {
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Page.bringToFront");
    await send("Emulation.setFocusEmulationEnabled", { enabled: true });
    const renders = [];
    const regions = {
      guest: "#lovea-guest-experience",
      editor: ".lovea-benefits-editor",
      features: ".lovea-features-band",
      process: "#cach-tao-thiep",
      pricing: "#bang-gia-lovea",
      help: ".lovea-help-grid",
      closing: ".lovea-final-cta",
    };
    for (const width of [1440, 900, 390, 320, 720]) {
      await viewport(width);
      await media(false);
      await visit();
      assert.equal(
        await run(
          `new Set([...document.querySelectorAll('[data-copy="0"] [data-template-id]')].map(e=>e.dataset.templateId)).size`,
        ),
        157,
      );
      for (const [name, selector] of Object.entries(regions)) {
        console.log("Render", width, name);
        await shot(`${dir}/${name}-${width}.jpg`, selector);
        const state = await run(
          `({overflow:document.documentElement.scrollWidth>innerWidth+1,loaded:[...document.querySelector(${JSON.stringify(selector)}).querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0),height:document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().height})`,
        );
        assert.equal(state.overflow, false, `${name} ${width} overflow`);
        assert.equal(state.loaded, true, `${name} ${width} image`);
        renders.push({ name, width, ...state });
      }
      if (width < 600) {
        const order = await run(
          `['.lovea-guest-intro','.lovea-guest-personalize','.lovea-guest-stage','.lovea-guest-support'].map(s=>document.querySelector(s).getBoundingClientRect().top)`,
        );
        assert.ok(order.every((v, i) => i === 0 || v > order[i - 1]));
      }
      if ([1440,390].includes(width)) {
        await shot(`${dir}/continuation-${width}.jpg`,'.lovea-home-continuation');
        const sceneTop=await run(`document.querySelector('#lovea-guest-experience').getBoundingClientRect().top+scrollY`);
        await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
        await run(`scrollTo({top:${sceneTop-440},behavior:'instant'})`);await pause(120);
        const seam=await send('Page.captureScreenshot',{format:'jpeg',quality:88});fs.writeFileSync(`${dir}/handoff-${width}.jpg`,Buffer.from(seam.data,'base64'));
      }
    }
    console.log("Interaction checks");
    await viewport(390);
    await visit();
    await view("#lovea-guest-name");
    await run(`document.querySelector('#lovea-guest-name').focus()`);
    const contrast = await run(
      `(()=>{const luminance=rgb=>rgb.map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((v,n,i)=>v+n*[.2126,.7152,.0722][i],0);return ['.lovea-guest-support .lovea-button','.lovea-final-copy .lovea-button','.lovea-final-copy .lovea-button--outline'].map(s=>{const e=document.querySelector(s),fg=getComputedStyle(e).color.match(/[\\d.]+/g).slice(0,3).map(Number);let p=e,bg;while(p){const c=getComputedStyle(p).backgroundColor.match(/[\\d.]+/g).map(Number);if(c.length===3||c[3]===1){bg=c.slice(0,3);break}p=p.parentElement}const a=luminance(fg),b=luminance(bg);return {selector:s,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}})})()`,
    );
    assert.ok(
      contrast.every((c) => c.ratio >= 4.5),
      JSON.stringify(contrast),
    );
    const guest =
      "Gia đình Nguyễn Minh Anh & Trần Hoàng Phương cùng người thương";
    await send("Input.insertText", { text: guest + " thêm phần quá dài" });
    await pause(100);
    const typed = await run(
      `document.querySelector('#lovea-guest-name').value`,
    );
    assert.equal(typed.length, 60);
    assert.equal(
      await run(
        `document.querySelector('.lovea-guest-recipient').textContent.trim()`,
      ),
      typed.trim(),
    );
    await shot(`${dir}/guest-long-name-390.jpg`, "#lovea-guest-experience");
    assert.equal(
      await run(`document.documentElement.scrollWidth>innerWidth`),
      false,
    );
    await click(".lovea-guest-input button");
    assert.equal(
      await run(`document.querySelector('#lovea-guest-name').value`),
      "",
    );
    assert.equal(
      await run(`document.querySelector('.lovea-guest-input button').disabled`),
      true,
    );
    for (let index = 0; index < 4; index++) {
      await click(`#lovea-step-${index}`);
      assert.equal(
        await run(
          `document.querySelectorAll('.lovea-step[aria-expanded="true"]').length`,
        ),
        1,
      );
      assert.equal(
        await run(
          `document.querySelector('#lovea-step-detail').getAttribute('aria-labelledby')`,
        ),
        `lovea-step-${index}`,
      );
      assert.ok(
        await run(
          `document.querySelector('.lovea-step-detail-content p').textContent.length>50`,
        ),
      );
    }
    await view('#lovea-step-0');
    const touchPoint=await run(`(()=>{const r=document.querySelector('#lovea-step-0').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await send('Emulation.setTouchEmulationEnabled',{enabled:true});
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touchPoint]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(100);
    assert.equal(await run(`document.querySelector('#lovea-step-0').getAttribute('aria-expanded')`),'true');
    await send('Emulation.setTouchEmulationEnabled',{enabled:false});
    await view('#lovea-step-2');await run(`document.querySelector('#lovea-step-2').focus()`);
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32,text:' '});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});await pause(100);
    assert.equal(await run(`document.querySelector('#lovea-step-2').getAttribute('aria-expanded')`),'true');
    await shot(`${dir}/process-keyboard-390.jpg`,'#cach-tao-thiep');
    await click("#cau-hoi details:nth-of-type(1) summary");
    await click("#cau-hoi details:nth-of-type(2) summary");
    assert.equal(
      await run(`document.querySelectorAll('#cau-hoi details[open]').length`),
      2,
    );
    await shot(`${dir}/faq-open-390.jpg`, ".lovea-faq");
    console.log("Motion checks");
    await viewport(1440);
    await visit();
    const motion = { normal: [], reduced: [] };
    for (const reduced of [false, true]) {
      await media(reduced);
      const mode = reduced ? "reduced" : "normal";
      fs.mkdirSync(`specs/091-home-audit-motion/regression/motion/${mode}`, {
        recursive: true,
      });
      const origin = await run(
        `document.querySelector('#lovea-guest-experience').getBoundingClientRect().top+scrollY`,
      );
      for (const [index, offset] of [-560, -340, -120, 80].entries()) {
        await run(`scrollTo({top:${origin + offset},behavior:'instant'})`);
        await pause(120);
        const state = await run(
          `({transform:getComputedStyle(document.querySelector('.lovea-guest-card')).transform,x:parseFloat(document.querySelector('.lovea-guest-stage').style.getPropertyValue('--invitation-drift-x')),textOpacity:getComputedStyle(document.querySelector('.lovea-guest-intro')).opacity})`,
        );
        motion[mode].push({ offset, ...state });
        const image = await send("Page.captureScreenshot", {
          format: "jpeg",
          quality: 88,
        });
        fs.writeFileSync(
          `specs/091-home-audit-motion/regression/motion/${mode}/${index + 1}.jpg`,
          Buffer.from(image.data, "base64"),
        );
        assert.equal(state.textOpacity, "1");
        if (reduced) assert.equal(state.transform, "none");
      }
    }
    assert.ok(motion.normal.at(-1).x < motion.normal[0].x);
    fs.writeFileSync(
      "specs/091-home-audit-motion/regression/motion/report.json",
      JSON.stringify(
        {
          motion,
          limitations:
            "CDP scroll samples, not FPS or physical-device performance; 720px is a narrow layout equivalent to half a1440px viewport, not native browser zoom.",
        },
        null,
        2,
      ),
    );
    fs.writeFileSync(
      `${dir}/checks.json`,
      JSON.stringify(
        {
          renders,
          contrast,
          uniqueTemplates: 157,
          longGuestLimit: typed.length,
          reset: true,
          processStates: 4,
          touchProcess:true,
          keyboardSpace:true,
          multipleFaqs: true,
          errors,
          limits:
            "Chromium desktop emulation; no physical soft keyboard, native200% browser zoom or Safari",
        },
        null,
        2,
      ),
    );
    console.log(
      "PASS continuation renders1440/900/390/320/720; input60/reset; process4; FAQ; gallery157; normal/reduced scroll",
    );
  } finally {
    ws.close();
    await fetch(base + "/json/close/" + tab.id);
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
