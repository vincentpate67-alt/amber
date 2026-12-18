'use strict';
// Porto's articulated toy-scale model. Bake the rigid pieces of each joint
// together once, leaving the face, beard, hat, limbs and props independent.
function PortoModel(T,scene){
 const {sin,cos,PI,abs,max,min}=Math,{clamp,damp,angle}=SnowMotion;
 const group=(parent)=>{const g=new T.Group();parent.add(g);return g};
 const root=group(scene),body=group(root),head=group(body),beard=group(head),tuque=group(head);
 const cube=new T.BoxGeometry(),gem=new T.DodecahedronGeometry(1),petal=new T.IcosahedronGeometry(1);
 const cloth=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
 const c=new T.Color(),v=new T.Vector3(),tr=new T.Object3D();
 const red=0xe52539,scarlet=0xff4051,wine=0xa11b36,cream=0xffecc8,ice=0xfff6e1,lilac=0xd8bfd5,
  ink=0x332139,sole=0x221f34,gold=0xffb629,sky=0x27b8ea,night=0x24243a,skin=0xffad81;
 const batches=new Map();
 function part(parent,geo,tint,x=0,y=0,z=0,w=1,h=1,d=1,rz=0,rx=0,ry=0){
   if(!batches.has(parent))batches.set(parent,{points:[],colors:[]});
   const {points,colors}=batches.get(parent);
   tr.position.set(x,y,z);tr.rotation.set(rx,ry,rz,'YXZ');tr.scale.set(w,h,d);tr.updateMatrix();
   c.set(tint);const pos=geo.attributes.position,ix=geo.index;
   for(let j=0;j<(ix?ix.count:pos.count);j++){
     v.fromBufferAttribute(pos,ix?ix.getX(j):j).applyMatrix4(tr.matrix);
     points.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);
   }
 }
 const box=(g,t,...a)=>part(g,cube,t,...a),puff=(g,t,...a)=>part(g,gem,t,...a);
 // Ring profiles let the cloth taper, lean and fold without a smooth surface.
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
 function coat(g,t,rows,n){const geo=rings(rows,n);part(g,geo,t);geo.dispose()}
 // A folded ribbon with a ridge along its length (moustache, eyebrows of the beard).
 function tuft(g,t,rows){
   const pts=[],ix=[];
   for(const [x,y,z,dx,dy,d] of rows){
     let k=pts.length/3;
     pts.push(x-dx,y-dy,z,x,y,z+d,x+dx,y+dy,z,x,y,z-d);
     if(k)for(let i=0;i<4;i++){const a=k+i,b=k+(i+1)%4;ix.push(a-4,b-4,b,a-4,b,a)}
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(ix);part(g,geo,t);geo.dispose();
 }
 // Torso origin is just above the buckle.
 coat(body,red,[[-.525,.06,.02],[-.50,.696,.493],[-.345,.685,.48],[-.05,.631,.46],[.25,.586,.431],[.476,.481,.352],[.592,.25,.224],[.6,0,0]],14);
 coat(body,cream,[[-.533,.676,.483],[-.512,.737,.524],[-.389,.719,.522],[-.37,.68,.481]],14);
 coat(body,ink,[[-.308,.697,.503],[-.141,.674,.49]],14);
 box(body,cream,0,-.339,.493,.122,.347,.045);
 box(body,gold,0,-.226,.518,.322,.232,.063);
 box(body,0xffdb66,-.018,-.144,.553,.286,.034,.014);
 box(body,0x542a37,0,-.225,.554,.191,.11,.015);
 box(body,gold,.086,-.224,.569,.079,.023,.013);
 for(const s of [-1,1]){
   puff(body,wine,s*.493,-.035,.279,.133,.154,.052,-.15*s,0,.53*s);
   box(body,scarlet,s*.49,.057,.301,.218,.048,.067,s*.24,0,.54*s);
   puff(body,cream,s*.338,.483,.133,.274,.14,.338,.24*s);
 }
 // Artwork on a 240 x 88 nearest-sampled UV atlas. Expressions are redrawn
 // on change only. Pixel widths vary with the cheek curvature.
 const sheet=document.createElement('canvas');sheet.width=240;sheet.height=88;
 const a=sheet.getContext('2d'),texture=new T.CanvasTexture(sheet);
 texture.colorSpace=T.SRGBColorSpace;texture.magFilter=texture.minFilter=T.NearestFilter;texture.generateMipmaps=false;
 const portrait=new T.MeshLambertMaterial({map:texture,emissiveMap:texture,emissive:0xffe6d8,emissiveIntensity:.31});
 const face=new T.Mesh(rings([[-.526,.02,.02],[-.448,.354,.322],[-.32,.522,.433],[-.16,.592,.519],[.05,.59,.532],[.276,.545,.476],[.433,.386,.34],[.525,.126,.107],[.533,.01,.01]],20),portrait);head.add(face);
 const px=(x,y,w,h,t)=>{a.fillStyle=t;a.fillRect(Math.round(x),Math.round(y),w,h)};
 let prevFace='';
 function draw(emotion,blink,glance){
   const key=emotion+blink+glance;if(prevFace===key)return;prevFace=key;
   px(0,0,240,88,'#ffb48b');
   const shut=emotion==='hurt'||emotion==='sneeze',smile=emotion==='happy'||emotion==='laugh',mad=emotion==='mad',wow=emotion==='wow';
   const black='#3a2231',brown='#763930',lens='#352639';
   for(let j=0;j<2;j++){
     a.save();a.translate(120,0);a.scale(j?1:-1,1);
     for(let i=0;i<18;i++){
       px(23+i,51+Math.floor(abs(9-i)*.4),1,7,'#ff9880');
       for(let k=0;k<4;k++)px(23+i,51+(k*2)+(i%2),1,1,'#ffad85');
     }
     px(24,52,3,4,'#ed7465');px(29,52,3,3,'#f77d6b');
     // Asymmetric, expressive brows and deliberately low, rectangular spectacles.
     for(let i=0;i<16;i++){
       const bow=mad||shut?3-i*.41:wow?-5+abs(i-8)*.32:-1+abs(i-8)*.23+(j?-3:0);
       px(7+i,31+bow,1,i<2||i>13?2:3,brown);
     }
     if(shut||blink||smile){
       for(let i=0;i<15;i++){
         let y=shut?40+(.43*abs(i-1)):smile?38+abs(i-7)*.4:42-.012*(i-7)**2;
         px(i+7,y,1,2,black);
         if(shut)px(i+7,41-abs(i-1)*.36,1,2,black);
       }
     }else{
       for(let i=0;i<16;i++){
         const y=wow?34+abs(i-7)*.36:mad?41-i*.25:38.5-i*.1;
         px(7+i,y,1,max(1,Math.round(45-y-abs(i-7)*.19)),'#fff5df');
       }
       let pupil=14+(j?1:-1)*glance;
       px(pupil-2,wow?36:39,5,wow?7:5,black);px(pupil-1,wow?36:39,1,1,'#ffdfa9');
       for(let i=0;i<17;i++)px(i+6,wow?33+abs(i-7)*.35:mad?40-i*.27:37.5-i*.1,1,2,black);
     }
     px(0,45,5,2,lens);px(5,44,21,2,lens);px(4,45,2,6,lens);px(5,50,2,2,lens);
     px(7,51,17,2,lens);px(24,50,3,2,lens);px(26,44,2,7,lens);px(28,44,4,2,lens);
     for(let i=0;i<16;i++)px(32+i,43-Math.floor(i*.25),1,3,lens);
     px(8,46,4,1,'#ffe8c9');px(8,47,2,1,'#ffd7bc');
     a.restore();
   }
   texture.needsUpdate=true;
 }
 draw('rest',false,0);
 puff(head,0xff7a69,0,-.079,.54,.129,.116,.127);
 puff(head,0xffaf87,-.032,-.031,.631,.057,.039,.028);
 for(const s of [-1,1]){
   puff(head,skin,s*.557,-.086,.026,.13,.166,.101);
   const disk=new T.CylinderGeometry(1,1,1,10);
   for(const [x,h,r,t] of [[.556,.174,.26,night],[.641,.093,.239,sky],[.715,.091,.207,ink],[.761,.024,.148,0x493348]]){
     part(head,disk,t,x*s,-.013,.028,r,h,r,PI/2);
   }
   disk.dispose();
   box(head,night,.546*s,.204,.014,.1,.326,.168,.247*s);
   box(head,sky,.584*s,.19,.076,.044,.296,.091,.247*s);
   box(head,0x92e4ff,.64*s,.094,.224,.031,.083,.02,0,-.3);
 }
 box(head,night,.712,.291,.016,.047,.386,.068,.13);
 puff(head,0xffb750,.686,.479,.016,.037,.037,.031);
 // A broad white beard with angular locks, a separate talking mouth and two curled tips.
 puff(beard,lilac,0,-.41,.331,.612,.405,.286);
 puff(beard,ice,0,-.425,.378,.595,.365,.255);
 for(const s of [-1,1]){
   tuft(beard,cream,[[.419*s,-.161,.282,.088,0,.064],[.493*s,-.279,.322,.156,.057*s,.106],[.66*s,-.451,.387,0,0,0]]);
   tuft(beard,0xffe6cd,[[.418*s,-.269,.346,.12,0,.083],[.476*s,-.446,.387,.142,.06*s,.108],[.55*s,-.685,.456,0,0,0]]);
   tuft(beard,ice,[[.271*s,-.303,.449,.109,0,.118],[.331*s,-.54,.488,.177,.019*s,.145],[.406*s,-.784,.527,0,0,0]]);
   tuft(beard,s===1?ice:cream,[[.122*s,-.32,.522,.117,0,.053],[.146*s,-.598,.509,.192,.018*s,.159],[(s>0?.113:.156)*s,s>0?-.929:-.87,.546,0,0,0]]);
 }
 const mouth=group(head);
 puff(mouth,0x481e30,0,0,0,.122,.071,.032);puff(mouth,0xf16a68,0,-.032,.024,.067,.024,.014);
 mouth.position.set(0,-.281,.624);
 const whiskers=group(head);
 for(const s of [-1,1])tuft(whiskers,ice,[[.013*s,-.17,.616,.012,.048,.046],[.139*s,-.192,.617,-.027*s,.083,.084],[.31*s,-.245,.561,0,.064,.073],[.449*s,-.218,.497,.015*s,.046,.039],[.494*s,-.164,.454,0,0,0]]);
 coat(head,cream,[[.298,.565,.49,0,0,.043],[.334,.606,.535,0,0,.043],[.493,.568,.491,0,0,.049],[.514,.502,.45,0,0,.047]],16);
 coat(head,red,[[.463,.544,.481,0,0,.053],[.602,.477,.424,-.072,-.013,.065],[.704,.316,.311,-.185,-.053,.045],[.836,.068,.071,-.297,-.04,.012],[.844,0,0,-.302,-.04]],12);
 tuque.position.set(-.303,.795,-.038);
 tuft(tuque,red,[[.07,-.023,.008,.063,.051,.035],[-.252,-.182,.016,.143,-.126,.20],[-.483,-.403,.054,.124,-.054,.129],[-.626,-.795,.115,.035,.01,.049]]);
 const bob=group(tuque);bob.position.set(-.628,-.797,.119);
 puff(bob,cream,0,0,0,.148,.156,.143);
 const boots=[],legs=[],upper=[],fore=[],hands=[];
 for(let i=0;i<2;i++){
   const s=i?1:-1,boot=group(root),leg=group(root),up=group(body),arm=group(body),hand=group(body);
   boots.push(boot);legs.push(leg);upper.push(up);fore.push(arm);hands.push(hand);
   puff(boot,ink,0,.156,.072,.237,.152,.306);
   box(boot,sole,0,.059,.071,.395,.101,.487);
   box(boot,0x51354a,0,.112,.29,.357,.066,.037);
   puff(boot,0x42263b,0,.244,-.022,.214,.181,.207);
   coat(boot,ink,[[.245,.197,.191],[.32,.227,.221],[.35,.2,.208]],9);
   puff(leg,wine,0,.5,0,.219,.76,.214);
   puff(up,red,0,.5,0,.177,.809,.173);
   puff(arm,red,0,.48,0,.164,.776,.156);
   coat(arm,cream,[[.59,.155,.161],[.62,.196,.181],[.97,.198,.192],[1.045,.159,.152]],10);
   puff(hand,0xcf1c38,0,0,0,.154,.181,.147);
   puff(hand,red,-s*.104,.027,.059,.083,.094,.087);
   box(hand,scarlet,.039*s,.062,.123,.052,.045,.011);
 }
 const mobile=group(hands[1]);
 box(mobile,night,0,0,0,.237,.398,.048);
 box(mobile,0x227fa2,0,0,.019,.221,.374,.043);
 box(mobile,0x57d6ff,0,0,-.027,.192,.32,.01);
 box(mobile,night,.067,.132,.047,.061,.071,.013);
 box(mobile,sky,.066,.14,.055,.026,.024,.011);
 for(let i=0;i<3;i++)box(mobile,0xffe585,0,.012,.046,.033,.128,.01,i*PI/3);
 mobile.position.set(-.069,.112,-.015);mobile.rotation.x=-.26;
 const shadow=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({transparent:true,opacity:.36,color:0x403551,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 shadow.rotation.x=-PI/2;root.add(shadow);
 for(const [parent,{points,colors}] of batches){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
   parent.add(new T.Mesh(geo,cloth));
 }
 batches.clear();
 const axis=new T.Vector3(0,1,0),A=new T.Vector3(),B=new T.Vector3(),E=new T.Vector3();
 function joint(g,a,b){
   g.position.copy(a);v.subVectors(b,a);g.scale.y=max(.001,v.length());
   g.quaternion.setFromUnitVectors(axis,v.normalize());
 }
 let look=0,tilt=0,peek=0,flap=0,drag=0,oldFace=0,blinkIn=1.36;
 const weights={};
 function animate(n,t,dt){
   const blend=(key,value,speed=11)=>weights[key]=damp(weights[key]||0,+value,speed,dt);
   const squash=n.spring>0?sin((1-n.spring/.53)*PI*2.08)*n.spring/.53:0;
   const idle=n.action,sit=n.sitting,step=n.stride,run=blend('walk',n.motion,13),s=sin(step),bobY=(1-abs(cos(step)))*run*.07,
     breathing=sin(t*3.47),wince=n.flinch,hurt=blend('hold',n.guard>0,14),stoop=blend('stoop',n.guard>.08,9),
     call=blend('phone',idle==='phone',7),wave=blend('wave',idle==='wave'||idle==='greet'||idle==='bye',9),
     rub=blend('rub',idle==='rub'),fix=blend('fix',idle==='hat'),annoyed=blend('mad',idle==='angry'||idle==='storm'),
     sneeze=blend('sneeze',idle==='sneeze'&&n.age>.57&&n.age<.95,21),
     wow=blend('wow',idle==='startle'),talk=blend('speech',n.speaking,13),jaw=blend('mouth',n.syllable,29),
     shrug=blend('shrug',idle==='explain'||idle==='joke'),nod=sin(t*11.4)*talk,bobHand=sin(t*14)*.5+.5;
   blinkIn-=dt;if(blinkIn<-.125)blinkIn=1.81+Math.random()*3.32;
   const faceType=hurt>.24||wince>.3?'hurt':sneeze>.23?'sneeze':annoyed>.3?'mad':wow>.3?'wow':idle==='joke'&&jaw>.38?'laugh':wave>.31&&sin(t*4.66)>.04?'happy':'rest';
   look=damp(look,clamp(n.look,-.91,.91),8,dt);
   tilt=damp(tilt,n.pitch,8,dt);peek=damp(peek,n.turn,12,dt);
   draw(faceType,blinkIn<0,Math.round(-look*2+sin(t*.91)*.75));
   root.position.set(n.x,n.y,n.z);root.rotation.y=n.face;
   const dip=.21*squash+.163*sit+.444*stoop+.126*sneeze+.084*wince;
   body.position.set(.047*s*run+.022*nod+.012*hurt*sin(t*34),1.046+breathing*.014+bobY-dip+wow*.088,
      -.084*sit+.172*stoop-.036*wince);
   body.rotation.set(.053*run+.254*stoop-.195*wince+.29*sneeze-.077*sit+.04*call,
      -.102*s*run-.106*shrug+.12*annoyed*sin(t*5),-.048*s*run-.13*n.hitSide*wince-.085*wave+.08*wow);
   body.scale.set(1+.053*stoop+.11*squash,1-.142*stoop-.12*squash,1+.06*stoop+.11*squash);
   head.position.set(0,.889+.013*breathing-.025*sneeze,.018+.08*stoop);
   head.rotation.set(tilt+.028*sin(2.5*t)+.042*nod+.29*call+.164*stoop+.225*sneeze-.151*wince-.093*annoyed-.094*wow,
       look+.062*sin(t*1.7)+.042*nod+.126*call+.15*annoyed,
       .039*sin(2.24*t)+.096*wave-.1*annoyed-.1*fix+peek*.046+.122*n.hitSide*wince);
   const speed=clamp(angle(n.face-oldFace)/max(dt,.004),-5,5);oldFace=n.face;
   drag=damp(drag,speed*.031+.074*s*run+.17*sneeze-.149*wince,9,dt);
   tuque.rotation.z=.049*sin(t*3.3)+drag+.175*squash;tuque.rotation.x=-.14*s*run+.128*sneeze;
   bob.position.y=-.796+.023*sin(t*4.54)+.061*run*sin(2*step-.65)-.048*wince;
   flap=damp(flap,.045*sin(t*2.9)+.09*run*sin(2*step-.9)+.12*wince+.176*sneeze+.056*jaw,14,dt);
   beard.rotation.x=-.064*stoop-.04*call+flap;beard.rotation.z=-.42*drag;
   beard.position.y=-.019*jaw;whiskers.position.y=.02*jaw+.008*sin(3.47*t);whiskers.rotation.z=.032*nod;
   mouth.scale.set(1-.42*wow,.38+.77*jaw+.72*wow+.68*wince,.96);mouth.position.y=-.276-.013*jaw;
   shadow.scale.set(.699+.117*stoop,.476+.15*stoop,1);
   shadow.position.y=.046-n.seatRise;
   mobile.visible=call>.08;mobile.scale.setScalar(clamp(call*1.5,0,1));
   for(let j=0;j<2;j++){
     const side=j?1:-1,stride=side*s,toe=boots[j],hand=hands[j],up=upper[j],arm=fore[j];
     const lift=max(0,side*cos(step))*run;
     const bx=side*(.291+.169*stoop+.05*sit),bz=.323*stride*run+.48*sit+.31*stoop+.031*wince;
     const groundOffset=SnowMotion.ground(n.x+bx*cos(n.face)+bz*sin(n.face),n.z-bx*sin(n.face)+bz*cos(n.face))-SnowMotion.ground(n.x,n.z);
     toe.position.set(bx,groundOffset*(1-sit)+.184*lift+.146*sit+sit*.061*sin(3.9*t+side)+.078*wow,bz);
     toe.rotation.set(stride*run*.285-.346*sit,.115*side,.02*stride);
     A.set(toe.position.x,toe.position.y+.274,bz-.05);B.set(side*.257,body.position.y-.184,.036*stoop);
     joint(legs[j],A,B);
     let x=side*(.733+.039*breathing),y=-.439+.085*stride*run,z=.099-.37*stride*run;
     const move=(w,X,Y,Z)=>{x+=(X-x)*w;y+=(Y-y)*w;z+=(Z-z)*w};
     move(sit,side*.431,-.211,.507);
     move(rub,side*.122,-.07+.064*side*sin(t*19),.716+.046*side*cos(t*19));
     move(call,j?.314:.081,j?.111:.146+.077*sin(t*7.5),j?.988:.91+.055*sin(t*12));
     if(j){move(wave,.886+.174*sin(t*13),.715+.05*cos(t*13),.423);move(fix,.536,1.278+.058*sin(t*11),.227)}
     move(shrug,side*(.885+.062*nod),.137+.123*side*sin(t*6.6),.506);
     move(annoyed,side*.706,-.173+.038*nod,.294);
     move(sneeze,side*.22,.245,.744);
     move(wow,side*.9,.407,.28);
     move(wince,side*.71,.17+.04*side,.481);
     if(hurt>.001){
       // Palms follow the hat through the crouch, including the shiver and head tilt.
       v.set(side*.435,.458,.422).applyQuaternion(head.quaternion).add(head.position);
       move(hurt,v.x,v.y,v.z);
     }
     hand.position.set(x,y,z);
     hand.rotation.set(-.285+.03*bobHand*call+.54*wave*(j?1:0)+.16*call+.38*hurt,-.16*side*(1-call)-.24*call,
       side*(.065+.151*stride*run-.26*hurt)+.32*sin(t*13)*wave*(j?1:0));
     A.set(side*.47,.344,.008);B.copy(hand.position);
     E.lerpVectors(A,B,.52);E.x+=side*(.113+.24*hurt+.04*call);E.y-=.136+.17*call+.198*hurt+.136*shrug;
     E.z-=.109-.314*hurt-.105*wave;
     joint(up,A,E);v.subVectors(E,B).normalize();B.addScaledVector(v,.089);
     joint(arm,E,B);
   }
 }
 root.visible=false;
 return {root,head,animate};
}
