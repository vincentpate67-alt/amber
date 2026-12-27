'use strict';
// A small sound-effects engine. Lo-fi noise tables, short synthesized one-shots,
// Separate ambience, menu bells, character and foley buses.
// Le dernier service. Les prises mono sont lues en mémoire, même sous file://.
// Le volume suit la piste des bruitages. Les petits éclats d'une salve
// partagent une réserve de voix pour ne jamais couvrir l'attaque suivante.
function AmberChocs(ac,fx){
 const cache=new Map(),history=new Map(),last=new Map();
 const random=(a,b)=>a+Math.random()*(b-a);
 function decode(name){
  if(cache.has(name))return cache.get(name);
  const bytes=atob(AmberPrises[name]),clip=ac.createBuffer(1,bytes.length>>1,24000);
  const channel=clip.getChannelData(0);
  for(let n=0,j=0;n<channel.length;n++,j+=2){
   const value=bytes.charCodeAt(j)|(bytes.charCodeAt(j+1)<<8);
   channel[n]=(value>32767?value-65536:value)/32768
  }
  cache.set(name,clip);return clip
 }
 // Les variations sont indépendantes de l'aléatoire des attaques.
 function take(group,names){
  let bag=history.get(group);
  if(!bag){bag={last:'',pool:[]};history.set(group,bag)}
  if(!bag.pool.length){
   bag.pool=names.slice();
   for(let j=bag.pool.length-1;j>0;j--){
    const i=Math.floor(random(0,j+1));
    [bag.pool[i],bag.pool[j]]=[bag.pool[j],bag.pool[i]]
   }
   if(bag.pool.at(-1)===bag.last)bag.pool.unshift(bag.pool.pop())
  }
  return bag.last=bag.pool.pop()
 }
 const pops=['direct','pouf','ploc','souffle'],bits=['cacao','brisures','fouet'];
 let voices=0;
 return function play({cue,pan=0,level=1}){
  const now=ac.currentTime;
  // Plusieurs projectiles peuvent être détruits durant le même pas physique.
  if(now-(last.get(cue)??-1)<.046)return;
  last.set(cue,now);
  const pop=()=>take('pops',pops),crack=()=>take('bits',bits);
  function put(name,gain,rate=1,delay=0,offset=0){
   if(voices>=18||voices>=12&&gain<.39)return;
   const source=ac.createBufferSource(),mix=ac.createGain();
   source.buffer=decode(name);source.playbackRate.value=rate;
   mix.gain.value=gain*level;source.connect(mix);
   if(ac.createStereoPanner){
    const stereo=ac.createStereoPanner();
    stereo.pan.value=Math.min(.91,Math.max(-.91,pan+offset));
    mix.connect(stereo);stereo.connect(fx)
   }else mix.connect(fx);
   source.onended=()=>{voices--;source.disconnect();mix.disconnect()};
   source.start(now+delay);voices++
  }
  const scatter=(n,volume)=>{
   for(let i=0;i<n;i++)put(pop(),volume/(1+.38*i),random(.86,1.51),
    .049+i*.088+random(0,.039),random(.14,.43)*(i%2?1:-1))
  };
  switch(cue){
   case 'direct':put(take('gloves',['direct','souffle','pouf']),.43,random(1.15,1.43));break;
   case 'spark':put(pop(),.28,random(1.31,1.66));break;
   case 'comet':put(take('launch',['fouet','grille','souffle']),.24,random(1.19,1.61));break;
   case 'rebound':put('souffle',.48,1.27);put(crack(),.32,random(.78,1.13),.04);break;
   case 'break':put('cacao',.58,random(.8,1.1));scatter(2,.26);break;
   case 'spike':put(crack(),.32,random(.73,1.31));put(pop(),.21,random(.74,1.22),.018);break;
   case 'seal':put('roche',.54,1.24);put('direct',.61,.71);scatter(2,.3);break;
   case 'rock':put('roche',.63,random(.8,1.14));scatter(3,.33);break;
   case 'shower':put(pop(),.51,random(.69,1.02));put(crack(),.3,random(.82,1.26),.056);break;
   case 'rumble':put('gravier',.29,random(.72,1.4));break;
   case 'fault':put('rafale',.35,random(.72,1.2));put(pop(),.48,.68);break;
   case 'laser':put('rayon',.42,random(.65,.94));break;
   case 'wave':put('direct',.47,random(.65,.8));put('gravier',.19,1.48,.089);break;
   case 'solarDraw':put('gant',.64,1);break;
   case 'solarHit':put('direct',.71,.73);put('bombe',.49,1.48,.017);scatter(2,.31);break;
   case 'solarMiss':put('souffle',.31,1.05);break;
   case 'salvo':put('rafale',.37,1.55);break;
   case 'engine':put('rafale',.53,.61);put('gravier',.39,.76,.14);break;
   case 'fire':put(take('fire',['grille','fouet','pouf']),.26,random(1.37,1.86));break;
   case 'charged':put('rayon',.39,1.51);put('ploc',.32,1.06);break;
   case 'asteroid':put('bombe',.49,random(1.1,1.41));put('cacao',.31,.86);scatter(2,.28);break;
   case 'crash':put('roche',.59,1.14);put('rafale',.41,1.03);break;
   case 'blast':put('bombe',.73,random(.75,.95));scatter(3,.42);break;
   case 'turbo':
    put('roche',.68,.78);put('bombe',.75,.71,.041);scatter(4,.46);
    put('rafale',.37,.73,.41,.275);put('gravier',.33,.81,.62,-.261);break
  }
 }
}

