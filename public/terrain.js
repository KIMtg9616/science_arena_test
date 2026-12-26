// Positions in the original painted map, normalized to a 640 x 360 reference.
const shapes={
 grove:[[193,239,24,'pond'],[214,242,23,'pond'],[425,117,23,'pond'],[446,120,23,'pond'],
 [195,111,20],[241,118,11],[166,145,10],[445,249,20],[399,242,11],[474,215,10],
 [155,210,12],[485,150,12],[237,165,9],[403,195,9],[374,278,8],[266,82,8]],
 rift:[[109,135,22],[531,225,22],[109,225,16],[531,135,16],[245,145,14],[395,215,14],[245,215,14],[395,145,14],[310,109,11],[330,251,11],[208,107,10],[432,253,10]],
 bridge:[[65,144,10],[575,216,10],[264,129,11],[376,231,11],[376,129,11],[264,231,11]]
};
export const HOME=184;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function terrain(m){
 const k=m.w/640;
 m.rocks=shapes[m.id].map(([x,y,r,type])=>({x:x*k,y:y*k,r:r*k,type:type||'rock'}));
}
export function home(g,p){return !g.lab&&dist(p,g.field.bases[p.team])<=HOME}
export function bound(m,x,y){
 const [x0,y0,x1,y1]=m.rect;
 x=Math.max(x0,Math.min(x1,x));
 const f=m.routes.length===1?0:Math.max(0,1-Math.min(x,m.w-x)/(m.w*.29));
 const border=(m.h/2-y0)*f*.72;
 y=Math.max(y0+border,Math.min(y1-border,y));
 return {x,y};
}
function barriers(g,team){
 if(g.lab||!g.structures?.length&&g.map===undefined)return [];
 const m=g.field||g.terrain,mask=g.structures.reduce((a,o,i)=>a+(o.hp>0?1<<i:0),0);
 if(!m)return [];
 const key=team+'-'+mask;
 const cache=g.nav||(g.nav=new Map());
 if(!cache.has(key)){
  const list=m.rocks.map(o=>({...o,r:o.r+13}));
  for(const s of g.structures)if(s.hp>0)list.push({x:s.x,y:s.y,r:s.kind==='core'?61:46});
  for(const t of [0,1])if(team!==t)list.push({...m.bases[t],r:HOME+19});
  cache.set(key,list);
 }
 return cache.get(key);
}
export function place(g,p,x,y){
 const m=g.field||g.terrain,q=bound(m,x,y),obs=barriers(g,p.team);
 for(let i=0;i<5;i++){
  let touched=false;
  for(const o of obs){
   const dx=q.x-o.x,dy=q.y-o.y,r=o.r+.1;
   if(Math.abs(dx)>=r||Math.abs(dy)>=r)continue;
   const d=Math.hypot(dx,dy);
   if(d<o.r){
    const dir=d>.01?Math.atan2(dy,dx):Math.atan2(p.y-o.y,p.x-o.x);
    Object.assign(q,bound(m,o.x+Math.cos(dir)*r,o.y+Math.sin(dir)*r));touched=true;
   }
  }
  if(!touched)break;
 }
 return q;
}
function obstruction(obs,a,b,pad=0){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1;
 let result=null,near=Infinity;
 for(const o of obs){
  const x=o.x-a.x,y=o.y-a.y,r=o.r+pad-.04;
  const t=Math.min(1,Math.max(0,(x*dx+y*dy)/len));
  if(t>=near)continue;
  if((x-dx*t)**2+(y-dy*t)**2<r*r-.001){near=t;result=o}
 }
 return result;
}
export function blocked(g,a,b){
 if(g.lab||!g.field||g.sample)return false;
 return !!obstruction(g.field.rocks,a,b,-4);
}
export function stopAtWall(g,a,b){
 if(!blocked(g,a,b))return b;
 let lo=0,hi=1;
 const pos=f=>({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f});
 for(let i=0;i<10;i++){const t=(lo+hi)/2;if(blocked(g,a,pos(t)))hi=t;else lo=t}
 return pos(lo);
}
// Cached visibility graph. Only build paths when a straight line is obstructed.
function graph(m,obs){
 const nodes=[];
 for(const o of obs){
  const N=10,r=(o.r+3)/Math.cos(Math.PI/N);
  for(let i=0;i<N;i++){
   const angle=i*2*Math.PI/N,x=o.x+r*Math.cos(angle),y=o.y+r*Math.sin(angle),pt=bound(m,x,y);
   if(dist({x,y},pt)<2&&!obstruction(obs,pt,pt))nodes.push({...pt,edges:[]})
  }
 }
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
  const a=nodes[i],b=nodes[j];
  if(Math.abs(a.x-b.x)>m.w*.43||obstruction(obs,a,b))continue;
  const cost=dist(a,b);a.edges.push([j,cost]);b.edges.push([i,cost]);
 }
 return nodes;
}
function plan(m,obs,a,b){
 const nodes=obs.nodes||(obs.nodes=graph(m,obs)),n=nodes.length;
 const costs=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),done=new Uint8Array(n);
 let best=Infinity,last=-1;
 for(let i=0;i<n;i++)if(!obstruction(obs,a,nodes[i]))costs[i]=dist(a,nodes[i]);
 for(;;){
  let k=-1,score=best;
  for(let i=0;i<n;i++)if(!done[i]&&costs[i]<score){k=i;score=costs[i]}
  if(k<0)break;
  done[k]=1;
  const pt=nodes[k],tail=dist(pt,b);
  if(score+tail<best&&!obstruction(obs,pt,b)){best=score+tail;last=k}
  for(const [i,len] of pt.edges)if(len+score<costs[i]){prev[i]=k;costs[i]=len+score}
 }
 const out=[];
 while(last>=0){const q=nodes[last];out.unshift({x:q.x,y:q.y});last=prev[last]}
 return out;
}
export function walk(g,a,to,distance){
 if(a.root>g.time||a.recall)return false;
 const end=place(g,a,to.x,to.y),obs=barriers(g,a.team);
 let q=end;
 if(obstruction(obs,a,end)){
  let route=a.route;
  if(!route||route.obs!==obs||dist(route.end,end)>46||!route.steps.length||obstruction(obs,a,route.steps[0])){
   route=a.route={end,obs,steps:plan(g.field,obs,a,end)};
  }
  q=route.steps[0]||end;
  if(dist(q,a)<1&&route.steps.length){route.steps.shift();q=route.steps[0]||end}
 }else a.route=null;
 const dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy)||1,f=Math.min(1,distance/d);
 if(Math.abs(dx)>1)a.face=dx>0?1:-1;
 Object.assign(a,place(g,a,a.x+dx*f,a.y+dy*f));
 return dist(a,end)<2;
}
export function sight(g,team){
 const list=[];
 for(const u of [...g.players,...g.bots,...g.structures])if(u.hp>0&&u.team===team)
 list.push({x:Math.round(u.x),y:Math.round(u.y),r:u.hero?485:u.kind==='robot'?305:395});
 for(const s of g.scans||[])if(s.team===team&&s.until>g.time)list.push({x:s.x,y:s.y,r:s.r,reveal:true});
 return list;
}
export function sees(view,p,t){
 return view.some(a=>(a.x-p.x)**2+(a.y-p.y)**2<=(p.veil>t&&!a.reveal?100:a.r)**2)
}
