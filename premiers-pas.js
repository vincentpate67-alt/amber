'use strict';
// Cette décision précède stat.init(), qui sauvegarde déjà des compteurs à zéro
// sur le menu titre. Ouvrir les réglages ne doit pas consommer la première visite.
function AmberAccueil(){
 const key='amber-village-initiation',visited=new Set(),shots=new Set();
 let step='à faire',legacy=false;
 function save(){
  try{localStorage.setItem(key,JSON.stringify({step,visited:[...visited],shots:[...shots]}))}catch{}
 }
 function mark(value){step=value;save()}
 try{
  const saved=localStorage.getItem(key);
  if(saved===null){
   legacy=!!(localStorage.getItem('amber-village-stat')||localStorage.getItem('amber-village-boutique'));
   mark(legacy?'vu':'à faire')
  }else if(saved==='vu'||saved==='à faire'){step=saved;legacy=true}
  else{
   const state=JSON.parse(saved);
   step=['à faire','pièces','vu'].includes(state?.step)?state.step:'vu';
   if(Array.isArray(state?.shots))for(const id of ['foot','basket','peche'])if(state.shots.includes(id))shots.add(id);
   if(Array.isArray(state?.visited))for(const id of state.visited)if(typeof id==='string')visited.add(id)
  }
 }catch{}
 return {get pending(){return step!=='vu'},get collecting(){return step==='pièces'},
  arm(){shots.clear();visited.clear();mark('à faire')},collect:()=>mark('pièces'),seen:()=>mark('vu'),
  // Les anciennes versions ne notaient pas les entrées. N'inférer que les
  // lieux dont une activité a réellement laissé une trace dans la partie.
  restore({stat,shop,daily,plantation,cash,quest,accounts}){
   if(!legacy)return;
   legacy=false;
   const played=(...keys)=>keys.some(k=>stat.value(k)>0);
   if(shop.owned.size>3||played('V','P','C'))visited.add('boutique');
   if(plantation.data.installed||plantation.data.beds.some(Boolean)||played('sown','harvests','waterings'))visited.add('jardin');
   if(cash.data.lake.total||cash.data.lake.rod||cash.data.lake.app)visited.add('peche');
   if(cash.data.installed||played('roulette','blackjack','slots','boxes'))visited.add('casino');
   if(quest.data.fight||quest.data.keys.some(Boolean)||played('keyCost','lootCoins'))visited.add('camp');
   if(accounts.data.bourse||played('bells','trades'))visited.add('bourse');
   if(accounts.data.bureau||accounts.data.pcs.some(pc=>pc.item!=null)||played('stations','software','swims','passive'))visited.add('villa');
   if(daily.data.installed||daily.data.accepted)visited.add('cesar');
   for(const game of ['foot','basket'])if(played(game+'Tries',game+'Wins'))visited.add(game);
   save()
  },
  trained:id=>shots.has(id),
  train(id){if(!shots.has(id)){shots.add(id);save()}},
  replaySports(){if(shots.size){shots.clear();save()}},
  visited:id=>visited.has(id),
  visit(id){if(!visited.has(id)){visited.add(id);save()}}
 }
}

