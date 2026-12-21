'use strict';
// Fixed-step ball simulation. The same equation seeds the sight and the real shot.
const AmberBall=(()=>{
 const {sqrt,abs,min,max,hypot,sin,cos}=Math,{clamp}=SnowMotion;
 const {height:H,ring,rim,crossbar,mouth,goal,paint,lane,arc,z:Z}=AmberPark;
 function aim(s,p,yaw,pitch,power,origin){
   const {B,f,b}=s,x=f.x,dx=p.x-x,dz=p.z-Z;
   const side=dx>0?1:-1;
   let vy,v;
   const g=B?18.4:14.5;
   const o=B?(origin||b):b;
   if(B){
     // Free throw: neither the heading nor the speed depends on either hoop.
     // Ease vertical speed towards its limit while range keeps growing.
     const u=clamp(power,0,1),tilt=clamp(.122-pitch,-1.25,1.25);
     // Keep the low and middle range intact, easing the last 30% of the meter.
     const top=max(0,u-.7);
     v=(1.95+u*(2.65+9.83*u)-16*top*top)*(1-.54*tilt);
     vy=(1.58+12.05*(1-(1-u)**2.5))*(1+.128*tilt-.38*min(0,tilt)**2);
   }else{
     const elev=clamp(.356-pitch*1.12,-.04,1.37),speed=9.2+power*18;
     v=speed*cos(elev);vy=speed*sin(elev);
   }
   return {x:o.x,y:o.y,z:o.z,vx:v*sin(yaw),vy,vz:-v*cos(yaw),g,
     releaseX:dx,releaseZ:dz,side,close:!B&&AmberPark.inBox(b.x,b.z,s.side)};
 }
 // A basketball guide covers the same fraction of free flight everywhere.
 // Only a football preview stops at the goal plane.
 function guideDuration(s,a){
   const apex=max(0,a.vy/a.g),height=max(0,a.y-s.r-.045);
   const land=(a.vy+sqrt(a.vy*a.vy+2*a.g*height))/a.g;
   if(s.B)return apex+.86*(land-apex);
   let end=max(.31,apex+.83*(land-apex));
   if(abs(a.vx)>.001){
     const plane=(s.f.x+s.side*goal-a.x)/a.vx;
     if(plane>0&&plane*.979<end){
       const lateral=abs(a.z+plane*a.vz-Z)-mouth;
       const over=a.y+plane*(a.vy-.5*a.g*plane)-crossbar;
       const u=clamp(max(lateral,over)/.78,0,1);
       end=plane*.979+(end-plane*.979)*u*u*(3-2*u);
     }
   }
   return end;
 }
 function trick(s,b){
   const list=[];
   if(abs(b.z-Z)>mouth-1.08&&b.y>crossbar-1.07)list.push(['Lucarne',1.25]);
   if(s.post)list.push(['Poteau',1.25]);
   if(s.bar)list.push(['Barre',1.25]);
   if(s.lob)list.push(['Lob',1.25]);
   if(s.evaded)list.push(['Esquive',1.25]);
   // Rectangle blanc de la surface opposée, mesuré au départ du ballon.
   if(AmberPark.inBox(s.shot.x,s.shot.z,-s.side))list.push(['D’un but à l’autre',1.25]);
   if(s.shot.close)list.push(['Tir proche',1.5]);
   if(s.spin)list.push(['360°',1.5]);
   if(s.reverse)list.push(['Retourné',1.5]);
   return list;
 }
 function bounce(b,x,y,z,r,e){
   let dx=b.x-x,dy=b.y-y,dz=b.z-z,l=hypot(dx,dy,dz);
   if(l>=r||l===0)return false;
   dx/=l;dy/=l;dz/=l;
   b.x=x+dx*r;b.y=y+dy*r;b.z=z+dz*r;
   const dot=dx*b.vx+dy*b.vy+dz*b.vz;
   if(dot>=0)return false;
   b.vx-=(1+e)*dot*dx;b.vy-=(1+e)*dot*dy;b.vz-=(1+e)*dot*dz;
   return true;
 }
 function travel(s,dt,sound){
   const {b,r,B,f,shot}=s,x=f.x;
   const X=b.x,Y=b.y,D=b.z,dy=b.vy*dt-shot.g*dt*dt/2;
   b.x+=b.vx*dt;b.y+=dy;b.z+=b.vz*dt;b.vy-=shot.g*dt;
   if(b.y<r+.045){
     b.y=r+.045;
     if(b.vy< -1.35)sound(B?'dribble':'grass',min(1,-b.vy*.09));
     b.vy=b.vy< -1?-b.vy*(B?.655:.392):0;
     const friction=Math.exp(-dt*(B?1.09:1.94));b.vx*=friction;b.vz*=friction;
     if(B&&s.state==='flight')return 'miss';
   }
   const h=b.z-Z;
   if(s.state==='result'){
     // Let a missed ball bounce in the run-off strip while the return starts.
     if(abs(b.x-x)>f.w+2.32){b.x=x+Math.sign(b.x-x)*(f.w+2.32);b.vx*=-.23}
     if(abs(h)>f.d+2.2){b.z=Z+Math.sign(h)*(f.d+2.2);b.vz*=-.23}
     if(B&&b.y<H&&b.y>H-.75){b.vx*=.94;b.vz*=.94}
     return;
   }
   if(B){
     for(const k of [-1,1]){
       const C=x+k*rim,U=b.x-C,d=hypot(U,h);
       if(d>2.75)continue;
       // Only descending balls grazing the inside lip get a 2 cm margin.
       // The board, the outer edge and all approaches from below stay solid.
       const grace=b.vy<0&&Y>=H&&d<ring?.02:0;
       if(Y>=H&&b.y<H&&b.vy<0){
         const u=(Y-H)/(Y-b.y);
         if(hypot(X+(b.x-X)*u-C,D+(b.z-D)*u-Z)<ring-r*.86+grace){
           b.vx*=.14;b.vz*=.14;b.vy=max(-7,b.vy);s.side=k;
           const uRelease=k*shot.releaseX,vRelease=abs(shot.releaseZ);
           shot.value=uRelease>=paint&&vRelease<=lane?1:vRelease>7.5||hypot(uRelease-rim,vRelease)>arc?3:2;
           return 'win';
         }
       }
       if(d>0&&bounce(b,C+ring*U/d,H,Z+ring*h/d,r+.063-grace,.61)){
         s.iron=true;sound('iron');
       }
       if(bounce(b,C+k*.89,clamp(b.y,H-.37,H+1.53),clamp(b.z,Z-1.49,Z+1.49),r+.098,.67)){
         s.board=true;sound('board');
       }
     }
   }else{
     const C=x+s.side*goal;
     for(let k of [-1,1]){
       if(bounce(b,C,clamp(b.y,0,crossbar),Z+k*mouth,r+.104,.66)){s.post=true;sound('iron')}
     }
     if(bounce(b,C,crossbar,clamp(b.z,Z-mouth,Z+mouth),r+.101,.59)){s.bar=true;sound('iron')}
     if(s.side*(X-C)<=0&&s.side*(b.x-C)>0){
       if(abs(h)<mouth-r*.8&&b.y<crossbar-r*.8){
         b.vx*=.46;b.vy*=.35;b.vz*=.26;return 'win';
       }
       return 'miss';
     }
   }
   if(abs(b.x-x)>f.w+1.94||abs(h)>f.d+1.44||s.age>4.65)return 'miss';
 }
 return {aim,guideDuration,trick,travel};
})();
