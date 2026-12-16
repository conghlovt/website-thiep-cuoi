import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

test('renamed asset folders remain compatible with saved CL URLs and preserve template identities',async()=>{
 const source=await readFile(new URL('../src/utils/loveaAssetPath.ts',import.meta.url),'utf8');
 const code=stripTypeScriptTypes(source,{mode:'strip'});
 const {canonicalLoveaAssetPath:resolve}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
 assert.equal(resolve('/images/covers/v5/L08/photo.png'),'/images/covers/v5/L08/photo.png');
 assert.equal(resolve('/images/entry-covers/L20/background.webp?x=1'),'/images/entry-covers/L20/background.webp?x=1');
 assert.equal(resolve('/images/repairs/l08/hero-face-v2.png'),'/images/repairs/l08/hero-face-v2.png');
 assert.equal(resolve('/images/covers/v5/L08/photo.png'),'/images/covers/v5/L08/photo.png');
 assert.equal(resolve('/editor-template/cl-thiep-cuoi-8'),'/editor-template/cl-thiep-cuoi-8');
 assert.equal(resolve('/templates/lovea/thiep-cuoi-8/preview.html'),'/templates/lovea/thiep-cuoi-8/preview.html');
});
