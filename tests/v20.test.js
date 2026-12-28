import {test} from 'node:test';
import assert from 'node:assert/strict';
import {command,makeGame,snapshot,tick,teamView,HEROES} from '../public/engine.js';
import {protectionLeft,protectionTime,protectedPose} from '../public/protection.js';

const run=(g,n)=>{while(n-->0)tick(g)};
function match(hero='tesla'){
 const g=makeGame([{id:'me',name:'나',hero,team:0},{id:'foe',name:'상대',team:1,hero:'newton'}],42,'grove');
 g.players=g.players.filter(p=>!p.bot);g.nextWave=Infinity;g.beasts=[];
 const [p,q]=g.players;
 Object.assign(p,{x:1600,y:900,hp:1});Object.assign(q,{x:1690,y:900,target:'me'});
 tick(g);q.target=null;assert.equal(p.deaths,1);
 run(g,69);assert.equal(p.hp,0);
 return {g,p,q}
}
test('20 · exact 2 s respawn window, authoritative snapshots and no timer reset on movement',()=>{
 const {g,p}=match();
 assert.equal(protectionLeft(p,g.time),0);tick(g);
 assert.equal(protectionTime(protectionLeft(p,g.time)),'2.0초');
 assert.ok(command(g,'me',{type:'move',x:p.x+480,y:p.y}));
 for(let n=20;n>0;n--){
  const s=teamView(g,0),player=s.players.find(a=>a.id==='me');
  assert.equal(protectionTime(protectionLeft(player,s.time)),(n/10).toFixed(1)+'초');
  tick(g)
 }
 assert.equal(protectionLeft(p,g.time),0);assert.equal(p.hp,p.maxHp);
 assert.equal(protectionLeft({...p,hp:0,invuln:g.time+2},g.time),0);
 assert.equal(protectionLeft({hp:1,invuln:g.time+2},g.time),0)
});
test('20 · failed cast keeps protection, successful spell and basic attack remove it immediately',()=>{
 const {g,p}=match();tick(g);
 const msg={type:'cast',skill:0,x:p.x+300,y:p.y};
 p.level=2;p.energy=0;assert.equal(command(g,'me',msg),false);assert.ok(protectionLeft(p,g.time)>0);
 p.energy=100;assert.ok(command(g,'me',msg));assert.equal(protectionLeft(p,g.time),0);
 const m=match();tick(m.g);Object.assign(m.p,{x:1600,y:900,target:'foe'});tick(m.g);
 assert.ok(m.q.hp<m.q.maxHp);assert.equal(protectionLeft(m.p,m.g.time),0)
});
test('20 · shield, ordinary spawn and B portal do not show the respawn status',()=>{
 const g=makeGame([{id:'me',name:'나',hero:'tesla',team:0}],42,'grove');
 const p=g.players[0];g.players=[p];g.beasts=[];g.nextWave=Infinity;
 assert.equal(protectionLeft(p,g.time),0);
 Object.assign(p,{x:1600,y:900,shield:90,shieldUntil:12});
 assert.ok(command(g,'me',{type:'recall'}));run(g,Math.ceil(g.field.recallSeconds*10));
 assert.ok(g.fx.some(e=>e.kind==='arrival'));assert.equal(protectionLeft(p,g.time),0)
});
globalThis.window={devicePixelRatio:1};
globalThis.Image=class {set src(v){this.naturalWidth=1448;this.naturalHeight=1448;this.onload()}};
const {Painter,textureReady}=await import('../public/art.js');await textureReady;
function surface(w=1220,h=630){
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const el={width:w,height:h,clientWidth:w,clientHeight:h,labels:[],ovals:[],depth:0};
 el.ctx=new Proxy({canvas:el,globalAlpha:1,isContextLost:()=>false,save(){el.depth++},restore(){el.depth--},
  fillText(str){el.labels.push(str)},ellipse(...args){el.ovals.push(args)},
  createLinearGradient:gradient,createRadialGradient:gradient
 },{get:(o,key)=>key in o?o[key]:noop});
 el.getContext=()=>el.ctx;return el
}
test('20 · zero-particle, no-offscreen fallback keeps pose and badge but no status or selection rings',()=>{
 const {g,p}=match(),screen=surface(),view=new Painter(screen,surface(384,216));
 view.options={glow:false,particles:0,scale:55};view.selected='me';
 function show(){
  screen.labels=[];screen.ovals=[];view.set(snapshot(g),'me');view.frame(view.stamp+30);
  assert.equal(screen.depth,0)
 }
 const rings=()=>screen.ovals.filter(([x,y,a,b])=>x===p.x&&
    ((y===p.y-65&&a===61&&b===87)||(y===p.y&&[37,45,87*.51].includes(a))||(y===p.y+3&&a===37)));
 show();assert.ok(!screen.labels.includes('무적'));tick(g);show();
 assert.deepEqual(rings(),[]);assert.ok(screen.labels.includes('무적'));assert.ok(screen.labels.includes('2.0초'));
 assert.ok(!screen.labels.includes('복귀'));run(g,19);show();
 assert.ok(screen.labels.includes('0.1초'));assert.deepEqual(rings(),[]);
 tick(g);show();assert.ok(!screen.labels.includes('무적'));assert.ok(rings().length);
 const ctx=screen.ctx;let draws=0;
 for(const h of HEROES)protectedPose(ctx,{...p,hero:h.id},1.5,0,view.options,()=>{draws++});
 assert.equal(draws,HEROES.length);assert.equal(screen.depth,0)
});
test('20 · after early cancellation the old spawn burst cannot linger',()=>{
 const {g,p}=match();tick(g);p.level=2;p.energy=100;
 assert.ok(command(g,'me',{type:'cast',skill:0,x:p.x+330,y:p.y}));
 const screen=surface(),view=new Painter(screen,surface(384,216));
 view.set(snapshot(g),'me');view.frame(view.stamp+60);
 assert.ok(g.fx.some(f=>f.text==='복귀'));
 assert.ok(!screen.labels.includes('무적')&&!screen.labels.includes('복귀'));
 assert.equal(screen.depth,0)
});


