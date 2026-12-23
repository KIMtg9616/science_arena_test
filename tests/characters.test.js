import test from 'node:test';
import assert from 'node:assert/strict';
import {HEROES,PLAYFIELDS,makeGame,snapshot,tick} from '../public/engine.js';
import {RoomSession} from '../src/room.js';
import {CAST,drawResearcher,drawModelCard,poseAt} from '../public/people.js';
globalThis.window={devicePixelRatio:1};
globalThis.Image=class{
 set src(v){const dimensions={scientists:[1254,1254],roster:[1448,1086],physics:[1536,1024],discoveries:[1619,971]};
  [this.naturalWidth,this.naturalHeight]=dimensions[v.split('/').at(-1).split('.')[0]]??[1448,1448];this.onload()}
};
const {Painter,SPRITES,textureReady,showSpellSample,prepareShot,drawCastGuide,portraitCss,iconFor,palette}=await import('../public/art.js');
await textureReady;
const ids=HEROES.map(h=>h.id),people=ids,noop=()=>{},gradient=()=>({addColorStop:noop});
function recorder(w=1220,h=630){
 const canvas={width:w,height:h,clientWidth:w,clientHeight:h,bodies:[],text:[],paths:0,paints:[],stack:0,cells:[],swatches:[]};
 let origin,clipped=false,outline=[];const stack=[];
 const ctx=new Proxy({canvas,globalAlpha:1,createLinearGradient:gradient,createRadialGradient:gradient,
  clip(){clipped=outline},moveTo(...a){outline.push(['M',...a])},lineTo(...a){outline.push(['L',...a])},
  quadraticCurveTo(...a){outline.push(['Q',...a])},bezierCurveTo(...a){outline.push(['C',...a])},closePath(){outline.push(['Z'])},
  drawImage(img,sx,sy,w,h){
   const original=img===SPRITES.roster?[0,4,3]:img===SPRITES.scientists?[12,4,4]:img===SPRITES.physics?[28,3,2]:img===SPRITES.discoveries?[34,5,3]:null;
   if(original){
    assert.ok(clipped,'Faces and fabrics always use a silhouette clip');
    const [offset,n,r]=original,cell=img.naturalWidth/n,H=img.naturalHeight/r;
    const col=Math.floor((sx+.00001)/cell),row=Math.floor((sy+.00001)/H);
    const index=offset+col+n*row;
    assert.ok(sx>=0&&sy>=0&&sx+w<=img.naturalWidth+.00001&&sy+h<=img.naturalHeight+.00001);
    assert.equal(SPRITES[CAST[index].atlas],img);
    if(w===cell){
     assert.deepEqual(clipped,CAST[index].outline);
     assert.ok(clipped.filter(o=>o[0]==='Q'||o[0]==='C').length>6,'head follows the outline, no frame');
     assert.equal(h,H);assert.equal(sx,col*cell);assert.equal(sy,row*H);
     canvas.cells.push(index)
    }else{
     assert.ok(w<=70&&h<=71);
     assert.ok(sx+w<=(col+1)*cell+.00001&&sy+h<=(row+1)*H+.00001);canvas.swatches.push(index)
    }
   }
   if(img===SPRITES.units)assert.ok(sy>=1086,'no mechanical replacement for an actor')},
  save(){canvas.stack++;stack.push(clipped)},restore(){canvas.stack--;clipped=stack.pop()},
  translate(x,y){origin={x,y}},
  scale(x,y){if(y===.98||y===.92)canvas.bodies.push({...origin,yScale:y})},
  fillText(s,x,y){canvas.text.push({s,x,y})},
  beginPath(){canvas.paths++;outline=[]},fill(){canvas.paints.push(this.fillStyle)},stroke(){canvas.paints.push(this.strokeStyle)}
 },{get:(obj,k)=>k in obj?obj[k]:noop});canvas.getContext=()=>ctx;
 return canvas
}
function checkMap(g,id){
 const canvas=recorder(),scene=new Painter(canvas,recorder(384,216));
 scene.set(g,id);scene.overview=true;scene.frame(performance.now()+150);
 assert.equal(canvas.bodies.length,g.players.length);assert.equal(canvas.stack,0);
 const expected=[];
 for(const [n,body] of canvas.bodies.entries()){
  const unit=g.players.find(p=>p.x===body.x&&p.y===body.y);
  expected.push(ids.indexOf(unit.hero));
 }
 assert.deepEqual(canvas.cells,expected);assert.deepEqual(canvas.swatches,expected);
 for(const p of g.players){
  assert.ok(canvas.bodies.some(f=>f.x===p.x&&f.y===p.y&&f.yScale===(id===p.id?.98:.92)));
  if(p.id!==id)assert.equal(scene.identify({x:p.x,y:p.y-46})?.id,p.id)
 }
}
test('49 individually dressed scientist rigs render on both teams and in all arenas from the same character set',()=>{
 const signatures=new Set();
 for(const hero of ids){
  const card=recorder(488,544);drawModelCard(card,hero,'walk',.5,SPRITES);
  assert.deepEqual(card.cells,[ids.indexOf(hero)]);assert.deepEqual(card.swatches,card.cells);assert.ok(card.paths>70);
  signatures.add(card.paints.join(''));assert.equal(card.stack,0);
  assert.equal(HEROES.find(p=>p.id===hero).name,['뉴턴','테슬라','아인슈타인','퀴리','멘델레예프','라부아지에','다윈','멘델','파스퇴르','베게너','허턴','마리 타프','토머스 영','패러데이','보어','맥스웰','보일','르샤틀리에','호지킨','아보가드로','슐라이덴','잉엔하우스','매클린톡','플레밍','레만','로렌츠','케플러','헤스','호킹','갈릴레이','러더퍼드','하이젠베르크','슈뢰딩거','파인만','돌턴','분젠','아레니우스','루이스','졸리오퀴리','훅','린네','제너','프랭클린','마굴리스','애닝','모호로비치치','쾨펜','리빗','허블'][ids.indexOf(hero)]);
  for(const team of [0,1])for(const m of PLAYFIELDS){
   const g=makeGame([{id:'me',team,hero,name:'선택'}],7,m.id);tick(g);
   checkMap(snapshot(g),'me')
  }
 }
 assert.equal(signatures.size,49)
});
test('Opposite foot plants, different knee positions, arm extension and draw order in the walking rig',()=>{
 const a=poseAt(0,true),b=poseAt(Math.PI/12.35,true),c=poseAt(1,false,.12);
 assert.ok(a.front.foot[1]<a.back.foot[1]);assert.ok(b.front.foot[1]>b.back.foot[1]);
 assert.notDeepEqual(a.front.knee,b.front.knee);assert.ok(c.attack>.75);assert.equal(poseAt(0,false).attack,0);
 for(const h of people){
  const canvas=recorder();
  for(const t of [0,.16,.25,.74])drawResearcher(canvas.getContext(),h,130,160,1,t,true,t,-1,SPRITES[CAST[ids.indexOf(h)].atlas]);
  assert.deepEqual(canvas.cells,Array(4).fill(ids.indexOf(h)));
  assert.ok(canvas.paths>300);assert.equal(canvas.stack,0)
 }
});
test('All 196 spells render aiming, live actions and impact phases using the selected scientist without frame-state leaks',()=>{
 for(const h of ids)for(let i=0;i<4;i++)for(const t of [.3,.88,1.34,1.9]){
  const lab=recorder(860,436);showSpellSample(lab,h,i,'grove',t);
  assert.equal(lab.stack,0);
  assert.equal(lab.bodies.filter(o=>o.yScale===.98).length,1);
  assert.ok(lab.cells.includes(ids.indexOf(h)));
 }
});
test('Aiming only uses translucent markings',()=>{
 for(const hero of ids){
  const g=makeGame([{id:'me',name:'입력',team:0,hero}],33),p=g.players[0];
  for(let i=0;i<4;i++){
   const canvas=recorder(),q=prepareShot(g,p,i,{x:p.x+65,y:p.y});
   drawCastGuide(canvas.getContext(),p,q,.1,1);
   for(const v of canvas.paints)assert.ok(/^#[0-9a-f]{8}$/i.test(v)&&parseInt(v.slice(-2),16)<=160,v)
  }
 }
});
test('Online picks survive changing scientists and two players using the same portrait',()=>{
 const room=new RoomSession('LAB234'),clients=[];
 try{
  for(let i=0;i<8;i++){
   const c={send(s){const m=JSON.parse(s);if(m.type==='welcome')this.id=m.id;if(m.type==='game')this.state=m.state}};
   clients.push(c);room.attach(c,i?'join':'create');
   room.message(c,JSON.stringify({type:'join',name:'연구원'+i,hero:'newton',map:'rift'}));
   room.message(c,JSON.stringify({type:'select',hero:ids[i===7?1:i+1]}));
  }
  room.message(clients[0],JSON.stringify({type:'start'}));
  for(const [i,c] of clients.entries()){
   assert.equal(c.state.players.find(p=>p.id===c.id).hero,ids[i===7?1:i+1]);
   checkMap(c.state,c.id);
  }
 }finally{room.reset()}
});

test('The equipped hand reaches out on a strike and every scientist uses an individual matte',()=>{
 assert.deepEqual(CAST.map(m=>m.id),people);
 for(const [i,m] of CAST.entries()){
  assert.equal(m.atlas,i<12?'roster':i<28?'scientists':i<34?'physics':'discoveries');
  assert.equal(m.index,i<12?i:i<28?i-12:i<34?i-28:i-34);
  if(i<28)assert.equal(m.tool,HEROES[i].theme);
  else assert.equal(m.tool,[28,23,14,24,29,30,25,31,32,33,34,18,19,26,35,36,37,21,22,38,39][i-28]);
  assert.equal(!!m.seated,m.id==='hawking');
  if(i>=12){
   assert.equal(m.light,HEROES[i].color);
   assert.ok(m.swatch&&m.drop&&m.cy&&m.ratio);
   assert.ok(m.outline.length>=10)
  }
 }
 assert.equal(new Set(CAST.map(m=>JSON.stringify(m.outline))).size,49);
 const idle=poseAt(0,false),attack=poseAt(0,false,.12);
 assert.ok(attack.far.wrist[0]>idle.far.wrist[0]+19);
 assert.ok(attack.far.wrist[1]<idle.far.wrist[1]-7);
 assert.deepEqual(poseAt(0,false,.6),idle);
 for(const hero of people){
  const card=recorder(832,540);
  for(const phase of ['idle','walk','attack'])drawModelCard(card,hero,phase,.42,SPRITES,SPRITES.grove);
  assert.deepEqual(card.cells,Array(3).fill(ids.indexOf(hero)));
  assert.equal(card.stack,0);
 }
});
test('The same cached face is reused only for the same scientist and is always paired with the correct garment',()=>{
 const cache=[];
 globalThis.OffscreenCanvas=class {constructor(w,h){const el=recorder(w,h);cache.push(el);return el}};
 try{
  for(const h of people)for(const t of [.031,.24,.91]){
   const el=recorder();drawResearcher(el.getContext(),h,160,170,.98,t,true,t,t>.3?-1:1,SPRITES[CAST[ids.indexOf(h)].atlas]);
   assert.equal(el.stack,0)
  }
  assert.deepEqual(cache.flatMap(el=>el.cells),people.map((_,i)=>i));
  assert.deepEqual(cache.flatMap(el=>el.swatches),people.map((_,i)=>i));
  assert.ok(cache.every(el=>el.stack===0));
 }finally{delete globalThis.OffscreenCanvas}
});

test('All subjects offer every role, including six physics and five recruits in each other field',()=>{
 assert.equal(new Set(ids).size,49);
 for(const f of ['물리학','화학','생명과학','지구과학']){
  const set=HEROES.filter(h=>h.field===f);
  assert.equal(set.length,f==='물리학'?13:12);
  assert.equal(set.filter(h=>h.newIndex!==undefined).length,f==='물리학'?6:5);
  assert.equal(set.filter(h=>h.portrait!==undefined&&h.newIndex===undefined).length,4);
  assert.equal(new Set(set.map(h=>h.role)).size,4);
 }
 for(const r of ['탱커','원거리','제어','치유'])assert.equal(HEROES.filter(h=>h.role===r).length,r==="원거리"?13:12);
 assert.equal(new Set(HEROES.flatMap(h=>h.skills.map(s=>s.name))).size,196);
 assert.equal(new Set(ids.map(portraitCss)).size,49);
 const icons=new Set();
 for(const [i,h] of HEROES.entries()){
  assert.match(palette[i],/^#[a-f0-9]{6}$/i);
  if(i<12)continue;
  if(i>=28){
   const [key,j,n,m]=i<34?['physics',i-28,3,2]:['discoveries',i-34,5,3];
   assert.ok(portraitCss(h.id).includes('var(--art-'+key+')'));
   assert.ok(portraitCss(h.id).includes('background-position:'+(j%n/(n-1)*100)+'% '+(Math.floor(j/n)/(m-1)*100)+'%'));
   const icons=h.skills.map((_,j)=>iconFor(h.id,j));
   assert.ok(icons.every(i=>Number.isInteger(i)&&i>=0&&i<48));assert.equal(new Set(icons).size,4);
   continue;
  }
  assert.ok(portraitCss(h.id).includes('var(--art-scientists)'));
  assert.ok(portraitCss(h.id).includes('background-position:'+(i%4/3*100)+'% '+(Math.floor((i-12)/4)/3*100)+'%'));
  for(let j of [0,3])icons.add(iconFor(h.id,j));
 }
 assert.ok([...icons].every(i=>Number.isInteger(i)&&i>=0&&i<48));
 assert.deepEqual([...icons].filter(n=>n>=24),Array.from({length:24},(_,i)=>i+24));
});
test('Both teams see the selected recruits, including after leaving and resuming a match',()=>{
 for(let start=12;start<49;start+=4){
  const r=new RoomSession('TEAM23');
  const add=(i,token)=>{
   const c={send(raw){const x=JSON.parse(raw);this[x.type]=x}};
   r.attach(c,!token&&!i?'create':'join');
   r.message(c,JSON.stringify({type:'join',token,hero:'newton',name:'과학자'+i}));
   if(!token)r.message(c,JSON.stringify({type:'select',hero:ids[12+(start+i)%37]}));
   return c;
  };
  try{
   const people=Array.from({length:8},(_,i)=>add(i));
   r.message(people[0],JSON.stringify({type:'start'}));
   r.detach(people[2]);people[2]=add(2,people[2].welcome.token);r.step();
   for(const c of people){
    for(const [i,p] of people.entries())assert.equal(c.game.state.players.find(q=>q.id===p.welcome.id).hero,ids[12+(start+i)%37]);
    checkMap(c.game.state,c.welcome.id)
   }
  }finally{r.reset()}
 }
});
test('All 49 picks can appear as AI teammates and opponents across seeds',()=>{
 const seen=[new Set(),new Set()];
 for(let seed=0;seed<500;seed++)for(const p of makeGame([],seed*619).players)seen[p.team].add(p.hero);
 assert.deepEqual(seen[0],new Set(ids));assert.deepEqual(seen[1],new Set(ids))
});
