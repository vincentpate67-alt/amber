'use strict';
function AmberAffaires(T,scene,outside,plaza,renderer,avatar,audio,fx,stat,toys,cash,accounts,hooks){
 const {abs,sin,cos,hypot,min}=Math;
 const B=AmberBois(T),K=AmberQuartier(T,B,accounts);
 const screens=AmberMoniteurs(T,B,accounts,renderer);
 const sites={};
 for(const [name,angle] of [['villa',5.24],['bourse',1.02]]){
  const stock=name==='bourse',shell=AmberDemeure(T,B,K,outside,plaza,angle,stock);
  sites[name]={...shell,angle,stock,name}
 }
 let inside=null,prompt=null,terminal=null,station=null,paper=null,busy=false;
 function set(type){
  if(inside){inside.speech?.clear();inside.shell.visible=false}
  inside=sites[type]||null;prompt=null;
  if(!inside)return;
  if(!inside.shell){
   const shell=B.group(scene),room=SnowMotion.world(true,6.53);
   inside.shell=shell;inside.room=room;
   inside.decor=AmberAgences(T,B,K,shell,room,accounts,screens,toys,inside.stock);
   inside.npc=AmberPatron(T,B,shell,room,audio,fx,inside.stock);
   if(inside.stock)inside.speech=AmberParole(T,shell,hooks.camera,audio,{
    voice:'bourse',size:0,css:'#ef9d2b',rate:.031,hold:2.55
   })
  }
  inside.npc.reset();inside.decor.swim?.reset();inside.shell.visible=true;
 }
 function near(p){
  if(busy||p.smash||p.chair||p.dash||p.y>2.1)return null;
  if(!inside){
   if(p.indoor)return null;
   for(const site of Object.values(sites)){
    const a=site.angle,r=p.x*sin(a)+p.z*cos(a),offset=p.x*cos(a)-p.z*sin(a);
    if(abs(offset)<1.645&&r>26.171&&r<29.316)return site.entry
   }
   return null
  }
  let best=Infinity,spot=null;
  for(const s of inside.decor.spots){
   const dx=s.x-p.x,dz=s.z-p.z,dist=hypot(dx,dz);
   if(dist>s.r||s.kind==='exit'&&abs(dx)>1.65||s.kind==='terminal'&&p.z<s.z-.423)continue;
   if(s.seat&&(!p.grounded||p.punch||p.slide||p.speed>10.9||abs(dz)>1.59||dx*s.seat.s<-.31||p.y>s.seat.top+.09))continue;
   const dot=dx*sin(p.face)+dz*cos(p.face),value=dist-.26*dot;
   if(value<best){best=value;spot=s}
  }
  const npc=inside.npc;
  if(spot&&spot.kind!=='exit'&&npc.reachable(p)&&npc.distance(p)<min(1.877,best+.16))return null;
  return spot
 }
 function marker(p,enabled){
  const slot=enabled&&near(p);
  prompt=slot?{slot,label:slot.label,key:'business/'+slot.kind+slot.label+(slot.seat?.s||'')}:null;
  return !!slot;
 }
 function leave(){
  if(!busy)return;
  busy=false;hooks.end()
 }
 function action(p){
  const s=near(p);if(!s)return false;
  if(!p.grounded)return true;
  if(!inside)return hooks.travel(true,s===sites.villa.entry?'villa':'bourse');
  if(s.kind==='exit')return hooks.travel(false,inside.name);
  if(s.seat)return hooks.sit(p,s.seat);
  if(s.kind==='bell'){
   if(hooks.time()-lastRing>.71){
    inside.decor.ring(hooks.time());audio.fx('wallBell');inside.npc.greet();lastRing=hooks.time();
    inside.speech.say('ALERTE DÉCLENCHÉE');
    stat.count('bells')
   }
   return true
  }
  if(s.kind==='terminal'||s.kind==='paper'){
   if(s.kind==='paper')terminal=paper??=AmberGazette(accounts,screens,audio,leave);
   else terminal=station??=AmberTerminal(accounts,cash,toys,screens,audio,leave);
   busy=true;hooks.start();terminal.open(inside.stock,s.index);return true
  }
  return false
 }
 let lastRing=-5;
 function tick(p,t,dt,talking){
  if(inside){
   inside.decor.update(t,p);
   if(inside.speech?.active){
    if(busy||talking)inside.speech.clear();
    else inside.speech.tick(dt,inside.npc.headTop())
   }
   if(busy)terminal.tick(dt,t)
  }else if(!p.indoor)for(const site of Object.values(sites))site.tick(t,p);
 }
 return {set,sites,screens,marker,action,tick,key:(e,k)=>terminal.key(e,k),
  get kind(){return inside?.name},get active(){return !!inside},get room(){return inside.room},get npc(){return inside.npc},
  get busy(){return busy},get prompt(){return prompt},
  angle:(p,a,h,r)=>inside?.decor.swim?.angle(p,a,h,r)??a,
  swimming:p=>inside?.decor.swim?.inPool(p),
  before(p,input){inside?.decor.swim?.before(p,input)},
  pose(p,t,dt,fp,hands){inside?.decor.swim?.pose(p,t,dt,avatar,audio,fp,hands,stat)}};
}
