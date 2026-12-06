process.env.QA_BROWSER='edge';
process.env.QA_ORIGIN='http://localhost:5183';
process.env.QA_PHASE='palette-completion';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {connect}=require('./browser.cjs');
const hash=file=>createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../../../THIEP_CUOI_ONL/fe/web/',file))).digest('hex');
const luminance=color=>{const channels=color.match(/[\d.]+/g).slice(0,3).map(Number).map(value=>value/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;};
const contrast=(foreground,background)=>{const a=luminance(foreground),b=luminance(background);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05);};

(async()=>{
 const b=await connect();
 const report={generatedAt:new Date().toISOString(),browser:'Edge Chromium CDP9461',
  sources:{helper:hash('src/features/invitation/invitationSurround.ts'),editor:hash('src/features/lovea-editor/LoveaEditorPage.tsx'),viewport:hash('src/features/lovea-editor/EditorPreviewViewport.tsx'),feed:hash('src/features/invitation/LoveaFeedPreview.tsx')},
  apiRequests:[],blockedWrites:[],nativeDialogs:[],editor:[],feed:[]};
 b.on('Page.javascriptDialogOpening',event=>{report.nativeDialogs.push({type:event.type,action:event.type==='beforeunload'?'accept scratch-profile navigation':'record only'});if(event.type==='beforeunload')void b.send('Page.handleJavaScriptDialog',{accept:true});});
 b.on('Network.requestWillBeSent',event=>{const url=new URL(event.request.url);if(url.pathname.startsWith('/api/'))report.apiRequests.push({method:event.request.method,path:url.pathname});});
 b.on('Fetch.requestPaused',event=>{if(!['GET','HEAD','OPTIONS'].includes(event.request.method)){report.blockedWrites.push({method:event.request.method,path:new URL(event.request.url).pathname});void b.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:409,body:Buffer.from('{"error":"QA blocks business writes"}').toString('base64')});}else void b.send('Fetch.continueRequest',{requestId:event.requestId});});
 await b.send('Network.enable');await b.send('Fetch.enable',{patterns:[{urlPattern:'*://localhost:5183/api/*',requestStage:'Request'}]});
 try{
  await b.viewport(1440,1000);
  for(const number of [39,17,162]){
   await b.navigate('/editor-template/thiep-cuoi-'+number,'!!document.querySelector(".editor-toolbar")');
   await b.until('document.querySelector(".editor-canvas-scroll iframe")?.style.opacity==="1"',25000);
   await b.run(`[...document.querySelectorAll('.editor-toolbar button')].find(button=>button.textContent.trim()==='Xem trước').focus();[...document.querySelectorAll('.editor-toolbar button')].find(button=>button.textContent.trim()==='Xem trước').click()`);
   await b.until('document.querySelector(".editor-preview-modal iframe")?.style.opacity==="1"',25000);
   await b.wait(400);
   const mobile=await b.run(`(()=>{const frame=document.querySelector('.editor-preview-modal iframe'),doc=frame.contentDocument;window.__paletteFrame=frame;window.__paletteDoc=doc;window.__paletteRoot=doc.getElementById('root-page-container');return{width:doc.defaultView.innerWidth,body:doc.defaultView.getComputedStyle(doc.body).backgroundColor,open:doc.documentElement.dataset.clCoverOpen||null,sourceFingerprint:window.__paletteRoot.dataset.sourceFingerprint}})()`);
   assert.equal(mobile.width,390);assert.equal(mobile.body,'rgb(24, 19, 18)');
   await b.run(`document.querySelectorAll('.editor-preview-devices button')[2].click()`);
   await b.until('document.querySelector(".editor-preview-modal iframe")?.contentWindow?.innerWidth===1200');await b.wait(350);
   const desktop=await b.run(`(()=>{const modal=document.querySelector('.editor-preview-modal'),stage=modal.querySelector('.editor-preview-stage'),frame=modal.querySelector('iframe'),doc=frame.contentDocument,win=doc.defaultView,root=doc.getElementById('root-page-container'),style=doc.getElementById('lovea-invitation-surround'),rule=style.sheet.cssRules[0].cssRules[0];const normalize=value=>value==='initial'?'none':value;return{template:'CL${number}',route:location.pathname,deviceWidth:win.innerWidth,outer:{color:getComputedStyle(stage).backgroundColor,image:getComputedStyle(stage).backgroundImage},inner:{color:win.getComputedStyle(doc.body).backgroundColor,image:win.getComputedStyle(doc.body).backgroundImage},declared:{color:rule.style.backgroundColor==='initial'?'rgba(0, 0, 0, 0)':rule.style.backgroundColor,image:normalize(rule.style.backgroundImage)},ownedStyleCount:doc.querySelectorAll('[data-lovea-invitation-surround]').length,cssSelector:rule.selectorText,mediaMatches:win.matchMedia('(min-width:601px)').matches,sameIframe:frame===window.__paletteFrame,sameDocument:doc===window.__paletteDoc,sameRoot:root===window.__paletteRoot,sourceFingerprint:root.dataset.sourceFingerprint,open:doc.documentElement.dataset.clCoverOpen||null,pressed:modal.querySelectorAll('.editor-preview-devices button')[2].getAttribute('aria-pressed')}})()`);
   assert.equal(desktop.sameIframe,true);assert.equal(desktop.sameDocument,true);assert.equal(desktop.sameRoot,true);
   assert.equal(desktop.sourceFingerprint,mobile.sourceFingerprint);assert.equal(desktop.open,mobile.open);
   assert.equal(desktop.ownedStyleCount,1);assert.equal(desktop.cssSelector,'html, body');assert.equal(desktop.mediaMatches,true);assert.equal(desktop.pressed,'true');
   assert.deepEqual(desktop.inner,desktop.declared);assert.deepEqual(desktop.outer,desktop.declared);
   if(number!==39)desktop.screenshot=await b.shot('editor-CL'+number+'-desktop1200');
   report.editor.push({mobile,desktop});console.log(JSON.stringify({consumer:'editor',template:desktop.template,outer:desktop.outer,inner:desktop.inner,deviceWidth:desktop.deviceWidth,identityPreserved:desktop.sameDocument&&desktop.sameIframe,screenshot:desktop.screenshot}));
   await b.run(`document.querySelector('.editor-preview-modal .editor-preview-close').click()`);
  }
  await b.navigate('/template/thiep-cuoi-162/preview?layout=feed','!!document.querySelector(".feedLayout_stage__zQjhY iframe.opacity-100")');
  await b.until('!!document.querySelector(".feedLayout_stage__zQjhY iframe")?.contentDocument?.getElementById("lovea-invitation-surround")');await b.wait(1300);
  const feed=await b.run(`(()=>{const stage=document.querySelector('.feedLayout_stage__zQjhY'),frame=stage.querySelector('iframe'),doc=frame.contentDocument,win=doc.defaultView,style=doc.getElementById('lovea-invitation-surround'),root=doc.getElementById('root-page-container'),before=root.innerHTML,rootStyle=root.getAttribute('style'),sourceFingerprint=root.dataset.sourceFingerprint,parent=root.parentElement;style.sheet.disabled=true;const baselineBody=win.getComputedStyle(doc.body).backgroundColor;style.sheet.disabled=false;return{template:'CL162',route:location.pathname+location.search,stageColor:getComputedStyle(stage).backgroundColor,labelColor:getComputedStyle(stage.querySelector('.feedLayout_railLabel__teHXs')).color,iframeWidth:win.innerWidth,bodyColor:win.getComputedStyle(doc.body).backgroundColor,baselineBody,mediaMatches:win.matchMedia('(min-width:601px)').matches,ownedStyles:doc.querySelectorAll('[data-lovea-invitation-surround]').length,sourceFingerprint,artworkUnchanged:root.innerHTML===before&&root.getAttribute('style')===rootStyle&&root.parentElement===parent,open:doc.documentElement.dataset.clCoverOpen||null}})()`);
  feed.contrast=contrast(feed.labelColor,feed.stageColor);assert.ok(feed.contrast>=4.5);assert.equal(feed.stageColor,'rgb(212, 195, 167)');assert.equal(feed.artworkUnchanged,true);assert.equal(feed.bodyColor,feed.baselineBody);assert.equal(feed.mediaMatches,false);assert.equal(feed.ownedStyles,1);
  feed.screenshot=await b.shot('feed-CL162-1440');report.feed.push(feed);console.log(JSON.stringify({consumer:'feed',template:feed.template,stage:feed.stageColor,label:feed.labelColor,contrast:feed.contrast,screenshot:feed.screenshot}));
  assert.equal(report.blockedWrites.length,0);assert.equal(b.exceptions.length,0);report.runtimeExceptions=b.exceptions;report.status='passed';
 }catch(error){report.status='failed';report.error=error.stack;throw error;}
 finally{fs.writeFileSync(path.join(__dirname,'palette-completion.json'),JSON.stringify(report,null,2));await b.close();}
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
