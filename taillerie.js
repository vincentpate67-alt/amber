'use strict';
// Outils de sculpture communs. Les pièces statiques sont regroupées par
// matériau, chaque membre animé garde son propre pivot.
function AmberTaillerie(T){
 const B=AmberBois(T),pool=AmberPatine(T,B);
 const {box,ball,cyl,beam,panel,paint,star,group,mat,mesh,bake}=B;
 const {PI,cos,sin,max,min,hypot}=Math;
 const geo=new Map();
 function geometry(key,make){if(!geo.has(key))geo.set(key,make());return geo.get(key)}
 function rng(seed){
  let x=seed;
  return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
 }
 function stone(p,c,x,y,z,w,h=w,d=w,l=0){
  return mesh(p,geometry('r'+l,()=>new T.IcosahedronGeometry(1,l)),c,x,y,z,w,h,d);
 }
 // Plans superposés à pans coupés. La face avant reste plate pour le pixel art.
 function facet(p,c,x,y,z,w,h,d,profile='round',cut=.29){
  const sections={
   round:[[-.5,.51],[-.41,.84],[-.23,1],[.22,1],[.41,.86],[.5,.53]],
   bevel:[[-.5,.84],[-.33,1],[.33,1],[.5,.84]],
   plinth:[[-.5,1],[.21,1],[.5,.85]],boot:[[-.5,1],[.05,1],[.34,.87],[.5,.57]],
   chin:[[-.5,.46],[-.4,.8],[-.22,.97],[.08,1],[.33,.94],[.49,.62]],
   cut:[[-.5,1],[.5,1]],gem:[[-.5,.03],[-.02,1],[.28,.97],[.5,.65]]
  };
  const g=geometry(profile+cut,()=>{
   const v=[],ix=[],k=1-cut,s=sections[profile];
   s.forEach(([y,r],j)=>{
    for(const [a,b] of [[-k,1],[k,1],[1,k],[1,-k],[k,-1],[-k,-1],[-1,-k],[-1,k]])v.push(a*r*.5,y,b*r*.5);
    if(j)for(let i=0;i<8;i++){
     const a=8*(j-1)+i,b=8*(j-1)+(i+1)%8;ix.push(a,b,a+8,a+8,b,b+8);
    }
   });
   const last=(s.length-1)*8;
   for(let i=1;i<7;i++)ix.push(0,i+1,i,last,last+i,last+i+1);
   const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(v,3));b.setIndex(ix);
   const out=b.toNonIndexed();out.computeVertexNormals();return out;
  });
  return mesh(p,g,c,x,y,z,w,h,d);
 }
 function disk(p,c,x,y,z,r,h=.025,n=40,lit=true){return cyl(p,c,x,y,z,r,h,1,n,lit)}
 function band(p,c,x,y,z,r,w=.045,start=0,len=2*PI,n=64){
  const g=geometry(['band',w/r,start,len,n].join(),()=>new T.RingGeometry(max(.001,1-w/r),1,n,1,start,len));
  const o=mesh(p,g,c,x,y,z,r,r,1,false);o.rotation.x=-PI/2;return o;
 }
 function textPlate(p,str,col,x,y,z,w,h,bg='',size=31){
  const m=paint(Math.round(42*w/h),42,(ctx,W,H)=>{
   if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
   ctx.font=size+'px Jersey, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle=col;ctx.fillText(str,W/2,22,W-5);
  });
  return panel(p,m,x,y,z,w,h);
 }
 function gem(p,c,x,y,z,h=.8,tilt=0){
  const g=group(p,x,y,z);g.rotation.z=tilt;
  cyl(g,c,0,h*.36,0,h*.171,h*.74,.91,5);
  cyl(g,c,0,h*.861,0,h*.156,h*.27,0,5);
  beam(g,mat(0xe9ffff,false),[0,h*.77,h*.15],[0,h*.92,h*.046],h*.024);
  return g;
 }
 function cluster(p,c,x,y,z,k=1){
  const g=group(p,x,y,z);g.scale.setScalar(k);
  gem(g,c,0,0,0,1.19,-.09);gem(g,c,.195,0,.129,.726,-.43);
  gem(g,c,-.19,0,.08,.56,.47);gem(g,c,-.14,-.01,-.225,.792,.19);return g;
 }
 function glint(p,x,y,z,k,gem=0xffb636,ice=0x9fffff){
  star(p,x,y,z,k,ice);
  const a=stone(p,gem,x,y,z+k*.28,k*.273,k*.303,k*.16);a.rotation.z=.53;
 }
 function lamp(p,x,y,z,s=1,snow=false){
  const h=group(p,x,y,z);h.scale.setScalar(s);
  cyl(h,0x382a43,0,.772,0,.126,1.55,.65,8);
  cyl(h,0x664854,0,.11,0,.204,.21,.9,8);
  cyl(h,0xa66034,0,1.545,0,.237,.146,1.16,6);
  cyl(h,0xffe6a0,0,1.884,0,.223,.56,1.115,6,false);
  for(let i=0;i<6;i++)box(h,0x432940,.239*sin(i*PI/3),1.87,.239*cos(i*PI/3),.028,.585,.028);
  cyl(h,0x59334c,0,2.214,0,.365,.19,.52,6);
  if(snow){
   ball(h,0xffedff,0,2.291,0,.351,.127,.368);
   for(const a of [-1,1]){
    facet(h,0xc52948,a*.155,1.279,.107,.278,.219,.149,'bevel').rotation.z=a*.29;
    box(h,0xbb1436,a*.099,1.108,.126,.086,.31,.069,a*.46);
   }
   ball(h,0xffad29,0,1.277,.174,.086);
  }else ball(h,0xffba57,0,2.362,0,.093);
  pool(h,0,1.855,.296,2.28,2.18,0xff9a41,.6,true,true);
  pool(h,0,.032,0,3.83,3.88,0xff9745,.29,true);return h;
 }
 function bottle(p,x,y,z,k,label=false){
  const g=group(p,x,y,z);g.scale.setScalar(k);
  cyl(g,0x50c8ff,0,.098,0,.136,.469,1,8);
  cyl(g,0xabf9ff,0,.392,0,.136,.122,.45,8);
  cyl(g,0x2545a6,0,.479,0,.077,.082,1,8);
  for(const yy of [-.08,.281])cyl(g,0x94f8ff,0,yy,0,.142,.03,1,8);
  cyl(g,label?0xfaeee2:0xdefff6,0,.092,0,.139,.177,1,8);
  box(g,label?0x133688:0x168ceb,0,.1,.132,.146,.069,.014);
  for(let i=0;i<3;i++)box(g,0xffffff,(i-1)*.036,.1,.141,.02,i===1?.061:.038,.009);
  return g;
 }
 function keyModel(parent,id){
  const g=group(parent),gold=0xffb734,pale=0xffeb9c,c=AmberGardiens[id].color;
  const set=group(g);
  if(id===5){
   // Une planète ceinte d'un anneau d'or. L'émail se prolonge sur le panneton.
   const opal=0x465fff,deep=0x241656,moon=mat(0xc9fdff,false);
   facet(set,deep,0,-.37,0,.213,1.128,.168,'bevel');
   for(let j=0;j<7;j++){
    const y=-.849+.137*j;
    cyl(set,opal,0,y,0,.103,.145,1,7)
   }
   for(const s of [-1,1])box(set,pale,s*.082,-.37,0,.025,1.014,.125);
   for(let i=0;i<3;i++){
    const y=-.791+.175*i,w=[.412,.228,.357][i];
    box(set,opal,w*.5,y,0,w,.121,.155);
    box(set,pale,w,y,0,.093,.092,.147,PI/4)
   }
   for(const y of [-.949,-.287,.025])cyl(set,y<-.4?opal:gold,0,y,0,.121,.064,1.127,9);
   facet(set,pale,0,-.14,0,.232,.232,.193,'bevel').rotation.z=PI/4;
   const orb=group(set,0,.412,0);
   B.ring(orb,opal,0,0,0,.41,.154);
   B.ring(orb,pale,0,0,0,.346,.062);
   stone(orb,opal,0,0,0,.298,.298,.268,1);
   const tilt=group(orb);
   tilt.rotation.z=.349;
   B.ring(tilt,gold,0,0,0,.626,.048).rotation.x=1.342;
   B.ring(tilt,moon,0,0,0,.549,.021).rotation.x=1.342;
   for(const s of [-1,1]){
    stone(tilt,s===1?opal:pale,s*.632,0,0,.086);
    star(orb,0,.039,s*.263,.171,0xfffadd)
   }
   for(let i=-1;i<=1;i++){
    const a=i*.821,k=i?.082:.118;
    const gem=facet(orb,i?moon:opal,.513*sin(a),.513*cos(a),0,k*1.35,k*2,.128,'gem');
    gem.rotation.z=PI-a
   }
   bake(set);AmberOpale(T,set);return g
  }
  B.ring(set,gold,0,.443,0,.315,.267);
  B.ring(set,pale,0,.443,.041,.32,.116);
  facet(set,c,0,.451,0,.402,.402,.173,'bevel').rotation.z=PI/4;
  star(set,0,.451,.1,.178);
  facet(set,gold,0,-.335,0,.157,1.12,.154,'cut');
  box(set,pale,-.044,-.358,.078,.033,1.02,.014);
  for(const y of [.109,-.032,-.86])cyl(set,y===-.032?c:gold,0,y,0,.144,.086,1,8);
  for(let i=0;i<2+id%2;i++)box(set,gold,.163,-.771+.178*i,0,i===1?.244:.391,.105,.15);
  for(let j=0;j<=id;j++){
   const a=(j-id/2)*.557;
   const o=facet(set,j===id/2?c:pale,.391*sin(a),.448+.391*cos(a),0,.122,.18,.112,'gem');
   o.rotation.z=PI-a;
  }
  for(const side of [-1,1])if(id>1)for(let i=0;i<id-1;i++)
   box(set,i%2?c:gold,side*(.401+i*.034),.298+i*.087,0,.277,.079,.117,side*.462);
  bake(set);return g;
 }
 // Mascotte en bois sur la digue de Victor et sur son trophée.
 function beaver(p,x,y,z,k=1,prize=false){
  const g=group(p,x,y,z),fur=prize?0xffac37:0x9a5031,light=prize?0xffe682:0xe49954,dark=prize?0xbb6327:0x562938;
  g.scale.setScalar(k);
  const tail=group(g,0,-.014,-.34);tail.rotation.x=-.59;
  facet(tail,dark,0,0,-.31,.419,.146,.748);
  for(let i=0;i<4;i++)box(tail,fur,0,.074,-.173-.114*i,.286,.018,.036);
  facet(g,fur,0,.139,-.043,.717,.732,.783);
  facet(g,light,0,.076,.238,.531,.512,.213);
  facet(g,fur,0,.524,.071,.907,.656,.693);
  for(const s of [-1,1]){
   ball(g,fur,s*.332,.799,.064,.142,.139,.11);
   ball(g,light,s*.332,.798,.145,.096,.088,.05);
   facet(g,0x21182b,s*.211,.59,.409,.081,.123,.039);
   box(g,0xfffcdd,s*.211-.009,.619,.429,.026,.024,.009);
   ball(g,light,s*.116,.433,.447,.177,.122,.129);
   box(g,0xfff5dc,s*.048,.317,.502,.087,.167,.063);
   facet(g,dark,s*.286,-.128,.134,.204,.149,.347);
   ball(g,dark,s*.287,.115,.311,.096,.12,.126);
  }
  facet(g,0x382033,0,.49,.539,.183,.098,.112);
  return g;
 }
 function day(parent,sky,ground,k,sun,intensity,pos){
  const hemi=new T.HemisphereLight(sky,ground,k),light=new T.DirectionalLight(sun,intensity);
  light.position.set(...pos);parent.add(hemi,light);
 }
 // Les arènes sont construites à la demande. Les ressources d’une arène
 // n’appartiennent pas au hall et sont libérées lors du retour au camp.
 function dispose(parent){
  const textures=new Set(),mats=new Set(),geoms=new Set();
  parent.traverse(o=>{
   if(o.isInstancedMesh)o.dispose();
   if(o.geometry)geoms.add(o.geometry);
   if(o.material)mats.add(o.material);
   if(o.material?.map)textures.add(o.material.map);
  });
  for(const list of [textures,mats,geoms])for(const asset of list)asset.dispose();
  parent.removeFromParent();parent.clear();
 }
 return {...B,pool,stone,facet,disk,band,textPlate,gem,cluster,glint,lamp,keyModel,bottle,beaver,day,dispose,rng};
}
