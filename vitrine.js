'use strict';
// Both the freestanding selector and the floating tags use the same pixel sprites.
const AmberRackArt=(()=>{
 const ink='#49243e',rose='#cb3956',cream='#fff7e2',shadow='#a63b54';
 const sprites={
   V:['...............','#######.#######','#oooo#####oooo#','#oo..o###oo..o#','.o...o...o...o.','.ooooo...ooooo.','..ooo.....ooo..'],
   P:['.oooo..........','.o##o..........','.o###oo........','.oooo##oo......','.oooooo##oooo..','.ooooooooooo#o.','#ooooooooooooo#','###############'],
   C:['....ooooooo....','..ooooooooooo..','.###oooooo###o.','.oo###oo###ooo.','ooooo####oooooo','ooooo######oooo','.oo###oooo###o.','.###oooooooooo.','..ooooooooooo..','....ooooooo....']
 };
 function glyph(a,cat,x,y,s,outer,trim){
   const lines=sprites[cat];
   for(let v=0;v<lines.length;v++)for(let u=0;u<15;u++){
     const ch=lines[v][u];if(ch==='.')continue;
     a.fillStyle=ch==='#'?trim:outer;a.fillRect(x+(u-7)*s,y+(v-Math.floor(lines.length/2))*s,s,s);
   }
 }
 function panel(a,x,y,w,h,r,col){
   a.fillStyle=col;
   const k=Math.round(r*.42);
   a.fillRect(x+r,y,w-2*r,h);a.fillRect(x,y+r,w,h-2*r);a.fillRect(x+k,y+k,w-2*k,h-2*k);
 }
 function txt(a,s,x,y,fs,col,w){
   a.textBaseline='middle';a.textAlign='center';a.font=fs+'px Jersey,monospace';a.fillStyle=col;a.fillText(s,x,y,w);
 }
 function arrows(a,x,y,dir,scale,col){
   a.fillStyle=col;
   for(let i=-3;i<=3;i++)a.fillRect(x+dir*(1-Math.abs(i))*scale-scale,y+scale*i,scale*2,scale);
 }
 function board(a,cat,page,active){
   a.clearRect(0,0,512,158);
   panel(a,0,0,512,158,20,shadow);panel(a,5,6,502,146,17,'#ffdbc1');
   panel(a,8,11,496,137,15,cream);
   for(const d of [-1,1]){
     const x=256+d*212;
     panel(a,x-27,36,54,78,10,'#b73954');panel(a,x-27,32,54,74,10,'#ff896f');
     panel(a,x-20,34,40,4,0,'#ffd9b2');arrows(a,x,66,d,7,ink);
   }
   glyph(a,cat,116,60,5,rose,ink);
   txt(a,AmberCatalogue.categories[cat],293,66,79,ink,248);
   const count=AmberCatalogue.pageCount(cat);
   for(let i=0;i<count;i++){
     const x=256+(i-(count-1)/2)*39;
     panel(a,x-10,111,20,20,6,i===page?rose:'#edb79a');
     if(i===page)panel(a,x-5,113,9,5,0,'#fff8c4');
   }
   if(active){
     panel(a,367,94,49,46,9,ink);panel(a,371,97,41,37,5,'#ffda68');
     txt(a,'E',391,116,40,ink,34);
   }
 }
 function tag(a,info){
   const f=info.slot,item=f.item;
   const box=(...args)=>panel(a,...args),label=(...args)=>txt(a,...args);
   box(12,0,488,175,25,ink);box(18,6,476,161,19,'#b62d50');
   box(18,5,476,149,18,'#ff8777');box(21,27,470,104,10,'#ef5662');
   box(36,6,440,4,0,'#ffd8b3');
   glyph(a,f.cat,57,43,4,cream,shadow);
   const name=item?item.name:'Collection';
   label(name,247,50,53,shadow,306);label(name,247,46,53,'#fffbe6',306);
   box(410,21,67,44,13,shadow);label(info.page,444,45,38,cream,62);
   box(25,77,462,82,13,'#eca77d');box(25,75,462,78,13,cream);
   for(const d of [-1,1]){
     const x=256+d*190;
     box(x-32,84,64,63,12,'#cd8667');box(x-32,82,64,58,12,'#ffd4af');
     box(x-23,84,46,4,0,'#fff9e0');arrows(a,x,108,d,6,ink);
   }
   if(item){
     const tone=AmberCatalogue.colors[item.tier];
     box(129,84,256,61,14,ink);
     a.save();a.translate(357,115);a.rotate(Math.PI/4);box(-11,-11,22,22,1,tone);box(-8,-8,6,6,0,'#fffbee');a.restore();
   }
   const x=item?141:118;
   box(x,92,50,48,9,'#de8355');box(x,89,50,45,9,'#ffda68');
   box(x+7,90,36,3,0,cream);label('E',x+25,114,42,ink,42);
   if(info.price!=null){
     label(String(info.price),245,117,54,info.short?'#ff7376':'#fff',92);
     box(299,98,31,37,8,'#ce6422');box(300,96,29,33,7,'#ffb323');
     box(306,99,16,4,0,'#fffcad');box(304,103,4,12,0,'#ffed91');box(313,106,5,14,0,'#d67522');
   }else if(item)label(info.verb,263,117,42,cream,126);
   else label('Page suivante',290,117,44,ink,213);
 }
 return {board,tag,panel,txt};
})();
// The signs belong to the scene. Doors and curtains have a fixed outward normal.
function AmberVitrine(T,kit,scene,camera,renderer){
 const {group,ball,cylinder,light,star,part,batch}=kit;
 const {PI,sin,cos,min,max,tan}=Math,{clamp}=SnowMotion;
 const world=group(scene),badge=group(),bust=group(badge),plate=group(badge);
 const models=new Map();
 for(const [color,r,z] of [[0x301c32,1,-1.03],[0xff7c70,.95,-.997],[0xffedce,.865,-.967]]){
   cylinder(plate,light(color),0,0,z,r,.038,1,20).rotation.x=PI/2;
 }
 for(let d of [-1,1])star(plate,light(0xef6163),.704*d,.395*d,-.858,.097);
 batch(plate);
 function model(item){
   if(!models.has(item.id)){
     const g=group();
     if(item.cat==='V'){
       ball(g,0xe7a977,0,0,0,.55,.49,.468);
       if(item.n)g.add(part(item));else for(let s of [-1,1])ball(g,0x293853,s*.215,-.029,.433,.075,.123,.039);
       g.scale.setScalar(item.n===10?.72:item.n===32?.886:1.04);
     }else if(item.cat==='C'){
       const cloth=part(item);cloth.position.y=-.379;g.add(cloth);g.scale.setScalar(1.323);
     }else{
       const shoe=part(item);shoe.position.set(0,-.17,-.045);g.add(shoe);
       g.scale.setScalar([18,19].includes(item.n)?1.21:item.n===30?1.544:2.097);
     }
     models.set(item.id,batch(g));
   }
   return models.get(item.id);
 }
 function pose(target,item,t){
   target.rotation.set(item.cat==='P'?.262:.076,(item.cat==='P'?-.847:item.id==='V10'?-.851:0)+sin(t*1.603)*.568,.034*cos(t*2.7));
 }
 // Thumbnails come from the same shapes as the wearable items. Render only
 // unseen pieces, at most two per frame. Never create an extra WebGL context.
 const studio=new T.Scene(),lens=new T.OrthographicCamera(-.857,.857,.857,-.857,.02,16);
 const key=new T.DirectionalLight(0xfff1de,2.035);key.position.set(-4,7,5);lens.position.z=5;
 studio.add(new T.HemisphereLight(0xfff4e3,0xffcbce,1.885),key);
 const sample=group(studio),thumbs=new Map(),queue=[],size=80,rgba=new Uint8Array(size*size*4);
 let target;
 function thumbnail(item){
   const tile=document.createElement('canvas');tile.width=tile.height=size;
   if(thumbs.has(item.id))tile.getContext('2d').drawImage(thumbs.get(item.id),0,0);
   else queue.push({item,tile});
   return tile;
 }
 function flush(){
   if(!renderer.setRenderTarget)return;
   for(let j=0;j<2&&queue.length;){
     const {item,tile}=queue.shift();if(tile.isConnected===false)continue;
     const ctx=tile.getContext('2d');
     if(thumbs.has(item.id)){ctx.drawImage(thumbs.get(item.id),0,0);continue}
     j++;
     if(!target){
       target=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
       target.texture.colorSpace=T.SRGBColorSpace;
     }
     const m=model(item),parent=m.parent,previous=renderer.getRenderTarget();
     const bg=new T.Color(),alpha=renderer.getClearAlpha(),update=renderer.shadowMap.needsUpdate;
     renderer.getClearColor(bg);sample.add(m);pose(sample,item,item.cat==='P'?-.182:.205);
     try{
       renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(studio,lens);
       renderer.readRenderTargetPixels(target,0,0,size,size,rgba);
       const image=ctx.createImageData(size,size);
       for(let row=0;row<size;row++)image.data.set(rgba.subarray(row*size*4,(row+1)*size*4),(size-row-1)*size*4);
       ctx.putImageData(image,0,0);thumbs.set(item.id,tile);
     }finally{
       sample.remove(m);parent?.add(m);renderer.setRenderTarget(previous);renderer.setClearColor(bg,alpha);renderer.shadowMap.needsUpdate=update;
     }
   }
 }
 const sheet=document.createElement('canvas');sheet.width=512;sheet.height=196;
 const ctx=sheet.getContext('2d'),texture=new T.CanvasTexture(sheet);
 texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
 const paper=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture,alphaTest:.14,transparent:true,depthWrite:false,side:T.DoubleSide}));
 world.add(paper,badge);paper.renderOrder=10;world.visible=badge.visible=false;
 const ink='#351f37',ivory='#fff4d8',gold='#ffd056',teal='#143e40';
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function cut(x,y,w,h,c,d=7){
   rect(x+d,y,w-2*d,h,c);rect(x,y+d,w,h-2*d,c);
   rect(x+3,y+3,w-6,h-6,c);
 }
 function text(s,x,y,size,color,w=470){
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=size+'px Jersey,monospace';ctx.fillStyle=color;
   ctx.fillText(s,x,y,w);
 }
 function draw(info){
   const f=info.slot;
   ctx.clearRect(0,0,512,196);
   if(f.cat)AmberRackArt.tag(ctx,info);
   else if(info.crop){
     const {panel,txt}=AmberRackArt;
     const g=info.crop.grade;
     panel(ctx,36,3,440,169,22,ink);panel(ctx,43,9,426,154,16,g.dark);
     panel(ctx,43,8,426,143,14,g.color);panel(ctx,58,9,396,6,0,g.light);
     txt(ctx,info.crop.name,166,49,43,ink,222);
     panel(ctx,284,21,173,51,9,g.dark);
     txt(ctx,g.name+' '+g.label,371,48,30,ivory,157);
     panel(ctx,51,78,410,77,12,ivory);panel(ctx,60,85,58,65,10,'#c77337');
     panel(ctx,60,83,58,59,9,gold);txt(ctx,'E',89,115,53,ink,53);
     txt(ctx,'Récolter',215,118,51,ink,181);
     panel(ctx,314,86,138,61,10,teal);txt(ctx,'+'+info.crop.price,363,119,42,ivory,83);
     panel(ctx,409,99,31,37,8,'#ce6422');panel(ctx,410,97,29,33,7,'#ffb323');
     rect(416,100,16,5,'#fffcad');rect(414,105,4,12,'#ffed91');rect(423,107,5,14,'#d67522');
   }else{
     cut(72,58,368,106,ink,13);cut(78,64,356,89,gold,9);cut(82,68,348,81,teal);
     cut(100,78,59,61,ivory);text('E',130,111,52,ink);
     text(info.label,290,111,59,ivory,232);
   }
   for(let i=0;i<5;i++){rect(224+i*6,164+i*6,64-12*i,6,ink);rect(233+i*5,160+i*6,46-10*i,6,info.crop?.grade.color||gold)}
   texture.needsUpdate=true;
 }
 let live=null,age=0,styleKey='',modelID='',swapAge=0,selector=null;
 const nearPoint=new T.Vector3(),point=new T.Vector3(),ray=new T.Raycaster(),uv=new T.Vector2();
 const ease=u=>u*u*(3-2*u);
 function openItem(item,t){
   if(!item){badge.visible=false;modelID='';return}
   if(modelID!==item.id){
     bust.clear();bust.add(model(item));modelID=item.id;swapAge=0;
   }
   badge.visible=true;pose(bust,item,t);
 }
 function clear(){if(selector)selector.closest=false;selector=null;age=0;world.visible=badge.visible=false;live=null;styleKey=modelID=''}
 function update(info,fitting,dt,t){
   if(fitting){clear();flush();return}
   if(info?.slot.panel){
     if(selector!==info.slot){clear();selector=info.slot}
     const dx=camera.position.x-selector.x,dz=camera.position.z-selector.z;
     selector.closest=true;
     selector.height=1.031*clamp((Math.hypot(dx,dz)-2.5)/1.94,0,1);
     selector.facing=Math.atan2(dx,dz)-selector.rot;
     return;
   }
   if(selector)clear();
   if(!info&&(!live||!world.visible)){clear();return}
   if(info){
     if(!live||live.slot!==info.slot){age=0;styleKey=''}
     live=info;
   }
   age=clamp(age+dt*(info?4.65:-7.1),0,1);
   if(age===0){clear();return}
   if(live.key!==styleKey){styleKey=live.key;draw(live)}
   const f=live.slot,isItem=!!f.item;
   const lift=f.lift??(isItem?f.y+1.846:f.kind==='page'?(f.index!=null?f.y+1.53:2.182):f.kind==='booth'?2.535:f.y+2.334);
   point.set(f.x,lift,f.z);
   if(f.kind==='enter'){point.x-=sin(f.angle)*.169;point.z-=cos(f.angle)*.169}
   if(f.kind==='exit')point.z-=.253;
   const wall=f.flat||f.kind==='booth'||f.kind==='enter'||f.kind==='exit';
   if(wall){
     const depth=Math.hypot(camera.position.x-point.x,camera.position.z-point.z);
     point.y-=clamp((3.86-depth)/1.53,0,1)*(f.kind==='booth'?.747:.582);
   }
   // À quelques centimètres des vitres, conserver une taille lisible et le
   // contact avec le plan du battant sans masquer le centre de l’image.
   if(wall&&f.garden){
     const horizontal=f.kind==='enter'?'z':'x',normal=horizontal==='z'?'x':'z';
     const depth=Math.abs(camera.position[normal]-point[normal]);
     const near=clamp((2.46-depth)/1.63,0,1);
     const side=camera.position[horizontal],limit=depth*camera.aspect*.217;
     point[horizontal]+=near*(clamp(point[horizontal],side-limit,side+limit)-point[horizontal]);
     point.y+=near*(camera.position.y+depth*.045-point.y);
   }
   const d=camera.position.distanceTo(point);
   const screen=2*d*tan(camera.fov*PI/360);
   let w=clamp(screen*min(.392,.562*camera.aspect),f.garden?.054:.91,isItem?3.322:3.039);
   if(f.kind==='loan')w*=.817;
   const e=ease(age);
   world.visible=true;world.position.copy(point);
   world.position.y+=w*.183+(f.garden?min(1,w):1)*(.047*sin(t*3)-.293*(1-e));
   if(f.office){
     // À la première personne, ancrer l'étiquette au haut du pupitre même
     // quand le haut de l'écran est sorti du champ de vision.
     camera.updateMatrixWorld();
     nearPoint.copy(world.position).applyMatrix4(camera.matrixWorldInverse);
     const depth=-nearPoint.z;
     if(depth>.065&&depth<4.2){
       const half=depth*tan(camera.fov*PI/360);
       const strength=clamp((4.2-depth)/1.35,0,1);
       w=min(w,half*min(.87,1.22*camera.aspect));
       nearPoint.y+=strength*(min(nearPoint.y,half*.693)-nearPoint.y);
       const limit=half*camera.aspect*.59;
       if(f.kind!=='sit')nearPoint.x+=strength*(clamp(nearPoint.x,-limit,limit)-nearPoint.x);
       const ratio=1-min(.36,depth*.455)/depth;
       nearPoint.multiplyScalar(ratio);w*=ratio;
       world.position.copy(nearPoint).applyMatrix4(camera.matrixWorld)
     }
   }
   const rocket=f.kind==='rocket';
   if(live.crop||f.kind==='loan'||f.kind==='can'||rocket){
      // Décoller le papier des pétales et de l’objet tendu en vue subjective.
      camera.updateMatrixWorld();
      nearPoint.copy(world.position).applyMatrix4(camera.matrixWorldInverse);
      const depth=-nearPoint.z;
      if(depth>.04&&(depth<4.326||live.crop||rocket)){
        const half=depth*tan(camera.fov*PI/360);
        w=min(w,half*min(.874,1.19*camera.aspect));
        nearPoint.y=min(nearPoint.y,half*(rocket?.717:.64));
        if(live.crop&&f.third)nearPoint.y=max(nearPoint.y,half*.289);
        const ratio=1-min(live.crop?.736:.36,depth*.54)/depth;
        nearPoint.multiplyScalar(ratio);w*=ratio;
        world.position.copy(nearPoint).applyMatrix4(camera.matrixWorld);
      }
    }
    if(wall)world.rotation.set(0,f.flat?f.angle:f.kind==='booth'?0:f.kind==='exit'?PI:f.angle+PI,0);
   else world.quaternion.copy(camera.quaternion);
   const solid=live.crop||f.office;
   world.scale.setScalar(w*((solid?e:.59+.41*e)+.053*sin(PI*age)));
   // Dans la portée de l’action, les feuilles suspendues et les pétales ne
   // doivent pas masquer la touche sur l’objet tendu ou la récolte.
   paper.material.depthTest=!(live.crop||f.kind==='loan'||rocket);
   paper.material.opacity=solid?1:e;paper.position.set(isItem?.066:0,0,0);paper.scale.set(1,.383,1);
   openItem(f.item,t);swapAge+=dt;
   if(isItem){
     badge.position.set(-.604,.019,.053);badge.scale.setScalar(.173*e*(.71+.29*ease(min(1,swapAge*5.2))));badge.lookAt(camera.position);
   }
 }
 function hit(x,y){
   if(!selector&&(!world.visible||!live||age<.43))return '';
   uv.set(x/innerWidth*2-1,1-y/innerHeight*2);
   camera.updateMatrixWorld();ray.setFromCamera(uv,camera);
   if(selector){
     selector.panel.updateWorldMatrix(true,false);
     const hit=ray.intersectObject(selector.panel,false)[0]?.uv;
     if(!hit)return '';
     return hit.x<.18?'ArrowLeft':hit.x>.82?'ArrowRight':'KeyE';
   }
   world.updateMatrixWorld();
   const p=ray.intersectObject(paper,false)[0]?.uv;
   if(!p||p.y<.13)return '';
   if(live.slot.cat&&p.y<.615){if(p.x<.2)return 'ArrowLeft';if(p.x>.8)return 'ArrowRight'}
   if(live.crop)return p.x>.07&&p.x<.93?'KeyE':'';
   if(!live.slot.cat&&(p.x<.145||p.x>.855||p.y>.713))return '';
   return 'KeyE';
 }
 return {update,hit,clear,thumbnail,world,badge};
}
