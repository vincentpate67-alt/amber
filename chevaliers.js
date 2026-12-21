'use strict';
// Silhouettes originales des habitants du refuge. Les visages utilisent un
// petit calque de pixels posé sur les volumes, y compris les regards de côté.
function AmberPersonnage(T,B,parent,id){
 const {PI,sin,cos,min,max,abs}=Math;
 const {group,ball,stone,cyl,box,beam,facet,paint,panel,mat,bake,pool,glint,ring,bottle}=B;
 const king=id===-1,idol=id===0,tah=id===1,ham=id===2,vic=id===3,prof=id===4,bro=id===5;
 const [skin,blush,hair,glintHair,top,pants,shoe,trim]=[
  [0xe8a076,0xce7352,0x331f26,0x462e33,0x354984,0x31263d,0x573344,0xffbb39],
  [0xffc19b,0xf38f73,0x201c2b,0x332d45,0xf7f6fc,0x272440,0xfcfaff,0x58e6fe],
  [0x995638,0x783822,0x211c29,0x392937,0xffcc48,0x29315b,0xf1fffa,0x00c5a6],
  [0xf8c19c,0xdc8d77,0x483937,0x584949,0x84b857,0x28616c,0x6a483d,0xffcb49],
  [0xedb48e,0xc97961,0x2a2029,0x392937,0x303451,0x495567,0x362a3a,0xffb12f],
  [0xedab7e,0xbd6b54,0x9d673e,0xcd9454,0xfbc62c,0x27253c,0x2c2641,0x37b8f5],
  [0xf7b58d,0xd78b6a,0x4c3438,0x683f36,0xffb64c,0x385887,0x714437,0xace55e]
 ][id+1];
 const C=0xffbd3d,edge=0xffe399,cream=0xfff0cc,navy=0x273052,ink=0x271c2c,lilac=0x978bb0,
       white=0xfff6ec,brass=0xb3692a,red=0xcd2541,leather=0x7d4232,aqua=0x65e3ff;
 const sides=[-1,1],shape=ham?1.26:prof?1.145:1;
 const root=group(parent),body=group(root),base=group(body),head=group(body,0,1.976,0);
 const shade=pool(root,0,id<0?.052:.098,0,1.95*shape,1.09,0x12122d,.57);
 const headPieces=group(head),parts=group(base);
 const locks=[],shine=ham?group(head):null;
 // Dessiner les traits à une résolution fixe évite de changer leur épaisseur
 // selon que la caméra est libre ou rapprochée pendant la conversation.
 const face=paint(64,46,()=>{});let prior='',emberEyes=false;
 const pix=face.map.image.getContext('2d');
 function drawEyes(expression,look,speak){
  const closed=expression==='sleep',hurt=expression==='ouch',angry=expression==='mad'&&!idol||prof;
  const key=expression+'/'+look+'/'+speak+'/'+emberEyes;if(key===prior)return;prior=key;pix.clearRect(0,0,64,46);
  const mark=(x,y,w,h,c)=>{pix.fillStyle=c;pix.fillRect(x,y,w,h)};
  const black='#281b2b',brown=prof?'#663c31':tah?'#281725':'#35202c',pink=tah?'#c86b4a':'#fa9870';
  for(const s of sides){
   const x=32+(idol?13:15)*s,lid=angry?3:king||vic?2:0;
   mark(x-6,29,12,2,pink);for(let j=0;j<3;j++)mark(x-5+j*4,28+(j%2),2,2,tah?'#e98d5e':'#ffb18a');
   if(closed||hurt||expression==='cheer'||expression==='wink'&&s>0){
    const y=closed?21:17;
    for(let i=0;i<15;i++)mark(x-7+i,y+(closed?-1:1)*Math.floor(Math.abs(7-i)*.54),1,3,black);
    if(hurt)for(let i=0;i<11;i++)mark(x-5+i,23+Math.floor((i-5)*.49)*s,1,2,black);
   }else{
    mark(x-8,14+lid,16,10-lid,'#fff0dd');mark(x-7,23,14,2,'#debbb9');
    const c=x+look;
    mark(c-4,14+lid,9,10-lid,brown);mark(c-3,16+lid,6,6-lid,black);
    mark(c-3,22,6,2,prof?'#357396':'#985335');mark(c+1,16+lid,3,2,'#fff9e9');
    mark(x-9,13+lid,18,2,black);mark(x-7,24,14,1,brown);
    for(let j=0;j<3;j++)mark(x+s*(7+j),23-j,1,1,brown);
   }
   if(emberEyes&&!closed&&!hurt){
    mark(x-8,16,16,8,'#310d20');
    mark(x-7,17,14,6,'#ff401d');mark(x-5,18,10,4,'#ffcb42');
    mark(x-2+look,17,4,6,'#fffee0');mark(x-1+look,18,2,4,black);
   }
   for(let j=-9;j<=9;j++){
    const tilt=(angry?-1:hurt?1:0)*Math.round(s*j*.296)+(s<0&&vic?-3:tah&&s>0?-2:0);
    const y=5+tilt+Math.floor((j-s)**2/33);
    mark(x+j,y,1,j===9*s?2:king||vic||prof?5:3,brown);
   }
  }
  const y=king?37:36,wide=idol&&!hurt||expression==='cheer',w=wide?11:tah?9:6;
  if(tah){
   mark(23,y-2,18,6,'#673436');mark(25,y-3,14,9,'#98473b');mark(26,y+3,12,2,'#b56350');
  }
  if(idol&&speak&&!hurt){
   mark(23,y-3,18,8,black);mark(26,y-4,12,11,black);
   mark(25,y-3,14,2,'#fff6ee');mark(27,y+3,10,3,'#ff7786');
  }else if(speak||wide||hurt){
   mark(32-w,y-1,w*2,4,black);mark(33-w,y+1,w*2-2,4,black);
   mark(35-w,y+5,w*2-6,1,black);mark(36-w,y+3,w*2-8,2,'#fe6a76');
   if(!hurt)mark(33-w,y,w*2-2,2,'#fff6ee');
   if(idol){mark(32-w,y-1,4,2,'#ffecdf');mark(28+w,y-1,4,2,'#ffecdf')}
  }else if(closed){
   mark(30,y-1,4,4,brown);
  }else{
   if(tah)mark(24,y-1,16,4,'#743735');
   mark(32-w,y,w*2,1,brown);
   if(!angry){mark(31-w,y-1,2,1,brown);mark(31+w,y-1,2,1,brown);mark(34-w,y+1,2*w-4,1,tah?'#db8568':'#fff0d6')}
   else mark(31-w,y+1,2,1,brown);
  }
  face.map.needsUpdate=true;
 }
 drawEyes('rest',0,false);
 facet(headPieces,skin,0,0,0,1.012,.981,.857,'round',.261);
 panel(head,face,0,.009,.432,.767,.542);
 for(const s of sides){
  ball(headPieces,skin,s*.515,-.036,0,.111,.148,.096);
  ball(headPieces,blush,s*.542,-.044,.069,.056,.084,.032);
 }
 facet(headPieces,skin,0,-.045,.427,.105,.133,.125,'round');
 ball(headPieces,blush,0,-.075,.476,king?.104:.077,.058,.068);
 if(king||vic||ham||prof){
  for(const s of sides){
   const hue=ham?0x997d74:hair;
   if(!ham){
    const t=facet(headPieces,hue,s*.091,-.139,.448,.204,king?.066:.044,.058,'bevel');t.rotation.z=-s*.158;
   }
   if(!vic){
    const jaw=group(headPieces,s*.419,-.224,.1);jaw.rotation.z=s*.177;
    facet(jaw,hue,0,0,0,.159,.346,.431,'round');
    facet(headPieces,hue,s*.293,-.339,.309,.359,.135,.151,'bevel').rotation.z=s*.43;
   }
  }
  if(!vic)facet(headPieces,ham?0x9e7660:hair,0,-.398,.232,.645,.176,.283,'round');
  if(!ham)cyl(headPieces,hair,0,-.25,.408,.003,.073,14,4);
 }
 if(ham){
  // Crâne dégarni, petites branches de lunettes jusque derrière les oreilles.
  facet(headPieces,glintHair,0,.173,-.26,1.016,.512,.41);
  for(const s of sides){
   facet(headPieces,glintHair,s*.456,.152,-.019,.129,.358,.461);
   for(let i=0;i<3;i++)box(headPieces,hair,s*(.415-i*.033),.337+i*.021,.228,.032,.066,.028);
   const v=group(headPieces,s*.188,.019,.466);v.rotation.z=s*.037;
   for(const a of sides){
    box(v,ink,0,a*.101,0,.31,.027,.039);box(v,ink,a*.158,0,0,.026,.186,.035);
   }
   box(v,0xffffff,-.103,.035,0,.026,.07,.017,-.36);
   beam(headPieces,ink,[s*.34,.073,.464],[s*.53,.043,-.043],.031);
  }
  box(headPieces,ink,0,.063,.47,.079,.029,.03);
  for(const s of sides){
   box(shine,mat(0xc8faff,false),s*.188,0,0,.034,.15,.008,-.46);
   box(shine,mat(0xffffff,false),s*.188+.052,0,0,.012,.117,.008,-.46);
  }
  bake(shine);
 }else if(prof){
  facet(headPieces,ink,0,.355,0,1.123,.463,1.008);
  facet(headPieces,navy,0,.248,-.47,.825,.093,.691,'bevel');
  facet(headPieces,ink,0,.234,0,1.103,.093,1.011,'cut');
  box(headPieces,0x867480,0,.27,.511,.385,.073,.024);
  for(let i=-2;i<3;i++)box(headPieces,ink,.055*i,.27,.525,.021,.022,.013);
  ball(headPieces,ink,0,.584,0,.082,.038,.077);
 }else{
  facet(headPieces,hair,0,.195,-.121,1.076,.65,.825);
  for(const s of sides)facet(headPieces,hair,.452*s,.155,.084,.149,.339,.447);
  if(tah){
   facet(headPieces,hair,0,.354,0,1.041,.319,.949);
   for(let i=-3;i<=3;i++)stone(headPieces,i%2?hair:glintHair,i*.126,.406,.3,.139,.129,.119);
   for(const s of sides){
    const g=group(headPieces,s*.561,.043,0);
    cyl(g,navy,0,0,0,.206,.146,1,10).rotation.z=PI/2;
    cyl(g,trim,s*.091,0,0,.152,.058,1,8).rotation.z=PI/2;
    cyl(g,navy,s*.122,0,0,.112,.027,1,8).rotation.z=PI/2;
    beam(headPieces,navy,[s*.565,0,0],[s*.492,.492,0],.09,.162);
    beam(headPieces,trim,[s*.492,.492,0],[0,.58,0],.076,.138);
   }
   beam(headPieces,ink,[-.54,-.061,.12],[-.317,-.229,.444],.027);
   ball(headPieces,navy,-.304,-.218,.453,.079,.061,.045);
  }else if(vic){
   facet(headPieces,hair,0,0,-.303,1.199,1.07,.617);
   for(const s of sides)for(let j=0;j<5;j++){
    const a=facet(headPieces,j%2?hair:glintHair,s*(.488+.043*sin(j*2.7)),.347-j*.176,.135-.056*j,.28,.435,.387);
    a.rotation.z=s*(.314-.73*(j%2));
   }
   for(let i=-2;i<=2;i++){
    const a=stone(headPieces,i%2?hair:glintHair,i*.189,.412,.322,.269,.213,.206,1);a.rotation.z=.393*i;
   }
   facet(headPieces,hair,.113,.291,.416,.128,.401,.121).rotation.z=.42;
   for(const s of sides){
    const strand=group(head,s*.483,.252,.293);
    facet(strand,hair,0,-.196,0,.194,.514,.195).rotation.z=s*.164;
    facet(strand,glintHair,.043*s,-.443,-.016,.138,.26,.14).rotation.z=-s*.39;
    bake(strand);locks.push(strand);
   }
  }else{
   const crest=facet(headPieces,hair,0,.401,.072,1.041,.348,.789);crest.rotation.z=.039;
   if(king){
    for(let i=0;i<5;i++){
     const lock=stone(headPieces,i%2?0x36212b:0x432832,.369-i*.185,.466+.074*sin(i*.823),.191,.226,.143,.26);
     lock.rotation.z=i*.234;
    }
    for(const s of sides)facet(headPieces,hair,s*.448,.276,.174,.198,.227,.303).rotation.z=s*.533;
   }
   for(let i=0;i<4;i++){
    const k=3-i;
    const a=facet(headPieces,i%2?hair:glintHair,.351-.233*i,.478+(idol?.04:0)+.044*sin(k),.276,
     .381,.264+(idol?.091:0),.321);a.rotation.z=.57-.208*i;
    if(king){a.rotation.y=.278*i-.341;a.rotation.x=-.324+i*.027}
   }
   if(idol)facet(headPieces,glintHair,.034,.541,.026,.878,.278,.613).rotation.z=-.183;
   if(bro){cyl(headPieces,0xf7b945,0,.349,0,.724,.139,.96,12);cyl(headPieces,cream,0,.486,0,.436,.267,.792,10)}
  }
 }
 bake(headPieces);
 const trunk=group(body,0,.809,0),coat=group(trunk);
 facet(coat,top,0,.236,0,.82*shape,.806,.593*shape);
 if(ham)ball(coat,top,0,.113,.025,.584,.409,.445);
 cyl(coat,king?C:ink,0,.586,0,.289,.084,1.14,10);
 const neck=facet(trunk,skin,0,.661,0,.344,.298,.324,'cut');
 const startPoint=new T.Vector3(),axis=new T.Vector3(0,1,0),lookAt=new T.Vector3();
 const collar=group(trunk);
 if(prof)for(let j=0;j<3;j++)cyl(collar,j===1?red:trim,0,j*.029,0,.21,.03,1,10);
 const straps=group(coat);
 const chestZ=ham?.542:.304*shape;
 if(king){
  facet(coat,leather,0,.022,0,.867,.123,.609,'cut');
  facet(coat,C,0,.021,.317,.233,.125,.043,'bevel');
  facet(coat,navy,0,.021,.345,.141,.066,.024,'bevel');
  box(coat,leather,0,.317,.311,.814,.099,.063,.411);
  const clasp=group(coat,.168,.392,.351);clasp.rotation.z=.785;
  facet(clasp,C,0,0,0,.188,.188,.071,'bevel');box(clasp,leather,0,0,.042,.094,.094,.021);
  for(const s of sides)for(let j=0;j<4;j++)stone(coat,j%2?0xeed6aa:cream,s*(.161+.079*j),.544+j*.026,.278-.053*j,.131,.119,.162);
  for(const [color,z,w,h] of [[C,.291,.337,.387],[0x39539c,.307,.273,.342]]){
   box(coat,color,0,-.211,z,w,h,.031);box(coat,color,0,-.21-h*.36,z,w*.703,w*.703,.031,.785);
  }
  for(const s of sides){
   const k=group(coat,s*.322,-.106,.113);k.rotation.z=s*.32;
   facet(k,C,0,0,0,.243,.233,.392,'cut');facet(k,top,0,.024,.021,.207,.19,.392,'cut');
  }
 }else if(idol){
  const pattern=[[.24,.381,.237],[-.178,.456,.213],[-.133,.399,.091],[.318,.311,.214],[-.334,.056,.14],[-.064,.126,.22],[.26,.051,.172],[.024,.005,.187]];
  for(let j=0;j<2;j++)for(const [x,y,w] of pattern){
   const o=box(coat,j?0x444057:ink,x-.063*j,y+.052*j,chestZ+.008-.02*j,w,.101,.031);
   if(abs(x)>.3)o.rotation.y=Math.sign(x)*.394;
  }
  box(coat,0x26263b,0,.256,.328,.714,.128,.037);
  for(let i=0;i<8;i++)box(coat,i===2?trim:white,(i-3.5)*.074,.258,.356,.049,.043+.029*(i%2),.009);
  for(const s of sides)beam(coat,lilac,[s*.184,.564,.224],[0,.369,.336],.018);
  ball(coat,C,0,.366,.346,.039);
 }else if(tah){
  facet(coat,trim,0,.515,-.056,.866,.225,.651,'bevel');
  for(const s of sides)beam(coat,white,[s*.113,.538,.296],[s*.12,.31,.327],.019);
  facet(coat,navy,0,.232,.299,.435,.19,.097,'bevel');
  box(coat,cream,-.103,.232,.362,.123,.039,.037);box(coat,cream,-.103,.232,.362,.039,.12,.038);
  for(const s of sides)ball(coat,s>0?red:trim,.115+.042*s,.23+.03*s,.358,.029);
  facet(coat,trim,0,.049,.267,.487,.137,.134,'bevel');
 }else if(ham||bro){
  facet(coat,pants,0,.098,.089,.836*shape,.524,.644*shape);
  if(ham){
   facet(coat,pants,0,.086,.36,.83,.493,.344,'round');
   for(const s of sides)beam(coat,pants,[.273*s,.562,.258],[.31*s,.192,.511],.144,.079);
  }
  for(const s of sides){
   beam(coat,pants,[s*.272,.611,.16],[s*.21,.19,chestZ+.01],.116,.069);
   ball(coat,C,s*.208,.279,chestZ+.021,.047);
  }
  facet(coat,0x447e86,0,.137,chestZ+.027,.325,.189,.062,'bevel');
  for(const s of sides)ball(coat,s>0?0x67e984:trim,s*.045,.143,chestZ+.076,.067,.041,.028).rotation.z=s*.493;
  box(coat,cream,0,.123,chestZ+.074,.013,.086,.011);
  if(ham){
   facet(coat,leather,0,-.03,0,1.057,.128,.862,'cut');
   for(let i=0;i<3;i++)ball(coat,i===1?red:trim,-.382,-.03+i*.04,.347,.091,.068,.095);
  }
 }else if(vic){
  for(let j=0;j<5;j++)facet(coat,white,0,.04+j*.105,.036,.795,.041,.563,'cut');
  for(const s of sides)facet(coat,0xe88225,s*.295,.291,0,.192,.583,.637,'bevel');
  for(const y of [.156,.412])box(coat,navy,0,y,.342,.763,.056,.034);
  for(const s of sides)box(coat,C,.091*s,.156,.361,.057,.058,.021);
  facet(coat,leather,0,.021,0,.901,.126,.596,'cut');
  for(let j=0;j<3;j++)facet(coat,0x526252,.141*j-.389,.029,.31,.131,.184,.127,'bevel');
  const tail=group(coat,0,-.076,-.26);tail.rotation.x=1.006;
  facet(tail,0x784032,0,-.417,0,.421,.969,.173);
  for(let j=0;j<4;j++)box(tail,0x5e3533,0,-.296-j*.132,.081,.313,.03,.021,.337);
 }else{
  for(const s of sides){
   facet(coat,red,s*.194,.274,.021,.138,.652,.672,'bevel');
   facet(coat,0x2785c8,s*.384,.288,.011,.133,.611,.556,'bevel');
  }
  facet(coat,white,0,.325,.354,.334,.199,.071,'bevel');
  B.textPlate(coat,'F = ma','#351c38',0,.324,.391,.308,.136);
  for(const s of sides)box(coat,ink,s*.083,.056,.33,.173,.035,.042,.43*s);
 }
 bake(coat);
 facet(parts,pants,0,.662,0,.69*shape,.332,.53);
 bake(parts);
 const cloak=group(trunk,0,.49,-.231);
 if(king){
  for(let i=-3;i<=3;i++){
   const drape=group(cloak,i*.119,0,-.013*(i%2));
   drape.rotation.z=i*.057;
   box(drape,i%2?0xa02842:0x821f42,0,-.574,0,.19,1.19,.079);
   box(drape,i%2?0xd14246:0xc52c45,0,-1.147,.006,.19,.071,.104);
  }
  bake(cloak);
 }
 const limbs=[];
 for(const s of sides){
  const leg=group(body,s*.219*shape,.683,0),foot=group(leg,0,-.535,.039);
  cyl(leg,prof||idol?skin:pants,0,-.215,0,.143,.481,1.12,8);
  if(!king)facet(leg,pants,0,-.108,0,.341,.276,.423,'bevel');
  if(!prof){
   cyl(leg,king?top:cream,0,-.41,0,.144,.247,1.066,8);
   cyl(leg,king?C:trim,0,-.316,0,.155,.066,1.115,8);
  }
  if(king||vic||ham)facet(leg,trim,0,-.43,.144,.113,.113,.031,'bevel').rotation.z=PI/4;
  if(prof){
   facet(foot,skin,0,-.047,.042,.328,.184,.491,'boot');
   for(let j=0;j<3;j++)ball(foot,skin,(.093-j*.092)*s,-.061,.255,.063,.071,.088);
  }else{
   facet(foot,king?leather:0xdfdbdb,0,-.106,.02,.332,.081,.485,'cut');
   facet(foot,shoe,0,-.006,.014,.327,.164,.482,'boot');
   for(let j=0;j<2;j++)box(foot,trim,0,.049-j*.018,.137+j*.046,.225,.025,.048,.083);
  }
  bake(leg);
  const arm=group(trunk,s*.464*shape,.453,0),upper=group(arm),wrist=group(arm,0,-.321,0),hand=group(wrist,0,-.327,0);
  const shoulder=prof?.209:.134;
  cyl(upper,king?navy:skin,0,-.156,0,shoulder,.374,1.159,8);
  if(!prof){
   cyl(upper,king?top:top,0,-.034,0,.204,.279,.85,8);
   if(king){
    cyl(upper,C,0,-.128,0,.248,.082,.941,8);
    cyl(upper,top,0,.012,0,.234,.247,.72,8);
    cyl(upper,C,0,.144,0,.168,.044,.879,8);
    ball(upper,edge,0,.008,.204,.042);
   }else{
    cyl(upper,idol?ink:trim,0,-.148,0,.209,.072,1,8);
    if(vic)cyl(upper,cream,0,-.051,0,.205,.048,1,8);
   }
  }else{
   ball(upper,skin,0,-.004,0,.302,.272,.296);
   ball(upper,skin,0,-.226,.044,.236,.253,.251);
  }
  const lower=group(wrist),glove=king?0x382638:ham||bro?C:vic?navy:skin;
  cyl(lower,king?top:skin,0,-.109,0,prof?.164:.129,.272,1.154,8);
  for(let j=0;j<2;j++)cyl(lower,king?C:prof?white:trim,0,-.021-j*.172,0,prof?.202:.151,j===1?.066:.075,1.039,8);
  facet(lower,glove,0,-.331,0,prof?.372:.283,.295,.286);
  ball(lower,glove,-s*.119,-.312,.091,.077,.089,.092);
  bake(upper);bake(lower);
  limbs.push({s,leg,arm,wrist,hand});
 }
 const right=limbs[0].hand,left=limbs[1].hand;
 const sword=group(trunk),shield=group(left,0,-.012,.186),loot=group(left),weapon=group(right);
  const nozzle=idol?group(weapon,0,.722,0):null;
 let scissors;
 if(king){
  // L’épée change de main à dos par rotation continue dans le repère du torse.
  cyl(sword,leather,0,-.009,0,.047,.438,1,8);
  for(let j=0;j<4;j++)cyl(sword,brass,0,.113-.077*j,0,.051,.021,1,8);
  ball(sword,C,0,-.247,0,.086);facet(sword,C,0,.209,0,.439,.089,.159,'bevel');
  facet(sword,aqua,0,.211,.085,.084,.085,.031,'gem');
  cyl(sword,0xd1e4ff,0,.609,0,.129,.728,.819,4).scale.z=.064;
  cyl(sword,0xe7f7ff,0,1.081,0,.108,.216,0,4).scale.z=.052;
  for(let i=0;i<2;i++)box(sword,i?0xffffff:0x85abec,i?.04:-.024,.613,.05,.024,.694,.012);
  for(const [color,z,r,h] of [[brass,-.026,.482,.149],[C,.047,.47,.074],[navy,.077,.407,.064],[0x3c5495,.087,.385,.066]])
   cyl(shield,color,0,0,z,r,h,1,16).rotation.x=PI/2;
  for(let i=0;i<6;i++)ball(shield,C,.371*sin(i*PI/3),.371*cos(i*PI/3),.123,.059);
  glint(shield,0,0,.127,.304,C,0xd6f3ff);
  bake(sword);bake(shield);
  B.keyModel(loot,4).scale.setScalar(.273);
 }else if(idol){
  bottle(weapon,0,.077,0,1.24);
  cyl(loot,ink,0,.122,0,.051,.409,1.44,8);ball(loot,0x41486a,0,.371,0,.124);
  cyl(loot,aqua,0,.287,0,.085,.052,1,8);
 }else if(tah){
  cyl(weapon,cream,0,.131,0,.052,.377,1,8);ball(weapon,0xdd6b19,0,.331,0,.174,.26,.162);
  for(let j=0;j<9;j++)stone(weapon,0xffac2b,.14*sin(j*2.7),.184+j*.037,.131*cos(j*2.7),.071);
  ball(loot,0x278451,0,.194,0,.302,.264,.321);
  for(let j=0;j<5;j++)ring(loot,0x84b633,0,.19,0,.285,.097).rotation.y=j*.63;
 }else if(ham||bro){
  if(bro){
   // La pomme de l’arrosoir donne aussi l’origine des gouttes.
   cyl(weapon,0x18958a,0,.057,0,.182,.316,1.076,9);
   cyl(weapon,cream,0,.219,0,.196,.036,1,9);
   B.ring(weapon,0xd78b43,0,.259,0,.189,.157).rotation.y=PI/2;
   beam(weapon,0x148771,[0,.064,.046],[0,.228,.462],.084);
   cyl(weapon,C,0,.211,.444,.156,.127,.464,7).rotation.x=-PI*.569;
   glint(weapon,-.181,.073,0,.094,cream,trim);
  }else scissors=sides.map(s=>{
   const pivot=group(weapon,0,.384,0);
   ring(pivot,s<0?red:trim,0,-.265,0,.103,.324);
   box(pivot,ink,0,-.113,0,.072,.191,.062);
   cyl(pivot,s>0?0xcdefff:0x85a4ba,0,.287,0,.111,.62,.491,5);
   cyl(pivot,0xe9ffff,0,.702,0,.054,.21,0,5);
   ball(pivot,C,0,.034,.064,.061);bake(pivot);return pivot;
  });
  cyl(loot,0xb4532c,0,.104,0,.162,.301,1.36,8);
  cyl(loot,0x653542,0,.254,0,.222,.036,1,8);
  for(const s of sides)ball(loot,s>0?0x6bbf42:0x2f9558,s*.099,.393,0,.096,.196,.114).rotation.z=-s*.69;
 }else if(vic){
  bottle(loot,0,.089,0,1.21,true);
  facet(weapon,0x52654e,0,.074,0,.372,.393,.372);
  for(let i=0;i<3;i++)cyl(weapon,navy,0,-.021+.097*i,0,.193,.025,1,8);
  box(weapon,ink,0,.302,0,.124,.144,.124);ring(weapon,C,0,.383,0,.064,.303);
 }else{
  for(const p of [weapon,loot]){
   cyl(p,lilac,0,0,0,.063,.811,1,8).rotation.z=PI/2;
   for(const s of sides)for(let j=0;j<3;j++){
    const a=group(p,s*(.261+j*.081),0,0);
    cyl(a,j===2?0x38415b:ink,0,0,0,.27-j*.032,.083,1,10).rotation.z=PI/2;
    cyl(a,j===2?trim:lilac,0,0,0,.106,.094,1,10).rotation.z=PI/2;
   }
  }
 }
 if(!king){if(!scissors)bake(weapon);bake(loot)}
 const pos=new T.Vector3(),m=new T.Matrix4(),d=SnowMotion.damp;
 // Le professeur conserve sa casquette et sa tenue sous la forme rouge.
 // Les cornes attachées à la tête grandissent pendant le réveil.
 const inferno={value:0},horns=prof?group(head):null,bracers=prof?group(trunk):null;
 if(prof){
  for(const s of sides){
   const horn=group(horns,s*.426,.314,.031);
   const pts=[[0,0,.175],[.207,.13,.153],[.326,.31,.114],[.343,.474,.074],[.258,.723,.003]];
   for(let i=0;i<4;i++){
    const [x,y,r]=pts[i],[u,w,h]=pts[i+1];
    const tooth=cyl(horn,[0x54172a,0x861032,0xf33826,0xffac29][i],s*(u+x)/2,(w+y)/2,0,r,Math.hypot(w-y,u-x)+.026,h/r,7);
    tooth.rotation.z=-s*Math.atan2(u-x,w-y);
    if(i===1||i===2)cyl(horn,0xffba39,s*x,y,0,r+.011,.042,1,7).rotation.z=tooth.rotation.z;
   }
   const pad=group(bracers,s*.605,.519,-.013);
   facet(pad,0x531429,0,0,0,.478,.264,.571,'bevel');
   facet(pad,0xff4821,0,-.031,0,.503,.048,.593,'bevel');
   for(const j of sides)cyl(pad,0xe23320,.046*s,.159,j*.108,.094,.36,.011,5).rotation.z=-s*.628;
  }
  bake(horns);bake(bracers);
 }
 let stride=0,stow=0,beat=0,blink=2,neckH=0;
 function pose(t,dt,v={}){
  const {walk=0,sit=0,duck=0,hurt=0,fall=0,talk=0,act='',q=0,prep=0,go=0,tired=0,stun=0}=v;
  blink-=dt;if(blink<-.127)blink=2.43+Math.random()*2.2;
  stride+=dt*(6.7+walk*3.2);beat+=dt*2.7;
  const wave=sin(beat),step=sin(stride)*walk,rock=.017*wave,lean=sin(q*PI),
    slam=go*(act==='slam'||act==='hoe'||act==='dumbbell'||act==='bite'?1:.2),
    aim=act==='spray'||act==='throw'||act==='toss'||act==='grenade',rest=v.rest||0;
  const nod=act==='sleep'?sit:0;
  shade.scale.x=1.89*shape+.38*sit;
  body.position.y=abs(step)*.068-.429*sit-.304*duck+.061*hurt-.32*fall;
  trunk.rotation.set(.05*walk+.26*duck-.083*sit+nod*.239+.184*stun+slam*.453+.121*tired-.203*prep-.208*hurt,
    step*.146-(aim?.463:0)*(prep-go)+(v.spin||0),-.115*hurt+rock*.617+stun*.122*sin(beat*3.1));
  trunk.position.y=.798+rock+.023*talk+.127*prep;
  neckH=prof?.709+wave*.044+(v.extend||0)*.938:.002;
  neck.scale.y=.269+neckH;neck.position.y=.673+neckH*.5;
  head.position.y=1.945+neckH+rock*1.1+.014*talk+.102*prep-.087*duck-.111*stun-.102*slam;
  head.position.z=.044+duck*.274+stun*.223+nod*.207+slam*.238-hurt*.104-.122*prep;
  head.rotation.set(.028*wave+duck*.525+nod*.367+stun*.437+.096*talk+.316*slam-.128*prep-.33*hurt+(v.pitch||0),
   (v.look||0)+.055*sin(beat*.563),.052*wave+stun*.136*sin(beat*3)-hurt*.226+(v.tilt||0));
  head.rotation.z+=fall*.376;
  neck.quaternion.identity();neck.position.x=neck.position.z=0;head.position.x=0;
  if(prof){
   const fire=v.fire||0;
   inferno.value=fire;emberEyes=fire>.51;
   horns.visible=bracers.visible=fire>.002;
   horns.scale.setScalar(fire*(1+.127*sin(PI*fire)));
   bracers.scale.setScalar(fire);
   // La tête et la hitbox partagent la destination de l’attaque. Ajuster
   // la longueur du cou entre les deux articulations, même en rotation.
   const fold=v.fold??1;
   if(v.target){
    const target=v.target;
    head.position.lerp(body.worldToLocal(lookAt.set(target.x,target.y,target.z)),fold);
    if(v.extended)head.rotation.x=-.113;
   }
   trunk.updateMatrix();lookAt.copy(head.position).applyMatrix4(m.copy(trunk.matrix).invert());
   if(v.joint){
    trunk.worldToLocal(startPoint.set(v.joint.x,v.joint.y,v.joint.z));
    startPoint.multiplyScalar(fold);startPoint.y+=.531*(1-fold);
   }else startPoint.set(0,.531,0);
   neck.position.lerpVectors(startPoint,lookAt,.5);
   lookAt.sub(startPoint);neck.scale.y=max(.112,lookAt.length()-.13);
   if(lookAt.length()>.01)neck.quaternion.setFromUnitVectors(axis,lookAt.normalize());
   collar.position.copy(startPoint).addScaledVector(lookAt,.127);collar.quaternion.copy(neck.quaternion);
  }
  head.scale.x=ham?1.061:tah?.951:vic?.948:1;
  if(shine){
   const reflect=v.intro?(v.intro-.287)*6.042:prep*1.624-.272;
   shine.visible=reflect>0&&reflect<1;
   if(shine.visible){
    shine.position.set(.174*(reflect-.5),.024,.499);
    shine.scale.y=sin(PI*reflect);
   }
  }
  for(const [j,l] of locks.entries()){
   l.rotation.x=.106+walk*.146+.113*sin(t*4.266+j*.411)+hurt*.218+(prep-go)*.174;
   l.rotation.z=(j?1:-1)*(.113+.073*sin(t*3.114+j*.677)+.321*go);
  }
  const performs=idol&&act==='sing';
  const mouth=talk>.273||go>.52||hurt>.3||performs&&prep>.238&&sin(t*16.3)>.27;
  drawEyes(hurt>.1?'ouch':nod||blink<0&&!(prof&&v.fire>0&&v.revealing)||fall>.51?'sleep':v.cheer?'cheer':stun?'ouch':idol&&v.intro>.28&&v.intro<.449?'wink':
    performs&&go>.39?'cheer':v.angry?'mad':'rest',
    Math.round(2*sin(beat*.56)+(v.look||0)),mouth);
  for(const {s,leg,arm,wrist} of limbs){
   leg.rotation.x=step*s*.564-1.315*sit-.616*duck;
   leg.rotation.z=s*(.103*walk+.346*duck+.206*sit);
   leg.scale.y=1-duck*.282;
   leg.position.y=.683-.02*duck-.06*sit;
   const a=s<0;
   let x=.038-step*s*.517-.312*sit-.254*duck-.077*wave,z=s*(.162+.046*wave+walk*.055+.395*duck),f=-.064-.083*wave;
   if(king){
    x+=s*.064;
    if(v.salute&&a){x-=v.salute*2.08;z-=v.salute*(.55+.25*sin(8*t))}
    if(v.show&&s>0){x-=v.show*1.13;z-=.113*v.show}
    if(v.bash){
     x-=v.bash*(a?.986:.483);z+=v.bash*(a?.693:-.646);
    }
    if(v.guard){x-=v.guard*(s>0?1.471:.249);z-=s*v.guard*.796}
    if(v.wall&&a){x-=v.wall*1.47;z-=.162*v.wall}
    if(v.hide&&a)x-=2.49*sin(PI*stow);
    x-=talk*(s>0?.29:.158);
    if(duck){x-=duck*2.063;z-=s*duck*.5}
   }else{
    z+=s*(prof?.14:0);x-=.134;
    if(aim){
     const tossLeft=act==='toss'||act==='spray'&&vic,hand=tossLeft?!a:a;
     x-=hand?prep*2.42+go*1.332:.627*prep;
     z+=s*prep*.423;f-=hand?prep*.324:0;
    }else if(act==='snip'){
     x-=a?1.247*prep+go*1.583:.443*prep;z+=a?go*.791:0;
    }else if(act==='sing'){
     x-=a?prep*.446+go*1.942:(prep+go)*1.439;
     z-=a?prep*.458:(prep+go)*.606;f-=a?0:.502;
    }else if(act==='rush'||act==='sweep'){
     z+=s*(prep*.867+go*1.368);
     x-=prep*.36+go*.716;
    }else{
     x-=prep*2.415+go*1.247;z+=s*.479*prep;
    }
    x+=stun*.22;z+=s*stun*.157;
    if(prof){x-=.142;f-=.255}
    if(v.guard){x-=v.guard*1.51;z-=s*.611*v.guard}
    if(v.counter){
     const t=v.counter;
     x-=1.28*sin(t*1.919);
     z+=s*(t<1?-.639*t:1.381*sin(5.77*(t-1)));
    }
    if(v.special==='call'&&!a&&vic){
     const k=min(1,(prep+go)*2.71);x+=(-2.358-x)*k;z+=(-.267-z)*k;f-=k*.411;
    }
    if(v.special==='snack'&&a&&tah){
     const k=min(1,(prep+go)*2.5);x+=(-2.16+.126*sin(t*16)-x)*k;
     z+=(-.44-z)*k;
    }
    if(v.cheer){x-=1.11;z+=s*1.041}
   }
   arm.rotation.set(x+hurt*.395+fall*.281,0,z);
   wrist.rotation.set(f-.12*walk+(king&&a?.057:0),0,-s*.057);
  }
  if(king){
   stow=d(stow,v.hide?1:0,7,dt);
   cloak.rotation.x=.248+walk*.212+rock+.045*sin(t*4.8)+sit*1.103+duck*.468;
   trunk.updateWorldMatrix(true,true);
   m.copy(trunk.matrixWorld).invert().multiply(right.matrixWorld);
   pos.setFromMatrixPosition(m);
   sword.position.set(pos.x*(1-stow),pos.y*(1-stow)+.562*stow+sin(PI*stow)*.282,pos.z*(1-stow)-.57*stow);
   sword.rotation.set(.64+(v.wall||0)*.873-.627*stow,0,
    2.082-.528*(v.wall||0)-2.619*(v.bash||0)+stow*1.716+.084*wave+.077*step);
   shield.rotation.x=-(limbs[1].arm.rotation.x+limbs[1].wrist.rotation.x)*.866;
   shield.rotation.y=.266+step*.149;
   shield.position.y=.024+.257*sit+.262*duck;
   shield.visible=!(v.show||duck>.41);loot.visible=!!v.show&&duck<.21;
   loot.rotation.y=1.116*t;loot.position.y=.427;
  }else{
   loot.rotation.x=-(limbs[1].arm.rotation.x+limbs[1].wrist.rotation.x)*.64;
   const raise=limbs[0].arm.rotation.x+limbs[0].wrist.rotation.x;
   weapon.rotation.x=-raise*.714+go*.806;
   if(bro)weapon.rotation.x=-raise+go*.593;
   if(idol&&act==='spray')weapon.rotation.x=-raise*.958+1.559*go+.522*prep;
   if(idol&&act==='sing')loot.rotation.x-=(prep+go)*.433;
   if(tah){
    loot.rotation.z=.137*sin(beat*2.7)+(act==='toss'?prep*.599-go*.62:0);
    const toss=v.intro?Math.max(0,1-Math.pow((v.intro-.487)/.226,2)):0;
    loot.position.y=toss*.387;
    loot.rotation.y=beat*.282+toss*1.473;
   }
   if(scissors){
    scissors.forEach((pivot,i)=>pivot.rotation.z=(i?1:-1)*(.254+.13*sin(t*4.3)+.364*prep-.215*go));
    weapon.rotation.z=.466-.792*go;
   }
  }
 }
 // Tramage local au modèle lorsque la caméra passe derrière un géant.
 // Les autres personnages conservent leurs matériaux et leurs ombres.
 const mask={value:1};
 if(!king){
  const copy=new Map();
  body.traverse(o=>{
   if(!o.isMesh||o.material.transparent&&!o.material.map)return;
   const tint=prof&&!o.material.map&&o.parent!==horns&&o.parent!==bracers;
   const key=o.material.uuid+(tint?'_fire':'');
   if(!copy.has(key)){
    const c=o.material.clone();
    c.onBeforeCompile=shader=>{
     if(tint){
      // Teinter après la couleur des sommets pour garder les volumes du
      // maillage assemblé. Seuls les matériaux de ce professeur sont liés.
      shader.uniforms.inferno=inferno;
      shader.fragmentShader='uniform float inferno;\n'+shader.fragmentShader.replace('#include <color_fragment>',
       '#include <color_fragment>\nfloat heat=dot(diffuseColor.rgb,vec3(.62,.27,.11));'+
       'vec3 lava=vec3(min(1.0,heat*1.52+.018),heat*heat*.049,heat*.033+.009);'+
       'float gold=smoothstep(.43,.58,diffuseColor.g)*smoothstep(.59,.87,diffuseColor.r);'+
       'lava.g+=gold*.33;lava.r+=gold*.16;'+
       'float intensity=0.36+0.64*smoothstep(.075,.32,diffuseColor.r);'+
       'diffuseColor.rgb=mix(diffuseColor.rgb,lava,inferno*intensity);');
     }
     shader.uniforms.occlusion=mask;
     shader.fragmentShader='uniform float occlusion;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nfloat visibility=min(occlusion,smoothstep(0.06,0.54,1.0/gl_FragCoord.w));if(visibility<0.999){vec2 d=floor(gl_FragCoord.xy);float n=mod(2.0*d.x+3.0*d.y,7.0);if(n>=visibility*7.0)discard;}');
    };
    c.customProgramCacheKey=()=>tint?'amber-guard-fire-v1':'amber-guard-v2';
    copy.set(key,c);
   }
   o.material=copy.get(key);
  });
 }
 pose(0,0);
 return {root,head,body,shade,trunk,pose,right,left,sword,shield,face,mask,nozzle,weapon,loot};
}

