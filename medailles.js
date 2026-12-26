'use strict';
// Médailles dessinées sur une grille de pixels, partagées entre l’écran 3D et le HUD.
const AmberInsignes=(()=>{
 const art={
  cup:'..kkkkkkkk../..kyyyyyyk../kkkwwyyookkk/kykwyyyoooky/kokwyyyooyok/.kkoyyyookk./...kyyyok.../....koak..../.....kyk..../....koyok.../..kkkkkkkk../..kayyyy ak../..kkkkkkkk..',
  fish:'.....kk...../....kyyk..k./...kkookkk../k.kbbbbbwwk./kkbbbwbwkwbk/kbbbbwbbwwbk/kkbbbwwbbbk./k.kwwwwwkk../...kkkyyk.../.b...kkk..b./..bb....bb../....bbbb....',
  foot:'....kkkkk.../..kkwwwwkk../.kwwkwwkwwk./.kwkkwwkkwk./kwkkwwwwkkwk/kwwwwkkwwwwk/kwwwkkkkwwwk/kswwwkkwwssk/.kkswwwsskk./.kkskkkskkk./..kkssskkk../....kkkk....',
  ball:'....kkkk..../..kkooyykk../.kyokoykook./.kookookook./kokookokkook/kookkkkkkook/kkooaakoookk/kkaookaokook/.kookoaooka./.kaokoaakak./..kkaaaakk../....kkkk....',
  choco:'...kkkkkkkkkk/..kwwywwywwyk/.kaaakaaakaak/.kkkkkkkkkkak/.kaoakaoakaak/.kwwykwwykaak/.kaoakaoakaak/.kkkkkkkbrktk/.kbbbkwbrrrtk/.kwbbrrrrtttk/.krrrtttttttk/.kkkkkkkkkkk.',
  boot:'..kkkkkk..../..kwwwkk..../..krrrtk..../..kwrrtk..../..krrrwkk.../..kwwrrwkk../.kkrrwwwrrk./.krrrwrttttk/.kwwwwwwwwwk/.ksssssssssk/..kkkkkkkkk.',
  target:'.....kk...k../...kkrrkkkyk./..krwwwwkyyyk/.krwrrrkyykk./.kwrwwwkyk.../krwrwrkywwrk./krwrkrkrwwrk./krwrwwwwrwrk./.kwrrrrrrwk../.krwwwwwsrk../..krrrrrrk.../...kkkkkk....',
  spark:'.....k.....w./....kyk....../....kwk..w.../...kywyk...../.kkwwwwwkk.../kywwwywwwyk../.kkwwwwwkk.../...kywyk...../....kwk..k.../w...kok.kyk../.....k...k...',
  crown:'.k....k....k./kyk..kyk..kyk/.kk..kwk..kk./.kykkwywkkok./.kwyyyyyyook./.kwyryyyryok./.kyyooyooyok./..kyyyyyyok../..kkkkkkkkk../..kyyrbryok../..kkkkkkkkk..',
  orbit:'....kkkk...../...kwwppk..kk/..kbpppbbkkyk/.kbpppbbboykk/.kbppbbooykk./kkbppyoyybbk./kyyyooybbssk./kyoypbbsssk../kk.kbssssk.../....kkkkk....',
  net:'kkkkkkkkkkkk/ktrrrrrrrrtk/kkkkkkkkkkkk/.ww.ww.ww.w./..ws..ws.ww./..ws..ww.ws./..wwswssww../..swwsssww../..sw.wsw.w../...ww..ww.../...wssssw...',
  wing:'.......kkkkk/.....kkwwwsk/...kkwwwwsk./..kwwwwskk../.kwwssswwk../.kwwwwsssk../kwwsssskk.../kwswwwsk..../kbsssskk..../ksskkk....../kk..........',
  moon:'.....kk....../...kkyk...y../..kywk...yyy./.kywyk....y../.kywyk......./kywwyk......./kywwyyk....k./koywyyykkkkyk/.koyyyyyyyok./.kaoyyyyook../..kkaaoakk.../....kkkk.....',
  shield:'.....kk...../...kkbbkk.../.kkbbwwbbkk./kwwbwwwwbwwk/ksbwwbbw wbsk/ksbwbkkbwbsk/.kwbwkkwbwk./.kbbwwwwbbk./..ksbwwbsk../...ksbbsk.../....kssk..../.....kk.....',
  flower:'....kkk...../..kkrwrk kk../.krrrwrwrrk./.kwrwwwrrrk./..krkyyk rk../.krrkyykrrk./.krrrrrrrtk./..kkrrrtkk../....kkk..kk./.kk..kgkkggk/kgggkkggggkk/.kkggkggkk../...kkkgk....',
  bomb:'.........y../......k.oyo./....kkkyyyoo/.....ak.oy../...kksskk.../..kkdppkkk../.kdwwdddddkk/.kdwddddddsk/.kdddddddpsk/.kdddddppssk/..kddppsskk./...kkkkkk...',
  heart:'.kkkk..kkkk./kwwrrkkrrrrk/kwrrr rrrrrtk/kwrrrrrrrrtk/krrrrrrrrttk/.krrrrrrttk./..krrrrttk../...krrttk.../....krtk..../.....kk.....',
  seed:'...k......kk/..kgk...kkgk/.kwggk.kgggk/.kggggkggkk./..kkggkgk.../....kkgk..../.kkkkkkkkkk./.kowwwyyyok./.kkkkkkkkkk./..krooootk../..krooot tk../..krrrtttk../...kkkkkk...',
  clock:'....kkkk..../..kkbbbbkk../.kbwwwwwwbk./.kwwwkwwwwk./kbwwwkwwwwbk/kbwwwkwwwwbk/kbwwwkkwwwbk/kbwwwwwkwwbk/.kswwwwwssk./.kbssssssbk./..kkbbbbkk../....kkkk....',
  coin:'...kkkkkk.../..kyyyyyok../.kyywwwyyok./kyywwyyoyyok/kywyyoaoyyok/kywyyaooyyok/kywyyaooyyok/kyyywaooyyok/koyywyyyyoak/.koyyyyyook./..kooooaak../...kkkkkk...',
  tent:'.....kk....../....koyk..w../....kyyk...../...kyyook..../..kykyyook.../..kykkyyook../.kykdkkyook../.kokddkkyook./kokddddkkyoak/kkkkkkkkkkkkk',
  flag:'..kk......../.kwwk......./..kkkkkk..kk/..kkwkkwkkwk/..kkkwwkwwkk/..kkwkkwkkwk/..kkkwwkwwkk/..kkkkkkkkkk/..kk......../..kk......../.kssk......./kkkkkk......',
  camera:'....kkkkk..../.kkkwwppkkkk./kwwwppppwrppk/kppppkkkppppk/kbbbkbwbkkbbk/kbbkwbbddkbbk/kbbksdppdkbbk/kbbbksdskkbbk/kbbbbkkkbbbbk/ksssssssssssk/.kkkkkkkkkkk.',
  snow:'.....ww...../..w.wbbw.w../.bw..ww..wb./..ww.ww.ww../...bwwwwb.../.bwwwbbwwwb./wwwwwbbwwwww/...bwwwwb.../..ww.ww.ww../.bw..ww..wb./..w.wbbw.w../.....ww.....',
  gift:'..kk....kk../.krrk..krrk./.krwkkkkwrk./..krrrrrrk../kkkkkkkkkkkk/kwgggrrggggk/kggggrrggggk/kkkkkkkkkkkk/.kwggrrggsk./.kwggrrggsk./.kgggrrggsk./.ksssttsssk./.kkkkkkkkkk.',
  chest:'..kkkkkkkk../.kyyyyyyyok./kyaaaaaaaayk/kyorrrrrooyk/kyaaaaaaaayk/kkkkkyykkkkk/kyyykwwkyyyk/kaookkkkooak/kyoryyy rooyk/kyaaaaaaaayk/kyyyyyyyyyyk/kkkkkkkkkkkk',
  gem:'..kkkkkkkk../.kwbbwwbbbk./kwwbkbbkkbbk/kbbkbbbbkbbk/kkkkkkkkkkkk/.kbkwwbkbbk./..kbkwbkbk../...ksbbsk.../....kbbk..../.....kk.....',
  ace:'..kkkkkkkk../.kwwwwwwwwk./.kwwrwwwwwk./.kwwwwwwwwk./.kwrrwwrrwk./.kwrrrrrrwk./.kwwrrrrwwk./.kwwwrrwwwk./.kwwwwwwwwk./.kwwwwwrwwk./.kssssssssk./..kkkkkkkk..',
  cherry:'.....kkggkk./....kgkkgggk/...kggk.kkgk/...kgk..kkk./..kgk....gk./.kkk.....gk./kwrrk..kkgk./krrrtkkwrrrk/krrttkkrrrtk/.kttk.krrttk/..kk...kttk./........kk..',
  hood:'...kkkkkk.../..kpwwwwpk../.kpwppppwpk./.kpwkkkkwpk./.kpkddddk pk./.kpkkkkkkpk./..kwwppwwk../.kpppwppppk./kpppwpwppppk/ksspwpwpsssk/.kssssssss k./..kkkkkkkk..',
  pc:'kkkkkkkkkkkk/kssssssssssk/kskkkkkkkksk/kskwwbbbbbsk/kskwbbbbddsk/kskbbbbdddsk/kskbbdddddsk/kskkkkkkkksk/kssssssssgrk/kkkkkkkkkkkk/....kssk..../..kkkkkkkk..',
  graph:'k.........../k.......gggg/k........ggg/k....g..gg.g/k...ggggg.../k..gg.gg..g./k.gg...g.gg./kgg..g.g.gg./k..g.g.g.gg./k..g.g.g.gg./kkkkkkkkkkkk',
  lock:'...kkkkkk.../..kwwssssk../..ksk..ksk../..ksk..ksk../..ksk..ksk../.kkkkkkkkkk./.kwyyyyyyok./.kwyykkyyok./.kyyykkyyok./.kyyykyyyok./.kooooooook./.kkkkkkkkkk.',
  mystery:'...kkkkkk.../..kwwwwwsk../.kwwskswwsk./.kskk.kkwsk./..kk..kwwsk./.....kwwsk../....kwssk.../....kwkk..../....kkk...../............/....kwk...../....kkk.....'
 };
 const colors={k:'#211d3c',d:'#49446c',w:'#fffbea',s:'#a6bad6',y:'#ffda56',o:'#ef8d36',a:'#9c4a39',b:'#55d9f4',p:'#a489ff',r:'#ff6275',t:'#bf3460',g:'#71dd95'};
 const rims=['#f9a771','#99e4ff','#ffdb62','#d7a4ff','#84ffe5'];
 const plates=['#8c4042','#306b9f','#ba6039','#78449e','#176d8e'];
 const cache=new Map();
 function sprite(name){
  if(cache.has(name))return cache.get(name);
  const c=document.createElement('canvas'),g=c.getContext('2d');
  const rows=art[name].replaceAll(' ','').split('/');
  c.width=Math.max(...rows.map(s=>s.length));c.height=rows.length;
  rows.forEach((s,y)=>[...s].forEach((v,x)=>{
   if(v!=='.'){g.fillStyle=colors[v];g.fillRect(x,y,1,1)}
  }));
  cache.set(name,c);return c
 }
 function stamp(g,name,x,y,size){
  const pic=sprite(name);
  g.drawImage(pic,Math.round(x-pic.width*size/2),Math.round(y-pic.height*size/2),pic.width*size,pic.height*size)
 }
 function badge(a,got,hide=false){
  const name=hide?'mystery':a.icon,id=name+a.level+got;
  if(cache.has(id))return cache.get(id);
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  canvas.width=canvas.height=44;c.imageSmoothingEnabled=false;
  const r=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
  const box=(p,t)=>{r(p+3,p,38-2*p,44-2*p,t);r(p,p+3,44-2*p,38-2*p,t);r(p+1,p+1,42-2*p,42-2*p,t)};
  const trim=got?rims[a.level-1]:'#859bb8';
  box(0,'#1b1636');box(2,trim);box(4,got?plates[a.level-1]:'#394260');
  r(7,3,22,1,got?'#fffad1':'#cbd7e8');
  for(let i=0;i<9;i++)r(5+i*4,25-i*2,3,14,'#ffffff0d');
  r(5,36,34,3,'#21133459');
  c.globalAlpha=got?1:.72;
  stamp(c,name,22,20,2);c.globalAlpha=1;
  if(!hide)for(let k=0;k<a.level;k++)r(20-(a.level-1)*3+k*6,36,4,2,trim);
  if(got){r(34,5,2,8,'#fff8cb');r(31,8,8,2,'#fff8cb')}
  cache.set(id,canvas);return canvas
 }
 return {rims,plates,badge,stamp}
})();

