import {CHIPS,BOOST,initKit,trade,bonuses,PINGS} from './catalog.js';
import {HOME,terrain,home,place,bound,walk,sight,sees,blocked,stopAtWall} from './terrain.js';
import {discoveries} from './discoveries.js';
import {originals,expansion} from './research.js';
/* Science Arena — shared deterministic-style rules (authoritative on the server).
   All combat values are fictional game balancing, not real scientific measurements. */
export const MAX_TIME=480,STEP=.1;
export const MAX_LEVEL=6, ENERGY_CAP=180;
export const RECOVERY=Object.freeze({field:2,base:36,radius:205});
export function recoveryRate(g,p){
 if(!p||p.hp<=0||g.winner!=null)return 0;
 const home=(g.field||fieldById(g.map)).bases[p.team];
 return Math.hypot(home.x-p.x,home.y-p.y)<RECOVERY.radius?RECOVERY.base:RECOVERY.field;
}
function regenerate(g,p,dt){
 // Fractional EN never appears on the wire or counts toward the cost of a cast.
 const amount=(p.remainder||0)+recoveryRate(g,p)*dt;
 const whole=Math.floor(amount+1e-8);
 p.energy=Math.min(ENERGY_CAP,p.energy+whole);
 p.remainder=p.energy===ENERGY_CAP?0:Math.max(0,amount-whole);
}
export const SKILL_RULES=Object.freeze([
 Object.freeze({key:'Q',unlockLevel:2,energyCost:20}),
 Object.freeze({key:'W',unlockLevel:3,energyCost:30}),
 Object.freeze({key:'E',unlockLevel:4,energyCost:40}),
 Object.freeze({key:'R',unlockLevel:6,energyCost:65})
]);
export const ROBOT_REWARD=Object.freeze({killEnergy:25,nearEnergy:12,killXp:35,nearXp:20,radius:330});
export function xpRequired(level){return [0,60,100,150,190,250][level]||0}

