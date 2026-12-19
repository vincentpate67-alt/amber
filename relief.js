'use strict';
// Ombres de contact et halos texturés. Pas de nouvelle lumière dynamique par ampoule.
function AmberPatine(T,B){
 const {panel,paint}=B,cache=new Map();
 function pool(parent,x,y,z,w,h,color,alpha,shine=false,vertical=false){
  const key=color+'/'+alpha+'/'+shine;
  if(!cache.has(key)){
   const m=paint(64,64,c=>{
    const radial=c.createRadialGradient(32,32,1,32,32,32);
    radial.addColorStop(0,'#ffffff');radial.addColorStop(.42,shine?'#ffffff64':'#ffffffae');radial.addColorStop(1,'#ffffff00');
    c.fillStyle=radial;c.fillRect(0,0,64,64)
   });
   m.transparent=true;m.depthWrite=false;m.alphaTest=0;m.color.setHex(color);
   m.opacity=alpha;if(shine)m.blending=T.AdditiveBlending;cache.set(key,m)
  }
  const v=panel(parent,cache.get(key),x,y,z,w,h);if(!vertical)v.rotation.x=-Math.PI/2;return v
 }
 return pool
}
function AmberMarquise(T,B,g,badge){
 const {group,box,ball,cyl,beam,panel,paint,star}=B,{sin,cos,PI}=Math;
 const pool=AmberPatine(T,B);
 const brown=0x5a2739,cedar=0x993c36,cedar2=0xb8573c,red=0xa21c40,velvet=0x791b36,gold=0xf5ab46,
  milk=0xfff0cc,metal=0xa9522b,dusk=0x4c2638,white=0xffedff;
 const lampGlows=[];
 const glass=paint(64,72,c=>{
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const bars=['#bd4f37','#db622e','#f38537','#ff9d3e','#ffad45','#ffc65d','#ffd978','#ffd482','#ffc069'];
  bars.forEach((v,i)=>r(0,i*8,64,8,v));
  for(let i=0;i<5;i++){
   const h=7+(i*17)%10;
   r(2+i*13,72-h,11,h,'#dc7946');r(6+i*13,72-h-3,3,7,'#dc7946')
  }
  for(const [x,y] of [[11,16],[49,22]]){
   r(x,0,1,y,'#b85736');r(x-4,y,9,7,'#ffec93');r(x-2,y-2,5,11,'#ffed97');
   r(x-1,y+1,3,5,'#fffac4')
  }
  for(let j=0;j<20;j++){r(7+j,49-j,4,1,'#fff6b04d');r(15+j,49-j,1,1,'#fff6b046')}
 });
 function lantern(x,y,z){
  const h=group(g,x,y,z);
  cyl(h,dusk,0,.33,0,.041,.33,1,6);
  cyl(h,metal,0,.269,0,.252,.146,.442,6);
  cyl(h,gold,0,.19,0,.263,.052,1,6);
  cyl(h,0xffdd85,0,0,0,.166,.386,1.21,6,false);
  for(let i=0;i<6;i++)box(h,brown,.183*sin(PI*i/3),0,.183*cos(PI*i/3),.019,.411,.022);
  cyl(h,metal,0,-.23,0,.126,.11,1.69,6);
  ball(h,gold,0,-.315,0,.061,.099,.063);
  lampGlows.push(pool(g,x,y,z+.245,1.364,1.34,0xff9b2c,.45,true,true))
 }
 // Contreventements et bandeaux, avec une ombre sous la neige en débord.
 for(const s of [-1,1]){
  const x=s*4.68;
  beam(g,cedar,[s*3.189,4.914,4.086],[0,7.636,4.086],.171,.271);
  beam(g,metal,[s*3.181,4.772,4.097],[0,7.473,4.097],.075,.114);
  beam(g,brown,[s*2.57,4.825,3.985],[s*1.745,5.854,3.985],.124,.126);
  box(g,cedar,s*1.721,5.391,3.98,.129,1.379,.14);
  for(let i=0;i<4;i++){
   box(g,cedar2,s*(1.027+i*.308),5.226+.135*(3-i),3.765,.071,.7-i*.094,.114)
  }
  for(let i=0;i<11;i++){
   const u=i*.268+.397,y=7.971-u*.884;
   ball(g,i%2?white:0xf7efff,s*u,y,4.279,.316,.172+i%4*.038,.147);
   if(i%3===0)cyl(g,0xbadcf7,s*u,y-.183,4.298,.012,.536,.071/.012,5)
  }
  for(let i=0;i<5;i++){
   const u=3.48+i*.713;
   ball(g,white,s*u,4.35+(6.5-u)*.306,3.792,.469,.173,.298)
  }
  // Les côtés se voient en venant de la boutique et des terrains.
  const side=group(g,6.42*s,0,0);side.rotation.y=s*PI/2;
  for(let j=0;j<9;j++){
   const k=(j-4)*.722;
   box(side,j%2?0x846372:0x735365,k,.309,0,.689,.63,.183);
   ball(side,white,k,.072,.126,.59,.195+.045*(j%3),.433)
  }
  for(const [color,y,h,w] of [[brown,.766,.224,.266],[metal,.89,.053,.29],[brown,3.636,.191,.313],[cedar,3.766,.132,.376],[gold,3.732,.037,.394]]){
   box(side,color,0,y,.031,6.953,h,w)
  }
  for(const v of [-1,1]){
   box(side,brown,v*3.188,1.751,0,.234,4.542,.281);
   beam(side,cedar,[v*2.761,3.692,.121],[v*3.228,2.978,.121],.164);
  }
  for(let j=-1;j<2;j++){
   const u=1.96*j;
   panel(side,glass,u,2.158,.085,1.258,1.79);
   box(side,cedar,u,1.073,.081,1.689,.141,.32);
   box(side,white,u,1.19,.094,1.687,.111,.39);
   box(side,brown,u,3.246,.069,1.667,.131,.275);
   for(let v of [-1,1]){
    box(side,cedar,u+.807*v,2.185,.061,.123,2.116,.143);
    box(side,velvet,u+.538*v,2.487,.11,.182,1.169,.067,-.104*v);
    box(side,gold,u+.581*v,1.938,.125,.213,.069,.083);
    beam(side,brown,[u+.427*v,3.694,.113],[u+.816*v,3.221,.133],.107);
   }
   for(let v of [-1,0,1]){
    const x=u+v*.591,y=3.485+v*v*.127;
    ball(side,v?0xffdb73:0xff7081,x,y,.245,.069,.095,.073,false)
   }
  }
  for(let j=0;j<7;j++){
   const k=j-3;
   ball(side,white,k,4.243,.212,.611,.183+.053*(j%3),.294);
   if(j%2)cyl(side,0xc0e2ff,k,4.008,.29,.015,.424,.075/.015,5)
  }
  // Petits volets en volume, velours plissé et reflets du lustre.
  panel(g,glass,x,2.218,3.589,2.24,2.609);
  for(let j=0;j<3;j++){
   box(g,cedar,x,1.572+j*.685,3.631,2.29,.033,.077);
  }
  for(const b of [-1,1]){
   const u=x+b*1.264;
   box(g,brown,u,2.16,3.585,.182,2.916,.302);
   box(g,cedar2,u-.027,2.163,3.751,.071,2.64,.055);
   for(let j=0;j<3;j++){
    box(g,[0x71162f,0xdd4451,0x851330][j],x+b*(.723+.148*j),2.734,3.791,.08,1.684,.084,b*-.177);
    box(g,[velvet,0xef544a,red][j],x+b*(.743+.15*j),1.389,3.799,.093,.956,.071,b*.13)
   }
   box(g,gold,x+b*.942,1.926,3.851,.523,.115,.118);
   ball(g,gold,x+b*.818,1.851,3.912,.073,.131,.08);
   beam(g,brown,[x+b*.739,3.666,3.788],[x+b*1.127,3.348,3.788],.153,.213)
  }
  box(g,cedar,x,.64,3.754,2.877,.187,.435);
  for(let j=0;j<6;j++){
   const v=x-.953+.391*j;
   box(g,[0x926074,0x825568,0x70435a][j%3],v,.107,3.412,.382,.626,.208);
   ball(g,0xfff1ff,v,.873,3.763,.331,.077+.05*(j%3),.203);
   if(j%2)ball(g,white,v,.163,3.703,.572,.251,.481)
  }
  pool(g,x,2.23,3.965,3.787,3.681,0xff9035,.198,true,true);
  // Tableautin sculpté sous chaque fenêtre.
  for(let j of [-1,1]){
   box(g,metal,x+.967*j,.656,3.764,.089,.242,.512);
   box(g,gold,x+.967*j,.671,3.997,.065,.161,.064)
  }
  box(g,brown,2.397*s,1.892,4.422,.476,2.976,.449);
  box(g,cedar,2.397*s,1.926,4.681,.284,2.653,.107);
  for(let k=0;k<2;k++){
   const y=.819+2.291*k;
   box(g,metal,s*2.397,y,4.45,.598,.286,.647);
   box(g,gold,s*2.397,y+.057,4.45,.637,.067,.673);
   box(g,brown,s*2.397,y-.11,4.45,.656,.077,.69)
  }
  for(let j=0;j<3;j++)box(g,0xc96a48,s*(2.312+.084*j),1.921,4.742,.028,1.88+j*.071,.036);
  beam(g,cedar,[s*2.364,2.704,4.356],[s*1.566,3.563,4.356],.193,.236);
  lantern(s*1.56,2.963,4.684);
  // Cadre mouluré du chapiteau et cabochons en laiton.
  for(let i=0;i<4;i++){
   const h=1.365-i*.181;
   box(g,metal,s*(2.982+.096*i),4.151,4.871,.173,h,.558);
   box(g,i===3?gold:red,s*(2.946+.093*i),4.151,5.128,.104,h-.098,.071);
   ball(g,white,s*(2.992+.078*i),4.844-.06*i,4.938,.196,.134,.33)
  }
  for(let j=-1;j<=1;j++)ball(g,0xffe890,s*3.032,4.146+.261*j,5.207,.065,.067,.054,false);
  const doorGlass=group(g,s*.66,2.373,4.046);
  panel(doorGlass,glass,0,0,0,1.057,1.47);
  for(let dy of [-.333,.231])box(doorGlass,brown,0,dy,.043,1.086,.066,.054);
  box(doorGlass,cedar,0,0,.051,.056,1.481,.05);
  for(let j of [1.035,2.857]){
   box(g,metal,1.236*s,j,4.074,.243,.115,.07);
   ball(g,gold,s*1.286,j,4.114,.035)
  }
  box(g,brown,s*1.388,1.946,4.027,.149,2.916,.196);
  box(g,gold,s*1.308,1.954,4.106,.033,2.839,.044);
  box(g,0xaf4739,s*.652,1.002,4.098,.784,.57,.047);
  star(g,s*.652,1.01,4.154,.158);
  for(let k=0;k<2;k++)ball(g,metal,s*.149,1.434+k*.409,4.124,.076);
  for(let j=0;j<3;j++){
   const z=4.486+.79*j,y=.144*(3-j);
   box(g,0x711634,s*1.197,y+.033,z,.202,.024,j?.865:1.55);
   for(let k=0;k<5;k++)box(g,0xffc460,s*1.182,y+.049,z-.26+.129*k,.062,.015,.063).rotation.y=PI/4;
   box(g,0xb49193,s*(2.28+.173*j),y-.04,z+.502,1.511,.079,.114);
  }
  // Neige entassée au pied du chalet et houx sous chaque fenêtre.
  for(let j=0;j<9;j++){
   const u=s*(3.25+j*.396);
   ball(g,j%2?0x1b5b40:0x2a7556,u,.978+.042*cos(j*2.6),3.875,.291,.137,.172);
   if(j%2)ball(g,red,u,.997,4.047,.082);
   ball(g,white,u,.014,4.013,.48,.126+.196*sin(j*.7)**2,.437)
  }
 }
 for(let s of [-1,1]){
  box(g,metal,0,4.141+.506*s,5.087,5.939,.091,.063);
  box(g,0xffca62,0,4.141+.477*s,5.119,5.884,.046,.048)
 }
 for(let j=0;j<5;j++)box(g,j%2?cedar:brown,-4.88,6.826+j*.213,-1.7,.974,.203,1.055);
 box(g,white,-4.88,7.798,-1.7,1.174,.231,1.244);
 for(let j=0;j<4;j++)ball(g,white,-5.284+j*.278,7.921,-1.41,.278,.119,.31);
 const back=group(g,0,0,-3.39);back.rotation.y=PI;
 for(let j=-3;j<=3;j++){
  const h=4.092-.259*Math.abs(j);
  box(back,brown,j*2.015,h*.5-.125,.041,.19,h+.363,.156);
  if(j<3)beam(back,cedar,[(j+.056)*2.015,.72,.036],[(j+.913)*2.015,3.395,.036],.144)
 }
 for(let y of [.633,3.476])box(back,brown,0,y,0,12.76,.212,.211);
 const strip=pool(g,0,4.161,5.206,8.94,1.46,0xff9635,.156,true,true);
 return t=>{
  strip.material.opacity=.139+.021*sin(t*3);
  for(const m of lampGlows)m.material.opacity=.453+.029*sin(4*t)+.014*cos(13.13*t)
 };

}

