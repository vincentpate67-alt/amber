'use strict';
// Arrière-plan, prairie et sol mobile. Les falaises et les fleurs suivent
// chaque morceau de terrain. Un seul lot instancié par famille de roches.
function AmberCosmos(T,B,root,sim,sparks,M){
 const {group,cyl,stone,ball,box,beam,ring,band,star,facet,bake,mat,panel,paint}=B;
 const {PI,abs,sin,cos,min,max,hypot}=Math,TAU=2*PI;
 const {clamp}=SnowMotion,sat=n=>clamp(n,0,1),ease=n=>sat(n)**2*(3-2*sat(n));
 const {f,terrain}=sim,rnd=B.rng(271161),un=c=>mat(c,false);
 const meadow=group(root),space=group(root),land=group(root),clouds=group(meadow);
 const fog=new T.FogExp2(0xfde5b5,.0195),light=new T.HemisphereLight(0xffeff2,0xf5c689,1.71);
 const sun=new T.DirectionalLight(0xfff0cc,1.94);sun.position.set(6,11,8);
 const rim=new T.DirectionalLight(0x9cbaff,.88);rim.position.set(-5,5,-12);
 root.add(light,sun,rim);
 const sky=new T.Mesh(new T.SphereGeometry(164,40,28),new T.ShaderMaterial({
  uniforms:{night:{value:0}},depthWrite:false,side:T.BackSide,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float night;
  void main(){
   vec3 d=normalize(v);
   float y=floor(d.y*142.)/142.;
   float cloud=sin(d.z*7.+d.x*3.)*.085+sin(d.z*16.-d.x*7.)*.021+sin(d.x*23.+d.y*29.)*.014;
   float strip=abs(y-.26*d.x+.21*d.z+cloud);
   vec3 day=mix(vec3(1.,.823,.577),vec3(.143,.58,.972),smoothstep(-.05,.5,y));
   vec3 dark=mix(vec3(.045,.018,.116),vec3(.003,.003,.022),smoothstep(-.5,.28,y));
   dark+=vec3(.165,.029,.221)*pow(1.-smoothstep(.0,.33,strip),2.);
   dark+=vec3(.174,.057,.118)*pow(1.-smoothstep(.0,.064,strip),3.);
   float skySpot=pow(max(0.,dot(d,normalize(vec3(.76,.19,-1.)))),12.);
   dark+=skySpot*vec3(.007,.036,.087);
   dark+=vec3(.022,.061,.101)*(1.-smoothstep(.0,.23,abs(strip-.1)));
   gl_FragColor=vec4(mix(day,dark,night),1.);
   #include <colorspace_fragment>
  }`
 }));
 root.add(sky);sky.renderOrder=-60;
 const gold=0xffc963,milk=0xfff7ce;
 function shadow(p,x,y,z,r,alpha=.29){
  const n=cyl(p,new T.MeshBasicMaterial({transparent:true,opacity:alpha,color:0x271839,depthWrite:false}),x,y,z,r,.008,1,18);
  n.scale.z*=.81;return n
 }
 const planet=group(space,-32,19,-68),earth=group(space,39,-32,-58);
 function stripped(world,r,col,colors){
  const shape=group(world);
  stone(shape,un(col),0,0,0,r,r,r,2);
  for(let j=0;j<colors.length;j++){
   const k=-.699+1.4*j/colors.length;
   cyl(shape,colors[j],0,k*r,0,r*Math.sqrt(1-k*k)*1.004,r*(.07+.1*rnd()),1,30,false)
  }
  bake(shape)
 }
 stripped(planet,11.44,0xff867b,[0xfa6388,0xffb378,0xffc16d,0xf87766,0xffcc95,0xff6a86,0xf69484,0xffda86]);
 for(const [r,w,c] of [[15.41,1.02,0xffbc8b],[17.263,1.308,0xffedb7],[18.26,.359,0xff9fa9]]){
  const o=band(planet,c,0,0,0,r,w,0,TAU,104);o.material=o.material.clone();o.material.side=T.DoubleSide;
 }
 planet.rotation.set(.377,0,.393);stone(planet,un(0xffefbf),15.8,4.62,-.09,1.39);
 function globe(){
  // Mers et continents sont peints face par face, sans plaques flottantes.
  const sphere=new T.IcosahedronGeometry(21.86,21),pa=sphere.attributes.position,colors=[],c=new T.Color();
  for(let i=0;i<pa.count;i+=3){
   const x=pa.getX(i)/21.86,y=pa.getY(i)/21.86,z=pa.getZ(i)/21.86;
   const patch=sin(x*6.02+cos(y*8.46))+sin(z*6.49+sin(y*11))*1.16+.496*sin(y*13+x*7+z*13)+rnd()*.625;
   const white=abs(y)>.819+.121*sin(15*z),onLand=patch>.769;
   const color=white?0xcffaff:onLand?(patch>1.871?0x72ce86:patch>.947?0x34ad8e:0xf2da9b):(patch>.452?0x32c1eb:patch>-.21?0x238ad9:0x295abf);
   c.setHex(color).multiplyScalar(.938+rnd()*.12);
   for(let j=0;j<3;j++)colors.push(c.r,c.g,c.b)
  }
  sphere.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  earth.add(new T.Mesh(sphere,new T.MeshLambertMaterial({vertexColors:true})));
  const wisps=group(earth);
  for(let i=0;i<32;i++){
   const a=group(wisps);a.rotation.set((rnd()-.5)*2.34,rnd()*TAU,rnd()-.5,'YXZ');
   for(let j=0;j<4;j++){
    const b=group(a);b.rotation.y=.126*j;
    stone(b,0xe3fbff,0,rnd()*.664,22.204,1.692+rnd(),.518+rnd()*.515,.219)
   }
  }
  bake(wisps);
  // Liseré atmosphérique qui suit la sphère, quel que soit l'angle.
  const air=new T.MeshBasicMaterial({side:T.BackSide,color:0x70deff,transparent:true,opacity:.754,depthWrite:false});
  earth.add(new T.Mesh(new T.IcosahedronGeometry(22.313,7),air))
 }
 globe();
 const stars=group(space),asteroids=group(space);
 for(let i=0;i<1680;i++){
  const a=i*2.39996323,y=(i+1)/841-1,r=Math.sqrt(1-y*y),m=102+rnd()*21;
  const x=m*r*cos(a),z=m*r*sin(a),c=i%7?0xfff3e6:i%2?0x92eaff:0xff9fed;
  const s=.151+rnd()**3*.352;
  box(stars,un(c),x,y*m,z,s,s,s);
  if(i%12===0){
   const o=group(stars,x,y*m,z);o.rotation.y=PI/2-a;
   star(o,0,0,0,.402+rnd()*.86,c)
  }
 }
 for(let i=0;i<27;i++){
  const a=i*2.399,dist=43+rnd()*39,y=(rnd()-.58)*65;
  if(abs(y)<14&&sin(a)<-.75)continue;
  const g=group(asteroids,dist*cos(a),y,dist*sin(a));
  const size=.59+rnd()**2*5.102;
  stone(g,i%2?0x625481:0x86445c,0,0,0,size*1.24,size*.773,size,1);
  for(let k=0;k<4;k++)stone(g,i%3?0xb88471:0x78628c,size*(rnd()-.5),size*(.6-rnd()*.4),size*(rnd()-.5),size*.364);
  if(i%4===0){
   cyl(g,0xa35d49,0,size*.616,0,size*.956,size*.201,.973,9);
   cyl(g,0x483247,0,-size*.593,0,size*.28,size*1.52,3.8,8)
  }
  g.rotation.set(rnd(),0,a)
 }
 bake(stars);bake(asteroids);
 // Un deuxième plan scintille à travers la nébuleuse.
 const twinkle=group(space);
 for(let i=0;i<317;i++){
  const a=i*2.39996323,y=sin(i*1.72)*.42,r=86*Math.sqrt(1-y*y),o=group(twinkle,r*cos(a),86*y,r*sin(a));
  o.rotation.y=-PI/2-a;
  star(o,0,0,0,.147+rnd()*.693,i%2?0xa9d4ff:0xfff6bd)
 }
 bake(twinkle);
 const twinkleMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.74,depthWrite:false});
 twinkle.traverse(o=>{if(o.isMesh)o.material=twinkleMat});
 const meteors=Array.from({length:5},(_,i)=>{
  const g=group(space);
  box(g,un(0xffcc89),0,0,0,.102,.107,13);ball(g,un(0xffffdc),0,0,-6.49,.348);bake(g);return g
 });
 // Un bout de printemps, par-delà le plafond enneigé.
 const garden=group(meadow),pipe=group(meadow,0,0,9.33);
 function bloom(g,x,y,z,c,k=1){
  const o=group(g,x,y,z);o.scale.setScalar(k);
  box(o,0x478143,0,.141,0,.036,.271,.041,.08);
  box(o,0x63ac48,.067,.117,0,.197,.082,.041,.345);
  for(let i=0;i<4;i++)box(o,c,.097*sin(i*1.57),.309+.094*cos(i*1.57),0,.119,.118,.074);
  box(o,gold,0,.31,.043,.104,.104,.088);
  o.rotation.y=(rnd()-.5)*1.04
 }
 function tree(parent,x,y,z,k){
  const g=group(parent,x,y,z);g.scale.setScalar(k);
  cyl(g,0x804137,0,1.054,0,.369,2.426,.693,8);
  for(let j=0;j<4;j++){
   const xj=cos(j*2.09)*(j===3?.08:.889),zj=sin(j*2.09)*.732,yj=j===3?3.74:2.592+rnd()*.679;
   beam(g,0x944f35,[0,1.297,0],[xj,yj,zj],.241);
   stone(g,[0x51af62,0x87bf47,0x509f48,0xb4d949][j],xj,yj,zj,1.427,1.361,1.392,1);
   ball(g,0xff6452,xj-.46,yj-.36,zj+1.241,.168);
   stone(g,0x6ac65e,xj-.316,yj-.721,zj+.45,.99,.715,1);
   stone(g,0xa0d058,xj+.738,yj-.132,zj+.577,.763,.807,.871)
  }
  cyl(g,0x619c4a,0,.036,0,1.713,.033,1,9)
 }
 // Le pré est composé de véritables mottes imbriquées dès la première
 // image. Fleur, barrière et sentier appartiennent au bloc sous leurs pieds.
 const terrainFilm=group(root),petals=[],soil=group(terrainFilm);
 const sectors=10,step=TAU/sectors,origZ=-6;
 function rimNoise(n,a){return [0,3.54,9.626,16.365,26.83][n]+(n?.386*sin(3*a+n)+.228*sin(5*a-.37*n):0)}
 const under=group(meadow);
 cyl(under,0x38212b,0,-1.272,0,35,1.116,1,44);
 band(under,0x93c24f,0,-.116,origZ,39,14.48);
 bake(under);
 function turf(n,j){
  const node=group(soil),par=group(node),edge=[],back=[];
  const span=n?step:TAU,a=n?step*j:0;
  const r=n?[0,6.6,12.88,21.14][n]:0;
  const ox=r*sin(a),oz=origZ+r*cos(a);
  node.position.set(ox,0,oz);par.position.set(-ox,0,-oz);
  const cuts=n?5:50;
  for(let k=0;k<=cuts;k++){
   const h=a-step*.5+span*k/cuts;
   for(const side of [0,1]){
    let z=rimNoise(n+side,h);
    (side?edge:back).push([z*sin(h),origZ+z*cos(h)])
   }
  }
  const pos=[],rgb=[],ink=new T.Color();
  function point(pt,y){pos.push(pt[0],y,pt[1]);rgb.push(ink.r,ink.g,ink.b)}
  function face(p,q,r,s,y,Y,col){
   ink.setHex(col);point(p,y);point(q,y);point(r,Y);point(r,Y);point(s,Y);point(p,y)
  }
  for(let k=0;k<cuts;k++)face(back[k],edge[k],edge[k+1],back[k+1],0,0,[0x9cca5b,0xa0cc58,0x9ccb59][(n+k+j)%3]);
  const loop=n?[...edge,...back.reverse()]:edge;
  const height=n?2.16+rnd()*1.69:3.26;
  for(let k=0;k<loop.length;k++){
   const left=loop[k],right=loop[(k+1)%loop.length];
   if(left===right)continue;
   face(left,right,right,left,-.003,-.202,0x679640);
   face(left,right,right,left,-.202,-.642,0x9c5e40);
   face(left,right,right,left,-.642,-1.176,k%2?0x794039:0x804739);
   face(left,right,right,left,-1.176,-height,k%2?0x422335:0x533039);
   ink.setHex(0x482337);point(left,-height);point(right,-height);point([ox,oz],-height-.469);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  // Hors de bake pour préserver les couleurs propres à chaque facette.
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.position.copy(par.position);node.add(mesh);
  if(n<3)for(let k=0;k<edge.length-1;k++){
   const [x,z]=edge[k],m=rnd();
   const over=group(par,x,-.36-m*.662,z);
   stone(over,k%2?0x794435:0x9b6242,0,0,0,.373,.326+m*.46,.362);
   if(k%2===0)stone(over,0x72933e,0,.312,0,.274,.434,.31)
  }
  // Racines débordantes et roche veinée sous les plaques arrachées.
  const skirt=B.rng(571*n+j+231);
  const organic=n===0?13:n===3?4:8;
  for(let k=0;k<organic;k++){
   const v=skirt(),q=edge[Math.floor(skirt()*(edge.length-1))];
   const xx=q[0]*.91+ox*.09,zz=q[1]*.91+oz*.09;
   const r=.172+v*.414;
   stone(par,k%2?0x70402f:0x5b3440,xx,-height+.173,zz,r*1.16,r*1.87,r*1.42);
   if(k%2===0){
    const leaf=group(par,xx,-height-.048,zz);leaf.rotation.y=k*2.35;
    cyl(leaf,0x654130,0,-.209,0,.042,.918,.49,5);
    for(const s of [-1,1])stone(leaf,k%4?0x607435:0x699a43,s*.083,-.197+s*.108,0,.123,.248,.076).rotation.z=-s*.632
   }
   if(k%3===0)stone(par,0x97633f,xx*.95+ox*.05,-.719,zz*.95+oz*.05,.47,.309,.427)
  }
  const o={node,par,ox,oz,a,n,j,h:height,v:rnd(),reaction:.083*r+n*.055};
  petals.push(o);
  return o
 }
 const core=turf(0,0);
 for(let n=1;n<4;n++)for(let j=0;j<sectors;j++)turf(n,j);
 function piece(x,z){
  const a=Math.atan2(x,z-origZ),r=hypot(x,z-origZ);
  const l=r<rimNoise(1,a)?0:r<rimNoise(2,a)?1:r<rimNoise(3,a)?2:3;
  const j=(Math.floor(a/step+.5)+sectors)%sectors;
  return petals[l?1+(l-1)*sectors+j:0].par
 }
 // Les fissures partent de la chaussure. On découpe leur tracé en bouts
 // attachés aux mottes pour qu'ils suivent leur bascule et leur envol.
 const faultInk=new T.InstancedMesh(new T.BoxGeometry(),un(0xffffff),680);
 faultInk.instanceMatrix.setUsage(T.DynamicDrawUsage);
 faultInk.frustumCulled=false;faultInk.visible=false;terrainFilm.add(faultInk);
 const lines=[],seed=B.rng(48212),heat=new T.Color(),matrix=new T.Matrix4();
 function fissureOnTurf(x,z,X,Z,width,delay){
  const host=piece((x+X)/2,(z+Z)/2).parent;
  const length=hypot(X-x,Z-z);
  lines.push({x:x-host.position.x,z:z-host.position.z,dx:X-x,dz:Z-z,host,
   width,delay,length,yaw:Math.atan2(X-x,Z-z)})
 }
 for(let i=0;i<10;i++){
  const theta=(i+.5)*step,side=i%2?1:-1;
  let x=-.219,z=origZ+.131;
  for(let n=0;n<16;n++){
   const radius=.49+n*.698,offset=.13*(seed()-.5),a=theta+offset;
   const X=sin(a)*radius,Z=origZ+cos(a)*radius;
   const onset=2.103+.061*radius+.023*seed();
   fissureOnTurf(x,z,X,Z,.064+.125*seed(),onset);
   if(n%4===2||n===4){
    const ang=a+side*(.57+seed()*.675),k=.712+seed()*.88;
    fissureOnTurf(X,Z,X+k*sin(ang),Z+k*cos(ang),.078,onset+.072)
   }
   x=X;z=Z
  }
 }
 const fractureFront=group(terrainFilm,0,.082,origZ);
 for(let i=0;i<15;i++){
  const q=group(fractureFront);q.rotation.y=TAU*i/15;
  band(q,0xffebb2,0,0,0,1,.021,.036,.347,6);
  band(q,0xff8e43,0,.003,0,.947,.036,.023,.274,6)
 }
 bake(fractureFront);
 function splitGround(u,active){
  faultInk.visible=active&&u>=2.103&&u<5.66;
  fractureFront.visible=active&&u>2.116&&u<3.192;
  if(!faultInk.visible)return;
  fractureFront.scale.setScalar(.182+12.574*(u-2.116));
  fractureFront.position.y=.12+.661*ease((u-2.164)/.985);
  faultInk.count=0;
  for(const a of petals)a.node.updateMatrix();
  for(const line of lines){
   const {x,z,dx,dz,host,width,delay,length,yaw}=line;
   const k=sat((u-delay)/.085);if(!k||!host.visible)continue;
   const weight=k*(1-ease((u-delay-1.304)/1.371));
   if(weight<.003)continue;
   function part(size,h,color){
    transform.position.set(x+dx*k*.5,h,z+dz*k*.5);
    transform.scale.set(width*weight*size,.015,length*k+.078);
    transform.rotation.set(0,yaw,0);
    transform.updateMatrix();matrix.multiplyMatrices(host.matrix,transform.matrix);
    faultInk.setColorAt(faultInk.count,heat.setHex(color));
    faultInk.setMatrixAt(faultInk.count++,matrix)
   }
   part(1.224,.039,0x522237);
   const v=u-delay;
   if(v<.849)part(.612*(1-ease(v/.849)),.059,v<.211?0xfff0a3:0xff7f3b)
  }
  if(faultInk.count>0){faultInk.instanceMatrix.needsUpdate=faultInk.instanceColor.needsUpdate=true}
 }
 const ash=[],dust=group(terrainFilm);
 for(let i=0;i<6;i++){
  const m=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat([0x784034,0x482133,0xbc8a5d,0x76a247,0xffe6bc,0xc79970][i]),62);
  m.count=0;m.frustumCulled=false;dust.add(m);ash.push(m)
 }
 const fragments=Array.from({length:360},(_,i)=>{
  const a=rnd()*TAU,r=.522+rnd()*14.66;
  return {a,r,x:r*sin(a),z:origZ+r*cos(a),k:rnd(),w:.04+.346*rnd()**2,start:2.189+r*.074+rnd()*.457,vel:rnd()*6.5+3,idx:i%6}
 });
 function eruption(u,night,intro){
  terrainFilm.visible=intro||!night;dust.visible=intro&&u>2.171&&u<7.121;
  if(!intro){splitGround(u,false);return}
  // Le bloc d'Alain part d'abord, puis les roches suivent le front du choc.
  for(const a of petals){
   const {node,n,j,ox,oz}=a,ride=n===1&&j===0;
   const dt=u-2.172-a.reaction;
   const hit=sin(PI*sat(dt/.76));
   const rise=ease((dt-.291)/(2.22+a.v*1.22));
   const drag=ease((u-8.04)/3.741),k=ease((u-10.298)/2.085);
   if(a===core){
    const c=sim.ascent(u);
    node.position.set(0,c.bossY,c.bossZ);
    node.scale.setScalar(1+ease((u-7.679)/4.842)*.925);
    node.visible=u<12.36;continue
   }
   if(ride){
    const collapse=ease((u-11.766)/1.719);
    node.position.set(ox,-collapse*18.321,oz+6.1*drag);
    node.rotation.x=collapse*.589;node.visible=collapse<1;continue
   }
   node.visible=k<1;
   const dist=.169*hit+rise*(2.68+3.46*a.v)+night*6.9;
   node.position.set(ox+sin(a.a)*dist,hit*(.36+.721*a.v)+rise*(1.145+8.23*a.v+(n===1?2.611:0))+night*(a.v*32-19)-k*16,oz+cos(a.a)*dist-rise*3.5);
   node.rotation.set((rise*.426+.105*hit)*cos(a.a),rise*(a.v-.5)*.51,(rise*.481+.126*hit)*sin(a.a));
   node.scale.setScalar(1-k*.63)
  }
  splitGround(u,true);
  if(!dust.visible)return;
  for(const m of ash)m.count=0;
  for(const a of fragments){
   const v=u-a.start;if(v<0)continue;
   const m=ash[a.idx],smoke=a.idx>3,time=v/(smoke?2.64:1.936);if(time>=1)continue;
   const r=(smoke?.37:1)*v*a.vel*.534;
   const y=smoke?.18+v*1.21:v*a.vel-5.276*v*v;if(y<-.96)continue;
   transform.position.set(a.x+r*sin(a.a),y,a.z+r*cos(a.a));
   const w=(smoke?.32+.41*v:a.w)*(1-ease((time-.54)*2.12));
   transform.scale.set(w,w*(smoke?.735:1.36),w*.93);
   transform.rotation.set(a.a+v*4.5,a.k+v*(smoke?.82:3),v*2.83);
   transform.updateMatrix();m.setMatrixAt(m.count++,transform.matrix)
  }
  for(const m of ash)m.instanceMatrix.needsUpdate=true
 }
 for(let i=0;i<56;i++){
  const a=i*TAU/56,x=sin(a),z=cos(a),r=21+rnd()*6;
  stone(garden,0x7abd64,x*r,0,z*r,4.2,1.5+rnd()*2.43,4.326,1);
  if(i%3===0&&z<.81)tree(piece(17.716*x,17.716*z),17.716*x,0,17.716*z,.841+rnd()*.89);
  if(i%2&&z<.925){
   const k=rnd()+.78;
   stone(garden,0x45875c,17.212*x,.193,17.213*z,k*1.38,k,k*1.49);
   stone(garden,0x7db048,17.625*x+.847,.092,17.075*z+.835,k,k*.874,k);
   stone(garden,0x6dad5c,17.616*x-.516,.414,17.216*z-.417,k*.957,k*1.2,k*.95)
  }
  if(i%4===0){
   const hill=group(garden,44*x,-2.16,44*z),h=10+rnd()*15;
   cyl(hill,i%3?0x65af91:0x8bc2ad,0,h*.5,0,13,h,.196,8);
   cyl(hill,0xfff6d8,0,h*.951,0,5.83,h*.342,.248,8)
  }
  if(i%2===0){
   const o=group(clouds,x*54,11+rnd()*14,z*54);
   for(let j=0;j<4;j++)stone(o,un(0xfff8de),j*2.64,1.7*sin(j),0,3.66,1.1+rnd()*2.22,3.2)
  }
 }
 for(let i=0;i<612;i++){
  const x=rnd()*34-17,z=rnd()*34-17;if(hypot(x,z)>17||abs(x)<1.9&&z>-8)continue;
  if(!i||i%4===0)bloom(piece(x,z),x,0,z,[milk,0xff8e64,0xffacae,0xc290ff,0xffda49][i%5],.628+rnd()*.823);
  else{
   cyl(piece(x,z),[0xaed057,0x97bf55,0xb4d668][i%3],x,.003,z,.17+rnd()*.62,.019,1,6);
   for(const s of [-1,1])box(piece(x,z),i%2?0x93bb42:0xc2dc73,x+.057*s,.103,z,.052,.221,.056,-s*.44)
  }
 }
 for(let j=0;j<58;j++){
  const z=rnd()*16-7.45;
  stone(piece(0,z),j%2?0xeed782:0xe6ca77,sin(z*.46)*.712+(rnd()-.5)*2.12,.004,z,.386+rnd()*.59,.033,.24+rnd()*.5)
 }
 for(const row of terrain.hedges)for(let i=0;i<row.length;i++){
  const {x,z}=row[i];
  facet(piece(x,z),0xffdea1,x,.443,z,.184,.959,.24,'boot');
  for(const y of [.29,.645])if(i)beam(piece(x,z),0xeeb670,[x,y,z],[row[i-1].x,y,row[i-1].z],.101,.099)
 }
 for(const [r,h,y,c] of [[1.14,1.184,.477,0x218451],[1.278,.16,.922,0x155453],[1.289,.38,1.184,0x40b865],[1.226,.099,1.406,0x92ef6a],[1.02,.054,1.472,0x192442]])cyl(pipe,c,0,y,0,r,h,1,12);
 for(let i=0;i<12;i++){
  const a=i*.5236;
  box(pipe,gold,sin(a)*1.249,1.176,cos(a)*1.249,.134,.116,.129,PI/4);
 }
 star(pipe,0,.58,1.161,.298,0xffff8c);
 bake(pipe);bake(garden);bake(clouds);for(const q of petals)bake(q.par);
 const shadeSpell=shadow(terrainFilm,0,.051,0,.532,.259);
 const shadeAmber=shadow(terrainFilm,0,.041,0,.733,.219);
 const butterflies=[];
 for(let i=0;i<14;i++){
  const o=group(meadow),w=group(o);
  for(const j of [-1,1])box(w,un(i%2?0xffdc6a:0xff8cd3),j*.094,.051,0,.176,.141,.04,j*.324);
  bake(w);butterflies.push(o)
 }

 function chunk(round,i){
  const g=new T.Group();
  const body=(c,y,r,h,top=1)=>{
   if(round)return cyl(g,c,0,y,0,r,h,top,14);
   return box(g,c,0,y,0,r*2,h,r*2)
  };
  body(0x482541,-1.02,1.479,.796);body(i===1?0x9f4f40:0x894435,-.549,1.505,.572);
  body(0xce7638,-.292,1.509,.171);body(i===2?0x569b54:0x77ac42,-.151,1.535,.263);
  body([0xa9d955,0x98cc5a,0x8fc953][i],-.053,1.536,.113);
  for(let j=0;j<5;j++){
   const k=j*1.257,h=.42+rnd()*.87;
   stone(g,j%2?0x6a3643:0x45223e,.702*sin(k),-1.283,.704*cos(k),.774,h,.723);
   cyl(g,j%2?0xe8c65c:0x76bd52,.83*sin(k),.009,.832*cos(k),.099+rnd()*.161,.009,1,6);
   if(j%2===0)box(g,j%4?0xffec94:0x89b549,.961*sin(k),.082,.948*cos(k),.038,.169,.04,.235);
   if(j===0&&i!==1)bloom(g,1,.021,.41,i?0xffbd8a:0xfff5e5,.575)
  }
  // Racines de roche, tranches de chocolat et éclats sous la pelouse.
  for(let n=0;n<(round?13:7);n++){
   const a=2.39996*n+i*.65,r=round?1.31:1.074;
   const o=group(g,r*sin(a),-.81-.37*rnd(),r*cos(a));o.rotation.y=a;
   const h=.412+rnd()*.754;
   stone(o,n%3?0x6b3937:0x502641,0,0,0,.259,.75*h,.253);
   if(n%3===0){
    const c=facet(o,0x542639,0,.371,.167,.369,.376,.123,'bevel');c.rotation.z=.468;
    facet(o,n%2?0xa66038:0xb77140,0,.379,.226,.252,.263,.083,'bevel').rotation.z=.468;
   }
   if(round&&n%4===0){
    for(let j=0;j<3;j++)stone(o,j%2?0x538642:0x6d9d3e,(j-1)*.142,-.41+.17*j,.093,.162,.437,.19);
    cyl(o,0x41233a,0,-.483,0,.033,.945,7.36,5)
   }
  }
  if(round){
   for(let j=0;j<19;j++){
    const a=2.4*j+i,r=1.169+rnd()*.268;
    const c=group(g,r*sin(a),.019,r*cos(a));c.rotation.y=a;
    if(j%5===0)bloom(c,0,.005,0,[0xf4dd9e,0xffcb74,0xfffaff][j%3],.38);
    else{
     for(let q=0;q<2;q++)box(c,q?0x518b36:0x93bd37,q*.069,.048,0,.041,rnd()*.101+.081,.033,q?-.533:.439);
    }
   }
   for(let j=0;j<4;j++){
    const n=group(g);n.rotation.y=.5*PI*j;
    box(n,0xe9aa4a,0,-.252,1.52,.123,.123,.073,PI*.25);
    box(n,un(0xffedb5),0,-.252,1.566,.05,.05,.025,PI*.25)
   }
  }
  bake(g);return g
 }
 // Une seule gravure à cheval sur toutes les dalles du plateau.
 // Le glacis et les bords utilisent la même matrice que la dalle mobile,
 // y compris pendant le montage et quand une portion s'écroule.
 function porcelain(){
  const cn=document.createElement('canvas'),N=512;
  cn.width=cn.height=N;
  const c=cn.getContext('2d'),cocoa='#633346',copper='#c47c4e',vanilla='#ffe9ae';
  c.translate(256,256);
  const disk=(r,fill)=>{
   c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=fill;c.fill()
  };
  const path=(p,fill,border=null,weight=1)=>{
   c.beginPath();for(const [x,y] of p)c.lineTo(x,y);
   c.closePath();
   if(fill){c.fillStyle=fill;c.fill()}
   if(border){c.strokeStyle=border;c.lineWidth=weight;c.stroke()}
  };
  const dot=(x,y,n,fill)=>{c.fillStyle=fill;c.fillRect(Math.floor(x-n*.5),Math.floor(y-n*.5),n,n)};
  const pear=(x,y,r,w,color)=>path([[x,y-r],[x+w,y],[x,y+r],[x-w,y]],color);
  const sugar=(x,y,r,ink)=>{
   pear(x,y,r,r*.217,ink);pear(x,y,r*.251,r*.864,ink);dot(x,y,Math.ceil(r*.679),ink)
  };
  c.fillStyle=cocoa;c.fillRect(-256,-256,512,512);
  for(const [r,color] of [[307,'#4d2b42'],[272,'#754151'],[249,'#e1a95e'],[245,'#84484c'],[242,'#392b45'],
   [235,'#cb7648'],[230,'#f1ba6a'],[228,'#572e44'],[224,'#33243c'],[206,'#8e4d44'],[204,'#edbb6a'],
   [202,'#ffdea2'],[199,'#7c3e42'],[196,'#c8764e'],[193,'#385166'],[190,'#426478'],[176,'#54768a'],
   [174,'#516e82'],[143,'#597b88'],[117,'#52798a'],[114,'#4a6b80']])disk(r,color);
  c.save();
  for(let n=0;n<40;n++){
   c.rotate(TAU/40);
   for(const s of [-1,1])path([[0,246],[s*14,264],[0,295]],[copper,'#b47651'][s>0?1:0]);
   for(const offset of [-11,11])dot(offset,215,3,'#ba7458');
   if(n%5===0){
    pear(0,215,16,12,cocoa);pear(0,215,13,9,copper);sugar(0,215,10,vanilla);
    pear(0,180,9,4,'#e4ab63');pear(0,180,4,2,vanilla)
   }else{
    path([[0,207],[8,215],[0,223],[-8,215]],n%2?'#844847':'#ab6150');
    dot(0,215,n%2?4:6,n%2?'#eaba78':vanilla)
   }
  }
  c.restore();
  // Les huit pointes sont alignées sur les axes du saut.
  for(let j=0;j<16;j++){
   c.rotate(PI/8);
   const length=j%2?117:156;
   path([[-22,58],[0,length],[22,58],[0,72]],'#4b6c7d');
   path([[0,68],[0,length],[17,61]],'#62818a');
   path([[0,68],[0,length],[-17,61]],'#587488');
   if(j%2)sugar(0,137,6,'#80a1a1');
   for(let k=0;k<4;k++)dot(0,length+5+k*3,2,'#90a49c');
  }
  // Facettes discrètes, en dessous du contraste des attaques rouges.
  const roll=B.rng(36781);
  for(let n=0;n<190;n++){
   const a=roll()*TAU,d=65+roll()*120,x=d*sin(a),y=d*cos(a);
   if(n%15===0)sugar(x,y,2+roll()*3,'#92aaa7');else dot(x,y,1+Math.floor(roll()*2),n%3?'#718e93':'#456578')
  }
  for(const [r,color] of [[86,'#5d8190'],[84,'#486579'],[80,'#3f566b'],[78,'#b58054'],[76,'#e2af6c'],
   [73,'#57324a'],[70,'#443347'],[63,'#c38553'],[62,'#68354c'],[58,'#824348']])disk(r,color);
  for(let j=0;j<8;j++){
   c.rotate(PI/4);
   dot(0,66.5,4,vanilla);
   path([[-13,26],[0,55],[13,26],[0,15]],'#995448');
   path([[0,55],[0,27],[13,26]],'#ae674d');
   pear(0,44,7,3,'#eeb270')
  }
  disk(36,'#623146');disk(33,'#f4b859');disk(30,'#a95936');sugar(0,0,29,vanilla);
  return tart(cn)
 }
 // La végétation et la porcelaine sont peintes d'un seul tenant. Chaque
 // carré garde sa part du dessin pendant les entailles et les rotations.
 function pasture(){
  const cn=document.createElement('canvas'),N=368;
  cn.width=cn.height=N;
  const c=cn.getContext('2d'),roll=B.rng(44168);
  const spot=(x,z,r,h,fill)=>{
   c.fillStyle=fill;c.beginPath();
   for(let j=0;j<8;j++){
    const a=TAU*j/8,m=.8+roll()*.41;
    c.lineTo(Math.round(x+r*m*sin(a)),Math.round(z+h*m*cos(a)))
   }
   c.closePath();c.fill()
  };
  c.fillStyle='#8cbd50';c.fillRect(0,0,N,N);
  for(let i=0;i<127;i++){
   const x=N*roll(),z=N*roll(),h=7+roll()*26;
   spot(x,z,h,h*.73,['#88b94f','#93c352','#98c659','#87b849','#82b644'][i%5])
  }
  // Sente interrompue au bord de la pelouse. Les trèfles et les
  // marguerites donnent une échelle aux blocs lorsqu'ils se détachent.
  for(let j=0;j<122;j++){
   const a=j*2.399963,drift=sin(3*a+1.6)*6-9*sin(2*a);
   const r=124+drift+13*(roll()-.5);
   if(sin(a+.4)>.913||cos(2*a+.13)>.83)continue;
   const x=184+sin(a)*r,z=184+cos(a)*r,d=3+roll()*7;
   spot(x,z,d+.5,d*.861,'#83ad44');spot(x,z-1,d,d*.86,'#afcc59');
   spot(x,z-2,d*.839,d*.624,j%3?'#c7d369':'#cada71')
  }
  const dot=(x,y,n,col)=>{c.fillStyle=col;c.fillRect(x|0,y|0,n,n)};
  for(let i=0;i<1759;i++){
   const x=roll()*N,y=roll()*N;
   dot(x,y,i%4?1:2,['#7daf4a','#a5ce64','#b3cc59','#84b64f','#7fb546'][i%5]);
   if(i%11===0){
    dot(x+2,y,2,'#78a349');dot(x+2,y-2,1,'#bad459');dot(x+4,y-1,2,'#a2c94f')
   }
  }
  for(let i=0;i<89;i++){
   const a=2.399963*i,d=139+roll()*59;
   const x=184+sin(a)*d,y=184+cos(a)*d;
   spot(x,y+1,4,3,'#6da448');dot(x+2,y-2,2,'#b0d268');dot(x-3,y,2,'#a0c95d');
   if(i%3)continue;
   const petal=i%2?'#ffeda4':'#fff4d5';
   for(const j of [-2,2]){dot(x+j,y,2,petal);dot(x,y+j,2,petal)}
   dot(x,y,2,'#ed9335')
  }
  return mosaic(cn,terrain.tiles.filter(t=>t.area==='orbit'&&!t.round),15.4,5)
 }
 function mosaic(cn,blocks,span,cz=0){
  const tex=new T.CanvasTexture(cn);
  tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=2;
  const deckGeo=new T.BufferGeometry(),indices=[],uv=[];
  const surface=new T.BufferAttribute(new Float32Array(blocks.length*12),3);
  surface.setUsage(T.DynamicDrawUsage);
  const corners=[[-1,-1],[-1,1],[1,1],[1,-1]],pt=new T.Vector3();
  for(const [i,t] of blocks.entries()){
   t.inlay=i*4;
   const yaw=t.area==='orbit'?t.id%4*PI/2:0;
   for(const [dx,dz] of corners){
    const x=t.x+(dx*cos(yaw)+dz*sin(yaw))*t.r;
    const z=t.z+(-dx*sin(yaw)+dz*cos(yaw))*t.r-cz;
    uv.push(.5+x/span,.5-z/span)
   }
  }
  deckGeo.setAttribute('position',surface);
  deckGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  deckGeo.setIndex(new T.Uint16BufferAttribute(new Uint16Array(blocks.length*6),1));
  const top=new T.Mesh(deckGeo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
  land.add(top);top.frustumCulled=false;
  let count=0;
  function feed(tile,matrix){
   const b=tile.inlay;
   for(let j=0;j<4;j++){
    const [x,z]=corners[j];
    pt.set(x*1.536,.008,z*1.536).applyMatrix4(matrix);
    surface.setXYZ(b+j,pt.x,pt.y,pt.z)
   }
   const index=deckGeo.index.array;
   index[count++]=b;index[count++]=b+1;index[count++]=b+2;
   index[count++]=b;index[count++]=b+2;index[count++]=b+3
  }
  function finish(){
   top.visible=count>0;
   if(!count)return;
   surface.needsUpdate=deckGeo.index.needsUpdate=true;
   deckGeo.setDrawRange(0,count);count=0
  }
  return {feed,finish}
 }
 function tart(cn){
  const dish=group(land),{nodes,faces,rim,edge}=terrain.dessert;
  const n=nodes.length,N=rim.length,geo=new T.BufferGeometry(),tri=[],uv=[],colors=[],pos=[];
  const tex=new T.CanvasTexture(cn);
  tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=2;
  for(const v of nodes){
   pos.push(v.x,0,v.z);uv.push(.5+.5*v.x/edge,.5-.5*v.z/edge);
   colors.push(1,1,1)
  }
  for(const {a,b,c} of faces)tri.push(a.meshIndex,b.meshIndex,c.meshIndex);
  geo.setIndex(tri);
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
  const top=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,vertexColors:true}));
  dish.add(top);top.frustumCulled=false;
  // La jupe est cousue sur les mêmes trente points que le bord.
  const sides=new T.BufferGeometry(),idx=[],vertices=[],bands=[
   [1,0,0x54283d],[1.005,-.098,0xfcbe71],[1,-.188,0xc96a40],
   [.996,-.447,0x873944],[.987,-.528,0xf6be65],[.97,-.627,0xca835c],
   [.946,-1.262,0x7d3439],[.922,-1.525,0x572638],[.811,-2.163,0x381f38],
   [.519,-2.987,0x241938],[.002,-3.488,0x170f21]
  ],paint=[];
  const ink=new T.Color();
  for(let j=0;j<bands.length;j++)for(let i=0;i<N;i++){
   const [r,y,c]=bands[j],v=rim[i],d=j*N+i,e=j*N+(i+1)%N;
   vertices.push(r*v.x,y,r*v.z);
   ink.setHex(c).multiplyScalar(.884+.082*cos(i*2.7+j*.431));
   paint.push(ink.r,ink.g,ink.b);
   if(j)idx.push(d-N,d,e,e,e-N,d-N)
  }
  sides.setIndex(idx);sides.setAttribute('position',new T.Float32BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));
  sides.setAttribute('color',new T.Float32BufferAttribute(paint,3));
  const crust=new T.Mesh(sides,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));
  dish.add(crust);crust.frustumCulled=false;
  const node=geo.attributes.position,skin=sides.attributes.position,light=geo.attributes.color;
  const launch=group(dish);
  for(let i=0;i<30;i++){
   const v=rim[i],o=group(launch,.786*v.x,-1.926,.786*v.z);o.rotation.y=v.theta;
   const h=.836+.49*cos(4.642*i);
   stone(o,i%2?0x542345:0x5f2d44,0,0,0,1.457,1.287*h,1.856);
   if(i%3===0)stone(o,0x9a5344,.843,-.399,.477,.976,1.46,.876);
   if(i%5===1)B.facet(o,0xf0ac54,.238,-.357,1.679,.413,.59,.299,'bevel').rotation.z=PI/4
  }
  bake(launch);dish.visible=false;
  function show(m,u,stage){
   const join=m==='join',flee=m==='flee',off=m==='launch';
   dish.visible=join&&u>1.948||stage==='table'||stage==='launch';
   if(!dish.visible)return;
   if(off){
    const flight=sim.takeoff(u);
    dish.position.set(0,flight.floorY,flight.floorZ)
   }else dish.position.set(0,0,0);
   const arriving=join?ease((u-1.955)/3.216):1;
   dish.rotation.y=(1-arriving)*1.246;
   dish.scale.setScalar(max(.001,arriving));
   const rise=join||off?0:flee?1-ease(u/1.76):1;
   for(const v of nodes){
    const q=v.meshIndex;
    const surge=join?sin(PI*ease((u-1.953-v.ring*.179)/1.952)):0;
    const y=v.h*rise+(1-arriving)*(-5.472+.633*cos(v.theta*4))+surge*(1.09+.516*sin(3*v.theta));
    node.setY(q,y+.017);
    const shadow=.997-.312*sat(v.depth*rise)+.068*sat(v.raised)+.036*v.h;
    light.setXYZ(q,shadow,shadow,shadow)
   }
   for(let j=0;j<bands.length;j++)for(let i=0;i<N;i++){
    const q=rim[i].meshIndex;
    skin.setY(j*N+i,node.getY(q)*max(0,1-j*.114)+bands[j][1])
   }
   skin.needsUpdate=node.needsUpdate=light.needsUpdate=true
  }
  return {show}
 }
 const icing=porcelain(),grass=pasture();
 const stamps=[],transform=new T.Object3D();
 for(let j=0;j<5;j++){
  const g=chunk(j>=3,j%3);
  const buffer=[];
  g.traverse(o=>{
   if(!o.isMesh)return;
   const obj=new T.InstancedMesh(o.geometry,o.material,116);
   obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.count=0;land.add(obj);buffer.push(obj)
  });
  stamps.push(buffer)
 }
 function slab(round,j,x,y,z,r,spin=0,tilt=0,sc=1,glaze=null){
  const set=stamps[round?3+j%2:j%3];
  transform.position.set(x,y,z);transform.rotation.set(tilt,spin,0);
  transform.scale.set(r/1.536*sc,Math.pow(r/1.536,.626)*sc,r/1.536*sc);
  transform.updateMatrix();
  if(glaze)grass.feed(glaze,transform.matrix);
  for(const o of set)o.setMatrixAt(o.count++,transform.matrix)
 }
 function tile(t,x=t.x,y=t.h,z=t.z,k=1,spin=0,tilt=0){
  if(k>.001)slab(t.round,t.skin??t.id,x,y+.015,z,t.r,spin+(!t.round?t.id%4*PI/2:0),tilt,k,t.round?null:t)
 }

 const shadowChef=shadow(root,0,.033,0,.8),pedestals=[];
 const temple=group(space);
 for(let i=0;i<3;i++){
  const altar=group(space),s=group(altar),choc=M.chocolate(altar,'gold'),crown=group(altar);
  for(const [c,r,h] of [[0x48324b,1.084,.13],[0xf99443,.927,.27],[0x543451,.849,.356]])cyl(s,c,0,h*.5,0,r,h,1,7);
  for(let j=0;j<3;j++){
   const o=group(crown);o.rotation.y=TAU*j/3;star(o,0,0,.864,.211,0xffe98e)
  }
  band(crown,gold,0,-.046,0,1.524,.083);bake(s);bake(crown);
  pedestals.push({altar,choc,crown,s})
 }
 const seal=group(temple);
 for(let j=0;j<17;j++){
  const a=j*TAU/17;
  const o=group(seal,3.8*sin(a),0,3.8*cos(a));o.rotation.y=a;
  box(o,un(gold),0,0,0,.35,.35,.061,PI*.25);
  box(o,un(0xffef99),0,0,.066,.136,.136,.052,PI*.25)
 }
 for(const y of [-.409,.406])band(seal,gold,0,y,0,3.869,.082);
 bake(seal);
 const shield=stone(temple,new T.MeshBasicMaterial({color:0xffce84,wireframe:true,transparent:true,opacity:.175,depthWrite:false}),0,4.36,0,4.398,6.496,4.398,1);
 // Un bord de sucre indique le renvoi sur l'îlot central, même sans la cuirasse.
 const lip=group(space),sugar=group(lip);
 band(sugar,0x762c47,0,0,0,1,.095);band(sugar,0xffd66e,0,.013,0,.98,.014);
 for(let i=0;i<28;i++){
  const g=group(sugar);g.rotation.y=TAU*i/28;
  box(g,un(i%2?0xd45f65:0xffe6a8),0,.072,.934,.051,.041,.051).rotation.y=.7854;
  if(i%4===0){
   const o=group(g,0,.058,.878);
   for(const s of [-1,1])box(o,un(0xffe492),.033*s,0,0,.023,.034,.105).rotation.y=s*.788;
  }
 }
 bake(sugar);
 const splinters=group(space),shards=[];
 for(let i=0;i<21;i++){
  const g=group(splinters),q=group(g);
  B.facet(q,un(i%2?0xffd158:0xffab68),0,0,0,.364,.845,.21,'gem');
  box(q,un(0xfffad6),0,.057,.094,.112,.418,.051);bake(q);
  shards.push(g)
 }
 // Les filets d’étoiles et les cailloux des plans lointains glissent chacun
 // à leur vitesse. Ils bouclent hors champ, même pendant le montage final.
 const gust=group(space),speedLine=new T.Object3D(),gem=new T.Color(),speeds=[];
 function swarm(geo,material,n){
  const o=new T.InstancedMesh(geo,material,n);
  o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  gust.add(o);return o
 }
 const streak=swarm(new T.BoxGeometry(),un(0xffffff),112);
 const ringDust=swarm(new T.IcosahedronGeometry(1,0),mat(0xffffff),44);
 for(let i=0;i<156;i++){
  const dust=i>=112,theta=2.4*i,r=(dust?21:10)+rnd()*39;
  const obj=dust?ringDust:streak;
  obj.setColorAt(dust?i-112:i,gem.setHex(dust?[0x704963,0x563652,0xae6052,0x875451][i%4]:i%2?0xffdda1:0x92d6ff));
  speeds.push({x:r*sin(theta),y:r*cos(theta),seed:rnd()*156,w:dust?.636+rnd()*2.147:1.55+rnd()*6.67,rate:.59+rnd()*.594})
 }
 let lastSky=0,drift=0;
 function sillage(t,course,m,u){
  const dt=min(.12,max(0,t-lastSky));lastSky=t;
  const onset=course?1:m==='launch'?ease((u-sim.boarding-2.31)/1.69):0;
  gust.visible=onset>0;
  if(!gust.visible)return;
  const boost=m==='turbo'?ease((u-5.967)/1.83):f.ship.boost;
  const glide=m==='win'?.063:m==='turbo'?1-.937*ease((u-8.411)/1.879):1;
  drift+=dt*onset*(31+27*boost)*glide;
  for(let i=0;i<speeds.length;i++){
   const h=speeds[i],dust=i>=112;
   const d=(h.seed+drift*h.rate*(dust?.69:1))%156;
   const size=onset*ease(d/21)*ease((156-d)/16),w=size*h.w;
   speedLine.position.set(h.x,h.y,d-123);
   if(dust){
    speedLine.scale.set(w*1.41,.939*w,w);
    speedLine.rotation.set(t*.612+h.seed,t*.703,i*1.173)
   }else{
    speedLine.scale.set(.044*size,.047*size,w*(.122+.878*glide)*(1+boost));
    speedLine.rotation.set(0,0,0)
   }
   speedLine.updateMatrix();
   (dust?ringDust:streak).setMatrixAt(dust?i-112:i,speedLine.matrix)
  }
  streak.instanceMatrix.needsUpdate=ringDust.instanceMatrix.needsUpdate=true
 }
 // Les douze îlots de la couronne proviennent de la ceinture extérieure.
 // Aucun changement de position entre le dernier plan et la reprise en main.
 const wreath=terrain.tiles.filter(q=>q.area==='circle');
 const fringe=terrain.tiles.filter(q=>q.area==='orbit'&&q.radius>18);
 let remapFrom='';
 function couplings(stage){
  if(remapFrom===stage)return;
  remapFrom=stage;
  if(stage==='ring'){
   const first=Math.atan2(fringe[0].x,fringe[0].z-5);
   const shift=Math.round((first+1.749)*12/TAU);
   for(const a of fringe){
    a.dest=null
   }
   for(let j=0;j<wreath.length;j++){
    const a=fringe[Math.round(j*fringe.length/12)];
    a.dest=wreath[(j+shift+24)%12];a.dest.skin=a.id
   }
  }
 }
 function regroupTile(a,u,circle){
  if(circle){
   if(a.area!=='orbit'||a.hole)return;
   if(a.dest){
    const dest=a.dest;
    const k=ease((u-1.758-.042*dest.index)/2.927),arch=sin(k*PI);
    const from=Math.atan2(a.x,a.z-5),d=SnowMotion.angle(dest.a-from);
    const rho=hypot(a.x,a.z-5)*(1-k)+13.92*k+.831*arch,phi=from+k*d;
    const y=a.h*(1-k)+dest.y*k+(2.441+2.617*cos(2*dest.a+.84))*arch;
    const x=rho*sin(phi),z=rho*cos(phi)+5*(1-k);
    slab(true,a.id,x,y+.015,z,a.r*(1-k)+dest.r*k,arch*.147,.287*arch*cos(a.id));
    if(arch>.336&&a.id%2===0)sparks.bit(x,y-.27,z,0xffdb94,-cos(phi)*4.81,-2.16,sin(phi)*4.81,.173,.746,1.31,1.49);
   }else{
    // Les gros blocs se détachent et plongent dans le lointain.
    const x=a.x,z=a.z-5,seed=sin(a.id*83.461),w=cos(a.id*1.857);
    const start=1.42+.046*hypot(x,z)+.145*w;
    const n=ease((u-start)/(2.463+seed*.713)),k=n*n;
    if(n>=1)return;
    const phi=n*(1.189+.788*w),rho=1+(.776+seed*.293)*n;
    const ax=(x*cos(phi)-z*sin(phi))*rho,az=(z*cos(phi)+x*sin(phi))*rho+5;
    const ay=a.h+(1.59+2.096*sin(a.id))*sin(PI*n)-(24+8.456*w)*k;
    tile(a,ax,ay,az,1-.707*n-.293*k,n*(1.631+w*3.145),n*(1.46+seed*3.953));
    if(n>.087&&n<.832&&rnd()<.32)
     sparks.bit(ax+.451,ay+.114,az-.426,n>.55?0x995942:0xffe6b7,seed*4.183,2.788,w*3.047,.118+rnd()*.154,.728,3.546)
   }
  }else if(a.area==='circle'){
   const k=ease((u-1.705-.032*a.index)/2.785),phi=k*1.024;
   tile(a,(a.x*cos(phi)+a.z*sin(phi))*(1-k*.19),a.h+2.12*sin(k*PI)-13.54*k*k,
     (a.z*cos(phi)-a.x*sin(phi))*(1-k*.19),1-k*k,phi,-.551*k)
  }
 }
 function frame(t,p,chef){
  const u=f.u,m=f.movie,stage=f.stage;
  const lift=m==='lift'?sim.ascent(u).lift:stage==='prairie'?0:1;
  const day=1-lift,course=stage==='flight'||m==='turbo'||m==='win';
  sky.material.uniforms.night.value=lift;space.visible=lift>.006;meadow.visible=day>.002;
  meadow.position.y=-lift*125;
  eruption(u,lift,m==='lift');
  fog.color.setHex(0xfde5b5).lerp(night,lift);fog.density=.019*day+.00268;
  light.intensity=1.84-.246*lift;sun.intensity=1.862-.06*lift;
  light.color.copy(skyColor).lerp(blue,lift);light.groundColor.copy(warm).lerp(mauve,lift);
  clouds.rotation.y=.0057*t;stars.rotation.y=t*.002;planet.rotation.y=t*.012;earth.rotation.y=t*.062;
  twinkleMat.opacity=.544+.442*sin(t*2.381);
  for(let i=0;i<meteors.length;i++){
   const o=meteors[i],u=(t*.081+i*.232)%1;
   o.visible=u<.281;
   if(o.visible){
    o.position.set(71-545*u,i*11-10-121*u,-72+u*42);
    o.scale.setScalar(ease(u/.031)*ease((.281-u)/.039));
    o.rotation.set(-.237,1.65,.219,'ZXY')
   }
  }
  for(let i=0;i<butterflies.length;i++){
   const o=butterflies[i],k=t*.52+i*2.4;
   o.position.set(cos(k)*(3+i*.72),1.2+sin(k*5+i)*.556,sin(k)*8);o.scale.x=.68+.311*sin(t*24+i);
   o.rotation.y=k
  }
  const jack=m==='pipe'?1-ease((u-2.309)/1.44):0;
  pipe.position.y=-1.944*(1-jack);pipe.visible=jack>.012;
  sillage(t,course,m,u);
  for(const s of stamps)for(const o of s)o.count=0;
  if(!course){
   const remap=m==='ring'||m==='join',intro=m==='lift',flee=m==='flee';
   const liftOff=ease((u-10.317)/2.528);
   couplings(m);
   for(const a of terrain.tiles){
    if(a.area==='prairie'||a.area==='table')continue;
    if(intro){
     if(a.area==='orbit'&&u>9.537){
      const k=ease((u-9.599-(a.id%9)*.117)/2.477);
      // Au point d'arrivée la pelouse se raccorde exactement aux collisions.
      const rise=1-k;
      tile(a,a.x*(1+rise*.326),a.y-rise*(9.03+sin(a.id)*4.3),a.z+5.9*rise,k,0,rise*.439)
     }
    }else if(remap){
     regroupTile(a,u,m==='ring')
    }else if(a.area===(stage==='launch'?'table':stage)){
     if(a.hole&&a.area!=='orbit'&&!flee)continue;
     tile(a,a.x,flee?a.h*(1-ease(u/2.4)):a.h,a.z)
    }
   }
   if((stage==='orbit'||intro)&&(!intro||u>10.312)){
    const c=intro?sim.ascent(u):m==='ring'?sim.regroup(u,true):f;
    const k=intro?liftOff:1;
    slab(true,0,intro?0:c.x,(intro?c.bossY:c.y)-.068,intro?c.bossZ:c.z,4.173+(m==='ring'?.239*c.k:0),0,0,k)
   }
   if(stage==='circle'){
    const k=m==='join'?1-ease((u-2.606)/1.988):1;
    slab(true,0,0,-.076-(1-k)*7.419,0,4.412,t*.065,0,k)
   }
  }
  icing.show(m,u,stage);grass.finish();
  for(const s of stamps)for(const o of s){o.visible=o.count>0;if(o.count)o.instanceMatrix.needsUpdate=true}
  const fracture=m==='lift',early=m==='pipe'||fracture;
  shadowChef.visible=(!course&&stage!=='launch'&&!m&&chef.root.visible)||early;
  const foot=fracture?sim.ascent(u):null;
  const size=fracture?foot.size:f.size;
  shadowChef.position.set(f.x,(foot?.bossY??f.y)+.046,foot?.bossZ??f.z);
  shadowChef.scale.set(size*.236,.008,size*.195);
  shadeSpell.visible=fracture&&u>5.337&&u<7.756;
  if(shadeSpell.visible){
   const a=ease((u-6.121)/1.357),k=ease((u-5.337)/.488)*(1-.766*a);
   shadeSpell.position.set(.757+.126*a,.052,-.946+.517*a);
   shadeSpell.scale.set(.55*k,.008,.247*k)
  }
  shadeAmber.visible=fracture&&u<11.38;
  if(shadeAmber.visible){
   const y=p.y,k=.712*max(.001,1-y*.369);
   shadeAmber.position.set(p.x,.057,p.z);shadeAmber.scale.set(k,.008,k*.671)
  }
  const circle=f.stage==='circle'&&m!=='join'||m==='ring',active=circle&&f.tablets.some(n=>n>0);
  lip.visible=!m&&(f.phase===1||f.phase===2);
  if(lip.visible){
   const k=f.bounce/.79,q=sim.podium;
   lip.position.set(q.x,q.h+.135,q.z);lip.rotation.y=t*.27;
   lip.scale.set(q.r,1.4+4.878*k,q.r);
   if(k>.02&&rnd()<.7){
    const a=32*t;
    sparks.bit(q.x+q.r*sin(a),q.h+.119,q.z+q.r*cos(a),0xffd25c,0,4,.084,.173,.317,2)
   }
  }
  splinters.visible=f.shieldBreak>0&&!m;
  if(splinters.visible){
   splinters.position.set(f.x,f.y+.75,f.z);
   const v=1-f.shieldBreak/.857;
   for(let i=0;i<shards.length;i++){
    const o=shards[i],a=2.4*i,r=3.79+(4.14+sin(i)*1.534)*v;
    o.position.set(sin(a)*r,3.8+3.1*cos(i*4.16)+2.82*sin(v*PI)-6*v*v,cos(a)*r);
    o.rotation.set(v*8.46,a+v*5.61,a+v*4.54);
    o.scale.setScalar(1-ease((v-.41)/.59))
   }
  }
  temple.visible=!!(active||f.guard&&!m);
  const ripple=f.phase===2&&!m?sin(PI*sat(f.capture/.74)):0;
  shield.material.opacity=.152+ripple*.233;
  seal.scale.setScalar(1+ripple*.123);
  temple.position.set(f.guard?f.x:0,f.guard?f.y:0,f.guard?f.z:0);
  seal.position.y=3.149+sin(t*2)*.209;seal.rotation.y=t*.421;shield.rotation.y=-.108*t;
  temple.scale.setScalar(m==='ring'?max(.001,ease((u-4.874)/1.31)):f.guard?1.26:1);
  pedestals.forEach(({altar,choc,crown},i)=>{
   const a=terrain.tablets[i];altar.visible=circle&&f.tablets[i]>0;
   if(!altar.visible)return;
   altar.position.set(a.x,a.h,a.z);
   const appear=m==='ring'?ease((u-4.98-i*.36)/.813):ease((1.338-(f.reforge||0)-.151*i)/.616);
   altar.scale.setScalar(max(.001,appear));
   choc.position.y=1.656+sin(t*3+i)*.125;choc.rotation.set(.138*sin(t*2),atan(a,p)+.337*cos(t*2+i),.108*sin(t*3.1));
   crown.position.y=3.068+.213*sin(t*4+i);crown.rotation.y=t*.986;
   if(rnd()<.281)sparks.bit(a.x+rnd()*2-1,a.h+.281,a.z+rnd()*2-1,gold,0,2.52,0,.087,1.073,0)
  });
  earth.visible=lift>.01;earth.position.set(39,-32,-58);
  if(m==='turbo'&&u>8.994||m==='win'){
   const k=m==='win'?1:ease((u-9.053)/2.713);earth.position.set(39-39*k,-32+4*k,-58+9*k)
  }
 }
 const atan=(a,p)=>Math.atan2(p.x-a.x,p.z-a.z);
 const night=new T.Color(0x251342),warm=new T.Color(0xffdea6),mauve=new T.Color(0xe496e3),blue=new T.Color(0xcfdfff),skyColor=new T.Color(0xfff9ff);
 return {frame,fog,sky,earth,planet,shadowChef};
}

// L'ensemble des dangers emploie une réserve de modèles. Aucun nouveau
// matériau n'est créé lorsqu'un projectile explose ou sort du champ.
function AmberArtillerie(T,B,root,sim,M,sparks,boss){
 const {f}=sim,{PI,min,max,hypot,sin,cos,abs}=Math;
 const {group,cyl,stone,ball,box,beam,ring,band,star,bake,mat}=B;
 const un=c=>mat(c,false),em=0xff3755,bright=0xffd760,white=0xfff4da;
 const sat=n=>min(1,max(0,n)),up=new T.Vector3(0,1,0),v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
 const warning=new T.MeshBasicMaterial({color:0xea153c,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide});
 const pool=new Map();
 function one(key,make){
  if(!pool.has(key))pool.set(key,{all:[],index:0});
  const p=pool.get(key),j=p.index++;
  if(!p.all[j])p.all[j]=make();
  const o=p.all[j];o.visible=true;return o
 }
 function unused(){
  for(const p of pool.values()){for(let n=p.index;n<p.all.length;n++)p.all[n].visible=false;p.index=0}
 }
 function ray(from,to,color,width){
  const g=one('line'+color,()=>{
   const q=group(root);
   cyl(q,white,0,.5,0,.37,1,1,6,false);
   cyl(q,new T.MeshBasicMaterial({color,transparent:true,opacity:.639,depthWrite:false,blending:T.AdditiveBlending}),0,.5,0,.934,1,1,6);
   cyl(q,new T.MeshBasicMaterial({color,transparent:true,opacity:.166,depthWrite:false}),0,.5,0,1.66,1,1,6);return q
  });
  g.position.copy(from);v.subVectors(to,from);g.scale.set(width,max(.001,v.length()),width);g.quaternion.setFromUnitVectors(up,v.normalize())
 }
 function ringOn(x,y,z,r,c,width=.067){
  const o=one('circle'+c+width,()=>band(root,c,0,0,0,1,width/2));
  o.position.set(x,y,z);o.scale.set(max(.001,r),max(.001,r),1);
  return o
 }
 function warn(x,y,z,r,q,t){
  const g=one('danger',()=>{
   const g=group(root);
   cyl(g,warning,0,0,0,1,.023,1,30);
   for(let j=0;j<4;j++){
    const o=group(g);o.rotation.y=j*PI*.5;
    for(const s of [-1,1])box(o,un(white),s*.077,.01,.867,.064,.023,.264,0).rotation.y=s*.606;
   }
   bake(g);return g
  });
  g.position.set(x,y,z);g.scale.set(r,1,r);g.rotation.y=t*1.287;
  ringOn(x,y+.019,z,r,em,.133);ringOn(x,y+.032,z,r*sat(q),bright,.116)
 }
 function slab(x,y,z,w,h,d,yaw,c=em){
  const o=one('box'+c,()=>box(root,c===-1?warning:un(c),0,0,0,1,1,1));
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw
 }
 function meteor(large,index=0){
  const g=group(root);
  stone(g,large?0x4a1f2c:0x622b32,0,0,0,1,.954,1,1);
  // Les fissures incandescentes et les cabosses distinguent l'armure.
  for(let n=0;n<16;n++){
   const k=n*2.399+index,y=(n-7.5)/8,r=Math.sqrt(1-y*y),o=group(g,.821*r*sin(k),.82*y,.821*r*cos(k));
   o.rotation.set(-Math.asin(y),k,.11*sin(n),'YXZ');
   B.facet(o,large?0x38152b:0x663333,0,0,0,.727,.645,.324,'bevel');
   B.facet(o,large?n%2?0x78303c:0x58273b:n%2?0xa4583c:0x8c4035,0,.021,.143,.633,.52,.233,'bevel');
   box(o,un(large?0xff542f:0xffac55),0,.193,.266,.389,.036,.03);
   if(n%3===0)box(o,large?0xff6725:0xb26549,.193,.055,.266,.031,.311,.047,.05);
   if(large&&n%2===0){
    B.facet(o,0x331634,0,0,.241,.287,.287,.069,'bevel').rotation.z=PI*.25;
    B.facet(o,un(0xff7543),0,0,.281,.167,.167,.065,'gem').rotation.z=PI*.25
   }
  }
  if(large){
   for(let j=0;j<2;j++)ring(g,un(j?0xfd385b:0xff9454),0,0,0,1.176,.037).rotation.x=.643+j*1.217;
   for(let j=0;j<5;j++){
    const o=group(g);o.rotation.set(.562,j*1.257,0,'YXZ');
    stone(o,0x53203a,0,0,1.115,.232,.267,.33);
    box(o,un(0xff6d44),0,0,1.417,.075,.075,.055,PI/4)
   }
  }
  bake(g);return g
 }
 const rubble=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({flatShading:true}),196);
 const debrisNode=new T.Object3D(),colorRock=new T.Color(),chocColors=[0x4d1f36,0xbb6f3a,0xffa644,0x863343];
 root.add(rubble);rubble.count=0;rubble.frustumCulled=false;rubble.instanceMatrix.setUsage(T.DynamicDrawUsage);
 function flightFX(t){
  rubble.count=0;
  for(const o of f.debris){
   const q=sat(o.age/o.life);
   if(o.i===4){
    const splash=one('asterBurst',()=>{
     const g=group(root);
     for(const j of [-1,1])ring(g,un(j===-1?white:0xff974a),0,0,0,1+j*.077,.026).rotation.x=j*.523;
     for(let j=0;j<12;j++){
      const n=group(g);n.rotation.z=j*PI/6;
      stone(n,un(j%3?bright:white),1.061,0,.02,.22,.043,.028)
     }
     bake(g);return g
    });
    splash.position.set(o.x,o.y,o.z);splash.rotation.z=q*.419;
    splash.scale.setScalar(o.size*(.21+2.251*(1-(1-q)**3)));
    const flash=one('asterFlash',()=>stone(root,new T.MeshBasicMaterial({color:0xffefa0,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}),0,0,0,1));
    flash.position.copy(splash.position);flash.scale.setScalar(1.746*o.size*sin(q*PI));flash.material.opacity=1-q;
    continue
   }
   if(rubble.count>=196)break;
   const w=o.size*(1-q*q);
   debrisNode.position.set(o.x,o.y,o.z);debrisNode.scale.set(w*1.562,w,w*.861);
   debrisNode.rotation.set(o.rot+q*7.274,q*6.842,o.rot+2.669*q);debrisNode.updateMatrix();
   rubble.setColorAt(rubble.count,colorRock.setHex(chocColors[o.i]));
   rubble.setMatrixAt(rubble.count++,debrisNode.matrix)
  }
  rubble.visible=rubble.count>0;
  if(rubble.visible){rubble.instanceMatrix.needsUpdate=rubble.instanceColor.needsUpdate=true}
  for(const o of f.rocks){
   const g=one('rock'+o.big+o.shape,()=>meteor(o.big,o.shape));
   g.position.set(o.x,o.y,o.z);g.scale.setScalar(o.r*sat(o.age*6.6));
   g.rotation.set(t*1.113+o.seed,o.seed+t,t*.76);
   if(o.scorch){
    const glint=one('deflect',()=>stone(root,new T.MeshBasicMaterial({color:0xff5534,transparent:true,opacity:.63,depthWrite:false}),0,0,0,1,1,1,1));
    glint.position.copy(g.position);glint.scale.setScalar(o.r*1.237);glint.material.opacity=o.scorch*1.619
   }
   const head=one('wake'+o.big,()=>{
    const g=group(root);
    for(let i=0;i<6;i++){
     const a=i*PI/3;
     const flare=stone(g,un(i%2?o.big?0xee3a25:0xd06826:o.big?0xff8238:0xffd268),.751*sin(a),.751*cos(a),-1.024,.171,.171,1.425+.339*sin(3.018*i));
     flare.rotation.x=.175*cos(a);flare.rotation.y=-.175*sin(a)
    }
    bake(g);return g
   });
   head.position.copy(g.position);const r=g.scale.x;head.scale.set(r,r,r*(.824+.171*sin(t*24+o.seed)));
   head.rotation.set(-Math.atan2(o.vy,o.vz),Math.atan2(o.vx,o.vz),t*.893+o.seed,'YXZ');
   if(f.threat===o||f.lock===o){
    const danger=f.threat===o,hot=danger?em:o.big&&f.charge<.91?bright:0x97ffed;
    const brace=one('lock'+hot,()=>{
     const g=group(root);
     for(let j=0;j<4;j++){
      const k=group(g);k.rotation.z=PI*.5*j;
      const arc=band(k,hot,0,0,0,1,.053,.381,.829,8);arc.rotation.x=0;
      box(k,un(white),.668,.668,0,.064,.064,.06,PI*.25)
     }
     bake(g);return g
    });
    brace.position.set(o.x,o.y,o.z+.082);
    brace.scale.setScalar(o.r*(1.442+.138*sin(t*14)));brace.rotation.z=t*(danger?-2.004:.784)
   }
   sparks.bit(o.x,o.y,o.z,0xff8e47,sin(t)*2,cos(t)*2,-4,.283,.394,0,2.573)
  }
  for(const o of f.beams){
   a.set(o.x,o.y,o.z);b.set(o.end.x,o.end.y,o.end.z);
   const v=sat(1-o.age/.197);
   for(const s of [-1,1]){
    a.x=o.x+s*.828;
    ray(a,b,o.heavy?bright:0x24f7ff,(o.heavy?.216:.114)*v)
   }
   if(o.heavy){
    a.x=o.x;ray(a,b,0xff5634,.443*v);
    for(let i=0;i<3;i++){
     const hoop=one('reticleTrail',()=>ring(root,un(white),0,0,0,1,.058));
     hoop.position.lerpVectors(a,b,sat((1-v)*1.32-.217*i));hoop.scale.setScalar(.966*v)
    }
   }
  }
 }
 function shardTower(){
  const g=group(root);
  for(let i=0;i<5;i++){
   const k=i*PI/2,r=i===4?0:.507;
   const o=group(g,r*sin(k),0,r*cos(k));o.rotation.y=k;
   const h=i===4?2.978:1.04+.228*i,w=i===4?.556:.29;
   o.rotation.x=i===4?-.036:.224;
   cyl(o,0x220f24,0,.28*h,0,w,.56*h,1,4).rotation.y=PI/4;
   cyl(o,i%2?0x652639:0x471633,0,.765*h,0,w,.452*h,.02,4).rotation.y=PI/4;
   for(let j=0;j<4;j++){
    const face=group(o);face.rotation.y=j*PI*.5;
    for(let n=0;n<3;n++){
     const y=(n+.5)*h*.179;
     B.facet(face,i===4?0x62283b:0x71302f,0,y+.016,.711*w,w*1.257,h*.139,.066,'bevel');
     box(face,i===4?0xa86643:0xbb7146,0,y+h*.056,.769*w+.02,w*.922,.027,.014)
    }
    box(face,un(0xff5634),0,.559*h,w*.721,w*1.3,.047,.061)
   }
  }
  bake(g);return g
 }
 function scorch(){
  const g=group(root);
  cyl(g,un(0x361933),0,0,0,.962,.056,1,13);
  cyl(g,un(0x973638),0,.024,0,.793,.048,1,14);
  cyl(g,un(0xff5727),0,.047,0,.655,.038,1,13);
  for(let i=0;i<11;i++){
   const a=2.399*i,r=.882+.064*sin(i*1.205),o=group(g,r*sin(a),.024,r*cos(a));o.rotation.y=a;
   stone(o,i%3?0x53222f:0x732f24,0,.031,0,.302,i%2?.125:.191,.197);
   box(o,un(i%3?0xff9337:0xffe969),0,.069,-.195,.044,.024,.522,.11);
   stone(o,un(0x372338),.055,.046,-.46,.154,.032,.136)
  }
  bake(g);return g
 }
 function wingTrace(t,p){
  const n=one('wingTrace',()=>{
   const g=group(root);
   for(const s of [-1,1])for(let j=0;j<4;j++){
    const o=group(g);
    o.rotation.z=s*(.38+j*.235);
    B.facet(o,un(j%2?0xd4e7ff:0x9cdbfc),0,.267+j*.149,0,.184,.731,.094,'gem');
    box(o,un(white),0,.492+j*.149,.066,.059,.342,.017)
   }
   bake(g);return g
  });
  const a=f.returning||f.blink,movie=!a,u=movie?sat((f.u-1.322)/4.946):a.u;
  const wind=sin(PI*u),stretch=movie?1.287*wind:.274+.739*wind;
  n.position.set(p.x-.33*sin(p.face),p.y+.763,p.z-.33*cos(p.face));
  n.rotation.set(.16*sin(14*t),p.face+PI,0,'YXZ');
  n.scale.set(stretch*(1+.139*sin(14*t)),stretch*(1-.088*sin(14*t)),stretch);
  const color=f.returning||f.movie==='ring'?0x6cf0ff:0xe697ff;
  if(movie){
   if(stretch>.126)for(const d of [-1,1]){
    const x=d*stretch*cos(p.face),z=-d*stretch*sin(p.face);
    sparks.bit(p.x+x,p.y+1.16,p.z+z,color,d*.378,-2.68,.514,.116,.596,.422)
   }
   return
  }
  for(let i=0;i<3;i++){
   const q=(t*2.83+i/3)%1;
   ringOn(p.x,p.y+.083+q*1.792,p.z,.47+.23*sin(q*PI),color,.116);
   sparks.bit(p.x+.868*sin(18*t+i*2.1),p.y+.839,p.z+.868*cos(18*t+i*2.1),i?color:white,0,-1.722,0,.087,.364,3)
  }
 }
 function locator(t,p){
  const tile=f.jumpTo;
  if(!tile||f.blink||f.returning||f.movie||f.selected!==1||f.phase===4)return;
  const goal=tile.beacon!=null&&f.tablets[tile.beacon]>0;
  const x=tile.x,y=tile.h+.067,z=tile.z;
  const g=one('landing',()=>{
   const g=group(root);
   for(let i=0;i<6;i++){
    const o=group(g);o.rotation.y=i*PI/3;
    band(o,0xcf87ff,0,0,0,1.479,.093,.122,.802,14);
    for(const s of [-1,1])box(o,un(0xfff3ff),s*.088,.019,1.786,.079,.047,.297).rotation.y=s*.658
   }
   bake(g);return g
  });
  g.position.set(x,y,z);g.rotation.y=t*.606;
  const v=1+sin(t*5.26)*.082;g.scale.setScalar(v);
  if(goal||f.charge)ringOn(x,y+.039,z,.732+.504*((t*1.676)%1),0xffcf6e,.087)
 }
 // Rouleau de chocolat, bagues en cuivre et filets de sucre torsadé.
 function pinModel(length){
  const n=group(root),core=group(n);
  const shaft=(r,z,h,c)=>{cyl(core,c,0,0,z,r,h,1,14).rotation.x=PI/2};
  shaft(.558,0,length,0x55233a);
  for(const s of [-1,1]){
   const end=s*length*.5;
   shaft(.613,end-.14*s,.244,0xc67332);
   shaft(.592,end-.283*s,.086,0xffcb65);
   shaft(.481,end,.092,0xf5c384);
   shaft(.205,end+.38*s,.761,0xa25131);
   shaft(.237,end+.19*s,.146,0x702c37);
   shaft(.241,end+.705*s,.128,0xffb746);
   shaft(.196,end+.794*s,.065,0xe06f38);
   for(let j=0;j<10;j++){
    const a=PI*j/5;
    stone(core,un(bright),.6*sin(a),.6*cos(a),end-.13*s,.057,.058,.067);
   }
  }
  const span=length-.8;
  for(let i=0;i<32;i++){
   const a=i*.247,z=span*(i/31-.5);
   for(const s of [0,PI]){
    const x=.55*sin(a+s),y=.55*cos(a+s);
    const b=box(core,s?0xe89042:0xffe6bc,x,y,z,.191,.056,span/18);
    b.rotation.set(0,.558,-a-s,'ZXY')
   }
  }
  bake(core);n.userData.core=core;return n
 }
 function pin(h,t){
  const {a,r,inner,y,age,life,outer,dir}=h,mid=(inner+r)*.5;
  const n=one('rouleau'+outer,()=>pinModel(r-inner));
  const k=sat(1+age/h.warn);
  n.position.set(mid*sin(a),y+3.776*(1-k*k),mid*cos(a));
  n.rotation.y=a;
  n.scale.setScalar(max(.001,min(sat(k*3),sat((life-age)*8))));
  n.userData.core.rotation.z=-age*dir*(outer?17.43:10.126);
  if(age<0){
   // Flèches de sucre sur la trajectoire, côté d'arrivée.
   for(let i=0;i<8;i++){
    const phase=i/8,w=a+h.arc*phase;
    const radius=mid+.65*sin(phase*PI);
    if(k+.171<phase)continue;
    for(const s of [-1,1]){
     const d=radius+.24*s;
     slab(d*sin(w),max(.1,y-.526),d*cos(w),.72,.094,.139,w+dir*s*.868,phase>k?em:bright)
    }
   }
  }else{
   const theta=t*40.74;
   for(const s of [-1,1]){
    const d=mid+.377*(r-inner)*sin(theta+s);
    sparks.bit(d*sin(a),y-.369,d*cos(a),s>0?0xffbd63:0xffebc3,-dir*cos(a)*3.56,1.318,dir*sin(a)*3.56,.123,.446,2)
   }
  }
 }
 // Le Poing solaire s'éteint en fin de course. Ses couleurs sont déjà
 // inscrites sur les sommets par bake ; le matériau commun reste opaque.
 function solarWave(key,alpha,build){
  const g=one(key,()=>{
   const g=group(root);
   build(g);bake(g);
   const light=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
   g.traverse(o=>{if(o.isMesh)o.material=light});
   g.userData.light=light;
   return g
  });
  g.userData.light.opacity=alpha;
  return g
 }
 function dim(t){
  const u=sat(t);
  return 1-u*u*(3-2*u)
 }
 function groundFX(t,p){
  if(f.movie){
   if((f.movie==='ring'||f.movie==='join')&&f.u>1.322&&f.u<6.268)wingTrace(t,p);
   return
  }
  if(f.returning||f.blink)wingTrace(t,p);
  locator(t,p);
  if(f.chargeHit>0){
   const k=sat(1-f.chargeHit/.593),travel=1-(1-k)**1.5;
   const alpha=dim((k-.22)/.78);
   const v=solarWave('haloCounter',alpha,g=>{
    for(let i=0;i<10;i++){
     const h=group(g);h.rotation.y=PI*.2*i;
     const a=stone(h,un(i%2?0xff572a:0xffce73),0,.024,1.34,.195,.487,.184);
     a.rotation.z=.415;
     box(h,un(white),0,0,.842,.047,.026,.841)
    }
   });
   v.position.set(p.x,p.y+.268,p.z);v.rotation.y=travel*1.486;
   v.scale.set(.55+2.493*travel,1.566*sin(PI*k),.55+2.493*travel);
   const rim=solarWave('solarRim',alpha,g=>band(g,bright,0,0,0,1,.0435));
   rim.position.set(p.x,p.y+.08,p.z);
   rim.scale.setScalar(.531+3.46*travel)
  }
  if(f.head)for(const o of sim.steps){
   const v=sat((f.stairTime-.142*(o.rank-1))/.53);
   if(v>.25){
    // L'orientation des chevrons suit la courbe au lieu de viser le centre.
    const guide=one('trailStep',()=>{
     const g=group(root);
     for(const s of [-1,1]){
      box(g,un(0x743746),s*.249,0,0,.753,.032,.311).rotation.y=s*.632;
      box(g,un(0xffcb38),s*.249,.022,0,.697,.03,.203).rotation.y=s*.632;
      box(g,un(white),s*.235,.047,.067,.612,.028,.089).rotation.y=s*.632
     }
     bake(g);return g
    });
    const az=Math.atan2(o.next.x-o.x,o.next.z-o.z);
    const pulse=.5+.5*sin(t*6.4-o.rank*.951),d=.32+.314*pulse;
    const x=o.x+d*sin(az),z=o.z+d*cos(az);
    guide.position.set(x,(sim.floorY(x,z)??o.h)+.22+.052*pulse,z);
    guide.rotation.set(.174,az,0,'YXZ');
    guide.scale.setScalar(v*(.91+.217*pulse))
   }
   if(sin(t*4-o.rank*.91)>.67)sparks.bit(o.x+.654*cos(38*t),o.h+.116,o.z+.603*sin(41*t),0xffdd94,0,1.486,0,.096,.434,.31)
  }
 }
 // Les douze carrés de la tablette se détachent en deux temps. Les
 // premiers ricochent sur le socle, le coeur rejoint le bouclier.
 function brokenBar(h,t){
  const u=h.age/h.life;
  for(let j=0;j<12;j++){
   const k=sat((u-.021*(j%3))/.933),arc=sin(PI*k),col=j%3-1,row=Math.floor(j/3)-1.5;
   const o=one('goldShard',()=>M.chocolate(root,'gold',1,1));
   const a=j*2.39996+h.turn,drift=k*(2.33-.841*k),r=1.169+.45*sin(j);
   const high=1.846+row*.416,hop=(2.058+.724*cos(j))*arc;
   let y=high*(1-k)+hop-1.144*k*k;
   if(y<.151)y=.151+abs(y-.151)*.387;
   o.position.set(h.x+sin(a)*r*drift+.469*col,h.y+y,h.z+cos(a)*r*drift);
   o.rotation.set(6.415*k+col,2*a+k*7.451,-8.25*k*row);
   o.scale.setScalar(max(.002,.921*(1-sat((k-.677)*3.096))));
  }
  const k=sat(h.age/.455);
  if(k<1){
   for(let j=0;j<5;j++){
    const q=sat(k-.057*j),r=13.92-10.101*q;
    const w=one('sealPearl',()=>stone(root,un(0xffdf70),0,0,0,1));
    w.position.set(r*sin(h.turn),h.y+1.336+1.93*q+2.03*sin(q*PI),r*cos(h.turn));
    w.rotation.set(q*12,2*j+.348*t,q*9);
    w.scale.setScalar(.129+.072*(4-j))
   }
  }
 }
 function sugarStamp(){
  const o=group(root),stamp=group(o);
  for(const [color,y,r,h] of [
   [0x532638,.087,1.654,.123],[0xe08940,.193,1.717,.161],[0xffdb7a,.307,1.738,.089],
   [0x772d26,.647,1.646,.638],[0xaf572c,.933,1.661,.141],[0xffd961,1.021,1.693,.079],
   [0xb85a30,1.113,1.573,.127],[0xd78445,1.203,1.047,.118],[0x6d3031,1.324,.686,.227]
  ])cyl(stamp,color,0,y,0,r,h,1,16);
  for(let j=0;j<16;j++){
   const k=group(stamp);k.rotation.y=PI*j/8;
   B.facet(k,j%2?0xa9502a:0xdf8841,0,.62,1.613,.568,.486,.11,'bevel');
   box(k,un(j%2?0xffffa4:0xffae51),0,.618,1.686,.189,.189,.059,PI*.25);
   if(!(j%2))box(k,un(0xff7346),0,.074,1.692,.207,.158,.09,PI*.25)
  }
  band(stamp,0xffd871,0,-.018,0,1.411,.118);
  const relief=group(stamp,0,-.041,0);relief.rotation.x=PI*.5;
  star(relief,0,0,0,1.163,0xf3a12f);
  star(relief,0,0,.095,.878,0xffed92);
  bake(stamp);return o
 }
 function stampArm(){
  const g=group(root);
  for(const [color,y,r,h] of [
   [0x5b2434,.411,.167,1.386],[0xd66538,-.261,.216,.084],[0xffc15b,-.286,.226,.041],
   [0xffc15b,.192,.204,.059],[0x412443,.513,.217,.57],[0xf09b3f,.621,.225,.318],
   [0xffdf84,.753,.262,.074],[0x802d35,.824,.283,.109]
  ])cyl(g,color,0,y,0,r,h,1,9);
  bake(g);return g
 }
 function stampStrike(h,t){
  const u=h.age,back=h.broken?sat((u-h.start)/.972):sat((u-.35)/.833);
  const raise=sat((u+h.warn)/.526),s=raise*(1-back*back);
  const w=h.broken?h.start:u;
  const wind=1-sat((w+.353)/.353)**2;
  const strength=h.broken?wind+(1-wind)*sin(PI*back):wind+.62*back;
  const facing=h.a,si=sin(facing),co=cos(facing),d=h.broken?2.611*sin(PI*back):0;
  const g=one('stamp',sugarStamp),handle=one('stampArm',stampArm);
  const charge=sat((w+h.warn)/.672),height=(4.769+2.098*charge+.154*cos(t*17))*strength;
  g.position.set(h.x-(2.56*co+1.84*si)*strength,h.y+height+d,h.z+(2.56*si-1.84*co)*strength);
  g.rotation.set(-.962*strength-d*.826,facing,(-.392+sin(t*3)*.033)*strength,'YXZ');
  g.scale.setScalar(max(.001,s));
  boss.grip.getWorldPosition(a);
  g.position.lerp(a,1-s);
  b.set(0,.92*s,0).applyQuaternion(g.quaternion).add(g.position);
  v.subVectors(b,a);handle.position.copy(a);
  handle.scale.set(s,max(.001,v.length()),s);
  handle.quaternion.setFromUnitVectors(up,v.normalize());
  if(h.broken)return;
  if(u<0){
   const q=sat(1+u/h.warn);
   warn(h.x,h.y+.093,h.z,h.r,q,t);
   for(let j=0;j<4;j++){
    const a=PI*.5*j+.616*w,r=2.591-.79*q;
    const o=one('stampCue',()=>stone(root,un(bright),0,0,0,.067,.09,.241));
    o.position.set(h.x+r*sin(a),h.y+.176,h.z+r*cos(a));o.rotation.y=a;
    if(q>.449)sparks.bit(o.position.x,o.position.y,o.position.z,0xffcd6b,0,3.8,0,.066,.352,4.78)
   }
  }else if(u<.779){
   const mark=one('sealMark',()=>{
    const g=group(root);
    band(g,0xbd5841,0,0,0,1.563,.112);
    const stamp=group(g,0,.026,0);
    stamp.rotation.x=-PI*.5;star(stamp,0,0,0,1.204,0xae5236);
    bake(g);return g
   });
   mark.position.set(h.x,h.y+.09,h.z);mark.rotation.y=h.a;
   mark.scale.setScalar(sat((.779-u)/.21))
  }
 }
 function feeds(t){
  if(f.stage!=='circle'||f.movie)return;
  for(let i=0;i<3;i++){
   const h=f.tablets[i];if(h<=0)continue;
   const o=sim.terrain.tablets[i],k=sat((1.338-f.reforge-.151*i)/.616);
   if(k<=0)continue;
   const d=hypot(o.x,o.z),y=o.h+k*(1.656+.125*sin(3*t+i));
   a.set(o.x,y,o.z);b.set(o.x*3.823/d,3.18+.23*sin(1.97*t+i),o.z*3.823/d);
   const v=k*(.43+.57*h/90);
   ray(a,b,0xffac20,.181*v);
   const gem=one('tie',()=>{
    const s=group(root);
    for(const side of [-1,1])cyl(s,0xffbe41,0,side*.26,0,.367,.534,.03,5).rotation.x=side<0?PI:0;
    ring(s,un(0xffef94),0,0,0,.581,.063);bake(s);return s
   });
   gem.position.copy(b);gem.scale.setScalar(k);gem.rotation.y=Math.atan2(o.x,o.z);
   for(let j=0;j<4;j++){
    const q=(t*1.263+i*.478+j/4)%1;
    const bead=one('link',()=>stone(root,un(0xffed94),0,0,0,.167,.167,.259));
    bead.position.lerpVectors(a,b,q);
    bead.scale.setScalar(v*(.143+.138*sin(PI*q)));bead.rotation.y=gem.rotation.y;
    if(j===0)sparks.bit(bead.position.x,bead.position.y,bead.position.z,0xffce65,0,1.66,0,.076,.443,.3)
   }
  }
 }
 // Noyau blanc, bord rouge et halo identiques au rayon des pupilles.
 // Les trois épaisseurs sont indépendantes du rayon de l'onde.
 function laserHoop(h,q,t){
  const live=h.age>=0,rr=live?h.r:3.2*q;
  const thickness=live?.277+.035*sin(t*24):.028+.083*q;
  if(rr<.034)return;
  const g=one('laserHoop',()=>{
   const s=group(root);
   for(const [color,opacity,w] of [[white,1,.37],[0xff1741,.76,1],[0xff1741,.213,1.69]]){
    const material=new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,
     blending:opacity<1?T.AdditiveBlending:T.NormalBlending});
    const geo=new T.TorusGeometry(1,.01,6,108);
    geo.attributes.position.setUsage(T.DynamicDrawUsage);
    const m=new T.Mesh(geo,material);m.frustumCulled=false;m.userData.w=w;s.add(m);
   }
   return s
  });
  const base=(h.radial&&f.phase===2?.699:.587);
  for(let k=0;k<=108;k++){
   const u=PI*2*k/108,dx=cos(u),dz=sin(u);
   const y=base+(sim.floorY(h.x+rr*dx,h.z+rr*dz)??0);
   for(const m of g.children){
    const pos=m.geometry.attributes.position,w=m.userData.w*thickness;
    for(let i=0;i<=6;i++){
     const a=PI*i/3,r=rr+cos(a)*w;
     pos.setXYZ(109*i+k,h.x+r*dx,y-sin(a)*w,h.z+r*dz)
    }
   }
  }
  for(const m of g.children)m.geometry.attributes.position.needsUpdate=true;
  if(live){
   for(let i=0;i<6;i++){
    const phi=t*3.92+i*2.412,dx=cos(phi),dz=sin(phi);
    sparks.bit(h.x+rr*dx,base,h.z+rr*dz,i%2?white:0xff1741,dx*2.15,3.31,dz*2.15,.095,.336,5)
   }
  }
 }
 function draw(t,p,fp=false){
  boss.root.updateWorldMatrix(true,true);
  feeds(t);
  groundFX(t,p);
  if(f.head&&!f.movie){
   // La zone de réception de la charge est la même que celle des pieds.
   const y=6.208;
   ringOn(0,y,0,1.17,bright,.14);
   ringOn(0,y+.031,0,.996*(1-(t*1.12)%1),white,.075);
   if(p.y<5.325){
    const g=one('crown',()=>{
     const g=group(root);
     for(const s of [-1,1]){
      box(g,un(0x812731),s*.179,0,0,.59,.276,.229).rotation.z=s*.753;
      box(g,un(bright),s*.179,.095,0,.58,.205,.28).rotation.z=s*.753
     }
     bake(g);return g
    });
    g.position.set(0,y+.779+.123*sin(t*7.9),0);g.rotation.y=Math.atan2(p.x,p.z)
   }
  }
  for(const h of f.hazards){
   const {x,y,z,age:u,kind,r}=h,on=u>=0,q=sat(1+u/h.warn),j=.051+sin(28*t)*.018;
   if(kind==='press')stampStrike(h,t);
   else if(kind==='foil')brokenBar(h,t);
   else if(kind==='roller')pin(h,t);
   else if(kind==='eyes'||kind==='slice'){
    let xx=x,zz=z;
    if(kind==='slice'){
     const k=sat(u/h.life);
     xx=h.start.x+(h.end.x-h.start.x)*k;zz=h.start.z+(h.end.z-h.start.z)*k;
     for(const side of [-1,1])slab(x+(h.along?1:0)*side*1.42,.09,z+(h.along?0:1)*side*1.42,.093,.05,15.2,h.along?0:PI/2,on?bright:em);
     slab(x,.079,z,2.944,.034,15.3,h.along?0:PI/2,-1)
    }else warn(x,y+.079,z,r+.126,q,t);
    for(let i=0;i<2;i++){
     boss.pupils[i].getWorldPosition(a);b.set(xx+(i?.16:-.16),y+.081,zz);
     ray(a,b,on?0xff1741:em,on?.194+j:.017+.021*q);
    }
    if(on){sparks.bit(xx,y+.1,zz,0xff7844,cos(t*82)*3,5,sin(t*82)*3,.144,.45,10,1.66)}
   }else if(kind==='meteor'||kind==='spike'){
    if(!on)warn(x,y+.071,z,r,q,t);
    const sp=kind==='spike';
    const o=sp?one('tower',shardTower):one('stone',()=>meteor(0));
    const s=sp?1:1.576;
    const d=on?0:18*(1-q*q);
    const sink=on&&sp?.227*sin(PI*sat(u/.268)):0;
    o.position.set(x,y+(sp?-.019:.78)+d-sink,z);
    o.scale.setScalar(s*sat(1-(u-h.life+.26)/.26));
    o.rotation.set(sp?.052+sink*.438:t*2.1,h.variant+t*(sp?0:2),sp?.074:t);
    if(!on&&q>.283){
     sparks.bit(x,y+d+.741,z,sp?0xff975e:bright,cos(t*35),6.799,sin(t*26),.146,.344,.668,2.7);
     if(!sp)sparks.bit(x+.431*sin(t*34),y+d+1,z+.457*cos(t*34),0xc43a28,0,9,0,.373,.385,1)
    }
    if(sp&&u>0&&u<.345)ringOn(x,y+.088,z,.4+u*3.47,0xfaaa4a,.177)
   }else if(kind==='shock'){
    const v=sat(h.age/h.life);
    ringOn(x,y+.133,z,.18+r*(1-(1-v)**3),h.red?0xff9868:0xe09bff,.127);
    ringOn(x,y+.162,z,.144+r*.829*v,white,.069)
   }else if(kind==='ember'){
    const scale=r*sat((h.life-u)*2.617);
    const g=one('ember',scorch);
    g.position.set(x,y+.016,z);g.scale.set(scale,max(.051,scale),scale);g.rotation.y=3.15*x;
    const theta=2.4*x+z+t*11.116;
    if(sin(theta*2)>.12)sparks.bit(x+cos(theta)*scale*.52,y+.173,z+sin(theta)*scale*.52,
     h.meteor?0xffd767:0xff8531,.22*cos(theta),1.356+.5*cos(theta),.33*sin(theta),.094,.467,.274,2.338);
    ringOn(x,y+.097,z,scale*(.657+.068*sin(theta)),0xffb342,.173)
   }else if(kind==='fault'){
    if(!on)warn(x,y+.077,z,r,q,t);
    for(let i=0;i<5;i++){
     const a=i*1.256;
     slab(x+.5*sin(a),y+.089,z+.5*cos(a),.089,.042,2*q,a,bright)
    }
   }else if(kind==='shard'){
    const o=one('shard'+!!h.praline,()=>{
     const g=M.chocolate(root,'milk',2,2);
     if(h.praline){
      ring(g,un(0xffce70),0,0,0,.768,.058);
      for(const s of [-1,1])star(g,0,0,.298*s,.277,0xfff1b1)
     }
     return g
    });
    o.position.set(x,y,z);o.scale.setScalar(on?.868:.316+.453*q);
    o.rotation.set(.976+t*2,t*6.676,PI*.25);
    if(!on)slab(x+h.vx*.257,.148,z+h.vz*.257,.092,.092,3.54,Math.atan2(h.vx,h.vz),em);
    if(h.praline&&on){
     const d=hypot(p.x-x,p.z-z);
     if(h.chimed&&d<6.56){
      const lock=one('counter',()=>{
       const g=group(root);
       for(let j=0;j<4;j++){
        const w=group(g);w.rotation.z=j*PI*.5;
        box(w,un(0xffd25a),0,1.01,0,.248,.246,.146,PI*.25);
        box(w,un(white),0,1.01,.082,.106,.106,.082,PI*.25)
       }
       bake(g);return g
      });
      lock.position.set(x,y,z);
      lock.rotation.set(0,Math.atan2(p.x-x,p.z-z),t*4,'YXZ');
      lock.scale.setScalar(.716+.79*sat((d-1.6)/4.3))
     }
    }
    if(on&&hypot(x-p.x,z-p.z)>3.74&&Math.random()<.773)sparks.bit(x,y,z,0xffc460,0,.5,0,.086,.311,0)
   }else if(kind==='wave'){
    if(h.radial){
     laserHoop(h,q,t)
    }else{
     const k=sin(h.a),l=cos(h.a);
     if(!on){
      for(const s of [-1,1])slab(x+6*k+3.89*s*l,.093,z+6*l-3.89*s*k,.144,.062,12,h.a,em);
      slab(x+6*k,.087,z+6*l,7.88,.054,12,h.a,-1)
     }else{
      for(let j=-4;j<=4;j++){
       const o=one('crest',()=>stone(root,0xff9134,0,0,0,.67,1.05,.74));
       o.position.set(x+k*r+j*l,.163+.219*cos(t*18+j),z+l*r-j*k);
      }
      slab(x+k*r,.91,z+l*r,8,.117,.274,h.a,bright)
     }
    }
   }
  }
  // Projection avant le contact, brève compression à l'impact puis retrait.
  if(f.solar&&f.solar<AmberSorts[2].swing||f.recoil>0){
    const o=sim.solarArc(p),progress=o.q,yaw=o.a;
    const fall=f.recoil?sat((AmberSorts[2].recovery-f.recoil)/.145):0;
    const g=one('fournaise',()=>{
     const g=group(root),glove=group(g);
     B.facet(glove,0xaa2930,0,0,0,1.067,.758,1.041,'bevel');
     for(let j=0;j<4;j++){
      const n=(j-1.5)/1.5,x=n*.457;
      B.facet(glove,j%2?0xff7533:0xf55126,x,.027-.081*n,.37-.122*n*n,.354,.887-.184*n*n,.676,'bevel');
      B.facet(glove,un(0xffcb50),x,.22,.594-.117*n*n,.321,.269,.244,'bevel');
      box(glove,un(0xfff0a2),x,.285,.719-.118*n*n,.205,.048,.021)
     }
     B.facet(glove,0xff7832,-.567,-.167,.17,.492,.491,.727,'bevel').rotation.x=-.452;
     for(const [c,z,r,w] of [[0x942332,-.476,.531,.322],[0xf9942e,-.446,.602,.119],[0xffea75,-.318,.64,.082],[0xff6933,-.67,.644,.121]])
      cyl(glove,un(c),0,0,z,r,w,1,9).rotation.x=PI*.5;
     for(let j=0;j<9;j++){
      const a=j*PI*2/9;
      const jet=stone(g,un(j%3?0xffb637:0xff4c25),.444*sin(a),.451*cos(a),-.91,.143,.163,.527+.33*(j%3));
      jet.rotation.set(.16*cos(a),-.163*sin(a),a)
     }
     star(glove,0,0,-.771,.346,0xffe98a);
     bake(g);return g
    });
    const k=sin(progress*PI*.655),side=(f.solar?1-f.hand:f.hand)?1:-1;
    g.position.set(o.x+.399*side*cos(yaw)*k,o.y-.287*sin(progress*PI),o.z-.399*side*sin(yaw)*k);
    g.rotation.set(.345-.844*progress,yaw,side*(progress*1.41-.798),'YXZ');
    // En vue subjective, le gant d'Amber fait le départ. La projection
    // prend le relais au-delà du premier mètre, sans envelopper la caméra.
    const distance=hypot(o.x-p.x,o.z-p.z);
    const projection=fp?sat((distance-1.11)*.184):1;
    g.scale.setScalar(projection*(1-fall)*(.202+1.177*k));
    // Les arcs poursuivent leur expansion pendant le retrait du gant.
    const recoil=f.recoil?sat(1-f.recoil/AmberSorts[2].recovery):0;
    const wave=solarWave('flare',dim(recoil),g=>{
     for(const side of [-1,1]){
      const arm=group(g);
      arm.rotation.z=side*.593;
      band(arm,0xff9424,0,0,0,1,.142,.69,1.76,16);
      band(arm,0xffef8b,0,0,0,1.07,.041,.874,1.39,16)
     }
    });
    if(fp)wave.position.set(o.x,o.y,o.z);
    else wave.position.set(o.sx,o.sy,o.sz);
    wave.rotation.y=yaw+PI;
    wave.scale.setScalar((fp?.33*projection:1)*(.79+progress*3.23+.82*recoil));
    if(!fall&&!fp)for(const a of [-1,1])sparks.bit(o.x+a*.41,o.y+.156,o.z,0xffb84f,a*3.031,4.76,0,.135,.381,6.17)
  }
  for(const o of f.shots){
    const color=o.returned?0xffda73:AmberSorts[o.type].color;
    const g=one('spell'+color,()=>{
     const s=group(root);
     if(o.returned){
      const tablet=M.chocolate(s,'milk',2,2);
      tablet.scale.setScalar(1.51);
      star(s,0,0,.499,.34,0xfff4b1);
      ring(s,un(color),0,0,0,1.319,.072)
     }else{
      for(let j=0;j<2;j++)ring(s,un(color),0,0,0,1.16,.116).rotation.x=j*PI/2;
      stone(s,color,0,0,0,.774);star(s,0,0,.787,.698,white);
      for(const side of [-1,1])stone(s,un(white),side*.67,.186,0,.196,.181,.227)
     }
     bake(s);return s
    });
    g.position.set(o.x,o.y,o.z);g.scale.setScalar(.236+o.power*.261);
    g.rotation.set(t*9,t*8,t*14);
    // Le renvoi garde sa silhouette. Pas de ruban ni de gerbe devant le visage.
    if(o.returned)continue;
    sparks.bit(o.x,o.y,o.z,color,.04,1.38,0,.167,.344,5);
    // Ruban segmenté le long de la parabole de la comète.
    for(let n=1;n<7;n++){
     const v=(o.age-n*.019)/o.time;
     if(v<0)break;
     const spark=one('tail'+color,()=>stone(root,un(color),0,0,0,1));
     spark.position.set(o.sx+(o.tx-o.sx)*v,o.sy+(o.ty-o.sy)*v+1.61*sin(v*PI),o.sz+(o.tz-o.sz)*v);
     spark.scale.setScalar((7-n)*(.029+o.power*.025));spark.rotation.y=t*4.5+n
    }
  }
  flightFX(t);
  unused()
 }
 return {draw,ray}
}
