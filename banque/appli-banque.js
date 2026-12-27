'use strict';
// Modèle de poche partagé par les deux perspectives du téléphone.
function AmberTirelire(T){
 const {group,ball,cyl,box,ring,beam,bake}=AmberBois(T);
 const model=new T.Group(),body=group(model),ears=[],eyes=[],wings=[];
 const pink=0xfa7798,rose=0xde4a70,light=0xff9fa9,ink=0x291937,gold=0xffb21c,pearl=0xffefd7;
 const round=(p,c,x,y,z,r,h)=>{const a=cyl(p,c,x,y,z,r,h,1,10);a.rotation.x=Math.PI/2;return a};
 ball(body,pink,0,-.02,0,.833,.751,.795);
 ball(body,light,0,.033,.345,.73,.604,.536);
 box(body,ink,0,.683,-.035,.446,.048,.095);
 box(body,rose,0,.648,-.035,.55,.084,.162);
 const coin=group(model,0,.745,-.047);
 round(coin,gold,0,0,0,.218,.088);round(coin,0xffdd42,0,0,.059,.179,.04);
 box(coin,0xcf6721,0,0,.085,.064,.196,.025);box(coin,pearl,-.067,.083,.086,.041,.046,.025);
 ring(body,rose,.747,-.156,-.182,.147,.219).rotation.y=.7;
 const snout=group(body,0,-.032,.855);
 ball(snout,0xe9527c,0,-.013,0,.302,.211,.144);
 ball(snout,0xff7c91,0,.031,.061,.284,.172,.143);
 box(body,ink,0,.166,.829,.183,.043,.039);
 for(const s of [-1,1]){
  const ear=group(model,s*.492,.521,.092);
  ears.push(ear);
  cyl(ear,pink,0,.08,0,.269,.394,.156,4);
  cyl(ear,rose,0,.094,.084,.159,.244,.056,4);
  box(snout,0x762348,s*.114,.049,.189,.063,.113,.039,.037*s);
  const lens=group(body,s*.299,.176,.783);lens.rotation.y=.264*s;
  ring(lens,ink,0,0,0,.211,.132);
  const eye=box(model,ink,s*.288,.161,.795,.079,.123,.064);
  eye.rotation.y=.331*s;eyes.push(eye);
  box(lens,pearl,-.118,.088,.033,.042,.068,.018,-.567);
  beam(body,ink,[s*.494,.188,.73],[s*.734,.202,.162],.046);
  ball(body,rose,s*.467,-.067,.732,.114,.057,.033);
  for(const z of [.33,-.33]){
   cyl(body,rose,s*.382,-.566,z,.142,.272,1.14,6);
   cyl(body,0x893759,s*.382,-.711,z,.139,.108,1.038,6)
  }
  box(body,pearl,s*.162,-.416,.62,.309,.107,.099,s*.607);
  const wing=group(model,s*.652,.05,-.288);
  for(let j=0;j<3;j++)
   ball(wing,j===0?0xffdfa0:pearl,s*(.224-.037*j),.141-j*.124,0,.296-.037*j,.117,.086).rotation.z=s*.48;
  wings.push(wing)
 }
 box(body,0x383668,0,-.543,.694,.148,.247,.086);box(body,0x244783,0,-.664,.7,.137,.137,.076,.785);
 box(body,ink,0,-.406,.729,.124,.133,.079,.785);box(body,gold,0,-.405,.78,.067,.067,.038,.785);
 // Ne fusionner que les pièces rigides.
 bake(body);bake(coin);
 const item={id:'banque-cochon',shape:'Clef',build:()=>model};
 function pose(t,u,sleep,n){
  const k=Math.sin(t*.0028),blink=sleep||t%3740<130;
  model.scale.setScalar(.9+Math.min(n,3)*.035+Math.sin(Math.PI*u)*.059);
  model.position.y=-.078+.024*k;
  model.rotation.x=sleep?.24+.03*k:-.073+.064*k;
  coin.position.y=sleep?.615:.775+.043*Math.sin(t*.004)+.38*(1-u)*Math.sin(Math.PI*u);
  coin.rotation.y=.47*Math.sin(t*.003)+u*Math.PI*4;
  for(let j=0;j<2;j++){
   ears[j].rotation.z=(j?1:-1)*(-.41+(sleep?-.56:.099*Math.sin(t*.006+j*.34)));
   eyes[j].scale.y=blink?.024:.115;
   wings[j].rotation.z=(j?1:-1)*(sleep?-.51:.24+.37*Math.sin(t*.008))
  }
  return -.26+.257*Math.sin(t*.0021)
 }
 return {item,pose}
}

