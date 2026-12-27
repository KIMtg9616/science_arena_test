import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scores} from '../public/performances.js';
import {designs,detailLevel,materialNames,motionNames} from '../public/matter.js';
import {drawSkill} from '../public/skillfx.js';

const atlas={matter:{naturalWidth:2048,naturalHeight:1536},currents:{naturalWidth:1408,naturalHeight:1408}};
function recorder(){
 const stack=[],images=[];
 const ctx={globalAlpha:1,globalCompositeOperation:'source-over',images,stack,
  save(){stack.push([this.globalAlpha,this.globalCompositeOperation])},
  restore(){assert.ok(stack.length);[this.globalAlpha,this.globalCompositeOperation]=stack.pop()},
  drawImage(image,sx,sy,sw,sh,x,y,w,h){
   assert.ok(image===atlas.matter||image===atlas.currents);
   assert.ok(sx>=0&&sy>=0&&sw>0&&sh>0&&sx+sw<=image.naturalWidth&&sy+sh<=image.naturalHeight);
   assert.ok(w>0&&h>0&&Number.isFinite(x+y+w+h));assert.ok(this.globalAlpha<=1);
   images.push([image===atlas.matter?'part':'field',sx,sy,w,h])
  }
 };
 for(const k of ['arc','ellipse','bezierCurveTo','quadraticCurveTo','roundRect','rect','fillRect','stroke','fill','beginPath','closePath','moveTo','lineTo','translate','rotate','scale','setLineDash','clip'])ctx[k]=()=>{};
 ctx.createLinearGradient=ctx.createRadialGradient=()=>({addColorStop(){}});
 return ctx
}
function event(key){
 const [hero,btn]=key.split('/');
 return {hero,kind:'cast',skill:'QWER'.indexOf(btn[0]),mode:'area',moduleIndex:btn.length===2?Number(btn[1])-1:-1,x:-196,y:5,tx:17,ty:16,r:114}
}
test('19 · every named geometry has a distinct combination of material and motion',()=>{
 const a=Object.keys(scores).sort(),b=Object.keys(designs).sort();
 assert.deepEqual(a,b);assert.equal(b.length,441);
 const cues=new Set();
 for(const key of b){
  const {material,flow,parts}=designs[key];assert.ok(materialNames.has(material));assert.ok(motionNames.has(flow));
  assert.ok(parts.length>=2);
  for(const p of parts)assert.ok(Number.isInteger(p.id)&&p.id>=0&&p.id<(p.film?8:48));
  cues.add(material+'/'+flow)
 }
 assert.equal(cues.size,441)
});
test('19 · both local material sheets have the expected dimensions and alpha channel',()=>{
 for(const [n,s] of Object.entries(atlas)){
  const file=readFileSync(new URL('../public/assets/'+n+'.webp',import.meta.url));
  assert.equal(file.toString('ascii',8,16),'WEBPVP8X');
  assert.ok(file[20]&16);assert.equal(file.readUIntLE(24,3)+1,s.naturalWidth);assert.equal(file.readUIntLE(27,3)+1,s.naturalHeight)
 }
});
test('19 · five quality presets keep the core of every spell even with no optional motes',()=>{
 const values=[0,.25,.55,1,1.3];assert.deepEqual(values.map(p=>detailLevel({particles:p})),[0,1,2,3,4]);
 for(const key of Object.keys(designs))for(const particles of values){
  const ctx=recorder();
  assert.ok(drawSkill(ctx,event(key),.45,{particles,glow:particles>0},undefined,true,atlas),key);
  assert.ok(ctx.images.length>0,'no material '+key+' @ '+particles);
  assert.equal(ctx.stack.length,0);assert.equal(ctx.globalAlpha,1);assert.equal(ctx.globalCompositeOperation,'source-over')
 }
});
test('19 · mass-energy conversion includes a gold plasma front, streamers and a separate core in both presets',()=>{
 const f=event('einstein/W4');
 for(const particles of [0,1.3]){
  const sample=age=>{
   const ctx=recorder();drawSkill(ctx,f,age,{glow:particles>0,particles},undefined,true,atlas);return ctx.images
  };
  const before=sample(.08),during=sample(.48),tail=sample(.87);
  assert.ok(!before.some(([k,x,y])=>k==='part'&&x===1&&y===1));
  assert.ok(during.some(([k,x,y])=>k==='part'&&x===1&&y===1));
  assert.ok(during.some(([k,x,y])=>k==='field'&&y===177));
  assert.notDeepEqual(before,during);assert.notDeepEqual(tail,during);assert.deepEqual(sample(.48),during);
  assert.ok(!sample(1.13).length)
 }
});
test('19 · crowded scenes thin embellishments while preserving source and contact times',()=>{
 const f=event('bohr/R');const n=[];
 for(const crowd of [1,4,8]){
  const ctx=recorder();drawSkill(ctx,f,.65,{particles:1.3,crowd},undefined,false,atlas,'base');
  assert.ok(ctx.images.length>0);n.push(detailLevel({particles:1.3},crowd));
  assert.equal(drawSkill(ctx,f,1.77,{crowd},undefined,true,atlas),false)
 }
 assert.deepEqual(n,[4,2,1]);
 const miss={...event('tesla/Q'),mode:'line',miss:true};
 const c=recorder();drawSkill(c,miss,.7,{particles:1},undefined,true,atlas);assert.equal(c.images.length,0)
});
test('19 · every returning or arcing W keeps its own moving matter through both halves',()=>{
 for(const key of ['mendeleev/W2','galileo/W2','heisenberg/W1','tharp/W5']){
  for(const kind of ['cast','return']){
   const f={...event(key),kind,mode:'line',mod:key==='galileo/W2'?'lob':'return'};
   const ctx=recorder();drawSkill(ctx,f,.28,{particles:0,glow:false},undefined,true,atlas);
   assert.ok(ctx.images.length>0,key);assert.equal(ctx.stack.length,0)
  }
 }
});
