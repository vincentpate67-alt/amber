'use strict';
(()=>{
 const T=THREE,M=SnowMotion,{clamp,damp,angle}=M,{min,max,sin,cos,PI,hypot,exp}=Math;
 const $=id=>document.getElementById(id);
 const canvas=$('world'), scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.046,215);
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})||canvas.getContext('webgl',{alpha:false,antialias:false});
 if(!gl){$('loading').querySelector('span').textContent='WebGL est indisponible. Active l’accélération graphique de ton navigateur puis rouvre le jeu.';return}
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,alpha:false});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 scene.add(camera);
 // Les fichiers locaux peuvent partager une origine selon le navigateur.
 // Copie unique de la progression déjà jouée, sans toucher aux anciennes clés.
 try{
   const existing=localStorage.getItem('amber-boutique-v1')||localStorage.getItem('amber-stat-v1');
   const oldKeys=existing?['amber-boutique-v1','amber-stat-v1','place-etoile-v1','amber-camera-v2']:
     ['amber-v2-boutique','amber-v2-stat','amber-v2-options','amber-v2-camera'];
   ['boutique','stat','options','camera'].forEach((kind,i)=>{
     const next='amber-village-'+kind,old=localStorage.getItem(oldKeys[i]);
     if(old!=null&&localStorage.getItem(next)==null)localStorage.setItem(next,old);
   });
 }catch{}
 const firstVisit=AmberAccueil();
 const config={volume:54,foley:84,ambience:58,mute:false,effects:true,voice:46,music:61,score:55,sens:8,fov:66,quality:'auto',fps:false,achievementAlerts:true,bankAds:true};
 try{const saved=JSON.parse(localStorage.getItem('amber-village-options'));if(saved?.music===0&&saved.score==null)config.score=0;for(let k in config)if(typeof saved?.[k]===typeof config[k])config[k]=saved[k]}catch{}
 if(!localStorageFlag())config.effects=true;
 function localStorageFlag(){try{return localStorage.getItem('amber-village-camera')==='1'}catch{return false}}
 const save=()=>{try{localStorage.setItem('amber-village-camera','1');localStorage.setItem('amber-village-options',JSON.stringify(config))}catch{}};
 const plaza=M.world(),room=M.world(true),village=SnowVillage(T,scene,plaza,renderer);
 let physics=plaza;
 const outside=new T.Group(),inside=new T.Group(),skyFog=scene.fog;
 for(const node of [...scene.children])if(node!==camera)outside.add(node);
 scene.add(outside,inside);inside.visible=false;
 const wardrobe=AmberCouture(T),decor=AmberBoutiqueDecor(T,wardrobe,outside,plaza,inside,room);
 let player=M.player();
 const avatar=SnowBaby(T,scene,camera,wardrobe),fx=SnowFX(T,scene,camera),audio=SnowSounds(config);
 const journey=AmberInitiation(T,outside,camera,village.starMesh,audio,config,firstVisit,{
   touch:()=>touchMode(),balance:()=>player.coins,
   ready(){
     const s=sports.state;
     return !player.indoor&&!chat.active&&!shop.busy&&!casino.busy&&!offices.busy&&!benches.active&&
       !photo.active&&!neige.active&&!phone.active&&phone.amount<.03&&!refuge.listening&&
       !fishing.busy&&!document.body.classList.contains('postcard')&&!mouseDown&&!orbit&&!player.punch&&
       player.grounded&&!player.slide&&!player.dash&&!player.smash&&
       (!s||(!s.view&&!s.hang&&s.reward<=0&&['held','loose','offer'].includes(s.state)))
   },
   clear(){clear();cancelPress();cameraPointer=null},
   finish(){
     clear();cancelPress();cameraPointer=null;
     if(phone.active)phone.close();
     else if(mode==='play'){canvas.focus({preventScroll:true});lockGrace=performance.now()+360;lock()}
   }
 });
 const benches=AmberBancs(T,plaza,outside,camera,avatar,audio,report);
 const neige=AmberNeige(T,outside,plaza,camera,avatar,village,fx,audio,report);
 const robins=AmberRobins(T,outside,village.perches,fx,audio);
 let quality=1,autoPixels=905,frames=0,elapsed=0,slowTime=0,fastTime=0,skipPerf=1;
 let mode='title',origin='title',page='',fps=false,clock=1.92,last=performance.now(),accum=0,mouseDown=false,orbit=false;
 let yaw=0,pitch=-.015,zoom=5.1,travel=6.7,focus=2.1,first=0,kick=0,pan=0,lagX=0,lagZ=0,thump=0;
 let lastX=0,lastY=0,lastZ=0,roll=0,runTime=0,lockGrace=0;
 const down=new Set(),pending={},held=new Set(),touch={x:0,z:0};
 let noteID,pressAt=null,awaitingFocus=false,phoneShown=0,openingArrow=false,freeMouse=false;
 // Le retardateur peut déclencher le salut pendant une pose.
 let waveStart=-10;
 function wave(){
   if(neige.active||clock-waveStart<1.6||phone.active||sports.active||shop.busy||!player.grounded||player.punch||player.slide||mouseDown)return;
   waveStart=clock;player.idle=0;
   audio.fx('hello');
 }
 function greeting(){
   const p=player;
   if(!p.grounded||p.dash||p.punch||p.slide||mouseDown||phone.active||chat.active||shop.busy||caves.menu||sports.active){
     waveStart=-10;
   }
   const u=clock-waveStart;
   p.hi=u<1.42?u:0;
 }
 function restoreHUD(){document.body.classList.remove('postcard')}
 const cancelPress=()=>{player.sportPower=0;pressAt=null;mouseDown=false;held.delete('hit');pending.cancel=true;pending.hit=false};
 function beginHit(){
    if(journey.active&&!journey.moving)return;
    if(mode!=='play'||phone.active||chat.active||shop.busy||caves.menu||pressAt!==null)return;
    if(caves.duel?.skip())return;
    if(caves.duel?.sim.f.solar||caves.duel?.sim.f.recoil)return;
    if(photo.active){photo.shoot();return}
    if(garden.held){garden.water(player,yaw,clock);return}
    if(neige.active)return;
    if(benches.active){benches.sip(player);return}
    if(fishing.press(player,yaw))return;
    pending.cancel=false;pressAt=performance.now();mouseDown=true;
 }
 function endHit(){
    if(fishing.state==='power'){fishing.release(player,yaw,pitch);return}
    if(pressAt===null)return;
    if(mode==='play'&&!phone.active&&!chat.active&&!shop.busy&&!caves.menu){pending.hit=true;pending.heldFor=(performance.now()-pressAt)/1000}
    pressAt=null;mouseDown=false;
 }
 const toast=(s,life=2400)=>{clearTimeout(noteID);$('notice').hidden=false;$('notice').textContent=s;noteID=setTimeout(()=>$('notice').hidden=true,life)};
 const music=Aboubatify(config,toast,()=>audio.score?.silence()),playerHUD=AmberPlayerHUD(music),fieldHUD=AmberFieldHUD(i=>audio.fx('coinTick',i));
 const stat=AmberStat(toast,()=>quest.data,()=>daily.data,report,()=>cash.data.lake);
 const alerts=AmberAvisSucces(config,audio);
 function credit(reward){
     const before=player.coins;
     if(!Number.isSafeInteger(before+reward))return false;
     player.coins+=reward;
     if(!shop.save(player,true)){player.coins=before;return false}
     if(reward){
       stat.count('earned',reward);stat.flush();fieldHUD.pickedUp(player.coins,reward);
       audio.fx('coin')
     }
     return true
 }
 const medals=AmberSucces({alerts,warn:toast,commit:credit});
 const tracker=AmberSuivi(audio);
 const daily=AmberMissions({
   balance:()=>player.coins,notify:tracker.push,
   eligible(q,budget){
     if(q.event==='titre')return music.tracks.length>=q.goal;
     if(q.zone==='boutique')return Object.values(AmberCatalogue.byId).some(item=>
       !shop.owned.has(item.id)&&item.price<=budget&&(q.code==='chic'?item.price>100:item.cat===q.code));
     if(q.code==='depot')return cash.data.installed&&AmberJeux.owned(cash.data.inventory).some(item=>item.price>100&&cash.data.inventory[item.id]>0);
     if(q.event==='revenu')return accounts.data.pcs.reduce((sum,pc,j)=>sum+(pc.owned?accounts.reserve(j).coins:0),0)>=q.goal;
     if(q.zone==='jardin'){
       const beds=plantation.data.beds;
       if(q.code==='plein'&&beds.every(Boolean))return false;
       if(!beds.some(b=>!b||b.end<Date.now()+600000)&&!['eau','secondes','arrosoir'].includes(q.event))return false;
       if(budget<10&&!beds.some(Boolean))return false
     }
     if(['chat','portrait','sapinPhoto','noel'].includes(q.event)&&album.photos.length>=album.max)return false;
     return true
   },
   commit(delta){
    const was=player.coins;
    if(!Number.isSafeInteger(was+delta)||was+delta<0)return false;
    player.coins+=delta;
    if(!shop.save(player,true)){player.coins=was;toast('Quêtes · Sauvegarde impossible');return false}
    if(delta>0){
     fieldHUD.pickedUp(player.coins,delta);stat.count('earned',delta);audio.fx('coin')
    }else if(delta<0){
     fieldHUD.paid(player.coins,-delta);stat.count('spent',-delta)
    }
    if(delta)stat.flush();
    return true
   }
 });
 function report(key,value){
   if(mode!=='play'||journey.active)return;
   medals.event(key,value);daily.event(key,value)
 }
 const walk=AmberBalade(T,camera,village,daily,report);
 const refuge=AmberCampement(T,outside,plaza,audio,fx,benches,daily,
   ()=>AmberParole(T,outside,camera,audio,{voice:'cesar',foreground:true,size:0,css:'#ffa838',rate:.031,hold:3.37}));
 const cesar=AmberCesar(T,outside,plaza,audio,fx,refuge,()=>journey.discover('cesar'));
 // Solde et parcelles sont écrits ensemble. Aucun débit si la transaction échoue.
 const plantation=AmberPlantation((delta,kind)=>{
   if(player.coins+delta<0)return false;
   player.coins+=delta;
   if(!shop.save(player,true)){
     player.coins-=delta;toast('Sauvegarde impossible. Solde et plantations inchangés.');return false;
   }
   if(delta>0){
     fieldHUD.pickedUp(player.coins,delta);audio.fx('coin');
     stat.count('earned',delta);stat.count('gardenCoins',delta);report('valeur',delta);report('source','jardin');
   }else if(delta<0){
     fieldHUD.paid(player.coins,-delta);stat.count('spent',-delta);stat.count('seedCost',-delta);
   }
   if(['sown','harvests','waterings'].includes(kind))stat.count(kind);
   if(kind!=='notice')stat.flush();
   return true;
 },report);
 const garden=AmberJardin(T,scene,outside,plaza,camera,avatar,fx,audio,plantation,{
   travel:enter=>shop.travel(enter,true),cancel:cancelPress,interact,sit:benches.use,time:()=>clock,pitch:()=>pitch
 });
 // Les jeux utilisent les mêmes pièces et le même point de sauvegarde que la boutique.
 const cash=AmberCaisse((cost,gain,kind,detail)=>{
   const before=player.coins;
   if(before<cost)return false;
   // Débiter la mise sans révéler le gain. Le résultat suit la sauvegarde
   // jusqu'à la dernière image du jeu, même en cas de rechargement.
   const animated=casino.busy&&['roulette','blackjack','slots','boxes','card'].includes(kind);
   if(animated){
    const events=[];
    AmberPartie((key,value=1)=>events.push([key,value]),cost,gain,kind,detail);
    cash.data.ticket={day:daily.data.day,round:daily.data.round,gain,events}
   }
   player.coins=before-cost+(animated?0:gain);
   if(!shop.save(player,true)){player.coins=before;return false}
   if(cost){stat.count('spent',cost);if(kind!=='fish')stat.count('casinoCost',cost);fieldHUD.paid(before-cost,cost)}
   if(['roulette','blackjack','slots','boxes','kept'].includes(kind))stat.count(kind);
   if(!animated){
    if(gain){
     stat.count('earned',gain);if(kind!=='fish')stat.count('casinoPay',gain);
     fieldHUD.pickedUp(player.coins,gain);audio.fx('coin')
    }
    if(kind==='fish'&&gain){report('ventePoisson',gain);report('source','peche')}
     else if(kind!=='fish')AmberPartie(report,cost,gain,kind,detail)
   }
   stat.flush();return true;
 },()=>player.coins);
 function revealCasino(){
  const ticket=cash.data.ticket;
  if(!ticket)return;
  daily.update();
  const sameRound=ticket.day===daily.data.day&&ticket.round===daily.data.round;
  delete cash.data.ticket;
  if(!daily.settle(sameRound?ticket.events:[],ticket.gain)){
   cash.data.ticket=ticket;return
  }
  // Un tirage en cours ne dévoile rien. Les succès ne dépendent pas du jour des quêtes.
  for(const [k,v] of ticket.events)medals.event(k,v);
  if(ticket.gain){stat.count('casinoPay',ticket.gain);stat.flush()}
 }
 const toys=AmberBreloques(T,renderer);
 const casino=AmberCasino(T,scene,outside,plaza,camera,avatar,audio,fx,cash,toys,{
   travel:enter=>shop.travel(enter,'casino'),sit:benches.use,start:()=>chat.begin(),end:()=>chat.end(),
   pay:revealCasino,time:()=>clock
 });
 const quest=AmberAventure(cash,(delta,kind)=>{
   const initial=player.coins;
   if(!Number.isSafeInteger(initial+delta)||initial+delta<0)return false;
   player.coins+=delta;
   if(!shop.save(player,true)){player.coins=initial;return false}
   if(delta<0){
    stat.count('spent',-delta);stat.count('keyCost',-delta);fieldHUD.paid(player.coins,-delta);
   }
   if(delta>0){
    stat.count('earned',delta);stat.count('lootCoins',delta);
    fieldHUD.pickedUp(player.coins,delta);audio.fx('coin');
   }
   if(kind==='scatter')report('coffre');
   if(delta>0)report('source','grotte');
   if(kind==='collect')stat.count('kept');
   if(kind!=='save')stat.flush();
   return true;
 });
 const bank=(()=>{
  let wasPlaying=null,wasFreeHere=false;
  const store=()=>shop.save(player,true);
  const book=AmberCompteRose({credit,restore:id=>quest.restoreKey(id),save:store});
  function resetInput(){
   clear();cancelPress();cameraPointer=null;last=performance.now();accum=0;skipPerf=1
  }
  function wake(){
   if(document.hidden)return;
   if(mode==='play'||!config.mute)audio.start();
   if(wasPlaying&&music.current===wasPlaying)music.play();
   wasPlaying=null
  }
  const reader=AmberPubEssai({
   enabled:()=>config.bankAds,sound:()=>!config.mute&&config.volume>0,
   pause(){
    document.body.classList.add('roseCinema');
    resetInput();wasPlaying=music.playing||music.pending?music.current:null;
    if(wasPlaying)music.pause();
    audio.suspend()
   },
   resume(){document.body.classList.remove('roseCinema');resetInput();wake()}
  });
  const windows=AmberAssurance({book,reader,config,audio,save:store,
   hold(){
    wasFreeHere=freeMouse;freeMouse=true;resetInput();
    if(document.pointerLockElement===canvas)document.exitPointerLock()
   },
   release(){
    freeMouse=wasFreeHere;resetInput();
    canvas.focus({preventScroll:true});lockGrace=performance.now()+570;lock()
   }
  });
  window.addEventListener('pagehide',()=>{reader.cancel();book.clearSession()});
  return {book,reader,windows,wake,
   observe:(a,b)=>book.observe(a,b,config.bankAds),
   askKey:(id,answer)=>windows.open(id,answer),
   zero(){
    if(!config.bankAds||player.coins||windows.active||reader.busy)return;
    const safe=!journey.active&&!shop.busy&&!cash.data.ticket&&!caves.menu&&!caves.duel&&!caves.climbing&&!casino.busy&&!offices.busy&&!refuge.listening&&
      !chat.active&&!phone.active&&phone.amount<.03&&!sports.active&&!benches.active&&!photo.active&&
      !fishing.busy&&!neige.active&&!mouseDown&&!orbit&&!player.punch&&!player.dash&&!player.smash&&!player.slide&&
      !document.body.classList.contains('postcard')&&player.grounded;
    if(book.zero(player.coins,config.bankAds,safe)){
     fieldHUD.paid(0);windows.open(6)
    }
   }
  }
 })();

 const caves=AmberGrotte(T,scene,outside,plaza,camera,quest,cash,toys,fx,audio,{
   insure:bank.askKey,canInsure:()=>!shop.busy,
   still:()=>{clear();cancelPress()},daily:report,travel:(enter,kind)=>shop.travel(enter,kind),start:()=>chat.begin(),end:()=>chat.end(),toast,
   freeze(){
    wasFree=freeMouse;freeMouse=true;clear();cancelPress();cameraPointer=null;
    if(document.pointerLockElement===canvas)document.exitPointerLock();
   },
   unfreeze(){
    freeMouse=wasFree;clear();cancelPress();canvas.focus({preventScroll:true});
    lockGrace=performance.now()+570;last=performance.now();accum=0;lock();
   },
   camera:()=>({yaw,pitch,fps,orbit,effects:config.effects,touch:touchMode()}),
   aim:(x,y)=>{yaw=x;pitch=y},shake:value=>{thump=max(thump,value)},cancel:cancelPress
 });
 // Même transaction que les caisses et les clés, statistique distincte du casino.
 const marketBell=AmberAvisBourse($('marketBell'),audio);
 const accounts=AmberComptes(cash,(cost,gain,kind,rows)=>{
   const before=player.coins;player.coins+=gain-cost;
   if(!shop.save(player,true)){player.coins=before;return false}
   if(kind==='lecture')return true;
   if(cost){stat.count('spent',cost);stat.count('businessCost',cost);fieldHUD.paid(player.coins,cost)}
   if(gain){
    stat.count('earned',gain);fieldHUD.pickedUp(player.coins,gain);audio.fx('coin')
   }
   if(kind==='objet'&&rows!=null&&AmberJeux.item(rows)?.price>100)report('depot');
   if(kind==='placement'){report('societe',accounts.data.positions.at(-1).i);stat.count('trades');stat.count('invested',cost)}
   if(kind==='vente'){
    marketBell.push(rows);
    stat.count('sold',gain);
    for(const row of rows){
     medals.trade(row);stat.count('closed',row.amount);
     if(row.why!=='manual')stat.count('automatic');
     if(row.pay>row.amount){
       stat.count('winsMarket');report('vente');report('profit',row.pay-row.amount);report('source','bourse');
       report(row.side<0?'baisse':'hausse');if(row.pay*10>=row.amount*11)report('marge')
     }
    }
   }
   if(kind==='revenu'){stat.count('passive',gain);report('revenu',gain);report('source','villa')}
   if(kind==='ordinateur')stat.count('stations');
   if(kind==='logiciel')stat.count('software');
   stat.flush();return true
 });
 const offices=AmberAffaires(T,scene,outside,plaza,renderer,avatar,audio,fx,stat,toys,cash,accounts,{
  camera,travel:(enter,type)=>shop.travel(enter,type),sit:benches.use,start:()=>chat.begin(),end:()=>chat.end(),time:()=>clock
 });
 let syncTime=-1;
 function synchronize(){
  const quote=accounts.tick();
  if(quote===syncTime)return;
  syncTime=quote;
  const rows=accounts.sync();
  if(!rows)toast(accounts.error,2700);
 }
 const album=AmberAlbum();
 let atelier=null;
 const photo=AmberClic(canvas,album,audio,{
   office:()=>offices.kind,pool:p=>offices.swimming(p),
   allowed:()=>mode==='play'&&!caves.duel&&!sports.active&&!shop.busy&&!chat.active,
   snapshot:(posing=false)=>walk.snapshot(player,villagers,physics,posing),
   first:()=>fps,view,wave,returnToAlbum:openPhone,ready:()=>phone.amount<.01,
   start(){
     refuge.hush();neige.cancel();cancelPress();orbit=false;
     if(phone.active)phone.close();
     else{canvas.focus({preventScroll:true});lock()}
   },
   end(){cancelPress();orbit=false;canvas.focus({preventScroll:true})}
 });
 const phone=AmberPhone(T,scene,camera,avatar,music,config,{
   bank,journey,daily,stat,medals,album,plantation,cash,toys,accounts,screens:offices.screens,photoAvailable:()=>!sports.active,openLens:photo.enter,coins:()=>player.coins,
   sfx:k=>audio.fx(k),open:openPhone,
   change:key=>{if(key==='quality')resize();showOpts();save()},
   closed:()=>{
     journey.close();cancelPress();orbit=false;
     if(mode==='play'){canvas.focus({preventScroll:true});lockGrace=performance.now()+360;lock()}
   },
   home:()=>{
      setMode('title');music.pause();phone.close();reset(true);origin='title';pitch=-.015;
   }
 });
 const porto=PortoWalk(T,outside,plaza,fx,audio),jacobin=AmberJacobin(T,inside,wardrobe,audio,fx,room);
 const sports=AmberSports(T,outside,plaza,camera,fx,audio,stat,avatar,{
   daily:report,goal:medals.goal,shot:journey.shot,learning:journey.learning,board:village.cretes.announce,streak:fieldHUD.streak,cancel:cancelPress,earn:n=>emit('coin',n),kick:n=>{thump=n}
 });
 const fabien=AmberFabien(T,outside,plaza,audio,fx);
 const fishing=AmberPeche(T,scene,outside,camera,plaza,avatar,audio,fx,village.lac,cash,fabien,journey,firstVisit,stat,report,toast,renderer);
 let villagers=[porto,cesar,fabien,...sports.players];
 function chooseNPC(p){
   if(chat.active||!villagers.length)return;
   let closest=villagers[0];
   for(const npc of villagers)if(npc.distance(p)<closest.distance(p))closest=npc;
   if(chat.partner!==closest)chat.useNPC(closest,physics);
 }
 let wasFree=false;
 function askPorto(){
   if(mode!=='play'||phone.active||phone.amount>.06||shop.busy||chat.active||player.smash)return false;
   chooseNPC(player);
   if(!chat.open(player))return false;
   if(chat.partner===porto)journey.discover('porto');
   else if(chat.partner===cesar)journey.discover('cesar');
   else if(chat.partner.field)journey.discover(chat.partner.field.id);
   report('salut',chat.partner.name||(chat.partner.seller?'Jacobin':'Porto'));
   return true;
 }
 const chat=PortoDialogue(T,camera,physics,porto,audio,{
   daily,ask:askPorto,sport:sports.offer,garden,renderer,cash,caves,accounts,fishing,
   begin(){
     audio.start();wasFree=freeMouse;freeMouse=true;clear();cancelPress();cameraPointer=null;
     if(document.pointerLockElement===canvas)document.exitPointerLock();
     Object.assign(player,{vx:0,vz:0,vy:0,walk:0,speed:0,idle:0,sit:0,low:0,lowTime:0,slide:false,dash:0,
       punch:0,punchQ:0,attackHold:0,windup:0,pivot:0,flipTime:0,turn:0,bounce:0,jumpQ:0,impact:0,land:0});
     lastX=player.x;lastY=player.y;lastZ=player.z;accum=0;
   },
   end(){
     freeMouse=wasFree;clear();cancelPress();canvas.focus({preventScroll:true});
     lockGrace=performance.now()+570;awaitingFocus=!wasFree;lock();
   }
 });
 function area(indoor,house=false,club=false,depth='',office=''){
   refuge.hush();offices.set(office);
   caves.set(depth);player.cavern=depth;player.club=club;
   casino.set(club);
   neige.clear();viewStore.clear();garden.set(house);player.greenhouse=house;
   if(indoor&&!house&&!club&&!depth&&!office){
     decor.build();
     if(!atelier)atelier=AmberMercerie(T,inside,album,audio);
   }
   outside.visible=!indoor;inside.visible=indoor&&!house&&!club&&!depth&&!office;
   physics=office?offices.room:depth?caves.room:club?casino.room:house?garden.room:indoor?room:plaza;scene.fog=depth?caves.fog:house?garden.fog:indoor?null:skyFog;
   if(indoor)sports.finish();
   villagers=office?[offices.npc]:depth==='duel'?[]:depth?[caves.npc]:club?[casino.npc]:house?[garden.npc]:indoor?[jacobin]:[porto,cesar,fabien,...sports.players];if(villagers.length)chat.useNPC(villagers[0],physics);
   renderer.shadowMap.needsUpdate=true;fx.clear();
 }
 function place(x,z,face,y=0){
   medals.land();
   const {coins,indoor,shoes,mask,wrap}=player;
   Object.assign(player,M.player(x,z),{x,z,y,ground:y,face,goal:face,coins,indoor,shoes,mask,wrap});
   lastX=x;lastY=y;lastZ=z;accum=0;focus=y+1.85;
   pan=roll=kick=thump=lagX=lagZ=0;
 }
 function interact(){
   if(journey.active)return false;
   if(mode!=='play'||phone.active||phone.amount>.06||chat.active||shop.busy)return false;
   if(neige.active||photo.active)return true;
   if(benches.active)return benches.use(player);
   if(!sports.active&&fishing.enter(player)){restoreHUD();return true}
   if(!player.indoor&&!sports.active&&cesar.call(player))return true;
   if(offices.action(player)){restoreHUD();return true}
   if(offices.active)return askPorto();
   if(caves.action(player)){restoreHUD();return true}
   if(caves.active)return !caves.duel&&askPorto();
   if(sports.take(player)){
     fishing.reset();
     journey.discover(sports.state.f.id);restoreHUD();return true
   }
   const used=(!garden.active&&casino.action(player))||(!casino.active&&garden.action(player,yaw,clock))||(!casino.active&&!garden.active&&shop.action(player))||askPorto()||(!player.indoor&&!sports.active&&!pressAt&&benches.use(player));
   if(benches.active){clear();cancelPress()}
   if(used)restoreHUD();
   return used;
 }
 const viewStore=AmberVitrine(T,wardrobe,scene,camera,renderer);
 const shop=AmberBoutique(T,decor,avatar,camera,audio,viewStore,{
   bank,daily,medals,player:()=>player,toast,interact,position:place,plantation,cash,casino,quest,accounts,offices,
   paid:(balance,price,cat)=>{fieldHUD.paid(balance,price);stat.paid(cat,price);report(cat);if(price>100)report('chic')},
   spark:tier=>{fx.event('purchase',tier,player,physics);decor.sale();jacobin.thanks()},
   halt(cursor){
     wasFree=freeMouse;clear();cancelPress();cameraPointer=null;
     if(cursor){
       freeMouse=true;if(document.pointerLockElement===canvas)document.exitPointerLock();
     }
   },
   resume(cursor){
     if(!cursor)fieldHUD.shop(player.indoor&&!caves.duel,player.coins);
     clear();freeMouse=wasFree;lockGrace=performance.now()+570;
     canvas.focus({preventScroll:true});if(cursor&&!wasFree){awaitingFocus=true;lock()}
   },
   where(indoor,house){
     if(indoor&&!player.indoor)journey.discover(house===true?'jardin':house||'boutique');
     if(house==='villa'||house==='bourse'){
       area(indoor,false,false,'',indoor?house:'');player.indoor=indoor;
       if(indoor){place(0,5.024,PI);yaw=0}
       else{
        const a=offices.sites[house].angle,x=25.813*sin(a),z=25.813*cos(a);
        place(x,z,a+PI,M.ground(x,z));yaw=-a
       }
       first=+fps;travel=fps?0:zoom;skipPerf=1.6;runTime=2;return
     }
     const club=house==='casino';
     if(house==='camp'||house==='duel'){
      restoreHUD();
      area(indoor,false,false,indoor?house:'');player.indoor=indoor;
      if(!indoor){place(0,-69.725,0);yaw=PI}
      else if(house==='duel'){place(0,7.44,PI);yaw=0}
      else if(quest.data.prizes.length){
        // Décaler Amber pour laisser le couvercle et le bouton E visibles.
        place(3.352,2.911,PI+.669);yaw=fps?-.669:-.105;
      }
      else{place(0,6.53,PI);yaw=0}
      const atChest=indoor&&house==='camp'&&quest.data.prizes.length;
      pitch=atChest?(fps?.133:.268):fps?.008:house==='duel'?.185:indoor?.214:.113;runTime=2;first=+fps;
      travel=fps?0:zoom;skipPerf=1.8;return;
     }
     area(indoor,house===true&&indoor,club&&indoor);player.indoor=indoor;
     if(indoor&&club){place(0,5.55,PI);yaw=0}
     else if(indoor&&house){place(0,5.48,PI);yaw=0}
     else if(indoor){jacobin.reset();place(0,8.52,PI);yaw=0}
     else{
       const a=club?casino.angle:house?PI/2:decor.angle,r=club?25.45:house?25.01:26.57,x=r*sin(a),z=r*cos(a);
       place(x,z,a+PI,M.ground(x,z));yaw=-a;
     }
     // Le seuil oriente Amber dans la pièce sans modifier l’inclinaison à la souris.
     if(!house)pitch=fps?.037:indoor?.166:.127;
     first=+fps;travel=fps?0:house?zoom:3.72;
     skipPerf=1;runTime=2;
   }
 });
 firstVisit.restore({stat,shop,daily,plantation,cash,quest,accounts});
 // L’identifiant correspond à la destination, au PNJ ou au terrain utilisé.
 journey.setLandmarks([
   {id:'boutique',label:'Boutique',at:decor.entry,lift:3.34,porch:1.55},
   {id:'jardin',label:'Jardin',at:{x:28.74,z:0},lift:2.86,porch:1.6},
   {id:'casino',label:'Casino',at:{x:28.29*sin(casino.angle),z:28.29*cos(casino.angle)},lift:3.77,porch:1.86},
   ...Object.entries(offices.sites).map(([name,s])=>({id:name,label:name,at:s.entry,lift:3.45,porch:1.66})),
   {id:'cesar',label:'César',at:{x:refuge.tx,z:refuge.front},lift:refuge.H+3.45,porch:.54},
   {id:'porto',label:'Porto',at:porto.n,lift:3.26,npc:true},
   ...sports.landmarks,
   {id:'peche',label:'Lac de Fabien',at:village.lac.barrel,lift:3.68,far:91,
    sport:{x:38,z:-51,project(v){const b=village.lac.barrel;v.set(b.x,3.546,b.z).project(camera)}}},
   {id:'camp',label:'Arthur',at:{x:0,z:-72.27},lift:3.45,far:48,porch:1.66}
 ]);
 function openPhone(){
   if(fishing.busy||bank.windows.active||bank.reader.busy)return;
   if(journey.active&&!journey.canPhone)return;
   if(caves.duel){if(!shop.busy)caves.pauseDuel();return}
   if(mode!=='play'||phone.active||chat.active||shop.busy||caves.menu)return;
   const page=journey.open()?'lanterne':photo.active?'album':'home';
   if(photo.active)photo.exit();
   restoreHUD();neige.cancel();
   freeMouse=false;phoneShown=performance.now();cancelPress();orbit=false;cameraPointer=null;
   canvas.focus({preventScroll:true});
   if(document.pointerLockElement===canvas)document.exitPointerLock();
   refuge.hush();audio.start();phone.show(page);
 }
 function resize(){
    quality=config.quality==='auto'?1:Number(config.quality);
    const w=max(1,innerWidth),h=max(1,innerHeight),ratio=w/h;
    const target=config.quality==='auto'?autoPixels:[495,790,1350][quality];
    const scale=min(window.devicePixelRatio||1,target/min(h,w*1.1),Math.sqrt(2350000/(w*h)));
    const width=max(1,Math.round(w*scale)),height=max(1,Math.round(h*scale));
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
    camera.aspect=ratio;camera.updateProjectionMatrix();skipPerf=1.6;
 }
 function icon(id,key){$(id).querySelector('use').setAttribute('href','#'+key)}
 for(const button of document.querySelectorAll('button'))button.addEventListener('mouseenter',()=>audio.fx('ui'));
 function showOpts(){
   document.body.classList.toggle('fx-off',!config.effects);
   for(let id of ['sens','fov','volume','foley','ambience','score','music','voice','quality'])$(id).value=config[id];
   if(!config.achievementAlerts)alerts.clear();
   if(!config.bankAds){bank.reader.cancel();bank.book.observe(0,0,false)}
   for(let id of ['effects','fps','achievementAlerts','bankAds'])$(id).checked=config[id];
   for(const id of ['volume','foley','ambience','score','music','voice'])$('out-'+id).textContent=config[id]+' %';$('out-sens').textContent=(config.sens/8).toFixed(2).replace('.',',')+' ×';$('out-fov').textContent=config.fov+'°';
   icon('sound',config.mute?'muted':'audio');
   $('sound').setAttribute('aria-label',config.mute?'Activer le son':'Couper le son');
   $('stats').hidden=!config.fps;audio.volume();music.sync();
 }
 for(const id of ['sens','fov','volume','foley','ambience','score','music','voice','quality','effects','fps','achievementAlerts','bankAds']){
   $(id).addEventListener('input',()=>{
     const el=$(id);config[id]=el.type==='checkbox'?el.checked:id==='quality'?el.value:+el.value;
     if(id==='quality')resize();
     if(id==='volume')config.mute=false;
     showOpts();save();
   });
 }
 function toggleSound(){config.mute=!config.mute;if(!config.mute)audio.start();showOpts();save()}
 function full(){
   const request=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();
   if(request)request.catch(()=>toast('La touche F11 active le plein écran.'));else toast('Utilise F11 pour le plein écran.');
 }
 document.addEventListener('fullscreenchange',()=>{icon('screen',document.fullscreenElement?'small':'full');$('screen').setAttribute('aria-label',document.fullscreenElement?'Quitter le plein écran':'Plein écran');resize()});
 const touchMode=()=>document.body.classList.contains('touch');
 function clear(){
   neige.cancel();
   openingArrow=false;down.clear();held.clear();for(const k in pending)delete pending[k];
   pressAt=null;mouseDown=orbit=false;touch.x=touch.z=0;$('nub').style.transform='';
 }
 function setMode(m){
   photo.exit();restoreHUD();waveStart=-10;player.hi=0;
   if(m==='title'){medals.finish();alerts.clear()}
   mode=m;document.body.dataset.mode=m;freeMouse=false;
   $('dialog').hidden=m!=='pause';$('notice').hidden=true;
   clear();accum=0;last=performance.now();skipPerf=1;
   if(m!=='play'&&document.pointerLockElement===canvas)document.exitPointerLock();
 }
 function lock(){
   if(bank.reader.busy||phone.active||chat.active||shop.busy||caves.menu||freeMouse||touchMode()||document.pointerLockElement===canvas||!canvas.requestPointerLock)return;
   try{const request=canvas.requestPointerLock();if(request)request.catch(()=>{})}catch{}
 }
 function play(force=false){
   const starting=mode==='title'||origin==='title'&&mode==='pause';
   audio.start();if(starting){player.idle=0;pitch=.122;runTime=0;lastX=player.x;lastY=player.y;lastZ=player.z}
   setMode('play');origin='play';caves.resume();
   if(starting)journey.start(force===true,player);
   if(!casino.busy)revealCasino();
   canvas.focus({preventScroll:true});lock();audio.fx('tap');lockGrace=performance.now()+480;
 }
 function modal(which){
   audio.start();audio.fx('tap');
   if(mode!=='pause'){origin=mode;setMode('pause')}
   $('replayStory').hidden=origin!=='title';
   secret(false);$('secretOptions').hidden=which!=='options'||origin!=='title';
   page=which;$('dialog').classList.toggle('guide',page==='controls');
   $('heading').textContent=which==='controls'?'Commandes':'Réglages';
   for(const id of ['controls','options'])$(id+'Page').hidden=which!==id;
   $('closeBtn').focus({preventScroll:true});$('dialog').querySelector('section').scrollTop=0;showOpts();
 }
 let taps=0,lastTap=-Infinity;
 function secret(ready){
   taps=0;$('resetButton').hidden=!ready;$('resetConfirm').hidden=true;$('resetResult').hidden=true;
 }
 $('resetUnlock').onclick=()=>{
   if(mode!=='pause'||origin!=='title'||page!=='options')return;
   const now=performance.now();if(now-lastTap>1550)taps=0;lastTap=now;
   audio.fx('ui');if(++taps>=5){secret(true);$('resetButton').scrollIntoView({block:'nearest'});audio.fx('favorite')}
 };
 $('resetButton').onclick=()=>{
   if($('resetButton').hidden)return;
   secret(false);$('resetConfirm').hidden=false;$('resetCancel').focus();
 };
 $('resetCancel').onclick=()=>secret(false);
 $('resetYes').onclick=()=>{
   if($('resetConfirm').hidden||mode!=='pause'||page!=='options'||origin!=='title')return;
   const savedShop=shop.erase(player),savedStats=stat.erase();
   journey.reset();firstVisit.arm();
   tracker.reset();marketBell.reset();syncTime=-1;fieldHUD.reset();secret(false);
   $('resetResult').hidden=false;$('resetResult').textContent=savedShop&&savedStats?'Progression et statistiques réinitialisées.':'Réinitialisation en mémoire. Échec de la sauvegarde locale.';
   audio.fx('back');
 };
 function back(){
   audio.fx('back');
   setMode('title');
 }
 function reset(title=false){
   fishing.reset();
   journey.reset();
   walk.reset();tracker.reset();benches.end(player);neige.clear(true);village.cat.reset();
   sports.finish();stat.flush();area(false);decor.highlight(null,0);fieldHUD.reset();for(const npc of villagers)npc.reset();chat.reset();
   player=M.player();player.indoor=false;shop.reset(player);stat.init(player.coins,shop.owned);player.face=player.goal=title?0:PI;
   yaw=0;pitch=title?-.015:.122;travel=title?6.65:5.1;first=0;fps=false;
   focus=2.1;pan=roll=kick=thump=lagX=lagZ=0;zoom=5.1;lastX=player.x;lastY=player.y;lastZ=player.z;runTime=0;
   document.body.classList.remove('first');clear();
 }
 function view(){
   if(journey.active||chat.active||shop.busy)return;
   fps=!fps;document.body.classList.toggle('first',fps);
   if(fps)pitch=clamp(pitch,-1.47,1.33);else pitch=clamp(pitch,-.91,1.07);
   audio.fx('tap');
 }
 $('replayStory').onclick=()=>play(true);
 $('play').onclick=()=>play();$('guide').onclick=()=>modal('controls');
 $('prefs').onclick=()=>modal('options');$('pauseBtn').onclick=openPhone;
 $('closeBtn').onclick=back;
 $('sound').onclick=toggleSound;$('screen').onclick=full;
 for(const btn of document.querySelectorAll('.back'))btn.onclick=back;
 $('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))back()});
 function turn(dx,dy,k=1){
   if(journey.active&&!journey.moving)return;
   if(mode!=='play'||phone.active||chat.active||shop.busy||caves.menu||Math.abs(dx)>800||Math.abs(dy)>600)return;
   const combat=caves.duel?.sim.f;
   if(caves.climbing||fishing.photo)return;
   if(combat?.id===5&&(combat.movie||combat.stage==='flight'))return;
   if((sports.active||fishing.held)&&orbit)k*=.59;
   if(photo.active)k/=photo.zoom;
   yaw+=dx*.000295*config.sens*k;
   pitch=clamp(pitch+dy*.000246*config.sens*k,fps?-1.49:benches.active?-.18:-.96,fps?1.49:1.16);
   pan=clamp(pan+dx*.00029,-.041,.041);
 }
 document.addEventListener('pointerlockchange',()=>{
   if(document.pointerLockElement===canvas){
      if(mode!=='play'||phone.active||chat.active||shop.busy||caves.menu)document.exitPointerLock();
      awaitingFocus=false;return;
   }
   if(!bank.windows.active&&!bank.reader.busy&&mode==='play'&&!freeMouse&&!chat.active&&!shop.busy&&!phone.active&&!awaitingFocus&&(photo.active||performance.now()>lockGrace))openPhone();
 });
 document.addEventListener('mousemove',e=>{if(!bank.windows.active&&!bank.reader.busy&&(document.pointerLockElement===canvas||orbit))turn(e.movementX,e.movementY)});
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||mode!=='play'||phone.active||chat.active||shop.busy||caves.menu||document.pointerLockElement===canvas)return;
   if(!journey.active&&!photo.active&&shop.hit(e.clientX,e.clientY,offices.prompt||caves.prompt||casino.prompt||garden.prompt||fishing.prompt||cesar.prompt)){e.preventDefault();e.stopImmediatePropagation()}
 },{capture:true});
 canvas.addEventListener('mousedown',e=>{
   if(mode!=='play'||phone.active||chat.active||shop.busy||caves.menu||touchMode())return;
   if(journey.active&&!journey.moving){if(!e.button)journey.advance();return}
   if(e.button===0){
     if(photo.active){photo.shoot();return}
     if(!document.pointerLockElement){const wasFree=freeMouse;freeMouse=false;lock();if(wasFree||awaitingFocus){awaitingFocus=false;if(!sports.active&&!fishing.held)return}}
     beginHit();
   }
   if(e.button===2){orbit=true;if((sports.active||fishing.held)&&!document.pointerLockElement){freeMouse=false;lock()}}
 });
 window.addEventListener('mouseup',e=>{if(!e.button)endHit();if(e.button===2)orbit=false});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{
   e.preventDefault();if(journey.active||mode!=='play'||!e.deltaY||phone.active||chat.active||shop.busy||caves.menu)return;
   if(photo.active){photo.lens(-Math.sign(e.deltaY));return}
   if(fps){if(e.deltaY>0){view();zoom=3.25}return}
   zoom=clamp(zoom+Math.sign(e.deltaY)*.63,2.4,8.35);if(zoom===2.4&&e.deltaY<0)view();
 },{passive:false});
 const bindings={Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyC:'down',ControlLeft:'down',ControlRight:'down'};
 const keys=['KeyW','KeyS','KeyA','KeyD','KeyE','KeyX','AltLeft','AltRight',...Object.keys(bindings)];
 // Prefer physical keys (ZQSD on AZERTY); virtual keyboards sometimes only report a key value.
 function inputCode(e){
   if(e.code&&e.code!=='Unidentified')return e.code;
   const key=e.key||'';
   if(/^[a-z]$/i.test(key)){const k=key.toUpperCase();return 'Key'+(k==='Z'?'W':k==='Q'?'A':k)}
   return ({' ':'Space',Control:'ControlLeft',Shift:'ShiftLeft',Alt:'AltLeft',Esc:'Escape',Up:'ArrowUp',Down:'ArrowDown',Left:'ArrowLeft',Right:'ArrowRight'})[key]||key;
 }
 // The arrow keys still operate the phone. Listen before dispatch, including on AZERTY.
 const debugCode=['ArrowUp','ArrowDown','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyB','KeyA'];
 let comboIndex=0,fromGame=false;
 function debugCoin(e,k){
   if(e.repeat)return false;
   if(e.altKey||e.ctrlKey||e.metaKey||chat.active||shop.busy){comboIndex=0;return false}
   const value=/^[ab]$/i.test(e.key||'')?'Key'+e.key.toUpperCase():k==='KeyA'&&/^q$/i.test(e.key||'')?'KeyQ':k;
   if(debugCode[comboIndex]!==value)comboIndex=0;
   if(value!==debugCode[comboIndex])return false;
   if(comboIndex===0)fromGame=!phone.active;
   comboIndex++;
   if(comboIndex!==debugCode.length)return false;
   comboIndex=0;
   if(fromGame&&phone.active)phone.close();
   emit('coin',100);return true;
 }
 let secretKeys='',lastSecret=0;
 function trophyCode(e,k){
   if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||mode==='pause'||phone.active||chat.active||shop.busy||caves.menu||caves.duel||
     e.target?.matches?.('input,textarea,[contenteditable=true]'))return false;
   const now=performance.now(),word='skibidi';
   if(now-lastSecret>1730)secretKeys='';
   if(!/^Key[A-Z]$/.test(k))return false;
   lastSecret=now;
   const letter=k.slice(-1).toLowerCase();
   secretKeys=word.startsWith(secretKeys+letter)?secretKeys+letter:letter==='s'?'s':'';
   if(secretKeys===word){
    secretKeys='';
    if(!quest.unlocked&&!quest.testTrophies()){toast(quest.error);return true}
    audio.fx('keyMade',4);if(!caves.active)toast('Cinq trophées réunis  •  Retourne chez Arthur',2900);
    if(caves.camp&&caves.active)caves.camp.refresh();
    return true
   }
   return secretKeys.length>1
 }
 document.addEventListener('keydown',e=>{
   if(bank.windows.active||bank.reader.busy)return;
   const k=inputCode(e);
   if(trophyCode(e,k)){e.preventDefault();return}
   if(mode==='pause'){
     if(k==='Escape'&&!e.repeat){e.preventDefault();if(!$('resetConfirm').hidden)secret(false);else back()}
     return;
   }
   if(mode==='play'){
     if(journey.active){
       if(e.metaKey||e.ctrlKey&&!keys.includes(k))return;
       if(journey.input(k,e.repeat)){e.preventDefault();return}
     }
     if(caves.menu){
       if(!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!e.repeat||k.startsWith('Arrow'))caves.key(k)}
       return;
     }
     if(caves.duel&&!shop.busy){
       if(k==='Escape'||k==='ArrowUp'){e.preventDefault();if(!e.repeat)caves.pauseDuel();return}
       if(['KeyP','KeyH','KeyB','Tab'].includes(k)){e.preventDefault();return}
       if(caves.duel.select&&/^(Digit|Numpad)[1-3]$/.test(k)){
        e.preventDefault();if(!e.repeat)caves.duel.select(Number(k.slice(-1))-1);return
      }
      if(['Enter','Space'].includes(k)&&caves.duel.skip()){e.preventDefault();return}
     }
     if(k==='KeyF'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&caves.active&&!chat.active&&!phone.active&&!shop.busy&&!photo.active&&caves.keep(player,e.repeat)){e.preventDefault();return}
     if(offices.busy){offices.key(e,k);return}
     if(casino.busy){casino.key(e,k);return}
     if(album.large){
       if(k==='Tab'||k==='Enter'||k==='Space')return;
       if(!e.repeat&&['Escape','Backspace','NumpadEnter'].includes(k))album.hide();
       if(k==='ArrowLeft'||k==='ArrowRight')album.turn(k==='ArrowLeft'?-1:1);
       e.preventDefault();return;
     }
     if(!phone.active&&!chat.active&&!shop.busy&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
       if(!photo.active&&fishing.key(k,e.repeat,player)){e.preventDefault();return}
       if(photo.active&&['KeyH','KeyE','KeyB','KeyV','Equal','Minus','NumpadAdd','NumpadSubtract','Escape','Backspace','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','NumpadEnter'].includes(k)){
         if(!e.repeat)photo.key(k);
         e.preventDefault();return;
       }
       if(k==='KeyP'){e.preventDefault();if(!e.repeat&&!photo.active)photo.enter();return}
     }
     if(!journey.active&&!caves.duel&&debugCoin(e,k)){e.preventDefault();return}
     if(shop.busy){
       if(!e.altKey&&!e.metaKey&&!e.ctrlKey){e.preventDefault();if(!e.repeat||k.startsWith('Arrow'))shop.key(k,e.shiftKey)}
       return;
     }
     if(chat.active&&chat.gifts.key(e,k))return;
     if(chat.active&&k!=='KeyM'&&k!=='KeyF'){
       if(e.metaKey||e.altKey||e.ctrlKey)return;
       e.preventDefault();if(!e.repeat)chat.key(k,e.key);return;
     }
     if(k==='KeyB'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!phone.active&&!sports.active){
       e.preventDefault();
       if(!e.repeat&&!mouseDown&&!benches.active&&phone.amount<.08&&neige.start(player)){
         waveStart=-10;
       }
       return;
     }
     if(k==='KeyH'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!phone.active){
       e.preventDefault();if(e.repeat)return;
       if(!sports.active)document.body.classList.toggle('postcard');
       return;
     }
     if(k==='Tab'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
       e.preventDefault();if(e.repeat)return;
       if(phone.active){phone.close();return}
       if(garden.putAway()||sports.drop(player,yaw))return;
       // A locked FPS cursor cannot reach the exposed tab. Release it explicitly.
       freeMouse=!freeMouse;cancelPress();orbit=false;
       if(freeMouse){if(document.pointerLockElement===canvas)document.exitPointerLock()}
       else{canvas.focus({preventScroll:true});lock()}
       return;
     }
     if(phone.active){
       if((k==='Escape'&&performance.now()-phoneShown<140)||e.repeat&&(openingArrow&&k==='ArrowUp'||['Escape','Enter','Space','Backspace','NumpadEnter'].includes(k))){e.preventDefault();return}
       if(phone.key(k)){e.preventDefault();return}
     }
     if(!phone.active&&!chat.active&&k.startsWith('Arrow')&&!e.repeat&&shop.key(k)){e.preventDefault();return}
     if(['Escape','ArrowUp'].includes(k)){
       e.preventDefault();if(!e.repeat){openingArrow=k==='ArrowUp';openPhone()}return;
     }
     if(k.startsWith('Arrow')){e.preventDefault();return}
   }
   if(k==='KeyM'&&!e.repeat&&!e.ctrlKey){toggleSound();return}
   if(k==='KeyF'&&!e.repeat&&!e.ctrlKey){full();return}
   if(mode==='title'&&['Enter','Space','KeyW','KeyA','KeyS','KeyD'].includes(k)&&!e.repeat){
     if(e.target instanceof HTMLButtonElement&&(k==='Enter'||k==='Space'))return;
     e.preventDefault();play();if(journey.active||k==='Space'||k==='Enter')return;
   }
   if(mode!=='play'||e.metaKey)return;
   if(keys.includes(k)||k==='KeyV')e.preventDefault();
   if(e.repeat)return;
   if(k==='KeyV')view();
   if(k==='KeyE'){if(interact()||sports.active||garden.held||fishing.held)return;beginHit()}
   if(bindings[k])pending[bindings[k]]=true;
   down.add(k);
 });
 window.addEventListener('keyup',e=>{const code=inputCode(e);down.delete(code);if(code==='KeyR')journey.release();
    if(/^(Digit|Numpad)[1-3]$/.test(code))caves.duel?.release?.(Number(code.slice(-1))-1);
    if(code==='KeyB'&&neige.active)neige.release(player,yaw,pitch);
    if(code==='ArrowUp')openingArrow=false;if(code==='KeyE'&&!fishing.held)endHit()});
 window.addEventListener('blur',()=>{journey.release();clear();cancelPress();awaitingFocus=true});
 document.addEventListener('visibilitychange',()=>{
    if(document.hidden){medals.finish();journey.release();if(caves.duel&&!shop.busy)caves.pauseDuel();clear();cancelPress();stat.flush();audio.suspend()}
    else if(!bank.reader.playing)bank.wake()
    last=performance.now();
 });
 window.addEventListener('resize',resize);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();clear();toast('Restauration de l’image…')});
 canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;resize()});
 function pointerDevice(e){
   if(e.pointerType==='touch')document.body.classList.add('touch');
   else if(e.pointerType==='mouse'&&mode!=='play')document.body.classList.remove('touch');
 }
 window.addEventListener('pointerdown',pointerDevice,{capture:true});
 let cameraPointer,tx,ty;
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&mode==='play'&&!phone.active&&!chat.active&&!shop.busy){
   if(journey.active&&!journey.moving){journey.advance();return}
   cameraPointer=e.pointerId;canvas.setPointerCapture(cameraPointer);tx=e.clientX;ty=e.clientY;
 }});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId===cameraPointer){
   turn(e.clientX-tx,e.clientY-ty,2.16);tx=e.clientX;ty=e.clientY;
 }});
 for(const type of ['pointerup','pointercancel'])canvas.addEventListener(type,e=>{if(e.pointerId===cameraPointer)cameraPointer=null});
 for(const b of document.querySelectorAll('[data-control]')){
   const k=b.dataset.control;
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(k==='cam')view();else if(k==='hit')beginHit();else{held.add(k);pending[k==='low'?'down':k]=true}};
   b.onlostpointercapture=()=>{held.delete(k);if(k==='hit')endHit()};
 }
 $('sportE').onclick=interact;
 $('sportUse').onpointerdown=e=>{e.preventDefault();interact()};
 $('sportDrop').onpointerdown=e=>{e.preventDefault();sports.drop(player,yaw)};
 const stick=$('stick');
 function moveStick(e){
   if(!stick.hasPointerCapture(e.pointerId))return;let b=stick.getBoundingClientRect();
   let dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,scale=max(41,hypot(dx,dy));
   touch.x=dx/scale;touch.z=dy/scale;$('nub').style.transform='translate('+touch.x*38+'px,'+touch.z*38+'px)';
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);moveStick(e)};stick.onpointermove=moveStick;
 stick.onlostpointercapture=()=>{touch.x=touch.z=0;$('nub').style.transform=''};
 // Generic downward sole/hat crossing. The contact follows the animated
 // head rather than assuming a fixed height for seated or leaning villagers.
 function helpTakeoff(p){
   for(const npc of villagers){
     if(npc.distance(p)>6.8)continue;
     const h=npc.headTop(),x=h.x-p.x,z=h.z-p.z,dy=h.y-p.y;
     if(dy<1.78||dy>3.64)continue;
     const dx=input.x||0,dz=input.z||0,len=hypot(dx,dz)||1;
     const speed=hypot(p.vx,p.vz),toHat=hypot(x,z);
     if((x*dx+z*dz)/len<.74*toHat)continue;
     // Estimate arrival with the same acceleration and run speed as the
     // air controls. Keep the apex low for a nearby hat, with no auto-aim.
     const arrival=toHat/8.8+max(0,8.8-speed)**2/(2*26*8.8);
     if(arrival>.764)continue;
     const clearance=.107+clamp((arrival-.5)*1.78,0,.41);
     p.vy=max(p.vy,Math.sqrt(49*(dy+clearance)));break;
   }
 }
 function bounceOnHead(p,wasY){
   if(p.grounded||p.vy>=0)return;
   for(const npc of villagers){
     if(npc.distance(p)>1.65)continue;
     const h=npc.headTop(),d=hypot(p.x-h.x,p.z-h.z);
     if(d>.754||wasY<h.y-.082||p.y>h.y+.003)continue;
     const hard=p.smash;
     p.y=h.y;p.vy=hard?14.18:12.08;p.airJump=p.airDash=1;
     p.airtime=p.jumpQ=p.dash=p.wall=p.wallKick=p.coyote=p.flipTime=p.turn=p.smashClock=0;
     p.smash=p.wallSlide=p.slide=false;p.flip=p.twirl=0;p.chainWindow=0;p.lastJump='tremplin';p.anim='jump';
     report('rebond',npc.name||(npc.seller?'Jacobin':'Porto'));npc.bounce();fx.event('spring',hard,p,physics);audio.fx('spring',hard,p);kick=-.118;thump=.43;
     return;
   }
 }
 function emit(k,v){
   // Les gains passent par cet événement. La restauration du solde reste silencieuse.
   if(k==='coin'){
     const amount=v===undefined?1:v;
     if(mode==='play'&&Number.isSafeInteger(amount)&&amount>0&&Number.isSafeInteger(player.coins+amount)){
       player.coins+=amount;shop.save(player);stat.count('earned',amount);stat.flush();fieldHUD.pickedUp(player.coins,amount);audio.fx('coin');
       if(shop.failed)toast('Sauvegarde locale indisponible',2500);
     }
     return;
   }
   if(journey.active){
     journey.event(k);fx.event(k,v,player,physics);audio.fx(k,v,player);return
   }
   if(k==='foot'&&(offices.swimming(player)||fishing.wet))return;
   if(k==='jump'||k==='dash'||k==='land'||k==='slam')medals.motion(k,v,player.grounded);
   if(k==='jump'||k==='dash')stat.count(k);
   if(k==='jump'&&v!=='rebond')report(v);
   if(k==='dash'){report('dash');if(!player.grounded)report('aerien')}
   if(k==='jump'&&v==='saut')helpTakeoff(player);
   if(caves.duel)caves.duel.event(k,player,yaw,fps);
   if(k==='hit'||k==='slam')for(const npc of villagers)npc.impact(player,k==='slam');
   const hit=k==='hit'&&caves.duel?.sim.f.id===5?null:fx.event(k,v,player,physics);
   audio.fx(k,v,player);
   if(hit){
     audio.fx('contact',fx.finish(hit),player);
     hit.knock?.(clock,fx,audio,player.power,0,1)
   }
   const parcel=hit||(k==='land'||k==='slam'?player.object:null);
   if(parcel?.kind==='gift'){village.parcels.ring(parcel,clock,fx,audio);report('train')}
   if(k==='slam'){kick=.255;thump=1}
   if(k==='jump')kick=-.057;
   if(k==='land')kick=clamp(v*.088,0,.135);
   if(k==='dash'){thump=.249;fieldHUD.dashUsed(player.dashCD)}
   if(k==='hit'){pan+=(player.combo%2?.019:-.019)*(1+player.power);thump+=player.power*.44}
 }
 const input={},renderPose={};
 function fixed(dt){
   const duel=caves.duel?.sim.f;
   if(duel?.slow>0)dt*=.57;
   const key=k=>down.has(k)?1:0;
   let x=key('KeyD')-key('KeyA')+touch.x,z=key('KeyS')-key('KeyW')+touch.z;
   // Le pilotage reste relatif à l’écran, même si on tournait la caméra en embarquant.
   if(duel?.id===5&&duel.stage==='flight'){input.x=x;input.z=z}
   else{input.x=x*cos(yaw)-z*sin(yaw);input.z=x*sin(yaw)+z*cos(yaw)}
   input.look=PI-yaw;input.fp=fps;
   input.slow=key('AltLeft')||key('AltRight')||key('KeyX');
   input.low=key('KeyC')||key('ControlLeft')||key('ControlRight')||held.has('low');
   input.jump=!!pending.jump;input.dash=!!pending.dash;input.down=!!pending.down;
   input.hit=!!pending.hit;input.holding=mouseDown;input.heldFor=pending.heldFor||0;
   input.cancelAttack=!!pending.cancel;input.phone=phone.active;
   lastX=player.x;lastY=player.y;lastZ=player.z;
   if(journey.active){
     // Même moteur de déplacement, sans déclencher de quêtes ni frapper les voisins.
     for(const k in pending)pending[k]=false;
     if(!journey.moving){
       input.x=input.z=0;input.holding=input.jump=input.dash=input.hit=input.low=input.down=false;
       input.cancelAttack=true
     }
     M.tick(player,input,physics,dt,emit);player.idle=min(3,player.idle);
     if(journey.moving)journey.moved(hypot(player.x-lastX,player.z-lastZ));
     return
   }
   // Le très bref arrêt sur impact ne doit pas avaler la touche suivante.
   const stop=caves.duel?.sim.f.hitStop>0;
   const waiting=caves.duel?caves.duel.before(player,input,dt):caves.ladder(player,input,x,z,dt);
   if(!stop)for(const k in pending)pending[k]=false;
   if(waiting)return;
   if(benches.tick(player,input,dt))return;
   offices.before(player,input);
   if(!player.indoor&&fishing.before(player,input,dt,yaw,orbit))return;
   const dunk=sports.before(player,input,dt,yaw,pitch,orbit||touchMode()&&mouseDown,phone.active);
   if(!dunk){
     M.tick(player,input,physics,dt,emit);bounceOnHead(player,lastY);
     if(player.speed>.08){
       const length=hypot(player.x-lastX,player.z-lastZ);
       if(player.grounded)stat.count('distance',length);
       if(!fishing.wet)walk.step(player,lastX,lastZ,length)
     }
   }
   sports.tick(player,dt);
   caves.duel?.tick(player,dt,lastY);
 }
 function frameCam(dt,title,p,t){
   const moves=config.effects,fxLevel=+moves;
   if(caves.duel&&!shop.busy&&!title)caves.duel.track(p,dt);
   const a=title?sin(t*.19)*.026:yaw;
   const eye=+fps;
   first=damp(first,eye,22,dt);if(Math.abs(first-eye)<.001)first=eye;
   kick=damp(kick,0,13,dt);pan=damp(pan,0,12,dt);thump=damp(thump,0,11,dt);
   const ratio=camera.aspect, portrait=clamp((1.1-ratio)/.55,0,1);
   const introMix=title?0:clamp(runTime/.31,0,1);
   const easing=introMix*introMix*(3-2*introMix);
   let pitchAngle=(-.019+sin(t*.37)*.003)*(1-easing)+pitch*easing;
   const norm=clamp((p.speed-5)*.084,0,1);
   const arenaView=caves.duel?.sim.b.size||0;
   const baseFov=title?61+portrait*7:config.fov-fishing.aiming*6+(arenaView?4:0)+first*6-sports.aiming*(sports.state?.B?6-10*first:6)+fxLevel*(norm*6.8+(p.dash?8:0)+thump*4);
   const targetFov=photo.active?360/PI*Math.atan(Math.tan(baseFov*PI/360)/photo.zoom):baseFov;
   camera.fov=title?targetFov:chat.active?targetFov:damp(camera.fov,targetFov,p.dash?23:9,dt);
   camera.updateProjectionMatrix();
   const h=p.y+(title?2.16+portrait*.64:1.85+(arenaView?(.212*arenaView-.092)*(1-first):0)-.43*p.low-.29*p.sit);
   focus=damp(focus,h,first>.5?45:p.grounded?21:15,dt);
   focus=clamp(focus,h-.42,h+.53);
   let cy=focus+(p.y+1.34-p.low*.32-p.sit*.25-focus)*first;
   if(!p.indoor)cy-=fishing.water*(.436+.241*first);
   cy+=fxLevel*(sin(p.stride*2)*p.walk*(p.grounded?.021:0)*first-kick*(.7+first*.22));
   const dist=(6.45+portrait*.76)*(1-easing)+(zoom+norm*.47*fxLevel+arenaView*.358)*(1-first)*easing;
   const gap=title?0:.048*fxLevel*(1-first);
   lagX=damp(lagX,p.vx*gap,7.8,dt);lagZ=damp(lagZ,p.vz*gap,7.8,dt);
   if(p.chair&&!title)pitchAngle=benches.angleFor(p,a,pitchAngle,physics,first);
   if(offices.active)pitchAngle=offices.angle(p,pitchAngle,cy,dist);
   if(!p.indoor&&AmberRivage.near(p.x,p.z)&&dist>.26)pitchAngle=max(pitchAngle,-Math.asin(clamp((cy-.312)/dist,0,.98)));
   const dirY=-sin(pitchAngle);
   const dx=-sin(a)*cos(pitchAngle)*dist-lagX,dy=-dirY*dist,dz=cos(a)*cos(pitchAngle)*dist-lagZ;
   const L=max(.001,hypot(dx,dy,dz)),u=dx/L,v=dy/L,w=dz/L;
   const allowed=title?L:L<=.001?0:(physics.orbit||physics.cameraDistance)(p.x,cy,p.z,u,v,w,L);
   travel=title?L:min(allowed,damp(travel,offices.active||caves.active||garden.active||casino.active?allowed:L,first>.1?26:9,dt));
   camera.position.set(p.x+u*travel,cy+v*travel,p.z+w*travel);
   if(fishing.aiming>.002&&!title){
    const shift=1.106*fishing.aiming*(1-first);
    camera.position.x+=cos(a)*shift;camera.position.z+=sin(a)*shift
   }
   const side=(p.vx*cos(a)+p.vz*sin(a))*.0018;
   roll=damp(roll,fxLevel*clamp(-side-pan,-.05,.05),12,dt);
   camera.rotation.set(-pitchAngle+thump*sin(t*47)*.016*fxLevel,-a,roll,'YXZ');
   p.listening=music.playing&&!title;
   p.listenLevel=p.listening?music.levels[0]:0;
   sports.updateCam(camera,p,dt,first,!title&&!phone.active&&!chat.active&&!journey.active,config.effects);
   neige.frame(camera,dt,first,!title&&!p.indoor&&!chat.active&&!shop.busy&&!sports.active&&!phone.active);
   if(!title){chat.frame(p);shop.frame(p);casino.frame(p,dt)}
   const cinema=caves.camera(p,dt);
   const caught=!title&&fishing.frame(p,t,dt,first);
   const external=cinema||chat.active||shop.fitting||casino.busy||caught,fp=first>.6&&!external;
   p.converse=external&&!caught&&!chat.leaving;p.reply=chat.amber;p.voice=chat.syllable;p.topic=chat.kind;p.choosing=chat.choosing;
   const bodyVisible=casino.busy||caves.menu==='trophy'?false:external?hypot(camera.position.x-p.x,camera.position.z-p.z)>.94:travel>1.02;
   sports.posture(p);if(fishing.expression)p.sportFace=fishing.expression;
   neige.prepare(p,yaw);photo.pose(p,yaw);
   const handsBusy=phone.active||phone.amount>.08||external||photo.active;
   garden.prepare(p,a,dt,handsBusy);
   caves.duel?.pose(p);
   journey.frame(p,t,dt,a);
   avatar.animate(p,t,dt,fp&&!journey.away,PI-a,title,bodyVisible&&!journey.away);
   phone.update(p,t,dt,!title&&fp);
   // Les mains de la vue subjective gardent leur taille apparente mais restent
   // en deçà des vitres et du dossier. Rétablir l’échelle de prise du téléphone.
   avatar.eyeHands.scale.setScalar(fp&&(offices.active||garden.active||casino.active||p.chair)?.336+.664*phone.amount:1);
   avatar.finishPose(p,t,dt,phone.amount,fp&&!journey.away,title,caves.duel?.sim.f.id===5);
   caves.hands(avatar,p,t,fp);
   journey.look(avatar,t);
   benches.pose(p,t,fp,phone.amount);offices.pose(p,t,dt,fp,handsBusy);
   neige.pose(p,dt,t,a,pitch,fp,villagers,document.body.classList.contains('postcard'));
   garden.pose(p,t,dt,fp,a,handsBusy);
   if(garden.active)garden.nearCamera(external?Infinity:travel);
   if(!title){
     const enable=!journey.active&&!photo.active&&!neige.active&&!phone.active&&phone.amount<.06&&!chat.active&&!shop.busy&&!caves.menu&&!document.body.classList.contains('postcard');
     fishing.pose(p,t,dt,fp,a,pitch,orbit,enable&&!sports.active&&!benches.active);
     const byBarrel=fishing.marker(p,enable&&!sports.active&&!benches.active,avatar.root.visible);
     const atOffice=offices.marker(p,enable&&!benches.active&&!sports.active);
     const atCave=caves.marker(p,enable&&!benches.active&&!sports.active);
     const atCasino=casino.marker(p,enable&&!garden.active&&!caves.active&&!benches.active);
     const atGarden=garden.marker(p,enable&&!caves.active&&!casino.active&&!benches.active,a);
     const tent=cesar.marker(p,enable&&!p.indoor&&!benches.active&&!sports.active,avatar.root.visible);
     const shopping=byBarrel||tent||shop.marker(p,enable&&!tent&&!offices.active&&!atOffice&&!caves.active&&!atCave&&!garden.active&&!casino.active&&!atGarden&&!atCasino)||atGarden||atCasino||atCave||atOffice;
     chooseNPC(p);
     const catching=sports.draw(p,t,dt,fp&&!journey.away,phone.amount>.08,enable);
     journey.practice(sports,p,dt,enable);
     fishing.practice(p,enable,touchMode(),orbit);
     const nearNpc=!caves.duel&&!benches.active&&chat.partner.reachable(p);
     const onBench=benches.marker(p,enable&&!p.indoor&&!nearNpc&&!shopping&&!catching&&!sports.active,dt,t);
     chat.marker(p,enable&&!fishing.busy&&!caves.duel&&!shopping&&!catching&&!benches.active);
     $('sportUse').hidden=!(enable&&(shopping||onBench||benches.active||catching||nearNpc));
     decor.highlight(shop.target,t);shop.present(dt,t,offices.prompt||caves.prompt||casino.prompt||garden.prompt||fishing.prompt||cesar.prompt);
     if(garden.active)garden.labels(p,t,dt,enable&&!benches.active,viewStore.world);
   }
   
 }
 function performanceMeter(dt){
   if(skipPerf>0){skipPerf-=dt;elapsed=frames=0;return}
   frames++;elapsed+=dt;if(elapsed<.65)return;
   let rate=frames/elapsed;
   if(config.fps)$('stats').textContent=Math.round(rate)+' FPS  ·  '+renderer.domElement.width+' × '+renderer.domElement.height;
   if(config.quality==='auto'&&mode!=='pause'){
     slowTime=rate<48?slowTime+elapsed:0;fastTime=rate>57?fastTime+elapsed:0;
     if(slowTime>1.7&&autoPixels>485){autoPixels=max(480,autoPixels-115);slowTime=0;resize()}
     else if(fastTime>8&&autoPixels<905){autoPixels=min(905,autoPixels+65);fastTime=0;resize()}
   }
   frames=0;elapsed=0;
 }
 const step=1/120;
 function drawPlayer(dt){
   const f=clamp(accum/step,0,1);
   Object.assign(renderPose,player);
   if(runTime>step){
     renderPose.x=lastX+(player.x-lastX)*f;
     renderPose.y=lastY+(player.y-lastY)*f;
     renderPose.z=lastZ+(player.z-lastZ)*f;
   }
   frameCam(dt,false,renderPose,clock);
 }
 let lastPausedFrame=-Infinity;
 const duelsMusic=['idol','tahmed','hamta','victor','allard','alain'];
 function theme(){
   const f=caves.duel?.sim.f;
   if(f){
     if(f.id===5){
       if(f.stage==='prairie'&&!f.movie)return 'antoine';
       if(f.stage==='flight'||f.stage==='turbo'||f.movie==='launch'||f.movie==='turbo'||f.movie==='win')return 'fusee';
     }
     return duelsMusic[f.id]||'arthur'
   }
   if(player.indoor){
     if(offices.active)return offices.kind==='villa'?'alexandre':'dorothee';
     if(caves.active)return 'arthur';
     if(garden.active)return 'antoine';
     if(casino.active)return 'casino';
     return 'jacobin'
   }
   if(Math.hypot(player.x-refuge.tx,player.z-refuge.front)<(audio.score?.now==='cesar'?7.6:5.7))return 'cesar';
   if(fishing.held||AmberRivage.music(player.x,player.z,audio.score?.now==='peche'))return 'peche';
   return AmberPark.surface(player.x,player.z)||'place'
 }
 function frame(now){
   let raw=(now-last)/1000,dt=clamp(raw,.0001,.085);last=now;
   if(document.hidden||bank.windows.active||bank.reader.playing){requestAnimationFrame(frame);return}
   if(mode==='pause'){
     if(now-lastPausedFrame<100){requestAnimationFrame(frame);return}
     lastPausedFrame=now;
   }
   const title=mode==='title'||(mode==='pause'&&origin==='title');
   if(mode!=='pause'){
     clock+=dt;
     if(mode==='play'){
       bank.zero();
       if(bank.windows.active){requestAnimationFrame(frame);return}
       if(journey.waiting)journey.checkBalance(player,dt);
       if(journey.active)journey.tick(dt);
       if(!journey.active){daily.check();synchronize()}
       marketBell.tick(dt,accounts,journey.active||chat.active||shop.busy||casino.busy||offices.busy||photo.active||caves.duel||caves.menu);
       runTime+=dt;stat.tick(min(.5,raw>0?raw:0));shop.racks(dt);
       // Une cinématique peut prendre la main pendant la réouverture de la grotte.
       if(caves.menu&&caves.menu!=='keys'&&!shop.busy){accum=0}
       else if(offices.busy){accum=0}
       else if(casino.busy){casino.tick(player,clock,dt);accum=0}
       else if(shop.busy){shop.tick(dt,player);accum=0}
       else if(chat.active){
         chat.tick(dt,player);player.dashCD=max(0,player.dashCD-dt);accum=0;
       }else{
         accum+=dt;while(accum>=step){fixed(step);accum-=step}
       }
       fieldHUD.tick(dt,player.dashCD);
     }else {
       player.idle=1.8;player.clock=clock;player.face=.114*sin(clock*.81);player.goal=player.face;
     }
     if(!title){
       greeting();
       photo.tick(player,now,dt);
     }
     if(!title)caves.tick(player,clock,dt,!journey.active&&!shop.busy&&!chat.active&&!phone.active&&!photo.active&&!sports.active&&!benches.active);
     for(const npc of villagers)npc.tick(player,clock,dt,chat,yaw,title,npc===fabien&&fishing);
     if(!title)fishing.tick(player,clock,dt,yaw,pitch,orbit,!phone.active&&!chat.active&&!photo.active&&!shop.busy&&!journey.active&&!benches.active&&!sports.active);
     if(!title)garden.tick(player,clock,dt,chat.active||photo.active||shop.busy);
     if(!title){
       const surface=!player.indoor&&AmberRivage.area(player.x,player.z)&&player.x>30?'peche':player.indoor?(offices.active?offices.kind:casino.active?'casino':garden.active?'jardin':caves.active?'grotte':'boutique'):AmberPark.surface(player.x,player.z)||'place';
       if(!journey.active)walk.listen(music,dt);
       tracker.tick(daily,surface,dt,journey.active||chat.active||photo.active||(shop.busy&&!casino.busy)||!!caves.menu||!!caves.duel||document.body.classList.contains('postcard'),phone.active)
     }
     if(title)frameCam(dt,true,player,clock);else drawPlayer(dt);
     offices.tick(player,clock,dt,chat.active);
     if(player.indoor&&!offices.active&&!caves.active&&!garden.active&&!casino.active){decor.tick(dt);atelier.update(clock,dt,player,decor.saleAge)}else if(!player.indoor){
       if(player.smash||player.slide||player.dash||sports.active)neige.cancel();
       neige.update(player,clock,dt,villagers,!chat.active&&!shop.busy&&!sports.active,fps);
       village.tick(clock,camera,player,quality,title?null:audio);casino.outside(clock);
       if(journey.stop==='cesar')refuge.root.visible=true;
       journey.outside(player,clock,dt,!title&&!phone.active&&!photo.active&&!chat.active&&!shop.busy&&!sports.active&&!document.body.classList.contains('postcard'));
       village.cretes.update(clock,camera.position,player,stat,sports.state);
       village.cat.tick(clock,dt,player,camera,fx,title?null:audio,quality);
       robins.update(player,clock,dt,!title&&!chat.active&&!shop.busy,yaw,camera.position);
     }
     fx.tick(dt,player,fps&&!shop.fitting,clock,music.playing&&!title,phone.active);
   }
   if(mode==='play')medals.tick(dt,journey.active||photo.active||chat.active||phone.active||phone.amount>.03||
      !!caves.menu||!!caves.duel?.sim.f.movie||shop.fitting||document.body.classList.contains('postcard'));
   playerHUD.tick(mode==='play',now);
   const personal=music.pending||music.playing;
   const duel=caves.duel?.sim.f,track=title?'':theme();
   // Conserver le départ paisible de la prairie. Monter en puissance
   // progressivement, sans couper la boucle au changement de phase.
   const energy=track==='fusee'?1:duel&&duelsMusic.includes(track)?
     (duel.phase>=3||duel.demon?1:duel.phase===2?(duel.id<3?.88:.63):.22):0;
   audio.score?.tick(track,personal,mode==='pause'?.32:chat.active||journey.active?.42:phone.active?.68:duel?.movie?.64:track==='peche'&&fishing.state==='bite'?.72:1,energy);
   audio.tick(player,mode==='pause',yaw,fps,title&&!personal);
   renderer.render(scene,camera);
   if(photo.active)photo.afterRender();
   if(mode!=='pause')performanceMeter(raw);
   requestAnimationFrame(frame);
 }
 // Use the browser's normal activation policy for the quiet menu chimes.
 function wakeTitle(){
   if(mode!=='play'&&!config.mute&&!bank.reader.playing)audio.start();
 }
 window.addEventListener('pointerdown',wakeTitle,{capture:true});
 window.addEventListener('keydown',wakeTitle,{capture:true});
 showOpts();resize();reset(true);
 medals.init({stat,quest,shop,daily,accounts,cash,plantation,boss:()=>caves.duel?.sim.f.id});
 window.addEventListener('pagehide',medals.finish);
 wakeTitle();
 frameCam(.016,true,player,clock);village.tick(clock,camera,player,quality);fx.tick(0,player,false,clock);
 renderer.render(scene,camera);
 $('loading').hidden=true;last=performance.now();requestAnimationFrame(frame);

 // Stat fait partie du jeu. Le démarrage reste autonome même sans le fichier stat.js.
 // Durées en secondes, distances en mètres. Jamais de coordonnées de téléportation.
 function AmberStat(warn,adventure,missions,signal=()=>{},lake=()=>AmberLac.fresh()){
  const key='amber-village-stat', data={
    time:0,distance:0,jump:0,dash:0,earned:0,spent:0,V:0,P:0,C:0,
    businessCost:0,stations:0,software:0,passive:0,trades:0,invested:0,closed:0,sold:0,automatic:0,winsMarket:0,swims:0,baignades:0,bells:0,
    sown:0,waterings:0,harvests:0,gardenCoins:0,seedCost:0,
    keyCost:0,lootCoins:0,casinoCost:0,casinoPay:0,roulette:0,blackjack:0,slots:0,boxes:0,kept:0,
    footTries:0,footWins:0,footCoins:0,footBest:0,steals:0,
    basketTries:0,basketWins:0,basketCoins:0,basketBest:0,dunks:0,swishes:0,threes:0
  };
  let session=0,dirty=false,delay=0,loaded=false,notified=false;
  try{
    const old=JSON.parse(localStorage.getItem(key));
    if(old&&typeof old==='object'){
      for(const k of Object.keys(data))if(Number.isFinite(old[k])&&old[k]>=0)data[k]=old[k];
      loaded=true;
    }
  }catch{}
  function flush(){
    if(!dirty)return;
    try{localStorage.setItem(key,JSON.stringify(data));dirty=false}
    catch{if(!notified){notified=true;warn('Les statistiques restent en mémoire pour cette session.')}}
  }
  function init(coins,owned){
    if(loaded)return;
    // Reconstitue le minimum connu sur les anciennes sauvegardes.
    for(const id of owned){
      const item=AmberCatalogue.byId[id];
      if(item?.price>0){data[item.cat]++;data.spent+=item.price}
    }
    data.earned=coins+data.spent;loaded=dirty=true;flush();
  }
  function erase(){
    for(const k of Object.keys(data))data[k]=0;
    session=delay=0;loaded=dirty=true;notified=false;
    flush();
    return !dirty;
  }
  function tick(dt){
    session+=dt;data.time+=dt;delay+=dt;dirty=true;
    if(delay>=5){delay=0;flush()}
  }
  function count(k,n=1){
    data[k]+=n;dirty=true;
    if(k==='swims')signal('bain');else if(k==='bells')signal('cloche')
  }
  function paid(cat,n){count(cat);count('spent',n);flush()}
  function score(game,coins,streak,dunk,swish,points){
    count(game+'Wins');count(game+'Coins',coins);
    data[game+'Best']=Math.max(streak,data[game+'Best']);
    if(dunk)count('dunks');
    if(swish)count('swishes');
    if(game==='basket'&&points===3)count('threes');
  }
  const num=n=>Math.floor(n).toLocaleString('fr-FR');
  const time=t=>num(t/3600)+' h '+String(Math.floor(t/60)%60).padStart(2,'0')+' min '+String(Math.floor(t)%60).padStart(2,'0')+' s';
  const pct=k=>data[k+'Tries']?Math.round(100*data[k+'Wins']/data[k+'Tries'])+' %':'—';
  function sheet(i){
    const d=data;
    switch(i){
      case 10:{
        const q=lake();
        return ['Lac de Fabien','Poissons pêchés',num(q.total),[
         ['Espèces vues',q.best.filter(Boolean).length+' / '+AmberLac.fish.length],
         ['Record de poids',q.total?AmberLac.weight(Math.max(...q.best)):'—'],
         ['Série sans raté',num(q.longest)],['Légendaires',num(q.legend)],
         ['Prises vendues',num(q.sold)],['Pièces gagnées',num(q.earned)],['Baignades',num(d.baignades)]]]
      }
      case 9:{
        const q=missions();
        return ['Chez César','Quêtes finies',num(q.total),[
         ['Acceptées',num(q.accepted)],['Difficiles et plus',num(q.hard)],['Journées finies',num(q.days)],['Série actuelle',num(q.streak)+' j'],
         ['Meilleure série',num(q.best)+' j'],['Pièces gagnées',num(q.earned)],['Campement',CarnetCesar.lvls.filter(k=>q.total>=k).length+' / 7']]]
      }
      case 0:return ['Carnet de voyage','Temps de jeu',time(d.time),[
        ['Session en cours',time(session)],['Distance à pied',d.distance<1000?num(d.distance)+' m':(d.distance/1000).toFixed(2).replace('.',',')+' km'],
        ['Sauts',num(d.jump)],['Dashs',num(d.dash)],['Pièces gagnées',num(d.earned)],['Pièces dépensées',num(d.spent)]]];
      case 1:return ['Vestiaire','Achats',num(d.V+d.P+d.C),[
        ['Visage et tête',num(d.V)],['Paires de chaussures',num(d.P)],['Cocons',num(d.C)],['Pièces dépensées',num(d.spent-d.seedCost-d.casinoCost-d.keyCost-d.businessCost-missions().spent)]]];
      case 2:return ['Football','Buts',num(d.footWins),[
        ['Frappes',num(d.footTries)],['Réussite',pct('foot')],['Meilleure série',num(d.footBest)],['Interceptions',num(d.steals)],['Pièces gagnées',num(d.footCoins)]]];
      case 7:return ['Villa','Pièces générées',num(d.passive),[
        ['Postes acquis',num(d.stations+1)+' / 3'],['Logiciels achetés',num(d.software)],['Baignades',num(d.swims)],
        ['Hors placements',num(d.businessCost-d.invested)+' pièces']]];
      case 8:return ['Bourse','Résultat réalisé',(d.sold>d.closed?'+':'')+num(d.sold-d.closed),[
        ['Achats',num(d.trades)],['Pièces investies',num(d.invested)],['Encore en jeu',num(d.invested-d.closed)],
        ['Ventes gagnantes',num(d.winsMarket)],['Clôtures auto.',num(d.automatic)],['Coups de cloche',num(d.bells)]]];
      case 6:{
        const a=adventure(),sum=arr=>arr.reduce((v,n)=>v+n,0);
        return ['Grotte','Victoires',num(sum(a.wins)),[
         ...AmberGardiens.slice(0,a.wins.slice(0,5).every(n=>n>0)?6:5).map((b,i)=>[b.name+'  × '+num(a.wins[i]),AmberTempsDuel(a.best[i])]),
         ['Défaites',num(sum(a.lost))],['Pièces des coffres',num(d.lootCoins)]]];
      }
      case 5:return ['Casino','Bilan en pièces',(d.casinoPay>d.casinoCost?'+':'')+num(d.casinoPay-d.casinoCost),[
        ['Mains terminées',num(d.blackjack)],['Roulette',num(d.roulette)],['Machine à sous',num(d.slots)],['Caisses ouvertes',num(d.boxes)],['Pièces versées',num(d.casinoCost)],['Pièces reçues',num(d.casinoPay)]]];
      case 4:return ['Potager','Récoltes',num(d.harvests),[
        ['Graines semées',num(d.sown)],['Arrosages utiles',num(d.waterings)],['Pièces gagnées',num(d.gardenCoins)],['Pièces dépensées',num(d.seedCost)]]];
      case 3:return ['Basket','Paniers',num(d.basketWins),[
        ['Tirs',num(d.basketTries)],['Réussite',pct('basket')],['Meilleure série',num(d.basketBest)],['Dunks',num(d.dunks)],['Trois points',num(d.threes)],['Sans toucher le cercle',num(d.swishes)],['Pièces gagnées',num(d.basketCoins)]]];
    }
  }
  window.addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
  return {init,erase,tick,count,score,paid,flush,sheet,value:key=>Math.floor(data[key]||0)};
 }
})();
