'use strict';
function AmberPassage(T,B,outside,plaza){
 const {sin,cos,PI}=Math,{group,stone,cyl,box,ball,cluster,gem,lamp,glint,facet,pool,mat,bake,rng}=B;
 const g=group(outside,0,0,-74),layer=group(g),rand=rng(1412),snow=0xffeeff,rock=0x5d5576;
 // Le sentier contourne le panneau des terrains des deux côtés.
 for(const s of [-1,1]){
  for(let i=0;i<15;i++){
   const j=i<7?i:6,z=34.55-i*.673;
   const x=s*(.47+2.661*sin(j/6*PI*.906));
   stone(layer,0xc0b0d1,x,.011,z,.349,.049,.309).rotation.y=i;
   if(i%3===0)stone(layer,snow,x,.046,z-.035,.242,.029,.234);
  }
  for(const z of [27.1,18.3,7.91]){
   const x=s*(z===18.3?1.846:2.144);
   lamp(layer,x,0,z,z===18.3?.55:.81,true);
   plaza.add(x,z-74,.129,0,-.18,z===18.3?1.364:1.946,0,true,'post');
  }
  for(let j=0;j<7;j++){
   const x=s*(j<3?2.459+j*.655:3.71+j*.763),h=j<3?3.2+rand()*1.7:2.673+rand()*1.455;
   const z=j<3?-.054:-2.06;
   const a=stone(layer,j%2?0x655b7b:0x736780,x,h*.341,z,1.089+j*.118,h*.833,1.564,1);
   a.rotation.z=(rand()-.5)*.394;
   ball(layer,snow,x,h*1.014,z,1.275+j*.124,.864,1.577);
  }
  for(let j=0;j<5;j++){
   const x=s*(2.576+j*.323),z=1.473+rand()*.466;
   ball(layer,j%2?snow:0x9389a5,x,.07,z,.92,.699+rand()*.4,.916);
   ball(layer,snow,x,.453,z,.881,.568,.848);
  }
  cluster(layer,0x55deff,s*1.964,.79,1.394,1.041);
  pool(layer,s*1.947,1.537,1.84,2.98,2.98,0x3adcff,.59,true,true);
  plaza.add(s*3.436,-74.13,1.73,1.727,-1,5.472,0,false,'stone');
  plaza.add(s*2.559,-72.095,.92,.664,-1,1.11,0,false,'stone');
  // Profondeur du passage derrière le seuil.
  for(let j=0;j<5;j++){
   stone(layer,0x3c385a+j*0x050408,s*1.937,1.64,-1.387-j*1.55,1.036,2.901,1.441);
   stone(layer,0x594461,s*.925,3.396,-1.377-j*1.528,2.214,.951,1.504);
  }
 }
 for(let i=0;i<28;i++){
  const z=i*.931;
  const x=(i%2?1:-1)*(.73+.106*rand());
  const a=stone(layer,0xb7abc1,x,.022,z,.449,.096,.337);a.rotation.y=rand()*3;
  stone(layer,snow,x,.066,z,.326,.065,.25).rotation.y=a.rotation.y;
 }
 for(let i=0;i<76;i++){
  const a=facet(layer,0xc7b8d0,.25*sin(i*.27)+.102*(i%2?1:-1),.012,-1.313+i*.354,.112,.017,.167,'cut');
  a.rotation.y=.23*sin(i*.27)+(i%2?.057:-.057);
 }
 for(let j=0;j<3;j++){
  const a=stone(layer,j===1?rock:0x74648a,(j-1)*1.944,3.988,-.333,2.444,1.384,2.134,1);
  a.rotation.z=(1-j)*.324;
  ball(layer,snow,(j-1)*2.035,4.902,-.172,2.693,.896,2.016);
 }
 // Arche taillée, givre et cinq petits joyaux assortis aux portes.
 for(let i=0;i<=10;i++){
  const a=PI*i/10,x=1.86*cos(a),y=1.728+1.463*sin(a);
  const piece=facet(layer,i%2?0x79708b:0x716584,x,y,1.234,.593,.564,.649,'bevel');
  piece.rotation.z=a;
  if(i<1||i>9)continue;
  if(i%2){
   const c=AmberGardiens[(9-i)/2].color;
   facet(layer,0xebad5b,x,y,1.619,.274,.274,.116,'cut').rotation.z=PI*.25;
   facet(layer,mat(c,false),x,y,1.687,.201,.201,.097,'gem').rotation.z=PI*.25;
  }else if(i>2&&i<8)ball(layer,snow,x,y+.183,1.433,.431,.129,.332);
 }
 for(let sign of [-1,1]){
  for(let n=0;n<3;n++)facet(layer,n===1?0x776b8d:0x695a78,sign*1.86,.268+n*.536,1.231,.568,.551,.648,'bevel');
  for(let n=0;n<4;n++){
   const j=sign*(3.32+n*.441);
   stone(layer,snow,j,3.911+.048*n,1.295,.531,.197,.405,1);
   cyl(layer,0xc0eaff,j,3.618-.102*sin(n*3.727),1.348,.008,.481+n*.106,10,6);
  }
  for(let n=0;n<4;n++)ball(layer,snow,sign*(1.734+n*.284),4.941+n*.147,1.365,.891,.517,.681);
  // Panneau de piste en bois sur le dernier lampadaire.
  const panel=group(layer,sign*2.15,1.034,7.956);panel.rotation.y=-sign*.191;
  facet(panel,0x552c42,0,0,.053,1.503,.534,.163,'bevel');
  box(panel,0x805047,0,0,.151,1.386,.409,.068);
  B.textPlate(panel,'REFUGE','#ffedb9',0,.007,.19,1.328,.381,'',39);
  ball(panel,snow,-.13,.263,.117,.679,.094,.143);
 }
 for(let i=0;i<7;i++){
  const x=i<4?-2.062-.203*i:2.112+.235*(i-4);
  cyl(layer,0xc4e4ff,x,3.568-rand()*.213,1.42,.012,.474+rand()*.728,8,5);
 }
 facet(layer,0x3c416b,0,4.094,1.447,2.612,1.482,.582,'round');
 facet(layer,0x4c6588,0,4.125,1.651,2.327,1.163,.257,'round');
 glint(layer,0,4.119,1.821,.59);
 const halo=pool(g,0,4.143,1.991,2.922,2.846,0x44ceff,.624,true,true);
 box(layer,0x584463,0,3.607,-3.94,4.19,1.486,6.037);
 for(let j=0;j<3;j++)box(layer,snow,0,.082+j*.121,-1.396-.586*j,2.79,.188,.602);
 box(layer,0xcbbfde,0,.197,-5.484,2.892,.55,6.392);
 for(const side of [-1,1]){
  lamp(layer,.727*side,.415,-2.899,.499);
  cluster(layer,0xf5a041,.875*side,.439,-4.508,.621);
 }
 box(layer,mat(0x5c3152,false),0,1.288,-5.844,3.635,3.473,.151);
 for(let i=0;i<5;i++){
  const w=2.947-.56*i;
  facet(layer,mat([0x784053,0xaf5151,0xe47549,0xff9a41,0xffc257][i],false),0,.543,-5.635+.069*i,w,2.573-i*.228,.174,'round');
 }
 for(let s of [-1,1]){
  for(let n=0;n<3;n++)stone(layer,0x514062,s*(.441+.275*n),.354,-4.226+sin(7*n)*.31,.327,.265+.086*n,.446);
  for(let n=0;n<4;n++)cyl(layer,0x694762,s*(.114+.211*n),2.711,-4.479,.013,.712-.347*cos(n*4.418),11,7);
 }
 stone(layer,0x782c38,0,.526,-4.459,.292,.138,.284);
 stone(layer,mat(0xffb837,false),0,.676,-4.455,.151,.314,.181);
 pool(layer,0,1.356,-3.944,5.671,6.077,0xff9931,.354,true,true);
 pool(layer,0,1.381,-1.932,3.143,3.222,0xff7231,.257,true,true);
 pool(layer,0,.096,-.986,2.4,3.642,0xffb345,.383,true);
 plaza.add(0,-75.394,1.892,.067,-.34,3.215,0,false,'stone');
 plaza.add(0,-74.63,2.717,1,3.148,5.617,0,false,'stone');
 const sparkle=group(g,0,0,1.973),stars=[];
 for(let i=0;i<13;i++){
  const a=group(sparkle);B.star(a,0,0,0,.068,0x95fbff);stars.push(a);
 }
 bake(layer);
 return t=>{
  halo.scale.setScalar(2.53+.31*sin(t*2.41));
  stars.forEach((s,i)=>{
   const u=(i*.382+t*.367)%1;
   s.position.set((i%2?1:-1)*(1.77+.323*sin(11*i+u*3)),1.09+u*1.42,.064*sin(i+u));
   s.scale.setScalar(.9*sin(PI*u)**2);
  });
 };
}

