'use strict';
// Le coffre est tiré une fois, au dernier coup porté. Les bornes de prix et le
// tirage utilisent la même table. Les nombres sont les poids des raretés.
const AmberGardiens=(()=>{
 const list=[
  ['Super Idol','Émeraude',0x66edaa,10,'Promenade des lanternes',232,3.54],
  ['Tahmed','Saphir',0x4ab9ff,30,'Les dunes du couchant',324,3.98],
  ['Hamta','Améthyste',0xb186ff,75,'Le potager suspendu',410,4.52],
  ['Victor','Rubis',0xff475f,150,'La digue de Plancoët',510,4.92],
  ['Allard','Céleste',0xffce44,300,'Amphithéâtre zéro',612,6.45],
  ['Alain Ducasse','Cosmique',0x87edff,750,'Le Dernier Service',1200,8.2]
 ];
 const items=AmberJeux.items;
 return list.map(([name,gem,color,cost,place,hp,size],id)=>{
  // Une pièce maîtresse par coffre. Les autres tirages utilisent les prix
  // réels de la vitrine. On ne modifie jamais la valeur d'un objet.
  const [few,many,min,max]=[[3,4,15,50],[4,5,45,130],[5,6,120,350],[6,8,250,800],[8,10,550,3000],[9,10,1500,3000]][id];
  const weights=[[45,47,8],[0,38,55,7],[0,0,66,34],[0,0,16,80,4],[0,0,0,69,30,1],[0,0,0,0,0,0,100]][id];
  const rates=weights.flatMap((weight,tier)=>{
   if(!weight)return [];
   const row=items.filter(o=>o.tier===tier&&o.price+(few-1)*4<=max);
   return [{tier,weight,label:row[0].label,color:row[0].color,min:row[0].price,max:row.at(-1).price}];
  });
  const prize=(random=Math.random)=>{
   const pick=row=>row[Math.floor(random()*row.length)];
   const n=few+Math.floor(random()*(many-few+1));
   let ticket=random()*100;
   const rank=rates.find(row=>(ticket-=row.weight)<0)||rates.at(-1);
   const main=pick(items.filter(o=>o.tier===rank.tier&&o.price+(n-1)*4<=max));
   const extras=items.filter(o=>o.tier<=Math.min(3,main.tier));
   const bag=[main];
   let total=main.price;
   // À chaque tirage réserver assez de place pour les objets suivants,
   // même pour les coffres dont la pièce maîtresse est une relique.
   while(bag.length<n){
    const left=n-bag.length-1;
    const valid=extras.filter(o=>total+o.price+4*left<=max&&total+o.price+extras.at(-1).price*left>=min);
    const fresh=valid.filter(o=>!bag.includes(o));
    const pool=fresh.length&&random()<.86?fresh:valid;
    const o=pool[Math.floor(random()**1.38*pool.length)];
    total+=o.price;bag.push(o);
   }
   return bag.sort((a,b)=>a.tier-b.tier||a.price-b.price).map(o=>o.id);
  };
  const dialogue=['idol','tahmed','hamta','victor','allard','ducasse'][id];
  return {id,name,gem,color,rates,dialogue,css:'#'+color.toString(16).padStart(6,'0'),
   cost,place,hp,size,few,many,min,max,prize};

 });
})();

function AmberTempsDuel(n){
 return n?Math.floor(n/600)+':'+String(Math.floor(n/10)%60).padStart(2,'0')+'.'+n%10:'—';
}

