'use strict';
const fs = require('fs');
const { CDPClient } = require('./cdp-client.cjs');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  const target = await (await fetch('http://127.0.0.1:9366/json/new?about:blank', { method: 'PUT' })).json();
  const client = new CDPClient(target.webSocketDebuggerUrl);
  const results = [];
  try {
    await client.connect();
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await client.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__openingQA={frames:[],tasks:[]};let previous=performance.now();function sample(t){if(t<10000){window.__openingQA.frames.push({t,delta:t-previous});previous=t;requestAnimationFrame(sample)}}requestAnimationFrame(sample);new PerformanceObserver(list=>window.__openingQA.tasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true});` });
    for (const slug of process.argv.slice(2)) {
      await client.send('Page.navigate', { url: `http://127.0.0.1:5216/template/${slug}/preview` });
      await sleep(6500);
      results.push(await client.eval(`(()=>{const d=document.querySelector('iframe')?.contentDocument,w=d?.defaultView;return {slug:${JSON.stringify(slug)},top:window.__openingQA,frame:w?.__openingQA,cover:d?.documentElement.dataset.clCoverOpen,images:d?[...d.images].filter(i=>!i.complete).length:null,fonts:d?.fonts.status}})()`));
    }
    fs.writeFileSync('.tmp-batch36/followup-baseline/opening-profile.json', JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results.map(r=>({slug:r.slug,cover:r.cover,fonts:r.fonts,pendingImages:r.images,topTasks:r.top?.tasks,frameTasks:r.frame?.tasks,slowFrames:r.frame?.frames.filter(f=>f.delta>50)}))));
  } finally {
    client.close();
    await fetch(`http://127.0.0.1:9366/json/close/${target.id}`);
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
