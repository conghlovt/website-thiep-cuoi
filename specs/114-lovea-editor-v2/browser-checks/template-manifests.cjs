process.env.QA_ORIGIN='http://localhost:5185';
const fs=require('node:fs'),path=require('node:path');
const {connect}=require('./browser.cjs');
const output=path.resolve(__dirname,'../../../THIEP_CUOI_ONL/shared/editor-manifests');
const results=[];let b;
(async()=>{
 b=await connect();fs.mkdirSync(output,{recursive:true});
 try{
  await b.viewport(500,900);await b.navigate('/','!!document.body');
  await b.run(`localStorage.removeItem('tc_auth_token')`);
  const templates=await b.run(`(async()=>{const m=await import('/src/services/catalogData.ts');return m.WEDDING_TEMPLATES.map(t=>({id:t.id,code:t.code,originalSlug:t.originalSlug,demoUrl:t.demoUrl}))})()`);
  for(const [index,template] of templates.entries()){
   try{
    await b.navigate(template.demoUrl,`document.querySelectorAll('[data-node-id]').length>0`);
    await b.wait(600);await b.run(`document.fonts.ready`);
    const manifest=await b.run(`(async()=>{const m=await import('/src/features/cinelove-editor/editorManifest.ts');return m.extractEditorTemplateManifest(${JSON.stringify(template)},document)})()`);
    if(!manifest.nodes.length)throw Error('No editable nodes');
    if(!/^[a-zA-Z0-9_-]+$/.test(template.id))throw Error('Invalid template identity');
    fs.writeFileSync(path.join(output,template.id+'.json'),JSON.stringify(manifest));
    results.push({templateId:template.id,code:template.code,passed:true,nodes:manifest.nodes.length,unresolved:manifest.unresolvedNodes.length,version:manifest.version});
   }catch(error){results.push({templateId:template.id,code:template.code,passed:false,error:error.message})}
   if((index+1)%10===0)console.log(`Manifest ${index+1}/${templates.length}`);
  }
 }catch(error){results.push({templateId:'setup',passed:false,error:error.message||String(error)})}finally{await b.close();fs.writeFileSync(path.join(__dirname,'template-manifests.json'),JSON.stringify({results,total:results.length,passed:results.filter(r=>r.passed).length},null,2));console.log(JSON.stringify({passed:results.filter(r=>r.passed).length,total:results.length}));if(results.some(r=>!r.passed))process.exitCode=1}
})();
