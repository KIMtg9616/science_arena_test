// Each score in performances.js keeps its own geometry. This sheet directs the
// moving material, flow of particles and depth around those shapes. Across each
// row the keys are Q, basic W, E, R and then the five purchased W alternatives.
const cues={
 newton:'apple.fan inertia.wall pull.in well.helix drag.pair impulse.split prism.beam reflect.arc sprint.flow',
 tesla:'thunder.fork coil.rise volt.flow storm.rain bolt.beam circuit.orbit polarity.split turbine.helix thunder.rise',
 einstein:'photon.fan clockwork.drift gate.pair warp.in eject.fan refract.beam clock.split conversion.out axis.flow',
 curie:'mist.out lead.fan rays.rise radiation.split cloud.helix eject.beam collect.in crystal.rise scan.wall',
 mendeleev:'react.out metal.orbit bind.pair elements.rise guard.shear blade.arc hydrogen.out lattice.fork lift.rise',
 lavoisier:'torch.fan glass.orbit thermal.helix balance.pair blaze.flow scale.split restore.drift fireball.rise gas.out',
 darwin:'leaf.flow plume.drift thorns.wall canopy.rain grove.in shell.orbit leaf.split current.arc root.fork',
 mendel:'seed.fan blossom.rise sprout.pair garden.helix pair.orbit blossom.split vine.split petals.helix stem.wall',
 pasteur:'germ.fan antibodies.arc culture.in bubbles.wall bio.orbit heat.rise glass.wall ferment.rise micro.in',
 wegener:'clash.split rampart.rise fault.flow rift.out crust.in quake.split ice.flow fossil.pair rampart.fork',
 hutton:'erosion.flow strata.wall rubble.drift cycle.helix wash.fan strata.rise magma.out fissure.wall crust.orbit',
 tharp:'ping.fan surge.wall current.flow trench.rise sonar.out ridge.rise tide.helix abyss.flow ping.pair',
 young:'ripple.out cancel.pair split.beam slits.wall ripple.pair void.split bands.wall disperse.fan reflect.pair',
 faraday:'induct.fork field.orbit magnetic.shear rotor.helix coil.in induct.flow generator.rise dome.wall current.split',
 bohr:'photon.arc levels.rise absorb.in spectrum.wall bands.fan ultraviolet.out absorb.pair levels.flow prism.wall',
 maxwell:'charge.rise shield.wall field.helix waves.pair bolt.fork waves.flow torus.orbit collect.split disperse.wall',
 boyle:'pressure.in vessel.rise vacuum.helix piston.split jet.fan vacuum.in shield.pair gas.rise pressure.out',
 lechatelier:'flask.rise react.pair compress.in equilibrium.split cloud.flow balance.orbit thermal.in compress.wall polarity.flow',
 hodgkin:'diffract.fan lattice.orbit bonds.fork cluster.out diffract.wall crystal.in focus.beam shell.wall refract.fan',
 avogadro:'pair.flow vessel.pair atoms.out gas.orbit bonds.pair glass.split atoms.flow bubbles.orbit cloud.drift',
 schleiden:'veins.flow membrane.wall focus.in tissue.fork membrane.orbit cell.split tissue.wall sprout.rise scan.in',
 ingenhousz:'daylight.beam bubbles.rise shade.wall photosynthesis.fan daylight.in drops.rise shade.split bubbles.in focus.rise',
 mcclintock:'grain.out strand.arc bind.wall helix.flow grain.drift strand.split lock.in gene.fork helix.arc',
 fleming:'micro.fan mold.rise culture.orbit colony.fork spores.orbit serum.pair micro.out membrane.shear mold.fork',
 lehmann:'seismic.beam reflect.shear shadow.arc core.orbit rays.flow pulse.pair refract.arc reflect.split shadow.in',
 lorenz:'convection.rise thermal.split ion.fork butterfly.helix thermal.orbit pulse.out wind.fork turbulence.arc funnel.in',
 kepler:'focus.flow planets.orbit comet.arc sector.fan comet.pair comet.flow planets.pair solar.in systems.wall',
 hess:'sonar.beam ridge.wall trench.in spreading.split rift.split abyss.in lava.rise scan.flow ridge.split',
 hawking:'jets.split horizon.orbit collapse.in evaporate.out void.arc furnace.rise flare.out cone.pair jets.drift',
 galileo:'meteor.flow comet.rise lunar.arc giant.orbit meteor.arc impact.rain planets.fan lunar.pair pendulum.arc',
 rutherford:'nucleus.flow atom.orbit decay.rise foil.fan scatter.split photon.beam detect.arc charge.in decay.wall',
 heisenberg:'matrix.flow panes.split packet.beam spread.pair matrix.pair packet.in diffuse.fan packet.flow detect.wall',
 schrodinger:'swell.flow twin.pair tunnel.beam standing.wall gate.beam standing.pair nodes.split swell.pair ripple.flow',
 feynman:'vertex.split vertex.fork loop.orbit paths.fan ion.beam paths.in eject.fork loop.pair interference.flow',
 dalton:'coin.flow sphere.orbit atoms.rise ratio.split coin.fork sphere.wall ratio.pair pressure.helix bonds.split',
 bunsen:'burner.rise flames.wall red.beam blue.rise spectrum.fan blaze.rise red.out blue.drift fumes.out',
 arrhenius:'polarity.fork conduct.flow heat.arc furnace.fan ions.split conduct.fork flame.arc sprint.fan ions.drift',
 lewis:'valence.orbit donor.pair octet.wall union.split bonds.orbit donor.flow atom.out shell.pair union.beam',
 joliot:'tracks.fork detect.in positron.arc isotope.out decay.out rays.beam tracks.flow tracks.drift nucleus.split',
 hooke:'zoom.in cork.wall spring.split spring.arc impulse.in cork.fork zoom.orbit recoil.out spring.in',
 linnaeus:'leaf.arc petals.wall bloom.split tree.rise vine.flow seed.in foliage.wall petals.out stem.orbit',
 jenner:'quill.flow immunity.rise memory.orbit relief.out quill.arc guard.orbit memory.in restore.rise serum.drift',
 franklin:'fiber.beam helix.rise strandB.helix pattern.pair pattern.wall strand.beam helix.in water.split spiral.orbit',
 margulis:'symbiosis.in energy.rise green.wall symbiosis.orbit energy.flow photosynthesis.rise membrane.pair green.shear cell.fan',
 anning:'fang.fan fossil.orbit marine.arc bones.wall fossil.helix wash.flow marine.in strata.fork rubble.rain',
 moho:'seismic.flow strata.split bend.beam layers.fork seismic.pair reflect.wall bend.arc quake.out pulse.split',
 koppen:'rain.rain sand.drift frost.out climates.wall rain.fan sand.helix sun.rise frost.in ice.wall',
 leavitt:'star.beam variable.rise galaxy.drift beacon.out variable.orbit star.rise variable.beam daylight.out pulse.beam',
 hubble:'galaxy.orbit spiral.fork shift.flow clusters.out flare.beam shift.out galaxy.split axis.beam galaxies.orbit'
};
const slots=['Q','W','E','R','W1','W2','W3','W4','W5'];
export const designs={};
for(const [id,row] of Object.entries(cues)){
 row.split(' ').forEach((cue,n)=>{
  const [material,flow]=cue.split('.');
  const key=id+'/'+slots[n];
  let seed=0;for(let i=0;i<key.length;i++)seed=(seed*31+key.charCodeAt(i))%16381;
  designs[key]={material,flow,seed};
 });
}
const sin=Math.sin,cos=Math.cos,TAU=2*Math.PI;
const sat=x=>x<=0?0:x>=1?1:x,fast=x=>1-(1-sat(x))**3;
const rand=n=>{const q=sin(n*87.42+7.24)*26583.83;return q-Math.floor(q)};
const bright='#fffcde';
const tileIds=['nova','arc','void','fire','tide','ice','gas','crack','vine','root','bloom','cell','quartz','stone','gold','prism','hole','galaxy','meteor','planet','ring','guard','thermal','orb','fault','twister','smoke','wave','shell','leaf','power','dna','apple','steel','copper','lead','torch','red','green','sun','earth','crescent','triangle','clock','coil','beam','snow','gene'];
// Both game builds use the same coordinates, with smaller textures in Lite.
const tiles=Object.fromEntries(tileIds.map((name,i)=>[name,i]));

