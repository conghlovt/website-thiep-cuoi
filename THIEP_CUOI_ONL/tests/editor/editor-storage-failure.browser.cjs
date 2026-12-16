const assert=require('node:assert/strict');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
(async()=>{const b=await connect();try{
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.removeItem('tc_auth_token');const set=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key.startsWith('lovea_editor_pages_v2:'))throw new DOMException('QA full storage','QuotaExceededError');return set.call(this,key,value)};`});
 await b.viewport(1440,1000);
 await b.send('Page.navigate',{url:'http://localhost:5183/editor-template/cl-thiep-cuoi-104'});
 await b.until(`document.querySelector('iframe')?.style.opacity==='1'`,18000);
 const result=await b.run(`({path:location.pathname,text:document.body.innerText})`);
 assert.equal(result.path,'/editor-template/cl-thiep-cuoi-104');
 assert.doesNotMatch(result.text,/Chưa mở được bản nháp/);
 assert.match(result.text,/Không thể lưu nháp trên thiết bị/);
 assert.equal(b.exceptions.length,0,JSON.stringify(b.exceptions));
 await b.shot('editor-storage-failure');
 console.log('PASS: blocked local draft writes preserve the open editor and show storage error, without redirecting to a missing draft or login.');
}finally{await b.close()}})().catch(error=>{console.error(error);process.exitCode=1});
