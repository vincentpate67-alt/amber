'use strict';
// Quatre entreprises du village. Une cotation toutes les 5 secondes.
// Le carnet ne conserve que la graine et les positions. Un graphique consulté
// après une absence retrouve exactement les cotations utilisées par les ordres.
function AmberCours(seed,fastFrom=0){
 const stocks=[
  {code:'ANT',name:'Jardin d’Antoine',short:'Jardin',color:'#9cdd69',style:'Paisible',base:48,w:[.26,.105,.051,.022,.012,.004,.0015],effect:.033},
  {code:'CHA',name:'Casino de Charles',short:'Casino',color:'#ff9cac',style:'Agité',base:137,w:[.24,.222,.17,.13,.083,.045,.02],effect:.13},
  {code:'KGN',name:'Basket de Kevin',short:'Basket',color:'#ffb55e',style:'Tendance',base:96,w:[.29,.17,.111,.065,.037,.014,.006],effect:.07},
  {code:'ABO',name:'Foot d’Aboubakar',short:'Foot',color:'#65cfff',style:'Vif',zoom:0,base:67,w:[.185,.147,.128,.09,.06,.025,.011],effect:.095}
 ];
 const stories=[
  [
   ['Les trèfles à cinq feuilles envahissent les bouquets de mariage','Antoine vend toute sa récolte avant le petit déjeuner','La sauge givrée devient le parfum du village','La mandragore remporte le prix du public','Un jardin suspendu commande neuf mille perce-neige','Les orties trouvent preneur auprès des fabricants de pulls','Les arrosoirs sans fond se vendent comme des petits pains','Une graine oubliée donne deux orchidées'],
   ['Le gel colle les étiquettes aux mauvais pots','Une marmotte réquisitionne la serre pour sa sieste','Antoine plante les factures à la place des graines','Les mandragores chantent faux, les voisins protestent','Un concours de tonte écourte la saison des trèfles','Une bourrasque expédie le pollen dans le salon','Plus de sauge au marché après une erreur de panier','Le livreur de terre confond les neuf parcelles']
  ],[
   ['Charles inaugure une table sur patins','Affluence record autour de la roulette','Les jetons dorés font un tabac chez les collectionneurs','Une soirée rock remplit le casino','Les touristes se ruent sur les caisses à dix pièces','Les ventes de chocolat battent celles des jetons','Le tournoi de blackjack affiche complet','Le casino vend son vieux tapis à prix d’or'],
   ['Trois jackpots en deux minutes, Charles cherche la monnaie','Une cacahuète bloque la roulette','La bille disparaît dans une bouche de chauffage','La banque perd un duel contre un bébé','Les cartes collent depuis l’incident du chocolat','Charles paie ses fournisseurs en hochets','Une panne de néons fait fuir les habitués','Le coffre refuse de reconnaître la nouvelle coupe de Charles']
  ],[
   ['Kevin réussit son premier dunk à ski','Les baskets de Kevin sont en rupture de stock','La finale sous les flocons affiche complet','Un panier à reculons bat le record de vues','Le maillot 67 séduit les collectionneurs','Le club signe un contrat de ballons chauffants','La tribune nord gagne deux rangées de bonnets','Les jeunes du village remportent la coupe'],
   ['Les filets de Kevin finissent en hamacs','Un ballon dégonflé reporte la finale','Une congère couvre la ligne des trois points','La mascotte démissionne après un dunk','Le tableau des scores reste bloqué sur 67','Les ballons rebondissent jusque dans la forêt','Une tyrolienne emporte le panneau publicitaire','Kevin commande deux cents chaussures gauches']
  ],[
   ['Aboubakar arrête trois tirs les yeux fermés','Un retourné acrobatique remplit les tribunes','Les écharpes du club se vendent jusqu’à la grotte','Un but depuis la cage adverse fait le tour du village','Le club signe un gardien remplaçant en neige','Le nouveau maillot se vend dès l’échauffement','Le derby des lutins bat un record d’affluence','Le stade ouvre sa tribune chauffée'],
   ['Aboubakar plonge du mauvais côté en finale','Un poteau se prend pour un sapin','Les crampons livrés sont des chaussons','La neige efface le point de penalty','Le ballon du match flotte dans la piscine','Le gardien s’endort pendant la séance de tirs','Un tacle arrache la moitié de la pelouse','Le club égare son bus entre les deux cages']
  ]
 ];
 const sources=['La Gazette','Radio Flocon','Le Télégraphe','L’Écho du soir','Journal des pistes','Le Cristal'];
 const step=AmberCours.step,minute=60000/step,period=32*1440*minute,stride=30*minute;
 // Conserver les tendances historiques. Le rythme propre à chaque activité
 // se joue sur 90, 20 et 5 secondes, indépendamment des nouvelles.
 const scales=[23040,5760,960,192,32,6,1],pulses=[18,4,1];
 const motion=[[.005,.002,.001],[.039,.016,.006],[.023,.009,.0035],[.068,.032,.011]];
 const ratio=15000/step,original=period/ratio;
 const mod=(a,b)=>a-b*Math.floor(a/b);
 function random(n){
  let x=(n^seed)|0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
  return ((x^(x>>>16))>>>0)/4294967296;
 }
 // Une dépêche par demi-heure, pour un secteur différent à chaque fois.
 const offset=seed&3,sector=k=>mod(k+offset,4);
 function shock(k){
  const n=mod(k,period/stride)+280000;
  return (random(n)<.5?-1:1)*(.58+random(n+9000)*.81);
 }
 // Les brèves n’entrent pas dans le calcul des prix. Même graine, mêmes
 // cours et mêmes ordres exécutés pour les sauvegardes existantes.
 const briefs=[
  ['Antoine baptise son arrosoir Aristide','Un bonnet minuscule coiffe le plus grand trèfle','Le jardinier repeint le manche de sa bêche'],
  ['Charles retrouve son médiator dans la caisse','La croupière du soir change de nœud papillon','Un flocon se pose sur le zéro de la roulette'],
  ['Kevin trie ses lacets par couleur','Un rouge-gorge choisit le panier nord pour la nuit','Le club hésite entre deux nuances de bleu'],
  ['Aboubakar dessine un sapin dans la neige','Les deux poteaux mesurent toujours la même taille','Le gardien rebaptise son bonnet Porte-bonheur']
 ];
 function news(t,count=10,filter=-1){
  const rows=[];
  for(let k=Math.floor(t/stride);rows.length<count;k--){
   const interlude=k*stride+stride/2;
   if(interlude<=t&&mod(k,4)===1){
    const j=sector(Math.floor(k/4)+1),titles=briefs[j];
    if(filter<0||filter===j){
     rows.push({tick:interlude,i:j,move:0,headline:titles[Math.floor(random(k+7510)*titles.length)],source:'Échos du village'});
     if(rows.length===count)break
    }
   }
   const i=sector(k);if(filter>=0&&filter!==i)continue;
   const move=shock(k),n=mod(k,period/stride);
   const options=stories[i][+(move<0)];
   rows.push({tick:k*stride,i,move,headline:options[Math.floor(random(n+81000)*options.length)],source:sources[Math.floor(random(n+91000)*sources.length)]});
  }
  return rows;
 }
 function wave(t,scale,base,len){
  const u=t/scale,a=Math.floor(u),f=u-a;
  const x=random(base+a),y=random(base+(a+1)%(len/scale));
  return 2*(x+(y-x)*f*f*(3-2*f))-1;
 }
 const cache=stocks.map(()=>new Map());
 const era=t=>!fastFrom||t>=fastFrom+minute?2:t<=fastFrom?0:1;
 function price(i,t){
  const phase=era(t),s=stocks[i],tick=mod(t,period);
  const sample=phase?tick:tick-tick%ratio;
  const page=(sample+(phase?0:period))>>8,j=sample&255;
  // La première minute après mise à jour est unique, hors cache périodique.
  let block;
  if(phase!==1){
   block=cache[i].get(page);if(!block)cache[i].set(page,block=new Uint32Array(256));
   if(block[j])return block[j];
  }
  const time=sample/ratio;
  let log=0;
  for(let k=0;k<scales.length;k++)log+=s.w[k]*wave(time,scales[k],i*3000000+k*300000,original);
  const last=Math.floor((time/120+offset-i)/4)*4+i-offset;
  const age=time-last*120;
  log+=s.effect*shock(last)*(.44+.56*Math.min(1,age/(i===0?90:18)))*Math.pow(1-age/480,2);
  if(phase){
   let delta=0;
   for(let k=0;k<pulses.length;k++)delta+=motion[i][k]*wave(tick,pulses[k],14000000+i*2000000+k*600000,period);
   log+=delta*(phase===2?1:(t-fastFrom)/minute);
  }
  const value=Math.round(100*s.base*Math.exp(log));
  if(block)block[j]=value;
  return value;
 }
 // Les ordres sur une même société partagent les mêmes extrema. Il suffit de
 // vérifier deux cours pour écarter un bloc entier, même après un long arrêt.
 const bounds=stocks.map(()=>new Uint32Array(4*(period>>8)));
 function firstHit(i,first,end,reason,p){
  if(fastFrom&&first<=fastFrom){
   const hit=scan(i,first,Math.min(end,fastFrom,first+period-1),reason,p);
   if(hit)return hit;
   first=fastFrom+1
  }
  const cycleStart=fastFrom?Math.max(first,fastFrom+minute):first;
  return scan(i,first,Math.min(end,cycleStart+period-1),reason,p)
 }
 function scan(i,first,limit,reason,p){
  const tab=bounds[i];
  for(let t=first;t<=limit;){
   if(!(t&255)&&limit-t>=255&&era(t)===era(t+255)){
    const idx=2*((mod(t,period)+(era(t)?0:period))>>8);
    if(!tab[idx+1]){
     let low=Infinity,high=0;
     for(let k=t;k<t+256;k++){
      const v=price(i,k);low=Math.min(low,v);high=Math.max(high,v)
     }
     tab[idx]=low;tab[idx+1]=high
    }
    if(!reason(p,tab[idx])&&!reason(p,tab[idx+1])){t+=256;continue}
   }
   const v=price(i,t),why=reason(p,v);
   if(why)return {p,tick:t,price:v,amount:p.amount,why};
   t++
  }
 }
 const change=(p,q)=>100*(p-q)/q;
 // Bornes exactes de chaque bougie, y compris les mèches.
 function chart(i,t,span=60*minute,bars=60){
  const points=[];
  let from=t-span,prev=price(i,from);
  for(let k=1;k<=bars;k++){
   const a=t-span+Math.round(k*span/bars);
   let low=prev,high=prev,close=prev;
   for(let b=from+1;b<=a;b++){close=price(i,b);low=Math.min(low,close);high=Math.max(high,close)}
   points.push({tick:a,open:prev,low,high,close});prev=close;from=a;
  }
  return points;
 }
 return {stocks,step,minute,period,news,price,chart,change,firstHit};
}
AmberCours.step=5000;
