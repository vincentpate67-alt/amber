'use strict';
// A single decoded loop plays normally. The outgoing source lives only for the
// transition. Small JS envelopes let the same assets work from file: and HTTPS.
function AmberPartition(ac,master,config){
 const output=ac.createGain(),memory=new Map(),failures=new Map();
 output.gain.value=0;output.connect(master);
 let live=null,loading='',target='',candidate='',since=0,after=0,volume=-1;
 const retiring=new Set();
 // Teinter seulement la voix de combat en cours. Les scènes du village
 // et le lecteur personnel gardent leur chaîne habituelle.
 let energy=0;
 function lift(voice){
   if(!voice?.weight||voice.level===energy)return;
   voice.level=energy;
   const t=ac.currentTime;
   voice.weight.gain.setTargetAtTime(2.6*energy,t,.42);
   voice.attack.gain.setTargetAtTime(1.48*energy,t,.33)
 }
 function finish(voice,seconds){
   const t=ac.currentTime;
   if(!seconds){
     voice.amp.disconnect();voice.source.stop();retiring.delete(voice);return
   }
   const g=voice.amp.gain;
   if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
   else{const current=g.value;g.cancelScheduledValues(t);g.setValueAtTime(current,t)}
   g.linearRampToValueAtTime(0,t+seconds);voice.source.stop(t+seconds+.01);
   retiring.add(voice)
 }
 function silence(){
   const t=ac.currentTime;
   output.gain.cancelScheduledValues(t);output.gain.setValueAtTime(0,t);volume=0;
   if(live){memory.set(live.name,(t-live.began+live.offset)%live.source.buffer.duration);finish(live,0);live=null}
   for(const old of retiring)finish(old,0);
   target=candidate='';after=t+.38
 }
 function switchTo(name,buffer){
   const t=ac.currentTime,amp=ac.createGain(),source=ac.createBufferSource();
   const offset=(memory.get(name)||0)%buffer.duration;
   if(live){
     memory.set(live.name,(t-live.began+live.offset)%live.source.buffer.duration);
     finish(live,1.26)
   }
   const voice={name,source,amp,offset,began:t};
   source.buffer=buffer;source.loop=true;
   if(energy>0){
     const weight=voice.weight=ac.createBiquadFilter(),attack=voice.attack=ac.createBiquadFilter();
     weight.type='peaking';weight.frequency.value=104;weight.Q.value=.78;
     attack.type='peaking';attack.frequency.value=3280;attack.Q.value=.91;
     source.connect(weight);weight.connect(attack);attack.connect(amp);
     lift(voice)
   }else source.connect(amp);
   amp.connect(output);
   amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(1,t+1.52);
   source.onended=()=>{source.disconnect();voice.weight?.disconnect();voice.attack?.disconnect();amp.disconnect();retiring.delete(voice)};
   live=voice;source.start(t,offset)
 }
 async function load(name){
   loading=name;
   try{
     const bytes=await AmberPartition.read(name);
     if(name!==target)return;
     const buffer=await ac.decodeAudioData(bytes);
     // Match the endpoints after MP3 decoding/resampling. A short raised
     // cosine corrects codec rounding without a gap or changing loop time.
     const edge=Math.round(buffer.sampleRate*.002);
     for(let c=0;c<buffer.numberOfChannels;c++){
       const pcm=buffer.getChannelData(c),last=pcm.length-1;
       const delta=(pcm[0]-pcm[last])*.5;
       for(let i=0;i<edge;i++){
         const adjust=delta*(1+Math.cos(Math.PI*i/edge))*.5;
         pcm[i]-=adjust;pcm[last-i]+=adjust
       }
     }
     if(name===target&&!config.mute&&config.score>0)switchTo(name,buffer)
   }catch(error){
     failures.set(name,ac.currentTime+45);
     if(live){finish(live,.8);live=null}
     console.warn('Musique indisponible',name,error)
   }finally{loading=''}
 }
 function tick(name,blocked,attenuation,intensity=0){
   energy=intensity;
   const t=ac.currentTime;
   if(blocked||config.mute||!config.score){
     if(live||target||candidate||retiring.size)silence();
     return
   }
   if(!name){
     candidate=target='';
     if(live){finish(live,.48);live=null}
     return
   }
   if(live?.name===name)lift(live);
   if(name!==candidate){candidate=name;since=t}
   const gain=Math.min(1,config.score/100)*.70*attenuation;
   if(volume!==gain){
     output.gain.setTargetAtTime(gain,t,gain<volume?.095:.33);volume=gain
   }
   // Ignore fleeting visits along the touchline and running past the tent.
   const dwell=live&&['place','cesar','basket','foot','peche'].includes(name)?.72:.06;
   if(t<after||t-since<dwell)return;
   target=name;
   if(!loading&&live?.name!==target&&t>=(failures.get(target)||0))load(target)
 }
 return {tick,silence,get now(){return live?.name||''}}
}
AmberPartition.read=name=>new Promise((resolve,reject)=>{
 const tag=document.createElement('script');
 let data;
 AmberPartition.track=(id,encoded)=>{if(id===name)data=encoded};
 function clear(){tag.remove();AmberPartition.track=null}
 tag.src='ambiance/'+name+'.js';
 tag.onerror=()=>{clear();reject(Error('Chargement impossible'))};
 tag.onload=()=>{
   clear();
   try{
     if(!data)throw Error('Fichier incomplet');
     if(Uint8Array.fromBase64){resolve(Uint8Array.fromBase64(data).buffer);return}
     const raw=atob(data),bytes=new Uint8Array(raw.length);
     for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
     resolve(bytes.buffer)
   }catch(err){reject(err)}
 };
 document.head.appendChild(tag)
});
