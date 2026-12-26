// Original procedural soundtrack. Samples are synthesized locally, so file:// and
// the hosted build have identical music without an external audio dependency.
import {HEROES} from './engine.js';
export const SR=22050;
const TAU=Math.PI*2,sin=Math.sin,note=n=>440*2**((n-69)/12);
const profiles=[
 // Fundamental, sweep, upper partial ratio, noise mix, interval pattern, spacing
 [146,.29,1.5,.11,[0,7,12,19],.09],       // gravitational drop
 [880,.13,3.1,.40,[12,0,17,7],.038],      // short electric arcs
 [554,1.92,2.03,.025,[0,-5,7,14],.091],   // phase glissando
 [989,.77,3.95,.14,[12,7,0,4],.047],      // scintillation
 [415,1.19,2.75,.17,[0,4,8,12],.067],     // struck glass
 [220,.48,1.83,.57,[0,7,3,10],.065],      // combustion
 [294,1.49,1.51,.24,[0,7,5,14],.102],     // wooden doublet
 [659,1.08,2.99,.036,[0,4,7,16],.081],    // seed bells
 [493,.63,2.1,.073,[0,12,7,19],.052],     // liquid pulse
 [175,.49,4.54,.44,[0,12,-5,7],.075],     // cracking ice
 [110,.38,2.34,.47,[0,-3,7,0],.112],      // stone hammer
 [740,.86,1.005,.033,[0,-7,5,-12],.142],  // sonar return
 [698,1.013,1.016,.022,[0,12,7,19],.072],  // beats between two close tones
 [246,.56,3.26,.32,[5,12,0,17],.056], // copper
 [784,1.34,2.5,.02,[12,7,3,0],.085], // transitions
 [132,.23,1.64,.51,[7,0,3,-5],.064], // pressure
 [523,1.05,2.01,.04,[4,0,7,4],.107], // mirrored bells
 [1046,.94,2.71,.014,[0,7,16,12],.053], // crystal
 [197,.44,1.45,.19,[0,-2,5,7],.089], // cells
 [587,1.45,2.32,.058,[0,5,9,12],.078], // sunlight
 [466,.89,3.47,.02,[0,12,2,14],.043], // doublet
 [98,.31,1.74,.54,[0,-5,7,-3],.122], // tremor
 [392,1.62,2.06,.27,[0,4,9,16],.095], // updraft
 [830,.71,1.49,.015,[7,0,12,4],.109], // orbit
 [322,1.8,2.17,.14,[0,5,12,17],.065],   // transverse field oscillations
 [463,1.08,1.91,.045,[0,0,7,7],.076], // equal particle pairs
 [576,.91,2.015,.06,[0,3,7,14],.099], // expanding inhibition halo
 [121,.37,3.12,.43,[0,7,1,8],.122]    // spreading ridge
 , [131,.23,1.52,.12,[0,-5,-12,7],.108], // evaporation
 [430,1.25,2.1,.034,[0,5,12,17],.083], // orbits
 [224,.53,3.7,.32,[0,2,-2,9],.041],
 [675,.48,1.08,.23,[0,11,6,17],.046],
 [349,1.012,3.01,.008,[0,12,19,12],.131],
 [520,1.44,1.34,.031,[7,3,0,12],.07],
 [183,.53,1.81,.17,[0,12,0,7],.089],
 [833,1.23,2.39,.36,[0,4,11,12],.071],
 [286,2.20,1.35,.16,[0,2,5,9],.053],
 [608,1.01,2.012,.016,[0,7,0,7],.092],
 [918,.76,3.48,.37,[12,0,12,0],.144],
 [297,.25,1.51,.08,[0,12,-5,7],.066],
 [608,1.21,2.12,.058,[0,2,7,12],.09],
 [472,1.013,1.48,.04,[0,5,9,17],.123],
 [743,.88,3.88,.19,[0,7,14,7],.082],
 [420,1.19,1.5,.027,[4,0,7,12],.1],
 [161,.44,2.95,.36,[0,-2,7,10],.071],
 [94,.31,1.92,.46,[0,0,7,2],.116],
 [511,.69,2.36,.25,[0,5,10,15],.085],
 [729,1.004,1.511,.012,[0,12,0,12],.139],
 [312,.39,2.02,.041,[12,9,4,0],.116]
];
const infoNotes={select:[72,79],start:[50,57,62,65,69],level:[69,73,76,81],pick:[74,81,86],win:[62,66,69,74,78,81],lose:[65,62,58,55,50],lock:[53,65],charge:[62,69,76],monster:[38,32],damage:[40],robot:[79,74]};
export function effectSamples(kind,index=0,slot=0){
 const [root,glide,metal,hiss,steps,space]=profiles[index]||profiles[0];
 const cast=kind==='cast',ult=cast&&slot===3,hit=kind==='hit';
 const notes=infoNotes[kind]||steps;
 const length=ult?1.8:hit?.46:cast?1.08:kind==='select'?.19:kind==='damage'?.21:1.19;
 const wave=new Float32Array(Math.round(SR*length));
 let rng=19397+index*421+slot*31;
 const noise=()=>{rng=1664525*rng+1013904223>>>0;return rng/2147483648-1};
 function pulse(delay,hz,end,duration,amp,ratio=2,grit=0,att=.003){
  const offset=Math.floor(delay*SR),span=Math.min(wave.length-offset,Math.round(duration*SR));
  let phase=0,low=0;
  for(let k=0;k<span;k++){
   const t=k/SR,u=k/span,env=Math.min(1,t/att)*(1-u)**2.6;
   const f=end+(hz-end)*(1-u)**3;
   phase+=TAU*Math.min(8800,f)/SR;
   const rand=noise();low+=.32*(rand-low);
   wave[k+offset]+=amp*env*(.67*sin(phase+.5*grit*sin(phase*2))+.21*sin(phase*ratio)+grit*(low+(rand-low)*.48));
  }
 }
 if(hit||cast){
  const freq=root*(hit?1.08:[1,.76,1.21,.88][slot]);
  const count=hit?2:ult?8:3+slot;
  for(let n=0;n<count;n++){
   const f=freq*2**(steps[n%4]/12)*(n>=4?1.5:1);
   const delay=n*space*(ult?1.34:hit?.65:1);
   const swell=slot===1&&cast;
   pulse(delay,f,swell?f*1.28:f*glide,hit?.17+space:ult?.77:swell?.72:.38,(hit?.43:.32)/(1+n*.11),metal,hiss,swell?.036:.002);
   if(index===1||index===3)pulse(delay+.016,f*1.7,f*.21,.068,.22,metal,hiss+.23);
   if(index===11)pulse(delay+.15,f,f*.984,.26,.18,1.01,.03,.012)
  }
  if(hit)pulse(.055,123+index*4,52,.16,.26,1.51,hiss);
  else{
   pulse(.032,125+index*3,40+slot*4,ult?.86:.48,.38,1.56,hiss);
   if(slot===2)pulse(.06,freq*.31,freq*1.55,.39,.24,2.1,.18,.034);
   if(ult){
    pulse(.27,181,39,.87,.56,1.51,.42);pulse(.46,freq*.75,freq*1.5,.85,.17,metal,.03,.067);
    for(let j=0;j<5;j++)pulse(.56+j*.107,freq*(1+j*.28),freq*1.12,.61,.104,metal,hiss*.7)
   }
  }
 }else{
  const heavy=['damage','monster'].includes(kind);
  notes.forEach((n,j)=>pulse(j*(kind==='select'?.044:.092),note(n),note(n)*(heavy?.52:1),kind==='select'?.124:heavy?.23:.49,heavy?.5:.28,heavy?1.62:2.008,heavy?.64:.016));
 }
 const lag=Math.floor(SR*(index===11?.153:.096));
 for(let i=0;i<wave.length;i++){
  const v=wave[i]+(i>=lag?wave[i-lag]*(hit?.12:.205):0);
  wave[i]=Math.tanh(v*1.3)*Math.min(1,(wave.length-i)/330);
 }
 return wave
}
export class ArenaAudio{
 constructor(music=34,effects=74,muted=false){
  this.music=music;this.effects=effects;this.muted=muted;this.scene='lobby';
  this.buffers=new Map();this.channel=null;this.waiting=null;this.hidden=false;this.duck=false;
 }
 unlock(){
  try{
   if(!this.ctx){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    const ctx=this.ctx=new Context(),master=ctx.createDynamicsCompressor();
    master.threshold.value=-10;master.ratio.value=6;master.connect(ctx.destination);
    this.bus=ctx.createGain();this.fx=ctx.createGain();
    this.bus.connect(master);this.fx.connect(master);this.sync();
   }
   if(!this.hidden&&this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
   this.load();
  }catch{}
 }
 sync(){
  if(!this.ctx)return;
  const mute=this.muted||this.hidden,now=this.ctx.currentTime;
  const music=mute?0:this.music/100*(this.duck?.27:.72);
  this.bus.gain.setTargetAtTime(music,now,.032);
  this.fx.gain.setTargetAtTime(mute?0:this.effects/100*.9,now,.02);
  this.load()
 }
 change(scene){
  if(this.scene!==scene){
   this.scene=scene;this.waiting=null;
   if(this.channel){
    const {node,fader}=this.channel,now=this.ctx.currentTime;
    fader.gain.setTargetAtTime(0,now,.10);node.stop(now+.55);this.channel=null;
   }
  }
  this.load()
 }
 async load(){
  const ctx=this.ctx,scene=this.scene;
  if(!ctx||this.channel||this.waiting||this.muted||this.hidden||!this.music)return;
  const ticket=this.waiting={};
  try{
   const data=globalThis.ARENA_DATA?.['music_'+scene];
   let bytes;
   if(data){
    const raw=atob(data.slice(data.indexOf(',')+1)),arr=new Uint8Array(raw.length);
    for(let i=0;i<arr.length;i++)arr[i]=raw.charCodeAt(i);
    bytes=arr.buffer;
   }else{
    const response=await fetch('./music/'+scene+'.mp3');
    if(!response.ok)throw Error('Music fetch failed');
    bytes=await response.arrayBuffer()
   }
   if(ticket!==this.waiting)return;
   const buffer=await ctx.decodeAudioData(bytes);
   if(ticket!==this.waiting)return;
   const node=ctx.createBufferSource(),fader=ctx.createGain();
   node.buffer=buffer;node.loop=true;node.connect(fader);fader.connect(this.bus);
   fader.gain.value=0;fader.gain.linearRampToValueAtTime(1,ctx.currentTime+.58);
   node.start();this.channel={node,fader};this.failed=false
  }catch{
   if(this.waiting===ticket)this.failed=true;
  }finally{if(this.waiting===ticket)this.waiting=null}
 }
 visibility(hidden){
  this.hidden=hidden;this.sync();
  if(!this.ctx)return;
  if(hidden)this.ctx.suspend().catch(()=>{});
  else this.ctx.resume().catch(()=>{});
 }
 gate(field,seconds){
  this.endGate(false);
  const ctx=this.ctx;if(!ctx||this.hidden||this.muted||!this.effects)return;
  const key='portal-'+field+'-'+seconds;
  let buf=this.buffers.get(key);
  if(!buf){
   const samples=gateSamples(field,seconds);buf=ctx.createBuffer(1,samples.length,SR);
   buf.getChannelData(0).set(samples);this.buffers.set(key,buf)
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  gain.gain.value=.64;src.buffer=buf;src.connect(gain);gain.connect(this.fx);src.start();
  this.currentGate={src,gain}
 }
 endGate(success=false){
  if(!this.currentGate)return;
  const {src,gain}=this.currentGate,t=this.ctx.currentTime;
  this.currentGate=null;gain.gain.setTargetAtTime(0,t,.012);
  try{src.stop(t+.055)}catch{}
  if(success)this.play('pick','newton',0,.45)
 }
 play(kind,id='newton',slot=0,volume=1,pan=0,mod=''){
  const ctx=this.ctx;if(!ctx||this.hidden||this.muted||!this.effects)return;
  const i=['cast','hit'].includes(kind)?(HEROES.find(h=>h.id===id)?.theme??0):0;
  const key=kind+'-'+i+'-'+slot;
  let buf=this.buffers.get(key);
  if(!buf){
   const a=effectSamples(kind,i,slot);
   buf=ctx.createBuffer(1,a.length,SR);buf.getChannelData(0).set(a);this.buffers.set(key,buf);
  }
  const node=ctx.createBufferSource(),mix=ctx.createGain();
  node.buffer=buf;
  if(slot===1&&mod&&node.playbackRate){
   const pitch=[...mod].reduce((h,c)=>(h*31+c.charCodeAt(0))%17,0);
   node.playbackRate.value=.82+pitch*.024;
  }
  mix.gain.value=volume;node.connect(mix);
  if(pan&&ctx.createStereoPanner){
   const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));mix.connect(p);p.connect(this.fx);
  }else mix.connect(this.fx);
  node.start()
 }
}
// Procedural sound effects. Duration follows the current map's recall rule.
// The noise field is deterministic so clients and the training preview share a timbre.
export function gateSamples(subject,seconds){
 const count=Math.ceil(SR*seconds),out=new Float32Array(count);
 let seed=83271,low=0,mid=0,ph=0;
 for(let j=0;j<count;j++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const t=j/SR,k=t/seconds,n=seed/2147483648-1;
  low+=.028*(n-low);mid+=.26*(n-mid);
  const amp=Math.min(1,t*12,(seconds-t)*20)*(.44+.56*k);
  let val;
  if(subject==='물리학'){
   ph+=TAU*(227-149*k+19*sin(k*18))/SR;
   val=.18*sin(ph+2.4*sin(ph*.52))+.17*low+.13*sin(ph*2.02)*(1-k)
  }else if(subject==='화학'){
   const idx=Math.floor(t*7.1),v=t*7.1-idx;
   val=.55*(mid-low)*(.6+.4*sin(t*15))+.43*Math.exp(-5*v)*sin(v*(470+80*sin(idx*3.3)+v*270))
  }else if(subject==='생명과학'){
   ph+=TAU*(440+255*sin(k*9)+260*k+24*sin(t*28))/SR;
   val=.14*sin(ph)*(.64+.36*sin(k*38))+.29*mid*(.55+.45*sin(k*45))+.15*low
  }else{
   const v=t*4.2%1;ph+=TAU*(64+12*sin(k*11)+24*k)/SR;
   val=.19*sin(ph)+.92*low+.22*(mid-low)*Math.exp(-8*v)+.27*sin(83*v-36*v*v)*Math.exp(-5*v)
  }
  out[j]=Math.tanh(val*amp)
 }
 return out
}

