import test from 'node:test';
import assert from 'node:assert/strict';
import {HEROES,makeGame,castPlan,cast,areaPower,interference,tick} from '../public/engine.js';

const added=[
 ['Thomas Young','Michael Faraday','Niels Bohr','James Clerk Maxwell'],
 ['Robert Boyle','Henri Le Châtelier','Dorothy Hodgkin','Amedeo Avogadro'],
 ['Matthias Schleiden','Jan Ingenhousz','Barbara McClintock','Alexander Fleming'],
 ['Inge Lehmann','Edward N. Lorenz','Johannes Kepler','Harry H. Hess']
];
test('49 historical identities, 37 sourced additions and one research explanation per ability',()=>{
 assert.deepEqual(HEROES.slice(0,12).map(h=>h.id),'newton tesla einstein curie mendeleev lavoisier darwin mendel pasteur wegener hutton tharp'.split(' '));
 assert.equal(new Set(HEROES.map(h=>h.fullName)).size,49);
 assert.equal(new Set(HEROES.map(h=>h.theme)).size,49);
 for(const [i,f] of ['물리학','화학','생명과학','지구과학'].entries()){
  assert.deepEqual(HEROES.slice(12,28).filter(h=>h.field===f).map(h=>h.english),added[i]);
 }
 for(const [idx,h] of HEROES.entries()){
  assert.ok(h.note.length>=24);
  assert.equal(h.skills.map(a=>a.key).join(''),'QWER');
  for(const a of h.skills){
   assert.ok(a.desc.length>3&&a.principle.length>15,h.id+' / '+a.key);
  }
  if(idx>=12){assert.equal(h.portrait,idx-12);assert.equal(new URL(h.source).protocol,'https:')}
 }
 assert.equal(new Set(HEROES.flatMap(h=>h.skills.map(a=>a.principle))).size,196)
});
function scene(hero){
 const g=makeGame([{id:'me',name:'나',hero,team:0}],3,'bridge');
 const p=g.players[0];Object.assign(p,{level:6,energy:180,x:g.field.w/2,y:g.field.h/2});
 g.players=[p];g.nextWave=Infinity;g.beasts=[];g.structures=[];
 const add=(x,team=1,health=2000)=>{
  const q={...p,id:'unit'+g.players.length,team,x:p.x+x,hp:health,maxHp:2000,cd:[0,0,0,0]};g.players.push(q);return q
 };
 return {p,g,add}
}
test('Bohr jumps to permitted steps only and spends no energy on an impossible transition',()=>{
 for(const [distance,step] of [[60,1],[119,1],[120,2],[165,2],[213,3],[1500,3]]){
  const {p,g}=scene('bohr'),x=p.x;
  const input={x:x+distance,y:p.y};const plan=castPlan(g,p,1,input);
  assert.equal(plan.step,step);assert.ok(cast(g,p,1,input));
  assert.equal(p.x,x+80*step);assert.equal(p.energy,150)
 }
 const {p,g}=scene('bohr');p.x=50;
 assert.equal(cast(g,p,1,{x:-120,y:p.y}),false);assert.equal(p.energy,180);
});
test('Boyle pressure at 60% is 140%, the normal skill multiplier stays at 120%',()=>{
 assert.equal(areaPower('tesla',60),1.2);assert.equal(areaPower('boyle',60),1.4);
 for(const r of [60,70,80,90,100]){
  const {p,g,add}=scene('boyle'),e=add(120);
  const input={x:e.x,y:e.y,spread:r};
  assert.equal(castPlan(g,p,3,input).power,areaPower('boyle',r));assert.ok(cast(g,p,3,input));
  assert.equal(2000-e.hp,Math.round(210*1.275*(.4+60/r)))
 }
});
test('Young constructive and destructive bands affect victims of one cast differently',()=>{
 const {p,g,add}=scene('young'),a=add(100),b=add(100+.06*195);
 assert.equal(interference(0,0,195),1);assert.ok(interference(.06*195,0,195)<.001);
 assert.ok(cast(g,p,3,{x:a.x,y:a.y}));
 assert.equal(2000-a.hp,Math.round(179*1.275*1.3));assert.equal(2000-b.hp,Math.round(179*1.275))
});
test('Faraday detects real ally movement and Le Châtelier tracks the missing HP fraction',()=>{
 const {p,g,add}=scene('faraday'),a=add(60,0,150),b=add(-60,0,150);
 a.move={x:a.x+160,y:a.y};tick(g);assert.equal(a.walking,true);assert.equal(b.walking,false);
 assert.ok(cast(g,p,3));assert.ok(Math.abs((a.hp-150)/(b.hp-150)-1.15)<1e-9);
 const t=scene('lechatelier'),low=t.add(60,0,200),mid=t.add(80,0,1000);
 assert.ok(cast(t.g,t.p,3));assert.ok(Math.abs(low.hp-200-245*1.275*1.36)<1e-6);
 assert.ok(Math.abs(mid.hp-1000-245*1.275*1.2)<1e-6)
});
test('Fleming removes slow even at full health, without cleansing opponents or distant allies',()=>{
 const {p,g,add}=scene('fleming'),a=add(70,0),b=add(-60),far=add(400,0);
 for(const q of [a,b,far])q.slowUntil=4;
 assert.ok(cast(g,p,3));assert.equal(a.slowUntil,0);assert.equal(b.slowUntil,4);assert.equal(far.slowUntil,4);assert.equal(p.energy,115);
});
test('Hess pushes away from the ridge axis in both directions without displacing allies',()=>{
 const {p,g,add}=scene('hess'),a=add(60),b=add(130),ally=add(130,0);
 assert.ok(cast(g,p,3,{x:p.x+90,y:p.y}));
 assert.equal(a.x,p.x-10);assert.equal(b.x,p.x+200);assert.equal(ally.x,p.x+130);assert.ok(a.slowUntil>0&&b.slowUntil>0)
});
