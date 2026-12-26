'use strict';
// Modèles du Dernier Service. Les détails fixes sont fusionnés par matière,
// les yeux, les poignets, le col et les mèches ont leurs propres pivots.
function AmberConfiserie(T,B){
 const {group,ball,cyl,stone,box,beam,ring,star,band,bake,facet,panel,paint,mat}=B;
 const {PI,sin,cos,min,max}=Math;
 const glow=c=>mat(c,false),cream=0xffeed1,gold=0xffb03d,hot=0xff5746,cyan=0x5dffe9;
 function chocolate(p,kind='milk',nx=3,ny=4){
  const g=group(p);
  const c=kind==='gold'?[0x9b491f,0xffa520,0xffdc5b,0xfffdac]:kind==='dark'?[0x3e1a2c,0x552338,0x8e3f36,0xc96a38]:[0x5b2030,0x752e27,0xaf5335,0xe19358];
  const w=nx*.5,h=ny*.5;
  facet(g,c[0],0,0,0,w,h,.251,'bevel',.054);
  for(const s of [-1,1]){
   const face=group(g);face.rotation.y=s===1?0:PI;
   for(let x=0;x<nx;x++)for(let y=0;y<ny;y++){
    const a=(x+.5)*.5-w/2,b=(y+.5)*.5-h/2;
    box(face,c[1],a,b,.149,.462,.452,.117);
    facet(face,c[2],a,b,.226,.414,.393,.111,'bevel',.14);
    box(face,c[3],a,b+.141,.287,.293,.034,.024);
    if(kind==='gold'){
     box(face,c[1],a,b-.015,.29,.145,.145,.024,PI/4);
     box(face,glow(cream),a,b-.01,.316,.063,.078,.018,PI/4)
    }
   }
  }
  bake(g);return g
 }
 function chef(parent){
  const root=group(parent),torso=group(root,0,.667,0),coat=group(torso),neck=group(torso,0,1.08,0);
  const head=group(neck,0,.501,0),face=group(head);
  const jacket=0x273253,mid=0x364266,lapel=0x43567b,night=0x161b34;
  const skin=0xe79f72,cheek=0xf5b587,ear=0xdd8a67,hair=0xf8f2e7,gray=0xb5b7c3,ink=0x332732;
  facet(coat,jacket,0,.537,-.018,.98,1.108,.681,'plinth');
  facet(coat,mid,0,.891,-.018,1.19,.416,.659,'bevel');
  cyl(coat,skin,0,1.114,0,.199,.324,1,10);
  facet(coat,0xeff5ff,0,.874,.256,.388,.497,.176,'bevel');
  for(const s of [-1,1]){
   box(coat,0xc9dce6,s*.12,.91,.359,.147,.396,.083,-s*.452);
   box(coat,lapel,s*.254,.746,.346,.184,.692,.095,-s*.421);
   box(coat,mid,s*.346,.948,.341,.27,.198,.117,s*.147);
   box(coat,mid,s*.291,.251,.329,.269,.073,.035,-s*.098);
   for(let i=0;i<3;i++)box(coat,mid,s*(.184+.08*i),.478,.325,.013,.653,.012);
  }
  box(coat,night,-.04,.292,.349,.067,.506,.03);
  for(let j=0;j<2;j++)ball(coat,0xcaa067,-.051,.193+.227*j,.041,.045,.045).position.z=.388;
  box(coat,hair,.428,.792,.295,.144,.101,.063,.342);
  box(coat,gold,-.3,.842,.425,.087,.087,.042,PI/4);
  facet(coat,night,0,-.013,0,.971,.225,.66,'bevel');
  // Boutonnière en cacao, chaîne de montre et revers surpiqués.
  for(const s of [-1,1]){
   beam(coat,0x697fa0,[.187*s,.451,.396],[.382*s,.931,.399],.018,.02);
   box(coat,0x405171,s*.292,.298,.344,.259,.017,.024,-s*.098);
   for(let j=0;j<4;j++)box(coat,0x687492,s*(.192+.023*j),.511+.06*j,.414,.01,.026,.008,-s*.378)
  }
  for(let n=0;n<11;n++){
   const k=n/10;
   ball(coat,n%2?0xffde90:0xb97439,.014+.397*k,.394-.167*sin(PI*k)-.061*k,.373,.018,.02,.018)
  }
  facet(coat,0x682b42,0,.722,.366,.15,.317,.057,'gem');
  facet(coat,0xa34b46,0,.875,.387,.18,.139,.085,'bevel').rotation.z=PI*.25;
  box(coat,gold,-.011,.722,.407,.058,.044,.023,PI*.25);
  for(let j=0;j<6;j++){
   const a=j*PI/3;
   stone(coat,j%2?0xb2533f:0x833042,-.308+.066*sin(a),.844+.066*cos(a),.451,.049,.048,.045)
  }
  ball(coat,glow(0xffde86),-.307,.842,.492,.041);
  for(let j=0;j<3;j++)box(coat,0xfff2d6,.382+.036*j,.795+j*.02,.354,.058,.077,.037,j*.29);
  bake(coat);
  const limbs=[],watch=0xd49b53;
  for(const s of [-1,1]){
   const leg=group(root,s*.248,.768,0),arm=group(torso,s*.568,.973,-.015);
   const upper=group(arm),elbow=group(arm,0,-.438,0),hand=group(elbow,0,-.421,0);
   facet(leg,night,0,-.266,0,.394,.655,.428,'bevel');
   facet(leg,jacket,.032*s,-.388,.022,.344,.371,.435,'boot');
   facet(leg,0x1e1b31,0,-.629,.095,.46,.244,.658,'boot');
   facet(leg,0x4c3540,0,-.716,.095,.473,.101,.683,'bevel');
   box(leg,0x54445f,0,-.599,.317,.282,.043,.097);
   ball(upper,mid,0,-.065,0,.231,.227,.259);
   for(let j=0;j<2;j++)box(leg,0x342438,0,-.55+j*.046,.349,.203,.01,.023);
   for(let j=0;j<4;j++)box(leg,0x74617a,.113*s,-.674,.121+j*.041,.104,.012,.017,-.119*s);
   facet(upper,jacket,0,-.234,0,.361,.532,.414,'bevel');
   const sleeve=group(elbow);
   facet(sleeve,mid,0,-.158,0,.338,.438,.388,'bevel');
   facet(sleeve,0xfffaff,0,-.349,0,.334,.103,.337,'bevel');
   for(let i=0;i<3;i++)ball(sleeve,0xe5b959,s*.169,-.251+.066*i,.039,.024);
   facet(hand,cheek,0,-.103,.026,.356,.277,.317);
   for(let j=0;j<3;j++)ball(hand,skin,s*.074,-.105-j*.055,.131,.101,.069,.083);
   ball(hand,skin,-s*.117,-.057,.154,.09,.133,.071);
   if(s<0){
    cyl(sleeve,watch,0,-.408,0,.183,.081,1,9);
    cyl(sleeve,0xffdb94,0,-.412,.183,.071,.032,1,12).rotation.x=PI/2;
    cyl(sleeve,0x273b4d,0,-.412,.202,.059,.012,1,12).rotation.x=PI/2;
    box(sleeve,cream,0,-.39,.214,.009,.045,.009);
    box(sleeve,cream,.014,-.425,.214,.036,.01,.009,-PI*.25)
   }
   if(s===1){
    const specs=group(hand,.022,-.225,.124);specs.rotation.z=.318;
    beam(specs,night,[0,0,0],[.069,-.261,.139],.029);
    for(let i=0;i<2;i++)ring(specs,0x2a1c24,.072,-.344-i*.225,.138,.093,.162).scale.x=.117;
    box(specs,night,.069,-.453,.138,.024,.054,.03);
    beam(specs,night,[.067,-.729,.166],[.009,-.151,.072],.018);
    for(let i=0;i<2;i++)ball(specs,glow(cream),.082,-.292-i*.225,.191,.02,.009,.026)
   }
   for(const g of [leg,upper,sleeve,hand])bake(g);
   limbs.push({s,leg,arm,elbow,hand})
  }
  // Visage dessiné sur une mâchoire à pans coupés. La bouche s’ouvre sur les syllabes.
  facet(face,skin,0,.026,0,1.164,1.133,1.001,'chin',.272);
  facet(face,cheek,0,-.319,.345,.693,.291,.228,'chin');
  facet(face,0xf2ab7b,0,-.081,.535,.158,.278,.169,'bevel');
  facet(face,cheek,0,-.134,.593,.229,.127,.144,'bevel');
  const eyes=[],brows=[];
  for(const s of [-1,1]){
   ball(face,ear,s*.563,-.036,.016,.111,.149,.123);
   ball(face,cheek,s*.579,-.021,.067,.099,.119,.084);
   const e=group(head,.219*s,.021,.514),brow=group(head,.232*s,.153,.53);
   box(e,glow(0xffefd6),0,-.009,0,.215,.085,.029);
   box(e,glow(ink),-.023*s,0,.022,.094,.104,.019);
   box(e,glow(0xc58245),-.021*s,-.034,.036,.059,.02,.018);
   box(e,glow(0xfff8dd),-.042*s,.022,.052,.025,.026,.009);
   box(e,glow(ink),.007*s,.048,.027,.245,.031,.023,s*.102);
   box(brow,gray,0,0,0,.303,.072,.062,.047*s);
   box(brow,0xf4eee2,-.019*s,.023,.019,.219,.06,.076,.083*s);
   box(brow,gray,.145*s,-.028,0,.054,.057,.044,-.277*s);
   box(face,0xb26856,.221*s,-.065,.506,.163,.019,.015,.082*s);
   box(face,0xb26b52,s*.324,-.091,.504,.065,.017,.024,.178*s);
   box(face,0xcb7f5a,.129*s,-.212,.488,.037,.086,.041,.276*s);
   box(face,0x9b4e43,.067*s,-.183,.615,.038,.019,.058);
   bake(e);bake(brow);eyes.push(e);brows.push(brow)
  }
  const mouth=group(head,0,-.273,.478);
  box(mouth,ink,0,0,.018,.242,.051,.041);
  box(mouth,0x9d4c44,0,-.024,.04,.16,.026,.008);bake(mouth);
  for(let i=0;i<2;i++)box(face,0xc97f62,0,.239+.064*i,.475-i*.024,.3-.067*i,.018,.022);
  // Crinière balayée vers l’arrière, tempes argentées et petites mèches en épi.
  facet(face,gray,0,.284,-.159,1.236,.713,.977,'round');
  facet(face,hair,0,.484,-.004,1.182,.45,1.013,'round');
  for(const s of [-1,1]){
   const o=facet(face,gray,s*.532,.203,.093,.219,.461,.529);o.rotation.z=s*.149;
   for(let j=0;j<4;j++){
    const tuft=stone(face,j%2?0xe1e0df:hair,s*(.536+.018*j),.194+j*.093,-.126,.133,.113,.532);
    tuft.rotation.set(.154*j,s*(-.22+j*.039),s*.174);
   }
  }
  for(let i=0;i<8;i++){
   const k=i/7;
   const o=facet(face,i%2?0xf9f7ef:0xe9e9e9,-.395+k*.79,.498+.084*sin(PI*k),.284,.229,.256,.562);
   o.rotation.set(-.226+k*.41,-.33,.326-.173*k)
  }
  const fringe=group(head,0,.47,.304);
  stone(fringe,0xfffdf4,-.115,.072,.158,.392,.11,.177).rotation.z=.22;
  stone(fringe,0xebe6d9,.228,.11,.136,.3,.085,.14).rotation.z=-.196;
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const a=stone(face,i%2?0xe9e7e4:0xd9d3cf,s*(.54+.022*i),.243+i*.029,.164-i*.067,.057,.092,.259);
    a.rotation.x=.22+i*.099;a.rotation.y=.337*s
   }
   for(let i=0;i<2;i++)box(face,0xbe7256,s*(.361+i*.011),.009-.041*i,.487,.094-i*.023,.011,.014,s*.183);
  }
  bake(fringe);bake(face);
  const worry=group(head);
  for(const s of [-1,1]){
   const o=group(worry,.487*s,.014,.488);
   stone(o,glow(0x7ef2ff),0,0,0,.033,.066,.032);
   box(o,glow(0xf6ffff),s*.013,0,.028,.013,.043,.01);
  }
  bake(worry);
  const pupils=[];
  for(const s of [-1,1])pupils.push(ball(head,glow(0xff3820),s*.197,.036,.583,.069));
  const browPoint=group(head,0,.708,0),eyePoint=group(head,0,0,.563);
  function pose(t,state){
   const {cast=0,stunned=0,lift=0,fly=0,talk=0,anger=0,fear=0,laser=0,stamp=0,impact=0}=state;
   const breath=sin(t*2.961),wince=Math.min(1,stunned),turn=state.glance||0;
   torso.position.y=.667+.015*breath-.074*wince-.176*impact+.042*stamp;
   torso.rotation.set(-.04*cast-.183*wince+.135*fly,.037*sin(t),wince*.049,'YXZ');
   neck.rotation.set(.108+.041*sin(t*2.143)+.168*anger-.054*talk-.489*fly-.246*wince-.157*lift,.09*sin(t*1.544),.036*cos(t*1.412)+.091*fear);
   fringe.rotation.z=.046*sin(t*4.3)+.176*fly-.139*turn;
   neck.rotation.y-=.53*turn;neck.rotation.z-=.18*turn;
   neck.rotation.x-=.314*turn;
   if(state.notice){
    neck.rotation.x+=.654*state.notice;
    neck.rotation.y-=.271*state.notice;
   }
   worry.visible=turn>.61;
   if(worry.visible)worry.position.y=.163-.183*((t*2.132)%1);
   mouth.scale.set(.85+.172*talk,1+talk*1.131+fear*1.768,1);
   const raise=state.raise||0,press=state.press||0;
   torso.rotation.x+=.315*press-.167*raise;torso.rotation.y+=.31*raise-.406*press;
   torso.position.y-=.122*press;
   for(let j=0;j<2;j++){
    const {leg,arm,s,elbow,hand}=limbs[j];
    leg.position.y=.768-.159*impact;leg.rotation.x=fly*(s*.218+.115*sin(t*7.31))-(j?.062:.997)*stamp;leg.rotation.z=s*.044;
    arm.rotation.z=s*(.157+.037*breath+.922*lift+.224*anger+.397*fear);
    arm.rotation.x=-.051-s*.023*sin(t*2.4)-cast*(j?1.13:1.55)-lift*1.164-fly*(j?-.441:2.877)-.452*fear+(j?.736:-.404)*stamp-.538*impact;
    elbow.rotation.x=-.295-(j?.498:.136)-.28*cast+.278*fly-.641*fear;
    hand.rotation.z=cast*s*.376;
    if(raise||press){
     if(!j){
      arm.rotation.x-=1.815*raise+.824*press;arm.rotation.z+=.243*press-.187*raise;
      elbow.rotation.x-=.257*raise+.366*press;
      hand.rotation.z-=.36*raise
     }else{
      arm.rotation.x+=.618*press-.469*raise;arm.rotation.z+=.528*raise+.363*press
     }
    }
    if(turn){
     arm.rotation.z+=s*.747*turn;
     arm.rotation.x+=turn*(j?-.917:1.324);
     leg.rotation.x+=s*.486*turn*sin(t*8.435);
    }
    brows[j].rotation.z=s*(.144+.234*anger-.459*fear);
    brows[j].position.y=.151-.035*anger+.061*fear;
    eyes[j].scale.y=!turn&&cos(t*2.211)>.997?.096:1-.23*anger+.43*fear+.15*turn;
    pupils[j].visible=laser>.01;pupils[j].scale.setScalar(.061+.048*laser)
   }
  }
  return {root,pose,pupils,browPoint,eyePoint,head,grip:group(limbs[0].hand,0,-.11,.066)}
 }

 function rocket(parent){
  const root=group(parent),hull=group(root);
  // Même repère pour les mains, le seuil, les charnières et la sortie en vol.
  const portY=2.664,portZ=1.112,radius=.743,hinge=.805;
  const hatch=group(root,-hinge,portY,portZ),well=group(hull,0,portY,0);
  const metal=0x465274,iron=0x212139,red=0xc63836,porcelain=0xffeed9;
  for(const [col,y,r,h,top] of [[iron,.671,.819,.531,.815],[metal,.873,.904,.21,.937],[red,1.12,.825,.475,1.23],
    [porcelain,1.55,1.018,.459,1.015],[red,1.74,1.058,.214,1],[metal,3.54,1.078,.168,.984],
    [porcelain,3.841,1.028,.45,.776],[red,4.686,.798,1.257,.075],[gold,5.36,.097,.107,.416]])cyl(hull,col,0,y,0,r,h,top,12);
  // Dérouler la tôle de part et d'autre du cercle pour laisser un vrai
  // passage. Le tube sombre descend jusqu'à l'intérieur de la carlingue.
  const R=1.034,cut=Math.asin(radius/R),shell=[],inside=[];
  B.mesh(hull,new T.CylinderGeometry(R,R,1.794,11,1,true,cut,2*(PI-cut)),porcelain,0,portY,0);
  function quad(out,a,b,c,d){out.push(...a,...b,...c,...a,...c,...d)}
  function lip(i){
   const a=PI*i/16,x=-radius*cos(a),z=Math.sqrt(R*R-x*x);
   return y=>[x,y,z]
  }
  for(let i=0;i<16;i++){
   const L=lip(i),H=lip(i+1),y=radius*sin(PI*i/16),w=radius*sin(PI*(i+1)/16);
   quad(shell,L(-.897),H(-.897),H(-w),L(-y));
   quad(shell,L(y),H(w),H(.897),L(.897));
   for(const s of [-1,1]){
    const a=s>0?L(y):H(-w),b=s>0?H(w):L(-y);
    quad(inside,[a[0],a[1],-.5],[b[0],b[1],-.5],[b[0],b[1],portZ],[a[0],a[1],portZ])
   }
  }
  for(const [coords,color] of [[shell,porcelain],[inside,metal]]){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.computeVertexNormals();
   B.mesh(well,geo,color,0,0,0)
  }
  // Fond en retrait et nervures intérieures, visibles depuis le rebord.
  cyl(well,0x15142e,0,0,-.496,.855,.075,1,24).rotation.x=PI/2;
  for(const z of [.22,.59,.854,1.027]){
   ring(well,z>.9?gold:metal,0,0,z,.753,z>.9?.041:.076);
   if(z<.8)for(const s of [-1,1])box(well,glow(0xffaf55),s*.552,.399,z,.153,.049,.051,-s*.773)
  }
  ring(well,iron,0,0,portZ,.796,.111);
  ring(well,metal,0,0,portZ+.047,.791,.086);
  for(const s of [-1,1]){
   cyl(well,gold,-hinge,s*.236,portZ,.077,.226,1,8);
   box(well,iron,s*.485,-.602,portZ+.088,.272,.07,.092,s*.614);
   box(well,glow(gold),s*.485,-.602,portZ+.139,.172,.03,.021,s*.614)
  }
  const lock=group(root,0,portY,0);
  for(let i=0;i<3;i++)box(lock,glow(i===1?cream:cyan),(i-1)*.118,-.934,1.076,.085,.044,.035);
  bake(lock);
  for(const a of [-1,1,PI]){
   const fin=group(hull);fin.rotation.y=a;
   facet(fin,red,0,1.062,1.21,.294,2.005,.837,'boot').rotation.x=-.188;
   facet(fin,metal,0,.276,1.327,.344,.273,.817,'bevel');
   cyl(fin,iron,0,.1,1.349,.27,.189,1,8);
   box(fin,cream,0,.858,1.289,.309,.119,.67)
  }
  for(const s of [-1,1]){
   const port=s===1?group(hatch,hinge,0,.088):group(hull,0,2.721,-1.025);port.rotation.y=s===1?0:PI;
   if(s===1){
    port.scale.set(1.353,1.353,1);
    cyl(port,iron,0,0,-.026,.536,.078,1,18).rotation.x=PI/2;
    ring(port,gold,0,0,-.065,.361,.081);
    box(port,red,0,0,-.123,.43,.062,.047,.245);
    for(let i=-1;i<=1;i++)box(port,glow(i?cyan:cream),.141+i*.051,-.148,.111,.032,.024,.009)
   }
   ring(port,metal,0,0,.021,.526,.234);
   ring(port,gold,0,0,.072,.406,.095);
   ball(port,0x293d68,0,0,0,.4,.4,.111);
   box(port,glow(cyan),-.151,.151,.117,.195,.065,.016,.785);
   for(let j=0;j<8;j++)ball(port,cream,sin(j*.7854)*.516,cos(j*.7854)*.516,.15,.037);
   for(let j=0;j<5;j++)box(hull,metal,s*1.012,2.15+j*.156,-.02,.105,.047,.348);
   const nozzle=group(hull,s*.827,1.112,0);
   cyl(nozzle,metal,0,0,0,.391,.981,1,8);
   cyl(nozzle,gold,0,.223,0,.4,.084,1,8);
   cyl(nozzle,iron,0,-.52,0,.359,.137,.936,8);
   cyl(nozzle,cyan,0,-.611,0,.243,.088,1,8,false);
   box(hull,0x815e54,s*.569,1.486,.833,.164,.088,.06,-s*.425);
  }
  for(let i=0;i<12;i++){
   const k=i*PI/6;
   for(const y of [1.745,3.519])ball(hull,0xf5c47e,1.047*sin(k),y,1.047*cos(k),.054)
  }
  star(hull,0,2.043,-1.092,.158,gold);
  // Deux radiateurs céramiques et leurs conduites, amortisseurs de vol.
  for(const s of [-1,1]){
   const wing=group(hull,s*.717,1.756,-.085);
   for(let j=0;j<2;j++){
    const x=s*(.096+j*.093),d=-.367-j*.053;
    beam(wing,gold,[x,-.361,d],[x,.509,d],.058);
    beam(wing,metal,[x,.509,d],[x-s*.162,.731,d-.216],.062)
   }
   for(let j=0;j<3;j++)cyl(wing,j===0?red:metal,.113*s,-.443-j*.101,0,.393,.043,1,10);
   const vane=group(hull,s*.891,1.516,-.721);
   vane.rotation.z=-s*.473;
   facet(vane,red,s*.372,-.489,0,.918,1.333,.268,'bevel');
   facet(vane,porcelain,.375*s,-.644,.027,.969,.192,.252,'bevel');
   box(vane,iron,.751*s,-.515,0,.079,1.094,.237);
   cyl(vane,gold,.747*s,.053,0,.101,.117,.392,8);
   ball(vane,glow(s>0?hot:cyan),.748*s,.099,0,.064);
   const seam=group(hull,s*.866,3.286,.552);
   seam.rotation.y=s*1.013;
   for(let i=0;i<5;i++)box(seam,metal,0,-.18*i,0,.104,.047,.061,s*.271);
   box(hull,red,s*.375,1.564,-.948,.31,.171,.032,s*.19);
   for(const y of [.643,.843])ball(hull,glow(cyan),s*.64,y,-.523,.066);
  }
  for(const k of [.023,2.095,4.189]){
   const line=group(hull);line.rotation.y=k;
   box(line,0xc17b4e,0,3.867,.916,.037,.571,.047).rotation.x=-.479;
   for(let i=0;i<3;i++)ball(line,i%2?gold:cream,.064,3.696+i*.099,.982-.044*i,.028)
  }
  for(let j=0;j<8;j++){
   const k=j*.785;
   const o=group(hull);o.rotation.y=k;
   box(o,iron,0,.636,.81,.106,.521,.063);
   box(o,metal,0,.608,.879,.06,.36,.038)
  }
  for(const s of [-1,1])box(hatch,gold,hinge+s*.731,.002,.238,.082,.236,.083);
  bake(hull);bake(hatch);
  const fire=group(root,0,.461,0);
  for(let i=-1;i<=1;i++){
   const g=group(fire,i*.736,0,0);if(i)g.scale.setScalar(.548);
   cyl(g,glow(0xff6435),0,-.931,0,.039,2.162,14,7);
   cyl(g,glow(0xffda65),0,-.693,0,.09,1.825,5.98,7);
   cyl(g,glow(0xf6ffff),0,-.439,0,.053,1.538,11.86,7)
  }
  bake(fire);
  return {root,fire,hatch,portY,portZ,lock}
 }
 // Coque intérieure, sol et pare-brise en une seule pièce, même en
 // écran large. L'unique ouverture donne sur le trajet du chef.
 function cockpit(back){
  const navy=0x1d192e,steel=0x454161,edge=0x77729a,lacquer=0x9d3542;
  const frame=[[-1.28,1.411],[1.28,1.411],[1.594,1.722],[1.594,2.383],
   [1.124,2.853],[-1.124,2.853],[-1.594,2.383],[-1.594,1.722]];
  const shell=[[-1.28,-.24],[1.28,-.24],[2.55,-.24],[2.55,3.54],
   [1.124,3.54],[-1.124,3.54],[-2.55,3.54],[-2.55,-.24]];
  const plate=[];
  for(let i=0;i<8;i++){
   const j=(i+1)%8,a=frame[i],b=frame[j],c=shell[i],d=shell[j];
   plate.push(...a,-1.34,...c,-1.34,...d,-1.34,...a,-1.34,...d,-1.34,...b,-1.34);
   beam(back,navy,[...a,-1.284],[...b,-1.284],.216,.164);
   beam(back,edge,[...a,-1.193],[...b,-1.193],.125,.074);
   beam(back,0xe29d62,[...a,-1.152],[...b,-1.152],.037,.018);
   cyl(back,steel,a[0],a[1],-1.166,.084,.085,1,8).rotation.x=PI/2;
   ball(back,gold,a[0],a[1],-1.116,.038);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(plate,3));geo.computeVertexNormals();
  B.mesh(back,geo,steel,0,0,0);
  box(back,navy,0,-.091,1.38,5.06,.185,5.714);
  box(back,navy,0,3.492,1.337,5.18,.167,5.684);
  box(back,navy,0,1.597,4.092,5.19,3.824,.14);
  for(let i=0;i<11;i++){
   const x=(i-5)*.451;
   box(back,i%2?0x393953:0x45425e,x,.014,1.343,.434,.035,5.515);
   for(const z of [.23,1.624,2.951])box(back,0x211c36,x,.034,z,.372,.012,.02)
  }
  for(const s of [-1,1]){
   const x=s*2.444;
   box(back,0x29233f,x,1.597,1.319,.182,3.844,5.526);
   box(back,steel,2.105*s,3.078,1.319,.256,1.066,5.514,s*.799);
   for(let i=0;i<4;i++){
    const z=-.704+i*1.322;
    box(back,i%2?steel:0x403959,x-s*.121,1.388,z,.102,2.756,1.29);
    box(back,navy,s*2.24,1.408,z-.637,.217,2.868,.111);
    box(back,edge,s*2.183,1.408,z-.637,.126,2.764,.057);
    box(back,navy,s*2.047,2.993,z-.637,.157,1.084,.126,s*.799);
    box(back,0x955445,s*2.209,1.988,z,.056,.139,1.307);
    box(back,edge,s*2.191,.32,z,.072,.113,1.306);
    for(const y of [.563,1.63,2.415])ball(back,0xffcb74,s*2.109,y,z-.633,.037);
    // Prises d'air et éclairage de la coursive.
    box(back,navy,s*2.263,1.167,z,.085,.671,.881);
    for(let n=0;n<5;n++)box(back,edge,s*2.202,.934+.119*n,z,.052,.044,.719);
    box(back,navy,s*2.205,2.408,z,.137,.229,.909);
    box(back,glow(0x9af5ff),s*2.117,2.408,z,.043,.094,.743);
   }
   for(let i=0;i<2;i++){
    const x=(1.887+.166*i)*s;
    cyl(back,i?lacquer:0xbe7848,x,1.722,-1.103,.064,3.31,1,8);
    for(const y of [.696,1.614,2.686])cyl(back,edge,x,y,-1.103,.085,.086,1,8);
   }
   box(back,navy,s*1.741,1.474,-1.043,.182,1.977,.133);
   for(let j=0;j<4;j++)box(back,glow(j<2?cyan:gold),s*1.741,.891+.096*j,-.97,.111,.056,.035);
   box(back,lacquer,s*.705,3.146,-1.233,1.322,.242,.11);
   box(back,glow(cream),s*.705,3.146,-1.168,.916,.05,.024)
  }
 }
 function controls(parent){
  const root=group(parent),back=group(root),lever=group(root,1.187,.915,-.392);
  const panelColor=0x34304c,navy=0x1d192e;
  cockpit(back);
  facet(back,panelColor,0,.249,-.691,4.564,1.096,1.359,'bevel');
  box(back,navy,0,.828,-.677,4.087,.139,1.108);
  box(back,0x765367,1.187,.849,-.471,.451,.15,.868);
  cyl(back,gold,1.187,.916,-.391,.143,.562,1,10).rotation.z=PI/2;
  box(lever,0xb49b88,0,.446,0,.09,.92,.09);
  cyl(lever,hot,0,.847,0,.136,.624,1,12).rotation.z=PI/2;
  for(const s of [-1,1])ball(lever,gold,s*.286,.847,0,.129);
  box(back,0x6e2339,.478,1.139,-1.083,1.529,.534,.159);
  B.textPlate(back,'TURBO','#fff1ac',.478,1.139,-.994,1.272,.412,'#b42531',39);
  for(const s of [-1,1]){
   const x=1.187+s*.377;
   box(back,0x15132f,x,.908,-.542,.099,.031,.648);
   for(let j=0;j<4;j++)box(back,gold,x,.928,-.759+j*.154,.096,.026,.072);
   for(const v of [-1,1])ball(back,0xffddb5,.478+s*.704,1.139+v*.188,-.986,.024);
  }
  const gauges=[];
  for(let k=0;k<6;k++){
   const x=.059+k*.171;
   box(back,0x15132f,x,1.45,-1.075,.149,.094,.127);
   gauges.push(box(root,glow(k>3?0xff5941:gold),x,1.449,-.999,.12,.061,.041))
  }
  for(let j=0;j<3;j++){
   const x=-1.52+.471*j;
   box(back,0x2a233e,x,1.073,-1.09,.432,.493,.264);
   ring(back,gold,x,1.128,-.922,.172,.165);
   cyl(back,navy,x,1.128,-.925,.143,.03,1,14).rotation.x=PI/2;
   for(let i=0;i<3;i++)box(back,glow([0x60ffe8,0xffcb43,0xf95066][i]),x,.919,-.201-i*.186,.294,.096,.109);
  }
  // Cadrans à aiguille, grille et butées de la manette.
  const needles=[];
  for(let j=0;j<3;j++){
   const x=-1.52+.471*j;
   const o=group(root,x,1.128,-.898);box(o,glow(0xfe8541),0,.072,0,.021,.148,.021);
   ball(o,cream,0,0,.01,.022);needles.push(o);
   for(let n=0;n<7;n++)box(back,n===6?hot:cream,x+.134*sin((n-3)*.569),1.128+.134*cos((n-3)*.569),-.905,.015,.029,.021,-(n-3)*.569)
  }
  for(let i=0;i<16;i++){
   box(back,0x1c1730,-1.615+.129*i,.648,.042,.076,.175,.094);
   box(back,i%2?0x312846:gold,.786+i*.053,.904,-.942,.027,.021,.128,0).rotation.y=-.419
  }
  for(let i=0;i<6;i++)cyl(lever,i%2?0xa82331:0xf74232,-.197+i*.08,.847,0,.143,.072,1,10).rotation.z=PI/2;
  for(let i=0;i<3;i++)cyl(lever,0x1f2443,0,.143+.086*i,0,.092-.013*i,.043,1,9);
  const bulbs=[];
  for(const side of [-1,1]){
   box(back,navy,side*1.741,2.109,-1.014,.254,.306,.15);
   ball(back,0x8e2645,side*1.741,2.109,-.923,.106);
   bulbs.push(ball(root,glow(0xff7546),side*1.741,2.109,-.893,.106))
  }
  const shade=B.pool(root,0,.043,0,1.663,1.064,0x151022,.81);
  for(const bulb of bulbs)B.pool(bulb,0,0,1.13,7.44,7.44,0xff6532,.58,true,true);
  bake(back);bake(lever);root.visible=false;return {root,lever,gauges,needles,bulbs,shade}
 }
 // La même malle qu'au bivouac. Les ailes ne servent qu'au trajet
 // de retour et le sceau reste fermé jusqu'à la vraie ouverture.
 function flyingChest(parent){
  const root=group(parent),chest=group(root,0,-.52,0),wings=[],stars=[];
  AmberMalle(B,chest);
  const seal=group(chest,0,.629,.601);
  star(seal,0,0,0,.162,0xfffbab);
  B.pool(seal,0,0,.05,.941,.941,0xffb532,.81,true,true);
  B.pool(root,0,.034,-.521,3.54,2.52,0x90dfff,.65,true,true);
  for(const s of [-1,1]){
   const wing=group(root,s*.621,.087,-.137);
   for(let j=0;j<3;j++){
    const feather=group(wing,s*.041,.112-j*.099,0);
    feather.rotation.z=s*(.76-.432*j);
    const length=.659-.103*j;
    facet(feather,0xaff8ff,s*length*.49,0,0,length,.166,.091,'bevel',.426);
    facet(feather,glow(j?0xffeed1:0xfffdf1),s*length*.49,.041,.046,length*.926,.124,.048,'bevel',.381)
   }
   cyl(wing,gold,s*.077,0,.071,.175,.094,1,8).rotation.x=PI*.5;
   cyl(wing,0x513161,s*.077,0,.132,.122,.042,1,8).rotation.x=PI*.5;
   star(wing,s*.077,0,.158,.099,cyan);
   bake(wing);wings.push(wing)
  }
  for(const [x,y,z] of [[-.524,.427,.47],[.519,.231,.496],[.357,.541,.067]]){
   const spark=group(root,x,y,z);
   star(spark,0,0,0,1,0xffffda);stars.push(spark)
  }
  root.visible=false;
  return {root,seal,stars,wings}
 }
 return {chocolate,chef,rocket,controls,flyingChest}
}
