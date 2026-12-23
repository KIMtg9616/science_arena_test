// Optional rebuild of the four bundled, original MP3 files. Requires ffmpeg.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {SR} from '../public/audio.js';
const TAU=Math.PI*2,sin=Math.sin,note=n=>440*2**((n-69)/12);
// 16 bars of arranged music for each scene. Chord, beat, lead and rhythm parts
// wrap across the loop boundary, including note releases and the stereo reflections.
const scores={
 lobby:[84,50,[0,8,3,10,5,8,10,7],[12,19,22,24,19,15,17,19]],
 grove:[108,52,[0,3,8,10,0,5,8,7],[19,24,22,15,17,19,26,24]],
 rift:[130,45,[0,1,5,3,0,8,7,7],[12,13,19,15,12,24,19,17]],
 bridge:[121,48,[0,10,8,3,5,0,10,7],[24,19,26,27,24,22,19,15]]
};
export function musicSamples(scene){
 const [bpm,root,bass,melody]=scores[scene]||scores.lobby;
 const beat=60/bpm,bar=beat*4,size=Math.round(SR*bar*16);
 const L=new Float32Array(size),R=new Float32Array(size);
 const battle=scene!=='lobby',hot=scene==='rift',flight=scene==='bridge';
 let seed=723;
 function part(time,midi,dur,gain,voice,pan=0){
  const from=Math.round(time*SR),n=Math.floor(dur*SR),f=note(midi),speed=TAU*f/SR;
  let a=0,prev=0;
  for(let j=0;j<n;j++){
   const t=j/SR,x=j/n,k=(from+j)%size;
   a+=speed;let y;
   if(voice===0){ // slow bowed pad
    y=(sin(a)+sin(a*1.004)+.28*sin(2*a))*.39*Math.sin(Math.PI*x)**.64;
   }else if(voice===1){ // resonating pluck
    y=(sin(a+.21*sin(3*a))+.28*sin(2.002*a)+.12*sin(4.01*a))*Math.min(1,t*160)*(1-x)**3;
   }else if(voice===2){
    y=(sin(a)+.23*sin(2*a)+.06*sin(3*a))*Math.min(1,t*90)*(1-x)**1.42;
   }else if(voice===3)y=sin(314*t+13*(1-Math.exp(-52*t)))*(1-x)**3;
   else{
    seed=seed*1664525+1013904223>>>0;
    const value=seed/2147483648-1;y=(value-prev)*(1-x)**4;prev=value;
    if(voice===5)y=.67*y+.45*sin(a)*(1-x)**3;
   }
   L[k]+=y*gain*(1-pan);R[k]+=y*gain*(1+pan);
  }
 }
 for(let m=0;m<16;m++){
  const off=m*bar,b=bass[m%8],base=root+b;
  const chord=[base,base+([3,8,10,1].includes(b)||b===7?4:3),base+7];
  chord.forEach((q,j)=>part(off-.11+size/SR,q,bar+.47,.081,0,(j-1)*.28));
  for(const j of (battle?[0,1.5,2,3.5]:[0,2]))part(off+j*beat,base-12,(battle?.85:1.7)*beat,.22,2);
  for(let j=0;j<8;j++){
   if(!hot||j%3!==2)part(off+j*beat/2,chord[[0,2,1,2,0,1,2,1][j]]+12,beat*.92,.071,1,(j%3-1)*.32);
   if(battle&&j%2)part(off+j*beat/2,52,.075,.039,4,j%4===1?.34:-.34)
  }
  const pattern=m%4===3?[0,1.5]:m%2?[0,.75,2.5,3]:[0,1.5,2,3.5];
  pattern.forEach((v,j)=>{
   let pitch=root+melody[(m*3+j+(m>=8?2:0))%8];
   if(j===0)pitch=chord[m%3]+12;
   if(m===15)pitch=root+(j?19:24);
   part(off+v*beat,pitch,beat*(j===0?1.9:1.22),.134,1,j%2?.14:-.18)
  });
  if(battle){
   for(const q of (flight?[0,1,2,3]:hot?[0,.75,2,2.5,3.5]:[0,2.5]))part(off+beat*q,48,.37,.285,3);
   for(const q of [1,3])part(off+beat*q,54,.185,.126,5);
   if(m%4===3)for(let j=0;j<4;j++)part(off+(3+j/4)*beat,55,.13,.059+j*.016,5,.25-j*.15)
  }
 }
 const lag=Math.round(beat*.75*SR),rev=Math.round(.079*SR);
 const result=[new Float32Array(size),new Float32Array(size)];
 for(let i=0;i<size;i++){
  const j=(i+size-lag)%size,k=(i+size-rev)%size;
  result[0][i]=Math.tanh(L[i]+.22*R[j]+.11*R[k]);
  result[1][i]=Math.tanh(R[i]+.22*L[j]+.11*L[k]);
 }
 return result;
}

for(const name of Object.keys(scores)){
 const [l,r]=musicSamples(name);
 const both=new Float32Array(2*l.length);
 for(let i=0;i<l.length;i++){both[2*i]=l[i];both[2*i+1]=r[i]}
 const out=fileURLToPath(new URL('../public/music/'+name+'.mp3',import.meta.url));
 const result=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','f32le','-ar',String(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k',out],{input:Buffer.from(both.buffer)});
 if(result.status)throw Error(result.stderr.toString());
 console.log(name,l.length/SR);
}
