'use strict';
// L’arène n’est construite que lorsque la sixième clé est engagée.
function AmberDernierService(T,scene,camera,quest,audio,hooks,returnHome){
 const {PI,abs,sin,cos,min,max,hypot,atan2}=Math,{angle,clamp,damp}=SnowMotion;
 const unit=x=>clamp(x,0,1),ease=x=>unit(x)**2*(3-2*unit(x)),lerp=(x,y,k)=>x+(y-x)*k;
 const sim=AmberService(quest.data.fight,signal),{f,b}=sim;
 const B=AmberTaillerie(T),{mat,box,ball,stone,cyl,ring,star,group,bake}=B;
 const root=group(scene),pieces=AmberConfiserie(T,B),sparks=AmberEtincelles(T,root,518);
 const arena=AmberCosmos(T,B,root,sim,sparks,pieces),boss=pieces.chef(root),rocket=pieces.rocket(root),cab=pieces.controls(root);
 const souffle=AmberSouffle(T,B,root),parcel=pieces.flyingChest(root);
 const action=AmberArtillerie(T,B,root,sim,pieces,sparks,boss),hud=AmberServiceHUD(T,sim,camera,audio);
 root.visible=false;
 const V=(...v)=>new T.Vector3(...v),a=V(),l=V(),v=V();
 const anchor=group(root);
 const relics=AmberSorts.map(({color},i)=>{
  const base=group(anchor),g=group(base),halves=group(base);
  const gold=0xf6ac48,ivory=0xfff8d3,pearl=mat(ivory,false),dark=0x291e3c,shine=mat(color,false);
  // Un insigne en relief, reconnaissable à la silhouette même au contre-jour.
  for(const side of [-1,1]){
   const wing=group(g);
   if(i===0){
    for(let n=0;n<3;n++){
     const x=side*(.291+.119*n),y=.219-.142*n;
     box(wing,gold,x,y,0,.39,.136,.124,side*.53);
     box(wing,pearl,x+.03*side,y+.024,.081,.323,.063,.039,side*.53)
    }
   }else if(i===1){
    for(let j=0;j<2;j++){
     const h=group(wing,.417*side,.215*(j?1:-1),0);
     h.rotation.z=side*(j?-.69:.69);
     B.facet(h,0x542a8d,0,0,0,.205,.571,.177,'bevel');
     B.facet(h,shine,0,0,.102,.127,.483,.076,'bevel');
     box(h,pearl,0,0,.162,.024,.361,.031)
    }
   }else{
    for(let j=0;j<3;j++){
     const h=group(wing,side*(.266+.111*j),.18-.178*j,0);
     h.rotation.z=-side*(.097+j*.38);
     B.facet(h,0xb4413e,0,.016,0,.268,.811,.22,'gem');
     B.facet(h,shine,0,.016,.063,.171,.711,.191,'gem')
    }
   }
  }
  for(const c of [0,[0,1.336,1.865][i]])ring(g,gold,0,0,0,.394,.153).rotation.y=c;
  B.facet(g,dark,0,0,0,.598,.598,.241,'bevel').rotation.z=PI*.25;
  B.facet(g,shine,0,0,.115,.484,.485,.224,'bevel').rotation.z=PI*.25;
  star(g,0,0,.247,.251,ivory);
  for(let j=0;j<9;j++){
   const h=group(halves);h.rotation.z=j*PI*2/9;
   box(h,shine,.69,0,0,.093,.093,.077,PI/4);
   if(!(j%3))star(h,.795,0,0,.102,ivory);
  }
  bake(g);bake(halves);
  return {base,g,halves}
 });
 const magicLight=new T.PointLight(0xffdf8d,0,4.545,2);root.add(magicLight);
 let sigil=null;
 const sphere=stone(root,new T.MeshBasicMaterial({color:0xff9a47,transparent:true,opacity:.66,depthWrite:false}),0,0,0,1,1,1,2);
 const blast=ring(root,mat(0xffed96,false),0,0,0,1,.021);
 const fireball=group(root,0,0,-23),core=stone(fireball,mat(0xfff9d5,false),0,0,0,1,1,1,1);
 const flares=Array.from({length:22},(_,i)=>stone(fireball,[0xffb03e,0xff583a,0xffe187,0xff8831][i%4],0,0,0,1,1,1,1));
 const fronts=Array.from({length:3},(_,i)=>{
  const o=group(root);
  ring(o,mat([0xffdb64,0xff7974,0xfff6df][i],false),0,0,0,1,.022+i*.007);
  for(let n=0;n<12;n++){
   const k=n*PI/6;
   stone(o,mat(i===2?0xfff5bc:0xffb535,false),cos(k),sin(k),0,.049,.043,.037)
  }
  bake(o);o.visible=false;return o
 });
 const plume=group(rocket.root);
 for(let i=0;i<3;i++){
  const o=group(plume,(i-1)*.753,.498,0);
  ring(o,mat(i===1?0xffe267:0x9fe5ff,false),0,0,0,i===1?.439:.177,.184).rotation.x=PI*.5;
  for(let j=0;j<4;j++)stone(o,mat(j%2?0xff7645:0xffc665,false),.177*sin(j*PI/2),-.79,.177*cos(j*PI/2),.097,.967,.097)
 }
 bake(plume);
 const slot=sim.dock,mark={slot,key:'rocket',label:'Décoller'};
 const ember=mat(0xffce84,false);
 const engine=group(rocket.root);
 for(let j=0;j<4;j++)ball(engine,ember,.411*cos(j*PI/2),-.068,.411*sin(j*PI/2),.146,.372,.138);
 bake(engine);
 const flashLight=new T.PointLight(0xffccaf,0,12,2);root.add(flashLight);
 const halos=[];
 const followQ=new T.Quaternion(),lookMx=new T.Matrix4(),up=V(0,1,0);
 let ready=false,pending=false,settled=false,leaving=false,failed=false,outcome=null,age=0,lightTimer=0,wait=0,saveIn=0,since=0,t=0;
 let at=0,shotOrigin={x:0,y:0,z:0,face:PI},lastPlayer=null,paused=false,hideAmber=false,flightPose=0,lever=0;
 const placeBoss=(x,y,z,s,face=0)=>{
  boss.root.position.set(x,y,z);boss.root.scale.setScalar(s/2.97);boss.root.rotation.set(0,face,0,'YXZ')
 };
 function settle(){
  if(settled||outcome===null)return;
  if(!quest.finish(outcome,f.time,f.damage)){
   if(!failed)hooks.toast('Résultat en attente. Vérifie le stockage local.');
   failed=true;wait=1.86;return
  }
  failed=false;settled=true;pending=false;
  if(outcome&&hooks.daily){
   hooks.daily('boss5');hooks.daily('vaincu',5);
   if(!f.damage)hooks.daily('parfait');
   if(f.life===1)hooks.daily('survie');
   if(!f.slammed)hooks.daily('debout')
  }
 }
 function save(){
  if(outcome!==null){settle();return}
  if(!ready||!quest.data.fight)return;
  if(!quest.checkpoint(f)){
   pending=true;saveIn=1.843;
   if(!failed)hooks.toast('Sauvegarde en attente. Vérifie le stockage local.');
   failed=true;return
  }
  pending=false;failed=false;saveIn=.285;since=0
 }
 function playImpact(cue,pan=0,level=1){
  audio.fx('cosmos',{cue,pan,level})
 }
 function signal(k,data){
  if(k==='sample'){
   const {cue,x,z}=data;
   if(!lastPlayer||!Number.isFinite(x)||!Number.isFinite(z)){playImpact(cue);return}
   // En vol, c'est la position à l'écran qui localise l'astéroïde.
   if(f.stage==='flight'){playImpact(cue,clamp((x-f.ship.x)*.112,-.76,.76));return}
   const yaw=hooks.camera().yaw,dx=x-lastPlayer.x,dz=z-lastPlayer.z,d=hypot(dx,dz);
   const pan=.72*(cos(yaw)*dx+sin(yaw)*dz)/max(3,d);
   playImpact(cue,pan,clamp(1.09-.028*d,.45,1));return
  }
  if(k==='cancel'){hooks.cancel();return}
  if(k==='sound'){audio.fx(data.s,data.v);return}
  if(k==='shake'){hooks.shake(data);return}
  if(k==='burst'){sparks.burst(data.x,data.y,data.z,data.c,data.n,data.k);return}
  if(k==='dirty'){pending=true;return}
  if(k==='film'){
   at=0;
   if(lastPlayer){
    const p=lastPlayer;shotOrigin={x:p.x,y:p.y,z:p.z,face:p.face}
   }
   if(data==='lift')audio.fx('counterWind',1);
   if(data==='ring'||data==='join'){playImpact('seal');sparks.burst(f.x,f.size*.958,f.z,b.color,68,8.664)}
   if(data==='lose'&&shotOrigin.y<-.3&&f.deck.length){
    const dist=o=>hypot(shotOrigin.x-o.x,shotOrigin.z-o.z);
    const safe=f.deck.filter(o=>!o.hole&&!o.center&&!o.cut).sort((a,b)=>dist(a)-dist(b))[0];
    if(safe){shotOrigin.x=safe.x;shotOrigin.y=safe.h;shotOrigin.z=safe.z}
   }
   if(data==='win'||data==='lose')audio.fx(data==='win'?'victory':'defeat',1);
   if(data==='turbo')audio.fx('metalCall',1);
   if(data==='flee')playImpact('rumble');
   if(data==='launch')audio.fx('gate',1)
  }
  if(k==='enter'){
   hooks.aim(0,hooks.camera().fps?0:data==='circle'?.262:data==='table'?.321:data==='orbit'?.171:.207);
   if(data==='flight'||data==='turbo')hooks.aim(0,0);
   if(data==='orbit'||data==='circle'||data==='table')audio.fx('opened',1);
  }
  if(k==='save')save();
  if(k==='film'&&['lift','ring','join','flee','launch','turbo'].includes(data)){
   save()
  }
  if(k==='finish'){
   // Le record précédent doit être lu avant que le coffre ne soit enregistré.
   const best=quest.data.best[f.id];
   f.record=data&&best>0&&Math.max(1,Math.round(f.time*10))<best;
   outcome=data;settle();return
  }
  if(k==='exit'){
   if(!settled||leaving)return;
   leaving=true;returnHome(outcome,5);return
  }
  hud.notify(k,data)
 }
 function prompt(p){return sim.canBoard(p)?mark:null}
 function before(p,i,dt){
  lastPlayer=p;return sim.before(p,i,dt,hooks.camera())
 }
 function track(p,dt){
  if(f.movie||!ready||f.phase===4||f.returning)return;
  const c=hooks.camera();
  // Lors du saut final, le regard passe des épaules au sommet du crâne.
  // Une fois à la verticale on garde le dernier azimut, sans demi-tour.
  if(c.fps&&f.head&&(f.blink||p.y>4.41&&f.focus)){
   const dx=f.x-p.x,dz=f.z-p.z,d=hypot(dx,dz);
   const toward=d>.44?angle(atan2(dx,-dz)-c.yaw):0;
   const look=clamp(atan2(p.y+1.31-f.size+.25,max(.11,d)),-.813,1.465);
   hooks.aim(c.yaw+toward*(1-Math.exp(-9.44*dt)),damp(c.pitch,look,12.048,dt));return
  }
  if(!f.focus||f.blink)return;
  const q=sim.target(p),dx=q.x-p.x,dz=q.z-p.z,dist=hypot(dx,dz);
  if(dist<.537||f.head&&p.y>4.41)return;
  const pace=1-.78*ease((f.capture-.21)/.52);
  const diff=angle(atan2(dx,-dz)-c.yaw),rate=(c.fps?7.891:9.913)*dt*pace;
  const goal=c.fps?clamp(atan2(p.y+1.315-q.y,dist),-.873,1.19):
    clamp(.144+atan2(p.y+3.274-q.y,dist+6.531),-.301,.816);
  hooks.aim(c.yaw+clamp(diff*(1-Math.exp(-11.25*dt)),-rate,rate),damp(c.pitch,goal,10.129,dt))
 }
 function effect(x,y,z,c,n=45,force=7){
  sparks.burst(x,y,z,c,n,force);flashLight.color.set(c);flashLight.position.set(x,y,z);lightTimer=.38
 }
 function cue(m,u){
  const atTime=h=>at<h&&u>=h;
  const fx=(a,s,v=1)=>{if(atTime(a))audio.fx(s,v)};
  const pop=(a,cue,pan=0,level=1)=>{if(atTime(a))playImpact(cue,pan,level)};
  if(m==='pipe'){
   fx(.21,'gardenLatch');fx(.467,'spring');fx(.629,'leap');
   if(atTime(.658))effect(0,1.43,9.33,0x8feb68,32,5);
   fx(1.43,'starWing');fx(2.26,'lootLand',0);fx(2.93,'door')
  }
  if(m==='lift'){
   if(atTime(.154))hud.notify('say',0);
   fx(.851,'metalCall');fx(1.53,'counterWind');fx(1.915,'ironFall');
   if(atTime(2.168)){
    audio.fx('landingBoss',1);hooks.shake(.991);effect(0,.419,-6,0xffcb69,87,10);
   }
   pop(2.26,'rock');pop(2.522,'shower',-.56);pop(2.891,'break',.59);
   pop(3.022,'blast',.24);pop(3.481,'fault',-.38,.79);fx(3.796,'abyss');
   pop(4.302,'rumble',.39,.59);fx(4.514,'starWish');
   if(atTime(5.831)){effect(.76,.67,-.979,0x62dafa,35,3.8);audio.fx('sparkLock',1)}
   fx(6.383,'starMeet');pop(7.121,'spark');
   if(atTime(7.698)){effect(.41,1.11,.02,0x88eaff,58,5.6);audio.fx('phaseUp',1)}
   pop(8.019,'fault');pop(8.318,'shower',.43);fx(8.721,'starLaunch');
   fx(9.787,'arenaAir',1);fx(10.773,'starWing');
   fx(11.301,'leap');fx(12.159,'ironFall');fx(12.743,'keyMade',3);
   if(atTime(13.104)){audio.fx('slam',1);effect(0,.079,6.1,0x91f7ff,38,6.7)}
  }
  if(m==='ring'||m==='join'){
   if(atTime(.306)){hud.notify('say',m==='ring'?6:5);audio.fx('phaseUp',1)}
   pop(.39,'direct');pop(.96,'blast');pop(1.273,'rumble',.35);
   if(atTime(1.69)){playImpact('break');hooks.shake(.541)}
   fx(2.076,'reversal');fx(2.743,'abyss');pop(3.836,'shower',-.44,.66);pop(4.416,'rock',.39,.82);
   if(atTime(5.091)){
    effect(0,.177,0,m==='ring'?0xffdf8d:0xf19750,67,7.63);
    audio.fx(m==='ring'?'landingBoss':'ironHit',1)
   }
   if(m==='ring')for(let j=0;j<3;j++)pop(5.163+j*.36,'spike',(j-1)*.52);
   else{pop(5.184,'rock');pop(5.499,'fault')}
   fx(6.351,'landingBoss');fx(6.783,'sparkLock');fx(7.06,'phaseUp')
  }
  if(m==='flee'){
   if(atTime(.14)){hud.notify('say',7);effect(0,6.127,0,0xffd76c,64,5)}
   pop(.391,'direct');pop(.848,'break');fx(1.233,'counterWind');
   if(atTime(1.583)){audio.fx('abyss',1);effect(0,2,0,0xffd45e,92,8)}
   pop(1.842,'blast');pop(2.518,'salvo',.34);pop(3.018,'rumble');fx(3.138,'lootLand',0);
   if(atTime(3.826)){
    audio.fx('reignite',1);hooks.shake(.196);effect(0,.513,slot.z,0xffc68c,42,3.8)
   }
   fx(4.062,'pcBoot');fx(4.523,'steamCue');fx(5.072,'gardenLatch')
  }
  if(m==='launch'){
   const b=sim.boarding;
   fx(.101,'gardenLatch');fx(.289,'gardenDoor');fx(.394,'jump');
   fx(1.068,'lootLand',0);fx(1.343,'ratchet');fx(1.893,'steamCue');
   fx(2.218,'gardenDoor');fx(2.612,'ironHit');fx(2.743,'pcBoot');fx(b+1.858,'crank');
   if(atTime(b+2.219)){playImpact('engine');hooks.shake(.86);effect(0,.211,slot.z,0xffcb7a,88,9)}
   pop(b+2.727,'blast');pop(b+3.15,'shower',-.53,.62);fx(b+3.671,'abyss');fx(b+4.134,'starLaunch');fx(b+4.433,'reversal')
  }
  if(m==='lose'){
   if(f.stage==='flight'){
    pop(.039,'blast');fx(.446,'steamCue');fx(.693,'fuse');fx(1.133,'abyss')
   }else{fx(.28,'ouch');fx(.77,'lootLand',0);fx(1.71,'gardenLatch')}
   fx(2.849,'metalCall')
  }
  if(m==='win'){
   fx(.369,'starWing');fx(1.054,'steamCue');fx(1.783,'lootLand',0);
   fx(2.214,'starMeet');fx(3.127,'bottleClink')
  }
  if(m==='turbo'){
   pop(.246,'fault',-.2,.59);fx(1.02,'steamCue');fx(1.891,'pcDrive');fx(2.272,'fuse',1);
   fx(2.784,'metalCall');fx(3.026,'gardenLatch');
   for(let j=0;j<3;j++)fx(3.146+.114*j,'ratchet',1);
   fx(3.476,'ironHit');fx(3.596,'recharge');fx(4.026,'phaseUp');
   fx(4.423,'gardenDoor');fx(4.793,'jump');fx(5.39,'starWing');
   pop(5.998,'engine');pop(6.463,'asteroid');pop(6.79,'rumble',-.28);
   if(atTime(6.435))hud.notify('say',0);
   fx(7.633,'reversal');fx(8.028,'counterWind');
   if(atTime(8.414)){effect(0,0,-23,0xffb55e,173,16);playImpact('turbo');hooks.shake(.967)}
   pop(8.707,'shower',-.48,.74);pop(9.066,'shower',.56,.68);fx(9.327,'abyss');
   fx(9.661,'reversal');fx(10.714,'starLaunch');fx(12.756,'starWish')
  }
  at=u
 }
 function draw(p,time,dt,allowed){
  lastPlayer=p;
  if(!ready){
   // Préparer le tout premier plan derrière le volet, même sur une image lente.
   ready=true;sim.start(p)
  }
  if(!allowed&&age===0){arena.frame(time,p,boss);return}
  if(leaving)return;
  paused=false;t=time;age+=dt;wait-=dt;saveIn-=dt;since+=dt;
  if(f.movie)sim.advance(p,dt);
  if(leaving)return;
  if(!settled&&outcome!==null&&wait<=0)settle();
  if((pending||since>2.437)&&saveIn<=0&&outcome===null)save();
  if(f.movie)cue(f.movie,f.u);
  lightTimer=max(0,lightTimer-dt);flashLight.intensity=lightTimer*67;
  if(age>5.741){
   age=0;audio.fx('arenaAir',f.phase===0?2:f.phase===4?3:1)
  }
  sparks.update(dt);
  arena.frame(t,p,boss)
 }
 function spell(i,x,y,z,s=1,yaw=0,roll=0){
  anchor.visible=s>.002;anchor.position.set(x,y,z);
  if(!anchor.visible)return;
  magicLight.color.setHex(AmberSorts[i].color);magicLight.position.copy(anchor.position);
  magicLight.intensity=4.687*s;
  anchor.scale.setScalar(max(.001,s));anchor.rotation.set(.122*sin(t*4.73),yaw,roll,'YXZ');
  for(const [index,o] of relics.entries()){
   o.base.visible=index===i;
   if(o.base.visible){o.halves.rotation.z=t*(i===1?-2.64:2.182);o.g.rotation.y=.237*sin(t*4.287)}
  }
  const theta=t*24.61;
  sparks.bit(x+s*.61*cos(theta),y+s*.52*sin(theta),z+.11,AmberSorts[i].color,.371*cos(theta),.968,.39*sin(theta),.063,.526,.614);
 }
 function shipPlace(x,y,z,k,drive=0,bank=0){
  rocket.root.visible=true;rocket.root.position.set(x,y,z);
  rocket.hatch.rotation.y=0;rocket.lock.visible=true;
  rocket.root.rotation.set(-PI*.5*k,bank*.19,bank,'ZXY');
  rocket.fire.visible=engine.visible=plume.visible=drive>.01;
  plume.scale.y=.652+drive*.411+.123*cos(t*24);
  rocket.fire.scale.set(1,drive*(.91+.135*sin(t*39)),1)
 }
 function position(p,x,y,z,face=PI){
  Object.assign(p,{x,y,z,ground:y,face,goal:face,walk:0,vx:0,vy:0,vz:0,speed:0,smash:false,dash:0,slide:false,low:0,turn:0,flipTime:0,grounded:true,sit:0,land:0,impact:0,punch:0,windup:0})
 }
 function shot(x,y,z,X,Y,Z,fov=57){
  a.set(x,y,z);l.set(X,Y,Z);camera.position.copy(a);camera.lookAt(l);
  camera.fov=fov+clamp((1.37-camera.aspect)*17,0,16);camera.updateProjectionMatrix()
 }
 function delivery(p,u){
  // L'arrivée est calculée dans le plan de la caméra. Le coffre entre
  // depuis le bord droit quelle que soit la largeur de la fenêtre.
  const k=ease(u/4.813),pan=ease((u-.368)/1.517),fly=unit((u-.316)/1.486);
  const approach=1-(1-fly)**2,rest=max(0,u-1.802);
  const narrow=unit((1.13-camera.aspect)/.651);
  const span=2.284-.166*narrow;
  const bob=.151*sin(3.562*rest)*ease(rest/.56);
  const catchUp=.274*Math.exp(-2.914*rest)*sin(7.571*rest);
  const turn=ease((u-1.042)/.711)*(1-ease((u-2.418)/.731));
  boss.root.visible=false;
  position(p,0,-7.2-2.619*k,-17,.401-PI*(1-ease(u/.883))+.573*turn+.108*sin(u*3));
  p.grounded=false;flightPose=1-.37*pan;
  const cx=1.645+1.568*k,cz=6.463+1.227*k,yaw=atan2(cx,cz);
  const right=cos(yaw),rear=sin(yaw),look=.924*pan;
  shot(cx+look*right,p.y+2.858+.713*k,-11.973+1.227*k-look*rear,
    look*right,p.y+.196+.356*pan,-18.436-look*rear,52-7*k+9*narrow);
  const box=parcel.root;box.visible=u>.316;
  if(!box.visible)return;
  const edge=max(5.34,1.316+camera.aspect*Math.tan(camera.fov*PI/360)*8.55);
  const x=span+(edge-span)*(1-approach)-catchUp;
  const h=1.009+1.726*(1-approach)-.821*sin(fly*PI)+bob+.807*catchUp;
  const depth=1.642*(1-approach);
  box.position.set(x*right-rear*depth,p.y+h,p.z-x*rear-right*depth);
  box.rotation.set(-.084+.071*sin(4*rest),yaw-.264+2*PI*approach+.096*sin(3*rest),
    -.082+.454*sin(2*PI*fly)-.526*catchUp+.058*sin(3.562*rest),'YXZ');
  box.scale.setScalar(1.023+.066*pan-.11*narrow);
  for(let i=0;i<2;i++){
   const flap=sin(14.98*min(u,1.802)+7.158*rest);
   parcel.wings[i].rotation.z=(i?1:-1)*(.33+(.513-.212*approach)*flap)
  }
  const gleam=sin(PI*unit((u-1.886)/.698));
  parcel.seal.scale.setScalar(.741+.728*gleam+.069*sin(6.11*u));
  for(let i=0;i<3;i++){
   const spark=parcel.stars[i],flash=max(0,cos(5.044*rest-2.174*i));
   spark.scale.setScalar(.136*flash**5+.001);spark.rotation.z=rest*2.7
  }
  magicLight.position.copy(box.position);magicLight.position.z+=.73;
  magicLight.color.setHex(0xffc463);magicLight.intensity=.457+.679*gleam;
  if(fly<1||rest<.556){
   const b=box.position;
   for(const s of [-1,1])sparks.bit(b.x+.423*s,b.y+.212*sin(41*u+s),b.z-.218,
    s>0?0xffdb77:0x9dffff,1.116+sin(25*u),.581*cos(22*u),-.533,.059,.418,.247)
  }
 }
 function animate(p,u,m,pose){
  const s=(a,d)=>ease((u-a)/d),sinArc=(a,d)=>sin(PI*unit((u-a)/d));
  const A=shotOrigin,fly=f.stage==='flight',rock=f.ship;
  const effects=hooks.camera().effects;
  if(m==='pipe'){
   const k=s(.662,1.614),v=s(.058,4.212);
   position(p,0,1.296+sinArc(.49,1.768)*1.898-1.296*s(1.379,.878),9.33-1.79*k);
   p.ground=0;p.face=PI+2*PI*k;p.grounded=u>2.267;p.vy=9.62*cos(PI*k);
   p.land=unit(1-(u-2.27)/.327)*.282*s(2.237,.03);
   shot(4.321*(1-v),2.792+1.508*v,14.14+.477*v,.241*(1-v),2.316-.483*v,9-9.83*v,56+v*8);
   if(u<.447)hideAmber=true;
   return
  }
  if(m==='lift'){
   const c=sim.ascent(u),arm=s(.741,.973)*(1-s(1.821,.371)),hit=sinArc(2.062,.74);
   const takeoff=s(2.418,1.258),glide=c.lift,spark=s(4.307,1.523);
   const rise=s(6.141,1.334),close=s(7.245,.503);
   const y=c.bossY+.093*sinArc(1.682,.495);
   placeBoss(0,y,c.bossZ,c.size,.246*sin(u*.87)*takeoff);
   pose.anger=s(.283,.798);pose.stamp=arm;pose.impact=hit;pose.lift=.848*takeoff*(1-s(4.94,1.34))+.74*glide;
   pose.cast=arm*.596+.512*sinArc(4.101,1.77);pose.talk=max(pose.talk,.79*hit);
   pose.notice=sinArc(4.312,2.284);
   // Les deux premières secondes cadrent le chef, ce qui laisse le temps
   // à Amber de rejoindre sa motte, quel que soit le côté d'arrivée.
   const gather=s(0,1.633),startle=sinArc(2.46,.779);
   const run=1-s(11.203,1.907),jump=c.jump;
   const back=sinArc(2.698,1.263);
   position(p,A.x*(1-gather),A.y*(1-gather)+.553*startle+3.446*jump,
    A.z*(1-gather)+.13*gather+.341*back+6.1*glide-.13*(1-run),PI-.36*sinArc(5.522,2.411));
   p.ground=0;p.grounded=jump+startle<.006;
   p.vy=jump?6.6*cos(PI*(1-run)):startle?4.7*cos(PI*(u-2.46)/.779):0;
   p.land=.237*sinArc(13.104,.437);p.low=.561*sinArc(6.037,1.071)+.359*sinArc(7.682,.903);
   if(u>4.126&&u<7.848){
    // L'insigne tombe, se plante au sol, puis Amber le saisit.
    // Le bijou se détache du poing. Sa course le fait passer au-delà
    // du bord du rocher avant le début de la chute.
    const fall=unit((u-4.535)/1.297),h=1-(1-unit((u-4.145)/1.687))**2;
    const px=lerp(-1.334,.76,spark)+.153*rise;
    const py=lerp(8.151+2.626*(1-(1-unit((u-4.12)/.441))**2),.483,fall*fall)+.124*sinArc(5.836,.292)+.784*rise+.072*close;
    const pz=lerp(-7.416,-.941,h)+.589*rise;
    const scale=(.584-.087*rise)*(.23+.77*s(4.119,.292))*(1-s(7.364,.422));
    spell(0,px,py,pz,scale,-.64-.372*spark-1.812*s(5.44,.614),-.936*(1-spark)+.237*sin(t*4));
    sigil={pos:V(px,py,pz),reach:s(6.086,.528)*(1-s(7.557,.286)),id:0};
    if(u<5.834)sparks.bit(px,py,pz,0xbffcff,0,3,-.567,.134,.427,1.414,1.56)
   }
   if(u>7.427&&u<11.687){
    const phi=18*u;
    for(const k of [-1,1])sparks.bit(p.x+.823*k*cos(phi),p.y+.724+.364*sin(phi*.423),p.z+.815*k*sin(phi),
     k===1?0x55e7ff:0xfafff7,k*.434,-1.692,0,.101,.696,1.145)
   }
   if(u>2.16&&u<3.23){
    // Poids de l'impact, puis sillage très court de chaque éclat du sol.
    const delta=u-2.16;
    for(let i=0;i<4;i++){
     const a=27*u+PI*.5*i,r=delta*10.56;
     sparks.bit(r*sin(a)-.22,.172,r*cos(a)-6,i%2?0xa1ca59:0xffe6a3,sin(a)*3.94,3.713+1.481*cos(u*21+i),cos(a)*3.94,.163,.489,12,1.664)
    }
   }
   if(u<1.918){
    const q=s(0,1.92);
    shot(1.363-2.982*q,1.491+.539*q,-1.268-.364*q,0,1.897,-6,42+3*q)
   }else if(u<4.337){
    const q=s(1.885,2.451);
    shot(-5.644-6.522*q,2.019+8.461*q,2.078+6.728*q,0,1.119+q*3.085,-5.736+q,57+q*9)
   }else if(u<5.611){
    const q=s(4.466,1.644),h=1-(1-s(4.336,.584))**2;
    shot(-5.342+2.811*q,11.741-8.024*q,-1.993+5.233*q,
     lerp(-.64,anchor.position.x,h),anchor.position.y-.172+.196*q,anchor.position.z-.852*(1-h),51+q*11)
   }else if(u<7.906){
    const q=s(5.631,2.184);
    shot(1.032-.344*q,1.681+.154*q,-3.532-.285*q,.419,1.384+.036*q,-.156,55.11-q*5.31)
   }else if(u<11.21){
    const q=s(7.833,3.546),a=-1.944+q*3.757;
    const radius=3.066+5.268*q;
    shot(radius*sin(a),1.644+3.152*q,p.z+radius*cos(a),0,1.159+.713*q,p.z,59+12*sinArc(8.06,2.833))
   }else{
    const q=s(11.2,3.635),wide=1-s(11.257,1.731);
    shot(-4.301*(1-q),4.791-.823*q+1.088*jump+1.29*wide,12.673+.571*q+2.237*wide,
     0,1.454+2.077*jump+.259*q+1.376*wide,p.z-8.493*q,62+q*7);
   }
   return
  }
  if(m==='ring'||m==='join'){
   const circle=m==='ring',r=sim.regroup(u,circle),k=s(1.38,4.924),y=circle?13.92:9.18,j=circle?1:2;
   const lift=sin(k*PI),h=r.size,stamp=sinArc(4.932,.55);
   placeBoss(r.x,r.y,r.z,h,r.face);
   pose.stunned=1-s(.668,1.244);pose.anger=r.k;
   pose.lift=sinArc(1.177,3.994);pose.cast=.874*sinArc(3.393,2.236);pose.impact=.85*stamp;
   boss.root.rotation.z=.266*sin(PI*2*r.k);
   // Même en partant de la face cachée du cercle, la trajectoire passe
   // à l'extérieur du chef et revient sur l'île de réception.
   const angle0=atan2(A.x,A.z),phi=angle0*(1-s(1.46,4.099))+.332*lift;
   const radius=lerp(hypot(A.x,A.z),y,k)+4.259*lift;
   position(p,radius*sin(phi),A.y*(1-k)+7.222*lift,radius*cos(phi),PI+phi-.267*sinArc(5.87,1.311));
   p.grounded=u>6.315;p.vy=cos(PI*k)*6.14;p.land=.227*sinArc(6.289,.392);p.ground=0;
   p.low=(circle?.168:.563)*sinArc(6.251,.611);
   if(u>1.17&&u<6.56)flightPose=.476*sinArc(1.17,5.311);
   if(u>1.002&&u<7.139){
    const e=s(1.17,3.58),drop=s(2.083,3.31),catchIt=s(5.32,1.166);
    const x=(1-e)*f.x+sin(PI*e)*(circle?-4.46:4.162)+.883*catchIt;
    const sy=lerp(f.y+f.size,circle?2.492:.688,drop)+4.66*sinArc(1.086,3.216)+
     (circle?-.907:.588)*s(6.202,.594);
    const z=circle?lerp(f.z,6.21,e)+(y-6.731)*catchIt:lerp(f.z,8.35,e)+.423*catchIt;
    const scale=s(1.002,.316)*(1.36-.834*catchIt)*(1-s(6.837,.302));
    spell(j,x,sy,z,scale,2.688+2*PI*(1-e),.135*sin(4*t)+.825*sin(e*PI*2));
    sigil={pos:V(x,sy,z),reach:s(6.287,.321)*(1-s(6.816,.323)),id:j};
   }
   if(u>4.834&&u<5.604){
    const q=s(4.836,.76);
    const o=fronts[0];o.visible=true;o.position.set(0,.107,0);
    o.scale.setScalar(.061+16.683*q);o.rotation.set(PI/2,0,.427*u)
   }
   if(u<1.702){
    const d=s(.839,.883),yaw=f.face+.474-.54*s(0,1.674);
    shot(f.x+(10.561+6.318*d)*sin(yaw),f.y+f.size*.697+4.873*d,f.z+(10.561+6.318*d)*cos(yaw),
     f.x,f.y+f.size*(.795+.052*d),f.z,50+9*sinArc(.897,.621))
   }else if(u<5.604){
    // Le premier travelling accompagne le chef puis dévoile l'anneau.
    const i=s(1.668,3.946),a=(circle?1.434:-1.409)*(1-i),n=sin(i*PI);
    const dist=(circle?20.588:17.697)+8.419*i+2.748*n,frame=circle?1-i:0;
    const centerX=r.x*frame,centerZ=r.z*(.863*frame);
    shot(centerX+sin(a)*dist,8.481+6.644*i+11.033*n,centerZ+cos(a)*dist,
     centerX,4.416+2.983*(1-i),centerZ,61+6.26*n)
   }else if(u<7.16){
    const i=s(5.604,1.551);
    shot(5.341-4.882*i,3.642-1.893*i,y-3.98-.17*i,.413,1.393+1.195*(1-i),y-.151,59-14*i)
   }else{
    const i=s(7.159,f.duration-7.159);
    shot(3.964*(1-i),3.609+1.246*i,y+6.963,0,2.134+1.06*i,lerp(y,2.211,i),61+7*i)
   }
   return
  }

  if(m==='flee'){
   const k=s(1.411,2.284),bounce=s(.428,2.736);
   pose.fear=s(.02,.227);pose.stunned=1-s(.379,.491);pose.fly=s(1.109,.677);
   const land=sinArc(3.121,.426);
   position(p,1.043*sin(PI*bounce),6.144*(1-bounce)+3.218*sin(PI*bounce),7.37*bounce,PI);
   p.ground=0;p.grounded=u>3.169;p.vy=cos(PI*bounce)*8.814;p.land=.294*land;
   placeBoss(0,21.36*k,-51*k,6.15,PI*s(.754,.684));
   boss.root.rotation.x=1.285*pose.fly;boss.root.rotation.z=.538*sin(k*PI*3);
   const h=s(2.31,1.597),jolt=.275*sinArc(3.836,.524)+.124*sinArc(4.411,.566);
   if(u>2.36){
    shipPlace(-7.281*(1-h),slot.y+12.436*(1-h)+jolt,slot.z-5.3*(1-h),0,.323*h,-.9*(1-h)+.097*sinArc(3.786,.29));
    if(u<4.96){
     const x=3.14*(u-3.835);
     if(x>.013&&x<2.114){
      const o=fronts[0];o.visible=true;o.position.set(0,.361,slot.z);o.scale.setScalar(x*1.572);o.rotation.x=PI*.5
     }
    }
   }
   if(u<1.486){
    const q=s(0,1.483);shot(4.414+2*q,6.61+2.691*q,7.236,0,5.626+.943*q,0,52-4*q)
   }else if(u<3.12){
    const q=s(1.486,1.64);
    shot(8.442,5.591+5.444*q,6.692,0,5.914,-8.316*q,58+15*sin(q*PI))
   }else{
    const q=s(3.12,2.61),h=s(3.486,.639);
    shot(-8.871*(1-q),3.941+3.988*(1-h),-4.556+17.767*q,0,2.128+3.711*(1-h),slot.z+12.211*q,51+q*11)
   }
   return
  }
  if(m==='launch'){
   const {u:burn,pitch:w,y,z}=sim.takeoff(u);
   const grow=ease((burn-1.682)/.596),rumble=grow*(1-w);
   const drive=.323+.064*grow+1.151*ease((burn-2.18)/.34)-.538*ease((burn-4.462)/1.154);
   shipPlace(.032*sin(95*u)*rumble,y+.134*sin(f.age*2.1)*(1-s(0,.364)),z,w,drive,.214*sin(w*PI));
   const hatch=s(.086,.524)*(1-s(2.18,.445));
   rocket.hatch.rotation.y=-2.153*hatch;
   rocket.lock.visible=u<.112||u>2.69;
   // Le centre du cocon passe par l'axe du sas. Les semelles rentrent
   // ensuite et la porte occulte Amber avant de couper son rendu.
   const jump=unit((u-.39)/.81),rise=1-(1-jump)**2,align=s(.27,.876),pull=s(1.256,.929);
   // La porte s'ouvre côté gauche. Même si E est pressé sous la
   // charnière, Amber prend son élan en dehors de son débattement.
   const pivot=slot.y+rocket.portY,clearance=slot.z+2.18+.876*unit(-A.x);
   const approach=lerp(A.z,max(A.z,clearance),s(0,.514));
   position(p,A.x*(1-align),lerp(A.y,pivot-.9,rise)+.105*sin(PI*jump),
    lerp(approach,slot.z+2.129,s(.56,.558))-2.046*pull,A.face+angle(PI-A.face)*s(0,.48));
   p.grounded=u<.39;p.low=sinArc(.044,.377)*.91;p.vy=p.grounded?0:6.9*(1-jump);
   hideAmber=hatch===0&&pull===1;
   if(burn<3.482){
    const close=s(.266,1.352),wide=s(2.303,1.748),rise=s(sim.boarding+2.01,1.472);
    const x=A.x*(1-close),tilt=1.01*(1-close);
    shot(4.29+x*.73-1.079*close+5.834*wide,2.89+close*1.234+wide*1.927+4.456*rise,
      z+7.494-3.065*close+1.432*wide,
      x*.58-.111*close*(1-wide),y+rocket.portY-tilt,z+1.452*(1-wide)-2.034*w,57-12*close+6*wide+12*w)
   }else{
    // La dernière image de ce travelling a la même visée que le pilotage.
    const q=ease((burn-3.482)/2.122);
    pose.fly=1;boss.root.visible=true;
    placeBoss(0,y+1.022+9.736*(1-q),z-79-54*(1-q),9.01,PI);
    boss.root.rotation.x=1.153;
    shot(-6.524*(1-q)+.771*q,y+3.173+3.764*(1-q),z+10.031,0,y+1.595+1.19*(1-q),z-4.66-74.34*q,67-q*8)
   }
   if(grow>0){
    const a=71*t;
    for(const dir of [-1,1])sparks.bit(.338*dir*sin(a),y+.031,z+.381*dir*cos(a),dir>0?0xffbe47:0xfaf0d2,5.616*dir*sin(a),-9.41*(1-w),5.818*dir*cos(a)+15*w,.233,.441,3.8,1.931)
   }
   return
  }
  if(m==='turbo'){
   pose.fly=1;pose.fear=1;
   const look=s(5.78,1.103)*(1-s(7.478,.714));
   pose.glance=look;pose.anger=.26*look;
   const zero=s(0,1.873),go=s(6.221,2.181),home=s(9.662,4.019);
   placeBoss(f.x*(1-zero),f.y*(1-zero),-23,5.56,PI-.716*look);
   boss.root.rotation.x=1.379-.787*look;
   boss.root.rotation.z=.241*sin(4.674*u)*(1-look)-.241*look;
   hideAmber=true;boss.root.visible=u<8.412;
   if(u<1.874){
    shipPlace(rock.x*(1-zero),rock.y*(1-zero),0,1,1.791+.28*zero);
    // Du moteur au reflet du hublot.
    shot(rock.x*(1-zero)+4.101*sin(PI*zero),rock.y*(1-zero)+3.23-zero*1.06,9.335-11.804*zero,
     rock.x*(1-zero),rock.y*(1-zero)+1.036*zero,-15+12.279*zero,62-17*zero)
   }else if(u<4.377){
    hideAmber=false;cab.root.visible=true;cab.root.position.set(0,0,0);
    const eye=s(1.912,.686),grip=s(2.466,.526),pull=s(3.057,.394),rev=sinArc(3.441,.367);
    position(p,-.292+.37*grip-.143*pull,.037,.164+.134*pull,PI-.406-.168*eye);
    cab.shade.position.set(p.x,.043,p.z);
    boss.root.position.x-=3.843*sinArc(1.874,2.503);
    boss.root.position.y+=1.451*sinArc(1.874,2.503);
    lever=grip*(1-s(3.996,.364));
    cab.lever.rotation.x=lerp(-.538,.961,pull)+.086*rev;
    for(let i=0;i<cab.gauges.length;i++)cab.gauges[i].visible=i===0||u>3.226+.106*i;
    cab.needles.forEach((g,i)=>g.rotation.z=1.23-i*.173-2.484*s(3.221+i*.115,.361)+.04*sin(73*u+i));
    cab.bulbs.forEach((g,i)=>g.visible=u>3.431&&sin(u*27+i)>.1);
    const h=s(1.934,1.297),j=s(3.393,.903);
    // Le poste s'éclaire à mesure que l'aiguille atteint la zone rouge.
    magicLight.position.set(.717,1.81,-.368);
    magicLight.color.setHex(pull>.6?0xff8445:0x79d9ff);
    magicLight.intensity=.33+1.997*pull+.367*rev;
    const narrow=unit((1.472-camera.aspect)/.92);
    shot(1.296+.321*h-.468*j,2.048-.261*h+.212*j,2.843-.697*h+.576*j+.789*narrow,
      .277+.32*h-.306*j,1.314,-.386,55-h*6+8*j)
   }else{
    // Éjection par le hublot supérieur. La fusée n'accélère qu'une fois
    // Amber hors du sillage des trois tuyères.
    const hatch=s(4.369,.298)*(1-s(5.821,.352)),jump=s(5.022,1.385);
    const wake=s(8.422,1.246),fling=s(9.531,1.078);
    const y=1.049-1.962*(1-s(4.567,.597))+.375*jump+3.239*sinArc(4.951,1.879)+.605*sinArc(6.83,2.568);
    position(p,-5.593*jump*(1-home),y*(1-fling)+2.214*sin(fling*PI)-7.2*home,
     -rocket.portY+1.451*jump+3.984*fling-19.771*home,.401*jump+PI*home);
    p.grounded=false;flightPose=jump;hideAmber=false;
    if(u<8.419){
     shipPlace(0,0,-18.151*go*go,1,1.744+2.119*s(5.962,.72),.102*sinArc(6.07,1.418));
     rocket.hatch.rotation.y=-2.153*hatch;rocket.lock.visible=hatch<.05
    }
    if(u<6.372){
     const q=s(4.377,1.995);
     shot(-6.732-6*q,3.958+3.811*q,4.507+1.252*q,-1.974*q,1.619+.735*q,-3.702-3.234*q,55+4*q)
    }else if(u<7.59){
     const q=s(6.372,1.244);
     shot(9.492-1.948*q,3.713+.926*q,-27.88,1.093,3.362,-21.862,60-5*q)
    }else if(u<9.637){
     const q=s(7.589,2.06),push=s(7.622,.752),wave=s(8.446,1.006);
     shot(-14.76-5.417*q,4.761+3.379*q,1.468+2.163*q,-.268-.776*push,1.036,-15.92-3.68*push+5.61*wave,62-6*push+(effects?11.537*sinArc(8.391,1.17):2))
    }else{
     const q=s(9.642,1.891),side=.63*(1-home);
     shot(p.x-4.977+6.622*q,p.y+3.816-.958*q,p.z+5.716-.689*q,p.x+side,p.y+.196,p.z-1.436,59+12*sin(PI*q)-7*home)
    }
    if(u>=8.414){
     const d=unit((u-8.414)/1.681),r=1-(1-d)**2.41;
     sphere.visible=blast.visible=fireball.visible=d<1;
     sphere.position.copy(fireball.position);blast.position.copy(fireball.position);
     sphere.scale.setScalar(max(.01,11.44*r));sphere.material.opacity=.731*(1-r);
     blast.scale.setScalar(max(.01,r*28.5));blast.rotation.x=-.344;
      blast.visible=u<9.637;
     core.scale.setScalar(.012+5.891*sin(PI*r));
     for(let i=0;i<flares.length;i++){
      const a=i*2.399,radius=(4.07+i%5*2.181)*r,cloud=flares[i];
      cloud.position.set(radius*cos(a),radius*sin(a),radius*.451*sin(i*3.1+.5));
      cloud.scale.setScalar(.012+(3.674-i%3*.45)*sin(r*PI));cloud.rotation.set(a,i+r,r)
     }
     for(const [j,g] of fronts.entries()){
      const q=unit((u-8.464-j*.124)/1.27);
      g.visible=q>0&&q<1;g.position.set(0,0,-23+24.636*q);
      g.scale.setScalar(.33+18.439*q);g.rotation.set(j*.144,.13-j*.087,j*.286)
     }
    }
    if(wake>.97&&u<13.261){
     const a=t*24.4;
     for(const j of [-1,1])sparks.bit(p.x+j*.45*sin(a),p.y+.703,p.z-.064,0xffdb72,1.385*j,3.55,2.14,.067,.382,.84,1.35)
    }
   }
   return
  }
  if(m==='win'){
   delivery(p,u);
   return
  }
  if(m==='lose'){
   if(fly){
    hideAmber=true;boss.root.visible=false;
    const drop=2.24*u*u,d=s(.1,2.77),dive=s(.492,1.947);
    shipPlace(rock.x,rock.y-drop,0,1+.394*dive,.437*(1-s(.08,.51)),.45+u*.932+dive*2.213);
    rocket.hatch.rotation.y=-.192*sin(u*12)*(1-dive);
    const k=sinArc(.066,.864);
    shot(rock.x+3.976+3.692*d,rock.y+1.972-drop*.638,6.472+3*d,rock.x,rock.y-.827-drop*.967,-1.23,57+k*7)
   }else{
    position(p,A.x,A.y+.273*sinArc(.09,.477),A.z,A.face+.433);
    p.ground=A.y;
    p.sit=s(.346,.864);p.idle=12;p.converse=false;p.sportFace='defeat';
    const az=A.face+.773-.7*s(0,3.526),k=s(0,3.61);
    shot(p.x+(4.2+k)*sin(az),p.y+1.191+2.916*k,p.z+(4.2+k)*cos(az),p.x,p.y+.69,p.z,48)
   }
   return
  }
  if(fly){
   hideAmber=true;pose.fly=1;
   const roll=rock.vx*-.033;
   placeBoss(f.x,f.y,f.z,5.56+(1-f.chase)*3.45,PI);
   boss.root.rotation.x=1.153+.142*f.chase;boss.root.rotation.z=.173*sin(t*4);
   const trail=sin(t*16.421);
   for(const side of [-1,1])sparks.bit(f.x+side*(1.12+.293*trail),f.y+.258*trail,f.z,
     side>0?0xffbe6e:0xffe6b9,side*.4,.26,17,.284,.45,0);
   shipPlace(rock.x,rock.y,0,1,1+rock.boost*.51+f.charge*.275,roll);
   const cx=rock.x*.752,cy=rock.y*.713;
   // Point de fuite toujours sur Alain, roulis limité au modèle de fusée.
   rocket.root.rotation.y+=-.032*rock.vx;
   rocket.root.rotation.x+=.018*rock.vy;
   shot(cx+.771,cy+3.173,10.031,f.x,f.y+.573,f.z,59+7*rock.boost);
   if(effects)camera.rotateZ(roll*.126);
   if(f.charge>0)spell(0,rock.x,rock.y,-5.636,f.charge*.968);
   sparks.bit(rock.x+sin(t*75)*.296,rock.y,.66,0xffcd6a,0,0,7,.14,.348,0,1.267)
  }else if(f.stage==='launch')shipPlace(0,slot.y+.134*sin(f.age*2.1),slot.z,0,.323,.037*sin(f.age*1.714))
 }
 function shotCamera(p,dt){
  if(!ready)return false;
  root.visible=true;
  const m=f.movie,fl=f.stage==='flight',combat=!m&&f.phase>0&&f.phase<4;
  hideAmber=false;sigil=null;magicLight.intensity=lever=flightPose=0;
  parcel.root.visible=cab.root.visible=rocket.root.visible=anchor.visible=blast.visible=sphere.visible=fireball.visible=false;
  for(const g of fronts)g.visible=false;
  boss.root.visible=f.stage!=='launch';
  placeBoss(f.x,f.y,f.z,f.size,f.face);
  const pose={talk:hud.talk?.67+.33*sin(t*39):0,anger:f.phase>=2?1:.19,cast:0,laser:0,stunned:unit(f.flash*4)};
  if(!m&&!fl&&f.phase&&!hooks.camera().fps){
   // La caméra accompagne les ailes, puis revient au regard choisi.
   // Le joueur garde le contrôle de l'azimut et aucune rotation n'est imposée à la fin.
   const wing=f.returning,progress=wing?sin(PI*wing.u):0;
   // La caméra doit voir le fond d'une découpe depuis le dessus.
   // Un rayon partant des pieds sous la corniche se bloquait dans la paroi.
   const sinking=!p.grounded&&!f.blink&&p.ground< -6;
   const liftOut=wing&&!wing.reflection?1-ease((wing.u-.154)/.471):0;
   const nearEdge=max(liftOut,sinking?ease(Math.sqrt(unit((-p.y-.154)/4.016))):0);
   const above=f.head?ease((p.y-3.1)/3.12)*ease((6.4-hypot(p.x,p.z))/4.56):0;
   const k=max(nearEdge,progress*.79,above);
   if(k>.001){
    const c=hooks.camera(),topWeight=nearEdge/k;
    const rad=lerp(wing?.reflection ? 4.7 : 5.2,.177,topWeight);
    const origin=a.set(p.x,p.y+1.061-above*1.61,p.z);
    const rise=lerp(2.4+4.265*above,max(4.333,5.806-origin.y),topWeight);
    const dir=v.set(-rad*sin(c.yaw),rise,rad*cos(c.yaw));
    const dist=dir.length();dir.normalize();
    const allowed=nearEdge?dist:sim.room.orbit(origin.x,origin.y,origin.z,dir.x,dir.y,dir.z,dist);
    l.copy(origin).addScaledVector(dir,allowed);
    camera.position.lerp(l,k);
    if(nearEdge)camera.position.y=max(camera.position.y,.73+2.55*nearEdge);
    lookMx.lookAt(camera.position,origin,up);followQ.setFromRotationMatrix(lookMx);
    camera.quaternion.slerp(followQ,k);
    camera.fov+=progress*2.2;camera.updateProjectionMatrix()
   }
  }
  if(combat){
   const wind=f.hazards.find(h=>h.kind==='eyes'||h.kind==='slice');
   pose.laser=wind?1:0;pose.cast=wind?.784:f.attack?unit(1.34-f.action)*min(1,f.action*4):0;
   pose.lift=f.attack==='rain'||f.attack==='spikes'?pose.cast*.781:0;
   const press=f.phase===3&&f.hazards.find(h=>h.kind==='press');
   if(press){
    const u=press.age, k=press.broken?ease((u-press.start)/.853):0;
    pose.cast=0;
    pose.raise=press.broken?1-k:ease((u+press.warn)/.584)*(1-ease((u+.323)/.321));
    pose.press=press.broken?0:ease((u+.323)/.321)*(1-ease((u-.367)/.691));
    if(press.broken)pose.stunned+=.812*(1-k);
   }
   if(f.head)pose.stunned+=.774;
   f.tgt=sim.target(p)
  }
  animate(p,f.u,m,pose);
  boss.pose(t,pose);
  if((m||fl)&&hooks.camera().effects&&!paused){
   const strength=m==='lose'&&fl?.146*unit(1-f.u*1.836):m==='lift'?.131*unit(1-abs(f.u-2.214)*1.61):m==='turbo'?.155*unit(1-abs(f.u-8.411)*1.28):fl?.065*unit(f.hurt*2):0;
   camera.position.x+=strength*sin(t*107);camera.position.y+=strength*cos(t*89)
  }
  camera.updateMatrixWorld(true);
  if(!paused){souffle(f,p);action.draw(t,p,hooks.camera().fps);hud.update(age===0?0:dt,p,boss)}
  return !!m||fl
 }
 function pose(p){
  if(!ready)return;
  p.converse=false;
  // Réactions d'Amber aux découvertes. Les poses normales du jeu reprennent
  // au dernier plan, y compris si on passe la scène avec Espace.
  const m=f.movie,u=f.u;
  p.sportFace='';
  if(m){
   if(m==='pipe')p.sportFace=u<2.39?'joy':'look';
   if(m==='lift')p.sportFace=u<2.36?'look':u<3.41?'fall':u<6.12?'jump':u<7.027?'look':u<7.897?'wink':u<10.92?'jump':'joy';
   if(m==='ring'||m==='join')p.sportFace=u<6.332?'jump':u<6.923?'look':m==='ring'?'joy':'mad';
   if(m==='launch')p.sportFace=u<.36?'look':u<1.244?'jump':'mad';
   if(m==='flee')p.sportFace=u<2.91?'hit':u<4.481?'jump':'mad';
   if(m==='turbo')p.sportFace=u<2.763?'look':u<4.55?'mad':u<8.48?'jump':u<10.956?'fall':'joy';
   if(m==='win')p.sportFace=u<1.58?'wink':'joy';
   if(m==='lose')p.sportFace='defeat';
   return
  }
  if(f.stage==='flight')return;
  if(f.returning)p.sportFace=f.returning.u<.5?'fall':'jump';
  else if(f.recoil)p.sportFace='hit';
  else if(f.caution>.15||f.solar||f.charge>.041)p.sportFace='mad';
  else if(f.counter>.15)p.sportFace='wink';
  if(f.casting>.173&&!p.punch&&!f.blink)p.sportFace='look';
 }
 function aura(parent){
  const g=group(parent),color=new T.MeshBasicMaterial({color:0xffffff});
  const m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.269,depthWrite:false,blending:T.AdditiveBlending});
  ball(g,m,0,0,0,.229);
  const r=ring(g,color,0,0,0,.202,.048);
  const flecks=[];
  for(let j=0;j<6;j++)flecks.push(box(g,color,0,0,0,.031,.047,.03,.69));
  return {g,r,m,color,flecks}
 }
 // Anticipation, transfert du poids, extension et rappel. Le gant géant
 // et les deux vues lisent la même horloge que le test de contact.
 const appuis=[V(),V()];
 function solarPose(avatar,p,fp){
  const s=AmberSorts[2],q=f.solar?1-f.solar/s.charge:1;
  const retour=f.recoil?1-ease(1-f.recoil/s.recovery):1;
  const charge=ease(q/.56)*(1-ease((q-.64)/.31));
  const frappe=ease((q-.63)/.37)*retour,armed=f.solar?1-f.hand:f.hand;
  const main=armed?1:-1,force=.499*charge-.39*frappe;
  if(!fp){
   const {body,head,feet}=avatar;
   if(p.grounded)for(const j of [0,1])body.localToWorld(appuis[j].copy(feet[j].position));
   body.rotation.y+=main*force;
   body.rotation.z+=main*(.128*charge-.093*frappe);
   body.rotation.x+=.216*charge-.146*frappe;
   body.position.y+=-.127*charge+.056*frappe;
   head.rotation.y-=main*force*.81;head.rotation.x-=.132*charge+.113*frappe;
   if(p.grounded)for(const j of [0,1])feet[j].position.copy(body.worldToLocal(appuis[j]))
  }
  for(const [j,h] of (fp?avatar.fpsHands:avatar.hands).entries()){
   const side=j?1:-1,lead=j===armed;
   if(fp){
    h.position.x+=side*(lead?.015*charge-.062*frappe:-.093*charge+.061*frappe);
    h.position.y+=lead?.026*charge+.121*frappe:.054*charge-.077*frappe;
    h.position.z+=lead?.041*charge-.308*frappe:-.101*charge+.038*frappe;
    h.rotation.x+=lead?-.42*charge+.68*frappe:.363*charge
   }else{
    h.position.x+=side*(lead?.13*charge-.252*frappe:-.083*charge+.114*frappe);
    h.position.y+=lead?.085*charge+.49*frappe:.36*charge+.05*frappe;
    h.position.z+=lead?-.428*charge+1.12*frappe:.414*charge-.239*frappe;
    h.rotation.x+=lead?.42*charge-1.153*frappe:-.52*charge;
    h.rotation.z+=side*(lead?-.69*charge+.832*frappe:.143*charge)
   }
   if(lead)h.scale.multiplyScalar(1+(.256*charge+.722*frappe)*(fp?.49:1))
  }
 }
 function boardPose(avatar,u){
  const s=(a,d)=>ease((u-a)/d),bend=s(.673,.865),tuck=s(.41,.598),slide=s(1.304,.79);
  const {body,head,feet,hands}=avatar;
  body.position.y=lerp(body.position.y,.9,tuck);
  body.rotation.x=.248*sin(PI*s(.035,.39))+bend*PI*.5;
  body.rotation.z+=.105*sin(PI*slide)*sin(11*u);
  head.rotation.x-=.341*s(.088,.298)*(1-s(.846,.49));
  head.rotation.y*=1-tuck;
  for(let i=0;i<2;i++){
   const h=hands[i],foot=feet[i],side=i?1:-1;
   const hold=s(.665+i*.052,.381)*(1-s(1.503+i*.088,.373));
   const kick=side*sin((u-.524)*11.8)*tuck*(1-slide);
   h.position.x=lerp(h.position.x,side*.403,tuck);
   h.position.z+=.186*tuck;
   if(hold){
    v.set(-side*.485,rocket.portY-.602,rocket.portZ+.162);
    rocket.root.localToWorld(v);
    h.position.lerp(body.worldToLocal(v),hold);
    h.rotation.x-=hold*.672
   }
   foot.position.y=lerp(foot.position.y,-.756+.116*kick,tuck);
   foot.position.z=lerp(foot.position.z,.018+.165*kick,tuck);
   foot.rotation.x=lerp(foot.rotation.x,-.32+kick*.578,tuck)
  }
 }
 function hands(avatar,p,time,fp){
  if(!halos.length)for(const h of [...avatar.hands,...avatar.fpsHands])halos.push(aura(h));
  if(!ready||hideAmber||flightPose||f.stage==='flight'||cab.root.visible||f.returning||f.blink||p.y<-.14||f.movie==='lift'||f.movie==='launch'||f.movie==='turbo'||f.movie==='win'){
   avatar.shade.visible=false;avatar.soles.forEach(o=>o.visible=false)
  }
  if(hideAmber){avatar.root.visible=false;avatar.eyeHands.visible=false}
  else if(f.movie==='launch')boardPose(avatar,f.u);
  else if(f.movie==='turbo'&&f.u>=4.377&&f.u<5.455){
   const emerge=1-ease((f.u-4.982)/.473);
   for(const [i,h] of avatar.hands.entries()){
    const s=i?1:-1;
    h.position.x=lerp(h.position.x,s*.419,emerge);
    h.position.z=lerp(h.position.z,.116,emerge);
    const grip=ease((f.u-4.568)/.254)*(1-ease((f.u-4.926)/.197));
    v.set(s*.485,rocket.portY-.602,rocket.portZ+.162);
    rocket.root.localToWorld(v);h.position.lerp(h.parent.worldToLocal(v),grip)
   }
  }
  // En plongée sur la cible les chaussures de la vue subjective
  // masqueraient le crâne. Conserver les mains de visée uniquement.
  if(fp&&(f.blink||f.returning||f.head&&p.y>4.36)){
   avatar.feetView.visible=avatar.kickFoot.visible=false
  }
  if(sigil){
   const h=avatar.hands[0],k=sigil.reach;
   // Le médaillon passe dans sa paume, puis Amber lève les yeux.
   const tilt=sigil.id===0?1:.494;
   avatar.head.rotation.y-=.421*tilt*(.33+.67*k);
   avatar.head.rotation.z+=.123*sin(PI*k);
   h.position.lerp(h.parent.worldToLocal(v.copy(sigil.pos)),k);
   avatar.head.rotation.x+=.257*sin(PI*k)+.186*tilt*k;
   h.rotation.x-=.779*k
  }
  if(f.movie==='lift'){
   const k=f.u;
   avatar.head.rotation.x-=.467*(ease((k-2.598)/.66)*(1-ease((k-4.91)/1.016))+.92*ease((k-7.381)/.801));
   if(k>7.573&&k<11.718){
    for(let i=0;i<2;i++){
     const w=sin(PI*(k-7.573)/4.145);
     avatar.hands[i].position.y+=w*.417;avatar.hands[i].position.x+=(i?1:-1)*.27*w
    }
   }
  }
  if(f.movie==='lose'&&f.stage!=='flight'){
   const k=ease((f.u-.369)/.886);
   avatar.head.rotation.x+=.223*k;avatar.head.rotation.z+=.124*k;
   for(const [i,h] of avatar.hands.entries()){
    h.position.y+=k*.38;h.position.z+=k*.236;h.position.x-=(i?1:-1)*.177*k
   }
  }
  if(f.returning){
   const u=f.returning.u,w=sin(PI*u);
   avatar.body.rotation.x-=.357*w;
   avatar.body.rotation.z+=.277*sin(u*PI*2);
   avatar.head.rotation.x-=.35*w;
   for(const [i,h] of avatar.hands.entries()){
    h.position.y+=w*(.56+.16*sin(2*PI*u));h.position.x+=(i?1:-1)*.243*w
   }
  }
  if(flightPose){
   avatar.body.rotation.x+=flightPose*(-.342+.181*sin(t*6.174));
   avatar.body.rotation.z+=flightPose*.465*cos(t*2.86);
   if(f.movie==='turbo'&&f.u<12.678)avatar.body.rotation.x+=PI*2*ease((f.u-9.663)/1.56);
   if(f.movie==='win'){
    const wave=ease((f.u-2.086)/.493),reach=ease((f.u-.86)/.581)*(1-ease((f.u-2.131)/.588));
    avatar.head.rotation.z+=.138*sin(3*f.u);
    avatar.head.rotation.y+=.367*reach;
    avatar.hands[1].position.x+=.294*reach;
    avatar.hands[1].position.y+=.252*reach;
    avatar.hands[0].position.y+=wave*(.612+.206*sin(7*f.u));
    avatar.hands[0].rotation.z+=wave*sin(7*f.u)*.363
   }
   for(let i=0;i<2;i++){
    const a=avatar.hands[i];a.position.x+=(i?1:-1)*.243*flightPose;a.position.y+=flightPose*(.171+.18*sin(6*t+i));
   }
  }
  if(cab.root.visible){
   avatar.head.rotation.y=-.21-.561*ease((f.u-1.911)/.521)+.393*ease((f.u-3.68)/.652);
   avatar.head.rotation.x=.064+.196*sin(PI*lever)-.142*lever;
   avatar.body.rotation.y-=.107*lever;
   avatar.hands[1].position.z+=.262*lever;
   avatar.hands[0].scale.setScalar(1+lever*.336);
   cab.lever.localToWorld(v.set(-.146,.885,.109));
   const h=avatar.hands[0];h.position.lerp(h.parent.worldToLocal(v),lever)
  }
  if(f.iframes>0&&f.hurt>0&&!f.movie&&sin(t*54.677)>0)avatar.root.visible=false;
  const committed=f.solar>0||f.recoil>0;
  if(committed)solarPose(avatar,p,fp);
  const glow=f.phase>0&&f.phase<=3&&!f.movie&&(f.last||f.charge>0||f.solar);
  const scatter=!p.attackHold&&!p.punch&&!f.counter&&!f.caution;
  for(let j=0;j<4;j++){
   const {g,m,color,r,flecks}=halos[j];
   g.visible=!!(glow&&fp===(j>=2));if(!g.visible)continue;
   // Les mains réagissent au sort sans interrompre les sauts ni la course.
   if(!committed&&f.casting>0&&!p.smash&&!p.punch&&!p.attackHold&&!f.charge){
    // Geste graphique uniquement. Le poing reste immédiatement disponible
    // pour renvoyer une praline, même en pleine extension d'une Comète.
    const hand=g.parent,arm=j%2,side=arm?1:-1,same=arm===f.hand;
    const q=1-unit(f.casting/.415),cast=f.last;
    const push=ease(q/.235)*(1-ease((q-.235)/.765));
    const k=cast===2?sin(PI*q):push,weight=.82;
    const reach=cast===2?.37:same?weight:.617;
    const rise=cast===2?.562:.288;
    if(fp){
     hand.position.x+=side*(cast===2?.048:-.131*reach)*k;
     hand.position.y+=rise*.222*k;
     hand.position.z-=reach*.243*k;
     hand.rotation.x+=.563*reach*k
    }else{
     hand.position.x+=side*(cast===2?.271:-.178*reach)*k;
     hand.position.y+=rise*k;
     hand.position.z+=reach*.916*k;
     hand.rotation.x-=.924*reach*k;
     hand.rotation.z+=side*(cast===2?1.07:.658*reach)*k;
    }
    hand.scale.multiplyScalar(1+k*.211)
   }
   if(!committed&&f.charge>0&&!p.smash&&!p.punch){
    const hand=g.parent,arm=j%2,side=arm?1:-1,k=ease(f.charge),w=k*sin(t*24)*.014;
    const type=f.selected;
    if(fp){
     hand.position.x+=(-[.042,.009,.036][type]*k+w)*side;
     hand.position.y+=k*(type===1?.068:type===0?.042:.036)+w;
     hand.position.z-=k*.039
    }else{
     hand.position.x+=side*(k*[-.194,.163][type]+w);
     hand.position.y+=k*(type===0?.321:type===1?.439+side*.211:.17)+w;
     hand.position.z+=k*(type===0?.545:.186);
     hand.rotation.z+=k*side*(type===1?.845:-.451)
    }
    hand.scale.multiplyScalar(1+k*.083)
   }
   const solar=f.solar&&j%2!==f.hand;
   const tint=AmberSorts[solar?2:f.charge>0?f.selected:Math.max(f.last-1,0)].color;
   color.color.setHex(tint);m.color.setHex(tint);m.opacity=fp?.078+f.charge*.13:.223+f.charge*.24;
   const pulse=1+.047*sin(t*7.2+j)+(solar?(1-f.solar/AmberSorts[2].charge)*.51+.067*sin(t*28):f.charge*.37);
   g.scale.setScalar(pulse*(fp?.578:1));
   r.visible=scatter;r.rotation.set(t*2.1,j*1.234+t*.591,t);
   for(let n=0;n<6;n++){
    const a=1.047*n+j+t*(3+6*f.charge),k=(t*1.43+j*.34+n*.167)%1;
    flecks[n].visible=scatter;flecks[n].position.set(.207*cos(a),k*.49-.17,.2*sin(a));
    flecks[n].scale.setScalar(.041*sin(PI*k))
   }
  }
 }
 function remove(){
  hud.remove();
  if(lastPlayer)lastPlayer.sportFace='';
  for(const a of halos)root.add(a.g);
  B.dispose(root)
 }
 return {room:sim.room,fog:arena.fog,sim,boss,arena,remove,save,before,tick:sim.tick,event:sim.event,
  suspend:()=>{paused=true;sim.interrupt()},draw,track,pose,hands,camera:shotCamera,skip:sim.skip,use:sim.use,prompt,select:sim.press,release:sim.release}
}

