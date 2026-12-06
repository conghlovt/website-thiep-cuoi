process.env.QA_BROWSER = 'edge';
process.env.QA_ORIGIN = 'http://localhost:5183';
process.env.QA_PHASE = 'feed-proof';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { connect } = require('./browser.cjs');
const rgbChannels = color => color.match(/[\d.]+/g).slice(0, 3).map(Number);
const luminance = color => { const value=rgbChannels(color).map(channel=>channel/255).map(channel=>channel<=.04045?channel/12.92:((channel+.055)/1.055)**2.4);
  return value[0]*.2126+value[1]*.7152+value[2]*.0722; };
const contrast = (foreground,background) => { const a=luminance(foreground),b=luminance(background);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05); };

(async () => {
  const browser = await connect();
  const report = { generatedAt: new Date().toISOString(), browser:'Edge Chromium, CDP9461',
    source:'src/features/invitation/LoveaFeedPreview.tsx',
    sourceSha256:createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../../../THIEP_CUOI_ONL/fe/web/src/features/invitation/LoveaFeedPreview.tsx'))).digest('hex'),
    cases:[], apiRequests:[], blockedWrites:[] };
  browser.on('Network.requestWillBeSent', event => { const url=new URL(event.request.url);
    if(url.pathname.startsWith('/api/'))report.apiRequests.push({method:event.request.method,path:url.pathname}); });
  browser.on('Fetch.requestPaused', event => {
    if(!['GET','HEAD','OPTIONS'].includes(event.request.method)) {
      report.blockedWrites.push({method:event.request.method,path:new URL(event.request.url).pathname});
      void browser.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:409,body:Buffer.from('{"error":"QA blocks business writes"}').toString('base64')});
    } else void browser.send('Fetch.continueRequest',{requestId:event.requestId});
  });
  await browser.send('Network.enable');
  await browser.send('Fetch.enable',{patterns:[{urlPattern:'*://localhost:5183/api/*',requestStage:'Request'}]});
  try {
    for(const number of [39,17])for(const [width,height] of [[1440,1000],[390,844]]) {
      await browser.viewport(width,height,width<600);
      const route=number===39?'/template/thiep-cuoi-39/preview?layout=feed':'/preview/thiep-cuoi-17';
      await browser.navigate(route,'!!document.querySelector(".feedLayout_stage__zQjhY iframe.opacity-100")');
      await browser.until('!!document.querySelector(".feedLayout_stage__zQjhY iframe")?.contentDocument?.getElementById("lovea-invitation-surround")');
      await browser.wait(1500);
      const data=await browser.run(`(() => {
        const stage=document.querySelector('.feedLayout_stage__zQjhY'),frame=stage.querySelector('iframe'),doc=frame.contentDocument,win=doc.defaultView;
        const root=doc.getElementById('root-page-container'),cover=doc.querySelector('[data-cl-entry-cover]'),scroll=doc.querySelector('[data-autoscroll-root]')||doc.scrollingElement;
        const hash=value=>{let h=2166136261;for(let i=0;i<value.length;i++)h=Math.imul(h^value.charCodeAt(i),16777619);return(h>>>0).toString(16);};
        const rect=element=>{const r=element.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}};
        const describe=element=>element&&(element.id||element.tagName+'.'+element.className);
        const artwork=()=>({root:rect(root),parent:describe(root.parentElement),rootAttributes:root.getAttributeNames().map(name=>[name,root.getAttribute(name)]),background:win.getComputedStyle(root).background,contentHash:hash(root.innerHTML),
          cover:cover&&{rect:rect(cover),hidden:cover.hidden,ariaHidden:cover.getAttribute('aria-hidden'),opacity:win.getComputedStyle(cover).opacity,background:win.getComputedStyle(cover).background},
          nodes:[...root.querySelectorAll('[data-node-id]')].slice(0,6).map(node=>({id:node.dataset.nodeId,rect:rect(node),parent:describe(node.parentElement)}))});
        const owned=doc.getElementById('lovea-invitation-surround'),rule=owned.sheet.cssRules[0].cssRules[0];
        const originalStageStyle=stage.getAttribute('style'),before=artwork(),frameElement=frame,rootElement=root,parent=root.parentElement;
        const themed={stage:getComputedStyle(stage).backgroundColor,body:win.getComputedStyle(doc.body).backgroundColor};
        owned.sheet.disabled=true;stage.style.removeProperty('background');
        const baseline={stage:getComputedStyle(stage).backgroundColor,body:win.getComputedStyle(doc.body).backgroundColor,artwork:artwork()};
        owned.sheet.disabled=false;stage.setAttribute('style',originalStageStyle);
        window.__feedQaFrame=frame;window.__feedQaDoc=doc;window.__feedQaFingerprint=root.dataset.sourceFingerprint;
        const label=stage.querySelector('.feedLayout_railLabel__teHXs');
        return{template:'CL${number}',route:location.pathname+location.search,viewport:{width:innerWidth,height:innerHeight,iframeWidth:win.innerWidth},themed,baseline,
          css:{selector:rule.selectorText,media:owned.sheet.cssRules[0].conditionText,mediaMatches:win.matchMedia('(min-width:601px)').matches,styleCount:doc.querySelectorAll('[data-lovea-invitation-surround]').length},
          frameSrc:frame.getAttribute('src'),frameRect:rect(frame),sourceFingerprint:root.dataset.sourceFingerprint,
          artworkUnchanged:JSON.stringify(before)===JSON.stringify(baseline.artwork),identityUnchanged:frame===frameElement&&root===rootElement&&root.parentElement===parent,
          open:doc.documentElement.dataset.clCoverOpen||null,cover:before.cover,scrollTop:scroll.scrollTop,labelColor:getComputedStyle(label).color,
          iconColor:getComputedStyle(stage.querySelector('.feedLayout_railIcon__6eBqk')).color,
          sidebarMuted:getComputedStyle(stage.parentElement.querySelector('.feedLayout_side__cEJ5f')).getPropertyValue('--feed-muted'),
          layout:{columns:getComputedStyle(stage.parentElement).gridTemplateColumns,stage:rect(stage),card:rect(stage.querySelector('.feedLayout_card__Nx6Wg')),side:getComputedStyle(stage.parentElement.querySelector('.feedLayout_side__cEJ5f')).display}};
      })()`);
      assert.equal(data.artworkUnchanged,true);assert.equal(data.identityUnchanged,true);
      assert.equal(data.css.selector,'html, body');assert.equal(data.css.styleCount,1);
      assert.equal(data.css.mediaMatches,false,'Feed keeps its existing narrow iframe dimensions even on desktop.');
      assert.equal(data.themed.body,data.baseline.body,'The existing narrow iframe mobile background must stay unchanged.');
      data.labelContrast=contrast(data.labelColor,data.themed.stage);
      assert.ok(data.labelContrast>=4.5,'Main stage rail labels need readable contrast.');
      assert.equal(data.iconColor,'rgb(22, 24, 35)','Button icon foreground must keep its original ink color.');
      assert.equal(data.sidebarMuted.trim(),'#73645e','Main-stage variables must not recolor the sidebar.');
      assert.equal(data.scrollTop,0);
      // Opening differs by existing template engine. Record it without changing that behavior.
      if(number===39&&width===1440) {
        const before=JSON.parse(fs.readFileSync(path.join(__dirname,'feed-before.json'),'utf8'));
        assert.deepEqual(data.frameRect,{x:before.frameRect.x,y:before.frameRect.y,width:before.frameRect.width,height:before.frameRect.height});
        assert.equal(data.sourceFingerprint,before.sourceFingerprint);
        assert.equal(data.open,before.open);data.matchesIncumbentFrameGeometryAndOpening=true;
      }
      if((number===39&&width===390)||(number===17&&width===1440))data.screenshot=await browser.shot('feed-CL'+number+'-'+width);
      // Changing auxiliary tabs must preserve the existing iframe and loaded template.
      await browser.run(`document.querySelector('[data-feed-tab="phone"]')?.click()`);
      await browser.wait(100);
      data.sessionPreserved=await browser.run(`document.querySelector('.feedLayout_stage__zQjhY iframe')===window.__feedQaFrame&&document.querySelector('.feedLayout_stage__zQjhY iframe').contentDocument===window.__feedQaDoc&&window.__feedQaDoc.getElementById('root-page-container').dataset.sourceFingerprint===window.__feedQaFingerprint`);
      assert.equal(data.sessionPreserved,true);
      report.cases.push(data);console.log(JSON.stringify({template:data.template,width,stage:data.themed.stage,body:data.themed.body,artworkUnchanged:data.artworkUnchanged,sessionPreserved:data.sessionPreserved,open:data.open,labelColor:data.labelColor,labelContrast:data.labelContrast,screenshot:data.screenshot}));
    }
    assert.equal(report.blockedWrites.length,0);assert.equal(browser.exceptions.length,0);
    report.runtimeExceptions=browser.exceptions;report.status='passed';
  } catch(error) {report.status='failed';report.error=error.stack;throw error;}
  finally{fs.writeFileSync(path.join(__dirname,'feed-proof.json'),JSON.stringify(report,null,2));await browser.close();}
})().catch(error=>{console.error(error.stack);process.exitCode=1});
