'use strict';
// L'abri occupe la trouée au sud de la place. Tous les objets de la clairière
// utilisent le même plan de sol et la même grille de collision que le village.
function AmberCampement(T,scene,world,audio,fx,benches,daily,newRadio){
 const art=AntoineArt(T),{g,b,dot,gem,mesh,cyl,line,arc,glow,bake,shadow}=art;
 const {PI,sin,cos,min,max,hypot}=Math,H=.34,tx=2.06,tz=32.51,front=30.64;
 const root=g(scene,0,H),fixed=g(root),tent=g(fixed,tx,0,tz);
 const snow=0xfffaff,wood=0x8c4d39,bark=0x5c3840,grain=0xd99054,rope=0xe3b87c;
 const tin=0x77718a,iron=0x453951,sage=0x8b994a,olive=0x69773d;
 const flame=glow(0xffc448),lit=glow(0xffef99);
 const wall=(x,z,w,d,h,k='wood',a=0)=>world.add(x,z,w,d,H-.31,H+h,a,false,k);
 const door=world.add(tx,tz,2.06,1.87,H-.5,H+.08,0,false,'canvas',3.16);
 const layers=Array.from({length:7},()=>g(root));
 function patch(side,x,y,z,w,h,col){
  b(side,col,x,y,z,w,h,.025);
  for(const a of [-1,1])for(let i=-1;i<=1;i++)b(side,rope,x+w*i*.372,y+a*h*.5,z-.023,.024,.094,.02,.28)
 }
 // Panneaux fléchis par la fermeture. Deux triangles de tissu et une couture
 // par côté, avec un sommet commun et des ourlets ancrés aux coins.
 function triangle(parent,color,pts){
  const geo=new T.BufferGeometry(),buf=new T.Float32BufferAttribute(pts,3);
  geo.setAttribute('position',buf);geo.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({color,side:T.DoubleSide,flatShading:true});
  const m=mesh(parent,geo,mat,0,0,0);m.frustumCulled=false;return buf
 }
 triangle(tent,0x765034,[-2.08,0,1.8,2.08,0,1.8,0,3.21,1.8]);
 const flaps=[];
 for(const a of [-1,1]){
  const panel=g(tent,a*1.058,1.61,0);panel.rotation.z=a*.578;
  b(panel,a===1?olive:sage,0,0,0,.096,3.89,3.8);
  b(panel,0x43492e,a*.047,-1.81,0,.061,.17,3.84);
  for(let i=0;i<5;i++)b(panel,snow,a*.081,1.756-.095*sin(i*1.73),-1.42+i*.71,.17,.48+.19*sin(i*3),.82,.095*sin(i*1.71));
  for(let i=0;i<2;i++){
   const j=g(panel,a*.078,.69-i*1.45,-.66+i*1.04,-a*PI/2);j.rotation.order='YXZ';
   patch(j,0,0,0,.57,.45,i?0xbf7147:0xab985b)
  }
  for(const z of [-1.77,1.77]){
   line(tent,rope,a*.46,2.59,z,a*2.85,.13,z-.38,.025);
   cyl(tent,bark,a*2.85,.123,z-.38,.083,.32,.073,5);
   cyl(tent,snow,a*2.85,.303,z-.38,.092,.057,.086,6);
   line(tent,0xb08851,0,3.25,z,a*2.12,.032,z,.068)
  }
  line(tent,0xc3ac6f,0,3.28,-1.934,a*2.115,.026,-1.934,.062);
  const pts=[0,3.225,-1.898,a*2.061,.013,-1.899,0,.013,-1.942];
  const buf=triangle(root,a>0?0x778040:0x8b9648,pts.map((v,i)=>v+(i%3===0?tx:i%3===2?tz:0)));
  const seam=g(root,tx,3.225,front-.083);
  b(seam,0x414733,0,-1.6,0,.098,3.24,.05);b(seam,0xd1ae72,0,-1.6,-.031,.028,3.24,.016);
  for(let i=0;i<22;i++)b(seam,0xedd397,0,-.045-i*.141,-.043,.044,.035,.01);
  b(seam,0x624b39,0,-1.44,-.072,.125,.246,.048);b(seam,0xffdc87,0,-1.448,-.103,.069,.153,.022);
  // La pièce est cousue dans la voile. Elle se replie avec son bord libre.
  const mend=g(root,tx+a*.79,a<0?.797:1.168,front-.118);
  patch(mend,0,0,0,.49,.35,a<0?0xb75c3e:0xc9a449);mend.rotation.z=a*.12;
  if(a<0){
   b(mend,0xffd77b,0,0,-.023,.209,.057,.032);
   b(mend,0xffd77b,0,0,-.025,.057,.21,.03)
  }
  bake(mend);bake(seam);flaps.push({a,buf,seam,mend})
 }
 function setOpen(u){
  for(const {a,buf,seam,mend} of flaps){
   const dx=a*1.78*u;
   buf.setX(2,tx+dx);buf.needsUpdate=true;
   mend.position.x=tx+a*.79+dx*(1-mend.position.y/3.225-.79/2.061);
   mend.scale.x=1-1.78*u/2.061;mend.rotation.z=.12*a*(1-u);
   seam.rotation.z=Math.atan2(dx,3.21);seam.scale.y=hypot(dx,3.21)/3.21
  }
 }
 b(tent,0xf4eef8,0,3.225,0,.33,.15,3.96);
 b(tent,0x694136,0,.049,0,3.91,.132,3.67);
 b(tent,0xc2704b,0,.128,-.55,2.3,.049,2.78);
 for(const a of [-1,1])b(tent,0xf8c673,a*.91,.161,-.55,.09,.014,2.78);
 b(tent,0xdb9f6b,.58,.29,.43,1.13,.245,2.14);
 dot(tent,0xffda96,.58,.505,.964,.58,.177,.428);
 b(tent,0xab4430,.58,.44,-.055,1.186,.15,1.4);
 const plaid=g(layers[0],tx+.57,.55,tz-.08);
 b(plaid,0xbc3640,0,0,0,1.25,.134,1.6);
 for(let i=0;i<5;i++)for(let j=0;j<6;j++)b(plaid,[(i+j)%2?0xa82b43:i%2?0x6a2840:0xed6049][0],(i-2)*.247,.079,(j-2.5)*.266,.25,.034,.267);
 function crate(p,x,y,z,s=.75){
  b(p,wood,x,y+s*.42,z,s,s*.8,s);
  for(let i=0;i<4;i++)b(p,grain,x,y+s*.42,z+s*(i-1.5)*.25,s*1.03,s*.77,s*.217);
  for(const a of [-1,1])for(const h of [.11,.75]){
   b(p,wood,x+a*s*.5,y+h*s,z,.1*s,.14*s,s*1.04);
   b(p,grain,x,y+h*s,z+a*s*.5,s*1.08,s*.14,s*.084)
  }
  for(let k=0;k<4;k++)b(p,0xb96c47,x+s*(k-1.5)*.25,y+s*.843,z,s*.232,s*.09,s*1.02)
 }
 crate(tent,-.79,.154,-.256);
 const lamp=g(tent,0,2.057,-1.015);
 line(lamp,iron,0,.34,0,0,1.04,0,.026);
 arc(lamp,iron,0,.264,0,.134,.023);
 cyl(lamp,lit,0,0,0,.16,.34,.152,6);
 for(const y of [-.203,.204])cyl(lamp,bark,0,y,0,.186,.081,.204,6);
 for(const a of [-1,1])b(lamp,wood,a*.145,0,-.074,.029,.358,.03);
 // Lumière locale sur les surfaces de neige et autour de la lanterne.
 const map=document.createElement('canvas');map.width=map.height=64;
 const ctx=map.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,32);
 grad.addColorStop(0,'#fff');grad.addColorStop(.41,'#ffffff8a');grad.addColorStop(1,'#ffffff00');
 ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);const tex=new T.CanvasTexture(map);
 function halo(p,x,y,z,s,alpha){
  const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,color:0xffa53e,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}));
  sprite.position.set(x,y,z);sprite.scale.setScalar(s);p.add(sprite);return sprite
 }
 halo(root,tx,2.08,tz-1.33,1.62,.65);
 function pool(x,z,r,a){
   const mat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:a,depthWrite:false,color:0xff9750});
   const patch=mesh(root,new T.PlaneGeometry(r,r),mat,x,.035,z);
   patch.rotation.x=-PI/2;return mat
 }
 pool(tx,tz-1.9,3.4,.46);
 // Le foyer, avec les nervures du métal, des poignées et des bûches croisées.
 const fire=g(fixed,-1.01,0,30.49),sparks=g(root,-1.01,0,30.49);
 const heat=pool(-1.01,30.49,5.9,.75),glint=halo(sparks,0,1.4,-.17,2.89,.41);
 const bin=world.add(-1.01,30.49,.536,0,H-.29,H+1.14,0,true,'metal');
 cyl(fire,0x8d6054,0,.022,0,1.035,.04,1.12,12);
 for(let i=0;i<16;i++){
   const a=i*PI/8;
   if(i%3!==0)gem(fire,i%2?0xb29998:0x965c44,1.13*sin(a),.059,1.13*cos(a),.17,.063,.151)
 }
 cyl(fire,tin,0,.594,0,.501,1.08,.393,14);
 for(let i=0;i<14;i++){
   const r=g(fire,0,0,0,i*PI/7);
   b(r,i%2?0x59536c:0x64566a,0,.559,.442,.098,.934,.025,0,.093);
   b(r,0xb9a39f,.056,.568,.443,.022,.93,.018,0,.093)
 }
 for(const a of [-1,1])arc(fire,iron,.496*a,.89,0,.113,.029,PI).rotation.y=PI/2;
 for(const [h,r] of [[.11,.425],[1.083,.528],[1.166,.558]]){
  cyl(fire,iron,0,h,0,r,.088,r,14);cyl(fire,h>1?0xf9aa5a:0x928494,0,h+.029,0,r+.01,.034,r,14)
 }
 b(fire,0xcda582,.133,.73,-.462,.185,.207,.04,.32,.076,-.26);
 cyl(fire,glow(0xf0471f),0,1.207,0,.433,.051,.435,10);
 for(let i=-1;i<=1;i++)line(fire,0x683328,-.33,1.16,.22*i,.31,1.26,-.22*i,.082);
 const flames=[];
 for(let j=0;j<9;j++){
  const angle=j*2.4,r=j>6?.062:.239;
  const f=g(sparks,sin(angle)*r,1.183,cos(angle)*r);
  gem(f,glow(j>6?0xfff496:j%2?0xffaf2b:0xf94d1f),0,.227,0,.223,.348,.206);
  gem(f,j%2?lit:flame,0,.186,-.101,.125,.24,.13);
  gem(f,j%2?flame:glow(0xff7623),.065,.488,.013,.105,.271,.11).rotation.z=-.42;
  bake(f);flames.push(f)
 }
 const smoke=new T.MeshBasicMaterial({color:0xb29fae,opacity:.225,transparent:true,depthWrite:false});
 const wisps=Array.from({length:5},()=>gem(sparks,smoke,0,0,0,.1));
 const motes=Array.from({length:13},(_,i)=>b(sparks,i%3?flame:lit,0,0,0,.04,.06,.04));
 let dampened=0,crackle=0,warmth=1;
 bin.knock=(t,fx,audio,power,pan,gain)=>{
  if(t+.97<dampened)return;
  dampened=t+1.33;
  audio.fx('braise',gain);
  for(let i=0;i<11;i++){
   const a=2.4*i;
   fx.bit(-1.01+.29*sin(a),H+1.27,30.49+.29*cos(a),1.19*sin(a),1.63+i%3*.58,1.19*cos(a),.053,.57,i%2?0xffffa7:0xff7741,6.1)
  }
 };
 // Chaise utilisable, petit transistor, réserve de bois et mugs.
 const chairX=-3.37,chairZ=30.823,chairAngle=2.11;
 const chair=g(fixed,chairX,0,chairZ,chairAngle);
 const seat=wall(chairX,chairZ,.62,.56,.63,'sofa',chairAngle-PI);
 wall(chairX-.49,chairZ+.29,.66,.095,1.67,'wood',chairAngle-PI);
 b(chair,0xbe3740,0,.622,0,1.27,.116,1.07);
 b(chair,0xc33c42,0,1.268,-.603,1.233,.77,.11,0,-.143);
 b(chair,0xe56450,0,1.664,-.657,1.28,.074,.133,0,-.143);
 for(const a of [-1,1]){
  for(const k of [-1,1])line(chair,iron,.57*a,.032,.497*k,.59*a,.655,-.48*k,.047);
  line(chair,iron,.61*a,.647,-.493,.61*a,1.739,-.684,.05);
  cyl(chair,0xdea054,.61*a,1.74,-.684,.059,.069);
  b(chair,grain,a*.655,.814,0,.16,.087,.973)
 }
 b(layers[3],0x475786,chairX,.774,chairZ,.97,.135,1.07,0,0,chairAngle);
 crate(fixed,-4.76,.04,30.16,.87);wall(-4.76,30.16,.46,.46,1.286);
 function radio(parent,x,y,z){
  const r=g(parent,x,y,z,PI+.37);
  b(r,bark,0,.216,0,.643,.42,.268);
  b(r,0xc69064,0,.216,.147,.584,.37,.036);
  b(r,iron,-.098,.213,.171,.312,.286,.043);
  for(let k=0;k<5;k++)b(r,0x8b6965,-.098,.12+k*.044,.199,.26,.017,.031);
  b(r,lit,.155,.31,.169,.127,.069,.032);
  dot(r,0xffac49,.157,.148,.194,.073);
  line(r,tin,.24,.411,0,.39,.933,0,.018);
  dot(r,iron,.39,.933,0,.035)
 }
 radio(fixed,-4.74,.808,30.2);
 for(let k=0;k<3;k++){
  const x=-4.89+.31*(k%2)+.16*Math.floor(k/2),y=.15+Math.floor(k/2)*.251;
  line(fixed,wood,x,y,29.24,x+.19,y,28.46,.17,.154,7);
  line(fixed,grain,x+.19,y,28.46,x+.198,y,28.438,.133,.124,7)
 }
 for(let i=0;i<4;i++){
   const x=4.62+sin(i*1.81)*.27,z=30.58+i*.21;
   cyl(fixed,tin,x,.158,z,.111,.276);cyl(fixed,i%2?0xad3f3c:0xdb945a,x,.16,z,.118,.181)
 }
 crate(layers[2],-3.85,.026,32.45,1.13);
 cyl(layers[2],0x578ca6,-3.85,1.171,32.22,.136,.281);
 cyl(layers[2],0x502634,-3.85,1.317,32.22,.112,.024);arc(layers[2],0x578ca6,-3.69,1.18,32.22,.095,.028);
 // Corde à linge, fanions en laine et guirlande qui apparaît après dix quêtes.
 const clothes=[];
 const cord=(p,u,y)=>[-5.58+u*5.35,y-.42*sin(u*PI),33.48-u*.31];
 for(const a of [0,1]){
  const [x,,z]=cord(null,a,0);
  cyl(fixed,wood,x,1.66,z,.105,3.46);cyl(fixed,snow,x,3.411,z,.148,.104);
  for(let i=0;i<2;i++)cyl(fixed,rope,x,3.183+i*.085,z,.115,.066);
  wall(x,z,.11,.11,3.39)
 }
 for(let i=0;i<14;i++){
  const u=i/14;
  for(const [j,h] of [[fixed,3.22],[layers[1],1.987]])line(j,bark,...cord(null,u,h),...cord(null,u+1/14,h),.017);
  if(i)dot(layers[1],i%2?lit:flame,...cord(null,u,1.886),.064,.093,.063)
 }
 for(const [i,u] of [.21,.315,.68].entries()){
  const cloth=g(root,...cord(null,u,3.22)),scarf=i===2;
  b(cloth,grain,0,.032,0,.076,.152,.073);
  if(scarf){
    b(cloth,0xa22c45,0,-.556,0,.52,1.11,.089);
    for(let i=0;i<5;i++)b(cloth,0xe2684f,0,-.11-i*.21,-.055,.513,.088,.035);
    for(let i=0;i<6;i++)b(cloth,0x80334f,i*.087-.218,-1.163,0,.052,.13,.06)
  }else{
    b(cloth,0xffdaa1,0,-.289,0,.241,.598,.103);b(cloth,0xffdaa1,.061,-.606,0,.365,.168,.113);
    b(cloth,0xbf4737,0,-.084,-.057,.248,.085,.027);
    b(cloth,0xc25c47,.196,-.6,0,.113,.175,.133)
  }
  bake(cloth);clothes.push(cloth)
 }
 // L’abri en bois conserve l’entrée de toile et son interaction à tous les rangs.
 for(const a of [-1,1]){
   const x=tx+a*2.23;
   line(layers[4],0xdd992d,x,.132,front-.05,tx,3.413,front-.05,.093);
   cyl(layers[5],wood,x,1.683,front-.32,.089,3.47);
   for(let j=0;j<9;j++)b(layers[6],j%2?wood:0xb97650,x,.183+.345*j,tz,.193,.333,4.14);
   b(layers[6],snow,x,3.284,tz,.318,.24,4.155);
   for(let k=0;k<2;k++)b(layers[6],grain,x,1.585,tz+(k?2.061:-2.061),.283,3.27,.256)
 }
 b(layers[5],0xbe463b,tx,3.425,front,4.76,.124,1.276,0,-.173);
 b(layers[5],snow,tx,3.537,front,4.803,.132,1.292,0,-.166);
 for(let k=0;k<11;k++)b(layers[5],k%2?0xb94039:0xffcea5,tx-2.16+.432*k,3.204,front-.661,.424,.219,.106);
 b(layers[6],wood,tx,3.57,tz,4.97,.242,4.53);b(layers[6],snow,tx,3.766,tz,5.15,.202,4.72);
 for(let k=-2;k<=2;k++)dot(layers[6],lit,tx+k,3.504,front-.53,.073);
 bake(fixed);layers.forEach(bake);
 // Trois médaillons réutilisables. Le dessin ne change que lorsque le lot
 // ou le statut d'une quête change, y compris au retour d'un intérieur.
 const notice=g(root,-4.88,0,30.655,PI+.235);
 const frame=g(notice);
 wall(-4.88,30.655,1.08,.069,2.52,'wood',.235);
 for(const side of [-1,1]){
   b(frame,bark,side*1.034,1.21,0,.108,2.4,.108);
   b(frame,grain,side*1.034,2.284,.034,.14,.08,.14);
   b(frame,snow,side*1.034,2.528,0,.239,.132,.231)
 }
 b(frame,wood,0,2.35,0,2.43,.178,.156);
 b(frame,snow,0,2.465,0,2.49,.119,.206);
 for(let k=0;k<8;k++)dot(frame,snow,-1.118+k*.317,2.49,-.007,.176,.059+.014*cos(k),.111);
 const seals=[];
 for(let i=0;i<3;i++){
   const x=(i-1)*.656,pendant=g(notice,x,2.285,.123);
   arc(frame,rope,x,2.275,.114,.065,.016);
   const medal=g(pendant,0,-.389,.003);
   b(medal,bark,0,0,0,.592,.584,.082);b(medal,grain,0,0,.043,.562,.554,.044);
   b(medal,snow,0,.273,.017,.594,.066,.136);
   bake(medal);
   const tag=document.createElement('canvas');tag.width=tag.height=20;
   const texture=new T.CanvasTexture(tag);
   texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.NearestFilter;texture.generateMipmaps=false;
   const mt=new T.MeshBasicMaterial({map:texture});
   mesh(pendant,new T.PlaneGeometry(.486,.486),mt,0,-.392,.075);
   const bead=gem(pendant,glow(0xffcf54),0,-.733,.023,.059,.091,.044);
   seals.push({tag,texture,pendant,bead,previous:'',swing:0})
 }
 bake(frame);
 const dialLight=dot(root,lit,-5.012,1.115,30.082,.041);
 let version=-1;
 function tokens(t,dt){
   const dirty=version!==daily.serial;version=daily.serial;
   for(let i=0;i<3;i++){
     const badge=seals[i];
     if(dirty){
       const row=daily.data.rows[i],q=row&&CarnetCesar.byCode.get(row.code);
       const done=q&&row.n>=q.goal,value=done?'check':q?.zone||'carnet',id=value+'_'+q?.code;
       if(id!==badge.previous){
         badge.swing=badge.previous?1:0;badge.previous=id;badge.bead.visible=!!done;
         CesarPixels.canvas(badge.tag,value);
         const ctx=badge.tag.getContext('2d');
         ctx.globalCompositeOperation='destination-over';
         ctx.fillStyle=done?'#aaf191':q?CesarPixels.pale[q.tier]:'#f9dfa6';ctx.fillRect(0,0,20,20);
         badge.texture.needsUpdate=true
       }
     }
     badge.swing=max(0,badge.swing-1.25*dt);
     badge.pendant.rotation.z=.049*sin(t*2.7+.66*i)+.23*badge.swing*sin(badge.swing*PI*3);
     badge.pendant.rotation.x=.066*sin(t*2+.63*i)+.21*badge.swing
   }
 }
 // Parcourir les emplacements du tableau, même si une quête se
 // termine entre deux écoutes. Un nouveau lot repart à gauche.
 const receiver=new T.Vector3(-4.74,H+1.96,30.2);
 const waves=g(root,-4.74,1.311,30.2,PI+.37);
 const pulses=[0,1,2].map(j=>arc(waves,lit,0,0,0,.21,.019,PI*.55));
 const radioSlot={garden:true,kind:'radio',x:-4.74,z:30.2,lift:H+2.335};
 let voice=null,lastTune=-100,nextQuest=0,lot=-1;
 function announcement(){
   const rows=daily.data.rows;
   if(!rows.length)return 'Demande tes trois quêtes à César, près de la tente !';
   if(lot!==daily.batch){lot=daily.batch;nextQuest=0}
   for(let j=0;j<rows.length;j++){
     const row=rows[nextQuest];
     nextQuest=(nextQuest+1)%rows.length;
     const goal=CarnetCesar.byCode.get(row.code);
     if(row.n>=goal.goal)continue;
     const progress=goal.goal>1?' · '+Math.floor(row.n)+'/'+goal.goal:'';
     return goal.label+progress+' · +'+goal.pay+' pièces'
   }
   return 'Trois quêtes terminées ! Bravo, Amber !'
 }
 function radioNear(p){
   if(!p.grounded||p.smash||p.chair||Math.abs(p.y-H)>1.21)return false;
   const d=hypot(p.x+4.74,p.z-30.2);
   return d<2.07&&(!chairNear(p)||d+.03<hypot(p.x-chairX,p.z-chairZ))
 }
 function listen(){
   if(lastTime-lastTune<.53)return true;
   voice??=newRadio();
   voice.say(announcement());
   lastTune=lastTime;audio.fx('dial');
   return true
 }
 let lastTime=0;
 function broadcast(p,t,dt,quiet){
   lastTime=t;
   if(quiet||hypot(p.x+4.74,p.z-30.2)>5.7)hush();
   if(voice?.active)voice.tick(dt,receiver);
   const age=t-lastTune;
   const live=!!voice?.active;
   dialLight.visible=live&&sin(t*16)>-.41;
   waves.visible=live;
   if(live)for(const [k,pulse] of pulses.entries()){
     const u=(age*1.013+k/3)%1;
     pulse.rotation.z=.22*PI;
     pulse.scale.setScalar((.092+.37*u)*Math.sqrt(sin(PI*u)))
   }
 }
 function hush(){voice?.clear();waves.visible=dialLight.visible=false}
 const table=wall(-3.85,32.45,.594,.584,.04);
 let previous=-1,raised=0,lastOpen=-1;
 function tick(p,t,dt,open,title,quiet){
   broadcast(p,t,dt,title||quiet);
   const level=daily.level();
   if(previous!==level){
    for(let j=0;j<layers.length;j++)layers[j].visible=j<level;
    door.top=H+(level>=7?3.86:.08);door.roof=level>=7?0:3.16;
    table.top=H+(level>=3?1.033:-1);table.bottom=table.top-1.22;
    if(previous>=0&&level>previous)raised=1;
    previous=level
   }
   const d=hypot(p.x,p.z-31);
   root.visible=d<43&&!title;
   if(!root.visible)return;
   tokens(t,dt);
   if(lastOpen!==open){lastOpen=open;setOpen(open)}
   if(raised>0&&level){
    raised=max(0,raised-dt*1.8);
    layers[level-1].scale.y=1+.1*sin(raised*PI*2)
   }
   const u=1+.051*sin(17*t)+.06*sin(9*t+.28),wet=t<dampened;
   warmth+=((wet?.27:1)-warmth)*(1-Math.exp(-(wet?10:4)*dt));
   glint.material.opacity=.46*u*warmth;heat.opacity=(.16+.49*warmth)*u;
   flames.forEach((f,i)=>{
    f.scale.y=warmth*(.57+.35*sin(t*6+i*1.841)+.17*sin(t*12+i)+.09*(i%4));
    f.rotation.z=.188*sin(t*4+i);f.rotation.y=i+t*.49
   });
   motes.forEach((f,i)=>{
    const a=(t*(.53+.071*(i%4))+i*.22)%1;
    f.position.set(.33*sin(i*47+a*3)+.29*a*a,1.341+a*(1.46+i%4*.186),cos(i*17+a)*.34);
    f.scale.setScalar(warmth*.039*sin(PI*a));f.rotation.z=t*4+i
   });
   wisps.forEach((f,i)=>{
    const a=(t*.395+.2*i)%1;
    f.position.set(.18*sin(a*7)+a*a*.987,1.71+a*2.66,.25*sin(i+a));
    f.scale.setScalar((.57-.313*warmth)*sin(PI*a));f.rotation.y=i+t
   });
   clothes.forEach((c,i)=>{c.rotation.x=.114*sin(t*2.1+i)+.06*cos(t*4+i);c.rotation.z=.061*sin(t*1.76+i)});
   if(d<9.5&&t>crackle){crackle=t+.46+Math.random()*1.34;audio.fx('tison',1-d/10)}
 }
 function chairNear(p){return p.grounded&&hypot(p.x-chairX,p.z-chairZ)<1.76&&p.y<1.37}
 return {art,tx,front,H,root,seat,tick,get listening(){return !!voice?.active},radioSlot,radioNear,listen,hush,chairNear,sit:p=>benches.use(p,seat)}
}
