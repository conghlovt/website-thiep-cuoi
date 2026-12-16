const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.env.QA_ORIGIN='http://127.0.0.1:5183';
(async()=>{
const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect(),results=[];
try {
 await require('./fixture.cjs')(b);
 await b.viewport(1440,1000);
 for (const template of [1,17,44]) {
  await b.navigate('/editor-template/cl-thiep-cuoi-'+template,'!!document.querySelector(".lovea-editor-workspace iframe")');
  await b.until('!document.querySelector(".editor-load-state")',30000);
  const linked=await b.run(`(async()=>{const bridge=await import('/src/features/lovea-editor/loveaCanvasBridge.ts'),auto=await import('/src/features/lovea-editor/loveaAutosave.ts'),d=document.querySelector('.lovea-editor-workspace iframe').contentDocument,nodes=bridge.scanLoveaNodes(d);const shared={...auto.createDefaultSharedData(),brideName:'Nguyễn Thanh Hà',groomName:'Trần Minh Đức',personalizedFields:['brideName','groomName']};bridge.applyDesignStateToCanvas(d,{}, {sharedData:shared},true,nodes);const text=d.body.innerText;return {bride:text.includes(shared.brideName)||text.includes(shared.brideName.toUpperCase()),groom:text.includes(shared.groomName)||text.includes(shared.groomName.toUpperCase()),linked:nodes.filter(n=>['brideName','groomName'].includes(n.fieldBinding)).length};})()`);
  assert.ok(linked.bride&&linked.groom,JSON.stringify({template,...linked}));results.push({template,...linked});
 }
 await b.navigate('/editor-template/cl-thiep-cuoi-42','!!document.querySelector(".lovea-editor-workspace iframe")');
 await b.until('!document.querySelector(".editor-load-state")',30000);
 await b.wait(500);
 const names=await b.run(`(async()=>{
 const bridge=await import('/src/features/lovea-editor/loveaCanvasBridge.ts'),auto=await import('/src/features/lovea-editor/loveaAutosave.ts');
 const d=document.querySelector('.lovea-editor-workspace iframe').contentDocument,nodes=bridge.scanLoveaNodes(d);
 const shared={...auto.createDefaultSharedData(),brideName:'Nguyễn Thanh Hà',groomName:'Trần Minh Đức'};
 const overrides=bridge.synchronizeSharedDataToOverrides(nodes,{},shared,['brideName','groomName']);
 bridge.applyDesignStateToCanvas(d,overrides,undefined,true,nodes);
 return nodes.filter(n=>n.fieldBinding==='brideName'||n.fieldBinding==='groomName').map(n=>({id:n.nodeId,field:n.fieldBinding,text:bridge.getNodeElements(d,n.nodeId).textEditableEl?.innerText}));
 })()`);
 assert.ok(names.filter(n=>n.field==='brideName').length>=4,JSON.stringify(names));
 assert.ok(names.every(n=>n.text===(n.field==='brideName'?'Nguyễn Thanh Hà':'Trần Minh Đức')),JSON.stringify(names));results.push({nameSync:names});
 await b.run(`Array.from(document.querySelectorAll('button')).find(button=>button.textContent.trim()==='Xem trước').click()`);
 await b.until('!!document.querySelector(".editor-preview-v2 iframe")');
 await b.until('!document.querySelector(".editor-preview-load-state")',30000);
 await b.run(`(async()=>{const bridge=await import('/src/features/lovea-editor/loveaCanvasBridge.ts');bridge.toggleLoveaEnvelope(document.querySelector('.editor-preview-v2 iframe').contentDocument,true,false)})()`);
 await b.until('!!document.querySelector(".editor-preview-v2 .lovea-guest-tools")',30000);
 const previewBounds=await b.run(`(()=>{const frame=document.querySelector('.editor-preview-frame').getBoundingClientRect(),tools=document.querySelector('.editor-preview-v2 .lovea-guest-tools').getBoundingClientRect();return {frame:{left:frame.left,right:frame.right,top:frame.top,bottom:frame.bottom},tools:{left:tools.left,right:tools.right,top:tools.top,bottom:tools.bottom}}})()`);
 assert.ok(previewBounds.tools.bottom<=previewBounds.frame.bottom&&previewBounds.tools.left>=previewBounds.frame.left&&previewBounds.tools.right<=previewBounds.frame.right,JSON.stringify(previewBounds));results.push({previewBounds});
 const previewShot=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(path.join(__dirname,'editor-preview-1440.png'),Buffer.from(previewShot.data,'base64'));
 await b.run(`document.querySelector('.editor-preview-close').click()`);await b.until('!document.querySelector(".editor-preview-v2")');
 await b.run(`(()=>{const f=document.querySelector('.lovea-editor-workspace iframe');window.__guestFrame=f;document.body.append(f);for(const child of document.body.children)if(child!==f)child.style.display='none';f.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;border:0;z-index:1';})()`);
 await b.until('!!window.__guestFrame.contentDocument?.querySelector("[data-node-id]")',30000);
 await b.wait(500);
 const mounted=await b.run(`(async()=>{
 const react=await import('/node_modules/.vite/deps/react.js'),dom=await import('/node_modules/.vite/deps/react-dom_client.js'),R=react.default||react,createRoot=dom.createRoot||dom.default.createRoot;
 const {PublicInvitationEngagement}=await import('/src/features/invitation/PublicInvitationEngagement.tsx');
 const auto=await import('/src/features/lovea-editor/loveaAutosave.ts'),bridge=await import('/src/features/lovea-editor/loveaCanvasBridge.ts');
 const frame=window.__guestFrame,d=frame.contentDocument;
 const settings=auto.createDefaultPageSettings({name:'QA',id:'cl-thiep-cuoi-42'});
 const fixture=document.createElement('div');document.body.append(fixture);window.__guestRoot=createRoot(fixture);
 window.__guestSettings=settings;window.__guestFrame=frame;
 window.__guestRoot.render(R.createElement(PublicInvitationEngagement,{settings,iframe:{current:frame},ready:true,demo:true}));
 bridge.toggleLoveaEnvelope(d,true,false);return {width:d.documentElement.clientWidth};
 })()`);results.push(mounted);
 await b.until('!!window.__guestFrame.contentDocument.querySelector("[data-lovea-guestbook] input")',30000);
 for(const width of [1440,390]){
  await b.viewport(width,1000,width===390);
  await b.run(`document.querySelector('.lovea-guest-tools-actions button:last-child').click()`);await b.wait(1600);
  await b.run(`window.__guestFrame.contentDocument.querySelector('[data-lovea-guestbook]').scrollIntoView({behavior:'instant',block:'start'})`);
  const measure=await b.run(`(()=>{const d=window.__guestFrame.contentDocument,h=d.querySelector('[data-lovea-guestbook]'),s=d.querySelector('[data-autoscroll-root]')||h.parentElement;return {width:innerWidth,bookWidth:h.getBoundingClientRect().width,bookTop:h.getBoundingClientRect().top,scrollTop:s.scrollTop,scrollHeight:s.scrollHeight,clientHeight:s.clientHeight,iframeWidth:d.documentElement.clientWidth,overflow:d.documentElement.scrollWidth,buttons:[...document.querySelectorAll('.lovea-guest-tools button')].map(n=>n.innerText),messages:h.querySelectorAll('li').length}})()`);
  assert.equal(measure.buttons.includes('Chia sẻ'),false);assert.ok(measure.bookWidth>0);assert.equal(measure.messages,4);results.push(measure);
  const image=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(path.join(__dirname,'guestbook-'+width+'.png'),Buffer.from(image.data,'base64'));
 }
 const detection=await b.run(`(async()=>{
 const {detectPhotoCrop}=await import('/src/features/lovea-editor/faceCrop.ts');
 const bridge=await import('/src/features/lovea-editor/loveaCanvasBridge.ts'),d=window.__guestFrame.contentDocument;
 const photo=bridge.scanLoveaNodes(d).find(n=>n.photoRole==='groom');
 const blob=await(await fetch(photo.defaultImageUrl)).blob();
 return await detectPhotoCrop(new File([blob],'portrait.jpg',{type:blob.type}),{width:220,height:300},new AbortController().signal);
 })()`);
 assert.equal(detection.detectionFailed,false,JSON.stringify(detection));assert.ok(detection.faceCount>0,JSON.stringify(detection));results.push({detection});
 // Published UI contract fixture: capture real service payloads; no production/customer writes.
 await b.run(`(async()=>{
 const react=await import('/node_modules/.vite/deps/react.js'),R=react.default||react;
 const {PublicInvitationEngagement}=await import('/src/features/invitation/PublicInvitationEngagement.tsx');
 window.__responseRequests=[];window.__responseError=false;
 const original=window.fetch;window.fetch=async(input,init)=>{
 const url=new URL(typeof input==='string'?input:input.url,location.origin);
 if(url.pathname.includes('/invitations/qa-126/rsvp')){
   const post=init?.method==='POST';if(post)window.__responseRequests.push(JSON.parse(init.body));
   return new Response(JSON.stringify(window.__responseError&&post?{success:false,message:'Không gửi được. Hãy thử lại.'}:{success:true,data:post?{id:'qa-response',wishStatus:'PENDING'}:[{id:'public-1',respondentName:'Khách đã duyệt',wishMessage:'Chúc hai bạn hạnh phúc!',createdAt:''}]}),{status:window.__responseError&&post?503:200,headers:{'Content-Type':'application/json'}});
 }return original(input,init);};
 window.__guestSettings={...window.__guestSettings,sharedData:{...window.__guestSettings.sharedData,activeEventId:'reception',events:[{id:'reception',title:'Tiệc cưới',date:'2027-01-01',time:'18:00',venue:'Hà Nội'}]}};
 window.__guestRoot.render(R.createElement(PublicInvitationEngagement,{settings:window.__guestSettings,iframe:{current:window.__guestFrame},ready:true,demo:false,invitationId:'qa-126',guestToken:'private-guest-token'}));
 })()`);
 await b.until('window.__guestFrame.contentDocument.querySelector(".guestbook-messages")?.innerText.includes("Khách đã duyệt")');
 await b.run(`(()=>{const d=window.__guestFrame.contentDocument,f=d.querySelector('[data-lovea-guestbook] form');const set=(el,value)=>{Object.getOwnPropertyDescriptor(el.tagName==='INPUT'?d.defaultView.HTMLInputElement.prototype:d.defaultView.HTMLTextAreaElement.prototype,'value').set.call(el,value);el.dispatchEvent(new d.defaultView.Event('input',{bubbles:true}));};set(f.querySelector('input'),'Người gửi thử');set(f.querySelector('textarea'),'Lời chúc chờ duyệt');})()`);
 await b.run(`window.__guestFrame.contentDocument.querySelector('[data-lovea-guestbook] form').requestSubmit()`);
 await b.until('window.__responseRequests.length===1');
 await b.until('window.__guestFrame.contentDocument.querySelector("[data-lovea-guestbook]").innerText.includes("sau khi được duyệt")');
 const response=await b.run(`({payload:window.__responseRequests[0],unapprovedLeaked:window.__guestFrame.contentDocument.querySelector('.guestbook-messages').innerText.includes('Lời chúc chờ duyệt')})`);
 assert.equal(response.payload.wishOnly,true);assert.equal(response.payload.attendanceStatus,'NONE');assert.equal(response.payload.guestToken,'private-guest-token');assert.equal(response.unapprovedLeaked,false);results.push(response);
 await b.run(`window.__responseError=true`);
 await b.run(`(()=>{const d=window.__guestFrame.contentDocument,t=d.querySelector('[data-lovea-guestbook] textarea');Object.getOwnPropertyDescriptor(d.defaultView.HTMLTextAreaElement.prototype,'value').set.call(t,'Lời chúc thử lại');t.dispatchEvent(new d.defaultView.Event('input',{bubbles:true}));})()`);
 await b.run(`window.__guestFrame.contentDocument.querySelector('[data-lovea-guestbook] form').requestSubmit()`);
 await b.until('!!window.__guestFrame.contentDocument.querySelector(".guestbook-error")');
 results.push(await b.run(`({failureVisible:window.__guestFrame.contentDocument.querySelector('.guestbook-error').innerText,keptText:window.__guestFrame.contentDocument.querySelector('[data-lovea-guestbook] textarea').value})`));
 console.log(JSON.stringify(results));
}finally{fs.writeFileSync(path.join(__dirname,'browser-results.json'),JSON.stringify({results,exceptions:b.exceptions},null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
