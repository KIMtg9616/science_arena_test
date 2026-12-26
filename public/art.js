import {HOME} from './terrain.js';
import {CHIPS,PINGS} from './catalog.js';
import {drawFieldUnit} from './people.js';
import {activeSkills,castPlan,effectFactor,impulse,interference,RECOVERY,HEROES,heroById,EFFECTS,fieldById} from './engine.js';
export const SPRITES={};
const artNames=['roster','scientists','physics','discoveries','spectra','units','props','icons','grove','rift','bridge'];
export const textureReady=Promise.all(artNames.map(id=>new Promise(resolve=>{
 const img=new Image();SPRITES[id]=img;
 img.onload=()=>resolve(true);img.onerror=()=>resolve(false);
 img.src=globalThis.ARENA_DATA?.[id]||'./assets/'+id+'.webp';
})));
const sheets={physics:[3,2],discoveries:[5,3],icons:[6,4],spectra:[6,4],scientists:[4,4],units:[4,4],roster:[4,3],props:[3,3]};
export const atlasCss=(id,index=0)=>{
 if(id==='icons'&&index>=24){id='spectra';index-=24}
 const [cols,rows]=sheets[id]||[1,1];
 const x=(index%cols)/Math.max(1,cols-1)*100,y=Math.floor(index/cols)/Math.max(1,rows-1)*100;
 return 'background-image:var(--art-'+id+');background-size:'+cols*100+'% '+rows*100+'%;background-position:'+x+'% '+y+'%;';
};
export const scientistIndex=id=>HEROES.findIndex(a=>a.id===id);
// Fixed positions in roster.webp, independent of team, seat and filtered card order.
export const portraitCss=id=>{
 const i=scientistIndex(id);
 if(i>=34)return atlasCss('discoveries',i-34);
 if(i>=28)return atlasCss('physics',i-28);
 return i<12?atlasCss('roster',Math.max(i,0)):atlasCss('scientists',i-12)
};
export const iconFor=(id,i)=>[[0,1,2,3],[4,5,6,7],[8,9,6,3],[10,1,8,11],[13,22,9,14],[12,22,16,14],[6,15,2,17],[15,16,1,17],[18,16,19,17],[20,22,6,21],[21,22,2,0],[23,1,6,19],
 [24,1,9,25],[26,16,2,27],[28,6,1,29],[30,22,2,31],
 [32,16,10,33],[34,1,16,35],[36,22,6,37],[38,16,15,39],
 [40,6,9,41],[42,22,2,43],[44,16,6,45],[46,9,6,47],
 [4,1,2,7],[13,22,6,31],[18,16,19,17],[23,22,2,21],
 [8,9,2,3],[6,2,28,29],[28,22,10,30],[24,9,6,25],[30,1,8,31],[4,16,24,27],
 [13,22,32,33],[12,10,6,29],[34,15,2,14],[38,16,9,39],[10,1,28,11],
 [40,22,2,24],[15,16,44,41],[18,16,1,47],[36,22,6,37],[42,16,15,43],
 [20,22,23,21],[24,22,6,21],[23,12,20,19],[28,16,9,29],[8,9,6,0]][heroById(id).theme]?.[i]??0;
