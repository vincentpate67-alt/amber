'use strict';
const SnowVillage = (T,scene,physics,renderer)=>{
const {sin,cos,atan2,hypot,sqrt,max,min,abs,PI,floor,pow}=Math, TAU=2*PI;
const {ground,clamp}=SnowMotion;
let seed=817032;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(a,b)=>a+(b-a)*rand(),pick=a=>a[floor(rand()*a.length)];
let time={value:0},resolution={value:700};
scene.background=new T.Color(0xffc7b5);
scene.fog=new T.FogExp2(0xe4c2df,.014);
const ambient=new T.HemisphereLight(0xffe6f4,0xb4a8f4,1.76);
scene.add(ambient);
const sun=new T.DirectionalLight(0xffd0a6,2.13);
sun.position.set(-32,42,-19);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-43,right:43,top:43,bottom:-43,near:1,far:132});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00032;sun.shadow.normalBias=.045;sun.shadow.radius=2;
scene.add(sun);
const fill=new T.DirectionalLight(0xbbb8ff,.63);fill.position.set(1,2,4);scene.add(fill);
function geometry(pos,colors,indices,normals){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 if(indices)g.setIndex(indices);
 if(normals)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));else g.computeVertexNormals();
 return g;
}
const scale=new T.Vector3(),v=new T.Vector3(),q=new T.Quaternion(),m=new T.Matrix4(),nmat=new T.Matrix3(),euler=new T.Euler(),tint=new T.Color(),up=new T.Vector3(0,1,0);
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),round=new T.DodecahedronGeometry(1),circleGeo=new T.CylinderGeometry(1,1,1,10), shapes=new Map();
function cone(n=8,tip=0){const k=n+'_'+tip;if(!shapes.has(k))shapes.set(k,new T.CylinderGeometry(tip,1,1,n));return shapes.get(k)}
// Batch immutable scenery into a few indexed draws with per-vertex colours.
// Keep blocks small enough for Three's frustum test, without one mesh per prop.
// Group by centre before baking, so a branch or roof is never cut in two.
function sectors(size){
 const cells=new Map();
 function add(g,x,y,z,...rest){
   const key=Math.floor(x/size+.5)*128+Math.floor(z/size+.5);
   let cell=cells.get(key);
   if(!cell){cell=batch();cells.set(key,cell)}
   cell.add(g,x,y,z,...rest);
 }
 function finish(...args){
   for(const cell of cells.values())cell.finish(...args);
   cells.clear();
 }
 return {add,finish};
}
function batch(){
 const positions=[],colors=[],normals=[],indices=[];
 function add(g,x,y,z,sx,sy,sz,col,ry=0,rx=0,rz=0){
   if(typeof ry==='number')q.setFromEuler(euler.set(rx,ry,rz,'YXZ'));else q.copy(ry);
   m.compose(v.set(x,y,z),q,scale.set(sx,sy,sz));nmat.getNormalMatrix(m);tint.set(col);
   let pos=g.attributes.position,n=g.attributes.normal,off=positions.length/3,ix=g.index;
   for(let j=0;j<pos.count;j++){
     v.fromBufferAttribute(pos,j).applyMatrix4(m);positions.push(v.x,v.y,v.z);
     v.fromBufferAttribute(n,j).applyNormalMatrix(nmat);normals.push(v.x,v.y,v.z);
     colors.push(tint.r,tint.g,tint.b);
   }
   if(ix){for(let j=0;j<ix.count;j++)indices.push(off+ix.getX(j))}
   else for(let j=0;j<pos.count;j++)indices.push(off+j);
 }
 function finish(mat,cast=true,receive=true){
   const mesh=new T.Mesh(geometry(positions,colors,indices,normals),mat);
   mesh.castShadow=cast;mesh.receiveShadow=receive;scene.add(mesh);positions.length=normals.length=indices.length=colors.length=0;return mesh;
 }
 return {add,finish};
}
const solid=sectors(23),unlit=batch(),far=sectors(42),bulbs=sectors(33),baubles=batch(),pineBatch=sectors(28),box=(...a)=>solid.add(cube,...a);
const matte=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
const lampMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function line(b,a,c,r,color,sides=6){
 const [x,y,z]=a,[X,Y,Z]=c;
 const len=hypot(X-x,Y-y,Z-z);if(len<.001)return;
 const rot=new T.Quaternion().setFromUnitVectors(up,new T.Vector3(X-x,Y-y,Z-z).normalize());
 b.add(cone(sides,1),(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,color,rot);
}
const halos=[],puffs=[],snowmen=[],hats=[],seats=[];
function perch(x,y,z,angle){
 const point=new T.Vector3(x,y,z);point.angle=angle;return point;
}
const glow=(x,y,z,s,c=0xffac49,a=.38)=>halos.push([x,y,z,s,c,a]);
const red=0xdf334b,mint=0x26b09c,ivory=0xffefdd,wood=0x714451,snow=0xf6f5ff,amber=0xffdb72;
const treeColors=[0x124b5c,0x186269,0x187272,0x1e8076,0x268c7d], ornaments=[0xff3c4c,0xf7b733,0x43d2d3,0xff6581,0xa27bff];
const ornamentRing=new T.TorusGeometry(.92,.053,4,10);
const bellMetal=0xffce68;
function starGeometry(){
 const verts=[],colors=[];
 for(let i=0;i<10;i++){
   let point=j=>[sin(TAU*j/10)*(j%2?.485:1),cos(TAU*j/10)*(j%2?.485:1),0];
   for(let s of [-1,1]){
     verts.push(0,0,s*.32,...point(i),...point(i+1));
     let c=new T.Color(i%2?0xffbe29:0xffec6a);
     colors.push(1,.93,.35,c.r,c.g,c.b,c.r,c.g,c.b);
   }
 }
 return geometry(verts,colors);
}
const starMesh=new T.Mesh(starGeometry(),lampMat);
starMesh.scale.setScalar(1.63);starMesh.position.set(0,16.3,0);scene.add(starMesh);glow(0,16.35,.2,9,0xffc345,.68);
function skyDome(){
 const c=document.createElement('canvas');c.width=3072;c.height=1024;
 const a=c.getContext('2d');
 for(let i=0;i<3500;i++){
   const x=floor(rand()*3072),y=floor(rand()*1024),size=rand();
   a.fillStyle=pick(['#fff9e9','#fff8e4','#fff4bf','#abc3ff']);
   a.globalAlpha=range(.4,1);a.fillRect(x,y,size>.7?2:1,size>.7?2:1);
   if(size>.965){a.fillRect(x-2,y,6,1);a.fillRect(x,y-3,1,7)}
 }
 const atlas=new T.CanvasTexture(c);atlas.magFilter=T.NearestFilter;atlas.minFilter=T.LinearFilter;atlas.wrapS=T.RepeatWrapping;
 // Draw the sky last in the opaque pass. Occluded pixels skip the sky shader.
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,
   uniforms:{clock:time,stars:{value:atlas}},vertexShader:`
   varying vec3 ray;
   void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
   fragmentShader:`
   varying vec3 ray;
   uniform sampler2D stars;
   uniform float clock;
   vec3 planet(vec3 col,vec2 p, float ring) {
      float r=length(p);
      vec2 b=mat2(.93,.367,-.367,.93)*p;
      float rr=length(b*vec2(1.,4.7));
      float a=step(1.22,rr)*(1.-step(1.72,rr))*(.62+.26*step(1.43,rr)-.44*step(1.61,rr))*ring;
      vec3 rim=vec3(1.,.819,.677);
      col+=.1*vec3(1.,.56,.64)*max(0.,1.65-r);
      if(b.y>0.)col=mix(col,rim,a);
      if(r<1.){
        float z=sqrt(max(0.,1.-r*r));
        float shade=floor(clamp(dot(normalize(vec3(-.72,.46,.34)),vec3(p,z))*.53+.53,0.,1.)*7.)/7.;
        float band=sin(b.y*13.+z*1.35);
        vec3 surf=mix(vec3(.544,.397,.718),vec3(1.,.744,.676),shade);
        surf+=step(.55,band)*vec3(.047,.036,.018);
        surf+=.052*step(.91,r);
        col=mix(col,surf,.96);
      }
      if(b.y<=0.)col=mix(col,rim,a);return col;
   }
   void main(){
     vec3 d=normalize(ray);float h=d.y;float az=atan(d.x,-d.z);
     vec3 lo=vec3(1.,.787,.652), mid=vec3(.922,.476,.630);
     vec3 col=mix(lo,mid,smoothstep(-.05,.23,h));
     col=mix(col,vec3(.301,.265,.586),smoothstep(.07,.485,h));
     col=mix(col,vec3(.055,.058,.222),smoothstep(.35,.91,h));
     // Two curtains of polar light, high above the warm part of the sunset.
     if(h>.245 && h<.92){
       float t=clock*.099;
       float crease=sin(az*5.+t*.88+sin(az*3.-t)*1.12);
       float h0=.498+.104*sin(az*2.+t*.44)+.054*crease+.014*sin(az*16.-t);
       float y=h-h0;
       float beams=.83+.096*sin(az*78.+crease*5.+t)+.07*sin(az*144.+t*1.22);
       float a=smoothstep(-.012,.013,y)*(1.-smoothstep(.006,.219,y));
       float b=smoothstep(-.017,.008,y+.054)*(1.-smoothstep(.001,.12,y+.054));
       float fade=.66+.25*sin(az*3.-t*1.3)+.09*sin(az*7.+t*.82);
       float energy=(.76+.24*sin(t*.71))*smoothstep(.245,.39,h)*(1.-smoothstep(.8,.92,h));
       vec3 northern=mix(vec3(.113,.89,.828),vec3(.375,.36,.95),smoothstep(.0,.148,y));
       col=mix(col,northern,fade*energy*beams*a*.49);
       col+=vec3(.077,.059,.127)*b*fade*energy;
     }
     float ld=length(d-normalize(vec3(-.59,.152,-1.)));
     col+=vec3(.27,.135,.022)*exp(-ld*4.);
     col=mix(col,vec3(1.,.932,.679),1.-smoothstep(.092,.094,ld));
     vec2 st=vec2(az/6.283185+.5,clamp(h*.97,.001,.999));
     vec4 sp=texture2D(stars,st);
     float tw=.83+.17*sin(clock*2.+floor(st.x*1536.)*97.+floor(st.y*512.)*.83);
     col=mix(col,sp.rgb,sp.a*tw*smoothstep(.04,.32,h));
     if(d.z<-.25)col=planet(col,vec2(az-.546,h-.323)/vec2(.090,.078),1.);
     if(d.x<-.5)col=planet(col,vec2(az+1.93,h-.415)/.042,0.);
     if(d.z>.3)col=planet(col,vec2(az-2.73,h-.34)/.079,1.);
     float dither=mod(dot(floor(gl_FragCoord.xy),vec2(1.,3.)),4.)*.003;
     gl_FragColor=vec4(col+dither,1.);
   }`});
 const sky=new T.Mesh(new T.SphereGeometry(160,48,24),material);sky.renderOrder=990;sky.frustumCulled=false;scene.add(sky);return sky;
}
const sky=skyDome();
// Ground, the snow-packed circular lane and two concentric rows of stone edging.
function land(){
 const pos=[],colors=[],ix=[],N=170,S=55;
 let c=new T.Color(),d=new T.Color(),f=new T.Color(),g=new T.Color();
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
   const x=(i/N*2-1)*S,z=(j/N*2-1)*S,y=ground(x,z),r=hypot(x,z);
   pos.push(x,y,z);
   c.set(0xe8edff);d.set(0xb9c9f8);f.set(0xfff0ea);g.set(0xc1bde8);
   c.lerp(d,clamp(.24+.24*sin(.26*x+z*.13)+.18*cos(z*.37)+.15*rand(),0,.72));
   let track=abs(r-21.7)+.18*sin(z*2.35+x);
   c.lerp(f,clamp(3.35-track,0,1)*.86);
   if(track<2.8)c.lerp(g,.12+.065*sin(x*2+z*2)+rand()*.07);
   const spokes=abs(sin(atan2(x,z)*4))*r/4;
   if(r>6&&r<33)c.lerp(f,.44*clamp(2.4-spokes,0,1));
   if(z< -23&&z> -53){
      const path=abs(abs(x)-clamp((-z-39)*1.59,0,19));
      c.lerp(f,clamp((z< -38&&z> -51?5.3:3.64)-path,0,1));
    }
    c.multiplyScalar(.958+.053*rand());colors.push(c.r,c.g,c.b);
   if(i<N&&j<N){const n=j*(N+1)+i;ix.push(n,n+N+1,n+1,n+1,n+N+1,n+N+2)}
 }
 // Normals are shared at tile edges. Only the small triangle index is per tile.
 const terrain=geometry(pos,colors,ix),size=34;
 const snowMat=AmberHiver.snow(T,terrain,matte);
 for(let j=0;j<N;j+=size)for(let i=0;i<N;i+=size){
   const geo=new T.BufferGeometry(),indices=[],bounds=new T.Box3();
   for(const attr of ['position','normal','color','uv'])geo.setAttribute(attr,terrain.attributes[attr]);
   for(let z=j;z<=j+size;z++)for(let x=i;x<=i+size;x++){
     const a=z*(N+1)+x;
     bounds.expandByPoint(v.fromBufferAttribute(geo.attributes.position,a));
     if(z<j+size&&x<i+size)indices.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2);
   }
   geo.setIndex(indices);geo.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
   const patch=new T.Mesh(geo,snowMat);patch.receiveShadow=true;scene.add(patch);
 }
 for(const r of [18.73,24.63]){
   const count=floor(TAU*r/1.05);
   for(let j=0;j<count;j++){
     const a=j/count*TAU,x=sin(a)*r,z=cos(a)*r;
     if(abs(sin(a*4))<.32||ground(x,z)>.78)continue;
     const dy=(ground(x+.44*cos(a),z-.44*sin(a))-ground(x-.44*cos(a),z+.44*sin(a)))/.88;
     box(x,ground(x,z)-.06,z,.97,.22,.33,pick([0xaea5d3,0xc1b5d7,0xd4c8d6]),a,0,Math.atan(dy));
   }
 }
 for(let j=0;j<430;j++){
    const a=rand()*TAU,r=range(7,36),x=sin(a)*r,z=cos(a)*r;
    if(abs(r-21.7)<2.9)continue;
    solid.add(ball,x,ground(x,z)+.004,z,range(.07,.34),range(.022,.086),range(.05,.21),pick([0xeef3ff,0xffffff,0xadbfe8]),a);
 }
}
land();
const crystals=AmberHiver.crystals(T,scene,time,resolution);

// Branch rings use alternating deep and shallow tips. Snow rests on the outer lips.
function frill(level,rad,y,ht,a){
 const N=32, pos=[],ix=[],colors=[];
 const base=new T.Color(treeColors[level]), ice=new T.Color(0xf5f6ff);
 for(let k=0;k<6;k++){
   for(let j=0;j<N;j++){
     const angle=a+j*TAU/N, tip=j%2, rnd=.1*sin(j*37+level*3);
     const R=rad*[.45,.95,1,.97,.86,.12][k]*(1-(k!==5?tip*.098:0)+rnd*.21);
     const h=y+[.3,0,.115,.22,.38,ht][k]+(k===5?0:tip*.27+rnd);
     pos.push(R*sin(angle),h,R*cos(angle));
     let c=base.clone().multiplyScalar([.18,.54,1.12,1.06,1.13,.77][k]*(1+(.09*cos(angle*8))));
     if(level>0&&k===3&&j%6<4)c.lerp(ice,.57);
     colors.push(c.r,c.g,c.b);
     const l=k*N+j, right=k*N+(j+1)%N;
     if(k)ix.push(l-N,right-N,l,right-N,right,l);
   }
 }
 const mesh=new T.Mesh(geometry(pos,colors,ix),matte);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 // Broad angular outstretched snowy sprigs, each with a green underside.
 for(let j=0;j<16;j++){
   const k=a+j*TAU/16, r=rad*(.8+.025*sin(j*43)),x=r*sin(k),z=r*cos(k);
   const wide=rad*.172;
   solid.add(ball,x,y+.31,z,wide,.39,rad*.24,treeColors[level],k,.22);
   if((j+level)%3!==1)solid.add(ball,x,y+.555,z,wide*.93,.25,rad*.216,pick([0xe5efff,0xfef1f4]),k,.24);
 }
}
function mainTree(){
 solid.add(cone(12,.78),0,1.94,0,1.66,4,1.66,wood);
 for(let level=0;level<5;level++){
   const rad=[6.35,5.15,4.08,2.95,1.92][level],y=[1.93,4.64,7.23,9.73,12.07][level],ht=[5.88,5.25,4.94,4.44,3.98][level];
   const start=.2*level;
   frill(level,rad,y,ht,start);
   physics.add(0,0,rad*.88,0,-1,y+1.86,0,true,'fir');
   const arcs=[9,8,7,6,5][level],steps=arcs*12;
   let prev;
   for(let j=0;j<=steps;j++){
     const a=TAU*j/steps+start+.08, dip=sin(PI*(j%12)/12)**2,
      dy=(1.61-.76*dip)*(1-level*.044),
      r=rad*(1.025-.86*(dy-.21)/ht)+.11,x=sin(a)*r,z=cos(a)*r,h=y+dy;
     if(prev)line(solid,prev,[x,h,z],.033,0x965328,4);
     prev=[x,h,z];
     if(!(j%2)&&j<steps){
       const color=pick([0xffcf53,0xffef9d,0xfffdd6,0xffb837]);
       bulbs.add(ball,x,h,z,.112,.129,.112,color);
       glow(x+sin(a)*.1,h,z+cos(a)*.1,.86,0xffbb39,.57);
     }
   }
   for(let j=0;j<arcs*2;j++){
     const a=(j+.37)*PI/arcs+start,sz=range(.22,.38)*(1-level*.063),
       dy=(j%2?1.87:.16)+range(-.16,.22),r=rad*(1.008-.86*max(0,dy-.22)/ht)+.04,
       x=sin(a)*r,z=cos(a)*r,h=y+dy;
     const c=ornaments[(j+level*3)%ornaments.length];
     baubles.add(round,x,h,z,sz,sz*1.1,sz,c,a);
     baubles.add(circleGeo,x,h+sz,z,sz*.34,sz*.37,sz*.34,0xffc454);
     const {at}=local(x,z,a);
     baubles.add(ball,...at(-.32*sz,h+.49*sz,sz*.77),sz*.19,sz*.22,sz*.14,0xffedcd,a);
     line(baubles,at(0,h+sz,0),at(0,h+sz*1.59,-sz*.37),.023,bellMetal,4);
     if((j+level)%3===0){
       baubles.add(ornamentRing,x,h,z,sz,sz,sz,bellMetal,a,PI/2-.16);
       for(const r of [-1,1])baubles.add(cube,...at(0,h+.018,sz*.935),sz*.117,sz*.65,sz*.061,ivory,a,0,r*.786);
     }
   }
 }
 for(let j=0;j<90;j++){
    const a=rand()*TAU,r=range(5.5,6.6);
    solid.add(ball,r*sin(a),.28,r*cos(a),.68,range(.27,.58),.68,0xe7eeff,a);
 }
}
const parcels=AmberParcels(T,scene);
function gift(x,z,s,yaw,col,ribbon=0xffdb78){
 const y=ground(x,z)-.06;
 const collider=physics.add(x,z,.525*s,.525*s,y-.4,y+s,yaw,false,'gift');
 parcels.add(collider,y,s,col,ribbon);
 box(x,y+.905*s,z,1.065*s,.165*s,1.065*s,col,yaw);
 box(x,y+.505*s,z,.17*s,1.017*s,1.075*s,ribbon,yaw);
 box(x,y+.505*s,z,1.075*s,1.017*s,.17*s,ribbon,yaw);
 // A folded edge under the lid and a little two-colour gift tag.
 const {put}=local(x,z,yaw);
 put(0,y+.804*s,0,1.02*s,.034*s,1.02*s,new T.Color(col).multiplyScalar(.64));
 if(s>.98){
   put(.15*s,y+.754*s,.519*s,.231*s,.143*s,.02*s,0xffe6c6,-.33);
   put(.106*s,y+.768*s,.531*s,.027*s,.028*s,.008*s,0xb14d40);
   put(.191*s,y+.739*s,.531*s,.074*s,.017*s,.008*s,0xb14d40,-.33);
 }
}
mainTree();
const cat=AmberBiscotte(T,scene,physics,{batch,cube,ball,round,cone,geometry,matte});
const express=AmberExpress(T,scene,{batch,solid,cube,ball,cone,matte,lampMat,line});
for(let j=0;j<22;j++){
 const a=j*TAU/22+.12,r=range(6.39,7.27),s=range(.72,1.62);
 gift(r*sin(a),r*cos(a),s,a+range(-.32,.32),pick([0xda2541,0x8e51ad,0x0d9e86,0xdf405a,0x2a88c8]),pick([0xffdc62,0xfff2d2,0xffbf4f]));
 if(j%2===0)gift((r+1)*sin(a+.09),(r+1)*cos(a+.09),s*.61,a+.56,red,ivory);
}
function fir(x,z,h,y,collide=false,tone=0){
 const a=rand()*6.28,scale=h*.27,t=pick([0x245064,0x155367,0x206473,0x315579,0x246970]);
 const b=tone?far:pineBatch;
 const sides=tone?6:8;
 b.add(cone(tone?4:6,.57),x,y+.22*h,z,h*.055,h*.48,h*.055,0x533c53,a);
 for(let j=0;j<3;j++){
   const size=scale*(1-.225*j),start=y+(.155+.21*j)*h,
    hei=h*(.48-.02*j),rot=a+.48*j;
   b.add(cone(sides),x,start+hei*.5,z,size,hei,size,t,rot);
   b.add(cone(sides),x,start+hei*.60,z,size*.88,hei*.88,size*.88,tone?0xc0cef1:0xe9efff,rot);
 }
 if(collide)physics.add(x,z,h*.118,0,y-.6,y+h*.91,0,true,'fir');
}
function rocks(x,z,size,y,collide=false){
 const a=rand()*6,h=size*range(.75,1.35);
 solid.add(round,x,y,z,size,h,size*.85,pick([0x787eac,0x77759d,0x817ca0]),a);
 solid.add(round,x,y+h*.46,z,size*.92,h*.59,size*.81,snow,a);
 if(collide)physics.add(x,z,size*.8,0,y-1,y+h*.92,0,true,'stone');
}
function mountains(){
 for(let n=0;n<2;n++){
  let N=n?31:24;
  for(let j=0;j<N;j++){
   const a=(j+rand()*.45)*TAU/N,dist=n?range(60,79):range(88,110),h=n?range(9,22):range(16,39),
     x0=sin(a)*dist,z=cos(a)*dist-(cos(a)<-.40?51:0),x=x0>24&&z< -15&&z> -97?Math.max(x0,98):x0,r=range(11,26),rot=rand()*6.28;
   const shade=pick([0x575485,0x685883,0x635687,0x514985]);
   far.add(cone(6),x,(h-8)*.5,z,r,h+8,r*.92,shade,rot);
   far.add(cone(6),x,h-(h+8)*.246,z,r*.511,(h+8)*.5,r*.472,0xf4ddf4,rot);
  }
 }
 for(let j=0;j<152;j++){
   let a=rand()*TAU,d=range(45,61);
   const x=sin(a)*d,z=cos(a)*d;
    fir(x>27&&z< -25&&z> -46&&abs(x)>=45?85:x,z< -32&&abs(x)<45?z-45:z,range(5,13),range(.5,4),false,1);
 }
 for(let j=0;j<92;j++){
   const a=j*TAU/92,d=range(38,42),x=sin(a)*d,z=cos(a)*d,y=ground(x,z);
   if(z< -29&&abs(x)<13){
      for(let k=0;k<(j%2?7:10);k++)rand();
      continue;
    }
    fir(x,z,range(5,12),y-.64,true);
   const s=range(2,5);
   // À l'est, le versant longe désormais l'arrière de la cabane.
   // Le rocher et son volume de collision doivent rester sur le même talus.
   const back=x>13&&z< -26;
   rocks(x*1.085,back?Math.max(-33.34,z*1.085+2.75):z*1.085,s,y+.18,back);
   if(j%2===0){
     const bank=z>34&&abs(x)<8?max(z*.91,38.82):z*.91;
     solid.add(round,x*.91,y-.6,bank,range(2.4,4.4),range(1,2.15),range(2.4,4.4),snow,a);
     physics.add(x*.91,bank,2.5,0,y-2,y+.76,0,true,'snow');
   }
 }
}
mountains();
// Les lanternes font partie du même lot lumineux que les guirlandes.
const bells=[523,587,659,784,880,1047,1175,1319],swaying=[];
let lampCount=0;
function dustOff(fx,x,y,z,width,power){
 const n=14+floor(13*power);
 for(let j=0;j<n;j++){
  const a=j*2.4,r=width*(.69+.38*Math.random()),v=.29+Math.random()*(.56+.57*power);
  fx.bit(x+r*sin(a),y+Math.random()*.085,z+r*cos(a),sin(a)*v,.24+Math.random()*.94,cos(a)*v,
    .034+Math.random()*.056,.65+Math.random()*.4,j%3?0xfffcfa:0xbfd9ff,6.45);
 }
}
function lamp(x,z,a=0,short=false){
 const y=ground(x,z)-.09,h=short?1.28:3.35;
 solid.add(cone(8,.73),x,y+.32,z,.29,.72,.29,0x3e334d,a);
 solid.add(circleGeo,x,y+h*.5,z,.098,h,.098,0x3a3149);
 const w=short?.21:.305;
 for(let j of [.65,h-.29,h+.025])solid.add(circleGeo,x,y+j,z,.15,.083,.15,0xd19357);
 box(x,y+h,z,w*2.39,.14,w*2.39,0x413248,a);
 unlit.add(cube,x,y+h+.36,z,w*1.91,.65,w*1.91,0xffe6a1,a);
 for(let i of [-1,1])for(let j of [-1,1])box(x+(i*cos(a)+j*sin(a))*w,y+h+.36,z+(j*cos(a)-i*sin(a))*w,.056,.76,.056,0x49334a,a);
 solid.add(cone(4,.18),x,y+h+.857,z,w*2.03,.39,w*2.03,0x623751,a+PI/4);
 solid.add(cone(4,.10),x,y+h+.964,z,w*1.83,.33,w*1.83,snow,a+PI/4);
 const id=glow(x,y+h+.37,z,short?2.45:3.75,0xffab45,.74)-1;
 const post=physics.add(x,z,.226,0,y-.18,y+h+1.1,0,true,'post');
 const hz=bells[(lampCount+++(short?3:0))%bells.length];
 let last=-20;
 post.knock=(t,fx,audio,power,pan,gain)=>{
  if(t-last<.32)return;
  if(t-last>1.45)dustOff(fx,x,y+h+.98,z,w*1.6,power);
  last=t;echo.setX(id,t);echo.needsUpdate=true;
  audio.fx('lantern',{hz,gain,pan});
  for(let i=0;i<8;i++){
   const k=i*PI/4;
   fx.bit(x+sin(k)*w*1.45,y+h+.29,z+cos(k)*w*1.45,sin(k)*.58,.78+Math.random(),cos(k)*.58,
    .043,.47,i%2?0xfffdd2:0xffce58,1.3,1.66,k)
  }
 };
 snowLight(x,z,short?1.46:2.44);return post;
}
const pools=[];
function snowLight(x,z,w){pools.push([x,z,w])}
function local(x,z,a){
 const S=sin(a),C=cos(a),at=(u,y,v)=>[x+u*C+v*S,y,z-u*S+v*C];
 return {at,put:(u,y,v,w,h,d,c,rot=0,b=solid)=>b.add(cube,...at(u,y,v),w,h,d,c,a,0,rot)};
}
const details=AmberChalets({solid,unlit,line,cone,ball,cube,snow,wood,red,ivory,amber,local});
function shack(a,r,w,d,h,col,roofCol){
 const x=r*sin(a),z=r*cos(a),rot=a+PI,{put,at}=local(x,z,rot),
   y=ground(x,z)-.1, ridge=w*.44;
 const wall=0x613446,trim=0x693c4c;
 put(0,y+.48*h-.8,0,w,h+1.68,d,col);
 put(0,y-.22,0,w+.18,1.05,d+.2,0x766084);
 for(const side of [-1,1])for(const end of [-1,1])put(side*(w*.5-.045),y+h*.5,end*(d*.5-.05),.28,h+.18,.28,trim);
 details.chalet(x,z,rot,w,d,y,h,ridge,roofCol,col);
 for(let s of [-1,1]){
    let tilt=-s*Math.atan2(ridge,w/2),wide=hypot(w*.5,ridge)+.88;
    put(s*w*.25,y+h+ridge*.5,0,wide,.34,d+1.26,roofCol,tilt);
    put(s*w*.25,y+h+ridge*.5+.234,0,wide+.22,.32,d+1.37,snow,tilt);
    for(let k=0;k<6;k++){
      const u=s*(k+.32)*w/10,v=d*.5+.66,Y=y+h+ridge*(1-2*abs(u)/w)-.18;
      bulbs.add(ball,...at(u,Y,v),.114,.144,.114,k%3===0?0xff8775:0xffe680);
      glow(...at(u,Y,v),.68,0xffaf45,.38);
    }
    const ex=s*w*.316,front=d*.5+.06;
    put(ex,y+1.79,front,1.55,1.67,.17,trim);
    put(ex,y+1.79,front+.10,1.27,1.41,.054,0xffc361,0,unlit);
    put(ex,y+1.79,front+.161,.09,1.44,.095,trim);
    put(ex,y+1.79,front+.162,1.35,.105,.094,trim);
    put(ex,y+.99,front+.15,1.78,.169,.39,snow);
    glow(...at(ex,y+1.9,front+.26),3.7,0xff9949,.45);
    for(let j of [-1,1]) {
      put(s*(w/2+.03),y+1.74,j*d*.244,.107,1.57,1.49,trim);
      put(s*(w/2+.1),y+1.74,j*d*.244,.06,1.28,1.25,0xffcd6c,0,unlit);
      put(s*(w/2+.14),y+1.74,j*d*.244,.07,1.32,.09,trim);
      put(s*(w/2+.14),y+1.74,j*d*.244,.07,.095,1.4,trim);
    }
 }
 put(0,y+1.2,d/2+.1,1.74,2.59,.23,wall);
 put(0,y+1.15,d/2+.255,1.39,2.32,.115,pick([0xb82e48,0x267d7b,0x365782]));
 put(0,y+1.71,d/2+.36,.7,.62,.06,0xffd671,0,unlit);
 solid.add(ball,...at(-.47,y+1.1,d/2+.39),.104,.104,.104,0xffd085);
 put(0,y+h+.3,d/2+.09,1.1,1.1,.17,trim,PI/4);
 put(0,y+h+.3,d/2+.2,.83,.83,.09,0xffdf8c,PI/4,unlit);
 put(-w*.26,y+h+ridge-.42,-.75,.91,2.86,.94,0x8f4a54);
 put(-w*.26,y+h+ridge+.97,-.75,1.19,.25,1.18,snow);
 puffs.push(at(-w*.26,y+h+ridge+1.08,-.75));
 const [xx,,zz]=at(0,0,d*.5+.5);snowLight(xx,zz,2.35);
 physics.add(x,z,w*.5+.19,d*.5+.27,y-2,y+h+.24,rot,false,'house',ridge);
}
const houses=[.46,1.02,PI*.5,2.11,2.73,3.45,3.94,PI*1.5,5.24,5.83];
for(let j=0;j<houses.length;j++){
 const a=houses[j],r=j%3===0?32.8:32.1;
 // La boutique remplace le chalet à l’ouest.
 if(j===7||j===6||j===1||j===8){for(let i=0;i<6;i++)rand()}
 else if(j===2){
   for(let i=0;i<5;i++)rand();
   shack(a,32.4,9.42,6.2,4.35,0x89a66b,0x1d6659);
 }else shack(a,r,range(6.5,8.35),range(5,6.15),range(3.43,4.24),pick([0xb86b55,0xad5951,0xd48a57,0x886086,0x58889a]),pick([0xb53554,0x285473,0x673860]));
 let b=j===4?2.82:j===5?3.575:j===6?4.212:a+.218,x=sin(b)*30,z=cos(b)*30;
 // Dégager l'axe de caméra entre l'allée, la radio et les insignes.
 if(j===9){x=-8.21;z=30.83}
 fir(x,z,range(6.4,9.3),ground(x,z)-.15,true);
 x=sin(b+.092)*28;z=cos(b+.092)*28;
 if(j===9){x=-8.79;z=28.21}
 fir(x,z,range(3.55,5.41),ground(x,z)-.1,true);
 const lampAngle=a-(j===7?.244:j===6?.268:j===2?.198:j===1||j===8?.189:.095);
 lamp(sin(lampAngle)*26.55,cos(lampAngle)*26.55,a);
}


function snowman(x,z,a){
 const {at,put}=local(x,z,a),y=ground(x,z)-.06;
 for(const [h,r] of [[.62,.75],[1.44,.55],[2.12,.46]])solid.add(round,x,y+h,z,r,r,r,0xfffcf6);
 solid.add(circleGeo,x,y+1.79,z,.536,.176,.535,red);
 put(.235,y+1.533,.47,.21,.51,.1,red,.21);
 for(let i of [-1,1]){
   solid.add(ball,...at(i*.17,y+2.214,.387),.06,.076,.057,0x36253e);
   line(solid,at(i*.36,y+1.43,0),at(i*.99,y+1.72,.1),.047,0x624048);
   line(solid,at(i*.77,y+1.64,.077),at(i*.83,y+1.9,.13),.04,0x624048);
 }
 for(let j=0;j<3;j++)solid.add(ball,...at(0,y+.87+j*.285,j===0?.655:.5),.073,.073,.073,0x423045);
 solid.add(cone(6),...at(0,y+2.1,.574),.11,.45,.11,0xfe8236,a,1.52);
 const hat=batch();
 hat.add(circleGeo,0,0,0,.55,.09,.55,0x30293e,0,0,.1);
 hat.add(circleGeo,-.022,.22,0,.375,.47,.375,0x34304b,0,0,.1);
 hat.add(circleGeo,-.009,.088,0,.391,.091,.391,red,0,0,.1);
 details.snowman(at,put,y,a);details.hat(hat);
 const mesh=hat.finish(matte,false,false);
 const peg=perch(x,y+2.996,z,a);hats.push(peg);
 mesh.position.set(x,y+2.49,z);mesh.rotation.y=a;
 const man=physics.add(x,z,.644,0,y,y+2.86,a,true,'snowman');snowmen.push([x,y,z]);
 let start=-30,amount=0;
 function bob(t){
  const u=t-start,k=amount*Math.exp(-4.86*u),up=u<.37?sin(u*PI/.37):0;
  mesh.position.y=y+2.49+.26*up*amount;
  mesh.rotation.set(.29*k*sin(u*15),a+.14*k*sin(u*11),-.49*k*sin(u*18),'YXZ');
  peg.set(-.053,.506,0).applyQuaternion(mesh.quaternion).add(mesh.position)
 }
 bob(0);
 swaying.push(t=>{if(amount){if(t-start>1.3)amount=0;bob(t)}});
 man.knock=(t,fx,audio,power,pan,gain)=>{
  if(t-start<.27)return;
  if(t-start>1.55)dustOff(fx,x,y+2.878,z,.35,power);
  start=t;amount=.56+power*.54;audio.fx('hat',gain,pan)
 };
}
function bench(a,r){
 const x=r*sin(a),z=r*cos(a),y=ground(x,z),{put,at}=local(x,z,a);
 seats.push(perch(...at(-.68,y+1.545,.392),a+PI));
 details.bench({
   at:(u,h,v)=>at(u,y+h,v),
   put:(u,h,...props)=>put(u,y+h,...props)
 });
 for(let side of [-1,1]){
   put(side*1.24,y+.28,0,.18,.95,.79,0x473348);
   put(side*1.24,y+.86,.35,.139,1.38,.13,0x473348);
 }
 put(0,y+.62,0,3.54,.18,.91,0x985456);
 for(let j=0;j<2;j++)put(0,y+.979+j*.33,.39,3.54,.275,.145,0xb4644b);
 put(0,y+1.49,.39,3.61,.12,.19,snow);
 put(0,y+.751,.1,3.4,.11,.58,snow);
 physics.add(x,z,1.77,.5,y-.53,y+.8,a,false,'bench');
}
let clockFace;
for(let j=0;j<12;j++){
 const a=j*PI/6+.408-(j===1?.147:0),r=17.47,x=sin(a)*r,z=cos(a)*r;
 if(j!==11){
  const post=lamp(x,z,a,j%3===1);
  if(!j)clockFace=AmberHorloge(T,scene,physics,post,{batch,solid,cube,ball,cone,matte,line,local})
 }
 if(j%2===0)bench(a+.144,17.1);
 if(j%2) {
   const b=a-.156,x=17.6*sin(b),z=17.6*cos(b);
   for(let q=0;q<4;q++){
     const X=x+range(-1.35,1.35),Z=z+range(-1.14,1.14);
     solid.add(round,X,ground(X,Z)-.02,Z,.75,range(.35,.68),.66,pick([0x287378,0x2d555b]));
     solid.add(round,X,ground(X,Z)+.28,Z,.72,.357,.61,snow);
   }
   physics.add(x,z,1.25,0,ground(x,z)-.115,ground(x,z)+.57,0,true,'snow');
 }
}
lamp(-7.23,16.43,-.44);
snowman(-5.83,16.7,.32);snowman(-24.4,-9,1.16);snowman(11,-15,-.72);snowman(24.6,3.8,-1.45);
gift(5.78,16.3,1.32,-.25,0xb72d56,0xffcc46);gift(4.95,17.1,.88,.25,0x149a97,ivory);
gift(6.56,17.3,.73,.11,0xffbd3f,red);
parcels.build();
function cane(x,z,a,h){
 const {at}=local(x,z,a),y=ground(x,z)-.13;
 let prev=at(0,y,0);
 for(let j=1;j<=20;j++){
    const t=max(0,j-12)*PI/8;
    const P=at((1-cos(t))*h*.18,y+h*(min(j,12)/12+sin(t)*.18),0);
    line(solid,prev,P,h*.062,j%2?ivory:red,8);
    prev=P;
 }
 physics.add(x,z,.14,0,y,y+h,0,true,'post');
}
cane(-9.51,14.33,.22,2.4);cane(7.7,14.4,2.9,2.88);
for(let j=0;j<12;j++){
 const a=TAU*j/12+(j===11?.264:j===0?.266:j===7?-.014:.15),x=sin(a)*27.2,z=cos(a)*27.2;
 if(j===9||j===6){if(j===6)for(let k=0;k<4;k++)rand();continue}
  if(j%2)cane(x,z,a,2.7);
 else rocks(x,z,range(1.05,1.77),ground(x,z),true);
}
// Strings on the edge of the square and festooned fence lines.
for(let j=0;j<16;j++){
 const a=(j+.03)*TAU/16,rad=28.65;
 if(j===0||j===2||j===15||j===8||j===12||j%3===1)continue;
 let prev,prior;
 for(let k=0;k<=14;k++){
   let ang=a+k*(j===14||j===11?.0091:.0201),x=rad*sin(ang),z=rad*cos(ang),y=ground(x,z);
   const h=y+4.38-1.11*sin(k/14*PI);
   if(k%2===0){
     box(x,y+.34,z,.17,1.41,.17,wood,ang);
     box(x,y+1.06,z,.248,.18,.248,snow,ang);
     if(prior)for(let t of [.45,.84])line(solid,[prior[0],prior[1]+t,prior[2]],[x,y+t,z],.081,wood,4);
     prior=[x,y,z];
     physics.add(x,z,.579,0,y-.3,y+1.12,0,true,'fence');
   }
   if(k===0||k===14) {
     box(x,y+2.14,z,.18,4.59,.18,wood,ang);
     solid.add(round,x,y+4.53,z,.211,.211,.211,snow);
     physics.add(x,z,.16,0,y,y+4.58,0,true,'post');
   }
   if(prev)line(solid,prev,[x,h,z],.026,0x46314b,4);
   prev=[x,h,z];
   bulbs.add(ball,x,h-.095,z,.088,.123,.088,k%3?0xffeb9a:0xff785c);
   glow(x,h-.095,z,.89,0xffc653,.55);
 }
}
for(let j=0;j<160;j++){
 const a=TAU*rand(),r=range(26.3,37),x=r*sin(a),z=r*cos(a),y=ground(x,z);
 if(abs(x)<4||x< -25&&abs(z)<5)continue;
 for(let k=0;k<4;k++){
   const h=range(.18,.48);
   solid.add(cone(4),x+range(-.34,.34),y+h*.35,z+range(-.34,.34),.091,h,.08,0x6b7896,a,range(-.6,.6));
 }
 if(j%4===0)solid.add(round,x,y+.31,z,.092,.13,.092,0xe04454);
}
const cretes=AmberCretes(T,scene,{batch,far,cube,ball,line,cone,matte,lampMat,snow,wood,red,amber,unlit,round});
AmberCourts(T,scene,physics,{batch,box,cone,solid,bulbs,unlit,line,round,cube,ball,circleGeo,matte,lamp,glow,fir,rocks,snow,wood,red,amber});
const lac=AmberRive(T,scene,physics,{batch,box,cone,solid,bulbs,unlit,line,round,cube,ball,circleGeo,matte,lamp,glow,fir,rocks,snow,wood,red,amber,far});
far.finish(matte,false,false);
solid.finish(matte);
unlit.finish(lampMat,false,false);
const ornamentsMesh=baubles.finish(matte,false,true);
const christmas=new T.MeshBasicMaterial({vertexColors:true});
const pulse=parcels.pulse;
const pulseGLSL=`
 float garland(vec3 p){
   float band=abs((seconds-lastBell)*10.7-p.y+1.6);
   return (1.-smoothstep(.0,2.1,band))*(1.-step(50.,dot(p.xz,p.xz)));
 }
`;
christmas.onBeforeCompile=shader=>{
 shader.uniforms.seconds=time;shader.uniforms.lastBell=pulse;
 shader.vertexShader='uniform float seconds,lastBell; varying float flicker;\n'+pulseGLSL+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n flicker=0.93+1.95*garland(position)+0.22*sin(2.7*seconds+position.x*2.35+position.y*1.54+position.z);');
 shader.fragmentShader='varying float flicker;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=flicker;');
};
bulbs.finish(christmas,false,false);
const waving=matte.clone();
waving.onBeforeCompile=s=>{
 s.uniforms.seconds=time;
 s.vertexShader='uniform float seconds;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=.016*max(0.,position.y-1.)*sin(seconds*1.2+position.z*.32+position.x*.16);');
};
pineBatch.finish(waving,true,true);
const pts=(rows)=>{
 const geom=new T.BufferGeometry(),pos=[],tints=[],size=[];
 for(const [x,y,z,r,c,a] of rows){
   const t=new T.Color(c).convertLinearToSRGB();
   pos.push(x,y,z);tints.push(t.r,t.g,t.b,a);size.push(r);
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geom.setAttribute('tint',new T.Float32BufferAttribute(tints,4));
 geom.setAttribute('diameter',new T.Float32BufferAttribute(size,1));
 geom.setAttribute('ping',new T.BufferAttribute(new Float32Array(size.length).fill(-20),1));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{seconds:time,unit:resolution,lastBell:pulse},
 vertexShader:`uniform float seconds,unit,lastBell;attribute float diameter,ping;attribute vec4 tint;varying vec4 light;
 ${pulseGLSL}
 void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
 float age=seconds-ping;
 float ring=max(0.,1.-age*1.35);
 float flash=garland(position)+ring*ring*1.54;
 gl_PointSize=clamp(unit*diameter*(1.+.69*flash)*projectionMatrix[1][1]*.5/-v.z,1.,480.);
 light=tint;light.a*=1.+flash*.92;light.a*=.89+.11*sin(seconds*2.7+position.y*1.55+position.z+position.x*2.35);
 light.a*=smoothstep(0.,1.4,-v.z);gl_Position.z-=.0058;}`,
 fragmentShader:`varying vec4 light;void main(){float v=length(gl_PointCoord-.5)*2.;float a=max(1.-v,0.);gl_FragColor=vec4(light.rgb,light.a*a*a);}`});
 const mesh=new T.Points(geom,mat);mesh.renderOrder=3;mesh.frustumCulled=false;scene.add(mesh);return mesh;
};
const echo=pts(halos).geometry.attributes.ping;
const poolGeom=[],poolColors=[],poolIx=[];
for(let [x,z,r] of pools){
 const start=poolGeom.length/3;
 for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){
   let u=i/4-1,v=j/4-1,xx=x+u*r,zz=z+v*r;
   poolGeom.push(xx,ground(xx,zz)+.04,zz);
   let k=max(0,1-hypot(u,v))**1.5;
   poolColors.push(k*.52,k*.237,k*.042);
   let n=start+j*9+i;
   if(i<8&&j<8)poolIx.push(n,n+9,n+1,n+1,n+9,n+10);
 }
}
const poolMesh=new T.Mesh(geometry(poolGeom,poolColors,poolIx),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.48,blending:T.AdditiveBlending,fog:false,depthWrite:false}));scene.add(poolMesh);
// Tiny paired wings are carried around the valley on two offset paths.
const birds=new T.InstancedMesh(ball,new T.MeshBasicMaterial({color:0x49365c}),14);
birds.frustumCulled=false;scene.add(birds);
const dummyBird=new T.Object3D();
function flock(t){
 for(let j=0;j<7;j++){
   const k=j<4?j:j-4,team=j<4?1:-1;
   let a=team*(t*.103+k*.043)+(team===1?2.16:4.7);
   let r=31+k*1.1,x=sin(a)*r,z=cos(a)*r;
   let y=10.4+(team+1)*1.51+.96*sin(t*.71+k*.56)+k*.26;
   let flap=.2+.59*sin(t*9.15-j*.9)*(.58+.42*cos(t*1.69+j*.21));
   for(let b=0;b<2;b++){
     const side=b*2-1;
     dummyBird.position.set(x+sin(a)*side*.263,y+sin(flap)*.22,z+cos(a)*side*.263);
     dummyBird.rotation.set(0,a-PI/2,-flap*side,'YXZ');
     dummyBird.scale.set(.376,.057,.127);dummyBird.updateMatrix();birds.setMatrixAt(j*2+b,dummyBird.matrix);
   }
 }
 birds.instanceMatrix.needsUpdate=true;
}
const cloud=new T.InstancedMesh(ball,new T.MeshBasicMaterial({color:0xffdde3,transparent:true,opacity:.28,depthWrite:false}),puffs.length*6);
cloud.frustumCulled=false;scene.add(cloud);
const flakeCount=2500,flakes=new T.BufferGeometry(),dust=[];
for(let i=0;i<flakeCount;i++)dust.push(range(-25,25),range(0,29),range(-25,25));
flakes.setAttribute('position',new T.Float32BufferAttribute(dust,3));
const snowShader=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{seconds:time,unit:resolution,wind:{value:new T.Vector3()}},
 vertexShader:`
 uniform float seconds,unit;uniform vec3 wind;varying float power;
 void main(){
   float k=fract(position.x*.853+position.z*.471), t=seconds*(.7+k*.68);
   vec3 p=position+vec3(t*.34+sin(position.y+t*.87)*.65,-t*1.24,cos(position.y+t*.73)*.51);
   p.xz=mod(p.xz-wind.xz+25.,50.)-25.+wind.xz;
   p.y=mod(p.y-wind.y+6.,29.)+wind.y-6.;
   vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
   gl_PointSize=clamp((.02+.053*k)*unit/-v.z,1.,unit*.008);
   power=(.49+.49*k)*smoothstep(.42,3.,-v.z)*(1.-smoothstep(16.,25.,length(p.xz-wind.xz)));
 }`,
 fragmentShader:`varying float power;void main(){vec2 p=abs(gl_PointCoord-.5);if(p.x>.23&&p.y>.23)discard;gl_FragColor=vec4(1.,.992,1.,power);}`});
const snowfall=new T.Points(flakes,snowShader);snowfall.frustumCulled=false;snowfall.renderOrder=6;scene.add(snowfall);
const meteor=new T.Group();scene.add(meteor);
for(let i=0;i<13;i++){
 const obj=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xfff6d2,transparent:true,opacity:(1-i/13)*.94,fog:false,depthWrite:false}));
 obj.position.set(-.86*i,.314*i,0);obj.scale.set(1.13,.185*(1-i/15),.17);obj.rotation.z=-.35;meteor.add(obj);
}
function tick(t,camera,p,quality,audio){
 time.value=t;resolution.value=renderer.domElement.height;
 crystals.visible=quality>0;
 parcels.tick(t,p);
 express.tick(t,camera,p,quality,pulse.value,audio);
 clockFace(t,camera);
 for(const move of swaying)move(t);
 starMesh.rotation.y=atan2(camera.position.x,camera.position.z)+sin(t*.78)*.19;
 const beat=max(0,1-abs(t-pulse.value-1.38)*3.1);
 starMesh.scale.setScalar(1.63+.131*beat*beat);
 starMesh.rotation.z=.046*sin(t*1.52)+beat*.088;
 ornamentsMesh.rotation.y=sin(t*1.63)*.012;
 ornamentsMesh.position.y=.044*cos(t*1.47);starMesh.position.y=16.29+.111*sin(t*1.93);
 sky.position.copy(camera.position);
 flock(t);
 snowShader.uniforms.wind.value.copy(camera.position);
 flakes.setDrawRange(0,quality===0?1050:flakeCount);
 let it=0;
 for(let [x,y,z] of puffs){
   for(let j=0;j<6;j++){
     let u=(j/6+t*.194+abs(x)*.1)%1,s=.12+u*.58;
     if(u>.75)s*=4*(1-u);
     m.makeScale(s,s*.93,s);m.setPosition(x+u*u*1.83+sin(t*1.67+j)*.11,y+u*4.86,z+u*.38);cloud.setMatrixAt(it++,m);
   }
 }
 cloud.instanceMatrix.needsUpdate=true;
 const phase=(t+3)%14, k=floor((t+3)/14);
 meteor.visible=phase<1.38;
 if(meteor.visible){
  meteor.position.set(camera.position.x-46+phase*58,camera.position.y+36-phase*19,camera.position.z-72);
  if(k%2)meteor.position.x+=17;
 }
}
const perches=hats.map((hat,i)=>[hat,seats[[5,4,2,1][i]]]);
return {tick,lac,cat,snowmen,starMesh,halos,ambient,sun,parcels,perches,cretes};
};
