'use strict';
// Mémoire de match. Un tir n'influence que les tentatives suivantes.
// Gauche et droite sont relatives au but attaqué, même si on change de côté.
function AmberKeeper(){
 const {clamp}=SnowMotion,{abs,max,min}=Math;
 const {goal,mouth,z:Z,crossbar}=AmberPark;
 const recent=[];
 let time=0,pressure=0,forecast={z:0,y:0,trust:0},last=0;
 function tick(dt){
   time+=dt;
   pressure=max(0,pressure-dt/100);
   if(recent.length&&time-last>90){recent.length=0;forecast.trust=0}
 }
 function trust(){return forecast.trust*clamp((90-time+last)/65,0,1)}
 function lean(k){return k*clamp(forecast.z*.58,-1.7,1.7)*trust()}
 function similarity(a,b){
   if(!a||!b)return 0;
   const dz=(a.z-b.z)/1.62,dy=(a.y-b.y)/1.82;
   return max(0,1-dz*dz-.75*dy*dy);
 }
 function record(s){
   const {shot:a,side:k,f}=s;
   const t=k*a.vx>.001?(f.x+k*goal-a.x)/a.vx:-1;
   const z=k*(a.z+t*a.vz-Z),y=max(.35,a.y+t*(a.vy-.5*a.g*t));
   // Un centre raté ou une remise latérale efface peu à peu l'habitude.
   const onTarget=t>0&&t<2.8&&abs(z)<mouth+.18&&y<crossbar+.16;
   recent.unshift(onTarget?{z,y,time}:null);
   if(recent.length>7)recent.pop();
   let best=0;
   for(const aim of recent){
     if(!aim)continue;
     let score=0,weight=1;
     for(const entry of recent){
       if(entry){
         score+=weight*similarity(entry,aim)*clamp((90-time+entry.time)/65,0,1);
       }
       weight*=.77;
     }
     if(score>best){
       best=score;
       forecast={z:aim.z,y:aim.y,trust:clamp((score-.78)/2.54,0,1)};
     }
   }
   if(!best)forecast.trust=0;
   // Pour anticiper une alternance, exiger deux cycles complets et récents.
   const [first,second,third,fourth,fifth,sixth]=recent;
   if(fourth&&time-fourth.time<35&&similarity(first,second)<.1){
     const cycle=min(similarity(first,third),similarity(second,fourth));
     if(cycle>.68){
       const repeats=min(similarity(third,fifth),similarity(fourth,sixth));
       forecast={z:second.z,y:second.y,trust:cycle*(.17+.19*repeats)};
     }
   }
   last=time;
   if(!s.tackled)pressure*=.56;
   s.tackled=false;
 }
 function prepare(s){
   // La posture, le délai et la précision sont fixés au départ du tir.
   // Le gardien ne reçoit jamais les angles de caméra ni l'état de la visée.
   const read={z:forecast.z*s.side,y:forecast.y,trust:trust(),
     delay:.184+Math.random()*.123,error:Math.random()*2-1,
     spring:Math.random(),reach:Math.random(),footwork:Math.random()};
   record(s);
   return read;
 }
 function tackle(s){
   pressure=min(1,pressure+.39);s.tackled=true;
 }
 return {tick,prepare,lean,tackle,get pressure(){return pressure},
   get height(){return clamp(forecast.y-1.42,-1,1)*trust()}
 };
}

