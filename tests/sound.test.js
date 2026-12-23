import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaAudio,effectSamples} from '../public/audio.js';
test('All 49 basic and 196 skill sounds have different, finite, non-clipping waveforms',()=>{
 const data=new Set();
 for(let i=0;i<49;i++)for(let j=-1;j<4;j++){
  const a=effectSamples(j<0?'hit':'cast',i,Math.max(j,0));
  let sum=0;for(const v of a){sum+=v*v;if(!Number.isFinite(v)||Math.abs(v)>1)assert.fail('bad wave')}
  assert.ok(sum/a.length>.000025);data.add(sum);
 }
 assert.equal(data.size,245)
});
test('Four original scores are bundled and separately controllable with the effects bus',()=>{
 const sizes=['lobby','grove','bridge','rift'].map(s=>readFileSync(new URL('../public/music/'+s+'.mp3',import.meta.url)).length);
 assert.equal(new Set(sizes).size,4);assert.ok(sizes.every(n=>n>300000));
 const mixer=new ArenaAudio(30,67),parameter=()=>({setTargetAtTime(n){this.value=n}});
 mixer.ctx={currentTime:0};mixer.channel={};mixer.bus={gain:parameter()};mixer.fx={gain:parameter()};
 mixer.sync();const fx=mixer.fx.gain.value;assert.ok(fx>0&&mixer.bus.gain.value>0);
 mixer.music=0;mixer.sync();assert.equal(mixer.bus.gain.value,0);assert.equal(mixer.fx.gain.value,fx);
 mixer.muted=true;mixer.sync();assert.equal(mixer.fx.gain.value,0)
});
