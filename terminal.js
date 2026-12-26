'use strict';
// Deux interfaces au clavier et à la souris. Seul un poste dans la pièce
// peut réclamer une réserve, passer un ordre ou vendre manuellement.
function AmberTerminal(A,cash,toys,S,audio,leave){
 const {max,min,abs,round,cos,sin,PI,floor}=Math;
 const root=document.createElement('div');root.id='amberPC';root.hidden=true;
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
 root.innerHTML='<div class="pcCase"><div class="pcGlass" tabindex="-1"></div><div class="pcEdge"><i></i><b>AMBER</b><i></i></div></div><div class="pcNote" role="status" hidden></div>';
 document.body.appendChild(root);
 const el=root.querySelector('.pcGlass'),note=root.querySelector('.pcNote');
 const $=q=>el.querySelector(q),all=q=>[...el.querySelectorAll(q)];
 const items=AmberJeux.items,pc=()=>A.data.pcs[index],stock=()=>A.market.stocks[index],balance=()=>cash.balance();
 const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2}),delta=n=>Math.abs(n)<.005?'0':(n>0?'+':'')+fmt(n),speed=n=>fmt(n)+' / h';
 const val=x=>x>0?'plus':x<0?'minus':'';
 const btn=(cmd,caption,cls='',disabled=false,title='')=>'<button type="button" class="'+cls+'" data-cmd="'+cmd+'"'+(disabled?' disabled':'')+(title?' title="'+title+'"':'')+'>'+caption+'</button>';
 const coins=(n,unit='')=>'<span class="pcCoin"><i></i>'+fmt(n)+unit+'</span>';
 const icon=(name,size=44)=>'<canvas width="24" height="24" class="pcIcon" data-icon="'+name+'" style="width:'+size+'px;height:'+size+'px"></canvas>';
 const time=(ms,sec=false)=>{const s=Math.ceil(ms/1000);return floor(s/3600)+' h '+String(floor(s/60)%60).padStart(2,'0')+(sec?' min '+String(s%60).padStart(2,'0')+' s':' min')};
 let index=0,market=false,page='',program=0,deskPage=0,hover=-1,side=1,span=1,candle=false,line=0,subpage=0;
 let age=0,from=0,confirm=null,activeTray='',lastPage='',lastTick=0,lastSync=null,clock=-1,drag=null,offset=null;
 let animation=0,scale=1,closing=false,moving=-1;
 const set=(selector,s)=>{const e=$(selector);if(e&&e.textContent!==String(s))e.textContent=s};
 const scaleUI=()=>{
  const tall=market&&innerWidth<innerHeight*.94;
  root.dataset.tall=String(tall);
  scale=Math.min(1.38,(innerWidth-24)/(tall?554:956),(innerHeight-32)/(tall?967:625));root.style.setProperty('--pct',scale)
 };
 window.addEventListener('resize',()=>{
  if(root.hidden)return;
  scaleUI();
  if(market&&!confirm)updatePrice()
 });
 function notice(s,beep='tap'){
  note.hidden=false;note.textContent=s;from=2.83;audio.fx(beep,beep==='giftBell'?987.77:0)
 }
 function fail(){notice(A.error||'Opération indisponible.','back')}
 function prompt(title,message,yes,fn){
  confirm=fn;
  const shade=document.createElement('div');shade.className='pcShade';
  shade.innerHTML='<div class="pcConfirm"><strong>'+title+'</strong><div>'+message+'</div><nav>'+btn('no','Annuler','soft')+btn('yes',yes,'main')+'</nav></div>';
  el.appendChild(shade);shade.querySelector('button').focus({preventScroll:true});audio.fx('pcDrive')
 }
 function cancel(){confirm=null;$('.pcShade')?.remove();el.focus({preventScroll:true});if(market)updatePrice()}
 function mount(html,auto=false){
  const entering=!el.childElementCount;
  el.innerHTML=html;confirm=null;drag=null;clock=-1;lastTick=A.tick();lastSync=A.data;
  for(const canvas of all('[data-icon]'))illustrate(canvas);
  if(!market){
   wallpaper($('.pcWall'));
   for(const node of all('[data-object]'))node.getContext('2d').drawImage(toys.picture(AmberJeux.item(+node.dataset.object)),0,0,node.width,node.height);
   if($('.pcWindow')&&offset){
    const win=$('.pcWindow');
    win.style.left=min(offset.x,928-win.offsetWidth)+'px';win.style.top=min(offset.y,542-win.offsetHeight)+'px'
   }
   desktopClock();paintProgram()
  }else{AmberPresse.paint(el);updatePrice()}
  if(!auto)el.focus({preventScroll:true});
  if(entering)audio.fx('pcBoot')
 }
 function open(isMarket,i){
  moving=-1;onlyOpen=false;index=i;market=isMarket;drag=null;confirm=null;note.hidden=true;scaleUI();age=0;closing=false;
  root.style.removeProperty('--offset');
  root.dataset.model=market?'marche':['tube','standard','prestige'][i];
  document.body.classList.add('at-terminal');root.className=market?'pcMarket':'pcXP';root.hidden=false;
  root.setAttribute('aria-label',market?'Bourse de Dorothée · '+stock().name:'Bureau d’Alexandre · PC 0'+(index+1));
  clipping=sale=null;visibleSales=[];page=market?'order':pc().owned?'':'lock';activeTray='';offset=null;lastPage='';
  program=market?0:pc().program;animation=0;
  span=market?(stock().zoom??1):1;side=1;subpage=0;line=0;hover=-1;candle=false;deskPage=0;detail=false;draft='';lastFocus='';
  refresh()
 }
 function dismiss(node,done,minimize=false){
  if(closing)return;
  drag=null;
  if(!node?.animate)return done();
  const gentle=matchMedia('(prefers-reduced-motion: reduce)').matches;
  closing=true;
  const whole=node===root,target=whole?root.firstElementChild:node;
  const scale=whole?'scale(var(--pct)) ':'';
  const end=whole?(gentle?'translateY(26px) scale(.76)':'translateY(92vh) scale(.53)'):
   minimize?'translate(-18%, 50%) scale(.31,.09)':'translateY(20px) scale(.71,.56)';
  const effect=target.animate([{transform:scale+'scale(1)'},{transform:scale+end}],
   {duration:minimize||whole?243:186,easing:'cubic-bezier(.52,.01,.79,.38)',fill:'forwards'});
  effect.onfinish=effect.oncancel=()=>{effect.oncancel=null;effect.cancel();closing=false;done()}
 }
 function close(){
  audio.fx('back');
  dismiss(root,()=>{
   root.hidden=true;el.replaceChildren();drag=null;confirm=null;document.body.classList.remove('at-terminal');leave()
  })
 }
 function back(){
  if(confirm){dismiss($('.pcConfirm'),cancel);return}
  if(activeTray){activeTray='';refresh();return}
  if(page==='collect'&&moving>=0){moving=-1;refresh();return}
  if(market)return tradeBack();
  if(!page||page==='lock'){close();return}
  audio.fx('back');
  dismiss($('.pcWindow'),()=>{lastPage='';offset=null;page=page==='items'?'app':'';refresh()})
 }
 function refresh(){if(market)terminal();else desktop()}
 // Icônes de bureau dessinées sur une grille de 24 pixels.
 function illustrate(canvas){
  const c=canvas.getContext('2d'),n=canvas.dataset.icon;
  const r=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},b='#182e66',a='#e7fcff',o='#ffab26',m='#4ceac1';
  const square=(x,y,z,v)=>{r(x-1,y-1,z+2,z+2,b);r(x,y,z,z,v);r(x,y,z,1,a);r(x+1,y+2,1,1,b);r(x+3,y+2,1,1,b)};
  if(n==='0'){
   r(1,1,22,22,b);r(3,3,18,18,'#f8ccea');r(4,3,4,2,'#ee5483');r(17,19,4,2,'#ee5483');
   r(11,7,2,10,b);r(7,11,10,2,b);r(10,10,4,4,b);r(11,11,2,2,o);
   square(4,13,7,'#ff553b');square(13,4,7,'#52dce7')
  }else if(n==='1'){
   for(let v=0;v<3;v++)for(let j=0;j<90;j++){
    const d=10.6-v*2.7,h=j*.058+v*.45;
    r(round(11+d*cos(h)),round(11+d*sin(h)),2,2,[b,'#26c8af','#ee5685'][v])
   }
   r(8,10,6,4,b);r(9,9,4,6,b);r(9,10,4,4,'#a8e8ff');r(9,10,2,2,a)
  }else if(n==='2'){
   r(5,3,14,2,b);r(3,5,18,3,b);r(2,8,20,7,b);r(5,14,14,6,b);r(7,20,10,2,b);
   r(5,5,14,10,'#ffc056');r(4,8,16,6,'#ffa849');r(5,10,14,3,b);r(6,11,5,3,b);r(13,11,5,3,b);
   r(7,11,2,1,a);r(14,11,2,1,a);r(9,16,6,2,a);r(3,3,4,1,a);r(4,2,1,4,a);r(19,15,2,4,o);r(17,16,6,2,o)
  }else if(n==='post'){
   r(8,18,9,3,b);r(5,21,15,2,a);r(1,1,22,17,b);r(2,2,20,14,'#e1e3cc');r(4,4,16,10,'#166ed4');r(5,11,14,3,'#77c745');r(13,6,5,2,a);r(18,16,2,1,m)
  }else if(n==='bin'){
   r(6,6,13,16,b);r(7,8,11,12,a);r(5,5,15,3,'#93b7cb');r(9,11,7,3,'#42944c');r(11,10,3,7,'#42944c')
  }else if(n==='gold'){
   for(const [x,y] of [[1,10],[11,12],[7,4]]){r(x,y,11,9,'#984524');r(x+1,y,9,7,'#ffd250');r(x+3,y,5,2,'#fffa8a');r(x+5,y+2,2,4,o)}
  }else if(n==='shut'){
   r(2,2,20,20,a);r(3,3,18,18,'#d64931');r(7,10,10,7,a);r(9,8,6,7,'#d64931');r(11,5,2,8,a)
  }else{
   r(1,7,22,14,b);r(2,8,20,11,'#57bf85');r(5,3,14,17,b);r(6,4,12,15,'#2daa86');r(13,5,4,4,m);r(9,7,3,2,m);r(12,1,1,15,'#ffe383');r(7,14,10,6,'#ffe277');r(11,15,2,4,'#ef9842')
  }
 }
 let paper;
 function wallpaper(canvas){
  if(!canvas)return;
  if(!paper){
   paper=document.createElement('canvas');paper.width=464;paper.height=271;
   const c=paper.getContext('2d'),r=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(round(x),round(y),round(w),round(h))};
   for(let j=0;j<40;j++)r(0,j*7,464,7,'rgb('+round(15+j*6.4)+','+round(81+j*4.5)+','+round(198+j*1.6)+')');
   for(let j=0;j<8;j++){
    const x=(j*337)%492-22,y=24+j*87%74;
    for(let k=0;k<8;k++){
     const v=6+round(7*abs(sin(j+k)));r(x+7*k,y-v,13,v+5,'#c7eaff');r(x+7*k,y-v,11,v,'#fffdf2')
    }
   }
   for(let j=0;j<464;j++){
    const v=floor(85+abs(j%114-57)*.942+sin(j*.113)*6+abs(sin(j*2.7))*3);
    r(j,v,1,146,'#548bc5');r(j,v,1,14+sin(j*.2)*7,'#dfedff');
    const y=159+19*sin(.014*j)+7*cos(.029*j);
    r(j,y,1,132,'#97bcdf');r(j,y,1,6,'#edfaff');
    const y2=196+27*sin(.012*j-1.6);
    r(j,y2,1,114,'#d8f6ff');r(j,y2,1,7,'#ffffff');
    const y3=238+12*cos(.018*j);r(j,y3,1,50,'#c0dffc');r(j,y3,1,3,'#f6fcff');
   }
   function fir(x,y,v){
    r(x-1,y-2,2,7,'#703b38');
    for(let k=0;k<3;k++){
     const z=y-k*v*.25;
     for(let q=0;q<7;q++){
      const n=v*(7-q)*(.056-.009*k);
      r(x-n,z-q*2.8,n*2,4,q>3?'#dafeff':q<2?'#1f5569':'#237f77')
     }
    }
   }
   for(let j=0;j<23;j++){const x=j*22;fir(x,170+19*sin(x*.014)+5*cos(x*.029),15+j%4*3)}
   for(let j=0;j<4;j++){
    const x=296+j*33,y=169+sin(j)*7;
    r(x,y,27,23,'#9b4143');for(let k=0;k<8;k++)r(x-3+k*2,y+1-k*2,33-4*k,3,'#fffef1');
    r(x+4,y+5,6,7,'#ffcc62');r(x+17,y+5,6,7,'#ffdd83');r(x+11,y+9,6,14,'#4e3154')
   }
   for(const x of [18,43,86,224,255,398,433,464])fir(x,216+17*sin(.01*x),53+13*cos(x*9));
   for(let j=0;j<78;j++)r(j*173%464,j*53%234,2,2,'#ffffffc0');
  }
  canvas.getContext('2d').drawImage(paper,0,0)
 }
 function shortcut(cmd,name,pic,lock=false){
  return btn(cmd,icon(pic,46)+'<span>'+name+'</span>'+(lock?'<i></i>':''),'pcShortcut'+(lock?' pcMuted':''),false,lock?'À débloquer':'')
 }
 function sheet(title,pic,content,cls=''){
  return '<section class="pcWindow '+cls+'"><div class="pcTitle">'+icon(pic,23)+'<strong>'+title+'</strong>'+
   btn('mini','–','pcMini',false,'Réduire')+btn('back','×','pcCross',false,'Fermer')+'</div><div class="pcPaper">'+content+'</div></section>'
 }
 function printer(p){
  const q=A.reserve(index),a=A.programs[program],v=AmberJeux.item(p.item),active=p.program===program;
  const control=!p.apps[program]?btn('run','Acheter  '+coins(a.price),'main',cash.balance()<a.price):!active?btn('run','Activer','main'):btn('items',v?'Changer d’objet':'Déposer un objet','main');
  const obj=v?'<div class="pcObject" style="--rare:'+v.color+'"><canvas data-object="'+v.id+'" width="83" height="83"></canvas><div>'+v.name+'<small>'+v.label+' · '+v.price+' pièces</small><small>PC 0'+(index+1)+' · '+(cash.data.inventory[v.id]||0)+' en stock</small></div></div>':
    '<div class="pcObject">'+icon('post',56)+'<div>Aucun objet<small>'+(cash.data.installed?'Choisis un objet':'Inventaire requis')+'</small></div></div>';
  const estimated=v?speed(active&&q.full?0:A.rate(v.id,program)/200):'1 objet par poste';
  const legend=active?(q.full?'Réserve pleine':v?'En cours':'En attente'):'Simulation';
  return sheet(a.name,program,'<div class="pcProgram"><div><div class="pcFilm" style="--rare:'+a.color+'"><canvas class="pcMovie" width="'+(program===2?384:640)+'" height="'+(program===2?210:348)+'"></canvas></div>'+
   '<div class="pcSpeed"><span id="pcState">'+legend+'</span><b>×'+fmt(a.x)+'</b><strong>'+estimated+'</strong></div>'+
   '<div class="pcCaveat">'+(active?'Tu encaisses les pièces entières. Le reste est conservé.':'Seul '+A.programs[p.program].name+' fonctionne sur ce PC. Les revenus ne se cumulent pas.')+(active?'<b id="pcNext"></b>':'')+'</div></div>'+
   '<aside>'+obj+'<div class="pcControls">'+control+
   (active&&v?btn('unequip','Retirer l’objet','soft'):!active?btn('current','Revoir le programme actif','soft'):'')+'</div>'+
   '<div class="pcReserve"><strong>Réserve du poste</strong><span id="pcReserveSum">'+coins(q.amount)+'</span><div class="pcMeter"><i style="width:'+(100*q.used/A.cap)+'%"></i></div>'+
   '<small id="pcLeft"></small>'+btn('take','Encaisser','pcCollect',q.coins===0)+'</div></aside></div>','pcProgramWindow')
 }
 function itemsView(){
  const available=AmberJeux.owned(cash.data.inventory).filter(o=>pc().item!==o.id).sort((a,b)=>b.price-a.price);
  let rows='';
  if(!cash.data.installed)rows='<div class="pcEmpty">'+icon('bin',58)+'<b>Inventaire requis</b><span>Va voir Charles au casino. Il installe l’application pour 50 pièces.</span></div>';
  else if(!available.length)rows='<div class="pcEmpty">'+icon('gold',62)+'<b>Aucun objet disponible</b><span>'+(A.data.pcs.some(v=>v.item!==null)?'Un exemplaire ne peut servir que sur un PC. Retire-le du poste où tu l’as déposé pour le déplacer.':'Garde un objet au casino ou dans la grotte d’Arthur pour le déposer ici.')+'</span></div>';
  else for(const obj of available.slice(deskPage*6,deskPage*6+6)){
   rows+=btn('item:'+obj.id,'<canvas width="74" height="74" data-object="'+obj.id+'" style="--rare:'+obj.color+'"></canvas><span>'+obj.name+'<small>'+obj.price+' pièces · '+cash.data.inventory[obj.id]+' en stock'+'</small><b>'+speed(A.rate(obj.id,pc().program)/200)+'</b></span>','pcPick')
  }
  return sheet('Inventaire   /   PC 0'+(index+1),'post','<div class="pcLine"><span>Choisis un exemplaire</span><em>Rendement par heure</em></div><div class="pcPicks">'+rows+'</div>'+
   '<div class="pcLine"><span>Un exemplaire par PC, sans usure.</span><div>'+btn('prev','‹','',!deskPage)+' '+(deskPage+1)+' / '+max(1,Math.ceil(available.length/6))+' '+btn('next','›','',available.length<=(deskPage+1)*6)+'</div>'+btn('back','Retour','soft')+'</div>')
 }
 function reservations(){
  const pcs=A.data.pcs;
  const canMove=cash.data.installed&&pcs.filter(p=>p.owned).length>1;
  let body='<div class="pcLine"><span>Réserves de la villa</span><em>'+
    (moving>=0?'Depuis le PC 0'+(moving+1)+' · Choisis la destination':'Arrêt après 24 h de travail')+'</em></div>';
  let total=0;
  pcs.forEach((v,i)=>{
   const q=A.reserve(i),obj=AmberJeux.item(v.item);total+=q.coins;
   const source=i===moving,dest=moving>=0&&!source;
   const action=!canMove||!v.owned?'':source?btn('move:'+i,'Annuler','soft'):
     dest?btn('send:'+i,obj?'Échanger':'Ici','main',!A.movePlan(moving,i)):obj?btn('move:'+i,'Déplacer','soft'):'';
   body+='<div class="pcRow'+(source?' pcSource':'')+'">'+
    (obj?'<canvas width="62" height="62" data-object="'+obj.id+'"></canvas>':icon('post',49))+
    '<div><strong>PC 0'+(i+1)+'  ·  '+A.models[i]+'</strong><small>'+(v.owned?obj?obj.name:'Poste libre':A.prices[i]+' pièces chez Alexandre')+'</small>'+
    (v.owned?'<small>'+A.programs[v.program].name+'</small>':'')+'</div>'+
    (v.owned?'<div><b id="pcSpeed'+i+'">'+speed(q.full?0:q.speed)+'</b><small id="pcDuration'+i+'"></small>'+
    '<div class="pcMeter"><i id="pcLoad'+i+'"></i></div></div><div id="pcHeld'+i+'">'+coins(q.amount)+'</div>':'<span>Verrouillé</span>')+
    '<div>'+action+'</div></div>'
  });
  return sheet('Poste de travail','post',body+'<div class="pcLine">'+(moving>=0?
   '<em>Seuls les objets changent de poste.</em>'+btn('back','Annuler la sélection','soft'):
   '<span>Solde  '+coins(balance())+'</span>'+btn('all','Tout encaisser  '+coins(total),'main',!total))+'</div>')
 }
 function proposeTransfer(dest){
   const src=moving,plan=A.movePlan(src,dest);
   if(!plan){moving=-1;refresh();return}
   const part=(i,id)=>'<span>PC 0'+(i+1)+'<b>'+AmberJeux.item(id).name+'</b></span>';
   const two=plan.to!==null;
   const card='<div class="pcTransfer">'+part(src,plan.from)+'<i>'+(two?'⇄':'→')+'</i>'+
     (two?part(dest,plan.to):'<span>PC 0'+(dest+1)+'<b>Libre</b></span>')+'</div>';
   const diff=plan.after-plan.before;
   prompt(two?'Échanger les deux objets ?':'Déplacer cet objet ?',card+
     '<div class="pcForecast">Production des deux PC<br>'+speed(plan.before)+' → <b>'+speed(plan.after)+'</b>'+
     (diff?' <em class="'+(diff<0?'negative':'')+'">('+delta(diff)+')</em>':'')+'</div>'+
     '<small>'+(plan.paused?'Réserve pleine. Encaisse pour relancer la production.':'Chaque PC conserve son logiciel et sa réserve.')+'</small>',
     two?'Échanger':'Déplacer',()=>{
       const ok=A.transfer(src,dest,plan);
       moving=-1;refresh();
       if(!ok)return fail();
       const row=all('.pcRow')[dest];
       if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
         row?.animate?.([{transform:'translateX(-22px)'},{transform:'translateX(6px)',offset:.6},{transform:'none'}],{duration:309});
       notice(two?'Objets échangés.':'Objet déplacé sur le PC 0'+(dest+1)+'.','pcDrive')
     })
 }
 function desktop(){
  const p=pc(),programs=A.programs;
  const shortcuts=programs.map((v,i)=>shortcut('app:'+i,v.name,i,!p.apps[i])).join('');
  let window='';
  if(page==='lock'){
   window=sheet('Accès au PC 0'+(index+1),'post','<div class="pcLocked">'+icon('post',72)+'<strong>PC 0'+(index+1)+'   ·   '+A.models[index]+'</strong>'+
    '<span>Un emplacement supplémentaire et Racing Squares.<br>Les autres logiciels s’achètent sur ce poste.</span>'+
    '<div>En poche  '+coins(balance())+'</div><div>'+btn('quit','Plus tard','soft')+
    btn('own','Acheter  '+coins(A.prices[index]),'main',balance()<A.prices[index])+'</div></div>','pcShort')
  }else if(page==='app')window=printer(p);
  else if(page==='items')window=itemsView();
  else if(page==='collect')window=reservations();
  else if(page==='bin')window=sheet('Corbeille','bin','<div class="pcEmpty">'+icon('bin',64)+'<strong>Corbeille vide</strong><span>« Même mes déchets prennent de la valeur. »<br>Alexandre</span>'+btn('back','Très bien','main')+'</div>','pcShort');
  else if(page==='help')window=sheet('Guide du propriétaire','post','<div class="pcHelp"><strong>Un objet par ordinateur</strong>'+
    '<p>Charles installe Inventaire au casino pour 50 pièces. Garde un objet, ouvre un logiciel et clique sur « Déposer un objet ».</p>'+
    '<p>Par heure, le PC produit 1 pièce et 1 % de la valeur de l’objet. La villa ajoute 36 % à ce total, puis le logiciel le multiplie.</p>'+
    '<p>La réserve s’arrête après 24 h. Encaisse ici pour la relancer. Les fractions restent sur le poste, même après un retrait.</p>'+
    '<p>Changer de logiciel ou retirer un objet conserve tout ce qui est déjà produit. Un objet déposé reste intact.</p>'+btn('current','Ouvrir mon logiciel','main')+'</div>');
  const start='<div class="pcStartMenu"><div>'+icon('post')+'Amber  ·  PC 0'+(index+1)+'</div>'+
   btn('current',icon(p.program,29)+'Programme actif')+btn('collect',icon('gold',29)+'Toutes les réserves')+btn('help',icon('post',29)+'Mode d’emploi')+
   btn('quit',icon('shut',29)+'Quitter le poste')+'</div>';
  const day='<div class="pcDate">'+new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+'</div>';
  const current=AmberJeux.item(p.item),q=A.reserve(index);
  const status='<aside class="pcStatus"><div><strong>PC 0'+(index+1)+' · '+A.models[index]+'</strong>'+coins(balance())+'</div>'+
   '<small>'+(current?current.name:'Aucun objet déposé')+'</small>'+
   '<div>'+btn('current',icon(p.program,28)+programs[p.program].name)+
   btn('collect',coins(q.amount),'pcPot')+'</div></aside>';
  mount('<canvas class="pcWall" width="464" height="271"></canvas>'+
   (p.owned?'<div class="pcDock">'+shortcut('collect','Poste de travail','post')+shortcuts+shortcut('bin','Corbeille','bin')+'</div>':'')+
   (p.owned&&!window?status:'')+window+
   '<div class="pcTask">'+btn('start',icon('start',29)+'Démarrer','pcStart',!p.owned)+
   (p.owned?btn('task',icon(p.program,22)+(page? (page==='app'?programs[program].name:'Bureau') :lastPage?'Restaurer':programs[p.program].name),'taskButton'):'')+
   '<span class="pcFill"></span>'+btn('help','Aide','taskHelp',!p.owned)+btn('date','--:--','pcTime')+btn('quit',icon('shut',26)+'Quitter','pcEnd')+'</div>'+
   (activeTray==='start'?start:activeTray==='date'?day:''))
 }
 function desktopClock(){
  const clock=new Date();set('.pcTime',clock.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}));
  const q=A.reserve(index);
  if($('#pcLeft')){
   if($('#pcNext')){
    set('.pcSpeed strong',pc().item===null?'1 objet par poste':speed(q.full?0:q.speed));
    set('#pcState',q.full?'Réserve pleine':pc().item===null?'En attente':'En cours');
    const sec=Math.ceil(q.next/1000);
    set('#pcNext',q.next?'Prochaine pièce dans '+floor(sec/60)+' min '+String(sec%60).padStart(2,'0')+' s':q.full?'Encaisse pour reprendre.':'')
   }
   set('#pcLeft',q.full?'Pleine · en pause':pc().item===null?'Poste en pause':time(q.remaining,true));
   $('#pcReserveSum').innerHTML=coins(q.amount);
   const take=$('[data-cmd="take"]');take.disabled=q.coins===0;
   take.textContent=q.coins?'Encaisser '+fmt(q.coins)+(q.coins===1?' pièce':' pièces'):'Encaisser';
   $('.pcMeter i').style.width=100*q.used/A.cap+'%';
  }
  if($('.pcPot'))$('.pcPot').innerHTML=coins(q.amount);
  if(page==='collect'){
   let n=0;
   A.data.pcs.forEach((p,i)=>{
    const a=A.reserve(i);n+=a.coins;
    if(!p.owned)return;
    const held=$('#pcHeld'+i);
    if(held)held.innerHTML=coins(a.amount);
    set('#pcSpeed'+i,speed(a.full?0:a.speed));
    $('#pcLoad'+i).style.width=100*a.used/A.cap+'%';
    set('#pcDuration'+i,a.full?'Pleine':p.item===null?'En pause':'Reste '+time(a.remaining))
   });
   const take=$('[data-cmd="all"]');
   if(take){take.innerHTML='Tout encaisser  '+coins(n);take.disabled=n===0}
  }
 }
 function paintProgram(){
  const canvas=$('.pcMovie');if(!canvas)return;
  S.run(canvas.getContext('2d'),program,animation,AmberJeux.item(pc().item)?.color,0,el);
 }
 function execute(cmd,value){
  activeTray='';
  if(['app','current','items','collect','help','bin'].includes(cmd)){lastPage='';moving=-1}
  switch(cmd){
   case 'move':moving=moving===value?-1:value;break;
   case 'send':proposeTransfer(value);return;
   case 'own':{
    const price=A.prices[index];
    prompt('Acheter ce PC ?',A.models[index]+'  ·  '+coins(price)+'<br>Racing Squares est fourni.','Acheter',()=>{
     if(A.buyPC(index)){page='';refresh();notice('Nouveau poste disponible !','pcBoot')}else fail()
    });return
   }
   case 'app':program=value;page='app';offset=null;animation=0;break;
   case 'current':program=pc().program;page='app';offset=null;break;
   case 'items':deskPage=0;page='items';break;
   case 'item':{
    const old=AmberJeux.item(pc().item),item=AmberJeux.item(value);
    const deposit=()=>{
     if(!A.equip(index,value))return fail();
     page='app';program=pc().program;refresh();notice(item.name+' en place  ·  '+speed(A.reserve(index).speed),'gardenInstall')
    };
    if(old)prompt('Changer d’objet ?',old.name+' retournera dans Inventaire.<br>'+item.name+' prendra sa place.<div class="pcForecast">'+(A.reserve(index).full?'Réserve pleine. Encaisse pour produire.':speed(A.reserve(index).speed)+' → <b>'+speed(A.rate(item.id,pc().program)/200)+'</b>')+'</div>','Échanger',deposit);
    else deposit();return
   }
   case 'unequip':
    if(A.equip(index,null))notice('Objet rendu à ton inventaire.','pcDrive');else fail();
    break;
   case 'run':{
    const prog=A.programs[program];
    const start=()=>{
     if(!A.run(index,program))return fail();
     refresh();notice(prog.name+' est actif.','pcBoot')
    };
    if(!pc().apps[program])prompt('Installer et activer ?',prog.name+'  ·  '+coins(prog.price)+'<br>Seulement sur le PC 0'+(index+1)+'.','Installer',start);
    else start();return
   }
   case 'all':case 'take':{
    const sum=A.collect(cmd==='all'?-1:index);if(sum)notice('+'+fmt(sum)+' pièces dans ta poche !','giftBell');else fail();break
   }
   case 'mini':if(page==='lock'){close();return}lastPage=page;page='';break;
   case 'task':
    if(page){lastPage=page;page=''}else if(lastPage)page=lastPage;else{program=pc().program;page='app'}
    break;
   case 'prev':deskPage=max(0,deskPage-1);break;
   case 'next':deskPage++;break;
   default:page=cmd;offset=null;break;
  }
  refresh()
 }
 const trend=s=>s>0?'Hausse':'Baisse';
 let clipping=null,sale=null,visibleSales=[],onlyOpen=false;
 const count=n=>fmt(n)+(n===1?' pièce':' pièces');
 const selling=()=>page==='sell'||page==='part';
 const available=()=>selling()?A.current(line)?.amount||0:balance();
 const qty=()=>page==='sell'?available():Number($('#mtAmount')?.value||0);
 let detail=false,draft='',lastFocus='';
 function pager(n,per){
  if(n<=per)return '';
  return '<nav class="mtPages">'+btn('prev','‹','',subpage<=0,'Page précédente')+' '+(subpage+1)+' / '+Math.ceil(n/per)+' '+btn('next','›','',subpage+1>=Math.ceil(n/per),'Page suivante')+'</nav>'
 }
 function quantity(){
  return '<div class="mtSize">'+btn('less','−','',false,'Moins une pièce')+
   '<input id="mtAmount" aria-label="Montant en pièces" autocomplete="off" inputmode="numeric" maxlength="16" value="'+draft+'">'+
   btn('more','+','',false,'Plus une pièce')+'</div><div class="mtPortions">'+[1,10,25,50,100].map(v=>btn('pct:'+v,v===1?'1 p.':v===100?'Tout':v+' %')).join('')+'</div>'
 }
 function listings(){
  const history=A.activity(index),opened=history.filter(p=>!p.why);
  if(!opened.length)onlyOpen=false;
  const mine=onlyOpen?opened:history;
  if(!mine.length)return '<div class="mtEmpty">'+AmberPresse.icon('positions',72)+'<b>Aucune opération</b><span>Retrouve ici tes achats et tes ventes pour cette action.</span>'+btn('order','Placer des pièces','main')+'</div>';
  subpage=min(subpage,floor((mine.length-1)/3));
  const price=A.market.price(index,A.tick()),rows=mine.slice(subpage*3,subpage*3+3);
  visibleSales=rows.filter(p=>p.unread);
  const filter=opened.length&&opened.length<history.length;
  const title=filter?'<div class="mtLine mtSwitch"><b>'+(onlyOpen?'En cours':'Achats / Ventes')+'</b>'+
   btn('filter',onlyOpen?'Tout afficher':'En cours ('+opened.length+')','soft')+'</div>':'<div class="mtHeading">Achats / Ventes</div>';
  return title+'<small>Choisis une ligne pour voir le détail.</small><div class="mtRows">'+
   rows.map(p=>{
    if(p.why){
     const n=p.pay-p.amount;
     return btn('receipt:'+A.data.log.indexOf(p),'<span>'+(A.reasons[p.why]||'Vente')+'</span><em class="'+val(n)+'">'+delta(n)+' p.</em>'+
      '<small>'+S.stamp(p.tick,true)+'</small><small>Reçu '+fmt(p.pay)+' p.</small><i></i>','mtPosition mtSold'+(p.unread?' fresh':''))
    }
    const v=A.value(p,price);
    return btn('position:'+p.id,'<span>Achat · '+trend(p.side)+'</span><em class="'+val(v.net)+'">'+delta(v.net)+' p.</em>'+
      '<small>'+count(p.amount)+' à '+S.price(p.entry)+'</small><small>'+((p.up||p.down)?'Auto. ':'')+S.pct(v.pct)+'</small><i></i>','mtPosition')
   }).join('')+'</div>'+pager(mine.length,3)
 }
 function archive(){
  if(clipping){
   const n=clipping,v=AmberPresse.review(A,n);
   return '<div class="mtLine">'+btn('returnNews','‹ Les titres','soft')+AmberPresse.tag(n,true)+'<small>'+S.stamp(n.tick,true)+'</small></div>'+
    '<div class="mtStory tone-'+AmberPresse.signal(n).tone+'">'+n.headline+'</div>'+
    '<canvas class="mtClipping" width="822" height="165" aria-label="Évolution du prix à la parution"></canvas>'+
    '<div class="paperPrice"><span>Avant la nouvelle<b>'+S.price(v.before)+'</b></span><span class="'+val(v.delta)+'">'+v.direction+'<b>'+S.pct(v.delta)+'</b></span><span>'+v.when+'<b>'+S.price(v.after)+'</b></span></div>'
  }
  const list=A.market.news(A.tick(),12,index);
  return '<div class="mtHeading">Dernières actualités</div><div class="mtArchive">'+list.slice(subpage*3,subpage*3+3).map(n=>
   btn('article:'+n.tick,AmberPresse.icon(index,42)+'<span><small>'+n.source+' · '+S.stamp(n.tick,true)+'</small><b class="tone-'+AmberPresse.signal(n).tone+'">'+n.headline+'</b></span>'+AmberPresse.tag(n)+'<i></i>','mtArticle')
  ).join('')+'</div>'+pager(list.length,3)
 }
 function receipt(){
  const p=sale,r=A.receipt(p);
  return '<div class="mtLine">'+btn('back','‹ Retour','soft')+'<b>Reçu de vente</b></div>'+
   '<div class="mtHeading '+val(r.net)+'">'+r.cause+'</div>'+
   '<div class="mtReceipt"><span>'+r.direction+'</span><b>'+S.stamp(p.tick,true)+'</b>'+
    '<span>Prix à l’achat</span><b>'+S.price(p.entry)+'</b><span>Prix à la vente</span><b>'+S.price(p.price)+'</b></div>'+
   '<div class="mtReceipt"><span>Mise</span><b>'+count(p.amount)+'</b><span>Reçu</span><b>'+count(p.pay)+'</b></div>'+
   '<div class="mtLine mtPayment">'+r.label+'<b class="'+val(r.net)+'">'+delta(r.net)+' p.</b></div>'
 }
 function trader(){
  if(sale)return receipt();
  if(page==='positions')return listings();
  if(page==='order'){
   const arrow=(direction,title)=>btn('side:'+direction,AmberPresse.icon(direction>0?'up':'down',42)+title+'<i></i>',direction>0?'mtUp':'mtDown',!balance());
   return '<div class="mtHeading">Que fera le prix ?</div><div class="mtSides">'+arrow(1,'Il va monter')+arrow(-1,'Il va baisser')+
    '</div><div class="mtHint">'+(balance()?'Tu gagnes si le prix suit ton choix.':'Il te faut au moins une pièce pour jouer.')+'</div>'
  }
  if(page==='sell'){
   const p=A.current(line),q=A.market.price(index,A.tick()),v=A.value(p,q);
   const alarm=p.up||p.down?'Vente auto. '+(p.up?'à +'+p.up+' % ':'')+(p.down?'à −'+p.down+' %':''):
    A.data.bourse?'Vente auto. dans l’appli Bourse.':'Dorothée installe Bourse pour 50 pièces.';
   return '<div class="mtLine">'+btn('back','‹ Retour','soft')+'<b>'+trend(p.side)+'</b></div>'+
    '<div class="mtReceipt"><span>Mise initiale</span><b>'+count(p.amount)+'</b><span>Gain ou perte</span><b class="'+val(v.net)+'">'+delta(v.net)+' p.</b></div>'+
    '<div class="mtLine mtPayment">Tu reçois '+coins(A.proceeds(p,q).pay)+'</div>'+
    btn('sellNow','Tout vendre','main')+btn('part','Vendre une partie','soft',p.amount<=1)+'<small class="mtHint">'+alarm+'</small>'
  }
  const part=page==='part';
  return '<div class="mtLine">'+btn('back','‹ Retour','soft')+'<b class="'+(part?'':val(side))+'">'+(part?'Vente partielle':'À la '+trend(side).toLowerCase())+'</b></div>'+
   '<label for="mtAmount">'+(part?'Quelle part de ta mise ?':'Combien de pièces ?')+'</label>'+quantity()+
   '<div class="mtLine mtPayment">'+(part?'Tu reçois':'Solde après achat')+'<span id="mtResult"></span></div>'+
   btn(part?'sellNow':'buy',part?'Vendre cette part':'Placer mes pièces','main')+
   '<small class="mtHint">'+(part?'Mise disponible · '+count(available()):'Tu gagnes si le prix '+(side===1?'monte.':'baisse.'))+'</small>'
 }
 function quote(){
  if(sale)return '<div class="mtQuote"><div><small>Cours à la vente</small><strong>'+S.price(sale.price)+'</strong></div>'+
   '<div><small>Vendu à</small><b>'+S.stamp(sale.tick)+'</b></div></div>'+
   '<canvas id="mtGraph" aria-label="Heure précédant la vente"></canvas><div class="mtHint">Pendant l’heure avant la vente</div>';
  const tools=detail?'<div class="mtTools">'+S.labels.map((v,i)=>btn('span:'+i,v,i===span?'chosen':'')).join('')+
   '<span class="pcFill"></span>'+btn('mode:0','Courbe',candle?'':'chosen')+btn('mode:1','Bougies',candle?'chosen':'')+'</div>':'';
  return '<div class="mtQuote"><div><small>Prix actuel</small><strong id="mtPrice"></strong></div>'+
   '<div><small>Sur '+S.labels[span]+'</small><b id="mtDiff"></b></div>'+
   (detail?btn('details','‹ Retour','soft'):'')+'</div>'+tools+
   '<canvas id="mtGraph" aria-label="Évolution du prix"></canvas>'+
   (detail?'<div class="mtLegend"><span id="mtGuide"></span><span id="mtRange"></span><span id="mtCountdown"></span></div>':
    btn('details','Détails de la courbe <i></i>','mtMagnify'))
 }
 function terminal(auto=false){
  if(selling()&&!A.current(line)){
   onlyOpen=false;subpage=0;page='positions';detail=false;draft='';
   notice('Ce placement a été vendu automatiquement.','trade')
  }
  const s=stock(),tab=selling()||sale?'positions':page==='amount'?'order':page;
  const tabs=[['order','Placer'],['positions','Achats / Ventes'],['news','Actualités']];
  visibleSales=[];
  const unread=A.unread(index);
  const body='<div class="mtHead"><canvas width="464" height="42" data-press="sky"></canvas><div class="mtStamp">'+AmberPresse.icon(index,44)+'</div>'+
   '<b>'+s.name+'</b>'+coins(balance())+btn('quit','Quitter','mtQuit')+'</div>'+
   '<div class="mtMain'+(auto?'':' mtEnter')+'">'+
   (detail?'<div class="mtSheet mtDetail">'+quote()+'</div>':
    page==='news'?'<div class="mtSheet mtWide'+(clipping?' mtReading':'')+'">'+archive()+'</div>':
    '<div class="mtSheet mtLeft">'+quote()+'</div><div class="mtSheet mtBody mt-'+page+'">'+trader()+'</div>')+'</div>'+
   '<nav class="mtTabs">'+tabs.map(([cmd,name])=>btn(cmd,AmberPresse.icon(cmd,32)+name+(cmd==='positions'&&unread?'<b class="mtUnread">'+unread+'</b>':''),tab===cmd?'chosen':'')).join('')+'</nav>';
  mount(body,auto);
  if(visibleSales.length&&A.read(visibleSales)){
   lastSync=A.data;
   const pending=A.unread(index),dot=$('.mtUnread');
   if(dot){if(pending)dot.textContent=pending;else dot.remove()}
  }
  if(!auto&&!detail&&page==='amount'&&lastFocus==='keyboard')$('#mtAmount').select()
 }
 function countdown(stamp=floor(A.time()/1000)){
  const seconds=A.market.step/1000;
  set('#mtCountdown','Mise à jour dans '+(seconds-stamp%seconds)+' s')
 }
 function updatePrice(){
  if(clipping&&$('.mtClipping')){
   const c=$('.mtClipping'),{end,before}=AmberPresse.review(A,clipping);
   const tall=root.dataset.tall==='true';
   c.width=tall?448:822;c.height=tall?305:165;
   S.graph(c.getContext('2d'),index,{end,event:clipping.tick,duration:45*A.market.minute,paper:true,simple:true,compare:before});return
  }
  const e=$('#mtGraph');if(!e)return;
  const tall=root.dataset.tall==='true';
  const w=detail?(tall?440:842):448,h=detail?(tall?390:209):(tall?156:211);
  if(e.width!==w)e.width=w;
  if(e.height!==h)e.height=h;
  if(sale){
   S.graph(e.getContext('2d'),index,{span:1,end:sale.tick,entry:sale.entry,hover,paper:true,simple:true,events:false});return
  }
  const p=selling()?A.current(line):null;
  const info=S.graph(e.getContext('2d'),index,{span,candle,hover,entry:p?.entry,side:p?.side,simple:!detail,events:false});
  set('#mtPrice',S.price(info.p));set('#mtDiff',S.pct(info.pct));$('#mtDiff').className=val(info.pct);
  if(detail){
   set('#mtGuide',p?'Achat à '+S.price(p.entry)+' · '+trend(p.side):'Départ  '+S.price(info.q));
   set('#mtRange','Bas  '+S.price(min(...info.rows.map(r=>r.low)))+'    Haut  '+S.price(max(...info.rows.map(r=>r.high))));
   countdown()
  }
  amountChange()
 }
 function amountChange(){
  const field=$('#mtAmount');if(!field)return;
  draft=field.value;
  const amount=qty(),ok=Number.isSafeInteger(amount)&&amount>0&&amount<=available();
  const sell=selling(),p=sell&&A.current(line);
  const target=$(sell?'[data-cmd="sellNow"]':'[data-cmd="buy"]');target.disabled=!ok;
  const receive=p?A.proceeds(p,A.market.price(p.i,A.tick()),amount).pay:balance()-amount;
  set('#mtResult',ok?count(receive):!amount?'Choisis un montant':'Montant trop élevé');
  $('#mtResult').className=ok?'':'minus'
 }
 function tradeBack(){
  root.style.setProperty('--offset','-54px');
  if(sale){sale=null;page='positions'}
  else if(clipping)clipping=null;
  else if(detail)detail=false;
  else if(page==='part')page='sell';
  else if(page==='sell')page='positions';
  else if(page!=='order'){page='order';subpage=0}
  else return close();
  hover=-1;refresh();audio.fx('back')
 }
 function confirmTrade(sell){
  const amount=qty(),p=sell&&A.current(line),t=A.tick();
  if(!Number.isSafeInteger(amount)||amount<=0||amount>available()||sell&&!p)return;
  // Afficher le même cours que celui qui servira à la transaction.
  if(t!==lastTick){terminal(true);notice('Le prix vient de changer. Vérifie le montant.');return}
  const course=A.market.price(index,t);
  const title=sell?'Confirmer la vente ?':'Placer '+count(amount)+' ?';
  const review=sell?'Tu reçois '+count(A.proceeds(p,course,amount).pay)+'.<small>Les fractions sont gardées pour tes prochaines ventes.</small>':
   'Tu gagnes si le prix '+(side>0?'monte.':'baisse.')+'<small>Tu peux perdre jusqu’à '+count(amount)+'. À zéro, la vente est automatique.</small>';
  prompt(title,'<b>'+stock().name+' · '+S.price(course)+'</b>'+review,sell?'Vendre':'Confirmer',()=>{
   if(A.data!==lastSync||course!==A.market.price(index,A.tick())){
    terminal(true);
    if(!sell||A.current(line)){
     confirmTrade(sell);notice('Nouveau cours · vérifie le prix avant de confirmer.')
    }
    return
   }
   const result=sell?A.sell(line,amount):A.buy(index,side,amount);
   if(!result){fail();refresh();return}
   onlyOpen=false;page='positions';subpage=0;line=0;hover=-1;draft='';
   refresh();notice(sell?'Vente effectuée · '+count(result[0].pay):count(amount)+' à la '+trend(side).toLowerCase(),'trade')
  })
 }
 function trade(cmd,v){
  const rank={order:0,positions:1,news:2};
  const from=detail||clipping||sale||selling()||page==='amount'?1:rank[page];
  const backwards=cmd==='prev'||cmd==='returnNews'||rank[cmd]<from;
  root.style.setProperty('--offset',backwards?'-60px':'60px');
  hover=-1;
  if(cmd==='filter'){onlyOpen=!onlyOpen;subpage=0;refresh();return}
  if(cmd==='positions')onlyOpen=false;
  if(cmd==='receipt'){
   const item=lastSync.log[v];
   if(!item||item.i!==index)return;
   sale=item;page='receipt';refresh();return
  }
  if(cmd==='article'||cmd==='returnNews'){
   clipping=cmd==='article'?A.market.news(v,1,index)[0]:null;refresh();return
  }
  if(cmd==='details'){detail=!detail;refresh();return}
  if(cmd==='mode'||cmd==='span'){
   if(cmd==='span')span=v;else candle=!!v;
   terminal(true);$('[data-cmd="'+cmd+':'+v+'"]')?.focus({preventScroll:true});return
  }
  if(cmd==='side'){
   side=v;page='amount';draft=String(min(balance(),10));refresh();return
  }
  if(['less','more','pct'].includes(cmd)){
   const n=cmd==='pct'?(v===1?1:max(1,floor(available()*v/100))):qty()+(cmd==='more'?1:-1);
   $('#mtAmount').value=min(available(),max(1,n));amountChange();return
  }
  if(cmd==='buy'||cmd==='sellNow')return confirmTrade(cmd==='sellNow');
  if(cmd==='position'){line=v;page='sell'}
  else if(cmd==='part'){page='part';draft=String(max(1,floor(available()/2)))}
  else if(cmd==='prev'||cmd==='next')subpage=max(0,subpage+(cmd==='next'?1:-1));
  else{clipping=sale=null;page=cmd;detail=false;subpage=0;draft='';line=0}
  refresh()
 }
 function pointerAction(button){
  if(closing||button.disabled||root.hidden)return;
  const [cmd,arg]=button.dataset.cmd.split(':'),v=+arg;
  if(confirm){
   if(cmd!=='yes'){audio.fx('back');back();return}
   const fn=confirm;cancel();fn();return
  }
  if(cmd==='quit'){close();return}
  if(cmd==='back'){back();return}
  audio.fx('tap');
  if(market){trade(cmd,v);return}
  if(cmd==='start'||cmd==='date'){activeTray=activeTray===cmd?'':cmd;refresh();return}
  if(page&&page!=='lock'&&(cmd==='task'||cmd==='mini'))return dismiss($('.pcWindow'),()=>execute(cmd,v),true);
  execute(cmd,v)
 }
 el.addEventListener('click',e=>{
  if(closing)return;
  lastFocus='pointer';
  const button=e.target.closest('[data-cmd]');
  if(button&&!button.disabled)pointerAction(button);
  else if(activeTray&&!confirm){activeTray='';refresh()}
 });
 el.addEventListener('input',e=>{
  if(e.target.id!=='mtAmount')return;
  e.target.value=e.target.value.replace(/[^0-9]/g,'').slice(0,16);amountChange()
 });
 el.addEventListener('pointerdown',e=>{
  if(closing||e.button||confirm||!e.target.closest('.pcTitle')||e.target.closest('button'))return;
  const win=$('.pcWindow');drag={x:e.clientX,y:e.clientY,a:win.offsetLeft,b:win.offsetTop};
  el.setPointerCapture(e.pointerId)
 });
 el.addEventListener('pointermove',e=>{
  if(drag){
   const m=$('.pcWindow');
   offset={x:min(928-m.offsetWidth,max(0,drag.a+round((e.clientX-drag.x)/scale))),y:min(542-m.offsetHeight,max(0,drag.b+round((e.clientY-drag.y)/scale)))};
   m.style.left=offset.x+'px';m.style.top=offset.y+'px'
  }else if(market&&e.target.id==='mtGraph'&&!confirm){
   const b=e.target.getBoundingClientRect();hover=(e.clientX-b.left)/b.width;updatePrice()
  }else if(hover>=0){hover=-1;updatePrice()}
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(evt,()=>drag=null);
 function key(e,k){
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  lastFocus='keyboard';
  const field=document.activeElement?.id==='mtAmount';
  if(field&&!['Enter','NumpadEnter','Escape','Tab','ArrowUp','ArrowDown'].includes(k))return;
  e.preventDefault();if(closing)return;
  if(e.repeat&&!k.startsWith('Arrow'))return;
  if(k==='Escape'||k==='Backspace'){back();return}
  const scope=confirm?$('.pcShade'):$('.pcStartMenu')||$('.pcWindow')||el;
  const controls=market&&!confirm?[...all('.mtBody button:enabled,.mtBody input,.mtWide button:enabled,.mtDetail button:enabled'),...all('.mtLeft button,.mtTabs button,.mtQuit')]:[...scope.querySelectorAll('button:not(:disabled),input')];
  if(['Enter','Space','NumpadEnter'].includes(k)){
   const target=field?$(selling()?'[data-cmd="sellNow"]':'[data-cmd="buy"]'):controls.includes(document.activeElement)?document.activeElement:controls[0];
   if(target?.dataset.cmd)pointerAction(target);return
  }
  if(field&&k.startsWith('Arrow')){trade(k==='ArrowUp'?'more':'less');return}
  if(k==='Tab'||k.startsWith('Arrow')){
   const i=controls.indexOf(document.activeElement),d=k==='ArrowLeft'||k==='ArrowUp'||e.shiftKey?-1:1;
   controls[i<0?0:(i+d+controls.length)%controls.length]?.focus({preventScroll:true})
  }
 }
 function pulse(before){
  const label=$('#mtPrice'),diff=A.market.price(index,lastTick)-before;
  if(!diff||!label?.animate)return;
  label.animate([{transform:'translateY('+(diff>0?5:-5)+'px) scale(.92)'},
    {transform:'translateY('+(diff>0?-2:2)+'px) scale(1.055)',color:diff>0?'#087651':'#b92849',offset:.48},
    {transform:'none'}],{duration:332,easing:'ease-out'})
 }
 function tick(dt,t){
  const prev=floor(age*25);age+=dt;
  if(!note.hidden&&(from-=dt)<=0)note.hidden=true;
  const stamp=floor(A.time()/1000);
  if(!market){
   if(clock!==stamp){clock=stamp;desktopClock()}
   animation+=dt;
   if(floor(age*25)!==prev)paintProgram();
  }else{
   if(clock!==stamp){
    clock=stamp;if(detail)countdown(stamp)
   }
   if(!closing&&!confirm&&(lastTick!==A.tick()||lastSync!==A.data)){
    const before=A.market.price(index,lastTick);
    // Garder le vrai champ de saisie et la sélection pendant les cotations.
    if(lastSync===A.data&&(page==='order'||page==='amount'||page==='part'||detail)){
     lastTick=A.tick();updatePrice();pulse(before);return
    }
    const old=$('#mtAmount'),focus=old&&document.activeElement===old,start=old?.selectionStart,end=old?.selectionEnd;
    const focused=document.activeElement?.dataset?.cmd;
    terminal(true);pulse(before);
    if(focused)all('[data-cmd]').find(v=>v.dataset.cmd===focused)?.focus({preventScroll:true});
    if(focus&&$('#mtAmount')){$('#mtAmount').focus({preventScroll:true});$('#mtAmount').setSelectionRange(start,end)}
   }
  }
 }
 return {open,tick,key};
}
