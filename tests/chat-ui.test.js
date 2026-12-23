import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as sleep} from 'node:timers/promises';
import {createRoomChat} from '../public/chat.js';
import {RoomSession} from '../src/room.js';
class Element {
 constructor(id,doc){
  this.id=id;this.doc=doc;this.value='';this.children=[];this.dataset={};this.hidden=true;
  this.scrollTop=0;this.clientHeight=150;this.style={setProperty(){}};
  this.classList={toggle(){},remove(){},add(){}};this.events={};
 }
 set textContent(s){this.text=s;this.children=[]}
 get textContent(){return this.text}
 get firstElementChild(){return this.children[0]}
 get scrollHeight(){return this.children.length*52}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 remove(){this.parent.children.splice(this.parent.children.indexOf(this),1)}
 setAttribute(name,value){this[name]=value}
 addEventListener(evt,fn){this.events[evt]=fn}
 contains(el){return el===this||el?.parent&&this.contains(el.parent)}
 focus(){this.doc.active=this}
 blur(){if(this.doc.active===this)this.doc.active=null}
}
function ui(t,transport,win){
 const elements={};
 const doc={defaultView:win,events:{},getElementById:id=>elements[id]??=new Element(id,doc),createElement:k=>new Element(k,doc),addEventListener(k,fn){this.events[k]=fn}};
 const get=doc.getElementById;doc.body=get('body');
 const out=[];
 const chat=createRoomChat(doc,packet=>{out.push(packet);return transport?.(packet)??true},()=>{});
 const input=get('chatInput'),log=get('chatLog'),launch=get('chatLaunch');
 get('roomChat').append(get('chatPanel'),launch);get('chatPanel').append(input,log);
 const type=text=>{input.value=text;input.events.input()};
 const press=key=>chat.key({key,target:input,preventDefault(){}});
 const submit=()=>get('chatForm').onsubmit({preventDefault(){}});
 t.after(()=>chat.reset());
 return {get,input,log,chat,launch,out,type,press,submit,doc}
}
const greeting={code:'ABC234',id:'a'};
const sample=(seq,text='내용')=>({seq,name:'다른 참가자',sender:'b',text,at:1700000000000+seq});

test('Enter after a pointer attack opens chat without repeating the attack, and Tab preserves keyboard navigation',t=>{
 const {get,chat,doc,press}=ui(t);
 chat.enter(greeting);chat.setStage('play');
 const attack=get('attack');attack.closest=s=>s==='button'?attack:null;
 let prevented=0;
 const enter=()=>chat.key({key:'Enter',target:attack,preventDefault(){prevented++}});
 doc.events.pointerdown({target:attack});
 assert.equal(enter(),true);assert.equal(prevented,1);assert.equal(get('chatPanel').hidden,false);
 press('Escape');press('Tab');
 assert.equal(enter(),false);assert.equal(prevented,1);assert.equal(get('chatPanel').hidden,true);
});

