'use strict';
// Le petit voisin du banc ouest. Repère local du chat, museau vers +Z.
function AmberBiscotte(T,scene,world,kit){
 const {batch,cube,ball,round,cone,geometry,matte}=kit;
 const {PI,sin,cos,hypot,min,max,atan2,abs,exp}=Math;
 const {angle,ground,clamp,damp}=SnowMotion;
 const ginger=0xf2913e,caramel=0xbd512f,apricot=0xffbb60,cream=0xffefd6,pink=0xf79686;
 const spruce=0x187769,mint=0x47c691,honey=0xffcd48,ink=0x372238;
 const group=p=>{const n=new T.Group();p.add(n);return n};
 function bake(b,parent){
  const n=b.finish(matte,false,false);parent.add(n);return n
 }
 const orb=(b,c,x,y,z,w,h=w,d=w)=>b.add(round,x,y,z,w,h,d,c);
 const box=(b,c,x,y,z,w,h,d,yaw=0,roll=0)=>b.add(cube,x,y,z,w,h,d,c,yaw,0,roll);
 const root=group(scene),body=group(root),head=group(body);
 root.name='Biscotte';root.visible=false;
 const coat=batch(),face=batch(),eyes=batch(),ears=[],feet=[];
 orb(coat,ginger,0,0,-.045,.242,.226,.398);
 orb(coat,apricot,0,.03,.184,.213,.249,.207);
 orb(coat,cream,0,-.06,.233,.164,.173,.178);
 for(let i=0;i<3;i++)orb(coat,caramel,0,.127,.057-i*.127,.193,.094,.038);
 coat.add(cone(10,.94),0,.136,.185,.24,.114,.231,spruce);
 coat.add(cone(10),0,.136,.185,.24,.024,.237,mint);
 orb(coat,honey,0,.093,.423,.059);
 box(coat,ink,0,.084,.477,.043,.012,.008);
 for(let j=0;j<2;j++)box(coat,j?mint:spruce,-.215,.103-j*.054,.073-j*.046,.059,.096,.24,-.24,-.1);
 bake(coat,body);
 orb(face,ginger,0,0,0,.341,.285,.283);
 orb(face,cream,0,-.091,.118,.292,.169,.193);
 for(let j=-1;j<=1;j++)box(face,caramel,.083*j,.159,.219,.038,j?.103:.149,.035,-j*.21,-j*.16);
 const earShape=geometry([-.115,0,0,.115,0,0,.057,.225,-.033,0,.048,-.119],null,
   [0,1,2,0,2,3,3,2,1,1,0,3]);
 for(const s of [-1,1]){
  const ear=batch();
  ear.add(earShape,0,0,0,s,1,1,caramel);
  ear.add(earShape,0,.011,.009,s*.76,.781,.68,pink);
  const piece=bake(ear,head);piece.position.set(.204*s,.152,.025);ears.push(piece);
  orb(face,cream,s*.223,-.093,.109,.114,.081,.099);
  box(face,pink,.218*s,-.056,.221,.062,.032,.02,s*.67);
  for(let j=0;j<2;j++)box(face,cream,.272*s,-.093-j*.047,.224,.198,.012,.013,s*.173,s*(j?-.193:.091));
  orb(face,cream,s*.046,-.085,.282,.076,.059,.054);
  box(face,ink,s*.03,-.104,.334,.063,.013,.012,s*.22,s*.29);
  box(eyes,ink,s*.145,.01,.256,.089,.111,.042,s*.47);
  box(eyes,ink,s*.145,.01,.256,.061,.137,.041,s*.47);
  box(eyes,cream,s*.149-.009,.035,.288,.031,.034,.015,s*.43);
  box(eyes,0xa96436,s*.142,-.033,.281,.039,.017,.013,s*.4);
 }
 box(face,ink,0,-.093,.328,.016,.047,.015);
 orb(face,0xbe5451,0,-.066,.329,.046,.032,.031);
 bake(face,head);
 const gaze=bake(eyes,head);
 // À hauteur de museau, elle offre une patte. Le cœur reste dans le décor.
 const love=batch(),pixels=['.##..##.','#hh##rr#','#hrrrrr#','#rrrrrr#','.#rrrr#.','..#rr#..','...##...'];
 for(let j=0;j<pixels.length;j++)for(let i=0;i<8;i++){
  const c=pixels[j][i];if(c!=='.')box(love,c==='#'?0x832043:c==='r'?0xff4566:0xffe6c6,(i-3.5)*.032,(3-j)*.032,0,.032,.032,.026)
 }
 const heart=bake(love,root);heart.visible=false;heart.name='Petit cœur';
 let greeting=0,lastPat=-20,waiting=false,stepped=false,pawLift=0;
 const leg=batch();
 orb(leg,ginger,0,.14,0,.087,.139,.095);orb(leg,cream,0,.044,.023,.097,.068,.115);
 for(let i=0;i<4;i++){
  const n=i?feet[0].clone():bake(leg,root);root.add(n);feet.push(n)
 }
 const tail=new T.InstancedMesh(ball,new T.MeshLambertMaterial({flatShading:true}),15);
 tail.frustumCulled=false;root.add(tail);
 const bone=new T.Object3D(),color=new T.Color(),right=new T.Vector3();
 for(let j=0;j<tail.count;j++)tail.setColorAt(j,color.set(j>11?cream:j%4<2?caramel:ginger));
 const shade=new T.Mesh(cone(14,1),new T.MeshBasicMaterial({color:0x49365d,opacity:.236,transparent:true,depthWrite:false}));
 root.add(shade);

 // Quelques points de passage dans la clairière suffisent pour rentrer au panier.
 // Aucun collider n’est ajouté au parcours d’Amber.
 const home={x:-3.03,z:16.68};
 const camp={x:-2.25,z:30.17};
 const crossings=[home,{x:-1.6,z:24.77},{x:-1.26,z:14.17},{x:-2.2,z:18.92},{x:-6.55,z:13.03},{x:-4.6,z:19.2}];
 let x=home.x,z=home.z,facing=.53,speed=0,phase=0,step=0,side=1,clock=0,nap=0;
 let poseUntil=-1;
 function portrait(){
   if(chase||clock-lastJump<.86)return;
   poseUntil=clock+1.29;
   restUntil=max(restUntil,poseUntil+.62)
 }
 let chase=null,route=[],stretch=0,restUntil=0,helloAt=-12,lastJump=-10,alert=0,roamAfter=12;
 const dist=(x,z,q)=>hypot(q.x-x,q.z-z);
 function pass(ax,az,to){
  const n=Math.ceil(dist(ax,az,to)/.246);
  for(let i=1;i<=n;i++){
   const u=ax+(to.x-ax)*i/n,v=az+(to.z-az)*i/n,h=ground(u,v);
   for(const o of world.near(u,v)){
    if(o.top>h+.12&&o.bottom<h+.91&&world.intersect(o,u,v,.385,h,h+.86))return false
   }
  }
  return true
 }
 function path(to){
  if(pass(x,z,to))return [to];
  let via=null,best=Infinity;
  for(const a of crossings){
   const d=dist(x,z,a)+dist(a.x,a.z,to);
   if(d<best&&pass(x,z,a)&&pass(a.x,a.z,to)){via=a;best=d}
  }
  return via?[via,to]:null
 }
 function snow(x1,z1,t){
  if(hypot(x1-home.x,z1-home.z)>8.9||t-lastJump<.58||hypot(x1-x,z1-z)>10.75)return;
  const to={x:x1,z:z1},road=path(to);
  if(!road)return;
  // Conserver un chemin de retour, même après deux lancers successifs.
  if(!pass(home.x,home.z,to)&&!crossings.some(q=>pass(home.x,home.z,q)&&pass(q.x,q.z,to)))return;
  poseUntil=-1;chase=to;route=road;alert=.27;restUntil=t+5;roamAfter=t+17
 }
 function reset(){
  x=home.x;z=home.z;facing=.53;route=[];chase=null;poseUntil=-1;
  heart.visible=waiting=stepped=false;greeting=pawLift=0;lastPat=-20;
  speed=step=alert=nap=stretch=0;lastJump=helloAt=-14;roamAfter=clock+8
 }
 function tick(t,dt,p,camera,fx,audio,quality){
  clock=t;
  const away=dist(x,z,p),near=away<4.2;
  root.visible=dist(x,z,camera.position)<(quality?28:20);
  if(!root.visible&&!route.length&&dist(x,z,home)<.2)return;
  right.set(1,0,0).applyQuaternion(camera.quaternion);
  const pan=clamp(((x-p.x)*right.x+(z-p.z)*right.z)/max(.4,away),-.81,.81);
  if(!route.length&&t>restUntil&&dist(x,z,home)>.18){
   route=path(home)||[];restUntil=t+1.24
  }
  if(!route.length&&!near&&t>roamAfter&&t>restUntil&&dist(x,z,home)<.2){
   const goal=dist(x,z,p)<19&&p.z>24?camp:crossings[2+Math.floor(t*.37)%3];
   if(pass(x,z,goal)){route=[goal];restUntil=t+(goal===camp?38:5.73)}
   roamAfter=t+21
  }
  if(!chase&&away<.93&&!route.length&&p.y<ground(x,z)+.82&&t-lastJump>1.17){
   const a=atan2(x-p.x,z-p.z);
   for(const turn of [0,.9,-.9,1.67,-1.67]){
    const q={x:x+1.23*sin(a+turn),z:z+1.23*cos(a+turn)};
    if(dist(q.x,q.z,home)<8&&pass(x,z,q)&&pass(home.x,home.z,q)){
     route=[q];restUntil=t+2.7;break
    }
   }
  }
  alert=max(0,alert-dt);
  const posing=t<poseUntil&&away<9;
  const target=posing?null:route[0];
  let aim=facing;
  if(posing)aim=atan2(camera.position.x-x,camera.position.z-z);
  else if(target)aim=atan2(target.x-x,target.z-z);
  else if(near&&away>.7)aim=atan2(p.x-x,p.z-z);
  else if(!near)aim=.53+.34*sin(t*.372);
  facing+=angle(aim-facing)*(1-exp(-(posing?7:target?11:3.26)*dt));
  const closing=target&&dist(x,z,target),ready=target&&!alert&&abs(angle(aim-facing))<.79;
  const stride=chase?4.7:away<1.6?2.55:1.55;
  speed=damp(speed,ready?min(stride,.64+closing*4):0,13,dt);
  const move=ready?min(closing,speed*dt):0;
  if(move>0){
   x+=sin(aim)*move;z+=cos(aim)*move;phase+=move*8.46;step+=move;
   if(step>.328&&root.visible){
    side=-side;step-=.328;
    const px=x-.174*sin(facing)+side*.113*cos(facing),pz=z-.174*cos(facing)-side*.113*sin(facing);
    fx.paw(px,pz,facing,side);
    if(chase)fx.bit(px,ground(px,pz)+.046,pz,-sin(aim)*.54,.99,-cos(aim)*.54,.046,.263,0xf2f5ff,7.36)
   }
  }
  if(target&&closing-move<(target===chase?.248:.103)){
   route.shift();
   if(target===chase){lastJump=t;chase=null;restUntil=t+2.82}
  }
  const age=t-lastJump;
  if(age>0&&age-dt<=0&&root.visible){
   fx.spray(x+sin(facing)*.28,ground(x,z),z+cos(facing)*.28,12,.71);
   if(away<10)audio?.fx('paw',1/(1+away*.17),pan)
  }
  if(away>5.4&&helloAt<t-12)helloAt=-1;
  if(near&&helloAt<0&&!route.length&&audio&&p.speed<2.74){helloAt=t;audio.fx('mew',1/(1+away*.13),pan)}
  if(!root.visible)return;
  const moving=min(1,speed*.86),look=angle(aim-facing);
  if(p.low<.22||away>3.9)waiting=stepped=false;
  const friendly=audio&&p.grounded&&p.low>.72&&p.speed<.56&&!p.punch&&!p.slide&&away<2.8&&away>.93
     &&abs(p.y-ground(x,z))<.55&&!route.length&&abs(look)<.56&&age>1.16;
  greeting=friendly&&!waiting?greeting+dt:0;
  // Si Amber masque le chat, le faire passer sur le côté sans orienter la caméra.
  if(!stepped&&greeting>.09&&t-lastPat>7&&dist(p.x,p.z,camera.position)>.95){
   const offset=(x-p.x)*right.x+(z-p.z)*right.z;
   stepped=true;
   if(abs(offset)<1.02){
    const sign=offset<-.16?-1:1;
    for(const dir of [sign,-sign]){
     const scale=min(.97,2.1/away),shift=1.57*dir-offset*scale;
     const q={x:p.x+(x-p.x)*scale+right.x*shift,z:p.z+(z-p.z)*scale+right.z*shift};
     if(dist(p.x,p.z,q)<2.78&&dist(q.x,q.z,home)<8.7&&pass(x,z,q)&&pass(home.x,home.z,q)){
      route=[q];restUntil=t+5.25;greeting=0;break
     }
    }
   }
  }
  if(greeting>.46&&t-lastPat>7){
   lastPat=t;waiting=true;restUntil=max(restUntil,t+2.42);
   audio.fx('purr',1/(1+away*.14),pan)
  }
  const elapsed=posing?t-(poseUntil-1.29):t-lastPat;
  pawLift=damp(pawLift,posing||elapsed<1.38&&!route.length&&near?1:0,10,dt);
  const u=(elapsed-.21)/1.46;
  heart.visible=u>0&&u<1&&away>.79;
  if(heart.visible){
   heart.position.set(.245*cos(facing),1.103+.298*u,-.245*sin(facing));
   heart.rotation.set(0,atan2(camera.position.x-x,camera.position.z-z)-facing,.105*sin(PI*3*u),'YXZ');
   heart.scale.setScalar(min(1,u*7,(1-u)*5)*(1+.115*sin(PI*5*u)))
  }
  const sit=1-moving;
  const bounce=chase&&target===chase&&closing<1.29&&!alert?.259*sin(PI*clamp((1.29-closing+move)/1.07,0,1)):0;
  const dig=age<.85?sin(PI*age/.85):0;
  nap=damp(nap,!posing&&!near&&!route.length&&t>restUntil&&sin(t*.337)<.21?1:0,4.22,dt);
  stretch=damp(stretch,near&&t-helloAt<1.16?1:0,6,dt);
  const floor=ground(x,z);
  root.position.set(x,floor+bounce,z);root.rotation.y=facing;
  const lift=.022*moving*abs(cos(phase))+.009*sin(3.12*t)+stretch*.034;
  body.position.set(0,.347+lift-.061*sit-.079*nap,0);
  body.rotation.x=-.306*sit+.12*nap+.246*dig;
  head.position.set(0,.295+.037*sit-.072*nap,.243);
  const tilt=posing?clamp(atan2(camera.position.y-floor-.74,max(.25,dist(x,z,camera.position))),-.3,.64):near?.174:0;
  head.rotation.set(.287*sit-tilt+.138*sin(t*2.35)*dig+.273*nap-.186*stretch,
    clamp(look,-.742,.742)+sin(t*1.35)*.119*sit,.061*cos(t*1.28)+.195*stretch-.246*pawLift,'YXZ');
  gaze.scale.y=max(.093,1-nap-.927*pawLift-clamp((sin(t*1.732)-.979)*104,0,1));
  for(let i=0;i<2;i++){
   ears[i].rotation.z=(i?1:-1)*(.05+.249*nap+.248*max(0,sin(t*3+i)-.8)*sin(32*t)+.18*min(1,alert*6));
  }
  feet.forEach((foot,i)=>{
   const sign=i%2?1:-1,front=i<2;
   const beat=phase+(front?0:PI)+(sign>0?0:PI),sniff=front?max(0,sin(23*age+i*PI))*dig:0;
   const footZ=(front?.202:-.168)+sin(beat)*.135*moving+sniff*.116;
   const u=sign*(front?.115:.147),h=ground(x+cos(facing)*u+sin(facing)*footZ,z-sin(facing)*u+cos(facing)*footZ);
   const wave=i===1?pawLift*(.88+.12*sin(10*elapsed)):0;
   foot.rotation.x=-.67*wave;
   foot.position.set(u,h-floor+.013+max(0,cos(beat))*.117*moving+sniff*.093+.185*wave,footZ+.193*wave);
   foot.scale.y=1+.285*sit*(front?1:-1)-.282*nap
  });
  const curl=.73*sit+.35*cos(t*2.9)+.44*nap;
  for(let i=0;i<tail.count;i++){
   const u=i/(tail.count-1),r=.072+.012*sin(PI*u);
   const v=1.86*curl*u;
   bone.position.set(-.54*u*sin(v),.263-.09*sit+u*(.21+.238*moving)-.167*sin(u*PI)+.056*sin(t*3-u*3)*u,-.31-u*(.523*cos(v)+moving*.092));
   bone.scale.setScalar(r);bone.updateMatrix();tail.setMatrixAt(i,bone.matrix)
  }
  tail.instanceMatrix.needsUpdate=true;
  shade.position.set(0,.012,0);shade.scale.set(.276,.009,.43-bounce*.49)
 }
 return {tick,snow,reset,root,portrait}
}
