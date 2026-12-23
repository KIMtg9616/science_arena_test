// Shared by the Worker and the single-player preview. The live copy is owned
// by RoomSession, so combat snapshots and replays never carry chat content.
export const CHAT_HISTORY_LIMIT=80,CHAT_TEXT_LIMIT=200;
export function chatText(value){
 return typeof value==='string'?value.replace(/[\u0000-\u001f\u007f-\u009f]+/gu,' ').trim():'';
}
export class RoomMessages{
 constructor(){this.entries=[]}
 post(player,action){
  const text=chatText(action.text),nonce=action.nonce;
  if(!text||[...text].length>CHAT_TEXT_LIMIT)return {error:'메시지는 1~200자로 입력해 주세요.'};
  if(typeof nonce!=='string'||!/^[a-zA-Z0-9-]{1,64}$/.test(nonce))return {error:'메시지를 확인할 수 없습니다. 다시 입력해 주세요.'};
  const previous=this.entries.find(item=>item.message.sender===player.id&&item.nonce===nonce);
  if(previous)return {message:previous.message,duplicate:true};
  const seq=(this.entries.at(-1)?.message.seq??0)+1;
  const message={seq,sender:player.id,name:player.name,text,at:Date.now()};
  this.entries.push({message,nonce});
  if(this.entries.length>CHAT_HISTORY_LIMIT)this.entries.shift();
  return {message,duplicate:false}
 }
 // Only the sender can use a receipt to reconcile a message whose echo was lost.
 history(id){
  return this.entries.map(({message,nonce})=>message.sender===id?{...message,nonce}:message);
 }
}
