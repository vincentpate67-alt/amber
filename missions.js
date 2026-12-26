'use strict';
// Un code stable par objectif. Les anciens lots ne dépendent ni de l’ordre des lignes,
// ni des compteurs de carrière. Chaque signal provient d'une action réellement terminée.
const CarnetCesar=(()=>{
 const list=[];
 function family(zone,entries){
  for(const [code,label,goal,pay,event=code,rule='sum',cost=0] of entries){
   const tier=pay<=10?0:pay<=25?1:pay<80?2:3;
   list.push({zone,code,label,goal,pay,event,rule,cost,tier})
  }
 }
 family('foot',[
  ['but','Marquer un but',1,5],['buteur','Marquer 5 buts',5,15,'but'],
  ['serie3','3 buts de suite',3,20,'but','run'],['lucarne','But en lucarne',1,15],
  ['butLibre','But sans visée',1,15],['pivot','But après un 360°',1,25],
  ['loin','D’un but à l’autre',1,35],['evasif','Esquiver puis marquer',1,20],
  ['trio','3 bonus sur un but',1,40],['serie5','5 buts de suite',5,45,'but','run'],
  ['gauche','Marquer côté gauche',1,10],['droite','Marquer côté droit',1,10],
  ['ras','But à ras de terre',1,15],['butDouble','2 buts sans visée',2,30,'butLibre'],
  ['zones','Marquer des 2 côtés',2,25,'cote','distinct']
 ]);
 family('basket',[
  ['panier','Marquer un panier',1,5],['dunks','3 dunks',3,15,'dunk'],
  ['trois','Un tir à 3 points',1,15],['cinq','Marquer 5 paniers',5,20,'panier'],
  ['sans','Panier sans visée',1,20],['suite','3 paniers de suite',3,30,'panier','run'],
  ['cercles','Marquer aux 2 paniers',2,15,'cercle','distinct'],
  ['planche','Panier avec panneau',1,15],['vol','Dunk après dash aérien',1,20],
  ['tireur','3 tirs à 3 points',3,35,'trois'],['quinze','Marquer 15 points',15,30,'point'],
  ['seriePan','5 paniers de suite',5,50,'panier','run'],['dunk','Réussir un dunk',1,10],
  ['deux','Un tir à 2 points',1,10],['six','Marquer 6 points',6,15,'point'],
  ['loinPan','3 points sans visée',1,40]
 ]);
 family('peche',[
  ['poisson','Pêcher 2 poissons',2,5],
  ['remous','Pêcher dans un remous',1,10],
  ['pecheDeux','Pêcher dans 2 zones',2,10,'secteurLac','distinct'],
  ['bellePrise','2 prises rares ou mieux',2,15],
  ['grosPoisson','Sortir un gros poisson',1,15],
  ['ventePoisson','Vendre pour 20 pièces',20,15],
  ['tourLac','Pêcher dans les 3 zones',3,20,'secteurLac','distinct'],
  ['remousTrois','3 prises dans les remous',3,25,'remous'],
  ['bourriche','Pêcher 10 poissons',10,35,'poisson'],
  ['grandLarge','5 prises rares ou mieux',5,35,'bellePrise']
 ]);
 family('jardin',[
  ['ortie','Planter 3 orties',3,5,'ortie','sum',30],['eau','Arroser 5 fois',5,5],
  ['cueillette','Récolter 3 plantes',3,10,'fruit'],['semer','Semer 7 graines',7,15,'semis','sum',70],
  ['varier','Semer 3 espèces',3,15,'espece','distinct',65],['plein','Remplir les 9 carrés',1,20,'plein','sum',10],
  ['rare','Récolte rare ou mieux',1,20],['epique','Épique ou 12 récoltes',12,40,'fruitsEpique'],
  ['arroser','10 arrosages',10,10,'eau'],['sec','5 récoltes sans eau',5,20],
  ['cent','100 pièces de récoltes',100,20,'valeur'],
  ['melange','Récolter 3 espèces',3,20,'cueilli','distinct'],
  ['gagnerTemps','Arrosage · gagner 100 s',100,20,'secondes'],
  ['fruit','Faire une récolte',1,5],['potager','6 récoltes',6,15,'fruit'],
  ['trioEau','Arroser 3 carrés',3,10,'arrosoir','distinct']
 ]);
 family('casino',[
  ['vingt','Jouer au blackjack',1,5,'blackjack','sum',1],
  ['mains','Gagner 3 mains',3,20,'main','sum',3],['naturel','Blackjack naturel',1,30,'naturel','sum',10],
  ['rouge','Gagner sur le rouge',1,10,'rouge','sum',1],['noir','Gagner sur le noir',1,10,'noir','sum',1],
  ['slots','5 tours de machine',5,10,'slots','sum',5],['ligne','Une ligne gagnante',1,10,'ligne','sum',1],
  ['boites','Ouvrir 3 caisses',3,10,'boxes','sum',30],['mises','Miser 50 pièces',50,15,'mise','sum',50],
  ['net','Casino · bénéfice 30',30,25,'benefice','net',10],
  ['tables','Essayer les 4 jeux',4,20,'table','distinct',13],
  ['doubleMain','2 mains gagnées de suite',2,20,'main','run',2],
  ['roulette','Jouer à la roulette',1,5,'roulette','sum',1],['paire','Gagner sur pair',1,10,'paire','sum',1],
  ['impair','Gagner sur impair',1,10,'impair','sum',1],['machine','3 combinaisons gagnées',3,25,'ligne','sum',6]
 ]);
 family('grotte',[
  ['boss0','Battre Super Idol',1,15,'boss0','sum',10],['boss1','Battre Tahmed',1,25,'boss1','sum',30],
  ['boss2','Battre Hamta',1,45,'boss2','sum',75],['boss3','Battre Victor',1,65,'boss3','sum',150],
  ['boss4','Battre Allard',1,150,'boss4','sum',300],['duo','2 gardiens différents',2,45,'vaincu','distinct',40],
  ['parfait','Victoire sans dégâts',1,90,'parfait','sum',10],
  ['retour','Renvoyer 3 bouteilles',3,15,'retour','sum',10],
  ['taille','Couper 10 bourgeons',10,20,'taille','sum',75],['bois','Briser le barrage',1,20,'bois','sum',150],
  ['cou','10 coups au cou',10,30,'cou','sum',300],['survie','Gagner avec 1 cœur',1,35,'survie','sum',10],
  ['coffres','Ouvrir 2 coffres',2,35,'coffre','sum',20],['debout','Gagner sans charge au sol',1,30,'debout','sum',10],
  ['bombe','Désamorcer une bombe',1,25,'bombe','sum',150],['coffre','Ouvrir un coffre',1,10,'coffre','sum',10]
 ]);
 family('bourse',[
  ['actions','Investir dans 2 sociétés',2,10,'societe','distinct',2],
  ['vente','Revente bénéficiaire',1,15,'vente','sum',1],['baisse','Gain à la baisse',1,20,'baisse','sum',1],
  ['ventes','3 ventes bénéficiaires',3,30,'vente','sum',3],
  ['marge','Gagner 10 % en Bourse',1,25,'marge','sum',1],['plusValue','15 pièces de plus-value',15,20,'profit','sum',10],
  ['cloche','Sonner la cloche',1,5],['hausse','Gain à la hausse',1,15,'hausse','sum',1]
 ]);
 family('villa',[
  ['revenu','Encaisser 10 pièces',10,10,'revenu'],['depot','Déposer un objet > 100',1,20],
  ['bain','Piquer une tête',1,5],['reserve','Encaisser 25 pièces',25,20,'revenu']
 ]);
 family('boutique',[
  ['P','Acheter des chaussures',1,10],['C','Acheter un cocon',1,10],['V','Acheter un accessoire',1,10],
  ['chic','Achat de plus de 100',1,20]
 ]);
 family('place',[
  ['sapin','Faire 3 tours du sapin',3,10],['boule','Boule de neige sur Porto',1,5],
  ['sapinPhoto','Photographier le sapin',1,5],['chat','Photo de Biscotte',1,10],
  ['noel','Photo de Porto et du sapin',1,15],['bancs','3 bancs différents',3,5,'banc','distinct'],
  ['train','Réveiller le train',1,5],['neige','Viser 2 bonshommes',2,10,'bonhomme','distinct'],
  ['tour','Faire un tour du sapin',1,5,'sapin']
 ]);
 family('balade',[
  ['marche','Marcher 500 mètres',500,10,'metre'],['vif','15 dashs',15,5,'dash'],
  ['triple','5 triples sauts',5,10],['tetes','Rebondir sur 3 PNJ',3,15,'rebond','distinct'],
  ['bataille','Boule de neige sur 3 PNJ',3,10,'neigePNJ','distinct'],
  ['photos','Photographier 3 PNJ',3,15,'portrait','distinct'],['chocolat','Finir un chocolat',1,5],
  ['musique','Écouter 3 titres',3,10,'titre','distinct'],['voisins','Parler à 5 habitants',5,10,'salut','distinct'],
  ['activites','3 sources de gains',3,20,'source','distinct'],
  ['longueur','Faire 3 sauts en longueur',3,5],['mur','5 sauts muraux',5,10],
  ['salto','3 saltos arrière',3,10,'retournement'],['double','10 doubles sauts',10,5,'double'],
  ['envol','8 dashs en l’air',8,10,'aerien'],['graal','3 000 mètres à pied',3000,30,'metre'],
  ['sauts','15 triples sauts',15,30,'triple'],['rencontres','Parler à 8 habitants',8,35,'salut','distinct']
 ]);
 const byCode=new Map(list.map(q=>[q.code,q]));
 const lvls=[5,10,20,30,50,75,100],names=['Couverture','Guirlande','Table de chevet','Fauteuil','Toile doublée','Auvent','Refuge en bois'];
 const primes={3:20,5:35,7:75,14:150,30:300},milestones=Object.keys(primes).map(Number);
 const bonus=streak=>15+(primes[streak]||0);
 return {list,byCode,lvls,names,bonus,milestones}
})();

