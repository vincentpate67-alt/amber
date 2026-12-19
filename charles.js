'use strict';
function AmberCharles(T,B,scene,room,audio,fx){
 const {group,box,ball,cyl,paint,panel,star,mat,bake}=B;
 const {PI,atan2,hypot,sin,cos,min,max,abs}=Math,{clamp,damp,angle}=SnowMotion;
 const black=0x251e30,leather=0x332333,red=0xcd253e,wine=0x921e37,white=0xffeed9,gold=0xffb93c,skin=0xffbd8f;
 const root=group(scene),body=group(root),head=group(body,0,2.022,0),coat=group(body);
 const shade=cyl(root,0x542639,0,.012,0,.46,.015,1,16);shade.scale.z=.322;
 shade.material=new T.MeshBasicMaterial({color:0x351627,opacity:.4,transparent:true,depthWrite:false});
 const torso=cyl(coat,black,0,1.127,0,.315,.79,1.2,8);torso.scale.z=.247;
 cyl(coat,skin,0,1.553,0,.167,.246);
 box(coat,wine,0,1.14,.233,.376,.673,.102);
 for(let i=0;i<3;i++)box(coat,gold,0,1.241-.142*i,.302,.044,.048,.032,PI/4);
 for(const s of [-1,1]){
  const lapel=group(coat);lapel.rotation.y=s*.085;
  box(lapel,leather,.257*s,1.139,.046,.179,.625,.383,.082*s);
  ball(lapel,leather,.332*s,1.398,.007,.176,.162,.196);
  box(lapel,0x714554,.343*s,1.477,.11,.203,.057,.127,-s*.262);
  for(let i=0;i<2;i++)ball(lapel,0xe6b58c,s*(.314+.087*i),1.516-.024*i,.135,.021);
  box(lapel,0x241928,s*.23,1.038,.246,.15,.043,.049,s*.272);
  box(lapel,0x835160,s*.23,1.071,.258,.139,.014,.032,s*.272);
  box(lapel,0x673c49,s*.238,.845,.157,.197,.061,.16,s*.122);
  box(lapel,0x553347,s*.102,1.213,.299,.025,.423,.027,-s*.387);
  // Revers pliés, col relevé et surpiqûres.
  const flap=cyl(lapel,0x7d1e38,s*.24,1.273,.274,.007,.514,14,4);
  flap.rotation.z=-s*.359;
  box(lapel,0xed3a3b,.212*s,1.279,.316,.025,.429,.026,-s*.36);
  box(lapel,0x471f35,.215*s,1.474,.237,.217,.138,.101,-s*.222);
  box(lapel,red,.218*s,1.437,.312,.126,.177,.045,s*.715);
  ball(lapel,white,s*.158,1.413,.342,.085,.081,.028);
  for(let i=0;i<3;i++)box(lapel,0xcb9278,s*(.109+.033*i),1.01+.093*i,.305,.012,.046,.014,-s*.34);
  cyl(lapel,black,s*.293,.858,-.15,.048,.253,.54,4).rotation.z=s*.471;
  box(coat,wine,.218*s,1.254,.277,.137,.508,.081,-s*.309);
  box(coat,white,.102*s,1.419,.287,.166,.228,.076,-s*.578);
  const bow=cyl(coat,black,s*.092,1.472,.356,.049,.112,2,6);bow.rotation.z=-s*PI/2;
  for(let i=0;i<2;i++)box(coat,0x9e8792,.302*s,1.076-i*.12,.264,.039,.039,.026,PI/4);
 }
 ball(coat,red,0,1.482,.387,.058);
 star(coat,.265,1.35,.383,.073);
 for(let i=0;i<9;i++){
   const k=i/8;
   B.ring(coat,i%2?0xa2878b:0xf4c475,-.067-.274*k,.88-.207*sin(k*PI*.845),.267+.015*cos(i),.032,.3).rotation.y=i%2*.865
 }
 for(let i=-1;i<2;i++)box(coat,0x94606a,i*.175,.998,-.261,.115,.031,.023,.22);
 star(coat,0,1.188,-.275,.152);
 box(coat,0x9d4754,0,1.421,-.223,.547,.037,.049);
 box(coat,leather,0,.771,0,.647,.113,.468);
 box(coat,gold,0,.774,.253,.169,.113,.035);box(coat,black,0,.774,.28,.11,.056,.031);
 bake(coat);
 // Le dessin est imprimé sur la face du crâne facetté. Le nez, les oreilles
 // et les longues mèches ont leur propre volume.
 const skull=group(head);
 const cheek=[];
 const bands=[[-.425,.163,.285],[-.375,.234,.362],[-.29,.309,.396],[-.094,.364,.396],[.11,.368,.396],[.267,.349,.383],[.434,.278,.312]];
 const rows=bands.map(([y,w,z])=>[[-w,y,z],[w,y,z],[w+.126,y,z*.45],[w+.131,y,-.133],[w*.73,y,-.38],[-w*.73,y,-.38],[-w-.131,y,-.133],[-w-.126,y,z*.45]]);
 for(let j=1;j<rows.length;j++)for(let i=0;i<8;i++){
  const a=rows[j-1],b=rows[j],k=(i+1)%8;
  cheek.push(...a[i],...a[k],...b[i],...a[k],...b[k],...b[i]);
 }
 for(let i=1;i<7;i++)cheek.push(...rows[0][0],...rows[0][i+1],...rows[0][i]);
 const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(cheek,3));shape.computeVertexNormals();
 B.mesh(skull,shape,skin,0,0,0);
 for(let s of [-1,1]){
  ball(skull,skin,s*.473,.011,.018,.112,.166,.11);
  ball(skull,0xd97560,s*.514,.028,.095,.064,.091,.039);
  ball(skull,skin,s*.483,-.006,.117,.044,.056,.031);
  B.ring(skull,gold,s*.511,-.134,.096,.061,.239);
  ball(skull,0xffcf6e,s*.516,-.077,.123,.029);
  if(s>0)ball(skull,white,.517,-.14,.11,.026);
  ball(skull,0x261726,s*.45,.265,.123,.109,.213,.162);
  cyl(skull,0x241823,s*.436,.101,.202,.012,.304,7,5).rotation.z=s*-.015;
 }
 ball(skull,0xfaac7b,0,-.081,.406,.052,.059,.061);
 ball(skull,0xffcb92,-.005,-.073,.448,.029,.033,.019);
 ball(skull,black,0,.271,-.078,.639,.553,.571);
 box(skull,black,0,.327,-.02,.863,.246,.84);
 // Boucle asymétrique et petite attache sous le lobe.
 const pendant=group(head,-.511,-.158,.106);
 ball(pendant,gold,0,-.015,0,.018,.036,.014);
 box(pendant,wine,0,-.056,0,.081,.081,.034,PI/4);
 box(pendant,0xff3446,0,-.054,.02,.061,.061,.017,PI/4);
 star(pendant,-.012,-.041,.033,.019,white);
 bake(pendant);bake(skull);
 const faceMat=paint(64,48,()=>{}),face=panel(head,faceMat,0,-.046,.398,.806,.613);
 const ctx=faceMat.map.image.getContext('2d');let last='';
 function expression(shut,mouth,fear,mad,eyes){
  const key=[shut,mouth,fear,mad,eyes].join('/');
  if(last===key)return;last=key;
  ctx.clearRect(0,0,64,48);
  const fill=(x,y,w,h,c='#311a29')=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  for(let i of [0,1]){
   const x=i?46:17;
   const s=i?1:-1;
   for(let q=0;q<5;q++){
    fill(x+s*(6-q*3)-2,(fear?11:7)+(i&&!mad?-1:0)+(fear?-q:q),5,q===0?2:3);
   }
   if(shut||fear){fill(x-6,19,14,2);fill(x+(i?4:-6),17,4,2)}
   else{
    fill(x-7,16,14,7,'#fff0d6');fill(x-6,22,12,2,'#efcaad');
    fill(x-4+eyes,16,8,7,'#412739');fill(x-2+eyes,17,5,5,'#20162e');
    fill(x-2+eyes,21,4,2,'#884535');fill(x+eyes-2,17,2,2,'#ffffe4');
    fill(x-6,23,10,1,'#65333c');
    fill(x-7,14,14,2);fill(x+3*s-5,13,9,2);
    fill(x-6*s-2,15,4,2);fill(x+8*s-2,13,4,1);
    fill(x+7*s-2,21,3,2,'#894535');
   }
   fill(x+s*4-2,26,5,1,'#dc8063');fill(x+s*8,25,2,1,'#dc8063');
  }
  for(const [x,y] of [[15,35],[16,38],[17,39],[19,41],[43,41],[45,39],[48,36],[28,42],[30,43],[34,42]])fill(x,y,1,1,'#b4664d');
  if(fear||mad){fill(25,36,14,2);fill(23,38,3,2);fill(38,38,3,2)}
  else{
   fill(21,34,20,mouth?7:4);fill(39,32,4,4);fill(42,31,2,3);fill(20,33,3,3);
   fill(23,34,17,2,'#fff8df');fill(40,33,3,2,'#fff8df');
   if(mouth)fill(27,39,11,2,'#e55d5d');
  }
  faceMat.map.needsUpdate=true;
 }
 const hair=[];
 function lock(x,y,z,dx,dy,dz,r,c){
  const n=group(head,x,y,z),v=new T.Vector3(dx,dy,dz);
  const blade=cyl(n,c,dx/2,dy/2,dz/2,r,v.length(),0,4);
  blade.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  hair.push(n);
 }
 for(let i=0;i<10;i++){
  const y=.51-i*.078;
  lock(-.12,y,-.101,-.555+.084*cos(4.5*i),.134-i*.033,-.234,.204,i===4||i===8?red:black);
 }
 for(let i=0;i<4;i++)lock(.32,.44-.093*i,.067,.33,.15-.175*i,.061,.163,i===2?wine:black);
 lock(.06,.507,.064,-.521,.294,-.314,.24,leather);
 lock(.221,.489,.111,-.81,.288,-.231,.188,black);
 lock(.183,.524,.245,-.838,-.39,.214,.241,leather);
 lock(.07,.491,.301,-.596,-.655,.147,.206,black);
 lock(.14,.491,.335,-.312,-.476,.166,.135,leather);
 lock(-.226,.315,.312,-.23,-.556,.168,.088,red);
 lock(-.341,.251,.239,-.126,-.427,.161,.131,black);
 lock(-.104,.539,.283,-.569,-.413,.154,.091,0x4f2c3b);
 lock(.07,.552,.29,-.47,-.219,.157,.068,0x992038);
 lock(.14,.576,.191,-.318,-.151,.26,.136,0x302336);
 lock(.106,.539,.04,-.592,.161,-.086,.199,0x492c39);
 lock(.226,.436,.247,-.205,-.421,.187,.063,0x52293b);
 lock(.209,.334,.212,.211,-.33,.224,.036,0xe53149);
 for(let s of [-1,1])for(let i=0;i<5;i++){
  const z=-.056-i*.089,k=i/5;
  lock(s*(.381-.178*k),.281,z,s*(.228-.122*k),-.656-.092*cos(i*4.4),-.131,.166,i===2?wine:leather);
 }
 lock(.254,.415,.27,.273,-.535,.04,.122,black);
 lock(.163,.509,.209,.356,.008,.068,.181,leather);
 const comb=B.moving(head,hair,1.56,true);
 const feet=[],hands=[],arms=[],legs=[];
 for(let s of [-1,1]){
  const shoe=group(root);
  const sole=cyl(shoe,0x583647,0,.046,.064,.18,.084,.945,10);sole.scale.z=.279;
  const vamp=cyl(shoe,black,0,.118,.074,.172,.12,.87,10);vamp.scale.z=.258;
  ball(shoe,0x473244,0,.161,.164,.161,.092,.183);
  for(let j=0;j<3;j++)box(shoe,0x875957,0,.228+j*.032,.157-.021*j,.207,.022,.031,.08*s);
  box(shoe,0x241c2a,0,.283,-.01,.309,.079,.262);
  cyl(shoe,black,0,.229,-.05,.166,.28,1,8);
  const trim=cyl(shoe,wine,0,.092,.063,.17,.028,.995,10);trim.scale.z=.263;
  for(let i=0;i<4;i++)box(shoe,black,s*.162,.045,-.066+i*.079,.021,.051,.041);
  box(shoe,wine,-.027*s,.346,-.208,.084,.144,.04,s*.087);
  for(let i=0;i<3;i++){
   const h=.214+i*.042;
   ball(shoe,gold,s*.118,h,.121-i*.037,.018);
   box(shoe,0xc0a198,0,h,.157-.026*i,.171,.011,.021,(i%2?.164:-.182)*s)
  }
  box(shoe,gold,.146*s,.307,.033,.065,.062,.047);bake(shoe);feet.push(shoe);
  const leg=group(root);box(leg,black,0,.508,0,.263,.566,.279);
  box(leg,leather,0,.509,.096,.295,.144,.146,s*.072);
  box(leg,s>0?0xc1ac9c:skin,0,.51,.17,.179,.062,.024,s*.072);
  if(s<0)box(leg,white,0,.331,0,.27,.124,.284);bake(leg);legs.push(leg);
  const hand=group(body);
  ball(hand,white,0,0,0,.132,.148,.142);
  for(let f=0;f<3;f++)ball(hand,0xfffcf1,(f-1)*.066,-.055,.084,.053,.083,.073);
  ball(hand,white,-s*.102,.019,.082,.062,.071,.084);
  box(hand,black,0,.136,-.024,.231,.097,.241);
  box(hand,wine,0,.177,-.024,.236,.025,.244);
  for(let i of [-1,1])box(hand,0xd7b4a1,.035*i,-.063,.139,.009,.101,.017);
  box(hand,gold,s*.119,.129,.027,.02,.037,.044);
  for(let j=0;j<2;j++)box(hand,0xcab4a1,j*.103-.052,.135,.105,.04,.04,.021,PI/4);
  bake(hand);hands.push(hand);
  const upper=cyl(body,leather,0,0,0,.122,1,1.2,7);
  const lower=cyl(body,skin,0,0,0,.095,1,1.14,7);
  const cuff=cyl(body,red,0,0,0,.141,.09,1,8);
  arms.push({upper,lower,cuff,shoulder:new T.Vector3(.332*s,1.413,0),elbow:new T.Vector3()});
 }
 const chip=group(body);cyl(chip,red,0,0,0,.134,.045,1,12).rotation.x=PI/2;
 for(let s of [-1,1])box(chip,0xffd058,0,0,.028*s,.131,.131,.022,PI/4);
 const prop=group(body);
 for(let i=-1;i<2;i++){
  const c=group(prop,i*.052,0,.018*i);c.rotation.z=-i*.29;
  box(c,white,0,0,0,.173,.238,.015);box(c,i===0?red:black,0,.029,.012,.062,.062,.007,PI/4);
 }
 const n={x:0,z:-2,y:0,face:0,sitting:0,guard:0};
 let target=null,table=null,path=[],idle=1,act='',age=0,stun=0,hits=0,gap=0,hurt=0,guard=0,flinch=0;
 let gait=0,walk=0,gesture=0,greetTime=0,deal=0,toss=0,reaction=0,won=false,vx=0,vz=0,cue=0;
 const vec=new T.Vector3(),up=new T.Vector3(0,1,0),top=new T.Vector3(),distance=p=>hypot(n.x-p.x,n.z-p.z);
 function clear(x,z){
  return !room.near(x,z).some(o=>o.top>.19&&room.intersect(o,x,z,.381));
 }
 // Les deux postes sont reliés par une coursive libre, côté croupier.
 const desk={blackjack:[-4.1,-3.78],roulette:[3.18,-3.78]};
 // Si un coup envoie Charles de l’autre côté d’un obstacle, chercher un
 // détour praticable. On ne calcule la grille que pour les trajets bloqués.
 function detour(goal){
  const step=.31,start={x:n.x,z:n.z},queue=[start],seen=new Set([0]);
  const free=(a,b)=>{
   const count=Math.ceil(hypot(a.x-b.x,a.z-b.z)/.086);
   for(let k=1;k<=count;k++){
    const u=k/count;
    if(!clear(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u))return false;
   }
   return true;
  };
  for(let i=0;i<queue.length;i++){
   const here=queue[i];
   if(hypot(here.x-goal.x,here.z-goal.z)<.55&&free(here,goal)){
    const route=[goal];let at=here;
    while(at!==start){
     if(!free(at.prev,route[0]))route.unshift(at);
     at=at.prev;
    }
    return route;
   }
   for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]]){
    const x=here.x+a*step,z=here.z+b*step;
    const k=Math.round((x-start.x)/step)*256+Math.round((z-start.z)/step);
    if(abs(x)>9.7||z< -8.67||z>11.2||seen.has(k)||!clear(x,z))continue;
    if(!clear((here.x+x)*.5,(here.z+z)*.5))continue;
    seen.add(k);queue.push({x,z,prev:here});
   }
  }
  return [goal];
 }
 function travelTo(x,z){
  target={x,z};path=[];
  if(n.z< -3.58&&z< -3.58)path.push(target);
  else{
   if(abs(n.x)>.48)path.push({x:0,z:n.z< -3.51?-3.96:n.z});
   if(abs(x)>.48)path.push({x:0,z});path.push(target);
  }
  idle=0;act='';greetTime=0;
 }
 function summon(id){
  table=id;deal=toss=reaction=0;
  if(desk[id])travelTo(...desk[id]);
  else if(id){path=[];act='';idle=1.2}
  else {idle=2.3;path=[]}
 }
 function reset(){
  Object.assign(n,{x:-.692,z:-1.64,y:0,face:0,guard:0});
  root.position.set(n.x,0,n.z);path=[];table=null;age=stun=hurt=guard=hits=gap=vx=vz=flinch=cue=0;
  idle=2.9;act='flip';greetTime=0;
 }
 function reach(p){return !table&&!stun&&!n.guard&&p.grounded&&!p.smash&&distance(p)<3.15&&p.y<1.53}
 function sleeve(m,a,b){
  vec.subVectors(b,a);m.scale.y=vec.length()+.045;m.position.copy(a).lerp(b,.5);
  m.quaternion.setFromUnitVectors(up,vec.normalize());
 }
 function tick(p,t,dt,chat){
  const decay=x=>max(0,x-dt);
  age+=dt;stun=decay(stun);hurt=decay(hurt);gap=decay(gap);n.guard=decay(n.guard);
  flinch=max(0,flinch-3.1*dt);greetTime=decay(greetTime);deal=decay(deal);toss=decay(toss);reaction=decay(reaction);
  guard=damp(guard,n.guard>0?1:0,n.guard?13:7,dt);
  const d=distance(p),talk=chat.active,near=d<3.12&&!table,busy=stun||talk||greetTime;
  const speed=table?4.22:1.829;
  let moving=false,turn=n.face;
  if(!busy&&!table&&!near&&!path.length){
   idle=decay(idle);
   if(!idle){
    const points=[[0,1.68],[-4.1,-3.8],[0,-4.24],[3.18,-3.8],[0,-.95],[0,-3.96]];
    const [x,z]=points[cue++%points.length];travelTo(x,z);
   }
  }
  if(!busy&&!near&&path.length){
   const q=path[0],dx=q.x-n.x,dz=q.z-n.z,l=hypot(dx,dz),step=min(l,speed*dt),r=step/(l||1);
   const x=n.x+r*dx,z=n.z+r*dz;
   if(clear(x,z)){n.x=x;n.z=z;moving=step>.001;gait+=step*4.68}
   else path=detour(target);
   if(l>.001)turn=atan2(dx,dz);
   if(path[0]===q&&l<=step+.001){
    path.shift();
    if(!path.length){
     age=0;idle=3+Math.random()*2.2;act=['rock','shuffle','adjust','flip','dance','shuffle'][cue%6];
    }
   }
  }else if(!stun){
   turn=desk[table]?0:atan2(p.x-n.x,p.z-n.z);
   if(!near&&!talk&&!table)turn*=.4;
  }
  if(clear(n.x+vx*dt,n.z))n.x+=vx*dt;
  if(clear(n.x,n.z+vz*dt))n.z+=vz*dt;
  vx*=Math.exp(-dt*7);vz*=Math.exp(-dt*7);
  n.face+=angle(turn-n.face)*(1-Math.exp(-dt*12));
  const rug=clamp((2.3-abs(n.x))*4,0,1);
  root.position.set(n.x,.044*rug,n.z);root.rotation.y=n.face;
  shade.position.y=.019+.033*rug;
  walk=damp(walk,+moving,14,dt);
  const sing=act==='rock'||act==='dance',demo=!table&&!busy&&!moving&&age<3.8&&age>.08;
  const blend=demo?clamp(min(age,3.8-age)*5,0,1):0,rock=sing?blend:0;
  const beat=talk&&!chat.amber&&chat.portoSpeaking?chat.syllable:0;
  gesture=damp(gesture,talk&&!chat.amber?1:0,11,dt);
  const joy=reaction&&won?sin(PI*reaction/1.26):0,shame=reaction&&!won?sin(PI*reaction/1.26):0;
  const bob=.024*sin(3.82*t)+.047*walk*abs(sin(gait))+.086*rock*abs(sin(t*6))+.091*joy;
  body.position.y=bob-.739*guard;
  body.rotation.x=.242*guard-.174*flinch+.041*beat+.074*shame;
  body.rotation.z=.047*walk*sin(gait)+rock*.092*sin(6*t);
  head.rotation.x=.042*sin(t*3)-.103*beat+.119*guard-.17*joy+.134*shame+.175*rock*sin(t*10);
  head.rotation.y=(.113*sin(2*t)-.22*flinch)*(1-gesture)+gesture*(chat.angle||1)*.201;
  head.rotation.z=-.048*sin(2.6*t)-.104*gesture;
  pendant.rotation.z=-head.rotation.z+.11*sin(t*3)+(walk*.31+rock*.23)*sin(t*8);
  pendant.rotation.x=.159*cos(t*4)-head.rotation.x;
  hair.forEach((g,i)=>{g.rotation.z=(.026+walk*.052+rock*.08)*sin(i*.46+t*6);g.rotation.x=.052*sin(i+t*5)+.086*flinch});comb();
  expression(t%3.15<.12||flinch>.61||shame>.66,beat>.14||joy>.39||rock>.4,guard>.16,hurt>0,Math.round(1.46*sin(t*2)));
  const show=act==='flip'?blend:0,shuffle=act==='shuffle'?blend:0,adjust=act==='adjust'?blend:0;
  const tap=sin(PI*deal/.39),launch=sin(PI*toss/.71);
  for(let i=0;i<2;i++){
   const s=i?1:-1,k=sin(gait)*s,leg=legs[i],f=feet[i],a=arms[i],hand=hands[i];
   f.position.set((.184+.142*guard)*s,.154*walk*max(0,k),walk*.22*s*cos(gait)+guard*.148);
   f.rotation.y=.172*s;f.rotation.x=-.19*walk*max(k,0);
   leg.position.set(f.position.x,.116*guard+f.position.y*.5,f.position.z*.5);
   leg.scale.y=1-guard*.39;leg.rotation.x=-f.position.z*.78;
   a.shoulder.y=1.405;
   const wave=i&&greetTime?sin(greetTime*PI/1.49):0,lift=i?show+tap+launch:shuffle;
   const gestureUp=gesture*(.24+.096*sin(6*t+i)+.17*beat);
   const x=s*(.466+.056*walk+.152*rock+.125*wave-.238*shuffle-.306*adjust-.11*gesture+.106*wave*sin(t*16));
   const y=.926+.032*sin(t*3+i)+gestureUp+.41*lift+.52*shuffle+.737*wave+.63*joy+.5*rock+.133*rock*s*sin(t*8)+.53*adjust+.378*shame+.56*launch;
   const z=.116-.206*walk*s*cos(gait)+.188*wave+.35*gesture+.284*lift+.559*launch+.532*tap+.392*shuffle+.246*adjust+.26*rock;
   hand.position.set(x,y,z).lerp(vec.set(s*.407,2.245,.34),guard);
   hand.rotation.set(-.37*lift-.7*gesture-.57*guard-.401*joy,0,-.51*s*gesture-.8*s*rock+s*.17*shuffle*sin(t*26));
   a.elbow.set(s*.487,1.099+.133*lift-.051*walk*k,.057+.126*lift-.097*walk*s*cos(gait));
   a.elbow.z+=.284*gesture+.117*wave+.134*rock;
   a.elbow.y+=.202*wave+.109*gesture;
   if(i){a.elbow.z+=.361*tap+.441*launch;a.elbow.y+=.278*launch}
   a.elbow.lerp(vec.set(s*.575,1.64,.42),guard);
   sleeve(a.upper,a.shoulder,a.elbow);sleeve(a.lower,a.elbow,hand.position);a.cuff.position.copy(a.elbow);a.cuff.quaternion.copy(a.upper.quaternion)
  }
  chip.visible=show>.04;chip.scale.setScalar(show);
  chip.position.copy(hands[1].position);chip.position.y+=.191+.657*abs(sin(age*3.1));chip.rotation.x=age*10;
  prop.visible=shuffle>.05;prop.scale.setScalar(shuffle);prop.position.copy(hands[0].position);prop.position.y+=.105;prop.rotation.y=.3*sin(t*12);
 }
 function impact(p,slam){
  const dx=n.x-p.x,dz=n.z-p.z,l=distance(p)||.001,k=slam?.86:p.power;
  if(table||l>(slam?2.45:1.85+k*.66+(p.strikeAir?.2:0))||!slam&&(sin(p.face)*dx+cos(p.face)*dz)/l<.4||p.y+(p.strikeAir?.54:.9)>2.58-.7*guard)return false;
  if(room.cameraDistance(p.x,p.y+.94,p.z,dx/l,0,dz/l,l)<l-.57)return false;
  hits=gap?hits+1:1;gap=1.32;
  const heavy=hits>=3||k>=.68;
  if(heavy)n.guard=2.76;
  vx=dx/l*(1.9+3.6*k);vz=dz/l*(1.9+3.6*k);flinch=1;hurt=heavy?4.23:2.41;stun=max(stun,heavy?3.18:.81);
  audio.fx('portoHurt',heavy);fx.event('portoHit',heavy,{x:n.x-dx/l*.45,y:1.1-.37*guard,z:n.z-dz/l*.45,face:n.face},room);
  return true;
 }
 reset();
 return {name:'Charles',dealer:true,n,reset,tick,impact,distance,reachable:reach,summon,
  get ready(){return !desk[table]||(!path.length&&!stun&&abs(angle(n.face))<.32)},
  finish(){idle=1.95;age=0;act='flip'},headTop:()=>head.localToWorld(top.set(0,.633,0)),
  bounce(){flinch=1;hurt=1.7;audio.fx('back')},greet(){if(!stun&&!table)greetTime=1.49},
  flip(){deal=.39},throwBall(){toss=.71},react(win){won=win;reaction=1.26}};
}