const skill=(name,kind,amount,range,cd,desc,radius=115)=>({name,kind,amount,range,cd,desc,radius});
// Preserve the original scientist ids, names and skill slots on every screen.
export const HEROES=[
{id:'newton',name:'뉴턴',en:'NEWTON',field:'물리학',role:'탱커',color:'#65c8ff',mark:'N',hp:1300,atk:65,range:95,speed:154,science:'만유인력과 운동 법칙',skills:[skill('중력 충격','damage',130,165,5,'가까운 적에게 충격 피해'),skill('관성 방벽','shield',260,0,10,'자신에게 보호막'),skill('인력장','pull',115,265,9,'적을 자신 쪽으로 끌어당김'),skill('중력 우물','aoe',240,235,27,'주변 적들에게 범위 피해와 둔화',180)]},
{id:'tesla',name:'테슬라',en:'TESLA',field:'물리학',role:'원거리',color:'#77dfff',mark:'T',hp:840,atk:78,range:260,speed:179,science:'교류 전력 기술과 고주파 전기 실험',skills:[skill('교류 방전','damage',155,340,5,'원거리 전기 피해'),skill('유도 충전','shield',180,0,11,'자신에게 보호막'),skill('전자기 도약','dash',80,265,9,'목표 지점으로 이동하며 근처 적 공격'),skill('공명 폭풍','aoe',235,390,28,'목표 주변에 범위 피해',155)]},
{id:'einstein',name:'아인슈타인',en:'EINSTEIN',field:'물리학',role:'제어',color:'#ae9dff',mark:'E',hp:930,atk:67,range:220,speed:169,science:'특수·일반 상대성 이론',skills:[skill('광자 펄스','damage',132,325,5,'원거리 피해'),skill('시간 지연','slow',70,265,10,'적의 움직임을 느리게 함'),skill('시공간 도약','dash',65,240,10,'위치를 재조정하고 주위 적 공격'),skill('곡률장','aoe',185,350,26,'범위 피해 및 둔화',180)]},
{id:'curie',name:'퀴리',en:'CURIE',field:'화학',role:'원거리',color:'#c8b1ff',mark:'C',hp:850,atk:73,range:250,speed:175,science:'방사능 연구와 폴로늄·라듐 발견',skills:[skill('발광 펄스','damage',160,330,5,'원거리 피해'),skill('차폐막','shield',175,0,10,'자신 보호막'),skill('방출 영역','aoe',115,275,9,'작은 범위 피해',100),skill('방사선 폭발','aoe',265,350,30,'넓은 범위 피해',165)]},
{id:'mendeleev',name:'멘델레예프',en:'MENDELEEV',field:'화학',role:'제어',color:'#f6bc7b',mark:'M',hp:990,atk:65,range:210,speed:166,science:'원소의 주기율표 체계화',skills:[skill('원소 반응','damage',135,290,5,'원거리 피해'),skill('규칙 배열','shield',220,0,10,'자신 보호막'),skill('반응 억제','slow',85,285,9,'적 이동 둔화'),skill('원소 연쇄','aoe',235,300,28,'주변 적들에게 연쇄 피해',175)]},
{id:'lavoisier',name:'라부아지에',en:'LAVOISIER',field:'화학',role:'탱커',color:'#ffb66f',mark:'L',hp:1240,atk:70,range:100,speed:157,science:'질량 보존과 연소 연구',skills:[skill('산화 반응','damage',130,180,5,'가까운 적 공격'),skill('보존 방패','shield',285,0,11,'자신 보호막'),skill('열 교환','heal',160,180,10,'가까운 아군 회복'),skill('균형 반응','teamheal',220,0,28,'주변 아군 회복',260)]},
{id:'darwin',name:'다윈',en:'DARWIN',field:'생명과학',role:'탱커',color:'#8ee7a9',mark:'D',hp:1270,atk:69,range:100,speed:158,science:'자연선택에 의한 진화 이론',skills:[skill('생존 돌진','dash',120,200,6,'돌진하고 근처 적 공격'),skill('적응','shield',240,0,10,'자신 보호막'),skill('생태 교란','slow',90,185,9,'적 이동 둔화'),skill('적응 군집','teamheal',260,0,30,'주변 아군 회복',240)]},
{id:'mendel',name:'멘델',en:'MENDEL',field:'생명과학',role:'치유',color:'#6bdeb4',mark:'M',hp:955,atk:57,range:185,speed:176,science:'완두 실험을 통한 유전 법칙',skills:[skill('완두 파동','damage',125,250,5,'적 피해'),skill('형질 발현','heal',235,290,8,'지정 아군 또는 부상 아군 회복'),skill('유전 보호','shield',210,0,10,'자신 보호막'),skill('생장 군집','teamheal',300,0,29,'주변 아군 대량 회복',310)]},
{id:'pasteur',name:'파스퇴르',en:'PASTEUR',field:'생명과학',role:'치유',color:'#9ae8ce',mark:'P',hp:965,atk:58,range:190,speed:174,science:'미생물 연구와 저온 살균·백신 연구',skills:[skill('미생물 제어','damage',127,270,5,'적에게 피해'),skill('방어 면역','heal',250,300,9,'아군 회복'),skill('격리 영역','slow',65,250,9,'적의 이동 둔화'),skill('집단 보호','teamheal',315,0,30,'주변 아군 회복',310)]},
{id:'wegener',name:'베게너',en:'WEGENER',field:'지구과학',role:'탱커',color:'#f5ce87',mark:'W',hp:1320,atk:65,range:100,speed:151,science:'대륙 이동설',skills:[skill('대륙 충돌','damage',140,165,5,'적에게 근거리 피해'),skill('지각 방벽','shield',280,0,11,'자신 보호막'),skill('단층 이동','dash',100,205,10,'도약해 주변 적 공격'),skill('지각 변동','aoe',250,190,29,'넓은 범위 피해',210)]},
{id:'hutton',name:'허턴',en:'HUTTON',field:'지구과학',role:'제어',color:'#d7aa8a',mark:'H',hp:1050,atk:65,range:200,speed:163,science:'지질 과정과 깊은 시간의 개념',skills:[skill('침식 파동','damage',130,270,5,'적 피해'),skill('퇴적 보호','shield',215,0,10,'자신 보호막'),skill('풍화 지대','slow',90,275,9,'적 움직임 둔화'),skill('지층 순환','aoe',215,320,28,'범위 피해와 둔화',185)]},
{id:'tharp',name:'마리 타프',en:'THARP',field:'지구과학',role:'원거리',color:'#78d7db',mark:'T',hp:870,atk:75,range:260,speed:180,science:'해저 지형 지도 제작과 해령 연구',skills:[skill('해령 탐사','damage',152,340,5,'원거리 피해'),skill('수압 방벽','shield',180,0,10,'자신 보호막'),skill('해류 이동','dash',85,245,9,'위치 이동 및 피해'),skill('해저 파동','aoe',250,390,28,'목표 주변 범위 피해',155)]},
...expansion.map(([id,name,fullName,english,role,hp,atk,range,speed,color,theme,science,note,source,rows],n)=>({
 id,name,fullName,english,role,hp,atk,range,speed,color,theme,science,note,source,portrait:n,
 en:id.toUpperCase(),mark:name[0],field:['물리학','화학','생명과학','지구과학'][Math.floor(n/4)],
 skills:rows.map(([title,kind,amount,distance,cd,principle,radius])=>({
  ...skill(title,kind,amount,distance,cd,({shield:'자신에게 6초간 보호막',heal:'아군 또는 자신의 체력 회복',dash:'목표 지점으로 이동하며 주변 공격',teamheal:'주변 아군의 체력 회복',pull:'적을 끌어당기고 둔화',slow:'대상 피해와 이동 둔화'})[kind],radius),principle
 }))
})),...discoveries
].map((h,idx)=>{
 const [fullName,english,note,principles]=originals[h.id]||[h.fullName,h.english,h.note];
 return {...h,fullName,english,note,theme:h.theme??idx,skills:h.skills.map((s,i)=>{
 const close=h.range<=100;
 const mode=({damage:close?'cone':'line',pull:'enemy',slow:'enemy',aoe:'area',dash:'dash',heal:'ally',shield:'instant',teamheal:'instant'})[s.kind];
 const desc=mode==='line'?'조준선에 처음 닿는 적에게 피해':mode==='cone'?'부채꼴 안의 모든 적에게 피해':s.kind==='heal'?'지정한 아군 또는 자신의 체력 회복':s.kind==='aoe'?'지정 범위에 피해와 둔화':s.desc;
 const tip=({
  young:['직선 파동 피해',null,null,'밝은 간섭 띠에서 피해 30% 증가'],
  faraday:[null,null,null,'주변 회복 · 이동 중이면 15% 추가'],
  bohr:[null,'80·160·240 중 한 단계로 도약',null,'가시광선 4종 · 범위 피해와 둔화'],
  boyle:[null,null,null,'압축할수록 피해 증가 · 최대 40%'],
  lechatelier:[null,null,null,'잃은 체력 비율에 따라 추가 회복'],
  fleming:[null,null,null,'주변 아군 회복 및 둔화 해제'],
  hess:[null,null,null,'범위 피해 · 적을 좌우로 밀어냄']
 })[h.id]?.[i];
 return {...s,...SKILL_RULES[i],mode,desc:s.tip||tip||desc,principle:s.principle||principles[i],width:mode==='line'?31:undefined,arc:mode==='cone'?Math.PI*.48:undefined};
})};});
for(const h of HEROES){
 const profile=CHIPS[h.id];
 h.skills[0].desc+=' · '+bonuses[profile.q];
 h.skills[0].behavior=profile.q;
 h.atkPeriod=['arc','seed','pulse','pair'].includes(profile.shot)?.8:['stone','lens','flame'].includes(profile.shot)?1:.9;
 for(const it of profile.items)it.principle=h.science+'에서 착안한 게임 효과입니다. '+(h.id==='mendeleev'&&it.index===2?'수소와 산소가 섞여 점화되는 상황을 단순화했습니다.':it.desc);
}
export function activeSkills(p){
 const h=heroById(p.hero);
 if(!(p.w>=0))return h.skills;
 const skills=h.skills.slice();skills[1]=CHIPS[h.id].items[p.w]||skills[1];return skills;
}
export const heroById=id=>HEROES.find(h=>h.id===id)||HEROES[0];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const alive=o=>o&&o.hp>0;
const round=n=>Math.round(n*10)/10;
export function teamName(t){return t===0?'청록 연구팀':'주홍 연구팀'}
export const PLAYFIELDS = [
 {id:'bridge',recallSeconds:2,name:'궤도 가속교',title:'ORBITAL BRIDGE',w:2560,h:1440,accent:'#74caff',
  paths:[[[.065,.5],[.26,.5],[.50,.5],[.74,.5],[.935,.5]]],
  pickups:[['heal',.205,.42],['heal',.795,.58],['speed',.36,.58],['speed',.64,.42],['power',.50,.405]],
  camps:[],zone:[.03,.37,.97,.63],hint:'좁은 다리에서 전원이 맞붙습니다. 중립 몬스터가 없습니다.'},
 {id:'grove',recallSeconds:4,name:'청록의 정원',title:'VERDANT GARDEN',w:3200,h:1800,accent:'#80e6af',
  paths:[[[.065,.50],[.15,.37],[.265,.193],[.50,.193],[.735,.193],[.85,.37],[.935,.5]],[[.065,.50],[.15,.63],[.265,.807],[.5,.807],[.735,.807],[.85,.63],[.935,.5]]],
  pickups:[['heal',.19,.47],['heal',.81,.53],['heal',.5,.21],['heal',.5,.79],['speed',.415,.29],['speed',.585,.71],['power',.5,.5]],
  camps:[['shell',.315,.385],['shell',.685,.615]],zone:[.04,.125,.96,.875],hint:'두 갈래 길 사이에서 수정 파수꾼을 처치해 보호막을 얻습니다.'},
 {id:'rift',recallSeconds:6,name:'잿불 협곡',title:'EMBER CALDERA',w:3840,h:2160,accent:'#ffad72',
  paths:[[[.065,.5],[.15,.288],[.318,.149],[.411,.300],[.5,.382],[.589,.30],[.682,.149],[.85,.288],[.935,.5]],[[.065,.50],[.19,.5],[.30,.50],[.50,.5],[.70,.50],[.81,.5],[.935,.50]],[[.065,.5],[.15,.712],[.318,.851],[.411,.70],[.5,.618],[.589,.70],[.682,.851],[.85,.712],[.935,.5]]],
  pickups:[['heal',.17,.5],['heal',.83,.5],['heal',.39,.21],['heal',.61,.79],['heal',.61,.21],['heal',.39,.79],['speed',.33,.43],['speed',.67,.57],['speed',.33,.57],['speed',.67,.43],['power',.5,.27],['power',.5,.73]],
  camps:[['shell',.27,.3],['shell',.73,.7],['drake',.73,.3],['drake',.27,.7]],zone:[.03,.10,.97,.90],hint:'세 공격로를 공략하고 협곡 안쪽의 화염 비룡에게서 공격 강화를 얻습니다.'}
];
for(const m of PLAYFIELDS){
 m.routes=m.paths.map(points=>points.map(([x,y])=>({x:Math.round(x*m.w),y:Math.round(y*m.h)})));
 m.rect=m.zone.map((v,i)=>Math.round(v*(i%2?m.h:m.w)));
 terrain(m);m.bases=[m.routes[0][0],m.routes[0].at(-1)];
}
export const fieldById=id=>PLAYFIELDS.find(m=>m.id===id)||PLAYFIELDS[1];
export const EFFECTS={
 heal:{name:'회복 물약',hint:'최대 체력의 35% 회복',color:'#ff6779',icon:6},
 speed:{name:'질주 물약',hint:'10초간 이동 속도 +35%',color:'#51ffd1',icon:7},
 power:{name:'증폭 물약',hint:'12초간 공격 피해 +25%',color:'#ffbf57',icon:8},
 shell:{name:'수정 파수꾼',hint:'처치 시 보호막 360 · 18초, 85 XP',color:'#c798ff',icon:14},
 drake:{name:'화염 비룡',hint:'처치 시 피해 +25% · 25초, 140 XP',color:'#ff8959',icon:15}
};
function bindPoint(m,x,y){return bound(m,x,y)}
function bindUnit(g,a){Object.assign(a,place(g,a,a.x,a.y))}
function routeOf(g,a){return g.field.routes[a.lane]||g.field.routes[0]}
function mirrored(t,path,i){return path[t?path.length-1-i:i]}
function lanePoint(g,a){
 const path=routeOf(g,a);let index=a.step||1;
 while(index<path.length-1){
  const v=mirrored(a.team,path,index);
  if(dist(a,v)>75&&((a.x-v.x)*(a.team?-1:1)<15))break;
  index++;
 }
 a.step=index;
 return mirrored(a.team,path,index);
}
function baseSpot(g,t,i){
 const b=g.field.bases[t];return {x:b.x+(t?-1:1)*(54+(i%2)*80),y:b.y+(i-1.5)*64};
}
function neutralBeast(m,entry,i){
 const [type,u,v]=entry,tough=type==='drake',x=m.w*u,y=m.h*v,maxHp=tough?1280:780;
 return {id:'beast-'+i,team:2,kind:'beast',type,x,y,hx:x,hy:y,hp:maxHp,maxHp,atk:tough?84:58,range:tough?175:115,speed:tough?123:99,atkCd:0,respawn:0,foe:null};
}
export function makeGame(seats=[],seed=Date.now(),mapId='grove'){
 const field=fieldById(mapId);
 const g={time:0,pings:[],scans:[],pulses:[],field,map:field.id,players:[],structures:[],bots:[],fx:[],events:[],kills:[0,0],winner:null,reason:'',nextWave:.5,nextRobot:0,seq:0,seed,
  pickups:field.pickups.map(([type,x,y],i)=>({id:'pot-'+i,kind:'potion',type,x:Math.round(x*field.w),y:Math.round(y*field.h),ready:0})),
  beasts:field.camps.map((spec,i)=>neutralBeast(field,spec,i))};
 for(let t=0;t<2;t++){
  const list=seats.filter(p=>p.team===t).slice(0,4);
  const roleOrder=['탱커','원거리','제어','치유'];
  while(list.length<4){
   const used=new Set(list.map(p=>p.hero)), want=roleOrder.find(r=>!list.some(p=>heroById(p.hero).role===r))||roleOrder[list.length];
   let options=HEROES.filter(h=>h.role===want&&!used.has(h.id));if(!options.length)options=HEROES.filter(h=>!used.has(h.id));
   const h=options[(t*3+list.length+Math.abs(Math.floor(seed/7**list.length)))%options.length];
   list.push({id:'bot-'+t+'-'+list.length,name:h.name,team:t,hero:h.id,bot:true});
  }
  list.forEach((p,i)=>{
   const h=heroById(p.hero),lane=field.routes.length===3?[1,0,2,1][i]:i%field.routes.length;
   g.players.push({...initKit(),id:p.id,name:p.name,team:t,hero:h.id,bot:!!p.bot,seat:i,lane,step:1,...baseSpot(g,t,i),hp:h.hp,maxHp:h.hp,shield:0,shieldUntil:0,slowUntil:0,speedUntil:0,powerUntil:0,respawn:0,cd:[0,0,0,0],atkCd:0,move:null,target:null,kills:0,deaths:0,level:1,xp:0,energy:0,maxEnergy:ENERGY_CAP,robotKills:0,robotAssists:0,beastKills:0,face:t?-1:1});
  });
  const b=field.bases[t],dir=t?-1:1;
  g.structures.push({id:'core-'+t,kind:'core',team:t,x:b.x+dir*276,y:b.y,hp:2900,maxHp:2900,atkCd:0,range:218,atk:76});
  const positions=field.id==='bridge' ? [.343,.287,.231].map(x=>[x,.50,0]):
    field.id==='grove'?[[.296,.193,0],[.296,.807,1],[.218,.50,2]]:[[.318,.149,0],[.321,.5,1],[.318,.851,2]];
  positions.forEach(([x,y,lane],k)=>{
   const tier=field.id==='bridge'?k:field.id==='grove'&&k===2?1:0,hp=1050+210*tier;
   g.structures.push({id:'tower-'+t+'-'+k,kind:'tower',lane,team:t,tier,x:Math.round(field.w*(t?1-x:x)),y:Math.round(field.h*y),hp,maxHp:hp,atkCd:0,range:215,atk:86});
  });
 }
 notice(g,'적 로봇을 선택해 레벨을 높이세요.  ·  기지에서 에너지 급속 충전');
 return g;
}
function notice(g,text){g.events.push({id:++g.seq,text,t:g.time});if(g.events.length>8)g.events.shift()}
function visual(g,kind,from,to,text='',r=0,extra={}){
 g.fx.push({id:++g.seq,kind,x:Math.round(from.x),y:Math.round(from.y),tx:Math.round(to.x),ty:Math.round(to.y),text,r,t:g.time,team:from.team,source:from.id,hero:from.hero,...extra});if(g.fx.length>110)g.fx.shift()
}
function objects(g){return [...g.players,...g.bots,...g.structures,...g.beasts]}
export function protectedCore(g,q){return (q.kind==='core'||q.tier>0)&&g.structures.some(s=>s.kind==='tower'&&s.team===q.team&&alive(s)&&(q.kind==='core'||s.tier<q.tier))}
export function canShop(g,p){return !!p&&alive(p)&&!p.recall&&(g.lab||dist(p,(g.field||fieldById(g.map)).bases[p.team])<=HOME)}
function enemyHome(g,p){return !g.lab&&p.hero&&dist(p,(g.field||fieldById(g.map)).bases[p.team])<=HOME}
function money(g,p,value){if(p?.hero&&!g.lab){p.rp+=value;p.earned+=value}}
function reveal(p){p.invuln=0;p.veil=0;p.recall=0}
function nameOf(o){return o.hero?heroById(o.hero).name+' · '+o.name:({tower:'방어탑',core:'핵심 결정',robot:'실험 로봇',dummy:'마네킹'})[o.kind]||EFFECTS[o.type]?.name||'환경'}
function push(g,a,pt,force){
 if(!a.hero&&!a.dummy)return;
 const d=dist(a,pt)||1,f=force<0?Math.max(force,-d):force;
 const dst=stopAtWall(g,a,{x:a.x+f*(a.x-pt.x)/d,y:a.y+f*(a.y-pt.y)/d});
 Object.assign(a,place(g,a,dst.x,dst.y))
}
function drink(g,p,i){
 if(!Number.isInteger(i)||!p.bag[i]||p.recall)return false;
 if(i===0){
  if(p.hp>=p.maxHp)return false;
  p.hp=Math.min(p.maxHp,p.hp+Math.round(p.maxHp*.25));
 }else if(i===1){
  if(p.energy>=ENERGY_CAP)return false;
  p.energy=Math.min(ENERGY_CAP,p.energy+54);
 }else if(i===2&&p.swift<=g.time)p.swift=round(g.time+8);
 else return false;
 p.bag[i]--;p.rev++;visual(g,'summon',p,p,['HP 회복','EN 회복','질주'][i],60);return true;
}
function visibleTo(g,a,q){
 if(g.lab||g.sample||!g.field||a.team===q.team||q.kind==='core'||q.kind==='tower'||a.kind==='beast')return true;
 if(!a.hero&&!(q.veil>g.time))return true;
 return sees(g.eyes?.[a.team]||sight(g,a.team),q,g.time)
}
function attackable(g,a,q){
 if(g.lab&&(q?.kind==='core'||q?.kind==='tower'))return false;
 if(!alive(q)||a.team===q.team||protectedCore(g,q)||q.invuln>g.time||enemyHome(g,q))return false;
 if(a.kind==='beast')return !!q.hero;
 if(q.kind==='beast')return !!a.hero;
 return true;
}
function nearest(g,a,range=Infinity,predicate=()=>true){
 let best=null,d=range;
 for(const q of objects(g)){
  if(q===a||!attackable(g,a,q)||q.kind==='beast'&&q.foe!==a.id||!predicate(q))continue;
  const z=dist(a,q);if(z<=d&&visibleTo(g,a,q)){best=q;d=z}
 }
 return best;
}
function target(g,a,id,range=Infinity){
 if(!id)return null;
 const q=objects(g).find(o=>o.id===id);return attackable(g,a,q)&&dist(a,q)<=range&&visibleTo(g,a,q)?q:null;
}
function gain(g,p,n){
 if(!p||!p.hero||p.level>=MAX_LEVEL)return;
 p.xp+=n;
 while(p.level<MAX_LEVEL&&p.xp>=xpRequired(p.level)){
  p.xp-=xpRequired(p.level);p.level++;p.maxHp+=70;if(alive(p))p.hp=Math.min(p.maxHp,p.hp+70);
  const unlocked=SKILL_RULES.find(s=>s.unlockLevel===p.level);
  notice(g,p.name+' Lv.'+p.level+(unlocked?' · '+unlocked.key+' 스킬 해금!':' 레벨 상승!'));
  visual(g,'level',p,p,'Lv.'+p.level+(unlocked?' '+unlocked.key+' 해금':''),46);
 }
 if(p.level===MAX_LEVEL)p.xp=0;
}
// Robot defeat rewards stack with regeneration. Nearby teammates share EN and XP.
function rewardRobot(g,attacker,robot){
 for(const p of g.players){
  if(!alive(p)||p.team!==attacker.team)continue;
  const lastHit=p.id===attacker.id&&!!attacker.hero;
  if(!lastHit&&dist(p,robot)>ROBOT_REWARD.radius)continue;
  const amount=lastHit?ROBOT_REWARD.killEnergy:ROBOT_REWARD.nearEnergy;
  const before=p.energy;
  p.energy=Math.min(ENERGY_CAP,p.energy+amount);
  if(p.energy===ENERGY_CAP)p.remainder=0;
  if(lastHit){p.robotKills++;money(g,p,robot.siege?20:10)}else p.robotAssists++;
  if(p.energy>before)visual(g,'energy',p,p,'+'+(p.energy-before)+' EN');
  gain(g,p,lastHit?ROBOT_REWARD.killXp:ROBOT_REWARD.nearXp);
 }
}
export function skillStatus(g,p,i){
 if(!g||!p||!Number.isInteger(i)||i<0||i>=SKILL_RULES.length)return 'invalid';
 if(g.winner!==null)return 'ended';
 if(!alive(p))return 'dead';
 const rule=SKILL_RULES[i];
 if(p.level<rule.unlockLevel)return 'locked';
 if(p.cd[i]>g.time&&!g.training?.freeCd)return 'cooldown';
 if(p.energy<rule.energyCost&&!g.training?.freeEnergy)return 'energy';
 return 'ready';
}
export function skillFeedback(g,p,i){
 const status=skillStatus(g,p,i),s=SKILL_RULES[i];
 if(status==='locked')return s.key+' 스킬은 Lv.'+s.unlockLevel+'부터 사용할 수 있습니다. 로봇을 처치해 성장하세요.';
 if(status==='energy')return '에너지 부족 · '+s.key+' '+s.energyCost+' EN 필요 (현재 '+p.energy+' EN).';
 if(status==='cooldown')return s.key+' 재사용 대기 '+Math.ceil(p.cd[i]-g.time)+'초.';
 if(status==='dead')return '복귀 후 스킬을 사용할 수 있습니다.';
 if(status==='ended'||status==='invalid')return '현재 스킬을 사용할 수 없습니다.';
 return '스킬 사거리, 조준 대상 또는 회복 가능한 아군을 확인하세요.';
}

