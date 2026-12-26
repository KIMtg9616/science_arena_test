import test from 'node:test';
import assert from 'node:assert/strict';
import {RoomSession} from '../src/room.js';
import {RoomMessages,chatText,CHAT_HISTORY_LIMIT} from '../public/messages.js';

function peer(room,name,mode='join',token=null){
 const frames=[];
 const socket={send(payload){frames.push(JSON.parse(payload))},close(){}};
 room.attach(socket,mode);
 const send=data=>room.message(socket,JSON.stringify(data));
 if(name)send({type:'join',name,token,hero:'newton'});
 const all=type=>frames.filter(f=>f.type===type);
 return {frames,all,send,close:()=>room.detach(socket),get welcome(){return all('welcome').at(-1)},
   post:(text,nonce)=>send({type:'chat',text,nonce}),messages:()=>all('chat').map(f=>f.message)};
}
function setup(t,code='LAB234'){
 const room=new RoomSession(code);t.after(()=>room.reset());return room
}
test('Room chat spans the lobby, combat, results and rematch without advancing or broadcasting combat',t=>{
 const room=setup(t),a=peer(room,'별빛','create'),b=peer(room,'프리즘');
 a.post('  안녕하세요 🌙 ','alpha');
 assert.equal(b.messages()[0].text,'안녕하세요 🌙');
 assert.equal(b.messages()[0].name,'별빛');
 assert.equal(b.messages()[0].sender,a.welcome.id);
 assert.equal(b.messages()[0].nonce,undefined);
 assert.equal(a.messages()[0].nonce,'alpha');
 const c=peer(room,'다윈');
 assert.deepEqual(c.welcome.chat,b.messages());
 a.send({type:'start'});clearInterval(room.timer);
 const before=JSON.stringify(room.game),count=c.all('game').length;
 b.post('다음 로봇을 잡아요','alpha');
 assert.equal(JSON.stringify(room.game),before);
 assert.equal(c.all('game').length,count);
 room.step();assert.equal(c.all('game').at(-1).state.chat,undefined);
 assert.equal(c.all('lobby').at(-1).chat,undefined);
 room.game.winner=0;room.step();c.post('다음 경기도 할까요?','z');
 a.send({type:'rematch'});assert.equal(room.game,null);
 const d=peer(room,'합류');
 assert.deepEqual(d.welcome.chat.map(m=>m.text),['안녕하세요 🌙','다음 로봇을 잡아요','다음 경기도 할까요?']);
 assert.ok(d.welcome.chat.every(m=>!('nonce' in m)&&!('token' in m)));
 assert.deepEqual(d.welcome.chat.map(m=>m.seq),[1,2,3]);
});
test('Eight participants on both teams receive the same ordered log. Unjoined sockets and other rooms see nothing',t=>{
 const r=setup(t),other=setup(t,'XYZ789');
 const a=Array.from({length:8},(_,i)=>peer(r,'학생'+i,i?'join':'create'));
 const outsider=peer(r,null),solo=peer(other,'혼자','create');
 outsider.post('무단 전송','x');
 for(const [i,p] of a.entries()){
  p.send({type:'chat',nonce:'first',text:'안녕 '+i,sender:'forged',name:'위조',at:1,seq:9000,team:1});
 }
 for(const p of a){
  const messages=p.messages();
  assert.deepEqual(messages.map(m=>m.name),a.map((_,i)=>'학생'+i));
  assert.deepEqual(messages.map(m=>m.sender),a.map(q=>q.welcome.id));
  assert.deepEqual(messages.map(m=>m.seq),[1,2,3,4,5,6,7,8]);
  assert.ok(messages.every(m=>m.at>1&&m.team===undefined&&!m.token));
 }
 assert.equal(outsider.messages().length,0);assert.equal(solo.messages().length,0);
 assert.equal(other.chat.entries.length,0);
});
test('Reconnect restores the sender, missed messages and private receipt. A duplicate retry has one effect',t=>{
 const r=setup(t),a=peer(r,'방장','create'),b=peer(r,'소라');
 b.post('대기 중','one');b.close();
 b.post('이미 퇴장','dropped');a.post('들어오세요','two');
 const back=peer(r,'가짜 이름','join',b.welcome.token);
 assert.equal(back.welcome.id,b.welcome.id);assert.equal(back.welcome.chat.length,2);
 assert.equal(back.welcome.chat[0].nonce,'one');assert.equal(back.welcome.chat[1].nonce,undefined);
 a.send({type:'start'});clearInterval(r.timer);
 back.post('시작합니다','three');back.close();a.post('연결 확인','four');
 const replay=peer(r,'다른 이름','join',b.welcome.token);
 assert.equal(replay.welcome.chat.length,4);
 assert.equal(replay.welcome.chat[2].name,'소라');
 replay.post('시작합니다','three');assert.equal(replay.messages()[0].seq,3);
 assert.equal(a.messages().length,4);assert.equal(r.chat.entries.length,4);
 replay.post('복구 완료','five');assert.equal(a.messages().at(-1).seq,5);
 assert.equal(a.messages().at(-1).sender,b.welcome.id);
});
test('Leaving the last connection clears the room even during a game. An expired identity cannot join a new room',t=>{
 const r=setup(t),a=peer(r,'첫 경기','create'),b=peer(r,'초대');
 a.post('대화 내용','one');a.send({type:'start'});b.close();
 assert.equal(r.chat.entries.length,1);a.send({type:'leave'});a.close();
 assert.equal(r.chat.entries.length,0);assert.equal(r.timer,null);assert.equal(r.returning.size,0);
 const next=peer(r,'신규','create');assert.deepEqual(next.welcome.chat,[]);
 const stale=peer(r,'늦은 접속','join',b.welcome.token);
 next.post('새 대화','one');
 assert.equal(stale.welcome,undefined);assert.equal(stale.messages().length,0);
 assert.equal(next.messages()[0].seq,1)
});
test('Blank, invalid and oversized messages stay private. Emoji count as single code points and HTML is plain text',t=>{
 const r=setup(t),a=peer(r,'연구원','create'),b=peer(r,'별');
 for(const value of ['',' \t\n ',null,{},'가'.repeat(201),'🍎'.repeat(201)])a.post(value,'bad');
 a.post('안녕','');a.post('안녕','x'.repeat(65));a.post('안녕','방 번호');
 assert.equal(a.all('chatError').length,9);assert.equal(b.all('chatError').length,0);
 assert.equal(b.messages().length,0);
 a.post('🍎'.repeat(200),'ok');a.post('  <b>풍선</b>\n\t안녕 ','ok2');
 assert.equal(b.messages()[0].text,'🍎'.repeat(200));
 assert.equal(b.messages()[1].text,'<b>풍선</b> 안녕');
 assert.equal(chatText('다음\u0000\u007f차례'),'다음 차례');
});
test('History rolls over at 80 entries with monotonic sequence numbers',()=>{
 const log=new RoomMessages(),speaker={id:'speaker',name:'학생'};
 for(let i=0;i<107;i++)log.post(speaker,{nonce:'id-'+i,text:'내용 '+i});
 const publicView=log.history('another');
 assert.equal(CHAT_HISTORY_LIMIT,80);assert.equal(publicView.length,80);
 assert.equal(publicView[0].seq,28);assert.equal(publicView.at(-1).seq,107);
 assert.equal(log.post(speaker,{nonce:'id-106',text:'내용 106'}).duplicate,true);
 assert.equal(log.history('speaker').at(-1).nonce,'id-106')
});