const flows=['out','in','fall','rise','helix','orbit','fan','fork','pair','split','drift','arc','wall','beam','rain','shear','flow'];
export const motionNames=new Set(flows);
export function detailLevel(options={},crowd=1){
 const p=options.particles??1;
 const n=p<=0?0:p<.4?1:p<.8?2:p<=1?3:4;
 return Math.min(n,crowd>6?1:crowd>3?2:4)
}


// A numeric source is a time-varying field. Other sources use a cutout from
// the material atlas. Each part has its own anchor, size, time and blend.
// The leading part carries the subject in every quality tier.
const layers={
 apple:'apple.drop stone.shock 4.core',inertia:'steel.flank 0.rim',lead:'lead.walls 2.tilt',clockwork:'clock.tick 3.lens orb.dome',strandB:'dna.horizontal 5.tilt',
 impact:'stone.shock 4.core meteor.dive',guard:'guard.walls 0.rim',pull:'void.draw 3.tilt stone.in',well:'3.funnel hole.deep galaxy.spiral',
 drag:'3.draw void.tight',impulse:'1.wave stone.split',prism:'triangle.pivot prism.fan 4.left',reflect:'7.bounce orb.dome',sprint:'7.run 5.wake',
 thunder:'arc.fork 0.surge',coil:'coil.charge arc.tips 0.spool',volt:'arc.dash 5.run',storm:'arc.storm 0.vortex smoke.crown',
 bolt:'arc.slash 0.core',circuit:'ring.spin 0.tilt',polarity:'thermal.twin arc.tips',turbine:'ring.wheel 4.rim',
 photon:'4.beam meteor.volley',gate:'0.gates void.doors',warp:'3.well galaxy.fold 4.deep',
 eject:'4.spit gold.right',refract:'7.bounce 5.twin',clock:'7.mirror orb.pulse',conversion:'nova.convert 1.convert arc.convert',axis:'5.rush 7.cross',
 mist:'gas.billows 2.core',rays:'2.jet arc.tips',radiation:'2.shock gas.blast 4.triad',cloud:'gas.drift 2.rim',collect:'0.draw 5.deep',crystal:'quartz.steps 5.pulse',
 scan:'7.scan 0.wall',react:'1.shock quartz.shards 4.core',metal:'4.tiles gold.tips',bind:'3.chains ring.dome',
 elements:'prism.stairs quartz.steps 4.wake',blade:'copper.slice 1.rim',hydrogen:'torch.hydrogen 6.blast 5.shock',lattice:'3.tiles quartz.crown',lift:'orb.bubbles 3.lift',
 torch:'fire.torch 6.run',glass:'orb.dome 5.tilt',thermal:'thermal.spin 1.twin',convection:'thermal.flow smoke.drift 5.wake',balance:'4.scales thermal.deep gold.tips',
 blaze:'fire.line 6.wake',scale:'7.scales gold.balance',restore:'2.rise vine.twins',fireball:'6.core fire.blast',gas:'smoke.split 5.wave',
 leaf:'leaf.glide vine.wake',plume:'vine.wings 2.dome',thorns:'root.spread vine.walls',canopy:'vine.tree root.ground 2.rise',grove:'leaf.shelter 2.drift',
 shell:'4.dome stone.crown',current:'tide.flow 5.wake',root:'root.grow 2.jet',seed:'leaf.volley 2.run',blossom:'bloom.spiral 2.lift',sprout:'vine.grow orb.dome',
 garden:'root.ground vine.garden bloom.orbit',pair:'orb.twin 4.tips',vine:'vine.twins 2.gates',petals:'bloom.blast 3.rim',stem:'vine.steps 2.tiles',
 germ:'cell.glide gas.wake',antibodies:'5.fork orb.crown',culture:'gas.dome cell.bubbles',bubbles:'orb.cluster 5.wave cell.orbit',
 bio:'cell.dome 2.rim',heat:'6.rise smoke.lift',ferment:'orb.bubbles 4.ground',micro:'cell.swarm 2.draw',
 clash:'stone.clash crack.ground',rampart:'stone.walls 4.wall',fault:'fault.break stone.wake',rift:'crack.spread fault.triad 6.jet',
 crust:'stone.ground crack.in',quake:'fault.split 1.wave',ice:'ice.wall 5.wake',fossil:'shell.twins 4.arc',
 erosion:'wave.sweep stone.wake',strata:'fault.layers stone.rise',rubble:'stone.blizzard smoke.drift',cycle:'stone.orbit crack.wheel tide.arc',
 wash:'tide.sweep 5.wake',magma:'crack.ground fire.jet',fissure:'fault.cut 1.slice',ping:'5.ping 7.scan',surge:'wave.dome 5.wave',
 trench:'5.funnel crack.cut tide.twins',sonar:'5.ping 7.sweep',ridge:'wave.split fault.rise',tide:'tide.arc 5.tilt',abyss:'tide.draw 3.ground',
 ripple:'5.wave 7.tilt',cancel:'7.twin 3.pulse',split:'7.split 5.run',slits:'7.slits 5.twin prism.band',void:'void.close 3.dome',
 bands:'4.bands 7.mirror',disperse:'prism.fan 7.slits',induct:'arc.tips 4.spool',field:'0.field 5.spool',magnetic:'0.loop 7.pair',
 rotor:'0.wheel 4.spool arc.tips',generator:'4.wheel arc.lift',dome:'guard.crown 0.tilt',levels:'5.steps 4.orbit',absorb:'4.in 0.pulse',
 spectrum:'prism.band 3.slits gold.left',ultraviolet:'beam.spit 0.fork',charge:'0.pulse arc.twins',shield:'guard.single 7.scan',
 waves:'7.cross 0.rush thermal.wake',torus:'0.tilt ring.wheel',pressure:'6.clash smoke.core',vessel:'orb.pulse gas.deep',
 vacuum:'5.draw smoke.in',piston:'4.clash smoke.split 7.scan',jet:'7.spit smoke.fan',flask:'gas.lift 3.tilt',compress:'3.clash orb.close',
 equilibrium:'thermal.balance 1.left 5.right',fiber:'beam.fan 3.fork',diffract:'prism.fan 3.fork',bonds:'0.chains 2.tips',cluster:'quartz.crown 3.spool 1.core',
 focus:'4.focus 7.beam',atoms:'orb.swarm 1.shock',veins:'leaf.sweep root.wake',membrane:'cell.shelter 2.wall',
 tissue:'cell.tiles root.spread 2.rim',cell:'cell.split 2.surge',daylight:'gold.sun sun.solar 4.jet',shade:'7.cut leaf.shelter',
 photosynthesis:'leaf.tree gold.sun 2.ground',drops:'orb.rise 5.bubbles',grain:'bloom.shards 4.tiles',strand:'gene.tilt 3.pair',
 helix:'dna.strand 5.loop',lock:'3.close 0.wall',gene:'gene.split 1.slash',mold:'root.grow gas.spiral',colony:'cell.garden root.ground 2.shock',
 spores:'gas.orbit 2.wave',serum:'2.pulse orb.helix',seismic:'7.run 1.ground',shadow:'3.arc 7.tilt',core:'crack.dome 6.deep 4.pulse',
 pulse:'5.twin 4.pulse',ion:'arc.fork 1.tips',butterfly:'thermal.wings 3.loop 4.pair',wind:'7.fan smoke.sweep',turbulence:'3.spiral smoke.arc',
 funnel:'5.funnel tide.draw',planets:'planet.orbit 4.deep',comet:'meteor.glide 4.arc',sector:'planet.sector 4.fan galaxy.tilt',
 solar:'4.draw meteor.in',systems:'planet.stairs 4.orbit',galaxies:'galaxy.gather 3.wheel',spreading:'crack.cut wave.split 6.jet',lava:'6.cut fault.rise',
 jets:'4.jet void.tilt',horizon:'hole.dome 3.tilt',collapse:'void.draw stone.in',evaporate:'hole.evaporate 6.fade 4.blast',
 furnace:'fire.rise 6.pulse',flare:'4.blast 1.spit',cone:'7.cone 3.deep',meteor:'meteor.dive stone.shock',lunar:'crescent.lunar 7.arc',
 giant:'planet.giant 4.orbit',pendulum:'4.swing 7.sweep',nucleus:'4.volley 6.core',atom:'4.core 0.field',decay:'4.pair 2.rise',
 foil:'4.scatter gold.wall 1.rim',scatter:'4.split 1.tips',detect:'0.arc 7.scan',matrix:'2.tiles 5.steps',panes:'3.panes 0.gates',
 packet:'7.beam 0.pulse',spread:'3.fan 7.split 5.in',diffuse:'3.split 7.fan',swell:'5.run 7.pair',twin:'3.twin 5.gates',tunnel:'0.gates 7.beam',
 standing:'7.mirror 2.bands 1.tips',nodes:'3.spool 7.bands',vertex:'4.fork 0.tips',loop:'3.loop 1.tips',paths:'3.arc 7.focus 4.tips',
 interference:'7.draw 3.twin',coin:'4.orbit 7.cut',sphere:'orb.close 0.deep',ratio:'1.pair 4.split orb.tips',
 burner:'torch.torch 0.jet',flames:'green.torch fire.amber torch.blue',red:'red.beam 1.tilt',blue:'torch.lines 7.pair',fumes:'smoke.blast 4.pulse',
 conduct:'arc.run 5.wall',ions:'thermal.split arc.tips',flame:'fire.arc 6.run',valence:'2.orbit 4.core',donor:'5.pair 2.volley',
 octet:'2.dome 0.orbit',union:'1.twin 0.twin 4.core',tracks:'7.fork 3.tips',positron:'1.arc 3.beam',isotope:'2.surge 1.spit arc.twins',
 zoom:'4.lens 5.deep',cork:'4.tiles stone.wall',spring:'7.spool 4.run',recoil:'4.split 7.rush',bloom:'bloom.split 2.pair',
 tree:'vine.tree root.rise 4.tips',foliage:'leaf.crown vine.wall',quill:'gold.glide 4.wake',immunity:'gold.shelter 2.rise',
 memory:'0.dome 4.tilt',relief:'gold.garden 2.shock orb.dome',pattern:'7.cross 3.bands',water:'wave.twins 5.mirror',
 spiral:'galaxy.tight 5.tilt',symbiosis:'cell.dome power.orbit leaf.deep',energy:'power.lift 4.rise',green:'leaf.shelter 2.spool',
 fang:'wave.clash stone.tips',marine:'tide.arc 7.sweep',bones:'stone.layers shell.rise 4.scan',bend:'7.bounce 1.ground',layers:'fault.layers 6.ground 7.cross',
 rain:'wave.rain 5.tilt',sand:'smoke.sweep 4.drift',frost:'snow.spin ice.crown 0.wave',climates:'earth.dome wave.left fire.right',
 sun:'sun.rise 4.tilt',star:'4.pulse 7.beam',variable:'4.pulse 3.rise',galaxy:'galaxy.spin 3.orbit',beacon:'4.pulse galaxy.tilt 7.jet',
 shift:'red.run 0.wake',clusters:'galaxy.split 4.blast meteor.fan'
};
export const materialNames=new Set(Object.keys(layers));
for(const [key,scene] of Object.entries(designs)){
 scene.parts=layers[scene.material].split(' ').map(word=>{
  const [name,action]=word.split('.');
  const film=name.length===1;
  return {film,id:film?Number(name):tiles[name],action};
 });
}

