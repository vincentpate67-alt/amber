'use strict';
// Same landmarks for paint, rigid contacts, keepers, scoring and the scripted practice shots.
const AmberPark={
 z:-61, goal:15, mouth:3.58, crossbar:3.14, rim:12.45, ring:.68, height:3.6,
 paint:8.6, lane:2.74, arc:8.45, boxDepth:4.8, boxHalf:5.45,
 inBox(x,z,k){
   // Inclure les lignes, y compris si la soustraction arrondit 4,8 vers le haut.
   const depth=this.goal-k*(x-this.foot.x),epsilon=1e-6;
   return depth>=-epsilon&&depth<=this.boxDepth+epsilon&&Math.abs(z-this.z)<=this.boxHalf+epsilon;
 },
 foot:{id:'foot',name:'Aboubakar',x:-19,w:15,d:9,r:.305},
 bench(f){return {x:f.x+3.9,z:this.z-f.d-1.91}},
 surface(x,z){if(Math.abs(z-this.z)>10.2)return '';for(const f of [this.foot,this.basket])if(Math.abs(x-f.x)<f.w+1.35&&Math.abs(z-this.z)<f.d+1.19)return f.id;return ''},
 basket:{id:'basket',name:'Kevin Garnett',x:19,w:14,d:8,r:.278}
};
function AmberCourts(T,scene,physics,kit){
 const {z,foot,basket,paint,lane,arc,rim,ring,height,mouth,crossbar,goal,boxDepth,boxHalf}=AmberPark;
 const {batch,box,cone,solid,bulbs,unlit,line,round,cube,ball,circleGeo,matte,lamp,glow,fir,rocks,snow,wood,red,amber}=kit;
 const {sin,cos,PI,abs,sqrt}=Math,{ground}=SnowMotion;
 const rail=(a,b,r,col)=>{rod(a,b,r,col);physics.beam(a,b,r)};
 const snowbank=0xe3e7ff,navy=0x253259,light=0xfff8d7,orange=0xff6a38,turf=0x478f4c;
 let seed=23;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const coat=batch(),rod=(a,b,r,c)=>line(solid,a,b,r,c,7);
 // A flat continuation below the old snow mesh and distant glades.
 coat.add(cube,0,-.55,-80,184,1,88,snowbank);
 for(let i=0;i<35;i++){
   const x=i*3.1-52;
   const setback=x>30?6:abs(x)<6?6.87:abs(abs(x)-19)<10?4.6:0;
   fir(x,-79-rand()*5-setback,5+rand()*7,-.58);
   fir(x+2,-88,7+rand()*9,-.72,false,1);
   rocks(x,-79-setback,1.3+rand()*3.4,-.14);
 }
 for(let s of [-1,1]){
   for(let i=0;i<16;i++){
     const x=s*((s>0?86:40)+rand()*2),Z=-45-i*2.08;
     fir(x,Z,4+rand()*6,-.6);
     if(i%2===0)rocks(x-s,Z,1.9,-.15);
   }
   for(let i=0;i<8;i++){
     const X=s*(6.9+i*3.65),Z=-37.9-i*1.07+(s>0&&i>=4?11:0);
     fir(X,Z,5+rand()*4,ground(X,Z)-.27,true);
     rocks(X,Z-1.6,1+rand(),ground(X,Z-1.6)-.4,true);
   }
   // Une trouée sépare les terrains. Les deux arbres du milieu reculeraient
   // dans le filet, on les reporte sur les épaules enneigées de la grotte.
   for(let i=0;i<6;i++){
     const x=[3.04,2.77,7.36,9.25,2.91,5.27][i]+rand()*.24;
     fir(s*x,[-48,-53,-75.71,-76.3,-67.6,-74.7][i],4.2+rand()*3.7,-.38,true);
   }
   for(let i=0;i<14;i++){
     const x=s*(i<9?3.16:3.16+(i-8)*3.25),Z=i<9?-26-1.42*i:-37.36-(i-8)*2;
     if(i%4===0)lamp(x,Z,0,i===4);
     else box(x,ground(x,Z)+.035,Z,.42,.13,1.02,0xc0b3cd,i<9?0:-s*1);
   }
   for(let i=1;i<=4;i++){
     const x=s*i*3.22,Z=-42.6-i*2.02;
     box(x,ground(x,Z)+.064,Z,.43,.14,1.52,0xc0b3cd,-s*1.01);
   }
 }
 // Overlapping banks close the horizon even from the top of a jump at the rails.
 // The back rows share the distant forest batch without additional shadow casters.
 for(const side of [-1]){
   for(let j=0;j<15;j++){
     const Z=-36-j*3.86-rand(),rise=2.3+rand()*2.2;
     coat.add(round,side*(46+rand()*2),-.68,Z,7.8,rise,5.6,0xc0c9ee,side*.13);
     coat.add(round,side*46,rise*.46-.5,Z,7.26,rise*.65,5.34,snow,side*.13);
     fir(side*(45+rand()*2),Z,7+rand()*6,rise*.68,false,1);
     fir(side*(52+rand()*3),Z-1.92,10+rand()*7,-.35,false,1);
     if(j<12){
       const x=side*(39.75+.74*rand());
       fir(x,Z-.9,3.8+rand()*2.5,-.35);
       coat.add(round,x,-.4,Z,1.52,1.21+rand()*.78,3.47,0xeff3ff);
     }
   }
   for(let i=0;i<6;i++){
     const Z=-35-i*10+rand()*3,X=side*(63+rand()*6),h=10+rand()*13,a=rand()*PI;
     coat.add(cone(7),X,h*.5-2,Z,17,h+4,15,0x6e699c,a);
     coat.add(cone(7),X,h-(h+4)*.218,Z,7.58,(h+4)*.442,6.69,0xf6e6ff,a);
   }
   // Bend the forest into the inside corner behind the benches, away from the trails.
   for(let j=0;j<6;j++){
     const X=side*(29+j*1.95),Z=-44+rand()*1.7;
     fir(X,Z,6+rand()*5,ground(X,Z)-.3);
     rocks(X,Z-1.8,1.52+rand()*.97,-.16);
   }
 }
 for(let j=0;j<19;j++){
   const X=-48+j*5.25;
   coat.add(round,X,-.76,abs(X)<9?-89:-84,6.9,3.5+rand()*2,7.2,0xe6ecff);
   fir(X+1,-84-rand(),8+rand()*6,1.88,false,1);
 }
 // Wooden directional signs with hand-painted football and basketball pictograms.
 const sign=new T.Group();scene.add(sign);sign.position.set(0,0,-42.25);
 const sz=sign.position.z;
 box(0,1.86,sz,.34,3.84,.32,wood);
 box(0,3.793,sz,.44,.12,.43,snow);
 physics.add(0,sz,.17,.16,-1,3.85,0,false,'post');
 // A low timber base and two braces make the board's footprint visible in the snow.
 box(0,.29,sz,4.46,.63,.66,0x8c514a);
 box(0,.62,sz,4.55,.14,.72,snow);
 physics.add(0,sz,2.275,.36,-.16,.69,0,false,'wood');
 for(let k of [-1,1]){
   box(k*1.84,.31,sz,.22,.68,.71,wood);
   rail([k*1.02,.58,sz],[0,1.64,sz],.11,wood);
   solid.add(round,k*1.89,.675,sz,.36,.15,.37,snow);
   fir(k*1.54,sz,1.18,.54);
   fir(k*1.1,sz+.07,.75,.6);
 }
 for(const s of [-1,1]){
   const c=document.createElement('canvas');c.width=128;c.height=32;
   const g=c.getContext('2d');g.imageSmoothingEnabled=false;
   const paint=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   for(let i=0;i<16;i++){
     const cut=14-2*Math.floor(i/2);
     for(const y of [i,31-i]){
       paint(s<0?cut:0,y,128-cut,1,'#563345');
       if(y>1&&y<29)paint(2+(s<0?cut:0),y,124-cut,1,s<0?'#165c59':'#24325a');
       if(y<=2)paint(2+(s<0?cut:0),y,124-cut,1,'#fff6ed');
     }
   }
   const iconX=s<0?33:94;
   for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
     if(i*i+j*j>29)continue;
     let patch=s<0?i*i+j*j<=4||Math.abs(i*j)>=10||(!i&&j===-4):!i||!j||Math.abs(i)===Math.round(2+j*j/8);
     paint(iconX+i*2,16+j*2,2,2,patch?'#2a213b':s<0?'#fff9e1':'#ff8845');
   }
   g.fillStyle='#ffefb0';g.textAlign='center';g.font='900 18px monospace';
   g.fillText(s<0?'FOOT':'BASKET',s<0?82:43,23);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;
   const face=new T.Mesh(new T.PlaneGeometry(3.55,.89),new T.MeshBasicMaterial({map:tex,alphaTest:.5,side:T.DoubleSide}));
   const X=s*.87,Y=s<0?3.05:2.055;
   const panel=new T.Group();panel.position.set(X,Y,.16);panel.rotation.z=.036*s;sign.add(panel);
   const outline=new T.Shape();
   outline.moveTo(-s*1.775,-.445);outline.lineTo(s*1.395,-.445);outline.lineTo(s*1.775,0);
   outline.lineTo(s*1.395,.445);outline.lineTo(-s*1.775,.445);outline.closePath();
   const plank=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.157,bevelEnabled:false}),new T.MeshLambertMaterial({color:wood}));
   panel.add(plank);face.position.z=.161;panel.add(face);
   physics.add(X,sz+.24,1.775,.084,Y-.49,Y+.49,0,false,'sign');
 }
 function fence(x1,z1,x2,z2,count){
   const dx=(x2-x1)/count,dz=(z2-z1)/count,a=Math.atan2(-dz,dx);
   for(let i=0;i<=count;i++){
     const x=x1+dx*i,Z=z1+dz*i;
     box(x,.66,Z,.205,1.4,.205,wood);
     box(x,1.4,Z,.285,.12,.285,snow);
     if(i%2===1){
       for(let s of [-1,1]){
         solid.add(ball,x+s*.16,1.08,Z+.146,.21,.195,.09,red,0,0,s*.3);
         box(x+s*.115,.866,Z+.131,.14,.35,.052,0xb51f4a,0,0,s*.36);
       }
       solid.add(round,x,1.08,Z+.22,.094,.1,.065,amber);
     }
     if(!i)continue;
     const length=Math.hypot(dx,dz);
     for(const y of [.5,1.04])box(x-dx/2,y,Z-dz/2,length,.184,.128,0xa96a55,a);
     let prev=[x-dx,1.25,Z-dz];
     for(let k=1;k<=8;k++){
       const t=k/8,now=[x-dx+dx*t,1.25-.37*sin(PI*t),Z-dz+dz*t];
       line(solid,prev,now,.021,navy,4);
       if(k%2){bulbs.add(ball,now[0],now[1]-.02,now[2],.067,.106,.067,amber);glow(now[0],now[1],now[2],.6,0xff9836,.3)}
       prev=now;
     }
   }
   physics.add((x1+x2)/2,(z1+z2)/2,Math.hypot(x1-x2,z1-z2)/2,.098,-.4,1.32,a,false,'fence');
 }
 for(const field of [foot,basket]){
   const {x,w,d}=field,B=field===basket;
   const stripe=(u,v,l,h,c=light,y=.032)=>coat.add(cube,x+u,y,z+v,l,.007,h,c);
   const stroke=(u,v,U,V,c=light,width=.116,y=.034)=>{
     coat.add(cube,x+(u+U)/2,y,z+(v+V)/2,Math.hypot(u-U,v-V)+.018,.006,width,c,Math.atan2(v-V,U-u));
   };
   function curve(u,v,r,start=0,end=2*PI,n=54){
     for(let i=0;i<n;i++){
       const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
       stroke(u+r*cos(a),v+r*sin(a),u+r*cos(b),v+r*sin(b));
     }
   }
   stripe(0,0,2*w+2.7,2*d+2.38,B?navy:turf,.009);
   AmberHiver.pitch(T,scene,field,z,B);
   if(B){
     curve(0,0,1.83);
     for(let i=0;i<17;i++){
       const t=abs(i-8)/8;
       stripe(0,(i-8)*.126,2*(.079+(1-t)**3),.128,amber,.044);
     }
   }else{

     curve(0,0,2.94);coat.add(circleGeo,x,.042,z,.177,.01,.177,light);
   }
   stripe(0,0,.115,d*2);
   for(const s of [-1,1]){
     stripe(s*w,0,.125,2*d);stripe(0,s*d,2*w,.125);
     lamp(x+s*(w-.92),z-d-2.35);
     lamp(x+s*3.31,z+d+1.94,0,true);
     if(B){
       stripe(s*(paint+w)/2,0,w-paint,lane*2,orange,.026);
       for(const k of [-1,1]){
         stripe(s*(paint+w)/2,k*lane,w-paint,.113);
         for(let j=0;j<4;j++)stripe(s*(paint+.81+j*.98),k*(lane+.18),.13,.37);
       }
       stripe(s*paint,0,.123,lane*2);
       const a=Math.asin(7.5/arc),base=s>0?PI:0;
       curve(s*rim,0,arc,base-a,base+a,40);
       const q=rim-sqrt(arc*arc-7.5*7.5);
       for(const k of [-1,1])stripe(s*(w+q)/2,k*7.5,w-q,.115);
       curve(s*paint,0,1.86,base-PI/2,base+PI/2,20);
       const X=x+s*rim,P=x+s*(w+1.09),Y=height;
       box(P,1.63,z,.39,3.26,.48,navy);box(P,.94,z,.61,1.88,.75,0x263c6a);
       box(P,1.7,z,.64,.19,.77,orange);
       physics.add(P,z,.305,.375,-.1,1.88,0,false,'post');
       physics.add(P,z,.195,.24,1.82,3.26,0,false,'post');
       rail([P,3.12,z],[X+s*1.27,Y+.59,z],.17,navy);
       box(X+s*1.134,Y+.59,z,.357,.34,.44,navy);
       physics.add(X+s*1.134,z,.179,.22,Y+.42,Y+.76,0,false,'beam');
       box(X+s*.918,Y+.59,z,.175,1.96,3.04,navy);
       box(X+s*.81,Y+.59,z,.079,1.83,2.91,light);
       physics.add(X+s*.884,z,.122,1.52,Y-.39,Y+1.57,0,false,'board');
       for(let k of [-1,1]){
         box(X+s*.749,Y+.39,z+k*.639,.055,.88,.082,orange);
         box(X+s*.749,Y+.39+k*.41,z,.055,.085,1.35,orange);
       }
       box(X+s*.705,Y,z,.345,.115,.39,orange);
       physics.add(X+s*.705,z,.173,.058,Y-.058,Y+.058,0,false,'rim');
       const rimAt=i=>[X+ring*cos(i*PI/8),Y,z+ring*sin(i*PI/8)];
       for(let j=0;j<16;j++)physics.beam(rimAt(j),rimAt(j+1),.065,'rim');
       solid.add(new T.TorusGeometry(ring,.065,6,24),X,Y,z,1,1,1,orange,0,PI/2);
     }else{
       for(let k of [-1,1]){
         stripe((goal-boxDepth/2)*s,k*boxHalf,boxDepth,.115);
         curve(15*s,9*k,.67,s>0?(k>0?PI:PI/2):(k>0?1.5*PI:0),s>0?(k>0?1.5*PI:PI):(k>0?2*PI:PI/2),8);
       }
       stripe(s*(goal-boxDepth),0,.12,2*boxHalf+.06);
       const X=x+s*w;
       for(let k of [-1,1]){
         const Z=z+k*mouth;
         rod([X,0,Z],[X,crossbar,Z],.11,snow);
         rail([X,crossbar,Z],[X+s*1.36,crossbar,Z],.064,snow);
         rail([X+s*1.36,crossbar,Z],[X+s*1.92,.025,Z],.063,snow);
         rail([X,.05,Z],[X+s*1.92,.05,Z],.064,snow);
         physics.add(X,Z,.113,0,-.1,crossbar,0,true,'goalFrame');
         // Short strips follow the sloping edges. The goal mouth stays open.
         for(let j=0;j<6;j++){
           const depth=1.9-.54*(j+.5)/6;
           physics.add(X+s*depth*.5,Z,depth*.5,.028,crossbar*j/6,crossbar*(j+1)/6,0,false,'net');
         }
       }
       rod([X,crossbar,z-mouth],[X,crossbar,z+mouth],.111,snow);
       physics.beam([X,crossbar,z-mouth],[X,crossbar,z+mouth],.111,'goalFrame');
       rail([X+1.36*s,crossbar,z-mouth],[X+1.36*s,crossbar,z+mouth],.061,snow);
       rail([X+1.91*s,.055,z-mouth],[X+1.91*s,.055,z+mouth],.052,snow);
       physics.add(X+s*.68,z,.68,mouth,crossbar-.024,crossbar+.024,0,false,'net');
       physics.add(X+s*1.63,z,.032,mouth,0,crossbar,0,false,'net').lean=-.54*s/crossbar;
     }
   }
   fence(x-16.9,z-12.47,x+16.9,z-12.47,12);
   if(B)fence(x+16.9,z-2.85,x+16.9,z+2.85,3);
   else fence(x-18,z-12.47,x-18,z+11.7,8);
   // Rest bench, a two-tone duffel bag and a water bottle.
   const {x:bx,z:bz}=AmberPark.bench(field);
   for(let s of [-1,1]){
      box(bx+1.36*s,.42,bz,.21,.81,.76,wood);box(bx+s*1.36,.98,bz-.37,.15,1.23,.15,wood);
      box(bx,.773,bz+.231*s,3.69,.122,.415,0xc57954);
      box(bx,1.31+s*.164,bz-.42,3.69,.271,.13,0xa85443);
   }
   physics.add(bx,bz,1.84,.5,-.4,.834,PI,false,'bench').sideline=true;
   const color=B?navy:0x08745c;
   solid.add(cone(9,1),bx+1.21,.37,bz+1.07,.38,1.14,.36,color,0,0,PI/2);
   for(let k of [-1,1])box(bx+1.21+k*.303,.39,bz+1.07,.104,.68,.674,0xe88444);
   box(bx+1.21,.78,bz+1.07,.56,.091,.081,wood);
   solid.add(circleGeo,bx-1.3,1.09,bz,.127,.507,.127,0x5bcfca);
   solid.add(circleGeo,bx-1.3,1.39,bz,.089,.129,.089,orange);
   box(bx+.92,.86,bz,.67,.085,.86,snow);box(bx+.92,.678,bz+.454,.67,.445,.069,snow);
   box(bx+.92,.53,bz+.493,.68,.071,.02,red);
 }
 coat.finish(matte,false,true);
}
