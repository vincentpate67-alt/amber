'use strict';
// Deux applis de poche. Le seul ordre qu’on peut modifier ici est un seuil.
// Aucune collecte ni vente manuelle sur le téléphone.
function AmberAffairesPoche({ctx,tile,rect,text,pixel,glyph,button,A,S,toys,sfx}){
 const {max,min,sin,round,floor}=Math;
 const ink='#192a47',deep='#111d35',sky='#b7defe',gold='#ffd76b',mint='#6ee7b3',red='#ff8994',white='#fffae5',teal='#175565';
 const graph=document.createElement('canvas');graph.width=288;graph.height=154;
 const small=document.createElement('canvas');small.width=87;small.height=39;
 const sprites=[
  ['....111111....','...14222241...','..141....141..','.111111111111.','15555555555551','15333333333351','15555555555551','11111111111111','17555144155571','17555122155571','17555111155571','17777777777771','.111111111111.'],
  ['......11......','.....1221.....','...12244221...','.122444444221.','12222222222221','.111111111111.','..14....14....','..141...14111.','..141..344431.','..14..33.4331.','..1..33...131.','.111331111111.','12222222222221','11111111111111']
 ];
 function icon(x,y,market){
  pixel(sprites[+market],x-21,y-20,3,{1:ink,2:'#ffb13e',3:market?'#0c9d80':'#ec9654',4:white,5:'#b15331',7:'#7b3033'});
  if(market&&A.unread())bubble(x+22,y-20,A.unread());
  if(!market&&A.data.pcs.some((p,i)=>A.reserve(i).full)){
   tile(x+11,y-34,24,24,ink);tile(x+13,y-32,20,20,gold);text('!',x+23,y-20,22,ink,'center')
  }
 }
 const tabNames=['Cours','Achats / Ventes','Actus'];
 const plum='#47263f',coral='#e94b68',shell='#ffeed1',peach='#ffb19a';
 function bubble(x,y,n){
  tile(x-13,y-12,26,25,plum);tile(x-11,y-10,22,21,'#df2041');
  rect(x-7,y-9,14,2,'#ff8870');
  text(n,x,y,18,white,'center',19)
 }
 // Coques moulées. Le filet clair suit le bord supérieur, la tranche
 // inférieure se comprime sous la sélection.
 function keycap(x,y,w,h,top,shade,on=false){
  tile(x,y,w,h,plum,7);
  tile(x+2,y+2,w-4,h-6,shade,6);
  tile(x+2,y+2,w-4,h-10,top,6);
  rect(x+7,y+3,w-14,2,'#ffffff95');
  if(on){
   rect(x+7,y+h-8,w-14,2,'#ffba43');
   rect(x+4,y+6,3,6,'#ffffce')
  }
 }
 function medallion(id,x,y,selected){
  keycap(x,y,45,48,selected?'#fffbe8':'#ffe6ad','#e1ab71');
  badge(id,x+7,y+6)
 }
 function band(x,y,str,s){
  tile(x,y,86,20,s.wash,4);
  const mid=x+11;
  if(s.tone==='flat')rect(mid-4,y+9,9,3,s.ink);
  else for(let j=0;j<5;j++)rect(mid-j,y+(s.tone==='fall'?13-j*2:5+j*2),1+j*2,2,s.ink);
  text(str,x+50,y+10,17,s.ink,'center',66)
 }
 function tabBar(){
  const unread=A.unread();
  tabNames.forEach((name,j)=>{
   const x=[7,85,235][j],w=[75,147,78][j],sel=tab===j;
   const on=button(x,82,w,47,()=>{tab=j;sector=-1;page=0;move(j)});
   keycap(x,sel?82:85,w,sel?47:44,sel?gold:on?'#fff9cf':peach,sel?'#e98d36':'#ac4158',on);
   text(name,x+w/2,sel?103:105,20,plum,'center',w-10);
   if(on)rect(x+13,118,w-26,3,'#b53851');
   if(j===1&&unread)bubble(x+w-4,85,unread);
  })
 }
 const badges=new Map();
 function badge(id,x,y){
  if(!badges.has(id)){
   const image=document.createElement('canvas');
   image.width=image.height=16;image.dataset.press=String(id);
   AmberPresse.art(image);badges.set(id,image)
  }
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(badges.get(id),x,y,32,32);ctx.restore()
 }
 function card(y,selected){
  keycap(10,y,300,76,selected?'#ffeb99':shell,selected?'#dd9440':'#dc9c80',selected);
 }
 const accent=n=>n<0?'#ab2b48':n>0?'#0c7358':ink;
 let advanced=false,summary=false,sector=-1,probe=-1,returnRow=1;
 let tab=0,page=0,i=0,edit=0,post=-1,article=null,sale=null,track=false,detail=false,span=1,candle=false,up=0,down=0,msg='',setCursor;
 const p0=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2}),delta=x=>Math.abs(x)<.005?'0':(x>0?'+':'')+p0(x),tint=v=>v<0?red:mint;
 const time=ms=>{const s=Math.ceil(ms/1000);return floor(s/3600)+' h '+String(floor(s/60)%60).padStart(2,'0')+' min'};
 function reset(){summary=false;sector=probe=-1;post=-1;tab=page=i=edit=0;article=sale=null;track=detail=advanced=false;span=1;candle=false;msg=''}
 function move(n=0){setCursor?.(n)}
 function back(){
  if(post>=0){move(post);post=-1;return true}
  if(advanced){advanced=false;move();return true}
  if(sale){sale=null;move(returnRow);return true}
  if(article){article=null;move(returnRow);return true}
  if(track){track=false;move();return true}
  if(edit){edit=0;msg='';move(returnRow);return true}
  if(detail){detail=false;move(i+3);return true}
  if(summary){summary=false;move(7);return true}
  if(sector>=0){summary=true;move(sector);sector=-1;tab=page=0;return true}
  if(tab>0){tab=page=0;move();return true}
  return false
 }
 function label(x,y,w,h,str,fn,selected=false,col=teal,size=20){
  const on=button(x,y,w,h,fn),fill=selected?gold:col;
  if(stockApp){
   keycap(x,y,w,h,on?'#fff2ab':selected?gold:'#fff1d2',on||selected?'#e49c41':'#d18a78',on);
   text(str,x+w/2,y+h/2-2,size,plum,'center',w-9);
   if(on)rect(x+9,y+h-9,w-18,2,coral);
   return on
  }
  tile(x,y,w,h,on?white:deep,5);tile(x+2,y+2,w-4,h-6,fill,5);
  text(str,x+w/2,y+h/2-1,size,selected?deep:white,'center',w-8);
  return on
 }
 let stockApp=false;
 function header(title,market){
  rect(0,33,320,495,market?'#352645':'#283a73');
  if(market){
   for(let j=0;j<31;j++){
    rect(2,j*16+35,2,8,'#926079');
    rect(316,j*16+35,2,8,'#926079')
   }
   rect(0,33,320,45,coral);rect(0,33,320,3,'#ff9b8e');rect(0,73,320,5,'#a72f52');
   tile(6,39,34,32,'#a72f52');tile(6,38,34,29,'#ffe9bd');
   glyph('back',23,53,3,'#a72f52');
   text(title,47,58,29,'#9b2548','left',167);text(title,47,55,29,white,'left',167);
   tile(222,42,89,26,'#ae3354');rect(231,42,70,2,'#902745');
   rect(232,52,7,7,'#78f5a1');text('En direct',301,55,19,white,'right',56);
  }else{
   rect(0,33,320,46,'#286cc4');glyph('back',23,56,3,white);
   text(title,47,56,29,white,'left',177);rect(0,77,320,3,gold);
   text('VILLA',308,57,21,gold,'right',80)
  }
 }
 function computer(t){
  const p=A.data.pcs[post],q=A.reserve(post),v=AmberJeux.item(p.item),program=A.programs[p.program];
  header('PC 0'+(post+1),false);
  tile(12,91,296,158,deep);
  const x=29,y=105,a=['#fddcb5','#5f6279','#e4ecfc'][post];
  tile(x,y,136,97,a,post===0?10:4);
  tile(x+7,y+6,122,76,ink,post===0?8:3);
  rect(x+55,y+97,26,12,a);rect(x+33,y+109,70,6,a);
  const led=q.full?'#ff785f':v?mint:sky;
  rect(x+115,y+87,10,5,led);
  if(v){
   ctx.drawImage(toys.picture(v),x+29,y+7+round(2*sin(t*.004)),76,76);
  }else text(p.owned?'Libre':'Verrouillé',x+68,y+43,22,white,'center',114);
  text(A.models[post],233,124,23,white,'center',127);
  text(p.owned?program.name:'Chez Alexandre',233,153,19,sky,'center',128);
  text(p.owned?'× '+p0(program.x):p0(A.prices[post])+' p.',232,187,30,gold,'center');
  text(q.full?'Pleine':v?'En activité':p.owned?'En pause':'À débloquer',232,218,19,led,'center');
  tile(12,257,296,194,white);
  text(v?.name||'Aucun dépôt',25,280,24,ink,'left',166);
  text(v?p0(v.price)+' p.':'',294,280,21,'#93402a','right',104);
  rect(23,296,272,2,'#d7c6bb');
  const sec=Math.ceil(q.next/1000);
  const date=new Date(A.time()+q.remaining);
  const dateLabel=date.toLocaleDateString('fr-FR',{weekday:'short'})+' '+date.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  const maxPay=floor((q.credit+q.remaining*A.rate(p.item,p.program))/A.unit);
  const rows=[['Réserve',q.amount+' p.'],['Rythme',p0(q.full?0:q.speed)+' p. / h'],
   ['Prochaine pièce',q.next?floor(sec/60)+' min '+String(sec%60).padStart(2,'0')+' s':'–'],
   ['Réserve pleine',q.full?'Maintenant':v?dateLabel:'–'],['Total à ce rythme',v?p0(maxPay)+' p.':'–'],['Retrait à la villa',p0(q.coins)+' p.']];
  rows.forEach(([key,value],k)=>{
   text(key,24,311+24*k,19,ink,'left',156);
   text(value,295,311+24*k,20,k?'#295273':'#047050','right',125);
  });
  label(12,462,64,55,'‹',()=>post=(post+2)%3,false,teal,28);
  label(80,462,160,55,'Tous les PC',back,true);
  label(244,462,64,55,'›',()=>post=(post+1)%3,false,teal,28)
 }
 function bureau(t){
  header('Bureau',false);
  let speed=0,total=0;
  for(let j=0;j<3;j++){
   const p=A.data.pcs[j],q=A.reserve(j),v=AmberJeux.item(p.item),y=92+113*j;
   const on=button(10,y,300,108,()=>{post=j;move(1)});
   total+=q.coins;speed+=q.full?0:q.speed;
   tile(10,y,300,108,on?gold:'#121b39',7);tile(13,y+3,294,99,white,6);
   tile(13,y+3,294,26,p.owned?'#548aca':'#79718a',4);
   rect(13,y+20,294,10,p.owned?'#548aca':'#79718a');
   text('PC 0'+(j+1)+'   '+A.models[j],21,y+17,19,white);
   text(p.owned?A.programs[p.program].name:'Verrouillé',296,y+17,18,'#fff6b8','right',147);
   if(!p.owned){
    text('Disponible chez Alexandre',160,y+52,21,ink,'center');text(A.prices[j]+' pièces',160,y+78,21,'#953a33','center');continue
   }
   tile(20,y+36,54,55,v?.color||sky);tile(23,y+39,48,49,ink);
   if(v)ctx.drawImage(toys.picture(v),22,y+39+round(1.7*sin(t*.004+j)),50,50);
   else text('–',47,y+66,28,white,'center');
   text(v?.name||'Poste libre',82,y+45,20,ink,'left',130);
   text(q.amount+' p.',296,y+45,20,'#17555c','right',80);
   rect(83,y+60,212,9,'#d7c6bb');rect(83,y+60,round(212*q.used/A.cap),9,q.full?'#ea6942':'#23b985');
   text(p0(q.full?0:q.speed)+' / h',82,y+85,19,ink);
   text(q.full?'Pleine':v?time(q.remaining)+' restantes':'En pause',296,y+85,17,q.full?'#b54633':'#435577','right',143)
  }
  tile(10,437,300,80,deep);
  text('À retirer sur place',20,456,21,white);text(p0(total)+' p.',299,456,24,gold,'right',127);
  text('Production',20,483,19,sky);text(p0(speed)+' pièces / h',299,483,19,mint,'right',148);
  text('Touche un PC pour voir le détail',160,505,17,'#a5c7e9','center')
 }
 function portfolio(){
  const bill=A.overview();
  header('Portefeuille',true);
  keycap(10,91,300,99,'#fff3cd','#d88363');
  text('Valeur actuelle',24,111,20,plum);text(p0(bill.total)+' p.',296,112,26,plum,'right',153);
  text('Mise totale',24,137,19,'#755169');text(p0(bill.amount)+' p.',296,137,20,plum,'right',136);
  text('Gain ou perte',24,162,20,plum);text(delta(bill.net)+' p.',296,163,23,accent(bill.net),'right',151);
  let u=15;
  for(const g of bill.groups){
    const w=bill.amount?round(290*g.amount/bill.amount):0;
    if(w>0)rect(u,190,w,7,A.market.stocks[g.i].color);
    u+=w
  }
  bill.groups.forEach((g,j)=>{
    const y=207+65*j,s=A.market.stocks[j];
    const on=button(10,y,300,61,()=>{
      if(!g.count){detail=true;summary=false;i=j;span=s.zoom??1;probe=-1;candle=advanced=false;move();return}
      sector=j;summary=false;tab=1;page=0;move(3)
    });
    keycap(10,y,300,61,on?'#fff39c':g.count?'#fff1d2':'#dfcee0',g.count?'#d18469':'#926683',on);
    badge(j,22,y+10);
    text(s.short,65,y+17,21,plum,'left',107);
    text(g.count?g.count+(g.count===1?' achat':' achats'):'Voir le cours',65,y+36,17,'#795266');
    text(g.count?p0(g.total)+' p.':S.price(g.price),280,y+17,21,plum,'right',130);
    if(g.count)text(delta(g.net)+' p.',280,y+36,18,accent(g.net),'right',124);
    text('›',297,y+26,26,'#994753','center')
  });
  label(10,472,300,46,'Retour aux cours',back)
 }
 function courses(){
  A.market.stocks.forEach((s,j)=>{
   const y=136+j*82;
   card(y,button(10,y,300,76,()=>{i=j;detail=true;span=s.zoom??1;probe=-1;candle=advanced=false;move()}));
   medallion(j,18,y+12,false);
   text(s.short,70,y+27,22,plum,'left',60);text(s.code+' · 1 h',70,y+47,17,'#915161','left',61);
   tile(132,y+12,82,46,'#ffecc5');tile(134,y+14,78,40,'#293350');
   const v=S.graph(small.getContext('2d'),j,{span:1,mini:true});
   ctx.drawImage(small,136,y+16,74,36);
   text(S.price(v.p),296,y+24,24,ink,'right',80);text(S.pct(v.pct),296,y+48,19,accent(v.pct),'right',80)
  });
  const bill=A.overview(),on=button(10,465,300,55,()=>{summary=true;move()});
  keycap(10,465,300,55,on?'#fff4ad':'#ffce87','#ce764e',on);
  text('Portefeuille',23,487,23,plum);
  text(bill.count?delta(bill.net)+' p.':'Voir le bilan',277,487,21,accent(bill.net),'right',129);
  text('›',295,487,28,plum,'center')
 }
 function company(){
  header('Cours',true);
  const market=A.market,s=market.stocks[i],t=A.tick();
  text(s.name,16,104,24,white,'left',216);text(advanced?s.style:S.labels[span],304,104,19,sky,'right',79);
  const p=track?A.current(edit):null;
  const info=S.graph(graph.getContext('2d'),i,{span,candle,hover:probe,entry:p?.entry,side:p?.side,simple:!advanced,events:false});
  tile(10,119,300,166,'#cc856f');tile(10,117,300,166,shell);ctx.drawImage(graph,16,125,288,154);
  text(S.price(info.p),18,309,29,white);text(S.pct(info.pct),301,308,24,tint(info.pct),'right',130);
  if(advanced){
   S.labels.forEach((v,j)=>label(10+60*j,331,58,39,v,()=>span=j,span===j,teal,17));
   label(11,378,95,40,'Courbe',()=>candle=false,!candle);label(112,378,95,40,'Bougies',()=>candle=true,candle);
   label(213,378,96,40,'Retour',back,false,'#54406a');
  }else{
   label(12,334,296,45,'Détails de la courbe',()=>{advanced=true;move(span)});
   label(12,385,296,39,track?'Retour aux seuils':'Retour aux cours',back,false,'#304b74')
  }
  const on=button(16,125,288,154,()=>probe=probe<0?.5:-1,
   d=>probe=max(0,min(1,(probe<0?.5:probe)+d/60)),x=>probe=max(0,min(1,(x-16)/288)));
  if(on){rect(15,120,289,3,gold);rect(15,278,289,3,gold)}
  if(track){
   if(p){
    const summary=A.value(p,info.p);
    text((p.side===1?'Hausse':'Baisse')+' à '+S.price(p.entry),16,448,21,sky);
    text(S.pct(summary.pct),301,448,22,tint(summary.net),'right');
    text('Mise  '+p0(p.amount)+' p.',16,476,21,white,'left',159);
    text(delta(summary.net)+' p.',301,476,21,tint(summary.net),'right',119);
    text('La ligne jaune marque ton achat.',160,509,18,gold,'center')
   }else text('Placement vendu',160,468,22,gold,'center');
   return
  }
  const held=A.data.positions.filter(p=>p.i===i);
  const total=held.reduce((n,p)=>n+A.value(p,market.price(i,t)).total,0);
  text('Placements',16,448,21,sky);text(held.length,301,448,22,gold,'right');
  text('Valeur',16,476,21,sky);text(p0(total)+' p.',301,476,21,white,'right',178);
  text('Glisse sur la courbe pour lire un prix',160,509,18,mint,'center')
 }
 function story(){
  const p=article,s=A.market.stocks[p.i],effect=AmberPresse.signal(p),v=AmberPresse.review(A,p);
  header('Les actus',true);
  text(s.name,14,100,23,gold,'left',166);text(S.stamp(p.tick,true),306,101,18,white,'right',116);
  keycap(10,119,300,85,effect.wash,'#c79878');
  band(18,124,p.move>0?'Effet positif':p.move<0?'Effet négatif':effect.label,effect);
  text(p.source,295,134,17,effect.ink,'right',173);
  headline(p.headline,20,155,effect.ink,279);
  S.graph(graph.getContext('2d'),p.i,{end:v.end,event:p.tick,duration:45*A.market.minute,paper:true,simple:true,compare:v.before});
  tile(12,207,296,162,'#c27770');ctx.drawImage(graph,16,211,288,154);
  const tone=AmberPresse.signal({move:v.delta}).bright;
  text(v.direction,16,390,24,tone);text(S.pct(v.delta),304,390,24,tone,'right',105);
  text('Avant la nouvelle',16,419,20,white);text(S.price(v.before),304,419,21,white,'right',115);
  text(v.when,16,444,20,white);text(S.price(v.after),304,444,21,white,'right',115);
  label(11,468,298,48,'Retour aux actualités',back)
 }
 function headline(title,x,y,color,width){
  // Équilibrer les deux lignes, même sur les titres aux mots très longs.
  const words=title.split(' ');let cut=1;
  while(cut<words.length-1&&words.slice(0,cut).join(' ').length+words[cut].length/2<title.length/2)cut++;
  text(words.slice(0,cut).join(' '),x,y,19,color,'left',width);
  text(words.slice(cut).join(' '),x,y+18,19,color,'left',width)
 }
 function entries(){
  const news=tab===2,time=A.tick(),list=news?A.market.news(time,32):sector<0?A.activity():A.activity(sector).filter(p=>!p.why);
  const pages=max(1,Math.ceil(list.length/4));page=min(pages-1,page);
  if(!list.length){
   if(sector>=0){
    text('Plus de placement ouvert',160,250,24,white,'center');
    label(14,290,292,52,'Consulter les ventes',()=>{sector=-1;page=0;move(1)});return
   }
   medallion('positions',137,208,false);text('Aucune opération',160,282,24,white,'center');
   text('Rendez-vous chez Dorothée',160,313,20,sky,'center');return
  }
  const visible=list.slice(4*page,4*page+4);
  visible.forEach((p,k)=>{
   const s=A.market.stocks[p.i],y=136+k*82,holding=!p.why;
   const on=button(10,y,300,76,()=>{
    returnRow=3+k;
    if(news){article=p;move();return}
    if(!holding){sale=p;move();return}
    const current=A.current(p.id);
    if(!current){move(1);return}
    edit=p.id;up=current.up;down=current.down;msg='';move()
   });
   card(y,on);
   if(news){
    const effect=AmberPresse.signal(p);
    text(s.short,21,y+15,19,plum);band(89,y+6,effect.label,effect);
    text(S.stamp(p.tick,true),298,y+15,17,'#724d5c','right',115);
    headline(p.headline,21,y+35,effect.ink,278)
   }else{
    const v=holding?A.value(p,A.market.price(p.i,time)):{net:p.pay-p.amount,total:p.pay};
    medallion(p.i,17,y+12,on);
    text(s.short+' · '+(holding?'Achat':'Vente'),68,y+16,20,ink,'left',136);
    text(delta(v.net)+' p.',298,y+16,21,accent(v.net),'right',88);
    text('Mise  '+p0(p.amount)+' p.',68,y+36,18,ink,'left',102);
    text((holding?'Valeur  ':'Reçu  ')+p0(v.total)+' p.',298,y+36,18,ink,'right',120);
    const stops=(p.up?' +'+p.up+' %':'')+(p.down?'  −'+p.down+' %':'');
    const caption=holding?(stops?'Auto.'+stops:(p.side===1?'Hausse':'Baisse')+' · Seuils')+' ›':(A.reasons[p.why]||'Vente')+' ›';
    text(caption,68,y+55,17,holding?'#0c5d61':'#96364a','left',130);
    text(S.stamp(holding?p.start:p.tick,true),298,y+55,16,'#724d5c','right',95);
    if(p.unread)bubble(24,y+12,'!')
   }
  });
  if(!news&&visible.some(v=>v.unread))A.read(visible);
  if(pages>1){
   label(10,470,82,44,'‹',()=>{page=(page+pages-1)%pages;move(tab)},false,teal,26);
   label(228,470,82,44,'›',()=>{page=(page+1)%pages;move(tab)},false,teal,26);
   text((page+1)+' / '+pages,160,492,22,white,'center');
  }else if(sector>=0)label(10,470,300,46,'Retour au portefeuille',back);
  else text(news?'Touche un titre pour lire la suite.':list.some(v=>!v.why)?'Touche un achat pour régler la vente auto.':'Touche une vente pour ouvrir son reçu.',160,488,18,white,'center',289)
 }
 function receipt(){
  const p=sale,r=A.receipt(p);
  header('Reçu de vente',true);
  keycap(10,94,300,359,'#fff6dc','#d39272');
  medallion(p.i,22,106,false);
  text(A.market.stocks[p.i].name,78,119,24,plum,'left',215);
  text(r.direction,78,140,19,'#785167','left',154);
  tile(22,159,276,36,r.net<0?'#ffd3c6':r.net>0?'#bff1d6':'#ebdfce');
  text(r.cause,160,177,22,accent(r.net),'center',262);
  for(const y of [212,308]){
   for(let x=22;x<299;x+=10)rect(x,y,5,2,'#b48476')
  }
  for(const j of [0,1]){
   const y=236+43*j,t=j?p.tick:p.start;
   text(j?'Vente':'Achat',23,y,21,plum);
   if(t)text(S.stamp(t,true),149,y,17,'#845671','center',102);
   text(S.price(j?p.price:p.entry),295,y,22,plum,'right',81)
  }
  const amounts=[['Mise',p.amount],['Reçu',p.pay],[r.label,r.net]];
  amounts.forEach(([name,n],j)=>{
   const y=333+37*j,ink=j===2?accent(n):plum;
   if(j===2)tile(21,y-18,278,39,'#ffe7a4');
   text(name,29,y,j===2?24:21,ink);
   text((j===2?delta(n):p0(n))+' p.',287,y,j===2?25:22,ink,'right',163)
  });
  label(10,466,300,51,'Retour aux achats / ventes',back)
 }
 function thresholds(){
  header('Vente auto.',true);
  const p=A.current(edit);
  if(!p){
   text('Placement déjà vendu.',160,239,24,white,'center');label(38,343,244,48,'Voir les ventes',()=>{edit=0;tab=1;page=0;move(1)});return
  }
  const v=A.value(p,A.market.price(p.i,A.tick()));
  text(A.market.stocks[p.i].short+' · '+(p.side===1?'Hausse':'Baisse'),15,104,25,gold,'left',196);
  text(S.pct(v.pct),302,104,24,tint(v.pct),'right',120);
  text('Mise  '+p0(p.amount)+' p.',16,135,20,sky,'left',146);
  text('Valeur  '+p0(v.total)+' p.',304,135,20,white,'right',142);
  for(const high of [true,false]){
   const y=high?162:269,n=high?up:down,shade=high?mint:red;
   const adjust=d=>{const k=min(high?(p.side<0?99:500):100,max(0,n+d));if(high)up=k;else down=k;msg=''};
   tile(10,y,300,99,'#241b37');tile(12,y+2,296,93,'#584364');rect(20,y+4,280,2,'#806384');
   text(high?'Gain visé':'Perte limite',20,y+18,21,shade);
   if(n){
    const target=A.trigger(p,high?n:-n),above=(high?1:-1)*p.side>0;
    text(target>0?'Cours à '+S.price(target)+(above?' ou plus':' ou moins'):'Seuil impossible',20,y+37,17,white,'left',216)
   }
   text(n?(high?'+':'−')+n+' %':'Inactif',297,y+24,23,white,'right');
   [-10,-1,0,1,10].forEach((d,j)=>label(17+58*j,y+48,55,43,d?(d>0?'+':'')+d:'Off',()=>adjust(d||-n),!d&&!n,teal,20));
  }
  if(msg)text(msg,160,401,21,gold,'center',293);
  else{
   text('Dès qu’un seuil est atteint, tout ce',160,392,19,white,'center',294);
   text('placement est vendu, même hors ligne.',160,413,19,white,'center');
  }
  label(11,467,120,49,'Retour',back);
  label(136,467,173,49,'Enregistrer',()=>{
   if(A.limits(p.id,up,down)){msg='Seuils enregistrés';sfx('trade')}else msg=A.error||'Cette ligne est fermée.'
  },true);
  label(11,427,298,36,'Courbe et prix d’achat',()=>{track=true;i=p.i;probe=-1;span=1;candle=false;move()},false,'#304b74',18)
 }
 function draw(app,t,select){
  setCursor=select;stockApp=app==='bourse';
  if(app==='bureau'){if(post>=0)computer(t);else bureau(t);return}
  if(summary){portfolio();return}
  if(sale){receipt();return}
  if(article){story();return}
  if(track){company();return}
  if(edit){thresholds();return}
  if(detail){company();return}
  header('Bourse',true);
  tabBar();
  if(tab===0)courses();else entries();
 }
 return {icon,draw,reset,back}
}
