'use strict';
// Combat à pas fixe, sans horloge murale ni dépendance au rendu. Chaque
// projectile contient à la fois sa géométrie de contact et son avertissement.
function AmberEpreuve(checkpoint,signal,random=Math.random){
 const {max,min,sin,cos,abs,hypot,PI,atan2,round,sqrt}=Math;
 const {angle,damp,clamp}=SnowMotion;
 const id=checkpoint.id,b=AmberGardiens[id],radius=12.41;
 const phaseFor=h=>id>=3&&h<=b.hp*.24?3:h<=b.hp*.56?2:1;
 const f={id,slammed:!!checkpoint.slammed,hp:checkpoint.hp,life:checkpoint.life,time:checkpoint.time/10,turn:checkpoint.turn,hearts:checkpoint.hearts,
  x:0,z:-3.67,y:0,a:0,r:[.752,.854,1.08,1.023,1.212][id],phase:max(checkpoint.phase||1,phaseFor(checkpoint.hp)),
  demon:id===4&&checkpoint.demon===true,stage:'intro',elapsed:0,walk:0,action:'',title:'',prep:0,go:0,neck:0,weak:null,spin:0,
  hurt:0,blink:0,invul:0,shake:0,break:0,stagger:0,combo:0,boost:0,comboTimer:0,hitStop:0,
  objects:[],heals:[],friend:null,damage:checkpoint.damage||0,parries:checkpoint.parries||0,timber:checkpoint.timber||0,crack:0};
 const healLimit=[2,2,1,1,0][id],threshold=100;
 const glow=[0x63eaff,0xffcd46,0x93f866,0xff7654,0xffb948][id];
 const goal=['Renvoie la bouteille','Attaque en sautant','Détruis les bourgeons','Brise toutes les planches','Vise le cou, même en sautant'][id];
 Object.assign(f,{
  life:min(3,checkpoint.life),heals:(checkpoint.recovery||[]).slice(0,healLimit).map(h=>({...h})),
  habits:(checkpoint.habits||[0,0,0,0,0]).slice(),openings:checkpoint.openings||0,
  meals:checkpoint.meals||0,tip:goal,shield:0,critical:0,slow:0,
  buds:0,planted:0,rebuild:0,retaliation:null,submerged:0,diveLock:min(3.325,(checkpoint.diveTicks||0)/120),
  fracture:0,opening:0,canHit:false
 });
 const options=[
  ['song','spray','hearts','spin','surf','bottle','duet'],
  ['melon','rush','drum','pad','burrow','snack'],
  ['sprout','clip','roots','summon','hive','prune'],
  ['grenade','tide','dam','barrage','jet','beavers','call'],
  ['neck','weights','reaction','lever','desk','pursuit','steam']
 ][id];
 const recent=[],since=new Map();
 let retaliationChain=0,breachDamage=0;
 let proximity=0,pressure=0,anger=0,opportunity=0,forced='',follow=0,good=0,reverse=0;
 let spoken=-5,smashCD=0,deny=0,pendingOpen='',healCD=0,feint=0;
 const cap=[52,57,66][id]??Infinity,techniques=['slam','punch','kick','charge','bounce'];
 let plungeUsed=false;
 const isOpen=()=>f.stage==='stagger'&&f.elapsed<f.opening&&!nextPhase;
 // Victor porte un barrage circulaire. Chaque planche absorbe trois
 // frappes ou un coup lourd, les dégâts excédentaires ne traversent pas.
 function repair(){
  if(id!==3)return;
  f.timber=18*f.phase;f.rebuild=0;
 }
 repair();
 if(id===3&&(checkpoint.timber>0||checkpoint.woodTicks>0)){
  f.timber=min(18*f.phase,checkpoint.timber);f.rebuild=min(4.3,(checkpoint.woodTicks||0)/120);
 }
 const spells={
  song:['Premier refrain','sing',1.22,.96,1.84],spray:['Jet de scène','spray',1.14,.562,1.46],
  hearts:['Cœurs en chœur','sing',1.03,.82,1.724],spin:['Tourbillon','sweep',1.12,1.069,1.66],
  surf:['Dernier rappel','sing',1.284,1.164,1.833],
  melon:['Pastèques surprises','toss',1.06,.639,1.88],rush:['Turbo manette','rush',.992,.571,1.633],
  drum:['Retour croustillant','throw',.882,.726,1.667],
  clip:['Coupe double','snip',1.034,.587,1.331],sprout:['Semis express','hoe',1.052,.634,1.539],
  roots:['Ronces croisées','hoe',1.242,.697,1.515],summon:['Tipus à la rescousse','sing',1.092,.996,1.406],
  grenade:['Mèches courtes','grenade',1.087,.587,1.046],tide:['Grande marée','spray',1.012,.937,1.42],
  dam:['Bélier du barrage','rush',1.014,.546,1.241],barrage:['Bois flotté','sweep',.93,.84,1.32],
  neck:['Inspection du dernier rang','bite',1.215,.41,2.127],weights:['Chute des corps','dumbbell',1.12,.757,1.267],
  reaction:['Choc thermique','slam',1.314,.95,1.313],lever:['Bras de levier','sweep',1.116,1.306,1.031],
  bottle:['Bouteille étoile','toss',.89,.71,.884],duet:['À toi le micro !','sing',1.06,1.646,.837],
  burrow:['Sous le sable','rush',.83,1.678,.81],snack:['Pause croustillante','sing',.79,1.977,.731],
  pad:['Manette en orbite','throw',.928,.85,.882],hive:['Floraison carnivore','hoe',.854,.724,.936],
  prune:['Taille en spirale','sweep',.972,1.21,.893],
  jet:['Plancoët sous pression','spray',.977,1.573,.911],beavers:['Brigade du bois','throw',.817,.643,.899],
  call:['Maman appelle !','sing',.69,2.127,.766],desk:['Tables volantes','throw',1.097,.761,1.042],
  pursuit:['Points d’ébullition','slam',.903,1.869,.945],steam:['Jet de vapeur','spray',1.18,1.302,.82],
  shove:['Revers','sweep',.739,.614,.841]
 };
 const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const to=(a,b)=>atan2(b.x-a.x,b.z-a.z);
 const point=(p,a,r)=>({x:p.x+sin(a)*r,z:p.z+cos(a)*r});
 const confine=(o,r)=>{const l=hypot(o.x,o.z);if(l>r){o.x*=r/l;o.z*=r/l}return o};
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const emit=(kind,p=f,color=glow,n=13,v=3)=>signal('effect',{kind,x:p.x,y:p.y||0,z:p.z,color,n,v});
 const text=(message,p=f,color=0xffefb7,y=1.96)=>signal('popup',{message,x:p.x,y,z:p.z,color});
 const cue=(s,r)=>{
  if(s==='cast'){if(f.time-lastCast<.179)return;lastCast=f.time}
  signal('sound',{s,r});
 };
 let shift=null,spell=null,nextPhase=0,lastCast=-1,dashWindow=0,lastDodge=0,serial=0,headCD=0,retreat=0;
 function stage(s){f.stage=s;f.elapsed=0}
 function add(kind,x,z,wait,life,fields={}){
  const o={kind,x,z,y:0,age:-wait,wait,life,touch:false,r:1,color:glow,serial:serial++,...fields};
  f.objects.push(o);return o;
 }
 function wave(p,delay,speed,color=glow,h=.63){
  return add('wave',p.x,p.z,delay,25/speed,{speed,color,r:.45,h});
 }
 function strike(p,r,wait,look,color=glow,h=4){
  return add('zone',p.x,p.z,wait,.436,{look,r,color,h});
 }
 function strip(from,a,length,w,wait,look,color=glow,h=1.791){
  return add('line',from.x,from.z,wait,.39,{a,w,length,look,color,h});
 }
 function missile(p,a,velocity,look,r=.36,delay=0,y=.83){
  return add('shot',p.x,p.z,delay,look==='drum'?2.46:4.617,{a,speed:velocity,look,r,y});
 }
 function rain(target,look,delay){
  const r=look==='bomb'?4.12:2.021;
  return add('lob',target.x,target.z,delay,look==='weight'?.355:look==='bomb'?2.42:1.523,
   {r,look,sx:f.x,sz:f.z,y:b.size*.643,color:look==='melon'?0x71dc71:0xff9f4b});
 }
 function tell(index){
  const lines=AmberDialogues.Gardiens[b.dialogue];
  signal('words',lines[index]||(index===4?lines[1]:'')||'');
 }
 function start(){
  if(f.stage!=='intro')return;
  if(id===4){if(f.demon){f.phase=3;forced='pursuit'}neckPose()}
  stage('approach');f.invul=.761;f.walk=0;f.go=0;
 }
 function awaken(){
  // La fausse fin ne passe jamais par finish. Le point de reprise est
  // déjà celui du second acte, même en fermant pendant la cinématique.
  const neck=f.throat;
  interrupt();stage('rebirth');
  Object.assign(f,{demon:true,hp:round(b.hp/2),phase:3,action:'',canHit:false,hitStop:0,
   invul:1.26,hurt:0,critical:0,blink:0,slow:0,shield:0,boost:0,shake:0,combo:0,comboTimer:0,
   retaliation:null,break:0,diveLock:0,heals:[],objects:[]});
  pendingOpen=forced='';nextPhase=good=pressure=anger=opportunity=proximity=retreat=0;
  smashCD=headCD=dashWindow=lastDodge=feint=deny=0;
  recent.length=0;since.clear();
  signal('rebirth',neck);cue('climax',1);tell(8);
 }
 function resumeDemon(p){
  if(f.stage!=='rebirth')return;
  stage('approach');f.invul=1.27;f.tip=goal;
  forced='pursuit';neckPose();signal('dirty');
 }
 function finish(won){
  if(f.stage==='won'||f.stage==='lost')return;
  f.retaliation=null;f.submerged=f.slow=0;f.canHit=false;
  const neck=f.throat;
  stage(won?'won':'lost');f.objects.length=0;f.friend=null;f.weak=f.throat=null;f.go=f.prep=f.spin=0;
  f.walk=0;f.y=0;f.title='';f.hurt=f.blink=0;
  cue('climax',+won);tell(won?2:3);
  signal('end',{won,time:f.time,neck});
 }
 // Une ouverture se mérite. Les projectiles, le piétinement, la charge
 // radiale et les coups à la tête ne peuvent jamais contourner la garde.
 function line(index){
  if(f.time-spoken<4.279)return;
  const s=AmberDialogues.Gardiens[b.dialogue][index];
  if(s){signal('words',s);spoken=f.time}
 }
 function rewardHeart(p){
  if(f.life>=3||healCD||f.heals.some(v=>!v.used))return;
  let index=0;
  while(index<healLimit&&(f.hearts&(1<<index)))index++;
  if(index>=healLimit)return;
  const q=confine(point(p,to(f,p)+1.4,2.556),10.75);
  f.hearts|=1<<index;healCD=16;
  f.heals.push({...q,index,age:0});
  emit('heart',q,0x88ffb6,21);cue('heartDrop');signal('dirty');
 }
 function breach(label){
  if(nextPhase||pendingOpen||isOpen()||f.stage==='phase')return;
  pendingOpen=label;f.break=threshold;f.shield=0;
 }
 function chip(points,label){
  if(isOpen()||pendingOpen||nextPhase||f.stage==='phase')return;
  f.break=min(threshold,f.break+points);f.fracture=.329;
  if(f.break===threshold)breach(label);
  else{cue('crack',id);text(label,f,0xffeaaa,2.65)}
 }
 function timber(p,key,raw){
  const plank=(f.timber-1)%18+1;
  const damage=key==='charge'||key==='slam'?plank:min(plank,raw>=13?9:6);
  f.timber-=damage;f.crack=.219;
  const split=damage===plank;
  const o=point(f,to(f,p),1.42);o.y=.72+.45*Math.floor(f.timber/18);
  emit('timber',o,0xce7f48,split?28:8,split?4.7:2);
  cue('timber',split?2:1);
  if(!f.timber){
   signal('mission','bois');breachDamage=0;
   f.rebuild=4.236-.296*f.phase;f.openings++;
   text('Barrage brisé !',f,0xffd675,2.4);cue('opened',3);
   if(f.openings%2===0)rewardHeart(o);
  }else if(split)text('−1 planche',o,0xffe4a4,1.813);
  else if(!deny){text('Bois',o,0xffe4a4,1.813);deny=.412}
  signal('dirty');
 }
 function bounceBack(o,p){
  const {look}=o;
  if(isOpen()||pendingOpen||nextPhase||f.stage==='phase')return;
  if(id===0&&f.phase===2&&look==='bottle'&&!o.strong&&!o.volley){
   // Deuxième service. Le rebond est signalé, le deuxième contact
   // suffit. Un coup chargé permet de gagner l'échange dès le premier.
   const ball=missile(f,to(f,p),7.49,'bottle',.506,.322,1.18);ball.volley=true;
   ball.color=0xffd349;cue('bottleClink');text('Retour !',f,0xffdf6c,b.size);return;
  }
  if(id===0)chip(look==='bottle'?100:look==='heart'?54:34,'Faux accord !');
 }
 function remember(key){
  const at=techniques.indexOf(key);
  if(at<0)return;
  f.habits=f.habits.map((v,i)=>i===at?min(9,v+1):max(0,v-1));
  return f.habits[at];
 }
 function guard(p,key){
  const freq=remember(key)||0;
  f.shield=.241;
  pressure=min(6,pressure+(key==='slam'?1.5:1));
  if(!deny){
   deny=.517;cue('block',id);
   text(id===4?'Vise le cou':key==='slam'&&freq>=2?'Anticipé !':'Garde !',f,0x9addff,2.032);
   emit('block',{x:p.x,y:p.y+.6,z:p.z},0x9ccdfa,9);f.hitStop=.031;
  }
  if(pressure>=2.6||key==='slam'&&freq>=3)retort(p,key==='slam'?freq:0);
 }
 function retort(p,freq=0){
  if(f.retaliation||anger>0||f.submerged||f.stage==='leap'||isOpen()||pendingOpen||f.stage==='phase'||f.action==='pursuit'||f.action==='neck'||f.action==='lever')return;
  // Le revers part du lieu exact de l'avertissement. Un saut ordinaire
  // ne suffit pas contre un adversaire prêt à intercepter une plongée.
  const wind=freq>=3?.564:.726;
  f.retaliation={x:f.x,z:f.z,r:3.72,age:0,wind,high:f.habits[0]>=2};
  pressure=0;anger=id===3?2.492:3.116;proximity=0;
  emit('counter',f,0xff512d,17);cue('counterWind',id);
  if(freq>=3)line(5);
 }
 // Le modèle et les contacts partagent les mêmes deux articulations.
 // Les extrémités cachées dans les épaules et la tête sont indestructibles.
 function neckPose(){
  const swing=f.action==='lever'&&f.stage==='cast';
  const low=f.weak?clamp((4.36-f.weak.y)/3,0,1):0;
  const base={x:f.x,y:f.y+2.665+.202*f.prep-(swing?.85:.391)*low,z:f.z};
  const head=f.weak||{x:f.x+.086*sin(f.a),y:f.y+5.272+1.86*f.neck+.09*sin(f.time*2.7),z:f.z+.086*cos(f.a)};
  const x=head.x-base.x,y=head.y-base.y,z=head.z-base.z,len=hypot(x,y,z)||.001;
  const lo=(.473+.49*low)/len,hi=1-1.11/len;
  const middle=clamp((lo+hi)*.5,0,1);
  f.throat={base,head,x,y,z,len,lo,hi,focus:{x:base.x+x*middle,y:base.y+y*middle,z:base.z+z*middle}};
 }
 // Projection sur le cou. Les coups au sol utilisent le point verticalement
 // sous les pieds, les poings et les pieds la ligne du geste vers l’avant.
 function neckPoint(x,y,z,vertical=false){
  const n=f.throat;
  if(!n||n.hi<n.lo)return null;
  const dx=x-n.base.x,dy=y-n.base.y,dz=z-n.base.z;
  const div=vertical?n.x*n.x+n.z*n.z:n.len*n.len;
  if(div<.01)return null;
  const t=(dx*n.x+dz*n.z+(vertical?0:dy*n.y))/div;
  if(t<n.lo||t>n.hi)return null;
  return {x:n.base.x+t*n.x,y:n.base.y+t*n.y,z:n.base.z+t*n.z};
 }
 function strikeNeck(p,a,reach,air){
  const y=p.y+(air?.942:1.101),n=f.throat;
  if(!n)return null;
  const dx=sin(a),dz=cos(a);
  for(let d=0;d<reach+.135;d+=.135){
   const x=p.x+dx*d,z=p.z+dz*d;
   // Une frappe de face ne traverse ni le crâne ni le torse.
   if(hypot(x-n.head.x,y-n.head.y,z-n.head.z)<1.02||y<n.base.y+.15&&hypot(x-f.x,z-f.z)<.998)return null;
   const q=neckPoint(x,y,z);
   if(q&&hypot(x-q.x,y-q.y,z-q.z)<.749)return q;
  }
  return null;
 }
 function swept(p){
  const n=f.throat;if(!n||!f.weak)return false;
  const dx=p.x-n.base.x,dz=p.z-n.base.z,sq=n.x*n.x+n.z*n.z;
  const t=clamp((dx*n.x+dz*n.z)/max(.001,sq),0,1);
  // Capsule verticale d’Amber contre le cou incliné, puis contre le crâne.
  const height=y=>y-clamp(y,p.y+.33,p.y+(p.low>.5?.79:1.331));
  return hypot(dx-t*n.x,dz-t*n.z,height(n.base.y+t*n.y))<.806||
   hypot(dx-n.x,dz-n.z,height(n.head.y))<1.369;
 }
 function vulnerable(){
  return f.action==='neck'&&f.stage==='rest'&&spell&&!spell.feint&&f.elapsed<spell.wait-.476;
 }
 function liveTarget(p){
  if(f.stage==='intro'||f.stage==='phase'||f.stage==='leap'||f.stage==='vault'||f.stage==='stagger')return false;
  const cast=f.stage==='cast',rest=f.stage==='rest',pre=f.stage==='windup';
  if(id===1){
   if(f.action==='rush')return cast||rest||pre&&cos(to(f,p)-f.a)<.12;
   if(f.action==='snack')return cast||pre;
   if(f.action==='burrow')return rest||cast&&spell.burst&&f.submerged<.05;
   return (cast||pre)&&p.y>.54&&!p.smash&&p.vy> -9.3;
  }
  if(id===3)return !f.timber;
  if(id===4)return !!f.throat&&f.throat.hi>f.throat.lo;
  return false;
 }
 function hitBoss(p,key,raw,spot=f,perfect=false){
  if(f.hp<=0||f.life<=0||nextPhase||pendingOpen||f.stage==='phase'||f.stage==='leap'||f.submerged>.45||f.y>p.y+2.6)return;
  const plunge=key==='slam'||key==='bounce';
  // Aucune limite de répétition pour les poings. Un écrasement et son
  // rebond, même avec un double saut, restent un seul impact de plongée.
  if(id===3&&f.timber){
   if(plunge&&f.diveLock>0)return;
   if(plunge)f.diveLock=3.325;
   timber(p,key,raw);return;
  }
  const exposed=isOpen(),live=liveTarget(p);
  if(!exposed&&!live){guard(p,key);return}
  if(id===4&&(spot===f||spot===f.weak||!spot))return;
  if(exposed&&good>=cap)return;
  if(plunge){
   if(f.diveLock>0||exposed&&plungeUsed)return;
   f.diveLock=3.325;
   if(exposed)plungeUsed=true;
   if(id===4&&key==='slam')perfect=true;
  }
  if(!exposed&&id===1&&f.action==='snack'&&!spell.eaten){
   spell.eaten=true;cue('crack',1);text('Goûter volé !',f,0xffe697,3.54);perfect=true;
  }
  const bonus=f.boost>0,precise=perfect||bonus||key==='kick'&&raw>=27;
  // En l’air, grignoter la vie du professeur. Après sa vraie
  // plongée, les coups sur son cou étiré deviennent bien plus forts.
  const neckFactor=id!==4?1:vulnerable()?(plunge?1.88:1.33):plunge?.85:.485;
  const amount=round(raw*(precise?1.32:1)*(bonus?1.15:1)*neckFactor);
  const damage=min(f.hp,max(1,amount),exposed?cap-good:Infinity);
  if(exposed)good+=damage;
  if(id===4&&damage>0)signal('mission','cou');f.hp-=damage;f.hurt=.183;
  f.hitStop=precise?.078:damage>=20?.049:.025;
  f.combo++;f.comboTimer=1.28;f.boost=0;
  const color=precise?0xffdc54:0xfff8d3;
  text((precise?'✦ ':'')+damage,spot,color,id===4?spot.y+.51:min(3.21,b.size*.557)+.21*(f.combo%3));
  emit('strike',{...spot,y:id===4?spot.y:1.33},precise?0xffce65:0xc2ecff,precise?36:14,precise?5:3.7);
  cue('punish',damage>22?2:1);signal('shake',precise?.75:damage>19?.432:.191);
  if(precise){
   cue('smashStar',id);f.critical=.284;
   if(f.hp)rewardHeart(p);
  }
  if(!f.hp){if(id===4&&!f.demon)awaken();else finish(true);return}
  // Victor réagit après une série de coups. Sa parade est annoncée,
  // les frappes restent valables jusqu'au déplacement réel du gardien.
  if(id===3){
   breachDamage+=damage;
   if(breachDamage>=56)retort(p);
  }
  if(phaseFor(f.hp)>f.phase)nextPhase=phaseFor(f.hp);
  if(exposed&&good>=cap)f.opening=min(f.opening,f.elapsed+.081);
  signal('dirty');
 }
 function wound(p,o){
  if(f.hp<=0||f.life<=0||pendingOpen||f.stage==='phase'||f.invul>0)return;
  if(p.dash>0||dashWindow>0){
   if(lastDodge<=0){
    lastDodge=1.128;f.boost=3.66;f.parries++;f.slow=.19;
    cue('parry');text('Esquive !',p,0x8cfff9,p.y+2.056);emit('dodge',p,0x98faff,22);
    p.dashCD*=.418;
    if(id===0&&f.action==='surf')chip(34,'À contretemps');
    signal('dirty');
   }
   return;
  }
  f.life--;f.damage++;f.invul=1.362;f.blink=.713;
  if(f.life===1)cue('warningBell');
  const a=to(o,p);
  p.vx=sin(a)*8.818;p.vz=cos(a)*8.818;
  if(p.grounded){p.vy=4.2;p.grounded=false}
  p.impact=.81;f.combo=0;f.comboTimer=0;f.shake=.721;
  signal('shake',.589);cue('ouch');emit('ouch',{...p,y:p.y+.84},0xff7c7b,23);
  if(!f.life){finish(false);return}
  signal('dirty');
 }
 function event(k,p,yaw,fps){
  if(f.stage==='rebirth')return;
  if(k==='dash'){dashWindow=.194;return}
  if(!['slam','hit'].includes(k)||f.life<=0||f.hp<=0||f.stage==='intro'||f.stage==='phase')return;
  if(k==='slam')f.slammed=true;
  const slam=k==='slam',power=slam?1:p.power||0,air=!slam&&p.strikeAir;
  const a=fps?PI-yaw:p.face,rad=slam?1.864:1.615+power*.535+(air?.241:0);
  const reaches=(o,r,h)=>distance(p,o)<=rad+r&&(slam||p.y<h+.139&&(distance(p,o)<r+.629||cos(a-to(p,o))>.052));
  // Un même geste ne détruit qu’un objet et ne touche pas aussi le boss.
  let counter=null,nearest=Infinity;
  for(const o of f.objects){
   if(o.done||o.age<0||o.age>=o.life)continue;
   const lob=o.kind==='lob'&&['melon','bomb'].includes(o.look);
   const shot=o.kind==='shot'&&['bottle','note','heart','drum','pad','beaver'].includes(o.look);
   const seed=o.kind==='seed'&&(!slam||!smashCD);
   if(!seed&&(slam||!lob&&!shot))continue;
   if(!reaches(o,lob?.535:seed?.6:o.r,shot?o.y+.662:1.831))continue;
   if(shot&&abs(p.y+.923-o.y)>1.574)continue;
   const d=distance(o,p);
   if(d<nearest){nearest=d;counter=o}
  }
  if(counter){
   const o=counter;o.done=true;
   if(o.kind==='seed'){
    emit('bloom',o,0x9dff75,21);
    // Une explosion de pollen, le temps ou un coup sur Tipus ne
    // remplacent jamais une coupe. Compter aussi les pousses en retard.
    f.buds=f.objects.filter(v=>v.kind==='seed'&&!v.done).length;
    f.break=threshold*(1-f.buds/f.planted);f.fracture=.329;
    signal('mission','taille');cue('pruneBud',f.planted-f.buds);
    if(f.buds)text(f.buds===1?'Dernier bourgeon !':f.buds+' restants',o,0xd7ff84,1.547);
    else breach('Racines coupées !');
    if(slam||power>.4){
     smashCD=.468;f.bloom=true;
     cue('spring',true);emit('pollen',o,0xffd24b,19);
    }
   }else if(id===1){
    // Éclater une pastèque sous ses pieds laisse une peau glissante.
    if(o.look==='melon'){
     add('peel',o.x,o.z,0,6.127,{r:1.324,color:0x9dfa76});
     emit('bloom',o,0xf6656c,17);text('Peau glissante',o,0xcdff97,1.211);
    }else emit('block',o,glow,11);
    cue('parry');
   }else if(o.look==='bomb'){
    emit('smoke',o,0x8996b6,17);if(id===3)signal('mission','bombe');cue('disarm');text('Désamorcée !',o,0xaef8ff,1.297);
   }else if(o.look==='beaver'){
    emit('timber',o,0xe89c54,15);cue('timber',2);
   }else{
    add('return',o.x,o.z,0,clamp(distance(o,f)*.042,.361,.844),{sx:o.x,sz:o.z,look:o.look,r:.42,strong:air||power>.35,volley:o.volley});
    if(o.look==='bottle'&&id===0)signal('mission','retour');
     emit('deflect',o,glow,16);cue('parry');text('Retour !',o,0xffec6a,1.143);
   }
   return;
  }
  if(slam){
   if(smashCD>0){if(distance(p,f)<3.12&&!isOpen())guard(p,'slam');return}
   smashCD=.912;emit('slam',p,0xffd982,18,3.717);
  }
  if(f.friend&&reaches(f.friend,.68,2.331)){
   const h=f.friend;h.hp-=slam?19:round(13+28*power);h.hurt=.199;
   emit('strike',h,0xfac755);cue('punish',1);
   if(h.hp<=0){text('À la soupe !',h);f.friend=null;cue('crack',id)}
   return;
  }
  if(id===4){
   // La charge est résolue pendant la descente. Son onde au sol
   // ne touche jamais le cou à travers la tête ou le corps.
   if(slam)return;
   const q=strikeNeck(p,a,rad,air);
   if(q)hitBoss(p,air?'kick':power>.37?'charge':'punch',round((air?13:9)+power*(air?16:21)),q);
   else if(reaches(f,f.r,b.size*.9)||f.weak&&reaches(f.weak,.893,f.weak.y+.874)){
    guard(p,'punch');
   }
   return;
  }
  if(reaches(f,f.r,b.size*.9)){
   const raw=slam?22:round((air?13:9)+power*(air?16:21));
   hitBoss(p,slam?'slam':air?'kick':power>.37?'charge':'punch',raw);
  }
 }
 function choose(p){
  const d=distance(f,p),close=d<3.52,far=d>8,phase=f.phase;
  const ready=name=>(f.time-(since.get(name)??-99));
  const noRepeat=name=>name!==f.action;
  if(forced&&(forced!==f.action||forced==='neck')){const s=forced;forced='';return s}
  forced='';
  // Allard privilégie la plongée à distance, en visant l’emplacement annoncé.
  if(id===4&&(ready('neck')>11.78||far&&ready('neck')>5.32&&random()<.63))return 'neck';
  const key=['bottle','rush','sprout','dam','neck'][id];
  if(id===3&&f.timber&&ready('call')>14&&f.turn>2)return 'call';
  if(id===1&&f.objects.some(o=>o.kind==='peel')&&ready('rush')>3.1)return 'rush';
  if((id===0||id===2)&&!f.buds&&(opportunity>6.873||!f.turn&&id===0))return key;
  if(id===2&&phase===2&&!f.friend&&ready('summon')>19)return 'summon';
  if(f.phase>1&&f.turn>0&&proximity>.63&&id===1&&ready('burrow')>5.3)return 'burrow';
  if(f.turn>0&&close&&pressure>=1.55&&ready('shove')>5.6&&id!==1)return 'shove';
  const pool=[];
  for(const name of options){
   if(!noRepeat(name)||ready(name)<3.12)continue;
   if(name==='pursuit'&&(phase===1||f.objects.length||ready(name)<14))continue;
   if(name==='call'&&(!f.timber||ready(name)<13))continue;
   if(name==='snack'&&(f.meals>=2||f.hp>=b.hp*.88||ready(name)<16))continue;
   if(name==='summon'&&(f.friend||ready(name)<20))continue;
   if(f.buds&&(name==='sprout'||name==='hive'))continue;
   if(name==='neck'&&ready(name)<4.8)continue;
   let w=name===key?(id===3?1.57:id===1?2.16:4.8):1;
   if(name===recent.at(-2))w*=.37;
   if(['spin','clip','lever','prune','surf','weights'].includes(name))w*=close?2.686:far?.26:1;
   if(['drum','pad','burrow','dam','barrage','rush','jet','desk','hive'].includes(name))w*=far?2.34:.892;
   if(name==='hearts'&&f.break)w*=2.83;
   if(name==='snack'&&!close)w*=2.18;
   if(name==='burrow'&&f.habits[0]>=2)w*=3.1;
   if(name==='tide'&&f.habits[1]>=2)w*=2.61;
   if(name==='reaction'&&abs(reverse)>1.49)w*=2.78;
   if(name==='song'&&d>4.5)w*=1.53;
   pool.push({name,w});
  }
  let ticket=random()*pool.reduce((a,x)=>a+x.w,0);
  return pool.find(o=>(ticket-=o.w)<0)?.name||(f.buds?'clip':key);
 }
 function prepare(p,name){
  f.turn++;f.action=name;
  if(name===['bottle','melon','sprout','grenade','neck'][id])opportunity=0;
  since.set(name,f.time);recent.push(name);if(recent.length>3)recent.shift();
  const [label,pose,telegraph,cast,wait]=spells[name];
  const tracking=clamp(reverse*.052,-.323,.323);
  const a=to(f,p)+(['spray','clip','dam','rush','jet'].includes(name)?tracking:0);
  const special=['pursuit','neck','bottle','shove'].includes(name);
  const t=telegraph*(special?1:.897)*(1-.057*(f.phase-1));
  spell={name,pose,a,start:{x:f.x,z:f.z},wind:t,cast,wait:wait*(.669-.061*(f.phase-1)),p:{x:p.x,z:p.z}};
  if(name==='neck')spell.wait=3.334-.23*(f.phase-1);
  if(id===1&&name==='rush')spell.wait=f.phase===1?1.473:1.027;
  if(name==='shove')pressure=0;
  if(name==='bottle'||name==='sprout'||name==='grenade'||name==='melon'||name==='neck')cue('openingCue',id);
  if(['duet','burrow','hive','call','pursuit'][id]===name)line(6);
  if(name==='neck'&&f.phase===3&&random()<.47&&!feint){
   feint=1;spell.feint=true;
  }else if(name==='neck')feint=0;
  follow=0;
  if(name==='dam'&&id===3)f.title='Castor express';else if(name==='spin'&&id===1)f.title='Manette en folie';else f.title=label;
  f.a=a;stage('windup');cue('cue',id);
  const c=f.phase,span=distance(f,p),target=confine(point(f,a,span),11.38);
  switch(name){
   case 'burrow':
    spell.end=confine(point(p,a,1.336),11.132);cue('burrow');break;
   case 'pursuit':cue('steamCue',1);break;
   case 'call':cue('ringPhone');f.title='Au téléphone !';break;
   case 'snack':f.meals++;f.title='Pause croustillante';cue('snack');break;
   case 'bottle':f.title=c>1?'Retour de service':'Renvoie la bouteille !';break;
   case 'shove':
    f.retaliation={x:f.x,z:f.z,r:4.114,age:0,wind:t,high:f.habits[0]>=2};cue('counterWind',id);
    break;
   case 'rush':case 'dam':{
    const end=confine(point(f,a,span+4.543),10.687);
    spell.end=end;spell.a=f.a=to(f,end);
    const lane=strip(f,f.a,distance(f,end),1.354,t,name,glow,2.539);
    lane.life=cast;lane.travel=true;
    break;
   }
   case 'clip':{
    const len=max(4.274,min(span+3.516,15.211));
    strip(f,a,len,1.732,t,'snip',0xff8964,3.8);
    if(c===2){
     const u=point(target,a-PI/2,6);
     strip(u,a+PI/2,12,1.19,t+.628,'snip',0xffcb49,1.301);
    }
    break;
   }
   case 'roots':{
    for(let i=-1;i<=1;i++){
     strip(point(point(target,a+PI/2,4.647*i),a,-10),a,20,.994,t+.129*abs(i),'roots',0xf38643,1.813);
    }
    if(c===2)strip(point(target,a+PI/2,-11),a+PI/2,22,1.327,t+.942,'roots',glow,1.844);
    break;
   }
   case 'reaction':{
    // La deuxième salve est annoncée au moment où la première jaillit.
    cue('steamCue',c);
    f.title='Choc thermique · feu';
    const orient=to({x:0,z:0},p);
    add('sectors',0,0,t,.697,{a:orient,count:4,r:12.81,color:0xff6935,look:'fire'});
    if(c>1)add('sectors',0,0,t+1.473,.531,{a:orient+PI/4,count:4,r:12.81,color:0x34c8fb,look:'steam'});
    break;
   }
   case 'neck':{
    // Une plongée à bout portant doit aussi étirer le cou.
    spell.end=confine(point(f,a,max(5.18,span)),11.738);
    f.title=spell.feint?'Double inspection !':'Attention à la tête !';
    const hue=spell.feint?0xffba39:0xff6547;
    strike(spell.end,2.378,t+cast*.64,'neck',hue,2.119);
    strip(f,a,distance(f,spell.end),.933,t+cast*.47,'neck',hue,3.588);
    break;
   }
   case 'lever':case 'spin':case 'prune':{
    const arm=name==='lever';
    add('sweep',f.x,f.z,t,cast,{angle:a-.427,a:a-.427,r:arm?9.223:7.671,
     width:arm?.912:.693,top:arm?1.732:1.108,color:arm?0xff7341:glow,look:arm?'neck':id===2?'snip':id?'drum':'water'});
    break;
   }
   case 'song':case 'surf':case 'weights':{
    strike(f,name==='weights'?3.19:1.91,t,'pound',glow,1.662);
    break;
   }
   case 'spray':
    for(const dir of [-1,0,1])strip(f,a+dir*.432,14.4,.789,t+abs(dir)*.36,'water',0x48ceff,1.196);
    break;
   case 'barrage':{
    for(let i=-1;i<=1;i++){
     const w=point(f,a+PI/2,i*3.914);
     strip(w,a,19.917,.871,t+abs(i)*.304,'log',0xffbe66,1.011);
    }
    break;
   }

  }
 }
 function cast(p){
  const {name,a}=spell,c=f.phase;
  stage('cast');cue('cast',id);f.go=0;
  switch(name){
   case 'song':case 'surf':
    wave(f,0,6.638,0x68ddff);
    if(c===2||name==='surf')wave(f,1.012,8.231,0xff85c9);
    if(name==='song')for(const s of [-1,1])missile(f,a+s*.29,6.1,'note',.36,.32,1.11);
    if(name==='surf')for(let i=-2;i<=2;i++)missile(f,a+i*.839,4.121,i===0?'heart':'note',.39,.31);
    break;
   case 'spray':case 'clip':case 'roots':case 'barrage':case 'reaction':break;
   case 'hearts':
    for(let j=0;j<c+1;j++)missile(f,a+(j%2?1:-1)*.827,5.2,'heart',.397,.564*j,1.012);
    break;
   case 'bottle':{
    const shot=missile(f,to(f,p),6.792,'bottle',.48,.011,1.07);
    shot.color=0x9ffff6;
    if(c>1)for(const d of [-1,1])missile(f,a+.527*d,7.58,'note',.37,.266,1.041);
    break;
   }
   case 'burrow':
    cue('burrow');emit('sand',f,0xf5c265,27);break;
   case 'pad':
    for(const s of [-1,1]){const pad=missile(f,a+.603*s,8.93,'pad',.526,.16,1.13);pad.swirl=s}
    break;
   case 'hive':case 'sprout':{
    if(f.buds)break;
    const carnivore=name==='hive',center=confine({x:p.x,z:p.z},7.128);
    f.planted=f.buds=carnivore?3:2+c;
    for(let i=0;i<f.planted;i++){
     const q=confine(point(center,a+2*PI*i/f.planted,carnivore?4.47:i?4.167:1.372),10.781);
     add('seed',q.x,q.z,.179*i,carnivore?3.737:4.265,
      {r:carnivore?1.88:2.101,color:carnivore?0xff9358:0xa3ef52,carnivore});
    }
    break;
   }
   case 'beavers':
    for(const j of [-1,1]){
     const v=missile(f,a+.701*j,5.437,'beaver',.578,j>0?.629:.22,.443);
     v.color=0xeaa86a;
    }
    break;
   case 'desk':
    for(let j=0;j<2+(c===3);j++){
     const dir=to(f,p)+[0,-.478,.433][j];
     const table=missile(f,dir,8.633,'desk',.788,.126+j*.458,1.043);
     table.color=0xfbb78a;table.high=j===1;
    }
    break;
   case 'pursuit':f.title='Points d’ébullition';break;
   case 'drum':
    for(let j=-1;j<=1;j++)missile(f,a+.474*j,9.74,'drum',.453,abs(j)*.103,.83);
    break;
   case 'melon':case 'grenade':case 'weights':{
    const look=name==='melon'?'melon':name==='grenade'?'bomb':'weight';
    const count=c+1;
    for(let i=0;i<count;i++){
     if(look==='bomb'){
      const q=confine(i?point(p,a+[0,1.63,-1.63,PI][i],5.33):{x:p.x,z:p.z},11.59);
      // Près du bord, déplacer les grenades vers le centre plutôt
      // que de les superposer à celle déjà posée sous les pieds.
      const crowded=()=>f.objects.some(o=>o.look==='bomb'&&distance(q,o)<3.75);
      for(let j=0;j<6&&crowded();j++)Object.assign(q,confine(point(p,to(p,{x:0,z:0})+j*1.047,5.25),11.59));
      rain(q,look,.71+i*.419);continue;
     }
     const q=point(p,a+(i%2?.997:-.997),i===0?(look==='weight'?0:-1.087):3.721+i*.187);
     rain(confine(q,11.632),look,.94+i*.212);
    }
    if(name==='weights')wave(f,0,7.734);
    break;
   }
   case 'summon':{
    const q=confine(point(f,a+PI*.5,4.35),9.361);
    f.friend={...q,hp:44,life:16.5,a:0,hurt:0,next:1.33};
    emit('bloom',q,glow,33);text('Tipus !',q);
    break;
   }
   case 'tide':{
    const from={x:0,z:0};
    for(let j=0;j<c;j++){
     const dir=PI*(j+f.turn)/2+.34;
     const o=point(from,dir,-12.771);
     add('tide',o.x,o.z,j*1.227+.266,3.221,{sx:o.x,sz:o.z,a:dir,r:.621,color:0x4bddff});
    }
    break;
   }

  }
 }
 function resolveObject(o,p,dt){
  o.age+=dt;
  const {x,z,age,life,kind,look}=o,dl=distance(o,p),h=p.y;
  if(kind==='sectors'&&look==='steam'&&age>-.924&&!o.clink){
   o.clink=true;cue('steamCue',2);f.title='Choc thermique · vapeur';
  }
  if(kind==='lob'&&look==='weight'&&age>-.365&&!o.clink){
   o.clink=true;cue('ironFall',o.serial%3);
  }
  if(age<0)return;
  if(!o.active){
   o.active=true;
   if(kind==='zone'||kind==='line'){emit('blast',o,o.color,12);cue('cast',id)}
   if(kind==='lob'){
    o.y=0;emit('impact',o,o.color,9);
    if(look==='weight'){cue('ironHit');signal('shake',.388)}
    else cue('punish',1);
   }
   if(kind==='sectors'){cue('cast',4);signal('shake',.381)}
  }
  const impact=contact=>{
   if(!o.touch&&contact){o.touch=true;wound(p,o)}
  };
  if(kind==='zone')impact(dl<o.r+.219&&h<o.h);
  if(kind==='wave'){
   o.r=(o.origin??.567)+o.speed*age;impact(abs(dl-o.r)<.536&&h<o.h);
  }
  if(kind==='sweep'){
   o.a=o.angle+2*PI*age/life;
   if(look==='neck'&&f.weak){
    o.a=to(o,f.weak);o.r=distance(o,f.weak);
   }
   const along=(p.x-x)*sin(o.a)+(p.z-z)*cos(o.a);
   const cross=(p.x-x)*cos(o.a)-(p.z-z)*sin(o.a);
   impact(look==='neck'?swept(p):along>0&&along<o.r+.401&&abs(cross)<o.width&&h<o.top);
  }
  if(kind==='tide'){
   o.x=o.sx+sin(o.a)*age*8.227;o.z=o.sz+cos(o.a)*age*8.227;
   impact(abs((p.x-o.x)*sin(o.a)+(p.z-o.z)*cos(o.a))<.798&&h<.922);
  }
  if(kind==='line'){
   const along=(p.x-x)*sin(o.a)+(p.z-z)*cos(o.a);
   const cross=abs((p.x-x)*cos(o.a)-(p.z-z)*sin(o.a));
   // Le couloir prévient du trajet. Seul le contact avec la charge blesse.
   if(o.travel){
    const u=ease(age/life),front=u*o.length;
    impact(abs(along-front)<f.r+.443&&cross<o.w+.143&&h<o.h);
   }else impact(along>-.244&&along<o.length+.288&&cross<o.w+.219&&h<o.h);
  }
  if(kind==='sectors'){
   const inside=cos(o.count*(to(o,p)-o.a))>0||dl<.625;
   impact(inside&&h<1.891);
  }
  if(kind==='shot'){
   if(look==='heart'){
    const turned=cos(p.face-to(p,o))<-.42;
    if(turned&&dl<3.96){
     o.done=true;emit('fade',o,0xffabd3,10);cue('charmFade');
     chip(25,'Insensible !');return;
    }
    o.a+=clamp(angle(to(o,p)-o.a),-dt*1.56,dt*1.56);
   }
   if(look==='beaver'){
    o.a+=clamp(angle(to(o,p)-o.a),-dt*2,dt*2);
    o.y=.474+abs(sin(age*12))*.16;
   }
   if(look==='bottle'){o.y=.95+.371*sin(age*7.7);if(age<.51)o.y+=1.03*(1-age/.51)}
   if(look==='desk')o.y=(o.high?2.283:.726)+.326*sin(age*4.116);
   if(look==='pad'){
    o.a-=o.swirl*dt*1.57;
    o.y=.864+.256*sin(age*8);
   }
   if(look==='thorns')o.y=.754+sin(age*6)*.31;
   if(look==='drum'&&age>1.131)o.a=to(o,f); // retour en boomerang
   o.x+=dt*o.speed*sin(o.a);o.z+=dt*o.speed*cos(o.a);
   if(look==='bottle'&&hypot(o.x,o.z)>12.2&&!o.rebound){
    o.rebound=true;o.a=to(o,p);cue('bottleClink');
   }
   if(hypot(o.x,o.z)>13.718||look==='drum'&&age>1.19&&distance(o,f)<.653)o.done=true;
   impact(distance(o,p)<o.r+.413&&h<o.y+o.r&&h+1.45>o.y-o.r);
   if(o.touch){o.done=true;emit('blast',o,o.color,11)}
  }
  if(kind==='return'){
   const k=clamp(age/life,0,1);
   o.x=o.sx+(f.x-o.sx)*k;o.z=o.sz+(f.z-o.sz)*k;o.y=.44+k*.818+sin(k*PI)*2.702;
   if(age>=life){emit('explode',o,glow,26);cue('explosion');bounceBack(o,p)}
  }
  if(kind==='peel'&&f.action==='rush'&&f.stage==='cast'&&f.y<.56&&distance(o,f)<o.r+.643){
   o.done=true;emit('skid',o,0xbeef6c,24);cue('spring',false);breach('Glissade !');return;
  }
  if(kind==='lob'){
   if(look==='melon'&&f.action==='rush'&&f.stage==='cast'&&distance(o,f)<1.821){
    o.done=true;emit('explode',o,glow,21);cue('explosion');breach('Dérapage !');return;
   }
   if(look==='weight')impact(dl<o.r+.216&&h<3.673);
   if(look!=='weight'&&age>life-.429&&!o.urgent){
    o.urgent=true;cue('fuse',look==='melon'?0:1);
   }
   if(age>=life&&look!=='weight'){
    if(look==='bomb'){
     // Le souffle frappe une fois dans le disque annoncé. L’onde
     // prend le relais au bord du brasier puis s’éteint à 11 mètres.
     const edge=o.r-.17,speed=7.68;
     add('blast',x,z,0,.546,{r:o.r,color:0xff6d22});
     add('wave',x,z,.09,(11.3-edge)/speed,{origin:edge,r:edge,speed,h:.91,color:0xff9541});
     emit('explode',o,0xff9634,42,7.88);cue('grenadeBoom');
     signal('shake',clamp(1.01-.067*dl,.13,.86));
     impact(dl<o.r+.209&&h<3.12);
    }else{
     emit('explode',o,o.color,25,5.634);cue('explosion');
     impact(dl<o.r+.241&&h<2.264);
    }
    if(look==='melon'&&f.hp>0&&f.life>0){
     for(let i=0;i<5;i++)missile(o,i*1.2566+o.serial,4.79,'slice',.284,0,.557);
    }
   }
  }
  if(kind==='seed'&&o.carnivore&&age>1.31&&!o.shot){
   o.shot=true;cue('vine');missile(o,to(o,p),5.541,'thorns',.368,0,1.103);
  }
  if(kind==='seed'&&age>=life){
   emit('bloom',o,o.color,21);
   strike(o,o.r,.039,'roots',o.color,2.283);
   o.age=0;o.shot=false;return;
  }
  if(age>=life)o.done=true;
 }
 function interrupt(){
  f.weak=f.throat=null;f.walk=f.y=f.go=f.spin=f.prep=f.stagger=f.neck=0;
  spell=null;f.title='';
 }
 // Au changement de phase, se dégager latéralement. On privilégie le
 // côté le plus libre plutôt que de repousser Amber contre la limite.
 function relocate(p,a,d){
  const origin={x:f.x,z:f.z},reach=d<4.2?5.876:3.817;
  let next=origin,best=-Infinity;
  for(const s of [-1,1])for(const offset of [2.236,1.53,1.081]){
   const q=confine(point(origin,a+s*offset,reach),9.575);
   const score=distance(q,p)*.56+distance(q,origin)-hypot(q.x,q.z)*.346;
   if(score>best){best=score;next=q}
  }
  shift={origin,next,sounded:false};
 }
 // Le boss décide en fonction des distances, des actions récentes d'Amber,
 // des projectiles encore en jeu et des occasions de briser sa protection.
 function cues(p,dt,d,a){
  pressure=max(0,pressure-dt*.332);
  proximity=d<2.981?proximity+dt:max(0,proximity-dt*1.911);
  // Mesurer le sens de rotation pour que le balayage coupe la trajectoire.
  reverse=damp(reverse,clamp(p.vx*cos(a)-p.vz*sin(a),-8,8),3.01,dt);
  if(proximity>(id===3?1.648:2.161+.476*(id===0))&&f.stage!=='stagger'&&f.stage!=='phase')retort(p);
  const c=f.retaliation;
  if(c){
   c.age+=dt;
   if(c.age>=c.wind&&!c.triggered){
    c.triggered=true;cue('reversal',id);emit('spin',c,0xff7553,24,4.14);signal('shake',.331);
    if(distance(p,c)<c.r+.28&&p.y<(c.high?6.814:1.689)){
     const life=f.life;wound(p,c);
     if(life>f.life&&f.life>0){
      const a=to(c,p);
      p.vx=sin(a)*14.31;p.vz=cos(a)*14.31;p.vy=9.18;
      p.smash=false;p.smashClock=0;p.wall=p.punch=p.attackHold=p.coyote=0;
     }
    }
   }
   if(c.age>c.wind+.286)f.retaliation=null;
  }
  if(f.life<=0)return;
  f.tip=goal;
  if(id===0&&f.phase===2&&f.action==='bottle')f.tip='Deux retours ou un coup chargé';
  f.canHit=!!(isOpen()||liveTarget(p));
  if(id===1){
   if(f.action==='rush')f.tip='Décale-toi et frappe sur le côté';
   if(f.action==='melon')f.tip='Éclate une pastèque pour le faire glisser';
   if(f.action==='snack')f.tip='Interromps son goûter !';
   if(f.canHit)f.tip=f.action==='snack'&&!spell.eaten?'Frappe avant qu’il mange !':'Frappe maintenant !';
  }
  if(id===2)f.tip=f.buds?(f.buds===1?'Dernier bourgeon !':f.buds+' bourgeons à couper'):
   f.friend?'Tipus accélère la pousse !':'Coupe tous les bourgeons';
  if(id===3){
   // Le courant fait dériver un joueur resté au sol. Le saut et le dash
   // passent librement dessus, le déplacement latéral compense la dérive.
   const wave=f.objects.find(o=>o.kind==='tide'&&o.age>0&&o.age<o.life);
   if(wave&&p.grounded&&!p.dash){
    const speed=(.83+.58*f.phase)*dt;
    p.x+=sin(wave.a)*speed;p.z+=cos(wave.a)*speed;
   }
   if(f.rebuild>0){
    f.rebuild=max(0,f.rebuild-dt);
    if(!f.rebuild){
     repair();cue('timber',2);emit('timber',f,0xdd9558,16);
     text('Barrage réparé !',f,0xffdd94,2.257);signal('dirty');
    }
   }
   f.break=threshold*(f.rebuild>0?f.rebuild/(4.236-.296*f.phase):1-f.timber/(18*f.phase));
   const n=Math.ceil(f.timber/18);
   f.tip=!f.timber?'Barrage brisé · attaque !':
    (n===1?'1 planche':n+' planches')+' · frappe chargée';
   if(f.objects.some(o=>o.look==='bomb'&&!o.done&&o.age>=0))f.tip='Frappe les grenades ou saute l’onde';
  }
  if(id===4){
   if(f.action==='lever')f.tip='Saute par-dessus le cou ou traverse-le en dash';
   if(f.action==='pursuit')f.tip='Reste en mouvement, les jets te suivent';
   if(f.action==='neck'){
    if(f.stage==='windup')f.tip=spell.feint?'Deux esquives à la suite':'Esquive sur le côté';
    else if(vulnerable())f.tip='Frappe le cou ou plonge dessus avec Ctrl';
   }
   f.break=vulnerable()?threshold*clamp(1-f.elapsed/(spell.wait-.476),0,1):
    f.stage==='windup'?threshold*clamp(f.elapsed/spell.wind,0,1):0;
  }
  if(id===4&&f.objects.some(o=>o.kind==='sectors'))f.tip='Décale-toi entre les deux vagues';
  if(id===4&&f.objects.some(o=>o.look==='weight'&&o.age<0))f.tip='Sors de la trajectoire des haltères';
  if(f.stage==='stagger'){
   f.tip='Enchaîne tes coups !';
   f.break=threshold*clamp(1-f.elapsed/f.opening,0,1);
  }
  if(f.retaliation&&!f.retaliation.triggered)f.tip=f.retaliation.high?'Revers haut · dash !':'Revers · éloigne-toi !';
 }
 function beginOpening(p){
  const label=pendingOpen;pendingOpen='';
  f.retaliation=null;pressure=proximity=opportunity=0;good=0;
  interrupt();f.submerged=f.y=0;stage('stagger');f.title=label;
  f.openings++;f.canHit=true;f.opening=[3.632,2.688,3.198][id]-.126*(f.phase-1);
  plungeUsed=false;
  f.break=threshold;f.friend=null;f.objects.length=0;f.combo=0;
  f.shield=0;forced='';
  cue('opened',id);emit('dizzy',f,0xffe251,36);signal('shake',.491);
  if(f.openings%2===0)rewardHeart(p);
  line(7);signal('dirty');
 }
 function castMotion(p,k,dt){
  const move=spell.name,a=spell.a;
  if(move==='snack'){
   if(k>.87&&!spell.eaten){
    spell.eaten=true;
    const gain=min(24,b.hp-f.hp);f.hp+=gain;
    cue('snack');emit('heal',f,0xa7ff81,16);
    if(gain>0)text('+'+gain,f,0xb7ff98,3.89);signal('dirty');
   }
  }else if(move==='pursuit'){
   // Mémoriser chaque position avant le jet, sans suivre la joueuse
   // une fois la cible affichée. Un changement de direction suffit.
   const count=f.demon?5:4;
   if(follow<count&&k>=follow/count){
    const lead=follow%2?.15:0;
    const q=confine({x:p.x+p.vx*lead,z:p.z+p.vz*lead},11.78);
    strike(q,f.demon?2.12:1.923,.754,'geyser',follow%2?0xff6725:0xffa343,3.54);
    cue('ironFall',follow%3);follow++;f.a=to(f,q);
   }
  }else if(move==='call'){
   f.a+=dt*.118*sin(k*PI*3);
  }else if(move==='burrow'){
   const u=ease((k-.106)/.57);
   const v=sin(PI*u);
   f.x=spell.start.x+(spell.end.x-spell.start.x)*u+1.619*v*cos(a);
   f.z=spell.start.z+(spell.end.z-spell.start.z)*u-1.619*v*sin(a);
   confine(f,11.132);
   f.submerged=ease(k*6)*(1-ease((k-.619)*7));
   f.y=-b.size*1.134*f.submerged+max(0,sin((k-.71)*PI/.29))*1.736*(k>.71?1:0);
   if(k>=.709&&!spell.burst){
    spell.burst=true;cue('landingBoss',2);signal('shake',.512);
    emit('sand',spell.end,0xffce81,29,5.94);
    if(distance(p,spell.end)<2.585&&p.y<2.452)wound(p,f);
    wave(spell.end,.161,7.764,0xf9bf6f,.524);
   }
  }else if(move==='shove'){
   const push=confine(point(spell.start,a,-3.591),10.75);
   f.x=spell.start.x+(push.x-spell.start.x)*ease(k);
   f.z=spell.start.z+(push.z-spell.start.z)*ease(k);
   f.y=sin(k*PI)*1.054;f.spin=k*PI*2;
  }else if(['jet','steam','duet'].includes(move)){
   const sing=move==='duet';
   const gap=sing?.241:move==='jet'?.101:.135;
   while(k*spell.cast>=follow){
    const u=follow/spell.cast;
    const sweep=sing?cos(u*5*PI)*.461:sin((u-.51)*PI)*1.037*(f.turn%2?1:-1);
    f.a=a+sweep;
    const o=missile(f,f.a,sing?7.331:move==='jet'?13.161:11.327,
     sing?'note':move==='jet'?'drop':'steam',sing?.407:.336,0,sing?1.197:.773);
    o.color=sing?0xff79ad:move==='jet'?0x71eaff:0xb6f4ff;
    if(sing)cue('melody',round(u*8));
    else if(!follow)cue('torrent',id);
    follow+=gap;
   }
  }
 }
 function escape(p){
  // Après une brèche, le gardien sort de la portée d'Amber et varie
  // sa relance selon la technique la plus utilisée dans le dernier échange.
  const slam=plungeUsed,near=distance(f,p)<3.42;
  const pool=[
   [slam?'spin':'song','spray',f.phase===2?'duet':'surf','hearts'],
   [near?'burrow':'rush','pad','rush','drum'],
   ['clip',f.phase===2&&!f.friend?'summon':'roots',near?'prune':'clip','roots'],
   [near?'dam':'barrage','beavers','tide',f.phase===1?'barrage':'jet'],
   ['desk']
  ][id].filter(move=>!recent.slice(-2).includes(move));
  const move=pool[Math.floor(random()*pool.length)]||['song','rush','clip','tide','desk'][id];
  relocate(p,to(f,p),distance(f,p));
  shift.move=move;shift.arc=.969+random()*.72;
  f.action='';f.title='';f.retaliation=null;stage('leap');opportunity=0;
  cue('leap',id);emit('dust',f,glow,10);
 }
 function path(p,dt){
  const u=f.elapsed,a=to(f,p),d=distance(f,p);
  cues(p,dt,d,a);if(!f.life)return;
  if(nextPhase){
   f.canHit=false;f.retaliation=null;forced='';pendingOpen='';pressure=proximity=opportunity=0;
   f.phase=nextPhase;nextPhase=0;f.break=breachDamage=0;relocate(p,a,d);
   interrupt();
   if(id===3)f.objects=f.objects.filter(o=>o.look==='bomb'||o.kind==='blast'||o.origin!=null);
   else f.objects.length=0;
   f.friend=null;f.invul=1.168;
   stage('phase');f.title=f.phase===3?'Dernière épreuve':'Phase II';
   repair();
   if(id===3){f.title='Barrage de fortune';cue('timber',1);signal('dirty')}
   tell(f.phase===3?4:1);
   emit('strong',f,glow,41,5.119);cue('phaseUp');signal('shake',.565);return;
  }
  if(pendingOpen){beginOpening(p);return}
  if(id===3&&breachDamage>=56&&f.stage==='rest'&&(!f.retaliation||f.retaliation.triggered)){
   breachDamage=0;proximity=0;
   wave(f,.393,7.618,0x55ccff,.836);
   interrupt();f.canHit=false;escape(p);return;
  }
  if(f.stage==='leap'){
   const k=min(1,u/.731),v=ease(k);
   f.x=shift.origin.x+(shift.next.x-shift.origin.x)*v;
   f.z=shift.origin.z+(shift.next.z-shift.origin.z)*v;
   f.y=shift.arc*sin(k*PI);f.a+=angle(a-f.a)*(1-Math.exp(-dt*8.01));
   f.neck=.23*sin(k*PI);f.go=.43*sin(k*PI);
   if(k>=1){
    interrupt();emit('dust',f,glow,16);cue('landingBoss',id);
    prepare(p,shift.move);
   }
  }else if(f.stage==='phase'){
   f.a+=angle(a-f.a)*(1-Math.exp(-dt*5.1));
   f.neck=sin(min(PI,u*2.166));f.go=.521*sin(u*2.148);
   const step=ease((u-.208)/.963);
   f.x=shift.origin.x+(shift.next.x-shift.origin.x)*step;
   f.z=shift.origin.z+(shift.next.z-shift.origin.z)*step;
   f.walk=.92*sin(PI*step);
   if(step>.97&&!shift.sounded){shift.sounded=true;emit('strong',f,glow,17,3.616);cue('landingBoss',id)}
   if(u>1.591){
    f.title='';f.go=f.neck=f.walk=0;
    const second=['surf',f.action==='rush'?'drum':'rush','summon',
     f.phase===3?'grenade':'barrage',f.phase===3?'lever':'reaction'][id];
    prepare(p,second===f.action?['hearts','melon','clip','dam','neck'][id]:second);
   }
  }else if(f.stage==='stagger'){
   if(u>=f.opening){
    f.canHit=false;f.break=0;f.title='';retreat=1;pressure=proximity=0;
    f.retaliation=null;
    escape(p);
    signal('dirty');
   }
  }else if(f.stage==='vault'){
   const k=ease(u/.517);
   f.a+=angle(a-f.a)*(1-Math.exp(-dt*12.98));
   f.y=k*3.1;f.prep=k;f.go=0;
   f.x=spell.wall.x*(1+.08*k);f.z=spell.wall.z*(1+.08*k);
   if(u>.511){prepare(p,'rush');spell.chained=true;spell.high=true}
  }else if(f.stage==='approach'){
   f.a+=angle(a-f.a)*(1-Math.exp(-dt*9.476));
   const range=[5.33,4.23,3.713,5.031,5.45][id],side=abs(reverse)>2.35?Math.sign(reverse):f.turn%2?1:-1;
   let heading=a,speed=d>range?4.13+id*.576:2.572;
   if(d<range){
    heading+=side*PI*(retreat?.751:.518);
    if(retreat)speed=5.81;
   }
   if(d<1.38&&retreat)heading=a+PI;
   f.walk=damp(f.walk,min(1,speed/3.5),12,dt);
   f.x+=sin(heading)*speed*dt;f.z+=cos(heading)*speed*dt;confine(f,9.742);
   if(u>(f.turn?.553:1.173)-f.phase*.063){
    retreat=0;
    prepare(p,choose(p));
   }
  }else if(f.stage==='windup'){
   f.walk=damp(f.walk,0,10,dt);f.prep=ease(u/spell.wind);f.neck=f.prep;
   if(f.action==='burrow')f.submerged=.143*f.prep;
   if(u>=spell.wind)cast(p);
  }else if(f.stage==='cast'){
   const k=min(1,u/spell.cast),s=ease(k);
   f.prep=1-ease(k*2.981);f.go=sin(PI*sqrt(k));f.neck=1-s;
   const move=spell.name;
   castMotion(p,k,dt);
   if(!f.life)return;
   if(move==='rush'||move==='dam'){
    const {start,end}=spell;
    f.x=start.x+(end.x-start.x)*s;f.z=start.z+(end.z-start.z)*s;f.walk=1;
    if(spell.high)f.y=3.1*(1-s)+.532*sin(k*PI);
   }
   if(move==='neck'){
    const strike=ease(k*1.516);
    f.weak={x:f.x+(spell.end.x-f.x)*strike,z:f.z+(spell.end.z-f.z)*strike,
     y:1.102+(1-strike)*(b.size*.816+1.013)};
   }
   if(move==='lever'||move==='spin'||move==='prune'){
    f.spin=PI*2*k;
    if(move==='lever'){
     const thrust=ease(k*8)*ease((1-k)*7);
     // La tête suit le même rayon que la collision, même près des gradins.
     const a=spell.a-.427+f.spin,offset=f.x*sin(a)+f.z*cos(a);
     const border=sqrt(max(0,offset*offset+12.094**2-f.x*f.x-f.z*f.z))-offset;
     f.weak=point(f,a,min(border,9.223*thrust));
     f.weak.y=1.263+(1-thrust)*(b.size*.824+1.068);
    }
   }
   if(k===1){
    if(move==='lever')f.weak=null;
    f.prep=f.go=f.walk=f.neck=f.spin=0;
    f.y=f.submerged=0;
    stage('rest');f.title='';
    if(move==='neck'){
     if(spell.feint){
      forced='neck';spell.wait=.688;f.title='Encore une !';
     }else{
      // Sa tête reste au sol. Les ondes retardées sont toujours
      // actives pendant les frappes et ne sont pas effacées par un étourdissement.
      f.openings++;f.title='Cou exposé !';cue('opened',4);signal('shake',.462);
      emit('chalk',spell.end,0xfff5dc,32,4.68);
      if(f.phase>1)wave(spell.end,.583,6.677,0xffbe47,.87);
      if(f.phase===3)wave(spell.end,1.778,8.217,0xff6234,1.127);
     }
    }
    // Une deuxième attaque peut suivre une ouverture ratée, mais pas de
    // chaîne sans fin ni de changement de direction pendant la visée.
    if(move==='call'&&f.timber)forced='grenade';
    if(move==='duet'&&f.phase===2)forced='bottle';
    if(move==='burrow'&&f.phase===2)forced='melon';
    if(move==='rush'&&id===1&&f.phase>1&&!spell.chained&&random()<.86){
     if(hypot(f.x,f.z)>9.7){
      // Prendre appui contre la bordure pour plonger vers Amber.
      spell.wall={x:f.x,z:f.z};stage('vault');f.title='Rebond mural';cue('leap');
     }else{prepare(p,'rush');spell.chained=true}
    }
   }
  }else if(f.stage==='rest'){
   if(f.weak&&!pendingOpen&&u>spell.wait-.476){
    const t=ease((u-spell.wait+.476)/.476);
    f.weak={x:spell.end.x+(f.x-spell.end.x)*t,z:spell.end.z+(f.z-spell.end.z)*t,y:1.102+t*(b.size*.793-1.102)};
   }
   if(u>spell.wait&&!pendingOpen){
    const chain=retaliationChain<1&&!forced&&f.phase>1&&random()<.27+.11*(f.phase-2);
    let response='';
    if(chain){
     if(id===0&&f.action==='spray')response=d<5?'spin':'duet';
     if(id===1&&f.action==='melon')response='rush';
     if(id===2&&f.action==='clip')response=d>6&&!f.buds?'hive':'prune';
     if(id===3&&f.action==='barrage')response=d>7?'jet':'dam';
     if(id===4&&f.action==='desk'&&!f.objects.some(o=>o.kind==='lob'))response=d<6?'lever':'neck';
    }
    interrupt();
    if(response){
     retaliationChain++;prepare(p,response);
    }else{
     retaliationChain=0;stage('approach');retreat=+(distance(p,f)<3.732||id===0||id===3)
    }
   }
  }
 }
 function tick(p,dt,lastY){
  if(f.stage==='intro'||f.stage==='rebirth'||f.life<=0||f.hp<=0)return;
  // L’accélération transforme uniquement le rythme du gardien et de ses
  // projectiles. Le temps de jeu, les esquives et l’invulnérabilité restent réels.
  const pace=dt*(f.demon?1.25:1);
  f.elapsed+=pace;f.time+=dt;
  if(f.bloom){
   f.bloom=false;p.vy=17.41;p.grounded=false;p.airJump=p.airDash=1;p.bounce=p.coyote=0;
  }
  for(const key of ['hurt','crack','blink','invul','shake','boost','comboTimer','slow','shield','fracture','critical','diveLock'])f[key]=max(0,f[key]-dt);
  headCD=max(0,headCD-dt);dashWindow=max(0,dashWindow-dt);lastDodge=max(0,lastDodge-dt);
  deny=max(0,deny-dt);anger=max(0,anger-dt);healCD=max(0,healCD-dt);smashCD=max(0,smashCD-dt);
  if(!f.comboTimer)f.combo=0;
  if(f.stage!=='stagger'&&f.stage!=='phase')opportunity+=pace;
  path(p,pace);if(!f.life)return;
  if(id===4)neckPose();
  if(f.friend){
   const h=f.friend;
   h.life-=dt;h.hurt=max(0,h.hurt-dt);h.next-=dt;
   h.pour=max(0,(h.pour||0)-dt);
   if(h.aim?.done)h.aim=null;
   if(h.next<.684&&!h.aim){
    let best=Infinity;
    for(const o of f.objects)if(o.kind==='seed'&&!o.done&&o.age>.013&&o.age<o.life-1.11){
     const d=distance(o,h);
     if(d<best){best=d;h.aim=o}
    }
   }
   const focus=h.aim||p;
   h.a+=angle(to(h,focus)-h.a)*(1-Math.exp(-dt*12.41));
   if(h.pour<=0){
    const a=to(h,p)-.823;
    h.x+=dt*1.976*sin(a);h.z+=dt*1.976*cos(a);
   }
   confine(h,10.994);
   if(h.next<=0){
    h.next=2.553;
    h.pour=.574;
    if(h.aim){
     const o=h.aim;
     o.age=max(o.age,min(o.life-.662,o.age+.919));
     emit('water',o,0x71edff);
    }else missile(h,to(h,p),4.586,'drop',.332,.079);
    cue('seedWater');
   }
   if(h.next>1&&h.pour<=0)h.aim=null;
   if(h.life<=0){emit('deflect',h);f.friend=null}
  }
  for(let i=f.objects.length-1;i>=0;i--){
   const o=f.objects[i];if(!o.done)resolveObject(o,p,pace);
   if(!f.hp||!f.life)return;
   if(o.done)f.objects.splice(i,1);
  }
  for(const h of f.heals)if(!h.used){
   h.age=(h.age??1)+dt;
   if(h.age>.561&&f.life<3&&p.y<1.629&&distance(p,h)<.993){
    h.used=true;f.life++;
    text('+1',h,0x86ff9e);emit('heart',h,0x73fa98);cue('healing');signal('dirty');
   }
  }
  if(id===4&&p.smash&&p.vy<0&&!headCD&&!smashCD&&!f.diveLock&&f.weak&&f.stage!=='phase'){
   const q=neckPoint(p.x,p.y,p.z,true);
   if(q&&distance(q,p)<.802&&lastY>=q.y+.156&&p.y<=q.y+.339){
    hitBoss(p,'slam',25,q,true);
    if(!f.hp||f.stage==='rebirth')return;
    if(f.diveLock){
     headCD=.81;smashCD=.893;p.y=q.y+.341;p.vy=13.57;p.grounded=p.smash=false;
     p.airJump=p.airDash=1;p.coyote=p.flipTime=p.turn=p.smashClock=p.wall=p.dash=0;cue('spring',true);
    }
   }
  }
  // Pieds, tête et charge au sol utilisent le même contact descendant.
  const height=(f.weak?f.weak.y+.93:f.y+b.size*(f.stage==='stagger'?.818:1));
  if(!f.submerged&&headCD===0&&!p.grounded&&p.vy<0&&lastY>=height-.07&&p.y<=height&&distance(p,f.weak||f)<f.r+.413){
   const hard=p.smash;
   if(!smashCD&&id!==4){
    hitBoss(p,hard?'slam':'bounce',hard?27:16,f.weak||f,hard);
    smashCD=.895;
    if(!f.hp)return;
   }
   headCD=1.049;
   const repel=to(f.weak||f,p);
   p.vx=sin(repel)*5.575;p.vz=cos(repel)*5.575;p.y=height;p.vy=hard?13.6:11.67;p.grounded=p.smash=false;p.airJump=p.airDash=1;
   p.coyote=p.flipTime=p.turn=p.smashClock=p.wall=p.dash=0;cue('spring',hard);
  }
  const r=f.timber?1.914:f.r+.391;
  if(!p.dash&&!f.submerged&&p.y<b.size*.751&&distance(p,f)<r){
   const a=to(f,p);p.x=f.x+r*sin(a);p.z=f.z+r*cos(a);
  }
  // Les objets posés et le front d’Allard gardent une distance de
  // contact. Amber peut toujours sauter par-dessus ou les écraser.
  if(!p.dash){
   const push=(q,r,freeHeight)=>{
    if(!q||p.y>=freeHeight)return;
    const d=distance(p,q);if(d>=r)return;
    const a=to(q,p),impulse=min(r-d,dt*11.52);
    p.x+=sin(a)*impulse;p.z+=cos(a)*impulse;
   };
   if(f.weak&&f.weak.y<2.544)push(f.weak,1.374,f.weak.y+.73);
   for(const o of f.objects)if(o.age>0&&o.kind==='lob'&&o.look!=='weight')push(o,.819,.934);
   push(f.friend,.877,2.28);
  }
  confine(p,radius);
 }
 return {f,b,start,event,tick,tell,resumeDemon,get spell(){return spell},threshold};
}

