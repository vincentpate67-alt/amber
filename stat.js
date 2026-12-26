'use strict';
// Durées en secondes, distances en mètres. Jamais de coordonnées de téléportation.
function AmberStat(warn,adventure,missions,signal=()=>{},lake=()=>AmberLac.fresh()){
 const key='amber-village-stat', data={
   time:0,distance:0,jump:0,dash:0,earned:0,spent:0,V:0,P:0,C:0,
   businessCost:0,stations:0,software:0,passive:0,trades:0,invested:0,closed:0,sold:0,automatic:0,winsMarket:0,swims:0,baignades:0,bells:0,
   sown:0,waterings:0,harvests:0,gardenCoins:0,seedCost:0,
   keyCost:0,lootCoins:0,casinoCost:0,casinoPay:0,roulette:0,blackjack:0,slots:0,boxes:0,kept:0,
   footTries:0,footWins:0,footCoins:0,footBest:0,steals:0,
   basketTries:0,basketWins:0,basketCoins:0,basketBest:0,dunks:0,swishes:0,threes:0
 };
 let session=0,dirty=false,delay=0,loaded=false,notified=false;
 try{
   const old=JSON.parse(localStorage.getItem(key));
   if(old&&typeof old==='object'){
     for(const k of Object.keys(data))if(Number.isFinite(old[k])&&old[k]>=0)data[k]=old[k];
     loaded=true;
   }
 }catch{}
 function flush(){
   if(!dirty)return;
   try{localStorage.setItem(key,JSON.stringify(data));dirty=false}
   catch{if(!notified){notified=true;warn('Les statistiques restent en mémoire pour cette session.')}} 
 }
 function init(coins,owned){
   if(loaded)return;
   // Reconstitue le minimum connu sur les anciennes sauvegardes.
   for(const id of owned){
     const item=AmberCatalogue.byId[id];
     if(item?.price>0){data[item.cat]++;data.spent+=item.price}
   }
   data.earned=coins+data.spent;loaded=dirty=true;flush();
 }
 function erase(){
   for(const k of Object.keys(data))data[k]=0;
   session=delay=0;loaded=dirty=true;notified=false;
   flush();
   return !dirty;
 }
 function tick(dt){
   session+=dt;data.time+=dt;delay+=dt;dirty=true;
   if(delay>=5){delay=0;flush()}
 }
 function count(k,n=1){
   data[k]+=n;dirty=true;
   if(k==='swims')signal('bain');else if(k==='bells')signal('cloche')
 }
 function paid(cat,n){count(cat);count('spent',n);flush()}
 function score(game,coins,streak,dunk,swish,points){
   count(game+'Wins');count(game+'Coins',coins);
   data[game+'Best']=Math.max(streak,data[game+'Best']);
   if(dunk)count('dunks');
   if(swish)count('swishes');
   if(game==='basket'&&points===3)count('threes');
 }
 const num=n=>Math.floor(n).toLocaleString('fr-FR');
 const time=t=>num(t/3600)+' h '+String(Math.floor(t/60)%60).padStart(2,'0')+' min '+String(Math.floor(t)%60).padStart(2,'0')+' s';
 const pct=k=>data[k+'Tries']?Math.round(100*data[k+'Wins']/data[k+'Tries'])+' %':'—';
 function sheet(i){
   const d=data;
   switch(i){
     case 10:{
       const q=lake();
       return ['Lac de Fabien','Poissons pêchés',num(q.total),[
        ['Espèces vues',q.best.filter(Boolean).length+' / '+AmberLac.fish.length],
        ['Record de poids',q.total?AmberLac.weight(Math.max(...q.best)):'—'],
        ['Série sans raté',num(q.longest)],['Légendaires',num(q.legend)],
        ['Prises vendues',num(q.sold)],['Pièces gagnées',num(q.earned)],['Baignades',num(d.baignades)]]]
     }
     case 9:{
       const q=missions();
       return ['Chez César','Quêtes finies',num(q.total),[
        ['Acceptées',num(q.accepted)],['Difficiles et plus',num(q.hard)],['Journées finies',num(q.days)],['Série actuelle',num(q.streak)+' j'],
        ['Meilleure série',num(q.best)+' j'],['Pièces gagnées',num(q.earned)],['Campement',CarnetCesar.lvls.filter(k=>q.total>=k).length+' / 7']]]
     }
     case 0:return ['Carnet de voyage','Temps de jeu',time(d.time),[
       ['Session en cours',time(session)],['Distance à pied',d.distance<1000?num(d.distance)+' m':(d.distance/1000).toFixed(2).replace('.',',')+' km'],
       ['Sauts',num(d.jump)],['Dashs',num(d.dash)],['Pièces gagnées',num(d.earned)],['Pièces dépensées',num(d.spent)]]];
     case 1:return ['Vestiaire','Achats',num(d.V+d.P+d.C),[
       ['Visage et tête',num(d.V)],['Paires de chaussures',num(d.P)],['Cocons',num(d.C)],['Pièces dépensées',num(d.spent-d.seedCost-d.casinoCost-d.keyCost-d.businessCost-missions().spent)]]];
     case 2:return ['Football','Buts',num(d.footWins),[
       ['Frappes',num(d.footTries)],['Réussite',pct('foot')],['Meilleure série',num(d.footBest)],['Interceptions',num(d.steals)],['Pièces gagnées',num(d.footCoins)]]];
     case 7:return ['Villa','Pièces générées',num(d.passive),[
       ['Postes acquis',num(d.stations+1)+' / 3'],['Logiciels achetés',num(d.software)],['Baignades',num(d.swims)],
       ['Hors placements',num(d.businessCost-d.invested)+' pièces']]];
     case 8:return ['Bourse','Résultat réalisé',(d.sold>d.closed?'+':'')+num(d.sold-d.closed),[
       ['Achats',num(d.trades)],['Pièces investies',num(d.invested)],['Encore en jeu',num(d.invested-d.closed)],
       ['Ventes gagnantes',num(d.winsMarket)],['Clôtures auto.',num(d.automatic)],['Coups de cloche',num(d.bells)]]];
     case 6:{
       const a=adventure(),sum=arr=>arr.reduce((v,n)=>v+n,0);
       return ['Grotte','Victoires',num(sum(a.wins)),[
        ...AmberGardiens.slice(0,a.wins.slice(0,5).every(n=>n>0)?6:5).map((b,i)=>[b.name+'  × '+num(a.wins[i]),AmberTempsDuel(a.best[i])]),
        ['Défaites',num(sum(a.lost))],['Pièces des coffres',num(d.lootCoins)]]];
     }
     case 5:return ['Casino','Bilan en pièces',(d.casinoPay>d.casinoCost?'+':'')+num(d.casinoPay-d.casinoCost),[
       ['Mains terminées',num(d.blackjack)],['Roulette',num(d.roulette)],['Machine à sous',num(d.slots)],['Caisses ouvertes',num(d.boxes)],['Pièces versées',num(d.casinoCost)],['Pièces reçues',num(d.casinoPay)]]];
     case 4:return ['Potager','Récoltes',num(d.harvests),[
       ['Graines semées',num(d.sown)],['Arrosages utiles',num(d.waterings)],['Pièces gagnées',num(d.gardenCoins)],['Pièces dépensées',num(d.seedCost)]]];
     case 3:return ['Basket','Paniers',num(d.basketWins),[
       ['Tirs',num(d.basketTries)],['Réussite',pct('basket')],['Meilleure série',num(d.basketBest)],['Dunks',num(d.dunks)],['Trois points',num(d.threes)],['Sans toucher le cercle',num(d.swishes)],['Pièces gagnées',num(d.basketCoins)]]];
   }
 }
 window.addEventListener('pagehide',flush);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
 return {init,erase,tick,count,score,paid,flush,sheet,value:key=>Math.floor(data[key]||0)};
}
