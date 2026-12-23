import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGame,snapshot,tick,command,PLAYFIELDS,ENERGY_CAP,recoveryRate,RECOVERY} from '../public/engine.js';
function arena(map='grove'){
 const g=makeGame([{id:'me',team:0,hero:'newton',name:'me'},{id:'enemy',team:1,hero:'tesla',name:'enemy'}],89,map);
 const p=g.players[0],enemy=g.players.find(u=>u.id==='enemy');
 g.players=[p,enemy];g.structures=[];g.nextWave=Infinity;g.pickups=[];
 return {g,p,enemy};
}
function advance(g,n){for(let i=0;i<n;i++)tick(g)}
for(const field of PLAYFIELDS){
 test('Energy rates, cap and respawn on '+field.id,()=>{
  const {p,enemy,g}=arena(field.id);
  advance(g,10);assert.equal(p.energy,36);assert.equal(enemy.energy,36);
  Object.assign(p,{x:field.w/2,y:field.h/2});
  advance(g,10);assert.equal(p.energy,38);
  Object.assign(p,field.bases[1]);assert.equal(recoveryRate(g,p),2);
  p.hp=0;p.respawn=g.time+1;advance(g,10);assert.equal(p.energy,38);
  advance(g,10);assert.equal(p.energy,74);
  advance(g,40);assert.equal(p.energy,ENERGY_CAP);
  assert.equal(snapshot(g).players[0].remainder,undefined);
  assert.equal(RECOVERY.field,2);assert.equal(RECOVERY.base,36);
 });
}
for(const type of ['shell','drake']){
 test(type+' remains selected while enemies enter range, during chase, casts and after displacement',()=>{
  const {g,p,enemy}=arena('rift'),b=g.beasts.find(o=>o.type===type);
  Object.assign(p,{x:b.x-260,y:b.y,level:6,energy:180});
  Object.assign(enemy,{x:p.x+40,y:p.y+50});
  assert.ok(command(g,p.id,{type:'target',target:b.id}));
  tick(g);assert.equal(p.target,b.id);assert.equal(enemy.hp,enemy.maxHp);assert.equal(p.atkCd,0);
  advance(g,12);assert.ok(b.hp<b.maxHp);assert.equal(enemy.hp,enemy.maxHp);
  Object.assign(enemy,{x:p.x+20,y:p.y-70});p.x-=170;p.atkCd=0;
  command(g,p.id,{type:'cast',skill:1});tick(g);
  assert.equal(enemy.hp,enemy.maxHp);assert.equal(p.target,b.id);
  advance(g,10);assert.equal(enemy.hp,enemy.maxHp);
  b.hp=1;p.atkCd=0;advance(g,3);assert.equal(b.hp,0);assert.equal(p.target,null);
  Object.assign(enemy,{x:p.x-73,y:p.y-27});advance(g,16);
  assert.equal(enemy.hp,enemy.maxHp);
  command(g,p.id,{type:'target',target:enemy.id});tick(g);assert.ok(enemy.hp<enemy.maxHp);
  command(g,p.id,{type:'stop'});const hp=enemy.hp;advance(g,10);assert.equal(enemy.hp,hp);
 });
}
test('Passive accrual, robot reward and base charge stack with the same server cap',()=>{
 const {g,p}=arena();p.energy=94;
 const bot={id:'r',hp:1,kind:'robot',team:1,x:p.x+70,y:p.y};g.bots=[bot];
 command(g,p.id,{type:'target',target:bot.id});advance(g,10);
 assert.equal(p.energy,94+36+25);assert.equal(p.robotKills,1);assert.equal(p.xp,35);
});
