'use strict';
// Jeu de neige indépendant du combat et des sports. Les positions physiques et
// le point de chute sont évalués sur la même parabole, sans correction de visée.
function AmberNeige(T,scene,world,camera,avatar,village,fx,audio,event=()=>{}){
 const {sin,cos,min,max,PI,hypot,abs}=Math,{angle,ground,clamp,damp}=SnowMotion;
 const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x));
 const root=new T.Group();scene.add(root);
 const frost=new T.MeshLambertMaterial({color:0xf9fcff,emissive:0x2a233e,flatShading:true});
 const geo=new T.IcosahedronGeometry(1,1);
 function boule(parent){
   const b=new T.Mesh(geo,frost);b.visible=false;parent.add(b);return b;
 }
 const handBall=boule(avatar.body),eyeBall=boule(avatar.eyeHands);
 const snowmen=world.objects.filter(o=>o.kind==='snowman');
 const palette=[0xff777b,0x68eff5,0xffd964,0xec9bff];
 const notes=[784,988,1175,1568];
 const badges=snowmen.map((snow,i)=>{
   const group=new T.Group();root.add(group);group.position.set(snow.x,snow.bottom,snow.z);
   group.rotation.y=snow.yaw;group.visible=false;
   const bulb=new T.MeshBasicMaterial({color:palette[i]});
   const beads=[];
   for(let j=0;j<3;j++){
     const m=new T.Mesh(geo,bulb);
     m.position.set(0,.87+j*.285,j?.51:.663);m.scale.setScalar(.078);
     beads.push(m);group.add(m);
   }
   return {group,beads,lit:false,age:0};
 });
 let ready=0,charge=-1,follow=0,cool=0;
 const inFlight=[],reserve=[],dust=[];
 const point=new T.Vector3(),vec=new T.Vector3(),shot={},guide={};
 const splashGeo=new T.DodecahedronGeometry(1);
 const token=AmberHiver.sheet(T,32,32,rect=>{
   // Cristal à centre ouvert. Le contour reste net sur la neige comme dans les arbres.
   for(const [w,col] of [[5,'#432d5d'],[3,'#fff9d6']]){
     for(let i=0;i<4;i++){
       const a=i*PI/2,c=cos(a),s=sin(a);
       const dot=(x,y,n)=>rect(Math.round(15.5+c*x-s*y-(n-1)/2),Math.round(15.5+s*x+c*y-(n-1)/2),n,n,col);
       for(let k=6;k<=12;k++)dot(0,k,w);
       dot(2,9,w);dot(-2,9,w);dot(6,6,w);
     }
   }
   rect(14,14,4,4,'#e55253');
 });
 const sight=new T.Sprite(new T.SpriteMaterial({map:token,depthTest:true,depthWrite:false,transparent:true,toneMapped:false}));
 sight.visible=false;root.add(sight);
 function start(p){
   if(charge>=0||cool>0||p.indoor||!p.grounded||p.dash||p.slide||p.punch||p.smash||p.chair||p.sportActive||p.converse||p.dressing)return false;
   if(AmberPark.surface(p.x,p.z)||p.object&&!['snow','bench','gift'].includes(p.object.kind))return false;
   p.idle=0;charge=0;follow=0;audio.fx('pack');
   for(let j=0;j<7;j++){
     const a=j*.8976;
     fx.bit(p.x+.31*sin(a),p.y+.04,p.z+.31*cos(a),.21*sin(a),1.69+.66*cos(a),.21*cos(a),.056,.29,0xf5f2ff,7);
   }
   return true;
 }
 function cancel(){charge=-1;follow=0;sight.visible=handBall.visible=eyeBall.visible=false}
 function aim(out,p,yaw,pitch){
   const power=ease(charge/.88),a=clamp(.268-pitch*.86,-.89,1.26);
   const v=12.9+power*7.9,d=cos(a)*v,s=sin(yaw),c=cos(yaw);
   out.x=p.x+.343*c+s*.428;out.y=p.y+1.288-.234*p.low;out.z=p.z+.343*s-c*.428;
   out.vx=d*s-c*.042*d;out.vy=v*sin(a);out.vz=-d*c-s*.042*d;
   out.r=.142+.066*power;
 }
 function release(p,yaw,pitch){
   if(charge<0)return;
   if(p.indoor||p.smash||p.slide){cancel();return}
   const b=reserve.pop()||{mesh:boule(root)};
   aim(b,p,yaw,pitch);b.age=b.mark=0;
   b.mesh.visible=true;b.mesh.position.set(b.x,b.y,b.z);b.mesh.scale.setScalar(b.r);
   inFlight.push(b);audio.fx('fling',charge);
   charge=-1;follow=.392;cool=.431;sight.visible=handBall.visible=eyeBall.visible=false;
 }
 // Limiter les pas à une fraction du diamètre évite de traverser un poteau.
 function contact(b,from,to,result,actors){
   const n=max(1,Math.ceil((to-from)*99));
   result.obj=result.npc=null;
   for(let i=1;i<=n;i++){
     const t=from+(to-from)*i/n;
     const x=result.x=b.x+b.vx*t,y=result.y=b.y+(b.vy-9.2*t)*t,z=result.z=b.z+b.vz*t;
     if(y<=ground(x,z)+b.r*.72)return true;
     if(t>.02){
       for(const npc of actors){
         if(npc.hidden)continue;
         const q=npc.n;
         if(abs(q.x-x)<.87&&abs(q.z-z)<.87&&y>q.y&&y<q.y+2.54-.68*q.sitting&&hypot(q.x-x,q.z-z)<.53+b.r){
           result.npc=npc;return true;
         }
       }
     }
     for(const o of world.near(x,z)){
       if(o.bottom>y+b.r||o.top+o.roof+b.r<y)continue;
       if(o.rod?world.sphere(o,result,b.r):world.intersect(o,x,z,b.r,y-b.r,y+b.r)){
         if(o.roof&&world.intersect(o,x,z,b.r).top+b.r<y)continue;
         result.obj=o;return true;
       }
     }
   }
   return false;
 }
 function puff(x,y,z,n,strong,col=0xd7e9ff){
   for(let j=0;j<n;j++){
     const a=j*2.39996,u=(.53+Math.random()*1.97)*strong;
     fx.bit(x+.023*sin(a),y,z+.023*cos(a),sin(a)*u,.63+Math.random()*3.26*strong,cos(a)*u,
       .038+.081*Math.random(),.286+Math.random()*.371,j%3?0xfefbff:col,8.35,1.18,a);
   }
 }
 function hit(q,b,t,p){
   const {x,y,z,obj:o,npc}=q,d=hypot(x-p.x,z-p.z);
   vec.set(1,0,0).applyQuaternion(camera.quaternion);
   const pan=clamp(((x-p.x)*vec.x+(z-p.z)*vec.z)/max(1,d),-.78,.78);
   const i=o?.kind==='snowman' ?snowmen.indexOf(o):-1;
   puff(x,y,z,22,1,i<0?0xc1dbff:palette[i]);
   audio.fx('splat',{gain:1/(1+d*.09),pan});
   o?.knock?.(t,fx,audio,.28,pan,1/(1+d*.106));
   if(i>=0){
     event('bonhomme',i);const m=badges[i];m.age=0;
     if(!m.lit){m.lit=true;ready++}
     audio.fx('twinkle',notes[i]);m.group.visible=true;
     if(ready===badges.length&&!friend.timer)wake(p,t);
   }else if(o?.kind==='gift'){village.parcels.ring(o,t,fx,audio);event('train')}
   else if(o?.kind==='fir'){
     for(let j=0;j<29;j++){
       const a=j*2.4,r=.5+Math.random()*1.13;
       fx.bit(x+sin(a)*r,y+1.6+Math.random()*2.2,z+cos(a)*r,sin(a)*.38,.22,cos(a)*.38,.07+Math.random()*.11,.93,0xfffff8,8.7);
     }
   }else if(npc){
     // Une réaction amicale, en dehors du système des coups.
     event('neigePNJ',npc.name||'Porto');
     if(!npc.name&&!npc.seller)event('boule');
     npc.greet?.();
   }else if(!o&&!AmberPark.surface(x,z)){
     village.cat.snow(x,z,t);
     let dot=dust.length>=9?dust.shift():null;
     if(!dot){const mesh=new T.Mesh(splashGeo,frost);root.add(mesh);dot={mesh}}
     dot.age=0;dot.mesh.position.set(x,ground(x,z)-.009,z);dot.mesh.visible=true;
     dot.mesh.rotation.y=t;dust.push(dot);
   }
 }
 function pose(p,dt,t,yaw,pitch,fp,actors,noHUD){
   handBall.visible=eyeBall.visible=sight.visible=false;
   if(charge<0&&!follow)return;
   const holding=charge>=0,raise=holding?ease(charge/.232):1-ease(1-follow/.392);
   const power=holding?ease(charge/.88):0,hand=fp?avatar.fpsHands[1]:avatar.hands[0];
   const mesh=fp?eyeBall:handBall;
   if(fp){
     const aspect=min(1,camera.aspect*1.17);
     point.set((holding?.207:.079)*aspect,-.206+.048*power+.042*raise,-.523-.157*(!holding));
   }else{
     point.set(holding?-.58-.07*power:-.282,holding?.122+.21*power:.393,holding?.193-.351*power:.806);
   }
   hand.position.lerp(point,raise);
   if(!holding)return;
   mesh.visible=true;mesh.position.copy(hand.position);mesh.position.y+=fp?.09:.212;mesh.position.z+=fp?-.016:.041;
   mesh.scale.setScalar((fp?.077:.147)*(1+.359*power)*raise);
   mesh.rotation.set(.53*t,.74*t,0);
   if(noHUD||charge<.124)return;
   aim(guide,p,yaw,pitch);
   if(!contact(guide,0,2.4,shot,actors))return;
   sight.position.set(shot.x,shot.y,shot.z);
   vec.subVectors(camera.position,sight.position);
   const distance=vec.length();
   if(distance<.55)return;
   sight.position.addScaledVector(vec,.159/distance);
   const k=clamp(distance*.048,.122,1.85)*(1+.078*sin(t*5));
   sight.visible=true;sight.scale.set(k,k,k);
   sight.material.rotation=.127*sin(t*2.1);
   sight.material.opacity=.94*ease((charge-.124)/.164);
 }

 // Petit visiteur temporaire. Pas d'IA de combat, de récompenses ni de collision.
 function spriteDeGivre(){
   const base=new T.Group(),body=new T.Group(),crystal=new T.Group(),eyes=new T.Group();
   base.add(body,crystal);body.add(eyes);root.add(base);base.visible=false;
   const snow=0xfffae7,ice=0x9cebff,ink=0x3c2557,coral=0xce3455;
   const cube=new T.BoxGeometry(),spike=new T.OctahedronGeometry(1);
   const colors=new Map();
   function part(g,shape,c,x,y,z,w,h,d,roll=0){
     if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.31,flatShading:true}));
     const m=new T.Mesh(shape,colors.get(c));g.add(m);
     m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=roll;return m;
   }
   for(let j=0;j<6;j++){
     const a=j*PI/3,s=sin(a),c=cos(a);
     part(crystal,spike,ice,s*.325,c*.325,0,.087,.237,.066,-a);
     part(crystal,spike,snow,s*.448,c*.448,.019,.055,.134,.048,-a);
     for(const side of [-1,1]){
       part(crystal,spike,ice,.387*s+side*.083*c,.387*c-side*.083*s,.014,.042,.137,.051,-a-side*.95);
     }
   }
   part(body,geo,snow,0,0,.071,.295,.286,.234);
   part(body,new T.TorusGeometry(.292,.027,5,14,PI),0x97345d,0,0,.095,1,1,1);
   for(const side of [-1,1]){
     part(eyes,cube,ink,.096*side,.037,.284,.042,.071,.022);
     part(eyes,cube,0xffffff,.097*side,.056,.298,.02,.017,.007);
     part(body,cube,0xff9789,.155*side,-.037,.265,.056,.026,.015);
     part(body,splashGeo,coral,side*.294,.016,.105,.087,.121,.113);
     part(body,splashGeo,0xffcb62,side*.324,.01,.124,.068,.071,.061);
     part(body,cube,ink,.028*side,-.018,.303,.019,.02,.016);
   }
   part(body,cube,ink,0,-.034,.303,.041,.016,.016);
   part(body,splashGeo,coral,0,-.231,.113,.237,.087,.165);
   part(body,cube,coral,.112,-.351,.145,.092,.225,.074,.24);
   part(body,cube,0xffdfad,.133,-.411,.145,.094,.035,.077,.24);
   part(body,splashGeo,0xffb52c,0,-.271,.272,.061,.061,.052);
   for(const arm of [crystal,eyes,body])AmberAtelier.rigid(arm);
   return {base,body,eyes,crystal,timer:0,velocity:new T.Vector3(),trail:0};
 }
 const friend=spriteDeGivre(),target=new T.Vector3();
 function wake(p,t){
   event('visiteur');friend.timer=120;friend.velocity.set(0,0,0);
   friend.base.position.set(p.x+.41,p.y+1.58,p.z);
   audio.fx('visitor');puff(p.x,p.y+1.71,p.z,32,1.18,0xffdb77);
   village.parcels.pulse.value=t;
 }
 function dim(){
   for(const m of badges){m.lit=false;m.group.visible=false}
   friend.base.visible=false;friend.timer=ready=0;
 }
 function visit(p,t,dt,full,fp){
   const f=friend,o=f.base;
   if(!f.timer)return;
   f.timer=max(0,f.timer-dt);
   if(!f.timer){dim();return}
   const age=120-f.timer;
   const near=p.chair?1:0,s=sin(p.face),c=cos(p.face);
   const side=1.08+sin(t*1.38)*.17,back=.37+.41*cos(t*1.04)-near*.73;
   target.set(p.x-side*c-back*s,p.y+1.595+.225*sin(t*2.85)+near*.189,p.z+side*s-back*c);
   const pos=o.position;
   if(pos.distanceToSquared(target)>52)pos.copy(target);
   const n=max(1,Math.ceil(dt*90)),h=dt/n;
   for(let j=0;j<n;j++){
     f.velocity.addScaledVector(vec.subVectors(target,pos),h*33).multiplyScalar(Math.exp(-8.14*h));
     pos.addScaledVector(f.velocity,h);
   }
   pos.y=max(ground(pos.x,pos.z)+.611,pos.y);
   o.visible=full&&pos.distanceToSquared(camera.position)>(fp?1.98:.67);
   if(!o.visible)return;
   const scale=ease(age/.48)*ease(f.timer/1.53);
   o.scale.setScalar((.82+.055*sin(t*4.14))*scale);
   o.rotation.y=Math.atan2(camera.position.x-pos.x,camera.position.z-pos.z)+.206*sin(t*1.64);
   f.body.rotation.z=.134*sin(t*3.2);
   f.crystal.rotation.z=t*.413+PI*1.33*ease(age/.95);
   f.eyes.scale.y=t%3.81<.124?.17:1;
   f.trail-=dt;
   if(f.trail<=0){
     f.trail=p.speed>2?.062:.16;
     fx.bit(pos.x,pos.y-.13,pos.z,cos(t*6)*.32,.1,sin(t*6)*.32,.051,.618,t%1>.5?0xffdd77:0xadf6ff,1.91,1.78,t,true);
   }
 }
 function update(p,t,dt,actors,show,fp){
   cool=max(0,cool-dt);follow=max(0,follow-dt);
   if(charge>=0){charge=min(charge+dt,1);p.idle=0}
   for(let j=inFlight.length-1;j>=0;j--){
     const b=inFlight[j];
     const prev=b.age;b.age+=dt;
     const stop=contact(b,prev,b.age,shot,actors);
     if(stop||b.age>3.1){
       if(stop)hit(shot,b,t,p);
       b.mesh.visible=false;reserve.push(b);inFlight.splice(j,1);
     }else{
       b.mesh.position.set(shot.x,shot.y,shot.z);b.mesh.rotation.x+=dt*8;
       b.mark-=dt;
       if(b.mark<=0){b.mark=.039;fx.bit(shot.x,shot.y,shot.z,0,0,0,.065,.226,0xc0eaff,1.53,1.27,t,true)}
     }
   }
   for(const d of dust){
     d.age+=dt;
     if(d.age>5){d.mesh.visible=false;continue}
     const k=1-ease((d.age-2.2)/2.8);
     d.mesh.scale.set(.352*k,.123*k,.283*k);
   }
   for(const m of badges){
     if(!m.lit)continue;
     m.age+=dt;m.beads.forEach((v,j)=>v.scale.setScalar(.097+.0085*sin(t*4+j)+.046*sin(PI*clamp((m.age-j*.117)/.355,0,1))));
   }
   visit(p,t,dt,show,fp);
 }
 function clear(all=false){
   cancel();cool=0;
   for(const b of inFlight){b.mesh.visible=false;reserve.push(b)}
   inFlight.length=0;for(const m of dust)m.mesh.visible=false;
   if(all)dim();
 }
 let shoulder=0;
 function frame(camera,dt,first,allowed){
   shoulder=damp(shoulder,charge>=0?1:0,12,dt);
   if(!allowed||first>.02||shoulder<.003)return;
   // Décaler seulement la caméra. Le décor borne le mouvement sur le côté.
   const a=camera.position;
   vec.set(1,0,0).applyQuaternion(camera.quaternion);
   const length=world.cameraDistance(a.x,a.y,a.z,vec.x,vec.y,vec.z,1.16*shoulder);
   const offset=clamp(length,0,1.16*shoulder);
   a.addScaledVector(vec,offset);camera.rotateY(offset*.084);
 }
 function prepare(p,yaw){
   if(charge<0&&!follow)return;
   const k=charge<0?ease(follow/.392):ease(charge/.226);
   p.face+=angle(PI-yaw-p.face)*k;p.goal=p.face;
 }
 return {start,cancel,release,pose,update,clear,frame,prepare,get active(){return charge>=0},get lit(){return ready},get visiting(){return friend.timer>0}};
}