// Une ronde entre feu, coffre et paroi. Les chemins évitent le foyer.
function AmberArthur(T,B,parent,room,fx,audio,sparks,hasLoot){
 const model=AmberPersonnage(T,B,parent,-1),n={x:-1.71,y:0,z:3.3,face:.11,sitting:0};
 const {atan2,cos,sin,hypot,PI,max,min,exp}=Math,{angle,damp}=SnowMotion;
 const top=new T.Vector3(),distance=p=>hypot(n.x-p.x,n.z-p.z);
 const around=[[-3.73,1.076],[-3.73,.266],[-3.58,-2.31],[-1.03,-4.29],[2.52,-3.94],[4.22,-.92],[4.25,.913],[4.22,-.92],[2.52,-3.94],[-1.03,-4.29],[-3.58,-2.31],[-3.73,.266]];
 const route=[[-1.71,3.3],[-3.73,1.3],[-3.58,-2.31],[-1.03,-4.29],[2.52,-3.94],[4.22,-.92],[4.25,2.1],[2.86,4.59],[-.57,4.62]];
 let circuit=route;
 let next=0,target=0,age=0,duration=4,act='bash',hurt=0,vx=0,vz=0,stun=0,hits=0,gap=0,greetTime=0;
 let walk=0,guard=0,duck=0,lastDing=0,previous='';
 const reachable=p=>p.grounded&&!stun&&!p.dash&&distance(p)<2.78&&p.y<.78&&visible(p);
 function visible(p){
  const r=distance(p)||.01;
  return room.cameraDistance(p.x,1.39,p.z,(n.x-p.x)/r,0,(n.z-p.z)/r,r)>r-.43;
 }
 function action(name,seconds){
  act=name;age=0;duration=seconds;lastDing=-1;
 }
 function reset(){
  circuit=hasLoot()?around:route;
  Object.assign(n,{x:circuit[0][0],y:0,z:circuit[0][1],face:.11,sitting:0});
  next=target=walk=hurt=guard=duck=stun=vx=vz=greetTime=gap=hits=0;action('bash',3.3);
 }
 function tick(p,t,dt,chat){
  const close=distance(p)<3.42;
  stun=max(0,stun-dt);gap=max(0,gap-dt);hurt=max(0,hurt-dt*3.51);
  greetTime=max(0,greetTime-dt);
  const a=atan2(p.x-n.x,p.z-n.z);
  let forward=false,turn=n.face;
  const watching=chat.active||greetTime>0||stun>0;
  if(watching)turn=a;
  else if(act==='walk'){
   const [x,z]=circuit[target],dx=x-n.x,dz=z-n.z,l=hypot(dx,dz);
   if(l<.111){
    next=target;
    const bag=next===3?['wall']:next===0?['rest','sleep','bash']:['bash','show','look','rest','salute'].filter(k=>k!==previous);
    previous=bag[Math.floor(Math.random()*bag.length)];
    action(previous,previous==='sleep'?6.4:2.6+Math.random()*1.8);
   }else if(distance(p)<1.32&&dx*(p.x-n.x)+dz*(p.z-n.z)>0)turn=a;
   else{
    const k=min(l,1.56*dt);
    forward=true;turn=atan2(dx,dz);n.x+=k*dx/l;n.z+=k*dz/l;
   }
  }else{
   age+=dt;
   if(age>duration){
    if(next===1)circuit=hasLoot()?around:route;
    target=(next+1)%circuit.length;action('walk',0);
   }else turn=act==='wall'?PI:close?a:act==='rest'||act==='sleep'?atan2(-n.x,-n.z):act==='look'?PI+.846*sin(age*1.6):0;
  }
  const pace=sin(PI*min(1,age/(duration||1)));
  const active=name=>!watching&&act===name;
  const nap=active('sleep')||active('rest'),hit=active('wall')||active('bash');
  const cycle=age*1.221,beat=hit?Math.pow(.5-.5*cos(2*PI*cycle),2):0;
  if(beat>.89&&lastDing!==Math.floor(cycle)){
   lastDing=Math.floor(cycle);
   if(distance(p)<9){
    audio.fx('metalCall',max(.13,1-distance(p)/10));
    sparks(n.x+.16*cos(n.face)+.74*sin(n.face),1.16,n.z-.16*sin(n.face)+.74*cos(n.face),0xffd564,9,2.13);
   }
  }
  n.x+=vx*dt;n.z+=vz*dt;vx*=exp(-dt*7);vz*=exp(-dt*7);
  for(const item of room.near(n.x,n.z)){
   if(item.top<.34||item.bottom>1.91)continue;
   const hit=room.intersect(item,n.x,n.z,.52,0,1.91);
   if(hit&&hit.depth>0){n.x+=hit.nx*hit.depth;n.z+=hit.nz*hit.depth}
  }
  n.face+=angle(turn-n.face)*(1-exp(-dt*9.1));
  n.sitting=damp(n.sitting,+nap,5.3,dt);walk=damp(walk,+forward,10,dt);
  duck=damp(duck,+(stun>.48&&hits>=3),9,dt);
  guard=damp(guard,+(stun>.121&&hits<3),13,dt);
  const chatty=chat.active&&!chat.amber;
  model.root.position.set(n.x,0,n.z);model.root.rotation.y=n.face;
  model.pose(t,dt,{walk,sit:n.sitting,duck,guard,act:active('sleep')?'sleep':'',hurt,hide:nap||active('show')||chat.active,
   show:active('show')?pace:0,wall:active('wall')?.456+beat*.651:0,bash:active('bash')?beat:0,
   salute:greetTime?sin(greetTime*PI/1.49):active('salute')?pace:chatty&&chat.gesture==='bye'?.84:0,
   cheer:chatty&&chat.gesture==='joke',talk:chatty?chat.syllable:0,
   pitch:chat.active?.178:active('show')?.287:0,look:close?max(-.52,min(.52,angle(a-n.face))):.27*sin(t),
   angry:stun>.05});
 }
 function impact(p,slam){
  const l=distance(p)||.001,dx=(n.x-p.x)/l,dz=(n.z-p.z)/l,k=slam?1:p.power;
  if(l>(slam?2.54:1.886+.613*k+(p.strikeAir?.2:0))||!slam&&(dx*sin(p.face)+dz*cos(p.face)<.38||p.y>2.171-.643*duck)||!visible(p))return false;
  hits=gap?hits+1:1;gap=1.5;if(k>.66)hits=3;
  const strong=hits>=3;
  vx=dx*(2.27+k*2.7);vz=dz*(2.27+k*2.7);hurt=1;stun=strong?2.834:.817;
  audio.fx(strong?'portoHurt':'metalCall',strong||.67);
  fx.event('portoHit',strong,{x:n.x-.422*dx,y:1.16-.46*duck,z:n.z-.422*dz,face:n.face},room);
  return true;
 }
 return {name:'Arthur',guardian:true,n,model,reset,tick,impact,distance,reachable,
  finish(){action('show',2.45)},headTop:()=>model.head.localToWorld(top.set(0,.569,0)),
  bounce(){hurt=1;stun=.62;audio.fx('metalCall',.53)},greet(){if(!stun)greetTime=1.49}};
}
