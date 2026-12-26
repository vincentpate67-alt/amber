'use strict';
// Règles indépendantes du rendu. Une pièce est l’unité de mise et les demi-pièces
// d’un naturel ou d’un abandon sont conservées jusqu’à former une pièce entière.
const AmberJeux=(()=>{
 const couleurs=['#56adff','#b68aff','#ff79bb','#ff6652','#ffcc44'];
 const lots=[
  ['Azur',8000,[4,5,7,8],['Biberon polaire','Tétine nuage','Coin-coin marin','Couche givrée']],
  ['Améthyste',1500,[12,15,17,20],['Tétine comète','Couche disco','Hochet du soir','Biberon nébuleuse']],
  ['Bonbon',400,[34,42,48,56],['Coin-coin punk','Biberon fraise','Tétine bubblegum','Hochet cerisier']],
  ['Carmin',80,[110,140,160,190],['Couche infernale','Hochet du diable','Coin-coin rockeur','Tétine vampire']],
  ['Or',20,[700,850,950,1100],['Biberon solaire','Tétine royale','Coin-coin Midas','Couche impériale']]
 ];
 const items=lots.flatMap(([label,weight,prices,names],tier)=>names.map((name,i)=>({
  id:tier*4+i,name,label,tier,color:couleurs[tier],price:prices[i],weight:weight/4,shape:name.split(' ')[0]
 })));
 // Souvenirs du dernier gardien. Poids nul dans la caisse du casino.
 ['Heaume de l’aube','Égide de givre','Lame du zénith'].forEach((name,i)=>items.push({
  id:20+i,name,label:'Relique',tier:5,color:'#90fff2',price:[1420,1650,2000][i],weight:0,shape:'Relique'
 }));
 // Le Dernier Service. Uniquement dans les coffres du toit.
 ['Tablette sidérale','Fusée pralinée','Toque de minuit','Fouet stellaire','Cloche de Saturne','Soleil de cacao'].forEach((name,i)=>items.push({
  id:23+i,name,label:'Cosmique',tier:6,color:'#97edff',price:[1430,1570,1760,1960,2140,2380][i],weight:0,shape:'Cosmos'
 }));
 const roll=n=>Math.floor(Math.random()*n);
 function draw(ticket=roll(10000)){
  for(const item of items)if((ticket-=item.weight)<0)return item;
  throw Error('Tirage hors plage');
 }
 const wheel=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
 const red=n=>wheel.indexOf(n)%2===1;
 // Les numéros gardent leur identifiant. Le zéro n’entre dans aucune famille,
 // y compris les pairs. Tapis, aperçu et caisse partagent les mêmes cases.
 const bets=Array.from({length:37},(_,n)=>({id:n,label:String(n),numbers:[n],rate:36}));
 const outside=[];
 function family(kind,label,match,tone=''){
  const numbers=bets.slice(1,37).map(b=>b.id).filter(match);
  const slot=outside.filter(b=>b.kind===kind).length;
  const bet={id:bets.length,label,kind,tone,numbers,slot,rate:36/numbers.length};
  outside.push(bet);bets.push(bet)
 }
 family('half','1–18',n=>n<=18);
 family('half','Pair',n=>n%2===0);
 family('half','Rouge',red,'cr');
 family('half','Noir',n=>!red(n),'cn');
 family('half','Impair',n=>n%2===1);
 family('half','19–36',n=>n>=19);
 for(let i=0;i<3;i++)family('dozen',(i*12+1)+'–'+(i*12+12),n=>Math.floor((n-1)/12)===i);
 for(let i=0;i<3;i++)family('column','Col. '+(i+1),n=>(n-1)%3===i);
 const total=stakes=>stakes.reduce((s,b)=>s+b.value,0);
 // Multiplicateur brut, mise comprise. Un même tirage peut payer plusieurs cases.
 const payout=(stakes,n)=>stakes.reduce((s,b)=>{
  const bet=bets[b.id];
  return s+(bet?.numbers.includes(n)?bet.rate*b.value:0)
 },0);

 // Un tirage paie les huit alignements, pour une seule mise.
 const symbols=['Cerises','Citron','Cloche','Diamant','Sept','Étoile'];
 const factors=[2,3,4,5,7,10];
 const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[6,4,2]];
 // 8 × (9³×2 + 7³×3 + 5³×4 + 4³×5 + 3³×7 + 2³×10) / 30³.
 // L’espérance brute vaut 1,05956 même quand les trios se croisent.
 const stops=[9,7,5,4,3,2].flatMap((weight,id)=>Array(weight).fill(id));
 function slots(grid=Array.from({length:9},()=>stops[roll(stops.length)])){
  const wins=[];
  lines.forEach((line,i)=>{
   const [a,b,c]=line,kind=grid[a];
   if(kind===grid[b]&&kind===grid[c])wins.push({line:i,kind,pay:factors[kind]});
  });
  return {grid,wins,mult:wins.reduce((s,w)=>s+w.pay,0)};
 }
 const rank=c=>c%13, points=c=>Math.min(rank(c)+1,10);
 function score(cards){
  const low=cards.reduce((s,c)=>s+points(c),0);
  return low<=11&&cards.some(c=>rank(c)===0)?low+10:low;
 }
 function shoe(){
  const cards=Array.from({length:52*6},(_,i)=>i%52);
  for(let i=cards.length-1;i>0;i--){const j=roll(i+1);[cards[i],cards[j]]=[cards[j],cards[i]]}
  return cards;
 }
 const hand=(cards,stake)=>({cards,stake});
 function deal(stake,deck=shoe()){
  const a=deck.pop(),b=deck.pop(),c=deck.pop(),d=deck.pop();
  const game={deck,hands:[hand([a,c],stake)],turn:0,bank:[b,d],stake,insurance:0,phase:'play'};
  if(rank(b)===0&&stake>=2)game.phase='insurance';
  else peek(game);
  return game;
 }
 function peek(g){
  g.phase='play';
  if(score(g.bank)===21||score(g.hands[0].cards)===21)finish(g);
 }
 function actions(g){
  if(g.phase==='insurance')return {cover:Math.floor(g.stake/2),decline:0};
  if(g.phase!=='play')return {};
  const h=g.hands[g.turn],a={hit:0,stand:0};
  if(h.cards.length===2){
   a.double=h.stake;
   if(g.hands.length===1)a.surrender=0;
   if(g.hands.length<4&&points(h.cards[0])===points(h.cards[1]))a.split=h.stake;
  }
  return a;
 }
 function finish(g){
  g.phase='done';
  const dealerNatural=g.bank.length===2&&score(g.bank)===21;
  const natural=g.hands.length===1&&g.hands[0].cards.length===2&&score(g.hands[0].cards)===21;
  if(!natural&&g.hands.some(h=>!h.out&&score(h.cards)<=21)){
   while(score(g.bank)<17)g.bank.push(g.deck.pop());
  }
  const bank=score(g.bank);
  g.returned=dealerNatural?g.insurance*3:0;
  for(const h of g.hands){
   const v=score(h.cards);
   const ratio=h.out?.5:v>21?0:dealerNatural?+natural:natural?2.5:bank>21||v>bank?2:v===bank?1:0;
   h.result=h.out?'Abandon':v>21?'Dépassé':ratio===2.5?'Blackjack !':ratio===1?'Égalité':ratio?'Gagné':'Perdu';
   g.returned+=ratio*h.stake;
  }
 }
 function advance(g,act){
  const cost=actions(g)[act];
  if(typeof cost!=='number')throw Error('Action interdite');
  const h=g.hands[g.turn];
  g.stake+=cost;
  if(g.phase==='insurance'){g.insurance=cost;peek(g);return}
  if(act==='split'){
   const other=hand([h.cards.pop(),g.deck.pop()],cost);
   g.hands.splice(g.turn+1,0,other);h.cards.push(g.deck.pop());
   if(rank(h.cards[0])===0)h.stop=other.stop=true;
  }else{
   if(act==='surrender')h.out=true;
   if(act==='double')h.stake*=2;
   if(act==='hit'||act==='double')h.cards.push(g.deck.pop());
   if(act!=='hit')h.stop=true;
  }
  while(g.turn<g.hands.length&&(g.hands[g.turn].stop||score(g.hands[g.turn].cards)>=21))g.turn++;
  if(g.turn>=g.hands.length)finish(g);
 }
 const item=id=>items[id]||AmberLac.item(id);
 const owned=bag=>Object.keys(bag).filter(k=>bag[k]>0).map(k=>item(+k)).filter(Boolean);
 return {items,item,owned,lots,draw,roll,wheel,red,bets,outside,total,payout,slots,symbols,factors,lines,rank,score,actions,advance,deal};
})();