// Une seule soumission pour les débris, pépites, pétales et étincelles.
function AmberEtincelles(T,parent,cap=330){
 const particles=[],o=new T.Object3D(),color=new T.Color();
 const cloud=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),cap);
 cloud.instanceMatrix.setUsage(T.DynamicDrawUsage);cloud.frustumCulled=false;cloud.count=0;parent.add(cloud);
 let cursor=0;
 function bit(x,y,z,c,vx,vy,vz,size,life,gravity=8,elongation=1){
  let a=particles[cursor];if(!a)particles[cursor]=a={};
  cursor=(cursor+1)%cap;
  Object.assign(a,{x,y,z,c,vx,vy,vz,size,life,ttl:life,gravity,elongation});
 }
 function burst(x,y,z,c,n=18,k=3){
  for(let j=0;j<n;j++){
   const a=Math.random()*6.283,s=k*(.24+.77*Math.random());
   bit(x,y,z,j%4?c:0xfff6bd,Math.cos(a)*s,.832+Math.random()*k,Math.sin(a)*s,.045+Math.random()*.071,.322+Math.random()*.422);
  }
 }
 function update(dt){
  let i=0;
  for(const p of particles){
   if(p.life<=0)continue;
   p.life-=dt;if(p.life<=0)continue;
   p.x+=p.vx*dt;p.z+=p.vz*dt;p.vy-=p.gravity*dt;p.y+=p.vy*dt;
   const s=p.size*Math.min(1,p.life/p.ttl*2.14);
   o.position.set(p.x,p.y,p.z);o.scale.set(s,s*p.elongation,s*.85);
   o.rotation.set(p.life*6.6,p.x,p.z+p.life*4.6);o.updateMatrix();
   cloud.setColorAt(i,color.setHex(p.c));cloud.setMatrixAt(i++,o.matrix);
  }
  cloud.count=i;cloud.instanceMatrix.needsUpdate=true;if(i)cloud.instanceColor.needsUpdate=true;
 }
 return {burst,bit,update,clear(){cloud.count=cursor=particles.length=0}};
}

