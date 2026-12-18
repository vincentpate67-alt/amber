'use strict';
// Integer prize tickets. A gift is one ticket, no matter how many people play.
const GiftDraw=(()=>{
 const tau=2*Math.PI,mod=(a,b)=>((a%b)+b)%b;
 function randomInt(n){
   if(!Number.isSafeInteger(n)||n<1||n>0x100000000)throw RangeError('Nombre de parts incorrect');
   if(!globalThis.crypto?.getRandomValues)return Math.floor(Math.random()*n);
   const max=0x100000000-(0x100000000%n),v=new Uint32Array(1);
   do{globalThis.crypto.getRandomValues(v)}while(v[0]>=max);
   return v[0]%n;
 }
 // Interleave names so a player's parcels are spread around the circle.
 function slots(list){
   const all=[];
   for(const p of list)for(let j=0;j<p.left;j++)all.push({owner:p,where:(j+.5)/p.left});
   return all.sort((a,b)=>a.where-b.where||a.owner.id-b.owner.id).map(a=>a.owner);
 }
 // The fixed pointer is at twelve o'clock. Sector 0 starts centred on it.
 const index=(rotation,count)=>Math.floor(mod(.5-rotation*count/tau,count))%count;
 function turn(rotation,count){
   const ticket=randomInt(count),step=tau/count;
   const stop=-step*ticket+(Math.random()-.5)*Math.min(.57*step,1.091);
   return {ticket,travel:(22+randomInt(4))*tau+mod(stop-rotation,tau)};
 }
 function motion(u,travel,seconds){
   const q=Math.max(0,1-u),power=2.53;
   return {distance:travel*(1-q**power),rate:power*travel*q**(power-1)/(seconds*tau)};
 }
 return {slots,index,turn,motion,tau};
})();
function AmberGifts(audio,hooks){
 const $=id=>document.getElementById(id);
 const root=$('giftGame'),form=$('giftForm'),rows=$('guestRows'),count=$('guestCount'),hint=$('giftHint'),
  stage=$('drawStage'),launch=$('launchWheel'),wheel=$('wheelSpin'),edit=$('editGifts'),meter=$('wheelReadout'),
  roster=$('rosterBody'),reveal=$('winnerReveal'),winnerName=$('winnerName'),
  disc=$('tickets'),rim=$('rim'),rain=$('streamers'),wind=$('wheelWind');
 const {sin,cos,min,max,PI,floor,random}=Math,{tau}=GiftDraw;
 const colors=['#ec546d','#24b69c','#9e74e2','#f99942','#429fdf','#d660aa','#7abb4d','#d5573e','#4477d9','#c676d1','#428b73','#d88d34'];
 const make=(tag,cls,label)=>{const a=document.createElement(tag);a.className=cls;if(label!==undefined)a.textContent=label;return a};
 const button=(label,action,alt)=>{const b=make('button','countButton',label);b.type='button';b.onclick=action;b.setAttribute('aria-label',alt);return b};
 const total=()=>people.reduce((n,p)=>n+p.left,0);
 const copy=AmberDialogues.Cadeaux;
 const caption=n=>(n===1?copy.one:copy.many).replaceAll('{nombre}',String(n));
 $('wheelHeading').textContent=copy.title;
 $('editNames').textContent=copy.back;edit.textContent=copy.edit;
 $('winnerPrompt').textContent=copy.listen;
 wheel.setAttribute('aria-label',copy.launch);
 let phase='off',people=[],tickets=[],rotation=0,spinTime=0,duration=0,turn,startedAt=0,nextTick=0,
   turnCount=0,lit=-1,winner=null,bits=[],clock=0,lightStep=-1;
 const visible=()=>phase!=='off'&&phase!=='waiting';
 function hide(){
   audio.wheelMotion(0);bits=[];gusts=[];stage.inert=false;
   reveal.hidden=true;winnerName.textContent='';
   root.hidden=true;phase='waiting';document.body.classList.remove('giving');
   rain.getContext('2d').clearRect(0,0,rain.width,rain.height);
   wind.getContext('2d').clearRect(0,0,512,512);
   if(root.contains(document.activeElement))document.activeElement.blur();
 }
 function clear(){
   hide();phase='off';people=[];tickets=[];winner=turn=null;turnCount=rotation=0;
   rows.replaceChildren();roster.replaceChildren();meter.textContent=count.value='';
   $('parcelTotal').textContent=$('giftsLeft').textContent='';
   for(const canvas of [disc,rim])canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
 }
 function start(view){
   phase=view;root.hidden=false;root.dataset.step=view;document.body.classList.add('giving');
   form.hidden=view==='ready';stage.hidden=!form.hidden;hint.classList.remove('invalid');
   $('giftWheel').hidden=$('wheelHeading').hidden=stage.hidden;
   $('giftQuestion').hidden=form.hidden;
   root.setAttribute('aria-labelledby',form.hidden?'wheelHeading':'giftQuestion');
   if(view==='ready'){prepareWheel();return}
   const names=view==='names';
   $('giftQuestion').textContent=names?copy.names:copy.amounts;
   $('giftStep').textContent=names?copy.step1:copy.step2;
   $('giftCaption').textContent=names?copy.guests:copy.toOpen;
   $('groupSize').hidden=!names;$('parcelTotal').hidden=names;$('editNames').hidden=names;
   hint.textContent=names?copy.addName:copy.rule;
   $('sendGuests').textContent=names?copy.submit:copy.next;
   if(!people.length)people.push({name:'',left:1});
   refresh();rows.scrollTop=0;
   if(names)rows.querySelector('input')?.focus({preventScroll:true});
   else $('sendGuests').focus({preventScroll:true});
 }
 function counts(){
   count.value=String(people.length);$('removeGuest').disabled=people.length<=1;$('addGuest').disabled=people.length>=1000;
   $('parcelTotal').textContent=caption(total());
 }
 function resizeList(n,focus=false){
   if(phase!=='names')return;
   n=max(1,min(1000,Math.trunc(n)||1));
   if(people.length===n){counts();return}
   while(people.length<n)people.push({name:'',left:1});
   people.length=n;
   refresh();audio.fx('tap');
   if(focus){const field=rows.lastElementChild.querySelector('input');field.focus();field.scrollIntoView({block:'nearest'})}
 }
 function refresh(){
   counts();rows.replaceChildren();
   people.forEach((p,i)=>{
     p.id=i;p.tint=colors[i%colors.length];
     const row=make('div','guestRow'),tag=make('b','guestIndex',String(i+1));
     tag.style.backgroundColor=p.tint;row.append(tag);
     if(phase==='names'){
       const field=make('input','guestName');
       field.type='text';field.autocomplete='off';field.spellcheck=false;field.maxLength=40;
       field.placeholder=copy.field.replaceAll('{numero}',String(i+1));field.value=p.name;field.setAttribute('aria-label',field.placeholder);
       field.oninput=()=>{p.name=field.value;field.removeAttribute('aria-invalid');hint.classList.remove('invalid');hint.textContent=copy.addName};
       field.onkeydown=e=>{
         if(e.key==='Enter'&&!e.isComposing&&row.nextElementSibling){e.preventDefault();row.nextElementSibling.querySelector('input').focus()}
       };
       const remove=button('−',()=>{if(people.length<=1)return;people.splice(i,1);refresh();audio.fx('back')},'Retirer la personne '+(i+1));
       remove.disabled=people.length<=1;row.append(field,remove);
     }else{
       const label=make('span','guestLabel',p.label),control=make('div','stepper'),amount=make('output','',String(p.left));
       const shift=d=>{
         p.left=max(1,p.left+d);amount.textContent=String(p.left);minus.disabled=p.left===1;
         counts();audio.fx(d>0?'parcelUp':'back');
       };
       const minus=button('−',()=>shift(-1),'Retirer un cadeau à '+p.label);
       minus.disabled=p.left===1;
       control.append(minus,amount,button('+',()=>shift(1),'Ajouter un cadeau à '+p.label));
       row.append(label,control);
     }
     rows.append(row);
   });
 }
 $('addGuest').onclick=()=>resizeList(people.length+1,true);
 $('removeGuest').onclick=()=>resizeList(people.length-1);
 count.onchange=()=>resizeList(Number(count.value));
 count.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();resizeList(Number(count.value),true)}};
 $('giftExit').onclick=()=>hooks.quit();
 $('editNames').onclick=()=>{audio.fx('back');start('names')};
 edit.onclick=()=>{if(phase==='ready'&&!turnCount){audio.fx('back');start('counts')}};
 form.onsubmit=e=>{
   e.preventDefault();
   if(phase==='names'){
     const used=new Set();
     for(const p of people){
       const name=p.name.trim().replace(/\s+/gu,' ');
       if(!name){
         const f=rows.children[p.id].querySelector('input');
         f.setAttribute('aria-invalid','true');f.focus();
         hint.classList.add('invalid');hint.textContent=copy.missing.replaceAll('{numero}',String(p.id+1));audio.fx('back');return;
       }
       p.name=name;p.label=name;
       for(let j=2;used.has(p.label.toLocaleLowerCase('fr'));j++)p.label=name+' ('+j+')';
       used.add(p.label.toLocaleLowerCase('fr'));
     }
     audio.fx('tap');hide();hooks.askCounts(people.length);
   }else if(phase==='counts'){audio.fx('portoOpen');start('ready')}
 };
 function updateRoster(){
   $('giftsLeft').textContent=caption(total());roster.replaceChildren();
   for(const p of people){
     if(!p.left)continue;
     const row=make('div','parcelRow'),dot=make('i','',String(p.id+1));
     dot.setAttribute('aria-hidden','true');
     dot.style.backgroundColor=p.tint;
     row.append(dot,make('span','',p.label),make('strong','',String(p.left)));
     if(winner===p)row.classList.add('winner');
     roster.append(row);
   }
   if(!total())roster.append(make('div','emptyGifts',copy.empty));
 }
 function prepareWheel(){
   tickets=GiftDraw.slots(people);winner=null;turn=null;rotation=0;lit=-1;lightStep=-1;clock=0;
   updateRoster();roster.scrollTop=0;paintDisc();paintRim(0);setRotation(0);
   meter.hidden=true;reveal.hidden=true;edit.hidden=turnCount!==0;
   launch.disabled=wheel.disabled=false;launch.textContent=copy.launch;
   launch.focus({preventScroll:true});
 }
 // Draw the wheel once per round and rotate only this canvas. The frame,
 // centre medallion and pointer never move with the sectors.
 function paintDisc(){
   const a=disc.getContext('2d'),n=tickets.length;if(!n)return;
   const step=tau/n;a.clearRect(0,0,960,960);a.save();a.translate(480,480);
   const size=min(68,Math.floor(1520/n));
   for(let i=0;i<n;i++){
     const p=tickets[i],theta=-PI/2+i*step;
     a.save();a.rotate(theta);
     a.beginPath();a.moveTo(0,0);a.arc(0,0,425,-step*.5,step*.5);a.closePath();
     a.fillStyle=p.tint;a.fill();
     if(n>1){a.lineWidth=min(5,480/n);a.strokeStyle='#ffedcd';a.stroke()}
     a.save();a.clip();
     for(const [radius,thick,c] of [[405,37,'#49134026'],[382,7,'#fffada63'],[126,49,'#53234627'],[151,4,'#fffbe242']]){
       a.strokeStyle=c;a.lineWidth=thick;a.beginPath();a.arc(0,0,radius,0,tau);a.stroke();
     }
     if(i===lit){a.fillStyle='#ffef8477';a.fillRect(-430,-430,860,860)}
     a.restore();
     if(n<=72){
       let label=p.label,fs=size;
       a.font=fs+'px Jersey, sans-serif';
       if(a.measureText(label).width>242){
         fs=max(min(32,size),Math.floor(fs*242/a.measureText(label).width));a.font=fs+'px Jersey, sans-serif';
         if(a.measureText(label).width>242){
           let short=Array.from(label);while(short.length>1&&a.measureText(short.join('')+'…').width>242)short.pop();
           label=short.join('')+'…';
         }
       }
       a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';
       a.translate(259,0);if(cos(theta)<-.001)a.rotate(PI);
       a.lineWidth=max(3,fs*.123);a.strokeStyle='#452444';a.strokeText(label,0,1);
       a.fillStyle='#fff9de';a.fillText(label,0,0);
     }
     if(n<=34){
       a.fillStyle='#fff1ad';a.fillRect(351,-3,24,6);a.fillRect(360,-12,6,24);
       a.fillStyle='#fffbee';a.fillRect(357,-6,12,12);
     }
     a.restore();
   }
   a.restore();
 }
 function paintRim(frame){
   const a=rim.getContext('2d');a.clearRect(0,0,960,960);a.save();a.translate(480,480);
   const ring=(r,w,color)=>{a.beginPath();a.arc(0,0,r,0,tau);a.lineWidth=w;a.strokeStyle=color;a.stroke()};
   ring(440,76,'#52233f');ring(440,60,'#a72f52');ring(443,51,'#f35360');
   ring(465,8,'#ff957c');ring(456,6,'#ffcb8b');
   ring(437,31,'#c33955');ring(417,13,'#ffaa44');ring(411,6,'#fff1ab');ring(405,6,'#652744');
   // Fixed specular bands on the hard shell, independent from the rotating disc.
   for(const [start,end] of [[3.31,4.17],[4.245,4.415],[4.499,4.87],[5.49,5.63]]){
     a.beginPath();a.arc(0,0,466,start,end);a.lineWidth=7;a.strokeStyle='#ffecd1';a.stroke();
   }
   for(let j=0;j<36;j++){
     const x=Math.round(439*sin(j*PI/18)),y=Math.round(439*cos(j*PI/18));
     const lit=(j+frame)%3===0;
     a.fillStyle='#902846';a.fillRect(x-14,y-6,28,15);a.fillRect(x-9,y-12,18,27);
     a.fillStyle=lit?'#fffbd9':'#ffc04c';a.fillRect(x-11,y-7,22,14);a.fillRect(x-7,y-11,14,22);
     a.fillStyle='#fffada';a.fillRect(x-6,y-7,7,6);
     if(lit){a.fillStyle='#fff8a8b8';a.fillRect(x-18,y-3,36,6);a.fillRect(x-3,y-18,6,36)}
   }
   ring(60,97,'#592445');ring(59,84,'#e98342');ring(58,74,'#ffdd69');ring(56,59,'#fff6bb');
   ring(41,76,'#a13356');ring(37,71,'#fff0c1');
   const icon=['  XX    XX  ',' XGGX  XGGX ',' XGXGXXGXGX ','  XGGGGGGX  ','XXXXXXXXXXXX','XRRRRGGRRRRX','XHHHHGGHHHHX','XXXXXXXXXXXX',' XRDDGGDDRX ',' XRRRGGRRRX ',' XRRRGGRRRX ',' XRRRGGRRRX ',' XXXXXXXXXX '];
   const pal={X:'#482039',G:'#ffdc54',H:'#ff9481',R:'#f84251',D:'#be2146'};
   icon.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!==' '){a.fillStyle=pal[row[i]];a.fillRect(-48+8*i,-52+8*j,8,8)}});
   a.restore();
 }
 function setRotation(angle){
   rotation=angle;disc.style.transform='rotate('+rotation+'rad)';
   const id=GiftDraw.index(angle,tickets.length);
   if(meter.textContent!==tickets[id].label)meter.textContent=tickets[id].label;
   return id;
 }
 // A single decelerating turn with continuous velocity and acceleration at rest.
 // Particles, lights and audio all follow the actual angular speed.
 let gusts=[],quietMotion=false,settleTime=0;
 function spin(){
   if(phase!=='ready'||!tickets.length)return;
   audio.start();phase=root.dataset.step='spinning';launch.disabled=wheel.disabled=true;edit.hidden=true;
   launch.textContent=copy.spinning;meter.hidden=false;
   turn=GiftDraw.turn(rotation,tickets.length);duration=10.2+random()*.97;
   quietMotion=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   gusts=Array.from({length:quietMotion?25:58},(_,i)=>({
     theta:random()*tau,age:random(),life:.42+random()*.72,drift:.38+random()*.55,
     radius:178+random()*14,spread:10+random()*48,tail:.09+random()*.46,
     color:['#fffae0','#bcf3ff','#fff','#d9feff','#ffe395'][i%5],star:i%5===0
   }));
   spinTime=nextTick=settleTime=0;startedAt=rotation;audio.fx('wheelStart');
 }
 wheel.onclick=launch.onclick=spin;
 function drawWind(dt,rate){
   const a=wind.getContext('2d');a.clearRect(0,0,512,512);
   const v=min(1,rate/5.4),amount=Math.sqrt(v);
   if(amount<.015)return;
   a.save();a.translate(256,256);
   for(const g of gusts){
     g.age+=dt/g.life*(.33+.67*amount);
     if(g.age>=1){g.age-=1;g.theta=random()*tau}
     const t=g.age,life=sin(t*PI),r=g.radius+g.spread*t,th=g.theta+=dt*(.24+rate*1.77)*g.drift;
     const len=g.tail*(.21+.79*amount)*life,alpha=life*min(1,amount*1.93);
     a.fillStyle=g.color;
     // Small stepped arcs are intentionally drawn on a low-resolution layer.
     if(!g.star){
       const span=max(1,Math.ceil(len*r/2.5));
       for(let j=0;j<span;j++){
         const k=j/span,at=th-len*k,q=r-k*4*life;
         a.globalAlpha=(1-k)*alpha*.8;
         a.fillRect(Math.round(cos(at)*q),Math.round(sin(at)*q),3,3);
       }
     }
     const x=Math.round(cos(th)*r),y=Math.round(sin(th)*r);
     a.globalAlpha=alpha;a.fillRect(x-1,y-1,4,4);
     if(g.star){a.fillRect(x,y-4,2,10);a.fillRect(x-4,y,10,2)}
   }
   a.restore();
 }
 function confetti(){
   const palette=['#ffdb50','#ff5870','#fff2c0','#8bf5d7','#ae99ff','#ff9a48'];
   bits=Array.from({length:quietMotion?56:164},(_,i)=>({
     x:.5+((i%2)*2-1)*.177,y:.6,vx:(random()-.5)*.81,vy:-.35-random()*.93,
     life:1.55+random()*1.7,t:-random()*.3,c:palette[i%6],w:5+random()*9
   }));
 }
 function stopWheel(){
   if(phase!=='spinning')return;
   audio.wheelMotion(0);gusts=[];wind.getContext('2d').clearRect(0,0,512,512);
   const at=setRotation(startedAt+turn.travel);lit=at;
   // Read the exact label under the pointer. Commit this draw exactly once.
   winner=tickets[at];winner.left--;turnCount++;phase=root.dataset.step='settling';
   paintDisc();updateRoster();audio.fx('wheelStop');launch.textContent=copy.stop;
 }
 function fitWinner(){
   const a=disc.getContext('2d');a.save();a.font='100px Jersey, sans-serif';
   const width=a.measureText(winner.label).width;a.restore();
   winnerName.style.setProperty('--fitName',Math.min(24,8650/max(1,width)).toFixed(3)+'vw');
 }
 function showWinner(){
   phase=root.dataset.step='result';clock=0;winnerName.textContent=winner.label;
   fitWinner();stage.inert=true;reveal.hidden=false;reveal.focus({preventScroll:true});
   confetti();audio.fx('wheelWin');
 }
 // No timer, keyboard repeat or spin click may dismiss the result.
 reveal.onclick=e=>{
   if(phase!=='result')return;
   e.stopPropagation();hide();audio.fx('tap');
   hooks.announce(winner.label,total(),turnCount);
 };
 function drawBits(dt){
   const w=innerWidth,h=innerHeight;
   if(rain.width!==w||rain.height!==h){rain.width=w;rain.height=h}
   const a=rain.getContext('2d');a.clearRect(0,0,w,h);
   a.save();
   for(const b of bits){
     b.t+=dt;if(b.t<0||b.t>=b.life)continue;
     const k=b.t;
     a.save();a.translate((b.x+b.vx*k)*w,(b.y+b.vy*k+.53*k*k)*h);a.rotate(k*9+b.w);
     a.globalAlpha=min(1,(b.life-k)*3);a.fillStyle=b.c;
     a.fillRect(0,0,b.w*(.14+.92*Math.abs(sin(k*12))),b.w*1.36);a.restore();
   }
   a.restore();
   if(clock>3.7)bits=[];
 }
 function update(dt){
   if(!visible()||!form.hidden)return;
   clock+=dt;
   if(phase==='result'){if(bits.length)drawBits(dt);return}
   if(phase==='settling'){
     settleTime+=dt;if(settleTime>=.36)showWinner();return;
   }
   const step=phase==='spinning'?floor(rotation*1.2)%3:floor(clock*4)%3;
   if(lightStep!==step){lightStep=step;paintRim(step)}
   if(phase!=='spinning')return;
   spinTime+=dt;
   const u=min(1,spinTime/duration),drive=GiftDraw.motion(u,turn.travel,duration);
   const old=rotation,ticketsBefore=floor(old*tickets.length/tau+.5);
   setRotation(startedAt+drive.distance);
   drawWind(dt,drive.rate);audio.wheelMotion(drive.rate,rotation);
   const sector=floor(rotation*tickets.length/tau+.5)!==ticketsBefore;
   // The fine clicks are the rim pegs. Crossing a named sector has its
   // own deeper sound, even with just one or two presents remaining.
   const peg=floor(rotation*36/tau)!==floor(old*36/tau);
   if((sector||peg)&&spinTime>=nextTick){
     audio.fx(sector?'wheelTick':'wheelPeg',min(1,drive.rate/5.6));
     nextTick=spinTime+.042;
   }
   if(u>=1)stopWheel();
 }
 // Keep name entry, including M, E, F, spaces and accented input, native.
 function key(e,k){
   if(!visible())return false;
   if(phase==='result'){
     if(!e.altKey&&!e.ctrlKey&&!e.metaKey)e.preventDefault();
     return true;
   }
   if(k==='Escape'&&!e.isComposing){e.preventDefault();if(!e.repeat)hooks.quit();return true}
   if(k==='Tab'){
     const options=Array.from(root.querySelectorAll('button:not(:disabled),input')).filter(x=>x.getClientRects().length);
     const i=options.indexOf(document.activeElement);
     if(options.length&&(i<0||i===(e.shiftKey?0:options.length-1))){
       e.preventDefault();options[e.shiftKey?options.length-1:0].focus();
     }
     return true;
   }
   if(form.hidden&&['Space','Enter','NumpadEnter'].includes(k)){
     if(document.activeElement===$('giftExit')||document.activeElement===edit)return true;
     e.preventDefault();if(!e.repeat)launch.onclick();
   }
   return true;
 }
 document.fonts?.ready?.then(()=>{if(visible()&&form.hidden)paintDisc();if(phase==='result')fitWinner()});
 return {start,clear,hide,key,update,get phase(){return phase},get visible(){return visible()},get remaining(){return total()}};
}
