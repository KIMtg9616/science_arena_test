import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeGame,makePractice,HEROES,command,cast,canShop,tick,STEP,teamView,snapshot,PLAYFIELDS} from '../public/engine.js';
import {RoomSession} from '../src/room.js';
import {motionPose,MOTION} from '../public/people.js';
import {SR,gateSamples} from '../public/audio.js';
import {portalLayer,SCHOOLS} from '../public/recall.js';
import {CHIPS} from '../public/catalog.js';
globalThis.Image=class { set src(p){this.url=p;this.onload()} };
const {researchIcon,atlasCss,SPRITES,schoolFor}=await import('../public/art.js');

function arena(id,hero='newton',team=0){
 const g=makeGame([{id:'me',hero,team,name:'연구원'}],9,id);
 g.players=g.players.filter(p=>!p.bot);g.pickups=[];g.beasts=[];g.nextWave=Infinity;
 const p=g.players[0];Object.assign(p,{x:g.field.w/2,y:g.field.h/2,level:6,energy:160});
 return {g,p,send:(type,data={})=>command(g,p.id,{type,...data})};
}
for(const [id,seconds] of Object.entries({bridge:2,grove:4,rift:6})){
 test('16 · '+id+' finishes exactly after '+seconds+' seconds on both teams for all schools',()=>{
  for(const [i,hero] of ['tesla','mendeleev','darwin','wegener'].entries())for(const team of [0,1]){
   const {g,p,send}=arena(id,hero,team);
   assert.equal(g.field.recallSeconds,seconds);
   g.time=18.7;const origin=[p.x,p.y];
   assert.equal(send('recall'),true);assert.equal(send('recall'),false);
   assert.equal(teamView(g,team).players[0].recall,18.7+seconds);
   for(let j=1;j<seconds/STEP;j++)tick(g);
   assert.deepEqual([p.x,p.y],origin);assert.equal(canShop(g,p),false);
   tick(g);assert.equal(p.recall,0);assert.ok(canShop(g,p));
   assert.deepEqual(g.fx.filter(f=>f.source===p.id).map(f=>f.kind),['departure','arrival']);
   assert.equal(send('recall'),false);assert.equal(schoolFor(hero),Object.values(SCHOOLS)[i])
  }
 });
 test('16 · '+id+' can cancel, restart and interrupt a recall during its final tick',()=>{
  const {g,p,send}=arena(id,'curie');
  for(const cmd of ['stop','move','cast']){
   assert.ok(send('recall'));
   for(let j=1;j<seconds/STEP;j++)tick(g);
   assert.ok(cmd==='cast'?cast(g,p,1,{}):send(cmd,{x:p.x+12,y:p.y}));
   assert.equal(p.recall,0);tick(g);
   assert.ok(!canShop(g,p));assert.ok(!g.fx.some(f=>f.kind==='arrival'));send('stop')
  }
 })
}
test('16 · four different animated portal geometries survive disabling glow and particles',()=>{
 for(const low of [true,false]){
  const shapes=new Set();
  for(const subject of Object.keys(SCHOOLS)){
   let depth=0;const calls=[];
   const c=new Proxy({globalAlpha:1,save(){depth++},restore(){depth--},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},
    {get(obj,k){return obj[k]??((...args)=>{assert.ok(args.every(x=>typeof x!=='number'||Number.isFinite(x)));calls.push(k)})}});
   for(const k of [.08,.4,.82,.96])for(const front of [true,false])portalLayer(c,subject,100,200,k,front,{particles:low?0:1,glow:!low});
   assert.equal(depth,0);assert.ok(calls.length>100);shapes.add(calls.join('/'))
  }
  assert.equal(shapes.size,4)
 }
});
test('16 · 256 shop items have unique locations in six real WebP sheets',()=>{
 const tiles=new Set(),sheets=new Set();
 function push(id,slot,n){
  const [key,index]=researchIcon(id,slot,n);
  assert.ok(SPRITES[key]);sheets.add(key);tiles.add(atlasCss(key,index));return index
 }
 for(let slot=0;slot<2;slot++)for(let tier=1;tier<=4;tier++)assert.equal(push('newton',slot,tier),slot*4+tier-1);
 for(let slot=3;slot<6;slot++)assert.equal(push('newton',slot,0),slot+5);
 for(const [idx,h] of HEROES.entries())for(const a of CHIPS[h.id].items){
  assert.equal(push(h.id,2,a.index),idx);assert.equal(researchIcon(h.id,2,a.index)[0],'w'+a.index)
 }
 assert.equal(tiles.size,256);assert.equal(sheets.size,6);
 for(const key of sheets){
  const file=readFileSync(new URL('../public/assets/'+key+'.webp',import.meta.url));
  assert.equal(file.subarray(8,12).toString(),'WEBP');assert.ok(file.length>10000)
 }
});
test('16 · all module casts retain the chosen research item even if the slot is changed later',()=>{
 for(const h of HEROES)for(let i=0;i<5;i++){
  const g=makePractice(h.id),p=g.players[0],q=g.beasts[0];
  p.w=i;p.hp-=180;assert.ok(cast(g,p,1,{target:q.id,x:q.x,y:q.y}));
  p.w=(i+1)%5;
  const visual=snapshot(g).fx.find(f=>f.kind==='cast');
  assert.equal(visual.moduleIndex,i);assert.equal(visual.mod,CHIPS[h.id].items[i].mod)
 }
});
test('16 · gait and release poses are keyed to each scientist independent of roster order',()=>{
 assert.equal(Object.keys(MOTION).length,HEROES.length);const paths=new Set();
 for(const h of HEROES){
  if(h.id==='hawking'){assert.equal(MOTION[h.id][1],0);continue}
  const motion=[.056,.13,.28].map(t=>motionPose(h.id,t,.72,t,-1));
  for(const p of motion)for(const a of [p.near,p.far])assert.ok(a.wrist.every(Number.isFinite));
  paths.add(JSON.stringify(motion.map(p=>[p.far.wrist,p.back.foot])));
  assert.notDeepEqual(motionPose(h.id,1,0,2,-1,.7).far.wrist,motionPose(h.id,1,0,2).far.wrist)
 }
 assert.equal(paths.size,48)
});
test('16 · recall audio is finite, field-specific and ends with the map timer',()=>{
 for(const field of PLAYFIELDS){
  const sounds=new Set();
  for(const subject of Object.keys(SCHOOLS)){
   const data=gateSamples(subject,field.recallSeconds);
   assert.equal(data.length,field.recallSeconds*SR);assert.ok(data.every(n=>Number.isFinite(n)&&Math.abs(n)<=1));
   sounds.add(data.slice(123,145).join(','))
  }
  assert.equal(sounds.size,4)
 }
});
test('16 · a slow socket skips only stale snapshots, never final scores or explicit resyncs',()=>{
 const {g,p}=arena('bridge'),room=new RoomSession('SAMPLE'),out=[];
 const client={bufferedAmount:512*1024,send:s=>out.push(JSON.parse(s))};
 room.game=g;room.seats=[p];room.clients.set(client,{id:p.id});room.publish();
 assert.equal(out.length,0);room.publish(client);assert.equal(out.length,1);
 g.winner=0;room.publish();assert.equal(out[1].state.winner,0)
});

