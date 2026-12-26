// Field-specific effects are evaluated from the authoritative match clock.
// The two passes place the caster between the foreground and background structures.
const TAU=Math.PI*2;
const sat=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const u=sat(x);return u*u*(3-2*u)};
const blend=(a,b,t)=>a+(b-a)*t;
const rand=i=>{const n=Math.sin(i*132.731+2.63)*41215.2;return n-Math.floor(n)};
export const SCHOOLS={
 '물리학':{title:'시공간 수축',tint:'#87dfff'},
 '화학':{title:'분자 재결합',tint:'#ffb368'},
 '생명과학':{title:'이중나선 성장',tint:'#77ffb4'},
 '지구과학':{title:'지층 융기',tint:'#ffd588'}
};
function line(c,ps,col,w=1,fill){
 if(!ps.length)return;
 c.beginPath();c.moveTo(...ps[0]);for(let j=1;j<ps.length;j++)c.lineTo(...ps[j]);
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
}
function ellipse(c,x,y,a,b,fill,stroke,w=1,r=0){
 c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function shine(c,x,y,r,col,opacity=1){
 if(r<1)return;
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=opacity;
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.36,col+'78');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function glint(c,x,y,s,col){
 line(c,[[x-s,y],[x-s*.18,y-s*.2],[x,y-s*1.45],[x+s*.18,y-s*.2],[x+s,y],[x+s*.18,y+s*.2],[x,y+s*1.45],[x-s*.18,y+s*.2]],null,0,col)
}
function bond(c,a,b,col,w){
 line(c,[a,b],'#07172ac9',w+3);line(c,[a,b],col,w);line(c,[a,b],'#ffffecb3',w*.27)
}
function sphere(c,x,y,r,col){
 const g=c.createRadialGradient(x-r*.3,y-r*.35,.1,x,y,r);
 g.addColorStop(0,'#ffffff');g.addColorStop(.26,col);g.addColorStop(.73,col+'ce');g.addColorStop(1,'#112036');
 ellipse(c,x,y,r,r,g,col,1.45);ellipse(c,x-r*.32,y-r*.35,r*.21,r*.13,'white',null,1,-.55)
}
function physics(c,k,f,l){
 const t=k*TAU,bind=ease((k-.18)*1.65),warp=1-ease((k-.78)*4.6)*.58;
 if(!f){
  // A Cartesian sheet folds down into a moving gravity well.
  const focus=-74-18*bind;
  c.save();c.translate(0,focus);c.rotate(-.19);
  const n=l?7:5;
  for(let j=-n;j<=n;j++)for(let axis=0;axis<2;axis++){
   const p=[];
   for(let i=-15;i<=15;i++){
    const x=(axis?j/n:i/15)*126,y=(axis?i/15:j/n)*106;
    const R=Math.hypot(x,y),a=Math.atan2(y,x),s=Math.exp(-R*R/9400)*bind;
    const r=R*(1-.8*s)*warp;
    p.push([r*Math.cos(a+s*1.9),r*Math.sin(a+s*1.9)+s*14])
   }
   line(c,p,Math.abs(j)%2?'#68ccff7e':'#b8acffba',j?.93:1.8)
  }
  const r=21+64*bind;
  if(l)shine(c,0,0,175,'#3375f9',.54);
  ellipse(c,0,0,r,r*.87,'#03051ce9','#8fefff',2.1);
  for(let i=0;i<4;i++){
   c.beginPath();c.ellipse(0,0,r+i*4,r*.87+i*3,0,t*(i%2?1:-1)+i,t*(i%2?1:-1)+i+3.8);
   c.strokeStyle=['#fffcd3','#66e6ff','#528fff','#aca1ff'][i];c.lineWidth=3-i*.52;c.stroke()
  }
  for(let j=0;j<(l?48:17);j++){
   const a=rand(j)*TAU+t*.58,u=(rand(j+78)+k*2)%1,R=r+u*50;
   line(c,[[R*Math.cos(a),R*.86*Math.sin(a)],[(R+11)*Math.cos(a-.1),(R+11)*.86*Math.sin(a-.1)]],j%4?'#76d5ff90':'#ffffe9',j%3*.64+.45)
  }
  c.restore()
 }
 // Two moving masses trace intersecting eccentric orbits. Hide the front path near the face.
 for(let j=0;j<2;j++){
  const pt=a=>[Math.cos(a)*(110-j*17)*warp,-49+Math.cos(a)*(j?37:-33)+Math.sin(a)*19];
  const offset=f?0:Math.PI;
  const pts=Array.from({length:43},(_,i)=>pt(offset+i*Math.PI/42));
  line(c,pts,j?'#c487ff6b':'#49c3ff6b',4);line(c,pts,j?'#ebcdffcf':'#befaff',1);
  const a=t*(j?3:2)+j*2.44;
  if((Math.sin(a)>0)!==f)continue;
  const [X,Y]=pt(a),ink=j?'#e1a0ff':'#41caff';
  line(c,Array.from({length:12},(_,n)=>pt(a-.56+n*.05)),ink,3);
  if(l)shine(c,X,Y,33,ink,.88);glint(c,X,Y,11,'#ffffff')
 }
 if(f&&k>.83){
  const v=ease((k-.83)/.17);
  line(c,[[-133*v,-56],[130*v,-56]],'#86deff',3);shine(c,0,-56,47*v,'#c5faff')
 }
}
function chemistry(c,k,f,l){
 const t=TAU*k,r=94-16*ease(k*2),T=ease((k-.1)*1.62);
 // A bent reagent stream and two free ions close a six-membered ring, then cleave into products.
 const points=[];
 for(let i=0;i<6;i++){
  const a=Math.PI*(i+.5)/3;
  const u=ease((k-i*.048)*2.65);
  points.push([Math.cos(a)*(r+12*Math.sin(t+i))+Math.sin(t*2+i)*9*(1-u),blend(-12+Math.cos(i)*19,-77+Math.sin(a)*101,u)+Math.sin(t*3+i)*3]);
 }
 if(!f){
  for(const side of [-1,1]){
   const arm=[[-side*12,-8],[side*42,-26],[side*112,-93],[side*112,-133],[side*132,-149]];
   line(c,arm,'#432752',10);line(c,arm,'#ffa155',6);line(c,arm,'#fff2af',1.5);
   if(l)for(let i=0;i<8;i++){
    const phase=(i/8+k*2)%1;
    ellipse(c,side*(110+Math.sin(i+t*2)*10),-42-phase*135,1+i%4,1+i%4,'#ffca824d','#fff8b9',1)
   }
  }
  for(let i=0;i<6;i++){
   if(i===0||i===1||i===2)continue;
   const a=points[i],b=points[(i+1)%6];
   bond(c,a,[blend(a[0],b[0],T),blend(a[1],b[1],T)],'#ffe3ac',4);
   if(i%2)line(c,[a,b].map(([x,y])=>[x*.89,y*.91-7]),'#ffa05b',2)
  }
  if(l)shine(c,0,-46,117,'#f97634',.49)
 }else{
  for(let i=0;i<3;i++){
   const a=points[i],b=points[i+1];
   bond(c,a,[blend(a[0],b[0],T),blend(a[1],b[1],T)],'#67e9e5',3.8)
  }
 }
 for(let i=0;i<6;i++){
  if((i>=1&&i<=2)!==f)continue;
  const [x,y]=points[i],col=['#ff7938','#83eeff','#ffc240','#ff5f6b','#80ecff','#ffc55d'][i];
  const direction=x>0?1:-1,rad=i%2?10:14;
  if(i!==1&&i!==2){
   const a=i*Math.PI/3+t*1.5,X=x+direction*(23+Math.sin(a)*11),Y=y+Math.cos(a)*24;
   bond(c,[x,y],[X,Y],'#f4f1cf',3);sphere(c,X,Y,6,'#b8efff')
  }
  if(l)shine(c,x,y,rad*2.6,col,.82);sphere(c,x,y,rad,col)
 }
 if(!f&&k>.42){
  for(let i=0;i<(l?15:6);i++){
   const v=(rand(i+43)+k*2)%1,a=i*2.399+t*.36;
   const x=Math.cos(a)*v*136,y=-60+Math.sin(a)*v*122;
   glint(c,x,y,6*(1-v),i%2?'#fff7ad':'#ff8641')
  }
 }
}
function leaf(c,x,y,s,angle,col){
 if(s<.5)return;
 c.save();c.translate(x,y);c.rotate(angle);
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(s*.28,-s*.66,s*.66,-s*.22,s,0);
 c.bezierCurveTo(s*.55,s*.51,s*.13,s*.36,0,0);
 c.fillStyle=col;c.fill();line(c,[[0,0],[s*.73,-.025*s]],'#ebffd9',.93);c.restore()
}
function biology(c,k,f,l){
 const t=k*TAU,h=218*ease(k*1.85),phase=t*1.58;
 if(!f){
  // A pair of growing fronds unfolds from the soil around the helix.
  for(const d of [-1,1]){
   const pt=a=>[d*(29+61*Math.sin(a*2.36)+6*Math.cos(a*9+t)),-h*a*.88+9];
   line(c,Array.from({length:29},(_,n)=>pt(n/28)),'#16563b',6);
   line(c,Array.from({length:29},(_,n)=>pt(n/28)),'#a2ef69',2.5);
   for(let i=1;i<=9;i++){
    const [x,y]=pt(i/10);
    leaf(c,x,y,(27+6*Math.sin(i*4))*ease((k-i*.036)*4),d>0?(i%2?-.85:-2.28):(i%2?-2.35:-.72),i%2?'#55d88b':'#2d9748')
   }
  }
  if(l)shine(c,0,-68,119,'#3cff82',.36)
 }
 const pt=(i,d)=>{
  const a=i*.235+phase+d*Math.PI;
  return [Math.sin(a)*(54+7*Math.sin(t)),-i*3.65+11,Math.cos(a)];
 };
 const top=Math.floor(h/3.65);
 for(let i=0;i<top;i++){
  const a=pt(i,0),b=pt(i,1);
  if(!f&&i%3===0){
   const mid=[(a[0]+b[0])*.5,a[1]];
   line(c,[a,mid],i%2?'#fcdb66':'#96ffdf',2.4);
   line(c,[mid,b],i%2?'#74cfff':'#ffa481',2.4)
  }
  for(const d of [0,1]){
   const [x,y,z]=d?b:a;
   if((z>0)!==f)continue;
   const q=pt(i+1,d),clr=d?'#78ff84':'#59fbff';
   c.save();if(f&&Math.abs(x)<32&&y< -79&&y> -147)c.globalAlpha*=.18;
   line(c,[[x,y],q],clr+'55',6);line(c,[[x,y],q],clr,2.2);
   if(i%3===0)ellipse(c,x,y,2.7,2.7,'#fffadc',clr,1);
   c.restore()
  }
 }
 if(l&&!f)for(let i=0;i<18;i++){
  const u=(rand(i)+k)%1,x=(rand(i+44)-.5)*238,y=-u*198;
  glint(c,x,y,2+3*rand(i+102),'#e2ff99')
 }
}
function shard(c,x,y,s,angle,hi){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
 line(c,[[-16,-4],[-9,-17],[7,-19],[15,-6],[9,11],[-7,15]],'#f8c988',1.2,'#673e42');
 line(c,[[-16,-4],[-9,-17],[7,-19],[5,-7],[-10,3]],null,0,hi);
 line(c,[[5,-7],[7,-19],[15,-6],[9,11]],null,0,'#9b6142');
 line(c,[[-11,5],[0,-3],[9,-1]],'#ffc579',1.45);c.restore()
}
function earth(c,k,f,l){
 const t=k*TAU,up=ease(k*2.05);
 if(!f){
  // Fault blocks rise at different rates. Sediment layers end at each fracture.
  for(const d of [-1,1])for(let j=0;j<3;j++){
   const x=d*(46+j*29),w=27,h=(j===0?119:j===1?165:88)*ease((k-j*.08)*2.5);
   c.save();c.translate(x,0);c.rotate(d*.084);
   line(c,[[-w*.55,0],[-w*.51,-h+10],[w*.13,-h],[w*.52,-h+4],[w*.48,-2]],'#d6a775',1,'#3c303f');
   for(let i=0;i<6;i++){
    const y=-h*i/6,Y=-h*(i+1)/6;
    line(c,[[-13,y],[12,y-7],[12,Y+3],[-13,Y+9]],null,0,['#512c34','#8b4a38','#d98447','#b08a69','#8b675b','#ffcd87'][i]);
    line(c,[[-11,y],[3,y-4],[11,y-5]],i%2?'#ffc277':'#e9905c',1.7)
   }
   line(c,[[-13,-h+12],[0,-h],[14,-h+3],[1,-h+17]],'#ffeaab',1,'#ffd58e');
   c.restore()
  }
  if(l)shine(c,0,-31,134,'#f88439',.62)
 }
 for(let i=0;i<19;i++){
  const u=(k*1.4+i/19)%1,a=t*2+i*2.399,rad=33+u*86;
  if((Math.sin(a)>0)!==f)continue;
  const x=Math.cos(a)*rad,y=10-up*182*u+Math.sin(a)*rad*.24;
  if(f&&Math.abs(x)<34&&y< -64)continue;
  if(i%2===0||l)shard(c,x,y,.23+.57*rand(i+5),a,'#edb97d')
 }
 for(let j=0;j<4;j++){
  const ps=[];
  for(let i=0;i<24;i++){
   const a=(f?0:Math.PI)+Math.PI*i/23,u=(j+i/34+k*4)%4/4,R=36+u*93;
   ps.push([Math.cos(a)*R,12-up*u*189+Math.sin(a)*R*.24])
  }
  for(let i=1;i<ps.length;i++)if(Math.abs(ps[i][1]-ps[i-1][1])<36&&!(f&&Math.abs(ps[i][0])<36&&ps[i][1]<-77&&ps[i][1]>-158))
    line(c,[ps[i-1],ps[i]],f?'#fff0cb80':'#ffaf568c',1.1+j*.31)
 }
}
const visual={'물리학':physics,'화학':chemistry,'생명과학':biology,'지구과학':earth};
export function portalLayer(c,field,x,y,progress,front,options={}){
 const k=sat(progress),light=options.glow!==false&&options.particles!==0;
 c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
 c.globalAlpha*=ease(k*9)*(1-.81*ease((k-.94)/.06));
 const compression=1-.58*ease((k-.88)/.12);
 c.scale((.78+.22*ease(k*4))*compression,.68+.32*ease(k*4));
 visual[field](c,k,front,light);
 if(k>.85&&!front&&light)shine(c,0,-60,135*ease((k-.85)/.15),SCHOOLS[field].tint,.88);
 c.restore()
}
export function afterGate(c,field,x,y,u,arrival,opts){
 if(u<0||u>=1)return;
 c.save();c.globalAlpha*=(1-u)**2;
 if(arrival)portalLayer(c,field,x,y,.82-u*.36,false,opts);
 else portalLayer(c,field,x,y,.91+u*.085,true,opts);
 const col=SCHOOLS[field].tint;
 for(let i=0;i<14;i++){
  const a=TAU*i/14+u*1.22;
  const d=24+106*u;
  glint(c,x+Math.cos(a)*d,y-55+Math.sin(a)*d*.82,9*(1-u),i%3?col:'#fffafa')
 }
 c.restore()
}
