'use strict';
// L’interface ne décide d’aucun résultat. Elle anime le tirage déjà enregistré.
function AmberTapis(cash,table,toys,npc,audio,hooks){
 const J=AmberJeux,{min,max,floor,abs,round,sin,PI}=Math;
 const names={blackjack:'Blackjack',roulette:'Roulette',slots:'Machine à sous',boxes:'Lune de lait',cocoa:'Chocolat chaud'};
 const form=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}),num=v=>form.format(v);
 const root=document.createElement('div');root.id='salonJeux';root.hidden=true;root.setAttribute('role','dialog');
 root.innerHTML='<div class="club-title"></div><div class="club-content"></div><div class="club-dock"></div><div class="club-note" role="status" hidden></div><div class="club-fx"></div>';
 document.body.appendChild(root);
 const el=q=>root.querySelector(q),title=el('.club-title'),stage=el('.club-content'),dock=el('.club-dock'),note=el('.club-note'),effects=el('.club-fx');
 const button=(act,txt,cls='',disabled=false,extra='')=>'<button type="button" class="cb '+cls+'" data-act="'+act+'" '+(disabled?'disabled ':'')+extra+'>'+txt+'</button>';
 const coin='<i class="c-token"></i>';
 const amount=v=>'<span class="c-amt">'+coin+num(v)+'</span>';
 const row=s=>'<div class="cb-row">'+s+'</div>';
 const box=(s,type='')=>'<div class="cb-sheet '+type+'">'+s+'</div>';
 const main=(act,label,disabled=false)=>button(act,label,'cb-main',disabled,'data-main');
 let game='',running=null,readyNow=false,notice=0,chosen=0,holding=0,lastPaint=0;
 let wager=1,stakes=[],previous=[],rouletteResult=null,playing=null,spinResult=null;
 let pendingItem=null,servings=0;
 const numbers={blackjack:1,roulette:1,slots:1};
 const sums=()=>J.total(stakes);
 const maxWager=()=>cash.balance()-(game==='roulette'?sums():0);
 const showMessage=msg=>{note.hidden=false;note.textContent=msg;notice=2.78};
 const err=msg=>{showMessage(msg||cash.error||'Il te manque des pièces.');audio.fx('back')};
 const half=()=>cash.data.half?' · ½ pièce en réserve':'';
 function open(id){
  game=id;running=null;readyNow=false;note.hidden=true;effects.replaceChildren();
  document.body.classList.add('casino-play');
  root.hidden=false;root.dataset.game=game;root.setAttribute('aria-label',names[id]);
  title.innerHTML=AmberEclats.pin(id)+'<span>'+names[id]+'</span><i></i>';hooks.detail(false);
  stage.innerHTML='';dock.innerHTML=box('<span class="waitDots">'+(id==='roulette'||id==='blackjack'?'Charles arrive à la table':'Un instant')+'…</span>','tiny');
  stakes=[];spinResult=rouletteResult=playing=pendingItem=null;
  wager=numbers[game]||1;servings=holding=0;
 }
 function hide(){release();effects.replaceChildren();root.hidden=true;stage.innerHTML=dock.innerHTML='';running=null;game='';hooks.detail(false)}
 function ready(){
  readyNow=true;
  if(game==='blackjack'&&cash.data.blackjack){
   playing=cash.data.blackjack;table.resetCards(playing);showMessage('Ta main en cours a été conservée.');
  }
  if(game==='boxes'&&cash.data.pending!==null)pendingItem=J.items[cash.data.pending];
  refresh()
 }
 function animate(duration,frame,finish){
  release();effects.replaceChildren();note.hidden=true;running={duration,frame,finish,age:0};stage.innerHTML='';dock.innerHTML='';
  frame(0,0)
 }
 function complete(){
  if(!running)return;
  const r=running;running=null;hooks.pay();r.finish();
 }
 function leave(){
  // Le tirage est déjà sauvegardé. Éviter une fanfare et un nouveau menu
  // quand on quitte pendant l’animation. La caisse crédite une seule fois.
  if(running){
   running.frame(1,running.duration);running=null
  }
  hooks.close()
 }
 function spark(level,tint){
  audio.fx('reveal',min(4,level));
  AmberEclats.burst(effects,level,tint)
 }
 function result(gain,cost,desc){
  const net=gain-cost;
  return box('<div class="cb-win">'+desc+'<strong class="'+(net>0?'plus':net<0?'minus':'')+'">'+(net>0?'+':'')+num(net)+' '+coin+'</strong></div>',net>0?'payout profit':'payout')
 }
 function cheer(gain,cost){
  npc.react(gain>cost);
  if(gain>cost)spark(gain>=cost*10?4:gain>=cost*3?3:1);
  else audio.fx(gain===cost?'chip':'felt')
 }
 function stakeInput(){
  return '<label class="cb-stake">'+coin+'<input autocomplete="off" type="text" inputmode="numeric" pattern="[0-9]*" aria-label="Mise" value="'+wager+'"></label>'+
   button('less','−','cb-round',wager<=1,'aria-label="Diminuer la mise"')+
   button('more','+','cb-round',false,'aria-label="Augmenter la mise"')+
   button('twice','×2','cb-min')+button('max','Max','cb-min');
 }
 function chips(){
  return [1,5,10,25,100].map((n,i)=>button('add'+n,n,'chip-btn chip-'+i+(n===wager?' is-picked':''))).join('')
 }
 function inputChange(n){
  if(!Number.isSafeInteger(n)||n<1){err('Mise entière à partir de 1 pièce.');return}
  wager=n;numbers[game]=n;refresh()
 }
 function refresh(){
  const focused=document.activeElement,wasBoard=!!el('.roulette-board');
  const action=root.contains(focused)&&focused.matches(':focus-visible,.cb-cell')?focused.dataset.act:null;
  stage.innerHTML=dock.innerHTML='';
  if(game==='blackjack')cardsUI();
  if(game==='roulette')rouletteUI();
  if(game==='slots')slotsUI();
  if(game==='boxes')boxesUI();
  if(game==='cocoa')cocoaUI();
  if(wasBoard)el('.roulette-board')?.classList.add('steady');
  if(action)el('[data-act="'+action+'"]:not(:disabled)')?.focus({preventScroll:true})
 }
 function cardsUI(){
  const g=playing,done=g?.phase==='done';
  hooks.detail(!!g);
  if(!g||done){
   table.wagers(game,wager);
   let header=done?result(g.returned,g.stake,g.hands.map(h=>h.result).join(' · ')):'';
   if(done)header+=scores(g);
   stage.innerHTML=header;
   dock.innerHTML=box('<div class="cb-cap">'+(done?'Nouvelle mise':'Pose ta mise')+half()+'</div>'+row(stakeInput()+main('deal',done?'Rejouer':'Distribuer')),'wager');
   return;
  }
  table.wagers(game,g.stake);stage.innerHTML=scores(g);
  const a=J.actions(g),labels={hit:'Tirer',stand:'Rester',split:'Séparer',double:'Doubler',surrender:'Abandonner',cover:'Assurer',decline:'Continuer'};
  const choices=Object.entries(a).map(([k,cost])=>button(k,labels[k]+(cost?' '+amount(cost):''),k==='hit'||k==='decline'?'cb-main':k==='surrender'?'cb-quiet':'',cost>cash.balance())).join('');
  dock.innerHTML=box((g.phase==='insurance'?'<div class="cb-cap">As visible · assurance contre un blackjack ?</div>':'')+row(choices),'choices')
 }
 function scores(g){
  const end=g.phase==='done',c=end?J.score(g.bank):Math.min(J.rank(g.bank[0])+1,10);
  return '<div class="cb-scores"><span>Charles <b>'+(c===1?'As':c)+(end?'':' + ?')+'</b></span>'+
   '<div>'+g.hands.map((h,i)=>'<span class="'+(g.turn===i?'hot':'')+'">'+(g.hands.length>1?'Main '+(i+1):'Amber')+' <b>'+J.score(h.cards)+'</b></span>').join('')+'</div>'+
   '<span>'+amount(g.stake)+'</span></div>';
 }
 function cardAction(act){
  const old=act==='deal'?null:playing;
  const g=cash.black(act,wager);
  if(!g)return err();
  playing=g;hooks.detail(true);table.wagers(game,g.stake);
  const duration=table.resetCards(g,old,true)+.158;
  animate(duration,(_,a)=>table.cardTick(a),()=>{
   if(g.phase==='done')cheer(g.returned,g.stake);
   refresh();
  })
 }
 function shade(n){return n===0?'cz':J.red(n)?'cr':'cn'}
 function history(){
  return '<div class="cb-history"><span>Derniers</span>'+cash.data.recent.slice(0,9).map(n=>'<i class="'+shade(n)+'">'+n+'</i>').join('')+'</div>'
 }
 function placeBet(id,sub=false){
  if(sub){
   const i=stakes.map(s=>s.id).lastIndexOf(id);if(i<0)return;
   stakes.splice(i,1)
  }else{
   if(wager>maxWager())return err('Solde insuffisant pour ce jeton.');
   stakes.push({id,value:wager})
  }
  audio.fx('chip');refresh();
  preview(el('.group-bet:focus-visible')||el('.group-bet:hover'));
  el('[data-id="'+id+'"] small')?.classList.add('just-played')
 }
 function rouletteUI(){
  if(rouletteResult){
   const {n,stake,gain}=rouletteResult;
   hooks.detail(true);
   const hits=[...new Set(previous.map(b=>b.id))].map(id=>J.bets[id]).filter(b=>b.numbers.includes(n));
   stage.innerHTML=result(gain,stake,'<i class="cb-ball '+shade(n)+'">'+n+'</i> '+(!n?'Vert':J.red(n)?'Rouge':'Noir'));
   if(hits.length){
    const summary=document.createElement('div');summary.className='rt-hits';
    summary.textContent=hits.map(b=>(b.kind?b.label:'N° '+n)+' ×'+b.rate).join(' · ');
    el('.payout').appendChild(summary)
   }
   dock.innerHTML=box(row(button('same','Reprendre les mises')+main('new','Nouveau tour')),'tiny');return
  }
  hooks.detail(false);table.wagers(game,0,stakes);
  const sumsById={};for(const b of stakes)sumsById[b.id]=(sumsById[b.id]||0)+b.value;
  const cell=bet=>{
   const {id,label,kind,tone,rate,numbers}=bet,value=sumsById[id]||0;
   const hint=(kind?label:'Numéro '+id)+', mise ×'+rate+(value?', '+value+' pièces misées':'');
   const style=kind?'group-bet '+kind+' '+tone:shade(id)+(id===0?' zero':'');
   const token=value?'<small>'+num(value)+'</small>':'';
   const line=kind==='column'?4-numbers[0]:0;
   return button('bet'+id,'<span>'+label+'</span>'+(kind?'<em>×'+rate+'</em>':'')+token,'cb-cell '+style+(value?' marked':''),false,
    'data-id="'+id+'" style="--number:'+id+';--line:'+line+'" aria-label="'+hint+'"')
  };
  let board=cell(J.bets[0]);
  for(let row=3;row>=1;row--)for(let n=row;n<=36;n+=3)board+=cell(J.bets[n]);
  const group=kind=>J.outside.filter(b=>b.kind===kind).map(cell).join('');
  stage.innerHTML='<div class="roulette-wrap">'+box(
   '<div class="rt-board">'+board+group('column')+'</div>'+
   '<div class="rt-groups">'+group('dozen')+group('half')+'</div>'+
   (cash.data.recent.length?history():''),'roulette-board')+'</div>';
  dock.innerHTML=box(row('<span class="cb-chips">'+chips()+'</span>'+stakeInput())+row(button('undo','Annuler','cb-min',!stakes.length)+button('clear','Effacer','cb-min',!stakes.length)+
   (previous.length?button('same','Refaire','cb-min'):'')+main('spin','Lancer '+amount(sums()),!stakes.length)),'rt-dock')
 }
 // Le survol montre les numéros couverts, sans déplacer de jeton.
 function preview(target){
  if(game!=='roulette'||running)return;
  const group=target?.closest('.group-bet'),numbers=group?J.bets[+group.dataset.id].numbers:null;
  for(const cell of stage.querySelectorAll('.rt-board [data-id]:not(.group-bet)'))
   cell.classList.toggle('covered',!!numbers?.includes(+cell.dataset.id))
 }
 stage.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')preview(e.target)});
 stage.addEventListener('pointerleave',()=>preview(el('.group-bet:focus-visible')));
 stage.addEventListener('focusin',e=>preview(e.target));
 stage.addEventListener('focusout',()=>preview(null));
 function spin(){
  if(!stakes.length)return;
  const result=cash.roulette(stakes);if(!result)return err();
  previous=stakes.slice();stakes=[];let close=false;
  animate(5.945,(u,t)=>{
   if(!close&&t>.6){close=true;hooks.detail(true)}
   table.spin(result.n,t)
  },()=>{rouletteResult=result;cheer(result.gain,result.stake);refresh()})
 }
 function slotsUI(){
  const hits=J.symbols.map(()=>0);
  if(spinResult){
   const {wins,gain,stake,mult}=spinResult;
   for(const w of wins)hits[w.kind]++;
   const label=wins.length===1?J.symbols[wins[0].kind]+' · mise ×'+mult:
     wins.length?wins.length+' trios · mise ×'+mult:'Aucun trio';
   stage.innerHTML=result(gain,stake,label);
  }
  const key=J.factors.map((n,i)=>{
   const count=hits[i],times=count>1?count+'×':'';
   return '<span class="'+(count?'hit':'')+'" aria-label="'+J.symbols[i]+', trio fois '+n+'">'+times+'<canvas width="16" height="16"></canvas>×'+n+'</span>'
  }).join('');
  dock.innerHTML=box('<div class="slot-key"><b>Par trio</b>'+key+'</div>'+row(stakeInput()+main('roll','Lancer')),'wager');
  dock.querySelectorAll('.slot-key canvas').forEach((c,i)=>c.getContext('2d').drawImage(table.sprites[i],0,0))
 }
 function slots(){
  const spin=cash.slots(wager);if(!spin)return err();
  audio.fx('crank');let step=-1;
  animate(2.777,(u,t)=>{
   const ratchet=floor(31*(1-(1-min(t/2.42,1))**1.62));
   if(step!==ratchet&&t<2.36){step=ratchet;audio.fx('ratchet',sin(t*5.2))}
   table.reels(spin,t)
  },()=>{spinResult=spin;cheer(spin.gain,spin.stake);refresh()})
 }
 function iconItem(it,small=false){
  return '<div class="cb-item'+(small?' sm':'')+'" style="--rare:'+it.color+'"><canvas data-toy="'+it.id+'" width="112" height="112"></canvas><span>'+it.name+'</span></div>'
 }
 function pictures(){
  stage.querySelectorAll('canvas[data-toy]').forEach(cv=>{
   const it=J.items[+cv.dataset.toy];cv.getContext('2d').drawImage(toys.picture(it),0,0)
  })
 }
 function boxesUI(){
  const item=pendingItem;
  if(item){
   const keep=cash.data.pending!=null;
   stage.innerHTML=box('<div class="case-tier"><i style="background:'+item.color+'"></i>'+item.label+'</div><div class="case-snow"><canvas class="case-night" aria-hidden="true" width="156" height="70"></canvas>'+iconItem(item)+'</div>'+
     '<div class="case-price">'+(keep?'Valeur ':chosen===1?'En vitrine · ':'Vendu · ')+amount(item.price)+'</div>','case-prize');
   dock.innerHTML=box(row(keep?button('keep','Garder','cb-blush')+main('sell','Vendre '+amount(item.price)):
    button('catalog','Retour')+main('unbox','Ouvrir '+amount(10))),'tiny');
   AmberEclats.night(el('.case-night'),item.color);
   pictures();return;
  }
  stage.innerHTML=box('<div class="case-caption"><i></i> 20 objets à collectionner <i></i></div>'+
   '<div class="case-preview">'+[0,6,9,14,18].map(i=>iconItem(J.items[i],true)).join('')+'</div>'+
   '<div class="case-caption case-sub">'+(cash.data.installed?'Garde ton lot ou revends-le après le tirage.':'Vente immédiate. Pour garder les lots, demande Inventaire à Charles.')+'</div>','case-cover');
  dock.innerHTML=box(row(main('unbox','Ouvrir '+amount(10))),'tiny');
  pictures()
 }
 function unbox(){
  const item=cash.open();if(!item)return err();
  pendingItem=null;chosen=0;
  const winner=38;
  const belt=Array.from({length:44},(_,i)=>i===winner?item:J.draw());
  let prev=0,strip=null;const offset=(Math.random()-.5)*.51;
  animate(5.41,(u,t)=>{
   if(!strip)return;
   // Les décalages de mise en page ne changent pas avec l’animation d’entrée.
   const cell=(strip.children[winner].offsetLeft-strip.children[0].offsetLeft)/winner;
   const width=strip.children[0].offsetWidth;
   const v=min(1,u/.94),p=3+(winner-3+offset)*(1-(1-v)**3.57)-offset*max(0,(u-.94)/.06);
   strip.style.transform='translate3d('+(strip.parentNode.clientWidth*.5-cell*p-width*.5)+'px,0,0)';
   if(round(p)!==prev){audio.fx('ribbon',(prev%2?1:-1)*.127);prev=round(p)}
  },()=>{pendingItem=item;npc.react(item.price>10);if(item.price>10)spark(item.tier,item.color);else audio.fx('unseal');refresh()});
  stage.innerHTML='<div class="case-roll"><div class="case-track"><div class="case-belt">'+belt.map(it=>iconItem(it,true)).join('')+'</div></div>';
  strip=el('.case-belt');pictures();running.frame(0,0);
  audio.fx('crank')
 }
 function cocoaUI(){
  stage.innerHTML='';
  dock.innerHTML=box(row(main('sip',servings===4?'Une autre tasse':'Boire une gorgée')+button('exit','Merci !')),'tiny');
 }
 function sip(){
  if(holding>0)return;
  if(servings>=4){servings=0;note.hidden=true;audio.fx('refillCup');refresh();return}
  audio.fx('casinoSip');servings++;holding=.684;
  if(servings>=4)audio.fx('cupMark')
 }
 function handle(id){
  if(!id)return;
  if(id==='exit'){leave();return}
  if(running||!readyNow)return;
  if((id==='deal'||id==='roll'||id.startsWith('bet'))&&el('.cb-stake input:invalid')){
   err('Indique une mise entière à partir de 1 pièce.');el('.cb-stake input').focus();return;
  }
  if(id.startsWith('add')){inputChange(+id.slice(3));audio.fx('chip');return}
  if(['less','more','twice','max'].includes(id)){
   const n={less:max(1,wager-1),more:wager+1,twice:wager*2,max:max(1,maxWager())}[id];
   inputChange(n);audio.fx('chip');return;
  }
  if(game==='blackjack'){
   if(id==='deal'||id in (playing?J.actions(playing):{}))cardAction(id);return
  }
  if(game==='slots'&&id==='roll')slots();
  if(game==='roulette'){
   if(id.startsWith('bet'))return placeBet(+id.slice(3));
   if(id==='new')rouletteResult=null;
   if(id==='same'){
    if(J.total(previous)>cash.balance())return err('Solde insuffisant pour ces mises.');
    stakes=previous.map(b=>({...b}));rouletteResult=null;
   }
   if(id==='undo')stakes.pop();
   if(id==='clear')stakes=[]
   if(id==='spin'){spin();return}
   audio.fx('tap');refresh()
  }
  if(game==='boxes'){
   if(id==='unbox')unbox();
   else if(id==='catalog'){pendingItem=null;refresh()}
   else if(id==='keep'||id==='sell'){
    const keep=id==='keep';
    if(cash.choose(keep)){chosen=keep?1:2;hooks.pay();audio.fx(keep?'gardenInstall':'chip');refresh()}
    else err()
   }
  }
  if(game==='cocoa'&&id==='sip')sip()
 }
 // Un simple toucher ou une interruption de la souris ne valide aucune mise.
 let drag=null;
 function release(){
  if(drag){
   const id=drag.id;drag=null;
   if(root.hasPointerCapture(id))root.releasePointerCapture(id);
   table.pull(null)
  }
  root.style.cursor=''
 }
 const grip=e=>game==='slots'&&readyNow&&!running&&e.target===root&&table.onHandle(hooks.camera,e.clientX,e.clientY);
 root.addEventListener('pointerdown',e=>{
  if(drag||e.button!==0||!grip(e))return;
  e.preventDefault();root.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,start:e.clientY};root.style.cursor='grabbing';table.pull(0)
 });
 const pulled=e=>min(1,max(0,(e.clientY-drag.start)/max(52,innerHeight*.184)));
 root.addEventListener('pointermove',e=>{
  if(drag){if(e.pointerId===drag.id)table.pull(pulled(e));return}
  if(game==='slots')root.style.cursor=grip(e)?'grab':''
 });
 root.addEventListener('pointerup',e=>{
  if(e.pointerId!==drag?.id)return;
  const full=pulled(e)>=.79;
  release();if(full)handle('roll')
 });
 for(const key of ['pointercancel','lostpointercapture'])root.addEventListener(key,e=>{if(e.pointerId===drag?.id)release()});
 window.addEventListener('blur',release);
 // Sur écran tactile, le bandeau du jeu permet de sortir sans clavier.
 title.addEventListener('pointerup',ev=>{if(ev.pointerType==='touch'&&game)leave()});
 root.addEventListener('click',ev=>{
  const b=ev.target.closest('button');
  if(b&&!b.disabled)handle(b.dataset.act)
 });
 root.addEventListener('contextmenu',ev=>{
  ev.preventDefault();const b=ev.target.closest('[data-id]');
  if(b&&game==='roulette'&&!running)placeBet(+b.dataset.id,true);
 });
 root.addEventListener('input',ev=>{
  const v=ev.target.value;
  const n=Number(v);
  if(!/^\d+$/.test(v)||!Number.isSafeInteger(n)||n<=0){ev.target.setCustomValidity('Mise entière positive');return}
  ev.target.setCustomValidity('');wager=n;numbers[game]=n;
  if(game==='blackjack')table.wagers(game,wager);
 });
 root.addEventListener('focusin',ev=>{if(ev.target.tagName==='INPUT')ev.target.select()});
 root.addEventListener('focusout',ev=>{
  if(ev.target.tagName==='INPUT'){
   if(ev.target.validity.valid)ev.target.value=String(wager);
   el('[data-act=less]')?.toggleAttribute('disabled',wager<=1)
  }
 });
 function key(ev,k){
  if(k==='Escape'){ev.preventDefault();if(!ev.repeat)leave();return}
  if(k==='KeyM'||k==='KeyF')return;
  if(!readyNow||running)return;
  const input=ev.target.tagName==='INPUT';
  if(input&&!['Enter','NumpadEnter','Tab','ArrowDown','ArrowUp'].includes(k))return;
  if(['Space','Enter','NumpadEnter','KeyE'].includes(k)){
   ev.preventDefault();if(ev.repeat)return;
   const target=root.contains(document.activeElement)&&document.activeElement?.tagName==='BUTTON'?document.activeElement:root.querySelector('[data-main]:not(:disabled)')||root.querySelector('.club-dock button:not(:disabled)');
   target?.click();return
  }
  if(k==='Tab'||k.startsWith('Arrow')){
   ev.preventDefault();
   const all=[...root.querySelectorAll('button:not(:disabled),input')].filter(o=>o.offsetWidth);
   if(!all.length)return;
   const current=all.indexOf(document.activeElement);
   const d=(ev.shiftKey||k==='ArrowLeft'||k==='ArrowUp')?-1:1;
   let j=current<0?all.indexOf(root.querySelector('[data-main]:not(:disabled)')):(current+d+all.length)%all.length;
   if(k.startsWith('Arrow')&&current>=0){
    const from=all[current].getBoundingClientRect(),vertical=k==='ArrowUp'||k==='ArrowDown';let best=Infinity;
    all.forEach((v,i)=>{
     const r=v.getBoundingClientRect(),dx=r.x+r.width*.5-from.x-from.width*.5,dy=r.y+r.height*.5-from.y-from.height*.5;
     const a=vertical?dy:dx,b=vertical?dx:dy,dist=abs(a)+abs(b)*3;
     if(a*d>2&&dist<best){j=i;best=dist}
    })
   }
   all[max(j,0)].focus();audio.fx('ui')
  }
 }
 function tick(dt,t){
  if(notice>0){notice-=dt;if(notice<=0)note.hidden=true}
  if(holding>0){holding-=dt;if(holding<=0&&game==='cocoa')refresh()}
  if(running){
   running.age=min(running.duration,running.age+dt);running.frame(running.age/running.duration,running.age);
   if(running.age>=running.duration)complete()
  }else if(game==='boxes'&&pendingItem&&t-lastPaint>.064){
   lastPaint=t;const cv=el('.case-prize canvas[data-toy]');
   if(cv){const c=cv.getContext('2d');c.clearRect(0,0,112,112);c.drawImage(toys.picture(pendingItem,t*.84),0,0)}
  }
 }
 return {open,hide,ready,tick,key,get servings(){return servings},get holding(){return holding}};
}