// Même objet sous les voûtes et dans le plan de victoire.
function AmberMalle(B,chest){
 const {group,box,ball,facet,glint,bake}=B,{PI}=Math;
 const onyx=0x292643,gold=0xf5ae46,copper=0x9b5434,wood=0x84443a,bark=0x4e3241,navy=0x242541,cream=0xffe6a3;
 const trunk=group(chest),lid=group(chest,0,.663,-.453);
 facet(trunk,wood,0,.386,0,1.358,.685,.923,'bevel',.114);
 facet(trunk,navy,0,.732,0,1.221,.015,.809,'cut');
 for(const side of [-1,1]){
  box(trunk,copper,0,.141,side*.466,1.226,.074,.045);
  box(trunk,gold,side*.682,.091,0,.077,.106,.875);
  B.ring(trunk,copper,side*.706,.531,0,.149,.246).rotation.y=PI/2;
  for(let j=0;j<2;j++)box(trunk,bark,0,.249+j*.214,side*.463,1.191,.019,.016);
  box(trunk,gold,side*.614,.473,.447,.092,.441,.058);
 }
 facet(trunk,copper,0,.596,.471,.263,.236,.137,'bevel').rotation.z=PI*.25;
 box(trunk,onyx,0,.601,.546,.052,.124,.019);
 facet(lid,wood,0,.171,.457,1.389,.402,.919,'boot',.143);
 for(const s of [-1,1]){
  facet(trunk,gold,.507*s,.386,0,.105,.719,.968,'bevel',.054);
  facet(lid,gold,.507*s,.167,.457,.118,.461,.961,'boot',.091);
  for(const y of [.191,.493])ball(trunk,cream,.506*s,y,.486,.032);
 }
 box(lid,gold,0,.02,.919,1.306,.041,.046);
 facet(lid,gold,0,-.031,.941,.287,.284,.117,'bevel').rotation.z=PI/4;
 glint(lid,0,-.033,1.014,.146,0xfffccc,0x52253a);
 bake(trunk);bake(lid);
 return lid;
}

