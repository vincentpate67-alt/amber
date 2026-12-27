'use strict';
// Cartes illustrées de la banque. Les images font partie du jeu ; le lecteur
// de Google prend ensuite tout l'écran sans habillage ni contrôle ajouté.
function AmberAssurance({book,reader,config,hold,release,save,audio}){
 const panel=document.createElement('div');
 panel.id='roseVeil';panel.hidden=true;
 panel.innerHTML='<section id="roseWindow" role="dialog" aria-modal="true" aria-labelledby="roseTitle" aria-describedby="roseOffer roseRule">'+
  '<div class="roseBar"><i aria-hidden="true"></i><span>Banque</span><button type="button" aria-label="Fermer">×</button></div>'+
  '<div class="rosePaper"><div class="roseMain"><div class="roseShot"><div class="roseImage"></div><i></i></div>'+
  '<div class="rosePitch"><span class="roseFolder"></span><strong id="roseTitle"></strong><q></q><div class="roseStamp"></div></div></div>'+
  '<div class="roseTerms"><b id="roseOffer"></b><span id="roseRule"></span></div>'+
  '<div class="roseActions"><button type="button" class="rosePass">Continuer</button><button type="button" class="roseWatch">Regarder</button></div>'+
  '<div class="roseSystem"><span class="roseStatus" role="status"></span><span class="roseMode">DÉMO</span></div></div></section>';
 document.body.appendChild(panel);
 const get=s=>panel.querySelector(s),box=get('section'),art=get('.roseShot'),bar=get('.roseBar'),watch=get('.roseWatch'),pass=get('.rosePass'),cross=get('.roseBar button');
 let id=-1,offer=-1,after,mode='',approved=false,closing=false,drag=null,offsetX=0,offsetY=0,promiseFailed=false;
 const active=()=>!panel.hidden;
 let motion=null;
 function moveWindow(leaving){
  // Échap peut inverser le mouvement à mi-course, même après un déplacement.
  const start=leaving?getComputedStyle(box).transform:'none';
  if(motion){motion.cancel();motion=null}
  function finish(){
   if(leaving){
    panel.hidden=true;box.classList.remove('fold','won');id=-1;closing=false;watch.hidden=false
   }
   if(motion){motion.cancel();motion=null}
  }
  if(!box.animate)return finish();
  const gentle=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const folded=gentle?'scale(.96)':'translateY('+(innerHeight/2-offsetY+24)+'px) scale(.38,.16)';
  const frames=leaving?[
   {transform:start,easing:'cubic-bezier(.44,.02,.71,.53)'},
   {transform:folded}
  ]:gentle?[{transform:folded},{transform:'none'}]:[
   {transform:folded,easing:'cubic-bezier(.32,.08,.28,1)'},
   {transform:'translateY(-8px) scale(1.022)',offset:.7,easing:'ease-in-out'},
   {transform:'none'}
  ];
  const duration=gentle?115:leaving?335:480;
  const anim=motion=box.animate(frames,{duration,fill:'both'});
  // Une image du monde 3D peut bloquer tout le début de l'animation.
  // Borner la progression par image évite de sauter directement à la fin.
  anim.pause();anim.currentTime=0;
  let previous,elapsed=0;
  function advance(now){
   if(motion!==anim)return;
   if(previous!==undefined)elapsed+=Math.min(now-previous,34);
   previous=now;
   if(elapsed>=duration)return finish();
   anim.currentTime=elapsed;
   requestAnimationFrame(advance)
  }
  requestAnimationFrame(advance)
 }
 function reposition(x,y){
  const dx=Math.max(0,(innerWidth-box.offsetWidth)/2-5),dy=Math.max(0,(innerHeight-box.offsetHeight)/2-5);
  offsetX=Math.max(-dx,Math.min(dx,x));offsetY=Math.max(-dy,Math.min(dy,y));
  box.style.left=offsetX+'px';box.style.top=offsetY+'px'
 }
 bar.onpointerdown=e=>{
  if(e.target.closest('button')||e.button!==0||closing)return;
  bar.setPointerCapture(e.pointerId);drag=[e.clientX-offsetX,e.clientY-offsetY,e.pointerId]
 };
 bar.onpointermove=e=>{if(drag&&drag[2]===e.pointerId)reposition(e.clientX-drag[0],e.clientY-drag[1])};
 bar.onlostpointercapture=bar.onpointercancel=bar.onpointerup=()=>{drag=null};
 window.addEventListener('resize',()=>{if(active())reposition(offsetX,offsetY)});
 function close(){
  if(!active()||closing||reader.busy)return;
  closing=true;reader.cancel();drag=null;
  box.classList.add('fold');
  if(!approved)audio.fx('back');
  // On rend la souris dès le geste de fermeture, avant de perdre son activation.
  const done=after;after=null;
  if(done)done(approved);
  release();
  moveWindow(true)
 }
 function details(){
  const p=book.plans[offer],n=book.done(offer),left=p.n-n;
  get('.roseFolder').textContent=p.n===1?'Solde · 0 pièce':'Pubs vues · '+n+' / '+p.n;
  get('.roseStamp').textContent=p.value+' pièces';
  get('#roseOffer').textContent=(n?'Encore ':'Regarde ')+left+(left===1?' pub':' pubs')+' pour gagner '+p.value+' pièces.';
  get('#roseRule').textContent=(n?'Reprise possible dans Banque.':'Même offre que dans Banque.')+' Délai de '+p.minutes+' min après le gain.';
  pass.textContent=n?'Reprendre plus tard':'Non merci'
 }
 function show(s){
  if(closing||!active())return;
  if(mode==='opening'&&(s==='success'||s==='dismissed'))moveWindow(false);
  mode=s;
  const p=book.plans[offer];
  if(s==='success'&&p&&!approved&&!promiseFailed){
   // La série est partagée avec le téléphone. Préparer l'étape suivante
   // sans la lancer et conserver l'offre choisie jusqu'à sa clôture.
   details();audio.fx('bankStep');pass.focus({preventScroll:true});
   reposition(offsetX,offsetY);
   queueMicrotask(()=>{if(active()&&!closing&&mode==='success')prepare()});
   return
  }
  if(s==='success'&&approved){
   box.classList.add('won');
   if(p)get('.roseFolder').textContent='Solde · '+p.value+' pièces';
   watch.hidden=true;pass.disabled=false;cross.disabled=false;pass.textContent='Continuer';
   get('#roseTitle').textContent=p?'+'+p.value+' pièces !':'Clé sauvée !';
   const v=Number(box.dataset.variant);
   const answer=AmberAffiches.lire(id,v).reponse;
   get('q').textContent=p?.n>1&&v===0?'« Le papillon a de la compagnie ! »':
    p?.n>1&&v===3?'« Retour en orbite, les poches pleines ! »':answer;
   get('#roseOffer').textContent=p?p.value+' pièces versées dans ta tirelire.':'Clé '+AmberGardiens[id].gem+' rendue à Amber.';
   get('#roseRule').textContent=id===6?'Retrouve ton reçu dans Banque.':'La porte reste ouverte. Ta défaite reste comptée.';
   get('.roseStatus').textContent='Opération enregistrée';
   reposition(offsetX,offsetY);
   pass.focus({preventScroll:true});audio.fx(id===6?'purchase':'keyMade',id%6);return
  }
  const busy=s==='opening',loading=['loading','retrying','retrying2'].includes(s);
  watch.disabled=loading||busy;cross.disabled=pass.disabled=busy;
  const label=p?.n>1?'Regarder la pub '+(book.done(offer)+1)+' / '+p.n:'Regarder la pub';
  watch.textContent=promiseFailed?'Enregistrer':s==='ready'?label:loading?'Chargement…':busy?'Ouverture…':'Réessayer';
  get('.roseStatus').textContent=promiseFailed?'Écriture impossible. Libère de l’espace.':
   (s==='network'||s==='sdkTimeout'||s==='error'||s==='conflict')?'Lecteur indisponible. Vérifie réseau et bloqueur.':AmberEtatPub(s);
 }
 function grant(){
  if(approved||closing||!active())return;
  if(id===6){
   const result=promiseFailed?{amount:book.collect(offer)}:book.viewed(offer);
   if(result?.done)return;
   approved=!!result?.amount
  }else approved=book.rescue(id);
  promiseFailed=!approved
 }
 function prepare(){reader.ask(id===6?'banque-solde-'+(offer+1):'banque-cle-'+id,show,grant)}
 function open(which,done){
  if(active()||reader.busy||!config.bankAds)return false;
  offer=which===6?book.firstAvailable():-1;
  if(which===6&&offer<0)return false;
  id=which;approved=promiseFailed=closing=false;after=done;
  const empty=id===6,b=empty?null:AmberGardiens[id],v=book.cover(id);
  const carte=AmberAffiches.lire(id,v);
  box.dataset.variant=v;box.style.setProperty('--stone',empty?'#ff8aaa':b.css);
  AmberAffiches.poser(get('.roseImage'),carte);
  get('.roseBar span').textContent=empty?'Banque  •  SOS tirelire':'Banque  •  Assurance aventurier';
  get('#roseTitle').textContent=carte.titre;
  get('q').textContent=carte.phrase;
  if(empty){
   if(offer>0&&v===1)get('#roseTitle').textContent='Le fond des poches';
   if(offer>0&&v===5)get('#roseTitle').textContent='Panier gagnant !';
   details()
  }else{
   get('.roseFolder').textContent=b.name;
   get('.roseStamp').textContent='Clé '+b.gem;
   get('#roseOffer').textContent='Regarde 1 pub pour garder ta clé '+b.gem+'.';
   get('#roseRule').textContent=id===0?'Sans la pub, ta clé se brise.':'Sans la pub, elle devient une clé '+AmberGardiens[id-1].gem+'.';
   pass.textContent='Continuer sans pub'
  }
  pass.disabled=cross.disabled=false;watch.hidden=false;
  hold();panel.hidden=false;reposition(0,0);moveWindow(false);art.setAttribute('aria-hidden','true');
  pass.focus({preventScroll:true});save();audio.fx('bankWindow');prepare();return true
 }
 watch.onclick=()=>{
  if(approved||closing||reader.busy)return;
  if(promiseFailed){grant();show('success');return}
  if(mode==='ready')reader.watch();else prepare()
 };
 pass.onclick=cross.onclick=close;
 // Laisser les événements de la vraie fenêtre H5 au lecteur, qui gère sa croix.
 window.addEventListener('keydown',e=>{
  if(!active()||reader.playing||e.metaKey||e.altKey||e.ctrlKey)return;
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)close();return}
  if(e.key==='Tab'||e.key.startsWith('Arrow')){
   e.preventDefault();
   const list=[pass,watch,cross].filter(b=>!b.hidden&&!b.disabled);
   const step=e.shiftKey||['ArrowUp','ArrowLeft'].includes(e.key)?-1:1;
   list[(list.indexOf(document.activeElement)+list.length+step)%list.length]?.focus({preventScroll:true});return
  }
  if(e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter'){
   e.preventDefault();if(!e.repeat&&panel.contains(document.activeElement))document.activeElement.click()
  }
 },true);
 return {open,get active(){return active()},get blocking(){return active()&&!closing}}
}