function AmberBanquePoche({T,ctx,rect,tile,text,glyph,pixel,button,header,toys,config,bank,focus,sfx,balance}){
 const {book,reader}=bank;
 const ink='#402242',berry='#9a2557',pink='#f77094',blush='#ffd4d9',cream='#fff5dd',gold='#ffd159',mint='#99ecca',soft='#876074';
 const {floor,sin,cos,min,max,round}=Math;
 const iconRows=['......oo......','.kk..oyyo..kk.','.kpk.oyyo.kpk.','.kppkkkkkkppk.','..kpllllllpk..','.kpllpppppppk.','kplkkkppkkkppk','kpkwwkkkkwwkpk','kpkwwkppkwwkpk','kppkkhllhkkppk','.kpphkhhkhppk.','..kphhhhhhpk..','...kkkyykkk...','....kk..kk....'];
 const palette={k:ink,p:'#ff849c',l:'#ffc4ae',h:'#e8527b',w:'#ffedd7',o:'#ab4a1f',y:'#ffdb44'};
 const names=['Menue monnaie','Double réserve','Gros pactole'];
 const fmt=n=>n.toLocaleString('fr-FR'),timer=s=>floor(s/60)+':'+String(s%60).padStart(2,'0');
 let mascot,page='home',start=0,stamp=0,i=0,status='',paid=0,history=0,press=0,epoch=0,chatter=0;
 function icon(x,y){pixel(iconRows,x-21,y-22,3,palette)}
 function coin(x,y,k=2){pixel(['..oooo..','.oyyyyo.','oywwyyyo','oyworyyo','oyyoryyo','oyyrryyo','.oryyro.','..oooo..'],x-4*k,y-4*k,k,{o:'#913653',y:'#ffca41',w:'#fff4bb',r:'#ee7d26'})}
 const center=(s,y,z,c=ink,w=278)=>text(s,160,y,z,c,'center',w);
 function bevel(x,y,w,h,top,edge,base=ink,r=7){
  tile(x,y,w,h,base,r);tile(x+2,y+2,w-4,h-5,edge,r-2);
  tile(x+2,y+2,w-4,h-9,top,r-2);rect(x+7,y+3,w-14,2,'#ffffff97')
 }
 function chip(x,y,w,label,fn,col=cream,size=22,enabled=true){
  const active=button(x,y,w,42,()=>{if(enabled)fn()});
  const bg=enabled?active?gold:col:'#deced1';
  bevel(x,y,w,42,bg,active?'#e98b39':enabled?'#ca8397':'#aa98a0',active?berry:ink,6);
  text(label,x+w/2,y+19,size,enabled?ink:soft,'center',w-14)
 }
 function view(next,selected=0){
  page=next;start=performance.now();focus(selected)
 }
 function cancel(){
  if(!reader.cancel())return false;
  epoch++;status='';return true
 }
 function reset(){cancel();paid=history=press=stamp=0;view('home')}
 function back(){
  if(reader.busy)return true;
  if(page==='home')return false;
  cancel();view('home',page==='history'?3:i);return true
 }
 function ask(){
  if(reader.busy||!book.can(i)||!config.bankAds)return;
  const version=++epoch;
  reader.ask('banque-'+(i+1),s=>{
   if(version!==epoch)return;
   if(status==='storage'&&s==='success'){focus(0);return}
   status=s;
   if(s==='success'){
    stamp=performance.now();
    sfx(paid?'bankStamp':'bankStep');
    if(paid)view('receipt');else focus(0)
   }else focus(0)
  },()=>{
   const result=book.viewed(i);
   if(result?.amount===false)status='storage';
   paid=result?.amount||0
  })
 }
 function select(index){
  if(reader.busy)return;
  i=index;paid=stamp=0;status='';view('offer');
  if(book.can(i))ask()
 }
 function take(){
  if(reader.busy)return;
  cancel();paid=book.collect(i);
  if(paid){stamp=performance.now();sfx('bankStamp');view('receipt')}
  else status='storage'
 }
 function openHistory(){history=0;view('history',book.data.history.length?1:0)}
 function confetti(t){
  if(!stamp)return;
  const a=(t-stamp)/1060;
  if(a<0||a>=1||!config.effects)return;
  for(let j=0;j<(paid?19:8);j++){
   const k=a-j%6*.032;
   if(k<0||k>.8)continue;
   const x=160+sin(j*3.99)*181*k,y=191-(304+21*(j%6))*k+509*k*k;
   if(j%3===0)coin(x,y,1);
   else rect(x,y,3,5,[mint,cream,berry,pink,gold][j%5])
  }
 }
 function portrait(t,x,y,size,rest=false,n=0){
  mascot??=AmberTirelire(T);
  const time=config.effects?t:740;
  const u=config.effects?max(0,min(1,(t-Math.max(stamp,press))/670)):1;
  const angle=mascot.pose(time,u,rest,n);
  const bob=config.effects?round(2.4*sin(time*.0034)):0;
  tile(x-size*.246,y+size*.338,size*.5,7,'#83294755',4);
  ctx.drawImage(toys.picture(mascot.item,angle),round(x-size/2),round(y-size/2)+bob,size,size);
  if(rest)text('zZ',x+size*.36,y-25,18,ink);
 }
 function top(t){
  bevel(10,88,300,108,'#ffb1c1','#dc6b89');
  for(let j=0;j<7;j++){
   const x=20+(j*57)%271,y=102+(j*23)%74;
   rect(x,y,3,3,'#ffced2')
  }
  portrait(t,74,136,107,!config.bankAds||book.plans.every((_,j)=>book.remaining(j)),book.done(1)+book.done(2));
  if(press&&t-press<1180){
   const lines=['Gling !','Tout est là !','Oink !','Pile ou face ?','Mes lunettes !'];
   tile(131,97,145,25,cream,5);rect(126,112,9,6,cream);
   text(lines[chatter%lines.length],202,110,21,berry,'center',136)
  }else text('Mon solde',138,110,22,ink);
  tile(132,125,155,37,berry,6);coin(153,144,3);
  text(fmt(balance()),177,145,30,cream,'left',101);
  text('Pièces du jeu',139,175,18,ink);
  for(let i=0;i<4;i++){const x=28+80*i;rect(x,187,6,3,'#cb5b80')}
 }
 // Petits tickets de cinéma. Chaque étape validée laisse un ticket vert.
 function tickets(p,d,y,dull,selected,t){
  const shift=selected&&config.effects?round(1.5*sin(t*.005)):0;
  for(let z=0;z<p.n;z++){
   const x=22+z*4,h=y+19+(z-(p.n-1)/2)*8+shift;
   const shade=dull?'#867687':z<d?'#215649':ink;
   const fill=dull?'#baa7b4':z<d?'#45c7a2':[berry,'#bd3661','#dc4a67'][p.n-1-z];
   tile(x,h,24,18,shade,3);tile(x+2,h+2,20,13,fill,2);
   for(let j=0;j<4;j++)rect(x+4+j*5,h+3,2,2,dull?'#dcd0c9':cream);
   if(z===p.n-1)pixel(['a..','aaa','a..'],x+10,h+7,2,{a:cream});
  }
 }
 function home(t){
  top(t);
  if(!config.bankAds){
   bevel(11,222,298,148,cream,'#e1a3a2');center('Publicités désactivées',262,25);
   center('Tu peux modifier ce choix',300,20,berry);center('dans les réglages du téléphone.',322,20,berry);
   let y=363;
   for(let j=0;j<3;j++)if(book.partial(j)){
    chip(11,y,298,'Offre '+(j+1)+' · Encaisser '+book.partial(j)+' pièces',()=>{i=j;take()},mint,20);y+=47
   }
   chip(11,464,298,'Mon historique',openHistory);return
  }
  text('Choisis une offre',14,214,24,ink);
  text('Gain total',301,215,19,berry,'right');
  for(let j=0;j<3;j++){
   const p=book.plans[j],s=book.remaining(j),y=230+67*j,d=book.done(j);
   const on=button(11,y,298,62,()=>select(j)),hot=on&&!s;
   const c=s?'#f4dfdf':hot?'#ffdf84':cream;
   bevel(11,y,298,62,c,s?'#d1aab8':hot?'#e79150':'#f499a0',on?berry:'#874165');
   const color=s?soft:ink;
   for(let z=0;z<4;z++)rect(200,y+9+11*z,2,6,s?'#caa8b2':'#cf8879');
   tickets(p,d,y,!!s,hot,t);
   if(s)rect(62,y+49,round(124*(1-s/(p.minutes*60))),2,'#ac657d');
   text(p.n+(j?' pubs':' pub'),61,y+17,24,color);
   text(s?'Retour dans '+timer(s):d?d+' / '+p.n+' vues':p.minutes+' min après le gain',61,y+39,17,s?soft:'#763553','left',132);
   coin(223,y+27,2);text(p.value,241,y+28,28,color,'left',47);
   text('›',292,y+28,24,color,'center');
  }
  center(book.done(2)||book.done(1)?'Encaisse avant de quitter le site.':'Chaque offre a son propre délai.',446,19,berry);
  chip(11,468,298,'Historique et statistiques',openHistory,'#ffd3e0',22)
 }
 function detail(t){
  const p=book.plans[i],n=book.done(i),remain=book.remaining(i);
  const busy=['loading','opening','retrying','retrying2'].includes(status),complete=n===p.n;
  bevel(10,90,300,184,cream,'#de99a5');
  for(let x=22;x<300;x+=16)rect(x,93,9,5,pink);
  portrait(t,160,148,91,busy||!!remain,n);
  center(names[i],204,27,berry);
  center(p.n+' pub'+(i?'s':'')+' = '+p.value+' pièces au total',232,24);
  for(let j=0;j<p.n;j++){
   const x=160+(j-(p.n-1)*.5)*75;
   tile(x-33,248,66,11,ink,3);rect(x-30,250,60,6,j<n?'#1dd59b':'#d6b3b2');
   if(j===n&&busy&&config.effects)rect(x-30+((t/13)%48),250,12,6,cream);
   if(j===n-1&&stamp&&t-stamp<540&&config.effects){
    rect(x-30,250,60*(1-max(0,min(1,(t-stamp)/540))),6,gold)
   }
  }
  if(remain){
   center('Disponible dans',309,24);center(timer(remain),354,44,berry);
   tile(49,380,222,10,ink,3);rect(52,382,216,5,'#c992a5');
   rect(52,382,216*(1-remain/(p.minutes*60)),5,'#73d9c0');
   center('Les autres offres restent séparées.',414,19);
   chip(11,460,298,'Retour aux offres',back);return
  }
  const msg=status==='success'?'Étape validée !':!status?'Offre de nouveau disponible !':AmberEtatPub(status);
  center('Pubs vues · '+n+' / '+p.n,292,24,ink);
  center(complete?'Enregistrement à réessayer':msg,315,19,berry);
  center('Délai de '+p.minutes+' min après encaissement.',n?336:344,18,ink);
  if(n)center('Encaisse avant de quitter le site.',354,17,berry);
  const label=complete?'Encaisser '+p.value+' pièces':status==='ready'?'Regarder la pub '+(n+1)+' / '+p.n:
    status==='success'?'Préparer la pub suivante':busy?'Un instant…':status?'Réessayer':'Préparer la pub';
  chip(12,368,296,label,complete?take:()=>status==='ready'?reader.watch():ask(),mint,23,!busy);
  if(n&&!complete)chip(12,418,296,'Finir ici pour '+book.partial(i)+' pièces',take,cream,21,!reader.busy);
  else center(AmberAidePub(status)||'Aucune pub ne démarre toute seule.',438,18,berry);
  chip(12,468,296,n?'Reprendre plus tard':'Retour aux offres',back,blush,21,!reader.busy);
  confetti(t)
 }
 function receipt(t){
  const p=book.plans[i],u=config.effects?max(0,min(1,(t-stamp)/800)):1;
  portrait(t,160,149,134,false,p.n);
  const y=212+round(28*(1-u)**3);
  tile(33,y-6,254,15,ink,4);tile(41,y-3,238,8,'#202345',2);
  rect(43,y,234,213,cream);
  for(let j=0;j<18;j++){
   rect(43+13*j,y+213,7,5,cream);rect(47+13*j,y+90,7,2,'#e6aa99')
  }
  center('REÇU DE LA BANQUE',y+23,22,berry);
  coin(92,y+59,3);
  text('+'+fmt(Math.round(paid*(1-(1-u)**3))),121,y+60,42,ink,'left',141);
  center(paid===p.value?'Offre terminée':'Encaissement anticipé',y+114,22);
  center('Solde · '+fmt(balance())+' pièces',y+145,21,ink,208);
  center('Délai · '+p.minutes+' min',y+182,20,berry);
  chip(16,464,288,'Retour aux offres',back,mint);
  confetti(t)
 }
 function log(){
  const data=book.data,rows=data.history,limit=Math.max(0,Math.ceil(rows.length/5)-1);
  bevel(9,93,302,90,ink,'#803959');
  [data.watched,fmt(data.paid),data.keys].forEach((value,j)=>{
   const x=59+100*j;
   text(value,x,121,29,gold,'center',83);text(['Pubs vues','Pièces','Clés sauvées'][j],x,152,18,cream,'center',97);
   if(j)rect(x-50,110,2,46,'#8a5368')
  });
  center('Derniers reçus',207,23);
  if(!rows.length){center('Aucun reçu pour le moment.',307,21,berry);chip(12,458,296,'Retour',back);return}
  rows.slice(history*5,history*5+5).forEach((r,j)=>{
   const y=228+j*46,when=new Date(r.when),d=n=>String(n).padStart(2,'0'),key=r.boss!=null;
   tile(10,y,300,42,cream,4);rect(10,y+6,4,30,key?'#429e8b':berry);
   text(key?AmberGardiens[r.boss].name:r.i===0?'1 pub':r.done+' / '+(r.i+1)+' pubs',23,y+13,20,ink,'left',140);
   text(d(when.getDate())+'/'+d(when.getMonth()+1)+'   '+d(when.getHours())+' h '+d(when.getMinutes()),23,y+30,16,soft);
   text(key?'Clé sauvée':'+'+r.amount+' pièces',296,y+20,21,key?'#277e6a':berry,'right',128)
  });
  chip(10,468,72,'‹',()=>history=max(0,history-1),cream,30,history>0);
  chip(87,468,146,'Retour · '+(history+1)+'/'+(limit+1),back,cream,20);
  chip(238,468,72,'›',()=>history=min(limit,history+1),cream,30,history<limit)
 }
 function draw(t){
  header(page==='history'?'Relevé':'Banque',berry,cream);
  tile(246,44,62,23,gold,4);text('DÉMO',277,56,18,ink,'center');
  rect(0,80,320,448,'#ffd6dc');
  for(let y=87;y<528;y+=14)for(let x=6+(y%28);x<320;x+=28)rect(x,y,3,3,'#f2b4c3');
  const sc=config.effects?1-min(1,max(0,(t-start)/177)):0;
  ctx.save();ctx.translate(round(36*sc**3),0);
  if(page==='home')home(t);
  if(page==='offer')detail(t);
  if(page==='history')log();
  if(page==='receipt')receipt(t);
  ctx.restore()
 }
 return {draw,reset,back,cancel,icon,
  tap(x,y){
   if(page==='home'&&y>95&&y<186&&x<129){
    if(performance.now()-press>210){press=performance.now();chatter++;sfx('bankStep')}
    return true
   }
   return false
  }}
}
