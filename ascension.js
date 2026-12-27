'use strict';
// L’échelle et les deux battants ont le même axe que l’ouverture dans le plafond.
// La cinématique ne possède jamais la commande de montée.
function AmberAscension(T,B,hall,quest,camera,audio,hooks){
 const {root,doors,sparks,seal}=hall;
 const {group,ball,stone,cyl,band,box,beam,ring,star,bake,mat,facet}=B;
 const {PI,sin,cos,min,max,hypot,atan2,abs,exp}=Math,TAU=PI*2;
 const V=(...v)=>new T.Vector3(...v),up=V(0,1,0),ice=0x9feaff,gold=0xffcb65,neon=0x9f87ff;
 const sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x)),smooth=x=>sat(x)**3*(10+sat(x)*(-15+6*sat(x)));
 const E=(u,start,len)=>ease((u-start)/len),rng=B.rng(457),un=c=>mat(c,false);
 const violet=0x70519f,light=0x62f6ff,cream=0xffefa8,navy=0x30264b,brass=0xb36934;
 // Échelle au bord de la trappe. La face de montée donne sur le feu.
 const railZ=2.38,climbZ=railZ-.482,center=V(0,2.497,railZ),top=10.098,spacing=.416,height=12.88;
 const ladderBody=hall.room.add(0,railZ,.764,.089,-3.3,-3,0,false,'wood');
 const world=group(root),stair=group(world,0,0,railZ),portal=group(world,0,height,0);
 stair.rotation.y=PI;
 const slot={x:-1.417,z:1.449,y:0,lift:11.816,kind:'vault',j:5};
 const cup={a:0,plinth:{x:-1.607,y:0,z:2.347,lift:3.06,kind:'trophy',j:5}};
 const pedestal=group(world,cup.plinth.x,0,cup.plinth.z),crown=group(pedestal,0,1.31,0);
 const plinth=group(pedestal);
 for(const [r,y,h,col] of [[.52,.118,.218,0x483958],[.46,.267,.102,gold],[.37,.751,.93,0x352e53],[.5,1.194,.126,neon],[.48,1.26,.072,gold]])cyl(plinth,col,0,y,0,r,h,1,8);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  box(plinth,gold,.354*sin(a),.738,.354*cos(a),.045,.76,.045);
 }
 // La tablette des étoiles. Les deux faces restent lisibles en faisant
 // le tour de l'échelle, le ruban enserre le pied du chocolat.
 cyl(crown,brass,0,.051,0,.357,.101,.95,10);
 cyl(crown,gold,0,.102,0,.343,.066,.83,10);
 cyl(crown,gold,0,.181,0,.244,.126,.61,10);
 facet(crown,0x401c29,0,.831,0,.731,1.146,.117,'bevel',.07);
 facet(crown,0x452a70,0,.356,0,.778,.283,.317,'bevel',.109);
 for(const y of [.23,.482])facet(crown,gold,0,y,0,.796,.041,.333,'bevel',.12);
 for(const side of [-1,1]){
  const face=group(crown);
  if(side<0)face.rotation.y=PI;
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const x=(i-1)*.236,y=.616+.223*j;
   // Rainure sombre, bords biseautés et petit reflet de chocolat tempéré.
   facet(face,0x702e25,x,y,.078,.224,.057,.212,'plinth',.103).rotation.x=PI/2;
   facet(face,0xa34b2b,x,y,.118,.185,.047,.174,'bevel',.12).rotation.x=PI/2;
   box(face,0xe68c52,x-.019,y+.065,.143,.107,.013,.008);
  }
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.126,h=[.097,.071,.032,.046,.078,.104][i];
   box(face,i%2?gold:0xffe6a3,x,.499+h*.5,.151,.126,h,.027)
  }
  for(const s of [-1,1]){
   box(face,neon,s*.262,.354,.161,.204,.023,.012);
   star(face,s*.242,.353,.176,.052,cream)
  }
  cyl(face,brass,0,.355,.175,.157,.053,1,10).rotation.x=PI*.5;
  cyl(face,gold,0,.355,.203,.144,.019,.88,10).rotation.x=PI*.5;
  cyl(face,navy,0,.355,.216,.107,.015,1,10).rotation.x=PI*.5;
  star(face,0,.355,.226,.098,cream);
  // Deux rameaux d'or recourbés de chaque côté de la tablette.
  const sprig=group(crown);
  if(side<0)sprig.rotation.y=PI;
  beam(sprig,gold,[.283,.245,0],[.495,.417,0],.04);
  beam(sprig,gold,[.495,.404,0],[.546,.773,0],.032);
  for(let i=0;i<4;i++){
   const x=.49+.017*i,y=.449+.101*i;
   stone(sprig,i%2?gold:0xeea039,x+.058,y,0,.046,.113,.036).rotation.z=-.852;
   stone(sprig,gold,x-.045,y+.055,0,.043,.095,.032).rotation.z=.634
  }
  stone(sprig,gold,.541,.864,0,.051,.131,.04).rotation.z=.074
 }
 bake(plinth);bake(crown);
 const cupBase=hall.room.add(cup.plinth.x,cup.plinth.z,.507,0,-3.15,-3,0,true,'stone');
 // Une victoire sans dégâts dore les trois carrés du haut, juste
 // sous le titre dans la vue d'inspection.
 const perfect=group(crown,0,1.285,0);
 for(const side of [-1,1]){
  const face=group(perfect);
  if(side<0)face.rotation.y=PI;
  for(let i=-1;i<=1;i++)star(face,i*.236,0,.151,i?.058:.076,i?0xffefb5:gold)
 }
 bake(perfect);
 // Une ouverture de 6,9 unités. Les bagues chevauchent la roche et la
 // feuillure est assez profonde pour que les portes s’y escamotent.
 const rim=group(portal),aperture=group(portal),leaves=[],ornaments=group(portal);
 function collar(g,r,w,y,c){
  const band1=band(g,c,0,y,0,r,w,0,TAU,56);
  band1.rotation.x=PI/2
 }
 for(const [r,w,y,c] of [[4.83,2.52,.194,navy],[4.47,.38,-.068,brass],[4.27,.079,-.124,gold],
    [3.824,.773,-.223,0x4c4272],[3.768,.061,-.269,un(cream)],[3.14,.127,-.36,brass],[3.036,.084,-.417,un(ice)],
    [2.91,.121,-.426,0x564856],[2.809,.12,-.416,gold]])collar(rim,r,w,y,c);
 for(let i=0;i<32;i++){
  const a=i*TAU/32,g=group(rim,sin(a)*3.377,0,cos(a)*3.377);g.rotation.y=a;
  facet(g,i%2?0x655078:0x544567,0,-.076,0,.634,.342,.748,'bevel');
  box(g,brass,0,-.274,0,.199,.158,.236,PI*.25);
  ball(g,un(i%4?cream:light),0,-.364,0,.071);
  if(i%2===0){
   const b=group(rim,4.49*sin(a),0,4.49*cos(a));b.rotation.y=a;
   facet(b,0x352e49,0,.046,0,1.78,.53,1.23,'bevel');
   box(b,0xb88759,0,-.23,-.196,.102,.056,.746);
  }
  for(const s of [-1,1])box(g,navy,s*.311,-.253,0,.039,.037,.582);
 }
 for(let i=0;i<5;i++){
  const a=i*TAU/5,g=group(ornaments,3.98*sin(a),-.321,3.98*cos(a));g.rotation.y=a;
  facet(g,brass,0,0,0,.942,.178,.786,'bevel').rotation.y=PI/4;
  facet(g,un(doors[i].color),0,-.112,0,.71,.169,.644,'gem').rotation.y=PI/4;
  box(g,un(cream),0,-.208,0,.529,.042,.087)
 }
 bake(rim);bake(ornaments);
 for(const side of [-1,1]){
  const panel=group(portal),face=group(panel);
  const a=side<0?PI/2:PI*1.5;
  for(let i=0;i<17;i++){
   const x=(i+.5)*.177,w=Math.sqrt(max(.01,3.032**2-x*x));
   box(face,i%2?0x463252:0x443c5f,x*side,.075,0,.18,.227,2*w);
  }
  const cap=band(face,brass,0,-.083,0,2.699,.151,a,PI,32);cap.rotation.x=PI/2;
  for(const [r,w,col] of [[2.531,.033,un(cream)],[2.299,.204,violet],[1.49,.118,brass]]){
   const arc=band(face,col,0,-.126,0,r,w,a,PI,32);arc.rotation.x=PI/2
  }
  for(let j=0;j<7;j++){
   const t=(.5+j)*PI/7;
   const o=group(face,side*sin(t)*1.865,-.086,cos(t)*1.865);o.rotation.y=side*t;
   box(o,gold,0,-.03,0,.126,.118,.417);
   box(o,un(light),0,-.111,.01,.054,.072,.237);
  }
  box(face,brass,.108*side,-.153,0,.135,.27,5.388);
  box(face,gold,.135*side,-.287,0,.047,.049,5.364);
  for(const s of [-1,1])for(let i=0;i<3;i++)ball(face,cream,side*.116,-.323,s*(1.72+i*.417),.057);
  bake(face);leaves.push({side,panel})
 }
 const lock=group(portal,0,-.317,0),dial=group(lock),face=group(dial);
 lock.rotation.y=1.142;
 face.rotation.x=PI/2;
 cyl(face,0x261939,0,0,0,1.318,.302,1,12).rotation.x=PI/2;
 ring(face,brass,0,0,.179,1.23,.185);
 ring(face,un(gold),0,0,.314,1.126,.065);
 ring(face,un(0xffefb5),0,0,.173,.837,.025);
 for(const side of [-1,1])star(face,.816*side,-.13,.387,.149,cream);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  box(face,un(i%3?cream:light),.957*cos(a),.957*sin(a),.172,.142,.142,.082,a)
 }
 facet(face,0xb07731,0,-.233,.273,1.35,.86,.295,'bevel');
 facet(face,un(gold),0,-.194,.435,1.222,.679,.094,'bevel');
 box(face,un(cream),0,.082,.48,1.072,.083,.045);
 for(const s of [-1,1])for(const v of [-1,1])ball(face,brass,s*.519,-.186+.226*v,.499,.041);
 const clasp=group(lock,0,0,0);clasp.rotation.x=PI/2;
 for(let j=0;j<10;j++){
  const a=j*PI/10,b=(j+1)*PI/10;
  beam(clasp,un(cream),[.463*cos(a),.144+.474*sin(a),.302],[.463*cos(b),.144+.474*sin(b),.302],.158);
 }
 for(const s of [-1,1])box(clasp,brass,s*.46,.094,.302,.158,.309,.158);
 ball(face,navy,0,-.093,.486,.181,.177,.045);box(face,navy,0,-.274,.495,.149,.279,.048);
 bake(face);bake(clasp);
 // Le ciel n'est visible que dans le puits, derrière la serrure.
 const tunnel=new T.Mesh(new T.CylinderGeometry(3.43,3.54,4.609,48,1,true),new T.MeshBasicMaterial({color:0x151435,side:T.BackSide}));
 tunnel.position.y=2.287;portal.add(tunnel);
 cyl(aperture,0x151538,0,4.435,0,5.4,.175,1,40,false);
 for(let i=0;i<179;i++){
  const k=rng()*TAU,r=4.8*rng(),size=.013+.058*rng()**4;
  stone(aperture,un(i%4?0xf9ebff:light),r*cos(k),1.18+3.098*rng(),r*sin(k),size,size*1.73,size);
 }
 for(let i=0;i<4;i++)collar(aperture,3.32-i*.113,.046,.53+.76*i,i%2?un(0x8990ff):un(cream));
 bake(aperture);
 // Les barreaux émergent dans leur ancrage. Après le rituel une seule
 // géométrie fusionnée prend le relais.
 const pieces=[],built=group(stair),live=group(stair);
 for(let i=0;i<29;i++){
  const y=.32+spacing*i,g=group(live,0,y,0);
  for(const s of [-1,1]){
   const x=s*.669;
   box(g,brass,x,0,0,.131,spacing+.005,.109);
   box(g,gold,x,0,.057,.073,spacing,.034);
   box(g,un(i%5?light:cream),x,0,.097,.047,.104,.033,PI*.25);
   if(i%5===0){
    box(g,navy,x,0,0,.201,.226,.139);
    for(const v of [-1,1])box(g,cream,x,v*.112,0,.217,.048,.161)
   }
  }
  cyl(g,0x684239,0,0,0,.076,1.321,1,7).rotation.z=PI/2;
  box(g,0xd39858,0,.036,.055,1.29,.047,.049);
  for(const s of [-1,1])box(g,gold,.521*s,0,0,.071,.165,.141);
  built.add(g.clone());
  bake(g);g.visible=false;pieces.push(g)
 }
 bake(built);
 // La rose des vents est intégrée au sol entre les bûches et l’échelle.
 const shoe=group(world),brackets=group(world);
 for(const side of [-1,1]){
  const x=.669*side;
  facet(shoe,navy,x,.12,railZ,.388,.251,.512,'bevel');
  box(shoe,gold,x,.245,railZ,.344,.065,.331);
  box(shoe,un(light),x,.111,railZ-.245,.109,.116,.044,PI*.25);
  beam(brackets,brass,[x,11.946,railZ],[x,12.41,2.721],.144);
  beam(brackets,gold,[x,12.41,2.721],[x,12.695,3.127],.137)
 }
 for(let i=0;i<3;i++)for(const s of [-1,1]){
  box(shoe,un(cream),s*.109,.029,railZ-.506-i*.235,.286,.025,.048).rotation.y=s*.474
 }
 bake(shoe);bake(brackets);
 const ll=new T.PointLight(0xffddb4,0,7.416,2);world.add(ll);
 const shards=Array.from({length:44},(_,i)=>{
  const a=i*2.399,r=.51+rng()*2.55,k=.131+rng()*.457;
  return {a,r,k,phase:rng()*.283,o:stone(world,i%2?0x554164:0x736182,0,12,0,k,k*.73,k*1.14)}
 });
 const A=V(),Bv=V(),P=V(),L=V();
 function strand(c){
  const n=group(world);
  cyl(n,un(0xfffcd3),0,.5,0,.024,1,1,6);
  for(const [w,opacity] of [[.06,.96],[.104,.26],[.18,.075]])cyl(n,new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}),0,.5,0,w,1,1,7);
  n.visible=false;return n
 }
 function line(n,p,q,frac,energy=1){
  n.visible=frac>.0001&&energy>.0001;if(!n.visible)return;
  L.subVectors(q,p);n.position.copy(p);n.scale.set(energy,L.length()*frac,energy);n.quaternion.setFromUnitVectors(up,L.normalize())
 }
 const jets=doors.map(d=>strand(d.color)),pillar=strand(0xffba57),source=doors.map(()=>V()),turn=doors.map(()=>({}));
 const seals=doors.map(d=>{
  const g=group(world),glint=group(g);
  ring(g,un(d.color),0,0,0,.487,.052);
  for(let i=0;i<4;i++){const a=i*PI/2;box(glint,un(cream),.5*cos(a),.5*sin(a),0,.114,.114,.04,PI/4)}
  const spark=stone(g,un(d.color),0,0,0,.134);
  return {g,glint,spark}
 });
 const wave=group(world);band(wave,cream,0,0,0,1,.067);band(wave,ice,0,.028,0,1.13,.027);
 const heart=group(world);stone(heart,un(cream),0,0,0,.397,.592,.397);
 for(let i=0;i<3;i++)ring(heart,un(i?gold:cream),0,0,0,.607+i*.098,.029).rotation.y=i*PI/3;
 const cracks=group(world,0,12.335,0);
 for(let i=0;i<11;i++){
  const a=i*TAU/11;let x=0,z=0;
  for(let j=1;j<=6;j++){
   const k=a+(rng()-.5)*.242,nx=.61*j*sin(k),nz=.61*j*cos(k);
   beam(cracks,un(i%3?cream:light),[x,-.011,z],[nx,.012,nz],(7-j)*.015);
   x=nx;z=nz
  }
 }
 bake(cracks);
 const heldKey=B.keyModel(world,5);
 const exitFx=group(portal);
 for(let i=0;i<7;i++)collar(exitFx,2.114-i*.157,.027,.91+i*.571,un(i%2?light:gold));
 bake(exitFx);
 let mode='',departing=false,age=0,cut=false,saved=false,failed=false,flight=null,opened=0,oldRung=-1;
 let climb=null,block=0,lastTop=0,release=0,glance=0;
 const total=15.16,fx=(id,v=1)=>audio.fx(id,v);
 function prepare(){
  for(const [j,d] of doors.entries()){
   const p=source[j],o=turn[j];
   d.turning=true;d.trophy.updateWorldMatrix(true,false);d.trophy.getWorldPosition(p);
   o.start=d.trophy.rotation.y;o.height=d.trophy.position.y;
   // Les coupes sont fixées à des alcôves déjà tournées.
   o.yaw=atan2(center.x-p.x,center.z-p.z)+d.a;o.k=0;
   o.camera=p.clone().lerp(center,.41);o.camera.y=2.94;
   o.focus=p.clone();o.focus.y=2.18
  }
  hooks.still();fx('metalCall');mode='align';age=0;cut=false;oldRung=-1;
  document.body.classList.add('ritual')
 }
 let descent=null;
 function cancelReturn(){
  if(mode!=='descent')return;
  descent.finish();mode='';opened=+!!quest.data.keys[5];
  document.body.classList.remove('ritual');hooks.still()
 }
 function reset(lostDoor=-1){
  cancelReturn();
  document.body.classList.remove('ritual');mode='';age=0;failed=false;saved=quest.unlocked&&quest.data.revealed;
  climb=null;flight=null;departing=false;cut=false;block=release=glance=0;
  world.visible=saved;seal.visible=!saved;
  ladderBody.top=saved?height:-3;ladderBody.bottom=saved?0:-3.3;
  cupBase.top=saved&&quest.data.wins[5]?1.28:-3;cupBase.bottom=cupBase.top-1.42;
  perfect.visible=quest.data.perfect[5]>0;opened=+!!quest.data.keys[5];
  for(const d of doors)d.turning=false;
  if(lostDoor>=0){
   descent??=AmberRetourCle(T,B,hall,quest,camera,audio,hooks);
   descent.start(lostDoor);mode='descent';hooks.still();
   document.body.classList.add('ritual')
  }
 }
 function pulse(x,y,z,c,n,r){
  for(let j=0;j<n;j++){
   const a=j*TAU/n,k=.57+rng()*.91;
   sparks.bit(x,y,z,j%4?c:cream,cos(a)*r*k,.1+1.6*rng(),sin(a)*r*k,.038+.057*rng(),.352+.5*rng(),2.91)
  }
 }
 function ceremony(t,dt,u,old){
  const cross=n=>old<n&&u>=n;
  for(let j=0;j<5;j++){
   const d=doors[j],v=turn[j],p=source[j],begin=.371+j*1.149;
   const k=smooth((u-begin)/.902),pop=sin(k*PI),back=E(u,11.68,1.48);
   const uplift=E(u,begin,.714)*(1-back);
   const q=d.trophy;
   q.rotation.y=v.start+(SnowMotion.angle(v.yaw-v.start)+TAU)*k;
   q.rotation.y+=SnowMotion.angle(.604*sin(t+j)-q.rotation.y)*back;
   q.position.y=v.height+uplift*.16+pop*.116+.046*sin(t*3+j)*k;
   q.updateWorldMatrix(true,false);
   q.localToWorld(p.set(0,.655,.312));
   const grow=E(u,6.025+j*.095,.721),fade=1-E(u,10.15,.85);
   const energy=E(u,begin+.398,.364)*fade;
   const {g,spark,glint}=seals[j];g.visible=energy>.01;
   g.position.copy(p);g.lookAt(center);g.scale.setScalar(.001+energy*(1+.07*sin(8*t+j)));
   glint.rotation.z=j+t*1.47;
   spark.scale.setScalar(.083+.058*sin(t*6));
   if(cross(begin+.12))fx('keyFall',j);
   if(cross(begin+.722)){fx('keyMade',j);pulse(p.x,p.y,p.z,d.color,24,1.76)}
   if(cross(6.033+j*.095))fx('lootArc',j);
   line(jets[j],p,center,grow,fade*(1+.118*sin(t*13+j)));
   if(grow>.05&&fade>.1){
    const t0=(u*1.403+j*.339)%1;P.lerpVectors(p,center,t0*grow);
    sparks.bit(P.x,P.y,P.z,d.color,.415*sin(j),.484,.495*cos(j),.11,.29,1.05,1.412)
   }
  }
  const concentrate=E(u,6.542,.705),climbK=smooth((u-7.221)/3.986),open=E(u,11.077,1.42);
  heart.visible=concentrate>0&&open<1;
  heart.position.set(0,center.y+(12.434-center.y)*climbK,center.z*(1-E(climbK,.847,.153)));
  heart.scale.setScalar((.371+concentrate+.094*sin(t*16))*concentrate*(1-open));
  heart.rotation.set(t*1.17,t*1.784,t*.934);
  ll.position.copy(heart.position);ll.intensity=(1-open)*(concentrate*14+climbK*8);
  line(pillar,center,heart.position,1,(1-open)*3.346);
  const flash=(u-6.871)/1.086;
  wave.visible=flash>=0&&flash<1;
  if(wave.visible){wave.position.y=.117;wave.scale.setScalar(.2+flash*6.92)}
  if(cross(6.795)){fx('opened');sparks.burst(0,center.y,center.z,cream,52,5.51)}
  if(cross(7.46))fx('recharge');
  const current=(-.52+2.958*E(u,7.22,.456)+10.194*climbK)/spacing,level=Math.floor(current);
  for(let j=0;j<pieces.length;j++){
   const g=pieces[j],k=ease((current-j-.739)*.819);
   g.visible=k>0;g.scale.set(k*(1+.11*sin(k*PI)),.43+.57*k,.77+.23*k);
   g.rotation.z=(1-k)*.17*(j%2?1:-1);g.position.z=.12*(1-k);
   if(level>j&&oldRung<=j){
    for(const s of [-1,1])sparks.burst(.668*s,g.position.y,railZ,ice,4,1.664);
    if(!(j%4))fx('ratchet',j%8?-.5:.5)
   }
  }
  oldRung=level;
  if(climbK>.006&&climbK<1)for(const s of [-1,1]){
   const a=s*PI*.52+climbK*PI*9.42;
   sparks.bit(.68*cos(a),.24+12.06*climbK,railZ+.582*sin(a),s>0?ice:cream,cos(a)*1.101,-.29,sin(a)*1.211,.102,.727,1.721)
  }
  cracks.visible=u>10.23&&u<11.18;
  cracks.scale.setScalar(.001+E(u,10.23,.87));
  if(cross(10.47))fx('crack');
  if(cross(11.103)){
   fx('explosion');hooks.shake(.67);
   pulse(0,12.325,0,light,96,6.801);sparks.burst(0,11.46,0,cream,69,4.76)
  }
  for(const c of shards){
   const h=u-11.05-c.phase;
   c.o.visible=h>0&&h<1.46;
   if(c.o.visible){
    const r=c.r+h*3.48;c.o.position.set(sin(c.a)*r,12.783+1.96*h-6.722*h*h,cos(c.a)*r);
    c.o.rotation.set(c.a+h*4,h*c.r,c.a-h*1.8);
    c.o.scale.setScalar(c.k*(1-E(h,.86,.54)))
   }
  }
  if(cross(11.53))fx('shatter');
  if(cross(12.37))fx('phaseUp');
  if(cross(13.71))fx('gardenLatch');
  if(u>=total||cut){
   saved=quest.reveal();failed=!saved;mode='';release=.468;
   if(saved){ladderBody.top=height;ladderBody.bottom=0}
   document.body.classList.remove('ritual');hooks.still();
   for(const d of doors)d.turning=false;
   if(failed)hooks.toast(quest.error);
   else hooks.toast('Monte côté feu  •  Clé disponible chez Arthur',2700)
  }
 }
 function hatch(t,dt,allowed){
  const owns=quest.data.keys[5]>0;
  if(mode==='descent'&&descent.ceiling!=null)opened=descent.ceiling;
  else if(!owns&&!departing)opened=0;
  if(owns&&!flight&&opened<1&&allowed){
   const {yaw,pitch}=hooks.camera();
   flight={start:hall.arthur.model.left.getWorldPosition(V()),age:0,yaw,pitch,cancel:false};
   fx('keyMade',5);
  }
  let twist=opened?1:0;
  heldKey.visible=false;
  if(flight){
   const f=flight,prev=f.age,u=f.age+=dt,k=smooth(u/1.677),arc=sin(PI*k);
   const cross=n=>prev<n&&u>=n;
   if(cross(.41))fx('counterWind');
   const key=heldKey;key.visible=u<2.386;
   const o=key.position;
   o.set(f.start.x*(1-k)+2*arc,f.start.y*(1-k)+11.406*k+.116,f.start.z*(1-k)+1.653*arc);
   twist=E(u,1.67,.536);key.rotation.set(PI*k,(TAU+1.419)*k+twist*PI*.52,.158*arc,'YXZ');
   key.scale.setScalar(.78*(1-E(u,2.073,.313))*(.33+.67*E(u,0,.389)));
   if(cross(1.727)){fx('sparkLock');sparks.burst(0,12,0,light,29,3.8)}
   if(cross(2.19)){fx('gate',5);pulse(0,12.13,0,cream,65,4.445)}
   if(cross(3.41))fx('gardenLatch');
   if(u<1.799)sparks.bit(o.x,o.y,o.z,u%1>.5?light:gold,rng()-.5,-.5,rng()-.5,.12,.593,2);
   opened=smooth((u-2.147)/1.369);
   if(opened>.05&&opened<.97)for(const d of leaves)sparks.bit(d.side*opened*2.7,12.592,rng()*3-1.5,cream,0,-1.482,0,.075,.547,4);
   if(opened>=1)flight=null
  }
  clasp.position.z=-.42*twist;
  dial.rotation.y=twist*PI*.529;
  lock.visible=opened<.57;lock.scale.setScalar(max(.001,1-ease(opened*1.813)));
  for(const d of leaves){d.panel.visible=opened<1;d.panel.position.x=d.side*3.213*opened}
  exitFx.visible=opened>.72;exitFx.position.y=(t*.84)% .568;
  if(opened>.8&&rng()<dt*22){
   const a=t*3.273;
   sparks.bit(1.98*sin(a),12.117,1.98*cos(a),light,.1,1.38,0,.044,.664,0)
  }
  if(mode!=='align'){
   ll.intensity=opened*7+.749+.439*sin(t*4.29);
   ll.position.set(0,11.331,.44);
  }
 }
 function enter(p){
  if(mode||!climb||climb.h<top-.21||opened<.97||!quest.data.keys[5])return;
  if(!quest.start(5)){hooks.toast(quest.error);return}
  hooks.still();fx('seal',5);mode='leave';departing=true;age=0;cut=false;document.body.classList.add('ritual');
  pulse(0,12,railZ,ice,23,2)
 }
 function detach(p,jumping){
  p.grounded=!jumping;p.ground=0;p.object=null;p.vy=jumping?8.23:0;
  p.vz=jumping?-4.142:0;p.airJump=p.airDash=1;p.idle=0;p.face=jumping?PI:0;
  p.goal=p.face;p.coyote=.11;p.stride=0;p.wall=p.punch=p.pivot=p.flipTime=0;
  climb=null;block=.56;release=.468;lastTop=0;
  if(!jumping){p.y=0;p.z=railZ-.942;fx('lootLand',0)}
  else fx('leap');
  hooks.aim(PI,.165);
 }
 function control(p,i,x,z,dt){
  if(departing)return true;
  if(!saved||mode)return false;
  block=max(0,block-dt);
  const approach=railZ-p.z;
  if(!climb){
   if(block||i.phone||i.dash||p.dash||p.smash||p.y>4.5||approach<.04||approach>1.063||
     abs(p.x)>.733||i.z<.293||z>-.161||i.jump||i.holding)return false;
   climb={h:p.y,blend:0,velocity:0,x:p.x,z:p.z,rung:Math.floor(p.y/spacing),oldAngle:p.face,
    camera:camera.position.clone(),q:camera.quaternion.clone(),fov:camera.fov};
   p.punch=p.punchQ=p.queuedPower=p.attackHold=p.windup=p.walk=p.low=p.pivot=p.land=p.sit=0;
   p.slide=p.smash=false;hooks.cancel();fx('gardenLatch');
  }
  const c=climb;
  if((i.jump||i.dash)&&c.blend>.54){detach(p,true);return true}
  c.blend=min(1,c.blend+dt*3.741);
  const d=E(c.blend,.08,.92),v=i.phone?0:Math.sign(-z)*max(0,(abs(z)-.162)/.838);
  c.velocity+=(v*(v<0?5.84:4.677)-c.velocity)*(1-exp(-dt*13));
  c.h=min(top,max(0,c.h+c.velocity*dt*ease(c.blend)));
  if(c.h<=.028&&(z>.25||c.velocity<-.24)){detach(p,false);return true}
  if(c.h>=top){
   c.velocity=0;if(!lastTop){fx('gardenLatch');sparks.burst(0,11.82,1,cream,9,1.09)}
   lastTop=1
  }else if(c.h<top-.3)lastTop=0;
  const rung=Math.floor(c.h/spacing);
  if(rung!==c.rung){
   c.rung=rung;
   if(rung%2===0)fx('ratchet',rung%4?.4:-.4);
   sparks.bit(rung%2?.466:-.466,c.h+.31,railZ,ice,.07,-.421,.551,.043,.382,3)
  }
  p.x=c.x*(1-d)+.048*sin(c.h*PI/spacing)*d;
  p.z=c.z*(1-d)+climbZ*d;p.face=p.goal=c.oldAngle+SnowMotion.angle(-c.oldAngle)*d;
  p.y=c.h;p.vx=p.vy=p.vz=p.idle=p.walk=p.speed=p.wall=p.impact=p.turn=0;
  p.grounded=false;p.airtime=0;p.ground=p.y;p.object=null;p.converse=false;
  return true
 }
 function tick(t,dt,allowed,p){
  release=max(0,release-dt);
  // Les cinq portes ordinaires fonctionnent aussi avant le rituel des trophées.
  if(mode==='descent'&&descent.tick(dt,cut)){cancelReturn();cut=false;age=0}
  if(!quest.unlocked){world.visible=false;seal.visible=true;return}
  if(!mode&&!saved&&allowed&&!failed){hall.refresh();prepare();lastTop=0}
  world.visible=saved||mode==='align';if(!world.visible)return;
  pedestal.visible=quest.data.wins[5]>0;
  if(pedestal.visible){
   perfect.scale.y=1+.14*sin(t*3);
   crown.position.y=1.325+.044*sin(t*2.3);crown.rotation.y=.43*sin(t*.891);
   if(rng()<dt*(perfect.visible?20:6))sparks.bit(cup.plinth.x+.499*cos(t*3),1.25,cup.plinth.z+.499*sin(t*3),
    perfect.visible?gold:neon,0,1.467,0,.052,.861,.14)
  }
  const old=age;
  if(mode)age+=dt;
  const ritual=mode==='align';
  if(ritual)ceremony(t,dt,cut?total:age,cut?total:old);
  live.visible=mode==='align';built.visible=!live.visible;
  seal.visible=live.visible&&age<11.105;
  portal.visible=!seal.visible;shoe.visible=!live.visible||age>7.23;
  if(!live.visible){
   for(const x of jets)x.visible=false;
   for(const x of seals)x.g.visible=false;
   for(const x of shards)x.o.visible=false;
   cracks.visible=wave.visible=heart.visible=pillar.visible=false
  }
  brackets.visible=!live.visible||age>10.982;
  hatch(t,dt,allowed&&saved&&!mode);
  // Un regard vers la serrure à l'achat. Le joueur peut l'interrompre
  // immédiatement en se remettant en marche ou en tournant la caméra.
  if(flight){
   const f=flight,c=hooks.camera();
   if(!allowed||p.speed>.343||p.punch||!p.grounded||abs(SnowMotion.angle(c.yaw-f.yaw))>.105||abs(c.pitch-f.pitch)>.09)f.cancel=true;
   if(!f.cancel)glance=E(f.age,0,.689)*(1-E(f.age,3.012,.507));
   else glance=max(0,glance-5.67*dt)
  }else glance=0;
  if(mode==='leave'&&(age>1.24||cut)){
   hooks.still();mode='';age=1.24;document.body.classList.remove('ritual');
   hooks.travel(true,'duel')
  }
 }
 function key(code){
  if((mode==='descent'?descent.canSkip:age>.38)&&['Space','Enter'].includes(code))cut=true
 }
 const savedCam=V(),savedQ=new T.Quaternion(),homeQ=new T.Quaternion(),defaultLook=new T.Matrix4();
 function view(p,dt){
  if(mode==='descent')return descent.view();
  const u=age;
  if(glance>0&&flight&&!mode&&!climb){
   const t=flight.age,pull=smooth(t/1.741),k=E(t,.69,1.121);
   Bv.copy(heldKey.position);Bv.y+=.437;Bv.lerp(P.set(0,12.837,0),k);
   A.set(5.632-2.797*pull,Math.min(Bv.y+.455,3.379)+3.971*pull,4.437-4.825*pull);
   defaultLook.lookAt(A,Bv,up);homeQ.setFromRotationMatrix(defaultLook);
   camera.position.lerp(A,glance);
   camera.quaternion.slerp(homeQ,glance);camera.fov+=(55.57-camera.fov)*glance;
   camera.updateProjectionMatrix();return glance>.26
  }
  if(mode==='align'){
   // Cinq plans liés par de courts travellings. Les coupelles tournent
   // lorsqu’elles sont déjà dans le cadre. Le dernier plan suit la brèche.
   const j=min(4,Math.floor(max(0,u-.113)/1.149)),o=turn[j];
   A.copy(o.camera);Bv.copy(o.focus);
   if(j){
    const f=1-smooth((u-.113-j*1.149)/.456);
    A.lerp(turn[j-1].camera,f);Bv.lerp(turn[j-1].focus,f)
   }
   const dist=E(u,5.232,1.298),lift=smooth((u-7.576)/3.806),show=E(u,10.041,1.348),out=smooth((u-12.412)/2.742);
   A.y+=.181*sin(u*1.81);A.z+=.126*sin(u*1.13);
   const arc=-.59+1.141*E(u,5.86,4.383);
   A.lerp(P.set(7.137*sin(arc),3.798+3.46*lift,7.177*cos(arc)),dist);
   Bv.lerp(P.set(0,1.16+9.921*lift,.337),dist);
   A.lerp(P.set(3.096,6.426,1.494),show);
   Bv.lerp(P.set(0,12.622,0),show);
   A.lerp(P.set(0,3.056,8.205),out);Bv.lerp(P.set(0,5.844,1.14),out);
   if(hooks.camera().effects&&u>11.09)A.x+=.162*sin(89*u)*exp(-5.892*(u-11.09));
   camera.position.copy(A);camera.lookAt(Bv);camera.fov=49.5+17*dist-2.3*show+6.6*out;
  }else if(climb){
   const c=climb,climbing=departing,end=climbing?smooth(u/1.229):0;
   if(climbing){p.y=top+end*4.169;p.z=climbZ*(1-smooth(u/.962));p.ground=p.y}
   const k=E(p.y,6.42,3.594);
   A.set(3.552-k*.997,p.y+2.436-3.482*k,railZ-4.611-.369*k);
   Bv.set(-.25*k,p.y+1.446+.297*k,railZ-.353-.888*k);
   if(climbing){A.lerp(P.set(-.526,11.203,-1.052),end);Bv.lerp(P.set(0,15.444,.157),end)}
   camera.position.copy(A);camera.lookAt(Bv);
   const d=smooth(c.blend);camera.position.lerp(c.camera,1-d);camera.quaternion.slerp(c.q,1-d);
   camera.fov=c.fov*(1-d)+(57.9+6.4*k)*d;
  }else{
   const k=ease(release/.468);
   camera.position.lerp(savedCam,k);camera.quaternion.slerp(savedQ,k);camera.updateProjectionMatrix();return k>.26
  }
  savedCam.copy(camera.position);savedQ.copy(camera.quaternion);camera.updateProjectionMatrix();return true
 }
 function hands(avatar,p){
  if(!climb)return;
  const k=ease(climb.blend)*(departing?1-ease(age/.563):1);
  avatar.head.rotation.x-=.33*k;avatar.shade.visible=false;
  avatar.soles.forEach(s=>s.visible=false);
  for(let i=0;i<2;i++){
   const sign=i?1:-1;
   for(let limb=0;limb<2;limb++){
    const member=limb?avatar.feet[1-i]:avatar.hands[i];
    const off=limb?.224:1.161,m=(p.y+off-.32)/spacing;
    const index=Math.floor((m-i)*.5),a=2*index+i;
    const u=sat(((m-a)-.544)/.938);
    const y=.32+spacing*(a+2*ease(u));
    const grip=member.parent.worldToLocal(A.set((limb?-sign*.268:sign*.482),max(.102,y),railZ-(limb?.196:.068)-sin(PI*u)*.158));
    member.position.lerp(grip,k);member.rotation.x+=k*(limb?-.43:-1.139)
   }
  }
 }
 function near(p){
  if(!saved||mode||departing)return;
  if(climb)return climb.h>=top-.2?slot:null;
  if(quest.data.wins[5]&&hypot(p.x-cup.plinth.x,p.z-cup.plinth.z)<1.351)return cup.plinth
 }
 return {get watching(){return glance>0},get busy(){return !!mode},get climbing(){return !!climb||release>0},
  tick,key,view,near,control,enter,cup,reset,hands,cancelReturn,insured(){if(mode==='descent')descent.protect()}}
}

