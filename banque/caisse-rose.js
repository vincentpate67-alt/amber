'use strict';
// Montants totaux. Une impression terminée appartient à une seule offre.
// Seuls les délais, les statistiques et les reçus sont enregistrés avec le solde.
function AmberCompteRose({credit,restore,save,now=Date.now}){
 const plans=[{n:1,value:20,minutes:2},{n:2,value:100,minutes:5},{n:3,value:250,minutes:10}];
 const fresh=()=>({paid:0,watched:0,keys:0,lastZero:0,lastZeroPlan:-1,until:[0,0,0],history:[],covers:[-1,-1,-1,-1,-1,-1,-1]});
 const natural=v=>Number.isSafeInteger(v)&&v>0?v:0;
 const valid=n=>Number.isInteger(n)&&n>=0&&n<3;
 let data=fresh(),progress=[0,0,0],pendingZero=false;
 function load(raw){
  data=fresh();clearSession();
  if(!raw)return;
  for(const key of ['paid','watched','keys','lastZero'])data[key]=natural(raw[key]);
  data.lastZeroPlan=valid(raw.lastZeroPlan)?raw.lastZeroPlan:-1;
  data.until=plans.map((p,i)=>Math.min(now()+p.minutes*60000,natural(raw.until?.[i])));
  data.covers=data.covers.map((_,i)=>Number.isInteger(raw.covers?.[i])&&raw.covers[i]>=0&&raw.covers[i]<AmberAffiches.total(i)?raw.covers[i]:-1);
  if(Array.isArray(raw.history))data.history=raw.history.filter(r=>r&&natural(r.when)&&
    (valid(r.i)&&natural(r.done)&&r.done<=plans[r.i].n||Number.isInteger(r.boss)&&r.boss>=0&&r.boss<6)).slice(0,30);
 }
 function clearSession(){progress=[0,0,0];pendingZero=false}
 const remaining=i=>Math.max(0,Math.ceil((data.until[i]-now())/1000));
 const partial=i=>plans[progress[i]-1]?.value||0;
 function add(entry){
  data.history=[{...entry,when:now()},...data.history].slice(0,30)
 }
 // Une seule écriture pour la récompense et la temporisation. En cas d'échec
 // la dernière vue reste acquise en mémoire et l'utilisateur peut réessayer.
 function collect(i){
  if(!valid(i)||!partial(i)||remaining(i))return false;
  const amount=partial(i),before=data;
  data={...data,until:data.until.slice(),paid:data.paid+amount};
  data.until[i]=now()+plans[i].minutes*60000;
  add({i,done:progress[i],amount});
  if(!credit(amount)){data=before;return false}
  progress[i]=0;return amount
 }
 function viewed(i){
  if(!valid(i)||remaining(i)||progress[i]>=plans[i].n)return null;
  progress[i]++;data.watched++;
  if(progress[i]===plans[i].n)return {amount:collect(i)};
  save();return {done:progress[i]}
 }
 function rescue(boss){
  if(!Number.isInteger(boss)||boss<0||boss>=6)return false;
  const before=data;
  data={...data,watched:data.watched+1,keys:data.keys+1};add({boss});
  if(restore(boss))return true;
  data=before;return false
 }
 function cover(id){
  const n=AmberAffiches.total(id),previous=data.covers[id];
  const next=(previous+1)%n;
  data.covers[id]=next;
  return next
 }
 const can=i=>valid(i)&&!remaining(i)&&progress[i]<plans[i].n;
 const firstAvailable=()=>plans.findIndex((_,i)=>can(i));
 function nextZero(){
  const i=firstAvailable(),last=data.lastZeroPlan;
  if(i<0)return -1;
  // Respecter les cinq minutes, sauf si l'offre proposée a été encaissée
  // et que son délai conduit à proposer une autre série plus longue.
  if(!data.lastZero||now()-data.lastZero>=300000)return i;
  return valid(last)&&i>last&&remaining(last)?i:-1
 }
 // Le débit provisoire d'une roulette n'est jamais présenté avant le résultat.
 function observe(before,balance,enabled){
  if(balance!==0||!enabled){pendingZero=false;return}
  if(before>0)pendingZero=nextZero()>=0
 }
 function zero(balance,enabled,ready){
  if(!enabled||balance!==0)pendingZero=false;
  if(!pendingZero||!ready)return false;
  pendingZero=false;
  const i=nextZero();
  if(i<0)return false;
  data.lastZero=now();data.lastZeroPlan=i;return true
 }
 return {get data(){return data},plans,remaining,partial,collect,viewed,rescue,load,clearSession,
  cover,observe,zero,done:i=>progress[i],can,firstAvailable};
}

