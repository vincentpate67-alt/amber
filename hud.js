'use strict';
function AmberFieldHUD(chime,onGain){
 const el=id=>document.getElementById(id);
 const dash=el('dashbar'),bar=el('ready'),coins=el('coinHUD'),total=el('coinTotal'),bonus=el('coinGain');
 const format=new Intl.NumberFormat('fr-FR');
 const counter={node:coins,travel:0,life:0},meter={node:dash,travel:0,life:0};
 const flame={node:el('sportRun'),travel:0,life:0},coinSlot=el('coinSlot'),runSlot=el('runSlot');
 let cooldownMax=0,pinned=false;
 function streak(n){
   if(!n){flame.life=Math.min(flame.life,.325);return}
   show(flame,Infinity);
   const shade=n>=50?'#ffd4ff':n>=20?'#dd91ff':n>=10?'#6cdeff':n>=5?'#ff6465':'#ffb13e';
   const node=flame.node;
   node.style.setProperty('--fire',shade);node.classList.toggle('rainbow',n>=50);
   el('sportCount').textContent=n+' de suite';
   node.classList.remove('pop');void node.offsetWidth;node.classList.add('pop');
 }
 function move(h){
   const u=h.travel,f=u*u*(3-2*u);
   // The entire box (including safe margin and shadow) starts beyond the viewport.
   if(h===counter)coinSlot.style.setProperty('--shown',String(f));
   if(h===flame){runSlot.style.setProperty('--shown',String(f));return}
   const offset=1-f;
   h.node.style.setProperty('--remaining',String(offset));
   h.node.style.opacity=String(Math.min(1,Math.max(0,f*3.3)));
 }
 function show(h,seconds){
   h.life=seconds;
   if(h.node.hidden){h.travel=0;move(h);h.node.hidden=false}
   h.node.classList.remove('hud-fade');
 }
 function slide(h,dt){
   if(h.node.hidden)return;
   h.life=Math.max(0,h.life-dt);
   const closing=h.life<=.325;
   h.node.classList.toggle('hud-fade',closing);
   if(closing){
     h.travel=Math.min(h.travel,h.life/.325);
     if(!h.life){h.node.hidden=true;h.travel=0}
   }else if(h.travel<1){
     h.travel=Math.min(1,h.travel+dt/.337);
   }
   move(h);
 }
 function dashUsed(cooldown){
   cooldownMax=cooldown;bar.style.transform='scaleX(0)';
   dash.classList.remove('dash-ready');show(meter,3);
 }
 function value(balance){
   total.textContent=format.format(balance);
   coins.setAttribute('aria-label',total.textContent+(balance===1?' pièce':' pièces'));
 }
 // The save already holds the full award. Only the visible count waits for each arrival.
 const flights=[],icon=coins.querySelector('svg');
 let shown=0,owed=0,untilNext=0,sequence=0,pulse=0,toneWait=0,spacing=.112;
 function clearFlights(){
   for(const f of flights)f.node.remove();
   flights.length=owed=untilNext=pulse=toneWait=0;
   coins.style.setProperty('--bump','1');
 }
 function fly(dt){
   if(!owed&&!flights.length&&!pulse)return;
   untilNext-=dt;toneWait-=dt;
   while(owed&&untilNext<=0){
     const node=icon.cloneNode(true);
     node.setAttribute('class','coinFlight');document.body.appendChild(node);
     const amount=Math.ceil(owed/Math.max(1,24-sequence));
     flights.push({node,age:-untilNext,index:sequence++,amount});
     owed-=amount;untilNext+=spacing;
   }
   const rect=icon.getBoundingClientRect?.(),tx=rect?rect.left+rect.width/2:34,ty=rect?rect.top+rect.height/2:34;
   const cx=innerWidth*.5,cy=innerHeight*.5;
   for(const f of flights){
     f.age+=dt;
     const t=Math.min(1,f.age/.55),u=t*t,arc=Math.sin(t*Math.PI);
     const x=cx+(tx-cx)*u+arc*(Math.cos(f.index*2.4)*57+12);
     const y=cy+(ty-cy)*u+arc*(Math.sin(f.index*2.4)*36-77);
     const scale=Math.min(1,t*8)*(.98+.25*arc-.22*u);
     f.node.style.transform='translate3d('+(x-15)+'px,'+(y-15)+'px,0) scale('+scale+') scaleX('+(.23+.77*Math.abs(Math.cos(t*Math.PI*2)))+')';
   }
   while(flights.length&&flights[0].age>=.55){
     const flight=flights.shift();flight.node.remove();shown+=flight.amount;value(shown);pulse=.212;
     if(toneWait<=0){chime(flight.index);toneWait=.064}
   }
   if(pulse){
     pulse=Math.max(0,pulse-dt);
     coins.style.setProperty('--bump',String(1+.18*Math.sin(Math.PI*(pulse/.212)**2)));
   }
 }
 function pop(amount){
   bonus.textContent=(amount>0?'+':'−')+format.format(Math.abs(amount));
   coins.classList.toggle('spent',amount<0);
   coins.classList.remove('collected');void coins.offsetWidth;coins.classList.add('collected');
 }
 function pickedUp(balance,amount){
   if(amount>0)onGain?.();
   if(!owed&&!flights.length){
     shown=balance-amount;value(shown);sequence=untilNext=0;
   }
   owed+=amount;spacing=Math.min(.112,Math.max(.021,1.52/Math.min(24,owed)));
   bonus.textContent='';coins.classList.remove('spent','collected');
   show(counter,pinned?Infinity:3.25+spacing*Math.min(24,owed));
 }
 function paid(balance,price){
   clearFlights();shown=balance;value(balance);if(price)pop(-price);else bonus.textContent='';
 }
 function shop(inside,balance){
   pinned=inside;
   document.body.classList.toggle('inside-shop',inside);
   if(inside){
     paid(balance);show(counter,Infinity);
   }else if(!coins.hidden)counter.life=.325;
 }
 function tick(dt,cooldown){
   fly(dt);slide(flame,dt);
   if(cooldownMax>0){
     bar.style.transform='scaleX('+Math.min(1,Math.max(0,1-cooldown/cooldownMax))+')';
     if(cooldown<=0){dash.classList.add('dash-ready');cooldownMax=0}
   }
   slide(meter,dt);slide(counter,dt);
 }
 function reset(){
   clearFlights();
   for(const h of [meter,counter,flame]){h.travel=h.life=0;h.node.hidden=true;move(h)}
   cooldownMax=shown=0;total.textContent='0';bonus.textContent='';
   coins.removeAttribute('aria-label');shop(false,0);
 }
 return {streak,dashUsed,pickedUp,tick,reset,paid,shop};
}
