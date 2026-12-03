import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from '../../THIEP_CUOI_ONL/frontend/node_modules/vite/dist/node/index.js';
const root=path.resolve('THIEP_CUOI_ONL/frontend');
const server=await createServer({root,configFile:false,server:{middlewareMode:true},logLevel:'error'});
try{
 const {prepareCineLovePreviewHtml}=await server.ssrLoadModule('/src/features/invitation/legacyTemplatePreparation.ts');
 const {getWeddingCoverV5}=await server.ssrLoadModule('/src/features/invitation/weddingCoverV5.ts');
 const {default:profiles}=await server.ssrLoadModule('/src/features/invitation/quartetEntryProfiles.json');
 const beforeProfile=JSON.stringify(profiles['thiep-cuoi-153']);
 assert.equal(getWeddingCoverV5('thiep-cuoi-153').secondaryPhoto.url,'/images/covers/cleaned/batch084/view-2733.svg');
 assert.equal(JSON.stringify(profiles['thiep-cuoi-153']),beforeProfile,'Cover profile must remain immutable');
 assert.equal(getWeddingCoverV5('unknown-template'),undefined);
 const replacements=JSON.parse(fs.readFileSync('specs/084-watermark-repair/replacements.json','utf8'));
 const registry=JSON.parse(fs.readFileSync(root+'/src/features/invitation/cleanedTemplateAssets.json','utf8'));
 const catalog=JSON.parse(fs.readFileSync(root+'/src/services/fullTemplateCatalog.json','utf8'));
 let media=0;
 for(const entry of catalog){
  const source=JSON.parse(fs.readFileSync(root+'/public/legacy/cinelove/config/'+entry.originalSlug+'.json','utf8'));
  const snapshot=JSON.stringify(source);
  const output=prepareCineLovePreviewHtml('<html><head></head><body><div>Wedding content unchanged</div></body></html>',entry.originalSlug,source);
  assert.equal(JSON.stringify(source),snapshot,'Archived source must not be mutated: '+entry.originalSlug);
  const serialized=JSON.parse(output.match(/id="cinelove-source-template">(.*?)<\/script>/s)[1]);
  assert.deepEqual(serialized.nodes,source.nodes);
  for(const [key,url] of Object.entries(source.media)){
   if(replacements[url]){assert.equal(serialized.media[key],replacements[url],entry.originalSlug+' '+key);media++;}
   if(!registry[url]&&!/cinelove\.me\//.test(url))assert.equal(serialized.media[key],url);
  }
  assert.ok(output.includes('Wedding content unchanged'));
 }
 assert.ok(media>0);
 console.log('PASS: 157 original sources/nodes preserved; '+media+' gallery media aliases use repaired assets.');
}finally{await server.close()}
