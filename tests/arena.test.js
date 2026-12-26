import test from 'node:test';
import assert from 'node:assert/strict';
import {HEROES,heroById,makeGame,tick,command,cast,MAX_TIME,MAX_LEVEL,ENERGY_CAP,SKILL_RULES,ROBOT_REWARD,skillStatus,skillFeedback,xpRequired,snapshot} from '../public/engine.js';
import {RoomSession} from '../src/room.js';
const mock=()=>({messages:[],send(s){this.messages.push(JSON.parse(s))},close(){this.closed=true}});
const send=(r,c,d)=>r.message(c,JSON.stringify(d));
const join=(r,mode,name,token)=>{let c=mock();r.attach(c,mode);send(r,c,{type:'join',name,token});return c};
const last=(c,type)=>c.messages.filter(m=>m.type===type).at(-1);
test('49 heroes cover all fields and roles with 4 distinct skill slots',()=>{
 assert.equal(HEROES.length,49);
 assert.equal(new Set(HEROES.map(h=>h.field)).size,4);
 assert.equal(new Set(HEROES.map(h=>h.role)).size,4);
 assert.ok(HEROES.every(h=>h.skills.length===4&&h.hp>0));
});
test('1 player fills 7 AI seats and two balanced 4-player teams',()=>{
 const g=makeGame([{id:'p',name:'연구원',team:0,hero:'tesla'}]);
 assert.equal(g.players.length,8);assert.equal(g.players.filter(p=>p.bot).length,7);
 assert.equal(g.players.filter(p=>p.team===0).length,4);assert.equal(g.players.filter(p=>p.team===1).length,4);
 assert.equal(g.structures.length,8);
});
test('server validates movement, ownership, cooldown, protected core',()=>{
 let g=makeGame([{id:'p',name:'연구원',team:0,hero:'tesla'}]), p=g.players[0];
 assert.equal(command(g,'fake',{type:'move',x:100,y:100}),false);
 assert.equal(command(g,'p',{type:'move',x:'hello',y:100}),false);
 assert.equal(command(g,'p',{type:'move',x:99999,y:-999}),true);
 assert.equal(p.move.x,g.field.rect[2]);assert.ok(p.move.y>=g.field.rect[1]);
 assert.equal(command(g,'p',{type:'target',target:'core-1'}),false);
 let q=g.players.find(a=>a.team===1);q.x=p.x+100;q.y=p.y;
 p.level=2;p.energy=40;const hp=q.hp;assert.equal(command(g,'p',{type:'cast',skill:0,target:q.id}),true);assert.ok(q.hp<hp);
 assert.equal(command(g,'p',{type:'cast',skill:0,target:q.id}),false);
 assert.equal(command(g,'p',{type:'cast',skill:999}),false);
});
test('healing, shield and respawn',()=>{
 let g=makeGame([{id:'p',name:'연구원',team:0,hero:'mendel'}]),p=g.players[0];
 p.level=4;p.energy=ENERGY_CAP;p.hp-=300;assert.ok(cast(g,p,1,{target:'p'}));assert.ok(p.hp>p.maxHp-300);assert.ok(cast(g,p,2,{}));assert.ok(p.shield>0);p.hp=0;p.respawn=.2;tick(g);tick(g);assert.equal(p.hp,p.maxHp)
});
test('AI match reaches a valid outcome, no invalid numerical state',()=>{
 let g=makeGame([{id:'p',name:'연구원',team:0,hero:'curie',bot:true}]);for(let i=0;i<=MAX_TIME*10&&g.winner===null;i++)tick(g);
 assert.ok([-1,0,1].includes(g.winner));assert.ok(g.time<=MAX_TIME);assert.ok(g.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.hp)));assert.ok(g.structures.every(s=>s.hp>=0));assert.ok(g.players.every(p=>p.energy>=0&&p.energy<=ENERGY_CAP&&p.level>=1&&p.level<=MAX_LEVEL));
});
test('unknown room, lobby 8-seat cap, team cap, host-only start, authoritative sync & reconnect',()=>{
 const r=new RoomSession('ABCDEF');
 try{
 let missing=join(r,'join','bad');assert.match(last(missing,'error').message,/찾을/);r.detach(missing);
 let a=join(r,'create','방장'),w=last(a,'welcome');assert.ok(w.id&&w.token);assert.equal(r.host,w.id);
 let b=join(r,'join','친구');assert.equal(r.seats.length,2);
 send(r,b,{type:'start'});assert.equal(r.game,null);
 let clients=[a,b];for(let i=0;i<6;i++)clients.push(join(r,'join','연구원'+i));assert.equal(r.seats.length,8);
 let extra=join(r,'join','초과');assert.match(last(extra,'error').message,/가득/);
 send(r,b,{type:'team',team:0});assert.match(last(b,'error').message,/4명/);
 send(r,a,{type:'select',hero:'mendel'});assert.equal(r.seats[0].hero,'mendel');
 send(r,a,{type:'start'});assert.ok(r.game);clearInterval(r.timer);r.timer=null;
 assert.equal(r.game.players.length,8);assert.equal(last(b,'game').state.board.length,8);
 let p=r.game.players.find(p=>p.id===w.id),old=p.x;
 send(r,a,{type:'move',x:800,y:340});for(let i=0;i<6;i++)r.step();
 assert.ok(p.x>old);assert.equal(last(b,'game').state.players.find(p=>p.id===w.id),undefined);assert.equal(Math.round(p.x),last(a,'game').state.players.find(p=>p.id===w.id).x);
 r.detach(a);assert.equal(p.bot,true);assert.equal(r.host,last(b,'welcome').id);
 let aa=join(r,'join','방장',w.token);assert.equal(last(aa,'welcome').id,w.id);assert.equal(p.bot,false);
 r.game.winner=0;send(r,b,{type:'rematch'});assert.equal(r.game,null);assert.equal(r.seats.length,8);
 }finally{r.reset()}
});

