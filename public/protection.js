// Respawn protection is a server status. No timers are started by a spawn
// animation, a camera change, a graphics change or a reconnect.
export function protectionLeft(unit,now){
 return unit?.hero && unit.hp>0 && unit.invuln>now ? Math.min(2,unit.invuln-now) : 0;
}
export function protectionTime(left){
 return (left>0?Math.max(1,Math.ceil(left*10-1e-7))/10:0).toFixed(1)+'초'
}

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)};
const W=192,H=176,X=96,Y=152;
const surfaces=new WeakMap();
function buffers(context,ratio){
 const present=surfaces.get(context);
 if(present&&present[0].canvas.width===W*ratio&&!present.some(b=>b.ctx.isContextLost?.()))return present;
 // Two small, reusable layers for the current pose, regardless of player count.
 // No screen reads, CSS filtering or full-screen compositing.
 const factories=[];
 if(typeof OffscreenCanvas==='function')factories.push(()=>new OffscreenCanvas(W*ratio,H*ratio));
 if(globalThis.document?.createElement)factories.push(()=>document.createElement('canvas'));
 for(const create of factories){
  try{
   const pair=[];
   for(let i=0;i<2;i++){
    const canvas=create();
    if(!canvas||canvas===context.canvas||canvas===pair[0]?.canvas)break;
    if(canvas.width!==W*ratio)canvas.width=W*ratio;
    if(canvas.height!==H*ratio)canvas.height=H*ratio;
    const ctx=canvas.getContext('2d');
    if(!ctx||ctx.isContextLost?.())break;
    pair.push({canvas,ctx})
   }
   if(pair.length===2){surfaces.set(context,pair);return pair}
  }catch{ /* Try a document canvas when offscreen rendering is unavailable. */ }
 }
 return null
}