function hurt(g,a,q,amt,kind='hit',noRay=false,ability=''){
 if(g.winner!==null||!attackable(g,a,q))return false;
 const vulnerability=g.time>=300&&(q.kind==='tower'||q.kind==='core')?1.5:1;
 if(['hit','robot','tower','claw'].includes(kind)&&blocked(g,a,q))return false;
 const bonus=1+(BOOST[a.gear?.[0]]||0)/100,defense=1-(BOOST[q.gear?.[1]]||0)/100;
 amt=Math.max(1,Math.round(amt*vulnerability*(a.powerUntil>g.time?1.25:1)*bonus*defense*(kind==='hit'&&a.fury>g.time?1.2:1)));
 const absorbed=Math.min(q.shield||0,amt);
 if(absorbed)q.shield-=absorbed;
 const dealt=Math.min(q.hp,amt-absorbed);
 q.hp=Math.max(0,q.hp-dealt);
 if(q.hero){if(q.recall)visual(g,'summon',q,q,'귀환 중단',38);q.recall=0;q.veil=0;q.taken+=dealt;
  if(dealt>0){
   q.log=q.log.filter(r=>g.time-r.t<=12);
   q.log.push({t:g.time,id:a.id,who:nameOf(a),skill:ability||a.casting||'기본 공격',d:Math.round(dealt)});
  }
 }
 if(a.hero)a.damage+=dealt;
 if(g.lab&&q.dummy){
  const t=g.training;
  if(t.first==null)t.first=g.time;
  t.total+=dealt;t.last=dealt;t.hits++;t.lastTime=g.time;
  t.history.unshift([ability||a.casting||'기본 공격',Math.round(dealt)]);t.history.length=Math.min(5,t.history.length);
  if(t.immortal)q.hp=q.maxHp;else if(!q.hp)q.respawn=g.time+2;
 }
 if(q.kind==='beast'){q.foe=a.id;q.lastAggro=g.time}
 if(a.hero)a.face=q.x>=a.x?1:-1;
 visual(g,noRay?'splashHit':kind,a,q,absorbed>=amt?'방어':'−'+Math.round(amt-absorbed),0,{victim:q.id});
 if(q.hp>0||q.dummy)return true;
 for(const unit of g.players)if(unit.target===q.id)unit.target=null;
 visual(g,'defeat',q,q,'',q.hero?72:q.kind==='robot'?30:100);
 if(q.hero){
  q.lastDeath={killer:nameOf(a),rows:q.log};q.log=[];q.streak=0;q.root=q.swift=q.rush=q.fury=q.veil=q.recall=0;
  const helpers=new Set(q.lastDeath.rows.map(r=>r.id));
  if(a.team<2)for(const b of g.players)if(b.team===a.team&&b.id!==a.id&&(helpers.has(b.id)||b.supported?.[a.id]>g.time)){b.assists++;money(g,b,30)}
  q.deaths++;q.respawn=g.time+7;q.move=null;q.target=null;q.shield=0;
  q.speedUntil=q.powerUntil=q.shieldUntil=0;
  if(a.team===0||a.team===1)g.kills[a.team]++;
  if(a.hero){a.kills++;a.streak++;gain(g,a,95);money(g,a,80)}
  notice(g,(a.hero?a.name:a.kind==='beast'?EFFECTS[a.type].name:a.kind==='robot'?'로봇':'방어 시설')+'  ›  '+q.name+' 처치'+(a.streak>=2?' · '+a.streak+'연속 처치!':''));
 }else if(q.kind==='tower'){gain(g,a,65);for(const b of g.players)if(b.team===a.team)money(g,b,60);notice(g,teamName(q.team)+' 방어탑 파괴!')}
 else if(q.kind==='core'){g.winner=a.team;g.reason='상대 연구소 핵심 시설 파괴';notice(g,teamName(a.team)+' 승리!')}
 else if(q.kind==='robot')rewardRobot(g,a,q);
 else if(q.kind==='beast'){
  q.foe=null;q.respawn=g.time+(q.type==='drake'?60:40);
  a.beastKills++;money(g,a,q.type==='drake'?70:35);gain(g,a,q.type==='drake'?140:85);
  if(q.type==='drake')a.powerUntil=Math.max(a.powerUntil,g.time+25);
  else{a.shield=Math.max(360,a.shield);a.shieldUntil=g.time+18}
  visual(g,'boon',a,a,q.type==='drake'?'피해 +25%':'보호막 +360',80,{type:q.type});
  notice(g,a.name+' · '+EFFECTS[q.type].name+' 처치!');
 }
 return true;
}
function heal(g,a,q,amount){if(!alive(q)||q.team!==a.team)return false;const n=Math.min(q.maxHp-q.hp,amount);if(n<=0)return false;q.hp+=n;if(a.hero){a.healed+=n;if(q!==a){a.supported=a.supported||{};a.supported[q.id]=g.time+8}}visual(g,'heal',a,q,'+'+Math.round(n));return true}

