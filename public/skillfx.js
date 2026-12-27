// Science Arena • one named composition per cast. All coordinates are local
// world coordinates. The combat server supplies contacts, radii and delayed events.
import {scores} from './performances.js';
import {designs,matterPass,detailLevel,projectile,materialLine,smallLeaf} from './matter.js';

const colors={
 fire:'ff763d ffd357',ember:'ff4266 ffbc62',sun:'ffca33 fffcbc',brass:'f2ad4a aeefff',
 glacial:'75e1ff d5fffd',volt:'3cbfff b89cff',ion:'67fbec a1baff',space:'8268ff ffadfc',
 aqua:'25dbec 7effce',berry:'ff72a7 bee2ff',quartz:'ff86ce ffe28c',dusk:'c393ff 69eaff',
 jade:'45ec9f e1ff86',fern:'abed43 61ecad',iris:'b883ff 8dffaf',rock:'da9259 ffe386',
 ore:'ff9e55 92defc',lava:'ff5c28 ffc35f',azure:'5a93ff 4ef3ff',iron:'a6d1ee fff6de',
 neon:'d8ff43 5cfada',violet:'bf69ff ff94ce',ruby:'ff5362 86e6ff',mist:'c3f4ff 6288ff',
 copper:'ff9044 ffdf74',ocean:'27b6ff 83ffe5',mint:'84ffdf fefab2',rose:'f871e2 92ffd9'
};
const palette=Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,v.split(' ').map(x=>'#'+x)]));
const W='#fffce5',T=Math.PI*2,s=Math.sin,c=Math.cos;
const clamp=n=>Math.max(0,Math.min(n,1));
const ease=x=>1-(1-clamp(x))**3;
const rnd=n=>{const x=s(n*127.3+23.32)*43758.53;return x-Math.floor(x)};
const N=(count,fn)=>{for(let i=0;i<count;i++)fn(i,i/count)};
const pair=fn=>{fn(-1);fn(1)};
const polar=(r,a)=>[r*c(a),r*s(a)];
const hue=['#ff5751','#ffab38','#fff568','#60feab','#55deff','#898bff','#e59dff'];
const slots=['Q','W','E','R','W1','W2','W3','W4','W5'];
export function effectKey(hero,skill,moduleIndex=-1){
 return hero+'/'+(skill===1&&Number.isInteger(moduleIndex)&&moduleIndex>=0?slots[4+moduleIndex]:slots[skill])
}
export function directionFor(f){
 const k=effectKey(f.hero,f.skill,f.moduleIndex);
 return scores[k]
}
export const pigmentFor=f=>palette[directionFor(f)?.tone]?.[0];