// Une seule notification à la fois. Le téléphone et le mode photo gardent leur place.
function AmberAvisSucces(config,audio){
 const box=document.getElementById('medalToast'),stamp=box.querySelector('canvas').getContext('2d');
 const queue=[];
 let active=null,travel=0,hold=0,gap=0,sounded=false;
 // Le même mouvement que le compteur de pièces, piloté par le temps de jeu.
 // La distance inclut la marge du téléphone et les commandes tactiles.
 function slide(u){
  travel=u;
  box.style.setProperty('--remaining',String(1-u*u*(3-2*u)))
 }
 function hide(){active=null;box.hidden=true;slide(0)}
 function clear(){queue.length=0;gap=0;hide()}
 function remove(id){
  const i=queue.findIndex(a=>a.id===id);
  if(i>=0)queue.splice(i,1);
  if(active?.id===id)hold=0
 }
 function push(a){if(config.achievementAlerts)queue.push(a)}
 function start(){
  active=queue.shift();hold=3.12;sounded=false;
  stamp.clearRect(0,0,44,44);
  stamp.drawImage(AmberInsignes.badge(active,true),0,0);
  box.style.setProperty('--enamel',AmberInsignes.rims[active.level-1]);
  box.querySelector('strong').textContent=active.title;
  box.querySelector('small').textContent=active.reward+' pièces à récupérer dans Succès';
  slide(0);box.hidden=false
 }
 function tick(dt,quiet){
  if(gap>0){gap=Math.max(0,gap-dt);return}
  if(!active&&!queue.length)return;
  if(!config.achievementAlerts){clear();return}
  if(!active){
   if(quiet)return;
   start();return
  }
  if(quiet||hold<=0){
   // Le téléphone peut s'ouvrir en cours de lecture. Reprendre ensuite, sans rejouer le son.
   if(quiet&&hold<1)hold=0;
   if(travel>0)slide(Math.max(0,travel-dt/(quiet ? .24 : .42)));
   if(travel===0){
    box.hidden=true;
    if(hold<=0){active=null;gap=.16}
   }
   return
  }
  if(box.hidden)box.hidden=false;
  if(travel<1)slide(Math.min(1,travel+dt/.48));
  else hold-=dt;
  if(!sounded&&travel>=.36){sounded=true;audio.fx('achievement',active.level)}
 }
 return {tick,push,clear,remove}
}

