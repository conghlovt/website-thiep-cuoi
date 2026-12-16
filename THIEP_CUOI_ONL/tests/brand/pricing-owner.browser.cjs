const assert=require('node:assert/strict');
const origin=process.env.ADMIN_QA_ORIGIN||'http://localhost:5184';
const fixtureSource=require('node:fs').readFileSync(require('node:path').join(__dirname,'fixtures/admin-workspace.ts'),'utf8');
const fixtureUrl='data:text/javascript;base64,'+Buffer.from(require('node:module').stripTypeScriptTypes(fixtureSource)).toString('base64');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
(async()=>{const b=await connect();try{
  await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`
    const original=fetch;const seed=import(${JSON.stringify(fixtureUrl)});
    window.fetch=async(input,options)=>{
      const url=String(input),reply=data=>new Response(JSON.stringify({success:true,data}),{headers:{'content-type':'application/json'}});
      if(url==='/api/v1/admin-auth/session')return reply({state:'AUTHENTICATED',user:{id:'owner-fixture',role:'OWNER',fullName:'Owner kiểm thử',email:'qa@example.test'},csrfToken:'fixture-only'});
      if(url==='/api/v1/admin/workspace'){
        const data=structuredClone((await seed).INITIAL_ADMIN_STORE);
        data.plans=['FREE','BASIC','VIP'].map((code,i)=>({...data.plans[Math.min(i,data.plans.length-1)],code,name:['Free','Basic','VIP'][i],priceVnd:[0,149000,259000][i],maxInvitations:i+1,maxGuests:i?null:20,storageDuration:['72 giờ','2 năm','Không giới hạn'][i],publicFeatures:['Tất cả mẫu thiệp'],features:{'template.all':true},version:2,active:true,displayOrder:i}));
        return reply(data);
      }
      if(url==='/api/v1/admin/packages/metrics')return reply({accountsByPlan:[{plan_code:'BASIC',accounts:2}],verifiedPurchases:[],expiringPackages:0,activeInvitations:2});
      if(url==='/api/v1/admin/packages/support-tickets')return reply([{id:'ticket-fixture',user_id:'cus-01',full_name:'Khách kiểm thử',subject:'Kiểm tra tải ảnh',body:'Nội dung yêu cầu kiểm thử',status:'OPEN',created_at:'2026-12-08T02:00:00Z'}]);
      if(url==='/api/v1/admin/packages/cus-01')return reply({name:'VIP',status:'ACTIVE',usage:{invitations:1,maxInvitations:3},history:[{id:'grant-fixture',plan_code:'VIP',status:'ACTIVE',activated_at:'2026-12-08T02:00:00Z',legacy_terms:false}]});
      return original(input,options);
    };
  `});
  for(const width of [390,1440]){
    await b.viewport(width,1000,width===390);
    for(const [route,ready] of [['/admin/plans','document.body.textContent.includes("Nội dung yêu cầu kiểm thử")'],['/admin/customers/cus-01','document.body.textContent.includes("Thời hạn và lịch sử quyền sử dụng")']]){
      await b.send('Page.navigate',{url:origin+route});await b.until('!!document.body && ('+ready+')');
      const typography=await b.run(`(async()=>{
        await document.fonts.ready;
        const vietnamese=await document.fonts.load('400 16px "Be Vietnam Pro"','Tiếng Việt Đặng');
        return {
          family:getComputedStyle(document.body).fontFamily,
          controls:[...document.querySelectorAll('button,input,select,textarea')].filter(el=>!getComputedStyle(el).fontFamily.includes('Be Vietnam Pro')).map(el=>({tag:el.tagName,text:el.textContent,family:getComputedStyle(el).fontFamily})),
          vietnamese:vietnamese.length>0&&vietnamese.every(font=>font.status==='loaded'),
          externalFonts:performance.getEntriesByType('resource').some(entry=>/fonts\\.(googleapis|gstatic)\\.com/.test(entry.name))
        };
      })()`);
      assert.ok(typography.family.includes('Be Vietnam Pro'));
      assert.deepEqual(typography.controls,[]);
      assert.equal(typography.vietnamese,true,JSON.stringify(typography));
      assert.equal(typography.externalFonts,false);
      await b.wait(150);
      const state=await b.run(`({overflow:document.documentElement.scrollWidth>innerWidth+1,text:document.body.innerText})`);
      assert.equal(state.overflow,false,route+'/'+width);
      if(route.includes('customers'))assert.ok(await b.run(`!![...document.querySelectorAll('button')].find(e=>e.textContent==='Lưu điều chỉnh'&&e.disabled)`));
      await b.shot('pricing-owner-'+(route.includes('customers')?'customer':'plans')+'-'+width);
    }
  }
  assert.equal(b.exceptions.length,0,JSON.stringify(b.exceptions));
  console.log('PASS: owner plan/metrics/support queue and customer adjustment/history; 390/1440; mocked owner session and HTTP.');
}finally{await b.close()}})().catch(error=>{console.error(error);process.exitCode=1});
