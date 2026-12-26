'use strict';
// A fresh conversation every time. Shuffle only the wording, never a relationship score.
function PortoDialogue(T,camera,world,porto,audio,hooks){
 const {sin,cos,hypot,atan2,PI,min,max,abs,random}=Math,{angle,clamp,damp}=SnowMotion;
 const $=id=>document.getElementById(id),ui=$('conversation'),bubble=$('balloon'),prompt=$('speakKey'),
   words=$('speechText'),rest=$('speechGhost'),who=$('speaker'),replies=$('answers'),keys=Array.from(replies.querySelectorAll('button'));
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 let n=porto.n,seller=false;
 const sportsMenu=()=>menu([porto.label,'sportWho','rules','winnings','bye']);
 const questions=['coins','tryOn','buy','store','bye'];
 function useNPC(npc,area){
   porto=npc;n=npc.n;world=area;seller=!!npc.seller;showPrompt(false);
   const name=npc.name||(seller?'Jacobin':'Porto');
   prompt.setAttribute('aria-label','Parler à '+name+' avec E');
   ui.setAttribute('aria-label','Discussion avec '+name);
   ui.classList.toggle('fisher',!!npc.fisher);ui.classList.toggle('cesar',!!npc.camper);ui.dataset.office=npc.office||'';ui.classList.toggle('guardian',!!npc.guardian);ui.classList.toggle('gardener',!!npc.gardener);ui.classList.toggle('dealer',!!npc.dealer);ui.classList.toggle('seller',seller);ui.dataset.sport=npc.field?.id||'';
 }
 const project=new T.Vector3(),eye=new T.Vector3(),aim=new T.Vector3(),home=new T.Vector3(),defaultRot=new T.Quaternion();
 // All lines and choice labels come from the editable Dialogues folder.
 const choices=AmberDialogues.Choix;
 const bags=new Map();
 function pick(speaker,id){
   const lines=AmberDialogues[speaker][id];
   if(lines.length===1)return lines[0];
   let bag=bags.get(lines);
   if(!bag){bag={pool:[],last:null};bags.set(lines,bag)}
   if(!bag.pool.length){
     const pool=bag.pool=lines.slice();
     for(let i=pool.length-1;i>0;i--){
       const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];
     }
     // First line on first encounter. Never repeat a line across two bags.
     const end=pool.length-1;
     const swap=bag.last===null?pool.indexOf(lines[0]):pool.findIndex(s=>s!==bag.last);
     if(swap>=0&&(bag.last===null||pool[end]===bag.last))[pool[swap],pool[end]]=[pool[end],pool[swap]];
   }
   return bag.last=bag.pool.pop();
 }
 const chat={get partner(){return porto},active:false,leaving:false,gesture:'rest',portoSpeaking:false,syllable:0,amber:false,kind:'',choosing:false};
 let state='idle',line='',idx=0,delay=0,age=0,side=1,blend=0,reverse=0,headroom=0;
 let branch=[],after=null,selection=0,exitTime=0,offended=false,arrive=0,buttonLock=0;
 let lastPrompt=false,giftShot=0;
 const gifts=AmberGifts(audio,{
   quit:()=>close(),
   askCounts(count){
     say('Porto',pick('Porto',count===1?'single':'multiple'),'explain',()=>openGifts('counts'));
   },
   announce(name,left,round){
     const calls=AmberDialogues.Porto.winner;
     const phrase=calls[(round-1)%calls.length].replaceAll('{prenom}',()=>name);
     arrive=.29;
     say('Porto',phrase,'joke',()=>{
       say('Porto',pick('Porto',left?'more':'done'),'explain',()=>menu(['again','quit']));
     });
   }
 });
 function openGifts(page){
   state='gifts';after=null;bubble.hidden=replies.hidden=true;
   chat.amber=chat.choosing=chat.portoSpeaking=false;chat.syllable=0;chat.gesture='rest';
   ui.classList.remove('selecting','amberLine');gifts.start(page);
 }
 function giftNames(){
   say('Porto',pick('Porto','names'),'explain',()=>openGifts('names'));
 }
 function showPrompt(visible){
   if(lastPrompt===visible)return;
   lastPrompt=visible;prompt.hidden=!visible;
 }
 function marker(p,enabled){
   if(!enabled||chat.active||!porto.reachable(p)){showPrompt(false);return}
   camera.updateMatrixWorld();
   project.set(n.x,n.y+(seller?2.77:2.996)-.14*n.sitting,n.z).project(camera);
   const behind=project.z>1||project.z< -1;
   let x=behind?.5:clamp(.5+.5*project.x,.062,.938);
   let y=behind?.81:clamp(.5-.5*project.y,.095,.8);
   if(abs(project.x)>1.4||behind){x=.5;y=.81}
   prompt.style.left=(x*100).toFixed(2)+'%';prompt.style.top=(y*100).toFixed(2)+'%';
   showPrompt(true);
 }
 function say(person,text,pose,done){
   // Long custom lines flow into subsequent bubbles, keeping each speaker
   // and animation active until the last page has been read.
   const cap=innerWidth<600||innerHeight<480?114:175;
   if(text.length>cap){
     const part=text.slice(0,cap+1);
     let end=Math.max(part.lastIndexOf('. '),part.lastIndexOf('! '),part.lastIndexOf('? '))+1;
     if(end<cap*.55)end=part.lastIndexOf(' ');
     if(end<cap*.45)end=cap-Number(/[\uD800-\uDBFF]/.test(part[cap-1]));
     const tail=text.slice(end).trimStart(),finish=done;
     text=text.slice(0,end).trimEnd();
     done=()=>say(person,tail,pose,finish);
   }
   state='text';chat.choosing=false;replies.hidden=true;bubble.hidden=false;
   chat.amber=person==='Amber';chat.gesture=pose;chat.syllable=0;chat.portoSpeaking=false;
   who.textContent=person;ui.classList.toggle('amberLine',chat.amber);
   ui.classList.remove('selecting');bubble.classList.remove('complete');
   bubble.classList.toggle('short',text.length<34);
   line=text;idx=0;delay=arrive>0?.29:.11;age=0;after=done;words.textContent='';rest.textContent=line;
   bubble.setAttribute('aria-label',person+' — '+text);
   bubble.classList.remove('appear');void bubble.offsetWidth;bubble.classList.add('appear');
 }
 function complete(){
   if(state!=='text')return;
   idx=line.length;words.textContent=line;rest.textContent='';state='read';chat.portoSpeaking=false;
   bubble.classList.add('complete');
 }
 function readNext(){
   if(state==='text'){complete();return}
   if(state==='read'){const cb=after;after=null;cb?.()}
 }
 function highlight(i,beep=true){
   selection=(i+branch.length)%branch.length;
   keys.forEach((b,j)=>b.classList.toggle('chosen',j===selection));
   if(beep)audio.fx('ui');
 }
 function menu(ids){
   branch=ids;state='choose';chat.choosing=true;chat.amber=true;chat.gesture='rest';chat.syllable=0;
   bubble.hidden=true;replies.hidden=false;ui.classList.add('selecting');age=0;buttonLock=.12;
   keys.forEach((b,j)=>{
     const entry=choices[ids[j]];b.hidden=!entry;
     if(!entry)return;
     b.querySelector('span').textContent=entry.replace('{prix}',Herbier.appPrice).replace('{tarif}',hooks.cash.appPrice);b.dataset.kind=ids[j];
     b.classList.toggle('wide',j===ids.length-1&&ids.length%2===1);
   });
   highlight(0,false);audio.fx('portoChoice');
 }
 let customer,seedMenu;
 const garden=hooks.garden,plots=garden.plantation;
 const gardenHome=()=>menu(['seeds',garden.held?'giveBack':'lendCan','gardenApp','gardenInfo','bye']);
 const gardenInfo=()=>menu(['gardenWho','gardenHow','gardenWater','gardenBack']);
 function antoine(id,done=gardenHome,pose='explain'){
   const missing=Herbier.appPrice-customer.coins;
   const phrase=pick('Antoine',id).replace('{prix}',Herbier.appPrice).replace('{manque}',missing+(missing===1?' pièce':' pièces'));
   say('Antoine',phrase,pose,done);
 }
 function showSeeds(){
   state='seeds';after=null;bubble.hidden=replies.hidden=true;
   chat.amber=chat.choosing=chat.portoSpeaking=false;chat.syllable=0;chat.gesture='rest';
   ui.classList.remove('selecting','amberLine');
   seedMenu??=AmberGraineterie(T,hooks.renderer,garden,audio,gardenHome);
   seedMenu.open(customer);
 }
 function chooseGarden(id){
   if(id==='gardenInfo'){gardenInfo();return}
   if(id==='gardenBack'||id==='gardenCancel'){gardenHome();return}
   if(id==='gardenInstall'){
     if(plots.data.installed){antoine('gardenCheck');return}
     if(customer.coins<Herbier.appPrice){antoine('gardenShort');return}
     if(!plots.install()){antoine('gardenError');return}
     audio.fx('gardenInstall');antoine('gardenInstall');return;
   }
   const topic=id==='bye'?'gardenBye':id;
   say('Amber',pick('Amber',topic),'rest',()=>{
     switch(id){
       case 'seeds':antoine('seeds',showSeeds);break;
       case 'lendCan':case 'giveBack':
         if(id==='lendCan')garden.offer();else garden.putAway();
         antoine(id,()=>close(),'joke');break;
       case 'gardenApp':
         if(plots.data.installed)antoine('gardenCheck');
         else antoine(id,()=>menu(['gardenInstall','gardenCancel']));
         break;
       case 'bye':antoine(topic,()=>close(),'bye');break;
       default:antoine(id,gardenInfo);
     }
   });
 }
 const clubMenu=()=>menu(['rock','games','clubApp','cocoa','bye']);
 const tableMenu=()=>menu(['tables21','wheel','reels','box','clubBack']);
 function charles(id,done=clubMenu,pose='explain'){
   const diff=hooks.cash.appPrice-customer.coins;
   const line=pick('Charles',id).replace('{tarif}',hooks.cash.appPrice).replace('{reste}',diff+(diff===1?' pièce':' pièces'));
   say('Charles',line,pose,done);
 }
 function chooseDealer(id){
   const cash=hooks.cash;
   if(id==='clubBack'){clubMenu();return}
   if(id==='clubBuy'){
    if(cash.data.installed)charles('clubCheck');
    else if(cash.balance()<cash.appPrice)charles('clubShort');
    else if(!cash.install())charles('clubError');
    else{audio.fx('gardenInstall');charles('clubReady',clubMenu,'greet')}
    return;
   }
   const topic=id==='bye'?'clubBye':id;
   say('Amber',pick('Amber',topic),'rest',()=>{
    if(id==='bye')charles(topic,()=>close(),'bye');
    else if(id==='clubApp'){
      if(cash.data.installed)charles('clubCheck');
      else charles(topic,()=>menu(['clubBuy','clubBack']));
    }else charles(id,['games','tables21','wheel','reels','box'].includes(id)?tableMenu:clubMenu,id==='rock'?'joke':'explain');
   });
 }
 const accounts=hooks.accounts;
 function officeHome(){
  menu(porto.office==='bureau'?['stations','inventory','bureau','officeWho','bye']:['markets','tradingHelp','bourse','officeWho','bye'])
 }
 const officeInfo=()=>menu(['trading','stops','headlines','dividends','officeBack']);
 function salesMenu(){
  const ids=['pcTwo','pcThree'].filter((_,j)=>!accounts.data.pcs[j+1].owned);
  menu([...ids,'pcRules','officeBack'])
 }
 function host(id,done=officeHome,amount=0){
  const missing=amount-hooks.cash.balance();
  let topic=id;
  if(id==='hello'&&porto.office==='bureau'&&accounts.data.pcs.some((p,i)=>accounts.reserve(i).full))topic='pcWaiting';
  const line=pick(porto.name,topic).replaceAll('{reste}',missing+(missing>1?' pièces':' pièce')).replaceAll('{numero}',amount===2?'03':'02');
  say(porto.name,line,id==='bye'?'bye':id==='hello'||id==='officeReady'?'greet':'explain',done)
 }
 function chooseOffice(id){
  const app=porto.office;
  if(id==='officeBack'){officeHome();return}
  if(id==='tradingHelp'){officeInfo();return}
  if(['officeInstall','pcTwo','pcThree'].includes(id)){
   const i=id==='pcTwo'?1:id==='pcThree'?2:0,price=i?accounts.prices[i]:accounts.appPrice;
   const back=i?salesMenu:officeHome;
   if(!i&&accounts.data[app])return host('officeCheck');
   if(hooks.cash.balance()<price)return host('officeShort',back,price);
   if(!(i?accounts.buyPC(i):accounts.install(app)))return host('officeError',back);
   audio.fx(i?'pcBoot':'gardenInstall');
   host(i?'pcOpen':'officeReady',back,i);return
  }
  const key=id==='bye'?'officeBye':id;
  say('Amber',pick('Amber',key),'rest',()=>{
   if(id==='bye')host(key,()=>close());
   else if(id===app){
    if(accounts.data[app])host('officeCheck');else host(id,()=>menu(['officeInstall','officeBack']))
   }else if(id==='stations')host(accounts.data.pcs.every(p=>p.owned)?'pcFull':id,salesMenu);
   else if(id==='pcRules')host(id,salesMenu);
   else host(id,['trading','stops','headlines','dividends'].includes(id)?officeInfo:officeHome);
  })
 }
 const guardianHome=()=>menu(['keyring','guardian','origins','trial','bye']);
 function chooseGuardian(id){
   const topic=id==='bye'?'guardianBye':id;
   say('Amber',pick('Amber',topic),'rest',()=>say('Arthur',pick('Arthur',topic),
    id==='bye'?'bye':id==='guardian'?'joke':'explain',()=>{
     if(id==='bye'){close();return}
     if(id==='origins'){
      menu(['trial','guardianLoot','officeBack']);return
     }
     if(id!=='keyring'){guardianHome();return}
     state='keys';after=null;bubble.hidden=replies.hidden=true;
     chat.amber=chat.choosing=chat.portoSpeaking=false;chat.syllable=0;chat.gesture='rest';
     ui.classList.remove('selecting','amberLine');
     hooks.caves.openKeys(guardianHome);
    }));
 }
 const daily=hooks.daily;
 function campHome(){menu(['jobC','whoC','taleC','appC','bye'])}
 function cesar(id,done=campHome,pose='explain'){
   const diff=50-customer.coins;
   const list=daily.data.rows.map(r=>{
    const q=CarnetCesar.byCode.get(r.code);
    return q.label+' ('+Math.floor(r.n)+'/'+q.goal+')'
   });
   say('César',pick('César',id).replace('{prime}',CarnetCesar.bonus(daily.data.streak+1)).replace('{reste}',diff+' pièce'+(diff===1?'':'s')).replace('{liste}',list.join(' · ')),pose,done)
 }
 function chooseCamp(id){
   daily.update();
   if(id==='backC')return campHome();
   if(id==='acceptC'){
    if(!daily.take())return cesar('errorC');
    return cesar('acceptC',()=>close(),'greet')
   }
   if(id==='installC'){
     if(daily.data.installed)return cesar('ownedC');
     if(customer.coins<50)return cesar('poorC');
     if(!daily.install())return cesar('errorC');
     audio.fx('gardenInstall');return cesar('installedC')
   }
   const topic=id==='bye'?'byeC':id;
   say('Amber',pick('Amber',topic),'rest',()=>{
    if(id==='bye')return cesar('byeC',()=>close(),'bye');
    if(id==='jobC'){
     if(!daily.data.rows.length)return cesar(id,()=>menu(['acceptC','backC']));
     return cesar(daily.complete()?'doneC':'activeC')
    }
    if(id==='appC')return daily.data.installed?cesar('ownedC'):cesar(id,()=>menu(['installC','backC']));
    cesar(id)
   })
 }
 const lakeHome=()=>menu(['rodsF','tipsF','appF','whoF','bye']);
 function fabien(id,next=lakeHome,gesture='explain'){
   const n=50-customer.coins;
   say('Fabien',pick('Fabien',id).replace('{reste}',n+(n===1?' pièce':' pièces')),gesture,next)
 }
 function chooseFisher(id){
   if(id==='backF')return lakeHome();
   if(id==='buyF'){
     if(customer.coins<50)return fabien('shortF');
     if(!hooks.cash.fishing('app'))return say('Fabien',hooks.cash.error||'Essaie encore.','rest',lakeHome);
     audio.fx('gardenInstall');return fabien('readyF')
   }
   const topic=id==='bye'?'byeF':id;
   say('Amber',pick('Amber',topic),'rest',()=>{
     if(id==='bye')return fabien('byeF',()=>close(),'bye');
     if(id==='appF')return hooks.cash.data.lake.app?fabien('ownedF'):fabien(id,()=>menu(['buyF','backF']));
     if(id==='rodsF')return fabien(id,()=>{
       state='rods';after=null;bubble.hidden=replies.hidden=true;
       chat.amber=chat.choosing=chat.portoSpeaking=false;chat.syllable=0;chat.gesture='rest';
       ui.classList.remove('selecting','amberLine');hooks.fishing.store.open(lakeHome)
     });
     fabien(topic)
   })
 }
 function choose(j){
   if(state!=='choose'||j>=branch.length||j<0||buttonLock>0)return;
   const id=branch[j];audio.fx('tap');chat.kind=id;
   if(porto.fisher){chooseFisher(id);return}
   if(porto.camper){chooseCamp(id);return}
   if(porto.office){chooseOffice(id);return}
   if(porto.guardian){if(id==='officeBack')guardianHome();else chooseGuardian(id);return}
   if(porto.dealer){chooseDealer(id);return}
   if(porto.gardener){chooseGarden(id);return}
   if(porto.field){
     const key=id==='bye'?'sportBye':id;
     say('Amber',pick('Amber',key),'rest',()=>say(porto.name,pick(porto.name,key),
       id==='bye'?'bye':id==='playSport'?'joke':'explain',()=>{
         if(id==='playSport'||id==='endSport'){hooks.sport(porto,id);close()}
         else if(id==='bye')close();
         else sportsMenu();
       }));
     return;
   }
   if(seller){
     const goodbye=id==='bye',topic=goodbye?'shopBye':id;
     say('Amber',pick('Amber',topic),'rest',()=>say('Jacobin',pick('Jacobin',topic),goodbye?'bye':'explain',
       ()=>goodbye?close():menu(questions)));
     return;
   }
   if(id==='quit'){close();return}
   if(id==='again'){
     if(gifts.remaining)openGifts('ready');
     else{gifts.clear();giftNames()}
     return;
   }
   if(id==='gift'){say('Amber',pick('Amber','gift'),'rest',giftNames);return}
   const bye=id==='bye',mad=id==='rude';
   say('Amber',pick('Amber',id),mad?'startle':'rest',()=>{
     const pose=mad?'angry':bye?'bye':id==='joke'?'joke':'explain';
     say('Porto',pick('Porto',id),pose,()=>{
       if(bye||mad){close(mad);return}
       if(id==='who')menu(['gift','sack','phone','bye']);
       else if(id==='joke')menu(['bye']);
       else menu(['joke','bye']);
     });
   });
 }
 function close(mad=false){
   if(!chat.active||chat.leaving)return;
   gifts.clear();chat.leaving=true;chat.choosing=chat.portoSpeaking=false;chat.syllable=0;offended=mad;exitTime=0;
   state='out';ui.classList.add('closing');buttonLock=.2;audio.fx('back');
 }
 function sight(x,y,z,a,d){
   return (world.orbit||world.cameraDistance)(x,y,z,sin(a),.045,cos(a),d);
 }
 let gardenAngle=0;
 function safeAngle(p,base){
   const distance=porto.distance(p);
   const initial=porto.camper?.85+clamp((2.4-distance)*.272,0,.57):.606+clamp((2.26-distance)*.285,0,.373);
   let best=initial,clearance=0;
   // Une seule recherche au début du dialogue. Si la baie est dans le dos
   // d’un des deux personnages, on les filme un peu plus de profil.
   for(let i=0;i<7;i++){
     const a=initial+i*.084;
     if(porto.camper&&a>1.55)break;
     const free=min(sight(n.x,n.y+1.6,n.z,base+side*a,4.2),
                    sight(p.x,p.y+1.53,p.z,base+side*(PI-a),4.2));
     if(free>clearance){best=a;clearance=free}
     if(free>=3.29)break;
   }
   return best;
 }
 function open(p){
   if(chat.active||!porto.reachable(p))return false;
   hooks.begin();showPrompt(false);
   Object.assign(chat,{active:true,leaving:false,gesture:'greet',kind:'hello',choosing:false});
   const base=atan2(p.x-n.x,p.z-n.z);
   const score=s=>sight(n.x,n.y+1.6,n.z,base+s*.65,4.2)+sight(p.x,p.y+1.53,p.z,base+s*(PI-.65),4.2)
       +.6*sight((n.x+p.x)*.5,p.y+1.64,(n.z+p.z)*.5,base+s*PI/2,4.2)
       +.13*cos(base+s*.65-atan2(camera.position.x-n.x,camera.position.z-n.z));
   side=score(1)>score(-1)+.27?1:-1;chat.angle=side;blend=reverse=headroom=0;arrive=.45;exitTime=0;
   gardenAngle=porto.fisher||porto.camper||porto.gardener||porto.dealer||porto.guardian||porto.office?safeAngle(p,base):0;
   ui.hidden=false;ui.classList.remove('closing');document.body.classList.add('talking');
   audio.fx('portoOpen');
   if(porto.guardian){
    customer=p;
    const report=hooks.caves.greeting();
    const greeting=report?pick('Arthur',report.line).replaceAll('{boss}',report.name).replaceAll('{prix}',report.price):pick('Arthur','hello');
    say('Arthur',greeting,report&&report.line!=='returnLost'?'joke':'greet',guardianHome);
  }
   else if(porto.fisher){customer=p;fabien('hello',lakeHome,'greet')}
   else if(porto.camper){customer=p;cesar('hello',campHome,'greet')}
   else if(porto.office){customer=p;host('hello')}
   else if(porto.dealer){customer=p;charles('hello',clubMenu,'greet')}
   else if(porto.gardener){customer=p;antoine('hello',gardenHome,'greet')}
   else if(porto.field)say(porto.name,pick(porto.name,'hello'),'greet',sportsMenu);
   else if(seller)say('Jacobin',pick('Jacobin','hello'),'greet',()=>menu(questions));
   else say('Porto',pick('Porto','hello'),'greet',()=>menu(['who','gift','rude','bye']));
   return true;
 }
 function reset(){
   hooks.fishing.store.hide();seedMenu?.hide();customer=null;gifts.clear();giftShot=0;after=null;line=words.textContent=rest.textContent='';bubble.removeAttribute('aria-label');
   state='idle';chat.active=chat.leaving=chat.choosing=chat.amber=chat.portoSpeaking=false;chat.syllable=0;
   showPrompt(false);ui.hidden=true;document.body.classList.remove('talking');
 }
 function tick(dt,p){
   if(!chat.active)return;
   age+=dt;buttonLock=max(0,buttonLock-dt);arrive=max(0,arrive-dt);
   if(chat.leaving){
     exitTime+=dt;
     if(exitTime>=.445){
       reset();porto.finish(offended,p);hooks.end();return;
     }
   }else{
     p.goal=atan2(n.x-p.x,n.z-p.z);p.face+=angle(p.goal-p.face)*(1-Math.exp(-dt*13));p.idle=0;
   }
   chat.syllable=damp(chat.syllable,0,16,dt);
   if(state==='seeds')seedMenu.tick(dt);
   if(state==='gifts'){
     chat.portoSpeaking=false;gifts.update(dt);
   }
   const editing=gifts.phase==='names'||gifts.phase==='counts';
   const sideShot=gifts.visible?(editing ? .73 : 1):0;
   giftShot=damp(giftShot,sideShot,9,dt);
   if(state==='text'){
     delay-=dt;
     while(delay<=0&&idx<line.length){
       const ch=String.fromCodePoint(line.codePointAt(idx)),sound=/[a-zà-ÿ0-9œ]/i.test(ch);
       idx+=ch.length;
       if(sound){
         if(chat.amber&&p.mask==='V02'&&idx%8===1)audio.fx('pacifier');
         audio.letter(ch,chat.amber,idx,porto.camper&&!chat.amber?'cesar':porto.office&&!chat.amber?porto.office:porto.guardian&&!chat.amber?'guardian':porto.dealer&&!chat.amber?'dealer':porto.gardener&&!chat.amber?'gardener':porto.field&&!chat.amber?porto.field.id:seller&&!chat.amber?'seller':chat.gesture,max(0,delay+.019));
         chat.portoSpeaking=!chat.amber;chat.syllable=.9+.1*sin(idx*4.8);
       }
       delay+=/[.?!…]/.test(ch)?.178:/[,]/.test(ch)?.109:sound?.035+.007*sin(idx*3):.019;
     }
     words.textContent=line.slice(0,idx);rest.textContent=line.slice(idx);
     if(idx>=line.length)complete();

   }
   if(!chat.leaving){
     blend=min(1,blend+dt/.475);
     reverse+=clamp(+chat.amber-reverse,-dt/.465,dt/.465);
     headroom+=clamp(+chat.choosing-headroom,-dt/.44,dt/.44);
   }
 }
 // Orbit around the conversation, staying on one side of the line of sight.
 // The unmodified play camera remains the transition target in either view.
 function frame(p){
   if(!chat.active)return;
   const u=ease(reverse),above=ease(headroom),strength=ease(blend)*(1-ease(exitTime/.435));
   const range=porto.distance(p),base=atan2(p.x-n.x,p.z-n.z),offset=gardenAngle||.606+clamp((2.26-range)*.285,0,.373);
   const a=base+side*(offset+(PI-2*offset)*u),ratio=camera.aspect;
   const vertical=clamp((1.06-ratio)/.55,0,1),fov=41+vertical*10;
   const shot=giftShot*(1-u)*strength;
   const horizontal=clamp((ratio-.68)/.65,0,1);
   const r=4.02+(porto.fisher?.406*(1-u):porto.camper?.33:0)+.32*sin(PI*u)+vertical*.49+.18*above+shot*(.35+clamp(2-ratio,0,.8)*1.13);
   aim.set(n.x+(p.x-n.x)*u,n.y+(p.y-n.y)*u+1.53-.39*u+.93*above+(porto.fisher?.193*(1-u):0),n.z+(p.z-n.z)*u);
   const y=n.y+(p.y-n.y)*u+2.04-.23*u+.154*above;
   const space=(world.orbit||world.cameraDistance)(aim.x,aim.y,aim.z,sin(a),(y-aim.y)/r,cos(a),r);
   const actual=porto.fisher||porto.camper||porto.gardener||porto.dealer||porto.guardian||porto.office?(space>=r?r:space*r/hypot(r,y-aim.y)):max(2.42,space);
   const height=porto.fisher||porto.camper||porto.gardener||porto.dealer||porto.guardian||porto.office?aim.y+(y-aim.y)*actual/r:y;
   eye.set(aim.x+sin(a)*actual,height,aim.z+cos(a)*actual);
   home.copy(camera.position);defaultRot.copy(camera.quaternion);
   camera.position.copy(eye);camera.lookAt(aim);
   camera.position.lerp(home,1-strength);camera.quaternion.slerp(defaultRot,1-strength);
   const lens=fov+max(0,r-actual)*11;
   camera.fov+=(lens-camera.fov)*strength;
   // Shift the lens, not the camera. The two actors keep their screen
   // separation, even when Amber stands between the lens and the tree.
   camera.fov+=shot*(7+3*(1-horizontal));
   camera.updateProjectionMatrix();
   if(shot>.001){
     camera.projectionMatrix.elements[8]+=.682*shot*horizontal;
     camera.projectionMatrix.elements[9]-=.48*shot*(1-horizontal);
     camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
   }
   camera.updateMatrixWorld();
   if(state==='choose'){
     project.set(p.x,p.y+2.1,p.z).project(camera);
     const anchor=clamp((.5-.5*project.y)*100,seller||porto.fisher||porto.camper||porto.gardener||porto.dealer||porto.guardian||porto.office?48:41,57);
     replies.style.bottom=(100-anchor).toFixed(2)+'%';
     replies.style.left=(clamp(.5+.5*project.x,.46,.54)*100).toFixed(2)+'%';
   }
 }
 function key(code,key){
   if(chat.leaving)return;
   if(state==='keys'){hooks.caves.key(code);return}
   if(state==='rods'){hooks.fishing.store.key(code);return}
   if(state==='seeds'){seedMenu.key(code);return}
   if(code==='Escape'){close();return}
   if(state==='choose'){
     let index=/^(Digit|Numpad)[1-5]$/.test(code)?Number(code.slice(-1))-1:/^[1-5]$/.test(key||'')?Number(key)-1:-1;
     if(index>=0){buttonLock=0;choose(index)}
     else if(['Space','Enter','NumpadEnter','KeyE'].includes(code))choose(selection);
     else if(code==='ArrowLeft'||code==='ArrowRight')highlight(selection+(code==='ArrowRight'?1:-1));
     else if(code==='ArrowDown'||code==='ArrowUp')highlight(selection+(branch.length>2?2:1)*(code==='ArrowDown'?1:-1));
   }else if(['Space','Enter','NumpadEnter','KeyE'].includes(code))readNext();
 }
 keys.forEach((b,i)=>{
   b.addEventListener('mouseenter',()=>{if(state==='choose'&&selection!==i)highlight(i)});
   b.addEventListener('click',e=>{e.stopPropagation();choose(i)});
 });
 ui.addEventListener('click',e=>{if(e.button===0&&!chat.leaving&&state!=='choose')readNext()});
 ui.addEventListener('contextmenu',e=>e.preventDefault());
 prompt.onclick=()=>hooks.ask();
 return Object.assign(chat,{begin:hooks.begin,end:hooks.end,tick,frame,open,key,marker,reset,gifts,useNPC});
}