// Mise en scène uniquement. Le résultat du combat est déjà enregistré par
// l'aventure. Ni la lecture, ni le passage de la scène ne modifient les clés.
function AmberRetourCle(T,B,hall,quest,camera,audio,hooks){
 const {doors,sparks}=hall,{cos,sin,PI,min,max}=Math;
 const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
 const V=()=>new T.Vector3(),eye=V(),focus=V(),tmp=V(),path=V();
 const root=B.group(hall.root),carrier=B.group(root),models=[];
 const plate=document.getElementById('keyFlight'),caption=plate.querySelector('div');
 const origin=document.getElementById('keyOrigin'),arrival=document.getElementById('keyArrival');
 const arrow=document.getElementById('keyArrow');
 const gold=0xffc561,white=0xfff3be,rng=B.rng(7461);
 const shine=B.pool(carrier,0,0,-.18,2,2,white,.43,true,true);
 const flare=B.group(carrier,0,0,.26);
 B.star(flare,0,0,0,1.04,0xfffdcc);
 B.star(flare,0,0,.051,.73,0xffffff);
 const halo=B.ring(carrier,B.mat(white,false),0,0,-.07,1,.021);
 halo.material=halo.material.clone();
 halo.material.transparent=true;halo.material.depthWrite=false;
 const chips=Array.from({length:13},(_,j)=>{
  const o=B.facet(root,B.mat(j%3?gold:AmberGardiens[0].color,false),0,0,0,.135,.275,.101,'gem');
  const a=j*2.4,v=1.61+rng()*2.2;
  return {o,vx:cos(a)*v,vz:sin(a)*v,vy:.82+rng()*2.53,spin:3+rng()*11}
 });
 let id,from,to,before,after,clock,tail,closeAt,ceiling,sky,spare,opened,quiet,insured=false;
 const radial=(out,a,r,y)=>out.set(sin(a)*r,y,-cos(a)*r);
 const model=j=>models[j]??=B.keyModel(carrier,j);
 const css=c=>'#'+c.toString(16).padStart(6,'0');
 function start(j){
  insured=false;id=j;sky=id===5;from=doors[id];to=doors[id-1];
  spare=quest.data.keys[id]>0;opened=!!to&&quest.data.keys[id-1]>1;
  clock=tail=0;closeAt=to?4.94:spare?3.62:3.16;
  quiet=!hooks.camera().effects||matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.visible=true;
  before=model(id);after=to&&model(id-1);
  for(const key of models)if(key)key.visible=false;
  for(const {o} of chips)o.visible=false;
  ceiling=sky?1:null;
  if(from){from.preview=true;from.open=1}
  if(to){to.preview=opened;to.open=+opened}
  plate.hidden=false;caption.hidden=true;plate.style.setProperty('--cover',0);
  plate.style.setProperty('--old',css(AmberGardiens[id].color));
  plate.style.setProperty('--new',to?css(to.color):'#ffd5be');
  origin.textContent='Clé '+AmberGardiens[id].gem;
  arrow.hidden=!to;arrival.textContent=to?'Clé '+AmberGardiens[id-1].gem:'brisée'
 }
 function settle(){
  // Restaurer les herses sous les volets, y compris si on passe en plein vol.
  for(const d of [from,to])if(d){d.preview=null;d.open=+!!quest.data.keys[d.j]}
  if(sky)ceiling=+!!quest.data.keys[5];
  root.visible=false;caption.hidden=true
 }
 function finish(){
  if(root.visible)settle();
  plate.hidden=true
 }
 function shatter(u){
  for(const {o,vx,vy,vz,spin} of chips){
   o.visible=u>=0&&u<.91;
   if(!o.visible)continue;
   o.position.set(path.x+vx*u,path.y+vy*u-7.3*u*u,path.z+vz*u);
   o.rotation.set(u*spin,spin*.87,u*spin*.61);
   const s=1-ease((u-.35)/.56);o.scale.set(.135*s,.275*s,.101*s)
  }
 }
 function tick(dt,skip){
  const prev=clock;
  if(skip&&clock<closeAt)closeAt=clock;
  clock+=dt;
  const u=min(clock,closeAt),cross=n=>prev<n&&u>=n;
  const t=(at,d)=>ease((u-at)/d);
  const wipe=clock-closeAt;
  if(wipe>=0){
   plate.style.setProperty('--cover',String(ease(wipe/.233)*(1-ease((wipe-.36)/.3))));
   if(wipe>=.233&&root.visible)settle();
   return wipe>=.66
  }
  // Variante protégée. La clé ressort dans la lumière puis revient
  // au même sceau, sans passer par l'emplacement du rang inférieur.
  if(insured){
   const k=t(.06,.65)*(1-t(1.33,.63)),a=sky?to.a:from.a;
   if(sky)radial(path,a,.57*k,12.42-2.66*k);
   else radial(path,a,11.07-2.62*k,1.98+.43*k+.12*sin(5*u)*k);
   carrier.position.copy(path);before.visible=k>.005;
   before.scale.setScalar(k*.89);before.rotation.set(.13,-.37+k*PI*2.08,.23*sin(3*u));
   shine.visible=k>.019;shine.scale.setScalar(2.85*k);
   const p=t(.56,.82);
   flare.visible=p>.015&&p<.95;flare.scale.setScalar(sin(p*PI)*.672);flare.rotation.z=u*2.3;
   halo.visible=p>0&&p<1;halo.scale.setScalar(.074+1.433*p);halo.material.opacity=1-p;
   if(cross(.52)){
    caption.hidden=false;audio.fx('sparkLock');
    sparks.burst(path.x,path.y,path.z,AmberGardiens[id].color,22,1.7)
   }
   if(cross(1.75)){audio.fx('bankStamp');sparks.burst(path.x,path.y,path.z,gold,16,1.13)}
   return false
  }

  const pull=t(.38,.806),close=t(1.195,.81),reopen=spare?t(2.48,.81):0;
  if(from)from.preview=u<1.195||spare&&u>=2.48;
  else{
   ceiling=1-close+reopen;
   if(cross(1.195)||spare&&cross(2.48))audio.fx('gate',id)
  }
  if(to)to.preview=opened||u>=3.744;
  const glide=to?t(1.96,1.64):0,bow=sin(PI*glide),turn=to?t(2.57,.412):0;
  const dock=to?t(3.43,.414):0,breakAt=1.995;
  const a=sky?to.a:from.a+(to?to.a-from.a:0)*glide;
  const breath=.069*sin(4.6*u)*pull*(1-dock);
  // Sortir du sceau avant la fermeture. Le trajet longe le côté intérieur
  // des arches pour éviter les piliers et les trophées.
  const radius=11.15-2.37*pull-1.42*bow+1.453*dock;
  const h=1.94+.23*pull+breath+1.33*bow-.512*dock;
  if(sky)radial(path,a,(.82*pull)*(1-glide)+(8.78+1.453*dock)*glide,
   (12.74-2.51*pull)*(1-glide)+h*glide);
  else radial(path,a,radius,h);
  const {x,y,z}=path;
  carrier.position.copy(path);
  const burst=to?sin(PI*turn):sin(PI*t(breakAt-.128,.278));
  const size=(.78+.086*sin(PI*pull)+.06*bow)*t(.371,.43)*(1-dock);
  before.visible=size>0&&(to?turn<.5:u<breakAt);
  if(after)after.visible=turn>=.5&&size>0;
  const current=before.visible?before:after;
  if(current){
   current.scale.setScalar(size*(1-.76*burst**4));
   current.rotation.set(.24*(1-pull)+1.23*dock,(pull-1)*PI*1.666+PI*2*turn,
    -.344*pull+.085*sin(3.79*u)+.62*bow+.96*dock,'YXZ')
  }
  const visible=before.visible||after?.visible;
  shine.visible=!!visible;
  shine.scale.setScalar(3.07*size*(1+.162*sin(u*6)));
  flare.visible=burst>.004;flare.scale.setScalar(.954*burst);flare.rotation.z=turn*PI+u*.653;
  const wave=t(to?2.74:breakAt,.43);
  halo.visible=wave>0&&wave<1;halo.scale.setScalar(.26+.995*wave);
  halo.material.opacity=1-wave*wave;
  if(!to)shatter(u-breakAt);
  if(cross(.422)){
   audio.fx('sparkLock');
   sparks.burst(x,y,z,AmberGardiens[id].color,22,2.1)
  }
  if(cross(.943))audio.fx('keyFall',id);
  if(cross(1.988)){
   audio.fx('gardenLatch');
   if(from)sparks.burst(from.x,.21,from.z,from.color,21,2.756);
   else sparks.burst(0,12.035,0,0xaefbff,20,2.5);
   if(!to){audio.fx('shatter');sparks.burst(x,y,z,0x66edaa,43,3.54);caption.hidden=false}
   else audio.fx('counterWind')
  }
  if(to&&cross(2.776)){
   sparks.burst(x,y,z,to.color,34,2.649);audio.fx('keyMade',to.j);caption.hidden=false
  }
  if(to&&cross(3.742)){
   audio.fx('sparkLock');sparks.burst(x,y,z,to.color,35,3.193)
  }
  if(to&&cross(4.538))audio.fx('gardenLatch');
  if(visible&&(tail-=dt)<=0){
   const c=turn>=.5?to.color:AmberGardiens[id].color;
   for(let j=0;j<3;j++){
    const r=.156+.255*rng(),v=u*8.116+2.094*j;
    sparks.bit(x+r*sin(v),y+r*cos(v),z+.113*sin(v+.6),j?c:white,rng()-.5,.37+rng()*.49,
     rng()-.5,.038+.057*rng(),.357+.231*rng(),1.968,1.4)
   }
   tail=.024
  }
  return false
 }
 function view(){
  const u=min(clock,closeAt);
  if(clock-closeAt>=.285)return false;
  const move=to&&!insured?ease((u-1.903)/1.753):0,sweep=sin(PI*move),approach=ease((u-.07)/1.37),wide=max(0,1-camera.aspect);
  const base=sky?to.a:from.a;
  const a=base+(to&&!sky?(to.a-base)*move:0);
  const k=quiet?0:1;
  radial(eye,a+.086*k*cos(PI*move),4.082+.429*k*approach-.905*sweep-.921*wide,2.49+.79*sweep);
  radial(focus,a,10.06-2.035*sweep,2.061+1.255*sweep);
  if(sky){
   // La sixième serrure se trouve dans le plafond, en avant de l'échelle.
   eye.lerp(tmp.set(-.98+1.18*approach,5.168-.287*approach,-2.602-3.056*sweep),1-move);
   focus.lerp(tmp.set(.484*approach,12.03-.867*approach,0),1-move);
   eye.z-=2.34*sweep
  }
  camera.position.copy(eye);
  if(k&&u>=2&&u<=2.31)camera.position.y+=.051*sin(75*u)*Math.exp(-14*(u-2));
  camera.lookAt(focus);
  camera.fov=52.8+wide*25+3.4*sweep+3.2*(1-approach);
  camera.updateProjectionMatrix();
  carrier.quaternion.copy(camera.quaternion);
  return true
 }
 return {start,tick,view,finish,protect(){
  insured=true;clock=0;closeAt=2.16;arrow.hidden=true;arrival.textContent="";
  origin.textContent='Clé '+AmberGardiens[id].gem+' conservée';
 },get canSkip(){return clock>.49},get ceiling(){return ceiling}}
}
