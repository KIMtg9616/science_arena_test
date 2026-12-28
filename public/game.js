import {protectionLeft,protectionTime} from './protection.js';
import {CHIPS,PRICES,RANKS,BOOST,POTIONS,SLOTS,PINGS,motions,offer} from './catalog.js';
import {createRoomChat} from './chat.js';
import {drawModelCard} from './people.js';
import {ArenaAudio} from './audio.js';
import {teamView,canShop,activeSkills,makePractice,trainSet,protectedCore,areaPower,AIM_NAMES,spreadPercent,RECOVERY,recoveryRate,HEROES,PLAYFIELDS,heroById,fieldById,makeGame,command,tick,snapshot,teamName,MAX_LEVEL,MAX_TIME,ENERGY_CAP,SKILL_RULES,ROBOT_REWARD,xpRequired,skillStatus,skillFeedback,EFFECTS} from './engine.js';
import {researchIcon,showRecall,schoolFor,sampleField,sampleShot,prepareShot,showSpellSample,Painter,SPRITES,textureReady,atlasCss,portraitCss,scientistIndex,skillIcon,palette,TEAM} from './art.js';
const $=id=>document.getElementById(id), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scene=new Painter($('arena'),$('mini')), offline=location.protocol==='file:'||!!globalThis.ARENA_DATA;
for(const [key,img] of Object.entries(SPRITES))document.documentElement.style.setProperty('--art-'+key,'url("'+img.src+'")');
document.documentElement.style.setProperty('--backdrop','var(--art-bridge)');
const getStored=(key,def)=>{try{return localStorage.getItem(key)??def}catch{return def}};
const storeSetting=(key,val)=>{try{localStorage.setItem(key,val)}catch{}};
const classes=['전체','물리학','화학','생명과학','지구과학'];
const names=HEROES.map(h=>h.fullName);
const fullNamesEN=HEROES.map(h=>h.english);
const portraitHtml=id=>'<span class="artTile" style="'+portraitCss(id)+'" aria-hidden="true"></span>';
const tileHtml=(name,i,cls='')=>'<span class="artTile '+cls+'" style="'+atlasCss(name,i)+'" aria-hidden="true"></span>';
const skillTile=(id,slot,w=-1,cls='')=>tileHtml(...skillIcon(id,slot,w),cls);
const researchTile=(id,slot,n,extra='')=>tileHtml(...researchIcon(id,slot,n),'relic '+extra);
let pickId='newton',mapId='grove',category='전체',skillPreview=0;
let gameMode='',room=null,meId=null,token='',sock=null,engine=null,loop=null,current=null,retry=0,leaving=false,stopTick=false,ended=false,matchNumber=0;
let lockId=null,focusId=null,hoverPoint=null,ground=null,heroShown='',skillButtons=[],latestEvent=0,latestFx=0,feedbackTimer,eventTimer,tipTimer;
let watching=false,viewer=null,watchRequest=false,heroW=-1,pingMode=-1,latency=null,packet=0,pendingDeal=null,shopCache='',pendingOrder=false;
let boardDown=false,lastFrameAt=0,nextFrameAt=0,fps=0,since=0,frames=0,low=0,errors=0;
const volume=(key,def)=>Math.min(100,Math.max(0,Number(getStored(key,def))||0));
const mix=new ArenaAudio(volume('SA6-music',32),volume('SA6-effects',76),getStored('SA6-mute','no')==='yes');
function setupAudio(){mix.unlock()}
function sound(kind,n=0,id=meNowSafe()){mix.play(kind,id,n)}
function meNowSafe(){return current?.players.find(a=>a.id===meId)?.hero||pickId}
function refreshSound(){
 const quiet=mix.muted||(!mix.effects&&!mix.music);
 for(const k of ['sound','battleSound']){
  const el=$(k);el.classList.toggle('mutedSound',quiet);
  el.title=quiet?'소리 설정 · 음소거 중':'소리 설정';el.setAttribute('aria-label',el.title);
 }
 $('muteAll').textContent=mix.muted?'소리 켜기':'모두 음소거';
 $('muteAll').setAttribute('aria-pressed',String(mix.muted));
 for(const k of ['music','effects']){$(k+'Volume').value=mix[k];$(k+'Value').textContent=mix[k]+'%'}
 mix.sync()
}
function syncScene(){
 mix.duck=!!$('spellDialog').open||!!$('guide').open||!!$('modelDialog').open;
 mix.change(current&&!ended?current.map:'lobby');mix.sync();
}
document.addEventListener('pointerdown',setupAudio,{passive:true});
document.addEventListener('keydown',setupAudio);
$('sound').onclick=$('battleSound').onclick=()=>{
 cancelAim();setupAudio();refreshSound();
 $('soundNote').textContent=!mix.ctx?'이 브라우저에서 오디오를 사용할 수 없습니다.':mix.failed?'음악을 불러올 수 없습니다.':gameMode==='online'?'온라인 대전은 설정 중에도 계속됩니다.':'소리 설정은 이 기기에 저장됩니다.';
 $('audioDialog').showModal()
};
$('muteAll').onclick=()=>{
 mix.muted=!mix.muted;storeSetting('SA6-mute',mix.muted?'yes':'no');refreshSound();sound('select')
};
for(const k of ['music','effects']){
 $(k+'Volume').oninput=e=>{
  mix[k]=Number(e.target.value);storeSetting('SA6-'+k,mix[k]);
  mix.muted=false;storeSetting('SA6-mute','no');refreshSound();
 }
}
$('effectsVolume').onchange=()=>sound('hit');
$('testSound').onclick=()=>sound('cast',0);
$('guide').addEventListener('close',syncScene);
refreshSound();

