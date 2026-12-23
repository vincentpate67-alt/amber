'use strict';
// Durées en minutes. L’identifiant d’une graine reste stable dans la sauvegarde.
const Herbier=(()=>{
 // À durée normale, bénéfice net par carré et par heure croissant, de 30 à 60 pièces.
 const list=[
   ['ortie','Ortie',10,11,2,'Ses feuilles piquent. Avec des moufles, ça passe.',0x8dd556],
   ['sauge','Sauge',20,26,10,'Des épis mauves qui sentent le thé du chalet.',0xc6a0ff],
   ['trefle','Trèfle à cinq feuilles',35,55,30,'Une feuille de secours, au cas où.',0x78ed8e],
   ['orchidee','Orchidée freyesque',60,126,90,'Ses pétales roses prennent la couleur du soir.',0xff8dad],
   ['belladone','Belladone',90,282,240,'Des clochettes et des baies couleur minuit.',0xab86ed],
   ['mandragore','Mandragore',140,680,600,'Cette racine a de la voix. Tu es prévenue.',0xffb46a],
   ['perce','Perce-neige',200,1640,1440,'Un grelot de givre au bout de chaque tige.',0x87f1ff]
 ].map(([id,name,cost,price,min,hint,tint])=>({id,name,cost,price,min,hint,tint,ms:min*60000}));
 const byId=Object.fromEntries(list.map(x=>[x.id,x]));
 const duration=m=>m>=1440?'24 h':m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60:'');
 const remaining=(plant,time=Date.now())=>Math.max(0,plant.end-time);
 function progress(plant,time=Date.now()){
   return SnowMotion.clamp(1-remaining(plant,time)/byId[plant.id].ms,0,1);
 }
 function clock(ms){
   const t=Math.max(0,Math.ceil(ms/1000));
   return [Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(n=>String(n).padStart(2,'0')).join(':');
 }
 // Conserver le prix annoncé pour les anciennes cultures si le nouveau tarif est inférieur.
 const anciensPrix={ortie:15,sauge:32,trefle:60};
 // Le rang appartient au carré dès le semis. Aucune nouvelle loterie à
 // l’affichage, après arrosage, ou à la lecture d’une ancienne sauvegarde.
 const grades=[
   ['Commune',80,100,1,'#80e49d','#225c48','#e3ffbd',0x1af765],
   ['Rare',15,115,1.06,'#70caff','#205291','#e1faff',0x208fff],
   ['Épique',4,130,1.12,'#cf9aff','#663691','#ffdeff',0xab44ff],
   ['Légendaire',1,150,1.20,'#ffca50','#8b451e','#fff7ad',0xffb211]
 ].map(([name,chance,percent,size,color,dark,light,aura],rank)=>({
   name,chance,percent,size,color,dark,light,rank,aura,shine:parseInt(light.slice(1),16),
   label:'×'+String(percent/100).replace('.',',')
 }));
 function roll(n=Math.random()){
   const draw=Math.floor(n*100);
   let end=0;
   for(const g of grades)if(draw<(end+=g.chance))return g.rank;
   return 0
 }
 const rank=bed=>Number.isInteger(bed.rarity)&&grades[bed.rarity]?bed.rarity:0;
 const crops=Object.fromEntries(list.map(type=>[type.id,grades.map(grade=>{
   const price=Math.round(type.price*grade.percent/100);
   return {...type,price,grade}
 })]));
 function crop(bed){
   const type=crops[bed.id][rank(bed)],price=anciensPrix[bed.id];
   return bed.tarif!==2&&price>type.price?{...type,price}:type;
 }
 function fresh(){return {installed:false,beds:Array(9).fill(null)}}
 function read(input){
   const saved=fresh();if(!input)return saved;
   saved.installed=input.installed===true;
   for(let j=0;j<9;j++){
     const item=input.beds?.[j];
     if(item&&Object.hasOwn(byId,item.id)&&Number.isSafeInteger(item.end)&&item.end>0){
       saved.beds[j]={id:item.id,end:item.end,seen:item.seen===true,watered:item.watered===true,rarity:item.tarif===2?rank(item):0,tarif:item.tarif===2?2:1};
     }
   }
   return saved;
 }
 return {list,byId,grades,roll,crop,read,fresh,duration,clock,remaining,progress,appPrice:50};
})();