function atelier(ctx,scheme,t,options,grand,atlas={},level=0,natural=false){
 const [P,B]=scheme,a=t*T,d=ease(t*2.25),v=1-t,h=s(t*Math.PI);
 const light=options.glow!==false,detail=level;
 function at(x,y,r,fn,k=1,ky=k){
  ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,ky);fn();ctx.restore()
 }
 const radial=(n,r,fn)=>N(n,(i,z)=>at(0,0,r+T*z,()=>fn(i,z)));
 const dim=(alpha,fn)=>{ctx.save();ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()};
 function halo(x,y,r,C=P,strength=.6){
  if(!light||r<.3)return;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,C+'ed');g.addColorStop(.36,C+'69');g.addColorStop(1,C+'00');
  const last=ctx.globalAlpha;ctx.globalAlpha*=strength;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=last
 }
 function ink(C,width,lit=true){
  if(width<=0)return;
  const line=width*(width>2?.78:.9);
  if(light&&lit&&level>0){
   ctx.strokeStyle=C+'38';ctx.lineWidth=line*(level>=3?3.35:2.2);ctx.stroke();
   if(level>=3&&width>=2.8){ctx.strokeStyle=C+'20';ctx.lineWidth=line*5.3;ctx.stroke()}
  }
  ctx.strokeStyle=C;ctx.lineWidth=line;ctx.stroke();
  if(lit&&width>2.2&&level>0&&C!==W){ctx.strokeStyle='#fffee4b8';ctx.lineWidth=.31*line;ctx.stroke()}
 }
 function trace(pts){
  ctx.beginPath();for(let i=0;i<pts.length;i++)if(i)ctx.lineTo(...pts[i]);else ctx.moveTo(...pts[i])
 }
 function path(pts,C=P,width=2.4){trace(pts);ink(C,width)}
 function ray(x,y,X,Y,C=P,w=2.5){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ink(C,w)}
 function curve(fn,C=P,w=2.5,n=36){
  ctx.beginPath();ctx.moveTo(...fn(0));for(let i=1;i<=n;i++)ctx.lineTo(...fn(i/n));ink(C,w)
 }
 function facet(pts,C=P,op='94',edge=W){
  trace(pts);ctx.closePath();
  if(op!=='ee'&&op!=='f4'){
   const A=pts[0],Z=pts[Math.floor(pts.length/2)],g=ctx.createLinearGradient(A[0],A[1],Z[0]+.001,Z[1]);
   g.addColorStop(0,C+op);g.addColorStop(.36,'#0d1b4468');g.addColorStop(.52,C+'c1');g.addColorStop(.57,'#fff3cda8');g.addColorStop(1,C+op);ctx.fillStyle=g
  }else ctx.fillStyle=C+op;
  ctx.fill();
  if(edge)ink(edge,1.15,false)
 }
 function disc(x,y,r,C=P){
  if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,T);ctx.fillStyle=C;ctx.fill()
 }
 function orb(x,y,r,C=P){
  if(r<=.01)return;
  halo(x,y,r*1.9,C,.51);
  const g=ctx.createRadialGradient(x-r*.28,y-r*.44,r*.04,x,y,r);
  g.addColorStop(0,W);g.addColorStop(.32,C);g.addColorStop(.66,'#111535a1');g.addColorStop(.94,C+'c7');g.addColorStop(1,'#f4f8ff');
  disc(x,y,r,g);disc(x-r*.31,y-r*.44,r*.16,W);
  if(r>5){ctx.beginPath();ctx.arc(x,y,r*.83,.59,1.49);ink(C,1.24,false)}
 }
 function ring(x,y,rx,ry=rx,rot=0,C=P,w=2){
  if(rx<.1||ry<.1)return;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,T);ink(C,w)
 }
 function arc(x,y,r,start,span,C=P,w=3){
  if(r<.04)return;ctx.beginPath();ctx.arc(x,y,r,start,start+span,span<0);ink(C,w)
 }
 function star(x,y,r,C=P,rot=0){
  if(r<.1)return;
  halo(x,y,r*1.85,C,.68);
  at(x,y,rot,()=>{
   facet([[-r,0],[-.18*r,-.16*r],[0,-1.23*r],[.16*r,-.17*r],[r,0],[.16*r,.17*r],[0,r*1.23],[-.18*r,.16*r]],C,'ee',null);
   disc(0,0,.21*r,W)
  })
 }
 function polygon(x,y,r,count=6,ang=0,C=P){
  const pts=[];N(count,(i,z)=>pts.push([x+r*c(ang+T*z),y+r*s(ang+T*z)]));
  facet(pts,C,'42',null);path([...pts,pts[0]],C,2.1)
 }
 function panel(x,y,w,h,r=0,C=P){
  at(x,y,r,()=>{facet([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],C,'4d',C);
   ray(-.45*w,-h*.44,.44*w,-h*.44,W,1.45)})
 }
 function arrow(x,y,X,Y,C=P,width=3){
  ray(x,y,X,Y,C,width);at(X,Y,Math.atan2(Y-y,X-x),()=>facet([[5,0],[-11,-6],[-6,0],[-11,6]],C,'f4'))
 }
 function leaf(x,y,len,rot,C=P,width=len*.24){
  if(len<.1)return;
  if(natural&&atlas.matter?.naturalWidth&&len>12&&C===P){
   smallLeaf(ctx,atlas,x+.5*len*c(rot),y+.5*len*s(rot),len,rot,width);return
  }
  at(x,y,rot,()=>{
   ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(.25*len,-width*1.65,len*.69,-width,len,0);
   ctx.bezierCurveTo(len*.6,width,.31*len,width*1.55,0,0);ctx.closePath();
   ctx.fillStyle=C+'a8';ctx.fill();ink(C,1.4,false);ray(0,0,len*.84,0,W,1.15)
  })
 }
 function prism(x,y,height,width=12,ang=0,C=P){
  if(height<.3)return;
  at(x,y,ang,()=>{
   const k=-height*.68;
   facet([[0,4],[-width,-4],[-width*.76,k],[0,-height],[width,k],[width*.86,-7]],C,'84');
   facet([[0,4],[0,k*.93],[width,k],[width*.86,-7]],C,'ac',C);
   facet([[-width*.76,k],[0,-height],[width,k],[0,k*.89]],C,'cf',W);
   ray(0,k*.91,0,2,W,1.5);halo(0,-height,15,C)
  })
 }
 function block(x,y,w,h,C=P,off=w*.32){
  facet([[x-w/2,y],[x-w/2,y-h],[x+w/2,y-h],[x+w/2,y]],C,'ab',C);
  facet([[x-w/2,y-h],[x-w/2+off,y-h-off*.58],[x+w/2+off,y-h-off*.58],[x+w/2,y-h]],C,'bd');
  facet([[x+w/2,y-h],[x+w/2+off,y-h-off*.58],[x+w/2+off,y-off*.58],[x+w/2,y]],'#182450','ac',C)
 }
 function flash(x,y,H,w,C=P){
  if(H<.1||w<.1)return;
  const g=ctx.createLinearGradient(x,y,x,y-H);
  g.addColorStop(0,W);g.addColorStop(.13,C+'d6');g.addColorStop(1,C+'00');
  ctx.fillStyle=g;ctx.fillRect(x-w*.5,y-H,w,H);ray(x,y,x,y-H*.73,C,1.3);halo(x,y,w*1.2,C)
 }
 function zap(x,y,X,Y,C=P,w=2.6,seed=1){
  materialLine(ctx,x,y,X,Y,C,w*.61,seed*9+4*a,level)
 }
 function trail(fn,C=P,w=3,k=t){
  const end=clamp(k);curve(q=>fn(q*end),C,w,29);star(...fn(end),w*2+3,C,a)
 }
 function burst(x,y,n,r,ang=0,C=P,elong=.75){
  N(n,(i,z)=>{
   const b=ang+z*T,R=r*(.68+.32*rnd(i+9)),X=R*c(b),Y=R*elong*s(b);
   ray(x+X*.45,y+Y*.45,x+X,y+Y,i%4?C:W,1.5+(i%3)*.78);
   if(detail&&i%3===0)star(x+X,y+Y,5,C,a)
  })
 }
 function helix(x,y,length,r,rot=0,loops=1.6){
  at(x,y,rot,()=>{
   for(let i=0;i<15;i++){const u=i/14,z=r*s(a+u*T*loops);ray(length*u,-z,length*u,z,i%2?W:B,1.3)}
   pair(j=>curve(q=>[length*q,j*r*s(a+q*T*loops)],j>0?P:B,3.6))
  })
 }
 function flame(x,y,H,w,rot=0,C=P){
  if(H<.1)return;
  at(x,y,rot,()=>{
   const sway=s(a*2+x*.13)*w;
   halo(0,-H*.4,H*.56,C,.37);
   for(const k of [1,.62,.32]){
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(-w*1.4*k,-H*k*.12,sway*k-w*.5*k,-H*k*.5,sway*.55,-H*k);
    ctx.bezierCurveTo(w*k+sway,-H*k*.6,1.4*w*k,-H*k*.2,0,0);
    ctx.fillStyle=k===1?C+'cd':k>.5?B+'cd':W;ctx.fill()
   }
  })
 }
 return {N,pair,polar,hue,clamp,ease,rnd,s,c,T,t,d,h,v,a,W,P,B,at,radial,dim,halo,ray,path,curve,facet,disc,orb,ring,arc,star,polygon,panel,arrow,leaf,prism,block,flash,zap,trail,burst,helix,flame,
  grand:()=>grand(ctx,100,t,P)}
}


