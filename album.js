'use strict';
// Pellicule privée dans le navigateur. Les clichés sont des images du canvas 3D.
// Aucune permission de webcam, aucun téléchargement avant l'action explicite PNG.
function AmberAlbum(){
 const max=12,photos=[],indexKey='amber-village-fond';
 let store=null,version=0,cover=null,saving=false,loading=true,problem='',detail=null;
 const large=document.getElementById('photoLarge'),image=large.querySelector('img');
 try{cover=Number(localStorage.getItem(indexKey))||null}catch{}
 function dbTask(mode,act){
   return new Promise((ok,no)=>{
     const tx=store.transaction('images',mode),req=act(tx.objectStore('images'));
     tx.oncomplete=()=>ok(req.result);tx.onabort=()=>no(tx.error);tx.onerror=()=>no(tx.error);
   });
 }
 function decode(record){
   return new Promise((ok,no)=>{
     const img=new Image(),url=URL.createObjectURL(record.blob);
     img.onload=()=>{
       URL.revokeObjectURL(url);
       const preview=document.createElement('canvas'),g=preview.getContext('2d');
       const scale=Math.min(1,600/Math.max(img.height,img.width));
       preview.width=Math.max(1,Math.round(img.width*scale));preview.height=Math.max(1,Math.round(img.height*scale));
       g.drawImage(img,0,0,preview.width,preview.height);
       const wall=document.createElement('canvas');wall.width=80;wall.height=124;
       const s=Math.max(wall.width/img.width,wall.height/img.height),ctx=wall.getContext('2d');
       ctx.imageSmoothingQuality='high';
       ctx.drawImage(img,(wall.width-img.width*s)/2,(wall.height-img.height*s)/2,img.width*s,img.height*s);
       ctx.fillStyle='#54244920';ctx.fillRect(0,0,wall.width,wall.height);
       ok({...record,preview,wall});
     };
     img.onerror=()=>{URL.revokeObjectURL(url);no(Error('Image illisible'))};img.src=url;
   });
 }
 async function load(){
   try{
     store=await new Promise((ok,no)=>{
       const req=indexedDB.open('amber-photographies',1);
       req.onupgradeneeded=()=>req.result.createObjectStore('images',{keyPath:'id'});
       req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error);req.onblocked=()=>no(Error('Stockage occupé'));
     });
     store.onversionchange=()=>{store.close();store=null;problem='Album de session';version++};
     const rows=await dbTask('readonly',s=>s.getAll());
     for(const row of rows.reverse()){
       try{photos.push(await decode(row))}
       catch{problem='Une photo est illisible'}
     }
   }catch{store=null;problem='Album de session'}
   finally{loading=false;version++}
 }
 load();
 async function add(sheet,place,frame){
   if(saving||loading)return 'Patiente un instant';
   if(photos.length>=max)return 'Album plein · 12 / 12';
   saving=true;
   try{
     const blob=await new Promise(ok=>sheet.toBlob(ok,'image/png'));
     if(!blob)throw Error('PNG');
     const record={id:Date.now(),place,frame,blob};
     const entry=await decode(record);
     if(store){
       try{await dbTask('readwrite',s=>s.add(record));entry.saved=true}
       catch{problem='Stockage indisponible'}
     }
     if(!entry.saved)entry.volatile=true;
     photos.unshift(entry);
     return entry.volatile?'Photo en mémoire pour cette session':'Dans l’album  ·  '+photos.length+' / '+max;
   }catch{return 'Capture indisponible'}
   finally{saving=false;version++}
 }
 function choose(id){
   cover=cover===id?null:id;
   try{localStorage.setItem(indexKey,String(cover||0))}
   catch{problem='Fond de session'}
   version++;
 }
 async function erase(entry){
   if(!entry||saving)return;
   saving=true;
   try{
     if(!entry.volatile)await dbTask('readwrite',s=>s.delete(entry.id));
     const i=photos.indexOf(entry);if(i!==-1)photos.splice(i,1);
     if(entry.id===cover)choose(cover);
   }catch{problem='Suppression impossible'}
   finally{saving=false;version++}
 }
 function save(entry){
   if(!entry)return;
   const a=document.createElement('a'),url=URL.createObjectURL(entry.blob);
   a.href=url;a.download='Amber-'+new Date(entry.id).toISOString().slice(0,19).replace(/:/g,'-')+'.png';a.click();
   setTimeout(()=>URL.revokeObjectURL(url),12000);
 }
 const caption=large.querySelector('strong'),nav=large.querySelectorAll('[data-dir]');
 const close=large.querySelector('.photoRetour'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let current=null,onTurn=null,drag=null;
 function hide(){
   if(!detail)return;
   URL.revokeObjectURL(detail);
   detail=current=drag=onTurn=null;
   image.removeAttribute('src');
   large.close();large.hidden=true;
 }
 function view(entry,browse,dir=0){
   if(!entry)return;
   if(detail)URL.revokeObjectURL(detail);
   current=entry;onTurn=browse;detail=URL.createObjectURL(entry.blob);
   image.alt='Amber · '+entry.place;
   image.onload=()=>{
     if(!detail||reduced.matches)return;
     image.getAnimations().forEach(a=>a.cancel());
     image.animate([{transform:'translateX('+dir*42+'px) scale(.93)'},{transform:'none'}],
       {duration:207,easing:'cubic-bezier(.18,.79,.25,1)'});
   };
   image.src=detail;
   caption.textContent=(photos.indexOf(entry)+1)+' / '+photos.length+'   ·   '+entry.place;
   nav.forEach(b=>b.hidden=photos.length<2);
   if(!large.open){large.hidden=false;large.showModal()}
 }
 function turn(dir){
   if(!current||photos.length<2)return;
   const next=photos[(photos.indexOf(current)+photos.length+dir)%photos.length];
   onTurn?.(dir);view(next,onTurn,dir);
 }
 nav.forEach(b=>b.addEventListener('click',()=>turn(Number(b.dataset.dir))));
 large.addEventListener('cancel',e=>{e.preventDefault();hide()});
 close.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button)return;
   drag={x:e.clientX,y:e.clientY};close.setPointerCapture(e.pointerId);
 });
 close.addEventListener('pointercancel',()=>{drag=null});
 close.addEventListener('click',e=>{
   const dx=drag?e.clientX-drag.x:0,dy=drag?e.clientY-drag.y:0;
   drag=null;
   if(e.detail&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))turn(dx<0?1:-1);
   else hide();
 });
 return {photos,add,save,choose,view,turn,hide,erase,max,get large(){return !!detail},
   get loading(){return loading},get saving(){return saving},get problem(){return problem},get version(){return version},
   get cover(){return cover},get wall(){return photos.find(v=>v.id===cover)?.wall}};
}

