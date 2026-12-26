'use strict';
function CesarModele(T,parent,A){
 const {g,b,gem,dot,cyl,line,mesh,shadow,mat,bake}=A,{PI,sin,cos,max,min}=Math;
 const {damp,clamp}=SnowMotion;
 const root=g(parent),body=g(root),coat=g(body),head=g(body,0,2.104,0),skull=g(head);
 const skin=0xffb372,shade=0xd27d52,hair=0x512a24,light=0x804028,deep=0x321f29;
 const navy=0x353461,dark=0x252044,yellow=0xffcb25,ochre=0xc28223,silver=0xffefcd;
 const canvas=document.createElement('canvas');canvas.width=48;canvas.height=37;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
 texture.magFilter=T.NearestFilter;texture.minFilter=T.NearestFilter;texture.generateMipmaps=false;texture.colorSpace=T.SRGBColorSpace;
 // Crâne à mâchoire affinée. La bande avant plane porte les traits en texels entiers.
 const levels=[[-.552,.19,.207],[-.424,.404,.37],[-.214,.526,.463],[.078,.566,.467],[.355,.529,.446],[.51,.382,.285],[.57,.156,.148]];
 const profile=[[-.754,1],[-1,.463],[-.93,-.478],[-.53,-.94],[.53,-.94],[.93,-.478],[1,.463],[.754,1]];
 const pos=[],ix=[];
 for(let j=0;j<levels.length;j++){
  const [y,rx,rz]=levels[j];
  for(let i=0;i<8;i++){
   pos.push(profile[i][0]*rx,y,profile[i][1]*rz);
   const v=j*8+i,u=j*8+(i+1)%8;
   if(j)ix.push(v-8,v,u-8,v,u,u-8)
  }
 }
 for(let i=1;i<7;i++)ix.push(0,i,i+1,48,49+i,48+i);
 const poly=(verts,indices)=>{
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();return geo
 };
 const teint=new T.MeshLambertMaterial({color:0xffbc8b,flatShading:true,emissive:0x9a5039,emissiveIntensity:.72});
  mesh(head,poly(pos,ix),teint,0,0,0);
 for(const side of [-1,1])dot(skull,shade,.548*side,-.085,.019,.106,.157,.091);
 const eyes=mesh(head,new T.PlaneGeometry(.831,.636),new T.MeshBasicMaterial({map:texture,alphaTest:.5}),0,.015,.477);
 gem(skull,0xffba8b,0,-.099,.467,.061,.074,.069).rotation.x=.26;
 let faceKey='';
 function face(mood,blink,mouth,look){
  const key=[mood,blink,mouth,look].join();
  if(key===faceKey)return;faceKey=key;ctx.clearRect(0,0,48,37);
  const mark=(x,y,w,h,c='#422229')=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const pain=mood==='hurt',smile=mood==='hi';
  for(let i=0;i<2;i++){
   const x=i?32:6,k=i?-1:1;
   let y=7+(i&&mood==='read'?-2:0)-(smile&&i?1:0);
   mark(x-1,y,12,2);mark(x+(i?0:1),y-1,8,1);
   mark(x+(i?10:-2),y+1,3,2);
   if(pain||blink){
    mark(x,17,10,2);mark(x+(i?6:1),pain?15:18,4,1)
   }else{
    mark(x,14,10,7,'#fff1d2');mark(x-1,13,11,2);mark(x+1,12,8,1);
    mark(x+2+look,14,6,7);mark(x+3+look,15,4,5,'#301d29');
    mark(x+3+look,15,2,2,'#fff8dd');mark(x+4,20,3,1,'#a85e3a');
    mark(x-1,21,10,1,'#bd6947')
   }
   for(let j=0;j<3;j++)mark(x+4+(j-2)*3*k,24+j%2,2,1,'#de8053');
  }
  if(mouth){
   mark(20,29,9,4);mark(21,28,7,6);mark(22,32,5,2,'#ff8380');
   if(mouth>1)mark(21,29,7,2,'#fff6d8')
  }else if(pain){mark(21,30,7,1);mark(20,31,2,1);mark(27,31,2,1)}
  else{
   mark(18,30,12,1);mark(29,29,3,1);mark(31,28,1,1);mark(17,29,2,1);
   if(smile){mark(19,31,10,2);mark(20,31,8,1,'#ffead1')}
  }
  texture.needsUpdate=true
 }
 // Les mèches sont des prismes effilés suivant de vraies courbes de volume.
 function lock(group,points,col,flatten=.76){
  const verts=[],tri=[],N=6;
  for(let j=0;j<points.length;j++){
   const [x,y,z,r]=points[j];
   for(let i=0;i<N;i++){
    const a=2*PI*i/N+.25;
    verts.push(x+cos(a)*r,y,z+sin(a)*r*flatten);
    const v=j*N+i,u=j*N+(i+1)%N;
    if(j)tri.push(v-N,v,u-N,v,u,u-N)
   }
  }
  const geo=poly(verts,tri);
  // Faces extérieures orientées suivant le sens décroissant des mèches.
  const ind=geo.index.array;
  for(let i=0;i<ind.length;i+=3){const v=ind[i];ind[i]=ind[i+2];ind[i+2]=v}
  geo.computeVertexNormals();
  mesh(group,geo,col,0,0,0)
 }
 dot(skull,hair,0,.165,-.167,.695,.598,.605);
 dot(skull,deep,0,-.37,-.323,.661,.843,.414);
 const locks=[];
 for(const a of [-1,1]){
  const bang=g(skull);bang.scale.x=a;
  lock(bang,[[-.093,.74,-.023,.113],[.065,.677,.175,.273],[.24,.583,.302,.277],[.416,.416,.298,.25],[.52,.184,.236,.195],[.55,.007,.21,.172]],a<0?hair:0x603322);
  lock(bang,[[-.036,.702,.265,.05],[.167,.609,.425,.077],[.313,.517,.467,.071],[.452,.378,.451,.042],[.5,.247,.435,.009]],light);
  lock(bang,[[.237,.565,.143,.136],[.499,.422,.198,.188],[.607,.143,.186,.154],[.497,-.148,.282,.113],[.591,-.39,.373,.122],[.483,-.63,.406,.078],[.52,-.789,.352,.014]],0x693726);
  const group=g(head,0,-.121,0);group.scale.x=a;
  for(let j=0;j<4;j++){
   const z=.165-j*.179,phase=.28*j;
   const path=[];
   for(let k=0;k<8;k++){
    const y=.42-k*(.225+.021*(j%3)),radius=k===7?.013:k===6?.101:.192;
    path.push([.533+.078*sin(2.36*k+phase)+.034*(j%2)+.066*k/7,y,z+.065*sin(k*2+j)+max(0,k-2)*.061*(j===0?1:-.39),radius])
   }
   lock(group,path,[hair,0x773b26,deep,hair][j]);
  }
  lock(group,[[.507,.202,.254,.05],[.592,-.162,.395,.072],[.485,-.443,.418,.058],[.661,-.671,.37,.067],[.536,-.83,.409,.046],[.59,-1.05,.424,.012]],light);
  bake(group);locks.push(group)
 }
 for(let i=-2;i<=2;i++)lock(skull,[[i*.185,.45,-.43,.166],[i*.216,.111,-.553,.226],[i*.239,-.336,-.603,.202],[i*.192,-.69,-.527,.238],[i*.222,-1.03,-.565,.146],[i*.207,-1.33,-.513,.013]],i%2?hair:0x5c3025);
 bake(skull);
 // Sweat, liserés du gilet, toile rapiécée et sac à dos.
 cyl(coat,navy,0,1.178,0,.389,.812,.454,9).scale.z=.345;
 dot(coat,navy,0,1.449,-.199,.528,.318,.433);
 b(coat,dark,0,.814,0,.83,.146,.65);
 b(coat,0x677046,0,1.193,-.415,1.08,.788,.49);
 b(coat,0x94a05f,0,1.357,-.679,1.099,.373,.157,.02);
 for(const a of [-1,1]){
  b(coat,0x505c39,a*.533,1.037,-.452,.176,.375,.417);
  b(coat,0x996c42,a*.352,1.57,-.06,.128,.145,.69,.08*a);
  const vest=g(coat,a*.291,1.166,.259,.26*a);
  vest.rotation.z=-.064*a;
  b(vest,yellow,0,0,0,.351,.83,.231);b(vest,ochre,.157*a,-.009,-.14,.085,.782,.41);
  b(vest,0xffdd38,0,-.423,.059,.37,.083,.167);
  for(const yy of [-.268,-.13])b(vest,silver,0,yy,.118,.363,.067,.028);
  b(vest,0x8e5732,.18*a,-.312,.101,.027,.039,.079);
  b(vest,0xffea7a,-a*.152,0,.132,.029,.748,.023);
  line(coat,0xdcbd91,.066*a,1.53,.354,.071*a,1.319+.045*a,.397,.014);dot(coat,silver,.071*a,1.319+.045*a,.397,.027);
  if(a<0){
   b(vest,0xb88541,0,.131,.135,.194,.164,.023,.088);
   for(let j=-1;j<2;j++)for(const k of [-1,1])b(vest,0xffdc87,.063*j,.13+.075*k,.153,.011,.036,.009,.22)
  }else b(vest,0x9d6130,.05,.04,.128,.065,.044,.032,-.28)
 }
 bake(coat);
 const arms=[],boots=[];
 for(const side of [-1,1]){
  const leg=g(root,side*.241,0,0);
  b(leg,0x405270,0,.498,0,.38,.631,.406);
  b(leg,0x697b8e,0,.292,0,.393,.104,.429);
  if(side===1){
   b(leg,0xa45639,0,.483,.212,.211,.165,.029,.113);
   for(let j=-1;j<=1;j++)b(leg,0xf2bd78,.061*j,.565,.235,.014,.052,.012,.194)
  }
  b(leg,0x814537,0,.117,.083,.404,.211,.589);
  b(leg,0xcd8648,0,.188,.104,.421,.16,.575);
  b(leg,0xad693d,0,.25,.006,.412,.101,.369);
  b(leg,0xffd69a,0,.062,.1,.433,.102,.626);
  for(let j=0;j<2;j++)b(leg,silver,0,.276+j*.023,.238-.073*j,.252,.029,.049,0,.164);
  bake(leg);boots.push(leg);
  const arm=g(body,side*.435,1.436,.005);
  const sleeve=cyl(arm,navy,0,-.228,0,.184,.472,.147,7);
  dot(arm,navy,0,-.038,0,.183,.189,.178);
  cyl(arm,dark,0,-.432,0,.148,.116,.147,8);
  cyl(arm,0x624652,0,-.513,0,.155,.118,.15,8);
  dot(arm,0x4f3542,0,-.607,.006,.153,.153,.163);
  for(let j=0;j<3;j++)b(arm,skin,0,-.715,.091*j-.081,.184,.096,.073);
  dot(arm,skin,-side*.098,-.612,.116,.065,.096,.059);
  bake(arm);arms.push(arm)
 }
 const book=g(arms[0],-.011,-.691,.158);
 b(book,0x7d492a,0,0,0,.358,.447,.072);b(book,0xfad08b,0,0,.048,.322,.41,.031);
 b(book,0xc08643,0,0,.075,.341,.411,.043);
 for(let i=0;i<4;i++)b(book,0x413445,-.128+i*.085,.206,.067,.034,.081,.099);
 line(book,0xd54732,-.16,-.064,.118,-.275,.281,.11,.027);gem(book,0xffdfa6,-.28,.308,.112,.031,.064,.03);
 bake(book);
 const cup=g(arms[1],0,-.641,.16);
 cyl(cup,0xa8bec5,0,0,0,.118,.267);cyl(cup,0x943a33,0,0,0,.125,.169);
 cyl(cup,0x582e22,0,.136,0,.106,.009);bake(cup);
 const phone=g(arms[1],0,-.677,.113);
 b(phone,0x28213d,0,0,0,.247,.425,.053);b(phone,A.glow(0x74eddc),0,.014,-.029,.214,.328,.017);
 b(phone,0x85819a,0,.142,.036,.077,.044,.018);
 line(phone,0xf7eed4,-.062,.172,-.04,.037,.021,-.04,.006);
 bake(phone);
 const sh=shadow(root,0,.015,0,.661,.45,.309);
 let expression=0;
 function animate(n,t,dt,chat){
  const s=n.action,u=n.age,dialog=chat.active&&chat.partner?.n===n,action=dialog?chat.gesture:s;
  const on=(key)=>action===key?1:0;
  const wave=on('wave')+on('greet')+on('bye'),talk=dialog&&chat.portoSpeaking;
  const low=n.low,blink=t%3.947<.115||t%7.91<.078;
  const move=n.motion,step=sin(n.walk)*move,bob=.027*sin(3.43*t)+.058*Math.abs(step);
  const warm=on('warm'),scroll=on('phone'),read=on('read'),drink=on('snack'),cough=on('cough'),stretch=on('stretch');
  const nod=sin(5.718*t),h=n.flinch,spring=sin(clamp(n.spring/.54,0,1)*PI);
  const guard=n.shield;
  root.position.set(n.x,n.y,n.z);root.rotation.y=n.face;
  body.position.set(0,bob-low*.474-.197*spring,low*.11);
  body.rotation.z=.029*step+h*n.side*.128;
  coat.scale.y=1+.016*sin(t*3);coat.position.z=low*.17;
  head.position.y=2.104+.033*nod*talk-.09*low;head.position.z=.036+.312*low;
  head.rotation.set(.099+n.pitch+.174*(read+scroll)+.209*warm+.205*guard+.123*cough*sin(u*16)-.27*stretch-.34*h+.042*nod*talk,n.look,.05*sin(t*1.53)+.099*wave-.059*step+.19*h*n.side,'YXZ');
  locks.forEach((v,i)=>{v.rotation.z=.041*sin(t*2.83+i)+.078*step-.071*n.turn;v.rotation.x=.066*sin(2.06*t+i*2)+.122*move-.113*warm});
  for(let i=0;i<2;i++){
   const a=i?1:-1,leg=boots[i],arm=arms[i],swing=a*step;
   leg.position.y=max(0,swing)*.168;leg.position.z=cos(n.walk)*move*a*.194+low*.064;
   leg.scale.y=1-low*.318;leg.rotation.y=a*(.084+low*.348);
   leg.position.x=a*(.241+low*.102);
   let lift=.162+.066*sin(t*2.23+i)+swing*.61,spread=.194;
   if(warm){lift=1.42+.077*sin(10*t);spread=-.25+a*.081*sin(9*t)}
   if(stretch){lift=2.55;spread=.96}
   if(i===1){
    if(wave){lift=2.28;spread=.984+.186*sin(t*11)}
    if(talk&&action==='explain'){lift=1.158+.192*nod;spread=.322}
    if(scroll){lift=1.381;spread=-.21}
    if(drink){lift=1.517+.602*max(0,sin(u*2.32));spread=-.47}
    if(cough){lift=1.74+.13*nod;spread=-.31}
   }else if(read||dialog&&!chat.amber){lift=1.139+.123*nod;spread=-.18}
   if(guard>.02){lift+=(2.333-lift)*guard;spread+=(.117-spread)*guard}
   arm.rotation.x=damp(arm.rotation.x,-lift,12,dt);arm.rotation.z=damp(arm.rotation.z,a*spread,11,dt);
   arm.position.y=1.45+.19*guard;
   arm.position.z=.005+.371*guard;
  }
  book.visible=!!(dialog||read||s==='idle')&&guard<.1;
  book.rotation.x=-arms[0].rotation.x+.18;book.rotation.z=.21;
  phone.visible=!!scroll&&guard<.1;phone.rotation.x=-arms[1].rotation.x-.38;
  cup.visible=!!drink&&guard<.1;cup.rotation.x=-arms[1].rotation.x-.24;
  expression=talk?1+Math.floor(t*13)%2:0;
  face(guard>.16||h>.13?'hurt':wave||talk?'hi':read||scroll?'read':'idle',blink||!!cough,expression,Math.round(n.look*1.55));
  sh.visible=root.visible
 }
 return {root,head,animate}
}

