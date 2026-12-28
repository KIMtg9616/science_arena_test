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
for (const creature of ['shell','drake']) test('Click '+creature+' then Space or attack during latency, pursuit, combat, stop and death',async()=>{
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
 new Script(code).runInNewContext({...art,...engine,...await import('../public/protection.js'),...await import('../public/catalog.js'),Painter:class extends art.Painter{constructor(...args){super(...args);arena.scene=this}},ArenaAudio,drawModelCard,createRoomChat,document,window,performance,crypto,WebSocket:FakeSocket,location:{protocol:'https:',host:'test.invalid'},setTimeout:noop,clearTimeout:noop,clearInterval:noop,requestAnimationFrame:f=>frame=f,sessionStorage:{},localStorage:{getItem:()=>null,setItem:noop}});
 get('create').click();client.onopen();client.receive({type:'welcome',id:'tester',code:'GAME23',token:'test'});
 const g=engine.makeGame([{id:'tester',hero:'tesla',name:'연구원',team:0}],2,'rift'),p=g.players[0];
 Object.assign(p,{level:6,energy:180,x:1920,y:1080});
 const publish=()=>{client.receive({type:'game',state:engine.snapshot(g)});frame(performance.now()+110)};
 publish();
 const key=(code,key=code)=>document.listeners.keydown({code,key,preventDefault:noop});
 const evt=(x,y,button=0,kind='mouse')=>({clientX:x,clientY:y,button,pointerType:kind,pointerId:7,preventDefault:noop});

 const foe=g.players.find(o=>o.team===1),monster=g.beasts.find(o=>o.type===creature);
 Object.assign(foe,{x:p.x-55,y:p.y+35,bot:false});
 Object.assign(monster,{x:p.x+380,y:p.y,hx:p.x+380,hy:p.y});
 g.players=[p,foe];g.pickups=[];g.beasts=[monster];g.nextWave=Infinity;
 publish();
 const last=()=>client.messages.at(-1);
 const verify=()=>{
   assert.equal(last().type,'target');assert.equal(last().target,monster.id,'must preserve '+monster.id+' instead of '+last().target);
   assert.equal(engine.command(g,p.id,last()),true);
 };
 arena.onpointerdown(evt(990,283));
 assert.deepEqual(last(),{type:'target',target:monster.id});
 // The first two commands run before there is a single server round trip.
 key('Space',' ');verify();
 key('Space',' ');verify();
 // Text entry is a UI-only action while the existing Space target remains locked.
 const beforeChat=client.messages.length;
 key('Enter');assert.equal(get('chatPanel').hidden,false);assert.equal(get('chatInput').focused,true);
 for(const code of ['KeyQ','KeyW','KeyE','KeyR','Space','KeyF','KeyS','KeyB','KeyM','ArrowLeft','ArrowDown','ArrowRight','ArrowUp'])key(code);
 assert.equal(client.messages.length,beforeChat);
 assert.equal(p.target,monster.id);
 get('chatInput').value='QWER 한글 입력 중';get('chatInput').listeners.input();
 get('chatForm').onsubmit({preventDefault:noop});
 const message=last();assert.equal(message.type,'chat');assert.equal(message.text,'QWER 한글 입력 중');
 client.receive({type:'chat',message:{seq:1,sender:p.id,name:p.name,nonce:message.nonce,at:Date.now(),text:message.text}});
 assert.equal(get('chatInput').value,'');
 assert.equal(get('chatLog').chatChildren[0].chatChildren[1].textContent,message.text);
 key('Escape');assert.equal(get('chatPanel').hidden,true);assert.equal(get('chatInput').focused,false);
 key('Space',' ');verify();
 key('KeyQ');assert.equal(get('aimPanel').hidden,false);
 get('chatLaunch').click();assert.equal(get('aimPanel').hidden,true);
 get('chatClose').click();key('Space',' ');verify();
 for(let k=0;k<14;k++){
   engine.tick(g);publish();
   assert.equal(p.target,monster.id);assert.equal(foe.hp,foe.maxHp);
   if(k%3===0){key('Space',' ');verify()}
 }
 assert.ok(monster.hp<monster.maxHp);
 assert.match(get('focusBox').innerHTML,new RegExp(engine.EFFECTS[creature].name));
 const until=client.messages.length;
 key('KeyS');assert.equal(last().type,'stop');
 key('Space',' ');key('Space',' ');
 assert.equal(client.messages.length,until+1,'stop clears the intent immediately');
 engine.command(g,p.id,last());publish();
 assert.ok(get('focusBox').hidden);
 const view=arena.scene.view,seen=arena.scene.drawn?.get(monster.id)??monster;
 arena.onpointerdown(evt((seen.x-view.x)*1220/view.w,(seen.y-38-view.y)*630/view.h));
 verify();publish();
 monster.hp=1;p.atkCd=0;engine.tick(g);publish();
 assert.equal(monster.hp,0);
 const end=client.messages.length;
 key('Space',' ');key('Space',' ');
 assert.equal(client.messages.length,end,'Space never chooses a new enemy after a kill');
 assert.ok(get('focusBox').hidden);
});
