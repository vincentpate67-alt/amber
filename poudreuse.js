'use strict';
// A single mesh for all imprints. Place each vertex on the slope when stamped.
// Only the opacity changes with age. No per-frame matrix or quaternion per step.
function AmberTracks(T,scene){
 const {sin,cos,hypot,min,max,atan2}=Math,{ground}=SnowMotion;
 const soles=[
   ['...####...', '..######..', '.########.', '.##.##.##.', '.########.', '.#..##..#.', '..######..', '..#####...', '...####...', '..........', '..######..','..#.##.#..','..######..','...####...'],
   ['..##......', '..##.#.#..', '........#.', '...####...', '..######..','..#####...', '...####...', '....###...','....###...', '...####...', '...####...', '....##....'],
   ['.##....##.', '.##.##.##.', '..######..', '..######..', '...####...', '...####...', '....##....','....##....','...####...', '...####...', '....##....'],
   ['....##....','..#.##.#..', '...####...', '.########.', '...####...', '..#.##.#..', '....##....','..........', '...####...', '..######..','..######..','...####...'],
   ['....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....','....#.....'],
   ['..##..##..','..##..##..','..........','..........','..##..##..','..##..##..','..........','..........','..##..##..','..##..##..'],
   ['...####...','..######..','.########.','.########.','..######..','...####...'],
   Array(14).fill('.##....##.'),
   ['....##....','..######..','..######..','...####...','....##....','....##....','...####...','..######..','..######..','...####...'],
   ['...####...','..#.##.#..','..######..','..######..','...####...','....##....','...####...','..######..','..######..','...####...']
 ];
 soles.push(['...##.##..','...##.##..','.##.....##','.##.....##','....###...','...#####..','..#######.','..#######.','...##.##..']);
 const types={P01:1,P15:2,P24:2,P29:3,P28:3,P22:4,P26:5,P02:8,P06:8,P35:9};
 const atlas=AmberHiver.sheet(T,soles.length*16,20,(rect)=>{
   soles.forEach((rows,type)=>{
     if(type===7){
       for(const x of [type*16+4,type*16+10]){
         rect(x,0,2,20,'#918bb4c9');rect(x,0,1,20,'#8279a8b8');rect(x+2,0,1,20,'#fff8ffb9');
       }
       return;
     }
     for(const [dy,c] of [[1,'#fffeffe5'],[0,type===6?'#384f4f':'#66588a']]){
       rows.forEach((row,j)=>{
         for(let i=0;i<row.length;i++)if(row[i]==='#')rect(type*16+3+i,2+Math.floor(j*15/rows.length)+dy,1,Math.ceil(15/rows.length),c);
       });
     }
   });
 });
 const count=140,geom=new T.BufferGeometry(),indices=[];
 function buffer(key,n){
   const b=new T.BufferAttribute(new Float32Array(4*n*count),n);
   b.setUsage(T.DynamicDrawUsage);geom.setAttribute(key,b);return b;
 }
 const points=buffer('position',3),coords=buffer('uv',2),rgba=buffer('color',4);
 const left=new Float32Array(count);
 for(let i=0;i<count;i++){const j=i*4;indices.push(j,j+1,j+2,j+2,j+1,j+3)}
 geom.setIndex(indices);geom.setDrawRange(0,0);
 const m=new T.MeshBasicMaterial({map:atlas,vertexColors:true,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.FrontSide});
 const prints=new T.Mesh(geom,m);prints.frustumCulled=false;prints.visible=false;scene.add(prints);
 let cursor=0,used=0,dirty=false,sliding=false,lastX=0,lastZ=0;
 function stamp(x,z,a,type,side,life,w,h){
   const i=cursor;cursor=(cursor+1)%count;used=max(used,i+1);left[i]=life;
   const C=cos(a),S=sin(a);
   for(let j=0;j<4;j++){
     const u=(j&1),v=(j>>1),k=4*i+j,X=(u-.5)*w,Z=(.5-v)*h;
     const xx=x+C*X+S*Z,zz=z+C*Z-S*X;
     const height=type===6?.026:ground(xx,zz)+.019;
     points.setXYZ(k,xx,height,zz);
     coords.setXY(k,(type+.06+.88*(side>0?u:1-u))/soles.length,1-v);
     rgba.setXYZW(k,1,1,1,.41);
   }
   dirty=true;
 }
 function step(p,x,z,a,side){
   const type=types[p.shoes]||0;
   stamp(x,z,a,type,side,type===3?12.5:7.6,type===1?.311:.396,type===4?.687:.497);
 }
 function ball(b){stamp(b.x,b.z,atan2(b.vx,b.vz),6,1,3.3,.22,.33)}
 function tick(dt,p){
   if(!p.indoor&&p.slide&&p.grounded&&!p.object&&!AmberPark.surface(p.x,p.z)){
     const d=hypot(p.x-lastX,p.z-lastZ);
     if(!sliding||d>1.92){lastX=p.x;lastZ=p.z;sliding=true}
     else if(d>.195){
       const a=atan2(p.x-lastX,p.z-lastZ);
       stamp((p.x+lastX)/2,(p.z+lastZ)/2,a,7,1,5.3,.864,d*1.015);
       lastX=p.x;lastZ=p.z;
     }
   }else sliding=false;
   if(!used)return;
   let end=0;
   for(let i=0;i<used;i++){
     if(left[i]<=0)continue;
     left[i]=max(0,left[i]-dt);
     if(left[i])end=i+1;
     const opacity=.41*min(1,left[i]/1.97);
     for(let j=i*4;j<i*4+4;j++)rgba.setW(j,opacity);
   }
   if(dirty){points.needsUpdate=coords.needsUpdate=true;dirty=false}
   rgba.needsUpdate=true;
   geom.setDrawRange(0,end*6);prints.visible=end>0;
   if(!end)cursor=used=0;
 }
 function clear(){left.fill(0);cursor=used=0;prints.visible=sliding=false}
 return {step,ball,tick,clear,paw:(x,z,a,side)=>stamp(x,z,a,10,side,5,.217,.162)};
}

