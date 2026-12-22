'use strict';
// Ailes latérales du parquet. Les horloges indiquent l’heure locale de
// chaque ville. Les manchettes et les bandes perforées citent les quatre postes.
function AmberParquet(T,B,K,scene,hall,accounts,S,collision,effects,spot){
 const {group,cyl,box,ball,beam,ring,panel,paint,star,bake}=B;
 const {PI,sin,cos,floor}=Math;
 const ink=0x17203c,night=0x142946,pine=0x165461,jade=0x267983,sky=0x5abdc2,
  shadow=0x0e152f,cream=0xffe6c6,gold=0xfcc056,brass=0xb87837,wood=0x733738,
  red=0xc22c41,rose=0xff7981,green=0x42917b;
 const colors=[0xa0e076,rose,0xffac5d,0x77cdff];
 const disc=(p,c,x,y,z,r,h=.074,sides=16)=>{const a=cyl(p,c,x,y,z,r,h,1,sides);a.rotation.x=PI/2;return a};
 function paper(p,x,y,z,a,col){
  const u=group(p,x,y,z);u.rotation.y=a;
  box(u,cream,0,0,0,.436,.014,.532);box(u,col,-.068,.011,-.189,.216,.009,.05);
  for(let k=0;k<6;k++)box(u,0x586579,-.018,.011,-.084+.047*k,.311-.03*(k%3),.007,.014)
 }
 function coinRoll(p,x,y,z,n){
  for(let j=0;j<n;j++){
   const k=x+.007*sin(j);
   cyl(p,brass,k,y+j*.046+.011,z,.112,.021,1,10);cyl(p,gold,k,y+j*.046+.034,z,.114,.025,1,10)
  }
  cyl(p,0xfde074,x,y+n*.046,z,.081,.014,1,10)
 }
 function penPot(p,x,y,z){
  cyl(p,pine,x,y+.109,z,.097,.238,1,8);cyl(p,gold,x,y+.217,z,.103,.044,1,8);
  for(let j=-1;j<=1;j++){
   const u=group(p,x+j*.038,y+.162,z+.029*sin(j*4));u.rotation.z=-.194*j;
   cyl(u,[red,night,cream][j+1],0,.145,0,.018,.32,1,6);
   cyl(u,gold,0,.258,0,.022,.021,1,6)
  }
 }
 function shelf(u,x,y,z){
  const v=group(u,x,y,z);
  for(let j=0;j<4;j++)box(v,brass,0,.224+j*.514,0,1.665,.059,.624);
  for(let j=0;j<3;j++)for(let k=0;k<8;k++){
   const height=.365+.071*cos(k*8+.4*j),i=(j+5*k)%4;
   if(k===6&&j===1)continue;
   const bind=group(v,-.726+k*.201,.256+j*.514,0);
   if(k===7&&j===1)bind.rotation.z=.352;
   box(bind,[jade,wood,night,0x39618a][i],0,height*.5,0,.172,height,.446);
   box(bind,cream,0,height*.598,.23,.112,height*.535,.021);
   box(bind,colors[i],0,height*.793,.247,.111,.036,.01);
   disc(bind,shadow,0,.074,.244,.029,.026,8)
  }
  for(const s of [-1,1])box(v,night,.851*s,.931,0,.089,1.618,.597);
  box(v,night,0,.111,0,1.787,.222,.594)
 }
 function ficus(x,z,scale){
  const pot=group(hall,x,0,z);pot.scale.setScalar(scale);
  cyl(pot,jade,0,.354,0,.328,.69,1.317,8);
  cyl(pot,brass,0,.645,0,.452,.139,1.063,8);
  cyl(pot,wood,0,.714,0,.364,.023,1,8);
  cyl(pot,wood,0,1.26,0,.058,1.229,.7,6);
  for(let j=0;j<16;j++){
   const a=PI*j/3.5,h=1.16+j*.059,l=.368*(1-j*.017);
   beam(pot,green,[0,h-.136,0],[l*sin(a),h+.146,l*cos(a)],.032);
   const v=group(pot,l*sin(a),h+.137,l*cos(a));v.rotation.y=a;
   ball(v,[pine,green,0x78b458][j%3],0,0,0,.138,.059,.359).rotation.x=.387;
   if(j%4===0)ball(v,gold,0,-.116,0,.066)
  }
  K.patina(hall,x,.013,z,2.1,1.82,shadow,.65);collision(x,z,.872*scale,.872*scale,2.133*scale)
 }
 // Mur des trois places financières et horloges à double cadran.
 const zones=[['PARIS','Europe/Paris'],['NEW YORK','America/New_York'],['TOKYO','Asia/Tokyo']];
 for(let i=0;i<3;i++){
  const [city,tz]=zones[i];
  const clock=new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:tz});
  const x=(i-1)*1.712,y=5.263;
  const u=group(hall,x,y,8.666);u.rotation.y=PI;
  disc(u,night,0,0,0,.739,.156);disc(u,brass,0,0,.062,.703,.166);
  disc(u,cream,0,0,.144,.635,.051,24);
  for(let n=0;n<12;n++){
   const a=n*PI/6;box(u,pine,.537*sin(a),.537*cos(a),.184,n%3?.031:.057,n%3?.067:.124,.04,-a)
  }
  panel(u,K.print(city,'#ffe2a1','#0a2539',106,22),0,-.869,.064,1.406,.277);
  const pivot=group(scene,x,y,8.446);pivot.rotation.y=PI;
  const hour=group(pivot),minute=group(pivot),second=group(pivot);
  box(hour,night,0,.136,0,.062,.331,.023);
  box(minute,pine,0,.207,.026,.043,.481,.024);
  box(second,red,0,.179,.048,.019,.604,.019);
  ball(pivot,gold,0,0,.074,.044);
  let next=-1;
  effects.push(()=>{
   const now=new Date(),time=floor(now.getTime()/1000);
   if(next===time)return;
   next=time;const [h,m]=clock.format(now).split(':').map(Number);
   hour.rotation.z=-(h+m/60)*PI/6;minute.rotation.z=-m*PI/30;second.rotation.z=-now.getSeconds()*PI/30
  })
 }
 // Dépêches murales à gauche et à droite, avec leurs deux sociétés.
 const panels=[];
 for(const s of [-1,1]){
  const wall=group(hall,8.379*s,0,-.18);wall.rotation.y=-s*PI/2;
  box(wall,night,0,3.376,0,4.708,2.151,.155);
  box(wall,brass,0,3.332,.079,4.569,2.058,.083);
  const news=paint(304,124,()=>{});panel(wall,news,0,3.33,.123,4.441,1.938);
  panels.push(news);
  panel(wall,K.print(s===-1?'LE FIL DU VILLAGE':'SPORTS   •   DIRECT','#ffe498','#164b55',225,29),0,4.684,.086,3.91,.491);
  for(const b of [-1,1]){
   shelf(wall,b*1.333,0,-.006);box(wall,brass,b*2.37,3.391,.079,.062,2.345,.098)
  }
  collision(s*8.373,-.183,.722,4.685,1.841);
  const x=s*5.601,z=-.207;
  const u=group(hall,x,0,z);u.rotation.y=-s*PI/2;
  collision(x,z,1.524,3.711,1.068);K.patina(hall,x,.021,z,3.341,5.024,shadow,.8);
  box(u,night,0,.521,0,3.396,.884,1.362);
  box(u,brass,0,.116,0,3.507,.087,1.49);
  box(u,brass,0,.948,0,3.687,.092,1.581);box(u,pine,0,1.021,0,3.731,.09,1.654);
  for(let j=-1;j<2;j++){
   box(u,jade,j*1.11,.572,.69,1.052,.572,.081);
   box(u,pine,j*1.11,.572,.738,.929,.469,.036);
   K.motif(u,j*1.11,.581,.763,.214)
  }
  for(const a of [-1,1])for(let q=0;q<2;q++){
   const v=group(u,a*1.364,1.099+q*.067,-.326);
   box(v,q?ink:brass,0,0,0,.61,.038,.685);
   paper(v,0,.028,0,q?.148:-.123,q?red:jade)
  }
  for(let j=0;j<3;j++)paper(u,.186+j*.237,1.082+j*.021,.294,.136+.24*j,colors[j]);
  penPot(u,1.501,1.075,.292);
  if(s<0){
   // Machine à ruban, sous une cloche de verre. La bobine défile.
   const printer=group(u,-.28,1.071,-.149);
   box(printer,wood,0,.114,0,1.075,.214,.846);box(printer,brass,0,.245,0,1.136,.055,.916);
   cyl(printer,ink,0,.322,0,.418,.144,1,12);
   for(const a of [-1,1]){
    cyl(printer,brass,a*.199,.609,0,.044,.51,1,8);
    disc(printer,gold,.187*a,.627,0,.159,.299,10);disc(printer,ink,.187*a,.627,.171,.077,.068)
   }
   const glass=new T.MeshBasicMaterial({transparent:true,opacity:.194,color:0x9de8fe,depthWrite:false});
   ball(printer,glass,0,.668,0,.487,.526,.47);
   cyl(printer,glass,0,.564,0,.462,.437,1,12);
   ball(printer,brass,0,1.173,0,.089);
   const tape=K.ticker(),band=panel(printer,tape.m,0,.128,.449,1.025,.071);band.rotation.z=-.053;
   effects.push(t=>tape.refresh(t*2));
   collision(x,z+.285,1.06,1.093,2.326);
   coinRoll(u,-1.314,1.076,.221,8);coinRoll(u,-1.044,1.076,.347,5)
  }else{
   // Comptoir d’archives, enveloppes scellées et calculatrice.
   for(let j=0;j<4;j++){
    const bind=group(u,.186*j,1.086,-.298);
    box(bind,[red,ink,brass,sky][j],0,.347,0,.17,.678,.469);
    box(bind,cream,0,.406,.244,.102,.259,.021);disc(bind,gold,0,.127,.237,.034)
   }
   collision(x+.329,z+.292,.655,.791,1.792);
   const v=group(u,-.752,1.087,.151);v.rotation.y=.391;
   box(v,ink,0,.067,0,.603,.122,.806);
   panel(v,K.print('67.00','#97ffb0','#102f2f',78,24),0,.153,-.26,.507,.169).rotation.x=-PI/2;
   for(let k=0;k<4;k++)for(let l=0;l<4;l++)box(v,k===3?red:l===0?0x7897ad:cream,(k-1.5)*.136,.155,-.074+l*.117,.108,.075,.082);
   coinRoll(u,-1.429,1.072,.275,5);
  }
  // Tables basses devant les banquettes. Aucun volume dans l’allée centrale.
  const table=group(hall,s*5.105,0,5.004);
  cyl(table,night,0,.068,0,.569,.136,1,10);cyl(table,brass,0,.365,0,.103,.668,1,8);
  cyl(table,brass,0,.712,0,.846,.09,1,12);cyl(table,pine,0,.761,0,.862,.048,1,12);
  collision(5.105*s,5.004,1.619,1.619,.787);
  K.patina(hall,5.105*s,.011,5.004,2.686,2.611,shadow,.525);
  spot('paper','Lire',s*5.164,5.124,1.49,1.94);
  const gazette=group(table,s*.165,.795,.12);gazette.rotation.y=s*.48;
  for(let j=0;j<4;j++)box(gazette,j%2?0xa89889:cream,0,.011*j,0,.74,.015,.921).rotation.y=.023*j;
  panel(gazette,K.print('GAZETTE','#1f293b','#ffedcf',108,25),0,.045,-.321,.652,.155).rotation.x=-PI/2;
  box(gazette,s<0?red:green,-.168,.045,-.066,.262,.011,.25);
  for(let j=0;j<10;j++)box(gazette,ink,j<5?.168:0,.046,-.139+j*.056,j<5?.241:.618,.011,.024);
  const mug=group(table,-s*.386,.797,-.243);
  cyl(mug,cream,0,.051,0,.189,.033);cyl(mug,0xfff0d7,0,.174,0,.122,.222,1.082);
  ring(mug,cream,.141,.161,0,.064,.272);cyl(mug,wood,0,.282,0,.111,.021);
  const hot=Array.from({length:3},()=>ball(scene,0xd1dad8,0,0,0,.019));
  effects.push(t=>hot.forEach((v,j)=>{
   const a=(t*.69+j/3)%1;
   v.position.set(s*4.719+.046*sin(t*4.01+a*6),1.103+.268*a,4.767);
   v.scale.set(.026*sin(a*PI),.041*sin(a*PI),.02)
  }));
  ficus(s*6.395,7.77,1.128);ficus(s*8.144,-3.32,1.049);
  K.badge.garland(hall,s*4.84,2.667,-8.338,3.715);
  K.patina(hall,s*6,.033,2.964,4.207,3.057,0x48ceff,.124,true)
 }
 let last=-1;
 effects.push(()=>{
  const t=accounts.tick();if(last===t)return;last=t;
  panels.forEach((m,j)=>{
   const c=m.map.image.getContext('2d');c.fillStyle='#0a1e35';c.fillRect(0,0,304,124);
   for(let k=0;k<2;k++){
    const id=2*j+k,s=accounts.market.stocks[id],p=accounts.market.price(id,t),a=accounts.market.change(p,accounts.market.price(id,t-60*accounts.market.minute)),y=18+k*60;
    const event=accounts.market.news(t,1,id)[0];
    S.text(c,s.code,11,y,24,s.color);S.text(c,S.price(p),151,y,23,'#fff0bd','right');S.text(c,S.pct(a),292,y,23,a>0?'#62f9bd':'#ff919a','right');
    const sign=AmberPresse.signal(event);
    S.text(c,sign.mark+' '+event.headline,9,y+25,17,sign.bright,'left',284);
    c.fillStyle='#2e596a';c.fillRect(7,y+42,290,2)
   }
   m.map.needsUpdate=true
  })
 })
}
