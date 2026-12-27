'use strict';
// Aiguillage entre le village, le bivouac et une seule arène chargée.
function AmberGrotte(T,scene,outside,plaza,camera,quest,cash,toys,fx,audio,hooks){
 const B=AmberTaillerie(T),outsideTick=AmberPassage(T,B,outside,plaza);
 const menus=AmberGrimoire(B,quest,cash,toys,audio);
 const look=new T.Vector3(),cameraHome=new T.Vector3(),viewHome=new T.Quaternion();
 const {PI,hypot,sin,cos,abs}=Math;
 let hall=null,duel=null,here='',prompt=null,lastDoor=-1,delay=.5,opening=0,returning=false;
 const entrance={x:0,z:-72.27,y:0,lift:2.223,kind:'cave'};
 let loot=null,report=null,spire=null,lostDoor=-1,askFor=-1;
 const exit={x:0,z:10.047,y:0,lift:2.385,kind:'village'};
 const chest={x:0,z:0,y:0,lift:1.62,kind:'chest'};
 function set(kind){
  prompt=null;here=kind;delay=.42;
  if(!kind)report=null;
  if(kind!=='camp'){lostDoor=-1;askFor=-1;quest.declineKey();spire?.cancelReturn()}
  if(duel){duel.remove();duel=null}
  if(hall){hall.root.visible=false;loot.hide()}
  if(kind==='duel'){
   const create=quest.data.fight.id===5?AmberDernierService:AmberDuel;
   duel=create(T,scene,camera,quest,audio,hooks,(won,id)=>{
    lastDoor=id;returning=won;lostDoor=won?-1:id;
    const d=quest.data;
    const complete=won&&id<5&&d.wins[id]===1&&quest.unlocked;
    report={name:AmberGardiens[id].name,line:id===5?(won?'returnSix':'returnSky'):!won?'returnLost':complete?'returnFive':
     duel.sim.f.damage===0?'returnPerfect':'returnWon'};
    hooks.travel(true,'camp');
   });
  }else if(kind==='camp'){
   hall??=AmberRefuge(T,B,scene,quest,fx,audio);
   chest.x=hall.chest.position.x;chest.z=hall.chest.position.z;
   loot??=AmberButin(T,B,hall,camera,quest,cash,toys,audio,hooks);
   spire??=AmberAscension(T,B,hall,quest,camera,audio,hooks);
   loot.sync();hall.refresh(true);spire.reset(lostDoor);askFor=lostDoor;lostDoor=-1;
   hall.root.visible=true;opening=returning?1.271:0;returning=false;
  }
 }
 function resume(){
  if(quest.data.fight)return hooks.travel(true,'duel');
  if(quest.data.prizes.length&&!here){returning=true;return hooks.travel(true,'camp')}
 }
 function near(p,slot,max){return hypot(slot.x-p.x,slot.z-p.z)<max}
 function nearby(p){
  if(here==='camp'&&spire.climbing)return spire.near(p);
  if(p.y>1.68||!p.grounded||p.dash||p.smash)return null;
  if(!p.indoor)return near(p,entrance,3.126)?entrance:null;
  if(here!=='camp')return null;
  if(near(p,exit,2.669))return exit;
  if(near(p,chest,2.196)&&quest.data.prizes.length&&!loot.opening)return chest;
  const raised=spire.near(p);if(raised)return raised;
  for(const d of hall.doors)if(d.trophy.visible&&near(p,d.plinth,1.817))return d.plinth;
  for(const d of hall.doors)if(near(p,d.slot,2.373)&&abs(p.x*cos(d.a)+p.z*sin(d.a))<1.956)return d.slot;
  return null;
 }
 function marker(p,enabled){
  prompt=null;
  if(here==='camp'&&loot.select(p,enabled))return true;
  if(!enabled)return false;
  if(duel){prompt=duel.prompt?.(p)||null;return !!prompt}
  const slot=nearby(p);if(!slot)return false;
  let label=slot===chest?'Coffre × '+quest.data.prizes.length:slot===entrance?'Refuge':slot===exit?'Village':'';
  if(slot.kind==='vault')label=quest.data.keys[5]?'Combattre':'Clé cosmique';
  if(slot.kind==='trophy')label='Trophée';
  if(!label){
   const door=hall.doors.find(d=>slot===d.slot);
   label=quest.data.keys[door.j]?'Combattre':'Clé '+AmberGardiens[door.j].gem;
  }
  prompt={slot,label,key:slot.kind+label};
  return true;
 }
 function engage(d){
  if(delay>0)return true;
  if(!quest.data.keys[d.j]){
   hooks.toast(d.j===5?'Clé cosmique  •  '+AmberGardiens[d.j].cost+' pièces chez Arthur':'Arthur vend la clé '+AmberGardiens[d.j].gem+' au camp.',2100);
   audio.fx('back');return true;
  }
  if(!quest.start(d.j)){hooks.toast(quest.error);return true}
  delay=2;audio.fx('seal',d.j);hooks.travel(true,'duel');return true;
 }
 function keep(p,repeat){
  if(here!=='camp')return false;
  const object=loot.nearest(p);
  if(!object)return loot.guard||loot.opening;
  if(!repeat&&cash.data.installed)loot.take(object,true);
  return true;
 }
 function action(p){
  if(menus.mode)return true;
  if(duel)return duel.use?.(p)??duel.skip();
  if(here==='camp'&&(spire.busy||spire.climbing&&!spire.near(p)))return true;
  if(here==='camp'){
   const v=loot.nearest(p);
   if(v){loot.take(v,false);return true}
   if(loot.opening&&near(p,chest,2.37))return true;
  }
  const slot=nearby(p);
  if(!slot)return false;
  if(slot===entrance){lastDoor=-1;return hooks.travel(true,'camp')}
  if(slot===exit)return hooks.travel(false,'camp');
  if(slot===chest){loot.release();return true}
  if(slot.kind==='trophy'){
   hooks.start();menus.trophy(slot.j,inspected);
   return true;
  }
  if(slot.kind==='vault'){
   if(!quest.data.keys[5])return engage(slot);
   if(delay<=0)spire.enter(p);
   return true;
  }
  return engage(hall.doors.find(d=>d.slot===slot));
 }
 function inspected(){
  hall.arthur.model.root.visible=true;hooks.end();
 }
 function exhibitCamera(p,dt){
  if(duel)return duel.camera(p,dt);
  if(here==='camp'&&(spire.busy||spire.climbing||spire.watching))return spire.view(p,dt);
  if(!hall||menus.mode!=='trophy')return false;
  const u=menus.age,door=hall.doors[menus.trophyId]||spire.cup,anchor=door.plinth;
  const ease=x=>{x=SnowMotion.clamp(x,0,1);return x*x*(3-2*x)};
  const blend=ease(u/.337),a=-door.a+.237*cos(u*.859);
  const radius=4.256*Math.max(1,.95/camera.aspect);
  cameraHome.copy(camera.position);viewHome.copy(camera.quaternion);
  camera.position.set(anchor.x+radius*sin(a),2.291,anchor.z+radius*cos(a));
  look.set(anchor.x,1.913,anchor.z);camera.lookAt(look);
  camera.position.lerp(cameraHome,1-blend);camera.quaternion.slerp(viewHome,1-blend);
  camera.fov+=(42-camera.fov)*blend;camera.updateProjectionMatrix();
  hall.arthur.model.root.visible=false;
  return true;
 }
 function pause(){
  if(!duel||menus.mode)return;
  duel.suspend?.();duel.save();menus.pause(duel.sim.f,hooks.unfreeze);hooks.freeze();
 }
 function tick(p,t,dt,allowed){
  if(menus.mode)menus.update(dt);
  if(!p.indoor){outsideTick(t);
   if(allowed&&p.z< -73.941&&abs(p.x)<1.552&&p.y<1.404){
    lastDoor=-1;hooks.travel(true,'camp');
   }
   return;
  }
  if(!here)return;
  if(duel){
   if(!menus.mode)duel.draw(p,t,dt,allowed);
   return;
  }
  if(menus.mode==='pause')return;
  delay-=dt;opening-=dt;
  loot.tick(p,t,dt);
  hall.tick(p,t,dt,menus,opening>0,allowed,hall.chestOpen,hall.chestColor);
  if(askFor>=0){
   if(!hooks.canInsure())return;
   const id=askFor;askFor=-1;
   const reply=accepted=>{
    if(!accepted){quest.declineKey();return}
    report={name:AmberGardiens[id].name,line:'returnInsured'};
    spire.insured();
   };
   if(hooks.insure(id,reply))return;
   reply(false)
  }
  spire.tick(t,dt,allowed&&!menus.mode&&delay<0&&!loot.opening,p);
  if(spire.busy||!allowed||delay>0||p.y>4.02)return;
  for(const d of hall.doors){
   if(d.open>.78&&quest.data.keys[d.j]&&p.x*sin(d.a)-p.z*cos(d.a)>10.724&&
     abs(p.x*cos(d.a)+p.z*sin(d.a))<1.232){engage(d);break}
  }
 }
 window.addEventListener('pagehide',()=>duel?.save());
 function greeting(){
  const result=report;report=null;
  if(!result&&quest.data.revealed&&!quest.data.wins[5]&&!quest.data.keys[5])return {line:'cosmicKey',name:AmberGardiens[5].name,price:AmberGardiens[5].cost};
  return result;
 }
 return {set,resume,greeting,action,keep,tick,marker,
  ladder:(p,i,x,z,dt)=>here==='camp'&&spire.control(p,i,x,z,dt),
  get climbing(){return here==='camp'&&spire.climbing},
  key:code=>askFor>=0|| (here==='camp'&&spire.busy?spire.key(code):menus.key(code)),openKeys:menus.ring,
  hands:(avatar,p,t,fp)=>{if(duel)duel.hands?.(avatar,p,t,fp);else if(here==='camp')spire.hands(avatar,p)},
  camera:exhibitCamera,get active(){return !!here},get duel(){return duel},get npc(){return hall?.arthur},
  get room(){return (duel||hall).room},get fog(){return (duel||hall).fog},
  get prompt(){return prompt},get menu(){return here==='camp'&&spire?.busy?'ascension':menus.mode},get camp(){return hall},
  get returning(){return lastDoor},get pause(){return menus.mode==='pause'},pauseDuel:pause};
}
