'use strict';
// Une pause sur les vrais bancs de la place. Le point de départ sert aussi
// de point de sortie, même au milieu de l'animation ou sur un terrain en pente.
function AmberBancs(T,world,scene,camera,avatar,audio,event=()=>{}){
 const {clamp,angle,damp}=SnowMotion,{cos,sin,PI,min,max,abs}=Math;
 const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x)),mix=(a,b,u)=>a+(b-a)*u;
 const benches=world.objects.filter(o=>o.kind==='bench');
 const texture=AmberHiver.sheet(T,46,26,(rect)=>{
   const ink='#382138',paper='#fff1c8';
   function tile(x,y,w,h,c){rect(x+2,y,w-4,h,c);rect(x,y+2,w,h-4,c)}
   tile(0,0,46,26,ink);tile(2,2,42,21,'#e47955');tile(2,2,42,19,paper);
   rect(8,6,3,11,ink);for(const y of [6,10,15])rect(10,y,y===10?5:7,2,ink);
   rect(21,5,1,13,'#eaaf84');
   for(const i of [25,29,33]){rect(i+1,4,1,2,'#ac6373');rect(i,6,1,2,'#ac6373')}
   rect(34,10,6,5,'#aa3751');rect(35,11,3,3,paper);
   tile(25,9,11,8,'#ce3c50');rect(25,9,11,2,'#993441');
   rect(29,12,3,2,paper);rect(30,14,1,1,paper);rect(24,17,14,1,ink);
 });
 const tag=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false}));
 tag.visible=false;scene.add(tag);let tagLevel=0,last=null,state=null;
 function find(p){
   if(p.indoor||!p.grounded||p.dash||p.punch||p.slide||p.smash||p.speed>10.9)return null;
   for(const b of benches){
     const x=p.x-b.x,z=p.z-b.z;
     const lateral=x*b.c-z*b.s,front=-x*b.s-z*b.c;
     if(abs(lateral)<1.9&&front<2.1&&front>-.15&&abs(b.top-p.y)<1.29)return b;
   }
   return null;
 }
 function marker(p,enabled,dt,t){
   const b=enabled&&!state&&find(p);
   if(b&&last!==b){tagLevel=0;last=b}
   tagLevel=damp(tagLevel,b?1:0,b?17:24,dt);
   tag.visible=enabled&&!!last&&tagLevel>.022;
   if(tag.visible){
     const d=clamp(camera.position.distanceTo(tag.position)*.00845,.046,.078);
     tag.position.set(last.x,last.top+.988+.06*sin(3.82*t)+.21*tagLevel,last.z);
     const size=(.19+.81*tagLevel)*d;
     tag.scale.set(10.35*size,5.85*size,1);tag.material.opacity=tagLevel;
   }
   return !!b;
 }
 const sideOf=b=>b.kind==='sofa'?0:b.sideline?.448:1.034;
 function use(p,seat=null){
   if(state){state.leaving=true;return true}
   const b=seat||find(p);if(!b)return false;
   state={b,x:p.x,z:p.z,y:p.y,base:p.ground,object:p.object,face:p.face,amount:0,age:0,sip:0,next:2.08,level:1,startLevel:1,refill:0,steam:0,leaving:false};
   Object.assign(p,{vx:0,vz:0,vy:0,speed:0,walk:0,idle:0,sit:0,turn:0,low:0,lowTime:0,pivot:0,punchQ:0,
     jumpQ:0,windup:0,attackHold:0,impact:0,flipTime:0,slide:false,chain:0,chainWindow:0,bounce:0});
   if(b.kind==='bench')event('banc',b.x+','+b.z);
   audio.fx('bench');return true;
 }
 function sip(p){
   if(!state||state.leaving||state.amount<.99||state.sip>0||state.refill>0||p.hi)return;
   if(!state.level){
     state.refill=1.414;state.next=state.age+4.78;audio.fx('cocoaRefill');
     return;
   }
   state.startLevel=state.level;state.sip=1.53;state.next=state.age+7.8;audio.fx('cocoa');
 }
 function end(p){
   if(!state)return;
   const o=state;
   Object.assign(p,{x:o.x,y:o.y,z:o.z,ground:o.base,object:o.object,sit:0,idle:0,rest:0,drink:0,
     cup:0,chair:null,goal:p.face,anim:'idle',grounded:true});
   state=null;
 }
 function tick(p,input,dt){
   const o=state;if(!o)return false;
   const b=o.b;
   if(input.jump||input.dash){
     if(o.amount>.65){
       const face=p.face;
       end(p);p.x=b.x-.33*b.s;p.z=b.z-.33*b.c;p.ground=p.y=b.top;p.object=b;p.face=p.goal=face;
     }else end(p);
     return false;
   }
   if(Math.hypot(input.x,input.z)>.1||input.low)o.leaving=true;
   o.amount=clamp(o.amount+dt*(o.leaving?-4.1:2.37),0,1);
   if(!o.amount&&o.leaving){end(p);return false}
   o.age+=dt;p.clock+=dt;p.idle=0;p.dashCD=max(0,p.dashCD-dt);
   o.steam=max(0,o.steam-dt);
   if(input.phone||p.hi)o.sip=0;
   else if(!o.leaving&&o.age>o.next)sip(p);
   if(o.sip>0){
     o.sip=max(0,o.sip-dt);
     // Une gorgée dure un quart de tasse, seulement lorsqu’elle atteint les lèvres.
     const before=o.level;
     o.level=min(before,max(0,o.startLevel-.25*ease((1.068-o.sip)/.545)));
     // Même si une gorgée est interrompue en ouvrant le téléphone,
     // ne pas oublier le fond de la tasse ni compter deux fois la fin.
     if(before>0&&o.level<.001){
       o.level=0;o.steam=1.896;event('chocolat');
     }
   }
   if(o.refill>0){
     o.refill=max(0,o.refill-dt);o.level=ease((1.246-o.refill)/.907);
   }
   const from=ease(o.amount),hop=sin(PI*from),shift=sideOf(b);
   // Porto utilise le milieu et le côté gauche. Amber laisse une place à côté d'elle.
   p.x=mix(o.x,b.x+shift*b.c-.264*b.s,from);
   p.z=mix(o.z,b.z-shift*b.s-.264*b.c,from);
   p.y=mix(o.y,b.top-.11,from)+.333*hop;
   if(b.kind==='sofa')p.y-=.054*ease((o.amount-.24)/.76);
   p.ground=mix(o.base,b.top,from);p.object=b;p.chair=b;
   p.goal=p.face=o.face+angle(b.yaw+PI-o.face)*from;
   p.sit=p.rest=ease((o.amount-.24)/.76);
   p.drink=ease((1.53-o.sip)/.48)*ease(o.sip/.46);
   p.cup=ease((o.amount-.62)/.38);p.anim='sit';
   return true;
 }

 // Mug émaillé, chocolat, biscuit à la cannelle, guimauves et motif de houx.
 const cup=new T.Group(),utensils=new T.Group();cup.add(utensils);
 const cocoa=new T.Group(),foam=new T.Group();cup.add(cocoa);cocoa.add(foam);
 const box=new T.BoxGeometry(),puff=new T.DodecahedronGeometry(1),glaze=0xfff0cc,red=0xc63048;
 function part(g,c,x,y,z,w=1,h=1,d=1){
   const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,flatShading:true}));
   m.position.set(x,y,z);m.scale.set(w,h,d);utensils.add(m);return m;
 }
 // Profil continu du pied, de l’émail et de l’intérieur de la tasse ouverte.
 const spin=(points,color)=>part(new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),12),color,0,0,0);
 spin([[0,-.139],[.135,-.139],[.145,-.113],[.179,.126],[.179,.145]],red);
 spin([[0,-.153],[.129,-.153],[.142,-.139],[.142,-.119]],glaze);
 spin([[.177,.122],[.186,.127],[.186,.146],[.18,.157],[.159,.157],[.156,.146],[.12,-.107],[0,-.107]],glaze);
 part(new T.TorusGeometry(.098,.032,5,8,PI),red,-.156,.012,0).rotation.z=PI/2;
 const surface=part(new T.CylinderGeometry(.156,.152,.006,12),0x642e24,0,0,0);
 cocoa.add(surface);
 for(let j=0;j<3;j++){
   const a=j*2.39;
   const sweet=part(box,0xffefd7,.083*sin(a),.018,.074*cos(a),.059,.039,.052);
   sweet.rotation.set(.23,a,.16);foam.add(sweet);
 }
 for(let j=0;j<11;j++){
   const a=j*2.81,r=.129+.008*cos(j*1.72);
   const bubble=part(puff,j%3?0xc47743:0xffe6a8,r*sin(a),.004,r*cos(a),.016,.005,.009);
   bubble.rotation.y=a;foam.add(bubble);
 }
 AmberAtelier.rigid(foam);
 const stick=new T.CylinderGeometry(.019,.019,.431,7);
 part(stick,0xba6640,.083,.122,-.027).rotation.z=-.42;
 for(let j=0;j<3;j++)part(box,0xffae5f,.12+j*.026,.203+j*.059,-.012,.045,.017,.024).rotation.z=-.12;
 for(const side of [-1,1]){
   part(puff,0x277567,side*.063,.024,.153,.069,.037,.023).rotation.z=side*.45;
   part(puff,0xffbd3f,side*.026,-.011,.168,.03,.031,.019);
 }
 AmberAtelier.rigid(utensils);
 const flecks=Array.from({length:6},(_,i)=>{
   const m=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:i%2?0xffd25c:0xfff6cf}));
   cup.add(m);return m;
 });
 const curls=Array.from({length:4},()=>{
   const mat=new T.MeshBasicMaterial({color:0xfff7e5,transparent:true,depthWrite:false});
   const q=new T.Mesh(puff,mat);cup.add(q);return q;
 });
 // À la dernière gorgée, la vapeur dessine un petit cœur vanille.
 const sugar=AmberHiver.sheet(T,13,12,(r)=>{
   const rows=['..ooo...ooo..','.owwwo.owwwo.','owwwwwowwwwwo','owhhwwwwwwwwo',
     'owhwwwwwwwwwo','owwwwwwwwwwwo','.owwwwwwwwwo.','..owwwwwwwo..',
     '...owwwwwo...','....owwwo....','.....owo.....','......o......'];
   rows.forEach((row,y)=>[...row].forEach((c,x)=>{
     if(c!=='.')r(x,y,1,1,c==='o'?'#ff8b79':c==='h'?'#ffffff':'#fff0c7');
   }));
 });
 const heart=new T.Sprite(new T.SpriteMaterial({map:sugar,depthWrite:false,transparent:true,toneMapped:false}));
 heart.visible=false;cup.add(heart);
 const at=new T.Vector3(),hand=new T.Vector3();
 function pose(p,t,fp,phone){
   const show=(p.cup||0)*(1-ease(phone*2));
   cup.visible=show>.02;
   if(!cup.visible)return;
   const amount=state?.level??1,refill=state?.refill||0;
   const k=p.drink||0,s=sin(t*2.1),parent=fp?avatar.eyeHands:avatar.body;
   if(cup.parent!==parent)parent.add(cup);
   const f=clamp(camera.aspect*1.12,.54,1);
   if(fp){
     cup.position.set((.119-.098*k)*f,-.164+.071*k+.006*s,-.568+.197*k);
     cup.scale.setScalar(show*.54);cup.rotation.set(.306+.372*k+.103*(1-amount),.09,-.049);
   }else{
     cup.position.set(-.061-.035*k,-.106+.294*k+.012*s,.628+.027*k);
     cup.scale.setScalar(show);cup.rotation.set(-.067-(.56+.106*(1-amount))*k,.12,-.061);
   }
   const level=mix(-.098,.124,amount),r=(.121+.142*(level+.107))/.156;
   cocoa.visible=amount>.002;cocoa.position.y=level;
   cocoa.scale.set(r,1,r);foam.rotation.y=.076*t+.33*k;
   foam.position.y=.003*sin(t*4.27+k*2.32);foam.scale.y=ease(amount*7);
   // Quelques éclats qui retombent dans le chocolat quand la tasse se remplit.
   for(let j=0;j<flecks.length;j++){
     const m=flecks[j],u=(1.414-refill-j*.119)/.687,a=j*2.4+t*3.71;
     m.visible=refill>0&&u>0&&u<1;if(!m.visible)continue;
     m.position.set(.103*cos(a),.44-.285*u,.103*sin(a));
     const w=sin(u*PI)*.019;m.scale.set(w,.032*sin(u*PI),w);
   }
   const breath=1-(state?.steam||0)/1.896;
   heart.visible=breath>.226&&breath<1&&show>.6;
   if(heart.visible){
     const u=(breath-.226)/.774,open=ease(u*4.4),drift=sin(PI*u);
     const size=(.239+.067*drift+.024*sin(u*PI*5))*open*(fp?.55:1);
     heart.position.set((fp?.208:.934)*sin(u*1.824),.21+u*(fp?.645:1.04),fp?-.08:.257*drift);
     heart.scale.set(size,.921*size,1);
     heart.material.rotation=sin(u*7.52)*.122;
     heart.material.opacity=.92*open*(1-ease((u-.61)/.39));
   }
   const hands=fp?avatar.fpsHands:avatar.hands;
   for(let j=0;j<2;j++){
     if(j&&p.hi)continue;
     const side=j?1:-1,target=hands[j];
     hand.set(side*(j?.215:.248),-.032,fp?.023:.012).multiplyScalar(fp?.54:1).applyQuaternion(cup.quaternion).add(cup.position);
     target.position.lerp(hand,show);
   }
   for(let j=0;j<curls.length;j++){
     const m=curls[j],u=(t*.83+j/4)%1;
     at.set(.05*sin(t*3+u*5)+.055*cos(j),.193+.39*u,.037*sin(j*2.1));
     m.position.copy(at);m.scale.setScalar(.024+.05*u);m.scale.y*=1.28;
     m.material.opacity=.42*sin(PI*u)*(1-k*.7)*ease(amount*2.683);
   }
 }
 // Un profil par siège fixe. Repérer le dossier, les murs et les poteaux
 // une seule fois, puis ménager une approche douce de chaque côté.
 const profiles=new WeakMap(),steps=72,radian=2*PI/steps;
 function profile(b,world){
  const orbit=world.orbit||world.cameraDistance,shift=sideOf(b);
  const x=b.x+shift*b.c-.264*b.s,z=b.z-shift*b.s-.264*b.c;
  const y=b.top+(b.kind==='sofa'?1.396:1.45);
  const lift=new Float32Array(steps);
  for(let i=0;i<steps;i++){
   const yaw=i*radian,dx=-sin(yaw),dz=cos(yaw);
   const clear=a=>orbit(x,y,z,dx*cos(a),sin(a),dz*cos(a),2.85)>=2.54;
   let lo=-.18+.31*max(0,cos(yaw+b.yaw)),hi=1.42;
   if(clear(lo)){lift[i]=lo;continue}
   for(let j=0;j<7;j++){
    const a=(lo+hi)*.5;
    if(clear(a))hi=a;else lo=a
   }
   lift[i]=hi
  }
  // Étaler le changement sur les angles voisins au lieu de sauter
  // au premier contact de la caméra avec un obstacle étroit.
  const smooth=lift.map((a,i)=>{
   for(let j=0;j<steps;j++){
    const gap=abs(i-j);
    a=max(a,lift[j]-max(0,min(gap,steps-gap)-1)*.142)
   }
   return a
  });
  profiles.set(b,smooth);return smooth
 }
 function angleFor(p,yaw,pitch,world,first){
  if(!p.rest||first>=.65)return pitch;
  const angles=profiles.get(p.chair)||profile(p.chair,world);
  const t=(yaw/radian%steps+steps)%steps,i=Math.floor(t);
  const limit=mix(angles[i],angles[(i+1)%steps],t-i);
  return mix(pitch,max(pitch,limit),ease(p.rest*1.6)*ease(1-first/.65))
 }
 return {get seat(){return state?.b},get active(){return !!state},end,marker,use,sip,tick,pose,angleFor};
}
