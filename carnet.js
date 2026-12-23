'use strict';
// L’icône du carnet, le visage et les écussons sont communs au téléphone et au suivi.
const CesarPixels=(()=>{
 const ink='#38213e',paper='#fff5d8',gold='#ffd65c',navy='#262444';
 const colors=['#8cdd64','#52c6ff','#c690ff','#ffbf48'];
 const pale=['#effac7','#d6efff','#f4e3ff','#fff1b0'];
 const palette={w:'#fff8e4',b:ink,h:'#754039',s:'#f8ab75',f:'#ffcd8e',r:'#f05660',y:'#ffca41',g:'#379c55',l:'#a8ed60',a:'#58ace7',t:'#f68231',v:'#9266c6'};
 const art={
  cesar:['......bbbbbbb......','....bbhhhhhbhbb....','...bhhhbhhbbhhhb...','..bhhbbbhhbssbhhb..','..bhhbbbhbssffbhb..','.bhhbbshbsffffbhhb.','.bhhbsffbffffffbhb.','.bhhbffbbbfbbbfbbh.','.bhhbsfffffffffbhb.','bhbbbsfwwfffwwfbbhb','bhhbbsswbfffwbfbbhb','bbhhbsfffffffffbhbb','.bhhbssfsssfffsbhb.','.bhhhbsfffbbffbhhb.','bhhbhhbssfffbbbhbhb','bhbbbhhbbssbbhhbbhb','bbbhhbbbybbybbhhbbb','.bbbyybbbbbbbyybbb.','..bbfffbwwwbfffbb..','..bfwffbwwwbffwfb..','...bbbb.....bbbb...'],
  carnet:['...b.b.b.b...','.bbbbbbbbbbb.','.bywywywywyb.','.bwwwwwwwwwb.','.bwbwbbbbwwb.','.bwwwwwwwgbb.','.bwbwbbbgblb.','.bwwwwwgblgb.','.bwwgwbglgbb.','.bwbglglgbbb.','.byyblggbyyb.','.bhhhbbbhhhb.','..bbbbbbbbb..'],
  feu:['......r....','.....rt....','....rytr...','...rtyyr...','.r.rtyytr..','.rrtywytrr.','rrtywwwytr.','rtywwwwytrr','.rtywwyytr.','..rttyytr..','...rrrrr...'],
  place:['......y......','.....yyy.....','......y......','.....bgb.....','....bglgb....','...bggrggb...','....bglgb....','...bgyggrb...','..bglgggggb..','...bgrgggb...','..bglgggygb..','.bgggygggggb.','.bbbbbhbbbbb.','.....bhb.....'],
  basket:['....bbbbb....','..bbttrttbb..','.bttbtrtbttb.','.btybtrtbttb.','bttybbbbbtttb','bttbttbttbttb','bbbbbbbbbbbbb','brrbttbttbtrb','btrtbbbbbtrtb','.brrbtttbrrb.','.btrbtttbrtb.','..bbrtbtrbb..','....bbbbb....'],
  grotte:['bb.........bb','bwb.......bwb','bwwb.....bwwb','.bwwb...bwwb.','..bwwb.bwwb..','...bwwbwwb...','..b.bwwwb.b..','.byb.bwb.byb.','..bybwbwbyb..','..bbbyyybbb..','.bhb.byb.bhb.','bhb...b...bhb','bb.........bb'],
  foot:['....bbbbb....','..bbwwwwwbb..','.bbwbbbbbwwb.','.bwwwwbwwwwb.','bwwwwbbbwwwwb','bbwwbbbbbwwbb','bbwwbbbbbwwbb','bbbwwbbbwwbbb','bwwbbwwwbbwwb','.bwwbwwwbwwb.','.bwbbwwwbbwb.','..bbwwwwwbb..','....bbbbb....'],
  jardin:['.............','........bbbb.','.bbbb..bgllgb','bllggbbgllggb','bglglbglgggb.','.bgggbggbbb..','..bbbbgb.....','.....bgb.....','..bbbbgbbbb..','..btyyyyyyb..','..bbtttttbb..','...bhhhttb...','....bbbbb....'],
  bourse:['.........bbbb','..........bab','........bab.b','.......bab...','...bb.bab..gg','..byybab...gg','.bybbyb.gg.gg','byb..b..gg.gg','bb...gg.gg.gg','..gg.gg.gg.gg','..gg.gg.gg.gg','bbbbbbbbbbbbb'],
  casino:['...bbbbbb....','..bwwwwwwb...','.bwbwwwbwwb..','.bwwwwwwwwbb.','.bwwwbwwwwbrb','.bwwwwwwwwbrb','.bwbwwwbwwbrb','.bwwwwwwwwbrb','..bbbbbbbbryb','...bryrrryrrb','...brrrrrrrrb','....bbbbbbbb.'],
  villa:['bbbbbbbbbbbbb','bwwwwwwwwwwwb','bwawwwwwwwawb','bwawwwaawwawb','bwaaaaaaaaaab','bwaaaawwwaaab','baaaaaaaaaaab','bbbbbbbbbbbbb','bwwwwwwwwwywb','bbbbbwwwbbbbb','....bwwwb....','..bbbbbbbbb..'],
  boutique:['...bbb.bbb...','..bvybbbyvb..','.bvvvyyvvvvb.','bvvwvvvvvwvvb','bvvwvvvvvwvvb','bbbwvvvvvwbbb','..bvvvvvvvb..','..bvvvvvvvb..','..bvvvwwvvb..','..bvvvwwvvb..','..bvvvvvvvb..','..bbbbbbbbb..'],
  balade:['......bb.....','.....byb.....','....byyb.....','...byyyb.....','..byyybbbbbb.','.byyyyyyyyb..','.bbbbbyyyb...','....byyyb....','....byyb.....','...byyb......','...byb.......','..bb.........'],
  coin:['..bbbbb..','.bywwwyb.','bywyyytyb','byyyhttyb','bywyhttyb','byyyhttyb','btyyyyytb','.btttttb.','..bbbbb..'],
  check:['..........bg','.........bgl','........bgll','.......bgllb','..bb..bgllb.','.bglbbgllb..','bglllgllb...','.bgllllb....','..bgllb.....','...bgb......','....b.......']
 };
 function draw(pixel,name,x,y,s){
  const rows=art[name]||art.carnet;
  pixel(rows,Math.round(x-rows[0].length*s*.5),Math.round(y-rows.length*s*.5),s,palette)
 }
 function canvas(el,name){
  el.width=el.height=20;
  const c=el.getContext('2d');
  draw((rows,x,y,s,p)=>rows.forEach((row,j)=>[...row].forEach((letter,i)=>{
   if(p[letter]){c.fillStyle=p[letter];c.fillRect(x+i,y+j,1,1)}
  })),name,10,10,1)
 }
 return {ink,paper,gold,navy,colors,pale,art,palette,draw,canvas}
})();
function AmberCarnet({ctx,tile,rect,text,pixel,glyph,button,sfx,daily}){
 const {ink,paper,gold,navy,colors,pale,draw,art,palette}=CesarPixels;
 const symbol=(name,x,y,s=2)=>draw(pixel,name,x,y,s);
 const portrait=(x,y,s)=>pixel(art.cesar,x,y,s,palette);
 let selected=0,confirm=null,error='',start=0,stamp=-1;
 function reset(){selected=0;confirm=null;error='';start=performance.now();stamp=daily.batch}
 function back(){if(!confirm)return false;confirm=null;error='';return true}
 function push(x,y,w,h,caption,fn,price,plain=false){
  const hot=button(x,y,w,h,fn),top=y-(hot?3:0);
  tile(x,top,w,h,ink,8);tile(x+3,top+3,w-6,h-6,plain?'#433857':'#be6133',6);
  tile(x+3,top+3,w-6,h-11,plain?'#665777':hot?'#ffeb89':gold,6);
  rect(x+10,top+5,w-20,3,plain?'#998ca2':'#fff4b1');
  text(caption,x+(w-(price?50:0))/2,top+h/2-2,26,plain?paper:ink,'center',w-(price?70:18));
  if(price){symbol('coin',x+w-48,top+h/2-2);text(price,x+w-24,top+h/2-1,24,ink,'center')}
 }
 function icon(x,y){
  symbol('carnet',x,y,3);
  if(!daily.data.rows.length){
   tile(x+13,y-35,25,24,ink);tile(x+15,y-33,21,20,'#f34d42',5);
   text('3',x+25,y-22,21,'#fff','center')
  }
 }
 const tips={
  train:'Touche un cadeau sous le sapin',vol:'Fais un dash en l’air avant le dunk',
  cloche:'Chez Dorothée, cherche la cloche',bataille:'Vise trois habitants différents',
  evasif:'Évite le gardien sorti de sa cage',
  plein:'Sème sur la dernière parcelle libre',noel:'Cadre Porto et le sapin ensemble',
  bombe:'Frappe une grenade de Victor',retour:'Renvoie les bouteilles de Super Idol',
  taille:'Détruis les bourgeons de Hamta',cou:'Vise le cou de M. Allard',
  bois:'Brise les planches de Victor',epique:'Une seule épique suffit',
  reserve:'Chez Alexandre, encaisse tes réserves',
  trio:'Cumule les bonus du même tir',survie:'Bats un gardien avec un seul cœur',
  debout:'Bats un gardien sans charge au sol',depot:'Sur un PC chez Alexandre',
  chocolat:'Installe-toi sur une chaise ou un banc',activites:'Essaie le foot, le jardin et le basket'
 };
 function drawApp(t,move){
  daily.update();
  if(daily.batch!==stamp){reset();move(0)}
  const data=daily.data,rows=data.rows,all=daily.complete(),day=data.streak;
  const at=Math.min(1,(t-start)/250),prime=CarnetCesar.bonus(day+1);
  rect(0,33,320,495,navy);
  glyph('back',20,57,3,gold);symbol('carnet',54,57);
  text('Quêtes',76,57,29,paper);
  symbol('feu',218,56,2);text(day+' jour'+(day===1?'':'s'),303,57,22,gold,'right',70);
  tile(12,104,300,413,'#a56547',12);tile(10,98,300,413,'#f1bc86',10);
  tile(10,96,300,410,paper,10);
  for(let i=0;i<9;i++){
   const y=151+i*38;
   tile(12,y-3,13,16,ink,4);tile(2,y,20,11,ink,3);rect(4,y+2,15,5,'#b1b2c7');rect(4,y+2,13,2,'#fff7e2')
  }
  portrait(31,83+Math.round(1.7*Math.sin(t*.003)),3);
  text(all?'Lot terminé !':data.round>1?'Lot bonus '+(data.round-1):'Quêtes du jour',194,123,30,ink,'center',198);
  for(let k=0;k<8;k++)rect(108+k*22,142-Math.round(Math.sin(k*.46)*3),22,4,'#ed7969');
  const choose=(action)=>{error='';confirm=action;move(0);sfx('carnet')};
  function perform(fn){
   confirm=null;
   if(fn()){reset();move(0);sfx('carnet')}else{error=daily.error||'Données actualisées';move(0);sfx('back')}
  }
  if(confirm){
   const swap=confirm.code!=null;
   symbol(swap?'carnet':'feu',163,201,4);
   text(swap?'Changer cette quête ?':'Rejouer aujourd’hui ?',165,259,28,ink,'center',253);
   text(swap?CarnetCesar.byCode.get(confirm.code).label:'3 nouveaux objectifs',165,293,25,'#9b443c','center',250);
   text(swap?'Sa progression sera effacée.':'La série compte une fois par jour.',165,325,20,navy,'center',251);
   const action=confirm;
   push(35,365,254,53,'Annuler',()=>{back();move(0)},0,true);
   push(35,437,254,53,'Confirmer',()=>perform(()=>swap?daily.replace(action.index,action.code):daily.take(true)),swap?5:10)
  }else if(!rows.length){
   symbol('carnet',164,221,6);
   text('César a 3 quêtes pour toi',166,296,27,ink,'center',256);
   text('Gagne des pièces dès que',166,339,22,navy,'center');
   text('tu termines une mission.',166,365,22,navy,'center');
   text('Prime du jour  +'+prime,166,408,23,'#a24e3a','center');
   push(33,441,258,52,'Accepter les quêtes',()=>perform(()=>daily.take()))
  }else{
   if(rows[selected].n>=CarnetCesar.byCode.get(rows[selected].code).goal&&!all)selected=rows.findIndex(r=>r.n<CarnetCesar.byCode.get(r.code).goal);
   rows.forEach((r,i)=>{
    const q=CarnetCesar.byCode.get(r.code),done=r.n>=q.goal,sel=i===selected&&!done;
    const y=158+83*i+Math.round((1-at)**2*(18+i*19));
    const hot=button(28,y,273,78,()=>{if(!done){selected=i;error='';move(i)}});
    const edge=done?'#5c9258':colors[q.tier],x=sel?26:29;
    tile(x,y,299-x,77,sel?ink:hot?'#c98651':edge,9);
    tile(x+3,y+3,293-x,70,done?'#e1f4d0':pale[q.tier],7);
    if(sel)rect(x+7,y+11,4,53,edge);
    symbol(done?'check':q.zone,55,y+37,3);
    text(q.label,81,y+22,23,ink,'left',159);
    symbol('coin',256,y+22);text(q.pay,288,y+22,21,ink,'right',24);
    tile(81,y+44,140,14,'#5d485d',4);rect(84,y+47,134,8,'#ccbdb4');
    const w=Math.round(134*Math.max(0,r.n)/q.goal*at);
    if(w>0){rect(84,y+47,w,8,done?'#6ac331':edge);rect(84,y+47,w,3,'#ffffff8c')}
    text(done?'Fini !':Math.floor(r.n)+'/'+q.goal,257,y+51,20,ink,'center',64)
   });
   const r=rows[selected];
   text(all?'Tes pièces ont été versées.':data.round===1?'Prime des trois quêtes   +'+prime:'Lot bonus',163,420,21,ink,'center',252);
   push(34,443,258,51,all?'Nouveau lot':'Changer',()=>choose(all?{}:{index:selected,code:r.code}),all?10:5)
  }
  const tip=rows.length&&!all&&!confirm&&tips[rows[selected].code];
  text(error||tip||'Renouvellement à minuit',160,518,19,error?'#ffaca5':paper,'center',300)
 }
 return {draw:drawApp,icon,portrait,reset,back}
}

