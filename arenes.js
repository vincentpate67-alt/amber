'use strict';
// Arènes originales. Le sol de jeu fait 25 m de diamètre, ce qui laisse
// à la caméra la même marge pour un saut retourné dans chaque monde.
function AmberArene(T,B,scene,b){
 const {sin,cos,hypot,PI,max,min}=Math;
 const {group,cyl,ball,stone,beam,box,facet,band,disk,mat,bake,paint,panel,textPlate,pool,day}=B;
 const rand=B.rng(255+b.id*23),root=group(scene),stage=group(root),dancers=[];
 const margin=[15.76,15.77,15.43,16.536,15.466][b.id];
 const room=SnowMotion.world(true,23.14);
 const palette=[
  [0x424999,0xff9790,0x4a4b83,0x797eab,0xffda73,0x846392],
  [0x489fd8,0xffc885,0xd18c52,0xf1ba6d,0xffec94,0xffce88],
  [0x4393d9,0xffd9d3,0x639e71,0xa0cb6e,0xfffbaf,0xcbdaff],
  [0x334983,0xffa790,0x623e43,0xac7352,0xf3c874,0xabadce],
  [0x605681,0xf6b68c,0x5b4558,0x9a7675,0xffe6a0,0xc58b77]
 ][b.id];
 const [sky,horizon,base,light,gold,haze]=palette;
 const fog=new T.Fog(haze,18,59);
 const ink=0x25223e,white=0xffefdf,coral=0xed4955,lemon=0xffbe35,rose=0xff93ad,teal=0x158581;
 const side=[-1,1],circle=(a,r)=>[r*sin(a),-r*cos(a)];
 const at=(p,a,r,y=0)=>{const [x,z]=circle(a,r),o=group(p,x,y,z);o.rotation.y=-a;return o};
 const css=c=>'#'+c.toString(16).padStart(6,'0');
 day(root,b.id===0?0xcbd8ff:0xfffaff,b.id===3?0xffc1bd:0xffd1c5,1.724,0xffdfa6,1.736,[4,8,2]);
 const backdrop=paint(4,128,c=>{
  const g=c.createLinearGradient(0,21,0,66);g.addColorStop(0,css(sky));g.addColorStop(1,css(horizon));
  c.fillStyle=g;c.fillRect(0,0,4,128);
 });
 backdrop.side=T.BackSide;backdrop.fog=false;
 const dome=B.mesh(stage,new T.SphereGeometry(89,36,26),backdrop,0,-1,0,1,1,1,false);
 dome.renderOrder=-2;
 if(b.id!==4){
  const sun=at(root,-.624,43,9.256);
  const c=mat(0xffedb5,false);c.fog=false;
  cyl(sun,c,0,0,0,3.966,.178,1,28).rotation.x=PI/2;
  const halo=pool(sun,0,0,.1,18,18,0xffdf8d,.595,true,true);halo.material.fog=false;
  for(let i=0;i<28;i++){
   const h=7.176+rand()*9.151;
   const cloud=at(root,rand()*PI*2,36+rand()*14,h);cloud.scale.setScalar(.79+.616*rand());
   for(let j=0;j<4;j++)ball(cloud,i%3?0xffecd4:0xd9cef0,(j-1.5)*1.619,rand()*.811,0,2.911,.52+rand()*.576,1.319);
   bake(cloud);
   dancers.push(t=>{cloud.position.x=sin(cloud.rotation.y)*-40+1.182*sin(t*.25+i)});
  }
 }
 for(let i=0;i<36;i++){
  const a=i*PI/18,[x,z]=circle(a,13.105);
  room.add(x,z,1.21,.288,-1,22.996,-a,false,'limit');
 }
 // La caméra peut passer au-dessus de la bordure basse, le joueur garde
 // un mur praticable pour rebondir. Les coulisses restent à bonne distance.
 room.orbit=(x,y,z,dx,dy,dz,maxD)=>{
  let limit=maxD;
  if(dy<0)limit=min(limit,(y-.214)/-dy);
  for(let u=.25;u<limit;u+=.143){
   const h=y+dy*u,r=hypot(x+dx*u,z+dz*u);
   if(r>margin||r>12.66&&h<1.461)return max(.216,u-.234);
  }
  return max(.219,limit);
 };
 disk(stage,base,0,-.344,0,13.34,.687,72);
 function post(h,c){
  facet(h,c,0,.427,0,.231,.901,.219,'cut');
  facet(h,gold,0,.893,0,.254,.109,.254,'bevel');
 }
 function rail(y,c,posts,ring=true){
  if(ring)band(stage,gold,0,.035,0,12.377,.075);
  for(let j=0;j<posts;j++){
   const a=j*PI*2/posts,r=12.934;
   const h=at(stage,a,r);
   post(h,c);const [x,z]=circle(a,r),[q,w]=circle(a+PI*2/posts,r);
   for(const H of [.299,.793])beam(stage,c,[x,H+y,z],[q,H+y,w],.136);
  }
 }
 function paving(width,unit,tones){
  const cells=Math.ceil(12.81/unit);
  for(let i=-cells;i<=cells;i++)for(let j=-cells;j<=cells;j++){
   if(hypot(i*width,j*unit)>13.266)continue;
   box(stage,tones[Math.floor(rand()*tones.length)],i*width,-.051,j*unit,width-.034,.121,unit-.032);
  }
 }
 function wheel(c,x,y,z,r){
  const g=group(root,x,y,z);g.rotation.z=rand()*6.28;
  B.ring(g,c,0,0,0,r,.097);
  for(let i=0;i<6;i++)box(g,c,0,0,0,.08,2*r,.084,i*PI/6);
  cyl(g,gold,0,0,.029,.151,.22,1,8).rotation.x=PI/2;
  bake(g);dancers.push((t,dt)=>g.rotation.z+=dt*.732);return g;
 }
 // Une seule texture et une seule géométrie pour les 44 enseignes de la rue.
 // On calcule les quatre coins sur la façade, avant de regrouper les murs.
 function shopSigns(){
  const titles=['奶茶店','咖啡馆','音乐厅','夜市街','鲜花店','拉面馆','水果店','点心铺','美食街','茶叶店','小书店'];
  const colors=['#ff8a91','#65eceb','#ffbf4b'];
  const signs=paint(1056,288,ctx=>{
   ctx.textAlign='center';ctx.textBaseline='middle';
   for(let i=0;i<22;i++){
    const name=titles[i%11],x=i%11*96,y=i<11?0:144;
    ctx.fillStyle='#422440';ctx.fillRect(x,y,96,39);
    ctx.fillStyle=colors[i%3];
    ctx.font='bold 27px "Microsoft YaHei",sans-serif';
    ctx.fillText(name,x+48,y+19,91);
    for(let n=0;n<3;n++)ctx.fillText(name[n],x+17,y+57+n*34,32);
   }
  });
  const position=[],coord=[],indices=[],v=new T.Vector3();
  function plate(h,x,y,z,w,k,u,t,a,b){
   h.updateMatrix();
   const j=position.length/3;
   for(const [dx,dy] of [[0,0],[1,0],[1,1],[0,1]]){
    v.set(x+w*(dx-.5),y+k*(dy-.5),z).applyMatrix4(h.matrix);
    position.push(v.x,v.y,v.z);
    coord.push((u+.5+(a-1)*dx)/1056,1-(t+.5+(b-1)*(1-dy))/288);
   }
   indices.push(j,j+1,j+2,j,j+2,j+3);
  }
  function letter(h,i){
   const u=i%11*96,v=i<11?0:144;
   plate(h,.024,4.117,3.188,2.967,1.091,u,v,96,39);
   plate(h,-2.679,5.746,3.432,.838,3.392,u,v+40,34,103);
  }
  function finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(coord,2));geo.setIndex(indices);
   root.add(new T.Mesh(geo,signs));
  }
  return {letter,finish};
 }
 // I. Une avenue au crépuscule. La foule réagit au rythme du duel.
 function city(){
  paving(1.48,1.48,[0x777e9b,0x7d84a2,0x7882a6,0x75849e]);
  rail(0,0x9f3045,24);
  for(const s of side){
   for(let j=0;j<11;j++)box(stage,0xc3b9c9,(j-5)*1.404,.014,s*8.224,.85,.009,1.63);
   for(let j=0;j<2;j++)box(stage,0xd9ac68,s*(8.188+j*.179),.012,0,.085,.011,14.792);
  }
  for(const r of [2.91,3.181,6.12,10.38])band(stage,r<4?0xf9b352:0x9db4df,0,.029,0,r,.059);
  for(let i=0;i<8;i++){
   const h=at(stage,i*PI/4,2.018,.027);
   box(h,0xc58d57,0,0,0,.644,.023,.644).rotation.y=PI/4;
  }
  disk(stage,0x4a4569,0,-.56,0,40,.786,42);
  // Façades en gradins, enseignes au néon, loggias et lanternes à pompon.
  const signs=shopSigns();
  for(let i=0;i<22;i++){
   const a=i*PI/11,h=at(stage,a,22.141),height=6.9+rand()*10.871;
   const c=[0x55486a,0x343b68,0x92435c,0xb85d57][i%4];
   const sign=[0xff8a91,0x65eceb,0xffbf4b][i%3];
   box(h,c,0,height*.44,0,6.218,height,5.854);
   for(let j=0;j<4;j++){
    box(h,0x211e43,-2.163+j*1.393,1.582,2.944,1.211,3.265,.188);
    box(h,mat(j===1?0xffc67f:0xf78355,false),-2.161+j*1.39,1.637,3.06,1.012,2.784,.085);
   }
   for(let n=0;n<3;n++)box(h,n?0x9e2941:0x612439,0,3.211+n*.184,3.094,6.063,.226,2.007-n*.484);
   signs.letter(h,i);
   for(let j=0;j<4;j++){
    const u=j*1.39-2.161;
    const door=j===i%4,th=door?.462:.93;
    box(h,0x552639,u,th*.442,3.134,1.2,th,.067);
    box(h,0x693757,u,2.707,3.137,1.133,.059,.055);
    box(h,0x7d333e,u,1.791,3.14,.043,2.17,.08);
    if(door){
     for(const s of side)box(h,lemon,u+s*.14,1.286,3.214,.047,.426,.057);
    }else{
     for(let k=0;k<4;k++){
      const bowl=group(h,u+(k-1.5)*.212,th+.024,3.2);
      box(bowl,k%2?0xb13c48:0xffe6ad,0,0,0,.161,.149,.153);
      box(bowl,ink,0,.092,0,.191,.039,.17);
     }
    }
   }
   for(let j=0;j<5;j++)for(let y=5.354;y<height*.91;y+=1.638){
    box(h,mat(rand()>.59?0xffc276:0x555589,false),j*1.1-2.19,y,3.033,.819,.986,.135);
    box(h,ink,j*1.1-2.19,y+.135,3.121,.877,.052,.044);
   }
   box(h,ink,-2.673,5.746,3.203,.981,4.038,.386);
   for(const s of side)box(h,mat(sign,false),-2.673+.432*s,5.746,3.428,.047,3.937,.059);
   for(const s of side){
    const l=group(h,2.182*s,3.232,3.72);
    cyl(l,coral,0,-.491,0,.36,.764,.972,8,false);
    for(const sy of side)cyl(l,lemon,0,-.491+sy*.374,0,.283,.119,1,8,false);
    cyl(l,coral,0,-1.131,0,.04,.45,1,6);
   }
   const back=at(stage,a+.124,31.556),H=height*1.8;
   box(back,0x434974,0,H*.5,0,7.313,H,6.586);
   for(let j=0;j<H*.5;j++)box(back,mat(j%2?0xa9d2fa:0xb689de,false),0,1+j*1.877,3.346,6.526,.317,.113);
  }
  signs.finish();
  for(let j=0;j<12;j++){
   const a=PI*j/6,lantern=group(root);
   const [x,z]=circle(a,16.985),[X,Z]=circle(a+PI/6,16.985);
   beam(stage,ink,[x,0,z],[x,5.946,z],.217);
   for(const s of side)beam(stage,0x473047,[s===1?x:X,5.774,s===1?z:Z],[(x+X)/2,4.885,(z+Z)/2],.053);
   for(let n=0;n<5;n++){
    const u=.1+.2*n;
    const k=group(lantern,x+(X-x)*u,4.612+1.794*Math.abs(u-.5),z+(Z-z)*u);
    ball(k,n%2?0xff6648:0xffaf39,0,0,0,.324,.388,.324,false);
    for(const s of side)cyl(k,lemon,0,s*.341,0,.198,.067,1,8,false);
    cyl(k,coral,0,-.5,0,.041,.294,1,6);
   }
   // Les coordonnées de la guirlande sont mondiales.
   bake(lantern);
   dancers.push(t=>{lantern.position.y=.118*sin(t*2.479+j)});
  }
  for(let j=0;j<36;j++){
   const person=group(root),c=[0x21527d,0xcc3d49,0x2a917a,0xe39243,0x8e5399][j%5];
   for(const s of side){
    box(person,ink,.125*s,.349,0,.182,.651,.204);
    box(person,j%3?0x493040:0xffdc98,.128*s,.104,.041,.201,.19,.346);
   }
   if(j%4===0){
    cyl(person,0xffe2aa,0,1.296,0,.291,.127,.972,7);
    box(person,0xffe2aa,.131,1.148,.276,.119,.336,.074);
   }
   facet(person,c,0,.926,0,.579,.746,.511);
   ball(person,0xeead76,0,1.552,0,.354,.386,.327);
   ball(person,j%3?ink:coral,0,1.737,-.068,.378,.281,.387);
   for(const s of side){
     box(person,ink,.097*s,1.559,.302,.044,.058,.027);
     beam(person,c,[s*.224,1.149,0],[s*.382,.889,.143],.133);
     ball(person,0xeead76,s*.381,.934,.131,.098);
    }
    if(j%3===0)box(person,mat(j%2?0x56eeff:0xff7ea7,false),-.397,1.171,.181,.113,.564,.098,-.212);
   bake(person);
   dancers.push((t,dt,f)=>{
    const a=PI*j/18+.096*sin(t*.46+j*27),r=16.722+.842*(j%3);
    const cheer=f.stage==='won'||f.stage==='stagger'||f.stage==='phase'||f.boost>0;
    const jump=cheer?.511: f.stage==='cast'?.274:.073;
    person.position.set(sin(a)*r,-.062+jump*absSin(t*6+j*.881),-cos(a)*r);
    person.rotation.z=(cheer?.312:.074)*sin(t*5.16+j*1.102);
    person.rotation.y=-a+.729*sin(t*.46+j*27);
   });
  }
 }
 const absSin=x=>Math.abs(sin(x));
 // II. Ballons captifs, baobabs, fanions et grandes dunes couleur de miel.
 function desert(){
  disk(stage,0xc2834d,0,-.975,0,62,1.158,44);
  disk(stage,0xe9a962,0,.001,0,12.855,.022,64);
  for(let i=0;i<292;i++){
   const [x,z]=circle(rand()*6.283,sqrtRand()*12.664);
   stone(stage,i%2?0xd89a54:0xf9bd79,x,.013,z,.086+rand()*.332,.013,.046+rand()*.113).rotation.y=-.566;
  }
  for(const r of [2.91,3.239,9.79,12.29])band(stage,0xfbe0a4,0,.032,0,r,.051);
  for(let i=0;i<52;i++){
   const d=at(stage,PI*i/26,12.577,.134);
   facet(d,i%2?0xc66f43:0xd98b50,0,0,0,1.482,.278,.476,'bevel',.14);
   box(d,i%3?cream():teal,0,.154,0,.215,.015,.215).rotation.y=PI/4;
  }
  for(let i=0;i<54;i++){
   const a=rand()*6.28,dist=20+rand()*19;
   const h=at(stage,a,dist);
   stone(h,i%3===0?0xd47e46:0xf1ad64,0,-2.262,0,9.785,rand()*8.61+2.331,4.918,1);
   if(i%4===0){
    const high=6.131+rand()*9.59;
    for(let j=0;j<4;j++)cyl(h,j%2?0xbe6235:0xb85b3c,0,high*(.125+j*.25),0,3.244-j*.376,high*.25,.913,7);
    cyl(h,0xf0af6c,0,high+.198,0,2.117,.494,1,7);
   }
  }
  for(let j=0;j<7;j++){
   const a=j*PI*2/7+.211,h=at(stage,a,21.383);
   h.scale.setScalar(.81+rand()*.577);
   cyl(h,0x985446,0,1.812,0,1.232,4.314,.659,7);
   for(let i=0;i<6;i++){
    const u=i*PI/3,r=i%2?1.579:2.273,y=4.359+rand()*1.739;
    beam(h,0x844743,[0,3.107,0],[r*sin(u),y,r*cos(u)],.392);
    stone(h,i%2?0x649148:0x95873e,r*sin(u),y,r*cos(u),1.974,.83,1.773,1);
    stone(h,i%2?0xa9b441:0xa8a344,r*sin(u),y+.394,r*cos(u),1.296,.594,1.628);
   }
   for(let i=0;i<5;i++){
    beam(h,0x894637,[0,.991,0],[1.774*sin(i*1.257),-.073,1.774*cos(i*1.257)],.334);
   }
  }
  for(let j=0;j<6;j++){
   const stall=at(stage,j*PI/3,17.985),cloth=[0xb13c38,0x176f70,0xdb5930][j%3];
   for(const s of side)for(const d of side)box(stall,0x73333b,s*2.166,1.477,d*.961,.154,3.861,.145);
   for(let i=0;i<9;i++){
    const x=(i-4)*.521,c=i%2?white:cloth;
    box(stall,c,x,3.206,0,.529,.134,2.898).rotation.x=.132;
    facet(stall,c,x,2.801,1.347,.521,.489,.171,'round');
    ball(stall,i%2?0x67a637:0x3c8739,x,1.044,.459,.262,.256,.268);
    for(let n=0;n<3;n++)B.ring(stall,0x264f3d,x,1.044,.459,.253,.086).rotation.y=n*1.036;
   }
   box(stall,0xad543a,0,.292,.377,4.32,.972,1.122);
   for(let j=0;j<3;j++)box(stall,0xd18c52,0,.177+j*.249,.944,4.188,.192,.075);
   if(j===0)textPlate(stall,'TURBO','#fffbd2',0,2.19,1.379,2.87,.661,'#293461',38);
   for(const s of side){
    const h=group(stall,s*2.88,.153,0);
    cyl(h,0xba5833,0,.276,0,.375,.748,1.26,9);cyl(h,0xe38444,0,.739,0,.461,.221,.64,9);
    cyl(h,teal,0,.436,0,.475,.114,1,9);
    for(let i=0;i<7;i++)stone(h,0x5ca149,0,.897,.107,.116,.844,.129).rotation.z=i*.361-1.153;
   }
  }
  for(let j=0;j<10;j++){
   const a=j*PI*.2,[x,z]=circle(a,17.35),[X,Z]=circle(a+PI*.2,17.35);
   cyl(stage,0x733d39,x,2.184,z,.073,4.815,1,6);
   beam(stage,0x604148,[x,4.361,z],[X,4.361,Z],.035);
   const rope=group(root);
   for(let k=1;k<11;k++){
    const v=k/11;
    const flap=cyl(rope,[coral,teal,white,lemon][(k+j)%4],x+(X-x)*v,4.075,z+(Z-z)*v,.009,.591,37,4);
    flap.scale.z=.018;flap.rotation.y=-a-PI*.1;
   }
   bake(rope);dancers.push(t=>{rope.rotation.z=.0116*sin(t*3.052+j)});
  }
  for(let j=0;j<5;j++){
   const h=at(root,j*PI*.427+.43,26.111);
   const c=[teal,coral,lemon][j%3];
   ball(h,c,0,0,0,1.787,2.317,1.787);
   cyl(h,white,0,-.294,0,1.754,.417,1,10);
   for(const s of side)beam(h,ink,[s*.493,-2.031,0],[s*.323,-2.997,0],.06);
   facet(h,0x744137,0,-3.15,0,1.023,.774,1.022,'bevel');
   bake(h);dancers.push(t=>h.position.y=8.581+sin(t*.411+j*2.36)*2.263);
  }
  function cream(){return 0xffc991}
 }
 const sqrtRand=()=>Math.sqrt(rand());
 // III. Les platebandes dérivent au-dessus de la mer de nuages.
 function skyGarden(){
  disk(stage,0x82bd62,0,0,0,12.79,.018,72);
  for(let i=0;i<137;i++){
   const [x,z]=circle(rand()*PI*2,sqrtRand()*12.638),s=.24+rand()*.612;
   stone(stage,i%2?0x8cc869:0x79b45a,x,.007,z,s,.02,s*.67);
  }
  for(let j=0;j<20;j++){
   const h=at(stage,j*PI*.1,11.971,.028);
   for(let i=0;i<4;i++)facet(h,i%3?0xffe6c6:0xcbcff3,(i-1.5)*.921,0,0,.891,.071,.752,'cut');
   if(j%2===0)for(let k=1;k<11;k++)stone(h,k%2?0xadc980:0x9aca79,0,0,k*.922,.532,.04,.361);
  }
  rail(0,0xffdb9f,28,false);
  for(const r of [2.767,3.051,8.739,11.45])band(stage,0xd4e99b,0,.069,0,r,.059);
  function petals(h,x,y,z,k,color){
   const flower=group(h,x,y,z);flower.scale.setScalar(k);
   for(let j=0;j<5;j++)ball(flower,color,.173*sin(j*1.257),.173*cos(j*1.257),0,.136,.139,.069);
   ball(flower,lemon,0,0,.08,.113);
  }
  for(let j=0;j<24;j++){
   const g=at(stage,j*PI/12,13.441);
   stone(g,0x3c9857,0,-.116,0,2.139,.787,.973,1);
   for(let i=0;i<5;i++){
    const x=(i-2)*.476,y=.61+.73*rand();
    beam(g,0x428f63,[x,.242,0],[x,y,.17],.068);
    petals(g,x,y,.169,.84+rand()*.38,[rose,white,0xff7143][(j+i)%3]);
   }
  }
  function island(h,s){
   h.scale.setScalar(s);
   cyl(h,0x687d8b,0,-1.62,0,1.413,3.088,2.882,9);
   cyl(h,0xbfa595,0,-.514,0,3.426,.81,1.254,9);
   cyl(h,0x8dcd60,0,-.148,0,4.291,.419,1.013,9);
   for(let i=0;i<9;i++){
    const d=at(h,i*.698,3.917);
    ball(d,0x44a359,0,-.254,0,1.323,.558,.623);
    for(let n=0;n<3;n++)stone(d,0x35957f,.081*n,-.673-n*.261,-.263,.113,.292,.169);
   }
  }
  for(let i=0;i<10;i++){
   const g=at(root,i*PI*.2,21.812+rand()*6.41);
   const v=i%3===0?2.141:.639;
   island(g,rand()*.412+.757);
   if(i%3===0){
    cyl(g,0xffedc9,0,2.11,0,2.063,4.229,.73,10);
    cyl(g,0xc0545a,0,5.194,0,2.288,2.094,0,10);
    facet(g,0x70444b,0,.926,1.923,.933,1.933,.233);
    for(const s of side)box(g,0x4ea2be,s*.651,2.518,1.687,.643,.835,.154);
    const blades=at(root,i*PI*.2,hypot(g.position.x,g.position.z)-1.941);
    for(let j=0;j<4;j++){
     const sail=group(blades);sail.rotation.z=j*PI*.5;
     box(sail,0x733945,0,1.913,0,.135,3.91,.121);
     for(let k=0;k<6;k++)box(sail,k%2?0xffdc92:white,.371,.923+k*.481,0,.686,.45,.096);
    }
    ball(blades,lemon,0,0,.123,.338);
    bake(blades);dancers.push((t,dt)=>{blades.position.y=g.position.y+4.042*g.scale.y;blades.rotation.z-=dt*.547});
   }else{
    for(let j=0;j<7;j++){
     const d=at(g,j*PI*2/7,2.293);
     const k=rand()+.54;d.scale.setScalar(k);
     if(i%2){
      cyl(d,0xff8c2f,0,.381,0,.19,1.366,2.47,8);
      for(const s of side)stone(d,0x30984b,s*.184,1.394,0,.208,.593,.233).rotation.z=-s*.586;
     }else{
      cyl(d,white,0,.433,0,.209,1.187,.618,8);
      stone(d,coral,0,1.061,0,.858,.581,.846,1);
      for(let j=0;j<3;j++)ball(d,white,.414*sin(j*2.091),1.523,.393*cos(j*2.091),.141);
     }
    }
   }
   for(let n=0;n<3;n++)cyl(g,n%2?0x57ccf6:0x9ae7fb,.419*(n-1),-5.581,4.1,.234,11.017,.94,6);
   bake(g);dancers.push(t=>g.position.y=v+1.516*sin(t*.366+i));
  }
  for(let j=0;j<10;j++){
   const a=j*PI*.2,h=at(root,a,14.911);
   ball(h,0x64364d,0,0,0,.089,.137,.26);
   const wings=side.map(s=>{const w=group(h);stone(w,j%2?0xff96c2:0xffec6c,.244*s,.024,0,.271,.05,.284);return w});
   dancers.push(t=>{
    h.position.y=2+sin(t*1.94+j*.842);
    h.position.x=16.581*sin(a+.075*t);h.position.z=-16.581*cos(a+.075*t);
    wings.forEach((v,i)=>v.rotation.z=(i?1:-1)*.92*sin(t*19+j));
   });
  }
  disk(stage,0xc5caff,0,-12.262,0,65,.61);
  for(let i=0;i<40;i++){
   const [x,z]=circle(i*PI/20,24+rand()*7.284);ball(stage,0xf6e3ff,x,-4.71,z,7.833,2.27*rand()+1.486,6.273);
  }
 }
 // IV. Ponton de la digue, ressac, phare et caisses d’eau de source.
 function coast(){
  for(let i=-21;i<=21;i++){
   const x=i*.598,h=Math.sqrt(13.167**2-x*x),tiles=Math.ceil(h*.463);
   for(let j=0;j<tiles;j++){
    const z=-h+(j+.5)*2*h/tiles;
    facet(stage,[0xb27355,0xad6b4c,0xa26655,0xb47c5e][(i+44+j)%4],x,-.021,z,.578,.106,2*h/tiles-.034,'cut',.064);
    for(const s of side)disk(stage,0x70494a,x,.039,z+s*(h/tiles-.174),.039,.014,5);
    box(stage,0x99594a,x+.13,.036,z,.025,.014,.672+rand());
   }
  }
  for(const r of [2.148,7.88,12.347])band(stage,0xe5bb90,0,.056,0,r,.097);
  for(let i=0;i<24;i++){
   const g=at(stage,i*PI/12,13.181);
   cyl(g,0x5e3a39,0,.12,0,.212,2.127,1.128,8);
   for(let j=0;j<3;j++)cyl(g,0xd4a478,0,.227+j*.133,0,.253,.107,1,9);
   if(i%4===0){
    B.ring(g,coral,0,.832,.401,.38,.32);
    for(const s of side)for(const d of side)box(g,white,.271*s,.829+.268*d,.401,.255,.196,.231,-s*d*.78);
   }
   const [x,z]=circle(i*PI/12,13.18),[X,Z]=circle((i+1)*PI/12,13.18);
   for(const s of side)beam(stage,0xe9bb8a,[s>0?x:X,.827,s>0?z:Z],[(x+X)/2,.551,(z+Z)/2],.062);
  }
  disk(stage,0x2685ab,0,-1.456,0,66,.719,60);
  for(let j=0;j<180;j++){
   const g=at(stage,rand()*PI*2,13.38+rand()*22,-1.079);
   box(g,j%3?0x5ebbc5:0xbcebed,0,.019,0,.439+rand()*2.129,.018,.162);
  }
  for(let k=0;k<8;k++){
   const g=at(root,k*.785+.21,16.151,-1.328);
   for(let j=-4;j<=4;j++)ball(g,0x87dee3,j*.937,rand()*.275,0,1.21,.53,.713);
   bake(g);dancers.push(t=>g.position.y=-1.396+sin(t*1.83+k*1.741)*.309);
  }
  for(let i=0;i<23;i++){
   const h=at(stage,rand()*6.28,24+rand()*9.411);
   stone(h,0x55546b,0,-.478,0,5.51,2.28+rand()*5.086,4.889,1);
   if(i%3===0)stone(h,0x608675,0,1.377,0,4.437,2.864,3.966,1);
  }
  const light=at(stage,-.408,21.773);
  stone(light,0x5b4b64,0,-1,0,5.9,3.157,5.226,1);
  for(let i=0;i<5;i++)cyl(light,i%2?white:0xd54d47,0,2.372+i*1.552,0,2.168-i*.18,1.564,.921,12);
  cyl(light,ink,0,9.444,0,1.889,.521,1,12);
  cyl(light,0xffdb77,0,10.597,0,1.033,1.996,1,12,false);
  for(let i=0;i<8;i++)box(light,ink,sin(i*.785)*1.046,10.596,cos(i*.785)*1.046,.102,2.266,.101);
  cyl(light,coral,0,12.038,0,1.629,1.261,.09,10);
  const lens=at(root,-.408,21.773,10.601);
  pool(lens,0,0,1.29,7.322,6.195,0xffbe66,.834,true,true);
  const halo=new T.MeshBasicMaterial({color:0xffe6a1,transparent:true,opacity:.137,depthWrite:false,blending:T.AdditiveBlending});
  cyl(lens,halo,0,0,6.349,.794,11.253,3.055,12).rotation.x=PI/2;
  dancers.push(t=>lens.rotation.y=t*.853);
  for(let j=0;j<4;j++){
   const g=at(root,j*PI*.54+.471,19.471);
   facet(g,0xb7333f,0,.343,0,5.418,1.132,2.578,'bevel');
   facet(g,white,0,1.227,0,2.677,1.564,1.819,'bevel');
   for(let i=0;i<3;i++)box(g,0x32577f,(i-1)*.774,1.609,.971,.503,.447,.116);
   box(g,ink,0,3.168,0,.148,4.72,.143);
   box(g,white,.962,4.858,0,1.855,1.207,.099);
   for(let k=0;k<5;k++)box(g,ink,.965,4.333+k*.257,.057,1.852,.124,.02);
   box(g,white,.465,5.089,.091,.891,.635,.019);
   for(let k=0;k<6;k++)box(g,ink,.231+(k%3)*.233,4.957+Math.floor(k/3)*.251,.116,.061,.16,.021);
   bake(g);dancers.push(t=>{g.position.y=-.936+.273*sin(t*1.611+j);g.rotation.z=.074*sin(t*1.211+5*j)});
  }
  for(const s of side){
   const h=at(stage,s*1.103,14.078);
   for(let i=-2;i<3;i++){
    const x=i*.735;box(h,0x804038,x,.414,0,.697,.883,.802);
    for(let n=-1;n<=1;n++)B.bottle(h,x+n*.212,1.014,.134,.734,true);
   }
   textPlate(h,'PLANCOËT','#f2ffe8',0,.581,.459,3.375,.873,'#23499a',36);
   const v=at(stage,2.793*s,17.716);
   for(let i=0;i<14;i++){
    const log=cyl(v,i%2?0x764239:0xab5e3f,0,.175+i*.355,0,.267,6.323,1,8);
    log.rotation.z=PI/2+.088*sin(i*3.455);
   }
   wheel(0x9c5e41,v.position.x,2.063,v.position.z-1.6,2.674);
   // Les bâtisseurs attendent au bord puis se mettent à couvert.
   const raft=at(root,s*.622,14.267);
   for(let i=-1;i<=1;i++)cyl(raft,0x824132,0,.117,i*.412,.253,3.126,1,9).rotation.z=PI/2;
   for(const x of [-1.046,1.046])beam(raft,0xbd8453,[x,.286,-.643],[x,.286,.64],.126);
   bake(raft);
   const scout=B.beaver(raft,0,.613,0,1.163);bake(scout);
   dancers.push(t=>{
    const f=t*1.126+s*1.73;
    raft.position.y=-.517+.136*sin(f);raft.rotation.z=.068*cos(f);
    scout.rotation.y=.344*sin(f*1.574)+s*.276;
    scout.position.y=.563+.124*sin(2*f)+.557*Math.max(0,sin(f*.74))**9;
   });
  }
  for(let i=0;i<8;i++){
   const gull=group(root);
   for(const s of side)beam(gull,white,[0,0,0],[.536*s,.264,0],.089,.164);
   ball(gull,white,0,0,0,.091,.099,.321);bake(gull);
   dancers.push(t=>{
    const a=t*.217+i*.74;gull.position.set(17.692*sin(a),6.3+1.732*cos(t*.721+i*4),17.812*cos(a));gull.rotation.y=a+PI/2;
   });
  }
 }
 // V. Amber se bat sur un cahier géant. Au fond, l’horloge et
 // le pendule continuent de fonctionner pendant l’interrogation.
 function laboratory(){
  box(stage,0x865241,0,-.489,0,36, .741,30);
  box(stage,0x82333e,0,-.171,0,27.319,.268,27.513);
  box(stage,0xffe6bc,0,-.035,0,27.125,.089,27.144);
  for(let i=-21;i<=21;i++){
   for(let j=0;j<2;j++){
    const c=i%4?0xd4cab9:0xa9bbc5;
    box(stage,c,j?0:i*.625,.018+j*.002,j?i*.625:0,j?27:.02,.004,j?.02:27);
   }
  }
  box(stage,0xe2756c,-8.712,.024,0,.048,.009,27.139);
  for(let j=-13;j<=13;j++){
   const h=B.ring(stage,0x827997,13.512,.027,j,.291,.156);h.rotation.y=0;
   disk(stage,ink,13.223,.022,j,.096,.041,12);
  }
  for(const r of [3.049,6.177,9.255,12.343])band(stage,0x806794,0,.046,0,r,.067);
  for(let j=0;j<48;j++){
   const h=at(stage,j*PI/24,12.112,.055);
   box(h,0x464475,0,0,0,.062,.015,j%4===0?.524:.241);
  }
  box(stage,0x625861,0,-6.84,0,58,.69,58);box(stage,0x544357,0,23.98,0,54,.581,55);
  for(let j=0;j<4;j++){
   const h=at(stage,j*PI*.5,25);
   box(h,0xffc583,0,8.225,0,52,30,.988);
   box(h,0x568577,0,-2.146,.398,51,14,.62);
   box(h,0x377067,0,5.008,.718,51,.317,.502);
   if(j===0||j===2){
    box(h,0x9d5033,0,7.718,1.31,29,12.871,.586);
    box(h,0x194248,0,7.813,1.727,28.164,11.882,.247);
    const m=paint(492,207,(c,w,t)=>{
     c.fillStyle='#fffdcd';c.font='36px Jersey, sans-serif';c.textAlign='center';
     c.fillText(j===0?'LEÇON DE FORCE':'PHYSIQUE   •   CHIMIE',w/2,43);
     c.fillRect(92,52,303,2);
     c.textAlign='left';c.font='27px Jersey, sans-serif';
     c.fillText('F = m × a',27,101);c.fillText('E = mc²',33,139);c.fillText('H₂O + ΔT',30,176);
     c.fillStyle='#ffbd68';c.fillText('20 / 20',342,166);
     c.strokeStyle='#d5fff3';c.lineWidth=2;
     for(let i=0;i<3;i++){c.beginPath();c.ellipse(237,126,60,21,Math.PI*i/3,0,Math.PI*2);c.stroke()}
     c.fillStyle='#e2fbef';c.fillRect(231,120,12,12);
     c.strokeStyle='#ff907c';c.beginPath();c.arc(386,161,49,-2.91,2.77);c.stroke();
     c.strokeStyle='#fff7d1';
     c.beginPath();c.moveTo(361,75);c.lineTo(421,116);c.lineTo(366,116);c.closePath();c.stroke();
    });
    panel(h,m,0,7.818,1.888,27.971,11.815);
    // Le cours change au rythme des phases. Seule la ligne du haut
    // est réécrite à chaque transition, sur la texture déjà chargée.
    const subjects=j===0?['LEÇON DE FORCE','CHOC THERMIQUE','EXAMEN FINAL']:['PHYSIQUE   •   CHIMIE','EAU   •   FEU','LE BRAS DE LEVIER'];
    let lastTopic=subjects[0];
    dancers.push((t,dt,f)=>{
     const next=f.stage==='won'?'MENTION TRÈS BIEN':f.stage==='lost'?'À REFAIRE !':
      f.stage==='rebirth'?(f.cinemaAge>1.92?'RATTRAPAGE':'MENTION TRÈS BIEN'):
      f.action==='pursuit'?'ÉBULLITION':
      f.weak?'POINT FAIBLE  ·  COU':
      f.stage==='windup'&&f.action==='neck'?'ÉCART LATÉRAL':subjects[f.phase-1];
     if(lastTopic===next)return;
     const c=m.map.image.getContext('2d');
     c.clearRect(0,0,492,50);
     c.fillStyle=f.stage==='won'?'#ffde68':f.phase===3?'#ffac80':'#ffffde';
     c.font='36px Jersey, sans-serif';c.textAlign='center';c.fillText(next,246,43,464);
     m.map.needsUpdate=true;lastTopic=next;
    });
    box(h,0x855047,0,1.673,2.461,29.266,.347,1.628);
    for(let i=0;i<5;i++)cyl(h,i%2?white:lemon,-11.34+i*3.546,2.019,2.527,.159,1.372,1,7).rotation.z=1.628;
    const clock=at(root,j*PI*.5,23.818,17.119);
    cyl(clock,ink,0,0,0,2.466,.646,1,32).rotation.x=PI/2;
    cyl(clock,white,0,0,.376,2.243,.186,1,32).rotation.x=PI/2;
    for(let i=0;i<12;i++){
     const a=i*PI/6;
     box(clock,ink,sin(a)*1.886,cos(a)*1.886,.52,.094,.317,.078,-a);
    }
    const needles=[0,1,2].map((k)=>{
     const g=group(clock,0,0,.591+k*.079),len=[1.178,1.652,1.89][k];
     box(g,k===2?coral:ink,0,len*.5,0,k===2?.07:.141,len,.071);return g;
    });
    dancers.push(t=>{
     const seconds=Date.now()/1000;
     needles[2].rotation.z=-Math.floor(seconds%60)*PI/30;
     needles[1].rotation.z=-(seconds%3600)*PI/1800;
     needles[0].rotation.z=-(new Date().getHours()%12+seconds%3600/3600)*PI/6;
    });
   }else{
    for(let i=0;i<5;i++){
     const x=(i-2)*9.215;
     box(h,mat(0xffedb5,false),x,10.96,.795,8.069,13.302,.44);
     box(h,0x88666f,x,10.944,1.272,.331,13.849,.531);
     for(const s of [-1,0,1])box(h,0xc1896b,x,10.97+5.546*s,1.27,8.159,.251,.426);
     pool(h,x,10.915,1.72,15.141,21.78,0xffd26c,.315,true,true);
    }
   }
  }
  for(const s of side){
   for(let i=-1;i<=1;i++){
    const x=18.713*s,z=i*9.268;
    box(stage,0x874934,x,.987,z,5.62,.532,7.113);
    for(const a of side)for(const d of side)box(stage,ink,x+2.436*a,-2.879,z+3.031*d,.279,7.887,.279);
    const flask=group(stage,x,1.291,z-1.339);
    cyl(flask,0xacd3dd,0,1.297,0,1.387,2.498,.276,10);
    cyl(flask,0x9bd5de,0,3.126,0,.389,1.154,1,10);
    cyl(flask,i===0?0x4383e8:s===1?0xcc4a70:0x5bc382,0,.712,0,1.423,1.429,.612,10);
    cyl(flask,white,0,3.786,0,.47,.194,1,10);
    for(let k=0;k<4;k++)box(flask,white,0,.291+k*.229,1.389-.094*k,.411,.052,.098);
    for(let k=0;k<5;k++)box(stage,[ink,white,coral,teal,lemon][k],x,1.461+.385*k,z+1.836,3.11,.378,2.49).rotation.y=.239*sin(k*2);
   }
   const pencil=group(stage,13.882*s,.381,1.345);
   cyl(pencil,s<0?lemon:coral,0,0,0,.573,18.673,1,6).rotation.x=PI/2;
   cyl(pencil,0xf5c587,0,0,10.218,.573,1.831,.22,6).rotation.x=PI/2;
   cyl(pencil,ink,0,0,11.351,.145,.466,0,6).rotation.x=PI/2;
   const pend=group(root,s*11,21.11,-17.817);
   cyl(pend,ink,0,-6.123,0,.064,12.335,1,8);ball(pend,lemon,0,-12.411,0,1.177);
   dancers.push(t=>pend.rotation.z=.327*sin(t*1.52+s*.6));
  }
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
   const x=j*14,z=i*13;
   box(stage,0x453951,x,19.832,z,8.972,.593,2.431);
   box(stage,mat(0xfff8cd,false),x,19.475,z,8.613,.153,2.25);
  }
 }
 [city,desert,skyGarden,coast,laboratory][b.id]();
 bake(stage);
 let delay=0,amb=0;
 function tick(t,dt,sparks,audio,f){
  for(const update of dancers)update(t,dt,f);
  delay-=dt;amb-=dt;
  if(amb<=0){audio.fx('arenaAir',b.id);amb=2.315+rand()*2.13}
  if(delay<=0){
   delay=.091;
   const x=rand()*25-12.5,z=rand()*25-12.5;
   if(b.id===0)sparks.bit(x,8.5,z,0xffb49d,.43,-1.682,.173,.077,5.04,.073,.491);
   else if(b.id===1)sparks.bit(-11.56,rand()*.791,z,0xffdc98,5.291,rand()*.241,.77,.053,3.15,.237);
   else if(b.id===2)sparks.bit(x,7.502,z,0xff9bba,.851,-1.083,.371,.095,5.71,.12,1.421);
   else if(b.id===3)sparks.bit(x,7.111,z,0xb7e6ff,1.821,-4.712,.16,.031,1.673,.7,3.279);
   else{
    sparks.bit(x,rand()*8,z,0xffe8b1,.208,-.139,.021,.049,4.27,0);
    if(f.phase>1)for(const s of side){
     const n=Math.floor(3*rand())-1;
     sparks.bit(18.713*s,5.104,9.268*n-1.339,n===0?0x64e4ff:0xff85ca,
      rand()-.5,1.733+rand(),rand()-.5,.127,2.447,.53);
    }
   }
  }
 }
 return {root,room,fog,tick};
}
