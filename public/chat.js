import {CHAT_HISTORY_LIMIT,CHAT_TEXT_LIMIT,RoomMessages,chatText} from './messages.js';

// One panel for the lifetime of a room. A combat tick never rebuilds this DOM.
export function createRoomChat(doc,send,beforeOpen){
 const $=id=>doc.getElementById(id),win=doc.defaultView;
 const root=$('roomChat'),launch=$('chatLaunch'),badge=$('chatUnread'),panel=$('chatPanel'),
  log=$('chatLog'),jump=$('chatLatest'),input=$('chatInput'),submit=$('chatSend'),
  count=$('chatCounter'),error=$('chatError'),scope=$('chatScope');
 const format=new Intl.DateTimeFormat('ko-KR',{hour:'numeric',minute:'2-digit'});
 let identity='',me='',local=null,connected=false,opened=false,composing=false,stage='lobby';
 let last=0,unread=0,waiting=false,retry=null,timeout,imeTimer;
 let clickedButton=null;
 function place(){
  if(!opened||!win)return;
  const follow=pinned();
  const v=win.visualViewport,h=v?.height||win.innerHeight;
  root.style.setProperty('--visible-height',h+'px');
  root.style.setProperty('--visible-top',(v?.offsetTop||0)+'px');
  const hud=stage==='play'&&h>510&&win.innerHeight-h<100?$('console').offsetHeight:0;
  root.style.setProperty('--chat-hud',hud+'px');
  root.classList.toggle('chat-compact',h<310);
  if(follow)log.scrollTop=log.scrollHeight;
 }
 function status(text=''){
  error.textContent=text;error.hidden=!text;
 }
 function updateInput(){
  const n=[...chatText(input.value)].length;
  count.hidden=n<160;count.textContent=n+' / '+CHAT_TEXT_LIMIT;
  count.classList.toggle('over',n>CHAT_TEXT_LIMIT);
  input.setAttribute('aria-invalid',String(n>CHAT_TEXT_LIMIT));
  submit.disabled=!connected||waiting||!n||n>CHAT_TEXT_LIMIT;
  submit.textContent=waiting?'전송 중':'보내기'
 }
 function refresh(){
  launch.hidden=opened;panel.hidden=!opened;
  launch.setAttribute('aria-expanded',String(opened));
  const n=String(unread);
  badge.hidden=!unread;badge.textContent=n;
  launch.setAttribute('aria-label','방 채팅 열기'+(unread?' · 새 메시지 '+n+'개':''));
  jump.hidden=!opened||!unread;
  jump.textContent='새 메시지 '+n+'개 ↓';
 }
 function bottom(){
  unread=0;refresh();log.scrollTop=log.scrollHeight
 }
 function pinned(){return log.scrollHeight-log.clientHeight-log.scrollTop<30}
 function show(){
  if(!me)return;
  if(!opened){beforeOpen();opened=true;refresh();place();bottom()}
  input.focus({preventScroll:true})
 }
 function hide(keyboard=false){
  if(!opened)return;
  opened=false;input.blur();refresh();
  // Dismissing the mobile keyboard may resize the viewport after the panel
  // has already closed. Do not leave the launcher anchored to the old size.
  for(const name of ['--visible-height','--visible-top','--chat-hud'])root.style.removeProperty?.(name);
  root.classList.remove('chat-compact');
  if(keyboard&&stage!=='play')launch.focus({preventScroll:true})
 }
 function setStage(s){
  if(stage===s)return;
  stage=s;root.dataset.stage=s;
  place()
 }
 function reset(){
  hide();clearTimeout(timeout);clearTimeout(imeTimer);
  clickedButton=null;
  identity=me='';last=unread=0;retry=local=null;composing=waiting=connected=false;
  input.value='';log.textContent='';log.hidden=true;$('chatEmpty').hidden=false;
  root.hidden=true;doc.body.classList.remove('hasRoomChat');setStage('lobby');
  status();updateInput();refresh()
 }
 function add(m){
  if(!me||!m||!Number.isSafeInteger(m.seq)||!Number.isFinite(m.at))return;
  const own=m.sender===me;
  if(own&&retry&&retry.nonce===m.nonce){
   clearTimeout(timeout);
   if(input.value===retry.draft&&!composing)input.value='';
   retry=null;waiting=false;status();updateInput()
  }
  if(m.seq<=last)return;
  const follow=!opened||own||pinned();
  const item=doc.createElement('li'),meta=doc.createElement('div'),name=doc.createElement('b'),
   time=doc.createElement('time'),body=doc.createElement('p');
  item.className='chat-message'+(own?' own':'');item.dataset.seq=m.seq;
  name.dir='auto';name.textContent=m.name;
  time.dateTime=new Date(m.at).toISOString();time.textContent=format.format(m.at);
  body.dir='auto';body.textContent=m.text;
  meta.append(name,time);item.append(meta,body);
  $('chatEmpty').hidden=true;log.hidden=false;
  log.append(item);last=m.seq;
  while(log.firstElementChild&&Number(log.firstElementChild.dataset.seq)<=last-CHAT_HISTORY_LIMIT)log.firstElementChild.remove();
  if(opened&&follow)bottom();
  else if(!own){unread=Math.min(CHAT_HISTORY_LIMIT,unread+1);refresh()}
 }
 function enter({code,id,chat=[]},practiceName){
  const key=code+'/'+id;
  if(identity!==key){reset();identity=key;me=id}
  if(practiceName)local={player:{id,name:practiceName},log:new RoomMessages()};
  connected=true;root.hidden=false;doc.body.classList.add('hasRoomChat');
  $('chatCode').textContent=local?'연습':code;
  scope.textContent=local?'나만 보는 연습 채팅입니다.':'상대 팀을 포함한 방 전체에 보입니다.';
  status();
  for(const m of chat)add(m);
  if(retry&&!waiting)status('전송을 확인하지 못했습니다. 다시 보내 주세요.');
  updateInput();refresh()
 }
 function fail(nonce,message){
  if(!retry||retry.nonce!==nonce)return;
  clearTimeout(timeout);waiting=false;status(message);updateInput()
 }
 function offline(){
  clearTimeout(timeout);waiting=connected=false;
  status('재접속 중입니다. 작성한 메시지는 유지됩니다.');updateInput()
 }
 function blockIME(){
  composing=true;clearTimeout(imeTimer);
  imeTimer=setTimeout(()=>{composing=false},0)
 }
 function key(e){
  if(!me)return false;
  if(e.key==='Tab')clickedButton=null;
  const ime=composing||e.isComposing||e.keyCode===229;
  if(opened){
   if(!ime&&e.key==='Escape'){e.preventDefault();hide(true)}
   return true
  }
  if(ime||e.key!=='Enter'||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return false;
  if(e.target?.closest?.('input, textarea, select, [contenteditable=true], a'))return false;
  // Enter after a pointer action opens chat instead of repeating that action.
  // Tab navigation still lets Enter activate the deliberately focused button.
  const button=e.target?.closest?.('button');
  if(button&&button!==launch&&button!==clickedButton)return false;
  e.preventDefault();show();return true
 }
 function submitMessage(e){
  e.preventDefault();
  if(!me||waiting||composing||!connected)return;
  const draft=input.value,text=chatText(draft);
  if(!text||[...text].length>CHAT_TEXT_LIMIT){status('메시지는 1~200자로 입력해 주세요.');return}
  // Retrying an unacknowledged post must never insert the same text twice.
  if(retry?.text!==text){
   const bytes=crypto.getRandomValues(new Uint8Array(16));
   const nonce=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
   retry={nonce,text,draft}
  }else retry.draft=draft;
  const nonce=retry.nonce,packet={type:'chat',text,nonce};
  waiting=true;status();updateInput();
  if(local){
   const r=local.log.post(local.player,packet);
   if(r.error)fail(nonce,r.error);else add({...r.message,nonce});
  }else{
   const failed=()=>fail(nonce,'전송을 확인하지 못했습니다. 다시 보내 주세요.');
   timeout=setTimeout(failed,8000);
   try{if(!send(packet))failed()}catch{failed()}
  }
  if(opened)input.focus({preventScroll:true})
 }
 launch.onclick=show;$('chatClose').onclick=()=>hide(true);
 jump.onclick=()=>{bottom();input.focus({preventScroll:true})};
 log.addEventListener('scroll',()=>{if(opened&&unread&&pinned()){unread=0;refresh()}});
 input.addEventListener('input',()=>{
  if(connected)status();
  if(!waiting&&retry&&retry.text!==chatText(input.value))retry=null;
  if(connected&&[...chatText(input.value)].length>CHAT_TEXT_LIMIT)status('한 번에 200자까지 보낼 수 있습니다.');
  updateInput()
 });
 input.addEventListener('compositionstart',()=>{clearTimeout(imeTimer);composing=true});
 input.addEventListener('compositionend',blockIME);
 input.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&(e.isComposing||e.keyCode===229||composing)){
   if(!composing)blockIME();
   e.stopPropagation()
  }else if(e.key==='Enter'&&e.repeat)e.preventDefault()
 });
 $('chatForm').onsubmit=submitMessage;
 // Keep the panel above the mobile IME without resizing the game canvas.
 win?.visualViewport?.addEventListener('resize',place);
 win?.visualViewport?.addEventListener('scroll',place);
 win?.addEventListener('resize',place);
 doc.addEventListener('pointerdown',e=>{
  clickedButton=e.target?.closest?.('button')||null;
  if(opened&&!root.contains(e.target))hide()
 },true);
 return {enter,reset,setStage,add,fail,offline,key}
}