function sprite(ctx,img,cols,rows,i,x,y,w,h,a,opacity,lit=false){
 if(!img?.naturalWidth||!img.naturalHeight||opacity<.009||Math.abs(w)<.5||Math.abs(h)<.5)return;
 const sw=img.naturalWidth/cols,sh=img.naturalHeight/rows;
 ctx.save();
 ctx.globalAlpha*=sat(opacity);
 if(lit)ctx.globalCompositeOperation='lighter';
 ctx.translate(x,y);if(a)ctx.rotate(a);
 if(w<0||h<0){ctx.scale(Math.sign(w),Math.sign(h));w=Math.abs(w);h=Math.abs(h)}
 // Bilinear taps stay inside a transparent gutter, including in Lite.
 ctx.drawImage(img,(i%cols)*sw+1,((i/cols)|0)*sh+1,sw-2,sh-2,-w*.5,-h*.5,w,h);
 ctx.restore()
}
function texture(ctx,atlas,film,id,x,y,w,h,a,opacity,time,fine,lit=false){
 if(!film){sprite(ctx,atlas.matter,8,6,id,x,y,w,h,a,opacity,lit);return}
 // Time is measured from the server event, never from the previous frame.
 const v=(time-Math.floor(time))*8,k=Math.floor(v),blend=v-k;
 const m=atlas.currents;
 if(fine>0){
  sprite(ctx,m,8,8,id*8+k,x,y,w,h,a,opacity*(1-blend*.88),lit);
  sprite(ctx,m,8,8,id*8+((k+1)%8),x,y,w,h,a,opacity*blend,lit)
 }else sprite(ctx,m,8,8,id*8+(Math.round(v)%8),x,y,w,h,a,opacity,lit)
}
function ground(ctx,r,amount,shade=false){
 if(r<=0||amount<.01)return;
 const g=ctx.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,shade?'#020617c9':'#0b09279f');
 g.addColorStop(.48,'#0905228b');g.addColorStop(1,'#01031600');
 const a=ctx.globalAlpha;ctx.globalAlpha*=amount;ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.globalAlpha=a
}
// Intrinsic filaments, independent of the optional particle and bloom settings.
function plasma(c,x,y,X,Y,color,width,p,branches){
 const dx=X-x,dy=Y-y,L=Math.hypot(dx,dy);
 if(L<1)return;
 let px=x,py=y;
 c.beginPath();c.moveTo(x,y);
 for(let i=1;i<=19;i++){
  const u=i/19,z=sin(Math.PI*u)*(.064*sin(i*7.527+p)+.046*sin(i*21.57-p*.54)+.022*sin(70*i+p*2));
  px=x+dx*u-dy*z;py=y+dy*u+dx*z;c.lineTo(px,py);
  if(branches&&i%5===0){
   const j=(i%2===0?-1:1)*(.16+.07*cos(p+i)),a=px+dx*.08+dy*j*.45,b=py+dy*.08-dx*j*.45;
   c.lineTo(a,b);c.lineTo(a-dx*.024,b-dy*.024);c.lineTo(px+dx*.14+dy*j,py+dy*.14-dx*j);c.moveTo(px,py)
  }
 }
 c.strokeStyle=color+'4c';c.lineWidth=width*4.2;c.stroke();
 c.strokeStyle=color;c.lineWidth=width*1.9;c.stroke();
 c.strokeStyle='#fff9ff';c.lineWidth=width*.69;c.stroke()
}
function spark(c,x,y,r,col,angle){
 if(r<.01)return;
 const a=cos(angle),b=sin(angle);
 c.fillStyle=col;c.beginPath();c.moveTo(x+r*a,y+r*b);
 c.lineTo(x-.10*r*b,y+.10*r*a);c.lineTo(x-r*a,y-r*b);c.lineTo(x+.10*r*b,y-.10*r*a);c.fill()
}
function flare(ctx,x,y,r,C,A){
 if(r<.1||A<.005)return;
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#fffcea');g.addColorStop(.14,C+'d9');g.addColorStop(.47,C+'4a');g.addColorStop(1,C+'00');
 const l=ctx.globalAlpha;ctx.globalAlpha*=sat(A);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=l
}
// A point emitter can attract, accelerate, separate and fall. This is also
// used for the exposed contact filament tips, so a slow frame doesn't change
// the number or origin of sparks in the next frame.
function motes(c,flow,seed,t,P,B,level,main){
 if(!level)return;
 const n=[0,7,13,21,32][level]+(main?level*3:0),alpha=c.globalAlpha;
 for(let i=0;i<n;i++){
  const z=seed+i*17,d=rand(z+1),q=rand(z+2),j=d<.5?-1:1,a=q*TAU;
  const u=sat((t-.18*rand(z+4))*(1.02+.42*d)),s=sin(Math.PI*u);if(u<=0||u>=1)continue;
  let k=fast(u*.92),r=(54+56*d)*k,o=a+.17*k,X=r*cos(o),Y=r*sin(o),rot=o,len=2+7*d;
  switch(flow){
   case 'in':r=(1-u)**1.8*(64+57*d);rot=a+u;X=r*cos(rot);Y=r*sin(rot);rot-=.42;break;
   case 'fall':case 'rain':X=(q-.5)*190-30*u;Y=-126+218*u*u;rot=1.74;len+=9*u;break;
   case 'rise':case 'drift':X=158*(q-.5)+15*sin(4*u+a);Y=(flow==='rise'?65:89*d)-181*u;rot=-1.5+.31*sin(a+u*4);len*=.64;break;
   case 'helix':case 'orbit':rot=a+u*5.2;X=(64+30*d)*cos(rot);Y=(flow==='helix'?78-u*142:0)+sin(rot)*(flow==='orbit'?55:24);rot+=1.57;break;
   case 'fan':rot=(a-3.14)*.32;X=172*k*cos(rot)-71;Y=122*k*sin(rot);break;
   case 'fork':rot=Math.floor(q*3)*1.87-.4+.2*d;X=r*cos(rot);Y=r*sin(rot)+7*cos(a+u*6);break;
   case 'split':X=j*(18+95*k);Y=128*(q-.5)*k;rot=j*(q-.5)*.7;break;
   case 'pair':X=sin(6*u+a)*j*38+39*j;Y=(q-.5)*131;rot=0;break;
   case 'arc':X=195*u-97;Y=42-(57+d*73)*4*u*(1-u);rot=Math.atan2((114+d*146)*(2*u-1),98);break;
   case 'wall':X=j*(49+28*q);Y=82-166*u;rot=-1.57;break;
   case 'beam':X=u*210-105;Y=19*(2*q-1);rot=0;len*=2.4;break;
   case 'shear':X=j*(u*170-85);Y=j*(31+q*39)-.21*X;rot=-.21;break;
   case 'flow':X=198*u-99;Y=(q-.5)*90+22*sin(6*u);rot=.53*cos(6*u);break
  }
  c.globalAlpha=alpha*sat(s*2)*(.9-.37*d);
  spark(c,X,Y,len*(.47+.67*s),i%4===0?bright:i%2?B:P,rot);
  if(i%4===0)spark(c,X,Y,len*.55*s,B,rot+1.57)
 }
 c.globalAlpha=alpha
}


