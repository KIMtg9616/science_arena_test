import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGame,castPlan,cast,heroById,command,snapshot,HEROES,PLAYFIELDS} from '../public/engine.js';
import {RoomSession} from '../src/room.js';
globalThis.Image=class {set src(v){this.onload()}};
const {prepareShot,sampleField,sampleShot}=await import('../public/art.js');
function setup(hero='tesla',map='grove'){
 const g=makeGame([{id:'me',name:'나',hero,team:0}],1,map);
 const p=g.players[0];Object.assign(p,{level:6,energy:180,x:g.field.w/2,y:g.field.h/2});
 g.players=[p];g.nextWave=Infinity;g.beasts=[];g.structures=[];
 function add(id,x,y,team=1){
  const q={...p,id,team,x:p.x+x,y:p.y+y,cd:[0,0,0,0]};g.players.push(q);return q;
 }
 return {g,p,add}
}
test('untargeted shots never silently follow the selected opponent, and missing input is free',()=>{
 for(const [hero,slot] of [['tesla',0],['newton',0],['newton',2],['tesla',2],['tesla',3],['mendel',1]]){
  const {g,p,add}=setup(hero);
  p.target=add('other',90,0).id;
  assert.equal(cast(g,p,slot),false);
  assert.equal(cast(g,p,slot,{x:Infinity,y:1}),false);
  assert.equal(p.energy,180);assert.equal(p.cd[slot],0);assert.equal(g.fx.length,0);
 }
});
test('straight shots use the first hit along the chosen direction, not a unit to the side or behind',()=>{
 const {g,p,add}=setup('einstein'),rear=add('b',-86,0),side=add('l',50,36),q=add('first',108,21),far=add('far',265,0);
 p.target=rear.id;
 const msg={type:'cast',skill:0,x:p.x+380,y:p.y};
 const expected=castPlan(snapshot(g),snapshot(g).players[0],0,msg);
 assert.deepEqual(expected.hits.map(q=>q.id),['first']);assert.ok(command(g,p.id,msg));assert.ok(q.hp<q.maxHp);
 for(const a of [rear,side,far])assert.equal(a.hp,a.maxHp);
 assert.equal(g.fx.at(-1).tx,q.x);assert.equal(p.energy,160);
});
test('empty directional fire shows a miss and consumes EN with no automatic retargeting',()=>{
 const {g,p,add}=setup(),q=add('q',130,0);p.target=q.id;
 assert.ok(cast(g,p,0,{x:p.x-220,y:p.y}));assert.equal(q.hp,q.maxHp);assert.equal(p.energy,160);
 assert.ok(p.cd[0]>0);const fx=g.fx.at(-1);assert.ok(fx.miss);assert.equal(fx.tx,p.x-340);
});
test('cone turns north and excludes targets outside the angular limits',()=>{
 const {g,p,add}=setup('newton');const q=add('q',-45,-110),z=add('z',45,-110),outside=add('o',100,-30),rear=add('r',0,80);
 assert.ok(cast(g,p,0,{x:p.x,y:p.y-200}));assert.ok(q.hp<q.maxHp&&z.hp<z.maxHp);
 assert.equal(outside.hp,outside.maxHp);assert.equal(rear.hp,rear.maxHp);
});
test('ground radius matches the preview, tight focus raises damage and clamps client input',()=>{
 for(const [spread,radius,power] of [[-100,93,1.2],[60,93,1.2],[80,124,1.1],[90,140,1.05],[100,155,1],[999,155,1]]){
  const {g,p,add}=setup(),q=add('center',390,0),z=add('outer',390,130);
  const msg={skill:3,x:p.x+1700,y:p.y,spread,power:999,radius:9999};
  const plan=castPlan(g,p,3,msg);
  assert.equal(plan.radius,radius);assert.equal(plan.power,power);
  assert.ok(plan.clamped);assert.equal(plan.end.x,p.x+390);
  assert.ok(cast(g,p,3,msg));assert.equal(g.fx.at(-1).r,radius);
  assert.equal(q.maxHp-q.hp,Math.round(235*1.275*power));assert.equal(z.hp<z.maxHp,radius>=130);
  assert.equal(p.energy,115);
 }
});
test('dash uses actual clicked distance, fixed splash radius and never crosses its range cap',()=>{
 for(const field of PLAYFIELDS)for(const desired of [120,3000]){
  const {g,p,add}=setup('tesla',field.id);const len=Math.min(desired,265),x=p.x;
  const q=add('within',len,80),z=add('outside',len,-102);
  p.target=z.id;
  assert.equal(cast(g,p,2,{x,y:p.y}),false);assert.equal(p.energy,180);
  assert.ok(cast(g,p,2,{x:x+desired,y:p.y}));assert.equal(p.x,x+len);
  assert.equal(p.target,z.id);assert.ok(q.hp<q.maxHp);assert.equal(z.hp,z.maxHp);
 }
});
test('enemy and ally casts require a specific valid target including self and reject invalid clicks for free',()=>{
 const {g,p,add}=setup('mendel');const q=add('ally',110,0,0),foe=add('enemy',-120,0),far=add('too-far',380,0,0);
 p.hp-=140;far.hp-=250;
 for(const target of [q.id,foe.id,far.id,undefined]){
  assert.equal(cast(g,p,1,{target}),false);assert.equal(p.energy,180);
 }
 const shot=prepareShot(g,p,1,{x:p.x,y:p.y-38});
 assert.equal(shot.message.target,'me');assert.ok(command(g,p.id,shot.message));assert.equal(p.hp,p.maxHp);
 const b=setup('newton'),enemy=b.add('foe',200,0),friend=b.add('friend',-100,0,0);
 assert.equal(cast(b.g,b.p,2,{target:friend.id}),false);assert.equal(b.p.energy,180);
 assert.ok(cast(b.g,b.p,2,{target:enemy.id}));assert.ok(enemy.slowUntil>0);assert.ok(enemy.x<b.p.x+200);
});
test('all 196 skill demos use the same 7 targeting modes and valid targets across three maps',()=>{
 const tally={};
 for(const h of HEROES)for(const [slot,s] of h.skills.entries()){
  tally[s.mode]=(tally[s.mode]||0)+1;
  for(const m of PLAYFIELDS){
   const sample=sampleField(h.id,slot,m.id),shot=sampleShot(sample);
   assert.equal(shot.plan.valid,true,h.name+s.key+' '+m.id);
   if(s.mode!=='instant')assert.ok(shot.plan.hits.length,h.name+s.key);
   if(s.mode==='cone')assert.equal(shot.plan.hits.length,3);
   assert.equal(new Set(sample.g.bots.map(o=>o.y)).size,sample.g.bots.length);
  }
 }
 assert.deepEqual(tally,{line:37,cone:11,area:37,enemy:27,dash:19,ally:14,instant:51});
});
test('the authoritative room recomputes the aim point, radius, energy and recipients',()=>{
 const room=new RoomSession('TEST23');
 const connect=mode=>{
  const c={out:{},send(v){const d=JSON.parse(v);this.out[d.type]=d}};
  room.attach(c,mode);room.message(c,JSON.stringify({type:'join',hero:'tesla',name:mode,map:'grove'}));return c;
 };
 try{
  const a=connect('create'),b=connect('join');room.message(a,JSON.stringify({type:'start'}));clearInterval(room.timer);
  const g=room.game,p=g.players.find(o=>o.id===a.out.welcome.id),enemy=g.players.find(o=>o.id===b.out.welcome.id);
  Object.assign(p,{energy:180,level:6,x:1550,y:900});Object.assign(enemy,{x:1940,y:900});
  room.message(a,JSON.stringify({type:'cast',skill:3,spread:80,x:3000,y:900,radius:1000,amount:3000,energyCost:0}));
  room.step();const left=a.out.game.state,right=b.out.game.state;
  assert.deepEqual(left.board,right.board);assert.deepEqual(left.fx.filter(o=>o.source===p.id),right.fx.filter(o=>o.source===p.id));const fx=left.fx.find(e=>e.kind==='cast'&&e.source===p.id);
  assert.equal(fx.r,124);assert.equal(fx.tx,1940);assert.equal(p.energy,115);
  assert.ok(enemy.hp<enemy.maxHp&&enemy.hp>0);
 }finally{room.reset()}
});