function farmArena(){
 const g=makeGame([{id:'p',name:'연구원',team:0,hero:'tesla'},{id:'ally',name:'협력',team:0,hero:'mendel'},{id:'far',name:'원거리',team:0,hero:'newton'},{id:'enemy',name:'적군',team:1,hero:'curie'}]);
 const p=g.players.find(a=>a.id==='p'), ally=g.players.find(a=>a.id==='ally'),far=g.players.find(a=>a.id==='far'),enemy=g.players.find(a=>a.id==='enemy');
 g.players=[p,ally,far,enemy];g.structures=[];g.nextWave=Infinity;
 Object.assign(p,{x:600,y:340});Object.assign(ally,{x:450,y:340});Object.assign(far,{x:150,y:200});Object.assign(enemy,{x:1300,y:530});
 return {g,p,ally,far,enemy};
}
let nextRobotId=0;
function robotAt(g,p,hp=1){
 const robot={id:'test-robot-'+(++nextRobotId),kind:'robot',team:1,x:p.x+90,y:p.y,hp,maxHp:245,atk:0,range:0,atkCd:0,speed:0};
 g.bots.push(robot);return robot;
}
function farm(g,p){
 const r=robotAt(g,p);
 p.atkCd=0;
 assert.equal(command(g,p.id,{type:'target',target:r.id}),true);tick(g);
 assert.equal(r.hp,0);
 return r;
}
test('robot resource acquisition, shared rewards, no distant/enemy gain, automatic Q unlock',()=>{
 const {g,p,ally,far,enemy}=farmArena();
 assert.equal(p.level,1); assert.equal(p.energy,0);
 assert.equal(skillStatus(g,p,0),'locked');
 farm(g,p);
 assert.equal(p.energy,ROBOT_REWARD.killEnergy);
 assert.equal(p.robotKills,1); assert.equal(p.xp,35);
 assert.equal(ally.energy,ROBOT_REWARD.nearEnergy);assert.equal(ally.robotAssists,1);
 assert.equal(far.energy,0);assert.equal(enemy.energy,0);
 farm(g,p);
 assert.equal(p.level,2);assert.equal(p.xp,10);assert.equal(p.energy,50);
 assert.equal(skillStatus(g,p,0),'ready');assert.equal(skillStatus(g,p,1),'locked');
 assert.ok(g.events.some(e=>e.text.includes('Q 스킬 해금')));
 assert.equal(snapshot(g).players.find(x=>x.id===p.id).energy,50);
});
test('QWER requirements are independent level gates, energy costs and cooldowns',()=>{
 const {g,p,enemy}=farmArena();
 assert.deepEqual(SKILL_RULES.map(s=>s.unlockLevel),[2,3,4,6]);
 assert.deepEqual(SKILL_RULES.map(s=>s.energyCost),[20,30,40,65]);
 for(let i=0;i<4;i++){
  const s=SKILL_RULES[i];
  p.level=s.unlockLevel-1;p.energy=ENERGY_CAP;p.cd[i]=0;
  assert.equal(skillStatus(g,p,i),'locked');assert.equal(cast(g,p,i,{}),false);assert.equal(p.energy,ENERGY_CAP);
  p.level=s.unlockLevel;p.energy=s.energyCost-1;
  assert.equal(skillStatus(g,p,i),'energy');assert.equal(cast(g,p,i,{}),false);assert.equal(p.energy,s.energyCost-1);
  p.energy=s.energyCost;assert.equal(skillStatus(g,p,i),'ready');
  enemy.x=p.x+110;enemy.y=p.y;enemy.hp=enemy.maxHp;
  assert.equal(cast(g,p,i,{target:enemy.id,x:enemy.x,y:enemy.y}),true);
  assert.equal(p.energy,0);assert.equal(skillStatus(g,p,i),'cooldown');assert.ok(p.cd[i]>g.time);
  assert.equal(cast(g,p,i,{}),false);
 }
});
test('successful Q robot defeat costs 20 before receiving 25 energy even near cap; invalid/failure refunds',()=>{
 const {g,p,enemy}=farmArena();
 p.level=2;p.energy=180;
 const r=robotAt(g,p,1);
 assert.equal(cast(g,p,0,{target:r.id}),true);
 assert.equal(r.hp,0);assert.equal(p.energy,180);assert.equal(p.robotKills,1);
 assert.equal(cast(g,p,0,{target:enemy.id}),false);assert.equal(p.energy,180);
 p.cd[0]=0;p.energy=50;enemy.x=1450;
 assert.equal(cast(g,p,0,{target:enemy.id}),false);
 assert.equal(p.energy,50);assert.equal(p.cd[0],0);
 assert.equal(command(g,p.id,{type:'cast',skill:0,target:enemy.id,energy:99999,level:999}),false);
 assert.equal(p.level,2);assert.equal(p.energy,50);
});
test('level progression reaches cap, energy capped and retained on death/respawn; regeneration resumes after respawn',()=>{
 const {g,p,ally,far,enemy}=farmArena();
 for(let i=0;i<24;i++)farm(g,p);
 assert.equal(p.level,MAX_LEVEL);assert.equal(p.xp,0);assert.equal(p.energy,ENERGY_CAP);
 assert.equal(skillStatus(g,p,3),'ready');
 p.energy=40;p.hp=0;p.respawn=g.time+.2;
 tick(g);tick(g);assert.equal(p.energy,40);assert.equal(p.hp,p.maxHp);
 p.energy=0;for(let i=0;i<10;i++)tick(g);assert.equal(p.energy,36);
});
test('room server rejects client-forged level/energy and synchronizes earned resources for every client',()=>{
 const r=new RoomSession('TEST23');
 try{
  const a=join(r,'create','A'),b=join(r,'join','B'), id=last(a,'welcome').id;
  send(r,a,{type:'select',hero:'tesla'});send(r,a,{type:'start'});clearInterval(r.timer);r.timer=null;
  const p=r.game.players.find(p=>p.id===id);
  send(r,a,{type:'cast',skill:0,level:6,energy:999});assert.match(last(a,'feedback').message,/Lv.2/);assert.equal(p.energy,0);assert.equal(p.level,1);
  p.x=800;p.y=440;r.game.players.filter(x=>x.id!==id).forEach(x=>{x.x=x.team===p.team?100:2950;x.y=400;x.bot=false});
  r.game.nextWave=Infinity;r.game.bots=[];
  farm(r.game,p);farm(r.game,p);r.step();
  let aState=last(a,'game').state.players.find(x=>x.id===id),bState=last(b,'game').state.players.find(x=>x.id===id);
  assert.equal(aState.level,2);assert.equal(aState.energy,50);assert.equal(bState,undefined);assert.equal(last(b,'game').state.board.find(q=>q.id===id).level,2);
 }finally{r.reset()}
});
