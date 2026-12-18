'use strict';
// L'identifiant reste stable si le nom ou le prix change. Les tenues de départ sont gratuites.
const AmberCatalogue=(()=>{
 const lists={
 V:[['Nature',0],['Pansement',10],['Tétine',15],['Moustache',20],['Intello',25],['Incognito',30],['Premier rhume',35],['Pirate',40],
 ['Joues de fraise',45],null,['Gros pif',60],['Daron',65],['Discrétion absolue',70],['Clown',75],['Monocle',80],
 ['Aviateur',90],['Dents du bonheur',100],['Business',110],['Ski',125],['Mamie',140],['Père Noël',150],['Ninja',175],
 ['Mouche',190],['Pixel Boss',200],['Oni',225],['Somnambule',250],['Cyberbébé',275],['Mâchoire d’acier',300],['Astronaute',350],
 ['Erreur 404',400],['Dragon',450],['Regard laser',500],['Ange',600],['Fantôme',700],['Trou noir',850],['Midas',1000]],
 P:[['Baskets rouges',0],['Au naturel',10],['Dodo',15],['Dimanche',20],null,null,['Plage',35],['Jardinage',40],
 ['Classique',45],['Blackout',50],['Glacier',60],['Bubblegum',65],['Citron',70],['Flaque',75],['Lapin',80],
 ['Coin-coin',90],['Montagnard',100],['Premier de la classe',120],['Clown',135],['Plongeur',150],['Lutin',175],['Fermier',190],
 ['Patinage',200],['Requin',225],['Grenouille',250],['Ressorts',275],['Roller',300],['LED 2008',325],['Cristal',375],
 ['Moonwalk',400],['Turbo',450],['Inferno',500],['Éclair',600],['Aurore boréale',700],['Antigravité',850],['Golden Baby',1000]],
 C:[['Vanille',0],['Fraise',10],['Myrtille',15],['Pistache',20],['Chocolat',25],['Nuit',30],['Marinière',35],['Grand-mère',40],
 ['Petit cœur',45],['Nuage',50],['Prisonnier',60],['Burrito',70],['Patate',75],['Banane',80],['Sushi',90],
 ['Cadeau',100],['Hot-dog',110],['Croissant',125],['Ourson',140],['Pingouin',150],['Petit requin',165],['Axolotl',180],
 ['Homme d’affaires',200],['Sapin de Noël',225],['Roi du bac à sable',250],['Bonhomme de neige',275],['Chevalier',300],['Aquarium',350],['Distributeur',375],
 ['Astronaute',400],['Ruche',450],['Boule à neige',500],['Sakura',600],['Supernova',700],['Esprit de Noël',850],['Petit lingot',1000]]
 };
 const byId={},categories={V:'Visage',P:'Chaussures',C:'Cocons'};
 // Keep retired IDs reserved. Only the compact display list drops those slots.
 for(const [cat,entries] of Object.entries(lists))lists[cat]=entries.map((entry,n)=>{
   if(!entry)return null;
   const [name,price]=entry;
   const id=cat+String(n).padStart(2,'0'),tier=[50,100,250,500,900,1000].findIndex(x=>price<=x);
   return byId[id]={id,n,name,cat,price,tier};
 }).filter(Boolean);
 const rackSize=7,pageCount=cat=>Math.ceil((lists[cat].length-1)/rackSize);
 return {lists,byId,categories,rackSize,pageCount,colors:['#fff6df','#93eea9','#86d3ff','#e1a3ff','#ffad71','#ffe26b'],
  tiers:['Commun','Peu commun','Rare','Épique','Légendaire','Mythique']};
})();
function AmberCouture(T){
 const {sin,cos,PI,max,min,abs}=Math,TAU=PI*2;
 const group=(parent,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);parent?.add(a);return a};
 const mats=new Map(),templates=new Map(),geos=new Map(),box=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,1),
   small=new T.IcosahedronGeometry(1,0),gem=new T.OctahedronGeometry(1);
 const gold=new T.MeshStandardMaterial({color:0xffc42c,emissive:0xcf6900,emissiveIntensity:.34,flatShading:true,metalness:.27,roughness:.24});
 function mat(color,glow=false){
   if(typeof color!=='number')return color;
   const id=color+(glow?0x1000000:0);
   if(!mats.has(id))mats.set(id,glow?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}));
   return mats.get(id);
 }
 const light=c=>mat(c,true),glass=(color,opacity)=>new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide});
 const ice=glass(0x9feaff,.43),clear=glass(0xc9f9ff,.16);
 function mesh(parent,g,c,x,y,z,w,h,d,r=0,pitch=0){
   const m=new T.Mesh(g,mat(c));parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(pitch,0,r);return m;
 }
 const brick=(p,c,...v)=>mesh(p,box,c,...v),ball=(p,c,...v)=>mesh(p,sphere,c,...v),
  bead=(p,c,x,y,z,r,h=r,d=r)=>mesh(p,small,c,x,y,z,r,h,d),diamond=(p,c,...v)=>mesh(p,gem,c,...v);
 function cylinder(p,c,x,y,z,r,h,ratio=1,n=12,d=r){
   const key='c'+ratio+'-'+n;
   if(!geos.has(key))geos.set(key,new T.CylinderGeometry(ratio,1,1,n));
   return mesh(p,geos.get(key),c,x,y,z,r,h,d);
 }
 function ring(p,c,x,y,z,r,thick=.018,flat=false,n=12){
   const key='t'+thick/r+'-'+n;
   if(!geos.has(key))geos.set(key,new T.TorusGeometry(1,thick/r,5,n));
   return mesh(p,geos.get(key),c,x,y,z,r,r,r,0,flat?PI/2:0);
 }
 function line(p,c,x,y,z,X,Y,Z,w=.025){
   const v=new T.Vector3(X-x,Y-y,Z-z);
   const m=brick(p,c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,v.length(),w);
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;
 }
 const star=(p,c,x,y,z,r)=>{const s=group(p,x,y,z);diamond(s,c,0,0,0,r*.32,r,.018);diamond(s,c,0,0,0,r*.8,r*.33,.019);return s};
 const anim=(o,name)=>{o.name=name;return o};
 // Static sets share geometry and submit one instanced draw per shape/material family.
 const white=mat(0xffffff),plain=light(0xffffff);
 function batch(root){
   root.updateWorldMatrix(true,true);
   const inv=new T.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),original=[];
   root.traverse(m=>{
     if(!m.isMesh||m.isInstancedMesh||m.material.map||m.material.transparent||m.name==='keep')return;
     const material=m.material===gold?gold:m.material.isMeshBasicMaterial?plain:white,key=m.geometry.id+'/'+material.id;
     if(!groups.has(key))groups.set(key,{material,geometry:m.geometry,parts:[]});
     groups.get(key).parts.push(m);original.push(m);
   });
   for(const {material,geometry,parts} of groups.values()){
     const out=new T.InstancedMesh(geometry,material,parts.length);
     parts.forEach((m,i)=>{
       out.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));
       if(material!==gold)out.setColorAt(i,m.material.color);
     });
     out.receiveShadow=true;root.add(out);
   }
   for(const m of original)m.removeFromParent();
   function prune(o){for(const c of [...o.children])if(c.isGroup){prune(c);if(!c.children.length)c.removeFromParent()}}
   prune(root);return root;
 }
 const black=0x251d31,cream=0xfff1cc,whiteF=0xfff8ea,red=0xe7274b,rose=0xff789a,skin=0xffb284,
  caramel=0xb86038,brown=0x5b3231,blue=0x428af6,mint=0x55dfb4,navy=0x233359,snow=0xd6f2ff,yellow=0xffc627,cyan=light(0x71ffff),pink=light(0xff73ce);
 const sides=[-1,1];
 // Closed polygonal sections. Every piece has a real underside and a matching rim.
 const profiles=new Map();
 function profile(parent,c,rows,n=12,style='round'){
   const key=style+n+JSON.stringify(rows);
   if(!profiles.has(key)){
     const pos=[],ix=[];
     for(let j=0;j<rows.length;j++){
       const [y,rx,rz,z=0]=rows[j];
       for(let i=0;i<n;i++){
         const a=(i+.5)*TAU/n,u=sin(a),v=cos(a);
         const foot=style==='shoe',p=foot?.656:style==='bar'?.36:1;
         pos.push(rx*Math.sign(u)*abs(u)**p*(foot?.923+.088*v:1),y,z+rz*Math.sign(v)*abs(v)**p);
         const l=j*n+i,r=j*n+(i+1)%n;
         if(j)ix.push(l-n,r-n,l,r-n,r,l);
         if(i>0&&i<n-1){if(!j)ix.push(0,i+1,i);if(j===rows.length-1)ix.push(j*n,l,r)}
       }
     }
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();profiles.set(key,geo);
   }
   return mesh(parent,profiles.get(key),c,0,0,0,1,1,1);
 }
 function stitch(g,c,points,w){
   for(let j=1;j<points.length;j++)line(g,c,...points[j-1],...points[j],w);
 }
 function flower(g,x,y,z,r,petals,core=yellow){
   const f=group(g,x,y,z);
   for(let j=0;j<5;j++){
     let a=j*TAU/5;
     ball(f,petals,.6*r*sin(a),.6*r*cos(a),0,r*.353,r*.483,r*.191,-a);
   }
   bead(f,core,0,0,r*.149,.27*r);return f;
 }
 // One continuous strip follows the front, temples and back of the head.
 function strap(g,c,w,tilt,offset=0){
   const pts=[],ix=[];
   for(let i=0;i<=32;i++){
     const a=i*TAU/32;
     for(const side of sides){
       const y=offset+tilt*sin(a)+side*w*.5;
       pts.push((.586-y*y*.59)*sin(a),y,(.512-y*y*.58)*cos(a));
     }
     const j=2*i;if(i)ix.push(j-2,j,j-1,j,j+1,j-1);
   }
   const shape=new T.BufferGeometry();
   shape.setAttribute('position',new T.Float32BufferAttribute(pts,3));shape.setIndex(ix);shape.computeVertexNormals();
   g.add(new T.Mesh(shape,mat(c)));
 }
 // Knit, binding, motif. The same palette follows both gloves and the phone grip.
 const swatches=[
   [cream,0xe4b18b,whiteF],[rose,0xc52955,0xffd5c9],[0x689bee,0x3461aa,snow],[0x80ce9a,0x258063,cream],[caramel,brown,cream],[0x29233c,0x705482,0xc0adfd],
   [navy,whiteF,red],[0xb32c48,navy,cream],[whiteF,rose,red],[snow,0x99b7ec,whiteF],[cream,black,black],
   [0xf7cd89,0xb6753a,0x9ca83b],[0xc69556,brown,cream],[yellow,0xc17919,cream],[0x253f3e,whiteF,0xf98062],
   [red,gold,cream],[0xe79046,0xca4a29,yellow],[0xde8b40,0x934020,0xffd682],[0xc3743e,0x7d3929,cream],[navy,whiteF,yellow],
   [0x5684ae,0x244160,whiteF],[0xffadc4,0xe84474,cream],[0x272639,whiteF,red],[0x136150,red,gold],[0xab1840,cream,gold],
   [whiteF,red,navy],[0x7a899d,navy,gold],[0x3e9bcb,navy,cyan],[red,gold,whiteF],[snow,0xea6434,navy],
   [yellow,0xb76920,black],[0x913931,gold,snow],[0xaa2956,0xff91b7,cream],[0x3a2565,0xa449cd,cyan],[0x4077b4,snow,cyan],[gold,0xc77312,light(0xfff0a3)]
 ];
 function sleeveKit(cuffs){
   let last=-1;
   const originals=new WeakMap();
   function color(cuff,i){
     if(!originals.has(cuff))originals.set(cuff,cuff.material);
     if(!cuff.userData.trim){
       const trim=group(cuff);
       ring(trim,cream,0,.098,0,.974,.093,true,10);
       bead(trim,cream,0,.421,.928,.15);
       cuff.userData.trim=true;trim.name='ribbing';
     }
     const trim=cuff.getObjectByName('ribbing');
     trim.visible=i>0;
     const [wool,edge,button]=swatches[i];
     cuff.material=i?mat(wool):originals.get(cuff);
     trim.children[0].material=mat(edge);trim.children[1].material=mat(button);
   }
   return {
     add(cuff){cuffs.push(cuff);if(last>=0)color(cuff,last)},
     change(i){if(i===last)return;last=i;for(const m of cuffs)color(m,i)}
   };
 }
 function visage(g,i){
   const b=(...v)=>brick(g,...v),a=(...v)=>ball(g,...v),dot=(...v)=>bead(g,...v);
   const nose=(c,l=.14)=>a(c,0,-.116,.507,.103,.106,l);
   const band=(c,h=.068,y=.02)=>{for(const s of sides){
     b(c,.53*s,y,.122,.033,h,.467);line(g,c,.526*s,y,.338,.456*s,y,.4,.039);
   }};
   function moustache(color){
     for(const s of sides){
       const m=a(color,s*.119,-.19,.46,.149,.063,.071);m.rotation.z=-s*.32;
       dot(color,.236*s,-.186,.438,.046);
     }
   }
   function specs(c,fill,r=.176,rect=false){
     b(c,0,-.01,.538,.168,.044,.044);band(c);
     for(const s of sides){
       const lens=group(g,s*.23,-.025,.487);lens.rotation.y=s*.38;
       brick(lens,c,s*(r+.048),.035,-.028,.116,.048,.045);
       if(rect){
         for(const d of sides){brick(lens,c,0,d*r*.68,0,r*2,.031,.042);brick(lens,c,d*r,0,0,.03,r*1.5,.04)}
         if(fill)brick(lens,fill,0,0,0,r*2,r*1.35,.03);
       }else{
         ring(lens,c,0,0,0,r,.024);if(fill)ball(lens,fill,0,0,0,r,r,.035);
       }
       if(fill)brick(lens,light(0xfff8fd),-.058,.043,.039,.037,.087,.013,-.6);
     }
   }
   switch(i){
    case 1:b(0xe69767,0,-.12,.496,.248,.096,.037,.23);b(cream,0,-.12,.52,.081,.082,.018,.23);for(const s of sides)dot(brown,s*.091,-.12+s*.022,.517,.01);break;
    case 2:a(rose,0,-.255,.439,.157,.111,.077);dot(yellow,0,-.255,.512,.077);anim(ring(g,0xff5478,0,-.345,.531,.079,.023),'pacifier');break;
    case 3:moustache(brown);break;
    case 4:specs(black);break;
    case 5:specs(black,navy,.184,true);break;
    case 6:nose(0xf05655,.104);anim(dot(cyan,.041,-.213,.572,.038,.071,.036),'drop');break;
    case 7:break;
    case 8:for(const s of sides){const m=group(g,s*.365,-.16,.362);m.rotation.y=s*.68;brick(m,rose,0,0,0,.216,.072,.026);brick(m,0xff6081,0,0,.004,.143,.126,.024);for(let n=-1;n<=1;n++)brick(m,0xffcbba,n*.043,0,.022,.021,.062,.01,-.36)}break;
    case 10:anim(cylinder(g,skin,0,-.115,.86,.104,.83,.62,8),'snout').rotation.x=PI/2;dot(0xf58e6b,0,-.12,1.27,.086);break;
    case 11:for(let n=0;n<27;n++){const t=n*.757,j=.26+.119*(n%4)/3;dot(0x674139,.744*sin(t)*(.51-.56*(j-.26)),-j,(.454-.69*(j-.26))*Math.sqrt(1-(.744*sin(t))**2),.019)}
     for(const s of sides)b(0x985a57,s*.242,-.137,.45,.144,.034,.025,-s*.2);break;
    case 12:specs(black,null,.15);nose(0xec8856,.21);moustache(black);break;
    case 13:a(red,0,-.126,.54,.145,.145,.145);dot(whiteF,-.05,-.067,.65,.031);break;
    case 14:ring(g,gold,.23,-.027,.49,.178,.026);for(let n=0;n<8;n++)dot(gold,.409+.041*sin(n*.78),-.064-n*.066,.43,.024);break;
    case 15:band(caramel,.108);specs(brown,0x5697b7,.208);for(const s of sides)ring(g,gold,.23*s,-.025,.51,.168,.012);break;
    case 16:for(const s of sides)b(whiteF,s*.059,-.276,.436,.103,.15,.062,s*.07);break;
    case 17:specs(0x3f3345,null,.163,true);for(const s of sides)b(black,s*.23,.126,.48,.244,.045,.04,s*.28);break;
    case 18:case 26:{
     const sci=i===26;band(sci?black:navy,.155);
     a(sci?black:cream,0,0,.39,.555,.203,.203);a(sci?navy:0x7355dc,0,0,.426,.521,.169,.189);
     for(let j=-5;j<=5;j++)anim(b(sci?cyan:light(j<0?0xfd94d1:0x9dfafa),j*.081,.035,.624-.39*(j*.081)**2,.062,sci?.054:.109,.014,sci?0:-.4),'scan');break}
    case 19:specs(0xb7606c,null,.133);for(const s of sides)for(let k=0;k<8;k++)dot(cream,s*(.42+.099*sin(k*.5)),.025-k*.069,.338,.031);break;
    case 20:for(let j=-4;j<=4;j++){const v=abs(j)/4;a(whiteF,j*.106,-.47+.234*v,.388-.18*v*v,.153,.279-.103*v,.14)}
     moustache(cream);break;
    case 21:a(navy,0,-.253,.138,.537,.247,.371);b(black,0,-.207,.504,.321,.043,.015);for(let j=0;j<3;j++)b(0x7183ab,j*.054-.054,-.273,.512,.019,.073,.018,-.34);break;
    case 22:for(const s of sides){dot(0x7f264a,s*.26,.018,.453,.245,.245,.176);for(let k=0;k<6;k++)dot(0xd84467,s*.26+.123*sin(k*PI/3),.018+.12*cos(k*PI/3),.574,.057);dot(whiteF,s*.26-.039,.062,.626,.04)}break;
    case 23:band(black);for(let j=-8;j<=8;j++){const h=abs(j)===8||j===0?1:abs(j)===7||abs(j)===1?2:3;b(black,j*.057,.067-h*.029,.538-.375*(j*.057)**2,.062,h*.06,.047);if([2,4,5].includes(abs(j)))b(whiteF,.057*j,.028-.057*(abs(j)%2),.569-.38*(j*.057)**2,.054,.052,.015)}break;
    case 24:a(0x941b32,0,-.254,.26,.471,.222,.253);b(black,0,-.277,.52,.401,.118,.032);nose(red,.097);
     for(const s of sides){cylinder(g,cream,s*.174,-.218,.55,.055,.236,0,6).rotation.z=-s*.24;b(red,s*.289,-.197,.427,.204,.106,.102,s*.36);diamond(g,gold,s*.341,-.145,.446,.044,.085,.034)}break;
    case 25:a(navy,0,.291,.374,.47,.149,.108);band(blue,.072,.265);for(const s of sides)star(g,yellow,.225*s,.295,.466,.079);break;
    case 27:a(0xb3b4c6,0,-.319,.277,.399,.178,.18);b(black,0,-.252,.47,.433,.147,.05);for(let j=-3;j<=3;j++)b(j%2?gold:cream,j*.054,-.255,.503,.048,.111,.035);star(g,light(0xfff9c9),.139,-.223,.538,.055);break;
    case 28:a(clear,0,0,0,.701,.676,.698);ring(g,whiteF,0,0,.231,.63,.039);ring(g,navy,0,-.439,0,.516,.064,true);
     for(const s of sides){dot(cream,.614*s,0,0,.127,.21,.21);b(red,.709*s,0,0,.078,.157,.111)}b(light(0xc3eeff),-.281,.29,.573,.035,.234,.028,-.67);break;
    case 29:for(let j=0;j<14;j++){let y=sin(j*3.4)*.31;anim(b([cyan,pink,navy][j%3],.3*sin(j*6),y,.539-.32*y*y,.13+.14*abs(cos(j)),.036,.022),'glitch')}break;
    case 30:for(const s of sides){cylinder(g,0x954033,s*.349,.407,.012,.162,.384,.48,7).rotation.z=-s*.4;cylinder(g,gold,s*.451,.661,-.022,.085,.224,0,7).rotation.z=-s*.24;dot(0x457850,s*.064,-.139,.495,.061);for(let j=0;j<3;j++)anim(dot(clear,s*.066,-.15,.577+j*.088,.044),'puff')}break;
    case 31:for(const s of sides){a(light(0xff0030),s*.23,-.03,.473,.167,.065,.044);b(light(0xffccd1),s*.23,-.03,.521,.172,.028,.021);anim(b(light(0xff1748),s*.382,-.03,.184,.023,.027,.79),'laser').rotation.y=-s*.39}break;
    case 32:anim(ring(g,light(0xffeb68),0,.682,0,.378,.037,true),'halo');for(const s of sides)for(let n=0;n<3;n++)a(whiteF,s*(.57+n*.057),.084+n*.093,.006,.178,.069,.11).rotation.z=s*.48;break;
    case 33:a(0x17142a,0,0,.089,.581,.517,.474);for(const s of sides)a(cyan,s*.232,-.014,.54,.071,.136,.038);break;
    case 34:specs(0x6246bb,black,.211);for(const s of sides){let v=anim(group(g,.23*s,0,.54),'spin');for(let j=0;j<12;j++)bead(v,j%3?pink:cyan,.136*sin(j*2.39),.104*cos(j*2.39),0,.012+j*.0009);ring(v,0x8468dc,0,0,0,.078,.013)}break;
    case 35:specs(gold,0x6a393a,.192,true);for(const s of sides){diamond(g,cyan,s*.466,0,.397,.077,.09,.062);star(g,light(0xfffbda),s*.343,.064,.529,.081)}break;
   }
   // Pixel motifs on the front and shaped fixings visible from behind.
   const trim=(x,y,z,c)=>{dot(c,x,y,z,.021);dot(whiteF,x-.006,y+.009,z+.014,.008)};
   const bridge=(c,span,z)=>{
     for(const s of sides)stitch(g,c,[[span*s,.02,z],[s*.512,.033,.316],[s*.559,.018,.109],[s*.545,-.042,-.067]],.037);
   };
   switch(i){
    case 1:for(const s of sides)for(let k=-1;k<=1;k++)b(0xb87552,s*.082-k*.004,-.121+.019*s+.021*k,.522,.012,.011,.007);break;
    case 2:ring(g,cream,0,-.256,.524,.071,.011);dot(whiteF,-.02,-.229,.587,.015);break;
    case 3:case 12:for(const s of sides){stitch(g,brown,[[s*.122,-.203,.483],[s*.231,-.217,.447],[s*.291,-.153,.409]],.032);if(i===12)b(black,s*.228,.154,.436,.222,.052,.045,.176*s)}break;
    case 4:case 5:case 15:case 17:case 19:case 34:case 35:{
      const rim=i===15?brown:i===19?0xb7606c:i===34?0x6246bb:i===35?gold:black;
      bridge(rim,i===19?.354:.409,.424);
      for(const s of sides)trim(s*.454,.027,.421,i===35?cyan:i===19?cream:gold);
      if(i===15){strap(g,caramel,.086,.049,.186);for(const s of sides)ring(g,0xad8257,.23*s,-.026,.498,.215,.013)}
      if(i===19)for(const d of sides)for(let n=0;n<11;n++){let a=n*PI/10;dot(n%2?gold:cream,d*(.405+.187*sin(a)),-.503+.42*n/10,.33-.044*n,.021)}
      if(i===34)for(let s of sides)star(g,cyan,.206*s,.093,.554,.044);
      break}
    case 6:for(const s of sides){b(0xe0706a,s*.281,-.149,.418,.083,.024,.025);dot(cream,s*.062,-.104,.591,.012)}break;
    case 7:{
      strap(g,black,.069,.168,.044);
      const patch=group(g,-.225,-.033,.471);patch.rotation.y=-.404;
      ball(patch,black,0,0,.009,.196,.168,.074);
      ball(patch,0x423045,0,.015,.03,.175,.137,.062);
      for(let j=0;j<9;j++){const v=j*PI/8;bead(patch,0xc28349,.156*cos(v),-.124*sin(v),.059,.011)}
      star(patch,gold,0,-.003,.094,.069);
      for(let s of sides)trim(-.229+s*.141,.051,.539+s*.058,gold);
      b(0xa36735,0,.049,-.508,.138,.101,.027);b(black,0,.047,-.525,.08,.05,.009);break}
    case 8:for(let s of sides){dot(whiteF,.367*s,-.108,.397,.017);dot(0xe45171,.305*s,-.214,.387,.019)}break;
    case 10:for(let s of sides)dot(0xc5684b,s*.041,-.154,1.313,.023);dot(0xffffb1,-.027,-.078,1.329,.019);break;
    case 11:for(let s of sides)for(let k=0;k<8;k++){let u=k/8;dot(brown,s*(.291+.199*u),-.329+.165*u,.31-.113*u,.016)}break;
    case 13:strap(g,0xf5c1a8,.022,0,-.087);for(let s of sides)star(g,s===1?blue:yellow,s*.294,-.16,.403,.055);break;
    case 14:dot(gold,.401,-.056,.501,.049);star(g,whiteF,.288,.105,.52,.037);ring(g,gold,.393,-.571,.422,.044,.011);break;
    case 16:b(0xe27b76,0,-.198,.448,.25,.056,.055);for(let s of sides)b(0xe0cdae,.059*s,-.334,.472,.074,.019,.009);break;
    case 18:case 26:{
      const strapColor=i===18?navy:0x4f3279;
      for(let s of sides){
        const pad=group(g,.55*s,.014,.141);pad.rotation.y=s*PI/2;
        brick(pad,strapColor,0,0,0,.244,.191,.076);brick(pad,i===18?cream:cyan,0,0,.045,.14,.069,.028);
        stitch(g,strapColor,[[s*.47,0,.419],[s*.553,0,.175],[s*.553,0,-.104],[s*.392,0,-.371],[0,0,-.514]],.126);
      }
      break}
    case 20:for(let s of sides){for(let j=0;j<4;j++)dot(cream,s*(.041+j*.102),-.429+.042*j,.514-.014*j*j,.069,.092,.057);dot(cream,.475*s,-.146,.212,.112,.156,.085)}break;
    case 21:for(let d of sides)stitch(g,0x454577,[[d*.068,-.362,.483],[d*.328,-.259,.406],[d*.49,-.103,.252]],.021);
      for(let s of sides)a(navy,s*.116,-.249,-.471,.165,.062,.059,s*.49);break;
    case 22:for(const s of sides){stitch(g,black,[[s*.124,.149,.46],[s*.2,.494,.339],[s*.311,.62,.261]],.033);dot(0xeb5676,.315*s,.635,.252,.051)}break;
    case 23:bridge(black,.424,.456);for(let s of sides)b(0x612342,.524*s,0,.246,.052,.088,.128);break;
    case 24:for(let s of sides)stitch(g,gold,[[s*.044,-.19,.535],[s*.233,-.207,.504],[s*.361,-.117,.391]],.025);break;
    case 25:strap(g,0x655f9c,.078,-.035,.251);for(let k=0;k<7;k++)dot(cream,.281*sin(k*2),.269+.084*cos(k*2),.478,.012);break;
    case 27:for(let d of sides){dot(0x7183a5,.322*d,-.264,.384,.048);line(g,0xb4dae6,.321*d,-.264,.384,.188*d,-.273,.501,.034)}break;
    case 28:for(let s of sides){ring(g,0x6f96b7,.696*s,0,0,.114,.021).rotation.y=PI/2;dot(cyan,s*.704,.074,.034,.023)}star(g,cream,.273,.388,.514,.074);break;
    case 29:for(let k=0;k<8;k++)anim(b(k%2?pink:cyan,.369*cos(k),-.254+.065*k,-.423+.09*sin(k),.127,.038,.019),'glitch');break;
    case 30:for(const s of sides){ring(g,0xdb8a36,.386*s,.539,.006,.105,.019,true).rotation.z+=-.4*s;for(let j=0;j<3;j++)diamond(g,0x579362,s*(.285+.05*j),-.117+.05*j,.426-.033*j,.036,.049,.019)}break;
    case 31:for(let s of sides){b(0x812552,s*.212,.088,.484,.227,.037,.021,s*.216);star(g,light(0xffe6dd),.342*s,-.031,.536,.063)}break;
    case 32:for(let k=0;k<6;k++)anim(star(g,light(cream),.392*sin(k*PI/3),.704,.375*cos(k*PI/3),.049),'tiny');break;
    case 33:for(let s of sides){star(g,whiteF,.249*s,.031,.57,.047);for(let k=0;k<3;k++)anim(dot(0xa687ff,.359*s,-.116-k*.05,.388,.019),'tiny')}break;
   }
 }
 function shoes(g,i,s){
   const b=(...v)=>brick(g,...v),a=(...v)=>ball(g,...v),dot=(...v)=>bead(g,...v);
   function socks(c,ankle=c){
     a(c,0,.099,.022,.14,.094,.211);cylinder(g,c,0,.198,-.054,.116,.22,.93,9);
     cylinder(g,ankle,0,.28,-.054,.122,.053,1,9);
   }
   function eyes(c=whiteF){
     for(const k of sides){dot(c,k*.081,.234,.146,.056);dot(black,k*.081,.24,.191,.026)}
   }
   function sole(col=whiteF,y=.043,w=.304,d=.458){
     return profile(g,col,[[y-.04,w*.428,d*.442,.023],[y-.028,w*.48,d*.493,.02],
       [y+.017,w*.502,d*.5,.02],[y+.04,w*.482,d*.472,.018]],14,'shoe');
   }
   function trainer(col,trim,base=whiteF,y=0){
     sole(base,y+.043);
     profile(g,col,[[y+.068,.147,.219,.02],[y+.133,.151,.22,.02],
       [y+.179,.145,.191,.001],[y+.228,.137,.151,-.038],[y+.28,.134,.119,-.07]],14,'shoe');
     profile(g,trim,[[y+.26,.138,.119,-.071],[y+.308,.14,.12,-.071],[y+.32,.118,.098,-.071]],12,'shoe');
     a(navy,0,y+.308,-.075,.111,.022,.092);
     b(col,0,y+.246,.069,.154,.181,.036,0,-.644);
     const lace=i===9?0x605569:i===10?navy:i===11?0xffe6f4:i===12?black:i===31?red:cream;
     for(let j=0;j<3;j++){
       for(const d of sides){
         const X=.082*d,Y=y+.205+j*.039,Z=.142-.039*j;
         dot(i===35?gold:trim,X,Y,Z,.019);
         line(g,lace,X,Y,Z,-X,Y+.034,Z-.038,.013);
       }
     }
     b(trim,0,y+.259,-.197,.069,.123,.039);
     for(const k of sides){
       stitch(g,trim,[[k*.126,y+.138,.124],[k*.142,y+.126,.036],[k*.139,y+.157,-.059],[k*.113,y+.215,-.147]],.025);
       for(let j=0;j<3;j++)dot(i===35?gold:trim,k*.135,y+.098,-.039+j*.038,.009);
     }
     for(const d of [-1,0,1])dot(i===9?black:navy,.037*d,y+.164,.188,.009);
     if(i===10)for(const d of sides)star(g,cyan,d*.145,y+.171,-.061,.049).rotation.y=d*PI/2;
     if(i===11)for(let k of sides)ball(g,0xe6346a,k*.026,y+.321,.041,.028,.044,.024,-k*.63);
     if(i===12)for(const d of sides)for(let j=0;j<2;j++)line(g,black,d*.143,y+.117,j*.05,d*.132,y+.193,j*.05-.042,.023);
   }
   if(i===0){trainer(red,whiteF,cream);return}
   const colors=[red,whiteF,black,0x64c1ff,rose,yellow];
   if(i>=8&&i<=12){trainer(colors[i-7],i===9?0x453747:i===8?0xb7bed4:whiteF,i===9?black:whiteF);return}
   switch(i){
    case 1:a(skin,0,.099,-.021,.132,.099,.176);cylinder(g,skin,0,.155,-.06,.107,.151);for(let n=0;n<5;n++)dot(skin,s*(n*.049-.09),.068,.173-n*.012,.044-.004*n,.054-.004*n,.057-.005*n);break;
    case 2:socks(whiteF,snow);break;
    case 3:socks(s===1?rose:mint,s===1?yellow:blue);for(let j=0;j<2;j++)cylinder(g,cream,0,.225-.042*j,-.054,.118,.016);break;
    case 6:{
     a(skin,0,.123,.02,.133,.079,.204);
     sole(0xff7345,.03);
     const straps=anim(group(g,0,.199,.182),'flipflop');
     for(let d of sides)line(straps,yellow,0,0,0,.121*d,-.067,-.189,.037);
     break}
    case 7:case 21:{
     const garden=i===7,upper=garden?0x6ab845:0xd49753,lip=garden?0x437d37:0x904321;
     profile(g,lip,[[.003,.126,.205,.033],[.029,.161,.237,.027],[.059,.162,.237,.027]],16,'shoe');
     profile(g,upper,[[.056,.164,.239,.027],[.106,.158,.23,.031],[.154,.151,.176,.071],[.181,.119,.146,.084],[.198,.061,.092,.063]],16,'shoe');
     a(garden?0x1b4736:0x663827,0,.172,-.074,.12,.038,.108);
     ring(g,garden?0x8dd354:0xe9a962,0,.177,-.072,.106,.019,true).scale.x*=1.108;
     if(garden){
       for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
          const y=.199-.009*k*k-.011*j*j,z=.069+.056*j;
          a(0x285633,.063*k,y,z,.017,.007,.021).rotation.x=.268*j;
       }
       for(const m of sides){
         stitch(g,0x30794d,[[m*.146,.126,-.022],[m*.137,.176,-.125],[m*.097,.179,-.176],[0,.183,-.192]],.033);
         dot(cream,m*.151,.129,-.022,.025);
       }
       flower(g,.104*s,.156,.162,.039,0xfffcdd).rotation.y=s*.691;
     }else{
       for(let k=0;k<3;k++)for(let d of sides)stitch(g,k===1?cream:0x944e27,[[0,.208-k*.008,.051+.05*k],[d*.091,.194-.012*k,.066+.042*k],[d*.146,.136-.013*k,.083+.05*k]],.012);
       for(const d of sides)dot(gold,d*.147,.133,-.031,.02);
     }
     break}
    case 13:case 16:case 24:{
     let c=i===13?yellow:i===24?0x60ce61:0x9a563e;
     sole(i===13?red:i===24?0x287a5b:brown);a(c,0,.155,.037,.157,.117,.211);
     cylinder(g,c,0,.24,-.064,.138,.26,1.08,9);
     cylinder(g,i===16?cream:i===24?mint:red,0,.355,-.064,.156,i===16?.112:.051,1,10);
     if(i===24){eyes();b(black,0,.148,.247,.097,.019,.016)}
     if(i===16)for(let k=0;k<3;k++)b(cream,0,.183+k*.051,.089,.222,.021,.023,.18*(k%2?1:-1));break}
    case 14:case 15:case 23:{
     const c=i===14?whiteF:i===15?yellow:0x507caa;
     a(c,0,.123,.025,.166,.132,.237);a(c,0,.174,.139,.149,.112,.14);
     if(i===14){for(const k of sides){
       const ear=anim(group(g,k*.073,.24,.114),'ear');ear.rotation.z=-k*.23;
       ball(ear,cream,0,.083,0,.049,.119,.039);ball(ear,rose,0,.086,.026,.031,.091,.022);
       dot(black,k*.054,.196,.269,.017)
     }dot(rose,0,.149,.275,.025)}
     if(i===15){eyes(yellow);b(0xf47724,0,.15,.273,.167,.046,.078)}
     if(i===23){eyes();diamond(g,0x40668a,0,.262,-.004,.026,.15,.084);b(black,0,.136,.268,.208,.073,.026);
       const jaw=anim(group(g,0,.084,.226),'jaw');
       for(let j=-2;j<=2;j++)cylinder(jaw,whiteF,j*.041,0,.052,.025,.069,0,5)}
     break}
    case 17:sole(brown);a(black,0,.149,.035,.149,.105,.231);b(black,0,.214,-.089,.271,.102,.186);b(0x957577,0,.204,.189,.154,.012,.036);b(gold,0,.235,.093,.122,.024,.051);break;
    case 18:sole(blue,.041,.331,.567);a(red,0,.167,.178,.177,.142,.281);a(yellow,0,.156,.329,.179,.129,.153);b(blue,0,.234,-.07,.293,.156,.234);dot(cream,0,.291,.119,.069);break;
    case 19:a(navy,0,.124,-.031,.137,.126,.188);b(yellow,0,.109,.133,.273,.086,.225);
      for(let j=-1;j<=1;j++)b(j===0?0xffab21:yellow,.12*j,.066,.358,.122,.042,.394,.0,.033).rotation.y=j*.16;break;
    case 20:sole(brown);cylinder(g,0x118269,0,.184,-.065,.139,.211);cylinder(g,red,0,.271,-.065,.158,.076,1.06);
     a(0x118269,0,.149,.126,.141,.081,.19);diamond(g,0x118269,0,.191,.265,.097,.129,.081);dot(gold,0,.312,.264,.04);break;
    case 22:b(0xa6cbd9,0,.042,.023,.031,.086,.485);trainer(whiteF,navy,black,.072);break;
    case 25:for(let k=0;k<3;k++)anim(ring(g,0x738da2,0,.022+k*.048,.013,.105,.019,true),'spring');trainer(red,yellow,navy,.126);break;
    case 26:trainer(0x9871dc,rose,cream,.096);for(let j of sides)for(let k of sides){
       const wheel=anim(group(g,.117*j,.068,.017+.136*k),'wheel');
       cylinder(wheel,rose,0,0,0,.072,.062,1,9).rotation.z=PI/2;
       bead(wheel,yellow,.034*j,.026,0,.023);
     }break;
    case 27:trainer(navy,rose,0x5c5890);for(let j=0;j<5;j++)for(const d of sides)anim(b([cyan,pink,light(yellow)][j%3],.153*d,.052,j*.084-.146,.016,.046,.057),'led');break;
    case 28:trainer(ice,cyan,0x9be2fc);for(let k=-1;k<=1;k++)diamond(g,cyan,.075*k,.176,.039,.037,.087,.041);break;
    case 29:trainer(snow,0xe7642a,0x526088);for(let j=-1;j<=1;j++)b(whiteF,0,.249+j*.045,-.061,.308,.019,.233);break;
    case 30:trainer(0x444767,red,black);cylinder(g,0x7d8fa8,0,.179,-.238,.084,.103,.8,8).rotation.x=PI/2;
     anim(diamond(g,cyan,0,.179,-.371,.077,.081,.219),'jet');break;
    case 31:trainer(black,light(0xff7415),light(0xff3e12));for(let j=-1;j<=1;j++)anim(diamond(g,light(yellow),.142*s,.117,.021+j*.131,.021,.08,.045),'fire');break;
    case 32:trainer(blue,yellow,navy);for(let j of sides){b(cyan,j*.158,.161,.037,.022,.123,.039,0,.485);b(yellow,j*.158,.186,-.017,.022,.134,.042,0,.522)}break;
    case 33:trainer(0x665798,cyan,0x84f6ca);for(let k=0;k<5;k++)anim(b([pink,cyan,light(mint)][k%3],0,.063,k*.093-.164,.31,.06,.071),'led');break;
    case 34:trainer(0x422559,pink,navy,.084);for(let j=0;j<2;j++)anim(ring(g,j?cyan:pink,0,.027+.06*j,.042,.139,.014,true),'float').scale.y*=1.43;break;
    case 35:trainer(gold,whiteF,0xff8c04);diamond(g,cyan,0,.229,.147,.053,.05,.058);star(g,light(cream),.156*s,.17,.029,.079).rotation.y=s*PI/2;break;
   }
   switch(i){
    case 1:for(let n=0;n<5;n++)a(0xffcfb2,s*(n*.049-.09),.112-n*.004,.19-n*.012,.025-n*.002,.009,.021);break;
    case 2:case 3:{
     const toe=i===2?0xb7d4ee:s===1?0xffd768:0xff7c99;
     a(toe,0,.095,.154,.119,.082,.087);
     for(let n=0;n<2;n++)ring(g,toe,0,.238+n*.036,-.054,.116,.009,true);
     for(let j=-1;j<=1;j++)line(g,i===2?snow:cream,.045*j,.154,.08,.045*j,.168,.135,.009);
     break}
    case 6:for(let d of sides)dot(0xffce68,d*.123,.117,-.011,.023);dot(cream,0,.207,.181,.026);break;
    case 13:case 16:case 24:
     for(const d of sides){
       stitch(g,i===13?0xb13c2a:i===16?caramel:0x177751,[[.114*d,.274,-.134],[.121*d,.133,-.094],[.129*d,.108,.108]],.025);
       dot(cream,.124*d,.276,-.107,.018);
     }
     if(i===16)for(let j=0;j<10;j++)dot(cream,.131*sin(j*TAU/10),.363,.127*cos(j*TAU/10)-.055,.052);
     if(i===13)for(let d of sides)star(g,whiteF,d*.143,.223,-.038,.052).rotation.y=PI/2;
     if(i===24)for(let d of sides)dot(rose,.083*d,.15,.217,.024);
     break;
    case 14:case 15:case 23:{
     const rim=i===14?0xd4daf4:i===15?0xf08e24:0x274168;
     profile(g,rim,[[.001,.126,.198,.034],[.023,.15,.229,.029],[.052,.152,.236,.026]],16,'shoe');
     for(let d of sides){
       if(i===14){dot(rose,d*.102,.159,.229,.019);line(g,brown,0,.134,.276,d*.033,.122,.268,.009)}
       if(i===15)dot(0xffeb81,d*.127,.131,.002,.055,.061,.121);
       if(i===23)for(let n=0;n<3;n++)line(g,navy,d*.15,.131,.073-n*.049,d*.145,.192,.053-n*.049,.013);
     }
     dot(i===14?cream:i===15?yellow:0x457a9e,0,.132,-.179,.063,i===23?.087:.069,.061);break}
    case 17:for(let n=-2;n<=2;n++)dot(0xb38962,n*.042,.217-.008*abs(n),.148,.008);for(const d of sides)line(g,brown,d*.12,.174,.114,d*.114,.235,.011,.014);break;
    case 18:for(const d of sides)a(mint,d*.051,.318,.044,.082,.054,.054,.36*d);dot(red,0,.321,.078,.042);for(let n=-1;n<=1;n++)dot(whiteF,n*.072,.181,.464-abs(n)*.014,.021);break;
    case 19:for(const d of sides)line(g,0xe58423,d*.108,.11,.153,d*.159,.098,.523,.027);ring(g,blue,0,.174,-.049,.101,.019,true);break;
    case 20:for(let k=0;k<7;k++)dot(cream,.134*sin(k*TAU/7),.232,.13*cos(k*TAU/7)-.066,.045);ring(g,gold,0,.34,.264,.021,.009);break;
    case 22:for(const d of sides)b(0x9caec9,0,.063,.133*d,.078,.053,.041);b(0xd8f4ff,0,.049,.246,.033,.053,.084,0,-.67);break;
    case 25:for(let j=0;j<2;j++)cylinder(g,navy,0,.012+.114*j,0,.128,.021);break;
    case 26:for(let d of sides)b(gold,d*.117,.084,.013,.044,.035,.267);dot(rose,0,.067,.202,.064);break;
    case 27:for(const d of sides)line(g,cyan,.141*d,.133,.035,d*.136,.191,-.048,.019);break;
    case 28:for(let j=-1;j<=1;j++)diamond(g,j?cyan:whiteF,.077*j,.255,-.142,.037,.106,.036);break;
    case 29:for(const d of sides){b(0xd64434,.135*d,.198,-.044,.027,.059,.095);b(navy,.143*d,.098,-.051,.023,.026,.162)}break;
    case 30:ring(g,0xd46636,0,.176,-.294,.078,.016);ring(g,cyan,0,.176,-.301,.054,.011);break;
    case 31:for(let d of sides)stitch(g,light(yellow),[[.139*d,.164,-.047],[.144*d,.14,.017],[.141*d,.116,-.021],[.139*d,.074,.033]],.015);break;
    case 32:for(let d of sides)stitch(g,light(0xffee63),[[.146*d,.245,-.095],[.149*d,.164,.004],[.149*d,.164,-.047],[.145*d,.092,.079]],.022);break;
    case 33:for(let j=-1;j<=1;j++)star(g,j?pink:cyan,.066*j,.145,.229,.033);break;
    case 34:diamond(g,cyan,0,.171,.229,.072,.062,.032);break;
    case 35:for(let d of sides){for(let j=0;j<3;j++)dot(gold,d*.141,.218-.022*j,-.114+j*.039,.023);star(g,light(cream),.129*d,.191,-.127,.047)}break;
   }
 }
 function wrap(g,i){
   const b=(...v)=>brick(g,...v),a=(...v)=>ball(g,...v),dot=(...v)=>bead(g,...v);
   const fabric=(c,edge,patch=true)=>{
     a(c,0,.387,0,.416,.431,.384);
     cylinder(g,c,0,.356,0,.386,.245,1.055,12,.344).rotation.z=.146;
     cylinder(g,edge,0,.578,0,.415,.139,.889,12,.373).rotation.z=-.131;
     if(patch)for(const d of sides)star(g,edge,.161*d,.339,.37*d,.087).rotation.y=d===1?.37:PI+.37;
   };
   const front=(c,w=.263,h=.269)=>a(c,0,.321,.251,w,h,.143);
   function bow(c,y,z){
     for(const k of sides)a(c,k*.107,y,z,.125,.095,.047).rotation.z=k*.42;
     dot(c,0,y,z+.03,.07);
   }
   function eyes(y=.428,z=.389){
     for(const d of sides)dot(black,d*.118,y,z,.027,.039,.022);
   }
   if(i===0){fabric(cream,whiteF,false);for(let d of sides)flower(g,.197*d,.453,d*.332,.074,red).rotation.y=d===1?.59:PI+.59;return}
   if(i>0&&i<=5){fabric([cream,rose,0x699ef9,0x90d9a8,0x874838,0x29233c][i],[whiteF,0xffd0db,snow,0xe9f9ca,cream,0x756789][i])}
   switch(i){
    case 6:case 10:{
     fabric(cream,i===6?red:black,false);
     for(let j=0;j<4;j++)cylinder(g,i===6?navy:black,0,.159+j*.132,0,.425-abs(j-1.6)*.035,.061,1,12,.396-abs(j-1.6)*.033);
     if(i===6)bow(red,.52,.408);else{b(whiteF,0,.341,.402,.266,.132,.029);for(let n=0;n<3;n++){
       const x=.071*n-.072;b(black,x,.34,.426,.052,.09,.013);
       if(n===0)b(cream,x,.34,.435,.022,.053,.008);
       else if(n===1){b(cream,x-.011,.358,.435,.031,.019,.008);b(cream,x+.011,.322,.435,.031,.019,.008)}
       else b(cream,x-.011,.34,.435,.031,.09,.008)
     }}break}
    case 7:fabric(0xc03346,0x415748,false);
     for(let j=-1;j<2;j++){cylinder(g,navy,0,.371+j*.151,0,.425-abs(j)*.016,.043,1,12,.394-abs(j)*.017);for(let d of sides)b(cream,j*.18,.377,d*(.378-abs(j)*.034),.035,.361,.028)}break;
    case 8:fabric(whiteF,0xffb6cd,false);
     for(let j=0;j<9;j++){let v=group(g,0,.324+.049*sin(j*5),0);v.rotation.y=j*TAU/9;
       for(let s of sides)brick(v,red,s*.027,0,.389,.072,.118,.023,-s*.74)}
     break;
    case 9:fabric(snow,whiteF,false);for(let j=0;j<12;j++)dot(whiteF,.329*sin(j*2.39),.265+.135*sin(j*3),.302*cos(j*2.39),.173);break;
    case 11:fabric(0xf7cd89,cream,false);
      for(let j=0;j<14;j++){dot([red,0x62a538,yellow,0x83ba40][j%4],.308*sin(j*2.34),.663+.05*sin(j*8),.278*cos(j*2.34),.098);dot(0xb87539,.39*sin(j*2.34),.352+.099*sin(j*8),.362*cos(j*2.34),.053,.03,.044)}break;
    case 12:a(0xc69556,0,.317,0,.462,.346,.392);cylinder(g,0xd3a161,0,.632,0,.256,.237,1.51,9);
     ring(g,brown,0,.554,0,.315,.041,true);bow(brown,.553,.316);
     for(let j=-2;j<3;j++)b(brown,.066*j,.307,.397,.039,.075,.019,.24);break;
    case 13:a(cream,0,.383,0,.364,.416,.31);for(let j=0;j<5;j++){
      const leaf=group(g);leaf.rotation.y=TAU*j/5;
      ball(leaf,yellow,0,.273,.221,.208,.303,.16);
      ball(leaf,0xffda28,0,.448,.41,.186,.244,.065,0,-.725)}
     dot(brown,0,.036,0,.082);break;
    case 14:cylinder(g,whiteF,0,.352,0,.412,.59);cylinder(g,0x203e3e,0,.355,0,.421,.333);
     b(0xff7954,0,.668,0,.718,.148,.674);
     for(let n=-2;n<=2;n++)b(0xffbf89,n*.133,.668,.343,.047,.155,.019,-.408);break;
    case 15:b(red,0,.371,0,.763,.648,.704);b(0xf74750,0,.601,0,.817,.204,.758);
     b(gold,0,.369,0,.153,.669,.766);b(gold,0,.368,0,.822,.669,.148);bow(gold,.556,.416);break;
    case 16:a(0xc54c29,0,.38,0,.266,.437,.242);for(const d of sides)a(0xeea047,d*.23,.37,0,.191,.396,.364);
      for(let n=0;n<12;n++)for(const d of sides)dot(yellow,.076*sin(n*1.27),.16+n*.044,d*(.248-.04*abs(n-6)/6),.046);break;
    case 17:a(0xc76c29,0,.381,0,.4,.32,.316);for(let n=-3;n<=3;n++){
       const ang=n*.76;const roll=group(g,.339*sin(ang),.342+.109*cos(ang),.276*cos(ang));roll.rotation.y=ang;
       ball(roll,n%2?0xe2923b:0xf9b353,0,0,0,.198,.256-.031*abs(n),.176);ball(roll,0xffda82,0,.163-.03*abs(n),.098,.091,.04,.067)}
     break;
    case 18:fabric(0xbd7240,caramel,false);for(const d of sides){dot(caramel,d*.343,.587,.072,.152);dot(0xf9bd93,d*.343,.587,.163,.074)}front(cream,.174,.116);eyes(.47,.371);dot(brown,0,.37,.398,.062);break;
    case 19:fabric(0x203555,navy,false);front(whiteF);eyes(.505,.37);diamond(g,yellow,0,.41,.423,.103,.057,.091);
      for(let d of sides)a(navy,.389*d,.34,0,.093,.239,.159,.29*d);break;
    case 20:fabric(0x719cc0,0x5782ac,false);front(whiteF);eyes(.491);b(navy,0,.354,.402,.299,.084,.026);
     for(let j=-2;j<=2;j++)cylinder(g,cream,j*.056,.367,.429,.027,.061,0,5).rotation.x=PI;
     diamond(g,0x4583a7,0,.448,-.424,.076,.279,.225,0,-.47);break;
    case 21:fabric(0xffabc3,0xff779c,false);eyes();b(0x7d3850,0,.341,.387,.151,.02,.023);
     for(const d of sides)for(let k=-1;k<=1;k++)anim(a(0xfa507d,d*.418,.431+.145*k,.092,.158,.054,.045,k*d*.56),'fin');break;
    case 22:fabric(0x2a2a3a,black,false);b(whiteF,0,.472,.365,.238,.318,.043);
     for(let d of sides)b(navy,d*.145,.44,.402,.126,.42,.056,-d*.426);
     diamond(g,red,0,.414,.441,.067,.196,.03);dot(red,0,.579,.443,.048);for(let n=0;n<2;n++)dot(gold,0,.238-n*.071,.373-n*.052,.02);break;
    case 23:for(let n=0;n<3;n++)cylinder(g,n%2?0x168567:0x146955,0,.199+n*.198,0,.493-.039*n,.32,.6,10);
     for(let n=0;n<24;n++){let h=n/24,r=.46-.09*h;dot([gold,red,cyan,cream][n%4],r*sin(n),.104+h*.557,r*cos(n),n%3?.026:.048)}star(g,yellow,0,.594,.412,.113);break;
    case 24:fabric(0x892043,cream,false);a(red,0,.343,-.188,.449,.342,.249);for(let k=0;k<11;k++)dot(whiteF,.38*sin(k*TAU/11),.568,.34*cos(k*TAU/11),.087);
     diamond(g,gold,0,.54,.442,.075,.088,.038);for(let k=-2;k<=2;k++)star(g,gold,k*.122,.329,-.431+.81*(k*.122)**2,.048);break;
    case 25:a(whiteF,0,.226,0,.428,.258,.387);a(whiteF,0,.542,0,.346,.229,.311);cylinder(g,red,0,.433,0,.381,.086);
     b(red,.137,.313,.39,.122,.322,.042,.293);for(let n=0;n<3;n++)dot(black,0,.161+n*.143,n===2?.301:.37,.043);break;
    case 26:fabric(0x99a8bd,navy,false);for(let k=0;k<3;k++)cylinder(g,k%2?0x778094:0xbac7d3,0,.167+k*.135,0,.411,.13,1.06,10,.37);
     for(let d of sides)dot(0xbac7dc,d*.37,.531,0,.164,.142,.283);
     diamond(g,navy,0,.393,.392,.167,.22,.031);star(g,gold,0,.409,.426,.111);break;
    case 27:case 28:case 31:{
     const bowl=i===28,base=i===27?navy:bowl?red:caramel;
     a(clear,0,.379,0,.479,.389,.455);cylinder(g,base,0,.107,0,.438,.181,.892);cylinder(g,base,0,.666,0,.337,.11,1.244);
     for(const y of [.191,.603])ring(g,gold,0,y,0,.395,.022,true);
     a(light(0xc4faff),-.283,.452,.347,.023,.082,.014,-.33);
     if(i===27){
       cylinder(g,glass(0x25c9ff,.36),0,.344,0,.389,.302);
       const f=anim(group(g,0,.372,.226),'fish');ball(f,0xff842e,0,0,0,.143,.078,.073);diamond(f,0xff5616,-.143,0,0,.087,.089,.03);bead(f,black,.084,.021,.058,.019);
       for(let k=0;k<7;k++)anim(bead(g,cyan,.241*sin(k),.291+.044*k,.161*cos(k),.019),'bubble');
     }else if(bowl){
       for(let n=0;n<35;n++)anim(dot([pink,yellow,mint,blue,red][n%5],.283*sin(n*2.39),.244+n*.007,.274*cos(n*2.39),.071),'candy');
       b(black,0,.108,.435,.194,.099,.034);dot(gold,0,.118,.468,.047);
     }else{
       cylinder(g,whiteF,0,.211,0,.382,.047);
       b(caramel,-.07,.311,.071,.223,.181,.205);b(light(yellow),-.07,.316,.178,.068,.084,.015);
       for(const d of sides)b(red,-.07+d*.068,.432,.071,.198,.037,.24,-d*.594);
       for(const d of sides)cylinder(g,0x176457,d*.214,.337,-.071,.102,.267,0,7);
       for(let j=0;j<21;j++)anim(dot(whiteF,.29*sin(j*8),.251+.295*abs(sin(j)),.261*cos(j*8),.017),'snow');
     }break}
    case 29:fabric(snow,whiteF,false);b(whiteF,0,.387,-.357,.397,.417,.218);b(navy,0,.379,.376,.348,.21,.066);
      for(let k=0;k<3;k++)b([red,cyan,yellow][k],k*.087-.087,.38,.416,.045,.086,.013);for(let d of sides)dot(0xbccadb,d*.36,.47,0,.131,.163,.201);break;
    case 30:for(let n=-2;n<=2;n++)a(n%2?0xe9901e:yellow,0,.365+n*.124,0,.456-abs(n)*.055,.141,.428-abs(n)*.059);a(brown,0,.319,.399,.103,.127,.039);
     for(let n=0;n<2;n++){const bee=anim(group(g,n?.55:-.55,.47,.026),'bee');bead(bee,yellow,0,0,0,.089,.058,.057);brick(bee,black,0,0,0,.027,.118,.109);for(let d of sides)bead(bee,whiteF,0,.054,.031*d,.034,.045,.051)}break;
    case 32:{ // Kimono croisé, cerisiers, ceinture et gros nœud d'obi dans le dos.
      profile(g,0xb42b60,[[.048,.266,.242],[.092,.381,.334],[.221,.426,.372],[.537,.409,.371],[.709,.311,.279]],14);
      profile(g,0xf78eac,[[.375,.429,.382],[.579,.412,.369],[.756,.254,.234]],14);
      for(const d of sides){
        const edge=group(g,0,.581,d*.35);
        if(d<0)edge.rotation.y=PI;
        for(const k of sides){
          const ribbon=group(edge,.119*k,.011,k>0?.014:0);ribbon.rotation.z=-k*.737;
          brick(ribbon,0x84224c,0,0,0,.107,.32,.034);
          brick(ribbon,cream,-k*.016,0,.022,.063,.317,.012);
        }
      }
      for(const [y,h,r,col] of [[.101,.043,.402,0xffcbad],[.343,.157,.443,0x821f48],[.35,.116,.45,0xf5ab51],[.354,.029,.457,0xffe6ad]])
        cylinder(g,col,0,y,0,r,h,1,14,r*.89);
      for(let j=0;j<10;j++){
        const a=j*TAU/10,y=.186+.04*cos(j*PI);
        flower(g,.421*sin(a),y,.368*cos(a),j%2?.052:.07,j%2?rose:cream,gold).rotation.y=a;
      }
      for(const k of sides){
        const flap=group(g,.164*k,.36,-.383);flap.rotation.z=k*.274;
        ball(flap,0xe14265,0,0,0,.186,.139,.081);
        ball(flap,0x871c43,0,.032,-.045,.148,.061,.04);
        brick(g,0xed5775,.099*k,.237,-.411,.121,.266,.046,k*.276);
        brick(g,gold,.128*k,.122,-.414,.122,.025,.048,k*.276);
      }
      bead(g,0xffc867,0,.363,-.447,.093);flower(g,0,.356,.413,.104,0xffd9df);
      flower(g,.279,.52,.281,.081,whiteF).rotation.y=.678;break}
    case 34:{ // Snow mantle, faceted blue ice pleats and a six-branch emblem
      profile(g,0x204582,[[.051,.235,.22],[.124,.393,.354],[.344,.432,.376],[.636,.353,.311],[.741,.223,.181]],12);
      for(let n=0;n<12;n++){
        const a=n*TAU/12,v=group(g);v.rotation.y=a;
        diamond(v,n%2?0x347bd3:0x55abe4,0,.361,.328,.13,.283,.094);
        diamond(v,n%2?0x65e0f9:0x84b7ff,0,.152,.343,.066,.147,.045);
        star(v,light(0xe4fdff),0,.227,.403,.052);
        ball(v,snow,0,.622,.306,.142,.103,.119);
        bead(v,whiteF,0,.646,.347,.081);
      }
      for(const d of sides){
        const emblem=group(g,0,.428,d*.419);
        if(d<0)emblem.rotation.y=PI;
        cylinder(emblem,0x144289,0,0,0,.195,.053,1,8).rotation.x=PI/2;
        for(let n=0;n<6;n++){
          const ray=group(emblem,0,0,.039);ray.rotation.z=n*PI/3;
          brick(ray,cyan,0,.081,0,.025,.173,.033);
          for(let k of sides)brick(ray,whiteF,k*.023,.117,.012,.02,.081,.017,-k*.735);
        }
        diamond(emblem,whiteF,0,0,.068,.056,.063,.028);
      }
      for(let j=0;j<4;j++){let a=j*PI/2+.773;anim(diamond(g,cyan,.484*sin(a),.426+.07*cos(j*4),.462*cos(a),.044,.106,.045),'crystal')}
      break}
    case 35:{ // One stepped, bevelled gold ingot with stamped faces.
      profile(g,0x9c480b,[[.049,.322,.24],[.086,.452,.317],[.178,.451,.319]],12,'bar');
      profile(g,gold,[[.13,.442,.316],[.165,.462,.33],[.234,.458,.327],[.643,.367,.262],[.699,.328,.235]],12,'bar');
      profile(g,light(0xffdf6c),[[.646,.371,.266],[.706,.326,.237],[.722,.269,.192]],12,'bar');
      for(const d of sides){
        const stamp=group(g,0,.39,.306*d);stamp.rotation.y=d>0?0:PI;stamp.rotateX(-.153);
        for(let k of sides){
          brick(stamp,0xcc6c0b,0,k*.177,0,.564,.023,.024);
          brick(stamp,0xffdf5c,0,k*.177-.011,.004,.564,.013,.022);
          brick(stamp,0xe99016,k*.283,0,0,.021,.362,.024);
          star(stamp,light(0xfff0a3),k*.199,-.05,.029,.048);
        }
        // Crown and 999 in pixel relief
        for(let j=-1;j<=1;j++){
          diamond(stamp,0xb75804,j*.058,.083,.024,.044,j?.042:.069,.022);
          const x=j*.094;
          brick(stamp,0xab5106,x,-.063,.01,.068,.115,.021);
          brick(stamp,0xffcb37,x,-.041,.025,.031,.028,.012);
          brick(stamp,0xffcb37,x-.014,-.083,.025,.045,.02,.012);
        }
        brick(stamp,0xad5106,0,.043,.025,.167,.019,.012);
        diamond(g,light(0xfff6b8),d*.41,.377,0,.026,.097,.079);
      }
      break}
    case 33:fabric(0x282044,0x54329e,false);
     for(let j=0;j<39;j++){let y=.368+.239*sin(j*2.51),r=.434-.073*abs(sin(j*2.51));anim(dot(j%3?cyan:pink,r*sin(j),y,r*cos(j),.014+j%4*.006),'tiny')}
     ring(g,pink,0,.382,0,.476,.017,true).rotation.x+=.347;break;
   }
   // Additional details are placed on both sides, including the rear seen while playing.
   const trim=(y,r,d,col,h=.025)=>cylinder(g,col,0,y,0,r,h,1,12,d);
   function motif(y,r,d,n,fn){
     for(let j=0;j<n;j++){
       const t=TAU*j/n,p=group(g,r*sin(t),y,d*cos(t));p.rotation.y=t;fn(p,j);
     }
   }
   if(i<6){
     const [fabric,edge,button]=swatches[i];
     trim(.124,.324,.297,edge,.035);
     const hem=ring(g,edge,0,.545,0,.414,.013,true);hem.scale.y*=.9;hem.rotation.z=-.131;hem.rotation.order='ZXY';
     motif(.474,.425,.388,18,(p,j)=>brick(p,button,0,.047*sin(j*TAU/18),0,.046,.017,.021));
     for(const side of sides){
       const v=group(g,-.117*side,.311,.368*side);v.rotation.y=side>0?-.219:PI-.219;
       if(i===1){
         ball(v,red,0,0,0,.079,.087,.033);
         for(let j=-1;j<=1;j++){bead(v,cream,j*.039,-abs(j)*.019,.032,.011);ball(v,0x359554,j*.031,.074,.022,.029,.043,.016,-j*.71)}
       }else if(i===2){for(let j=-1;j<=1;j++){bead(v,0x3d4898,.047*j,abs(j)*.051,0,.052);bead(v,snow,.047*j-.015,abs(j)*.051+.015,.039,.015)}}
       else if(i===3){for(let k of sides)ball(v,0x23795c,.034*k,.024*k,0,.037,.086,.038,-k*.655);line(v,cream,0,-.076,.023,0,.065,.023,.014)}
       else if(i===4){for(let j=0;j<4;j++)brick(v,brown,(j%2-.5)*.084,Math.floor(j/2)*.083-.041,0,.071,.071,.036)}
       else {ball(v,0xffdf7a,0,0,0,.088,.094,.031);ball(v,fabric,.035,.021,.018,.071,.078,.032);star(v,light(cream),.068,-.058,.061,.043)}
     }
   }
   switch(i){
    case 6:for(let s of sides)b(navy,.131*s,.572,-.313,.113,.242,.029,-s*.691);bow(yellow,.49,-.388);break;
    case 7:motif(.344,.399,.36,14,(p,j)=>brick(p,j%2?cream:navy,0,0,0,j%2?.014:.057,.358,.055));trim(.569,.407,.372,cream);break;
    case 8:motif(.562,.406,.369,13,(v,j)=>bead(v,j%2?red:cream,0,0,0,.026));bow(red,.552,-.365);break;
    case 9:for(const d of sides){for(const k of sides)dot(navy,k*.103,.417,d*.377,.023);b(caramel,0,.389,.39*d,.061,.018,.021)}break;
    case 10:for(const d of sides)b(black,d*.202,.487,-.324,.074,.358,.039,-d*.22);break;
    case 11:for(let j of sides)line(g,0xb57b3b,.269*j,.245,.303*j,.019*j,.492,.391*j,.023);break;
    case 12:ring(g,0xecc285,0,.573,0,.327,.019,true);for(const d of sides)for(let k=-2;k<=2;k++)b(0x986039,.101*k,.214,-.366*d,.045,.015,.019,.152*k);break;
    case 13:for(let j=0;j<5;j++){let v=group(g);v.rotation.y=j*TAU/5;line(v,0xffee8e,0,.126,.316,0,.433,.413,.028)}break;
    case 14:for(let j=0;j<22;j++)dot(cream,.409*sin(j*2.39),j%2?.141:.568,.399*cos(j*2.39),.034,.058,.032);break;
    case 15:bow(gold,.561,-.414);for(const d of sides){b(cream,.176*d,.472,-.383*d,.139,.187,.041,.32);star(g,red,.176*d,.472,-.409*d,.046)}break;
    case 16:for(let j=0;j<9;j++)for(let d of sides)dot(cream,d*(.206+.084*cos(j*2)),.24+j*.037,.297*sin(j*4),.023,.033,.024);break;
    case 17:for(let j=-3;j<=3;j++)dot(cream,.383*sin(j*.76),.409+.038*cos(j),.391*cos(j*.76),.045,.019,.03);break;
    case 18:dot(caramel,0,.231,-.359,.123);dot(cream,0,.251,-.413,.068);bow(red,.171,.352);break;
    case 19:bow(0xc53249,.231,.394);diamond(g,navy,0,.22,-.371,.139,.172,.124);break;
    case 20:for(let d of sides){diamond(g,0x3d6c9a,d*.385,.352,0,.172,.049,.12,-d*.518);for(let n=0;n<3;n++)b(navy,d*.351,.376-.039*n,.208,.053,.014,.026)}break;
    case 21:for(let d of sides){a(0xe8467e,d*.188,.367,.349,.049,.026,.019);for(let j=0;j<3;j++)dot(cream,d*.304,.234+j*.092,-.243,.023)}break;
    case 22:for(let s of sides){b(0x111429,.189*s,.314,-.313,.156,.051,.041);line(g,0x5c5268,.302*s,.482,-.225,.087*s,.61,-.317,.036)}b(cream,.254,.461,.353,.117,.023,.041,.176);break;
    case 23:for(let j=0;j<22;j++){let y=.114+j*.023,r=.48-y*.19;dot(j%7?gold:cream,r*sin(j*.681),y,r*cos(j*.681),.023)}
     for(let d of sides)star(g,light(0xffea89),0,.601,d*.319,.081);break;
    case 24:for(let s of sides)b(gold,s*.091,.291,-.411,.026,.263,.024);diamond(g,0xe6263c,0,.386,-.441,.062,.067,.041);break;
    case 25:for(let j=-1;j<2;j++)dot(navy,j*.033,.61,.296,.019);diamond(g,0xff8522,0,.542,.352,.052,.045,.127);b(red,.089,.294,-.361,.116,.306,.058,-.198);break;
    case 26:motif(.242,.424,.388,10,v=>bead(v,gold,0,0,0,.022));diamond(g,navy,0,.399,-.394,.166,.196,.034);star(g,cream,0,.406,-.437,.098);break;
    case 27:for(let k=-2;k<=2;k++){dot(0xf5c073,k*.106,.217,.217,.061,.031,.039);diamond(g,mint,k*.062,.285,-.247,.039,.116,.027,.41*k)}break;
    case 28:for(let s of sides){b(gold,0,.672,s*.396,.196,.067,.022);b(black,0,.671,s*.412,.118,.023,.013)}break;
    case 29:for(let d of sides){cylinder(g,0xa9d2ec,d*.168,.392,-.366,.071,.414);b(0xff7c4c,d*.176,.398,-.427,.117,.058,.038)}star(g,navy,0,.472,-.474,.096);break;
    case 30:motif(.368,.457,.411,9,(v,j)=>{if(j)ring(v,0xbc6c12,0,0,0,.066,.013,false,6)});break;
    case 31:motif(.105,.417,.412,11,v=>star(v,gold,0,0,0,.041));star(g,light(0xffeb93),-.201,.513,-.101,.049);break;
    case 33:for(const d of sides){dot(0x9158e3,.106*d,.425,.369*d,.126);const r=ring(g,cyan,.106*d,.416,.382*d,.164,.015,true);r.rotation.order='ZXY';r.rotation.z=.415}break;
   }
 }
 function part(item,side=1){
   const key=item.id+(item.cat==='P'?side:0);
   if(!templates.has(key)){
     const g=group();
     if(item.cat==='V')visage(g,item.n);
     if(item.cat==='P')shoes(g,item.n,side);
     if(item.cat==='C')wrap(g,item.n);
     templates.set(key,g);
   }
   return templates.get(key).clone();
 }
 const wornTemplates=new Map();
 function wornPart(item,side){
   const key=item.id+(item.cat==='P'?side:0);
   if(!wornTemplates.has(key))wornTemplates.set(key,AmberAtelier.rigid(part(item,side),true));
   return wornTemplates.get(key).clone();
 }
 function bind(head,body,feet,cuffs=[]){
   const sleeves=sleeveKit(cuffs);
   const slots=[['V',head],['C',body],...feet.map(x=>['P',x])].map(([cat,anchor],idx)=>({
     cat,anchor,base:cat==='V'?[]:[...anchor.children],obj:null,id:'',side:idx%2?1:-1,motion:[]
   }));
   function wear(outfit){
     sleeves.change(AmberCatalogue.byId[outfit.C]?.n||0);
     for(const slot of slots){
       const id=outfit[slot.cat];if(id===slot.id)continue;
       slot.obj?.removeFromParent();slot.obj=null;slot.id=id;slot.motion.length=0;
       const item=AmberCatalogue.byId[id],factory=item?.n||slot.cat==='P';
       slot.base.forEach(m=>m.visible=!factory);
       if(!factory)continue;
       const o=slot.obj=wornPart(item,slot.side);slot.anchor.add(o);
       if(item.tier===5){
         for(let j=0;j<3;j++){
           const z=slot.cat==='P'?.215:slot.cat==='C'?.393:.56;
           anim(star(o,light(0xfffbc3),sin(2*j)*z*.66,(slot.cat==='V'?0:slot.cat==='P'?.168:.356)+.075*cos(j*4),j===1?-z:z,.086),'shine');
         }
       }
       if(slot.cat==='P'&&slots.indexOf(slot)<4){
         o.updateWorldMatrix(true,true);
         const relative=new T.Matrix4(),inv=new T.Matrix4().copy(slot.anchor.matrixWorld).invert(),v=new T.Vector3();
         let floor=1;
         o.traverse(m=>{
           if(!m.geometry||m.name==='shine')return;
           relative.multiplyMatrices(inv,m.matrixWorld);
           const a=m.geometry.attributes.position;
           for(let j=0;j<a.count;j++)floor=min(floor,v.fromBufferAttribute(a,j).applyMatrix4(relative).y);
         });
         slot.floor=floor;
       }
       o.traverse(m=>{if(m.name)slot.motion.push({m,v:m.position.clone(),rot:m.rotation.clone(),size:m.scale.clone()})});
     }
   }
   function tick(p,t,dt){
     gold.emissiveIntensity=.33+.17*sin(t*3.1);
     for(const {obj:o,id,cat,side,motion} of slots){
       if(!o)continue;
       const walk=sin(p.stride)*p.walk*side,fall=max(-1,min(1,p.vy*.08));
       if(cat==='V'){
         o.rotation.z=SnowMotion.damp(o.rotation.z,-.047*p.turn+.028*walk,11,dt);
         o.position.y=-.018*(p.impact+abs(walk)*.37);
         if(['V04','V05','V17','V19','V23'].includes(id)){
           const slip=min(1,max(0,(p.idle%9-3)*2))*min(1,max(0,(5-p.idle%9)*6));
           o.position.y-=slip*.064;o.position.z=.019*slip;
         }
         if(id==='V10')o.rotation.x=p.impact*.14*sin(t*41)+.018*walk;
       }
       for(let j=0;j<motion.length;j++){
         const {m,v,rot,size}=motion[j],u=t*3.1+j*1.77,w=sin(u);
         switch(m.name){
          case 'pacifier':m.rotation.x=-.26+.26*sin(t*5)+.46*p.voice;break;
          case 'drop':m.position.y=v.y+.024*w;break;
          case 'scan':m.scale.y=size.y*(.77+.36*sin(u+t*8));break;
          case 'glitch':m.position.x=v.x+.091*sin(Math.floor(t*13)*j);m.visible=sin(u*2)>.12;break;
          case 'puff':{let f=(t*1.23+j/3)%1;m.position.y=v.y+f*.23;m.position.z=v.z+f*.193;m.scale.copy(size).multiplyScalar(sin(f*PI)*1.57);break}
          case 'laser':m.scale.z=size.z*(1+min(1,p.speed*.077));break;
          case 'halo':m.position.y=v.y+.039*w;m.rotation.y=t;break;
          case 'spin':m.rotation.z=t*1.7;break;
          case 'ear':m.rotation.x=.14*walk+.44*fall+.39*p.impact+.072*w;break;
          case 'jaw':m.rotation.x=(.33+.28*sin(t*6))*(.36+p.walk);break;
          case 'wheel':m.rotation.x=p.stride*3;break;
          case 'spring':m.position.y=v.y*(1-.41*p.impact+.09*walk);break;
          case 'led':m.visible=id==='P27'?p.walk>.13&&sin(p.stride*2+j*.262)>.05||p.land>.05:sin(u*2+p.stride)>-.35;break;
          case 'fire':m.scale.y=size.y*(1+.45*sin(u*6));break;
          case 'jet':m.visible=!!p.dash;m.scale.z=size.z*(1.8+w);break;
          case 'flipflop':m.rotation.x=walk*.18;break;
          case 'float':case 'crystal':case 'bubble':m.position.y=v.y+.042*w;break;
          case 'fin':m.rotation.z=rot.z+.16*sin(u*2);break;
          case 'fish':m.position.set(.233*sin(t*2),v.y+.053*w,.223*cos(t*2));m.rotation.y=-t*2;break;
          case 'candy':m.position.y=v.y+.04*walk*w+.086*abs(w)*p.impact;break;
          case 'snow':m.position.y=.23+((t*.241+j*.237)%1)*.349;m.position.x=v.x+.035*w;break;
          case 'bee':m.position.set(.553*sin(t*2+j*PI),v.y+.089*w,.498*cos(t*2+j*PI));m.rotation.y=t*2;break;
          case 'tiny':m.scale.copy(size).multiplyScalar(.78+.36*w);break;
          case 'shine':m.rotation.z=t;m.scale.setScalar(max(0,sin(u)-.76)*4.3);break;
         }
       }
     }
   }
   return {wear,tick,slots,addCuff:sleeves.add};
 }
 return {group,brick,ball,bead,diamond,cylinder,ring,line,star,light,glass,gold,batch,part,bind};
}
