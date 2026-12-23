import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HEROES,heroById,makeGame,castPlan,cast,effectFactor,tick} from '../public/engine.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' vs '+b);
function field(hero){
 const g=makeGame([{id:'me',team:0,name:'나',hero}],4,'bridge');
 const p=g.players[0];Object.assign(p,{x:g.field.w/2,y:g.field.h/2,hp:200,maxHp:2600,level:6,energy:180});
 g.players=[p];g.beasts=[];g.bots=[];g.pickups=[];g.nextWave=Infinity;
 const put=(x=0,team=1,y=0)=>{
  const q={...p,id:'test'+g.players.length,x:p.x+x,y:p.y+y,team,hp:team?2600:200,cd:[0,0,0,0]};
  g.players.push(q);return q;
 };
 const input={x:p.x+150,y:p.y,spread:100};
 return {g,p,put,input,sk:heroById(hero).skills[3]}
}
test('V14 keeps the 28 stable ids and the requested 6 / 5 / 5 / 5 research roster with 84 skills',()=>{
 const expected=['hawking galileo rutherford heisenberg schrodinger feynman','dalton bunsen arrhenius lewis joliot','hooke linnaeus jenner franklin margulis','anning moho koppen leavitt hubble'];
 const recruits=HEROES.slice(28);
 assert.deepEqual(recruits.map(h=>h.id),expected.join(' ').split(' '));
 assert.deepEqual(recruits.slice(0,6).map(h=>h.english),['Stephen Hawking','Galileo Galilei','Ernest Rutherford','Werner Heisenberg','Erwin Schrödinger','Richard Feynman']);
 assert.equal(new Set(recruits.flatMap(h=>h.skills.map(s=>s.name))).size,84);
 assert.equal(new Set(recruits.map(h=>h.source)).size,21);
 recruits.forEach((h,i)=>{assert.equal(h.newIndex,i);assert.equal(h.theme,28+i);assert.ok(h.skills[3].tip.length>12)});
});
test('Hawking attracts, Rutherford scatters, Heisenberg trades radius for impulse, Hubble pushes distant players further',()=>{
 for(const [id,spread,d,change] of [['hawking',100,85,-72],['hawking',100,50,-50],['rutherford',100,95.5,45],['heisenberg',60,105,90],['heisenberg',100,105,30],['hubble',100,90,50],['hubble',100,45,25]]){
  const {g,p,put,input}=field(id),q=put(150+d),ally=put(145,0),before=q.x;
  const pos=ally.x;assert.ok(cast(g,p,3,{...input,spread}));close(q.x,before+change);close(ally.x,pos);assert.equal(ally.hp,200);
  assert.equal(p.energy,115);assert.equal(q.slowUntil,1.7);
 }
});
test('The actual damage bands follow the chosen radius on a full and a focused cast',()=>{
 for(const [id,dx,dy,mul] of [['galileo',0,.66,1.18],['galileo',0,0,1],['schrodinger',0,0,1.24],['schrodinger',1/3,0,1],['bunsen',-.34,.11,1.25],['bunsen',0,0,1],['arrhenius',0,0,1.2],['hooke',0,.8,1.2],['franklin',-.42,.42,1.25],['franklin',.5,0,1],['moho',.7,.3,1.22],['moho',.4,0,1]]){
  for(const spread of [100,60]){
   const {g,p,put,input,sk}=field(id);input.spread=spread;
   const rad=Math.round(sk.radius*spread/100),a=put(150+dx*rad,1,dy*rad);
   const plan=castPlan(g,p,3,input);
   close(effectFactor(id,3,plan,a),mul);
   assert.ok(cast(g,p,3,input));assert.equal(2600-a.hp,Math.round(sk.amount*1.275*plan.power*mul));
  }
 }
});
test('Dalton scales by total hit count while Linnaeus requires members of the same group',()=>{
 for(const id of ['dalton','linnaeus']){
  const {g,p,put,input}=field(id);
  const q=put(110);const value=()=>effectFactor(id,3,castPlan(g,p,3,input),q);
  close(value(),1);
  const robot={...q,id:'bot1',hero:undefined,kind:'robot'};g.bots.push(robot);
  close(value(),id==='dalton'?1.1:1);put(180);close(value(),1.2);
  close(effectFactor(id,3,castPlan(g,p,3,input),robot),id==='dalton'?1.2:1);
 }
});
test('The second Joliot-Curie pulse is one second late and targets the original area exactly once',()=>{
 const {g,p,put,input,sk}=field('joliot'),q=put(185),incoming=put(400);
 assert.ok(cast(g,p,3,input));const hp=q.hp;assert.ok(hp<2600);
 q.x=p.x+440;incoming.x=p.x+155;
 for(let i=0;i<9;i++)tick(g);
 assert.equal(incoming.hp,2600);
 tick(g);assert.equal(incoming.hp,2600-Math.round(sk.amount*1.275*.5));
 for(let i=0;i<5;i++)tick(g);
 assert.equal(q.hp,hp);assert.equal(g.echoes.length,0);assert.equal(g.fx.filter(x=>x.kind==='echo').length,1);
 assert.equal(incoming.hp,2600-Math.round(sk.amount*1.275*.5));
});
test('Feynman, Lewis, Margulis and Leavitt change actual ally healing according to position and companions',()=>{
 for(const [id,d,mul] of [['feynman',.5,1+.22/9],['lewis',.5,1.18],['margulis',.42,1.2],['margulis',.7,1],['leavitt',.8,1.2]]){
  const {g,p,put,sk}=field(id),q=put(sk.radius*d,0),far=put(sk.radius+10,0),enemy=put(50);
  enemy.hp=10;assert.ok(cast(g,p,3));
  close(q.hp-200,sk.amount*1.275*mul);assert.equal(far.hp,200);assert.equal(enemy.hp,10);
 }
 const {g,p,sk}=field('lewis');assert.ok(cast(g,p,3));close(p.hp-200,sk.amount*1.275);
});
test('Jenner shields only nearby allies for 4s, Anning caps a five-second self shield at three hits',()=>{
 const {g,p,put,sk}=field('jenner'),friend=put(100,0),far=put(sk.radius+10,0),foe=put(150);
 assert.ok(cast(g,p,3));assert.equal(friend.shield,85);assert.equal(p.shield,85);assert.equal(far.shield+foe.shield,0);
 for(let i=0;i<40;i++)tick(g);
 assert.equal(friend.shield+p.shield,0);
 const a=field('anning');for(let j=1;j<=4;j++)a.put(60*j);
 assert.ok(cast(a.g,a.p,3,a.input));assert.equal(a.p.shield,165);assert.equal(a.p.shieldUntil,5);
});
test('Köppen extends the slow for the outer two climate rings only',()=>{
 const {g,p,put,input,sk}=field('koppen'),inner=put(150+sk.radius*.45),outer=put(150+sk.radius*.8);
 assert.ok(cast(g,p,3,input));close(inner.slowUntil,1.7);close(outer.slowUntil,2.9);
});
