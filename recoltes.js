'use strict';
// L’échéance est absolue. La même lecture sert aux étiquettes, à l’appli et à la récolte.
function AmberPlantation(commit,event=()=>{}){
 let state=Herbier.fresh(),version=0;
 function load(data){state=Herbier.read(data);version++}
 function empty(){return state.beds.indexOf(null)}
 function replace(index,next,delta,kind){
   const old=state.beds[index];
   state.beds[index]=next;
   if(!commit(delta,kind)){state.beds[index]=old;return false}
   version++;
   if(kind==='sown'){
     event('semis');event('espece',next.id);if(next.id==='ortie')event('ortie');
     if(empty()<0)event('plein')
   }else if(kind==='harvests'){
     event('fruit');event('cueilli',old.id);if(!old.watered)event('sec');
     if(old.rarity>0)event('rare');event('fruitsEpique',old.rarity>=2?12:1)
   }else if(kind==='waterings'){
     event('eau');event('arrosoir',index);event('secondes',(old.end-next.end)/1000)
   }
   return true;
 }
 function buy(id,now=Date.now()){
   const i=empty();
   if(i<0||!Object.hasOwn(Herbier.byId,id))return -1;
   const type=Herbier.byId[id];
   return replace(i,{id,end:now+type.ms,seen:false,tarif:2,rarity:Herbier.roll()},-type.cost,'sown')?i:-1;
 }
 function install(){
   if(state.installed)return false;
   state.installed=true;
   if(!commit(-Herbier.appPrice,'install')){state.installed=false;return false}
   version++;return true;
 }
 function water(i,now=Date.now()){
   const bed=state.beds[i];
   if(!bed)return 0;
   const reduction=Math.min(5000,Herbier.remaining(bed,now));
   if(!reduction)return 0;
   return replace(i,{...bed,watered:true,end:bed.end-reduction},0,'waterings')?reduction:0;
 }
 function harvest(i,now=Date.now()){
   const bed=state.beds[i];
   if(!bed||Herbier.remaining(bed,now))return null;
   const type=Herbier.crop(bed);
   return replace(i,null,type.price,'harvests')?type:null;
 }
 function ready(now=Date.now()){return state.beds.filter(bed=>bed&&!Herbier.remaining(bed,now))}
 function report(now=Date.now()){
   if(!state.installed)return 0;
   // Une nouvelle échéance déclenche l’alerte, le chiffre concerne tout le jardin.
   const ripe=ready(now),fresh=ripe.filter(b=>!b.seen);
   if(!fresh.length)return 0;
   for(const bed of fresh)bed.seen=true;
   commit(0,'notice');version++;
   return ripe.length;
 }
 return {load,empty,buy,install,water,harvest,ready,report,get data(){return state},get version(){return version}};
}