// Trois échelles de débris au même point de contact. Le tir final et la coque
// endommagée exploitent un unique lot d'instances, indépendant du framerate.
function AmberSouffle(T,B,parent){
 const {PI,cos,sin,min,max}=Math;
 const rng=B.rng(117557),node=new T.Object3D(),color=new T.Color();
 const cloud=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),B.mat(0xffffff,false),428);
 parent.add(cloud);cloud.instanceMatrix.setUsage(T.DynamicDrawUsage);
 cloud.frustumCulled=false;cloud.count=0;cloud.visible=false;
 const ash=[0xffffff,0xfff2be,0xffbd3f,0xf86239,0xa43834,0x52273d];
 const metal=[0xacdbec,0xf14550,0xffcc66,0xe39c75,0x7d5890];
 const fragments=Array.from({length:225},(_,i)=>{
  const a=i*2.3999,h=2*rng()-1,d=Math.sqrt(1-h*h);
  const x=d*sin(a),y=d*cos(a),z=h*.724;
  const seed=rng();
  return {x,y,z,seed,delay:.286*rng(),speed:8.7+rng()*21.15,life:.731+rng()*.883,rot:rng()*6,
    r:.095+.28*seed*seed,col:i%6?ash[i%4]:metal[i%5]}
 });
 function add(x,y,z,rx,ry,rz,a,b,c,ink){
  if(cloud.count>=428)return;
  node.position.set(x,y,z);node.scale.set(rx,ry,rz);
  node.rotation.set(a,b,c);node.updateMatrix();
  cloud.setColorAt(cloud.count,color.setHex(ink));cloud.setMatrixAt(cloud.count++,node.matrix)
 }
 function burst(x,y,z,t,k){
  for(const [i,p] of fragments.entries()){
   const age=t-p.delay;if(age<=0||age>=p.life)continue;
   const a=age/p.life,r=k*age*p.speed*(1-a*.211),w=p.r*k*(1-a*a);
   const u=x+r*p.x,v=y+r*p.y-.804*age*age,h=z+r*p.z;
   const align=Math.atan2(p.x,p.z),tilt=-Math.asin(p.y),rotation=p.rot+t*3.13;
   if(i%4){
    add(u,v,h,w,w,w*(2.349+3.312*(1-a)),tilt,align,0,p.col)
   }else{
    add(u,v,h,w*2.741,w*1.7,w,rotation,p.rot+a*6,1.94,p.col)
   }
  }
  for(let i=0;i<38;i++){
   const p=fragments[7+i],a=t-p.delay*.56;
   if(a<=0||a>1.53)continue;
   const q=a/1.53,r=(.48+q*(2-q))*(5.462+p.seed*6.842)*k;
   const w=(.33+3.26*p.seed)*sin(PI*q)**.733*k;
   add(x+p.x*r,y+p.y*r,z+p.z*r,w*.9,w,.919*w,p.rot,t,i,ash[min(5,Math.floor(1.34+q*5+p.seed))])
  }
 }
 // Sillage de rentrée. Les trois teintes reviennent de part et d'autre
 // d'Amber à la fin de la course, suivant le trajet de ses mains.
 function trail(p,t,strength){
  if(strength<=.001)return;
  const palette=[0xfff1b1,0xffae56,0xff7048,0xff4716],tones=[0x91f5ff,0xd387ff,0xffbb60];
  for(let i=0;i<119;i++){
   const a=fragments[i],q=(a.seed+t*.956)%1;
   const d=(.51+.124*a.x+q*.846)*strength;
   const rotation=a.rot*1.438+t*1.485-q;
   const x=p.x-1.026*strength+d*cos(rotation),y=p.y+1.013+d*.884*sin(rotation);
   const w=(i%2?.045:.069)*strength;
   const hue=palette[Math.floor(4*q)];
   add(x,y+q*(2.81+a.y),p.z+q*4.324,w*(1-q),w*(1-q),w*(1-q)*4.968,-.58,0,rotation,i%3?hue:tones[Math.floor(i/3)%tones.length])
  }
 }
 function update(f,p){
  cloud.count=0;
  if(f.movie==='turbo'){
   const t=f.u-8.414;
   if(t>0&&t<1.761)burst(0,.847,-23,t,1);
   if(t>1.269&&t<5.254)trail(p,t,sin(PI*(t-1.269)/3.985)**.844);
   if(f.u>6.04&&f.u<8.401){
    // Compression des gaz au démarrage du turbo.
    const delta=f.u-6.04;
    const k=SnowMotion.clamp((f.u-6.221)/2.181,0,1),v=k*k*(3-2*k);
    for(let i=0;i<71;i++){
     const a=fragments[i],u=(delta*1.923+a.seed)%1;
     const r=.221+.587*u,d=(1-u)*.203;
     const h=-18.151*v*v+.579*(1-u)+8.419*u;
     add(r*a.x,r*a.y,h,d*.641,d*.661,d*2.681,0,0,i,a.seed>.6?ash[2]:ash[1])
    }
   }
  }else if(f.movie==='win'){
   for(let i=0;i<63;i++){
    const a=fragments[i],k=(f.u*.589+a.seed)%1;
    const w=sin(k*PI)*.074;
    add(p.x+a.x*2.31,p.y+5*k-1.6,p.z+a.z*2.61,w,.05+w,w,tickAngle(i,f.u),a.y,i,i%2?0xa2deff:0xffe6aa)
   }
  }else if(f.movie==='lose'&&f.stage==='flight'){
   const u=f.u;
   if(u<1.28)burst(f.ship.x,f.ship.y,-.35,u*1.18,.241);
   // Les débris et la fumée restent du côté de l'impact lorsque la coque plonge.
   for(let i=0;i<48;i++){
    const a=fragments[i],q=(u*1.049+a.seed)%1;
    const age=u-.981*q;if(age<0)continue;
    const w=(.12+.627*q)*(1-q*.836);
    add(f.ship.x+.678*a.x-q*.447,f.ship.y-2.24*age*age+.513*q,f.ship.z+1.092*q,w,w,w*1.232,u,a.seed,a.rot,
     q<.24?ash[i%4]:q<.51?0x773b3e:i%2?0x362943:0x534052)
   }
  }
  cloud.visible=cloud.count>0;
  if(cloud.visible)cloud.instanceMatrix.needsUpdate=cloud.instanceColor.needsUpdate=true
 }
 function tickAngle(i,u){return i*2.39996+u*2.378}
 return update
}
