'use strict';
// Cartels en volume. On dessine une texture seulement si son contenu a changé.
// La mise en page tient compte de la perspective sans épingler une plante au bord de l’écran.
function AmberParcelles(T,scene,camera,avatar){
 const {panel,txt}=AmberRackArt,{sin,cos,min,max,abs,hypot,PI}=Math,{clamp,damp}=SnowMotion;
 const ink='#40263e',paper='#fff6dc';
 const sheet=new T.PlaneGeometry(1,1),v=new T.Vector3(),labels=[],boxes=[],pin={},head={};
 function card(w,h){
   const image=document.createElement('canvas');image.width=w;image.height=h;
   const ctx=image.getContext('2d'),texture=new T.CanvasTexture(image);
   texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
   const m=new T.Mesh(sheet,new T.MeshBasicMaterial({map:texture,alphaTest:.07,transparent:true,depthWrite:false,fog:false}));
   m.visible=false;m.renderOrder=8;scene.add(m);return {ctx,texture,m};
 }
 function make(){
   const tag=card(288,240);
   tag.age=0;tag.stamp='';tag.offset=0;
   return tag;
 }
 function hide({tag}){
   tag.m.visible=false;tag.age=0;tag.stamp='';tag.offset=0;
 }
 function draw(c,percent,timer,cool,focus){
   const {ctx:a,texture}=c.tag;
   const g=c.grade,ready=c.ready,high=!!timer,y=high?5:69;
   const box=(...args)=>panel(a,...args),text=(...args)=>txt(a,...args);
   a.clearRect(0,0,288,240);
   a.save();a.translate(0,48);
   // Même découpe de coins et même liseré que les étiquettes des mannequins.
   box(116,155,56,17,0,ink);box(129,172,30,10,0,ink);box(138,182,12,8,0,ink);
   box(130,152,28,16,0,g.dark);
   // Le fanion reste lisible sur une plante mûre ou sous l’arrosoir.
   box(14,y-46,260,76,16,ink);box(21,y-39,246,52,10,g.dark);
   text(g.name,107,y-17,37,paper,159);
   text(g.label,225,y-17,32,g.light,73);
   box(3,y,282,164-y,22,ink);
   box(10,y+6,268,151-y,16,g.dark);
   box(10,y+6,268,143-y,16,g.color);
   box(24,y+7,240,6,0,focus?paper:g.light);
   if(high){
     box(18,84,252,63,11,paper);
     text(timer,144,118,51,ink,222);
     box(31,143,226,8,0,'#dfa46e');
     if(cool){
       const w=Math.round(226*cool/24);
       box(31,140,w,12,0,'#1787a4');box(31,140,w,6,0,'#69eff6');
     }
   }else if(!ready){
     box(32,138,224,12,5,g.dark);
     if(percent>0)box(34,139,Math.max(4,Math.round(220*percent/100)),8,3,'#f9ffb6');
   }
   const cy=y+(ready?46:41);
   if(ready){
     for(const i of [-2,-1,0,1,2])box(50-7*(2-abs(i)),cy+i*10-5,9+14*(2-abs(i)),10,0,ink);
     box(51,cy-7,8,14,0,g.light);
   }else if(cool){
     box(45,cy-24,9,47,0,ink);box(37,cy-13,25,34,0,ink);
     box(30,cy-1,39,19,0,ink);box(36,cy,27,15,0,'#42e4fc');box(43,cy-9,13,27,0,'#42e4fc');
     box(38,cy+2,7,9,0,paper);
   }else{
     box(49,cy+1,8,20,0,g.dark);box(28,cy-10,23,14,0,g.dark);
     box(37,cy-5,15,14,0,g.dark);box(53,cy-17,25,15,0,g.dark);
     box(53,cy-6,14,10,0,g.dark);box(56,cy-17,17,6,0,'#e4ff91');
   }
   text(percent+' %',166,cy+4,ready?77:71,ink,172);
   a.restore();texture.needsUpdate=true;
 }
 // Une seule économie de temps peut être affichée pendant un versement.
 const gain=card(192,75);
 gain.m.renderOrder=11;
 function saved(c,t,world){
   if(gain.value!==c.gain){
     const a=gain.ctx;a.clearRect(0,0,192,75);
     panel(a,0,0,192,75,15,ink);panel(a,6,5,180,61,11,'#75e7ff');
     panel(a,17,6,158,5,0,'#ecffff');
     txt(a,'−'+c.gain+' s',96,39,62,ink,167);
     gain.texture.needsUpdate=true;gain.value=c.gain;
   }
   const u=clamp((t-c.savedAt)/1.355,0,1);
   const m=gain.m,w=.76*c.w*world*(.56+.44*min(1,u*7)+.106*sin(PI*min(1,u*6)));
   m.visible=true;m.quaternion.copy(camera.quaternion);m.scale.set(w,.391*w,1).multiplyScalar(min(1,(1-u)*4));
   m.position.copy(c.tag.m.position);
   v.copy(m.position).project(camera);
   const screenY=(1-v.y)*innerHeight*.5;
   if(screenY<.59*c.h+64){
     // En contre-plongée le gain sort à côté du cartouche et reste lisible.
     m.translateX((v.x>0?-1:1)*(.94*c.w+7+u*8)*world);
     m.translateY(min(screenY-18,u*21)*world);
   }else m.translateY((.59*c.h+10+u*31)*world);
 }
 function update(cells,p,t,dt,enabled,index,sign,target,beds,cool){
   labels.length=boxes.length=0;gain.m.visible=false;
   if(!enabled||p.z> -4.92){for(const c of cells)hide(c);return}
   camera.updateMatrixWorld();
   const w=innerWidth,h=innerHeight,unit=2*Math.tan(camera.fov*PI/360)/h,now=Date.now();
   // Conserver la silhouette d’Amber libre quand le mur rapproche la caméra.
   if(avatar.root.visible){
     avatar.head.getWorldPosition(v).applyMatrix4(camera.matrixWorldInverse);
     const px=1/(max(.51,-v.z)*unit);
     head.px=w*.5+v.x*px;head.w=1.28*px;
     head.top=h*.5-(v.y+.716)*px;head.bottom=h;
     boxes.push(head);
   }
   pin.px=null;
   if(sign.visible){
     v.copy(sign.position).applyMatrix4(camera.matrixWorldInverse);
     if(v.z<-.046){
       const unitAtSign=-v.z*unit,px=sign.scale.x/unitAtSign;
       pin.px=w*.5+v.x/unitAtSign;const y=h*.5-v.y/unitAtSign;
       pin.top=y-.196*px-3;pin.bottom=y+.196*px+2;pin.w=.881*px;
       boxes.push(pin);
     }
   }
   for(const c of cells){
     const tag=c.tag,bed=beds[c.i],d=hypot(c.x-p.x,c.z-p.z);
     tag.m.visible=false;
     if(!bed||!c.model||d>15.5){hide(c);continue}
     const picked=index===c.i,recent=t-c.savedAt<1.355;
     if(picked){
       hide(c);
       if(recent&&pin.px!=null){
         const world=unit*max(.5,camera.position.distanceTo(c.model.root.position));
         tag.m.position.set((pin.px-w*.5)*world,(h*.5-pin.top-2)*world,-world/unit);
         tag.m.position.applyMatrix4(camera.matrixWorld);c.w=92;c.h=18;saved(c,t,world);
       }
       continue;
     }
     const focus=target===c.i;
     // Garder les chiffres lisibles si les gouttes traversent le minuteur.
     tag.m.material.depthTest=!(focus&&cool>0);
     const close=focus||t-c.splash<4.2||d<1.73;
     const y=.64+(.484+.835*Math.sqrt(c.progress))*c.grade.size+.038*sin(t*2+c.i);
     v.set(c.x,y,c.z).applyMatrix4(camera.matrixWorldInverse);
     const depth=-v.z;
     if(depth<.224){hide(c);continue}
     const world=depth*unit;
     c.px=w*.5+v.x/world;c.py=h*.5-v.y/world;c.world=world;c.depth=depth;
     if(close&&depth<3.66)c.py=clamp(c.py,114,h*.68);
     if(abs(c.px-w*.5)>w*.55||c.py<0||c.py>h*1.14){hide(c);continue}
     c.order=focus?-2:recent?-1:d;
     const timer=close&&!c.ready?Herbier.clock(Herbier.remaining(bed,now)):'';
     const percent=c.ready?100:min(99,Math.floor(100*c.progress));
     const bar=focus&&timer?Math.ceil(cool*24):0;
     const stamp=c.grade.rank+'|'+percent+'|'+timer+'|'+focus+'|'+bar;
     if(stamp!==tag.stamp){
       draw(c,percent,timer,bar,focus);tag.stamp=stamp;
     }
     c.w=clamp(h*.137,86,138)*clamp(1.15-d*.039,.78,1)*(timer?1.34:1);
     c.h=c.w*(timer?.827:.602);c.recent=recent;
     if(c.py-c.h<68&&c.px-c.w*.5<119){
       if(!close)continue;
       c.px=max(c.px,121+c.w*.5);
     }
     labels.push(c);
   }
   labels.sort((a,b)=>a.order-b.order);
   for(const c of labels){
     const tag=c.tag,m=tag.m;
     let y=c.py;
     for(let k=0;k<boxes.length;k++){
       const b=boxes[k];
       if(abs(b.px-c.px)<(b.w+c.w)*.5+3&&y>b.top-4&&y-c.h<b.bottom+4){
         y=b.top-4;k=-1;
       }
     }
     if(y<c.h+2||c.py-y>h*.32||y-c.h<68&&c.px-c.w*.5<119){hide(c);continue}
     c.top=y-c.h-(c.recent?57:0);c.bottom=y;boxes.push(c);
     tag.offset=tag.age?damp(tag.offset,y-c.py,19,dt):y-c.py;
     tag.age=min(1,tag.age+dt*4.68);
     const pop=1+2.35*(tag.age-1)**3+1.35*(tag.age-1)**2;
     const width=c.w*c.world*(.34+.66*pop);
     m.visible=true;m.scale.set(width,width*5/6,1);
     m.position.set((c.px-w*.5)*c.world,(h*.5-c.py-tag.offset+c.w*(5/12)*(.34+.66*pop))*c.world,-c.depth);
     m.position.applyMatrix4(camera.matrixWorld);m.quaternion.copy(camera.quaternion);
     // Petit dégagement en avant des tiges proches, à taille apparente constante.
     const forward=c.depth<3.66?min(.46,.484/c.depth):0;
     m.position.lerp(camera.position,forward);m.scale.multiplyScalar(1-forward);
     if(c.recent)saved(c,t,c.world*(1-forward));
   }
 }
 return {make,hide,update};
}

