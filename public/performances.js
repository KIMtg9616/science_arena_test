// Authored animation scenes. One entry per scientist and cast; no inferred fallback.
// t = normalized animation time, d = initial expansion, h = peak, v = time remaining,
// a = phase, P/B = primary and secondary light, W = highlight, T = full turn.
// The brush interface in skillfx.js works in local world space, radius 100.
export const scores={

 // 아이작 뉴턴
 'newton/Q':{name:'중력 충격',tone:'brass',route:'-',draw({N,d,W,P,B,arc,arrow}){
   N(5,i=>{const y=28*i-56;arrow(-69,y*.42,34+48*d-Math.abs(y)*.47,y*d,i%2?P:B,4)});
   arc(9,0,65*d,-1,2,W,4)
 }},
 'newton/W':{name:'관성 방벽',tone:'iron',route:'-',draw({N,pair,h,P,B,ray,panel,arrow}){
   pair(j=>{panel(j*(65-16*h),2,16,104,j*.15);arrow(j*96,8,j*65,8,B)});
   N(3,i=>ray(-38,29+i*7,37,29+i*7,P,2))
 }},
 'newton/E':{name:'인력장',tone:'space',route:'bend',draw({s,h,a,W,P,B,radial,curve,orb,arrow}){
   orb(0,4,15+7*h,B);
   radial(5,a*.4,i=>{curve(q=>[86-62*q,22*s(q*4+a)],i%2?P:B);arrow(42,3,16,0,W)})
 }},
 'newton/R':{name:'중력 우물',tone:'azure',route:'-',draw({N,s,c,t,v,a,W,P,B,curve,orb,ring,star}){
   N(9,i=>{const k=(i/9+t)%1;ring(0,64*k-56,99-82*k,32-24*k,-.16,P,1+2*k)});
   N(7,i=>curve(q=>[(101-88*q)*c(i*.9+q),-56+119*q+(33-27*q)*s(i*.9+q)],B,1.6));
   orb(0,53,14,B);
   N(7,i=>star(84*v*c(i+a),54-98*v+26*v*s(i+a),6,W))
 }},
 'newton/W1':{name:'인력 집중',tone:'violet',route:'-',draw({polar,h,a,P,B,radial,curve,disc,orb,star}){
   radial(3,a,i=>{curve(q=>polar(91-78*q,2.9*q),i?P:B,4);orb(62,0,8+3*h,B)});
   disc(0,0,14,'#160926');
   star(0,0,12)
 }},
 'newton/W2':{name:'반작용 파동',tone:'copper',route:'-',draw({N,pair,d,W,B,path,arrow}){
   const x=19+67*d;
   pair(j=>{arrow(0,0,x*j,0);N(3,i=>path([[j*(x-23-i*12),-40],[j*(x-2-i*12),0],[j*(x-23-i*12),40]],i===0?W:B,4-i))})
 }},
 'newton/W3':{name:'분산광',tone:'glacial',route:'-',draw({N,hue,d,W,ray,polygon}){
   polygon(-40,0,28,3,-1.57);
   ray(-90,0,-58,0,W,7);
   N(7,i=>ray(-33,0,57+36*d,19*(i-3)*d,hue[i],4))
 }},
 'newton/W4':{name:'반사광',tone:'sun',route:'pendulum',draw({pair,a,W,P,B,at,ray,arc,star}){
   at(0,0,a,()=>{arc(-14,0,58,-1.27,2.54,P,9);ray(-54,0,42,0,W,4);pair(j=>ray(8,0,35,42*j,B,4));star(7,0,18)})
 }},
 'newton/W5':{name:'등속 활주',tone:'mist',route:'-',draw({N,t,P,B,ray,polygon}){
   N(4,i=>{const y=17*i-16,x=146*((t+i*.22)%1)-73;ray(x-42,y,x,y,P,i+2);polygon(x,y,7,4,0,B)})
 }},

 // 니콜라 테슬라
 'tesla/Q':{name:'교류 방전',tone:'volt',route:'spark',draw({N,c,a,W,P,B,orb,star,zap}){
   N(4,i=>{const x=66*c(a+i*1.57);zap(0,0,x,i*33-50,i%2?P:B,3,i);star(x,i*33-50,11,W)});
   orb(0,0,12)
 }},
 'tesla/W':{name:'유도 충전',tone:'azure',route:'-',draw({N,pair,s,a,W,P,B,ring,zap}){
   N(7,i=>ring(0,45-i*12,45+8*s(a+i),11,-.08,i%2?P:B,2));
   pair(j=>zap(j*43,42,j*51,-48,W,2,j))
 }},
 'tesla/E':{name:'전자기 도약',tone:'ion',route:'fold',draw({pair,d,a,W,P,B,star,zap,burst}){
   pair(j=>{zap(-85,j*32,79,-j*29,P,5,j);star(j*66,-j*28,14,B,a)});
   burst(0,0,6,59*d,.6,W)
 }},
 'tesla/R':{name:'공명 폭풍',tone:'volt',route:'-',draw({N,s,c,T,t,a,W,P,B,dim,halo,zap,burst}){
   N(5,i=>{const x=74*c(i*2.4),y=45*s(i*2.4),u=(i*.31+2*t)%1;
   dim(s(u*T/2),()=>{zap(x*.6,-156+16*i%5,x,y,i%2?P:B,2.8,i);zap(x,y,x+26*s(a+i),y-49,W,2,i);burst(x,y,6,23+25*u,a,P);halo(x,y,39,B)})});
   N(6,i=>zap(82*c(i*1.047),46*s(i*1.047),82*c((i+1)*1.047),46*s((i+1)*1.047),B,1.23,i))
 }},
 'tesla/W1':{name:'연쇄 번개',tone:'mist',route:'spark',draw({pair,a,P,B,orb,star,zap}){
   pair(j=>{zap(-69,0,4,j*39,P,4,j);zap(4,j*39,75,0,B,2,j);orb(4,j*39,8)});
   star(-66,0,18,B,a)
 }},
 'tesla/W2':{name:'공진 전기장',tone:'ion',route:'-',draw({N,s,a,W,P,B,curve,orb,zap}){
   N(6,i=>{const x=i*30-75;curve(q=>[x+8*s(a+q*15+i),56-112*q],i%2?P:B,2);orb(x,35*s(a+i),6,W)});
   zap(-80,18,80,-18)
 }},
 'tesla/W3':{name:'극성 반전',tone:'ruby',route:'sine',draw({pair,a,W,P,B,at,ray,orb,zap}){
   at(0,0,a,()=>{pair(j=>{orb(j*30,0,20,j>0?P:B);ray(j*30-12,0,j*30+12,0,W,4)});ray(30,-12,30,12,W,4);zap(-10,0,10,0,W)})
 }},
 'tesla/W4':{name:'회전 가속',tone:'brass',route:'-',draw({a,W,P,B,radial,ring,arc,prism}){
   radial(7,a*1.8,i=>{arc(0,0,53,.07,.63,i%2?P:B,4);prism(27,2,34,7,1.98,i%2?P:B)});
   ring(0,0,28,28,0,W)
 }},
 'tesla/W5':{name:'승압 방전',tone:'violet',route:'laser',draw({N,d,W,P,B,flash,zap,burst}){
   N(3,i=>zap(-27+i*27,-109+i*19,0,32,i===1?W:P,6-i,i));
   flash(0,42,138,24);
   burst(0,27,9,84*d,.2,B)
 }},

 // 알베르트 아인슈타인
 'einstein/Q':{name:'광자 펄스',tone:'sun',route:'pearl',draw({N,s,a,P,B,halo,ray,star}){
   N(4,i=>{const x=24*i-41;star(x,44*s(a+1.5*i),16-i,P,a*.5);ray(x-21,0,x,44*s(a+1.5*i),B)});
   halo(0,0,51,P)
 }},
 'einstein/W':{name:'시간 지연',tone:'dusk',route:'ripple',draw({N,polar,T,v,W,B,ray,orb,ring}){
   ring(0,0,54,48,-.2);
   N(12,i=>ray(...polar(42,i*T/12),...polar(48,i*T/12),B));
   ray(0,0,...polar(38,1.57-4*v*v),W,4);
   ray(0,0,13,-22,B,5);
   orb(0,0,6)
 }},
 'einstein/E':{name:'시공간 도약',tone:'space',route:'bend',draw({N,s,t,h,a,P,B,ring,star}){
   N(6,i=>{const z=(i/6+t)%1;ring(-74+148*z,0,10+8*z,44*h+9,z*.9,P,3);star(-74+148*z,46*s(a+i),7,B)})
 }},
 'einstein/R':{name:'곡률장',tone:'dusk',route:'-',draw({N,pair,h,W,P,B,curve,disc,ring}){
   pair(j=>N(9,i=>curve(q=>{const x=186*q-93,y=22*i-88,r=.019*Math.sqrt(x*x+y*y),k=1-.7*h*Math.exp(-r*r);return j<0?[x*k,y*k*.78+32*(1-k)]:[y*k,x*k*.78+32*(1-k)]},j<0?P:B,1.48)));
   disc(0,20,18*h,'#180e3d');
   ring(0,20,26*h,10*h,-.24,W,3)
 }},
 'einstein/W1':{name:'광전자 방출',tone:'sun',route:'-',draw({N,t,P,B,ray,orb,panel}){
   panel(-40,0,13,95,.13,B);
   N(6,i=>{const z=(t+.32*i)%1;ray(-41,i*13-34,-41+112*z,23*(i-2)*z,P,2);orb(-41+112*z,23*(i-2)*z,7,B)})
 }},
 'einstein/W2':{name:'빛의 굴절',tone:'azure',route:'-',draw({pair,s,t,h,W,P,B,curve,orb,star}){
   pair(j=>{curve(q=>[-94+188*q,j*(8+47*h*s(q*3.142)**4)],j<0?P:B,4);star(180*t-90,j*(8+47*h**5),11,W)});
   orb(0,0,22,P)
 }},
 'einstein/W3':{name:'시간 팽창',tone:'glacial',route:'-',draw({pair,c,t,a,W,P,B,path,star,panel}){
   pair(j=>{panel(0,j*49,91,9,0,P);path([[-40,-49*j],[0,49*j],[40,-49*j]],B,2)});
   star(-40+80*t,-47*c(2*a),14,W)
 }},
 'einstein/W4':{name:'에너지 전환',tone:'fire',route:'-',draw({N,polar,ease,t,c,s,W,P,B,pair,dim,curve,orb,arc}){
   // Two opposite streams wind together. The shell follows the blast front,
   // which breaks into glowing fragments rather than a solid geometric star.
   const k=ease(t*4.5),z=ease((t-.15)*2.15);
   dim(1-ease((t-.13)*3.4),()=>pair(j=>{
    const track=q=>polar(8+(1-k)*67+37*q,j*1.57+t*8-q*1.7);
    curve(track,j>0?'#ffc530':'#c072ff',1.85,18);orb(...track(0),6,W)
   }));
   dim(1-z*.83,()=>N(5,i=>arc(0,0,9+z*(77+9*s(i*3)),i*1.257+z,.26+.19*c(i),i%2?B:'#c469ff',1.45)));
   dim(z*(1-t),()=>N(9,i=>orb(...polar(20+z*(63+16*c(i)),i*2.39+.3*z),1.65+i%3*.67,i%3?B:P)))
 }},
 'einstein/W5':{name:'좌표 이동',tone:'glacial',route:'steps',draw({d,v,a,W,B,at,polygon,arrow}){
   at(-41+82*d,0,.67*v,()=>{arrow(-58,0,54,0);arrow(0,52,0,-49,B);arrow(-39,-31,36,34,W);polygon(0,0,16,4,a)})
 }},

 // 마리 퀴리
 'curie/Q':{name:'발광 펄스',tone:'jade',route:'beads',draw({N,s,c,d,a,W,P,B,ray,orb,star}){
   N(12,i=>{const x=67*c(i*2.4)*d,y=55*s(i*2.4)*d;orb(x,y,3+5*s(i+a)**2,i%2?P:B);ray(x*.5,y*.5,x,y,P,1.7)});
   star(0,0,24,W,a)
 }},
 'curie/W':{name:'차폐막',tone:'jade',route:'-',draw({N,pair,s,d,a,W,P,B,ray,facet,arc,star}){
   pair(j=>{const x=j*(59-18*d);
   facet([[x-9*j,-57],[x+24*j,-74],[x+29*j,39],[x,58]],j<0?B:P,'98');
   N(4,i=>{ray(j*99,i*19-36,x+24*j,i*19-27,B,2);star(x+j*24,i*19-27,4+8*s(a+i)**2,W)})});
   arc(0,14,56,.55,2.04,P,5)
 }},
 'curie/E':{name:'방출 영역',tone:'iris',route:'-',draw({N,rnd,s,c,h,a,W,P,B,star,flash}){
   N(12,i=>{const r=74*Math.sqrt(i/12),x=c(i*2.4)*r,y=s(i*2.4)*r*.76;flash(x,y,(31+43*rnd(i))*h,5+i%4*3,i%2?P:B);star(x,y-22*h,7,W,a)})
 }},
 'curie/R':{name:'방사선 폭발',tone:'neon',route:'-',draw({N,t,h,a,W,P,B,radial,halo,facet,orb,arc,star}){
   radial(3,a*.55,i=>{facet([[17,-7],[53,-66],[90,-27],[95,11],[61,53],[18,7]],i===2?P:B,'54');
   arc(0,0,85,-.87,1.58,P,4);
   N(8,j=>{const z=(j/8+t*2)%1;star(20+z*69,(j-3)*13*z,5+4*z,B,z)})});
   orb(0,0,14+4*h,W);
   halo(0,0,63)
 }},
 'curie/W1':{name:'잔류 방출',tone:'jade',route:'-',draw({N,rnd,s,c,t,a,P,B,orb,ring}){
   N(9,i=>{const x=73*c(i*2.4)*rnd(i+1),y=59*s(i*2.4);ring(x,y,13+7*s(a+i),7,.2,B);orb(x,y-49*((i/8+t)%1),6,P)})
 }},
 'curie/W2':{name:'알파선',tone:'ember',route:'rays',draw({N,pair,s,a,P,B,orb,arc}){
   N(2,i=>N(2,j=>orb(27*i-14+11*s(a),27*j-14,14,i===j?P:B)));
   pair(j=>arc(0,0,55,a+j*1.57,1.3,B,4))
 }},
 'curie/W3':{name:'전하 포집',tone:'ion',route:'-',draw({N,polar,d,W,P,B,ray,arc,arrow,zap}){
   arc(0,6,59,-3.14,3.14);
   N(7,i=>ray(...polar(48,-i*.52),...polar(56,-i*.52),B));
   arrow(0,5,...polar(53,-2.9+2.7*d),W,4);
   zap(-48,23,48,23,P,2)
 }},
 'curie/W4':{name:'단계 결정화',tone:'mist',route:'-',draw({N,ease,s,c,t,a,P,B,at,polygon,prism}){
   N(4,i=>{const k=ease(t*3-i*.36);at(48*c(1.57*i),34*s(1.57*i),i*.6,()=>polygon(0,0,25*k,6,a*.25,i%2?B:P));prism(0,13,89*k,11,(i-1.5)*.55)})
 }},
 'curie/W5':{name:'투과 영상',tone:'azure',route:'rungs',draw({N,t,W,P,B,ray,arc}){
   N(5,i=>{const y=i*22-44;ray(-50,y,50,y,B,1.2);arc(0,y-13,28,.3,2.54,P,3)});
   ray(-59,-51+102*t,59,-51+102*t,W,5)
 }},

 // 드미트리 멘델레예프
 'mendeleev/Q':{name:'원소 반응',tone:'fire',route:'steps',draw({N,s,t,d,P,B,block,burst}){
   N(3,i=>{const k=(t+i/3)%1;block(74*k-43,51-68*s(k*3.14),21,23,i%2?B:P)});
   burst(0,0,7,55*d,.87,B)
 }},
 'mendeleev/W':{name:'규칙 배열',tone:'brass',route:'-',draw({N,s,c,t,h,v,W,P,B,at,ray,star,panel}){
   N(9,i=>{const k=i*.698+t*1.8,x=69*c(k),y=41*s(k);
   if(i===4){star(x,y,13+9*h,W);return}at(x,y,.12*s(k),()=>{panel(0,0,24,29,0,i%3?P:B);N(i%3+1,j=>ray(-6,j*6-5,6,j*6-5,W,2))})});
   panel(0,-14-59*v,26,32,-.28*v,B)
 }},
 'mendeleev/E':{name:'반응 억제',tone:'iris',route:'helix',draw({pair,v,a,P,B,orb,arc,prism}){
   pair(j=>{arc(0,0,53,a*.3+j*1.57,2.3,P,5);prism(51*j,9,56,15,-1.57*j,B)});
   orb(0,0,12+7*v)
 }},
 'mendeleev/R':{name:'원소 연쇄',tone:'copper',route:'-',draw({N,hue,s,t,d,W,block,flash,trail}){
   N(4,i=>N(7,j=>{if(i===0&&j>0&&j<6||i===1&&j===2)return;const x=j*25-75,y=i*27-52,k=(t*2-i*.18-j*.09+3)%1;block(x,y,21,8+22*k,hue[j],5);if(k>.75)flash(x,y,103*k,16,hue[j])}));
   trail(q=>[q*166-83,16+13*s(18*q)],W,3,d)
 }},
 'mendeleev/W1':{name:'철의 방벽',tone:'iron',route:'-',draw({N,d,W,P,B,at,orb,polygon,block}){
   N(5,i=>{const j=i-2;
   at(j*(46-19*d),46-4*j*j,-.16*j,()=>{block(0,0,25,(56+7*j*j)*d,P,6);N(3,k=>orb(0,-9-19*d*k,3,B))})});
   polygon(0,16,19,4,0,W)
 }},
 'mendeleev/W2':{name:'구리 부메랑',tone:'copper',route:'bend',draw({a,P,B,at,path,facet,orb,arc}){
   at(0,0,a*1.9,()=>{orb(0,0,9,B);for(let i=0;i<3;i++){const u=2.0944*i;arc(0,0,69,u,.86,P,2.3);arc(0,0,64,u+.2,.39,B,1.7)}})
 }},
 'mendeleev/W3':{name:'수소 연소 폭발',tone:'azure',route:'-',draw({ease,t,h,v,a,W,P,B,radial,orb,star,burst,flame}){
   const k=ease((t-.12)*2);
   radial(9,a*.18,i=>{flame(0,-17,47*h,7,0,i%2?P:'#ffc586');orb(0,-83*k,4*v,W)});
   burst(0,0,21,95*k,.2,'#ffaf46',1);
   star(0,0,38*h,B)
 }},
 'mendeleev/W4':{name:'탄소 결정',tone:'dusk',route:'-',draw({N,d,a,W,P,B,ray,path,orb,polygon}){
   const pts=[[0,-77],[-62,-21],[63,-21],[-42,42],[39,42],[0,12],[0,78]];
   N(6,i=>{const [x,y]=pts[i<5?i:6];ray(0,12,x,y*d,P,4);orb(x,y*d,10,B)});
   path([pts[0],pts[1],pts[3],pts[6],pts[4],pts[2],pts[0]],B,4);
   ray(-61,-21,61,-21,W);
   polygon(0,12,25,4,a*.48,P)
 }},
 'mendeleev/W5':{name:'헬륨 부력',tone:'violet',route:'-',draw({N,s,t,a,W,P,B,ray,ring,arc}){
   N(9,i=>{const u=(t*1.4+i/9)%1,x=(i%2?-1:1)*(41+13*s(a+i)),y=57-165*u;ring(x,y,6+11*u,6+13*u,0,i%2?P:B);arc(x,y,3+9*u,-2.93,.91,W,2);ray(x,21+y,x,y+34,P,1.4)})
 }},

 // 앙투안 라부아지에
 'lavoisier/Q':{name:'산화 반응',tone:'fire',route:'-',draw({N,d,h,P,B,arc,flame}){
   N(7,i=>flame(-43+i*14,(i-3)*9,45+69*h,10,1.57+(i-3)*.29,i%2?P:B));
   arc(-36,0,85*d,-.78,1.56,P,5)
 }},
 'lavoisier/W':{name:'보존 방패',tone:'sun',route:'-',draw({N,pair,P,B,at,ray,orb,ring}){
   pair(j=>{at(48*j,-10,j*.5,()=>{ring(0,0,15,56,0,P,4);N(3,i=>orb(0,31*(i-1),8,B))});ray(0,36,44*j,26,P)});
   orb(0,35,8)
 }},
 'lavoisier/E':{name:'열 교환',tone:'ore',route:'pair',draw({pair,s,t,h,a,W,P,B,curve,star,flash}){
   pair(j=>{curve(q=>[j*(81-162*q),32*s(q*6+a+j)],j<0?P:B,6);star(j*78*(1-2*t),32*s(t*6+a+j),14,j<0?P:B)});
   flash(0,38,90*h,10,W)
 }},
 'lavoisier/R':{name:'균형 반응',tone:'brass',route:'-',draw({N,pair,s,h,v,a,W,P,B,ray,path,ring,star,polygon,flame}){
   const y=37*v*s(2*a);
   ray(-65,-39-y,65,-39+y,W,5);
   polygon(0,-41,14,3,-1.57);
   pair(j=>{const Y=29+j*y;path([[j*65-23,Y],[j*65,Y-68],[j*65+23,Y]],B);ring(j*65,Y,27,10,0,P,4);flame(j*65,Y,54*h,14,0,j>0?B:P)});
   N(5,i=>star(0,-32+i*17,6,P))
 }},
 'lavoisier/W1':{name:'연소 전선',tone:'ember',route:'-',draw({N,rnd,t,h,P,B,ray,flame}){
   N(11,i=>{const x=143*t-70;flame(x-29*rnd(i),i*12-53,51*h+16,10,1.3,P);ray(-67,12*i-53,x,12*i-53,B,1)})
 }},
 'lavoisier/W2':{name:'질량 보존',tone:'mist',route:'-',draw({N,pair,s,c,a,W,P,B,ray,orb,block}){
   pair(j=>{block(41*j,38,31,38+18*j*s(a),j<0?B:P);ray(0,48,44*j,48,W)});
   N(6,i=>orb(49*c(a+i),-24+22*s(a+i),6,i%2?B:P))
 }},
 'lavoisier/W3':{name:'균형 회복',tone:'jade',route:'-',draw({pair,h,W,P,B,star,arrow,leaf}){
   pair(j=>{leaf(53*j,37,71,-1.57-j*.34,j<0?B:P);arrow(49*j,13,6*j,-9,W)});
   star(0,-9,15+12*h)
 }},
 'lavoisier/W4':{name:'발열 반응',tone:'lava',route:'-',draw({N,s,c,t,d,h,a,W,P,B,curve,burst,flame}){
   N(7,i=>{const z=(t+i*.23)%1;curve(q=>[74*c(i)+12*s(q*11+a),31-119*q*z],i%3?B:P,3)});
   flame(0,34,123*h,37);
   burst(0,21,16,79*d,.2,W)
 }},
 'lavoisier/W5':{name:'기체 팽창',tone:'glacial',route:'-',draw({N,rnd,s,c,t,d,P,B,ray,orb}){
   N(17,i=>{const k=rnd(i),x=85*c(i*2.4),y=59*s(i*2.4);orb(x*d,y*d,5+7*k,P);ray(x*t,y*t,x*d,y*d,B,1.7)})
 }},

 // 찰스 다윈
 'darwin/Q':{name:'생존 돌진',tone:'fern',route:'seed',draw({N,pair,h,P,B,star,leaf}){
   pair(j=>N(4,i=>leaf(-41+i*16,11*j,(67-i*6)*h+12,j*(.86-.17*i),i%2?P:B)));
   star(32,0,16,B)
 }},
 'darwin/W':{name:'적응',tone:'fern',route:'-',draw({N,s,c,a,P,B,arc,leaf}){
   N(7,i=>{const z=(i-3)*.51;leaf(57*s(z),36*c(z)+9,44+18*s(a+i),z-1.57,i%2?P:B)});
   arc(0,-22,64,.15,2.84)
 }},
 'darwin/E':{name:'생태 교란',tone:'jade',route:'roots',draw({N,h,P,B,path,orb,leaf}){
   N(3,i=>{const y=34*(i-1);path([[-58,0],[-10,0],[27,y],[65,y]],i%2?B:P,3);leaf(27,y,32,(i-1)*h,B)});
   orb(-45,0,11)
 }},
 'darwin/R':{name:'적응 군집',tone:'mint',route:'-',draw({N,pair,s,d,h,P,B,curve,leaf,trail}){
   curve(q=>[13*s(q*4),58-127*q*d],P,7);
   pair(j=>N(4,i=>{const x=j*(87-i*13),y=25-i*32;trail(q=>[11+x*q,y-26*s(q*2)],i%2?P:B,3,d);pair(k=>leaf(10+x*d,y-23,18*h+8,-1.57+k*1.1,i%2?B:P))}))
 }},
 'darwin/W1':{name:'배경 위장',tone:'fern',route:'-',draw({N,s,c,v,a,P,B,dim,leaf}){
   N(13,i=>{const x=56*c(2.4*i),y=48*s(2.4*i);dim(.25+.65*v,()=>leaf(x,y,35+14*s(i+a),i-a*.2,i%2?P:B))})
 }},
 'darwin/W2':{name:'생존 갑각',tone:'rock',route:'-',draw({N,s,c,d,W,P,B,arc,polygon}){
   N(7,i=>{const x=i?44*c(i*1.047):0,y=i?32*s(i*1.047):0;polygon(x*d,8+y*d,i?22:29,6,.52,i?P:B)});
   arc(0,14,63,.17,2.8,W,3)
 }},
 'darwin/W3':{name:'먹이 분화',tone:'copper',route:'-',draw({N,d,W,P,B,at,ray,facet}){
   N(4,i=>at(-44,0,(i-1.5)*.45,()=>{facet([[0,-8],[103*d,0],[36,6]],i%2?P:B);ray(11,-9,108*d,-4,W)}))
 }},
 'darwin/W4':{name:'섬 사이 도약',tone:'ocean',route:'vault',draw({N,c,d,W,P,B,ring,arc,prism}){
   N(4,i=>{const x=i*41-62,y=29*c(i*2);ring(x,y,21,7,.23,B);prism(x,y,24,14,.32,P);if(i<3)arc(x+18,y-12,26,-3,.94+2*d,W,2)})
 }},
 'darwin/W5':{name:'가지의 확산',tone:'fern',route:'roots',draw({pair,d,P,B,radial,path,leaf}){
   radial(4,.4,i=>{const x=36+38*d;path([[0,0],[34,11],[x,-21]],P);pair(j=>leaf(x-9,-13,28,j*.88,j>0?B:P))})
 }},

 // 그레고어 멘델
 'mendel/Q':{name:'완두 파동',tone:'fern',route:'seed',draw({N,s,v,a,P,B,at,orb,leaf}){
   at(0,0,-.68,()=>{leaf(-66,0,133,0,P,31);N(5,i=>orb((i-2)*24,13*v*s(a+i),10,i===3?B:P))})
 }},
 'mendel/W':{name:'형질 발현',tone:'jade',route:'pearl',draw({d,a,W,P,B,radial,orb,star,leaf}){
   radial(4,a*.28,i=>{leaf(6,0,54*d,0,i%2?P:B,21);orb(65*d,0,8,P)});
   star(0,0,14,W)
 }},
 'mendel/E':{name:'유전 보호',tone:'iris',route:'-',draw({pair,B,leaf,helix}){
   pair(j=>{helix(53*j,49,99,11,-1.57,1.2);leaf(38*j,28,47,j*.54-1.57,B)})
 }},
 'mendel/R':{name:'생장 군집',tone:'fern',route:'-',draw({N,rnd,s,c,d,a,P,B,curve,orb,leaf}){
   N(7,i=>{const x=74*c(i*2.4),y=49*s(i*2.4),H=69+53*rnd(i);curve(q=>[x+9*s(q*6+a),y-H*q*d],P,3);N(4,j=>leaf(x+7*s(j+a),y-j*H*d/4,29*d,j%2?-2.57:-.49,j%2?P:B));orb(x+9*s(6+a),y-H*d,8,'#ffa4ef')})
 }},
 'mendel/W1':{name:'대립유전자 쌍',tone:'sun',route:'pair',draw({pair,s,c,a,P,B,orb,arc}){
   pair(j=>{orb(j*38*c(a),j*22*s(a),17,j>0?P:'#6edb65');arc(0,0,51,a+j*1.57,1.9,j>0?P:B,4)})
 }},
 'mendel/W2':{name:'잡종 세대',tone:'rose',route:'-',draw({N,s,d,a,W,P,B,orb,star}){
   N(4,i=>{const x=(i%2-.5)*65,y=(i<2?-1:1)*30;orb(x*d,y*d,21,i===1?B:P);star(x,y,6+5*s(a+i),W)})
 }},
 'mendel/W3':{name:'분리의 법칙',tone:'neon',route:'-',draw({N,d,P,B,curve,orb,leaf}){
   N(3,i=>{const y=(i-1)*69;curve(q=>[-61+126*q,y*q*d],P,3);orb(-61+126*d,y*d,14,i===1?B:P)});
   leaf(-85,0,43,0)
 }},
 'mendel/W4':{name:'형질 발현',tone:'violet',route:'-',draw({pair,s,a,P,radial,orb,leaf}){
   radial(5,a*.36,i=>leaf(0,0,49+12*s(a+i),0,i%2?'#fcc8ff':P,23));
   orb(0,0,17,'#ffe964');
   pair(j=>leaf(0,39,51,.21*j+(j>0?0:3.14),'#65ef9a'))
 }},
 'mendel/W5':{name:'독립 배열',tone:'jade',route:'-',draw({N,s,a,P,B,ray,orb}){
   N(3,i=>{ray(59*i-59,-59,59*i-59,59,B);ray(-59,59*i-59,59,59*i-59,P)});
   N(4,i=>orb((i%2-.5)*58,i<2?-29:29,13+6*s(a+i),i%3?P:'#ffe348'))
 }},

 // 루이 파스퇴르
 'pasteur/Q':{name:'미생물 제어',tone:'aqua',route:'corkscrew',draw({N,pair,s,c,d,a,P,B,at,disc,ring}){
   N(8,i=>{const x=56*c(i*2.4),y=43*s(i*2.4);
   at(x*d,y*d,a+i,()=>{ring(0,0,16,7,0,P,3);pair(j=>disc(6*j,0,3,B))})})
 }},
 'pasteur/W':{name:'방어 면역',tone:'mint',route:'helix',draw({N,s,c,h,a,P,B,at,ray,path,star}){
   N(3,i=>at(46*c(i*2.1+a*.4),41*s(i*2.1+a*.4),i*2.1,()=>{ray(0,17,0,-9,P,6);path([[-13,-20],[0,-9],[13,-20]],B,5)}));
   star(0,0,16+9*h)
 }},
 'pasteur/E':{name:'격리 영역',tone:'iris',route:'rungs',draw({N,h,P,B,ray,orb}){
   N(7,i=>{const x=(i-3)*18;ray(x,46,x,-29-24*h,P,3);orb(x,-29-24*h,6,i%2?B:P)});
   ray(-62,28,62,-31,B,5)
 }},
 'pasteur/R':{name:'집단 보호',tone:'aqua',route:'-',draw({d,a,W,P,B,radial,ray,path,star,polygon,zap}){
   radial(6,a*.11,i=>{const r=51+26*d;polygon(r,0,24,6,.53,i%2?B:P);path([[r-9,-9],[r,3],[r+9,-9]],W);ray(r,3,r,14,W,4);zap(26,0,r-19,0,P,1.6,i)});
   polygon(0,0,30,6,a,B);
   star(0,0,19,P)
 }},
 'pasteur/W1':{name:'면역 보호',tone:'glacial',route:'-',draw({N,h,P,B,facet,star}){
   N(3,i=>{const x=59*(i-1),y=i===1?25:-12;facet([[x-24,y-24],[x,y-35],[x+24,y-24],[x+17,y+21],[x,y+32],[x-18,y+21]],i%2?P:B,'68');star(x,y,14*h)})
 }},
 'pasteur/W2':{name:'저온 처리',tone:'fire',route:'-',draw({N,pair,c,h,a,P,B,ray,curve}){
   N(6,i=>{const x=i*31-77;curve(q=>[x+7*c(q*9+a),42-103*q*h],i%2?B:P,3)});
   pair(j=>ray(-82,37*j,82,37*j,B))
 }},
 'pasteur/W3':{name:'오염 차단',tone:'mist',route:'-',draw({pair,s,a,P,B,path,curve,ring}){
   ring(0,29,48,18,.04);
   pair(j=>path([[48*j,29],[48*j,-16],[13*j,-32],[13*j,-54]],P,3));
   curve(q=>[11+65*q,-54+13*s(q*7+a)],B,4)
 }},
 'pasteur/W4':{name:'발효 확산',tone:'brass',route:'-',draw({N,c,t,d,P,B,orb}){
   N(12,i=>{const k=(i*.61+t)%1,x=72*c(i*2.4),y=46-106*k;orb(x,y,12-6*k,i%2?P:B);orb(x+10,y-6,5*d,P)})
 }},
 'pasteur/W5':{name:'미생물 탐지',tone:'ocean',route:'-',draw({N,s,c,a,W,P,B,ray,ring}){
   const x=59*c(a),y=28*s(2*a);
   ring(x,y,32,32,0,W,5);
   ray(x+23,y+23,x+48,y+48,P,9);
   N(5,i=>ring(x+17*c(i*2.5),y+15*s(i*2.5),7,3,i+a,B))
 }},

 // 알프레트 베게너
 'wegener/Q':{name:'대륙 충돌',tone:'rock',route:'-',draw({pair,h,v,W,P,B,path,prism,block}){
   pair(j=>{block(59*j*v-12,41*j,52,50,j>0?P:B);path([[j*83,0],[j*29*v,0],[0,17]],W)});
   prism(0,19,89*h,13,.1)
 }},
 'wegener/W':{name:'지각 방벽',tone:'rock',route:'-',draw({N,pair,d,P,B,at,path,facet,prism}){
   pair(j=>{at(45*j,32,.27*j,()=>{facet([[j*38,-86],[-28*j,-37],[-23*j,19],[45*j,31]],P,'aa');N(4,i=>path([[j*38,-72+26*i],[j*6,-35+16*i],[-21*j,-24+13*i]],B,3))})});
   N(3,i=>prism(i*21-25,48,98*d-12*i,19,.18*(i-1),i%2?B:P))
 }},
 'wegener/E':{name:'단층 이동',tone:'ore',route:'shards',draw({pair,d,W,P,B,path,arrow}){
   pair(j=>{path([[-70,-27*j],[1-29*d*j,-18*j],[-5,20*j],[71,32*j]],j>0?P:B,6);arrow(-52*j,43*j,41*j,43*j,W)})
 }},
 'wegener/R':{name:'지각 변동',tone:'lava',route:'-',draw({N,pair,s,d,h,a,B,at,path,block,flame}){
   pair(j=>N(5,i=>{const y=32*i-45,x=j*(21+23*d+13*s(i));at(x,y,.23*j,()=>block(0,0,57,28+12*s(i+a),i%2?'#ca7852':'#cd9e72',10));flame(x*.28,y,36+43*h,11,.2*j)}));
   path([[9,-98],[-19,-49],[7,-24],[-11,11],[10,81]],B,5)
 }},
 'wegener/W1':{name:'대륙 집합',tone:'fern',route:'-',draw({N,polar,d,v,P,B,at,facet}){
   N(5,i=>at(...polar(71-36*d,i*1.257),i*1.257+.3*v,()=>facet([[-20,0],[-3,-17],[14,-12],[39,-18],[30,13],[4,17]],i%2?B:P)))
 }},
 'wegener/W2':{name:'대륙 분리',tone:'ore',route:'-',draw({pair,d,W,P,B,at,facet,arrow,zap}){
   pair(j=>{at(48*j*d,0,-j*.2,()=>facet([[-16,-57],[25,-32],[13,-13],[27,32],[5,51],[-30,17]],P));arrow(4*j,0,88*j*d,0,B,5)});
   zap(3,65,-6,-62,W)
 }},
 'wegener/W3':{name:'빙하의 길',tone:'glacial',route:'-',draw({N,ease,s,t,W,P,B,ray,prism}){
   N(9,i=>{const x=19*i-77,y=29*s(i*.85);prism(x,y+29,63*ease(3*t-.17*i),10,-.38,i%2?P:B);ray(x,y+21,x+17,y+11,W)})
 }},
 'wegener/W4':{name:'화석의 대응',tone:'rock',route:'roots',draw({N,pair,polar,a,W,P,B,at,ray,curve}){
   pair(j=>at(j*41,0,j*.4,()=>{curve(q=>polar(29*q,12*q+a),P,4);N(6,i=>ray(...polar(13,i*.9),...polar(23,i*.9),B,2))}));
   ray(-41,0,41,0,W)
 }},
 'wegener/W5':{name:'초대륙 방벽',tone:'fern',route:'-',draw({N,s,c,a,W,P,B,ring,arc,polygon}){
   ring(0,4,61,52,.12,B);
   N(6,i=>polygon(33*c(i*1.047+.22*a),26*s(i*1.047+.22*a),20,5,i,P));
   arc(0,4,68,a,2,W,3)
 }},

 // 제임스 허턴
 'hutton/Q':{name:'침식 파동',tone:'rock',route:'sine',draw({N,s,c,t,a,P,B,curve,disc}){
   N(7,i=>curve(q=>[131*q-66,i*12-29+18*s(q*5+a)+13*q],i%2?P:B,4));
   N(6,i=>disc(59+17*c(i),-49+91*((t+.14*i)%1),4,P))
 }},
 'hutton/W':{name:'퇴적 보호',tone:'rock',route:'-',draw({N,ease,t,P,B,block}){
   N(4,i=>{const k=ease(4*t-i*.64);block(-15,49-i*21-68*(1-k),91-7*i,17,i%2?P:B,17)})
 }},
 'hutton/E':{name:'풍화 지대',tone:'ore',route:'meteor',draw({N,s,c,t,v,a,P,B,polygon,prism}){
   N(15,i=>{const z=(t+i*.27)%1;polygon(79*c(i)*z,24+31*s(i)*z-87*s(z*3.142),11-5*z,5,i+a,i%2?P:B)});
   prism(0,35,53*v,27)
 }},
 'hutton/R':{name:'지층 순환',tone:'rock',route:'-',draw({N,pair,polar,s,h,a,W,P,B,curve,arc,prism,flame}){
   N(6,i=>curve(q=>[174*q-87,16*i-44+28*s(q*5+a*.5+i*.3)],i%2?P:B,9));
   pair(j=>{arc(0,-5,93,a*.6+j*1.57,2.6,W);prism(...polar(93,a*.6+j*1.57),38,11,a*.6+j*1.57,P)});
   N(3,i=>flame(i*36-36,8,74*h,12,-.27,'#ff6634'))
 }},
 'hutton/W1':{name:'골짜기 침식',tone:'ocean',route:'jet',draw({N,s,d,W,P,B,path,trail}){
   N(5,i=>path([[-72,-52+i*11],[-11,36+i*6],[54,-58+i*11]],i===2?B:P,4));
   trail(q=>[-76+145*q,-52+96*s(q*3.14)],W,4,d)
 }},
 'hutton/W2':{name:'지층 누적',tone:'copper',route:'-',draw({N,s,d,a,P,B,at,panel}){
   N(6,i=>at(8*s(a+i),39-i*13,.05*s(i),()=>panel(0,0,(124-9*i)*d,12,0,i%2?B:P)))
 }},
 'hutton/W3':{name:'관입 폭발',tone:'lava',route:'-',draw({N,d,h,P,ray,prism,flame}){
   N(6,i=>{ray(-66,i*16-32,66,i*16-32,'#ffc387',4);prism(0,46,121*d,12,(i-3)*.21,P)});
   flame(0,-23,72*h,16)
 }},
 'hutton/W4':{name:'기록의 공백',tone:'rock',route:'steps',draw({N,h,W,P,B,ray,panel}){
   N(5,i=>{panel(i*19-24,34,15,49,.49,P);panel(i*19-38,-34,19,24,-.05,B)});
   ray(-68,9-21*h,65,9-21*h,W,4)
 }},
 'hutton/W5':{name:'암석 순환',tone:'fire',route:'pendulum',draw({a,P,B,radial,arc,polygon,prism}){
   radial(3,a,i=>{arc(0,0,49,0,1.8,i===1?B:P,6);polygon(48,0,21,3,1.57,i===1?B:P)});
   prism(0,18,54,18)
 }},

 // 마리 타프
 'tharp/Q':{name:'해령 탐사',tone:'ocean',route:'sonar',draw({N,t,P,B,at,path,star}){
   N(5,i=>{const k=(i*.2+t)%1;at(0,-43+k*97,0,()=>path([[-63,4],[-26,-16],[1,0],[21,-17],[62,7]],i%2?P:B,3))});
   star(0,-49,13)
 }},
 'tharp/W':{name:'수압 방벽',tone:'glacial',route:'-',draw({N,c,t,W,P,B,disc,arc}){
   N(4,i=>{const u=(t+i/4)%1;arc(0,42,35+43*u,-2.99,2.84,i%2?B:P,4)});
   N(7,i=>disc(53*c(i),42-75*((t+i*.38)%1),3+i%3,W))
 }},
 'tharp/E':{name:'해류 이동',tone:'aqua',route:'sine',draw({N,s,d,a,W,P,B,arc,trail}){
   N(3,i=>{trail(q=>[-91+171*q,21*s(q*7+a)+i*15-18],i===1?W:P,4,d)});
   arc(44,0,29,a,4.3,B,5)
 }},
 'tharp/R':{name:'해저 파동',tone:'azure',route:'-',draw({N,s,c,t,h,a,P,B,curve,flash}){
   N(12,i=>{const u=(i/12+t)%1;curve(q=>[(q-.5)*170,(u-.5)*146+24*s(6*q+a)*c(u*5)-27*Math.exp(-((q-.51)**2)*120)],i%3?P:B,2)});
   N(7,i=>flash(82*c(i*1.8),48*s(i*2.37),33+42*h,6,B))
 }},
 'tharp/W1':{name:'해저 탐색',tone:'aqua',route:'-',draw({N,t,W,P,B,ray,path,facet}){
   const y=74-148*t;
   facet([[-63,y],[0,0],[63,y]],P,'45');
   ray(-63,y,63,y,W,4);
   N(6,i=>path([[-62,18*i-49],[-12,-75+i*20],[34,-29+i*14],[73,11*i-46]],B,1.5))
 }},
 'tharp/W2':{name:'해저 융기',tone:'ore',route:'-',draw({N,pair,s,d,h,P,B,arrow,prism}){
   N(7,i=>{const x=(i-3)*21;prism(x,23+22*s(i),h*(108-19*Math.abs(i-3)),15,(i-3)*.18,i%2?P:B)});
   pair(j=>arrow(12*j,16,85*j*d,32,B))
 }},
 'tharp/W3':{name:'등심선 파동',tone:'ocean',route:'-',draw({N,s,c,T,a,P,B,curve}){
   N(7,i=>curve(q=>{const r=22+i*9+10*s(q*19+a+i*.33);return [r*c(q*T),.65*r*s(q*T)]},i%3?P:B,2))
 }},
 'tharp/W4':{name:'중앙 열곡',tone:'dusk',route:'-',draw({N,pair,s,d,h,a,W,P,B,curve,trail}){
   pair(j=>N(4,i=>curve(q=>[(j*(19+12*i)+12*s(q*12+a))*(1-.44*h),168*q-84],i?P:B,3)));
   trail(q=>[9*s(q*13),168*q-84],W,3,d)
 }},
 'tharp/W5':{name:'왕복 음파',tone:'mist',route:'sonar',draw({N,pair,h,W,P,B,arc,star}){
   pair(j=>N(3,i=>arc(0,0,24+i*19,1.57*j-.99,1.98,i===1?W:P,5)));
   star(0,0,15+7*h,B)
 }},

 // 토머스 영
 'young/Q':{name:'파면 전파',tone:'ion',route:'sonar',draw({N,t,P,B,orb,arc}){
   N(4,i=>{const z=(i/4+t)%1;arc(-58,0,18+117*z,-.66,1.32,i%2?P:B,4)});
   orb(-59,0,9)
 }},
 'young/W':{name:'상쇄 간섭',tone:'mist',route:'-',draw({pair,s,v,a,W,P,B,ray,curve,panel}){
   pair(j=>curve(q=>[132*q-66,j*36*v*s(q*12+a)],j>0?P:B,5));
   ray(-62,0,62,0,W,2);
   pair(j=>panel(59*j,0,8,64,0,P))
 }},
 'young/E':{name:'경로차',tone:'azure',route:'pair',draw({pair,s,d,a,P,B,ray,orb,star}){
   pair(j=>{const x=71*d,y=32*s(a);ray(-69,j*45,x,y,j>0?B:P,3);orb(-69,45*j,9)});
   star(71*d,32*s(a),17,B)
 }},
 'young/R':{name:'이중 슬릿',tone:'ocean',route:'-',draw({pair,h,W,B,ray,flash,grand}){
   grand();
   pair(j=>{flash(34*j,0,70*h,9,B);ray(31*j,-13,31*j,9,W,4)})
 }},
 'young/W1':{name:'두 파원',tone:'glacial',route:'split',draw({N,pair,d,P,B,orb,arc}){
   pair(j=>{orb(0,j*37,13,B);N(3,i=>arc(0,j*37,(12+21*i)*d,-1.26,2.52,P,3))})
 }},
 'young/W2':{name:'상쇄 지대',tone:'violet',route:'-',draw({N,s,a,W,P,B,ray,curve}){
   N(7,i=>{const y=17*i-50;curve(q=>[144*q-72,y+13*s(12*q+a)*Math.abs(1-2*q)],i%2?B:P,2)});
   ray(0,-62,0,62,W,3)
 }},
 'young/W3':{name:'밝은 무늬',tone:'sun',route:'-',draw({N,s,c,a,W,P,B,star,flash}){
   N(9,i=>{const x=i*18-72;flash(x,61,139,4+9*s(a+i)**2,i%2?P:B);star(x,38*c(i+a),5,W)})
 }},
 'young/W4':{name:'삼색 분산',tone:'ruby',route:'-',draw({N,d,facet,orb}){
   N(3,i=>{const C=['#ff4939','#45ff85','#4a94ff'][i];facet([[-70,0],[74,64*(i-1)-21],[74,64*(i-1)+21]],C,'8b');orb(91*d-38,(i-1)*48*d,11,C)})
 }},
 'young/W5':{name:'반사 간섭',tone:'iris',route:'arc',draw({N,h,W,P,B,path,star,panel}){
   panel(-26,0,9,126,-.44,W);
   N(5,i=>{const x=i*10-44,y=i*20-42;path([[55,y-28],[x,y],[66,y+33]],i%2?P:B,3)});
   star(-24,0,15*h)
 }},

 // 마이클 패러데이
 'faraday/Q':{name:'유도 기전력',tone:'copper',route:'spring',draw({N,s,a,W,P,B,ring,zap}){
   N(6,i=>ring(i*17-42,0,13,39+7*s(a+i),.11,i%2?P:B,3));
   zap(-71,0,66,0,W)
 }},
 'faraday/W':{name:'고리 코일',tone:'mint',route:'spring',draw({N,s,c,a,P,B,orb,ring,star}){
   N(4,i=>ring(0,-8,53-i*7,37-i*4,a*.32,i%2?P:B,3));
   orb(51*c(a),39*s(a),9,B);
   star(0,0,21)
 }},
 'faraday/E':{name:'자기력선',tone:'azure',route:'bend',draw({N,pair,s,h,P,B,curve,block}){
   pair(j=>N(4,i=>curve(q=>[-65+130*q,j*(22+i*13)*s(q*3.142)*h],i%2?P:B,2)));
   block(-69,12,15,24,P);
   block(61,12,15,24,'#ff716a')
 }},
 'faraday/R':{name:'회전 원판 발전기',tone:'ore',route:'-',draw({s,c,a,W,B,at,ring,arrow,grand}){
   grand();
   at(0,24,-.21,()=>{ring(0,0,81,27,0,B,4);arrow(0,0,72*c(a*2),24*s(a*2),W)})
 }},
 'faraday/W1':{name:'자속 집중',tone:'ruby',route:'-',draw({a,W,P,B,radial,arc,star,panel}){
   panel(0,-13,85,27,.55,P);
   panel(0,12,85,27,.55,B);
   radial(6,a*.24,i=>{arc(44,0,32,.2,2.9,i%2?P:B);star(22,0,8,W)})
 }},
 'faraday/W2':{name:'유도 전류',tone:'copper',route:'spring',draw({pair,s,c,a,W,P,B,ring,star,zap}){
   ring(0,0,57,38,.64,P,5);
   pair(j=>{const r=a+1.57*j;star(47*c(r),43*s(r),13,B);zap(0,0,47*c(r),43*s(r),W,2,j)})
 }},
 'faraday/W3':{name:'발전 회복',tone:'volt',route:'-',draw({N,s,c,a,W,P,B,at,ray,ring,zap}){
   at(0,0,.36,()=>{ring(0,0,70,37,0,P,5);N(8,i=>ray(0,0,69*c(a+i*.785),36*s(a+i*.785),i%2?P:B));zap(0,0,0,-77,W,3)})
 }},
 'faraday/W4':{name:'전기장 차폐',tone:'iron',route:'-',draw({N,pair,W,P,B,ray,zap}){
   N(7,i=>{const x=i*15-45;ray(x,-49,x,45,P,2);ray(-45,x,45,x,B,1.5)});
   pair(j=>zap(45*j,22,68*j,-37,W))
 }},
 'faraday/W5':{name:'이온 이동',tone:'ion',route:'-',draw({N,s,t,W,P,ray,orb}){
   N(12,i=>{const z=(i*.37+t)%1,x=143*z-82,y=s(i*2.4)*(20+57*z);orb(x,y,6,i%2?P:'#ff8e48');ray(x-5,y,x+5,y,W,1);if(i%2)ray(x,y-5,x,y+5,W,1)})
 }},

 // 닐스 보어
 'bohr/Q':{name:'광자 방출',tone:'azure',route:'pulse',draw({N,s,d,W,P,B,ray,trail}){
   N(3,i=>{const x=31*i-31;ray(x,44,x,-43,i%2?P:B,3)});
   trail(q=>[125*q-58,14*s(q*24)],W,3,d)
 }},
 'bohr/W':{name:'준위 전이',tone:'dusk',route:'steps',draw({N,t,d,P,B,orb,star,panel}){
   N(3,i=>{const x=53*i-58;panel(x,31-i*25,44,8,0,i%2?P:B);orb(x,16-i*25,7+(i===Math.floor(t*3)?6:0),B)});
   star(59*d,28-78*d,13)
 }},
 'bohr/E':{name:'광자 흡수',tone:'sun',route:'-',draw({N,s,t,W,P,B,arc,trail}){
   N(4,i=>arc(-22,0,26+16*i,-1.14,2.28,i%2?P:B,3));
   trail(q=>[91-101*q,11*s(q*21)],W,4,t)
 }},
 'bohr/R':{name:'수소 선 스펙트럼',tone:'violet',route:'-',draw({N,s,a,star,grand}){
   grand();
   N(4,i=>star([-68,-6,39,69][i],-106+28*s(a+i),8,['#ff5552','#55eeff','#6676ff','#be8aff'][i]))
 }},
 'bohr/W1':{name:'발머 광자열',tone:'mist',route:'spectrum',draw({N,s,a,curve}){
   N(4,i=>{const y=i*25-38;curve(q=>[-69+133*q,y+10*s(q*(10+6*i)+a)],['#ff6060','#53edff','#778bff','#c287ff'][i],3)})
 }},
 'bohr/W2':{name:'라이먼 섬광',tone:'space',route:'laser',draw({N,W,P,B,ray,star,flash}){
   N(6,i=>flash((i-3)*14,39,119-9*i,10,i%2?P:B));
   ray(-69,-13,63,-13,W,4);
   star(47,-13,17)
 }},
 'bohr/W3':{name:'광자 흡수',tone:'brass',route:'-',draw({N,s,c,t,h,v,a,W,P,B,orb,ring,star}){
   N(4,i=>{const r=31+i*15;ring(0,0,r,r*.48,.22,i%2?P:B,1.7)});
   orb(79* (1-t)*c(2*a),42*v*s(2*a),11);
   star(0,0,16*h,W)
 }},
 'bohr/W4':{name:'준위 이동',tone:'ion',route:'steps',draw({N,s,c,a,W,P,B,at,arc,star}){
   N(3,i=>at(-48+48*i,23-22*i,-.4,()=>{arc(0,0,34,-1.8,3.6,i%2?P:B,5);star(27*c(a),27*s(a),10,W)}))
 }},
 'bohr/W5':{name:'선 스펙트럼',tone:'berry',route:'-',draw({N,s,d,a,W,at,curve,orb,star,panel}){
   const C=['#ff5058','#63faff','#7d78ff','#cb80ff'];
   N(4,i=>{const k=[-.48,-.05,.24,.42][i];
   at(-74,0,k,()=>{curve(q=>[149*q,10*s(q*(14+7*i)-a)],C[i],4);panel(146,0,9,24,0,C[i]);star(143*d,0,11,W)})});
   orb(-74,0,12,W)
 }},

 // 제임스 클러크 맥스웰
 'maxwell/Q':{name:'변위 전류',tone:'volt',route:'rays',draw({N,pair,d,P,B,panel,arrow,zap}){
   pair(j=>{panel(36*j,0,9,112,0,j<0?P:B);N(5,i=>arrow(-25,18*i-36,27*d,18*i-36,P,2))});
   zap(34,0,77,0,B)
 }},
 'maxwell/W':{name:'전기장 경계',tone:'iron',route:'-',draw({N,pair,s,a,P,B,panel,arrow}){
   pair(j=>{panel(53*j,0,12,99,.1*j,P);N(5,i=>arrow(65*j,21*i-41,j*(86+6*s(a+i)),21*i-41,B,2))})
 }},
 'maxwell/E':{name:'순환 자기장',tone:'ocean',route:'corkscrew',draw({N,polar,a,W,P,B,arc,polygon,flash}){
   N(4,i=>{const r=25+i*13;arc(0,0,r,a+i,4.9,i%2?P:B);polygon(...polar(r,a+i),6,3,a+i-1.57,W)});
   flash(0,27,87,15)
 }},
 'maxwell/R':{name:'전자기파',tone:'volt',route:'-',draw({pair,B,arrow,grand}){
   grand();
   pair(j=>arrow(-96,0,93,j*5,B,2))
 }},
 'maxwell/W1':{name:'전기장 연결',tone:'azure',route:'spark',draw({N,pair,s,a,W,P,B,curve,orb,zap}){
   pair(j=>{orb(38*j,0,12,j>0?P:B);N(3,i=>curve(q=>[j*(38+16*s(q*6+a)),124*q-62],i%2?P:B,2))});
   zap(-38,0,38,0,W)
 }},
 'maxwell/W2':{name:'횡파 발사',tone:'ion',route:'sine',draw({N,s,a,P,B,curve,arrow}){
   N(7,i=>{const x=i*22-66;arrow(x,0,x,46*s(a+1.2*i),P,2)});
   curve(q=>[132*q-66,46*s(a+7.2*q)],B,4)
 }},
 'maxwell/W3':{name:'폐곡선',tone:'mint',route:'arc',draw({pair,s,c,T,a,W,P,B,at,curve,orb,arrow}){
   at(0,0,a,()=>{curve(q=>[68*c(q*T),39*s(2*T*q)],P,7,61);
   pair(j=>{arrow(j*32,34*j,56*j,16*j,W,4);orb(49*j,-7,13,B)})})
 }},
 'maxwell/W4':{name:'전하 축적',tone:'copper',route:'-',draw({N,pair,d,W,P,B,orb,panel,arrow}){
   pair(j=>{panel(0,43*j,122,8,0,P);N(6,i=>orb(i*21-53,32*j*d,6,j<0?B:P))});
   N(4,i=>arrow(26*i-39,-18,26*i-39,18,W,2))
 }},
 'maxwell/W5':{name:'삼색 광장',tone:'neon',route:'-',draw({d,a,W,radial,dim,disc,arc,star}){
   radial(3,a*.48,i=>{const C=['#ff494f','#21ff8e','#448eff'][i];dim(.64,()=>disc(36,0,49*d,C));arc(36,0,49*d,0,4,C,3)});
   star(0,0,14,W)
 }},

 // 로버트 보일
 'boyle/Q':{name:'피스톤 압축',tone:'iron',route:'-',draw({N,rnd,s,d,a,B,ray,orb,panel}){
   const x=83*d-72;
   panel(x,0,15,124);
   ray(-83,0,x,0,B,13);
   N(16,i=>orb(x+8+(66-x)*rnd(i),48*s(a+i*8),5,B))
 }},
 'boyle/W':{name:'밀폐 용기',tone:'glacial',route:'-',draw({N,pair,s,c,a,P,B,ray,orb,panel}){
   pair(j=>{panel(0,56*j,96,12,0,P);ray(j*42,-51,j*42,51,B,4)});
   N(12,i=>orb(32*c(i+a),42*s(i*7+a),4))
 }},
 'boyle/E':{name:'감압 펌프',tone:'azure',route:'wind',draw({N,pair,s,c,t,v,a,P,B,curve,orb}){
   pair(j=>curve(q=>[119*q-66,j*(46-39*q)+4*c(a+q*8)],P,4));
   N(9,i=>orb(128*((t+i/9)%1)-58,19*s(a+i)*v,6,B))
 }},
 'boyle/R':{name:'보일 법칙',tone:'brass',route:'-',draw({d,B,trail,grand}){
   grand();
   trail(q=>[116*q-61,52-123/(1+6*q)],B,4,d)
 }},
 'boyle/W1':{name:'고압 분출',tone:'ion',route:'jet',draw({N,s,d,a,P,B,panel,trail}){
   panel(-46,0,32,34);
   N(8,i=>trail(q=>[-29+125*q,(i-3.5)*q*12+6*s(a+q*11)],i%2?P:B,3,d))
 }},
 'boyle/W2':{name:'감압 흡입',tone:'ocean',route:'-',draw({N,polar,T,t,W,P,B,ring,trail}){
   N(5,i=>trail(q=>polar((1-q)*99,q*5+i*T/5),i%2?B:P,3,t));
   ring(0,0,17,10,-.4,W,5)
 }},
 'boyle/W3':{name:'밀폐 장벽',tone:'iron',route:'-',draw({d,W,P,B,radial,orb,panel}){
   radial(8,.4,i=>{panel(69-8*d,0,14,46,0,i%2?P:B);orb(64,18,4,W)})
 }},
 'boyle/W4':{name:'등온 팽창',tone:'ember',route:'-',draw({N,pair,c,d,a,P,B,curve,panel,arrow}){
   pair(j=>{panel((27+52*d)*j,0,9,87,0,B);arrow(12*j,0,63*d*j,0)});
   N(3,i=>curve(q=>[-71+142*q,i*18-19+6*c(24*q+a)],P,2))
 }},
 'boyle/W5':{name:'압력 급변',tone:'lava',route:'-',draw({d,a,W,P,path,burst}){
   path([[-85,8],[-44,8],[-27,-53*d],[-4,61*d],[28,-81*d],[49,7],[82,7]],W,5);
   burst(20,-29,13,69*d,a*.4,P)
 }},

 // 앙리 르샤틀리에
 'lechatelier/Q':{name:'농도 증가',tone:'jade',route:'beads',draw({N,s,d,a,B,orb,arrow}){
   N(5,i=>N(i+1,k=>orb(-68+i*31,24*(k-i/2)+6*s(a+i),6+i,B)));
   arrow(-62,61,59*d,61)
 }},
 'lechatelier/W':{name:'역반응',tone:'mint',route:'bend',draw({pair,t,d,W,P,B,star,arrow}){
   pair(j=>arrow(58*j,j*16,-62*j*d,j*16,j===1?P:B,5));
   star(63-113*t,-17,14,W)
 }},
 'lechatelier/E':{name:'압력 변화',tone:'copper',route:'-',draw({N,pair,d,h,P,B,arrow,block}){
   N(5,i=>block(31*i-60,48,(23-i),14+(i+1)*19*h,i%2?P:B));
   pair(j=>arrow(j*96,-26,j*(94-45*d),-26,B))
 }},
 'lechatelier/R':{name:'평형 이동',tone:'ruby',route:'-',draw({N,pair,s,t,a,W,P,B,orb,star,arrow,grand}){
   grand();
   pair(j=>{const C=j<0?P:B;
   N(6,i=>{const k=(t*1.43+i/6)%1;orb((126*k-63)*j,j*(21+13*s(k*3.14)),4+4*s(k*3.14),C)});arrow(-51*j,j*36,64*j,j*36,C,4)});
   star(0,0,12+9*s(2*a),W)
 }},
 'lechatelier/W1':{name:'농도 구배',tone:'fern',route:'-',draw({N,rnd,s,c,t,d,W,P,B,orb,arrow}){
   N(24,i=>{const r=(1-t)*86+7;orb(r*c(i*2.3+t),r*s(i*2.3+t)*rnd(i),3+i%6,i%3?P:B)});
   arrow(0,-91,0,-36*d,W)
 }},
 'lechatelier/W2':{name:'평형 복원',tone:'jade',route:'-',draw({N,s,c,d,v,a,W,P,B,orb,panel,trail}){
   N(3,i=>{const x=i*53-52;panel(x,0,41,96,0,B);const y=(i-1)*37*v*c(a*1.6);panel(x+(i-1)*1.2,24+y*.5,37,47-y,0,P);orb(x,y-9,9,B)});
   trail(q=>[146*q-73,45*s(26*q)*((1-q)**2)],W,3,d)
 }},
 'lechatelier/W3':{name:'열 흡수',tone:'ruby',route:'-',draw({t,h,v,P,B,radial,ray,prism,flame}){
   radial(7,t,i=>{flame(68*v+9,0,35,10,1.57,P);ray(83,0,57*v,0,B)});
   prism(0,33,67*h,20,0,B)
 }},
 'lechatelier/W4':{name:'부피 감소',tone:'glacial',route:'-',draw({N,pair,d,P,B,path,prism}){
   pair(j=>{const x=j*(91-63*d);path([[x-j*22,-53],[x,-53],[x,53],[x-j*22,53]],P,6);N(4,i=>prism(x,i*23-38,24,9,-1.57*j,B))})
 }},
 'lechatelier/W5':{name:'정반응과 역반응',tone:'ion',route:'pair',draw({pair,polar,a,W,P,B,at,orb,arc,polygon}){
   at(0,0,a*.7,()=>pair(j=>{arc(0,0,51,1.57*j,2.52,j<0?P:B,7);polygon(...polar(51,2.52+1.57*j),16,3,4.1+1.57*j,W);orb(16*j,0,12,j>0?P:B)}))
 }},

 // 도로시 크로풋 호지킨
 'hodgkin/Q':{name:'X선 회절',tone:'quartz',route:'split',draw({N,s,c,d,P,B,ray,prism}){
   prism(-12,38,91,28,.25);
   N(9,i=>ray(0,0,92*d*c((i-4)*.34),72*d*s((i-4)*.34),i%3?P:B))
 }},
 'hodgkin/W':{name:'결정 격자',tone:'rose',route:'-',draw({N,s,a,P,B,ray,orb}){
   N(4,i=>N(4,j=>{const x=i*31+j*6-55,y=j*31-46;orb(x,y,6+2*s(a+i+j),P);if(i<3)ray(x,y,x+31,y,B);if(j<3)ray(x,y,x+6,y+31,B)}))
 }},
 'hodgkin/E':{name:'페니실린 구조',tone:'mint',route:'fold',draw({pair,s,a,P,B,at,ray,orb,polygon}){
   at(0,0,.36*s(a),()=>{polygon(-19,0,31,4,.78);polygon(34,0,35,5,0,B);pair(j=>orb(-48,36*j,11,j>0?P:B));ray(-42,22,-62,46,B)})
 }},
 'hodgkin/R':{name:'비타민 B12 결정',tone:'berry',route:'-',draw({t,P,B,radial,orb,polygon,grand}){
   grand();
   radial(4,.5+t,i=>{polygon(53,0,28,5,.61,B);orb(78,0,8,P)})
 }},
 'hodgkin/W1':{name:'회절 무늬',tone:'violet',route:'-',draw({N,c,d,a,P,B,orb}){
   N(8,i=>N(3,k=>orb((i-3)*22,23*(k-1)+34*c(a+i*2)*d,4+k,i%2?P:B)))
 }},
 'hodgkin/W2':{name:'구조 복원',tone:'jade',route:'-',draw({t,d,h,P,B,radial,ray,star,prism}){
   radial(6,t*.6,i=>{const x=71-44*d;prism(x,0,44,15,1.57,B);ray(x,0,0,0,P)});
   star(0,0,24*h)
 }},
 'hodgkin/W3':{name:'결정 초점',tone:'sun',route:'-',draw({h,a,W,P,facet,star,polygon,flash}){
   facet([[-73,-48],[-69,58],[18,0]],P,'70');
   polygon(29,0,32,4,a*.2,W);
   flash(30,34,91,9);
   star(31,0,21*h)
 }},
 'hodgkin/W4':{name:'결정 보호',tone:'dusk',route:'-',draw({N,d,P,B,prism}){
   N(7,i=>prism(24*i-72,54-4*(i-3)**2,(115-19*Math.abs(i-3))*d,17,.17*(i-3),i%2?B:P))
 }},
 'hodgkin/W5':{name:'결정면 반사',tone:'quartz',route:'shards',draw({a,W,P,B,at,path,star,prism}){
   at(0,0,a,()=>{prism(0,49,102,43,0,P);path([[-74,-48],[18,5],[-53,64]],W,5);star(18,5,11,B)})
 }},

 // 아메데오 아보가드로
 'avogadro/Q':{name:'분자 쌍',tone:'aqua',route:'pair',draw({pair,a,W,P,B,at,ray,orb}){
   at(0,0,a*.66,()=>{ray(-24,0,24,0,W,10);pair(j=>orb(29*j,0,28,j<0?B:P))})
 }},
 'avogadro/W':{name:'등부피 용기',tone:'iron',route:'-',draw({N,pair,s,c,a,W,P,B,orb,panel}){
   pair(j=>{panel(37*j,0,65,87,0,j<0?P:B);N(6,i=>orb(37*j+23*s(a+i),34*c(i*2+a),j<0?6:9,j<0?W:B))})
 }},
 'avogadro/E':{name:'입자 확장',tone:'neon',route:'beads',draw({pair,t,d,P,B,radial,ray,orb}){
   radial(5,t,i=>{ray(0,0,68*d,0,B);pair(j=>orb(62*d,j*8,8,j<0?P:B))})
 }},
 'avogadro/R':{name:'아보가드로 법칙',tone:'aqua',route:'-',draw({pair,h,P,B,panel,grand}){
   grand();
   pair(j=>panel(52*j,-19,82,68+28*h,0,j<0?P:B))
 }},
 'avogadro/W1':{name:'이원자 분자',tone:'glacial',route:'helix',draw({N,pair,a,P,B,at,orb}){
   N(3,i=>at(-34+37*i,37-i*37,a+i,()=>pair(j=>orb(j*13,0,14,i%2?P:B))))
 }},
 'avogadro/W2':{name:'동일 부피',tone:'brass',route:'-',draw({d,W,P,B,radial,arrow,block}){
   radial(4,.78,i=>{block(73*d,16,32,32,i%2?B:P);arrow(4,0,44*d,0,W)})
 }},
 'avogadro/W3':{name:'분자 대열',tone:'mint',route:'-',draw({N,d,P,B,at,orb}){
   N(5,i=>at(-46+9*i,(i-2)*16,.26*(i-2),()=>N(4,j=>orb(j*28+19*d,0,8-j*.8,j%2?P:B))))
 }},
 'avogadro/W4':{name:'용기 보호',tone:'berry',route:'-',draw({pair,s,a,P,B,at,orb,block,zap}){
   at(0,0,.07*s(a),()=>{block(0,59,99,106,P,19);
   pair(j=>{zap(47*j,36,0,-32,B,2,3);orb(47*j,36,9,B)})})
 }},
 'avogadro/W5':{name:'밀도 분포',tone:'ocean',route:'-',draw({N,rnd,s,a,W,P,B,curve,orb}){
   N(31,i=>{const z=rnd(i)**3;orb(175*z-73,58*s(i*3+a*.44),4+(i%4),i%3?P:B)});
   curve(q=>[161*q-72,47-111/(1+q*7)],W,3)
 }},

 // 마티아스 슐라이덴
 'schleiden/Q':{name:'조직 단면',tone:'fern',route:'-',draw({N,s,c,a,B,at,orb,panel}){
   N(5,i=>at((i-2)*24,(i-2)*8,.23,()=>{panel(0,0,23,77+14*s(a+i));orb(0,21*c(i+a),6,B)}))
 }},
 'schleiden/W':{name:'세포벽',tone:'jade',route:'-',draw({h,P,B,radial,orb,panel,leaf}){
   radial(6,.52,i=>{panel(54,0,21,65,0,i%2?P:B);leaf(48,-16,37,1.6,B,6);orb(60,11,4+h*3)})
 }},
 'schleiden/E':{name:'현미경 초점',tone:'ion',route:'rise',draw({pair,h,v,W,P,B,ray,orb,ring}){
   pair(j=>{ring(0,42*j*v,59,16,0,P,4);ray(-57,42*j*v,0,41*j,B)});
   orb(0,0,17*h);
   ray(39,11,73,59,W,9)
 }},
 'schleiden/R':{name:'식물 세포설',tone:'fern',route:'-',draw({N,d,P,leaf,grand}){
   grand();
   N(3,i=>leaf(-29+i*32,-26,53*d,-2+.49*i,P))
 }},
 'schleiden/W1':{name:'표피 보호',tone:'jade',route:'-',draw({N,s,a,P,B,panel,leaf}){
   N(3,i=>N(5,j=>{const x=28*j-58+8*(i%2),y=i*38-39;panel(x,y,26,35,.05*s(a+j),P);leaf(x-6,y+7,19,-1,B,5)}))
 }},
 'schleiden/W2':{name:'세포 증식',tone:'neon',route:'-',draw({N,pair,t,d,P,B,orb,polygon}){
   N(3,i=>pair(j=>{const x=53*i-54;polygon(x,25*d*j,27,6,t*.32,P);orb(x,23*j*d,11-i*2,B)}))
 }},
 'schleiden/W3':{name:'조직 방벽',tone:'mint',route:'-',draw({N,pair,s,d,P,B,curve,leaf}){
   pair(j=>{curve(q=>[j*(34+45*s(q*3.14)),64-131*q],P,6);N(6,i=>leaf(51*j,47-15*i,38*d,-1.47+j*.61,B))})
 }},
 'schleiden/W4':{name:'발아 회복',tone:'fern',route:'-',draw({pair,s,d,h,P,B,curve,orb,leaf}){
   curve(q=>[14*s(q*4),53-q*111*d],B,5);
   pair(j=>leaf(11,-9,63*h,-1.57+j*1.01,P));
   orb(0,52,13,B)
 }},
 'schleiden/W5':{name:'조직 관찰',tone:'aqua',route:'-',draw({N,polar,t,W,P,B,ray,polygon}){
   N(7,i=>polygon(...polar(i?43:0,i*1.047),23,6,0,i%2?B:P));
   ray(-84,-69+138*t,84,-69+138*t,W,6)
 }},

 // 얀 잉엔하우스
 'ingenhousz/Q':{name:'입사광',tone:'sun',route:'rays',draw({N,d,P,B,ray,leaf}){
   N(6,i=>ray(-81+14*i,-79,-9+13*i,19*d,i%2?B:P,3));
   leaf(-67,52,142,-.37,'#6df136',28)
 }},
 'ingenhousz/W':{name:'산소 방출',tone:'aqua',route:'pearl',draw({N,s,t,a,P,B,ring,leaf}){
   leaf(-52,38,105,-.12,B,18);
   N(5,i=>ring(19*s(a+i),31-102*((t+i/5)%1),7+i*2,8+i*2,0,P,3))
 }},
 'ingenhousz/E':{name:'차광 실험',tone:'iron',route:'fold',draw({d,W,P,B,ray,facet,leaf}){
   leaf(-56,32,127,-.56,B);
   facet([[0,-58],[57,-68],[84,39],[0,53]],'#0f133c','da',P);
   ray(0,-61,0,62*d,W,5)
 }},
 'ingenhousz/R':{name:'햇빛 속 녹색 잎',tone:'sun',route:'-',draw({N,d,B,ray,grand}){
   grand();
   N(5,i=>ray(-81+34*i,-88,11+23*i,29*d,B,2))
 }},
 'ingenhousz/W1':{name:'빛 포집',tone:'neon',route:'-',draw({t,d,h,a,W,P,B,radial,star,leaf}){
   radial(8,t,i=>leaf(72,0,53*d,2.91,i%2?B:P,10));
   star(0,0,39*h,W,a)
 }},
 'ingenhousz/W2':{name:'산소 방울',tone:'mint',route:'-',draw({N,pair,t,h,W,P,B,orb,ring}){
   pair(j=>{const x=j*(14+17*h);orb(x,-47*t,23,P);ring(x,-47*t,28,28,0,B)});
   N(4,i=>orb(16*i-28,34-29*t,6,W))
 }},
 'ingenhousz/W3':{name:'그늘 형성',tone:'dusk',route:'-',draw({N,d,P,B,dim,disc,leaf}){
   N(5,i=>leaf(0,16,94*d,-2.9+.67*i,i%2?P:B,19));
   dim(.42,()=>disc(0,23,47,'#201437'))
 }},
 'ingenhousz/W4':{name:'기체 포집',tone:'glacial',route:'-',draw({N,s,t,a,B,orb,ring,panel}){
   panel(0,-14,59,94);
   ring(0,34,52,12,0,B,4);
   N(9,i=>orb(21*s(a+i),23-79*((t+i/9)%1),6))
 }},
 'ingenhousz/W5':{name:'집광',tone:'sun',route:'laser',draw({N,pair,h,W,P,ray,arc,flash}){
   pair(j=>arc(-52,0,63,-.85+j*.12,1.7,W));
   N(7,i=>ray(-82,19*i-57,14,0,P));
   flash(14,32,91*h,18);
   ray(14,0,91,0,W,8)
 }},

 // 바버라 매클린톡
 'mcclintock/Q':{name:'옥수수 반점',tone:'quartz',route:'seed',draw({N,pair,rnd,t,P,B,orb,leaf}){
   N(4,i=>N(5,j=>{const x=22*i-32,y=j*23-47+5*(i%2);orb(x,y,11,rnd(5*i+j)<t?P:B)}));
   pair(j=>leaf(j*9,66,94,-1.57+j*.68,'#89e55c'))
 }},
 'mcclintock/W':{name:'전이 인자',tone:'rose',route:'vault',draw({pair,s,t,h,W,P,B,polygon,panel,trail}){
   pair(j=>panel(48*j,12,19,85,.22*j,P));
   trail(q=>[-53+106*q,-5-67*s(q*3.14)],B,4);
   polygon(106*t-53,-5-67*h,15,4,.8,W)
 }},
 'mcclintock/E':{name:'발현 억제',tone:'violet',route:'rungs',draw({pair,d,P,B,path,panel}){
   pair(j=>path([[-49,57*j],[0,0],[46,56*j]],P,11));
   panel(0,-23,67*d,19,0,B)
 }},
 'mcclintock/R':{name:'움직이는 유전 인자',tone:'sun',route:'-',draw({s,P,trail,grand}){
   grand();
   trail(q=>[-89+168*q,21-87*s(q*3.14)],P,3)
 }},
 'mcclintock/W1':{name:'색소 반점',tone:'berry',route:'-',draw({N,polar,rnd,t,d,P,B,polygon}){
   N(17,i=>{const r=71*rnd(i);polygon(...polar(r,2.4*i),4+(i%6)*2*d,5,i+t,i%3?P:B)})
 }},
 'mcclintock/W2':{name:'위치 교환',tone:'ion',route:'corkscrew',draw({pair,s,c,t,a,P,B,panel,trail}){
   pair(j=>trail(q=>[j*(136*q-68),j*(41-82*q)+31*s(q*6.28)],j>0?P:B,5));
   pair(j=>panel((t*132-66)*j,33*j*c(a*.5),17,32,t*j))
 }},
 'mcclintock/W3':{name:'발현 억제',tone:'glacial',route:'-',draw({N,pair,s,d,P,B,panel,prism}){
   N(5,i=>panel(i*26-52,0,14,79-26*s(i),.11*i,B));
   pair(j=>prism(-67*j,45*j,142*d,16,j*1.57,P))
 }},
 'mcclintock/W4':{name:'유전 표지',tone:'neon',route:'-',draw({N,d,W,P,B,panel,arrow}){
   N(9,i=>{const y=15*i-61;panel(-19,y,57+i%3*8,9,0,i===4?P:B)});
   arrow(82,0,41-27*d,0,W,6)
 }},
 'mcclintock/W5':{name:'삽입과 이탈',tone:'ruby',route:'binary',draw({pair,v,a,W,P,B,at,panel,arrow}){
   at(0,0,a,()=>{pair(j=>panel(j*45,0,49,17,.1*j,P));panel(0,-51*v,26,27,0,B);arrow(0,57,0,22,W)})
 }},

 // 알렉산더 플레밍
 'fleming/Q':{name:'리소자임',tone:'mint',route:'shards',draw({N,pair,d,h,W,P,B,at,ray,panel}){
   N(6,i=>at(0,(i-3)*17,.13,()=>{pair(j=>panel(j*(22+33*h),j*4,39,13,j*.2,i%2?B:P))}));
   ray(9,-75,-16,64*d,W,5)
 }},
 'fleming/W':{name:'페니실린',tone:'jade',route:'roots',draw({N,s,c,d,P,B,orb,trail}){
   N(3,i=>trail(q=>[-31+32*i+15*s(6*q+i),59-99*q],P,5,d));
   N(5,i=>orb(32*c(i),-48+16*s(i),11,B))
 }},
 'fleming/E':{name:'생장 억제환',tone:'iris',route:'sonar',draw({N,polar,rnd,t,d,P,B,orb,arc}){
   arc(0,0,47,t,5.96,B,6);
   N(11,i=>orb(...polar(52+19*rnd(i)+10*d,i*2.41),7,P))
 }},
 'fleming/R':{name:'페니실린 발견',tone:'fern',route:'-',draw({pair,s,a,B,curve,grand}){
   grand();
   pair(j=>curve(q=>[j*(8+31*q+8*s(q*9+a)),42-98*q],B,3))
 }},
 'fleming/W1':{name:'억제환',tone:'aqua',route:'-',draw({N,c,d,P,B,orb,ring}){
   N(3,i=>{const x=36*i-37,y=29*c(i*3);ring(x,y,37*d,33*d,0,P,4);orb(x,y,12,B)})
 }},
 'fleming/W2':{name:'오염 억제',tone:'sun',route:'-',draw({N,s,c,t,v,a,P,B,curve,orb}){
   N(9,i=>{const x=72*c(i*7);orb(x,(i%5)*16-41-59*t,8*v,B)});
   curve(q=>[142*q-71,49-104*t+12*s(9*q+a)],P,7)
 }},
 'fleming/W3':{name:'분해 반응',tone:'ion',route:'split',draw({N,pair,t,W,P,polygon,zap}){
   N(5,i=>pair(j=>polygon(i*26-52,j*(13+33*t),13,6,t*j,P)));
   zap(-78,0,80,0,W,5)
 }},
 'fleming/W4':{name:'보호 여과',tone:'glacial',route:'-',draw({N,pair,d,P,B,ray,orb}){
   N(6,i=>ray(-58,19*i-47,58,19*i-47,B,3));
   N(5,i=>orb(i*24-49,-76+31*d,8));
   pair(j=>ray(62*j,-62,62*j,61,P,6))
 }},
 'fleming/W5':{name:'집락 분기',tone:'fern',route:'roots',draw({pair,t,h,P,B,radial,ray,orb}){
   radial(5,t,i=>{ray(0,0,41,0,B,4);
   pair(j=>{ray(41,0,62,21*j,P,3);orb(62,j*21,8*h)})})
 }},

 // 잉에 레만
 'lehmann/Q':{name:'P파 도달',tone:'ore',route:'spring',draw({N,s,d,a,W,P,B,ray,arrow}){
   N(15,i=>{const x=i*11-77+7*s(1.17*i-a);ray(x,-29,x,33,i%3?P:B,3)});
   arrow(-79,46,74*d,46,W)
 }},
 'lehmann/W':{name:'경계면 반사',tone:'iron',route:'-',draw({t,B,path,star,panel}){
   panel(0,25,143,14,.13);
   path([[-65,-63],[-4,21],[68,-37]],B,4);
   star(-65+127*t,-65+156*(.5-Math.abs(t-.5)),15)
 }},
 'lehmann/E':{name:'그림자대',tone:'dusk',route:'bend',draw({pair,s,d,P,B,facet,trail}){
   facet([[0,-62],[-79,52],[64,54]],'#151432','ba',P);
   pair(j=>trail(q=>[j*85*s(q*2),-66+121*q],B,3,d))
 }},
 'lehmann/R':{name:'내핵의 단서',tone:'ore',route:'-',draw({B,trail,grand}){
   grand();
   trail(q=>[-78+155*q,57-144*q*(1-q)],B,4)
 }},
 'lehmann/W1':{name:'내핵 관통',tone:'sun',route:'laser',draw({pair,s,d,W,P,disc,ring,trail}){
   disc(0,0,35,'#db492e');
   ring(0,0,43,43,0,W,3);
   pair(j=>trail(q=>[-92+186*q,j*34*s(q*6.28)],P,4,d))
 }},
 'lehmann/W2':{name:'도달 시간차',tone:'aqua',route:'-',draw({pair,ease,s,t,d,P,B,panel,trail}){
   pair(j=>{const progress=j<0?d:ease((t-.25)*2);trail(q=>[-86+166*q,j*21+23*s(q*37)*s(q*3.14)],j<0?P:B,4,progress);panel(81,j*21,7,32)})
 }},
 'lehmann/W3':{name:'굴절 경로',tone:'azure',route:'split',draw({N,d,P,B,path,prism}){
   N(3,i=>path([[-61,-63+34*i],[-16,17],[37,-21*i],[85*d,-25*i+21]],i%2?P:B,3));
   prism(-15,49,33,55,.09)
 }},
 'lehmann/W4':{name:'반사파',tone:'quartz',route:'ripple',draw({N,a,W,P,B,at,ray,path,arc}){
   at(0,0,a*.4,()=>{path([[-61,-43],[0,32],[59,-43]],W,7);ray(-63,39,63,39,P,9);N(3,i=>arc(0,28,19+i*18,3.8,1.89,B))})
 }},
 'lehmann/W5':{name:'그림자대 관측',tone:'violet',route:'-',draw({N,t,P,B,radial,facet,arc,star}){
   radial(2,t,i=>{arc(0,0,79,-.88,1.76,P,6);facet([[0,0],[49,-58],[69,28]],B,'53');N(4,j=>star(62,21*j-32,6))})
 }},

 // 에드워드 로렌츠
 'lorenz/Q':{name:'대류 흐름',tone:'fire',route:'wind',draw({pair,s,a,P,curve,arrow}){
   pair(j=>{const C=j<0?P:'#57deff';curve(q=>[34*j+16*s(q*8+a),65-134*q],C,5);arrow(28*j,41*j,28*j,-64*j,C)})
 }},
 'lorenz/W':{name:'온도 차',tone:'ruby',route:'sine',draw({pair,s,c,d,a,P,B,orb,trail}){
   pair(j=>{const C=j<0?P:B;orb(j*47,j*19,26-8*j*c(a),C);trail(q=>[j*(47-83*q),j*(27-54*q-33*s(q*3.14))],C,4,d)})
 }},
 'lorenz/E':{name:'초깃값 변화',tone:'azure',route:'pair',draw({pair,s,d,W,P,B,star,trail}){
   pair(j=>trail(q=>[153*q-73,42*s(q*8+j*q*q*3)],j>0?P:B,4,d));
   star(-73,0,12,W)
 }},
 'lorenz/R':{name:'나비 효과',tone:'rose',route:'-',draw({pair,s,a,B,leaf,grand}){
   grand();
   pair(j=>leaf(0,0,62,-1.57+j*(.85+.4*s(a)),B,12))
 }},
 'lorenz/W1':{name:'순환 회복',tone:'jade',route:'-',draw({pair,polar,h,a,P,B,arc,star,leaf}){
   pair(j=>{arc(0,0,52,a+j*1.57,2.23,j>0?P:B,8);leaf(...polar(52,a+j*1.57+2.2),36,a+j*1.57+3.5,j>0?B:P)});
   star(0,0,23*h)
 }},
 'lorenz/W2':{name:'작은 교란',tone:'quartz',route:'-',draw({N,hue,s,a,curve,star}){
   N(4,i=>curve(q=>[-82+164*q,49*s(8*q+q**2*i*1.6+a)*q],hue[i+1],3));
   star(-82,0,11)
 }},
 'lorenz/W3':{name:'대류 분기',tone:'ruby',route:'roots',draw({pair,s,c,a,P,B,curve,orb}){
   pair(j=>{curve(q=>[-48+114*q,55*j*s(1.57*q)+8*c(15*q+a)],j<0?P:B,5);orb(67,55*j,12,j<0?P:B)})
 }},
 'lorenz/W4':{name:'궤도 이탈',tone:'dusk',route:'bend',draw({s,d,h,a,P,B,ring,trail,burst}){
   ring(-24,8,54,32,-.53,P,3);
   trail(q=>[-62+152*q,30+24*s(5*q)-82*q*q],B,4,d);
   burst(71,-57,6,27*h,a)
 }},
 'lorenz/W5':{name:'대류 흡입',tone:'ocean',route:'-',draw({N,d,a,W,P,B,arc,arrow}){
   N(7,i=>{const y=i*19-52,r=28+41*(i/6)**2;arc(0,y,r,a+i,4.4,i%2?B:P,3)});
   arrow(0,73,0,-51*d,W,6)
 }},

 // 요하네스 케플러
 'kepler/Q':{name:'초점 조준',tone:'sun',route:'dart',draw({pair,s,d,W,P,B,at,ring,star,trail}){
   at(0,0,-.42,()=>{ring(0,0,82,52,0,B);pair(j=>star(63*j,0,j>0?18:7,P));trail(q=>[-63+125*q,-51*s(q*3.14)],W,4,d)})
 }},
 'kepler/W':{name:'주기 법칙',tone:'space',route:'arc',draw({N,polar,a,W,B,orb,arc,star}){
   N(3,i=>{const r=29+i*24,k=a*2/(1+i)**1.5;arc(0,0,r,k-1.6/(i+1),1.6/(i+1),B,6);orb(...polar(r,k),8+i)});
   star(0,0,18,W)
 }},
 'kepler/E':{name:'근일점 가속',tone:'ember',route:'meteor',draw({N,s,d,P,B,star,trail}){
   star(-42,0,24,B);
   N(4,i=>trail(q=>[86-146*q,39-13*i-60*s(q*2.8)],i%2?B:P,3,d))
 }},
 'kepler/R':{name:'면적 속도 일정',tone:'brass',route:'-',draw({a,W,star,grand}){
   grand();
   star(-53,0,12,W,a)
 }},
 'kepler/W1':{name:'초점 회귀',tone:'sun',route:'pendulum',draw({s,c,T,a,W,P,B,at,curve,orb,star}){
   at(0,0,a,()=>{star(-32,0,16,B);curve(q=>[68*c(T*q),27*s(T*q)],P,4);orb(68,0,13,W)})
 }},
 'kepler/W2':{name:'근일점 가속',tone:'fire',route:'-',draw({N,polar,a,P,B,arc,star,prism}){
   N(4,i=>{const k=1.3*i+a;arc(-21,0,29+i*14,k,1.19,P,5);prism(...polar(29+i*14,k+1.19),24,8,k+2.57,B)});
   star(-21,0,13)
 }},
 'kepler/W3':{name:'공전 동기화',tone:'mist',route:'-',draw({N,s,c,v,a,P,B,ring,prism}){
   N(3,i=>{const k=a+2*i*v;ring(0,0,38+i*20,19+i*10,.26,B);prism((38+20*i)*c(k),33*s(k+.26),36,10,k,P)})
 }},
 'kepler/W4':{name:'초점 중력',tone:'space',route:'-',draw({N,s,c,d,W,P,B,star,trail}){
   star(39,0,21,W);
   N(5,i=>trail(q=>[39+111*(1-q)*c(3+4*q+i/4),62*(1-q)*s(2*q+2.5*i)],i%2?P:B,3,d))
 }},
 'kepler/W5':{name:'행성 정렬',tone:'iron',route:'beads',draw({N,hue,s,v,a,W,at,ray,orb}){
   at(0,0,-.24,()=>{ray(-91,0,91,0,W,5);N(5,i=>orb(35*i-73,38*v*s(a+i),7+i*2,hue[i]))})
 }},

 // 해리 해먼드 헤스
 'hess/Q':{name:'음향 측심',tone:'ocean',route:'-',draw({N,t,W,P,B,path,arc}){
   N(5,i=>arc(-82,0,33+29*((i+t)%5),-.53,.53*2,i%2?P:B,4));
   path([[41,-63],[59,-21],[41,3],[79,62]],W,4)
 }},
 'hess/W':{name:'해양 지각',tone:'ocean',route:'-',draw({N,pair,s,t,a,W,P,B,curve,facet,orb}){
   pair(j=>{const x=j*42;facet([[j*85,-15],[x,-3],[j*13,31],[j*18,54],[j*85,24]],B,'78');N(3,i=>curve(q=>[j*(19+63*q),39-37*q+8*i+5*s(a+9*q)],P,3))});
   N(3,i=>curve(q=>[164*q-82,-61+14*i+7*s(q*12+a)],P,4));
   N(5,i=>orb(11*s(a+i),37-98*((t+i/5)%1),4,W))
 }},
 'hess/E':{name:'해구 침강',tone:'space',route:'jet',draw({pair,d,P,B,facet,arrow}){
   pair(j=>facet([[84*j,-48],[14*j,-43],[0,51*d],[63*j,11]],P,'70'));
   arrow(0,-84,0,47*d,B,6)
 }},
 'hess/R':{name:'해저 확장',tone:'lava',route:'-',draw({N,s,h,a,P,flame,grand}){
   grand();
   N(7,i=>flame(12*s(a+i),i*20-37,28+28*h,9,.5*s(i),P))
 }},
 'hess/W1':{name:'해저 확장',tone:'rock',route:'-',draw({N,pair,s,d,h,a,W,P,B,curve,facet,orb,arrow}){
   const y=19-89*h;
   facet([[-92,43],[-45,21],[-26,23],[0,y],[27,16],[61,32],[88,26],[83,59],[-85,62]],P,'b4');
   N(4,i=>curve(q=>[172*q-86,43+4*i-(35+41*h-9*i)*s(3.14*q)**8],i%2?B:P,3));
   pair(j=>{arrow(19*j,-6,j*87*d,-22,W);N(4,i=>orb(j*(11+7*i),y-7-16*s(i+a),4,B))})
 }},
 'hess/W2':{name:'섭입 유도',tone:'ocean',route:'-',draw({N,d,P,B,facet,trail}){
   N(4,i=>trail(q=>[-86+157*q,-39+11*i+84*q**3],i%2?B:P,4,d));
   facet([[6,-23],[76,-37],[84,21]],P)
 }},
 'hess/W3':{name:'새 지각',tone:'lava',route:'-',draw({pair,d,P,B,star,prism,zap}){
   pair(j=>{prism(31*j,51,127*d,31,.27*j,'#9f715c');zap(11*j,55,23*j,-66,P,4)});
   star(0,38,17,B)
 }},
 'hess/W4':{name:'해저 주사',tone:'ion',route:'-',draw({N,s,t,P,B,curve,facet}){
   N(6,i=>curve(q=>[141*q-73,21*i-48+18*s(8*q+i*.25)],B,2));
   facet([[0,-83],[-68+121*t,53],[-42+121*t,51]],P,'aa')
 }},
 'hess/W5':{name:'확장축',tone:'copper',route:'-',draw({N,pair,c,d,h,W,P,B,ray,path,orb}){
   N(8,i=>{const y=i*19-68,x=12*c(.8*i);orb(x,y,7*h+3);pair(j=>ray(x+8*j,y,(28+49*d)*j,y+j*13,i%3?B:P,4))});
   path([[-6,-73],[7,-17],[-9,40],[1,75]],W,4)
 }},

 // 스티븐 호킹
 'hawking/Q':{name:'호킹 복사',tone:'sun',route:'flare',draw({N,t,W,P,B,ray,orb,arc}){
   N(4,i=>{const x=36*i-54;orb(x,26-84*t,7,B);orb(x,22+38*t,6,'#9052de');ray(x,27,x,32-83*t,P,1.4)});
   arc(0,88,77,3.74,1.96,W,4)
 }},
 'hawking/W':{name:'사건의 지평선',tone:'space',route:'-',draw({N,pair,s,c,t,d,v,a,W,P,B,arc,star,trail}){
   pair(j=>{const C=j<0?P:B;
   arc(0,0,57,1.57*j+t*.7,2.81,C,7);
   N(4,i=>{const v=i*.64+1.57*j+t*.7;trail(q=>[60*c(v)-j*86*(1-q),60*s(v)+19*s(3.14*q)],C,2,d);star(57*c(v),57*s(v),8,W)})});
   arc(0,0,37,a,4.6,W,2)
 }},
 'hawking/E':{name:'중력 붕괴',tone:'violet',route:'roots',draw({d,a,W,P,B,radial,ray,facet,disc}){
   radial(7,a*.23,i=>{const r=87-68*d;facet([[r,0],[r+28,-17],[r+22,19]],i%2?P:B);ray(89,-12,r,0,W)});
   disc(0,0,17,'#130725')
 }},
 'hawking/R':{name:'블랙홀 증발',tone:'ember',route:'-',draw({pair,ease,t,h,W,B,flash,burst,grand}){
   grand();
   pair(j=>flash(j*11,11,112*h,9,B));
   burst(0,0,19,99*ease((t-.55)*3),t,W)
 }},
 'hawking/W1':{name:'탈출 한계',tone:'dusk',route:'-',draw({N,s,d,W,P,B,panel,trail}){
   N(7,i=>trail(q=>[-88+93*q+38*s(q*3.1),21*(i-3)*(1-.62*q)+32*s(q*5)],i%2?B:P,3,d));
   panel(21,0,9,104,.16,W)
 }},
 'hawking/W2':{name:'열복사',tone:'lava',route:'-',draw({N,hue,s,a,at,curve}){
   N(6,i=>at(-71,0,(i-2.5)*.2,()=>curve(q=>[143*q,9*s(q*(13+i*6)-a)],hue[i],3)))
 }},
 'hawking/W3':{name:'마지막 섬광',tone:'sun',route:'-',draw({pair,d,h,a,W,P,B,star,prism,burst}){
   star(0,0,38*h,W,a*.15);
   pair(j=>prism(7*j,0,92*d,11,1.57*j,P));
   burst(0,0,13,96*d,.42,B)
 }},
 'hawking/W4':{name:'빛원뿔',tone:'glacial',route:'-',draw({pair,t,W,P,B,facet,ring}){
   pair(j=>{facet([[0,0],[-51,j*66],[51,j*66]],P,'62');ring(0,66*j,51,12,0,B,3);ring(0,65*j*t,51*t,12*t,0,W)})
 }},
 'hawking/W5':{name:'복사 잔향',tone:'berry',route:'-',draw({N,s,c,a,P,B,orb,arc}){
   N(5,i=>{const r=23+15*i;arc(-16,17,r,-2.9+.29*s(a+i),1.87,i%2?P:B,3);orb(-16+r*c(a+i),17+r*s(a+i),6)})
 }},

 // 갈릴레오 갈릴레이
 'galileo/Q':{name:'경사면 가속',tone:'rock',route:'beads',draw({N,t,W,P,B,path,orb}){
   path([[-73,-49],[75,41],[-73,41],[-73,-49]],B,4);
   N(4,i=>orb(-65+133*((i+t)/4)**2,-57+83*((i+t)/4)**2,11,i===3?W:P))
 }},
 'galileo/W':{name:'포물선 도약',tone:'sun',route:'vault',draw({N,s,d,P,B,orb,trail}){
   trail(q=>[159*q-78,39-411*q*(1-q)],P,5,d);
   N(4,i=>orb(39*i-56,31-87*s((i+.5)*.78),6+i,B))
 }},
 'galileo/E':{name:'금성의 위상',tone:'glacial',route:'arc',draw({v,W,P,disc,arc,star}){
   disc(0,0,47,'#fff1b746');
   disc(23*v+11,-3,45,'#232051');
   arc(0,0,55,-1.63,3.4,P,3);
   star(47,-31,12,P)
 }},
 'galileo/R':{name:'목성의 네 위성',tone:'ore',route:'-',draw({W,P,ray,arc,grand}){
   grand();
   ray(-26,-8,24,-8,W,3);
   arc(13,6,5,0,6.28,P,4)
 }},
 'galileo/W1':{name:'구름 가속',tone:'copper',route:'-',draw({N,s,c,d,a,W,P,B,at,ray,ring}){
   at(0,0,.39,()=>{ray(-84,31,82,31,B,5);
   N(3,i=>{const x=49*i-61+22*d;ring(x,7,23,23,0,P,4);ray(x,7,x+22*c(a),7+22*s(a),W,4)})})
 }},
 'galileo/W2':{name:'포물선 낙하',tone:'fire',route:'vault',draw({N,a,W,P,B,orb,arc,prism}){
   orb(0,0,28,P);
   N(5,i=>prism(i*9-17,8,73-i*9,7,-.59,B));
   arc(0,0,38,a,3,W)
 }},
 'galileo/W3':{name:'목성 관측',tone:'azure',route:'-',draw({N,polar,a,W,P,B,ray,orb,arc,star}){
   orb(0,-4,41,P);
   N(4,i=>ray(-33,14*i-23,34,14*i-23,B,4));
   arc(0,0,57,a,1.23,W,4);
   star(...polar(57,a),13)
 }},
 'galileo/W4':{name:'위상 변화',tone:'sun',route:'arc',draw({N,a,W,at,disc}){
   at(0,0,a,()=>{N(3,i=>{disc((i-1)*47,0,22,W);disc((i-1)*47+9+9*i,0,18,'#5a3263')})})
 }},
 'galileo/W5':{name:'진자 운동',tone:'brass',route:'-',draw({N,s,c,a,W,P,B,ray,orb}){
   N(5,i=>{const k=.87*s(a+i*.24);ray(0,-71,92*s(k),92*c(k)-71,B,2);orb(92*s(k),92*c(k)-71,7+i,P)});
   ray(-48,-71,48,-71,W,4)
 }},

 // 어니스트 러더퍼드
 'rutherford/Q':{name:'알파 입자',tone:'ember',route:'-',draw({N,d,a,W,P,B,at,radial,ray,orb}){
   N(3,i=>at(51*d,-46+i*46,.2*(i-1),()=>radial(4,a,k=>orb(11,0,9,k%2?P:B))));
   N(3,i=>ray(-78,0,36*d,-44+i*44,W,3))
 }},
 'rutherford/W':{name:'원자핵 모형',tone:'sun',route:'-',draw({s,c,t,a,W,B,radial,orb,ring}){
   radial(3,.3+t,i=>{ring(0,0,74,21,0,B);orb(74*c(a),21*s(a),7,W)});
   orb(0,0,21)
 }},
 'rutherford/E':{name:'반감기',tone:'jade',route:'steps',draw({N,rnd,t,v,a,P,B,orb,star}){
   N(4,i=>N(4,j=>{const x=31*i-47,y=29*j-42;if(rnd(i*4+j)<.5**(4*t))orb(x,y,12,P);else star(x,y,7*v,B,a)}))
 }},
 'rutherford/R':{name:'금박 산란',tone:'copper',route:'-',draw({h,a,W,burst,grand}){
   grand();
   burst(0,-6,11,46*h,a*.1,W)
 }},
 'rutherford/W1':{name:'대각 산란',tone:'brass',route:'-',draw({N,d,W,P,B,path,orb}){
   orb(-11,0,19,B);
   N(6,i=>{const y=(i-2.5)*21;path([[-78,y*.24],[-14,y*.37],[79*d,y*1.31]],i%2?P:W,3)})
 }},
 'rutherford/W2':{name:'직진 입자',tone:'neon',route:'beads',draw({N,t,P,B,ray,orb}){
   N(4,i=>{const y=24*i-37;ray(-83,y,87,y,B,3);orb(168*((t+i*.17)%1)-81,y,9,P)})
 }},
 'rutherford/W3':{name:'산란 검출',tone:'ocean',route:'-',draw({N,h,W,P,B,at,ray,star,panel}){
   N(14,i=>at(0,0,i*.36-2.33,()=>{panel(74,0,16,23,0,P);
   if(i%3===1){ray(-23,3,67,0,B);star(69,0,15*h,W)}}))
 }},
 'rutherford/W4':{name:'집중 전하',tone:'ruby',route:'-',draw({d,a,W,P,B,radial,ray,orb,arrow}){
   radial(8,a*.25,i=>{orb(27,0,12,i%2?P:B);arrow(43,0,82*d,0,W)});
   ray(-13,0,13,0,W,5);
   ray(0,-13,0,13,W,5)
 }},
 'rutherford/W5':{name:'반감 신호',tone:'iris',route:'-',draw({N,h,W,P,B,path,star,block}){
   N(5,i=>{const H=112*.5**i;block(31*i-68,44,21,H,i%2?P:B);star(31*i-68,40-H,13*h,B)});
   path([[-69,-69],[-38,-12],[-7,16],[67,43]],W,3)
 }},

 // 베르너 하이젠베르크
 'heisenberg/Q':{name:'행렬 전이',tone:'ion',route:'binary',draw({N,s,t,a,W,P,B,star,panel}){
   N(4,i=>N(4,j=>{const x=i*30-45,y=j*28-42;panel(x,y,21,19,.16*s(a+i),i===j?B:P);if((i+j)%4===Math.floor(4*t))star(x,y,14,W)}))
 }},
 'heisenberg/W':{name:'비가환 방벽',tone:'dusk',route:'-',draw({N,pair,h,W,P,B,at,ray,panel,zap}){
   pair(j=>at(j*38,0,j*.16,()=>{panel(0,0,48,104,0,j<0?P:B);N(3,i=>ray(-19,29*i-27,19,(i-1)*29*j*h,W,4))}));
   zap(-12,-48,14,53,W)
 }},
 'heisenberg/E':{name:'파동 묶음',tone:'azure',route:'sine',draw({pair,s,a,P,B,curve}){
   pair(j=>curve(q=>[164*q-82,j*57*s(q*3.14)**4],B));
   curve(q=>[164*q-82,57*s(q*3.14)**4*s(36*q-a)],P,4)
 }},
 'heisenberg/R':{name:'불확정성 원리',tone:'dusk',route:'-',draw({pair,h,v,W,arrow,grand}){
   grand();
   pair(j=>arrow(0,0,j*(23+58*h),j*35*v,W,2))
 }},
 'heisenberg/W1':{name:'순서 교환',tone:'berry',route:'fold',draw({pair,t,a,W,P,B,at,polygon,arrow}){
   at(0,0,a*.5,()=>{polygon(-37,0,32,3,t,P);polygon(37,0,28,4,-t,B);pair(j=>arrow(-42*j,45*j,42*j,45*j,W))})
 }},
 'heisenberg/W2':{name:'위치 국소화',tone:'glacial',route:'-',draw({pair,s,d,P,B,curve,panel,flash}){
   curve(q=>[177*q-88,39-114*s(q*3.14)**(2+44*d)],P,5);
   pair(j=>panel(j*(71-49*d),0,7,93,0,B));
   flash(0,33,114,11)
 }},
 'heisenberg/W3':{name:'운동량 확산',tone:'quartz',route:'-',draw({N,s,c,a,P,B,arrow}){
   N(11,i=>{const k=(i-5)*.107;arrow(-66,0,(121+27*s(a+i))*c(k)-66,135*s(k),i%2?B:P,3)})
 }},
 'heisenberg/W4':{name:'묶음 이동',tone:'ion',route:'sine',draw({N,s,t,a,P,B,curve}){
   N(3,i=>curve(q=>[q*104-85+52*t,16*i-16+33*s(22*q-a+i*.38)*s(3.14*q)],i%2?B:P,3))
 }},
 'heisenberg/W5':{name:'분포 측정',tone:'neon',route:'-',draw({N,c,t,W,P,ray}){
   N(15,i=>{const H=91*c((i-7)*.19)**3+6;ray(11*i-78,39,11*i-78,39-H,P,6)});
   ray(157*t-77,-66,157*t-77,58,W,5)
 }},

 // 에르빈 슈뢰딩거
 'schrodinger/Q':{name:'파동함수',tone:'aqua',route:'helix',draw({N,s,c,d,a,P,B,orb,trail}){
   trail(q=>[155*q-78,52*s(q*14-a)*s(q*3.14)],P,5,d);
   N(11,i=>orb(14*i-71,42*c(i*1.28-a),4,B))
 }},
 'schrodinger/W':{name:'상태 중첩',tone:'space',route:'-',draw({pair,s,a,W,P,B,curve,star}){
   pair(j=>{curve(q=>[131*q-66,47*s(q*(j<0?6.28:12.56)+a*j)],j>0?P:B,3);star(0,47*s(a*j),12,W)})
 }},
 'schrodinger/E':{name:'장벽 투과',tone:'ion',route:'pulse',draw({pair,s,a,W,P,B,curve,panel,zap}){
   panel(0,0,27,115,0,B);
   pair(j=>curve(q=>[j*(17+68*q),(j<0?37:17)*s(q*13+a*j)],P,4));
   zap(-14,0,14,0,W)
 }},
 'schrodinger/R':{name:'우물 속 정상파',tone:'mint',route:'-',draw({pair,h,P,prism,grand}){
   grand();
   pair(j=>prism(81*j,42,101*h,10,0,P))
 }},
 'schrodinger/W1':{name:'터널링 광선',tone:'violet',route:'laser',draw({N,s,d,a,W,P,B,star,panel,trail}){
   N(4,i=>panel(15*i-28,0,8,86-i*8,0,P));
   trail(q=>[157*q-77,23*s(19*q-a)*(1-q)],W,4,d);
   star(69,0,12,B)
 }},
 'schrodinger/W2':{name:'구속 상태',tone:'glacial',route:'-',draw({N,t,W,P,B,ray,path}){
   path([[-88,-51],[-53,-51],[-49,41],[49,41],[53,-51],[88,-51]],B,6);
   N(3,i=>ray(-42,i*21-18,42,i*21-18,i===Math.floor(t*3)?W:P,5))
 }},
 'schrodinger/W3':{name:'확률 마디',tone:'rose',route:'-',draw({N,s,a,W,P,B,ray,ring,star}){
   N(4,i=>{const x=42*i-63;ring(x,0,19,31+17*s(a+i),0,i%2?B:P,4);star(x-21,0,8,W)});
   ray(-86,0,86,0,W,1.5)
 }},
 'schrodinger/W4':{name:'두 성분',tone:'azure',route:'split',draw({pair,d,a,W,P,B,arc,leaf}){
   pair(j=>{leaf(0,0,86*d,j<0?-.39:2.75,j<0?P:B,34);arc(0,0,66,a+j*1.57,1.43,W)})
 }},
 'schrodinger/W5':{name:'파동 전파',tone:'mint',route:'ripple',draw({N,t,W,P,B,ring,arrow}){
   N(5,i=>{const x=132*((t+i*.14)%1)-64;ring(x,0,15,49-22*i/5,.36,i%2?P:B,3)});
   arrow(-78,0,86,0,W,4)
 }},

 // 리처드 파인만
 'feynman/Q':{name:'광자 교환',tone:'sun',route:'spring',draw({pair,s,a,W,P,B,curve,star,arrow}){
   pair(j=>{arrow(65*j,-54,34*j,-11,P,4);arrow(34*j,-11,58*j,51,P,4);star(34*j,-11,14,W)});
   curve(q=>[68*q-34,-11+11*s(q*25+a)],B,4)
 }},
 'feynman/W':{name:'상호작용 꼭짓점',tone:'mint',route:'dart',draw({t,d,v,a,W,P,B,radial,orb,arrow,burst}){
   radial(3,t-.4,i=>{arrow(76,0,9,0,i%2?P:B,4);orb(72*v,0,7,W)});
   burst(0,0,6,38*d,a,B)
 }},
 'feynman/E':{name:'파인만 도표',tone:'quartz',route:'binary',draw({pair,s,a,P,B,path,curve}){
   pair(j=>path([[-66,j*62],[-24,j*35],[23,j*35],[66,j*62]],B,4));
   pair(j=>curve(q=>[23*j+7*s(26*q-a),71*q-35],P,3))
 }},
 'feynman/R':{name:'경로 적분',tone:'space',route:'-',draw({N,t,h,W,star,grand}){
   grand();
   N(3,i=>star(-77+154*t,(i-1)*56*h,10,W))
 }},
 'feynman/W1':{name:'가상 광자 교환',tone:'volt',route:'ripple',draw({pair,s,t,a,W,P,B,at,curve,orb,ring,star}){
   pair(j=>at(28*j,23*j,t,()=>{ring(0,0,23,14,.2,P,4);orb(0,0,8,B)}));
   curve(q=>[-48+97*q+13*s(q*42+a),-59+118*q],W,3);
   star(96*t-48,118*t-59,12,P)
 }},
 'feynman/W2':{name:'경로 합산',tone:'aqua',route:'-',draw({N,hue,s,d,W,curve,star,arrow}){
   N(6,i=>{const k=22*i-55;curve(q=>[135*q-69,k*s(3.14*q)],hue[i],2)});
   arrow(64,0,64,-47*d,W,6);
   star(64,0,17)
 }},
 'feynman/W3':{name:'꼭짓점 분기',tone:'sun',route:'split',draw({pair,s,d,a,W,P,B,curve,orb,star,arrow}){
   pair(j=>{arrow(0,0,69*d,54*j*d,P,5);star(67,54*j,10,B)});
   curve(q=>[q*83-83,12*s(q*32-a)],W,3);
   orb(0,0,15)
 }},
 'feynman/W4':{name:'반대 경로',tone:'ruby',route:'pair',draw({pair,s,a,W,P,B,at,curve,star,polygon}){
   at(0,0,a*.5,()=>{pair(j=>{const C=j>0?P:B;curve(q=>[47*s(q*3.14)*j,124*q-62],C,6);polygon(47*j,0,14,3,1.57*j,C)});star(0,-62,15,W);star(0,62,15,W)})
 }},
 'feynman/W5':{name:'진폭 합성',tone:'rose',route:'-',draw({N,hue,s,c,t,d,h,a,W,arrow,burst}){
   N(5,i=>arrow(-59,29,36*c(i*1.19+a),46*s(i*1.19+a),hue[i],3));
   arrow(-59,29,78*d,-42,W,6);
   burst(72,-42,9,32*h,t)
 }},

 // 존 돌턴
 'dalton/Q':{name:'원자 기호',tone:'sun',route:'-',draw({N,h,P,B,ray,disc,orb,ring}){
   N(3,i=>{const x=-38+i*48,y=(i-1)*28;ring(x,y,26,26,0,P,4);if(i===0)disc(x,y,17,B);if(i===1)ray(x,y-24,x,y+24,B,4);if(i===2)orb(x,y,12*h)})
 }},
 'dalton/W':{name:'원자 모형',tone:'iron',route:'-',draw({N,s,c,t,a,W,P,B,ray,orb,ring,arc}){
   orb(0,4,39,P);
   arc(0,4,27,a,1.57,W,6);
   N(4,i=>{const k=i*1.57+t;orb(65*c(k),60*s(k),9,B);ray(43*c(k),43*s(k),58*c(k),54*s(k),P,2)});
   ring(0,4,45,45,0,W,2)
 }},
 'dalton/E':{name:'혼합 기체',tone:'ember',route:'jet',draw({N,hue,s,c,t,orb}){
   N(18,i=>{const k=(i*.53+t*2),r=75-42*t;orb(r*c(k),r*s(k*2),6+4*(i%3),hue[i%3])})
 }},
 'dalton/R':{name:'배수 비례 법칙',tone:'quartz',route:'-',draw({pair,t,P,star,grand}){
   grand();
   pair(j=>star(j*52,19-64*t,13,P))
 }},
 'dalton/W1':{name:'기호 연쇄',tone:'sun',route:'beads',draw({N,s,a,W,P,B,ray,ring}){
   N(5,i=>{const x=i*33-66,y=26*s(i+a);ring(x,y,15,15,0,B,4);ray(x-12,y,x+12,y,P,4);if(i%2)ray(x,y-12,x,y+12,W,4)})
 }},
 'dalton/W2':{name:'단단한 구체',tone:'brass',route:'-',draw({a,W,P,B,radial,orb,arc}){
   radial(6,a*.2,i=>{orb(57,0,25,i%2?P:B);arc(57,0,19,2.6,1.46,W,2)})
 }},
 'dalton/W3':{name:'정수비 분열',tone:'rose',route:'-',draw({N,d,W,P,B,at,ray,orb}){
   N(3,i=>at(-34+i*42,0,(i-1)*.16,()=>N(i+1,j=>{const y=39*(j-i/2);orb(17*d,y,16,i%2?P:B);ray(-16,0,0,y,W)})))
 }},
 'dalton/W4':{name:'부분 압력',tone:'ion',route:'-',draw({N,hue,d,orb,panel,arrow}){
   N(3,i=>{const x=52*i-54;panel(x,0,45,96,0,hue[i+2]);arrow(x,29,x,31-23*(i+1)*d,hue[i+2],5);orb(x,41,8)})
 }},
 'dalton/W5':{name:'두 번째 결합',tone:'copper',route:'-',draw({pair,ease,t,d,W,P,B,ray,orb}){
   pair(j=>orb(j*(76-52*d),-17,23,j<0?P:B));
   orb(0,67-52*ease((t-.3)*3),19,W);
   pair(j=>ray(27*j,-13,0,13,P,6))
 }},

 // 로베르트 분젠
 'bunsen/Q':{name:'분젠 버너',tone:'azure',route:'jet',draw({d,W,P,B,block,flame}){
   block(0,59,27,51,B);
   flame(0,7,108*d,29,0,P);
   flame(0,1,51,11,.13,W)
 }},
 'bunsen/W':{name:'불꽃 반응',tone:'ember',route:'-',draw({N,hue,c,a,B,ring,flame}){
   N(3,i=>flame(54*i-54,49,52+25*c(a+i),10,.19*(i-1),hue[2*i]));
   ring(0,43,76,17,0,B,3)
 }},
 'bunsen/E':{name:'루비듐 적색선',tone:'ruby',route:'laser',draw({N,t,W,P,ray,star,prism}){
   N(3,i=>{const y=i*19-19;ray(-88,y,84,y,P,i===1?7:3);star(144*t-65,y,14,W)});
   prism(-53,52,103,16,.29,P)
 }},
 'bunsen/R':{name:'세슘 청색선',tone:'azure',route:'-',draw({N,h,P,flash,grand}){
   grand();
   N(2,i=>flash(34*i-17,84,172*h,6,P))
 }},
 'bunsen/W1':{name:'불꽃 분광',tone:'sun',route:'-',draw({N,hue,s,d,a,W,P,B,ray,orb,arc,prism,block,flame}){
   block(-48,26,18,32,B);
   flame(-48,-6,67*d,18,.28,P);
   N(7,i=>{const k=i*.17-.51,x=74-28*k*k,y=117*k;ray(-32,0,x,y,hue[i],2);prism(x,y,27+12*s(a+i),6,.11,hue[i]);orb(x,y,7,hue[i])});
   arc(-49,0,114,-.57,1.12,W)
 }},
 'bunsen/W2':{name:'고온 불꽃',tone:'lava',route:'-',draw({N,c,t,d,P,B,orb,flame}){
   N(4,i=>flame(i*24-37,43,(129-23*Math.abs(i-1.5))*d,24,.1,P));
   N(9,i=>orb(71*c(i),34-109*((t+i/9)%1),4,B))
 }},
 'bunsen/W3':{name:'적색 섬광',tone:'ruby',route:'rays',draw({pair,h,W,P,ray,star,prism}){
   star(0,0,53*h,P,.75);
   ray(-96,0,96,0,P,12);
   ray(-96,0,96,0,W,3);
   pair(j=>prism(38*j,0,45,13,j*1.57))
 }},
 'bunsen/W4':{name:'청색 잔광',tone:'glacial',route:'-',draw({N,t,W,P,B,dim,trail,flame}){
   N(5,i=>dim(1-i*.14,()=>flame(i*32-62,31-36*t,98-i*9,16,.38,i%2?B:P)));
   trail(q=>[164*q-82,46-54*q],W,3)
 }},
 'bunsen/W5':{name:'기체 팽창',tone:'copper',route:'-',draw({s,t,d,a,W,P,B,radial,ray,orb,flame}){
   radial(9,t,i=>{const x=16+59*d;orb(x,0,10+3*s(i+a),i%2?B:P);ray(21,0,x-9,0,W)});
   flame(0,26,71,20)
 }},

 // 스반테 아레니우스
 'arrhenius/Q':{name:'전해질 해리',tone:'ruby',route:'pair',draw({pair,d,W,P,B,ray,orb,zap}){
   pair(j=>{const x=j*(12+43*d);orb(x,22*j,24,j<0?P:B);ray(x-11,22*j,x+11,22*j,W,5);if(j<0)ray(x,-33,x,-11,W,5)});
   zap(-24,12,24,-15,W)
 }},
 'arrhenius/W':{name:'이온 전도',tone:'ion',route:'spark',draw({N,pair,c,t,a,W,P,B,orb,panel,zap}){
   pair(j=>{panel(j*59,0,11,124);N(5,i=>orb(j*(89*((t+i*.21)%1)-43),j*19+8*c(a+i),7,j<0?P:B))});
   zap(-54,0,54,0,W)
 }},
 'arrhenius/E':{name:'활성화 장벽',tone:'copper',route:'rise',draw({s,t,h,W,P,B,curve,orb,arrow}){
   curve(q=>[-84+168*q,24-87*s(3.14*q)**4+15*q],P,5);
   orb(t*168-84,11-87*h**4+15*t,12,B);
   arrow(-23,12,-23,-57,W,3)
 }},
 'arrhenius/R':{name:'아레니우스 식',tone:'sun',route:'-',draw({d,P,arrow,grand}){
   grand();
   arrow(-71,42,-71,-56*d,P,5)
 }},
 'arrhenius/W1':{name:'양극성 분리',tone:'ruby',route:'split',draw({N,pair,d,P,B,curve,orb}){
   pair(j=>{const C=j>0?B:P;curve(q=>[-74+145*q,j*53*q*q],C,5);N(3,i=>orb(64-16*i*d,j*(49-17*i),8,C))})
 }},
 'arrhenius/W2':{name:'전하 이동',tone:'volt',route:'spark',draw({N,c,t,W,P,B,orb,star,zap}){
   N(4,i=>{const x=41*i-63,y=29*c(i*3.14);orb(x,y,14,i%2?B:P);if(i)zap(x-41,-y,x,y,W,3,i)});
   star(t*121-62,29*c(t*9.42),12)
 }},
 'arrhenius/W3':{name:'활성화 도약',tone:'fire',route:'vault',draw({N,s,d,h,W,P,block,trail,flame}){
   N(3,i=>block(i*46-51,39,37,i===1?73:23,P));
   trail(q=>[155*q-77,18-97*s(3.14*q)],W,5,d);
   flame(0,-36,52*h,13)
 }},
 'arrhenius/W4':{name:'속도 증가',tone:'neon',route:'-',draw({N,t,W,P,B,path,orb}){
   N(5,i=>{const x=33*i-79+17*t;path([[x-9,-47+i*5],[x+17,0],[x-9,47-i*5]],i%2?B:P,2+i)});
   N(4,i=>orb(162*t-78,23*i-34,6,W))
 }},
 'arrhenius/W5':{name:'이온 확산',tone:'mist',route:'-',draw({N,rnd,s,c,d,a,W,P,B,ray,disc}){
   N(24,i=>{const k=i*2.4+a*.15,r=(19+rnd(i)*67)*d,x=r*c(k),y=r*s(k);disc(x,y,9,i%2?B:P);ray(x-4,y,x+4,y,'#15285d');if(i%2)ray(x,y-4,x,y+4,W)})
 }},

 // 길버트 뉴턴 루이스
 'lewis/Q':{name:'원자가 전자',tone:'neon',route:'beads',draw({t,W,P,B,radial,orb,polygon,arrow}){
   polygon(0,0,35,4,.78,P);
   radial(4,t,i=>{orb(48,0,9,B);if(i%2)orb(64,0,7,P)});
   arrow(85,0,41,0,W)
 }},
 'lewis/W':{name:'전자쌍 공여',tone:'mint',route:'pair',draw({pair,d,W,P,B,orb,ring,arrow}){
   pair(j=>{ring(51*j,0,26,26,0,j>0?P:B,4);orb(109*d-57,j*11,9,W)});
   arrow(-51,47,51,47,B,4)
 }},
 'lewis/E':{name:'옥텟 보호막',tone:'ion',route:'-',draw({pair,s,a,W,P,B,radial,orb,panel}){
   radial(4,.3*s(a),i=>{panel(59,0,11,101,0,i%2?B:P);pair(j=>orb(48,13*j,8,W))})
 }},
 'lewis/R':{name:'공유 결합',tone:'quartz',route:'-',draw({pair,h,B,orb,grand}){
   grand();
   pair(j=>orb(0,12*j,8+4*h,B))
 }},
 'lewis/W1':{name:'공유 보호',tone:'glacial',route:'-',draw({pair,s,a,W,P,B,orb,ring,arc,panel}){
   pair(j=>{arc(27*j,0,42,j*1.57+1.57,3.14,j<0?B:P,5);panel(0,39*j,51,13,.18*j,P);orb(0,16*j+5*s(a),11,W)});
   ring(0,0,17,69,.45*s(a),B,3)
 }},
 'lewis/W2':{name:'전자 공여',tone:'jade',route:'-',draw({pair,s,d,h,W,P,B,star,panel,trail}){
   panel(-36,0,52,55,.26,B);
   pair(j=>trail(q=>[-36+104*q,j*13+25*s(q*6)],P,4,d));
   star(68,0,23*h,W)
 }},
 'lewis/W3':{name:'전자 분산',tone:'violet',route:'-',draw({N,pair,s,d,P,B,curve,orb}){
   N(4,i=>pair(j=>{const k=i*.28-.42+j*.044;curve(q=>[149*q-68,139*q*s(k)+j*5],i%2?P:B,2);orb(133*d-68,124*d*s(k)+j*5,7)}))
 }},
 'lewis/W4':{name:'안정 껍질',tone:'iron',route:'-',draw({t,h,W,P,B,radial,orb,polygon,prism}){
   polygon(0,0,61,8,t*.64,P);
   radial(8,t*.64,i=>{orb(61,0,9,B);prism(75,0,18*h,6,1.57,W)})
 }},
 'lewis/W5':{name:'전자쌍 연결',tone:'rose',route:'spark',draw({N,pair,s,a,W,P,B,orb,ring,zap}){
   N(3,i=>{const x=54*i-54;ring(x,0,23,23,0,P,4);if(i<2)pair(j=>orb(x+27,8*j+6*s(a+i),7,B))});
   zap(-69,-26,72,-26,W)
 }},

 // 이렌 졸리오퀴리
 'joliot/Q':{name:'입자 궤적',tone:'quartz',route:'corkscrew',draw({N,s,d,a,P,B,orb,trail}){
   N(3,i=>trail(q=>[-84+171*q,(i-1)*54*q+13*q*s(8*q+i)],i%2?B:P,3,d));
   N(9,i=>orb(17*i-75,17*s(i*.8+a),4))
 }},
 'joliot/W':{name:'검출기',tone:'brass',route:'-',draw({s,c,t,a,W,P,B,radial,panel,arrow,flash}){
   radial(12,t*.4,i=>{panel(58,0,17,27,0,P);if(i%4===0)flash(55,11,26,10,B)});
   arrow(0,0,47*c(a),47*s(a),W)
 }},
 'joliot/E':{name:'양전자 신호',tone:'berry',route:'bend',draw({pair,s,d,W,P,ray,orb,trail}){
   trail(q=>[-81+158*q,54*s(q*4)],P,4,d);
   orb(0,0,24,P);
   pair(j=>ray(j*13,0,0,0,W,5));
   ray(0,-13,0,13,W,5)
 }},
 'joliot/R':{name:'인공 방사능',tone:'jade',route:'-',draw({N,t,d,B,prism,grand}){
   grand();
   N(4,i=>prism(12*i-21,0,77*d,4,i*1.57+t,B))
 }},
 'joliot/W1':{name:'지연 방출',tone:'dusk',route:'-',draw({N,ease,s,c,T,t,d,v,a,P,B,ray,orb,arc}){
   arc(0,0,54,-1.57,T*v,B,5);
   ray(0,0,51*s(a),-51*c(a),P,4);
   N(3,i=>orb(73*ease((t-.32)*2),44*(i-1)*d,9))
 }},
 'joliot/W2':{name:'조사선',tone:'neon',route:'laser',draw({N,t,h,v,W,P,B,ray,orb,star,panel}){
   panel(-57,0,14,104,0,B);
   N(5,i=>{const y=17*i-34;ray(-51,y,71,0,P,3);orb(125*t-51,y*v,6,W)});
   star(71,0,25*h)
 }},
 'joliot/W3':{name:'신호 추적',tone:'aqua',route:'-',draw({N,c,t,W,P,B,ray,orb,ring}){
   N(7,i=>{const y=51*c(i*.89);orb(23*i-68,y,6,P);if(i)ray(23*i-91,51*c((i-1)*.89),23*i-68,y,B,2)});
   ring(135*t-68,51*c(5.34*t),23,23,0,W,4)
 }},
 'joliot/W4':{name:'잔류 신호',tone:'violet',route:'-',draw({N,s,c,a,P,B,curve,orb}){
   N(7,i=>{const x=i*23-68;curve(q=>[x+6*s(q*18+a),39-q*(73+31*c(i))],i%2?P:B,3);orb(x,39,8,P)})
 }},
 'joliot/W5':{name:'입자 분리',tone:'sun',route:'split',draw({t,d,W,P,B,radial,orb,star,trail}){
   radial(3,t,i=>{trail(q=>[82*q,27*q*q],i%2?P:B,4,d);orb(81*d,26*d,13,i===1?B:P)});
   star(0,0,14,W)
 }},

 // 로버트 훅
 'hooke/Q':{name:'미크로그라피아',tone:'brass',route:'-',draw({N,s,c,t,h,P,B,ray,ring,polygon}){
   ring(-23,-6,44,44,0,P,8);
   ray(9,26,61,68,B,12);
   N(5,i=>polygon(-21+22*c(i*1.26),-6+21*s(i*1.26),12*h,5,t,B))
 }},
 'hooke/W':{name:'코르크 세포벽',tone:'rock',route:'-',draw({N,s,a,B,at,polygon}){
   N(3,i=>N(4,j=>at(31*j-51+(i%2)*8,39*i-39,.2*s(i+j+a),()=>polygon(0,0,20,6,.35,B))))
 }},
 'hooke/E':{name:'용수철 복원',tone:'iron',route:'spring',draw({s,c,v,a,P,B,curve,panel,arrow}){
   curve(q=>[-72+(83+63*v*c(2*a))*q+8*s(q*63),24*c(q*63)],P,4,95);
   panel(-77,0,11,84);
   arrow(56,38,-33,38,B,4)
 }},
 'hooke/R':{name:'훅의 법칙',tone:'ore',route:'-',draw({pair,B,arrow,grand}){
   grand();
   pair(j=>arrow(j*79,31,21*j,31,B,4))
 }},
 'hooke/W1':{name:'복원력',tone:'ion',route:'spring',draw({pair,s,a,W,P,B,at,curve,panel,arrow}){
   at(0,0,a,()=>{curve(q=>[13*s(q*35),123*q-62],P,4);
   pair(j=>{panel(0,j*61,49,18,0,B);arrow(29*j,j*47,29*j,j*13,W)})})
 }},
 'hooke/W2':{name:'세포 격벽',tone:'copper',route:'-',draw({N,s,a,P,B,ray}){
   N(4,i=>ray(-62,37*i-56,62,37*i-56,B,6));
   N(3,i=>N(3,j=>{const x=39*i-47+j*9;ray(x,37*j-56,x+7*s(a),37*j-19,P,5)}))
 }},
 'hooke/W3':{name:'확대 관찰',tone:'mint',route:'-',draw({N,polar,t,h,W,P,B,ray,ring,polygon}){
   ring(0,0,61,61,0,P,4);
   N(4,i=>{const r=12+31*h;polygon(...polar(r,i*1.57+t),r*.59,5,.25,B)});
   ray(-73,-33+73*t,72,-33+73*t,W,3)
 }},
 'hooke/W4':{name:'탄성 반발',tone:'sun',route:'-',draw({pair,s,d,W,P,B,curve,panel,arrow}){
   pair(j=>{curve(q=>[j*q*68*d,17*s(q*28)],P,4);panel(72*j*d,0,12,76,.15*j,B);arrow(27*j,38,86*j,38,W)})
 }},
 'hooke/W5':{name:'원점 복귀',tone:'azure',route:'-',draw({c,v,W,P,B,radial,curve,orb,block}){
   radial(4,.78,i=>{curve(q=>[78*q,9*c(q*29)],i%2?B:P,3);orb(74*v,0,11,W)});
   block(0,14,31,31)
 }},

 // 칼 폰 린네
 'linnaeus/Q':{name:'종소명 표식',tone:'fern',route:'quill',draw({s,d,W,P,B,panel,leaf,trail}){
   leaf(-43,51,125,-.94,P,37);
   panel(16,28,68,23,.2,B);
   trail(q=>[56*q-11,29+5*s(13*q)],W,2,d)
 }},
 'linnaeus/W':{name:'식물의 종',tone:'jade',route:'-',draw({N,t,d,P,B,at,radial,ray,leaf}){
   N(3,i=>{const x=(i-1)*46;ray(0,56,x,-23,B,4);at(x,-23,0,()=>radial(5,t,j=>leaf(0,0,28*d,0,i===1?P:B,9)))})
 }},
 'linnaeus/E':{name:'이명법',tone:'quartz',route:'pair',draw({pair,W,P,B,panel,leaf}){
   pair(j=>{panel(j*25,j*24,87,34,.13*j,j<0?P:B);leaf(j*25-21,j*24+6,39,-.31,W,8)})
 }},
 'linnaeus/R':{name:'분류의 계층',tone:'fern',route:'-',draw({N,d,B,leaf,grand}){
   grand();
   N(4,i=>leaf(48*i-72,11,47*d,-2+.32*i,B))
 }},
 'linnaeus/W1':{name:'분류군 연결',tone:'jade',route:'roots',draw({N,c,a,P,B,at,radial,path,leaf}){
   path([[-76,19],[-29,-33],[19,31],[69,-28]],B,4);
   N(4,i=>at(48*i-76,25*c(3.14*i),a+i,()=>radial(i+3,0,j=>leaf(0,0,22,0,P))))
 }},
 'linnaeus/W2':{name:'종 식별',tone:'neon',route:'-',draw({N,pair,t,W,P,B,ray,leaf}){
   leaf(0,51,129,-1.57,P,41);
   N(4,i=>pair(j=>ray(0,27-i*21,j*28,7-i*22,W,2)));
   ray(-68,51-112*t,68,51-112*t,B,6)
 }},
 'linnaeus/W3':{name:'분류 보관',tone:'rock',route:'-',draw({N,pair,d,W,P,B,ray,panel,leaf}){
   pair(j=>{panel(33*j,0,62,101,j*.13,B);N(3,i=>leaf(j*28-9,35*i-28,27*d,-.79,P,9))});
   ray(0,-54,0,54,W,5)
 }},
 'linnaeus/W4':{name:'꽃잎 산개',tone:'rose',route:'-',draw({N,hue,s,d,a,B,at,ray,leaf}){
   N(9,i=>at(-53,0,(i-4)*.125,()=>{leaf(78*d,5*s(a+i),48,.4*s(a+i),hue[i%7],14);ray(0,0,71*d,0,B,2)}))
 }},
 'linnaeus/W5':{name:'분류 경계',tone:'glacial',route:'-',draw({N,pair,t,d,P,B,polygon,leaf}){
   N(4,i=>polygon(0,0,82-i*18,3,.53+t*.18,i%2?P:B));
   pair(j=>leaf(j*53,-29,69*d,1.57,P,12))
 }},

 // 에드워드 제너
 'jenner/Q':{name:'관찰 기록',tone:'brass',route:'quill',draw({N,t,d,W,P,B,ray,panel,leaf}){
   panel(0,0,92,118,.08,B);
   N(5,i=>ray(-31,19*i-36,29*d,19*i-36,P,3));
   leaf(71*t-29,27,62,-.95,W,11)
 }},
 'jenner/W':{name:'예방의 빛',tone:'mint',route:'rise',draw({pair,d,W,P,B,ray,star,leaf,flash}){
   flash(0,40,138*d,25);
   pair(j=>{leaf(0,32,82*d,-1.57+j*.86,B,17);star(27*j,-24,12,W)});
   ray(-17,-31,17,-31,P,10)
 }},
 'jenner/E':{name:'방어 기억',tone:'azure',route:'-',draw({a,W,P,B,radial,ray,path,orb}){
   radial(5,a*.22,i=>{path([[29,0],[53,0],[71,-17]],B,6);ray(53,0,71,17,P,6);orb(30,0,6,W)})
 }},
 'jenner/R':{name:'종두법의 확산',tone:'jade',route:'-',draw({N,c,d,B,ring,grand}){
   grand();
   N(3,i=>ring(i*47-44,21*c(i*3.14),24*d,24*d,0,B,2))
 }},
 'jenner/W1':{name:'추적 관찰',tone:'sun',route:'-',draw({N,s,c,a,W,P,B,star,panel,trail}){
   N(6,i=>{const x=27*i-69,y=42*s(i);panel(x,y,15,23,.22,B);star(x,y,7+7*c(i-a),P)});
   trail(q=>[135*q-69,42*s(q*5)],W,3)
 }},
 'jenner/W2':{name:'예방 보호',tone:'mint',route:'-',draw({N,pair,s,d,P,B,path,curve}){
   pair(j=>curve(q=>[j*66*s(q*3.14)**.55,73-132*q],P,6));
   N(3,i=>path([[-41,25*i-46],[0,25*i-18],[41,25*i-46]],B,5*d))
 }},
 'jenner/W3':{name:'방어 기억',tone:'ion',route:'-',draw({N,t,a,W,P,B,arc,polygon}){
   N(3,i=>{const r=68-15*i;arc(0,0,r,.09+a*.16,2.9,P,5);arc(0,0,r,3.32+a*.16,2.9,B,5)});
   polygon(0,0,21,5,t,W)
 }},
 'jenner/W4':{name:'회복 지원',tone:'fern',route:'-',draw({N,pair,t,W,P,B,star,panel,leaf}){
   N(3,i=>{const x=i*47-48,y=47-83*((t+i*.25)%1);panel(x,y,37,13,0,B);panel(x,y,13,37,0,P);star(x,y,9,W)});
   pair(j=>leaf(0,43,69,-1.57+j*1.12,B,14))
 }},
 'jenner/W5':{name:'상태 회복',tone:'glacial',route:'-',draw({N,s,t,v,a,P,B,ring,star}){
   N(6,i=>{const k=(i/6+t)%1;ring(0,57-115*k,67-33*k,12,0,i%2?B:P,3);star(33*s(i+a),57-115*k,9*v)})
 }},

 // 로절린드 프랭클린
 'franklin/Q':{name:'DNA 섬유 회절',tone:'mist',route:'rungs',draw({N,s,d,a,W,P,B,ray,curve,orb,star}){
   N(3,i=>{const x=-28+i*13;curve(q=>[x+7*s(17*q+a),118*q-60],i===1?P:B,3)});
   ray(-93,0,-12,0,W,7);
   N(7,i=>{const y=i*19-57,x=81-y*y/138;ray(-11,0,x*d,y*d,P,1.7);orb(x,y,4+(i%3)*2,B)});
   star(-13,0,15,W)
 }},
 'franklin/W':{name:'A형 섬유',tone:'quartz',route:'-',draw({pair,B,at,ray,helix}){
   at(0,0,.32,()=>helix(0,65,135,39,-1.57,1.22));
   pair(j=>ray(57*j,-54,44*j,61,B,3))
 }},
 'franklin/E':{name:'B형 전환',tone:'ion',route:'helix',draw({N,d,B,orb,helix}){
   helix(-81,0,162,16+17*d,0,2.45);
   N(5,i=>orb(i*33-69,0,6,B))
 }},
 'franklin/R':{name:'사진 51',tone:'iron',route:'-',draw({pair,W,ray,grand}){
   grand();
   pair(j=>ray(-12,86*j,12,86*j,W,4))
 }},
 'franklin/W1':{name:'교차 회절',tone:'quartz',route:'split',draw({N,pair,s,d,a,W,P,B,star,panel,prism,trail}){
   pair(j=>{const y=j*34;
   panel(-43,y,49,12,-.34*j,B);
   N(3,i=>{const k=i*12-6;trail(q=>[-32+112*q,15*j+q*j*(39+k)+8*s(12*q+a)*q],i%2?P:B,2.8,d)});star(-37,y,12,W)});
   prism(-68,0,64,11,1.57,P)
 }},
 'franklin/W2':{name:'섬유 관통',tone:'glacial',route:'rungs',draw({N,s,d,a,W,P,B,orb,ring,prism,trail}){
   N(7,i=>{const x=21*i-61;ring(x,0,9,31-18*s(a+i*.88),-.19,i%2?P:B,3);orb(x,24*s(a+i*.88),4,W)});
   trail(q=>[184*q-91,7*s(21*q+a)],W,5,d);
   prism(41,0,44,13,1.57,B)
 }},
 'franklin/W3':{name:'구조 응축',tone:'dusk',route:'-',draw({N,pair,d,P,B,ring,arrow}){
   N(7,i=>ring(0,(i-3)*(21-12*d),49,17,-.23,i%2?P:B,3));
   pair(j=>arrow(0,j*83,0,j*39,B,5))
 }},
 'franklin/W4':{name:'수화 전환',tone:'aqua',route:'pearl',draw({N,s,c,d,a,W,orb,trail}){
   N(11,i=>orb(71*c(i*.68),45*s(i*.68)+19*s(a+i),5+i%6));
   trail(q=>[156*q-79,39*s(q*10+a)],W,5,d)
 }},
 'franklin/W5':{name:'나선 보호',tone:'rose',route:'-',draw({N,pair,s,c,a,P,B,curve,orb}){
   pair(j=>curve(q=>[65*c(12.56*q+a+1.57*j),127*q-63+13*s(12.56*q+a+1.57*j)],j>0?P:B,5));
   N(8,i=>orb(64*c(i*1.57+a),16*i-54,7))
 }},

 // 린 마굴리스
 'margulis/Q':{name:'공생의 기원',tone:'jade',route:'pearl',draw({N,s,c,d,a,P,B,orb,ring,leaf}){
   ring(0,0,63,45,.35,P,5);
   orb(-19,1,21,B);
   N(4,i=>leaf((83-54*d)*c(i*1.57),(71-42*d)*s(i*1.57),27,i+a,P,11))
 }},
 'margulis/W':{name:'미토콘드리아',tone:'ember',route:'sine',draw({s,a,W,P,B,at,curve,ring,star}){
   at(0,0,-.45,()=>{ring(0,0,68,34,0,B,6);curve(q=>[110*q-55,23*s(32*q+a)],P,5);star(34,0,11,W)})
 }},
 'margulis/E':{name:'엽록체 막',tone:'fern',route:'-',draw({N,pair,s,a,P,B,ring,panel}){
   pair(j=>ring(0,0,69+j*6,44+j*6,-.3,P,4));
   N(4,i=>N(4,k=>panel(28*i-43,-11+8*k-9*s(i+a),21,5,0,B)))
 }},
 'margulis/R':{name:'세포 내 공생',tone:'aqua',route:'-',draw({N,s,c,a,B,orb,grand}){
   grand();
   N(4,i=>orb(67*c(i*1.57+a),44*s(i*1.57+a),6,B))
 }},
 'margulis/W1':{name:'ATP 공급',tone:'sun',route:'-',draw({N,s,h,a,P,B,orb,star,polygon,flash}){
   polygon(-49,0,24,5,a*.24,B);
   N(3,i=>{const x=35*i-12;orb(x,0,17,i===2?B:P);star(x,0,8+6*s(a+i))});
   flash(57,36,87*h,9)
 }},
 'margulis/W2':{name:'광합성 지원',tone:'fern',route:'-',draw({N,h,W,P,B,at,ray,star,leaf}){
   at(0,0,-.34,()=>{leaf(-61,0,125,0,P,36);N(6,i=>ray(i*16-47,0,i*16-32,22*(i%2?1:-1),B))});
   star(29,-44,28*h,W)
 }},
 'margulis/W3':{name:'공동 보호',tone:'mint',route:'-',draw({t,W,P,B,radial,orb,ring,leaf}){
   radial(3,t,i=>{ring(38,0,37,42,0,i%2?P:B,4);leaf(41,-16,39,1.77,P,14)});
   orb(0,0,16,W)
 }},
 'margulis/W4':{name:'선택적 차단',tone:'glacial',route:'-',draw({N,pair,d,P,B,ray,orb}){
   pair(j=>N(8,i=>{const x=18*i-64;orb(x,24*j,7,P);ray(x,j*17,x-4,4*j,B,3)}));
   N(3,i=>orb(i*42-43,-63+(i===1?123:29)*d,10,B))
 }},
 'margulis/W5':{name:'공생 확산',tone:'rose',route:'beads',draw({N,c,t,W,P,B,at,orb,ring,leaf,trail}){
   N(3,i=>at(i*52-52,26*c(i*3.14),i+t,()=>{ring(0,0,31,22,0,P,3);orb(9,0,9,B);leaf(-22,0,23,0,W,8)}));
   trail(q=>[106*q-53,26*c(q*6.28)],B,2)
 }},

 // 메리 애닝
 'anning/Q':{name:'어룡의 턱',tone:'rock',route:'-',draw({N,pair,h,P,B,at,ray,prism}){
   pair(j=>at(-61,0,(.59-.41*h)*j,()=>{ray(0,0,137,0,B,8);N(7,i=>prism(19*i+17,0,24-i*2,7,j<0?3.14:0,P))}))
 }},
 'anning/W':{name:'암모나이트 껍데기',tone:'brass',route:'-',draw({N,polar,t,P,B,at,ray,curve}){
   at(0,0,.66*t,()=>{curve(q=>polar(66*q,15*q),P,8,81);
   N(17,i=>{const k=i/17;ray(...polar(66*k,15*k),...polar(66*k+16,15*k+.14),B,3)})})
 }},
 'anning/E':{name:'수장룡의 목',tone:'iron',route:'beads',draw({N,s,a,W,P,B,disc,orb,leaf}){
   N(11,i=>orb(i*14-69,37*s(i*.54+a*.33),10-i*.45,B));
   leaf(39,37*s(4.4+a*.33),44,-.31,P,17);
   disc(62,-27,4,W)
 }},
 'anning/R':{name:'쥐라기 화석층',tone:'rock',route:'-',draw({N,d,P,prism,grand}){
   grand();
   N(6,i=>prism(i*26-71,39,42*d,6,i*.18,P))
 }},
 'anning/W1':{name:'나선 궤적',tone:'ocean',route:'corkscrew',draw({polar,a,W,P,B,at,orb,prism,trail}){
   at(0,0,a,()=>{trail(q=>polar(69*q,9.42*q),P,7,1);prism(-67,0,49,19,-.19,B);orb(0,0,13,W)})
 }},
 'anning/W2':{name:'해양 돌진',tone:'aqua',route:'vault',draw({pair,s,t,h,a,W,P,B,curve,leaf}){
   curve(q=>[-89+169*q,39-92*s(q*3.14)],B,5);
   leaf(-43+79*t,23-68*h,78,-.4+a*.11,P,19);
   pair(j=>leaf(-32,5,44,3.14+.47*j,W))
 }},
 'anning/W3':{name:'장거리 포획',tone:'dusk',route:'-',draw({N,pair,s,d,P,B,prism,trail}){
   pair(j=>{trail(q=>[j*(69-64*q+14*s(6*q)),64-111*q],P,5,d);N(5,i=>prism(j*(68-i*14),62-i*23,21,7,-j*1.47,B))})
 }},
 'anning/W4':{name:'퇴적 방어',tone:'ore',route:'-',draw({N,s,c,v,W,P,B,at,path,curve,facet}){
   N(3,i=>at(0,-34+36*i,.12*i,()=>{const x=39*v*(i-1);facet([[-75+x,-12],[47+x,-21],[75+x,-3],[-44+x,14]],i%2?P:B,'bd');path([[-43+x,14],[-41+x,23],[76+x,7],[75+x,-3]],W,2)}));
   curve(q=>[19+25*q*c(13*q),-39+12*q*s(13*q)],'#56402f',3)
 }},
 'anning/W5':{name:'침식 낙하',tone:'rock',route:'meteor',draw({N,s,c,a,W,P,B,at,polygon,block,zap}){
   at(0,0,a,()=>{polygon(0,0,48,7,.4,P);N(4,i=>block(51*c(i*1.57),47*s(i*1.57),27,34,B));zap(-37,-24,41,31,W)})
 }},

 // 안드리야 모호로비치치
 'moho/Q':{name:'직접파',tone:'copper',route:'-',draw({N,pair,c,a,W,P,B,ray,arrow}){
   pair(j=>ray(-81,0,82,j*47,P,2));
   N(7,i=>{const x=22*i-65;ray(x,-(14+i*5),x,14+i*5,B,2+2*c(a+i))});
   arrow(-73,0,83,0,W,5)
 }},
 'moho/W':{name:'지각의 층상 구조',tone:'rock',route:'-',draw({N,s,a,W,P,B,ray,curve}){
   N(4,i=>{const y=29*i-36;curve(q=>[139*q-68,y+12*s(q*7+i*.7+a*.35)],i%2?P:B,14);ray(-72,y,73,y,W,1)})
 }},
 'moho/E':{name:'굴절파',tone:'ion',route:'fold',draw({t,W,P,B,ray,path,star}){
   path([[-79,-54],[-31,28],[31,28],[81,-58]],P,5);
   ray(-91,31,91,31,B,4);
   star(146*t-74,31-81*(2*t-1)**2,16,W)
 }},
 'moho/R':{name:'모호 불연속면',tone:'ore',route:'-',draw({pair,d,P,prism,grand}){
   grand();
   pair(j=>prism(j*46,48,54*d,9,j*.32,P))
 }},
 'moho/W1':{name:'두 도달파',tone:'azure',route:'-',draw({pair,s,t,d,h,P,B,star,trail}){
   trail(q=>[-78+155*q,19+23*s(q*41)*s(q*3.14)],P,3,d);
   trail(q=>[-78+155*q,-31+14*s(q*27)],B,4,t);
   pair(j=>star(64,j*31,12*h))
 }},
 'moho/W2':{name:'경계 반사',tone:'brass',route:'pendulum',draw({N,pair,a,W,B,at,ray,panel}){
   at(0,0,a,()=>{panel(0,36,117,15);
   pair(j=>{ray(0,27,j*47,-44,W,5);N(3,i=>ray(j*(16+i*12)-11,8-i*22,j*(16+i*12)+11,8-i*22,B,4))})})
 }},
 'moho/W3':{name:'굴절 도약',tone:'ocean',route:'steps',draw({N,t,h,W,P,B,path,burst}){
   N(3,i=>path([[-76,-39+16*i],[-32,35+12*i],[42,13+11*i],[74,-66+24*i]],i%2?B:P,4));
   burst(33,26,8,31*h,t,W)
 }},
 'moho/W4':{name:'진앙 탐색',tone:'ruby',route:'-',draw({N,s,c,d,h,W,P,B,ring,star}){
   N(3,i=>{const k=i*2.094;ring(44*c(k),44*s(k),44*d,44*d,0,i===1?P:B,3)});
   star(0,0,22*h,W)
 }},
 'moho/W5':{name:'파동 분리',tone:'mint',route:'split',draw({pair,s,a,W,P,B,curve,arrow}){
   pair(j=>curve(q=>[153*q-78,j*(46*q+13*s(q*(j>0?15:27)+a))],j<0?P:B,4));
   arrow(-43,0,78,0,W)
 }},

 // 블라디미르 쾨펜
 'koppen/Q':{name:'열대 강수',tone:'ocean',route:'jet',draw({N,c,t,P,B,orb,leaf}){
   N(5,i=>orb(i*23-47,-36+11*c(i),22,B));
   N(11,i=>{const y=97*((t+i*.62)%1)-23;leaf(i*12-69,y,24,1.28,P,5)})
 }},
 'koppen/W':{name:'건조 기후',tone:'rock',route:'-',draw({N,s,h,a,W,P,B,curve,facet,disc}){
   disc(-37,-27,31*h,B);
   N(3,i=>{const y=i*19+3;facet([[-88,y+27],[-23+17*i,y-21],[32,y+11],[78,y-13],[88,y+27]],i%2?B:P,'b0')});
   N(4,i=>curve(q=>[23*i-17+4*s(11*q+a),-59+51*q],W,2))
 }},
 'koppen/E':{name:'냉대의 겨울',tone:'mist',route:'shards',draw({pair,t,d,W,P,B,radial,ray,polygon}){
   radial(6,t,i=>{ray(0,0,62*d,0,P,5);pair(j=>ray(31,0,51,j*16,B,4));polygon(66*d,0,8,4,t,W)})
 }},
 'koppen/R':{name:'다섯 기후대',tone:'neon',route:'-',draw({N,hue,h,star,grand}){
   grand();
   N(5,i=>star(-62+i*31,56-42*h,11,hue[i]))
 }},
 'koppen/W1':{name:'열대 호우',tone:'azure',route:'-',draw({N,t,h,P,B,ray,ring}){
   N(15,i=>{const y=119*((t+i*.615)%1)-68;ray(i*11-70,y,i*11-81,y+24,P,4)});
   N(4,i=>ring(i*44-69,53-11*(i%2),21*h,7,0,B))
 }},
 'koppen/W2':{name:'건조 지대',tone:'copper',route:'-',draw({N,s,d,h,P,B,path,disc}){
   N(5,i=>path([[i*32-69,-71],[i*26-64+18*s(i),-11],[i*35-62,11],[i*26-51,66*d]],i%2?P:B,4));
   disc(0,-41,23*h,B)
 }},
 'koppen/W3':{name:'온난 회복',tone:'fern',route:'-',draw({N,t,d,h,P,B,star,leaf}){
   star(0,-38,31*h,'#ffdc59',t);
   N(5,i=>leaf(0,52,62*d,-2.83+i*.61,i%2?B:P,15))
 }},
 'koppen/W4':{name:'동결',tone:'glacial',route:'-',draw({t,d,W,P,B,radial,ray,polygon,prism}){
   radial(8,.35,i=>{prism(91,0,69*d,15,-1.57,i%2?P:B);ray(37,0,12,13,W)});
   polygon(0,0,31,8,t,B)
 }},
 'koppen/W5':{name:'빙설 장벽',tone:'mist',route:'-',draw({N,s,c,d,a,W,P,B,at,curve,prism,block}){
   N(5,i=>{const x=i*36-71;
   at(x,38,.21*s(i),()=>{block(0,0,33,(67+17*s(i))*d,i%2?B:P,7);prism(0,-55*d,(19+32*c(i)**2)*d,19,0,W)})});
   curve(q=>[-85+168*q,39+12*s(11*q+a)],P,5)
 }},

 // 헨리에타 스완 리빗
 'leavitt/Q':{name:'변광성 탐색',tone:'sun',route:'dart',draw({N,rnd,c,a,P,B,ring,star}){
   N(9,i=>star(129*rnd(i)-61,121*rnd(i+17)-53,4+14*(.5+.5*c(i+a)),i===4?P:B,a*.31));
   ring(0,0,52,41,.28,B,2)
 }},
 'leavitt/W':{name:'광도 곡선',tone:'quartz',route:'sine',draw({s,c,a,W,P,B,ray,curve,star}){
   curve(q=>[157*q-76,33*s(13*q+a)-15*c(26*q+2*a)],P,4);
   ray(-83,44,83,44,B,3);
   star(0,33*s(6.5+a)-15*c(13+2*a),17,W)
 }},
 'leavitt/E':{name:'소마젤란은하',tone:'dusk',route:'-',draw({N,rnd,s,c,a,W,P,B,arc,star}){
   N(31,i=>{const k=i*2.4,r=rnd(i)*63;star(r*c(k),.65*r*s(k)-.35*r*c(k),6+4*s(a+i),i%3?P:B)});
   arc(0,0,63,a,2.6,W,3)
 }},
 'leavitt/R':{name:'주기와 광도',tone:'sun',route:'-',draw({N,c,a,B,flash,grand}){
   grand();
   N(4,i=>flash(39*i-64,31,34+59*(.5+.5*c(a+i)),6,B))
 }},
 'leavitt/W1':{name:'맥동 광원',tone:'rose',route:'-',draw({s,t,h,a,W,P,B,radial,arc,star}){
   star(0,0,31+23*s(2*a),P,t);
   radial(6,t,i=>{const r=38+32*h;arc(0,0,r,0,.7,B,3);star(r,0,8,W)})
 }},
 'leavitt/W2':{name:'주기 회복',tone:'mint',route:'-',draw({N,s,c,t,W,P,B,ray,star}){
   N(3,i=>{const x=52*i-51,k=t*2+i/3;star(x,0,19+12*c(k*6.28),i%2?P:B,.2);ray(x,49,x,29+12*s(k*6.28),W,5)});
   ray(-69,49,69,49,P,3)
 }},
 'leavitt/W3':{name:'변광성 탐색',tone:'azure',route:'-',draw({N,c,t,W,P,B,ray,star,panel}){
   N(5,i=>{const x=32*i-61,y=31*c(i*2);star(x,y,8+i,B);if(i)ray(x-32,31*c((i-1)*2),x,y,P)});
   panel(148*t-76,0,27,119,.13,W)
 }},
 'leavitt/W4':{name:'광도 강화',tone:'sun',route:'-',draw({N,t,h,W,P,B,star,prism}){
   N(7,i=>prism(0,16,47+48*h,7,(i-3)*.45,i%2?P:B));
   star(0,17,26,W,t)
 }},
 'leavitt/W5':{name:'거리 광선',tone:'ion',route:'laser',draw({N,pair,d,a,W,P,B,ray,star}){
   pair(j=>ray(-87,0,79,j*(14+34*d),B,4));
   N(3,i=>star(i*56-48,0,8+i*7,P,a*.32));
   N(8,i=>ray(i*19-62,25,i*19-62,33,W))
 }},

 // 에드윈 허블
 'hubble/Q':{name:'안드로메다 변광성',tone:'dusk',route:'meteor',draw({N,s,a,W,P,B,orb,ring,star}){
   N(5,i=>ring(0,0,26+13*i,8+5*i,-.52,i%2?P:B,2));
   star(37,-31,22+11*s(2*a),W);
   orb(0,0,12)
 }},
 'hubble/W':{name:'은하 분류',tone:'azure',route:'-',draw({N,polar,s,t,P,B,at,curve,ring}){
   N(3,i=>{const x=i*47-49;
   at(x,21*s(i*2),t+i,()=>{ring(0,0,28,12+i*6,0,B);curve(q=>polar(24*q,(i+1)*q*4),P,4)})})
 }},
 'hubble/E':{name:'적색 편이',tone:'ruby',route:'spectrum',draw({N,hue,t,d,P,ray,arrow}){
   N(9,i=>{const x=(i/9)**1.6*162-73+8*t;ray(x,-42,x,42,hue[6-Math.floor(i*.75)],4)});
   arrow(-72,56,74*d,56,P,5)
 }},
 'hubble/R':{name:'허블·르메트르 법칙',tone:'space',route:'-',draw({t,d,W,radial,arrow,grand}){
   grand();
   radial(5,t*.24,i=>arrow(51,0,98*d,0,W))
 }},
 'hubble/W1':{name:'거리 증폭',tone:'sun',route:'rays',draw({N,h,W,P,B,ray,star}){
   N(5,i=>{const x=31*i-64;ray(x,-10-i*8,x,10+i*8,B,3);star(x,0,6+i*3*h,P)});
   ray(-79,0,87,0,W,3)
 }},
 'hubble/W2':{name:'은하 후퇴',tone:'ember',route:'-',draw({t,d,W,P,B,radial,orb,ring,arrow}){
   radial(5,t*.4,i=>{const x=21+(i+2)*11*d;ring(x,0,17,7,.56,P,4);orb(x,0,6,B);arrow(12,0,x-14,0,W)})
 }},
 'hubble/W3':{name:'은하 분기',tone:'violet',route:'split',draw({pair,polar,t,W,P,B,at,ray,curve,ring}){
   pair(j=>{ray(-46,0,41,42*j,P,4);at(51,j*43,t,()=>curve(q=>polar(29*q,11*q*j),B,4))});
   ring(-46,0,24,12,.4,W,3)
 }},
 'hubble/W4':{name:'거리 측정',tone:'ion',route:'-',draw({N,pair,d,W,P,B,ray,orb,ring,arrow}){
   N(4,i=>{const x=-61+39*i;ring(x,0,14,41-7*i,.11,B,2);orb(x,0,8,P)});
   pair(j=>arrow(0,51,j*76*d,51,W,3));
   ray(-64,0,64,0,P)
 }},
 'hubble/W5':{name:'은하단',tone:'space',route:'-',draw({N,polar,t,h,a,W,P,B,at,orb,ring,star}){
   N(6,i=>at(...polar(63-28*t,a*.4+i*1.047),i+a,()=>{ring(0,0,23,11,0,i%2?P:B,3);star(0,0,10,W)}));
   orb(0,0,19*h,P)
 }},
};
