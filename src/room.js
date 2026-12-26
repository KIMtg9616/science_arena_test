import {RoomMessages} from '../public/messages.js';
import {HEROES,PLAYFIELDS,makeGame,command,tick,snapshot,teamView,STEP,skillFeedback} from '../public/engine.js';
const validHero=id=>HEROES.some(h=>h.id===id);
const safeName=v=>typeof v==='string'?v.trim().replace(/[\u0000-\u001F\u007F]/g,'').slice(0,16)||'연구원':'연구원';
export class RoomSession {
 constructor(code){this.code=code;this.map="grove";this.clients=new Map();this.seats=[];this.host=null;this.game=null;this.timer=null;this.chat=new RoomMessages();this.returning=new Map();}
 send(c,data){try{c.send(JSON.stringify(data))}catch{}}
 broadcast(data){const payload=JSON.stringify(data);for(const [c,m] of this.clients)if(m.id)try{c.send(payload)}catch{}}
 publish(only=null){
  const state=snapshot(this.game),out=new Map();
  for(const [ws,m] of this.clients){
   if(!m.id||only&&only!==ws)continue;
   // Full snapshots supersede one another. Do not queue stale positions for a slow peer.
   // Direct resyncs, final statistics, chat and transaction receipts still go through.
   if(!only&&this.game.winner===null&&ws.bufferedAmount>256*1024)continue;
   const team=m.watch?0:this.seats.find(s=>s.id===m.id)?.team;
   if(team==null)continue;
   if(!out.has(team))out.set(team,JSON.stringify({type:'game',state:teamView(this.game,team,state)}));
   try{ws.send(out.get(team))}catch{}
  }
 }
 lobby(){return {type:'lobby',map:this.map,code:this.code,host:this.host,viewers:[...this.clients.values()].filter(m=>m.watch).length,seats:this.seats.map(({token,...p})=>p),started:!!this.game};}
 error(c,message){this.send(c,{type:'error',message});}
 postChat(c,p,d){
  const {message,duplicate,error}=this.chat.post(p,d);
  if(error)return this.send(c,{type:'chatError',nonce:typeof d.nonce==='string'?d.nonce.slice(0,64):'',message:error});
  // A retry gets its original receipt. Peers never receive a second copy.
  this.send(c,{type:'chat',message:{...message,nonce:d.nonce}});
  if(duplicate)return;
  const frame=JSON.stringify({type:'chat',message});
  for(const [peer,meta] of this.clients)if(peer!==c&&meta.id&&!meta.watch)try{peer.send(frame)}catch{}
 }
 attach(c,mode){
  if(this.clients.size>=12){this.error(c,'방 접속 인원이 가득 찼습니다.');try{c.close(1008,'Room full')}catch{};return}
  this.clients.set(c,{mode,id:null,window:Date.now(),count:0});this.send(c,{type:'hello'});
 }
 message(c,raw){
  const m=this.clients.get(c);if(!m)return;
  if(typeof raw!=='string'||raw.length>1024)return;
  if(Date.now()-m.window>1000){m.window=Date.now();m.count=0}
  if(++m.count>30)return;
  let d;try{d=JSON.parse(raw)}catch{return}if(!d||typeof d!=='object'||Array.isArray(d))return;
  if(d.type==='join'){
   if(m.id)return;
   if(d.watch===true){
    if(!this.seats.length)return this.error(c,'관전할 방을 찾을 수 없습니다.');
    if([...this.clients.values()].filter(x=>x.watch).length>=4)return this.error(c,'관전석 4자리가 찼습니다.');
    m.id=crypto.randomUUID();m.watch=true;
    this.send(c,{type:'welcome',watch:true,id:m.id,code:this.code,chat:[]});
    this.broadcast(this.lobby());if(this.game)this.publish(c);return;
   }
   if(d.token&&this.seats.some(s=>s.token===d.token&&s.connected)){
    this.send(c,{type:'retry',message:'이전 연결을 정리하는 중입니다.'});return;
   }
   let p=this.seats.find(p=>p.token===d.token&&!p.connected);
   // A lobby disconnect still releases its slot immediately. Restore the
   // same sender if that tab reconnects while a slot is free in this room.
   const saved=this.returning.get(d.token);
   if(!p&&d.token&&(!saved||saved.until<Date.now()||this.game)){
    return this.error(c,'이전 접속이 만료되었습니다. 방 코드를 확인해 다시 참가하세요.');
   }
   if(!p){
    if(this.game){this.error(c,'이미 대전 중입니다. 기존 참가자만 다시 접속할 수 있습니다.');return}
    if(m.mode==='join'&&!this.seats.length){this.error(c,'방을 찾을 수 없습니다. 방 코드를 확인하세요.');return}
    if(m.mode==='create'&&this.seats.length){this.error(c,'방 코드가 중복되었습니다. 새 방을 만들어 주세요.');return}
    if(this.seats.length>=8){this.error(c,'방이 가득 찼습니다.');return}
    const n=this.seats.filter(p=>p.team===0).length,k=this.seats.length-n;
    let team=n<=k?0:1;
    if(saved){
     p=saved.seat;this.returning.delete(d.token);
     if(this.seats.filter(a=>a.team===p.team).length>=4)p.team=team;
    }else p={id:crypto.randomUUID(),token:crypto.randomUUID(),name:safeName(d.name),team,hero:validHero(d.hero)?d.hero:HEROES[0].id,connected:true};
    this.seats.push(p);
    if(!this.host){this.host=p.id;if(PLAYFIELDS.some(m=>m.id===d.map))this.map=d.map;}
   }
   clearTimeout(this.grace);this.grace=null;
   p.connected=true;m.id=p.id;if(!this.host)this.host=p.id;
   if(this.game){const gp=this.game.players.find(a=>a.id===p.id);if(gp){gp.bot=false;gp.pilot=false;gp.move=null;gp.target=null}}
   this.send(c,{type:'welcome',id:p.id,token:p.token,code:this.code,chat:this.chat.history(p.id)});
   this.broadcast(this.lobby());
   if(this.game)this.publish(c);
   return;
  }
  if(d.type==='ping'&&d.i===undefined){this.send(c,{type:'pong',clientTime:d.clientTime});return}
  if(m.watch)return;
  const p=this.seats.find(p=>p.id===m.id);if(!p)return;
  if(d.type==='chat'){this.postChat(c,p,d);return}
  if(d.type==='leave'){m.left=true;this.detach(c);return}
  if(d.type==='select'&&!this.game){if(validHero(d.hero))p.hero=d.hero;this.broadcast(this.lobby());return}
  if(d.type==='team'&&!this.game){
   if((d.team===0||d.team===1)&&this.seats.filter(a=>a.team===d.team&&a.id!==p.id).length<4)p.team=d.team;
   else {this.error(c,'해당 팀은 이미 4명입니다.');return}
   this.broadcast(this.lobby());return;
  }
  if(d.type==='map'&&!this.game){
   if(p.id!==this.host)return this.error(c,'방장만 전장을 선택할 수 있습니다.');
   if(!PLAYFIELDS.some(m=>m.id===d.map))return this.error(c,'존재하지 않는 전장입니다.');
   this.map=d.map;this.broadcast(this.lobby());return;
  }
  if(d.type==='start'&&p.id===this.host&&!this.game){this.start();return}
  if(d.type==='rematch'&&p.id===this.host&&this.game&&this.game.winner!==null){this.game=null;this.seats=this.seats.filter(p=>p.connected);this.broadcast(this.lobby());return;}
  if(this.game&&['move','target','cast','stop','potion','trade','recall','ping'].includes(d.type)){const ok=command(this.game,p.id,d);if(d.type==='trade'){
    const player=this.game.players.find(o=>o.id===p.id);
    this.send(c,{type:'receipt',ok,rp:player.rp});this.publish(c);
   }
   if(!ok&&['potion','target','recall'].includes(d.type))this.send(c,{type:'feedback',message:({potion:'포션 수량과 현재 상태를 확인하세요.',target:'시야 안의 공격 가능한 대상을 선택하세요.',recall:'지금은 귀환할 수 없습니다.'})[d.type]});
   if(d.type==='cast'&&!ok)this.send(c,{type:'feedback',message:skillFeedback(this.game,this.game.players.find(a=>a.id===p.id),d.skill)});}
 }
 start(){
  if(!this.seats.length)return;
  this.returning.clear();
  this.game=makeGame(this.seats.map(s=>({...s,bot:!s.connected})),Date.now(),this.map);
  this.publish();
  this.timer=setInterval(()=>this.step(),100);
 }
 step(){
  if(!this.game)return;
  tick(this.game,STEP);this.publish();
  if(this.game.winner!==null){clearInterval(this.timer);this.timer=null;}
 }
 detach(c){
  const m=this.clients.get(c);if(!m)return;this.clients.delete(c);
  const p=this.seats.find(p=>p.id===m.id);
  if(p){
   p.connected=false;
   if(this.game){let gp=this.game.players.find(a=>a.id===p.id);if(gp){gp.bot=true;gp.pilot=true;gp.target=null;gp.move=null}}
   else{
    this.seats=this.seats.filter(a=>a.id!==p.id);
    this.returning.set(p.token,{seat:p,until:Date.now()+45000});
    if(this.returning.size>8)this.returning.delete(this.returning.keys().next().value);
   }
   if(this.host===p.id)this.host=this.seats.find(a=>a.connected)?.id||null;
  }
  if(!this.seats.some(p=>p.connected)){
   if(this.game&&this.game.winner===null&&!m.left&&this.host===null){
    if(!this.grace){this.grace=setTimeout(()=>this.reset(),45000);this.grace.unref?.()}
   }else this.reset();
   return;
  }
  this.broadcast(this.lobby());
 }
 reset(){
  clearTimeout(this.grace);this.grace=null;
  for(const [ws,m] of this.clients)if(m.watch){
   this.send(ws,{type:'closed'});this.clients.delete(ws);try{ws.close(1000,'Ended')}catch{}
  }
  this.chat=new RoomMessages();this.returning.clear();clearInterval(this.timer);this.timer=null;this.game=null;this.seats=[];this.host=null;this.map="grove";}
}
