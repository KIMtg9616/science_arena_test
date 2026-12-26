import {DurableObject} from 'cloudflare:workers';
import {RoomSession} from './room.js';
export class GameRoom extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.room=null;}
 async fetch(req){
  const u=new URL(req.url),code=u.pathname.split('/').at(-1);
  if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
  if(!this.room)this.room=new RoomSession(code);
  const [client,server]=Object.values(new WebSocketPair());
  server.accept();
  this.room.attach(server,u.searchParams.get('mode')==='create'?'create':'join');
  server.addEventListener('message',e=>this.room.message(server,e.data));
  server.addEventListener('close',()=>this.room.detach(server));
  server.addEventListener('error',()=>this.room.detach(server));
  return new Response(null,{status:101,webSocket:client});
 }
}
export default {
 async fetch(req,env){
  const u=new URL(req.url),m=u.pathname.match(/^\/ws\/([A-HJ-NP-Z2-9]{6})$/);
  if(m){
   const origin=req.headers.get('Origin');
   if(origin&&origin!==u.origin)return new Response('Invalid origin',{status:403});
   if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
   return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  }
  if(u.pathname.startsWith('/ws/'))return new Response('Invalid room code',{status:400});
  if(u.pathname==='/api/health')return Response.json({ok:true,version:'17.0.0'});
  return env.ASSETS.fetch(req);
 }
};