function AmberRefuge(T,B,scene,quest,fx,audio){
 const {sin,cos,hypot,max,min,PI}=Math;
 const {group,ball,cyl,stone,box,facet,disk,band,beam,bake,mat,panel,paint,pool,glint,lamp,cluster,gem,textPlate,day}=B;
 const rand=B.rng(1782),room=SnowMotion.world(true,13.33),root=group(scene),land=group(root);
 const sparks=AmberEtincelles(T,root),fog=new T.FogExp2(0x443463,.038);
 const stone1=0x5c526f,stone2=0x454161,stone3=0x706282,onyx=0x292643,
       gold=0xf5ae46,copper=0x9b5434,wood=0x84443a,bark=0x4e3241,warm=0xc87749,
       snow=0xffecfb,ice=0x85e9ff,red=0xb72d48,navy=0x242541,cream=0xffe6a3;
 day(root,0xe5e4ff,0xd387bc,1.673,0xffdbac,1.715,[3,7,5]);
 const fireLight=new T.PointLight(0xff7c37,12,8.491,1.65);fireLight.position.set(0,1.791,.15);root.add(fireLight);
 const circle=(a,r)=>[r*sin(a),-r*cos(a)];
 const at=(p,a,r,y=0)=>{const [x,z]=circle(a,r),o=group(p,x,y,z);o.rotation.y=-a;return o};
 const block=(x,z,r,h,kind='stone')=>room.add(x,z,r,0,-.116,h,0,true,kind);
 const doors=[],torches=[],bats=[],drips=[];
 disk(land,0x665e80,0,-.11,0,16,.22,44);
 // Chemin de basalte rayonnant, bord incrusté de laiton, éclats de mica.
 for(let i=0;i<60;i++){
  const a=i*PI/30;
  const tile=at(land,a,7.63,.011);
  facet(tile,i%4===0?0x9c8193:0x887395,0,0,0,.733,.033,1.326,'cut',.18);
  if(i%3===0)box(tile,0xd9a262,0,.026,0,.13,.033,.13).rotation.y=PI/4;
 }
 for(const r of [2.41,6.874,8.398,10.692])band(land,r>10?0x403850:0xc1966d,0,.034,0,r,.051);
 for(let i=0;i<353;i++){
  const a=rand()*6.284,r=2.492+rand()*9.093;
  if(r>6.774&&r<8.434)continue;
  const [x,z]=circle(a,r);
  const u=stone(land,i%3?0x736582:0x564f72,x,.003,z,.054+rand()*.298,.028,.043+rand()*.177);
  u.rotation.y=a;
 }
 for(let j=0;j<46;j++){
  const a=2*PI*j/46,r=12.58;
  const h=7.8+rand()*7.455,wall=at(land,a,r+.482);
  const [x,z]=circle(a,12.605);
  room.add(x,z,1.038,.55,-.4,14,-a,false,'stone');
  const wallColor=[stone1,stone2,stone3,stone2][j%4];
  facet(wall,wallColor,0,6.92,0,3.8,15.41,2.035,'cut');
  stone(wall,wallColor,.031,h*.45,-.03,1.994,h*.687,1.573,1).rotation.z=.082*sin(j);
  const near=AmberGardiens.slice(0,5).some(b=>absArc(a-(b.id-2)*.865)<.24)||absArc(a-PI)<.223;
  if(!near){
   for(let i=0;i<5;i++){
    const v=rand(),r=1.14+v*.39;
    stone(wall,i%2?stone3:stone1,rand()*1.93-.92,v*.462,1.453,.586+v*.517,r*.692,.656);
   }
   const xj=rand()-.5;
   block(...circle(a,11.345),.851,1.08);
   if(j%3!==0){
    const c=j%2?0x55caff:0xab8bff;
    cluster(wall,c,xj,.814,1.783,.723+rand()*1.34);
    pool(wall,xj,1.796,2.23,4.35,4.773,c,.368,true,true);
    pool(wall,xj,.043,2.531,4.13,3.239,c,.27,true);
   }
   if(j%3===0)lamp(wall,0,.264,1.917,1.175);
   for(let i=0;i<4;i++){
    const x=rand()*1.346-.673,z=2.064+rand()*.5,h=.26+rand()*.202;
    cyl(wall,0xffdfa4,x,h*.5,z,.067,h,1,6);
    cyl(wall,i%3===0?0xe2524b:0xf7944f,x,h,z,.198,.136,.343,7);
    ball(wall,cream,x+.079,h+.074,z+.019,.042);
   }
  }
  for(let i=0;i<4;i++){
   const h=1.388+rand()*4.417;
   const spike=at(land,a+rand()*.115,7.26+rand()*4.096,12.902-h*.5);
   cyl(spike,i%3===1?0x8e92c7:stone2,0,0,0,.062,h,8.22+rand()*5.277,6);
   if(i===1&&j%3===0)drips.push([spike.position.x,12.9-h,spike.position.z]);
  }
 }
 function absArc(a){return Math.abs(SnowMotion.angle(a))}
 // Ouverture réelle dans la voûte, scellée jusqu’à l’alignement.
 const seal=group(root);
 const vault=band(land,onyx,0,13.18,0,17,13.55,0,2*PI,48);
 vault.rotation.x=PI/2;
 disk(seal,onyx,0,13.41,0,3.54,.47,36);
 for(let j=0;j<30;j++){
  const [x,z]=circle(rand()*6.3,1+rand()*10.073);
  stone(Math.hypot(x,z)<7.1?seal:land,j%2?stone1:stone2,x,13.08,z,3.351,2.584*rand(),3.108);
 }
 bake(seal);
 // Une meurtrière au plafond laisse passer une colonne de lumière.
 for(let i=0;i<5;i++){
  const a=group(root);
  a.rotation.y=i*PI/5;
  const m=paint(64,128,c=>{
   for(let y=0;y<128;y++)for(let x=0;x<64;x++){
    const f=1-Math.abs(x-32)/32;
    c.fillStyle='rgba(139,201,255,'+.132*f*f*(1-y/135)+')';c.fillRect(x,y,1,1);
   }
  });m.transparent=true;m.depthWrite=false;m.alphaTest=0;m.side=T.DoubleSide;
  panel(a,m,0,6.632,0,7.336,13.262);
 }
 for(let j=0;j<5;j++){
  const boss=AmberGardiens[j],a=(j-2)*.865,color=boss.color;
  const decoration=at(land,a,10.92),lift=at(root,a,10.92),gate=group(lift),sign=group(lift);
  const {x,z}=decoration.position;
  // Le bas du bloc de collision accompagne le mouvement de la herse.
  const gateBlock=room.add(x,z,1.52,.213,-.131,5.673,-a,false,'stone');
  room.add(x,z,2.351,.667,3.546,5.531,-a,false,'stone');
  room.add(x+.847*sin(a),z-.847*cos(a),1.743,.175,-.124,5.09,-a,false,'stone');
  const hot=mat(color,false);
  const seal=group(decoration,0,1.992,-.414);
  const stroke=(x,y,X,Y,w=.055)=>beam(seal,hot,[x,y,0],[X,Y,0],w,.057);
  B.ring(seal,hot,0,0,0,.856,.027);
  for(let i=0;i<8;i++)box(seal,hot,.848*cos(i*.785),.848*sin(i*.785),0,.085,.085,.044,.785);
  if(j===0){
   for(const s of [-1,1]){
    stroke(s*.263,-.246+s*.077,s*.263,.408+s*.077,.08);
    ball(seal,hot,s*.263-.114,-.246+s*.077,0,.19,.128,.046);
   }
   stroke(-.263,.29,.263,.442,.119);
  }else if(j===1){
   for(const s of [-1,1])stroke(s*.494,-.284,s*.356,.219,.12);
   stroke(-.38,.22,.38,.22,.126);stroke(-.427,-.094,.427,-.094);
   stroke(-.197,-.049,-.197,.168);stroke(-.306,.059,-.091,.059);
   for(const s of [-1,1])ball(seal,hot,.206+.087*s,.04+.046*s,0,.055);
  }else if(j===2){
   for(const s of [-1,1])stone(seal,hot,s*.223,.123*s,0,.194,.358,.051).rotation.z=-s*.69;
   stroke(0,-.478,0,.312);
  }else if(j===3){
   B.ring(seal,hot,0,.376,0,.127,.266);
   stroke(0,.27,0,-.458,.082);stroke(-.27,.152,.27,.152);
   for(const s of [-1,1]){stroke(0,-.458,s*.421,-.22,.086);stroke(s*.421,-.22,s*.399,-.05)}
  }else{
   ball(seal,hot,0,0,0,.081);
   for(let i=0;i<3;i++){const o=B.ring(seal,hot,0,0,0,.592,.052);o.scale.x=.22;o.rotation.z=i*PI/3}
  }
  facet(decoration,onyx,0,2.02,-.88,3.844,4.485,.312,'cut');
  facet(decoration,mat(0x262347,false),0,1.945,-.66,3.521,4.024,.279,'cut');
  for(const s of [-1,1]){
   const [sx,sz]=circle(a+s*.191,10.967);block(sx,sz,.796,5.023);
   for(let v=0;v<4;v++){
    facet(decoration,(v+s+2)%2?stone3:stone1,s*1.993,.466+v*.934,0,1.071,.912,1.305,'bevel',.163);
    if(v===0||v===3)facet(decoration,copper,s*1.993,.203+v*1.136,0,1.244,.143,1.335,'bevel');
    box(decoration,hot,s*1.613,.435+v*.927,.654,.07,.698,.034);
   }
   for(let i=0;i<5;i++)ball(decoration,hot,s*1.112,.442+i*.66,-.418,.062);
   for(let v=0;v<3;v++)facet(decoration,v%2?stone1:stone3,s*(1.658-.613*v),4.043+.284*v,-.092,.885,.931,1.329,'bevel').rotation.z=-s*.379;
   cluster(decoration,color,s*2.39,.11,.73,.676);
   pool(decoration,s*1.983,1.008,.89,2.02,2.851,color,.372,true,true);
   box(decoration,gold,s*1.497,.043,1.288,.097,.047,3.386);
   for(let k=0;k<8;k++)box(decoration,hot,s*(1.193+.013*sin(k)),.052,.343+k*.363,.08,.008,.202);
  }
  for(let k=0;k<9;k++){
   const px=(k-4)*.343,h=4.009-.126*Math.abs(k-4);
   facet(gate,k%2?0x5c3b4e:0x744052,px,h*.5,-.092,.338,h,.294,'cut',.106);
   if(k%2===0)facet(gate,brass(),px,h*.474,.085,.081,h*.891,.056,'cut');
  }
  function brass(){return 0xb76f44}
  for(const y of [.237,1.572,3.166]){
   box(gate,onyx,0,y,.126,3.043,.193,.176);
   box(gate,gold,0,y+.064,.218,3.014,.027,.02);
   for(const s of [-1,1])for(let i=0;i<3;i++)ball(gate,gold,s*(.337+i*.476),y,.223,.058);
  }
  const lock=group(lift,0,1.613,.279);
  for(const [c,z,r] of [[gold,.038,.587],[onyx,.087,.492],[hot,.164,.411]]){
   const b=facet(lock,c,0,0,z,1.47*r,1.47*r,.131,'bevel');b.rotation.z=PI/4;
  }
  cyl(lock,onyx,0,.099,.251,.112,.042,1,8).rotation.x=PI/2;
  box(lock,onyx,0,-.069,.248,.111,.285,.066);
  const halo=pool(lift,0,1.944,-.368,3.46,4.126,color,.684,true,true);
  facet(decoration,0x292642,0,3.96,.721,3.429,.681,.212,'bevel');
  for(const y of [3.657,4.262])box(decoration,hot,0,y,.856,3.01,.037,.026);
  textPlate(decoration,boss.name,'#ffecca',0,3.954,.847,2.927,.566,'',37);
  facet(decoration,gold,0,4.846,.131,1.137,1.137,.794,'bevel').rotation.z=.785;
  facet(decoration,onyx,0,4.846,.243,1,1,.676,'bevel').rotation.z=.785;
  glint(decoration,0,4.846,.638,.589,0xffdd85,color);
  for(let i=0;i<=j;i++)box(decoration,hot,(i-j*.5)*.216,3.506,.517,.111,.111,.053,.785,false);
  box(decoration,0x462e50,0,.033,1.118,2.914,.033,2.985);
  const trophy=group(lift,2.811,1.26,1.537);
  cyl(decoration,stone2,2.811,.492,1.537,.498,.971,.779,8);
  cyl(decoration,gold,2.811,1.021,1.537,.511,.117,1,8);
  cyl(decoration,color,2.811,.809,1.537,.423,.064,1,8,false);
  block(x+cos(a)*2.811-sin(a)*1.537,z+sin(a)*2.811+cos(a)*1.537,.491,1.076);
  for(const s of [-1,1])B.ring(trophy,gold,s*.323,.302,0,.144,.186);
  cyl(trophy,gold,0,.303,0,.108,.381,3.226,9);
  cyl(trophy,cream,0,.522,0,.372,.059,1,9);
  cyl(trophy,copper,0,.051,0,.216,.127,.423,8);
  miniature(trophy,j,color);
  glint(trophy,0,.36,.25,.189,cream,color);
  bake(gate);bake(lock);bake(trophy);
  const mastery=group(lift,2.811,2.708,1.537);
  glint(mastery,0,0,0,.226,0xffffff,0xffdb60);
  for(const s of [-1,1])glint(mastery,s*.316,-.102,0,.108,0xffcd38,0xffffb1);
  bake(mastery);
  const plinth={x:x+2.811*cos(a)-1.537*sin(a),z:z+1.537*cos(a)+2.811*sin(a),y:0,lift:2.79,kind:'trophy',j};
  doors.push({x,z,a,j,color,gate,lock,trophy,sign,halo,gateBlock,plinth,mastery,open:0,
   slot:{kind:'seal',x:x-1.09*sin(a),z:z+1.09*cos(a),lift:2.271,y:0}});
 }
 // Une miniature sculptée et dorée pour chaque victoire.
 function miniature(p,j,color){
  const h=group(p,0,.608,0),shine=mat(0xffedb5,false);
  if(j===0){
   const mic=group(h);mic.rotation.z=-.391;
   cyl(mic,gold,0,.192,0,.053,.51,1.58,8);
   ball(mic,gold,0,.482,0,.173);
   for(let i=0;i<3;i++)cyl(mic,i===1?color:copper,0,.446+i*.039,0,.173,.027,1,10);
   ball(h,color,-.198,.209,.039,.096,.065,.067);
   beam(h,shine,[-.14,.176,.04],[-.14,.486,.04],.034);
   box(h,shine,-.077,.468,.04,.123,.062,.047,-.289);
  }else if(j===1){
   const pad=group(h,0,.263,0);pad.rotation.z=-.154;
   facet(pad,gold,0,0,0,.75,.301,.277,'bevel');
   for(const s of [-1,1])facet(pad,gold,s*.269,-.096,0,.199,.341,.287).rotation.z=s*.398;
   for(let i=0;i<2;i++)box(pad,onyx,-.176,0,.156,.051,.172,.037,PI*.5*i);
   for(let i=0;i<4;i++)ball(pad,i%2?color:cream,.184+.064*cos(i*PI/2),.064*sin(i*PI/2),.142,.038);
   B.ring(pad,gold,0,.225,0,.09,.243);
  }else if(j===2){
   for(const s of [-1,1]){
    const blade=group(h,0,.248,0);blade.rotation.z=.461*s;
    B.ring(blade,gold,0,-.212,0,.096,.253);
    box(blade,copper,0,-.062,0,.057,.168,.049);
    cyl(blade,gold,0,.229,0,.078,.492,.043,5);
    box(blade,shine,.021,.143,.029,.017,.24,.011);
   }
   ball(h,color,0,.259,.041,.086);
  }else if(j===3){
   B.beaver(h,0,.092,0,.677,true);
  }else{
   ball(h,color,0,.296,0,.132);
   for(let i=0;i<3;i++){
    const ring=group(h,0,.296,0);ring.rotation.z=i*PI/3;
    const orbit=B.ring(ring,gold,0,0,0,.373,.065);orbit.scale.y=.139;
    ball(ring,shine,.372,0,0,.063);
   }
  }
 }
 // Retour au village, sous les glaçons.
 const south=at(land,PI,10.81);
 facet(south,0x8997bd,0,1.81,-.479,3.994,4.138,.334);
 facet(south,mat(0xbde9ff,false),0,1.81,-.319,3.38,4.19,.25);
 for(const s of [-1,1]){
  stone(south,stone2,s*2.013,1.769,.036,.822,2.964,1.265,1);
  stone(south,stone3,s*1.168,3.918,.031,1.774,.94,1.29);
  ball(south,snow,s*1.668,0,.209,1.269,.651,1.544);
  lamp(south,s*1.79,0,1.046,.788,true);block(s*1.924,10.36,.722,4.28);
 }
 textPlate(south,'Le village','#ffe7a3',0,3.018,1.1,2.66,.541,'#352749');
 room.add(0,10.687,1.717,.161,-.128,4.765,0,false,'stone');
 // Bivouac, carte déroulée et vaisselle.
 function barrel(x,z,h){
  const g=group(land,x,0,z);g.scale.setScalar(h);
  for(const s of [-1,1]){
   const o=cyl(g,warm,0,.568+s*.271,0,s===1?.481:.416,.562,s===1?.87:1.15,10);
   cyl(g,navy,0,.561+s*.322,0,.477,.094,1,10);
   for(let j=0;j<10;j++){
    const a=PI*j/5;
    beam(g,wood,[sin(a)*.481,.571,cos(a)*.481],[sin(a)*.415,.568+s*.551,cos(a)*.415],.032);
   }
  }
  cyl(g,wood,0,1.114,0,.351,.027,1,10);
  block(x,z,.461*h,1.129*h,'wood');
 }
 function crate(x,z,h){
  const g=group(land,x,h*.49,z);g.scale.setScalar(h);
  facet(g,wood,0,0,0,.911,.911,.911,'bevel',.11);
  for(const s of [-1,1]){
   for(const j of [-1,1])box(g,warm,s*.427,j*.427,0,.113,.113,.991);
   box(g,warm,0,s*.43,.431,.944,.112,.12);
   box(g,warm,s*.43,0,.431,.113,.944,.12);
   box(g,warm,0,0,s*.452,1.184,.102,.069,.784*s);
  }
  room.add(x,z,h*.491,h*.49,-.1,h,0,false,'wood');
 }
 const tent=group(land,-2.36,0,-.469);tent.rotation.y=-.922;
 for(const s of [-1,1]){
  const pivot=group(tent,s*.64,1.045,0);
  pivot.rotation.z=s*.553;
  box(pivot,s<0?0xc44442:0xad2d46,0,.052,0,.129,2.524,2.377);
  for(const j of [-1,1]){
   cyl(pivot,bark,0,.041,j*1.184,.061,2.991,1,7);
   box(pivot,gold,0,-.964,j*.034,.162,.065,2.321);
   beam(tent,cream,[0,2.13,j*1.171],[s*1.766,.054,j*1.579],.026);
  }
  beam(tent,0xfc975a,[0,2.148,1.131],[s*.724,.014,1.116],.237,.088);
 }
 cyl(tent,0x40253d,0,1.057,-1.114,1.258,2.112,0,4).scale.z=.062;
 facet(tent,0x593b69,0,.097,0,1.77,.184,1.826,'bevel');
 facet(tent,cream,0,.248,-.586,1,.229,.576);
 lamp(tent,.891,.012,1.457,.34);
 room.add(-2.36,-.469,1.176,1.107,-.1,2.153,-.922,false,'cloth');
 for(const [x,z,r] of [[-4.566,4.288,.857],[-4.852,5.208,.731],[4.899,3.451,.673],[5.488,2.664,.926]])barrel(x,z,r);
 crate(4.012,5.106,.738);crate(3.127,5.424,.561);
 const table=group(land,1.255,0,-2.131);table.rotation.y=.402;
 facet(table,wood,0,.881,0,2.217,.179,1.049,'bevel',.149);
 for(const s of [-1,1])for(const j of [-1,1])box(table,bark,s*.926,.43,j*.401,.142,.858,.142);
 box(table,cream,0,.986,0,1.226,.016,.723);
 for(const s of [-1,1])cyl(table,0xf5c587,s*.61,1.02,0,.065,.75,1,8).rotation.x=PI/2;
 for(let i=0;i<18;i++)box(table,0x884433,-.5+i*.056,1,.156*sin(i*.713),.029,.01,.025);
 box(table,red,.439,1,-.101,.086,.013,.087).rotation.y=.785;
 lamp(table,-.878,.975,.027,.247);
 cyl(table,0xb5c3d2,.887,1.103,.162,.109,.274,1,8);
 cyl(table,0x73402b,.887,1.242,.162,.089,.009,1,8);
 room.add(1.255,-2.131,1.114,.516,0,.997,.402,false,'wood');
 // Veine de cuivre qu’Arthur sonde du plat de sa lame.
 for(let j=0;j<4;j++)stone(land,j%2?stone3:stone1,-1.19+sin(j)*.56,.489,-5.921+cos(j)*.29,.681,1.134+rand()*.671,.642);
 cluster(land,0xff963f,-1.038,1.285,-5.754,.641);
 block(-1,-5.892,1.024,1.756);
 for(let i=0;i<18;i++){
  const a=i*PI/9,[x,z]=circle(a,.932);
  stone(land,i%3===0?0x9d7775:stone1,x,.126,z,.223,.181,.227);
 }
 for(let i=0;i<7;i++){
  const a=i*PI/7;
  const log=cyl(land,i%2?bark:wood,.083*cos(a),.174+.03*i,.129*sin(a),.121,1.505,.87,7);
  log.rotation.set(PI/2,a,.026,'YXZ');
 }
 block(0,0,.903,.38,'wood');
 for(let i=0;i<11;i++){
  const a=i*PI*2/11,r=i%3?.316:.161;
  const v=stone(root,mat(i%3?0xff7932:0xffec6a,false),sin(a)*r,.663,cos(a)*r,.196,.467,.186);
  v.rotation.z=.187*sin(a);torches.push(v);
 }
 pool(land,0,.047,0,6.949,6.949,0xff8041,.535,true);
 for(const s of [-1,1]){
  const a=group(land);a.rotation.y=s*.811;
  pool(a,0,.862,0,2.624,2.626,0xff9348,.61,true,true);
 }
 // Coffre muni d’une charnière et d’une serrure en étoile.
 // Garder un passage à pied à droite du montant, même après la
 // sixième victoire, lorsque le trophée occupe le côté gauche.
 const chest=group(root,2.58,0,1.144);chest.rotation.y=-.321;
 const lid=AmberMalle(B,chest);
 const treasure=group(chest,0,.744,0);
 for(let i=0;i<32;i++){
  const x=(i%8-3.5)*.136,z=(Math.floor(i/8)-1.5)*.171,y=.019+.064*rand();
  const c=cyl(treasure,i%4?gold:cream,x,y,z,.099,.042,1,8);
  c.rotation.z=rand()-.5;
  if(i%5===1)stone(treasure,i%2?0x49e2ff:0xff5457,x,y+.042,z,.104,.087,.086);
 }
 bake(treasure);
 room.add(chest.position.x,chest.position.z,.681,.484,-.07,1.026,chest.rotation.y,false,'wood');
 const gleam=pool(chest,0,1.28,-.132,2.722,3.31,gold,.63,true,true);
 // Chauves-souris en papier et deux minuscules yeux dans une fissure.
 for(let i=0;i<5;i++){
  const bat=group(root),wings=[];
  ball(bat,onyx,0,0,0,.112,.176,.129);
  for(const s of [-1,1]){
   const wing=group(bat,.069*s,0,0);wings.push(wing);
   for(let j=0;j<3;j++)stone(wing,onyx,s*(.092+.127*j),0,0,.149,.185-.038*j,.044);
   ball(bat,gold,s*.042,.035,.119,.021);bake(wing);
  }
  bats.push({bat,wings});
 }
 bake(land);
 const arthur=AmberArthur(T,B,root,room,fx,audio,sparks.burst,()=>!!(quest.data.drops.length||quest.data.prizes.length));
 let chestLift=0,appraised=false,ambient=0,soot=0,cooling=0;
 function refresh(reset=false){
  if(reset){sparks.clear();arthur.reset();appraised=false;chestLift=ambient=0}
  for(const d of doors){
   d.trophy.visible=quest.data.wins[d.j]>0;
   d.mastery.visible=quest.data.perfect[d.j]>0;
   if(reset){
    d.preview=null;d.open=quest.data.keys[d.j]?1:0;
    d.release=false;d.flying=null;
    if(d.key)d.key.visible=false;
   }
  }
 }
 // Après le dialogue, une seule clé par nouvelle porte indique le trajet.
 // L'animation n'empêche ni de marcher ni d'entrer directement avec E.
 function unlock(d,dt,allowed,wait){
  if(d.release&&allowed){
   d.release=false;
   d.key??=B.keyModel(root,d.j);
   const from=arthur.model.left.getWorldPosition(new T.Vector3());
   d.flying={from,age:-wait,tail:0};
  }
  const route=d.flying;
  if(!route)return;
  route.age+=dt;
  const u=SnowMotion.clamp(route.age/.779,0,1),k=u*u*(3-2*u);
  const x=d.x-.64*sin(d.a),z=d.z+.64*cos(d.a),arc=sin(PI*u);
  const key=d.key;key.visible=u>0&&u<1;
  key.position.set(route.from.x+(x-route.from.x)*k,
   route.from.y+(1.626-route.from.y)*k+2.418*arc+.41*(1-u),route.from.z+(z-route.from.z)*k);
  key.rotation.set(-1.12*k,2*PI*u-d.a,.326*arc);
  key.scale.setScalar(.52*min(1,u*7,(1-u)*7));
  if(key.visible&&(route.tail-=dt)<=0){
   const {x,y,z}=key.position;
   sparks.bit(x,y,z,d.color,.6*rand()-.3,.312,.411*rand(),.113,.354,1.874);
   sparks.bit(x,y,z,cream,.86*rand()-.43,.971,-.3,.061,.46,3.98);
   route.tail=.022;
  }
  if(u>=1){
   d.flying=null;
   sparks.burst(x,1.721,z,d.color,25,4.633);
  }
 }
 function tick(p,t,dt,menus,celebrate,allowed,seeing=false,value=gold){
  if(seeing&&chestLift<.321)sparks.burst(chest.position.x,1.021,chest.position.z,value,11,3.55);
  gleam.material.color.setHex(seeing?value:gold);
  chestLift=SnowMotion.damp(chestLift,+seeing,8,dt);lid.rotation.x=-1.988*chestLift;
  treasure.visible=chestLift>.115;
  treasure.scale.y=max(.034,chestLift);
  gleam.visible=quest.data.prizes.length>0||seeing;
  gleam.scale.x=2.211+.613*sin(t*4);
  fireLight.intensity=11.77+.941*sin(14*t)+1.637*sin(7.7*t);
  torches.forEach((v,i)=>{
   const h=i%3?.321:.558;
   v.scale.y=h+.127*sin(8*t+i*3.621)+.09*sin(t*12.7-i);v.position.y=.39+v.scale.y*.715;
   v.position.x+=.035*dt*sin(11*t-i*2.35);
  });
  bats.forEach(({bat,wings},i)=>{
   const a=t*(.431+i*.043)+i*2.219;
   bat.position.set(6.766*sin(a),6.031+.865*sin(a*4.273)+i*.402,5.234*cos(2*a));
   bat.rotation.y=atan(cos(a),-1.534*sin(2*a));
   wings.forEach((v,j)=>v.rotation.z=(j?1:-1)*.86*sin(t*20.1+3*i));
  });
  let stagger=0;
  for(const d of doors){
   // Pendant le retour de défaite, la herse et sa collision suivent la scène.
   const drive=d.preview??(quest.data.keys[d.j]>0);
   if(drive&&!d.open&&!d.flying&&menus.mode==='keys')d.release=true;
   const launching=d.release&&allowed;
   if(d.release||d.flying)unlock(d,dt,allowed,stagger);
   if(launching)stagger+=.092;
   const dest=+(drive&&!d.release&&(!d.flying||d.flying.age>.488));
   if(d.open!==dest){
    if(d.open===0||d.open===1)audio.fx('gate',d.j);
    d.open+=Math.sign(dest-d.open)*min(dt/.815,Math.abs(dest-d.open));
    if(cooling<=0&&d.open>.17){
     sparks.burst(d.x,3.54,d.z,d.color,5,1.687);cooling=.168;
    }
   }
   const k=SnowMotion.clamp((d.open-.218)/.782,0,1),y=4.147*k*k*(3-2*k);
   d.gateBlock.bottom=y-.128;
   d.gate.position.y=y;d.gate.scale.y=1-.879*k;
   d.lock.rotation.z=min(1,d.open/.29)*PI*.5;d.lock.position.y=1.613*d.gate.scale.y+y;
   d.lock.scale.setScalar(1-.89*k);d.gate.visible=d.lock.visible=k<.998;
   d.halo.visible=d.open>.317;d.halo.scale.x=3.72+.328*sin(3*t+d.j);
   const viewing=menus.mode==='trophy'&&menus.trophyId===d.j;
   if(!d.turning)d.trophy.rotation.y=viewing?.346*sin(menus.age*1.942):sin(t+d.j)*.604;
   if(viewing&&soot<0){
    const phi=t*2.381;
    sparks.bit(d.plinth.x+.471*cos(phi),1.277,d.plinth.z+.496*sin(phi),d.color,0,1.425,0,.044,.716,.376);
   }
   if(!d.turning)d.trophy.position.y=1.237+.061*sin(t*2.746+d.j);
   if(d.mastery.visible){
    d.mastery.scale.setScalar(.826+.172*sin(t*3.976+d.j));
    d.mastery.position.y=d.trophy.position.y+1.489;
    d.mastery.rotation.y=.333*sin(t*1.791+d.j);
   }
  }
  cooling-=dt;soot-=dt;ambient-=dt;
  if(soot<0){
   soot=.034;
   if(gleam.visible)sparks.bit(chest.position.x+rand()-.5,1.067,chest.position.z+rand()-.5,seeing?value:0xffdc7f,0,.57+rand(),0,.054,.923,.122);
   sparks.bit(rand()-.5,.717,rand()-.5,rand()>.42?gold:cream,.212*rand(),1.42+rand(),.281*(rand()-.5),.05,1.346,.29,1.58);
   const d=doors[Math.floor(rand()*5)];
   if(d.open>.32)sparks.bit(d.x+rand()*2-1,.086,d.z+rand()-.5,d.color,0,2.38,0,.062,1.562,.4,1.52);
   if(rand()>.26)sparks.bit(rand()*18-9,rand()*8,rand()*18-9,0xaecafc,.22,-.28,0,.044,3.681,0);
  }
  if(ambient<0){
   ambient=.691+rand()*1.298;
   const [x,y,z]=drips[Math.floor(rand()*drips.length)];
   sparks.bit(x,y,z,ice,0,-1.6,0,.049,1.701,8.52,2.45);
   if(!seeing)audio.fx('cavern',max(.1,1-hypot(p.x,p.z)*.088));
  }
  if(celebrate&&!appraised)sparks.burst(chest.position.x,1.134,chest.position.z,gold,48,4.4);
  appraised=celebrate;sparks.update(dt);
 }
 const atan=Math.atan2;
 root.visible=false;
 return {root,room,fog,seal,doors,arthur,sparks,tick,refresh,chest};
}
