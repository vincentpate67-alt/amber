'use strict';
// A single printed sheet and an instanced set of bows for the whole plaza.
function AmberParcels(T,scene){
 const {sin,cos,PI}=Math,parcels=[];
 const colors=[0xda2541,0x8e51ad,0x0d9e86,0xdf405a,0x2a88c8,0xb72d56,0x149a97,0xffbd3f];
 const notes=[523,587,659,784,880,1046,1174,1318];
 const ink=['#ff9585','#d7a4ec','#7ee9ac','#ffb27b','#9aebff','#ff9974','#fff4d2','#fff9bd'];
 const paper=AmberHiver.sheet(T,256,128,(rect,g)=>{
   const motifs=[
     ['..#..','#.#.#','.###.','##.##','.###.','#.#.#','..#..'],
     ['..#..','.###.','..#..','.###.','#####','..#..'],
     ['..#..','.###.','##.##','.###.','..#..'],
     ['.#.#.','#####','#####','.###.','..#..']
   ];
   for(let id=0;id<8;id++){
     const x=id%4*64,y=(id>>2)*64;
     rect(x,y,64,64,'#'+colors[id].toString(16).padStart(6,'0'));
     g.globalAlpha=.73;
     const motif=motifs[id%4];
     for(let j=0;j<3;j++)for(let i=0;i<4;i++){
       const u=x+i*15+7,v=y+11+j*19;
       if((i+j)%2)rect(u,v,2,2,ink[id]);
       else motif.forEach((row,k)=>{for(let a=0;a<5;a++)if(row[a]==='#')rect(u-2+a,v-3+k,1,1,ink[id])});
     }
     g.globalAlpha=1;
   }
 });
 const base=new T.BoxGeometry(),pos=[],uv=[],ix=[],norm=[];
 function add(collider,y,size,paint,ribbon){
   const {x,z,yaw,c,s}=collider,id=Math.max(0,colors.indexOf(paint)),off=pos.length/3;
   const {position,normal,uv:coord}=base.attributes;
   for(let j=0;j<position.count;j++){
     const a=position.getX(j),b=position.getZ(j);
     pos.push(x+(c*a+s*b)*size,y+(.48+.95*position.getY(j))*size,z+(c*b-s*a)*size);
     norm.push(c*normal.getX(j)+s*normal.getZ(j),normal.getY(j),c*normal.getZ(j)-s*normal.getX(j));
     uv.push((id%4*64+2+60*coord.getX(j))/256,1-((id>>2)*64+2+60*(1-coord.getY(j)))/128);
   }
   for(const i of base.index.array)ix.push(off+i);
   collider.parcel=parcels.length;
   parcels.push({x,z,y:y+1.013*size,size,yaw,id,ribbon,start:-10,standing:false,weight:0});
 }
 let bows;
 const dummy=new T.Object3D(),color=new T.Color(),live=new Set();
 function write(i,age){
   const p=parcels[i],wave=age<.8?sin(24*age)*Math.exp(-5.3*age):0;
   const h=p.size;
   dummy.position.set(p.x,p.y,p.z);
   dummy.rotation.set(0,p.yaw+.1*wave,.19*wave,'YXZ');
   dummy.scale.set(h*(1-.18*wave),h*(1+.58*wave)*(1-.85*p.weight),h);
   dummy.updateMatrix();bows.setMatrixAt(i,dummy.matrix);
 }
 function build(){
   const geo=new T.BufferGeometry();
   for(const [key,a,n] of [['position',pos,3],['uv',uv,2],['normal',norm,3]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n));
   geo.setIndex(ix);
   const bodies=new T.Mesh(geo,new T.MeshLambertMaterial({map:paper,flatShading:true}));
   bodies.castShadow=bodies.receiveShadow=true;scene.add(bodies);
   // Flat satin loops with two visible edges, tied to the same centre.
   const band=new T.Group();
   const matte=new T.MeshLambertMaterial({color:0xffffff,flatShading:true});
   const path=new T.Shape();
   path.moveTo(0,.034);path.lineTo(.125,.18);path.lineTo(.247,.246);path.lineTo(.326,.221);
   path.lineTo(.364,.143);path.lineTo(.326,.074);path.lineTo(.192,.027);path.lineTo(0,.016);path.closePath();
   const inner=new T.Path();
   inner.moveTo(.062,.052);inner.lineTo(.186,.064);inner.lineTo(.297,.102);inner.lineTo(.32,.147);
   inner.lineTo(.298,.185);inner.lineTo(.25,.201);inner.lineTo(.155,.153);inner.closePath();
   path.holes.push(inner);
   const shape=new T.ExtrudeGeometry(path,{depth:.127,bevelEnabled:false,steps:1});
   shape.translate(0,0,-.0635);
   for(const side of [-1,1]){
     const loop=new T.Mesh(shape,matte);loop.rotation.y=side===1?.136:PI+.136;band.add(loop);
     const tail=new T.Mesh(base,matte);tail.scale.set(.111,.022,.303);tail.position.set(side*.111,.019,side*.116);
     tail.rotation.y=.677;band.add(tail);
   }
   const knot=new T.Mesh(new T.IcosahedronGeometry(1,0),matte);
   knot.scale.set(.112,.097,.117);knot.position.y=.077;band.add(knot);
   AmberAtelier.rigid(band);
   bows=new T.InstancedMesh(band.children[0].geometry,matte,parcels.length);
   bows.instanceMatrix.setUsage(T.DynamicDrawUsage);bows.receiveShadow=true;
   parcels.forEach((p,i)=>{write(i,1);bows.setColorAt(i,color.set(p.ribbon))});
   scene.add(bows);
 }
 let previous=-1;
 const pulse={value:-20};
 function tick(time,player){
   const current=player.grounded?(player.object?.parcel??-1):-1;
   if(previous!==current){
     if(previous>=0){parcels[previous].standing=false;live.add(previous)}
     if(current>=0){parcels[current].standing=true;live.add(current)}
     previous=current;
   }
   if(!live.size)return;
   for(const i of live){
     const p=parcels[i],age=time-p.start;
     p.weight=SnowMotion.damp(p.weight,p.standing?1:0,26,Math.min(.1,Math.max(0,time-(p.last??time))));
     p.last=time;
     write(i,age);
     if(age>.82&&Math.abs(Number(p.standing)-p.weight)<.002)live.delete(i);
   }
   bows.instanceMatrix.needsUpdate=true;
 }
 function ring(obj,time,fx,audio){
   const i=obj?.parcel,p=parcels[i];
   if(!p||time-p.start<.24)return;
   p.start=time;pulse.value=time;live.add(i);
   audio.fx('giftBell',notes[p.id]);
   for(let j=0;j<10;j++){
     const a=j*PI*.2+time,d=.22*p.size;
     fx.bit(p.x+sin(a)*d,p.y+.03,p.z+cos(a)*d,sin(a)*1.13,1.43+j%3*.51,cos(a)*1.13,
       .039+(j%3)*.016,.45+.024*j,j%3===0?0xffefac:j%3===1?p.ribbon:colors[p.id],4.6,1.78,a,true);
   }
 }
 return {add,build,tick,ring,pulse};
}