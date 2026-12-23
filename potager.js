'use strict';
// L'extérieur est léger. Le chalet, les massifs et le personnage sont construits au premier passage.
function AmberJardin(T,scene,outside,plaza,camera,avatar,fx,audio,plantation,hooks){
 const {sin,cos,hypot,PI,min,max,abs}=Math,{clamp,damp,angle}=SnowMotion;
 const art=AntoineArt(T),root=art.g(scene),room=SnowMotion.world(true),fog=new T.FogExp2(0xf7cbcc,.021);
 AmberSeuil(T,art,outside,plaza);
 root.visible=false;
 const pourTime=3;
 let returned=-2,lastReach=-2,pour=null,nextPour=0,prompt=null,badges,glints,nextBell=0;
 const source=new T.Vector3(),carry=new T.Vector3(),pin=new T.Vector3();
 const slots=new Map(),nearCamera=AmberCameraProche(avatar.root);
 let house,npc,stand,tool,eyeTool,brackets,aim,flow,held=false,blend=0,scoop=0,turn=0;
 let refresh=-1,noticeAt=0,active=false,target=-1,harvesting=-2,lastCan=-2;
 const cells=[],leaving=[],waterTo=new T.Vector3(),v=new T.Vector3(),pose=new T.Object3D();
 const overlay=document.createElement('div');
 const alert=document.createElement('div');
 alert.className='harvestAlert';alert.setAttribute('role','status');
 alert.innerHTML='<svg viewBox="0 0 24 22"><use href="#leafMark"/></svg><span></span>';
 overlay.append(alert);
 let bell=0;
 function notify(n){
   alert.lastElementChild.textContent=n>1?n+' récoltes prêtes !':'Une récolte est prête !';
   alert.classList.add('rise');bell=3.64;audio.fx('gardenReady');
 }
 overlay.id='potager';
 document.body.append(overlay);
 function build(){
   house=AmberMaison(T,art,root,room,fx,audio);
   npc=AmberAntoine(T,art,root,room,house,audio,fx,plantation,(i,t)=>{
     // Les soins d’Antoine animent la plante sans modifier son échéance.
     cells[i].splash=t;cells[i].dry=t+8;
   });
   stand=art.can(root);stand.position.copy(house.canSpot);stand.rotation.y=1.28;
   tool=stand.clone();avatar.body.add(tool);tool.scale.setScalar(.85);
   eyeTool=stand.clone();avatar.eyeHands.add(eyeTool);eyeTool.scale.setScalar(.405);
   eyeTool.visible=tool.visible=false;
   badges=AmberParcelles(T,root,camera,avatar);
   glints=AmberFloraison(T,root);
   for(const [i,{x,z}] of house.centers.entries()){
     const tag=badges.make();
     const soil=art.shadow(root,x,.185,z,.76,.62,.27);
     soil.visible=false;
     cells.push({tag,x,z,i,soil,id:'',model:null,ready:false,splash:-60,sprout:-2,dry:0,bloom:-20,gain:0,savedAt:-20});
   }
   const cream=art.glow(0xffed96);
   brackets=art.g(root);
   for(let j=0;j<4;j++){
     const l=art.g(brackets,0,0,0,j*PI/2);
     art.b(l,cream,.957,0,1.173,.505,.042,.076);
     art.b(l,cream,1.173,0,.957,.076,.042,.504);
     art.gem(l,art.glow(0x86ffec),1.173,.053,1.173,.066);
   }
   art.bake(brackets);
   aim=art.g(root);
   for(let j=0;j<12;j++)art.gem(aim,art.glow(0x93f5ff),.237*sin(j*PI/6),0,.237*cos(j*PI/6),.033,.013,.033);
   art.bake(aim);
   flow=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),art.glow(0xffffff),38);
   for(let i=0;i<38;i++)flow.setColorAt(i,new T.Color([0x62ccff,0xd1ffff,0x89e4ff][i%3]));
   root.add(flow);flow.frustumCulled=false;flow.visible=false;
   brackets.visible=aim.visible=false;
 }
 function set(on){
   if(on&&!house)build();
   active=root.visible=on;nearCamera(Infinity);
   held=false;blend=0;bell=0;alert.classList.remove('rise');refresh=-1;target=-1;noticeAt=0;
   prompt=null;pour=null;
   if(!house)return;
   tool.visible=eyeTool.visible=flow.visible=brackets.visible=aim.visible=false;
   for(const pick of leaving)root.remove(pick.flower);
   leaving.length=0;
   for(const c of cells){badges.hide(c);c.splash=-60;c.dry=0;c.sprout=-2;c.bloom=c.savedAt=-20}
   glints.hide();
   stand.visible=true;returned=lastReach=harvesting=lastCan=-2;
   stand.position.copy(house.canSpot);stand.scale.setScalar(1);stand.rotation.set(0,1.28,0);scoop=0;
   if(on){house.reset();npc.reset()}
 }
 function offer(){
   if(!active||held)return;
   npc.present(true);stand.visible=false;
 }
 function equip(on){
   if(!active||held===on)return false;
   if(on)(npc.offering?npc.loan:stand).getWorldPosition(source);
   npc.present(false,on);
   held=on;stand.visible=!on;lastCan=hooks.time();pour=null;
   if(!on){returned=lastCan;scoop=0}
   hooks.cancel();audio.fx(on?'gardenTake':'gardenLatch');return true;
 }
 function putAway(){
   if(!active)return false;
   if(npc.offering){npc.present(false);stand.visible=true;return true}
   return equip(false);
 }
 function reachOfCan(){
   return clamp(1.69-max(0,hooks.pitch()-.482)*1.64,.314,1.69);
 }
 function locate(p,yaw){
   const reach=reachOfCan(),x=p.x+sin(yaw)*reach,z=p.z-cos(yaw)*reach;
   if(p.z> -5.38)return -1;
   return cells.findIndex(c=>abs(c.x-x)<1.265&&abs(c.z-z)<1.265);
 }
 function near(p,yaw){
   if(!p.grounded||p.smash||p.dash||p.y>2.05)return null;
   const d=(x,z)=>hypot(x-p.x,z-p.z);
   if(!active)return !p.indoor&&d(28.97,0)<2.57?['in','Entrer',28.74,2.38,0]:null;
   if(npc.offering&&npc.reachable(p)){
     npc.loan.getWorldPosition(pin);
     const a=npc.n.face;
     return ['loan','Prendre',pin.x+.16*cos(a),avatar.root.visible?npc.headTop().y+.073:pin.y+.27,pin.z-.16*sin(a)];
   }
   if(!held&&!p.chair&&p.x> -6.68&&p.x< -4.18&&abs(p.z-2.917)<1.952&&p.y<1.135&&p.speed<10.9&&!p.slide)
     return ['sit','S’asseoir',-6.055,1.81,2.917];
   if(d(0,8.67)<2.43)return ['out','Sortir',0,2.41,8.515];
   const q=house.canSpot;
   if(abs(p.z+5.216)<2.34&&abs(p.x)<(house.open?3.11:2.52)){
     if(!house.open||abs(p.z+5.216)>.79||abs(p.x)>2.57)
       return ['door',house.open?'Fermer':'Ouvrir',house.railX*.196,2.135,-5.216+(p.z< -5.216?-.167:.173)];
   }
   let i=-1,r=2.3;
   const front=locate(p,yaw),now=Date.now();
   if(p.z< -6.5){
     for(const c of cells){
       const bed=plantation.data.beds[c.i],dist=d(c.x,c.z);
       if(bed&&!Herbier.remaining(bed,now)&&dist<(front===c.i?2.82:r)){
         i=c.i;r=dist;if(i===front)break;
       }
     }
     if(i!==-1)return ['pick','Récolter',cells[i].x,1.84*cells[i].grade.size,cells[i].z,i];
   }
   if(!npc.offering&&d(q.x,q.z)<2.14)return ['can',held?'Poser':'Arrosoir',q.x,2.23,q.z];
   return null;
 }
 function burst(c,grade,n){
   for(let j=0;j<n;j++){
     const a=j*2.4,r=.51+j%6*.203;
     fx.bit(c.x,.5+(j%4)*.154,c.z,sin(a)*r,1.66+.48*(j%5),cos(a)*r,.042+.013*(j%4),.43+j%6*.071,j%3?grade.aura:grade.shine,7.3);
   }
 }
 // E ne doit pas ouvrir une conversation à la fin du geste de cueillette
 // ni rendre immédiatement l’arrosoir qu’on vient juste de saisir.
 function handling(t){return active&&(t-harvesting<.55||t-lastCan<.379)}
 function action(p,yaw,t){
   if(handling(t))return true;
   const q=near(p,yaw);
   if(!q)return false;
   switch(q[0]){
     case 'in':case 'out':hooks.travel(q[0]==='in');break;
     case 'sit':hooks.sit(p,house.seat);break;
     case 'loan':case 'can':equip(!held);break;
     case 'door':if(house.toggle(t,p,npc.n))lastReach=t;break;
     case 'pick':{
       const type=plantation.harvest(q[5]);
       if(type){
         const c=cells[q[5]];
         if(c.model){
           leaving.push({flower:c.model.root,scale:c.model.root.scale.clone(),start:t,y:c.model.root.position.y,spin:type.id==='mandragore'?5.4:2.4});
           c.model=null;
         }
         burst(c,type.grade,26+type.grade.rank*3);harvesting=t;
         audio.fx(type.id==='mandragore'?'mandrake':type.id==='perce'?'gardenFrost':'gardenPick');
         p.idle=0;
       }
       break;
     }
   }
   return true;
 }
 // Un clic lance une seule séquence. Le délai survit à Tab et aux changements de zone.
 function water(p,yaw,t){
   if(!active||!held||t+1e-6<nextPour||p.z> -5.37||p.smash||p.y>1.3)return;
   const i=locate(p,yaw),reach=reachOfCan(),c=cells[i];
   waterTo.set(p.x+sin(yaw)*reach,i<0?.046:.222,p.z-cos(yaw)*reach);
   pour={t,i,landed:false,sound:.34,drip:.62,fromX:p.x,fromZ:p.z};
   if(c){
     // Le bec est déporté à droite en vue extérieure. La gerbe et les
     // éclaboussures doivent toucher exactement le même point dans le carré.
     const side=avatar.eyeHands.visible?0:.675;
     waterTo.x=clamp(waterTo.x+cos(yaw)*side,c.x-.903,c.x+.903);
     waterTo.z=clamp(waterTo.z+sin(yaw)*side,c.z-.903,c.z+.903);
   }
   nextPour=t+pourTime;p.idle=0;
   audio.fx('gardenWater');
 }
 function pouring(p,t){
   if(!pour)return;
   const age=t-pour.t;
   if(age>=pourTime||p.z> -5.24||hypot(p.x-pour.fromX,p.z-pour.fromZ)>1.38){
     pour=null;return;
   }
   if(age>=pour.sound&&age<2.367){audio.fx('gardenStream');pour.sound+=.271}
   if(age<.62||pour.landed)return;
   pour.landed=true;
   const c=cells[pour.i];
   if(!c)return;
   c.splash=t;c.dry=t+10;
   const saved=plantation.water(pour.i);
   if(saved){c.gain=Math.ceil(saved/1000);c.savedAt=t}
 }
 function sync(now,t){
   for(const c of cells){
     const bed=plantation.data.beds[c.i],id=bed?.id||'';
     if(c.id!==id||(id&&!c.model)){
       if(c.model)root.remove(c.model.root);
       c.model=null;c.id=id;c.ready=false;badges.hide(c);c.bloom=c.savedAt=-20;c.splash=-60;c.dry=0;
       if(id){
         c.model=art.plant(root,id);c.model.root.position.set(c.x,.195,c.z);
         c.sprout=t;
       }
     }
     if(bed){c.grade=Herbier.crop(bed).grade;c.progress=Herbier.progress(bed,now)}
   }
   refresh=plantation.version;
 }
 function grow(p,t,now){
   for(let j=leaving.length-1;j>=0;j--){
     const {flower,start,y,spin,scale}=leaving[j],u=clamp((t-start)/.52,0,1);
     if(u>=1){root.remove(flower);leaving.splice(j,1);continue}
     flower.position.y=y+u*(2.54-u);
     flower.rotation.y=spin*u;flower.scale.copy(scale).multiplyScalar((1+.123*sin(PI*u*3))*(1-u*u));
   }
   for(const c of cells){
     c.soil.visible=c.dry>t;
     if(c.soil.visible){
       c.soil.material.opacity=.32*clamp((c.dry-t)/4,0,1);
       const u=clamp((t-c.splash)*3.2,0,1);
       c.soil.scale.set(.32+u*.536,1,.28+u*.434);
     }
     if(!c.model)continue;
     const bed=plantation.data.beds[c.i],{root:flower,pieces}=c.model,f=Herbier.progress(bed,now);
     if(!c.ready&&f===1&&t-c.sprout>.015){
       c.bloom=t;
       burst(c,c.grade,18+c.grade.rank*2);
       if(t>=nextBell&&p.z< -5.2){audio.fx('gardenBloom');nextBell=t+.39}
     }
     c.ready=f===1;c.progress=f;
     const pop=clamp((t-c.sprout)*3.8,0,1),spring=1+2.35*(pop-1)**3+1.35*(pop-1)**2;
     const shake=t-c.splash,brush=clamp(1.13-hypot(p.x-c.x,p.z-c.z),0,1);
     const stage=Math.sqrt(f),h=(.251+.749*stage)*c.grade.size,s=(.292+.708*stage)*c.grade.size;
     const bloom=clamp((t-c.bloom)/.87,0,1);
     flower.scale.set(s,h*spring*(1+.213*sin(bloom*PI*3)*(1-bloom)+.139*sin(shake*17)*Math.exp(-4.2*shake)),s);
     flower.rotation.z=.049*sin(t*2.03+c.i)+.014*sin(t*4.4+c.i)+brush*.322*(p.x-c.x);
     flower.rotation.x=.021*sin(t*1.76+c.i*2.5)+brush*.322*(c.z-p.z);
     for(let j=1;j<=2;j++){
       const part=pieces[j],a=clamp((f-(j===1?.146:.58))/(j===1?.294:.42),0,1);
       part.visible=a>0;part.scale.setScalar(a*(2-a));
     }
   }
   glints.update(cells,t);
 }
 function tick(p,t,dt,quiet){
   const now=Date.now();
   if(bell>0){bell-=dt;if(bell<=0)alert.classList.remove('rise')}
   if(active){
     house.tick(p,npc.n,t,dt,cells);
     const docked=!held&&!npc.offering;
     if(!stand.visible&&docked)returned=t;
     stand.visible=docked;
     if(docked){
       const u=clamp((t-returned)/.489,0,1);
       stand.position.y=house.canSpot.y+.151*sin(PI*u);
       stand.scale.setScalar(1+2.318*(u-1)**3+1.318*(u-1)**2);
       stand.rotation.z=.109*sin(2*PI*u)*(1-u);
     }
     pouring(p,t);
     if(refresh!==plantation.version)sync(now,t);
     grow(p,t,now);
   }
   if(!quiet&&now>=noticeAt&&plantation.data.installed){
     noticeAt=now+800;
     const n=plantation.report(now);
     if(n&&(!active||p.z> -5.2))notify(n);
     else if(bell>0){
      const count=plantation.ready(now).length;
      if(!count){alert.classList.remove('rise');bell=0}
      else alert.lastElementChild.textContent=count>1?count+' récoltes prêtes !':'Une récolte est prête !'
     }
   }
 }
 // La sortie du bec est calculée après l’animation des doigts, dans les deux vues.
 function stream(obj,t,yaw){
   const age=pour?t-pour.t:0;
   flow.visible=age>.31&&age<2.667;
   if(!flow.visible)return;
   obj.localToWorld(v.set(0,-.034,.834));
   let count=0;
   for(let j=0;j<38;j++){
     const a=j*2.4,f=((age-.31)/.326+j/38)%1;
     const start=age-f*.326;
     if(start<.31||start>2.34)continue;
     const r=.021*(obj===eyeTool?avatar.eyeHands.scale.x:1)+f*.128;
     const arc=obj===eyeTool?0:1.833*f*(1-f);
     pose.position.set(v.x+(waterTo.x-v.x)*f+r*sin(a)+arc*cos(yaw),
        v.y+(waterTo.y-v.y)*f*f+.164*f*(1-f),v.z+(waterTo.z-v.z)*f+r*cos(a)+arc*sin(yaw));
     const size=obj===eyeTool?.009*avatar.eyeHands.scale.x+.018*f:.017+.012*f;
     pose.scale.set(size,size*(1.17+f*.93),size);pose.updateMatrix();flow.setMatrixAt(count++,pose.matrix);
   }
   flow.count=count;flow.instanceMatrix.needsUpdate=true;
   if(age>pour.drip&&age<2.66){
     pour.drip=age+.055;
     const n=sin(t*84),m=cos(t*84);
     fx.bit(waterTo.x+n*.164,waterTo.y,waterTo.z+m*.164,n*.673,1.18,m*.935,.034,.36,0x80eaff,7.44);
   }
 }
 function prepare(p,yaw,dt,busy){
   if(!active)return;
   const using=held&&!busy;
   blend=damp(blend,+using,12,dt);
   if(busy)pour=null;
   if(using){
     turn=angle(PI-yaw-p.face);
     p.face+=turn*blend;p.goal=p.face;
     p.idle=0;p.sit=0;
   }
 }
 function poseCan(p,t,dt,fp,yaw,busy){
   if(!active)return;
   const show=held&&!busy,third=show&&!fp,eye=show&&fp;
   tool.visible=third;eyeTool.visible=eye;
   const slide=clamp((t-lastReach)/.635,0,1),reachOut=sin(PI*slide);
   if(!busy&&reachOut>0){
     const dir=house.open?1:-1;
     avatar.hands[1].position.lerp(v.set(.29+dir*(slide-.5)*.51,.22,.673),reachOut);
     avatar.fpsHands[0].position.y+=.112*reachOut;
     avatar.fpsHands[0].position.x+=.048*reachOut;
   }
   const reach=clamp((t-harvesting)/.58,0,1),dip=sin(PI*reach);
   if(!busy&&dip>0){
     avatar.body.rotation.x+=.26*dip;avatar.head.rotation.x+=.22*dip;
     avatar.hands[1].position.lerp(v.set(.234,-.312,.628),dip);
     avatar.fpsHands[0].position.y-=.107*dip;
   }
   target=show?(pour?pour.i:locate(p,yaw)):-1;
   aim.visible=show&&target<0&&p.z< -5.38;
   brackets.visible=show&&target>=0;
   if(brackets.visible){
     const c=cells[target];brackets.position.set(c.x,.345+.032*cos(t*4.45),c.z);
   }
   if(aim.visible){
     const r=reachOfCan();
     if(pour)aim.position.copy(waterTo);else aim.position.set(p.x+sin(yaw)*r,.048,p.z-cos(yaw)*r);
     aim.rotation.y=-t;
   }
   if(!show){flow.visible=false;return}
   const age=pour?t-pour.t:pourTime;
   const f=clamp(min(age/.443,(pourTime-age)/.685),0,1);
   scoop=damp(scoop,f*f*(3-2*f),26,dt);
   const tremor=sin(t*10.31)*scoop;
   const lift=sin(PI*clamp((t-lastCan)*2.65,0,1)),raise=1-blend;
   if(eye){
     const hand=avatar.fpsHands[1];
     const fit=clamp(camera.aspect*1.16,.52,1);
     hand.position.set(.236*fit,-.177+lift*.047-raise*.226+.02*sin(p.stride)*p.walk+.051*scoop+.004*tremor,-.559-.084*scoop);
     hand.scale.setScalar(.52*(.55+.45*fit));eyeTool.scale.setScalar(.405*(.55+.45*fit));hand.rotation.set(.51,PI,-.27);
     if(t-lastCan<.364){
       const u=clamp((t-lastCan)/.364,0,1);
       avatar.eyeHands.worldToLocal(carry.copy(source));
       if(carry.z<-.097){
         carry.multiplyScalar(.827/-carry.z);
         carry.x=clamp(carry.x,-.303*fit,.432*fit);carry.y=clamp(carry.y,-.32,.081);
         hand.position.lerp(carry,1-u*u*(3-2*u));hand.position.y+=.028*sin(PI*u);
       }
     }
     eyeTool.position.copy(hand.position);eyeTool.position.y-=.007;
     eyeTool.rotation.set(-.04-scoop*.51-.019*tremor,PI-.295+.142*scoop,.036*tremor,'YXZ');
   }else{
     const hand=avatar.hands[0];
     hand.position.set(-.568-.212*scoop,.034+.061*lift+.508*scoop+.019*sin(t*3.1)+.012*tremor,.266+.255*scoop);
     hand.rotation.set(.25,.2,-.146);
     tool.position.copy(hand.position);tool.position.y-=.025;
     tool.rotation.set(.093+.516*scoop+.029*tremor+.046*sin(p.stride)*p.walk,-.031-.97*scoop,.065*sin(t*3.1),'YXZ');
     if(t-lastCan<.364){
       const u=clamp((t-lastCan)/.364,0,1);
       avatar.body.worldToLocal(carry.copy(source));
       tool.position.lerp(carry,1-u*u*(3-2*u));tool.position.y+=.213*sin(u*PI);
       hand.position.lerp(tool.position,.28*sin(u*PI));
     }
     avatar.hands[1].position.lerp(v.set(-.143,.123,.533),scoop*.82);
     avatar.body.rotation.z-=.122*scoop;avatar.body.rotation.x+=scoop*.094;avatar.head.rotation.x+=.097+scoop*.139;
   }
   stream(eye?eyeTool:tool,t,yaw);
 }
 // Un support stable par interaction pour partager le dessin et l’apparition des enseignes de la boutique.
 function marker(p,enabled,yaw){
   prompt=null;
   if(enabled&&handling(hooks.time()))return true;
   const q=enabled&&near(p,yaw);
   if(q){
     const [kind,label,x,lift,z,i]=q,id=kind+(i??'');
     let slot=slots.get(id);
     if(!slot){
       slot={garden:true,kind:kind==='in'?'enter':kind==='out'?'exit':kind,flat:kind==='door',angle:PI/2};
       slots.set(id,slot);
     }
     slot.x=x;slot.z=z;slot.lift=lift;slot.third=avatar.root.visible;
     if(slot.flat)slot.angle=p.z< -5.216?PI:0;
     const crop=kind==='pick'?Herbier.crop(plantation.data.beds[i]):null;
     prompt={slot,label,crop,index:i,key:'garden/'+id+label+(crop?crop.id+'/'+crop.grade.rank+'/'+crop.price:'')};
   }
   return !!q;
 }
 function labels(p,t,dt,enabled,sign){
   badges.update(cells,p,t,dt,enabled,prompt?.index,sign,target,plantation.data.beds,max(0,nextPour-t)/pourTime);
 }
 return {set,art,room,fog,nearCamera,action,marker,labels,tick,prepare,pose:poseCan,offer,putAway,water,plantation,
   get active(){return active},get npc(){return npc},get house(){return house},get held(){return held},
   get target(){return target},get prompt(){return prompt}};
}

// Fondu en trame des seuls éléments portés par Amber. Les matériaux de la
// boutique, des mains subjectives et des PNJ ne sont jamais modifiés.
function AmberCameraProche(root){
 const opacity={value:1},versions=new WeakMap(),original=new Map();
 function trame(m){
   if(!m.isMesh||Array.isArray(m.material))return;
   const source=m.material;
   let copy=versions.get(source);
   if(!copy){
     copy=source.clone();
     copy.onBeforeCompile=shader=>{
       shader.uniforms.nearAmber=opacity;
       shader.fragmentShader='uniform float nearAmber;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
         #include <clipping_planes_fragment>
         float pixel=fract(dot(floor(gl_FragCoord.xy),vec2(0.375,0.5625)));
         if(pixel>=nearAmber)discard;
       `);
     };
     versions.set(source,copy);
   }
   original.set(m,source);m.material=copy;
 }
 return function update(distance){
   for(const [mesh,source] of original)mesh.material=source;
   original.clear();
   if(distance>=2.222||distance<=1.02||!root.visible)return;
   const f=(distance-1.02)/1.202;
   opacity.value=f*f*(3-2*f);
   root.traverseVisible(trame);
 };
}