function uiNotice(s){$('feedback').textContent=s;$('feedback').hidden=!s}
function flash(s,ms=2400){clearTimeout(feedbackTimer);const el=$('battleFeedback');el.textContent=s;el.hidden=!s;feedbackTimer=setTimeout(()=>{el.hidden=true},ms)}
function tell(s){current?flash(s):uiNotice(s)}
function sayStatus(s){$('status').textContent=s;$('status').hidden=!s}
function noticeBanner(s){const el=$('eventText');clearTimeout(eventTimer);el.hidden=!s;el.textContent=s;eventTimer=setTimeout(()=>el.hidden=true,2750)}
function toggleScreen(){try{const ev=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();ev?.catch(()=>tell('이 브라우저에서는 전체 화면을 지원하지 않습니다.'))}catch{tell('이 브라우저에서는 전체 화면을 지원하지 않습니다.')}}
$('fullscreen').onclick=$('battleFull').onclick=toggleScreen;
$('nickname').value=getStored('saNickname',getStored('scienceName','연구원'));
function nickname(){const n=$('nickname').value.trim().slice(0,16)||'연구원';storeSetting('saNickname',n);return n}
function guide(){
 cancelAim();
 $('skillRules').innerHTML=SKILL_RULES.map(s=>'<span><kbd>'+s.key+'</kbd> · Lv.'+s.unlockLevel+' / '+s.energyCost+' EN</span>').join('');
 $('guideItems').innerHTML=Object.entries(EFFECTS).map(([k,a])=>'<div class="guideItem">'+tileHtml(a.icon<9?'props':'units',a.icon)+'<div><strong style="color:'+a.color+'">'+a.name+'</strong><p>'+a.hint+'</p></div></div>').join('');
 $('guide').showModal();syncScene()
}
$('guideBtn').onclick=$('battleHelp').onclick=guide;
for(const b of document.querySelectorAll('.closeDialog'))b.onclick=()=>b.closest('dialog').close();
for(const dlg of document.querySelectorAll('dialog'))dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
function showAbility(i){
 const h=heroById(pickId),a=h.skills[i];skillPreview=i;
 $('principle').textContent=a.principle;
 $('sourceLink').hidden=!h.source;
 if(h.source)$('sourceLink').href=h.source;
 for(const b of $('heroDetail').querySelectorAll('button')){b.classList.toggle('active',Number(b.dataset.preview)===i);b.setAttribute('aria-pressed',String(Number(b.dataset.preview)===i))}
 $('ability').innerHTML='<strong>'+a.key+' · '+a.name+' <em>'+AIM_NAMES[a.mode]+'</em></strong><small>'+a.desc+'</small><span>Lv.'+a.unlockLevel+' 해금  ·  '+a.energyCost+' EN  ·  '+a.cd+'초</span>';
}
let vsSet=null,previewW=-1,demoTime=0,demoAnimation=0,lab=null;
function labSize(n){
 if(!lab)return;
 lab.spread=spreadPercent(lab.spread+n);
 $('labValue').textContent=lab.spread+'%';$('labPower').textContent='피해 '+Math.round(areaPower(pickId,lab.spread)*100)+'%';$('labMinus').disabled=lab.spread<=60;$('labPlus').disabled=lab.spread>=100;
}
function changeLab(manual){
 if(skillPreview!==1||manual)vsSet=null;
 lab={set:sampleField(pickId,skillPreview,mapId,previewW),manual,spread:100,pointer:null,fired:-10,shot:null,scale:1,down:null};
 const s=lab.set.s;
 $('labToggle').disabled=s.mode==='instant';
 $('labToggle').textContent=manual?'자동 시연':'직접 조준';
 $('labToggle').setAttribute('aria-pressed',String(manual));
 $('labControls').hidden=!manual||s.mode!=='area';
 $('labText').textContent=manual?(aimTips[s.mode]+(s.mode==='area'?' · 휠 또는 − / +로 반경 조절':' · 클릭으로 발사')):s.mode==='instant'?'위치 선택 없이 즉시 발동하는 스킬입니다.':'직접 조준을 누르면 이 화면에서 연습할 수 있습니다.';
 const compare=!!vsSet;
 $('spellDialog').classList.toggle('comparing',compare);
 $('rightStage').hidden=$('leftSpell').hidden=!compare;
 $('versus').setAttribute('aria-pressed',String(compare));
 $('versus').textContent=compare?'비교 닫기':'W · R 비교';
 $('labToggle').hidden=compare;
 if(compare){
  $('leftSpell').textContent=(previewW===-1?'기본 W':'교체 W'+(previewW+1))+'  ·  '+s.name;
  $('rightSpell').textContent='궁극기 R  ·  '+vsSet.s.name;
  $('labText').textContent='두 기술을 동시에 시전합니다. 위에서 W를 바꿔 보세요. 소리는 W만 재생됩니다.'
 }
 $('spellCanvas').style.cursor=manual?'crosshair':'default';
 labSize(0);demoTime=performance.now()
}
function previewSpell(i,w=-1){
 previewW=w;
 $('moduleShow').hidden=i!==1;
 const tiles=$('moduleTiles');tiles.hidden=i!==1;
 if(i!==1)tiles.innerHTML='';
 if(i===1){
  $('moduleShow').innerHTML='<option value="-1">기본 W</option>'+CHIPS[pickId].items.map((a,j)=>'<option value="'+j+'">'+a.item+' · '+a.name+'</option>').join('');
  $('moduleShow').value=String(w);
  const choices=[{item:'기본 W',name:heroById(pickId).skills[1].name},...CHIPS[pickId].items];
  tiles.innerHTML=choices.map(({item,name},j)=>'<button data-module="'+(j-1)+'" title="'+esc(item+' · '+name)+'" aria-pressed="'+(w===j-1)+'">'+
   researchTile(pickId,2,j-1)+'<span>'+esc(item)+'</span></button>').join('');
  for(const b of tiles.querySelectorAll('button'))b.onclick=()=>{
   const idx=+b.dataset.module;
   previewSpell(1,idx);tiles.querySelectorAll('button')[idx+1]?.focus({preventScroll:true})
  }
 }
 const h=heroById(pickId),manual=!!lab?.manual&&activeSkills({hero:pickId,w})[i].mode!=='instant';
 showAbility(i);changeLab(manual);
 $('spellInfo').innerHTML=skillTile(pickId,i,-1,'relic')+$('ability').innerHTML;
 if(w>=0){
  const a=lab.set.s;$('spellInfo').innerHTML=researchTile(pickId,2,w)+'<b>W　'+a.name+' · '+AIM_NAMES[a.mode]+'</b><div>'+a.desc+' · 30 EN · '+a.cd+'초</div>';
  $('principle').textContent=a.principle
 }
 $('spellTitle').textContent=h.name+' · 스킬 미리보기';
 for(const b of $('sampleSkills').querySelectorAll('button')){
  const selected=Number(b.dataset.preview)===i;
  b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
  if(+b.dataset.preview===1){b.innerHTML=researchTile(pickId,2,w)+'<span class="key">W</span>';b.title=w<0?h.skills[1].name:CHIPS[pickId].items[w].name;b.setAttribute('aria-label','W · '+b.title)}
 }
 syncScene()
}
function animateSpell(t){
 if(!$('spellDialog').open||!lab)return;
 const now=Math.max(0,(t-demoTime)/1000),cycle=Math.floor(now/3.65);
 if(!lab.manual&&now%3.65>=.74&&lab.sounded!==cycle){lab.sounded=cycle;mix.play('cast',pickId,skillPreview,1,0,lab.set.s.mod)}
 showSpellSample($('spellCanvas'),pickId,skillPreview,mapId,now,lab,graphics);
 if(vsSet)showSpellSample($('versusCanvas'),pickId,3,mapId,now,{set:vsSet},graphics);
 demoAnimation=requestAnimationFrame(animateSpell)
}
$('versus').onclick=()=>{
 vsSet=vsSet?null:sampleField(pickId,3,mapId);
 if(lab)lab.manual=false;
 previewSpell(1,skillPreview===1?previewW:-1)
};
$('moduleShow').onchange=e=>previewSpell(1,Number(e.target.value));
$('labToggle').onclick=()=>changeLab(!lab.manual);
$('labMinus').onclick=()=>labSize(-10);$('labPlus').onclick=()=>labSize(10);
function labPointer(e){
 const canvas=$('spellCanvas'),b=canvas.getBoundingClientRect(),scale=Math.min(b.width/canvas.width,b.height/canvas.height);
 lab.scale=scale;
 const x=(e.clientX-b.left-b.width/2)/scale+canvas.width/2,y=(e.clientY-b.top-b.height/2)/scale+canvas.height/2;
 if(x<0||x>canvas.width||y<0||y>canvas.height)return null;
 return lab.pointer={x,y};
}
function fireSample(e){
 if(!lab?.manual||!labPointer(e))return;
 const shot=sampleShot(lab.set,lab.pointer,lab.spread,lab.scale);
 if(!shot.plan.valid){$('labText').textContent=shot.plan.reason;return}
 lab.shot=shot;lab.fired=(performance.now()-demoTime)/1000;
 const heal=lab.set.s.mode==='ally';
 $('labText').textContent=(heal?'회복 성공':shot.plan.hits.length?'적중 '+shot.plan.hits.length+'명':'빗나감')+(lab.set.s.mode==='area'?' · 피해 '+Math.round(shot.plan.power*100)+'%':'')+' · 다시 조준할 수 있습니다.';
 mix.play('cast',pickId,skillPreview,1,0,lab.set.s.mod)
}
$('spellCanvas').onpointermove=e=>{if(lab?.manual&&(e.pointerType==='mouse'||lab.down===e.pointerId))labPointer(e)};
$('spellCanvas').onpointerdown=e=>{
 if(!lab?.manual)return;
 e.preventDefault();if(e.button===2){changeLab(false);return}
 if(e.button||lab.down!=null)return;
 if(e.pointerType==='mouse')fireSample(e);
 else{lab.shot=null;lab.down=e.pointerId;labPointer(e);$('spellCanvas').setPointerCapture?.(e.pointerId)}
};
$('spellCanvas').onpointerup=e=>{if(lab?.manual&&lab.down===e.pointerId){lab.down=null;fireSample(e)}};
$('spellCanvas').onpointercancel=()=>{if(lab)lab.down=null};
$('spellCanvas').oncontextmenu=e=>e.preventDefault();
$('spellCanvas').addEventListener('wheel',e=>{
 if(!lab?.manual||lab.set.s.mode!=='area')return;
 e.preventDefault();labSize(e.deltaY>0?-10:10)
},{passive:false});
let modelFrame=0,poseTime=0,poseMode='walk',lastStrike=-1;
function choosePose(mode){
 mix.endGate?.(false);poseMode=mode;poseTime=performance.now();lastStrike=-1;
 for(const btn of document.querySelectorAll('#modelDialog [data-pose]'))btn.setAttribute('aria-pressed',String(btn.dataset.pose===mode));
}
function animateModel(now){
 if(!$('modelDialog').open)return;
 const t=Math.max(0,(now-poseTime)/1000);
 if(poseMode==='recall'){
  const dur=fieldById(mapId).recallSeconds,idx=Math.floor(t/(dur+1.1));
  if(idx!==lastStrike){lastStrike=idx;mix.gate?.(heroById(pickId).field,dur)}
  if(t-idx*(dur+1.1)>=dur)mix.endGate?.(true);
  showRecall($('modelCanvas'),pickId,mapId,t)
 }
 else drawModelCard($('modelCanvas'),pickId,poseMode,t,SPRITES,SPRITES[mapId]);
 if(poseMode==='attack'&&t%1.4>=.35&&Math.floor(t/1.4)!==lastStrike){
  lastStrike=Math.floor(t/1.4);sound('hit',0,pickId)
 }
 modelFrame=requestAnimationFrame(animateModel);
}
for(const btn of document.querySelectorAll('#modelDialog [data-pose]'))btn.onclick=()=>choosePose(btn.dataset.pose);
$('modelBtn').onclick=()=>{
 const h=heroById(pickId),name=names[scientistIndex(pickId)];
 $('recallPose').textContent='귀환 · '+fieldById(mapId).recallSeconds+'초';
 const seated=h.id==='hawking';
 $('modelTitle').textContent=name+' · 전장 모습';
 $('fieldType').textContent=seated?'호킹이 전동 휠체어로 이동하고 화면을 통해 공격하는 동작을 확인할 수 있습니다.':'전장에서 '+h.name+'의 걷기와 기본 공격 동작을 확인할 수 있습니다.';
 for(const b of document.querySelectorAll('#modelDialog [data-pose]'))if(b.dataset.pose==='walk')b.textContent=seated?'휠체어 이동':'걷기';
 $('modelPhoto').innerHTML=portraitHtml(pickId);
 $('modelName').textContent=h.name;$('modelField').textContent=h.field+' · '+h.role;
 $('modelCanvas').setAttribute('aria-label',name+' 전신 캐릭터');
 $('researchNote').hidden=!h.note;
 $('researchTopic').textContent=h.fullName+' · '+h.science;
 $('researchText').textContent=h.note;
 $('researchSkills').innerHTML=h.skills.map((a,i)=>'<div>'+skillTile(h.id,i,-1,'studyEmblem')+'<b>'+a.key+'</b><span><strong>'+a.name+'</strong> '+a.principle+'</span></div>').join('');
 $('bioLink').hidden=!h.source;if(h.source)$('bioLink').href=h.source;
 $('modelDialog').showModal();choosePose('walk');syncScene();animateModel(poseTime);
};
$('modelDialog').addEventListener('close',()=>{cancelAnimationFrame(modelFrame);mix.endGate?.(false);syncScene()});
$('previewBtn').onclick=()=>{
 $('sampleSkills').innerHTML=$('heroDetail').innerHTML;
 for(const b of $('sampleSkills').querySelectorAll('button'))b.onclick=()=>previewSpell(+b.dataset.preview);
 lab=null;$('spellDialog').showModal();previewSpell(skillPreview);demoAnimation=requestAnimationFrame(animateSpell);
};
$('spellDialog').addEventListener('close',()=>{cancelAnimationFrame(demoAnimation);vsSet=lab=null;syncScene()});
$('spellDialog').addEventListener('cancel',e=>{if(lab?.manual){e.preventDefault();changeLab(false)}});
$('spellDialog').addEventListener('keydown',e=>{
 const k=['KeyQ','KeyW','KeyE','KeyR'].indexOf(e.code);
 if(k>=0&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat){e.preventDefault();previewSpell(k)}
});
function drawSelection(){
 const h=heroById(pickId),idx=scientistIndex(h.id);
 $('heroName').textContent=h.name;$('heroName').classList.toggle('longName',h.name.length>5);
 $('heroClass').innerHTML=h.field+'<i></i>'+h.role;$('heroTitle').textContent=fullNamesEN[idx];$('science').textContent=h.science;
 $('heroArt').innerHTML='<div role="img" aria-label="'+names[idx]+' 초상화" class="hero-face" style="'+portraitCss(h.id)+'"></div>';
 $('heroDetail').innerHTML=h.skills.map((s,i)=>'<button class="previewSkill" data-preview="'+i+'" title="'+s.key+' · '+s.name+'" aria-label="'+s.key+' '+s.name+' 설명">'+skillTile(h.id,i)+'<span class="key">'+s.key+'</span></button>').join('');
 for(const b of $('heroDetail').querySelectorAll('button')){
  b.onclick=()=>{sound('select');showAbility(+b.dataset.preview)};b.onpointerenter=e=>{if(e.pointerType==='mouse')showAbility(+b.dataset.preview)}
 }
 showAbility(skillPreview);renderHeroes();
}
let newOnly=false;
const normalizeTerm=value=>(value||'').toLowerCase().normalize('NFD').replace(/[\s·.\-\u0300-\u036f]/g,'');
const aliases={heisenberg:'하이젠베르트',schrodinger:'알렉산더 슈뢰딩거 에르윈 슈뢰딩거',feynman:'파이만',franklin:'로잘린드 프랭클린',rutherford:'러더포드'};
const searchTerms=new Map(HEROES.map(h=>[h.id,normalizeTerm([h.name,h.fullName,h.english,aliases[h.id],h.science,...h.skills.map(s=>s.name)].join('|'))]));
function renderHeroes(){
 const query=normalizeTerm($('searchScientist').value);
 $('newOnly').setAttribute('aria-pressed',String(newOnly));
 const role=$('roleFilter').value;
 // Group by discipline without changing the atlas, network ids or audio ordering.
 const choices=HEROES.filter(h=>(!newOnly||h.newIndex!==undefined)&&searchTerms.get(h.id).includes(query)&&(role==='전체'||h.role===role)&&(category==='전체'||h.field===category))
  .sort((a,b)=>classes.indexOf(a.field)-classes.indexOf(b.field));
 $('heroCount').textContent=choices.length+'명';
 $('heroGrid').innerHTML=choices.map(h=>{
  const label=h.fullName+' · '+h.field+' · '+h.role+(h.newIndex!==undefined?' · 신규':'');
  return '<button class="heroCard '+(h.id===pickId?'selected ':'')+(h.newIndex!==undefined?'recruit':'')+(h.name.length>=5?' long':'')+'" aria-pressed="'+(h.id===pickId)+'" data-hero="'+h.id+'" title="'+label+'" aria-label="'+label+'">'+portraitHtml(h.id)+'<b>'+h.name+'</b></button>'
 }).join('')||'<p class="emptyRoster">검색 결과가 없습니다. 분류를 바꾸거나 초기화해 주세요.</p>';
 for(const b of $('heroGrid').querySelectorAll('[data-hero]'))b.onclick=()=>{
  pickId=b.dataset.hero;skillPreview=0;drawSelection();sound('select');if(room)send({type:'select',hero:pickId});
  const showcase=$('showcase');
  if(showcase.getBoundingClientRect?.().bottom<120)showcase.scrollIntoView({block:'start'});
 };
}
function filters(){
 $('fieldFilter').innerHTML=classes.map(f=>'<button class="'+(category===f?'active':'')+'" data-field="'+f+'" aria-pressed="'+(category===f)+'">'+f+'</button>').join('');
 for(const b of $('fieldFilter').querySelectorAll('button'))b.onclick=()=>{category=b.dataset.field;filters();renderHeroes()}
}
$('roleFilter').onchange=renderHeroes;
$('searchScientist').oninput=renderHeroes;
$('newOnly').onclick=()=>{newOnly=!newOnly;renderHeroes()};
$('resetRoster').onclick=()=>{category='전체';$('roleFilter').value='전체';newOnly=false;$('searchScientist').value='';filters();renderHeroes()};
function drawMaps(){
 const observer=room&&room.host!==meId;
 $('maps').innerHTML=PLAYFIELDS.map(m=>'<button style="--map-art:var(--art-'+m.id+')" class="mapChoice '+(mapId===m.id?'selected':'')+'" data-map="'+m.id+'" aria-pressed="'+(mapId===m.id)+'" '+(observer?'disabled':'')+'><strong>'+m.name+'</strong><small>'+m.routes.length+'개 공격로 · '+(m.camps.length?'몬스터 '+m.camps.length+'마리':'몬스터 없음')+'</small><i></i></button>').join('');
 $('mapHint').textContent=fieldById(mapId).hint+'  ·  귀환 '+fieldById(mapId).recallSeconds+'초';
 for(const b of $('maps').querySelectorAll('button'))b.onclick=()=>{if(observer)return;mapId=b.dataset.map;drawMaps();sound('select');if(room)send({type:'map',map:mapId})}
}
function teamHtml(list,t,results=false){
 const members=list.filter(a=>a.team===t);
 const myTeam=room?.seats.find(p=>p.id===meId)?.team;
 let out='<div class="squad" style="--squad:'+TEAM[t]+'">';
 out+=results?'<strong>'+teamName(t)+' · '+current.kills[t]+'</strong>':'<button class="'+(t===myTeam?'mine':'')+'" data-team="'+t+'">'+(t===myTeam?'✓ ':'')+teamName(t)+' '+members.length+'/4</button>';
 for(let i=0;i<4;i++){
  const p=members[i];
  if(!p){out+='<div class="member empty">AI 충원</div>';continue}
  out+='<div class="member '+(p.id===meId?'me':'')+'">'+portraitHtml(p.hero)+'<b>'+esc((p.bot?'AI ':'')+p.name)+(p.id===meId?' · 나':'')+'</b>'+(results?'<small>'+p.kills+' / '+p.deaths+'</small>':p.id===room?.host?'<small>방장</small>':'')+'</div>';
 }
 return out+'</div>';
}
function lobby(msg){
 room=msg;mapId=msg.map;const me=msg.seats.find(s=>s.id===meId);
 if(msg.started){if(ended)showResult();return}
 if(current)stopGame();
 chat.setStage('lobby');
 if(me&&me.hero!==pickId){pickId=me.hero;drawSelection()}
 $('joinPanel').hidden=true;$('roomPanel').hidden=false;$('exit').hidden=false;$('roomCode').textContent=msg.code;
 $('teamSlots').innerHTML=[0,1].map(t=>teamHtml(msg.seats,t)).join('');
 for(const b of $('teamSlots').querySelectorAll('[data-team]'))b.onclick=()=>send({type:'team',team:+b.dataset.team});
 $('start').disabled=msg.host!==meId;$('hostHint').textContent=(msg.host===meId?'전장을 고르고 시작하세요.':'방장이 전장을 고르고 시작합니다.')+' 팀 이름을 누르면 소속을 바꿀 수 있습니다.';
 if(watching)$('hostHint').textContent='관전석 · 청록 팀 시야로 보며 채팅과 조작은 비활성화됩니다.';
 $('hostHint').textContent+='  관전 '+(msg.viewers||0)+'/4';
 drawMaps();
}
function send(msg){
 if(watching)return false;
 if(gameMode==='online'){
  if(sock?.readyState!==WebSocket.OPEN){tell('접속을 복구하는 중입니다.');return false}
  sock.send(JSON.stringify(msg));return true;
 }
 if(!engine)return false;
 const ok=command(engine,meId,msg);
 if(ok&&['trade','potion','recall','ping'].includes(msg.type))receive(teamView(engine,0));
 if(!ok&&msg.type==='potion')flash('포션 보유량과 체력·에너지·속도 상태를 확인하세요.');
 if(!ok&&msg.type==='recall')flash('지금은 귀환할 수 없습니다.');
 if(!ok&&msg.type==='cast')flash(skillFeedback(engine,engine.players.find(o=>o.id===meId),msg.skill));
 if(!ok&&msg.type==='target')flash('대상을 공격할 수 없습니다. 전장에서 다시 선택하세요.');
 return ok;
}
const chat=createRoomChat(document,send,()=>{cancelAim();hideSkillInfo()});
function makeCode(){const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>letters[n%32]).join('')}
function controlsBusy(b){for(const k of ['join','openJoin','create','practice','observe','rangeBtn'])$(k).disabled=b}
function connect(code,create=false,resume=false,watch=false){
 if(offline)return uiNotice('온라인 배포본에서 접속해 주세요.');
 if(!resume){watching=watch;viewer=null;chat.reset();retry=0;token='';leaving=false;gameMode='online';meId=null;room=null;uiNotice('')}
 controlsBusy(true);sayStatus(resume?'연결 복구 중':'방에 연결 중');
 const ws=sock=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/ws/'+code+'?mode='+(create?'create':'join'));
 let admitted=false,refused='';
 const timeout=setTimeout(()=>{if(ws===sock&&!admitted){refused='방 접속 시간이 초과되었습니다.';ws.close()}},9500);
 ws.onopen=()=>{if(ws===sock)ws.send(JSON.stringify({type:'join',name:nickname(),hero:pickId,map:mapId,watch:watching,token:resume?token:null}))};
 ws.onmessage=e=>{
  if(sock!==ws)return;packet=performance.now();let d;try{d=JSON.parse(e.data)}catch{return}
  if(d.type==='welcome'){if(resume)clearLock();admitted=true;clearTimeout(timeout);meId=d.id;token=d.token||'';retry=0;watching=!!d.watch;
   if(!watching){chat.enter(d);saveSeat(code)}else chat.reset();
   measurePing();controlsBusy(false);sayStatus('온라인  ·  '+code);uiNotice('');if($('joinDialog').open)$('joinDialog').close()}
  else if(admitted&&!watching&&d.type==='chat')chat.add(d.message);
  else if(admitted&&d.type==='chatError')chat.fail(d.nonce,d.message);
  else if(d.type==='retry'&&!admitted){ws.close()}
  else if(d.type==='closed'){quit();uiNotice('관전하던 대전방이 종료되었습니다.')}
  else if(d.type==='lobby')lobby(d);
  else if(d.type==='game')receive(d.state);
  else if(d.type==='receipt'){pendingOrder=false;receipt(d.ok,d.rp)}
  else if(d.type==='pong'&&typeof d.clientTime==='number')latency=Math.max(0,Math.round(performance.now()-d.clientTime));
  else if(d.type==='feedback')flash(d.message);
  else if(d.type==='error'){if(admitted)tell(d.message);else{refused=d.message;ws.close()}}
 };
 ws.onclose=()=>{
  clearTimeout(timeout);if(ws!==sock||leaving)return;cancelAim();
  controlsBusy(false);$('start').disabled=true;
  chat.offline();
  pendingOrder=false;latency=null;
  if((token||watching&&(admitted||room))&&(!refused||refused.includes('초과'))&&retry<6){
   const timer=900+retry++*500;sayStatus('재접속 중…');
   if(current&&!ended)flash(watching?'관전 재접속 중…':'연결이 끊겨 AI가 대신 플레이합니다. 재접속 중…',4200);
   setTimeout(()=>{if(ws===sock&&!leaving)connect(code,false,true)},timer);
  }else{
   const err=refused||'서버와 연결이 끊겼습니다. 방 코드와 배포 주소를 확인하세요.';
   quit();if($('joinDialog').open)$('joinError').textContent=err;else uiNotice(err)
  }
 };
 ws.onerror=()=>{};
}
function stopGame(){
 resetPanels();cancelAim();
 clearInterval(loop);loop=null;engine=null;current=null;ended=false;skillButtons=[];heroShown='';latestEvent=latestFx=0;lockId=focusId=null;hoverPoint=null;ground=null;
 scene.reset();syncScene();document.body.classList.remove('inBattle');$('battleView').hidden=true;$('endOverlay').hidden=true;$('lobbyView').hidden=false;
 for(const key of ['focusBox','battleFeedback','eventText','respawn','skillTip'])$(key).hidden=true;
 if($('leave').open)$('leave').close();
 $('overview').textContent='전체 전장';stopTick=false;clearTimeout(tipTimer);window.scrollTo(0,0)
}
function quit(){
 leaving=true;saveSeat();if(sock?.readyState===1)sock.send(JSON.stringify({type:'leave'}));watching=watchRequest=false;viewer=null;latency=null;chat.reset();const ws=sock;sock=null;ws?.close();stopGame();
 room=null;gameMode='';meId=null;token='';controlsBusy(false);
 $('roomPanel').hidden=true;$('joinPanel').hidden=false;$('exit').hidden=true;sayStatus('');uiNotice('');drawMaps()
}
$('onlineOptions').hidden=offline;$('fileHint').hidden=!offline;
$('create').onclick=()=>connect(makeCode(),true);
$('observe').onclick=()=>joinChoice(true);
$('openJoin').onclick=()=>joinChoice(false);
function joinChoice(watch){watchRequest=watch;$('joinTitle').textContent=watch?'대전 관전 · 청록 팀 시야':'대전방 참가';$('join').textContent=watch?'관전':'참가';$('joinError').textContent='';$('joinDialog').showModal();$('roomInput').focus()};
$('joinForm').onsubmit=e=>{e.preventDefault();const code=$('roomInput').value.trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)){$('joinError').textContent='방 코드의 영문과 숫자 6자리를 확인해 주세요.';return}connect(code,false,false,watchRequest)};
$('joinDialog').addEventListener('close',()=>{if(!room&&!meId&&!token&&sock)quit()});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(room.code);$('copy').textContent='복사됨';setTimeout(()=>$('copy').textContent='복사',1400)}catch{uiNotice('방 코드 '+room.code)}};
$('start').onclick=()=>send({type:'start'});
$('exit').onclick=quit;
$('battleExit').onclick=()=>{cancelAim();$('leaveText').textContent=watching?'관전을 종료합니다.':gameMode==='online'?'진행 중인 대전은 AI가 이어받습니다.':'현재 연습 전투가 종료됩니다.';$('leave').showModal()};
$('leaveConfirm').onclick=quit;
function practice(labMode=false){
 watching=false;viewer=null;
 gameMode='local';meId='me';engine=labMode?makePractice(pickId,mapId):makeGame([{id:meId,name:nickname(),team:0,hero:pickId}],Date.now(),mapId);
 chat.reset();if(!labMode)chat.enter({code:'practice',id:meId},engine.players.find(p=>p.id===meId).name);
 receive(teamView(engine,0));
 loop=setInterval(()=>{
  if(!engine||document.hidden||$('audioDialog').open||$('guide').open||$('graphics').open||$('manual').open||$('leave').open||engine.lab&&$('store').open)return;
  tick(engine);receive(teamView(engine,0));if(engine.winner!==null){clearInterval(loop);loop=null}
 },100);
}
$('practice').onclick=()=>practice();
$('rangeBtn').onclick=()=>practice(true);
$('rematch').onclick=()=>{if(gameMode==='local'){stopGame();practice()}else send({type:'rematch'})};
$('backHome').onclick=quit;
$('overview').onclick=()=>{cancelAim();scene.overview=!scene.overview;$('overview').textContent=scene.overview?'내 위치':'전체 전장'};
filters();drawSelection();drawMaps();

