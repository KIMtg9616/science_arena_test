import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeGame,tick,snapshot} from '../public/engine.js';

globalThis.window={devicePixelRatio:1};
globalThis.Image=class {set src(v){this.naturalWidth=1448;this.naturalHeight=1448;this.onload()}};
const {Painter,SPRITES,textureReady,portraitCss}=await import('../public/art.js');
await textureReady;
const noop=()=>{},gradient=()=>({addColorStop:noop});
function surface(w=1220,h=630){
 const el={width:w,height:h,clientWidth:w,clientHeight:h,text:[],images:[],depth:0,paints:0};
 el.ctx=new Proxy({canvas:el,globalAlpha:1,isContextLost:()=>false,save(){el.depth++},restore(){el.depth--},
  fillText(str,x,y){if(typeof str==='string'&&str.startsWith('나 · '))el.text.push({str,x,y})},
  createLinearGradient:gradient,createRadialGradient:gradient,
  drawImage(img){el.images.push(img)},clearRect(){el.paints++},fillRect(){el.paints++}
 },{get:(o,key)=>key in o?o[key]:noop});
 el.getContext=()=>el.ctx;
 return el
}
test('Back buffer presents one finished frame or keeps the prior image on texture or context loss',()=>{
 const screen=surface(),buffer=surface(),map=surface(384,216);
 screen.ownerDocument={createElement(key){assert.equal(key,'canvas');return buffer}};
 const g=makeGame([{id:'me',team:0,hero:'tesla',name:'P'}],17,'grove');
 const paint=new Painter(screen,map);
 paint.set(snapshot(g),'me');paint.frame(paint.stamp+15);
 assert.equal(screen.paints,0);assert.equal(screen.images.length,1);assert.equal(screen.images[0],buffer);
 assert.equal(buffer.depth,0);assert.ok(buffer.images.includes(SPRITES.grove));
 screen.clientHeight=580;SPRITES.grove.naturalWidth=0;
 paint.frame(paint.stamp+35);assert.equal(screen.images.length,1);assert.equal(screen.height,630);
 SPRITES.grove.naturalWidth=1448;buffer.ctx.isContextLost=()=>true;
 paint.frame(paint.stamp+50);assert.equal(screen.images.length,1);assert.equal(screen.height,630);
 buffer.ctx.isContextLost=()=>false;paint.frame(paint.stamp+60);
 assert.equal(screen.images.length,2);assert.equal(screen.height,580);
 assert.equal(screen.paints,0);assert.equal(buffer.depth,0);
 SPRITES.roster.naturalWidth=0;paint.frame(paint.stamp+80);assert.equal(screen.images.length,2);
 SPRITES.roster.naturalWidth=1448;paint.frame(paint.stamp+95);assert.equal(screen.images.length,3);
});
test('Irregular updates never reverse effect time, hide the player label or snap it across an overlapping team',()=>{
 const screen=surface(),scene=new Painter(screen,surface(384,216));
 const g=makeGame([{id:'me',team:0,hero:'newton',name:'Test'}],34,'bridge'),p=g.players[0];
 let now=500,t=0,previous;
 for(let n=0;n<30;n++){
  tick(g);p.x=1270;p.y=710;p.hp=p.maxHp;
  Object.assign(g.players[1],{x:p.x+(n%2?8:-8),y:p.y-83,bot:false});
  const update=snapshot(g);
  scene.set(update,p.id);scene.stamp=now;
  const gap=[100,100,175,25,100][n%5];
  for(let k=0;k<gap;k+=45){
   screen.text=[];scene.frame(now+k);
   assert.ok(scene.renderTime>=t);t=scene.renderTime;
   assert.equal(screen.text.length,1);
   const pos=screen.text[0];
   if(previous)assert.ok(Math.hypot(pos.x-previous.x,pos.y-previous.y)<2);
   previous=pos;assert.equal(screen.depth,0);
  }
  now+=gap;
 }
 const old=scene.latest;scene.set({...old,time:old.time-.2},p.id);
 assert.equal(scene.latest,old);
});
test('A moving enemy can be clicked where displayed and by its visible label',()=>{
 const screen=surface(),scene=new Painter(screen,surface(384,216));
 const g=makeGame([{id:'me',team:0,hero:'newton',name:'Test'}],34,'grove');
 const p=g.players[0],b=g.beasts[0];p.x=1600;p.y=900;
 g.players=[p];g.bots=[];g.structures=[];g.pickups=[];g.beasts=[b];b.x=1850;b.y=900;
 scene.set(snapshot(g),'me');scene.frame(scene.stamp+100);
 b.x+=75;g.time+=.1;scene.set(snapshot(g),'me');scene.frame(scene.stamp);
 assert.equal(scene.identify({x:1850,y:855})?.id,b.id);
 const tag=scene.view.hits.find(o=>o.id===b.id);
 assert.equal(scene.identify({x:(tag.left+tag.right)/2,y:tag.top+4})?.id,b.id);
 assert.equal(scene.identify({x:1850,y:855},true),null);
});
test('Portrait source and individual crops match the twelve unmodified V5 slots',()=>{
 const ids=['newton','tesla','einstein','curie','mendeleev','lavoisier','darwin','mendel','pasteur','wegener','hutton','tharp'];
 const slots=ids.map(id=>portraitCss(id));
 assert.equal(new Set(slots).size,12);
 for(const [i,slot] of slots.entries()){
  assert.match(slot,/var\(--art-roster\)/);
  assert.ok(slot.includes('background-position:'+(i%4/3*100)+'% '+(Math.floor(i/4)*50)+'%'));
 }
});

test('Hit testing covers the visible face, torso and feet without changing combat range',()=>{
 const screen=surface(),scene=new Painter(screen,surface(384,216));
 const g=makeGame([{id:'me',team:0,hero:'newton',name:'P'},{id:'npc',team:1,hero:'tesla',name:'T'}],9,'grove');
 const me=g.players.find(o=>o.id==='me'),npc=g.players.find(o=>o.id==='npc');
 Object.assign(me,{x:1600,y:890});Object.assign(npc,{x:1790,y:906});g.players=[me,npc];
 scene.set(snapshot(g),me.id);scene.frame(scene.stamp+88);
 for(const h of [5,65,110,121])assert.equal(scene.identify({x:npc.x,y:npc.y-h})?.id,npc.id);
 assert.notEqual(scene.identify({x:npc.x+93,y:npc.y-118})?.id,npc.id)
});
