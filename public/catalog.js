// Per scientist: preferred module, basic projectile, Q behavior, five research modules.
// The modules share resolution primitives, but the item/skill pairs are authored for each discovery.
const rows={
 newton:'0 fall crush|질량 추:인력 집중:vortex|충격 진자:반작용 파동:repel|프리즘:분산광:fan|반사 망원경:반사광:return|관성 수레:등속 활주:haste',
 tesla:'0 arc link|고전압 코일:연쇄 번개:chain|공진 코일:공진 전기장:field|교류 발전기:극성 반전:return|유도 전동기:회전 가속:haste|변압기:승압 방전:beam',
 einstein:'1 lens far|광전관:광전자 방출:fan|중력 렌즈:빛의 굴절:vortex|광시계:시간 팽창:freeze|질량 에너지식:에너지 전환:burst|관성계:좌표 이동:jump',
 curie:'0 ray echo|라듐 시료:잔류 방출:field|폴로늄 표본:알파선:beam|전위계:전하 포집:charge|분리 결정:단계 결정화:freeze|이동 X선 장치:투과 영상:pierce',
 mendeleev:'1 grid link|철 블록:철의 방벽:guard|구리 블록:구리 부메랑:return|수소 블록:수소 연소 폭발:burst|탄소 블록:탄소 결정:freeze|헬륨 블록:헬륨 부력:haste',
 lavoisier:'2 flame burn|산소 용기:연소 전선:field|밀폐 플라스크:질량 보존:guard|정밀 저울:균형 회복:heal|열량계:발열 반응:burst|기체 포집기:기체 팽창:repel',
 darwin:'1 leaf rush|보호색 형질:배경 위장:cloak|등딱지 형질:생존 갑각:guard|부리 표본:먹이 분화:fan|핀치 날개:섬 사이 도약:jump|계통수:가지의 확산:chain',
 mendel:'1 seed pair|완두 종자:대립유전자 쌍:return|교배 실험판:잡종 세대:heal|분리 모형:분리의 법칙:fan|우성 형질:형질 발현:boost|유전 격자:독립 배열:field',
 pasteur:'0 cell cleanse|백신 연구 장치:면역 보호:ward|가열 장치:저온 처리:cleanse|백조목 플라스크:오염 차단:guard|효모 표본:발효 확산:field|관찰 렌즈:미생물 탐지:scan',
 wegener:'0 stone crush|대륙 퍼즐:대륙 집합:vortex|분리 대륙판:대륙 분리:repel|빙하 흔적:빙하의 길:freeze|화석 표본:화석의 대응:chain|판게아 모형:초대륙 방벽:guard',
 hutton:'1 stone burn|침식 단면:골짜기 침식:beam|퇴적층:지층 누적:guard|화성암:관입 폭발:burst|부정합면:기록의 공백:jump|지질시계:암석 순환:return',
 tharp:'2 wave far|측심기:해저 탐색:scan|해령 모형:해저 융기:repel|수심도:등심선 파동:field|열곡 지도:중앙 열곡:vortex|음향 단면:왕복 음파:return',
 young:'0 wave pair|이중 슬릿:두 파원:fork|경로차 판:상쇄 지대:freeze|간섭 스크린:밝은 무늬:field|색광 원판:삼색 분산:fan|파면 거울:반사 간섭:return',
 faraday:'2 arc charge|자석 막대:자속 집중:vortex|유도 고리:유도 전류:chain|회전 원판:발전 회복:charge|차폐 상자:전기장 차폐:guard|전기분해조:이온 이동:fan',
 bohr:'0 ray far|가시광 전이판:발머 광자열:fork|자외선 전이판:라이먼 섬광:beam|흡수선 필터:광자 흡수:charge|궤도 모형:준위 이동:jump|스펙트럼 관:선 스펙트럼:fan',
 maxwell:'1 wave link|변위 전류판:전기장 연결:chain|전자기파 편광판:횡파 발사:beam|자속 고리:폐곡선:return|축전기:전하 축적:charge|색채 원판:삼색 광장:field',
 boyle:'1 vapor crush|압축 실린더:고압 분출:beam|진공 펌프:감압 흡입:vortex|유리관:밀폐 장벽:guard|기체 주사기:등온 팽창:repel|압력계:압력 급변:burst',
 lechatelier:'1 pair charge|농도 조절기:농도 구배:vortex|가역 반응기:평형 복원:heal|온도 조절기:열 흡수:cleanse|고압 반응기:부피 감소:freeze|평형 추:정반응과 역반응:return',
 hodgkin:'1 grid fork|X선 관:회절 무늬:fan|인슐린 모형:구조 복원:heal|밀도 지도:결정 초점:scan|분자 격자:결정 보호:ward|비타민 결정:결정면 반사:return',
 avogadro:'0 pair pair|분자 쌍:이원자 분자:fork|기체 풍선:동일 부피:repel|분자 모형:분자 대열:fan|기체 용기:용기 보호:guard|기체 밀도계:밀도 분포:field',
 schleiden:'2 cell crush|표피 표본:표피 보호:guard|분열 조직:세포 증식:field|세포벽 모형:조직 방벽:ward|식물 표본:발아 회복:heal|초점 렌즈:조직 관찰:scan',
 ingenhousz:'1 leaf charge|녹색 잎:빛 포집:charge|수초 표본:산소 방울:heal|차광막:그늘 형성:cloak|투명 용기:기체 포집:ward|햇빛 거울:집광:beam',
 mcclintock:'1 helix echo|옥수수 낟알:색소 반점:field|전이 인자:위치 교환:jump|억제 인자:발현 억제:freeze|염색체 지도:유전 표지:scan|전이 표지:삽입과 이탈:return',
 fleming:'1 cell burn|배양 접시:억제환:field|푸른곰팡이:오염 억제:cleanse|리소자임:분해 반응:beam|여과액:보호 여과:ward|집락 표본:집락 분기:chain',
 lehmann:'0 stone pierce|내핵 단면:내핵 관통:pierce|지진 기록지:도달 시간차:echo|외핵 모형:굴절 경로:fork|경계면:반사파:return|관측망:그림자대 관측:scan',
 lorenz:'0 spiral fork|대류 세포:순환 회복:heal|나비 날개:작은 교란:echo|쌍대 소용돌이:대류 분기:fork|초깃값 기록:궤도 이탈:jump|기상 모형:대류 흡입:vortex',
 kepler:'1 orbit far|타원 궤도:초점 회귀:return|면적 시계:근일점 가속:haste|주기 측정기:공전 동기화:freeze|태양 초점:초점 중력:vortex|행성 관측표:행성 정렬:beam',
 hess:'2 wave crush|해령 단면:해저 확장:repel|해구 모형:섭입 유도:vortex|현무암 표본:새 지각:guard|측심 음파:해저 주사:scan|해저 지형도:확장축:field',
 hawking:'0 lens burn|사건 지평선:탈출 한계:vortex|복사 스펙트럼:열복사:fan|증발 모형:마지막 섬광:burst|시공간 도표:빛원뿔:freeze|양자장:복사 잔향:echo',
 galileo:'1 fall far|경사면:구름 가속:haste|포물선 장치:포물선 낙하:lob|망원경:목성 관측:scan|금성 위상판:위상 변화:return|진자:진자 운동:freeze',
 rutherford:'1 ray pierce|금박:대각 산란:fan|알파선원:직진 입자:pierce|섬광판:산란 검출:scan|핵 모형:집중 전하:repel|붕괴 시계:반감 신호:echo',
 heisenberg:'0 grid echo|행렬 배열:순서 교환:return|위치 분포:위치 국소화:freeze|운동량 분포:운동량 확산:fan|파동 묶음:묶음 이동:jump|관측창:분포 측정:scan',
 schrodinger:'0 wave fork|장벽 모형:터널링 광선:pierce|퍼텐셜 우물:구속 상태:freeze|정상파:확률 마디:field|중첩 상태:두 성분:fork|파동 묶음:파동 전파:jump',
 feynman:'1 spiral fork|광자선:가상 광자 교환:chain|경로 적분판:경로 합산:heal|상호작용점:꼭짓점 분기:fork|반입자선:반대 경로:return|진폭 화살표:진폭 합성:burst',
 dalton:'1 pair pair|원자 기호판:기호 연쇄:chain|원자 모형:단단한 구체:guard|화합물 표:정수비 분열:fan|분압계:부분 압력:repel|배수 비례판:두 번째 결합:echo',
 bunsen:'0 flame burn|분광기:불꽃 분광:fan|버너:고온 불꽃:field|루비듐 표본:적색 섬광:beam|세슘 표본:청색 잔광:echo|기체 포집관:기체 팽창:repel',
 arrhenius:'0 arc link|양이온:양극성 분리:fork|음이온:전하 이동:chain|활성화 장벽:활성화 도약:jump|온도 조절기:속도 증가:haste|전해질 용액:이온 확산:field',
 lewis:'0 pair charge|공유 전자쌍:공유 보호:ward|비공유 쌍:전자 공여:heal|점 구조:전자 분산:fan|옥텟 모형:안정 껍질:guard|배위 결합:전자쌍 연결:chain',
 joliot:'0 ray echo|알루미늄 표적:지연 방출:echo|알파 입자원:조사선:beam|양전자 검출기:신호 추적:scan|동위원소:잔류 신호:field|반응 생성물:입자 분리:fork',
 hooke:'1 spiral crush|용수철:복원력:return|코르크 절편:세포 격벽:guard|현미경:확대 관찰:scan|탄성 추:탄성 반발:repel|늘어난 용수철:원점 복귀:vortex',
 linnaeus:'0 leaf link|분류표:분류군 연결:chain|이명법 표찰:종 식별:scan|표본 상자:분류 보관:guard|꽃 표본:꽃잎 산개:fan|계층 도해:분류 경계:freeze',
 jenner:'1 seed cleanse|관찰 기록지:추적 관찰:scan|접종 기록:예방 보호:ward|면역 모형:방어 기억:guard|우두 연구 자료:회복 지원:heal|비교 관찰표:상태 회복:cleanse',
 franklin:'0 helix fork|회절 사진:교차 회절:fork|X선 광원:섬유 관통:pierce|A형 섬유:구조 응축:freeze|B형 섬유:수화 전환:jump|인산 골격:나선 보호:guard',
 margulis:'0 cell charge|미토콘드리아:ATP 공급:charge|엽록체:광합성 지원:heal|공생 모형:공동 보호:ward|세포막:선택적 차단:guard|세포 계통도:공생 확산:chain',
 anning:'1 stone crush|암모나이트:나선 궤적:return|어룡 화석:해양 돌진:jump|수장룡 표본:장거리 포획:vortex|화석층:퇴적 방어:guard|해안 지층:침식 낙하:lob',
 moho:'0 wave pierce|지진계:두 도달파:echo|지각 모형:경계 반사:return|맨틀 단면:굴절 도약:jump|관측소 기록:진앙 탐색:scan|불연속면:파동 분리:fork',
 koppen:'0 vapor burn|열대 기후도:열대 호우:field|건조 기후도:건조 지대:slow|온대 기후도:온난 회복:heal|냉대 기후도:동결:freeze|한대 기후도:빙설 장벽:guard',
 leavitt:'1 pulse echo|주기 기록판:맥동 광원:echo|광도 곡선:주기 회복:heal|변광성 사진판:변광성 탐색:scan|표준 촛불:광도 강화:boost|거리 눈금:거리 광선:beam',
 hubble:'0 orbit far|적색편이 관측기:거리 증폭:beam|팽창 모형:은하 후퇴:repel|은하 분류표:은하 분기:fork|세페이드 관측판:거리 측정:scan|은하 지도:은하단:vortex'
};
// kind, aim, base power, range, cooldown, radius/width, behavior
const specs={
 guard:['shield','instant',220,0,10,65,'6초간 자신에게 보호막'],
 ward:['ward','instant',125,0,12,235,'주변 아군에게 5초간 보호막'],
 haste:['haste','instant',40,0,11,90,'4초간 이동 속도 +40%'],
 boost:['boost','instant',20,0,12,95,'5초간 기본 공격력 +20%'],
 cloak:['cloak','instant',3,0,13,80,'3초간 은신 · 접근, 피격, 공격 시 드러남'],
 charge:['charge','instant',45,0,15,180,'주변 아군 45 EN 충전 · 자신 순증 15 EN'],
 heal:['teamheal','instant',159,0,10,210,'주변 아군 회복'],
 cleanse:['cleanse','instant',106,0,11,200,'주변 아군 회복 및 둔화·속박 해제'],
 beam:['damage','line',162,370,8,32,'직선으로 첫 적 타격 · 거리에 비례해 최대 25% 추가 피해'],
 pierce:['damage','line',114,355,10,33,'장애물을 투과하며 경로의 적을 모두 공격'],
 return:['damage','line',82,330,9,43,'왕복 경로를 두 번 타격 · 돌아올 때의 위치로 재판정'],
 chain:['damage','enemy',129,285,9,162,'첫 적에서 인접한 적 둘에게 감쇠하며 전달'],
 jump:['dash','dash',102,226,9,96,'지정한 곳으로 도약해 주변 공격'],
 freeze:['aoe','area',90,299,11,98,'적을 1.35초 동안 제자리에 묶음'],
 slow:['aoe','area',110,310,9,125,'적의 이동 속도를 3초 동안 감소'],
 field:['aoe','area',43,314,11,125,'지정 구역에 3초간 4회 피해'],
 scan:['aoe','area',85,390,13,155,'5초간 지정 위치의 시야 확보 · 은신 감지'],
 vortex:['aoe','area',107,278,11,124,'중심으로 최대 84만큼 끌어당김'],
 repel:['aoe','area',122,265,10,121,'중심에서 바깥으로 92만큼 밀어냄'],
 burst:['aoe','area',161,302,12,127,'중심부에 추가 폭발 피해'],
 lob:['aoe','area',174,362,9,118,'장애물 위로 쏘아 0.6초 뒤 낙하'],
 echo:['aoe','area',96,320,10,120,'1초 뒤 같은 지점에 75% 추가 피해'],
 fan:['damage','cone',139,262,8,132,'넓은 부채꼴 안의 모든 적 타격'],
 fork:['damage','line',115,335,9,25,'세 갈래 궤적으로 퍼져 나가는 공격']
};
export const CHIPS=Object.fromEntries(Object.entries(rows).map(([id,row])=>{
 const [meta,...items]=row.split('|'),[fav,shot,q]=meta.split(' ');
 return [id,{fav:+fav,shot,q,items:items.map((it,index)=>{
  const [item,name,mod]=it.split(':'),[kind,mode,amount,range,cd,radius,desc]=specs[mod];
  return {item,name,mod,kind,mode,amount,range,cd,radius,width:radius,arc:Math.PI*.59,index,desc,key:'W',energyCost:30,unlockLevel:3};
 })}];
}));
export const PRICES=[0,200,450,800,1300],RANKS=['없음','보통','상급','고급','전설'],BOOST=[0,2,4,7,10];
export const POTIONS=[['체력',80,'최대 체력의 25% 회복'],['에너지',100,'최대 EN의 30% 회복'],['속도',120,'8초간 이동 속도 +25%']];
export const SLOTS=['공격력','방어력','W 변형','체력','에너지','속도'];
export const PINGS=[['공격','#ff7361'],['위험','#ffc04a'],['이동','#68bcff'],['지원','#56f7a6'],['적 실종','#cf97ff'],['후퇴','#ebedf3']];
export const bonuses={crush:'충격으로 밀어냄',link:'주변 한 명에게 전도',far:'먼 적에게 더 강함',echo:'지연 잔향',fork:'좌우 광선 추가',burn:'잔류 피해',pair:'2차 충격',cleanse:'자신의 둔화 해제',rush:'돌진 후 가속',charge:'적중 시 EN 회수',pierce:'진로의 장애물 관통'};
export const motions={fall:'포물선 투척',arc:'방전',lens:'집속',ray:'직선 조사',grid:'격자 전개',flame:'불꽃 분사',leaf:'잎 회전',seed:'씨앗 투척',cell:'입자 확산',stone:'지층 타격',wave:'파동 방사',pair:'쌍입자 방사',vapor:'기체 분출',helix:'나선 진동',spiral:'원운동',orbit:'궤도 회전',pulse:'맥동'};
export function initKit(){
 return {rp:150,earned:0,spent:0,gear:[0,0],w:-1,bag:[0,0,0],bought:[0,0,0],assists:0,streak:0,damage:0,taken:0,healed:0,log:[],lastDeath:null,recall:0,invuln:0,root:0,rush:0,fury:0,veil:0,swift:0,rev:0};
}
export function offer(p,slot,n=0,lab=false){
 if(!Number.isInteger(n)||!Number.isInteger(slot)||slot<0||slot>5)return null;
 let title,desc,cost,problem='',previous='';
 if(slot<2){
  if(n<0||n>4)return null;
  const old=p.gear[slot];
  if(old)previous=RANKS[old]+' '+SLOTS[slot];
  const credit=Math.floor(PRICES[old]*.55);
  cost=PRICES[n]-(n>old?PRICES[old]:credit);
  title=n?RANKS[n]+' '+SLOTS[slot]:SLOTS[slot]+' 판매';
  desc=n?(slot?'받는 피해 −':'공격 피해 +')+BOOST[n]+'%'+(old&&n<old?' · 판매 환급 포함':''):'정가의 55% 환급 · 소수점 버림';
  if(n===old)problem=n?'장착 중':'빈 슬롯';
 }else if(slot===2){
  const it=CHIPS[p.hero].items[n];if(!it)return null;
  previous=CHIPS[p.hero].items[p.w]?.name||'기본 W';
  title=it.item;desc=it.name+' · '+it.desc;cost=300;
  if(p.level<3)problem='Lv.3에 W 해금';
  else if(p.w===n)problem='장착 중';
 }else{
  if(n!==0)return null;
  const [label,price,effect]=POTIONS[slot-3];
  title=label+' 포션';desc=effect;cost=price;
  if(p.bag[slot-3]>=2)problem='보유 한도';
  else if(p.bought[slot-3]>=2&&!lab)problem='이번 생 구매 완료';
 }
 if(lab)cost=0;
 if(cost>p.rp&&!problem)problem='RP 부족';
 return {title,desc,cost,problem,previous};
}
export function trade(p,slot,n,rev,lab){
 const deal=offer(p,slot,n,lab);
 if(!deal||deal.problem||rev!==p.rev)return false;
 p.rp-=deal.cost;p.spent+=deal.cost;p.rev++;
 if(slot<2)p.gear[slot]=n;
 else if(slot===2)p.w=n;
 else {p.bag[slot-3]++;p.bought[slot-3]++}
 return true;
}