function AmberAventure(cash,commit){
 const bosses=AmberGardiens,valid=i=>Number.isInteger(i)&&i>=0&&i<bosses.length;
 const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const row=()=>bosses.map(()=>0);
 const fresh=()=>({keys:row(),wins:row(),lost:row(),best:row(),perfect:row(),revealed:false,fight:null,prizes:[],drops:[]});
 let data=fresh(),error='',insurable=-1;
 function load(raw){
  data=fresh();error='';insurable=-1;
  if(!raw)return;
  for(const field of ['keys','wins','lost','best','perfect'])data[field]=bosses.map((_,i)=>safe(raw[field]?.[i]));
  data.revealed=unlocked()&&raw.revealed===true;
  const f=raw.fight;
  // Conserver la progression relative d’un duel entamé avant le rééquilibrage.
  const hpFor=(id,hp)=>{
   const max=bosses[id].hp,previous=f.version===2||id===5?max:[466,728,921,1143,1438][id];
   return Math.min(max,Math.max(1,Math.round((safe(hp)||previous)*max/previous)));
  };
  if(valid(f?.id))data.fight={version:2,id:f.id,life:Math.min(3,f.version===2?safe(f.life)||3:Math.ceil((safe(f.life)||100)*.03)),
   hp:hpFor(f.id,f.hp),demon:f.id===4&&f.demon===true,time:safe(f.time),hearts:safe(f.hearts)&7,
   slammed:!!f.slammed,woodTicks:safe(f.woodTicks),diveTicks:safe(f.diveTicks),
   phase:Math.min(f.id>=3?3:2,safe(f.phase)),turn:safe(f.turn),damage:safe(f.damage),parries:safe(f.parries),timber:f.id===3?Math.min(54,safe(f.timber)):0,
   recovery:Array.isArray(f.recovery)?f.recovery.filter(h=>h&&Number.isFinite(h.x)&&Number.isFinite(h.z)&&Math.hypot(h.x,h.z)<12).slice(0,2):[],
   habits:['slam','punch','kick','charge','bounce'].map((_,i)=>Math.min(9,safe(f.habits?.[i]))),
   meals:Math.min(2,safe(f.meals)),openings:safe(f.openings)};
  if(f?.id===5){
   data.fight.service=serviceSave(f.service||{});
   // Les anciennes poursuites ont deux compteurs. Conserver le plus bas
   // à la reprise pour ne rendre ni cœur ni point de blindage.
   if(['flight','turbo'].includes(data.fight.service.stage))
    data.fight.life=Math.min(data.fight.life,safe(f.service.armor)||3);
   data.revealed=true;
  }
  const toy=n=>Number.isInteger(n)&&!!AmberJeux.items[n];
  if(Array.isArray(raw.prizes)){
   for(const p of raw.prizes)if(valid(p?.id)){
    // Ancien coffre encore fermé, garder son objet et convertir la bourse
    // en objets de même valeur totale. Les parties déjà payées sont intactes.
    const extra=[[0,2],[3,3,6],[8,9,2],[12,7,5,7],[14,12,10,4]];
    const batch=Array.isArray(p.items)?p.items.filter(toy):toy(p.toy)?[...(extra[p.id]||[]),p.toy]:[];
    if(batch.length)data.prizes.push({id:p.id,items:batch});
   }
  }
  if(Array.isArray(raw.drops))for(const drop of raw.drops){
   if(toy(drop?.toy)&&Number.isSafeInteger(drop.slot)&&drop.slot>=0)
    data.drops.push({slot:drop.slot,toy:drop.toy});
  }
 }
 // Clés, réserve engagée, inventaire et solde changent dans la même écriture.
 function change(delta,kind,fn){
  error='';
  if(cash.balance()+delta<0){error='Il manque '+(-delta-cash.balance())+' pièces.';return false}
  const before=data,oldBag=cash.data.inventory;
  data=JSON.parse(JSON.stringify(before));fn(data);
  if(commit(delta,kind))return true;
  data=before;cash.data.inventory=oldBag;
  error='Écriture impossible. Vérifie le stockage local.';return false;
 }
 function unlocked(){return data.wins.slice(0,5).every(n=>n>0)}
 // Ce raccourci de test atteste les cinq victoires sans attribuer de butin,
 // de record, de clés ou de pièces. Une nouvelle saisie ne cumule rien.
 function testTrophies(){
  if(data.fight||unlocked())return false;
  return change(0,'save',d=>{
   for(let j=0;j<5;j++)d.wins[j]=Math.max(1,d.wins[j]);
   d.revealed=false
  })
 }
 function reveal(){return unlocked()&&(data.revealed||change(0,'save',d=>d.revealed=true))}
 // Si la partie est fermée pendant une transition, reprendre cette scène
 // sans faire rejouer le coup décisif ni créditer deux fois la victoire.
 function serviceSave(s){
  const cap=(n,lo,hi,def=lo)=>Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):def;
  const stage=['prairie','orbit','circle','table','launch','flight','turbo'].includes(s.stage)?s.stage:'prairie';
  const after={prairie:'lift',orbit:'ring',circle:'join',table:'flee',launch:'launch'};
  return {stage,movie:after[stage]===s.movie?s.movie:'',
   tablets:[0,1,2].map(i=>cap(s.tablets?.[i],0,90,90)),last:safe(s.last)%4,selected:safe(s.selected)%3,
   // Une frappe engagée reprend à la bonne distance, y compris si
   // l'onglet s'est fermé entre l'anticipation et le contact.
   solarX:cap(s.solarX,-13.6,13.6,0),solarZ:cap(s.solarZ,-13.6,13.6,9.18),
   solar:cap(s.solar,0,.5,0),cds:[0,1,2].map(i=>cap(s.cds?.[i],0,12)),cracks:safe(s.cracks),
   chase:cap(s.chase,0,1),falls:safe(s.falls),
   guard:s.guard?1:0,seals:cap(safe(s.seals),0,2),tabletRound:s.tabletRound?1:0};
 }
 function buy(id){
  if(!valid(id)||id===5&&!unlocked()||data.fight)return false;
  return change(-bosses[id].cost,'key',d=>d.keys[id]++);
 }
 function start(id){
  if(!valid(id)||id===5&&!unlocked()||!data.keys[id]||data.fight)return false;
  insurable=-1;
  return change(0,'enter',d=>{
   d.keys[id]--;
   d.fight={version:2,id,life:3,hp:bosses[id].hp,time:0,turn:0,hearts:0,timber:0,damage:0,parries:0};
  });
 }
 // Un rechargement reprend le duel engagé, sans ressusciter une cible ni
 // rendre un soin déjà pris. Les attaques en vol sont interrompues.
 function checkpoint(f){
  if(!data.fight||f.id!==data.fight.id||f.life<=0||f.hp<=0)return false;
  if(f.id===5)return change(0,'save',d=>Object.assign(d.fight,{
   slammed:!!f.slammed,hp:Math.ceil(f.hp),life:f.life,time:Math.floor(f.time*10),damage:f.damage,phase:f.phase,service:serviceSave(f)
  }));
  return change(0,'save',d=>Object.assign(d.fight,{life:f.life,hp:f.hp,slammed:!!f.slammed,demon:f.id===4&&!!f.demon,time:Math.floor(f.time*10),hearts:f.hearts,turn:f.turn,phase:f.phase,timber:f.timber,woodTicks:Math.ceil(f.rebuild*120),diveTicks:Math.ceil(f.diveLock*120),damage:f.damage,parries:f.parries,
   recovery:f.heals.filter(o=>!o.used).map(({x,z,index})=>({x,z,index})),habits:f.habits,meals:f.meals,openings:f.openings}));
 }
 function finish(win,time,damage){
  if(!data.fight)return false;
  const {id}=data.fight;
  const saved=change(0,win?'win':'defeat',d=>{
   d.fight=null;
   if(win){
    d.wins[id]++;
    if(damage===0)d.perfect[id]++;
    const ticks=Math.max(1,Math.round(time*10));
    if(!d.best[id]||d.best[id]>ticks)d.best[id]=ticks;
    d.prizes.push({id,items:bosses[id].prize()});
   }else{
    d.lost[id]++;
    if(id)d.keys[id-1]++;
   }
  });
  if(saved)insurable=win?-1:id;
  return saved
 }
 function restoreKey(id){
  if(id!==insurable||!valid(id)||data.fight||(id>0&&!data.keys[id-1]))return false;
  const saved=change(0,'save',d=>{if(id)d.keys[id-1]--;d.keys[id]++});
  if(saved)insurable=-1;
  return saved
 }
 function scatter(slots){
  const prize=data.prizes[0];
  if(!prize||slots.length!==prize.items.length||new Set(slots).size!==slots.length)return false;
  return change(0,'scatter',d=>{
   d.prizes.shift();
   slots.forEach((slot,i)=>d.drops.unshift({slot,toy:prize.items[i]}));
  });
 }
 function claim(slot,keep){
  const at=data.drops.findIndex(d=>d.slot===slot);
  if(at<0||keep&&!cash.data.installed)return false;
  const {toy}=data.drops[at];
  const gain=keep?0:AmberJeux.items[toy].price;
  return change(gain,keep?'collect':'sell',d=>{
   d.drops.splice(at,1);
   if(keep){
    const bag=cash.data.inventory;
    cash.data.inventory={...bag,[toy]:(bag[toy]||0)+1};
   }
  });
 }
 return {get unlocked(){return unlocked()},testTrophies,reveal,restoreKey,declineKey:()=>{insurable=-1},get data(){return data},get error(){return error},load,buy,start,checkpoint,finish,scatter,claim};
}