// Fiche non bloquante. Les étapes suivent l’état du ballon, y compris si
// Amber le reprend, s’en éloigne, ou interrompt une charge avec le téléphone.
function AmberPremierTir(firstVisit,audio,touch){
 const $=id=>document.getElementById(id);
 const card=$('fieldCoach'),order=card.querySelector('.star-order'),keys=$('coachKey');
 const beads=[...$('coachBeads').children],bar=$('coachProgress');
 const notes={
  wait:['Attends le gardien','Tab','Aboubakar rejoint sa cage.'],
  drop:['Pose le ballon','Tab','Place-toi face au but étoilé.'],
  near:['Rejoins le ballon','','Reste tout près pour pouvoir tirer.'],
  take:['Reprends le ballon','E','Approche-toi pour le récupérer.'],
  foot:['Vise le but','Clic droit','Maintiens pour voir la trajectoire.'],
  basket:['Vise le panier','Clic droit','Maintiens pour voir la trajectoire.'],
  hold:['Charge ton tir','Clic gauche','Maintiens, puis relâche pour tirer.'],
  release:['Relâche pour tirer','Clic gauche','Plus tu charges, plus tu tires fort.'],
  sent:['Tir envoyé !','✓','À toi de jouer !']
 };
 let last='',field='',linger=0,previous=-1,wasTouch=false;
 function hide(){
  if(!last)return;
  card.hidden=true;last=field='';previous=-1;linger=0
 }
 function show(id,step,i,power=0){
  const mobile=touch(),n=id==='foot'?3:2;
  if(field!==id||last!==step||mobile!==wasTouch){
   const same=field===id;
   if(!same){
    $('coachTitle').textContent=(n===3?'Football':'Basket')+' · Premier tir';
    $('coachIcon').setAttribute('href',n===3?'#iconFoot':'#iconBasket');
    card.dataset.sport=field=id
   }
   let [goal,key,hint]=notes[step];
   if(mobile){
    if(key==='Tab')key='Poser';
    if(key==='Clic droit'){key='Coup';hint='Glisse pour viser, puis maintiens Coup.'}
    if(key==='Clic gauche')key='Coup'
   }
   if(!mobile&&key.startsWith('Clic'))card.dataset.click=key==='Clic droit'?'right':'left';
   else delete card.dataset.click;
   keys.textContent=key;keys.parentElement.hidden=!key;
   $('coachGoal').textContent=goal;$('coachHint').textContent=hint;
   card.dataset.step=step;card.hidden=false;
   for(const [j,bead] of beads.entries()){
    bead.hidden=j>=n;bead.classList.toggle('on',j===i);bead.classList.toggle('lit',j<i)
   }
   if(same&&(i!==previous||last==='wait')&&step!=='sent'){
    order.classList.remove('next');void order.offsetWidth;order.classList.add('next');
    if(i>previous||last==='wait')audio.fx('starCheck',i)
   }
   last=step;wasTouch=mobile;previous=i
  }else if(step!=='release')return;
  bar.style.transform='scaleX('+Math.min(1,(i+power)/n)+')'
 }
 function shot(id){
  if(firstVisit.trained(id))return;
  firstVisit.train(id);
  if(field!==id)return;
  show(id,'sent',id==='foot'?3:2);linger=.77;audio.fx('starCheck',3)
 }
 function update(sports,p,dt,enabled){
  if(!enabled||!sports.active){hide();return}
  const s=sports.state,id=s.f.id;
  if(linger>0&&field===id){linger-=dt;if(linger<=0)hide();return}
  if(firstVisit.trained(id)){hide();return}
  if(s.state!=='held'&&s.state!=='loose'){hide();return}
  if(!s.B&&s.state==='held'){show(id,s.ready?'drop':'wait',0);return}
  if(!sports.playable(p)){
   if(!p.grounded&&!s.B&&field===id)return;
   show(id,s.B?'take':'near',s.B?0:1);return
  }
  if(p.sportPower>0)show(id,'release',s.B?1:2,p.sportPower);
  else if(s.aimed)show(id,'hold',s.B?1:2);
  else show(id,id,s.B?0:1)
 }
 return {update,shot,hide}
}

