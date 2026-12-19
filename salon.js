'use strict';
function AmberSalon(T,B,badge,scene,room,toys){
 const {group,box,ball,cyl,ring,beam,paint,panel,star,place,bake}=B;
 const {PI,sin,cos}=Math,wood=0x71333a,wall=0xcf835f,plum=0x472336,oak=0x9d503b,red=0xb32242,berry=0x8c1d3c,gold=0xf4af4a,honey=0xffdb77,teal=0x156457;
 const hall=group(scene),hemi=new T.HemisphereLight(0xffeddb,0xd193ac,1.703);
 scene.add(hemi);place(scene,new T.DirectionalLight(0xffdda7,1.739),-5,8,3);
 place(scene,new T.DirectionalLight(0xc0c7ff,.837),6,4,-3);
 const hearth=place(scene,new T.PointLight(0xffbb60,9,12,1.75),0,3,-.17);
 place(scene,new T.PointLight(0xff8e43,4,6,1.45),0,2.1,-7.2);
 function collision(x,z,w,d,h,kind='wood'){room.add(x,z,w/2,d/2,-.33,h,0,false,kind)}
 for(let i=0;i<39;i++){
  const z=-8.75+i*.53;
  box(hall,[0xb56246,0xca7548,0xba6746,0xc96d4a][i%4],0,-.091,z,20.23,.181,.531);
  for(let j=0;j<4;j++)box(hall,0x964132,-9+5*j+(i*17%11)*.319,.003,z,.018,.006,.51)
 }
 box(hall,berry,0,.017,.693,4.35,.032,16.26);
 for(let s of [-1,1]){
  box(hall,gold,2.055*s,.041,.694,.066,.016,16.277);
  box(hall,red,1.882*s,.041,.694,.19,.014,16.266)
 }
 for(let i=-4;i<=5;i++){
  const g=group(hall,0,.038,i*1.72+.65);g.rotation.y=PI/4;
  box(g,0xe29a42,0,.009,0,.793,.02,.793);
  box(g,berry,0,.025,0,.6,.019,.6);
  box(g,red,0,.041,0,.266,.018,.266);
 }
 const view=paint(112,92,(c,w,h)=>{
  const rect=(x,y,W,H,color)=>{c.fillStyle=color;c.fillRect(x,y,W,H)};
  const sky=c.createLinearGradient(0,0,0,65);sky.addColorStop(0,'#705aab');sky.addColorStop(.59,'#ef87a7');sky.addColorStop(1,'#ffbfa2');
  rect(0,0,w,h,sky);
  for(let i=0;i<w;i++){
   const j=28+Math.floor(Math.abs(28-i%56)*.82);
   rect(i,j,1,55,'#ac8bd4');rect(i,j,1,4,'#ffe9fe');
   rect(i,47+Math.floor(Math.sin(i*.091)*7),1,48,'#77599a')
  }
  rect(0,67,w,28,'#b793be');
  for(let i=0;i<18;i++){
   const x=(i*41)%112,top=39+(i*37)%18;
   for(let j=0;j<28;j++){const r=Math.floor((j%10)*.354+j*.158);rect(x-r,top+j,r*2+1,1,j%10<6?'#998abf':'#47447a')}
  }
  for(const x of [9,92]){
   const y=x===9?19:31;rect(x-2,y+24,6,40,'#452e52');
   for(let i=0;i<47;i++){
    const r=Math.floor((i%16)*.566+i*.237);
    rect(x-r,y+i,2*r+1,1,i%16<10?'#ded2fb':'#285066')
   }
  }
  for(let i=0;i<112;i++)rect(i,69+Math.round(4*sin(.088*i)),1,30,'#d7c4e6');
  for(const x of [35,67]){
   const y=x===35?0:-7;
   rect(x-12,54+y,24,17,'#90525b');rect(x-9,43+y,4,10,'#50344c');
   for(let i=0;i<16;i++){
    rect(x-i,40+i+y,2*i,2,'#fbedfa');
    if(i>4)rect(x-i+5,41+i+y,i*2-9,2,'#763454')
   }
   for(const s of [-1,1]){rect(x+s*6-3,58+y,6,7,'#ffc25b');rect(x+s*6,58+y,1,7,'#d7775a')}
   rect(x-2,60+y,5,11,'#4b3448');rect(x-15,70+y,30,3,'#ebd4fa')
  }
  for(let i=0;i<15;i++)rect(i*31%112,(i*71)%31,1,1,'#ffe7c0')
  for(let i=0;i<89;i++){rect(8+i,i*.4,9,2,'#ffe9be13');rect(21+i,i*.4,2,2,'#ffe9be18')}
 });
 // Paysage imprimé sur trois petits canevas. Toute la salle partage les mêmes flocons.
 const glass=Array.from({length:3},()=>paint(112,92,()=>{}));
 let windowIndex=0,lastSnow=-1;
 function windows(t){
  if(t-lastSnow<.079)return;
  lastSnow=t;
  glass.forEach(({map},j)=>{
   const ctx=map.image.getContext('2d');
   ctx.save();
   if(j===1){ctx.translate(112,0);ctx.scale(-1,1)}
   ctx.drawImage(view.map.image,0,0);ctx.restore();
   if(j!==1){
    const x=j?28:73;
    ctx.fillStyle='#ffeab8';
    for(let i=-5;i<=5;i++){
     const w=Math.round(Math.sqrt(29-i*i));ctx.fillRect(x-w,12+i,w*2,1)
    }
   }
   for(let i=0;i<65;i++){
    const u=t*(9+6*(i%3))+i*71+32*j,s=i%4?1:2;
    const x=i*33+5*sin(.06*u+i+j)+t*3+9*j;
    ctx.fillStyle=s===1?'#ede7ffbb':'#fff3ee';
    ctx.fillRect(Math.floor(x%112),Math.floor(u%94)-1,s,s)
   }
   map.needsUpdate=true
  })
 }
 function windowAt(parent,x){
  const g=group(parent,x,3.126,.21);
  box(g,plum,0,0,0,3.41,3.636,.21);
  panel(g,glass[windowIndex++%glass.length],0,0,.123,3.26,3.46);
  for(const s of [-1,1]){
   box(g,wood,s*.557,0,.155,.091,3.518,.121);
   box(g,wood,0,s*.591,.175,3.4,.091,.101);
   for(let j=0;j<3;j++){
    box(g,j===1?red:berry,s*(1.243+j*.191),.671,.262,.256,2.392,.23,-s*.145);
    box(g,j===1?red:berry,s*(1.367+j*.145),-1.159,.251,.189,1.35,.213,s*.082)
   }
   box(g,gold,s*1.561,-.493,.306,.581,.146,.352)
  }
  box(g,wood,0,-1.881,.122,3.82,.198,.615);
  badge.garland(g,0,2.087,.326,3.66)
 }
 for(let i=0;i<4;i++){
  const side=i%2,length=side?21:20,s=i<2?1:-1;
  const wallNode=group(hall,side?-10*s:0,0,side?1.32:(i===2?11.55:-9*s));
  wallNode.rotation.y=i*PI/2;
  collision(wallNode.position.x,wallNode.position.z,side?.36:length,side?length:.36,10);
  box(wallNode,wall,0,3.6,0,length,7.63,.32);
  box(wallNode,wood,0,.69,.184,length,1.45,.131);
  for(let j=0;j<length;j++)box(wallNode,oak,j-length/2+.5,.674,.252,.91,1.219,.068);
  box(wallNode,gold,0,1.315,.286,length,.08,.113);
  box(wallNode,wood,0,5.483,.235,length,.337,.31);
  for(let x of [-.49,-.205,.205,.49])box(wallNode,wood,x*length,3.37,.153,.397,6.76,.388);
  for(let x of [-1,1])windowAt(wallNode,length*.341*x);
  if(side)windowAt(wallNode,0);
  if(i===2){badge.door(wallNode,.251);badge.garland(wallNode,0,3.357,.448,3.55)}
 }
 box(hall,plum,0,7.042,1.1,20.6,.41,21.1);
 for(let j=-2;j<=2;j++){
  box(hall,wood,0,6.5,j*3.94,20,.48,.399);
  for(let s of [-1,1])beam(hall,wood,[s*9.79,4.55,j*3.94],[s*7.287,6.59,j*3.94],.351)
 }
 for(const x of [-8.2,0,8.2]){
  const y=x?5.268:5.598,z=x?2.395:-1.22,r=x?.644:1.518;
  cyl(hall,gold,x,6.233,z,.052,1.465);
  cyl(hall,honey,x,y-.38,z,.245,.35,1.8,8,false);
  const a=ring(hall,gold,x,y,z,r,.067);a.rotation.x=PI/2;
  for(let i=0;i<8;i++){
   const u=x+r*sin(i*PI/4),v=z+r*cos(i*PI/4);
   beam(hall,gold,[x,y+.293,z],[u,y,v],.071);
   cyl(hall,gold,u,y,v,.173,.166,1.17,8);
   box(hall,0xffdb77,u,y+.221,v,.186,.344,.186,0,false);
   ball(hall,0xfff1ab,u,y+.472,v,.11,.182,.11,false)
  }
 }
 // Comptoir de chocolat chaud, étagères et banquettes.
 const cushions=[];
 for(const s of [-1,1]){
  const banner=group(hall,s*3.144,3.857,-8.544);
  box(banner,berry,0,0,0,1.114,2.714,.123);box(banner,gold,0,1.4,0,1.355,.118,.218);star(banner,0,0,.091,.39);
  badge.fir(hall,s*4.725,0,-7.24,2.866,false);collision(s*4.725,-7.24,1.47,1.47,2.63);
  const seat=group(hall,s*8.824,0,-5.785);
  box(seat,wood,0,.361,0,1.37,.695,3.04);
  box(seat,berry,s*.52,1.188,0,.355,1.29,3.12);
  // L’assise porte Amber à la hauteur du coussin. Le dossier et les
  // accoudoirs ont leurs propres volumes, y compris au moment de sauter.
  const sofa=room.add(seat.position.x,seat.position.z,1.52,.645,-.32,.902,s*PI/2,false,'sofa');
  collision(sofa.x+s*.52,sofa.z,.355,3.12,1.833);
  for(const j of [-1,1]){
   box(seat,red,0,.781,.979*j,1.27,.241,.947);
   box(seat,wood,0,.855,1.59*j,1.31,.545,.33);
   collision(sofa.x,sofa.z+1.59*j,1.31,.33,1.128)
  }
  const pad=box(scene,red,sofa.x,.781,sofa.z,1.27,.241,.947);
  cushions.push({sofa,pad});
  for(let j=0;j<3;j++){
   collision(s*(4.073+.661*j),-6.483-.13*j,.562,.561,.464);
   const parcel=group(hall,s*(4.073+.661*j),.233,-6.483-.13*j);parcel.rotation.y=.264*j;
   box(parcel,[red,teal,plum][j],0,0,0,.546,.458,.53);box(parcel,gold,0,0,0,.102,.473,.535);box(parcel,honey,0,0,0,.552,.471,.106)
  }
 }
 badge.crest(hall,0,4.098,-8.467,1.21);
 for(let j=0;j<2;j++){
  box(hall,wood,0,1.728+j*.673,-8.396,4.298,.122,.508);
  for(let i=0;i<9;i++){
   const x=(i-4)*.442;
   cyl(hall,[0xffd36b,0xfff3d9,0x3e827c,red][(i+j)%4],x,1.967+j*.673,-8.382,.144,.36,1,8);
   cyl(hall,wood,x,2.166+j*.673,-8.382,.149,.063,1,8)
  }
 }
 box(hall,wood,0,.623,-6.843,5.124,1.24,1.015);
 box(hall,gold,0,1.219,-6.843,5.262,.12,1.14);
 box(hall,oak,0,1.315,-6.843,5.357,.139,1.245);
 collision(0,-6.843,5.357,1.245,1.39);
 for(let i=-2;i<=2;i++){box(hall,berry,i,.623,-6.326,.914,.912,.056);star(hall,i,.623,-6.289,.176)}
 cyl(hall,gold,-1.74,1.794,-6.925,.379,.754,1.08,10);
 cyl(hall,honey,-1.74,2.222,-6.925,.447,.122,.381,10);ball(hall,wood,-1.74,2.346,-6.925,.113);
 box(hall,wood,-1.74,1.753,-6.456,.121,.133,.376);
 for(let j=0;j<3;j++){
  const x=.313+j*.685;
  cyl(hall,0xffe6c6,x,1.576,-6.784,.194,.358,1.054);
  cyl(hall,0x662e26,x,1.759,-6.784,.178,.017);
  ring(hall,honey,x+.21,1.577,-6.784,.107,.253);
  for(let s of [-1,1])box(hall,0xfff5e1,x+s*.065,1.791,-6.774,.084,.085,.076)
 }
 function stool(x,z){
  cyl(hall,wood,x,.37,z,.091,.712);cyl(hall,gold,x,.068,z,.361,.082,.765);
  cyl(hall,gold,x,.722,z,.398,.129);cyl(hall,red,x,.821,z,.404,.155,.93);
  room.add(x,z,.363,.363,0,.89,0,true,'wood')
 }
 for(let s of [-1,1])stool(s*1.586,-5.432);
 for(let s of [-1,1]){
  const x=s*4.1,z=-1.85,d=group(hall,x,0,z);
  if(s<0){
   for(const [color,y,r,h,depth] of [[wood,.546,2.02,.993,1.21],[gold,.143,2.051,.109,1.218],[plum,1.036,2.448,.218,1.549],[gold,1.131,2.481,.127,1.568],[teal,1.203,2.344,.097,1.458]]){
    cyl(d,color,0,y,0,r,h,1,36).scale.z=depth;
   }
   for(let i=-2;i<=2;i++)star(d,.829*i,.595,1.239*Math.sqrt(1-(i*.829/2.03)**2),.162);
  }else{
   box(d,wood,0,.548,0,4.35,1.065,2.643);
   box(d,gold,0,.15,0,4.402,.099,2.684);
   for(let i=-2;i<=2;i++){box(d,berry,.817*i,.609,1.337,.771,.712,.068);star(d,.817*i,.609,1.384,.152)}
   box(d,plum,0,1.073,0,4.9,.172,3);
   box(d,gold,0,1.157,0,4.968,.104,3.05);
   box(d,teal,0,1.216,0,4.79,.075,2.857)
  }
  collision(x,z,4.744,2.922,1.255);
  for(let i of [-1,1])stool(x+1.452*i,.258);
 }
 // Meuble mécanique à gauche, bureau de collection à droite.
 const slot=group(hall,-5.7,0,3.25);
 box(slot,plum,0,1.401,0,2.415,2.776,1.306);
 box(slot,red,0,1.523,.079,2.324,2.887,1.265);
 box(slot,gold,0,1.988,.713,2.179,1.467,.13);
 box(slot,plum,0,1.988,.784,2.066,1.344,.079);
 box(slot,wood,0,1.137,.835,2.324,.168,.52);
 box(slot,gold,0,1.182,.896,2.341,.091,.43);
 for(let j=-2;j<=2;j++)cyl(slot,[red,teal,honey,red,teal][j+2],j*.388,1.265,.954,.119,.099,1,8);
 box(slot,plum,0,.591,.712,1.36,.352,.104);box(slot,gold,0,.364,.857,1.57,.108,.54);
 for(let i=0;i<6;i++)cyl(slot,honey,.173*(i-2.5),.44,.809+i%2*.134,.122,.058,1,8);
 for(let j=0;j<6;j++){
  box(slot,gold,0,2.931+.11*j,.047,2.465-j*j*.046,.161,1.221);
  box(slot,berry,0,2.931+.11*j,.089,2.289-j*j*.048,.159,1.202);
 }
 star(slot,0,3.152,.725,.344);
 for(let s of [-1,1]){
  box(slot,gold,s*1.128,1.428,.724,.129,2.825,.102);
  for(let j=0;j<5;j++)box(slot,0xffdf7b,s*(.441+j*.159),3.203-.044*j*j,.736,.094,.093,.092,0,false);
 }
 collision(-5.7,3.32,2.5,1.479,3.53);collision(-4.246,3.469,.432,.481,2.53);
 const desk=group(hall,5.7,0,3.25);
 box(desk,wood,0,.524,0,3.77,1.054,1.32);
 box(desk,gold,0,1.053,0,4,.119,1.658);box(desk,oak,0,1.125,0,4.065,.123,1.713);
 for(let i=-1;i<=1;i++)star(desk,i*1.208,.569,.694,.17);
 box(desk,plum,0,1.256,.239,1.808,.117,.962);
 box(desk,0x998896,0,1.31,.25,1.766,.054,.913);
 for(let i=0;i<4;i++)for(let j=0;j<12;j++)box(desk,plum,(j-5.5)*.136,1.35,.019+.123*i,.112,.037,.091);
 box(desk,plum,0,1.35,.594,.62,.026,.172);
 box(desk,plum,0,1.897,-.221,1.806,1.158,.085);
 box(desk,0xf5c38b,0,1.889,-.169,1.695,1.062,.037);
 for(const [i,x] of [[0,1.137],[18,1.623]]){
  const m=toys.model(AmberJeux.items[i]);desk.add(m);m.scale.setScalar(.319);m.position.set(x,1.461,.22);m.rotation.y=-.746
 }
 box(desk,0x9453a7,-1.41,1.464,.066,.746,.55,.646);
 box(desk,0xb877cd,-1.41,1.59,.066,.774,.078,.678);
 box(desk,honey,-1.41,1.556,.424,.147,.162,.083);
 for(let s of [-1,1])box(desk,gold,-1.41+s*.133,1.781,.066,.065,.16,.071);
 box(desk,gold,-1.41,1.866,.066,.336,.057,.071);
 collision(5.7,3.25,4.073,1.728,1.192);collision(5.7,3.033,1.83,.121,2.475);
 collision(4.29,3.313,.773,.724,1.891);collision(7.079,3.474,1.02,.531,1.783);
 collision(3.21,-1.85,1.925,1.925,1.61);
 AmberLambris(T,B,hall,badge);
 const display=AmberSouvenirs(T,B,hall,toys,collision);
 bake(hall);
 // La visée centrale peut passer juste au-dessus du rebord d’un meuble
 // et masquer Amber. Deux sondes plus basses protègent aussi ses épaules.
 room.orbit=(x,y,z,dx,dy,dz,maxD)=>{
  let limit=room.cameraDistance(x,y,z,dx,dy,dz,maxD);
  if(limit<=.75)return limit;
  for(const s of [-1,1]){
   const u=s*.216,v=room.cameraDistance(x+u*dz,y-.31,z-u*dx,dx,dy,dz,limit);
   if(v>.72)limit=Math.min(limit,v)
  }
  return limit;
 };
 const vapour=Array.from({length:7},()=>ball(scene,0xffdcc2,0,1.84,-6.78,.035));
 const wisp=B.moving(scene,vapour,9);
 return (t,data,p)=>{
  for(const {sofa,pad} of cushions){
   const sink=p.chair===sofa?.054*p.rest:0;
   pad.position.y=.781-sink*.5;pad.scale.y=.241-sink
  }
  windows(t);display(t,data);hearth.intensity=8.91+.252*sin(t*3);
  vapour.forEach((v,i)=>{
   const u=(t*.596+i/7)%1;
   v.position.set(.313+(i%3)*.685+sin(7*u+i)*.086,1.799+u*.616,-6.79);v.scale.setScalar(.048*sin(PI*u));
  });wisp()
 };
}

