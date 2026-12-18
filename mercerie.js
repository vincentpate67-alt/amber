'use strict';
// L'album n'est pas chargé en texture 3D. Un seul petit tirage par cadre,
// reconstruit lorsqu'une photo change, même après avoir vidé l'album.
function AmberMercerie(T,inside,album,audio,fx){
 const {sin,cos,PI,max,min,hypot,atan2,abs}=Math,{clamp,damp}=SnowMotion;
 const studio=new T.Group();inside.add(studio);
 const cube=new T.BoxGeometry(),gem=new T.DodecahedronGeometry(1),leaf=new T.IcosahedronGeometry(1);
 const palette=new Map();
 function group(parent,x,y,z){
   const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 function part(p,g,col,x,y,z,w,h,d,rz=0){
   if(!palette.has(col))palette.set(col,new T.MeshLambertMaterial({color:col,flatShading:true}));
   const m=new T.Mesh(g,palette.get(col));
   m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=rz;p.add(m);return m;
 }
 const bar=(p,...args)=>part(p,cube,...args),round=(p,...args)=>part(p,gem,...args);
 const cream=0xfff1cc,gold=0xffb636,brick=0xbd3541,green=0x187064,wood=0x773b3a,bark=0x542a37;
 const pinboard=group(studio,-2.047,2.911,-12.56);
 const cards=[];
 bar(pinboard,bark,0,0,0,2.833,2.618,.132);
 bar(pinboard,wood,0,0,.07,2.752,2.531,.069);
 bar(pinboard,green,0,0,.122,2.605,2.405,.051);
 for(const side of [-1,1]){
   bar(pinboard,gold,side*1.336,0,.13,.026,2.484,.052);
   for(let j=0;j<4;j++)round(pinboard,cream,side*1.138,1.103-.771*j,.18,.042,.044,.039);
 }
 for(let i=0;i<8;i++){
   const a=i/7;
   bar(pinboard,0xd39862,2.467*(a-.5),.986-.227*sin(a*PI),.195,.402,.022,.053,-cos(a*PI)*.281);
 }
 const maps=[
   ['.................','......44444......','.....4222224.....','....422212224....','....422111224....','....422212224....','...41111111114...','...44444444444...','.................'],
   ['....3333...33....','....3222333323...','....3222222223...','...33223222223...','..322332222223...','.3222224444423...','32224442222223...','34444444444443...','33333333333333...'],
   ['......4....4.....','.....424..424....','...442224422244..','..42232222232224.','..42423223224224.','..4442222222444..','....422332224....','....422222224....','....444444444....']
 ];
 function pin(x,y,tilt,scale,index){
   const card=group(studio,pinboard.position.x+x,pinboard.position.y+y,-12.301);
   card.rotation.z=tilt;card.scale.setScalar(scale);
   bar(card,cream,0,0,0,1.08,.879,.032);
   bar(card,0xe9bf94,0,-.091,-.021,1.078,.72,.034);
   const screen=document.createElement('canvas');screen.width=240;screen.height=180;
   const texture=new T.CanvasTexture(screen);texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;
   const m=new T.Mesh(new T.PlaneGeometry(1.025,.81),new T.MeshBasicMaterial({map:texture}));
   card.add(m);m.position.z=.023;
   bar(card,0xbd7548,0,.401,.045,.099,.23,.057);
   bar(card,0xffd791,.015,.42,.083,.086,.252,.04);
   round(card,[brick,green,gold][index],.01,.39,.118,.049,.048,.036);
   AmberAtelier.rigid(card);
   const ctx=screen.getContext('2d');ctx.imageSmoothingEnabled=false;
   cards.push(photos=>{
     const f=photos[index],ink='#67364d';
     ctx.fillStyle='#ffefc9';ctx.fillRect(0,0,240,180);
     ctx.fillStyle=['#a2d9cc','#fcb789','#b28dc7'][index];ctx.fillRect(5,5,230,136);
     if(f){
       const img=f.preview,k=min(230/img.width,136/img.height);
       ctx.drawImage(img,120-img.width*k/2,73-img.height*k/2,img.width*k,img.height*k);
     }else{
       const p=['',ink,'#be3c52','#6a3546','#fff0d6'];
       maps[index].forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.'){
         ctx.fillStyle=p[row[i]];ctx.fillRect(120-17*6+i*12,18+j*12,12,12);
       }});
     }
     ctx.fillStyle=ink;ctx.font='27px Jersey, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillText(f?f.place:['Bonnet','Baskets','Pull'][index],120,161,219);texture.needsUpdate=true;
   });
 }
 pin(-.626,.421,-.106,1.02,1);pin(.591,.475,.114,1.015,2);pin(-.075,-.605,-.069,1.235,0);
 for(let i=0;i<5;i++){
   const t=i/4;
   round(pinboard,0xfdf6dc,-1.03+2.06*t,1.034-.179*sin(PI*t),.253,.068,.071,.061);
 }
 for(const s of [-1,1]){
   for(let k=0;k<4;k++)part(pinboard,leaf,0x469469,s*(.942+.09*(k%2)),k*.102-.835,.262,.111,.166,.057,(k%2?1:-1)*.86);
   round(pinboard,brick,s*.953,-.754,.31,.102,.107,.081);
   round(pinboard,brick,s*1.104,-.646,.31,.085,.092,.077);
 }
 AmberAtelier.rigid(pinboard);

 // Un chat en boule sur la pile de vêtements. La queue et les oreilles
 // ont leurs propres pivots, la mâchoire s'ouvre au bâillement.
 const cat=group(studio,-1.632,1.553,-9.034),belly=group(cat,.084,0,-.045);
 const buff=0xfba248,ginger=0xc6532f,white=0xffebc3,ink=0x39263c,rose=0xff938b;
 round(belly,buff,.016,.195,-.031,.453,.246,.321);
 for(let j=0;j<3;j++)round(belly,ginger,.07+j*.117,.244,.041,.052,.203-j*.018,.245);
 for(const s of [-1,1]){
   round(cat,white,-.136+s*.15,.058,.228,.134,.085,.134);
   for(let i=0;i<2;i++)round(cat,0xf9be98,-.136+s*.15+.052*i-.026,.038,.352,.016,.027,.014);
 }
 const tail=group(cat,.344,.185,-.026);
 round(tail,ginger,.078,.018,.062,.141,.129,.15);
 round(tail,buff,.091,.059,.21,.122,.103,.15);
 round(tail,ginger,.037,.058,.324,.136,.092,.084);
 round(tail,white,-.092,.047,.35,.139,.091,.09);
 const head=group(cat,-.178,.305,.132),eyes=group(head,0,.013,.224);
 const ears=[],ear=new T.ConeGeometry(1,1,4);
 round(head,buff,0,0,0,.293,.255,.249);
 part(head,new T.CylinderGeometry(.201,.201,.081,9),green,0,-.216,-.047,1,1,1);
 round(head,gold,0,-.235,.16,.052,.054,.047);
 for(const s of [-1,1]){
   const pinna=group(head,s*.172,.132,-.016);
   part(pinna,ear,buff,0,.088,0,.142,.27,.15,-s*.275);
   part(pinna,ear,rose,0,.089,.056,.091,.174,.11,-s*.275);
   ears.push(pinna);
   bar(eyes,ink,s*.122,0,.003,.049,.079,.031);
   bar(eyes,0xffffff,s*.126,.021,.022,.021,.024,.009);
   round(head,white,s*.065,-.071,.188,.115,.081,.075);
   round(head,rose,s*.169,-.045,.186,.042,.016,.028);
   for(let j=0;j<2;j++)bar(head,bark,s*.205,-.069-j*.035,.234,.128,.009,.012,s*(.201-j*.268));
 }
 for(let j=-1;j<=1;j++)bar(head,ginger,.071*j,.17-.012*abs(j),.177,.038,.098,.052,j*.167);
 round(head,0x653141,0,-.04,.267,.038,.026,.027);
 const mouth=group(head,0,-.106,.247);round(mouth,ink,0,0,0,.053,.062,.014);
 round(mouth,rose,0,-.022,.012,.043,.033,.011);
 for(const part of [...ears,eyes,head,tail,belly,mouth,cat])AmberAtelier.rigid(part);
 let revision=-1,attention=0,greeted=false,stroke=0;
 function update(t,dt,p,saleAge){
   if(album.version!==revision){for(const paint of cards)paint(album.photos);revision=album.version}
   const x=p.x-cat.position.x,z=p.z-cat.position.z,dist=hypot(x,z);
   const near=dist<5&&z>-.41;
   const hi=near&&p.hi>0&&p.hi<1.38;
   if(hi&&!greeted){
     stroke=2.28;audio.fx('miaou');
   }
   greeted=hi;stroke=max(0,stroke-dt);
   const look=near||saleAge<1.18||stroke>0;
   attention=damp(attention,look?1:0,look?6.6:1.75,dt);
   const u=attention,wave=sin(t*3.03),yawn=max(0,sin(PI*clamp((t%15.67-8.47)/1.39,0,1)))*(1-u);
   head.position.y=.274+.149*u+.012*wave;
   head.rotation.set(.138*(1-u)-yawn*.39+.059*wave,clamp(atan2(x,z),-.97,.97)*u,-.091+sin(t*5.87)*.125*min(1,stroke));
   belly.scale.y=1+.046*wave;
   tail.rotation.y=-.194+.292*sin(t*2.7)+.27*sin(t*11)*u;
   tail.rotation.x=-.094-.76*u-.219*sin(t*5.6)*u;
   eyes.scale.y=(t%3.78<.106?.1:.135+.865*u)*(1-.88*yawn);
   mouth.scale.y=.092+.906*max(yawn,clamp(sin((2.28-stroke)*7.2),0,1)*(stroke>1.8?1:0));
   for(let j=0;j<2;j++)ears[j].rotation.z=(j?1:-1)*(.19*(1-u)+.28*max(0,sin(14*t+j))*max(0,1-(t+j*1.1)%5));
 }
 return {update};
}