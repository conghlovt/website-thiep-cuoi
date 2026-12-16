import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const backend=createServer((req,res)=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(req.url==='/api/v1/ping'?{healthy:true}:{success:true,data:{title:'Chí Thức - Thu Giang',description:'Sự hiện diện của bạn là niềm vinh hạnh của gia đình.',image:'/images/template-interiors/thiep-cuoi-42.webp',path:'/thiep/published-qa'}}));});
await new Promise(resolve=>backend.listen(0,'127.0.0.1',resolve));
const child=spawn(process.execPath,['tooling/servePublishedSite.mjs'],{cwd:resolve('THIEP_CUOI_ONL/fe/web'),windowsHide:true,env:{...process.env,PORT:'5287',HOST:'127.0.0.1',LOVEA_API_INTERNAL_URL:'http://127.0.0.1:'+backend.address().port,LOVEA_PUBLIC_ORIGIN:'https://cards.example'}});
try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server startup timeout')),20000);child.once('error',reject);child.stdout.on('data',chunk=>{if(chunk.toString().includes('ready')){clearTimeout(timer);resolve();}});});
 const base='http://127.0.0.1:5287',html=await(await fetch(base+'/thiep/published-qa?guestToken=private')).text();
 assert.ok(html.includes('Chí Thức - Thu Giang'));assert.ok(html.includes('https://cards.example/images/template-interiors/thiep-cuoi-42.webp'));assert.ok(!html.includes('guestToken'));
 assert.equal((await(await fetch(base+'/api/v1/ping')).json()).healthy,true);
 const image=await fetch(base+'/images/template-interiors/thiep-cuoi-42.webp');assert.equal(image.headers.get('content-type'),'image/webp');assert.ok((await image.arrayBuffer()).byteLength>1000);
 assert.equal((await fetch(base+'/tooling/servePublishedSite.mjs')).status,404);
 await writeFile('specs/127-sharing-catalog/production-server-results.json',JSON.stringify({metadataInInitialHtml:true,canonicalHasNoGuestToken:true,apiProxy:true,interiorImageServed:true,sourceNotExposed:true},null,2));
 console.log('Production HTTP checks passed');
}finally{child.kill();await new Promise(resolve=>backend.close(resolve));}
