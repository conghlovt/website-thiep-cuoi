const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const base='http://localhost:5183';
 const catalog=await(await fetch(base+'/api/v1/templates?size=50')).json();
 assert.equal(catalog.data.items.some(template=>'tier' in template),false);
 const admin=await(await fetch(base+'/api/v1/templates/admin-catalog')).json();
 assert.equal(admin.data.some(template=>'tier' in template||'tier' in(template.config||{})),false);
 const guest=await fetch(base+'/api/v1/account/saved-templates');assert.equal(guest.status,401);
 const pricing=await(await fetch(base+'/api/v1/pricing-plans')).json();
 const plans=pricing.data.map(plan=>({code:plan.code,priceVnd:plan.priceVnd}));
 const result={catalogTotal:catalog.data.totalElements,adminCatalogTotal:admin.data.length,templateTiersAbsent:true,guestBookmarks:guest.status,plans};
 fs.writeFileSync(path.join(__dirname,'http-results.json'),JSON.stringify(result,null,2));console.log(result);
})().catch(e=>{console.error(e);process.exitCode=1});
