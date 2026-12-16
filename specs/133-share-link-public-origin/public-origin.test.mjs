import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {normalizePublicOrigin,isLocalShareUrl} from '../../THIEP_CUOI_ONL/fe/web/src/utils/siteOrigin.ts';
import {publicSiteUrl} from '../../THIEP_CUOI_ONL/fe/web/src/utils/publicSiteUrl.ts';
import {injectPublicSiteOrigin,invitationSharePlugin} from '../../THIEP_CUOI_ONL/fe/web/tooling/invitationSharePlugin.ts';
test('public origin accepts only an origin and identifies local/private share URLs',()=>{
 assert.equal(normalizePublicOrigin('https://wedding.example/'),'https://wedding.example');
 for(const value of ['javascript:alert(1)','https://name:pass@wedding.example','https://wedding.example/path','https://wedding.example/?x=1'])assert.equal(normalizePublicOrigin(value),null);
 for(const value of ['http://localhost:5183','http://127.0.0.1:5183','http://[::1]:5183','http://192.168.1.10','http://10.1.2.3','http://172.16.0.3'])assert.equal(isLocalShareUrl(value),true);
 assert.equal(isLocalShareUrl('https://wedding.example/thiep/couple'),false);
});
test('frontend shares and guest query paths use the runtime public origin',()=>{
 const before=globalThis.document;globalThis.document={querySelector:()=>({getAttribute:()=> 'https://wedding.example'})};
 try{assert.equal(publicSiteUrl('/thiep/couple'),'https://wedding.example/thiep/couple');assert.equal(publicSiteUrl('/thiep/couple?g=private'),'https://wedding.example/thiep/couple?g=private');}finally{if(before===undefined)delete globalThis.document;else globalThis.document=before;}
});
test('runtime origin updates existing build metadata without duplicate origin tags',()=>{
 const html='<html><head><meta name="lovea-public-origin" content="https://old.example"></head><body></body></html>';
 const next=injectPublicSiteOrigin(html,'https://wedding.example');assert.ok(next.includes('content="https://wedding.example"'));assert.equal((next.match(/lovea-public-origin/g)||[]).length,1);assert.equal(injectPublicSiteOrigin(html,'javascript:bad'),html);
});
test('crawler first response uses public origin for page and HTTPS image, strips guest query, and supports HEAD',async()=>{
 const root=await mkdtemp(join(tmpdir(),'lovea-public-origin-'));await mkdir(join(root,'dist'));const index='<html><head><title>App</title></head><body><div id="root"></div></body></html>';await writeFile(join(root,'index.html'),index);await writeFile(join(root,'dist/index.html'),index);
 const backend=createServer((_req,res)=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify({data:{title:'Published couple',description:'Wedding invitation',path:'/thiep/couple',image:'/api/v1/media/public/content'}}))});await new Promise(r=>backend.listen(0,'127.0.0.1',r));const old=process.env.LOVEA_API_INTERNAL_URL,oldOrigin=process.env.LOVEA_PUBLIC_ORIGIN;process.env.LOVEA_API_INTERNAL_URL='http://127.0.0.1:'+backend.address().port;delete process.env.LOVEA_PUBLIC_ORIGIN;
 try{let middleware;const plugin=invitationSharePlugin(root,'https://wedding.example');await plugin.configurePreviewServer.call({}, {middlewares:{use:handler=>{middleware=handler}}});const web=createServer((req,res)=>middleware(req,res,()=>{res.statusCode=404;res.end()}));await new Promise(r=>web.listen(0,'127.0.0.1',r));try{const base='http://127.0.0.1:'+web.address().port;const r=await fetch(base+'/thiep/couple?g=private');const html=await r.text();assert.equal(r.status,200);assert.ok(html.includes('property="og:image" content="https://wedding.example/api/v1/media/public/content"'));assert.ok(html.includes('property="og:image:secure_url"'));assert.ok(html.includes('property="og:url" content="https://wedding.example/thiep/couple"'));assert.ok(html.includes('name="lovea-public-origin" content="https://wedding.example"'));assert.ok(!html.includes('g=private'));assert.equal(await(await fetch(base+'/thiep/couple',{method:'HEAD'})).text(),'');}finally{await new Promise(r=>web.close(r))}}finally{if(old===undefined)delete process.env.LOVEA_API_INTERNAL_URL;else process.env.LOVEA_API_INTERNAL_URL=old;if(oldOrigin===undefined)delete process.env.LOVEA_PUBLIC_ORIGIN;else process.env.LOVEA_PUBLIC_ORIGIN=oldOrigin;await new Promise(r=>backend.close(r));await rm(root,{recursive:true,force:true})}
});