export const palette=['#6dd7ff','#56bdff','#c9a1ff','#7bffb4','#ffa254','#ffcd6a','#a2ee65','#5cf7ae','#4aefdb','#82ebff','#ff8042','#3dd7ff',...HEROES.slice(12).map(h=>h.color)];
export const TEAM=['#44e8ff','#ff766a','#ebbf71'];
const TAU=Math.PI*2;
const box=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
function circle(c,x,y,r,fill,edge,width=1){
 if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);
 if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function oval(c,x,y,rx,ry,fill,edge,width=1,rotation=0){
 if(rx<=0||ry<=0)return;c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,TAU);
 if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function rounded(c,x,y,w,h,r,fill,edge,lw=1){
 if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));
 if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
}
function path(c,pts,color,width=1,fill=''){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(color){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
}
function label(c,str,x,y,size,color='#fff',align='center',weight=700,edge=3){
 c.font=weight+' '+size+'px system-ui,"Noto Sans CJK KR","Malgun Gothic",sans-serif';c.textAlign=align;c.textBaseline='middle';
 if(edge){c.strokeStyle='#010716d9';c.lineWidth=edge;c.strokeText(str,x,y)}c.fillStyle=color;c.fillText(str,x,y);
}
function glow(c,x,y,r,color,alpha=.55){if(paintOptions.glow===false||!r)return;
 if(r<1)return;const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(.34,color+'a8');g.addColorStop(1,color+'00');
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;circle(c,x,y,r,g);c.restore();
}
function tile(c,id,i,x,y,w,h=w,flip=false){
 const img=SPRITES[id];if(!img?.naturalWidth||i<0)return;
 const [cols,rows]=sheets[id];
 const sw=img.naturalWidth/cols,sh=img.naturalHeight/rows;
 const u=i%cols*sw,v=Math.floor(i/cols)*sh;
 if(id==='roster'){c.drawImage(img,u,v,sw,sh,x-w/2,y-h/2,w,h);return}
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(img,u+1,v+1,sw-2,sh-2,-w/2,-h/2,w,h);c.restore();
}
function rotateSpark(c,x,y,r,color,a=0){
 c.save();c.translate(x,y);c.rotate(a);
 path(c,[[0,-r],[r*.18,-r*.15],[r*.78,0],[r*.16,r*.16],[0,r],[-r*.16,r*.16],[-r*.78,0],[-r*.16,-r*.16]],null,0,color);c.restore()
}
function electric(c,x,y,u,v,color,seed){
 const pts=[[x,y]],steps=12;
 // Blend the two neighbouring bolt shapes instead of cutting between bright strokes.
 const a=Math.floor(seed),f=seed-a,k=f*f*(3-2*f);
 for(let j=1;j<steps;j++){
  const t=j/steps,h=Math.sin(t*Math.PI),ax=a*7+j*15.94,ay=j*33.6+a;
  pts.push([lerp(x,u,t)+lerp(Math.cos(ax),Math.cos(ax+7),k)*h*15,
            lerp(y,v,t)+lerp(Math.sin(ay),Math.sin(ay+1),k)*h*17]);
 }
 pts.push([u,v]);path(c,pts,color+'65',12);path(c,pts,color,4);path(c,pts,'#eeffff',1.7);
}
function aura(c,x,y,r,col,t,spokes){
 c.save();c.translate(x,y);c.scale(1,.77);c.rotate(t);
 for(let i=0;i<spokes;i++){
  const a=TAU/spokes*i;
  c.beginPath();c.arc(0,0,r,a+.04,a+TAU/spokes-.04);c.strokeStyle=col;c.lineWidth=2.6;c.stroke();
  rotateSpark(c,Math.cos(a)*r,Math.sin(a)*r,5,col,a)
 }
 circle(c,0,0,r*.87,null,col.slice(0,7)+'8f',1.6);c.restore();
}
function spray(c,x,y,r,col,u,n,seed,leaf=false){n=Math.round(n*(paintOptions.particles??1));
 for(let i=0;i<n;i++){
  const a=i*2.39996+seed*.37,t=box(u*1.15-(i%7)*.04,0,1);
  const reach=(1-(1-t)**3)*r*(.35+.7*Math.abs(Math.sin(i*32.4+seed)));
  const xx=x+Math.cos(a)*reach,yy=y+Math.sin(a)*reach*.78-18*t;
  c.save();c.globalAlpha*=Math.min(1,(1-t)*2.5);
  if(leaf)oval(c,xx,yy,3,8,i%3?col:'#fffcbb',null,0,a+t*3);
  else if(i%3===0)rotateSpark(c,xx,yy,4+(i%6),i%2?col:'#fff4cf',t*2);
  else path(c,[[xx,yy],[xx-Math.cos(a)*r*.08*(1-t),yy-Math.sin(a)*r*.08*(1-t)]],i%4?col:'#fffce7',2.5);
  c.restore();
 }
}
// A cast's thin ground ring indicates the actual contact area. The taller crest,
// trails, secondary light and debris are visual layers only.
function shock(c,x,y,r,col,u,intensity=1){
 const a=box(u,0,1),d=r*(1-(1-a)**3);
 if(d<=1)return;
 c.save();c.translate(x,y);c.scale(1,.73);c.globalCompositeOperation='lighter';
 c.globalAlpha*=intensity*(1-a)**1.25;
 const g=c.createRadialGradient(0,0,0,0,0,d);
 g.addColorStop(0,col+'00');g.addColorStop(.65,col+'02');g.addColorStop(.885,col+'2d');g.addColorStop(.96,col+'a6');g.addColorStop(1,col+'00');
 circle(c,0,0,d,g);circle(c,0,0,d*.944,null,'#eeffffbc',1+3*(1-a));
 for(let k=0;k<7;k++){
  let r0=d*(.89+k%3*.056),a0=k*TAU/7+u;
  c.beginPath();c.arc(0,0,r0,a0,a0+.46);c.strokeStyle=k%3?col:'#fffdde';c.lineWidth=2.7*(1-a)+.4;c.stroke()
 }
 c.restore()
}
function glint(c,x,y,r,col,k){
 if(k<=0)return;
 c.save();c.translate(x,y);c.scale(1,.065);glow(c,0,0,r,col,k*.75);c.restore();
 glow(c,x,y,r*.25,col,k*.59);
 c.save();c.globalAlpha*=k;rotateSpark(c,x,y,r*.13,'#fffadb');c.restore()
}
function pillar(c,x,y,h,w,col,a){
 c.save();c.globalAlpha*=a;c.translate(x,y);
 const g=c.createLinearGradient(0,-h,0,12);
 g.addColorStop(0,col+'00');g.addColorStop(.61,col+'61');g.addColorStop(.95,col+'aa');g.addColorStop(1,'#fffef500');
 path(c,[[-w,-h],[w,-h],[w*.3,6],[-w*.3,6]],null,0,g);
 path(c,[[-1.8,-h],[1.8,-h],[4,2],[-4,2]],null,0,g);
 c.restore()
}
// Each new instrument leaves a recognizable trace at impact. Normalized to a
// 100-unit radius to use the same animation at Q impact and R scale.
// Project the Lorenz attractor onto the x-z plane. Precompute only once.
const lorenzXZ=(()=>{
 const path=[];let x=1,y=1,z=1;
 for(let n=0;n<7200;n++){
  const dt=.005;
  [x,y,z]=[x+dt*10*(y-x),y+dt*(x*(28-z)-y),z+dt*(x*y-8*z/3)];
  if(n>=1000&&n%7===0)path.push([x*4.9,53-z*3.6]);
 }
 return path;
})();
function signature(c,n,r,u,col,large){
 if(r<=0||u>=1)return;
 const peak=Math.sin(Math.PI*u),white='#fff7df',a=u*TAU;
 c.save();c.scale(r*.01,r*.01);c.globalAlpha*=Math.min(1,peak*3)*(large?.73:.75);
 c.lineCap='round';c.lineJoin='round';
 const curve=(num,fn,ink=col,w=1.6)=>path(c,Array.from({length:num+1},(_,j)=>fn(j/num)),ink,w);
 const spark=(x,y,tint=col,s=5)=>{glow(c,x,y,s*3,tint,.54);circle(c,x,y,s*.56,white);rotateSpark(c,x,y,s*1.44,tint,a*.42)};
 if(n>=28){
  // The arena uses a circular footprint of radius 100 in this local space.
  const polar=(t,d)=>[Math.cos(t)*d,Math.sin(t)*d];
  const streak=(points,clr=col,w=2)=>{path(c,points,clr+'54',w*3.5);path(c,points,clr,w)};
  const ring=(d,clr=col,w=1.3)=>circle(c,0,0,d,null,clr,w);
  const beam=(x,y,X,Y,tint=col)=>{streak([[x,y],[X,Y]],tint,2.1);spark(lerp(x,X,u),lerp(y,Y,u),white,5)};
  const polygon=(x,y,d,count,tilt,clr)=>path(c,Array.from({length:count},(_,i)=>{const v=polar(tilt+TAU*i/count,d);return [v[0]+x,v[1]+y]}),clr,1.1,clr+'18');
  switch(n){
   case 28:{ // A contracting shadow and a tilted luminous disk
    const d=46-34*u;
    c.rotate(-.34);
    for(let j=0;j<7;j++)oval(c,0,0,d+12+6*j,10+j*2,null,j%2?col:'#ffcfa0',1.4,0);
    c.save();c.globalCompositeOperation='source-over';circle(c,0,0,d,'#060317','#ffdfad',3);c.restore();
    curve(52,v=>[(v-.5)*174,Math.sin(Math.PI*v)*9],white,2.4);
    for(let j=0;j<13;j++)spark(...polar(a*.4+2.4*j,d+8+((u+j*.17)%1)*48),j%2?col:'#ffb975',2+j%4);
    break}
   case 29:
    circle(c,0,0,13,'#d68551',white,1.2);
    for(let j=-2;j<=2;j++)path(c,[[-11,j*4],[11,j*4]],'#fff3c2',1.4);
    [23,44,66,87].forEach((d,j)=>{ring(d,col+'37',13);ring(d,white,1.05);spark(...polar(1.9*j+a*2/(j+1),d),[col,'#ffcaae','#92bdff','#99e5ff'][j],8-j*.55)});
    break;
   case 30:
    for(let j=-2;j<=2;j++)path(c,[[j*4,-88],[j*4,88]],'#ffd66c',1.4);
    for(const y of [-44,-19,-4,12,41]){
     const target=y===-4?[-72,-56]:[75,y+(y<0?-1:1)*250/Math.abs(y)];
     streak([[-80,y],[0,y],target],'#ffdb85',1.5);spark(...(u<.5?[lerp(-80,0,u*2),y]:[target[0]*(2*u-1),lerp(y,target[1],2*u-1)]),white,5)
    }
    spark(0,0,col,15);break;
   case 31:
    for(let j=0;j<2;j++){
     const d=j?50-33*peak:17+33*peak,Y=j?29:-24;
     curve(72,v=>{const x=(v-.5)*168;return [x,Y-30*Math.exp(-(x*x)/(d*d))]},white,1.6);
     curve(86,v=>{const x=(v-.5)*168;return [x,Y+26*Math.exp(-(x*x)/(d*d))*Math.cos(x*.5+a)]},j?'#ff9bb6':col,2.6);
     beam(-d,Y+10,d,Y+10,j?'#ff9bb6':col)
    }break;
   case 32:
    for(let j=-1;j<=1;j++)for(const side of [-1,1]){
     curve(45,v=>[(j+v-.5)*200/3,side*49*Math.sin(v*Math.PI)**2],col,3.6);
     spark(j*200/3,side*49*peak,white,5)
    }
    curve(96,v=>[200*v-100,37*Math.sin(v*3*Math.PI)*Math.cos(a)],white,2);break;
   case 33:
    for(let j=-3;j<=3;j++){
     const ray=v=>[(v-.5)*160,Math.sin(v*Math.PI)*j*21+9*Math.sin(2*Math.PI*v+a+j)];
     curve(36,ray,j===0?white:col,1.6);spark(...ray(u),col,4)
    }
    for(const x of [-80,80])spark(x,0,white,10);break;
   case 34:
    for(let k=0;k<3;k++){
     const y=(k-1)*48;
     circle(c,-32,y,16,col+'61',white,2.1);
     for(let j=0;j<=k;j++){const x=4+j*27;circle(c,x,y,12,'#8ecaff54','#a8edff',1.4);spark(x,y,col,5)}
    }break;
   case 35:
    for(const x of [-34,34]){
     path(c,[[x,-92],[x,92]],'#57aeff59',20);beam(x,-92,x,92,'#83ddff');beam(x+3,92,x+3,-92,white)
    }
    for(const x of [-74,-58,-11,4,56,78])path(c,[[x,-48],[x,48]],col+'81',.95);
    break;
   case 36:
    for(let j=0;j<8;j++){const d=10+((j/8+u)%1)*85;ring(d,j<4?'#ffe5999a':'#ff774f8c',2.1)}
    glow(c,0,0,61,'#ff7428',.7);spark(0,0,'#ffd162',18);
    curve(42,v=>[v*126-63,43-98*Math.exp(-3.1/(.18+v*5))],white,2.8);break;
   case 37:
    for(const j of [-1,1]){
     const x=j*(43-12*peak);circle(c,x,0,47,col+'20',col,1.9);
     for(let k=-1;k<=1;k++)for(const d of [-1,1])spark(x+j*Math.cos(k*1.55+d*.15)*31,Math.sin(k*1.55+d*.15)*31,col,4);
     spark(0,j*7,white,6)
    }break;
   case 38:
    for(let j=0;j<12;j++){
     const t=TAU*j/12+a*.23,rad=12+(u*(j%2?136:85)+j*7)%86;
     streak([polar(t,rad*.53),polar(t,rad)],col,1.5);spark(...polar(t,rad),white,3+j%4)
    }
    ring(26,col,4);ring(52,col+'90',2.4);spark(0,0,white,10);break;
   case 39:
    for(let k=0;k<6;k++){
     c.save();c.rotate(k*TAU/6+a*.05);curve(90,v=>[12+v*(67+12*peak),Math.sin(v*TAU*7)*7],col,1.9);
     spark(79+12*peak,0,white,7);c.restore()
    }break;
   case 40:
    for(let j=0;j<5;j++){
     c.save();c.rotate(j*TAU/5+a*.08);
     for(let k=-1;k<=1;k++){const tip=[k*25,-76+10*Math.abs(k)];streak([[0,0],[0,-40],tip],col,1.8);oval(c,...tip,6,12,col+'9a',white,1,k*.5);spark(...tip,col,4)}
     c.restore()
    }break;
   case 41:
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
     const x=k*32+(j%2)*16,y=j*28;if(x*x+y*y<82*82)polygon(x,y,18.3,6,Math.PI/6,col)
    }
    for(const j of [0,Math.PI/2])beam(...polar(j,-34),...polar(j,34),white);break;
   case 42:
    for(const side of [-1,1]){
     path(c,[[-68,-68*side],[68,68*side]],col+'48',22);
     for(let j=-6;j<=6;j++)if(j!==0){const v=j*11;spark(v,v*side,white,6-Math.abs(j)*.37)}
    }
    for(let k=-5;k<=5;k++)path(c,[[-22,k*15],[22,k*15]],col+'7a',.95);
    break;
   case 43:
    ring(50,white,1.8);ring(46,col,1.2);
    for(let j=0;j<6;j++){
     c.save();c.rotate(a*.6+j*TAU/6);oval(c,0,-64,20,10,col+'3a',col,1.7);
     curve(35,v=>[(v-.5)*32,-64+4*Math.cos(v*TAU*4)],white,1.3);c.restore()
    }
    spark(0,0,col,14);break;
   case 44:
    c.rotate(a*.22);curve(150,v=>polar(v*TAU*2.8,5+78*v),white,3);
    for(let j=0;j<28;j++){const t=j*TAU*.1;path(c,[polar(t,6+j*2.76),polar(t+.14,21+j*2.76)],col,2.8)}
    spark(...polar(u*TAU*2.8,5+78*u),col,9);break;
   case 45:
    ring(85,col+'64',30);ring(70,white,2.5);
    for(let j=0;j<9;j++){c.save();c.rotate(j*TAU/9+a*.07);streak([[0,0],[0,-70],[31,-92]],col,2);spark(0,-70,white,4);c.restore()}
    break;
   case 46:
    ['#ff7b65','#ffde84','#aaff79','#6ecbff','#d9ffff'].forEach((t,j)=>{ring(10+20*j,t+'60',18);ring(20+20*j,t,1);spark(...polar(a*(1-j*.1)+j*2,10+j*20),t,5)});break;
   case 47:
    for(const j of [-1,0,1]){
     const y=j*38;curve(75,v=>[150*v-75,y+(18-j*5)*Math.sin(v*TAU*(2+j)+a)],j===0?white:col,2);
     spark(0,y+Math.sin((2+j)*Math.PI+a)*(18-j*5),col,7-j*3)
    }break;
   case 48:
    for(let k=0;k<13;k++){
     const t=k*2.4,d=10+(k*17%70),x=d*(.61+.59*u);
     streak([polar(t,x*.50),polar(t,x)],'#ff9683',1.5);spark(...polar(t,x),white,3+k%4)
    }
    for(let k=0;k<2;k++)curve(68,v=>polar(v*TAU+k*Math.PI+a*.1,3+46*v),col,2.2);break;
  }
 }else if(n===12){
  if(large){
   c.fillStyle=col+'b3';
   for(let y=-96;y<=96;y+=5)for(let x=-96;x<=96;x+=3){
    if(x*x+y*y>10000||interference(x,y,100)<=.62)continue;
    c.fillRect(x-1.25,y-2,2.5,4)
   }
  }
  for(const dir of [-1,1]){
   const x=dir*34;
   for(let j=0;j<6;j++){
    const rad=10+((u*105+j*12)%72);
    oval(c,x,0,rad,rad*.73,null,j%2?col+'c9':'#e6fffbae',1.46);
   }
   spark(x,0,col,9);
  }
  for(let k=-3;k<=3;k++)spark(0,k*16,col,3+Math.sin(k+a));
 }else if(n===13){
  for(let j=0;j<9;j++){
   const v=(u*1.86+j/9)%1;
   oval(c,0,10-v*60,22+35*v,13+13*v,null,j%2?col:'#fb7849',1.85);
  }
  for(const dir of [-1,1])for(let j=0;j<3;j++){
   const t=40+j*14;
   oval(c,t*.68*dir,-22,t*.6,t*.78,null,white+'9c',1.5,-dir*.51);
  }
 }else if(n===14){
  const spectrum=['#fc3041','#45eafe','#4b6aff','#ad73ff'];
  for(let j=0;j<4;j++){
   if(u<.055*j)continue;
   const tone=spectrum[j],x=[-68,-6,39,69][j];
   const top=-147+11*j;
   pillar(c,x,21,177,16,tone,.83);
   path(c,[[x,top],[x,21]],tone,5);path(c,[[x,top],[x,21]],white,1.2);
   spark(x,20+(top-20)*((u*1.6+j*.28)%1),tone,8);
   oval(c,0,14,38+j*19,9+j*10,null,tone,1.4,-.16)
  }
 }else if(n===15){
  for(let j=0;j<3;j++)oval(c,0,-15,85-11*j,85-11*j,null,col+'a7',1.2,j);
  for(let k=0;k<20;k++){
   const v=k*TAU/20,d=25+82*((u*1.8+.37*k)%1),x=Math.cos(v)*d,y=Math.sin(v)*d*.8;
   path(c,[[x*.5,y*.5-15],[x,y-15]],k%2?col:white,1.7);spark(x,y-15,col,4)
  }
 }else if(n===16){
  const dy=12*Math.cos(a*2)*(1-u);
  path(c,[[0,25],[0,-76]],white,3);
  path(c,[[-68,-63-dy],[68,-63+dy]],'#ffc86b',3);
  for(const sign of [-1,1]){
   const x=sign*64,y=sign*dy-10,color=sign===1?'#3adfff':'#fa6f49';
   path(c,[[x-24,y],[x,-63+sign*dy],[x+24,y]],white,1);
   oval(c,x,y,26,8,color+'70','#ffd894',2);
   spark(x,y-10,color,12)
  }
  spark(0,-67,'#ffd882',8);
 }else if(n===17){
  for(let j=0;j<9;j++){
   const x=75*Math.cos(j*2.4),y=43*Math.sin(j*2.4),h=peak*(56+17*(j%4))+15,dx=x*.22;
   path(c,[[x,y],[x-14,y-h*.72],[x+dx,y-h],[x+14,y-h*.66],[x,y]],'#ffd6fc',1.2,col+'49');
   path(c,[[x-14,y-h*.72],[x+dx,y-h*.61],[x+14,y-h*.66]],white,1.4);
   path(c,[[x,y],[x+dx,y-h]],col,2.6);spark(x+dx,y-h,col,6)
  }
 }else if(n===18){
  for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
   const x=j*31,y=(k+Math.abs(j%2)*.5)*28;
   if(Math.hypot(x,y*1.22)>87)continue;
   const z=y-24*(1+Math.sin(a+j+k))*peak;
   curve(6,v=>[x+20*Math.cos(v*TAU),z+16*Math.sin(v*TAU)],col,2);
   circle(c,x,z,4,white);path(c,[[x,y+3],[x,z]],col+'88',1.8)
  }
 }else if(n===19){
  glow(c,0,-94,70,'#ffb933',.7);spark(0,-94,'#ffce61',18);
  for(let k=0;k<12;k++){
   const ang=k*TAU/12+a*.12;
   path(c,[[0,-94],[Math.cos(ang)*59,-94+Math.sin(ang)*59]],'#ffdd68',1.65);
   const x=Math.cos(ang)*83,y=Math.sin(ang)*51,h=52+22*Math.sin(a+k);
   const b=(u*1.3+k*.21)%1;
   circle(c,x*.57+Math.sin(k+a)*7,y-h-44*b,2+4*b,'#e6ffff33','#c8fffaba',1.2);
   path(c,[[x,y],[x*.75,y-h*.5],[x*.57,y-h]],col,2);
   for(let j=0;j<3;j++)oval(c,x*(1-j*.17)+(j%2?-6:6),y-12-j*h*.31,12,5,col+'99',white,1,j%2?.69:-.83)
  }
 }else if(n===20){
  for(let k=0;k<3;k++){
   const x=(k-1)*58;
   for(let j=0;j<18;j++){
    const t=j*.49+a+k*1.41,dx=Math.sin(t)*20,y=33-j*7+(k%2?-30:0);
    path(c,[[x-dx,y],[x+dx,y]],col,1);
    circle(c,x-dx,y,2.8,'#b17bff');circle(c,x+dx,y,2.4,'#9affff')
   }
  }
  const leap=Math.min(1,Math.max(0,(u-.15)*1.6)),xp=-58+116*leap,yp=-10-65*Math.sin(Math.PI*leap);
  for(let j=0;j<4;j++){path(c,[[xp-14,yp-5*j],[xp+14,yp-5*j]],'#ffdf60',3);spark(xp-14,yp-5*j,'#ffca4a',3)}
 }else if(n===21){
  c.save();c.globalCompositeOperation='source-over';
  for(let j=0;j<4;j++)circle(c,0,-27,58-j*14,['#451b29c2','#a44125dd','#f58d35dc','#ffe981'][j],col,1.6);
  c.restore();
  for(let j=0;j<2;j++)curve(56,v=>[200*v-100,-26+21*j+Math.sin(v*46+a)*Math.cos(v*11-a)*34*(1-v*.5)],j?col:white,1.9);
  spark(0,-27,'#ffc746',9)
 }else if(n===22){
  path(c,lorenzXZ,col+'7b',1.2);
  for(let j=0;j<3;j++){
   const end=1+Math.floor((u*1.08+j/3)%1*(lorenzXZ.length-1));
   path(c,lorenzXZ.slice(Math.max(0,end-42),end+1),j?col:white,2.1);
   spark(...lorenzXZ[end],white,7)
  }
 }else if(n===23){
  c.save();c.translate(0,-48);c.rotate(-.36);spark(-38,0,'#ffb040',15);
  for(let j=0;j<4;j++){
   const major=50+18*j,minor=.58*Math.sqrt(major*major-38*38),theta=a*2.3*(50/major)**1.5+j*3;
   oval(c,0,0,major,minor,null,j%2?col:'#dac6ff',1.3);
   let v=theta;const e=38/major;
   for(let k=0;k<6;k++)v-=(v+e*Math.sin(v)-theta)/(1+e*Math.cos(v));
   spark(Math.cos(v)*major,Math.sin(v)*minor,j%2?'#b387ff':col,5+j*.8)
  }
  c.restore()
 }else if(n===24){
  path(c,[[-108,-30],[108,-30]],white+'c0',2);
  for(let j=0;j<2;j++){
   const ink=j?'#ff9168':'#63ceff';
   const point=v=>{const w=Math.sin(4*Math.PI*v-a*2)*54;
    return [212*v-106+(j?w*.65:0),-30+w*(j?.41:-1)]};
   for(let k=0;k<=24;k++)path(c,[[212*k/24-106,-30],point(k/24)],ink+'b4',1.5);
   curve(90,point,ink,3.5);spark(...point(u),ink,6)
  }
 }else if(n===25){
  for(const d of [-1,1]){
   const x=d*49,ink=d<0?'#ffb55e':'#67d6ff';
   path(c,[[x-40,20],[x-40,-64],[x+40,-64],[x+40,20],[x-40,20]],ink,3,ink+'1b');
   for(let k=0;k<9;k++){
    const xx=x+23*(k%3-1)+Math.sin(a*3+k*8)*5,yy=-22+25*(Math.floor(k/3)-1)+Math.cos(a*2+k*7)*4;
    if(d<0){circle(c,xx-3,yy,4,ink);circle(c,xx+3,yy,4,white)}else circle(c,xx,yy,5,ink,white,1.7)
   }
  }
 }else if(n===26){
  oval(c,0,-24,99,73,'#17a48a42',col,3);
  const rad=23+Math.min(1,u*2.4)*51;
  for(let j=0;j<70;j++){
   const d=26+67*(j*37%71)/71;if(d<rad)continue;
   oval(c,Math.cos(j*2.4)*d,-24+Math.sin(j*2.4)*d*.73,5,2,'#ffe6a5',null,0,j+.4)
  }
  oval(c,0,-24,rad,rad*.73,'#bffebd2c','#d0ffcc',2.4);
  for(let j=0;j<12;j++){const b=TAU*j/12;circle(c,15*Math.cos(b),-24+11*Math.sin(b),4.2,'#53f4b5ad','#c0faff',1)}
 }else if(n===27){
  for(let k=0;k<6;k++){
   const off=(u*117+k*17)%102;
   for(const d of [-1,1]){
    const x=d*off,z=30*(1-off/102)**2;
    path(c,[[x-24,-77-z],[x-6,-37-z],[x,-16-z],[x+18,28-z]],k%2?col:'#c9faf9',3)
   }
  }
  for(let j=-2;j<=2;j++)spark(j*8,j*19-49,'#ff934d',8);
  for(const d of [-1,1]){const x=d*(47+28*u);path(c,[[x-d*15,-39],[x,-25],[x-d*15,-11]],white,4)}

 }
 c.restore()
}
function ringEffect(c,x,y,r,col,u,style,hero,i,seed){
 if(!r||u>=1)return;
 const ult=i===3,origin=heroById(hero).theme,heal=style==='teamheal';
 const bloom=1-(1-box(u*3,0,1))**3,peak=Math.sin(Math.PI*(u**.72));
 const d=r*(.22+.78*bloom),power=ult?1.68:1.43;
 c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
 circle(c,0,0,r,col+'0b',col+'8c',1.9);
 oval(c,0,0,d*1.08,d*.75,'#0b123039');
 shock(c,0,0,r*power,col,u*1.38,.85);
 if(u>.13)shock(c,0,0,r*1.21,col,(u-.13)*1.1,.6);
 c.globalCompositeOperation='lighter';
 aura(c,0,0,d,col,u*1.6,ult?16:9);
 glow(c,0,0,d*1.6,col,.21);
 for(let n=0;n<(ult?38:20);n++){
  const a=n*2.4+seed,v=(u*1.34+n*.417)%1,rad=d*(.35+.76*Math.abs(Math.sin(n*3.12+1)));
  const dx=Math.cos(a)*rad,dy=Math.sin(a)*rad*.65-v*(ult?135:88);
  c.save();c.globalAlpha*=Math.sin(v*Math.PI)*peak;
  path(c,[[dx,dy],[dx+2,dy+7+n%13]],n%3?col:'#fffccb',1.3+n%3*.47);
  if(n%3===0)rotateSpark(c,dx,dy,4+n%5,'#fffae1',u*4);
  c.restore();
 }
 if(origin>=12){
  signature(c,origin,origin===12||origin>=28?r:heal?d*.76:d,u,col,true);
  if(heal)for(let k=0;k<7;k++){
   const a=k*TAU/7+u*1.2,x=Math.cos(a)*.83*d,y=Math.sin(a)*.53*d-58*u;
   path(c,[[x-8,y],[x+8,y]],'#aaffaf',4);path(c,[[x,y-8],[x,y+8]],'#aaffaf',4)
  }
 }else if(origin===0||origin===2){
  // Accretion disk and gravitational lensing for two distinct gravity specializations.
  c.save();c.translate(0,-24*peak);c.rotate(origin===0?-.24:.41);
  const radius=(origin===0?.38:.31)*d*(.5+.5*peak);
  for(let n=0;n<6;n++){
   c.beginPath();
   for(let j=0;j<=25;j++){
    const q=j/25,a=n*TAU/6+u*4.7+q*3,rr=d*(1.38-1.11*q);
    c[j?'lineTo':'moveTo'](Math.cos(a)*rr,Math.sin(a)*rr*.5);
   }
   c.strokeStyle=n%2?col+'a8':'#ffdca58e';c.lineWidth=1.5+n%3;c.stroke();
  }
  glow(c,0,0,radius*2.35,col,.5);
  c.globalCompositeOperation='source-over';
  const voidGlow=c.createRadialGradient(0,0,0,0,0,radius);
  voidGlow.addColorStop(0,'#010414');voidGlow.addColorStop(.7,'#0a0521');voidGlow.addColorStop(.91,'#35245c');voidGlow.addColorStop(1,col);
  circle(c,0,0,radius,voidGlow,'#fffce2',2.7);c.globalCompositeOperation='lighter';
  for(let j=0;j<5;j++){
   c.beginPath();c.ellipse(0,0,radius*(2.24+j*.18),radius*(.32+j*.044),0,0,Math.PI);
   c.strokeStyle=j===2?'#fff6e5':j%2?col:'#fc945d';c.lineWidth=1.9+j%2*2;c.stroke();
  }
  if(origin===2)for(let k=0;k<4;k++)oval(c,0,0,d*.8,d*.37,null,'#e8ccff97',1.9,k*.8+u*.42);
  c.restore()
 }else if(origin===1){
  // Staggered forks light up different parts of the storm over its lifetime.
  for(let j=0;j<7;j++){
   const a=j*2.4,dx=Math.cos(a)*d*.77,dy=Math.sin(a)*d*.54,v=(u*2.25+j*.32)%1;
   if(v>.61)continue;
   c.save();c.globalAlpha*=Math.sin(Math.PI*v/.61)**.8;
   pillar(c,dx,dy,258,21,col,.86);
   electric(c,dx+Math.sin(j)*59,dy-257,dx,dy,col,j+(u*13));
   electric(c,dx,dy-134,dx+Math.cos(a)*48,dy-56,'#adacff',j+(u*11));
   glint(c,dx,dy,116,col,1-v);c.restore()
  }
  for(let n=0;n<5;n++){
   const a=n*1.256+u*2,b=a+1.256;
   electric(c,d*.8*Math.cos(a),d*.54*Math.sin(a),d*.8*Math.cos(b),d*.54*Math.sin(b),'#879aff',(u*10)+n)
  }
 }else if(origin===3||origin===4){
  const n=origin===3?3:6;
  for(let k=0;k<n;k++){
   const a=k*TAU/n+u*2.5,v=d*.81,xx=Math.cos(a)*v,yy=Math.sin(a)*v*.7;
   if(n===3)oval(c,0,-20,d*.95,d*.32,null,k%2?'#f4ffba':col,3.5,a*.5);
   else path(c,[[xx,yy],[Math.cos(a+TAU/n)*v,Math.sin(a+TAU/n)*v*.7]],'#ffdca3',2.6);
   pillar(c,xx,yy,180*peak,21,col,.73);glow(c,xx,yy,55,col,.63);
   circle(c,xx,yy,8+5*peak,'#fff4be',col,2);rotateSpark(c,xx,yy,27*peak,'white',u)
  }
  for(let n=0;n<13;n++){
   const a=n*2.4+u*.66;path(c,[[Math.cos(a)*20,Math.sin(a)*14],[Math.cos(a)*d*1.28,Math.sin(a)*d*.9]],col+'83',1+n%3);
  }
 }else if(heal){
  const tone=['#ffc060','#ccff6c','#8dffba','#8ceaff'][origin-5];
  for(let a=0;a<9;a++){
   const ang=a*TAU/9+u,rx=Math.cos(ang)*d*.77,ry=Math.sin(ang)*d*.56;
   pillar(c,rx,ry,peak*(110+45*(a%3)),21,tone,.57);
   const k=(1-u)*8+3,py=ry-84*u;
   path(c,[[rx-k,py],[rx+k,py]],'#d6ffbd',3.6);path(c,[[rx,py-k],[rx,py+k]],'#d6ffbd',3.6)
  }
  if(origin===6||origin===7){
   for(let j=0;j<22;j++){
    const v=j/22,ya=-v*(180+40*peak)+24,xa=Math.sin(v*8+u*6)*d*.32;
    path(c,[[-xa,ya],[xa,ya]],tone+'88',1.3);oval(c,xa,ya,6,3,'#d4ffac',null,0,v*6);oval(c,-xa,ya,5,3,col,null,0,-v*6)
   }
  }else if(origin===8){
   for(let n=0;n<9;n++){
    const q=n*2.41,dx=d*.51*Math.cos(q),dy=d*.4*Math.sin(q)-35*u;
    path(c,Array.from({length:7},(_,j)=>[dx+22*Math.cos(j*TAU/6),dy+22*Math.sin(j*TAU/6)]),tone,2.2)
   }
  }else for(let k=0;k<3;k++)oval(c,0,0,d,d*.36,null,tone,3,u*3+k*1.04)
 }else if(origin===11){
  for(let n=0;n<8;n++){
   c.beginPath();c.ellipse(0,0,d*(.31+.12*n),d*(.25+.082*n),0,u*5+n,u*5+n+2.6);
   c.lineWidth=2+(8+n%3)*(1-u);c.strokeStyle=n%2?'#acfcff8e':col+'b0';c.stroke();
   const a=n*2.4+u*5,dx=Math.cos(a)*d*.91,dy=Math.sin(a)*d*.67;
   glow(c,dx,dy,40,col,.5);
   c.beginPath();c.moveTo(dx,dy);c.quadraticCurveTo(dx*1.4,dy-d*.55,dx*.76,dy-d*.6*peak);
   c.strokeStyle='#c8ffffbd';c.lineWidth=3;c.stroke()
  }
 }else{
  for(let n=0;n<12;n++){
   const a=n*TAU/12,xx=Math.cos(a)*d*.83,yy=Math.sin(a)*d*.53,z=(47+32*(n%4))*peak;
   const b=xx+Math.cos(a)*z*.53;
   c.save();c.globalCompositeOperation='source-over';
   path(c,[[xx-16,yy],[b,yy-z],[xx+15,yy+7],[xx,yy+14]],col,1.8,origin===9?'#518ad9ba':'#772340d9');
   path(c,[[xx,yy+9],[b,yy-z],[xx+15,yy+7]],'#ffffd4',1.4,col+'be');c.restore();
   path(c,[[xx*1.6,yy*1.6],[xx,yy],[xx*.5,yy*.4-6],[xx*.3,yy*.25]],n%2?col:'#ffeece',3)
  }
 }
 if(origin<12&&![0,2].includes(origin))pillar(c,0,0,ult?333:206,(ult?68:35)*peak,col,.6*peak);
 glint(c,0,-15,d*1.7,col,box(1-u*2.9,0,1));
 spray(c,0,0,d*power,col,u,ult?54:32,seed,heal);c.restore();
}
// Hero-specific impact accents, also used in the lobby demonstration.
function impact(c,hero,style,x,y,col,t){
 const i=heroById(hero).theme,r=23+67*(1-(1-t)**3);
 c.save();c.translate(x,y);c.globalAlpha*=box((1-t)*2.6,0,1);
 if(i>=12){signature(c,i,r*.83,t,col,false)}else if(i===0||i===2){
  for(let k=0;k<3;k++)oval(c,0,0,r,r*.33,null,k===1?'#fff2ad':col,2.6,k*1.05+t*2);
  if(style==='pull')for(let k=1;k<4;k++)circle(c,0,0,(1-t)*k*21,null,'#ceb7fc',1.6);
 }else if(i===3||i===4){
  const n=i===3?3:6;
  for(let k=0;k<n;k++){
   const a=TAU*k/n+t*2,xx=r*Math.cos(a),yy=r*Math.sin(a)*.76;
   path(c,[[0,0],[xx,yy]],col,2);
   circle(c,xx,yy,7*(1-t)+2,k%2?col:'#eaf9ff','#ffffff',1);
  }
 }else if(i===5||i===9||i===10){
  for(let k=0;k<7;k++){
   const a=k*TAU/7+t*.18,xx=Math.cos(a)*r,yy=Math.sin(a)*r*.62;
   const z=(27+k%3*10)*Math.sin(t*Math.PI);
   path(c,[[xx-9,yy],[xx+7,yy-z],[xx+10,yy+4]],'#fff3d4',1.4,col+'ae');
  }
 }else if(i===6||i===7||i===8){
  for(let k=0;k<9;k++){
   const yy=32-k*8-46*t,xx=Math.sin(t*6+k*.8)*21;
   path(c,[[-xx,yy],[xx,yy]],col,1.3);circle(c,xx,yy,3,col);circle(c,-xx,yy,3,'#eaff99')
  }
 }else if(i===11){
  for(let k=0;k<3;k++)oval(c,0,0,r*(.5+.33*k),r*(.3+.19*k),null,k===1?'#eaffff':col,2.8,t*.6);
 }
 c.restore();
}
function renderFX(c,f,age,ownId,scale,actors){
 const ownFX=f.source===ownId,heroColor=palette[scientistIndex(f.hero)]||TEAM[f.team]||'#ffd377';
 const col=f.kind==='boon'?EFFECTS[f.type].color:f.kind==='heal'?'#66ff98':f.kind==='energy'||f.kind==='level'?'#ffdb74':f.kind==='tower'||f.kind==='robot'?TEAM[f.team]:heroColor;
 const duration=f.kind==='cast'?(f.skill===3?1.76:1.12):f.kind==='hit'||f.kind==='tower'||f.kind==='robot'?.51:1.01;
 const u=age/duration;if(u<0||u>=1)return;
 const fromHand=f.hero&&(f.kind==='hit'||f.kind==='cast')&&Math.abs(f.tx-f.x)>15;
 const x=f.x+(fromHand?Math.sign(f.tx-f.x)*Math.min(41,Math.abs(f.tx-f.x)*.47):0),y=f.y-(fromHand?82:f.hero?58:36),tx=f.tx,ty=f.ty-30;
 c.save();c.globalAlpha*=box((1-u)*3,0,1)*box(.16+age*13,0,1);
 if(f.kind==='return'){if(u<.56)boomerang(c,x,y,tx,ty,u/.56,col)}
 else if(f.kind==='chain'){if(u<.55){electric(c,x,y,tx,ty,col,f.id);tracers(c,f,x,y,tx,ty,u*1.8,col)}}
 else if(f.kind==='echo'){
  shock(c,tx,f.ty,f.r,col,u,.91);spray(c,tx,f.ty,f.r,col,u,24,f.id);glow(c,tx,f.ty,f.r*.8,col,.41);
 }else if(f.kind==='cast'){
  const s=f.style,i=f.skill;spellMark(c,f,u,col,x,y,tx,ty);
  if(f.mod==='fork'){
   for(const a of [-1,1]){const dx=tx-x,dy=ty-y;tracers(c,f,x,y,tx-dy*.32*a,ty+dx*.32*a,u*3,col)}
  }
  if(s!=='aoe'&&s!=='teamheal'){
   const a=box(u*5,0,1);
   glint(c,x,y,116,col,1-a);spray(c,x,y,69,col,u*1.3,12,f.id)
  }
  c.globalAlpha*=ownFX?1:.79;
  if(f.mod==='lob'||f.mod==='return'){ /* the projectile was drawn along its timed arc above */ }
  else if(['haste','boost','cloak','ward','charge','cleanse'].includes(f.mod)){
   aura(c,f.x,f.y,55+u*18,col,5*u,7);pillar(c,f.x,f.y,140,34,col,(1-u)*.7);
   if(f.r>74)shock(c,f.x,f.y,f.r,col,u,.8);
  }else if(f.mode==='cone'){
   const ang=Math.atan2(f.ty-f.y,f.tx-f.x),r=f.r*(.32+.68*(1-(1-u)**4)),half=f.arc/2;
   c.save();c.translate(f.x,f.y);c.rotate(ang);c.globalCompositeOperation='lighter';
   c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-half,half);c.closePath();c.fillStyle=col+'33';c.fill();
   for(let j=0;j<3;j++){
    c.beginPath();c.arc(0,0,r*(1-.16*j),-half,half);c.lineWidth=(6-j)*(1-u)+.5;c.strokeStyle=j===0?'#fff4c8':col;c.stroke()
   }
   for(let k=0;k<4;k++){
    c.beginPath();c.arc(0,0,r*(1+.09*k),-half*.94+u*.3,half*.94);
    c.strokeStyle=k%2?col+'98':'#ffe9b5a0';c.lineWidth=(6-k)*(1-u);c.stroke()
   }
   for(let j=0;j<40;j++){
    const angle=half*Math.sin(j*9.53),d=r*(.4+Math.abs(Math.sin(j*1.72))*.88);
    rotateSpark(c,d*Math.cos(angle),d*Math.sin(angle),4+j%5,col,u*4)
   }
   c.restore();
  }else if(s==='aoe'||s==='teamheal')ringEffect(c,tx,f.ty,f.r,col,u,s,f.hero,i,f.id);
  else if(s==='shield'){
   shock(c,x,y+41,145,col,u,.8);glow(c,x,y,113,col,.27);
   circle(c,x,y,59+19*u,col+'19',col,2.3);
   for(let k=0;k<3;k++)oval(c,x,y,74+10*k,25,null,k===1?'#fff4cd':col,1.8,u*3+k*1.04);
   spray(c,x,y,116,col,u,22,f.id);
   aura(c,x,y+15,60,col,u*5,8);
   for(let j=0;j<6;j++){const a=j*TAU/6+u*2,px=x+Math.cos(a)*48,py=y+Math.sin(a)*24;
    path(c,Array.from({length:7},(_,n)=>[px+10*Math.cos(n*TAU/6),py+11*Math.sin(n*TAU/6)]),'#daffff',1.25)}
  }else if(s==='dash'){
   const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy)||1;
   for(let i=-2;i<=2;i++){
    const d=i*8;path(c,[[x-d*dy/len,y+d*dx/len],[tx-d*dy/len,ty+d*dx/len]],col+(i===0?'f0':'9f'),i===0?8:2);
   }
   c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
   for(let j=1;j<4;j++){
    const d=len*j/4;
    path(c,[[d-12,-18],[d+4,0],[d-12,18]],col+'c6',8);
    path(c,[[d-12,-18],[d+4,0],[d-12,18]],'#eeffff',2);
   }
   c.restore();
   shock(c,tx,f.ty,159,col,u,.92);glint(c,tx,ty,162,col,1-u);
   spray(c,tx,ty,147,col,u,38,f.id);glow(c,tx,ty,98,col,.4);
   for(let k=0;k<3;k++){
    const off=27+k*12;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+tx)/2-dy/len*off,(y+ty)/2+dx/len*off,tx,ty);c.strokeStyle=col+'ae';c.lineWidth=2;c.stroke();
   }
  }else{
   const t=Math.min(1,u*3.7),xx=lerp(x,tx,t),yy=lerp(y,ty,t)-Math.sin(t*Math.PI)*25;
   c.save();c.globalCompositeOperation='lighter';
   if(u<.57){
    c.save();c.globalAlpha*=Math.max(0,1-u*1.7);
    path(c,[[x,y],[xx,yy]],col+'3d',22);
    for(let j=0;j<3;j++){
     const bend=(j-1)*44*(1-u),angle=Math.atan2(yy-y,xx-x);
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+xx)/2-Math.sin(angle)*bend,(y+yy)/2+Math.cos(angle)*bend,xx,yy);
     c.strokeStyle=j===1?'#fffde3':col;c.lineWidth=j===1?4:2.6;c.stroke();
    }
    c.restore()
   }
   if(f.hero==='tesla'&&u<.67){c.save();c.globalAlpha*=box((.67-u)*6,0,1);electric(c,x,y,tx,ty,col,u*12);c.restore()}
   else if(u<.66){for(let j=-1;j<=1;j++){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+xx)/2,(y+yy)/2+(f.mode==='line'?j*8:-40+j*21),xx,yy);c.strokeStyle=j===0?'#fffcd7':col;c.lineWidth=j?3:5;c.stroke()}}
   glow(c,xx,yy,60,col,.75);rotateSpark(c,xx,yy,23,'#fffedd',u*3);
   if(u>=.21&&!f.miss){
    const v=(u-.21)/.79;
    shock(c,tx,ty,112,col,v,.63);glint(c,tx,ty,184,col,Math.max(0,1-v*2));
    impact(c,f.hero,s,tx,ty,col,v);
    spray(c,tx,ty,126,col,(u-.21)/.79,29,f.id,s==='heal'||f.hero==='mendel');
    if(s==='slow'||s==='pull')aura(c,tx,ty+15,43,col,u*5,6);
    if(s==='heal'){path(c,[[tx-10,ty-12],[tx+10,ty-12]],'#b9ffb6',5);path(c,[[tx,ty-22],[tx,ty-2]],'#b9ffb6',5)}
   }
   c.restore()
  }
 }else if(['hit','robot','claw','tower'].includes(f.kind)){
  if(f.kind==='hit'&&f.hero){
   if(u<.36)glint(c,x,y,84,col,1-u*2.5);
   if(u>.34){spray(c,tx,ty,48,col,(u-.34)/.66,9,f.id);glint(c,tx,ty,76,col,1-u)}
  }
  const t=Math.min(1,u*2.6),xx=lerp(x,tx,t),yy=lerp(y,ty,t);
  if(t<1&&f.hero)tracers(c,f,x,y,tx,ty,t,col);else if(t<1){const n=Math.max(0,t-.25);path(c,[[lerp(x,tx,n),lerp(y,ty,n)],[xx,yy]],col,3);glow(c,xx,yy,15,col,.8);circle(c,xx,yy,3.5,'#fff9d8')}
  else{rotateSpark(c,tx,ty,14*(1-u),col,.8);glow(c,tx,ty,18,col,.7)}
 }else if(['defeat','level','boon','summon'].includes(f.kind)){
  glow(c,tx,ty,f.r,col,.36);spray(c,tx,ty,f.r,col,u,20,f.id,f.type==='speed');
  if(f.kind!=='defeat')aura(c,tx,f.ty,f.r*(.5+u*.5),col,u*3,6)
 }
 if(f.text&&(ownFX||f.victim===ownId||['heal','splashHit','skill','claw'].includes(f.kind))&&f.kind!=='shield'){
  c.globalAlpha*=box(1.8-u*1.8,0,1);
  const color=f.victim===ownId?'#ff968a':f.kind==='energy'||f.kind==='level'?'#ffdf7d':f.kind==='heal'||f.kind==='boon'?'#9affb5':ownFX?'#fff3c9':'#f8fdff';
  // A hit number should float up beside the actor, never across their eyes.
  const unit=actors?.get(f.victim??f.source),actor=unit?.hero?unit:null;
  if(actor){
   const side=actor.face===-1?1:-1,off=side*(39+6*u);
   const h=f.kind==='level'?104:f.kind==='boon'?49:64+(f.id%3)*7;
   label(c,f.text,tx+off,f.ty-h-36*u,Math.max(15,(ownFX?16:12)/scale),color,side>0?'left':'right');
  }else label(c,f.text,tx+(f.id%3-1)*12,ty-53-u*48,Math.max(15,(ownFX?16:12)/scale),color);
 }
 c.restore();
}
const drawLayer=(o,me)=>o.hero?1:0;
function footMarks(c,objects,me,g,t){
 for(const o of objects){
  if(!o.hero||o.hp<=0)continue;
  const {x,y,face:dir}=o,col=TEAM[o.team];
  oval(c,x,y+3,37,14,'#02091494','#07152ecc',3.9);
  c.beginPath();c.ellipse(x,y,37,15,0,-Math.PI/2,-Math.PI/2+TAU*o.hp/o.maxHp);c.lineWidth=3;c.strokeStyle=col;c.stroke();
  if(o.id===me.id){oval(c,x,y,45,19,'#ebcc5311','#fff6a3',2.4);glow(c,x,y,44,'#80eaff',.13)}
  if(o.powerUntil>g.time)aura(c,x,y,42,'#ff9e41',t*1.2,6);
  if(o.speedUntil>g.time)for(let i=0;i<3;i++)path(c,[[x-dir*12,y-8-10*i],[x-dir*(68+i*8),y-8-10*i]],'#70fcdcdd',2)
  if(o.slowUntil>g.time)aura(c,x,y,45,'#b99dff',t*-1.4,5);
 }
}
function drawEntity(c,o,t,g,mine,selected,walking,swing,camera){
 const hero=!!o.hero,beast=o.kind==='beast',robot=o.kind==='robot',core=o.kind==='core',building=core||o.kind==='tower',drop=o.kind==='potion',marked=o.id===selected;
 const color=drop||beast?EFFECTS[o.type].color:TEAM[o.team],x=o.x,y=o.y;
 const phase=t*2.2+x*.018,anim=Math.sin(phase);
 if(o.unknown)return;
 if(o.dummy){
  if(o.hp<=0){label(c,'복구 중',x,y-35,14,'#edd59b');return}
  oval(c,x,y,33,10,'#01041699','#b6ffd4',1.3);
  path(c,[[x-24,y-58],[x+24,y-58],[x+19,y-48],[x-19,y-48]],'#a68654',3,'#805335');
  path(c,[[x,y],[x,y-72]],'#a87136',10);circle(c,x,y-78,13,'#e2bb78','#603e23',3);
  for(let j=3;j>0;j--)circle(c,x,y-45,j*7,j%2?'#d24f45':'#fff0c6','#533624',1);
  return
 }
 if(drop){
  if(o.ready>g.time){oval(c,x,y,21,10,'#0c132482','#09172880');if(!camera.overview)label(c,Math.ceil(o.ready-g.time)+'s',x,y,15,'#ffefd6');return}
  c.save();glow(c,x,y-18,53,color,.41);oval(c,x,y,24,11,'#08142380',color,2.2);
  for(let j=0;j<5;j++){const a=phase+j*TAU/5;rotateSpark(c,x+Math.sin(a)*24,y-22+Math.cos(a)*20,2+2*Math.abs(Math.sin(a)),color,a)}
  tile(c,'props',EFFECTS[o.type].icon,x,y-28+anim*4,48,48);c.restore();return;
 }
 if(o.hp<=0){
  if(building){
   oval(c,x,y,62,30,'#060d1790','#95886b88',2);
   for(let j=0;j<7;j++){
    const px=x+Math.sin(j*2.1)*34,py=y+Math.cos(j*.8)*17;
    path(c,[[px-13,py+3],[px,py-15-j*1.8],[px+14,py+3]],'#556176',1,'#273340');
   }
  }else if(beast){oval(c,x,y,52,25,'#090b1b66',color+'aa',2);label(c,Math.ceil(o.respawn-g.time)+'s',x,y,17,'#f3dbc7')}
  return;
 }
 const size=core?204:building?161:robot?(o.siege?67:50):beast?o.type==='shell'?126:145:87;
 const blink=box((.24-swing)*4,0,1),dir=o.face===-1?-1:1;
 const bob=walking?Math.abs(Math.sin(t*12))*6:beast||robot?anim*2.1:0;
 const py=hero?y-65:y-size*(building?.399:.38)-bob;
 c.save();
 if(!hero&&paintOptions.shadows!==false){oval(c,x,y+4,size*.42,size*.154,'#0209147a');oval(c,x,y+2,size*.31,size*.104,'#04071565')}
 if(building){
  aura(c,x,y,core?98:68,color+'b4',t*.35,8);glow(c,x,y-size*.57,80,color,.25);
  if(core&&g.structures.some(q=>q.kind==='tower'&&q.team===o.team&&q.hp>0)){
   circle(c,x,y-60,125,color+'0c',color+'52',2);
   oval(c,x,y-57,116,41,null,color+'86',1.9,Math.sin(t)*.35)
  }
 }else if(beast)oval(c,x,y,size*.43,size*.18,color+'32',color,3);
 if(o.siege){aura(c,x,y,33,'#ffcd65',t*.8,4);glow(c,x,py,40,'#ffc557',.26)}
 if(marked){
  const r=size*.51;
  oval(c,x,y,r,r*.44,'#ffde7028','#ffdfa3',2.6);
  for(let z=0;z<4;z++){
   const a=t*1.2+z*TAU/4;rotateSpark(c,x+r*Math.cos(a),y+r*.45*Math.sin(a),8,'#ffdd83',.2);
  }
 }
 if(building)tile(c,'props',(core?0:1)+(o.team?3:0),x,py,size,size);
 else if(hero){
  if(o.recall>g.time)portal(c,o,g,t);
  if(o.invuln>g.time)oval(c,x,y-65,61,87,'#ffea7c18','#ffda7c',2);
  if(o.veil>g.time)c.globalAlpha*=.6;
  const action=camera.action??(swing<.48?g.fx?.findLast?.(f=>f.source===o.id&&['cast','hit'].includes(f.kind))?.skill:-1);
  drawFieldUnit(c,o.hero,x,y,mine?.98:.92,t,walking,swing,dir,SPRITES,action);
  if(o.shield>0){
   oval(c,x,py,53,75,'#9ee5fe17','#a5eaffba',2);
   oval(c,x,py,50,73,null,'#ceffff88',1.5,Math.cos(phase)*.26);
  }
 }else{
  const idx=robot?12+o.team:EFFECTS[o.type].icon;
  tile(c,'units',idx,x+blink*dir*8,py,size,size,dir===-1);
 }
 if(robot){rounded(c,x-16,y-size*.93,32,5,2,'#0b1621');rounded(c,x-15,y-size*.93+1,30*o.hp/o.maxHp,3,1,color)}
 c.restore();
}
function annotations(c,entities,me,g,view){
 const placed=[],s=box(1/view.scale,.80,1.95);
 // Keep ownership of label slots stable when players cross or change facing.
 const memory=view.labels??new Map();
 const priority=o=>o.id===me.id?0:o.id===view.selected?1:o.hero?2:o.kind==='beast'?3:4;
 const order=entities.filter(o=>o.hp>0&&o.kind!=='robot').sort((a,b)=>priority(a)-priority(b)||(a.id<b.id?-1:1));
 const badges=order.filter(o=>o.hero).map(o=>({x:o.x,y:o.y-80,r:o.id===me.id?54:50}));
 // Keep faces clear even when teams cluster at spawn or around a tower.
 const free=b=>!placed.some(a=>b.left<a.right&&b.right>a.left&&b.top<a.bottom&&b.bottom>a.top)
  &&!badges.some(a=>Math.hypot(a.x-box(a.x,b.left,b.right),a.y-box(a.y,b.top,b.bottom))<a.r);
 for(const o of order){
  const mine=o.id===me?.id,hero=!!o.hero,beast=o.kind==='beast',core=o.kind==='core',building=o.kind==='tower'||core;
  if(o.unknown)continue;
  if(hero&&view.overview&&!mine)continue;
  if(o.y<view.y||o.y>view.y+view.h+(building?168:hero?118:80))continue;
  const col=mine?'#9ff377':beast?'#ffd88e':TEAM[o.team];
  const name=o.dummy?'표적 '+(1+Number(o.id.slice(-1))):hero?(mine?'나':o.bot?'AI':o.name.slice(0,6))+' · '+heroById(o.hero).name:beast?EFFECTS[o.type].name:core?(g.structures.some(a=>a.team===o.team&&a.kind==='tower'&&a.hp>0)?'핵심 결정 · 보호 중':'핵심 결정'):'방어탑';
  const w=(hero?68:beast?75:core?103:90)*s,h=7*s;
  const half=Math.max(w/2+3*s,Array.from(name).reduce((n,ch)=>n+(ch.charCodeAt(0)<256?3.6:6.3),2)*s);
  const left=Math.max(half,w/2+(hero?17:3)*s),top=(mine?33:20)*s;
  const minX=view.x+left+2,maxX=view.x+view.w-half-2;
  const center=box(o.x,minX,maxX);
  if(Math.abs(center-o.x)>w*.8)continue;
  const above=o.y-(hero?Math.max(149,135+14*s):beast?131:core?200:154);
  const options=[[center,mine?Math.max(above,view.y+top+1):above,0,0]];
  if(hero&&!mine){
   for(const dir of [1,-1])options.push([o.x+dir*(55+(dir>0?left:half)+5*s),o.y-59,dir,dir]);
   options.push([center,o.y+42*s,0,2]);
  }else if(!mine)for(let i=1;i<4;i++)options.push([center,above-30*s*i,0,i]);
  const old=memory.get(o.id);
  if(old)options.sort((a,b)=>Number(b[3]===old.slot)-Number(a[3]===old.slot));
  let place=options.find(([x,y])=>{
   if(x<minX||x>maxX||y<view.y+top||y>view.y+view.h-14*s)return false;
   const area={left:x-left,right:x+half,top:y-top,bottom:y+14*s};
   if(!mine&&!free(area))return false;
   placed.push(area);return true;
  });
  // Avoid one-frame holes and left/right bouncing at the edge of a group.
  let alpha=1;
  if(!place&&old){
   alpha=box(1-(view.now-old.last)/180,0,1);
   if(alpha>0)place=options.find(a=>a[3]===old.slot);
  }else if(place)memory.set(o.id,{slot:place[3],last:view.now});
  if(!place)continue;
  c.save();c.globalAlpha*=alpha;
  const [x,y,side]=place;
  if(!mine&&alpha>.65)view.hits?.push({id:o.id,left:x-left,right:x+half,top:y-19*s,bottom:y+12*s});
  if(side){
   const a=o.x+side*40,b=x-side*(w/2+(side>0?15:0)*s);
   path(c,[[a,o.y-59],[b,y+3*s]],'#020912',3.3*s);
   path(c,[[a,o.y-59],[b,y+3*s]],col,1.25*s);
  }
  rounded(c,x-w/2-2*s,y-2*s,w+4*s,h+4*s,3*s,'#020912f0',mine?'#fff2a0':'#b3ced255',1*s);
  rounded(c,x-w/2,y,w*o.hp/o.maxHp,h,1.2*s,col);
  if(o.shield>0)rounded(c,x-w/2,y+h-2*s,w*Math.min(1,o.shield/360),2*s,s,'#ffffff');
  if(hero){
   for(let k=1;k<5;k++)path(c,[[x-w/2+w*k/5,y],[x-w/2+w*k/5,y+h]],'#04203577',s);
   rounded(c,x-w/2-15*s,y-5*s,17*s,17*s,3*s,'#0b1523',col,s);
   label(c,o.level,x-w/2-6.5*s,y+3.3*s,11*s,col,'center',800,0);
  }
  if(!view.overview||mine||building){
   label(c,name,x,y-11*s,12.1*s,mine?'#fff2af':'#fffffa','center',700,3.3*s);
   if(mine&&!side&&y<o.y)path(c,[[x-6*s,y-31*s],[x+6*s,y-31*s],[x,y-24*s]],'#4f381a',1,'#fff1ae');
  }
  c.restore();
 }
}
function drawMini(ctx,g,m,me,view,fog){
 const w=ctx.canvas.width,h=ctx.canvas.height;
 ctx.save();ctx.fillStyle='#091626';ctx.fillRect(0,0,w,h);
 if(SPRITES[m.id].naturalWidth)ctx.drawImage(SPRITES[m.id],0,0,w,h);
 ctx.fillStyle='#0711208d';ctx.fillRect(0,0,w,h);
 if(fog)ctx.drawImage(fog,0,0,w,h);
 signalMarkers(ctx,g,w/m.w,h/m.h);
 const X=a=>a.x*w/m.w,Y=a=>a.y*h/m.h;
 for(const route of m.routes)path(ctx,route.map(o=>[X(o),Y(o)]),'#f3dda478',3);
 for(const a of g.pickups)if(a.ready<=g.time)circle(ctx,X(a),Y(a),4,EFFECTS[a.type].color,'#18131a',1.6);
 for(const a of g.beasts)if(a.hp>0)rotateSpark(ctx,X(a),Y(a),10,'#ffe69e');
 for(const o of [...g.bots,...(g.lab?[]:g.structures),...g.players.filter(p=>p.id!==me.id),me]){
  if(o.hp<=0)continue;
  const mine=o.id===me?.id,x=X(o),y=Y(o),color=mine?'#fef36c':TEAM[o.team];
  if(o.hero){
   circle(ctx,x,y,mine?8.5:6.5,'#071420',color,2.4);
   circle(ctx,x,y,mine?4.8:3.6,mine?'#fffab1':color)
  }
  else if(o.kind==='robot')circle(ctx,x,y,2.5,color);
  else{const side=o.kind==='core'?16:11;rounded(ctx,x-side/2,y-side/2,side,side,2,color,'#0b1b25',2)}
 }
 const x0=box(X(view),0,w),y0=box(Y(view),0,h),x1=box(X(view)+w*view.w/m.w,0,w),y1=box(Y(view)+h*view.h/m.h,0,h);
 ctx.lineWidth=2;ctx.strokeStyle='#fffbe2';ctx.strokeRect(x0+1,y0+1,x1-x0-2,y1-y0-2);ctx.restore()
}
function cursorUnit(g,p,raw,ally,scale){
 let best=null,score=Infinity;
 const all=ally?g.players:[...g.players,...g.beasts,...g.bots,...g.structures];
 for(const o of all){
  if(o.hp<=0||(ally?o.team!==p.team:o.team===p.team))continue;
  const size=o.hero?44:o.kind==='robot'?25:o.kind==='beast'?57:o.kind==='tower'?63:83;
  const pad=Math.max(0,16/Math.max(scale,.35)-size);
  const d=Math.hypot((raw.x-o.x)/(size+pad),(raw.y-o.y+size*(o.hero?1.43:.75))/(size*(o.hero?1.54:1.18)+pad));
  if(d<=1&&d<score){best=o;score=d}
 }
 return best;
}
export function prepareShot(g,p,slot,raw,spread=100,scale=1){
 const s=activeSkills(p)[slot];
 const pos=raw||{x:p.x+(p.face||1)*s.range*.76,y:p.y};
 const message={type:'cast',skill:slot};
 if(s.mode==='ally'||s.mode==='enemy'){
  const q=raw&&cursorUnit(g,p,pos,s.mode==='ally',scale);
  if(q)message.target=q.id;
 }else if(s.mode!=='instant'){
  const pointed=(s.mode==='line'||s.mode==='cone')&&raw&&cursorUnit(g,p,pos,false,scale);
  // A click on the artwork of a tall unit aims at its ground contact.
  const ground=pointed||pos;
  message.x=ground.x;message.y=ground.y;
  if(s.mode==='area')message.spread=spread;
 }
 return {message,plan:castPlan(g,p,slot,message),pos};
}
// Translucent aiming marks. All geometry comes from the authoritative cast plan.
export function drawCastGuide(c,p,shot,t,scale=1){
 const {plan:a,pos}=shot;
 if(!a||a.mode==='instant')return;
 const k=box(1/scale,.78,2.15),hue=a.valid?'#98f1e5':'#ffb3a6',stroke=hue+'62',tint=hue+'0b';
 const u=a.valid||a.mark?a.end.x:pos.x,v=a.valid||a.mark?a.end.y:pos.y;
 const dx=u-p.x,dy=v-p.y,ang=Math.atan2(dy,dx),len=Math.hypot(dx,dy);
 c.save();c.lineCap='round';c.lineJoin='round';c.setLineDash([7*k,8*k]);
 circle(c,p.x,p.y,a.reach,null,'#acf4ee38',1.1*k);c.setLineDash([]);
 c.save();c.translate(p.x,p.y);c.rotate(ang);
 if(a.valid&&a.mode==='cone'){
  const b=a.arc/2;
  c.beginPath();c.moveTo(0,0);c.arc(0,0,a.reach,-b,b);c.closePath();
  c.fillStyle=tint;c.fill();c.strokeStyle=stroke;c.lineWidth=1.35*k;c.stroke();
 }else if(a.valid&&a.mode==='line'){
  const r=len,w=a.halfWidth;
  if(a.split)for(const j of [1,-1])path(c,[[0,0],[r,.32*j*r]],stroke,1.4*k);
  path(c,[[0,-w],[r-17,-w],[r,0],[r-17,w],[0,w]],stroke,1.25*k,tint);
  path(c,[[r-25,-7],[r-16,0],[r-25,7]],hue+'7a',1.5*k);
 }else if(a.mode==='dash'&&a.valid){
  if(a.step)for(const dist of [80,160])circle(c,0,0,dist,null,'#b3fcf336',k);
  path(c,[[0,-10],[len-19,-10],[len-19,-19],[len,0],[len-19,19],[len-19,10],[0,10]],stroke,1.35*k,tint);
 }else if(len>12){
  c.setLineDash([6*k,6*k]);path(c,[[0,0],[len,0]],stroke,1.1*k);c.setLineDash([]);
 }
 c.restore();
 if(['area','dash'].includes(a.mode)&&a.valid){
  circle(c,u,v,a.radius,tint,stroke,1.4*k);
  for(let i=0;i<4;i++){
   const b=i*Math.PI/2,co=Math.cos(b),si=Math.sin(b);
   path(c,[[u+co*(a.radius-4),v+si*(a.radius-4)],[u+co*(a.radius+4),v+si*(a.radius+4)]],hue+'70',1.5*k);
  }
  if(p.hero==='young'&&a.mode==='area'){
   // Use the damage formula itself for the low opacity preview of bright bands.
   c.fillStyle='#aefff32f';
   const step=a.radius/24;
   for(let x=-24;x<=24;x++)for(let y=-24;y<=24;y++){
    if(x*x+y*y>576||interference(x,y,24)<=.62)continue;
    c.fillRect(u+(x-.46)*step,v+(y-.46)*step,step*.92,step*.92)
   }
  }
  if(a.clamped){c.setLineDash([4*k,7*k]);path(c,[[u,v],[pos.x,pos.y]],'#ffedaa55',k);c.setLineDash([])}
 }
 if(!['line','cone'].includes(a.mode)){
  circle(c,u,v,5*k,null,hue+'8a',1.3*k);circle(c,u,v,1.7*k,hue+'99')
 }
 for(const q of a.hits){
  const r=q.kind==='robot'?24:q.kind==='core'?80:q.kind==='tower'?62:q.kind==='beast'?60:36;
  for(const b of [0,Math.PI]){
   c.beginPath();c.ellipse(q.x,q.y,r,r*.45,0,b-.69,b+.69);
   c.lineWidth=1.9*k;c.strokeStyle=a.mode==='ally'?'#b2ffcda0':'#ffe4a589';c.stroke();
  }
 }
 c.restore()
}

