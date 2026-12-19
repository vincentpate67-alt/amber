'use strict';
function AmberCasino(T,scene,outside,plaza,camera,avatar,audio,fx,cash,toys,hooks){
 const {sin,cos,hypot,min,max,PI,abs}=Math,{clamp,damp}=SnowMotion;
 const angle=3.94,room=SnowMotion.world(true),B=AmberBois(T),badge=AmberBlason(T,B);
 const flash=AmberFacade(T,B,badge,outside,plaza,angle),salon=B.group(scene);salon.visible=false;
 let active=false,npc=null,lighting,tables,drink,ui,prompt=null,game='',mix=0,closing=false,payment=0,ready=false,focus=0;
 const spots=[
  ['blackjack','Blackjack',-4.1,-1.85,1.77,3.54],
  ['roulette','Roulette',4.1,-1.85,1.97,3.54],
  ['slots','Machine',-5.7,3.25,3.53,2.77],
  ['boxes','Caisses',5.7,3.25,2.68,2.91],
  ['cocoa','Chocolat',0,-6.84,2.03,2.91],
  ['exit','Sortir',0,10.91,2.03,2.51]
 ].map(([kind,label,x,z,lift,r])=>({kind,label,x,z,lift,r,garden:kind==='exit'}));
 const entry={kind:'enter',angle,label:'Entrer',x:28.29*sin(angle),z:28.29*cos(angle),lift:3.353};
 function set(value){
  active=value;salon.visible=active;prompt=null;
  if(!active)return;
  if(!npc){
   lighting=AmberSalon(T,B,badge,salon,room,toys);
   for(const seat of room.objects)if(seat.kind==='sofa'){
    spots.push({kind:'sit',label:'S’asseoir',x:seat.x-seat.s*.43,z:seat.z,lift:1.93,r:2.22,seat,garden:true})
   }
   npc=AmberCharles(T,B,salon,room,audio,fx);
   tables=AmberTables(T,B,salon,toys,npc,audio);
   drink=AmberTasse(T,B,camera);
   ui=AmberTapis(cash,tables,toys,npc,audio,{camera,close:leave,pay,detail:on=>focus=+on});
  }
  npc.reset();
 }
 function near(p){
  if(!active){
   if(p.indoor||p.y>2.65)return null;
   const r=p.x*sin(angle)+p.z*cos(angle),side=p.x*cos(angle)-p.z*sin(angle);
   return abs(side)<1.86&&r>=25.93&&r<=29.26?entry:null;
  }
  if(game||p.y>1.92)return null;
  let best=Infinity,spot=null;
  for(const s of spots){
   const dx=s.x-p.x,dz=s.z-p.z,dist=hypot(dx,dz);
   if(dist>s.r||s.kind==='exit'&&abs(dx)>1.65)continue;
   if(s.seat&&(!p.grounded||p.punch||p.slide||p.speed>10.9||Math.abs(dz)>1.59||dx*s.seat.s<-.31||p.y>s.seat.top+.09))continue;
   if((s.kind==='blackjack'||s.kind==='roulette')&&p.z< -3.225)continue;
   if((s.kind==='slots'||s.kind==='boxes')&&p.z<2.77)continue;
   const dot=dx*sin(p.face)+dz*cos(p.face),value=dist-.256*dot;
   if(value<best){best=value;spot=s}
  }
  if(spot&&spot.kind!=='exit'&&npc.reachable(p)&&npc.distance(p)<min(1.86,best+.16))return null;
  return spot;
 }
 function marker(p,enabled){
  const slot=enabled&&near(p);
  prompt=slot?{slot,label:slot.label,key:'club/'+slot.kind+(slot.seat?slot.seat.s:'')}:null;
  return !!slot;
 }
 function action(p){
  const s=near(p);
  if(!s)return false;
  if(!p.grounded||p.smash||p.dash)return true;
  if(s===entry||s.kind==='exit')return hooks.travel(!active);
  if(s.seat)return hooks.sit(p,s.seat);
  game=s.kind;mix=zoom=focus=0;ready=closing=false;hooks.start();
  npc.summon(game);
  ui.open(game);audio.fx('chip');return true;
 }
 function pay(){
  if(!payment)return;
  hooks.credit(payment);payment=0
 }
 function leave(){
  if(closing)return;
  pay();ui.hide();closing=true;audio.fx('back');
 }
 function tick(p,t,dt){
  if(closing){
   mix=max(0,mix-dt/.328);
   if(!mix){
    if(game==='cocoa')drink.show(0,0,0,0,0);
    game='';closing=false;npc.summon(null);tables.clear();
    document.body.classList.remove('casino-play');hooks.end()
   }
   return;
  }
  mix=min(1,mix+dt/.472);
  if(!ready&&npc.ready&&mix===1){ready=true;ui.ready()}
  if(ready)ui.tick(dt,t);
 }
 const here=new T.Vector3(),aim=new T.Vector3(),rot=new T.Quaternion(),home=new T.Vector3();
 let zoom=0;
 function frame(p,dt){
  if(!active)return;
  lighting(hooks.time(),cash.data,p);tables.cabinet(hooks.time(),dt);
  if(!game)return;
  const u=mix*mix*(3-2*mix);
  const close=game==='blackjack'||game==='roulette';
  zoom=damp(zoom,close&&focus?1:0,6.35,dt);
  const f=zoom;
  let lens=45;
  switch(game){
   case 'blackjack':
    here.set(-4.1,3.49+f*2.39,2.56-f*2.77);aim.set(-4.1,1.251,-1.85+f*.23);lens=46-5*f;break;
   case 'roulette':
    here.set(3.21,3.483+f*2.12,2.37-f*2.86);aim.set(3.18,1.273,-1.81+f*.24);lens=49-4*f;break;
   case 'slots':{
    // Sur un écran étroit, le levier avance vers l’objectif en fin de course.
    const cx=-5.54+.206*clamp((1.29-camera.aspect)/.33,0,1);
    here.set(cx,2.36,7.53);aim.set(cx,1.838,3.859);lens=46;break;
   }
   case 'boxes':
    here.set(5.7,2.51,6.24);aim.set(5.7,1.85,3.093);lens=42;break;
   default:here.set(.716,2.71,-3.28);aim.set(0,1.618,-6.73);lens=48;
  }
  lens=360/PI*Math.atan(Math.tan(lens*PI/360)*max(1,(close?1.26:game==='slots'?1.36:1.04)/camera.aspect));
  home.copy(camera.position);rot.copy(camera.quaternion);
  camera.position.copy(here);camera.lookAt(aim);
  camera.position.lerp(home,1-u);camera.quaternion.slerp(rot,1-u);
  camera.fov+=(lens-camera.fov)*u;
  if(game==='cocoa')drink.show(hooks.time(),dt,ui.servings,ui.holding,u);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 return {room,angle,set,marker,action,frame,tick,outside:flash,
  credit(n){if(game)payment+=n;else hooks.credit(n)},
  key(e,k){if(!closing)ui.key(e,k)},
  get active(){return active},get npc(){return npc},get busy(){return !!game},get prompt(){return prompt}};
}
