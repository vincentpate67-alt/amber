'use strict';
// Bibliothèque des objets de combat, commune aux projectiles et aux retours.
// On garde les maillages entre deux lancers dans la même arène.
function AmberSpectacle(T,B,root,b,fx){
 const {PI,sin,cos,min,max,hypot}=Math;
 const {group,stone,ball,cyl,box,beam,ring,star,disk,band,mat,facet,bake,pool}=B;
 const sides=[-1,1],ink=0x251d40,orange=0xff9644,gold=0xffbb39,red=0xff344b,cream=0xffedb5;
 const assets=new Map(),active=new Map(),idle=new Map(),tints=new Map();
 const clamp=SnowMotion.clamp;
 function tint(c,opacity){
  const k=c+'-'+opacity;
  if(!tints.has(k))tints.set(k,new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
  return tints.get(k);
 }
 function shape(name){
  if(assets.has(name))return assets.get(name).clone();
  const g=group(root);
  if(name==='bottle'){
   B.bottle(g,0,-.389,0,2.4);
   for(const s of sides)star(g,.384*s,.324,0,.146,0xffdb55);
  }else if(name==='beaver'){
   B.beaver(g,0,-.089,0,1.121);
  }else if(name==='pad'){
   facet(g,0x50298b,0,0,0,1.206,.53,.44,'bevel');
   for(const s of sides)facet(g,0x9455e2,s*.466,-.166,0,.411,.661,.444).rotation.z=s*.235;
   box(g,0x231e3f,-.328,.041,.247,.302,.113,.067);
   box(g,0x231e3f,-.328,.041,.247,.106,.315,.067);
   for(const s of sides)ball(g,s>0?red:gold,.34+.101*s,.061*s,.247,.079);
  }else if(name==='desk'){
   facet(g,0xc17a45,0,.248,0,1.743,.214,1.034,'bevel',.14);
   box(g,0x66383a,0,.041,-.111,1.48,.384,.652);
   for(const s of sides)for(const d of sides){
    cyl(g,0x55516c,.681*s,-.202,.328*d,.063,.87,1,6);
    cyl(g,ink,.681*s,-.61,.328*d,.075,.113,1,6);
   }
   box(g,cream,0,.383,.033,.668,.058,.705).rotation.y=.403;
   box(g,0x479bac,.428,.439,.065,.636,.066,.661).rotation.y=-.115;
  }else if(name==='steam'){
   ball(g,0xffce88,0,.012,0,.311,.256,.306);
   for(const s of [-1,1])ball(g,0xffffea,s*.182,.117*s,-.106,.201,.166,.212);
   ball(g,0xfffedd,-.022,.117,-.306,.137);
  }else if(name==='thorns'){
   ball(g,0x7d4da3,0,0,0,.242);
   for(let j=0;j<7;j++){
    const a=PI*j/3.5;
    cyl(g,0xf6a0d4,.223*sin(a),.223*cos(a),0,.147,.418,0,5).rotation.z=-a;
   }
  }else if(name==='flower'){
   cyl(g,0x236b56,0,.162,0,.063,.53,1,6);
   for(const s of sides){
    ball(g,0x8ac04a,s*.14,.072,0,.128,.26,.18).rotation.z=-s*.939;
    const lip=group(g,0,.5+s*.125,0);
    lip.rotation.x=-s*.38;ball(lip,0xf65358,0,0,0,.336,.13,.299);
    // Une même dent conique retournée pour la mâchoire haute.
    for(let i=-1;i<2;i++){
     const tooth=cyl(lip,cream,.146*i,-s*.119,.196-.034*Math.abs(i),.047,.118,.035,5);
     tooth.rotation.z=s>0?PI:0;
    }
    for(const j of sides)ball(lip,0xffbb88,j*.238,s*.052,.131,.039);
   }
   for(const s of sides){
    ball(g,cream,s*.124,.727,.163,.065);
    ball(g,ink,s*.117,.728,.213,.033,.044,.024);
   }
  }else if(name==='note'){
   ball(g,0xff51bc,-.153,-.211,0,.313,.204,.172,false);
   box(g,0xffbcdb,.09,.19,0,.135,.763,.133,0,false);
   box(g,0xff51bc,.268,.552,0,.391,.131,.154,-.307,false);
  }else if(name==='heart'||name==='heal'){
   const c=name==='heal'?0x47f3a5:0xff5089;
   for(const s of sides)facet(g,c,s*.137,0,0,.429,.752,.246,'bevel').rotation.z=-s*.757;
   for(let i=0;i<2;i++)box(g,mat(0xffface,false),0,.031,.138,.081,.274,.034,i*PI/2);
  }else if(name==='drum'){
   ball(g,0xc45c1a,0,.08,0,.375,.385,.335);
   cyl(g,cream,0,-.309,0,.079,.394,1,7);
   for(const s of sides)ball(g,cream,.079*s,-.512,0,.123);
   for(let i=0;i<9;i++)stone(g,i%2?0xffbe48:0xf58a1e,.311*sin(i*2.424),-.136+.049*i,.293*cos(i*2.424),.131);
  }else if(name==='melon'){
   ball(g,0x179356,0,0,0,.533,.521,.501);
   for(let j=0;j<5;j++)ring(g,0x96d752,0,0,0,.51,.077).rotation.y=j*.628;
   cyl(g,0x2a5c4a,0,.544,0,.033,.162,.93,6).rotation.z=.585;
  }else if(name==='slice'){
   for(const s of sides){
    box(g,0x81d84c,s*.142,-.033,0,.419,.142,.159,s*.481);
    box(g,red,s*.122,.043,0,.342,.137,.161,s*.481);
    ball(g,ink,s*.116,.073,.089,.036);
   }
  }else if(name==='bomb'){
   facet(g,0x2f5246,0,0,0,.774,.843,.771);
   for(let i=0;i<3;i++)cyl(g,0x172b38,0,(i-1)*.164,0,.421,.048,1,8);
   box(g,ink,0,.469,0,.263,.213,.261);ring(g,gold,.113,.579,0,.137,.242);
   beam(g,cream,[0,.519,0],[-.109,.761,0],.06);star(g,-.131,.756,0,.184);
   box(g,red,0,0,.441,.241,.261,.076,PI/4,false);
  }else if(name==='seed'){
   stone(g,0x448542,0,-.264,0,.521,.33,.481);
   for(const s of sides)ball(g,0x89e553,.199*s,.11,0,.179,.303,.192).rotation.z=-s*.602;
   ball(g,orange,0,.211,.174,.262);
  }else if(name==='weight'){
   cyl(g,0xa6c1d9,0,0,0,.113,2.127,1,8).rotation.z=PI/2;
   for(const s of sides)for(let i=0;i<3;i++)cyl(g,i===2?0x585276:ink,s*(.554+.164*i),0,0,.733-.109*i,.151,1,10).rotation.z=PI/2;
  }else if(name==='chalk'){
   cyl(g,0xfffcd3,0,0,0,.125,.798,1,7).rotation.z=.739;
  }else{
   stone(g,0x54d9ff,0,0,0,.326,.431,.346,1);
   ball(g,cream,-.106,.151,.277,.056);
  }
  bake(g);g.visible=false;assets.set(name,g);
  const piece=g.clone();piece.visible=true;return piece;
 }
 // Le profil a une largeur constante en mètres, même quand l’onde grandit.
 // Un seul maillage réutilisé suit le rayon et la hauteur du test de contact.
 function surge(g,o){
  const n=96,blue=o.color===0x68ddff,rose=o.color===0xff85c9;
  const colors=blue?[0x137ccc,0x24cdff,0xf2ffff,0xc0faff,0x49ccfa,0x1b8bdb]:
   rose?[0xa13ab8,0xec6eca,0xfffcdb,0xffdfef,0xff84ab,0xaa58be]:
   [0xdb6344,0xff9f40,0xfffeae,0xffe26e,0xffb345,0xbc4b46];
  const geometry=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(18*n),3);
  const axis=[],triangles=[],rgb=[];
  for(let i=0;i<n;i++){
   const a=i*PI*2/n;
   axis.push([sin(a),cos(a),a]);
   for(let j=0;j<6;j++){
    const c=new T.Color(colors[j]);c.multiplyScalar(i%7===0?1.06:i%3===0?.81:1);
    rgb.push(c.r,c.g,c.b);
    if(j){
     const u=i*6+j,v=((i+1)%n)*6+j;
     triangles.push(u-1,v-1,u,u,v-1,v);
    }
   }
  }
  geometry.setAttribute('position',points.setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geometry.setIndex(triangles);
  const crest=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  crest.frustumCulled=false;g.add(crest);
  function shapeWave(r,h,t){
   for(let i=0;i<n;i++){
    const [x,z,a]=axis[i],j=i*6;
    const k=h*(.91+.118*sin(a*8-t*5.31)+.071*cos(a*13+t*7.38)),lip=.073*sin(11*a+t*7);
    points.setXYZ(j,x*(r-.41),.109,z*(r-.41));
    points.setXYZ(j+1,x*(r-.193),.47*k,z*(r-.193));
    points.setXYZ(j+2,x*(r+lip-.11),k,z*(r+lip-.11));
    points.setXYZ(j+3,x*(r+lip+.096),k+.026,z*(r+lip+.096));
    points.setXYZ(j+4,x*(r+.18),.643*k,z*(r+.18));
    points.setXYZ(j+5,x*(r+.31),.094,z*(r+.31));
   }
   points.needsUpdate=true;
  }
  return shapeWave;
 }
 function create(o){
  const {kind,look,color}=o;
  const g=group(root),hot=mat(color,false),cold=mat(0xffe6a3,false);
  const warning=group(g),solid=group(g);
  let charge,toy,ring1,ring2,crest,arrows,blades;
  const area=kind==='lob'||kind==='zone'||kind==='seed',line=kind==='line';
  if(area||line){
   const heat=kind==='seed'?0xca364b:0xec3946;
   if(area){
    disk(warning,tint(heat,.358),0,.084,0,1,.015,44);
    band(warning,0xff585a,0,.112,0,1,.068);
    charge=band(warning,kind==='seed'?0xbeff95:0xfff3a1,0,.144,0,1,kind==='seed'?.036:.063);
    for(let i=0;i<8;i++){
     const a=PI*i*.25;
     const o=box(warning,cold,.854*sin(a),.149,.854*cos(a),.048,.024,.094);
     o.rotation.y=a;
    }
   }else{
    box(warning,tint(heat,.378),0,.092,.5,2,.016,1);
    for(const s of sides)box(warning,mat(0xff4559,false),s,.119,.5,.065,.028,1);
    charge=box(warning,cold,0,.146,0,2,.031,.018);
    arrows=group(g);
    for(let i=0;i<8;i++){
     const mark=group(arrows);
     for(const s of sides)box(mark,cold,s*.147,.134,0,.391,.021,.081).rotation.y=s*.581;
     bake(mark);
    }
   }
  }
  if(kind==='peel'){
   ring1=band(g,0xb7ff75,0,.124,0,1.26,.061,0,PI*2,16);
   for(let j=0;j<7;j++){
    const a=(j-3)*.338,q=.517;
    const m=group(solid,sin(a)*q,.234-cos(a)*.117,cos(a)*q);
    m.rotation.y=a;
    box(m,0x218b42,0,0,0,.216,.122,.251);
    box(m,0xb5ea74,0,.077,-.046,.207,.082,.268);
    box(m,0xff4a54,0,.115,-.096,.195,.062,.197);
   }
   bake(solid);
  }else if(kind==='shot'||kind==='return'||kind==='lob'||kind==='seed'){
   toy=shape(kind==='seed'?o.carnivore?'flower':'seed':look);toy.visible=true;g.add(toy);
   disk(solid,tint(ink,.389),0,.076,0,o.look==='weight'?.782:.348,.013,12);
   if(kind==='lob'||kind==='seed')ring1=band(solid,kind==='seed'?0x99ed75:0xffeb83,0,.157,0,.684,kind==='seed'?.043:.07);
  }else if(kind==='blast'){
   // Le disque brûlant reprend exactement la portée de l’indicateur.
   ring1=band(g,0xffd76b,0,.142,0,1,.065);
   ring2=band(g,0xff652f,0,.203,0,1,.113);
   for(let j=0;j<12;j++){
    const a=PI*j/6,v=group(solid,.57*sin(a),0,.57*cos(a));
    v.rotation.y=a;
    stone(v,j%2?hot:cold,0,.318,0,.291,.331+.188*cos(4*a),.37);
    cyl(v,hot,0,.38,.21,.162,1.08,.012,5).rotation.x=.64;
   }
   bake(solid);
  }else if(kind==='wave'){
   ring1=band(g,color,0,.117,0,1,.031);
   ring2=band(g,0xfff5dc,0,.127,0,1,.012);
   crest=surge(solid,o);
  }else if(kind==='line'){
   if(look==='neck'||look==='dam'||look==='rush'){
    box(solid,tint(color,.376),0,.111,.5,2,.103,1);
   }else if(look==='snip'){
    blades=group(g);
    for(const s of sides){
     const pivot=group(blades);
     facet(pivot,0xc3deed,0,0,.463,.337,.109,1,'bevel').rotation.x=-.042;
     box(pivot,cold,-.086*s,.047,.483,.077,.081,.953);
     bake(pivot);
     const grip=group(solid,s*.551,.493,0);
     ring(grip,red,0,0,-.041,.41,.186).rotation.x=PI*.5;
     grip.scale.z=.062;
    }
    ball(solid,gold,0,.556,0,.26,.18,.024);
   }else if(look==='log'){
    for(let i=0;i<4;i++){
     const z=.125+.25*i;
     cyl(solid,0x813e34,0,.51,z,.49,.236,1,8).rotation.x=PI*.5;
     for(const s of sides){
      cyl(solid,0xe6a66f,0,.51,z+s*.119,.404,.004,1,8).rotation.x=PI*.5;
      box(solid,0xc1723d,s*.424,.818,z,.198,.157,.21,s*.746);
     }
    }
   }else if(look==='water'){
    for(let i=0;i<17;i++){
     const z=(i+.5)/17,h=.474+.246*sin(i*1.67)**2;
     ball(solid,mat(0x259edc,false),0,.317,z,.812,h*.637,.061);
     stone(solid,mat(0x61e3ff,false),.09*cos(i),.582,z,.73,h*.63,.061);
     stone(solid,mat(0xdfffff,false),.22*sin(i),.589+h*.486,z,.51,.166,.05);
    }
   }else{
    for(let i=0;i<14;i++){
     const v=mat(i%2?0x6ab045:0x93d950);
     const h=i%3?.834:1.168;
     const spike=cyl(solid,v,0,h*.5,(i+.5)/14,.576,h,.021,6);
      spike.rotation.z=.349*sin(i*1.92);
      if(i%2)stone(solid,0xeb4c84,-.032,h*.804,(i+.5)/14,.259,.297,.023);
     spike.scale.z=.076;
    }
   }
   bake(solid);
  }else if(kind==='zone'){
   for(let i=0;i<10;i++){
    const a=i*PI/5;
    const p=cyl(solid,hot,.799*sin(a),.491,.799*cos(a),.181,1,.016,6);
    p.rotation.z=-.233*sin(a);p.rotation.x=.233*cos(a);
   }
   bake(solid);ring1=band(g,0xfff5a8,0,.143,0,1,.064);
  }else if(kind==='tide'){
   box(warning,hot,0,.151,0,25,.073,.281);
   for(let i=-16;i<=16;i++){
    const h=1+.088*sin(i*2);
    ball(solid,0x50c9ea,i*.813,.325,0,.793,h*.557,.519);
    ball(solid,0xe5ffff,i*.813,.765,0,.49,h*.214,.408);
   }
   bake(solid);
  }else if(kind==='sweep'){
   box(warning,tint(0xff673a,.366),0,.114,.5,2*o.width,.036,1);
   arrows=group(g);
   for(let j=0;j<20;j++){
    const a=2*PI*j/20,v=group(arrows,7.45*sin(a),.141,7.45*cos(a));
    v.rotation.y=a;
    for(const s of sides)box(v,cold,0,0,s*.166,.508,.038,.113).rotation.y=s*.776;
   }
   bake(arrows);
   for(const s of sides)box(warning,cold,o.width*s,.137,.5,.062,.025,1);
   if(look!=='neck'){
     for(let i=0;i<9;i++){
      const z=.061+i*.111;
      if(look==='snip'){
       box(solid,i===0?red:0xb0ccdf,0,.663,z,.691-.048*i,.194,.113);
       box(solid,0xfffbc3,.323-.024*i,.693,z,.08,.129,.116);continue;
      }
      stone(solid,hot,0,.471,z,.598,.533,.104);
      stone(solid,look==='water'?0xcaffff:cream,0,.832,z,.379,.163,.072);
     }
    bake(solid);
   }else box(solid,hot,0,.096,.5,.174,.031,1);
  }else if(kind==='sectors'){
   for(let i=0;i<4;i++){
    const a=.5*PI*i;
    const m=band(g,tint(color,.562),0,.096,0,12.58,12.573,a+PI*.375,PI*.25,16);
    for(const s of sides){
     const edge=a+s*PI/8;
     beam(g,hot,[0,.148,0],[12.443*sin(edge),.148,12.443*cos(edge)],.082);
    }
    for(let n=0;n<9;n++){
     const r=1.718+n*1.202,A=a+.216*sin(n*16.1);
     cyl(solid,hot,r*sin(A),.761,r*cos(A),.467,1.63,0,5);
    }
   }
   bake(solid);
  }
  return {g,warning,solid,charge,toy,ring1,ring2,crest,arrows,blades};
 }
 function item(o,t,dt,boss){
  const key=o.kind+'/'+(o.look||'')+o.color;
  let m=active.get(o);if(!m){
   if(!idle.has(key))idle.set(key,[]);
   m=idle.get(key).pop()||create(o);
   active.set(o,m);m.key=key;m.g.visible=true;m.timer=0;
   if(o.kind==='lob'&&o.age<0){
    const hand=o.look==='melon'||(o.look==='weight'&&o.serial%2)?boss.loot:boss.weapon;
    if(!m.from?.isVector3)m.from=new T.Vector3();hand.getWorldPosition(m.from);
   }else m.from=null;
  }
  const {g,warning,solid,charge,toy,ring1,ring2,arrows,blades}=m;
  const {x,z,age,wait,life,kind,r}=o,activated=age>=0;
  const k=clamp(age/life,0,1),start=wait?clamp(1+age/wait,0,1):1;
  g.visible=true;g.position.set(x,0,z);g.rotation.y=o.a||0;solid.visible=activated;warning.visible=!activated;
  if(kind==='peel'){
   ring1.scale.setScalar(.892+.058*sin(t*8));
   g.rotation.y=o.serial*2.347;g.scale.setScalar(min(1,(life-age)*3.496));
   if((m.timer-=dt)<=0){fx.bit(x,.118,z,0xc0ff6b,.34,.938,.13,.076,.458,.84);m.timer=.138}
  }else if(kind==='line'){
   warning.scale.set(o.w,1,o.length);charge.position.z=start;
    arrows.visible=!activated;
    arrows.children.forEach((v,i)=>{
     v.position.z=(i+(t*2.881%1))*o.length/8;
     v.visible=i%2===0||o.length>8;
    });
    if(blades){
     blades.visible=activated;
     blades.children.forEach((v,i)=>{
      const s=i?1:-1;
      v.position.set(s*.112,.524,.014);
      v.rotation.y=s*Math.atan2(o.w*1.168*(1-2*clamp(k*2.336,0,1)),o.length);
      v.scale.z=o.length;
     });
    }
   solid.scale.set(o.w,max(.041,sin(k*PI)**.53),o.length);
    if(o.travel&&activated){
     const u=k*k*(3-2*k);
     solid.scale.z=max(.01,o.length*u);
     if((m.timer-=dt)<=0){
      const vx=sin(o.a),vz=cos(o.a);
      for(const s of [-1,1])fx.bit(x+vx*o.length*u+s*.739*vz,.223,z+vz*o.length*u-s*.739*vx,
       b.id===1?0xffdda8:0xfff6cb,-4.712*vx,2.359,-4.712*vz,.106,.363,8.739,1.62);
      m.timer=.026;
     }
    }
    if(activated&&o.look==='water'&&(m.timer-=dt)<=0){
     for(let i=0;i<7;i++){
      const d=(i+Math.random())*.14*o.length;
      fx.bit(x+d*sin(o.a),.653,z+d*cos(o.a),i%3?0xb9f9ff:o.color,3.54*sin(o.a),1.893,3.54*cos(o.a),.072,.317,8.739,1.845);
     }
     m.timer=.059;
    }
  }else if(kind==='zone'){
   warning.scale.set(r,1,r);charge.scale.setScalar(max(.04,start));
   solid.scale.set(r,(o.look==='geyser'?3.69:1.422)*sin(k*PI),r);
   ring1.visible=activated;ring1.scale.setScalar(max(.001,r*(.62+k*.469)));
  }else if(kind==='blast'){
   const spread=r*(1-(1-k)**5),fade=(1-k)**2;
   ring1.scale.setScalar(spread);ring1.visible=k<.38;
   ring2.scale.setScalar(r*(.28+min(1,k*3)*.72));ring2.visible=k<.51;
   solid.scale.set(spread,3.54*fade,spread);solid.rotation.y=k*.69;
  }else if(kind==='wave'){
   ring1.visible=ring2.visible=activated;
   if(activated){
    ring1.scale.setScalar(r+.433);ring2.scale.setScalar(r+.48);
    m.crest(r,o.h,t);
    if((m.timer-=dt)<=0){
     for(let i=0;i<6;i++){
      const a=i*PI/3+t*2.489;
      fx.bit(x+r*sin(a),o.h,z+r*cos(a),i%2?0xfff9d6:o.color,
       sin(a)*2.831,.773+.617*cos(3*a),cos(a)*2.831,.071,.326,6.11,1.34);
     }
     m.timer=.039;
    }
   }
  }else if(kind==='tide'){
   solid.scale.y=1+.149*sin(13*t);
  }else if(kind==='sweep'){
   warning.scale.z=solid.scale.z=r;
    arrows.visible=!activated;
    if(!activated){arrows.scale.setScalar(r/7.45);arrows.rotation.y=start*.981}
  }else if(kind==='sectors'){
   g.visible=o.age>-.995;solid.scale.y=.269+sin(k*PI);g.rotation.y=o.a;
  }else if(toy){
   if(kind==='lob'||kind==='seed'){
    warning.visible=true;warning.scale.set(r,1,r);
    charge.scale.setScalar(max(.021,activated?k:start));
    if(kind==='seed'){
     toy.visible=activated;toy.scale.setScalar(.677+k*1.236+.054*sin(t*9.268));
     toy.position.y=.377;toy.rotation.y=t*3.732;
    }else{
     toy.visible=true;
     const drop=m.from||(m.from={x:o.sx,y:b.size*.727,z:o.sz});
      toy.position.set((drop.x-x)*(1-start),activated?.57+.081*sin(t*8)+(o.look==='melon'?.71*Math.abs(sin(age*9))*Math.exp(-age*2.7):0):(1-start)*drop.y+start*.467+sin(start*PI)*4.829,(drop.z-z)*(1-start));
     toy.rotation.set(start*6.28,age*2.8,start*6.28);
     toy.scale.setScalar(1+sin(25*t)*.091*k);
     if(o.look==='bomb'&&activated){
      toy.scale.setScalar(1+(.064+.176*k*k)*sin(11*age+age*7));
      charge.scale.setScalar(.02+.98*k);
     }
     if(o.look==='bomb'&&activated&&m.timer<=0){
      fx.bit(x,1.277,z,0xffb837,.242,.827,.14,.133,.216,1.169);m.timer=.057;
     }
    }
    ring1.visible=activated;ring1.scale.setScalar(.856+sin(t*12.566)*.099);
   }else{
    toy.visible=activated;toy.position.y=o.y;toy.rotation.set(.238*sin(3*t),age*3.417,age*5.33);
    if(o.look==='beaver')toy.rotation.set(.118*sin(17*age),0,.085*cos(17*age));
    if(o.look==='desk')toy.rotation.set(age*3.1,.473*sin(age*6),age*1.989);
    if(o.look==='pad')toy.rotation.set(.16,.3*sin(age*6),age*6.477);
    if(o.look==='bottle')toy.rotation.set(.142,sin(age*5),age*5);
    if(activated&&m.timer<=0){fx.bit(x,o.y,z,o.color,0,.325,0,.071,.267,2.61);m.timer=.053}
   }
   m.timer-=dt;
  }
 }
 const nozzle=new T.Vector3(),arc=new T.Vector3();
 let waterDelay=0;
 function update(f,t,dt,boss){
  for(const [o,m] of active)if(!f.objects.includes(o)){
   m.g.visible=false;idle.get(m.key).push(m);active.delete(o);
  }
  for(const o of f.objects)item(o,t,dt,boss);
  if(boss.nozzle&&f.action==='spray'&&(waterDelay-=dt)<=0){
   // La bouteille pivote avec le poignet. Les jets partent du bouchon.
   boss.nozzle.getWorldPosition(nozzle);
   for(const o of f.objects){
    if(o.kind!=='line'||o.age<-.053||o.age>o.life)continue;
    for(let i=0;i<17;i++){
     const progress=i*.057+Math.random()*.056;
     arc.set(o.x+sin(o.a)*3.664,.527,o.z+cos(o.a)*3.664);
     arc.lerp(nozzle,1-progress);
     fx.bit(arc.x,arc.y+.336*sin(progress*PI),arc.z,i%4?0x88efff:0xf1ffff,
       3.275*sin(o.a),.15-progress*1.993,3.275*cos(o.a),.143,.107,1.3,1.095);
    }
   }
   waterDelay=.037;
  }
 }
 return {update,shape};
}

// Repères portés par les objets eux-mêmes. La glace et les brasiers
// ont des silhouettes distinctes, y compris à contre-jour.
function AmberRipostes(T,B,root,b,fx,boss){
 const {abs,sin,cos,min,max,PI,hypot}=Math;
 const {group,box,ball,band,disk,facet,cyl,star,mat,pool,bake}=B;
 const gold=0xffd468,ivory=0xfff6d5,ice=0x5be7ff,hot=0xff653b;
 const ring=group(root),swipe=group(root),exposed=group(root);
 const w=band(ring,0xff653e,0,.146,0,1,.031);
 const progress=band(ring,0xffe6a1,0,.161,0,1,.026);
 const circle=group(ring);
 for(let i=0;i<16;i++){
  const a=PI*i/8;
  const tooth=cyl(circle,mat(0xff8244,false),sin(a),.154,cos(a),.033,.462,0,4);
  tooth.rotation.y=a;
 }
 for(let j=0;j<3;j++){
  const q=band(swipe,j===1?ivory:hot,0,0,0,1,.064,.33+j*2.094,1.56,20);
  q.rotation.z=.044;
 }
 const guard=group(root);
 for(let j=0;j<9;j++){
  const a=PI*2*j/9;
  const s=band(guard,0x88e7ff,0,0,0,1,.034,a,.451,10);
  s.rotation.x=0;
 }
 for(let j=0;j<4;j++){
  const a=j*PI*.5;
  facet(guard,ivory,sin(a),cos(a),0,.185,.193,.068,'gem').rotation.z=a;
 }
 bake(guard);bake(circle);
 for(let j=0;j<4;j++){
  const a=j*PI*.5;
  const p=group(exposed,.671*sin(a),0,.671*cos(a));p.rotation.y=a;
  for(const s of [-1,1])box(p,mat(j%2?gold:ivory,false),s*.13,.067,0,.318,.074,.092,.571*s);
 }
 bake(exposed);
 const ray=group(root),strand=[];
 if(b.id===2)for(let j=0;j<6;j++){
  const v=group(ray);
  for(let k=0;k<8;k++){
   const q=facet(v,k%2?0xa9d844:0x418955,0,.13+.166*sin(k*.421),k*.125,.079,.081,.101);
   if(k%2===0)ball(v,0x78d155,.139,.264,k*.125,.171,.061,.041);
  }
  bake(v);strand.push(v);
 }
 const caller=group(boss.left,0,.247,.131);
 if(b.id===3){
  facet(caller,0x29233f,0,0,0,.242,.444,.061,'bevel');
  box(caller,mat(0x84facc,false),0,0,.037,.199,.311,.024);
  box(caller,ivory,0,-.183,.046,.069,.021,.013);
  ball(caller,0x343b5f,.056,.168,-.046,.028);
  bake(caller);
 }
 const sand=group(root);
 if(b.id===1){
  for(let i=0;i<10;i++){
   const a=i*.628319;
   facet(sand,i%2?0xffd16c:0xdb814b,.561*sin(a),0,.561*cos(a),.509,.584,.459).rotation.z=a;
  }
  bake(sand);
 }
 const spiral=group(root);
 for(let i=0;i<6;i++)band(spiral,i%2?0xffbe65:0xfffaaf,0,0,0,1,.051,i*PI/3,.674,13);
 bake(spiral);
 let next=0;
 function update(f,p,t,dt,cam){
  const play=f.life>0&&f.hp>0,open=play&&f.canHit;
  const cast=f.stage==='cast',pre=f.stage==='windup';
  const c=f.retaliation;
  ring.visible=!!c&&!c.triggered;swipe.visible=!!c&&c.triggered;
  if(c){
   const q=min(1,c.age/c.wind);
   ring.position.set(c.x,0,c.z);ring.scale.set(c.r,c.high?2.82:1,c.r);
   progress.scale.setScalar(max(.007,q));
   circle.rotation.y=t*3.47;circle.scale.y=.35+q*1.04;
   const v=max(0,(c.age-c.wind)/.286);
   swipe.position.set(c.x,.43+v*(c.high?3.673:1.021),c.z);
   swipe.rotation.y=v*6.28;swipe.scale.setScalar(.68+c.r*v);
  }
  guard.visible=play&&f.shield>0&&!open;
  if(guard.visible){
   const u=1-f.shield/.241;
   guard.position.set(f.x+f.r*sin(f.a),f.y+min(2.156,b.size*.421),f.z+f.r*cos(f.a));
   guard.scale.setScalar(.351+.84*sin(u*PI));guard.quaternion.copy(cam.quaternion);guard.rotateZ(u*1.064);
  }
  const aim=f.throat?.focus||f;
  exposed.visible=open;
  if(open){
   const s=f.throat?.focus.y??(b.id===2?b.size*.438:1.43);
   exposed.position.set(aim.x,s+.315+.116*sin(8*t),aim.z);
   exposed.rotation.y=t*2.436;
   exposed.scale.setScalar((b.id===4?.844:1.55)*(1+.092*sin(t*12)));
  }
  spiral.visible=f.critical>0&&play;
  if(spiral.visible){
   const u=1-f.critical/.284;
   spiral.position.set(aim.x,.594+u*1.737,aim.z);spiral.scale.setScalar(1+u*1.624);
   spiral.rotation.y=t*9;
  }
  sand.visible=b.id===1&&f.submerged>.094;
  if(sand.visible){
   sand.position.set(f.x,.136,f.z);sand.scale.setScalar(.724+.511*abs(sin(t*11)));sand.rotation.y=t*5;
  }
  const ringUp=(f.action==='call'&&(pre||cast));
  caller.visible=b.id===3&&ringUp;
  if(b.id===3)boss.loot.visible=!ringUp;
  if(b.id===0)boss.weapon.visible=!f.objects.some(o=>o.look==='bottle');
  if(strand.length){
   let i=0;
   for(const o of f.objects)if(o.kind==='seed'&&o.age>0&&i<strand.length){
    const v=strand[i++];v.visible=true;
    v.position.set(f.x,0,f.z);v.rotation.y=Math.atan2(o.x-f.x,o.z-f.z);
    v.scale.z=hypot(o.x-f.x,o.z-f.z);
   }
   for(;i<strand.length;i++)strand[i].visible=false;
  }
  if((next-=dt)>0||!play)return;
  next=.051;
  if(sand.visible)for(let i=0;i<4;i++)fx.bit(f.x,.211,f.z,0xffd274,cos(t+i*4)*2,2,sin(t+i*4)*2,.164,.434,9);
  if(open||f.boost>0){
   const v=open?aim:p;
   for(const s of [-1,1])fx.bit(v.x+s*.9*sin(t*9),.772+(v.y||0),v.z+s*.9*cos(t*9),open?gold:ice,0,2.406,0,.092,.588,3.8,1.683);
  }
 }
 return update;
}

// Les dégâts sont projetés dans le monde, les deux jauges restent lisibles
// quelle que soit la distance de caméra. La jauge claire retarde la perte.
// Une vraie bulle dans l'arène. Son talon suit l'os du crâne, y compris
// quand le professeur allonge le cou. Les syllabes suivent les caractères.
function AmberParole(T,root,camera,audio,b){
 const map=document.createElement('canvas'),ctx=map.getContext('2d');
 map.width=512;map.height=152;
 const texture=new T.CanvasTexture(map);
 texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;
 texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
 const material=new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,fog:false});
 const bubble=new T.Sprite(material),pos=new T.Vector3(),eye=new T.Vector3();
 bubble.renderOrder=12;bubble.center.set(.5,0);bubble.visible=false;root.add(bubble);
 const voices=['star','speed','gardenBoss','coast','teacher'];
 const rate=b.rate??[.038,.031,.044,.036,.043][b.id];
 let tail=0,tucked=false,lines=[],spoken=0,left=0,next=0,text='',age=0,width=0,height=0;
 function draw(n){
  ctx.clearRect(0,0,512,152);
  const x=256-width/2,y=133-height;
  function paint(x,y,w,h,cut,col){
   ctx.fillStyle=col;ctx.fillRect(x+cut,y,w-2*cut,h);
   ctx.fillRect(x,y+cut,w,h-cut*2);
  }
  paint(x,y,width,height,9,'#201935');
  paint(x+4,y+4,width-8,height-9,6,b.css);
  paint(x+7,y+7,width-14,height-16,6,'#fff5dc');
  const tx=256-tail*(width*.5-32);
  const tip=(s,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(tx-s,121);ctx.lineTo(tx+s,121);ctx.lineTo(tx-tail*s*.95,121+s*1.6);ctx.fill()};
  tip(18,'#201935');tip(12,'#fff5dc');
  ctx.fillStyle='#32233d';ctx.font='31px Jersey, sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';
  let i=0;
  lines.forEach((s,j)=>{
   const w=Math.min(width-37,ctx.measureText(s).width);
   ctx.fillText(s.slice(0,Math.max(0,n-i)),256-w/2,y+30+32*j,width-37);i+=s.length;
  });
  texture.needsUpdate=true;
 }
 function say(s){
  if(!s)return;
  ctx.font='31px Jersey, sans-serif';
  lines=[];let row='';
  for(const word of s.split(' ')){
   if(ctx.measureText(row+' '+word).width>451&&row&&lines.length<2){lines.push(row);row=''}
   row+=(row?' ':'')+word;
  }
  lines.push(row);text=lines.join('');
  width=Math.min(504,Math.ceil(Math.max(...lines.map(s=>ctx.measureText(s).width))+40));height=26+32*lines.length;
  spoken=age=next=0;left=(b.hold??1.255)+rate*text.length;
  draw(0);
 }
 function tick(dt,head,f={}){
  if(!left){bubble.visible=false;tucked=false;return}
  left=Math.max(0,left-dt);age+=dt;next-=dt;
  const before=spoken;
  while(next<=0&&spoken<text.length){
   const ch=text[spoken++];
   if(/[a-zÀ-ÿ0-9]/i.test(ch))audio.letter(ch,false,spoken,f.demon&&(f.stage!=='rebirth'||f.cinemaAge>2.12)?'infernal':b.voice??voices[b.id],Math.max(0,(spoken-before-1)*rate));
   next+=/[,.!?…]/.test(ch)?.096:rate;
  }
  const exit=['won','lost'].includes(f.stage);
  if(exit&&f.cinemaAge>1.98)left=Math.min(left,.15);
  pos.copy(head);pos.y+=b.size*.273+.219;
  if(f.weak)pos.y+=.21;
  eye.copy(pos).project(camera);
  const d=pos.distanceTo(camera.position);
  const s=Math.max(.56,Math.min(1,age*8))*Math.min(1.05,Math.max(.69,camera.aspect));
  const w=Math.min(10.47,Math.max(3.736,d*.663))*s;
  // Quand la tête atteint le bord supérieur, dégager la réplique sur
  // le côté, à la profondeur du crâne. Le talon continue de le désigner.
  const scaleY=camera.projectionMatrix.elements[5]*w/Math.max(.5,d);
  const top=(height+19)/512*scaleY;
  const high=eye.y+top>(exit||f.stage==='intro'?.84:.742)&&eye.y<1.46;
  const side=high?(tail&&Math.abs(eye.x)<.12?tail:eye.x>0?-1:1):0;
  if(side!==tail||before!==spoken){tail=side;draw(spoken)}
  if(high){
   const half=width/1024*scaleY/camera.aspect;
   eye.x=Math.max(-.976+half,Math.min(.976-half,eye.x+side*(half+(f.demon?.218:.123))));
   eye.y=Math.min(.703-top,eye.y-.103);
   pos.copy(eye).unproject(camera);
  }
  // Une bulle déportée reste attachée au locuteur, devant ses cornes.
  material.depthTest=!high&&!b.foreground;
  bubble.position.copy(pos);
  bubble.scale.set(w,w*152/512,1);
  material.opacity=Math.min(1,left*6.4,age*11);
  bubble.visible=eye.z<1&&eye.z>-1&&eye.y<1&&Math.abs(eye.x)<1.17&&(f.submerged??0)<.17&&!!left;
  // Libérer l'espace juste sous le vitrail quand le personnage y parle.
  tucked=bubble.visible&&Math.abs(eye.x)<.651&&eye.y>.367;
 }
 return {say,tick,get active(){return left>0},get tucked(){return tucked&&bubble.visible},get speaking(){return left>0&&spoken<text.length},clear(){left=0;bubble.visible=false}};
}