export class Painter{
 constructor(canvas,mini){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.mini=mini.getContext('2d');
  // Paint the complete world offscreen. The visible canvas is touched once per
  // frame, even during a device rotation or when browser controls change height.
  this.buffer=canvas.ownerDocument?.createElement?.('canvas')??null;
  this.stage=this.buffer?.getContext('2d',{alpha:false})??null;
  this.labels=new Map();this.drawn=new Map();this.motion=new Map();this.renderTime=0;this.edge=0;
  this.overview=false;this.latest=null;this.prior=null;this.me=null;this.zoom=1;this.click=null;this.hover=null;this.highlight=null;this.aiming=null;
  this.lastFrame=0;this.view=null;this.selected=null;this.nextMapDraw=0;this.mob=new Map();this.hits=new Map();
 }
 reset(){this.free=null;this.pan=null;this.renderTime=0;this.edge=0;this.lastFrame=0;this.nextMapDraw=0;this.drawn.clear();this.labels.clear();this.motion.clear();this.view=null;this.latest=null;this.prior=null;this.click=null;this.hover=null;this.highlight=null;this.aiming=null;this.overview=false;this.zoom=1;this.selected=null;this.hits.clear();this.mob.clear()}
 set(state,id){
  if(this.latest&&(state.map!==this.latest.map||id!==this.id))this.reset();
  if(this.latest&&state.time<this.latest.time)return;
  this.prior=this.latest;this.latest=state;this.id=id;this.stamp=performance.now();this.field=fieldById(state.map);
  this.me=state.players.find(p=>p.id===id);
  this.mob=new Map([...(this.prior?.players||[]),...(this.prior?.bots||[]),...(this.prior?.beasts||[])].map(a=>[a.id,a]));
  // A packet can arrive partway through tweening the last one.
  for(const [id,last] of this.drawn)if(this.mob.has(id))this.mob.set(id,last);
  this.stepMs=this.prior?box((state.time-this.prior.time)*1000,70,125):100;
  for(const f of state.fx)if(['hit','cast','claw'].includes(f.kind))this.hits.set(f.source,f.t);
 }
 position(e,mini=false){
  const b=(mini?this.mini.canvas:this.canvas).getBoundingClientRect(),view=mini?{x:0,y:0,w:this.field.w,h:this.field.h}:this.view;
  if(!view)return null;return {x:view.x+(e.clientX-b.left)/b.width*view.w,y:view.y+(e.clientY-b.top)/b.height*view.h};
 }
 identify(p,mini=false){
  const g=this.latest;if(!g||!p)return null;let best=Infinity,entity=null;
  const units=[...g.players,...g.bots,...g.beasts,...(g.lab?[]:g.structures),...g.pickups];
  if(!mini){
   const tag=this.view?.hits?.find(h=>p.x>=h.left&&p.x<=h.right&&p.y>=h.top&&p.y<=h.bottom);
   const unit=tag&&units.find(a=>a.id===tag.id&&a.hp>0);
   if(unit)return unit;
  }
  for(const unit of units){
   if(unit.hp<=0||unit.id===this.id||unit.ready>g.time)continue;
   const a=mini?unit:(this.drawn.get(unit.id)??unit);
   const r=a.hero?40:a.kind==='robot'?27:a.kind==='core'?85:a.kind==='tower'?67:a.kind==='potion'?33:64;
   const reach=Math.max(r,15/(this.view?.scale||1)),d=mini?Math.hypot(a.x-p.x,a.y-p.y):a.hero?Math.hypot(a.x-p.x,(a.y-p.y-63)*.58):Math.min(Math.hypot(a.x-p.x,a.y-p.y),Math.hypot(a.x-p.x,(a.y-r*.85-p.y)*.83));
   const score=d/reach;
   if(score<1&&score<best){best=score;entity=unit}
  }
  return entity;
 }
 frame(now){
  const g=this.latest,me=this.me,m=this.field;if(!g||!me)return;
  const delta=box((now-this.lastFrame)/1000,0,.1);this.lastFrame=now;
  const el=this.canvas,w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
  paintOptions=this.options||{};
  const dpr=Math.min(2,(window.devicePixelRatio||1)*(paintOptions.scale||100)/100,2520/Math.max(w,h));
  const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
  const c=this.stage||this.ctx,surface=this.stage?this.buffer:el;
  if(c.isContextLost?.()||this.ctx.isContextLost?.())return;
  if(this.stage&&(!SPRITES[m.id].naturalWidth||!SPRITES.roster.naturalWidth||!SPRITES.scientists.naturalWidth||!SPRITES.physics.naturalWidth||!SPRITES.discoveries.naturalWidth))return;
  if(surface.width!==cw)surface.width=cw;
  if(surface.height!==ch)surface.height=ch;
  // Frame time must never run backwards when a packet arrives late.
  const t=now/1000,lerpT=box((now-this.stamp)/this.stepMs,0,1);
  const rt=this.renderTime=Math.max(this.renderTime,g.time+box((now-this.stamp)/1000,0,.10));
  const sample=a=>{
   const prev=this.mob.get(a.id);
   if(!prev||!prev.hp||!a.hp||Math.hypot(a.x-prev.x,a.y-prev.y)>90)return a;
   const moved=Math.abs(prev.x-a.x)+Math.abs(prev.y-a.y)>3;
   return {...a,x:lerp(prev.x,a.x,lerpT),y:lerp(prev.y,a.y,lerpT),moving:moved&&now-this.stamp<230};
  };
  if(this.free&&this.pan&&!this.overview){
   this.free.x=box(this.free.x+delta*this.pan.x*830,0,m.w);this.free.y=box(this.free.y+delta*this.pan.y*830,0,m.h)
  }
  const followed={...(this.free||sample(me))};
  if(paintOptions.shake&&!this.free&&g.fx.some(f=>f.skill===3&&f.source===me.id&&rt-f.t<.25)){
   followed.x+=Math.sin(t*68)*8;followed.y+=Math.sin(t*97)*5;
  }
  let scale=this.overview?Math.min(w/m.w,h/m.h):Math.max(w/m.w,h/m.h,Math.min(w/1220,h/630),Math.min(w/660,h/870))*this.zoom;
  if(!this.overview)scale=Math.max(scale,w/m.w,h/m.h);
  const ww=w/scale,hh=h/scale;
  const whole=this.overview;
  const cx=whole?m.w/2:box(followed.x,ww/2,m.w-ww/2),cy=whole?m.h/2:box(followed.y,hh/2,m.h-hh/2);
  const jump=!this.view||this.view.overview!==whole||Math.hypot(cx-this.view.cx,cy-this.view.cy)>700;
  const ease=jump?1:1-Math.exp(-10*delta),xmid=lerp(this.view?.cx||cx,cx,ease),ymid=lerp(this.view?.cy||cy,cy,ease);
  if(jump)this.labels.clear();
  const v=this.view={now,hits:[],labels:this.labels,selected:this.selected,x:xmid-ww/2,y:ymid-hh/2,cx:xmid,cy:ymid,w:ww,h:hh,scale,overview:whole,team:me.team};
  const inFrame=(o,r=120)=>o.x>=v.x-r&&o.x<=v.x+v.w+r&&o.y>=v.y-r&&o.y<=v.y+v.h+r;
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#060d19';c.fillRect(0,0,cw,ch);
  c.setTransform(scale*dpr,0,0,scale*dpr,-v.x*scale*dpr,-v.y*scale*dpr);
  c.lineCap='round';c.lineJoin='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality=paintOptions.texture||'medium';
  if(SPRITES[m.id].naturalWidth)c.drawImage(SPRITES[m.id],0,0,m.w,m.h);
  c.fillStyle=m.id==='grove'?'#071d2457':'#030a202b';c.fillRect(0,0,m.w,m.h);
  showTerrain(c,g,m,me,t,inFrame);
  const fog=shadeFog(this,g,m);if(fog)c.drawImage(fog,0,0,m.w,m.h);
  for(let j=0;j<52*(paintOptions.particles??1);j++){
   const x=(317*j+Math.sin(t*.64+j)*25+429)%m.w,y=((j*715-t*(8+j%12))%m.h+m.h)%m.h;
   if(!inFrame({x,y},20))continue;
   const col=m.id==='grove'?'#f2ffac':m.id==='bridge'?'#aeefff':'#ffae55';
   c.save();c.globalAlpha=.6+.3*Math.cos(j+t*1.3);rotateSpark(c,x,y,1+j%4,col,t*.6);c.restore()
  }
  if(this.click&&now-this.click.t<650){
   const k=(now-this.click.t)/650;c.save();c.globalAlpha=1-k;aura(c,this.click.x,this.click.y,13+24*k,'#fff8b5',k,4);c.restore();
  }
  if(this.highlight!=null&&!whole&&!this.aiming){
   const skill=activeSkills(me)[this.highlight];
   const r=skill.range||skill.radius;
   c.save();c.setLineDash([8,5]);circle(c,me.x,me.y,r,null,'#a4fcf442',1.3);c.restore();
  }
  const visible=[...g.pickups,...(g.lab?[]:g.structures),...g.beasts,...g.bots,...g.players].filter(o=>inFrame(o,200));
  const obj=visible.map(sample).sort((a,b)=>drawLayer(a,me)-drawLayer(b,me)||a.y-b.y);
  this.drawn=new Map(obj.map(o=>[o.id,o]));
  for(const o of obj){
   if(o.kind==='tower'&&o.hp>0&&o.team!==me.team&&Math.hypot(o.x-me.x,o.y-me.y)<o.range+140){
    c.save();c.setLineDash([13,7]);circle(c,o.x,o.y,o.range,'#ff725318','#ff916ea1',2);c.restore();
   }
  }
  footMarks(c,obj,me,g,t);
  for(const o of obj){
   // Stride fades over several frames at a stop. A pause in network updates
   // cannot restart the walk at a different support foot.
   let movement=o.moving;
   if(o.hero){
    const prior=this.motion.get(o.id)??0,desired=o.moving?1:0;
    movement=prior+(desired-prior)*(1-Math.exp(-20*delta));
    if(Math.abs(movement-desired)<.012)movement=desired;
    this.motion.set(o.id,movement)
   }
   drawEntity(c,o,t,g,me.id===o.id,this.selected,movement,rt-(this.hits.get(o.id)??-5),v);
  }
  if(this.aiming&&me.hp>0){
   const a=this.aiming,raw=a.pointer?this.position(a.pointer):null;
   const shot=prepareShot(g,me,a.slot,raw,a.spread,v.scale);
   drawCastGuide(c,me,shot,t,v.scale);
  }
  for(const f of g.fx)if(inFrame({x:f.tx,y:f.ty},420))renderFX(c,f,rt-f.t,me.id,Math.max(.65,scale),this.drawn);
  signalMarkers(c,g);annotations(c,obj,me,g,v);
  const danger=(!whole&&me.hp>0)?box((.29-me.hp/me.maxHp)/.1,0,1):0;
  this.edge=lerp(this.edge,danger,1-Math.exp(-7*delta));
  if(this.edge>.01){
   c.save();c.globalAlpha=this.edge;
   c.setTransform(1,0,0,1,0,0);const grad=c.createRadialGradient(cw*.5,ch*.5,ch*.34,cw*.5,ch*.5,Math.hypot(cw,ch)*.52);grad.addColorStop(0,'#b9131c00');grad.addColorStop(1,'#dc30294d');c.fillStyle=grad;c.fillRect(0,0,cw,ch);c.restore()
  }
  if(this.stage){
   if(el.width!==cw)el.width=cw;
   if(el.height!==ch)el.height=ch;
   this.ctx.drawImage(this.buffer,0,0)
  }
  if(now>this.nextMapDraw){drawMini(this.mini,g,m,me,v,fog);this.nextMapDraw=now+75}
 }
}

