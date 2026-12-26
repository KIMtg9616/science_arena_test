import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGame, command, tick, snapshot, HEROES, PLAYFIELDS, cast, SKILL_RULES} from '../public/engine.js';
import {RoomSession} from '../src/room.js';

function training(map='grove',hero='newton'){
 const g=makeGame([{id:'one',name:'테스트',team:0,hero}],1,map),p=g.players[0];
 g.nextWave=Infinity;g.players=[p];g.structures=[];
 return {g,p};
}
function near(p,a,offset=0){p.x=a.x+offset;p.y=a.y}
function run(g,n){for(let i=0;i<n;i++)tick(g)}
for(const [i,m] of PLAYFIELDS.entries()){
 test(m.name+' has independent lanes, tower-protected core and correct creature population',()=>{
  const g=makeGame([{id:'p',name:'참가',hero:'tesla',team:0}],123,m.id);
  assert.equal(g.field.routes.length,i+1);
  assert.equal(g.beasts.length,[0,2,4][i]);
  assert.equal(g.pickups.length,[5,7,12][i]);
  assert.deepEqual(new Set(g.pickups.map(p=>p.type)),new Set(['heal','speed','power']));
  for(const b of g.beasts)assert.ok(Math.abs(b.y-m.h/2)>120);
  run(g,6);
  for(const t of [0,1])assert.equal(new Set(g.bots.filter(a=>a.team===t).map(a=>a.lane)).size,i+1);
  for(const s of g.structures.filter(a=>a.team===1&&a.kind==='tower')){
   assert.equal(command(g,'p',{type:'target',target:'core-1'}),false);
   s.hp=0;
  }
  assert.ok(command(g,'p',{type:'target',target:'core-1'}));
  g.time=181;tick(g);
  assert.equal(g.bots.filter(o=>o.siege).length,2*(i+1));
  run(g,200);assert.equal(snapshot(g).beasts.length,[0,2,4][i]);
 });
}
test('shared potion respawns in 24s, skips full HP and never gives EN',()=>{
 const {g,p}=training(),v=g.pickups.find(a=>a.type==='heal');
 near(p,v);tick(g);assert.equal(v.ready,0);
 p.hp=150;const competitor={...p,id:'two',team:1};g.players.push(competitor);
 p.atkCd=competitor.atkCd=Infinity;tick(g);
 assert.equal(p.hp,150+Math.round(p.maxHp*.35));assert.equal(competitor.hp,150);
 assert.equal(v.ready,24.2);g.players.pop();near(p,v);
 run(g,239);assert.equal(p.hp,605);
 tick(g);assert.equal(p.hp,1060);assert.equal(p.energy,48);
});
test('speed and power potions change measured movement and damage, then expire',()=>{
 const {g,p}=training(),speed=g.pickups.find(a=>a.type==='speed'),power=g.pickups.find(a=>a.type==='power');
 near(p,speed);tick(g);assert.equal(p.speedUntil-g.time,10);
 command(g,p.id,{type:'move',x:p.x+200,y:p.y});const x0=p.x;tick(g);
 assert.ok(Math.abs(p.x-x0-154*1.22*1.35*.1)<.001);p.move=null;
 near(p,power);tick(g);assert.equal(p.powerUntil-g.time,12);
 const enemy={...p,team:1,id:'two',x:p.x+80,atkCd:Infinity};g.players.push(enemy);command(g,p.id,{type:'target',target:enemy.id});tick(g);
 assert.equal(enemy.maxHp-enemy.hp,Math.round(65*1.25));
 g.time=13;const hp=enemy.hp;tick(g);assert.equal(hp-enemy.hp,65);assert.ok(p.speedUntil<g.time);assert.equal(p.energy,1);
});
for(const type of ['shell','drake']){
 test(type+' waits for combat, retaliates, rewards one player and respawns without energy',()=>{
  const {g,p}=training('rift');const b=g.beasts.find(a=>a.type===type);
  near(p,b,84);run(g,10);assert.equal(b.foe,null);assert.equal(p.hp,p.maxHp);
  assert.ok(command(g,p.id,{type:'target',target:b.id}));tick(g);
  assert.equal(b.foe,p.id);assert.ok(p.hp<p.maxHp);assert.ok(b.hp<b.maxHp);
  b.hp=1;p.atkCd=0;tick(g);assert.equal(b.hp,0);
  assert.equal(p.level,2);assert.equal(p.xp,type==='shell'?25:80);
  assert.equal(p.beastKills,1);assert.equal(p.energy,2);assert.deepEqual(g.kills,[0,0]);
  if(type==='shell'){assert.equal(p.shield,360);assert.equal(p.shieldUntil,g.time+18)}
  else assert.equal(p.powerUntil,g.time+25);
  const wait=type==='drake'?60:40;
  assert.equal(b.respawn,g.time+wait);p.x-=400;run(g,wait*10-1);assert.equal(b.hp,0);
  tick(g);assert.equal(b.hp,b.maxHp);assert.equal(b.foe,null);assert.equal(p.shield,0);
 });
}
test('monster defeat does not award a kill to a competing team',()=>{
 const {g,p}=training(),b=g.beasts[0];near(p,b,82);p.hp=1;
 command(g,p.id,{type:'target',target:b.id});tick(g);
 assert.equal(p.deaths,1);assert.equal(p.hp,0);assert.deepEqual(g.kills,[0,0]);run(g,70);assert.equal(p.hp,p.maxHp);
});
test('196 skill casts each produce a synchronized effect with the correct energy cost',()=>{
 let n=0;
 for(const h of HEROES)for(const [i,skill] of h.skills.entries()){
  const {g,p}=training('bridge',h.id);p.level=6;p.energy=180;p.hp-=120;
  const foe={...p,id:'foe',team:1,x:p.x+80};g.players.push(foe);
  const dest=skill.kind==='heal'?p:foe;
  assert.ok(cast(g,p,i,{target:dest.id,x:dest.x,y:dest.y}),h.name+' '+skill.key);
  assert.equal(p.energy,180-SKILL_RULES[i].energyCost);
  const fx=snapshot(g).fx.find(v=>v.kind==='cast');
  assert.equal(fx.hero,h.id);assert.equal(fx.skill,i);assert.equal(fx.style,skill.kind);n++;
 }
 assert.equal(n,196);
});
test('host owns map selection, all eight clients receive only visible monsters and pickups',()=>{
 const r=new RoomSession('GAME23');
 const clients=Array.from({length:8},()=>({out:{},send(raw){const o=JSON.parse(raw);this.out[o.type]=o}}));
 const send=(i,d)=>r.message(clients[i],JSON.stringify(d));
 try{
  clients.forEach((c,i)=>{r.attach(c,i?'join':'create');send(i,{type:'join',name:'연구원'+i,map:i?'rift':'bridge'})});
  assert.equal(r.map,'bridge');send(1,{type:'map',map:'rift'});assert.equal(r.map,'bridge');
  send(0,{type:'map',map:'other'});assert.equal(r.map,'bridge');
  send(0,{type:'map',map:'rift'});assert.ok(clients.every(c=>c.out.lobby.map==='rift'));
  send(0,{type:'start'});clearInterval(r.timer);
  send(0,{type:'map',map:'bridge'});const player=r.game.players[0],pot=r.game.pickups[0];
  near(player,pot);player.hp=100;r.step();assert.ok(pot.ready>0);
  for(const c of clients){
   const g=c.out.game.state;assert.equal(g.map,'rift');assert.equal(r.game.beasts.length,4);const visible=o=>g.vision.some(v=>Math.hypot(o.x-v.x,o.y-v.y)<=v.r);assert.ok(g.beasts.every(visible));assert.equal(g.pickups[0].ready,visible(pot)?pot.ready:1e9);
   assert.deepEqual(g.board,clients[0].out.game.state.board);assert.ok(g.players.every(p=>!p.bot&&!p.token));
  }
  r.game.winner=0;r.step();send(0,{type:'rematch'});send(0,{type:'map',map:'bridge'});send(0,{type:'start'});
  assert.equal(r.game.beasts.length,0);assert.ok(r.game.pickups.every(v=>!v.ready));
 }finally{r.reset()}
});
