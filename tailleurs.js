'use strict';
// Corps articulé partagé par les deux hôtes. Le visage est peint à 64 px,
// les revers, la coiffure et les accessoires restent des volumes indépendants.
function AmberTailleur(T,B,parent,lady){
 const {group,mesh,box,cyl,ball,beam,ring,star,paint,panel,bake}=B;
 const {PI,sin,cos,abs,min,max}=Math;
 const root=group(parent),body=group(root),head=group(body,0,2.01,0),skull=group(head),coat=group(body);
 const ink=0x202136,sole=0x171629,lapel=lady?0xffefcf:0x36374d,suit=lady?0xf9dfbf:0x26263b,
  pants=lady?0x16465b:0x262538,skin=lady?0xffcca2:0xf2ab7b,ear=lady?0xe79273:0xbf624c,
  brass=0xbb702f,gold=0xffbc43,light=0xffec94,fir=0x116c71,green=0x4bdaca,wine=0x90263b,shirt=lady?fir:0xddfff4;
 // Mâchoire légèrement carrée, haut du crâne arrondi par quatre bandes.
 const rings=[[-.444,.134,.267],[-.387,.244,.347],[-.298,.313,.4],[-.09,.363,.4],[.132,.368,.4],[.261,.346,.393],[.398,.313,.34],[.498,.231,.23],[.55,.113,.121],[.564,.01,.017]];
 const loops=rings.map(([y,w,z])=>{
  const r=w*(lady?.975:1),q=z*.98;
  return [[-r,y,z],[r,y,z],[r*1.35,y,q*.53],[r*1.385,y,-q*.4],[r*.82,y,-q],[-r*.82,y,-q],[-r*1.385,y,-q*.4],[-r*1.35,y,q*.53]]
 });
 function patch(parent,color,pts){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(2),3));geo.computeVertexNormals();
  return mesh(parent,geo,color,0,0,0);
 }
 const sides=[],beard=[];
 for(let j=1;j<loops.length;j++)for(let i=0;i<8;i++){
  const a=loops[j-1],b=loops[j],k=(i+1)%8;
  (!lady&&j<=2?beard:sides).push(a[i],a[k],b[i],a[k],b[k],b[i]);
 }
 for(let i=1;i<7;i++){
  sides.push(loops[0][0],loops[0][i+1],loops[0][i]);
  const top=loops[loops.length-1];sides.push(top[0],top[i],top[i+1]);
 }
 patch(skull,skin,sides);if(!lady)patch(skull,0xb87a5d,beard);
 for(const s of [-1,1]){
  ball(skull,skin,.482*s,-.013,.018,.104,.157,.12);
  ball(skull,ear,.518*s,-.021,.096,.045,.086,.036);
  ball(skull,skin,.495*s,-.051,.115,.04,.05,.024);
  if(lady){
   ring(skull,gold,s*.507,-.176,.181,.076,.24);
   ball(skull,light,s*.5,-.106,.173,.035);

  }
 }
 ball(skull,skin,0,-.077,.4,lady?.053:.071,.069,lady?.053:.077);
 ball(skull,lady?0xffcfa8:0xffb77d,-.005,-.075,lady?.437:.45,.036,.034,.024);
 const locks=[];
 if(lady){
  const sand=0xc68851,straw=0xf6c572,honey=0xffdb88,shine=0xffe6a8;
  // Une section elliptique orientée le long de la mèche. Largeur et épaisseur
  // varient indépendamment pour passer de la raie aux pointes effilées.
  function lock(parent,points,base,glint,axis=[1,0,0]){
   const faces=[[],[]],basis=new T.Vector3(...axis);
   const p=points.map(a=>new T.Vector3(...a));
   let prev;
   for(let j=0;j<p.length;j++){
    const t=p[min(p.length-1,j+1)].clone().sub(p[max(j-1,0)]).normalize();
    const u=basis.clone().addScaledVector(t,-basis.dot(t)).normalize(),v=t.clone().cross(u);
    const loop=[];
    for(let k=0;k<8;k++){
     const a=PI*k/4;
     loop.push(p[j].clone().addScaledVector(u,points[j][3]*cos(a)).addScaledVector(v,points[j][4]*sin(a)).toArray())
    }
    if(prev)for(let k=0;k<8;k++){
     const m=(k+1)%8;
     faces[+(k===1&&j>1&&j<p.length-1)].push(prev[k],prev[m],loop[k],loop[k],prev[m],loop[m])
    }
    prev=loop
   }
   patch(parent,base,faces[0]);patch(parent,glint,faces[1])
  }
  // Calotte et sous-couche occultent le crâne entre les mèches en mouvement.
  ball(skull,straw,0,.322,-.071,.575,.343,.464);
  ball(skull,sand,0,-.079,-.279,.56,.67,.277);
  for(let i=-3;i<=3;i++){
   const k=i/3,z=-.483+.116*k*k;
   lock(skull,[[k*.081,.582,-.058,.064,.043],[k*.264,.564,z+.237,.124,.063],[k*.387,.425,z+.111,.139,.084],
    [k*.45,.168,z,.149,.106],[k*.462,-.203,z-.003,.148,.098],
    [k*.498,-.458,z+.041,.132,.075],[k*.486,-.655+.071*cos(i*4),z+.098,.084,.063],
    [k*.421,-.747+.068*cos(i*4),z+.153,.001,.001]],
    [0xe8a95c,straw,0xf6bc66][(i+3)%3],honey,[-1,0,0])
  }
  for(const s of [-1,1]){
   ball(skull,straw,s*.397,.228,-.064,.193,.309,.401);
   for(let j=0;j<4;j++){
    const z=.207-.144*j,edge=.517-.049*(j===3),len=.741+.043*sin(j*4+s)+.024*s;
    const g=group(head,0,.185,0);
    // Inclinaison vers le col et une pointe qui se retourne vers l'extérieur.
    lock(g,[[s*.108,.406,-.024,.065,.044],[s*.32,.362,z*.7,.103,.071],
     [s*.462,.251,z,.107,.081],[s*edge,.061,z,.101,.078],
     [s*(edge+.023),-.18,z-.034,.099,.063],
     [s*(edge+.012),-.363,z-.021,.096,.066],
     [s*(edge+.028),-.523,z+.043,.088,.062],
     [s*(edge+.019),-len+.056,z+.106,.073,.047],
     [s*(edge-.057),-len-.057,z+.137,.025,.02],
     [s*(edge-.12),-len-.081,z+.128,.001,.001]],
     [honey,0xf2bc69,straw,0xe9a760][j],j===0?shine:honey,[0,0,-s]);
    bake(g);locks.push(g)
   }
  }
  // La frange part d'une raie décentrée et suit le volume du front.
  const ends=[[-.48,-.081,.233],[-.497,.033,.316],[-.426,.078,.382],[-.369,.119,.431],[-.217,.16,.449],[-.186,.153,.456],[.031,.235,.426]];
  ends.forEach(([x,y,z],i)=>{
   const q=i/6,r=[.04,.04,.098,.172,.158,.22,.187][i];
   lock(skull,[[.079,.551,-.148,.063,.046],[.036+q*.134,.594,.03,.095,.041],
    [-.161+q*.391,.574,.218,.14,.054],
    [-.289+q*.54,.485+.01*q,.332+.059*q,.141,.04],
    [x+r+.072,y+.188,z+.015,.119,.036],
    [x+r,y+.105,z+.04,.091,.032],
    [x+r*.5,y+.042,z+.023,.051,.023],[x,y,z-.012,.001,.001]],
    [0xe8a860,0xfcc770,0xffd77e,0xf6bf65,0xffd585,0xfaca78,0xffd98b][i],i%2?honey:shine)
  });
  // Côté retenu par une barrette émaillée, oreille et anneau visibles.
  for(let j=0;j<3;j++){
   lock(skull,[[.154,.601,-.056,.059,.046],[.254+.027*j,.555,.178,.099,.062],
    [.345+.025*j,.43,.315-.071*j,.084,.067],[.435+.021*j,.287,.323-.034*j,.076,.056],
    [.478+.024*j,.144,.247-.022*j,.05,.045],[.485+.014*j,.043,.182,.002,.001]],
    j===0?honey:straw,shine,[.92,.17,-.37])
  }
  const pin=group(skull,.461,.221,.348);pin.rotation.set(-.124,.542,-.82);
  box(pin,brass,0,0,0,.212,.049,.043);
  box(pin,0x138483,0,.001,.021,.194,.039,.022);
  for(const x of [-.074,.074])ball(pin,light,x,.001,.038,.02);
  star(pin,0,0,.042,.063,0xffdd72);
 }else{
  // Deux petites facettes claires donnent sa forme au front sans texture photo.
  ball(skull,0xf6af7c,-.139,.4,.333,.086,.026,.014).rotation.z=.147;
 }
 bake(skull);
 const mat=paint(64,48,()=>{});panel(head,mat,0,-.046,.403,.8,.613);
 const c=mat.map.image.getContext('2d');let last='';
 function face(blink,say,fear,pain,eyes,smile){
  const k=[blink,say,fear,pain,eyes,smile].join();
  if(k===last)return;last=k;c.clearRect(0,0,64,48);
  const brow=lady?'#955333':'#39202a',line='#3e2032';
  const r=(x,y,w,h,col=line)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  for(const s of [-1,1]){
   const x=32+14*s,raise=s===1&&!lady&&!pain?2:0;
   for(let j=-2;j<=2;j++){
    r(x+s*j*3-2,(lady?7:9)+Math.abs(j)+(fear?j:lady?0:-j)-raise,4,lady?2:3,brow);
   }
   if(!blink&&!fear){
    r(x-8,16,16,7,'#ffefe1');r(x-6,15,12,9,'#ffefe1');
    const u=x+eyes;
    r(u-5,15,10,8,lady?'#286893':'#673126');r(u-3,15,6,7,'#211926');
    r(u-3,21,6,2,lady?'#65ccda':'#a75e38');r(u-3,16,3,3,'#fff9e0');
    r(x-7,14,14,2);r(x+s*7-2,15,4,2);r(x-8,16,2,2);
    if(lady){r(x+s*8-1,13,3,2);r(x+8*s,12,2,1)}
    r(x-5,24,10,1,brow);
   }else{r(x-7,19,14,2);r(x+s*5-2,17,4,2)}
   r(x+s*3-4,26,8,lady?2:1,lady?'#f68d77':'#c96d4f');
   if(!lady)for(let j=0;j<16;j++){
    const u=j*13%9,v=(j*j+7*j+u)%9;
    if(v+u>5)r(32+s*(16+u),31+v,1,1,'#ab6854')
   }
  }
  if(!lady){
   for(let j=0;j<10;j++)r(22+2*j,29+Math.floor(Math.abs(4.5-j)/3),2,2,'#935036');
   for(let j=0;j<13;j++)r(20+2*j,39+(j*7%3),1,1,'#b57650')
  }
  const happy=smile&&!pain&&!fear;
  if(say||fear){
   r(25,33,14,6);r(27,32,10,8);r(27,33,10,2,'#fff5cd');r(29,38,7,2,'#f16967')
  }else{
   r(24,34,16,2,lady?'#ac3b47':line);
   for(const s of [-1,1])r(31+s*8,happy?32:pain?36:34,3,2,lady?'#b34542':line);
   if(happy&&lady){r(25,33,14,2,'#fff7dd');r(27,36,10,1,'#e76469')}
   else r(28,37,8,1,lady?'#eb8064':'#ac5b43');
  }
  mat.map.needsUpdate=true;
 }
 // Pieds, poignets et plis du costume.
 cyl(coat,skin,0,1.627,0,.175,.28,1.1,10);
 const vest=cyl(coat,suit,0,1.237,0,lady?.352:.337,.744,lady?1.03:1.207,10);vest.scale.z=.267;
 cyl(coat,suit,0,.942,0,.385,.166,.9,10).scale.z=.285;
 box(coat,shirt,0,1.449,lady?.253:.286,.26,.31,.042);
 if(!lady)patch(coat,0xd7f2eb,[[-.183,1.595,.323],[0,1.24,.317],[.183,1.595,.323]]);
 for(const s of [-1,1]){
  ball(coat,suit,s*.328,1.461,.002,.147,.147,.196);
  box(coat,lapel,s*.136,1.376,.312,.093,.481,.05,-s*.49);
  box(coat,lapel,s*.212,1.504,.297,.151,.117,.062,s*.42);
  box(coat,lady?0xe7b08a:0x151825,s*.224,1.032,.225,.147,.054,.072,s*.05);
  box(coat,lady?0xfffbdf:shirt,s*.096,1.557,.307,.106,.112,.058,-s*.583);
  if(lady)for(let j=0;j<2;j++)ball(coat,gold,s*.115,1.156-j*.134,.27,.037,.037,.024);
 }
 if(lady){
  cyl(coat,fir,0,1.594,0,.212,.118,1.026,10);
  ball(coat,green,-.195,1.532,.349,.067);
  ball(coat,gold,-.195,1.531,.394,.033);
  for(const s of [-1,1])box(coat,s<0?fir:green,-.207+s*.048,1.426,.352,.073,.245,.044,s*.384);
  star(coat,.208,1.481,.342,.065);
 }else{
  box(coat,wine,0,1.401,.333,.077,.259,.017);
  box(coat,0xc33c42,0,1.275,.334,.054,.054,.017,PI/4);
  box(coat,0xc74348,0,1.543,.349,.089,.089,.051,PI/4);
  box(coat,gold,0,1.371,.356,.108,.014,.017);
  box(coat,0xfff9d1,.252,1.376,.237,.11,.082,.043,.425);
  box(coat,ink,.258,1.343,.251,.153,.034,.051);
  for(let j=0;j<2;j++)ball(coat,brass,0,1.147-j*.134,.271,.029);
 }
 bake(coat);
 const arms=[],feet=[],up=new T.Vector3(0,1,0),v=new T.Vector3(),temp=new T.Vector3();
 for(const s of [-1,1]){
  const hand=group(body),elbow=new T.Vector3(),shoulder=new T.Vector3(.364*s,1.454,.003);
  ball(hand,skin,0,0,0,.122,.136,.128);ball(hand,skin,-s*.093,.008,.069,.061,.077,.064);
  for(let k=0;k<3;k++)ball(hand,skin,s*(k-1)*.056,-.052,.067,.039,.056,.044);
  const cuff=group(body);cyl(cuff,shirt,0,0,0,.098,.097,1,8);
  cyl(cuff,suit,0,.063,0,.116,.082,1,8);
  if(s===1){
   cyl(cuff,gold,0,-.035,0,.106,.056,1,10);
   ball(cuff,brass,.012,-.037,.094,.056,.059,.028);
   ball(cuff,ink,.012,-.037,.108,.043,.045,.025);box(cuff,light,.012,-.03,.132,.007,.038,.007,-.54)
  }else ball(cuff,gold,-.111,.044,.032,.022);
  bake(hand);bake(cuff);
  const link=(p,col,w,r)=>cyl(p,col,0,0,0,w,1,r,8);
  arms.push({s,hand,elbow,shoulder,cuff,upper:link(body,suit,.123,1.105),lower:link(body,suit,.102,1.162)});
  const shoe=group(root);
  box(shoe,sole,0,.063,-.075,.209,.107,.166);
  ball(shoe,sole,0,.069,.106,.165,.072,.237);
  ball(shoe,lady?0x29304a:0x372430,0,.13,.073,.158,.121,.254);
  box(shoe,lady?gold:0x65443e,0,.209,.165,.172,.037,.071);
  box(shoe,lady?light:0x9a6b55,-.043,.171,.256,.068,.017,.029);
  bake(shoe);
  feet.push({s,shoe,knee:new T.Vector3(),hip:new T.Vector3(),ankle:new T.Vector3(),thigh:link(root,pants,.15,1.12),calf:link(root,pants,.14,1.034)});
 }
 const accessory=group(body),device=group(body);
 if(!lady){
  box(accessory,0x633333,0,0,0,.196,.413,.531);
  box(accessory,0xa0502a,0,.08,0,.21,.182,.552);
  for(const s of [-1,1]){
   box(accessory,0x743420,0,.003,.163*s,.224,.4,.047);
   box(accessory,gold,-.114,.042,.163*s,.022,.09,.061);
   box(accessory,0x462139,0,.247,.101*s,.061,.086,.057)
  }
  box(accessory,0x462139,0,.293,0,.066,.049,.245);box(accessory,gold,-.116,.114,0,.018,.066,.065).rotation.x=.74;
 }
 box(device,ink,0,0,0,lady?.458:.207,.316,.044);
 box(device,lady?0x267481:0x5173a1,0,.006,-.025,lady?.407:.176,.268,.012);
 for(let j=0;j<6;j++)box(device,j===2?0xf44f4f:green,(j-2.5)*(lady?.059:.026),-.05+.012*j,-.036,lady?.037:.019,.03+j*.021,.009);
 box(device,gold,0,0,.027,.077,.077,.014,PI/4);
 bake(accessory);bake(device);
 // Les accessoires suivent les poignets. Ils ne sont affichés que le temps
 // du geste, y compris si Amber s'approche en cours d'animation.
 const cup=group(body),steam=[],trinket=group(body),pen=group(body),spark=group(body);
 const china=lady?0x0d827c:0xfff0cc;
 cyl(cup,china,0,0,0,.087,.174,1.27,12);
 cyl(cup,gold,0,.079,0,.111,.019,1,12);
 cyl(cup,0x522334,0,.09,0,.097,.007,1,12);
 cyl(cup,brass,0,-.085,0,.078,.016,1,12);
 ring(cup,china,.126,.001,0,.064,.305);
 star(cup,0,-.002,.102,.049,lady?0xffde68:0xc67632);
 bake(cup);
 for(let i=0;i<3;i++)steam.push(box(body,0xffefd7,0,0,0,.02,.02,.02,0,false));
 if(lady){
  // Carnet à spirales avec signet et plume dorée.
  box(trinket,fir,0,0,0,.402,.36,.055);
  box(trinket,0xffefcf,0,.002,-.027,.387,.347,.026);
  box(trinket,0x178489,0,0,.032,.346,.303,.012);
  box(trinket,wine,.111,-.164,.036,.035,.119,.017);
  box(trinket,gold,-.004,.012,.042,.098,.098,.009,PI/4);
  star(trinket,-.004,.015,.05,.058,0xfff2ae);
  for(let j=0;j<5;j++)ring(trinket,gold,-.167+j*.083,.18,0,.044,.274).rotation.y=PI/2;
  beam(pen,0x34263e,[-.17,-.064,.045],[.172,.132,-.068],.037);
  beam(pen,gold,[-.188,-.074,.052],[-.139,-.047,.034],.024);
  beam(pen,gold,[.119,.101,-.051],[.174,.133,-.068],.042);
  bake(pen)
 }else{
  cyl(trinket,brass,0,0,0,.112,.043,1,12).rotation.x=PI/2;
  cyl(trinket,gold,0,0,0,.098,.048,1,12).rotation.x=PI/2;
  for(const s of [-1,1]){
   box(trinket,light,0,0,s*.029,.094,.094,.01,PI/4);
   box(trinket,gold,0,0,s*.036,.046,.046,.01,PI/4)
  }
  star(spark,0,0,0,.095,0xfff4bf)
 }
 bake(trinket);
 const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
 function idleProps(t,sip,lift,flip,arc,notes){
  const right=arms[1].hand.position;
  cup.visible=sip>.015;
  if(cup.visible){
   cup.position.copy(right);cup.position.x-=.162*sip;cup.position.y+=.058*sip;
   cup.rotation.x=-lift*.56;cup.scale.setScalar(sip)
  }
  steam.forEach((v,j)=>{
   const a=(t*1.37+j/3)%1;
   v.visible=sip>.45&&lift<.86;
   if(!v.visible)return;
   v.position.copy(cup.position);
   v.position.x+=.048*sin(PI*3*a+j);v.position.z+=.044*cos(t*4+j);
   v.position.y+=.109+.253*a;
   v.rotation.z=a*3;v.scale.setScalar(.032*sip*sin(PI*a)*(1-lift))
  });
  const held=lady?notes:flip;
  trinket.visible=held>.016;pen.visible=trinket.visible&&lady;spark.visible=false;
  if(!trinket.visible)return;
  trinket.scale.setScalar(held);
  if(lady){
   trinket.position.copy(arms[0].hand.position);
   trinket.position.add(temp.set(.122,.091,.088).multiplyScalar(notes));
   trinket.rotation.set(.772,-.08,-.099);
   pen.position.copy(right);pen.scale.setScalar(notes)
  }else{
   const a=4*arc*(1-arc);
   trinket.position.copy(right);
   trinket.position.add(temp.set(.177*a,.135+a*1.036,.077).multiplyScalar(flip));
   trinket.rotation.set(arc*4*PI-.27,.4*sin(arc*PI),.132);
   if(a>.86){
    spark.visible=true;spark.position.copy(trinket.position);spark.position.add(temp.set(.085,.096,.033));
    spark.scale.setScalar(ease((a-.86)/.14)*flip);spark.rotation.z=arc*PI*.5
   }
  }
 }
 function link(m,a,b){
  v.subVectors(b,a);m.scale.y=v.length()+.045;m.position.copy(a).lerp(b,.5);
  m.quaternion.setFromUnitVectors(up,v.normalize());
 }
 function pose(t,{gait=0,walk=0,guard=0,hit=0,hurt=0,talk=0,beat=0,wave=0,read=0,check=0,dance=0,gesture='',mix=0,phase=0}={}){
  const sip=gesture==='coffee'?mix:0,fix=gesture==='fix'?mix:0;
  const think=gesture==='think'?mix:0,notes=gesture==='notes'?mix:0,flip=gesture==='flip'?mix:0;
  const lift=ease((phase-.16)*4.8)*ease((.88-phase)*4.7);
  const arc=max(0,min(1,(phase-.28)*2.5)),flight=4*arc*(1-arc);
  const flick=Math.exp(-((phase-.29)**2)*560)-.6*Math.exp(-((phase-.68)**2)*680);
  const adjust=.5-.5*cos(phase*PI*4);
  const write=sin(phase*PI*5.7),scribble=sin(phase*PI*29);
  const grin=(think+fix)*ease((phase-.64)*5);
  const u=t*PI*2,rock=sin(u),step=cos(u),sway=sin(2*u);
  const x=dance*rock*.22,dy=.018*sin(t*3.1)+.045*walk*abs(sin(gait))-.697*guard+dance*(.079*abs(sway)-.035);
  body.position.set(x,dy,0);body.rotation.set(.145*guard-.13*hit+.037*beat+.073*read,.242*dance*rock,walk*.028*sin(gait)-dance*.113*rock);
  head.rotation.x=.033*sin(t*3.5)-.08*beat+.143*guard+.232*check+.167*read+.156*dance*step;
  head.rotation.y=(.143*sin(t*1.35)-.119*hit)*(1-talk)+.44*dance*rock+.15*check;
  head.rotation.z=-.048*sin(2.6*t)-.096*talk+.115*dance*sway;
  head.rotation.x+=sip*(.195-.257*lift)+.28*notes+.223*fix*(lady?-.43:1)+(.176-.433*flight)*flip+think*(-.174+.129*grin*sin(phase*PI*7));
  head.rotation.z+=.133*think-.112*fix-.046*notes;
  head.rotation.y+=.36*flip+.142*sip-.204*think-.178*notes;
  body.rotation.y+=.093*think+.084*fix-.122*notes;
  body.rotation.z+=.035*think-.033*flip;
  for(let i=0;i<locks.length;i++){
   locks[i].rotation.z=.023*sin(t*4.3+i)+.056*walk*cos(gait)-.099*hit+(i>=4?.056*fix*adjust:0);
   locks[i].rotation.x=.039*cos(t*3+i)-head.rotation.x*.37;
  }
  const glance=Math.round(sin(1.7*t)+flip+notes*.7*write-think);
  face(t%3.23<.122||hit>.62||sip*lift>.88,beat>.21,guard>.36,hurt>0,glance,lady||wave>.45||dance>0||grin>.68||flip*flight>.73);
  for(const a of feet){
   const {s,shoe,knee,hip,ankle}=a,k=sin(gait)*s;
   const lift=walk*.144*max(0,k)+dance*.175*max(0,step*s);
   shoe.position.set(s*(.19+.166*guard+dance*.126)+dance*rock*.075,lift,.217*walk*s*cos(gait)+guard*.117+dance*.188*s*step);
   shoe.rotation.set(-lift*.98,s*.166+.267*rock*dance,.11*s*dance);
   hip.set(x+.181*s,.934+dy,.012);
   ankle.copy(shoe.position);ankle.y+=.171;
   knee.copy(hip).lerp(ankle,.5);knee.z+=.049+.329*guard+lift*.78+.086*dance;knee.x+=s*.114*guard;
   knee.y+=.158*guard;
   link(a.thigh,knee,hip);link(a.calf,ankle,knee);
  }
  for(const a of arms){
   const {s,hand,elbow,shoulder,cuff,upper,lower}=a,up=s>0?wave:0;
   const tilt=.098*sin(6*t+s)+.125*beat;
   hand.position.set(s*(.473+.061*walk-.145*talk+.143*up+.116*up*sin(t*16)),.928+.033*sin(t*3+s)+talk*(.288+tilt)+.873*up,.106-.22*walk*s*cos(gait)+.247*up+.283*talk);
   if(s===1)hand.position.lerp(temp.set(.05,1.303,.442),check);
   hand.position.lerp(temp.set(s>0?.177:-.151,s>0?1.248:1.324+.034*sin(t*12),.525),read*(lady||s===1?1:.86));
   if(notes){
    if(s===1)hand.position.lerp(temp.set(.092+.053*write+.013*scribble,1.416+.025*scribble,.512+.021*scribble),notes);
    else hand.position.lerp(temp.set(-.244,1.244,.534),notes)
   }
   if(s===1){
    if(sip)hand.position.lerp(temp.set(.443-lift*.249,1.311+lift*.406,.606-.059*lift),sip);
    if(flip)hand.position.lerp(temp.set(.55+.049*flick,1.265+.167*flick,.421+.046*flick),flip);
    if(think)hand.position.lerp(temp.set(.121+.028*adjust,1.573+.015*adjust,.414),think);
    if(fix&&lady)hand.position.lerp(temp.set(.611+.03*adjust,2.139+.085*adjust,.372-.074*adjust),fix);
    if(fix&&!lady)hand.position.lerp(temp.set(.041-.022*adjust,1.39+.112*adjust,.446),fix)
   }
   hand.position.lerp(temp.set(s*(.606+.211*step*s),1.457+.591*rock*s,.361+.239*step*s),dance);
   hand.position.lerp(temp.set(s*.428,2.25,.331),guard);
   hand.rotation.set(-.51*talk-.43*guard-.235*read,0,-s*.412*talk+.217*up*cos(t*15)+s*.28*dance);
   elbow.set(s*(.469+.078*up+.212*dance),1.115+.262*up-.048*walk*sin(gait)*s+.101*talk+.317*dance+.103*read,.025+.31*talk+.214*up+.043*read+.047*check-.09*walk*s*cos(gait));
   if(notes)elbow.lerp(temp.set(s*.451,1.119,.276),notes);
   if(s===1){
    if(sip)elbow.lerp(temp.set(.545,1.139+.175*lift,.295+.109*lift),sip);
    if(flip)elbow.lerp(temp.set(.498,1.059+.05*flick,.113),flip);
    if(think)elbow.lerp(temp.set(.442,1.16,.306),think);
    if(fix)elbow.lerp(lady?temp.set(.735,1.632,.326):temp.set(.423,1.155,.287),fix)
   }
   elbow.lerp(temp.set(s*.612,1.619,.368),guard);
   link(upper,elbow,shoulder);link(lower,hand.position,elbow);
   cuff.position.copy(hand.position).lerp(elbow,.297);cuff.quaternion.copy(lower.quaternion);
  }
  idleProps(t,sip,lift,flip,arc,notes);
  accessory.visible=!lady&&!dance&&guard<.2&&talk<.46&&read<.04;
  accessory.position.copy(arms[0].hand.position);accessory.position.y-=.302;accessory.rotation.x=.153*walk*sin(gait);
  device.visible=read>.16;device.scale.setScalar(read);device.position.set(.03,1.367,.548);device.rotation.set(-.37,.061,.037*sin(t*4));
 }
 pose(1);return {root,head,pose};
}