// A local demonstration with the same targeting calculation as a match.
// These samples have no level, resources, cooldowns or connection to the match.
export function sampleField(hero,slot,field,w=-1){
 const m=fieldById(field),s=activeSkills({hero,w})[slot],team=s.mode==='ally'||s.kind==='teamheal';
 const ox=m.w/2-430,oy=m.h/2-218;
 const p={id:'sample',w,hero,face:1,team:0,x:ox+(s.mode==='instant'?430:322),y:oy+248,hp:300,maxHp:500};
 const g={sample:true,time:0,field:m,map:field,structures:[],players:[p],bots:[],beasts:[]};
 const distance=Math.min(270,s.range*.79||150);
 const focus={id:'focus',hero:hero==='hutton'?'wegener':'hutton',face:-1,team:team?0:1,x:p.x+distance,y:p.y,hp:240,maxHp:500};
 if(s.kind==='teamheal'&&hero==='faraday')focus.walking=true;
 if(s.kind==='teamheal'&&hero==='fleming')focus.slowUntil=5;
 if(s.kind!=='shield')g.players.push(focus);
 if(s.kind==='teamheal'||s.kind==='heal')g.players.push({...focus,id:'mate',x:p.x-distance*.87,y:p.y-34,hero:'tesla'});
 if(s.mode!=='instant'&&!team){
  const locs=s.mode==='cone'?[[distance-18,-74],[distance-20,74],[-118,-20]]:s.mode==='area'?[[distance-76,71],[distance+57,-67],[-122,-5]]:[[distance-78,96],[distance-60,-108],[-124,54]];
  for(const [n,[dx,dy]] of locs.entries())g.bots.push({id:'target'+n,kind:'robot',team:1,x:p.x+dx,y:p.y+dy,hp:180,maxHp:180,face:-1});
 }
 return {g,p,slot,s,ox,oy,focus};
}
export function sampleShot(set,raw,spread=100,scale=1){
 const {g,p,slot,focus,ox,oy}=set;
 return prepareShot(g,p,slot,raw?{x:ox+raw.x,y:oy+raw.y}:focus,spread,scale)
}
export function showSpellSample(canvas,hero,slot,field,elapsed,lab=null){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 const set=lab?.set||sampleField(hero,slot,field);
 const {p,s,ox,oy,g}=set;
 const manual=lab?.manual&&s.mode!=='instant';
 const x=elapsed%3.65,age=manual?(elapsed-lab.fired)*.94:(x-.74)*.83;
 const firing=manual?!!lab.shot&&age<(slot===3?1.75:1.2):age>=0;
 const shot=firing&&manual?lab.shot:sampleShot(set,manual?lab.pointer:null,manual?lab.spread:100,lab?.scale||1);
 const {plan}=shot;
 const end=plan.contact||plan.end;
 const bg=SPRITES[field];
 c.save();c.fillStyle='#09162c';c.fillRect(0,0,W,H);
 if(bg?.naturalWidth){
  const width=bg.naturalWidth*W/g.field.w,height=bg.naturalHeight*H/g.field.h;
  c.drawImage(bg,(bg.naturalWidth-width)*.5,(bg.naturalHeight-height)*.5,width,height,0,0,W,H)
 }
 c.fillStyle='#04132c72';c.fillRect(0,0,W,H);
 const shade=c.createRadialGradient(W/2,H/2,90,W/2,H/2,437);
 shade.addColorStop(0,'#09112100');shade.addColorStop(1,'#04091bce');c.fillStyle=shade;c.fillRect(0,0,W,H);
 c.translate(-ox,-oy);
 const units=[...g.players,...g.bots].map(q=>({...q}));
 const mine=units[0];
 if(hero==='faraday'&&s.kind==='teamheal'){
  const q=units.find(o=>o.id==='focus');q.y+=Math.sin(elapsed*3)*22
 }
 mine.face=end.x<p.x?-1:1;
 if(firing){
  if(s.mode==='dash'){const f=box(age*6,0,1);mine.x=lerp(p.x,plan.end.x,f);mine.y=lerp(p.y,plan.end.y,f)}
  if(s.kind==='shield')mine.shield=s.amount;
  if(slot===3){
   if(hero==='jenner')for(const q of units)if(plan.allies.some(a=>a.id===q.id))q.shield=85;
   if(hero==='anning'&&plan.hits.length)mine.shield=55*Math.min(3,plan.hits.length);
   for(const q of units)if(q.hero&&plan.hits.some(a=>a.id===q.id)){
    const step=impulse(hero,plan,q);
    if(step){q.x+=step.x*box(age*4,0,1);q.y+=step.y*box(age*4,0,1)}
   }
  }
  if(hero==='hess'&&slot===3)for(const a of units)if(a.hero&&a.id!=='sample'&&plan.hits.some(v=>v.id===a.id))a.x+=(a.x>=plan.end.x?70:-70)*box(age*4,0,1);
  if(s.kind==='pull'&&plan.hits[0]){
   const q=units.find(a=>a.id===plan.hits[0].id),d=Math.hypot(q.x-p.x,q.y-p.y)||1,k=Math.min(.74,90/d)*box(age*3,0,1);
   q.x=lerp(q.x,p.x,k);q.y=lerp(q.y,p.y,k)
  }
 }
 footMarks(c,units,p,g,elapsed);
 for(const o of units.sort((a,b)=>drawLayer(a,p)-drawLayer(b,p)||a.y-b.y))drawEntity(c,o,elapsed,g,o.id===p.id,null,!!o.walking,firing&&o===mine?age:2,{overview:false,action:slot});
 if(firing){
  const fx={id:slot+7,kind:'cast',hero,team:0,source:p.id,skill:slot,mod:s.mod||s.behavior,style:s.kind,mode:s.mode,arc:s.arc,x:p.x,y:p.y,tx:end.x,ty:end.y,r:plan.radius,miss:!plan.hits.length};
  renderFX(c,fx,age,p.id,1);
  if(s.mod==='return'&&age>.6)renderFX(c,{...fx,kind:'return',x:end.x,y:end.y,tx:p.x,ty:p.y},age-.6,p.id,1);
  if(s.mod==='lob'&&age>.6)renderFX(c,{...fx,kind:'echo'},age-.6,p.id,1);
  if(s.mod==='field'&&age>1)renderFX(c,{...fx,kind:'echo'},age%1,p.id,1);
  const echo=(hero==='joliot'&&slot===3||s.mod==='echo')&&age>=1;
  if(echo)renderFX(c,{...fx,kind:'echo'},age-1,p.id,1);
  if(age>=(s.mod==='lob'?.6:.14)&&(age<1.0||(echo&&age<1.72))){
   const hits=s.kind==='teamheal'?plan.allies:s.kind==='shield'?[p]:plan.hits,heal=s.kind==='teamheal'||s.kind==='heal';
   c.save();c.globalAlpha=box(((echo?1.75:1.07)-age)*3.2,0,1);
   for(const a of hits){
    const amount=Math.round(s.amount*plan.power*effectFactor(hero,slot,plan,a)*(echo?.5:1));
    if(hero==='fleming'&&slot===3&&a.slowUntil>0)label(c,'둔화 해제',a.x,a.y-160-age*40,16,'#d0fff6');
    label(c,heal?'+'+amount:s.kind==='shield'?'보호막 +'+amount:'−'+amount,a.x,a.y-(a.hero?136:58)-(echo?age-1:age)*40,21,heal?'#aaffba':'#fff0b6');
   }
   c.restore()
  }
 }else drawCastGuide(c,p,shot,elapsed,1);

 c.restore();
}

