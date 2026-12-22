'use strict';
// L’échéance est absolue. La même lecture sert aux étiquettes, à l’appli et à la récolte.
function AmberPlantation(commit){
 let state=Herbier.fresh(),version=0;
 function load(data){state=Herbier.read(data);version++}
 function empty(){return state.beds.indexOf(null)}
 function replace(index,next,delta,kind){
   const old=state.beds[index];
   state.beds[index]=next;
   if(!commit(delta,kind)){state.beds[index]=old;return false}
   version++;return true;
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
   return replace(i,{...bed,end:bed.end-reduction},0,'waterings')?reduction:0;
 }
 function harvest(i,now=Date.now()){
   const bed=state.beds[i];
   if(!bed||Herbier.remaining(bed,now))return null;
   const type=Herbier.crop(bed);
   return replace(i,null,type.price,'harvests')?type:null;
 }
 function report(now=Date.now()){
   if(!state.installed)return 0;
   const done=state.beds.filter(bed=>bed&&!bed.seen&&!Herbier.remaining(bed,now));
   if(done.length){
     for(const bed of done)bed.seen=true;
     commit(0,'notice');version++;
   }
   return done.length;
 }
 return {load,empty,buy,install,water,harvest,report,get data(){return state},get version(){return version}};
}