test('One persistent chat panel retains its draft and unread count between the lobby, game, result and rematch',t=>{
 const {chat,launch,input,get,log,doc,type,press}=ui(t);
 chat.enter(greeting);chat.add(sample(1,'<b>그대로</b>'));
 assert.equal(get('chatUnread').textContent,'1');
 assert.equal(log.children[0].children[1].textContent,'<b>그대로</b>');
 assert.equal(log.children[0].children[1].children.length,0);
 launch.onclick();assert.equal(doc.active,input);assert.ok(get('chatUnread').hidden);
 type('중간 원고');chat.setStage('play');chat.setStage('result');chat.setStage('lobby');
 assert.equal(input.value,'중간 원고');assert.equal(log.children.length,1);
 assert.equal(press('Escape'),true);assert.equal(get('chatPanel').hidden,true);
 press('Enter');assert.equal(get('chatPanel').hidden,false);
 doc.events.pointerdown({target:input});assert.equal(get('chatPanel').hidden,false);
 doc.events.pointerdown({target:get('arena')});assert.equal(get('chatPanel').hidden,true);
 chat.enter({code:'NEW234',id:'b'});assert.equal(input.value,'');assert.equal(log.children.length,0);
 assert.equal(get('chatCode').textContent,'NEW234');
 chat.reset();assert.equal(get('roomChat').hidden,true);
});
test('IME confirmation does not send a message. Only a later Enter sends, with draft cleared on receipt',async t=>{
 const {chat,launch,input,log,type,press,submit,out}=ui(t);
 chat.enter(greeting);launch.onclick();input.events.compositionstart();type('과학 실험 🧪');
 let stopped=false;input.events.keydown({key:'Enter',isComposing:true,stopPropagation(){stopped=true}});
 submit();press('Escape');assert.equal(out.length,0);assert.ok(stopped);assert.equal(launch.hidden,true);
 input.events.compositionend();submit();assert.equal(out.length,0);
 await sleep(10);submit();submit();assert.equal(out.length,1);assert.equal(input.value,'과학 실험 🧪');
 assert.deepEqual(Object.keys(out[0]).sort(),['nonce','text','type']);
 const ack={...sample(1,out[0].text),sender:'a',nonce:out[0].nonce};
 chat.add(ack);chat.add(ack);
 assert.equal(input.value,'');assert.equal(log.children.length,1);
 assert.equal(log.children[0].className,'chat-message own');
});
test('Reconnection acknowledges an interrupted send without losing newer typing or duplicating retained messages',t=>{
 const {chat,get,input,launch,type,submit,log,out}=ui(t);
 chat.enter(greeting);launch.onclick();type('하나');submit();
 chat.offline();type('둘');submit();assert.equal(out.length,1);
 assert.equal(get('chatSend').disabled,true);
 const original={...sample(1,'하나'),sender:'a',nonce:out[0].nonce};
 chat.enter({...greeting,chat:[original,sample(2)]});
 assert.equal(input.value,'둘');assert.equal(log.children.length,2);
 submit();const packet=out.at(-1);chat.fail(packet.nonce,'전송 실패');submit();
 assert.equal(out.length,3);assert.equal(out[2].nonce,packet.nonce);
 chat.offline();chat.enter({...greeting,chat:[original,sample(2),{...sample(3,'둘'),sender:'a',nonce:packet.nonce}]});
 assert.equal(input.value,'');assert.equal(log.children.length,3);
 assert.equal(get('chatError').hidden,true)
});
test('The oldest bubbles are discarded at 80, scrolling back stops auto-follow and moving to latest marks as read',t=>{
 const {chat,get,launch,log}=ui(t);
 chat.enter(greeting);for(let i=1;i<91;i++)chat.add(sample(i));
 assert.equal(log.children.length,80);assert.equal(log.children[0].dataset.seq,11);
 assert.equal(get('chatUnread').textContent,'80');
 launch.onclick();log.scrollTop=200;
 chat.add(sample(91));assert.equal(log.scrollTop,200);assert.equal(get('chatLatest').hidden,false);
 get('chatLatest').onclick();assert.equal(get('chatLatest').hidden,true);
 assert.equal(log.scrollTop,log.scrollHeight)
});
test('Practice messages are local, input counts Unicode, and changing rooms clears the practice log',t=>{
 const {chat,get,launch,type,input,submit,log,out}=ui(t);
 chat.enter({code:'practice',id:'me'},'채팅 연습');launch.onclick();
 assert.match(get('chatScope').textContent,/나만/);
 type('🧪'.repeat(201));submit();assert.equal(log.children.length,0);
 assert.equal(get('chatSend').disabled,true);assert.equal(get('chatCounter').textContent,'201 / 200');
 type('🧪'.repeat(200));submit();assert.equal(log.children.length,1);
 assert.equal(log.children[0].children[0].children[0].textContent,'채팅 연습');
 assert.equal(input.value,'');assert.equal(out.length,0);
 chat.reset();chat.enter(greeting);assert.equal(log.children.length,0);
});
test('Both clients show live bubbles from the same room on opposite sides, with unread notifications',t=>{
 const r=new RoomSession('ABC234');t.after(()=>r.reset());
 function connect(name,mode){
  const c={send(s){const d=JSON.parse(s);if(d.type==='welcome')client.chat.enter(d);if(d.type==='chat')client.chat.add(d.message)}};
  const client=ui(t,packet=>{r.message(c,JSON.stringify(packet));return true});
  r.attach(c,mode);r.message(c,JSON.stringify({type:'join',name}));return client
 }
 const a=connect('뉴턴','create'),b=connect('테슬라','join');
 a.launch.onclick();a.type('대기실에서');a.submit();
 assert.equal(b.get('chatUnread').textContent,'1');b.launch.onclick();
 r.start();clearInterval(r.timer);a.chat.setStage('play');b.chat.setStage('play');
 b.type('게임에서도');b.submit();r.step();
 for(const client of [a,b])assert.deepEqual(client.log.children.map(el=>el.children[1].textContent),['대기실에서','게임에서도']);
 assert.deepEqual(a.log.children.map(el=>el.className),['chat-message own','chat-message']);
 assert.deepEqual(b.log.children.map(el=>el.className),['chat-message','chat-message own'])
});

test('Mobile visual viewport changes keep the input above the keyboard and restore the launcher after closing',t=>{
 const handlers={},vars={};
 const viewport={height:784,offsetTop:0,addEventListener(k,fn){handlers[k]=fn}};
 const win={visualViewport:viewport,innerHeight:784,addEventListener(){}};
 const {launch,get,chat}=ui(t,null,win);
 const root=get('roomChat');root.style={setProperty(k,v){vars[k]=v},removeProperty(k){delete vars[k]}};
 get('console').offsetHeight=132;
 chat.enter(greeting);chat.setStage('play');launch.onclick();
 assert.equal(vars['--chat-hud'],'132px');
 viewport.height=376;viewport.offsetTop=60;handlers.resize();
 assert.equal(vars['--visible-height'],'376px');
 assert.equal(vars['--visible-top'],'60px');assert.equal(vars['--chat-hud'],'0px');
 get('chatClose').onclick();viewport.height=784;viewport.offsetTop=0;handlers.resize();
 assert.deepEqual(vars,{});assert.equal(launch.hidden,false)
});
