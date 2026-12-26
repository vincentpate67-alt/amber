'use strict';
// Le tracé de la rive est partagé par l'eau, le déplacement et la visée.
const AmberRivage=(()=>{
 const cx=55,cz=-60,rx=18,rz=15.4;
 const dock=[{x:42,z:-52.8,w:6.4,d:1.55},{x:41.8,z:-68.2,w:5.8,d:1.39},{x:57,z:-48.2,w:1.4,d:5.6}];
 const barrel={x:36.55,z:-50.75};
 const office={x:32,z:-41.5};
 const area=(x,z)=>x>22&&z<-36.1&&x<77.8&&z> -81&&(
   (x<37&&z> -76.7&&z< -37.1)||(x-55)**2/885+(z+60)**2/552<1);
 const outline=a=>1+.024*Math.sin(5*a+.1)+.022*Math.cos(8*a)+.014*Math.cos(13*a+.7);
 function edge(x,z){
  const u=(x-cx)/rx,v=(z-cz)/rz;
  return Math.hypot(u,v)-outline(Math.atan2(v,u))
 }
 function bank(a,off){
  const q=outline(a);
  return [cx+(rx*q+off)*Math.cos(a),cz+(rz*q+off)*Math.sin(a)]
 }
 function onDock(x,z,pad=0){
  return dock.some(p=>Math.abs(p.x-x)<p.w+pad&&Math.abs(p.z-z)<p.d+pad)
 }
 const boat=(x,z)=>((x-46.1)/2.32)**2+((z+49.95)/1.14)**2<1;
 // La zone d’écume est baignable jusqu’au roc. Le flotteur reste en eau libre.
 const water=(x,z)=>edge(x,z)<.002&&!onDock(x,z,.21)&&!boat(x,z);
 const pool=(x,z)=>water(x,z)&&edge(x,z)<-.006&&!(x>69.9&&Math.abs(z+63)<3.62);
 const walkable=(x,z)=>area(x,z)&&!(x>73.28&&Math.abs(z+63)<8.42);
 function music(x,z,ongoing){
  if(!area(x,z))return false;
  const margin=ongoing?1.31:0;
  if(Math.abs(x-office.x)<5.9+margin&&Math.abs(z-office.z)<5.2+margin)return true;
  return x>31.85-margin&&z< -39&&z> -79&&(edge(x,z)<.316+margin*.08||onDock(x,z,3))
 }
 const sector=(x,z)=>x>61&&z< -55?2:z< -70||x>56||z> -49?1:0;
 const near=(x,z)=>x>18&&x<81&&z< -34&&z> -84;
 return {cx,cz,rx,rz,edge,bank,dock,barrel,office,area,water,pool,music,walkable,sector,near,onDock};
})();