function AmberInitiation(T,world,camera,star,audio,config,firstVisit,hooks){
 const coach=AmberPremierTir(firstVisit,audio,hooks.touch);
 const {sin,cos,min,max,PI,hypot}=Math,V=T.Vector3;
 const {clamp}=SnowMotion;
 const $=id=>document.getElementById(id);
 const ui=$('firstSteps'),skip=$('skipFlight'),bubble=$('winterTalk'),card=$('winterTask');
 const prose=$('spiritText'),tail=$('spiritTail'),goal=$('spiritGoal'),line=$('spiritKeys'),bar=$('spiritTrack');
 const ease=(n,a=0,b=1)=>{const u=clamp((n-a)/(b-a),0,1);return u*u*(3-2*u)};
 const actions=['walk','jump','dash','hit','phone'];
 const tasks=[
  ['Avance de quelques pas','ZQSD|ou|WASD','Joystick'],
  ['Saute !','Espace','Saut'],
  ['Fais un dash','Maj','Dash'],
  ['Donne un coup','Clic gauche|ou|E','Coup'],
  ['Sors ton téléphone','↑|ou|Échap','Onglet rose']
 ];
 const labels=['Tourne la caméra avec la souris.','Tu peux aussi sauter en plein vol.','Choisis ta direction avant de foncer.','Maintiens puis relâche pour le charger.','Le Guide t’indique où gagner tes premières pièces.'];
 const points=[...$('winterBeads').children];
 const place=new V(),base=new V(),target=new V(),eye=new V(),aim=new V(),framePos=new V(),from=new V(),end=new V();
 const savedRotation=new T.Quaternion(),homeRotation=new T.Quaternion(),toRotation=new T.Quaternion();
 let spirit,banners,spots,route,flightCam,welcomeEye;
 let stage='',age=0,flight=0,delay=0,success=0,current=0,meters=0;
 let spoken=0,words='',next=0,touch=false,session=false,guide=false,roseStep=0;
 let pressing=false,held=0,charged=false,blessed=false;
 let quiet=false,homeFov=61,glint=0,swerve=0,shy=0;
 const completed=new Set(),walkTarget=2.86;
 const canMove=()=>stage==='practice';
 const canPhone=()=>canMove()&&current===4&&!success;
 const cinematic=()=>['arrival','welcome','return','reunion','tour','goodbye','ascent'].includes(stage);
 const shutter=$('winterCut'),sign=$('winterStop');
 const threshold=25;
 let waiting=false,returning=false,over=0,stops=[],stop=-1,cut=-1,changed=false;
 // Le centre du porche vient du modèle de la maison. Les réglages de
 // chaque plan sont la distance, le décalage, la hauteur et le point visé.
 const places=[
  ['boutique','Boutique de Jacobin','tourShop',11.7,2.4,5.25,2.05],
  ['jardin','Jardin d’Antoine','tourGarden',12.1,-2.31,5.59,2],
  ['bourse','Bourse de Dorothée','tourMarket',13.5,2.3,6.37,2.98],
  ['casino','Casino de Charles','tourCasino',13.3,-1.87,5.31,2.43],
  ['villa','Villa d’Alexandre','tourVilla',12.3,2.42,5.61,2.15],
  ['camp','Grotte d’Arthur','tourCave',10.7,-1.12,4.52,1.81],
  ['cesar','Camp de César','tourTent',9.3,1.7,3.8,1.09]
 ];
 const remaining=()=>places.filter(([id])=>!firstVisit.visited(id));
 function to(phase){
  stage=phase;age=0;
  ui.dataset.phase=stage;
  document.body.classList.toggle('star-story',cinematic());
  document.body.classList.toggle('star-keys',phase==='practice');
  document.body.classList.toggle('star-call',phase==='guide'||phase==='practice'&&current===4);
  card.hidden=phase!=='practice';
  bubble.hidden=!['welcome','signs','reunion','tour','goodbye'].includes(phase);
  sign.hidden=phase!=='tour'
 }
 function say(key,reply='Continuer'){
  const variants=AmberDialogues.Esprit[key];
  words=variants[Math.floor(Math.random()*variants.length)].replace('{action}',hooks.touch()?'touche le bouton E':'appuie sur E');
  // Réserver la place des lettres à venir pour éviter que la bulle et la
  // consigne se déplacent lors du passage à la ligne.
  spoken=next=0;prose.textContent='';tail.textContent=words;
  bubble.setAttribute('aria-label','Esprit de Noël. '+words);
  $('spiritReply').textContent=reply;
  bubble.classList.remove('said');
  $('spiritAnswer').textContent=hooks.touch()?'Toucher':key==='greeting'?'Espace':'E'
 }
 function read(dt){
  if(spoken===words.length)return;
  next-=dt;if(next>0)return;
  while(next<=0&&spoken<words.length){
   const ch=words[spoken++];
   if(/[a-zÀ-ÿ]/i.test(ch)&&spoken%2)audio.letter(ch,true,spoken,'lueur');
   next+=/[.!?…]/.test(ch)?.132:/[,]/.test(ch)?.08:stage==='tour'?.021:.033
  }
  prose.textContent=words.slice(0,spoken);tail.textContent=words.slice(spoken);
  if(spoken===words.length)bubble.classList.add('said')
 }
 function prompt(){
  const [label,keys,button]=tasks[current];touch=hooks.touch();
  goal.textContent=label;
  line.replaceChildren();
  for(const key of (touch?button:keys).split('|')){
   const el=document.createElement(key==='ou'?'span':'kbd');el.textContent=key;line.appendChild(el)
  }
  $('spiritHint').textContent=touch&&!current?'Glisse un doigt pour tourner la caméra.':labels[current];
  for(let i=0;i<points.length;i++){
   points[i].classList.toggle('lit',i<current);
   points[i].classList.toggle('on',i===current)
  }
  card.classList.remove('checked','arrive');
  bar.style.transform='scaleX(0)';
  void card.offsetWidth;card.classList.add('arrive');
  document.body.classList.toggle('star-call',current===4);
  delay=0
 }
 function leaveScene(){
  pressing=charged=false;held=0;cut=-1;shutter.hidden=true;
  to('');ui.hidden=true;
  document.body.classList.remove('star-walk');
  hooks.finish()
 }
 function finish(skipped){
  if(!stage)return;
  if(skipped)spirit.clear();
  firstVisit.seen();
  session=guide=returning;
  waiting=returning=false;
  banners.reset(session,firstVisit.visited);
  leaveScene()
 }
 function reset(){
  coach.hide();
  if(stage)leaveScene();
  session=guide=returning=waiting=false;over=0;stop=cut=-1;stops=[];
  spirit?.clear();banners?.reset(false)
 }
 function collect(){
  firstVisit.collect();
  session=guide=waiting=true;over=0;
  banners.reset(true,firstVisit.visited,true)
 }
 function checkBalance(p,dt){
  if(!waiting||p.coins<threshold){over=0;return}
  // Laisser les pièces atterrir et attendre une interruption naturelle.
  // Une dépense avant le retour annule le décompte, même en intérieur.
  over+=dt;
  if(over<1.85||!hooks.ready())return;
  beginTour()
 }
 function beginTour(alreadyHere=false){
  coach.hide();
  waiting=false;returning=true;blessed=false;
  stops=remaining();stop=-1;
  quiet=!config.effects||matchMedia('(prefers-reduced-motion: reduce)').matches;
  hooks.clear();banners.reset(false);
  ui.hidden=false;ui.style.setProperty('--hold','0');
  document.body.classList.add('star-walk');
  if(alreadyHere){introduceTour('ready');return}
  to('return');
  spirit.clear();spirit.begin(camera.position);
  audio.fx('starWing')
 }
 function introduceTour(line){
  homeFov=camera.fov;to('reunion');
  say(stops.length?line:'familiar',stops.length?'Voir les lieux':'Continuer');
  spirit.spray(place,18,.06,.47);audio.fx('starMeet')
 }
 function changeShot(){
  if(cut>=0)return;
  if(quiet){nextShot();return}
  cut=0;changed=false;shutter.hidden=false;
  shutter.style.transform='translate3d(-105%,0,0) skewX(-12deg)';
  audio.fx('starWing')
 }
 function nextShot(){
  spirit.clear();spirit.begin(camera.position);
  stop++;
  if(stop>=stops.length){
   camera.fov=homeFov;camera.updateProjectionMatrix();
   to('goodbye');say('farewell','Dire au revoir');return
  }
  to('tour');
  const [,name,phrase]=stops[stop];
  $('winterStopName').textContent=name;
  $('winterStopIndex').textContent=(stop+1)+' / '+stops.length;
  say(phrase,stop+1===stops.length?'Retour à Amber':'Lieu suivant')
 }
 function slide(dt){
  cut+=dt;
  // La caméra change de quartier uniquement sous le volet opaque.
  if(!changed&&cut>=.26){cut=.26;changed=true;nextShot()}
  const x=changed?ease(cut,.26,.56):ease(cut,0,.26)-1;
  shutter.style.transform='translate3d('+(105*x)+'%,0,0) skewX(-12deg)';
  if(cut>=.56){cut=-1;shutter.hidden=true}
 }
 function start(force,p){
  if(!force&&!firstVisit.pending)return;
  if(force)firstVisit.replaySports();
  reset();
  if(!spirit){
   spirit=AmberLueur(T,world,camera);
   banners=AmberBalises(T,world,camera,spots,spirit);
  }
  quiet=!config.effects||matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!force&&firstVisit.collecting){collect();return}
  homeRotation.copy(camera.quaternion);base.copy(camera.position);homeFov=camera.fov;
  const x=p.x,y=p.y,z=p.z;
  const at=(a,b,c)=>new V(x+a,y+b,z+c);
  const a=star.position;
  route=new T.CatmullRomCurve3([
   new V(a.x,a.y,a.z+.6),new V(-2.31,15.43,2.1),new V(-3.74,12.49,3.8),
   new V(.69,10.122,6.12),new V(4.01,8.52,6.08),new V(3.022,5.76,10.69),
   at(-1.89,3.32,-5.195),at(-1.471,2.17,-.87),at(-.914,1.77,.746),at(-1.238,2.079,.508)
  ]);
  const back=clamp((1.22-camera.aspect)*4.18,0,4.52);
  flightCam=new T.CatmullRomCurve3([new V(1.7,10.41,16.3),new V(2.84,8.71,17.04),new V(2.21,6.9,19.94),
   at(.53,3.48,1.54+back*.5),at(.16,2.07,3.84+back)]);
  welcomeEye=flightCam.points[4];session=true;current=0;meters=0;flight=0;glint=swerve=shy=0;
  held=delay=success=0;blessed=charged=pressing=false;completed.clear();
  ui.hidden=false;ui.style.setProperty('--hold','0');
  document.body.classList.add('star-walk');to('arrival');
  place.copy(route.points[0]);spirit.begin(place);
  audio.fx('starRise')
 }
 function advance(){
  if(bubble.hidden||cut>=0)return;
  if(spoken<words.length){
   spoken=words.length;prose.textContent=words;tail.textContent='';bubble.classList.add('said');return
  }
  hooks.clear();audio.fx('tap');
  if(stage==='welcome'){
   to('practice');flight=0;prompt()
  }else if(stage==='signs'){
   if(roseStep>0){
    const key=['','offers','choice','promise'][roseStep++];
    if(key!=='promise'){say(key);return}
    roseStep=0;say(key,'À tout à l’heure !');return
   }
   from.copy(place);to('depart');audio.fx('starWing');firstVisit.collect()
  }else if(stage==='reunion'||stage==='tour'){
   changeShot()
  }else if(stage==='goodbye'){
   from.copy(place);framePos.copy(camera.position);savedRotation.copy(camera.quaternion);
   to('ascent');audio.fx('starLaunch')
  }
 }
 function input(k,repeat){
  if(!stage)return false;
  if(k==='KeyR'){if(!repeat)pressing=true;return true}
  if(k==='KeyM'||k==='KeyF')return false;
  if(stage==='guide')return !['Enter','NumpadEnter','Escape','Backspace','Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k);
  if(!canMove()){
   if(!repeat&&['Space','Enter','NumpadEnter','KeyE'].includes(k))advance();
   return true
  }
  if(['Escape','ArrowUp'].includes(k))return !canPhone();
  return !['KeyW','KeyS','KeyA','KeyD','KeyE','ShiftLeft','ShiftRight','AltLeft','AltRight','KeyX','Space','KeyC','ControlLeft','ControlRight'].includes(k)
 }
 function release(){pressing=false}
 skip.onpointerdown=e=>{
  if(e.button)return;
  e.preventDefault();skip.setPointerCapture(e.pointerId);pressing=true
 };
 skip.onlostpointercapture=release;
 skip.onclick=e=>{if(e.detail===0)finish(true)};
 bubble.onclick=advance;
 function event(k){
  if(!canMove()||!actions.includes(k)||k==='phone')return;
  completed.add(k);
  if(k==='jump')glint=.65;
  if(k==='hit')swerve=.57;
  if(k==='dash')shy=.754
 }
 function moved(d){if(canMove()&&d>0&&d<1)meters+=d}
 function open(){
  if(!canPhone())return false;
  guide=true;hooks.clear();to('guide');audio.fx('starCheck',4);return true
 }
 function close(){
  if(stage!=='guide')return;
  if(hooks.balance()>=threshold){beginTour(true);return}
  hooks.clear();to('signs');roseStep=config.bankAds?1:0;
  if(roseStep)say('tirelire');else say('promise','À tout à l’heure !');
  banners.reset(true,firstVisit.visited,true);audio.fx('starSigns')
 }
 function tick(dt){
  if(!stage)return;
  age+=dt;
  if(pressing||held){
   held=pressing?min(.74,held+dt):max(0,held-dt*3);
   ui.style.setProperty('--hold',String(held/.74));
   if(held>=.74){finish(true);return}
  }
  if(cut>=0){slide(dt);return}
  if(stage==='depart'){
   if(age>1.29){spirit.clear();collect();leaveScene()}
   return
  }
  if(stage==='return'){
   if(age>=1.43)introduceTour('returned');
   return
  }
  if(stage==='arrival'){
   if(!charged&&age>=1.47){audio.fx('starWing');charged=true}
   if(age>=5.96){to('welcome');say('greeting');audio.fx('starMeet');spirit.spray(place,18,.092,.84)}
  }else if(!bubble.hidden&&(stage!=='signs'||age>.19))read(dt);
  else if(stage==='practice'){
   flight+=dt;
   if(touch!==hooks.touch())prompt();
   delay+=dt;
   if(current===0&&meters>=walkTarget)completed.add('walk');
   if(current===0&&!success)bar.style.transform='scaleX('+min(1,meters/walkTarget)+')';
   if(success){
    success=max(0,success-dt);
    if(!success){current++;prompt()}
   }else if(completed.has(actions[current])&&delay>(current===0 ? .76 : .45)){
    success=.782;
    card.classList.add('checked');points[current].classList.add('lit');
    bar.style.transform='scaleX(1)';
    audio.fx('starCheck',current);
    spirit.spray(place,13,.08,.8)
   }
  }else if(stage==='ascent'){
   if(age>3.74)document.body.classList.remove('star-story');
   if(age>4.49)finish(false)
  }
 }

 // Les deux travellings partent de la caméra en cours et la rendent à la
 // même orientation. Aucun angle ni zoom du joueur n'est modifié ici.
 function view(position,look,fov,k=1){
  eye.copy(camera.position);homeView.copy(camera.quaternion);
  camera.position.copy(position);camera.lookAt(look);
  if(k<1){
   camera.position.lerpVectors(eye,position,k);
   camera.quaternion.slerpQuaternions(homeView,toRotation.copy(camera.quaternion),k)
  }
  camera.fov+=(fov-camera.fov)*k;camera.updateProjectionMatrix()
 }
 const homeView=new T.Quaternion(),watch=new V(),visit=new V();
 function greetingShot(p,t,dt){
  const u=ease(age,0,1.81),v=ease(age,1.62,5.92);
  const f=stage==='welcome'?1:v;
  route.getPoint(f,place);
  flightCam.getPoint(f,target);
  watch.set(p.x-.49,p.y+1.516,p.z+.05);
  aim.copy(place).lerp(watch,ease(f,.67,1));
  if(quiet){
   target.copy(base);aim.copy(watch);target.z+=.14;
   place.lerpVectors(visit.set(p.x-1.42,p.y+4.96,p.z-.3),route.points[9],ease(age,2.4,5.92));
   if(stage==='welcome')place.copy(route.points[9])
  }
  const lock=stage==='welcome'?1:u;
  const fov=quiet?homeFov:48+ease(f,.36,1)*4;
  view(target,aim,fov);
  camera.position.lerpVectors(base,target,lock);
  camera.quaternion.slerpQuaternions(homeRotation,toRotation.copy(camera.quaternion),lock);
  camera.fov=homeFov+(fov-homeFov)*lock;camera.updateProjectionMatrix();
  const hover=stage==='welcome'?1:ease(age,5.31,5.96);
  place.y+=.078*sin(t*3.23)*hover;place.x+=.057*cos(t*2.83)*hover;
  const spark=stage==='arrival'?ease(age,.65,1.68)*(1-ease(age,1.68,2.91)):0;
  spirit.shine(spark);
  const scale=stage==='welcome'?1:ease(age,1.55,2.08)*(quiet?1:1+1.47*(1-ease(f,.18,.89)));
  spirit.pose(place,t,dt,scale,.17*sin(4*t)+.18*(1-hover),1-hover,quiet?0:spark*3.17);
  const greet=stage==='welcome'?age:0;
  p.face=p.goal=-.46*ease(f,.76,.98);
  p.hi=greet>.27&&greet<1.69?greet-.27:0;
  if(stage==='arrival'&&f>.74&&f<.944)p.sportFace='jump';
  if(stage==='welcome'&&greet>1.63&&greet<3.12)p.sportFace='joy';
  if(stage==='arrival'&&f>.82)p.impact=.38*sin(PI*ease(f,.82,1))
 }
 function farewell(p,t,dt,yaw){
  const v=ease(age,.78,1.73);
  end.set(sin(yaw)*.7+cos(yaw)*.19,1.08,sin(yaw)*.19-cos(yaw)*.7).normalize();
  end.multiplyScalar(24).add(framePos);
  // Un salut en boucle puis une poussée accélérée vers la voûte étoilée.
  const wind=sin(PI*ease(age,0,.91));
  // Sans mouvement de caméra, le dernier éclat reste dans le champ.
  // Le point fixe parmi les étoiles conserve sa vraie direction céleste.
  if(quiet){
   const h=Math.tan(camera.fov*PI/360);
   visit.set(-.42*min(1.22,camera.aspect)*h,.59*h,-1).multiplyScalar(3.9).applyQuaternion(savedRotation).add(framePos)
  }
  place.lerpVectors(from,quiet?visit:end,v*v);
  place.x+=cos(yaw)*.33*wind;place.z+=sin(yaw)*.33*wind;
  place.y+=sin(age*6.6)*wind*.31;
  const up=ease(age,.7,1.994),home=ease(age,3.04,4.49);
  if(!quiet){
   view(framePos,end,config.fov-6*up,1-home);
   camera.quaternion.slerpQuaternions(savedRotation,toRotation.copy(camera.quaternion),up)
  }
  if(age<1.74){
   const shrink=quiet?ease(age,1.2,1.74):0;
   const size=clamp(Math.tan(homeFov*PI/360)*.653,.25,.83);
   spirit.pose(place,t,dt,(size+(1-size)*v)*(1-shrink)*(1+.07*wind),-.27*wind,ease(age,.64,.96),.67*wind+shrink*.29);
  }else{
   const near=quiet?visit:null;
   if(!blessed){blessed=true;spirit.enterSky(end,near);audio.fx('starWish')}
   spirit.sky(t,dt,near)
  }
  p.hi=age<1.42?age:0
 }
 // Un plan par lieu. Les mouvements restent dans l'allée, côté place.
 function buildingShot(){
  const [id,,,distance,pan,height,lookAt]=stops[stop];
  const {x,z}=spots.find(s=>s.id===id).at;
  const r=hypot(x,z),dx=x/r,dz=z/r;
  const motion=quiet?0:ease(age,0,4.82)-.5;
  const extra=clamp(1.19-camera.aspect,0,.79);
  const approach=distance+extra*3.1-motion*.9,side=pan+motion*1.52;
  target.set(x-dx*approach+dz*side,height+.87*extra-motion*.53,z-dz*approach-dx*side);
  aim.set(x+dx*1.4,lookAt-extra*.59,z+dz*1.4);
  if(id==='cesar'){target.x=-.83+motion*.8;aim.x=-.44}
  view(target,aim,53+extra*28)
 }
 // À son retour la fée vient se poser dans le champ de la caméra en cours,
 // y compris à la première personne, sans changer l'orientation d'Amber.
 function nearShot(t,dt){
  if(stage==='tour')buildingShot();
  const flying=stage==='return',u=flying?ease(age,0,1.43):1;
  const h=Math.tan(camera.fov*PI/360),a=min(camera.aspect,1.36);
  const w=flying&&!quiet?1-u:0;
  const x=stage==='tour'?-.68*a:-.34*a;
  const y=stage==='tour'?.29:.21;
  const depth=1.86;
  place.set((x+.93*w-.28*sin(PI*w)+.035*cos(2.61*t))*h*depth,
    (y+.96*w*w+.044*sin(t*3.81))*h*depth,-depth).applyQuaternion(camera.quaternion).add(camera.position);
  const size=h*depth*(stage==='tour'?.186:.351)*min(1,camera.aspect*1.47);
  spirit.pose(place,t,dt,size*ease(u,0,.69)*(1+.12*sin(PI*u)),.12*sin(t*2.7)+w*.464,
   w,.29*sin(PI*u),stage==='reunion'&&age<.52)
 }
 function flyOff(t,dt){
  const u=ease(age,.04,1.21),swoop=quiet?0:sin(u*PI);
  const h=Math.tan(camera.fov*PI/360);
  target.set(.28*h,-.46*h,-2.14).applyQuaternion(camera.quaternion).add(camera.position);
  place.lerpVectors(from,target,u);
  place.y+=swoop*.64;
  const size=clamp(from.distanceTo(camera.position)*.23,.54,1)*.85;
  spirit.pose(place,t,dt,size*(1-ease(u,.21,.97)),swoop*.54,swoop,.23*sin(PI*u))
 }
 function frame(p,t,dt,yaw){
  if(!stage)return;
  p.idle=min(p.idle,3.3);
  if(stage==='arrival'||stage==='welcome'){greetingShot(p,t,dt);return}
  if(stage==='depart'){flyOff(t,dt);return}
  if(stage==='ascent'){farewell(p,t,dt,yaw);return}
  if(returning){nearShot(t,dt);return}
  const join=ease(flight,0,.944);
  if(join<1){
   watch.set(p.x-.49,p.y+1.516,p.z+.05);
   view(quiet?base:welcomeEye,watch,quiet?homeFov:52,1-join)
  }
  glint=max(0,glint-dt);shy=max(0,shy-dt);swerve=max(0,swerve-dt);
  const lift=sin(PI*glint/.65),dodge=sin(PI*swerve/.57),lag=sin(PI*shy/.754);
  const offset=min(1.63,max(.68,camera.aspect*1.53))+.061*sin(t*2.7)+dodge*.314;
  const forward=.796+lag*.78;
  target.set(p.x-cos(yaw)*offset+sin(yaw)*forward,p.y+2.35+.093*sin(t*3.04)+.35*lift+dodge*.18,p.z-sin(yaw)*offset-cos(yaw)*forward);
  // Dans les passages étroits, garder l'esprit du côté visible du joueur.
  const len=target.distanceTo(camera.position);
  if(len<2.77||camera.rotation.x<-.39||camera.rotation.x>.4){
   visit.set(-min(.95,camera.aspect*.829),.39,-2.36).applyQuaternion(camera.quaternion).add(camera.position);
   target.lerp(visit,clamp(max((2.77-len)/1.1,(Math.abs(camera.rotation.x)-.39)*4),0,1))
  }
  place.lerp(target,1-Math.exp(-dt*(shy>0?6.6:10.7)));
  const size=(1-.15*join)*clamp(place.distanceTo(camera.position)*.23,.54,1);
  spirit.pose(place,t,dt,size,.1*sin(t*2.81)+dodge*.52+lag*.44,.65*lag,0,success>.25);
 }
 function look(avatar,t){
  if(!stage)return;
  if(stage==='welcome'||stage==='arrival'){
   const k=stage==='welcome'?1:ease(age,4.55,5.74);
   avatar.head.rotation.y-=.53*k;
   avatar.head.rotation.x-=.266*k;
   avatar.head.rotation.z+=k*(.12+.043*cos(4.2*t))
  }else if(stage==='ascent'){
   avatar.head.rotation.x-=.54*ease(age,.52,1.69)*(1-ease(age,3,4.42))
  }
 }
 function outside(p,t,dt,enabled){
  if(!session)return;
  if(!stage)spirit.sky(t,dt);
  banners.tick(p,t,dt,enabled&&(stage==='signs'||stage==='depart'||!stage))
 }
 return {start,tick,frame,look,reset,event,input,advance,release,moved,open,close,outside,
  setLandmarks(items){spots=items},
  discover(id){
   if(stage||firstVisit.visited(id))return;
   firstVisit.visit(id);if(session)banners.discover(id)
  },
  practice(sports,p,dt,enabled){if(session&&!stage)coach.update(sports,p,dt,enabled)},
  shot(id){if(session&&!stage)coach.shot(id)},
  learning:id=>session&&!stage&&!firstVisit.trained(id),
  checkBalance,remaining,threshold,
  visited:firstVisit.visited,
  get waiting(){return waiting},
  get away(){return stage==='tour'},
  get stop(){return stage==='tour'?stops[stop][0]:''},
  get touring(){return session&&!waiting&&!stage},
  get active(){return !!stage},get phase(){return stage},get moving(){return canMove()},
  get canPhone(){return canPhone()},get guide(){return guide&&(waiting||!!stage||remaining().length>0)}}
}
