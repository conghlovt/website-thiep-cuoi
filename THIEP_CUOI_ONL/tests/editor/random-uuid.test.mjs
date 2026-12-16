import assert from 'node:assert/strict';
import test from 'node:test';
import { webcrypto } from 'node:crypto';
import { randomUuid } from '../../fe/web/src/utils/randomUuid.ts';

test('local IDs work on HTTP LAN where randomUUID is unavailable',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'crypto');
 Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues:array=>webcrypto.getRandomValues(array)}});
 try {
  const ids=Array.from({length:1000},()=>randomUuid());
  assert.equal(new Set(ids).size,1000);
  for(const id of ids)assert.match(id,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
 }finally{Object.defineProperty(globalThis,'crypto',descriptor)}
});
test('secure contexts retain the native UUID generator',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'crypto');
 const expected='963b11ea-fb7d-4fcb-91d2-d81d005c2741';
 Object.defineProperty(globalThis,'crypto',{configurable:true,value:{randomUUID:()=>expected,getRandomValues:()=>{throw Error('Unexpected fallback')}}});
 try{assert.equal(randomUuid(),expected)}finally{Object.defineProperty(globalThis,'crypto',descriptor)}
});
