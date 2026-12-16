import {test} from 'node:test';
import assert from 'node:assert/strict';
import {injectInvitationMetadata, invitationSharePlugin} from '../../THIEP_CUOI_ONL/fe/web/tooling/invitationSharePlugin.ts';
import {createServer} from 'node:http';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('first HTML response contains escaped published metadata, absolute image and undecorated canonical URL',()=>{
 const html=injectInvitationMetadata('<html><head><title>Default</title><meta property="og:title" content="Default"></head><body><div id="root"></div></body></html>',{title:'Chí Thức - Thu Giang <script>',description:'Bạn & gia đình "trân trọng"',image:'/api/v1/media/00000000-0000-4000-8000-000000000127/content',path:'/thiep/chi-thuc-thu-giang'},'https://lovea.example');
 assert.ok(html.includes('Chí Thức - Thu Giang &lt;script&gt;'));assert.ok(html.includes('Bạn &amp; gia đình &quot;trân trọng&quot;'));
 assert.ok(html.includes('https://lovea.example/api/v1/media/'));assert.ok(html.includes('summary_large_image'));assert.equal((html.match(/property="og:title"/g)||[]).length,1);assert.ok(html.includes('<div id="root"></div>'));
});
test('development and built preview serve metadata to crawlers without JavaScript and preserve missing invitation status',async()=>{
 const root=await mkdtemp(join(tmpdir(),'lovea-share-html-'));
 const source='<html><head><title>Default</title></head><body><div id="root"></div></body></html>';
 await mkdir(join(root,'dist'));await writeFile(join(root,'index.html'),source);await writeFile(join(root,'dist/index.html'),source);
 const backend=createServer((req,res)=>{res.setHeader('Content-Type','application/json');if(req.url.includes('/missing/')){res.statusCode=404;res.end('{}');}else res.end(JSON.stringify({data:{title:'Published couple',description:'Published invitation',image:'/images/couple.jpg',path:'/thiep/published'}}));});
 await new Promise(resolve=>backend.listen(0,'127.0.0.1',resolve));const previous=process.env.LOVEA_API_INTERNAL_URL;
 process.env.LOVEA_API_INTERNAL_URL='http://127.0.0.1:'+backend.address().port;
 try{for(const built of [false,true]){
  let middleware;const plugin=invitationSharePlugin(root),serverContext={middlewares:{use:handler=>{middleware=handler;}},transformIndexHtml:async(_url,html)=>html};
  await (built?plugin.configurePreviewServer:plugin.configureServer).call({},serverContext);
  const frontend=createServer((req,res)=>middleware(req,res,()=>{res.statusCode=404;res.end();}));await new Promise(resolve=>frontend.listen(0,'127.0.0.1',resolve));
  try{const base='http://127.0.0.1:'+frontend.address().port;
   const response=await fetch(base+'/thiep/published?guestToken=private');const html=await response.text();assert.equal(response.status,200);assert.ok(html.includes('property="og:title" content="Published couple"'));assert.ok(html.includes('summary_large_image'));assert.ok(!html.includes('guestToken'));
   assert.equal((await fetch(base+'/thiep/missing')).status,404);assert.equal(await(await fetch(base+'/thiep/published',{method:'HEAD'})).text(),'');
  }finally{await new Promise(resolve=>frontend.close(resolve));}
 }}finally{if(previous===undefined)delete process.env.LOVEA_API_INTERNAL_URL;else process.env.LOVEA_API_INTERNAL_URL=previous;await new Promise(resolve=>backend.close(resolve));await rm(root,{recursive:true,force:true});}
});