function AmberPatron(T,B,scene,room,audio,fx,lady){
 const {min,max,sin,cos,hypot,atan2,exp}=Math,{angle,damp}=SnowMotion;
 const {root,head,pose}=AmberTailleur(T,B,scene,lady),top=new T.Vector3();
 const shade=AmberPatine(T,B)(root,0,.033,0,1.553,1.063,0x310f28,.62);
 const n={x:0,z:0,y:0,face:0,sitting:0,guard:0};
 const distance=p=>hypot(n.x-p.x,n.z-p.z);
 const route=lady?[[2.71,2.04],[3.385,-.826],[2.25,-2.62],[0,-2.47],[-3.146,-1.23],[-3.23,1.931],[-2.477,3.54],[.423,4.007]]
                  :[[-1.503,1.907],[-2.586,-.339],[-3.201,-2.831],[.087,-2.401],[3.147,-2.395],[3.7,1.655],[1.73,3.675]];
 let idle=3,index=0,gait=0,walk=0,age=0,guard=0,hit=0,hurt=0,stun=0,hits=0,gap=0,vx=0,vz=0,wave=0,talk=0,read=0,check=0;
 // Une pioche sans répétition entre deux arrêts. Le premier geste se voit
 // dès l'entrée et le suivant est remélangé une fois la série terminée.
 const moves=['read','check','coffee','fix','think',lady?'notes':'flip'];
 const bag=[];let gesture='',duration=0,mix=0;
 function choose(durationSec){
  if(!bag.length)bag.push(...moves);
  let k=Math.floor(Math.random()*bag.length);
  if(bag[k]===gesture&&bag.length>1)k=(k+1)%bag.length;
  gesture=bag.splice(k,1)[0];duration=idle=durationSec;mix=age=0
 }
 const clear=(x,z)=>!room.near(x,z).some(o=>o.top>.19&&room.intersect(o,x,z,.416));
 function reset(){
  Object.assign(n,{x:route[0][0],z:route[0][1],face:lady?-.57:.42,guard:0});
  bag.length=0;choose(3.76);
  root.position.set(n.x,0,n.z);index=gait=walk=age=guard=hit=hurt=stun=hits=gap=vx=vz=wave=talk=read=check=0;
 }
 function reachable(p){
  const d=distance(p)||.01;
  return !stun&&!n.guard&&p.grounded&&!p.smash&&d<3.12&&p.y<1.53&&room.cameraDistance(p.x,p.y+1.45,p.z,(n.x-p.x)/d,-p.y/d,(n.z-p.z)/d,d)>=d-.44
 }
 function tick(p,t,dt,chat){
  const fall=v=>max(0,v-dt),d=distance(p);
  stun=fall(stun);n.guard=fall(n.guard);hurt=fall(hurt);hit=max(0,hit-dt*3);gap=fall(gap);wave=fall(wave);age+=dt;
  const near=d<3.094,chatting=chat.active,free=!stun&&!wave&&!chatting;
  let moving=false,turn=n.face;
  if(free&&!near){
   idle=fall(idle);
   if(!idle){
    const target=route[(index+1)%route.length],dx=target[0]-n.x,dz=target[1]-n.z;
    const dist=hypot(dx,dz),step=min(dist,dt*(lady?1.624:1.476)),f=step/(dist||1);
    const x=n.x+dx*f,z=n.z+dz*f;
    if(clear(x,z)){n.x=x;n.z=z;gait+=step*4.51;turn=atan2(dx,dz);moving=true}
    if(!moving||dist<=step+.003){index=(index+1)%route.length;choose(3.4+Math.random()*1.47)}
   }else turn=sin(index*1.77)*.95;
  }else if(!stun)turn=atan2(p.x-n.x,p.z-n.z);
  if(clear(n.x+vx*dt,n.z))n.x+=vx*dt;
  if(clear(n.x,n.z+vz*dt))n.z+=vz*dt;
  vx*=exp(-dt*7);vz*=exp(-dt*7);
  n.face+=angle(turn-n.face)*(1-exp(-dt*10));
  n.y=Math.abs(n.x)<1.76?.037:0;
  root.position.set(n.x,n.y,n.z);root.rotation.y=n.face;shade.scale.x=1.5+guard*.29;
  // Une interruption range les accessoires. Après la rencontre, ne pas
  // reprendre un lancer de pièce ou une gorgée au milieu du mouvement.
  if((near||!free)&&idle&&age>.45&&mix<.035&&idle<duration-.4){idle=duration;age=0}
  const demo=free&&!near&&!moving&&age>.25&&idle>.383;
  guard=damp(guard,+!!n.guard,n.guard?14:7,dt);walk=damp(walk,+moving,14,dt);
  const phase=1-idle/duration;
  mix=damp(mix,+demo,stun?19:9,dt);
  read=gesture==='read'?mix:0;
  check=gesture==='check'?mix:0;
  talk=damp(talk,+(chatting&&!chat.amber),11,dt);
  const beat=chatting&&chat.portoSpeaking&&!chat.amber?chat.syllable:0;
  pose(t,{gait,walk,guard,hit,hurt,talk,beat,wave:sin(Math.PI*wave/1.49)*(lady?1:.743),read,check,gesture,mix,phase});
 }
 function impact(p,slam){
  const dx=n.x-p.x,dz=n.z-p.z,l=distance(p)||.001,k=slam?.86:p.power;
  if(l>(slam?2.45:1.85+k*.66+(p.strikeAir?.2:0))||!slam&&(sin(p.face)*dx+cos(p.face)*dz)/l<.4||p.y+(p.strikeAir?.54:.9)>2.58-.7*guard)return false;
  if(room.cameraDistance(p.x,p.y+.94,p.z,dx/l,0,dz/l,l)<l-.57)return false;
  hits=gap?hits+1:1;gap=1.32;
  const heavy=hits>=3||k>=.68;
  if(heavy)n.guard=2.76;
  vx=dx/l*(1.9+3.6*k);vz=dz/l*(1.9+3.6*k);hit=1;hurt=heavy?4.23:2.41;stun=max(stun,heavy?3.18:.81);
  audio.fx('portoHurt',heavy);fx.event('portoHit',heavy,{x:n.x-dx/l*.45,y:1.1-.37*guard,z:n.z-dz/l*.45,face:n.face},room);
  return true;
 }
 reset();
 return {name:lady?'Dorothée':'Alexandre',office:lady?'bourse':'bureau',n,reset,tick,impact,distance,reachable,
  finish(){choose(3.74);wave=lady?1.49:.86},headTop:()=>head.localToWorld(top.set(0,.61,0)),
  bounce(){hit=1;hurt=1.7;audio.fx('back')},greet(){if(!stun)wave=1.49}};
}