function AmberLambris(T,B,hall,badge){
 const {group,cyl,box,ball,star,ring,beam,paint,panel}=B,{cos,sin,PI,floor}=Math;
 const pool=AmberPatine(T,B),berry=0xa82643,red=0xe24548,brass=0xc47830,wood=0x5a2936,oak=0x904039,gold=0xfebb50,honey=0xffe185,ink=0x371b2e,ivory=0xffead1;
 let seed=127;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 // Le bois est dessiné par planche. Les nœuds, le fil et les rainures restent
 // nets à l’échelle de la caméra en vue subjective.
 const parquet=paint(768,768,c=>{
  for(let i=0;i<48;i++){
   const y=i*16;
   for(let j=-1;j<5;j++){
    const x=(i*89)%192+j*192;
    c.fillStyle=['#a45a39','#b9673d','#ab5a39','#c37543','#b86037'][floor(rand()*5)];
    c.fillRect(x,y,192,16);
    c.fillStyle='#55253492';c.fillRect(x,y,192,1);c.fillRect(x,y,1,16);
    c.fillStyle='#ffc37072';c.fillRect(x+1,y+1,191,1);
    for(let k=0;k<16;k++){
     c.fillStyle=rand()<.4?'#64243335':'#ffc17431';
     c.fillRect(x+floor(rand()*158),y+2+floor(rand()*14),3+floor(rand()*31),1);
    }
    if(rand()<.43){
     const u=x+floor(rand()*128)+28,v=y+6+floor(rand()*6);
     c.fillStyle='#69313566';c.fillRect(u-6,v,13,1);c.fillRect(u-2,v-1,5,3);
     c.fillStyle='#ffd38b48';c.fillRect(u-8,v+2,18,1);
    }
   }
  }
  for(const [x,y,r] of [[384,289,360],[121,518,210],[650,515,206],[384,43,229]]){
   const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'#ffb64666');f.addColorStop(1,'#ff9b4200');c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r)
  }
  const shade=c.createRadialGradient(384,384,176,384,384,472);shade.addColorStop(0,'#36122f00');shade.addColorStop(1,'#21152b9e');
  c.fillStyle=shade;c.fillRect(0,0,768,768)
 });
 panel(hall,parquet,0,.009,1.25,20,20.54).rotation.x=-PI/2;
 // Tapis brodé. Les losanges métalliques sont posés en relief sur le tissu.
 const runner=paint(154,670,c=>{
  for(let j=0;j<670;j+=2){
   for(let i=0;i<154;i+=2){
    c.fillStyle=['#9c223d','#a7213e','#99233d','#9c253c','#a12439'][floor(5*rand())];
    c.fillRect(i,j,2,2);
   }
   for(let s of [0,1]){
    const x=s?136:0;
    c.fillStyle='#671536';c.fillRect(x,j,18,2);c.fillStyle='#de6741';
    c.fillRect(x+3,j,1,2);c.fillRect(x+15,j,1,2);
    c.fillStyle='#ffcf77';const u=Math.abs(j%20-10)/2;
    c.fillRect(x+4+u,j,2,2);c.fillRect(x+14-u,j,2,2)
   }
  }
  const f=c.createLinearGradient(0,0,154,0);
  f.addColorStop(0,'#58133655');f.addColorStop(.5,'#ff702315');f.addColorStop(1,'#58133655');
  c.fillStyle=f;c.fillRect(0,0,154,670)
 });
 panel(hall,runner,0,.036,2.1,4.36,18.5).rotation.x=-PI/2;
 for(let j=-4;j<=5;j++){
  const z=j*1.72+.65;
  for(let s of [-1,1]){
   const g=group(hall,s*1.105,.056,z);g.rotation.x=-PI/2;
   star(g,0,0,0,.156,0xea7751);
   for(let k=0;k<3;k++)box(g,0xed834c,0,.38+k*.198,0,.094,.094,.019,PI/4)
  }
 }
 for(const s of [-1,1]){
  pool(hall,s*4.1,.017,-1.784,7.004,4.794,0x331128,.85);
  pool(hall,s*4.1,.018,-1.84,5.51,3.54,0x270f25,.798);
  pool(hall,s*5.7,.018,3.312,s<0?5.4:6.4,3.671,0x2c1127,.782);
  pool(hall,s*8.789,.018,-5.684,3.386,5.616,0x351026,.623);
  for(let l of [-1,1])pool(hall,s*4.1+l*1.452,.021,.263,1.26,.989,0x2a1325,.716);
  for(let i=-1;i<2;i++)pool(hall,s*8.534,.023,i*7.144+1.3,3.9,5.1,0xcca3ff,.127,true);
 }
 pool(hall,0,.091,-6.838,7.47,3.912,0x401224,.78);
 pool(hall,0,.088,-.907,10.578,8.925,0xfe9e4b,.118,true);
 // Ébénisterie des tables, caissons, protège-pieds et quincaillerie.
 for(let s of [-1,1]){
  const x=s*4.1,z=-1.85;
  if(s<0){
   for(let i=0;i<24;i++){
    const a=PI*i/12;
    const h=group(hall,x+2.031*sin(a),.59,z+1.22*cos(a));h.rotation.y=Math.atan2(sin(a)*.609,cos(a));
    box(hall,brass,x+2.03*sin(a),.59,z+1.207*cos(a),.049,.77,.049);
    box(h,oak,0,0,.016,.093,.814,.08);
    for(let v of [-1,1])ball(h,gold,0,v*.311,.066,.032)
   }
   for(const [y,r,d,c] of [[.189,2.13,1.3,wood],[.235,2.09,1.28,brass],[.918,2.214,1.378,brass],[.966,2.317,1.42,berry],[1.046,2.462,1.565,wood],[1.215,2.469,1.53,oak]]){
    cyl(hall,c,x,y,z,r,.064,1,40).scale.z=d
   }
   for(let j=0;j<24;j++)ball(hall,gold,x+2.395*sin(j*PI/12),1.248,z+1.478*cos(j*PI/12),.034,.015,.029);
  }else{
   for(let j=-2;j<3;j++){
    const k=x+j*.817;
    for(const v of [-1,1]){
     box(hall,brass,k+.397*v,.616,z+1.354,.047,.769,.079);
     box(hall,oak,k,.606+.35*v,z+1.38,.731,.051,.069);
     ball(hall,gold,k+.361*v,.872,z+1.398,.036)
    }
   }
   for(let v of [-1,1]){
    box(hall,wood,x+v*2.169,.59,z,.113,1.08,2.804);
    box(hall,berry,x+v*2.191,.59,z,.145,.693,2.292);
    box(hall,brass,x+v*2.269,.592,z,.043,.561,1.961);
    box(hall,wood,x+v*2.299,.592,z,.044,.51,1.909)
   }
   for(let j of [.151,.903])box(hall,wood,x,j,z,4.502,.126,2.778);
   box(hall,brass,x,.899,z,4.52,.045,2.797)
  }
  for(let dx of [-1.452,1.452]){
   const u=x+dx;
   cyl(hall,brass,u,.376,.258,.139,.423,.765,8);
   ring(hall,gold,u,.368,.258,.287,.084).rotation.x=PI/2;
   cyl(hall,wood,u,.09,.258,.298,.147,.453,12);
   cyl(hall,0xce4150,u,.903,.258,.368,.06,.923);
   for(let j=0;j<8;j++)ball(hall,honey,u+.395*sin(j*PI/4),.793,.258+.395*cos(j*PI/4),.029,.023,.029)
  }
 }
 // Niches, couronnes de Noël et panneaux du bar.
 // Côté vestibule, reprendre les appliques et le chambranle du porche.
 const exit=group(hall,0,0,11.55);exit.rotation.y=PI;
 box(exit,wood,0,3.211,.369,3.83,.237,.29);
 box(exit,brass,0,3.116,.533,3.874,.049,.048);
 box(exit,oak,0,3.407,.424,4,.138,.331);
 for(const s of [-1,1]){
  const frame=group(exit,1.599*s,0,.456);
  for(const [w,y,h,c] of [[.224,1.661,2.973,oak],[.373,.361,.691,wood],[.397,.675,.079,brass],[.351,2.952,.235,wood],[.361,3.042,.059,gold]]){
   box(frame,c,0,y,0,w,h,w*.66)
  }
  for(const edge of [-1,1])box(frame,brass,edge*.067,1.811,.077,.022,2.024,.021);
  box(exit,brass,.643*s,.539,.492,.621,.048,.036);
  box(exit,gold,.643*s,.539,.519,.176,.173,.035,PI/4);
  for(const y of [.975,2.502])box(exit,brass,1.295*s,y,.517,.246,.094,.069);
  const x=s*2.868;
  box(exit,wood,x,2.877,.187,.325,.538,.168,PI/4);
  beam(exit,brass,[x,2.833,.203],[x,3.185,.637],.086);
  cyl(exit,wood,x,3.143,.657,.249,.167,.432,8);
  cyl(exit,honey,x,2.848,.657,.16,.443,1.12,8,false);
  cyl(exit,brass,x,2.6,.657,.124,.141,1.78,8);
  ball(exit,gold,x,2.484,.657,.065);
  for(let i=0;i<6;i++)box(exit,wood,x+.173*sin(PI*i/3),2.855,.657+.176*cos(PI*i/3),.038,.48,.042);
  pool(exit,x,2.84,.85,2.521,2.662,0xff882f,.484,true,true);
  // Couronne en relief, avec brins de sapin et nœud de velours.
  const sprig=group(exit,x,1.814,.36);
  for(let i=0;i<14;i++){
   const a=i/7*PI,u=.492*sin(a),v=.492*cos(a);
   ball(sprig,i%2?0x1d6657:0x174844,u,v,0,.225,.174,.159).rotation.z=.62-a;
   if(i%2)ball(sprig,i%3?0xee354d:gold,u,v,.141,.059)
  }
  for(let j of [-1,1]){
   ball(sprig,berry,j*.147,-.387,.153,.174,.128,.09);
   box(sprig,red,.11*j,-.572,.151,.078,.304,.064,.412*j)
  }
  ball(sprig,red,0,-.394,.223,.09)
 }
 const backing=group(hall,0,3.186,-8.632);
 for(let i=-10;i<=10;i++)box(backing,i%2?oak:0x9c5145,i*.229,.123,0,.225,4.142,.092);
 for(let s of [-1,1]){
  box(backing,wood,s*2.424,.084,.085,.214,4.397,.192);
  box(backing,gold,s*2.41,.295,.176,.045,3.631,.044);
  box(backing,brass,s*3.144,2.08,.127,1.34,.097,.171);
  for(let r of [-1,1])box(backing,gold,s*3.144+.495*r,.713,.177,.042,2.64,.044);
  box(backing,gold,s*3.144,-.618,.155,1.119,.061,.095);
  pool(hall,2.202*s,3.631,-8.024,2.35,3.82,0xff872b,.351,true,true);
  box(hall,wood,2.247*s,3.66,-8.288,.097,.553,.299);
  cyl(hall,brass,2.247*s,3.656,-8.155,.256,.1,.76,8);
  cyl(hall,honey,2.247*s,3.918,-8.155,.152,.408,1.15,8,false);
  cyl(hall,wood,2.247*s,4.196,-8.155,.24,.185,.217,8);
  for(let i=0;i<6;i++)box(hall,wood,2.247*s+.161*sin(PI*i/3),3.939,-8.155+.161*cos(PI*i/3),.032,.5,.029)
 }
 badge.garland(hall,0,5.49,-8.04,7.44);
 box(hall,wood,0,.135,-6.843,5.229,.212,1.12);
 box(hall,gold,0,.188,-6.843,5.246,.039,1.13);
 box(hall,brass,0,.43,-5.95,5.235,.089,.092);
 for(let i=-2;i<3;i++){
  const x=i*.984;
  box(hall,wood,x,.43,-6.227,.061,.075,.567);
  box(hall,oak,x,.711,-6.281,.053,.678,.047,.01);
 }
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){
  const x=(i-4)*.442;
  cyl(hall,ivory,x,1.961+j*.673,-8.382,.151,.164,1,8);
  box(hall,(i+j)%2?berry:wood,x,1.964+j*.673,-8.232,.057,.057,.021,PI/4)
 }
 for(let j=0;j<3;j++){
  cyl(hall,ivory,.313+j*.685,1.411,-6.784,.277,.035,1,10);
  box(hall,red,.313+j*.685,1.554,-6.594,.106,.106,.03,PI/4)
 }
 for(const s of [-1,1])for(let i=-1;i<2;i++){
  const x=9.38*s,z=1.31+i*7.141;
  const h=group(hall,x,0,z);h.rotation.y=-s*PI/2;
  for(const q of [-1,1])for(let j=0;j<3;j++){
   box(h,j===1?red:0x711431,q*(1.145+j*.177),3.797,.085,.058,2.36,.097,-q*.143);
   box(h,j===1?red:0x711431,q*(1.285+j*.157),1.965,.083,.061,1.276,.091,q*.081);
  }
  for(let d of [-1,1])beam(h,wood,[d*1.693,4.314,.122],[d*.942,4.972,.122],.263,.188)
 }
 // Incrustations de la machine et du bureau. De petites diodes alternent.
 const slot=group(hall,-5.7,0,3.25);
 for(let s of [-1,1]){
  box(slot,brass,s*.866,.616,.739,.227,.768,.095);
  box(slot,wood,s*.863,.608,.795,.142,.685,.055);
  for(let j=0;j<4;j++)box(slot,ink,s*.862,.387+j*.142,.827,.112,.088,.032);
  box(slot,wood,s*1.213,1.489,.054,.084,2.643,1.168);
  box(slot,brass,s*1.258,1.613,.059,.035,1.978,1.037);
  box(slot,berry,s*1.283,1.616,.091,.032,1.834,.915);
  const h=group(slot,s*1.316,1.729,.065);h.rotation.y=s*PI/2;
  star(h,0,0,0,.338);
  if(s<0)box(slot,red,0,2.766,.737,2.185,.071,.149);
  for(let j=0;j<2;j++)box(slot,gold,s*1.106,1.274+1.4*j,.774,.253,.086,.206)
 }
 box(slot,wood,0,.102,.049,2.536,.186,1.42);
 box(slot,gold,0,.203,.049,2.537,.071,1.422);
 box(slot,ink,0,.711,.796,.824,.103,.086);
 // Grille de ventilation et trappe à pièces, face arrière.
 const back=group(slot,0,1.467,-.69);back.rotation.y=PI;
 box(back,berry,0,0,0,2.273,2.567,.106);
 box(back,wood,0,.199,.067,1.881,1.724,.061);
 box(back,brass,0,.201,.105,1.749,1.618,.051);
 box(back,berry,0,.201,.136,1.658,1.523,.026);
 for(let j=0;j<7;j++)box(back,ink,0,.224+.096*j,.157,1.278,.041,.046);
 {
  const knob=cyl(back,brass,.575,-.341,.197,.09,.093,1,8);knob.rotation.x=PI/2;
  box(back,ink,.575,-.339,.253,.022,.079,.011);
  for(let s of [-1,1])box(back,brass,-.734,.173+.573*s,.172,.181,.179,.093)
 }
 const desk=group(hall,5.7,0,3.25);
 // Logo émaillé au dos du portable, charnières et verrous de la petite malle.
 const lid=group(desk,0,1.897,-.271);lid.rotation.y=PI;
 box(lid,0x714459,0,0,0,1.773,1.086,.034);
 box(lid,0x382037,0,.009,.021,1.706,1.019,.02);
 ring(lid,brass,0,0,.061,.236,.071);
 star(lid,0,0,.079,.21);
 for(let d of [-1,1]){
  const cx=-1.41;
  box(desk,0x87708b,.567*d,1.345,-.211,.395,.098,.175);
  box(desk,brass,cx+.259*d,1.471,.064,.071,.586,.708);
  box(desk,0xffd989,cx+.259*d,1.614,.064,.081,.109,.723);
  box(desk,0x733773,cx,1.524,.066+d*.327,.716,.044,.042);
  for(let j of [-1,1])box(desk,brass,cx+.347*d,1.249,.063+.294*j,.094,.133,.097)
 }
 box(desk,ink,-1.41,1.538,.469,.036,.059,.018);
 for(let i=0;i<3;i++)box(desk,i?brass:honey,.738-i*.074,1.289,.723,.049,.022,.019);
 for(let i=0;i<4;i++)box(desk,0xffcf6f,-.175+i*.076,1.328,.711,.043,.018,.021);
 for(let i=-1;i<2;i++){
  for(let s of [-1,1]){
   box(desk,brass,i*1.213+s*.577,.529,.703,.046,.846,.084);
   box(desk,oak,i*1.213,.521+.389*s,.713,1.112,.065,.074);
   box(desk,brass,i*1.212+.459*s,.552,.718,.047,.419,.031)
  }
  box(desk,ink,i*1.208,.567,.671,.87,.619,.026)
 }
 box(desk,brass,0,.102,.018,3.96,.144,1.485);
 box(desk,wood,0,.066,.018,4.038,.1,1.531);
 box(desk,0xd18c52,0,1.135,.853,4,.059,.048);
 for(let j=0;j<4;j++){
  cyl(desk,ivory,-1.077,1.215+j*.042,.498,.121,.043);
  cyl(desk,j%2?berry:0x448483,-1.077,1.235+j*.042,.498,.119,.016);
 }
 for(let j=0;j<3;j++){
  const x=j===0?0:j===1?-8.2:8.2,z=j===0?-1.22:2.395,y=j===0?5.598:5.268,r=j===0?1.518:.644;
  pool(hall,x,y-.2,z+.27,3.453,3.897,0xffb435,.285,true,true);
  for(let k=0;k<8;k++){
   const a=k*PI/4;
   const bx=x+r*sin(a),bz=z+r*cos(a);
   cyl(hall,brass,bx,y-.129,bz,.072,.264,.217,6);
   ball(hall,honey,bx,y-.296,bz,.079,.124,.079,false)
  }
 }
}

