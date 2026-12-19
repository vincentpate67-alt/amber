'use strict';
// Le petit train de la place. Tous les wagons suivent la même distance sur la voie.
// Le décor utilise les lots du village. Le train n’ajoute aucun obstacle au parcours.
function AmberExpress(T,scene,kit){
 const {batch,solid,cube,ball,cone,matte,lampMat,line}=kit;
 const {PI,sin,cos,min,max,hypot,sqrt,atan2}=Math,TAU=PI*2;
 const red=0xe53442,berry=0x982446,gold=0xffbd52,ivory=0xfff0cc,green=0x168e77,
       pine=0x124b56,iron=0x392946,oak=0x8e4751,blue=0x358abd,white=0xfff6f7;
 const R=5.81,H=3.823,loop=R*TAU;
 // Les traverses, le laiton et les consoles sont intégrés aux branches immobiles.
 for(let i=0;i<72;i++){
  const a=i*TAU/72,b=a+TAU/72;
  for(const side of [-1,1]){
   const r=R+side*.192;
   line(solid,[r*sin(a),H-.024,r*cos(a)],[r*sin(b),H-.024,r*cos(b)],.031,side<0?oak:gold,5)
  }
  solid.add(cube,R*sin(a),H-.089,R*cos(a),.124,.077,.59,oak,a);
  if(i%4===0){
   const u=R-1.42;
   solid.add(cube,(R-.621)*sin(a),H-.152,(R-.621)*cos(a),.125,.082,1.758,berry,a);
   line(solid,[u*sin(a),H-.53,u*cos(a)],[(R+.187)*sin(a),H-.152,(R+.187)*cos(a)],.052,oak,4);
   solid.add(ball,(R+.265)*sin(a),H-.128,(R+.265)*cos(a),.067,.067,.067,gold)
  }
 }
 const train=new T.Group();train.name='Petit train de Noël';scene.add(train);
 const cars=[],axles=[];
 const box=(b,c,x,y,z,w,h,d,turn=0)=>b.add(cube,x,y,z,w,h,d,c,0,0,turn);
 const orb=(b,c,x,y,z,w,h=w,d=w)=>b.add(ball,x,y,z,w,h,d,c);
 const tube=(b,c,x,y,z,r,h,tip=1,across=0)=>b.add(cone(10,tip),x,y,z,r,h,r,c,0,0,across);
 function part(parent,b,unlit=false){
  const n=b.finish(unlit?lampMat:matte,false,false);
  parent.add(n);return n
 }
 function wagon(index,length,color){
  const root=new T.Group(),body=batch(),lights=batch();train.add(root);
  const a=index===0?.473:.395;
  box(body,iron,0,.209,0,length,.117,.467);
  box(body,color,0,.273,0,length+.029,.08,.53);
  box(body,gold,0,.311,0,length+.059,.026,.55);
  for(const s of [-1,1]){
   box(body,iron,(length*.5+.05)*s,.191,0,.14,.059,.089);
   for(const z of [-1,1]){
    orb(body,gold,s*(length*.5-.056),.254,.259*z,.029);
    axles.push({parent:root,x:s*a,z:z*.224})
   }
  }
  if(!index)for(const z of [-1,1])axles.push({parent:root,x:0,z:z*.224});
  cars.push({root,offset:[0,1.46,2.822][index]});
  return {root,body,lights}
 }
 const loco=wagon(0,1.388,red);
 {
  const {root,body:b,lights:l}=loco;
  // Chaudière émaillée, trois colliers dorés, porte et lanterne.
  tube(b,red,.235,.526,0,.218,.818,1,PI/2);
  for(const x of [-.09,.194,.513])tube(b,gold,x,.526,0,.226,.048,1,PI/2);
  tube(b,iron,.649,.526,0,.211,.075,1,PI/2);
  tube(b,gold,.693,.542,0,.14,.042,1,PI/2);
  tube(l,0xfffcaa,.719,.542,0,.106,.049,1,PI/2);
  tube(b,iron,.441,.788,0,.089,.256);
  tube(b,iron,.441,.934,0,.111,.136,1.38);
  tube(b,gold,.441,1.01,0,.157,.041);
  tube(b,iron,.441,1.032,0,.123,.018);
  tube(b,berry,.062,.76,0,.087,.095);
  orb(b,gold,.062,.828,0,.106,.089,.106);
  box(b,green,-.409,.561,0,.48,.48,.51);
  box(b,pine,-.407,.927,0,.631,.083,.644);
  box(b,red,-.407,.971,0,.581,.063,.61);
  box(b,ivory,-.397,1.01,0,.513,.043,.57);
  box(b,green,-.407,.827,0,.474,.19,.484);
  for(const s of [-1,1]){
   box(b,berry,-.412,.708,.256*s,.368,.321,.042);
   box(l,0xffd76c,-.412,.708,.282*s,.292,.219,.021);
   box(b,oak,-.412,.708,.303*s,.028,.232,.019);
   box(b,gold,-.405,.539,.283*s,.426,.025,.025);
   orb(b,gold,-.411,.436,.267*s,.054,.054,.023);
   box(b,red,.726,.216,.164*s,.054,.205,.168,.34)
  }
  for(const z of [-.12,0,.12])box(b,gold,.76,.2,z,.046,.174,.031,.34);
  part(root,b);part(root,l,true)
 }
 const tender=wagon(1,1.181,green);
 {
  const {root,body:b}=tender;
  for(const s of [-1,1]){
   box(b,pine,0,.416,s*.252,1.118,.203,.041);
   box(b,gold,0,.518,s*.25,1.142,.022,.062);
   box(b,green,s*.539,.409,0,.059,.216,.491);
   for(let j=-2;j<=2;j++)box(b,green,j*.198,.417,s*.274,.111,.142,.019)
  }
  for(const [x,y,z,w,c,r] of [[-.316,.511,-.036,.373,red,ivory],[.034,.596,.039,.334,blue,gold],[.352,.503,-.042,.265,gold,red],[-.143,.79,0,.235,green,ivory]]){
   box(b,c,x,y,z,w,w,w);box(b,r,x,y,z,w*.177,w*1.022,w*1.07);
   box(b,c,x,y+w*.369,z,w*1.062,w*.138,w*1.049);
   box(b,r,x,y+w*.51,z,w*1.038,w*.06,w*.152);
   for(const s of [-1,1])box(b,r,x+s*w*.141,y+w*.591,z,w*.273,w*.109,w*.122,.4*s)
  }
  part(root,b)
 }
 const coach=wagon(2,1.232,red);
 let mitten;
 {
  const {root,body:b,lights:l}=coach;
  // Voiture de queue, fenêtres au chaud et petit passager sur la plateforme.
  box(b,green,.216,.625,0,.751,.58,.476);
  box(b,pine,.216,.906,0,.824,.061,.529);
  box(b,berry,.216,.958,0,.903,.08,.61);
  box(b,white,.206,1.011,0,.841,.047,.55);
  for(const s of [-1,1]){
   for(const j of [-1,0,1]){
    box(b,oak,.218+j*.239,.693,s*.244,.204,.272,.031);
    box(l,0xffd66e,.218+j*.239,.693,s*.263,.156,.224,.017)
   }
   box(b,gold,.214,.497,s*.251,.788,.037,.057);
   box(b,berry,-.392,.372,s*.227,.438,.116,.044);
   orb(l,0xff4933,-.614,.385,s*.198,.041)
  }
  orb(b,white,-.373,.513,0,.171,.218,.173);
  orb(b,white,-.373,.746,.019,.191);
  tube(b,red,-.371,.609,.017,.193,.074);
  tube(b,iron,-.363,.877,.02,.205,.048);
  tube(b,iron,-.363,.949,.02,.145,.143);
  tube(b,red,-.363,.921,.02,.148,.037);
  for(const s of [-1,1])orb(b,iron,-.369+s*.071,.779,.189,.026);
  orb(b,0xff8024,-.37,.731,.222,.039,.037,.078);
  part(root,b);part(root,l,true);
  const arm=batch();
  box(arm,oak,0,.095,0,.041,.201,.043);orb(arm,red,0,.212,.025,.071,.079,.065);
  box(arm,ivory,0,.163,0,.103,.044,.094);
  mitten=part(root,arm);mitten.position.set(-.483,.527,.116)
 }
 // Une géométrie pour toutes les roues, y compris les rayons et le maneton.
 const rim=batch();
 for(const s of [-1,1]){
  rim.add(cone(10,1),0,0,s*.029,.144,.059,.144,iron,0,PI/2);
  rim.add(cone(10,1),0,0,s*.06,.116,.021,.116,red,0,PI/2);
  for(let i=0;i<3;i++)box(rim,gold,0,0,s*.072,.025,.206,.014,i*PI/3);
  orb(rim,ivory,0,0,s*.079,.038,.038,.016)
 }
 const shape=rim.finish(matte,false,false);shape.removeFromParent();
 const wheels=new T.InstancedMesh(shape.geometry,matte,axles.length);
 const smoke=new T.InstancedMesh(ball,new T.MeshBasicMaterial({color:0xfff0e2}),9);
 for(const obj of [wheels,smoke]){
  train.add(obj);obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 const piston=batch();
 box(piston,ivory,0,0,.315,1.02,.038,.027);
 for(let i=-1;i<=1;i++)orb(piston,gold,.473*i,0,.337,.039,.039,.023);
 const rod=part(loco.root,piston);
 const dummy=new T.Object3D(),world=new T.Matrix4(),right=new T.Vector3(),ear=new T.Vector3();
 let distance=-3.03,speed=1.98,destination=null,pauseUntil=-1,previous=0,lastBell=-20,arrival=-10,nextPuff=0;
 const mod=d=>((d%loop)+loop)%loop;
 function tick(t,camera,p,quality,pulse,audio){
  const dt=min(.12,max(0,t-previous)),close=hypot(camera.position.x,camera.position.z)<(quality?33:23);
  previous=t;
  train.visible=close||hypot(camera.position.x,camera.position.z)<53;
  // Un grelot de cadeau appelle le train, qui finit son trajet dans le sens de marche.
  if(pulse>lastBell&&t-pulse<.22){
   lastBell=pulse;
   if(t>pauseUntil+1&&destination===null&&hypot(p.x,p.z)<12.8){
    const target=R*atan2(p.x,p.z)+1.4;
    let ahead=mod(target-distance);
    if(ahead>loop-.56)ahead=0;
    destination=distance+max(.52,ahead)
   }
  }
  if(t>pauseUntil){
   const gap=destination===null?Infinity:destination-distance;
   const top=destination===null?1.98:min(4.09,sqrt(7.6*max(0,gap)));
   speed+=max(-5.96*dt,min(2.46*dt,top-speed));distance+=speed*dt;
   if(gap<.012||destination!==null&&distance>=destination){
    distance=destination;destination=null;speed=0;arrival=t;pauseUntil=t+2.86
   }
  }
  if(!train.visible)return;
  for(const {root,offset} of cars){
   const a=(distance-offset)/R;
   root.rotation.y=a;
   root.position.set(sin(a)*R,H+.005*sin(distance*12.3+offset*3)*min(1,speed),cos(a)*R);
   root.updateMatrix()
  }
  const rotation=close?-distance/.144:0;
  for(let i=0;i<axles.length;i++){
   const {parent,x,z}=axles[i];
   dummy.position.set(x,.144,z);dummy.rotation.z=rotation;dummy.updateMatrix();
   wheels.setMatrixAt(i,world.multiplyMatrices(parent.matrix,dummy.matrix));
  }
  wheels.instanceMatrix.needsUpdate=true;
  rod.position.set(.079*cos(rotation),.144+.079*sin(rotation),0);
  mitten.rotation.z=.84+(t<pauseUntil?.65:.16)*sin(t*(t<pauseUntil?10:4.7));
  const engine=loco.root,signal=t-arrival;
  smoke.visible=close;
  if(!close)return;
  const count=quality?9:5;
  for(let j=0;j<count;j++){
   const age=(j/count+t*1.13)%1;
   const trail=age*speed*.67,ang=engine.rotation.y-trail/R;
   const r=R+.046*sin(age*12+j);
   const size=(.055+age*.119)*(1-age**4)*(signal<1?1.32:1);
   world.makeScale(size,size*.96,size);
   world.setPosition(sin(ang)*r+cos(ang)*.44-.13*age,H+1.062+.88*age,cos(ang)*r-sin(ang)*.44);
   smoke.setMatrixAt(j,world)
  }
  smoke.count=count;smoke.instanceMatrix.needsUpdate=true;
  if(!audio)return;
  ear.copy(engine.position).sub(p);
  const d=ear.length();
  if(d>10.9)return;
  const pan=max(-.8,min(.8,ear.dot(right.set(1,0,0).applyQuaternion(camera.quaternion))/max(.1,d)));
  const gain=min(1,(10.9-d)/6.7);
  if(!signal)audio.fx('miniWhistle',gain,pan);
  if(t>nextPuff&&speed>.4){
   audio.fx('miniRail',gain,pan);nextPuff=t+.94/max(speed,1.52)
  }
 }
 return {tick}
}

// Pendule à double face sur la console du réverbère, à l’entrée de la place.
function AmberHorloge(T,scene,world,post,kit){
 const {batch,solid,cube,ball,cone,matte,line,local}=kit;
 const {PI,sin,cos,abs,round,exp}=Math,turn=PI*2;
 const a=-.49,{at,put}=local(post.x,post.z,a),y=post.top-1.2;
 const ink=0x3c2b47,gold=0xf5ae46;
 put(.902,y,0,1.928,.109,.116,ink);
 put(.922,y+.064,0,1.911,.043,.15,gold);
 put(.922,y+.094,0,1.936,.054,.152,0xfffcfa);
 line(solid,at(.087,y-.484,0),at(.564,y-.048,0),.044,gold);
 solid.add(ball,...at(1.913,y+.048,0),.121,.121,.121,gold);
 const hub=new T.Group();scene.add(hub);hub.rotation.y=a;
 hub.position.set(...at(1.202,y,0));
 const casework=batch(),centre=-.697;
 for(const d of [-1,1]){
  casework.add(cube,d*.183,-.13,0,.052,.26,.061,ink);
  for(let j=0;j<2;j++)casework.add(ball,d*.183,-.075-j*.075,0,.043,.053,.043,gold)
 }
 for(const [color,r,w] of [[ink,.612,.159],[gold,.584,.193],[0x963448,.551,.21]]){
  casework.add(cone(24,1),0,centre,0,r,w,r,color,0,PI/2)
 }
 for(let i=0;i<5;i++){
  const u=(i-2)*.285;
  casework.add(ball,.57*sin(u),centre+.567*cos(u),0,.211,.079,.156,0xfffafa,0,0,-u)
 }
 for(const d of [-1,1])for(const side of [-1,1]){
  const z=side*.178;
  casework.add(ball,.136*d,-.102,z,.177,.118,.074,0xb92643);
  casework.add(cube,.129*d,-.203,z,.076,.203,.042,0xd53548,0,0,.514*d);
  casework.add(ball,0,-.1,z,.076,.076,.079,0xffcf63)
 }
 const dial=casework.finish(matte,false,false);hub.add(dial);
 const B=AmberBois(T),art=B.paint(88,88,()=>{}),c=art.map.image.getContext('2d');
 for(const s of [-1,1]){
  const face=B.panel(dial,art,0,centre,s*.113,1.058,1.058);
  face.rotation.y=s===1?0:PI
 }
 const rim=world.add(hub.position.x,hub.position.z,.582,.128,y+centre-.6,y+centre+.6,a,false,'clock');
 rim.surfaceFX='metal';
 let beat=-10,second=-1;
 const ring=post.knock;
 rim.knock=post.knock=(t,...rest)=>{if(t-beat>.34)beat=t;ring(t,...rest)};
 function draw(date){
  const sec=date.getSeconds(),m=date.getMinutes()+sec/60,h=date.getHours()+m/60;
  const plum='#3b2540',red='#cb2346';
  c.clearRect(0,0,88,88);
  for(let j=0;j<88;j++){
   const w=round(Math.sqrt(44**2-(j-43.5)**2));
   c.fillStyle=j<10?'#ffdda0':j>78?'#ffc475':'#ffedbc';c.fillRect(44-w,j,2*w,1)
  }
  function mark(a,r,w,col){
   c.fillStyle=col;c.fillRect(round(44+sin(a)*r-w/2),round(44-cos(a)*r-w/2),w,w)
  }
  for(let i=0;i<60;i++)mark(i*turn/60,40,i%5?1:3,plum);
  c.textAlign='center';c.textBaseline='middle';c.font='15px Jersey,monospace';c.fillStyle=plum;
  for(let i=0;i<4;i++)c.fillText(String(i?3*i:12),44+29*sin(i*PI/2),44-29*cos(i*PI/2));
  function hand(f,length,w,col){
   for(let r=-4;r<length;r+=.57)mark(f*turn,r,w,col)
  }
  hand(h/12,20,5,plum);hand(m/60,31,3,'#13665b');hand(sec/60,35,1,red);
  mark(sec/60,-7,4,red);mark(0,0,7,plum);mark(0,0,3,'#ffb34e');
  art.map.needsUpdate=true
 }
 return (t,camera)=>{
  hub.visible=hub.position.distanceToSquared(camera.position)<38**2;
  if(!hub.visible)return;
  const now=Date.now(),s=Math.floor(now/1000);
  if(s!==second){draw(new Date(now));second=s}
  const age=t-beat;
  dial.rotation.x=.023*sin(t*1.67)+.37*sin(age*12)*exp(-age*2.85);
 }
}
