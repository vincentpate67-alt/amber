'use strict';
// Combat d’Alain. Les distances, les temps de chute et les trajectoires sont
// simulés au pas du jeu. Le rendu lit les mêmes surfaces que les collisions.
const AmberSorts=[
 {name:'Comète',color:0x50e7fc,css:'#59e8ff',cd:.78,charge:.759,range:62},
 {name:'Traversée',color:0xd08aff,css:'#d38fff',cd:1.28,charge:.2,range:11.85},
 {name:'Poing solaire',color:0xff9a41,css:'#ffab56',cd:7,charge:.5,recovery:.225,swing:.158,range:6.4,damage:102,counter:137}
];
// Sol triangulé du dessert. Les sommets, les faces et leur interpolation
// barycentrique sont communs au modèle 3D, aux pieds et aux attaques.
function AmberRosace(tile){
 const {cos,sin,PI,floor,min,max,hypot}=Math,spokes=30,rings=7,edge=13.77;
 const nodes=[],faces=[],bins=new Map(),layers=[];
 const trail=[[0,9.18],[2.748,8.48],[5.196,6.418],[6.073,3.512],[5.812,.285],[3.796,-2.826],[.185,-3.129]];
 const path=trail.map(([x,z],i)=>({x,z,h:0,rank:i+1}));
 function vertex(x,z,ring,id){
  const n=tile('table',x,z,0,1.53);
  n.meshIndex=nodes.length;n.ring=ring;n.order=id;n.center=!ring;
  const r=hypot(x,z);
  n.distance=r;n.theta=Math.atan2(x,z);
  n.lift=0;n.mark=0;
  // La crête de ganache rejoint la tête suivant la courbe des chevrons.
  for(const p of path){
   const d=hypot(x-p.x,z-p.z),rise=4.726*(p.rank-.623)/6.377;
   const amount=max(0,1-(d/5.38)**2);
   if(amount*amount*rise>n.lift){n.lift=amount*amount*rise;n.mark=p.rank}
  }
  if(!ring)n.lift=0;
  nodes.push(n);return n
 }
 const center=vertex(0,0,0,0);
 const key=(a,b)=>a*64+b;
 function face(a,b,c){
  const abx=b.x-a.x,abz=b.z-a.z,acx=c.x-a.x,acz=c.z-a.z,den=abx*acz-abz*acx;
  const triangle={a,b,c,acx,acz,abx,abz,inv:1/den,area:'table',x:(a.x+b.x+c.x)/3,z:(a.z+b.z+c.z)/3,h:0};
  faces.push(triangle);
  for(let i=floor(min(a.x,b.x,c.x)/2);i<=floor(max(a.x,b.x,c.x)/2);i++)
   for(let j=floor(min(a.z,b.z,c.z)/2);j<=floor(max(a.z,b.z,c.z)/2);j++){
    const id=key(i,j);if(!bins.has(id))bins.set(id,[]);
    bins.get(id).push(triangle)
   }
 }
 for(let r=1;r<=rings;r++){
  const layer=[];
  for(let i=0;i<spokes;i++){
   const k=i*7.163+r*3.822;
   const a=(i+(r%2)*.429+.108*cos(k))*PI*2/spokes;
   const range=r*edge/rings+(r===rings?0:.226*sin(1.379*k));
   layer.push(vertex(range*sin(a),range*cos(a),r,i))
  }
  const prev=layers.at(-1);
  for(let i=0;i<spokes;i++){
   const j=(i+1)%spokes;
   if(!prev)face(center,layer[i],layer[j]);
   else if(r%2){
    face(prev[i],layer[i],prev[j]);face(prev[j],layer[i],layer[j])
   }else{
    face(prev[i],layer[i],layer[j]);face(prev[i],layer[j],prev[j])
   }
  }
  layers.push(layer)
 }
 function sample(x,z){
  const bin=bins.get(key(floor(x/2),floor(z/2)));
  if(!bin)return null;
  for(let j=0;j<bin.length;j++){
   const t=bin[j],dx=x-t.a.x,dz=z-t.a.z;
   const u=(dx*t.acz-dz*t.acx)*t.inv;if(u<-.00001||u>1.00001)continue;
   const v=(dz*t.abx-dx*t.abz)*t.inv;if(v<-.00001||u+v>1.00001)continue;
   t.h=t.a.h*(1-u-v)+t.b.h*u+t.c.h*v;
   return t
  }
  return null
 }
 function indent(x,z,depth,life,radius=3.393){
  for(const t of nodes){
   const s=max(0,1-((x-t.x)**2+(z-t.z)**2)/(radius*radius));
   if(!s)continue;
   t.depth=max(t.depth,depth*s*s);t.burn=max(t.burn,life)
  }
 }
 return {nodes,faces,edge,path,rim:layers.at(-1),sample,indent}
}
function AmberTerrainService(){
 const {cos,sin,PI,hypot}=Math;
 const tiles=[],tablets=[];
 function tile(area,x,z,y,r,round=false){
  const t={id:tiles.length,area,x,z,y,r,h:y,round,cut:0,hole:false,raised:0,depth:0,burn:0,baseX:x,baseZ:z};
  tiles.push(t);return t
 }
 tile('prairie',0,0,0,20,true);
 // Les bandes sous le rayon quittent l’île une à une.
 for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++)if(Math.abs(x*z)!==4)
  tile('orbit',3.08*x,5+3.08*z,0,1.54);
 // Deux couronnes jouables. Chaque disque possède sa propre surface,
 // même sur les derniers rochers de la ceinture extérieure.
 // Au plus près du carré central, les bords restent séparés de 45 cm
 // même lorsque les deux orbites oscillent l'une vers l'autre.
 for(const [number,radius,rad,drift] of [[8,12.98,3.271,.071],[14,20.48,3.151,-.049]]){
  for(let i=0;i<number;i++){
   const a=i*PI*2/number;
   const t=tile('orbit',radius*sin(a),5+radius*cos(a),.418+.361*sin(3*a),rad,true);
   Object.assign(t,{a,radius,drift})
  }
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6,t=tile('circle',13.92*sin(a),13.92*cos(a),.475*sin(a*3),2.991,true);
  Object.assign(t,{index:i,a,radius:13.92,drift:.116});if(i%4===2){t.beacon=tablets.length;tablets.push(t)}
 }
 const dessert=AmberRosace(tile);
 const hedges=[-1,1].map(side=>Array.from({length:13},(_,i)=>({x:side*(4.867+.94*cos(i*.498)),z:5-i*1.244})));
 return {tiles,tablets,hedges,dessert}
}
function AmberService(checkpoint,signal,random=Math.random){
 const {abs,sin,cos,min,max,hypot,PI,atan2,exp}=Math,TAU=PI*2;
 const {clamp,angle}=SnowMotion,unit=n=>clamp(n,0,1),len=(p,o)=>hypot(o.x-p.x,o.z-p.z);
 const b=AmberGardiens[5],terrain=AmberTerrainService(),{tiles,tablets}=terrain;
 const room=SnowMotion.world(true,220),area=name=>tiles.filter(t=>t.area===name);
 const land={prairie:area('prairie'),orbit:area('orbit'),circle:area('circle'),table:area('table')};
 const f={id:5,hp:checkpoint.hp,life:checkpoint.life,time:checkpoint.time*.1,damage:checkpoint.damage,
  slammed:!!checkpoint.slammed,stage:'prairie',phase:0,age:0,movie:'',u:0,duration:0,
  x:0,y:0,z:-6,face:0,size:2.58,iframes:0,hurt:0,hitStop:0,slow:0,ending:null,
  last:0,selected:0,casting:0,hand:1,charge:0,flash:0,focus:false,
  cracks:0,falls:0,chase:0,deck:[],hazards:[],shots:[],rocks:[],beams:[],debris:[],
  head:false,guard:0,seals:0,tabletRound:0,reforge:0,returning:null,blink:null,chargeHit:0,
  ship:{x:0,y:0,z:0,vx:0,vy:0,boost:0,dash:0,dashCD:0,cd:0},tgt:null};
 const saved=checkpoint.service;
 if(saved)Object.assign(f,saved);
 f.cds=[...(saved?.cds||[0,0,0])];f.tablets=[...(saved?.tablets||[90,90,90])];
 // Le temps de prise au rebord décale le moteur, le plateau et le travelling ensemble.
 const boarding=1.104;
 const movies={pipe:4.34,lift:15.237,ring:8.76,join:9.19,flee:5.753,launch:5.658+boarding,turbo:13.681,lose:4.061,win:5.126};
 // Repère partagé entre la caméra, le personnage et le fragment qui le porte.
 function ascent(u){
  const k=smooth((u-2.407)/2.535),j=smooth((u-7.856)/4.504);
  return {bossY:k*(9.117+sin((u-4.836)*1.58)*.447)*(1-j),bossZ:-6-2.213*k-(orbitRadius-13.213)*j,
   size:2.697+9.103*j,lift:smooth((u-8.04)/3.741),jump:sin(PI*unit((u-11.191)/1.913))}
 }
 // Pendant les changements de plateau, le chef et son îlot suivent le
 // même pivot. L'angle courant est ramené à un tour avant la rotation.
 function regroup(u,circle){
  const k=smooth((u-1.568)/3.609),tilt=sin(PI*k);
  return {x:f.x*(1-k)+2.35*tilt,y:f.y*(1-k)+tilt*(circle?3.07:4.335),z:f.z*(1-k),
   size:f.size+((circle?9.82:6.15)-f.size)*k,face:angle(f.face)*(1-k)+k*TAU,k}
 }
 // Le nez est à −5,36. Collisions, anticipation, tir et dépassement
 // utilisent le même repère longitudinal au coeur de la carlingue.
 const ship=f.ship,plane=-2.9;
 // La fusée flotte au bord du plateau. Pendant le cabré, la caméra
 // accompagne le vaisseau et l'origine du rendu devient celle de la soute.
 const dock={x:0,z:-14.28,y:1.034,lift:6.594,kind:'rocket'};
 function canBoard(p){
  return f.stage==='launch'&&!f.movie&&!f.returning&&len(p,dock)<3.632&&p.y>-.6&&p.y<3.12
 }
 function takeoff(elapsed){
  const u=max(0,elapsed-boarding);
  const pitch=smooth((u-2.735)/1.99),frame=smooth((u-3.432)/2.017);
  const a=max(0,u-2.07),lift=(dock.y+8.236*a*a)/(1+.312*a*a);
  const z=dock.z-10.392*max(0,u-2.753)**2;
  return {u,pitch,frame,y:lift*(1-frame),z:z*(1-frame),floorY:-lift*frame,floorZ:-z*frame}
 }
 // Même emprise pour l’île du chef, sa couronne de protection et son sol.
 const podium={round:true,kind:'podium',x:0,z:0,h:0,r:4.173};
 const orbitRadius=30.25;
 const skull={kind:'skull',x:0,z:0,h:6.15};
 const {dessert}=terrain,steps=dessert.path;
 for(const o of steps)o.next=steps[o.rank]||skull;
 let initialized=false,pressed=-1,released=-1,delay=0,local=0,seq=0,previous='',nextRock=0,shieldTimer=0;
 let inputView={yaw:0,pitch:.19},keyCharge=0,parry=0,tip=0,guardCD=0,closeFor=0,sweepCD=0;
 const sound=(s,v=1)=>signal('sound',{s,v}),dirty=()=>signal('dirty');
 const choc=(cue,at)=>signal('sample',{cue,x:at?.x,z:at?.z});
 const burst=(x,y,z,c,n=18,k=4)=>signal('burst',{x,y,z,c,n,k});
 function toast(text){signal('hint',text)}
 function say(i){signal('say',i)}
 const ground={h:0,obj:null};
 // Les deux clôtures sont franchissables avec un saut. On réutilise
 // exactement les points du décor et on les retire avec la prairie.
 const prairieFloor=room.floor,prairieNear=room.near,none=[];
 for(const row of terrain.hedges)for(let i=1;i<row.length;i++){
  const a=row[i-1],b=row[i],dx=b.x-a.x,dz=b.z-a.z;
  room.add((a.x+b.x)*.5,(a.z+b.z)*.5,.087,hypot(dx,dz)*.5+.076,-.086,.864,atan2(dx,dz),false,'wood')
 }
 for(let i=0;i<56;i++){
  const a=i*TAU/56;
  if(i%3===0&&cos(a)<.81)room.add(17.716*sin(a),17.716*cos(a),.413,0,-.139,4.31,0,true,'wood')
 }
 room.near=(x,z)=>f.stage==='prairie'?prairieNear(x,z):none;
 function surface(x,z,r=.072,under=99){
  // Un changement de pente ne doit jamais faire sauter un test de sol.
  if(f.stage==='table'||f.stage==='launch')return dessert.sample(x,z);
  let top=null;
  for(const t of f.deck){
   if(t.hole||t.h>under||top&&top.h>=t.h)continue;
   if(t.round?hypot(x-t.x,z-t.z)>t.r+r:max(abs(x-t.x),abs(z-t.z))>t.r+r)continue;
   top=t
  }
  return top
 }
 room.floor=(x,z,h=99,r=.225)=>{
  if(f.stage==='prairie')return prairieFloor(x,z,h,r);
  const t=surface(x,z,r*.77,h),onHead=f.head&&h>=skull.h-.014&&hypot(x-f.x,z-f.z)<1.17+r;
  if((f.phase===1||f.phase===2)&&h>=podium.h-.02&&hypot(x-podium.x,z-podium.z)<podium.r+r*.77){
   ground.h=podium.h;ground.obj=podium;return ground
  }
  ground.h=onHead?skull.h:t?.h??-40;ground.obj=onHead?skull:t;return ground
 };
 room.orbit=(x,y,z,dx,dy,dz,maxD)=>{
  if(f.movie||f.stage==='flight')return maxD;
  // La caméra ne passe jamais sous le gazon en visant le ciel.
  if(dy<-.001&&y>.38)maxD=min(maxD,max(.445,(y-.38)/(-dy)));
  if(f.stage==='prairie')return room.cameraDistance(x,y,z,dx,dy,dz,maxD);
  for(let d=.7;d<maxD;d+=.28){
   const xx=x+d*dx,zz=z+d*dz,yy=y+d*dy;
   // Une épaule ou la corniche ne peut pas se glisser devant l'objectif.
   if(f.stage==='table'&&yy<skull.h+.134&&yy>-.044&&xx*xx+zz*zz<(yy>3.32?2.19:1.75)**2)return max(.63,d-.22);
   const t=surface(xx,zz,.126);
   if(t&&t.h+.12>y+d*dy&&t.h-2.95<y+d*dy)return max(.63,d-.22)
  }
  return maxD
 };
 function move(p,x,y,z,face=PI){
  Object.assign(p,{x,y,z,vx:0,vy:0,vz:0,face,goal:face,ground:y,grounded:true,idle:0,sit:0,walk:0,speed:0,
    punch:0,smash:false,slide:false,dash:0,dashCD:0,airDash:1,airJump:1,wall:0,low:0,flipTime:0,
    coyote:.12,land:0,bounce:0,airtime:0,jumpQ:0,object:null,anim:'idle'});
 }
 function interrupt(){
  pressed=released=-1;keyCharge=0;f.charge=f.casting=0;signal('cancel')
 }
 function clearArea(coast=false){
  f.hazards.length=f.shots.length=0;f.lock=f.threat=null;
  if(!coast)f.beams.length=f.rocks.length=f.debris.length=0;
  parry=tip=guardCD=closeFor=sweepCD=0;f.returning=f.blink=null;f.dive=false;f.solar=f.recoil=f.chargeHit=f.reforge=0;f.tgt=f.jumpTo=null;f.hitStop=0;f.flash=0;f.focus=false;f.attack='';f.action=0;f.rescue=0;interrupt()
 }
 function film(name){
  clearArea(name==='turbo'||name==='win'||(name==='lose'&&f.stage==='flight'));f.movie=name;f.u=0;f.duration=movies[name];f.impact=false;
  signal('film',name)
 }
 function relief(t){
  if(!f.head)return 0;
  return t.lift*smooth((f.stairTime-(t.mark-1)*.142)/1.124)
 }
 function setBeacons(round){
  f.tabletRound=round;
  for(const a of land.circle)delete a.beacon;
  for(let i=0;i<3;i++){
   const a=land.circle[i*4+(round?0:2)];
   tablets[i]=a;a.beacon=i
  }
  f.tgt=f.jumpTo=null
 }
 function enter(stage,p,resume=false){
  clearArea();
  f.stage=stage;f.movie='';f.u=f.age=0;f.iframes=1.167;delay=1.319;local=2.78;seq=0;previous='';nextRock=.6;
  f.phase=({prairie:0,orbit:1,circle:2,table:3,launch:4,flight:4,turbo:4})[stage];
  f.deck=land[stage]||(stage==='launch'?land.table:[]);
  f.x=0;f.y=0;f.z=stage==='prairie'?-6:stage==='orbit'?5-orbitRadius:stage==='flight'?-90:0;f.face=0;
  f.size=[2.695,11.8,9.82,6.15,4.2][f.phase];
  f.head=stage==='table'&&f.hp<=84;
  f.solar=resume&&stage==='table'&&!f.head&&!f.cds[2]?clamp(saved?.solar||0,0,AmberSorts[2].charge):0;
  if(f.solar){f.selected=2;f.charge=1-f.solar/AmberSorts[2].charge}
  f.stairTime=f.head?4:0;f.bounce=0;f.counter=f.shieldBreak=f.caution=f.capture=0;
  Object.assign(podium,{x:f.x,h:-.064,z:f.z,r:f.phase===2?4.412:4.173});
  if(stage!=='orbit'){f.guard=0;f.seals=0}
  if(stage==='circle'){
   setBeacons(f.tabletRound||f.hp<621?1:0);
   if(!f.tablets.some(Boolean)&&f.selected===1)f.selected=0
  }
  if(stage==='orbit'){
   f.seals=max(f.seals,f.hp<930?2:f.hp<1060?1:0);
   if(!f.seals&&f.hp===1060||f.seals===1&&f.hp===930)f.guard=1;
  }
  if(!resume){f.selected=clamp(f.phase-1,0,2);f.cds.fill(0)}
  if(stage==='table'){
   for(const t of land.table){
    t.h=relief(t);t.hole=false;
   }
   const d=hypot(f.solarX,f.solarZ);
   if(f.solar&&d>=1.74&&d<=13.62){
    const x=f.solarX,z=f.solarZ;
    move(p,x,surface(x,z).h,z,atan2(-x,-z))
   }else move(p,0,surface(0,9.18).h,9.18);
  }else if(stage==='launch'){
   f.head=false;
   for(const t of land.table){t.h=0;t.hole=false}
   move(p,0,0,resume&&saved?.movie==='launch'?dock.z+2.663:7.37);
  }else move(p,0,0,stage==='circle'?13.92:stage==='orbit'?6.1:stage==='prairie'?7.54:0);
  signal('enter',stage);dirty();
  if(stage==='turbo')film('turbo')
  else if(!resume&&stage!=='prairie')signal('save')
 }
 function start(p){
  if(initialized)return;
  initialized=true;
  const stage=f.stage;
  if(!saved){enter('prairie',p);film('pipe')}
  else{
   enter(stage,p,true);
   if(saved.movie==='lift')move(p,0,0,-.303);
   if(saved.movie)film(saved.movie)
  }
 }
 function endFilm(p){
  const stage={pipe:'prairie',lift:'orbit',ring:'circle',join:'table',flee:'launch',launch:'flight'}[f.movie];
  if(stage){

   enter(stage,p);
  }else if(f.movie==='turbo'){
   film('win');signal('finish',true)
  }else if(['win','lose'].includes(f.movie))signal('exit')
 }
 function skip(){
  if(!initialized)return true;
  if(!f.movie)return false;
  if(f.u>.335&&f.movie!=='win'&&f.movie!=='lose')f.u=f.duration;
  return true
 }
 function use(p){
  if(f.movie)return skip();
  if(canBoard(p)){film('launch');return true}
  return false
 }
 function loss(){
  f.ending=false;film('lose');signal('finish',false)
 }
 function hurt(p,dx=0,dz=0,lift=2.82,fall=false){
  if(f.movie||f.returning||f.blink||!fall&&f.iframes>0)return false;
  if(!fall&&p.dash>.012){
   // La fin du dash doit laisser le temps de sortir du faisceau.
   f.iframes=.272;sound('parry');burst(p.x,p.y+.95,p.z,0x71ffff,16,4);
   signal('evade');return true
  }
  if(fall&&f.rescue>0)return false;
  f.life--;f.damage++;f.iframes=2.055;f.hurt=.48;f.hitStop=.043;
  burst(p.x,p.y+.79,p.z,0xff5569);signal('hurt');sound('ouch');signal('shake',.54);
  if(!f.life){loss();return true}
  if(!fall){
   p.vx+=dx;p.vz+=dz;p.vy=max(lift,p.vy);p.grounded=false;p.smash=false;p.dash=0;
   f.rescue=1.63;
  }
  dirty();return true
 }
 // La remontée suit le point d'atterrissage, y compris si l'île tourne.
 function rescue(p,reflection=false){
  const good=f.deck.filter(t=>!t.hole&&!t.cut&&!t.center&&(t.area!=='table'||t.ring>1&&t.ring<7)&&!f.hazards.some(o=>['ember','spike','meteor'].includes(o.kind)&&len(t,o)<o.r+1));
  const nearest=good.sort((a,b)=>len(a,p)-len(b,p))[0]||f.deck.find(t=>!t.hole&&!t.cut);
  if(reflection){
   f.bounce=.79;sound('block');signal('shake',.22);hint('À distance !',1.14)
  }else if(f.stage!=='launch'){
   f.falls++;hurt(p,0,0,0,true)
  }
  if(f.movie)return;
  interrupt();f.solar=f.recoil=0;if(!reflection)sound('abyss');
  p.grounded=false;p.dash=0;p.smash=false;p.airtime=0;p.vx=p.vy=p.vz=0;p.flipTime=0;
  f.returning={t:nearest,x:p.x,y:p.y,z:p.z,u:0,reflection};
  f.iframes=2.44;f.rescue=0;burst(p.x,p.y+.67,p.z,0x88ffff,32,5);dirty()
 }
 const smooth=x=>unit(x)**2*(3-2*unit(x));
 function returnToLand(p,dt){
  const q=f.returning;
  q.u=unit(q.u+dt/(q.reflection?.749:1.125));
  const t=q.t,n=q.reflection?smooth(q.u):smooth((q.u-.234)/.766);
  p.x=q.x+(t.x-q.x)*n;p.z=q.z+(t.z-q.z)*n;
  p.y=q.y+(t.h-q.y)*smooth(q.u/.717)+3.36*sin(PI*q.u)**2;
  if(!q.chime&&q.u>.32){sound('starWing');q.chime=true}
  if(q.u<1)return;
  move(p,t.x,t.h,t.z,atan2(f.x-t.x,f.z-t.z));p.object=t;p.land=.69;
  f.returning=null;f.iframes=1.46;
  burst(p.x,p.y+.104,p.z,0xa7fbff,32,6);sound('lootLand',0)
 }
 function choose(j){
  if(!initialized||f.movie||f.returning||f.blink||f.solar||f.recoil||f.phase<1||f.phase>=4||j<0||j>2)return false;
  if(j>=f.phase){signal('locked',j);return false}
  if(f.selected!==j){f.selected=j;f.charge=0;keyCharge=0;sound('ui');signal('select',j)}
  return true
 }
 function press(j){
  if(f.solar||f.recoil)return;
  if(j===2&&f.cds[j]>.001){signal('locked',j);return}
  if(!choose(j))return;
  released=-1;keyCharge=0;
  if(j===2){
   pressed=-1;
   if(f.head){hint('2 puis Ctrl sur le crâne');return}
   // Un seul geste engagé, de l'appel du bras jusqu'au retour en garde.
   interrupt();parry=0;f.solar=AmberSorts[j].charge;dirty()
  }else pressed=j
 }
 function release(j){if(j===pressed){pressed=-1;released=j}}
 function target(p,j=f.selected){
  if(f.stage==='circle'&&f.tablets.some(n=>n>0)){
   let closest,dist=1000,best=Infinity;
   for(const t of tablets)if(f.tablets[t.beacon]>0){
    const d=len(t,p);
    // Sur une ligne médiane, le léger balancement des îles ne doit pas
    // faire tourner la caméra alternativement à gauche et à droite.
    const facing=cos(inputView.yaw-atan2(t.x-p.x,p.z-t.z));
    const intent=inputView.orbit||inputView.touch?0:3.26*facing;
    const priority=d-(t.beacon===f.tgt?.i?1.086:0)-intent-(d<=AmberSorts[1].range?10:0);
    if(priority<best){best=priority;dist=d;closest=t}
   }
   return {x:closest.x,z:closest.z,y:closest.h+1.52,i:closest.beacon,d:dist}
  }
  return {x:f.x,z:f.z,y:f.y+f.size*(f.head?.88:.552),i:-1,d:len(p,f)}
 }
 function hint(text,span=1.48){
  if(tip>0)return;
  tip=span;toast(text)
 }
 function crackShield(p,o){
  signal('renvoi');f.guard=0;f.seals++;f.shieldBreak=.857;f.flash=.418;delay=max(delay,1.31);f.iframes=max(f.iframes,.664);
  choc('break',o);burst(o.x,o.y,o.z,0xffd385,75,8);
  signal('shake',.469);say(1);dirty()
 }
 function damage(o,p){
  const {type:j,power:k,i}=o;
  if(i>=0){
   if(f.tablets[i]<=0)return;
   // Une tablette n'est pas une partie de la vie d'Alain.
   // Le choc de Traversée la brise, Comète peut l'ébrécher de loin.
   const chip=min(f.tablets[i],j===1?90:Math.round(3+6*k));
   f.tablets[i]-=chip;
   signal('damage',{...o,value:chip});
   if(f.tablets[i]>0){
    burst(o.x,o.y,o.z,0xffcb72,9,3.54);choc('spike',o);dirty();return
   }
   burst(o.x,o.y,o.z,0xffbd3d,56,7);signal('shake',.437);choc('break',o);choc('fault',o);
   f.hazards=f.hazards.filter(h=>h.from!==i);
   const t=tablets[i];
   bind(hazard('foil',t.x,t.h,t.z,0,1.128,{turn:atan2(t.x,t.z)}),t);
   f.hitStop=.071;f.capture=.74;
   if(f.tablets.every(v=>v===0)){
    f.selected=0;f.shieldBreak=.857;signal('select',0);interrupt();sound('opened');toast('Garde brisée ! Vise Alain avec 1')
   }
   dirty();return
  }
  if(f.head){hint('Monte et écrase son crâne avec Ctrl');sound('block');return}
  if(f.phase===2&&f.tablets.some(Boolean)){sound('block');return}
  if(f.guard){
   if(o.returned)crackShield(p,o);
   else{burst(o.x,o.y,o.z,0xf5c969,10,3);sound('block');hint('Renvoie une praline au poing !');return}
  }
  // À la table, un contre vaut plus qu'un poing lancé à l'aveugle.
  const hit=o.value||Math.round([11+21*k,21,AmberSorts[2].damage][j]*(f.phase===3&&j!==2?.34:1));
  const floor=[0,[1060,930,800][f.seals],f.tabletRound?442:621,84][f.phase],value=min(hit,max(0,f.hp-floor));
  f.hp-=value;f.flash=.207;f.hitStop=max(f.hitStop,j===2?.069:.022);
  burst(o.x,o.y,o.z,AmberSorts[j].color,j===2?43:19,5);
  const solar=j===2&&!o.hand;
  choc(solar?'solarHit':o.hand?'direct':o.returned?'shower':'spark',o);
  signal('shake',solar?.59:.11+k*.122);
  signal('damage',{...o,value});dirty();
  if(f.hp===floor){
   if(f.phase===1&&floor>800){
    f.guard=1;guardCD=.26;tip=0;delay=max(2.04,delay);
    sound('sparkLock');say(3);hint('Poing sur une praline • Clic gauche ou E',2.45)
   }else if(f.phase===1)film('ring');
   else if(f.phase===2&&!f.tabletRound){
    setBeacons(1);f.tablets.fill(90);f.reforge=1.338;
    f.selected=1;interrupt();signal('select',1);f.iframes=max(f.iframes,1.276);
    f.hazards=f.hazards.filter(h=>h.kind==='ember'||h.kind==='foil');
    f.shots.length=0;delay=1.509;local=2.118;
    sound('phaseUp');say(2);toast('Deuxième couronne  •  Les tablettes alimentent le bouclier');dirty()
   }else if(f.phase===2)film('join');
   else{
    f.head=true;f.stairTime=0;f.solar=0;interrupt();f.selected=1;signal('select',1);
    for(const t of f.deck){t.cut=t.burn=t.depth=t.raised=0}
    f.hazards.length=0;f.shots.length=0;delay=4.2;f.iframes=2.35;sound('phaseUp');say(4);
    toast('2 pour bondir sur le crâne  •  Ctrl en l’air')
   }
  }
 }
 // L'or attire Traversée uniquement à la fin d'un saut, à portée de
 // la tablette. Entre les trois cibles on garde les contrôles de plateforme.
 function landing(p){
  if(f.phase===3){
   const d=len(p,f);
   if(f.head)return d<=AmberSorts[1].range?skull:null;
   // Au contact, contourner l’épaule. Sinon rejoindre le chef de face.
   const a=atan2(p.x-f.x,p.z-f.z)+(d<4.1?1.657:0);
   const x=f.x+sin(a)*2.437,z=f.z+cos(a)*2.437;
   return {x,z,h:surface(x,z)?.h??0}
  }
  if(f.phase===2&&f.tablets.some(Boolean)){
   const goal=target(p,1);
   return goal.d<=AmberSorts[1].range?tablets[goal.i]:null
  }
  let to=null,best=-Infinity;
  for(const a of f.deck){
   const d=len(a,p);
   if(a.hole||a.cut||a.center||d>AmberSorts[1].range||d<2.86||p.object===a)continue;
   const cosine=cos(angle(atan2(a.x-p.x,p.z-a.z)-inputView.yaw));
   const score=cosine*3-abs(d-7.4)*.24;
   if(score>best){best=score;to=a}
  }
  return to
 }
 function jumpSpell(p){
  const to=landing(p);
  if(!to){hint(f.phase===2?'Saute vers une tablette dorée':'Rapproche-toi du chef');return false}
  f.blink={t:to,x:p.x,y:p.y,z:p.z,u:0};p.dash=0;p.smash=false;p.grounded=false;p.vy=0;
  p.goal=p.face=atan2(to.x-p.x,to.z-p.z);
  sound('reversal');burst(p.x,p.y+.79,p.z,0xebadff,28,5);
  return true
 }
 function blink(p,dt){
  const q=f.blink,t=q.t;
  q.u=min(1,q.u+dt/(t===skull?.694:.489));
  const k=smooth(q.u);
  p.x=q.x+(t.x-q.x)*k;p.z=q.z+(t.z-q.z)*k;
  if(t===skull){
   // La poussée verticale précède le virage vers la tête, y compris au contact.
   const d=hypot(q.x,q.z),a=atan2(q.x,q.z);
   const open=1-smooth((q.u-.46)/.54);
   const ramp=(d+(max(2.83,d*.362)-d)*smooth(q.u/.594))*open;
   p.x=sin(a)*ramp;p.z=cos(a)*ramp;
   p.y=q.y+(t.h+1.82-q.y)*smooth(q.u/.882)+1.426*sin(q.u*PI)
  }else p.y=q.y+(t.h-q.y)*k+1.977*sin(q.u*PI);
  if(q.u<1)return;
  f.blink=null;f.iframes=max(f.iframes,.386);f.casting=.256;
  if(t===skull){
   move(p,t.x,t.h+1.82,t.z,p.face);
   f.dive=!!q.dive;p.ground=t.h;p.vy=2.8;p.grounded=false;p.coyote=0;
   sound('reversal');toast('Ctrl  •  Maintenant !');return
  }
  move(p,t.x,t.h,t.z,atan2(f.x-t.x,f.z-t.z));p.object=t;p.land=.67;
  burst(p.x,p.y+.21,p.z,0xc389ff,38,7);sound('slam');signal('shake',.208);
  hazard('shock',p.x,p.y+.038,p.z,0,.389,{r:3.37});
  for(const h of f.hazards)if((h.kind==='shard'||h.kind==='spike')&&len(p,h)<3.15)h.age=h.life;
  const i=t.beacon??-1;
  if(i>=0&&f.tablets[i])damage({i,type:1,power:1,x:t.x,y:t.h+1.44,z:t.z},p);
  else if(f.phase===3&&!f.head&&len(p,f)<4.4)damage({i:-1,type:1,power:1,x:f.x,y:f.y+1.944,z:f.z},p)
 }

 function reflect(h,p,charged=false){
  if(h.hit||h.age<0||h.age>=h.life)return;
  h.hit=true;h.age=h.life;
  const d=len(f,h),v=f.phase===1?52:34;
  f.shots.push({type:0,returned:true,value:charged?v+14:v,i:-1,power:1,hit:true,
   sx:h.x,sy:h.y,sz:h.z,x:h.x,y:h.y,z:h.z,tx:f.x,ty:f.y+f.size*.58,tz:f.z,
   time:clamp(d/39,.137,.871),age:0});
  f.counter=.524;f.hitStop=.052;f.iframes=max(f.iframes,.347);
  choc('rebound',h);signal('shake',.214)
 }
 function breakSpikes(p,r){
  let n=0;
  for(const h of f.hazards)if(h.kind==='spike'&&h.age>=-.21&&h.age<h.life&&len(h,p)<r&&abs(p.y-h.y)<3.32){
   burst(h.x,h.y+1.09,h.z,0xae5943,27,6);h.age=h.life;n++
  }
  if(n){choc('break');signal('shake',.256);f.hitStop=.037}
 }
 function melee(p){
  parry=p.power>.53?.33:.215;
  breakSpikes(p,2.351+p.power*.793);
  if(f.phase===3&&!f.head&&len(p,f)<2.78+p.power*.625&&p.y<5.41)
   damage({i:-1,type:2,hand:true,value:6+Math.round(8*p.power),power:p.power,x:p.x*.574,y:p.y+1.02,z:p.z*.574},p)
 }
 // La dernière fraction du geste est la projection du gant. Elle est
 // déjà incluse dans la demi-seconde, même à portée maximale.
 function solarArc(p,q=unit(1-f.solar/AmberSorts[2].swing)){
  const a=atan2(f.x-p.x,f.z-p.z),d=len(p,f);
  const reach=d<=AmberSorts[2].range?max(.68,d-1.12):AmberSorts[2].range;
  const r=.58+(reach-.58)*q,y=p.y+1.04;
  return {x:p.x+r*sin(a),y:y+1.28*q,z:p.z+r*cos(a),
   sx:p.x+.58*sin(a),sy:y,sz:p.z+.58*cos(a),a,q}
 }
 function cast(p,j,power){
  const s=AmberSorts[j],t=target(p,j);
  if(f.cds[j]>.001){signal('locked',j);return}
  if(f.head&&j!==1){hint('Charge au sol sur le crâne');return}
  if(j===1&&!jumpSpell(p))return;
  if(j===2&&t.d>s.range)hint('Poing trop loin  •  Utilise 2 pour te rapprocher');
  f.cds[j]=s.cd;f.casting=j===2?0:.415;f.launchPower=power;f.last=j+1;f.hand=1-f.hand;
  if(j===1){signal('cast',1);dirty();return}
  const facing=atan2(t.x-p.x,p.z-t.z),view=inputView.yaw;
  const assist=j===2||f.focus||abs(angle(view-facing))<(t.i>=0?.859:.596)||t.d<2.21;
  const a=assist?facing:view;
  p.face=p.goal=PI-a;
  const x=p.x+.431*sin(a),y=p.y+1.09,z=p.z-.431*cos(a);
  const reach=assist?min(t.d,s.range):s.range,tx=p.x+reach*sin(a),tz=p.z-reach*cos(a);
  const hit=assist&&t.d<=s.range;
  const o={type:j,power,x,y,z,sx:x,sy:y,sz:z,tx,tz,ty:hit?t.y:y+clamp(-inputView.pitch*reach,-2,7),
    i:t.i,age:0,time:clamp(reach/(34+power*14),.12,.91),hit};
  if(j===2){
   // La portée, la collision et le dernier point de la traînée sont identiques.
   const end=solarArc(p,1);
   o.x=end.x;o.y=end.y;o.z=end.z;
   f.chargeHit=.593;f.recoil=s.recovery;
   breakSpikes(p,4);
   const seal=f.hazards.find(h=>h.kind==='press'&&!h.broken&&h.age>=-.585&&h.age<0);
   if(seal&&hit&&len(p,seal)<seal.r+.682){
    // Briser le moule avant que son onde de choc ne parte.
    seal.broken=true;seal.start=seal.age;seal.life=seal.age+.972;
    f.counter=.584;f.hitStop=.083;f.iframes=max(f.iframes,.54);
    o.value=s.counter;
    burst(seal.x,seal.y+2.538,seal.z,0xffcb71,46,8);
    choc('break',seal);signal('shake',.411)
   }
   // Le poing solaire repousse les projectiles qui sont déjà au contact.
   let parry=false;
   f.hazards=f.hazards.filter(h=>{
    if((h.kind==='shard'||h.kind==='spike')&&h.age>=0&&len(h,p)<3.54){
     burst(h.x,h.y+.63,h.z,0xffbb60,14,4);parry=true;return false
    }
    return true
   });
   if(parry)choc('spike');
   signal('cast',2);
   if(hit)damage(o,p);
   else{burst(o.x,o.y,o.z,s.color,12,3);choc('solarMiss')}
   dirty();return
  }
  f.shots.push(o);choc('comet');signal('cast',j);burst(x,y,z,s.color,9,2.3);dirty()
 }
 function event(k,p){
  if(f.movie||!f.phase||f.phase===4||f.solar||f.recoil)return;
  if(k==='hit'){f.casting=0;melee(p)}
  if(k!=='slam')return;
  breakSpikes(p,2.973);
  f.slammed=true;
  if(f.stage==='table'&&f.head&&p.object===skull){
   f.hp=1;f.head=false;signal('shake',.95);choc('blast');burst(0,6.18,0,0xffff94,110,8);
   film('flee')
  }
 }

 // Les attaques sont télégraphiées par la géométrie réellement dangereuse.
 function hazard(kind,x,y,z,warn,life,data={}){
  const h={kind,x,y,z,age:-warn,warn,life,r:1,hit:false,...data};
  f.hazards.push(h);return h
 }
 function bind(h,t){
  if(t){h.anchor=t;h.ox=h.x-t.x;h.oz=h.z-t.z}
  return h
 }
 function ember(x,z,r,life,meteor=false){
  const t=surface(x,z);
  if(!t||t.hole||t.cut)return;
  if(f.hazards.some(h=>h.kind==='ember'&&len(h,{x,z})<r*.86))return;
  bind(hazard('ember',x,t.h+.039,z,0,life,{r,meteor}),t);
  if(t.area==='table')dessert.indent(x,z,meteor?.537:.223,life);
  else{t.depth=max(t.depth,meteor?.51:.148);t.burn=max(t.burn,life)}
 }
 function rain(p,spike){
  const angle0=random()*TAU,count=spike?6:f.phase===2?3:4;
  for(let j=0;j<count;j++){
   const a=angle0+2.437*j,r=j?1.64+1.437*(j%4):0;
   let x=p.x+sin(a)*r,z=p.z+cos(a)*r;
   let t=surface(x,z);
   if(!t||f.phase===2&&j){
    t=f.deck.filter(v=>!v.hole&&!v.cut).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[f.phase===2&&j?min(j,2):0];
    x=t.x;z=t.z
   }
   if(f.hazards.some(h=>(h.kind==='meteor'||h.kind==='spike')&&len(h,{x,z})<1.46))continue;
   bind(hazard(spike?'spike':'meteor',x,t.h,z,.988+j*.173,spike?7.46:.441,{r:spike?.99:f.phase===2?1.81:2.24,variant:j%3}),t)
  }
  sound('counterWind');sound('ironFall')
 }
 function aimLine(p,cut=false){
  if(cut){
   const along=random()<.5,t=surface(p.x,p.z);
   if(!t||t.round){f.attack='eyes';aimLine(p);return}
   const part=f.deck.filter(v=>!v.round&&(along?v.x===t.x:v.z===t.z));
   const h=hazard('slice',t.x,0,t.z,1.336,.916,{along,part,r:1.55});
   // Chaque bloc s’effondre juste après le passage des pupilles sur lui.
   for(const v of part){
    const u=((along?v.z-5:v.x)+8)/16;
    v.cut=3.12+h.warn+.14+h.life*u
   }
   h.start={x:along?t.x:-8,z:along?-3:t.z};
   h.end={x:along?t.x:8,z:along?13:t.z}
  }else{
   hazard('eyes',p.x,p.y,p.z,.991,f.phase===3?2.466:1.866,{r:.868,hot:0})
  }
  say(2);sound('counterWind')
 }
 // Les pralines peuvent toutes être contrées, même celles des balises.
 function salvo(p){
  bullet(f,p,-1,.133,5);
  choc('salvo')
 }
 function quake(p,radial){
  const a=atan2(p.x-f.x,p.z-f.z);
  for(let j=0;j<(radial?1:3);j++){
   const theta=a+[0,1.81,-1.81][j];
   hazard('wave',f.x,0,f.z,1.096+j*.623,2.4,{r:.02,a:theta,radial});
  }
  sound('ironFall')
 }
 function bullet(src,p,from=-1,offset=0,count=1){
  const a=atan2(p.x-src.x,p.z-src.z),speed=from>=0?9.42:13.9;
  for(let i=0;i<count;i++){
   const k=a+(i-(count-1)*.5)*offset;
   const h=hazard('shard',src.x,(src.h||0)+1.053,src.z,.497+abs(i-(count-1)*.5)*.069,4.212,
     {vx:sin(k)*speed,vz:cos(k)*speed,from,r:from>=0?.394:.563,praline:from<0,shot:i});
   h.base=src.h||0;h.travel=max(.31,len(src,p)/speed);
   h.sy=from>=0?h.base+1.27:f.y+f.size*.541;h.y=h.sy;
   h.ey=(surface(p.x,p.z)?.h||0)+.923;
  }
 }
 function spiral(p){
  const a=atan2(p.x-f.x,p.z-f.z),n=f.phase===3?16:21;
  for(let j=0;j<n;j++){
   const k=a+TAU*j/n;
   hazard('shard',f.x+.993*sin(k),.82,f.z+.993*cos(k),1.37,2.14,{vx:sin(k)*8.321,vz:cos(k)*8.321,r:.396})
  }
  sound('reversal')
 }
 function fissure(p){
  // L'impact creuse une cuvette temporaire. Pas de dalle supprimée
  // sous les pieds, y compris si l'onde et la frappe se superposent.
  const a=atan2(p.x,p.z)+.366*Math.sign(p.vx*cos(f.face)-p.vz*sin(f.face)||1);
  const r=clamp(len(p,f)+.327,3.8,11.44),x=r*sin(a),z=r*cos(a);
  hazard('fault',x,surface(x,z)?.h??0,z,1.479,1.217,{r:2.096});
  sound('crack')
 }
 // Le rouleau balaie un arc. Au large il suit la couronne, au corps
 // à corps il sanctionne le camping. L'angle de départ est verrouillé au signal.
 function rollingPin(p){
  const outer=f.phase===2,dir=random()<.5?1:-1,start=atan2(p.x,p.z)-dir*(outer?.527:.997);
  const reach=outer?17.38:6.62;
  hazard('roller',0,0,0,outer?.976:.831,outer?2.176:1.142,{
   inner:outer?9.53:1.338,r:reach,start,a:start,arc:dir*(outer?2.747:3.817),outer,dir
  });
  sound('crank');sound('counterWind')
 }
 // Le sceau se verrouille sur un point. Une fois le bras levé, le
 // pâtissier ne peut plus corriger sa visée si Amber se décale.
 function pressMould(p){
  const a=atan2(p.x,p.z),r=clamp(len(f,p),2.68,5.25);
  const x=sin(a)*r,z=cos(a)*r;
  hazard('press',x,surface(x,z)?.h??0,z,1.385,1.218,{a,r:1.757,broken:false});
  sound('counterWind');choc('rumble')
 }
 function attack(p){
  const pool=f.stage==='orbit'?['toss','cut','rain','spikes','eyes']:f.stage==='circle'?['roller','spiral','eyes','rain','toss','pulse']:
    f.head?['toss','rain']:['wave','eyes','spiral','pulse','spikes','rain'];
  const list=pool.filter(x=>x!==previous&&(!f.guard||x!=='toss'));
  let move=seq?list[Math.floor(random()*list.length)]:f.guard?'cut':pool[0];
  if(f.phase===3&&!f.head&&seq&&sweepCD<=0&&closeFor>1.678&&previous!=='roller'){
   move='roller';sweepCD=5.21;closeFor=0
  }
  if(f.phase===3&&!f.head&&seq%4===2&&len(p,f)<6.649){
   move='press';sweepCD=3.276;closeFor=0
  }
  if(f.phase===2&&seq&&seq%4===0&&previous!=='roller')move='roller';
  if(f.phase===1&&seq%4===2&&previous!=='spikes')move='spikes';
  if(f.guard&&move==='eyes')move='spikes';
  previous=move;seq++;f.attack=move;f.action=0;
  if(move==='rain'||move==='spikes')rain(p,move==='spikes');
  if(move==='cut'||move==='eyes')aimLine(p,move==='cut');
  if(move==='wave'||move==='pulse')quake(p,move==='pulse');
  if(move==='spiral')spiral(p);
  if(move==='toss')salvo(p);
  if(move==='roller')rollingPin(p);
  if(move==='press')pressMould(p);
  if(move!=='eyes'&&move!=='cut'&&move!=='press'&&seq%3===0)say(Math.floor(random()*4));
  delay=(f.head?4.582:f.phase===3?2.322:f.phase===2?1.92:2.442)+random()*.435;
  if(move==='roller'||move==='press')delay+=.488;
  if(f.phase===3&&!f.head&&seq%2===0)fissure(p)
 }
 function repel(p,x,z,r){
  const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz);
  if(d<r){p.x=x+(d?dx/d:0)*r;p.z=z+(d?dz/d:1)*r}
 }
 function waveDistance(h,x,z){
  const dx=x-h.x,dz=z-h.z;
  if(h.radial)return abs(hypot(dx,dz)-h.r);
  const a=dx*sin(h.a)+dz*cos(h.a),cross=dx*cos(h.a)-dz*sin(h.a);
  return abs(cross)<4.03?abs(a-h.r):100
 }
 function applyHazard(h,p,dt){
  const age=h.age;
  if(age>=h.life)return;
  h.age+=dt;
  if(h.anchor){
   h.x=h.anchor.x+h.ox;h.z=h.anchor.z+h.oz;
   h.y=(h.anchor.area==='table'?dessert.sample(h.x,h.z)?.h??0:h.anchor.h)+.044
  }
  const live=h.age>=0,impact=live&&age<0;
  if(h.kind==='foil'){
   if(age<.455&&h.age>=.455){
    sound('sparkLock');signal('shake',.14);
    burst(3.819*sin(h.turn),3.266,3.819*cos(h.turn),0xffde69,21,3.81)
   }
   return
  }
  const d=len(h,p);
  if(h.kind==='press'){
   if(h.broken)return;
   if(age<-.585&&h.age>=-.585)sound('cue',3);
   if(impact){
    burst(h.x,h.y+.144,h.z,0xffb043,39,7);choc('seal',h);signal('shake',.637);
    hazard('shock',h.x,h.y+.141,h.z,0,.481,{r:2.762,red:true});
    dessert.indent(h.x,h.z,.379,.832);
    if(d<h.r+.21&&p.y<h.y+3.427&&p.y>h.y-1.071){
     h.hit=hurt(p,7.194*sin(h.a),7.194*cos(h.a),9.16)
    }
   }
   return
  }
  if(h.kind==='roller'){
   if(live)h.a=h.start+h.arc*unit(h.age/h.life)+(h.outer?.116:0)*h.age;
   // Le rouleau épouse la hauteur de l'île qu'il va heurter.
   let nearest=null,best=Infinity;
   for(const v of f.deck){
    if(v.hole)continue;
    const r=(h.inner+h.r)*.5,w=(v.x-r*sin(h.a))**2+(v.z-r*cos(h.a))**2;
    if(w<best){best=w;nearest=v}
   }
   h.y+=((nearest?.h||0)+.656-h.y)*(1-exp(-12*dt))
  }
  if(h.kind==='eyes'){
   const speed=h.age<-.43?7.46:live?(f.head?2.6:f.phase===3?4.474:3.71):0;
   const q=min(1,speed*dt/max(.001,d));h.x+=(p.x-h.x)*q;h.z+=(p.z-h.z)*q;
   h.y=surface(h.x,h.z)?.h||0;
   if(impact){choc('laser',h);sound('torrent',3)}
   if(live&&(h.hot-=dt)<=0){ember(h.x,h.z,.737,3.456);h.hot=.099}
   if(live&&d<h.r+.241&&p.y<h.y+2.221&&!h.hit)h.hit=hurt(p)
  }else if(!live)return;
  else if(h.kind==='slice'){
   if(impact){choc('laser',h);choc('rumble',h);signal('shake',.613);for(const t of h.part)burst(t.x,t.h,t.z,0xff806c,9)}
   const c=h.along?abs(p.x-h.x):abs(p.z-h.z);
   const along=h.along?p.z-5:p.x;
   if(!h.hot||h.age>=h.hot){
    h.hot=h.age+.064;
    const k=unit(h.age/h.life);
    burst(h.start.x+(h.end.x-h.start.x)*k,.34,h.start.z+(h.end.z-h.start.z)*k,0xff882f,8,4)
   }
   if(c<1.55&&abs(along-(unit(h.age/h.life)-.5)*16)<.931&&p.y<1.95&&!h.hit)h.hit=hurt(p,0,0,7.36);
  }else if(h.kind==='ember'){
   const t=h.anchor;
   if(t?.hole||t?.cut){h.age=h.life;return}
   const r=h.r*smooth((h.life-h.age)*2.617);
   if(p.y<h.y+.451&&p.y>h.y-.7&&d<r+.149&&r>.18&&p.dash<=0){
    const dx=(p.x-h.x)/(d||1),dz=(p.z-h.z)/(d||1);
    if(!f.iframes)hurt(p,dx*5.869,dz*5.869,5.92);
    repel(p,h.x,h.z,r+.148)
   }
  }else if(h.kind==='fault'){
   h.y=surface(h.x,h.z)?.h??0;
   if(impact){
    dessert.indent(h.x,h.z,1.234,1.29,4.686);
    burst(h.x,h.y,h.z,0xfab96f,33,6.876);signal('shake',.331);choc('fault',h);
    if(d<h.r+.238&&p.y<h.y+.726)hurt(p,0,0,8.46)
   }
  }else if(h.kind==='roller'){
   if(impact){sound('timber');signal('shake',.215)}
   const sx=sin(h.a),sz=cos(h.a),along=p.x*sx+p.z*sz,cross=p.x*sz-p.z*sx;
   if(!h.hit&&along>h.inner-.37&&along<h.r+.37&&abs(cross)<.817){
    const floor=surface(p.x,p.z);
    if(floor&&p.y<h.y+.572&&p.y>h.y-1.37){
     h.hit=hurt(p,h.dir*sz*9.73,-h.dir*sx*9.73,7.27)
    }
   }
  }else if(h.kind==='wave'){
   h.r=h.age*(h.radial?7.469:8.884);
   if(impact){choc(h.radial?'laser':'wave',h);signal('shake',.36)}
   if(!h.radial)for(const t of f.deck){
    const l=waveDistance(h,t.x,t.z);
    if(l<2.1){
     const delta=max(0,(2.1-l)*.536-t.raised);
     t.raised+=delta
    }
   }
   if(!h.hit&&waveDistance(h,p.x,p.z)<.698&&p.y<(surface(p.x,p.z)?.h??0)+1.006)
    h.hit=hurt(p,sin(h.a)*3,cos(h.a)*3,10.06)
  }else if(h.kind==='shard'){
   h.x+=h.vx*dt;h.z+=h.vz*dt;
   if(h.travel){
    const progress=unit(h.age/h.travel);
    h.y=h.sy+(h.ey-h.sy)*smooth(progress)+1.061*sin(PI*progress);
    if(impact&&(!h.shot||h.shot===2))sound('fling')
   }
   const dy=abs(p.y+.942-h.y);
   // Le signal est réservé à la praline qui passe à portée de poing.
   if(h.praline&&!h.chimed&&d<6.4&&d>2.25&&dy<1.595){
    const dx=p.x-h.x,dz=p.z-h.z,v2=h.vx*h.vx+h.vz*h.vz;
    const t=(dx*h.vx+dz*h.vz)/v2;
    if(t>0&&hypot(dx-t*h.vx,dz-t*h.vz)<1.9){
     h.chimed=true;
     if(!f.caution){f.caution=.417;sound('cue',1)}
    }
   }
   if(!h.hit&&parry>0&&d<1.997+p.power*.821&&dy<1.236)reflect(h,p,p.power>.55);
   else if(!h.hit&&d<h.r+.375&&dy<.784+h.r*.451){
    h.hit=hurt(p,h.vx*.271,h.vz*.271,4.81);if(h.hit)h.age=h.life
   }
  }else if(h.kind==='spike'||h.kind==='meteor'){
   const sp=h.kind==='spike';
   if(h.anchor?.hole){h.age=h.life;return}
   if(impact){
    burst(h.x,h.y,h.z,sp?0xac6845:0xff945d,sp?23:46,sp?4:8);
    signal('shake',sp?.212:.414);choc(sp?'spike':h.variant===0&&d<4?'rock':'shower',h);
    if(!sp){
     ember(h.x,h.z,1.58,4.26,true);
     hazard('shock',h.x,h.y,h.z,0,.49,{r:h.r+.44,red:true})
    }
    if(d<h.r+.186&&p.y<h.y+3.1&&!(sp&&parry))h.hit=hurt(p,0,0,4.3)
   }
   if(sp&&p.y<h.y+2.818&&p.y>h.y-.83){
    if(parry>0&&d<2.136){breakSpikes(p,2.139);return}
    if(d<1.023&&!f.iframes)hurt(p,(p.x-h.x)*5,(p.z-h.z)*5,4.861);
    if(p.dash<=0)repel(p,h.x,h.z,.956)
   }
  }
 }
 function animateLand(dt,p){
  if(f.head){
   const last=f.stairTime;f.stairTime+=dt;
   for(const t of steps){
    const onset=(t.rank-1)*.142+.037;
    if(last<onset&&f.stairTime>=onset){
     burst(t.x,t.h+.066,t.z,0xffcf57,13,3.78);sound(t.rank===7?'opened':'ratchet',t.rank%5)
    }
   }
  }
  if(f.stage==='table'){
   for(const t of f.deck){
    t.burn=max(0,t.burn-dt);if(!t.burn)t.depth=max(0,t.depth-dt*.726);
    t.raised=max(0,t.raised-dt*3.126);
    const ripple=.137*sin(t.distance*.713-f.age*1.63)+.073*sin(2*t.theta+f.age*2.311);
    const base=relief(t)+(f.head?0:ripple*smooth(f.age/1.316)*unit(t.distance/5));
    const goal=base+t.raised-t.depth;
    t.h+=clamp((goal-t.h)*(1-exp(-19*dt)),-dt*6.38,dt*7.677)
   }
   for(const t of steps)t.h=dessert.sample(t.x,t.z).h;
   return
  }
  for(const t of f.deck){
   const last=t.h,lx=t.x,lz=t.z;
   if(t.drift){
    const phi=t.a+f.age*t.drift,k=t.radius+.27*sin(t.a*2+f.age*.888);
    t.x=k*sin(phi);t.z=k*cos(phi)+(f.stage==='orbit'?5:0);
    t.h=t.y+.224*sin(t.a*4+f.age*1.41)-t.depth
   }
   t.burn=max(0,t.burn-dt);
   if(!t.burn)t.depth=max(0,t.depth-dt*.726);
   if(!t.drift&&f.stage==='orbit'&&!t.cut)t.h=t.y-t.depth;
   // Une crête soulève les pieds avec le relief et redescend en douceur.
   if(t.raised>0){const decay=min(t.raised,dt*5.45);t.h-=decay;t.raised-=decay}
   if(t.cut>0){
    t.cut=max(0,t.cut-dt);
    if(f.stage==='orbit'){
     t.h=t.y-8.35*smooth(min(3.12-t.cut,t.cut)/.797);t.hole=t.h<t.y-.105
    }
   }
   if(p.grounded&&p.object===t&&!t.hole&&!f.blink&&!f.returning){
    p.x+=t.x-lx;p.z+=t.z-lz;p.y+=t.h-last;p.ground=t.h
   }
  }
  if(!f.returning&&!f.blink){
   // Une lèvre de terre est franchissable avec les pieds. Plus bas,
   // la tranche du rocher retient le corps, même sur une île en orbite.
   // Le test du dessus seul laissait un dash traverser la terre en chute.
   for(let pass=0;pass<2;pass++){
    const t=surface(p.x,p.z,.081);
    if(!t||t.h<=p.y+.008)break;
    if(t.h-p.y<=.284){
     if(p.ground< -6&&p.vy<=0)p.y=t.h;
     break
    }
    const dx=p.x-t.x,dz=p.z-t.z,margin=t.r+.091;
    if(t.round)repel(p,t.x,t.z,margin);
    else if(abs(dx)>abs(dz))p.x=t.x+(dx<0?-margin:margin);
    else p.z=t.z+(dz<0?-margin:margin);
    if(pass===1&&surface(p.x,p.z,.073)?.h>p.y+.284){
     // Une arête commune à deux blocs ne doit pas servir de couloir.
     if(!(surface(previousX,p.z,.073)?.h>p.y+.284))p.x=previousX;
     else if(!(surface(p.x,previousZ,.073)?.h>p.y+.284))p.z=previousZ;
     else{p.x=previousX;p.z=previousZ}
    }
   }
  }
 }
 function fight(p,dt){
  f.action=(f.action||0)+dt;
  const press=f.phase===3?f.hazards.find(h=>h.kind==='press'):null;
  const a=press&&press.age<.386?press.a:atan2(p.x-f.x,p.z-f.z);
  f.face+=angle(a-f.face)*(1-exp(-(press?13:5)*dt));
  if(f.stage==='orbit'){
   const theta=.67*sin(f.age*.133);
   f.x=orbitRadius*sin(theta);f.z=5-orbitRadius*cos(theta);f.y=.417*sin(f.age*1.53);
   if(!f.returning&&f.guard&&(guardCD-=dt)<=0){guardCD=2.34;salvo(p)}
  }
  if(f.phase<3){
   podium.x=f.x;podium.h=f.y-.068;podium.z=f.z;
   if(!f.returning&&!f.blink&&len(f,p)<podium.r+.266&&p.y>f.y-1.837){
    rescue(p,true);return
   }
  }
  if(f.returning){animateLand(dt,p);returnToLand(p,dt);return}
  if(f.blink){blink(p,dt);if(f.movie)return}
  if(f.phase>=2){
   const old=f.jumpTo;
   f.jumpTo=f.selected===1&&!f.blink?landing(p):null;
   if(f.jumpTo&&f.jumpTo!==old&&f.jumpTo.beacon!=null&&f.tablets[f.jumpTo.beacon]>0&&!f.cds[1])sound('ui')
  }
  if(f.stage==='table'&&!f.head){
   sweepCD-=dt;
   closeFor=len(f,p)<5.27?closeFor+dt:max(0,closeFor-dt*3)
  }
  if(!f.blink&&f.stage==='table'&&(!f.head||p.y<4.904))repel(p,f.x,f.z,f.head?1.36:1.74);
  if(f.phase===2){
   for(const t of tablets)if(!f.blink&&f.tablets[t.beacon]>0&&p.y<t.h+2.8)repel(p,t.x,t.z,.933);
   local-=dt;
   if(local<=0&&f.tablets.some(n=>n>0)){
    const o=tablets[target(p).i];
    if(len(o,p)<13.7){
     bullet(o,p,o.beacon,.32,3);sound('cue',1);local=2.587
    }else local=.798
   }
  }
  animateLand(dt,p);
  if((delay-=dt)<=0)attack(p);
  for(let i=f.hazards.length-1;i>=0;i--){
   const o=f.hazards[i];applyHazard(o,p,dt);if(f.movie)return;
   if(o.age>=o.life)f.hazards.splice(i,1)
  }
  for(let i=f.shots.length-1;i>=0;i--){
   const o=f.shots[i],q=unit((o.age+=dt)/o.time);
   if(o.hit&&o.i>=0&&f.phase===2){
    const tgt=tablets[o.i];o.tx=tgt.x;o.ty=tgt.h+1.52;o.tz=tgt.z
   }
   if(o.hit&&o.i===-1&&f.stage==='orbit'){o.tx=f.x;o.ty=f.y+f.size*.55;o.tz=f.z}
   o.x=o.sx+(o.tx-o.sx)*q;o.z=o.sz+(o.tz-o.sz)*q;
   o.y=o.sy+(o.ty-o.sy)*q+1.61*sin(q*PI);
   if(q>=1){
    f.shots.splice(i,1);if(o.hit)damage(o,p);else burst(o.x,o.y,o.z,AmberSorts[o.type].color,8);
    // La reformation de la couronne dissout aussi les tirs en vol.
    if(!f.shots.length||f.movie||f.head)break
   }
  }
 }

 // Corridor de vol. Le même segment sert à la conduite de tir, au
 // premier obstacle touché, à la lueur de visée et aux deux faisceaux.
 function blocker(r){
  const vx=f.x-ship.x,vy=f.y-ship.y,vz=f.z-plane,ll=vx*vx+vy*vy+vz*vz;
  let k=1,hit=null;
  for(const rock of f.rocks){
   const x=rock.x-ship.x,y=rock.y-ship.y,z=rock.z-plane;
   const q=(x*vx+y*vy+z*vz)/ll;
   if(q>1.055||z>rock.r+r||rock.passed)continue;
   const fraction=unit(q);
   const chord=(rock.r+r)**2-((x-fraction*vx)**2+(y-fraction*vy)**2+(z-fraction*vz)**2);
   if(chord<0)continue;
   const f0=max(0,q-Math.sqrt(chord/ll));
   if(f0<k){k=f0;hit=rock}
  }
  return {hit,end:{x:ship.x+k*vx,y:ship.y+k*vy,z:plane+k*vz}}
 }
 function shatter(o,contact){
  const n=o.big?18:11;
  for(let i=0;i<n;i++){
   const k=i*2.399+o.seed,v=(.45+random())*o.r,rot=random()*TAU;
   f.debris.push({x:o.x+v*.45*sin(k),y:o.y+v*.45*cos(k),z:o.z,
    vx:sin(k)*v*5.25+o.vx*.32,vy:cos(k)*v*4.9+o.vy*.31,vz:o.vz*(.32+.51*random())-3.1,
    size:o.r*(.139+random()*.269),age:0,life:.414+.491*random(),rot,i:i%4})
  }
  f.debris.push({x:o.x,y:o.y,z:o.z,vx:0,vy:0,vz:o.vz*.31,size:o.r,age:0,life:.436,rot:0,i:4});
  burst(o.x,o.y,o.z,0xffcb74,o.big?63:36,o.big?14:10);
  if(!contact){choc(o.big?'asteroid':'shower',o);ship.boost=.39;signal('shake',o.big?.416:.207)}
 }
 function flyFire(k){
  if(ship.cd>0)return;
  const heavy=k>=.91,{hit,end}=blocker(heavy?.576:.238);
  ship.cd=heavy?.453:.205;f.casting=.267;
  f.beams.push({x:ship.x,y:ship.y,z:plane,end,heavy,age:0});
  choc(heavy?'charged':'fire');signal('shake',heavy?.362:.121);
  if(hit){
   if(heavy||!hit.big){
    f.rocks.splice(f.rocks.indexOf(hit),1);shatter(hit,false);
    f.chase+=hit.big?.015:.004;
   }else{
    hit.scorch=.375;burst(end.x,end.y,end.z,0xff5d46,16);
    if(shieldTimer<=0){toast('Noyau rouge  •  Charge le laser');shieldTimer=4.5}
    sound('block')
   }
  }else{
   burst(f.x,f.y,f.z,0xffea91,heavy?42:16,6.45);
   choc(heavy?'shower':'spark');f.flash=.249;ship.boost=heavy?.851:.268;
   f.chase+=heavy?.0138:.00246
  }
 }
 function formation(){
  const v=f.chase,period=1.466-.582*v,side=random()<.5?1:-1;
  const life=2.32-.794*v,spawnZ=f.z+1.79;
  const x=clamp(ship.x+ship.vx*.23,-7.21,7.21),y=clamp(ship.y+ship.vy*.19,-4.917,4.917);
  function rock(tx,ty,size,k,offset=0,stagger=0){
   const ox=f.x+offset,oy=f.y+.67*sin(k),z=spawnZ-stagger*2;
   const dt=life+stagger,big=size>=1.8;
   f.rocks.push({x:ox,y:oy,z,big,r:size,tx,ty,vx:(tx-ox)/dt,vy:(ty-oy)/dt,vz:(plane-z)/dt,
    age:0,scorch:0,seed:random()*11,shape:k%3})
  }
  const pattern=seq%7;
  if(pattern===0||pattern===2||pattern===5){
   // Le chef vise le cap au départ, pas la position à l'impact.
   rock(x,y,pattern===0&&!seq?1.41:2.26+v*.427,2);
   for(const j of [-1,1])rock(x+j*4.53,y+side*j*2.28,1.156,j+1,j*3.638,.136)
  }else if(pattern===1||pattern===4){
   // Une travée reste toujours ouverte dans le barrage.
   const gap=x<0?3:1;
   for(let j=0;j<5;j++)if(j!==gap)rock(j*4-8,y+1.03*sin(j*1.56),j===2?2.176:1.55,j,(j-2)*3.11,j*.035);
   if(v>.41)rock(0,side*(-4),1.142,1,1.11,.232)
  }else if(pattern===3){
   // Serpentin qui traverse le corridor latéralement.
   for(let j=-2;j<=2;j++)rock(x+side*j*3.62,y+j*1.86,j===0?2.432:1.261,j+2,-side*j*2,.104*(j+2))
  }else{
   for(let j=-1;j<=1;j++){
    rock(x+j*1.4,j*4.33,1.83,j+1,j*1.18,.117*(1+j));
    rock(x+side*5.421-j*.37,j*4.15,1.21,j+1,side*3,.115*(1-j))
   }
  }
  // Une deuxième pierre vise le même couloir avec un léger retard.
  // Les deux se voient dès le départ. On peut détruire la première,
  // prendre le passage libre ou traverser la seconde en dash.
  if(pattern===2||pattern===6){
   rock(x,y,2.185,0,-side*7.173,.411);
   if(seq===2)toast('Double salve  •  Décale-toi ou esquive avec Maj')
  }
  nextRock=period+random()*.187+(pattern===6?.337:0);seq++;
  if(seq%5===0)say(seq%10?0:1);
  sound('fling',v);if(pattern===3||pattern===6)sound('reversal')
 }
 function flight(p,i,dt){
  const k=1-exp(-dt*10.4),rate=ship.dash>0?21.47:9.79;
  ship.dashCD=max(0,ship.dashCD-dt);ship.dash=max(0,ship.dash-dt);
  if(i.dash&&!ship.dashCD){
   ship.dash=.322;ship.dashCD=1.78;sound('reversal');ship.boost=.332
  }
  ship.vx+=(i.x*rate-ship.vx)*k;ship.vy+=(-i.z*rate-ship.vy)*k;
  ship.x=clamp(ship.x+ship.vx*dt,-7.21,7.21);ship.y=clamp(ship.y+ship.vy*dt,-4.917,4.917);
  p.dashCD=ship.dashCD;
  ship.cd=max(0,ship.cd-dt);ship.boost=max(0,ship.boost-dt);shieldTimer-=dt;
  f.z=-79+58*f.chase;f.size=5.56;
  f.x=4.61*sin(f.age*.768)+1.82*sin(f.age*1.153);f.y=2.83*sin(.877*f.age+.37);
  const old=f.charge;
  if(i.holding)f.charge=min(1,f.charge+dt/.756);
  if(old<.91&&f.charge>=.91)sound('cue',3);
  if(i.hit){flyFire(max(f.charge,unit(i.heldFor/.756)));f.charge=0}
  if(!i.holding)f.charge=0;
  if((nextRock-=dt)<=0)formation();
  f.threat=null;
  for(let j=f.rocks.length-1;j>=0;j--){
   const o=f.rocks[j];o.x+=dt*o.vx;o.y+=dt*o.vy;o.z+=dt*o.vz;o.age+=dt;o.scorch=max(0,o.scorch-dt);
   const eta=(plane-o.z)/o.vz,d=hypot(ship.x-o.tx,ship.y-o.ty);
   if(eta>0&&eta<1.111&&d<o.r+.714){
    if(!o.warned&&eta<.628){sound('fuse',1);o.warned=true}
    if(!f.threat||o.z>f.threat.z)f.threat=o
   }
   const dist=hypot(ship.x-o.x,ship.y-o.y);
   if(o.z>=plane-1.837&&o.z<plane+1.74&&!o.passed&&dist<o.r+.584){
    o.passed=true;
    if(ship.dash){
     ship.boost=.609;signal('evade');sound('fling',1);
     burst(ship.x,ship.y,plane,0x77edff,28,6)
    }else if(f.iframes<=0){
     ship.boost=0;f.damage++;f.life--;f.iframes=1.746;f.hurt=.478;
     f.chase=max(0,f.chase-.032);signal('shake',.745);choc('crash',o);signal('hurt');
     shatter(o,true);if(!f.life){f.rocks.splice(j,1);loss();return}dirty()
    }
   }else if(o.z>plane+1.76&&!o.grazed&&dist<o.r+1.926){
    o.grazed=true;ship.boost=.476;f.chase+=.0031;sound('fling',1);signal('evade')
   }
   if(o.passed||o.z>5)f.rocks.splice(j,1)
  }
  f.lock=blocker(f.charge>=.91?.576:.238).hit;
  for(let j=f.debris.length-1;j>=0;j--){
   const o=f.debris[j];o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.age+=dt;
   if(o.z>6||o.age>o.life)f.debris.splice(j,1)
  }
  for(let j=f.beams.length-1;j>=0;j--)if((f.beams[j].age+=dt)>.197)f.beams.splice(j,1);
  f.chase=min(1,f.chase+dt*(.0212+(ship.boost?.0074:0)));
  if(f.chase>=1){f.stage='turbo';dirty();film('turbo')}
 }
 let previousX=0,previousZ=0;
 function before(p,i,dt,view){
  previousX=p.x;previousZ=p.z;
  inputView=view;p.idle=0;p.sit=0;
  if(!initialized||f.movie)return true;
  if(f.hitStop>0){f.hitStop=max(0,f.hitStop-dt);return true}
  parry=max(0,parry-dt);tip=max(0,tip-dt);
  for(const k of ['iframes','hurt','flash','casting','rescue','chargeHit','handHit','bounce','counter','shieldBreak','caution','capture','reforge'])f[k]=max(0,(f[k]||0)-dt);
  for(let j=0;j<3;j++){
   const prev=f.cds[j];f.cds[j]=max(0,prev-dt);
   if(prev&&!f.cds[j])signal('ready',j)
  }
  if(f.phase&&f.stage!=='launch')f.time+=dt;
  f.age+=dt;
  if(f.stage==='flight'){flight(p,i,dt);return true}
  if(f.stage==='launch'&&f.returning){returnToLand(p,dt);return true}
  if(!f.phase||f.stage==='launch')return false;
  if(f.solar||f.recoil){
   // Le joueur s'engage jusqu'au retour du poing. La gravité, le sol et
   // les dangers tournent normalement. Aucune entrée n'est mise en attente.
   i.x=i.z=i.heldFor=0;i.jump=i.low=i.down=i.hit=i.dash=i.holding=false;
   i.cancelAttack=i.fp=true;i.look=atan2(f.x-p.x,f.z-p.z);
   p.dash=p.pivot=p.jumpQ=p.punch=p.punchQ=p.attackHold=p.windup=p.flipTime=0;
   p.slide=p.smash=false;
   if(!f.hurt)p.vx=p.vz=0;
   f.focus=view.orbit||view.touch;f.tgt=target(p,2);
   if(f.solar){
    f.solarX=p.x;f.solarZ=p.z;
    // L'attaque du gant dans la prise se trouve à 255 ms du début.
    if(f.solar>.255&&f.solar-dt<=.255)choc('solarDraw');
    f.solar=max(0,f.solar-dt);
    f.charge=1-f.solar/AmberSorts[2].charge;
    if(f.solar<1e-6){
     f.charge=f.solar=0;
     cast(p,2,1)
    }
   }else{
    f.recoil=max(0,f.recoil-dt);
    if(f.recoil<1e-6)f.recoil=0
   }
   return false
  }
  if(f.blink||f.returning){
   // Le joueur peut déjà presser Ctrl dans la seconde moitié du bond.
   if(f.blink?.t===skull&&f.blink.u>.47&&i.down)f.blink.dive=true;
   fight(p,dt);return true
  }
  if(f.dive){i.down=true;f.dive=false}
  const j=f.selected,s=AmberSorts[j];
  f.focus=view.orbit||view.touch;
  f.tgt=target(p,j);
  if(f.focus&&!p.dash){
   const a=atan2(f.tgt.x-p.x,f.tgt.z-p.z);
   i.fp=true;i.look=a;p.face+=angle(a-p.face)*(1-exp(-dt*14));p.goal=a
  }
  const held=pressed===j;
  if(held)keyCharge=min(s.charge,keyCharge+dt);
  // Conserver une impulsion relâchée dans les derniers 135 ms du cadran.
  // Une nouvelle touche, une pause ou un changement de scène l'annule.
  if(released===j&&!p.smash&&f.cds[j]>.001&&f.cds[j]<=.135){
   f.charge=unit(keyCharge/s.charge);return false
  }
  if(released===j&&!p.smash)cast(p,j,unit(keyCharge/s.charge));
  released=-1;
  if(!held)keyCharge=0;
  f.charge=unit(keyCharge/s.charge);
  if(f.blink)return true;
  return false
 }
 function tick(p,dt){
  if(f.movie)return;
  if(f.stage==='prairie'){
   if(len(p,f)<6.01&&p.y<3.36)film('lift');
   else if(hypot(p.x,p.z)>16.3){const k=16.3/hypot(p.x,p.z);p.x*=k;p.z*=k}
   return
  }
  if(p.y< -4.55){rescue(p);return}
  if(f.stage==='launch'){repel(p,dock.x,dock.z,1.229);return}
  fight(p,dt);
  // Un pic ou des braises peuvent repousser les pieds latéralement, après
  // la première lecture du sol. Reprendre le bon triangle sous les pieds.
  if(f.stage==='table'&&!f.movie&&!f.blink&&!f.returning&&p.object!==skull){
   const t=dessert.sample(p.x,p.z);
   if(t){
    p.object=t;p.ground=t.h;
    if(p.grounded||p.y<t.h)p.y=t.h
   }
  }
 }
 function advance(p,dt){
  if(!f.movie)return;
  if(f.stage==='turbo'||f.stage==='flight'){
   // Le dernier tir et les débris achèvent leur trajet. La poussée de la
   // fusée ouvre un couloir devant le hublot sans effacer la dernière salve.
   const glide=dt*(1-.683*smooth(f.u/.78));
   for(let j=f.rocks.length-1;j>=0;j--){
    const o=f.rocks[j];
    o.age+=glide;o.scorch=max(0,o.scorch-glide);
    o.x+=glide*o.vx;o.y+=glide*o.vy;o.z+=glide*o.vz;
    const fan=smooth((o.z+26)/19)*smooth((f.u+.11)/.66);
    o.x+=(o.x<0?-1:1)*dt*fan*(9.818+o.r);
    o.y+=dt*fan*(o.y<0?-2.313:3.413);
    if(o.z>18+o.r)f.rocks.splice(j,1)
   }
   for(let j=f.debris.length-1;j>=0;j--){
    const o=f.debris[j];o.x+=o.vx*glide;o.y+=o.vy*glide;o.z+=o.vz*glide;o.age+=glide;
    if(o.age>o.life)f.debris.splice(j,1)
   }
   for(let j=f.beams.length-1;j>=0;j--)if((f.beams[j].age+=dt)>.197)f.beams.splice(j,1)
  }
  f.u+=dt;
  if(f.u>=f.duration)endFilm(p)
 }
 return {f,b,room,terrain,podium,steps,dock,canBoard,boarding,takeoff,ascent,regroup,start,before,tick,advance,solarArc,skip,use,press,release,interrupt,event,target,floorY:(x,z)=>surface(x,z)?.h}
}