textureReady.then(ok=>{if(ok.some(v=>!v))uiNotice('일부 그래픽을 불러오지 못했습니다. 파일을 다시 열어 주세요.')});
const meNow=()=>watching?(current?.players.find(p=>p.id===viewer&&p.team===0)||current?.players.find(p=>p.team===0)):current?.players.find(p=>p.id===meId);
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
function byId(id){return !current||!id?null:[...current.players,...current.bots,...current.beasts,...current.structures,...current.pickups].find(a=>a.id===id)}
function showSkillInfo(i){
 const p=meNow();if(!p||ended||scene.aiming)return;const s=activeSkills(p)[i];scene.highlight=i;
 const el=$('skillTip');el.innerHTML=skillTile(p.hero,i,p.w,'tipEmblem')+s.key+' · '+s.name+' · '+AIM_NAMES[s.mode]+'<small>'+s.desc+' · Lv.'+s.unlockLevel+' · '+s.energyCost+' EN · '+s.cd+'초</small><small class="scientificNote">'+s.principle+'</small>';el.hidden=false;
}
function hideSkillInfo(){scene.highlight=null;$('skillTip').hidden=true;clearTimeout(tipTimer)}
function makeConsole(p){
 heroShown=p.hero;heroW=p.w;
 const h=heroById(p.hero);
 $('playerHud').innerHTML='<div class="artTile avatar" style="'+portraitCss(p.hero)+'"><b id="pLevel"></b></div><div class="meters"><div class="meterTitle"><span>'+h.name+'</span><small id="pStats"></small></div><div class="meter hp"><i id="hpFill"></i><div class="resource-label"><span>HP</span><span id="hpText"></span></div></div><div class="meter en"><i id="enFill"></i><div class="resource-label"><span id="rate">EN</span><span id="enText"></span></div></div><div class="meter xp" id="xpMeter"><i id="xpFill"></i></div></div>';
 $('skillbar').innerHTML=activeSkills(p).map((a,i)=>'<div class="skillSlot"><button class="skill-btn" data-skill="'+i+'" aria-label="'+a.key+' '+a.name+'">'+skillTile(p.hero,i,p.w)+'<span class="inside"></span><span class="key">'+a.key+'</span></button><div class="slotStatus"></div><small>'+a.energyCost+' EN</small></div>').join('');
 skillButtons=[...$('skillbar').querySelectorAll('button')];
 skillButtons.forEach((b,i)=>{
  let pressed=false;const tip=()=>showSkillInfo(i);
  b.onpointerenter=e=>{if(e.pointerType==='mouse')tip()};
  b.onpointerdown=e=>{pressed=false;if(e.pointerType!=='mouse'){clearTimeout(tipTimer);tipTimer=setTimeout(()=>{pressed=true;tip()},360)}};
  b.onpointerup=e=>{clearTimeout(tipTimer);if(pressed&&e.pointerType!=='mouse')tipTimer=setTimeout(hideSkillInfo,1650)};
  b.onpointerleave=e=>{scene.pan=null;if(e.pointerType==='mouse')hideSkillInfo();else if(!pressed)clearTimeout(tipTimer)};
  b.onpointercancel=hideSkillInfo;b.oncontextmenu=e=>e.preventDefault();
  b.onclick=()=>{if(!pressed)doCast(i);pressed=false};
 });
}
function putText(el,next){
 const str=String(next);
 if(el.textContent!==str)el.textContent=str;
}
function hud(p){
 if(scene.aiming&&skillStatus(current,p,scene.aiming.slot)!=='ready')cancelAim();
 const g=current,t=g.time,m=fieldById(g.map);
 if(heroShown!==p.hero||heroW!==p.w){cancelAim();hideSkillInfo();makeConsole(p)}
 if(!g.lab)putText($('clock'),clock(Math.ceil(Math.max(0,MAX_TIME-t))));
 for(const [i,key] of ['blue','red'].entries()){
  const towers=g.structures.filter(s=>s.team===i&&s.kind==='tower'&&s.hp>0).length,core=g.structures.find(s=>s.team===i&&s.kind==='core');
  putText($(key+'Info'),(p.team===i?'우리':'상대')+'  ·  탑 '+towers+' / '+3);putText($(key+'Kills'),g.kills[i]);$(key+'Core').style.width=100*core.hp/core.maxHp+'%';
 }
 putText($('pLevel'),'Lv.'+p.level);
 putText($('pStats'),'로봇 '+p.robotKills+' · '+(p.level===MAX_LEVEL?'MAX':p.xp+'/'+xpRequired(p.level)+' XP'));
 $('hpFill').style.width=100*p.hp/p.maxHp+'%';$('enFill').style.width=100*p.energy/ENERGY_CAP+'%';
 putText($('hpText'),Math.ceil(p.hp)+' / '+p.maxHp);putText($('enText'),p.energy+' / '+ENERGY_CAP);
 const charge=recoveryRate(g,p);
 putText($('rate'),p.energy>=ENERGY_CAP?'EN MAX':charge?'EN +'+charge+'/s':'EN');
 $('rate').classList.toggle('fast',charge===RECOVERY.base);
 $('base').classList.toggle('charging',charge===RECOVERY.base);
 $('base').title=charge===RECOVERY.base?'기지 충전 중 · 초당 '+charge+' EN':m.recallSeconds+'초 포탈 귀환 (B)';
 $('xpFill').style.width=(p.level===MAX_LEVEL?100:100*p.xp/xpRequired(p.level))+'%';
 $('xpMeter').title=p.level===MAX_LEVEL?'최대 레벨':'경험치 '+p.xp+' / '+xpRequired(p.level);
 const h=heroById(p.hero);
 skillButtons.forEach((b,i)=>{
  const rule=activeSkills(p)[i],state=skillStatus(g,p,i),cd=Math.max(0,p.cd[i]-t);
  b.dataset.state=state;b.setAttribute('aria-disabled',String(state!=='ready'));b.style.setProperty('--cd',100*cd/rule.cd+'%');
  const caption=state==='locked'?'Lv.'+rule.unlockLevel+' 해금':state==='energy'?rule.energyCost-p.energy+' EN 부족':state==='dead'?'부활 대기':state==='ended'?'종료':rule.name;
  changeHtml(b.querySelector('.inside'),state==='locked'?'<i class="lock"></i>':state==='cooldown'?String(Math.ceil(cd)):'');
  putText(b.parentElement.querySelector('.slotStatus'),caption);
  b.setAttribute('aria-label',rule.key+' '+rule.name+' · '+caption+' · '+rule.energyCost+' EN');
 });
 const buffs=[],protectedFor=protectionLeft(p,t);
 if(protectedFor>0)buffs.push('<span class="reviveStatus">부활 무적 · '+protectionTime(protectedFor)+'</span>');
 if(p.shield>0)buffs.push('보호막 '+Math.ceil(p.shield)+' · '+Math.ceil(p.shieldUntil-t)+'초');
 if(p.powerUntil>t)buffs.push('피해 +25% · '+Math.ceil(p.powerUntil-t)+'초');
 if(p.speedUntil>t)buffs.push('질주 +35% · '+Math.ceil(p.speedUntil-t)+'초');
 if(p.slowUntil>t)buffs.push('둔화 · '+Math.ceil(p.slowUntil-t)+'초');
 for(const [key,title] of Object.entries({swift:'속도 포션',rush:'가속',root:'속박',fury:'기본 공격 강화',veil:'은신'}))if(p[key]>t)buffs.push(title+' '+Math.ceil(p[key]-t)+'초');
 hudExtra(p);
 changeHtml($('boons'),buffs.join('<br>'));
 $('respawn').hidden=p.hp>0||ended;putText($('respawn'),Math.ceil(p.respawn-t)+'초 후 부활');
 updateFocus(p);
}
function clearLock(){
 lockId=focusId=scene.selected=null;
 $('focusBox').hidden=true;
}
function updateFocus(p){
 // The last explicit click wins, including in the interval before a server tick.
 // A delayed snapshot may contain a different, older p.target. Never adopt it.
 if(!p||p.hp<=0){clearLock();return}
 const target=byId(lockId??focusId);
 if(!target||!(target.hp>0||target.kind==='potion'&&target.ready<=current.time)){
  if(lockId||focusId||scene.selected||!$('focusBox').hidden)clearLock();
  return
 }
 scene.selected=target.id;
 const box=$('focusBox'),item=EFFECTS[target.type],k=target.kind,locked=lockId===target.id;
 box.hidden=false;box.classList.toggle('locked',locked);
 const title=target.dummy?'훈련용 표적':target.hero?heroById(target.hero).name:item?.name||(k==='robot'?'실험 로봇':k==='tower'?'방어탑':k==='core'?'핵심 결정':target.name);
 const owner=target.hero?(target.bot?'AI':esc(target.name)):'';
 const info=target.dummy?null:target.hero?owner:item?.hint;
 const hp=target.hp>0?' · '+Math.ceil(target.hp)+' HP':'';
 const portrait=target.hero?portraitHtml(target.hero):'';
 const label=esc(title)+hp+(info?'<small>'+info+'</small>':'');
 changeHtml(box,portrait?'<div class="focusScientist" style="--team:'+TEAM[target.team]+'">'+portrait+'<div>'+label+'</div></div>':label);
}
function changeHtml(el,html){
 if(el.lastMarkup===html)return;
 el.innerHTML=html;el.lastMarkup=html;

}
function receive(state){
 const first=!current;current=state;
 const p=meNow();if(!p)return;
 if(first){
  for(const dlg of document.querySelectorAll('dialog[open]'))dlg.close();
  document.body.classList.add('inBattle');$('lobbyView').hidden=true;$('battleView').hidden=false;$('endOverlay').hidden=true;window.scrollTo(0,0);
  chat.setStage('play');syncScene();setupAudio();sound('start');matchNumber++;const n=matchNumber;
  initPanels(p);
  const animate=now=>{if(!current||ended||n!==matchNumber)return;requestAnimationFrame(animate);if(!document.hidden)render(now)};
  requestAnimationFrame(animate);
 }
 scene.set(current,p.id);hud(p);
 const last=current.events.at(-1);
 if(last&&last.id!==latestEvent){latestEvent=last.id;noticeBanner(last.text)}
 for(const fx of current.fx){
  if(fx.id<=latestFx||current.time-fx.t>.45)continue;
  if(fx.source!==p.id){
   const d=Math.hypot(fx.x-p.x,fx.y-p.y),pan=(fx.x-p.x)/540;
   if(fx.kind==='cast'&&d<630)mix.play('cast',fx.hero,fx.skill,.27*(1-d/850),pan,fx.mod);
   else if(fx.kind==='claw'&&fx.victim===p.id)mix.play('monster',null,0,.56,pan);
   else if(fx.kind==='hit'&&fx.victim===p.id)mix.play('hit',fx.hero,0,.35,pan);
   else if((fx.kind==='tower'||fx.kind==='robot')&&fx.victim===p.id)mix.play('damage',null,0,.18,pan);
   continue;
  }
  if(fx.kind==='boon'){sound('pick');flash(EFFECTS[fx.type].name+' · '+fx.text)}
  else if(fx.kind==='cast')mix.play('cast',p.hero,fx.skill,1,0,fx.mod);
  else if(fx.kind==='level'){sound('level');flash(fx.text+'  ·  '+heroById(p.hero).name)}
  else if(fx.kind==='hit')sound('hit');
  else if(fx.kind==='energy')sound('robot');
 }
 latestFx=Math.max(latestFx,current.fx.at(-1)?.id||0);
 if(current.winner!==null&&!ended){render(performance.now(),true);ended=true;showResult()}
}
function showResult(){
 resetPanels();
 cancelAim();
 const p=meNow(),g=current;if(!p)return;
 const won=g.winner===p.team,draw=g.winner===-1;hideSkillInfo();
 for(const dlg of document.querySelectorAll('dialog[open]'))dlg.close();
 chat.setStage('result');$('endOverlay').hidden=false;$('resultEn').textContent=draw?'DRAW':won?'VICTORY':'DEFEAT';$('resultTitle').textContent=draw?'무승부':won?'승리':'패배';
 $('resultReason').textContent=fieldById(g.map).name+' · '+clock(g.time)+' · '+g.reason;
 $('resultStats').textContent='Lv.'+p.level+'  ·  로봇 '+p.robotKills+'  ·  몬스터 '+p.beastKills+'  ·  처치 '+p.kills+'  ·  어시스트 '+p.assists+'  ·  사망 '+p.deaths;
 $('teamRoster').innerHTML=stats(true);
 if(watching){$('resultTitle').textContent=draw?'무승부':teamName(g.winner)+' 승리';$('resultStats').textContent='관전 종료'}
 const blocked=gameMode==='online'&&room?.host!==meId;$('rematch').disabled=blocked;$('rematch').textContent=gameMode==='online'?'다음 경기 준비':'다시 대전';
 $('resultNote').textContent=(blocked?'다음 경기는 방장이 준비합니다. ':'')+'나가거나 다음 경기를 시작하면 이 통계는 다시 볼 수 없습니다.';
 syncScene();sound(won?'win':'lose')
}
function orderTarget(o){
 const p=meNow();if(!p||!o||p.hp<=0)return;
 if(o.team!==p.team&&protectedCore(current,o)){flash('앞쪽 방어탑을 먼저 제거하세요. 모든 방어탑을 없애면 핵심 결정이 열립니다.');return}
 const friendly=o.team===p.team||o.kind==='potion';
 if(!friendly&&!send({type:'target',target:o.id}))return;
 lockId=friendly?null:o.id;focusId=friendly?o.id:null;ground=null;scene.click=null;updateFocus(p);
 if(o.team===p.team&&o.hero){send({type:'stop'});flash('아군 선택 · 치유 스킬을 사용할 수 있습니다.');return}
 if(o.kind==='potion'||o.team===p.team){orderMove(o,true);return}
 sound('lock');
}
function orderMove(pos,keep=false){
 const p=meNow();if(!p||p.hp<=0||ended)return;
 if(!keep)clearLock();
 ground={x:pos.x,y:pos.y};scene.click={...ground,t:performance.now()};
 send({type:'move',...ground});
}
const aimTips={
 line:'방향을 정해 첫 번째 적을 맞히세요',cone:'공격할 방향을 정하세요',area:'폭발 중심을 정하세요',dash:'도착 지점을 정하세요',
 ally:'회복할 아군이나 자신을 선택하세요',enemy:'공격할 적을 선택하세요'
};
function tuneRadius(delta){
 const a=scene.aiming;if(!a||a.mode!=='area')return;
 a.spread=spreadPercent(a.spread+delta);
 $('sizeValue').textContent=a.spread+'%';
 $('gainValue').textContent='피해 '+Math.round(100*areaPower(meNowSafe(),a.spread))+'%';
 $('narrow').disabled=a.spread<=60;$('widen').disabled=a.spread>=100;
}
function cancelAim(){
 if(!scene.aiming)return;
 scene.aiming=null;$('aimPanel').hidden=true;$('battleField').classList.toggle('aiming',false);
 for(const b of skillButtons)b.classList.toggle('armed',false);
}
$('cancelAim').onclick=cancelAim;
$('narrow').onclick=()=>tuneRadius(-10);$('widen').onclick=()=>tuneRadius(10);
function doCast(i){
 if(watching)return;closePing();
 const p=meNow();if(!p||ended)return;
 if(scene.aiming?.slot===i){cancelAim();return}
 if(skillStatus(current,p,i)!=='ready'){flash(skillFeedback(current,p,i));return}
 cancelAim();hideSkillInfo();
 const a=activeSkills(p)[i];
 if(a.mode==='instant'){send({type:'cast',skill:i});return}
 scene.aiming={slot:i,mode:a.mode,spread:100,pointer:hoverPoint,down:null};
 $('aimPanel').hidden=false;$('battleField').classList.toggle('aiming',true);
 $('aimName').textContent=a.key+' · '+a.name+'  /  '+AIM_NAMES[a.mode];
 $('aimText').textContent=a.mod?a.desc:aimTips[a.mode];$('radiusControl').hidden=a.mode!=='area';
 $('aimHint').textContent=(a.mode==='area'?'휠로 범위 조절  ·  ':'')+'좌클릭 발사  ·  우클릭 또는 Esc 취소';
 $('battleFeedback').hidden=true;skillButtons[i].classList.toggle('armed',true);
 tuneRadius(0);sound('select');
}
function confirmAim(pos){
 const a=scene.aiming,p=meNow();if(!p||!a||!pos)return;
 if(skillStatus(current,p,a.slot)!=='ready'){cancelAim();flash(skillFeedback(current,p,a.slot));return}
 const {message,plan}=prepareShot(current,p,a.slot,pos,a.spread,scene.view?.scale||1);
 if(!plan.valid){flash(plan.reason,1400);return}
 if(send(message)){
  cancelAim();$('battleFeedback').hidden=true;
  if(scene.overview)$('overview').click();
 }
}
const pointerCopy=e=>({clientX:e.clientX,clientY:e.clientY});
function clickMap(e,mini=false){
 if(current&&!ended&&(mini||pingMode>=0||watching)){
  e.preventDefault();const pos=scene.position(e,mini);if(!pos)return;
  if(pingMode>=0){if(e.button===0)send({type:'ping',i:pingMode,x:pos.x,y:pos.y});closePing();return}
  if(scene.aiming)cancelAim();
  if(mini&&e.button===2&&!watching)orderMove(pos);
  else if(e.button===0)freeCam(pos);
  return
 }
 if(!current||ended||meNow()?.hp<=0||e.button>0&&e.button!==2)return;
 e.preventDefault();
 if(scene.aiming){
  if(e.button===2||mini){cancelAim();return}
  const a=scene.aiming;
  if(a.down!=null)return;
  a.pointer=pointerCopy(e);a.down=e.pointerId;
  if(e.pointerType!=='mouse')$('arena').setPointerCapture?.(e.pointerId);
  else{a.down=null;confirmAim(scene.position(e))}
  return;
 }
 const pos=scene.position(e,mini);if(!pos)return;
 hoverPoint=null;const obj=scene.identify(pos,mini);if(obj)orderTarget(obj);else orderMove(pos);
 if(scene.overview)$('overview').click()
}
$('arena').onpointerdown=e=>clickMap(e);$('mini').onpointerdown=e=>clickMap(e,true);
$('arena').onpointermove=e=>{
 if(!current)return;
 if(e.pointerType==='mouse'){
  hoverPoint=pointerCopy(e);
  if(scene.free){
   const r=$('arena').getBoundingClientRect();
   scene.pan={x:Number(e.clientX>r.right-35)-Number(e.clientX<r.left+35),y:Number(e.clientY>r.bottom-35)-Number(e.clientY<r.top+35)}
  }
 }
 const a=scene.aiming;if(a&&(e.pointerType==='mouse'||a.down===e.pointerId))a.pointer=pointerCopy(e)
};
$('arena').onpointerup=e=>{
 const a=scene.aiming;if(!a||a.down!==e.pointerId||e.pointerType==='mouse')return;
 a.down=null;
 const b=$('arena').getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom){cancelAim();return}
 confirmAim(scene.position(e));
};
$('arena').onpointercancel=cancelAim;
$('arena').onpointerleave=e=>{scene.pan=null;if(e.pointerType==='mouse')hoverPoint=null};
for(const id of ['mini','arena'])$(id).oncontextmenu=e=>{e.preventDefault();cancelAim()};
$('battleView').addEventListener('contextmenu',e=>{if(scene.aiming){e.preventDefault();cancelAim()}});
$('arena').addEventListener('wheel',e=>{
 if(!current||ended||!e.deltaY)return;e.preventDefault();
 if(scene.aiming){
  if(scene.aiming.mode==='area')tuneRadius(e.deltaY>0?-10:10);
  return;
 }
 scene.zoom=Math.min(1.58,Math.max(.76,scene.zoom*(e.deltaY>0?.91:1.1)));
},{passive:false});
document.addEventListener('visibilitychange',()=>{mix.visibility(document.hidden);if(document.hidden){cancelAim();hoverPoint=null}});
function attackLocked(){
 const p=meNow();if(!p||p.hp<=0||ended)return;
 const target=byId(lockId);
 if(!target||!(target.hp>0)||target.team===p.team){
  if(lockId)clearLock();
  flash('기본 공격할 적이나 몬스터를 먼저 선택하세요.',1300);return
 }
 // Space is never a search command. Repeating it does not reset attack cooldown.
 if(!send({type:'target',target:lockId})){clearLock();return}
 updateFocus(p)
}
function selectRobot(){
 cancelAim();
 const p=meNow();if(!p||p.hp<=0||ended)return;
 const targets=current.bots.filter(o=>o.team!==p.team&&o.hp>0);
 const d=a=>Math.hypot(p.x-a.x,p.y-a.y);
 targets.sort((a,b)=>d(a)-d(b));
 if(targets[0])orderTarget(targets[0]);else flash('다음 실험 로봇이 등장할 때까지 기다리세요.');
}
$('base').onclick=()=>{
 const p=meNow();if(!p||p.hp<=0||ended||watching||current.lab)return;
 if(canShop(current,p)){flash('이미 아군 보호 구역에 있습니다.');return}
 cancelAim();closePing();clearLock();ground=null;scene.click=null;
 if(p.recall){send({type:'stop'});return}
 if(send({type:'recall'})){centerCam();$('battleFeedback').hidden=true}
};
function stopOrders(){cancelAim();clearLock();ground=null;scene.click=null;send({type:'stop'})}
document.addEventListener('keydown',e=>{
 if($('store').open&&e.code==='KeyP'){e.preventDefault();if(!e.repeat)$('store').close();return}
 if(document.querySelector('dialog[open]')||(!watching&&!current?.lab&&chat.key(e)))return;
 if(!current||ended||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.keyCode===229||e.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;
 const k=e.code?.startsWith('Key')?e.code.slice(3):(e.code==='Space'||e.key==='Spacebar')?' ':e.key.toUpperCase(),i='QWER'.indexOf(k),arrows=['ARROWLEFT','ARROWUP','ARROWRIGHT','ARROWDOWN'];
 if(k==='TAB'){e.preventDefault();if(!e.repeat)showBoard(true);return}
 if(k===' ')e.preventDefault();
 if(e.repeat&&!arrows.includes(k))return;
 if(k==='Y'){toggleCam();return}
 if(k==='C'){centerCam();return}
 if(k==='M'){$('overview').click();return}
 if(k==='ESCAPE'&&pingMode>=0){closePing();return}
 if(k==='ESCAPE'&&boardDown){showBoard(false);return}
 if(watching&&k!=='ESCAPE')return;
 if(k==='P'){openMarket();return}
 if(k==='G'){choosePing();return}
 if(['1','2','3'].includes(k)){usePotion(Number(k)-1);return}
 if(i>=0){e.preventDefault();doCast(i)}
 else if(k===' ')attackLocked();
 else if(k==='F'){e.preventDefault();selectRobot()}
 else if(k==='B')$('base').click();
 else if(k==='S')stopOrders();
 else if(k==='ESCAPE'){e.preventDefault();if(scene.aiming)cancelAim();else $('battleExit').click()}
 else if(scene.aiming?.mode==='area'&&['-','+','=','_'].includes(k)){e.preventDefault();tuneRadius(k==='-'||k==='_'?-10:10)}
 else if(arrows.includes(k)){
  e.preventDefault();if(e.repeat&&performance.now()-(scene.lastArrow||0)<85)return;
  scene.lastArrow=performance.now();const p=meNow();if(p)orderMove({x:p.x+130*(Number(k==='ARROWRIGHT')-Number(k==='ARROWLEFT')),y:p.y+130*(Number(k==='ARROWDOWN')-Number(k==='ARROWUP'))})
 }
});

// Session credentials are scoped to a single tab. A deliberate exit clears them.
function saveSeat(code){
 try{if(!code)sessionStorage.removeItem('arena15-seat');else sessionStorage.setItem('arena15-seat',JSON.stringify({code,token}))}catch{}
}
function measurePing(){
 if(sock?.readyState!==1||!meId)return;
 if(packet&&performance.now()-packet>12000&&!document.hidden){sock.close();return}
 sock.send(JSON.stringify({type:'ping',clientTime:performance.now()}))
}
window.setInterval?.(measurePing,2400);
function resetPanels(){
 $('travel').hidden=true;$('travel').dataset.until='';mix.endGate?.(false);
 closePing();showBoard(false);pendingDeal=null;pendingOrder=false;shopCache='';
 for(const id of ['store','manual','graphics'])if($(id).open)$(id).close();
 for(const id of ['recap','range'])$(id).hidden=true;
 scene.pan=null;scene.free=null;scene.zoom=1;viewer=null;
}
function initPanels(p){
 nextFrameAt=lastFrameAt=frames=fps=low=errors=0;since=performance.now();scene.options={...graphics};
 $('range').hidden=!current.lab;$('signal').hidden=watching||!!current.lab;
 $('base').hidden=watching||!!current.lab;$('roomChat').hidden=watching||!!current.lab;
 $('shopBtn').hidden=watching;
 if(current.lab){
  $('labLevel').value=String(p.level);$('labArmor').value='0';
  for(const k of ['freeCd','freeEnergy','immortal'])$(k).checked=current.training[k];
 }
}
function centerCam(){scene.free=scene.pan=null;scene.overview=false;$('overview').textContent='전체 전장'}
function freeCam(pos){
 if(!pos)return;
 centerCam();scene.free={x:pos.x,y:pos.y}
}
function toggleCam(){if(scene.free)centerCam();else freeCam(meNow())}
$('cam').onclick=toggleCam;
function closePing(){pingMode=-1;$('pings').hidden=true}
function choosePing(){
 if(watching||!current||current.lab||meNow()?.hp<=0)return;
 if(pingMode>=0){closePing();return}
 cancelAim();pingMode=0;$('pings').hidden=false;
 const rebuild=()=>{
  $('pings').innerHTML='<strong>팀 신호 · 전장 또는 미니맵 클릭</strong>'+PINGS.map(([name,col],i)=>'<button data-ping="'+i+'" style="color:'+col+'" class="'+(pingMode===i?'active':'')+'">'+name+'</button>').join('')+'<small>G / Esc 취소</small>';
  for(const b of $('pings').querySelectorAll('[data-ping]'))b.onclick=()=>{pingMode=+b.dataset.ping;rebuild()};
 };rebuild()
}
$('signal').onclick=choosePing;
function showBoard(open){
 boardDown=open;$('board').hidden=!open;
 if(open&&current)changeHtml($('board'),stats(false))
}
$('scoreBtn').onclick=()=>showBoard(!boardDown);
document.addEventListener('keyup',e=>{if(e.key==='Tab'||e.code==='Tab')showBoard(false)});
window.addEventListener?.('blur',()=>{showBoard(false);scene.pan=null});
function stats(final){
 const list=current.board||current.players;
 const row=p=>'<tr class="'+(meNow()?.id===p.id?'mine':'')+'"><td>'+portraitHtml(p.hero)+esc(heroById(p.hero).name)+' <small>'+esc(p.name)+'</small></td><td>'+p.level+'</td><td>'+[p.kills,p.assists,p.deaths].join(' / ')+'</td><td>'+p.robotKills+' / '+p.beastKills+'</td><td>'+p.gear.map(n=>RANKS[n]).join(' · ')+'</td><td>'+esc(activeSkills(p)[1].name)+'</td>'+(final?'<td>'+[p.damage,p.taken,p.healed].map(Math.round).join(' / ')+'</td><td>'+p.earned+'</td>':'')+'</tr>';
 return '<table class="stats"><thead><tr><th>과학자 · 참가자</th><th>Lv.</th><th>킬 / 어시 / 데스</th><th>로봇 / 몬스터</th><th>공격 · 방어</th><th>현재 W</th>'+(final?'<th>피해량 / 받은 피해 / 회복</th><th>획득 RP</th>':'')+'</tr></thead>'+[0,1].map(t=>'<tbody style="--t:'+TEAM[t]+'">'+list.filter(p=>p.team===t).map(row).join('')+'</tbody>').join('')+'</table>'
}
function deathPanel(p){
 const panel=$('recap');panel.hidden=!!(p.hp>0||!p.lastDeath||ended);
 if(panel.hidden)return;
 const groups=new Map();let total=0;
 for(const r of p.lastDeath.rows){
  const g=groups.get(r.id)||{who:r.who,skills:new Map(),d:0};
  g.d+=r.d;total+=r.d;g.skills.set(r.skill,(g.skills.get(r.skill)||0)+r.d);groups.set(r.id,g)
 }
 changeHtml(panel,'<b>사망 분석 · '+esc(p.lastDeath.killer)+'</b><small>직전 12초간 잃은 체력 '+total+'</small>'+[...groups.values()].sort((a,b)=>b.d-a.d).map(g=>'<div><strong>'+esc(g.who)+'</strong> '+g.d+' ('+Math.round(g.d/Math.max(1,total)*100)+'%)<small>'+[...g.skills].map(([n,d])=>esc(n)+' '+d).join(' · ')+'</small></div>').join(''))
}
function train(key,val){
 if(!engine?.lab)return;
 trainSet(engine,key,val);if(key==='reset'){centerCam();clearLock();send({type:'stop'})}
 receive(snapshot(engine))
}
$('labLevel').innerHTML=Array.from({length:6},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('');
$('labArmor').innerHTML=RANKS.map((n,i)=>'<option value="'+i+'">'+n+' '+BOOST[i]+'%</option>').join('');
$('labArmor').onchange=e=>train('armor',e.target.value);
$('labLevel').onchange=e=>train('level',e.target.value);
for(const k of ['freeEnergy','freeCd','immortal'])$(k).onchange=e=>train(k,e.target.checked);
for(const b of document.querySelectorAll('[data-lab]'))b.onclick=()=>train(b.dataset.lab);
$('labShop').onclick=()=>openMarket();
function hudExtra(p){
 putText($('scoreBtn'),(watching?'관전 · 청록':'킬 / 어시 / 데스')+'　'+[p.kills,p.assists,p.deaths].join(' / ')+'　Tab');
 const dur=fieldById(current.map).recallSeconds,recalling=p.recall>current.time;
 if(!watching&&!current.lab)changeHtml($('base'),recalling?'취소 <kbd>B</kbd>':'귀환 '+dur+'초 <kbd>B</kbd>');
 const channel=$('travel');
 channel.hidden=!recalling;
 if(recalling){
  const theme=schoolFor(p.hero);
  if(channel.dataset.until!==String(p.recall)&&!watching)mix.gate?.(heroById(p.hero).field,dur);
  channel.dataset.until=String(p.recall);
  channel.style.setProperty('--gate',theme.tint);
  putText($('travelName'),theme.title+' · 귀환');putText($('travelLeft'),(p.recall-current.time).toFixed(1)+'초');
  $('travelFill').style.transform='scaleX('+Math.max(0,1-(p.recall-current.time)/dur)+')';
 }else if(channel.dataset.until){
  channel.dataset.until='';mix.endGate?.(canShop(current,p)&&p.hp>0)
 }
 putText($('cam'),scene.free?'자유 시점 · Y':'시점 고정 · Y');
 putText($('matchMode'),current.lab?'연습장':watching?'관전':fieldById(current.map).name);
 if(current.lab){
  putText($('clock'),clock(current.time));
  const t=current.training,rate=t.total/Math.max(1,t.lastTime-(t.first??0));
  changeHtml($('measure'),'<strong>'+Math.round(rate)+' DPS</strong>　'+t.hits+'회<br>누적 '+Math.round(t.total)+' · 최근 '+Math.round(t.last)+'<small>'+t.history.slice(0,3).map(([s,d])=>esc(s)+' +'+d).join('<br>')+'</small>')
 }
 if(boardDown)changeHtml($('board'),stats(false));
 deathPanel(p);
 if(watching){
  $('gearBar').dataset.html='';
  const allies=current.players.filter(q=>q.team===0);
  changeHtml($('gearBar'),allies.map(q=>'<button data-seat="'+esc(q.id)+'" class="'+(p===q?'live':'')+'">'+esc(heroById(q.hero).name)+'</button>').join(''));
  for(const b of $('gearBar').querySelectorAll('[data-seat]'))b.onclick=()=>{viewer=b.dataset.seat;centerCam()};
  return
 }
 const avail=canShop(current,p);
 $('shopBtn').classList.toggle('live',!!avail);
 putText($('shopBtn'),(current.lab?'연습 상점':avail?'상점':'상점 · 기지 구매')+'  P　'+p.rp+' RP');
 const contents=[...p.gear.map(n=>RANKS[n]),p.w<0?'기본':CHIPS[p.hero].items[p.w].item,...p.bag.map(n=>'×'+n)];
 const bar=$('gearBar');
 const html=contents.map((v,i)=>'<button data-slot="'+i+'" class="'+(i<2&&!p.gear[i]||i>=3&&!p.bag[i-3]?'empty':'')+'" title="'+esc(SLOTS[i]+' · '+v+' / '+(i===2?activeSkills(p)[1].name:i>2?POTIONS[i-3][2]+' · 구매 '+p.bought[i-3]+'/2':SLOTS[i]+' '+BOOST[p.gear[i]]+'%'))+'">'+researchTile(p.hero,i,i<2?(p.gear[i]||1):p.w)+'<small>'+(i>2?(i-2)+' ':'')+SLOTS[i]+'</small><b>'+v+'</b></button>').join('');
 if(bar.dataset.html!==html){
  bar.lastMarkup=null;
  bar.dataset.html=html;bar.innerHTML=html;
  for(const b of bar.querySelectorAll('[data-slot]'))b.onclick=()=>{const i=+b.dataset.slot;if(i<3)openMarket(i);else usePotion(i-3)}
 }
 if($('store').open)market(p);
}
function usePotion(i){if(!watching&&meNow()?.hp>0)send({type:'potion',i})}
$('shopBtn').onclick=()=>openMarket();
function openMarket(slot=-1){
 scene.pan=null;
 if(watching||!current||ended)return;
 cancelAim();closePing();showBoard(false);pendingDeal=null;shopCache='';
 $('tradeMsg').textContent='';market(meNow());
 if(!$('store').open)$('store').showModal();
 if(slot>=0)$('shelves').querySelector?.('[data-offer^="'+slot+'-"]')?.focus()
}
function receipt(ok,rp){
 $('tradeMsg').textContent=ok?'거래 완료 · 남은 RP '+rp:'거래 실패 · 현재 위치와 구매 조건을 확인하세요.';
 if(ok)sound('pick');
 pendingDeal=null;shopCache='';if($('store').open)market(meNow())
}
function market(p){
 const lab=!!current.lab,allowed=canShop(current,p),spec=CHIPS[p.hero],fav=spec.items[spec.fav],h=heroById(p.hero);
 const key=[p.id,p.rev,p.rp,p.level,allowed,pendingDeal?.slot,pendingDeal?.n,pendingOrder].join(':');
 if(key===shopCache)return;shopCache=key;
 const armor=['탱커','치유'].includes(h.role);
 $('money').textContent=lab?'연습 · 무료':p.rp+' RP';
 $('shopIntro').innerHTML=portraitHtml(p.hero)+'<div><b>'+h.name+' 추천　'+(armor?'방어력':'공격력')+' 장비 · '+fav.item+'</b><small>'+fav.name+' · '+fav.desc+'</small></div><strong>'+(lab?'연습용':allowed?'구매 가능':'보호 구역에서만 구매')+'</strong>';
 const card=(slot,n)=>{
  const d=offer(p,slot,n,lab),tag=slot===2?(n===spec.fav?'추천':''):slot<2&&n===1&&slot===Number(armor)?'추천':'';
  const sale=slot<2&&!n,grab=d.problem==='장착 중',chosen=pendingDeal?.slot===slot&&pendingDeal.n===n;
  const price=lab?'무료':(d.cost<0?'+':'')+Math.abs(d.cost)+' RP';
  const brief=slot===2?spec.items[n].name:sale?'55% 환급':d.desc.split(' · 판매')[0];
  const hint=d.title+' · '+d.desc+' / '+price+(d.problem?' · '+d.problem:'')+(tag?' · '+tag:'');
  const note=grab?'장착 중':sale&&!p.gear[slot]?'빈 슬롯':price;
  const badge=tag&&!grab?'<em>추천</em>':'';
  const state=[chosen?'chosen':'',grab?'worn':'',d.problem?'blocked':'',sale?'sale':'',slot<2?'tier'+n:''].join(' ');
  return '<button class="lot '+state+'" data-offer="'+slot+'-'+n+'" aria-pressed="'+chosen+'" title="'+esc(hint)+'" aria-label="'+esc(hint)+'">'+
   researchTile(p.hero,slot,n)+'<div class="spec"><b>'+d.title+'</b><small>'+brief+'</small><span>'+note+'</span>'+badge+'</div></button>'
 };
 $('shelves').innerHTML=[0,1].map(i=>'<h3>'+SLOTS[i]+' 장비 <small>현재 '+RANKS[p.gear[i]]+' · '+BOOST[p.gear[i]]+'%</small></h3><div class="marketRow">'+[1,2,3,4,0].map(n=>card(i,n)).join('')+'</div>').join('')+
 '<h3>W 연구 아이템 <small>Lv.3 · '+(lab?'무료 교체':'교체당 300 RP')+' · 현재 '+activeSkills(p)[1].name+'</small></h3><div class="marketRow chips">'+spec.items.map((_,i)=>card(2,i)).join('')+'</div>'+
 '<h3>소비 아이템 <small>'+(lab?'보유 한도 각 2개':'생존 중 구매 횟수 · 체력 '+p.bought[0]+'/2 · 에너지 '+p.bought[1]+'/2 · 속도 '+p.bought[2]+'/2')+'</small></h3><div class="marketRow pots">'+[3,4,5].map(i=>card(i,0)).join('')+'</div>';
 for(const b of $('shelves').querySelectorAll('[data-offer]'))b.onclick=()=>{
  if(pendingOrder)return;
  const [slot,n]=b.dataset.offer.split('-').map(Number);
  $('tradeMsg').textContent='';pendingDeal={slot,n,rev:p.rev};market(meNow())
 };
 const panel=$('purchase');
 if(!pendingDeal||pendingDeal.rev!==p.rev){
  pendingDeal=null;panel.innerHTML=tileHtml('gear',11,'relic')+'<div><b>품목을 선택하면 효과와 결제 금액을 확인할 수 있습니다.</b><small>승급은 차액 결제 · 장비 판매 시 정가의 55% 환급 · W와 포션은 판매 불가</small></div>';return
 }
 const {slot,n,rev}=pendingDeal,d=offer(p,slot,n,lab),it=slot===2?spec.items[n]:null;
 const verdict=d.problem||(!allowed?'기지로 귀환':pendingOrder?'확인 중':'');
 panel.innerHTML=researchTile(p.hero,slot,n)+'<div><b>'+(d.previous?d.previous+' → ':'')+d.title+'</b>　'+d.desc+'<small>'+(it?AIM_NAMES[it.mode]+' · '+it.cd+'초 · 30 EN · 기존 효과 교체, 남은 쿨타임 유지　':'')+(lab?'연습용 무료':p.rp<d.cost?(d.cost-p.rp)+' RP 부족':'잔액 '+p.rp+' → '+(p.rp-d.cost)+' RP')+'</small></div><button id="buyNow" class="primary" '+(verdict?'disabled':'')+'>'+(verdict||(slot<2&&!n?'판매 확인':'구매 확인'))+'</button>';
 $('buyNow').onclick=()=>{
  if(verdict||pendingOrder||!pendingDeal)return;
  pendingOrder=true;const ok=send({type:'trade',slot,n,rev});
  if(gameMode==='local'||!ok){pendingOrder=false;receipt(ok,meNow().rp)}else market(meNow())
 }
}

const keys=[
 ['전장 좌클릭','바닥은 이동 · 적, 몬스터는 해당 대상 고정 및 기본 공격'],['Space / S / F','선택한 적 공격 / 정지 및 고정 해제 / 보이는 적 로봇 추적'],
 ['Q W E R','레벨 2 · 3 · 4 · 6에 해금. 즉시 발동 또는 조준 후 좌클릭'],['조준 중 휠 / − +','범위 조절 · 우클릭, 같은 키, Esc로 조준 취소'],
 ['방향키','캐릭터 이동'],['B','포탈 귀환 · 가속교 2초, 정원 4초, 협곡 6초 · 다시 눌러 취소'],['P','상점 열기 / 닫기 · 아군 보호 구역에서 결제'],['1 2 3','체력 · 에너지 · 속도 포션 사용'],
 ['Tab','누르는 동안 전적표 · 상단 개인 점수 클릭으로 고정'],['Y / C','고정·자유 시점 전환 / 내 위치로 복귀'],['휠 / 화면 가장자리','시점 확대·축소 / 자유 시점에서 화면 이동'],
 ['M / 미니맵','전체 보기 / 좌클릭으로 시점 이동, 우클릭으로 캐릭터 이동'],['G','팀 신호 선택 후 전장 또는 미니맵 클릭 · G로 취소'],
 ['Enter / Esc','채팅 열기 및 전송 / 입력 취소 또는 나가기 메뉴']
];
function manual(title,html){
 cancelAim();scene.pan=null;showBoard(false);$('manualTitle').textContent=title;$('manualBody').innerHTML=html;
 if(!$('manual').open)$('manual').showModal()
}
$('battleKeys').onclick=$('keysBtn').onclick=()=>manual('조작키 · PC','<dl class="keyList">'+keys.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>');
$('limitsBtn').onclick=()=>manual('모형화의 한계','<article class="reading"><h3>과학사의 인물과 게임 속 표현</h3><p>실제 과학자의 연구 주제와 기구를 전투에 비유했습니다. 초상과 전신은 제공된 그림을 활용한 재구성이며, 과학자들이 실제로 전투하거나 이 능력을 사용한 기록은 없습니다. 한 분야로의 분류가 연구의 범위나 공동 연구자들의 기여를 모두 나타내지는 않습니다.</p><h3>모형의 범위</h3><p>기술의 사거리, 힘, 회복, 시간은 플레이를 위한 값입니다. EN과 RP는 물리량이 아닙니다. 예를 들어 뉴턴의 인력은 게임 속 거리와 방향을 이용한 이동 효과이며 실제 만유인력의 크기나 천체의 궤도를 계산하지 않습니다.</p><h3>연구와 창작의 구분</h3><p>멘델레예프의 업적은 주기적 성질에 따른 원소 분류와 미발견 원소의 예측입니다. 철 방패와 구리 부메랑은 전투를 위해 창작한 효과입니다. 수소 폭발은 산소와 섞인 수소가 점화되는 경우를 단순화한 연출입니다. 물질의 실제 실험 조건이나 안전 절차를 재현하지 않습니다.</p><p>연구 도감에서 각 연구 주제와 스킬로 각색한 부분을 함께 살펴보세요.</p></article>');
$('bookBtn').onclick=()=>{
 manual('과학자 연구 도감 · '+HEROES.length+'명','<div class="library"><div><input id="lookup" type="search" placeholder="과학자 또는 업적 검색" aria-label="도감 검색"><div id="shelf"></div></div><article id="entry" class="reading"></article></div>');
 let id=pickId;
 const page=h=>{
  const spec=CHIPS[h.id];id=h.id;
  $('entry').innerHTML='<div class="identity">'+portraitHtml(id)+'<div><small>'+h.field+' · '+h.role+'</small><h2>'+h.fullName+'</h2>'+h.english+'</div></div><h3>'+h.science+'</h3><p>'+esc(h.note||h.science)+'</p>'+(h.source?'<a target="_blank" rel="noopener noreferrer" href="'+esc(h.source)+'">과학자 자료 읽기 ↗</a>':'')+
  '<h3>전투로 표현한 연구 · '+motions[spec.shot]+'</h3>'+h.skills.map((a,i)=>'<p class="bookItem">'+skillTile(h.id,i,-1,'relic')+'<b>'+a.key+'　'+a.name+' · Lv.'+a.unlockLevel+'</b><br>'+esc(a.principle)+'<small>'+esc(a.desc)+'</small></p>').join('')+
  '<h3>W 변형 · 각 300 RP</h3>'+spec.items.map((a,i)=>'<p class="bookItem">'+researchTile(h.id,2,i)+'<b>'+(i===spec.fav?'추천 · ':'')+a.item+' → '+a.name+'</b><br>'+a.desc+' · '+AIM_NAMES[a.mode]+' · '+a.cd+'초</p>').join('');
  $('entry').scrollTop=0;
  for(const b of $('shelf').querySelectorAll('[data-page]'))b.classList.toggle('active',b.dataset.page===id)
 };
 const list=()=>{
  const q=normalizeTerm($('lookup').value||'');
  const books=HEROES.filter(h=>searchTerms.get(h.id).includes(q));
  $('shelf').innerHTML=books.map(h=>'<button data-page="'+h.id+'">'+portraitHtml(h.id)+'<span>'+h.name+'<small>'+h.field+'</small></span></button>').join('')||'검색 결과가 없습니다.';
  for(const b of $('shelf').querySelectorAll('[data-page]'))b.onclick=()=>page(heroById(b.dataset.page));
  if(books.length)page(books.find(h=>h.id===id)||books[0]);else $('entry').innerHTML=''
 };$('lookup').oninput=list;list()
};
const presets=['최저','낮음','보통','높음','최고'];
const preset=i=>({preset:i,scale:[55,70,85,100,120][i],particles:[0,.25,.55,1,1.3][i],texture:['low','low','medium','high','high'][i],shadows:i>1,glow:i>0,shake:false,cap:[30,45,60,60,120][i],auto:true,metrics:true});
let graphics=preset(3);
try{const prefs=JSON.parse(getStored('sa-graphics15','null'));if(prefs&&prefs.scale>=50&&prefs.scale<=130)graphics={...graphics,...prefs}}catch{}
scene.options={...graphics};
function graphicMenu(){
 const body=$('gfxBody');
 const opts=(k,label,values)=>'<label>'+label+'<select id="set_'+k+'">'+values.map(([v,s])=>'<option value="'+v+'" '+(graphics[k]===v?'selected':'')+'>'+s+'</option>').join('')+'</select></label>';
 const flags={shadows:'그림자',glow:'빛 번짐',shake:'본인 궁극기 화면 흔들림',auto:'지속적인 저성능 시 자동 조절',metrics:'FPS와 통신 상태 표시'};
 body.innerHTML='<div class="presets">'+presets.map((s,i)=>'<button data-gfx="'+i+'" class="'+(graphics.preset===i?'active':'')+'">'+s+'</button>').join('')+'</div><div class="graphicGrid">'+
 opts('scale','렌더링 해상도',[55,70,85,100,120].map(i=>[i,i+'%']))+opts('texture','텍스처 보간',[['low','낮음'],['medium','보통'],['high','높음']])+opts('particles','입자 밀도',[0,.25,.55,1,1.3].map(i=>[i,Math.round(i*100)+'%']))+opts('cap','프레임 제한',[30,45,60,90,120,0].map(i=>[i,i?i+' FPS':'제한 없음']))+
 Object.entries(flags).map(([k,s])=>'<label>'+s+'<input type="checkbox" id="set_'+k+'" '+(graphics[k]?'checked':'')+'></label>').join('')+'</div><p>변경 즉시 이 브라우저에 저장됩니다. 자동 조절은 현재 경기의 해상도와 입자 밀도만 낮춥니다. 조준선과 피격 범위는 모든 단계에서 표시됩니다.</p><small id="performance"></small>';
 const save=()=>{storeSetting('sa-graphics15',JSON.stringify(graphics));scene.options={...graphics};low=0;graphicMenu()};
 for(const b of body.querySelectorAll('[data-gfx]'))b.onclick=()=>{graphics=preset(+b.dataset.gfx);save()};
 for(const k of [...Object.keys(flags),'scale','cap','texture','particles'])$('set_'+k).onchange=e=>{
  graphics[k]=k in flags?e.target.checked:k==='texture'?e.target.value:+e.target.value;graphics.preset=-1;save()
 };
 if(!current)$('performance').textContent='전투 중 왼쪽 위에 FPS와 온라인 왕복 지연 시간이 표시됩니다.'
}
$('gfxBtn').onclick=$('gfxBattle').onclick=()=>{cancelAim();scene.pan=null;graphicMenu();$('graphics').showModal()};
function render(now,force=false){
 const opts=scene.options;
 // Carry any fractional remainder forward, including on 75/144 Hz monitors.
 const period=opts.cap?1000/opts.cap:0;
 if(!force&&period&&now+.65<nextFrameAt&&nextFrameAt-now<=period+.65)return;
 nextFrameAt=period?(force||!nextFrameAt||Math.abs(now-nextFrameAt)>period?now:nextFrameAt)+period:0;
 if(now-lastFrameAt>1600){frames=low=0;since=now}
 lastFrameAt=now;
 try{
  scene.frame(now);frames++;errors=0
 }catch(err){
  if(!errors++)console.error('전장 렌더링 복구',err);
  scene.recover();
  if(errors===2){scene.options={...opts,particles:0,scale:Math.min(70,opts.scale)};flash('렌더링 복구 · 효과를 줄입니다.')}
 }
 if(now-since>=950){
  fps=Math.round(1000*frames/(now-since));frames=0;since=now;
  low=opts.auto&&fps<Math.min(42,(opts.cap||60)*.68)?low+1:0;
  if(low>=4&&opts.scale>55){opts.scale=Math.max(55,opts.scale-15);opts.particles=Math.max(0,opts.particles-.3);low=0;flash('성능 자동 조절 · 해상도 '+opts.scale+'%')}
 }
 $('metrics').hidden=!opts.metrics;
 const online=gameMode==='online',text=(fps||'–')+' FPS · '+(!online?'로컬':sock?.readyState!==1?'재접속 중':now-packet>4200?'지연 중':latency==null?'측정 중':latency+' ms · '+(latency<110?'양호':latency<220?'보통':'지연'));
 if(opts.metrics)putText($('metrics'),text);
 if($('graphics').open)putText($('performance'),text+' · 현재 해상도 '+opts.scale+'%')
}
for(const surface of [scene.canvas,scene.buffer].filter(Boolean)){
 surface.addEventListener?.('contextlost',e=>{e.preventDefault();if(current)flash('화면 복원 중…')});
 surface.addEventListener?.('contextrestored',()=>{scene.fogState=null;scene.nextMapDraw=0;if(current)render(performance.now(),true)})
}
if(!offline)try{
 const seat=JSON.parse(sessionStorage.getItem('arena15-seat')||'null');
 if(seat?.token&&/^[A-HJ-NP-Z2-9]{6}$/.test(seat.code)){token=seat.token;gameMode='online';connect(seat.code,false,true)}
}catch{}

