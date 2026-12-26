'use strict';
// L'esprit et ses repères partagent une seule réserve d'éclats. Aucune lumière
// dynamique de plus dans les matériaux du village.
function AmberLueur(T,world,camera){
 const {sin,cos,min,max,PI,hypot}=Math,V=T.Vector3;
 const anchor=new T.Group();world.add(anchor);
 const body=new T.Group();anchor.add(body);
 const ink=0x42223e,ice=0x91e5f3;
 const cube=new T.BoxGeometry(1,1,1),tiny=new T.OctahedronGeometry(1);
 const paper=(color,opts)=>new T.MeshBasicMaterial({color,...opts});
 function mesh(parent,geo,mat,x=0,y=0,z=0,w=1,h=w,d=w){
  const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 function paintMap(size,paint){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  paint(canvas.getContext('2d'),size);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.NearestFilter;map.minFilter=T.LinearFilter;map.generateMipmaps=false;
  return map
 }
 const light=paintMap(64,(c,s)=>{
  const grad=c.createRadialGradient(32,32,1,32,32,32);
  for(const [f,a] of [[0,1],[.27,.63],[.61,.14],[1,0]])grad.addColorStop(f,'rgba(255,255,255,'+a+')');
  c.fillStyle=grad;c.fillRect(0,0,s,s)
 });
 function lamp(parent,color,size,alpha){
  const o=new T.Sprite(new T.SpriteMaterial({map:light,color,opacity:alpha,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));
  parent.add(o);o.scale.setScalar(size);o.renderOrder=5;return o
 }
 const glow=lamp(body,0xffbb39,1.98,.65);glow.position.z=-.42;
 const wink=lamp(anchor,0xffdd85,1,0);
 const orb=new T.IcosahedronGeometry(.283,1),pos=orb.getAttribute('position'),tints=[];
 for(let i=0;i<pos.count;i+=3){
  const y=pos.getY(i)+pos.getY(i+1)+pos.getY(i+2);
  const c=new T.Color(y<-.64?0xf27d4c:y<-.39?0xffb449:y<-.04?0xffde79:y<.38?0xffed9b:y<.56?0xfffbc3:0xfffef3);
  for(let n=0;n<3;n++)tints.push(c.r,c.g,c.b)
 }
 orb.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 mesh(body,orb,paper(0xffffff,{vertexColors:true}));
 const dark=paper(ink),blush=paper(0xff906e),milk=paper(0xfffef2),gold=paper(0xffc735);
 const eyes=[],fins=[];
 // Deux tailles d'ailes prismatiques, articulées au bord de l'orbe.
 function wing(shape,colors){
  const xyz=[],rgb=[],cx=.29,cy=.176;
  for(let i=0;i<shape.length;i++){
   xyz.push(cx,cy,.052,...shape[i],0,...shape[(i+1)%shape.length],0);
   const c=new T.Color(colors[i%colors.length]);
   for(let j=0;j<3;j++)rgb.push(c.r,c.g,c.b)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));return geo
 }
 const upper=wing([[0,0],[.12,.249],[.43,.471],[.55,.47],[.53,.301],[.358,.107],[.169,.059]],
  [0x82dae8,0xe5ffff,0xffffff,0xaffeef,0xa3d9ff,0xd4f3ff,ice]);
 const lower=wing([[0,0],[.15,.236],[.406,.273],[.44,.151],[.352,.059],[.153,.012]],
  [ice,0xfffeef,0xc0e8ff,0x91b6ff,0xc1efff,0x97e7de]);
 const feather=paper(0xffffff,{side:T.DoubleSide,transparent:true,opacity:.93,vertexColors:true,depthWrite:false});
 for(const sign of [-1,1]){
  const eye=new T.Group();body.add(eye);eyes.push(eye);
  eye.position.set(sign*.087,.01,.267);
  mesh(eye,cube,dark,0,0,0,.043,.09,.019);
  mesh(eye,cube,milk,-.007,.019,.012,.017,.024,.009);
  mesh(body,cube,blush,sign*.15,-.04,.23,.069,.024,.019).rotation.y=sign*.53;
  const joint=new T.Group();body.add(joint);
  joint.position.set(.194*sign,0,-.041);joint.scale.x=sign;
  const a=mesh(joint,upper,feather),b=mesh(joint,lower,feather,0,-.023);
  b.scale.set(.82,-.68,1);a.renderOrder=b.renderOrder=4;
  fins.push({sign,joint,a,b});
 }
 // Le petit losange tinte et suit la boule en retard, comme un pendentif.
 const gem=mesh(body,tiny,gold,0,-.36,0,.077,.102,.056);
 mesh(gem,tiny,milk,0,0,.46,.51,.51,.66);
 const crown=mesh(body,new T.TorusGeometry(.181,.017,4,12),gold,0,.349);
 const starStamp=paintMap(32,c=>{
  for(let i=-14;i<=14;i++){
   const h=Math.abs(i),r=h<2?14:h<4?5:h<6?3:h<10?2:1;
   c.fillStyle=h<5?'#fffde2':'#ffce61';c.fillRect(16-r,16+i,2*r,1)
  }
 });
 const flare=new T.Sprite(new T.SpriteMaterial({map:starStamp,transparent:true,depthWrite:false,fog:false}));
 flare.renderOrder=7;anchor.add(flare);
 const sunrise=lamp(world,0xffd766,1,0);
 const direction=new V(),memory=new V();
 let twinkle=0;
 function shine(f){
  sunrise.visible=f>.001;
  if(sunrise.visible){
   sunrise.position.set(0,16.33,.81);sunrise.scale.setScalar(3.46+f*7.57);
   sunrise.material.opacity=.64*f
  }
 }
 // Ruban orienté vers la caméra. Sa longueur dépend du déplacement réel.
 const count=21,history=Array.from({length:count},()=>new V());
 const trailGeo=new T.BufferGeometry(),verts=new Float32Array(count*6),idx=[],uv=[];
 for(let i=0;i<count;i++){
  const n=2*i;uv.push(i/(count-1),0,i/(count-1),1);
  if(i)idx.push(n-2,n-1,n,n-1,n+1,n)
 }
 trailGeo.setIndex(idx);trailGeo.setAttribute('position',new T.BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage));
 trailGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const ribbon=paintMap(64,c=>{
  for(let i=0;i<64;i++){
   const row=c.createLinearGradient(0,0,0,64);
   for(const [j,color] of [[0,'#ff912b00'],[.27,'#ffa62899'],[.5,'#fffbd1ff'],[.73,'#ffd56c99'],[1,'#ff912b00']])row.addColorStop(j,color);
   c.globalAlpha=1-i/64;c.fillStyle=row;c.fillRect(i,0,1,64)
  }
 });
 const trail=mesh(world,trailGeo,paper(0xffffff,{map:ribbon,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
 trail.frustumCulled=false;trail.renderOrder=3;
 const normal=new V(),line=new V(),side=new V(),last=new V();
 let phase=0;
 function streak(p,dt,width){
  phase+=dt;
  while(phase>=1/50){
   phase-=1/50;
   const node=history.pop();
   node.lerpVectors(last,p,1-phase/dt);history.unshift(node)
  }
  last.copy(p);
  for(let i=0;i<count;i++){
   const q=i?history[i-1]:p,k=i/(count-1),j=i*6;
   normal.subVectors(camera.position,q);
   line.subVectors(history[i],i>1?history[i-2]:p);
   side.crossVectors(normal,line).normalize().multiplyScalar(width*(1-k));
   verts[j]=q.x+side.x;verts[j+1]=q.y+side.y;verts[j+2]=q.z+side.z;
   verts[j+3]=q.x-side.x;verts[j+4]=q.y-side.y;verts[j+5]=q.z-side.z
  }
  trailGeo.attributes.position.needsUpdate=true
 }

 const capacity=84,glints=new T.InstancedMesh(tiny,paper(0xffffff,{transparent:true,opacity:.94,depthWrite:false}),capacity);
 glints.instanceMatrix.setUsage(T.DynamicDrawUsage);glints.frustumCulled=false;
 glints.renderOrder=6;world.add(glints);
 const stamp=new T.Object3D(),goldDust=[0xffdd52,0xfffcdd,0xacebff,0xfffffb].map(c=>new T.Color(c));
 const dots=Array.from({length:capacity},()=>({p:new V(),v:new V(),left:0}));
 let head=0,send=0;
 function spray(o,n=14,r=.085,k=1){
  for(let i=0;i<n;i++){
   const j=head++%capacity,d=dots[j],a=i*2.39996+head*.123;
   d.p.copy(o);d.p.x+=r*cos(a)*.67;d.p.z+=r*sin(a)*.67;
   d.v.set(cos(a),n===1?-.7:.4+.98*sin(6.91*a),sin(a)).multiplyScalar((.4+Math.random())*k);
   d.span=d.left=.45+.46*Math.random();d.r=r*(.44+Math.random()*.52);d.spin=a;
   glints.setColorAt(j,goldDust[j%4])
  }
  glints.instanceColor.needsUpdate=true;glints.visible=true
 }
 function dust(dt){
  let live=0;
  for(let i=0;i<capacity;i++){
   const d=dots[i];
   if(d.left<=0)continue;
   d.left=max(0,d.left-dt);d.v.y-=dt*.85;d.p.addScaledVector(d.v,dt);
   const r=d.r*sin(d.left/d.span*PI)*(.78+sin(d.spin+d.left*19)*.22);
   stamp.position.copy(d.p);stamp.scale.set(r*.65,r*1.35,r*.61);
   stamp.rotation.set(0,d.left*7,.46*cos(d.left*4+d.spin));
   stamp.updateMatrix();glints.setMatrixAt(i,stamp.matrix);live++
  }
  glints.visible=!!live;
  if(live)glints.instanceMatrix.needsUpdate=true
 }
 function begin(point){
  anchor.visible=body.visible=true;flare.visible=sunrise.visible=trail.visible=false;twinkle=0;
  last.copy(point);history.forEach(v=>v.copy(point));send=phase=0
 }
 function pose(p,t,dt,scale,bank,flight,flash=0,happy=false){
  body.visible=scale>.01;
  body.position.copy(p);body.scale.setScalar(max(.001,scale));
  const squeeze=(1+sin(t*3)*.035);
  body.scale.y*=squeeze;body.scale.x/=squeeze;
  body.quaternion.copy(camera.quaternion);body.rotateZ(bank);
  body.rotateY(.24*sin(t*2.89));
  glow.scale.setScalar(1.95+.19*sin(4*t)+.64*flight);
  crown.rotation.x=1.28+.09*sin(t*2.58);crown.rotation.y=.27*sin(t*2.56);
  gem.position.x=.064*sin(t*6)-bank*.25;gem.rotation.y=t*4.6;
  for(const eye of eyes)eye.scale.y=t%3.73<.112||happy?.19:1;
  for(const {a,b,joint,sign} of fins){
   const flap=sin(t*22+.021*sign);
   joint.rotation.y=sign*(.39+flap*.67);
   a.rotation.z=-.03+.23*flap-.38*flight;
   b.rotation.z=-.23-.21*flap-.62*flight
  }
  trail.visible=flight>.01;
  streak(p,dt,min(.39,.118*scale)*flight);
  if(body.visible){
   send+=dt*(flight>0?44:11);
   const n=Math.floor(send);send-=n;
   for(let j=0;j<n;j++){
    line.lerpVectors(p,history[1],j/n);spray(line,1,scale*(.056+flight*.036),scale*.61)
   }
  }
  wink.visible=flash>.001;
  if(wink.visible){
   wink.position.copy(p);wink.scale.setScalar(flash*2.7);wink.material.opacity=.72;
   flare.visible=true;flare.position.copy(p);flare.scale.setScalar(flash);
   flare.material.rotation=t*.38
  }else if(!twinkle)flare.visible=false;
  dust(dt)
 }
 function enterSky(p,near){
  body.visible=trail.visible=false;twinkle=.001;
  direction.subVectors(p,camera.position).normalize();memory.copy(p);
  if(near)spray(near,18,.068,1.24);
  else spray(memory,34,.39,4.2)
 }
 function sky(t,dt,near){
  if(twinkle>0){
   twinkle+=dt;
   const pulse=sin(min(1,twinkle/.71)*PI)**2,shine=max(0,cos(t*1.82))**12;
   flare.visible=wink.visible=true;
   flare.position.copy(camera.position).addScaledVector(direction,104);
   wink.position.copy(flare.position);wink.material.opacity=.35+.55*pulse;
   flare.material.rotation=sin(t*.72)*.119;
   let size=1.48+shine*1.09+13.8*pulse+3.1*max(0,1-twinkle);
   if(near&&twinkle<1.38){
    const u=min(1,max(0,(twinkle-.49)/.89));
    flare.position.lerpVectors(near,flare.position,u*u);
    wink.position.copy(flare.position);
    size*=.063+.937*u*u
   }
   flare.scale.setScalar(size);wink.scale.setScalar(2.51*size)
  }
  if(glints.visible||twinkle>0&&twinkle<1)dust(dt)
 }
 function clear(){
  anchor.visible=trail.visible=sunrise.visible=glints.visible=false;
  twinkle=0;for(const d of dots)d.left=0;
  stamp.scale.setScalar(0);stamp.updateMatrix();
  for(let i=0;i<capacity;i++)glints.setMatrixAt(i,stamp.matrix)
 }
 clear();
 return {begin,pose,shine,spray,clear,sky,enterSky,dust}
}

// Avant le retour de la fée, seuls les deux terrains sont balisés.
// Conserver les interactions, y compris celles réalisées sans repère.
function AmberBalises(T,world,camera,spots,lights){
 const art=document.createElement('canvas');art.width=art.height=32;
 const ctx=art.getContext('2d');
 function cut(x,y,w,h,r,c){
  ctx.fillStyle=c;ctx.fillRect(x+r,y,w-2*r,h);ctx.fillRect(x,y+r,w,h-2*r)
 }
 const outline='#452243';
 for(const [r,c] of [[2,outline],[1,'#e07122'],[0,'#ffde33']]){
  cut(12-r,3-r,8+2*r,10+2*r,2,c);
  cut(13-r,10-r,6+2*r,8+2*r,1,c);
  cut(13-r,22-r,6+2*r,6+2*r,2,c)
 }
 ctx.fillStyle='#ffae18';ctx.fillRect(17,5,3,7);ctx.fillRect(16,12,3,6);ctx.fillRect(15,26,3,2);
 ctx.fillStyle='#ffffb5';ctx.fillRect(13,5,2,7);ctx.fillRect(15,4,3,2);ctx.fillRect(14,23,3,2);
 ctx.fillRect(23,5,5,1);ctx.fillRect(25,3,1,5);
 const map=new T.CanvasTexture(art);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;map.minFilter=T.LinearFilter;
 const group=new T.Group(),right=new T.Vector3(),above=new T.Vector3();world.add(group);group.visible=false;
 const mat=new T.SpriteMaterial({map,transparent:true,alphaTest:.29,depthWrite:false});
 const marks=spots.map((s,i)=>{
  const sprite=new T.Sprite(mat.clone());sprite.name='Découverte · '+s.label;
  if(s.sport){sprite.material.fog=false;sprite.renderOrder=8}
  group.add(sprite);return {s,sprite,i,gone:false,age:0}
 });
 let elapsed=0,live=false;
 function reset(on,visited,earning=false){
  live=on;elapsed=0;group.visible=false;
  let order=0;
  for(const a of marks){
   a.gone=false;a.age=0;a.sprite.visible=false;
   a.enabled=on&&!visited(a.s.id)&&(!earning||a.s.sport);
   if(a.enabled)a.i=order++;
  }
 }
 function discover(id){
  if(!live)return;
  const a=marks.find(m=>m.s.id===id);
  if(!a?.enabled||a.gone)return;
  a.gone=true;
  if(group.visible&&a.sprite.visible)lights.spray(a.sprite.position,9,.083,.82);
  else{a.age=.28;a.sprite.visible=false}
 }
 function tick(p,t,dt,visible){
  if(!live)return;
  elapsed+=dt;
  group.visible=visible&&!p.indoor;
  // Une transition de porte ou de dialogue termine l'animation hors champ.
  if(!group.visible){
   for(const a of marks)if(a.gone){a.age=.28;a.sprite.visible=false}
   return
  }
  right.set(1,0,0).applyQuaternion(camera.quaternion);
  let left=0;
  for(const a of marks){
   if(!a.enabled||a.gone&&a.age>=.28)continue;
   left++;
   const {s,sprite,i}=a;
   const {x,z}=s.at;
   const d=Math.hypot(p.x-x,p.z-z),u=elapsed-i*.071;
   if(a.gone)a.age+=dt;
   const far=s.far||42;
   sprite.visible=d<far&&u>0&&a.age<.28;
   if(!sprite.visible)continue;
   const h=s.lift+(s.npc?s.at.y||0:0)+.106*Math.sin(3*t+i*1.7)+a.age*1.18;
   const push=s.porch?1-s.porch/Math.hypot(x,z):1;
   sprite.position.set(x*push,h,z*push);
   if(s.sport){
    // Depuis la place, pointer le terrain puis descendre sur le ballon.
    const u=Math.min(1,Math.max(0,(d-12)/32)),k=u*u*(3-2*u);
    sprite.position.set(x+(s.sport.x-x)*k,h+Math.min(11.9,Math.max(0,d-16)*.172),z+(s.sport.z-z)*k);
    sprite.material.depthTest=d<20;
    if(d<11){
     // Raisonner en pixels pour laisser la place au bouton E, dont la
     // taille est fixe même si le joueur zoome ou passe en vue subjective.
     s.sport.project(above,p,t);
     if(above.z< -1||above.z>1){sprite.visible=false;continue}
     const rise=Math.min(1,(11-d)/6),near=Math.min(1,Math.max(0,(3.4-d)/1.5));
     const w=rise*rise*(3-2*rise),space=near*near*(3-2*near);
     const px=Math.min(62,Math.max(34,innerHeight*.076));
     const offset=px*.55+4+space*44+Math.sin(3*t+i*1.7)*3;
     above.y=Math.min(1-(px+10)/innerHeight,above.y+2*offset/innerHeight);
     above.unproject(camera);
     sprite.position.lerp(above,w);
     const depth=-above.applyMatrix4(camera.matrixWorldInverse).z;
     a.closeSize=2*depth*px/(innerHeight*camera.projectionMatrix.elements[5]);
     a.blend=w
    }else a.blend=0
   }
   const length=sprite.position.distanceTo(camera.position);
   // Laisser la place à la touche E sans effacer le repère. Le décalage
   // suit la droite de la caméra, y compris si on arrive de biais.
   if((s.npc||s.porch)&&s.id!=='cesar'&&d<5.8){
    const slide=Math.min(1,(5.8-d)/2.37);
    const offset=Math.min(s.npc?1.12:1.75,length*(s.npc?.128:.26));
    sprite.position.addScaledVector(right,-offset*slide*slide*(3-2*slide))
   }
   const grow=Math.min(1,u/.38);
   const scale=(1-(1-grow)**3+.18*Math.sin(grow*Math.PI))*
    Math.min(1,(far-d)*.37)*Math.min(1,1.42-a.age*5.1);
   const size=Math.min(s.sport?5.36:3.07,Math.max(.92,length*.082));
   sprite.scale.setScalar((a.blend?size+(a.closeSize-size)*a.blend:size)*scale);
   sprite.material.rotation=.042*Math.sin(2.8*t+3*i)
  }
  if(!left)reset(false)
 }
 return {tick,reset,discover}
}
