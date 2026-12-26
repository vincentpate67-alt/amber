'use strict';
function AmberPeche(T,scene,outside,camera,world,avatar,audio,fx,shore,cash,fabien,journey,firstVisit,stat,report,toast,renderer){
 const {min,max,sin,cos,abs,PI,hypot,random}=Math,{clamp,damp,angle}=SnowMotion;
 const E=AmberLac,L=AmberRivage,B=AmberBois(T),tau=PI*2,V=T.Vector3;
 const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const bag=()=>cash.data.lake;
 let duckIn=2.8,cascadeIn=0,catIn=0,driftIn=0,lastClap=-1;
 function soundscape(p,dt,yaw){
  cascadeIn-=dt;catIn-=dt;driftIn-=dt;
  const pan=(x,z)=>clamp(((x-p.x)*cos(yaw)+(z-p.z)*sin(yaw))/8,-.81,.81);
  const fall=hypot(p.x-71,p.z+63),boat=hypot(p.x-46.1,p.z+49.95);
  if(fall<28&&cascadeIn<=0){
   audio.fx('lacCourant',1-fall/28,pan(71,-63));cascadeIn=.481+.136*random()
  }
  if(boat<8&&driftIn<=0){audio.fx('lacBois',0,pan(46,-50));driftIn=3.87+3.156*random()}
  if(boat<3.19&&catIn<=0){audio.fx('lacChat',0,pan(46.91,-49.95));catIn=22.3+random()*11}
  duckIn-=dt;
  if(duckIn<=0)for(const b of shore.birds){
   const distance=hypot(b.x-p.x,b.z-p.z);
   if(distance<9.5){
    audio.fx('lacPlume',1-distance/12,pan(b.x,b.z));
    duckIn=15.48+12*random();break
   }
  }
  const n=fabien.n;
  if(n.action==='applaud'){
   const beat=Math.floor((n.age+.114)*2.626);
   if(lastClap!==beat&&beat<7){
    audio.fx('lacBravo',clamp(1.11-fabien.distance(p)*.078,.17,1),pan(n.x,n.z));
    lastClap=beat
   }
  }else lastClap=-1
 }
 const stage=document.createElement('div');
 stage.id='fishing';
 stage.innerHTML=`
 <div id="lakeCoach" hidden><div class="finStep"></div><div><strong></strong><span></span></div></div>
 <div id="lakeCast" hidden><span></span><i><b></b></i></div>
 <div id="lakeBite" hidden>
   <div class="reelTitle">Ça mord !</div>
   <div id="reelTrack"><div id="shoal"></div><i id="needle"></i></div>
   <div class="reelHint">Stoppe le curseur <kbd>Espace</kbd> <kbd>E</kbd> ou <kbd>Clic</kbd></div>
 </div>
 <div id="lakePrize" hidden><div class="rank"></div><div class="specimen"></div>
 <div class="measure"></div><div class="fishActions"><button type="button" class="sell"><kbd>E</kbd> Vendre</button><button type="button" class="keep"><kbd>F</kbd> Garder</button></div></div>
 <div id="lakeGone" hidden>Décroché !</div>`;
 document.body.appendChild(stage);
 const q=s=>stage.querySelector(s),coach=q('#lakeCoach'),gauge=q('#lakeBite'),cast=q('#lakeCast'),prize=q('#lakePrize'),needle=q('#needle'),gone=q('#lakeGone');
 const store=ComptoirDuLac(T,renderer,cash,audio);
 const slot={garden:true,kind:'loan',...shore.barrel,lift:2.367};
 let prompt=null,held=false,state='idle',age=0,charge=0,aim=0,water=0,wet=false,splashT=0,swimT=0;
 let hot=false,wait=0,shake=0,cursor=0,center=0,rate=0,phase=0,size=0,widths=[],hook=null,fish=null,record=false;
 let face=0,castYaw=0,dist=0,trip=.51,show=0,holdMix=0,blocked=false,coaching='',bitten=false;
 const target=new V(),from=new V(),tmp=new V(),tip=new V(),at=new V(),seat=new V();
 const busy=()=>state!=='idle';
 const cameraShot=()=>state==='prize'||state==='return';
 const atBarrel=p=>!p.indoor&&p.grounded&&hypot(p.x-slot.x,p.z-slot.z)<min(2.57,fabien.reachable(p)?fabien.distance(p):Infinity)&&p.y<1.6;
 const dropped={garden:true,kind:'loan',x:0,y:0,z:0,lift:.63,age:0,float:false,active:false};
 const onLine=()=>state==='flight'||state==='wait'||state==='bite';
 const nearDrop=p=>dropped.active&&dropped.age>.32&&!held&&!p.indoor&&hypot(p.x-dropped.x,p.z-dropped.z)<2.42&&abs(p.y-dropped.y)<1.86;
 const isWet=p=>!p.indoor&&L.near(p.x,p.z)&&p.y<.34&&L.water(p.x,p.z);
 
 const set=s=>{state=s;age=0};
 function help(number,title,sub){
  if(coaching===title)return;
  coaching=title;coach.hidden=!title;if(!title)return;
  coach.querySelector('.finStep').textContent=number;
  coach.querySelector('strong').textContent=title;
  coach.querySelector('span').textContent=sub;
  coach.getAnimations?.().forEach(a=>{a.cancel();a.play()})
 }
 function practice(p,enabled,touch,orbit){
  if(!enabled||!held||!journey.learning('peche'))return help();
  if(state==='idle'&&!orbit&&!touch)return help(1,'Vise le lac','Maintiens le clic droit vers l’eau.');
  if(state==='idle'||state==='power')return help(2,'Lance ta ligne',touch?'Garde le poing appuyé, puis relâche.':'Maintiens le clic gauche, puis relâche.');
  if(state==='flight'||state==='wait')return help(3,'Surveille le bouchon','Attends qu’il plonge tout seul.');
  if(state==='bite')return help(4,'Ferre le poisson',touch?'Touche la jauge au centre de l’or.':'Vise l’or avec E, Espace ou clic gauche.');
  help()
 }
 function marker(p,enabled,third){
  prompt=null;
  if(enabled&&nearDrop(p)){
    dropped.third=third;prompt={slot:dropped,label:'Ramasser',key:'peche/au-sol'}
  }else if(enabled&&!busy()&&atBarrel(p)){
    slot.third=third;
    const label=bag().pending?'Ma prise':held?'Ranger':'Pêcher';
    prompt={slot,label,key:'peche/'+label};
  }
  return !!prompt
 }
 function reset(){
  set('idle');held=false;prompt=null;dropped.active=false;flotation.visible=false;charge=aim=holdMix=show=water=0;wet=bitten=false;
  help();stage.hidden=true;gauge.hidden=cast.hidden=gone.hidden=prize.hidden=true;
  store.hide();hideGear();if(fish){fish.removeFromParent();fish=null}
 }
 function enter(p){
  if(busy()){if(state==='bite')strike();else if(state==='prize')resolve(false);return true}
  if(!nearDrop(p)&&!atBarrel(p))return false;
  if(!dropped.active)audio.fx('lacRatelle',held?1:0);
  dropped.active=false;holdMix=0;
  held=!held||!!bag().pending;stage.hidden=false;charge=0;
  if(held){
   journey.discover('peche');audio.fx('reelOut');
   if(bag().pending){atCatch.set(p.x,p.y,p.z);hook=E.item(bag().pending);record=false;face=p.face;beginPrize()}
  }else audio.fx('reelIn');
  return true
 }
 const origin=new V(),startPose=new T.Quaternion(),flatPose=new T.Quaternion();
 function drop(p){
  if(cameraShot()||state==='lift')return;
  cancel();held=false;aim=holdMix=0;prompt=null;help();stage.hidden=true;
  const dx=sin(p.face),dz=cos(p.face);
  const reach=min(1.53,world.cameraDistance(p.x,p.y+.88,p.z,dx,-.27,dz,1.66));
  const x=p.x+dx*reach,z=p.z+dz*reach,afloat=L.water(x,z);
  const y=afloat?.176:world.floor(x,z,p.y+1.184,.075).h+.153;
  Object.assign(dropped,{x,y,z,active:true,float:afloat,age:0});
  origin.copy(tackle.position);
  if(origin.distanceTo(atCatch)>4)origin.set(p.x,p.y+.8,p.z);
  startPose.copy(tackle.quaternion);
  flatPose.setFromEuler(new T.Euler(1.553,p.face+PI/2,-.016,'YXZ'));
  audio.fx('reelOut')
 }
 function loosePole(p,t,dt){
  if(!dropped.active)return;
  if(p.indoor||!L.near(p.x,p.z)){dropped.active=false;return}
  const d=dropped;d.age+=dt;
  const u=min(d.age/.47,1),v=ease(u);
  if(u===1&&d.age-dt<.47){
   if(d.float){splash(d,.57);audio.fx('reelSplash')}else audio.fx('reelTick')
  }
  tackle.visible=true;tackle.scale.setScalar(1);
  rods.forEach((rod,i)=>{rod.visible=bag().rod===i});
  tackle.quaternion.slerpQuaternions(startPose,flatPose,v);
  // L'axe de la canne est à la poignée, on centre toute sa longueur sur la chute.
  tmp.set(0,1.115,0).applyQuaternion(flatPose).negate();
  tmp.x+=d.x;tmp.y+=d.y;tmp.z+=d.z;
  smoothArc(tackle.position,origin,tmp,u,.48);
  if(u===1){
   if(d.float){tackle.position.y+=.043*sin(t*3);tackle.rotateX(.037*cos(t*2))}
   else tackle.position.y+=.064*abs(sin((d.age-.47)*18))*max(0,1-(d.age-.47)*3.1)
  }
 }
 function key(code,repeat,p){
  if(!held)return false;
  if(code==='Tab'){if(!repeat)drop(p);return true}
  if(state==='bite'&&['KeyE','Space','Enter'].includes(code)){if(!repeat)strike();return true}
  if(cameraShot()&&['KeyE','KeyF','Enter','Space'].includes(code)){if(!repeat&&code!=='Space')resolve(code==='KeyF');return true}
  if(busy()&&['Escape','ArrowUp'].includes(code)){
   if(!repeat&&!cameraShot()&&state!=='lift')cancel();return true
  }
  if(code==='KeyB'||busy()&&['KeyE','KeyF','Space','Tab','KeyV','KeyP','KeyH'].includes(code))return true;
  return false
 }
 function cancel(){
  if(!held||cameraShot()||state==='lift')return;
  if(state==='bite'&&!cash.fishing('miss'))toast(cash.error);
  set('idle');charge=0;bitten=false;gauge.hidden=cast.hidden=gone.hidden=true;
 }
 function press(p,yaw){
  if(!held)return false;
  if(state==='bite')strike();
  else if(state==='idle'){
   if(!p.grounded||p.smash||p.slide||p.dash)return true;
   set('power');charge=0;castYaw=yaw;face=PI-yaw;
   audio.fx('reelWind')
  }
  return true
 }
 function aimAt(p,yaw,pitch,value){
  dist=clamp(3.21+value*24.36-pitch*6.28,1.91,31.1);
  target.set(p.x+sin(yaw)*dist,.119,p.z-cos(yaw)*dist);
  blocked=!L.pool(target.x,target.z)||!L.near(target.x,target.z);
  // Le toit, la paroi de la cabane et les rebords ne se traversent pas.
  if(!blocked){
   for(let j=1;j<=16;j++){
    const u=j/16,x=p.x+(target.x-p.x)*u,z=p.z+(target.z-p.z)*u;
    if(abs(x-L.office.x)<5.33&&abs(z-L.office.z)<4.095){blocked=true;break}
   }
  }
  hot=!blocked&&shore.hot(target.x,target.z)
 }
 function release(p,yaw,pitch){
  if(state!=='power')return;
  aimAt(p,yaw,pitch,charge);castYaw=yaw;face=PI-yaw;
  if(blocked){
   cancel();toast('Vise l’eau libre du lac.',1250);audio.fx('reelIn');return
  }
  trip=.417+.022*dist;
  set('flight');audio.fx('reelOut');from.copy(tip);bitten=false;
  wait=(3+random()*4)*(hot?.595:1);
  size=hot?.53+.47*Math.sqrt(random()):Math.pow(random(),1.24);
  rate=.709+.174*random()+.194*size-.036*bag().rod;
  widths=E.bands(bag().rod,.937+size*.113+random()*.087);
  center=.335+random()*.33;phase=random()<.5?0:1;cursor=phase;
 }
 function bite(){
  set('bite');audio.fx('reelBite');splash(target,1);
  gauge.hidden=false;gauge.classList.remove('scored');
  const shoal=q('#shoal');shoal.replaceChildren();
  for(let i=4;i>=0;i--){
   const zone=document.createElement('i');zone.style.backgroundColor=E.colors[4-i];
   zone.style.width=(widths[i]*200)+'%';zone.style.left=(center*100)+'%';
   shoal.appendChild(zone)
  }
  needle.style.left=cursor*100+'%';
 }
 function strike(){
  if(state!=='bite')return;
  const it=E.land(L.sector(target.x,target.z),size,abs(cursor-center),widths);
  hook=it;record=!!it&&it.grams>bag().best[it.fish];
  if(!cash.fishing(it?'catch':'miss',it?.id,hot)){
   toast(cash.error||'Impossible de sauvegarder cette prise.');return
  }
  gauge.classList.add('scored');audio.fx('reelIn');splash(target,it?1.38:.64);
  if(!it){set('miss');gone.hidden=false;return}
  if(journey.learning('peche'))firstVisit.train('peche');
  set('lift');report('poisson',1);if(hot)report('remous',1);
  if(it.tier>=1)report('bellePrise',1);
  if(it.size>.72)report('grosPoisson',1);
  report('secteurLac',it.sector);
  mountFish()
 }
 function mountFish(){
  if(fish)fish.removeFromParent();fish=E.model(T,hook.fish);outside.add(fish);
  fish.scale.setScalar(.018)
 }
 // Chercher un axe dégagé une seule fois, avant le plan de présentation.
 // Évite le tonneau, le garde-corps et Fabien dans le champ.
 function clearView(){
  let best=-1e9,next=face;
  for(let i=-10;i<=10;i++){
   const a=face+i*.306,dx=sin(a),dz=cos(a);
   const length=world.cameraDistance(atCatch.x,atCatch.y+.846,atCatch.z,dx,.135,dz,5.384);
   const u=slot.x-atCatch.x,v=slot.z-atCatch.z,fx=fabien.n.x-atCatch.x,fz=fabien.n.z-atCatch.z;
   const barrel=dx*u+dz*v>0&&dx*u+dz*v<5&&abs(dz*u-dx*v)<1.33;
   const man=dx*fx+dz*fz>0&&dx*fx+dz*fz<6&&abs(dz*fx-dx*fz)<1.58;
   const side=Math.abs(dz*fx-dx*fz);
   const isolation=(side<1.46&&Math.hypot(fx,fz)<4)?2.4*(1.46-side):0;
   const score=length-abs(i)*.146-(barrel?6:0)-(man?4:0)-isolation;
   if(score>best){best=score;next=a}
  }
  face=next
 }
 function beginPrize(){
  clearView();
  if(!fish)mountFish();
  gauge.hidden=true;set('prize');const tier=hook.tier;
  prize.style.setProperty('--catchColor',hook.color);prize.hidden=false;
  q('.rank').textContent=hook.label+(record?'   ★ Record !':'');
  q('.specimen').textContent=hook.species;
  q('.measure').textContent=E.weight(hook.grams)+'     •     '+hook.price+' pièces';
  q('.keep').hidden=!cash.data.installed;
  audio.fx('fishPrize',tier);
  if((hook.size>=.78||tier>=3)&&fabien.distance(atCatch)<11)fabien.applaud();
 }
 function resolve(keep){
  if(state!=='prize'||age<.67||keep&&!cash.data.installed)return;
  if(!cash.fishing(keep?'keep':'sell',hook.id)){toast(cash.error||'Prise déjà enregistrée.');return}
  if(keep)audio.fx('chip');
  set('return');prize.hidden=true
 }
 gauge.onpointerdown=e=>{e.preventDefault();e.stopPropagation();strike()};
 q('.sell').onclick=()=>resolve(false);q('.keep').onclick=()=>resolve(true);
 const atCatch=new V();
 function before(p,input,dt,yaw,orbit){
  if(isWet(p)){
   input.slow=true;input.low=input.dash=input.down=false;
   p.idle=0;p.dash=0;p.slide=false
  }
  if(!held)return false;
  if(!L.near(p.x,p.z)||p.x<23&&p.z< -51&&p.z> -70){
   if(!busy()){held=false;help();return false}
  }
  if(input.phone)return false;
  input.hit=input.holding=false;input.cancelAttack=true;p.attackHold=p.windup=p.punch=0;
  if(!busy()){
   if(orbit){p.face+=angle(PI-yaw-p.face)*(1-Math.exp(-19*dt));input.fp=true}
   p.idle=0;return false
  }
  if(onLine()||state==='power'){
   if(state==='power'){face=PI-yaw;castYaw=yaw}
   else{
    const dx=target.x-p.x,dz=target.z-p.z;
    if(hypot(dx,dz)>35.5||!L.near(p.x,p.z)||p.x<24||abs(p.x-L.office.x)<4.98&&abs(p.z-L.office.z)<4.02){
     cancel();audio.fx('reelIn');return false
    }
    if(dx*dx+dz*dz>.15){face=Math.atan2(dx,dz);castYaw=PI-face}
   }
   input.look=face;input.fp=true;input.slow=true;
   input.jump=input.dash=input.low=input.down=false;
   p.idle=0;return false
  }
  p.vx=p.vz=p.speed=p.walk=p.idle=p.sit=p.low=p.sportPower=p.hi=0;
  p.face+=angle(face-p.face)*(1-Math.exp(-21*dt));p.anim='idle';
  p.pivot=p.turn=p.land=p.impact=p.smashClock=0;
  return true
 }
 function tick(p,t,dt,yaw,pitch,orbit,available){
  if(!p.indoor){
   shore.tick(t,p,bag(),held||dropped.active,onLine()?target:null);
   if(available&&L.near(p.x,p.z))soundscape(p,dt,yaw)
  }
  if(p.indoor||!available&&busy()&&state==='power')cancel();
  if(p.indoor||!L.near(p.x,p.z)){cancel();held=false}
  stage.hidden=!held||!available;
  if(!held){aim=0;help();return}
  if(!available)return;
  atCatch.set(p.x,p.y,p.z);
  age+=dt;
  const aiming=state==='power'||state==='idle'&&orbit;
  aim=damp(aim,aiming?1:onLine()?.89:0,9,dt);
  cast.hidden=!aiming;
  if(aiming){
    charge=state==='power'?min(1,age/1.36):.32;
    aimAt(p,yaw,pitch,charge);
    q('#lakeCast span').textContent=blocked?'Hors de l’eau':hot?'Remous !':E.sectors[L.sector(target.x,target.z)];
    cast.dataset.mode=blocked?'fail':hot?'hot':'free';
    q('#lakeCast b').style.width=100*charge+'%';
  }
  if(state==='flight'&&age>=trip){set('wait');audio.fx('reelSplash');splash(target,1)}
  if(state==='wait'){
   if(age>wait-.741&&!bitten){bitten=true;ripple(target,.51);audio.fx('lacBulle',hot?1:.54);audio.fx('reelTick')}
   if(age>=wait)bite()
  }else if(state==='bite'){
   phase=(phase+dt*min(rate+age*.036,1.91))%2;
   cursor=1-abs(1-phase);
   needle.style.left=(cursor*100)+'%'
  }else if(state==='miss'){
   if(age>.29)gauge.hidden=true;
   if(age>1.014){gone.hidden=true;set('idle')}
  }else if(state==='lift'){
   if(age>.29)gauge.hidden=true;
   if(age>.714)beginPrize()
  }else if(state==='return'&&age>.527){
   set('idle');fish?.removeFromParent();fish=null;hook=null
  }
 }

 // Ligne tenue entre la dernière boucle de la canne et le flotteur.
 const tackle=new T.Group();outside.add(tackle);tackle.visible=false;
 const rig=E.rods.map(r=>CanneDuLac(T,B,r));
 const rods=rig.map(part=>{tackle.add(part.root);return part.root});
 const bob=B.group(outside),floats=E.rods.map(r=>FlotteurDuLac(B,bob,r.id));
 const wireGeo=new T.BufferGeometry(),strand=new T.BufferAttribute(new Float32Array(17*3),3);
 wireGeo.setAttribute('position',strand);
 const wire=new T.Line(wireGeo,new T.LineBasicMaterial({color:0xe8ffff,transparent:true,opacity:.786}));
 wire.frustumCulled=false;outside.add(wire);
 const guide=B.group(outside);
 const cursorMat=new T.MeshBasicMaterial({color:0xfffdd4,side:T.DoubleSide});
 const aimRing=new T.Mesh(new T.RingGeometry(.9,1,28,1),cursorMat);guide.add(aimRing);aimRing.rotation.x=-PI/2;
 for(let i=0;i<4;i++)B.box(guide,cursorMat,.846*sin(i*PI/2),.014,.846*cos(i*PI/2),.071,.041,.378).rotation.y=i*PI/2;
 const dashPath=new T.InstancedMesh(new T.IcosahedronGeometry(1),cursorMat,23),dummy=new T.Object3D();
 dashPath.frustumCulled=false;outside.add(dashPath);
 const hand=new V(),dest=new V();
 const aura=[];
 for(let j=0;j<20;j++){
  const m=B.ball(outside,0xffcf53,0,0,0,.061,.063,.071,false);
  m.material=m.material.clone();m.visible=false;aura.push(m)
 }
 // Une silhouette effleure le flotteur juste avant la touche.
 const shadowFish=B.group(outside),fin=B.group(shadowFish,-.32,0,0);
 const shade=new T.MeshBasicMaterial({color:0x0f4962,transparent:true,opacity:.61,depthWrite:false});
 const torpedo=B.ball(shadowFish,0x0f4962,0,0,0,.406,.011,.133);
 const fan=B.cyl(fin,0x0f4962,-.115,0,0,.207,.007,1,3);
 torpedo.material=fan.material=shade;
 fan.rotation.y=-PI/2;
 const pearls=[];
 for(let i=0;i<4;i++){
  const m=B.ball(outside,0xdafbfa,0,0,0,.031);
  m.visible=false;pearls.push(m)
 }
 shadowFish.visible=false;
 function approach(t){
  const u=clamp(1-(wait-age)/1.871,0,1);
  shadowFish.visible=state==='wait'&&u>0;
  if(!shadowFish.visible){
   for(const m of pearls)m.visible=false;
   return
  }
  const r=(1-u)*1.57+.046,a=castYaw+u*2.83;
  const x=target.x+r*cos(a),z=target.z+r*sin(a);
  shadowFish.position.set(x,.104,z);
  shadowFish.rotation.y=Math.atan2(sin(a)-2.83*r*cos(a)/1.57,-cos(a)-2.83*r*sin(a)/1.57);
  fin.rotation.y=.56*sin(t*16.8);
  const k=ease(u*4)*ease(11*(1-u));
  shade.opacity=k*.71;
  shadowFish.scale.setScalar(.81+.57*size);
  shadowFish.visible=L.pool(x,z);
  for(let i=0;i<pearls.length;i++){
   const m=pearls[i],j=i*.112,v=(u-.376-j)*4.67;
   m.visible=v>0&&v<1&&shadowFish.visible;
   if(!m.visible)continue;
   m.position.set(target.x+cos(i*4.3)*(.165+v*.152),.109+.104*sin(v*PI),target.z+sin(i*4.3)*(.165+v*.152));
   m.scale.setScalar((.032+i*.007)*sin(v*PI))
  }
 }
 const spatter=[],wake=[];
 // Une seule passe pour les gouttes, même en entrant dans l'eau à pleine vitesse.
 const spray=B.group(outside);
 for(let i=0;i<21;i++){
  const o=B.ball(spray,i%3?0xd7fbff:0x96edff,0,0,0,.076);
  o.visible=false;spatter.push(o)
 }
 const showDrops=B.moving(spray,spatter,4.3);
 spray.visible=false;
 for(let i=0;i<5;i++){
  const mat=new T.MeshBasicMaterial({color:0xc2faff,transparent:true,opacity:.762,side:T.DoubleSide,depthWrite:false});
  const m=new T.Mesh(new T.RingGeometry(.921,1,22),mat);m.rotation.x=-PI/2;m.visible=false;outside.add(m);
  wake.push({m,u:1})
 }
 let wi=0;
 function ripple(point,big=1){
  const a=wake[wi++%wake.length];a.u=0;a.m.visible=true;a.m.position.set(point.x,.113,point.z);a.big=big
 }
 function splash(point,big){
  ripple(point,big);
  spray.position.set(point.x,.144,point.z);spray.visible=true;
  for(const [j,o] of spatter.entries()){
   o.position.set(0,0,0);o.scale.setScalar(0);const d=o.userData;
   d.u=0;d.h=big*(.47+.335*cos(j*2.7)+random()*.19);
   d.rate=1.56+random()*.638;d.radius=(.761+random()*1.32)*big;
   d.size=.037+.043*random();o.visible=true
  }
 }
 function updateWake(dt){
  for(const a of wake)if(a.m.visible){
   a.u+=dt*1.29;
   a.m.scale.setScalar(.273+a.big*a.u);a.m.material.opacity=(1-a.u)*.793;
   if(a.u>=1)a.m.visible=false
  }
  if(!spray.visible)return;
  let live=false;
  spatter.forEach((o,j)=>{
   if(!o.visible)return;
   const d=o.userData;d.u+=dt*d.rate;
   const u=d.u;
   if(u>=1){o.visible=false;o.scale.setScalar(0);return}
   live=true;
   o.position.x+=cos(j*3.86)*dt*d.radius;o.position.z+=sin(j*3.86)*dt*d.radius;
   o.position.y=4*u*(1-u)*d.h;
   const s=d.size*(1-u*u);
   o.scale.set(s,s*(1+.79*abs(2*u-1)),s)
  });
  spray.visible=live;if(live)showDrops()
 }
 function smoothArc(vec,a,b,u,h){
  vec.lerpVectors(a,b,u);vec.y+=4*h*u*(1-u);return vec
 }
 function hideGear(){
  bob.visible=wire.visible=tackle.visible=guide.visible=dashPath.visible=false;
  aura.forEach(o=>o.visible=false)
 }
 hideGear();
 const targetCam=new V(),normalCam=new V(),normalRot=new T.Quaternion();
 function frame(p,t,dt,first){
  show=state==='prize'?ease(age/.694):state==='return'?1-ease(age/.519):0;
  if(!show)return false;
  const a=face+.073+.05*show*show*sin(t*1.386),tall=max(0,1.43-camera.aspect);
  const mid=p.y+1.079-water*.526;
  targetCam.set(p.x,mid-.286,p.z);
  const distance=4.47+1.57*tall;
  const space=world.cameraDistance(p.x,mid,p.z,sin(a),.102,cos(a),distance);
  const r=min(distance,max(1.7,space));
  seat.set(p.x+r*sin(a),mid+.36+.061*sin(t*2.64),p.z+r*cos(a));
  normalCam.copy(camera.position);normalRot.copy(camera.quaternion);
  camera.position.copy(seat);camera.lookAt(targetCam);
  if(first<.5){
   // Le plan de remise tourne autour d'Amber sans passer dans son visage.
   const dx=normalCam.x-p.x,dz=normalCam.z-p.z,initial=Math.atan2(dx,dz);
   const phi=initial+angle(face+.073-initial)*show+.05*show*show*sin(t*1.386);
   const h=normalCam.y+(seat.y-normalCam.y)*show+.58*sin(PI*show);
   const radius=hypot(dx,dz)*(1-show)+r*show;
   const safe=world.cameraDistance(p.x,mid,p.z,sin(phi),(h-mid)/max(radius,.1),cos(phi),radius);
   const len=min(safe,radius);
   camera.position.set(p.x+sin(phi)*len,mid+(h-mid)*len/max(radius,.1),p.z+cos(phi)*len);
   camera.lookAt(targetCam);camera.quaternion.slerp(normalRot,1-ease(show*3.6))
  }else{
   camera.position.lerp(normalCam,1-show);camera.quaternion.slerp(normalRot,1-show)
  }
  camera.fov+=(42.3+tall*10.4+(distance-r)*8.5-camera.fov)*show;camera.updateProjectionMatrix();return true
 }
 // Bouée cousue, avec quartiers ivoire et petits cabillots en corde.
 const flotation=B.group(outside),tube=B.group(flotation);
 for(let i=0;i<8;i++){
  const a=i*PI/4,geo=new T.TorusGeometry(.678,.186,8,4,PI/4+.006);
  const piece=B.mesh(tube,geo,i%2?0xff653e:0xfff1cf,0,0,0);
  piece.rotation.set(-PI/2,0,a+PI/8);
  const x=cos(a)*.861,z=-sin(a)*.861;
  B.ball(tube,0x96452c,x,0,z,.051,.056,.053);
  for(let j=0;j<3;j++){
   const ropeEnd=k=>{const f=k/3,r=.858+.066*sin(f*PI);return [r*cos(a+f*PI/4),-.083*sin(f*PI),-r*sin(a+f*PI/4)]};
   B.beam(tube,0xffcb70,ropeEnd(j),ropeEnd(j+1),.024)
  }
 }
 for(const s of [-1,1]){
  const grip=B.group(tube,s*.486,.17,.469);grip.rotation.y=s*.8;
  B.box(grip,0x245076,0,.068,0,.197,.046,.048);
  for(const a of [-1,1])B.box(grip,0x2d5378,a*.101,.029,0,.047,.107,.049)
 }
 B.bake(tube);flotation.visible=false;
 function swim(p,t,dt,fp,occupied){
  const inside=isWet(p);
  if(wet!==inside){
   if(inside){
    splash(p,1.52);stat.count('baignades');audio.fx('reelSplash')
   }else if(!p.indoor)audio.fx('poolStroke',0);
   wet=inside;swimT=0
  }
  water=damp(water,inside?1:0,inside?9:16,dt);
  flotation.visible=water>.014;
  if(!flotation.visible)return;
  const moving=clamp(p.speed/2.42,0,1),cycle=t*4.06,bob=.037*sin(t*3.23)+moving*.033*sin(cycle*2);
  // Le corps porte la bouée à la taille, les pieds sont toujours sous la surface.
  avatar.root.position.y-=(.664-bob)*water;
  avatar.soles.forEach(h=>h.visible=false);avatar.shade.visible=false;avatar.feetView.visible=false;
  flotation.position.set(p.x,p.y+.181+bob*.77,p.z);
  flotation.rotation.set(.052*sin(2.84*t)-.059*moving,p.face+.033*sin(t*2.35),.059*cos(cycle)*moving+.021*cos(t*2),'YXZ');
  flotation.scale.setScalar(ease(water));
  avatar.body.position.y+=(.934-avatar.body.position.y)*water;
  avatar.body.rotation.x+=water*(.092*moving+.032*cos(cycle*2));
  avatar.body.rotation.z+=water*.105*cos(cycle)*moving;
  avatar.head.rotation.x-=.073*water*moving;
  if(inside){
   swimT-=dt;
   if(swimT<=0){
    swimT=moving>.2?.385:1.04;
    ripple(p,1.14+.364*moving);
    if(moving>.2){
     audio.fx('poolStroke',sin(cycle));
     const s=Math.sign(sin(cycle+.43));
     ripple(tmp.set(p.x+.896*s*cos(p.face),0,p.z-.896*s*sin(p.face)),.371)
    }
   }
  }
  if(!occupied&&!p.punch&&!p.attackHold)avatar.hands.forEach((m,i)=>{
   const u=cycle+i*PI;
   const beat=sin(u);
   m.position.lerp(tmp.set((i?1:-1)*(.758+.192*moving*(1-beat)),.089+.221*beat*moving,.252+.422*cos(u)*moving),water);
   if(fp)avatar.fpsHands[i].position.y+=water*.113*beat
  })
 }
 function pose(p,t,dt,fp,yaw,pitch,orbit,visible){
  updateWake(dt);approach(t);hideGear();loosePole(p,t,dt);
  if(!p.indoor&&(L.near(p.x,p.z)||water>.01))swim(p,t,dt,fp,!visible||cameraShot());
  else{water=0;wet=false;flotation.visible=false}
  if(!held||!visible)return;
  if(fp&&water>.2)avatar.feetView.visible=false;
  const lifting=state==='lift',celebrate=cameraShot(),huge=hook?.size>=.78||hook?.tier>=3;
  const toss=state==='flight'?sin(min(1,age/.337)*PI):0;
  const jerk=lifting?sin(PI*min(1,age/.709)):0;
  const u=lifting?ease(age/.701):state==='prize'?1:show;
  const bow=celebrate&&huge?sin(clamp(age/1.055,0,1)*tau)*.243*show:0;
  holdMix=damp(holdMix,1,13,dt);
  const fishScale=hook?(.397+.184*hook.size+.046*hook.tier):.68;
  if(u>0&&fish){
   const ageLift=state==='prize'?age:0;
   avatar.body.rotation.z+=bow;avatar.body.rotation.x-=abs(bow)*.708;
   avatar.head.rotation.x+=.113*show*cos(t*4.32)-.29*abs(bow);
   avatar.head.rotation.z-=.62*bow;
   avatar.head.rotation.y*=1-.792*show;
   const rx=sin(face),rz=cos(face),height=.793+sin(ageLift*3.86)*.049+abs(bow)*.46;
   dest.set(p.x+rx*.824,p.y+height-.48*water,p.z+rz*.824);
   if(lifting)smoothArc(fish.position,target,dest,u,2.34);
   else fish.position.copy(dest);
   fish.scale.setScalar(fishScale*(lifting?.452+.548*u:show*.41+.59)*(state==='return'?show:1));
   const tail=fish.getObjectByName('nageoire');
   if(tail)tail.rotation.y=sin(t*(lifting?24:12))*(lifting?.73:.254+.178*cos(t*4));
   fish.rotation.set(.052*sin(t*5.5),face+(lifting?(1-u)*tau:.126*sin(4*t)),.1*sin(t*7.26)+bow,'YXZ');
   if(celebrate){
    for(let i=0;i<2;i++){
     const m=avatar.hands[i],s=i?1:-1;
     m.position.lerp(tmp.set(s*(.29+fishScale*.123),height-.978,.996),u);
     m.rotation.z+=s*.414*u
    }
    const a=state==='prize'?age:5;
    for(let i=0;i<aura.length;i++){
     const o=aura[i],v=(a-.71-i*.019)/1.01;
     if(v<0||v>1||i>5+hook.tier*4)continue;
     o.visible=true;o.material.color.set(i%2?hook.color:0xfff6bd);
     o.position.copy(dest);o.position.x+=cos(i*13.4)*(.491+.712*v);
     o.position.z+=sin(i*13.4)*(.36+.587*v);o.position.y+=v*1.246-.16+sin(i)*.526;
     o.scale.setScalar(.068*sin(PI*v));o.rotation.set(a*4,i,a*2)
    }
   }
  }
  if(celebrate||lifting&&age>.414)return;
  const right=fp?avatar.fpsHands[1]:avatar.hands[1];
  const lean=state==='power'?charge:0;
  right.position.lerp(fp?tmp.set(.293,-.228+.045*lean,-.545):tmp.set(.526,.072+.211*jerk+.133*lean,.486+.21*toss),holdMix);
  const left=fp?avatar.fpsHands[0]:avatar.hands[0];
  left.position.lerp(fp?tmp.set(-.157,-.262,-.614):tmp.set(-.194,-.053+.091*lean,.533),holdMix*(busy()?.927:.41));
  right.getWorldPosition(hand);
  tackle.position.copy(hand);
  const dir=busy()?castYaw:orbit?yaw:PI-p.face;
  const bend=fp?.242:.057;
  const tilt=.734+.047*sin(t*2.5)-.666*lean+.479*toss-.41*jerk+(state==='wait'?.388:0)+(fp?.195+pitch*.6:0);
  tackle.rotation.set(tilt,PI-dir,bend,'YXZ');
  tackle.visible=true;tackle.scale.setScalar((fp?.627:1)*holdMix*(1-ease((u-.24)*2.1)));
  rods.forEach((rod,i)=>{rod.visible=bag().rod===i});
  const spin=state==='flight'?-15:state==='power'?3:state==='bite'?6:state==='lift'?22:0;
  rig[bag().rod].crank.rotation.z+=dt*spin;
  tip.set(.077,2.742,0);tackle.localToWorld(tip);
  guide.visible=dashPath.visible=state==='power'||state==='idle'&&orbit;
  if(guide.visible){
   cursorMat.color.set(blocked?0xff684e:hot?0xffd25c:0xedffff);
   guide.position.copy(target);guide.position.y=blocked?.426:.16;guide.rotation.y=t;
   guide.scale.setScalar(.423+.139*charge+.023*sin(t*8));
   for(let j=0;j<23;j++){
    const u=((j+t*6.37)%23)/23;
    smoothArc(dummy.position,tip,guide.position,u,min(3.38,.73+dist*.09));dummy.scale.setScalar(.045+.026*u);
    dummy.updateMatrix();dashPath.setMatrixAt(j,dummy.matrix)
   }
   dashPath.instanceMatrix.needsUpdate=true
  }
  bob.visible=wire.visible=true;
  for(let i=0;i<floats.length;i++)floats[i].visible=i===bag().rod;
  const flight=state==='flight',snag=state==='bite',waiting=state==='wait';
  if(flight){
   const a=clamp(age/trip,0,1);
   if(a<.14)from.lerp(tip,.64);
   smoothArc(at,from,target,a,min(3.38,.73+dist*.09))
  }else if(lifting&&fish)at.copy(fish.position);
  else if(snag||waiting){
   at.copy(target);at.y+=(snag?-.202:.012)+.047*cos(t*5)+(bitten?.068*sin(t*31):0);
   if(snag&&Math.floor(t*4)!==shake){shake=Math.floor(t*4);ripple(target,.633)}
  }else{at.copy(tip);at.y-=.692;at.x+=.127*sin(t*3)}
  bob.position.copy(at);bob.rotation.z=.122*sin(t*4.23)+(bitten?.126*sin(t*19):0);
  bob.scale.setScalar(flight?.77:waiting||snag?1.19:.64);
  for(let i=0;i<=16;i++){
   const k=i/16;
   tmp.lerpVectors(tip,at,k);tmp.y-=sin(k*PI)*(waiting?.28:flight?.17:.053);
   strand.setXYZ(i,tmp.x,tmp.y,tmp.z)
  }
  strand.needsUpdate=true
 }
 return {get held(){return held},get busy(){return busy()},get wet(){return wet},get water(){return water},get state(){return state},get aiming(){return aim},
  get prompt(){return prompt},get photo(){return cameraShot()},get expression(){return state==='prize'?(hook.tier>=3?(age<1.67?'look':'joy'):hook.tier===2?'wink':hook.size>.78?'look':hook.tier===1?'smug':'talk'):state==='miss'?'defeat':null},
  pose,press,release,marker,enter,key,tick,frame,before,reset,practice,cancel,store}
}