// Le site utilise ses propres cartes. Aucun lecteur publicitaire externe.
function AmberEtatPub(s){
 return ({ready:'Démo illustrée · 15 secondes',opening:'Démo en cours…',dismissed:'Démo fermée avant la fin.',
  storage:'Enregistrement impossible.',hidden:'Reviens sur le jeu pour réessayer.',error:'Démo indisponible.'})[s]||'';
}
function AmberAidePub(s){return s==='ready'?'Aucune publicité commerciale.':''}
function AmberPubEssai({enabled,pause,resume}){
 let offer=null,playing=false,frame=0,last=0,elapsed=0;
 const duration=15000;
 const dialog=document.createElement('dialog');
 dialog.className='bankReel';
 dialog.setAttribute('aria-label','Démo de la Banque');
 dialog.innerHTML='<header><b>Banque · Démo</b><button type="button" aria-label="Fermer sans récompense">×</button></header>'+
  '<div class="bankShots"></div><footer><span></span><time></time></footer><progress max="15000" value="0" aria-label="Progression"></progress>';
 document.body.appendChild(dialog);
 const timer=dialog.querySelector('time'),bar=dialog.querySelector('progress'),title=dialog.querySelector('footer span');
 const shots=Array.from({length:3},()=>dialog.querySelector('.bankShots').appendChild(document.createElement('div')));
 function cancel(){
  if(playing)return false;
  offer=null;return true
 }
 function ask(name,refresh,give){
  if(!cancel()||!enabled())return;
  offer={refresh,give};refresh('ready')
 }
 function finish(complete){
  if(!playing)return;
  const item=offer;playing=false;offer=null;cancelAnimationFrame(frame);
  dialog.close();resume();
  if(!complete||!enabled())return item.refresh('dismissed');
  try{item.give()}catch{return item.refresh('error')}
  item.refresh('success')
 }
 function tick(now){
  if(!playing)return;
  if(!document.hidden&&last)elapsed+=Math.min(200,now-last);
  last=document.hidden?0:now;
  if(elapsed>=duration)return finish(true);
  const i=Math.floor(elapsed/5000),sec=Math.ceil((duration-elapsed)/1000);
  if(shots[i].hidden){
   for(const node of shots)node.hidden=true;
   shots[i].hidden=false;
   title.textContent=shots[i].dataset.caption
  }
  timer.textContent=sec+' s';bar.value=elapsed;
  frame=requestAnimationFrame(tick)
 }
 function watch(){
  if(!offer||playing||!enabled()||document.hidden)return false;
  const first=Math.floor(Math.random()*7);
  for(const [j,node] of shots.entries()){
   const id=(first+j*3)%7,art=AmberAffiches.lire(id,Math.floor(Math.random()*AmberAffiches.total(id)));
   AmberAffiches.poser(node,art);node.dataset.caption=art.titre;node.hidden=true
  }
  playing=true;last=elapsed=0;
  offer.refresh('opening');pause();dialog.showModal();tick(0);return true
 }
 dialog.querySelector('button').onclick=()=>finish(false);
 dialog.oncancel=e=>{e.preventDefault();finish(false)};
 window.addEventListener('keydown',e=>{
  if(playing&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)finish(false)}
 },true);
 document.addEventListener('visibilitychange',()=>{last=0});
 return {ask,watch,cancel,get busy(){return playing},get playing(){return playing}}
}
