'use strict';
function Aboubatify(config,notify,onPlay=()=>{}){
 let media=new Audio(),loaded=null;
 let audioContext=null,meter=null,source=null,output=null,bins=null,activeStream=null;
 const local=window.location?.protocol==='file:',levels=new Float32Array(10);
 const bands=[36,95,170,290,480,800,1350,2280,3980,7400,15100];
 const picker=document.getElementById('folder');
 let library=window.AMBER_TRACKS||[],index=-1,bag=[],history=[],cursor=-1,pending=false,serial=0;
 let shuffle=true,repeat=false,objectURL='',art=null,artKey='',revision=0;
 const memo=new Map(),fetching=new Set();
 const pathOf=t=>t?.file?.webkitRelativePath||t?.file?.name||decodeURIComponent(t?.url||'');
 const same=(a,b)=>!!b&&a.title===b.title&&pathOf(a)===pathOf(b);
 function cache(key,src){
   const image=new Image();
   image.onload=()=>{
     // Keep only the display-size square in memory, even for large source covers.
     const size=Math.min(image.naturalWidth,image.naturalHeight);
     if(!size)return;
     const cover=document.createElement('canvas');
     cover.width=cover.height=248;
     const ctx=cover.getContext('2d');ctx.imageSmoothingQuality='high';
     ctx.drawImage(image,(image.naturalWidth-size)/2,(image.naturalHeight-size)/2,size,size,0,0,248,248);
     memo.set(key,cover);
     if(memo.size>10)memo.delete(memo.keys().next().value);
     if(key===artKey){art=cover;revision++}
   };
   image.src=src;
 }
 window.amberCover=(key,data)=>cache(key,data);
 function loadArt(entry){
   art=null;artKey=entry?.art||entry?.pic||'';
   if(!artKey)return;
   if(memo.has(artKey)){art=memo.get(artKey);return}
   if(entry.pic){
      const fr=new FileReader(),key=artKey;fr.onload=()=>cache(key,fr.result);fr.readAsDataURL(entry.pic);return;
   }
   if(!/^[a-f0-9]{20}$/.test(artKey)||fetching.has(artKey))return;
   const script=document.createElement('script'),key=artKey;fetching.add(key);
   script.src='pochettes-amber/'+key+'.js';
   script.onload=script.onerror=()=>{fetching.delete(key);script.remove()};
   document.head.appendChild(script);
 }
 // Le volume est placé après l'analyse. Le visualiseur réagit au morceau seul.
 function sync(){
   const level=Math.min(1,config.volume*.01*config.music*.01);
   if(output){
     media.muted=false;media.volume=1;
     output.gain.setTargetAtTime(config.mute?0:level,audioContext.currentTime,.012);
   }else{media.muted=config.mute;media.volume=level}
 }
 function route(analyse){
   const AudioEngine=window.AudioContext||window.webkitAudioContext;
   if(analyse&&AudioEngine){
     if(!audioContext)audioContext=new AudioEngine();
     if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
     if(!meter&&audioContext.createMediaElementSource){
       meter=audioContext.createAnalyser();meter.fftSize=2048;
       meter.minDecibels=-82;meter.maxDecibels=-9;meter.smoothingTimeConstant=.48;
       bins=new Uint8Array(meter.frequencyBinCount);
       output=audioContext.createGain();output.gain.value=0;
       source=audioContext.createMediaElementSource(media);
       source.connect(meter);meter.connect(output);output.connect(audioContext.destination);
     }
   }else if(meter){
     // Fallback for an older local catalogue without the offline stream.
     source.disconnect();meter.disconnect();output.disconnect();
     media.pause();media=new Audio();bind(media);
     meter=source=bins=output=null;
   }
   sync();
 }
 function sample(){
   if(!meter||!loaded||media.paused||media.ended||media.error){levels.fill(0);return levels}
   meter.getByteFrequencyData(bins);
   const step=meter.fftSize/audioContext.sampleRate;
   for(let j=0;j<10;j++){
     let a=Math.max(1,Math.round(bands[j]*step)),b=Math.min(bins.length,Math.max(a+1,Math.round(bands[j+1]*step)));
     let sum=0,peak=0;
     for(let k=a;k<b;k++){const x=bins[k]/255;sum+=x*x;peak=Math.max(peak,x)}
     const energy=.66*Math.sqrt(sum/Math.max(1,b-a))+.34*peak;
     const goal=Math.min(1,Math.pow(energy,2.1)*(1.08+j*.105));
     levels[j]+=(goal-levels[j])*(goal>levels[j]?.89:.39);
   }
   return levels;
 }
 function discardStream(){
   if(activeStream){activeStream.script.remove();activeStream=null}
 }
 window.amberAudio=(id,type,encoded)=>{
   const task=activeStream;
   if(!task||task.ticket!==serial||task.id!==id)return;
   try{
     let bytes;
     if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(encoded);
     else{
       const data=atob(encoded);bytes=new Uint8Array(data.length);
       for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
     }
     task.file=new Blob([bytes],{type});
   }catch{task.file=null}
 };
 function prepare(entry,ticket,ready){
   const id=entry.stream;
   if(entry.file||!local||!id||!/^[a-f0-9]{20}$/.test(id)){
     ready(entry.file||null);return;
   }
   const script=document.createElement('script');
   const task=activeStream={script,id,ticket,file:null};
   script.src='sons-amber/'+id+'.js';
   script.onload=script.onerror=()=>{
     script.remove();
     if(activeStream!==task||serial!==ticket)return;
     activeStream=null;ready(task.file);task.file=null;
   };
   document.head.appendChild(script);
 }
 function releaseURL(){if(objectURL){URL.revokeObjectURL(objectURL);objectURL=''}}
 function report(){
   pending=false;revision++;
   notify('Lecture impossible. Vérifie le fichier audio ou recharge le dossier.',3000);
 }
 function play(){
   if(!library.length){choose();return}
   if(index<0){select(shuffle?Math.floor(Math.random()*library.length):0);return}
   const ticket=++serial,entry=library[index];
   onPlay();pending=true;revision++;
   const launch=()=>{
     if(ticket!==serial)return;
     const r=media.play();if(r)r.catch(err=>{if(ticket===serial&&err.name!=='AbortError')report()});
   };
   if(loaded===entry){
     if(audioContext?.state==='suspended')audioContext.resume().catch(()=>{});
     sync();launch();return;
   }
   // Unlock on the input event, before the asynchronous local file arrives.
   route(!local||!!entry.file||!!entry.stream);
   prepare(entry,ticket,file=>{
     if(ticket!==serial)return;
     if(local&&!file)route(false);
     loaded=entry;
     media.src=file?(objectURL=URL.createObjectURL(file)):entry.url;
     launch();
   });
 }
 function pause(){serial++;discardStream();pending=false;media.pause();levels.fill(0);revision++}
 function select(i,keepHistory=false){
   if(!library.length||!library[i])return;
   const entry=library[i];pause();loaded=null;releaseURL();index=i;
   if(!keepHistory){history.splice(cursor+1);history.push(i);if(history.length>150)history.shift();cursor=history.length-1}
   bag=bag.filter(k=>k!==i);
   loadArt(entry);play();
 }
 function toggle(){if(!media.paused||pending)pause();else play()}
 function next(){
   if(!library.length)return;
   if(cursor+1<history.length){select(history[++cursor],true);return}
   if(!shuffle||library.length===1){select((index+1)%library.length);return}
   if(!bag.length)bag=library.map((_,j)=>j).filter(j=>j!==index);
   let k=Math.floor(Math.random()*bag.length);select(bag.splice(k,1)[0]);
 }
 function prev(){
   if(!library.length)return;
   if(cursor>0){select(history[--cursor],true);return}
   if(index>=0){select((index-1+library.length)%library.length);return}
   select(library.length-1);
 }
 function seek(frac){if(index>=0&&Number.isFinite(media.duration))media.currentTime=Math.max(0,Math.min(media.duration-.001,frac*media.duration));revision++}
 function bind(el){
   el.preload='metadata';
   el.addEventListener('ended',()=>{if(media!==el||!loaded)return;if(repeat){media.currentTime=0;play()}else next()});
   el.addEventListener('playing',()=>{if(media===el&&loaded){pending=false;revision++}});
   for(const event of ['pause','loadedmetadata','durationchange','canplay','waiting'])el.addEventListener(event,()=>revision++);
   el.addEventListener('error',()=>{if(media===el&&loaded&&media.error&&index>=0)report()});
 }
 bind(media);
 function choose(){picker.value='';picker.click()}
 picker.addEventListener('change',()=>{
   const entries=Array.from(picker.files||[],file=>({file,path:file.webkitRelativePath||file.name}));
   if(!entries.length)return;
   const found=AmberPairs(entries).map(({title,song,cover})=>({title,file:song.file,pic:cover?.file}));
   if(!found.length){notify('Aucun morceau compatible dans ce dossier.');return}
   const old=library[index],replacement=found.findIndex(t=>same(t,old));
   library=found;bag=[];index=replacement;cursor=index<0?-1:0;history=index<0?[]:[index];
   if(index<0){pause();loaded=null;media.removeAttribute('src');media.load();releaseURL()}
   else if(loaded)loaded=library[index];
   loadArt(library[index]);revision++;notify(library.length+' titre'+(library.length===1?'':'s')+' dans Aboubatify');
 });
 sync();
 return {
  play,toggle,next,prev,select,seek,sync,choose,pause,sample,levels,
  toggleShuffle(){shuffle=!shuffle;bag=[];history.splice(cursor+1);revision++},
  toggleRepeat(){repeat=!repeat;revision++},
  get shuffle(){return shuffle},get repeat(){return repeat},
  get tracks(){return library},get playing(){return !!loaded&&!media.paused&&!media.ended&&!media.error},get pending(){return pending},
  get index(){return index},get current(){return library[index]},get art(){return art},get time(){return loaded?media.currentTime||0:0},
  get duration(){return loaded&&Number.isFinite(media.duration)?media.duration:0},
  get remaining(){return Math.ceil(Math.max(0,this.duration-this.time))},get revision(){return revision}
 };
}
function AmberPlayerHUD(music){
 const el=id=>document.getElementById(id);
 const hud=el('songHUD'),name=el('songName'),remaining=el('songLeft'),meter=el('songFill'),cover=el('songCover').getContext('2d');
 cover.imageSmoothingEnabled=false;
 let lastCover=null,lastTrack=null,lastSecond=-1,next=0;
 function draw(art){
   cover.fillStyle='#582847';cover.fillRect(0,0,64,64);
   if(art){cover.imageSmoothingEnabled=true;cover.drawImage(art,0,0,64,64);return}
   cover.fillStyle='#ffd575';for(const args of [[28,12,6,36],[34,12,14,6],[44,18,8,8],[17,38,16,12],[13,42,18,5]])cover.fillRect(...args);
 }
 function tick(inGame,now){
   const active=inGame&&music.playing;
   if(!active){if(!hud.hidden){hud.hidden=true;document.body.classList.remove('has-track')}return}
   if(hud.hidden){hud.hidden=false;document.body.classList.add('has-track');next=0}
   const s=music.remaining;
   if(now<next&&lastTrack===music.current&&lastCover===music.art&&lastSecond===s)return;
   lastSecond=s;next=now+100;
   if(lastTrack!==music.current||lastCover!==music.art){
     lastTrack=music.current;lastCover=music.art;
     name.textContent=lastTrack.title;draw(lastCover);
   }
   const d=music.duration,t=music.time;
   const label=d?'−'+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):'…';
   if(remaining.textContent!==label)remaining.textContent=label;
   meter.style.transform='scaleX('+(d?Math.max(0,Math.min(1,t/d)):0)+')';
 }
 return {tick};
}
