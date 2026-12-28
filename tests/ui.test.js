import test from 'node:test';
import {createRoomChat} from '../public/chat.js';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';

const noop=()=>{};
class Element{
 constructor(id=''){
  this.id=id;this.value=id==='roleFilter'?'전체':'';this.style={setProperty:noop};
  this.classList={toggle:noop,add:noop,remove:noop};this.dataset={};this.listeners={};this.nodes={};
  this.hidden=['battleView','endOverlay'].includes(id);this.textContent='';this.innerHTML='';
 }
 addEventListener(name,fn){this.listeners[name]=fn}
 setAttribute(k,v){this[k]=v}
 click(){this.onclick?.()}
 focus(){this.focused=true}
 blur(){this.focused=false}
 append(...nodes){(this.chatChildren??=[]).push(...nodes)}
 getContext(){return {canvas:this}}
 querySelector(key){return this.nodes[key]||=(new Element())}
 querySelectorAll(){
  if(this.parsed===this.innerHTML)return this.children;
  this.parsed=this.innerHTML;
  return this.children=[...this.innerHTML.matchAll(/data-(\w+)="([^"]+)"/g)].map(m=>{
   const e=new Element();e.dataset[m[1]]=m[2];e.parentElement=new Element();return e;
  });
 }
}
test('standalone game starts offline with embedded art, map and hero selection, and Korean keyboard controls',()=>{
 const temp=fs.mkdtempSync(join(tmpdir(),'arena-v16-')),file=join(temp,'demo.html');
 try{
  execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/build-demo.js',import.meta.url)),file]);
  const html=fs.readFileSync(file,'utf8');
  assert.equal(html.match(/data:image\/webp;base64,/g)?.length,19);
  assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href=|^import /m);
  const script=new Script(html.split('<script>')[1].split('</script>')[0]);
  const document=new Element(),elements={};
  const get=id=>elements[id]||=(new Element(id));
  document.getElementById=get;document.createElement=tag=>new Element(tag);document.querySelector=()=>null;document.body=get('body');document.documentElement=get('root');
  let heartbeat;
  const env={document,window:{scrollTo:noop},performance,crypto,cancelAnimationFrame:noop,requestAnimationFrame:noop,
    Image:class{set src(value){this._src=value;this.onload()} get src(){return this._src}},
    location:{protocol:'file:'},setTimeout:noop,clearTimeout:noop,setInterval:fn=>heartbeat=fn,clearInterval:noop};
  script.runInNewContext(env);
  assert.ok(get('onlineOptions').hidden);assert.ok(!get('fileHint').hidden);
  const buttons=id=>get(id).querySelectorAll('button');
  assert.equal(buttons('heroGrid').length,49);assert.equal(buttons('maps').length,3);
  const fields=['물리학','화학','생명과학','지구과학'];
  const all=new Set(),skillImages=new Set();
  const skillStyles=el=>[...el.innerHTML.matchAll(/style="(background-image:var\(--art-(?:icons|spectra|w[0-4])\);[^"]+)"/g)].map(m=>m[1]);
  for(const subject of fields){
   buttons('fieldFilter').find(b=>b.dataset.field===subject).click();
   assert.equal(get('heroCount').textContent,subject==='물리학'?'13명':'12명');
   const members=buttons('heroGrid').map(b=>b.dataset.hero);
   assert.equal(members.length,subject==='물리학'?13:12);
   for(const hero of members){
    assert.ok(!all.has(hero));all.add(hero);
    buttons('heroGrid').find(b=>b.dataset.hero===hero).click();
    assert.equal(buttons('heroDetail').length,4);
    const displayed=skillStyles(get('heroDetail'));
    assert.equal(displayed.length,4);
    for(const image of displayed)skillImages.add(image);
    assert.ok(get('heroClass').innerHTML.includes(subject));
    const explanations=new Set();
    for(const button of buttons('heroDetail')){
     button.click();explanations.add(get('principle').textContent);
     assert.equal(get('sourceLink').hidden,members.indexOf(hero)<3);
    }
    assert.equal(explanations.size,4);
    if(members.indexOf(hero)>2){
     assert.ok(get('heroTitle').textContent.length>2);
     assert.ok(get('principle').textContent.length>10);
     assert.match(get('sourceLink').href,/^https:/);
     assert.match(get('heroArt').innerHTML,/--art-(scientists|physics|discoveries)/);
     assert.equal(get('heroDetail').innerHTML.match(/--art-(icons|spectra)/g).length,4)
    }
   }
   for(const role of ['탱커','원거리','제어','치유']){
    get('roleFilter').value=role;get('roleFilter').onchange();
    assert.ok(buttons('heroGrid').length>=1);
    assert.ok(buttons('heroGrid').every(b=>members.includes(b.dataset.hero)))
   }
   get('roleFilter').value='전체';get('roleFilter').onchange()
  }
  assert.equal(all.size,49);
  get('resetRoster').click();get('newOnly').click();
  assert.equal(buttons('heroGrid').length,21);
  for(const [text,expected] of [['파이만','feynman'],['하이젠베르트','heisenberg'],['알렉산더 슈뢰딩거','schrodinger'],['호킹 복사','hawking'],['사진 51','franklin'],['케플러',null]]){
   get('searchScientist').value=text;get('searchScientist').oninput();
   assert.equal(buttons('heroGrid').length,expected?1:0);
   if(expected)assert.equal(buttons('heroGrid')[0].dataset.hero,expected)
  }
  get('resetRoster').click();assert.equal(buttons('heroGrid').length,49);
  buttons('fieldFilter').find(b=>b.dataset.field==='전체').click();
  buttons('heroGrid').find(b=>b.dataset.hero==='tesla').click();
  assert.equal(skillImages.size,196);
  buttons('maps').find(b=>b.dataset.map==='rift').click();
  assert.equal(get('heroName').textContent,'테슬라');assert.match(get('ability').innerHTML,/교류 방전/);
  assert.equal(get('heroTitle').textContent,'Nikola Tesla');
  assert.match(get('heroArt').innerHTML,/니콜라 테슬라 초상화/);
  assert.match(get('heroArt').innerHTML,/var\(--art-roster\)/);
  get('modelDialog').showModal=()=>{get('modelDialog').open=true};
  get('modelBtn').click();
  assert.ok(get('modelDialog').open);assert.match(get('modelTitle').textContent,/니콜라 테슬라/);
  assert.match(get('modelPhoto').innerHTML,/var\(--art-roster\)/);
  assert.equal(get('modelName').textContent,'테슬라');get('modelDialog').open=false;
  assert.equal(get('researchNote').hidden,false);
  for(const [id,label] of [['hawking','스티븐 호킹'],['franklin','로절린드 프랭클린'],['hubble','에드윈 허블']]){
   buttons('heroGrid').find(b=>b.dataset.hero===id).click();
   get('modelBtn').click();
   assert.equal(get('modelTitle').textContent,label+' · 전장 모습');
   assert.equal(get('modelCanvas')['aria-label'],label+' 전신 캐릭터');
   assert.match(get('fieldType').textContent,id==='hawking'?/휠체어/:/걷기/);
   get('modelDialog').open=false;
  }
  buttons('heroGrid').find(b=>b.dataset.hero==='bohr').click();get('modelBtn').click();
  assert.equal(get('researchNote').hidden,false);assert.match(get('researchTopic').textContent,/보어/);
  assert.match(get('fieldType').textContent,/보어의 걷기와 기본 공격/);
  assert.equal(get('modelCanvas')['aria-label'],'닐스 보어 전신 캐릭터');
  assert.match(get('researchSkills').innerHTML,/n=3·4·5·6/);
  assert.deepEqual(skillStyles(get('researchSkills')),skillStyles(get('heroDetail')));
  assert.match(get('bioLink').href,/^https:/);
  assert.match(get('modelPhoto').innerHTML,/--art-(scientists|physics|discoveries)/);
  get('modelDialog').open=false;get('practice').click();heartbeat();
  assert.match(get('playerHud').innerHTML,/보어/);
  assert.deepEqual(skillStyles(get('skillbar')),skillStyles(get('heroDetail')));
  assert.match(get('playerHud').innerHTML,/--art-(scientists|physics|discoveries)/);
  assert.match(get('skillbar').innerHTML,/수소 선 스펙트럼/);
  get('leaveConfirm').click();buttons('heroGrid').find(b=>b.dataset.hero==='tesla').click();
  assert.equal(html.match(/data:audio\/mpeg;base64,/g)?.length,4);
  get('practice').click();
  assert.ok(get('playerHud').innerHTML.includes('테슬라'));
  assert.equal(get('roomChat').hidden,false);assert.equal(get('roomChat').dataset.stage,'play');
  get('chatLaunch').click();assert.equal(get('chatPanel').hidden,false);
  assert.match(get('chatScope').textContent,/나만 보는 연습/);
  get('chatInput').value='테슬라 채팅 🔬';get('chatInput').listeners.input();
  get('chatForm').onsubmit({preventDefault:noop});
  assert.equal(get('chatLog').chatChildren[0].chatChildren[1].textContent,'테슬라 채팅 🔬');
  for(let i=0;i<12;i++)heartbeat();
  get('chatClose').click();
  assert.equal(get('matchMode').textContent,'잿불 협곡');assert.equal(get('clock').textContent,'07:59');
  assert.equal(get('battleView').hidden,false);
  assert.equal(buttons('skillbar').length,4);assert.ok(buttons('skillbar').every(b=>b.dataset.state==='locked'));
  assert.equal(get('enText').textContent,'43 / 180');assert.equal(get('rate').textContent,'EN +36/s');
  document.listeners.keydown({key:'ㅂ',code:'KeyQ',preventDefault:noop});
  assert.match(get('battleFeedback').textContent,/Lv.2/);
  document.listeners.keydown({key:'f',code:'KeyF',preventDefault:noop});heartbeat();assert.equal(get('focusBox').hidden,true);
  get('overview').click();assert.equal(get('overview').textContent,'내 위치');
  get('leaveConfirm').click();assert.ok(get('battleView').hidden);assert.equal(get('roomChat').hidden,true);
  // Exercise the same modal buttons used by the desktop standalone and Worker client.
  const key=(code,key=code)=>document.listeners.keydown({key,code,preventDefault:noop});
  const show=id=>{get(id).showModal=()=>get(id).open=true;get(id).close=()=>{get(id).open=false;get(id).listeners.close?.()}};
  for(const id of ['manual','graphics','store','spellDialog'])show(id);
  get('bookBtn').click();assert.equal(buttons('shelf').length,49);assert.match(get('entry').innerHTML,/고전압 코일/);
  assert.deepEqual(skillStyles(get('entry')).slice(0,4),skillStyles(get('heroDetail')));
  get('lookup').value='멘델레예프';get('lookup').oninput();assert.equal(buttons('shelf').length,1);assert.match(get('entry').innerHTML,/구리 부메랑/);
  get('manual').close();get('gfxBtn').click();assert.equal(buttons('gfxBody').length,5);buttons('gfxBody')[2].click();get('graphics').close();
  buttons('heroGrid').find(b=>b.dataset.hero==='mendeleev').click();
  get('previewBtn').click();buttons('sampleSkills')[1].click();assert.equal(get('moduleShow').hidden,false);get('moduleShow').onchange({target:{value:'1'}});assert.match(get('spellInfo').innerHTML,/구리 부메랑/);
  assert.match(get('spellInfo').innerHTML,/--art-w1/);assert.equal(buttons('moduleTiles').length,6);
  buttons('moduleTiles')[5].click();assert.match(get('spellInfo').innerHTML,/헬륨 부력/);
  assert.match(get('spellInfo').innerHTML,/--art-w4/);
  buttons('moduleTiles')[0].click();assert.doesNotMatch(get('spellInfo').innerHTML,/헬륨 부력/);
  assert.deepEqual(skillStyles(get('sampleSkills')),skillStyles(get('heroDetail')));
  get('versus').click();heartbeat();
  assert.equal(get('rightStage').hidden,false);
  assert.match(get('rightSpell').textContent,/궁극기 R.*원소 연쇄/);
  assert.match(get('leftSpell').textContent,/기본 W.*규칙 배열/);
  for(let i=1;i<=5;i++){
   buttons('moduleTiles')[i].click();heartbeat();
   assert.ok(get('leftSpell').textContent.includes('교체 W'+i));
   assert.match(get('rightSpell').textContent,/원소 연쇄/);
   assert.equal(get('labToggle').hidden,true);
  }
  get('versus').click();
  assert.equal(get('rightStage').hidden,true);assert.equal(get('labToggle').hidden,false);
  get('versus').click();buttons('sampleSkills')[2].click();
  assert.equal(get('rightStage').hidden,true);
  
  get('spellDialog').close();
  get('rangeBtn').click();heartbeat();assert.equal(get('range').hidden,false);assert.match(get('measure').innerHTML,/DPS/);
  assert.equal(buttons('gearBar').length,6);key('KeyP');assert.ok(get('store').open);assert.equal(buttons('shelves').length,18);
  const shelf=get('shelves').innerHTML;
  assert.equal((shelf.match(/--art-gear/g)||[]).length,13); // two sale buttons plus eleven items
  for(let i=0;i<5;i++)assert.ok(shelf.includes('--art-w'+i));
  assert.equal((get('gearBar').innerHTML.match(/class="artTile/g)||[]).length,6);
  assert.match(get('entry').innerHTML,/--art-w1/);
  const purchase=id=>{buttons('shelves').find(b=>b.dataset.offer===id).click();assert.match(get('purchase').innerHTML,/구매 확인/);get('buyNow').click();assert.match(get('tradeMsg').textContent,/거래 완료/)};
  purchase('2-1');assert.match(get('skillbar').innerHTML,/구리 부메랑/);assert.match(get('gearBar').innerHTML,/--art-w1/);assert.match(get('skillbar').innerHTML,/--art-w1/);
  purchase('2-4');assert.doesNotMatch(get('gearBar').innerHTML,/--art-w1/);
  assert.match(get('gearBar').innerHTML,/--art-w4/);assert.match(get('skillbar').innerHTML,/--art-w4/);
  assert.doesNotMatch(get('skillbar').innerHTML,/구리 부메랑/);
  purchase('0-1');purchase('5-0');key('KeyP');assert.ok(!get('store').open);
  key('Digit3','3');assert.match(get('boons').innerHTML,/속도 포션/);
  key('Tab','Tab');assert.equal(get('board').hidden,false);document.listeners.keyup({code:'Tab'});assert.ok(get('board').hidden);
  key('KeyY');heartbeat();assert.match(get('cam').textContent,/자유/);key('KeyC');heartbeat();assert.match(get('cam').textContent,/고정/);
  get('leaveConfirm').click();get('practice').click();get('shopBtn').click();purchase('3-0');assert.equal(get('money').textContent,'70 RP');
  get('store').close();key('KeyG');assert.equal(buttons('pings').length,6);key('Escape','Escape');assert.ok(get('pings').hidden);get('leaveConfirm').click();

 }finally{fs.rmSync(temp,{recursive:true,force:true})}
});

test('live HUD waits for mouse confirmation, cancels without casting, supports touch, wheel and instant shields',async()=>{
 const engine=await import('../public/engine.js');
 globalThis.Image=class {set src(val){this._src=val;this.onload()}get src(){return this._src}};
 const art=await import('../public/art.js');
 const {ArenaAudio}=await import('../public/audio.js'),{drawModelCard}=await import('../public/people.js');
 const document=new Element(),elements={},get=id=>elements[id]||=(new Element(id));
 document.getElementById=get;document.createElement=tag=>new Element(tag);document.querySelector=()=>null;document.body=get('body');document.documentElement=get('root');
 const arena=get('arena');arena.clientWidth=1220;arena.clientHeight=630;
 arena.getBoundingClientRect=()=>({left:0,top:0,right:1220,bottom:630,width:1220,height:630});
 let client,frame;
 class FakeSocket{
  static OPEN=1;
  constructor(){this.messages=[];this.readyState=1;client=this}
  send(data){this.messages.push(JSON.parse(data))}
  receive(data){this.onmessage({data:JSON.stringify(data)})}
 }
 const window={devicePixelRatio:1,scrollTo:noop};globalThis.window=window;
 const mockCanvas=c=>new Proxy({canvas:c,createRadialGradient(){return {addColorStop:noop}},createLinearGradient(){return {addColorStop:noop}}},{get:(obj,k)=>k in obj?obj[k]:noop});
 for(const el of [arena,get('mini')])el.getContext=()=>mockCanvas(el);
 const code=fs.readFileSync(new URL('../public/game.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
 new Script(code).runInNewContext({...art,...engine,...await import('../public/protection.js'),...await import('../public/catalog.js'),ArenaAudio,drawModelCard,createRoomChat,document,window,performance,crypto,WebSocket:FakeSocket,location:{protocol:'https:',host:'test.invalid'},setTimeout:noop,clearTimeout:noop,clearInterval:noop,requestAnimationFrame:f=>frame=f,sessionStorage:{},localStorage:{getItem:()=>null,setItem:noop}});
 get('create').click();client.onopen();client.receive({type:'welcome',id:'tester',code:'GAME23',token:'test'});
 const g=engine.makeGame([{id:'tester',hero:'tesla',name:'연구원',team:0}],2,'grove'),p=g.players[0];
 Object.assign(p,{level:6,energy:180,x:1600,y:900});
 let drawTime=performance.now();const publish=()=>{client.receive({type:'game',state:engine.snapshot(g)});frame(drawTime+=110)};
 publish();
 p.invuln=g.time+1.4;publish();
 assert.match(get('boons').innerHTML,/부활 무적 · 1\.4초/);
 assert.equal(get('boons').innerHTML.match(/무적/g).length,1);
 p.invuln=0;publish();assert.doesNotMatch(get('boons').innerHTML,/무적/);
 const key=(code,key=code)=>document.listeners.keydown({code,key,preventDefault:noop});
 const evt=(x,y,button=0,kind='mouse')=>({clientX:x,clientY:y,button,pointerType:kind,pointerId:7,preventDefault:noop});
 // A delayed frame for the prior target must not leave the marker latched after recall.
 const guardian=g.beasts[0];
 Object.assign(guardian,{x:1790,y:900});publish();
 arena.onpointerdown(evt(800,315));
 assert.deepEqual(client.messages.at(-1),{type:'target',target:guardian.id});
 assert.equal(engine.command(g,p.id,client.messages.at(-1)),true);
 publish();assert.equal(get('focusBox').hidden,false);
 assert.match(get('focusBox').innerHTML,/수정 파수꾼/);
 key('KeyB');assert.equal(client.messages.at(-1).type,'recall');
 publish();
 assert.equal(engine.command(g,p.id,client.messages.at(-1)),true);
 publish();assert.equal(get('focusBox').hidden,true);

 assert.ok(p.recall>g.time);
 const casts=()=>client.messages.filter(v=>v.type==='cast');
 key('KeyQ','ㅂ');arena.onpointermove(evt(905,300));
 assert.equal(casts().length,0);assert.equal(get('aimPanel').hidden,false);
 frame(performance.now());key('Escape');assert.equal(get('aimPanel').hidden,true);
 key('KeyQ');key('KeyQ');assert.equal(get('aimPanel').hidden,true);
 key('KeyQ');arena.onpointerdown(evt(810,300,2));assert.equal(casts().length,0);assert.equal(get('aimPanel').hidden,true);
 key('KeyQ');arena.onpointerdown(evt(390,315));
 assert.equal(casts().length,1);assert.equal(casts()[0].skill,0);assert.ok(casts()[0].x<1600);
 key('KeyR');get('narrow').click();arena.listeners.wheel({deltaY:30,preventDefault:noop});
 assert.equal(get('sizeValue').textContent,'80%');assert.equal(casts().length,1);
 arena.onpointerdown(evt(855,315,0,'touch'));arena.onpointermove(evt(740,245,0,'touch'));frame(performance.now());
 assert.equal(casts().length,1);arena.onpointerup(evt(740,245,0,'touch'));
 assert.deepEqual(casts()[1],{type:'cast',skill:3,x:1730,y:830,spread:80});
 key('KeyW');assert.deepEqual(casts()[2],{type:'cast',skill:1});
 key('KeyE');arena.onpointerdown(evt(810,300,0,'touch'));arena.onpointercancel();
 assert.equal(casts().length,3);key('KeyR');p.hp=0;p.respawn=7;publish();
 assert.equal(get('aimPanel').hidden,true);assert.equal(casts().length,3);
});