// Cadre commun à la prévisualisation et au PNG. La scène ne subit aucun étirement.
function AmberTirage(ctx,w,h,style,place,date){
 if(!style)return;
 const scale=Math.min(w,h)/420,W=w/scale,H=h/scale;
 ctx.save();ctx.scale(scale,scale);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
 const title=(s,x,y,sz,c,align='left',cap=290)=>{
   ctx.font=sz+'px Jersey, sans-serif';ctx.fillStyle=c;ctx.textBaseline='middle';ctx.textAlign=align;
   ctx.fillText(s,x,y,cap);
 };
 const stamp=date.toLocaleDateString('fr-FR',{year:'numeric',month:'2-digit',day:'2-digit'}).replaceAll('/','.');
 const ink='#40263f',ivory='#fff4d8';
 if(style===1){
   const red='#c13c50';
   for(const side of [0,1]){
     rect(0,side?H-12:0,W,13,ivory);rect(side?W-12:0,0,13,H,ivory);
   }
   rect(0,H-52,W,53,ivory);
   for(let j=7;j<W-14;j+=14)rect(j,H-6,9,3,(j-7)%28===0?red:'#428483');
   // Un timbre crénelé avec un sapin enneigé et son cachet.
   const x=W-85,y=21;
   ctx.save();ctx.translate(x,y);ctx.rotate(.079);
   for(let i=0;i<8;i++){rect(i*8,0,5,64,ivory);rect(0,i*8,64,5,ivory)}
   rect(3,3,56,56,red);rect(6,6,50,50,'#235469');rect(6,45,50,11,'#cae9e7');
   rect(28,38,5,11,'#833c48');
   for(let i=0;i<3;i++){
     const y=16+i*9;
     for(let j=0;j<4;j++){const r=4+j*3+2*i;rect(31-r,y+3*j,r*2,4,j<2?'#fffae7':'#4cb295')}
   }
   rect(29,8,4,10,'#ffc450');rect(26,11,10,4,'#ffc450');
   for(const [a,b] of [[15,14],[45,22],[10,32],[44,12],[23,22],[34,29],[26,33]])rect(a,b,3,3,ivory);
   ctx.restore();
   ctx.save();ctx.translate(x-6,y+48);ctx.rotate(-.179);ctx.strokeStyle='#49273b9e';ctx.lineWidth=1.6;
   for(const r of [20,24]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()}
   title('AMBER',0,0,12,'#49273bc9','center',37);
   for(let j=-1;j<2;j++){ctx.beginPath();for(let i=-66;i<0;i++)ctx.lineTo(i,8*j+2.35*Math.sin(i*.27));ctx.stroke()}
   ctx.restore();
   title(place,18,H-30,29,ink,'left',W-172);
   title(stamp,W-18,H-30,22,red,'right',134);
   for(const side of [-1,1]){
     const px=side===1?W-7:7;
     for(let i=24;i<H-66;i+=23)rect(px-1.5,i,3,11,i%2?red:'#428483');
   }
 }else if(style===3){
   // Les branches et les lampes suivent les coins, même en mode portrait.
   const pine='#143f47',leaf='#278465',light='#69be78',gold='#ffd164',red='#eb5154';
   for(const side of [-1,1]){
     ctx.save();ctx.translate(side===1?0:W,H);ctx.scale(side,1);
     for(let i=0;i<18;i++){
       const x=i*6,y=-9-Math.round(18*(1-i/18)**2);
       rect(x,y,7,17,pine);rect(x,y-4,4,8,i%3?leaf:light);
       if(i%4===0){rect(x+3,y-5,6,6,red);rect(x+4,y-5,2,2,ivory)}
     }
     for(const [x,h] of [[6,74],[37,47],[62,29]]){
       rect(x+1,-h,5,h,pine);
       for(let j=0;j<4;j++){
         const w=4+j*4,v=-h+j*h/6;
         rect(x+3-w,v,2*w,h/5,pine);rect(x+3-w,v,2*w,4,ivory);rect(x+3-w,v+4,w,3,leaf);
       }
     }
     ctx.restore()
   }
   for(let i=0;i<W;i+=3){
     const u=i/W,arc=Math.sin(u*Math.PI*4);
     rect(i,4+19*arc*arc,4,3,pine)
   }
   const n=Math.max(16,Math.round(W/105)*4);
   for(let i=0;i<n;i++){
     const u=(i+.5)/n,x=Math.round(u*W),y=Math.round(4+19*Math.sin(u*Math.PI*4)**2);
     const color=[gold,'#75eed7',red,ivory][i%4];
     rect(x-2,y,4,6,pine);rect(x-5,y+5,10,9,ink);rect(x-3,y+14,6,2,ink);
     rect(x-4,y+6,8,7,color);rect(x-2,y+13,4,2,color);rect(x-3,y+6,3,3,ivory);
   }
   for(const [dy,w] of [[-13,4],[-8,10],[-3,18],[2,10],[7,4]])rect(W/2-w/2,18+dy,w,5,gold);
   rect(W/2-2,14,4,8,ivory);
   const tw=Math.min(272,W-134);
   rect((W-tw)/2-5,H-32,tw+10,29,ink);rect((W-tw)/2-3,H-30,tw+6,25,gold);
   rect((W-tw)/2,H-28,tw,21,pine);
   title(place,W/2,H-17,21,ivory,'center',tw-16);
 }else{
   const edge='#271c33',perforation='#dacfbe';
   for(const j of [0,1]){
     rect(0,j?H-26:0,W,27,edge);
     for(let i=9;i<W-16;i+=24)rect(i,j?H-18:8,14,10,perforation);
     rect(j?W-6:0,0,7,H,edge);
   }
   const time=date.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
   for(const i of [1,0])title(stamp+'   '+time,W-19+i,H-45+i,20,i?ink:'#ffb456','right');
 }
 ctx.restore();
}

