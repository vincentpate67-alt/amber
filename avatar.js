'use strict';
const SnowBaby=(T,scene,camera,wardrobe)=>{
 const {sin,cos,abs,min,max,PI,exp,floor}=Math,{clamp,damp,angle}=SnowMotion;
 const group=(parent)=>{const a=new T.Group();parent.add(a);return a};
 const root=group(scene),body=group(root),head=group(body),feet=[group(body),group(body)],hands=[group(body),group(body)];
 const eyeHands=group(camera),fpsHands=[group(eyeHands),group(eyeHands)];
 const feetView=group(scene),eyeFeet=[group(feetView),group(feetView)];
 const box=new T.BoxGeometry(),blob=new T.DodecahedronGeometry(1),joint=new T.IcosahedronGeometry(1,1);
 const mats=new Map(),peach=0xffb48a,cream=0xffebce,milk=0xfff6df,red=0xe5223b,deep=0xaa1933,ink=0x332333;
 function mesh(parent,g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,roll=0,pitch=0){
  if(typeof c==='number'){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));c=mats.get(c)}
  const m=new T.Mesh(g,c);parent.add(m);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(pitch,0,roll);return m;
 }
 // Elliptical sections with a seam behind the head; UVs follow the whole turn.
 function lathe(profile,sides,material,parent,offset=0){
  const pos=[],uv=[],ix=[];
  for(let j=0;j<profile.length;j++){
    const [y,rx,rz,skew=0,dz=0]=profile[j];
    for(let i=0;i<=sides;i++){
     const a=i/sides*PI*2-PI;
     pos.push(rx*sin(a),y+skew*sin(a),rz*cos(a)+dz);
     uv.push(i/sides,(profile[j][0]-profile[0][0])/(profile[profile.length-1][0]-profile[0][0]));
     if(i<sides&&j){let n=j*(sides+1)+i;ix.push(n-sides-1,n-sides,n,n-sides,n+1,n)}
    }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  let n=g.getAttribute('normal');
  for(let j=0;j<profile.length;j++){
    let i=j*(sides+1),v=new T.Vector3().fromBufferAttribute(n,i).add(new T.Vector3().fromBufferAttribute(n,i+sides)).normalize();
    n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i+sides,v.x,v.y,v.z);
  }
  return mesh(parent,g,material,0,offset);
 }
 const skin=document.createElement('canvas');skin.width=192;skin.height=72;
 const a=skin.getContext('2d');a.imageSmoothingEnabled=false;
 const map=new T.CanvasTexture(skin);map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false;
 const skinMat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xfff0de,emissiveIntensity:.31});
 const face=lathe([[-.487,.01,.01],[-.464,.251,.241],[-.389,.414,.366],[-.25,.515,.447],[-.06,.563,.487],[.134,.544,.475],[.313,.454,.411],[.454,.294,.273],[.51,.125,.129],[.527,.001,.001]],16,skinMat,head);
 const mark=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)};
 const pen='#3d2233';
 let last='';
 function drawFace(state){
  if(last===state)return;last=state;
  mark(0,0,192,72,'#ffb88d');
  for(let yy=0;yy<72;yy++)for(let xx=0;xx<192;xx++){
    const edge=abs(xx-96);
    if((xx+yy)%2===0&&((edge>25&&edge<33&&yy>37&&yy<56)||(edge>52&&yy>51&&yy<60)||yy>64))mark(xx,yy,1,1,'#ed9f81');
    if((xx+yy)%2===0&&(xx-107)**2/115+(yy-13)**2/21<1)mark(xx,yy,1,1,'#ffc99c');
  }
  for(const s of [-1,1]){
   const X=96+s*13;
   a.save();a.translate(X,0);a.scale(s,1);
   const sleepy=state==='smug'||state==='bored'||state==='sit';
   let gaze=state==='look'?3:state==='wall'?-2:0;
   for(let j=0;j<3;j++){mark(1+j*3,50,2,2,'#df7066');mark(2+j*3,48,2,2,'#df7066')}
   for(let j=0;j<6;j++) mark(j-3, (sleepy?29:26)+floor(j/4)+(state==='mad'?2-floor(j/2):state==='defeat'?floor(j/2):0),2,2,'#9b5447');
   if(state==='blink'||state==='sleep'||state==='yawn'||state==='joy'||((state==='hit'||state==='wink')&&s===1)){
     const up=state==='joy'||state==='hit'||state==='wink';
     for(let x=-7;x<7;x++)mark(x,42+(up?-1:1)*floor((49-x*x)/17),2,2,pen);
   }else{
     for(let x=-9;x<=9;x++){
       const arc=sqrtSafe(1-(x/9.6)**2);
       let top=sleepy?37-floor(x*.155):state==='mad'||state==='hit'?36-floor(x*.41):floor(39-8.75*arc);
       let bottom=floor(39+8.2*arc);
       if(state==='jump'||state==='fall')top-=2;
       if(top>bottom-1)top=bottom-1;
       mark(x,top,1,bottom-top+1,pen);
       if(abs(x)<9){
         mark(x,top+2,1,max(0,bottom-top-3),'#fff9ee');
         let f=x-gaze*s+.8;
         if(abs(f)<6.8){
          const h=min(bottom-1,39+floor(7*sqrtSafe(1-(f/7)**2)));
          const k=top+2;
          for(let yy=k;yy<h;yy++)mark(x,yy,1,1,yy<37?'#2f478a':yy<41?'#447bd9':yy<44?'#65b9f4':'#9adeff');
         }
       }
       mark(x,top-1,1,3,pen);
     }
     if(!sleepy){mark(-3+gaze*s,33,3,3,'#fffefa');mark(1+gaze*s,41,2,1,'#bcf0ff')}
     else mark(-2,40,4,1,'#efffff');
     mark(9,sleepy?34:35,2,2,pen);
     if(state==='defeat'){
       mark(3,44,4,3,'#9bdefb');mark(4,45,2,1,'#f3ffff');
       mark(-2,35,3,3,'#fffefe');mark(2,39,2,2,'#c8f6ff');
     }
   }
   a.restore();
  }
  if(state==='chat'){
    mark(91,52,10,3,pen);mark(93,55,6,3,pen);mark(94,56,4,1,'#ff8380');
  }else if(state==='yawn'||state==='fall'||state==='jump'){
    mark(94,53,5,6,pen);mark(95,58,3,1,'#da6867');
  }else if(state==='joy'){
    mark(91,52,10,3,pen);mark(92,55,8,2,pen);mark(93,56,6,2,'#f77b76');
  }else if(state==='mad'||state==='hit'){mark(93,54,6,2,pen);mark(92,55,2,2,pen)}
  else if(state==='sleep'){mark(95,54,3,2,pen)}
  else if(state==='defeat'){mark(92,56,2,2,pen);mark(94,55,5,2,pen);mark(99,56,2,2,pen)}
  else {mark(90,53,2,2,pen);mark(91,55,4,1,pen);mark(94,54,3,1,pen);mark(96,53,2,1,pen);mark(97,54,4,1,pen);mark(100,53,2,1,pen)}
  map.needsUpdate=true;
 }
 function sqrtSafe(v){return Math.sqrt(max(0,v))}
 drawFace('smug');
 for(let s of [-1,1]){
   mesh(head,blob,peach,.542*s,-.141,-.002,.116,.13,.099);
   mesh(head,blob,0xe68c77,.57*s,-.14,.067,.046,.062,.025);
 }
 const blanket=new T.MeshLambertMaterial({color:cream,map:AmberHiver.knit(T,48,false),flatShading:true});
 const binding=AmberHiver.knit(T,18,true);
 const cocoon=group(body);
 lathe([[0,0,0],[.03,.22,.21],[.13,.345,.313],[.32,.405,.36],[.54,.401,.351],[.76,.303,.276],[.81,.18,.19],[.82,0,0]],12,blanket,cocoon);
 lathe([[.29,.418,.371,.181],[.33,.435,.387,.18],[.5,.436,.389,.166],[.59,.383,.333,.13]],12,new T.MeshLambertMaterial({color:0xfff2d9,map:binding,flatShading:true,side:T.DoubleSide}),cocoon);
 lathe([[.6,.38,.35,-.087],[.67,.41,.359,-.064],[.754,.37,.31,-.06],[.77,.27,.25,-.052]],12,new T.MeshLambertMaterial({color:0xffe6c6,map:binding,flatShading:true,side:T.DoubleSide}),cocoon);
 for(let s of [-1,1]){
   let patch=group(cocoon);patch.position.set(s*.23,.57,.316*s);patch.rotation.y=s===1?.59:PI+.59;
   for(let k=0;k<4;k++)mesh(patch,box,0xb52a43,0,0,.002,.023,.129,.015,k*PI/4);
   mesh(patch,box,0xffcb71,0,0,.015,.029,.03,.01);
 }
 function shoe(parent,s){
   mesh(parent,box,deep,0,.025,.02,.27,.069,.425);
   mesh(parent,box,0xfff2d8,0,.069,.019,.296,.073,.449);
   mesh(parent,box,red,0,.157,.021,.291,.124,.425);
   mesh(parent,box,red,0,.24,-.084,.275,.154,.231);
   mesh(parent,box,deep,0,.292,-.073,.28,.041,.242);
   mesh(parent,box,0xfffbec,0,.217,.132,.197,.038,.143,0,.21);
   for(let k=0;k<2;k++)mesh(parent,box,milk,0,.233+k*.03,.082-k*.055,.184,.023,.031,0,.3);
   for(let i of [-1,1]){
     mesh(parent,box,milk,i*.147,.165,-.026,.009,.101,.267);
     let sign=group(parent);sign.position.set(i*.156,.166,-.044);
     mesh(sign,box,ink,0,0,.005,.009,.031,.192,0,.256);
     mesh(sign,box,ink,0,-.006,.099,.009,.033,.059,0,-.64);
   }
   mesh(parent,box,0xffe7d2,0,.201,-.201,.164,.043,.018);
 }
 const cuffs=[];
 function glove(parent,s){
  mesh(parent,blob,peach,0,0,0,.119,.122,.132);
  const thumb=mesh(parent,blob,peach,-s*.079,.021,.069,.071,.071,.079);
  const cuff=mesh(parent,blob,cream,-s*.036,.071,-.06,.123,.082,.113);
  cuffs.push(cuff);return {thumb,cuff};
 }
 for(let j=0;j<2;j++){shoe(feet[j],j?1:-1);shoe(eyeFeet[j],j?1:-1);glove(hands[j],j?1:-1)}
 const leftGlove=glove(fpsHands[0],-1);glove(fpsHands[1],1);
 let handset=null,handMix=0,handTap=0;
 const circle=new T.CircleGeometry(1,20);
 const shade=new T.Mesh(circle,new T.MeshBasicMaterial({color:0x41305c,depthWrite:false,transparent:true,opacity:.37,polygonOffset:true,polygonOffsetFactor:-2}));
 shade.rotation.order='YXZ';scene.add(shade);
 const zeds=[];
 for(let j=0;j<3;j++){
   const panel=document.createElement('canvas');panel.width=panel.height=16;
   const c=panel.getContext('2d');c.font='bold 14px monospace';c.textAlign='center';c.fillStyle='#534170';c.fillText('Z',8,13);
   const t=new T.CanvasTexture(panel);t.magFilter=T.NearestFilter;t.colorSpace=T.SRGBColorSpace;
   const zz=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false}));scene.add(zz);zeds.push(zz);
 }
 // Le flocon rejoint la vraie paume, y compris si Amber est tournée sur une pente.
 const crystalTexture=AmberHiver.sheet(T,21,21,rect=>{
   for(const [d,c] of [[1,'#7896d8'],[0,'#e5ffff']]){
     const dot=(x,y)=>rect(10+x-d,10+y-d,1+2*d,1+2*d,c);
     for(let i=-8;i<=8;i++){
       dot(i,0);dot(0,i);
       if(Math.abs(i)<6){dot(i,i);dot(i,-i)}
       if(Math.abs(i)>=4&&Math.abs(i)<=6)for(let s of [-1,1]){
         dot(i,s*(Math.abs(i)-3));dot(s*(Math.abs(i)-3),i);
       }
     }
   }
   rect(9,9,3,3,'#ffed93');
 });
 const palmIce=new T.Sprite(new T.SpriteMaterial({map:crystalTexture,transparent:true,depthWrite:false,alphaTest:.1}));
 palmIce.visible=false;body.add(palmIce);
 const glitter=[];
 for(let i=0;i<6;i++)glitter.push(mesh(body,box,i%2?0xa9d9ff:0xffefb7));
 function caught(p,t,enabled){
   const u=p.idle-4.39;
   const active=enabled&&u>0&&u<2.17;
   palmIce.visible=active;
   const pop=active?clamp((u-1.602)/.51,0,1):0;
   for(const g of glitter)g.visible=pop>0&&pop<1;
   if(!active)return;
   const drift=1-ease(u/1.26),hand=hands[1].position;
   const size=.239*ease(u/.28)*(1-ease((u-1.57)/.36))*(1+.28*pop);
   palmIce.scale.set(size,size,1);
   palmIce.position.set(hand.x+.035+drift*(.166+.148*sin(u*6)),hand.y+.222+drift*1.065+pop*.127,hand.z+.079);
   palmIce.material.rotation=u*1.71+pop*1.42;
   if(pop>0&&pop<1)glitter.forEach((g,i)=>{
     const a=i*PI/3+pop*.47,r=.086+.239*pop;
     g.position.set(hand.x+.03+r*cos(a),hand.y+.23+.115*pop+r*sin(a),hand.z+.123+.092*sin(i*3));
     g.rotation.z=a+pop*2.7;
     g.scale.setScalar(.039*sin(pop*PI));
   });
 }
 let speakingHands=0,byeHand=0,teasing=0;
 let nod=0,lean=0,headYaw=0,stretch=0,prevLook=PI,sliding=0;
 const kickFoot=group(camera);shoe(kickFoot,1);
 AmberAtelier.rigid(cocoon,true);
 AmberAtelier.rigid(head);
 const fit=wardrobe.bind(head,cocoon,[...feet,...eyeFeet,kickFoot],cuffs);
 const soleShadow=feet.map(()=>{
   const m=new T.Mesh(circle,new T.MeshBasicMaterial({color:0x381c33,transparent:true,opacity:.27,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
   m.rotation.x=-PI/2;scene.add(m);return m;
 });
 const normalUp=new T.Vector3(0,0,1),shadowNormal=new T.Vector3(),adjustHand=new T.Vector3();
 const atFoot=new T.Vector3(),counterTurn=new T.Quaternion(),footAngle=new T.Euler();
 function carpet(p,x,z){
   if(!p.indoor||p.object)return 0;
   if(z>-7.32&&z<12.36&&abs(x)<1.61)return .058;
   if(abs(z+8.62)<1.19&&min(abs(x-3.844),abs(x-7.286))<1.262)return .069;
   return 0;
 }
 const sideOfCharge=p=>p.attackHold>0?p.preparedCombo%2:p.comboTime?(p.combo+1)%2:0;
 // The rack carousel never moves the physical player. A try-on pose is sampled
 // in the avatar's own space after the drape closes, with both soles solved below.
 const show={hand:[new T.Vector3(),new T.Vector3()],foot:[new T.Vector3(),new T.Vector3()],angle:[0,0]};
 function fittingPose(p){
   const u=p.tryPhase||0,w=p.inspect||0,beat=sin(PI*u*2),pair=sin(PI*u*4);
   const L=show.hand[0],R=show.hand[1],A=show.foot[0],B=show.foot[1];
   const pulse=(from,to)=>sin(PI*clamp((u-from)/(to-from),0,1))**2;
   let yaw=0,roll=0,pitch=0,twist=0,lift=0,lean=0,spin=0,expression='talk';
   L.set(0,0,0);R.set(0,0,0);A.set(0,0,0);B.set(0,0,0);show.angle.fill(0);
   if(w>0){
     switch(p.tryCat+p.tryPose){
       case 'V0': // Touch the right temple and wink.
         yaw=-.235;roll=.182;pitch=-.042;lean=-.049;
         R.set(.093,.695+.041*pair,.186);L.set(.044,-.035,.112);
         if(u>.39&&u<.68)expression='wink';break;
       case 'V1': // Compare the two profiles in the mirror.
         yaw=.601*beat;twist=.26*beat;roll=-.067*pair;
         L.set(.081,.099+.09*beat,.067);R.set(.081,.099-.09*beat,.067);
         expression=u<.52?'look':'smug';break;
       case 'V2': // Hand under the chin, then a short nod of approval.
         pitch=-.119+.261*pulse(.47,.72);yaw=.28;roll=-.151;
         L.set(.352,.283,.469);R.set(-.043,.089,.133);twist=.13;
         expression=u<.56?'smug':'joy';break;
       case 'V3': // Frame the cheeks with both hands.
         pitch=.06;roll=.134*beat;lift=.047*pulse(.28,.62);
         L.set(.063,.469+.048*pair,.297);R.set(.063,.469-.048*pair,.297);
         expression='joy';break;
       case 'C0': // Spread the arms to show off both cuffs.
         pitch=.196;twist=.329*beat;yaw=-.21*beat;lean=.094*beat;
         L.set(-.171,.181+.053*beat,.118);R.set(.171,.181-.053*beat,.118);
         expression='joy';break;
       case 'C1': // Smooth each fold, following the hands with the eyes.
         pitch=.45;roll=.059*beat;yaw=-.257*beat;
         L.set(.219,-.151*pulse(.16,.56),.281);R.set(-.219,-.151*pulse(.42,.85),.281);
         expression=u>.605?'smug':'talk';break;
       case 'C2':{ // One full turn on the left shoe, starting and ending at rest.
         const t=clamp((u-.099)/.79,0,1);
         spin=2*PI*t*t*(3-2*t);
         yaw=.408*beat;roll=-.117;lean=.084;lift=.021;
         L.set(-.12,.205,.048);R.set(.13,.236,-.05);
         B.set(.058,.096,-.131);show.angle[1]=.211;
         expression='joy';break}
       case 'C3': // Hug the blanket, a small squeeze and release.
         pitch=.29;roll=.144;lift=-.048*pulse(.228,.827);lean=.056;
         L.set(.363,.041,.378);R.set(-.343,-.033,.389);
         expression=u>.27?'joy':'talk';break;
       case 'P0': // Show the sole.
         pitch=.523;yaw=.202;lean=.122;twist=-.138;
         B.set(.059,.186,.257);show.angle[1]=-.412;
         L.set(-.121,.158,-.013);R.set(.073,-.032,.137);break;
       case 'P1':{ // Two steps. Keep the opposite foot planted.
         const left=pulse(.095,.484),right=pulse(.482,.876);
         A.set(0,.134*left,.129*left);B.set(0,.152*right,.162*right);
         pitch=.482;yaw=.183*(right-left);lean=.104*(right-left);lift=.027*(left+right);
         L.set(-.042,.112*right,.197*right);R.set(.042,.129*left,.171*left);
         expression=u>.701?'joy':'talk';break}
       case 'P2': // A little heel-out pose, glancing back at the mirror.
         pitch=.461*(1-pulse(.429,.9));yaw=-.292;twist=.239;lean=-.071;
         A.set(-.125,.067,.117);show.angle[0]=-.207;
         L.set(.044,.075,.116);R.set(.111,.217,.077);
         expression=u>.5?'wink':'look';break;
       case 'P3':{ // Tap the toe twice in time with a pair of nods.
         const tap=pulse(.115,.494)+pulse(.494,.851);
         pitch=.515-.117*tap;lean=.076;roll=.069;
         B.set(.026,.076*tap,.177);show.angle[1]=-.274*tap;
         L.set(-.081,.113+.067*tap,.029);R.set(.025,.034,.178);
         expression=u>.641?'joy':'talk';break}
     }
   }
   for(let j=0;j<2;j++){show.hand[j].multiplyScalar(w);show.foot[j].multiplyScalar(w);show.angle[j]*=w}
   show.yaw=yaw*w;show.roll=roll*w;show.pitch=pitch*w;show.twist=twist*w;
   show.lift=lift*w;show.lean=lean*w;show.spin=spin;show.expression=w>.36?expression:'talk';
   return show;
 }
 function animate(p,t,dt,fp,look,intro,visible){
   root.visible=visible&&!fp;eyeHands.visible=fp&&!intro&&!p.cleanLens;shade.visible=true;
   handset=null;fpsHands[1].visible=true;
   // Les chaussures de la vue subjective sont prévues pour la marche.
   feetView.visible=fp&&!intro&&!p.cleanLens&&!p.chair&&camera.rotation.x<-.5;
   feetView.position.set(p.x,p.y,p.z);feetView.rotation.y=look;
   const speed=p.speed,run=p.walk,air=!p.grounded,clock=p.clock,phase=p.stride,
     low=p.low,sit=p.sit,slide=sliding=damp(sliding,p.slide?1:0,24,dt),smash=p.smash?1:0,wall=p.wallSlide?1:0,
     dash=clamp(p.dash*10,0,1),punch=sin(PI*clamp(1-p.punch/p.strikeLen,0,1)),hit=p.combo%2,
     strength=p.power||0,wind=p.windup||0,sideCharge=sideOfCharge(p),
     pivot=sin(PI*clamp(p.pivot/.192,0,1)),kick=p.strikeAir?punch:0,
     asleep=p.idle>19, yawn=p.idle>8.5&&p.idle<10.15, wave=p.idle>4.36&&p.idle<6.92&&!p.indoor&&!p.sportActive&&!p.converse&&!p.dressing&&!fp&&!intro,
     up=clamp(p.vy/10,-1,1),turn=clamp(angle(p.goal-p.face),-1,1),
     bounce=(1-abs(cos(phase)))*run*.096*(1-slide),breath=sin(t*3.1)*.015,
     f=p.flipTime?1-p.flipTime/p.flipLen:0,spin=f*f*(3-2*f);
   const hi=p.hi||0,hello=ease(hi/.255)*(1-ease((hi-1.06)/.36));
   const shake=sin(hi*14.1)*hello,magic=wave?ease((p.idle-4.36)/.72)*(1-ease((p.idle-6.28)/.64)):0;
   const blink=(t%4.77<.132||t%7.88<.104||t%7.88>.23&&t%7.88<.332);
   const form=p.photoSmile||p.drink>.5?'joy':p.rest>.5?(blink?'blink':'smug'):asleep?'sleep':yawn?'yawn':blink?'blink':p.smash||p.dash||wind>.12?'mad':p.punch?'hit':p.wallSlide?'wall':air&&p.vy<-8?'fall':air&&p.flipTime?'joy':air?'jump':low>.5?'mad':speed>6?'bored':wave?'look':sit>.8?'sit':'smug';
   const fitting=p.dressing?fittingPose(p):null,admire=fitting?sin(t*1.72):0;
   const reply=p.converse&&p.reply&&!p.choosing,goodbye=reply&&p.topic==='bye';
   speakingHands=damp(speakingHands,reply?1:0,11,dt);
   byeHand=damp(byeHand,goodbye?1:0,11,dt);
   teasing=damp(teasing,reply&&p.topic==='rude'?1:0,10,dt);
   drawFace(fitting&&!blink?fitting.expression:p.converse&&!blink?(reply&&p.voice>.43?'chat':goodbye?'joy':reply&&p.topic==='rude'?'smug':'talk'):p.sportFace&&!blink?p.sportFace:hello>.3?(hi<.54?'wink':'joy'):wave&&p.idle>6.04&&p.idle<6.55?'joy':form);
   const twist=sin(phase)*run*.102;
   stretch=damp(stretch,clamp(up*.075-p.impact*.233-low*.18-smash*.11-sit*.13,-.32,.14),19,dt);
   const trg=(p.slide?-.39:dash?.53:air&&p.lastJump==='longueur'?.43:(run*.13+low*.13+smash*.38-wall*.12));
   lean=damp(lean,trg,16,dt);
   root.position.set(p.x,p.y,p.z);root.rotation.y=p.face;
   const slope=p.indoor||p.object?0:(SnowMotion.ground(p.x+sin(p.face)*.17,p.z+cos(p.face)*.17)-SnowMotion.ground(p.x-sin(p.face)*.17,p.z-cos(p.face)*.17))/.34;
   // Shift the shoulders over the planted foot so the ball stays in view during a strike.
   const stance=fp?0:p.sportLean||0;
   body.position.x=.295*stance;
   body.position.y=.9-.04*stance+.84*stretch+(air?.022:bounce)+breath-sit*.066-slide*.108-pivot*.069-wind*.046;
   body.scale.set(1-stretch*.47,1+stretch,1-stretch*.47);
   body.rotation.order='YXZ';
   body.rotation.set(.053*hello*sin(hi*11)+lean+p.flip*PI*2*spin-.22*kick-.106*wind-slide*Math.atan(slope),
     twist+p.twirl*PI*2*spin+punch*(hit?.35:-.35)*(1+.63*strength)+(sideCharge?-.48:.48)*wind,
     -.067*hello-turn*.095-.04*run*sin(phase)+.055*sit+p.pivotSign*pivot*.16-.31*stance,'YXZ');
   cocoon.position.set(0,-.636,0);
   cocoon.rotation.z=twist*.42;
   nod=damp(nod,asleep?.43:yawn?-.38:sin(t*2.15)*.042+sin(2*phase)*run*.045-.115*up+low*.125+p.impact*.18,9,dt);
   const watch=clamp(angle(look+PI-p.face),-.86,.86);
   const idleLook=sin(t*1.26)*.105+magic*.62+sin(t*.72)*.092;
   headYaw=damp(headYaw,turn*.49+(!air&&speed<.35?(!intro&&abs(watch)<.85?watch*.49:0)+idleLook:0),7,dt);
   head.position.set(0,.468+breath-.028*p.impact,.018+(p.slide?.019:0));
   head.rotation.set(nod-lean*.41+(p.listening?.051*sin(t*7.4):0),headYaw-twist*.63+pivot*p.pivotSign*.24,-.06*sin(t*1.75)-turn*.1+(asleep?.18:0)+(yawn?-.15:0));
   head.rotation.z+=.155*hello+.052*shake;
   if(p.sportFace==='defeat')head.rotation.x+=.113+.046*sin(t*4.391);
   head.rotation.x+=(p.rest||0)*(.129+.063*sin(t*1.5))-(p.drink||0)*.33;
   head.rotation.x+=magic*(-.29+.57*ease((p.idle-4.9)/.88))+.059*hello*sin(hi*11);
   if(p.converse){
     head.rotation.set(-.139+sin(t*3)*.035+(reply?p.voice*.096:0),.067*sin(t*2.7),.051*sin(t*2.28)+(p.choosing?.085:0));
     body.rotation.z+=.04*sin(t*(reply?6.6:2.52));
   }
   if(fitting){
     root.rotation.y+=fitting.spin;
     head.rotation.x+=fitting.pitch+.046*admire;
     head.rotation.y=.118*admire+fitting.yaw;
     head.rotation.z+=fitting.roll;
     body.position.y+=fitting.lift;
     body.rotation.y+=fitting.twist;
     body.rotation.z+=.036*admire+fitting.lean;
   }
   body.updateWorldMatrix(true,false);counterTurn.copy(body.quaternion).invert();
   for(let j=0;j<2;j++){
    const side=j?1:-1,stride=side*sin(phase),foot=feet[j],hand=hands[j],jab=hit===j&&!p.strikeAir?punch:0,
      leg=hit===j?kick:0,prep=sideCharge===j?wind:0;
    let fy=air?.18+side*.122*up:max(0,side*cos(phase))*.28*run;
    let fz=air?.26*side+.045:stride*.367*run;
    if(air&&p.lastJump==='longueur')fz=.33*side+.27;
    if(p.smash){fy=.06;fz=.19}
    if(wall)fz=.239+side*.11;
    const seated=max(sit,slide);
    fy=fy*(1-slide)+(side===p.pivotSign?.14:0)*pivot+.25*leg+.24*prep*(air?1:0);
    fz+=leg*(.67+.55*strength)-prep*.4*(air?1:0);
    foot.scale.setScalar(1+leg*(.28+strength*.48)+prep*(air?.31:0));
    foot.position.set(side*(.197+seated*.09+low*.044),-.908+fy+seated*.047,fz*(1-seated)+seated*.397+.02);
    foot.rotation.set((air?-.63*side:stride*.44*run)*(1-seated)-seated*.99+.54*dash-leg*1.14,side*(.09+.115*seated),side*.038);
    // Plant the sole independently of body breathing, lean and compression.
    // The local minimum is measured from the selected 3D shoe at equip time.
    const step=fitting?.foot[j];
    if(step)foot.position.add(step);
    atFoot.copy(foot.position).applyMatrix4(body.matrixWorld);
    const here=carpet(p,atFoot.x,atFoot.z);
    const surface=p.object?p.ground:p.indoor?here:SnowMotion.ground(atFoot.x,atFoot.z);
    const sole=fit.slots[j+2].floor||0;
    if(!air&&!p.smash){
      const tilt=stride*.42*run*(1-seated)-seated*.99+.35*dash+(fitting?.angle[j]||0);
      foot.quaternion.copy(counterTurn).multiply(handTurn.setFromEuler(footAngle.set(tilt,side*(.099+.115*seated+abs(step?.x||0)*2.1),0,'YXZ')));
      const hop=p.cavern==='duel'&&p.sportFace==='joy'?p.y:0;
      const touch=surface+fy+abs(sin(tilt))*.192-sole*foot.scale.y+(step?.y||0)+hop;
      const correction=clamp(touch-atFoot.y,-.32,.391);
      foot.position.y+=correction/Math.max(.35,body.matrixWorld.elements[5]);
    }
    if(p.rest){
      const swing=side*sin(t*4.85+.17)*(1-.55*p.drink);
      foot.position.z+=p.rest*(.109+swing*.118);
      foot.position.y+=p.rest*(-.326+swing*.057);
      foot.rotation.x+=p.rest*(.62-.31*swing);
    }
    const contact=soleShadow[j];contact.visible=!air&&!fp&&visible&&!p.chair;
    contact.position.set(atFoot.x,surface+.014,atFoot.z);contact.rotation.order='YXZ';contact.rotation.y=p.face;
    contact.scale.set(.18,.245,1);contact.material.opacity=.31*clamp(1-4*(fy+(step?.y||0)),0,1);
    eyeFeet[j].position.set(foot.position.x,max(0,fy-.01)+here-sole,foot.position.z+.15);
    eyeFeet[j].rotation.copy(foot.rotation);
    const reach=air?.24:0,more=side<0&&yawn?1:0,catching=side===1?magic:0;
    const hx=side*(.499+reach+.052*sin(t*2.76+side)-more*.363-jab*.215+.06*slide);
    const hy=-.236+.064*stride*run+reach+.092*up+.42*wall+.19*low+.608*more+catching*(.453+.037*sin(t*5))+.135*jab+smash*.33;
    const hz=.019-stride*.33*run+jab*(p.combo===3?1.13:.906)-dash*.488+.45*more+.32*catching+sit*.23;
    hand.position.set(hx+prep*(air?0:.18)*side,hy+prep*.093,hz+jab*.57*strength-prep*.49*(air?0:1));
    if(j){
      hand.position.x+=catching*.127+hello*.168+shake*.096;
      hand.position.y+=hello*.729+.058*hello*cos(hi*14.1);
      hand.position.z+=hello*.149;
    }
    if(fitting){
      hand.position.x+=side*.027*admire;
      hand.position.y+=.029*admire;
      hand.position.z+=.123;
      hand.position.add(fitting.hand[j]);
    }
    hand.rotation.set(-jab*1.46-dash*.56,side*(.23+stride*.32),side*(.48+jab*.71-.85*reach-.5*more));
    if(j){hand.rotation.z+=hello*.66+shake*.48;hand.rotation.x-=.838*catching}
    if(fitting)hand.rotation.z-=side*fitting.hand[j].y*1.58;
    hand.scale.setScalar(1+jab*((p.combo===3?.59:.38)+strength*.57)+prep*(air?.02:.52));
    // Keep Amber's palms near the lower fold. One small beat per phrase,
    // with an independent, low wave for goodbyes. Blend into her idle pose.
    if(p.converse&&speakingHands>.001){
      const blend=speakingHands,beat=.5+.5*sin(t*4.32+side*.77);
      const wave=j?byeHand:0,emphasis=j?0:teasing;
      const x=side*(.482+.018*beat)+wave*(.044+.061*sin(t*9.15))+.082*emphasis;
      const y=-.231+.026*beat+(.042+.024*beat)*(j?.47:1)+.112*wave+.043*emphasis;
      const z=.171+.062*beat+.106*wave+.171*emphasis;
      hand.position.x+=(x-hand.position.x)*blend;
      hand.position.y+=(y-hand.position.y)*blend;
      hand.position.z+=(z-hand.position.z)*blend;
      hand.rotation.x-=.33*blend+.14*beat*blend;
      hand.rotation.z+=.17*wave*sin(t*9.15);
    }
    const arm=fpsHands[j],sway=angle(look-prevLook);
    arm.position.set(side*(.281-.173*jab)+clamp(sway,-.026,.026),-.225+.026*sin(phase*side)*run+.019*breath+.111*jab+.066*reach-.063*dash,-.482-.34*jab+.043*stride*run);
    arm.position.z+=prep*(air?-.04:.06);arm.position.y+=prep*(air?.032:.087);
    if(!air)arm.position.x-=side*.042*prep;
    if(j&&hello){arm.position.x-=.049*hello+.038*shake;arm.position.y+=.202*hello+.018*shake}
    arm.scale.setScalar(.66+.26*jab+strength*jab*.28+prep*.13);arm.rotation.set(.82+.6*jab,PI,-side*.45);
   }
   const preparingKick=air&&wind>.006;
   kickFoot.visible=fp&&(kick>.015||preparingKick);
   for(let i=0;i<2;i++)eyeFeet[i].visible=!(kickFoot.visible&&i===(preparingKick?sideCharge:hit));
   if(kickFoot.visible&&preparingKick){
     const dir=sideCharge?1:-1;
     kickFoot.position.set(dir*(.145+.035*wind),-.54+.27*min(1,wind*3),-.57);
     kickFoot.rotation.set(-.86,PI,-.28*dir);kickFoot.scale.setScalar(.54+.055*wind);
   }else if(kickFoot.visible){
     kickFoot.position.set((hit?1:-1)*(.18-.115*kick),-.59+.35*kick,-.44-.32*kick);
     kickFoot.rotation.set(-1.22,PI,.21*(hit?1:-1));kickFoot.scale.setScalar(.72+.26*kick*strength);
   }
   caught(p,t,wave&&visible);
   prevLook=look;
   let h=max(0,p.y-p.ground),r=.56/(1+.17*h);
   shade.scale.set(r,r*.81,1);shade.position.set(p.x,p.ground+carpet(p,p.x,p.z)+(p.indoor?.011:.037),p.z);
   shade.material.opacity=(p.indoor?.229:.35)/(1+h*.24);
   if(p.rest){shade.scale.y*=1-.56*p.rest;shade.position.x+=.16*p.rest*p.chair.s;shade.position.z+=.16*p.rest*p.chair.c}
   const dx=(SnowMotion.ground(p.x+.16,p.z)-SnowMotion.ground(p.x-.16,p.z))/.32,dz=(SnowMotion.ground(p.x,p.z+.16)-SnowMotion.ground(p.x,p.z-.16))/.32;
   
   shade.quaternion.setFromUnitVectors(normalUp,shadowNormal.set(p.indoor||p.object?0:-dx,1,p.indoor||p.object?0:-dz).normalize());
   for(let j=0;j<3;j++){
     let u=(t*.57+j/3)%1,s=.125+.24*u;
     zeds[j].visible=asleep&&!fp;zeds[j].position.set(p.x+.32+.41*u,p.y+1.41+u*.88,p.z);
     zeds[j].scale.setScalar(s);zeds[j].material.opacity=sin(PI*u);
   }
 }
 function posePhone(amount,tap,fp,t,frame){
    if(fp){handset=frame;handMix=amount;handTap=tap;fpsHands[1].visible=false;return}
    const mix=(a,b)=>a+(b-a)*amount;
    head.rotation.x=mix(head.rotation.x,.303+.02*sin(t*2.7));
    head.rotation.y=mix(head.rotation.y,.605);
    for(let i=0;i<2;i++){
      const h=hands[i],x=i?.78:-.26+tap*.724,y=i?-.066:-.185+tap*.17,z=i?.424:.324+.16*tap;
      h.position.set(mix(h.position.x,x),mix(h.position.y,y),mix(h.position.z,z));
      h.rotation.x=mix(h.rotation.x,-1.03);
    }
 }
 // Chunky two-tone headphones. The cushions follow the ears, including nods and flips.
 const phones=group(head),cup=new T.CylinderGeometry(1,1,1,12),midnight=0x34213e,plum=0x572c56;
 function arch(rx,ry,thick,width,z,color){
   const path=new T.Shape(),steps=14;
   for(let j=0;j<=steps;j++){
     const a=j*PI/steps,x=cos(a)*rx,y=sin(a)*ry-.041;
     if(!j)path.moveTo(x,y);else path.lineTo(x,y);
   }
   for(let j=steps;j>=0;j--){
     const a=j*PI/steps;path.lineTo(cos(a)*(rx-thick),sin(a)*(ry-thick)-.041);
   }
   path.closePath();
   mesh(phones,new T.ExtrudeGeometry(path,{depth:width,bevelEnabled:false,steps:1}),color,0,0,z-width/2);
 }
 arch(.647,.671,.095,.169,0,midnight);
 arch(.655,.679,.051,.172,0,0xe73968);
 arch(.66,.685,.032,.104,0,0xff89a8);
 arch(.665,.69,.012,.035,0,0xffdd85);
 const enamel=new T.MeshBasicMaterial({color:0xffe083,toneMapped:false});
 for(const s of [-1,1]){
    const pod=group(phones);pod.position.set(s*.615,-.108,-.009);
    const layer=(x,r,h,color)=>mesh(pod,cup,color,x*s,0,0,r,h,r,PI/2);
    layer(-.032,.221,.156,midnight);
    layer(.035,.211,.106,plum);
    layer(.085,.197,.09,0xd7305f);
    layer(.121,.177,.054,0xff85a6);
    layer(.15,.139,.028,0x762850);
    layer(.165,.118,.023,0xf54767);
    mesh(pod,box,midnight,0,.175,0,.103,.119,.172);
    mesh(pod,box,0xffac38,s*.057,.193,0,.035,.067,.135);
    // Pixel star plates on both sides, with a bright edge toward the back.
    const icon=['...1...','..111..','1111111','.11111.','.11111.','.11.11.','.1...1.'];
    for(let j=0;j<icon.length;j++)for(const r of icon[j].matchAll(/1+/g)){
      const n=r[0].length;
      mesh(pod,box,enamel,s*.181,(3-j)*.024,(r.index+(n-1)*.5-3)*.024,.012,.024,.024*n);
    }
    mesh(pod,box,enamel,s*.08,.034,-.195,.044,.061,.012);
 }
 AmberAtelier.rigid(phones,true);
 phones.visible=false;
 // A single left hand goes from touching the screen to holding the near earcup.
 // All offsets below are in palm space. The headset has no separate flight path.
 const left=fpsHands[0],firstBand=phones.clone(true);
 left.add(firstBand);
 const unit=.62;
 firstBand.scale.setScalar(unit);
 firstBand.position.set(.803*unit,.161*unit,-.105*unit);
 const knuckles=[];
 for(let i=0;i<3;i++){
   knuckles.push(mesh(left,blob,i===0?0xffbe94:peach));
 }
 const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x));
 let worn=0,carry=0;
 const gripPoint=new T.Vector3(),handTarget=new T.Vector3(),handTurn=new T.Quaternion(),handAngles=new T.Euler();
 function firstPersonGrip(){
   const reach=ease(worn/.14),lift=ease((worn-.14)/.255),fit=ease((worn-.465)/.295);
   const turn=ease((worn-.26)/.335);
   const release=ease((worn-.76)/.24),grasp=reach*(1-release);
   const ratio=camera.aspect,tan=Math.tan(camera.fov*PI/360),span=min(1,ratio);
   const narrow=clamp((1.62-ratio)/.62,0,1);
   const tapWeight=handset?ease((handMix-.02)/.55):0;
   // The other hand makes room for the arch, still holding the interactive phone.
   if(handset){
     const phone=handset,press=handTap;
     const room=ease((worn-.04)/.236)*(1-ease((worn-.655)/.3));
     phone.position.x+=room*.085*min(ratio,2)*tan;
     phone.position.y-=room*.075*tan;
     phone.rotation.z-=.12*room;
     handTarget.set(-259+59*press,-230+37*press,73-7*press).multiply(phone.scale).applyQuaternion(phone.quaternion).add(phone.position);
     left.position.lerp(handTarget,tapWeight);
     left.quaternion.slerp(phone.quaternion,tapWeight);
     left.scale.setScalar(left.scale.x+(600*phone.scale.x-left.scale.x)*tapWeight);
   }
   const fingers=ease((worn-.044)/.096)*(1-ease((worn-.76)/.115));
   const {thumb,cuff}=leftGlove;
   thumb.position.set(.079,.021,.069).lerp(handTarget.set(.083,.093,-.012),tapWeight).lerp(handTarget.set(.129,.052,.079),fingers);
   thumb.scale.set(.071,.071,.079).lerp(handTarget.set(.057,.116,.048),tapWeight).lerp(handTarget.set(.058,.096,.054),fingers);
   thumb.rotation.z=-.65*tapWeight*(1-fingers)-.99*fingers;
   cuff.position.set(.036,.071,-.06).lerp(handTarget.set(-.063,-.142,-.02),tapWeight).lerp(handTarget.set(-.078,-.127,.045),fingers);
   cuff.scale.set(.123,.082,.113).lerp(handTarget.set(.147,.14,.143),tapWeight).lerp(handTarget.set(.149,.116,.137),fingers);
   for(let i=0;i<knuckles.length;i++){
     const tip=knuckles[i];tip.visible=fingers>.001;
     tip.position.set((.104-i*.027)*fingers,(.075+i*.011)*fingers,(-.088+i*.051)*fingers);
     tip.scale.set(.048*fingers,.057*fingers,.046*fingers);
   }
   firstBand.visible=worn>=.14&&worn<=.76;
   if(!grasp)return;
   // Reach below the frame, lift on a slant, straighten over the forehead,
   // then open the hand and bring it back along the left edge. Reverses on pause.
   const depth=.207-.011*turn-.038*fit,half=depth*tan;
   // Keep the palm in view on portrait displays. Both earcups must clear the
   // top edge before release, even at the widest sprint FOV.
   const scale=(.63+.092*lift+.115*turn+.77*fit)*span*(1-.15*narrow);
   const x=-(.824+.081*lift+.144*turn)*span*(1-.315*narrow)-.35*min(ratio,1.8)*fit;
   const y=-1.77+1.34*lift+.29*turn+(1.79+.5*max(0,tan-.85))*fit;
   handTarget.set(x*half,y*half,-depth);
   left.position.lerp(handTarget,grasp);
   const sweep=sin(PI*release);
   left.position.x-=sweep*.48*min(ratio,1.7)*half;
   left.position.y-=sweep*.49*half;
   handAngles.set(-.18+.19*fit,-(.53-.15*turn)*(1-fit)/max(1,tan),-.49+.12*lift+.25*turn+.12*fit-.19*sweep,'ZXY');
   left.quaternion.slerp(handTurn.setFromEuler(handAngles),grasp);
   left.scale.setScalar(left.scale.x+(scale*half/unit-left.scale.x)*grasp);
 }
 function wear(p,dt,held,fp,intro){
   if(p.listening)carry=.15;else carry=max(0,carry-dt);
   if(intro){worn=carry=0}
   const target=p.listening||carry>0;
   const duration=fp?(target?1.04:.895):(target?.61:.46);
   worn=clamp(worn+(target?dt:-dt)/duration,0,1);
   phones.visible=worn>.001;
   if(fp&&!intro)firstPersonGrip();else firstBand.visible=false;
   if(!phones.visible)return;
   const lift=ease(worn/.52),seat=ease((worn-.53)/.42),depth=ease((worn-.29)/.42);
   const wobble=worn>.72?sin((worn-.72)/.28*PI*2)*(1-worn)*.127:0;
   phones.position.set((1-depth)*(-.16),-.47+.945*lift-.475*seat+wobble,.745*(1-depth));
   phones.rotation.set(-.37*(1-depth),-.2*(1-depth),.24*(1-lift)-.09*(lift-seat));
   phones.scale.setScalar(.32+.68*ease(worn/.29)+.041*(lift-seat));
   enamel.color.setRGB(1,.51+(p.listenLevel||0)*.35,.174);
   if(!fp&&worn<1){
     const grip=ease(worn/.24)*(1-ease((worn-.69)/.31))*(1-p.windup)*(1-clamp(p.punch*9,0,1));
     for(let j=0;j<2;j++){
       const strength=grip*(j?1-held:1);
       gripPoint.set(j?.744:-.744,-.13,.027).multiply(phones.scale).applyQuaternion(phones.quaternion).add(phones.position);
       gripPoint.applyQuaternion(head.quaternion).add(head.position);
       hands[j].position.lerp(gripPoint,strength);
       hands[j].rotation.x-=1.1*strength;
     }
     head.rotation.x+=.095*(lift-seat);
   }
 }
 // A single instanced draw call, attached directly to the moving hand or shoe.
 const sparkGeo=new T.BoxGeometry(),sparkMat=new T.MeshBasicMaterial({fog:false,toneMapped:false});
 const halo=new T.InstancedMesh(sparkGeo,sparkMat,88),pose=new T.Object3D(),color=new T.Color();
 halo.frustumCulled=false;halo.visible=false;halo.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const amber=[0xff731c,0xffd633,0xfff5ac,0xffd066,0xfffcde];
 function chargeAura(p,t,fp){
   const wind=p.windup,shot=p.punch>0&&p.power>.13?clamp(p.punch/p.strikeLen,0,1):0;
   const pending=wind>.006;
   if(!pending&&shot<.54){halo.visible=false;return}
   const foot=pending?!p.grounded:p.strikeAir;
   const side=pending?sideOfCharge(p):p.combo%2;
   const anchor=fp?(foot?kickFoot:fpsHands[side]):(foot?feet[side]:hands[side]);
   if(halo.parent!==anchor)anchor.add(halo);
   halo.visible=true;halo.position.set(0,foot?.142:0,foot?.015:0);
   const closing=clamp((shot-.54)/.46,0,1),v=pending?wind:p.power,bright=v>=.98;
   const amount=pending?min(1,v*5):closing;
   const size=(fp?.68:1)*(foot?1.26:1),tint=bright?0xfffdcd:0xffe26b;
   let n=0;
   function spark(x,y,z,a,w,h,c){
     pose.position.set(x,y,z);pose.scale.set(w,h,w);
     pose.rotation.set(0,a*.48,a);pose.updateMatrix();
     halo.setMatrixAt(n,pose.matrix);halo.setColorAt(n++,color.set(c));
   }
   const count=10+Math.round(13*v);
   for(let j=0;j<count;j++){
     const life=(j*.61803399+t*(1.71+.17*(j%5)))%1;
     const a=j*2.39996+t*(j%2?3.77:-3.15)+life*.82;
     const r=(.145+life*.173+(pending?0:(1-closing)*.24))*size;
     const lane=sin(j*3.813+.5),x=cos(a)*r,y=(lane*.117+life*.125-.041)*size,z=sin(a)*r;
     const w=(.022+v*.025)*size*amount*(.17+.83*sin(PI*life));
     const c=j%3?amber[(j+(bright?2:0))%5]:tint;
     spark(x,y,z,a,w,w*(j%3===0?2.45:1.04),c);
     if(j%3===0)spark(x,y,z,a+PI/2,w*.78,w*1.94,c);
   }
   // Broken rings close around the limb at full charge, then burst on release.
   for(let i=0;i<32;i++){
     if(i%8>3+Math.floor(v*3))continue;
     const a=i*PI/16+t*4.85,r=(.24+.022*sin(10*t)+(pending?0:.32*(1-closing)))*size;
     const w=size*amount*(.008+.01*v);
     spark(r*cos(a),r*sin(a),.068*sin(a*2+t*5),a,w,.038*size*amount,i%8<3?tint:0xff9827);
   }
   halo.count=n;halo.instanceMatrix.needsUpdate=true;if(halo.instanceColor)halo.instanceColor.needsUpdate=true;
 }
 function finishPose(p,t,dt,held,fp,intro,hideCharge=false){
   wear(p,dt,held,fp,intro);
   fit.tick(p,t,dt);
   if(!held&&!fp&&!p.converse&&['V04','V05','V17','V19','V23'].includes(p.mask)){
     const time=p.idle%9;
     if(time>4.5&&time<5.4)hands[1].position.lerp(adjustHand.set(.341,.426,.514),sin((time-4.5)*PI/.9));
   }
   if(hideCharge||intro||held>.08||fp&&p.sportActive){halo.visible=false;return}
   chargeAura(p,t,fp);
 }
 return {fit,root,body,head,shade,soles:soleShadow,feetView,kickFoot,animate,eyeHands,posePhone,finishPose,hands,fpsHands,feet};
};