function AmberVitrail(T,camera,b,audio,root){
 const voice=AmberParole(T,root,camera,audio,b);
 const heart='<i class="lifeGem"><i></i></i>';
 const hud=document.createElement('div'),css=hex=>'#'+hex.toString(16).padStart(6,'0');
 hud.id='duelHUD';hud.style.setProperty('--enamel',b.css);
 const stars='<i class="sceauGrotte"></i>';
 const gauge='<div class="verre"><div class="perte"></div><div class="sang"></div><div class="eclat"></div></div>';
 hud.innerHTML='<div class="nameplate"><div class="titreBoss">'+stars+'<strong>'+b.name+'</strong><span></span></div>'+gauge+
    '<div class="choc"><i></i></div><div class="castName"></div><div class="guardHint"></div></div>'+
    '<div class="playerLife" role="img">'+heart.repeat(3)+'<small>Riposte</small></div>'+
    '<div class="vignette"></div><div class="impactDuel"></div><div class="lockGem"></div><div class="direction"><i></i></div>'+
    '<div class="rideauGarde"></div><div class="titleDuel"><span></span><strong></strong><small></small></div>';
 document.body.append(hud);
 const el=sel=>hud.querySelector(sel);
 const title=el('.titleDuel'),hint=el('.guardHint'),banner=el('.castName'),playerLabel=el('.playerLife'),phase=el('.titreBoss span');
 const rim=el('.vignette'),bonus=el('.playerLife small'),arrow=el('.direction'),lock=el('.lockGem'),broken=el('.choc i');
 const bars=Array.from(hud.querySelectorAll('.verre')).map(g=>({light:g.children[0],value:g.children[1],lost:1}));
 const pos=new T.Vector3(),front=new T.Vector3(),point=new T.Vector3(),labels=[];
 const buds=b.id===2?document.createElement('div'):null;
 if(buds){
  buds.className='budsLeft';buds.hidden=true;buds.innerHTML='<i></i>'.repeat(4);
  phase.before(buds);
 }
 const hearts=Array.from(hud.querySelectorAll('.lifeGem')),burst=el('.impactDuel');
 const name=el('.titreBoss strong');
 let mode='',side=0,life=-1;
 function words(s){voice.say(s)}
 function popup(o){
  let a=labels.find(v=>!v.show);
  if(!a){
   a={node:document.createElement('div')};a.node.className='hurtText';labels.push(a);hud.append(a.node);
  }
  // Deux coups simultanés (impact et renvoi, par exemple) ne
  // doivent pas se superposer ni masquer le regard du gardien.
  const numbers=typeof o.message==='number'||/^(✦ |−|\+)\d/.test(o.message);
  const lane=numbers?++side%4:0;
  Object.assign(a,{...o,age:0,show:true,numbers,offset:numbers?(lane%2?1:-1)*(lane<2?1.77:3.47):0});
  a.node.textContent=o.message;a.node.style.color=css(o.color);
 }
 function bar(i,n,dt){
  const m=bars[i];m.lost=Math.max(n,SnowMotion.damp(m.lost,n,4,dt));
  m.value.style.transform='scaleX('+n+')';m.light.style.transform='scaleX('+m.lost+')';
 }
 function titleCard(type,f){
  if(mode===type)return;
   if(type==='play'&&mode==='intro')voice.clear();
   mode=type;
  hud.dataset.phase=mode;
  if(type==='play'){title.hidden=true;return}
  title.hidden=false;
  if(type==='rebirth'){
   title.children[0].textContent='Allard vaincu';
   title.children[1].textContent='Victoire !';
   title.children[2].textContent='';
   for(const a of labels){a.show=false;a.node.hidden=true}
   bars[0].lost=0;bar(0,0,0);
   return;
  }
  title.children[0].textContent=type==='intro'?b.place:type==='won'?b.name+' vaincu':'Retour auprès d’Arthur';
  title.children[1].textContent=type==='intro'?(f.demon?'Allard infernal':b.name):type==='won'?'Victoire !':'Défaite';
  title.children[2].textContent=type==='intro'?(f.demon?'COURS DE RATTRAPAGE':'GARDIEN '+['I','II','III','IV','V'][b.id]):type==='won'?'Coffre '+b.gem+' chez Arthur':b.id?'Clé reçue  ·  '+AmberGardiens[b.id-1].gem:'Clé brisée';
  if(type!=='intro'){
   const victory=type==='won';
   const mark=document.createElement('em');mark.className='tempsDuel';
   mark.textContent=(f.record?'Record   ':'')+AmberTempsDuel(Math.max(1,Math.round(f.time*10)))+'   ·   '+
    (victory&&f.damage===0?'Sans dégâts':f.parries+' esquive'+(f.parries>1?'s':'')+' parfaite'+(f.parries>1?'s':''));
   title.append(mark);
  }
  title.animate?.([{opacity:0,transform:'translate(-50%, 32%) scale(.78)'},{opacity:1,transform:'translate(-50%,-6%) scale(1.044)',offset:.74},{opacity:1,transform:'translate(-50%,0) scale(1)'}],
    {duration:type==='intro'?415:672,delay:type==='intro'?0:1860,fill:'backwards',easing:'ease-out'});
 }
 function update(f,p,dt,limit,on,head,cinema){
  const type=['intro','lost','won','rebirth'].includes(f.stage)?f.stage:'play';
  titleCard(type,f);
  if(type==='rebirth'){
   // Tous les effets sont synchronisés sur le temps du jeu pour que
   // mettre en pause pendant le faux générique fige aussi les textes.
   const age=f.cinemaAge,ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
   const start=ease((age-.519)/.31),end=ease((age-1.602)/.386),burn=age>=2.23;
   if(burn!==hud.classList.contains('rise')){
    hud.classList.toggle('rise',burn);
    title.children[0].textContent='Cours de rattrapage';
    title.children[1].textContent='Allard infernal';
   }
   const power=burn?ease((age-2.32)/.461)*(1-ease((age-3.858)/.568)):start*(1-end);
   title.style.opacity=String(power);
   title.style.transform='translateX(-50%) scale('+(burn?.875+.125*power:.7+.3*start-.233*end)+') rotate('+(-7*end*(+!burn))+'deg)';
   hud.style.setProperty('--fire',String(.26*ease((age-1.412)/.81)*(1-ease((age-2.213)/1.52))));
   bar(0,.5*ease((age-2.833)/1.202),dt);
  }else if(hud.classList.contains('rise')){
   hud.classList.remove('rise');title.style.removeProperty('opacity');title.style.removeProperty('transform');
  }
  if(f.demon&&(type!=='rebirth'||f.cinemaAge>2.239)&&!hud.classList.contains('infernal')){
   name.textContent='Allard infernal';hud.classList.add('infernal');phase.textContent='IV';
  }
  if(type==='play'){
   bar(0,f.hp/b.hp,dt);
   const phrase=f.title;
   if(banner.textContent!==phrase){banner.textContent=phrase;banner.hidden=!phrase}
   banner.classList.toggle('open',f.canHit);
   const advice=f.tip||'';
   if(buds&&buds.dataset.left!==String(f.buds)){
    buds.hidden=!f.buds;buds.dataset.left=f.buds;
    buds.setAttribute('aria-label',f.buds+' à couper');
    Array.from(buds.children).forEach((leaf,j)=>{
     leaf.hidden=j>=f.planted;leaf.classList.toggle('cut',j>=f.buds);
    });
   }
   if(hint.textContent!==advice)hint.textContent=advice;
   hint.hidden=!!phrase&&(f.tip===phrase||f.stage==='phase')||!advice;
   hint.classList.toggle('counter',!!f.retaliation);
   const phaseNumber=f.demon?'IV':['','I','II','III'][f.phase];
   if(phase.textContent!==phaseNumber)phase.textContent=phaseNumber;
   broken.style.transform='scaleX('+f.break/limit+')';
   if(life!==f.life){
    hearts.forEach((node,i)=>{
     node.classList.toggle('spent',i>=f.life);
     if(life>=0&&(i<life)!==(i<f.life))node.animate?.([
      {transform:'scale(1.08)'},{transform:'scale(1.47) rotate(-13deg)',filter:'brightness(3)'},{transform:'none'}],{duration:347});
    });
    playerLabel.setAttribute('aria-label',f.life+' sur 3 cœurs');life=f.life;
   }
   bonus.hidden=f.boost<=0;
   rim.style.opacity=String(Math.min(.791,f.blink*1.52+(f.life===1?.13+.091*Math.sin(f.time*4):0)));
   hud.classList.toggle('low',f.life===1);
  }else rim.style.opacity='0';
  camera.updateMatrixWorld();
  voice.tick(dt,head,f);
  hud.classList.toggle('speaks',voice.tucked);
  // Même si une réplique passe près de la barre, garder les consignes
  // urgentes dans le cadre. Le compteur de bourgeons reste sur le vitrail.
  hud.classList.toggle('urgent',!!(f.retaliation||b.id===4&&!!f.weak||f.action==='pursuit'));
  const punch=Math.max(f.slow/.19,f.critical/.284);
  burst.classList.toggle('parry',f.slow>0);
  burst.style.opacity=String(cinema&&type==='play'?punch*.462:0);
  if(type==='won'||type==='lost'){
   const age=f.cinemaAge||0;
   hud.style.setProperty('--shade',Math.min(.83,Math.max(0,(age-1.6)*.537)).toFixed(2));
  }
  const subject=f.action==='lever'?f:f.throat?.focus||f;
  point.set(subject.x,subject!==f?subject.y+.14:b.size*.546,subject.z);
  pos.copy(point).project(camera);
  const ahead=pos.z<1&&pos.z>-1&&Math.abs(pos.x)<.926&&Math.abs(pos.y)<.837;
  lock.hidden=type!=='play'||!ahead||!on;
  if(!lock.hidden){lock.style.left=(.5+pos.x*.5)*100+'%';lock.style.top=(.5-pos.y*.5)*100+'%'}
  arrow.hidden=type!=='play'||ahead;
  if(!arrow.hidden){
   camera.getWorldDirection(front);
   const a=SnowMotion.angle(Math.atan2(subject.x-p.x,p.z-subject.z)-Math.atan2(front.x,-front.z));
   arrow.style.transform='rotate('+a+'rad)';
  }
  for(const a of labels){
   if(!a.show)continue;
   a.age+=dt;const u=a.age/.818;
   if(u>=1){a.node.hidden=true;a.show=false;continue}
   pos.set(a.x,a.y+1.037*u,a.z).project(camera);
   a.node.hidden=pos.z>=1||pos.z<=-1;
   if(a.node.hidden)continue;
   a.node.style.left=(.5+pos.x*.5)*100+'%';a.node.style.top=(.5-pos.y*.5)*100+'%';
   const push=a.offset*(.693+Math.sqrt(u)*.848);
   const lift=a.numbers?u*1.411:-.716-u*1.17;
   a.node.style.transform='translate(-50%,-50%) translate('+push+'em,'+lift+'em) scale('+(1+.209*Math.sin(u*6.28))+')';
   a.node.style.opacity=Math.min(1,(1-u)*3.114).toFixed(2);
  }
 }
 return {words,popup,update,get speaking(){return voice.speaking},remove:()=>hud.remove()};
}
