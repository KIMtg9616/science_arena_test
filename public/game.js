import {createRoomChat} from './chat.js';
import {drawModelCard} from './people.js';
import {ArenaAudio} from './audio.js';
import {areaPower,AIM_NAMES,spreadPercent,RECOVERY,recoveryRate,HEROES,PLAYFIELDS,heroById,fieldById,makeGame,command,tick,snapshot,teamName,MAX_LEVEL,MAX_TIME,ENERGY_CAP,SKILL_RULES,ROBOT_REWARD,xpRequired,skillStatus,skillFeedback,EFFECTS} from './engine.js';
import {sampleField,sampleShot,prepareShot,showSpellSample,Painter,SPRITES,textureReady,atlasCss,portraitCss,scientistIndex,iconFor,palette,TEAM} from './art.js';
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
let pickId='newton',mapId='grove',category='전체',skillPreview=0;
let gameMode='',room=null,meId=null,token='',sock=null,engine=null,loop=null,current=null,retry=0,leaving=false,stopTick=false,ended=false,matchNumber=0;
let lockId=null,focusId=null,hoverPoint=null,ground=null,heroShown='',skillButtons=[],latestEvent=0,latestFx=0,feedbackTimer,eventTimer,tipTimer;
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
let demoTime=0,demoAnimation=0,lab=null;
function labSize(n){
 if(!lab)return;
 lab.spread=spreadPercent(lab.spread+n);
 $('labValue').textContent=lab.spread+'%';$('labPower').textContent='피해 '+Math.round(areaPower(pickId,lab.spread)*100)+'%';$('labMinus').disabled=lab.spread<=60;$('labPlus').disabled=lab.spread>=100;
}
function changeLab(manual){
 lab={set:sampleField(pickId,skillPreview,mapId),manual,spread:100,pointer:null,fired:-10,shot:null,scale:1,down:null};
 const s=lab.set.s;
 $('labToggle').disabled=s.mode==='instant';
 $('labToggle').textContent=manual?'자동 시연':'직접 조준';
 $('labToggle').setAttribute('aria-pressed',String(manual));
 $('labControls').hidden=!manual||s.mode!=='area';
 $('labText').textContent=manual?(aimTips[s.mode]+(s.mode==='area'?' · 휠 또는 − / +로 반경 조절':' · 클릭으로 발사')):s.mode==='instant'?'위치 선택 없이 즉시 발동하는 스킬입니다.':'직접 조준을 누르면 이 화면에서 연습할 수 있습니다.';
 $('spellCanvas').style.cursor=manual?'crosshair':'default';
 labSize(0);demoTime=performance.now()
}
function previewSpell(i){
 const h=heroById(pickId),manual=!!lab?.manual&&h.skills[i].mode!=='instant';
 showAbility(i);changeLab(manual);
 $('spellInfo').innerHTML=$('ability').innerHTML;
 $('spellTitle').textContent=h.name+' · 스킬 미리보기';
 for(const b of $('sampleSkills').querySelectorAll('button')){
  const selected=Number(b.dataset.preview)===i;
  b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
 }
 syncScene()
}
function animateSpell(t){
 if(!$('spellDialog').open||!lab)return;
 const now=Math.max(0,(t-demoTime)/1000),cycle=Math.floor(now/3.65);
 if(!lab.manual&&now%3.65>=.74&&lab.sounded!==cycle){lab.sounded=cycle;sound('cast',skillPreview,pickId)}
 showSpellSample($('spellCanvas'),pickId,skillPreview,mapId,now,lab);
 demoAnimation=requestAnimationFrame(animateSpell)
}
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
 sound('cast',skillPreview)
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
 poseMode=mode;poseTime=performance.now();lastStrike=-1;
 for(const btn of document.querySelectorAll('#modelDialog [data-pose]'))btn.setAttribute('aria-pressed',String(btn.dataset.pose===mode));
}
function animateModel(now){
 if(!$('modelDialog').open)return;
 const t=Math.max(0,(now-poseTime)/1000);
 drawModelCard($('modelCanvas'),pickId,poseMode,t,SPRITES,SPRITES[mapId]);
 if(poseMode==='attack'&&t%1.4>=.35&&Math.floor(t/1.4)!==lastStrike){
  lastStrike=Math.floor(t/1.4);sound('hit',0,pickId)
 }
 modelFrame=requestAnimationFrame(animateModel);
}
for(const btn of document.querySelectorAll('#modelDialog [data-pose]'))btn.onclick=()=>choosePose(btn.dataset.pose);
$('modelBtn').onclick=()=>{
 const h=heroById(pickId),name=names[scientistIndex(pickId)];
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
 $('researchSkills').innerHTML=h.skills.map(a=>'<div><b>'+a.key+'</b><span><strong>'+a.name+'</strong> '+a.principle+'</span></div>').join('');
 $('bioLink').hidden=!h.source;if(h.source)$('bioLink').href=h.source;
 $('modelDialog').showModal();choosePose('walk');syncScene();animateModel(poseTime);
};
$('modelDialog').addEventListener('close',()=>{cancelAnimationFrame(modelFrame);syncScene()});
$('previewBtn').onclick=()=>{
 $('sampleSkills').innerHTML=$('heroDetail').innerHTML;
 for(const b of $('sampleSkills').querySelectorAll('button'))b.onclick=()=>previewSpell(+b.dataset.preview);
 lab=null;$('spellDialog').showModal();previewSpell(skillPreview);demoAnimation=requestAnimationFrame(animateSpell);
};
$('spellDialog').addEventListener('close',()=>{cancelAnimationFrame(demoAnimation);lab=null;syncScene()});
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
 $('heroDetail').innerHTML=h.skills.map((s,i)=>'<button class="previewSkill" data-preview="'+i+'" title="'+s.key+' · '+s.name+'" aria-label="'+s.key+' '+s.name+' 설명">'+tileHtml('icons',iconFor(h.id,i))+'<span class="key">'+s.key+'</span></button>').join('');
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
 $('mapHint').textContent=fieldById(mapId).hint;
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
 drawMaps();
}
function send(msg){
 if(gameMode==='online'){
  if(sock?.readyState!==WebSocket.OPEN){tell('접속을 복구하는 중입니다.');return false}
  sock.send(JSON.stringify(msg));return true;
 }
 if(!engine)return false;
 const ok=command(engine,meId,msg);
 if(!ok&&msg.type==='cast')flash(skillFeedback(engine,engine.players.find(o=>o.id===meId),msg.skill));
 if(!ok&&msg.type==='target')flash('대상을 공격할 수 없습니다. 전장에서 다시 선택하세요.');
 return ok;
}
const chat=createRoomChat(document,send,()=>{cancelAim();hideSkillInfo()});
function makeCode(){const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>letters[n%32]).join('')}
function controlsBusy(b){for(const k of ['join','openJoin','create','practice'])$(k).disabled=b}
function connect(code,create=false,resume=false){
 if(offline)return uiNotice('온라인 배포본에서 접속해 주세요.');
 if(!resume){chat.reset();retry=0;token='';leaving=false;gameMode='online';meId=null;room=null;uiNotice('')}
 controlsBusy(true);sayStatus(resume?'연결 복구 중':'방에 연결 중');
 const ws=sock=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/ws/'+code+'?mode='+(create?'create':'join'));
 let admitted=false,refused='';
 const timeout=setTimeout(()=>{if(ws===sock&&!admitted){refused='방 접속 시간이 초과되었습니다.';ws.close()}},9500);
 ws.onopen=()=>{if(ws===sock)ws.send(JSON.stringify({type:'join',name:nickname(),hero:pickId,map:mapId,token:resume?token:null}))};
 ws.onmessage=e=>{
  if(sock!==ws)return;let d;try{d=JSON.parse(e.data)}catch{return}
  if(d.type==='welcome'){if(resume)clearLock();admitted=true;clearTimeout(timeout);meId=d.id;token=d.token;retry=0;chat.enter(d);controlsBusy(false);sayStatus('온라인  ·  '+code);uiNotice('');if($('joinDialog').open)$('joinDialog').close()}
  else if(admitted&&d.type==='chat')chat.add(d.message);
  else if(admitted&&d.type==='chatError')chat.fail(d.nonce,d.message);
  else if(d.type==='lobby')lobby(d);
  else if(d.type==='game')receive(d.state);
  else if(d.type==='feedback')flash(d.message);
  else if(d.type==='error'){if(admitted)tell(d.message);else{refused=d.message;ws.close()}}
 };
 ws.onclose=()=>{
  clearTimeout(timeout);if(ws!==sock||leaving)return;cancelAim();
  controlsBusy(false);$('start').disabled=true;
  chat.offline();
  if(token&&(room||current)&&!refused&&retry<5){
   const timer=900+retry++*500;sayStatus('재접속 중…');
   if(current&&!ended)flash('연결이 끊겨 AI가 대신 플레이합니다. 재접속 중…',4200);
   setTimeout(()=>{if(ws===sock&&!leaving)connect(code,false,true)},timer);
  }else{
   const err=refused||'서버와 연결이 끊겼습니다. 방 코드와 배포 주소를 확인하세요.';
   quit();if($('joinDialog').open)$('joinError').textContent=err;else uiNotice(err)
  }
 };
 ws.onerror=()=>{};
}
function stopGame(){
 cancelAim();
 clearInterval(loop);loop=null;engine=null;current=null;ended=false;skillButtons=[];heroShown='';latestEvent=latestFx=0;lockId=focusId=null;hoverPoint=null;ground=null;
 scene.reset();syncScene();document.body.classList.remove('inBattle');$('battleView').hidden=true;$('endOverlay').hidden=true;$('lobbyView').hidden=false;
 for(const key of ['focusBox','battleFeedback','eventText','respawn','skillTip'])$(key).hidden=true;
 if($('leave').open)$('leave').close();
 $('overview').textContent='전체 전장';stopTick=false;clearTimeout(tipTimer);window.scrollTo(0,0)
}
function quit(){
 leaving=true;chat.reset();const ws=sock;sock=null;ws?.close();stopGame();
 room=null;gameMode='';meId=null;token='';controlsBusy(false);
 $('roomPanel').hidden=true;$('joinPanel').hidden=false;$('exit').hidden=true;sayStatus('');uiNotice('');drawMaps()
}
$('onlineOptions').hidden=offline;$('fileHint').hidden=!offline;
$('create').onclick=()=>connect(makeCode(),true);
$('openJoin').onclick=()=>{$('joinError').textContent='';$('joinDialog').showModal();$('roomInput').focus()};
$('joinForm').onsubmit=e=>{e.preventDefault();const code=$('roomInput').value.trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)){$('joinError').textContent='방 코드의 영문과 숫자 6자리를 확인해 주세요.';return}connect(code)};
$('joinDialog').addEventListener('close',()=>{if(!room&&!token&&sock)quit()});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(room.code);$('copy').textContent='복사됨';setTimeout(()=>$('copy').textContent='복사',1400)}catch{uiNotice('방 코드 '+room.code)}};
$('start').onclick=()=>send({type:'start'});
$('exit').onclick=quit;
$('battleExit').onclick=()=>{cancelAim();$('leaveText').textContent=gameMode==='online'?'진행 중인 대전은 AI가 이어받습니다.':'현재 연습 전투가 종료됩니다.';$('leave').showModal()};
$('leaveConfirm').onclick=quit;
function practice(){
 gameMode='local';meId='me';engine=makeGame([{id:meId,name:nickname(),team:0,hero:pickId}],Date.now(),mapId);
 chat.reset();chat.enter({code:'practice',id:meId},engine.players.find(p=>p.id===meId).name);
 receive(snapshot(engine));
 loop=setInterval(()=>{
  if(!engine||document.hidden||$('audioDialog').open||$('guide').open||$('leave').open)return;
  tick(engine);receive(snapshot(engine));if(engine.winner!==null){clearInterval(loop);loop=null}
 },100);
}
$('practice').onclick=practice;
$('rematch').onclick=()=>{if(gameMode==='local'){stopGame();practice()}else send({type:'rematch'})};
$('backHome').onclick=quit;
$('overview').onclick=()=>{cancelAim();scene.overview=!scene.overview;$('overview').textContent=scene.overview?'내 위치':'전체 전장'};
filters();drawSelection();drawMaps();