// Tasse tenue à hauteur des yeux. Le chocolat et les guimauves partagent
// le même niveau, les deux parois laissent voir le fond après la dernière gorgée.
function AmberTasse(T,B,camera){
 const {PI,sin,cos,min,max}=Math,{damp}=SnowMotion;
 const {group,cyl,box,ball,ring,star,mesh}=B;
 const holder=group(camera),mug=group(holder),tea=group(mug);
 const berry=0xbb2444,ivory=0xffefd5,gold=0xfeb848;
 let qty=1;
 holder.visible=false;
 function shell(color,r1,r2){
  mesh(mug,new T.CylinderGeometry(r1,r2,.45,16,1,true),new T.MeshLambertMaterial({color,side:T.DoubleSide}),0,0,0);
 }
 shell(berry,.278,.225);shell(ivory,.258,.206);
 cyl(mug,ivory,0,-.213,0,.224,.036,1,16);
 for(const [color,y,r,t] of [[ivory,.225,.267,.059],[gold,.182,.276,.021],[gold,-.173,.232,.029]]){
  ring(mug,color,0,y,0,r,t).rotation.x=PI/2
 }
 ring(mug,berry,.396,.005,0,.112,.38);
 box(mug,berry,.308,.102,0,.099,.067,.083);
 box(mug,berry,.298,-.094,0,.112,.067,.083);
 star(mug,0,-.001,.261,.125);
 for(let s of [-1,1]){
  const trim=group(mug);trim.rotation.y=s*.52;
  star(trim,0,.04,.261,.043,ivory);
  star(trim,0,-.071,.248,.019,ivory);
  const hand=group(holder,s*(s>0?.439:.381),-.091,.082);hand.rotation.z=s*.67;
  cyl(hand,0xffe6bc,0,-.184,0,.117,.235,1.121,8);
  cyl(hand,0xfff3e3,0,-.093,0,.141,.066,1,8);
  ball(hand,0xffba8b,0,0,0,.138,.15,.142);
  ball(hand,0xffc092,-s*.079,.065,.094,.069,.081,.078)
 }
 // Motif émaillé au fond de la tasse. Une nouvelle tasse change le dessin.
 const palette={n:'#40243b',o:'#ed803e',a:'#ffb53d',c:'#fff8e0',p:'#fa9b92',r:'#c62650',v:'#167064',m:'#43af86'};
 const motifs=[
  ['.n........n.','.non....non.','.npnnnnnnpn.','.noorooroon.','noooroorooon','nonnnoonnnon','noncnccncnon','ncnnnccnnncn','npcccrrcccpn','.ncccnncccn.','..nnccccnn..','....nnnn....'],
  ['.....aa.....','....aaaa....','.....aa.....','....nvvn....','...nvrmvn...','..nvvmmvvn..','...nvmrvn...','..nvammmvn..','.nvmvvmvrvn.','nnnnnnnnnnnn','.....oo.....','....oooo....'],
  ['...nnnnnn...','...nnnnnn...','...rrrrrr...','.nnnnnnnnnn.','..nccccccn..','..ncnccncn..','..ncccooon..','..npccccpn..','...ncnncn...','..nrrrrrrn..','...nnrrnn...','.....rr.....'],
  ['...n.n.n....','...nanann...','...noooon...','..naaaaaan..','..naaanaann.','..naaaaaoon.','n..naaaonn..','nannoaaaan..','.naaaaaaaan.','.naaoooaaan.','..noooooon..','...nnnnnn...']
 ];
 const decals=motifs.map(rows=>B.paint(14,14,c=>rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
  if(palette[ch]){c.fillStyle=palette[ch];c.fillRect(i+1,j+1,1,1)}
 }))));
 const stamp=B.panel(mug,decals[0],0,-.191,0,.341,.341);stamp.rotation.x=-PI/2;
 let reveal=0,previous=0,design=0;
 const cocoa=cyl(tea,0x662327,0,0,0,1,.018,1,16);
 const marshmallows=Array.from({length:3},(_,i)=>box(tea,i===0?0xffb1b8:ivory,0,.031,0,.09,.062,.088,.1*i));
 const vapour=Array.from({length:8},()=>ball(tea,0xffebce,0,0,0,.02,.02,.02,false));
 const steam=B.moving(tea,vapour,1);
 return {show(t,dt,cups,holding,blend){
  holder.visible=blend>.018;
  if(!holder.visible){qty=1;reveal=previous=0;return}
  if(!cups&&previous===4){design=(design+1)%decals.length;stamp.material=decals[design]}
  previous=cups;
  reveal=damp(reveal,cups===4&&holding<.24?1:0,cups?8.7:14,dt);
  stamp.visible=reveal>.09&&qty<.021;
  const sip=sin(PI*max(0,min(1,1-holding/.684)));
  qty=damp(qty,1-cups*.25,9,dt);
  holder.position.set(-.018,-.131-.776*(1-blend)+.051*sip+.006*sin(2.24*t)+.107*reveal,-1.6+.608*sip+.253*reveal);
  holder.scale.setScalar(min(1,camera.aspect*1.45));
  holder.rotation.set(.473-.669*sip+1.018*reveal,.217+.045*sin(t*1.3)-.2*reveal,-.046+.037*sin(t*3));
  tea.position.y=-.192+.36*qty;tea.visible=qty>.013;
  cocoa.scale.x=cocoa.scale.z=.209+.044*qty;
  marshmallows.forEach((v,i)=>{
   const a=t*.22+i*2.094;
   v.position.set(.109*cos(a),.024+.007*sin(t*4+i),.109*sin(a));v.rotation.y=a;
  });
  vapour.forEach((v,i)=>{
   const u=(t*.751+i*.125)%1;
   v.position.set(.083*(i%2?1:-1)+.022*sin(7*u+i),.08+.41*u,.058*sin(3*u+i));
   v.scale.setScalar(.014*sin(PI*u)*qty)
  });steam()
 }};
}