// Vitrine 3D rendue par le moteur du jeu. Le cadre est réutilisé tant que le jeu
// tourne. Les petites vignettes du catalogue sont des vues du même modèle.
function VitrineDesCannes(T,renderer,canvas,icons){
 const B=AmberBois(T),scene=new T.Scene(),lens=new T.OrthographicCamera(-1.83,1.83,.932,-.932,.1,18);
 const turn=B.group(scene),joint=B.group(turn),models=AmberLac.rods.map(r=>CanneDuLac(T,B,r));
 models.forEach(({root})=>{root.position.y=-1.195;joint.add(root)});
 const key=new T.DirectionalLight(0xffead5,2.25),edge=new T.DirectionalLight(0xbadfff,1.36);
 key.position.set(-4,7,5);edge.position.set(1,2,-3);
 scene.add(key,edge,new T.HemisphereLight(0xfffaf3,0xffd5c1,1.66));
 lens.position.set(0,0,6);lens.lookAt(0,0,0);
 const line=B.group(scene),float=B.group(line,0,-.979,0);
 B.cyl(line,0x293853,0,-.47,0,.009,.956,1,6,false);
 B.beam(float,0x2a3950,[0,-.147,0],[.018,-.22,0],.015);
 B.beam(float,0x2a3950,[.018,-.22,0],[.058,-.244,0],.016);
 B.beam(float,0x2a3950,[.058,-.244,0],[.092,-.198,0],.018);
 const floats=AmberLac.rods.map(r=>FlotteurDuLac(B,float,r.id));
 float.scale.setScalar(.78);
 for(const model of floats)model.scale.setScalar(.92);
 const ghost=new T.Vector3(),w=canvas.width,h=canvas.height;
 const target=new T.WebGLRenderTarget(w,h),prev=new T.Color(),ctx=canvas.getContext('2d');
 target.texture.colorSpace=T.SRGBColorSpace;
 const image=ctx.createImageData(w,h),bytes=new Uint8Array(image.data.buffer);
 const point=new T.Vector3();
 function draw(i,t,thumbnail=false,twist=0){
  const rig=models[i],r=rig.root;
  for(const item of models)item.root.visible=item===rig;
  turn.position.set(thumbnail?0:-.069,thumbnail?.025:.043+.046*Math.sin(t*2.15),0);
  turn.rotation.z=thumbnail?-.815:-1.168+.028*Math.sin(t*1.87);
  joint.rotation.y=thumbnail?.28:.28+.69*Math.sin(t*1.018)+twist;
  joint.scale.set(thumbnail?1.49:1,thumbnail?.918:1,thumbnail?1.49:1);
  rig.crank.rotation.z=t*1.91;
  line.visible=!thumbnail;
  for(let j=0;j<floats.length;j++)floats[j].visible=i===j;
  if(!thumbnail){
   point.set(.077,2.742,0);r.localToWorld(point);line.position.copy(point);
   line.rotation.z=.105*Math.sin(t*1.9)-.022;
   ghost.set(.173,.218,.019);r.localToWorld(ghost).project(lens);
   canvas.closest('.rodSky').style.setProperty('--reelX',(50+50*ghost.x)+'%');
   canvas.closest('.rodSky').style.setProperty('--reelY',(50-50*ghost.y)+'%')
  }
  const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),shadow=renderer.shadowMap.needsUpdate;
  renderer.getClearColor(prev);
  try{
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);
   renderer.render(scene,lens);
   renderer.readRenderTargetPixels(target,0,0,w,h,bytes)
  }finally{
   renderer.setRenderTarget(old);renderer.setClearColor(prev,alpha);renderer.shadowMap.needsUpdate=shadow
  }
  ctx.putImageData(image,0,0)
 }
 lens.zoom=.733;lens.updateProjectionMatrix();
 icons.forEach((icon,i)=>{
  draw(i,.36,true);
  const c=icon.getContext('2d');c.imageSmoothingEnabled=false;c.setTransform(1,0,0,-1,0,icon.height);
  c.drawImage(canvas,(w-h)*.5,0,h,h,0,0,icon.width,icon.height);
 });
 lens.zoom=1;lens.updateProjectionMatrix();
 return draw
}
// Les cannes restent disponibles après achat. Une seule est montée sur la ligne.
function ComptoirDuLac(T,renderer,cash,audio){
 const el=document.createElement('div');el.id='rodShop';el.hidden=true;
 el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Les cannes de Fabien');
 const coin=document.querySelector('#coinHUD svg').outerHTML;
 const lock='<svg viewBox="0 0 16 18" aria-hidden="true"><path fill="#554759" d="M5 0h6v2h2v5h2v10H1V7h2V2h2zM5 7h6V3H5z" fill-rule="evenodd"/><path fill="#b3a5a2" d="M3 9h10v6H3z"/><path fill="#473e52" d="M7 10h2v4H7z"/></svg>';
 el.innerHTML=`<article>
  <div class="rodTop"><svg class="rodFish" viewBox="0 0 24 20" aria-hidden="true">
 <path fill="#25304d" d="M0 4h3v2h2v2h2V5h3V2h7v2h3v2h2v2h2v6h-3v2h-7v2H9v-2H7v-3H5v2H3v2H0z"/>
 <path fill="#ff8751" d="M1 6h2v2h2v5H3v2H1zM10 5V3h6v2H13v2H9V5zM10 14h3v3h-3z"/>
 <path fill="#59d3e2" d="M7 8h3V6h9v1h2v2h2v4h-3v2h-8v-2H7z"/>
 <path fill="#fff4cc" d="M11 11h12v2h-3v2h-8v-2h-1zM10 8h4v2h-4z"/>
 <path fill="#243044" d="M17 8h2v3h-2z"/>
</svg><h2>Les cannes de Fabien</h2>
   <div class="rodCash">${coin}<span></span></div><button type="button" class="rodBack" aria-label="Retour au dialogue">×</button></div>
  <div class="rodPage">
   <nav aria-label="Modèles"></nav>
   <div class="rodSheet">
    <div class="rodSky"><svg class="rodView" viewBox="0 0 160 80" preserveAspectRatio="none" aria-hidden="true">
 <circle cx="125" cy="19" r="16" fill="#fff5a6" opacity=".34"/><circle cx="125" cy="19" r="12" fill="#ffe38d" opacity=".6"/><circle cx="125" cy="19" r="9" fill="#ffdf68"/>
 <path fill="#fffdda" d="M7 18h6v-4h5v-3h12v4h7v3h5v4H7zM133 27h6v-4h10v3h6v5h-22z"/>
 <path fill="#70accb" d="M0 37h6v-4h5v-4h5v-4h6v4h6v5h5v4h9v-6h5v-6h6v-6h7v-5h7v7h6v6h6v7h7v6h10v-4h9v-4h7v4h7v4h11v-6h6v-5h6v-4h6v5h6v6h6v22H0z"/>
 <path fill="#e5fbef" d="M47 26h6v-6h7v-5h7v7h6v6h-6v-3h-5v5h-6v-4h-4v4h-5zM11 30h5v-5h6v4h5v4h-6v-3h-5v3h-5z"/>
 <path fill="#418794" d="M0 38h14v4h15v3h12v-4h12v3h12v3h21v-3h11v-4h17v4h18v-5h10v-3h12v-3h6v24H0z"/>
 <path fill="#246174" d="M0 35h8v6h5v-4h4v-6h3v6h3v5h3v6h8v-5h3v-4h3v5h3v6h16v3h57v-3h14v-5h6v-6h3v-4h3v5h3v6h5v-7h4v-7h3v7h3v21H0z"/>
 <path fill="#a5dee1" d="M0 53h160v27H0z"/><path fill="#4ab7c8" d="M0 56h160v24H0z"/>
 <path fill="#278cae" d="M0 59h18v3h13v3h24v3H42v3h40v3h62v-4h-21v-3h16v-6h21v19H0z"/>
 <path class="lakeTwinkle" fill="#fdffcf" d="M108 55h27v2h-27zM117 59h13v2h-13zM115 63h22v2h-22zM34 59h19v2H34zM69 62h11v2H69zM93 73h17v2H93zM16 66h9v2h-9zM50 76h12v2H50z"/>
 <path fill="#744358" d="M0 65h6v-6h5v6h10v-5h5v5h13v3h10v4h-8v7h-5v-7H25v5h-4v-5H11v8H0z"/><path fill="#efb076" d="M0 65h38v3H0zM5 58h7v3H5zM20 59h7v3h-7z"/>
 <path fill="#17516a" d="M160 66h-6v5h-3v-9h-2v12h-2v-6h-4v-5h-2v8h2v5h-6v-4h-5v4h3v4h25z"/>
 <path fill="#8d4649" d="M148 55h4v9h-4zM140 57h4v7h-4z"/>
</svg>
     <i></i><i></i><i></i><i></i><div class="rodHalo"></div><div class="rodArt"><canvas width="360" height="184"></canvas></div>
    </div>
    <h3></h3>
    <div class="rodData"><span>Zone de prise<b></b></span><span>Épique ou mieux<b></b></span></div>
    <div class="rodZones" aria-label="Aperçu de la jauge de pêche"></div>
    <p></p>
   </div>
  </div>
  <div class="rodFoot">
   <div class="rodSteps">${'<i></i>'.repeat(5)}</div><div class="rodStatus" role="status"><span></span><small></small></div>
   <button type="button" class="rodBuy"></button>
  </div>
 </article>`;
 document.body.appendChild(el);
 const $=s=>el.querySelector(s),E=AmberLac;
 const canvas=$('.rodArt canvas'),art=$('.rodArt'),buy=$('.rodBuy');
 let selected=0,done,closeAt,draw,raf=0,shownAt=0,lastPaint=-1,moment=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Faire pivoter le moulinet au doigt ou à la souris, sans interrompre le balancement.
 const preview=$('.rodSky');
 let hold=null,twist=0,trackedAt=0;
 preview.title='Fais glisser la canne pour la tourner';
 preview.onpointerdown=e=>{
  if(!done||hold||e.button!==0)return;
  preview.setPointerCapture(e.pointerId);
  hold={id:e.pointerId,x:e.clientX,r:twist,width:Math.max(1,preview.clientWidth)};
  e.preventDefault()
 };
 preview.onpointermove=e=>{
  if(hold?.id!==e.pointerId)return;
  twist=SnowMotion.angle(hold.r+(e.clientX-hold.x)*Math.PI*2/hold.width);
  if(reduced.matches)draw(selected,.24,false,twist)
 };
 preview.onlostpointercapture=e=>{
  if(hold?.id===e.pointerId)hold=null
 };
 const pct=w=>(200*w).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %';
 const icons=E.rods.map((rod,i)=>{
  const b=document.createElement('button');b.type='button';
  b.innerHTML='<canvas width="80" height="80"></canvas><span>'+rod.name+'</span><b></b>';
  $('nav').appendChild(b);b.onclick=()=>select(i);
  return b.firstChild
 });
 function animate(now){
  if(el.hidden||!done)return;
  if(now-lastPaint>36||lastPaint<0){
   if(!hold&&!reduced.matches)twist*=Math.exp(-Math.max(0,now-trackedAt)*.0046);
   trackedAt=now;
   draw(selected,reduced.matches?.24:(now-shownAt)*.001,false,twist);
   lastPaint=now
  }
  if(!reduced.matches)raf=requestAnimationFrame(animate)
 }
 function select(i,beep=true){
  if(beep&&selected===i)return;
  hold=null;twist=0;selected=i;shownAt=performance.now();lastPaint=-1;
  if(beep)audio.fx('lacChoix',i);
  render();cancelAnimationFrame(raf);animate(shownAt);
  if(!reduced.matches)art.animate([
   {transform:'translateX(20%) rotate(9deg) scale(.71)'},
   {transform:'translateX(-1%) rotate(-2deg) scale(1.035)',offset:.7},
   {transform:'none'}
  ],{duration:288,easing:'ease-out'})
 }
 function render(){
  const lake=cash.data.lake,rod=E.rods[selected],equipped=lake.rod===selected,owned=lake.level>=selected,locked=selected>lake.level+1;
  const money=cash.balance(),short=!owned&&money<rod.price;
  $('.rodCash span').textContent=money.toLocaleString('fr-FR');
  [...$('nav').children].forEach((b,i)=>{
   const price=E.rods[i].price,previous=i>lake.level+1,missing=i>lake.level&&money<price;
   b.classList.toggle('picked',i===selected);
   b.classList.toggle('unavailable',previous||missing);
   b.setAttribute('aria-pressed',String(i===selected));
   const state=i===lake.rod?'Équipée':i<=lake.level?'Acquise':previous?'Verrouillée':missing?'Pièces insuffisantes':'Disponible';
   b.setAttribute('aria-label',E.rods[i].name+', '+state+(i>lake.level?', '+price+' pièces':''));
   b.querySelector('b').innerHTML=i<=lake.level?'<em>'+state+'</em>':(previous?lock:'')+coin+price;
  });
  $('.rodSky').style.setProperty('--glint',['#ffe494','#61f8e9','#baeeff','#ff9e7d','#ffe852'][selected]);
  $('h3').textContent=rod.name;
  $('.rodSheet p').textContent=rod.note;
  const spans=$('.rodZones');spans.replaceChildren();
  const widths=E.bands(selected);
  for(let i=4;i>=0;i--){
   const r=document.createElement('b');r.style.background=E.colors[4-i];r.style.width=widths[i]*200+'%';spans.appendChild(r)
  }
  $('.rodData b').textContent=pct(widths[4]);
  $('.rodData span+span b').textContent=pct(widths[2]);
  [...$('.rodSteps').children].forEach((n,j)=>n.classList.toggle('full',j<=lake.level));
  $('.rodStatus span').textContent='Canne '+(selected+1)+' / 5';
  $('.rodStatus small').textContent=locked?'Il faut d’abord '+E.rods[selected-1].name:short?'Il manque '+(rod.price-money)+(rod.price-money===1?' pièce':' pièces'):owned?'Dans ta collection':'Achat permanent';
  buy.disabled=equipped||locked||short;
  buy.innerHTML=equipped?'Équipée':locked?lock+'Verrouillée':owned?'Équiper':'Acheter · '+rod.price+coin;
 }
 function choose(){
  if(!done||buy.disabled||performance.now()-moment<240)return;
  const unlocked=cash.data.lake.level<selected;
  if(cash.fishing('rod',selected)){
   moment=performance.now();audio.fx(unlocked?'lacAchat':'lacEquipe',selected);
   render();
   if(!reduced.matches){
    art.animate([{transform:'scale(1)'},{transform:'scale(.88) translateY(3%)'},{transform:'scale(1.094) rotate(-4deg)'},{transform:'none'}],{duration:459,easing:'ease-out'});
    $('.rodHalo').animate([{scale:1,opacity:.7},{scale:2.4,opacity:1,offset:.46},{scale:1,opacity:.7}],{duration:627});
    for(let i=0;i<12;i++){
     const a=i*Math.PI/6,s=document.createElement('u');$('.rodSky').append(s);
     const anim=s.animate([{transform:'scale(0)'},{transform:'translate('+Math.sin(a)*3+'em,'+Math.cos(a)*2+'em) scale(1.16)',offset:.4},
     {transform:'translate('+Math.sin(a)*6+'em,'+(Math.cos(a)*4+1)+'em) scale(0)'}],{duration:525+i*19,easing:'ease-out',fill:'both'});
     anim.onfinish=()=>s.remove()
    }
   }
  }else $('.rodStatus small').textContent=cash.error||'Essaie la canne précédente.'
 }
 function hide(){clearTimeout(closeAt);cancelAnimationFrame(raf);el.hidden=true;el.classList.remove('leaving');done=null}
 function back(){
  if(!done)return;
  const next=done;done=null;audio.fx('tap');el.classList.add('leaving');
  closeAt=setTimeout(()=>{hide();next()},reduced.matches?0:189)
 }
 buy.onclick=choose;$('.rodBack').onclick=back;
 return {open(next){
   hide();done=next;moment=-500;el.hidden=false;
   draw??=VitrineDesCannes(T,renderer,canvas,icons);
   select(cash.data.lake.rod,false)
  },hide,
  key(k){
   if(!done)return;
   if(k==='Escape'||k==='Backspace')back();
   else if(['Enter','Space','KeyE','NumpadEnter'].includes(k))choose();
   else if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(k))
    select((selected+E.rods.length+(['ArrowDown','ArrowRight'].includes(k)?1:-1))%E.rods.length)
  }}
}