let paintOptions={};
function tracers(c,f,x,y,tx,ty,u,col){
 const spec=CHIPS[f.hero];if(!spec||u>1)return;
 const shot=spec.shot,seed=scientistIndex(f.hero),L=Math.hypot(tx-x,ty-y);
 const rise=['fall','seed','stone'].includes(shot)?Math.min(102,L*.36):0;
 const trails=['pair','helix','leaf','cell','flame','vapor','orbit'].includes(shot)?2:1;
 if(shot==='arc'&&u>.18){electric(c,x,y,tx,ty,col,seed+Math.floor(9*u));return}
 if(['lens','ray'].includes(shot)&&u>.32){
  path(c,[[x,y],[tx,ty]],col+'77',shot==='lens'?7:3);path(c,[[x,y],[tx,ty]],'#ffffdc',1.3);
 }
 const pt=(a,j)=>{
  const k=trails===2?(j?1:-1):0;
  const v=a*Math.PI,swirl=Math.sin(v)*Math.sin(v*(shot==='helix'?6:shot==='wave'?5:3)+seed*.37);
  return [lerp(x,tx,a)+k*swirl*7,lerp(y,ty,a)-rise*Math.sin(v)+(shot==='wave'?19:shot==='pulse'?9:k*16)*swirl+k*6*Math.sin(v)]
 };
 for(let j=0;j<trails;j++){
  const [X,Y]=pt(u,j),trail=Array.from({length:10},(_,i)=>pt(Math.max(0,u-.029*(9-i)),j));
  const tint=j?'#fff4b0':col;
  path(c,trail,tint+'4a',9);path(c,trail,tint,2.3);
  glow(c,X,Y,23,tint,.8);
  c.save();c.translate(X,Y);c.rotate(5*u+seed);
  if(shot==='stone'||shot==='grid')path(c,[[-6,-4],[4,-7],[7,5],[-4,6],[-6,-4]],'#ffffea',1.7,tint);
  else if(shot==='leaf'||shot==='seed')oval(c,0,0,10,4,tint,'#ffffcc',1.5);
  else if(['pair','cell','vapor','orbit'].includes(shot)){oval(c,0,0,11,6,null,tint,1.7);circle(c,0,0,4,'#fffdeb')}
  else if(shot==='wave'||shot==='pulse'||shot==='lens')circle(c,0,0,5+u*12,null,tint,2.8);
  else rotateSpark(c,0,0,10,'#ffffec',u);
  c.restore();
 }
}
function spellMark(c,f,u,col,x,y,tx,ty){
 const i=scientistIndex(f.hero),k=f.skill,m=f.mod;
 const R=Math.max(44,Math.min(f.r||0,226)),a=Math.min(1,u*3.9);
 c.save();c.globalCompositeOperation='lighter';
 if(['line','enemy','cone','ally'].includes(f.mode)&&u<.38)tracers(c,f,x,y,tx,ty,u/.38,col);
 if(m==='lob'){
  const v=Math.min(1,u*1.87),X=lerp(x,tx,v),Y=lerp(y,ty,v)-155*Math.sin(v*Math.PI);
  if(v<1){glow(c,X,Y,54,col,.88);rotateSpark(c,X,Y,17,'#fffcef',u*13)}
  c.restore();return
 }
 if(m==='return'&&u<.54)boomerang(c,x,y,tx,ty,u/.54,col);
 const tint=({freeze:'#92edff',vortex:'#b894ff',burn:'#ff7546',heal:'#7bffa9',haste:'#87ffdb',guard:'#add4ed',scan:'#65ffbc',field:'#ffd784'})[m]||col;
 const r=R*(.55+.45*a),n=3+(i+2*k)%6;
 c.translate(tx,f.ty-8);
 if(f.mode!=='instant')c.scale(1,.72);
 c.rotate((i%2?1:-1)*u*(m==='vortex'?6:1.32)+i*.72);
 c.globalAlpha*=.65*(1-u**3);
 if(paintOptions.particles!==0||m){
  for(let j=0;j<n;j++){
   c.rotate(2*Math.PI/n);
   const span=(Math.PI/n)*.72;
   if(['freeze','guard','burst','repel','crush'].includes(m)||i%4===2)
    path(c,[[r*.65,-4],[r*(1.02+.13*Math.cos(j+u*12)),0],[r*.65,5],[r*.77,0]],tint,1.5,tint+'65');
   else if(m==='vortex'||m==='field'||i%4===1)oval(c,r*.61,0,r*.37,r*.105,null,tint+'af',2,.6*u);
   else{c.beginPath();c.arc(0,0,r,-span,span);c.lineWidth=2.3;c.strokeStyle=tint;c.stroke()}
   rotateSpark(c,r,0,4+3*Math.sin(j+u*5),tint,u*3);
  }
 }
 if(m==='scan'||m==='field')circle(c,0,0,r*(u*3%1),tint+'18',tint,2);
 c.restore()
}
function showTerrain(c,g,m,me,t,inFrame){
 for(const {x,y,r,type} of (g.lab?[]:m.rocks||[])){
  if(!inFrame({x,y},r+24))continue;
  const pond=type==='pond',rim=pond?'#69e6ed59':m.id==='rift'?'#ffb88270':'#d8e3b968';
  c.save();c.setLineDash([7,6]);circle(c,x,y,r,pond?'#06476c26':'#07101c39',rim,1.5);c.restore();
  if(!pond){
   oval(c,x,y+r*.25,r*.91,r*.5,'#09112282');
   tile(c,'props',5,x,y-r*.16,r*1.87,r*1.72,x>m.w*.5);
   glow(c,x,y-r*.28,r*.52,m.id==='rift'?'#ff8750':'#c678ff',.22+.12*Math.sin(x+t*2));
  }
 }
 if(!g.lab)m.bases.forEach(({x,y},i)=>{
  if(!inFrame({x,y},HOME+60))return;
  const col=i===me.team?'#62f4c5':'#ff8565';
  if(m.id==='grove')tile(c,'props',2,x+(i?68:-68),y-28,139,139);
  circle(c,x,y,HOME,col+'15',col+'80',2);aura(c,x,y,HOME-8,col+'95',t*.21,12);
  label(c,i===me.team?'보호 구역   ·   P  상점':'진입 불가',x,y+132,16,col)
 })
}
function signalMarkers(c,g,sx=1,sy=1){
 for(const p of g.pings||[]){
  const [message,col]=PINGS[p.i],x=p.x*sx,y=p.y*sy,u=(g.time-p.t)%1,r=sx===1?42:10;
  circle(c,x,y,r*(.55+u),col+'33',col,2);rotateSpark(c,x,y,r*.72,col,u);
  if(sx===1)label(c,p.by+' · '+message,x,y-r*1.6,19,col)
 }
}
function shadeFog(scene,g,m){
 if(!g.vision)return null;
 if(!scene.fog){
  const el=scene.canvas.ownerDocument?.createElement?.('canvas');if(!el)return null;
  el.width=512;el.height=Math.round(512*m.h/m.w);scene.fog=el;
 }
 const el=scene.fog,c=el.getContext('2d');
 if(!c||c.isContextLost?.())return null;
 if(scene.fogState===g)return el;
 scene.fogState=g;c.save();c.fillStyle='#06101ec0';c.clearRect(0,0,el.width,el.height);c.fillRect(0,0,el.width,el.height);
 c.globalCompositeOperation='destination-out';
 const k=el.width/m.w;
 for(const area of g.vision){
  const x=area.x*k,y=area.y*k,r=area.r*k;
  const mask=c.createRadialGradient(x,y,r*.82,x,y,r*1.04);
  mask.addColorStop(0,'#000');mask.addColorStop(.8,'#0007');mask.addColorStop(1,'#0000');
  circle(c,x,y,r*1.04,mask)
 }
 c.restore();return el
}
function portal(c,o,g,t){
 const k=box(1-(o.recall-g.time)/6,0,1),r=54+10*k,col=palette[scientistIndex(o.hero)]||'#a6ffff';
 c.save();c.translate(o.x,o.y);c.globalCompositeOperation='lighter';
 oval(c,0,-51,41,79,'#284fa139',col,2);oval(c,0,2,r*1.15,23,'#4ecbff22','#a6ebff',2);
 for(let i=0;i<16;i++){
  const a=i*.3927+t*3,b=i*.61+t*.92;
  glow(c,41*Math.cos(a),-51+78*Math.sin(a),14,col,.88);
  rotateSpark(c,Math.sin(b)*r,9-(b%1)*134,4,col,t*.73)
 }
 c.restore();label(c,'귀환  '+(o.recall-g.time).toFixed(1)+'초',o.x,o.y+37,16,'#d7ffff')
}

function boomerang(c,x,y,tx,ty,t,col){
 const point=a=>[lerp(x,tx,a),lerp(y,ty,a)-19*Math.sin(a*Math.PI)];
 const [X,Y]=point(t);
 const tail=Array.from({length:11},(_,i)=>point(Math.max(0,t-(10-i)*.026)));
 path(c,tail,col+'58',12);path(c,tail,'#ffdfab',2.3);
 c.save();c.translate(X,Y);c.rotate(t*16);
 glow(c,0,0,52,'#ff8226',.8);c.globalCompositeOperation='source-over';
 path(c,[[-32,-12],[0,-3],[26,-24],[5,9],[-32,-12]],'#ffedb9',2.7,'#c46930');
 path(c,[[-32,-12],[5,3],[26,-24]],'#ffb060',2.7);circle(c,1,1,4,'#fff9cf','#a15e2a');
 c.restore()
}