// César entre et sort par le même pan de toile. Le second E est réservé à
// la conversation pour laisser le temps à Amber de le voir se lever.
function AmberCesar(T,scene,world,audio,fx,camp,onCall){
 const {sin,cos,hypot,PI,max,min,abs,atan2,random}=Math;
 const {clamp,angle,damp}=SnowMotion;
 const {tx,front,H}=camp,n={},model=CesarModele(T,scene,camp.art);
 const slot={garden:true,kind:'call',x:tx,z:front-.253,lift:H+1.67};
 const seatSlot={garden:true,kind:'seat',x:camp.seat.x,z:camp.seat.z,lift:H+1.48};
 const crown=new T.Vector3(),ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 let phase='inside',timer=0,prompt=null,quiet=0,stun=0,hits=0,gap=0,breath=0;
 let pushX=0,pushZ=0,zip=0,target=null,sequence=0,wait=0,retreat=false;
 function reset(){
  Object.assign(n,{guard:0,x:tx,y:H,z:front+.68,face:PI,turn:0,walk:0,age:0,motion:0,flinch:0,shield:0,side:1,low:0,look:0,pitch:0,sitting:0,action:'idle',spring:0});
  model.root.visible=false;phase='inside';zip=timer=stun=quiet=gap=hits=pushX=pushZ=0;
  target=prompt=null;retreat=false;sequence=0
 }
 reset();
 const present=()=>phase==='outside';
 const distance=p=>present()?hypot(n.x-p.x,n.z-p.z):Infinity;
 const byDoor=p=>!p.indoor&&p.grounded&&!p.smash&&abs(p.y-H)<1.07&&p.z<front+.17&&hypot(p.x-tx,p.z-front)<3.02;
 function reachable(p){
  const d=distance(p);
  return d<3.41&&stun<=0&&!retreat&&p.grounded&&abs(n.y-p.y)<1.19
   &&(d<.41||world.cameraDistance(p.x,p.y+1.39,p.z,(n.x-p.x)/d,.077,(n.z-p.z)/d,d)>=d-.51)
 }
 function marker(p,enabled,third){
  prompt=null;
  if(!enabled)return false;
  if(camp.radioNear(p)){
    if(camp.listening)return true;
    camp.radioSlot.third=third;prompt={slot:camp.radioSlot,label:'Écouter',key:'cesar/radio'}
  }else if(phase==='inside'&&byDoor(p)){
    slot.third=third;prompt={slot,label:'Appeler',key:'cesar/tente'}
  }else if(camp.chairNear(p)&&(!reachable(p)||distance(p)>1.92)){
    seatSlot.third=third;prompt={slot:seatSlot,label:'S’asseoir',key:'cesar/chaise'}
  }
  return !!prompt
 }
 function action(k,d){
  if(k!==n.action)n.age=0;
  n.action=k;wait=d
 }
 function call(p){
  if(camp.radioNear(p))return camp.listen();
  if(phase==='inside'&&byDoor(p)){
    timer=0;phase='opening';n.low=1;n.face=PI;n.x=tx;n.z=front+.704;
    quiet=0;prompt=null;audio.fx('toile',true);onCall?.();
    return true
  }
  if(camp.chairNear(p)&&(!reachable(p)||distance(p)>1.92))return camp.sit(p);
  return !present()&&byDoor(p)
 }
 function headTop(){
  if(!present())return crown.set(0,-50,0);
  crown.set(0,.71,0);model.head.localToWorld(crown);return crown
 }
 function impact(p,slam){
  const d=distance(p);
  if(d>(slam?2.45:1.885+p.power*.66+(p.strikeAir?.2:0))||retreat||p.y>n.y+1.93||p.y+1.48<n.y)return false;
  const dx=(n.x-p.x)/(d||1),dz=(n.z-p.z)/(d||1);
  if(!slam&&sin(p.face)*dx+cos(p.face)*dz<.4)return false;
  if(world.cameraDistance(p.x,p.y+.91,p.z,dx,0,dz,d)<d-.56)return false;
  hits=gap>0?hits+1:1;gap=1.51;
  const heavy=slam||hits>=3||p.power>.67;
  stun=heavy?2.7:.72;n.side=dx*cos(p.face)-dz*sin(p.face)>0?1:-1;n.flinch=1;
  pushX=dx*(heavy?5:2.86);pushZ=dz*(heavy?5:2.86);target=null;action('hurt',stun);
  if(heavy)n.guard=2.31;
  if(hits>=5)retreat=true;
  audio.fx('portoHurt',heavy);fx.event('portoHit',heavy,{x:n.x-.37*dx,y:H+.96,z:n.z-.37*dz,face:n.face},world);
  return true
 }
 function bounce(){if(present()){n.spring=.54;if(!stun){target=null;action('cough',.862)}}}
 function greet(){if(present()&&!retreat&&!stun){target=null;action('wave',1.64);quiet=0}}
 function finish(){greet()}
 function walkTo(x,z,speed,dt){
  const dx=x-n.x,dz=z-n.z,d=hypot(dx,dz)||.001,step=min(speed*dt,d);
  n.x+=dx/d*step;n.z+=dz/d*step;n.walk+=step*6;
  n.motion=damp(n.motion,1,13,dt);
  return atan2(dx,dz)
 }
 const tour=[
  [.11,29.52,'warm',5.14],[.52,28.683,'read',4.54],[1.84,29.42,'phone',4.7],
  [1.315,28.46,'snack',5.1],[.007,29.28,'cough',1.47],[.119,29.4,'warm',4.24],
  [1.14,29.78,'stretch',1.95],[1.87,28.96,'idle',3.13]
 ];
 function tick(p,t,dt,chat,yaw,title){
  timer+=dt;
  const d=distance(p),dialog=chat.active&&chat.partner?.n===n;
  model.root.visible=!title&&phase!=='inside'&&hypot(p.x-tx,p.z-front)<40;
  n.age+=dt;
  let aim=n.face,low=0;
  if(phase==='opening'||phase==='closing'){
   const u=phase==='opening'?timer:1.81-timer;
   zip=ease(u/.62);low=1-ease((u-1.08)/.644);
   const v=ease((u-.39)/1.31);
   n.x=tx-.94*v;n.z=front+.704-v*2.519;
   n.face=phase==='opening'?PI+.18:.374;
   n.walk=u*8.01;n.motion=sin(v*PI);aim=n.face;
   if(timer>=1.81){
    if(phase==='opening'){phase='outside';n.guard=0;target=null;action('stretch',1.651)}
    else reset()
   }
  }else if(present()){
   n.flinch=max(0,n.flinch-3.52*dt);n.spring=max(0,n.spring-dt);gap-=dt;
   n.guard=max(0,n.guard-dt);stun=max(0,stun-dt);wait-=dt;breath-=dt;
   const near=d<4.2,face=atan2(p.x-n.x,p.z-n.z);
   if(near||dialog)quiet=0;else quiet+=dt;
   if(dialog){
    target=null;aim=face;action('idle',1.33)
   }else if(stun>0){
    n.x=clamp(n.x+pushX*dt,-.14,2.77);n.z=clamp(n.z+pushZ*dt,27.75,29.756);
    pushX*=Math.exp(-7*dt);pushZ*=Math.exp(-7*dt);aim=face;
   }else if(retreat||quiet>105){
    action('walk',0);
    aim=walkTo(tx-.94,front-1.815,retreat?3.77:1.6,dt);
    if(hypot(n.x-tx+.94,n.z-front+1.815)<.09){
     phase='closing';timer=0;if(d<9)audio.fx('toile',false)
    }
   }else{
    if(wait<=0&&!target){target=tour[sequence++%tour.length];action('walk',0)}
    if(target&&(!near||d>2.65)){
     aim=walkTo(target[0],target[1],1.27,dt);
     if(hypot(n.x-target[0],n.z-target[1])<.054){
      action(target[2],target[3]);target=null;
      if(n.action==='cough'&&d<10)audio.fx('sneeze')
     }
    }else if(near&&d<2.65){
     if(target){target=null;action('idle',1.5)}
     aim=face
    }else aim=n.action==='warm'?atan2(-1.01-n.x,30.49-n.z):PI+.418*sin(.835*t);
    if(n.action==='warm'&&d>2.65)low=.78;
    if(d<.951&&abs(n.y-p.y)<1.87){
     const push=(.951-d)*min(1,dt*12);
     n.x=clamp(n.x-push*sin(face),-.221,2.864);
     n.z=clamp(n.z-push*cos(face),27.53,29.765)
    }
   }
   if(!target&&!retreat)n.motion=damp(n.motion,0,14,dt);
   if(breath<=0&&d<13){breath=2.7+random()*1.7;fx.event('frost',false,n,world)}
   n.turn=clamp(angle(aim-n.face),-1,1);
   n.face+=angle(aim-n.face)*(1-Math.exp(-(dialog?11:6)*dt));
   const watch=near||dialog;
   n.look=damp(n.look,watch?clamp(angle(face-n.face)+(dialog?.107*chat.angle:0),-.76,.76):.16*sin(t*1.35),9,dt);
   n.pitch=damp(n.pitch,watch?.125:.025*cos(t),8,dt);
   if(n.guard>0)low=1
  }
  camp.tick(p,t,dt,zip,title,chat.active||dialog);
  if(!model.root.visible)return;
  n.shield=damp(n.shield,n.guard>0?1:0,12,dt);
  n.low=damp(n.low,low,13,dt);n.sitting=n.low;
  model.animate(n,t,dt,chat)
 }
 return {camper:true,name:'César',model,n,reset,finish,reach:byDoor,reachable,distance,headTop,tick,impact,bounce,greet,call,marker,
  get prompt(){return prompt},get hidden(){return !present()},get phase(){return phase}}
}