// Même toile de 320 × 528 en vue subjective et sur le téléphone à la main.
function AmberPalmares({ctx,rect,tile,text,glyph,button,medals,focus}){
 const {badge,stamp,rims}=AmberInsignes;
 const navy='#202441',night='#141733',slate='#343c60',gold='#ffd362',ivory='#fff4d8',mint='#85ffda',blue='#c3d9fa';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tabs=['Tous','À faire','Obtenus','Secrets'];
 const perPage=4,secrets=medals.all.filter(a=>a.secret);
 // Fond en damier discret, réutilisé à chaque rafraîchissement du téléphone.
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=20;
 const g=canvas.getContext('2d');
 g.fillStyle='#283055';g.fillRect(0,0,20,20);
 g.fillStyle='#2e365d';g.fillRect(0,0,10,10);g.fillRect(10,10,10,10);
 const checks=ctx.createPattern(canvas,'repeat');
 let tab=0,group=-1,page=0,opened=null,selected=0,turned=-1e4,direction=1,paid=-1e4,error=false;
 const coin=(x,y,s=1)=>stamp(ctx,'coin',x,y,s);
 const fraction=(v,total)=>v.toLocaleString('fr-FR')+' / '+total.toLocaleString('fr-FR');
 function dot(x,y,n){
  const w=n>9?30:24;
  tile(x-w/2-1,y-13,w+2,26,'#492033',7);tile(x-w/2+1,y-11,w-2,22,'#ed4146',6);
  rect(x-w/2+5,y-10,w-10,2,'#ff8480');
  text(n,x,y+1,20,'#fff','center',w-5)
 }
 function icon(x,y){
  stamp(ctx,'cup',x,y-2,3);
  if(medals.pending)dot(x+24,y-23,medals.pending)
 }
 function reset(){opened=null;page=tab=selected=0;group=-1;error=false;turned=paid=-1e4}
 function matched(){
  const rows=medals.all.filter(a=>{
   const rec=medals.record(a);
   if(tab===4)return rec&&!rec.paid;
   if(group>=0&&a.group!==group)return false;
   return tab===0||(tab===1&&!rec)||(tab===2&&!!rec)||(tab===3&&a.secret)
  });
  if(tab===2||tab===4)rows.sort((a,b)=>medals.record(b).at-medals.record(a).at);
  return rows
 }
 function move(d=1,i=0){
  direction=d;turned=performance.now();error=false;focus(i)
 }
 function choose(j,stay=false){
  tab=tab===4&&j===4?0:j;
  if(tab===4)group=-1;
  page=0;move(1,stay?Math.min(perPage,matched().length)+j:0)
 }
 function theme(d,stay=false){
  group=(group+1+d+medals.groups.length+1)%(medals.groups.length+1)-1;
  if(tab===4)tab=0;
  page=0;move(d,stay?Math.min(perPage,matched().length)+4+(d>0?1:0):0)
 }
 function turn(d){
  const pages=Math.ceil(matched().length/perPage);
  if(pages<2)return;
  page=(page+pages+d)%pages;move(d)
 }
 function open(a,i){opened=a;selected=i;paid=-1e4;move()}
 function back(){
  if(!opened)return false;
  const rows=matched();
  let ix=rows.indexOf(opened);
  if(ix<0)ix=Math.max(0,Math.min(rows.length-1,page*perPage+selected));
  if(!rows.length&&tab===4){tab=0;group=-1}
  opened=null;page=Math.floor(ix/perPage);move(-1,ix%perPage);return true
 }
 function claim(){
  if(!opened)return;
  const rec=medals.record(opened);
  if(!rec){back();return}
  if(!rec.paid){
   if(medals.claim(opened.id)){paid=performance.now();error=false}
   else error=true;
   return
  }
  if(performance.now()-paid<580)return;
  if(tab===4&&medals.pending)open(matched()[0],0);
  else back()
 }
 function keycap(x,y,w,h,color,base,gloss='#ffffff54'){
  tile(x,y+4,w,h,night,6);tile(x,y+2,w,h,base,6);tile(x,y,w,h-1,color,6);
  rect(x+7,y+1,w-14,2,gloss)
 }
 function progress(x,y,w,h,amount,fill,base){
  rect(x,y,w,h,base);rect(x,y,w,2,'#14153336');
  const width=Math.round(amount*w);
  if(width){rect(x,y,width,h,fill);rect(x,y,width,2,'#ffffff70')}
  if(w>200)for(let k=1;k<10;k++)rect(x+Math.round(k*w/10),y,1,h,'#2520444d')
 }
 function title(){
  rect(0,33,320,495,navy);
  rect(0,33,320,45,'#485592');rect(0,33,320,3,'#828fcd');rect(0,59,320,19,'#3b477f');
  keycap(7,40,28,28,'#6576b0','#253260');glyph('back',20,54,2,ivory);stamp(ctx,'cup',57,55,2);
  text('Succès',77,58,31,'#222950');text('Succès',77,55,31,ivory);
  tile(207,42,103,30,'#7581b6',10);tile(207,40,103,30,night,10);
  text(fraction(medals.total,medals.all.length),258,56,24,gold,'center',92);
  progress(0,78,320,6,medals.total/medals.all.length,gold,'#565886')
 }
 function filters(){
  const bounds=[9,68,140,231,311];
  for(let i=0;i<tabs.length;i++){
   const x=bounds[i],w=bounds[i+1]-x-3,active=tab===i;
   const on=button(x,87,w+2,43,()=>choose(i));
   const top=active?90:94;
   keycap(x,top,w,124-top,active?gold:on?'#6273a3':'#414d7a',active?'#c16b37':'#25294b',active?'#fff5bd':'#8c99c5');
   text(tabs[i],x+w/2,active?107:109,20,active?navy:ivory,'center',w-7);
   if(on)rect(x+7,121,w-14,2,active?'#db7933':mint)
  }
  const prev=button(9,134,38,39,()=>theme(-1));
  const next=button(47,134,135,39,()=>theme(1)),pick=prev||next;
  tile(9,137,173,35,'#535f8a',6);
  tile(9,135,173,35,pick?'#414f82':night,6);
  for(let n=-3;n<=3;n++){
   rect(18+Math.abs(n)*2,152+n*2,4,3,prev?gold:blue);
   rect(169-Math.abs(n)*2,152+n*2,4,3,next?gold:blue)
  }
  text(group<0||tab===4?'Tous les thèmes':medals.groups[group],95,154,20,ivory,'center',127);
  const ready=button(189,134,121,39,()=>choose(4));
  keycap(189,134,121,34,tab===4?gold:ready?'#6273a3':'#414d7a',tab===4?'#b56535':'#25294b');
  coin(205,153,1.25);
  text('Primes',244,154,20,tab===4?navy:ivory,'center',58);
  if(medals.pending)dot(291,153,medals.pending);
  else text('0',291,154,20,tab===4?navy:blue,'center')
 }
 function row(a,i,y){
  const rec=medals.record(a),hidden=a.secret&&!rec,ready=rec&&!rec.paid;
  const on=button(10,182+i*73,300,71,()=>open(a,i));
  const paper=on?'#fff2ba':rec?'#fff7e2':'#e6ecf9';
  const rim=on?'#ffb13e':ready?'#e7b655':rec?'#6cdbbc':'#899bc0';
  tile(9,y+3,302,67,night,7);tile(9,y,302,66,rim,7);
  tile(12,y+3,296,60,on?'#ffc953':rec?'#ecd8b9':'#bccce2',5);
  tile(12,y+3,296,57,paper,5);rect(18,y+3,282,3,'#ffffffe0');
  // Cartouche de la prime, avec une petite découpe de billet.
  tile(262,y+8,40,49,on?'#ffd36a':rec?'#f7e6be':'#d0dbf1',6);
  for(let j=0;j<6;j++)rect(255,y+10+j*8,2,4,'#3f34573a');
  const size=on?54:50;
  ctx.drawImage(badge(a,!!rec,hidden),44-size/2,y+32-size/2,size,size);
  text(hidden?'Succès secret':a.title,79,y+20,22,navy,'left',181);
  const v=medals.value(a);
  if(rec){
   text(ready?'Prime disponible':'Prime reçue',79,y+44,18,ready?'#914013':'#186452','left',147);
   if(ready){rect(219,y+41,9,3,'#eb9f29');rect(222,y+38,3,9,'#eb9f29')}
  }else if(!hidden&&a.goal>1){
   progress(80,y+41,86,7,v/a.goal,'#2ba594','#a3aec9');
   text(fraction(v,a.goal),173,y+44,18,'#39456a','left',85)
  }else text(hidden?'Condition masquée':'À accomplir',79,y+44,18,'#535675','left',155);
  if(!rec?.paid){
   coin(282,y+21,1.5);
   text(a.reward,282,y+45,20,'#683b28','center')
  }else{
   rect(274,y+33,4,4,'#168369');rect(278,y+37,4,4,'#168369');
   for(let j=0;j<4;j++)rect(282+j*3,y+34-j*3,4,4,'#168369')
  }
  if(on){
   rect(8,y+16,4,31,'#fffbd1');rect(308,y+16,4,31,'#fffbd1');
   for(let j=0;j<5;j++)rect(2+j*2,y+23+2*j,2,18-4*j,gold)
  }
 }
 function catalog(t,slide){
  const rows=matched(),pages=Math.max(1,Math.ceil(rows.length/perPage));
  page=Math.min(page,pages-1);
  const shown=rows.slice(page*perPage,page*perPage+perPage);
  rect(0,176,320,298,checks);rect(0,176,320,2,'#101735');rect(0,472,320,2,'#414d71');
  ctx.save();ctx.translate(slide,0);
  shown.forEach((a,i)=>row(a,i,182+73*i));
  if(!rows.length){
   stamp(ctx,tab===4?'chest':'cup',160,270,4);
   text(tab===4?'Aucune prime en attente':'Aucun succès ici',160,328,24,ivory,'center',300);
   text(tab===4?'Les primes reçues sont dans Obtenus.':'Essaie un autre filtre.',160,357,18,blue,'center',288)
  }
  ctx.restore();
  filters();
  for(const d of [-1,1]){
   const x=d<0?10:239;
   const on=pages>1&&button(x,477,71,44,()=>turn(d));
   keycap(x,480,71,36,on?gold:pages>1?'#465482':slate,on?'#ba683e':'#222843');
   glyph(d<0?'previous':'next',x+35,498,2,on?navy:pages>1?ivory:'#657192')
  }
  text('Page '+fraction(page+1,pages),160,pages>1?493:499,21,ivory,'center',139);
  if(pages>1)for(let i=0;i<pages;i++){
   const k=i===page?4:3,x=160+(i-(pages-1)/2)*11;
   tile(x-k,511-k,2*k,2*k,i===page?gold:'#67739e',2)
  }
 }
 function lines(s,width,size){
  ctx.font=size+'px Jersey, sans-serif';
  let rows=[],line='';
  for(const word of s.split(' ')){
   if(line&&ctx.measureText(line+' '+word).width>width){rows.push(line);line=''}
   line+=(line?' ':'')+word
  }
  rows.push(line);return rows
 }
 function detail(t,a,slide){
  const rec=medals.record(a),hide=a.secret&&!rec,can=rec&&!rec.paid;
  const trim=hide?blue:rims[a.level-1];
  ctx.save();ctx.translate(slide,0);
  for(let j=0;j<24;j++){
   const x=12+(j*137+34)%296,y=95+(j*43+j*j*7)%89;
   const c=j%3===0?trim:'#61769a',f=reduced.matches?1:1+Math.round(Math.sin(.003*t+j));
   rect(x-f,y,2*f+2,2,c);rect(x,y-f,2,2*f+2,c)
  }
  const dy=reduced.matches?0:Math.round(2*Math.sin(t*.004));
  ctx.drawImage(badge(a,!!rec,hide),116,98+dy,88,88);
  text(hide?'Succès secret':a.title,160,209,29,ivory,'center',294);
  text(hide?'Mystère':medals.groups[a.group]+'  ·  '+medals.levels[a.level-1],160,235,20,trim,'center',282);
  tile(11,255,298,187,'#111831',9);tile(11,250,298,188,'#dcac81',9);
  tile(11,250,298,184,'#fff5df',9);
  for(let j=0;j<18;j++)rect(20+j*16,250,8,5,j%2?'#8f9cd0':'#f1bb61');
  rect(19,256,282,1,'#eed0a6');
  const desc=hide?'Ce défi garde son secret jusqu’à ce que tu le réussisses.':a.description;
  let size=20,rows=lines(desc,268,size);
  if(rows.length>3){size=18;rows=lines(desc,271,size)}
  // Centrer les phrases courtes et éviter un dernier mot tout seul.
  if(rows.length>1){
   const balanced=lines(desc,232,size);
   if(balanced.length===rows.length)rows=balanced
  }
  rows.forEach((s,j)=>text(s,160,291+(j-(rows.length-1)/2)*size,size,navy,'center',272));
  const y=335;
  if(hide){
   stamp(ctx,'lock',160,344,3);
   for(const side of [-1,1]){
    rect(side<0?66:197,344,57,2,'#d9b795');
    stamp(ctx,'spark',160+side*103,345,1)
   }
  }else{
   const v=medals.value(a);
   text(rec?'Déverrouillé':a.goal===1?'Verrouillé':'Progression',25,y,20,rec?'#11705e':'#564570');
   text(fraction(v,a.goal),294,y,20,navy,'right',126);
   progress(26,y+14,268,7,v/a.goal,rec?'#23bda1':'#587dc4','#d6c6bf')
  }
  if(a.details&&!hide){
   const entries=a.details(),cols=entries.length>6?3:2,w=276/cols;
   entries.forEach(([s,ok],i)=>{
    const x=23+i%cols*w,y=363+Math.floor(i/cols)*22;
    tile(x,y,w-4,20,ok?'#abebc3':'#e4d8d2',3);
    if(ok){
     rect(x+4,y+9,3,3,'#156a55');rect(x+6,y+11,3,3,'#156a55');
     for(let k=0;k<3;k++)rect(x+8+k*2,y+9-k*2,3,3,'#156a55')
    }else rect(x+6,y+8,5,5,'#a397a2');
    text(s,x+16,y+11,16,ok?'#145249':'#584d68','left',w-25)
   })
  }else{
   const status=rec?(rec.at?'Le '+new Date(rec.at).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'Acquis sur ta sauvegarde'):hide?'Secret n° '+(secrets.indexOf(a)+1)+' sur '+secrets.length:a.goal===1?'Défi unique':'Record personnel';
   text(status,160,384,20,'#665079','center',266);
   if(a.secret&&rec)text('Secret découvert',160,409,18,'#8e4764','center')
  }
  const hover=button(12,447,296,67,claim);
  const label=can?'Récupérer':rec?.paid?(tab===4&&medals.pending?'Prime suivante':'Retour'):'Retour';
  const fill=can?gold:hover?'#b9f4e3':'#86e4cf';
  keycap(12,448,296,60,fill,can?'#9a5134':'#27636c',hover?'#fffdeaee':'#fffdea99');
  rect(can?207:183,458,2,40,'#452b3730');
  if(can)text(error?'Réessayer':label,110,479,27,navy,'center',170);
  else{
   text(label,98,478,23,navy,'center',160);
   text(rec?'Reçu':'Prime',210,478,17,'#205465','center',39)
  }
  coin(can?240:247,478,1.5);text(a.reward,can?268:275,479,24,navy,'center');
  ctx.restore();
  const u=(t-paid)/680;
  if(u>=0&&u<1&&!reduced.matches){
   for(let j=0;j<5;j++){
    const f=Math.max(0,Math.min(1,(u-j*.065)/.72));
    if(f>0&&f<1)coin(240+(j-2)*28*Math.sin(f*Math.PI),472-431*f*f-(50+j*9)*Math.sin(f*Math.PI),1.75-f*.65)
   }
  }
 }
 function draw(t){
  const u=Math.max(0,1-(t-turned)/224);
  const slide=reduced.matches?0:direction*Math.round(u*u*u*137);
  title();
  if(opened)detail(t,opened,slide);else catalog(t,slide)
 }
 function adjust(d,cursor){
  if(opened)return false;
  const len=Math.min(perPage,Math.max(0,matched().length-page*perPage));
  if(cursor===len+4||cursor===len+5)theme(d,true);
  else if(cursor>=len&&cursor<len+4)choose((cursor-len+4+d)%4,true);
  else turn(d);
  return true
 }
 return {icon,reset,back,draw,adjust,scroll(d){if(!opened)turn(d)},
  animating:t=>t-turned<240||t-paid<700}
}
