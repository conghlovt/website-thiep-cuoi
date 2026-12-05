const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {connect}=require('./browser.cjs');
const report={checks:[],viewports:[],screenshots:[],geometry:[],networkFailures:[]};
const check=(name,value)=>{assert(value,name);report.checks.push(name)};
(async()=>{
 const b=await connect();
 const click=async selector=>{
  await b.run(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e.closest('.lovea-header'))e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})})()`);await b.wait(40);
  const p=await b.run(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await b.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});
 };
 const shot=async name=>{await b.shot(name);report.screenshots.push('evidence/'+name+'.png')};
 const readyImages=()=>b.run(`Promise.all([...document.querySelectorAll('.catalog-cinema-intro img')].map(i=>i.decode().catch(()=>{})))`);
 const count=()=>b.run(`Number(document.querySelector('.catalog-cinema-count strong').textContent)`);
 const select=async(label,value)=>{await b.run(`(()=>{const e=document.querySelector('select[aria-label="${label}"]');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await b.until(`document.querySelector('select[aria-label="${label}"]').value===${JSON.stringify(value)}&&new URLSearchParams(location.search).get('${label==='Màu sắc'?'color':'effect'}')===${JSON.stringify(value)}`);await b.wait(50)};
 const query=async text=>{
  await click('#lovea-template-query');await b.run(`document.querySelector('#lovea-template-query').select()`);await b.send('Input.insertText',{text});await b.press('Enter','Enter',13);
  await b.until(`new URLSearchParams(location.search).get('q')===${JSON.stringify(text)}&&document.querySelector('.lovea-catalog').getAttribute('aria-label')===${JSON.stringify('Kết quả mẫu thiệp cho '+text)}`);
 };
 try{
  await b.send('Network.enable');b.on('Network.responseReceived',e=>{if(e.response.status>=400&&/catalog-cinema|fonts\/catalog/.test(e.response.url))report.networkFailures.push({url:e.response.url,status:e.response.status})});
  await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`window.__metrics={lcp:0,cls:0,events:[]};new PerformanceObserver(l=>{for(const e of l.getEntries())window.__metrics.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.interactionId)window.__metrics.events.push(e.duration)}).observe({type:'event',buffered:true,durationThreshold:16});`});
  for(const [width,height] of (process.env.QA_FAST?[]:[[1728,864],[1440,900],[1280,800],[820,1100],[390,1200],[360,1100]])){
   const mobile=width<901;await b.send('Emulation.setTouchEmulationEnabled',{enabled:mobile});await b.viewport(width,height,mobile);await b.navigate('/mau-thiep');await readyImages();await b.wait(900);
   const data=await b.run(`(()=>{const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}};const nav=document.querySelector('.catalog-cinema-categories');return{width:innerWidth,bodyWidth:document.documentElement.scrollWidth,h1:[...document.querySelectorAll('h1')].map(e=>e.textContent),hero:box('#lovea-catalog-hero'),search:box('.catalog-cinema-search'),categories:box('.catalog-cinema-categories'),filters:box('.catalog-cinema-filters'),header:box('.lovea-header'),categoryCount:nav.querySelectorAll('button').length,categoryOverflow:nav.scrollWidth>nav.clientWidth,categoryWrap:getComputedStyle(nav).flexWrap,images:[...document.querySelectorAll('.catalog-cinema-intro img')].map(i=>({source:i.currentSrc,loaded:i.naturalWidth>0})),metrics:window.__metrics}})()`);
   report.viewports.push({viewport:[width,height],...data});
   check(`${width}px no body horizontal overflow`,data.bodyWidth<=width+1);
   check(`${width}px one exact HTML heading and eight categories`,data.h1.length===1&&data.h1[0]==='Khám phá mẫu thiệp cưới online'&&data.categoryCount===8);
   check(`${width}px all graphic assets decoded`,data.images.every(i=>i.loaded));
   check(`${width}px measured local LCP and CLS meet targets`,data.metrics.lcp>0&&data.metrics.lcp<=2500&&data.metrics.cls<=.1);
   if(width<901)check(`${width}px horizontal category rail without wrapping`,data.categoryOverflow&&data.categoryWrap==='nowrap');
   if(width===1728)check('Reference desktop region positions',Math.abs(data.header.h-80)<=1&&Math.abs(data.hero.h-620)<=1&&Math.abs(data.categories.y-620)<=1&&Math.abs(data.filters.y-742)<=1);
   await shot('catalog-'+width);
  }
  await b.send('Emulation.setTouchEmulationEnabled',{enabled:false});await b.viewport(1440,1000);await b.navigate('/mau-thiep');
  const headerHeight=await b.run(`document.querySelector('.lovea-header').getBoundingClientRect().height`);
  const metadata=await b.run(`(async()=>{const m=await import('/src/services/catalogService.ts');return m.getAllTemplates().filter(t=>t.eventType==='WEDDING').map(t=>({id:t.id,name:t.name,slug:t.originalSlug,style:t.styleCategory,color:t.colorTag,effect:t.openingEffectType,usage:t.usageCount}))})()`);
  check('Real count matches wedding catalog',await count()===metadata.length);
  await b.run('window.__navigationProbe=12345');await query('cl 07');check('Code aliases search correct real template',await count()===1&&await b.run(`document.querySelector('[data-card-preview]').dataset.templateId.includes('thiep-cuoi-7')`));
  check('Search keeps input focus and does not reload page',await b.run(`document.activeElement.id==='lovea-template-query'&&window.__navigationProbe===12345`));
  await click('.catalog-search-clear');await b.until(`!new URLSearchParams(location.search).has('q')&&Number(document.querySelector('.catalog-cinema-count strong').textContent)===${metadata.length}`);check('Clear restores count and typing focus',await count()===metadata.length&&await b.run(`document.activeElement.id==='lovea-template-query'&&document.activeElement.value===''`));
  await query('lang man');const plainCount=await count();await query('Lãng mạn');report.searchComparison={plainCount,accentCount:await count()};check('Accent-insensitive style search',plainCount>0&&await count()===plainCount);await click('.catalog-search-clear');
  await query('cl 07');await click('.lovea-header-create');await b.until(`location.search===''&&document.querySelector('#lovea-template-query').value===''`);
  await b.run('history.back()');await b.until(`new URLSearchParams(location.search).get('q')==='cl 07'&&document.querySelector('#lovea-template-query').value==='cl 07'&&Number(document.querySelector('.catalog-cinema-count strong').textContent)===1`);
  await b.run('history.forward()');await b.until(`location.search===''&&document.querySelector('#lovea-template-query').value===''&&Number(document.querySelector('.catalog-cinema-count strong').textContent)===${metadata.length}`);check('Query history cannot revive an old input draft',true);
  await b.navigate('/mau-thiep?page=3');await click('.catalog-cinema-quick button');await b.until(`new URLSearchParams(location.search).get('style')==='ROMANTIC'&&document.querySelector('.catalog-cinema-quick button').getAttribute('aria-pressed')==='true'`);
  const romantic=metadata.filter(t=>t.style==='ROMANTIC');check('Quick chip selects real category and resets page',await count()===romantic.length&&await b.run(`!new URLSearchParams(location.search).has('page')&&document.querySelector('.catalog-cinema-quick button').getAttribute('aria-pressed')==='true'`));
  const grouping=new Map();for(const t of romantic){const k=t.color+'|'+t.effect;grouping.set(k,[...(grouping.get(k)||[]),t])}const combo=[...grouping.values()].sort((a,b)=>b.length-a.length)[0];
  await select('Màu sắc',combo[0].color);await select('Hiệu ứng',combo[0].effect);await b.until(`Number(document.querySelector('.catalog-cinema-count strong').textContent)===${combo.length}`);check('Combined metadata filters and URL agree',await count()===combo.length&&await b.run(`new URLSearchParams(location.search).get('style')==='ROMANTIC'&&new URLSearchParams(location.search).get('color')===${JSON.stringify(combo[0].color)}`));
  const otherColor=metadata.find(t=>t.color!==combo[0].color).color;
  await b.run(`(()=>{const c=document.querySelector('select[aria-label="Màu sắc"]');c.value=${JSON.stringify(otherColor)};c.dispatchEvent(new Event('change',{bubbles:true}));const s=document.querySelector('select[aria-label="Sắp xếp"]');s.value='new';s.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  await b.until(`new URLSearchParams(location.search).get('color')===${JSON.stringify(otherColor)}&&new URLSearchParams(location.search).get('sort')==='new'`);check('Rapid native changes preserve the preceding filter',true);await select('Màu sắc',combo[0].color);await b.until(`Number(document.querySelector('.catalog-cinema-count strong').textContent)===${combo.length}`);
  await click('select[aria-label="Sắp xếp"]');await b.press('End','End',35);await b.press('Enter','Enter',13);await b.until(`new URLSearchParams(location.search).get('sort')==='name'`);
  const expectedName=combo.map(t=>t.name).sort((a,b)=>a.localeCompare(b,'vi'))[0];await b.until(`document.querySelector('.lovea-catalog-card h2').textContent===${JSON.stringify(expectedName)}`);check('Native sorting select works with keyboard',true);
  await query('zzzz-no-template');await b.until(`!!document.querySelector('.lovea-empty')`);check('Empty state retains valid filters',await count()===0&&await b.run(`new URLSearchParams(location.search).get('color')===${JSON.stringify(combo[0].color)}`));
  await click('.lovea-empty button');await b.until(`location.search===''&&Number(document.querySelector('.catalog-cinema-count strong').textContent)===${metadata.length}`);check('Reset restores actual data and clears draft',await count()===metadata.length&&await b.run(`document.querySelector('#lovea-template-query').value===''`));
  await click('.lovea-pagination button[aria-label="Trang sau"]');await b.until(`new URLSearchParams(location.search).get('page')==='2'&&document.querySelector('.lovea-pagination [aria-current="page"]').textContent==='2'`);await b.run('history.back()');await b.until(`!new URLSearchParams(location.search).has('page')&&document.querySelector('.lovea-pagination [aria-current="page"]').textContent==='1'`);await b.wait(250);check('Pagination and browser back restore URL state',true);
  await b.leave();await b.run(`document.querySelector('[data-card-preview]').scrollIntoView({block:'center',behavior:'instant'})`);await b.wait(250);
  const before=await b.run(`(()=>{const c=document.querySelector('[data-card-preview]'),r=c.getBoundingClientRect(),b=c.querySelector('.lovea-tier-badge').getBoundingClientRect();return[r.x,r.y,r.width,r.height,b.x,b.y,b.width,b.height]})()`);
  await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:before[0]+before[2]/2,y:before[1]+80});await b.until(`!!document.querySelector('.card-interior-viewport[data-ready="true"]')`);
  const transform=await b.run(`document.querySelector('.card-interior-strip-track').style.transform`);await b.wait(300);
  const after=await b.run(`(()=>{const c=document.querySelector('[data-card-preview]'),r=c.getBoundingClientRect(),b=c.querySelector('.lovea-tier-badge').getBoundingClientRect();return[r.x,r.y,r.width,r.height,b.x,b.y,b.width,b.height]})()`);
  const delta=Math.max(...before.map((n,i)=>Math.abs(n-after[i])));report.geometry.push({name:'Existing card/badge geometry',delta,before,after});
  check('Instant card scroll retained with fixed frame/badge',delta<=1&&await b.run(`document.querySelector('.card-interior-strip-track').style.transform!==${JSON.stringify(transform)}&&document.querySelectorAll('.card-interior-viewport').length===1&&!document.querySelector('[data-card-preview-frame]')`));
  check('Scrolled header height remains constant',await b.run(`document.querySelector('.lovea-header').dataset.scrolled==='true'&&document.querySelector('.lovea-header').getBoundingClientRect().height===${headerHeight}`));
  await click('.card-preview-information');await b.until(`!!document.querySelector('[role=dialog]')`);check('Existing detail callback opens modal',await b.run(`document.querySelector('[role=dialog]').getAttribute('aria-label').includes('Chi')`));await b.press('Escape','Escape',27);await b.until(`!document.querySelector('[role=dialog]')`);
  report.interactionEventsMs=await b.run('window.__metrics.events');
  await b.leave();await b.wait(240);await b.hover('[data-card-preview]');await b.until(`!!document.querySelector('.card-interior-viewport[data-ready="true"]')`);await click('.card-preview-selection button');await b.until(`location.pathname.startsWith('/editor-template/')`);check('Use-template callback retains editor destination',true);
  await b.navigate('/mau-thiep');await click('.lovea-header-create');await b.until(`scrollY>100`);check('Create action reaches template choice',await b.run(`location.pathname==='/mau-thiep'`));
  await click('.lovea-header .lovea-account');await b.until(`location.pathname==='/dang-nhap'&&!!document.querySelector('input[type=email]')`);check('Login destination intact',true);
  await b.viewport(390,1200,true);await b.send('Emulation.setTouchEmulationEnabled',{enabled:true});await b.navigate('/mau-thiep');await readyImages();await b.wait(300);
  check('Phone controls meet44px target minimum',await b.run(`[...document.querySelectorAll('.catalog-cinema-copy button,.catalog-cinema-categories button,.catalog-cinema-filters select,.lovea-menu-button,.lovea-header-create')].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5})`));
  const pan=await b.run(`(()=>{const e=document.querySelector('.catalog-cinema-categories');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return{x:r.x+r.width*.8,y:r.y+r.height*.5}})()`);
  await b.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pan]});for(const d of [30,75,130]){await b.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pan.x-d,y:pan.y}]});await b.wait(20)}await b.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  check('Phone category rail pans without body overflow/navigation',await b.run(`document.querySelector('.catalog-cinema-categories').scrollLeft>30&&location.search===''&&document.documentElement.scrollWidth<=innerWidth`));
  await click('.lovea-menu-button');await b.until(`!!document.querySelector('#lovea-mobile-menu')`);await b.press('Escape','Escape',27);check('Mobile menu Escape returns focus',await b.run(`!document.querySelector('#lovea-mobile-menu')&&document.activeElement.classList.contains('lovea-menu-button')`));
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await b.navigate('/mau-thiep');await b.wait(200);
  check('Reduced motion disables decorative travel/loops',await b.run(`document.querySelector('.catalog-cinema-intro').dataset.cinemaMotion==='paused'&&getComputedStyle(document.querySelector('.catalog-cinema-light')).animationName==='none'&&document.querySelector('.catalog-cinema-intro').getAnimations({subtree:true}).filter(a=>a.playState==='running').length===0`));await shot('catalog-reduced');
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await b.send('Emulation.setTouchEmulationEnabled',{enabled:false});await b.viewport(1440,1000);await b.navigate('/mau-thiep');await b.wait(300);
  await b.run(`scrollTo({top:document.getElementById('lovea-catalog-results').offsetTop+600,behavior:'instant'})`);await b.until(`document.querySelector('.catalog-cinema-intro').dataset.cinemaMotion==='paused'`);check('Hero effects pause offscreen',true);
  await b.run(`scrollTo({top:0,behavior:'instant'})`);await b.until(`document.querySelector('.catalog-cinema-intro').dataset.cinemaMotion==='running'`);
  const other=await b.send('Target.createTarget',{url:'about:blank',background:false});await b.send('Target.activateTarget',{targetId:other.targetId});await b.until('document.hidden');check('Hero pauses in actual hidden tab',await b.run(`document.querySelector('.catalog-cinema-intro').dataset.cinemaMotion==='paused'`));await b.send('Target.closeTarget',{targetId:other.targetId});await b.send('Target.activateTarget',{targetId:b.tabId});await b.until('!document.hidden');
  await b.navigate('/');await b.wait(900);check('Home retains original header and no catalog styling',await b.run(`!document.querySelector('.lovea-catalog-header,.catalog-cinema-intro')&&document.querySelector('.lovea-header-inner').getBoundingClientRect().height===76`));await shot('home-after');
  await b.navigate('/mau-thiep/cinelove');check('Collection route retains its existing presentation',await b.run(`!document.querySelector('.lovea-catalog-header,.catalog-cinema-intro')`));
  check('No new image/font HTTP errors',report.networkFailures.length===0);check('No browser JavaScript exceptions',b.exceptions.length===0);report.status='passed';
 }finally{
  report.exceptions=b.exceptions;
  if(report.status!=='passed'){report.failure=await b.run(`({url:location.href,active:document.activeElement?.outerHTML.slice(0,220),count:document.querySelector('.catalog-cinema-count')?.textContent})`);await shot('catalog-failure')}
  fs.writeFileSync(path.join(__dirname,'verification.json'),JSON.stringify(report,null,2));await b.close();
 }
 console.log(JSON.stringify({status:report.status,checks:report.checks.length,viewports:report.viewports.length,exceptions:report.exceptions.length}));
})().catch(e=>{console.error(e);process.exitCode=1});