textureReady.then(ok=>{if(ok.some(v=>!v))uiNotice('일부 그래픽을 불러오지 못했습니다. 파일을 다시 열어 주세요.')});
const meNow=()=>current?.players.find(p=>p.id===meId);
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
function byId(id){return !current||!id?null:[...current.players,...current.bots,...current.beasts,...current.structures,...current.pickups].find(a=>a.id===id)}
function showSkillInfo(i){
 const p=meNow();if(!p||ended||scene.aiming)return;const s=heroById(p.hero).skills[i];scene.highlight=i;
 const el=$('skillTip');el.innerHTML=s.key+' · '+s.name+' · '+AIM_NAMES[s.mode]+'<small>'+s.desc+' · Lv.'+s.unlockLevel+' · '+s.energyCost+' EN · '+s.cd+'초</small><small class="scientificNote">'+s.principle+'</small>';el.hidden=false;
}
function hideSkillInfo(){scene.highlight=null;$('skillTip').hidden=true;clearTimeout(tipTimer)}
function makeConsole(p){
 heroShown=p.hero;
 const h=heroById(p.hero);
 $('playerHud').innerHTML='<div class="artTile avatar" style="'+portraitCss(p.hero)+'"><b id="pLevel"></b></div><div class="meters"><div class="meterTitle"><span>'+h.name+'</span><small id="pStats"></small></div><div class="meter hp"><i id="hpFill"></i><div class="resource-label"><span>HP</span><span id="hpText"></span></div></div><div class="meter en"><i id="enFill"></i><div class="resource-label"><span id="rate">EN</span><span id="enText"></span></div></div><div class="meter xp" id="xpMeter"><i id="xpFill"></i></div></div>';
 $('skillbar').innerHTML=h.skills.map((a,i)=>'<div class="skillSlot"><button class="skill-btn" data-skill="'+i+'" aria-label="'+a.key+' '+a.name+'">'+tileHtml('icons',iconFor(h.id,i))+'<span class="inside"></span><span class="key">'+a.key+'</span></button><div class="slotStatus"></div><small>'+a.energyCost+' EN</small></div>').join('');
 skillButtons=[...$('skillbar').querySelectorAll('button')];
 skillButtons.forEach((b,i)=>{
  let pressed=false;const tip=()=>showSkillInfo(i);
  b.onpointerenter=e=>{if(e.pointerType==='mouse')tip()};
  b.onpointerdown=e=>{pressed=false;if(e.pointerType!=='mouse'){clearTimeout(tipTimer);tipTimer=setTimeout(()=>{pressed=true;tip()},360)}};
  b.onpointerup=e=>{clearTimeout(tipTimer);if(pressed&&e.pointerType!=='mouse')tipTimer=setTimeout(hideSkillInfo,1650)};
  b.onpointerleave=e=>{if(e.pointerType==='mouse')hideSkillInfo();else if(!pressed)clearTimeout(tipTimer)};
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
 if(heroShown!==p.hero)makeConsole(p);
 putText($('clock'),clock(Math.ceil(Math.max(0,MAX_TIME-t))));putText($('matchMode'),m.name);
 for(const [i,key] of ['blue','red'].entries()){
  const towers=g.structures.filter(s=>s.team===i&&s.kind==='tower'&&s.hp>0).length,core=g.structures.find(s=>s.team===i&&s.kind==='core');
  putText($(key+'Info'),(p.team===i?'우리':'상대')+'  ·  탑 '+towers+' / '+m.routes.length);putText($(key+'Kills'),g.kills[i]);$(key+'Core').style.width=100*core.hp/core.maxHp+'%';
 }
 putText($('pLevel'),'Lv.'+p.level);
 putText($('pStats'),'로봇 '+p.robotKills+' · '+(p.level===MAX_LEVEL?'MAX':p.xp+'/'+xpRequired(p.level)+' XP'));
 $('hpFill').style.width=100*p.hp/p.maxHp+'%';$('enFill').style.width=100*p.energy/ENERGY_CAP+'%';
 putText($('hpText'),Math.ceil(p.hp)+' / '+p.maxHp);putText($('enText'),p.energy+' / '+ENERGY_CAP);
 const charge=recoveryRate(g,p);
 putText($('rate'),p.energy>=ENERGY_CAP?'EN MAX':charge?'EN +'+charge+'/s':'EN');
 $('rate').classList.toggle('fast',charge===RECOVERY.base);
 $('base').classList.toggle('charging',charge===RECOVERY.base);
 $('base').title=charge===RECOVERY.base?'기지 충전 중 · 초당 '+charge+' EN':'기지로 이동 (B)';
 $('xpFill').style.width=(p.level===MAX_LEVEL?100:100*p.xp/xpRequired(p.level))+'%';
 $('xpMeter').title=p.level===MAX_LEVEL?'최대 레벨':'경험치 '+p.xp+' / '+xpRequired(p.level);
 const h=heroById(p.hero);
 skillButtons.forEach((b,i)=>{
  const rule=h.skills[i],state=skillStatus(g,p,i),cd=Math.max(0,p.cd[i]-t);
  b.dataset.state=state;b.setAttribute('aria-disabled',String(state!=='ready'));b.style.setProperty('--cd',100*cd/rule.cd+'%');
  const caption=state==='locked'?'Lv.'+rule.unlockLevel+' 해금':state==='energy'?rule.energyCost-p.energy+' EN 부족':state==='dead'?'부활 대기':state==='ended'?'종료':rule.name;
  changeHtml(b.querySelector('.inside'),state==='locked'?'<i class="lock"></i>':state==='cooldown'?String(Math.ceil(cd)):'');
  putText(b.parentElement.querySelector('.slotStatus'),caption);
  b.setAttribute('aria-label',rule.key+' '+rule.name+' · '+caption+' · '+rule.energyCost+' EN');
 });
 const buffs=[];
 if(p.shield>0)buffs.push('보호막 '+Math.ceil(p.shield)+' · '+Math.ceil(p.shieldUntil-t)+'초');
 if(p.powerUntil>t)buffs.push('피해 +25% · '+Math.ceil(p.powerUntil-t)+'초');
 if(p.speedUntil>t)buffs.push('질주 +35% · '+Math.ceil(p.speedUntil-t)+'초');
 if(p.slowUntil>t)buffs.push('둔화 · '+Math.ceil(p.slowUntil-t)+'초');
 changeHtml($('boons'),buffs.join('<br>'));
 $('respawn').hidden=p.hp>0||ended;putText($('respawn'),Math.ceil(p.respawn-t)+'초 후 부활');
 updateFocus(p);
}
function clearLock(){
 lockId=focusId=scene.selected=null;
 $('focusBox').hidden=true;
 $('attack').classList.toggle('engaged',false);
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
 $('attack').classList.toggle('engaged',locked);
 const title=target.hero?heroById(target.hero).name:item?.name||(k==='robot'?'실험 로봇':k==='tower'?'방어탑':k==='core'?'핵심 결정':target.name);
 const owner=target.hero?(target.bot?'AI':esc(target.name)):'';
 const info=target.hero?owner:item?.hint;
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
  const animate=now=>{if(!current||n!==matchNumber)return;if(!document.hidden&&!ended)scene.frame(now);if(!ended)requestAnimationFrame(animate)};
  requestAnimationFrame(animate);
 }
 scene.set(current,meId);hud(p);
 const last=current.events.at(-1);
 if(last&&last.id!==latestEvent){latestEvent=last.id;noticeBanner(last.text)}
 for(const fx of current.fx){
  if(fx.id<=latestFx||current.time-fx.t>.45)continue;
  if(fx.source!==p.id){
   const d=Math.hypot(fx.x-p.x,fx.y-p.y),pan=(fx.x-p.x)/540;
   if(fx.kind==='cast'&&d<630)mix.play('cast',fx.hero,fx.skill,.27*(1-d/850),pan);
   else if(fx.kind==='claw'&&fx.victim===p.id)mix.play('monster',null,0,.56,pan);
   else if(fx.kind==='hit'&&fx.victim===p.id)mix.play('hit',fx.hero,0,.35,pan);
   else if((fx.kind==='tower'||fx.kind==='robot')&&fx.victim===p.id)mix.play('damage',null,0,.18,pan);
   continue;
  }
  if(fx.kind==='boon'){sound('pick');flash(EFFECTS[fx.type].name+' · '+fx.text)}
  else if(fx.kind==='cast')sound('cast',fx.skill);
  else if(fx.kind==='level'){sound('level');flash(fx.text+'  ·  '+heroById(p.hero).name)}
  else if(fx.kind==='hit')sound('hit');
  else if(fx.kind==='energy')sound('robot');
 }
 latestFx=Math.max(latestFx,current.fx.at(-1)?.id||0);
 if(current.winner!==null&&!ended){scene.frame(performance.now());ended=true;showResult()}
}
function showResult(){
 cancelAim();
 const p=meNow(),g=current;if(!p)return;
 const won=g.winner===p.team,draw=g.winner===-1;hideSkillInfo();
 for(const dlg of document.querySelectorAll('dialog[open]'))dlg.close();
 chat.setStage('result');$('endOverlay').hidden=false;$('resultEn').textContent=draw?'DRAW':won?'VICTORY':'DEFEAT';$('resultTitle').textContent=draw?'무승부':won?'승리':'패배';
 $('resultReason').textContent=fieldById(g.map).name+' · '+clock(g.time)+' · '+g.reason;
 $('resultStats').textContent='Lv.'+p.level+'  ·  로봇 '+p.robotKills+'  ·  몬스터 '+p.beastKills+'  ·  처치 '+p.kills+'  ·  사망 '+p.deaths;
 $('teamRoster').innerHTML=[0,1].map(t=>teamHtml(g.players,t,true)).join('');
 const blocked=gameMode==='online'&&room?.host!==meId;$('rematch').disabled=blocked;$('rematch').textContent=gameMode==='online'?'다음 경기 준비':'다시 대전';
 $('resultNote').textContent=blocked?'방장이 다음 경기를 준비하면 대전방으로 이동합니다.':'전적은 처치 / 사망 순입니다.';
 syncScene();sound(won?'win':'lose')
}
function orderTarget(o){
 const p=meNow();if(!p||!o||p.hp<=0)return;
 if(o.kind==='core'&&o.team!==p.team&&current.structures.some(a=>a.team===o.team&&a.kind==='tower'&&a.hp>0)){flash('적 방어탑을 모두 파괴해야 핵심 결정을 공격할 수 있습니다.');return}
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
 const p=meNow();if(!p||ended)return;
 if(scene.aiming?.slot===i){cancelAim();return}
 if(skillStatus(current,p,i)!=='ready'){flash(skillFeedback(current,p,i));return}
 cancelAim();hideSkillInfo();
 const a=heroById(p.hero).skills[i];
 if(a.mode==='instant'){send({type:'cast',skill:i});return}
 scene.aiming={slot:i,mode:a.mode,spread:100,pointer:hoverPoint,down:null};
 $('aimPanel').hidden=false;$('battleField').classList.toggle('aiming',true);
 $('aimName').textContent=a.key+' · '+a.name+'  /  '+AIM_NAMES[a.mode];
 $('aimText').textContent=aimTips[a.mode];$('radiusControl').hidden=a.mode!=='area';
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
 if(e.pointerType==='mouse')hoverPoint=pointerCopy(e);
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
$('arena').onpointerleave=e=>{if(e.pointerType==='mouse')hoverPoint=null};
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
 const p=meNow();if(!p||p.hp<=0||ended)return;
 cancelAim();orderMove(fieldById(current.map).bases[p.team]);flash('기지로 이동 · 도착하면 초당 '+RECOVERY.base+' EN 충전',1700);sound('charge')
};
$('attack').onclick=attackLocked;$('farm').onclick=selectRobot;$('stop').onclick=()=>{cancelAim();clearLock();ground=null;scene.click=null;send({type:'stop'})};
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||chat.key(e))return;
 if(!current||ended||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.keyCode===229||e.target?.closest?.('input,textarea,[contenteditable=true]'))return;
 const k=e.code?.startsWith('Key')?e.code.slice(3):(e.code==='Space'||e.key==='Spacebar')?' ':e.key.toUpperCase(),i='QWER'.indexOf(k),arrows=['ARROWLEFT','ARROWUP','ARROWRIGHT','ARROWDOWN'];
 if(k===' ')e.preventDefault();
 if(e.repeat&&!arrows.includes(k))return;
 if(i>=0){e.preventDefault();doCast(i)}
 else if(k===' ')attackLocked();
 else if(k==='F'){e.preventDefault();selectRobot()}
 else if(k==='B')$('base').click();
 else if(k==='S')$('stop').click();
 else if(k==='M')$('overview').click();
 else if(k==='ESCAPE'){e.preventDefault();if(scene.aiming)cancelAim();else $('battleExit').click()}
 else if(scene.aiming?.mode==='area'&&['-','+','=','_'].includes(k)){e.preventDefault();tuneRadius(k==='-'||k==='_'?-10:10)}
 else if(arrows.includes(k)){
  e.preventDefault();if(e.repeat&&performance.now()-(scene.lastArrow||0)<85)return;
  scene.lastArrow=performance.now();const p=meNow();if(p)orderMove({x:p.x+130*(Number(k==='ARROWRIGHT')-Number(k==='ARROWLEFT')),y:p.y+130*(Number(k==='ARROWDOWN')-Number(k==='ARROWUP'))})
 }
});
