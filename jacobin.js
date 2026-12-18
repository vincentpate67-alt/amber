'use strict';
// A low-resolution facial atlas is redrawn only when the expression changes.
function AmberJacobin(T,scene,kit,audio,fx,room){
 const {sin,cos,abs,min,max,atan2,hypot,PI}=Math,{angle,damp,clamp}=SnowMotion;
 const {group,brick:b,bead:dot,ball,cylinder:c,star,line,gold,batch}=kit;
 const locks=[],arms=[],up=new T.Vector3(0,1,0),path=new T.Vector3();
 let sway=0,swaySpeed=0,tilt=0;
 function strand(a,x,y,z,X,Y,Z,w,color,phase){
   const strand=group(head);strand.position.set(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a));strand.rotation.y=a;
   const tip=group(strand);
   const v=new T.Vector3(X,Y,Z),len=v.length();
   const axis=group(tip);axis.quaternion.setFromUnitVectors(up.clone().negate(),v.normalize());
   c(axis,color,0,-len*.44,0,w*.51,len*.96,1.22,7);
   c(axis,color,0,-len*.951,0,w*.289,len*.14,1.81,7);
   if(phase%2)line(axis,0x56332c,w*.269,-.022,w*.504,w*.189,-len*.76,w*.448,w*.126);
   batch(axis);locks.push({tip,phase,len});
 }
 function sleeve(mesh,start,end){
   path.subVectors(end,start);
   mesh.position.lerpVectors(start,end,.5);mesh.scale.y=path.length()+.087;
   mesh.quaternion.setFromUnitVectors(up,path.normalize());
 }
 const root=group(scene),body=group(root),head=group(body,0,1.965,0),coat=group(body),hair=group(head),feet=[],hands=[];
 const ink=0x291e27,skin=0xe4986c,teal=0x11655b,shade=0x12464a,navy=0x22243b,boot=0x64342b,leather=0xad5d33;
 function rings(rows,n=12){
   const ps=[],uv=[],ix=[];
   for(let j=0;j<rows.length;j++){
     const [y,rx,rz,dx=0,dz=0,tilt=0]=rows[j];
     for(let i=0;i<=n;i++){
       const a=PI*(2*i/n-1),k=ps.length/3;
       ps.push(dx+rx*sin(a),y+tilt*sin(a),dz+rz*cos(a));
       uv.push(i/n,(y-rows[0][0])/(rows[rows.length-1][0]-rows[0][0]));
       if(j&&i<n)ix.push(k-n-1,k-n,k,k-n,k+1,k);
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(ix);g.computeVertexNormals();return g;
 }

 const sheet=document.createElement('canvas');sheet.width=168;sheet.height=60;
 const ctx=sheet.getContext('2d'),texture=new T.CanvasTexture(sheet);
 texture.colorSpace=T.SRGBColorSpace;texture.magFilter=texture.minFilter=T.NearestFilter;texture.generateMipmaps=false;
 const face=new T.Mesh(rings([[-.477,.032,.044],[-.426,.245,.31],[-.32,.374,.39],[-.165,.465,.454],[.031,.482,.455],[.246,.454,.411],[.402,.349,.32],[.492,.145,.133],[.51,.01,.01]],16),
   new T.MeshLambertMaterial({map:texture,emissiveMap:texture,emissive:0xffe6d8,emissiveIntensity:.21}));
 head.add(face);
 const px=(x,y,w,h,t)=>{ctx.fillStyle=t;ctx.fillRect(x,y,w,h)};
 let prev='';
 function paint(blink,talk,look,happy,mood){
   const code=[blink,talk,look,happy,mood].join('|');if(code===prev)return;prev=code;
   const dark='#2a1b22',brown='#48292a';
   px(0,0,168,60,'#e7a075');px(0,49,168,11,'#cf825d');px(0,53,168,7,brown);
   for(const d of [-1,1]){
     for(let j=0;j<20;j++){
       const x=84+d*(19+j),y=Math.max(29,53-Math.floor(j*1.54));
       px(x,y,2,60-y,brown);px(x,y+3,2,60-y-3,dark);
     }
     let x=84+11*d;
     const angry=mood==='angry',worried=mood==='scared';
     const level=angry?26:worried?24:25;
     px(x-5,level,11,2,dark);px(x+(d===1?2:-5),level+(worried?2:angry?-2:happy?-2:-1),5,2,dark);
     px(x+(d===1?-6:2),level+(worried?-2:angry?2:0),5,2,dark);
     if(blink){px(x-4,33,9,2,dark);px(x-3,32,7,1,brown)}
     else{
       px(x-5,30,10,5,'#fff3dc');px(x-3,35,6,1,'#854733');
       px(x-3+look,29,6,7,dark);px(x-2+look,30,4,5,'#6899b9');px(x-1+look,30,3,4,'#1b2433');
       px(x-5,29,10,2,dark);px(x-2+look,30,2,2,'#ffffff');px(x-1+look,34,2,1,'#b4eaf2');
     }
     px(x-2,38,7,2,'#d88764');px(x+4,37,2,1,'#bd7159');
   }
   px(82,39,5,2,'#b95d43');px(82,36,3,2,'#ffbe8e');
   if(mood==='scared'||mood==='angry'){
     px(78,46,12,2,dark);px(76,48,3,1,dark);px(89,48,3,1,dark);
     if(mood==='scared'){px(95,36,2,6,'#a5efff');px(71,36,2,5,'#a5efff')}
   }else if(mood==='yawn'){px(80,43,8,7,dark);px(82,42,4,9,dark);px(82,49,5,1,'#ed906f')}
   else if(talk){px(79,44,10,4+talk,dark);px(81,44,7,1,'#fff1c8');px(81,46+talk,6,2,'#f08a82')}
   else if(mood==='happy'){px(77,44,14,2,dark);px(79,46,10,3,dark);px(80,45,8,1,'#fff2dc');px(81,48,6,1,'#e68275')}
   else{px(79,45,11,1,dark);px(89,44,3,1,dark);if(happy){px(79,46,9,1,dark);px(77,44,3,1,dark)}}
   texture.needsUpdate=true;
 }
 paint(false,0,0,false);
 dot(head,skin,0,-.114,.442,.052,.054,.044);
 ball(hair,ink,0,.135,-.153,.54,.474,.441);
 ball(hair,0x382323,0,.377,-.024,.502,.257,.445);
 for(let j=-7;j<=7;j++){
   const a=j*.416,x=sin(a),z=cos(a),back=z<0,len=back?.781:.471+.17*abs(x)+.046*sin(j*9);
   const v=group(hair,0,0,0);v.rotation.y=a;
   const tint=[0x3c2526,0x281b1e,0x472a24,0x302024][(j+8)%4];
   const offset=(j===0?.092:.046)*Math.sign(j||1);
   line(v,tint,0,.543,.118,offset,.426,.418,.14);
   strand(a,offset,.432,.414,-offset*.55,.183-len+(z>.6?.071:0),.088,.134,tint,j);
 }
 for(let s of [-1,1]){
   ball(hair,skin,.457*s,-.056,-.014,.102,.136,.096);
   for(let j=0;j<3;j++){
     const x=s*(.475+.026*j),z=.199-.209*j;
     strand(0,x*.92,.309,z,x*.092,-.54-.075*j,-.032,.127,j===1?0x4c3027:ink,s*(j+9));
   }
   dot(hair,gold,.5*s,-.157,.054,.038);
 }
 batch(hair);
 c(coat,navy,0,1.083,0,.419,.852,.95,12,.311);
 ball(coat,navy,0,1.406,0,.44,.227,.303);
 c(coat,shade,0,.809,0,.444,.496,.943,12,.366);
 b(coat,teal,0,1.001,.302,.691,.843,.122);
 b(coat,shade,0,.627,.353,.685,.084,.049);
 b(coat,boot,0,.871,.386,.473,.229,.079);
 b(coat,leather,0,.953,.432,.492,.05,.023);
 b(coat,0xffcf56,.11,.986,.446,.09,.186,.018,.132);
 for(let j=0;j<4;j++)b(coat,boot,.114-j*.005,1.037-.028*j,.457,.039,.008,.008);
 star(coat,gold,0,1.214,.379,.137);
 for(const d of [-1,1]){
   line(coat,leather,.271*d,1.334,.331,.312*d,1.556,.082,.084);
   b(coat,gold,.271*d,1.342,.373,.115,.118,.025);b(coat,boot,.271*d,1.342,.394,.071,.066,.015);
   ball(coat,navy,d*.411,1.304,0,.165,.214,.19);
   const hand=group(body);hands.push(hand);
   arms.push({start:new T.Vector3(d*.371,1.324,.035),elbow:new T.Vector3(),
     upper:c(body,navy,0,0,0,.13,1,1.08,9),lower:c(body,navy,0,0,0,.114,1,1.083,9)});
   c(hand,shade,0,.043,0,.125,.103,1,9);
   c(hand,0x2a8676,0,.004,0,.129,.024,1,9);
   ball(hand,skin,0,-.063,.017,.127,.144,.123);dot(hand,skin,-d*.097,-.038,.091,.061);
   const foot=group(root);feet.push(foot);
   c(foot,navy,0,.438,0,.137,.496,1.164,9);
   b(foot,ink,0,.062,.047,.337,.108,.459);
   b(foot,boot,0,.178,.044,.327,.164,.434);b(foot,leather,0,.263,-.024,.312,.107,.298);
   for(let i=0;i<2;i++)b(foot,0xe89c57,0,.251+i*.034,.148-.035*i,.213,.023,.048);
   batch(foot);batch(hand);
 }
 batch(coat);
 const shadow=c(root,0x794334,0,.008,0,.504,.011,1,14,.325);
 shadow.material=new T.MeshBasicMaterial({color:0x5b2327,transparent:true,opacity:.32,depthWrite:false});
 const phone=group(body);
 b(phone,ink,0,0,0,.262,.438,.057);b(phone,0x268491,0,0,.021,.239,.416,.035);
 b(phone,kit.light(0x9fe5eb),0,0,-.029,.197,.316,.012);
 for(let j=0;j<3;j++)b(phone,kit.light(j%2?0xa285e4:0x529e91),0,.085-j*.062,-.037,.139,.032,.006);
 dot(phone,ink,-.072,.147,.044,.036);dot(phone,kit.light(0x9fe5eb),-.074,.154,.07,.012);
 b(phone,gold,.045,.147,.043,.074,.016,.008);star(phone,gold,0,.015,.057,.073);batch(phone);
 const n={action:'idle',mood:'calm',guard:0,sitting:0,x:-4,z:-10.447,y:0,face:0};
 let target=-4,pause=1.44,stride=0,step=0,walk=0,gesture=0,flinch=0,nod=0;
 let hits=0,gap=0,stunned=0,guard=0,forceX=0,forceZ=0,irritated=0,goodMood=0;
 let activity=0,delay=3.12,index=0,browse=0,yawn=0,welcome=0,noticed=false;
 const spot=new T.Vector3(),blend=(x,a,b,c,k)=>x.lerp(spot.set(a,b,c),k);
 const distance=p=>hypot(p.x-n.x,p.z-n.z);
 const reachable=p=>!stunned&&!n.guard&&p.grounded&&!p.smash&&distance(p)<3.86&&p.y<1.46;
 function reset(){
   hits=gap=stunned=guard=n.guard=forceX=forceZ=irritated=goodMood=0;
   activity=index=browse=yawn=welcome=gesture=0;noticed=false;delay=3.12;phone.visible=false;
   n.z=-10.447;n.action='idle';n.mood='calm';n.x=target=-4;n.face=walk=flinch=nod=sway=swaySpeed=tilt=0;pause=1.44;root.position.set(n.x,0,n.z)}
 function tick(p,t,dt,chat){
   nod=max(0,nod-dt*1.31);
   const d=distance(p),near=d<4.64||welcome>0||chat.active||nod>0||stunned>0;
   const lower=x=>max(0,x-dt);
   gap=lower(gap);stunned=lower(stunned);n.guard=lower(n.guard);
   irritated=lower(irritated);goodMood=lower(goodMood);
   guard=damp(guard,n.guard>0?1:0,n.guard?14:7,dt);
   // A small gap between the greeting and departure distances prevents repeated waves.
   if(d>5.42)noticed=false;
   welcome=lower(welcome);
   if(!noticed&&d<4.64){
     noticed=true;
     if(!chat.active&&!stunned&&!irritated&&!nod&&!activity){welcome=1.32;goodMood=2.21}
   }
   if(chat.active||stunned||nod){activity=welcome=0;delay=3.85}
   else{
     if(!welcome)delay-=dt;
     activity=lower(activity);
     if(index===1&&activity>0&&activity<1.17)goodMood=1.52;
     if(delay<=0){
       index=(index+1)%4;activity=[2.6,4.7,2.4,3.8][index];delay=activity+4.17+Math.random()*1.73;
       if(index===2&&d<8.5)audio.fx('sellerYawn');
       if(index===1&&d<7.7)audio.fx('ui');
     }
   }
   const salute=sin(welcome*PI/1.32)**2;
   n.action=guard>.08?'guard':stunned?'hurt':chat.active?'talk':welcome?'wave':activity?['look','phone','yawn','adjust'][index]:'idle';
   browse=damp(browse,n.action==='phone'?1:0,9,dt);
   yawn=damp(yawn,n.action==='yawn'?1:0,7,dt);
   if(!near&&!activity)pause-=dt;
   if(pause<=0&&abs(target-n.x)<.045){target=target<-4?-2.094:-5.327;pause=1.53+Math.random()*2.2}
   const speed=near||activity||pause>0?0:clamp((target-n.x)*3,-1.14,1.14);
   n.x=clamp(n.x+(speed+forceX)*dt,-6.27,-1.47);
   n.z=clamp(n.z+forceZ*dt,-11.155,-10.152);
   if(!stunned)n.z=damp(n.z,-10.447,3.4,dt);
   forceX*=Math.exp(-dt*7.7);forceZ*=Math.exp(-dt*7.7);
   if(speed)n.action='walk';
   walk=damp(walk,abs(speed),9,dt);stride+=dt*walk*7.7;
   const face=near?atan2(p.x-n.x,p.z-n.z):speed?Math.sign(speed)*1.323:.296*sin(t);
   const turn=angle(face-n.face)*(1-Math.exp(-dt*7));
   n.face+=turn;
   root.position.set(n.x,0,n.z);root.rotation.y=n.face;
   flinch=max(0,flinch-dt*3.1);
   const speaks=chat.active&&!chat.amber&&chat.portoSpeaking,beat=speaks?chat.syllable:0;
   gesture=damp(gesture,chat.active&&!chat.amber?1:0,9,dt);
   body.position.y=.019*sin(t*3)+.043*abs(sin(stride))*walk-.146*flinch-.551*guard;
   body.rotation.z=.038*walk*sin(stride);body.rotation.x=-.136*flinch+.176*guard-.071*yawn;
   head.rotation.set(.215*sin(nod*PI*2)+.046*sin(2*t)+.104*beat+(near?.096:0),near?.083*sin(t*2):.244*sin(t*1.42),.038*cos(t*1.621)+.058*gesture);
   head.rotation.x+=.416*browse-.332*yawn+.381*guard;
   head.rotation.y+=.107*browse+(n.action==='look'?.422*sin(t*2.7):0);
   head.rotation.z+=.048*sin(33*t)*guard+.095*salute;
   const step=Math.min(dt,.04);
   swaySpeed+=(-89*sway-11*swaySpeed+turn*34+speed*2.7)*step;
   sway=clamp(sway+swaySpeed*step,-.247,.247);tilt=damp(tilt,head.rotation.x,6,dt);
   for(const {tip,phase,len} of locks){
     const u=t*2.77+phase*1.03,drag=(head.rotation.x-tilt)*.747;
     tip.rotation.z=sway*1.27+.041*sin(u)+walk*.077*sin(stride+.3*phase);
     tip.rotation.x=drag+.035*cos(u*.78)+.057*walk*cos(stride*2+phase)+flinch*.27;
   }
   n.mood=guard>.12?'scared':irritated>0?'angry':yawn>.48?'yawn':goodMood||nod||chat.active&&chat.gesture==='greet'?'happy':'calm';
   paint(t%3.651<.126||flinch>.41||yawn>.53||guard>.6&&sin(t*8)>.44,beat>.26?1+Math.round(beat*2):0,near?0:Math.round(sin(t*1.59)),near,n.mood);
   phone.visible=browse>.025;phone.scale.setScalar(browse);
   phone.position.set(.094,1.112+.334*browse+.016*sin(t*4),.404+.241*browse);
   phone.rotation.set(-.367+.048*cos(t*4),.117,-.098+.047*sin(t*2.65));
   for(let j=0;j<2;j++){
     let s=j?1:-1,k=sin(stride)*s,foot=feet[j],hand=hands[j];
     foot.position.set(.196*s,.149*max(0,k)*walk,.207*s*cos(stride)*walk);foot.rotation.y=.126*s;
     foot.rotation.x=-.09*guard;foot.position.x+=s*.114*guard;
     const hello=chat.gesture==='greet'||chat.gesture==='bye';
     const wave=(j?.473:0)*sin(nod*PI)+gesture*(j?(hello?.447:.228):.116);
     const check=!near&&!speed?max(0,sin(t*1.51))**8:0,arm=arms[j];
     const lift=wave+.04*beat+.155*check;
     arm.elbow.set(s*(.446+.027*wave),1.051+.143*lift,.083+.078*gesture-.063*k*walk);
     hand.position.set(s*(.428-.128*gesture+.151*wave+.016*sin(t*3)-.136*check+.032*sin(t*11)*wave),
        .931+lift,.144-.143*k*walk+.26*gesture+.316*check+.051*beat+.237*sin(nod*PI));
     if(j&&salute){
        blend(arm.elbow,.558,1.29,.182,salute);
        blend(hand.position,.617+.085*sin(17*welcome),1.684+.038*cos(17*welcome),.421,salute);
      }
      if(browse>.001)blend(hand.position,j?.263:-.077+.043*sin(t*7.4),j?1.298:1.39+.054*sin(t*5.4),j?.587:.536+.032*sin(t*7.4),browse);
     if(!j)blend(hand.position,-.031,1.688,.51,yawn);
     if(n.action==='adjust')blend(hand.position,s*.174,1.205+.083*sin(3.1*t),.383,Math.min(1,activity*3,(3.8-activity)*3));
     blend(arm.elbow,s*.572,1.614,.28,guard);
     blend(hand.position,s*.365,2.362+.013*sin(30*t),.26,guard);
     sleeve(arm.upper,arm.start,arm.elbow);sleeve(arm.lower,hand.position,arm.elbow);
     hand.quaternion.setFromUnitVectors(up,path.normalize());
     hand.rotateY(.109*s+.25*beat);
   }
 }
 const top=new T.Vector3();
 function impact(p,slam){
   const dx=n.x-p.x,dz=n.z-p.z,len=hypot(dx,dz)||.001,strength=slam?.86:p.power;
   const reach=slam?2.45:1.85+strength*.66+(p.strikeAir?.2:0);
   if(len>reach||!slam&&(sin(p.face)*dx+cos(p.face)*dz)/len<.4||p.y+(p.strikeAir?.54:.9)>2.58-.68*guard)return false;
   if(room.cameraDistance(p.x,p.y+.94,p.z,dx/len,0,dz/len,len)<len-.57)return false;
   hits=gap>0?hits+1:1;gap=1.32;
   const heavy=strength>=.68||hits>=3,push=1.62+strength*3.71;
   forceX=dx/len*push;forceZ=dz/len*push;flinch=1;nod=0;irritated=heavy?5.3:2.86;
   if(heavy)n.guard=2.73;
   stunned=max(stunned,heavy?3.16:.78);pause=1.08;target=n.x;
   audio.fx('portoHurt',heavy);fx.event('portoHit',heavy,{x:n.x-dx/len*.45,y:1.1-.37*guard,z:n.z-dz/len*.45,face:n.face},room);
   return true;
 }
 reset();
 function greet(){
   if(stunned||irritated||n.guard)return;
   activity=nod=0;delay=3.1;welcome=1.32;goodMood=2.2;
 }
 return {seller:true,n,greet,model:{root,head,hands,phone,locks},reset,tick,distance,reachable,thanks(){nod=1;goodMood=2.35;irritated=0},finish(){pause=1.704},
   headTop:()=>head.localToWorld(top.set(0,.595,0)),bounce(){flinch=1;irritated=1.56;audio.fx('back')},impact};
}
