import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HEROES,activeSkills,makePractice,command} from '../public/engine.js';
import {CHIPS} from '../public/catalog.js';
globalThis.Image=class {set src(path){this.path=path;this.onload()}};
const {iconFor,skillIcon,atlasCss,researchIcon,sampleField}=await import('../public/art.js');

function location(id,slot,w=-1){
 const css=atlasCss(...skillIcon(id,slot,w));
 const match=/var\(--art-([a-z0-9]+)\);background-size:(\d+)% (\d+)%;background-position:([.\d]+)% ([.\d]+)%/.exec(css);
 assert.ok(match,css);
 const [,sheet,width,height,x,y]=match,cols=Number(width)/100,rows=Number(height)/100;
 const col=Number(x)*(cols-1)/100,row=Number(y)*(rows-1)/100;
 assert.ok(col>=0&&col<cols&&row>=0&&row<rows);
 assert.ok(Math.abs(col-Math.round(col))<1e-6&&Math.abs(row-Math.round(row))<1e-6);
 return [sheet,Math.round(col),Math.round(row)]
}
test('18 · every scientist owns four separate addresses, independent of animation theme and filter order',()=>{
 const slots=new Set(),locations=new Set();
 for(const h of [...HEROES].reverse()){
  const row=HEROES.indexOf(h);
  for(let i=0;i<4;i++){
   const found=location(h.id,i);
   assert.deepEqual(found,[i<2?'icons':'spectra',2*(row%7)+i%2,Math.floor(row/7)]);
   slots.add(iconFor(h.id,i));locations.add(found.join('/'));
   assert.equal(sampleField(h.id,i,'rift').s.key,'QWER'[i]);
  }
 }
 assert.equal(slots.size,196);assert.equal(locations.size,196);
 assert.throws(()=>iconFor('unlisted',1),RangeError);
 assert.throws(()=>iconFor('newton',4),RangeError)
});
test('18 · every W purchase displays its own item in the shop and HUD and leaves the other three tiles intact',()=>{
 const addresses=new Set();
 for(const h of HEROES){
  const g=makePractice(h.id),p=g.players[0];
  const initial=h.skills.map((_,i)=>location(h.id,i));
  initial.forEach(v=>addresses.add(v.join('/')));
  assert.deepEqual(researchIcon(h.id,2,-1),skillIcon(h.id,1));
  for(const [i,item] of CHIPS[h.id].items.entries()){
   assert.ok(command(g,p.id,{type:'trade',slot:2,n:i,rev:p.rev}));
   assert.equal(activeSkills(p)[1].name,item.name);
   assert.equal(sampleField(h.id,1,'bridge',p.w).s.name,item.name);
   assert.deepEqual(skillIcon(p.hero,1,p.w),researchIcon(h.id,2,i));
   const tile=location(p.hero,1,p.w);
   assert.equal(tile[0],'w'+i);
   addresses.add(tile.join('/'));
   for(const k of [0,2,3])assert.deepEqual(location(p.hero,k,p.w),initial[k]);
  }
 }
 assert.equal(addresses.size,441)
});
test('18 · both pairs of base skills are delivered in 14 × 7 square WebP sheets',()=>{
 for(const filename of ['icons','spectra']){
  const asset=readFileSync(new URL('../public/assets/'+filename+'.webp',import.meta.url));
  assert.equal(asset.subarray(8,12).toString(),'WEBP');
  assert.equal(asset.subarray(12,16).toString(),'VP8 ');
  const width=asset.readUInt16LE(26)&0x3fff,height=asset.readUInt16LE(28)&0x3fff;
  assert.equal(width,2800);assert.equal(height,1400);
  assert.equal(width/14,height/7)
 }
});
