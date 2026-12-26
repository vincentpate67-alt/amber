'use strict';
// L’écran du téléphone lit la même horloge que le jardin. Aucune action sur le solde.
function AmberPoche({ctx,rect,tile,text,pixel,glyph,button,plantation}){
 const dark='#173c40',ink='#48293b',milk='#fff8d7',sun='#ffce52',green='#187662';
 const palette={1:'#254137',2:'#5ca335',3:'#aeed4a',4:'#fff8d6',5:'#ffb23e',6:'#ba5132',7:'#f27850',8:'#fff',9:'#372435'};
 const pot=['..........1111','.........12231','........122331','11111...12331.','123321.12211..','.123321121....','..1112211.....','.....121......','..1111111111..','..1754444571..','..1111111111..','...17655661...','...16777661...','....111111....'];
 const herb={
   small:['..........','..........','......333.','..23.232..','...222....','....2.....','....2.....','...665....'],
   ortie:['....32....','..3.23.3..','..232232..','...3232...','.33.23.32.','..232232..','...2222...','....22....'],
   sauge:['...8......','..ab...a..','..ba..ab..','..ab..ba..','..2...ab..','.332..22..','..223223..','...2223...'],
   trefle:['...33.33..','...22332..','.33223233.','.32233223.','..322332..','..232223..','..33.233..','.....2....'],
   orchidee:['.....a..a.','....aabbba','.bb..b54a.','aabaabbba.','.45ab2.a..','.bb.a233..','..2.232...','...2222...'],
   belladone:['....2.22..','..22222a2.','.2a.22abb.','.ab.23bbb.','abb.23.b..','.b3222323.','..22.2.b9.','...9b2.9..'],
   mandragore:['....45....','..332.33..','...2222...','...5555...','..55aa5a..','.659559a5.','..a599aa..','..66..66..'],
   perce:['..22..22..','.24.22.42.','.48422484.','..8.22a8a.','..a.22....','.32.22.23.','..322223..','...2222...']
 };
 const colors={sauge:['#dc9fff','#864ec3'],orchidee:['#ff7ac4','#e43175'],belladone:['#b164ef','#693995'],perce:['#91edff','#3988c1'],mandragore:['#e7832e','#bf6c35']};
 function icon(x,y,t){
   pixel(pot,x-21,y-22,3,palette);
   const count=plantation.data.beds.filter(b=>b&&!Herbier.remaining(b,t)).length;
   if(count){
     tile(x+13,y-35,25,24,ink);tile(x+15,y-33,21,20,'#f34d42',5);
     text(count,x+25,y-22,21,'#fff','center');
   }
 }
 // Même orientation que la vue depuis le salon. Les cases 1 à 3 sont au premier plan.
 const at=i=>6-3*Math.floor(i/3)+i%3;
 // Quand des plantes sont prêtes, passer de l'une à l'autre. Sinon
 // présenter les prochains carrés dans l'ordre de fin de pousse.
 function ordered(beds){
   const order=[];
   for(let j=0;j<beds.length;j++)if(beds[j])order.push(j);
   return order.sort((a,b)=>beds[a].end-beds[b].end||a-b);
 }
 function selected(){
   date=false;
   return at(ordered(plantation.data.beds)[0]??0);
 }
 let date=false;
 function draw(t,cursor,select){
   const now=Date.now(),beds=plantation.data.beds,chosen=at(cursor),bed=beds[chosen];
   const order=ordered(beds),populated=order.length;
   let count=0,total=0;
   for(const j of order){
     if(Herbier.remaining(beds[j],now))break;
     total+=Herbier.crop(beds[j]).price;
     count++;
   }
   rect(0,33,320,495,dark);
   rect(0,33,320,54,green);rect(0,85,320,2,'#113c3a');
   glyph('back',22,58,3,milk);text('Jardin',51,58,33,milk);
   rect(0,87,320,272,'#b4d664');
   for(let j=0;j<39;j++){
     const x=5+(j*53)%312,y=92+(j*97)%266;
     rect(x,y,5,4,j%3?'#98c252':'#e2ed90');
   }
   for(let i=0;i<9;i++){
     const j=at(i),b=beds[j],x=10+(i%3)*102,y=95+Math.floor(i/3)*86;
     const on=button(x,y,96,81,()=>{date=cursor===i?!date:false;select(i)});
     const grade=b&&Herbier.crop(b).grade;
     const hot=cursor===i,ready=b&&!Herbier.remaining(b,now),f=b?Herbier.progress(b,now):0;
     tile(x,y+3,96,77,hot?ink:'#5c6430',6);
     tile(x,y,96,77,hot?'#ffeb64':on?milk:'#94583b',6);
     tile(x+4,y+4,88,69,grade?grade.color:hot?'#fff5b9':'#eab26b',4);
     tile(x+8,y+7,80,62,b?'#7b4734':'#9d6342',3);
     for(let k=0;k<5;k++)rect(x+10+k*16,y+11,8,50,b?'#894f39':'#aa6c49');
     tile(x+6,y+6,21,21,hot?ink:'#6d3e2e',3);text(j+1,x+16,y+17,19,milk,'center');
     if(!b){text('Libre',x+48,y+47,20,'#ffe8b1','center');continue}
     const [a,bd]=colors[b.id]||['#fff','#ffca6c'];
     pixel(f<.21?herb.small:herb[b.id],x+28,y+12+Math.round(Math.sin(t*.005+i)*1.1),4,{...palette,2:'#68b63e',a,b:bd});
     if(ready)pixel(['..1..','..1..','11a11','..1..','..1..'],x+69,y+11,3,{1:grade.color,a:'#fff'});
     tile(x+16,y+46,64,21,grade.dark,4);
     text(ready?'100 %':Math.floor(f*100)+' %',x+48,y+57,19,milk,'center');
     if(!ready&&f>0)rect(x+18,y+66,60*f,3,grade.color);
   }
   // Les neuf premiers boutons correspondent toujours aux flèches du clavier.
   const hover=populated&&button(180,39,133,40,()=>{
     const n=count||populated,index=order.indexOf(chosen);
     date=false;
     select(at(order[index<0||index>=n-1?0:index+1]));
   });
   const label=count?count+(count>1?' prêtes':' prête'):populated+' / 9 semés';
   tile(181,42,128,35,'#0e513e',5);
   tile(181,40,128,34,hover?milk:dark,5);
   const accent=hover?dark:count?sun:'#9bebb3';
   text(label,populated?235:245,58,23,accent,'center',99);
   if(populated)pixel(['1..','11.','.11','11.','1..'],290,50,3,{1:accent});
   rect(0,356,320,4,'#80a94c');
   tile(8,368,304,150,milk,7);tile(16,377,33,30,green,5);
   text(chosen+1,32,394,24,milk,'center');
   text(bed?Herbier.byId[bed.id].name:'Carré libre',58,394,27,dark,'left',244);
   if(bed){
     const crop=Herbier.crop(bed),grade=crop.grade;
     const ms=Herbier.remaining(bed,now),end=new Date(Math.ceil(bed.end/1000)*1000);
     const stamp=(end.toDateString()===new Date(now).toDateString()?'À ':'Demain à ')+end.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
     const countdown=date?stamp:Herbier.clock(ms);
     tile(17,413,286,54,dark,5);
     tile(22,418,107,44,grade.color,4);
     text(grade.name,76,431,21,ink,'center',100);
     text(grade.label,76,450,18,ink,'center',90);
     text(ms?countdown:'À récolter !',216,442,date&&ms?23:30,ms?milk:sun,'center',160);
     text('Récolte  '+crop.price+' pièces',21,492,21,ink,'left',155);
     if(ms){
       const on=button(179,471,130,45,()=>{date=!date;select(cursor)});
       tile(182,476,118,32,on?sun:'#bfe58e',5);
       text(date?'Voir le délai':'Voir l’heure',241,493,20,dark,'center',112);
     }else if(count>1){
       tile(182,476,118,32,'#ffe294',5);
       text('Total  '+total,241,493,20,dark,'center',111);
     }else text('Chez Antoine',298,492,19,green,'right',116);
   }else{
     text('Demande des graines à Antoine.',160,439,23,green,'center',276);
     text('Il sème dans le premier carré libre.',160,472,20,ink,'center',279);
   }
 }
 return {draw,icon,selected};
}