function AmberMissions({balance,commit,eligible,notify,now=Date.now,rand=Math.random}){
 const {list,byCode,lvls}=CarnetCesar;
 const day=()=>{const d=new Date(now());return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)};
 const blank=()=>({installed:false,day:day(),round:0,rows:[],last:0,streak:0,best:0,days:0,total:0,accepted:0,hard:0,earned:0,spent:0,recent:[]});
 const row=q=>({code:q.code,n:0,seen:[]});
 let data=blank(),serial=0,batch=0,error='',login=true;
 const complete=()=>data.rows.length===3&&data.rows.every(x=>x.n>=byCode.get(x.code).goal);
 function level(){let i=0;while(i<lvls.length&&lvls[i]<=data.total)i++;return i}
 function load(raw){
  data=blank();batch++;serial++;login=true;
  if(!raw||typeof raw!=='object')return;
  data.installed=raw.installed===true;
  for(const key of Object.keys(data))if(Number.isSafeInteger(raw[key])&&raw[key]>=0)data[key]=raw[key];
  if(Array.isArray(raw.recent))data.recent=raw.recent.filter(x=>byCode.has(x)).slice(-24);
  if(Array.isArray(raw.rows)&&raw.rows.length===3&&new Set(raw.rows.map(v=>byCode.get(v?.code)?.zone)).size===3&&raw.rows.every(v=>byCode.has(v?.code))){
    data.rows=raw.rows.map(v=>{
     const q=byCode.get(v.code),n=Number.isFinite(v.n)?Math.min(q.goal,Math.max(q.rule==='net'?-1e12:0,v.n)):0;
     return {code:v.code,n,seen:q.rule==='distinct'&&Array.isArray(v.seen)?v.seen.slice(0,q.goal):[]}
    })
  }
 }
 function update(){
  const today=day();
  if(today>data.day){
    data.day=today;data.round=0;data.rows=[];batch++;serial++;login=true;
    if(data.last<today-1)data.streak=0;
    commit(0);
  }
 }
 function check(){
  update();
  if(!login)return;
  login=false;
  if(data.installed&&!data.rows.length)notify('new')
 }
 function transaction(cost,edit){
  if(cost>balance()){error='Il manque '+(cost-balance())+' pièce'+(cost-balance()>1?'s':'');return false}
  const before=data;data={...data,rows:data.rows.slice(),recent:data.recent.slice(),spent:data.spent+cost};
  edit();
  if(!commit(-cost)){data=before;error='Sauvegarde impossible';return false}
  serial++;error='';return true
 }
 function install(){update();return !data.installed&&transaction(50,()=>{data.installed=true})}
 function pick(tier,excluded,cost){
  const pool=list.filter(q=>q.tier===tier&&!excluded.includes(q.zone)&&q.cost<=balance()-cost&&eligible(q,balance()-cost));
  const fresh=pool.filter(q=>!data.recent.includes(q.code)),options=fresh.length?fresh:pool;
  return options[Math.floor(rand()*options.length)]
 }
 function take(paid=false){
  update();
  if(paid?(!data.installed||!complete()):data.rows.length>0)return false;
  const cost=paid?10:0,selected=[];
  if(balance()<cost){error='Il faut 10 pièces';return false}
  // Tirer le défi en premier pour toujours garder une option gratuite même sans solde.
  for(const tier of [rand()<.09?3:2,1,0]){
    const excluded=selected.map(q=>q.zone);
    const q=pick(tier,excluded,cost)||(tier===3&&pick(2,excluded,cost));
    if(!q){error='Aucun lot disponible';return false}
    selected.unshift(q)
  }
  const ok=transaction(cost,()=>{
    data.round++;data.rows=selected.map(row);data.accepted+=3;
    data.recent=data.recent.concat(selected.map(q=>q.code)).slice(-24)
  });
  if(ok){batch++;login=false;notify('take',selected)}
  return ok
 }
 function replace(index,code){
  update();
  const old=data.rows[index],q=byCode.get(old?.code);
  if(!data.installed||!q||old.code!==code||old.n>=q.goal)return false;
  if(balance()<5){error='Il faut 5 pièces';return false}
  const excluded=data.rows.map(r=>byCode.get(r.code).zone);
  const next=pick(Math.min(2,q.tier),excluded,5)||pick(Math.min(2,q.tier),excluded.filter(z=>z!==q.zone),5);
  if(!next||next===q){error='Aucun remplacement';return false}
  const ok=transaction(5,()=>{
   data.rows[index]=row(next);data.recent=data.recent.concat(next.code).slice(-24);data.accepted++
  });
  if(ok){batch++;notify('change',next)}
  return ok
 }
 function apply(key,value,notices){
  for(let i=0;i<data.rows.length;i++){
   const prev=data.rows[i],q=byCode.get(prev.code);
   if(q.event!==key||prev.n>=q.goal)continue;
   const r={...prev};
   if(q.rule==='distinct'){
    if(r.seen.includes(value))continue;
    r.seen=r.seen.concat(value);r.n=r.seen.length
   }else if(q.rule==='run'&&value===0)r.n=0;
   else r.n=Math.min(q.goal,r.n+value);
   if(!Number.isFinite(r.n)||r.n===prev.n)continue;
   const oldLevel=level(),won=r.n>=q.goal;
   data={...data,rows:data.rows.slice()};data.rows[i]=r;
   let prize=0,bonus=0;
   if(won){
    data.total++;if(q.tier>=2)data.hard++;
    if(complete()&&data.last!==data.day){
     data.streak=data.last===data.day-1?data.streak+1:1;
     data.days++;data.last=data.day;data.best=Math.max(data.best,data.streak);
     bonus=CarnetCesar.bonus(data.streak)
    }
    prize=q.pay+bonus;data.earned+=prize
   }
   if(won||r.n>prev.n&&(key!=='metre'||!prev.n||Math.floor(prev.n/50)!==Math.floor(r.n/50)))notices.push([won?'win':'progress',q,r.n,bonus,level()>oldLevel?level():0])
  }
 }
 // Un seul enregistrement pour le résultat, toutes les quêtes et leurs primes.
 // Une partie perdue (gain = 0) doit elle aussi effacer son ticket de la sauvegarde.
 function settle(events,gain=null){
  update();
  const before=data,notices=[];
  for(const [key,value] of events)apply(key,value,notices);
  if(before===data&&gain===null)return true;
  if(!commit((gain??0)+(data.earned-before.earned))){data=before;return false}
  if(before!==data)serial++;
  for(const args of notices)notify(...args);
  return true
 }
 function event(key,value=1){
  if(data.rows.some(r=>byCode.get(r.code).event===key))settle([[key,value]])
 }
 return {load,check,update,install,take,replace,event,settle,complete,level,get data(){return data},get batch(){return batch},get serial(){return serial},get error(){return error}}
}