test('20 · projected body, contour and glow stay aligned while zooming, with an HTML canvas fallback',()=>{
 const oldDocument=globalThis.document,oldOffscreen=globalThis.OffscreenCanvas;
 try{
  globalThis.OffscreenCanvas=class {getContext(){return null}};
  let created=0;
  globalThis.document={createElement:()=>{created++;return surface(1,1)}};
  for(const scale of [.55,1.01,1.85,2.23,2.95]){
   const screen=surface(),ctx=screen.ctx,images=[];
   ctx.getTransform=()=>({a:scale,e:179.752,f:290.401});
   ctx.drawImage=(...args)=>images.push(args);
   for(const hero of ['curie','hawking']){
    images.length=0;let cx,cy;
    protectedPose(ctx,{x:28,y:33,hero},1.32,.056,{particles:1},(c,x,y)=>{cx=x;cy=y});
    assert.equal(images.length,5);
    const pose=images[4];assert.equal(pose.length,9);
    assert.ok(Math.abs(pose[5]+cx)<1e-5&&Math.abs(pose[6]+cy)<1e-5);
    for(const a of images.slice(0,4)){
     assert.deepEqual(a.slice(1,5),pose.slice(1,5));assert.deepEqual(a.slice(7),pose.slice(7));
     assert.ok(Math.hypot(a[5]-pose[5],a[6]-pose[6])<4)
    }
    assert.equal(screen.depth,0)
   }
  }
  assert.equal(created,10)
 }finally{
  if(oldDocument)globalThis.document=oldDocument;else delete globalThis.document;
  if(oldOffscreen)globalThis.OffscreenCanvas=oldOffscreen;else delete globalThis.OffscreenCanvas
 }
});
