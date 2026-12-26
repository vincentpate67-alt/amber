'use strict';
function AmberClic(canvas,album,audio,hooks){
 const $=id=>document.getElementById(id);
 const box=$('viseur'),frame=$('tirage'),preview=frame.getContext('2d'),flash=$('obturateur');
 const print=$('epreuve'),thumb=print.querySelector('canvas'),message=print.querySelector('span');
 const names=['Libre','Carte postale','Pellicule','Veillée'];
 const {angle,clamp,damp}=SnowMotion;
 let active=false,style=1,timer=false,portrait=false,face=0,pending=false,sceneName='',delay=0,seconds=0;
 let zoom=1,usedPose=false;
 let started=0,deadline=0,revision='',token=0,wasHidden=false;
 function location(p){
   if(p.greenhouse)return p.z< -5.2?'Jardin d’Antoine':'Chez Antoine';
   if(p.cavern==='camp')return 'Refuge d’Arthur';
   if(p.club)return 'Chez Charles';
   if(hooks.office()==='villa')return hooks.pool(p)?'Piscine d’Alexandre':'Villa d’Alexandre';
   if(hooks.office()==='bourse')return 'Bourse de Dorothée';
   if(p.indoor)return 'Chez Jacobin';
   if(p.z< -65.83&&Math.abs(p.x)<4.384)return 'Les cinq passages';
   if(p.z<-48)return p.x<-3?'Pelouse du village':p.x>3?'Terrain de basket':'Les deux terrains';
   if(p.z<-32)return 'Chemin des sports';
   if(p.chair)return 'Pause chocolat';
   if(p.z>24&&Math.abs(p.x)<8)return 'Camp de César';
   if(p.x<-20&&Math.abs(p.z)<12)return 'Les vitrines';
   if(Math.hypot(p.x,p.z)<10)return 'Au pied du sapin';
   return 'Place de l’Étoile';
 }
 function labels(){
   box.dataset.cadre=String(style);
   $('nomCadre').textContent=names[style];
   $('focale').textContent=String(zoom).replace('.',',')+'×';
   $('minuteur').classList.toggle('on',timer);
   $('minuteur').setAttribute('aria-pressed',String(timer));
   $('posePhoto').classList.toggle('on',portrait);
   $('posePhoto').setAttribute('aria-pressed',String(portrait));
   $('tailleAlbum').textContent=String(album.photos.length).padStart(2,'0')+' / 12';
 }
 function enter(){
   if(active)return true;
   if(!hooks.allowed())return false;
   started=performance.now();token++;active=true;face=0;portrait=false;timer=false;
   zoom=1;box.classList.remove('discret');revision='';box.hidden=false;wasHidden=document.body.classList.contains('postcard');
   document.body.classList.add('photographie');labels();audio.fx('lens');
   hooks.start();return true;
 }
 function exit(){
   if(!active)return;
   active=false;portrait=false;face=0;pending=false;delay=0;token++;
   $('comptePhoto').textContent='';box.hidden=print.hidden=true;flash.classList.remove('expose');
   document.body.classList.remove('photographie');
   if(wasHidden)document.body.classList.add('postcard');
   hooks.end();
 }
 function rotate(n){style=(style+n+names.length)%names.length;labels();audio.fx('ui')}
 function info(s){
   print.classList.add('short');message.textContent=s;
   print.hidden=false;deadline=performance.now()+2400;
 }
 function shoot(){
   if(!active||album.saving||pending)return;
   if(delay>0){delay=0;$('comptePhoto').textContent='';audio.fx('back');return}
   if(album.loading){info('Ouverture de l’album…');return}
   if(album.photos.length>=album.max){info('Album plein · Libère une place');return}
   if(timer){delay=3;seconds=0;usedPose=false}
   else pending=true;
 }
 function lens(direction){
   if(!active)return;
   const before=zoom;zoom=clamp(zoom+direction*.25,1,3);
   if(before!==zoom){audio.fx('ui');labels();started=performance.now()}
 }
 function key(k){
   if(!active)return false;
   started=performance.now();
   switch(k){
     case 'ArrowLeft':rotate(-1);break;
     case 'ArrowRight':rotate(1);break;
     case 'ArrowUp':
       if(hooks.first())hooks.view();
       portrait=!portrait;labels();audio.fx('tap');break;
     case 'ArrowDown':
       if(delay>0)shoot();timer=!timer;labels();audio.fx('ui');break;
     case 'KeyV':portrait=false;labels();hooks.view();break;
     case 'Enter':case 'NumpadEnter':shoot();break;
     case 'Escape':case 'Backspace':hooks.returnToAlbum();break;
     case 'KeyH':box.classList.toggle('discret');break;
     case 'Equal':case 'NumpadAdd':lens(1);break;
     case 'Minus':case 'NumpadSubtract':lens(-1);break;
     case 'KeyE':case 'KeyB':return true;
     default:return false;
   }
   return true;
 }
 function tick(p,now,dt){
   if(!active)return;
   if(hooks.first()&&portrait){portrait=false;labels()}
   face=damp(face,portrait&&!p.chair&&p.grounded&&p.speed<.5?1:0,13,dt);
   if(delay>0){
     delay=Math.max(0,delay-dt);
     if(!usedPose&&delay<.8){
       usedPose=true;
       if(portrait&&p.grounded&&!hooks.first())hooks.wave();
       hooks.snapshot(true);
     }
     const n=Math.ceil(delay);
     if(n!==seconds){
       seconds=n;$('comptePhoto').textContent=n||'';
       if(n)audio.fx('timer',n);else pending=true;
     }
   }
   if(!print.hidden&&now>deadline&&!album.saving)print.hidden=true;
   sceneName=location(p);
   const id=[canvas.width,canvas.height,style,sceneName,Math.floor(Date.now()/60000)].join('|');
   if(revision!==id){
     frame.width=canvas.width;frame.height=canvas.height;
     AmberTirage(preview,frame.width,frame.height,style,sceneName,new Date());
     revision=id;labels();
   }
   // Réduction du guide une fois les touches apprises.
   box.classList.toggle('calme',now-started>5800);
 }
 function pose(p,yaw){
   p.photoSmile=false;p.cleanLens=active;
   if(!active||face<.001)return;
   p.face+=angle(-yaw-p.face)*face;p.goal=p.face;
   p.idle=0;p.photoSmile=face>.55;
 }
 function afterRender(){
   if(!pending||!active||!hooks.ready())return;
   pending=false;const current=token;
   const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
   sheet.width=canvas.width;sheet.height=canvas.height;
   // Lecture synchrone juste après le rendu, avant que WebGL libère le tampon.
   // Le HUD est du DOM et ne fait donc jamais partie de la photo.
   try{
     ctx.drawImage(canvas,0,0);ctx.drawImage(frame,0,0);
     thumb.width=224;thumb.height=Math.round(224*canvas.height/canvas.width);
     thumb.getContext('2d').drawImage(sheet,0,0,thumb.width,thumb.height);
   }catch{info('Impossible de prendre cette photo');return}
   hooks.snapshot?.();print.classList.remove('short');message.textContent='Développement…';print.hidden=false;
   flash.classList.remove('expose');void flash.offsetWidth;flash.classList.add('expose');audio.fx('shutter');
   deadline=performance.now()+1700;
   album.add(sheet,sceneName,names[style]).then(s=>{
     if(current!==token)return;
     message.textContent=s;labels();deadline=performance.now()+2030;
   });
 }
 for(const btn of box.querySelectorAll('[data-photo]')){
   btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();started=performance.now();key(btn.dataset.photo)});
   btn.addEventListener('click',e=>{if(e.detail===0)key(btn.dataset.photo)});
 }
 return {get active(){return active},get zoom(){return active?zoom:1},enter,exit,tick,pose,afterRender,key,shoot,lens};
}