function moveToward(g,a,dest,dt,speed){return walk(g,a,dest,dt*speed)}
// Targeting is computed by the same geometry code for the client reticle, offline play
// and the authoritative server. Clients submit coordinates / an id, never a hit list.
export const AIM_NAMES={line:'직선 발사',cone:'부채꼴',area:'범위 지정',dash:'돌진 지점',ally:'아군 지정',enemy:'적 지정',instant:'즉시 시전'};
export function spreadPercent(value){
 return Number.isFinite(value)?clamp(Math.round(value/10)*10,60,100):100;
}
export function areaPower(hero,spread){
 const size=spreadPercent(spread);
 return hero==='boyle'?.4+.6*100/size:1+(100-size)/200;
}
export function castPlan(g,p,i,input={}){
 if(!p||!g||!Number.isInteger(i)||i<0||i>3||!input||typeof input!=='object')return null;
 if(!g.field)g={...g,field:fieldById(g.map)};
 const skill=activeSkills(p)[i],mode=skill.mode,reach=skill.range,behavior=skill.mod||skill.behavior;
 const phase=behavior==='pierce'||p.hero==='schrodinger'&&i===2;
 const plan={mode,reach,spread:100,power:1,radius:0,end:{x:p.x,y:p.y},hits:[],valid:true,reason:''};
 const reject=reason=>Object.assign(plan,{valid:false,reason});
 if(mode==='instant'){
  plan.radius=skill.mod||skill.kind==='teamheal'?skill.radius:58;
  if(skill.mod||skill.kind==='teamheal')plan.allies=g.players.filter(a=>alive(a)&&a.team===p.team&&dist(a,p)<=plan.radius);
  return plan
 }
 const list=objects(g);
 const hasPos=input.x!==undefined||input.y!==undefined;
 const posOK=Number.isFinite(input.x)&&Number.isFinite(input.y)&&Math.abs(input.x)<1e6&&Math.abs(input.y)<1e6;
 if(hasPos&&!posOK)return reject('전장에서 다시 조준하세요.');
 let chosen=input.target?list.find(o=>o.id===input.target):null;
 if(mode==='ally'||mode==='enemy'){
  const ally=mode==='ally';
  if(!chosen||!alive(chosen)||(ally?(!chosen.hero||chosen.team!==p.team):!attackable(g,p,chosen)))
   return reject(ally?'회복할 자신 또는 아군을 선택하세요.':'공격할 적을 선택하세요.');
  plan.end={x:chosen.x,y:chosen.y};plan.mark=chosen;
  if(!ally&&(!visibleTo(g,p,chosen)||blocked(g,p,chosen)))return reject('시야와 장애물을 확인하세요.');
  if(dist(p,chosen)>reach)return reject('사거리 안의 대상을 선택하세요.');
  if(ally&&chosen.hp>=chosen.maxHp)return reject('이미 체력이 가득 찬 아군입니다.');
  plan.hits=[chosen];plan.radius=58;return plan;
 }
 // Explicit id-only casts are used by bots following a target.
 if(!hasPos&&(!chosen||!attackable(g,p,chosen)||dist(p,chosen)>reach))return reject('전장의 위치를 지정하세요.');
 const raw=hasPos?input:chosen;
 const dx=raw.x-p.x,dy=raw.y-p.y,d=Math.hypot(dx,dy);
 if(mode==='line'||mode==='cone'){
  if(d<3)return reject('캐릭터 바깥을 가리켜 방향을 지정하세요.');
  const ux=dx/d,uy=dy/d;
  plan.angle=Math.atan2(dy,dx);plan.halfWidth=skill.width;plan.arc=skill.arc;
  plan.end={x:p.x+ux*reach,y:p.y+uy*reach};
  if(!phase&&mode==='line')plan.end=stopAtWall(g,p,plan.end);
  const ranked=[];
  for(const q of list){
   if(!attackable(g,p,q))continue;
   const vx=q.x-p.x,vy=q.y-p.y,dot=vx*ux+vy*uy,side=Math.abs(vx*uy-vy*ux);
   if(dot<0||Math.hypot(vx,vy)>reach||!phase&&blocked(g,p,q))continue;
   if(behavior==='fork'&&Math.abs(side-.32*dot)<skill.width*.79){ranked.push({q,along:dot});continue}
   if(mode==='line'?side<=skill.width:Math.atan2(side,dot)<=skill.arc/2)
    ranked.push({q,along:dot});
  }
  ranked.sort((a,b)=>a.along-b.along);
  const multi=['return','pierce','fork'].includes(behavior);
  plan.hits=ranked.slice(0,mode==='line'&&!multi?1:ranked.length).map(v=>v.q);
  plan.split=behavior==='fork';
  if(mode==='line'&&plan.hits.length&&!multi){
   const q=plan.hits[0];plan.contact={x:q.x,y:q.y};
  }
  plan.radius=mode==='cone'?reach:skill.width;
  return plan;
 }
 const map=g.field||fieldById(g.map);
 let ratio=d>reach?reach/d:1;
 if(p.hero==='bohr'&&mode==='dash'&&!skill.mod){
  if(d<12)return reject('도약할 방향을 지정하세요.');
  const jump=clamp(Math.round(d/80),1,3)*80;
  ratio=jump/d;
  const next=bindPoint(map,p.x+dx*ratio,p.y+dy*ratio);
  if(Math.abs(dist(p,next)-jump)>.001)return reject('해당 준위로 이동할 수 없습니다. 다른 방향을 선택하세요.');
  plan.step=jump/80;plan.clamped=Math.abs(d-jump)>3;
 }
 let end=bindPoint(map,p.x+dx*ratio,p.y+dy*ratio);
 // A pond can displace a clamped endpoint. Never teleport beyond maximum reach.
 if(dist(p,end)>reach+.001){
  const v=dist(p,end),nearest=bindPoint(map,p.x+(end.x-p.x)*reach/v,p.y+(end.y-p.y)*reach/v);
  if(dist(p,nearest)>reach+.001)return reject('이동할 수 없는 지점입니다.');
  end=nearest;
 }
 plan.end=end;plan.clamped=dist(raw,end)>3;
 if(mode==='dash'){
  if(p.root>g.time)return reject('속박 중에는 이동할 수 없습니다.');
  if(!phase&&!g.sample){
   if(blocked(g,p,end))return reject('장애물을 넘어갈 수 없습니다.');
  }
  if(!g.sample){
   const safe=place(g,p,end.x,end.y);
   if(dist(safe,end)>2)return reject('도착 지점이 막혀 있습니다.');
  }
  if(dist(p,end)<12)return reject('돌진할 지점을 조금 더 멀리 지정하세요.');
  plan.radius=skill.mod?skill.radius:100;
 }else{
  plan.spread=spreadPercent(input.spread);
  plan.radius=Math.round(skill.radius*plan.spread/100);
  plan.power=areaPower(p.hero,plan.spread);
 }
 plan.hits=list.filter(q=>attackable(g,p,q)&&dist(q,end)<=plan.radius);
 return plan;
}
// Modifiers are derived from authoritative positions at the time of casting.
// The same functions are called by the offline engine and the skill laboratory.
export function interference(dx,dy,r){
 const offset=.34*r;
 const difference=Math.hypot(dx+offset,dy)-Math.hypot(dx-offset,dy);
 return Math.cos(Math.PI*difference/(.24*r))**2;
}
const classOf=q=>q.hero?'player':q.kind==='tower'||q.kind==='core'?'building':q.kind;
// Coordinates are normalized by the actual player-selected radius, not the default.
const fraction=(plan,q)=>Math.min(1,dist(q,plan.end)/Math.max(1,plan.radius));
export function impulse(id,plan,q){
 if(!q.hero)return null;
 const d=dist(q,plan.end),r=fraction(plan,q);
 const force=id==='hawking'?-Math.min(d,72):id==='rutherford'?90*(1-r):
   id==='heisenberg'?30+1.5*(100-plan.spread):id==='hubble'?r*100:0;
 if(!force)return null;
 const a=d?Math.atan2(q.y-plan.end.y,q.x-plan.end.x):q.team===1?0:Math.PI;
 return {x:Math.cos(a)*force,y:Math.sin(a)*force};
}
export function effectFactor(id,i,plan,q){
 if(i!==3)return 1;
 if(id==='young')return interference(q.x-plan.end.x,q.y-plan.end.y,plan.radius)>.62?1.30:1;
 if(id==='lechatelier')return 1+.4*(1-q.hp/q.maxHp);
 if(id==='faraday'&&q.walking)return 1.15;
 const r=fraction(plan,q),x=(q.x-plan.end.x)/plan.radius,y=(q.y-plan.end.y)/plan.radius;
 switch(id){
  case 'galileo':return [.23,.44,.66,.87].some(v=>Math.abs(r-v)<.07)?1.18:1;
  case 'schrodinger':return 1+.24*Math.sin(1.5*Math.PI*(x+1))**2;
  case 'feynman':return 1+.22*((1+2*Math.cos(r*2*Math.PI))/3)**2;
  case 'dalton':return 1+.10*clamp(plan.hits.length-1,0,2);
  case 'bunsen':return Math.abs(Math.abs(x)-.34)<.1?1.25:1;
  case 'arrhenius':return 1+.20*Math.exp(2-2/(1-.65*r));
  case 'lewis':return plan.allies?.length>=2?1.18:1;
  case 'hooke':return 1+.25*r;
  case 'linnaeus':return plan.hits.filter(a=>classOf(a)===classOf(q)).length>=2?1.20:1;
  case 'franklin':return Math.abs(Math.abs(x)-Math.abs(y))<.18?1.25:1;
  case 'margulis':return r<=.5?1.20:1;
  case 'moho':return r>=.7?1.22:1;
  case 'leavitt':return 1+.25*r;
 }
 return 1
}
export function cast(g,p,i,input={}){
 if(skillStatus(g,p,i)!=='ready')return false;
 const s=activeSkills(p)[i],plan=castPlan(g,p,i,input);
 if(!plan?.valid)return false;
 const amount=s.amount*(1+.055*(p.level-1))*plan.power;
 const origin={id:p.id,hero:p.hero,team:p.team,x:p.x,y:p.y};
 let used=false;
 // Pay before a possible killing blow so an energy reward cannot overflow first.
 if(!g.training?.freeEnergy)p.energy-=s.energyCost;
 p.casting=s.key+' · '+s.name;
 const mod=s.mod||s.behavior;
 // Preserve the cast's original equipment through delayed hits and changes of W.
 const paint={skill:i,mod,moduleIndex:i===1?p.w:-1,style:s.kind,mode:s.mode,arc:s.arc};
 const after=(time,center,radius,scale,what='echo')=>{
  g.pulses.push({paint,owner:p.id,time:round(g.time+time),center:{x:center.x,y:center.y},radius,amount:amount*scale,what,ability:p.casting,origin:{x:origin.x,y:origin.y}});
 };
 try{
  if(['haste','boost','cloak','ward','charge','cleanse'].includes(mod)){
   if(mod==='haste')p.rush=g.time+4;
   if(mod==='boost')p.fury=g.time+5;
   if(mod==='cloak'){p.target=null;p.veil=g.time+3}
   for(const mate of plan.allies||[]){
    if(mod==='ward'){mate.shield=Math.max(mate.shield,amount);mate.shieldUntil=Math.max(g.time+5,mate.shieldUntil);visual(g,'shield',p,mate,'공유 보호',60)}
    if(mod==='charge')mate.energy=Math.min(ENERGY_CAP,mate.energy+45);
    if(mod==='cleanse'){mate.slowUntil=mate.root=0;heal(g,p,mate,amount)}
   }
   used=true;
  }else if(s.kind==='shield'){
   p.shield=Math.max(p.shield,amount);p.shieldUntil=Math.max(p.shieldUntil,g.time+6);
   visual(g,'shield',p,p,'방벽',65);used=true;
  }else if(s.kind==='heal'){
   used=heal(g,p,plan.hits[0],amount);
  }else if(s.kind==='teamheal'){
   for(const a of plan.allies){
    if(p.hero==='jenner'&&i===3){
     if(a.shield<85||a.shieldUntil<g.time+4)used=true;
     a.shield=Math.max(85,a.shield);a.shieldUntil=Math.max(a.shieldUntil,g.time+4);
     visual(g,'shield',p,a,'예방',61);
    }
    if(p.hero==='fleming'&&a.slowUntil>g.time){a.slowUntil=0;used=true;visual(g,'heal',p,a,'둔화 해제')}
    used=heal(g,p,a,amount*effectFactor(p.hero,i,plan,a))||used;
   }
  }else{
   if(s.kind==='dash'){Object.assign(p,plan.end);p.move=null}
   used=true;
   if(p.hero==='joliot'&&i===3)(g.echoes??=[]).push({paint,owner:p.id,time:round(g.time+1),ability:p.casting,center:{...plan.end},radius:plan.radius,amount:amount*.5});
   if(p.hero==='anning'&&i===3&&plan.hits.length){
    p.shield=Math.max(p.shield,55*Math.min(3,plan.hits.length));p.shieldUntil=Math.max(p.shieldUntil,g.time+5);
    visual(g,'shield',p,p,'화석층',66);
   }
   if(mod==='lob')after(.6,plan.end,plan.radius,1,'lob');
   if(mod==='field')for(const delay of [1,2,3])after(delay,plan.end,plan.radius,1,'field');
   if(mod==='echo')after(.9+(s.mod ? .1 : 0),plan.contact||plan.end,s.mod?plan.radius:58,s.mod ? .75 : .22);
   if(mod==='return')after(.6,plan.end,s.width,1,'return');
   if(mod==='scan')g.scans.push({...plan.end,r:plan.radius+120,until:g.time+5,team:p.team});
   if(mod==='rush')p.rush=g.time+1.6;
   if(plan.hits.length&&mod==='cleanse')p.slowUntil=0;
   if(plan.hits.length&&mod==='charge')p.energy=Math.min(ENERGY_CAP,p.energy+5);
   if(mod==='chain'||mod==='link'){
    const n=mod==='chain'?3:2;
    while(plan.hits.length&&plan.hits.length<n){
     const b=plan.hits[plan.hits.length-1],next=objects(g).filter(v=>attackable(g,p,v)&&!plan.hits.includes(v)&&dist(v,b)<=168&&!blocked(g,b,v)).sort((a,c)=>dist(a,b)-dist(c,b))[0];
     if(!next)break;
     visual(g,'chain',{...p,x:b.x,y:b.y},next,'',0,paint);plan.hits.push(next);
    }
   }
   for(const [ix,a] of plan.hits.entries()){
    if(mod==='lob')continue;
    const factor=mod==='far'||mod==='beam'?1+.25*dist(p,a)/s.range:mod==='burst'&&fraction(plan,a)<.45?1.28:mod==='chain'||mod==='link'?(.67**ix):mod==='pair'?.80:mod==='burn'?.86:1;
    hurt(g,p,a,amount*factor*effectFactor(p.hero,i,plan,a),'skill',s.mode==='area'||s.mode==='dash'||s.mode==='cone');
    if(mod==='pair')after(.3,a,39,.27);
    if(mod==='burn')after(.7,a,64,.32);
    if(mod==='vortex')push(g,a,plan.end,-84);
    if(mod==='repel'||mod==='crush')push(g,a,mod==='crush'?origin:plan.end,mod==='crush'?38:92);
    if(mod==='freeze')a.root=g.time+1.35;
    if(mod==='slow')a.slowUntil=g.time+3;
    if(!alive(a)||!a.hero)continue;
    if(i===3){
     const step=impulse(p.hero,plan,a);
     if(step)Object.assign(a,place(g,a,a.x+step.x,a.y+step.y));
     if(p.hero==='koppen'&&fraction(plan,a)>=.6)a.slowUntil=Math.max(a.slowUntil,g.time+2.9);
    }
    if(p.hero==='hess'&&i===3){
     Object.assign(a,place(g,a,a.x+(a.x>=plan.end.x?70:-70),a.y));
    }
    if(s.kind==='aoe'&&!s.mod)a.slowUntil=Math.max(a.slowUntil,g.time+1.7);
    if(s.kind==='slow'||s.kind==='pull')a.slowUntil=Math.max(a.slowUntil,g.time+3);
    if(s.kind==='pull')moveToward(g,a,p,1,90);
   }
  }
  return used;
 }finally{
  if(used){
   p.invuln=0;p.recall=0;if(mod!=='cloak')p.veil=0;
   p.cd[i]=g.training?.freeCd?0:round(g.time+s.cd);
   const dest=plan.contact||plan.end;
   if(Math.abs(dest.x-origin.x)>3)p.face=dest.x>origin.x?1:-1;
   visual(g,'cast',origin,dest,'',plan.radius,{...paint,miss:s.mode==='line'&&!plan.hits.length});
  }else if(!g.training?.freeEnergy)p.energy=Math.min(ENERGY_CAP,p.energy+s.energyCost);
  delete p.casting;
 }
}
export function command(g,id,msg){
 if(!g||g.winner!==null||!msg||typeof msg!=='object')return false;
 const p=g.players.find(p=>p.id===id);if(!p||p.bot||!alive(p))return false;
 switch(msg.type){
  case 'trade':return canShop(g,p)&&trade(p,msg.slot,msg.n,msg.rev,g.lab);
  case 'potion':return drink(g,p,msg.i);
  case 'recall':
   if(g.lab||p.recall||home(g,p))return false;
   p.target=null;p.move=null;p.recall=round(g.time+g.field.recallSeconds);p.route=null;p.walking=false;return true;
  case 'ping':
   if(!Number.isInteger(msg.i)||!PINGS[msg.i]||!Number.isFinite(msg.x)||!Number.isFinite(msg.y))return false;
   g.pings.push({team:p.team,by:p.name,i:msg.i,t:g.time,id:++g.seq,x:clamp(msg.x,0,g.field.w),y:clamp(msg.y,0,g.field.h)});
   if(g.pings.length>24)g.pings.shift();return true;
  case 'move': if(!Number.isFinite(msg.x)||!Number.isFinite(msg.y))return false;p.recall=0;p.move=bindPoint(g.field,msg.x,msg.y);p.target=null;return true;
  case 'target': {const q=target(g,p,msg.target);if(!q)return false;p.recall=0;p.target=q.id;p.move=null;return true}
  case 'cast': return cast(g,p,msg.skill,msg);
  case 'stop': p.recall=0;p.move=null;p.target=null;return true;
  default:return false;
 }
}
function spawnWave(g){
 const lanes=g.field.routes.length;
 for(let team=0;team<2;team++)for(let lane=0;lane<lanes;lane++){
  const b=g.field.bases[team],n=lanes===1?3:2;
  for(let j=0;j<n;j++){
   const siege=j===0&&g.time>=180;
   const hp=245+Math.min(120,Math.floor(g.time/55)*18)+(siege?235:0);
   g.bots.push({id:'r'+(++g.nextRobot),kind:'robot',team,lane,siege,step:1,x:b.x+(team?-1:1)*(45+32*j),y:b.y+(lane-(lanes-1)/2)*53+(j-(n-1)/2)*32,hp,maxHp:hp,atk:32+Math.floor(g.time/65)*4,range:94,atkCd:0,speed:126,face:team?-1:1});
  }
 }
}
function pick(g,p){
 for(const it of g.pickups){
  if(it.ready>g.time||dist(p,it)>54)continue;
  let label;
  if(it.type==='heal'){
   if(p.hp>=p.maxHp)continue;
   const n=Math.min(p.maxHp-p.hp,Math.round(p.maxHp*.35));p.hp+=n;label='+'+Math.round(n)+' HP';
  }else if(it.type==='speed'){p.speedUntil=g.time+10;label='질주 +35%'}
  else {p.powerUntil=Math.max(p.powerUntil,g.time+12);label='피해 +25%'}
  it.ready=round(g.time+24);
  visual(g,'boon',p,p,label,76,{type:it.type});
 }
}
function beastStep(g,b,dt){
 if(b.hp<=0){
  if(g.time>=b.respawn){b.hp=b.maxHp;b.x=b.hx;b.y=b.hy;b.foe=null;b.respawn=0;visual(g,'summon',b,b,'',83)}
  return;
 }
 const home={x:b.hx,y:b.hy},p=g.players.find(z=>z.id===b.foe);
 if(!alive(p)||dist(home,p)>460||dist(home,b)>330||g.time-b.lastAggro>9){
  b.foe=null;
  if(dist(b,home)>3)moveToward(g,b,home,dt,180);
  b.hp=Math.min(b.maxHp,b.hp+dt*90);
  return;
 }
 if(dist(b,p)>b.range)moveToward(g,b,p,dt,b.speed);
 if(dist(b,p)<=b.range&&b.atkCd<=g.time){
  hurt(g,b,p,b.atk,'claw');b.atkCd=g.time+1.3;
 }
}
function ai(g,p){
 const h=heroById(p.hero),home=g.field.bases[p.team],towerLeft=g.structures.filter(a=>a.team!==p.team&&a.kind==='tower'&&alive(a));
 if(canShop(g,p)&&!p.pilot){
  const role=h.role,start=role==='탱커'?1:0;
  if(p.level>=3&&p.w<0&&p.rp>=300)trade(p,2,CHIPS[p.hero].fav,p.rev);
  const slot=p.gear[start]<=p.gear[1-start]?start:1-start;
  if(p.gear[slot]<4&&(p.w>=0||!p.gear[start]))trade(p,slot,p.gear[slot]+1,p.rev);
  if(!p.bag[0]&&(p.w>=0||g.time<3))trade(p,3,0,p.rev);
 }
 if(!p.pilot&&p.hp<p.maxHp*.5)drink(g,p,0);
 const ownLane=towerLeft.find(a=>a.lane===p.lane);
 const path=routeOf(g,p),dest=lanePoint(g,p);
 const friend=g.players.some(a=>a.team===p.team&&alive(a)&&a.hp/a.maxHp<.66&&dist(p,a)<280);
 const core=g.time>=180&&!towerLeft.length&&nearest(g,p,435,a=>a.kind==='core');
 const assault=g.time>=180&&nearest(g,p,310,a=>a.kind==='tower');
 const q=core||assault||nearest(g,p,345,a=>a.kind!=='beast'||a.foe===p.id);
 if(friend)for(const i of [3,1,2]){
  const sk=activeSkills(p)[i];
  if(!['heal','teamheal'].includes(sk.kind)||skillStatus(g,p,i)!=='ready')continue;
  const ally=g.players.filter(a=>alive(a)&&a.team===p.team&&a.hp<a.maxHp&&dist(p,a)<=(sk.range||sk.radius)).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
  if(ally&&cast(g,p,i,{target:ally.id}))break;
 }
 if(p.hp/p.maxHp<.65)for(let i=0;i<4;i++)if(['shield','ward','cleanse','cloak'].includes(activeSkills(p)[i].kind)&&skillStatus(g,p,i)==='ready')cast(g,p,i,{});
 if(p.hp/p.maxHp<.35){
  const potion=g.pickups.find(a=>a.type==='heal'&&a.ready<=g.time&&dist(a,p)<350);
  if(potion){p.target=null;p.move={x:potion.x,y:potion.y};return}
  if(p.hp/p.maxHp<.19&&dist(home,p)<480){p.target=null;p.move={...home};p.step=1;return}
 }
 if(q){
  p.target=q.id;p.move=null;
  const r=h.skills[3],d=dist(p,q),reserve=p.level===6&&p.cd[3]<=g.time&&p.energy<r.energyCost&&r.kind==='aoe'&&d<=r.range&&q.hero;
  for(let i of [3,0,2,1]){
   const s=activeSkills(p)[i];
   if(i===1&&['haste','boost','charge'].includes(s.kind)&&skillStatus(g,p,i)==='ready'&&cast(g,p,i))break;
   if(reserve&&i!==3||skillStatus(g,p,i)!=='ready'||d>s.range)continue;
   if(['damage','slow','pull','aoe'].includes(s.kind)){
    if(cast(g,p,i,{target:q.id,x:q.x,y:q.y}))break;
   }else if(s.kind==='dash'&&d>100&&p.hp/p.maxHp>.48&&cast(g,p,i,{x:q.x-(q.x-p.x)/d*58,y:q.y-(q.y-p.y)/d*58}))break;
  }
  return;
 }
 p.target=null;
 if(!ownLane&&towerLeft.length&&p.step>=Math.floor(path.length/2)){
  const tower=towerLeft.sort((a,b)=>dist(p,a)-dist(p,b))[0];p.move={x:tower.x,y:tower.y};
 }else p.move={x:dest.x,y:dest.y};
}
function separate(g){
 const mobile=[...g.players.filter(alive),...g.bots,...g.beasts.filter(alive)];
 for(let i=0;i<mobile.length;i++)for(let j=i+1;j<mobile.length;j++){
  const a=mobile[i],b=mobile[j],min=a.hero&&b.hero?78:a.hero||b.hero?54:34;
  let dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>=min||Math.abs(dy)>=min)continue;
  let d=Math.hypot(dx,dy);if(d>=min)continue;
  if(d<.01){dx=0;dy=(i+j)%2?1:-1;d=1}
  if(a.dummy||b.dummy||a.recall||b.recall)continue;
  const push=Math.min((min-d)*.38,10),x=dx/d*push,y=dy/d*push;
  a.x-=x;a.y-=y;b.x+=x;b.y+=y;
  bindUnit(g,a);bindUnit(g,b);
 }
}
export function tick(g,dt=STEP){
 if(g.winner!==null)return;
 g.time=round(g.time+dt);g.fx=g.fx.filter(f=>g.time-f.t<(f.kind==='cast'?1.85:1.25));
 // Resolve a single after-pulse on the server at the original point, including newcomers.
 if(g.echoes?.length)g.echoes=g.echoes.filter(e=>{
  if(g.time<e.time)return true;
  const source=g.players.find(p=>p.id===e.owner);
  if(source){
   visual(g,'echo',source,e.center,'잔류 신호',e.radius,e.paint);
   for(const q of objects(g))if(attackable(g,source,q)&&dist(q,e.center)<=e.radius)hurt(g,source,q,e.amount,'skill',true,e.ability);
  }
  return false;
 });
 if(g.winner!==null)return;
 g.scans=g.scans.filter(o=>o.until>g.time);g.pings=g.pings.filter(o=>o.t+3.2>g.time);
 if(g.lab)trainStep(g);
 g.eyes=[sight(g,0),sight(g,1)];
 if(g.pulses.length)g.pulses=g.pulses.filter(e=>{
  if(g.time<e.time)return true;
  const a=g.players.find(o=>o.id===e.owner);if(!a)return false;
  const line=e.what==='return',pt=e.center,end=line?e.origin:pt;
  visual(g,line?'return':'echo',{...a,...pt},end,line?'회귀':'',e.radius,e.paint);
  for(const q of objects(g)){
   if(!attackable(g,a,q))continue;
   let x=pt.x,y=pt.y;
   if(line){
    const dx=end.x-x,dy=end.y-y,t=clamp(((q.x-x)*dx+(q.y-y)*dy)/(dx*dx+dy*dy||1),0,1);x+=dx*t;y+=dy*t;
   }
   if(Math.hypot(q.x-x,q.y-y)<=e.radius)hurt(g,a,q,e.amount,'skill',true,e.ability);
  }
  return false;
 });
 if(!g.lab&&g.time>=180&&!g.siege){g.siege=true;notice(g,'공성 로봇 출격 · 방어탑과 핵심 결정에 추가 피해!')}
 if(!g.lab&&g.time>=300&&!g.finale){g.finale=true;notice(g,'최종 공방 · 모든 시설이 받는 피해 50% 증가!')}
 if(g.time>=g.nextWave){spawnWave(g);g.nextWave=round(g.time+11)}
 for(const p of g.players){
  if(!alive(p)){
   p.walking=false;
   if(p.respawn<=g.time){
    p.bought=[0,0,0];p.rev++;p.invuln=round(g.time+2);p.recall=0;
    p.hp=p.maxHp;Object.assign(p,baseSpot(g,p.team,p.seat));p.step=1;p.shield=0;p.slowUntil=0;p.face=p.team?-1:1;
    visual(g,'summon',p,p,'복귀',68);
   }
   continue;
  }
  if(p.shieldUntil<=g.time)p.shield=0;
  const h=heroById(p.hero),home=g.field.bases[p.team];
  regenerate(g,p,dt);
  if(dist(home,p)<RECOVERY.radius){
   const siege=g.time>=180&&g.players.some(a=>a.team!==p.team&&alive(a)&&dist(a,home)<380);
   p.hp=Math.min(p.maxHp,p.hp+dt*(siege?30:125));
  }
  if(p.recall){
   if(p.recall<=g.time){
    visual(g,'departure',p,p,'',92);Object.assign(p,baseSpot(g,p.team,p.seat));
    p.recall=0;p.step=1;p.route=null;visual(g,'arrival',p,p,'귀환',92)
   }
   continue;
  }
  if(p.bot&&Math.round(g.time*10)%4===0)ai(g,p);
  let q=target(g,p,p.target);
  if(p.target&&!q)p.target=null;
  const speed=h.speed*1.22*(p.slowUntil>g.time?.56:1)*Math.max(p.speedUntil>g.time?1.35:1,p.rush>g.time?1.4:1,p.swift>g.time?1.25:1),range=h.range;
  const fromX=p.x,fromY=p.y;
  if(q&&(dist(p,q)>range*.91||blocked(g,p,q)))moveToward(g,p,q,dt,speed);
  else if(p.move&&moveToward(g,p,p.move,dt,speed))p.move=null;
  p.walking=Math.hypot(p.x-fromX,p.y-fromY)>.1;
  pick(g,p);
  // A player order owns basic attacks, even when the target is outside attack range.
  // Only AI may acquire an unrequested target. Skills have independent aim.
  if(q&&dist(p,q)>range)q=null;
  if(!q&&p.bot&&!p.move&&!p.target)q=nearest(g,p,range);
  if(q&&p.atkCd<=g.time&&!blocked(g,p,q)){reveal(p);hurt(g,p,q,h.atk*(1+.08*(p.level-1))*(h.atkPeriod/.9),'hit');p.atkCd=round(g.time+h.atkPeriod)}
 }
 for(const b of g.beasts)if(!b.dummy)beastStep(g,b,dt);
 for(const r of g.bots){
  if(!alive(r)||r.root>g.time)continue;
  const structure=r.siege&&nearest(g,r,325,a=>a.kind==='tower'||a.kind==='core');
  if(structure&&dist(r,structure)>r.range){moveToward(g,r,structure,dt,r.speed);continue}
  const q=structure||nearest(g,r,r.range);
  if(q&&!blocked(g,r,q)){if(r.atkCd<=g.time){hurt(g,r,q,r.atk*(structure?2.5:1),'robot');r.atkCd=round(g.time+1.1)}}
  else{
   const next=nearest(g,r,158,a=>a.hero||a.kind==='robot');
   let dest=next||lanePoint(g,r);
   if(!next&&(r.redirect||dist(r,g.field.bases[1-r.team])<130)){
    r.redirect=true;
    const remaining=nearest(g,r,Infinity,a=>a.kind==='tower');
    if(remaining)dest=remaining;
   }
   moveToward(g,r,dest,dt,r.speed);
  }
 }
 g.bots=g.bots.filter(alive);separate(g);
 for(const s of g.structures){
  if(!alive(s)||s.atkCd>g.time)continue;
  if(g.lab)continue;const q=nearest(g,s,s.range,q=>q.kind==='robot')||nearest(g,s,s.range,q=>!!q.hero);
  if(q){hurt(g,s,q,s.atk,'tower');s.atkCd=round(g.time+1.2)}
 }
 g.eyes=null;
 if(!g.lab&&g.winner===null&&g.time>=MAX_TIME){
  const score=[0,1].map(t=>g.structures.filter(s=>s.team===t).reduce((n,s)=>n+s.hp,0));
  g.winner=score[0]===score[1]?(g.kills[0]===g.kills[1]?-1:g.kills[0]>g.kills[1]?0:1):score[0]>score[1]?0:1;g.reason='시간 종료 · 남은 시설 체력 합계, 동률이면 처치 수';
 }
}
export function snapshot(g){
 const unit=({move,atkCd,step,seat,remainder,route,supported,log,pilot,face,x,y,hp,...rest})=>({...rest,x:Math.round(x),y:Math.round(y),hp:Math.ceil(hp),face});
 return {map:g.map,time:g.time,lab:g.lab,training:g.training?{...g.training}:undefined,
 players:g.players.map(o=>({...unit(o),gear:[...o.gear],bag:[...o.bag],bought:[...o.bought],cd:[...o.cd],shield:Math.round(o.shield)})),structures:g.structures.map(unit),
 pings:g.pings.slice(),scans:g.scans.slice(),
 bots:g.bots.map(o=>({id:o.id,kind:o.kind,team:o.team,siege:o.siege,x:Math.round(o.x),y:Math.round(o.y),hp:Math.ceil(o.hp),maxHp:o.maxHp,face:o.face})),
 beasts:g.beasts.map(unit),pickups:g.pickups.map(o=>({...o})),fx:g.fx.slice(-78),events:g.events.slice(-3),kills:[...g.kills],winner:g.winner,reason:g.reason};
}
// Positions and live commands of unseen opponents never leave the authority.
// The public scoreboard deliberately carries no movement or target information.
export function teamView(g,team,state=snapshot(g)){
 if(g.lab||g.winner!==null)return state;
 const vision=sight(g,team),seen=o=>o.team===team||sees(vision,o,g.time);
 const players=state.players.filter(seen).map(p=>{
  if(p.team===team)return p;
  const {lastDeath,rp,earned,spent,bag,bought,target,...rest}=p;
  return rest;
 });
 const board=state.players.map(p=>({id:p.id,team:p.team,name:p.name,hero:p.hero,bot:p.bot,kills:p.kills,deaths:p.deaths,assists:p.assists,level:p.level,gear:p.gear,w:p.w,robotKills:p.robotKills,beastKills:p.beastKills}));
 const bots=state.bots.filter(seen),beasts=state.beasts.filter(seen);
 const visible=new Set([...players,...bots,...beasts,...state.structures].map(o=>o.id));
 return {...state,players,bots,beasts,board,vision,
  pickups:state.pickups.map(o=>seen(o)?o:{...o,ready:1e9,unknown:true}),
  fx:state.fx.filter(o=>{
   const end={x:o.tx,y:o.ty};
   if(!visible.has(o.source)&&!(o.kind==='defeat'&&sees(vision,o,g.time)))return false;
   if(o.team!==team&&!sees(vision,o,g.time))return false;
   if(!o.victim||visible.has(o.victim))return true;
   return !state.players.some(p=>p.id===o.victim)&&sees(vision,end,g.time);
  }),
  pings:state.pings.filter(o=>o.team===team),scans:state.scans.filter(o=>o.team===team)};
}
export function makePractice(hero,map='grove'){
 const g=makeGame([{id:'me',hero,team:0,name:'연습자'}],5,map),p=g.players[0],x=g.field.w/2,y=g.field.h/2;
 g.lab=true;g.nextWave=Infinity;g.pickups=[];g.players=[p];g.events=[];
 g.training={freeCd:false,freeEnergy:true,immortal:true,armor:0,total:0,hits:0,last:0,first:null,lastTime:0,history:[]};
 Object.assign(p,{x:x-140,y,energy:180,level:6,maxHp:p.maxHp+350,hp:p.hp+350});
 g.beasts=[0,1,2].map((i)=>({id:'dummy-'+i,team:1,dummy:true,kind:'dummy',type:'shell',x:x+62+i*52,y:y+(i===0?0:i===1?100:-100),hp:2500,maxHp:2500,gear:[0,0],respawn:0}));
 return g
}
export function trainSet(g,key,value){
 if(!g.lab)return;
 const p=g.players[0],t=g.training;
 if(key==='level'){p.level=clamp(Math.floor(+value)||1,1,6);p.hp=p.maxHp=heroById(p.hero).hp+70*(p.level-1);p.xp=0}
 if(key==='armor'){t.armor=clamp(Math.floor(+value)||0,0,4);for(const d of g.beasts)d.gear[1]=t.armor}
 if(['freeEnergy','freeCd','immortal'].includes(key))t[key]=!!value;
 if(key==='energy'||t.freeEnergy)p.energy=180;
 if(key==='freeCd'||key==='cooldown')p.cd.fill(0);
 if(key==='reset'){
  Object.assign(t,{total:0,hits:0,last:0,first:null,lastTime:0,history:[]});p.damage=0;p.target=null;p.move=null;p.cd.fill(0);p.energy=180;p.hp=p.maxHp;p.atkCd=p.shield=p.shieldUntil=p.veil=p.swift=p.rush=p.fury=p.powerUntil=p.speedUntil=0;Object.assign(p,{x:g.field.w/2-140,y:g.field.h/2});g.pulses=[];g.echoes=[];g.fx=[];
  for(const [i,d] of g.beasts.entries())Object.assign(d,{x:g.field.w/2+62+i*52,y:g.field.h/2+(i===0?0:i===1?100:-100),hp:d.maxHp,respawn:0,root:0,slowUntil:0});
 }
 if(key==='hurt')p.hp=Math.max(1,p.hp-350);
 if(key==='baseW'){p.w=-1;p.rev++}
}
function trainStep(g){
 const t=g.training,p=g.players[0];
 if(t.freeCd)p.cd.fill(0);
 if(t.freeEnergy)p.energy=180;
 for(const d of g.beasts)if(t.immortal||!d.hp&&d.respawn<=g.time)d.hp=d.maxHp;
}
