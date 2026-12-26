import test from 'node:test';
import assert from 'node:assert/strict';
import {HEROES,makePractice,makeGame,cast,tick,teamView,activeSkills} from '../public/engine.js';
import {directionFor,effectKey,pigmentFor} from '../public/skillfx.js';
import {scores} from '../public/performances.js';
import {CHIPS} from '../public/catalog.js';
globalThis.Image=class { set src(path){this.url=path;this.onload()} };
const {paintStudy,sampleField,sampleShot,showSpellSample}=await import('../public/art.js');

const slots=[[0,-1],[1,-1],[2,-1],[3,-1],[1,0],[1,1],[1,2],[1,3],[1,4]];
function exercise(id,slot,w){
 const g=makePractice(id),p=g.players[0],q=g.beasts[0];
 p.hp-=180;p.w=w;
 const s=activeSkills(p)[slot];
 if(s.mode==='enemy')q.x=p.x+148;
 const target=s.mode==='ally'?p:q;
 assert.ok(cast(g,p,slot,{x:target.x,y:target.y,target:target.id}),id+' '+s.name);
 const fx=JSON.parse(JSON.stringify(teamView(g,p.team).fx)),f=fx.find(o=>o.kind==='cast');
 return {g,p,f,s,key:effectKey(id,slot,w)}
}
test('17 · 441 distinct effects match the 49 actual scientists, the server and the preview',()=>{
 const entries=new Set();
 for(const h of HEROES){
  assert.equal(CHIPS[h.id].items.length,5);
  for(const [slot,w] of slots){
   const {key,s,f}=exercise(h.id,slot,w),score=directionFor(f);
   assert.equal(score.name,s.name,key);
   assert.match(pigmentFor(f),/^#[0-9a-f]{6}$/);
   assert.equal(f.moduleIndex,w);assert.equal(f.skill,slot);assert.equal(f.hero,h.id);
   assert.equal(score,scores[key]);assert.equal(entries.has(score.draw),false);
   entries.add(score.draw);
   if(['line','dash','ally','enemy'].includes(s.mode))assert.notEqual(score.route,'-',key);
   for(const map of ['bridge','rift','grove']){
    const set=sampleField(h.id,slot,map,w),{plan}=sampleShot(set);
    assert.equal(set.s.name,s.name);assert.ok(plan.valid,key+' '+map);
   }
  }
 }
 assert.equal(entries.size,441);assert.equal(Object.keys(scores).length,441)
});

// Collect only physical paths. Neither RGB, text, alpha, IDs, draw times,
// nor texture names are included. Use a common origin and scale below.
function recorder(){
 const paths=[],stack=[],ctx={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){assert.ok(stack.length);this.globalAlpha=stack.pop()}};
 for(const name of ['arc','ellipse','lineTo','moveTo','quadraticCurveTo','bezierCurveTo','rect','roundRect','fillRect','translate','rotate','scale','arcTo']){
  ctx[name]=(...args)=>{
   for(const x of args)if(typeof x!=='boolean'&&!Number.isFinite(x))throw Error(name+' '+args);
   if(name==='arc'||name==='ellipse')assert.ok(args[2]>=0);
   if(name==='ellipse')assert.ok(args[3]>=0);
   paths.push(name,...args.map(x=>Math.round(x*10)))
  }
 }
 for(const name of ['closePath','beginPath','setLineDash','fill','stroke','fillText','strokeText','clearRect','drawImage','clip'])ctx[name]=()=>{};
 ctx.createLinearGradient=ctx.createRadialGradient=()=>({addColorStop(k,v){assert.ok(k>=0&&k<=1);assert.ok(v)}});
 ctx.measureText=()=>({width:70});
 return {ctx,paths,stack}
}
for(const glow of [false,true])test('17 · 441 unique multi-frame drawing paths without colors · glow '+glow,()=>{
 const shapes=new Map();
 for(const h of HEROES)for(const [slot,w] of slots){
  const {f,key}=exercise(h.id,slot,w);
  // Uniform presentation excludes range, target position, heading,
  // delivered projectile and the common hit area as distinguishing cues.
  Object.assign(f,{kind:'cast',mod:'',mode:'area',style:'aoe',x:0,y:0,tx:0,ty:0,r:100,miss:false});
  const {ctx,paths,stack}=recorder();
  for(const fraction of [.22,.48,.72]){
   const n=paths.length;
   assert.equal(paintStudy(ctx,f,fraction*(slot===3?1.76:1.12),{glow,particles:0}),true,key);
   assert.equal(stack.length,0,key);assert.ok(paths.length-n>33,key)
  }
  const signature=paths.join(',');
  assert.ok(!shapes.has(signature),key+' repeated '+shapes.get(signature));shapes.set(signature,key);
 }
 assert.equal(shapes.size,441)
});
test('17 · all actual paths render before, at and after contact even with low graphics settings',()=>{
 let tested=0;
 for(const h of HEROES)for(const [slot,w] of slots){
  const {key,f}=exercise(h.id,slot,w);
  for(const age of [0,.08,.16,.27,.49,.605,.87,1.13,1.62]){
   const {ctx,stack}=recorder();
   paintStudy(ctx,f,age,{particles:0,glow:false});
   if(f.mode==='line')paintStudy(ctx,{...f,miss:true},age);
   assert.equal(stack.length,0,key);
  }
  tested++
 }
 assert.equal(tested,441)
});
test('17 · returning flight, chains, ground pulses and delayed contact retain the original W across a swap',()=>{
 const kinds=new Set();
 for(const h of HEROES)for(const w of [0,1,2,3,4]){
  const mod=CHIPS[h.id].items[w].mod;
  if(!['return','field','echo','lob','chain'].includes(mod))continue;
  const {g,p,f,key}=exercise(h.id,1,w);p.w=(w+1)%5;
  const records=new Map();
  for(let n=0;n<72;n++){
   for(const hit of teamView(g,p.team).fx)if(['chain','return','echo'].includes(hit.kind))records.set(hit.id,hit);
   tick(g)
  }
  assert.ok(records.size,key);
  if(mod==='field')assert.equal(records.size,3,key);
  for(const hit of records.values()){
   assert.equal(hit.skill,1,key);assert.equal(hit.moduleIndex,w,key);
   assert.equal(directionFor(hit),directionFor(f),key);assert.equal(hit.mod,mod);
   const {ctx,paths,stack}=recorder();assert.ok(paintStudy(ctx,hit,.24),key);assert.ok(paths.length>12);
   assert.equal(stack.length,0)
  }
  kinds.add(mod)
 }
 assert.equal(kinds.size,5)
});
test('17 · an R echo retains its identity even after casting another slot',()=>{
 const {g,p,f}=exercise('joliot',3,-1);
 p.w=3;assert.ok(cast(g,p,1,{x:g.beasts[0].x,y:g.beasts[0].y}));
 while(g.time<1.1)tick(g);
 assert.equal(g.fx.filter(e=>e.kind==='echo').length,2);
 const echo=g.fx.find(e=>e.kind==='echo'&&e.skill===3);
 assert.ok(echo);assert.equal(echo.moduleIndex,-1);assert.equal(directionFor(echo),directionFor(f))
});
test('17 · the other team receives the right module even when the caster switches right away',()=>{
 const g=makeGame([{id:'a',team:0,hero:'mendeleev'},{id:'b',team:1,hero:'hess'}],12,'bridge');
 const p=g.players.find(p=>p.id==='a'),q=g.players.find(p=>p.id==='b');
 Object.assign(p,{w:1,level:6,energy:180,x:g.field.w/2-120,y:g.field.h/2});
 Object.assign(q,{x:p.x+210,y:p.y});
 assert.ok(cast(g,p,1,{x:q.x,y:q.y}));p.w=3;
 for(const team of [0,1]){
  const f=teamView(g,team).fx.find(f=>f.kind==='cast'&&f.source==='a');
  assert.equal(directionFor(f).name,'구리 부메랑')
 }
});
test('17 · side-by-side W and R run from separate samples for every available combination',()=>{
 let count=0;
 for(const h of HEROES){
  const right={set:sampleField(h.id,3,'grove')};
  for(const w of [-1,0,1,2,3,4]){
   const left={set:sampleField(h.id,1,'grove',w)};
   for(const [slot,lab] of [[1,left],[3,right]]){
    const {ctx,paths,stack}=recorder();
    showSpellSample({width:860,height:436,getContext:()=>ctx},h.id,slot,'grove',1.29,lab);
    assert.ok(paths.length);assert.equal(stack.length,0)
   }
   assert.equal(left.set.p.w,w);assert.equal(right.set.p.w,-1);count++
  }
 }
 assert.equal(count,294)
});
