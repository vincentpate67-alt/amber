'use strict';
// Le catalogue utilise des identifiants stables, indépendants du texte affiché.
// Un succès appartient à la sauvegarde du village, y compris le reçu de sa prime.
function AmberSucces({commit,alerts,warn}){
 const levels=['Bronze','Argent','Or','Platine','Cosmique'],pay=[5,8,12,18,25];
 const groups=['Football','Basket','Grotte','Jardin','Village','Collection','Affaires','Acrobaties','Pêche'];
 const all=[],index=new Map();
 let source=null,group=0,data,revision=0,pending=0,total=0,dirty=false,delay=0,failed=false,refresh=false;
 const stat=k=>source.stat.value(k),n=k=>data.count[k]||0,seen=k=>data.sets[k]||[];
 const count=k=>()=>n(k),distinct=k=>()=>seen(k).length;
 const outfit=()=>source.shop.outfit;
 const symbols=['Lucarne','Lob','Retourné','360°','Poteau'];
 const dunks=['Classique','Deux mains','Inversé','Éclair'];
 const trades=['Jardin','Casino','Basket','Football'];
 const bets=['rouge','noir','paire','impair'];
 const photos=()=>seen('portraits').length;
 const items=()=>AmberJeux.items.filter(o=>source.cash.data.inventory[o.id]>0||source.accounts.data.pcs.some(p=>p.item===o.id));
 const pcReady=p=>p.owned&&p.item!==null&&p.program===2;
 // Les cinq trophées de débogage ne créent ni chronomètre ni victoire parfaite.
 const defeated=i=>source.quest.data.best[i]>0||source.quest.data.perfect[i]>0;
 const bosses=perfect=>AmberGardiens.map((b,i)=>[i===5&&!source.quest.unlocked?'???':b.name,perfect?source.quest.data.perfect[i]>0:defeated(i)]);
 const list=(labels,k)=>()=>labels.map((v,i)=>[v,seen(k).includes(i)]);
 const coinSeries=()=>['V','P','C'].map(cat=>[AmberCatalogue.categories[cat],AmberCatalogue.lists[cat].filter(x=>x.price&&source.shop.owned.has(x.id)).length]);
 function add(id,icon,level,title,description,goal,read,details=null,secret=false){
  const row={id,icon,level,title,description,goal,read,details,secret,group,reward:pay[level-1]};
  all.push(row);index.set(id,row)
 }
 add('fil','foot',3,'Filet continu','Marque 7 buts de suite sans quitter le terrain.',7,()=>stat('footBest'));
 add('lucarnes','target',2,'Pleine lucarne','Place 8 buts dans la lucarne d’Aboubakar.',8,count('lucarnes'));
 add('distance','boot',3,'D’un but à l’autre','Marque 3 fois depuis la surface opposée.',3,count('distance'));
 add('styles','spark',4,'Tout le répertoire','Marque au moins une fois avec chacun de ces 5 gestes.',5,distinct('styles'),list(symbols,'styles'));
 add('trio','crown',3,'Triple menace','Cumule au moins 3 bonus sur un même but. Réussis-le 3 fois.',3,count('trio'));
 add('gyro','orbit',4,'À l’aveugle','Marque un but avec le bonus 360° sans utiliser la visée.',1,count('gyro'),null,true);

 group=1;
 add('serie','ball',3,'Main de velours','Enchaîne 6 paniers sans rater ni quitter le terrain.',6,()=>stat('basketBest'));
 add('soie','net',2,'Rien que le filet','Réussis 20 tirs sans toucher le cercle ni le panneau. Dunks exclus.',20,()=>stat('swishes'));
 add('loin','target',3,'Code postal','Réussis 25 paniers à 3 points.',25,()=>stat('threes'));
 add('dunks','wing',3,'Quartet aérien','Place les 4 variantes de dunk de Kevin.',4,distinct('dunks'),list(dunks,'dunks'));
 add('pur','spark',4,'Tir millimétré','Marque 6 paniers à 3 points sans toucher le cercle ni le panneau.',6,count('pur'));
 add('yeux','moon',4,'Les yeux fermés','Réussis un tir à 3 points sans visée, sans toucher le cercle ni le panneau.',1,count('yeux'),null,true);

 group=2;
 add('gardiens','crown',5,'Maîtresse des clés','Bats les 6 boss de la grotte d’Arthur.',6,()=>bosses(false).filter(x=>x[1]).length,()=>bosses(false));
 add('esquive','shield',5,'Intouchable','Bats 3 boss différents sans subir le moindre dégât.',3,()=>bosses(true).filter(x=>x[1]).length,()=>bosses(true));
 add('coupe','flower',2,'Coupe de saison','Détruis 30 bourgeons pendant les combats contre Hamta.',30,count('coupe'));
 add('meche','bomb',3,'Mèche courte','Désamorce 12 grenades de Victor avant leur explosion.',12,count('meche'));
 add('rattrapage','heart',4,'De justesse','Termine le combat contre Allard avec un seul cœur.',1,count('rattrapage'),null,true);
 add('fourre','choco',5,'Cœur fondant','Bats Alain Ducasse en portant le cocon Chocolat.',1,count('fourre'),null,true);

 group=3;
 add('herbier','flower',3,'Herbier complet','Récolte les 7 espèces de plantes d’Antoine.',7,distinct('herbier'),()=>Herbier.list.map(p=>[p.name,seen('herbier').includes(p.id)]));
 add('neuf','seed',2,'À point','Laisse mûrir les 9 parcelles en même temps dans le jardin.',9,count('neuf'));
 add('avance','clock',2,'En avance','Fais gagner au total 300 secondes de pousse avec ton arrosoir.',300,()=>Math.floor(n('eau')/1000));
 add('rare','spark',3,'Pépites en pot','Récolte 12 plantes de rareté Rare ou supérieure.',12,count('rare'));
 add('verger','coin',3,'De l’or en terre','Gagne 3 000 pièces avec tes récoltes.',3000,()=>stat('gardenCoins'));
 add('racine','boot',3,'Bottes de sept lieues','Récolte une mandragore en portant les chaussures Jardinage.',1,count('racine'),null,true);

 group=4;
 add('refuge','tent',4,'Un toit pour César','Fais évoluer le camp jusqu’au refuge en bois en terminant 100 quêtes.',100,()=>source.daily.data.total);
 add('semaine','clock',4,'Sept jours sur sept','Termine les 3 quêtes de César pendant 7 jours consécutifs.',7,()=>source.daily.data.best);
 add('difficile','flag',3,'À cœur vaillant','Termine 15 quêtes difficiles ou exceptionnelles de César.',15,()=>source.daily.data.hard);
 add('casting','camera',2,'Photo de classe','Photographie 7 habitants différents avec l’appli Album.',7,photos);
 add('bataille','snow',1,'Avis de tempête','Touche 4 habitants différents avec une boule de neige.',4,distinct('neige'));
 add('double','gift',3,'Deux Pères Noël','Photographie Porto avec le grand sapin en portant toi aussi la barbe du Père Noël.',1,count('double'),null,true);

 group=5;
 add('musee','chest',3,'Cabinet de curiosités','Possède 12 objets différents à la fois. Ceux placés sur les PC comptent.',12,count('musee'));
 add('vitrine','gem',3,'Arc-en-ciel','Expose 4 objets de raretés différentes dans la vitrine de Charles.',4,count('vitrine'));
 add('poker','ace',3,'Sang-froid','Gagne 4 mains de blackjack consécutives. Une égalité casse la série.',4,count('poker'));
 add('table','target',2,'Les quatre coins','Gagne 3 fois sur chaque pari de roulette indiqué.',12,()=>bets.reduce((s,k)=>s+n(k),0),()=>bets.map((k,i)=>[['Rouge','Noir','Pair','Impair'][i]+' '+n(k)+'/3',n(k)===3]));
 add('lignes','cherry',2,'Coup double','Obtiens au moins 2 lignes gagnantes sur un même tour de la machine.',2,count('lignes'));
 add('cosmos','orbit',5,'Poussière d’étoiles','Réunis 3 objets cosmiques différents dans l’inventaire ou sur les PC.',3,count('cosmos'),null,true);

 group=6;
 add('capsule','hood',2,'Dressing de saison','Achète 6 accessoires, 6 paires de chaussures et 6 cocons.',18,()=>coinSeries().reduce((s,[,v])=>s+Math.min(6,v),0),()=>coinSeries().map(([k,v])=>[k+' '+Math.min(6,v)+'/6',v>=6]));
 add('or','crown',4,'Lingot sur pattes','Porte ensemble Midas, les Golden Baby et le cocon Petit lingot.',1,()=>+['V','P','C'].every(k=>outfit()[k]===k+'35'),null,true);
 add('reseau','pc',4,'Salle des machines','Fais tourner Smooth Operator avec un objet sur chacun des 3 PC.',3,count('reseau'));
 add('rente','coin',3,'Les petites mains','Encaisse 2 000 pièces sur les ordinateurs d’Alexandre.',2000,()=>stat('passive'));
 add('indice','graph',3,'Tour de marché','Revends avec au moins 10 % de bénéfice chez chacune des 4 entreprises.',4,distinct('indice'),list(trades,'indice'));
 add('retour','orbit',3,'Vent contraire','Réalise une vente bénéficiaire à la hausse et une à la baisse sur la même entreprise.',2,count('retour'));

 group=7;
 add('marche','boot',2,'Petits pas de géant','Parcours 10 km au sol. Le compteur est en mètres.',10000,()=>stat('distance'));
 add('triple','wing',2,'Triple détente','Réussis 35 triples sauts en courant.',35,count('triple'));
 add('mur','flag',3,'Sans les pieds','Enchaîne 3 sauts muraux sans toucher le sol.',3,count('mur'));
 add('combo','spark',3,'Figure imposée','Fais un triple saut, un double saut, un dash aérien puis une charge au sol dans le même envol.',4,count('combo'));
 add('ressort','heart',2,'Montée sur ressorts','Rebondis sur la tête de 6 habitants différents.',6,distinct('tetes'));
 add('neige','snow',2,'Le cinquième ami','Réveille la surprise des 4 bonshommes de neige avec tes boules de neige.',1,count('ami'),null,true);

 group=8;
 const lake=()=>source.cash.data.lake;
 const legends=()=>AmberLac.fish.filter(s=>s.tier===4).map(s=>[s.name,lake().counts[s.i]>0]);
 const waters=()=>AmberLac.sectors.map((label,i)=>[label,AmberLac.fish.filter(s=>s.sector===i&&lake().counts[s.i]).length]);
 add('patient','fish',2,'Main sûre','Ferre 8 poissons de suite sans manquer une touche.',8,()=>lake().longest);
 add('frenesie','target',3,'À fleur d’eau','Sors 20 poissons des remous du lac.',20,()=>lake().shoal);
 add('colosse','fish',3,'À deux mains','Attrape 8 spécimens dans les 15 % les plus lourds de leur espèce.',8,()=>lake().heavy);
 add('viseOr','spark',4,'L’œil du héron','Enchaîne 3 prises épiques ou mieux sans aucun raté.',3,()=>lake().perfect);
 add('orLac','crown',4,'Trois éclats d’or','Découvre le poisson légendaire de chaque zone du lac.',3,()=>legends().filter(v=>v[1]).length,legends,true);
 add('ichthyologue','fish',5,'Le secret de Fabien','Pêche les 19 espèces du lac et complète le carnet.',AmberLac.fish.length,()=>lake().counts.filter(Boolean).length,
  ()=>waters().map(([name,n],i)=>{const total=AmberLac.fish.filter(f=>f.sector===i).length;return [name+'  '+n+'/'+total,n===total]}));
 // Les séries « en un vol » sont temporaires. Seul leur record est conservé.
 let walls=0,flight=0;
 function land(){walls=flight=0}
 function motion(k,v,grounded){
  if(k==='land'){land();return}
  if(k==='slam'){
   if(flight===3)best('combo',4);
   land();return
  }
  if(k==='jump'){
   if(v==='mur'){best('mur',++walls);flight=0;return}
   if(v==='double'){flight=flight===1?2:0}
   else{land();if(v==='triple'){plus('triple',35);flight=1}}
  }else if(k==='dash'&&!grounded&&flight===2)flight=3;
  if(flight)best('combo',flight)
 }
 function set(k,value){
  if(n(k)===value)return;
  data.count[k]=value;dirty=refresh=true
 }
 function best(k,value){if(value>n(k))set(k,value)}
 function plus(k,limit,amount=1){set(k,Math.min(limit,n(k)+amount))}
 function mark(k,v,limit){
  const values=seen(k);
  if(values.length>=limit||values.includes(v))return;
  data.sets[k]=[...values,v];dirty=refresh=true
 }
 function goal(s,points,clean,tricks){
  if(s.B){
   if(s.dunk)mark('dunks',s.variant,4);
   if(clean&&points===3){plus('pur',6);if(s.shot.blind)best('yeux',1)}
  }else{
   if(s.spin&&s.shot.blind)best('gyro',1);
   for(const [name] of tricks){
    const j=symbols.indexOf(name);
    if(j>=0)mark('styles',j,5)
   }
  }
  refresh=true
 }
 function trade(row){
  if(row.pay<=row.amount||!row.amount)return;
  if(row.pay*10>=row.amount*11)mark('indice',row.i,4);
  const k='sens'+row.i;
  mark(k,row.side,2);best('retour',seen(k).length)
 }
 function event(k,v=1){
  switch(k){
   case 'trio':plus('trio',3);break;
   case 'loin':plus('distance',3);break;
   case 'lucarne':plus('lucarnes',8);break;
   case 'bombe':plus('meche',12);break;
   case 'taille':plus('coupe',30);break;
   case 'survie':if(source.boss()===4)best('rattrapage',1);break;
   case 'vaincu':
    if(v===5&&outfit().C==='C04')best('fourre',1);
    refresh=true;break;
   case 'cueilli':
    if(v==='mandragore'&&outfit().P==='P07')best('racine',1);
    mark('herbier',v,7);
    // Le carré vient d'être vidé. Compter aussi cette plante à l'instant de la récolte.
    best('neuf',source.plantation.ready().length+1);break;
   case 'secondes':plus('eau',300000,Math.round(v*1000));break;
   case 'rare':plus('rare',12);break;
   case 'portrait':mark('portraits',v,7);break;
   case 'noel':if(outfit().V==='V20')best('double',1);break;
   case 'neigePNJ':mark('neige',v,4);break;
   case 'visiteur':best('ami',1);break;
   case 'rebond':mark('tetes',v,6);land();break;
   case 'main':
    set('suite',v?Math.min(4,n('suite')+1):0);
    best('poker',n('suite'));break;
   case 'ligne':best('lignes',Math.min(v,2));break;
   case 'rouge':case 'noir':case 'paire':case 'impair':plus(k,3);break;
  }
 }
 function load(raw){
  data={unlocked:{},count:{},sets:{}};
  pending=total=0;dirty=refresh=failed=false;delay=0;land();alerts.clear();
  for(const a of all){
   const rec=raw?.unlocked?.[a.id];
   if(!rec||!Number.isSafeInteger(rec.at)||rec.at<0||rec.at>8640000000000000)continue;
   data.unlocked[a.id]={at:rec.at,paid:rec.paid===true};
   total++;if(rec.paid!==true)pending++
  }
  for(const [k,v] of Object.entries(raw?.count||{})){
   if(/^[a-z]{2,18}$/.test(k)&&Number.isSafeInteger(v)&&v>0)data.count[k]=v
  }
  for(const [k,v] of Object.entries(raw?.sets||{})){
   if(!/^[a-z]{2,18}[0-3]?$/.test(k)||!Array.isArray(v))continue;
   data.sets[k]=[...new Set(v.filter(x=>Number.isSafeInteger(x)||typeof x==='string'&&x.length<=48))].slice(0,8)
  }
  revision++
 }
 function record(a){return data.unlocked[a.id]}
 function value(a){return record(a)?a.goal:Math.min(a.goal,a.read())}
 function check(silent=false){
  if(!source)return;
  // Les objets confiés à Alexandre ne sont plus présents dans le sac.
  const bag=items();
  best('musee',Math.min(12,bag.length));
  best('cosmos',Math.min(3,bag.filter(o=>o.tier===6).length));
  best('vitrine',new Set(source.cash.data.featured.map(id=>AmberJeux.item(id).tier)).size);
  best('reseau',source.accounts.data.pcs.filter(pcReady).length);
  best('neuf',source.plantation.ready().length);
  for(const a of all){
   if(record(a)||!(value(a)>=a.goal))continue;
   data.unlocked[a.id]={at:silent?0:Date.now(),paid:false};
   dirty=true;pending++;total++;
   if(!silent)alerts.push(a)
  }
  if(dirty)revision++;
  refresh=false;
  flush()
 }
 function flush(){
  if(!dirty||!source)return;
  if(commit(0)){dirty=failed=false}
  else if(!failed){failed=true;warn('Succès en mémoire · Écriture impossible.')}
 }
 function claim(id){
  const a=index.get(id),rec=a&&record(a);
  if(!rec||rec.paid)return 0;
  // Le reçu et le solde partent dans la même écriture. Aucun crédit en cas d'échec.
  rec.paid=true;
  if(!commit(a.reward)){rec.paid=false;warn('Prime non encaissée · Réessaie.');return 0}
  pending--;revision++;dirty=failed=false;alerts.remove(id);
  return a.reward
 }
 function init(s){
  source=s;
  for(const row of source.accounts.data.log)trade(row);
  check(true)
 }
 function tick(dt,quiet){
  delay-=dt;
  if(refresh||delay<=0){check();delay=1}
  alerts.tick(dt,quiet)
 }
 function touch(){refresh=true}
 function finish(){if(refresh)check();else flush()}
 load(null);
 return {all,levels,groups,load,init,claim,check,record,value,trade,goal,event,motion,land,tick,touch,finish,
  get pending(){return pending},get total(){return total},get data(){return data},get version(){return revision}}
}
