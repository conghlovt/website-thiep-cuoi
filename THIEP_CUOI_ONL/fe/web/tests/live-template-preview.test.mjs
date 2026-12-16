import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

async function load(relative) {
 const source=await readFile(new URL(relative,import.meta.url),'utf8');
 const code=stripTypeScriptTypes(source,{mode:'strip'});
 return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}
test('opening must complete before preview; paused lease resumes and switching revokes old owner',async()=>{
 const {createCardPreviewCoordinator}=await load('../src/components/common/card-preview/cardPreviewCoordinator.ts');
 const c=createCardPreviewCoordinator();c.register('a');c.register('b');
 c.request('a');assert.equal(c.phase('a'),'LOADING');
 c.transition('a','PREVIEWING');assert.equal(c.phase('a'),'LOADING');
 c.transition('a','OPENING');c.transition('a','PREVIEWING');assert.equal(c.phase('a'),'OPENING');
 c.transition('a','OPENED');c.transition('a','PREVIEWING');assert.equal(c.phase('a'),'PREVIEWING');
 c.pause('a');assert.equal(c.phase('a'),'PAUSED');c.request('a');assert.equal(c.phase('a'),'PREVIEWING');
 c.request('b');assert.equal(c.phase('a'),'CLOSED');assert.equal(c.phase('b'),'LOADING');
 c.transition('a','OPENED');assert.equal(c.phase('b'),'LOADING');
 c.transition('b','ERROR');c.request('b');assert.equal(c.phase('b'),'LOADING');
 c.stopAll();assert.equal(c.phase('b'),'CLOSED');c.dispose('b');c.request('b');assert.equal(c.phase('b'),'CLOSED');
});
test('quick replacement accepts explicit wedding roles and reviewed cover ids, rejects decorations/unknowns',async()=>{
 const {weddingPhotoRole,isQuickWeddingPhoto}=await load('../src/features/lovea-editor/weddingPhotoRoles.ts');
 assert.equal(weddingPhotoRole('cover',undefined,['cover']),'cover-couple');
 assert.equal(weddingPhotoRole('cover','decoration',['cover']),'decoration');
 assert.equal(weddingPhotoRole('other','wedding-album'),'wedding-album');
 assert.equal(weddingPhotoRole('other',undefined),'unknown');
 assert.equal(isQuickWeddingPhoto({type:'photo',photoRole:'unknown'}),false);
 assert.equal(isQuickWeddingPhoto({type:'photo',photoRole:'decoration'}),false);
 assert.equal(isQuickWeddingPhoto({type:'photo',photoRole:'couple'}),true);
});