// Le carnet partage le canevas du téléphone, aussi bien dans la main que dans le HUD.
function AmberGalerie({ctx,rect,tile,text,pixel,glyph,button,album,handlers}){
 const navy='#232441',cream='#fff7dd',mint='#55dec4',warm='#ffcf59',rose='#ff8b89',plum='#4e304a';
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const dateFormat=new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'2-digit',year:'2-digit'});
 const symbols={
   phone:['.111111.','11....11','1.1111.1','1.1111.1','1.1111.1','1.1111.1','1.1111.1','1......1','1..11..1','.111111.'],
   download:['....11....','....11....','....11....','.1..11..1.','.11111111.','..111111..','...1111...','....11....','11......11','1111111111'],
   bin:['...1111...','1111111111','..........','.11111111.','.1.1..1.1.','.1.1..1.1.','.1.1..1.1.','.1.1..1.1.','.11....11.','..111111..'],
   zoom:['..1111....','.1....1...','1..11..1..','1.1111.1..','1..11..1..','1......1..','.1....11..','..1111.11.','........11','.........1'],
   tick:['........11','.......111','......111.','11...111..','111.111...','.11111....','..111.....'],
   sparkle:['...1...','...1...','..111..','1111111','..111..','...1...','...1...']
 };
 function emblem(name,x,y,scale,color){
   const rows=symbols[name];
   pixel(rows,x-rows[0].length*scale/2,y-rows.length*scale/2,scale,{1:color});
 }
 function action(x,y,w,h,caption,icon,color,press,enabled=true){
   const focus=button(x,y,w,h,()=>{if(enabled)press()})&&enabled;
   const top=y+(focus?-2:0),face=enabled?(focus?warm:color):'#ccbfbc';
   const cx=x+w/2,cy=top+h/2-1;
   tile(x,y+3,w,h,navy,7);tile(x,top,w,h+1,navy,7);
   tile(x+2,top+2,w-4,h-3,focus?'#d37539':color===mint?'#218486':color===rose?'#be5263':'#c9987f',6);
   tile(x+2,top+2,w-4,h-7,face,6);
   rect(x+8,top+3,w-16,2,'#ffffff95');
   const left=x+(w>200?29:19);
   if(icon==='camera')glyph('camera',left,cy,2);
   else emblem(icon,left,cy,2,navy);
   text(caption,cx+(w>200?6:11),cy,w>200?23:20,navy,'center',w-(w>200?80:40));
   if(focus&&w>200)emblem('sparkle',x+w-21,cy,2,cream);
 }
 function landscape(t){
   // Décor à pas de trois pixels, comme le timbre du mode carte postale.
   const snow='#fff6df',shade='#bbd9ed';
   rect(22,147,276,150,'#514f94');
   for(const [j,c] of ['#8167aa','#aa79b3','#e58aaa','#ffb382','#ffd486'].entries())rect(22,180+j*13,276,14,c);
   tile(220,173,38,38,'#ffecb4',10);
   for(const [x,y,a] of [[74,232,14],[134,248,14],[204,232,11],[266,240,15]]){
     for(let i=0;i<a;i++){
       const w=4+i*5,left=Math.max(22,x-w);
       rect(left,y+3*i-3*a,x-left,4,i<a*.43?snow:'#9081aa');
       rect(x,y+3*i-3*a,Math.min(w,298-x),4,i<a*.43?shade:'#655b91');
     }
   }
   rect(22,232,276,65,shade);rect(22,249,276,48,snow);
   for(const x of [51,247]){
     rect(x-17,222,34,25,'#934856');rect(x+5,219,7,28,'#542f4c');
     rect(x-12,230,10,9,'#ffcf57');rect(x-8,230,2,9,'#b56343');
     for(let i=0;i<6;i++)rect(x-4-i*4,207+i*3,8+i*8,4,i===5?'#cb6572':snow);
   }
   for(const [x,y] of [[90,213],[36,229],[211,226],[280,207],[72,245],[264,246]]){
     rect(x-3,y+15,6,17,plum);
     for(let j=0;j<3;j++)for(let i=0;i<5;i++){
       const w=3+i*3+j;rect(x-w,y+j*8+i*3-8,w*2,4,i<2?snow:i<4?'#328d87':'#205568');
     }
   }
   for(let j=0;j<24;j++)rect(26+(j*73)%266,151+(j*29+Math.floor(t/135))%135,3,3,cream);
   rect(115,255,90,6,shade);glyph('camera',160,218,6);
   for(const [x,y] of [[105,177],[208,197],[58,168]])emblem('sparkle',x,y,1+Number(Math.sin(t*.004+x)>.62),warm);
   text('Ta première photo',160,280,23,navy,'center');
 }
 function snapshot(img,x,y,w,h,crop=false){
   const k=(crop?Math.max:Math.min)(w/img.width,h/img.height);
   const a=Math.round(img.width*k),b=Math.round(img.height*k);
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
   rect(x,y,w,h,navy);ctx.imageSmoothingEnabled=true;
   ctx.drawImage(img,Math.round(x+(w-a)/2),Math.round(y+(h-b)/2),a,b);
   ctx.restore();
 }
 let moved=-1000,dir=1;
 function move(delta){dir=Math.sign(delta);moved=performance.now()}
 function draw(t,index,confirm,controls){
   const {browse,remove,cancel,erase,thumb}=controls;
   const arr=album.photos,n=arr.length,entry=arr[index];
   const u=reduced.matches?1:Math.max(0,Math.min(1,(t-moved)/218));
   const phase=reduced.matches?0:t;
   rect(0,33,320,495,navy);
   glyph('back',22,56,3,mint);text('Album',48,56,31,cream);
   for(let i=0;i<album.max;i++){
     rect(163+i*7,50,5,12,i<n?mint:'#575877');
     if(i<n)rect(163+i*7,50,5,3,'#b7fff1');
   }
   text(n+' / '+album.max,306,57,20,cream,'right',53);
   rect(0,78,320,328,'#f8e1c0');
   for(let j=0;j<28;j++)for(let i=j%2;i<27;i+=2)rect(i*12,78+j*12,12,12,'#f2d3b3');
   rect(0,78,320,3,'#ca987a');
   const available=handlers.photoAvailable();
   if(!confirm)action(13,87,294,43,available?'Prendre une photo':'Rends le ballon pour cadrer','camera',mint,handlers.openLens,available);
   else text('Photo '+(index+1)+'   ·   '+entry.frame,160,110,23,plum,'center');
   const selected=entry&&!confirm&&button(14,138,292,194,()=>album.view(entry,browse),browse);
   ctx.save();
   ctx.translate(Math.round(dir*36*(1-u)**3),-Math.round(4*Math.sin(u*Math.PI)));
   tile(14,144,292,192,'#b77f70',6);
   tile(13,138,294,194,selected?'#ca642c':plum,6);
   tile(15,140,290,190,selected?'#ffe786':cream,5);
   if(entry){
     snapshot(entry.preview,22,147,276,150);
     tile(264,262,29,30,navy,5);emblem('zoom',278,277,2,cream);
     if(album.cover===entry.id){tile(26,151,27,29,mint,4);emblem('phone',39,165,2,navy)}
     text(entry.place,23,314,21,plum,'left',180);
     text(dateFormat.format(entry.id),297,314,19,'#854958','right',87);
   }else{
     landscape(phase);
     text(album.loading?'Ouverture…':'Place de l’Étoile',160,314,21,plum,'center');
   }
   for(let j=0;j<6;j++)rect(130+j*10,134,10,11,j%2?'#ff8b85':'#ffb5a0');
   ctx.restore();
   rect(0,405,320,123,navy);
   for(let j=0;j<32;j++)rect(j*10,405,5,3,'#f2d3b3');
   if(!entry){
     for(let j=0;j<3;j++){
       tile(72+j*65,351,46,34,'#c79d85',5);
       tile(72+j*65,349,46,33,cream,5);
       emblem('sparkle',95+j*65,365,2,['#ed6a72','#1b998d','#eda337'][j]);
     }
     text('Ton carnet de souvenirs',160,435,25,mint,'center');
     text('Appuie sur P pour cadrer,',160,463,21,cream,'center');
     text('puis clique pour prendre la photo.',160,486,21,cream,'center');
   }else if(confirm){
     text('Supprimer ce cliché ?',160,369,27,plum,'center');
     text(album.cover===entry.id?'Le fond d’écran initial sera rétabli.':'Cette action est définitive.',160,435,20,cream,'center');
     action(10,457,147,42,'Garder','tick',mint,cancel);
     action(163,457,147,42,'Supprimer','bin',rose,erase);
   }else{
     const offset=Math.min(Math.max(0,index-2),Math.max(0,n-5));
     const samples=[];
     tile(45,342,230,43,navy,4);
     for(let i=0;i<23;i++){
       rect(48+10*i,344,5,3,cream);rect(48+10*i,380,5,3,cream);
     }
     for(let k=0;k<5;k++){
       const j=offset+k,x=49+k*45,hot=j===index;
       if(j>=n){rect(x,349,41,29,'#49455d');continue}
       if(hot){tile(x-3,344,47,39,warm,3);rect(x+14,341,13,4,warm)}
       snapshot(arr[j].preview,x,hot?347:350,41,hot?33:27,true);
       if(!hot)rect(x,350,41,27,'#27203c40');
       samples.push({x,j});
     }
     for(const d of [-1,1]){
       const x=d<0?6:277;
       const on=n>1&&button(x,340,37,48,()=>browse(d),browse);
       tile(x,346,37,39,n>1?plum:'#dcb290',6);
       tile(x+2,345,33,35,on?warm:cream,5);
       ctx.save();ctx.translate(x+18,363);ctx.scale(-d,1);glyph('back',0,0,3,n>1?navy:'#caa185');ctx.restore();
     }
     text((index+1)+' / '+n+'    ·    '+entry.frame,160,395,19,plum,'center',289);
     action(10,413,300,42,album.cover===entry.id?'Remettre le fond initial':'Utiliser en fond d’écran','phone',mint,()=>album.choose(entry.id));
     action(10,461,147,41,'Exporter PNG','download',cream,()=>album.save(entry));
     action(163,461,147,41,'Supprimer','bin',rose,remove);
     for(const cell of samples){
       if(thumb(cell.x,cell.j)&&cell.j!==index){
         rect(cell.x,348,41,3,mint);rect(cell.x,376,41,3,mint);
         rect(cell.x,350,2,27,mint);rect(cell.x+39,350,2,27,mint);
       }
     }
   }
   const note=entry?.volatile?'Photo conservée pour cette session':album.problem||'Sur cet appareil';
   text(note,160,516,18,'#e1d3ee','center',295);
 }
 return {draw,move,get animating(){return !reduced.matches&&performance.now()-moved<230}};
}
