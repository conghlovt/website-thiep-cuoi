const assert=require('node:assert/strict');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
(async()=>{const b=await connect();try{
  await b.navigate('/thiep-mau?templateId=cl-thiep-cuoi-8&open=true','!!document.querySelector("iframe")');
  await b.until('!!document.querySelector("iframe")?.contentDocument?.querySelector("#root-page-container")');
  await b.until('document.querySelector("iframe")?.style.opacity === "1"');
  await b.run(`(async()=>{const {triggerOpenEnvelope}=await import('/src/features/invitation/templateDomSync.ts');triggerOpenEnvelope(document.querySelector('iframe').contentDocument)})()`);
  await b.run(`document.querySelector('iframe').contentDocument.querySelector('.v5-open')?.click()`);
  await b.wait(1600);
  const excel=await b.run(`(async()=>{
    const {default:ExcelJS}=await import('/node_modules/.vite/deps/exceljs.js');
    const {readGuestFile}=await import('/src/features/lovea-editor/guestExcel.ts');
    const book=new ExcelJS.Workbook(),sheet=book.addWorksheet('Guests');sheet.addRow(['guestName','salutation']);sheet.addRow(['Nguyễn An','Anh']);
    const file=async()=>new File([await book.xlsx.writeBuffer()],'guests.xlsx');
    const rows=await readGuestFile(await file());sheet.getCell('A2').value={formula:'1+1',result:2};
    let rejected=false;try{await readGuestFile(await file())}catch{rejected=true}
    return {rows,rejected};
  })()`);
  assert.equal(excel.rows[0].guestName,'Nguyễn An');assert.equal(excel.rejected,true);
  await b.run(`(async()=>{
    const {installPublicLoveaBrand}=await import('/src/features/invitation/publicLoveaBrand.ts');
    const doc=document.querySelector('iframe').contentDocument,root=doc.querySelector('#root-page-container');
    window.__qaRemoveBrand=installPublicLoveaBrand(doc,'Thiệp cưới online Lovea');
    const footer=doc.querySelector('[data-lovea-branding]');footer.scrollIntoView({block:'end'});
    window.__qaBrandResult={count:doc.querySelectorAll('[data-lovea-branding]').length,after:root.nextElementSibling===footer,height:footer.getBoundingClientRect().height};
  })()`);
  const brand=await b.run('window.__qaBrandResult');assert.equal(brand.count,1);assert.equal(brand.after,true);assert.ok(brand.height>=40);
  assert.equal(await b.run(`(()=>{const d=document.querySelector('iframe').contentDocument,r=d.querySelector('[data-lovea-branding]').getBoundingClientRect();return r.bottom>0&&r.top<d.defaultView.innerHeight})()`),true);
  await b.shot('free-footer-cl08');
  await b.run(`window.__qaRemoveBrand()`);
  assert.equal(await b.run(`document.querySelector('iframe').contentDocument.querySelectorAll('[data-lovea-branding]').length`),0);
  await b.run(`(async()=>{
    const original=fetch;window.fetch=(input,options)=>String(input).endsWith('/exports/image')?Promise.resolve(new Response(JSON.stringify({success:true,data:{authorized:true}}),{headers:{'content-type':'application/json'}})):original(input,options);
    const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download==='lovea-thiep-cuoi.png')window.__qaImage=this.href;else click.call(this)};
    const {exportInvitationImage}=await import('/src/features/lovea-editor/editorImageExport.ts');
    window.__qaExportDone=false;exportInvitationImage('qa-invitation',document.querySelector('iframe').contentDocument).then(()=>window.__qaExportDone=true).catch(error=>{window.__qaExportError=error.message;window.__qaExportDone=true});
  })()`);
  await b.until('window.__qaExportDone',120000);
  const result=await b.run('({error:window.__qaExportError,png:window.__qaImage?.startsWith("data:image/png;base64,"),length:window.__qaImage?.length})');
  assert.equal(result.error,undefined);assert.equal(result.png,true);assert.ok(result.length>10000);
  console.log('PASS: actual .xlsx parse/formula rejection; Free footer after CL08; authorized CL08 PNG rendering (HTTP authorization mocked).');
}finally{await b.close()}})().catch(error=>{console.error(error);process.exitCode=1});
