import test from 'node:test';
import assert from 'node:assert/strict';
import {RoomSession} from '../src/room.js';
import {makeGame,command,tick,makePractice,trainSet,canShop,activeSkills,cast,teamView,skillStatus,HEROES,PLAYFIELDS,protectedCore} from '../public/engine.js';
import {offer,CHIPS,PRICES,motions} from '../public/catalog.js';
import {HOME,place,blocked,walk} from '../public/terrain.js';

function testWorld(hero='mendeleev',map='grove'){
 const g=makeGame([['p',0,hero],['q',1,'tesla'],['a',0,'newton']].map(([id,team,hero])=>({id,name:id,hero,team})),2,map);
 const [p,a,q]=g.players.filter(x=>!x.bot);g.players=[p,a,q];g.nextWave=Infinity;g.pickups=[];g.beasts=[];
 return {g,p,a,q,buy:(slot,n=0,rev=p.rev)=>command(g,p.id,{type:'trade',slot,n,rev})}
}
const run=(g,n)=>{for(let i=0;i<n;i++)tick(g)};
test('15 · server quotes upgrade, liquidation and replacement exactly once',()=>{
 const {g,p,buy}=testWorld();assert.equal(p.rp,150);assert.equal(buy(0,1),false);
 p.rp=4000;
 assert.equal(buy(0,1),true);assert.equal(p.rp,3800);assert.equal(buy(0,2,0),false);
 assert.equal(offer(p,0,2).cost,250);assert.equal(buy(0,2),true);
 assert.equal(buy(0,3),true);assert.equal(buy(0,4),true);
 assert.equal(p.rp,4000-PRICES[4]);assert.deepEqual(p.gear,[4,0]);
 assert.equal(buy(0),true);assert.equal(p.rp,3415);assert.deepEqual(p.gear,[0,0]);
 assert.equal(buy(0),false);assert.equal(buy(2,0),false);
 p.level=3;assert.ok(buy(2,1));assert.equal(activeSkills(p)[1].name,'구리 부메랑');assert.ok(!buy(2,1));
 const base=activeSkills(p);
 p.cd[1]=9;assert.ok(buy(2,4));assert.equal(activeSkills(p)[1].mod,'haste');
 assert.ok(buy(2,1));assert.equal(p.rp,2515);assert.deepEqual(base,activeSkills(p));assert.equal(skillStatus(g,p,1),'cooldown');
 Object.assign(p,{x:1600,y:900});assert.ok(!buy(1,4));assert.ok(!buy(2,0));
});
test('15 · two purchases per life per potion, no refill by drinking, death persists inventory, 2 second shield and assist',()=>{
 const {g,p,a,q,buy}=testWorld();
 p.level=4;p.rp=2000;assert.ok(buy(2,1));assert.ok(buy(1,1));
 for(let i=0;i<3;i++){assert.ok(buy(i+3));assert.ok(buy(i+3));assert.ok(!buy(i+3))}
 p.hp-=125;
 for(let i=0;i<3;i++){assert.ok(command(g,'p',{type:'potion',i}));assert.ok(!buy(i+3))}
 assert.deepEqual(p.bag,[1,1,1]);const rp=p.rp;
 Object.assign(p,{x:1600,y:900,hp:1});Object.assign(q,{x:1690,y:900,target:'p'});tick(g);
 assert.equal(q.kills,1);assert.equal(q.rp,230);assert.equal(p.lastDeath.rows[0].d,1);assert.equal(p.deaths,1);
 assert.ok(!buy(0,1));run(g,70);
 assert.ok(canShop(g,p));assert.equal(p.rp,rp);assert.equal(p.w,1);assert.deepEqual(p.bag,[1,1,1]);assert.deepEqual(p.gear,[0,1]);
 assert.deepEqual(p.bought,[0,0,0]);assert.ok(buy(3));assert.ok(!buy(3));
 assert.equal((p.invuln-g.time).toFixed(1),'2.0');
 Object.assign(p,{x:1600,y:900});q.target='p';tick(g);assert.equal(p.hp,p.maxHp);
 Object.assign(a,{x:1720,y:953,target:'q'});tick(g);assert.ok(q.hp<q.maxHp);
 q.hp=1;p.target='q';tick(g);assert.equal(p.invuln,0);assert.equal(p.kills,1);assert.equal(a.assists,1);assert.equal(a.rp,180);
});
test('15 · all 49 scientist kits × five W variants execute through the authoritative command handler',()=>{
 let count=0;const mechanics=new Set();
 for(const h of HEROES){
  const profile=CHIPS[h.id];assert.ok(motions[profile.shot]);assert.ok(profile.items[profile.fav]);assert.equal(new Set(profile.items.map(w=>w.item)).size,5);
  for(const [i,item] of profile.items.entries()){
   const g=makePractice(h.id),p=g.players[0],dummy=g.beasts[0];p.hp-=310;
   assert.ok(command(g,p.id,{type:'trade',slot:2,n:i,rev:p.rev}));assert.equal(p.rp,150);
   const s=activeSkills(p);for(const k of [0,2,3])assert.equal(s[k],h.skills[k]);
   assert.equal(s[1],item);assert.equal(offer({...p,w:-1},2,i).cost,300);
   assert.ok(command(g,p.id,{type:'cast',skill:1,target:dummy.id,x:dummy.x,y:dummy.y}),h.id+' '+item.mod);
   assert.ok(g.fx.some(f=>f.kind==='cast'&&f.mod===item.mod));run(g,31);
   assert.ok(Number.isFinite(p.hp+p.energy+g.training.total+p.x+p.y));count++;mechanics.add(item.mod)
  }
 }
 assert.equal(count,245);assert.equal(mechanics.size,24)
});
test('15 · copper block makes two independently resolved passes, training controls reset DPS, level and defenses',()=>{
 const g=makePractice('mendeleev'),p=g.players[0],d=g.beasts[0];p.w=1;trainSet(g,'armor',4);assert.ok(cast(g,p,1,d));assert.equal(g.training.hits,1);
 run(g,6);assert.equal(g.training.hits,2);const armored=g.training.total;
 trainSet(g,'reset');assert.equal(g.training.total,0);trainSet(g,'armor',0);assert.ok(cast(g,p,1,d));d.y+=180;run(g,6);
 assert.equal(g.training.hits,1);assert.ok(g.training.total>armored/2);
 trainSet(g,'freeCd',true);assert.ok(cast(g,p,1,d));trainSet(g,'level',2);assert.equal(skillStatus(g,p,1),'locked');
 trainSet(g,'baseW');assert.equal(p.w,-1);trainSet(g,'level',6);
 trainSet(g,'freeEnergy',false);p.energy=0;assert.equal(skillStatus(g,p,1),'energy');
 trainSet(g,'energy');assert.equal(p.energy,180)
});
test('15 · garden portal completes at four seconds, movement and damage interrupt it, visible opponents only',()=>{
 const {g,p,q}=testWorld();
 assert.ok(!command(g,'p',{type:'recall'}));Object.assign(p,{x:1600,y:900});
 assert.ok(command(g,'p',{type:'recall'}));run(g,29);assert.equal(p.x,1600);command(g,'p',{type:'move',x:1450,y:900});assert.equal(p.recall,0);
 command(g,'p',{type:'recall'});Object.assign(q,{x:1740,y:900,target:'p'});tick(g);assert.equal(p.recall,0);q.target=null;
 assert.ok(command(g,'p',{type:'recall'}));run(g,39);assert.ok(!canShop(g,p));tick(g);assert.ok(canShop(g,p));assert.equal(p.recall,0);
 assert.equal(teamView(g,0).players.find(o=>o.id==='q'),undefined);
 assert.ok(!command(g,'p',{type:'target',target:'q'}));assert.ok(!command(g,'q',{type:'target',target:'p'}));
});
test('15 · all maps have 3 towers per team, protected homes and paths around solid terrain',()=>{
 for(const m of PLAYFIELDS){
  const {g,p,q}=testWorld('tesla',m.id);
  for(const t of [0,1]){
   const towers=g.structures.filter(o=>o.kind==='tower'&&o.team===t),core=g.structures.find(o=>o.kind==='core'&&o.team===t);
   assert.equal(towers.length,3);assert.ok(protectedCore(g,core));for(const o of towers)o.hp=0;assert.ok(!protectedCore(g,core));
   const b=m.bases[t],end=place(g,t?p:q,b.x,b.y);assert.ok(Math.hypot(end.x-b.x,end.y-b.y)>=HOME)
  }
  const rock=m.rocks.find(o=>o.type==='rock'&&o.x>m.w*.29&&o.x<m.w*.7);
  const dx=rock.r+40,a=place(g,p,rock.x-dx,rock.y),b=place(g,p,rock.x+dx,rock.y);Object.assign(p,a);
  assert.ok(blocked(g,p,b));
  for(let i=0;i<150;i++){
   const done=walk(g,p,b,12);assert.ok(Math.hypot(p.x-rock.x,p.y-rock.y)>rock.r);if(done)break
  }
  assert.ok(Math.hypot(p.x-b.x,p.y-b.y)<3,m.id)
 }
});
test('15 · observer is read only, player pings stay with team, receipt and reconnection preserve seat and kit',()=>{
 const room=new RoomSession('ABC234');
 function add(mode,entry){
  const c={out:{},send(v){const d=JSON.parse(v);this.out[d.type]=d},post(v){room.message(this,JSON.stringify(v))}};
  room.attach(c,mode);c.post({type:'join',...entry});return c
 }
 try{
  const a=add('create',{hero:'tesla'}),b=add('join',{hero:'newton'});a.post({type:'start'});clearInterval(room.timer);
  const watcher=add('join',{watch:true}),id=a.out.welcome.id;
  assert.equal(room.seats.length,2);assert.ok(watcher.out.welcome.watch);
  const cmd={type:'trade',slot:3,n:0,rev:0};watcher.post(cmd);assert.ok(!watcher.out.receipt);
  a.post(cmd);assert.ok(a.out.receipt.ok);assert.equal(a.out.receipt.rp,70);a.post(cmd);assert.equal(a.out.receipt.ok,false);
  a.post({type:'ping',i:2,x:1446,y:900});watcher.post({type:'ping',i:4,x:1,y:1});
  watcher.post({type:'ping',clientTime:123});assert.equal(watcher.out.pong.clientTime,123);
  room.step();assert.equal(a.out.game.state.pings.length,1);assert.equal(b.out.game.state.pings.length,0);assert.equal(watcher.out.game.state.pings.length,1);
  assert.ok(!a.out.game.state.board.some(o=>o.x||o.y||o.token));assert.equal(a.out.game.state.players.length,4);
  room.detach(a);room.detach(b);assert.ok(room.grace);const re=add('join',{token:a.out.welcome.token});
  assert.equal(re.out.welcome.id,id);assert.equal(room.grace,null);assert.equal(re.out.game.state.players.find(p=>p.id===id).rp,70);
  re.post({type:'leave'});assert.equal(room.seats.length,0)
 }finally{room.reset()}
})

