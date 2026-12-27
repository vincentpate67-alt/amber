'use strict';
function AmberBoutique(T,decor,avatar,camera,audio,view,hooks){
 const {lists,categories,byId,tiers,colors,pageCount}=AmberCatalogue;
 const {clamp,angle}=SnowMotion,{hypot,min,max,PI}=Math;
 const $=id=>document.getElementById(id);
 const defaults={V:'V00',P:'P00',C:'C00'},owned=new Set(Object.values(defaults)),outfit={...defaults};
 const favorites=new Set();
 const keyName='amber-village-boutique';
 const hint=$('shopHint'),label=$('shopLabel'),price=$('price'),detail=$('shopDetail'),flip=$('shopFlip'),panel=$('fitting'),fade=$('shopFade');
 let markerInfo=null,sort=0,only=false,page=0,reveal=null;
 const swaps={},perPage=8;
 let businessSaved=false,upgradeBusiness=false;
 let counters,change=null,trial=null,here=null,current='',coins=0,unsaved=false,category='V',spin=0,rotation=0;
 try{
   const data=JSON.parse(localStorage.getItem(keyName));
   if(data&&Array.isArray(data.owned)){
     hooks.bank.book.load(data.bank);hooks.medals.load(data.achievements);hooks.daily.load(data.daily);hooks.plantation.load(data.garden);hooks.cash.load(data.casino);hooks.quest.load(data.cave);hooks.accounts.load(data.business);
     businessSaved=Number.isSafeInteger(data.business?.seed);
     upgradeBusiness=businessSaved&&!data.business.step;
     if(Number.isSafeInteger(data.coins)&&data.coins>=0)coins=data.coins;
     for(const id of data.owned)if(typeof id==='string'&&Object.hasOwn(byId,id))owned.add(id);
     if(Array.isArray(data.favorites))for(const id of data.favorites)if(owned.has(id))favorites.add(id);
     for(const cat of 'VPC'){
       const id=data.outfit?.[cat];
       if(owned.has(id)&&byId[id].cat===cat)outfit[cat]=id;
     }
   }
 }catch{unsaved=true}
 function save(p,transaction=false){
   const last=coins;coins=p.coins;
   try{localStorage.setItem(keyName,JSON.stringify({coins,bank:hooks.bank.book.data,achievements:hooks.medals.data,daily:hooks.daily.data,garden:hooks.plantation.data,casino:hooks.cash.data,cave:hooks.quest.data,business:hooks.accounts.data,owned:[...owned],outfit,favorites:[...favorites]}));businessSaved=true;unsaved=false;hooks.medals.touch();hooks.bank.observe(last,coins)}
   catch{unsaved=true;if(transaction)coins=last}
   return !unsaved;
 }
 function wear(p,selection){
   p.shoes=selection.P;p.mask=selection.V;p.wrap=selection.C;
   avatar.fit.wear(selection);
 }
 function restore(p){p.coins=coins;wear(p,outfit)}
 function hide(){here=markerInfo=null;current='';hint.hidden=true}
 function nearby(p){
   if(!p.grounded||p.smash||p.dash||p.y>2.12)return null;
   const near=(o,d)=>hypot(o.x-p.x,o.z-p.z)<d;
   if(!p.indoor)return near(decor.entry,2.38)&&Math.abs(p.y-decor.entry.y)<.98?decor.entry:null;
   if(near(decor.exit,2.21))return decor.exit;
   let closest=null,dist=2.287;
   for(const booth of decor.booths){
     const d=hypot(booth.x-p.x,booth.z-p.z);
     if(d<dist){dist=d;closest=booth}
   }
   if(closest)return closest;
   dist=2.337;
   counters??=decor.stands.concat(Object.values(decor.shelves));
   for(const f of counters){
     const d=hypot(f.x-p.x,f.z-p.z);
     if(d<dist){dist=d;closest=f}
   }
   return closest;
 }
 function marker(p,enabled){
   const f=enabled&&!trial&&!change?nearby(p):null;
   if(!f){if(here)hide();return false}
   const item=f.item,cat=f.cat;
   here=f;
   if(f.cat&&swaps[f.cat]){markerInfo=null;current='';hint.hidden=true;return true}
   const id=(item?.id||f.kind)+(cat||'')+p.coins+(decor.pages[cat]||0)+(outfit[cat]||'');
   if(id!==current||markerInfo?.slot!==f){
     current=id;hint.hidden=false;flip.hidden=!cat;
     const number=cat?(decor.pages[cat]+1)+'/'+pageCount(cat):'';
     if(cat)$('rackTitle').textContent=categories[cat]+'  ·  '+number;
     price.hidden=true;detail.textContent='';
     const own=item&&owned.has(item.id),equipped=item&&outfit[cat]===item.id;
     const verb=own?(equipped?'Porté':'Mettre'):item?'Acheter':'Suivant';
     if(item){
       label.textContent=verb+' · '+item.name;price.textContent=item.price;price.hidden=own;
       price.classList.toggle('short',p.coins<item.price);detail.textContent=tiers[item.tier];
     }else label.textContent=f.kind==='page'?'Collection suivante':f.label;
     markerInfo={key:id,slot:f,label:f.kind==='page'?categories[cat]:f.label,verb,
        price:item&&!own?item.price:null,short:!!item&&p.coins<item.price,page:number};
   }
   return true;
 }
 function present(dt,t,prompt){
   view.update(prompt||markerInfo||(here?.panel?{slot:here}:null),!!trial,dt,t);
 }
 function hit(x,y,prompt){
   if((!prompt&&(!here||!markerInfo))||trial||change)return false;
   const code=view.hit(x,y);
   if(!code)return false;
   if(code==='KeyE')hooks.interact();else key(code);
   return true;
 }
 function flipPage(by){
   if(!here?.cat||trial||change)return false;
   const cat=here.cat,n=pageCount(cat);
   const existing=swaps[cat];
   if(existing){existing.next=(existing.next+by+n)%n;return true}
   swaps[cat]={age:0,next:(decor.pages[cat]+by+n)%n,swapped:false};
   audio.fx('curtainDown');markerInfo=null;current='';hint.hidden=true;return true;
 }
 function curtain(x){
   const a=clamp(x/.272,0,1),b=clamp((x-.362)/.334,0,1);
   return a*a*(3-2*a)*(1-b*b*(3-2*b));
 }
 function racks(dt){
   for(const cat of 'VPC'){
     const event=swaps[cat];if(!event)continue;
     event.age+=dt;
     decor.drape(cat,curtain(event.age));
     if(event.age>=.303&&!event.swapped){
       event.swapped=true;decor.page(cat,event.next);audio.fx('fabric');
     }
     if(event.age>=.696){
       delete swaps[cat];decor.drape(cat,0);current='';
       if(event.next!==decor.pages[cat])swaps[cat]={age:0,next:event.next,swapped:false};
     }
   }
 }
 function travel(inside,house=false){
   if(change||trial)return false;
   // Fixer les cours à la première visite, même si on ne passe aucun ordre.
   if(inside&&house==='bourse'&&!businessSaved&&!unsaved)save(hooks.player());
   hide();change={inside,house,age:0,swapped:false};fade.hidden=false;fade.style.opacity='0';
   hooks.halt(false);audio.fx('door');return true;
 }
 function action(p){
   if(trial||change)return true;
   const f=nearby(p);if(!f)return false;
   here=f;
   if(f.kind==='enter'||f.kind==='exit'){
     return travel(!p.indoor);
   }
   if(f.kind==='page')return flipPage(1);
   if(f.kind==='booth'){openWardrobe(p,f);return true}
   if(swaps[f.cat])return true;
   const item=f.item;
   const buy=!owned.has(item.id);
   if(buy&&item.price>p.coins){audio.fx('back');return true}
   if(buy){p.coins-=item.price;owned.add(item.id);hooks.paid(p.coins,item.price,item.cat)}
   outfit[item.cat]=item.id;wear(p,outfit);save(p);current='';
   if(unsaved)hooks.toast('Sauvegarde locale indisponible',2200);
   audio.fx(buy?'purchase':'equip',item.tier);if(buy)hooks.spark(item.tier);
   marker(p,true);return true;
 }
 const orders=['Collection','Rareté ↓','Rareté ↑','Nom A–Z'];
 function options(){
   const all=lists[category].filter(item=>owned.has(item.id)&&(!only||favorites.has(item.id)));
   if(sort===1)all.sort((a,b)=>b.tier-a.tier||b.price-a.price);
   if(sort===2)all.sort((a,b)=>a.tier-b.tier||a.price-b.price);
   if(sort===3)all.sort((a,b)=>a.name.localeCompare(b.name,'fr'));
   return all;
 }
 function focusRow(){
   const n=options().findIndex(m=>m.id===trial.next[category]);
   page=n<0?0:Math.floor(n/perPage);
 }
 function selection(){
   const id=trial.next[category],item=byId[id],fav=favorites.has(id);
   for(const tile of $('closetItems').children){
     const chosen=tile.dataset.item===id;
     tile.classList.toggle('chosen',chosen);tile.setAttribute('aria-pressed',String(chosen));
     tile.classList.toggle('loved',favorites.has(tile.dataset.item));
   }
   $('wardInfo').textContent=item.name;
   $('wardRarity').textContent=item.n?tiers[item.tier]:'Base';
   $('wardRarity').style.setProperty('--tone',colors[item.tier]);
   $('wardFav').classList.toggle('on',fav);$('wardFav').setAttribute('aria-pressed',String(fav));
   $('wardFav').setAttribute('aria-label',fav?'Retirer des favoris':'Ajouter aux favoris');
 }
 function draw(){
   const all=options(),count=Math.max(1,Math.ceil(all.length/perPage));
   page=Math.min(page,count-1);
   const rows=all.slice(page*perPage,page*perPage+perPage).map(item=>{
     const row=document.createElement('button');row.type='button';row.dataset.item=item.id;
     row.title=item.name;row.setAttribute('aria-label',item.name+', '+(item.n?tiers[item.tier]:'tenue de départ'));
     row.style.setProperty('--tone',colors[item.tier]);row.onclick=()=>select(item.id);
     row.append(view.thumbnail(item));return row;
   });
   $('closetItems').replaceChildren(...rows);
   $('wardEmpty').hidden=!!rows.length;
   $('wardDots').replaceChildren(...Array.from({length:count},(_,j)=>{
     const n=document.createElement('button');n.type='button';n.setAttribute('aria-label','Page '+(j+1));
     n.classList.toggle('on',page===j);n.onclick=()=>{page=j;draw();audio.fx('ui')};return n;
   }));
   $('wardPrev').disabled=$('wardNext').disabled=count<2;
   $('wardCount').textContent=(lists[category].filter(m=>owned.has(m.id)).length-1)+'/'+(lists[category].length-1);
   $('wardSort').textContent=orders[sort];
   $('wardOnly').classList.toggle('on',only);$('wardOnly').setAttribute('aria-pressed',String(only));
   selection();
 }
 function favorite(){
   if(!trial)return;
   const id=trial.next[category];if(favorites.has(id)){favorites.delete(id);audio.fx('back')}
   else{favorites.add(id);audio.fx('favorite')}
   save(hooks.player());if(only)draw();else selection();
 }
 function nextPage(n){
   if(!trial)return;
   const count=max(1,Math.ceil(options().length/perPage));page=(page+count+n)%count;draw();audio.fx('ui');
 }
 function ordering(){if(!trial)return;sort=(sort+1)%orders.length;focusRow();draw();audio.fx('ui')}
 function filtering(){if(!trial)return;only=!only;focusRow();draw();audio.fx('ui')}
 // Shuffle each category independently, with no repeat at the boundary of two bags.
 const poses={};
 function choosePose(category){
   const bag=poses[category]??={left:[],last:-1};
   if(!bag.left.length)bag.left.push(0,1,2,3);
   let i=Math.floor(Math.random()*bag.left.length);
   if(bag.left[i]===bag.last)i=(i+1)%bag.left.length;
   return bag.last=bag.left.splice(i,1)[0];
 }
 function select(id){
   if(!trial||!owned.has(id)||byId[id].cat!==category||id===trial.next[category])return;
   trial.next[category]=id;trial.pending=category;
   const oldPage=page;focusRow();if(oldPage!==page)draw();else selection();
   if(!reveal){reveal={age:0,covered:false};audio.fx('curtainDown')}
   else if(reveal.covered)reveal.queued=true;
 }
 function tab(cat){
   if(!trial)return;
   category=cat;
   for(const code of 'VPC'){
     const active=cat===code,button=$('tab'+code);
     button.classList.toggle('chosen',active);button.setAttribute('aria-pressed',String(active));
   }
   focusRow();draw();audio.fx('ui');
 }
 function openWardrobe(p,booth){
   hide();hooks.halt(true);
   trial={next:{...outfit},x:p.x,z:p.z,y:p.y,face:p.face,age:0,time:10,look:category,pose:0,pending:category,duration:1,point:{x:booth.x,z:-8.378}};
   hooks.position(booth.x,-8.378,0);spin=rotation=0;only=false;reveal=null;
   panel.hidden=false;document.body.classList.add('dressing');
   tab(category);
 }
 function closeWardrobe(accept){
   if(!trial)return;
   const p=hooks.player();
   if(accept){Object.assign(outfit,trial.next);save(p)}
   wear(p,outfit);hooks.position(trial.x,trial.z,trial.face,trial.y);
   p.dressing=false;p.inspect=0;p.tryPhase=0;p.tryPose=0;decor.drape(null,0);view.clear();
   trial=reveal=null;panel.hidden=true;document.body.classList.remove('dressing');
   hooks.resume(true);audio.fx(accept?'equip':'back');
   if(accept&&unsaved)hooks.toast('Sauvegarde locale indisponible',1800);
 }
 function turn(d){spin+=d*PI/4;audio.fx('ui')}
 function key(code,shift=false){
   if(change)return true;
   if(!trial){
     if(code==='ArrowLeft'||code==='ArrowRight')return flipPage(code==='ArrowLeft'?-1:1);
     return false;
   }
   if(code==='Escape')closeWardrobe(false);
   else if(['Enter','NumpadEnter','KeyE','Space'].includes(code))closeWardrobe(true);
   else if(code==='Tab')tab('VPC'[('VPC'.indexOf(category)+1)%3]);
   else if(code==='KeyF'){if(shift)filtering();else favorite()}
   else if(code==='KeyR')ordering();
   else if(code==='PageUp'||code==='PageDown')nextPage(code==='PageUp'?-1:1);
   else if(code.startsWith('Arrow')){
     const items=options();if(!items.length)return true;
     const index=items.findIndex(i=>i.id===trial.next[category]);
     let by=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4})[code]||0;
     if(items.length<=4)by=Math.sign(by);
     const next=index<0||Math.floor(index/perPage)!==page?page*perPage:(index+by+items.length)%items.length;
     select(items[next].id);
   }else if(code==='KeyA'||code==='KeyD')turn(code==='KeyA'?-1:1);
   return true;
 }
 function tick(dt,p){
   if(change){
     change.age+=dt;
     const t=change.age;
     fade.style.opacity=String(clamp(min(t/.208,(.628-t)/.306),0,1));
     if(!change.swapped&&t>=.226){
       change.swapped=true;hooks.where(change.inside,change.house);change.age=.231;
     }else if(t>.628){change=null;fade.hidden=true;hooks.resume(false)}
   }
   if(!trial)return;
   if(reveal){
     reveal.age+=dt;decor.drape(null,curtain(reveal.age),trial.point);
     if(!reveal.covered&&reveal.age>=.303){
       wear(p,trial.next);reveal.covered=true;trial.time=0;
       trial.look=trial.pending;trial.pose=choosePose(trial.look);
       trial.duration=({V:[1.63,1.98,1.74,1.52],C:[1.72,1.91,2.18,1.69],P:[1.87,1.86,1.69,1.89]})[trial.look][trial.pose];
       audio.fx('equip');
     }
     if(reveal.age>=.696){
       decor.drape(null,0);reveal=reveal.queued?{age:0,covered:false}:null;
       if(reveal)audio.fx('curtainDown');
     }
   }
   trial.age+=dt;trial.time+=dt;
   rotation+=angle(spin-rotation)*(1-Math.exp(-11*dt));
   p.dressing=true;p.tryCat=trial.look;p.tryPose=trial.pose;
   p.tryPhase=clamp((trial.time-.19)/trial.duration,0,1);
   const v=min(1,p.tryPhase/.297,(1-p.tryPhase)/.306);
   p.inspect=v*v*(3-2*v);
   p.face=p.goal=rotation;p.clock+=dt;p.idle=0;
 }
 const eye=new T.Vector3(),q=new T.Quaternion();
 function frame(p){
   if(!trial)return;
   const portrait=camera.aspect<=1;
   let f=clamp(trial.age/.31,0,1);f=f*f*(3-2*f);
   eye.copy(camera.position);q.copy(camera.quaternion);
   camera.position.set(p.x,1.31,p.z+(portrait?4.794:4.118));
   camera.lookAt(p.x,.999,p.z);camera.position.lerp(eye,1-f);camera.quaternion.slerp(q,1-f);
   camera.fov+=( (portrait?64:39)-camera.fov )*f;
   camera.updateProjectionMatrix();camera.projectionMatrix.elements[portrait?9:8]+=f*(portrait?-.526:.454);
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld();
 }
 $('shopKey').onclick=hooks.interact;$('rackPrev').onclick=()=>flipPage(-1);$('rackNext').onclick=()=>flipPage(1);
 for(const cat of 'VPC')$('tab'+cat).onclick=()=>tab(cat);
 $('turnLeft').onclick=()=>turn(-1);$('turnRight').onclick=()=>turn(1);
 $('closetClose').onclick=$('wardCancel').onclick=()=>closeWardrobe(false);$('wardWear').onclick=()=>closeWardrobe(true);
 $('wardSort').onclick=ordering;$('wardOnly').onclick=filtering;$('wardFav').onclick=favorite;
 $('wardPrev').onclick=()=>nextPage(-1);$('wardNext').onclick=()=>nextPage(1);
 $('closetItems').addEventListener('wheel',e=>{if(trial&&e.deltaY){e.preventDefault();nextPage(Math.sign(e.deltaY))}},{passive:false});
 function reset(p){
   change=trial=reveal=null;hide();view.clear();panel.hidden=fade.hidden=true;document.body.classList.remove('dressing');
   for(const cat of 'VPC'){delete swaps[cat];decor.drape(cat,0)}
   decor.drape(null,0);restore(p);
   if(upgradeBusiness&&!unsaved&&save(p))upgradeBusiness=false;
 }
 function erase(p){
   // Settings belong to a separate store.
   hooks.bank.book.load(null);hooks.medals.load(null);hooks.daily.load(null);hooks.cash.load(null);hooks.quest.load(null);hooks.accounts.load(null);hooks.plantation.load(null);owned.clear();favorites.clear();Object.assign(outfit,defaults);
   for(const id of Object.values(defaults))owned.add(id);
   p.coins=0;save(p);hooks.bank.book.clearSession();restore(p);sort=page=0;only=false;category='V';return !unsaved;
 }
 return {reset,travel,save,restore,marker,tick,frame,action,key,owned,outfit,favorites,erase,present,racks,hit,
   get target(){return markerInfo?.slot},get busy(){return !!(trial||change||hooks.casino.busy||hooks.offices.busy)},get fitting(){return !!trial},get failed(){return unsaved}};
}