function AmberCaisse(commit,balance){
 const J=AmberJeux,copy=x=>JSON.parse(JSON.stringify(x));
 const fresh=()=>({installed:false,lake:AmberLac.fresh(),inventory:{},featured:[],pending:null,recent:[],half:0,blackjack:null});
 let data=fresh(),error='';
 function load(raw){
  data=fresh();
  if(!raw)return;
  data.installed=raw.installed===true;data.half=raw.half===.5?.5:0;
  data.lake=AmberLac.read(raw.lake);
  for(const {id} of J.owned(raw.inventory||{}))if(Number.isSafeInteger(raw.inventory?.[id])&&raw.inventory[id]>0)data.inventory[id]=raw.inventory[id];
  if(Array.isArray(raw.featured))data.featured=[...new Set(raw.featured.filter(id=>Number.isInteger(id)&&data.inventory[id]))].slice(0,4);
  if(data.installed&&J.items[raw.pending])data.pending=raw.pending;
  if(Array.isArray(raw.recent))data.recent=raw.recent.filter(n=>J.wheel.includes(n)).slice(0,12);
  // Une fermeture en cours d’animation conserve le tirage, jamais une seconde mise.
  const ticket=raw.ticket;
  if(ticket&&Number.isSafeInteger(ticket.gain)&&ticket.gain>=0&&Number.isInteger(ticket.day)&&
    Number.isInteger(ticket.round)&&Array.isArray(ticket.events)&&ticket.events.length<=24&&
    ticket.events.every(e=>Array.isArray(e)&&e.length===2&&typeof e[0]==='string'&&
      (Number.isSafeInteger(e[1])||typeof e[1]==='string')))data.ticket=ticket;
  const g=raw.blackjack;
  if(g&&['play','insurance'].includes(g.phase)&&Array.isArray(g.deck)&&g.hands?.[g.turn]&&g.bank?.length===2)data.blackjack=g;
 }
 // Débit, gain, main en attente et inventaire forment un seul enregistrement.
 function pay(cost,gain,kind,change,detail){
  error='';
  if(data.ticket){error='Le résultat précédent est encore en attente.';return false}
  if(!Number.isSafeInteger(cost)||cost<0||cost>balance()){error='Pas assez de pièces.';return false}
  const before=data,amount=gain+data.half,entier=Math.floor(amount);
  if(!Number.isSafeInteger(entier)||!Number.isSafeInteger(balance()-cost+entier)){error='Solde trop grand pour cette opération.';return false}
  data=copy(before);change(data);data.half=amount-entier;
  if(commit(cost,entier,kind,detail))return true;
  data=before;error='Sauvegarde impossible. Solde inchangé.';return false;
 }
 function black(action,stake){
  const old=data.blackjack;
  if((action==='deal')===!!old)return false;
  const cost=old?J.actions(old)[action]:stake;
  if(cost===undefined||(!old&&!stake))return false;
  const g=old?copy(old):J.deal(stake);
  if(old)J.advance(g,action);
  const done=g.phase==='done';
  return pay(cost,done?g.returned:0,done?'blackjack':'card',d=>{d.blackjack=done?null:g},g)&&g;
 }
 function roulette(stakes){
  const stake=J.total(stakes);
  if(!stake||stakes.some(b=>!Number.isInteger(b.id)||!J.bets[b.id]||!Number.isSafeInteger(b.value)||b.value<1))return false;
  const n=J.roll(J.wheel.length),gain=J.payout(stakes,n);
  return pay(stake,gain,'roulette',d=>{d.recent=[n,...d.recent].slice(0,12)},{n,stakes})&&{n,gain,stake};
 }
 function slots(stake){
  if(!Number.isSafeInteger(stake)||stake<=0)return false;
  const spin=J.slots(),gain=stake*spin.mult;
  return pay(stake,gain,'slots',()=>{},spin)&&{...spin,gain,stake};
 }
 function open(){
  if(data.pending!=null)return false;
  const item=J.draw(),auto=!data.installed;
  return pay(10,auto?item.price:0,'boxes',d=>{if(!auto)d.pending=item.id})&&item;
 }
 function choose(keep){
  const id=data.pending,it=J.items[id];if(!it||!data.installed)return false;
  return pay(0,keep?0:it.price,keep?'kept':'sale',d=>{
   d.pending=null;
   if(keep)d.inventory[id]=(d.inventory[id]||0)+1;
  },{box:true});
 }
 function sell(id){
  if(!data.inventory[id]||!J.item(id))return false;
  const it=J.item(id),fish=it.shape==='Poisson';
  return pay(0,it.price,fish?'fish':'sale',d=>{
   if(fish){d.lake.sold++;d.lake.earned+=it.price}
   if(--d.inventory[id]===0){
    delete d.inventory[id];d.featured=d.featured.filter(i=>i!==id)
   }
  });
 }
 // Une étoile réserve une place sur le meuble du hall. Les doublons partagent le socle.
 function feature(id){
  if(!data.installed||!Number.isInteger(id)||!data.inventory[id])return false;
  const pinned=data.featured.includes(id);
  if(!pinned&&data.featured.length>=4){error='Retire une étoile pour faire de la place.';return false}
  return pay(0,0,'featured',d=>{
   if(pinned)d.featured=d.featured.filter(i=>i!==id);
   else d.featured.push(id);
  });
 }
 const appPrice=50;
 // Un seul enregistrement pour le portefeuille, la collection et la pêche.
 function fishing(action,id,hot=false){
  const lac=data.lake,rod=AmberLac.rods[id],fish=AmberLac.item(id);
  const write=(cost,gain,apply)=>pay(cost,gain,'fish',d=>apply(d.lake,d.inventory));
  if(action==='app')return !lac.app&&write(50,0,d=>{d.app=true});
  if(action==='rod')return !!rod&&id<=lac.level+1&&write(id>lac.level?rod.price:0,0,d=>{
   d.rod=id;d.level=Math.max(d.level,id)
  });
  if(action==='miss')return !lac.pending&&write(0,0,d=>{d.streak=d.series=0});
  if(action==='catch')return !!fish&&!lac.pending&&write(0,0,d=>AmberLac.record(d,fish,hot));
  if(!fish||id!==lac.pending)return false;
  if(action==='keep'&&data.installed)return write(0,0,(d,bag)=>{
   bag[id]=(bag[id]||0)+1;d.pending=null
  });
  if(action==='sell')return write(0,fish.price,d=>{d.sold++;d.earned+=fish.price;d.pending=null});
  return false
 }
 return {fishing,get data(){return data},get error(){return error},load,black,roulette,slots,open,choose,sell,feature,appPrice,balance,
  install:()=>!data.installed&&pay(appPrice,0,'install',d=>{d.installed=true})};
}
