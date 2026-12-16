const assert=require('node:assert/strict');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
// All templates are available on every plan. Plan names remain valid on pricing/account pages.
(async()=>{const b=await connect();try{
 for(const width of [390,1440]){
  await b.viewport(width,1000,width===390);
  await b.navigate('/mau-thiep','!!document.querySelector("[data-card-preview]")');
  const state=await b.run(`({badges:document.querySelectorAll('.lovea-tier-badge,[data-tier-filter]').length,cards:document.querySelectorAll('[data-card-preview]').length})`);
  assert.equal(state.badges,0);assert.ok(state.cards>0);
  await b.shot('all-template-access-'+width);
 }
 assert.equal(b.exceptions.length,0,JSON.stringify(b.exceptions));
 console.log('PASS: catalog cards have no tier badges; 390/1440.');
}finally{await b.close()}})().catch(error=>{console.error(error);process.exitCode=1});