// L’arène n’est instanciée qu’après avoir engagé une clé.
function AmberDuel(T,scene,camera,quest,audio,hooks,returnHome){
 const {PI,abs,sin,cos,min,max,hypot,atan2}=Math,{damp,angle,clamp}=SnowMotion;
 const sim=AmberEpreuve(quest.data.fight,signal),{f,b}=sim;
 const B=AmberTaillerie(T),arena=AmberArene(T,B,scene,b),{root}=arena;
 const sparks=AmberEtincelles(T,root,460),effects=AmberSpectacle(T,B,root,b,sparks),hud=AmberVitrail(T,camera,b,audio,root);
 const boss=AmberPersonnage(T,B,root,b.id),tipus=b.id===2?AmberPersonnage(T,B,root,5):null;
 const reactions=AmberRipostes(T,B,root,b,sparks,boss);
 if(tipus)tipus.root.visible=false;
 const size=b.size/(b.id===4?3.248:2.551);boss.root.scale.setScalar(size);
 const heals=Array.from({length:[2,2,1,1,0][b.id]},()=>{
  const mesh=effects.shape('heal');mesh.visible=true;root.add(mesh);mesh.scale.setScalar(1.191);
  const marker=B.band(root,0x71ffb4,0,.126,0,.631,.092);
  return {mesh,marker};
 });
 const source=new T.Vector3(),planks=[];
 let waterTick=0;
 const friendBar=tipus?B.group(root):null;
 let friendLife;
 if(friendBar){
  B.box(friendBar,0x291e34,0,0,0,1.244,.191,.043,0,false);
  friendLife=B.box(friendBar,0xa8f575,0,0,.026,1.132,.081,.013,0,false);
 }
 if(b.id===3)for(let i=0;i<3;i++){
  const g=B.group(root),panel=B.group(g);
  B.facet(panel,i%2?0xa64d39:0xb76a43,0,0,0,2.685,.438,.228,'bevel',.11);
  for(const s of [-1,1]){
   B.box(panel,0x542a32,s*.843,0,.108,.174,.407,.07);
   B.ball(panel,0xd79446,s*.843,0,.153,.059);
   B.box(panel,0x66323a,s*.674,.05,.116,.651,.036,.018);
   B.box(panel,0xe9a550,s*.598,-.11,.116,.327,.032,.018);
  }
  B.facet(panel,0x593350,0,0,.124,.331,.321,.095,'cut').rotation.z=PI*.25;
  B.facet(panel,b.color,0,0,.197,.191,.188,.064,'gem').rotation.z=PI*.25;
  // Chaque niveau est une ceinture de bois à six pans.
  B.bake(panel);
  for(let j=0;j<6;j++){
   const piece=j?panel.clone():panel,a=j*PI/3;
   piece.scale.x=.571;piece.position.set(1.307*sin(a),0,1.307*cos(a));
   piece.rotation.y=a;if(j)g.add(piece);
  }
  B.bake(g);planks.push(g);
 }
 const dizzy=B.group(root);
 for(let i=0;i<5;i++){
  const a=i*PI/2.5;
  B.star(dizzy,sin(a)*.981,0,cos(a)*.98,.239);
 }
 const shade=B.pool(root,0,.142,0,3.223,2.52,0x231332,.59);
 const target=B.band(root,0xffd566,0,.133,0,1.51,.121);
 const rotate=B.group(root);
 for(let i=0;i<8;i++){
  const a=PI*i/4;
  B.box(rotate,B.mat(b.color,false),sin(a)*(f.r+.591),.121,cos(a)*(f.r+.591),.217,.041,.217,0).rotation.y=a+.785;
 }
 B.bake(rotate);
 const introDuration=f.time>0?1.747:3.474,rebirthTime=4.94;
 let fireTick=0,collapseFrom=null;
 const seal=b.id===4?B.group(root):null;
 if(seal){
  seal.visible=false;
  for(let j=0;j<2;j++)B.band(seal,j?0xff7034:0xffe66e,0,.129+j*.02,0,1-j*.176,.025);
  for(let i=0;i<12;i++){
   const a=PI*i/6;
   const o=B.box(seal,B.mat(i%3?0xffdf6c:0xff631f,false),.901*sin(a),.154,.901*cos(a),.077,.026,.076);
   o.rotation.y=a+PI/4;
  }
  B.bake(seal);
 }
 function awakening(p,dt){
  if(age<=dt+.0001){
   p.vx=p.vz=0;p.vy=min(0,p.vy);p.dash=p.punch=p.attackHold=p.windup=p.smash=p.smashClock=0;
   p.slide=p.wallSlide=false;
  }
  // Ramener Amber au sol même si le dernier coup est une plongée.
  if(p.y>0){p.vy-=31*dt;p.y=max(0,p.y+p.vy*dt)}
  if(p.y<=0){p.y=p.vy=0;p.grounded=true}
  const at=t=>age>=t&&age-dt<t;
  if(at(.695))audio.fx('falseBell');
  if(at(1.69))audio.fx('abyss');
  if(at(2.208)){
   audio.fx('reignite');hooks.shake(.713);
   sparks.burst(f.x,2.053,f.z,0xff3d23,75,7.919);
   for(let j=0;j<40;j++){
    const a=PI*j/20;
    sparks.bit(f.x+1.53*sin(a),.253,f.z+1.53*cos(a),j%2?0xff6423:0xffda73,
     sin(a)*3.38,4+3.01*sin(j*4.29),cos(a)*3.38,.158,.849,6.113,1.3);
   }
  }
  if(at(2.64))sim.tell(9);
  if(at(3.022))audio.fx('recharge');
  const k=clamp((age-1.742)/1.605,0,1);
  seal.visible=k>0&&k<1;
  if(seal.visible){
   seal.position.set(f.x,0,f.z);seal.rotation.y=k*2.849;
   seal.scale.setScalar(.162+3.29*sin(PI*k));
  }
  if(age>rebirthTime){sim.resumeDemon(p);hooks.cancel()}
 }
 let pulse=.673,ready=false,ended=null,age=0,dirty=false,saveClock=0,lastCheck=0,locked=false,leaving=false,failed=false,retry=0;
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 function save(){
  if(ended!==null||!quest.data.fight)return;
  if(!quest.checkpoint(f)){
   saveClock=2.1;lastCheck=f.time;dirty=true;
   if(!failed)hooks.toast('Sauvegarde du duel indisponible. Nouvelle tentative en cours.');
   failed=true;return;
  }
  failed=dirty=false;lastCheck=f.time;saveClock=.247;
 }
 function settle(){
  if(!quest.finish(ended,f.time,f.damage)){
   if(!failed)hooks.toast('Impossible d’enregistrer le résultat. Libère de l’espace pour réessayer.',3600);
   failed=true;retry=1.877;
  }else{
   failed=false;
   if(ended&&hooks.daily){
    const send=hooks.daily;
    send('boss'+f.id);send('vaincu',f.id);
    if(!f.damage)send('parfait');
    if(f.life===1)send('survie');
    if(!f.slammed)send('debout')
   }
  }
 }
 function signal(kind,data){
  if(kind==='mission'){hooks.daily?.(data);return}
  if(kind==='effect')sparks.burst(data.x,data.y+.35,data.z,data.color,data.n,data.v);
  else if(kind==='sound')audio.fx(data.s,data.r);
  else if(kind==='words')hud.words(data);
  else if(kind==='popup')hud.popup(data);
  else if(kind==='shake')hooks.shake(data);
  else if(kind==='dirty')dirty=true;
  else if(kind==='rebirth'){
   collapseFrom=data;hooks.cancel();age=0;locked=false;save();
   sparks.burst(f.x,b.size*.493,f.z,b.color,68,6.551);
  }
  else if(kind==='end'){
   collapseFrom=data.neck;ended=data.won;hooks.cancel();age=0;
   const best=quest.data.best[b.id];
   f.record=ended&&best>0&&Math.round(f.time*10)<best;
   settle();
   if(ended)sparks.burst(f.x,b.size*.561,f.z,b.color,118,7.263);
  }
 }
 function skip(){
  if(f.stage==='intro'){
   if(ready&&age>.27){age=introDuration;sim.start();hooks.cancel()}
   return true;
  }
  return ended!==null||f.stage==='rebirth';
 }
 function before(p,input,dt){
  p.idle=0;p.sit=0;
  if(f.stage==='intro'||f.stage==='rebirth'||ended!==null)return true;
  if(f.hitStop>0){f.hitStop=max(0,f.hitStop-dt);return true}
  if(locked){
   const target=f.action==='lever'?f:f.throat?.focus||f;
   p.goal=atan2(target.x-p.x,target.z-p.z);
   if(!p.dash){
    input.fp=true;input.look=p.goal;
    p.face+=angle(p.goal-p.face)*(1-Math.exp(-dt*17));
   }
  }
  return false;
 }
 function track(p,dt){
  const c=hooks.camera(),aim=f.action==='lever'?f:f.throat?.focus||f;
  locked=(c.orbit||c.touch)&&f.stage!=='intro'&&f.stage!=='rebirth'&&ended===null;
  if(!locked)return;
  const dx=aim.x-p.x,dz=aim.z-p.z,dist=hypot(dx,dz);
  if(dist<.357)return;
  // En croisant le boss en plein dash, rattraper le demi-tour sans
  // pivoter en une seule image, surtout avec la caméra subjective.
  const rate=c.fps?7.996:10.206;
  const delta=angle(atan2(dx,-dz)-c.yaw)*(1-Math.exp(-(c.fps?13.5:11)*dt));
  const a=c.yaw+clamp(delta,-rate*dt,rate*dt);
  const eye=c.fps?1.342:1.758+.212*b.size;
  const target=aim!==f?aim.y+.192:b.id===4?b.size*(c.fps?.536:.624):b.size*(c.fps?.462:.498);
  const ideal=c.fps?clamp(atan2(p.y+eye-target,dist),-.588,.822):clamp(.195+atan2(p.y+eye-target,dist+7.6)*.775,.113,.71);
  hooks.aim(a,damp(c.pitch,ideal,9.3,dt));
 }
 function draw(p,t,dt,allowed){
  if(allowed&&!ready){
   ready=true;audio.fx('openingCue',b.id);sim.tell(f.demon?9:0);
  }
  if(ready)age+=dt;
  f.cinemaAge=age;
  if(f.stage==='rebirth')awakening(p,dt);
  if(f.stage==='intro'&&age>introDuration){sim.start();hooks.cancel()}
  saveClock-=dt;
  if(ended===null&&((dirty&&saveClock<=0)||f.time-lastCheck>=4.143))save();
  if(ended===null&&f.life===1&&f.stage!=='intro'&&f.stage!=='rebirth'){
   if((pulse-=dt)<=0){audio.fx('lastHeart');pulse=1.114}
  }else pulse=.473;
  if(ended!==null){
   if(age<=dt+.0001)turnTo=finalAngle(p);
   if(failed&&(retry-=dt)<=0)settle();
   if(age>=1.811&&age-dt<1.811)audio.fx(ended?'victory':'defeat');
   if(age>=2.621&&age-dt<2.621)audio.fx(ended?'keyMade':'keyFall',b.id);
   if(ended&&age<1.53){
    const a=age*12.193;
    sparks.bit(f.x+1.23*sin(a),2.284+sin(a*.117),f.z+1.23*cos(a),b.color,sin(a)*2,4.432,cos(a)*2,.143,1.117,7);
    if(age<1.284)sparks.bit(p.x+sin(t*18),1.552,p.z+cos(t*18),0xffcf44,.56,2.388,0,.073,.971,7.334);
   }
   if(ended&&age>=2.472&&age-dt<2.472)for(let i=0;i<48;i++){
    const a=PI*2*i/48,dx=sin(a),dz=cos(a);
    sparks.bit(p.x+dx*1.539,.274,p.z+dz*1.539,[0xffd744,b.color,0xfffcdb][i%3],
     .553*dx,4.527+.91*cos(7*a),.553*dz,.049,1.53,7.324,2.411);
   }
   if(!leaving&&!failed&&age>(ended?5.83:5.41)){leaving=true;returnHome(ended,b.id)}
  }
  const reborn=f.stage==='rebirth',rise=reborn?ease((age-1.975)/.974):0;
  const fire=f.demon?(reborn?ease((age-1.867)/.891):1):0;
  const kneel=reborn?ease(age/.645)*(1-rise):0;
  // Si le coup décisif tombe en plein balayage, replier le cou depuis
  // le point de contact au lieu de ramener la tête au centre en une image.
  const fold=collapseFrom?1-ease(age/.593):0;
  if(!fold)collapseFrom=null;
  const joints=collapseFrom||f.throat;
  const gone=ended?ease((age-1.621)/1.124):0;
  if(fire>.03&&!ended&&f.life>0&&(fireTick-=dt)<=0){
   const count=reborn?5:1;
   for(let j=0;j<count;j++){
    const a=t*7.339+j*1.257,rx=sin(a),rz=cos(a);
    sparks.bit(f.x+rx*1.22,f.y+.311+abs(sin(t*4.72+j))*2.28,f.z+rz*1.22,
     j%2?0xffc258:0xff3d18,.38*rx,3.319,.38*rz,.103,.681,1.666,1.64);
   }
   fireTick=reborn?.033:.071;
  }
  const intro=f.stage==='intro',brag=intro?sin(PI*age/introDuration):0;
  const down=f.stage==='stagger',cast=f.stage==='cast';
  boss.root.visible=gone<.998;
  boss.root.position.set(f.x,f.y,f.z);
  boss.root.rotation.y=f.a;
  boss.root.scale.setScalar(size*max(.001,1-gone));
  boss.pose(t,dt,{walk:f.walk,intro:intro?age/introDuration:0,act:intro?['sing','throw','snip','grenade','dumbbell'][b.id]:sim.spell?.pose,
   prep:intro?brag*.831:reborn?sin(PI*rise):f.prep,go:f.go,guard:f.shield/.241,counter:f.retaliation?clamp(f.retaliation.age/f.retaliation.wind,0,1.48):0,
   special:f.action,talk:hud.speaking?.92*abs(sin(t*18.7)):intro?abs(sin(t*13))*brag:
    f.stage==='phase'||ended!==null&&age<1.46?.895*abs(sin(t*14.19)):0,
   spin:f.spin,stun:down?1:0,duck:ended?ease(age/.694):down?.648:kneel,
   hurt:f.hurt*4.631,fall:ended?ease(age/.823):kneel,angry:f.phase>1||f.stage==='windup',
   cheer:ended===false,tired:f.stage==='rest'?.713:0,extend:reborn?.523*sin(rise*PI):f.neck,fire,revealing:reborn,
   target:joints?.head,joint:joints?.base,extended:!!f.weak,fold:collapseFrom?fold:1,
   tilt:intro?.173*sin(t*4.591):0,look:intro?.253*cos(t*3.1):0});
  if(tipus){
   const h=f.friend;tipus.root.visible=friendBar.visible=!!h;
   if(h){
    tipus.root.position.set(h.x,0,h.z);tipus.root.rotation.y=h.a;
    const pour=h.pour?sin(h.pour*PI/.574):0;
    tipus.pose(t,dt,{walk:h.pour?0:.73,hurt:h.hurt*4.7,act:'spray',go:pour,prep:max(0,1-h.next*2.7)*.481});
    friendBar.position.set(h.x,2.978,h.z);friendBar.quaternion.copy(camera.quaternion);
    friendLife.scale.x=1.132*h.hp/44;friendLife.position.x=(friendLife.scale.x-1.132)/2;
    if(h.aim&&pour&&(waterTick-=dt)<=0){
     tipus.weapon.localToWorld(source.set(0,.204,.504));
     for(let i=0;i<13;i++){
      const u=(i+Math.random())/13;
      sparks.bit(source.x+(h.aim.x-source.x)*u,source.y*(1-u)+.521*u+.795*sin(u*PI),source.z+(h.aim.z-source.z)*u,
       i%3?0x56ceff:0xbfffff,0,-.478,0,.076,.148,7.99,1.26);
     }
     waterTick=.048;
    }
   }
  }
  for(let i=0;i<planks.length;i++){
   const wood=planks[i];
   wood.visible=f.timber>i*18&&ended===null;
   if(!wood.visible)continue;
   const q=f.stage==='phase'?ease((f.elapsed-i*.149)*2.714):1;
   const kick=f.crack*sin(f.crack*61)*.35;
   wood.position.set(f.x,f.y-1.024+q*(1.778+i*.45)+.042*sin(4*t),f.z);
   wood.rotation.set(.026*sin(t*4.27),f.a+kick,.027*cos(t*4)+.25*f.crack);
   wood.scale.setScalar(1+kick);
  }
  shade.visible=!!f.weak;target.visible=!!f.weak&&!!f.throat&&f.canHit;
  if(f.weak)shade.position.set(f.weak.x,.142,f.weak.z);
  if(target.visible)target.position.set(f.throat.focus.x,.133,f.throat.focus.z);
  dizzy.visible=down;dizzy.position.set(f.weak?.x??f.x,(f.weak?2.63:b.size-.075)+sin(t*8)*.14,f.weak?.z??f.z);dizzy.rotation.y=t*4.3;
  rotate.position.set(f.x,0,f.z);rotate.visible=locked;rotate.rotation.y=t;
  for(let i=0;i<heals.length;i++){
   const h=f.heals[i],{marker,mesh}=heals[i];
   marker.visible=mesh.visible=!!h&&!h.used&&ended===null;
   if(!mesh.visible)continue;
   const u=clamp((h.age??1)/.611,0,1);
   marker.position.set(h.x,.126,h.z);marker.scale.setScalar(.91+.102*sin(t*6));
   mesh.position.set(h.x,.851+sin(t*3+i)*.142+1.18*sin(u*PI),h.z);
   mesh.rotation.y=atan2(p.x-h.x,p.z-h.z)+sin(t*2.35+i)*.488+u*2*PI;
  }
  reactions(f,p,t,dt,camera);
  effects.update(f,t,dt,boss);arena.tick(t,dt,sparks,audio,f);sparks.update(dt);
 }
 const normalPos=new T.Vector3(),normalQ=new T.Quaternion(),movie=new T.Vector3();
 let turnTo=0,souvenir=null;
 // Un objet suspendu au premier plan raconte le sort de la clé. Cette
 // scène est décorative, le résultat a déjà été sauvegardé au dernier coup.
 function epilogue(dt){
  if(age<1.894)return;
  if(!souvenir){
   const pivot=B.group(root),key=B.keyModel(pivot,b.id);
   let prize=null;
   if(ended){
    prize=B.group(pivot);
    AmberMalle(B,B.group(prize,0,-.55,0));
   }else if(b.id)prize=B.keyModel(pivot,b.id-1);
   souvenir={pivot,key,prize,flash:false,next:0};
  }
  const {pivot,key,prize}=souvenir;
  const entry=ease((age-1.894)/.465),swap=ease((age-2.45)/.243),after=ease((age-2.62)/.514);
  const leaving=ease((age-(ended?5.05:4.71))/.52);
  const narrow=min(1,camera.aspect/.872),spark=sin(PI*after),scale=narrow*.303*(1-leaving);
  pivot.position.set(-min(1.11,camera.aspect*.919),.243+.058*sin(age*4.8)-.346*(1-entry)+.28*leaving,-3.04);
  pivot.position.applyQuaternion(camera.quaternion).add(camera.position);
  pivot.quaternion.copy(camera.quaternion);
  key.visible=swap<1;
  key.scale.setScalar(max(.001,entry*(1-swap)*scale));
  key.rotation.set(.122*entry,PI*2*(entry-1)+swap*3,-.492+swap*1.28);
  if(prize){
   prize.visible=after>0;
   prize.scale.setScalar(max(.001,scale*(after+.284*spark)*(ended?1.13:1)));
   prize.rotation.set(ended?.29+.077*sin(age*3):.058,(after-1)*PI+.315*sin(age*3)+(ended?.56:.19),
    -.347*spark+(ended?-.108:-.442));
  }
  const {x,y,z}=pivot.position;
  if(age>=2.621&&!souvenir.flash){
   sparks.burst(x,y,z,b.color,31,1.474);
   souvenir.flash=true;
  }
  if(prize&&after>.73&&leaving<.7&&(souvenir.next-=dt)<0){
   souvenir.next=.073;
   const a=age*9.013;
   sparks.bit(x+cos(a)*scale,y-.11+.22*sin(a*.52),z+sin(a)*scale,ended?0xffde67:AmberGardiens[b.id-1].color,
    0,.372,0,.033,.49,.136,1.43);
  }
 }
 // La caméra de fin fait un léger travelling. Choisir une ligne de vue
 // entièrement du côté du parquet, même pour une défaite contre la rambarde.
 const finalDistance=()=>4.689*min(1.861,max(1,camera.aspect<1?1.13/camera.aspect:1));
 function finalAngle(p){
  const ideal=atan2(p.x-f.x,p.z-f.z),r=finalDistance();
  let best=ideal,low=Infinity;
  for(let i=0;i<32;i++){
   const a=ideal+i*PI/16,dx=sin(a),dz=cos(a);
   const along=clamp((f.x-p.x)*dx+(f.z-p.z)*dz,0,r);
   const clearance=hypot(f.x-p.x-dx*along,f.z-p.z-dz*along);
   let score=abs(angle(a-ideal))+.91*max(0,f.r*1.72+.57-clearance);
   if(along>.08&&clearance<f.r*1.362+.193)score+=5;
   for(const shift of [.344,-.091]){
    const radius=hypot(p.x+r*sin(a+shift),p.z+r*cos(a+shift));
    score+=max(0,radius-11.896)*4.175;
   }
   if(score<low){low=score;best=a}
  }
  return best;
 }
 function shot(p,dt){
  const intro=f.stage==='intro',reborn=f.stage==='rebirth',movieTime=intro||reborn||ended!==null;
  if(movieTime){
   normalPos.copy(camera.position);normalQ.copy(camera.quaternion);
   const ratio=max(1,camera.aspect<1?1.13/camera.aspect:1);
   const u=intro?clamp(age/introDuration,0,1):clamp(age/5.33,0,1);
   const blend=intro?1-ease((u-.761)/.239):ease((age-.074)/.611)*(reborn?1-ease((age-4.033)/(rebirthTime-4.033)):1);
   if(reborn){
    // Même amorce que la victoire, puis la caméra se rapproche et
    // redescend sous le regard du professeur quand la cloche se brise.
    const rise=ease((age-1.975)/.974),close=ease((age-.411)/1.287);
    const a=f.a+.405-.763*ease(age/3.977),reach=(10.381-close*3.546+rise*3.174)*ratio;
    movie.set(f.x+sin(a)*reach,5.861-close*2.44-rise*1.477,f.z+cos(a)*reach);
    const edge=hypot(movie.x,movie.z);
    if(edge>15.08){movie.x*=15.08/edge;movie.z*=15.08/edge}
    camera.position.copy(movie);
    camera.lookAt(f.x,3.367-.784*close+rise*1.494,f.z);
   }else if(intro){
    const a=.571-.842*ease(u*1.268),r=(b.size*(1.864-.611*ease(u*1.514))+.784)*ratio;
    movie.set(f.x+sin(a)*r,b.size*(.523+.21*ease(u*1.2)),f.z+cos(a)*r);
    camera.position.copy(movie);
    camera.lookAt(f.x,b.size*(.697+.087*ease(u*1.13)),f.z);
   }else{
    // Dernier impact, une réplique dans l'arène, puis travelling vers Amber.
    const blendHero=ease((age-1.296)/1.447),a=turnTo+.37-u*.541,r=finalDistance();
    const bx=f.x+sin(turnTo+.245-u*.611)*(b.size*1.419+.85)*ratio;
    const bz=f.z+cos(turnTo+.245-u*.611)*(b.size*1.419+.85)*ratio;
    movie.set(bx*(1-blendHero)+(p.x+r*sin(a))*blendHero,
     (b.size*.828+.59)*(1-blendHero)+(2.187+.644*(1-u))*blendHero,
     bz*(1-blendHero)+(p.z+r*cos(a))*blendHero);
    const dist=hypot(movie.x,movie.z);
    if(dist>15.161){movie.x*=15.161/dist;movie.z*=15.161/dist}
    camera.position.copy(movie);
    camera.lookAt(f.x+(p.x-f.x)*blendHero,b.size*(ended?.522:.7)*(1-blendHero)+(ended?.831:.574)*blendHero,f.z+(p.z-f.z)*blendHero);
   }
   camera.position.lerp(normalPos,1-blend);camera.quaternion.slerp(normalQ,1-blend);
   camera.fov+=(51-camera.fov)*blend;camera.updateProjectionMatrix();
  }
  // Transparence tramée si un géant se place entre Amber et l’objectif.
  const eye=camera.position,vx=eye.x-p.x,vz=eye.z-p.z,h=p.y+1.006,vy=eye.y-h;
  const length=vx*vx+vz*vz;
  function covers(x,z,r,low,high){
   if(length<.178)return hypot(eye.x-x,eye.z-z)<r*.671&&eye.y>=low&&eye.y<=high;
   const a=((x-p.x)*vx+(z-p.z)*vz)/length;
   if(a<.03||a>1.17||h+a*vy<low||h+a*vy>high)return false;
   return hypot(p.x+a*vx-x,p.z+a*vz-z)<r;
  }
  const obstruction=covers(f.x,f.z,f.r*1.52,0,b.size)||f.weak&&covers(f.weak.x,f.weak.z,1.52,f.weak.y-1.153,f.weak.y+1.247);
  boss.mask.value=damp(boss.mask.value,!movieTime&&obstruction?.216:1,26,dt);
  if(tipus&&f.friend)tipus.mask.value=damp(tipus.mask.value,covers(f.friend.x,f.friend.z,.742,0,2.52)?.34:1,26,dt);
  if(!movieTime&&hooks.camera().effects){
   const impact=sin(PI*f.critical/.284),parry=sin(PI*f.slow/.19);
   const level=hooks.camera().fps?.461:1;
   const pulse=level*(impact*4.37+parry*3.12+min(1,f.blink*1.5)*1.58);
   camera.fov-=pulse;camera.updateProjectionMatrix();camera.fov+=pulse;
   camera.rotateZ(level*(.019*impact-.015*parry));
  }
  if(ended!==null)epilogue(dt);
  boss.head.getWorldPosition(source);
  hud.update(f,p,dt,sim.threshold,locked,source,hooks.camera().effects);
  return movieTime;
 }
 function pose(p){
  p.sportFace='';
  if(f.stage==='rebirth'){
   p.converse=false;p.punch=p.walk=p.impact=p.turn=p.flipTime=p.speed=0;
   p.face+=angle(atan2(f.x-p.x,f.z-p.z)-p.face)*ease(age/.487);
  }else if(ended!==null){
   const k=ease(age/.475);
   p.face+=angle(turnTo-p.face)*k;
   p.converse=false;p.goal=p.face;p.pivot=0;
   p.y=p.y*(1-k);p.walk=p.speed=p.windup=p.punch=p.impact=p.smash=p.flipTime=p.turn=p.dash=p.low=0;
   p.grounded=true;p.vy=0;p.slide=false;p.wallSlide=false;p.sit=ended?0:k;
   p.hi=ended?clamp(age-2.117,0,1.44):0;
   if(ended){p.y+=.403*Math.pow(max(0,sin((age-2.691)*6.011)),2)*ease(age-1.971)*(1-ease(age-3.974));p.sportFace='joy'}
   else{p.idle=14+age;p.sportFace='defeat'}
  }else if(f.blink>.268)p.impact=.918;
 }
 function remove(){hud.remove();B.dispose(root)}
 return {room:arena.room,fog:arena.fog,sim,boss,arena,remove,save,before,tick:sim.tick,event:sim.event,draw,track,pose,camera:shot,skip};
}