// Même géométrie pour les vignettes de la graineterie, les pots du salon et les cultures.
function AntoineArt(T){
 const {sin,cos,PI,hypot}=Math;
 const cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,0),round=new T.DodecahedronGeometry(1);
 const mats=new Map(),geos=new Map(),axis=new T.Vector3(0,1,0),tmp=new T.Vector3();
 const bake=(p)=>AmberAtelier.rigid(p,true);
 function g(parent,x=0,y=0,z=0,a=0){
   const o=new T.Group();if(parent)parent.add(o);o.position.set(x,y,z);o.rotation.y=a;return o;
 }
 function mat(color,bright=false){
   const key=color+(bright?0x1000000:0);
   if(!mats.has(key))mats.set(key,bright?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}));
   return mats.get(key);
 }
 function mesh(p,geometry,c,x,y,z,w=1,h=1,d=1){
   const a=new T.Mesh(geometry,typeof c==='number'?mat(c):c);
   p.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a;
 }
 const b=(p,c,x,y,z,w,h,d,az=0,ax=0,ay=0)=>{
   const m=mesh(p,cube,c,x,y,z,w,h,d);m.rotation.set(ax,ay,az,'YXZ');return m;
 };
 const dot=(p,c,x,y,z,r,h=r,d=r)=>mesh(p,round,c,x,y,z,r,h,d);
 const gem=(p,c,x,y,z,r,h=r,d=r)=>mesh(p,stone,c,x,y,z,r,h,d);
 const glow=c=>mat(c,true);
 function cyl(p,c,x,y,z,r,h,R=r,n=10){
   const k=n+':'+(R/r).toFixed(4);
   if(!geos.has(k))geos.set(k,new T.CylinderGeometry(1,R/r,1,n));
   return mesh(p,geos.get(k),c,x,y,z,r,h,r);
 }
 function line(p,c,x,y,z,X,Y,Z,r,R=r,n=6){
   tmp.set(X-x,Y-y,Z-z);
   const o=cyl(p,c,(x+X)/2,(y+Y)/2,(z+Z)/2,R,tmp.length(),r,n);
   o.quaternion.setFromUnitVectors(axis,tmp.normalize());return o;
 }
 function arc(p,c,x,y,z,r,t,angle=2*PI,n=12){
   const key='t'+[t/r,angle,n].join('/');
   if(!geos.has(key))geos.set(key,new T.TorusGeometry(1,t/r,5,n,angle));
   return mesh(p,geos.get(key),c,x,y,z,r,r,r);
 }
 function shadow(p,x,y,z,rx,rz,k=.24){
   const o=cyl(p,0x513440,x,y,z,rx,.004,rx,12);
   o.material=new T.MeshBasicMaterial({color:0x432644,transparent:true,opacity:k,depthWrite:false});o.scale.z=rz;
   return o;
 }
 function sign(p,txt,color,fg,x,y,z,w,h,sz=44){
   const a=document.createElement('canvas');a.height=64;a.width=Math.round(64*w/h);
   const ctx=a.getContext('2d'),texture=new T.CanvasTexture(a);
   texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.LinearFilter;
   function write(){
     ctx.fillStyle=color;ctx.fillRect(0,0,a.width,64);
     ctx.font=sz+'px Jersey, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillStyle=fg;ctx.fillText(txt,a.width/2,32,a.width-14);texture.needsUpdate=true;
   }
   write();document.fonts.ready.then(write);
   return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}),x,y,z);
 }
 function bladeGeometry(teeth){
   const geo=new T.BufferGeometry(),verts=[],idx=[];
   const profile=teeth?[0,.65,.41,.98,.69,.88,.55,.72,.36,.41,0]:[0,.65,1,.76,0];
   for(let i=0;i<profile.length;i++){
     const t=i/(profile.length-1),k=verts.length/3,h=.19*sin(t*PI);
     verts.push(-profile[i],h,t,0,h*1.63,t,profile[i],h,t);
     if(i)for(const j of [k-3,k-2]){
       idx.push(j,j+3,j+1,j+1,j+3,j+4,j+1,j+3,j,j+4,j+3,j+1);
     }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);
   const flat=geo.toNonIndexed();flat.computeVertexNormals();return flat;
 }
 const smooth=bladeGeometry(false),serrated=bladeGeometry(true);
 function leaf(p,c,x,y,z,a,pitch,len,width,teeth=false){
   const l=mesh(p,teeth?serrated:smooth,c,x,y,z,width,len*.43,len);
   l.rotation.set(-pitch,a,0,'YXZ');return l;
 }
 function sprig(p,x,y,z,r,colors=[0x287a59,0x559f42,0x93c953],count=9){
   for(let j=0;j<count;j++)leaf(p,colors[j%colors.length],x,y,z,2.4*j,.25+.96*j/count,r*(.83+.18*sin(j*4)),r*.24);
 }
 function petals(p,x,y,z,color,r=.18,n=6,eye=0xffce52){
   for(let i=0;i<n;i++){
     const a=i*PI*2/n;
     dot(p,color,x+r*.57*sin(a),y+r*.57*cos(a),z,r*.36,r*.58,r*.26).rotation.z=-a;
   }
   dot(p,eye,x,y,z+.23*r,r*.43,r*.43,r*.31);
 }
 function planter(p,x,y,z,r,clay=0xc56541,bloom=0){
   const o=g(p,x,y,z);o.scale.setScalar(r);
   cyl(o,clay,0,.51,0,.72,1.02,.51,9);
   cyl(o,0x783c39,0,.83,0,.746,.16,.71,9);
   cyl(o,clay,0,.97,0,.788,.209,.76,9);
   cyl(o,0x593338,0,1.08,0,.68,.02,.65,9);
   cyl(o,0xffd791,0,.7,0,.68,.08,.68,9);
   sprig(o,0,1.08,0,1.19);
   if(bloom)for(let i=-1;i<=1;i++){
     const h=i?1.84+i*.12:2.33;
     line(o,0x437938,0,1,0,i*.53,h,.16,.04);petals(o,i*.53,h,.18,bloom,.35);
   }
   return o;
 }
 function can(p,copper=false){
   // Le bec est orienté vers +Z. La poignée du dessus est le pivot du poignet.
   const o=g(p),aqua=copper?0xb54a34:0x218687,lime=copper?0xf78e49:0x56cabb,deep=copper?0x703643:0x18505d,gold=0xffbc46;
   cyl(o,aqua,0,-.335,0,.259,.412,.293,12);
   cyl(o,deep,0,-.538,0,.296,.043,.297,12);
   cyl(o,lime,0,-.136,0,.279,.055,.281,12);
   cyl(o,deep,0,-.107,0,.229,.016,.23);
   for(const s of [-1,1]){
     line(o,deep,s*.21,-.162,0,s*.138,.034,0,.032);
     petals(g(o,s*.279,-.337,0,PI*s/2),0,0,0,0xfff4ce,.093);
   }
   line(o,gold,-.15,.033,0,.15,.033,0,.041);
   arc(o,lime,0,-.309,-.29,.186,.038).rotation.y=PI/2;
   line(o,aqua,0,-.423,.18,0,-.084,.737,.098,.045);
   line(o,gold,0,-.1,.71,0,-.045,.814,.064,.136,9);
   line(o,deep,0,-.046,.813,0,-.034,.83,.116,.115,9);
   for(let i=0;i<7;i++){
     const a=i*PI*2/7;
     dot(o,0xffea9f,sin(a)*.078,-.033+.067*cos(a),.834-.042*cos(a),.013);
   }
   bake(o);return o;
 }
 const templates=new Map();
 function model(id){
   const herb=g(),bud=g(),fruit=g(),green=0x377b42,sun=0x95c644;
   const stem=(x,y,z,a,d,w=.025)=>line(herb,green,x,0,z,a,y,d,w,w*.69);
   const arms=(n,fn)=>{for(let j=0;j<n;j++){let a=j*2.399;fn(j,a,sin(a),cos(a))}};
   if(id==='ortie'||id==='sauge'){
     const nettle=id==='ortie';
     for(let i=-1;i<=1;i++){
       const h=i?.84:1.13;
       stem(i*.09,h,0,i*.32,.04,.034);
       for(let j=1;j<=4;j++)for(const s of [0,1]){
         const t=j*.19;
         leaf(herb,nettle?[0x338447,0x76bd35,0x54a737][(j+s)%3]:[0x428e76,0x76ab86][s],
           i*(.09+.23*t),h*t,t*.04,j*1.54+s*PI+i,.18+.18*t,.51-.048*j,.152-.012*j,nettle);
       }
       if(nettle){
         for(let j=0;j<5;j++)leaf(bud,sun,i*.32,h,.04,j*1.25,1.02,.279,.081,true);
         for(let j=0;j<6;j++)gem(fruit,0xf5eb91,i*.32+.085*sin(j*4),h+j*.034,.04+.081*cos(j*4),.048);
       }else{
         line(bud,0x6564a1,i*.32,h-.08,.04,i*.37,h+.4,.04,.03);
         for(let j=0;j<9;j++)dot(j<4?bud:fruit,[0xb580ec,0x805ac6,0xe6b5ff][j%3],i*(.32+j*.006)+.06*sin(j*2.4),h+.048*j,.08+.05*cos(j*2.4),.096-j*.004,.087,.07);
       }
     }
   }else if(id==='trefle'){
     for(let j=-1;j<=1;j++){
       const h=j?.47:1.07,x=j*.436;
       stem(0,h,0,x,.08);
       const o=g(j?herb:bud,x,h,.08);o.rotation.x=j?-1.07:-.53;o.scale.setScalar(j?.69:1.13);
       for(let k=0;k<5;k++){
         const pet=g(o);pet.rotation.z=2*PI*k/5;
         for(const s of [-1,1]){
           dot(pet,k%2?0x42c75f:0x239c54,.066*s,.245,0,.108,.188,.045).rotation.z=-s*.32;
           b(pet,0xbcf971,.047*s,.216,.041,.092,.032,.019,.39*s);
         }
       }
       dot(o,0xf3dc69,0,0,.05,.083);
     }
     petals(fruit,-.31,.64,.325,0xfffce7,.117);
   }else if(id==='orchidee'){
     sprig(herb,0,.025,0,.85,[0x235952,0x348b57,0x59aa71]);
     line(herb,green,0,0,0,-.135,.865,0,.047,.03);
     line(herb,green,-.135,.865,0,.288,1.52,0,.03,.021);
     for(const [x,y,r] of [[-.36,.855,.26],[.14,1.12,.31],[.337,1.468,.237]]){
       line(herb,green,y<1?-.13:.078,y-.151,0,x,y,.08,.026);
       gem(bud,0xb32676,x,y,.087,r*.528,r*.733,r*.43);
       const o=g(fruit,x,y,.11,x*.56);
       petals(o,0,0,0,0xfb87ba,r,5,0xffce54);
       for(const s of [-1,1])dot(o,0xffdae4,s*.63*r,.13*r,.02,.7*r,.53*r,.24*r).rotation.z=.33*s;
       gem(o,0xe13c7f,0,-r*.36,.107,r*.42,r*.5,r*.41);
       dot(o,0xffd342,0,.014,.16,.064);
     }
   }else if(id==='belladone'){
     arms(7,(j,a,x,z)=>{
       const h=.68+.41*sin(j*4.3)**2;
       stem(0,h,0,x*.351,z*.351,.037);
       for(let k=0;k<3;k++)leaf(herb,k%2?0x345863:0x458456,x*.13*k,h*(k+1)/4,z*.13*k,a+k*1.2,.43,.482,.149);
       const o=g(bud,x*.35,h,z*.35,a);
       line(o,green,0,0,0,0,.24,.165,.027);
       cyl(o,0x9855ba,0,.102,.164,.073,.239,.168,7);
       cyl(o,0xf7a7ea,0,-.02,.164,.167,.037,.175,7);
       dot(fruit,0x3c214f,x*.471,h-.189,z*.471,.141);
       gem(fruit,0xb48de5,x*.471+.045,h-.142,z*.471+.108,.042);
     });
   }else if(id==='mandragore'){
     for(const s of [-1,1]){
       dot(herb,0xd78f4c,.13*s,.18,0,.159,.265,.162);
       line(bud,0xc57a46,.207*s,.371,0,.446*s,.25,.109,.116,.055);
       line(bud,0xf2bc73,.437*s,.25,.102,.535*s,.377,.206,.068,.017);
     }
     dot(herb,0xe6a764,0,.472,0,.402,.411,.321);
     dot(herb,0xd38b49,0,.695,0,.265,.226,.237);
     for(const s of [-1,1]){
       dot(bud,0x372034,.137*s,.51,.28,.045,.066,.029);
       dot(bud,0xfff8d4,.137*s-.014,.537,.304,.014);
       b(bud,0xd26958,.213*s,.44,.255,.077,.029,.03);
     }
     dot(bud,0x582e38,0,.398,.304,.058,.044,.031);
     sprig(herb,0,.75,0,.809,[0x477332,0x88af2e,0x5b8f3c]);
     petals(fruit,.059,1.253,.203,0xffb614,.173,6,0x743c35);
   }else{
     arms(15,(j,a,x,z)=>leaf(herb,j%2?0x458591:0x69bfab,.11*x,.022,.11*z,a,.55+j*.057,.95,.077));
     for(let i=-1;i<=1;i++){
       const h=i?1.12+i*.122:1.584,x=i*.38;
       stem(0,h,0,x,0,.036);
       line(herb,0x36907b,x,h-.024,0,x+.113,h+.112,.14,.029);
       line(herb,0x36907b,x+.113,h+.112,.14,x+.16,h+.045,.274,.029);
       gem(bud,0xa4e39d,x+.162,h+.034,.276,.109,.112,.105);
       arms(5,(k,a,u,v)=>{
         const m=dot(fruit,k%2?0xc1ebff:0xfffefa,x+.162+u*.098,h-.155,.276+v*.098,.105,.246,.094);
         m.rotation.set(-v*.34,0,u*.34);
       });
       gem(fruit,glow(0x82faff),x+.162,h-.311,.276,.076,.119,.076);
     }
   }
   return [bake(herb),bake(bud),bake(fruit)];
 }
 function plant(p,id){
   if(!templates.has(id))templates.set(id,model(id));
   const root=g(p),pieces=templates.get(id).map(base=>{const part=base.clone();root.add(part);return part});
   return {root,pieces};
 }
 return {b,g,dot,gem,mesh,cyl,line,arc,sign,mat,glow,bake,shadow,sprig,planter,petals,leaf,plant,can};
}
