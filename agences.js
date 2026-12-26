'use strict';
// Modèles des sept postes et de leurs deux salons, assemblés à la première visite.
function AmberAgences(T,B,K,scene,room,accounts,screens,toys,stock){
 const {group,cyl,ring,ball,beam,box,panel,paint,star,bake,place}=B;
 const {PI,sin,cos,min,max,hypot,floor}=Math;
 const {badge,patina,motif,lantern,print}=K;
 const pine=0x165866,night=0x142947,teal=0x1e7984,marble=0xffe6ce,ivory=0xfff0d7,plum=0x461e35,
  gold=0xffc159,brass=0xb36a37,oak=0x853c2f,wood=0x502836,red=0xb41f41,berry=0x841d3e,
  trim=stock?pine:wood,accent=stock?teal:red,dark=stock?night:plum;
 const hall=group(scene),spots=[],posts=[],pads=[],effects=[];
 const positions=stock?[-6.42,-2.14,2.14,6.42]:[-5.724,0,5.724];
 function collision(x,z,w,d,h,kind='wood'){return room.add(x,z,w*.5,d*.5,-.35,h,0,false,kind)}
 scene.add(new T.HemisphereLight(stock?0xf0faff:0xfff0de,stock?0x9eaece:0xe9a798,1.81));
 place(scene,new T.DirectionalLight(0xffe7be,1.596),-5,8,4);
 place(scene,new T.DirectionalLight(stock?0x9fedff:0xc9d9ff,.946),7,4,-3);
 const warm=place(scene,new T.PointLight(stock?0x64ffea:0xffad43,9,10,1.72),stock?0:-7,2.63,stock?-4.21:-2.3);
 const spot=(kind,label,x,z,lift,r,more={})=>spots.push({kind,label,x,z,lift,r,garden:true,office:true,...more});
 // Pavement à cabochons, veines du marbre et liserés du tapis.
 const tiles=paint(576,576,c=>{
  for(let i=0;i<18;i++)for(let j=0;j<18;j++){
   const x=i*32,y=j*32,shade=(i+j)%2;
   c.fillStyle=stock?['#203957','#223f5b'][shade]:['#feddb7','#ffe9c9'][shade];c.fillRect(x,y,32,32);
   c.fillStyle=stock?'#355574':'#edc9a9';c.fillRect(x,y,32,1);c.fillRect(x,y,1,32);
   if(!stock){
    c.fillStyle='#cc97773d';
    for(let k=0;k<32;k++){
     const v=(i*83+j*71+floor(k*.57+2*sin(k*.51+j)))%32;
     c.fillRect(x+k,y+v,1,1+(i+j)%2)
    }
   }
   c.fillStyle=stock?'#cc9551':'#985453';c.fillRect(x,y,3,3);
  }
  const shade=c.createRadialGradient(288,272,73,288,288,374);
  shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#241532a4');c.fillStyle=shade;c.fillRect(0,0,576,576)
 });
 panel(hall,tiles,0,.002,0,18.16,18.16).rotation.x=-PI/2;
 const rug=paint(162,610,c=>{
  c.fillStyle=stock?'#0c606a':'#a82a45';c.fillRect(0,0,162,610);
  for(let j=0;j<610;j++)for(const s of [-1,1]){
   const x=s>0?0:161,w=6-Math.abs(6-j%12);
   c.fillStyle=stock?'#12304e':'#672339';c.fillRect(x,j,21*s,1);c.fillStyle='#ffcb6e';
   for(const v of [3,19,7+w,14-w])c.fillRect(x+s*v,j,2*s,1);
   c.fillStyle=stock?'#218591':'#c94d44';c.fillRect(x+s*(47+Math.abs(30-j%60)),j,s*3,1)
  }
 });
 panel(hall,rug,0,.024,2.17,3.54,13.43).rotation.x=-PI/2;
 box(hall,dark,0,6.95,0,18.77,.254,18.77);
 for(let j=-3;j<=3;j++){
  box(hall,trim,j*2.7,6.733,0,.197,.229,17.89);
  box(hall,brass,0,6.694,j*2.7,17.963,.145,.154)
 }
 const view=paint(192,148,c=>{
  for(let i=0;i<30;i++){
   const k=i/30;
   c.fillStyle='rgb('+floor(66+182*k)+','+floor(60+106*k)+','+floor(138+45*k)+')';c.fillRect(0,i*5,192,5)
  }
  c.fillStyle='#ffe9b7';c.fillRect(129,22,17,17);c.fillRect(127,26,21,9);
  for(let j=0;j<74;j++)c.fillRect(j*97%192,j*17%79,1+(j%4===0),1);
  for(let i=0;i<192;i++){
   const y=floor(59+Math.abs(i%103-54)*.893+4*sin(.23*i));
   c.fillStyle='#74749c';c.fillRect(i,y,1,148-y);c.fillStyle='#ecc1da';c.fillRect(i,y,1,10+floor(6*cos(i*.15)))
  }
  for(let j=0;j<19;j++){
   const x=j*11,y=stock?51+floor(53*Math.abs(cos(j*4.68))):107+j*37%24;
   c.fillStyle=['#313460','#3a4b70','#564778'][j%3];c.fillRect(x,y,12,148-y);
   c.fillStyle='#ffe2ab';c.fillRect(x+5,y-7,1,8);
   for(let k=0;k<16;k++)if((j+k)%3)for(let l=0;l<2;l++)c.fillRect(x+2+l*5,y+k*7+4,3,3);
   if(!stock)for(let i=0;i<23;i++){
    const w=2+floor((i%8)*.62+i*.14);
    c.fillStyle=i%8<3?'#d7eaff':'#1c5368';c.fillRect(x-w,89+i+j%3*11,w*2+1,1)
   }
  }
 });
 function bay(g,x,z){
  const u=group(g,x,0,z);
  box(u,dark,0,3.573,0,4.65,4.566,.141);
  panel(u,view,0,3.585,.082,4.445,4.297);
  for(const s of [-1,1]){
   for(const m of [.709,2.24])box(u,trim,m*s,3.576,.147,m<1?.102:.19,4.413,.131);
   box(u,brass,s*2.266,3.603,.213,.041,4.439,.071);
   box(u,brass,0,3.573+2.18*s,.161,4.752,.132,.388);
   if(!stock){
    for(let j=0;j<3;j++){
     box(u,[berry,red,0xd54748][j],s*(1.598+j*.168),4.592,.247,.203,2.7,.169,-s*.174);
     box(u,[berry,red,0xd54748][j],s*(1.684+j*.142),2.256,.246,.232,1.884,.171,s*.116);
    }
    box(u,gold,s*1.837,3.24,.317,.614,.145,.143);
    ball(u,gold,s*1.708,3.079,.372,.059,.197,.059)
   }else beam(u,brass,[s*2.174,4.621,.191],[s*1.27,5.732,.191],.088);
  }
  box(u,trim,0,4.64,.148,4.51,.092,.142);
  patina(u,0,2.992,.295,5.41,4.12,0xffac86,.137,true,true)
 }
 for(let side=0;side<4;side++){
  const u=group(hall);u.rotation.y=side*PI/2;
  box(u,stock?0x1b4052:0xe6b28a,0,3.1,-9.207,18.44,7.44,.45);
  box(u,trim,0,.606,-8.932,18.033,1.303,.196);
  for(const y of [.119,1.261,6.412]){
   box(u,dark,0,y,-8.858,17.951,.182,.227);box(u,brass,0,y+.031,-8.722,17.988,.053,.077)
  }
  for(let j=-4;j<=4;j++){
   const x=j*2.07;
   for(const s of [-1,1])box(u,stock?teal:oak,x+.879*s,.692,-8.806,.05,.79,.064);
   box(u,stock?pine:0x894637,x,.679,-8.816,1.583,.604,.044)
  }
  for(const s of [-1,1]){
   if(!side)collision(s*9.163,0,.734,18.79,7);if(!side)collision(0,s*9.163,18.79,.734,7);
   if(side===0&&stock)continue;
   bay(u,s*5.736,-8.832);
   box(u,trim,s*2.798,3.408,-8.826,.394,6.233,.271);
   box(u,brass,s*2.803,3.464,-8.677,.078,5.854,.063);
   for(const y of [.524,5.973])box(u,brass,s*2.798,y,-8.733,.541,.313,.361);
   lantern(u,s*2.797,3.319,-8.399)
  }
  if(side%2&&stock)bay(u,0,-8.794)
 }
 const exit=group(hall,0,0,8.794);exit.rotation.y=PI;K.door(exit,stock);
 box(exit,brass,0,3.417,.031,3.37,.185,.514);
 badge.garland(exit,0,3.931,.176,4.081);
 for(const s of [-1,1]){
  badge.fir(hall,7.823*s,0,7.794,3.336,false);collision(7.823*s,7.794,1.449,1.398,3.447)
 }
 collision(0,8.734,2.765,.764,3.315);
 spot('exit','Sortir',0,8.546,2.27,2.27);
 // Les postes restent distincts de loin, du gros tube cathodique aux deux ventilateurs.
 function desk(x,i){
  const z=-5.883,m=group(hall,x,0,z),width=stock?3.874:4.432;
  const palette=stock?night:[0xe8c69e,0x29304d,0xffecd4][i];
  const mark=stock?accounts.market.stocks[i].color:[0x74d9fa,0xfd668f,0xffd854][i];
  const blank=group(scene,x,0,z),live=group(scene,x,0,z);
  collision(x,z,width,1.728,1.151);collision(x,z-.215,2.16,.739,2.782);
  patina(hall,x,.012,z,width+1.229,3.88,0x1c1225,.74);
  for(const s of [-1,1]){
   const k=(width/2-.496)*s;
   box(m,trim,k,.565,0,.815,1.064,1.394);
   box(m,brass,k,.126,0,.895,.131,1.432);
   for(let j=0;j<3;j++){
    box(m,stock?pine:oak,k,.321+.273*j,.72,.707,.236,.093);
    box(m,gold,k,.334+.273*j,.784,.231,.041,.046);
   }
  }
  box(m,trim,0,.774,-.499,width-.432,.578,.116);
  box(m,brass,0,1.03,0,width-.111,.083,1.718);
  box(m,stock?0x39727c:0xa36342,0,1.118,0,width,.124,1.793);
  const screen=paint(256,140,()=>{});
  if(stock){
   box(m,dark,0,1.231,-.244,1.066,.12,.46);
   box(m,brass,0,1.493,-.277,.212,.472,.19);
   box(m,palette,0,2.007,-.229,2.172,1.354,.162);
   box(m,0x0b1930,0,2.031,-.112,2.042,1.176,.059);
   panel(m,screen,0,2.031,-.079,1.953,1.077);
   const keyboard=group(m,0,1.238,.506);keyboard.rotation.x=.114;
   box(keyboard,palette,0,0,0,1.211,.064,.412);
   for(let j=0;j<4;j++)for(let k=0;k<12;k++)box(keyboard,k===11&&j===2?mark:0x57627c,(k-5.5)*.094,.042,(j-1.5)*.084,.078,.031,.067);
   box(keyboard,dark,0,.062,.141,.46,.026,.067);
   box(m,pine,.883,1.193,.529,.438,.019,.448);
   ball(m,palette,.881,1.24,.501,.103,.071,.148);
   box(m,gold,.881,1.312,.49,.023,.022,.053);
  }
  const tag=stock?accounts.market.stocks[i].code:'PC 0'+(i+1);
  box(m,brass,0,.842,.846,1.275,.374,.11);
  panel(m,print(tag,stock?mark:'#ffe7a7','#13253d',100,26),0,.842,.909,1.227,.319);
  const base=group(scene,x-1.594,1.328,z),rotors=[];
  if(stock){
   const phone=group(m,-1.45,1.224,.063);phone.rotation.y=.27;
   box(phone,night,0,.064,0,.396,.161,.44);box(phone,dark,0,.194,-.084,.481,.084,.144);
   for(const s of [-1,1])ball(phone,dark,s*.212,.164,-.084,.094,.084,.104);
   for(let l=0;l<3;l++)for(let j=0;j<3;j++)box(phone,marble,(j-1)*.063,.151,.039+l*.052,.047,.021,.036);
   cyl(m,marble,1.392,1.298,.162,.126,.238,1.093);cyl(m,0x4e2321,1.392,1.421,.162,.11,.016);
   ring(m,marble,1.517,1.309,.162,.067,.286);
   for(let j=0;j<3;j++)box(m,j%2?0xa9d2cd:marble,1.519,1.189+j*.024,-.419,.583,.028,.491).rotation.y=-.121+j*.11;
  }else{
   AmberMateriel(T,B,K,scene,m,live,blank,x,z,i,screen,collision,rotors,effects);
   cyl(m,brass,-1.594,1.25,0,.456,.135,1,12);
   cyl(m,0x18223d,-1.594,1.33,0,.383,.035,1,12);
   ring(m,mark,-1.594,1.361,0,.347,.079).rotation.x=PI/2;
   collision(x-1.594,z,.845,.822,2.142);
  }
  if(stock){
   // Tabourets rangés de biais pour laisser l’accès au clavier libre.
   const stool=group(hall,x-1.183,0,z+1.174);stool.rotation.y=.417;
   cyl(stool,brass,0,.336,0,.093,.628,1.219,8);cyl(stool,dark,0,.079,0,.351,.103,1,10);
   cyl(stool,teal,0,.702,0,.408,.174,1,10);ring(stool,gold,0,.619,0,.393,.061).rotation.x=PI/2;
   collision(x-1.183,z+1.174,.718,.746,.774)
  }
  spot('terminal',tag,x,z+.443,!stock&&i===0?3.62:3.156,2.6,{index:i});
  posts.push({i,screen,base,blank,live,rotors,models:new Map(),last:null})
 }
 positions.forEach(desk);
 function sofa(s,z){
  const x=s*7.932,h=group(hall,x,0,z);h.rotation.y=-s*PI/2;
  const seat=room.add(x,z,1.52,.645,-.32,.902,s*PI/2,false,'sofa');
  collision(x+s*.517,z,.353,3.126,1.774);
  box(h,trim,0,.371,0,3.329,.731,1.24);
  box(h,accent,0,1.147,-.501,3.174,1.184,.397);
  box(h,brass,0,.603,.632,3.241,.06,.04);
  const pad=box(scene,accent,x,.781,z,1.27,.241,.947);pads.push({seat,pad});
  for(const k of [-1,0,1]){
   const u=k*1.012;
   if(k){
    box(h,accent,u,.781,0,.948,.241,1.267);
    box(h,trim,1.596*k,.832,0,.33,.496,1.338);
    box(h,accent,1.596*k,1.123,0,.352,.22,1.376);
    ball(h,brass,1.596*k,1.112,.667,.091);
    collision(x,z+1.595*k,1.32,.351,1.236);
    ball(h,stock?0x205065:berry,k*1.116,1.201,.134,.361,.427,.233);
    star(h,k*1.116,1.252,.361,.126);
   }
   box(h,accent,u,1.32,-.281,.994,.768,.197);
   for(const v of [-1,1])for(const w of [-1,1])ball(h,gold,u+v*.193,1.363+w*.161,-.175,.028)
  }
  spot('sit','S’asseoir',x-seat.s*.43,z,1.951,2.273,{seat});
  patina(hall,x,.016,z,3.217,5.433,dark,.74)
 }
 let bell=null,clapper=null,shower=null,swim=null;
 if(stock){
  sofa(-1,4.783);sofa(1,4.783);
  AmberParquet(T,B,K,scene,hall,accounts,screens,collision,effects,spot);
  const tape=K.ticker(),frames=[];
  for(let i=0;i<4;i++){
   const x=(i-1.5)*4.114;
   box(hall,brass,x,4.084,-8.591,4.013,2.783,.198);
   box(hall,night,x,4.084,-8.464,3.917,2.677,.06);
   const screen=paint(304,142,()=>{});panel(hall,screen,x,3.892,-8.416,3.766,1.923);
   const name=print(accounts.market.stocks[i].name,accounts.market.stocks[i].color,'#0f263b',213,25);
   panel(hall,name,x,5.093,-8.412,3.761,.461);
   frames.push(screen);
  }
  box(hall,brass,0,5.938,-8.572,14.803,.832,.38);
  panel(hall,tape.m,0,5.938,-8.326,14.578,.711);
  let stamp=-1;
  effects.push(t=>{
   tape.refresh(t);
   if(stamp!==accounts.tick()){
    stamp=accounts.tick();
    frames.forEach((m,i)=>{
     screens.graph(m.map.image.getContext('2d'),i,{span:1,candle:true});m.map.needsUpdate=true
    })
   }
  });
  const desk=group(hall,0,0,.618);
  collision(0,.618,3.064,2.748,1.227);
  for(const [color,y,w,v] of [[dark,.565,1.539,1.09],[brass,.163,1.616,.11],[pine,.571,1.578,.66],[brass,1.061,1.756,.14],[night,1.181,1.784,.148]]){
   cyl(desk,color,0,y,0,w,v,1,8).rotation.y=PI/8;
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4,h=group(desk);h.rotation.y=a;
   motif(h,0,.601,1.492,.384);
   for(const s of [-1,1])box(h,brass,.565*s,.602,1.492,.073,.68,.073)
  }
  patina(hall,0,.04,.62,5.494,4.989,night,.66);
  const bellStand=group(hall,0,1.249,1.268);
  for(const s of [-1,1]){
   cyl(bellStand,brass,.548*s,.576,0,.063,1.137,1,8);
   ball(bellStand,gold,.548*s,1.176,0,.101)
  }
  box(bellStand,gold,0,1.139,0,1.204,.094,.108);
  bell=group(scene,0,2.364,1.268);
  cyl(bell,brass,0,-.158,0,.105,.267,.591,8);
  cyl(bell,gold,0,-.496,0,.393,.608,.592,12);
  cyl(bell,brass,0,-.767,0,.456,.136,.894,12);
  ball(bell,gold,0,-.376,0,.311,.28,.308);bake(bell);
  clapper=group(bell,0,-.433,0);
  cyl(clapper,brass,0,-.193,0,.036,.386,1,7);
  ball(clapper,gold,0,-.433,0,.097);bake(clapper);
  // Les petits tickets de la corbeille ont les couleurs du parquet.
  // Une seule géométrie à l'écran, même si on sonne plusieurs fois.
  const ticket=new T.BoxGeometry(.111,.057,.009);
  shower=new T.InstancedMesh(ticket,new T.MeshBasicMaterial(),26);
  shower.frustumCulled=false;shower.visible=false;scene.add(shower);
  const piece=new T.Object3D();
  for(let i=0;i<shower.count;i++)shower.setColorAt(i,new T.Color([0xffc246,0xfffcdd,0x68ffd1,0xff8a91][i%4]));
  shower.wave=age=>{
   shower.visible=age>=0&&age<1.46;
   if(!shower.visible)return;
   for(let j=0;j<shower.count;j++){
    const a=2.4*j,u=max(0,min(1,(age-(j%4)*.044)/(1.11+.17*cos(j*1.35))));
    const r=.38+u*(1.13+.39*sin(13.71*j));
    piece.position.set(r*cos(a),1.96+(3.87+1.15*sin(a*7))*u-(4.55+1.15*sin(a*7))*u*u,1.268+.85*r*sin(a));
    piece.rotation.set(u*(8+j%9),a+u*5,u*4.18+a);
    piece.scale.setScalar(min(1,u*19,(1-u)*5));piece.updateMatrix();
    shower.setMatrixAt(j,piece.matrix)
   }
   shower.instanceMatrix.needsUpdate=true
  };
  spot('bell','Sonner',0,1.691,2.794,1.961);
  K.bull(desk,.156,1.242,-.589,.649);
  for(const s of [-1,1]){
   const h=group(hall,s*7.001,0,-2.682);
   cyl(h,brass,0,.136,0,.368,.202,.723,10);cyl(h,marble,0,1.218,0,.084,2.312,1,9);
   collision(s*7.001,-2.682,.621,.717,3.9);
   h.rotation.y=-s*1.217;
   effects.push(K.flag(group(scene,s*7.001,2.912,-2.682),0,0,0,.812));
   badge.fir(hall,s*8.01,.035,1.488,2.42,false);collision(8.01*s,1.488,1.203,1.103,2.472)
  }
 }else{
  sofa(-1,3.541);
  // Salon de la villa, feu, pendule, parquet de noyer et plateau de fête.
  const hearth=group(hall,-8.289,0,-.723);hearth.rotation.y=PI/2;
  collision(-8.293,-.723,1.483,3.773,6.212);
  box(hearth,oak,0,3.004,-.271,3.482,6.098,.829);
  box(hearth,0x3e1f31,0,1.297,.114,2.828,2.412,.296);
  box(hearth,brass,0,.167,.172,3.625,.241,.986);
  box(hearth,marble,0,2.621,0,3.928,.26,1.158);
  box(hearth,brass,0,2.461,.125,3.843,.104,.836);
  for(const s of [-1,1]){
   box(hearth,marble,s*1.509,1.336,.222,.444,2.347,.549);
   box(hearth,brass,s*1.502,1.358,.509,.073,1.951,.057);
   box(hearth,gold,s*.44,.393,.496,.486,.106,.179);
   for(let j=0;j<4;j++){
    const u=s*(1.094+.194*j),y=2.963-.119*(j%3);
    cyl(hearth,ivory,u,y,.224,.059,.461,1,8);
    ball(hearth,0xffcb58,u,y+.286,.237,.047,.096,.043,false)
   }
  }
  const fire=[];
  for(let j=0;j<11;j++){
   const f=ball(scene,j%2?0xffbe47:0xfd6541,-7.789+.085*sin(j*6),.683,-.712+(j-5)*.212,.173,.341,.198,false);
   fire.push(f)
  }
  patina(hearth,0,1.006,.661,4.206,3.437,0xff7c1d,.651,true,true);
  patina(hall,-7.383,.012,-.724,6.263,5.72,0xffb345,.369,true);
  for(let j=0;j<2;j++)box(hearth,wood,0,.424,.527,2.26,.158,.2,(j-.5)*.217);
  cyl(hearth,gold,0,4.496,.163,.941,.169,1,16).rotation.x=PI/2;
  cyl(hearth,ivory,0,4.496,.264,.836,.126,1,16).rotation.x=PI/2;
  const clock=group(scene,-7.929,4.496,-.723);clock.rotation.y=PI/2;
  for(let j=0;j<12;j++)box(hearth,wood,.691*sin(j*PI/6),4.496+.691*cos(j*PI/6),.339,.056,.129,.054,-j*PI/6);
  const hour=group(clock),minute=group(clock);
  box(hour,0x18223d,0,.189,0,.071,.467,.033);box(minute,brass,0,.253,.023,.049,.662,.029);
  ball(clock,gold,0,0,.056,.069);
  effects.push(t=>{
   fire.forEach((m,i)=>{m.scale.y=.39+.173*sin(i+t*13)+.171*cos(4.128*i+t*7);m.position.y=.514+m.scale.y*.53});
   warm.intensity=8+.63*sin(14*t)+.517*cos(8*t);
   const d=new Date();hour.rotation.z=-PI*(d.getHours()+d.getMinutes()/60)/6;minute.rotation.z=-PI*d.getMinutes()/30
  });
  const bar=group(hall,-5.192,0,3.391);
  collision(-5.192,3.391,1.292,2.437,.843);
  for(const x of [-.499,.499])for(const z of [-.924,.924])cyl(bar,brass,x,.358,z,.071,.694,1.163,8);
  box(bar,gold,0,.692,0,1.287,.081,2.391);box(bar,marble,0,.771,0,1.308,.094,2.419);
  const bottle=group(bar,-.292,.806,-.741);cyl(bottle,pine,0,.226,0,.139,.452,1,9);
  cyl(bottle,pine,0,.534,0,.141,.182,.387,9);cyl(bottle,gold,0,.697,0,.058,.241,1,8);
  cyl(bottle,ivory,0,.208,0,.145,.182,1,9);
  for(const x of [-.203,.251]){
   const z=x+.001;cyl(bar,ivory,x,.823,z,.114,.038);cyl(bar,ivory,x,.942,z,.015,.236);
   cyl(bar,0xffb938,x,1.128,z,.041,.217,2.094);ring(bar,ivory,x,1.243,z,.098,.127).rotation.x=PI/2;
  }
  cyl(bar,gold,0,.883,.748,.258,.135,1,12);cyl(bar,dark,0,.956,.748,.25,.043,1,12);
  for(let j=1;j<21;j++)ball(bar,0x37293e,.041*Math.sqrt(j)*cos(j*4),.986,.748+.041*Math.sqrt(j)*sin(j*4),.048);
  patina(hall,-5.194,.024,3.416,2.848,3.696,plum,.393);
  const safe=group(hall,-4.142,0,7.708);safe.rotation.y=PI;
  box(safe,0x18223d,0,.891,0,2.021,1.841,1.301);collision(-4.142,7.708,2.169,1.427,2.271);
  box(safe,brass,0,.939,.698,1.811,1.554,.121);box(safe,night,0,.939,.758,1.696,1.471,.103);
  ring(safe,brass,-.133,.981,.875,.434,.153);for(let i=0;i<3;i++)box(safe,gold,-.133,.981,.912,.057,.877,.052,i*PI/3);
  for(let i=0;i<5;i++)cyl(safe,gold,(i%3-1)*.471,1.917+floor(i/3)*.182,.079,.304,.194,.817,4).scale.z=.379;
  motif(hall,0,4.548,-8.42,1.087);
  for(const s of [-1,1])badge.garland(hall,s*1.431,5.726,-8.382,2.32);
  swim=AmberBassin(T,B,hall,scene,room,collision,K,effects)
 }
 // Suspension à pampilles et lustres secondaires.
 for(let j=0;j<3;j++){
  const h=group(hall,j?(j===1?-5.48:5.48):0,j?5.628:5.063,j?-4.032:1.074),r=j?.849:1.671;
  cyl(h,brass,0,.814,0,.053,1.688,1,8);ring(h,gold,0,0,0,r,.059).rotation.x=PI/2;
  for(let k=0;k<8;k++){
   const x=r*sin(k*PI/4),z=r*cos(k*PI/4);
   beam(h,brass,[0,.615,0],[x,0,z],.05);
   cyl(h,brass,x,.114,z,.156,.23,.575,8);
   ball(h,0xffec9e,x,.314,z,.086,.173,.086,false);ball(h,gold,x,-.15,z,.067,.135,.071)
  }
  cyl(h,brass,0,.007,0,.511,.164,.66,10);
  ball(h,0xffeb9a,0,-.142,0,.427,.199,.427,false);
  patina(h,0,.101,.117,3.73,2.413,0xffb747,.338,true,true)
 }
 bake(hall);
 let stamp=-1,ding=-4,liveQuote=-1;
 function update(t,p){
  for(const {pad,seat} of pads)pad.position.y=.781-(p.chair===seat?.054*p.rest:0);
  if(bell){
   const age=t-ding;
   bell.rotation.z=.556*sin(age*15)*Math.exp(-2.39*age);
   clapper.rotation.z=-.893*sin(age*16.5)*Math.exp(-2.51*age);
   shower.wave(age)
  }
  if(floor(t*12)===stamp)return;
  stamp=floor(t*12);
  for(const f of effects)f(t);
  const quote=accounts.tick();
  for(const post of posts){
   const {i,screen,base,blank,live,rotors,models}=post;
   const pc=stock?null:accounts.data.pcs[i],c=screen.map.image.getContext('2d');
   if(stock){
    if(quote===liveQuote)continue;
    screens.graph(c,i,{span:1});screen.map.needsUpdate=true;continue;
   }
   live.visible=pc.owned;blank.visible=!pc.owned;base.visible=pc.item!==null;
   if(post.last!==pc.item){
    base.clear();post.last=pc.item;
    if(base.visible){
     if(!models.has(pc.item)){
      const toy=toys.model(AmberJeux.item(pc.item));toy.scale.setScalar(.534);
      toy.position.y=-new T.Box3().setFromObject(toy).min.y;models.set(pc.item,toy)
     }
     base.add(models.get(pc.item))
    }
   }
   base.rotation.y=.973*t;base.position.y=1.437+.054*sin(t*2.7+i);
   const q=accounts.reserve(i);
   for(const a of rotors)a.rotation.z=t*(pc.item===null?1.87:6.14);
   // Les postes inactifs n'ont besoin d'un nouvel envoi de texture
   // qu'après une transaction ou au changement d'état de la réserve.
   const still=!pc.owned?'locked':q.full?'full'+q.amount:pc.item===null?'empty'+q.amount:'';
   if(still&&post.still===still)continue;
   post.still=still;
   if(pc.owned&&q.full){
    c.fillStyle='#231638';c.fillRect(0,0,256,140);
    for(let k=0;k<12;k++){
     const x=17+(k*41)%220,y=9+(k*19)%45;
     c.fillStyle=k%2?'#875984':'#dd8648';c.fillRect(x-3,y,8,2);c.fillRect(x,y-3,2,8)
    }
    for(let s=-1;s<=1;s++)for(let j=0;j<[3,5,2][s+1];j++){
     const x=128+s*35,y=55-j*9;
     c.fillStyle='#9f3c34';c.fillRect(x-14,y-4,28,8);
     c.fillStyle='#ffae35';c.fillRect(x-14,y-5,28,6);
     c.fillStyle='#ffef94';c.fillRect(x-11,y-6,22,3);c.fillRect(x-9,y-4,4,5)
    }
    screens.text(c,'Réserve pleine',128,82,32,'#ffec91','center');
    screens.text(c,'À encaisser',128,104,19,'#fff3db','center')
   }else if(pc.owned&&pc.item!==null){
    // Laisser le bas de l'écran à la réserve sans masquer la piste ni la bille.
    if(pc.program<2){
     c.fillStyle=pc.program?'#0e1030':'#2a1b40';c.fillRect(0,0,256,140);
     c.save();c.translate(25,0);c.scale(.804,.804)
    }
    screens.run(c,pc.program,t,AmberJeux.item(pc.item).color);
    if(pc.program<2)c.restore();
   }else{
    c.fillStyle=pc.owned?'#13428c':'#111d36';c.fillRect(0,0,256,140);
    screens.text(c,pc.owned?'Bureau':'Verrouillé',128,46,32,pc.owned?'#ffffff':'#ffce87','center');
    screens.text(c,pc.owned?'Déposer un objet':accounts.prices[i]+' pièces',128,79,22,'#bbd4ff','center')
   }
   c.fillStyle='#0a1634dc';c.fillRect(0,113,256,27);
   screens.text(c,pc.owned?(q.amount+' pièces'):'Chez Alexandre',128,128,22,'#ffec92','center');screen.map.needsUpdate=true
  }
  liveQuote=quote
 }
 return {spots,update,swim,ring:t=>ding=t};
}