function AmberSuivi(audio){
 const node=document.getElementById('questTracker'),bell=document.getElementById('questBell');
 const {canvas,colors}=CesarPixels;
 canvas(bell.querySelector('canvas'),'carnet');
 let pending=false,bellTime=0,time=0,active=null,lastDay=0;
 const queue=[];
 function reset(){
  pending=false;time=bellTime=lastDay=0;active=null;queue.length=0;
  node.classList.remove('show');bell.classList.remove('rise');node.replaceChildren()
 }
 function push(kind,q,n,bonus,level){
  if(kind==='new'){pending=true;return}
  if(kind==='take'||kind==='change'){
   queue.length=0;time=0;active=null;node.classList.remove('show');
   pending=false;bellTime=0;bell.classList.remove('rise');
   for(const def of kind==='take'?q:[q])queue.push({kind:'intro',q:def,n:0});
   audio.fx('carnet');return
  }
  const last=queue.findIndex(i=>i.q.code===q.code);
  if(last>=0)queue.splice(last,1);
  if(kind==='progress'&&active?.q.code===q.code&&time>.32){
   const gap=q.goal>=500?50:q.goal>=50?5:1;
   if(Math.floor(n/gap)===Math.floor(active.n/gap))return;
   active.n=n;update();time=3;return
  }
  if(active?.kind!=='win')time=Math.min(time,.25);
  queue.push({kind,q,n,bonus,level})
 }
 function update(){
  const {q,n,kind,bonus}=active;
  node.querySelector('strong').textContent=kind==='win'?'+'+(q.pay+bonus):Math.floor(n)+'/'+q.goal;
  node.querySelector('i').style.transform='scaleX('+Math.max(0,n/q.goal)+')'
 }
 function display(item){
  active=item;
  const {q,kind,bonus,level}=item,win=kind==='win';
  node.classList.remove('show');node.classList.toggle('won',win);
  node.innerHTML='<canvas></canvas><span></span><strong></strong><div><i></i></div>';
  canvas(node.firstChild,win?'check':q.zone);
  node.querySelector('span').textContent=q.label;
  if(win&&(bonus||level)){
   const info=document.createElement('small');
   info.textContent=[bonus?'Prime incluse  +'+bonus:'',level?'Camp · '+CarnetCesar.names[level-1]:''].filter(Boolean).join('   ');
   node.append(info)
  }
  node.style.setProperty('--questColor',win?'#83d648':colors[q.tier]);
  void node.offsetWidth;node.classList.add('show');update();
  if(win)audio.fx('missionDone',!!bonus);
  time=win?3.9:kind==='intro'?2:3.45
 }
 function tick(daily,place,dt,busy,phone){
  const data=daily.data;
  if(lastDay&&lastDay!==data.day){queue.length=0;time=0;active=null;node.classList.remove('show')}
  lastDay=data.day;
  const blocked=busy||phone||(pending||bellTime>0)&&document.querySelector('.harvestAlert.rise,#marketBell.show');
  if(bellTime>0){
   if(!blocked)bellTime=Math.max(0,bellTime-dt);
   bell.classList.toggle('rise',!blocked&&bellTime>0)
  }
  if(busy){node.hidden=true;return}
  node.hidden=false;
  if(pending&&!blocked){
   pending=false;
   if(data.installed&&!data.rows.length){bell.classList.add('rise');bellTime=3.55;audio.fx('dailyBell')}
  }
  // Le suivi de zone reste derrière les annonces ponctuelles. Reprendre
  // la ligne courante après une annonce, même sans changer de lieu.
  const row=data.rows.find(r=>{
   const q=CarnetCesar.byCode.get(r.code);
   return q.zone===place&&r.n<q.goal
  });
  const here=row&&CarnetCesar.byCode.get(row.code);
  if(here&&active?.q===here&&!queue.length&&active.kind!=='win'){
   if(active.n!==row.n){active.n=row.n;update()}
   active.kind='zone';
   if(!node.classList.contains('show'))node.classList.add('show');
   return
  }
  if(active?.kind==='zone')time=Math.min(.25,time);
  time=Math.max(0,time-dt);
  if(time<.29)node.classList.remove('show');
  if(time===0){
   active=null;
   if(queue.length)display(queue.shift());
   else if(here)display({kind:'zone',q:here,n:row.n})
  }
 }
 return {push,reset,tick}
}