// Local x follows the shot. Short ranged casts retain a readable minimum
// brush size. Misses traverse the lane but never play the contact animation.
function flight(b,route,L,F,head,jetHead){
 const {t,P,B,W,curve,star,zap,at,ray,path,leaf,ring,orb,prism,halo,dim,arrow,polygon,facet,disc,arc}=b;
 const q=clamp(F),X=L*q;
 const dy=u=>s(u*Math.PI)*Math.min(L*.22,46);
 const offset=u=>({
  corkscrew:s(u*14)*dy(u)*.46,sine:s(u*9)*dy(u)*.78,vault:-dy(u)*1.45,ripple:s(u*23)*dy(u)*.26,
  bend:-dy(u),pendulum:dy(u)*s(u*6),flare:dy(u)*.63,rise:-dy(u)*.67
 })[route]||0;
 const Y=offset(q);
 const section=(fn,C,w,len=.52)=>curve(u=>{const j=Math.max(0,q+len*(u-1));return [L*j,fn(j)]},C,w,24);
 const jet=(fn=offset,C=P,w=4)=>{section(fn,C,w);section(fn,W,w*.34,.25)};
 if(route==='spark'){zap(0,0,X,Y,P,4);zap(0,0,X,Y,W,1.3,3)}
 else if(route==='laser'||route==='spectrum'||route==='split'){
  const n=route==='spectrum'?7:route==='split'?3:1;
  N(n,(i,z)=>ray(0,0,X,(z-.5+.5/n)*Math.min(72,L*.33),n===7?hue[i]:i===1?B:P,n===1?8:3));
  ray(0,0,X,0,W,1.7)
 }else if(route==='corkscrew'||route==='pair'||route==='helix'){
  pair(j=>section(u=>j*dy(u)*(route==='pair'?.35:.42*s(u*(route==='helix'?27:14))),j>0?P:B,3,.72))
 }else if(route==='beads'||route==='steps'||route==='seed'||route==='pearl'||route==='rungs'){
  N(9,i=>{
   const r=q-i*.057;if(r<=0)return;
   const x=L*r,y=9*s(i*.8+5*q),size=10-i*.82;
   if(route==='rungs')ray(x,-size,x,size,i%2?P:B,3);
   else if(route==='steps')polygon(x,0,size,4,.78,i%3?P:B);
   else if(route==='seed')leaf(x,0,size*2,i%2?-.58:.58,i%2?P:B);
   else orb(x,route==='beads'?0:y,size*(route==='pearl'?1:.61),i%2?P:B)
  })
 }else if(route==='jet'||route==='fan'||route==='wings'||route==='wind'){
  N(6,(i,z)=>section(r=>(z-.43)*dy(r)*(route==='wings'?2:1.4)+4*s(r*10+i),i%2?P:B,i%2?2:3,.22+i*.067))
 }else if(route==='sonar'){
  N(6,i=>{if(X>i*23)arc(X-27-i*23,0,27+i*2,-.94,1.88,i%2?P:B,3)})
 }else if(route==='fold'||route==='shards'){
  N(7,i=>{const x=X-i*19;if(x>0){if(route==='fold')path([[x-9,-16],[x,0],[x-9,16]],i%2?P:B,3);else prism(x,5*s(i),27-i*2,5,Math.PI/2+.2*s(i),i%2?P:B)}})
 }else if(route==='spring')section(r=>13*s(r*49),P,3,.95)
 else if(route==='roots')pair(j=>section(r=>j*dy(r)*(.31+.11*s(44*r)),j>0?P:B,3,.91))
 else if(route==='binary')N(2,i=>section(r=>13*s(i*Math.PI+Math.floor(r*10)*2.3),i?P:B,3,.85))
 else if(route==='rays')pair(j=>ray(0,12*j,X,2*j,j>0?P:B,4))
 else jet(offset,P,route==='meteor'?11:4.2);
 if(route==='quill')leaf(X-47,Y,54,0,B,8);
 else if(route==='meteor')orb(X,Y,15,B);
 else if(route==='arc')ring(X,Y,13,19,q*6,P,2.8);
 else if(route==='dart')arrow(Math.max(0,X-40),Y,X,Y,B,5);
 else if(route==='pulse')pair(j=>arc(X,Y,14,j>0?-.9:Math.PI-.9,1.8,B));
 jetHead(X,Y,Math.atan2(offset(q)-offset(Math.max(0,q-.04)),L*.04||1));
 halo(X,Y,23,P,.77);
 if(head){
  // Even a complete miss carries its scientist's own design. The small
  // travelling drawing merges into the full composition at contact.
  dim(.8,()=>at(X,Y,0,head,.31));
  star(X,Y,6,W,q*5)
 }
}

