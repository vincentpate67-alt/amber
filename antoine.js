'use strict';
// Silhouette d’Antoine. Le visage est peint sur les anneaux du crâne, les montures et la mèche sont en relief.
function AmberAntoine(T,art,scene,room,house,audio,fx,plants,wet){
 const {g,b,dot,gem,mesh,cyl,arc,line,petals,leaf,glow,bake,can,shadow}=art;
 const {PI,sin,cos,hypot,atan2,abs,min,max,round}=Math,{angle,damp,clamp}=SnowMotion;
 const root=g(scene),body=g(root),coat=g(body),head=g(body,0,1.975,0),hair=g(head),tuft=g(head,0,.406,.203);
 const ink=0x211920,cocoa=0x392020,skin=0xe59269,tea=0x57312b,green=0x165643,
       jeans=0x227062,flannel=0x9a3931,red=0xc5412f,milk=0xffdf9a,leather=0x91422c,gold=0xf29d36;
 const sheet=document.createElement('canvas');sheet.width=168;sheet.height=60;
 const ctx=sheet.getContext('2d'),texture=new T.CanvasTexture(sheet);
 texture.colorSpace=T.SRGBColorSpace;texture.magFilter=texture.minFilter=T.NearestFilter;texture.generateMipmaps=false;
 const rows=[[-.478,.118,.145],[-.428,.282,.312],[-.306,.395,.393],[-.16,.452,.454],[.057,.487,.459],[.285,.457,.411],[.41,.379,.32],[.505,.204,.172],[.541,.005,.01]];
 const ps=[],uv=[],ix=[];
 for(let j=0;j<rows.length;j++){
   const [y,rx,rz]=rows[j];
   for(let i=0;i<=16;i++){
     const a=PI*(i/8-1),k=ps.length/3;
     ps.push(rx*sin(a),y,rz*cos(a));uv.push(i/16,(y+.478)/1.019);
     if(j&&i<16)ix.push(k-17,k-16,k,k-16,k+1,k);
   }
 }
 const skull=new T.BufferGeometry();
 skull.setAttribute('position',new T.Float32BufferAttribute(ps,3));skull.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 skull.setIndex(ix);skull.computeVertexNormals();
 mesh(head,skull,new T.MeshLambertMaterial({map:texture,emissiveMap:texture,emissive:0xffe6d9,emissiveIntensity:.23}),0,0,0);
 const px=(x,y,w,h,t)=>{ctx.fillStyle=t;ctx.fillRect(x,y,w,h)};
 let prev='';
 function paint(blink,talk,look,mood,smirk){
   const code=[blink,talk,look,mood,smirk].join('|');if(code===prev)return;
   prev=code;
   const dark='#2a1720',beard='#673933',brown='#482529';
   px(0,0,168,60,'#f1a37d');
   px(0,46,168,14,'#975044');px(0,50,168,10,beard);
   px(0,54,168,6,brown);
   for(const s of [-1,1]){
     for(let q=0;q<15;q++){
       const x=84+s*(16+q),y=47-Math.floor(q*.89);
       px(x,y,1,55-y,beard);px(x,y+3,1,56-y,brown);
     }
     const x=84+s*11,raised=mood==='angry'?2:mood==='worried'?-2:smirk&&s<0?-3:0;
     px(x-6,23+raised,13,2,dark);px(x+(s<0?-6:2),22+(mood==='angry'?0:raised),5,2,brown);
     px(x+(s<0?2:-6),24+raised,5,1,dark);
     if(blink){
       px(x-5,32,10,2,dark);px(x-3,mood==='happy'?31:33,6,1,brown);
     }else{
       px(x-5,29,10,6,'#fff2dc');
       px(x-3+look,29,6,6,brown);px(x-2+look,29,4,5,dark);
       px(x-5,28,10,2,dark);px(x-2+look,30,2,2,'#fff9c7');px(x+look,34,2,1,'#da9a45');
     }
     px(x-3,38,7,2,'#e78a76');px(x+3*s,38,1,1,'#ae5848');
     px(84+s*6-4,42,8,2,beard);
     if(mood==='worried')px(x+s*4,35,2,7,'#a5efff');
   }
   for(let i=0;i<34;i++)px(66+(i*19)%35,50+(i*7)%6,1,1,'#512729');
   px(78,48,13,3,'#da896c');
   const frown=mood==='angry'||mood==='worried';
   if(frown){px(79,45,11,2,dark);px(77,47,3,2,dark);px(88,47,3,2,dark)}
   else if(mood==='yawn'||talk){
     const u=mood==='yawn'?6:talk+2;
     px(78,45,12,u,dark);px(80,45,8,1,'#fff8df');px(81,43+u,6,2,'#ee7772');
   }else if(mood==='happy'){
     px(76,45,16,2,dark);px(78,46,12,4,dark);px(79,46,10,2,'#fff7dd');
   }else{
     px(78,46,11,2,dark);px(88,45,3,2,dark);px(90,44,2,2,dark);px(80,48,7,1,'#de7f64');
   }
   texture.needsUpdate=true;
 }
 paint(false,0,0,'happy',true);
 // Nez, barbe courte et mèches brossées vers le haut.
 dot(hair,skin,0,-.116,.446,.09,.078,.099);
 dot(hair,tea,0,-.416,.09,.309,.107,.232);
 dot(hair,cocoa,0,.169,-.22,.522,.433,.378);
 dot(hair,ink,.02,.373,-.094,.522,.27,.46);
 dot(hair,cocoa,0,.386,.034,.521,.234,.412);
 for(let i=-3;i<=3;i++){
   const x=i*.108,h=.19+.037*cos(i*2.7)+.043*(1-abs(i)/3);
   const lock=dot(tuft,[0x382025,0x2d1b20,0x482525][(i+4)%3],x,h*.376,.067-.014*i*i,.153,h,.175);
   lock.rotation.set(-.413,0,-.21-.11*sin(i));
   gem(tuft,0x552f2c,x+.043,h*.93,.129-.013*i*i,.041,h*.477,.053).rotation.z=-.42;
 }
 for(const s of [-1,1]){
   dot(hair,cocoa,.446*s,.198,-.003,.084,.269,.288);
   dot(hair,skin,.457*s,-.073,-.046,.102,.136,.096);
   dot(hair,tea,.331*s,-.318,.049,.097,.128,.189);
   for(let i=0;i<3;i++)gem(hair,0x65332d,s*(.064+.029*i),-.187-i*.009,.422-.007*i,.059,.029,.03).rotation.z=-s*.18;
   // Verres légèrement inclinés, monture continue du pont jusqu’aux écouteurs.
   const lens=g(hair,s*.204,-.007,.437,.384*s);
   const poly=[[-.166,.098],[.171,.103],[.19,.079],[.161,-.083],[.129,-.109],[-.107,-.113],[-.148,-.085],[-.182,.074],[-.166,.098]];
   for(let j=1;j<poly.length;j++){
     const [a,y]=poly[j-1],[u,v]=poly[j];
     line(lens,ink,a*s,y,0,u*s,v,0,j===1?.028:.017);
   }
   line(lens,glow(0xffedcd),-.133*s,.067,.017,-.082*s,.067,.017,.007);
   line(hair,ink,.362*s,.071,.366,.49*s,.041,-.096,.025);
   dot(hair,gold,.393*s,.068,.36,.016);
   // Arceau audio, coussin, cerclage et disque de cuivre.
   const ear=g(hair,s*.527,-.016,-.026);ear.rotation.z=-s*PI/2;
   for(const [y,r,d,c] of [[0,.209,.125,ink],[.068,.196,.096,0x302737],[.122,.158,.036,0x594550],[.145,.128,.024,ink],[.161,.057,.015,0xb67c53]]){
     cyl(ear,c,0,y,0,r,d,r,12);
   }
   b(hair,0x292234,s*.537,.201,-.066,.099,.272,.117);
   b(hair,0x897068,s*.568,.212,-.069,.046,.138,.074);
 }
 line(hair,ink,-.052,.028,.504,.052,.028,.504,.026);
 const band=arc(hair,ink,0,.071,-.056,.544,.046,PI,16);band.scale.z*=1.53;
 bake(hair);bake(tuft);
 // Plaid, salopette à revers, bretelles et poche aux graines.
 const shirt=cyl(coat,flannel,0,1.146,0,.404,.728,.356,12);shirt.scale.z=.29;
 dot(coat,red,0,1.391,.012,.443,.19,.319);
 const overall=cyl(coat,green,0,.779,0,.428,.439,.418,12);overall.scale.z=.339;
 b(coat,jeans,0,1.091,.262,.63,.567,.165);
 b(coat,leather,0,.881,.323,.824,.098,.073);
 b(coat,tea,0,1.059,.362,.424,.273,.044);
 b(coat,leather,0,1.079,.383,.394,.174,.035);
 b(coat,milk,0,1.167,.411,.421,.041,.016);
 for(let k=0;k<8;k++)b(coat,gold,-.177+.051*k,.997,.408,.023,.014,.013);
 for(const d of [-1,1]){
   b(coat,jeans,d*.249,1.354,.264,.14,.394,.104,-d*.217,.62);
   b(coat,gold,d*.239,1.329,.366,.109,.116,.031);
   b(coat,green,d*.239,1.329,.39,.061,.061,.018);
   dot(coat,red,d*.397,1.307,.01,.139,.196,.18);
   b(coat,0x7d2c31,d*.405,1.32,.161,.143,.044,.019);
   b(coat,0x9e2f36,d*.417,1.35,.166,.043,.19,.018);
   b(coat,milk,.102*d,1.442,.275,.166,.112,.089,d*.518);
 }
 leaf(coat,0x76bd35,-.091,1.181,.399,1.064,.65,.153,.045);
 leaf(coat,0x378349,-.091,1.181,.396,-.82,.77,.15,.051);
 petals(coat,.119,1.079,.415,0xffdb51,.064);
 const straw=g(coat,0,1.008,-.339);straw.rotation.x=-1.468;
 cyl(straw,0xd18c45,0,0,0,.56,.091,.582,16);
 cyl(straw,0xf0bb5a,0,.047,0,.542,.045,.56,16);
 cyl(straw,0xe29a3f,0,.15,0,.325,.215,.381,12);
 cyl(straw,0xc53731,0,.126,0,.372,.088,.393,12);
 for(let j=0;j<21;j++)b(straw,milk,.494*sin(j*.299),.082,.494*cos(j*.299),.06,.012,.025,0,0,j*.299);
 const pouch=g(coat,-.412,.794,.008,-.914);
 b(pouch,leather,0,0,0,.225,.315,.177);b(pouch,gold,0,.068,.091,.074,.047,.014);
 line(pouch,0x635468,0,.16,0,.088,.399,0,.024);
 gem(pouch,0xaba8ac,.093,.422,0,.087,.119,.021);
 bake(coat);
 const arms=[],feet=[],up=new T.Vector3(0,1,0),v=new T.Vector3();
 for(const d of [-1,1]){
   const palm=g(body);
   cyl(palm,0xc57437,0,.083,0,.132,.095,.117,9);
   dot(palm,0xe69d43,0,-.038,.029,.141,.15,.129);
   dot(palm,milk,-d*.099,-.016,.111,.063,.071,.073);
   b(palm,leather,d*.128,-.012,.024,.021,.081,.099,.092);
   bake(palm);
   arms.push({palm,upper:cyl(body,red,0,0,0,.146,1,.135,9),band:cyl(body,0xf7cd89,0,0,0,.151,.117,.146,9),lower:cyl(body,skin,0,0,0,.109,1,.097,8),
     start:new T.Vector3(d*.377,1.341,.037),elbow:new T.Vector3()});
   const foot=g(root);
   cyl(foot,green,0,.217,0,.171,.293,.154,9);
   dot(foot,0xc6772a,0,.151,.087,.177,.146,.25);
   cyl(foot,0xf1a337,0,.391,0,.175,.1,.161,9);
   cyl(foot,ink,0,.059,.08,.19,.104,.177,10).scale.z=.272;
   for(let j=0;j<3;j++)b(foot,0xffb647,d*.157,.216+j*.04,.071,.026,.016,.121);
   bake(foot);
   feet.push({foot,hip:new T.Vector3(d*.215,.71,0),knee:new T.Vector3(),thigh:cyl(root,jeans,0,0,0,.156,1,.144),leg:cyl(root,green,0,0,0,.143,1,.151)});
 }
 const shade=shadow(root,0,.016,0,.6,.364,.26);
 const phone=g(body),snips=g(body),blades=[],watering=can(body,true),loan=can(body);
 b(phone,ink,0,0,0,.29,.45,.065);
 b(phone,green,0,0,.035,.267,.429,.026);
 b(phone,glow(0x8edece),0,0,-.039,.247,.397,.018);
 dot(phone,ink,-.09,.153,.048,.045);dot(phone,glow(0x87f2ff),-.091,.157,.088,.016);
 for(let j=0;j<4;j++)b(phone,glow(j%2?0xa2bafd:0xffe697),0,.124-j*.065,-.051,.174,.034,.01);
 bake(phone);
 for(const d of [-1,1]){
   const blade=g(snips);
   line(blade,0x344452,0,0,0,-d*.059,0,-.204,.023);
   line(blade,red,-d*.055,0,-.156,-d*.13,0,-.341,.05,.034);
   line(blade,d===1?0xaacbcc:0x68828d,0,d*.015,0,d*.051,d*.015,.302,.047,.009);
   dot(blade,gold,0,.042,0,.034);
   bake(blade);blades.push(blade);
 }
 const n={x:1.824,y:0,z:2.474,face:0,sitting:0,guard:0,mood:'happy',action:'idle'};
 const distance=p=>hypot(p.x-n.x,p.z-n.z);
 const lounge=[
   [1.824,2.474,'look',3.65,-.37],[4.72,-.85,'prune',4.42,PI],[5.903,2.613,'phone',4.1,1.54],
   [1.46,1.042,'adjust',1.72,-.77],[0,-3.428,'door',.32,PI],[0,-6.775,'look',1.16,PI],
 ];
 const indoors=[
   [0,-7.821],[0,-6.861,'door',.32,0],[0,-3.16],
   [-2.129,.097,'yawn',2.376,1.21],[-1.631,3.54,'phone',3.2,-1.27],[.362,5.092,'look',2.77,.27]
 ];
 // Au seuil il choisit un plant différent à chaque tour. Les détours
 // empruntent les allées entre les carrés sans traverser la terre.
 let route,visit=0,bedIndex=-1,attended=false;
 function outing(){
   const growing=[],mature=[];
   for(let j=0;j<9;j++){
     const i=(j+visit)%9,b=plants.data.beds[i];
     if(b)(Herbier.remaining(b)?growing:mature).push(i);
   }
   bedIndex=growing[0]??mature[0]??-1;attended=false;
   visit=(bedIndex>=0?bedIndex+1:visit+1)%9;
   const bed=house.centers[bedIndex],lane=bed?bed.x+1.732:5.156;
   const far=lane<0?5.154:-5.17;
   const inspect=bed?[lane,bed.z,growing.length?'water':'inspect',3.76,-PI/2]:[lane,-11.63,'adjust',1.87,1.55];
   const loop=[[0,-7.808],[lane,-7.808],inspect,[lane,-19.369],
     [.02,-19.417],[.02,-20.061,'prune',3.26,PI],[far,-19.387],
     [far,far<0?-16.23:-14.95,'look',1.94,far<0?-1.57:1.57],
     [far,-7.821]];
   route=lounge.concat(loop,indoors);
 }
 let index=0,wait=0,actionTime=0,walk=0,stride=0,flinch=0,guard=0,stunned=0,angry=0,fxX=0,fxZ=0,gap=0,hits=0,greetTime=0,noted=false;
 let gesture=0,water=0,cut=0,read=0,yawn=0,peek=0,fix=0,clip=0,flow=0,handOff=0,stalled=0;
 let offering=false,transferred=false;
 function present(on,taken=false){
   offering=on;transferred=taken;greetTime=0;
   if(taken)loan.visible=false;
 }
 function clearTools(){water=cut=read=yawn=peek=fix=clip=flow=handOff=0;phone.visible=snips.visible=watering.visible=loan.visible=false}
 function reset(){
   Object.assign(n,{x:lounge[0][0],z:lounge[0][1],y:0,face:-.37,guard:0,sitting:0,action:'look'});
   route=lounge.concat(indoors);bedIndex=-1;noted=false;index=walk=stride=actionTime=flinch=guard=stunned=angry=fxX=fxZ=gap=hits=greetTime=gesture=stalled=0;
   wait=route[0][3];offering=transferred=false;clearTools();root.position.set(n.x,0,n.z);
 }
 function sight(p){
   const r=distance(p);
   return r<.3||room.cameraDistance(p.x,1.33,p.z,(n.x-p.x)/r,0,(n.z-p.z)/r,r)>r-.53;
 }
 const reachable=p=>p.grounded&&!p.smash&&p.y<1.46&&!stunned&&!n.guard&&distance(p)<3.05&&sight(p);
 function greet(){if(!offering&&!n.guard&&!stunned&&!angry)greetTime=1.168}
 function impact(p,slam){
   const dx=n.x-p.x,dz=n.z-p.z,len=hypot(dx,dz)||.001,strength=slam?.86:p.power||0;
   if(len>(slam?2.48:1.89+strength*.64+(p.strikeAir?.2:0))||!slam&&(sin(p.face)*dx+cos(p.face)*dz)/len<.39||p.y+(p.strikeAir?.54:.9)>2.58-.64*guard||!sight(p))return false;
   offering=false;hits=gap>0?hits+1:1;gap=1.47;
   const severe=strength>=.68||hits>=3,push=1.986+strength*3.59;
   fxX=dx/len*push;fxZ=dz/len*push;flinch=1;angry=severe?5.3:2.56;
   if(severe)n.guard=2.557;
   stunned=severe?3:.711;greetTime=0;
   audio.fx('portoHurt',severe);fx.event('portoHit',severe,{x:n.x-dx/len*.45,y:1.11-.37*guard,z:n.z-dz/len*.45,face:n.face},room);
   return true;
 }
 function move(x,z){
   for(const o of room.near(x,z)){
     if(o.top<.32||o.bottom>2.201)continue;
     const m=room.intersect(o,x,z,.382);if(!m||m.depth<=0)continue;
     x+=m.depth*m.nx;z+=m.depth*m.nz;
   }
   n.x=x;n.z=z;
 }
 function segment(mesh,a,c){
   v.subVectors(c,a);mesh.scale.y=v.length()+.045;
   mesh.position.lerpVectors(a,c,.5);mesh.quaternion.setFromUnitVectors(up,v.normalize());
 }
 const target=new T.Vector3(),top=new T.Vector3();
 function tick(p,t,dt,chat){
   const lower=k=>max(0,k-dt),dist=distance(p);
   const talk=chat.active&&!chat.leaving;
   const visible=dist<4.2&&sight(p);
   gap=lower(gap);angry=lower(angry);greetTime=lower(greetTime);stunned=lower(stunned);n.guard=lower(n.guard);
   flinch=max(0,flinch-dt*3.23);
   guard=damp(guard,n.guard?1:0,n.guard?11:7,dt);
   if(dist>5.2)noted=false;
   if(offering&&!chat.active&&(!visible||dist>3.74))present(false);
   if(!noted&&visible&&!talk&&!stunned){noted=true;greet()}
   const [tx,tz,act,duration,orientation]=route[index],dx=tx-n.x,dz=tz-n.z,d=hypot(dx,dz);
   const face=atan2(p.x-n.x,p.z-n.z),near=dist<2.57&&visible&&abs(n.z+5.23)>1.174;
   let speed=0,want=n.face;
   if(talk||offering||stunned||greetTime||near){
     if(!stunned)want=face;
     n.action=talk?'talk':offering?'offer':n.guard?'guard':stunned?'hurt':greetTime?'wave':sin(t*1.314)>.849?'adjust':'look';
   }else if(wait>0){
     n.action=act==='water'&&!plants.data.beds[bedIndex]?'inspect':act||'idle';actionTime+=dt;wait=lower(wait);
     want=orientation??n.face;
     if(act==='door')house.setDoor(true,t);
     if(!wait){if(index===lounge.length-1)outing();index=(index+1)%route.length;actionTime=0}
   }else if(d<.071){
     if(act){wait=duration;actionTime=0;if(act==='yawn'&&dist<8)audio.fx('sellerYawn')}
     else index=(index+1)%route.length;
   }else{
     const crosses=(n.z+5.216)*(tz+5.216)<0;
     if(crosses&&abs(n.z+5.216)<1.9&&house.aperture<.923){
       house.setDoor(true,t);n.action='door';want=atan2(dx,dz);
     }else{
       want=atan2(dx,dz);
       speed=min(1.63,d*4.92);n.action='walk';
     }
   }
   const oldX=n.x,oldZ=n.z;
   if(!talk)move(n.x+dt*(fxX+speed*sin(want)),n.z+dt*(fxZ+speed*cos(want)));
   fxX*=Math.exp(-dt*7);fxZ*=Math.exp(-dt*7);
   const travelled=hypot(n.x-oldX,n.z-oldZ);
   stalled=speed>0&&travelled<dt*.19?stalled+dt:0;
   if(stalled>1.3){index=(index+route.length-1)%route.length;stalled=0}
   walk=damp(walk,min(1,travelled/max(.0001,dt*1.53)),9,dt);
   stride+=dt*walk*7.9;
   n.face+=angle(want-n.face)*(1-Math.exp(-dt*7.6));
   n.y=room.floor(n.x,n.z,.26,.115).h;
   root.position.set(n.x,n.y,n.z);root.rotation.y=n.face;
   const speak=talk&&!chat.amber&&chat.portoSpeaking,beat=speak?chat.syllable:0;
   const pose=(prev,action)=>damp(prev,n.action===action?1:0,9,dt);
   gesture=damp(gesture,talk&&!chat.amber?1:0,10,dt);
   const pass=offering;
   handOff=damp(handOff,pass?1:0,7,dt);
   read=pose(read,'phone');cut=pose(cut,'prune');yawn=pose(yawn,'yawn');peek=pose(peek,'inspect');water=pose(water,'water');fix=pose(fix,'adjust');
   const salute=sin(greetTime*PI/1.168)**2;
   const bend=.254*cut+.283*peek+.205*water;
   body.position.y=.019*sin(2.84*t)+.057*abs(sin(stride))*walk-.061*flinch-.248*guard-bend*.33;
   body.rotation.z=.037*walk*sin(stride)-.078*cut;
   body.rotation.x=.043*walk-.131*flinch+.324*guard+bend;
   body.position.z=-.242*guard;
   body.scale.y=1-.104*guard;
   head.rotation.set(.046*sin(1.931*t)+.083*beat+.088*(near||talk)+.42*guard+.35*read+.154*cut+.155*water-.241*yawn,
     (talk?.055:walk>.36?.065:.257)*sin(t*1.57)+.142*read,.042*cos(t*1.43)+.098*gesture+.037*sin(t*34)*guard);
   tuft.rotation.x=.057*walk*sin(stride*2)+.18*flinch+.023*sin(t*3);
   tuft.rotation.z=.036*sin(2.85*t)+.071*gesture;
   n.mood=guard>.28?'worried':angry?'angry':yawn>.5?'yawn':greetTime||pass||chat.kind==='gardenInstall'&&talk?'happy':'smirk';
   paint((t+.067*sin(t))%3.61<.137||flinch>.48||yawn>.41||guard>.6&&sin(t*9)>.3,beat>.26?1+round(beat*2):0,near||talk?0:round(sin(t*1.587)),n.mood,!angry&&sin(2.21*t)>.1);
   const pour=.5-.5*cos(actionTime*3.48),snip=sin(7.7*t),offer=max(water,handOff);
   for(let j=0;j<2;j++){
     const s=j?1:-1,k=sin(stride)*s,leg=feet[j],arm=arms[j],hand=arm.palm;
     const x=s*(.193+.167*guard),z=.203*s*cos(stride)*walk+.061*guard;
     const y=.137*max(0,k)*walk;
     leg.foot.position.set(x,y,z);leg.foot.rotation.y=.126*s;leg.foot.rotation.x=.19*walk*max(0,k);
     leg.knee.set(x+.047*s*guard,y+.462+.034*guard,z*.62+.035+.26*guard);
     segment(leg.thigh,target.set(s*.206,.655+body.position.y-.046*guard,-.062*guard),leg.knee);
     segment(leg.leg,leg.knee,target.set(x,y+.225,z));
     const hello=chat.gesture==='greet'||chat.gesture==='bye';
     const lift=gesture*(j?(hello?.443:.216):.11)+.04*beat;
     arm.elbow.set(s*.502,1.056+.173*lift,.063+.127*gesture-.098*k*walk);
     hand.position.set(s*(.48-.134*gesture+.142*lift+.043*sin(t*10)*lift),.917+lift,.159-.201*k*walk+.26*gesture+.039*beat);
     const blend=(x,y,z,a)=>hand.position.lerp(target.set(x,y,z),a);
     if(j){
       blend(.636+.091*sin(18*t),1.714,.432,salute);
       blend(.376,1.091+.05*snip,.6,cut);
       blend(.273+.501*handOff,1.254+.061*pour+.196*handOff,.765-.184*handOff,offer);
       blend(.419,1.969,.381,fix);
     }else{
       blend(-.046,1.711,.427,yawn);
       blend(-.234,1.137,.592,peek+cut*.824);
       blend(-.125-.115*handOff,1.071+.123*handOff,.549-.078*handOff,offer);
     }
     blend(j?.274:-.071+.049*sin(t*6.8),j?1.304:1.398+.028*sin(6*t),j?.586:.543,read);
     if(j)arm.elbow.lerp(target.set(.713,1.115,.159),handOff);
     arm.elbow.lerp(target.set(s*.591,1.623,.436),guard);
     blend(.385*s,2.442+.019*sin(t*31),.165,guard);
     segment(arm.upper,arm.start,arm.elbow);
     arm.band.position.copy(arm.elbow);arm.band.quaternion.copy(arm.upper.quaternion);
     segment(arm.lower,hand.position,arm.elbow);hand.quaternion.setFromUnitVectors(up,v.normalize());hand.rotateY(.14*s);
   }
   phone.visible=read>.033;phone.scale.setScalar(read);
   phone.position.set(.103,1.436+.021*sin(t*3),.611);phone.rotation.set(-.343,.12,-.129);
   snips.visible=cut>.036;snips.scale.setScalar(cut);
   snips.position.copy(arms[1].palm.position);snips.position.z+=.214;snips.rotation.y=-.214;
   for(let i=0;i<2;i++)blades[i].rotation.y=(i?1:-1)*(.165+.269*(1+snip));
   clip=lower(clip);
   if(cut>.79&&snip<-.872&&!clip){
     clip=.419;snips.localToWorld(target.set(0,0,.184));
     if(dist<8.9)audio.fx('gardenSnip');
     for(let i=0;i<3;i++)fx.bit(target.x,target.y,target.z,sin(t+i),1.029,cos(t+i),.064,.53,0x94c645,6);
   }
   watering.visible=water>.036;loan.visible=handOff>.036&&!transferred;
   watering.scale.setScalar(water);loan.scale.setScalar(handOff);
   watering.position.copy(arms[1].palm.position);watering.position.y-=.028;
   watering.rotation.set(water*(.231+.369*pour),-.225,-.065);
   loan.position.copy(watering.position);loan.rotation.set(.061,.883,-.054);
   flow=lower(flow);
   if(water>.79&&pour>.41&&!flow){
     flow=.051;watering.localToWorld(target.set(0,-.028,.83));
     fx.bit(target.x,target.y,target.z,sin(n.face)*.811,-.3,cos(n.face)*.811,.043,.426,0x78edff,8);
     if(!attended&&bedIndex>=0&&plants.data.beds[bedIndex]){
       attended=true;wet(bedIndex,t);if(dist<7.8)audio.fx('gardenWater');
     }
   }
 }
 reset();
 return {name:'Antoine',gardener:true,n,model:{root,body,head,arms,feet},distance,reachable,greet,impact,tick,reset,
    present,loan,get offering(){return offering},
    headTop:()=>head.localToWorld(top.set(0,.691,0)),
    bounce(){offering=false;flinch=1;angry=1.683;audio.fx('back')},finish(){if(!angry)greet()}};
}
