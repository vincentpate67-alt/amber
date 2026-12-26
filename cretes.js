'use strict';
// Deux brins d'un même câble et deux demi-tours. Les suspentes utilisent
// exactement la hauteur interpolée du câble, y compris au droit d'un pylône.
function AmberCretes(T,scene,kit){
 const {batch,far,cube,ball,line,cone,matte,lampMat,snow,wood,red,amber,unlit}=kit;
 const {PI,sin,cos,min,max,abs}=Math;
 const group=new T.Group();scene.add(group);
 const span=57,z=-83.5,depth=2.15,turn=PI*depth,half=span*2+turn;
 const ink=0x342c51,metal=0x544464,light=0xffdb83;
 const supports=[[-span,22.94],[-26,18.05],[8,16.91],[34,19.46],[span,24.5]];
 const path=[];
 for(let j=0;j<supports.length-1;j++){
   const [x,y]=supports[j],[u,v]=supports[j+1];
   for(let k=0;k<12;k++){
     const t=k/12;path.push([x+(u-x)*t,y+(v-y)*t-3.84*t*(1-t)]);
   }
 }
 path.push(supports[supports.length-1]);
 function height(x){
   for(let j=1;j<path.length;j++){
     const [a,y]=path[j-1],[b,h]=path[j];
     if(x<=b)return y+(h-y)*(x-a)/(b-a);
   }
   return path[path.length-1][1];
 }
 const rail=(a,b,r,c)=>line(far,a,b,r,c,5);
 const box=(x,y,z,w,h,d,c,rot=0)=>far.add(cube,x,y,z,w,h,d,c,0,0,rot);
 for(const side of [-1,1]){
   for(let i=1;i<path.length;i++){
     const [x,y]=path[i-1],[a,h]=path[i];
     rail([x,y,z+side*depth],[a,h,z+side*depth],.049,ink);
   }
   const x=side*span,h=height(x);
   // Gares en bois en bout de ligne et piste qui descend sous les sapins.
   far.add(cone(8,.33),x,(h-5.3)*.5-1,z,12,h-3.3,side>0?6.26:12,0x89768f);
   far.add(cone(8,.42),x,h-7.3,z,7.9,4.7,side>0?5.76:7.4,snow);
   box(x,h-2.55,z,6.6,4.9,7.9,wood);box(x,h+.22,z,7.34,.51,8.94,ink);
   box(x,h+.55,z,7.61,.39,9.12,snow);
   for(let k=-2;k<=2;k++)unlit.add(cube,x+k*1.084,h-1.42,z+3.99,.688,1.3,.15,light);
   far.add(cone(12,1),x,h,z,depth,.36,depth,metal);
 }
 for(const [x,y] of supports.slice(1,-1)){
   // Portiques étroits, avec contreventement et balise de sécurité.
   for(const k of [-1,1]){
     rail([x+k*1.66,0,z],[x+k*.36,y+.8,z],.17,ink);
     rail([x,y+.56,z],[x,y+.56,z+depth*k],.116,ink);
     rail([x,y,z+depth*k],[x,y+.56,z+depth*k],.123,ink);
     far.add(cone(9,1),x,y+.205,z+k*depth,.26,.298,.26,ink,0,PI/2);
     for(let j=1;j<=6;j++){
       const t=j/7,a=t*1.22;
       rail([x+k*(1.63-a),t*y,z],[x-k*(1.46-a),(t+1/7)*y,z],.055,metal);
     }
   }
   box(x,y+.84,z,.986,.33,5.08,metal);box(x,y+1.049,z,1.063,.131,5.18,snow);
   box(x,y+1.38,z,.108,.78,.108,ink);unlit.add(ball,x,y+1.88,z,.171,.196,.171,0xff653e);
 }
 const meshCount=8;
 function train(basic,material){
   const b=batch();
   const put=(x,y,z,w,h,d,c)=>b.add(cube,x,y,z,w,h,d,c);
   if(basic){
     put(0,-2.14,0,2.14,.886,1.691,light);
     for(let k of [-1,1])put(0,-3.009,k*.884,1.76,.097,.083,0xffedb5);
   }else{
     put(0,-.077,0,.794,.261,.289,metal);
     put(0,-.756,0,.179,1.51,.154,ink);
     put(0,-1.23,0,.268,.214,1.7,ink);
     put(0,-1.446,0,2.497,.238,2.012,red);
     put(0,-1.312,0,2.543,.178,2.089,snow);
     put(0,-2.96,0,2.282,.86,1.765,red);put(0,-3.402,0,2.08,.14,1.61,ink);
     put(0,-2.618,0,2.34,.129,1.819,ink);
     for(const k of [-1,1]){
       put(1.09*k,-2.066,0,.119,1.052,.111,metal);
       for(const s of [-1,1]){
         put(1.064*k,-2.08,.846*s,.14,1.17,.138,ink);
         put(.365*k,-2.08,.846*s,.076,1.17,.078,ink);
       }
       put(.532*k,-2.49,.861,.29,.238,.062,0x854044);
       b.add(ball,k*.532,-2.282,.838,.166,.19,.082,0x443353);
       put(-1.28,-2.918,.314*k,.13,1.378,.223,0xffc247);
     }
     put(-1.207,-3.26,0,.392,.18,1.233,ink);
   }
   const template=b.finish(material,false,false);template.removeFromParent();
   const m=new T.InstancedMesh(template.geometry,material,meshCount);
   m.boundingSphere=new T.Sphere(new T.Vector3(0,18,z),65);m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m);return m;
 }
 const cabins=train(false,matte),windows=train(true,lampMat),pivot=new T.Object3D();
 // Teinte froide sur la voie du retour, miel sur celle du village.
 for(let j=0;j<meshCount;j++)windows.setColorAt(j,new T.Color(j%2?0xffead5:0xfffbff));
 const panels=[false,true].map(B=>AmberTribune(T,group,kit,B));
 function update(t,eye,p,stat,sports){
   group.visible=eye.z<39;
   if(!group.visible)return;
   // Les deux lots partagent la même boîte englobante sur tout le trajet.
   for(let j=0;j<meshCount;j++){
     const phase=(t*2.37+18+j*2*half/meshCount)%(2*half);
     const side=phase>=half?-1:1,s=phase%half;
     const a=max(0,(s-span*2)/depth);
     const x=side*(min(s,span*2)-span+depth*sin(a));
     const h=height(max(-span,min(span,x)));
     pivot.position.set(x,h,z+side*depth*cos(a));
     pivot.rotation.set(.027*sin(t*1.47+j*2),a+(side<0?PI:0),.038*cos(t*1.944+3*j)+sin(a)*.078,'YXZ');
     pivot.updateMatrix();windows.setMatrixAt(j,pivot.matrix);cabins.setMatrixAt(j,pivot.matrix);
   }
   cabins.instanceMatrix.needsUpdate=windows.instanceMatrix.needsUpdate=true;
   for(const board of panels)board.update(t,eye,p,stat,sports);
 }
 return {update,announce:(basket,caption)=>panels[+basket].announce(caption)};
}

