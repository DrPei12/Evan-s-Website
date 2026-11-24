import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';

test('every mapped globe retains its own spatial albedo with both image paths unavailable',async()=>{
 const root=new URL('../',import.meta.url);
 const data=JSON.parse(await readFile(new URL('fallback-albedos.json',root),'utf8'));
 const other=new Set(['galaxy','earth_clouds','earth_nightmap','saturn_ring_alpha']);
 const names=(await readdir(new URL('maps/',root))).map(n=>n.replace(/\.webp$/,'')).filter(n=>!other.has(n));
 assert.deepEqual(Object.keys(data).sort(),names.sort());
 assert.equal(new Set(Object.values(data)).size,names.length);
 for(const [name,encoded] of Object.entries(data)){
  const bytes=Buffer.from(encoded,'base64');
  assert.equal(bytes.length,48*24*2,name);
  const pixels=new Set();
  for(let i=0;i<bytes.length;i+=2)pixels.add(bytes.readUInt16LE(i));
  assert.ok(pixels.size>4,name+' is missing visible variation');
 }
});