// Ne pas compter les reventes de vieux objets comme des gains de table.
function AmberPartie(send,cost,gain,kind,details){
 if(!['roulette','blackjack','slots','boxes','card'].includes(kind)&&!details?.box)return;
 if(cost)send('mise',cost);
 if(kind!=='card'&&!details?.box){send('table',kind);send(kind)}
 if(gain>0)send('source','casino');
 send('benefice',gain-cost);
 if(kind==='blackjack'){
  for(const hand of details.hands){
   const natural=hand.result==='Blackjack !';
   send('main',natural||hand.result==='Gagné'?1:0);
   if(natural)send('naturel')
  }
 }else if(kind==='roulette'){
  for(const id of new Set(details.stakes.map(s=>s.id))){
   const b=AmberJeux.bets[id];
   if(b.numbers.includes(details.n)){
    const code={Rouge:'rouge',Noir:'noir',Pair:'paire',Impair:'impair'}[b.label];
    if(code)send(code)
   }
  }
 }else if(kind==='slots'&&details.wins.length)send('ligne',details.wins.length)
}

// Les tours se mesurent par déplacement angulaire signé. Faire des allers-retours
// et tourner la caméra ne compte pas. Aucun échantillon pendant une téléportation.
function AmberBalade(T,camera,village,daily,send){
 let walk=0,turn=0,track=-1,listenTime=0,stamp='';
 const point=new T.Vector3(),v=new T.Vector3(),pi=Math.PI;
 function reset(){walk=turn=listenTime=0;track=-1;stamp=''}
 function current(){
  const s=daily.data;
  if(stamp!==daily.batch){walk=turn=listenTime=0;track=-1;stamp=daily.batch}
  return s.rows.length>0
 }
 function step(p,x,z,d){
  if(!current()||d>1.5)return;
  if(p.grounded){
   walk+=d;
   if(walk>=10){walk-=10;send('metre',10)}
  }
  if(p.indoor||p.z< -26){turn=0;return}
  turn+=SnowMotion.angle(Math.atan2(p.x,p.z)-Math.atan2(x,z));
  if(Math.abs(turn)>=2*pi){turn-=Math.sign(turn)*2*pi;send('sapin')}
 }
 function listen(music,dt){
  if(!current()||!music.playing)return;
  if(track!==music.index){track=music.index;listenTime=0}
  if(listenTime<3&&(listenTime+=dt)>=3)send('titre',track)
 }
 // Même cadrage pour le retardateur et les quêtes. On ne compte
 // les sujets qu'à la prise de vue, jamais pendant le compte à rebours.
 function snapshot(p,people,world,posing=false){
  // Les portraits servent aussi aux succès hors des missions de César.
  camera.updateMatrixWorld();
  function visible(x,y,z,tree=false){
   point.set(x,y,z);v.copy(point).project(camera);
   if(v.z< -1||v.z>1||Math.abs(v.x)>.965||Math.abs(v.y)>.96)return false;
   const eye=camera.position,d=point.sub(eye).length();
   if(d<.35||d>48)return false;
   point.normalize();
   return world.cameraDistance(eye.x,eye.y,eye.z,point.x,point.y,point.z,d)>=d-(tree?6.6:.85)
  }
  const tree=!p.indoor&&(visible(0,7,0,true)||visible(0,12,0,true));
  if(!posing&&tree)send('sapinPhoto');
  const cat=village.cat.root;
  if(!p.indoor&&cat.visible&&visible(cat.position.x,cat.position.y+.49,cat.position.z)){
    if(!posing)send('chat');
    else if(Math.hypot(cat.position.x-p.x,cat.position.z-p.z)<8.6)village.cat.portrait()
  }
  for(const npc of people){
    const n=npc.n;
    if(npc.hidden||!visible(n.x,n.y+1.84-.68*(n.sitting||0),n.z))continue;
    if(posing){
      if(npc.distance(p)<7.5)npc.greet?.();
      continue;
    }
    const name=npc.name||(npc.seller?'Jacobin':'Porto');
    send('portrait',name);if(name==='Porto'&&tree)send('noel')
  }
 }
 return {step,listen,snapshot,reset}
}