function AmberSports(T,outside,world,camera,fx,audio,stat,avatar,hooks){
 const {max,min,sin,cos,hypot,PI,atan2,abs,sqrt}=Math,{damp,clamp,angle}=SnowMotion;
 const {foot,basket,z:Z,height:H,ring,rim,goal,mouth,crossbar}=AmberPark;
 const keeper=AmberKeeper();
 const players=[foot,basket].map(f=>AmberAthlete(T,outside,f,audio,fx,world));
 // Ballons de prêt au bord du terrain. Le PNJ garde son ballon d’entraînement jusqu'à la prise.
 const spares=players.map(npc=>{
   const {x,z}=AmberPark.bench(npc.field),ball=npc.ball.clone(),shadow=npc.spot.clone();
   ball.position.set(x-2.67,npc.field.r+.035,z+.61);
   ball.rotation.set(.21,.52,-.37);
   shadow.position.set(ball.position.x,.053,ball.position.z);shadow.scale.set(.49,.4,1);
   outside.add(ball,shadow);
   return {npc,ball,shadow};
 });
 function nearbyBall(p){
   if(s||p.indoor||p.chair||!p.grounded||p.smash||p.y>.7)return;
   for(const spare of spares){
     const a=spare.ball.position;
     if(hypot(a.x-p.x,a.z-p.z)<1.9)return spare;
   }
 }
 // Le « ! » et la touche E se réfèrent au même ballon, y compris si
 // le banc est déplacé ou vu de biais.
 const landmarks=spares.map(({npc,ball})=>{
   const f=npc.field;
   return {id:f.id,label:f.name,at:ball.position,far:109,lift:3.34,
     sport:{x:f.x,z:Z,project:(out,p,t)=>benchPoint(out,ball.position,f.r,p,t)}}
 });
 const sound=(k,v=1)=>audio.fx(k,v),$=id=>document.getElementById(id);
 const message=$('sportWin'),pin=$('sportE'),meter=$('sportPower'),fill=$('sportFill');
 const vector=new T.Vector3(),local=new T.Vector3(),point=new T.Vector3();
 let s=null,look=0,lift=0,winTime=0,charge=0,eye=0,trailTime=0;
 const nets=[];
 // Flexible mesh nets. Each point has a fixed anchor weight, updated only on contact.
 function net(B,k){
   const f=B?basket:foot,A=f.x+k*(B?rim:goal),pos=[],ties=[];
   function wire(u,v,du,dv){pos.push(...u,...v);ties.push(du,dv)}
   if(B){
     const at=(i,j)=>{
       const a=(i+(j%2)*.5)*PI/6,r=ring-.263*j/5;
       return [A+r*cos(a),H-j*.158,Z+r*sin(a)];
     };
     for(let i=0;i<12;i++)for(let j=0;j<5;j++)for(let t of [0,j%2?1:-1])
       wire(at(i,j),at(i+t,j+1),j/5,(j+1)/5);
   }else{
     const at=(i,j)=>[A+k*(1.9-.54*j/10),crossbar*j/10,Z-mouth+2*mouth*i/22];
     for(let i=0;i<=22;i++){
       wire([A,crossbar,at(i,0)[2]],at(i,10),0,0);
       for(let j=0;j<=10;j++){
         const w=sin(i*PI/22)*sin(j*PI/10);
         if(j<10)wire(at(i,j),at(i,j+1),w,sin(i*PI/22)*sin((j+1)*PI/10));
         if(i<22)wire(at(i,j),at(i+1,j),w,sin((i+1)*PI/22)*sin(j*PI/10));
         if(i===0||i===22)wire(at(i,j),[A,j*crossbar/10,at(i,0)[2]],0,0);
       }
     }
     for(let j=1;j<=5;j++){
       const t=j/6;
       for(const i of [0,22])wire([A+1.9*k*t,0,at(i,0)[2]],[A+1.36*k*t,crossbar,at(i,0)[2]],0,0);
       wire([A+1.36*k*t,crossbar,Z-mouth],[A+1.36*k*t,crossbar,Z+mouth],0,0);
     }
   }
   const geo=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(pos,3);
   attr.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',attr);
   geo.computeBoundingSphere();geo.boundingSphere.radius+=1.3;
   const mesh=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xfffce9,transparent:true,opacity:B?1:.86}));outside.add(mesh);
   nets.push({B,k,A,attr,pos,ties,v:0,dx:0,weights:new Float32Array(ties.length),sx:0,sz:0});
 }
 for(const k of [-1,1]){net(true,k);net(false,k)}
 // Only the cords deform. The scoring plane and ball stay on their physical path.
 function moveNet(B,side,b,strength){
   const g=nets.find(n=>n.B===B&&n.k===side);
   if(!g)return;
   g.v=strength;
   if(B){
     g.sx=clamp(.05*b.vx+.17*(b.x-g.A),-.51,.51);
     g.sz=clamp(.05*b.vz+.17*(b.z-Z),-.42,.42);
   }else{
     // The pocket forms behind the impact, with a much smaller pull on distant knots.
     for(let j=0;j<g.ties.length;j++){
       const dy=g.pos[j*3+1]-b.y,dz=g.pos[j*3+2]-b.z;
       g.weights[j]=Math.sqrt(Math.max(0,g.ties[j]))*(.21+1.09*Math.exp(-.81*(dy*dy+dz*dz)));
     }
   }
 }
 // One narrow, camera-facing ribbon follows the physical parabola. Soft gaps and
 // a tapered tail show the initial direction without drawing the landing point.
 const steps=80,guideGeo=new T.BufferGeometry(),strip=[],uv=[];
 const vertices=new T.BufferAttribute(new Float32Array((steps+1)*6),3);
 vertices.setUsage(T.DynamicDrawUsage);
 for(let i=0;i<=steps;i++){
   uv.push(i/steps,-1,i/steps,1);
   const v=i*2;
   if(i)strip.push(v-2,v-1,v,v,v-1,v+1);
 }
 const arcUV=new T.Float32BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage);
 guideGeo.setIndex(strip);guideGeo.setAttribute('position',vertices);guideGeo.setAttribute('uv',arcUV);
 const progress=new T.BufferAttribute(new Float32Array((steps+1)*2),1);
 for(let i=0;i<=steps;i++){progress.setX(i*2,i/steps);progress.setX(i*2+1,i/steps)}
 guideGeo.setAttribute('progress',progress);
 const glow={value:0},elapsed={value:0},extent={value:1},reveal={value:1};
 const guide=new T.Mesh(guideGeo,new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{glow,elapsed,extent,reveal},
   vertexShader:`attribute float progress;
   varying vec3 coord;
   void main(){coord=vec3(uv,progress);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 coord;
   uniform float glow,elapsed,extent,reveal;
   void main(){
     float u=coord.x/extent, v=abs(coord.y);
     float repeats=clamp(extent*10.8,4.,24.);
     float dash=abs(fract(u*repeats-elapsed*2.35)-.5);
     float edge=length(vec2(max(0.,dash-.17)*5.6,v));
     float strand=.32*(1.-smoothstep(.18,.59,v));
     float alpha=max(strand,1.-smoothstep(.57,1.,edge))*(1.-smoothstep(.74,1.,coord.z));
     // Same gradient as the leading edge of the arc, with a darker rim against snow.
     vec3 heat=mix(vec3(.333,1.,.592),vec3(1.,.914,.376),clamp(glow/.48,0.,1.));
     heat=mix(heat,vec3(1.,.569,.224),clamp((glow-.48)/.27,0.,1.));
     heat=mix(heat,vec3(1.,.278,.278),clamp((glow-.75)/.25,0.,1.));
     vec3 color=mix(heat,heat*.32+vec3(.095,.06,.15),smoothstep(.38,.93,edge));
     gl_FragColor=vec4(color,reveal*alpha*(.95+.05*cos(13.*u-elapsed*5.)));
   }`
 }));
 guide.frustumCulled=false;guide.visible=false;guide.renderOrder=3;outside.add(guide);
 // A faint track and soft shadow below the visible tip give the arc depth,
 // without placing a target at the basket or predicting contact with the rim.
 const span={value:1};
 const shade=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{span,elapsed,reveal},
   vertexShader:`varying vec2 coord;
   void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 coord;
   uniform float span,elapsed,reveal;
   void main(){
     float x=abs(coord.x-.5),z=coord.y*(span+1.)-.5;
     float spot=1.-smoothstep(.17,.43,length(vec2(x,z-span)));
     float dash=1.-smoothstep(.20,.38,abs(fract(z*1.14-elapsed*1.15)-.5));
     float line=(1.-smoothstep(.028,.075,x))*smoothstep(0.,.42,z)*(1.-smoothstep(span-.54,span,z));
     float alpha=max(.46*spot,line*(.11+.27*dash));
     gl_FragColor=vec4(.07,.04,.16,reveal*alpha);
   }`
 }));
 shade.visible=false;shade.renderOrder=1;outside.add(shade);
 const tangent=new T.Vector3(),across=new T.Vector3(),ray=new T.Vector3();
 const star=new T.Group();outside.add(star);star.visible=false;
 for(let i=0;i<2;i++){
   const chip=new T.Mesh(new T.OctahedronGeometry(.28),new T.MeshBasicMaterial({color:i?0xffb526:0xffee87}));
   chip.scale.set(i?1.27:.54,i?.54:1.55,.56);star.add(chip);
 }
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const transition=k=>{s.state=k;s.age=0};
 function setStreak(n){if(!n)hooks.daily?.(s.B?'panier':'but',0);s.run=n;hooks.streak(n)}
 function finish(){
   if(s){
     hooks.daily?.(s.B?'panier':'but',0);
     const n=s.npc.n;
     Object.assign(n,{session:null,dive:0,jump:0,moving:false,react:0});
     if(s.rack)s.rack.ball.visible=s.rack.shadow.visible=true;
     s.npc.ball.scale.setScalar(1);
     s.npc.ball.position.set(n.x,1,n.z);
     s.npc.finish();stat.flush();
   }
   s=null;charge=winTime=eye=swing=liftCam=tackleWait=0;star.visible=false;
   for(const node of [pin,message])node.hidden=true;
   hooks.streak(0);guide.visible=shade.visible=false;
   document.body.classList.remove('sporting');
 }
 function offer(npc,id){
   finish();
   if(id==='endSport')return;
   const f=npc.field,B=f===basket;
   s={npc,f,B,r:f.r,state:'offer',age:0,run:0,side:npc.n.x>=f.x?1:-1,
     b:{x:0,y:0,z:0,vx:0,vy:0,vz:0},lastDribble:-1,ready:B,guardAge:0,
     turns:[],spinTime:0,backTime:0,bypass:0,shotPose:0,reward:0,idle:0,hand:0};
   s.rack=spares.find(r=>r.npc===npc);
   if(s.rack)s.rack.ball.visible=s.rack.shadow.visible=false;
   npc.n.session=s;
 }
 function outsideZone(p){return abs(p.x-s.f.x)>s.f.w+3.72||abs(p.z-Z)>s.f.d+3.74}
 function canTake(p){
   if(!s||!p.grounded||p.smash)return false;
   if(s.state==='offer')return s.npc.distance(p)<3.94;
   return s.state==='loose'&&hypot(p.x-s.b.x,p.z-s.b.z)<2.06&&abs(p.y-s.b.y)<1.9;
 }
 function take(p){
   const spare=nearbyBall(p);
   if(spare){
     offer(spare.npc);
     spare.npc.ball.position.copy(spare.ball.position);
   }else if(!canTake(p))return false;
   const first=s.state==='offer';
   const ball=s.npc.ball.position;
   Object.assign(s.b,{x:ball.x,y:ball.y,z:ball.z,vx:0,vy:0,vz:0});
   transition('held');s.idle=0;s.aimed=false;s.grip=s.press=null;
   sound('equip');hooks.cancel();
   if(first){
     document.body.classList.add('sporting');setStreak(0);
     if(!s.B){
       s.side=abs(p.x-s.f.x)>.13?Math.sign(p.x-s.f.x):sin(look)>=0?1:-1;
       s.guardAge=0;s.ready=false;

     }
   }
   return true;
 }
 function drop(p,yaw){
   if(!s||s.state==='offer')return false;
   if(s.state!=='held')return true;
   if(!s.ready)return true;
   hooks.cancel();charge=0;s.press=null;s.view=false;
   const b=s.b,X=sin(yaw),D=-cos(yaw);
   Object.assign(b,{x:clamp(p.x+X*.96,s.f.x-s.f.w+.57,s.f.x+s.f.w-.57),y:p.y+(s.B?.96:s.r+.05),
     z:clamp(p.z+D*.96,Z-s.f.d+.45,Z+s.f.d-.45),vx:X*(s.B?1.54:0),vy:s.B?1.56:0,vz:D*(s.B?1.54:0)});
   s.abandoned=0;s.manualDrop=true;transition('loose');sound(s.B?'dribble':'grass',.6);
   return true;
 }
 function closeBall(p){return hypot(s.b.x-p.x,s.b.z-p.z)<1.77&&abs(s.b.y-p.y)<1.29}
 function playable(p){return s&&s.ready&&(s.B?s.state==='held':s.state==='loose'&&closeBall(p)&&p.grounded)}
 function spinHistory(dt,yaw,p){
   const delta=angle(yaw-s.prevYaw)||0;s.prevYaw=yaw;
   s.turns.push([p.clock,delta]);
   while(s.turns.length&&p.clock-s.turns[0][0]>1.24)s.turns.shift();
   if(Math.abs(s.turns.reduce((sum,row)=>sum+row[1],0))>PI*1.94)s.spinTime=1.36;
   s.spinTime-=dt;s.backTime-=dt;
   if(p.pivot>.08&&p.speed>3)s.backTime=.55;
 }
 function dunkable(p){
   return s.B&&!p.grounded&&p.y>.29&&p.y<3.86&&hypot(abs(p.x-s.f.x)-rim,p.z-Z)<2.13;
 }
 function startShot(p,power){
   const {B,b,f}=s;
   s.spin=s.spinTime>0;s.reverse=s.backTime>0;s.lob=s.bar=s.post=s.board=s.iron=s.sprung=false;
   s.dust=false;s.diveTime=0;
   s.shot=AmberBall.aim(s,p,look,lift,power,s.grip);
   if(!B){
     s.read=keeper.prepare(s);s.cut=null;s.stepped=0;
   }
   s.dunk=dunkable(p);s.shot.blind=!s.aimed&&!s.dunk;s.shot.fromEye=B&&s.first;
   s.aimed=false;
   s.shotPose=B?.43:.34;s.power=power;charge=0;
   stat.count(f.id+'Tries');stat.flush();hooks.shot?.(f.id);
   if(s.dunk){
     s.side=p.x>=f.x?1:-1;
     const X=f.x+s.side*rim;
     s.from={x:p.x,y:p.y,z:p.z,face:p.face};
     s.variant=p.dash||p.airDash===0?3:cos(p.face)*(Z-p.z)+sin(p.face)*(X-p.x)<-.12?2:Math.floor(Math.random()*2);
     transition('dunk');sound('sportShot',1);
   }else{
     Object.assign(b,s.shot);
     transition('flight');sound(B?'sportShot':'strikeBall',power);
   }
 }
 function before(p,input,dt,yaw,pitch,aiming,phone){
   look=yaw;lift=pitch;
   p.sportPower=0;
   if(!s||s.state==='offer'){charge=0;return false}
   if(outsideZone(p)){finish();return false}
   spinHistory(dt,yaw,p);
   const possible=!phone&&playable(p);
   const locked=s.state==='held'||s.state==='dunk'||s.hang>0;
   // Decide once per press. A released basketball or a distant football leaves
   // the ordinary punch/kick controls available, even during a ball return.
   if(phone||input.cancelAttack||!input.holding&&!input.hit)s.press=null;
   if(!s.press&&(input.holding||input.hit)&&!phone&&!input.cancelAttack)
     s.press=possible?'shot':locked?'blocked':'attack';
   const attack=s.press==='attack';
   s.first=input.fp;s.view=aiming&&possible&&!attack;
   if(s.view)s.aimed=true;
   const chargeTime=s.B?1.65:1.26;
   if(!possible||s.press!=='shot')charge=0;
   if(possible&&s.press==='shot'&&input.holding)charge=min(1,charge+dt/chargeTime);
   if(s.view||charge>0){input.fp=true;input.slow=1}
   if(input.hit){
     if(possible&&s.press==='shot'){
       // A long rendering frame must not add unseen power at release.
       const held=min(1,(input.heldFor||0)/chargeTime);
       startShot(p,s.B&&charge?charge:max(charge,held));
     }
     charge=0;s.press=null;
   }
   p.sportPower=charge;
   if(!attack&&(locked||possible||s.press||input.hit||input.holding)){
     input.hit=input.holding=false;input.cancelAttack=true;
   }
   if(p.idle>1.3)p.idle=0;
   return s.state==='dunk'||s.hang>0;
 }
 function particles(x,y,z){
   for(let j=0;j<31;j++){
     const a=PI*j/9,v=1.3+Math.random()*2;
     fx.bit(x,y,z,sin(a)*v,2+Math.random()*4,cos(a)*v,.076,.39+Math.random()*.49,
       [0xffe978,0xfffcdd,0xff945b,0x71eed2][j%4],11,1.56,a);
   }
 }
 function endShot(won,intercept=false){
   const {B,b,f,npc}=s;s.won=won;s.view=false;charge=0;
   transition('result');s.shotPose=0;
   s.returnDelay=won?.94:.61;
   if(!won){
     setStreak(0);s.reward=-.76;
     if(intercept){
       const n=npc.n;
       s.caught={x:b.x,y:b.y,z:b.z,dive:n.dive,jump:n.jump,face:n.direction};
       b.vx=b.vy=b.vz=0;s.ready=false;n.moving=false;
       s.chasing=false;s.cut=null;transition('catch');sound('save');stat.count('steals');stat.flush();
     }else npc.react('oops');
     return;
   }
   setStreak(s.run+1);
   const tricks=B?[]:AmberBall.trick(s,b);
   if(s.shot.blind)tricks.push(['Sans visée',2]);
   const points=B?(s.dunk?1:s.shot.value):3;
   // Le tableau et les statistiques gardent les points sportifs, les pièces sont distinctes.
   const base=B?[0,2,3,5][points]:points;
   const amount=Math.round(base*tricks.reduce((v,t)=>v*t[1],1));
   const clean=B&&!s.iron&&!s.board&&!s.dunk;
   stat.score(f.id,amount,s.run,s.dunk,clean,points);hooks.earn(amount);
   hooks.goal?.(s,points,clean,tricks);
   const report=hooks.daily;
   if(report){
    report('source',f.id);
    if(B){
     report('panier');report('point',points);report('cercle',s.side);
     if(s.dunk){report('dunk');if(s.variant===3)report('vol')}
     else{
      if(points===3)report('trois');else if(points===2)report('deux');
      if(s.shot.blind){report('sans');if(points===3)report('loinPan')}
      if(s.board)report('planche')
     }
    }else{
     report('but');
     const dir=(b.z-Z)*s.side<0?'gauche':'droite';
     report(dir);report('cote',dir);
     if(b.y<.85)report('ras');
     if(s.shot.blind)report('butLibre');
     if(s.spin)report('pivot');if(s.evaded)report('evasif');
     if(tricks.some(t=>t[0]==='Lucarne'))report('lucarne');
     if(AmberPark.inBox(s.shot.x,s.shot.z,-s.side))report('loin');
     if(tricks.length>=3)report('trio')
    }
   }
   hooks.board(B,B?(s.dunk?'DUNK !':clean?'FICELLE !':points===3?'3 POINTS !':'PANIER !'):tricks.some(t=>t[0]==='Lucarne')?'LUCARNE !':'BUUUUT !');
   s.reward=1.42;winTime=2.24;npc.react(B?'cheer':'oops',1.72);
   moveNet(B,s.side,b,B?(s.dunk?5.25:4):8.2);
   sound(s.dunk?'dunk':clean?'swish':'net');sound('score');
   const label=B?(s.dunk?['Dunk !','À deux mains !','Dunk inversé !','Dunk éclair !'][s.variant]:clean?'Ficelle !':'Panier !'):'But !';
   $('sportTitle').textContent=label+'  +'+amount+' '+(amount===1?'pièce':'pièces');
   $('sportTricks').textContent=tricks.map(([name,v])=>name+' ×'+v.toLocaleString('fr-FR')).join('   ·   ');
   message.hidden=false;message.classList.remove('pop');void message.offsetWidth;message.classList.add('pop');
   particles(b.x,b.y,b.z);hooks.kick(s.dunk?.32:.13);
   for(let j=0;j<tricks.length;j++)sound('stylePoint',j);
 }
 // Catch, cushion against the chest, push the ball out with both hands, then
 // follow a ballistic arc to the centre spot. The throw is never a live shot.
 function throwIn(){
   const {npc,b,age,caught:a,f}=s,n=npc.n;
   const gather=smooth(age/.205),turn=smooth((age-.12)/.373),push=smooth((age-.466)/.218);
   const target=atan2(f.x-n.x,Z-n.z);
   n.direction=a.face+angle(target-a.face)*turn;
   n.jump=a.jump*(1-gather);n.dive=a.dive*(1-gather);
   const reach=.77-.16*turn+.49*push;
   b.x=a.x+(n.x+sin(n.direction)*reach-a.x)*gather;
   b.z=a.z+(n.z+cos(n.direction)*reach-a.z)*gather;
   b.y=a.y+(1.11+.087*turn+.584*push-a.y)*gather;
   if(age>=.684){
     s.fromBall={x:b.x,y:b.y,z:b.z};
     s.throwTime=.59+min(.64,hypot(f.x-b.x,Z-b.z)*.039);
     transition('throw');npc.react('cheer',1.22);sound('sportShot',.35);
   }
 }
 function returnBall(p){
   const {B,b,f,r,fromBall:a}=s,pass=s.state==='throw';
   const u=pass?min(1,s.age/s.throwTime):smooth(s.age/(B?.79:.53));
   b.x=a.x+((B?p.x:f.x)-a.x)*u;b.z=a.z+((B?p.z:Z)-a.z)*u;
   b.y=a.y+((B?p.y+.97:r+.05)-a.y)*u+(pass?7.25*s.throwTime**2*u*(1-u):sin(u*PI)*1.47);
   if(u<1)return;
   b.vx=b.vz=s.idle=s.abandoned=0;b.vy=pass?1.63:0;
   s.evaded=s.manualDrop=s.aimed=false;s.grip=null;
   transition(B?'held':'loose');
   sound(B?'dribble':'grass',.66);fx.spray(b.x,b.y-.14,b.z,7,.35,true);
   if(!B){s.ready=false;s.guardAge=0;s.backTime=s.spinTime=0}
 }
 let tackleWait=0,shoveX=0,shoveZ=0;
 function tackle(p,dt){
   tackleWait=max(0,tackleWait-dt);
   if(p.indoor||s&&(s.B||!s.ready||s.state!=='held'&&s.state!=='loose'))return;
   const npc=players[0],n=npc.n;
   if(s)s.readRun=max(0,(s.readRun||0)-dt);
   if(tackleWait||!p.grounded||p.speed<5.4||p.y>.34)return;
   const dx=n.x-p.x,dz=n.z-p.z,dist=hypot(dx,dz);
   const closing=(dx*p.vx+dz*p.vz)/p.speed;
   const slide=p.slide&&p.dashCD>=.16;
   const alert=s?keeper.pressure:0;
   // Une seule décision par course. Anticiper un sprint frontal laisse
   // un côté libre et ne protège pas d'un vrai contact à courte distance.
   if(s&&alert>.12&&!s.readRun&&dist<5.65&&dist>1.8&&closing>dist*.88&&(slide||p.speed>7)){
     s.readRun=.84;
     if(Math.random()<.95*alert){
       const ux=p.vx/p.speed,uz=p.vz/p.speed;
       const side=(s.b.x-n.x)*uz-(s.b.z-n.z)*ux;
       // Ne jamais recroiser la trajectoire pour rejoindre un ballon laissé derrière.
       const lane=dx*uz-dz*ux;
       const sign=abs(lane)>.18?Math.sign(lane):abs(side)>.32?Math.sign(side):Math.random()<.5?-1:1;
       const lateral=clamp(2.22-abs(lane)*.78,.74,2.22);
       // Avec le ballon, reculer en diagonale pour rester entre Amber et le but.
       const carrying=s.state==='held'||closeBall(p);
       const retreat=slide&&carrying&&ux*s.side>.58;
       const back=retreat?2.54:.52;
       const duration=slide?(retreat?.34:.26):(carrying?.37:.56);
       s.cut={
         x:clamp(n.x+lateral*uz*sign+back*ux,foot.x-goal+.57,foot.x+goal-.57),
         z:clamp(n.z-lateral*ux*sign+back*uz,Z-foot.d+.58,Z+foot.d-.58),
         age:0,duration
       };
     }
   }
   if(!slide)return;
   if(s&&s.cut&&!s.cut.noted){
     keeper.tackle(s);s.cut.noted=true;
   }
   if(dist>1.61||closing<dist*.45)return;
   const dir=dx*p.vz-dz*p.vx<0?-1:1;
   shoveX=dir*p.vz/p.speed;shoveZ=-dir*p.vx/p.speed;
   const recovery=1.08-.48*alert;
   tackleWait=1.28;npc.tackle(p,recovery);hooks.kick(.21);
   if(s){
     if(!s.cut?.noted)keeper.tackle(s);
     s.cut=null;s.stun=s.bypass=recovery;s.evaded=true;s.guardAge=0;
   }
 }
 // A ball that can still cross the mouth of the goal needs a save. Everything
 // else on the keeper's side is collectable, even if Amber stays at midfield.
 function threatening(b,k,distance){
   const forward=b.vx*k;
   if(forward<=0||distance<=0)return false;
   const t=distance/forward;
   if(abs(b.z+b.vz*t-Z)>mouth+s.r)return false;
   if(b.y+t*(b.vy-7.25*t)>crossbar+s.r)return false;
   // Compare the remaining distance with the time in the air (including
   // smaller bounces) and the residual roll under exponential grass friction.
   const impact=sqrt(b.vy*b.vy+29*max(0,b.y-s.r-.045));
   const air=(b.vy+impact)/14.5;
   const bounces=impact>1?2*impact*.392/(14.5*(1-.392)):0;
   return t<air+bounces+1/1.94;
 }
 function saveAttempt(k,n,b,dt,move){
   const read=s.read;
   // Réagir à la balle en vol, puis garder le saut pour son arrivée devant les gants.
   if(!s.sprung&&s.age>=read.delay-read.trust*.075){
     const t=clamp((n.x-b.x)/b.vx,0,2.4);
     const z=b.z+b.vz*t,y=max(.35,b.y+t*(b.vy-7.25*t));
     const h=(s.f.x+k*goal-b.x)/b.vx;
     const near=clamp(1-abs(b.z+h*b.vz-Z-read.z)*.61,0,1);
     const same=near*clamp(1-abs(max(.35,b.y+h*(b.vy-7.25*h))-read.y)*.46,0,1);
     const match=read.trust*same;
     // Estimer l'erreur une fois. Les pas d'appui ne changent pas la lecture du tir.
     if(read.errorZ===undefined)read.errorZ=read.error*(1.12-.14*match)*clamp(abs(z-n.z)*1.6,.4,1);
     const target=z+read.errorZ;
     const peak=.233+.045*(read.spring-.5);
     if(t>peak){
       // Petits pas d'appui avant la détente. Changer de côté prend du temps.
       const budget=.06+.42*read.footwork+.42*match;
       const left=max(0,budget-s.stepped),step=clamp(target-n.z,-left,left);
       const old=n.z;
       move(n.x,n.z+step,3.8+1.6*match);
       s.stepped+=abs(n.z-old);
       return;
     }
     const push=.63+.86*read.reach+.48*match;
     // Le corps précède les bras. Les gants finissent le mouvement vers le ballon.
     const reach=clamp((target-n.z)*.39,-.415,.415);
     s.sprung=true;s.startZ=n.z;s.diveZ=clamp(target-reach,n.z-push,n.z+push);
     s.takeoff=atan2(-k,clamp(-b.vz/abs(b.vx),-.48,.48));
     s.gloveZ=clamp(z,s.diveZ-1.08,s.diveZ+1.08);
     s.gloveY=clamp(y,.4,3.12);
     s.peak=peak;s.diveTime=0;
     s.leap=clamp((y-1.64)*1.34,0,.42+.65*read.spring+.17*match);
   }
   if(s.sprung)dive(k,n,dt);
   else n.moving=false;
 }
 function dive(k,n,dt){
   s.diveTime+=dt;
   const u=clamp(s.diveTime/s.peak,0,2),v=sin(PI*.5*u);
   const offset=s.diveZ-s.startZ;
   n.z=s.startZ+offset*smooth(u*.96);
   n.dive=k*clamp(offset*.95,-1,1)*v;
   n.jump=s.leap*v;
   n.direction=s.takeoff;n.moving=false;
   if(u>1.72&&!s.dust){
     s.dust=true;fx.spray(n.x,.08,n.z,13,.47);sound('grass',.6);
   }
 }
 function goalie(p,dt){
   const {npc,b,side:k,ready,f,state}=s,n=npc.n;
   const C=f.x+k*goal,base=C-k*1.04;
   const live=state==='flight',distance=k*(C-b.x);
   const defend=live&&threatening(b,k,distance);
   const inHalf=k*((state==='held'?p.x:b.x)-f.x)>.04;
   // Laisser le temps de lire la première consigne au banc et au milieu
   // du terrain. Le gardien défend normalement dès le tir ou l'approche.
   const warmup=!live&&abs((state==='held'?p.x:b.x)-f.x)<3.6&&hooks.learning?.(f.id);
   const closing=ready&&inHalf&&!warmup&&!defend&&(state==='held'||state==='loose'||live);
   const inReach=ready&&(closing||live);
   s.chasing=false;s.stance=0;
   const move=(x,z,v)=>{
     n.moving=!npc.move(x,z,v,dt);n.direction=atan2(b.x-n.x,b.z-n.z);
   };
   s.guardAge+=dt;
   if(state==='catch'){throwIn();return}
   n.jump=0;n.dive=0;
   if(s.bypass>0){
     s.bypass=max(0,s.bypass-dt);n.moving=false;
     const push=dt*9*clamp(1-(s.stun-s.bypass)/.24,0,1);
     n.x=clamp(n.x+shoveX*push,f.x-goal+.83,f.x+goal-.83);
     n.z=clamp(n.z+shoveZ*push,Z-f.d+.58,Z+f.d-.58);
     n.direction=atan2(p.x-n.x,p.z-n.z);
     return;
   }
   if(state==='throw'){
     if(s.age>.29)move(base,Z,7.85);
     n.direction=atan2(f.x-n.x,Z-n.z);
     return;
   }
   if(state==='result'&&s.sprung&&s.diveTime<2*s.peak){
     // Même sur un but, finir la détente avant de reprendre sa place.
     dive(k,n,dt);return;
   }
   if(!ready||state==='result'||state==='return'){
     move(base,Z,state==='result'?6.9:11.3);
     if(state==='result')n.direction=atan2(p.x-n.x,p.z-n.z);
     if(!ready&&!n.moving&&(state==='loose'||s.guardAge>.26)){s.ready=true;s.guardAge=0;sound('ui')}
     return;
   }
   if(s.cut&&!live){
     const a=s.cut;
     s.chasing=true;a.age+=dt;
     move(a.x,a.z,10.3);
     if(a.age>=a.duration)s.cut=null;
   }else if(defend){
     saveAttempt(k,n,b,dt,move);
   }else if(closing){
     s.dust=s.sprung=false;s.chasing=true;
     if(!live&&distance<k*(C-n.x)-.65)s.evaded=true;
     // Close down a controlled ball cautiously, sprint after an unattended one.
     const controlled=state==='held'||(!live&&closeBall(p));
     const speed=controlled?5.25+.94*keeper.pressure:7.25+1.6*keeper.pressure;
     const lead=min(.32,hypot(n.x-b.x,n.z-b.z)/(speed+hypot(b.vx,b.vz)));
     const x=clamp(k*(b.x-f.x+b.vx*lead),.05,goal-.34);
     move(f.x+k*x,clamp(b.z+b.vz*lead,Z-f.d-1,Z+f.d+1),speed);
   }else{
     s.guardAge=0;
     if(!live)s.stance=keeper.height;
     move(base,Z+clamp((b.z-Z)*.24+keeper.lean(k),-1.82,1.82),4.58);
   }
   if(!defend||!s.sprung)n.direction=atan2(b.x-n.x,b.z-n.z);
   if(!inReach)return;
   const dx=abs(b.x-n.x),dz=abs(b.z-n.z),extension=abs(n.dive);
   if(live&&dx<.52&&dz<1.4&&b.y>2.57)s.lob=true;
   const high=2.28+n.jump-.58*extension*max(0,1-n.jump);
   if(dx<.71&&dz<.73+extension*.44&&b.y<high&&b.y>=n.jump-.33&&(!live||s.age>.026)){
     if(!live){s.shot={g:14.5};s.dunk=false}
     endShot(false,true);return;
   }
 }
 function watch(p,dt){
   const {npc,b}=s,n=npc.n;
   n.direction=atan2(b.x-n.x,b.z-n.z);
   n.moving=!npc.move(basket.x+(p.x<basket.x?5.8:-5.8),Z-7.25,3.8,dt);
 }
 function dunk(p,dt){
   const {b,f,side:k,from:a,variant}=s;
   const x=f.x+k*rim,t=clamp(s.age/.34,0,1),u=smooth(t);
   const turn=variant===2;
   p.x=a.x+(x-k*.71-a.x)*u;p.z=a.z+(Z-a.z)*u;
   p.y=a.y+(H-2.03-a.y)*u+sin(t*PI)*.425;p.face=a.face+angle(k*PI*.5+(turn?PI:0)-a.face)*u;
   p.vx=p.vz=p.vy=p.speed=p.flipTime=p.dash=0;p.smash=false;
   p.clock+=dt;
   b.x=p.x+k*.71;b.z=p.z;b.y=p.y+1.52+smooth(t*2)*.391+sin(t*PI)*.473;
   if(t>=1){
     b.x=x;b.y=H-.06;b.z=Z;b.vy=-6;b.vx=b.vz=0;
     p.vy=0;p.vx=0;p.goal=p.face;p.airDash=0;
     s.hang=.245;endShot(true);
   }
 }
 // A short shot, a post rebound or a parry that stays on the grass is playable
 // straight away. Keep its residual velocity and let the next touch start a new play.
 function recoverable(p){
   const {b,r,age,f,side}=s;
   if(age<.17||b.y>r+.46||b.vy>2.6)return false;
   // Don't turn a slow shot rolling across the line into a dribble.
   const distance=goal-side*(b.x-f.x);
   if(distance>0&&side*b.vx>0&&abs(b.z-Z)<mouth+r&&distance<abs(b.vx)/1.9)return false;
   const near=closeBall(p)&&p.grounded;
   const approaching=(p.x-b.x)*b.vx+(p.z-b.z)*b.vz;
   if(near&&(approaching>0||hypot(b.vx,b.vz)<4.2))return true;
   if(b.y>r+.073||abs(b.vy)>1.3)return false;
   return hypot(b.vx,b.vz)<2.7;
 }
 function resumeFoot(){
   s.won=s.aimed=s.manualDrop=s.evaded=false;
   s.spinTime=s.backTime=s.abandoned=s.guardAge=0;s.turns.length=0;
   setStreak(0);transition('loose');
 }
 function loose(p,dt){
   const {b,B,r}=s;
   b.vy-=15*dt;b.y+=b.vy*dt;
   if(b.y<r+.045){
     if(b.vy< -1.6)sound(B?'dribble':'grass',.56);
     b.y=r+.045;b.vy=b.vy< -1.5?-b.vy*(B?.64:.32):0;
   }
   const dx=b.x-p.x,dz=b.z-p.z,dist=hypot(dx,dz)||.001;
   if(!B&&p.grounded&&p.speed>.72&&dist<.95&&s.state==='loose'&&!charge){
     const u=p.vx/p.speed,v=p.vz/p.speed;
     if(dx*u+dz*v>-.17){
       b.vx=u*min(12,p.speed+1.72)+dx/dist*.65;b.vz=v*min(12,p.speed+1.72)+dz/dist*.65;
       if(p.clock-s.lastDribble>.28){
         s.lastDribble=p.clock;sound('grass',.46);b.vy=1.054;
       }
     }
   }
   const drag=Math.exp(-dt*(B?1.86:3.37));
   b.x+=b.vx*dt;b.z+=b.vz*dt;b.vx*=drag;b.vz*=drag;
   if(hypot(b.vx,b.vz)<.045)b.vx=b.vz=0;
   if(!B&&abs(b.x-s.f.x)>goal-.36){
     b.x=s.f.x+Math.sign(b.x-s.f.x)*(goal-.36);b.vx*=-.42;
   }
   const far=dist>6;
   s.abandoned=far?s.abandoned+dt:0;
   if(outsideZone(b)||s.abandoned>8&&s.manualDrop)finish();
 }
 function tick(p,dt){
   keeper.tick(dt);
   tackle(p,dt);
   if(!s)return;
   if(outsideZone(p)){finish();return}
   const {b,r,f,B,npc,state}=s;
   s.age+=dt;s.shotPose=max(0,s.shotPose-dt);
   if(s.hang>0){
     s.hang=max(0,s.hang-dt);p.clock+=dt;
     const u=1-s.hang/.245;
     p.x=f.x+s.side*(rim-.82-.176*sin(PI*u));p.y=H-2.055-.094*sin(PI*u);
     if(!s.hang){p.vy=-.91;p.vx=-s.side*2.73}
   }
   s.reward=Math.sign(s.reward)*max(0,abs(s.reward)-dt);
   if(state==='offer'){if(npc.distance(p)>7)finish();return}
   // Explicitly separate the borrowed ball from autonomous practice and thrown balls.
   if(state==='held'){
     s.manualDrop=true;
     s.idle=p.speed<.18&&p.grounded&&!s.view&&!charge?s.idle+dt:0;
     const a=p.face,X=sin(a),D=cos(a);
     let u=B?damp(s.raise||0,s.view||charge?1:0,32,dt):0;
     if(u>.994)u=1;
     if(u<.006)u=0;
     const hand=sin(p.clock*5.26),play=B&&s.idle%14>7;
     const drop=play?smooth((s.idle%14-10.4)*3)*(1-smooth((s.idle%14-11.33)*4)):0;
     const side=play?.84:B?.69:.558,z=play?.21:B?.294:.46;
     const base=B?(play?1.64+.032*sin(9*p.clock)-1.28*drop:
       p.grounded?r+.056+abs(hand)*.722:1.04):1.01;
     // Both cameras use the same release point on the player's line of aim.
     // The off-centre view comes from moving the eye, never steering the ball.
     b.x=p.x+(X*z+D*side)*(1-u)+sin(look)*1.06*u;
     b.z=p.z+(D*z-X*side)*(1-u)-cos(look)*1.06*u;
     b.y=p.y+base*(1-u)+u*(1.13+.14*charge+.48*clamp(.122-lift,-.94,.94));
     b.vx=b.vy=b.vz=0;
     s.play=play;s.raise=u;
     if(B&&!u&&!play&&p.grounded&&abs(hand)<.087&&p.clock-s.lastDribble>.39){
       s.lastDribble=p.clock;sound('dribble',.64);
     }
   }else if(state==='loose'){
     loose(p,dt);if(!s)return;
   }else if(state==='dunk')dunk(p,dt);
   else if(state==='flight'||state==='result'){
     const event=AmberBall.travel(s,dt,sound);
     if(!B&&state==='flight'&&!event&&recoverable(p))resumeFoot();
     else if(event)endShot(event==='win');
     else if(state==='result'&&s.age>s.returnDelay){
       s.fromBall={x:b.x,y:b.y,z:b.z};transition('return');
     }
   }else if(state==='return'||state==='throw')returnBall(p);
   if(B)watch(p,dt);else goalie(p,dt);
   if(['loose','flight','result'].includes(s.state)){
     if(!AmberPark.surface(b.x,b.z)&&b.y<r+.067){
       b.vx*=.96;b.vz*=.96;
       if(!s.mark||hypot(b.x-s.mark.x,b.z-s.mark.z)>.216){
         fx.ballMark(b);s.mark={x:b.x,z:b.z};fx.spray(b.x,.02,b.z,3,.28);
       }
     }
     // The low boundary rails, padded uprights, lamps and benches are solid for rebounds.
     for(const item of world.near(b.x,b.z)){
       // The scoring plane, front posts, board and rim have dedicated contacts in travel().
       if(item.kind==='board'||item.kind==='rim'||item.kind==='goalFrame'&&s.state==='flight')continue;
       const m=world.sphere(item,b,r);
       if(!m)continue;
       b.x+=m.nx*m.depth;b.z+=m.nz*m.depth;b.y+=m.ny*m.depth;
       const along=b.vx*m.nx+b.vy*m.ny+b.vz*m.nz;
       if(along<0){
         const net=item.kind==='net',impulse=along*(net?1.12:1.52);
         b.vx-=m.nx*impulse;b.vy-=m.ny*impulse;b.vz-=m.nz*impulse;
         if(net){
           b.vx*=.71;b.vz*=.71;
           if(along< -1.5)moveNet(false,Math.sign(item.x-foot.x),b,min(9,-along*.52));
         }
         if(along< -2&&(!net||!s.won))sound(net?'net':'board');
       }
     }
   }
   trailTime-=dt;
   if(s.state==='flight'&&trailTime<=0){
     trailTime=.049;
     fx.bit(b.x,b.y,b.z,0,.074,0,.05,.22,B?0xffbe66:0xffffff,1);
   }
 }
 function spring(dt){
   for(const g of nets){
     if(!g.v&&!g.dx)continue;
     const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps;
     for(let i=0;i<steps;i++){
       g.v+=(-(g.B?73:55)*g.dx-7.7*g.v)*h;g.dx+=g.v*h;
     }
     if(abs(g.dx)+abs(g.v)<.005)g.v=g.dx=0;
     for(let j=0;j<g.ties.length;j++){
       const i=j*3;
       if(g.B){
         const q=g.ties[j]*g.dx;
         const x=g.pos[i]-g.A,z=g.pos[i+2]-Z;
         g.attr.setXYZ(j,g.pos[i]+q*(g.sx-.54*x),g.pos[i+1]-.72*q,g.pos[i+2]+q*(g.sz-.54*z));
       }else g.attr.setXYZ(j,g.pos[i]+g.k*g.weights[j]*g.dx,g.pos[i+1],g.pos[i+2]);
     }
     g.attr.needsUpdate=true;
   }
 }
 // Only the camera looks at the free flight. Aim never reads the camera
 // correction, a hoop position or a predicted score.
 function basketPitch(cam,p,fp,dt){
   const a=AmberBall.aim(s,p,look,lift,charge,s.b);
   const X=-sin(cam.rotation.y),D=-cos(cam.rotation.y);
   const v=max(.01,a.vx*X+a.vz*D),h=a.y-cam.position.y;
   const d=max(.4,(a.x-cam.position.x)*X+(a.z-cam.position.z)*D);
   const end=AmberBall.guideDuration(s,a);
   // The top on screen is the tangent from the eye, before the physical apex.
   const t=clamp((sqrt(max(0,d*d+2*v*(a.vy*d-v*h)/a.g))-d)/v,0,end);
   const high=atan2(h+t*(a.vy-a.g*t*.5),d+v*t);
   const low=min(atan2(h-.20,d),atan2(h+end*(a.vy-.5*a.g*end),d+v*end));
   const half=cam.fov*PI/360;
   const ground=atan2(.06-cam.position.y,d+v*end);
   const first=min(.12+.39*(.122-lift),ground+half*.91);
   const nominal=(-lift+.09)*(1-fp)+fp*first;
   const pad=max(half*.86,(high-low)*.5);
   const target=clamp(nominal,high-pad,low+pad);
   // Ease corrections, while keeping fast changes of height inside the frame.
   const limit=max(half*.936,pad);
   const pitch=clamp(damp(s.framePitch??target,target,18,dt),high-limit,low+limit);
   const needed=max(high-pitch,pitch-low);
   if(needed>half*.934){
     cam.zoom=Math.tan(half)/Math.tan(min(1.16,needed/.934));
     cam.updateProjectionMatrix();
   }
   return pitch;
 }
 function updateCam(cam,p,dt,fp,allow,effects){
   if(cam.zoom!==1){cam.zoom=1;cam.updateProjectionMatrix()}
   const track=allow&&effects&&s&&s.state==='flight'&&s.B&&s.age<1.6&&!s.dunk;
   eye=damp(eye,s?.view&&allow?1:0,12,dt);
   if(s)s.stance=damp(s.stance||0,allow&&(s.view||charge>0)&&playable(p)?1:0,14,dt);
   if(s&&(eye>.002||s.stance>.002)){
     const court=s.B,shoulder=max(eye,s.stance*(court?.59:.84));
     // Look diagonally across the plane of the shot, so rise and fall cannot
     // collapse into the same vertical line. Only a small lean in first person.
     const range=hypot(cam.position.x-p.x,cam.position.z-p.z);
     const width=cam.aspect*Math.tan(cam.fov*PI/360)*(range+.92);
     const side=court?min(3.16,cam.aspect*1.96,width*.81):min(3.74,cam.aspect*2.2);
     const shift=shoulder*(1-fp)*side
       +(court?-s.stance*fp*min(.49,cam.aspect*.36):eye*fp*min(.49,cam.aspect*.32));
     cam.position.x+=cos(look)*shift;
     cam.position.z+=sin(look)*shift;
     cam.position.y+=shoulder*(1-fp)*(court?.48:.12);
     cam.rotation.y+=atan2(shift,court?17.4-6.8*fp:19);
     if(court){
       if(s.view&&s.state==='held')s.framePitch=basketPitch(cam,p,fp,dt);
       cam.rotation.x+=smooth(eye*1.48)*((s.framePitch??-lift)+lift);
     }else cam.rotation.x+=eye*(.018-fp*.253);
   }
   if(s&&eye<.002)s.framePitch=null;
   const target=track?smooth(s.age/.35)*(1-smooth((s.age-1.11)/.49)):0;
   liftCam=damp(liftCam,target&&s?min(.168,(s.b.y-p.y)*.019)*target:0,9,dt);
   if(allow)cam.rotation.x+=liftCam;
   // Swing out just enough to see the hands on the rim while hanging.
   const showDunk=allow&&effects&&s?.B&&(s.state==='dunk'||s.hang>0);
   swing=damp(swing,showDunk?1:0,showDunk?11:7,dt);
   if(swing>.001&&allow){
     const u=swing*(1-fp);
     const along=new T.Vector3(cos(look),0,sin(look));
     cam.position.addScaledVector(along,u*1.78);cam.position.y+=.74*u;
     cam.rotation.y+=u*.29;cam.rotation.x-=.081*u;
   }
   cam.updateMatrixWorld();
 }
 let liftCam=0,swing=0;
 function posture(p){
   p.sportFace='';p.sportActive=!!s&&s.state!=='offer';
   p.sportLean=p.sportActive&&!p.converse?(s.stance||0):0;
   if(s&&s.state!=='offer'){
     p.sportFace=s.reward>.1?'joy':s.reward<-.1?'bored':charge>.08||s.view?'mad':s.play&&s.B&&s.state==='held'?'look':'';
   }
 }
 function renderBall(p,t,dt,fp,phone){
   const {npc,state,B,b}=s,mesh=npc.ball;
   const hold=state==='held',slamming=state==='dunk'||s.hang>0;
   const hands=fp?avatar.fpsHands:avatar.hands;
   const showGrip=hold&&!phone,shoot=s.shotPose>0&&!phone;
   if(fp&&hold&&!phone){
     vector.set(.34,-.326+(B?(b.y-p.y-.71)*.14:0),-.865);
     camera.localToWorld(vector);
     if(B)vector.lerp(b,s.raise*(s.view?smooth(eye*1.44):1));
     mesh.scale.setScalar(.693);
   }else{
     vector.set(b.x,b.y,b.z);
     mesh.scale.setScalar(state==='flight'&&s.shot.fromEye?.693+.307*smooth(s.age/.105):1);
   }
   if(hold&&fp&&!phone){
     vector.y=max(s.r+.048,vector.y);
     mesh.position.copy(vector);
   }else if(hold&&!(B&&s.raise===1))mesh.position.lerp(vector,1-Math.exp(-dt*29));
   else mesh.position.copy(vector);
   if(hold&&B&&!phone)s.grip=mesh.position;
   if(B){
     mesh.rotation.x+=dt*(state==='flight'?8:2+b.vz);
     mesh.rotation.z-=dt*(s.play&&hold?14:b.vx);
   }else if(!hold&&state!=='catch'){
     const speed=hypot(b.vx,b.vz);
     if(speed>.045){
       vector.set(b.vz/speed,0,-b.vx/speed);
       mesh.rotateOnWorldAxis(vector,dt*min(speed/s.r,b.y<s.r+.08?32:9));
     }else if(state==='throw')mesh.rotation.z-=s.side*dt*6;
   }
   const v=npc.spot;v.position.set(mesh.position.x,.058,mesh.position.z);v.scale.setScalar(max(.24,.56-mesh.position.y*.042));
   const show=!phone&&!p.converse;
   if(show){
     const u=s.shotPose/(B?.43:.34),R=s.reward;
     const waving=R>0?sin(PI*clamp(R/1.42,0,1)):0;
     const cast=sin(PI*clamp(u,0,1));
     hands.forEach((h,i)=>{
       const k=i?1:-1;
       if(showGrip&&(B?s.raise>.01||i===1:i===1)){
         if(fp){
           local.copy(mesh.position);h.parent.worldToLocal(local);
           local.x+=k*.161;local.y-=.036;local.z+=.044;
         }else{
           local.copy(mesh.position);h.parent.worldToLocal(local);
           if(B&&s.raise>.01){local.x+=k*.236;local.y-=.088;local.z-=.043}
           else if(B){local.y+=s.play?-.345:.138+min(.28,(1.08-(b.y-p.y))*.32);local.x-=.081}
           else{local.x+=.198;local.y-=.093}
         }
         h.position.lerp(local,i?1:clamp(s.raise*1.6,0,1));
       }else if(slamming&&(i||s.variant===1)){
         const arrive=state==='dunk'?smooth((s.age-.148)/.18):1;
         local.set(s.f.x+s.side*(rim-.544),H+.093,Z+k*.38);
         local.lerp(mesh.position,1-arrive);h.parent.worldToLocal(local);
         h.position.lerp(local,.99);h.scale.multiplyScalar(1+.22*arrive);
       }else if(shoot&&(B||i)){
         if(fp)local.set(k*.126,B?.115:-.28,-.89);
         else local.set(k*.172,B?.86:-.529,B?.831:.986);
         h.position.lerp(local,cast);h.scale.multiplyScalar(1+cast*(B?.18:.61));
       }else if(!B&&charge&&i){
         local.set(fp?.26:.67,fp?-.19:-.04,fp?-.41:-.43);
         h.position.lerp(local,charge);h.scale.multiplyScalar(1+.47*charge);
       }else if(R>0){
         const pose=s.run%3;
         h.position.y+=waving*(fp?.199:pose===1&&i?.43:1.04);
         h.position.x+=k*.111*sin(t*16)*waving;
         if(pose===2&&!fp)h.position.x-=k*(.33+.191*sin(t*21))*waving;
       }else if(R<0)h.position.y-=abs(R)*.18;
     });
     if(B&&s.hang>0&&!fp)avatar.body.rotation.x+=sin(s.hang*PI/.245)*.091;
     if(!fp&&R>0&&!slamming&&p.grounded){
       avatar.body.rotation.z+=waving*.126*sin(t*13);
       avatar.body.position.y+=waving*.094*abs(sin(t*13));
     }
     if(!B&&!hold&&s.shotPose>0&&!fp)avatar.body.rotation.x+=cast*.416;
     if(!B&&charge&&!fp)avatar.body.rotation.y-=charge*.24;
     if(!B&&state==='loose'&&p.clock-s.lastDribble<.28&&!fp){
       const w=sin((p.clock-s.lastDribble)*PI/.28);
       avatar.feet[p.step].position.z+=.198*w;
     }
   }
 }
 function shake(t){
   return charge===1?.71*sin(t*63)+.32*sin(t*97):0;
 }
 // Keep the last grip position during fade-out, otherwise the gauge chases the shot.
 const arc={amount:0,x:0,y:0,size:0};
 function powerArc(t,dt,show){
   if(show){
     const mesh=s.npc.ball;
     local.copy(mesh.position).applyMatrix4(camera.matrixWorldInverse);
     const depth=-local.z,r=s.r*mesh.scale.x;
     if(depth<=r+.02)show=false;
     else{
       const d2=depth*depth-r*r,f=camera.projectionMatrix.elements[5]*innerHeight*.5;
       arc.x=innerWidth*.5+f*local.x*depth/d2;
       arc.y=innerHeight*.5-f*local.y*depth/d2;
       const radius=f*r*sqrt(d2+local.x*local.x+local.y*local.y)/d2;
       arc.size=max(32,radius+10)*120/52;
       meter.classList.toggle('full',charge===1);
       fill.setAttribute('d','M8 60 A52 52 0 0 1 '+(60-52*cos(PI*charge))+' '+(60-52*sin(PI*charge)));
     }
   }
   if(!show&&!arc.amount)return;
   arc.amount=clamp(arc.amount+dt*(show?1/.16:-1/.21),0,1);
   meter.hidden=arc.amount===0;
   const u=smooth(arc.amount),scale=.78+.22*u;
   const x=arc.x-arc.size*.5+(show?shake(t)*1.25:0);
   const y=arc.y-arc.size*.5+(1-u)*7+(show?shake(t+.157):0);
   meter.style.opacity=String(u);
   meter.style.width=arc.size+'px';
   meter.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
 }
 function sight(p,t,enabled){
   // Reveal the guide as the ball settles into the shooting stance.
   reveal.value=s.B?smooth((eye-.649)/.26):1;
   guide.visible=!!(enabled&&s.view&&reveal.value&&playable(p)&&!dunkable(p));
   shade.visible=guide.visible&&s.B;
   if(!guide.visible)return;
   const a=AmberBall.aim(s,p,look,lift,charge,s.grip);
   const duration=AmberBall.guideDuration(s,a);
   if(shade.visible){
     span.value=duration*hypot(a.vx,a.vz);
     shade.position.set(a.x+a.vx*duration*.5,.058,a.z+a.vz*duration*.5);
     shade.rotation.y=-look;shade.scale.z=span.value+1;
   }
   const size=Math.tan(camera.fov*PI/360)*.0113/camera.zoom;
   // Screen-space arc length keeps the moving dashes evenly spaced in both views.
   let x=0,y=0,length=0;
   for(let j=0;j<=steps;j++){
     const u=j/steps,d=duration*u;
     point.set(a.x+a.vx*d,max(s.r+.045,a.y+a.vy*d-a.g*d*d*.5),a.z+a.vz*d);
     ray.subVectors(camera.position,point);
     tangent.set(a.vx,a.vy-a.g*d,a.vz);
     across.crossVectors(ray,tangent).normalize().multiplyScalar(size*ray.length()*(1-.44*u));
     // Visual vibration only, pinned to the origin and independent of shot velocity.
     if(charge===1)point.addScaledVector(across,.46*shake(t+u*.026)*smooth(u*7));
     vertices.setXYZ(2*j,point.x-across.x,point.y-across.y,point.z-across.z);
     vertices.setXYZ(2*j+1,point.x+across.x,point.y+across.y,point.z+across.z);
     point.project(camera);
     if(j)length+=hypot((point.x-x)*camera.aspect,point.y-y);
     x=point.x;y=point.y;
     arcUV.setX(2*j,length);arcUV.setX(2*j+1,length);
   }
   extent.value=max(.001,length);
   elapsed.value=t;glow.value=.5-.5*cos(PI*charge);vertices.needsUpdate=arcUV.needsUpdate=true;
 }
 let eyeView=false;
 function benchPoint(out,ball,r,p,t){
   out.copy(ball).applyMatrix4(camera.matrixWorldInverse);
   const depth=max(.05,-out.z);
   out.applyMatrix4(camera.projectionMatrix);
   out.y+=camera.projectionMatrix.elements[5]*r/depth+(32+5*sin(t*4))/innerHeight;
   if(!eyeView){
     // Si Amber masque le ballon, remonter les deux repères ensemble.
     local.set(p.x,p.y+2.18,p.z).project(camera);
     const gap=abs(out.x-local.x)*camera.aspect;
     out.y+=max(0,local.y-out.y)*(1-smooth((gap-.2)/.16))
   }
   return out
 }
 function draw(p,t,dt,fp,phone,enabled){
   eyeView=fp;
   spring(dt);
   const spare=enabled&&nearbyBall(p);
   const get=!!spare||enabled&&canTake(p)&&!s.view&&!charge;
   pin.hidden=!get;
   if(get){
     if(spare)benchPoint(point,spare.ball.position,spare.npc.field.r,p,t);
     else{
       point.copy(s.npc.ball.position);
       point.y+=.604+.035*sin(t*4);point.project(camera)
     }
     if(point.z>1||point.z< -1)pin.hidden=true;
     pin.style.left=clamp(.5+.5*point.x,.055,.945)*100+'%';pin.style.top=clamp(.5-.5*point.y,.1,.9)*100+'%';
   }
   if(!s){powerArc(t,dt,false);return get}
   if(s.state!=='offer')renderBall(p,t,dt,fp,phone);
   star.visible=!s.B&&s.state!=='offer';
   if(star.visible){star.position.set(s.f.x+s.side*goal,4.01+.095*sin(t*3),Z);star.rotation.y=t*1.8}
   winTime=max(0,winTime-dt);message.hidden=!winTime;
   const charging=enabled&&charge>.009&&playable(p);
   powerArc(t,dt,charging);
   if(charging&&!fp&&!s.first&&charge>.35&&Math.random()<dt*29){
     const a=Math.random()*2*PI,b=s.npc.ball.position;
     fx.bit(b.x+.297*sin(a),b.y,b.z+.297*cos(a),sin(a)*.35,1.3,cos(a)*.35,.043,.25,0xffdb71,3,1,0,true);
   }
   sight(p,t,enabled);
   return get;
 }
 return {players,landmarks,offer,finish,draw,drop,take,playable,before,tick,posture,updateCam,
   get state(){return s},get active(){return !!s&&s.state!=='offer'},get aiming(){return eye}};
}