function paint(c,points,color,edge,w=1){
 c.beginPath();c.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 c.closePath();c.fillStyle=color;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function gradient(c,x0,y0,x1,y1,stops){
 const g=c.createLinearGradient(x0,y0,x1,y1);
 for(const [k,col] of stops)g.addColorStop(k,col);
 return g
}
function glint(c,x,y,size){
 const h=size,w=h*.55;
 paint(c,[x,y-h,x+w*.21,y-h*.17,x+w,y,x+w*.21,y+h*.14,x,y+h,x-w*.21,y+h*.14,x-w,y,x-w*.21,y-h*.17],'#fffbd7','#ffda6d',.5)
}
function light(c,x,y,w,h,alpha){
 c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=alpha;
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'#fff3ae');g.addColorStop(.28,'#ffca46bb');g.addColorStop(.64,'#f9821299');g.addColorStop(1,'#e65b0000');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
// Faceted gold vanes are open at the top, bottom and centre. Never draw a
// circular field or a status ring, even on the minimum graphics preset.
function vanes(c,age,strength,wide){
 const open=.56+.44*smooth(age/.16)-.30*smooth((age-1.72)/.28);
 const reach=(wide?1.1:1)*open;
 c.save();c.globalAlpha*=strength;
 for(const dir of [-1,1]){
  c.save();c.scale(dir,1);
  for(let i=2;i>=0;i--){
   const rise=Math.sin(age*4.4+i)*2.6;
   const y=-39+i*14,u=15+i*2,ex=(55+6*i)*reach,ey=-118+i*28+rise;
   const a=ex-10,b=ey+31;
   const gold=gradient(c,u,y,ex,ey,[[0,'#dc680d1a'],[.27,'#ffaf21b3'],[.66,'#ffdf77e0'],[1,'#fffefa']]);
   paint(c,[u,y,ex,ey,a,b,u+7,y+3],gold,'#ffce65c6',.95);
   paint(c,[u+2,y-2,ex,ey,a-4,b-2],'#ffffe9ab');
   paint(c,[u+7,y+2,a-4,b-2,a,b],'#ba5c0cb5');
   paint(c,[ex,ey,ex-4,ey+13,u+3,y-6],'#fffde4d9');
   // The travelling highlights crest in sequence, then recede at expiry.
   const t=(age*1.08+i*.19)%1,crest=Math.sin(t*Math.PI);
   if(crest>.18){
    const px=u+(ex-u)*t,py=y+(ey-y)*t;
    glint(c,px,py,crest*(3.6+i*.65))
   }
  }
  c.restore()
 }
 c.restore()
}
function rays(c,age,strength,options){
 const n=options.particles??1;
 c.save();c.globalAlpha*=strength;
 const lift=1-smooth(age/.43);
 if(options.glow!==false){
  light(c,0,-52,84,87,.48+.26*lift);
  light(c,0,-3,66,11,.76);
 }
 const gold=gradient(c,0,-144,0,1,[[0,'#ffef9400'],[.29,'#ffd85046'],[.84,'#ffb62acd'],[1,'#fffac5']]);
 for(let i=-2;i<=2;i++){
  let x=i*13,w=i===0?23:9;
  const y=-127+11*Math.sin(age*3+i*2)-14*lift;
  paint(c,[x*.82-w*.42,0,x*1.54-w,y,x*1.54+w,y,x*.82+w*.42,0],gold)
 }
 // Vertical, tapering flakes. Their trajectories depend on the event age.
 for(let j=0;j<Math.round(n*18);j++){
  const t=(age*(.52+.18*(j%4))+j*.617)%1;
  const x=(j%2?1:-1)*(17+((j*23)%43)+3*Math.sin(j+t*4)),y=-t*128+3;
  const a=c.globalAlpha;c.globalAlpha*=Math.sin(Math.PI*t);
  if(j%3)paint(c,[x-1.25,y,x,y-5-(j%5),x+1.25,y,x,y+9+(j%8)],j%2?'#fffacf':'#ffcb57');
  else glint(c,x,y,3+j%6);
  c.globalAlpha=a
 }
 c.restore()
}

// draw() is the exact animated scientist, with the same pose, equipment,
// direction and seated/standing model as ordinary gameplay.
export function protectedPose(c,unit,left,renderTime,options,draw){
 const age=clamp((2-left+renderTime)/2)*2;
 const energy=.4+.6*smooth((2-age)/.41);
 const wave=1-smooth(age/.31);
 c.save();c.translate(unit.x,unit.y);
 rays(c,age,energy,options);
 vanes(c,age,energy,unit.hero==='hawking');
 // Match the live camera at device pixel precision. A second resampling pass
 // on the face would soften it each time protection switches on.
 const matrix=c.getTransform?.(),z=Math.max(1,Math.min(3,matrix?.a||2));
 const w=Math.ceil(W*z),h=Math.ceil(H*z);
 const x0=(Math.round((matrix?.e||0)-X*z)-(matrix?.e||0))/z;
 const y0=(Math.round((matrix?.f||0)-Y*z)-(matrix?.f||0))/z;
 const pair=buffers(c,Math.ceil(z));
 if(pair){
  const [actor,matte]=pair,A=actor.ctx,M=matte.ctx;
  for(const ctx of [A,M]){
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.setTransform(z,0,0,z,0,0)
  }
  A.imageSmoothingQuality=options.texture||'medium';
  draw(A,-x0,-y0);
  M.save();
  M.drawImage(actor.canvas,0,0,w,h,0,0,w/z,h/z);
  // Suppress the translucent hand light and faint contact shadows. Bright
  // contour highlights should follow the coat and hair instead of the floor.
  M.globalCompositeOperation='destination-in';
  M.drawImage(actor.canvas,0,0,w,h,0,0,w/z,h/z);
  M.globalCompositeOperation='source-in';
  M.fillStyle=gradient(M,0,Y-131,0,Y,[[0,'#fffde9'],[.22,'#ffe696'],[.42,'#ffb31b'],[.69,'#fff8a7'],[1,'#ffa327']]);
  M.fillRect(0,0,W,Y-1);
  M.restore();
  M.clearRect(0,Y-1,W,H-Y+1);
  c.save();
  c.globalAlpha*=.78+.22*energy;
  const spread=1.7+1.15*energy+.55*wave;
  for(const j of [-1,1]){
   c.drawImage(matte.canvas,0,0,w,h,x0+j*spread,y0,w/z,h/z);
   c.drawImage(matte.canvas,0,0,w,h,x0,y0+j*spread,w/z,h/z)
  }
  c.restore();
  // Moving specular light is confined to the silhouette. Keep the face clear.
  A.save();A.globalCompositeOperation='source-atop';A.globalAlpha*=energy;
  A.fillStyle=gradient(A,0,Y-131,0,Y,[[0,'#ffeb8e36'],[.24,'#ffe89e0b'],[.4,'#ffdb5b25'],[.81,'#ffb21d5e'],[1,'#ffe2867a']]);
  A.fillRect(0,0,W,Y);
  const phase=(age*1.55)%1;
  const y=Y+31-150*phase;
  A.globalAlpha*=1-smooth((phase-.56)/.32);
  A.fillStyle=gradient(A,X-10,y-17,X+4,y+15,[[0,'#fffbc600'],[.39,'#ffde7766'],[.53,'#fffacdcd'],[.71,'#ffce4560'],[1,'#ffca3800']]);
  A.fillRect(0,0,W,Y);
  A.restore();
  c.drawImage(actor.canvas,0,0,w,h,x0,y0,w/z,h/z)
 }else draw(c,0,0);
 // Constant identity marks survive a low particle or bloom setting.
 c.save();c.globalAlpha*=energy;
 for(const j of [-1,1]){
  const y=-57+17*Math.sin(4*age+j);
  if(options.glow!==false)light(c,j*35,y,15,17,.58);
  glint(c,j*35,y,6+2*Math.sin(5*age+j));
  paint(c,[j*17,-6,j*29,-20,j*20,-14,j*13,-8],'#fff2a0')
 }
 c.restore();c.restore()
}

// A shield and a readable timer remain legible against light and dark terrain.
// The meter uses the same authoritative expiry as damage immunity.
export function protectionBadge(c,x,y,s,left){
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';
 const gold=gradient(c,0,-11,0,11,[[0,'#fff9b6'],[.48,'#ffbd44'],[1,'#cd781b']]);
 paint(c,[-47,0,-41,-11,41,-11,47,0,41,11,-41,11],'#171324f7',gold,1.3);
 paint(c,[-40,-5,-33,-8,-26,-5,-27,2,-33,7,-39,2],gold,'#fff3c9',.8);
 paint(c,[-33,-6,-32,-2,-29,-1,-32,0,-33,4,-34,0,-37,-1,-34,-2],'#482500');
 c.font='800 12.5px system-ui,"Noto Sans CJK KR","Malgun Gothic",sans-serif';
 c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffdc77';c.fillText('무적',-23,-1);
 c.fillStyle='#fff8df';c.fillText(protectionTime(left),6,-1);
 c.fillStyle='#584325';c.fillRect(-38,7,76,2.1);
 c.fillStyle='#ffda70';c.fillRect(-38,7,76*clamp(left/2),2.1);c.restore()
}
