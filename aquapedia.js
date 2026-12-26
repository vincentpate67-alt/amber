'use strict';
// Galerie du lac. Les poissons partagent les mêmes miniatures que la vitrine.
function AmberAquapedia({ctx,tile,rect,text,glyph,pixel,button,cash,toys,focus}){
 const E=AmberLac,ink='#232843',ivory='#fff6d8',gold='#ffd86e',blue='#216490';
 const sprite=['.............','.....kk......','....kyyk...wk','..kkkyykk..k.','kkkroooowkk..','kyoroooowkk..','kooooowwwkwk.','kyowwwwwwwk..','kkkwwwwwkk...','...kkkyyk..w.','..w...kk..kk.','.www..wwwww..','....ww.......'];
 const colors={k:ink,r:'#f0504a',y:gold,o:'#ff9745',w:'#fffded'};
 let selected=0,stamp=0;
 const data=()=>cash.data.lake;
 function icon(x,y){pixel(sprite,x-19,y-22,3,colors)}
 function select(i){
  if(selected!==i){stamp=performance.now();selected=i}
  focus(i)
 }
 const reset=()=>select(E.top(data())[0]?.fish??0);
 const move=d=>select((selected+d+20)%20);
 function draw(t){
  const d=data(),n=d.best.filter(Boolean).length,f=E.fish[selected],g=d.best[selected],change=Math.min(1,Math.max(0,(t-stamp)/203));
  rect(0,32,320,496,'#b3e8ec');
  for(let i=0;i<14;i++)for(let j=0;j<12;j++)if((i+j)%2===0)rect(j*28,62+i*34,28,34,'#c1eeee');
  rect(0,33,320,43,ink);glyph('back',23,55,3,ivory);
  text('Aquapedia',58,56,30,ivory);tile(221,41,87,27,'#376d85');
  text(n+' / '+E.fish.length,264,55,22,gold,'center');
  tile(11,86,298,228,ink,9);tile(14,89,292,218,ivory,7);
  tile(19,94,282,133,blue,7);
  ctx.save();ctx.beginPath();ctx.rect(21,96,278,129);ctx.clip();
  const grad=ctx.createLinearGradient(0,94,0,218);grad.addColorStop(0,'#5bced6');grad.addColorStop(1,'#205382');
  rect(18,96,280,130,grad);
  for(let i=0;i<12;i++){
   const x=(i*93)%277+24,y=213-(t*.027+36*i)%103;
   rect(x,y,4,4,'#a7f6f7');rect(x+1,y+1,2,2,blue);
   rect(x,101+(i*29)%26,16+i%4*5,3,'#9be9f3')
  }
  for(let i=0;i<40;i++)rect(20+i*7,218-4*Math.sin(i*.62),8,18,'#327383');
  ctx.translate(22*(1-change)**2,0);
  if(f){
   const it=E.item(E.idFor(selected,g||f.min));
   if(!g)ctx.filter='brightness(.31) saturate(.66)';
   ctx.drawImage(toys.picture(it,g?.00069*t:-.431),82,82+Math.sin(t*.003)*3,156,156);
   ctx.filter='none';
   if(!g)text('?',159,161,39,ivory,'center');
   tile(24,100,64,23,ink);text('N° '+String(selected+1).padStart(2,'0'),56,112,19,ivory,'center');
   tile(201,197,92,24,ink);text(E.ranks[f.tier],247,210,19,E.colors[f.tier],'center',85)
  }else{
   text('Carnet de bord',160,122,28,ivory,'center');
   text(d.total+' prises',160,160,29,gold,'center');
   text(d.sold+' vendues · '+d.earned+' pièces',160,191,21,ivory,'center')
  }
  ctx.restore();
  text(f?g?f.name:'Espèce inconnue':'Série record',160,246,26,ink,'center',271);
  if(f){
   text(E.sectors[f.sector],27,272,20,blue,'left',136);
   text(g?d.counts[selected]+' prise'+(d.counts[selected]>1?'s':''):'À découvrir',290,272,20,blue,'right',118);
   text(g?'Record   '+E.weight(g):'Cherche la zone '+['verte','bleue','violette','rose','dorée'][f.tier],160,294,21,ink,'center')
  }else{
   text(d.longest+' prises de suite',160,270,23,ink,'center');
   text('Canne   '+E.rods[d.rod].name,160,292,21,blue,'center')
  }
  for(let i=0;i<20;i++){
   const x=12+i%5*60,y=321+Math.floor(i/5)*50;
   const on=button(x,y,56,47,()=>select(i)),found=d.best[i],sel=selected===i;
   tile(x,y+2,56,46,ink,6);tile(x+2,y,52,43,sel?gold:on?'#fffbd9':'#6aaac2',6);
   tile(x+4,y+3,48,36,found||i===19?ivory:sel?'#775471':'#396992',4);
   if(i===19){rect(x+13,y+10,25,24,blue);for(let n=0;n<3;n++)rect(x+18,y+14+n*6,15,2,ivory)}
   else{
    if(found)ctx.drawImage(toys.picture(E.item(E.idFor(i,found))),x+7,y-1,44,44);
    else text('?',x+28,y+20,26,'#d4f4f2','center');
    rect(x+10,y+36,36,4,E.colors[E.fish[i].tier])
   }
  }
 }
 return {draw,icon,move,reset}
}
