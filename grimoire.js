'use strict';
function AmberGrimoire(B,quest,cash,toys,audio){
 const $=id=>document.getElementById(id);
 const modal=document.createElement('div');modal.id='grottePanel';modal.hidden=true;
 modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
 document.body.append(modal);
 const keys=AmberGardiens.map(b=>({id:-1-b.id,shape:'Clef',build:()=>B.keyModel(new THREE.Group(),b.id)}));
 const coin='<i class="orGrotte"></i>';
 const glyph='<i class="sceauGrotte"></i>';
 const advice=(b,i=0)=>{
  const hints=AmberDialogues.Conseils[b.dialogue];
  return hints[i]||hints[0];
 };
 const ranks=['Novice','Adepte','Expert','Héroïque','Légendaire','Astral'];
 let trophyId=0,details=false,mode='',onClose=null,index=0,age=0,dirty=0,preview;
 function open(kind,back){
  mode=kind;onClose=back;age=0;dirty=0;modal.hidden=false;
  modal.className='page-'+kind;
 }
 function close(){
  const cb=onClose;modal.hidden=true;mode='';modal.replaceChildren();onClose=null;preview=null;cb?.();
 }
 function detail(b){
  const flip=$('keyFlip'),table=$('treasureTable');
  flip.setAttribute('aria-pressed',String(details));
  flip.textContent=details?'‹ Fiche':'Butin ›';
  $('keyGuide').hidden=details;table.hidden=!details;
  if(!details)return;
  table.innerHTML='<div class="tableCaption">Rareté   <span>Chance</span><span>Valeur</span></div>'+
   b.rates.map(row=>'<div class="ticket"><span><i style="background:'+row.color+'"></i>'+row.label+'</span><b>'+
    row.weight.toLocaleString('fr-FR')+' %</b><span>'+row.min+'–'+row.max+' '+coin+'</span></div>').join('')+
   '<small>Rareté du meilleur objet. Les prix sont ceux de l’Inventaire.</small>';
 }
 function toggle(){
  details=!details;audio.fx('ui');detail(AmberGardiens[index]);
  $(details?'treasureTable':'keyGuide').animate?.([{opacity:.3,transform:'scaleX(.83)'},{opacity:1,transform:'none'}],{duration:186});
 }
 function draw(b){
  const card=$('keyPage'),wallet=cash.balance(),owns=quest.data.keys;
  card.style.setProperty('--enamel',b.css);card.classList.toggle('celestial',index===5);
  $('keyWallet').innerHTML=coin+wallet.toLocaleString('fr-FR');
  modal.querySelectorAll('.keyChoice').forEach((el,j)=>{
   el.classList.toggle('picked',j===index);el.setAttribute('aria-pressed',j===index);
   el.querySelector('small').textContent='× '+owns[j];el.querySelector('b').classList.toggle('low',wallet<AmberGardiens[j].cost);
  });
  $('keyRank').textContent=ranks[index];
  $('keyPlace').textContent=b.place;$('keyBoss').textContent=b.name;
  $('keyPrice').innerHTML=coin+b.cost;
  $('keyPay').innerHTML=coin+b.min+' à '+b.max;
  $('keyTip').textContent=advice(b);detail(b);
  $('keyLoss').textContent=index?'Défaite   ›   clé '+AmberGardiens[index-1].gem:'Défaite   ›   clé brisée';
  $('keyBuy').disabled=wallet<b.cost;
  $('keyBuy').innerHTML=wallet<b.cost?'Il manque '+(b.cost-wallet)+' '+coin:'Acheter  '+coin+' '+b.cost;
  $('keyMsg').textContent=b.few+' à '+b.many+' objets à garder ou vendre';
  preview=keys[index];dirty=0;
 }
 function pick(j){
  const n=quest.unlocked?6:5;index=(j+n)%n;audio.fx('ui');draw(AmberGardiens[index]);
 }
 function pay(){
  if(quest.buy(index)){
   audio.fx('keyMade',index);draw(AmberGardiens[index]);
   $('keyMsg').textContent='Clé '+AmberGardiens[index].gem+' ajoutée !';
   const el=modal.querySelector('.keyChoice.picked small');
   el.animate?.([{transform:'scale(1.6)'},{transform:'scale(1)'}],{duration:380});
  }else{$('keyMsg').textContent=quest.error;audio.fx('back')}
 }
 function ring(back){
  open('keys',back);details=false;if(!quest.unlocked&&index>4)index=0;
  modal.setAttribute('aria-label','Les clés d’Arthur');
  modal.innerHTML='<section id="keyPage"><div class="keyHead">'+glyph+'<strong>Le trousseau</strong><span id="keyWallet"></span><button class="caveBack" aria-label="Retour">‹</button></div>'+
   '<div class="keyGrid"><div id="keyList">'+AmberGardiens.slice(0,quest.unlocked?6:5).map(b=>
    '<button type="button" class="keyChoice" style="--enamel:'+b.css+'"><em>'+glyph+'</em><span>'+b.gem+'<small>× 0</small></span><b>'+coin+b.cost+'</b></button>'
   ).join('')+'</div><div class="keyCard"><div class="keyVista"><canvas id="keyPic" width="112" height="112"></canvas><div><span id="keyRank"></span><strong id="keyBoss"></strong><small id="keyPlace"></small></div><button id="keyFlip" type="button" aria-controls="treasureTable" title="Détail des récompenses · Tab"></button></div>'+
   '<div id="keyGuide"><div class="keyLine"><span>Prix de la clé</span><strong id="keyPrice"></strong></div>'+
   '<div class="keyLine"><span>Si tu revends tout</span><strong id="keyPay"></strong></div>'+
   '<div id="keyMsg" aria-live="polite"></div><div id="keyTip"></div></div><div id="treasureTable" hidden></div></div></div>'+
   '<div class="keyFoot"><span id="keyLoss"></span><button id="keyBuy"></button></div></section>';
  modal.querySelectorAll('.keyChoice').forEach((el,j)=>{el.onclick=()=>pick(j)});
  modal.querySelector('.caveBack').onclick=close;$('keyBuy').onclick=pay;$('keyFlip').onclick=toggle;
  draw(AmberGardiens[index]);
 }
 function trophy(id,back){
  open('trophy',back);trophyId=id;
  const b=AmberGardiens[id],stats=quest.data;
  const titles=['Le micro des lanternes','La manette du couchant','Les ciseaux du ciel','Le castor de la digue','L’atome d’or','La tablette des étoiles'];
  audio.fx('keyMade',id);
  modal.setAttribute('aria-label','Trophée de '+b.name);
  modal.innerHTML='<div class="trophyHead" style="--enamel:'+b.css+'">'+glyph+
   '<span>'+titles[id]+'</span>'+glyph+'<button class="caveBack" aria-label="Retour">‹</button></div>'+
   '<div class="trophyBase" style="--enamel:'+b.css+'"><strong>'+b.name+'</strong>'+
   '<div><span>Victoires <b>'+stats.wins[id]+'</b></span><span>Défaites <b>'+stats.lost[id]+'</b></span>'+
   '<span>Record <b>'+AmberTempsDuel(stats.best[id])+'</b></span></div>'+
   '<small>'+(stats.perfect[id]?'✦  Sans dégâts  × '+stats.perfect[id]:'Une victoire sans dégâts fera briller ce trophée.')+'</small></div>';
  modal.querySelector('button').onclick=close;
 }
 function pause(f,back){
  open('pause',back);modal.setAttribute('aria-label','Duel en pause');
  const b=AmberGardiens[f.id];
  modal.innerHTML='<section class="pauseBook" style="--enamel:'+b.css+'"><div class="keyHead">'+glyph+'<strong>Duel en pause</strong>'+glyph+'</div>'+
   '<div class="pauseSheet"><div class="pauseTitle">'+b.name+'<b>'+AmberTempsDuel(Math.round(f.time*10))+'</b></div><div><b>Clic droit</b> Suivre le boss</div><div><b>Clic gauche</b> Frapper ou charger</div><div><b>Maj</b> Esquiver</div><div><b>Ctrl en vol</b> Charge au sol</div></div><div class="pauseAdvice"><b>Carnet d’Arthur</b><p></p></div><button>Reprendre</button></section>';
  if(f.id===5){
   const flying=['flight','turbo'].includes(f.stage);
   const fields=modal.querySelectorAll('.pauseSheet>div');
   fields[1].innerHTML=flying?'<b>ZQSD</b> Piloter':'<b>1 · 2 · 3</b> Lancer ou charger';
   fields[2].innerHTML=flying?'<b>Clic gauche</b> Tirer ou charger':'<b>Clic gauche ou E</b> Frapper / renvoyer';
   fields[4].innerHTML=flying?'<b>Gros rocher</b> Tir chargé':'<b>Clic droit</b> Suivre la cible';
   modal.querySelector('p').textContent=advice(b,flying?4:f.stage==='launch'?5:f.phase);
  }else modal.querySelector('p').textContent=advice(b,f.phase===1?1:2);
  modal.querySelector('button').onclick=close;
 }
 function key(code){
  const accept=['Enter','NumpadEnter','KeyE','Space'].includes(code);
  if(['Escape','Backspace'].includes(code)){audio.fx('back');close();return}
  if(mode==='pause'||mode==='trophy'){if(accept)close();return}
  if(mode==='keys'){
   if(code==='Tab')toggle();
   else if(accept)pay();
   else if(['ArrowUp','ArrowLeft'].includes(code))pick(index-1);
   else if(['ArrowDown','ArrowRight'].includes(code))pick(index+1);
   else if(/^(Digit|Numpad)[1-6]$/.test(code)&&(quest.unlocked||!code.endsWith("6")))pick(Number(code.slice(-1))-1);
  }
 }
 function update(dt){
  age+=dt;dirty-=dt;

  if(preview&&dirty<=0){
   dirty=1/25;
   const el=$('keyPic');if(!el)return;
   const ctx=el.getContext('2d');ctx.clearRect(0,0,112,112);
   ctx.drawImage(toys.picture(preview,.683*Math.sin(age*2)-.119),0,0);
  }
 }
 return {get mode(){return mode},get age(){return age},get trophyId(){return trophyId},ring,trophy,pause,close,key,update};
}