// Mass-energy conversion has a short compression phase, a single contact,
// an expanding plasma envelope and then ballistic sparks. Its appearance
// must remain recognisable with both optional particles and bloom switched off.
function conversion(c,atlas,b,level){
 const t=b.t,angle=TAU*t;
 const compression=sat(t/.21),u=sat((t-.145)/.855),e=1-(1-u)**3;
 const shock=fast(u*1.65),burst=sat(u*12)*(1-sat((u-.56)/.44)),fine=level>0?1:0;
 const img=(i,x,y,w,h,a,f,l=false)=>sprite(c,atlas.matter,8,6,tiles[i],x,y,w,h,a,f,l);
 ground(c,121+15*e,.43+.52*burst,true);
 if(t<.26){
  const a=1-sat((t-.155)*10);
  for(let i=0;i<2;i++){
   const dir=i?1:-1,r=69*(1-fast(compression*.74));
   const x=dir*r*cos(angle),y=dir*r*sin(angle)*.66;
   img('meteor',x+dir*r*.38,y-11*(1-compression),dir<0?71:-71,50,angle*.55,.9*a);
   flare(c,x,y,30+14*compression,i?'#b151ff':'#ff9b19',a);
   plasma(c,x,y,-x,-y,i?'#ff9326':'#ac62ff',1.1,dir*angle*3,false)
  }
 }
 if(u>0){
  const size=38+228*shock;
  texture(c,atlas,true,1,0,0,size*1.07,size*.88,-.25+.28*u,.62*burst,u,level);
  // Sparse charged streamers lead the slower and warmer ejecta.
  const arms=level<2?4:6;
  for(let i=0;i<arms;i++){
   const ang=[.03,2.86,4.01,5.36,1.25,2.14][i]+.16*sin(u*4+i);
   const r=(81+38*rand(145+i))*shock;
   const x=r*cos(ang),y=r*sin(ang);
   const a=c.globalAlpha;c.globalAlpha*=sat(burst*(1.04-.32*u));
   plasma(c,7*cos(ang),7*sin(ang),x,y,i%3===0?'#57bfff':'#aa55ff',1.12-u*.52,8*ang+u*12,level>1);
   if(level>=2&&i%2)flare(c,x,y,8,'#be6aff',.78);
   c.globalAlpha=a
  }
  if(fine)img('arc',0,0,155*shock,226*shock,1.1+u*.35,.78*burst);
  img('nova',0,0,(199+35*u)*shock,(199+19*u)*shock,-.35+.28*u,1.13*burst);
  if(level>1)img('nova',0,0,164*e,176*e,1.14-.5*u,.67*burst,true);
  const a=c.globalAlpha,n=level===0?14:22+level*7;
  for(let i=0;i<n;i++){
   const j=rand(i+44),ang=i*2.399+.17*j,q=sat((u-j*.15)*1.22);
   const r=(1-(1-q)**(1.7+j))*(52+73*rand(71+i));
   const x=r*cos(ang),y=r*sin(ang)+52*q*q*j;
   const k=7+11*j;
   c.globalAlpha=a*sat(4*q)*sat(5*(1-q));
   spark(c,x,y,k*(1-q)+2,i%5===0?'#ef80ff':i%4?'#ffa32a':'#fffbd2',ang+q*j*.35);
   if(i%2===0)spark(c,x,y,2+j*3,'#fff7cf',ang+1.57)
  }
  c.globalAlpha=a
 }
 const scale=.16+.68*compression+.35*burst-1.12*u;
 if(scale>.02){
  flare(c,0,0,40*scale,'#ff8c14',.92);
  spark(c,0,0,57*scale,'#fff0b6',-.095);
  spark(c,0,0,23*scale,'#ffffec',1.48);
  texture(c,atlas,true,4,0,0,104*scale,104*scale,angle*.45,.95,t,level,true)
 }
}
function drawPlane(c,atlas,part,t,seed,level,index,ultimate){
 const {action,id,film}=part;
 const s=sin(t*Math.PI),a=t*TAU,d=fast(t*2.65),h=fast(t*3.9)*sat((1-t)*2.3);
 const growth=.66+.34*d,turn=(seed%2?1:-1),tw=turn*(.19+.58*t),phase=rand(seed+index);
 // Foreground geometry is drawn separately. Opacities only govern materials.
 const opacity=h*(index===0?(ultimate?.94:.87):index===1?.63:.54);
 const size=ultimate?1.05:1;
 function put(x=0,y=0,w=175,H=w,r=0,b=1,p=0,add=false){
  texture(c,atlas,film,id,x,y,w*size,H*size,r,opacity*b,phase+t*(index===0?.92:1.33)+p,level,add)
 }
 function duo(fn){fn(-1);fn(1)}
 const travel=166*t-83;
 switch(action){
  case 'drop':put(-6+18*d,-121+126*fast(t*3)-9*sin(Math.PI*sat((t-.24)*3)),108,106,.28*cos(a),.98);break;
  case 'flank':duo(j=>put(j*(33+24*d),-5,j*105,147*d,j*.29,.93));break;
  case 'charge':put(0,0,131+12*sin(a*1.6),132*d,.08*sin(a));break;
  case 'pivot':put(-36,0,71,74,-.05*cos(a));break;
  case 'tick':put(0,0,149,139,-.23*turn*a,1.12);break;
  case 'horizontal':put(0,0,119+12*sin(a),209*d,1.55+.12*sin(a));break;
  case 'solar':put(-41,-58,84+11*s,84+11*s,tw);break;
  case 'gather':for(let i=0;i<3;i++){let r=74-36*s,p=tw+i*2.094;put(r*cos(p),r*sin(p),89,79,tw+i*.65,.91)}break;
  case 'amber':case 'blue':{const j=action==='blue'?1:-1;put(j*54,-12,89,144*d+17*sin(a+j),j*.25,1.34);break}
  case 'lines':duo(j=>put(j*25,-9,49,199*d,.025*j,1));break;
  case 'hydrogen':for(let i=0;i<(level?7:4);i++){const m=i*TAU/(level?7:4)+t*.32;put(41*d*sin(m),-41*d*cos(m),76,115*d,m,.92)}break;
  case 'shock':put(0,0,86+143*d,76+120*d,tw*.24);break;
  case 'core':put(0,0,90+59*s,90+59*s,tw,1);break;
  case 'pulse':put(0,0,128+34*s+13*sin(a*2),128+34*s+13*sin(a*2),tw);break;
  case 'dive':put(-56+55*d,-112+117*d,154,159,1.5,1-sat((t-.35)*2.4));break;
  case 'walls':duo(j=>put(j*(76-22*d),1,102*j,160*growth,.23*j,.98,(j+1)*.25));break;
  case 'wall':put(0,0,158*d,192*growth,.06*cos(a));break;
  case 'rim':put(0,0,220*growth,211*growth,tw*2);break;
  case 'draw':put(0,0,222-121*t,218-126*t,a*turn*.42);break;
  case 'tilt':put(0,0,224*growth,88+23*s,-.28+.24*sin(a));break;
  case 'in':duo(j=>put(j*(93-90*fast(t)),2,96-51*t,102-57*t,tw*j,.97,.5*j));break;
  case 'funnel':put(0,-17+34*t,231-57*t,164-42*t,-.23+tw);put(0,20+15*t,105-26*t,82-34*t,-tw,.7,.55);break;
  case 'deep':put(0,0,128*growth,118*growth,tw*.37,.92);break;
  case 'spiral':put(0,0,196*growth,189*growth,-a*.31,1);break;
  case 'tight':put(0,0,131-72*t,140-63*t,tw*4);break;
  case 'wave':put(0,8,66+182*fast(t*1.55),32+118*fast(t*1.55),0);break;
  case 'split':duo(j=>put(j*(11+66*d),-6*sin(a),j*119,124,tw*j,1,.46*j));break;
  case 'fan':put(3,-1,206*growth,125*d+34,.16*cos(a));break;
  case 'left':case 'right':put((action==='right'?1:-1)*58*d,0,107,154*growth,tw*.2);break;
  case 'bounce':duo(j=>put(37*j,-4+15*cos(a),135,115,.63*j,.93,.34*j));break;
  case 'dome':put(0,-7,169*growth,192*growth,tw*.19);break;
  case 'run':put(40*t-17,0,218*growth,80+32*s,0);break;
  case 'wake':put(67*t-67,0,164,87*growth,.06,.9);break;
  case 'fork':for(let i=-1;i<2;i++)put(32*i,-22,82,166*growth,i*.94+.11*sin(a*2+i),.94,.3*i);break;
  case 'surge':put(0,0,170+32*sin(a*2),150+29*cos(a*2),tw);break;
  case 'spool':for(let i=0;i<3;i++)put(0,-40+42*i+6*sin(a+i),160-16*i,47+17*s,-.08,.83,.27*i);break;
  case 'tips':duo(j=>put(63*j*d,10*sin(a+j),68,93,tw*j,1,.3*j));break;
  case 'dash':put(travel*.34,0,106,213,1.57+.06*sin(3*a));break;
  case 'storm':put(0,-35,198,226*d,.1*cos(a*3));duo(j=>put(j*55*sin(a+j),-30,99,166*d,j*.38,.82));break;
  case 'vortex':put(0,1,235,207,tw*2.5);break;
  case 'crown':for(let i=-1;i<=1;i++)put(51*i*d,-22+22*Math.abs(i),103,164*d,.87*i,.87,.29*i);break;
  case 'slash':put(0,4,136,230,1.09+.08*sin(a*2));break;
  case 'spin':put(0,0,198*growth,194*growth,.47*turn*a);break;
  case 'twin':duo(j=>put(j*(52-20*s),6*j*sin(a),107,139,j*tw,1,.35*j));break;
  case 'wheel':put(0,0,164,158,turn*a*.78);break;
  case 'beam':put(0,0,233*d,75+16*sin(a*2),0);break;
  case 'volley':for(let i=-1;i<=1;i++)put(travel*.63-14*Math.abs(i),i*38*d,93,65,i*.31+.33,.95,.28*i);break;
  case 'lens':put(0,0,190-36*s,108+75*s,-.37+.28*sin(a));break;
  case 'gates':case 'doors':duo(j=>put(j*68*d,0,action==='gates'?62:44,178*growth,.25*j,.91,.3*j));break;
  case 'well':put(0,23*s,218,158-64*s,.19*cos(a));break;
  case 'fold':put(0,9,188-121*s,153+25*s,.27*a);break;
  case 'spit':put(35*d,0,178*d,161*d,tw*.3);break;
  case 'mirror':duo(j=>put(0,32*j*d,191,86,.21*j*sin(a),.99,.49*j));break;
  case 'rush':put(travel*.68,0,150,110,tw*.18);break;
  case 'cross':duo(j=>put(0,0,235*d,94,j*.7,.98,.3*j));break;
  case 'billows':put(0,-27*d,173,163,tw);put(17,0,-132,96,-tw,.51);break;
  case 'jet':put(0,-42*d,120,188*d,tw*.08);break;
  case 'blast':put(0,0,48+168*d,48+168*d,tw*.52);break;
  case 'triad':for(let i=0;i<3;i++){const m=i*TAU/3+tw*.28;put(39*cos(m),39*sin(m),94,135*growth,m+1.57,.97,i*.33)}break;
  case 'drift':put(61*t-36,14-61*t,220,144,.08*sin(a));break;
  case 'steps':for(let i=0;i<3;i++){const k=fast((t-.083*i)*4);put(i*54-54,37-35*i,86*k,114*k,0,1,.27*i)}break;
  case 'scan':put(travel,0,177,129,1.57);break;
  case 'shards':for(let i=0;i<5;i++){const m=i*1.257+tw;put(61*d*cos(m),61*d*sin(m),56,72,m+1.6,.9,phase*i)}break;
  case 'tiles':for(let i=-1;i<2;i++)duo(j=>put(i*54*d,j*27,62,63,0,.86,.1*i+.32*j));break;
  case 'chains':duo(j=>put(9*j,0,206,51,j*(.51+.34*s),.94,.33*j));break;
  case 'stairs':put(-1,-4,221*d,137,-.71);break;
  case 'slice':put(0,1,221,91,turn*a*.94);break;
  case 'bubbles':case 'swarm':for(let i=0;i<(level>1?6:4);i++){
   const k=(i*.278+t)%1,w=(i%2?43:67)*sin(k*Math.PI);
   put(67*cos(i*2.39+k),88-165*k,w,w,.9*k,1,.2*i)
  }break;
  case 'lift':put(0,62-114*t,130,133*growth,tw*.4);break;
  case 'torch':put(7*sin(a),36-69*d,127,170*d+5,.092*sin(a*2));break;
  case 'scales':duo(j=>put(56*j,33*j*sin(a),106,96,tw*.11,.9,.2*j));break;
  case 'line':for(let i=-1;i<=1;i++)put(i*56,-18,94,126*(.82+.16*sin(i+a*2))*d,.16*i,.96,.2*i);break;
  case 'balance':put(0,0,178*growth,148*growth,.59*sin(a));break;
  case 'rise':put(0,38-69*d,168,158*d+4,.06*cos(a));break;
  case 'twins':duo(j=>put(j*(59-24*s),-7,j*119,165*d,.16*j,.96,.24*j));break;
  case 'glide':put(travel*.54,-36*s,127,111,.42*cos(a));break;
  case 'wings':duo(j=>put(j*(51-21*s),-12,j*(91+41*s),155*d,.29*j,.95,j*.48));break;
  case 'spread':put(0,0,229*d,183*d,.13*sin(a));break;
  case 'tree':put(-7,52-67*d,175*d,167*d,-.12+.04*sin(a));break;
  case 'ground':put(0,33,215*growth,105*d,0,.88);break;
  case 'shelter':duo(j=>put(j*37,-15,j*101,154*d,j*.32,.86,j*.3));break;
  case 'flow':put(travel*.57,3,167,130,tw);break;
  case 'grow':put(0,61-69*d,169*d,162*d,.09*cos(a));break;
  case 'garden':for(let i=-1;i<=1;i++){const k=fast((t-.09*Math.abs(i))*4);put(54*i,51-66*k,125*k,(165-43*Math.abs(i))*k,.35*i,.95,.31*i)}break;
  case 'orbit':for(let i=0;i<3;i++){const m=i*2.094+a*.67;put(67*cos(m),45*sin(m),53+11*sin(m),53+11*sin(m),m*.18,.99,i*.26)}break;
  case 'cluster':put(0,0,142*growth);duo(j=>put(j*54,29*cos(a),83*d,82*d,0,.93));break;
  case 'clash':duo(j=>put(j*(96-63*d),0,j*119,144,-.15*j,1,j*.27));break;
  case 'break':put(0,0,215*d,142*growth,.48);break;
  case 'arc':put(21*cos(a),-3,154,149,a*.44,1);break;
  case 'sweep':put(travel*.54,0,165,120,.92*(t-.5));break;
  case 'layers':for(let i=0;i<3;i++)put(0,58-i*45*d,164,72,.28,.77,i*.25);break;
  case 'blizzard':duo(j=>put(j*39,7,142,165,tw*j,.85,.4*j));break;
  case 'cut':put(1,0,231*d,145,.61);break;
  case 'ping':for(let i=0;i<2;i++){const k=(t+i*.5)%1;put(0,1,237*k+21,151*k+13,0,sin(k*Math.PI),k)}break;
  case 'slits':duo(j=>put(7,j*24*d,201,97,j*.17,.95,.5*j));break;
  case 'band':put(0,1,208,109+47*s,.025);break;
  case 'close':put(0,0,218-92*s,196-66*s,-.56*tw);break;
  case 'bands':for(let i=-1;i<=1;i++)put(i*47,0,196*d,66,1.57,.95,.24*i);break;
  case 'field':duo(j=>put(0,2,82,201*growth,(.45+t)*j,.92,j*.33));break;
  case 'loop':put(0,0,203,127,tw);break;
  case 'pair':duo(j=>put(44*j*cos(a*.62),49*j*sin(a*.62),93,91,tw*j,1,.31*j));break;
  case 'single':put(17,-5,151,184*growth,.25*sin(a));break;
  case 'focus':put(37*d,0,114-48*t,111-48*t,tw);break;
  case 'sun':put(13,-42*d,144,177*d,.48);break;
  case 'strand':put(0,-2,118+21*cos(a),214*d,.52*sin(a));break;
  case 'helix':duo(j=>put(j*33*sin(a),-100*t+45,84,88,tw*j,.94,.2*j));break;
  case 'sector':put(79*cos(t*4),48*sin(t*4),67,67,.13);break;
  case 'evaporate':put(0,0,212*(1-t*t),205*(1-t*t),.25*sin(a),sat((.79-t)*7));break;
  case 'fade':put(0,0,223*t,209*t,tw,sat((t-.55)*6)*2);break;
  case 'cone':put(0,0,169,184,.5*cos(a));break;
  case 'lunar':put(5,2,131,132,tw*.09,.99);break;
  case 'giant':put(0,0,132*d,132*d,.1*sin(a));break;
  case 'swing':put(77*cos(a),70-52*cos(a)**2,78,82,tw);break;
  case 'scatter':put(22,0,152*d,180*d,tw*.34);break;
  case 'panes':duo(j=>put(j*36,0,123,173,j*.4*sin(a),.91,.47*j));break;
  case 'rain':put(0,-41+74*d,198,145,-.21);break;
  case 'convert':break;
  default:throw Error('Missing action '+action)
 }
}