function AmberBassin(T,B,hall,scene,room,collision,K,effects){
 const {group,cyl,box,ball,ring,beam,paint,panel,bake}=B;
 const {PI,sin,cos,min,max,hypot}=Math;
 const x=6.779,z=1.871,w=3.447,d=7.266,y=.686;
 const cream=0xffecc9,gold=0xf8b853,edge=0x2d8192;
 const g=group(hall,x,0,z);
 // Le volume du personnage a un rayon de 33 cm. Sur le bord étroit
 // du bassin, on prend l'appui entre les pieds pour éviter de flotter.
 const ledge=(u,v)=>max(Math.abs(u-x)-w/2,Math.abs(v-z)-d/2);
 const floor=room.floor,travel=room.cameraDistance;
 room.floor=(u,v,top=1e5,r)=>{
  const support=floor(u,v,top,r),edge=ledge(u,v);
  const lip=Math.abs(v-z)-d/2>Math.abs(u-x)-w/2?.22:.15;
  if(edge>lip+.33||edge<-.5)return support;
  const h=edge<-.304||edge>lip+.159?.247:edge<-.117||edge>lip?.484:.714;
  support.h=max(support.h,h<=top?h:top>=.484?.484:top>=.247?.247:0);
  return support
 };
 room.cameraDistance=(u,h,v,dx,dy,dz,len)=>{
  const dist=travel(u,h,v,dx,dy,dz,len);
  if(dy>=-.001)return dist;
  const hit=(y+.194-h)/dy;
  return hit>0&&hit<dist&&ledge(u+dx*hit,v+dz*hit)<.41?max(.25,hit):dist
 };
 for(const s of [-1,1]){
  box(g,cream,1.854*s,.159,0,.369,.315,7.833);
  box(g,gold,1.855*s,.316,0,.357,.058,7.839);
  box(g,edge,1.753*s,.478,0,.129,.312,7.831);
  box(g,cream,1.775*s,.652,0,.207,.123,7.836);
  collision(x+1.814*s,z,.466,7.79,.245);
  box(g,cream,0,.314,3.789*s,3.663,.64,.313);
  box(g,gold,0,.577,3.79*s,3.698,.069,.334);
  box(g,cream,0,.671,3.797*s,3.764,.122,.347);
  collision(x,z+3.817*s,3.677,.4,.245);
  for(let j=0;j<20;j++)box(g,j%2?edge:0x2599a6,1.864*s,.483,-3.645+.38*j,.074,.243,.352);
  if(s<0)for(let j=0;j<2;j++){
   const off=-2.793+j*.646;
   cyl(g,gold,-1.623,.959,off,.042,.753,1,7);
   beam(g,gold,[-1.929,1.013,off],[-1.623,1.327,off],.071);
   cyl(g,gold,-1.93,.693,off,.042,.702,1,7);
  }
  box(g,cream,-1.944,.668+s*.182,-2.472,.082,.073,.656)
 }
 // Escalier dans l’axe des pieds, marches dépassant la face côté salon.
 for(let k=0;k<2;k++){
  box(g,cream,0,.104+k*.114,4.322-.239*k,1.877,.187,.33);
  collision(x,z+4.322-.239*k,1.888,.34,.14+k*.086)
 }
 const water=AmberEau(T,scene,x,y,z,w,d);
 // Mosaïque de marbre et deux poissons en laiton émaillé.
 const wall=group(hall,8.739,0,0);wall.rotation.y=-PI/2;
 const blue=0x143965;
 box(wall,blue,0,2.053,0,4.301,2.598,.157);
 for(const s of [-1,1]){
  box(wall,gold,2.154*s,2.089,.091,.084,2.681,.085);
  box(wall,gold,0,2.053+1.333*s,.091,4.385,.081,.093)
 }
 collision(8.601,0,.68,4.259,3.443);
 const mosaic=paint(156,94,c=>{
  for(let j=0;j<24;j++)for(let i=0;i<39;i++){
   const k=Math.round(j+2*sin(.51*i)+cos(i*.9+j*.217));
   c.fillStyle=j===1||j===22||i===1||i===37?'#ebaf5a':['#205476','#166076','#237b91','#3d9d9f','#70bbba','#317e8f','#136979'][((k+15)%7)];
   c.fillRect(i*4,j*4,4,4);c.fillStyle='#09446660';c.fillRect(i*4,j*4,4,1);c.fillRect(i*4,j*4,1,4)
  }
 });
 panel(wall,mosaic,0,2.053,.085,4.232,2.556);
 const brass=0xb96b32;
 const jets=group(scene),drops=[];
 for(const side of [-1,1]){
  const h=group(wall,side*1.12,2.145,.106);
  box(h,blue,0,0,.014,1.321,1.321,.109,PI/4);
  ring(h,gold,0,0,.113,.624,.049);
  ball(h,brass,0,.06,.12,.366,.46,.206);
  ball(h,gold,0,.027,.207,.307,.385,.235);
  for(const s of [-1,1]){
   ball(h,gold,s*.327,-.015,.186,.121,.24,.086).rotation.z=-.771*s;
   ball(h,cream,s*.182,.094,.395,.078,.103,.071);
   ball(h,blue,s*.185,.098,.456,.044,.061,.041);
   box(h,brass,s*.153,.224,.391,.196,.041,.094,-s*.316);
   ball(h,gold,s*.087,.429,.229,.093,.162,.072).rotation.z=-.542*s
  }
  ball(h,blue,0,-.153,.409,.132,.136,.047);
  ring(h,brass,0,-.154,.44,.126,.055);
  const pos=a=>[8.193-.294*a,1.995+.193*a-1.501*a*a,1.12*side];
  for(let k=0;k<8;k++){
   const start=pos(k/8),end=pos((k+1)/8);
   beam(jets,k%2?0x66daf6:0x74e9ee,start,end,.072+k*.004)
  }
  for(let j=0;j<9;j++)drops.push({side,j,pos,dot:ball(scene,j%3?0xd4ffff:0x61dbe6,0,0,0,.041,.049,.043,false)})
 }
 bake(jets);
 effects.push(t=>{
  for(const {side,j,pos,dot} of drops){
   if(j<4){
    const a=(j/4+t*2.5)%1,[u,v,k]=pos(a);
    dot.position.set(u-.045,v,k+.036*cos(j+t*5));dot.scale.set(.026,.069+.057*a,.035)
   }else{
    const a=(j*.2+t*2.18)%1,r=.107+.184*a;
    dot.position.set(7.905+r*cos(5.77*j),y+.041+.178*sin(a*PI),1.12*side+r*sin(8.99*j));dot.scale.setScalar(.038*(1-.79*a))
   }
  }
 });
 const duck=group(scene,x+.872,y,z-1);
 ball(duck,0xffcb38,0,.107,0,.204,.156,.284);
 ball(duck,0xffdb4a,0,.279,.147,.162,.169,.17);
 box(duck,0xff7742,0,.247,.322,.159,.059,.139);
 for(const s of [-1,1]){ball(duck,0x331e3b,s*.102,.295,.266,.024);ball(duck,0xffaa26,s*.143,.12,-.034,.105,.093,.132)}
 bake(duck);
 const steam=Array.from({length:15},()=>ball(scene,0xc0edef,0,0,0,.031,.038,.038,false));
 let steerX=0,steerZ=0,lastQuack=-12;
 function waddle(p,t,dt,inside,audio){
  const u=duck.position.x-p.x,v=duck.position.z-p.z,dist=hypot(u,v);
  if(inside&&dist<1.46){
   const f=(1.46-dist)/max(.15,dist);
   steerX+=dt*6.83*f*u;steerZ+=dt*6.83*f*v;
   // Au bord il ne peut pas reculer. Il contourne alors la bouée.
   if(Math.abs(duck.position.x-x)>1.24)steerZ+=dt*(v>0?1:-1)*3.78;
   if(Math.abs(duck.position.z-z)>3.14)steerX+=dt*(u>0?1:-1)*3.78;
   if(dist<1.025&&t-lastQuack>5.3){audio.fx('duck');lastQuack=t}
  }
  const pos=duck.position;
  steerX+=(x+.61+.421*sin(.8*t)-pos.x)*dt*.7;
  steerZ+=(z+.9*cos(.62*t)-pos.z)*dt*.7;
  const slow=Math.exp(-1.82*dt);
  steerX*=slow;steerZ*=slow;
  pos.set(x+max(-1.385,min(1.385,pos.x-x+steerX*dt)),y+.023*sin(t*4.11),z+max(-3.248,min(3.248,pos.z-z+steerZ*dt)));
  const look=dist<2.1&&inside?Math.atan2(-u,-v):-1.6+.619*sin(.87*t);
  duck.rotation.y+=SnowMotion.angle(look-duck.rotation.y)*(1-Math.exp(-4.3*dt));
  duck.rotation.x=.114*sin(t*3)+.22*sin(29*(t-lastQuack))*max(0,1-(t-lastQuack)*2);
  const dx=pos.x-dropX,dz=pos.z-dropZ,distWave=hypot(dx,dz);
  const wake=(t-splash-distWave*.16)*7;
  const bob=wake>0&&wake<PI*2?sin(wake)*(1-wake/(2*PI))*impact/(1+distWave*.3):0;
  pos.y+=.36*bob;
  duck.rotation.z=.128*sin(3.43*t)+.47*bob;
  duck.rotation.x-=.35*bob
 }
 effects.push(t=>{
  steam.forEach((v,i)=>{
   const a=(i*.33317+t*.47)%1;v.position.set(x+1.52*sin(17.37*i)+.122*a,y+.035+.621*a,z+3.35*cos(i*4.633));v.scale.setScalar(.04*sin(PI*a))
  })
 });
 const float=group(scene);ring(float,0xfe4463,0,0,0,.576,.227).rotation.x=PI/2;
 for(let j=0;j<4;j++)ball(float,cream,.583*sin(j*PI/2),0,.583*cos(j*PI/2),.201,.131,.142).rotation.y=j*PI/2;
 bake(float);float.visible=false;
 const splashes=Array.from({length:12},()=>ball(scene,0xaeffff,0,0,0,.052,.059,.043,false));
 splashes.forEach(v=>v.visible=false);
 const inPool=p=>ledge(p.x,p.z)<-.213&&p.y<.509;
 let swim=0,wet=false,at=-10,originX=0,originZ=0;
 let splash=-10,impact=0,fallSpeed=0,dropX=0,dropZ=0;
 const vec=new T.Vector3();
 function before(p,input){
  if(inPool(p)){input.slow=true;input.low=input.dash=input.down=false;p.idle=0}
 }
 function pose(p,t,dt,avatar,audio,fp,hands,stat){
  const inside=inPool(p);
  if(inside&&!wet){
   stat.count('swims');audio.fx('gardenWater');
   impact=min(1,max(.16,fallSpeed/13));
   splash=t;dropX=p.x;dropZ=p.z
  }
  if(!inside)fallSpeed=max(0,-p.vy||0);
  if(inside!==wet||inside&&p.speed>1&&t-at>.577){
   if(wet)audio.fx('poolStroke',inside?Math.sin(4.52*t):0);
   at=t;originX=p.x;originZ=p.z;
  }
  wet=inside;swim=SnowMotion.damp(swim,inside?1:0,inside?11:19,dt);
  const a=(t-at)*1.956;
  for(let i=0;i<splashes.length;i++){
   const s=splashes[i];s.visible=a<1;
   if(s.visible){
    const splashScale=at===splash?1+impact:1;
    const l=.283+.399*a*splashScale;
    const px=originX+l*sin(37*i),pz=originZ+l*cos(37*i);
    s.position.set(px,y+.433*splashScale*(1+.37*cos(i))*sin(a*PI),pz);
    s.visible=ledge(px,pz)<.136;
    s.scale.setScalar(.064*(1-a)*Math.sqrt(splashScale));
   }
  }
  waddle(p,t,dt,inside,audio);
  water.frame(t,p,swim,duck.position);
  float.visible=swim>.07&&!fp&&avatar.root.visible;
  if(swim<=.01)return;
  float.position.set(p.x,y+.066+.031*sin(t*4),p.z);float.rotation.z=.041*cos(4.723*t);
  float.scale.setScalar(swim);avatar.root.position.y-=swim*(.175+.043*sin(t*4.01)+p.y);
  avatar.soles.forEach(h=>h.visible=false);
  if(!hands&&!p.punch&&!p.attackHold)avatar.hands.forEach((m,i)=>{
   const u=t*4.52+PI*i;
   m.position.lerp(vec.set((i?1:-1)*(.584+.077*cos(u)),.184+.092*sin(u),.177+.204*cos(u)),swim)
  })
 }
 // Remonter la caméra avant de toucher l'eau, sans avancer dans la tête.
 function angle(p,a,h,r){
  if(r<.61||a>=0)return a;
  const edge=ledge(p.x,p.z),weight=min(1,max(0,1.26-edge));
  const limit=-Math.asin(min(.999,max(0,(h-y-.241)/r)));
  return a+weight*max(0,limit-a)
 }
 return {pose,before,inPool,angle,reset(){water.reset();wet=false;swim=0;at=splash=-10;fallSpeed=impact=0}};
}