function AmberRive(T,scene,physics,kit){
 const {box,cone,solid,bulbs,unlit,line,round,cube,ball,circleGeo,lamp,glow,fir,rocks,snow,wood,red,amber,far}=kit;
 const {PI,sin,cos,min,max,abs}=Math,tau=PI*2,L=AmberRivage,B=AmberBois(T);
 const bark=0x663f46,pine=0x994e38,honey=0xd38a4d,rope=0xffce88,brass=0xffb94a,blue=0x225779,ink=0x242743;
 let seed=547;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const root=new T.Group();scene.add(root);
 const beam=(a,b,r,c)=>line(solid,a,b,r,c,7);
 const pole=(x,z,y,r,h,c)=>solid.add(circleGeo,x,y,z,r,h,r,c);
 function halo(x,y,z,r){
  unlit.add(cube,x,y,z,.22,.33,.22,0xffedac);
  for(const s of [-1,1])box(x,y+s*.195,z,.344,.08,.344,bark);
  solid.add(cone(5),x,y+.32,z,.23,.21,.23,blue);
  glow(x,y,z,r,0xffae4a,.71);
 }
 // Anneaux fins avec couture fermée, couleur profonde et bande littorale.
 const verts=[],colors=[],faces=[];
 const gradient=[0x12386a,0x114774,0x195d88,0x18728d,0x2389a3,0x5abdc7,0xbfe9e8].map(n=>new T.Color(n));
 const keys=[0,.35,.59,.79,.91,.976,1];
 const warm=new T.Color(0xff9fbb),M=34,N=126;
 for(let i=0;i<N;i++){
  const a=i/N*tau,[x,z]=L.bank(a,0);
  for(let j=0;j<=M;j++){
   const d=j/M;
   const xx=55+(x-55)*d,zz=-60+(z+60)*d;
   verts.push(xx,.068,zz);
   let k=1;while(keys[k]<d)k++;
   const c=gradient[k-1].clone().lerp(gradient[k],(d-keys[k-1])/(keys[k]-keys[k-1]));
   c.lerp(warm,max(0,sin(a*3+2)*.049*d)).multiplyScalar(.976+.054*Math.sin(xx+zz));
   colors.push(c.r,c.g,c.b);
   if(j){
    const u=i*(M+1)+j,v=(i+1)%N*(M+1)+j;
    faces.push(u-1,v,u,u-1,v-1,v)
   }
  }
 }
 const surface=new T.BufferGeometry();
 for(const [name,arr] of [['position',verts],['color',colors]])surface.setAttribute(name,new T.Float32BufferAttribute(arr,3));
 surface.setIndex(faces);surface.computeVertexNormals();
 const lakeMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const seconds={value:0},swimmer={value:new T.Vector3()},duckTrail={value:new T.Vector4()};
 lakeMat.onBeforeCompile=shader=>{
  shader.uniforms.seconds=seconds;shader.uniforms.swimmer=swimmer;shader.uniforms.duckTrail=duckTrail;
  shader.vertexShader='varying vec3 lakePoint; uniform float seconds;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float swellA = sin(1.71*position.x+1.23*seconds+position.z*.28);
   float swellB = cos(1.19*position.z+1.52*seconds-position.x*.36);
   transformed.y+=.015*swellA+.016*swellB;
   lakePoint=transformed;
  `);
  shader.fragmentShader='varying vec3 lakePoint; uniform float seconds; uniform vec3 swimmer; uniform vec4 duckTrail;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 st = lakePoint.xz;
   float t = seconds;
   vec2 p = floor(st*12.0)/12.0;
   float a=sin(dot(p,vec2(2.48,1.71))+t*1.76);
   float b=cos(dot(p,vec2(3.92,-2.16))-t*1.51);
   float d=sin(p.x*7.2+.63*b-t*1.3)*cos(p.y*6.32+a);
   vec2 slope=vec2(.052*b+.022*a+.026*d,.044*a-.032*b+.031*d);
   vec3 viewDir=normalize(lakePoint-cameraPosition);
   vec3 sky=reflect(viewDir,normalize(vec3(slope.x,1.,slope.y)));
   float low=clamp(1.+viewDir.y,0.,1.);
   float outline=.21+.055*sin(14.*sky.x)+.051*cos(11.*sky.z);
   vec3 horizon=mix(vec3(1.,.452,.378),vec3(.39,.256,.72),smoothstep(.17,.79,sky.y));
   float ridge=sky.y+.045*b;
   // Reflet brisé de la montagne, et scintillement des deux rives.
   horizon=mix(vec3(.106,.092,.225),horizon,smoothstep(outline-.019,outline+.024,ridge));
   vec3 rgb=diffuseColor.rgb*(1.+.037*floor((a+b)*1.62));
   rgb=mix(rgb,horizon,.026+low*low*.257);
   float crest=sin(p.x*9.19+1.65*a+t*.35)+.61*sin(10.21*p.x+p.y*1.9-t);
   float line1=1.-smoothstep(.05,1.71,abs(p.y+54.26+.54*b));
   float line2=1.-smoothstep(.05,1.48,abs(p.x-58.2+.44*a));
   rgb+=vec3(.477,.231,.068)*max(line1,line2)*smoothstep(.52,.98,crest)*(.6+.4*b);
   rgb+=vec3(.36,.51,.51)*smoothstep(1.48,1.604,crest);
   // Les anneaux partent des deux bassins où les lames d'eau retombent.
   float impact=length((st-vec2(70.882,-62.25))*vec2(1.,.65));
   float rill=length((st-vec2(69.79,-65.34))*vec2(1.34,.99));
   float foam=min(impact,rill)+.12*a+.11*b;
   float strip=abs(p.y+62.78+.22*a+.36*b);
   float cascade=1.-smoothstep(1.05,3.8,strip);
   rgb=mix(rgb,vec3(.143,.58,.73),cascade*smoothstep(56.,70.,p.x)*(.42+.21*d));
   float wash=smoothstep(.71,1.,sin(foam*12.2-t*4.8));
   rgb=mix(rgb,vec3(.79,1.,1.),(1.-smoothstep(1.13,4.52,foam))*(.22+.42*wash));
   float cat=length((st-vec2(46.1,-49.95))*vec2(.47,1.));
   float baby=distance(st,swimmer.xy);
   rgb*=1.-.53*(1.-smoothstep(.63,1.24,cat))-.34*swimmer.z*(1.-smoothstep(.63,1.02,baby));
   float wake=1.-smoothstep(.04,.27,abs(cat-1.+.029*a+.03*b));
   float wave=swimmer.z*(1.-smoothstep(.04,.34,abs(baby-.907+.027*a)));
   rgb+=vec3(.548,.87,.94)*max(wake,wave)*(.26+.28*d);
   float wakes=min(distance(st,duckTrail.xy),distance(st,duckTrail.zw))+.041*d;
   float wobble=fract(wakes*2.74-t*.91);
   float trail=(1.-smoothstep(.05,.178,abs(wobble-.5)))*(1.-smoothstep(.42,1.08,wakes));
   rgb=mix(rgb,vec3(.69,.94,1.),trail*.61);
   diffuseColor.rgb=rgb;
  `)
 };
 root.add(new T.Mesh(surface,lakeMat));
 // Le talus se poursuit autour du lac sans refermer la vue du terrain.
 for(let i=0;i<=38;i++){
  const a=-2.41+i*.119,[x,z]=L.bank(a,7.3+rand());
  const h=2+rand()*2.2;
  if(x<41&&z>-47)continue;
  for(let n=0;n<2;n++){
   const [u,v]=L.bank(a,9+n*5+rand()*2);
   if(u<38&&v>-39)continue;
   fir(u,v,6.1+rand()*6.6,n?-.3:h*.27,false,1)
  }
  if(x>73&&abs(z+63)<5.4)continue;
  solid.add(round,x,-.31,z,4.35,h,4.25,i%2?0x79779c:0x74729a,a);
  solid.add(round,x,h*.52,z,3.8,h*.59,3.72,snow,a);
  physics.add(x,z,3.63,0,-.8,h*.82,0,true,'stone');
  if(i%3===0)fir(x,z,5+rand()*3,h*.75)
 }
 for(let i=0;i<12;i++){
  const x=47+i*4.9,z=-21-rand()*5,h=13+rand()*13;
  far.add(cone(6),x,h*.5-2,z,12,h+4,11,0x8372a5,i);
  far.add(cone(6),x,h-(h+4)*.21,z,5.22,(h+4)*.43,4.82,snow,i)
 }
 for(let i=0;i<12;i++){
  const z=-90+i*5.7,x=86+rand()*5,h=16+rand()*19;
  far.add(cone(6),x,h*.5-2,z,13,h+4,11,0x736798,i);
  far.add(cone(6),x,h-(h+4)*.239,z,6.38,(h+4)*.49,5.41,snow,i)
 }
 for(let i=0;i<65;i++){
  const a=i*tau/65,[x,z]=L.bank(a,.53);
  if(L.onDock(x,z,1.3)||x<37.8&&abs(z+60.9)<5||L.water(x,z))continue;
  if(i%5===1)rocks(x,z,.47+.51*rand(),-.21,true);
  if(L.sector(x,z)===1||i%8===0)for(let k=0;k<6;k++){
   const u=x-.69+rand(),v=z-.67+rand(),h=.31+rand()*.82;
   beam([u,0,v],[u+.11,h,v],.021,0x879865);
   if(k%2===1)solid.add(round,u+.1,h,v,.05,.17,.05,0xb86536);
   else box(u,h*.3,v,.06,h*.65,.12,0x5b976b,rand(),0,.29)
  }
 }
 // Le versant de la gare plonge par paliers dans la baie nord.
 for(let i=0;i<10;i++){
  const x=45.4+i*2.39,z=-81.628+.657*sin(i*1.35),h=5.263+3.095*Math.abs(sin(i*1.93));
  solid.add(cone(7,.639),x,h*.41,z,2.911,h*1.24,2.553,0x6a6c94,i*.62);
  solid.add(round,x,h,z,2.269,.759,2.204,snow,.24*i);
  if(i%4!==2)fir(x+.223,z+.413,i%3===0?6.6:4.71,h+.413,false,1);
  if(i%2===0)fir(x-.983,z+2.015,4.657,.23,true);
  solid.add(round,x,.76,z+2.869,2.551,1.64,1.637,0x786e9c,i*.218);
  solid.add(round,x,1.887,z+2.763,2.479,.778,1.51,snow,.163*i);
  physics.add(x,z+2.869,2.106,1.263,-.66,2.317,0,false,'stone')
 }
 for(let k=0;k<6;k++){
  const x=50+k*2.717,y=7.77+2.221*sin(1.562*k),z=-80.354+.414*sin(k*2.11);
  solid.add(round,x,y,z,2.079,3.535,1.6,0x84759e,k);
  solid.add(round,x,y+2.445,z,1.982,1.143,1.55,snow,k)
 }
 // La chute couvre deux ressauts. Chaque veine suit la courbe de sa corniche
 // jusqu’au point d’impact qui sert aussi à ancrer ses embruns.
 function torrent(){
  const group=B.group(root,72,0,-63),rock=[0x554f77,0x64618a,0x77759c,0x827faa];
  let seed=9103;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Deux plans de falaise, avec de vraies vires décalées, des glaçons et du givre.
  function cliff(x,z,y,h,w,d,i){
   const tone=rock[i%4],a=.19+.57*noise();
   solid.add(cone(7,.81),x,y+h*.455,z,w,h*1.13,d,tone,a);
   solid.add(round,x-.06*w,y+h-.06,z,w*.964,.34+w*.142,d*.945,0xa0a5cc,a);
   solid.add(round,x-.07*w,y+h+.146,z,w*.98,.34+w*.143,d*.93,snow,a);
   const count=3+Math.floor(w*1.35);
   for(let j=0;j<count;j++){
    const u=(j+.26+noise()*.48)/count-.5;
    const px=x-.841*w+.51*w*u*u,pz=z+1.38*d*u,k=.21+.39*noise()+.33*w*noise();
    solid.add(cone(5,.04),px,y+h-k*.42,pz,.085+.078*noise(),k,.14,j%2?0xa2d7f0:0xc9f1fb,0,PI)
   }
  }
  for(let i=0;i<9;i++){
   const j=i-4,h=abs(j)<2?11.33:12.89+sin(i*4.3)*2.136-abs(j)*.548;
   const x=79.15+1.37*cos(i*.7),z=-63+j*2.35;
   cliff(x,z,0,h,3.98,2.77,i);
   if(abs(j)>1){fir(x-.3,z,5.25+noise()*3.24,h+.32,false,1);rocks(73.54,-63+j*1.98,1.3,-.25,true)}
  }
  // Cuve haute puis flancs sculptés qui entourent les trois filets inférieurs.
  cliff(77.35,-62.96,0,11.67,2.14,3.55,0);
  cliff(76.94,-67.43,0,14.18,2.24,2.02,1);
  cliff(75.16,-69,0,10.38,2.44,2.24,3);
  cliff(74.04,-67.56,0,7.77,2.33,1.56,2);
  cliff(74.19,-70.86,0,5.17,2.23,1.96,1);
  cliff(76.2,-58.72,0,12.88,1.94,1.85,3);
  cliff(76.28,-56.36,0,8.48,2.7,2.33,0);
  cliff(74.57,-59.22,0,9.12,1.34,1.31,1);
  cliff(74.2,-57.74,0,5.5,2.037,1.731,2);
  cliff(75.55,-63,0,5.77,3.212,4.637,1);
  cliff(73.56,-64.72,0,6.11,1.915,.818,2);
  cliff(72.97,-66.35,0,4.327,2.173,1.252,0);
  cliff(73.44,-60,0,4.401,1.45,1.51,3);
  for(const [x,z,y,h] of [[74.3,-69,10.8,4.65],[73.81,-67.54,8.21,2.54],[75.97,-58.63,13.3,4.078],[74.17,-57.7,5.92,2.91],[76.62,-67.73,14.6,3.06]])fir(x,z,h,y,false,1);
  // Fins rebords de granit : leur empreinte réelle remplace le grand bloc
  // rectangulaire. La bouée persiste jusqu’au premier contact avec la roche.
  const ledges=[
   [73.1,-70.25,1.65,1.52,3.32],[72.84,-68.02,1.98,1.35,5.18],
   [72.09,-66.29,1.52,1.08,2.08],[72.12,-64.673,1.14,.782,3.223],
   [72.86,-59.7,1.147,.957,2.68],[73.42,-57.63,1.67,1.57,3.462],[73.23,-55.53,1.27,1.11,2.321]
  ];
  for(const [x,z,w,d,h] of ledges){
   cliff(x,z,0,h,w,d,Math.floor(h));
   physics.add(x,z,w*.794,d*.782,-.7,h+.32,0,false,'stone')
  }
  // La nappe arrête la caméra et la nage dans l'écume, sans créer un sol
  // invisible à escalader. Le relief laisse une anse entre les deux chutes.
  for(const [x,z,r,h] of [[71.31,-63.64,.95,6.51],[71.33,-62.14,1.09,6.51],
    [71.46,-60.72,.92,6.51],[70.27,-65.45,.994,4.62],[71.83,-60.12,.747,4.78]]){
    physics.add(x,z,r,0,-.7,h,0,true,'cascade')
  }
  // La crête et la réception forment une seule lame facettée. L'attribut UV
  // représente la distance sur le trajet balistique, les accents accélèrent en tombant.
  const pos=[],rgb=[],uv=[],index=[],c=new T.Color(),count=12,crests=[];
  function fall(x,z,y,span,reach,drop,splay,n,drift){
   const start=pos.length/3,noiseBand=[];
   for(let i=0;i<=n;i++)noiseBand.push(noise());
   for(let j=0;j<=count;j++)for(let i=0;i<=n;i++){
    const a=i/n-.5,k=noiseBand[i],u=j/count;
    const px=x-reach*u-.115*k+.055*cos(10*a+9*u)-.122*sin(u*PI);
    const py=y-(y-drop)*u*u+.111*sin(7*a+.62)+.068*(k-.5);
    const pz=z+span*a+a*splay*u*u+drift*u+.044*sin(i*3+12*u);
    pos.push(px-72,py,pz+63);
    c.set([0x268eb7,0x68d3e2,0x3fadd1,0x82e0ea,0x459ad3][Math.floor(k*5)]);
    c.lerp(new T.Color(0xe4fdff),j<=2?.85-.222*j:j<count-2?.016:.67*(j-count+2)*.5);
    rgb.push(c.r,c.g,c.b);uv.push(i+.046*sin(u*10),u);
    if(i&&j){const m=start+j*(n+1)+i;index.push(m-n-2,m-n-1,m,m-n-2,m,m-1)}
   }
   crests.push({x:x-reach-72,y:drop,z:z+drift+63,w:span+splay,n});
   // Épaisseur du déversoir, pour conserver un bord lisible de profil.
   for(let i=0;i<n;i++){
    const w=span/n,px=x+.857,pz=z+(i+.5)*w-span*.5,py=y+.027*sin(i*2);
    unlit.add(cube,px,py-.142,pz,2.1,.295,w+.021,i%4?0x9fe5ef:0xe9ffff);
    unlit.add(round,x-.021,py-.026,pz,.26,.154+noise()*.123,.357,i%3?0xeaffff:0xb6ebf7)
   }
  }
  fall(75.14,-63.08,12.45,4.77,2.006,6.48,.931,18,.034);
  fall(72.549,-62.873,6.537,3.19,1.667,.125,1.158,14,.62);
  fall(72.845,-65.11,6.49,1.069,1.278,4.526,.268,5,-.341);
  fall(71.473,-65.438,4.541,.876,1.686,.127,.672,5,.099);
  fall(72.548,-60.689,4.78,.458,1.092,.131,.396,3,.44);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
   shader.uniforms.seconds=seconds;
   shader.vertexShader='varying vec2 stream; uniform float seconds;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    stream=uv;
    float pulse=sin(uv.x*2.46+uv.y*12.7-8.*seconds);
    transformed.x+=.056*pulse;
    transformed.z+=.049*sin(uv.y*14.1-seconds*6.37+position.z);
   `);
   shader.fragmentShader='varying vec2 stream; uniform float seconds;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float stripe=floor(stream.x*2.);
    float x=fract(sin(stripe*94.71)*137.84);
    float v=floor(stream.y*66.)/66.;
    float col=fract(v*(1.9+x)+x*9.-(1.47+.61*x)*seconds);
    float foam=step(.73+.218*x,col)*(.17+.52*x);
    float seam=sin(1.6*stream.x+v*5.-3.2*seconds);
    diffuseColor.rgb*=.96+.12*floor(1.25*seam);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.864,.999,1.),foam);
   `)
  };
  mat.customProgramCacheKey=()=> 'cascade';
  group.add(new T.Mesh(geo,mat));
  const foam=[],drops=[],arcs=[],spray=[];
  for(const s of crests){
   const count=s.n+3;
   for(let i=0;i<count;i++){
    const at=i/(count-1)-.5,seed=noise(),x=s.x+noise()*.371,z=s.z+s.w*.834*at,y=s.y;
    const scale=.156+.131*noise(),h=.72+noise();
    const o=B.ball(group,i%3?0xf9ffff:0x9ae5fc,x,y,z,1,1,1,false);
    foam.push(o);
    for(let k=0;k<2;k++)drops.push(B.ball(group,k?0xa2eeff:0xeaffff,0,0,0,1,1,1,false));
    arcs.push({x,y,z,seed,scale,h})
   }
  }
  const updateFoam=B.moving(group,foam,22),updateDrops=B.moving(group,drops,22);
  // Nuages de brume découpés en marches, comme les reflets pixelisés du lac.
  const mist=B.paint(32,32,ctx=>{
   for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const d=Math.hypot(x-15.5,y-15.5)/16;
    ctx.fillStyle='rgba(215,250,255,'+Math.max(0,Math.floor(6*(1-d*d))*.135)+')';
    ctx.fillRect(x,y,1,1)
   }
  });
  mist.transparent=true;mist.alphaTest=0;mist.depthWrite=false;mist.side=T.DoubleSide;
  for(let i=0;i<13;i++){
   const m=mist.clone();m.opacity=.23;
   const p=B.panel(group,m,0,0,0,1,1);
   p.rotation.y=-PI/2+sin(i)*.27;
   spray.push(p)
  }
  return (t,p)=>{
   for(let j=0;j<arcs.length;j++){
    const a=arcs[j],pulse=sin(4.72*t+j*2.72);
    const r=a.scale*(1.13+.215*pulse);
    const o=foam[j];
    o.position.set(a.x+.164*sin(3.21*t+j),a.y+.094*pulse,a.z+.042*cos(5.3*t+j));
    o.scale.set(r*1.97,r,r*1.463);
    for(let k=0;k<2;k++){
     const m=drops[j*2+k],u=(t*(1.31-.38*a.seed)+j*.371+k*.5)%1;
     const s=(.054+.042*a.seed)*(1-u*u);
     m.position.set(a.x-(.91+a.seed)*u,a.y+3.72*a.h*u*(1-u),a.z+sin(j*3.86+k)*u*.65);
     m.scale.set(s,s*(1+1.14*abs(1-2*u)),s)
    }
   }
   updateFoam();updateDrops();
   const close=p.x>43&&p.z< -35;
   for(let j=0;j<spray.length;j++){
    const o=spray[j];o.visible=close;if(!close)continue;
    const u=(t*.59+j*.3457)%1,s=j>=9?crests[0]:j%3===0?crests[3]:crests[1];
    o.position.set(s.x-.49-u*1.423,s.y+.32+1.54*u,s.z+s.w*.477*sin(j*4.45+t*.46));
    o.material.opacity=.341*sin(PI*u);
    o.scale.set(1.85+1.46*u,.802+u*.881,1)
   }
  }
 }
 const runWaterfall=torrent();
 for(const [i,p] of L.dock.entries()){
  const sideways=i===2,l=sideways?p.d:p.w,w=sideways?p.w:p.d,n=Math.ceil(l*4.6);
  const pos=(u,v)=>sideways?[p.x+v,p.z-u]:[p.x+u,p.z+v];
  for(let j=0;j<n;j++){
   const [x,z]=pos((2*j+1)*l/n-l,0),b=w*2+rand()*.067;
   box(x,.119,z,sideways?b:l*2/n-.017,.221,sideways?l*2/n-.017:b,[0x966049,0xb0704d,0xc17b4c,0xa6664a][j%4]);
   for(const s of [-1,1]){
    const [u,v]=pos((2*j+1)*l/n-l,(w-.21)*s);
    pole(u,v,.23,.045,.02,0x524052);
    if(rand()<.4)solid.add(round,u,.238,v,.29,.038,.153,snow)
   }
  }
  physics.add(p.x,p.z,p.w,p.d,-.36,.231);
  for(let side of [-1,1]){
   for(let j=0;j<4;j++){
    const [x,z]=pos((l-.23)*(2*j/3-1),side*(w-.05));
    if(j===0&&i===0&&side===1)continue;
    pole(x,z,.26,.159,1.21,bark);pole(x,z,.832,.166,.178,rope);
    pole(x,z,.918,.183,.062,snow);
    physics.add(x,z,.134,0,-.2,.9,0,true);
    if(j===3&&side===-1)halo(x,1.17,z,2.35)
   }
  }
 }
 const barrel=L.barrel;
 // Tonneau de prêt cerclé à chaud. Le profil de chaque douelle se bombe
 // vers la taille. La bouche reste creuse, y compris vue depuis le ciel.
 function buildRack(){
  const drum=B.group(root,barrel.x,0,barrel.z),oak=B.group(drum),brim=1.285;
  const N=14,step=tau/N,staves=[0x9d5032,0xbc683d,0xc57844,0xa25638,0xc87442,0xb05d36];
  const rad=y=>.491+.116*sin(PI*y/brim);
  const cask=(y,r,h,c,k=1)=>B.cyl(oak,c,0,y,0,r,h,k,N);
  const rim=(y,r,t,c)=>{const a=B.ring(oak,c,0,y,0,r,t);a.rotation.x=PI/2};
  cask(.47,.467,.891,bark,1.08);cask(.918,.482,.061,0x331e32);
  for(let j=0;j<N;j++){
   const yaw=(j+.5)*step,f=B.group(oak),base=staves[j%staves.length];
   f.rotation.y=yaw;
   // Les anneaux masquent les jointures. Sur la face, une veine irrégulière
   // ainsi que quelques marques claires de couteau à bois.
   for(let i=0;i<6;i++){
    const y0=i*brim/6,y1=(i+1)*brim/6,y=(y0+y1)/2;
    const r=rad(y),angle=Math.atan2(rad(y1)-rad(y0),y1-y0);
    const plank=B.box(f,base,0,y,r-.053,r*.438,(y1-y0)/cos(angle)+.016,.091);
    plank.rotation.x=angle;
    for(const s of [-1,1]){
     const line=B.box(f,s>0?0xe59457:0x824230,s*r*.206,y,r-.002,.009,.222,.008);
     line.rotation.x=angle
    }
    const px=.042*sin(i*.88+j*21.43);
    if((j+2*i)%4!==2){
     const vein=B.box(f,j%2?0x8e482f:0xd9864a,px,y+.013,r-.006,.015,.137,.01,.111*cos(3*j+i));
     vein.rotation.x=angle
    }
   }
   for(const y of [.164,1.092]){
    const bolt=B.ball(f,brass,0,y,rad(y)+.025,.032,.032,.029);
    B.ball(f,0xffe6a3,-.008,y+.008,bolt.position.z+.024,.012)
   }
   if(j===0||j===1||j===2||j===6||j===10||j===11)B.ball(f,snow,0,brim+.024,.485,.153,.045+.02*(j%3),.084);
  }
  for(const y of [.164,1.092]){
   cask(y,rad(y-.072)+.029,.146,0x253049,(rad(y+.072)+.029)/(rad(y-.072)+.029));
   for(const s of [-1,1])cask(y+s*.059,rad(y+s*.059)+.036,.016,s>0?0x657894:0x1e2337)
  }
  // Les câbles suivent le bois et se rejoignent sur un taquet en laiton.
  for(let j=0;j<3;j++)rim(.257+j*.035,.57+.006*j,.035,j===1?0xca8552:0xffc273);
  rim(1.239,.516,.041,0xe79a4e);
  for(let i=0;i<12;i++){
   const a=tau*i/12;
   B.ball(oak,0xb5804e,.468*cos(a),.97,.468*sin(a),.013,.018,.024)
  }
  for(const a of [-.24,PI-.24]){
   const f=B.group(oak);f.rotation.y=a;
   B.box(f,ink,0,.962,.567,.211,.119,.06);
   B.ring(f,brass,0,.861,.647,.103,.207);
   B.cyl(f,0xf4ba65,0,.964,.62,.033,.229,1,7).rotation.z=PI/2;
   for(let j=0;j<4;j++)B.ring(f,j%2?0xc88048:rope,.012*j,.669-j*.025,.67+.011*j,.144,.086).scale.y=.226
  }
  // Écusson émaillé des pontons, serti sur les deux faces du tonneau.
  for(const a of [-1.631,1.51]){
   const base=B.group(oak);base.rotation.y=a;
   const plate=B.group(base,0,.692,.585);
   for(const [z,r,d,c] of [[0,.299,.049,ink],[.036,.28,.036,brass],[.059,.234,.017,0x15576d]]){
    const part=B.cyl(plate,c,0,0,z,r,d,1,12);
    part.scale.x*=1.24;part.rotation.x=PI/2
   }
   B.ball(plate,0xa7fbf2,.031,0,.105,.177,.104,.05);
   B.ball(plate,0x51cfe0,.034,.033,.109,.161,.088,.054);
   B.cyl(plate,0xff8051,-.142,0,.107,.116,.129,.15,4).rotation.z=-PI/2;
   B.ball(plate,ink,.12,.019,.152,.025);
   B.ball(plate,0xfff5cc,.12,.025,.174,.008);
   B.ball(plate,0xff8953,-.011,.108,.107,.078,.054,.032).rotation.z=.265;
   B.ball(plate,0xffb442,-.022,-.032,.152,.066,.029,.017).rotation.z=.3;
   for(const s of [-1,1])B.ball(plate,0xffeda1,.302*s,0,.067,.018);
   for(let j=0;j<2;j++)B.ring(plate,0xccfcff,.192+j*.039,.098+j*.041,.091,.014+j*.005,.247)
  }
  B.bake(oak,true);
  // Deux cannes d'exposition et la place de celle qu'Amber utilise.
  const holders=[];
  for(const side of [-1,0,1]){
   const holder=B.group(drum,side*.206,.651,side*.136-.026);
   const pole=B.group(holder);
   pole.scale.setScalar(.946+side*.063);
   const thread=B.group(pole,.077,2.742,0),len=.598+side*.112;
   B.cyl(thread,0xfff5cc,0,-len*.5,0,.009,len,1,5,false);
   const ids=side?[side===-1?1:2]:[0,1,2,3,4];
   const options=ids.map(id=>{
    const rod=CanneDuLac(T,B,AmberLac.rods[id]).root;
    pole.add(rod);
    const bob=FlotteurDuLac(B,thread,id);
    bob.position.y=-len;bob.scale.setScalar(.702);
    return {rod,bob}
   });
   holders.push({side,holder,thread,options})
  }
  let start=-3,borrowed=false;
  return (t,p,lent,equipped)=>{
   const distance=Math.hypot(p.x-barrel.x,p.z-barrel.z);
   drum.visible=distance<49;
   if(!drum.visible)return;
   if(borrowed!==lent){start=t;borrowed=lent}
   const age=t-start,jolt=age<.85?sin(15*age)*Math.exp(-4.65*age):0;
   const u=min(1,max(0,age/.284)),opening=u*u*(3-2*u);
   for(const {holder,thread,side,options} of holders){
    const value=side===0?(borrowed?1-opening:opening):1;
    holder.visible=value>.002;
    if(!holder.visible)continue;
    if(side===0)options.forEach(({rod,bob},i)=>{rod.visible=bob.visible=i===equipped});
    holder.scale.setScalar(value);
    holder.position.y=.619+(1-value)*2.65;
    holder.rotation.set((side*.206)-.042+.01*cos(t*1.77+side),.48+side*.337,-side*.211+.016*sin(t*1.43+side*2)+jolt*.106,'ZXY');
    thread.rotation.z=.21*side+.143*cos(t*2.83+side*2)+jolt*.196;
    thread.rotation.x=-.19*side+.088*sin(t*2.13)+.108*side
   }
  }
 }
 const rackTick=buildRack();
 physics.add(barrel.x,barrel.z,.589,0,-.2,1.294,0,true);

 // Cabane traversable de plain-pied, en bois teinté et tuiles bleu pétrole.
 const {x:ox,z:oz}=L.office;
 const hut=(x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>box(ox+x,y,oz+z,w,h,d,c,ry,rx,rz);
 const wall=(x,z,w,d,h=4)=>physics.add(ox+x,oz+z,w*.5,d*.5,-.35,h);
 const board=0xbb6942,deep=0x66383a,teal=0x1d5260;
 for(let j=0;j<20;j++)hut(-4.65+j*.49,.009,0,.485,.18,7.86,j%2?honey:board);
 wall(0,0,9.78,7.86,.098);
 wall(0,3.8,9.85,.3);
 hut(0,2,3.8,9.85,4,.32,pine);
 for(const s of [-1,1]){
  wall(4.81*s,0,.53,7.85);
  wall(5.12*s,-.013,.32,2.86,3.24);wall(5.08*s,2.35,.265,1.583,2.967);
  wall(3.21*s,-3.79,3.32,.29);
  for(let j=0;j<13;j++){
   const y=.16+j*.303;
   hut(4.8*s,y,0,.38,.299,7.98,j%3===0?pine:board);
   hut(3.22*s,y,-3.8,3.35,.298,.33,j%3===0?pine:board)
  }
  for(const z of [-3.88,3.88]){
   hut(s*4.77,2,z,.49,4.14,.47,deep);
   hut(s*4.79,.746,z,.56,.14,.53,honey)
  }
  hut(s*1.615,1.82,-3.813,.26,3.67,.51,deep);
  hut(s*1.455,1.82,-3.817,.081,3.66,.47,rope);
  for(const j of [-1,1]){
   const z=j<0?-3.999:-3.602;
   unlit.add(cube,ox+3.16*s,2.12,oz+z,2.036,1.795,.054,j<0?0xffba57:0xffe6bc);
   for(const k of [-1,0,1]){
    hut(3.16*s+k*1.04,2.12,z+.052*j,.094,1.946,.137,deep);
    hut(3.16*s,2.12+k*.91,z+.054*j,2.18,.096,.136,deep)
   }
  }
  hut(3.16*s,1.12,-4.06,2.356,.167,.451,honey);
  // Houx et caisses sous la fenêtre, assemblés avec la galerie.
  glow(ox+3.15*s,2.285,oz-4.3,3.2,0xff963a,.39);
  for(const z of [1.32,-1.69]){
   hut(s*4.605,2.17,z,.08,1.675,1.67,0x40547a);
   for(const u of [-.78,0,.78]){
    hut(s*4.49,2.18+u,z,.09,.072,1.697,deep);
    hut(s*4.49,2.18,z+u,.09,1.696,.079,deep)
   }
  }
  hut(s*2.694,5.245,0,6.26,.49,9.26,teal,0,0,-s*.493);
  hut(s*2.78,5.526,0,6.25,.354,9.52,snow,0,0,-s*.493);
  hut(s*2.692,5.215,-4.646,6.32,.325,.28,deep,0,0,-s*.493);
  hut(s*2.676,5.224,-4.8,6.28,.071,.093,honey,0,0,-s*.493);
  for(let j=0;j<13;j++){
   const x=.23+j*.409,y=6.441-x*.533;
   bulbs.add(round,ox+s*x,y,oz-4.74,.117,.127,.117,[0xffd376,0xff6349,0x74fced][j%3]);
   if(j%3===0)solid.add(cone(5,0.12),ox+x*s,y+.408,oz-4.79,.123,.588,.123,0xd7faff,0,PI)
  }
 }
 for(let j=0;j<9;j++)hut(0,3.901+j*.29,0,9.83-j*1.16,.299,7.95,board);
 hut(0,3.71,-3.821,9.95,.43,.518,deep);
 hut(0,3.308,-3.75,3.137,.612,.322,deep);physics.add(ox,oz-3.75,1.56,.173,3.014,3.71);
 physics.add(ox,oz,5.27,4.25,3.705,4.01,0,false,'wood',2.92);
 hut(0,3.891,-4.181,3.436,.757,.211,blue);
 hut(-3.52,5.552,1.7,.98,2.298,.873,ink);
 hut(-3.52,6.768,1.7,1.151,.249,1,snow);
 const sign=B.paint(128,28,c=>{
  c.fillStyle='#ffecac';c.textAlign='center';c.font='bold 20px monospace';c.fillText('FABIEN',64,21);
  for(let j of [9,104]){c.fillRect(j,12,14,4);c.fillRect(j+5,7,4,14)}
 });
 B.panel(root,sign,ox,3.893,oz-4.302,3.4,.74).rotation.y=PI;
 const emblem=AmberLac.model(T,6);emblem.position.set(ox,5.165,oz-4.106);emblem.rotation.z=.2;emblem.scale.setScalar(1.43);root.add(emblem);
 for(const s of [-1,1])halo(ox+1.852*s,2.994,oz-4.17,2.4);
 // Pignons latéraux en bois, fenêtres et râtelier à rames.
 for(const s of [-1,1]){
  hut(s*5,2.117,0,.137,2.041,2.762,deep);
  unlit.add(cube,ox+5.084*s,2.116,oz,.059,1.839,2.487,0xffcb74);
  for(const z of [-1,0,1])hut(s*5.125,2.104,1.28*z,.081,2.07,.091,deep);
  hut(s*5.126,2.117,0,.082,.084,2.75,deep);
  hut(s*5.17,1.079,0,.439,.163,2.944,honey);
  for(let n=0;n<8;n++)solid.add(round,ox+s*5.154,1.185,oz-1.23+n*.348,.274,.14,.31,snow);
  for(const z of [2.4,2.92]){
   hut(s*5.222,1.506,z,.091,2.602,.078,honey,0,.138);
   hut(s*5.222,.593,z-.123,.088,.936,.322,teal,0,.138);
   hut(s*5.222,.443,z-.144,.103,.119,.327,rope,0,.138)
  }
  for(const z of [-2.9,-2.36])solid.add(round,ox+s*5.112,.293,oz+z,.588,.626,.587,teal);
 }
 // Table à mouches, petit poêle, tapis tissé et flotteurs suspendus.
 hut(0,.121,-.18,4.62,.043,4.65,teal);
 for(const side of [-1,1])for(let n=0;n<3;n++)hut(0,.146,side*(2.162-n*.139)-.18,4.517,.009,.067,n===1?0xdd7253:rope);
 for(let i=0;i<5;i++)hut(0,.155+i*.006,-.18,1.71-i*.33,.009,1.71-i*.33,[honey,teal,0xe47252,rope,teal][i],PI/4);
 hut(-3.724,1.055,-.663,1.46,.163,3.42,honey);
 wall(-3.724,-.663,1.45,3.42,1.144);
 for(let i of [-1,1])for(let j of [-1,1])hut(-3.724+i*.553,.581,-.663+j*1.321,.194,1,.193,deep);
 for(let i=0;i<5;i++){
  hut(-3.764,1.221+i*.139,.463,.567,.134,.658,[blue,red,teal][i%3],.051*i);
  hut(-3.465,1.221+i*.139,.463,.038,.078,.607,0xffdeb0,.051*i)
 }
 hut(-3.511,1.148,-.66,.71,.041,1.067,rope,.2);
 for(let i=0;i<5;i++)hut(-3.5+rand()*.24,1.179,-1.13+i*.147,.226,.018,.036,blue,.2);
 halo(ox-3.66,1.432,oz-1.752,1.71);
 hut(3.723,.825,2.33,1.196,1.41,1.203,ink);
 hut(3.722,1.535,2.33,1.347,.13,1.35,0x493640);
 unlit.add(cube,ox+3.116,.731,oz+2.331,.035,.61,.697,0xff8727);
 for(let j=0;j<3;j++)hut(3.083,.752,2.33+(j-1)*.201,.048,.731,.046,ink);
 pole(ox+3.72,oz+2.53,2.934,.195,2.82,ink);
 wall(3.721,2.33,1.32,1.32,1.66);glow(ox+2.94,.754,oz+2.33,2,0xff8e43,.45);
 for(let j=0;j<6;j++){
  const z=oz-1.996+j*.515,x=ox+4.338;
  beam([x,3.87,z],[x,2.79+.18*sin(j*4),z],.014,rope);
  solid.add(round,x,2.705+.18*sin(j*4),z,.133,.211,.132,j%2?red:brass);
  pole(x,z,2.726+.18*sin(j*4),.128,.079,snow)
 }
 // Le chalet de Fabien. Les assemblages statiques partagent les mêmes
 // matériaux que les pontons, les petits mécanismes ont des pivots séparés.
 const room=B.group(root,ox,0,oz),furniture=B.group(room);
 const slat=(c,x,y,z,w,h,d)=>B.box(furniture,c,x,y,z,w,h,d);
 const nut=(c,x,y,z,r,h,top=1,sides=10)=>B.cyl(furniture,c,x,y,z,r,h,top,sides);
 const gem=(c,x,y,z,w,h,d)=>B.ball(furniture,c,x,y,z,w,h,d);
 const cord=(c,a,b,w)=>B.beam(furniture,c,a,b,w);
 const garnet=0x9c3035,fern=0x458267,wine=0x702d3c,cream=0xffe6a8,navy=0x263855;
 for(const j of [-3.28,-1.03,1.32,3.54]){
  slat(deep,0,3.645,j,9.25,.148,.221);
  for(const s of [-1,1])cord(pine,[4.49*s,3.006,j],[3.93*s,3.601,j],.16)
 }
 for(const s of [-1,1]){
  slat(deep,4.52*s,.247,0,.172,.244,7.23);
  slat(honey,4.48*s,.38,0,.166,.057,7.22);
  slat(deep,3.01*s,.252,-3.546,2.994,.235,.161);
  for(const z of [-3.39,-.279,3.48])slat(deep,4.48*s,1.99,z,.207,3.56,.226);
 }
 // Paysage miniature dans la vitre, avec silhouettes, coucher de soleil et neige.
 const windowPane=B.paint(76,64,(ctx,w,h)=>{
   const r=(x,y,n,m,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,n,m)};
   ['#655d9b','#8674b6','#b97fb0','#e39a99','#f7be8c','#ffdb91','#749cb7','#427796'].forEach((col,i)=>r(0,i*8,76,8,col));
   for(let j=0;j<20;j++)r((j*53)%73,(j*17)%27,1,1,'#ffecbf');
   for(let j=-6;j<=6;j++){const v=Math.round(Math.sqrt(42-j*j));r(39-v,32+j,2*v,1,'#ffe992')}
   for(let x=0;x<w;x++){
    const m=Math.floor(25+Math.min(Math.abs(18-x)*.93,Math.abs(66-x)*.82,Math.abs(9-x)+3));
    if(m<48){r(x,m,1,48-m,'#66527b');r(x,m,1,Math.min(49-m,3+Math.floor(3*Math.abs(sin(x*.35)))),'#ffdcdd')}
   }
   for(let j=0;j<9;j++){
    const x=(j*31)%76,h=8+(j*13)%26;
    r(x,46-h,1,h+3,'#33405c');
    for(let i=0;i<h;i++){const f=Math.floor((i%8)*.55+i*.087);r(x-f,46-h+i,1+2*f,1,i%8<3?'#bdc9dc':'#293e56')}
   }
   for(let j=0;j<31;j++)r((j*23)%74,48+j%16,3+j%5,1,j%3===0?'#ffd391':'#93ccdc');
   r(0,59,76,5,'#ffefe4')
 });
 for(const s of [-1,1]){
  B.panel(room,windowPane,s*3.16,2.12,-3.563,2.016,1.79);
  slat(board,3.16*s,1.135,-3.341,2.393,.151,.493);
  slat(honey,3.16*s,1.196,-3.206,2.46,.071,.27);
  slat(deep,3.16*s,3.241,-3.355,2.72,.092,.098);
  for(let k of [-1,1]){
   gem(brass,s*3.16+k*1.35,3.242,-3.359,.087,.087,.085);
   for(let i=0;i<4;i++){
    const x=s*3.16+k*(.67+.137*i);
    slat(i%2?wine:garnet,x,2.81,-3.332+(i%2)*.064,.151,.917,.112).rotation.z=k*.373;
    slat(i%2?wine:garnet,x+.086*k,1.848,-3.329+(i%2)*.064,.16,1.081,.11).rotation.z=-k*.148;
    slat(cream,x+.145*k,1.39,-3.246+(i%2)*.064,.158,.057,.044)
   }
   slat(brass,3.16*s+k*1.031,2.363,-3.191,.451,.1,.152)
  }
  for(const z of [-1.69,1.32]){
   B.panel(room,windowPane,4.54*s,2.166,z,1.598,1.593).rotation.y=-s*PI/2;
   slat(board,s*4.416,1.289,z,.331,.122,1.92);
   for(let side of [-1,1])slat(honey,s*4.434,2.189,z+side*.845,.134,1.828,.14)
  }
 }
 function herb(x,y,z,sz){
  const flower=B.group(furniture,x,y,z);flower.scale.setScalar(sz);
  B.cyl(flower,0xb94934,0,.132,0,.133,.254,1.36);
  B.cyl(flower,0xf99857,0,.23,0,.196,.075);
  B.cyl(flower,0x523134,0,.272,0,.159,.019);
  for(let i=0;i<8;i++){
   const a=i*2.4;
   B.ball(flower,i%2?fern:0x93bd67,.121*cos(a),.38+.104*sin(i*3),.115*sin(a),.071,.2,.043).rotation.set(.767*sin(a),0,-.725*cos(a));
   if(i%3===1)B.ball(flower,0xff7642,.12*cos(a),.524+.153*sin(i*3),.12*sin(a),.073)
  }
 }
 herb(-2.772,1.241,-3.248,1.164);herb(3.562,1.245,-3.243,.859);
 // Banquette en velours côtelé. Un plaid maritime déborde sur le coussin.
 for(let s of [-1,1]){
  slat(bark,3.169+.867*s,.396,-2.979,.137,.643,.124);
  slat(bark,3.169+.867*s,.396,-2.324,.137,.643,.124);
  slat(board,3.169+s*1.01,.71,-2.637,.168,.122,1.054);
  slat(bark,3.169+s*1.01,.462,-2.384,.104,.493,.123)
 }
 slat(deep,3.169,.398,-2.659,2.13,.124,1.064);
 slat(teal,3.169,.533,-2.644,1.89,.224,.929);
 slat(0x39787a,3.169,.845,-3.057,1.908,.726,.193).rotation.x=-.179;
 for(let i=0;i<6;i++)gem(0x639e99,2.426+i*.295,.982,-2.935,.055,.053,.044);
 for(let i=0;i<8;i++){
  const c=[wine,garnet,cream,garnet,red,garnet,cream,garnet][i];
  const x=3.12+.099*i,l=.288+.052*cos(i*2);
  slat(c,x,.673,-2.636,.099,.063,.982);
  slat(c,x,.663-l/2,-2.157,.101,l,.054);
  for(const j of [-1,1])slat(cream,x+.026*j,.659-l,-2.157,.018,.081,.017)
 }
 gem(honey,2.603,.81,-2.792,.342,.301,.214).rotation.z=.34;
 B.star(furniture,2.589,.828,-2.573,.178,0xffed91);
 wall(3.169,-2.633,2.186,1.134,.779);
 // Sous l'appentis, le bois est débité en rondins. Le front de la cabane
 // reste dégagé assez largement pour croiser Fabien.
 const garden=B.group(root,ox,0,oz);
 const pl=(c,x,y,z,w,h,d)=>B.box(garden,c,x,y,z,w,h,d);
 const twig=(c,a,b,w)=>B.beam(garden,c,a,b,w);
 const bead=(c,x,y,z,r,h=r,d=r)=>B.ball(garden,c,x,y,z,r,h,d);
 const tip=(c,x,y,z,r,h,a=1,n=9)=>B.cyl(garden,c,x,y,z,r,h,a,n);
 const axe= B.group(garden,-5.998,.572,-2.682);
 B.cyl(axe,bark,0,-.268,0,.512,.587,.934);
 B.cyl(axe,0xe29253,0,.027,0,.473,.054);
 B.cyl(axe,0xbd6e44,0,.056,0,.332,.008);
 B.cyl(axe,0xffb875,0,.065,0,.297,.008);
 B.box(axe,ink,0,.211,0,.099,.311,.469);
 B.box(axe,0xaabbd1,0,.126,.184,.128,.267,.183);
 B.beam(axe,honey,[0,.213,-.113],[-.32,1.187,.125],.106);
 wall(-6.02,-2.68,.928,.931,.671);
 for(let i=0;i<5;i++){
  const y=.188+i*.327;
  for(let j=0;j<7-i%2;j++){
   const z=-1.172+(i%2)*.173+j*.35,x=-6.271-.089*sin(17*j+i*8);
   tip(i%2?deep:bark,x+.406,y,z,.189,1.165).rotation.z=PI/2;
   tip(j%2?0xf9b464:honey,x-.196,y,z,.153,.031).rotation.z=PI/2;
   tip(0xb36237,x-.222,y,z,.059+.045*sin(j*4),.026).rotation.z=PI/2
  }
 }
 for(const s of [-1,1]){
  pl(deep,-6.475,1.043,1.558*s,.154,2.088,.164);
  pl(honey,-6.475,1.819,1.559*s,.171,.096,.197)
 }
 pl(teal,-5.883,2.166,0,1.894,.167,3.535).rotation.z=.182;
 pl(snow,-5.88,2.329,0,2.019,.211,3.589).rotation.z=.182;
 wall(-5.914,0,1.627,3.351,2.375);
 for(let s of [-1,1]){
  // Bacs de houx, volets à lames et ferrures de la galerie.
  pl(deep,3.162*s,.941,-4.142,2.251,.34,.556);
  for(let j=-5;j<=5;j++){
   pl(j%2?board:honey,3.162*s+j*.204,.944,-4.439,.197,.429,.073);
   const p=3.162*s+j*.178,y=1.27+.057*cos(j*3.456);
   bead(j%2?fern:teal,p,y,-4.238,.197,.137,.172);
   bead(0xc53037,p+.041,y+.087,-4.349,.081)
  }
  pl(deep,3.162*s,1.11,-4.494,2.336,.068,.091);
  pl(snow,3.162*s,1.154,-4.485,2.305,.047,.117);
  for(let j=0;j<8;j++)pl(teal,s*4.458,1.393+.211*j,-4.052,.388,.178,.13);
  for(let j of [-1,1])pl(ink,s*4.463,2.128+.568*j,-4.166,.441,.075,.105);
  pl(board,s*2.88,.168,-4.362,2.636,.344,1.054);
  for(let i=0;i<5;i++)pl(i%2?honey:board,s*2.88,.356,-4.859+.244*i,2.715,.057,.234);
  wall(s*2.936,-4.378,2.592,1.224,.387);
  // Des pots en bois et petits sapins encadrent la façade.
  const x=s*5.094,z=-4.366;
  tip(bark,x,.35,z,.397,.699,1.22,10);
  for(const u of [.173,.522])tip(ink,x,u,z,.427+.13*u,.076,1.012,10);
  tip(snow,x,.688,z,.476,.126,.943,10);
  for(let i=0;i<3;i++){
   tip(teal,x,1.148+.432*i,z,.779-.143*i,1.224-i*.102,.036,7);
   tip(snow,x,1.29+.432*i,z,.657-.116*i,1.047-.123*i,.047,7);
   for(let j=0;j<4;j++)bead(j%2?brass:red,x+sin(1.571*j+i)*(.629-.119*i),.704+.478*i,z+cos(1.571*j+i)*(.629-.119*i),.084)
  }
  wall(x,z,.985,1.015,2.089);
  for(let j=0;j<7;j++){
   const x=s*(1.949+.327*j);
   tip(j%2?brass:teal,x,3.575,-4.041,.056,.104)
  }
 }
 // Casier à écrevisses en bois tressé, sur la berge côté cascade.
 for(const i of [0,1]){
  const x=6.273+i*.813,z=-3.522+.362*i;
  for(let j=0;j<4;j++){
   const y=.114+j*.222;
   pl(honey,x,y,z-.385,.814,.051,.041);pl(honey,x,y,z+.386,.814,.051,.041);
   pl(0xbd6c3e,x-.395,y,z,.037,.057,.804);pl(0xbd6c3e,x+.395,y,z,.037,.057,.804)
  }
  for(let p of [-1,1]){
   for(let k=0;k<6;k++){
    pl(k%5===0?teal:board,x+p*.388,.44,z-.361+k*.145,.047,.783,.075);
    pl(k%5===0?teal:board,x-.368+k*.148,.44,z+p*.381,.078,.782,.046)
   }
  }
  pl(bark,x,.791,z,.81,.065,.824);
  tip(ink,x,.853,z,.24,.086);
  for(let r=0;r<3;r++)B.ring(garden,rope,x,.877+.053*r,z,.21+r*.009,.161).rotation.x=-PI/2;
  for(let k=0;k<3;k++)bead(k?red:brass,x+.154*sin(k*2),.887,z+.171*cos(k*2),.078,.101,.078);
  wall(x,z,.901,.846,.948)
 }
 // Petites traces du chat entre le tonneau et le seuil, entrée pavée à la main.
 for(let i=0;i<14;i++){
  const x=1.16+i*.237+.106*cos(i*3),z=-4.638-i*.288;
  bead(0xbab9d3,x,.008,z,.075,.012,.052);
  for(let j=-1;j<=1;j++)bead(0xbab9d3,x+.051*j+.052,.008,z-.07+j*.028,.019,.011,.029)
 }
 for(let j=0;j<7;j++){
  const x=sin(j*2.84)*.258,z=-4.303-j*.671;
  bead(0xb7afc7,x,.018,z,.946+.134*cos(j*4),.065,.294+.041*sin(j)).rotation.y=.163*cos(j*2.681)
 }
 B.bake(garden,true);
 // Sur le mur, une horloge en laiton et les couleurs du flotteur de la famille.
 const watch=B.group(room,.015,3.356,-3.395);
 B.cyl(watch,deep,0,0,0,.416,.149,1,16).rotation.x=PI/2;
 B.cyl(watch,cream,0,0,.082,.362,.036,1,16).rotation.x=PI/2;
 B.ring(watch,brass,0,0,.126,.371,.097);
 for(let i=0;i<12;i++){
  const a=i*PI/6;B.box(watch,deep,sin(a)*.281,cos(a)*.281,.119,.021,i%3?.041:.076,.024,-a)
 }
 B.ball(watch,red,0,0,.189,.044);
 B.bake(watch);
 const hands=[.16,.272].map((v,i)=>{const h=B.group(watch,0,0,.144+i*.023);B.box(h,ink,0,v*.36,0,i?.022:.03,v,.017);return h});
 // La valise de pêche, les classeurs et la lampe de lecture.
 for(let i=0;i<3;i++){
  const x=-3.291+.136*i;
  nut([navy,fern,red][i],x,1.277,-.059,.063,.289);
  nut(cream,x,1.335,-.059,.065,.044)
 }
 slat(deep,-3.173,.736,-.653,.297,.499,3.23);
 for(let i=0;i<3;i++){
  const z=-1.717+1.079*i;
  slat(board,-2.995,.787,z,.133,.387,1.022);
  slat(honey,-2.918,.937,z,.038,.03,.919);
  slat(ink,-2.894,.781,z,.049,.156,.371);
  slat(brass,-2.858,.781,z,.077,.073,.226)
 }
 const mapMat=B.paint(72,52,(c,w,h)=>{
  c.fillStyle='#ffdc96';c.fillRect(0,0,w,h);
  c.fillStyle='#dda569';for(let i=0;i<10;i++)c.fillRect(i*8,0,1,h);
  for(let i=0;i<7;i++)c.fillRect(0,i*8,w,1);
  c.fillStyle='#338eab';
  for(let i=0;i<59;i++){
   const y=8+Math.round(.016*(i-29)**2+1.7*sin(i*.36));
   c.fillRect(i+6,y,1,Math.round(51-y*1.034-y*.827))
  }
  for(let i=0;i<9;i++){
   c.fillStyle='#27604d';const x=i*7+6,y=4+Math.round(1.7*sin(i*5));
   c.fillRect(x,y,1,7);c.fillRect(x-1,y+2,3,2);c.fillRect(x-2,y+4,5,1)
  }
  c.fillStyle='#bf323e';
  for(const [x,y] of [[15,29],[46,12],[61,32]])for(let i=-2;i<=2;i++){c.fillRect(x+i,y-i,1,1);c.fillRect(x+i,y+i,1,1)}
  c.fillStyle='#fef5cd';for(let i=0;i<5;i++)c.fillRect(i*8+23,24+i%2,5,1)
 });
 B.panel(room,mapMat,-3.576,1.219,-.711,1.189,.872).rotation.set(-PI/2,.016,PI/2-.157);
 cord(blue,[-3.211,1.264,-1.14],[-3.339,1.267,-.618],.047);
 B.panel(room,mapMat,-3.608,2.275,3.436,1.398,1.138).rotation.y=PI;
 slat(deep,-3.609,2.257,3.526,1.606,1.351,.145);
 for(const side of [-1,1])for(const k of [-1,1])gem(brass,-3.612+.655*side,2.266+.511*k,3.417,.041,.043,.039);
 const stoolX=-2.428;
 nut(deep,stoolX,.667,-1.499,.423,.133,1,11);
 nut(fern,stoolX,.742,-1.499,.379,.113,1,11);
 for(let i=0;i<3;i++)cord(board,[stoolX+.37*sin(i*2.094),.106,-1.499+.37*cos(i*2.094)],[stoolX+.26*sin(i*2.094),.656,-1.499+.26*cos(i*2.094)],.113);
 wall(stoolX,-1.499,.724,.724,.789);
 // Bouilloire émaillée, bûcher, éclats du feu, tasse et petite bibliothèque.
 for(const s of [-1,1]){
  slat(deep,3.713,.226,2.351+s*.731,1.48,.239,.102);
  slat(brass,3.085,1.304,2.337+s*.388,.122,.089,.133);
  slat(brass,3.048,.775,2.33+s*.407,.081,.778,.042)
 }
 slat(navy,3.65,.16,2.314,1.746,.164,1.739);
 slat(garnet,3.042,.482,2.343,.03,.096,.767);
 for(let i=0;i<4;i++)nut(0x482d34,3.72,1.972+i*.448,2.53,.237,.066);
 const fire=[];
 for(let i=0;i<6;i++)fire.push(B.cyl(room,i%2?0xffeb74:0xff9f29,3.085,.721,2.063+i*.106,.061,.266,0,5,false));
 nut(0x205771,3.595,1.773,2.048,.284,.394,.791,12);
 nut(cream,3.595,1.889,2.048,.252,.047);
 nut(0x277392,3.595,1.975,2.048,.25,.056);
 gem(brass,3.595,2.05,2.048,.084,.062,.086);
 B.ring(furniture,ink,3.595,1.966,2.048,.242,.117).rotation.y=PI/2;
 cord(teal,[3.447,1.774,2.04],[3.183,2.015,2.046],.106);
 nut(brass,3.154,2.023,2.043,.061,.056);
 const steam=Array.from({length:5},(_,i)=>B.ball(room,new T.MeshBasicMaterial({transparent:true,opacity:.43,depthWrite:false,color:0xfff5e2}),3.15,2.065+i*.147,2.04,.061));
 for(let k=0;k<4;k++){
  const y=.365+k*.744;
  slat(deep,-3.645,y,2.59,1.623,.126,1.078);
  slat(honey,-3.645,y+.052,2.063,1.676,.058,.094);
  if(k<3){
   for(let j=0;j<2;j++)slat(board,-3.635+(j?1:-1)*.766,y+.391,2.626,.091,.761,.921);
   if(k===1){
    slat(teal,-3.652,y+.254,2.431,1.187,.422,.585);
    slat(navy,-3.652,y+.463,2.431,1.235,.109,.639);
    for(let s of [-1,1])slat(brass,-3.655+s*.342,y+.362,2.108,.113,.154,.069)
   }else{
    for(let i=0;i<7;i++){
     const x=-4.224+i*.17,h=.39+.193*(1+sin(7.7*i+k))*.52;
     slat([navy,fern,wine,blue,pine,red,fern][(i+k)%7],x,y+.074+h*.5,2.382,.149,h,.409);
     slat(cream,x,y+.122,2.163,.126,.024,.021);
     slat(honey,x,y+.079+h*.71,2.162,.097,.083,.024)
    }
   }
  }
 }
 wall(-3.664,2.631,1.665,1.114,2.797);
 herb(-4.008,2.674,2.316,1.012);
 const pot=(x,y,z,c)=>{
  nut(c,x,y+.153,z,.151,.277);
  nut(cream,x,y+.285,z,.16,.031);
  nut(0x442235,x,y+.306,z,.123,.009);
  B.ring(furniture,c,x-.163,y+.157,z,.082,.251)
 };
 pot(-3.207,1.149,.473,red);pot(-3.201,2.666,2.35,teal);
 // Une épuisette et les bottes près du feu.
 const net=(x,y,z,a)=>{
  const g=B.group(furniture,x,y,z);g.rotation.y=a;
  B.ring(g,honey,0,0,0,.449,.079).scale.y=.602;
  for(let i=-3;i<=3;i++){
   const h=Math.sqrt(1-(i/4)**2);
   B.beam(g,rope,[.109*i,-.601*h,0],[.109*i,.601*h,0],.014);
   B.beam(g,rope,[-.447*h,.145*i,0],[.447*h,.145*i,0],.015)
  }
  B.box(g,pine,0,-1.123,0,.093,1.13,.089);B.box(g,brass,0,-.711,0,.112,.206,.11);
 };
 net(4.282,2.15,-.221,-PI/2);
 for(const side of [-1,1]){
  const z=-.158+side*.183;
  nut(0xcd8027,4.089,.451,z,.157,.61,1.084);
  nut(0xffc241,4.089,.743,z,.183,.092);
  nut(ink,4.089,.789,z,.134,.016);
  gem(ink,3.978,.181,z,.315,.094,.166);gem(0xe09721,3.979,.286,z,.302,.154,.174);
 }
 wall(4.134,-.156,.602,.88,.764);
 // Marques de mesure sur le chambranle et fanions en lin suspendus au-dessus du bac.
 for(let k=0;k<21;k++)slat(k%5===0?red:cream,-1.603,.273+k*.103,-3.55,k%5===0?.178:.089,.023,.023);
 for(let j=-5;j<=5;j++){
  const x=j*.734,y=3.294+.0111*j*j;
  cord(rope,[x-.371,y-.017*j,1.87],[x+.371,y+.017*j,1.87],.027);
  const a=nut([blue,red,rope,teal][(j+5)%4],x,y-.134,1.87,.01,.291,26,4);
  a.scale.z=.0014;
  gem(cream,x,y-.097,1.906,.049,.043,.018)
 }
 // Motif des vagues et petites franges du tapis.
 for(const side of [-1,1])for(let i=0;i<25;i++){
  const x=-2.139+i*.179;
  slat(i%2?cream:board,x,.134,side*2.365-.18,.057,.032,.144);
  slat(i%2?0x398989:0x58a9ac,x,.151,side*1.602-.18,.171,.012,.171).rotation.y=PI/4
 }
 B.bake(furniture,true);
 let wallTime=-1;
 function life(t){
  if(t>wallTime||t<wallTime-1){
   wallTime=t+1;
   const now=new Date(),mn=now.getMinutes()+now.getSeconds()/60;
   hands[0].rotation.z=-tau*(now.getHours()+mn/60)/12;
   hands[1].rotation.z=-tau*mn/60
  }
  steam.forEach((v,i)=>{
   const f=(t*.679+i*.2)%1;
   v.position.set(3.127-.201*f+.074*sin(t*4+i),2.062+f*.789,2.036+.052*sin(6.11*f));
   v.scale.set(.045+f*.09,.093+f*.117,.047+f*.08);
   v.material.opacity=.373*(1-f)
  });
  fire.forEach((m,i)=>{
   m.scale.y=.244+.223*abs(sin(t*6.67+i))+sin(t*12.98+i*3.129)*.095;
   m.position.y=.518+m.scale.y*.5
  })
 }
 // L'aquarium montre les records du carnet, indépendamment de l'inventaire.
 const tank=B.group(root,ox,1.957,oz+2.726),swimmers=[],bubbles=[];
 hut(0,.672,2.711,4.863,1.152,1.59,deep);
 wall(0,2.71,4.863,1.59,3);
 for(let i=0;i<4;i++){hut(-1.775+i*1.19,.67,1.884,1.08,.88,.12,board);hut(-1.775+i*1.19,.77,1.804,.199,.12,.133,brass)}
 for(let j of [-1,1]){
  hut(0,1.968+j*.889,2.714,5.021,.18,1.713,teal);
  hut(0,1.961+j*.884,1.845,4.862,.065,.044,brass);
  hut(2.389*j,1.967,1.941,.102,1.76,.116,ink)
 }
 hut(0,1.979,3.426,4.79,1.681,.081,0x176288);
 const glass=new T.MeshBasicMaterial({transparent:true,opacity:.187,depthWrite:false,color:0x61e8ff});
 B.box(tank,glass,0,0,0,4.76,1.635,1.48);
 for(let j=0;j<49;j++){
  const x=ox+rand()*4.52,z=oz+2.111+rand();
  solid.add(round,x,1.221,z,.235,.133,.23,j%3?0xffcf9a:0xfe8a6e);
  if(j%5===1)box(x,1.429,z,.096,rand()*.534+.23,.056,0x4ab998,0,0,rand()-.5)
 }
 for(let j=0;j<11;j++)bubbles.push(B.ball(tank,0xa9ffff,2.05*sin(j*4),0,.41*cos(j*.51),.031,.031,.031,false));
 // Diorama immergé. Le petit coffre à moitié ouvert reste dans le gravier
 // quand le plus beau poisson est vendu ou déposé à la villa.
 const reef=B.group(tank);
 const mural=B.paint(144,48,(c,w,h)=>{
  const palette=['#3facbe','#2796af','#197a9f','#185987','#174571','#273465'];
  for(let i=0;i<6;i++) {c.fillStyle=palette[i];c.fillRect(0,i*8,144,8)}
  for(let i=0;i<w;i++){
   const h=Math.round(5+3*sin(i*.27)+4*sin(i*.11));
   c.fillStyle='#153864';c.fillRect(i,48-h,1,h);
   const v=(i*173)%43;
   if(v<14){c.fillStyle='#6cbcca';c.fillRect(i,v,3,1)}
  }
  c.fillStyle='rgba(205,255,255,.115)';
  for(const x of [18,37,106,111])for(let n=0;n<37;n++)c.fillRect(x-Math.floor(n*.47),n,x===106?1:6,1)
 });
 B.panel(tank,mural,0,0,.628,4.704,1.654).rotation.y=PI;
 const weedColor=[0x37cd91,0x24af8f,0x7ed67c];
 for(let i=0;i<47;i++){
  const x=-2.21+i*.095;
  B.ball(reef,i%3?0xffbf6c:0xed7858,x,-.677-.069*cos(i*2),-.406,.182,.111,.197);
  if(i%5!==0)continue;
  const h=.29+.515*(.5+.5*cos(i*.16));
  for(let j=0;j<3;j++){
   const v=(j-1)*.243;
   B.ball(reef,weedColor[j],x+v*.49,-.712+h*.421,.333+.107*cos(i*2+j),.078,h*.76*(1-.18*abs(j-1)),.039).rotation.z=-v*1.094
  }
 }
 for(const s of [-1,1]){
  const x=1.936*s;
  for(let i=0;i<3;i++)B.ball(reef,i===2?0x665788:0x288e94,x+.188*(i-1),-.564+i*.079,-.121,.181,.254,.224);
  for(let j=0;j<11;j++)B.ball(reef,j%2?0xed6946:0xff9d64,x+.132*sin(j*2.39),-.166+.041*j,-.39,.047,.166,.06).rotation.z=.999*sin(j*7.26)
 }
 B.box(reef,bark,-.974,-.489,-.43,.631,.326,.361);
 B.box(reef,honey,-.974,-.475,-.628,.479,.191,.047);
 B.box(reef,brass,-.974,-.421,-.655,.096,.106,.039);
 B.box(reef,0x694839,-.974,-.229,-.382,.645,.084,.368).rotation.x=.611;
 for(let j=0;j<8;j++)B.ball(reef,j%2?brass:0xffea68,-1.206+.068*j,-.329-.047*sin(j*4),-.481,.079,.087,.063);
 for(let j=0;j<2;j++)B.box(reef,brass,-1.162+.372*j,-.473,-.628,.049,.309,.062);
 for(let k=0;k<4;k++)B.ball(reef,0x165474,1.14+.47*(k>1?1:-1),-.654+k%2*.233,.188,.161,.161,.177);
 for(let j=0;j<6;j++){
  const u=j*PI/5;
  B.ball(reef,j%2?0x51889c:0x446482,1.14+.461*cos(u),-.408+.266*sin(u),.189,.168,.143,.173)
 }
 B.bake(reef);
 const lightWave=B.group(tank);
 for(let j=0;j<11;j++){
   B.box(lightWave,0xadefff,2.073-.409*j,.763,-.617,.234,.016,.028,0,false)
 }
 B.bake(lightWave);
 const plume=[];
 for(let j=0;j<6;j++)plume.push(B.ball(root,new T.MeshBasicMaterial({transparent:true,opacity:.3,depthWrite:false,color:snow}),0,0,0,.32));
 let last='';
 function gallery(data){
  const best=AmberLac.top(data),key=best.map(it=>it.id).join('-');
  if(key===last)return;
  last=key;
  for(const m of swimmers)tank.remove(m);
  swimmers.length=0;
  best.forEach((it,i)=>{
   const m=AmberLac.model(T,it.fish);
   m.scale.setScalar(.598-i*.056);
   tank.add(m);swimmers.push(m)
  })
 }

 physics.add(46.1,-49.95,2.01,.86,-.14,.734,-.051);
 const boat=B.group(root,46.1,.29,-49.95),hull=B.group(boat);
 // Bordages courbes, banquettes posées sur les membrures et véritable étrave.
 const hullLine=[[-2.06,.544,.56],[-1.42,.774,.487],[-.57,.899,.425],[.42,.932,.434],[1.21,.797,.483],[1.771,.496,.555],[2.127,.04,.647]];
 for(let j=1;j<hullLine.length;j++){
  const [a,u,ya]=hullLine[j-1],[b,v,yb]=hullLine[j];
  B.box(hull,0x714338,(a+b)*.5,-.032,0,b-a+.041,.245,(u+v)*.774);
  for(const s of [-1,1]){
   for(let k=0;k<4;k++){
    const f=.796+.058*k;
    B.beam(hull,[0x3c3340,0x145467,0x237682,0x2b8885][k],[a,ya-.486+k*.131,s*u*f],[b,yb-.486+k*.131,s*v*f],.161,.161)
   }
   B.beam(hull,rope,[a,ya,s*u],[b,yb,s*v],.123,.125);
   B.beam(hull,0xf5c880,[a,ya-.173,s*u*1.044],[b,yb-.173,s*v*1.044],.055,.052);
   B.beam(hull,0x914c31,[a,-.012,s*(u*.69)],[a,ya-.07,s*u*.851],.093,.079);
   B.ball(hull,0x5d373a,a,ya+.059,s*u,.044);
  }
 }
 B.box(hull,teal,-2.015,.254,0,.131,.624,1.043);
 B.box(hull,honey,-2.019,.564,0,.156,.121,1.191);
 B.box(hull,0x965132,2.088,.359,0,.168,.67,.193).rotation.z=-.135;
 for(const s of [-1,1]){
  B.box(hull,honey,.88*s,.321,0,.516,.107,1.63);
  B.box(hull,0xac612e,.88*s,.282,0,.486,.143,1.61);
  for(const k of [-1,1])B.box(hull,0xffcb74,.88*s+.174*k,.378,0,.018,.012,1.62)
 }
 // Paire de rames sur le banc arrière et panier de sardines.
 for(const s of [-1,1]){
  B.beam(hull,0x845033,[-1.899,.402,s*.413],[.353,.201,s*.549],.075);
  B.box(hull,honey,-1.621,.439,.418*s,.623,.061,.282).rotation.z=-.096;
  B.box(hull,teal,-1.726,.474,.418*s,.111,.022,.293).rotation.z=-.096;
  B.ball(hull,0xffcf97,.373,.196,s*.552,.121,.043,.043)
 }
 B.cyl(hull,0xbd733f,-.858,.577,.341,.178,.393,1.286,10);
 for(let i=0;i<5;i++)B.cyl(hull,i%2?0x9f542d:rope,-.858,.441+i*.079,.341,.197+.011*i,.032,1,10);
 B.cyl(hull,0x6a3d34,-.858,.781,.341,.199,.012);
 B.ring(hull,0x73463b,-.858,.779,.341,.226,.103);
 for(let i=0;i<3;i++)B.ball(hull,i===1?0x86bfde:0xb8e6e1,-.923+.076*i,.808+i*.037,.34,.045,.147,.05).rotation.z=(1-i)*.54;
 for(let s of [-1,1]){
  B.ring(hull,0xe64238,-.559,.226,.937*s,.274,.32);
  for(let j=0;j<4;j++)B.box(hull,0xfff4db,-.559+.275*sin(j*PI/2),.226+.275*cos(j*PI/2),.947*s,.124,.198,.192,-j*PI/2)
 }
 B.bake(hull,true);
 const mooring=B.group(root);
 const cable=Array.from({length:6},()=>B.box(mooring,rope,0,0,0,.041,.14,.041));
 const lastKnot=new T.Vector3(),tie=new T.Vector3(),strandPos=new T.Vector3(),up=new T.Vector3(0,1,0);
 function moor(){
  tie.set(-2,.53,-.42);boat.localToWorld(tie);
  lastKnot.set(43.468,.705,-51.322);
  for(let i=0;i<cable.length;i++){
   const k=(i+1)/cable.length,c=cable[i];
   strandPos.set(43.468,.705,-51.322).lerp(tie,k);strandPos.y-=.162*sin(PI*k);
   c.position.copy(lastKnot).lerp(strandPos,.5);c.scale.y=lastKnot.distanceTo(strandPos)+.011;
   c.quaternion.setFromUnitVectors(up,lastKnot.copy(strandPos).sub(c.position).normalize());lastKnot.copy(strandPos)
  }
 }
 const cat=B.group(boat,.869,.43,0),fur=0xeb8b40;
 cat.rotation.y=-1.214;
 B.ball(cat,fur,0,.275,0,.309,.417,.312);
 B.ball(cat,cream,0,.258,.137,.22,.316,.212);
 B.cyl(cat,0x0d7670,0,.433,0,.289,.089,.985);
 B.ball(cat,0xffc33e,0,.39,.29,.066);
 B.box(cat,0x7d492d,0,.369,.35,.032,.018,.018);
 for(let s of [-1,1]){
  B.ball(cat,fur,.18*s,.187,.113,.124,.202,.111);
  B.ball(cat,fur,.208*s,.083,-.105,.171,.144,.171);
  for(let j=0;j<3;j++)B.box(cat,0xb85229,.29*s,.143+j*.088,-.092,.047,.046,.16,.17*s)
 }
 B.bake(cat,true);
 const paw=[-1,1].map(s=>B.ball(cat,cream,.171*s,.055,.208,.126,.086,.146));
 const head=B.group(cat,0,.713,.097),tail=B.group(cat,-.136,.064,-.237);
 B.ball(head,fur,0,0,0,.41,.353,.35);
 for(let s of [-1,1]){
  B.cyl(head,fur,s*.244,.287,0,.169,.368,0,4).rotation.z=-s*.251;
  B.cyl(head,0xffad94,s*.24,.279,.068,.094,.234,0,4);
  B.ball(head,cream,.088*s,-.117,.29,.131,.112,.091);
  B.box(head,0xa44727,.097*s,.205,.251,.049,.119,.032,.151*s);
  for(let j of [-1,1]){
   B.beam(head,cream,[s*.157,-.119,.354],[s*.419,-.097+.081*j,.35],.011);
   B.box(head,0xb55329,.336*s,.009+j*.051,.127,.067,.042,.118,.24*s)
  }
 }
 B.ball(head,0x7f3643,0,-.071,.39,.052,.044,.027);
 B.bake(head,true);
 const catEyes=[-1,1].map(s=>{
  const g=B.group(head,.17*s,-.008,.294);
  B.box(g,ink,0,0,.012,.074,.091,.057);
  B.box(g,0xfff7dc,-.012,.013,.043,.025,.025,.014);
  B.bake(g);return g
 });
 const tailLine=[[0,0,0],[-.048,.169,-.186],[-.091,.337,-.262],[-.104,.49,-.287],[-.073,.577,-.389],[.007,.573,-.491]];
 for(let j=1;j<tailLine.length;j++){
  const c=j===5?cream:j%2?fur:0xbb5224;
  B.beam(tail,c,tailLine[j-1],tailLine[j],.129);
  B.ball(tail,c,...tailLine[j],.078)
 }
 B.bake(tail);
 const pools=[[49.5,-56],[49,-66.1],[62,-51.5],[66.8,-62.2],[54,-72.6],[42.1,-58.72]];
 const spots=pools.map(([x,z],i)=>{
  const g=B.group(root,x,.111,z);
  const rings=[];
  for(let n=0;n<3;n++){
   const mat=new T.MeshBasicMaterial({transparent:true,opacity:.8,color:n===1?0x9deffd:0xe9fdff,side:T.DoubleSide,depthWrite:false});
   const r=new T.Mesh(new T.RingGeometry(.938,1,16,1,n*1.52,5.587),mat);g.add(r);r.rotation.x=-PI/2;rings.push(r)
  }
  const mini=B.group(g);
  B.ball(mini,0x125473,0,0,0,.328,.016,.119);
  B.box(mini,0x236187,-.281,0,0,.151,.03,.203).rotation.y=.678;
  B.bake(mini);
  const glints=[];
  for(let k=0;k<6;k++)glints.push(B.ball(g,k%2?0xa9edfc:0xf0ffff,0,0,0,.043,.053,.041,false));
  return {x,z,g,rings,mini,i,glints,refresh:B.moving(g,glints,2.4)}
 });
 function hot(x,z){return spots.some(o=>o.g.visible&&o.strength>.29&&Math.hypot(o.x-x,o.z-z)<1.76)}
 // Le couple longe le bord des hauts-fonds. Les deux sillages dépendent
 // des positions réelles, y compris si un plongeon perturbe leur trajectoire.
 function mallard(i){
  const male=i===0,go=B.group(root),g=B.group(go),torso=B.group(g);
  const feathers=male?0xb7b8b2:0xb97844,breast=male?0x9b442c:0xedb568,tip=0x342842;
  B.ball(torso,feathers,0,.129,-.021,.319,.246,.542);
  B.ball(torso,breast,0,.196,.221,.324,.252,.321);
  B.ball(torso,male?0x29414a:0x865039,0,.259,-.416,.182,.094,.269).rotation.x=.455;
  B.ball(torso,tip,0,.332,-.557,.09,.063,.133).rotation.x=.654;
  for(const s of [-1,1]){
   const wing=B.group(torso,.244*s,.207,-.152);
   wing.rotation.y=.215*s;
   B.ball(wing,male?0x787777:0x804630,0,0,0,.101,.136,.368);
   B.ball(wing,0xffefd0,.048*s,-.013,-.106,.054,.083,.237);
   B.ball(wing,0x4349a7,.058*s,-.018,-.124,.054,.062,.197);
   for(let j=0;j<3;j++)B.ball(wing,male?0xaaa28c:0xd49756,.065*s,.031+.022*j,.175-j*.068,.048,.047,.061).rotation.x=.483;
  }
  B.bake(torso);
  const neck=B.group(g,0,.3,.239),crown=male?0x146257:0xc78750;
  B.cyl(neck,crown,0,.116,0,.143,.223,.97,9);
  B.cyl(neck,male?0xfff0d7:0xf0af6c,0,.061,0,.151,.059,1,9);
  B.ball(neck,crown,0,.241,.049,.218,.221,.248);
  B.ball(neck,male?0x1e7565:0x734237,0,.334,.036,.196,.128,.21);
  for(const s of [-1,1]){
   if(!male)B.ball(neck,0xffd070,s*.184,.281,.045,.022,.054,.161);
   B.ball(neck,tip,s*.185,.247,.122,.043,.044,.048);
   B.ball(neck,0xfffcea,s*.216,.265,.137,.012);
  }
  B.ball(neck,0xca5324,0,.146,.3,.132,.029,.153);
  B.ball(neck,male?0xffb91b:0xec8432,0,.185,.301,.148,.046,.16);
  B.ball(neck,0x744330,0,.183,.447,.044,.016,.018);
  B.bake(neck);
  const figures=B.group(go);
  for(let j=0;j<5;j++)B.ball(figures,0xa2edff,0,0,0,.04,.05,.04,false);
  const spits=figures.children.slice(),refresh=B.moving(figures,spits,2);
  go.scale.setScalar(male?1.06:.93);
  return {go,g,neck,spits,figures,refresh,x:0,z:0,pushX:0,pushZ:0,pulse:0,turn:0,first:true}
 }
 const birds=[mallard(0),mallard(1)];
 let then=-1;
 function paddling(t,p,bait){
  const dt=then<0?0:Math.min(.091,Math.max(0,t-then));then=t;
  for(let i=0;i<2;i++){
   const duck=birds[i],{go,g,neck}=duck;
   const a=t*.145-i*.273,r=1+sin(a*3.1)*.063-i*.102;
   let x=54.22+7.61*cos(a)*r,z=-61.04+4.62*sin(a)*r;
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)||.001;
   const fx=bait?x-bait.x:0,fz=bait?z-bait.z:0,k=bait?Math.hypot(fx,fz)||.001:90;
   const flee=max(0,1-d/3.15),wave=max(0,1-k/2.32);
   const alarm=max(flee,wave);
   duck.pushX=SnowMotion.damp(duck.pushX,dx/d*flee*2.7+fx/k*wave*1.83,alarm>0?4.7:1.55,dt);
   duck.pushZ=SnowMotion.damp(duck.pushZ,dz/d*flee*2.5+fz/k*wave*1.65,alarm>0?4.7:1.55,dt);
   x+=duck.pushX;z+=duck.pushZ;
   if(z> -55.01&&x>54.32&&x<59.62)z=-55.01;
   const bearing=duck.first?Math.atan2(-7.61*sin(a),4.62*cos(a)):Math.atan2(x-duck.x,z-duck.z);
   if(duck.first||Math.hypot(x-duck.x,z-duck.z)>2.49)duck.turn=bearing;
   else if(dt>0)duck.turn+=SnowMotion.angle(bearing-duck.turn)*(1-Math.exp(-dt*5.73));
   duck.x=x;duck.z=z;duck.first=false;
   const f=(t+i*6.37)%13.82,feed=max(0,sin(PI*Math.min(1,f/1.82)))**2*(1-min(1,alarm*1.85));
   const preen=max(0,sin(PI*Math.min(1,max(0,f-7.3)/2.78)))**2;
   go.position.set(x,.093+.023*sin(t*3.7+i),z);go.rotation.y=duck.turn;
   g.rotation.x=feed*1.02-.096*alarm+.043*sin(3.146*t+i);
   g.rotation.z=.061*sin(t*4.77+i*3);
   neck.rotation.x=.114+.092*cos(4.44*t+i)+.749*feed+.41*preen;
   neck.rotation.y=(.317*sin(t*2.03)+2.19*preen)*(1-feed);
   duck.figures.visible=(feed>.13||alarm>.18);
   if(duck.figures.visible){
    duck.spits.forEach((v,j)=>{
     const u=(f*2.38+j*.22)%1;
     v.position.set((.123+u*.32)*cos(j*2.062),.033+u*(1-u)*1.24,(alarm>.18?-.3:.425)+.293*u*sin(j*2.062));
     v.scale.setScalar(.039*sin(u*PI))
    });duck.refresh()
   }
   duck.pulse=alarm
  }
  duckTrail.value.set(birds[0].x,birds[0].z,birds[1].x,birds[1].z)
 }
 function tick(t,p,d,borrowed=false,bait=null){
  const show=p.z< -11&&p.x> -27;
  root.visible=show;if(!show)return;
  room.visible=abs(p.x-ox)<18&&abs(p.z-oz)<19;
  seconds.value=t;
  swimmer.value.set(p.x,p.z,L.water(p.x,p.z)&&p.y<.34?1:0);
  // Décaler les cycles pour que chaque banc se dissipe indépendamment.
  for(const s of spots){
   const f=(t+24*(s.i%3)+(s.i>=3?9:0))%72;
   const envelope=f<35?min(1,(25.79-f)/2.29):min(1,(f-45.3)/2.27);
   const v=max(0,envelope);s.strength=v*v*(3-2*v);
   s.g.visible=s.strength>.001;
   s.g.scale.setScalar(.046+.954*s.strength);
   if(!s.g.visible)continue;
   const a=t*1.68+s.i,dart=.174*max(0,sin(a*.426))**18;
   s.mini.rotation.y=a+1.57;
   s.mini.rotation.z=3.63*dart;
   s.mini.position.set(.56*cos(a),-.017+dart,.56*sin(a));
   s.glints.forEach((g,k)=>{
    const u=(t*1.476+s.i*.136+k*.163)%1,j=s.i+k*2.4,r=.156+u*.641;
    g.position.set(sin(j)*r,.014+sin(PI*u)*(.069+.107*cos(k*8.46)**2),cos(j)*r);
    g.scale.setScalar((.024+.017*(k%2))*sin(PI*u))
   });
   s.refresh();
   s.rings.forEach((m,j)=>{
    const u=(t*.556+j/3+s.i*.25)%1;
    m.rotation.z=t*.344+j*2;m.scale.setScalar(.24+u*1.29);m.material.opacity=sin(PI*u)*.94*s.strength;
   })
  }
  const catDistance=Math.hypot(p.x-46.88,p.z+49.95);
  const look=max(0,min(1,(6-catDistance)*.37)),pat=max(0,sin(t*.83+.35))**12;
  boat.position.set(46.1+.066*sin(t*1.33),.258+.066*sin(1.74*t),-49.95+.061*cos(t*1.42));
  boat.rotation.set(.068*cos(t*1.63),-.051+.041*sin(.74*t),.033*cos(1.55*t));
  moor();
  const catAngle=Math.atan2(p.x-46.88,p.z+49.95)-boat.rotation.y;
  cat.rotation.y+=SnowMotion.angle(-1.28+look*SnowMotion.angle(catAngle+1.28)-cat.rotation.y)*.083;
  head.rotation.y=(.46-.31*look)*sin(t*1.141);
  head.rotation.z=.092*cos(t*2.23)+.14*pat;
  head.rotation.x=.175-.31*look+.116*cos(t*1.7)+.524*pat;
  const blink=max(.077,min(1,(abs((t%3.96)-1.4)-.035)*14))*(1-pat*.89);
  catEyes.forEach(g=>g.scale.y=blink);
  cat.scale.y=1+.026*sin(t*3.53)-.073*pat;
  paw[1].position.set(.171,.055+pat*(.278+.043*sin(t*18)),.208+.193*pat);
  tail.rotation.z=.686*sin(2.51*t);tail.rotation.x=.26*sin(t*3.17);
  runWaterfall(t,p);rackTick(t,p,borrowed,d.rod);paddling(t,p,bait);
  if(abs(p.x-ox)<15&&abs(p.z-oz)<15){
   life(t);gallery(d);lightWave.position.set(.079*sin(t),.016*sin(t*3),0);
   swimmers.forEach((m,j)=>{
    const a=t*(.759-.064*j)+j*2.166;
    m.position.set(1.413*sin(a),.33-j*.327+.111*sin(2.463*a),.273*cos(a));
    m.rotation.y=Math.atan2(.372*sin(a),cos(a))+.136*sin(t*6.3+j);
    m.rotation.z=.118*cos(1.72*t+j);
    m.getObjectByName('nageoire').rotation.y=.446*sin(t*9.01+j*1.47)
   });
   bubbles.forEach((o,i)=>{o.position.y=-.65+1.34*((t*.406+i*.716)%1)})
  }
  plume.forEach((o,i)=>{
   const a=(t*.247+i/6)%1;
   o.position.set(ox-3.52+a*a*1.99,6.964+a*4.8,oz+1.7+sin(a*5)*.417);o.scale.setScalar(.26+.74*a);
   o.material.opacity=.466*(1-a)
  })
 }
 return {tick,hot,barrel,root,spots,birds};
}
