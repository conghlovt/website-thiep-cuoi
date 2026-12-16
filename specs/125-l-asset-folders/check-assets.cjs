const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../THIEP_CUOI_ONL/fe/web/public');
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]);
(async()=>{
 const files=['images/covers/v5','images/entry-covers','images/repairs'].flatMap(dir=>walk(path.join(root,dir))).filter(file=>/(?:^|[\\/])l\d+(?:[\\/])/i.test(file)&&!file.endsWith('.json'));
 const failures=[];let checked=0;
 for(let start=0;start<files.length;start+=12)await Promise.all(files.slice(start,start+12).map(async file=>{
  const url='/'+path.relative(root,file).replaceAll('\\','/');
  try{const response=await fetch('http://localhost:5183'+url);const bytes=Buffer.from(await response.arrayBuffer());assert.equal(response.status,200);assert.deepEqual(bytes,fs.readFileSync(file));checked++;}
  catch(error){failures.push({url,error:error.message.slice(0,180)})}
 }));
 const aliases=[];
 for(const url of ['/images/covers/v5/CL08/preview.jpg','/images/entry-covers/CL20/background.webp','/images/repairs/cl08/hero-face-v2.png']){
  const response=await fetch('http://localhost:5183'+url,{redirect:'manual'});aliases.push({url,status:response.status,location:response.headers.get('location')});assert.equal(response.status,302);
 }
 const result={files:files.length,checked,failures,aliases};fs.writeFileSync(path.join(__dirname,'asset-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
