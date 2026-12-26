'use strict';
// L’inventaire, les positions et le porte-monnaie utilisent la même écriture
// locale. Un dépôt retire un exemplaire disponible. La restitution est gratuite.
function AmberComptes(cash,commit,now=Date.now){
 const items=AmberJeux.items,H=3600000,cap=24*H,unit=H*200;
 const programs=[
  {name:'Racing Squares',price:0,x:1,color:'#57b5ef'},
  {name:'Bouncing Circles',price:150,x:1.5,color:'#ea7eab'},
  {name:'Smooth Operator',price:600,x:2,color:'#f6c559'}
 ];
 const models=['Cathodique','Standard','Prestige'],prices=[0,250,750],appPrice=50;
 // Bonus uniforme, arrondi au centième avant le multiplicateur de logiciel.
 // Doubler le seul coefficient du prix aurait presque doublé les gros dépôts.
 const rate=(id,j,bonus=36)=>AmberJeux.item(id)?Math.round((100+AmberJeux.item(id).price)*(100+bonus)/100)*2*programs[j].x:0;
 const creditMax=unit+cap*Math.max(...items.map(it=>rate(it.id,2)));
 const pc=i=>({owned:i===0,apps:[true,false,false],program:0,item:null,used:0,stamp:0,credit:0});
 const fresh=()=>({step:AmberCours.step,fastFrom:0,seed:Math.floor(Math.random()*2147483647),bureau:false,bourse:false,pcs:[0,1,2].map(pc),positions:[],log:[],serial:0,last:0,change:0});
 let data,market,error='',checked=-1;
 const valid=n=>Number.isSafeInteger(n)&&n>=0,stock=n=>valid(n)&&n<4;
 // Les 40 dernières ventes restent consultables, ainsi que tout avis non lu.
 const journal=rows=>rows.filter((r,k)=>k<40||r.unread===true);
 const limit=(v,top)=>Number.isInteger(v)&&v>0&&v<=top?v:0;
 function load(raw){
  data=fresh();checked=-1;
  if(raw&&valid(raw.seed)){
   data.seed=raw.seed;
   data.bureau=raw.bureau===true;data.bourse=raw.bourse===true;
   data.change=valid(raw.change)&&raw.change<10000?raw.change:0;
   data.last=valid(raw.last)?raw.last:0;data.serial=valid(raw.serial)?raw.serial:0;
   // Les anciennes cotations ont un pas de 15 s. Conserver les dates réelles
   // ainsi que les cours historiques des ordres en attente avant la bascule.
   const legacy=!raw.step,ratio=legacy?15000/data.step:1;
   const at=Math.max(now(),data.last);
   data.fastFrom=legacy?Math.floor(at/data.step):valid(raw.fastFrom)?raw.fastFrom:0;
   data.pcs.forEach((p,i)=>{
    const a=raw.pcs?.[i];if(!a)return;
    p.owned=i===0||a.owned===true;if(!p.owned)return;
    p.apps=[true,a.apps?.[1]===true,a.apps?.[2]===true];
    p.program=valid(a.program)&&p.apps[a.program]?a.program:0;
    p.item=valid(a.item)&&AmberJeux.item(a.item)?a.item:null;
    p.credit=valid(a.credit)?Math.min(creditMax,a.credit):0;
    p.used=valid(a.used)?Math.min(a.used,cap):0;p.stamp=valid(a.stamp)?a.stamp:data.last;
    if(legacy&&p.item!==null){
     // Les heures déjà passées restent rémunérées à leur ancien tarif.
     const elapsed=Math.min(cap-p.used,Math.max(0,at-p.stamp));
     p.credit+=elapsed*rate(p.item,p.program,0);p.used+=elapsed;p.stamp=Math.max(at,p.stamp)
    }
   });
   if(Array.isArray(raw.positions))for(const p of raw.positions){
    if(!p||!stock(p.i)||![1,-1].includes(p.side)||!valid(p.amount)||!p.amount||!valid(p.entry)||!p.entry||!valid(p.id)||!valid(p.start))continue;
    data.serial=Math.max(data.serial,p.id);
    data.positions.push({id:p.id,i:p.i,side:p.side,entry:p.entry,amount:p.amount,start:p.start*ratio,
     from:(valid(p.from)?Math.max(p.from,p.start):p.start)*ratio,up:data.bourse?limit(p.up,500):0,down:data.bourse?limit(p.down,100):0});
   }
   if(Array.isArray(raw.log))data.log=journal(raw.log.filter(r=>r&&stock(r.i)&&valid(r.amount)&&valid(r.pay)&&valid(r.tick)).map(r=>({...r,start:(valid(r.start)?r.start:r.tick)*ratio,tick:r.tick*ratio})));
  }
  market=AmberCours(data.seed,data.fastFrom);
 }
 load(null);
 const time=()=>Math.max(now(),data.last),tick=()=>Math.floor(time()/market.step);
 function refuse(msg){error=msg;return false}
 function transact(cost,gain,kind,edit,detail=null){
  error='';
  if(!valid(cost)||cost>cash.balance())return refuse('Il manque des pièces.');
  if(!valid(gain)||!valid(cash.balance()-cost+gain))return refuse('Montant trop grand.');
  const old=data,inv=cash.data.inventory,pins=cash.data.featured;
  data=JSON.parse(JSON.stringify(old));
  data.last=time();
  cash.data.inventory={...inv};cash.data.featured=pins.slice();
  edit(data,cash.data);
  if(commit(cost,gain,kind,detail))return true;
  data=old;cash.data.inventory=inv;cash.data.featured=pins;
  return refuse('Sauvegarde impossible. Opération annulée.');
 }
 function install(name){
  if(!['bureau','bourse'].includes(name)||data[name])return false;
  return transact(appPrice,0,'application',d=>d[name]=true);
 }
 function buyPC(i){
  if(!data.pcs[i]||data.pcs[i].owned)return false;
  return transact(prices[i],0,'ordinateur',d=>d.pcs[i].owned=true);
 }
 // Les crédits sont en deux-centièmes de pièce multipliés par les millisecondes.
 // On ne les arrondit qu’au retrait. Changer de logiciel ne revalorise pas le passé.
 // Afficher les centièmes acquis, sans anticiper le passage à l’entier.
 const amountFormat=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2});
 function reserve(i,t=time()){
  const p=data.pcs[i],r=rate(p.item,p.program),elapsed=r?Math.min(cap-p.used,Math.max(0,t-p.stamp)):0;
  const credit=p.credit+elapsed*r,used=p.used+elapsed;
  const until=r?Math.ceil((unit-credit%unit)/r):Infinity;
  const amount=amountFormat.format(Math.floor(credit/(unit/100))/100);
  return {used,credit,amount,coins:Math.floor(credit/unit),speed:r/200,full:used>=cap,remaining:cap-used,next:until<=cap-used?until:null};
 }
 function settle(d,i){
  const p=d.pcs[i],q=reserve(i,d.last);
  p.used=q.used;p.credit=q.credit;p.stamp=Math.max(d.last,p.stamp);
 }
 function run(i,j){
  const p=data.pcs[i];if(!p?.owned||!programs[j]||p.program===j)return false;
  const cost=p.apps[j]?0:programs[j].price;
  return transact(cost,0,cost?'logiciel':'programme',d=>{
   settle(d,i);d.pcs[i].program=j;d.pcs[i].apps[j]=true;
  });
 }
 function equip(i,id){
  const p=data.pcs[i];
  if(!p?.owned||p.item===id)return false;
  if(id!==null&&(!cash.data.installed||!valid(id)||!AmberJeux.item(id)||!(cash.data.inventory[id]>0)))return refuse('Objet indisponible.');
  return transact(0,0,'objet',(d,c)=>{
   settle(d,i);
   if(p.item!==null)c.inventory[p.item]=(c.inventory[p.item]||0)+1;
   if(id!==null){
    const left=c.inventory[id]-1;
    if(left>0)c.inventory[id]=left;
    else{delete c.inventory[id];c.featured=c.featured.filter(v=>v!==id)}
   }
   d.pcs[i].item=id;
  },id);
 }
 // Les logiciels et le temps de fonctionnement appartiennent au poste.
 // Le transfert ne transite jamais par l'inventaire, même avec deux objets.
 function movePlan(i,j){
   const a=data.pcs[i],b=data.pcs[j];
   if(!valid(i)||!valid(j)||!a?.owned||!b?.owned||!cash.data.installed||
      a.item===null||a.item===b.item)return null;
   const at=time(),first=reserve(i,at),second=reserve(j,at);
   const hourly=(r,s)=>((first.full?0:rate(r,a.program))+(second.full?0:rate(s,b.program)))/200;
   return {from:a.item,to:b.item,before:hourly(a.item,b.item),after:hourly(b.item,a.item),paused:second.full||first.full&&b.item!==null}
 }
 function transfer(i,j,plan){
   const next=movePlan(i,j);
   if(!next||plan&&(next.from!==plan.from||next.to!==plan.to||next.after!==plan.after||next.before!==plan.before))
     return refuse('Les postes ont changé. Vérifie le transfert.');
   return transact(0,0,'transfert',d=>{
     settle(d,i);settle(d,j);
     d.pcs[i].item=next.to;d.pcs[j].item=next.from
   })
 }
 function collect(i=-1){
  const at=time(),take=data.pcs.map((p,j)=>i===-1||i===j?reserve(j,at).coins:0);
  const sum=take.reduce((a,b)=>a+b,0);if(!sum)return refuse('Aucune pièce entière à retirer.');
  return transact(0,sum,'revenu',d=>{
   take.forEach((coins,j)=>{
    if(!coins)return;
    settle(d,j);const a=d.pcs[j];a.credit-=coins*unit;a.used=0;
   });
  })&&sum;
 }
 const current=id=>data.positions.find(p=>p.id===id);
 function value(p,price,amount=p.amount){
  const diff=p.side*(price-p.entry),pct=100*diff/p.entry;
  const total=Math.max(0,amount*(1+diff/p.entry));
  return {pct:Math.max(-100,pct),total,net:total-amount};
 }
 // Cotations en centièmes. Le cours retenu est le premier centième qui
 // franchit effectivement le seuil, même pour une position à la baisse.
 function trigger(p,pct){
   if(!pct)return null;
   const sign=p.side*Math.sign(pct);
   const v=p.entry*(100+pct*p.side)/100;
   return sign>0?Math.ceil(v):Math.floor(v)
 }
 function overview(at=tick()){
   const groups=market.stocks.map((s,i)=>({i,price:market.price(i,at),count:0,amount:0,total:0,net:0}));
   let amount=0,total=0;
   for(const p of data.positions){
     const g=groups[p.i],v=value(p,g.price);
     g.count++;g.amount+=p.amount;g.total+=v.total;g.net+=v.net;
     amount+=p.amount;total+=v.total
   }
   return {groups,amount,total,net:total-amount,count:data.positions.length}
 }
 function reason(p,price){
  const move=(price-p.entry)*p.side*100;
  if(move<=-100*p.entry)return 'zero';
  if(p.up&&move>=p.up*p.entry)return 'up';
  if(p.down&&move<=-p.down*p.entry)return 'down';
  return '';
 }
 function proceeds(p,price,amount=p.amount,extra=data.change){
  const units=Math.floor(value(p,price,amount).total*10000+.000001)+extra;
  const pay=Math.floor(units/10000);
  return {pay,carry:units-pay*10000}
 }
 function settleSales(t,orders){
  // L’arrondi est partagé par toutes les ventes, y compris les ventes partielles.
  let extra=data.change,gain=0;
  const rows=orders.map(({p,tick,price,amount,why})=>{
   const {pay,carry}=proceeds(p,price,amount,extra);extra=carry;gain+=pay;
   return {id:p.id,i:p.i,side:p.side,entry:p.entry,start:p.start,amount,pay,price,tick,why,
    threshold:why==='up'?p.up:why==='down'?p.down:0,unread:why!=='manual'};
  });
  return transact(0,gain,'vente',d=>{
   d.change=extra;
   const sold=new Map(rows.map(r=>[r.id,r.amount]));
   for(const p of d.positions){p.amount-=sold.get(p.id)||0;p.from=t}
   d.positions=d.positions.filter(p=>p.amount>0);d.log=journal(rows.slice().reverse().concat(d.log));
  },rows)&&rows;
 }
 // Rejouer chaque cotation manquée et retenir le PREMIER franchissement,
 // même si le cours est repassé de l’autre côté depuis. Une période suffit.
 function sync(){
  const t=tick();
  if(t<=checked)return [];
  if(!data.positions.length){checked=t;return []}
  const orders=[];
  for(const p of data.positions){
   if(p.side===1&&!p.up&&!p.down)continue;
   const hit=market.firstHit(p.i,Math.max(p.from,checked)+1,t,reason,p);
   if(hit)orders.push(hit)
  }
  if(!orders.length){
   checked=t;
   for(const p of data.positions)p.from=Math.max(p.from,t);
   return []
  }
  orders.sort((a,b)=>a.tick-b.tick||a.p.id-b.p.id);
  const rows=settleSales(t,orders);
  if(rows)checked=t;
  return rows;
 }
 function buy(i,side,amount){
  if(!sync()||!stock(i)||![1,-1].includes(side)||!valid(amount)||!amount)return refuse('Vérifie ta mise.');
  const t=tick(),entry=market.price(i,t);
  return transact(amount,0,'placement',d=>d.positions.push({id:++d.serial,i,side,entry,amount,start:t,from:t,up:0,down:0}));
 }
 function sell(id,amount){
  if(!sync())return false;
  const p=current(id);if(!p)return refuse('Cette ligne est déjà clôturée.');
  if(!valid(amount)||!amount||amount>p.amount)return refuse('Vérifie la part à vendre.');
  const t=tick();
  return settleSales(t,[{p,tick:t,price:market.price(p.i,t),amount,why:'manual'}]);
 }
 function limits(id,up,down){
  if(!data.bourse||!sync())return false;
  const p=current(id);
  if(!p||limit(up,500)!==up||limit(down,100)!==down)return refuse('Seuil invalide.');
  const t=tick();
  if(up&&trigger(p,up)<1)return refuse('Un cours ne peut pas tomber à zéro.');
  if(reason({...p,up,down},market.price(p.i,t)))return refuse('Seuil déjà franchi.');
  return transact(0,0,'seuils',d=>Object.assign(current(id),{up,down,from:t}));
 }
 // Une ligne par placement ouvert ou tranche revendue. Les anciens journaux
 // restent lisibles. Seules les ventes sur la page consultée sont acquittées.
 const reasons={manual:'Vente manuelle',zero:'Liquidation',up:'Vente auto · gain visé',down:'Vente auto · perte limite'};
 const unread=(i=-1)=>data.log.reduce((n,r)=>n+Number(!!r.unread&&(i<0||i===r.i)),0);
 function activity(i=-1){
  const matches=r=>i<0||r.i===i;
  const rows=data.log.filter(matches).concat(data.positions.filter(matches).reverse());
  return rows.sort((a,b)=>(b.tick??b.start)-(a.tick??a.start)||b.id-a.id);
 }
 function receipt(p){
  const net=p.pay-p.amount;
  const cause=reasons[p.why]||'Vente';
  const limit=p.threshold?(p.why==='up'?' +':' −')+p.threshold+' %':'';
  return {cause:cause+limit,net,label:net===0?'Bilan':net<0?'Perte nette':'Gain net',
   direction:p.side>0?'À la hausse':'À la baisse'}
 }
 function read(rows){
  const seen=rows.filter(r=>r.unread).map(r=>data.log.indexOf(r)).filter(n=>n>=0);
  if(!seen.length)return true;
  return transact(0,0,'lecture',d=>{for(const n of seen)d.log[n].unread=false});
 }
 return {activity,overview,trigger,read,unread,reasons,receipt,load,programs,prices,models,appPrice,cap,unit,time,tick,install,buyPC,run,equip,movePlan,transfer,collect,reserve,rate,sync,current,value,proceeds,buy,sell,limits,
  get data(){return data},get error(){return error},get market(){return market}};
}
