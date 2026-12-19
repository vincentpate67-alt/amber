'use strict';
// Accessoires du chalet. Les décors immobiles partagent une instance de géométrie
// par forme, les cartes, le rouleau et les membres restent articulés.
function AmberBois(T){
 const {sin,cos,PI}=Math,geos=new Map(),mats=new Map();
 function geo(key,make){if(!geos.has(key))geos.set(key,make());return geos.get(key)}
 function mat(color,lit=true){
  if(color?.isMaterial)return color;
  const key=color+'/'+lit;
  if(!mats.has(key))mats.set(key,lit?new T.MeshLambertMaterial({color}):new T.MeshBasicMaterial({color}));
  return mats.get(key);
 }
 function place(p,n,x,y,z){p.add(n);n.position.set(x,y,z);return n}
 const group=(p,x=0,y=0,z=0)=>place(p,new T.Group(),x,y,z);
 function mesh(p,g,c,x,y,z,w=1,h=1,d=1,lit=true){
  const n=place(p,new T.Mesh(g,mat(c,lit)),x,y,z);n.scale.set(w,h,d);return n;
 }
 function box(p,c,x,y,z,w,h,d,r=0,lit=true){
  const n=mesh(p,geo('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,lit);n.rotation.z=r;return n;
 }
 function cyl(p,c,x,y,z,r,h,top=1,sides=12,lit=true){
  return mesh(p,geo('c'+sides+'/'+top,()=>new T.CylinderGeometry(top,1,1,sides,1,false).toNonIndexed()),c,x,y,z,r,h,r,lit);
 }
 function ball(p,c,x,y,z,w,h=w,d=w,lit=true){
  return mesh(p,geo('o',()=>new T.DodecahedronGeometry(1,0)),c,x,y,z,w,h,d,lit)
 }
 function ring(p,c,x,y,z,r,t){
  return mesh(p,geo('r'+t,()=>new T.TorusGeometry(1,t,5,20)),c,x,y,z,r,r,r)
 }
 function beam(p,c,a,b,w,d=w){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a));
  const n=box(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,v.length(),d);
  n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return n;
 }
 function paint(w,h,draw){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;draw(ctx,w,h);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false;
  return new T.MeshBasicMaterial({map,alphaTest:.4});
 }
 function panel(p,c,x,y,z,w,h){return mesh(p,geo('p',()=>new T.PlaneGeometry()),c,x,y,z,w,h,1,false)}
 function star(p,x,y,z,s,c=0xffdb63){
  const shape=geo('spark',()=>{
   const v=[],colors=[];
   for(let j=0;j<8;j++){
    const pt=i=>[cos(i*PI/4)*(i%2?.434:.943),sin(i*PI/4)*(i%2?.434:1),0];
    v.push(0,0,.291,...pt(j),...pt(j+1));
    for(let i=0;i<3;i++)colors.push(1,j%2?.478:1,j%2?.258:1);
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g
  });
  mesh(p,shape,mat(c,false),x,y,z,s,s,s);
 }
 // Même géométrie, poses et teintes indépendantes. Les pivots sont conservés
 // hors de la scène, seul le lot est envoyé au GPU.
 function moving(parent,parts,radius,articulated=false,changingColors=false){
  const blades=articulated?parts.map(p=>p.children[0]):parts;
  const first=blades[0],local=new T.Matrix4();
  const all=new T.InstancedMesh(first.geometry,mat(0xffffff,!!first.material.isMeshLambertMaterial),parts.length);
  parts.forEach((v,i)=>{
   v.removeFromParent();blades[i].updateMatrix();
   all.setColorAt(i,blades[i].material.color)
  });
  all.instanceMatrix.setUsage(T.DynamicDrawUsage);
  all.boundingSphere=new T.Sphere(new T.Vector3(),radius);
  parent.add(all);
  function update(){
   for(let i=0;i<parts.length;i++){
    const p=parts[i];p.updateMatrix();
    all.setMatrixAt(i,articulated?local.multiplyMatrices(p.matrix,blades[i].matrix):p.matrix);
    if(changingColors)all.setColorAt(i,p.material.color)
   }
   all.instanceMatrix.needsUpdate=true;
   if(changingColors)all.instanceColor.needsUpdate=true
  }
  update();return update
 }
 // Regrouper les petites formes de même éclairage, sans dupliquer les grandes
 // séries (planches, tuiles…) qui restent instanciées. Les textures conservent
 // leurs UV et leur matériau, y compris les fenêtres animées.
 const flat=new T.MeshBasicMaterial({vertexColors:true});
 const shaded=new T.MeshLambertMaterial({vertexColors:true});
 function bake(root,shadow=false){
  root.updateWorldMatrix(true,true);
  const inv=root.matrixWorld.clone().invert(),pools=new Map();
  root.traverse(o=>{
   if(!o.isMesh||o.material.transparent||o.isInstancedMesh)return;
   const key=o.geometry.uuid+(o.material.map?o.material.uuid:o.material.type);
   if(!pools.has(key))pools.set(key,[]);pools.get(key).push(o);
  });
  const matrix=new T.Matrix4(),normal=new T.Matrix3(),v=new T.Vector3(),merged=[[],[]];
  for(const list of pools.values()){
   const first=list[0],lit=!!first.material.isMeshLambertMaterial,map=!!first.material.map;
   if(map&&list.length===1)continue;
   if(!map&&(first.geometry.attributes.color||first.geometry.attributes.position.count*list.length<5600)){
    merged[+lit].push(...list);continue
   }
   const all=new T.InstancedMesh(first.geometry,map?first.material:mat(0xffffff,lit),list.length);
   list.forEach((o,i)=>{
    all.setMatrixAt(i,matrix.multiplyMatrices(inv,o.matrixWorld));
    if(!map)all.setColorAt(i,o.material.color);
    o.removeFromParent()
   });
   all.castShadow=all.receiveShadow=lit&&shadow;root.add(all)
  }
  for(const [lit,list] of merged.entries()){
   if(!list.length)continue;
   const xyz=[],rgb=[],normals=[],indices=[];
   for(const obj of list){
    matrix.multiplyMatrices(inv,obj.matrixWorld);normal.getNormalMatrix(matrix);
    const {position,normal:n,color}=obj.geometry.attributes,base=xyz.length/3;
    const c=obj.material.color,ix=obj.geometry.index;
    for(let i=0;i<position.count;i++){
     v.fromBufferAttribute(position,i).applyMatrix4(matrix);xyz.push(v.x,v.y,v.z);
     if(lit){v.fromBufferAttribute(n,i).applyNormalMatrix(normal);normals.push(v.x,v.y,v.z)}
     if(color)rgb.push(c.r*color.getX(i),c.g*color.getY(i),c.b*color.getZ(i));
     else rgb.push(c.r,c.g,c.b)
    }
    const count=ix?ix.count:position.count;
    for(let i=0;i<count;i++)indices.push(base+(ix?ix.getX(i):i));
    obj.removeFromParent()
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   if(lit)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);
   const baked=new T.Mesh(g,lit?shaded:flat);baked.castShadow=baked.receiveShadow=!!lit&&shadow;
   root.add(baked)
  }
 }
 return {box,cyl,ball,ring,beam,paint,panel,star,place,group,mat,mesh,bake,moving};
}
function AmberBlason(T,B){
 const {box,cyl,panel,paint,group,star,ball,beam}=B,{cos,sin,PI}=Math;
 const wood=0x5c2534,red=0xb32242,brass=0xe59639;
 const cards=[['000000000','011101110','111111111','111111111','011111110','001111100','000111000','000010000'],['000010000','000111000','001111100','011111110','111111111','111111111','011101110','000010000','000111000']];
 function crest(p,x,y,z,k){
  const g=group(p,x,y,z);g.scale.setScalar(k);
  for(const s of [-1,1]){
   const h=group(g,s*.49,.04,s*.048);h.rotation.z=-s*.32;
   box(h,0xffe6c6,0,0,0,1.15,1.55,.14);
   const rows=cards[+(s>0)],ink=s>0?0x2a233c:0xdb324e;
   for(let j=0;j<rows.length;j++)for(let i=0;i<9;i++)if(rows[j][i]==='1')box(h,ink,(i-4)*.085,(4-j)*.085,.087,.089,.089,.055);
  }
  const chip=group(g,0,-.55,.21);chip.rotation.x=PI/2;
  cyl(chip,red,0,0,0,.57,.17,1,24);
  for(let i=0;i<8;i++){
   const h=group(chip);h.rotation.y=PI*i/4;
   box(h,0xffddb5,0,.01,.499,.135,.18,.139)
  }
  const glow=group(chip,0,.11,0);glow.rotation.x=-PI/2;star(glow,0,0,0,.336);
 }
 function garland(p,x,y,z,w){
  const n=Math.ceil(w*3);
  for(let i=0;i<=n;i++){
   const dx=x+(i/n-.5)*w,dy=y-.26*sin(PI*i/n);
   ball(p,i%2?0x277150:0x185440,dx,dy,z,.327,.218,.2);
   if(i%3===0)box(p,0xffda73,dx,dy-.129,z+.165,.124,.14,.12,0,false);
   else if(i%3===2)ball(p,0xe0314a,dx,dy+.036,z+.179,.089);
  }
 }
 function fir(p,x,y,z,h,snow){
  const g=group(p,x,y,z);g.scale.setScalar(h/2.5);
  cyl(g,0x854039,0,.24,0,.36,.48,1.24,8);
  cyl(g,brass,0,.42,0,.46,.085,1,8);
  for(let i=0;i<3;i++){
   const r=.71-i*.123,Y=1.09+.49*i;
   cyl(g,[0x1b5246,0x167055,0x248461][i],0,Y,0,r,.998,0,8);
   if(snow)cyl(g,0xffeffe,0,Y+.146,0,r*.77,.83,0,8);
   for(let j=0;j<7;j++){
    const a=2*PI*j/7+i*.93;
    ball(g,j%2?0xffbe46:0xee4059,.83*r*sin(a),Y-.39,.83*r*cos(a),.067,.08,.067,j%2===0);
   }
  }
  star(g,0,2.573,0,.22)
 }
 function door(p,z){
  box(p,wood,0,1.526,z,2.99,3.075,.23);
  for(const s of [-1,1]){
   box(p,0x9b3c33,s*.66,1.438,z+.102,1.26,2.85,.137);
   box(p,0xffac49,s*.66,1.931,z+.18,1.055,1.48,.06,0,false);
   for(let i=0;i<2;i++)box(p,wood,s*.66,1.61+.56*i,z+.239,1.099,.075,.09);
   box(p,wood,s*.66,1.929,z+.23,.078,1.55,.1);
   box(p,wood,s*.66,.53,z+.192,.936,.685,.07);
   box(p,brass,s*.153,1.2,z+.32,.105,.574,.118);
   star(p,s*.66,.53,z+.239,.213)
  }
 }
 return {crest,garland,fir,door}
}
function AmberFacade(T,B,badge,outside,plaza,a){
 const {group,box,cyl,ball,star,beam,paint,panel,bake}=B,{sin,cos,PI,hypot}=Math;
 const g=group(outside,sin(a)*32.65,.74,cos(a)*32.65);g.rotation.y=a+PI;
 const wood=0x6d2839,edge=0x451f32,red=0xb22745,gold=0xf6a445,snow=0xfff0ff,front=3.76;
 function solid(x,y,z,w,d,h,kind='house',roof=0){
  const r=32.65-z;plaza.add(r*sin(a)-x*cos(a),r*cos(a)+x*sin(a),w/2,d/2,.74+y,h+.74,a+PI,false,kind,roof)
 }
 function roof(x,y,z,w,d,r){
  for(let s of [-1,1]){
   const ang=-s*Math.atan2(r,w/2),l=hypot(w/2,r)+.58,k=x+s*w/4;
   box(g,wood,k,y+r/2,z,l,.34,d+.85,ang);
   box(g,snow,k,y+r/2+.24,z,l+.13,.31,d+.97,ang);
   box(g,edge,k,y+r/2-.14,z+d/2+.414,l,.12,.17,ang);
  }
 }
 box(g,0xa84b43,0,1.37,0,12.72,5.63,6.6);
 box(g,0xffce97,0,2.41,.03,12.56,3.24,6.68);
 solid(0,-2,0,12.78,6.72,4.2,'house',1.8);
 roof(0,4.19,0,13,6.64,1.99);
 for(let i=0;i<18;i++)box(g,0xb05642,0,4.17+i*.117,0,13*(1-i/18),.13,6.55);
 box(g,0xffcf97,0,2.12,.42,6.15,5.65,6.68);
 solid(0,-2,.42,6.23,6.86,5,'house',2.52);
 for(let i=0;i<20;i++)box(g,0xffcf97,0,4.92+i*.139,.42,6.2*(1-i/20),.153,6.67);
 roof(0,4.85,.42,6.7,6.78,2.96);
 for(const x of [-3,0,3])box(g,wood,x,4.01,front+.011,.21,x===0?7.34:2.08,.166);
 for(const s of [-1,1]){
  const x=s*4.68;
  box(g,wood,s*6.28,1.72,3.38,.29,4.84,.25);
  box(g,wood,x,2.22,3.41,2.53,2.88,.18);
  box(g,0xffb84f,x,2.21,3.52,2.25,2.61,.12,0,false);
  for(let i=-1;i<=1;i++)box(g,wood,x,2.21+i*.71,3.61,2.38,.107,.08);
  box(g,wood,x,2.24,3.61,.146,2.72,.11);
  for(let d of [-1,1]){
   box(g,red,x+d*.864,2.72,3.66,.47,1.8,.12,d*-.177);
   box(g,red,x+d*.903,1.44,3.66,.41,.99,.1,d*.13);
   box(g,gold,x+d*.967,1.93,3.74,.368,.096,.107);
   box(g,edge,x+d*1.1,3.439,3.631,.435,.433,.11,PI/4)
  }
  box(g,snow,x,.79,3.56,2.735,.214,.45);
  badge.garland(g,x,4.061,3.81,2.72);
  for(let j=-1;j<2;j++){
   const win=group(g,s*6.38,2.16,j*1.96);win.rotation.y=s*PI/2;
   box(win,edge,0,0,0,1.48,2.07,.15);
   box(win,0xffbd66,0,0,.066,1.25,1.79,.084,0,false);
   box(win,wood,0,0,.123,.082,1.89,.089);box(win,wood,0,0,.135,1.35,.098,.089)
  }
  box(g,wood,s*2.39,1.945,4.418,.346,3.3,.369);
  for(let i=0;i<2;i++)box(g,gold,s*2.39,.59+i*2.68,4.418,.51,.182,.508);
  solid(s*2.39,0,4.418,.43,.45,3.92);
  badge.fir(g,s*1.98,.431,4.94,1.84,true);
  solid(s*1.98,.3,4.94,.76,.76,1.68);
  for(let i=0;i<3;i++){
   const y=.86-.137*i,z=5.1+i*.7;
   cyl(g,gold,s*1.61,y,z,.051,.966);
   ball(g,0xffcc53,s*1.61,y+.49,z,.13);
   cyl(g,wood,s*1.61,y-.455,z,.153,.1);
   if(i<2){
    beam(g,red,[s*1.61,y+.405,z],[s*1.61,y+.151,z+.35],.066);
    beam(g,red,[s*1.61,y+.151,z+.35],[s*1.61,y+.268,z+.7],.066)
   }
  }
  solid(s*1.61,0,5.818,.146,1.62,1.21,'wood');
  box(g,0xffdf83,s*1.58,3.105,4.146,.226,.459,.246,0,false)
 }
 const lobby=group(g,0,.432,0);badge.door(lobby,front);
 for(let i=0;i<3;i++){
  const h=.144*(3-i),z=4.486+.79*i;
  box(g,0x9c7980,0,h-.172,z,5.748+i*.396,.337,i===0?1.57:1.04);
  box(g,red,0,h+.006,z,3.08,.038,i===0?1.575:1.045);
  for(let s of [-1,1])box(g,gold,s*1.434,h+.031,z,.061,.018,i===0?1.581:1.047);
  box(g,gold,0,h+.033,z,.266,.025,.266).rotation.y=PI/4;
  solid(0,-.24,z,5.748+i*.396,i===0?1.57:1.04,h+.031,'stone')
 }
 box(g,wood,0,3.74,4.28,6.07,.437,1.52);
 box(g,gold,0,4.141,4.71,6.064,1.324,.6);
 box(g,red,0,4.141,5.023,5.908,1.138,.108);
 box(g,snow,0,4.873,4.73,6.19,.201,.75);
 solid(0,3.42,4.48,6.24,1.63,5,'wood');
 const letters=['01111/10000/10000/10000/10000/10000/01111','01110/10001/10001/11111/10001/10001/10001','01111/10000/10000/01110/00001/00001/11110','11111/00100/00100/00100/00100/00100/11111','10001/11001/11001/10101/10011/10011/10001','01110/10001/10001/10001/10001/10001/01110'];
 letters.forEach((code,i)=>code.split('/').forEach((row,j)=>[...row].forEach((n,k)=>{
  if(n==='1')box(g,0xffe68c,(i-2.5)*.84+(k-2)*.116,4.15+(3-j)*.108,5.106,.119,.113,.09,0,false);
 })));
 for(let i=0;i<2;i++)for(let j=-10;j<=10;j++)box(g,0xffed96,j*.28,3.561+1.157*i,5.102,.088,.085,.076,0,false);
 badge.crest(g,0,5.953,4.883,1.049);
 box(g,0x8e6066,-4.88,5.376,-1.7,.91,2.689,.92);
 box(g,snow,-4.88,6.771,-1.7,1.138,.29,1.056);
 const effects=AmberMarquise(T,B,g,badge);bake(g,true);
 const lights=Array.from({length:5},()=>box(g,0xfffbcd,0,0,5.164,.11,.11,.05,0,false));
 const steam=Array.from({length:4},()=>ball(g,0xedd2e7,-4.88,7,-1.7,.22));
 const bulbs=B.moving(g,lights,8),puffs=B.moving(g,steam,13);
 return t=>{
  for(let i=0;i<5;i++){
   const q=(Math.floor(10*t)+i*9)%42;
   lights[i].position.set((q<21?q-10:31-q)*.28,q<21?4.718:3.561,5.159)
  }
  effects(t);steam.forEach((p,i)=>{const a=(t*.252+i*.25)%1;p.position.set(-4.88+a*1.4,7.82+2.2*a,-1.7+sin(5*a)*.12);p.scale.setScalar(.043+.42*sin(PI*a))});
  bulbs();puffs()
 };
}
