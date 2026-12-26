'use strict';
// Accessoires articulés de Fabien, au rythme de la marche et du dialogue.
function FabienModele(T,parent){
 const B=AmberBois(T),{group,box,ball,cyl,beam,ring,paint,panel,bake}=B;
 const skin=0xffc599,cheek=0xdb825f,ink=0x231e31,hair=0x653936,gleam=0xa66442;
 const black=0x171929,cloth=0x273342,leather=0x67423b,green=0x47716a,gold=0xfebf65;
 const root=group(parent),body=group(root),head=group(body,0,2.132,0);
 const torso=group(body);
 ball(torso,green,0,.847,0,.443,.346,.34);
 cyl(torso,black,0,1.346,0,.395,.87,1.17,10).scale.z=.33;
 cyl(torso,cloth,0,1.753,0,.267,.176,.922);
 cyl(torso,leather,0,1.016,0,.425,.146,.98).scale.z=.364;
 box(torso,gold,0,1.008,.365,.236,.153,.045);
 box(torso,ink,0,1.009,.397,.148,.085,.023);
 const name=paint(96,24,c=>{
  c.fillStyle='#fffbec';c.textAlign='center';c.font='bold 17px sans-serif';c.fillText('BillaBong',48,17);
 });
 // Le lettrage épouse le torse jusqu'aux bretelles.
 const title=panel(torso,name,0,1.427,.361,.668,.184);
 title.geometry=new T.PlaneGeometry(1,1,8,1);
 const pos=title.geometry.getAttribute('position');
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i);pos.setZ(i,-.39*x*x)
 }
 for(let s of [-1,1]){
  const band=box(torso,green,s*.329,1.71,.166,.076,.061,.419);
  band.rotation.x=.344;
  for(let k=0;k<2;k++)box(torso,0xffcb6b,s*.345,1.199+k*.074,.304,.092,.012,.023);
  box(torso,0x374846,s*.346,1.236,.312,.046,.048,.013);
  box(torso,0xffce75,s*.44,1.039,.271,.029,.036,.023);
  box(torso,0x4f7969,s*.258,.832,.246,.197,.036,.036);
  box(torso,0xf5c583,s*.152,1.024,.355,.043,.115,.029)
 }
 box(torso,0xf2ae49,-.427,1.081,.287,.043,.193,.038);
 for(const s of [-1,1]){
  box(torso,green,s*.36,1.358,.224,.066,.748,.073,s*.077);
  box(torso,gold,s*.341,1.228,.263,.093,.092,.057);
  box(torso,leather,s*.404,1.039,.094,.16,.265,.316);
  box(torso,hair,s*.406,1.124,.095,.173,.11,.343);
  box(torso,gold,s*.41,1.104,.263,.067,.068,.035);
  box(torso,0x362638,s*.312,.803,.184,.17,.1,.132,.24*s);
  ball(torso,black,s*.443,1.547,0,.175,.203,.208)
 }
 bake(torso,true);
 // Pas de sphères superposées sur le visage. Chaque anneau décrit les tempes,
 // les joues ou la mâchoire. La carte de couleurs suit la même couture, à la nuque.
 const skull=group(head,0,.133,0);
 const sections=[
  [-.64,.04,.109,.131],[-.596,.24,.286,.111],[-.528,.367,.388,.058],
  [-.403,.478,.474,.026],[-.216,.561,.52,.014],[-.056,.58,.536,.014],
  [.152,.569,.531,.011],[.343,.551,.496,0],[.496,.451,.411,-.046],
  [.597,.305,.314,-.062],[.659,.116,.147,-.088],[.675,.001,.005,-.085]
 ];
 function contour(rows,col,material){
  const pos=[],uv=[],ix=[],N=20;
  for(let j=0;j<rows.length;j++){
   const [y,rx,rz,z]=rows[j];
   for(let i=0;i<=N;i++){
    const a=2*Math.PI*(i/N-.5),u=Math.sin(a),v=Math.cos(a);
    pos.push(rx*u,y,rz*v*(v>0?1+.183*u*u:1)+z);uv.push(i/N,(y+.64)/1.315);
    if(i&&j){const k=j*(N+1)+i;ix.push(k-N-2,k-N-1,k,k-N-2,k,k-1)}
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(ix);geo.computeVertexNormals();
  const o=new T.Mesh(geo,material||B.mat(col));skull.add(o);return o
 }
 const faceMap=paint(240,88,(c,w,h)=>{
  const mark=(x,y,l,k,color)=>{c.fillStyle=color;c.fillRect(x+120,y,l,k)};
  mark(-120,0,w,h,'#ffca9e');
  let seed=127;
  const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
  for(let k=-120;k<120;k++){
   const x=Math.abs(k+.5),edge=Math.min(1,x/42);
   const hairline=Math.round(14+1.32*Math.max(0,x-12)-Math.max(0,x-26)*.96);
   if(x>37)mark(k,0,1,Math.min(49,hairline),'#69432e');
   if(x>53){mark(k,0,1,70,'#6a432f');mark(k,70,1,19,'#c38b65');continue}
   const start=Math.round(67-19*edge*edge+(rand()-.5)*2.65);
   mark(k,start-1,1,90-start,'#dda47e');
   mark(k,start+3,1,86-start,'#b48266');
   if(x>36&&x<55)mark(k,37,1,21,'#aa7854');
   for(let y=start;y<88;y++)if(rand()<.189)mark(k,y,1,1,rand()<.52?'#99694d':'#d99d75');
   if(x<19)mark(k,61+Math.floor(x*.136),1,3,'#ecae8a');
  }
  for(const s of [-1,1]){
   c.save();c.translate(s>0?0:240,0);c.scale(s,1);
   mark(13,52,15,3,'#ffb48e');mark(17,55,9,1,'#ffb48e');
   mark(9,49,11,1,'#eaa17c');mark(7,40,16,2,'#de9971');
   mark(5,34,13,3,'#744632');mark(9,33,10,2,'#684535');
   mark(18,34,4,2,'#82513b');mark(22,35,3,2,'#9b6447');
   mark(6,61,6,2,'#bd8361');mark(1,60,8,2,'#a86644');
   mark(3,62,7,1,'#bc7a50');mark(10,63,4,2,'#d99a71');
   mark(6,67,4,1,'#9c533e');mark(9,66,2,1,'#af6253');
   mark(2,70,6,1,'#ebac87');mark(3,73,4,1,'#bd8260');
   c.restore()
  }
 });
 const complexion=new T.MeshLambertMaterial({map:faceMap.map,emissiveMap:faceMap.map,emissive:0x79716c});
 contour(sections,skin,complexion);
 const brown=0x785034,coffee=0x553529,sun=0xb58454;
 // Mèche soulevée à la raie, puis peignée vers l'arrière.
 contour([[.371,.51,.437,-.067],[.487,.537,.49,-.086],[.617,.439,.41,-.112],[.712,.231,.298,-.086],[.762,.003,.009,-.092]],brown);
 for(let j=-5;j<=5;j++){
  const h=.579-.0051*j*j+.057*Math.cos((j-1)*.71),x=.09*j;
  const lock=ball(skull,[brown,0x805436,0x885738,0x69412b][(j+5)%4],x,h,.067,.123,.123,.434-.004*j*j);
  lock.rotation.set(-.196-.121*Math.sin(j*.52),-.31+.027*j,-.309);
  const clip=ball(skull,j%3?0x93603c:0x996039,x-.077,h-.002,.328-.0039*j*j,.079,.102,.164);
  clip.rotation.set(-.614,-.518,-.68);
  beam(skull,sun,[x-.129,h-.024,.439-.005*j*j],[x-.063,h+.065,.413-.005*j*j],.014,.012)
 }
 for(const s of [-1,1]){
  ball(skull,brown,s*.513,.251,-.022,.092,.259,.346).rotation.x=.177;
  ball(skull,coffee,s*.538,.091,.132,.052,.17,.101);
  for(let j=0;j<4;j++){
   const x=s*(.537+.011*j);
   beam(skull,j%2?0x9b6846:0x704932,[x,.336-.04*j,.228],[x,.38-.04*j,-.171],.028,.056)
  }
  ball(skull,skin,s*.547,-.067,.03,.111,.154,.106);
  ball(skull,0xe68c73,s*.58,-.067,.094,.058,.086,.051);
  ball(skull,skin,s*.565,-.101,.119,.036,.049,.03);
  ball(skull,0x774832,s*.321,.116,-.397,.23,.326,.134)
 }
 ball(skull,0x76472f,0,.157,-.449,.516,.411,.182);
 for(let j=-4;j<=4;j++){
  const tu=ball(skull,j%2?0x774832:0x805133,j*.087,.148,-.512+.0119*j*j,.132,.332,.123);
  tu.rotation.z=.114-.04*j
 }
 // Nez et pommettes restent sobres pour laisser lire le sourire.
 ball(skull,0xffc096,0,-.045,.525,.073,.142,.08);
 ball(skull,0xffbd8f,0,-.119,.558,.095,.073,.087);
 for(const side of [-1,1])ball(skull,0xef996e,side*.063,-.155,.556,.046,.026,.046);
 bake(skull,true);
 const expressions=[],specs=group(head,0,.154,.581);
 for(const s of [-1,1]){
  const eye=group(head,s*.199,.133,.53);eye.rotation.y=.283*s;
  box(eye,0xfff8ea,0,0,0,.157,.082,.021);
  box(eye,0xfff8ea,0,-.006,.002,.122,.098,.021);
  box(eye,0x464436,-s*.014,0,.015,.096,.105,.018);
  box(eye,0x6a654a,-s*.014,-.023,.024,.061,.053,.011);
  box(eye,0x221b28,-s*.014,.005,.033,.059,.079,.011);
  box(eye,0xfffaf2,.008,.024,.041,.027,.028,.012);
  box(eye,0x774133,0,.049,.02,.162,.016,.026);
  box(eye,0x8c5142,s*.087,.032,.016,.031,.019,.016);
  const frame=group(specs,s*.214,-.017,-.02);
  frame.rotation.y=s*.192;
  const lens=[[-.178,.074],[-.144,.103],[.153,.103],[.196,.079],[.179,-.063],[.14,-.095],[-.113,-.095],[-.157,-.059]];
  for(let j=0;j<8;j++){
   const [x,y]=lens[j],[xx,yy]=lens[(j+1)%8];
   beam(frame,0x201c24,[s*x,y,.003],[s*xx,yy,.003],j===1?.032:.019,.03)
  }
  box(frame,0xe3c891,s*.181,.067,.023,.024,.013,.008);
  box(frame,0xfff7dd,s*.097,.071,.022,.053,.009,.006);
  beam(specs,0x201c24,[s*.396,.044,-.061],[s*.588,-.023,-.567],.029,.026);
  expressions.push(eye);bake(eye)
 }
 box(specs,0x201c24,0,.027,.018,.109,.024,.026);
 bake(specs);
 const lips=group(head,0,-.191,.507);
 box(lips,0x753731,0,.001,0,.168,.017,.024);
 for(const s of [-1,1])box(lips,0x773937,s*.102,.009,-.006,.051,.017,.024,s*.34);
 box(lips,0xffebce,0,.003,.007,.123,.006,.003);
 bake(lips);
 const arms=[],boots=[];
 for(const s of [-1,1]){
  const boot=group(root,s*.237,0,0);
  cyl(boot,green,0,.592,0,.179,.495,1.077,8);
  cyl(boot,0x223e42,0,.302,0,.173,.451,1.094,8);
  cyl(boot,0x6a9185,0,.523,0,.199,.081,.97,8);
  box(boot,gold,s*.134,.454,.131,.097,.097,.067);
  ball(boot,0x273842,0,.162,.09,.213,.174,.344);
  ball(boot,leather,0,.071,.089,.219,.081,.354);
  bake(boot,true);boots.push(boot);
  const arm=group(body,s*.446,1.569,0);
  cyl(arm,black,s*.087,-.222,0,.137,.472,1.23,7).rotation.z=s*.16;
  cyl(arm,cloth,s*.12,-.452,0,.147,.113,.95,7);
  ball(arm,skin,s*.121,-.594,.041,.161,.186,.158);
  ball(arm,skin,s*.019,-.563,.139,.086,.099,.085);
  if(s<0){
   cyl(arm,ink,s*.119,-.467,0,.16,.085,1,7);
   box(arm,0xade9de,s*.128,-.463,.144,.139,.1,.041)
  }
  bake(arm,true);arms.push(arm)
 }
 const phone=group(arms[0],-.106,-.676,.125);
 box(phone,0x194358,0,0,0,.223,.118,.366);
 box(phone,0x8febee,0,.062,0,.187,.014,.307);
 const rod=group(arms[1],.126,-.61,.043);
 const kit=CanneDuLac(T,B,AmberLac.rods[1]);
 rod.add(kit.root);
 kit.root.scale.setScalar(.717);kit.root.rotation.x=1.169;
 // Le fil rejoint le bouchon au-delà des planches, même quand Fabien relève le poignet.
 const filament=group(kit.root,.077,2.742,0),point=new T.Vector3(),qRod=new T.Quaternion();
 const silk=cyl(filament,0xffefd6,0,-.5,0,.009,1,1,5);
 const sinker=FlotteurDuLac(B,filament,1);
 const down=new T.Vector3(0,-1,0),lineTo=new T.Vector3();
 const shadow=new T.Mesh(new T.CircleGeometry(.543,14),new T.MeshBasicMaterial({transparent:true,opacity:.286,depthWrite:false,color:0x342745}));
 shadow.rotation.x=-Math.PI*.5;shadow.position.y=.019;root.add(shadow);
 function animate(n,t,dt,chat){
  const {sin,cos,abs,max,PI}=Math;
  const dialog=chat.active&&chat.partner?.n===n,action=dialog?chat.gesture:n.action;
  const on=k=>action===k?1:0,speaking=dialog&&chat.portoSpeaking;
  const low=n.shield,u=n.age,h=n.flinch,step=sin(n.walk)*n.motion;
  const wave=on('wave')+on('greet')+on('bye'),read=on('phone'),clean=on('glasses'),inspect=on('tackle'),cast=on('line');
  const clap=on('applaud'),bounce=sin(n.spring*PI/.54);
  root.position.set(n.x,n.y,n.z);root.rotation.y=n.face;
  body.position.y=.029*sin(t*3.1)+.052*abs(step)-.522*low-.16*bounce+.076*clap*abs(sin(t*11));
  body.rotation.z=.046*step+.089*h;
  head.rotation.set(.052+.04*sin(t*2.7)+.213*(inspect+read)+.11*cast+.106*low+.039*speaking*sin(t*10)-.213*h,dialog?0:.124*sin(1.48*t),.036*cos(t*2)-.08*wave);
  specs.position.y=.154+.058*clean*(1+sin(u*5));
  lips.scale.y=1*(speaking?1+2.7*abs(sin(t*18)):1+h*2);
  lips.scale.x=.963+.034*cos(t*3);
  for(let i=0;i<2;i++){
   const a=i?1:-1,arm=arms[i],boot=boots[i],side=i?1:0;
   boot.position.set(a*(.237+low*.064),max(0,a*step)*.153,cos(n.walk)*n.motion*.19*a);
   boot.rotation.x=-.181*a*step;
   expressions[i].scale.y=low>.5||t%3.793<.116||h>.56?.16:1;
   let lift=.109+a*.562*step+.051*sin(t*3.16+i)+h*.58;
   lift+=side*(wave*2.18+clean*2.518+inspect*1.153+cast*.283)+(1-side)*(read*1.83+inspect*(1.027+.179*sin(u*6)));
   lift+=clap*1.741+low*2.644+(speaking?.25+.23*sin(t*5+i):0);
   arm.rotation.x=SnowMotion.damp(arm.rotation.x,-lift,11,dt);
   arm.rotation.y=SnowMotion.damp(arm.rotation.y,-a*(.078+clap*(.903+.196*sin(t*16.5))+clean*.449+(1-side)*.491*read+.457*inspect+low*.35),13,dt);
   arm.rotation.z=SnowMotion.damp(arm.rotation.z,side*wave*(.31+.246*sin(t*9)),12,dt)
  }
  rod.visible=Boolean(inspect||cast);
  if(rod.visible){
   const tug=max(0,sin(u*1.48))**9;
   rod.rotation.x=inspect?.88+.169*sin(t*3.61):.353+.058*sin(t*2.94)-.222*tug;
   kit.crank.rotation.z+=dt*(inspect?3+2*sin(t*4):4*tug);
   kit.root.getWorldQuaternion(qRod);
   filament.quaternion.copy(qRod.invert());
   filament.getWorldPosition(point);
   if(inspect)lineTo.set(.17*sin(t*3.41),-1.12,.071*cos(t*4.08));
   else{
    const launch=1-(1-Math.min(1,u/.712))**3;
    lineTo.set(50.84+.24*sin(t*1.243)-point.x,.129+.027*sin(t*4.27)+.102*tug-point.y,-52.46+.33*cos(t*1.57)-point.z);
    lineTo.multiplyScalar(launch/.717);
    lineTo.y+=3.5*launch*(1-launch)-.88*(1-launch)
   }
   const length=lineTo.length();
   sinker.position.copy(lineTo);
   sinker.rotation.z=.139*cos(t*3.9);
   silk.position.copy(lineTo).multiplyScalar(.5);silk.scale.y=length;
   silk.quaternion.setFromUnitVectors(down,lineTo.normalize())
  }
  phone.visible=!!read;phone.rotation.y=.173*cos(t*4)
 }
 return {root,head,animate}
}

function AmberFabien(T,parent,world,audio,fx){
 const {sin,cos,hypot,PI,max,min,abs,atan2}=Math,{damp,angle}=SnowMotion;
 const n={},model=FabienModele(T,parent),crown=new T.Vector3();
 // Les segments passent par l'embrasure, puis longent le tonneau du côté du lac.
 const route=[
  [39,-52.8,1.56,'tackle',6],[45.16,-52.694,1.276,'line',13],
  [41.82,-52.676,2.638,'glasses',4],[37.26,-52.746,-1.56,'phone',3],
  [34.14,-51.68,-.52],[32,-47.352,0,'glasses',4],[32,-44.26,0],
  [32,-40.632,0,'idle',7],[30.836,-41.521,-1.6,'tackle',6],
  [32,-42.08,PI,'phone',5],[32,-46.5,PI],[34.14,-51.68,PI],[37.26,-52.8,1.5]
 ];
 const pier=AmberRivage.dock[0];
 let index=0,wait=0,stun=0,hits=0,gap=0,special=0,looking=0,face=0,push=0;
 let yielding=false,retreating=false;
 function reset(){
  Object.assign(n,{x:39,y:.231,z:-52.8,face:2.54,walk:0,age:0,motion:0,action:'tackle',shield:0,guard:0,flinch:0,low:0,spring:0,sitting:0,turn:0,look:0,pitch:0});
  index=1;wait=8;stun=hits=gap=special=looking=push=0;face=1.56;
  yielding=retreating=false;
  model.root.visible=false
 }
 reset();
 const distance=p=>hypot(n.x-p.x,n.z-p.z);
 function reachable(p){
  const d=distance(p);
  return !p.indoor&&stun<=0&&p.grounded&&d<3.19&&abs(p.y-n.y)<1.07&&
    (d<.42||world.cameraDistance(p.x,p.y+1.33,p.z,(n.x-p.x)/d,.058,(n.z-p.z)/d,d)>=d-.48)
 }
 function action(s,t){
  n.action=s;n.age=0;special=t
 }
 function bounce(){n.spring=.54;if(!stun)action('glasses',1.33)}
 function greet(){if(!stun)action('wave',1.49)}
 function applaud(){if(!stun)action('applaud',3.7)}
 function impact(p,slam){
  const d=distance(p),dx=(n.x-p.x)/(d||1),dz=(n.z-p.z)/(d||1);
  if(d>(slam?2.45:1.885+p.power*.66+(p.strikeAir?.2:0))||p.y>n.y+1.93||p.y+1.48<n.y||
     !slam&&sin(p.face)*dx+cos(p.face)*dz<.4||world.cameraDistance(p.x,p.y+.91,p.z,dx,0,dz,d)<d-.56)return false;
  hits=gap>0?hits+1:1;gap=1.52;
  const heavy=slam||hits>=3||p.power>.67;
  stun=heavy?2.87:.72;n.flinch=1;n.guard=heavy?2.42:0;
  face=atan2(-dx,-dz);push=heavy?.28:.137;
  action('hurt',stun);audio.fx('portoHurt',heavy);
  fx.event('portoHit',heavy,{x:n.x-.37*dx,y:n.y+.96,z:n.z-.37*dz,face:n.face},world);
  return true
 }
 function headTop(){
  crown.set(0,.866,0);model.head.localToWorld(crown);return crown
 }
 function tick(p,t,dt,chat,yaw,title,fishing){
  const here=chat.active&&chat.partner?.n===n,d=distance(p);
  model.root.visible=!title&&d<59;
  if(!model.root.visible)return;
  n.age+=dt;
  stun=max(0,stun-dt);n.guard=max(0,n.guard-dt);gap-=dt;
  n.spring=max(0,n.spring-dt);n.flinch=max(0,n.flinch-dt*1.86);
  n.shield=damp(n.shield,n.guard>0?1:0,10,dt);n.low=n.shield;
  looking-=dt;
  const oldX=n.x,oldZ=n.z;
  // Suspendre la balade avant le déplacement. Une marge à la reprise évite
  // de repartir à chaque petit pas d'Amber sur le ponton.
  const casting=fishing?.busy||n.action==='applaud';
  const onPier=abs(n.z-pier.z)<.94&&abs(n.x-pier.x)<=pier.w;
  yielding=!here&&!stun&&(casting||(onPier&&fishing?.held))&&d<(yielding?3.35:2.71);
  if(!yielding)retreating=false;
  if(special>0){
   special=max(0,special-dt);
   if(!special)n.action='idle'
  }
  if(yielding){
   // Lors d'un lancer très proche, s'écarter du côté où l'on se trouve
   // déjà. Au bord des planches, s'arrêter plutôt que traverser Amber.
   retreating=casting&&onPier&&d<(retreating?2.54:2.24);
   if(retreating){
    const dx=n.x-p.x,dz=n.z-p.z;
    const side=Math.sign(dx)||(n.x<pier.x?1:-1);
    const gapX=Math.sqrt(max(0,2.54**2-dz*dz));
    const room=pier.w-.57-side*(n.x-pier.x);
    n.x+=side*max(0,min(room,gapX-abs(dx),dt*2.35))
   }
   face=atan2(p.x-n.x,p.z-n.z);
   if(!special&&n.action!=='idle'){n.action='idle';n.age=0}
   wait=max(0,wait-dt)
  }else if(!special&&!here){
   if(wait>0)wait-=dt;
   else{
    const [x,z,a,act,delay]=route[index],dx=x-n.x,dz=z-n.z,r=hypot(dx,dz);
    if(r<.043){
     index=(index+1)%route.length;
     n.x=x;n.z=z;face=a;wait=delay||0;n.age=0;n.action=act||'idle'
    }else{
     n.action='walk';face=atan2(dx,dz);
     const step=min(r,dt*1.935);
     n.x+=dx/r*step;n.z+=dz/r*step
    }
   }
   if(!fishing?.busy&&d<3.67&&looking<=0&&reachable(p)){looking=19;greet()}
  }
  // Les jambes ne suivent que le déplacement réellement effectué.
  const travel=hypot(n.x-oldX,n.z-oldZ),walking=min(1,travel/max(.0001,dt*1.935));
  n.walk+=(retreating?-1:1)*travel*4.74;
  n.motion=damp(n.motion,walking,10,dt);
  const target=here||special>0&&!stun||d<2.55&&!walking?atan2(p.x-n.x,p.z-n.z):face;
  n.face+=angle(target-n.face)*(1-Math.exp(-dt*8.15));
  n.y=world.floor(n.x,n.z,.29,.03).h;
  model.animate(n,t,dt,chat);
  model.root.position.x-=push*sin(face)*n.flinch;model.root.position.z-=push*cos(face)*n.flinch
 }
 return {fisher:true,name:'Fabien',model,n,reset,finish:greet,distance,reachable,headTop,tick,impact,bounce,greet,applaud}
}