// Deux lots, même si les neuf carrés fleurissent ensemble.
function AmberFloraison(T,scene){
 const {sin,cos,min,max,PI}=Math;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const a=canvas.getContext('2d'),glow=a.createRadialGradient(48,48,1,48,48,48);
 // Un masque neutre laisse chaque instance émettre sa propre couleur.
 glow.addColorStop(0,'#ffffffed');glow.addColorStop(.51,'#ffffff9e');
 glow.addColorStop(.78,'#ffffff57');glow.addColorStop(1,'#ffffff00');
 a.fillStyle=glow;a.fillRect(0,0,96,96);
 // Les pointillés suivent le souffle de la fleur sur la terre.
 a.strokeStyle='#ffffff4f';a.lineWidth=1.5;
 for(let j=0;j<12;j++){
   a.beginPath();a.arc(48,48,32,j*PI/6,j*PI/6+PI/12);a.stroke()
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const halos=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
   map:texture,transparent:true,depthWrite:false,toneMapped:false}),9);
 const stars=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffff}),9*12);
 const hues=Herbier.grades.map(g=>({hue:new T.Color(g.aura),glint:new T.Color(g.shine)}));
 const pulse=new T.Color(),pose=new T.Object3D();
 for(const m of [halos,stars]){scene.add(m);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
 function hide(){halos.visible=stars.visible=false}
 hide();
 function update(cells,t){
   let count=0,s=0;
   for(const c of cells){
     if(!c.ready||!c.model)continue;
     const f=t-c.bloom,u=min(1,f/1.17),spark=sin(PI*u);
     const {hue,glint}=hues[c.grade.rank];
     const phase=t*3.13+c.i*2.881,w=1.98+.128*cos(phase)+.36*spark+.04*c.grade.rank;
     pose.position.set(c.x,.226,c.z);pose.rotation.set(-PI/2,0,0);
     pose.scale.set(w,w,1);pose.updateMatrix();halos.setMatrixAt(count,pose.matrix);
     halos.setColorAt(count++,pulse.copy(hue).lerp(glint,.046+.04*sin(phase)+.19*spark));
     for(let j=0;j<6;j++){
       const angle=j*PI/3+t*.81+c.i*1.41,r=.443+.119*cos(j*4+phase)+.218*spark;
       const k=(t*.53+j*.283+c.i*.22)%1;
       const size=.115*sin(PI*k)**3*(.661+.324*cos(phase+j*7)+spark);
       if(size<.011)continue;
       pose.position.set(c.x+sin(angle)*r,.312+1.178*k*c.grade.size,c.z+cos(angle)*r);
       for(let ray=0;ray<2;ray++){
         pose.rotation.set(0,angle*.55,ray*PI/2);
         pose.scale.set(size*.321,size*(ray?.716:1.291),size*.321);
         pose.updateMatrix();stars.setMatrixAt(s,pose.matrix);stars.setColorAt(s++,j%2?glint:hue);
       }
     }
   }
   for(const m of [halos,stars]){
     m.count=m===stars?s:count;m.visible=!!m.count;
     if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
   }
 }
 return {update,hide};
}
