'use strict';
// A low-resolution atlas wrapped around the actual facets. The jerseys and faces
// keep their outlines when viewed from the side or from a first-person camera.
function AmberAthlete(T,parent,field,audio,fx,world){
 const {max,min,sin,cos,abs,PI,atan2,hypot}=Math,{angle,damp,clamp}=SnowMotion;
 const B=field.id==='basket',Z=AmberPark.z,X=field.x,R=field.r;
 const skin=B?0x9b4832:0x89412c,ink=0x291e32,navy=0x202841,red=0xe52e33,cream=0xfff4e3,green=0x08604c,gold=0xffb837;
 const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();p.add(a);a.position.set(x,y,z);return a};
 const root=group(parent),pose=group(root),head=group(pose,0,1.98,0);
 const box=new T.BoxGeometry(),blob=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,8);
 const mats=new Map(),vec=new T.Vector3(),up=new T.Vector3(0,1,0);
 function part(p,g,col,x,y,z,w=1,h=1,d=1){
   if(!mats.has(col))mats.set(col,new T.MeshLambertMaterial({emissive:col===face.tex?0x35150a:col===jersey.tex?0x111424:0,color:typeof col==='number'?col:0xffffff,map:typeof col==='number'?null:col,flatShading:true}));
   const a=new T.Mesh(g,mats.get(col));p.add(a);a.scale.set(w,h,d);a.position.set(x,y,z);return a;
 }
 const cube=(p,...args)=>part(p,box,...args),dot=part;
 function atlas(w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d'),tex=new T.CanvasTexture(c);g.imageSmoothingEnabled=false;
   tex.magFilter=tex.minFilter=T.NearestFilter;tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;
   const fill=(x,y,W,H,color)=>{g.fillStyle=color;g.fillRect(x,y,W,H)};
   return {g,tex,fill};
 }
 function profile(parent,tex,rows,x,y,z,sides=16){
   const pts=[],uv=[],ix=[],start=rows[0][0],h=rows[rows.length-1][0]-start;
   rows.forEach(([Y,W,D],j)=>{
     for(let i=0;i<=sides;i++){
       const t=i/sides,a=PI*2*(t-.5),k=pts.length/3;
       pts.push(sin(a)*W,Y,cos(a)*D);uv.push(t,(Y-start)/h);
       if(i&&j)ix.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1);
     }
   });
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
   return part(parent,g,tex,x,y,z);
 }
 const face=atlas(288,96),jersey=atlas(160,48),brows=[];
 const lightSkin=B?0xb75c3b:0xa35035;
 let last='';
 function expression(mood){
   if(mood===last)return;last=mood;
   const f=face.fill,D='#301c2b',K='#42222a',W='#fff1e0';
   f(0,0,288,96,B?'#ab563a':'#994c32');
   const shut=mood==='sleep'||mood==='blink',mad=mood==='ouch'||mood==='ready',smirk=mood==='smirk';
   for(const s of [-1,1]){
     const x=144+s*20;
     for(let i=-12;i<=11;i++){
       const h=i*s,edge=Math.floor(i*i/50);
       if(shut||mood==='happy'||mood==='ouch'){
         f(x+i,(mood==='happy'?44:49)+(mood==='happy'?1:-1)*edge,1,2,D);
       }else{
         const top=39+Math.round(h*(mad?-.29:.04))+(h>9?-1:0);
         const end=54-edge;
         f(x+i,top,1,end-top,D);f(x+i,top+3,1,end-top-5,W);
         if(i>=-5&&i<=4){
           f(x+i,top+2,1,end-top-3,K);f(x+i,top+3,1,6,D);
           if(abs(i)<4)f(x+i,end-4,1,2,'#95452d');
         }
         f(x+i,top,1,3,D);
       }
     }
     if(!shut&&mood!=='happy'&&mood!=='ouch')f(x+2,43,3,3,W);
     for(let i=0;i<5;i++)f(x+s*(4+2*i),55+(i%2)*2,2,2,'#e98155');
   }
   for(const brow of brows){
     const s=brow.userData.side;
     brow.rotation.z=s*(mad?.32:smirk&&s<0?-.22:-.083);
     brow.position.y=mad?.142:smirk&&s<0?.231:.179;
   }
   if(['sleep','talk','shock'].includes(mood)){
     f(137,66,14,9,K);f(140,72,8,4,'#ed7971');
   }else if(mad){
     f(133,69,22,2,K);f(131,71,3,2,K);f(154,71,3,2,K);
   }else{
     const w=B?16:13;
     for(let i=-w;i<=w;i++){
       const u=i/w,y=Math.round(68-3*u*u-u),h=Math.round(3+(1-u*u)*(B?8:6));
       f(144+i,y,1,h,D);
       if(h>4)f(144+i,y+2,1,h-4,W);
     }
   }
   face.tex.needsUpdate=true;
 }
 // Ridged, tapered strips for the brows and facial hair. Each follows the cheek.
 function tuft(p,col,stations){
   const pts=[],ix=[];
   for(let j=0;j<stations.length;j++){
     const [x,y,z,half,depth]=stations[j],q=j*3;
     pts.push(x,y+half,z,x,y,z+depth,x,y-half,z-.005);
     if(j)ix.push(q-3,q-2,q,q,q-2,q+1,q-2,q-1,q+1,q+1,q-1,q+2);
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ix);g.computeVertexNormals();
   const m=part(p,g,col,0,0,0);m.material.side=T.DoubleSide;return m;
 }
 const skull=B?[
   [-.602,.015,.018],[-.562,.217,.22],[-.481,.372,.379],[-.332,.482,.459],
   [-.149,.556,.505],[.052,.583,.536],[.276,.537,.486],[.462,.404,.365],[.574,.231,.213],[.608,.015,.016]
 ]:[
   [-.595,.028,.03],[-.548,.295,.316],[-.462,.429,.425],[-.305,.542,.492],
   [-.137,.596,.526],[.05,.588,.54],[.307,.541,.488],[.462,.435,.387],[.541,.272,.23],[.55,.02,.02]
 ];
 profile(head,face.tex,skull,0,0,0,20);
 if(!B){
   // A close cropped cap with a stepped hairline and short temples.
   profile(head,0x33212a,[[.31,.539,.478],[.401,.506,.46],[.516,.395,.351],[.571,.25,.23],[.596,.034,.031]],0,0,-.029,16);
   for(let i=-5;i<=5;i++){
     const a=i*.239;
     dot(head,blob,i%3?0x36222b:0x40252d,sin(a)*.451,.431+.018*cos(7*a),cos(a)*.39-.012,.121,.092,.096);
   }
   for(let s of [-1,1]){
     dot(head,blob,ink,s*.51,.259,-.12,.074,.192,.206);
     dot(head,blob,ink,s*.558,.139,-.047,.048,.124,.092);
   }
 }else{
   // Trim moustache over the smile, goatee in front of the chin.
   for(let s of [-1,1]){
     tuft(head,0x341e25,[[s*.003,-.169,.505,.012,.017],[s*.061,-.171,.502,.024,.024],
       [s*.128,-.179,.493,.018,.019],[s*.181,-.209,.474,.003,.006]]);
   }
   dot(head,blob,0x2d1d24,0,-.492,.358,.131,.086,.084);
   tuft(head,0x3e2427,[[-.112,-.468,.385,.012,.035],[-.053,-.473,.412,.064,.03],[.026,-.47,.418,.058,.031],[.113,-.46,.384,.016,.027]]);
 }
 for(let s of [-1,1]){
   const brow=group(head,s*.243,.18,.452);brows.push(brow);brow.userData.side=s;
   tuft(brow,0x3c2023,[[-s*.144,-.006,.032,.011,.014],[-s*.109,.005,.033,.026,.023],
    [s*.02,.021,-.007,.027,.022],[s*.094,.005,-.048,.019,.018],[s*.153,-.029,-.089,.004,.009]]);
   dot(head,blob,lightSkin,s*(B?.561:.59),-.041,.014,.111,.149,.122);
   dot(head,blob,0x873727,s*(B?.596:.62),-.041,.094,.051,.081,.043);
 }
 dot(head,blob,skin,0,-.068,.514,.064,.095,.063);
 dot(head,blob,lightSkin,0,-.113,.548,B?.086:.111,.064,.086);
 dot(head,blob,B?0xdc7851:0xc06743,-.021,-.091,.616,.031,.014,.009);
 expression('smirk');
 const shirt=B?'#fff7ef':'#09654e',trim=B?'#1f2749':'#e5382b',J=jersey.fill;
 J(0,0,160,48,shirt);J(0,0,160,5,trim);J(0,45,160,3,B?'#dad4e3':'#0d503d');
 for(let s of [-1,1]){
   for(let i=0;i<=17;i++)J(80+s*i,0,1,10-Math.floor(i*.4),trim);
   J(80+s*31,0,6,32,B?trim:'#13735b');
   if(B)for(let y=1;y<30;y+=6){J(81+s*31,y,3,3,'#22815c');J(82+s*31,y-1,1,5,'#22815c')}
 }
 // Bitmap glyphs at a fixed scale keep the numbers readable without external fonts.
 const glyph={S:'111110001110001111',k:'100100101110101101',i:'010000010010010010',b:'100100110101101110',d:'001001011101101011','6':'11111100001000011111100011000111111','7':'11111000010001000100001000100001000'};
 function print(str,x,y,scale){
   for(const ch of str){
     const n=ch==='6'||ch==='7'?5:3;
     [...glyph[ch]].forEach((a,i)=>{if(a==='1')J(x+i%n*scale,y+Math.floor(i/n)*scale,scale,scale,B?trim:'#fff1b7')});
     x+=(n+1)*scale;
   }
 }
 if(B)print('Skibidi',67,12,1);
 print('67',B?64:59,B?21:13,B?3:4);
 for(const x of [0,150])J(x,13,10,18,B?trim:'#fff1b7');
 profile(pose,jersey.tex,[[.715,.01,.01],[.73,.46,.35],[.82,.505,.379],[1.23,.426,.335],[1.39,.38,.275],[1.47,.226,.215],[1.48,.01,.01]],0,0,0);
 part(pose,cyl,skin,0,1.415,0,.202,.27,.198);
 // Cross sections follow the silhouette of the foot from heel to toe. The raised
 // toe, sole, welt, upper and lace bridge are one coloured, faceted mesh.
 function trainer(){
   const geo=new T.BufferGeometry(),pts=[],rgb=[],indices=[],color=new T.Color();
   const stations=[
     [-.222,.073,.017,.155],[-.196,.136,.004,.212],[-.128,.162,0,.225],
     [-.032,.164,.003,.216],[.061,.177,.012,.19],[.128,.191,.011,.142],
     [.228,.198,.011,.11],[.292,.171,.025,.093],[.338,.106,.048,.077],[.351,.014,.051,.069]
   ];
   const sole=B?0x22463f:0xc27835,welt=B?0xfff9e8:0xffc149;
   const body=B?cream:0x14322f;
   const row=([z,w,rise,cap])=>{
     const bottom=(B?-.143:-.108)+rise;
     return [[0,bottom],[-w*.78,bottom],[-w*.991,bottom+.022],[-w,bottom+.044],
       [-w*.99,bottom+.078],[-w*.92,cap*.49],[-w*.61,cap*.89],[0,cap],
       [w*.61,cap*.89],[w*.92,cap*.49],[w*.99,bottom+.078],[w,bottom+.044],
       [w*.991,bottom+.022],[w*.78,bottom]].map(([x,y])=>[x,y,z]);
   };
   function quad(a,b,c,d,col){
     const k=pts.length/3;color.set(col);
     for(const pt of [a,b,c,d]){pts.push(...pt);rgb.push(color.r,color.g,color.b)}
     indices.push(k,k+1,k+2,k,k+2,k+3);
   }
   const rows=stations.map(row);
   for(let j=1;j<rows.length;j++){
     const A=rows[j-1],C=rows[j];
     for(let i=0;i<A.length;i++){
       const q=(i+1)%A.length,h=min(i,13-i);
       let col=h<3?sole:h===3?welt:body;
       if(h>=4&&(j<=2||j===4&&h===4||j===7&&B))col=B?green:0x205d4b;
       if(!B&&h===4&&j>=5&&j<=7)col=0x40b893;
       if(h>=5&&j>=4&&j<=6)col=B?0x183e3b:0x192331;
       quad(A[i],A[q],C[q],C[i],col);
     }
   }
   for(const A of [rows[0],rows[rows.length-1]])for(let i=0;i<6;i++)quad(A[i],A[i+1],A[12-i],A[13-i],i<3?sole:i===3?welt:body);
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   geo.setIndex(indices);geo.computeVertexNormals();return geo;
 }
 const trainerGeometry=trainer(),trainerMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
 const sides=[];
 for(const s of [-1,1]){

   const leg=group(pose,s*.213,.8,0);
   part(leg,cyl,B?cream:red,0,-.168,0,.257,.388,.253);
   cube(leg,B?navy:gold,s*.239,-.169,0,.042,.376,.117);
   // The shin folds independently, so lowering the hips doesn't drive the feet through the court.
   const knee=group(leg,0,-.353,0);
   dot(knee,blob,skin,0,0,.005,.14,.116,.14);
   part(knee,cyl,skin,0,-.081,0,.134,.219,.138);
   part(knee,cyl,B?cream:gold,0,-.196,0,.143,B?.16:.301,.149);
   part(knee,cyl,green,0,-.131,0,.148,.037,.154);
   const shoe=group(knee,0,-.305,.05);
   shoe.add(new T.Mesh(trainerGeometry,trainerMat));shoe.rotation.y=.076*s;
   for(let j=0;j<3;j++){
     const lace=cube(shoe,B?cream:0x9bdbb3,0,.191-j*.022,.069+j*.044,.193,.018,.024);
     lace.rotation.x=.355;lace.rotation.z=.036*s*(j%2?1:-1);
   }
   if(!B)for(let k of [-1,1])for(let q of [-1,0,1])part(shoe,cyl,gold,k*.104,-.121,q*.157+.043,.035,.057,.036);
   const hand=dot(pose,blob,skin,0,0,0,.149,.153,.158);
   dot(hand,blob,skin,-s*.59,.1,.36,.489,.538,.531);
   const shoulder=new T.Vector3(s*.395,1.28,0),elbow=new T.Vector3();
   dot(pose,blob,B?skin:green,s*.407,1.277,0,.153,.166,.167);
   const upper=part(pose,cyl,B?skin:green,0,0,0,.14,1,.139);
   const lower=part(pose,cyl,skin,0,0,0,.117,1,.115);
   const cuff=part(pose,cyl,B?skin:gold,0,0,0,.145,.074,.142);
   sides.push({s,leg,knee,shoe,upper,lower,hand,shoulder,elbow,cuff});
 }
 // Keep each joint separate so that brows, knees and shoes still move.
 AmberAtelier.rigid(head);
 for(const {leg,knee,shoe} of sides){
   AmberAtelier.rigid(leg);AmberAtelier.rigid(knee);AmberAtelier.rigid(shoe);
 }
 function bone(a,b,c){
   a.position.lerpVectors(b,c,.5);vec.subVectors(c,b);a.scale.y=vec.length()+.045;
   a.quaternion.setFromUnitVectors(up,vec.normalize());
 }
 const phone=group(pose);cube(phone,navy,0,0,0,.201,.322,.063);cube(phone,0x68efe4,0,.009,-.032,.171,.264,.017);
 cube(phone,0x7183bd,0,.112,.032,.056,.057,.027);
 const shadow=new T.Mesh(new T.CircleGeometry(.65,14),new T.MeshBasicMaterial({color:0x241844,transparent:true,opacity:.31,depthWrite:false}));
 shadow.rotation.x=-PI/2;root.add(shadow);shadow.position.y=.019;shadow.scale.y=.68;
 const dream=group(root);
 for(let i=0;i<3;i++){
   const a=group(dream);
   for(let j of [-1,1])cube(a,cream,0,j*.099,0,.175,.038,.033);
   cube(a,cream,0,0,0,.04,.235,.034).rotation.z=-.63;
 }
 // One physical ball per field. Soccer patches follow an icosahedral arrangement.
 const surface=atlas(192,96),A=surface.fill;
 let vertices=[];
 for(let i of [-1,1])for(let j of [-1,1])for(let k=0;k<3;k++){
   const a=[0,i,1.618*j];vertices.push(new T.Vector3(a[k],a[(k+1)%3],a[(k+2)%3]).normalize());
 }
 for(let y=0;y<96;y++)for(let x=0;x<192;x++){
   const a=(x+.5)/192*2*PI,b=(y+.5)/96*PI;
   vec.set(cos(a)*sin(b),cos(b),sin(a)*sin(b));
   let color;
   if(B){
     const seam=min(abs(vec.x),abs(vec.y),abs(abs(vec.z)-.48-.34*vec.x*vec.x));
     const pebble=(x*3+y*7+(y%3)*2)%11;
     color=seam<.043?'#412332':seam<.068?'#c64c19':pebble===0?'#d95d1c':pebble===1?'#ff9336':'#ff751b';
   }else{
     let m=-1,next=-1;
     for(const v of vertices){const d=vec.dot(v);if(d>m){next=m;m=d}else next=max(next,d)}
     color=m>.955?'#302840':m>.942?'#201b2d':m>.935?'#e7b85c':m-next<.015?'#ada9be':m-next<.026?'#e6d9cd':'#fff7df';
   }
   A(x,y,1,1,color);
 }
 const ball=part(parent,new T.SphereGeometry(R,16,12),surface.tex,0,0,0);
 const spot=shadow.clone();parent.add(spot);
 const n={x:X,y:.047,z:Z,face:0,sitting:0,walk:0,age:0};
 let targetX,targetZ,mode,limit,next=0,hurt=0,guard=0,shock=0,mood='',force=0,phase=0,faceDir=0,offX=0,offZ=0,stagger=0;
 const schedule=B?['dribble','shot','stretch','spin','bench','phone','miss','wipe','shot','spin']:['juggle','shot','balance','stretch','phone','laces','miss','sleep','shot','juggle'];
 const ankle=new T.Vector3(),legRotation=new T.Quaternion(),flat=new T.Quaternion();
 const practiceTarget=new T.Vector3(),crown=new T.Vector3(),localBall=new T.Vector3(),targetHand=new T.Vector3();
 function action(k,time){mode=k;n.age=0;limit=time}
 function reset(){
   Object.assign(n,{x:X+(B?2:-.23),z:Z+5,face:0,y:.047,walk:0,sitting:0,react:0,dive:0,jump:0,ready:false});
   faceDir=0;next=0;shock=guard=force=hurt=stagger=offX=offZ=phase=0;action(schedule[0],5);
   ball.position.set(n.x,1,n.z);ball.visible=true;
 }
 reset();
 function distance(p){return hypot(n.x-p.x,n.z-p.z)}
 function reachable(p){return p.grounded&&!guard&&!hurt&&distance(p)<3.48&&abs(n.y-p.y)<1.65}
 function headTop(){return head.localToWorld(crown.set(0,.582,0))}
 function react(k,time=1.38){mood=k;n.react=time}
 function bounce(){hurt=.48;audio.fx('portoHurt',false)}
 function impact(p,slam){
   const d=distance(p),a=atan2(n.x-p.x,n.z-p.z);
   if(d>(slam?2.54:1.88+p.power*.69)||(!slam&&abs(angle(a-p.face))>1.17)||p.y>2.54)return;
   const strong=p.power>.6||slam||++force>=2;
   hurt=.46;shock=2;offX=sin(a)*3;offZ=cos(a)*3;
   if(strong){guard=2.53;force=0}
   fx.event('portoHit',strong,{x:n.x,y:1.27,z:n.z,face:a},world);audio.fx('portoHurt',strong);
 }
 function tackle(p,recovery=1.08){
   hurt=.45;guard=recovery-.03;shock=force=0;offX=offZ=0;
   fx.event('portoHit',false,{x:n.x,y:.66,z:n.z,face:p.face},world);
   fx.spray(n.x,.08,n.z,14,.62);audio.fx('portoHurt',false);audio.fx('grass',.85);
 }
 function move(x,z,speed,dt){
   const d=hypot(x-n.x,z-n.z),u=min(1,speed*dt/max(.001,d));
   n.x+=(x-n.x)*u;n.z+=(z-n.z)*u;
   if(d>.15)faceDir=atan2(x-n.x,z-n.z);
   return d<.14;
 }
 function routine(dt,nearby){
   if(nearby){if(mode!=='bench'&&mode!=='sleep')action('wait',1);return false}
   if(mode==='walk'){
     if(move(targetX,targetZ,2.1,dt)){
       const act=schedule[next++%schedule.length];action(act,act==='bench'||act==='sleep'?8:act==='shot'?3.4:4.7);
     }else return true;
   }else if(n.age>limit){
     const act=schedule[next%schedule.length];
     targetX=X+(act==='bench'?3.9:(Math.random()-.5)*16);
     // Stop in front of the seat before folding the legs and sitting back.
     targetZ=Z+(act==='bench'?-field.d-1.02:(Math.random()-.42)*9);
     action('walk',14);
   }
   if(mode==='shot')faceDir=atan2(X+(n.x>X?1:-1)*field.w-n.x,Z-n.z);
   if(mode==='bench'){
     faceDir=0;
     n.x=damp(n.x,targetX,12,dt);n.z=damp(n.z,targetZ,12,dt);
   }
   return false;
 }
 function soundPractice(){
   audio.fx(B?'net':'grass',.44);
   if(B)react('cheer',.52);
 }
 function tick(p,t,dt,chat,yaw,title){
   const S=n.session,dialog=chat.active&&chat.partner===api;
   if(dialog||S||hurt||guard||title)n.hello=0;
   n.hello=max(0,(n.hello||0)-dt);
   const greeting=sin(n.hello*PI/1.53)**2;
   const near=n.hello>0||distance(p)<3.35&&p.grounded&&!title;
   const offered=S?.state==='offer',playing=S&&!offered;
   const show=(!!S||dialog||distance(p)<68)&&!p.indoor;
   root.visible=show;ball.visible=spot.visible=show;
   if(!show)return;
   n.age+=dt;
   n.react=max(0,n.react-dt);
   if(!playing)n.jump=max(0,n.jump-dt);
   shock=max(0,shock-dt);if(!shock)force=0;
   guard=max(0,guard-dt);hurt=max(0,hurt-dt);
   const idle=!S&&!dialog&&!guard&&!hurt;
   let walking=false;
   if(idle)walking=routine(dt,near);
   else if(!S)action('wait',1);
   if(dialog||offered||idle&&near)faceDir=atan2(p.x-n.x,p.z-n.z);
   if(playing&&!dialog){
     walking=n.moving;
     faceDir=n.direction??n.face;
   }
   if(!playing){
     if((hurt||guard)&&!title&&p.y<1.1){
       const dx=n.x-p.x,dz=n.z-p.z,d=hypot(dx,dz);
       if(d>.001&&d<1.08){n.x+=dx*(1.08-d)/d;n.z+=dz*(1.08-d)/d}
     }
     n.x=clamp(n.x+offX*dt,X-field.w+1,X+field.w-1);n.z=clamp(n.z+offZ*dt,Z-field.d-1.6,Z+field.d-.4);
   }
   offX*=Math.exp(-dt*9);offZ*=Math.exp(-dt*9);
   n.face+=angle(faceDir-n.face)*(1-Math.exp(-dt*11));n.walk=damp(n.walk,walking?1:0,12,dt);
   const chasing=playing&&S.chasing&&walking;
   phase+=dt*(chasing?17:playing?13:7)*n.walk;
   const act=idle?mode:'',age=n.age;
   const sleep=act==='sleep'||act==='bench',ready=playing&&!B&&!dialog;
   const catching=ready&&S.state==='catch',passing=ready&&S.state==='throw'&&S.age<.33;
   const reaching=ready&&S.sprung&&S.diveTime<1.6*S.peak&&
     (S.state==='flight'||S.state==='result');
   const load=catching?sin(clamp(S.age/.54,0,1)*PI):0;
   const follow=passing?1-S.age/.33:0;
   const crouch=guard>0||act==='laces',sad=hurt>0||guard>0;
   const cheer=n.react>0&&mood==='cheer',oops=n.react>0&&mood==='oops';
   const ballHand=act==='dribble'||(B&&act==='walk'),juggle=act==='juggle',spin=act==='spin',miss=act==='miss';
   const dive=n.dive||0,tilt=-dive*(1.23-.62*n.jump);
   const shoot=act==='shot',throwing=shoot?clamp((age-.65)/1.62,0,1):0;
   const bounce=abs(sin(phase))*.069*n.walk;
   const blink=(t+(B?2:0))%4.8<.122;
   stagger=damp(stagger,crouch?1:0,11,dt);
   n.sitting=damp(n.sitting,sleep?1:0,8,dt);
   const rest=n.sitting,lying=B?0:rest,seated=B?rest:0;
   // The footballer rests on his back. The basketball player's thighs rest
   // on the bench top at .834, with his shins hanging over the front edge.
   const sitBack=.63*seated*seated;
   shadow.scale.y=.68+1.48*lying;
   shadow.position.z=-.58*lying-sitBack;
   shadow.position.y=.019-.015*lying;
   root.position.set(n.x,n.y,n.z);root.rotation.y=n.face;
   const fold=stagger*1.056+(ready?.265:0)*(1-stagger)+load*.24;
   const tuck=.658*(1-cos(fold));
   pose.position.y=bounce+.198*lying+.24*seated+.09*sin(PI*seated)-tuck-.27*abs(dive)+n.jump;
   if(shoot&&B)pose.position.y+=.51*sin(PI*clamp((age-.32)/.69,0,1));
   pose.rotation.x=damp(pose.rotation.x,lying>.03?-1.386*lying:sad?.46*stagger+hurt*.29:act==='laces'?.52:ready?.114+.13*load+.19*follow+(chasing?.079:0):act==='balance'?-.19:n.walk*.126,12,dt);
   pose.rotation.z=damp(pose.rotation.z,tilt+(.026*sin(t*2.7)+.05*sin(phase)*n.walk-(oops?.16:0))*(1-stagger)*(1-rest),16,dt);
   // Hips are the pivot of the torso. Compensate for lean before placing the feet.
   const lean=pose.rotation.x;
   pose.position.y+=.86*(1-cos(pose.rotation.z))+.8*(1-cos(lean))*(1-lying);
   pose.position.z=lying*.67-.8*sin(lean)*(1-lying)-stagger*.096-sitBack;
   head.position.z=.01*lying;
   head.rotation.set((act==='phone'?.37:rest*.345+sin(t*3)*(.035-.025*lying))+(dialog?chat.syllable*.095:0)+(shoot?-.23:0)+(juggle?.22:0)+stagger*.18,
     sin(t*1.9)*(.088-.067*lying)+(miss?.52*sin(t*6):0),.046*sin(t*2)*(1-lying)+rest*.23+hurt*.42);
   expression(sad?'ouch':dialog&&chat.portoSpeaking&&chat.syllable>.35?'talk':sleep||blink?'sleep':cheer||greeting>.27?'happy':oops||miss?'shock':ready?'ready':'smirk');
   phone.visible=act==='phone';dream.visible=sleep;
   dream.position.set(0,-lying*1.12+.34*seated,-lying*1.14-sitBack);
   if(sleep)dream.children.forEach((a,i)=>{
     const u=(t*.42+i/3)%1;
     a.position.set(.56+.31*u,2.14+u*.88,.11);a.scale.setScalar(sin(u*PI)*.91);a.rotation.z=.24*sin(t+i);
   });
   const bounceBall=abs(sin(t*4.82)),footHop=abs(sin(age*3.67));
   localBall.set(.617,1.005,.461);
   if(offered)localBall.set(.584,1.32,.81);
   else if(crouch||sleep||act==='phone'||stagger>.1)localBall.set(.94,R+.015,.42);
   else if(ballHand)localBall.set(.754,R+.758*bounceBall,.421);
   else if(spin)localBall.set(.852,1.841+.046*sin(t*4),.22);
   else if(juggle)localBall.set(sin(age*3.67+PI/2)*.22,.68+footHop*1.14,.86);
   else if(act==='balance')localBall.set(0,2.884,.098);
   else if(miss)localBall.set(.7+sin(PI*age/4.7)*1.32,R+.58*abs(sin(age*3))*(1-age/4.7),.67);
   else if(!B&&act==='walk')localBall.set(.208*sin(phase),R+.071*abs(sin(phase)),.88+.187*cos(phase));
   else if(shoot)localBall.set(.21,B?1.92:R,.883);
   else if(act==='stretch'||act==='wipe')localBall.set(-.646,1.04,.398);
   if(!playing){
     pose.localToWorld(vec.copy(localBall));
     if(seated>.1){
       vec.set(-.86,R-.005,.18);root.localToWorld(vec);
     }else if(lying>.35||stagger>.09||sad){
       vec.set(.97,R-.005,.197);root.localToWorld(vec);
     }
     if(throwing>0){
       const u=sin(throwing*PI),sign=n.x>X?1:-1;
       vec.lerp(practiceTarget.set(X+sign*(B?AmberPark.rim:field.w),B?AmberPark.height:1.04,Z),u);
       vec.y+=sin(u*PI)*(B?3.14:1.11);
     }
     vec.y=max(.042+R,vec.y);ball.position.lerp(vec,1-Math.exp(-dt*(shoot?39:19)));
     if(B&&!sleep){ball.rotation.y+=dt*(spin?16:1.3);ball.rotation.x+=dt*(shoot?6:.59)}
     else if(juggle||shoot&&throwing>0&&throwing<1||act==='walk')ball.rotation.x+=dt*6;
     if(throwing>.43&&throwing<.58&&distance(p)<16&&!n.scored){
       n.scored=true;soundPractice();
     }else if(!shoot)n.scored=false;
     if(ballHand&&bounceBall<.2&&distance(p)<12&&t-(n.lastTap||0)>.44){
       n.lastTap=t;audio.fx('dribble',.32);
     }
     spot.position.set(ball.position.x,.059,ball.position.z);spot.scale.set(.51,.42,1);
   }
   for(const [j,l] of sides.entries()){
     const {s,leg,knee,shoe,upper,lower,hand,elbow,shoulder,cuff}=l;
     const step=sin(phase)*s*n.walk;
     leg.rotation.x=step*.65*(1-stagger)-PI*.5*seated-.13*lying-fold-lean*(1-rest);
     knee.rotation.x=2*fold+1.49*seated+.32*lying;
     if(juggle&&sin(age*3.67+PI/2)*s>0)leg.rotation.x-=.93*(1-footHop);
     if(shoot&&!B&&j)leg.rotation.x-=1.22*sin(PI*clamp((age-.41)/.47,0,1));
     leg.rotation.z=s*(.038*(1-seated)+stagger*.148+(ready?.154:0));
     leg.position.y=.8+max(0,-cos(phase)*s)*n.walk*.146;
     // Keep the soles level on planted steps, even midway through the recoil.
     legRotation.copy(pose.quaternion).multiply(leg.quaternion).multiply(knee.quaternion);
     flat.copy(legRotation).invert();
     shoe.quaternion.copy(flat);
     shoe.rotateY(.076*s);shoe.rotateX(-1.18*lying);
     ankle.copy(knee.position).applyQuaternion(leg.quaternion).add(leg.position)
       .applyQuaternion(pose.quaternion).add(pose.position);
     shoe.position.set(0,-.305,0);
     ankle.addScaledVector(vec.copy(shoe.position).applyQuaternion(legRotation),1);
     const planted=(1-rest)*(1-abs(dive))*(1-n.walk)*min(1,stagger*4);
     // As he lies down, the point of contact rolls from the studs to the heel.
     const floor=B?.144:.15+lying*(.098-.032*lying);
     const lift=max(0,floor-ankle.y)-max(0,ankle.y-floor)*max(planted,lying);
     shoe.position.add(vec.set(0,lift,.05).applyQuaternion(flat));
     const h=targetHand.set(s*.576,.782+.146*abs(step),.112+.414*step);
     if(offered)h.set(.515+s*.266,1.19,.727);
     else if(lying>.6)h.set(.55*s,1.77,-.026);
     else if(seated>.6)h.set(.237*s,1.12,.39);
     else if(guard>0)h.set(s*.49,2.31+.018*sin(t*14),.21);
     else if(sad)h.set(s*.544,1.36,.453);
     else if(dialog&&!j)h.set(-.686,1.167+chat.syllable*.266,.482);
     else if(reaching){
       pose.worldToLocal(h.set(n.x-S.side*.54,S.gloveY,S.gloveZ));
       h.x+=s*.238;h.z=max(h.z,.65);h.sub(shoulder).clampLength(0,1.08).add(shoulder);
     }
     else if(catching){
       pose.worldToLocal(h.set(S.b.x,S.b.y,S.b.z));
       h.x+=s*.263;h.y-=.064;h.z-=.067;
     }else if(passing)h.set(s*(.55-.24*follow),1.01+.64*follow,.27+.57*follow);
     else if(chasing)h.set(s*.62,.99+.174*step,.22+.445*step);
     else if(cheer)h.set(.247*s+.16*s*sin(t*22),1.312,.541);
     else if(oops)h.set(s*.579,1.78,.349);
     else if(ready)h.set(s*.87,1.02+.36*(S.stance||0)+.066*sin(t*3.1),.32);
     else if(playing&&B&&j)h.set(.636,1.106+.093*sin(t*2),.15);
     else if(act==='phone'&&j){
       h.set(.33,1.172+.042*sin(t*4),.537);phone.position.copy(h);phone.position.y+=.16;phone.rotation.set(-.18,-.321,.05);
     }else if(act==='laces')h.set(.24*s,.686+.071*sin(t*16)*s,.251);
     else if(act==='stretch'&&j)h.set(.582,1.81+.24*sin(t*4),.21);
     else if(act==='wipe'&&j)h.set(.46*sin(t*3),2.21,.487);
     else if(ballHand&&j)h.set(.754,.99+.418*bounceBall,.421);
     else if(spin&&j)h.set(.852,localBall.y-.36,.22);
     else if(shoot&&B)h.set(.161+s*.293,1.72+.463*sin(throwing*PI),.669);
     else if(!playing&&!sleep&&!juggle&&!spin&&!miss&&!shoot&&act!=='balance'&&act!=='phone'&&(act!=='walk'||B)&&localBall.x*s>0)
       h.set(s*.826,.98,.46);
     if(greeting&&!j){
       h.x+=(-.795+.122*sin(t*16)-h.x)*greeting;
       h.y+=(1.763+.062*cos(t*16)-h.y)*greeting;
       h.z+=(.427-h.z)*greeting;
     }
     hand.position.lerp(h,catching?min(1,.38+S.age*6):1-Math.exp(-dt*(reaching?24:16)));
     elbow.lerpVectors(shoulder,hand.position,.5);
     elbow.x+=s*.091;elbow.z-=.121;elbow.y-=.107;
     bone(upper,shoulder,elbow);bone(lower,elbow,hand.position);
     cuff.position.lerpVectors(shoulder,elbow,.91);cuff.quaternion.copy(upper.quaternion);
   }
 }
 function greet(){
   if(!guard&&!hurt&&!n.session&&mode!=='sleep'&&mode!=='bench')n.hello=1.53;
 }
 const api={name:field.name,field,n,ball,spot,reset,tick,greet,reachable,distance,headTop,bounce,impact,tackle,react,move,
   finish(){action('wait',1)},get label(){return n.session&&n.session.state!=='offer'?'endSport':'playSport'}};
 return api;
}