// Le panneau lit les mêmes compteurs que l'onglet Stat du téléphone.
// Une animation de victoire ne modifie ni les séries ni le calcul des pièces.
function AmberTribune(T,parent,kit,B){
 const {cube,round,ball,cone,unlit,far,wood,snow}=kit;
 const {PI,sin,cos,min,max,abs}=Math;
 const root=new T.Group();parent.add(root);
 const field=B?AmberPark.basket:AmberPark.foot;
 const x=field.x,z=-76.65,navy=0x2d2b4a,cream=0xffefcf,red=B?0xcc4651:0x168678,orange=0xffb831;
 const box=(u,y,v,w,h,d,c)=>far.add(cube,x+u,y,z+v,w,h,d,c);
 const score=document.createElement('canvas');score.width=288;score.height=108;
 const ctx=score.getContext('2d');ctx.imageSmoothingEnabled=false;
 const map=new T.CanvasTexture(score);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;
 map.minFilter=T.LinearMipmapLinearFilter;
 const display=new T.Mesh(new T.PlaneGeometry(5.96,2.235),new T.MeshBasicMaterial({map}));
 display.position.set(x,3.874,z+.331);root.add(display);
 for(const d of [-1,1]){
   box(2.49*d,1.66,0,.39,3.41,.532,wood);
   box(2.49*d,1.019,0,.48,.344,.587,red);
   box(2.49*d,.43,0,.497,.86,.654,navy);
   for(let j=0;j<4;j++)unlit.add(ball,x+d*3.189,3.024+j*.55,z+.342,.087,.089,.057,j%2?0xff7b4c:0xffe675);
 }
 box(0,3.86,0,6.716,2.861,.497,wood);
 box(0,3.86,.24,6.347,2.51,.163,navy);
 box(0,5.309,0,7.13,.207,.96,red);
 box(0,5.486,0,7.29,.19,1.04,snow);
 for(let i=0;i<5;i++){
   const h=.163+.269*(1+sin(i*4.667));
   far.add(cone(5),x-2.67+.215*i,5.405-h*.49,z+.505,.075,h,.077,0xecfaff,0,PI);
 }
 const digit=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function text(s,x,y,size,c,maxWidth=260){
   ctx.font=size+'px Jersey, sans-serif';ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(s,x,y,maxWidth);
 }
 function number(n,x,c){
   const code=String(n).padStart(2,'0'),w=min(12,Math.floor(122/(code.length*4)));
   const left=x-(code.length*4-1)*w/2,y=57-w*2.5;
   for(let k=0;k<code.length;k++)for(let j=0;j<5;j++)for(let i=0;i<3;i++){
     if((digit[code[k]][j]>>(2-i))&1)rect(left+(4*k+i)*w,y+w*j,w-1,w-1,c);
   }
 }
 let cache='',flash=0,label='',stamp=0;
 document.fonts?.ready?.then(()=>{cache=''});
 function paint(made,total,frame){
   const accent=B?'#ffa666':'#72f6ba';
   rect(0,0,288,108,'#181931');
   for(let i=2;i<288;i+=6)for(let j=2;j<108;j+=6)rect(i,j,3,3,'#22203d');
   if(frame>=0){
     for(let j=0;j<2;j++)for(let i=0;i<13;i++)rect(8+i*21,8+j*83,14,9,(i+frame)%3===0?accent:'#fff2b4');
     text(label,144,54,61,frame%6<3?'#ffe784':'#fff3d4');
   }else{
     text(B?'PANIERS':'BUTS',72,14,22,accent);text('TIRS',216,14,22,'#fdebc8');
     number(made,72,accent);number(total,216,'#ffe587');
     rect(142,9,4,74,'#513955');rect(4,90,280,2,'#705165');
     text('A M B E R   •   T O T A L',144,100,14,'#daa7b7');
   }
   map.needsUpdate=true;
 }
 // Les supporters suivent le ballon du regard, puis sautent en décalé.
 const fans=[];
 function fan(u,size,tint,hat){
   box(u,.797,.164,1.831,1.594,1.512,wood);box(u,1.46,.164,1.884,.194,1.565,red);
   box(u,1.637,.164,1.94,.185,1.63,snow);
   const gang=new T.Group(),body=new T.Group(),head=new T.Group();
   root.add(gang);gang.add(body,head);gang.scale.setScalar(size);
   const colors=new Map(),parts=[];
   function part(g,mesh,c,x,y,z,w,h,d,roll=0,pitch=0){
     if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));
     const m=new T.Mesh(mesh,colors.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(pitch,0,roll);return m;
   }
   part(body,round,navy,0,.552,0,.494,.567,.449);
   part(body,round,cream,0,.496,.188,.392,.489,.342);
   head.position.y=1.196;
   part(head,round,navy,0,0,0,.515,.467,.481);
   for(const k of [-1,1]){
     part(body,ball,orange,k*.207,.078,.199,.204,.096,.292);
     part(head,round,0xfffcf4,.152*k,-.05,.257,.25,.281,.223);
     part(head,cube,0x331f36,.173*k,-.023,.472,.072,.11,.041);
     part(head,cube,0xfffcf8,.175*k,-.002,.498,.027,.037,.019);
     part(head,cube,0xff9984,.253*k,-.111,.453,.085,.044,.032);
     parts.push(part(gang,ball,navy,.486*k,.647,0,.15,.349,.187,-k*.43));
   }
   part(head,cone(5),orange,0,-.116,.538,.117,.251,.106,0,PI/2);
   part(body,cone(9,1),tint,0,.896,.002,.479,.173,.427);
   part(body,cube,tint,.174,.655,.477,.168,.466,.067,.21);
   part(body,cube,cream,.202,.493,.477,.171,.067,.078,.21);
   if(hat){
     part(head,cone(9,.165),tint,0,.563,0,.509,.55,.484,-.146);
     part(head,cone(10,1),cream,0,.328,0,.512,.14,.481);
     part(head,round,0xffe9cf,.052,.854,0,.147,.147,.147);
   }else{
     part(head,new T.TorusGeometry(.482,.049,4,13,PI),tint,0,0,0,1,1,1);
     for(const k of [-1,1])part(head,ball,tint,.506*k,0,0,.124,.194,.18);
   }
   AmberAtelier.rigid(body);AmberAtelier.rigid(head);
   gang.position.set(x+u,1.735,z+.253);
   fans.push({gang,head,parts,sign:Math.sign(u)});
 }
 fan(-4.614,1.073,red,true);fan(4.614,.831,B?0xffa541:0xef5255,false);
 function update(t,eye,p,stat,sports){
   root.visible=eye.z<-11;
   if(!root.visible)return;
   if(flash===-1)flash=stamp=t;
   const cheering=flash>0&&t-flash<2.1;
   const frame=cheering?Math.floor((t-flash)*9):-1;
   const made=stat.value(field.id+'Wins'),total=stat.value(field.id+'Tries');
   const key=made+'|'+total+'|'+frame;
   if(cache!==key){paint(made,total,frame);cache=key}
   const playing=sports?.f===field&&sports.state!=='offer';
   const focus=playing?sports.b:p;
   for(const {gang,head,parts,sign:k} of fans){
     const u=t*2.3+k*1.72;
     const jump=cheering?max(0,sin((t-stamp)*12-k*1.2)):.02+.02*cos(u);
     gang.position.y=1.735+jump*.55;
     gang.rotation.y=-k*.239;
     gang.rotation.z=.044*sin(u)+jump*k*.123;
     const view=Math.atan2(focus.x-gang.position.x,max(2,focus.z-gang.position.z));
     head.rotation.y=max(-.84,min(.84,view+k*.239));
     head.rotation.x=(playing?-.16*max(-1,min(1,focus.y-2)):.086)+.058*sin(u);
     for(let j=0;j<2;j++){
       const f=parts[j],s=j?1:-1;
       const wave=.31+.072*cos(u)+jump*2.15;
       f.rotation.z=s*wave;
       f.position.y=.684-cos(wave)*.193;f.position.x=s*(.443+sin(wave)*.151);
     }
   }
 }
 return {update,announce(s){label=s;flash=-1}};
}
