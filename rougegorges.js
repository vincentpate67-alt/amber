'use strict';
// Quatre petits voisins. Leurs perchoirs suivent les vrais bancs et chapeaux.
// Une seule version du plumage en mémoire, avec des pivots pour chaque aile.
function AmberRobins(T,parent,perches,fx,audio){
 const {sin,cos,hypot,PI,max,min,atan2}=Math,{clamp,damp,angle}=SnowMotion;
 const rand=AmberHiver.random(844),smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x));
 const cube=new T.BoxGeometry(),round=new T.DodecahedronGeometry(1),leaf=new T.IcosahedronGeometry(1);
 const palette=new Map();
 function part(p,g,col,x,y,z,w,h,d,pitch=0,roll=0){
   if(!palette.has(col))palette.set(col,new T.MeshLambertMaterial({color:col,flatShading:true}));
   const m=new T.Mesh(g,palette.get(col));
   m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(pitch,0,roll);p.add(m);
 }
 function pivot(p,x,y,z){
   const q=new T.Group();p.add(q);q.position.set(x,y,z);return q;
 }
 const brown=0x613346,navy=0x342b43,cream=0xffedcc,brick=0xf45027,foot=0xb35a34,ink=0x211c31;
 const model=new T.Group(),body=pivot(model,0,.203,0),head=pivot(body,0,.145,.09);
 const eyes=pivot(head,0,.018,0),tail=pivot(body,0,.038,-.131),legs=pivot(model,0,0,0);
 part(body,round,brown,0,0,-.013,.191,.179,.235);
 part(body,round,cream,0,-.036,.052,.182,.153,.197);
 part(body,round,brick,0,.05,.112,.166,.146,.161);
 part(head,round,brown,0,0,0,.171,.169,.17);
 part(head,round,0xf86129,0,-.017,.041,.164,.149,.158);
 part(head,leaf,0xffae38,0,-.028,.208,.051,.035,.086);
 part(head,cube,ink,0,-.041,.212,.058,.013,.055);
 for(const side of [-1,1]){
   part(eyes,cube,ink,side*.101,0,.151,.041,.048,.03);
   part(eyes,cube,0xffffee,side*.105,.011,.167,.017,.017,.008);
   part(head,leaf,0xffac56,side*.134,-.026,.105,.032,.019,.036);
   part(legs,cube,foot,side*.065,.054,.018,.024,.113,.025);
   part(legs,cube,foot,side*.065,.014,.047,.044,.027,.117);
   part(tail,leaf,navy,side*.037,.012,-.113,.063,.029,.223);
   part(tail,cube,cream,side*.04,.025,-.219,.053,.017,.026);
   const wing=pivot(body,side*.15,.051,-.008);
   part(wing,leaf,navy,side*.147,0,-.03,.22,.077,.139);
   part(wing,leaf,0x855063,side*.105,.036,-.006,.156,.056,.136);
   part(wing,leaf,0xb47667,side*.097,.063,.02,.117,.037,.075);
   for(let j=0;j<3;j++){
     part(wing,leaf,0x4f384d,side*(.248-.035*j),-.017,.018-j*.059,.152,.036,.055,0,-.089*side);
     part(wing,cube,cream,side*.193,.043,.045-j*.052,.033,.024,.048);
   }
   AmberAtelier.rigid(wing);
 }
 for(const p of [body,head,tail,eyes,legs])AmberAtelier.rigid(p);
 // À distance, une seule silhouette remplace les sept parties animées.
 const silhouette=new T.Group();
 part(silhouette,leaf,brown,0,.203,-.02,.216,.19,.26);
 part(silhouette,leaf,cream,0,.164,.062,.197,.167,.217);
 part(silhouette,leaf,brick,0,.259,.109,.181,.172,.177);
 part(silhouette,leaf,brown,0,.349,.089,.185,.179,.182);
 part(silhouette,leaf,0xf86129,0,.329,.135,.178,.163,.167);
 part(silhouette,leaf,0xffae38,0,.315,.291,.051,.035,.086);
 part(silhouette,leaf,navy,0,.258,-.248,.101,.031,.236,.21);
 for(const side of [-1,1]){
   part(silhouette,leaf,navy,side*.159,.229,-.121,.089,.104,.223);
   part(silhouette,cube,ink,side*.1,.362,.242,.043,.05,.033);
 }
 AmberAtelier.rigid(silhouette);
 // Rigid meshes are appended after the independent pivots.
 const birds=perches.map(([hat,bench],j)=>{
   const root=model.clone(),[body,feet]=root.children,[head,tail,left,right]=body.children;
   const a=hat.angle+(j%2?-.6:.34);
   parent.add(root);root.position.copy(hat);root.rotation.y=a;
   const distant=silhouette.children[0].clone();distant.visible=false;root.add(distant);
   return {root,body,feet,head,eyes:head.children[0],tail,left,right,distant,
     points:[hat,bench],index:0,waiting:12+j*4,look:0,lookAt:0,phase:2.73*j,
     moving:false,age:2,turn:a,start:a,hop:0,peck:0,rest:1+j*.41,tilt:0};
 });
 let cooldown=0;
 function flutter(origin,amount){
   for(let j=0;j<amount;j++){
     const a=rand()*6.28;
     fx.bit(origin.x+sin(a)*.12,origin.y+.04,origin.z+cos(a)*.12,sin(a)*.46,.31+rand()*.63,cos(a)*.46,
       .025+rand()*.033,.26+.144*rand(),0xfffaff,4);
   }
 }
 function update(p,t,dt,active,yaw,eye){
   cooldown-=dt;
   for(const b of birds){
     const {root,body,feet,head,left,right,tail}=b;
     const a=b.points[b.index],d=b.points[1-b.index],u=t+b.phase;
     const dx=p.x-a.x,dz=p.z-a.z,range=hypot(dx,dz);
     const far=!b.moving&&eye.distanceToSquared(a)>(b.distant.visible?17*17:20*20);
     b.distant.visible=far;body.visible=!far;
     b.age+=dt;
     b.look-=dt;b.rest-=dt;b.waiting-=dt;
     if(!b.moving){
       const scared=range<(p.dash?4.1:p.speed>4?2.75:p.low>.3?1.32:1.86)&&Math.abs(p.y+1.33-a.y)<2.2;
       const room=hypot(d.x-p.x,d.z-p.z)>1.94;
       if(active&&b.age>2.2&&room&&(scared||b.index&&b.waiting<0&&range>4.33)){
         b.start=root.rotation.y;b.turn=atan2(d.x-a.x,d.z-a.z);
         b.moving=true;b.age=0;b.peck=b.hop=0;
         b.duration=1.27+.102*hypot(a.x-d.x,a.z-d.z);
         if(range<13){
           flutter(a,6);
           if(cooldown<0){
             const pan=-(dx*cos(yaw)+dz*sin(yaw))/max(1,range);
             audio.fx('robin',{pan,level:Math.max(.09,1-range/14),pitch:.95+.11*rand()});
             cooldown=1.4;
           }
         }
       }
     }
     let flight=0,flap=0;
     if(b.moving){
       const k=min(1,b.age/b.duration),f=smooth(k),arc=sin(PI*k);
       flight=smooth(k*5)*smooth((1-k)*6);
       // Start vertically, then glide over the lamps. Settle feet first.
       root.position.lerpVectors(a,d,f);
       root.position.x+=cos(b.turn)*arc*.83;
       root.position.z-=sin(b.turn)*arc*.83;
       root.position.y+=arc*(3.46+.085*sin(17*k));
       const target=b.turn+angle(d.angle-b.turn)*smooth((k-.72)/.28);
       root.rotation.y=b.start+angle(b.turn-b.start)*smooth(k/.172)+angle(target-b.turn);
       root.rotation.x=-.71*cos(k*PI)*flight;
       root.rotation.z=.139*sin(k*PI*2)*flight;
       flap=sin(k*PI*22)*(.46+.54*cos(PI*k)**2);
       if(k===1){
         b.index=1-b.index;b.moving=false;b.age=0;b.waiting=5.81+4*rand();b.rest=.517;
         if(range<12)flutter(d,4);
       }
     }else{
       if(b.look<=0){b.look=.43+1.11*rand();b.lookAt=(rand()-.5)*1.47;b.tilt=(rand()-.5)*.51}
       if(b.rest<=0){
         b.rest=2.3+3.1*rand();
         if(rand()<.43)b.hop=.38;else b.peck=.74;
       }
       b.hop=max(0,b.hop-dt);b.peck=max(0,b.peck-dt);
       const hop=sin(PI*b.hop/.38);
       root.position.copy(a);root.position.y+=hop*.093;
       const target=a.angle+(active&&range<5?clamp(angle(atan2(dx,dz)-a.angle),-1.36,1.36):b.lookAt*.46);
       root.rotation.y+=angle(target-root.rotation.y)*(1-Math.exp(-dt*(hop?16:4.7)));
       root.rotation.x=.066*sin(u*3.1)+.14*hop;root.rotation.z=0;
     }
     const peck=Math.pow(sin(PI*2*b.peck/.74),4),settle=max(0,1-b.age*5)*sin(b.age*5*PI);
     feet.visible=!far&&flight<.45;
     if(far)continue;
     body.position.y=.203+.007*sin(u*4.4)-.044*settle-.055*peck;
     body.rotation.x=.23*peck+.48*flight;
     head.rotation.y=damp(head.rotation.y,b.lookAt*(1-flight),8.8,dt);
     head.rotation.z=damp(head.rotation.z,b.tilt*(1-flight),7.4,dt);
     head.rotation.x=.034*sin(4*u)+.92*peck-flight*.376;
     b.eyes.scale.y=(u%3.94<.106)?.14:1;
     tail.rotation.x=.21+.13*sin(5.36*u)+.36*peck-.31*flight;
     for(let j=0;j<2;j++){
       const side=j?1:-1,wing=j?right:left;
       wing.rotation.set(.05,side*(1.363-flight*1.164),side*(-.292+.056*sin(3.2*u)+flight*(.378+flap*1.12)),'YXZ');
     }
   }
 }
 return {update};
}