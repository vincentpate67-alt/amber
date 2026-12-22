'use strict';
// Deux petits spectacles autonomes. Le temps est celui du lecteur du PC.
// Une simulation par écran : ni les boutons du lecteur, ni le nombre
// d'images affichées ne changent les réserves d'Alexandre.
function AmberRebonds(){
 const {sin,cos,PI,floor,abs,max,min,hypot,round,atan2}=Math,turn=2*PI;
 const screens=new WeakMap(),dt=1/144,ink='#2a1b40',light='#fff9e9';
 const shades=['#ff5268','#21d6e5','#ffc136','#9256f5','#7be34b','#ff78c6','#4a85ff'];
 function spark(s,x,y,tone,count,power=53){
  for(let n=0;n<count;n++){
   const a=turn*n/count+1.6*s.t,r=power*(.5+.25*(n%4));
   s.sparkles.push({x,y,u:r*cos(a),v:r*sin(a)-power*.39,tone,life:.27+.067*(n%4)})
  }
 }
 function updateSparkles(s){
  const list=s.sparkles;
  for(let i=list.length-1;i>=0;i--){
   const a=list[i];
   if((a.life-=dt)<=0){list.splice(i,1);continue}
   a.x+=a.u*dt;a.y+=a.v*dt;a.v+=dt*152;
  }
 }
 function trail(b,n){
  b.trail.unshift({x:b.x,y:b.y});
  if(b.trail.length>n)b.trail.pop()
 }
 function paintSparks(s,r){
  for(const a of s.sparkles){
   const d=a.life>.18?3:2;
   r(a.x,a.y,d,d,a.tone);
   if(a.life>.29)r(a.x,a.y,1,1,light)
  }
 }
 function startBoard(s){
  s.round++;s.t=s.end=0;s.count=shades.length;
  s.turn=s.round%2?1:-1;s.spin=1.45*s.turn;
  s.pieces=shades.map((color,i)=>{
   const a=turn*(i+.22+s.round*.17)/shades.length,b=a+1.41+.84*sin(s.round*21+i*37);
   return {x:160+90*cos(a),y:87+42*sin(a),u:91*cos(b),v:91*sin(b),color,trail:[],hit:0}
  });
  const a=57+(s.round%3)*7,h=24+(s.round%2)*10;
  s.blocks=[[-a,-h],[a,-h],[-a,h],[a,h]].map(([x,y])=>({x:160+x,y:87+y,w:10,h:8}));
  s.rotor=.68;s.walls=0;s.danger=0
 }
 function bounds(s){
  const k=s.walls;
  return {x:12+k,y:19+k*.36,w:296-k*2,h:136-k*.72}
 }
 // Chaque lame est un segment épaissi. Réflexion dans son repère mobile.
 function rotor(b,s){
  for(let j=0;j<2;j++){
   const a=s.rotor+j*PI/2,c=cos(a),d=sin(a);
   const proj=max(-24,min(24,(b.x-160)*c+(b.y-87)*d));
   const x=c*proj,y=d*proj,nx=b.x-160-x,ny=b.y-87-y,len=hypot(nx,ny);
   if(len>=10||len===0)continue;
   const ex=nx/len,ey=ny/len,impact=(b.u+y*s.spin)*ex+(b.v-x*s.spin)*ey;
   b.x+=ex*(10-len);b.y+=ey*(10-len);
   if(impact<0){
    b.u-=2*ex*impact;b.v-=2*ey*impact;
    if(b.hit<=0)spark(s,b.x-6*ex,b.y-6*ey,light,4,36);
    b.hit=.12
   }
  }
 }
 function rebound(b,o){
  const dx=b.x-o.x,dy=b.y-o.y,px=o.w+6-abs(dx),py=o.h+6-abs(dy);
  if(px<=0||py<=0)return;
  if(px<py){b.x+=Math.sign(dx)*px;b.u=Math.sign(dx)*abs(b.u)}
  else{b.y+=Math.sign(dy)*py;b.v=Math.sign(dy)*abs(b.v)}
  b.hit=.08
 }
 function duel(a,b){
  const x=b.x-a.x,y=b.y-a.y,px=12-abs(x),py=12-abs(y);
  if(px<=0||py<=0)return;
  const horizontal=px<py,k=horizontal?'u':'v',q=horizontal?'x':'y',sign=(horizontal?x:y)<0?-1:1;
  a[q]-=min(px,py)*.5*sign;b[q]+=min(px,py)*.5*sign;
  if((b[k]-a[k])*sign<0){const prev=b[k];b[k]=a[k];a[k]=prev;a.hit=b.hit=.08}
 }
 function stepBoard(s){
  if(s.end){
   if(s.t-s.end>2.25)startBoard(s);
   return
  }
  s.spin=(1.34+.42*sin(s.t*1.1)+min(1.4,s.t*.081))*s.turn;
  s.rotor+=dt*s.spin;
  // Les bandes roses s'allument avant de devenir dangereuses.
  s.danger=min(1,max(0,(s.t-1.75)/17));
  s.walls=88*max(0,min(1,(s.t-10)/8));
  const {x,y,w,h}=bounds(s);
  for(const b of s.pieces){
   if(b.out)continue;
   if(s.steps%3===0)trail(b,8);
   b.x+=b.u*dt;b.y+=b.v*dt;b.hit-=dt;
   for(const block of s.blocks)rebound(b,block);
   rotor(b,s);
   const horiz=b.x<=x+6||b.x>=x+w-6,vert=b.y<=y+6||b.y>=y+h-6;
   if(horiz||vert){
    const danger=horiz&&abs(b.y-87)<=h*s.danger*.54||vert&&abs(b.x-160)<=w*s.danger*.54;
    if(danger&&s.count>1){
     b.out=true;s.count--;
     spark(s,b.x,b.y,b.color,17,89);spark(s,b.x,b.y,light,6);
     if(s.count===1){
      s.end=s.t;s.winner=s.pieces.find(v=>!v.out);
      spark(s,s.winner.x,s.winner.y,s.winner.color,23,89);
      return
     }
     continue
    }
    if(horiz){b.u=b.x<=x+6?abs(b.u):-abs(b.u);b.x=min(x+w-6,max(x+6,b.x))}
    if(vert){b.v=b.y<=y+6?abs(b.v):-abs(b.v);b.y=min(y+h-6,max(y+6,b.y))}
    b.hit=.1
   }
   const speed=hypot(b.u,b.v),target=90+min(55,s.t*3.1);
   if(speed<.01){b.u=target;b.v=-target*.35}
   else{
    const factor=min(200,max(74,speed+(target-speed)*dt*2))/speed;
    b.u*=factor;b.v*=factor
   }
  }
  for(const [i,b] of s.pieces.entries())if(!b.out)
   for(let j=i+1;j<s.pieces.length;j++)if(!s.pieces[j].out)duel(b,s.pieces[j])
 }
 function paintBoard(s,c,r,label){
  const {x,y,w,h}=bounds(s);
  r(0,0,320,174,ink);
  for(let j=0;j<8;j++){
   r(2,20+j*17,316,8,'#57305e');r(2,20+j*17,316,2,'#825075')
  }
  r(x-5,y-5,w+10,h+10,'#985788');r(x-4,y-4,w+8,h+8,'#4b294f');
  r(x,y,w,h,'#ffecef');
  for(let j=0;j<11;j++)for(let k=j%2;k<23;k+=2){
   const i=x+k*13,v=y+j*13;
   if(i<x+w&&v<y+h)r(i,v,min(13,x+w-i),min(13,y+h-v),'#ffe3ec')
  }
  for(const o of s.blocks){
   const a=o.x-o.w,b=o.y-o.h;
   r(a-1,b-1,22,21,ink);r(a,b,20,16,'#75477e');r(a,b,20,3,'#b576ab');r(a+2,b+3,16,11,'#553566');
   r(a+7,b+8,6,2,'#f1bddf');r(a+9,b+6,2,6,'#f1bddf')
  }
  for(let i=0;i<4;i++){
   c.save();c.translate(160,87);c.rotate(i*PI*.5);
   const len=i%2?h:w,d=i%2?w:h;
   const k=s.danger*len*.54,warning=min(len*.52,k+len*.038);
   for(let j=-floor(warning);j<=warning;j+=6){
    const hot=abs(j)<k;
    r(j-3,-d/2-3,6,5,hot?'#d52462':'#de8eb4');
    if(hot){r(j-2,-d/2,4,3,'#fc477c');r(j-1,-d/2+3,2,2,'#fc477c');r(j-2,-d/2,4,1,'#ffd5c1')}
   }
   c.restore()
  }
  for(let i=0;i<4;i++){
   c.save();c.translate(160,87);c.rotate(s.rotor+i*PI*.5);
   r(0,-5,28,10,ink);r(0,-3,26,6,'#a25dc9');r(19,-3,6,6,'#ffb142');r(8,-3,18,2,'#ffe2a6');c.restore()
  }
  r(153,80,14,14,ink);r(155,82,10,10,'#ffae46');r(157,84,6,6,'#fff2a3');
  function square(b){
   const x=b.x-6,y=b.y-6;
   r(x-1,y+1,14,13,'#55365364');r(x-1,y-1,14,14,ink);
   r(x,y,12,12,b.color);r(x,y,12,2,b.hit>0?light:'#fff8eb98');r(x,y+10,12,2,'#531b513d');
   for(let j=0;j<2;j++){
    const u=x+1+5*j;
    r(u,y+4,5,5,light);r(u+(b.u>0?2:1),y+5,2,4,ink);r(u+(j?1:0),y+3,4,1,ink)
   }
  }
  for(const b of s.pieces)if(!b.out){
   for(let j=b.trail.length-1;j>=0;j--){
    const d=10-j,p=b.trail[j];r(p.x-d/2,p.y-d/2,d,d,b.color+'54')
   }
   square(b)
  }
  r(0,0,320,15,ink);r(0,159,320,15,ink);
  label('MANCHE '+String(s.round).padStart(2,'0'),8,8,12,light);
  for(const [i,b] of s.pieces.entries()){
   r(120+12*i,4,8,8,b.out?'#604366':b.color);if(!b.out)r(120+12*i,4,8,2,'#ffffff8c')
  }
  label(s.count+' / '+shades.length,311,8,13,light,'right');
  for(let j=0;j<26;j++)r(5+j*12,165,8,3,j%2?'#8f477e':'#c66493');
  paintSparks(s,r);
  if(s.end){
   r(0,15,320,144,'#28143474');r(101,65,118,45,ink);r(104,68,112,39,'#ffe390');
   label('VICTOIRE',175,89,21,ink,'center');
   c.save();c.translate(124,87-abs(sin((s.t-s.end)*6))*4);c.scale(1.8,1.8);square({...s.winner,x:0,y:0});c.restore()
  }
 }

 // La bille ne traverse que l'ouverture de l'anneau actif. Quand un anneau
 // éclate, son voisin continue de tourner et prend doucement sa place.
 const count=24,base=42,pitch=5,rad=4.25;
 const palette=['#63eddf','#57baff','#9176ff','#e57cea','#ff6687','#ffab60','#ffe280','#a8f574'];
 function startOrbit(s){
  s.t=0;s.end=0;s.round++;s.left=count;s.r=base;s.bounces=0;s.last=0;
  s.turn=s.round%2?1:-1;s.a=s.round*.92;s.gap=.53;
  s.ball={x:-10,y:15,u:117*s.turn,v:-138,trail:[]}
 }
 function stepOrbit(s){
  const b=s.ball;
  if(s.end){
   if(s.t-s.end>1.55)startOrbit(s);
   return
  }
  const elapsed=s.t-s.last;
  s.gap=.5+.09*sin(s.t*.93)+min(2.8,max(0,elapsed-1.6)*.95);
  s.a+=dt*s.turn*(1.31+.25*cos(s.t*.91));
  s.r=max(base,s.r-21*dt);
  if(s.steps%2===0)trail(b,14);
  b.v+=dt*136;b.x+=b.u*dt;b.y+=b.v*dt;
  const d=hypot(b.x,b.y);
  if(d<s.r-rad-1)return;
  const nx=b.x/d,ny=b.y/d;
  if(cos(atan2(b.y,b.x)-s.a)>cos(s.gap-rad/s.r)&&s.r<72){
   s.left--;s.last=s.t;
   const tint=palette[(count-s.left-1)%palette.length];
   spark(s,160+b.x,87+b.y,tint,15,66);
   s.r+=pitch;s.a+=s.turn*.166;s.gap=.5;
   if(!s.left){
    s.end=s.t;
    for(let i=0;i<8;i++)spark(s,160+base*cos(i*turn/8),87+base*sin(i*turn/8),palette[i],9);
   }
   return
  }
  b.x=nx*(s.r-rad-1);b.y=ny*(s.r-rad-1);
  const vn=b.u*nx+b.v*ny;
  if(vn<=0)return;
  const v=max(153,min(202,hypot(b.u,b.v)));
  // Évite qu'un trajet rasant colle longtemps à la couronne.
  const tangent=max(-v*.89,min(v*.89,b.v*nx-b.u*ny+s.turn*4));
  const inward=Math.sqrt(v*v-tangent*tangent);
  b.u=-nx*inward-ny*tangent;b.v=-ny*inward+nx*tangent;s.bounces++;
  spark(s,160+nx*s.r,87+ny*s.r,light,4,36)
 }
 function paintOrbit(s,c,r,label,dot){
  r(0,0,320,174,'#0e1030');
  for(let k=0;k<93;k++)r(k*81%320,k*37%174,1+(k%2),1+(k%2),k%4?'#292755':'#75639b');
  for(let i=s.left-1;i>=0;i--){
   const z=s.r+i*pitch,phase=s.a+s.turn*.166*i;
   const gap=i===0?s.gap:.5+.066*sin(i*.27+s.t*.93),tone=palette[(i+count-s.left)%palette.length];
   c.beginPath();c.arc(160,87,z,phase+gap,phase+turn-gap);
   c.strokeStyle=tone;c.lineWidth=i?2.75:3.35;c.stroke();
   for(const a of [phase-gap,phase+gap]){
    const x=160+z*cos(a),y=87+z*sin(a);
    dot(x,y,i?1.4:2.4,i?tone:light)
   }
  }
  const b=s.ball;
  if(!s.end){
   label(String(s.left),160,88,24,'#f5f2ff','center');
   for(let i=b.trail.length-1;i>=0;i--){
    const q=b.trail[i];c.globalAlpha=.68*(14-i)/14;dot(q.x+160,q.y+87,4-i*.2,'#b1f5ff')
   }
   c.globalAlpha=1;
   dot(b.x+160,b.y+87,rad+2,'#6adbff6a');dot(b.x+160,b.y+87,rad,'#c7efff');dot(b.x+159,b.y+86,rad-.8,light)
  }else label('BRAVO !',160,88,26,'#ffec91','center');
  paintSparks(s,r)
 }
 return function run(channel,c,mode,t,r,label,dot){
  let s=screens.get(channel);
  if(!s||s.mode!==mode||t<s.time){
   s={mode,round:0,steps:0,time:t,carry:0,sparkles:[]};screens.set(channel,s);
   if(mode)startOrbit(s);else startBoard(s)
  }
  // Après une longue absence, reprendre en douceur sans simuler les heures passées.
  s.carry+=min(.4,t-s.time);s.time=t;
  while(s.carry>=dt){
   s.carry-=dt;s.t+=dt;s.steps++;
   if(mode)stepOrbit(s);else stepBoard(s);
   updateSparkles(s)
  }
  if(mode)paintOrbit(s,c,r,label,dot);else paintBoard(s,c,r,label)
 }
}