export function drawSkill(ctx,f,age,options={},grand=()=>{},own=true,atlas={},depth='full'){
 const above=depth==='front',below=depth==='base';
 const score=directionFor(f);
 if(!score||age<0)return false;
 const back=f.kind==='return',after=f.kind==='echo',linked=f.kind==='chain',ult=f.skill===3;
 const toss=f.mod==='lob',roundTrip=back||f.mod==='return';
 const life=roundTrip?.6:linked?.49:after?.78:ult?1.76:toss?.60:1.12;
 if(age>=life)return false;
 const u=clamp(age/life),mode=f.mode,area=mode==='area',self=mode==='instant';
 const beam=mode==='line',dash=mode==='dash',cone=mode==='cone',direct=beam||dash||mode==='enemy'||mode==='ally'||linked;
 const X=f.tx,Y=f.ty,dx=X-f.x,dy=Y-f.y,D=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
 const scheme=palette[score.tone],radius=f.r||60;
 const fromX=f.x+(linked||back?0:Math.sign(dx)*Math.min(31,Math.abs(dx)*.27)),fromY=f.y-(linked||back?43:79);
 const endY=Y-(dash?14:43),L=Math.hypot(X-fromX,endY-fromY),axis=Math.atan2(endY-fromY,X-fromX);
 const delay=after?0:linked?.09:roundTrip||toss?.6:dash?.13:direct?Math.min(.24,.038+D*.00053):0;
 const t=roundTrip||!after&&toss?u:clamp((age-delay)/(life-delay)),F=delay?clamp(age/delay):1;
 const scene=designs[effectKey(f.hero,f.skill,f.moduleIndex)];
 const level=detailLevel(options,options.crowd??1);
 const b=atelier(ctx,scheme,t,options,grand,atlas,level,['darwin','mendel','linnaeus','schleiden','ingenhousz','mcclintock','margulis'].includes(f.hero));
 const jetHead=(x,y,r)=>projectile(ctx,atlas,scene,b,level,x,y,r,F,linked?.68:1);
 const {P,B,W,at,dim,ray,arc,star,halo,burst}=b;
 ctx.save();ctx.lineCap=ctx.lineJoin='round';
 // Do not fade to nothing at the turning point of a two-leg projectile.
 const fadeOut=roundTrip&&!back?1:clamp((life-age)*6);
 ctx.globalAlpha*=fadeOut*(back?1:clamp(.18+age*21))*(own?1:.78);
 if(!below&&!after&&!toss&&!roundTrip&&direct&&L>5&&age<delay+.23){
  const head=roundTrip?null:()=>{
   const miniature=atelier(ctx,scheme,.17+.57*F,{glow:false,particles:0},grand);
   score.draw(miniature);
  };
  dim(1-Math.max(0,age-delay)/.23,()=>{
   if(f.mod==='fork'&&!linked){
    for(const side of [-1,0,1]){
     const tx=X-side*dy*.32,ty=endY+side*dx*.32;
     at(fromX,fromY,Math.atan2(ty-fromY,tx-fromX),()=>flight(b,score.route,Math.hypot(tx-fromX,ty-fromY),F,side===0?head:null,jetHead))
    }
   }else at(fromX,fromY,axis,()=>flight(b,score.route,L,F,head,jetHead))
  })
 }
 if(!below&&!after&&(toss||roundTrip)){
  const off=toss?165:({vault:69,pendulum:49,bend:74,arc:59,corkscrew:37,
   spring:22,ripple:34,binary:15,pair:29,fold:41,helix:31,shards:57})[score.route]??25;
  const atPoint=r=>{
   const k=['ripple','spring','corkscrew'].includes(score.route)&&!toss?3:1;
   return [fromX+(X-fromX)*r,fromY+(endY-fromY)*r-off*s(r*Math.PI*k)*(back?-1:1)]
  };
  const [x,y]=atPoint(F);
  b.curve(q=>atPoint(Math.max(0,F-.32+q*.32)),P,4);
  b.curve(q=>atPoint(Math.max(0,F-.19+q*.19)),W,1.7);
  if(options.particles!==0)N(4,i=>{
   const k=F-.066*i;
   if(k>0)star(...atPoint(k),5-i,B,i+t)
  });
  const q0=atPoint(Math.max(0,F-.025)),q1=atPoint(Math.min(1,F+.025));
  // A moving body, separate wakes and a crisp leading edge remain visible on both legs.
  if(level>0){
   for(let j=2;j>0;j--){
    const k=F-.061*j;if(k<=0)continue;
    const [u,v]=atPoint(k);
    dim(.19/j,()=>projectile(ctx,atlas,scene,b,0,u,v,Math.atan2(y-v,x-u),k,.88-.09*j))
   }
  }
  projectile(ctx,atlas,scene,b,level,x,y,Math.atan2(q1[1]-q0[1],q1[0]-q0[0]),F,scene.material==='blade'?1.04:1.48);
  at(x,y,back?Math.PI:0,()=>{
   dim(.86,()=>score.draw(b));
   if(level>0)matterPass(ctx,atlas,scene,b,level,false,options.glow!==false,true);
  },toss?.76:.73);
  ctx.restore();return true
 }
 if(!after&&(age<delay||beam&&f.miss)){ctx.restore();return true}
 let x=X,y=Y-(area||dash||ult||after?12:49);
 let scale=area||ult||dash||after?Math.max(.48,radius*.01):.8;
 if(self){x=f.x;y=f.y-(ult?14:45);scale=ult?radius/100:f.style==='teamheal'||f.mod==='ward' ?Math.min(radius/112,1.48):.84}
 if(cone){x=f.x+.54*dx;y=f.y+.54*dy-29;scale=D*.0065}
 if(linked)scale=.52;
 // Range marks are quiet and independent of the principal silhouette.
 if(!above&&(area||ult||after)){
  dim(.58*(1-t),()=>{
   for(const q of [.14,1.71,3.28,4.85])arc(X,Y,radius,q,.92,P,1.55)
  })
 }
 if(!above&&cone){
  dim(.38*(1-t),()=>pair(j=>ray(f.x,f.y-4,f.x+D*c(angle+j*f.arc/2),f.y-4+D*s(angle+j*f.arc/2),P,1.6)))
 }
 const rise=ult?.71+.29*ease(t*4):.6+.4*ease(t*5.6);
 // Keep strike, continuing field and self-cast animations legible when
 // the decorative particles and highlights have been turned off.
 const settle=ult||area||after||cone?1:self?1+.055*s(t*T*1.6):1+.095*s(t*T)*s(t*3.14159);
 
 at(x,y,cone?angle:0,()=>{
  if(after)ctx.globalAlpha*=.86;
  // A returning projectile or echo keeps its own original study, even if W changed.
  if(!above)matterPass(ctx,atlas,scene,b,level,ult,options.glow!==false);
  if(below)return;
  const amount=scene.material==='conversion'?1:['apple','lead','inertia','coil','storm','climates','strandB','flames','lunar','hydrogen','clockwork','giant'].includes(scene.material)?.49:ult?.65:.78;
  dim((above?.87:1)*amount*(1-.54*clamp((t-.68)/.32)),()=>score.draw(b));
  matterPass(ctx,atlas,scene,b,level,ult,options.glow!==false,true);
  if(ult&&level>1){
   const n=Math.max(4,Math.floor(17*Math.min(1,options.particles??1)));
   dim(.75*b.h,()=>N(n,i=>{
    const r=48+45*rnd(i),k=(i*.618+t)%1,x=r*c(i*2.4+t),y=r*s(i*2.4+t)*.7-66*k;
    star(x,y,(1-k)*(2+i%4),i%2?P:B,i+b.a)
   }))
  }
 },scale*(after?.85:1)*rise*settle);
 ctx.restore();return true
}

