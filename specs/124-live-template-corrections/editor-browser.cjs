const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.env.QA_ORIGIN='http://127.0.0.1:5183';
(async()=>{
 const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect();
 const results=[];
 try{
  // UI-only fixture: no account, invitation, payment or upload is written to the local service.
  await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{
   const user='00000000-0000-4000-8000-000000000124';
   localStorage.setItem('tc_auth_token','qa.'+btoa(JSON.stringify({sub:user}))+'.ui-only');
   const original=window.fetch;
   window.__uiFixture={injected:true,requests:[]};
   window.fetch=async(input,init)=>{
    const url=new URL(typeof input==='string'?input:input.url,location.origin),method=init?.method||'GET';
    window.__uiFixture.requests.push(url.pathname);
    let value;
    if(url.pathname==='/api/v1/auth/me')value={id:user,email:'ui-124@example.invalid',fullName:'Preview UI QA',role:'USER',planTier:'FREE'};
    if(url.pathname==='/api/v1/account/package')value={planCode:'FREE',name:'Free',status:'ACTIVE',usage:{invitations:0,maxInvitations:1,remainingInvitations:1},limits:{maxGuests:50},features:{}};
    if(value)return new Response(JSON.stringify({success:true,data:value}),{headers:{'Content-Type':'application/json'}});
    if(url.pathname.startsWith('/api/')&&method!=='GET')return new Response(JSON.stringify({success:false,message:'UI fixture: server writes disabled.'}),{status:409,headers:{'Content-Type':'application/json'}});
    return original(input,init);
   };
  })()`});
  for(const width of [1440,768,390]){
   await b.viewport(width,1000,width===390);
   await b.navigate('/editor-template/cl-thiep-cuoi-42','!!document.querySelector(".lovea-editor-workspace iframe")');
   await b.until('!document.querySelector(".editor-load-state")',30000);
   await b.wait(400);
   if(width===390){
    const detail=await b.run(`(async()=>{
     const d=document.querySelector('.lovea-editor-workspace iframe').contentDocument,bridge=await import('/src/features/lovea-editor/loveaCanvasBridge.ts');
     const nodes=bridge.scanLoveaNodes(d),cover=nodes.find(n=>n.photoRole==='cover-couple'),other=nodes.find(n=>n.photoRole==='bride');
     const image=d.querySelector('.animated-envelope-component .letter-image'),original=image?.getAttribute('src');
     const box=cover&&bridge.getNodeElements(d,cover.nodeId).outerEl,before=box?.getAttribute('style');
     bridge.applyDesignStateToCanvas(d,{[cover.nodeId]:{nodeId:cover.nodeId,type:'photo',imageUrl:other.defaultImageUrl}},undefined,true,nodes);
     const changed=image?.getAttribute('src')!==original,geometryPreserved=box?.getAttribute('style')===before;
     bridge.applyDesignStateToCanvas(d,{},undefined,true,nodes);
     return {nodes:nodes.filter(n=>n.photoRole),coverSync:{changed,geometryPreserved,undo:image?.getAttribute('src')===original}};
    })()`);
    fs.writeFileSync(path.join(__dirname,'photo-role-evidence.json'),JSON.stringify(detail,null,2));
    assert.deepEqual(detail.coverSync,{changed:true,geometryPreserved:true,undo:true});
   }
   const measure=await b.run(`(()=>{const r=document.querySelector('.lovea-editor-workspace'),n=document.querySelector('.editor-mobile-tools'),f=document.querySelector('.lovea-editor-workspace iframe');return {width:innerWidth,scroll:document.documentElement.scrollWidth,nav:n&&getComputedStyle(n).display,frame:f?.getBoundingClientRect().width}})()`);
   assert.ok(measure.frame>0);assert.ok(measure.scroll<=width+1,JSON.stringify(measure));results.push(measure);
   const shot=async name=>{const r=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(path.join(__dirname,name+'.png'),Buffer.from(r.data,'base64'));};
   await shot('editor-'+width);
   if(width===390){
    assert.equal(measure.nav,'flex');
    for(const label of ['Sửa chữ','Thay ảnh','Hồ sơ cưới','Cài đặt']){
     await b.run(`Array.from(document.querySelectorAll('.editor-mobile-tools button')).find(b=>b.textContent===${JSON.stringify(label)}).click()`);
     await b.until('!!document.querySelector(".editor-panel-compact[open]")');
     const rect=await b.run(`(()=>{const d=document.querySelector('.editor-panel-compact[open]'),r=d.getBoundingClientRect();return {top:r.top,bottom:r.bottom,width:r.width,height:r.height,title:d.innerText.slice(0,160)}})()`);
     assert.ok(Math.abs(rect.bottom-1000)<2,JSON.stringify(rect));assert.equal(rect.width,width);
     results.push({label,...rect});await shot('editor-sheet-'+label.replaceAll(' ','-'));
     await b.run('document.querySelector(".editor-panel-compact[open] .editor-panel-heading button").click()');
     await b.until('!document.querySelector(".editor-panel-compact[open]")');
    }
   }
  }
  console.log(JSON.stringify(results));
 }catch(e){console.log(await b.run('({url:location.href,fixture:window.__uiFixture,hasToken:!!localStorage.getItem("tc_auth_token"),text:document.body.innerText.slice(0,1000)})'));throw e;}finally{fs.writeFileSync(path.join(__dirname,'editor-browser-results.json'),JSON.stringify({fixture:'UI only; auth/package mocked; API writes disabled',results,exceptions:b.exceptions},null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
