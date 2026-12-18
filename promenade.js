'use strict';
function PortoWalk(T,scene,world,fx,audio){
 const {sin,cos,hypot,PI,max,min,abs,atan2,round,exp,random}=Math;
 const {clamp,damp,angle,ground}=SnowMotion,model=PortoModel(T,scene);
 const n={};let path=[],goal=null,chair=null,stop=0,next=0,close=false,cool=0,wait=0,breath=0;
 let pushX=0,pushZ=0,hits=0,gap=0,stunned=0,backing=false,pause=0,foot=0;
 const benches=world.objects.filter(o=>o.kind==='bench');
 const chairStop=(bench,offset=0)=>{
   const o={x:bench.x+offset*bench.c,z:bench.z-offset*bench.s,s:bench.s,c:bench.c,yaw:bench.yaw,top:bench.top};
   return {x:o.x-1.42*o.s,z:o.z-1.42*o.c,chair:o,act:'rest',time:6.7};
 };
 // Stay within the plaza, with several short visits to the player's side.
 const rounds=[
   {x:-14.33,z:8.42,act:'phone',time:4.15},
   chairStop(benches[4]),
   {x:-11.8,z:-10.81,act:'look',at:[0,0],pitch:-.49,time:3.26},
   {x:-4.7,z:-16.23,act:'rub',time:3.1},
   {x:5.7,z:-13.41,act:'sneeze',time:2.12},
   chairStop(benches[2]),
   {x:13.33,z:-3.67,act:'hat',time:3.2},
   {x:3.39,z:17.85,act:'look',at:[5.78,16.3],pitch:.45,time:2.9},
   chairStop(benches[0]),
   {x:4.29,z:11.42,act:'hat',at:[0,0],pitch:-.27,time:2.78},
   {x:-1.14,z:11.17,act:'look',at:[0,0],pitch:-.63,time:3.52},
   {x:-4.19,z:14.42,act:'sneeze',at:[-5.83,16.7],time:2.65},
   chairStop(benches[benches.length-1],-1.02),
   {x:-9.91,z:20.33,act:'phone',time:5.7},
   {x:-3.46,z:21.88,act:'rub',at:[0,0],time:2.92},
   {x:1.55,z:20.42,act:'wave',time:2.1},
   {x:10.94,z:19.1,act:'look',at:[6.94,16],pitch:-.314,time:2.6},
   {x:14.48,z:11.02,act:'rub',time:3.35},
   {x:12.33,z:3.1,act:'phone',time:4.64},
   chairStop(benches[1]),
   {x:9.66,z:5.18,act:'look',at:[0,0],pitch:-.58,time:3.51},
   {x:1.64,z:14.1,act:'sneeze',time:2.3},
   {x:.15,z:20.81,act:'phone',time:5}
 ];
 const free=(x,z,r=.677,skip=null)=>{
   if(x*x+z*z<88||x*x+z*z>648)return false;
   for(const o of world.near(x,z))if(o!==skip&&world.intersect(o,x,z,r))return false;
   return true;
 };
 const clearLine=(a,b,margin=.661)=>{
   const count=max(1,Math.ceil(hypot(a.x-b.x,a.z-b.z)/.22));
   for(let k=1;k<=count;k++)if(!free(a.x+(b.x-a.x)*k/count,a.z+(b.z-a.z)*k/count,margin))return false;
   return true;
 };
 // Walkable grid derived from actual colliders. Simplify the route by sight
 // so Porto walks in natural straight stretches, not from tile to tile.
 const S=91,cell=.57,N=S*S,O=(S-1)/2,grid=new Uint8Array(N);
 const here=i=>({x:(i%S-O)*cell,z:(Math.floor(i/S)-O)*cell});
 const index=p=>round(p.x/cell)+O+(round(p.z/cell)+O)*S;
 for(let i=0;i<N;i++){const p=here(i);grid[i]=free(p.x,p.z,.74)?1:0}
 function closest(p){
   const start=index(p);let best=-1,dist=100;
   for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
     const j=start+x+y*S;if(!grid[j])continue;
     const q=here(j),d=hypot(q.x-p.x,q.z-p.z);
     if(d<dist&&clearLine(p,q,.512)){dist=d;best=j}
   }return best;
 }
 const parent=new Int32Array(N),frontier=new Int32Array(N);
 function plan(a,b){
   if(clearLine(a,b))return [b];
   const start=closest(a),end=closest(b);
   if(start<0||end<0)return [];
   parent.fill(-1);parent[start]=start;frontier[0]=start;
   let r=0,w=1;
   while(r<w&&parent[end]<0){
     const u=frontier[r++];
     for(const s of [-1,1,S,-S,1+S,1-S,-1+S,-1-S]){
       const z=u+s;if(!grid[z]||parent[z]>=0)continue;
       if(abs(s)>1&&abs(s)!==S){
         const row=s>0?S:-S;if(!grid[u+row]||!grid[z-row])continue;
       }
       frontier[w++]=z;parent[z]=u;
     }
   }
   if(parent[end]<0)return [];
   const route=free(b.x,b.z,.61)?[b]:[];
   for(let j=end;j!==start;j=parent[j])route.push(here(j));
   route.push(here(start));const sparse=[];
   let from=a;
   for(let i=route.length-1;i>=0;){
     let j=0;while(j<i&&!clearLine(from,route[j]))j++;
     from=route[j];sparse.push(from);i=j-1;
   }
   return sparse;
 }
 function action(name){if(n.action!==name){n.action=name;n.age=0}}
 function reset(){
   // Uniform area sampling on the accessible annulus, clear of the spawn,
   // its opening camera and the scenery. No second placement on Play.
   let x,z;
   for(let i=0;i<80;i++){
     const a=random()*2*PI,r=Math.sqrt(10.3**2+random()*(24.6**2-10.3**2));
     x=sin(a)*r;z=cos(a)*r;
     if(hypot(x,z-23.2)>7.1&&(abs(x)>3.6||z<7)&&free(x,z,1.05)&&closest({x,z})>=0)break;
     if(i===79){x=11;z=4}
   }
   Object.assign(n,{x,z,y:ground(x,z),face:atan2(-x,-z),turn:0,look:0,pitch:0,motion:0,stride:0,
     sitting:0,seatRise:0,guard:0,hitSide:1,flinch:0,spring:0,age:0,action:['hat','rub','phone','look'][Math.floor(random()*4)],speaking:false,syllable:0});
   path=[];goal=chair=null;stop=1.6+random()*2.2;next=0;close=backing=false;
   for(let i=1;i<rounds.length;i++)if(distance(rounds[i])<distance(rounds[next]))next=i;
   pushX=pushZ=gap=hits=stunned=wait=cool=foot=pause=0;breath=1;
   model.root.visible=true;model.animate(n,0,.016);
 }
 reset();
 function depart(){
   chair=null;stop=0;wait=0;
   for(let attempt=0;attempt<rounds.length;attempt++){
     goal=rounds[next++%rounds.length];path=plan(n,goal);
     if(path.length)break;
   }
   if(!path.length)stop=.95;
   action(backing?'storm':'walk');
 }
 function arrive(){
   path.length=0;stop=goal.time;chair=goal.chair||null;
   if(chair&&hypot(n.x-goal.x,n.z-goal.z)>.22){stop=1.6;chair=null;action('look');return}
   action(goal.act);n.age=0;
 }
 function move(dx,dz,margin=.59){
   if(free(n.x+dx,n.z+dz,margin,chair)){n.x+=dx;n.z+=dz;return true}
   if(free(n.x+dx,n.z,margin,chair)){n.x+=dx;return true}
   if(free(n.x,n.z+dz,margin,chair)){n.z+=dz;return true}
   return false;
 }
 function rise(dt,down){
   n.sitting=damp(n.sitting,down?1:0,7.6,dt);
   if(!chair)return;
   const o=chair,l=1.42-1.035*n.sitting;
   n.x=o.x-o.s*l;n.z=o.z-o.c*l;
   n.seatRise=n.sitting*(o.top-.8-ground(n.x,n.z)+.394);
   if(!down&&n.sitting<.008){chair=null;n.seatRise=n.sitting=0}
 }
 function distance(p){return hypot(n.x-p.x,n.z-p.z)}
 function reachable(p){
   if(stunned>0||n.guard>.03||backing||!p.grounded||abs(p.y-n.y)>1.24||distance(p)>3.46)return false;
   const d=distance(p)||.01;
   return world.cameraDistance(p.x,p.y+1.24,p.z,(n.x-p.x)/d,(n.y-p.y+.25)/d,(n.z-p.z)/d,d)>=d-.6;
 }
 function finish(offended,p){
   pause=0;stop=0;
   if(chair){n.x=chair.x-chair.s*1.42;n.z=chair.z-chair.c*1.42;chair=null}
   n.sitting=n.seatRise=0;
   const dir=atan2(n.x-p.x,n.z-p.z);
   if(offended){
     backing=true;cool=1.96;action('storm');
     for(const da of [0,.82,-.82,1.58,-1.58,2.1,-2.1]){
       let x=n.x+sin(dir+da)*4.85,z=n.z+cos(dir+da)*4.85;
       if(!free(x,z)||!clearLine(n,{x,z}))continue;
       goal={x,z,act:'rub',time:1.71};path=[goal];return;
     }
     depart();
   }else{action('wave');stop=1.74;goal=null;path=[]}
 }
 function impact(p,slam=false){
   const dx=n.x-p.x,dz=n.z-p.z,d=hypot(dx,dz)||.001,reach=1.85+p.power*.66+(p.strikeAir?.2:0);
   const dot=(sin(p.face)*dx+cos(p.face)*dz)/d;
   if(d>(slam?2.45:reach)||(!slam&&dot<.4)||p.y+(p.strikeAir?.54:.9)>n.y+2.67-.73*n.sitting-.63*(n.guard>0)||p.y+1.29<n.y)return false;
   if(world.cameraDistance(p.x,p.y+.94,p.z,dx/d,0,dz/d,d)<d-.57)return false;
   const strength=slam?.86:p.power;
   hits=gap>0?hits+1:1;gap=1.32;
   const heavy=strength>=.68||hits>=3;
   n.hitSide=sin(p.face)*dz-cos(p.face)*dx>0?1:-1;n.flinch=1;
   const push=1.62+strength*3.71;
   pushX=dx/d*push;pushZ=dz/d*push;
   n.guard=heavy?2.73:max(n.guard,0);stunned=max(stunned,heavy?3.16:.78);
   backing=false;cool=pause=0;goal=null;path=[];stop=1.08;action('hurt');
   audio.fx('portoHurt',heavy);fx.event('portoHit',heavy,{x:n.x-dx/d*.45,y:n.y+.98-.32*n.sitting,z:n.z-dz/d*.45,face:n.face},world);
   return true;
 }
 const crown=new T.Vector3();
 function headTop(){
   crown.set(-.05,.678,0);model.head.localToWorld(crown);return crown;
 }
 function bounce(){
   n.spring=.53;pause=chair?0:max(pause,.68);
   if(!chair&&!stunned)action('startle');
 }
 function tick(p,t,dt,chat,yaw,title=false){
   model.root.visible=true;n.age+=dt;
   const before=distance(p),dir=atan2(p.x-n.x,p.z-n.z);
   const near=!title&&before<3.51&&abs(p.y-n.y)<1.9;
   const dialog=chat.active&&(!chat.partner||chat.partner.n===n);
   const elapsed=k=>max(0,k-dt);
   n.spring=elapsed(n.spring);gap=elapsed(gap);stunned=elapsed(stunned);n.guard=elapsed(n.guard);cool=elapsed(cool);pause=elapsed(pause);
   n.flinch*=exp(-dt*5.45);
   n.speaking=dialog&&chat.portoSpeaking;n.syllable=n.speaking?chat.syllable:0;
   let aim=n.face,lookAt=aim,pitch=0;
   if(!cool)backing=false;
   if(!dialog&&near&&!close&&!stunned&&!backing&&!chair&&n.motion>.1){
     pause=p.dash||p.speed>11?1.27:1.87;action(pause<1.4?'startle':'wave');
   }
   if(near)close=true;else if(before>4.65)close=false;
   n.motion=0;
   if(dialog){
     rise(dt,false);aim=dir+.111*chat.angle;action(chat.gesture);pitch=.124;
   }else if(stunned>0){
     rise(dt,false);aim=dir;action(n.guard?'hurt':'angry');
     if(!chair)move(pushX*dt,pushZ*dt,.575);
     pushX*=exp(-dt*7.7);pushZ*=exp(-dt*7.7);
   }else if(pause>0){aim=dir;pitch=.12}
   else if(stop>0||chair){
     if(chair){
       aim=chair.yaw+PI;
       const clear=abs(angle(n.face-aim))<.32;
       const sit=clear&&stop>0;
       if(clear||stop<=0)rise(dt,sit);
       if(sit){action('sit');stop=elapsed(stop)}
       else if(chair)action('rest');
     }else{
       stop=elapsed(stop);
       if(goal?.at){aim=atan2(goal.at[0]-n.x,goal.at[1]-n.z);pitch=goal.pitch||0}
       if(n.action==='angry'||n.action==='wave')aim=dir;
       
     }
     if(stop<=0&&!chair)depart();
   }else{
     if(!path.length)depart();
     const to=path[0];
     if(to){
       const dx=to.x-n.x,dz=to.z-n.z,d=hypot(dx,dz);
       aim=atan2(dx,dz);action(backing?'storm':'walk');
       let speed=(backing?2.84:1.49+.074*sin(t*3.75))*clamp(1.22-abs(angle(aim-n.face))*.72,0,1);
       const stride=min(d,dt*speed),vx=dx/(d||1)*stride,vz=dz/(d||1)*stride;
       const blocked=hypot(n.x+vx-p.x,n.z+vz-p.z)<1.15&&abs(p.y-n.y)<2.1&&cos(aim-dir)>.01;
       if(blocked){
         wait+=dt;
         if(wait<.65){action('rest');aim=dir}
         else if(!move(cos(dir)*dt*1.21,-sin(dir)*dt*1.21)){depart()}
         else n.motion=.68;
       }else if(d<.047){
         path.shift();if(!path.length)arrive();
       }else if(move(vx,vz,.58)){
         wait=0;n.motion=clamp(speed/1.49,0,1);
       }else depart();
       if(wait>2.9)depart();
     }
   }
   if(!chair&&!dialog&&distance(p)<1.025&&abs(p.y-n.y)<1.96){
     const extra=1.026-distance(p);
     move(-sin(dir)*extra,-cos(dir)*extra,.596);
   }
   n.y=ground(n.x,n.z)+n.seatRise;
   if(n.motion>.01){
     const delta=dt*n.motion*(backing?11.2:7.8);
     n.stride+=delta;foot+=delta;
     if(foot>=PI){
       foot-=PI;
       const side=cos(n.stride)>0?1:0;
       fx.event('foot',side,n,world);
       if(!title&&before<12)audio.fx('portoStep',{d:before,pan:sin(dir+PI+yaw)});
     }
   }else foot=0;
   if(n.action==='sneeze'&&n.age>.61&&n.age-dt<=.61){breath=0;if(!title&&before<10)audio.fx('sneeze')}
   breath-=dt;
   if(breath<=0&&before<20){
     breath=2.17+random()*1.04;
     if(!dialog)fx.event('frost',n.action==='sneeze',n,world);
   }
   n.turn=clamp(angle(aim-n.face),-1,1);
   n.face+=angle(aim-n.face)*(1-exp(-dt*(dialog?10:6.4)));
   const watch=!title&&before<5.4&&abs(angle(dir-n.face))<1.55&&n.action!=='phone';
   lookAt=watch||dialog?dir:aim;
   n.look=clamp(angle(lookAt-n.face)+(dialog?.172*chat.angle:0),-.86,.86);
   n.pitch=watch||dialog?clamp(atan2(n.y+.47-p.y,max(1.7,before)),-.37,dialog?.126:.25):pitch;
   model.animate(n,t,dt);
 }
 function greet(){
   if(stunned||n.guard||backing||chair)return;
   pause=1.56;stop=0;action('wave');
 }
 return {n,tick,reset,finish,impact,distance,reachable,model,headTop,bounce,greet};
}
