'use strict';
// Blasons de 20 pixels. Les silhouettes restent distinctes sans leurs couleurs.
function AmberInsigne(canvas,i){
 const c=canvas.getContext('2d'),colors=[['#095188','#158ac6','#57e4ff','#eaffff'],['#492974','#9542c3','#eb86ff','#fff1ff'],['#a62d31','#ea5930','#ffb438','#fff685']][i];
 const dot=(x,y,n,w=1,h=1)=>{c.fillStyle=colors[n];c.fillRect(x,y,w,h)};
 const line=(x,y,X,Y,n,w=1)=>{const d=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let j=0;j<=d;j++)dot(Math.round(x+(X-x)*j/d),Math.round(y+(Y-y)*j/d),n,w,w)};
 const star=(x,y,n)=>{dot(x-1,y,n,3);dot(x,y-1,n,1,3)};
 dot(0,0,0,20,20);
 for(let j=0;j<20;j++)dot(j,0,1,1,Math.max(1,8-Math.floor(j*.5)));
 if(i===0){
  for(let j=0;j<5;j++)line(2+j,11+j,12+j,1+j,j%2?1:2,2);
  for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){
   const k=x*x+y*y;if(k<=41)dot(x+7,y+12,k<=11?3:k<28?2:1)
  }
  line(7,11,14,4,3);star(4,2,2);star(16,14,2);dot(12,18,3);
 }else if(i===1){
  for(let y=1;y<19;y++){
   const w=Math.min(y,19-y,7);dot(10-w,y,2,2*w);dot(10-w+1,y,1,Math.max(1,w-1));
  }
  line(10,2,7,9,3,2);line(7,9,12,9,0,2);line(12,9,9,17,0,2);line(12,11,10,15,3);
  star(16,3,3);star(3,14,3);dot(2,7,3)
 }else{
  for(const [x,y,Y] of [[4,7,14],[7,2,14],[11,4,16],[15,7,14]])for(let j=y;j<=Y;j++)dot(x-(j-y)%2,j,1,3);
  for(let y=6;y<19;y++){const r=Math.min(y-3,6,19-y+1);dot(10-r,y,y<10?2:1,2*r)}
  for(const [x,y] of [[5,10],[8,8],[11,8],[14,9]]){dot(x,y,2,2,4);dot(x,y,3,2)}
  dot(6,14,2,9,2);dot(6,14,3,5);dot(7,16,2,6);star(16,4,3)
 }
}
// Fermoir d'orfèvre, ombre de l'anse, cuivre brossé et serrure émaillée.
function AmberFermoir(canvas,i){
 const c=canvas.getContext('2d');
 const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)};
 const outline='#120d26',shade='#592b3a',brass='#a85434',copper='#d47d37',amber='#ffbd48',edge='#fff4ae';
 const jewel=i===1?'#e69cff':'#ff7162';
 for(let j=0;j<20;j++){
  const y=Math.abs(j-10);
  rect(0,j,20,1,y<6?'#39254c':'#251932');
  for(let k=0;k<20;k++)if((j+k)%6===1)rect(k,j,1,1,'#56365a')
 }
 for(const [x,y,w,h,color] of [[5,5,10,7,outline],[6,3,8,6,outline],[7,2,6,4,outline],[7,4,6,4,brass],[6,5,8,5,copper],[7,7,6,4,outline],[8,5,4,4,outline],[7,3,6,2,amber],[8,3,4,1,edge],[6,5,1,4,edge],[12,4,1,2,edge],[3,10,14,7,outline],[4,9,12,9,outline],[6,17,8,2,outline],[4,10,12,6,brass],[5,11,10,6,copper],[7,16,6,2,shade],[4,11,1,5,amber],[5,10,10,1,edge],[14,11,1,5,amber],[5,15,9,1,amber],[6,16,8,1,brass]])rect(x,y,w,h,color);
 const gem=(x,y,r,p)=>{for(let j=-r;j<=r;j++){const w=r-Math.abs(j);rect(x-w,y+j,2*w+1,1,p)}};
 gem(9,13,5,shade);gem(9,13,4,amber);gem(9,13,3,brass);gem(9,13,2,jewel);
 rect(8,12,3,2,outline);rect(9,14,1,2,outline);
 rect(5,11,1,1,edge);rect(13,11,1,1,edge);rect(8,10,2,1,edge);
 rect(15,4,3,1,jewel);rect(16,3,1,3,jewel);rect(16,4,1,1,'#fff');rect(3,6,1,1,edge)
}
function AmberServiceHUD(T,sim,camera,audio){
 const {f,b}=sim,{min,max,sin,PI}=Math;
 const hud=document.createElement('div'),target=new T.Vector3(),el=s=>hud.querySelector(s);
 const topPoint=new T.Vector3(),hairline=[
  [0,.738,.356],[0,.681,-.418],[0,.596,.577],[-.512,.641,.386],[.512,.641,.386],
  [-.579,.43,-.361],[.579,.43,-.361],[-.47,.16,.532],[.47,.16,.532]
 ];
 hud.id='duelHUD';hud.className='cosmic';hud.style.setProperty('--enamel','#ffce72');
 const heart='<i class="lifeGem"><i></i></i>';
 hud.innerHTML='<div class="scopeShade"></div><div class="nameplate"><div class="titreBoss"><i>✦</i><strong>Alain Ducasse</strong><span></span></div>'+
  '<div class="verre"><div class="perte"></div><div class="sang"></div><div class="eclat"></div></div><div class="chefShield"></div><div class="castName"></div></div>'+
  '<div class="playerLife">'+heart.repeat(3)+'<small></small></div><div class="cosHint"></div>'+
  '<div class="spellMenu">'+AmberSorts.map((o,i)=>'<button class="spell" aria-label="'+o.name+'" style="--magic:'+o.css+'"><canvas width="20" height="20"></canvas><i></i><strong></strong><kbd>'+(i+1)+'</kbd><span>✦</span></button>').join('')+
  '<div class="chargeLine"><i></i></div></div><div class="flightMeter"><span></span><i></i></div>'+
  '<div class="cinFrame"></div><div class="titleDuel"><strong></strong><small></small></div>'+
  '<div class="chefVoice"></div><div class="aimChef"></div><div class="aimArrow"></div><div class="arrowText"></div>';
 hud.hidden=true;document.body.append(hud);
 const bar=el('.nameplate'),bossName=el('.titreBoss strong'),phase=el('.titreBoss span'),hp=el('.sang'),lag=el('.perte'),announcement=el('.castName'),aura=el('.chefShield'),
  speech=el('.chefVoice'),frame=el('.cinFrame'),cover=el('.titleDuel'),hint=el('.cosHint'),vignette=el('.scopeShade'),
  health=el('.playerLife'),lives=[...hud.querySelectorAll('.lifeGem')],healthCaption=el('.playerLife small'),
  reticle=el('.aimChef'),pointer=el('.aimArrow'),arrowText=el('.arrowText'),deck=el('.spellMenu'),charge=el('.chargeLine i'),power=el('.flightMeter'),meter=el('.flightMeter i');
 cover.hidden=true;
 const buttons=Array.from(hud.querySelectorAll('.spell'),(btn,i)=>{
  AmberInsigne(btn.firstChild,i);
   if(i){const clasp=document.createElement('canvas');clasp.width=clasp.height=20;clasp.className='clasp';AmberFermoir(clasp,i);btn.firstChild.after(clasp)}
  btn.onpointerdown=e=>{
   e.preventDefault();e.stopPropagation();btn.setPointerCapture(e.pointerId);sim.press(i)
  };
  btn.onpointerup=e=>{e.preventDefault();sim.release(i)};
  btn.onpointercancel=()=>sim.interrupt();
  btn.oncontextmenu=e=>e.preventDefault();
  return {btn,timer:btn.querySelector('i'),label:btn.querySelector('strong')}
 });
 const tags=sim.terrain.tablets.map(()=>{
  const e=document.createElement('div');e.className='tabletHP';e.innerHTML='<i></i>';hud.append(e);return e
 });
 const numbers=Array.from({length:6},()=>{
  const e=document.createElement('span');e.className='cosValue';e.hidden=true;hud.append(e);return {e,life:0}
 });
 let index=0,stamp='',msg='',msgTime=0,phrase='',remaining=0,typed=0,slowHP=1,delayed=0,wasHint='',lastShield='';
 const animate=(e,frames,duration)=>e.animate?.(frames,{duration,easing:'cubic-bezier(.23,.66,.28,1)'});
 const pop=e=>animate(e,[{scale:'.68'},{scale:'1.135'},{scale:'1'}],366);
 const txt=(el,n)=>{if(el.textContent!==n)el.textContent=n};
 const titles={
  pipe:['GARDIEN VI','Alain Ducasse','Le Dernier Service'],
  lift:['SORT  1','Comète','Maintiens 1 puis relâche pour tirer'],
  ring:['SORT  2','Traversée','Saute vers l’or puis appuie sur 2'],
  join:['SORT  3','Poing solaire','Approche-toi  •  3 pour frapper en 0,5 s'],
  flee:['ACTE IV','La fuite','Monte à bord avec E'],
  launch:['EN ORBITE','Poursuite','ZQSD  •  Clic gauche pour tirer'],
  win:['LE DERNIER SERVICE','Victoire !','Coffre cosmique'],
  lose:['LE DERNIER SERVICE','Défaite','Retour au refuge  ·  Cosmique']
 };
 const attacks={press:'Sceau du chef',roller:'Rouleau  •  Saute !',rain:'Pluie de cacao',eyes:'Regard brûlant',cut:'Découpe',spikes:'Carrés noirs',spiral:'Éclats tournoyants',wave:'Faille terrestre',pulse:'Onde de choc',toss:'Salve pralinée'};
 function notify(k,v){
  if(k==='say'){
   phrase=AmberDialogues.Gardiens.ducasse[v]||'Plaît-il ?';typed=0;remaining=1.638+phrase.length*.046;
   txt(speech,'');pop(speech)
  }else if(k==='damage'){
   const n=numbers[index++%numbers.length];n.life=.816;n.pos=v;n.e.hidden=false;
   txt(n.e,String(v.value));n.e.style.color=v.power>.91?'#ffde70':AmberSorts[v.type].css;pop(n.e);delayed=.327
  }else if(k==='evade'){
   animate(health,[{scale:'1',filter:'brightness(1)'},{scale:'1.1',filter:'brightness(1.7)'},{scale:'1',filter:'brightness(1)'}],351)
  }else if(k==='locked'){
   animate(buttons[v].btn,[{translate:'0'},{translate:'-4px'},{translate:'4px'},{translate:'0'}],233)
  }else if(k==='ready'){
   animate(buttons[v].btn.lastChild,[{scale:'.22',rotate:'-55deg'},{scale:'1.38',rotate:'15deg'},{scale:'0',rotate:'80deg'}],512)
  }else if(k==='cast'||k==='select'){
   animate(buttons[v].btn,[{translate:'0 4px',filter:'brightness(1.7)'},{translate:'0 0',filter:'brightness(1)'}],274)
  }else if(k==='hint'){msg=v;msgTime=2.519}
  else if(k==='renvoi'){msgTime=0}
  else if(k==='enter'||k==='film'){msgTime=remaining=0;for(const n of numbers)n.life=0}
 }
 function point(x,y,z){target.set(x,y,z).project(camera);return target.z<1&&target.z>0&&Math.abs(target.x)<.96&&Math.abs(target.y)<.96}
 function locate(el,offset=0){
  el.style.left=50+target.x*50+'%';el.style.top=(50-target.y*50+offset)+'%'
 }
 function title(){
  const m=f.movie;
  const name=titles[m]&&f.u>(m==='pipe'?.287:m==='win'||m==='lose'?.512:f.duration-2.17)?m:'';
  if(name===stamp)return;
  stamp=name;cover.hidden=!name;cover.dataset.scene=name;
  if(!name)return;
  let [top,main,line]=titles[name];
  if(name==='win'&&f.time>0){
   const chrono=AmberTempsDuel(Math.max(1,Math.round(f.time*10)));
   line=(f.record?'Record personnel':line)+'  •  '+chrono
  }
  txt(cover.children[0],main);txt(cover.children[1],['lift','ring','join'].includes(name)?top+'  •  '+line:line);
  cover.style.setProperty('--enamel',name==='lose'?'#ff8b93':AmberSorts[['lift','ring','join'].indexOf(m)]?.css||'#ffd386');
  animate(cover,[{transform:'translate(-50%,140%) scale(.71)'},{transform:'translate(-50%,-6%) scale(1.04)'},{transform:'translate(-50%,0)'}],533)
 }
 function update(dt,p,chef){
  if(hud.hidden)hud.hidden=false;
  const m=f.movie,flying=f.stage==='flight',combat=!m&&f.phase>0&&f.phase<4,action=combat||flying&&!m;
  if(hud.dataset.phase!==(m?'cin':'play'))hud.dataset.phase=m?'cin':'play';
  frame.classList.toggle('show',!!m);title();
  bar.hidden=!action;health.hidden=!action;deck.hidden=!combat;power.hidden=!flying||!!m;
  const pulse=m?Math.max(0,f.hurt-f.u):f.hurt;
  vignette.style.boxShadow=pulse>0?'inset 0 0 '+Math.round(32*pulse)+'vmin #f01b43':'none';
  msgTime-=dt;remaining-=dt;
  const active=f.stage==='circle'&&f.tablets.some(n=>n>0);
  if(action){
   const ratio=flying?1-f.chase:f.hp/b.hp;delayed-=dt;
   if(delayed<0)slowHP+=(ratio-slowHP)*(1-Math.exp(-7*dt));
   txt(bossName,flying?'Distance':b.name);
   txt(phase,flying?Math.max(0,Math.ceil(1800*(1-f.chase)))+' m':['','I','II','III'][f.phase]);
   hp.style.transform='scaleX('+ratio+')';lag.style.transform='scaleX('+slowHP+')';
   hp.classList.toggle('flight',flying);
   const count=f.life;
   health.classList.toggle('low',count===1);health.classList.toggle('ship',flying);
   health.setAttribute('aria-label',(flying?'Blindage ':'Vie ')+count+' sur 3');
   lives.forEach((v,i)=>v.classList.toggle('spent',i>=count));txt(healthCaption,flying?'Blindage':'');
   const pat=f.counter>.036?'✦  RENVOI  ✦':f.shieldBreak>.1?'GARDE BRISÉE':f.guard?'◆  BOUCLIER  ◆':active?f.tablets.map(n=>n>0?'◆':'◇').join(' '):'';
   if(pat!==lastShield){lastShield=pat;txt(aura,pat);aura.classList.toggle('counter',f.counter>0||f.shieldBreak>0);pop(aura)}
   // L’aide au pilotage reste sous la distance, hors de la trajectoire.
   const pilot=msgTime>0?msg:f.age<4.96?'ZQSD  •  Maj pour esquiver  •  Maintiens le clic pour charger':'';
   const name=flying?pilot:combat&&f.action<1.416&&f.attack&&remaining<0?attacks[f.attack]:'';
   if(announcement.textContent!==name){txt(announcement,name||'');if(name)pop(announcement)}
  }
  let guide=msgTime>0&&!flying?msg:'';
  if(!guide&&!m){
   if(!f.phase&&f.age>1.196)guide='Approche-toi d’Alain';
   else if(f.stage==='launch')guide=sim.canBoard(p)?'':'Rejoins la fusée';
   else if(f.head)guide='2 pour bondir  •  Ctrl au-dessus du crâne';
   else if(f.guard)guide='Clic gauche ou E  •  Renvoie une praline';
   else if(active&&(f.jumpTo||f.age<6.68))guide=f.jumpTo?'2  •  Traverse la tablette !':'Saute vers une tablette  •  Puis 2';
   else if(combat&&f.age<5.63)guide=f.phase===1?'1  •  Comète       Clic ou E  •  Poing':f.phase===3&&!f.cds[2]?'2 puis 3  •  Poing solaire':'';
  }
  if(active&&f.jumpTo&&f.selected===1&&!f.cds[1]&&!f.blink)guide='2  •  Traverse la tablette !';
  const press=combat&&f.phase===3&&f.hazards.find(o=>o.kind==='press'&&o.age<0&&!o.broken);
  if(press){
   const counter=!f.cds[2]&&Math.hypot(p.x-press.x,p.z-press.z)<press.r+.68&&Math.hypot(p.x-f.x,p.z-f.z)<=AmberSorts[2].range;
   guide=f.solar?'Poing solaire':counter&&press.age> -1.05&&press.age< -.505?'3  •  Contre maintenant !':'Écarte-toi du sceau !'
  }else if(f.solar&&combat){
   const ready=Math.hypot(p.x-f.x,p.z-f.z)<=AmberSorts[2].range;
   guide=ready?'Poing solaire':'Hors de portée'
  }
  if(combat&&f.caution>.024&&!f.counter&&f.phase===1)guide='E  •  Maintenant !';
  if(combat&&(f.counter||f.shots.some(s=>s.returned)))guide='';
  if(m)guide='';
  if(f.blink||f.returning||f.capture>.064||p.ground< -6&&p.y<-.32)guide='';
  if(guide!==wasHint){wasHint=guide;txt(hint,guide);if(guide&&f.caution<=0)pop(hint)}
  hint.classList.toggle('high',combat||flying);hint.classList.toggle('counter',combat&&f.caution>.024&&!f.counter);
  if(combat){
   const j=f.selected;
   for(const [i,{btn,timer,label}] of buttons.entries()){
    const arming=i===2&&f.solar>0,n=arming?f.solar:f.cds[i],cd=arming?AmberSorts[i].charge:AmberSorts[i].cd;
    btn.classList.toggle('primed',arming);
    if(i<f.phase&&btn.classList.contains('sealed'))pop(btn);
    btn.classList.toggle('sealed',i>=f.phase);btn.classList.toggle('current',j===i);
    btn.setAttribute('aria-pressed',j===i?'true':'false');
    timer.hidden=!n;
    if(n)timer.style.setProperty('--elapsed',((1-n/cd)*360).toFixed(2)+'deg');
    txt(label,n?(n>=1?Math.ceil(n)+'':(Math.ceil(n*10-1e-6)/10).toFixed(1).replace('.',',')):'')
   }
   charge.parentElement.style.color=AmberSorts[j].css;
   charge.style.transform='scaleX('+f.charge+')';
  }
  if(flying){meter.style.transform='scaleX('+f.charge+')';power.classList.toggle('full',f.charge>=.91);txt(power.firstElementChild,f.charge>=.91?'PERFORANT':'LASER')}
  tags.forEach((el,i)=>{
   const a=sim.terrain.tablets[i];
   el.hidden=!active||!combat||!!f.blink||!f.tablets[i]||!point(a.x,a.h+3.716,a.z);
   if(!el.hidden&&Math.hypot(p.x-a.x,p.z-a.z)>17.34&&f.tgt?.i!==i)el.hidden=true;
   if(!el.hidden){
    locate(el);
    const marked=f.jumpTo===a&&!f.blink,inside=Math.hypot(p.x-a.x,p.z-a.z);
    el.classList.toggle('ready',marked);
    txt(el.firstChild,marked?'2':f.tablets[i]<90?Math.ceil(f.tablets[i]*100/90)+' %':Math.ceil(inside)+' m')
   }
  });
  const goal=f.tgt;
  pointer.hidden=arrowText.hidden=reticle.hidden=true;
  if(combat&&goal&&f.capture<.41){
   const ok=point(goal.x,goal.y,goal.z);
   if(ok&&f.focus&&!f.head&&f.selected!==1){
    const reach=AmberSorts[f.selected].range,out=goal.d>reach;
    const color=out?'#ff8b76':goal.i<0?AmberSorts[f.selected].css:'#ffce53';
    reticle.hidden=false;locate(reticle);reticle.style.color=color;
    if(out&&target.y>-.6){
     arrowText.hidden=false;locate(arrowText);arrowText.style.color=color;
     txt(arrowText,'Encore '+Math.ceil(goal.d-reach)+' m')
    }
   }
   if(!ok&&(goal.i>=0||goal.d>7.5)){
    let a=Math.atan2(-target.y,target.x)+(target.z>1?PI:0);
    if(target.z>1&&absSafe(target.x)<.5)a=PI/2;
    pointer.hidden=false;pointer.style.left=50+43*Math.cos(a)+'%';pointer.style.top=49+32*sin(a)+'%';
    pointer.style.rotate=a+'rad';pointer.style.color=goal.i>=0?'#ffdf67':'#ff92d2'
   }
  }
  if(remaining>0&&chef.root.visible&&(m!=='turbo'||f.u>=6.28&&f.u<7.611)){
   chef.browPoint.getWorldPosition(target);
   const framed=point(target.x,target.y+.313,target.z);
   // En contre-plongée le front peut se projeter au-dessus du sommet
   // du crâne. Conserver l'axe du crâne, élever seulement la pointe.
   if(framed)for(const xyz of hairline){
    topPoint.fromArray(xyz).applyMatrix4(chef.head.matrixWorld).project(camera);
    if(topPoint.z>0&&topPoint.z<1)target.y=max(target.y,topPoint.y)
   }
   speech.hidden=!framed||target.y>.816||
    !m&&(target.y>.735||target.y<-.448||f.head&&p.y>4.57&&Math.hypot(p.x-f.x,p.z-f.z)<3.15);
   if(!speech.hidden){
    // La pointe de la bulle suit l'axe du crâne, y compris au roulis.
    // Replier le texte au bord de la vue sans déplacer son ancre.
    const space=innerWidth*(1-Math.abs(target.x))-16;
    speech.style.maxWidth=Math.max(26,space)+'px';
    if(space<48)speech.hidden=true;
    locate(speech,f.head?-2.8:-1.42)
   }
   const n=min(phrase.length,Math.floor((1.638+phrase.length*.046-remaining)*30)+1);
   if(n>typed){const ch=phrase[typed];if(ch&&ch!==' ')audio.letter(ch,false,typed,'coast');typed=n;txt(speech,phrase.slice(0,n))}
  }else speech.hidden=true;
  for(const n of numbers){
   n.e.hidden=(n.life-=dt)<=0;
   if(!n.e.hidden){
    const o=n.pos;
    if(point(o.x+.483,o.y+(.816-n.life)*2.911,o.z))locate(n.e);else n.e.hidden=true
   }
  }
 }
 const absSafe=Math.abs;
 return {update,notify,remove:()=>hud.remove(),get talk(){return remaining>0&&typed<phrase.length}}
}
