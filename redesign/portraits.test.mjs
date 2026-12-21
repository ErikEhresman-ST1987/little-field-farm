import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {RESIDENTS} from './model.mjs';
import {portrait} from './art.mjs';
// Hash of each approved SVG from the canonical gallery after removing placement attributes
// and normalizing instance IDs. Exact-match safeguard against unapproved artwork drift.
const approved={
 "juliette": "b9a5fa85b77e2d0a11a716077f8c07414ce19cd6bc002f58efebc2b2b9d8e158",
 "andy": "2c202547add8974eb254aa0fa3a27faf5f626db8ce9fcbb9659577d8ad095b36",
 "keiko": "bb7c02744ea4c0679999080e8be20099a6414c89b60d0cb382425cdad79575b8",
 "felix": "81b3dcd46ab197f340f588840ebb9401aefbf4b7408412d4609f330643330471",
 "gramps": "aeb8e156d865f75c9d78d616c7708d4c122abc82f929e35b3117c38b3446c8eb"
};
const normalize=(svg,id)=>svg.replace(new RegExp('lf-portrait-'+id+'-[0-9]+','g'),'__PORTRAIT__');
test('every resident portrait exactly matches approved artwork',()=>{
 assert.deepEqual(Object.keys(RESIDENTS).sort(),Object.keys(approved).sort());
 for(const [id,hash] of Object.entries(approved)){
  const svg=portrait(id);
  assert.ok(svg.includes('viewBox="0 0 160 160"')&&svg.includes('aria-hidden="true"'));
  assert.equal(createHash('sha256').update(normalize(svg,id)).digest('hex'),hash,id);
 }
 assert.throws(()=>portrait('unknown'),RangeError);
});
test('duplicate portraits have independent paint and clip definitions',()=>{
 const all=new Set();
 for(const id of [...Object.keys(approved),...Object.keys(approved)]){
  const svg=portrait(id);
  const definitions=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const references=[...svg.matchAll(/url\(#([^)]+)\)/g)].map(m=>m[1]);
  assert.equal(definitions.length,3);
  assert.ok(references.length>=4);
  for(const ref of references)assert.ok(definitions.includes(ref),ref);
  for(const def of definitions){assert.ok(!all.has(def),def);all.add(def);}
  assert.ok(!svg.includes('__PORTRAIT__'));
 }
 assert.equal(all.size,30);
});
