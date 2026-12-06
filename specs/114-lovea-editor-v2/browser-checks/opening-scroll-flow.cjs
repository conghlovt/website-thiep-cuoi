process.env.QA_ORIGIN='http://localhost:5185';
const fs=require('node:fs'),path=require('node:path');const {connect}=require('./browser.cjs');
let b;const checks=[],samples=[];const check=(name,passed,evidence)=>{checks.push({name,passed:!!passed,evidence});if(!passed)console.log('FAIL',name,JSON.stringify(evidence))};
(async()=>{try{b=await connect();await b.viewport(390,844,true);await b.navigate('/','!!document.body');
 const sources=await b.run(`(async()=>{const m=await import('/src/services/catalogData.ts');return ['thiep-cuoi-122','thiep-cuoi-66','thiep-cuoi-7'].map(slug=>m.WEDDING_TEMPLATES.find(t=>t.originalSlug===slug)).filter(Boolean)})()`);
 for(const source of sources){
  await b.navigate(source.demoUrl,`!!document.querySelector('#root-page-container')`);await b.wait(1000);
  await b.run(`(async()=>{window.__bridge=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');window.__motion=await import('/src/features/invitation/templateDomSync.ts');const a=await import('/src/features/cinelove-editor/cineLoveAutosave.ts');const catalog=await import('/src/services/catalogData.ts');const t=catalog.WEDDING_TEMPLATES.find(t=>t.originalSlug===${JSON.stringify(source.originalSlug)});const nodes=__bridge.scanCineLoveNodes(document);const settings=a.createDefaultPageSettings(t);__bridge.injectCineLoveEditorStyles(document,false,{animationPreset:'template-default'},{});__bridge.applyDesignStateToCanvas(document,{},settings,false,nodes);window.__root=__motion.getTemplateScrollRoot(document);window.__read=()=>__root.scrollTop||scrollY||document.documentElement.scrollTop||0;window.__pending=()=>{const v5=document.querySelector('[data-v5-cover]');const c=document.querySelector('[data-cl-collection-cover]');const entry=document.querySelector('[data-cl-entry-cover]');return document.documentElement.hasAttribute('data-v5-pending')||!!(v5&&!v5.hidden)||!!(c&&getComputedStyle(c).display!=='none')||!!(entry&&getComputedStyle(entry).display!=='none')};__root.scrollTop=0;window.scrollTo(0,0);__motion.startMotionDemo(document,{autoOpenEnvelope:false,delayAfterOpenMs:0,playAudio:false})})()`);
  await b.wait(500);check(`${source.code}: controller waits without opening by itself`,await b.run(`__read()<1&&__pending()`));
  await b.run(`window.__qaSamples=[];window.__qaSampler=setInterval(()=>__qaSamples.push({t:performance.now(),y:__read(),pending:__pending()}),30)`);
  const selector=await b.run(`(()=>{for(const s of ['[data-v5-cover] button','[data-cl-collection-cover] button','[data-cl-entry-cover] button','.envelope-container','.card-opening-overlay']){const e=document.querySelector(s);if(e&&e.getBoundingClientRect().height>0)return s}throw Error('No actual open control')})()`);
  await b.touch(selector);await b.until(`!__pending()`,14000);await b.wait(350);
  const series=await b.run(`__qaSamples`);samples.push({code:source.code,series});
  check(`${source.code}: no scrolling while cover is visible`,series.filter(s=>s.pending).every(s=>s.y<=1),series.filter(s=>s.pending&&s.y>1).slice(0,3));
  check(`${source.code}: scrolling begins after cover completion`,await b.run(`__read()>2`));
  await b.run(`__motion.stopMotionDemo(document);clearInterval(__qaSampler);window.__stoppedY=__read()`);await b.wait(1600);
  check(`${source.code}: stopping cancels every pending scroll controller`,await b.run(`Math.abs(__read()-__stoppedY)<1`));
  await b.shot('opening-scroll-'+source.code);
  await b.run(`__motion.restoreEnvelope(document);__root.scrollTop=0;window.scrollTo(0,0);__motion.startMotionDemo(document,{autoOpenEnvelope:false,delayAfterOpenMs:1000,playAudio:false});__motion.stopMotionDemo(document)`);await b.wait(200);
  await b.touch(selector);await b.until(`!__pending()`,14000);await b.wait(1400);
  check(`${source.code}: stopped wait never restarts after a later opening`,await b.run(`__read()<1`));
 }
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await b.navigate(sources[0].demoUrl,`!!document.querySelector('[data-v5-cover] button')`);await b.wait(500);
 await b.run(`window.__openedByKeyboard=false;document.addEventListener('cl:cover-open',()=>window.__openedByKeyboard=true);document.querySelector('[data-v5-cover] button').focus()`);
 await b.press('Enter','Enter',13);await b.until(`window.__openedByKeyboard`);
 check('Reduced-motion keyboard opening completes and moves focus into content',await b.run(`!document.documentElement.hasAttribute('data-v5-pending')&&!document.querySelector('[data-v5-cover]').contains(document.activeElement)`));
}catch(error){check('Scenario completes',false,error.message);if(b)await b.shot('opening-scroll-failure')}finally{if(b){check('No browser runtime exception',b.exceptions.length===0,b.exceptions.map(e=>e.exception?.description||e.text));await b.close()}fs.writeFileSync(path.join(__dirname,'opening-scroll-flow.json'),JSON.stringify({checks,passed:checks.filter(c=>c.passed).length,total:checks.length,samples},null,2));console.log(JSON.stringify({passed:checks.filter(c=>c.passed).length,total:checks.length}));if(checks.some(c=>!c.passed))process.exitCode=1}})();
