'use strict';
// Fixed-step mechanics. The avatar's coordinates always refer to its soles.
const SnowMotion = (() => {
const {sin,cos,hypot,abs,min,max,sqrt,atan2,PI,exp}=Math, clamp=(x,a,b)=>max(a,min(x,b)),
  angle=(x)=>atan2(sin(x),cos(x)), damp=(a,b,k,dt)=>b+(a-b)*exp(-k*dt);
const radius=.335, extent=37.6;
function ground(x,z){
  if(z<=-45||x>=23&&z<=-36)return 0;
  const r=hypot(x,z), f=clamp((r-7)/12,0,1), outer=clamp((r-24)/11,0,1);
  const mound=(a,b,w,h)=>h*max(0,1-((x-a)**2+(z-b)**2)/(w*w))**2;
  const h=.34*max(0,1-r*r/79)**2+f*(.24*sin(x*.21)*sin(z*.19)+.13*sin(x*.17+z*.13))
    +outer**2*(1.55+.67*sin(x*.23+z*.19)) +mound(-19,18,8,2.4)+mound(21,-12,8.5,2.85)+mound(-13,-21,7.8,2.52)
    +mound(27,8,6,2.2)+mound(-28,-3,6,2.1)+mound(10,27,6,1.25);
  // Level the shop threshold and grade the trail gently into both clearings.
  const west=clamp((-x-22)/5,0,1)*clamp((10-abs(z))/5,0,1);
  const east=clamp((x-21)/5.5,0,1)*clamp((9-abs(z))/4,0,1);
  const north=clamp((-z-24)/10,0,1)*clamp((19-abs(x))/11,0,1);
  const level=(h*(1-north)*(1-west-east)+west*.43+east*.59)*clamp((z+45)/8,0,1);
  // Petit parvis devant le casino, à mi-chemin entre la boutique et les terrains.
  const apron=clamp((-.716*x-.698*z-22.15)/3,0,1)*clamp((8-abs(.698*x-.716*z))/2.4,0,1);
  const town=level+(.74-level)*apron;
  // Seuils en pente douce des deux chalets qui bordent le chemin du sud.
  // Plan de la tente, raccordé à la piste et au talus derrière l'arrivée.
  if(z>24&&abs(x)<8){
    const t=clamp((z-24)/3,0,1)*clamp((37-z)/2,0,1)*clamp((8-abs(x))/2,0,1);
    return town+(.34-town)*t*t*(3-2*t)
  }
  if(z<4||abs(x)<15)return town;
  const u=abs(x),side=x<0?.503:.523,front=x<0?.864:.852;
  const pad=clamp((front*u+side*z-22.8)/3.3,0,1)*clamp((7.3-abs(side*u-front*z))/2.1,0,1);
  return town+(.68-town)*pad;
}
function inPark(x,z){
  if(x*x+z*z<=extent*extent)return true;
  if(x>22&&z<-36&&AmberRivage.area(x,z))return AmberRivage.walkable(x,z);
  if(z> -30||z< -75.4)return false;
  return abs(x)<=min(38.1,5.6+max(0,-z-37)*2.65);
}
function world(indoor=false,ceiling=6.04){
 const objects=[], grid=new Map(),key=(x,z)=>Math.floor(x/5)*64+Math.floor(z/5);
 function add(x,z,w,d,bottom,top,yaw=0,circle=false,kind='wood',roof=0) {
   const o={x,z,w,d,bottom,top,c:cos(yaw),s:sin(yaw),circle,kind,roof,yaw};
   objects.push(o);
   const r=(circle?w:hypot(w,d))+1.1;
   for(let i=Math.floor((x-r)/5);i<=Math.floor((x+r)/5);i++)
    for(let j=Math.floor((z-r)/5);j<=Math.floor((z+r)/5);j++) {
      const k=i*64+j; if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o);
    }
   return o;
 }
 // Finite rods are kept in the same grid as boxes. A diagonal support only
 // blocks the slice occupied by the body, leaving headroom under its high end.
 function beam(a,b,r,kind='beam'){
   const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
   const o=add(x+dx/2,z+dz/2,abs(dx)/2+r,abs(dz)/2+r,min(y,b[1])-r,max(y,b[1])+r,0,false,kind);
   o.rod={x,y,z,dx,dy,dz,r,len2:dx*dx+dy*dy+dz*dz};
   return o;
 }
 const empty=[],near=(x,z)=>grid.get(key(x,z))||empty;
 function intersect(o,x,z,r=0,base=-Infinity,ceiling=Infinity){
   if(o.rod){
     const a=o.rod,u=x-a.x,v=z-a.z;
     let lo=0,hi=1;
     if(a.dy){
       const t0=(base-a.r-a.y)/a.dy,t1=(ceiling+a.r-a.y)/a.dy;
       lo=clamp(min(t0,t1),0,1);hi=clamp(max(t0,t1),0,1);
     }
     const t=clamp((u*a.dx+v*a.dz)/(a.dx*a.dx+a.dz*a.dz||1),lo,hi);
     const X=u-a.dx*t,D=v-a.dz*t,d=hypot(X,D),R=r+a.r;
     if(d>R)return null;
     const Y=a.y+a.dy*t;
     return {nx:d?X/d:1,nz:d?D/d:0,depth:R-d,top:Y+a.r,bottom:Y-a.r};
   }
   let dx=x-o.x,w=o.w;
   const dz=z-o.z;
   if(o.lean){
     // The back net is further from the goal line at ground level.
     const y0=clamp(base,o.bottom,o.top),y1=clamp(ceiling,o.bottom,o.top);
     dx-=o.lean*(y0+y1-o.top-o.bottom)*.5;
     w+=abs(o.lean)*(y1-y0)*.5;
   }
   if(o.circle){
      const ds=dx*dx+dz*dz, R=o.w+r;
      if(ds>R*R)return null;
      const l=sqrt(ds)||.00001;
      return {nx:ds?dx/l:1,nz:dz/l,depth:R-l,top:o.top};
   }
   const X=dx*o.c-dz*o.s, Z=dx*o.s+dz*o.c;
   if(abs(X)>w+r||abs(Z)>o.d+r)return null;
   let a=X-clamp(X,-w,w),b=Z-clamp(Z,-o.d,o.d),l=hypot(a,b),depth;
   if(l>r)return null;
   if(l>0){ a/=l; b/=l;depth=r-l }
   else if(w-abs(X)<o.d-abs(Z)){a=X<0?-1:1;b=0;depth=w-abs(X)+r}
   else{b=Z<0?-1:1;a=0;depth=o.d-abs(Z)+r}
   return {nx:a*o.c+b*o.s,nz:-a*o.s+b*o.c,depth,top:o.top+o.roof*(1-clamp(abs(X)/w,0,1))};
 }
 function sphere(o,b,r){
   if(b.y<o.bottom-r||b.y>o.top+r)return null;
   let dx,dy,dz;
   if(o.rod){
     const a=o.rod;
     dx=b.x-a.x;dy=b.y-a.y;dz=b.z-a.z;
     const t=clamp((dx*a.dx+dy*a.dy+dz*a.dz)/(a.len2||1),0,1);
     dx-=a.dx*t;dy-=a.dy*t;dz-=a.dz*t;r+=a.r;
   }else{
     dy=b.y-clamp(b.y,o.bottom,o.top);
     const reach=sqrt(max(0,r*r-dy*dy)),hit=intersect(o,b.x,b.z,reach,b.y,b.y);
     if(!hit)return null;
     const d=reach-hit.depth;
     if(d<=0){
       if(abs(dy)>0)return {nx:0,ny:Math.sign(dy),nz:0,depth:r-abs(dy)};
       hit.ny=0;return hit;
     }
     dx=hit.nx*d;dz=hit.nz*d;
   }
   const d=hypot(dx,dy,dz);
   if(d>=r)return null;
   return {nx:d?dx/d:1,ny:d?dy/d:0,nz:d?dz/d:0,depth:r-d};
 }
 function floor(x,z,headroom=1e5,r=.23){
   let h=indoor?0:ground(x,z),obj=null;
   for(const o of near(x,z)){
     if(o.kind==='cascade'||(o.rod?o.bottom:o.top)>headroom||o.top+o.roof<h)continue;
     const m=intersect(o,x,z,r);
     if(m&&m.top<=headroom&&m.top>h){h=m.top;obj=o}
   }
   return {h,obj};
 }
 function cameraDistance(x,y,z,dx,dy,dz,maxD){
   for(let t=.28;t<maxD;t+=.14){
     const x1=x+dx*t,z1=z+dz*t,y1=y+dy*t;
     if(indoor?(y1<.18||y1>ceiling):y1<ground(x1,z1)+.18)return max(.25,t-.2);
     for(const o of near(x1,z1)){
       const backrest=o.kind==='bench'?.825:0;
       if(o.top+o.roof+backrest<y1-.14||o.bottom>y1+.12)continue;
       const m=intersect(o,x1,z1,.18,y1,y1);
       if(m&&(m.bottom??o.bottom)<=y1+.12&&m.top+backrest>y1-.14) return max(.25,t-.24);
     }
     if(!indoor&&y1>1.8&&y1<17&&x1*x1+z1*z1<(7.3-.408*y1)**2)return max(.25,t-.25);
   }
   return maxD;
 }
 return {indoor,ceiling,objects,near,add,beam,floor,intersect,sphere,cameraDistance};
}
function player(x=0,z=23.2){
 return {x,z,y:ground(x,z),vx:0,vz:0,vy:0,face:0,goal:0,clock:0,grounded:true,ground:ground(x,z),object:null,
  speed:0,idle:0,sit:0,walk:0,pivot:0,pivotFrom:0,pivotTo:0,pivotSign:1,step:0,bob:0,turn:0,turnInput:0,land:0,impact:0,airtime:0,coyote:.12,
  jumpQ:0,chain:0,chainWindow:0,slide:false,low:0,lowTime:0,flip:0,twirl:0,flipTime:0,flipLen:.58,
  coins:0,airJump:1,dash:0,dashCD:0,airDash:1,wall:0,wallSlide:false,wallKick:0,wallNX:0,wallNZ:0,
  smash:false,smashClock:0,bounce:0,punch:0,strikeLen:.25,attackHold:0,preparedCombo:0,queuedCombo:0,windup:0,power:0,queuedPower:0,strikeAir:false,queuedAir:false,combo:0,punchQ:0,comboTime:0,anim:'idle',lastJump:'',stride:0,drift:0};
}
function tick(p,i,w,dt,emit){
 p.clock+=dt;
 for(const k of ['jumpQ','coyote','chainWindow','turn','land','bounce','dashCD','dash','wall','wallKick','punch','punchQ','comboTime','flipTime'])p[k]=max(0,p[k]-dt);
 p.impact=damp(p.impact,0,11,dt);
 if(!p.flipTime){p.flip=0;p.twirl=0}
 if(!p.chainWindow&&p.grounded)p.chain=0;
 const stick=min(1,hypot(i.x,i.z)),inv=stick?1/hypot(i.x,i.z):0;
 let ix=i.x*inv,iz=i.z*inv;
 const was=p.grounded, speed=hypot(p.vx,p.vz),alignment=speed>.1?(ix*p.vx+iz*p.vz)/speed:1;
 if(i.jump)p.jumpQ=.145;
 if(i.cancelAttack||i.phone||p.smash){p.attackHold=0;p.punchQ=0}
 else{
   // Airborne wind-up fits one normal jump. The initial tap window stays the same.
   if((i.holding||i.hit)&&!p.attackHold)p.preparedCombo=p.comboTime?(p.combo+1)%4:0;
   if(i.holding)p.attackHold=min(1.2,p.attackHold+dt*(!was&&p.attackHold>=.16?3.25:1));
   if(i.hit){
     p.queuedPower=clamp((max(p.attackHold,i.heldFor||0)-.16)/1.04,0,1);
     p.queuedAir=!was;p.queuedCombo=p.preparedCombo;p.punchQ=.255;p.attackHold=0;
   }else if(!i.holding)p.attackHold=0;
 }
 p.windup=clamp((p.attackHold-.12)/1.08,0,1);
 if(p.punchQ&&(p.punch<=.046||p.queuedPower>.5)&&!p.smash){
   p.power=p.queuedPower;p.strikeAir=p.queuedAir;
   p.combo=p.queuedCombo;p.strikeLen=.235+.155*p.power;
   p.punch=p.strikeLen;p.punchQ=0;p.comboTime=.7;
   emit('hit',p.combo);
 }
 if(stick&&speed>4.5&&alignment<-.65&&was&&!p.dash&&p.turnInput<=0){
   p.turn=.205;p.turnInput=.23;
   if(!i.fp){
     p.pivot=.192;p.pivotFrom=p.face;
     const arc=angle(atan2(ix,iz)-p.face);
     p.pivotSign=abs(arc)>3.10?(p.step?1:-1):Math.sign(arc)||1;
     p.pivotTo=p.face+p.pivotSign*abs(arc);
   }
 }
 p.turnInput=max(0,p.turnInput-dt);
 if(stick&&!p.dash&&!p.smash&&p.wallKick<.14)p.goal=atan2(ix,iz);
 if(i.fp){p.goal=i.look;p.pivot=0}
 if(p.pivot>0){
   p.pivot=max(0,p.pivot-dt);const u=1-p.pivot/.192;
   p.pivotTo+=angle(p.goal-p.pivotTo)*min(.18,dt*14);
   p.face=p.pivotFrom+(p.pivotTo-p.pivotFrom)*(u*u*(3-2*u));
 }else p.face+=angle(p.goal-p.face)*(1-exp(-dt*(stick?19:12)));
 if(!was&&i.down&&!p.smash){
   p.smash=true;p.smashClock=0;p.vx*=.22;p.vz*=.22;p.vy=1.6;
   p.dash=0;p.flipTime=0;p.punch=0;p.coyote=0;p.wall=0;
   emit('charge');
 }
 if(i.dash&&p.dashCD<=0&&!p.smash&&(was||p.airDash)){
   if(!was)p.airDash=0;
   const a=stick?atan2(ix,iz):i.look;
   p.goal=a;p.pivot=0;p.dash=.165;p.dashCD=.57;
   p.vx=sin(a)*21;p.vz=cos(a)*21;p.vy=was?0:.65;p.flipTime=0;
   emit('dash');
 }
 const low=!!i.low&&was;
 p.lowTime=low?p.lowTime+dt:0;
 p.low=damp(p.low,low?1:0,18,dt);
 p.slide=low&&(p.dash>0||speed>4.15||(p.slide&&speed>1.6));
 let launched=false;
 function launch(v,name,flip=0,spin=0){
   p.vy=v;p.grounded=false;p.airtime=0;p.coyote=0;p.jumpQ=0;p.dash=0;p.flip=flip;p.twirl=spin;
   p.flipLen=clamp(v/15,.43,.85);p.flipTime=(flip||spin)?p.flipLen:0;p.lastJump=name;p.lowTime=0;p.slide=false;
   p.chainWindow=0;launched=true;emit('jump',name);
 }
 if(p.jumpQ&&!p.smash){
   if(p.bounce){
     launch(15.6,'rebond',1);p.bounce=0;
   }else if(was||p.coyote>0) {
     if(p.turn&&stick){
       p.vx=ix*6.8;p.vz=iz*6.8;launch(13.5,'retournement',-1);p.turn=0;
     }else if(low&&speed>3.1){
       const a=stick?atan2(ix,iz):atan2(p.vx,p.vz),len=clamp(speed+5.8,12,17);
       p.vx=sin(a)*len;p.vz=cos(a)*len;launch(8.65,'longueur',0,0);
     }else if(low){
       launch(13.3+min(1,p.lowTime*2)*2.65,'chargé',-1);
     }else{
       p.chain=p.chainWindow&&speed>2.7?p.chain%3+1:1;
       if(p.chain>1&&speed>0){const boost=min(1.11,15/speed);p.vx*=boost;p.vz*=boost}
       launch([0,9.65,11.55,14.4][p.chain],['','saut','enchaîné','triple'][p.chain],p.chain===3?1:0,p.chain===3?1:0);
     }
   }else if(p.wall&&p.wallKick<=0){
     p.vx=p.wallNX*9+ix*1.5;p.vz=p.wallNZ*9+iz*1.5;p.goal=atan2(p.vx,p.vz);
     p.wallKick=.255;p.wall=0;p.airDash=1;p.airJump=1;launch(11.9,'mur',-1);
   }else if(p.airJump&&p.airtime>.09&&!(p.vy<0&&p.y-p.ground<.035-p.vy*.103)){
     p.airJump=0;launch(10.3,'double',0,1);
   }
 }
 // Momentum is preserved in the air; input adds a bounded component on its own axis.
 if(p.smash){
   p.smashClock+=dt;p.vy=p.smashClock<.12?1.4:-29;p.vx*=.91;p.vz*=.91;
 }else if(!p.dash&&!launched){
   if(p.grounded){
     if(low){
       const gx=w.indoor?0:(ground(p.x+.12,p.z)-ground(p.x-.12,p.z))/.24;
       const gz=w.indoor?0:(ground(p.x,p.z+.12)-ground(p.x,p.z-.12))/.24;
       if(hypot(gx,gz)>.18&&!p.object)p.slide=true;
       if(p.slide){
         const f=exp(-dt*.52);
         p.vx=p.vx*f+((p.object?0:-34*gx)+ix*4.4)*dt;
         p.vz=p.vz*f+((p.object?0:-34*gz)+iz*4.4)*dt;
       }
     }
     if(!p.slide){
       const run=(i.slow?2.45:low?2.1:8.7)*stick;
       const k=p.turn?26:speed>9.2&&alignment>.72?3.5:stick?13.5:16;
       p.vx=damp(p.vx,ix*run,k,dt);p.vz=damp(p.vz,iz*run,k,dt);
     }
   }else if(!p.wallKick&&stick){
     const add=min(26*dt,max(0,8.8*stick-p.vx*ix-p.vz*iz));
     const side=(p.vx*iz-p.vz*ix)*min(1,dt*3.4);
     p.vx+=ix*add-iz*side;p.vz+=iz*add+ix*side;
   }else if(!stick&&!p.wallKick){p.vx*=exp(-dt*1.35);p.vz*=exp(-dt*1.35)}
   if(!p.grounded)p.vy=max(-32,p.vy-dt*(p.vy>0?24.5:31));
 }
 let sp=hypot(p.vx,p.vz);
 if(sp>21){p.vx*=21/sp;p.vz*=21/sp}
 const prevY=p.y;
 let x=p.x+p.vx*dt,z=p.z+p.vz*dt,y=p.y+p.vy*dt;
 if(w.indoor&&y>w.ceiling-1.86){y=w.ceiling-1.86;p.vy=min(0,p.vy)}
 const rr=hypot(x,z);
 if(rr>extent&&(w.indoor||!inPark(x,z))){
   if(!w.indoor&&hypot(p.x,p.z)>extent-.03&&p.z< -30){
     if(inPark(p.x,z)){x=p.x;p.vx=0}else if(inPark(x,p.z)){z=p.z;p.vz=0}else{x=p.x;z=p.z;p.vx=p.vz=0}
   }else{
   const nx=x/rr,nz=z/rr,v=max(0,nx*p.vx+nz*p.vz);
   x=nx*extent;z=nz*extent;p.vx-=nx*v;p.vz-=nz*v;
   }
 }
 let against=false;
 const height=low?1.16:1.75;
 for(const o of w.near(x,z)){
   if(o.bottom>y+height||o.top+o.roof<y-.35)continue;
   const m=w.intersect(o,x,z,radius,y,y+height);
   if(!m||m.top<=prevY+(p.grounded?.285:.045)||m.depth<=0)continue;
   const bottom=m.bottom??o.bottom;
   if(y+height<bottom)continue;
   if(prevY+height<=bottom&&p.vy>0){p.vy=0;y=bottom-height;continue}
   x+=m.nx*m.depth;z+=m.nz*m.depth;
   const vn=min(0,p.vx*m.nx+p.vz*m.nz);
   p.vx-=m.nx*vn;p.vz-=m.nz*vn;
   if(o.top-y>.54&&o.kind!=='post'&&o.kind!=='cascade'&&!p.smash){
     p.wallNX=m.nx;p.wallNZ=m.nz;p.wall=.125;
     against=ix*m.nx+iz*m.nz<-.05;
   }
 }
 const endRadius=hypot(x,z);
 if(endRadius>extent&&(w.indoor||!inPark(x,z))){
   if(!w.indoor&&z< -30){x=p.x;z=p.z}else{x*=extent/endRadius;z*=extent/endRadius}
 }
 p.x=x;p.z=z;
 const floor=w.floor(x,z,prevY+(p.grounded?.3:.06),radius-.008);
 p.ground=floor.h;p.object=floor.obj;
 p.wallSlide=against&&!p.grounded&&p.vy<0&&!p.smash&&!p.wallKick;
 if(p.wallSlide){p.vy=max(p.vy,-2.35);y=prevY+p.vy*dt}
 if((y<=floor.h+.002||(p.grounded&&y-floor.h<=.32))&&(p.vy<=0||p.dash&&y<floor.h)){
   if(!p.grounded){
     p.land=.23;p.impact=clamp(-p.vy/19,.18,1.5);
     if(p.smash){p.bounce=.205;emit('slam');p.smash=false}
     else emit('land',p.impact);
     p.chainWindow=.255;
   }
   p.grounded=true;p.airDash=1;p.airJump=1;p.coyote=.108;p.vy=0;p.wall=0;p.wallSlide=false;
   p.flipTime=0;p.airtime=0;p.y=floor.h;
 }else{p.grounded=false;p.y=max(y,floor.h);p.airtime+=dt}
 p.speed=hypot(p.vx,p.vz);p.walk=damp(p.walk,min(1,p.speed/5.5),12,dt);
 if(p.grounded&&!p.slide&&p.speed>.28&&!p.dash){
   const wasStep=Math.floor(p.stride/PI);
   p.stride+=dt*(p.speed*1.43+3);
   if(Math.floor(p.stride/PI)!==wasStep){p.step=1-p.step;emit('foot',p.step)}
 }
 if(p.speed>.16||stick||p.punch||p.attackHold||i.phone||!p.grounded||low||p.dash)p.idle=0;else p.idle+=dt;
 p.sit=damp(p.sit,p.idle>12?1:0,p.idle>12?4:16,dt);
 p.anim=p.smash?'slam':p.dash?'dash':p.wallSlide?'wall':!p.grounded?'jump':p.slide?'slide':low?'crouch':p.sit>.3?'sit':p.speed>.4?'run':'idle';
}
return {world,player,tick,ground,angle,clamp,damp,extent};
})();
if(typeof module!=='undefined')module.exports=SnowMotion;