// Stage rendering in world coordinates. Terrain shading and principal matter
// occur under the scientific construction. The last pass carries edge sparks.
export function matterPass(c,atlas,scene,b,level,main,glow,front=false){
 const {P,B,t,h}=b;
 const {flow,seed,parts,material}=scene;
 if(t<0||t>=1)return;
 c.save();
 if(front){
  if(material!=='conversion')motes(c,flow,seed,t,P,B,level,main);
  c.restore();return
 }
 if(material==='conversion'){
  conversion(c,atlas,b,level);c.restore();return
 }
 const light=fast(t*4)*sat((1-t)*2.6);
 ground(c,141,.83*light,main);
 if(glow){
  const z=rand(seed)*6.28;
  flare(c,32*cos(z+t*2),27*sin(z+t*2),92,P,.38*light);
  if(level>1)flare(c,-50*cos(z+t*2),-38*sin(z+t*2),83,B,.29*light)
 }
 // Keep the principal texture even with all optional extras disabled.
 for(let i=parts.length-1;i>=0;i--){
  if(i===2&&!level&&!main)continue;
  drawPlane(c,atlas,parts[i],t,seed,level,i,main)
 }
 if(main&&level>0){
  c.globalAlpha*=.82;
  const phase=rand(seed)*TAU;
  for(let j=0;j<2;j++){
   const a=phase+t*2.2+Math.PI*j;
   const sign=j?1:-1;
   const x=cos(a)*84,y=sin(a)*53;
   const l=c.globalAlpha;c.globalAlpha*=h;
   if(glow)flare(c,x,y,20,j?P:B,.72);
   spark(c,x,y,11,j?P:B,a+sign*1.57);
   spark(c,x,y,5,bright,a);
   c.globalAlpha=l
  }
 }
 c.restore()
}
export function projectile(c,atlas,scene,b,level,x,y,angle,F,scale=1){
 if(!scene)return;
 const p=scene.parts[0],P=b.P;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
 const r=31+13*sin(F*Math.PI);
 // Short, continuous filaments behind the head. Their travel is constrained
 // to the actual path, including the reverse leg and a shot that misses.
 const k=Math.min(1,F*5);
 for(let i=-1;i<=1;i++){
  if(!level&&i!==0)continue;
  const w=(i?52:72)*k,z=sin(F*7+i*2)*9;
  c.beginPath();c.moveTo(-w,2*z+i*7);
  c.bezierCurveTo(-w*.7,z*1.9,-w*.4,i*21,0,0);
  c.quadraticCurveTo(-w*.28,i*13,-w,2*z+i*7);c.closePath();
  const g=c.createLinearGradient(-w-1,0,0,0);g.addColorStop(0,P+'00');g.addColorStop(.6,i?P+'8f':P);g.addColorStop(1,'#fffddb');c.fillStyle=g;c.fill()
 }
 if(scene.material==='blade'){
  texture(c,atlas,true,1,0,0,112,108,TAU*F,.89,F,level);
  sprite(c,atlas.matter,8,6,tiles.copper,0,0,109,109,F*TAU*1.9,1.0);
 }else texture(c,atlas,p.film,p.id,0,0,2*r,1.9*r,F*.41,.96,.52*F,level);
 if(level>1)flare(c,-2,0,r*.56,b.B,.8);
 c.restore()
}
export function materialLine(c,x,y,X,Y,C,w,p,level){plasma(c,x,y,X,Y,C,w,p,level>1)}
export function smallLeaf(ctx,atlas,x,y,l,r,w){
 sprite(ctx,atlas.matter,8,6,tiles.leaf,x,y,l*1.23,w*4.16,r+.78,.96)
}