// Les souvenirs de scène de Charles et la vitrine de la collection.
// Les deux meubles restent plaqués au mur, hors de la trajectoire des tables.
function AmberSouvenirs(T,B,hall,toys,collision){
 const {PI}=Math,{box,ball,cyl,group,star,ring,beam}=B;
 const stands=[],models=new Map(),plaque=B.paint(192,24,()=>{});
 const pine=0x1d6859,jet=0x27192e,gold=0xfebf51,brass=0xb76635,
  berry=0x9e193a,oak=0x9e5139,wood=0x5b2034,red=0xe83e4f,ivory=0xffeed4;
 const pool=AmberPatine(T,B);
 const disc=(p,c,x,y,z,r,h)=>{const a=cyl(p,c,x,y,z,r,h,1,16);a.rotation.x=PI/2;return a};
 function guitar(p,x){
  const g=group(p,x,1.76,.062);g.rotation.z=-.242;
  for(const [color,z,r] of [[jet,0,1.06],[red,.072,1],[berry,.099,.89]]){
   ball(g,color,0,0,z,.371*r,.393*r,.128);
   for(const s of [-1,1]){
    ball(g,color,.168*s,.281,z,.175*r,.192*r,.114);
    cyl(g,color,.272*s,.468,z,.112*r,.412,0,5).rotation.z=-s*.129
   }
  }
  box(g,jet,0,.837,.216,.147,1.46,.133);
  box(g,ivory,0,-.041,.217,.227,.403,.063);
  for(let j=0;j<12;j++)box(g,brass,0,.401+.097*j,.288,.154,.014,.028);
  for(let j=0;j<3;j++)box(g,jet,0,-.128+j*.147,.259,.211,.072,.054);
  for(let j=-1;j<2;j++)box(g,ivory,j*.041,.741,.314,.009,1.799,.013);
  box(g,red,.042,1.729,.238,.186,.458,.112,-.229);
  for(let j=0;j<4;j++)ball(g,gold,.113+.019*j,1.592+j*.089,.239,.045,.03,.046);
  for(let j=0;j<2;j++)ball(g,gold,.175-.051*j,-.102-.089*j,.209,.029);
  star(g,-.162,.126,.238,.077);
  beam(p,jet,[x-.262,1.245,.02],[x+.169,2.29,.032],.045);

  for(const s of [-1,1])beam(p,jet,[x+.268*s,1.201,.233],[x,1.793,-.143],.052)
 }
 for(const s of [-1,1]){
  const h=group(hall,s*6.817,0,10.36);h.rotation.y=PI;
  collision(s*6.817,10.36,3.98,1.226,1.245);
  if(s<0){
   collision(-5.64,10.174,.971,.682,3.694);
   collision(-7.956,10.31,1.062,.799,2.24);
   collision(-6.585,10.424,.84,.612,1.936)
  }else collision(6.817,10.34,3.46,.727,2.231);
  pool(hall,s*6.817,.021,10.167,5.38,2.858,0x390e29,.719);
  box(h,wood,0,.624,0,3.81,.911,1.04);
  box(h,brass,0,1.103,0,3.914,.091,1.152);
  box(h,oak,0,1.176,0,3.984,.088,1.223);
  for(let j=-1;j<=1;j++){
   const x=j*1.196;
   for(let b of [-1,1]){
    const y=.624+.195*b;
    box(h,oak,x,y,.521,1.113,.352,.087);
    box(h,wood,x,y,.562,.934,.258,.025);
    box(h,brass,x,y,.597,.226,.083,.061);
    ball(h,gold,x,y,.657,.064,.033,.039)
   }
  }
  for(const d of [-1,1])for(const v of [-1,1])cyl(h,wood,d*1.753,.127,v*.354,.095,.267,1.374,6);
  if(s<0){
   guitar(h,-1.288);
   const amp=group(h,1.146,1.222,.023);
   box(amp,jet,0,.465,0,1.022,.939,.726);
   box(amp,wood,0,.462,.359,.953,.834,.053);
   box(amp,brass,0,.821,.397,.846,.126,.046);
   for(let i=0;i<5;i++)disc(amp,ivory,-.351+i*.175,.816,.438,.03,.061);
   disc(amp,jet,0,.403,.392,.329,.046);
   ring(amp,0x9c6c72,0,.403,.425,.281,.061);
   disc(amp,0x4f3443,0,.403,.403,.178,.051);disc(amp,jet,0,.403,.428,.121,.043);
   for(const t of [-1,1])box(amp,jet,t*.115,.963,0,.043,.106,.091);
   box(amp,jet,0,1.012,0,.268,.047,.093);
   // Pochettes rangées en biais, avec tranches de couleurs.
   for(let j=0;j<6;j++){
    const c=[0xb32c4a,0xf87b4d,0xfddb70,pine,0x65b1ba,jet][j];
    const g=group(h,-.557+j*.124,1.263,-.085);g.rotation.z=-.148;
    box(g,c,0,.305,0,.114,.653,.572);box(g,ivory,0,.509,.287,.067,.093,.017);
    box(g,ivory,0,.071,.285,.117,.025,.014)
   }
  }else{
   box(h,wood,0,2.678,-.464,3.54,.487,.117);
   box(h,brass,0,2.678,-.389,3.473,.446,.068);
   B.panel(h,plaque,0,2.678,-.344,3.35,.392);
   for(const s of [-1,1])star(h,1.53*s,2.678,-.318,.116);
   for(let j=0;j<4;j++){
    const x=(j-1.5)*.906;
    cyl(h,brass,x,1.28,0,.369,.111,1,10);
    const base=group(h,x,1.36,0);
    stands.push({base});
    star(h,x,1.288,.362,.069);
   }
  }
  // Disques encadrés sur les trumeaux, hors des ouvertures des fenêtres.
  for(let j=0;j<2;j++){
   const g=group(hall,s*9.739,3.098,j?4.48:-1.961);g.rotation.y=-s*PI/2;
   box(g,wood,0,0,0,1.616,2.072,.207);
   box(g,brass,0,0,.116,1.517,1.956,.056);
   box(g,jet,0,0,.152,1.424,1.87,.063);
   disc(g,j?gold:0xcc9fa0,0,.187,.2,.594,.04);
   for(let k=1;k<4;k++)ring(g,j?brass:0x996c77,0,.187,.229,.264+.093*k,.019);
   disc(g,j?berry:pine,0,.187,.246,.222,.035);star(g,0,.187,.272,.136);
   box(g,brass,0,-.632,.231,.893,.269,.079);
   for(let k of [-1,1])box(g,wood,0,-.627+.047*k,.279,.427+.137*k,.035,.025);
   for(let b of [-1,1])ball(g,gold,b*.367,-.632,.274,.026)
  }
  // Capitonnage des banquettes.
  const h2=group(hall,8.824*s,0,-5.785);h2.rotation.y=-PI/2*s;
  for(let k=-1;k<=1;k++){
   box(h2,berry,.999*k,1.271,-.296,.981,.875,.159);
   for(let i of [-1,1]){
    box(h2,red,.999*k+.228*i,1.314,-.21,.437,.741,.05);
    for(let b of [-1,1])ball(h2,gold,.999*k+.225*i,1.317+.152*b,-.16,.031)
   }
  }
  for(const d of [-1,1]){
   box(h2,brass,1.59*d,.984,0,.351,.089,1.341);
   box(h2,berry,1.59*d,1.105,0,.378,.202,1.351);
   ball(h2,gold,1.59*d,1.105,.671,.061);
   const cushion=group(h2,1.109*d,1.156,.22);cushion.rotation.z=-d*.243;
   ball(cushion,pine,0,0,0,.334,.365,.222);
   star(cushion,0,0,.227,.156)
  }
  box(h2,brass,0,.617,.663,3.104,.043,.1)
 }
 // Les quatre socles suivent l’inventaire réel. Les aperçus complètent les places libres.
 let last=null;
 return (t,{inventory,featured})=>{
  if(last!==inventory){
   last=inventory;
   const owned=featured.map(id=>AmberJeux.items[id]).concat(
    AmberJeux.items.filter(o=>inventory[o.id]&&!featured.includes(o.id)).sort((a,b)=>b.price-a.price)
   );
   const preview=[18,15,7,0,9,10,5,16].filter(i=>!inventory[i]);
   const c=plaque.map.image.getContext('2d');
   c.fillStyle='#542038';c.fillRect(0,0,192,24);
   c.font='18px Jersey,monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffefa9';
   c.fillText(owned.length?'Ta vitrine   '+owned.length+' / 20':'Lune de lait',96,12,153);
   plaque.map.needsUpdate=true;
   // Détacher l’ensemble avant de changer l’ordre des modèles mis en cache.
   for(const s of stands)s.toy?.removeFromParent();
   stands.forEach((s,j)=>{
    const item=owned[j]||AmberJeux.items[preview[j-owned.length]];
    if(!models.has(item.id)){
     const toy=toys.model(item);
     toy.scale.setScalar(.465);
     const bounds=new T.Box3().setFromObject(toy);
     toy.position.y=-bounds.min.y;
     models.set(item.id,toy)
    }
    s.toy=models.get(item.id);s.base.add(s.toy);
    s.owned=!!owned[j];s.toy.name='vitrine-'+item.id;
    s.disc??=cyl(s.base,gold,0,-.033,0,.334,.061,1,10);
    s.disc.material=B.mat(s.owned?item.color:0x894554,!s.owned)
   })
  }
  stands.forEach(({toy,owned},j)=>{
   toy.rotation.y=(1.5-j)*.21+(owned?.53:.105)*Math.sin(t*.92+j*.96);
  })
 }
}