function SnowSounds(config){
 let chocs;
 const {max,min,sin,cos,hypot,PI,random,abs}=Math;
 let ac,main,fx,amb,air,snow,cloth,airFilter,noise,grain,tickAt=0,nextGust=0,nextBranch=0,nextCabin=0;
 let nextOwl=0,lastFoot=0,lastUi=0,oldLow=false,oldIdle=0,oldCD=0,oldSlide=false,oldWall=false;
 let awake=false,lastView=false,fullCharge=false,lastBabble=-5,woundUp=false;
 let baby,chimes,spindle,purr,score;
 const pick=(a,b)=>a+(b-a)*random(),lim=(v,a,b)=>max(a,min(v,b));
 const bus=(output,vol=1)=>{const a=ac.createGain();a.gain.value=vol;a.connect(output);return a};
 function volume(){
   if(!ac)return;
   const now=ac.currentTime;
   main.gain.setTargetAtTime(config.mute?0:(config.volume/100)**1.25*.83,now,.022);
   fx.gain.setTargetAtTime(config.foley/100,now,.024);
   baby.gain.setTargetAtTime((config.voice??46)/100,now,.024);
   amb.gain.setTargetAtTime(config.ambience/100,now,.04);
   chimes.gain.setTargetAtTime(inTitle?(config.score??55)*.01:0,now,.04);
   if(config.mute){tension(0);wheelMotion(0)}
 }
 function loop(frequency,type,src){
   const f=ac.createBiquadFilter();f.type=type;f.frequency.value=frequency;f.Q.value=.49;
   const g=bus(src,0);f.connect(g);
   const sound=ac.createBufferSource();sound.buffer=noise;sound.loop=true;sound.connect(f);sound.start(0,random());
   return [g,f];
 }
 function start(){
   if(!window.AudioContext&&!window.webkitAudioContext)return;
   if(!ac){
     ac=new (window.AudioContext||window.webkitAudioContext)();
     const limit=ac.createDynamicsCompressor();limit.threshold.value=-11;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.15;limit.connect(ac.destination);
     main=bus(limit,0);fx=bus(main);amb=bus(main);baby=bus(main);chimes=bus(main,0);
     score=AmberPartition(ac,main,config);
     function table(sampleRate){
       const a=ac.createBuffer(1,sampleRate*4,sampleRate),d=a.getChannelData(0);
       for(let j=0;j<d.length;j++)d[j]=Math.round((random()*2-1)*62)/62;
       return a;
     }
     noise=table(16000);grain=table(9200);
     [air,airFilter]=loop(460,'lowpass',amb);
     [snow]=loop(1740,'bandpass',fx);
     [cloth]=loop(584,'lowpass',fx);
     nextGust=ac.currentTime+3;nextBranch=ac.currentTime+2.17;nextOwl=ac.currentTime+9;nextCabin=ac.currentTime+4.1;
     volume();
   }
   if(ac.state==='suspended')ac.resume().catch(()=>{});
   awake=true;
 }
 function voice(out,pan,delay,length,amplitude,attack=.005){
   const t=ac.currentTime+delay;
   let dest=out;
   if(pan&&ac.createStereoPanner){let q=ac.createStereoPanner();q.pan.value=lim(pan,-1,1);q.connect(out);dest=q}
   const g=bus(dest,0);g.gain.setValueAtTime(.00001,t);
   g.gain.linearRampToValueAtTime(max(.0001,amplitude),t+min(length*.45,attack));
   g.gain.exponentialRampToValueAtTime(.00001,t+length);
   return [g,t];
 }
 function tone(hz,end,len,amp,wave='sine',delay=0,pan=0,to=fx,rise=.006){
   const [g,t]=voice(to,pan,delay,len,amp,rise),o=ac.createOscillator();
   o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(max(19,end),t+len*.85);
   o.connect(g);o.start(t);o.stop(t+len+.01);
 }
 function rush(len,amp,f1,f2,delay=0,pan=0,to=fx,soft=.012,type='lowpass'){
   const [g,t]=voice(to,pan,delay,len,amp,soft),f=ac.createBiquadFilter();
   f.type=type;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+len);f.Q.value=.69;
   const src=ac.createBufferSource();src.buffer=type==='bandpass'?grain:noise;src.playbackRate.value=pick(.82,1.08);src.connect(f);f.connect(g);src.start(t,random());src.stop(t+len+.01);
 }
 function crystal(f,vol,pan=0,delay=0,to=fx){
   tone(f,f*.996,.46,vol,'sine',delay,pan,to);
   tone(f*2.412,f*2.39,.159,vol*.34,'sine',delay,pan,to);
   tone(f*1.014,f,.28,vol*.41,'sine',delay+.013,pan,to);
 }
 function impact(material,strength,pan){
   const k=pick(.88,1.13),s=lim(strength,.25,1.85);
   if(material==='stone'){
     tone(237*k,84,.058,.108*s,'triangle',0,pan);rush(.059,.127*s,3146,1276,.006,pan);
     tone(179*k,91,.066,.029*s,'sine',.12,-pan,amb);
   }else if(material==='basket'){
     tone(201*k,66,.067,s*.17,'sine',0,pan);rush(.048,.108*s,2234,719,0,pan);
     if(strength>.56&&random()<.137)tone(1299*k,968,.058,.022*s,'sine',.009,pan);
   }else if(material==='soil'){
     rush(.132,.137*s,2186,711,0,pan);tone(137*k,85,.094,s*.112,'sine',0,pan);
   }else if(material==='foot'){
     rush(.107,.182*s,1266,624,0,pan);tone(106*k,61,.083,s*.121,'sine',0,pan);
   }else if(['house','post','bench','fence','wood'].includes(material)){
     tone(197*k,83,.144,s*.25,'triangle',0,pan);tone(365*k,294,.078,s*.071,'sine',.009,pan);
     rush(.075,.195*s,3400,481,0,pan);
   }else if(material==='carpet'){
     rush(.09,.12*s,1030,421,0,pan);tone(126,65,.066,.132*s,'sine',0,pan);
   }else if(material==='stone'){
     tone(327*k,106,.106,.23*s,'triangle',0,pan);rush(.094,.26*s,3600,680,.006,pan);
   }else if(material==='gift'){
     rush(.121,.237*s,3800,1370,0,pan,fx,.006,'bandpass');tone(188*k,97,.202,.17*s,'triangle',.019,pan);
   }else{
     let packed=material==='path';
     rush(packed?.123:.182,.284*s,packed?2450:1710,410,0,pan);
     rush(.099,.139*s,3500,1426,.019,pan,fx,.009,'bandpass');
     tone((packed?157:113)*k,64,.114,.117*s,'sine',.003,pan);
     if(!packed)rush(.182,.086*s,970,2750,.044,pan);
   }
 }
 const surface=p=>p.cavern?(p.object?.kind||'stone'):p.greenhouse?(p.object?.kind||(p.z< -5.2?'soil':p.x< -3&&p.z>0?'carpet':'wood')):p.indoor?(abs(p.x)<1.61&&p.z>=-7.3&&!p.object?'carpet':'wood'):p.object?.kind||AmberPark.surface(p.x,p.z)||(abs(hypot(p.x,p.z)-21.7)<2.78?'path':'snow');
 // Short vowel-like chirps with formants and a gently bending pitch.
 function babble(kind,chance=1){
    const t=ac.currentTime;
    if(t-lastBabble<2.1||random()>chance||config.voice===0)return;
    lastBabble=t;
    const r=pick(.925,1.08);
    const pieces={
      jump:[[347,522,.121,0],[522,407,.087,.089]],
      giggle:[[460,622,.1,0],[435,586,.11,.119],[387,513,.147,.249]],
      crouch:[[338,245,.185,0]],charge:[[304,369,.226,0],[372,472,.139,.177]],
      sleep:[[256,195,.48,0],[191,169,.264,.51]],
      yawn:[[268,385,.34,0],[366,193,.47,.23]],effort:[[308,484,.12,0],[432,259,.12,.064]]
    }[kind];
    for(const [a,b,d,at] of pieces){
      let soft=kind==='sleep'||kind==='yawn',v=soft?.111:.182;
      tone(a*r,b*r,d,v,'sine',at,0,baby,d*.18);
      tone(a*r*2.013,b*r*1.993,d*.94,v*.37,'sine',at+.002,0,baby,d*.17);
      tone(a*r*3.014,b*r*3.021,d*.84,v*.125,'triangle',at,0,baby,d*.16);
      rush(d,.037,1746,576,at,0,baby,d*.21,'bandpass');
    }
 }
 // An original, sparse two-phrase motif. It is never a playlist item.
 const bells=[[0,784,-.29],[.46,987.77,.16],[1.23,1174.66,.25],[2.12,880,-.09],
   [3.51,659.26,-.32],[4.07,784,.17],[6.62,587.33,.24],[7.38,880,-.2],
   [8.14,987.77,.11],[9.4,739.99,-.29],[10.07,784,.22],[11.3,523.25,-.11]];
 let inTitle=false,bellAt=0,bellIndex=0,whistle=null;
 function musicBox(t,visible){
   if(inTitle!==visible){
     inTitle=visible;bellIndex=0;bellAt=t+.06;
     chimes.gain.setTargetAtTime(visible?(config.score??55)*.01:0,t,visible?.09:.036);
   }
   if(!visible||t<bellAt)return;
   const [time,freq,pan]=bells[bellIndex],a=pick(.036,.054);
   tone(freq*1.002,freq,1.91,a,'sine',0,pan,chimes,.011);
   tone(freq*2.013,freq*2,.68,a*.24,'sine',.003,pan,chimes,.007);
   tone(freq*3.94,freq*3.91,.236,a*.105,'sine',0,pan,chimes,.004);
   tone(freq*.998,freq*.997,1.48,a*.28,'sine',.205,-pan,chimes,.033);
   bellIndex=(bellIndex+1)%bells.length;bellAt=t+(bellIndex?bells[bellIndex][0]-time:4.7);
 }
 function tension(amount){
   const t=ac.currentTime;
   if(amount<=.006){
     if(!whistle)return;
     whistle.bus.gain.setTargetAtTime(0,t,.015);
     whistle.osc.forEach(o=>o.stop(t+.098));whistle=null;return;
   }
   if(!whistle){
     const layer=bus(fx,0),osc=[];
     for(let i=0;i<2;i++){
       const o=ac.createOscillator();o.type=i?'triangle':'sine';
       o.frequency.value=i?388:192;
       o.connect(bus(layer,i?.24:1));o.start(t);osc.push(o);
     }
     whistle={bus:layer,osc};
   }
   const power=lim(amount,0,1),pitch=188*Math.pow(6.6,power)+5*sin(t*34);
   whistle.osc[0].frequency.setTargetAtTime(pitch,t,.023);
   whistle.osc[1].frequency.setTargetAtTime(pitch*1.996,t,.025);
   whistle.bus.gain.setTargetAtTime(power>.99?.016+.005*sin(t*12):.044+.061*power,t,power>.99?.072:.024);
 }
 // Short "ya!" with a bright attack, a falling vowel and a soft breath.
 function chargedVoice(power){
   if(config.voice===0)return;
   lastBabble=ac.currentTime;
   const k=pick(.93,1.08),a=.19+.13*power;
   tone(292*k,551*k,.071,a*.68,'sine',.005,0,baby,.025);
   tone(577*k,421*k,.21,a,'sine',.039,0,baby,.053);
   tone(1140*k,822*k,.16,a*.6,'sine',.048,0,baby,.035);
   tone(1670*k,1240*k,.142,a*.23,'triangle',.046,0,baby,.022);
   tone(408*k,243*k,.118,a*.26,'sine',.151,0,baby,.016);
   rush(.146,.085,2430,983,.034,0,baby,.024,'bandpass');
 }
 // A tiny wavetable of voiced syllables. Each glyph rearticulates a vowel,
 // with separate formants for Porto and Amber and a little end-of-word glide.
 const vowels=new Map();
 function syllable(i,small,rough=false){
   const key=i+5*Number(small)+10*Number(rough);
   if(vowels.has(key))return vowels.get(key);
   const formants=[[760,1190],[495,1670],[325,2090],[504,890],[334,740]][i];
   const rate=22050,len=rough?.343:.082,fund=rough?148:small?354:201;
   const buffer=ac.createBuffer(1,Math.ceil(len*rate),rate),data=buffer.getChannelData(0);
   let phase=0;
   for(let j=0;j<data.length;j++){
     let u=j/data.length;
     const gliss=rough?1.38-.71*u+.084*sin(33*u):.9+.187*sin(4.5*u+.22);
     phase+=2*PI*fund*gliss/rate;
     let wave=.39*sin(phase)+.188*sin(phase*2);
     for(let k=2;k<15;k++){
       const f=k*fund/(small?1.26:1),vow=(f-formants[0])/168,lip=(f-formants[1])/243;
       wave+=sin(phase*k)*(.24*Math.exp(-vow*vow)+.131*Math.exp(-lip*lip));
     }
     if(rough)wave=wave*(.75+.26*sin(u*41))+(random()-.5)*.136;
     const envelope=min(1,u*7)*max(0,1-u)**1.4;
     data[j]=Math.round(77*Math.tanh(wave*1.25)*envelope)/77;
   }
   vowels.set(key,buffer);return buffer;
 }
 function letter(ch,small,index,emotion,delay=0){
   if(!awake||!ac||config.mute||!config.voice)return;
   const code=ch.normalize('NFD')[0].toLowerCase(),v='aeiou'.indexOf(code);
   const source=ac.createBufferSource();
   source.buffer=syllable(v<0?(code.charCodeAt(0)+index)%5:v,small);
   const shape=emotion==='lueur'?1.31+.087*sin(index*.62)+.067*cos(index*.97):emotion==='cesar'?.904+.083*sin(index*.445)+.025*cos(index*1.1):emotion==='star'?1.187+.119*sin(index*.511):emotion==='speed'?1.531+.128*cos(index*3.79):emotion==='gardenBoss'?.856+.077*sin(index*.462):emotion==='coast'?.985+.112*sin(index*.87):emotion==='infernal'?.51+.048*sin(index*.743):emotion==='teacher'?.701+.057*cos(index*.453):emotion==='bureau'?.796+.048*sin(index*.73):emotion==='bourse'?1.285+.139*sin(index*.91):emotion==='guardian'?.791+.061*sin(index*.773):emotion==='dealer'?.86+.123*sin(index*1.35):emotion==='gardener'?1.035+.067*cos(index*1.03):emotion==='basket'?.938:emotion==='foot'?1.147:emotion==='seller'?1.289:emotion==='angry'?.809:emotion==='greet'||emotion==='joke'?1.09:1;
   source.playbackRate.value=shape*(1+.085*sin(index*1.721)+.051*sin(index*.63)+pick(-.041,.041));
   source.connect(bus(baby,(v<0?.29:.41)*(small?.83:1)));source.start(ac.currentTime+delay);
 }
 // A spinning wheel has two continuous layers. The filtered air moves
 // across the stereo field and the axle drops in pitch with the wheel.
 function wheelMotion(rate,angle=0){
   if(!ac)return;
   const t=ac.currentTime;
   if(!rate||!awake||config.mute||!config.foley){
     if(spindle){
       const {level,wind,axle}=spindle;
       level.gain.setTargetAtTime(0,t,.019);
       wind.stop(t+.14);axle.stop(t+.14);spindle=null;
     }
     return;
   }
   if(!spindle){
     const level=bus(fx,0),pan=ac.createStereoPanner?.();
     if(pan)pan.connect(level);
     const filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.82;
     const wind=ac.createBufferSource();wind.buffer=noise;wind.loop=true;
     wind.connect(filter);filter.connect(pan||level);wind.start(t,random());
     const axle=ac.createOscillator();axle.type='triangle';axle.connect(bus(level,.26));axle.start(t);
     spindle={level,wind,filter,pan,axle};
   }
   const {level,filter,pan,axle}=spindle,v=lim(rate/5.6,0,1.24);
   const roll=sin(angle*.5);
   level.gain.setTargetAtTime(.238*Math.sqrt(v)*(.90+.10*roll),t,.035);
   filter.frequency.setTargetAtTime(280+v*(1570+290*roll),t,.044);
   axle.frequency.setTargetAtTime(49+v*108+roll*4,t,.035);
   if(pan)pan.pan.setTargetAtTime(.43*cos(angle*.5),t,.046);
 }
 function event(k,v,p){
   if(!awake||!ac||config.mute)return;
   if(k==='cosmos'){
    if(typeof AmberPrises!=='undefined')(chocs??=AmberChocs(ac,fx))(v);
    return
   }
   const now=ac.currentTime,r=pick(.95,1.051);
   switch(k){
    // Refuge, armures et coffres. Les échos respectent le volume d’ambiance.
    case 'metalCall':
      impact('wood',.36*v,-.12);
      for(const [h,s] of [[462,.117],[945,.071],[2069,.038]])tone(h*r,h*.953,.411,s*v,'sine',0,-.17);
      crystal(926,.029*v,.28,.18,amb);break;
    case 'gate':
      rush(.776,.28,842,236,.18,.12);tone(72,38,.824,.26,'triangle',.164);
      for(let j=0;j<5;j++)impact('stone',.104,j*.11);
      crystal(371+v*63,.11,.44,.74);break;
    case 'seal':
      rush(.372,.175,256,2451);tone(212,63,.179,.261,'sine');
      crystal(420+v*41,.104,-.26,.048);crystal(630+v*63,.099,.46,.188);break;
    case 'keyMade':
      [494,740,987].forEach((f,i)=>crystal(f*(1+v*.035),.107,i*.286-.28,i*.086));break;
    case 'sparkLock':
      for(let j=0;j<3;j++){
       const t=j*.069;
       tone(139+j*72,110,.052,.109,'triangle',t);
       rush(.021,.071,3227,962,t);
      }
      tone(96,699,.32,.11,'sine',.041);break;
    case 'lootArc':
      tone(250+32*v,743+102*v,.181,.078,'triangle',0,p);
      rush(.154,.068,724,2308,.038,p);break;
    case 'lootLand':
      impact('wood',.223,p);
      crystal(695*1.126**v,.076,p,.016);
      if(v>1)crystal(1041*1.126**v,.047,p,.086);
      rush(.03,.054,1836,698,.153,p);break;
    case 'lootTick':
      tone(813+v*75,1166+v*104,.057,.083,'triangle');
      tone(1387,611,.024,.044,'sine',.052);break;
    case 'lootSell':
      tone(224,90,.091,.113,'triangle');
      for(let i=0;i<3;i++)crystal(798+i*305,.062,i*.16-.171,i*.054);break;
    case 'stow':
      rush(.134,.124,1290,289);
      tone(837,278,.117,.127,'triangle');crystal(1329,.074,-.1,.138);break;
    case 'chestOpen':
      rush(.127,.151,692,3267);tone(197,134,.183,.154,'triangle',.083);
      rush(.523,.157,246,2647,.201);crystal(373,.055,-.33,.266);
      break;
    case 'treasure':
      for(let j=0;j<4+v;j++)crystal([523,659,784,1046,1174,1318,1568,1976,2092][j],.092-j*.005,.42*sin(j*4),.088*j);
      tone(261,262,.79,.095,'triangle',.071);break;
    case 'cavern':{
      const p=pick(-.8,.8),a=pick(375,670);
      for(let j=0;j<3;j++)tone(a,a*1.651,.132+j*.034,.06/(1+j*1.55),'sine',1+j*.208,p*(j%2?-1:1),amb);
      rush(.482,.071*v,682,2089,0,p,amb,.11,'bandpass');
      for(let j=0;j<4;j++)rush(.03,.078*v,1760,461,.24*j,p,amb);
      break;
    }
    case 'arenaAir':{
      const s=pick(-.82,.82);
      if(v===0){rush(1.47,.046,984,427,0,s,amb,.312);crystal(1184,.027,-s,.52,amb)}
      if(v===1){rush(2.119,.092,1127,173,0,s,amb,.481,'bandpass');rush(1.151,.06,238,1081,.714,-s,amb,.35)}
      if(v===2){
       for(let j=0;j<4;j++)tone(j%2?1841:1669,2261-j*129,.138,.025,'sine',j*.138,s,amb);
       rush(.897,.036,1721,340,.27,-s,amb,.25)
      }
      if(v===3){
       rush(2.03,.083,489,1176,0,s,amb,.521);rush(1.572,.083,2744,467,.81,-s,amb,.42);
       if(random()>.64)tone(689,381,.451,.026,'triangle',.311,s,amb)
      }
      if(v===4)for(let j=0;j<3;j++){tone(j%2?548:716,117,.049,.043,'triangle',j*.652,s,amb);rush(.037,.042,3700,2600,j*.652,s,amb)}
      break
    }
    // Les sons de garde et de riposte sont courts pour rester audibles
    // entre deux attaques et laisser de la place à la voix du gardien.
    case 'steamCue':
      rush(.487,.141,514,2480,.08,-.234);
      for(let j=0;j<3;j++)tone(118+j*61,281+j*77,.156,.114,'sine',j*.124);break;
    case 'ironFall':
      tone(568+42*v,106,.273,.067,'triangle');
      tone(1778+v*88,322,.29,.042,'sine');break;
    case 'ironHit':
      impact('stone',.783,.084);tone(81,35,.394,.156,'triangle');
      tone(786,755,.284,.086,'sine');break;
    case 'leap':
      tone(126,412,.282,.076,'triangle');
      rush(.364,.117,236,1986,.088,.173);break;
    case 'openingCue':
      crystal([704,836,664,578,452][v],.079,-.133);
      tone(889,921,.162,.062,'triangle',.083,.174);break;
    case 'block':
      impact(v===3?'wood':'stone',.46,-.13);tone(241*r,113,.088,.137,'square');
      tone(983*r,802,.173,.089,'triangle',.013);break;
    case 'pruneBud':{
      const n=[0,494,622,740,988][v]||660;
      rush(.084,.083,3500,810);
      tone(n,n*1.013,.152,.124,'triangle',.019);
      tone(n*2,n*1.95,.094,.061,'sine',.043);break;
    }
    case 'crack':
      rush(.14,.139,964,4809);
      for(let j=0;j<3;j++)tone(1556-j*303,445,.082,.062,'triangle',j*.047,j*.221-.144);break;
    case 'counterWind':
      tone(117,381,.451,.122,'sawtooth');rush(.329,.126,195,2684);break;
    case 'reversal':
      for(let j=0;j<3;j++)rush(.116,.119,2887,461,.052*j,j*.56-.56);
      tone(262,65,.268,.108,'triangle');break;
    case 'opened':
      rush(.204,.167,4587,614);tone(114,52,.391,.181);
      [369,554,740].forEach((n,j)=>crystal(n,.093,j*.23-.23,j*.07));break;
    case 'smashStar':
      tone(129,43,.213,.141);rush(.119,.125,1679,395);
      crystal(1174,.084,-.175);crystal(1566,.066,.235,.047);break;
    case 'heartDrop':
      [493,622,987].forEach((h,j)=>tone(h,h*1.013,.216,.103,'triangle',.109*j));break;
    case 'lastHeart':
      for(const dt of [0,.166])tone(93,52,.144,dt?.073:.109,'sine',dt);
      break;
    case 'melody':
      tone(352*1.12246**[0,2,4,3,6,5,4,1,3][v%9],496,.182,.062,'triangle',0,.345*sin(v));break;
    case 'charmFade':tone(1164,291,.196,.083,'sine');crystal(780,.047,.16,.088);break;
    case 'bottleClink':crystal(991,.078,.073);tone(532,128,.067,.06,'triangle');break;
    case 'burrow':
      rush(.749,.162,885,223);for(let n=0;n<6;n++)impact('soil',.391,pick(-.411,.411));break;
    case 'snack':
      for(let j=0;j<3;j++){rush(.069,.122,4655,1977,j*.139);tone(442,228,.085,.077,'triangle',j*.139)}
      break;
    case 'vine':tone(242,576,.152,.096,'triangle');rush(.157,.088,881,3106);break;
    case 'ringPhone':
      for(const u of [0,.113,.391,.504]){
       tone(686,695,.08,.063,'square',u);tone(914,876,.074,.054,'sine',u+.044)
      }break;
    case 'torrent':rush(.961,.246,v===3?340:822,4669,0,-.224,fx,.149);rush(.953,.161,3644,727,.571,.213);break;
    case 'shatter':
      rush(.413,.195,5559,734);
      for(let i=0;i<8;i++)tone(1345*r+126*i,497,.16,.073,'triangle',i*.018,pick(-.671,.671));break;
    case 'climax':
      tone(123,36,.612,.234);rush(.67,.221,3119,167);
      if(v)crystal(621,.119,.27,.273);
      else tone(273,73,.637,.21,'triangle',.145);break;
    case 'keyFall':
      tone(695,406,.248,.082,'triangle');crystal(835,.074,.273,.058);
      if(!v)rush(.279,.117,3431,1009,.031);break;
    case 'callBoss':{
     const [a,b]=[[271,403],[371,531],[116,156],[175,149],[93,65]][v];
     for(let i=0;i<5;i++){
      const n=(v===1?.851+.235*sin(i*1.72):1+i*.054);
      tone(n*a,n*b,.126,.112,'triangle',i*.123,0,baby);
      tone(n*a*2.39,n*b*2,.071,.036,'sine',i*.124,0,baby);
     }
     if(v===4){crystal(712,.088,0,.574);crystal(534,.085,0,.79)}
     break;
    }
    case 'cue':
     tone(244+v*45,372+v*53,.234,.102,'triangle');rush(.248,.104,285,1213);break;
    case 'cast':
     if(v===0){rush(.556,.249,714,4862);for(let i=0;i<7;i++)tone(381+77*i,744+80*i,.071,.062,'sine',.051*i,pick(-.61,.61))}
     if(v===1){tone(467,812,.128,.077,'square');tone(692,173,.247,.111,'triangle',.086);rush(.263,.171,2170,641)}
     if(v===2){for(const i of [0,.16]){rush(.138,.114,5782,1886,i);tone(1682,680,.08,.096,'triangle',i)}}
     if(v===3){rush(.182,.214,1442,637);tone(343,219,.116,.188,'triangle');tone(1922,1271,.083,.051,'sine',.094)}
     if(v===4){tone(126,46,.428,.216,'sine');tone(252,87,.294,.122,'triangle');rush(.326,.218,2481,261)}
     break;
    case 'disarm':
     tone(882,1422,.093,.092,'triangle');crystal(1584,.067,.1,.063);
     rush(.092,.082,4125,872);break;
    case 'grenadeBoom':
     rush(.132,.223,4344,320);tone(147,42,.342,.21,'sine');
     rush(.478,.167,970,114,.051);tone(86,36,.562,.128,'triangle',.079);
     for(const s of [-1,1])rush(.452,.076,671,1888,.111,s*.48);break;
    case 'explosion':
     rush(.337,.264,2612,128);tone(152,36,.357,.313);tone(78,39,.33,.173,'triangle',.036,.1);break;
    case 'parry':
     tone(165,683,.244,.118,'triangle');crystal(1067,.14);crystal(1567,.066,-.15,.082);rush(.192,.125,2701,433);break;
    case 'punish':
     tone(125*r,36,.146,.271);rush(.073,.25,2640,321);tone(367*r,126,.055,.188,'triangle');
     if(v>1){tone(81,47,.283,.211);rush(.214,.159,2708,423,.042);crystal(774,.093,-.31,.026)}
     break;
    case 'ouch':
     tone(475,171,.21,.133,'triangle',.026,0,baby);tone(615,293,.133,.071,'sine',.037,0,baby);
     tone(145,53,.179,.172);rush(.16,.154,2109,718);break;
    case 'healing':
     for(let j=0;j<3;j++)crystal(624+j*206,.074,.115*j,j*.056);break;
    case 'timber':
      impact('wood',.66,-.16);rush(.13,.135,2449,346);
      if(v>1)for(let i=0;i<4;i++){tone(267+i*48,91,.122,.083,'triangle',i*.053,pick(-.61,.61));rush(.069,.085,3221,1524,.054*i)}
      break;
    case 'seedWater':
      for(let j=0;j<5;j++)tone(381+j*74,1071+114*j,.076,.056,'sine',j*.047,pick(-.29,.29));
      rush(.338,.114,3854,1806);break;
    case 'warningBell':
     crystal(869,.102);crystal(744,.088,0,.206);break;
    case 'landingBoss':
     tone(124-v*9,44,.143,.11,'sine');rush(.118,.107,1594,371);break;
    case 'fuse':
     tone(v?960:738,v?648:994,.053,.074,'triangle');rush(.066,.065,5263,2338);break;
    case 'falseBell':
     crystal(523,.11);crystal(659,.106,.1,.132);crystal(784,.093,-.12,.294);
     tone(1046,157,.563,.081,'triangle',.482);break;
    case 'abyss':
     rush(.582,.127,144,936);tone(96,42,.648,.161,'triangle');
     tone(157,45,.417,.093,'sawtooth',.162);break;
    case 'reignite':
     tone(133,37,.719,.221);rush(.758,.191,2246,229);
     for(const pan of [-.61,.61])rush(.643,.089,464,2689,.128,pan);
     for(let j=0;j<4;j++)tone(79+j*17,44,.429,.073,'triangle',.116*j);break;
    case 'recharge':
     for(let j=0;j<8;j++)tone(144+39*j,212+43*j,.15,.044,'triangle',j*.085);
     crystal(893,.072,0,.79);break;
    case 'phaseUp':
     tone(284,63,.492,.202,'triangle');rush(.611,.231,624,2345);crystal(622,.09,0,.264);break;
    case 'defeat':
     for(const [j,h] of [392,311,233,196].entries())tone(h,h*.913,.49,.14,'triangle',j*.244);break;
    case 'victory':
     for(const [j,h] of [392,523,659,784,1046].entries())crystal(h,.114,.34*sin(j),j*.129);
     tone(196,196,.89,.091,'triangle',.3);break;
    case 'dribble':
      tone(161,54,.125,.23*v,'sine');tone(323,94,.049,.12*v,'triangle');rush(.042,.063*v,420,1630);break;
    case 'grass':tone(116,57,.091,.18*v,'sine');rush(.075,.104*v,1653,266);break;
    case 'sportShot':rush(.21,.26,352,3267);tone(342,112,.102,.136,'triangle');if(v>.68)chargedVoice(v);break;
    case 'strikeBall':tone(211,55,.147,.38,'sine');rush(.127,.35,2082,284);chargedVoice(v);break;
    case 'net':rush(.208,.31,5270,527);rush(.158,.129,730,2513,.068);break;
    case 'iron':for(const h of [412,781,1612])tone(h,h*.932,.275,.073,'triangle');break;
    case 'board':tone(219,61,.182,.239,'triangle');rush(.064,.189,2457,356);break;
    case 'swish':rush(.271,.35,6403,611);crystal(1567,.077,.15,.161);break;
    case 'dunk':tone(133,37,.287,.417,'sine');rush(.31,.433,4807,505);break;
    case 'save':tone(147,62,.158,.249,'triangle');rush(.095,.228,3377,680);break;
    case 'stylePoint':crystal(988*1.122**v,.059,0,.257+v*.119);break;
    case 'score':for(let i=0;i<3;i++)crystal([659,831,1244][i],.091,i*.17-.17,.073*i);break;
    case 'pacifier':
      tone(517,251,.049,.036,'sine',0,-.083,baby);tone(713,381,.04,.019,'triangle',.046,.023,baby);break;
    case 'chip':tone(1160*r,781,.038,.057,'triangle');crystal(1520*r,.029,.08,.026);break;
    case 'deal':rush(.14,.125,5140,1360,0,(v||0)*.24);tone(311,96,.045,.086,'sine',.083);break;
    case 'casinoTick':tone(735*r,264,.025,.048,'triangle',0,v*.42);rush(.027,.056,2730,1350,0,v*.32);break;
    case 'crank':tone(177,70,.2,.11,'sawtooth');rush(.23,.18,1612,250);tone(155,57,.09,.148,'sine',.195);break;
    case 'roller':{
      const pan=(v-1)*.46, f=[392,494,587][v];
      tone(172,47,.124,.155,'sine',0,pan);rush(.058,.096,1810,414,0,pan);
      tone(f*.975,f,.151,.062,'triangle',.022,pan);tone(f*2,f*2,.112,.022,'sine',.032,pan);
      break;
    }
    case 'ratchet':tone(422*r,232,.028,.044,'triangle',0,v*.36);rush(.025,.045,1586,735,0,v*.36);break;
    case 'ribbon':tone(1130*r,617,.036,.034,'triangle',0,v);rush(.029,.032,3599,2290,0,v);break;
    case 'pocket':tone(657*r,233,.053,.08*v,'triangle',0,p);tone(893,650,.08,.048*v,'sine',.031,p);break;
    case 'unseal':rush(.14,.096,505,3144,0,0,fx,.033);tone(490,828,.146,.039,'sine',.052);break;
    case 'felt':rush(.49,.096,2322,541,0,-.21);tone(262,174,.316,.04,'triangle');break;
    case 'reveal':for(let i=0;i<3+v;i++)crystal([523,659,784,1047,1319,1568,2093][i],.058,(i%3-1)*.16,i*.081);break;
    case 'cupMark':
      tone(932,928,.166,.043,'sine',.44,.14);
      crystal(1397,.038,-.16,.565);break;
    case 'refillCup':
      rush(.394,.082,617,2137,0,-.17,fx,.079,'bandpass');
      for(let j=0;j<5;j++)tone(343+52*j,433+77*j,.062,.032,'sine',j*.062,.1);break;
    case 'casinoSip':tone(386,688,.19,.05,'sine');tone(711,388,.08,.045,'sine',.187);crystal(1244,.043,.15,.4);break;
    case 'gardenDoor':{
      const side=v?1:-1;
      tone(647,282,.059,.079,'triangle',0,-.17*side);
      rush(.385,.137,v?540:1570,v?1740:590,.022,-.16*side,fx,.078,'bandpass');
      rush(.338,.119,v?1400:2610,v?2770:798,.265,.19*side,fx,.05,'bandpass');
      for(let j=0;j<4;j++)tone(215+r*29,119,.04,.021,'sine',.169+j*.104,(j-1.5)*.123*side);
      break;
    }
    case 'gardenStop':
      tone(v?345:242,111,.106,.102,'triangle');rush(.051,.114,3051,715);
      if(v)tone(769,770,.104,.026,'sine',.042);
      else tone(434,210,.078,.073,'triangle',.061);break;
    case 'gardenLatch':
      tone(298*r,138,.08,.095,'triangle');rush(.052,.13,3450,841);tone(381,249,.05,.05,'sine',.04);break;
    case 'gazette':
      rush(.116,.055,2141,5787,.018,-.22,fx,.032,'bandpass');
      rush(.176,.079,6327,1963,.088,.172,fx,.062,'bandpass');break;
    case 'duck':
      tone(557,712,.083,.045,'triangle');tone(736,484,.121,.043,'triangle',.067);tone(1135,882,.111,.022,'sine',.032);break;
    case 'poolStroke':
      rush(.247,.043,2050,781,.013,.21*v,fx,.06,'bandpass');
      tone(257*r,486*r,.094,.021,'sine',.065,.22*v);tone(494*r,736*r,.056,.014,'sine',.136,-.17*v);break;
    case 'dial':
      rush(.022,.102,2084,491);
      tone(352*r,185,.052,.045,'triangle',0);
      rush(.184,.046,1289,3189,.012,0,fx,.033,'bandpass');
      tone(1204*r,777,.093,.017,'sine',.045);
      rush(.021,.071,2640,998,.161);break;
    case 'wallBell':
      rush(.049,.123,3150,1406);for(let i=0;i<3;i++)crystal([698,1046,1396][i],.091-i*.018,.19*i-.17,i*.038);break;
    case 'pcBoot':
      tone(185,332,.168,.061,'sine');[587,740,880,1174].forEach((v,i)=>crystal(v,.053,.08*i-.13,i*.079+.08));break;
    case 'pcDrive':
      for(let j=0;j<3;j++)rush(.019,.059,2178,951,j*.063);
      tone(792,580,.082,.041,'triangle',.171);break;
    case 'trade':
      tone(403,845,.122,.067,'triangle');crystal(1318,.052,.11,.129);break;
    case 'gardenSnip':
      rush(.055,.105,4150,1695);tone(819,423,.038,.034,'triangle',.019);rush(.067,.093,3390,1540,.168);break;
    case 'gardenTake':
      tone(433,599,.069,.094,'triangle');crystal(1278,.061,.16,.065);break;
    case 'gardenStream':
      rush(.315,.078,2554,1299,0,.112,fx,.066,'bandpass');
      for(let j=0;j<3;j++)tone(pick(412,654),pick(765,1103),.076,.023,'sine',.083*j,pick(-.17,.17));break;
    case 'gardenWater':
      rush(.342,.064,3260,895,.04,.12,fx,.052,'bandpass');
      for(let j=0;j<4;j++)tone(395*r+j*63,725*r+j*88,.068,.025,'sine',.091*j+pick(.039,.088),pick(-.16,.16));break;
    case 'gardenSow':
      rush(.174,.132,2920,412);tone(309,159,.072,.118,'triangle');
      tone(516,784,.103,.069,'sine',.11);crystal(1180,.059,.03,.18);break;
    case 'gardenInstall':
      for(let j=0;j<4;j++)crystal([587,784,988,1175][j],.072,j*.08-.128,j*.087);break;
    case 'gardenBloom':
      crystal(988,.059,-.12);crystal(1480,.053,.106,.084);crystal(1976,.037,.018,.205);break;
    case 'starRise':
      crystal(784,.044,-.12);crystal(1174,.032,.17,.286);crystal(1568,.026,-.07,.663);break;
    case 'starWing':
      rush(1.13,.061,1260,5290,0,-.31,fx,.48);crystal(1568,.044,.23,.17);
      crystal(1318,.026,-.23,.42);crystal(987,.041,.092,.73);break;
    case 'starMeet':
      rush(.14,.059,4250,1290);crystal(988,.059,-.17);crystal(1319,.041,0,.089);break;
    case 'lacPlume':
      for(let i=0;i<2;i++){
       const f=(i?303:374)*r,a=i?.246:0,b=(i?.044:.059)*v;
       tone(f,f*.66,.142,b,'triangle',a,p,amb,.034);
       tone(f*2.03,f*1.324,.099,b*.54,'triangle',a+.009,p,amb,.024);
       rush(.132,b*.673,1716,602,a+.017,p,amb,.021,'bandpass')
      }
      break;
    case 'lacRatelle':
      rush(.169,.071,v?1766:661,v?701:2246,0,p,fx,.044,'bandpass');
      tone(v?211:168,v?95:121,.084,.093,'triangle',v?.131:0,p);
      tone(1433*r,1077,.139,.028,'sine',v?.162:.041,p);break;
    case 'lacBulle':
      for(let i=0;i<3;i++){
       const f=(369+118*i)*r;
       tone(f,f*1.87,.065,.044*v,'sine',i*.123,p,fx,.008)
      }break;
    case 'lacChoix':
      // Un cran du sélecteur, suivi d’une bulle qui monte avec la gamme.
      rush(.041,.045,3560,1220,0,p,fx,.002,'bandpass');
      tone(320+v*63,514+v*87,.073,.052,'sine',.018,p);break;
    case 'lacEquipe':
      tone(180*r,115,.108,.073,'triangle',0,-.07);
      for(let j=0;j<3;j++)rush(.036,.054,5380,1520,.046+j*.043,.15,fx,.003,'bandpass');
      break;
    case 'lacAchat':
      tone(154,309,.208,.078,'sine',0);
      rush(.277,.093,870,4900,.02,0,fx,.068);
      for(let j=0;j<5;j++){
       tone(320+107*j,649+j*146,.076,.056,'triangle',.079+j*.048,(j-2)*.24);
       rush(.041,.056,4858,2154,.068+j*.049,.08,fx,.003,'bandpass')
      }
      crystal(1170+v*80,.08,.2,.39);break;
    case 'lacCourant':
      rush(1.97,.085*v,1514*r,723,0,p,amb,.622);
      rush(1.54,.064*v,4410,1614,.178,p,amb,.487,'bandpass');break;
    case 'lacChat':
      tone(459*r,677,.157,.058,'triangle',0,p,amb,.036);
      tone(661*r,368,.446,.057,'triangle',.11,p,amb,.042);
      rush(.255,.041,1566,325,.173,p,amb,.041,'bandpass');break;
    case 'lacBois':
      rush(.341,.034,818*r,312,.017,p,amb,.039);
      tone(147*r,85,.33,.041,'triangle',.053,p,amb,.074);
      rush(.215,.028,3042,686,.33,p,amb,.064,'bandpass');break;
    case 'lacBravo':
      rush(.116,.134*v,2295*r,724,0,p,fx,.004);
      rush(.097,.114*v,2617,4673,.011,p,fx,.002,'bandpass');
      tone(287*r,131,.076,.067*v,'triangle',.003,p);break;
    case 'reelWind':
      for(let i=0;i<5;i++)rush(.053,.047,3600,1370,.044*i,.06,fx,.004,'bandpass');break;
    case 'reelOut':
      rush(.263,.074,3670,492,.021,.12);tone(529,137,.174,.061,'triangle');
      for(let i=0;i<8;i++)rush(.026,.036,6077,2931,.056+i*.033,.057,fx,.003,'bandpass');
      break;
    case 'reelIn':
      for(let i=0;i<11;i++)tone(453+i*59,222+i*35,.039,.037,'triangle',i*.018,0);
      rush(.191,.054,620,3687);break;
    case 'reelSplash':
      rush(.258,.097,5500,347);tone(179,298,.138,.087,'sine',.02);
      tone(568,831,.083,.061,'sine',.086);rush(.167,.041,1031,2788,.119,.16);break;
    case 'reelTick':
      tone(711,886,.083,.054,'sine');tone(496,666,.095,.044,'sine',.204);break;
    case 'reelBite':
      rush(.213,.14,5202,383);tone(212,473,.143,.189,'sine');
      tone(921,1521,.131,.126,'triangle',.079);tone(1389,1812,.084,.093,'sine',.185);break;
    case 'fishPrize':{
      rush(.283,.091,438,3928,0,0,fx,.147);
      tone(248,510,.182,.098,'triangle',.077);
      crystal(741+v*87,.073,-.16,.205);
      if(v>=2){tone(1537,1501,.418,.061,'sine',.312,.18);rush(.371,.047,2317,6175,.173,.1)}
      if(v===4){crystal(2199,.054,.21,.458);tone(545,1944,.401,.038,'sine',.291)}
      break
    }
    case 'achievement':{
      // Déclic du fermoir, puis tintement de la médaille sur le canal des bruitages.
      const rare=v>=4;
      rush(.07,.058,2430,788,0,.24);
      tone(187,79,.128,.145,'triangle',0,.19);
      tone(561,1095,.083,.061,'sine',.032,.22);
      crystal(1173,.091,.25,.076);tone(1759,1748,.35,.052,'sine',.12,.32);
      if(rare){rush(.29,.051,920,5864,.033,.08,fx,.17);crystal(2346,.037,.39,.189)}
      break
    }
    case 'starCheck':{
      const f=[660,784,880,988,1175][v];
      tone(275,192,.074,.042,'triangle');crystal(f,.048,-.07);crystal(f*1.49,.035,.086,.084);break
    }
    case 'starSigns':
      crystal(1047,.036,-.32);crystal(1568,.042,.32,.15);break;
    case 'starLaunch':
      tone(334,875,.41,.035,'sine');rush(.74,.086,540,5400,.65,.08,fx,.37);
      tone(418,1860,.672,.036,'sine',.873,.056,fx,.33);break;
    case 'starWish':
      crystal(1568,.066,.24);crystal(2093,.032,-.13,.123);crystal(1047,.041,0,.311);break;
    case 'dailyBell':
      crystal(784,.052,-.15);crystal(1047,.061,.14,.116);crystal(1318,.038,0,.224);break;
    case 'carnet':
      rush(.093,.071,3200,1520);rush(.13,.049,3722,2480,.08);tone(460,340,.086,.036,'triangle',.12);break;
    case 'missionDone':
      rush(.089,.078,2450,615);tone(255,83,.085,.089,'triangle');
      for(const [j,hz] of (v?[587,740,880,1175,1480]:[659,880,1318]).entries())crystal(hz,.058,.12*sin(j*4),.072+j*.089);
      break;
    case 'toile':
      rush(.38,.141,v?3560:765,v?711:3500);tone(v?297:145,v?110:322,.271,.036,'sawtooth',.021);
      for(let j=0;j<7;j++)rush(.044,.045,2890,1781,.038*j);
      break;
    case 'braise':
      tone(388,270,.091,.065*v,'triangle');rush(.427,.151*v,6300,2410,.023);
      rush(.385,.061*v,4710,1360,.123);break;
    case 'tison':
      rush(.049,.072*v,3720,773);tone(672*r,246,.029,.052*v,'triangle');
      rush(.36,.038*v,885,349,.025);break;
    case 'gardenReady':
      crystal(1175,.049,-.13);crystal(1568,.045,.085,.117);break;
    case 'gardenPick':
      tone(302*r,626,.092,.121,'triangle');tone(587*r,906,.086,.073,'sine',.068);break;
    case 'gardenFrost':
      for(let j=0;j<4;j++)crystal(1568*(1.12246**j),.051,j%2?.175:-.175,.093*j);break;
    case 'mandrake':
      tone(471,892,.111,.072,'triangle');tone(917,421,.213,.049,'triangle',.114);
      rush(.231,.053,2150,1020,.04);break;
    case 'door':
      tone(169,89,.094,.17,'triangle');rush(.248,.122,1400,308);
      crystal(1175,.084,-.18,.075);crystal(1568,.061,.14,.171);break;
    case 'bankStep':tone(514,1028,.077,.089,'sine');tone(1028,542,.078,.035,'triangle',.065);break;
    case 'bankStamp':
      rush(.049,.113,3200,371);tone(126,65,.108,.13,'triangle');
      for(let j=0;j<4;j++)rush(.035,.05,2744,1120,.1+j*.029);
      tone(1527,1612,.121,.043,'sine',.242);break;
    case 'bankWindow':
      rush(.113,.071,512,2510);tone(277,434,.098,.061,'sine');
      tone(738,618,.083,.045,'triangle',.084);tone(915,915,.121,.041,'sine',.147);break;
    case 'coinTick':{
      const f=1210*1.05946**(v%9);
      tone(f,f*1.06,.062,.032,'sine');tone(f*1.51,f*1.5,.039,.016,'triangle');break}
    case 'coin':{
      // Clink on ceramic, the coin drops, then settles among the others.
      tone(1848*r,1718,.056,.075,'sine');tone(2758,2463,.082,.046,'triangle',.014);
      tone(614,298,.133,.154,'sine',.055);tone(903,856,.138,.059,'sine',.06,-.08);
      [0,.053,.092,.116].forEach((at,j)=>{
        const pitch=[2135,1591,1913,1746][j]*r;
        rush(.027,.064/(1+j*.68),5200,1740,.131+at,j%2?.13:-.13);
        tone(pitch,pitch*.97,.093,.083/(1+j*.75),'sine',.122+at,.1-j*.064);
      });crystal(1568,.058,.081,.224);break}
    case 'curtainDown':rush(.24,.145,3375,788,0,-.17);tone(322,159,.091,.071,'triangle',.17);break;
    case 'curtainUp':rush(.253,.137,917,3959,0,.139);tone(627,890,.066,.049,'sine',.08);break;
    case 'equip':
      rush(.102,.133,2211,688,.019);tone(439,574,.073,.077,'triangle',.078);
      tone(1181,1319,.105,.065,'sine',.129);crystal(1568,.049,.119,.205);break;
    case 'favorite':crystal(987,.069,-.1);crystal(1479,.063,.1,.049);break;
    case 'fabric':rush(.14,.141,2619,711,.01,-.16);tone(415,626,.072,.054,'sine',.043,.11);break;
    case 'purchase':{
      tone(151,76,.073,.158,'triangle');rush(.068,.131,3783,697,.033);
      tone(2220,2116,.123,.054,'sine',.095);tone(1752,1481,.069,.043,'triangle',.134);
      rush(.13,.129,2435,901);tone(521,614,.071,.11,'triangle');
      const bells=v>=4?[659,988,1318,1568,1976,2637]:[784,988,1319];
      bells.forEach((f,j)=>crystal(f,.105-j*.01,(j%2?.13:-.13),.04+j*.067));break}
    case 'spring':{
      const k=v?1.13:1;
      tone(156,806*k,.208,.27,'triangle',0,0,fx,.018);
      tone(558*k,1131*k,.149,.124,'sine',.041);
      rush(.12,.143,1585,496);crystal(1047*k,.084,0,.108);break}
    case 'parcelUp':tone(656,1046,.082,.103,'triangle');break;
    case 'wheelStart':
      tone(218,65,.19,.42,'triangle',0,0,fx,.003);
      tone(183,837,.39,.2,'triangle',.015,-.17,fx,.075);
      rush(.65,.39,560,4300,0,-.3,fx,.12,'bandpass');
      rush(.47,.35,930,3900,.12,.43,fx,.09);crystal(1175,.119,.2,.17);break;
    case 'wheelPeg':
      tone((1610+v*410)*r,525,.036,.105+(1-v)*.077,'triangle',0,.12,fx,.0012);
      rush(.037,.193,5330,1270,0,-.09,fx,.0015,'bandpass');break;
    case 'wheelTick':
      tone((734+225*v)*r,235,.084,.257+(1-v)*.107,'triangle',0,0,fx,.0016);
      tone(1543*r,863,.046,.128,'sine',.003,-.12,fx,.002);
      rush(.069,.247,4902,590,0,.14,fx,.0018,'bandpass');break;
    case 'wheelStop':
      tone(285,74,.218,.44,'triangle',0,0,fx,.002);rush(.14,.37,2350,416);
      tone(722,387,.11,.21,'triangle',.054);crystal(1175,.139,0,.1);break;
    case 'wheelWin':
      for(let j=0;j<4;j++)crystal([659,831,988,1318][j],.159,j%2?.28:-.28,j*.081);
      crystal(1976,.092,.39,.32);crystal(2637,.065,-.34,.4);
      tone(211,82,.31,.25,'sine');rush(.5,.31,3160,654,0,-.35,fx,.03);
      rush(.39,.21,2672,815,.065,.51,fx,.04);break;
    case 'portoOpen':crystal(699,.095,-.08);crystal(1047,.066,.12,.064);break;
    case 'portoChoice':tone(518,685,.121,.11,'sine');tone(783,885,.15,.077,'triangle',.053);break;
    case 'portoStep':{
      const k=max(.03,1-v.d/12);
      rush(.16,.18*k,1560,346,0,v.pan);tone(132*r,55,.135,.119*k,'sine',0,v.pan);
      if(random()<.36)crystal(1307*r,.029*k,v.pan,.04);break}
    case 'sellerYawn':tone(173,286,.383,.059,'triangle',.077,0,baby,.133);tone(279,157,.543,.049,'sine',.437,0,baby,.053);break;
    case 'sneeze':rush(.26,.26,4105,870);tone(346,151,.21,.23,'triangle',0,0,baby);break;
    case 'portoHurt':{
      const grunt=ac.createBufferSource();grunt.buffer=syllable(v?3:0,false,true);
      grunt.playbackRate.value=pick(.925,1.08)*(v?.84:1.26);grunt.connect(bus(baby,.7));grunt.start(now+.018);
      if(v){tone(163,64,.55,.204,'triangle',.13,0,baby,.08);crystal(1160,.049,-.27,.048)}
      tone(128,63,.137,.26,'sine');rush(.14,.164,1289,256);break}
    case 'foot':
      if(now-lastFoot<.077)break;lastFoot=now;
      {
        const shoe=Number(p.shoes?.slice(1)),pan=v?.14:-.14;
        const force=min(1.11,.38+p.speed*.075);
        impact(shoe===21?'wood':surface(p),force*(shoe<=3?.44:.91),pan);
        if(shoe===1)tone(189*r,73,.058,.068,'sine',.009,pan);
        if([4,5,6].includes(shoe))rush(.053,.108,4928,1538,.056,pan);
        if(shoe===15)tone(v?651:537,372,.088,.045,'triangle',.014,pan);
        if(shoe===20||shoe===28)crystal(v?2047:1836,.026,pan,.013);
        if(shoe===21)tone(398*r,234,.079,.077,'triangle',.022,pan);
        if(shoe===22||shoe===26)rush(.12,.063,3150,2037,.015,pan);
        if(shoe===25)tone(228,486,.091,.064,'sine',0,pan);
        if(shoe===35)crystal(1344*r,.022,pan,.021);
      }break;
    case 'jump':{
      babble(v==='triple'?'giggle':'jump',v==='triple'?.94:.33);
      const tones={saut:238,'enchaîné':302,triple:374,retournement:275,longueur:202,'chargé':176,double:390,mur:288,rebond:191};
      let f=(tones[v]||261)*r, big=['chargé','rebond','triple'].includes(v);
      rush(.214,.202,1303,3468);tone(f,f*(big?4.1:2.17),big?.29:.191,.128,'triangle');
      if(['double','triple','mur','retournement'].includes(v)){
        rush(.221,.14,2190,486,.058,v==='mur'?-.2:.2,fx,.043,'bandpass');
        tone(f*1.6,f*2.98,.11,.056,'sine',.073);
      }
      if(v==='mur')impact(surface(p),.76,.18);
      if(v==='longueur')rush(.32,.23,2665,410);break}
    case 'land':if(p.mask==='V13'&&v>.25){tone(618,891,.066,.094,'square');tone(906,512,.09,.083,'triangle',.052)}
      impact(surface(p),.35+v,0);if(v>.87)rush(.33,.18*v,1368,269,.047);break;
    case 'dash':if(p.shoes==='P30')tone(117,669,.21,.091,'triangle');rush(.33,.43,3710,295,0,-.18);rush(.28,.25,2245,780,.049,.18,fx,.021,'bandpass');tone(221,69,.187,.142,'triangle');break;
    case 'charge':tone(392,95,.235,.124,'triangle');rush(.175,.22,719,3403,0,0,fx,.044);break;
    case 'slam':rush(.61,.78,2307,113);tone(142,31,.49,.59,'triangle');tone(75,38,.51,.19,'sine',.046);for(let n=0;n<6;n++)rush(.137,.184,3141,690,.059+n*.027,pick(-.9,.9));break;
    case 'hit':{
       const side=v%2?.48:-.48;
       if(p.strikeAir)rush(.244,.246,3400,266,.01,-side);
       tension(0);
       if(p.power>.13){
         tone(168,42,.35,.37*p.power,'triangle');rush(.46,.51*p.power,3894,168,.014);
         chargedVoice(p.power);
       }
       rush(.187,.33,(v===3?3404:2470)*r,448,0,side,fx,.018,'bandpass');
       tone([208,178,236,147][v]*r,72,.136,.11,'triangle',.01,side);break}
    case 'miaou':
       tone(472,816,.134,.061,'triangle',0,.08,fx,.042);tone(814,476,.247,.067,'triangle',.109,.08,fx,.037);
       tone(1663,964,.242,.029,'sine',.102,.08,fx,.047);rush(.293,.043,2052,669,.071,.04,fx,.059,'bandpass');break;
    case 'lens':tone(463,787,.126,.069,'sine');tone(849,857,.099,.085,'triangle',.076);break;
    case 'timer':tone(1208,1208,.084,.093,'sine');break;
    case 'shutter':
       rush(.035,.217,4588,1440,0,-.17);tone(241,86,.049,.107,'triangle');
       rush(.069,.193,3415,996,.092,.146);tone(375,87,.047,.124,'triangle',.093);
       rush(.186,.064,580,1055,.196,0,fx,.038,'bandpass');break;
    case 'pack':
       rush(.098,.154,876,1900);rush(.13,.135,680,2083,.114);
       tone(249,125,.097,.083,'triangle',.052);break;
    case 'fling':
       rush(.187,.141+v*.056,2900,530,0,.24,fx,.014,'bandpass');
       tone(609,284,.127,.067,'sine',0,.17);break;
    case 'splat':
       rush(.21,.332*v.gain,3190,708,0,v.pan);tone(166,69,.136,.142*v.gain,'triangle',.019,v.pan);break;
    case 'twinkle':
       crystal(v,.112,0,.05);crystal(v*1.5,.072,.16,.135);break;
    case 'visitor':
       [523,784,1046,1318,1568].forEach((note,i)=>crystal(note,.128,0,.21+i*.089));break;
    case 'bench':
       rush(.145,.076,1041,314);tone(215,138,.128,.071,'triangle',.29);
       crystal(1148,.052,.04,.529);break;
    case 'cocoaRefill':
       rush(.718,.066,870,2630,.15,.105,fx,.13,'bandpass');
       for(let j=0;j<5;j++)tone(462+91*j,694+131*j,.112,.043,'sine',.119+j*.132);
       crystal(1175,.035,.057,.96);break;
    case 'cocoa':
       tone(1366,1380,.145,.041,'sine',.04,-.125);rush(.29,.06,1108,2323,.416,0,fx,.08,'bandpass');
       tone(377,197,.105,.068,'sine',.674);tone(212,264,.093,.044,'sine',.751);
       rush(.42,.046,1898,467,1.14,0,fx,.093);break;
    case 'hello':babble('giggle');rush(.13,.05,885,3244,0,.16);break;
    case 'robin':{
       const amp=.074*v.level,hz=2150*v.pitch;
       tone(hz*.73,hz,.103,amp,'sine',0,v.pan,amb,.016);
       tone(hz*1.08,hz*.895,.117,amp*.82,'sine',.119,v.pan,amb,.013);
       for(let j=0;j<4;j++)rush(.122,amp*1.42,1530,4530,j*.088,v.pan,amb,.025,'bandpass');
       break;
    }
    case 'giftBell':
       crystal(v,.124,.082,.021);
       tone(v*2,v*2.003,.588,.043,'sine',.085,-.04,fx,.009);break;
    case 'contact':{
      const k=.74+.48*(p.power||0);
      if(v==='metal'){
       tone(282*r,119,.087,.097*k,'triangle');tone(896*r,618,.151,.03*k,'sine',.009);
       rush(.08,.106*k,4500,865,0,0,fx,.006,'bandpass')
      }else if(v==='glass'){
       crystal(1680*r,.041*k,.14);rush(.103,.058,3760,892)
      }else{
       impact(v,k,0);
       if(v==='fir'||v==='snow')rush(.55,.149*k,3826,648,.081,0,fx,.123);
       if(v==='fir')crystal(pick(1290,1670),.04*k,.22,.123);
       if(v==='wood'||v==='bench'||v==='house'||v==='sign'){
        tone(347*r,180,.085,.054*k,'triangle',.026);rush(.091,.077*k,1350,300,.053,.092)
       }
       if(v==='stone')for(let j=1;j<=3;j++)tone(470*r/j,189,.036,.034*k,'triangle',.074+j*.052,j*.11)
      }
      break;
    }
    case 'paw':rush(.177,.19*v,2014,420,0,p,amb);tone(213,81,.084,.085*v,'sine',0,p,amb);break;
    case 'purr':{
      // Deux souffles graves, synthétisés une seule fois.
      if(!purr){
       purr=ac.createBuffer(1,20200,16000);
       const samples=purr.getChannelData(0);
       for(let j=0;j<samples.length;j++){
        const s=j/16000,b=2*PI*s,beat=b*25.55+.58*sin(b*1.73);
        const envelope=(.28+.72*sin(b*.81)**2)*min(1,s*11,(samples.length-j)/2240);
        samples[j]=envelope*(.62*sin(beat*4)+.24*sin(beat*7)+.09*(random()-.5))*(.61+.39*cos(beat))
       }
      }
      const node=ac.createBufferSource(),stereo=ac.createStereoPanner?.();
      if(stereo){stereo.pan.value=lim(p,-1,1);stereo.connect(amb)}
      node.buffer=purr;node.connect(bus(stereo||amb,.106*v));node.start();
      crystal(1236,.023*v,p,.195,amb);
      break;
    }
    case 'mew':
      for(let i=1;i<=3;i++){
       const w=[0,.087,.033,.014][i]*v;
       tone(i*458*r,i*728*r,.164,w,'sine',0,p,amb,.057);
       tone(i*727*r,i*466*r,.273,w,'sine',.102,p,amb,.034)
      }
      break;
    case 'miniWhistle':
      for(const [delay,length] of [[0,.205],[.307,.38]]){
       tone(724,787,length,.051*v,'sine',delay,p,amb,.037);
       tone(937,1049,length,.023*v,'sine',delay,p,amb,.053);
       rush(length,.036*v,3611,1510,delay,p,amb,.026,'bandpass')
      }
      break;
    case 'miniRail':
      tone(256*r,91,.053,.022*v,'triangle',0,p,amb);
      tone(392*r,125,.038,.015*v,'triangle',.072,p,amb);
      rush(.148,.041*v,1880,352,.022,p,amb,.028);break;
    case 'lantern':
      crystal(v.hz,.072*v.gain,v.pan,.034);
      tone(v.hz*1.495,v.hz*1.5,.52,.034*v.gain,'sine',.073,v.pan);
      rush(.345,.117*v.gain,3448,372,.146,v.pan,fx,.13);break;
    case 'hat':
      tone(261,480,.106,.043*v,'triangle',.047,p);tone(525,303,.137,.039*v,'sine',.137,p);break;
    case 'tap':tone(430,690,.098,.12,'triangle');rush(.055,.105,2620,1100);break;
    case 'back':tone(468,237,.091,.092,'triangle');break;
    case 'ui':if(now>lastUi+.112){tone(618,482,.056,.046,'triangle');lastUi=now}break;
    case 'view':rush(.155,.124,1728,429);tone(236,120,.075,.082,'triangle');break;
   }
 }
 let hearthAt=0,birdAt=0;
 function gardenAmbience(p,t,yaw){
   // Feu à gauche du salon, mésanges derrière les massifs. Le volume suit la distance.
   if(p.z> -5.2&&t>hearthAt){
     hearthAt=t+pick(.368,1.45);
     const dx=-7.566-p.x,dz=-1.342-p.z;
     const near=max(0,1-Math.hypot(dx,dz)*.107);
     if(near>.015){
       const pan=Math.max(-.84,min(.84,(dx*cos(yaw)+dz*sin(yaw))*.17));
       rush(.132,.043*near,1783,331,0,pan,amb,.007,'bandpass');
       tone(173,78,.061,.035*near,'triangle',.019,pan,amb);
       rush(.041,.045*near,3832,1220,.111,pan,amb);
     }
   }else if(p.z< -5.2&&t>birdAt){
     birdAt=t+pick(10,21);
     const pan=pick(-.62,.62),pitch=pick(.836,1.11);
     for(const [a,b,at] of [[1762,2427,0],[2637,1905,.132],[2112,2527,.283]]){
       tone(a*pitch,b*pitch,.083,.012,'sine',at,pan,amb,.027);
     }
   }
 }
 function update(p,paused,yaw,isFirst,title=false){
   if(!ac||!awake||config.mute)return;
   const t=ac.currentTime;if(t-tickAt<.025)return;tickAt=t;
   musicBox(t,title);
   tension(paused||title?0:p.sportPower||p.windup||0);
   const gain=(g,a,dt=.08)=>g.gain.setTargetAtTime(a,t,dt);
   const speed=p.speed,swish=min(speed,20),r=hypot(p.x,p.z);
   gain(air,p.greenhouse&&p.z< -5.2?.026:p.indoor?.006:paused?.023:.045+.009*sin(t*.71)+.011*sin(t*.29)+max(0,p.y)*.0027,.36);
   airFilter.frequency.setTargetAtTime(353+sin(t*.54)*72+swish*13,t,.24);
   gain(cloth,paused?0:swish*.004+max(0,-p.vy-5)*.0034,.067);
   gain(snow,p.indoor||paused?0:p.slide?.061+swish*.009:p.wallSlide?.059:0,.055);
   if(paused)return;
   const from=(x,z)=>{let a=x-p.x,b=z-p.z;return lim((a*cos(yaw)+b*sin(yaw))/max(1,hypot(a,b)),-1,1)};
   if(!paused&&p.greenhouse)gardenAmbience(p,t,yaw);
   if(!p.indoor&&t>nextGust){nextGust=t+pick(5,11);rush(2.22,.065,560,245,0,pick(-.85,.85),amb,.58)}
   if(!p.indoor&&t>nextOwl){
      nextOwl=t+pick(19,41);const pan=from(-25,-20),f=pick(385,495);
      tone(f,f*.88,.415,.039,'sine',0,pan,amb,.088);tone(f*.86,f*.77,.55,.033,'sine',.39,pan,amb,.102);
   }
   if(!p.indoor&&t>nextBranch){
     nextBranch=t+pick(3.2,7.4);
     if(r<17){const v=clampNear(1-r/24);crystal(pick(940,1444),.088*v,from(0,0),0,amb)}
     else{rush(.656,.078,3132,633,0,pick(-1,1),amb,.08,'bandpass')}
   }
   if(!p.indoor&&t>nextCabin){
    nextCabin=t+pick(.94,2.4);
    if(r>25){
       const pan=from(p.x*1.5,p.z*1.5);
       rush(.09,.073,2328,524,0,pan,amb);rush(.054,.057,3300,427,.09,pan,amb);
       if(random()<.18)tone(267,224,.339,.035,'triangle',0,pan,amb,.091);
    }
   }
   if((p.low>.5)!==oldLow){oldLow=p.low>.5;if(oldLow)babble('crouch',.28);rush(.163,.132,oldLow?1940:760,oldLow?670:1800)}
   if(p.wallSlide!==oldWall){oldWall=p.wallSlide;if(oldWall)rush(.185,.146,2285,388)}
   if(p.slide!==oldSlide){oldSlide=p.slide;if(oldSlide)rush(.27,.21,2674,649)}
   if(oldCD>0&&p.dashCD===0)tone(852,1124,.079,.049,'triangle');
   const ready=p.lowTime>=.5&&p.speed<3.1&&p.grounded;
   if(ready&&!fullCharge){babble('charge',.81);rush(.12,.13,480,2190);tone(485,928,.107,.079,'triangle',.022)}
   fullCharge=ready;
   if(p.windup>=.98&&!woundUp){woundUp=true;crystal(1318,.086,0);rush(.17,.11,572,2637)}
   if(!(p.windup>.4))woundUp=false;
   if(!isFirst&&!p.indoor&&oldIdle<5.68&&p.idle>=5.68){
      crystal(1318,.039,-.04,0,amb);crystal(1976,.027,.093,.162,amb);
   }
   if(oldIdle<19&&p.idle>=19)babble('sleep');
   if(oldIdle<8.5&&p.idle>=8.5)babble('yawn',.72);
   if(oldIdle<8.5&&p.idle>=8.5){rush(.89,.112,960,687,0,0,fx,.237);tone(288,181,.83,.052,'sine',0,0,fx,.219)}
   if(oldIdle<12&&p.idle>=12)impact('snow',.67,0);
   if(p.idle>19&&Math.floor(p.idle/3)!==Math.floor(oldIdle/3))rush(.87,.094,698,293,0,0,fx,.27);
   if(isFirst!==lastView){lastView=isFirst;event('view')}
   oldIdle=p.idle;oldCD=p.dashCD;
 }
 function clampNear(x){return lim(x,.12,.95)}
 return {start,volume,letter,wheelMotion,fx:event,tick:update,get score(){return score},suspend:()=>{if(ac){tension(0);wheelMotion(0);ac.suspend().catch(()=>{})}}};
}
function SnowFX(T,scene,camera){
 const {sin,cos,random,PI,max,min,abs}=Math, {ground}=SnowMotion;
 const dummy=new T.Object3D(),tint=new T.Color(),count=430;
 const bits=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({vertexColors:false}),count);
 bits.frustumCulled=false;bits.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(bits);
 const items=[];
 function bit(x,y,z,vx,vy,vz,size,time,col,fall=11,stretch=1,dir=0,thirdOnly=false){
   if(items.length>=count)items.shift();
   items.push({x,y,z,vx,vy,vz,s:size,life:time,t:time,col,fall,stretch,dir,thirdOnly,rot:random()*PI});
 }
 function spray(x,y,z,n,power=1,hot=false){
   const court=!hot&&AmberPark.surface(x,z);
   // Quelques brins sur la pelouse, un voile court sur le parquet.
   if(court){
     const grass=court==='foot',amount=Math.ceil(n*(grass?.48:.26));
     for(let j=0;j<amount;j++){
       const a=random()*2*PI,s=sin(a),c=cos(a),v=(.5+random()*1.9)*power;
       const tint=grass?(j%2?0x90ba5b:0x538957):(j%2?0xeed6aa:0xfff1d6);
       bit(x+s*.205,y+.055,z+c*.205,s*v,(grass?.85+random()*1.82:.42+random()*.61)*power,c*v,
         (grass?.031:.021)*power,.13+random()*(grass?.2:.095),tint,grass?10:6,grass?2.16:1.75,a);
     }
     return;
   }
   for(let j=0;j<n;j++){
     let a=random()*2*PI,v=(.57+random()*2.9)*power;
     bit(x+sin(a)*.24,y+.09,z+cos(a)*.24,sin(a)*v,(1+random()*3.24)*power,cos(a)*v,(.048+random()*.101)*power,.23+random()*.36,
       hot&&j%3===0?0xffdb72:j%3===0?0xc1dbff:0xfffaff,13);
   }
 }
 const tracks=AmberTracks(T,scene),mist=AmberMist(T,scene);
 let timer=0,breath=0,chargeSpark=0;
 function clear(){items.length=0;timer=breath=chargeSpark=0;bits.count=0;tracks.clear();mist.clear()}
 // Balayer la portée du coup, puis ramener les éclats sur la face touchée.
 // Le quadrillage et les normales sont les mêmes que pour les déplacements.
 function contact(p,w,reach,level,X,Z){
   const radius=.232+.117*p.power,distance=reach+.43+.39*p.power-radius;
   const steps=Math.ceil(distance/.15),low=p.y+max(.17,level-.32),high=p.y+level+.34;
   for(let j=0;j<=steps;j++){
     const d=distance*j/steps,sx=p.x+d*X,sz=p.z+d*Z;
     let front=null,nearest=null;
     for(const o of w.near(sx,sz)){
       if(o.top<low||o.bottom>high||o===p.object)continue;
       const m=w.intersect(o,sx,sz,radius,low,high);
       if(!m||m.top<low||m.bottom>high||X*m.nx+Z*m.nz>-.06)continue;
       if(!nearest||m.depth>nearest.depth){front=o;nearest=m}
     }
     if(front){
       const {nx,nz,top,depth}=nearest,offset=depth-radius+.024;
       const y=min(top-.028,max((nearest.bottom??front.bottom)+.037,p.y+level));
       return {o:front,x:sx+nx*offset,y,z:sz+nz*offset,nx,nz}
     }
   }
 }
 const metalParts=new Set(['beam','goalFrame','rim','post']);
 const finish=o=>o.surfaceFX||(metalParts.has(o.kind)?'metal':o.kind==='snowman'?'snow':o.kind==='net'?'cloth':o.kind);
 const chips={
   cloth:[0xffefd6,0xb7e6fb,0xfffcf6,0xacc7de],
   wood:[0xcf7847,0xf5c584,0xffe3af,0x985139],
   fir:[0x489577,0xfdfaff,0xbce0ff,0xa9d890],
   metal:[0xffffcb,0xffcd69,0xff9750,0xfffbea],
   stone:[0xb6b8c5,0xf0f0ff,0x998fa7,0xd1cbda],
   snow:[0xfffffb,0xd8eaff,0xb6d6ff,0xfff2fb],
   gift:[0xe94552,0xffe478,0xff8e89,0x5ed4bb],
   glass:[0xcffff9,0xa3e3ed,0xfff0cc,0xfff8ff]
 };
 function fragments({o,x,y,z,nx,nz},power){
   const kind=finish(o);
   const palette=chips[kind]||chips.wood,metal=palette===chips.metal;
   const n=(metal?7:10)+Math.round(11*power),strength=.78+power*.69;
   for(let j=0;j<n;j++){
     const lean=(random()-.5)*3.56,back=.34+random()*.91;
     const vx=(nx*back+nz*lean)*strength,vz=(nz*back-nx*lean)*strength;
     const vy=(.32+random()*2.38)*strength, life=(metal?.15:.27)+random()*.24;
     bit(x+nz*lean*.052,y+(random()-.44)*.17,z-nx*lean*.052,vx,vy,vz,
      (metal?.023:.033)+random()*.029,life,palette[j%4],metal?6:11,metal?3.9:1+random()*1.64,Math.atan2(vx,vz),j%3===2);
   }
   if(kind==='fir'||kind==='snow'){
     const fir=kind==='fir';
     for(let j=0;j<(fir?18:8);j++){
       const a=j*2.4,r=random()*(fir?1:.52);
       bit(x+sin(a)*r,y+(fir?1.27+random()*1.34:.34),z+cos(a)*r,sin(a)*.5,.57,cos(a)*.5,
        .043+random()*.074,fir?.95:.5,j%2?0xfffffe:0xd9eaff,8.36);
     }
   }
 }
 function event(k,v,p,w){
   const {x,y,z,face:a}=p,X=sin(a),Z=cos(a);
   if(k==='spring'){
     for(let j=0;j<20;j++){
       const a=j*PI*.1;
       bit(x+sin(a)*.225,y,z+cos(a)*.225,sin(a)*2.5,j%2?.72:1.55,cos(a)*2.5,j%2?.053:.084,.36,j%3?0xffdc58:0xfff8cf,6,1.92,a);
     }
   }
   if(k==='frost')mist.exhale(x+X*.71,y+1.66-.22*p.sitting,z+Z*.71,a,v?2.45:1.04);
   if(k==='portoHit'){
     spray(x,y,z,v?18:8,v?.87:.56,true);
     for(let j=0;j<(v?11:6);j++){
       const th=2*PI*j/(v?11:6),vx=cos(th)*2.65,vz=sin(th)*2.65;
       bit(x,y+.13,z,vx,1.37+random()*1.7,vz,.061,.285,j%2?0xffac48:0xfff5ab,5,3.8,th+PI/2);
     }
   }
   if(k==='purchase'){
     const n=v>=4?44:15;
     for(let j=0;j<n;j++){
       const a=j*2.399,up=.35+random();
       bit(x+sin(a)*.32,y+up,z+cos(a)*.32,sin(a)*1.44,1.43+random()*1.61,cos(a)*1.44,.034+random()*.053,.694+random()*.26,
         v>=4&&j%3===0?0xff7c51:j%2?0xffdf5c:0xfff6df,4.52,1.58,a);
     }
   }
   if(k==='foot'){
     if(p.indoor||p.object||AmberPark.surface(x,z))return;
     let side=v?1:-1,xx=x+side*.195*Z,zz=z-side*.195*X;
     const yy=ground(xx,zz);
     tracks.step(p,xx,zz,a+side*.095,side);
     if(p.shoes==='P29')for(let j=0;j<4;j++)bit(xx+.108*sin(j*1.57),yy+.036,zz+.108*cos(j*1.57),0,.28,0,.033,.396,0xbde5ff,.79,1,a);
     spray(xx,yy,zz,5,.73);
   }
   if(!p.indoor&&(k==='land'||k==='slam')&&!p.object&&!AmberPark.surface(x,z)){
     for(const side of [-1,1])tracks.step(p,x+side*Z*.195,z-side*X*.195,a+side*.09,side);
   }
   if(!p.indoor&&k==='land')spray(x,p.ground,z,Math.round(v*20+5),.64+v*.49);
   if(k==='slam'||k==='jump'){
     let b=k==='slam',air=v==='double'||v==='mur';
     if(!p.indoor)spray(x,y,z,b?64:16,b?1.95:1.04,air);
     if(air||b||v==='triple'||v==='rebond')for(let j=0;j<40;j++){
       let a=j*PI/20,u=sin(a),v=cos(a),k=b?10:4;
       bit(x+u*.36,y+.119,z+v*.36,u*k,.5,v*k,.089,b?.39:.23,j%3?0xfff7f8:0xffdc86,1.2,2.4,a+PI/2);
     }
   }
   if(!p.indoor&&k==='dash')spray(x,y+.3,z,14,.91);
   if(k==='hit'){
     const reach=.91+.53*p.power+(p.strikeAir?.18:0),level=p.strikeAir?.55:.89;
     const touch=contact(p,w,reach,level,X,Z);
     const length=touch?min(reach,Math.hypot(touch.x-x,touch.z-z)):reach;
     for(let j=0;j<10;j++){
      const b=a+(j/9-.42)*(v%2?-1:1)*1.8;
      bit(x+length*sin(b),y+level-.11+.26*j/10,z+length*cos(b),.47*X,.6,.47*Z,.044+.035*p.power,.154+.08*p.power,p.strikeAir?0xff9273:.8>random()?0xffeed9:0xffd66c,1.1,3.8,b+PI/2);
     }
     if(touch){fragments(touch,p.power);return touch.o}
   }
 }
 // Musical notes originate in world space or beside the first-person handset.
 const notes=[];
 for(let j=0;j<7;j++){
   const sheet=document.createElement('canvas');sheet.width=sheet.height=16;
   const a=sheet.getContext('2d');
   const c=['#ff69a8','#80f8f4','#ffcb56','#b2ff86','#ff8d71','#d795ff','#fff299'][j];
   function noteShape(x,y,color){
      a.fillStyle=color;
      a.fillRect(x+6,y+2,2,10);a.fillRect(x+2,y+10,5,4);a.fillRect(x+3,y+9,4,1);
      if(j%2){a.fillRect(x+7,y+2,7,3);a.fillRect(x+12,y+4,2,7);a.fillRect(x+9,y+8,5,4)}
      else{a.fillRect(x+7,y+2,4,3);a.fillRect(x+10,y+4,2,3)}
   }
   for(let [x,y] of [[1,0],[0,1],[0,-1],[-1,0]])noteShape(x,y,'#582451');noteShape(0,0,c);
   const tex=new T.CanvasTexture(sheet);tex.magFilter=T.NearestFilter;tex.colorSpace=T.SRGBColorSpace;
   const mat=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false});
   const sprite=new T.Sprite(mat);sprite.visible=false;scene.add(sprite);notes.push(sprite);
 }
 function tick(dt,p,first,t,playing=false,usingPhone=false){
   for(let j=0;j<notes.length;j++){
     const n=notes[j];n.visible=playing&&usingPhone;
     if(!n.visible)continue;
     const u=(t*.451+j/notes.length)%1,side=j%2?1:-1;
     const parent=first?camera:scene;if(n.parent!==parent)parent.add(n);
     n.material.opacity=min(1,u*7,(1-u)*3.25)*.95;
     n.material.rotation=sin(j*3+t*2.65)*.32;
     if(first){
       const mult=.35*Math.tan(camera.fov*PI/360);
       const pos=usingPhone?min(camera.aspect*.81,.82):min(camera.aspect*.73,.89);
       n.position.set((pos+.08*sin(j+t*3)+.09*u)*mult,(u*1.14-.45)*mult,-.35);
       n.scale.setScalar(mult*(.072+.035*sin(u*PI)));
     }else{
       const f=usingPhone?p.face:0,dx=usingPhone?.67+side*.37*u+.13*sin(t*2+j):side*(.68+u*.4+.16*sin(t*2+j));
       const dz=usingPhone?.6+.17*cos(j+t*1.77):.34*cos(j+t*1.77);
       n.position.set(p.x+dx*cos(f)+dz*sin(f),p.y+1.2+u*1.67,p.z-dx*sin(f)+dz*cos(f));
       n.scale.setScalar(.153+.108*sin(u*PI));
     }
   }
   timer-=dt;breath-=dt;chargeSpark-=dt;
   if(p.lowTime>.48&&p.speed<3.1&&p.grounded&&chargeSpark<0){
     chargeSpark=.093;
     for(let j=0;j<2;j++){
       const a=j*PI+t*9;
       bit(p.x+.5*sin(a),p.y+.13,p.z+.5*cos(a),.11*sin(a),.94,.11*cos(a),.057,.31,0xffdb64,-.83);
     }
   }
   if(timer<=0){
    timer=.024;
    if(p.dash||p.speed>12||p.smash){
     for(let j=0;j<3;j++){
       const a=p.face,s=random()-.5;
       bit(p.x+s*cos(a),p.y+.15+random(),p.z-s*sin(a),-p.vx*.12,.3,-p.vz*.12,.037,.21,j?0xfffaff:0xb8edff,1,7.88,a);
     }
    }
    if(!first){
       if(p.shoes==='P33'&&p.speed>4||p.shoes==='P31'&&p.speed>2||p.shoes==='P32'&&p.speed>4||p.shoes==='P30'&&p.dash){
         const c=p.shoes==='P33'?[0x55ffdf,0xff83c8,0x8992ff][Math.floor(t*13)%3]:p.shoes==='P31'?0xff710d:p.shoes==='P32'?0xffee63:0x62ffff;
         for(const d of [-1,1])bit(p.x+.21*d*cos(p.face),p.y+.12,p.z-.21*d*sin(p.face),-p.vx*.149,.63,-p.vz*.149,.052,p.shoes==='P32'?.089:.312,c,-.4,p.shoes==='P32'?4.4:2.041,p.face);
       }
       if(p.wrap==='C32'&&random()<.285)bit(p.x+.35*sin(t*16),p.y+.817,p.z+.35*cos(t*16),.32,.396,-.098,.046,.846,0xff92ae,2.38,1.443,t);
       if(p.mask==='V35'||p.wrap==='C35'||p.shoes==='P35'){
         let a=t*3.1;if(random()<.202)bit(p.x+sin(a)*.48,p.y+random()*1.71,p.z+cos(a)*.48,0,.32,0,.038,.44,0xffef92,-.34,1.8,a);
       }
    }
    if(!p.indoor&&(p.slide||p.wallSlide))spray(p.x,p.y,p.z,2,.56);
   }
   if(!p.indoor&&breath<=0&&!first&&p.speed<.67){
     breath=2.76+random()*.5;
     mist.exhale(p.x+.49*sin(p.face),p.y+1.18-p.sit*.27-.21*p.low,p.z+.49*cos(p.face),p.face,.86,true);
   }
   let n=0;
   for(let j=items.length-1;j>=0;j--){
     let a=items[j];a.t-=dt;
     if(a.t<=0||first&&a.thirdOnly){items.splice(j,1);continue}
     a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;a.vy-=a.fall*dt;
     let s=a.s*min(1,a.t/a.life*1.49);
     dummy.position.set(a.x,a.y,a.z);dummy.scale.set(s,s,s*a.stretch);
     dummy.rotation.set(0,a.dir,a.rot+a.t*4,'YXZ');dummy.updateMatrix();
     bits.setMatrixAt(n,dummy.matrix);bits.setColorAt(n++,tint.set(a.col));
   }
   bits.count=n;bits.visible=n>0;
   if(n){bits.instanceMatrix.needsUpdate=true;bits.instanceColor.needsUpdate=true}
   tracks.tick(dt,p);mist.update(dt,first);
 }
 return {event,tick,clear,bit,spray,finish,paw:tracks.paw,ballMark:tracks.ball};
}