// Les petites bouffées se dilatent en même temps que leur densité baisse.
function AmberMist(T,scene){
 const limit=45,{sin,cos,random,min}=Math;
 const geo=new T.BufferGeometry(),unit={value:1};
 const pos=new T.Float32BufferAttribute(new Float32Array(limit*3),3),shape=new T.Float32BufferAttribute(new Float32Array(limit*2),2);
 geo.setAttribute('position',pos);geo.setAttribute('shape',shape);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{unit},
 vertexShader:`
   uniform float unit;attribute vec2 shape;varying float alpha;
   void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*p;
     gl_PointSize=clamp(shape.x*unit*projectionMatrix[1][1]*.5/max(.01,-p.z),1.,65.);
     alpha=shape.y*smoothstep(.35,1.55,-p.z);
   }`,
 fragmentShader:`
   varying float alpha;
   void main(){
     vec2 q=(floor(gl_PointCoord*9.)-4.)/4.5;
     float f=max(0.,1.-dot(q,q));
     gl_FragColor=vec4(1.,.959,.958,alpha*f);
   }`});
 const mesh=new T.Points(geo,mat);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=5;
 // Use the physical canvas height, including automatic resolution changes.
 mesh.onBeforeRender=r=>{unit.value=r.domElement.height};
 scene.add(mesh);const puffs=[];
 function exhale(x,y,z,a,strength=1,owner=false){
   const X=sin(a),Z=cos(a);
   for(let j=0;j<6&&puffs.length<limit;j++){
     const side=random()-.5,len=.39+.33*random();
     puffs.push({x,y,z,dx:(X*len+Z*side*.254)*strength,dz:(Z*len-X*side*.254)*strength,
       rise:.135+.22*random(),life:.615+.266*random(),age:-j*.033,r:.24+.11*random(),owner});
   }
 }
 function update(dt,first){
   if(!puffs.length){mesh.visible=false;return}
   let n=0;
   for(let i=puffs.length-1;i>=0;i--){
     const f=puffs[i];f.age+=dt;
     if(f.age>=f.life||first&&f.owner){puffs[i]=puffs[puffs.length-1];puffs.pop();continue}
     if(f.age<0)continue;
     const u=f.age/f.life,k=u*(1.73-.73*u);
     pos.setXYZ(n,f.x+f.dx*k+.059*u*u,f.y+f.rise*u*u+.035*k,f.z+f.dz*k);
     shape.setXY(n++,.032+f.r*k,.34*min(1,u*7)*(1-u));
   }
   geo.setDrawRange(0,n);mesh.visible=n>0;
   if(n){pos.needsUpdate=true;shape.needsUpdate=true}
 }
 function clear(){mesh.visible=false;puffs.length=0}
 return {exhale,update,clear};
}