'use strict';
// Le seuil est celui du chalet est. Le salon et le jardin partagent ensuite le même sol.
function AmberSeuil(T,art,scene,world){
 const {g,b,gem,dot,sign,line,planter,petals,bake,leaf,glow,cyl}=art;
 const {ground}=SnowMotion,base=ground(29,0)-.1;
 const facade=g(scene,29.3,base,0,-Math.PI/2),wood=0x713e3b,pine=0x1b5245,cream=0xffefc9;
 b(facade,wood,0,3.34,.22,4.81,.94,.33);
 b(facade,0xe8a454,0,3.34,.413,4.61,.835,.082);
 b(facade,pine,0,3.34,.471,4.5,.74,.056);
 sign(facade,'Chez Antoine','#19483f','#fff1bb',0,3.34,.504,3.27,.684,51);
 for(const d of [-1,1]){
   const x=d*1.912;
   line(facade,wood,x,3.75,.28,x,4.22,.18,.046);
   petals(facade,x,3.34,.536,0xfffcdd,.231,6,0xffac20);
   b(facade,0xfff9ff,d*1.67,3.84,.18,1.53,.145,.49);
   const cx=d*2.97;
   b(facade,wood,cx,.845,.417,2.03,.473,.44);
   b(facade,0x29716a,cx,.849,.639,2.089,.289,.067);
   for(let i=-2;i<=2;i++){
     const x=cx+i*.373,y=1.145+.123*Math.cos(4*i+d);
     line(facade,0x3d673d,x,1,.525,x,y+.128,.594,.031);
     leaf(facade,0x75af3d,x,1.012,.536,.88,.53,.26,.073);
     petals(facade,x,y+.123,.609,i%2?0xff6165:0xffcf38,.143);
   }
   for(const j of [0,1]){
     const x=d*(1.52+j*.91);
     planter(facade,x,.092,1.05,.51-j*.18,j?0xb64632:pine,j?0xffde36:0xff7263);
     world.add(28.25,x,.38,0,base,base+.69,0,true,'wood');
   }
   for(let j=0;j<6;j++){
     const x=d*(1.63+j*.49);
     b(facade,0xffd798,x,.577,2.802,.32,1.025,.151);
     cyl(facade,cream,x,1.145,2.802,.009,.246,.21,4).rotation.y=Math.PI/4;
     if(j%2)petals(facade,x,.672,2.899,0xed4860,.112);
   }
   for(const h of [.31,.872])b(facade,0xc17b4e,2.86*d,h,2.74,2.97,.127,.163);
   world.add(26.56,2.86*d,.119,1.49,base,base+1.12,0,false,'wood');
   for(let i=0;i<20;i++){
     const x=d*(1.63+.139*i),z=2.04+Math.sin(7*i)*.473;
     dot(facade,[0x2a725c,0x499657,0x499339][i%3],x,.33,z,.383,.453,.38);
     if(i%2)dot(facade,0xfff8ff,x,.58,z-.09,.398,.255,.372);
     if(i%3===0)petals(facade,x,.808,z+.11,i%2?0xe53e5e:0xffc72d,.19);
   }
   world.add(27.27,2.94*d,.61,1.39,base,base+.48);
   for(let j=0;j<7;j++){
     const a=d*(.37+.45*j),y=4.964+.35*Math.cos(a*1.47);
     gem(facade,0x185851,a,y,.325,.41,.162,.213).rotation.z=d*.38;
     dot(facade,glow([0xffdb55,0xff6383,0xa3ffca][j%3]),a,y-.112,.481,.071);
   }
 }
 for(let j=0;j<6;j++){
   const x=28.74-j*.89,z=.091*Math.sin(j*4);
   cyl(scene,j%2?0xd4a17f:0xbd8880,x,ground(x,z)+.017,z,.59,.085,.64,7).scale.z=.927;
 }
 b(facade,0x633f43,0,.142,.494,2.64,.18,.841);
 b(facade,0xca8862,0,.238,.498,2.63,.068,.852);
 world.add(28.795,0,.424,1.32,base,base+.269);
 // Laisser devant la couronne la place du visage d’Amber, plus large que ses pieds.
 world.add(28.938,0,.394,1.279,base,base+2.748);
 bake(facade);
}
function AmberMaison(T,art,scene,world,fx,audio){
 const {PI,sin,cos,min,max,abs,hypot}=Math,{clamp,damp}=SnowMotion;
 const {g,b,dot,gem,sign,line,leaf,petals,planter,cyl,bake,arc,glow,sprig,shadow,plant,mesh}=art;
 const oak=0x93492e,bark=0x563338,trim=0x64313c,honey=0xd38449,pine=0x1b5b4b,sage=0x609467;
 const milk=0xffedc4,snow=0xfff9fe,brass=0xe6a13d,cranberry=0xc33346,ink=0x29233a;
 const lit=glow(0xffdd85),ice=glow(0xc9f9ff),fire=glow(0xff8431);
 const rand=AmberHiver.random(8653);
 const wall=g(scene),room=g(scene),yard=g(scene),far=g(scene),furniture=g(scene);
 const solid=(x,z,w,d,top,kind='wood',y=-.3,a=0)=>world.add(x,z,w/2,d/2,y,top,a,false,kind);
 const bulb=(p,x,y,z)=>{dot(p,lit,x,y,z,.082,.124,.082);cyl(p,bark,x,y+.098,z,.059,.079)};
 // Seules les suspensions s'effacent au passage de la caméra. Le motif de
 // trame conserve les contours pixellisés sans faire bondir le zoom.
 const suspended=g(scene);
 function string(parent,a,v,y,z,sag,n){
   const p=g(suspended);
   parent.updateWorldMatrix(true,false);p.applyMatrix4(parent.matrixWorld);
   let last=[a,y,z];
   for(let i=1;i<=n;i++){
     const u=i/n,x=a+(v-a)*u,h=y-sag*sin(u*PI);
     line(p,bark,...last,x,h,z,.016);last=[x,h,z];
     if(i%2)bulb(p,x,h-.126,z);
   }
 }
 function shelf(p,x,y,z,w){
   b(p,oak,x,y,z,w,.135,.654);b(p,honey,x,y+.061,z,w+.023,.043,.659);
   for(const s of [-1,1]){
     line(p,trim,x+s*(w/2-.22),y-.341,z-.24,x+s*(w/2-.22),y-.046,z+.16,.051);
   }
 }
 function books(p,x,y,z,n){
   for(let j=0;j<n;j++){
     const h=.373+.22*rand(),c=[pine,cranberry,0x494768,honey,0x488579][j%5];
     b(p,c,x+j*.147,y+h/2,z,.135,h,.348);
     for(const m of [.08,.14])b(p,milk,x+j*.147,y+m,z+.177,.136,.021,.015);
   }
 }
 function flowerPicture(p,x,y,z,w,h,color){
   const f=g(p,x,y,z);
   b(f,trim,0,0,0,w,h,.115);b(f,honey,0,0,.063,w-.091,h-.091,.056);
   b(f,milk,0,0,.099,w-.17,h-.17,.04);b(f,0xeac592,0,-.335*h,.126,.52*w,.031,.021);
   line(f,0x548049,0,-.27*h,.13,-.04,.111*h,.13,.024);
   for(const s of [-1,1])gem(f,s>0?sage:pine,s*.111*w,-.115*h,.153,.127*w,.08,.037).rotation.z=s*.48;
   petals(f,-.03,.127*h,.151,color,w*.223,7,0xf99827);
 }
 function floorPot(p,x,z,r,flower){
   planter(p,x,0,z,r,rand()>.42?0xc55934:pine,flower);
   solid(x,z,1.34*r,1.34*r,r*1.1);shadow(scene,x,.012,z,r*.89,r*.71);
 }
 function jar(p,x,y,z,r,c){
   cyl(p,c,x,y+r*.69,z,r,r*1.38,r*.85);
   cyl(p,0x643837,x,y+r*1.45,z,r*.92,r*.22);
   cyl(p,honey,x,y+r*1.62,z,r*.91,r*.124);
   b(p,milk,x,y+r*.718,z+.914*r,r*1.15,r*.584,.036);
   b(p,sage,x,y+r*.72,z+.94*r,r*.272,r*.355,.051,.23);
 }
 const hemi=new T.HemisphereLight(0xfff1de,0xd4adbd,1.83),sun=new T.DirectionalLight(0xffd9ae,1.9);
 sun.position.set(-11,20,-21);sun.target.position.set(0,0,-7);
 scene.add(hemi,sun,sun.target);
 const lamp=new T.PointLight(0xffad5b,6.1,10,1.53);
 lamp.position.set(-3.7,3.16,2.28);scene.add(lamp);
 const ember=new T.PointLight(0xff8a35,3.29,5.4,1.74);ember.position.set(-7.12,1.28,-.38);scene.add(ember);
 const sideLight=new T.DirectionalLight(0xcce6ff,.69);sideLight.position.set(4,6,8);scene.add(sideLight);
 // Plancher, lambris et poutres. Le passage central mène directement à la terrasse.
 b(room,trim,0,-.18,2,18,.32,14.4);
 for(let j=0;j<28;j++){
   let x=-9;const z=-4.75+j*.5;
   while(x<8.999){
     const w=min(9-x,x===-9?.82+rand()*3:3.85+rand()*1.41);
     b(room,[0xb46238,0xbd6b40,0xc57847,0xca8053][Math.floor(rand()*4)],x+w/2,-.067,z,w-.016,.134,.488);
     if(w>.5)for(let k=0;k<2;k++)b(room,0x814135,x+.068,-.001,z+.27*k-.14,.031,.006,.029);
     if(rand()>.51&&w>1.3)b(room,0xb06036,x+.67,.001,z-.095,.789,.004,.021);
     x+=w;
   }
 }
 function panel(x,z,w,a){
   const p=g(wall,x,0,z,a);
   b(p,0xf1ba80,0,3,0,w,6,.28);
   for(let j=0;j<7;j++)b(p,j%2?pine:0x2d6750,0,.123+.23*j,.141,w,.22,.043);
   for(const h of [.127,1.639,5.65])b(p,trim,0,h,.195,w,.177,.167);
   for(let k=0;k<Math.round(w/.584);k++)b(p,0x28604e,-w/2+.24+.59*k,.803,.184,.044,1.462,.063);
   for(const s of [-1,1])b(p,bark,s*(w/2-.125),3,.14,.278,6,.354);
   return p;
 }
 const west=panel(-9,2,14,PI/2),east=panel(9,2,14,-PI/2),front=panel(0,9,18,PI);
 panel(-7.74,-5,2.52,0);panel(7.74,-5,2.52,0);
 solid(-9,2,.41,14.6,8);solid(9,2,.41,14.6,8);solid(0,9,18,.41,8);
 b(wall,oak,0,6.12,2,18,.19,14.47);
 for(let i=-2;i<=2;i++){
   b(wall,trim,3.55*i,5.829,2,.293,.375,14.25);
   b(wall,oak,3.55*i,5.641,2,.337,.078,14.25);
 }
 for(let k=0;k<3;k++){
   const x=(k-1)*5.1,z=k===1?3.5:1.28;
   line(room,trim,x,4.46,z,x,6,z,.033);
   cyl(room,brass,x,4.5,z,.12,.17);
   cyl(room,k===1?cranberry:pine,x,4.188,z,.233,.519,.781,12);
   cyl(room,brass,x,3.916,z,.794,.063);
   dot(room,lit,x,3.86,z,.426,.205,.425);
 }
 // Le relief du cadre et des carreaux dépasse du mur jusque devant la caméra.
 solid(0,8.581,2.677,.486,3.83);
 // Porte de la place, crochet pour la veste et carte du village.
 b(front,trim,0,1.861,.243,2.65,3.827,.209);
 b(front,0x326956,0,1.799,.354,2.29,3.56,.126);
 for(let i=-2;i<=2;i++)b(front,pine,.436*i,1.697,.433,.404,3.27,.068);
 b(front,bark,0,2.56,.494,1.63,1.277,.143);
 b(front,lit,0,2.56,.574,1.455,1.085,.06);
 for(let d=-1;d<=1;d++)b(front,bark,d*.415,2.56,.61,.065,1.086,.034);
 b(front,bark,0,2.55,.61,1.46,.06,.034);
 dot(front,brass,.869,1.306,.49,.108);
 b(front,pine,0,4.087,.26,2.74,.542,.13);sign(front,'La place','#1c564a','#ffedb9',0,4.08,.338,2.619,.463);
 b(room,0x9a3e34,0,.01,7.853,2.937,.021,1.315);
 for(let i=-6;i<=6;i++)b(room,0xf4b969,i*.215,.023,7.868,.055,.013,.933);
 for(const d of [-1,1]){
   flowerPicture(front,d*3.1,2.727,.236,1.36,1.864,d===1?cranberry:0x8462d6);
   floorPot(furniture,d*2.19,7.971,.684,d===1?0xffda49:0xff8884);
 }
 // L’horloge du chalet suit l’heure locale, même après la mise en veille de l’onglet.
 const casing=g(furniture,7.636,3.519,-4.764);
 b(casing,trim,0,-.477,0,1.04,1.953,.29);
 b(casing,oak,0,-.637,.085,.943,1.571,.226);
 b(casing,bark,0,-1.052,.208,.72,.736,.06);
 b(casing,brass,0,-1.487,.127,1.17,.102,.41);
 b(casing,trim,0,-1.589,.12,.984,.115,.361);
 for(const d of [-1,1]){
   b(casing,oak,d*.402,.885,.063,1.11,.19,.425,-d*.512);
   b(casing,pine,d*.413,.975,.061,1.217,.107,.518,-d*.512);
   b(casing,honey,d*.433,-1.053,.223,.118,.772,.103);
   dot(casing,brass,d*.43,-1.346,.281,.065);
 }
 petals(casing,0,.949,.314,0xfffcdd,.138);
 for(const [z,r,c] of [[.147,.849,bark],[.248,.787,brass],[.321,.714,0xffedbd]]){
   cyl(casing,c,0,0,z,r,.154,r,16).rotation.x=PI/2;
 }
 for(let j=0;j<12;j++){
   const a=j*PI/6;
   b(casing,j%3?bark:cranberry,.589*sin(a),.589*cos(a),.409,j%3?.041:.076,j%3?.072:.129,.029,-a);
 }
 dot(casing,brass,0,0,.521,.092);
 const clockwork=g(scene,7.636,3.519,-4.764),pendulum=g(clockwork,0,-.594,.309);
 b(pendulum,brass,0,-.29,0,.055,.585,.051);gem(pendulum,brass,0,-.551,0,.184,.198,.089);
 dot(pendulum,lit,0,-.537,.071,.089,.092,.047);
 bake(pendulum);
 const hands=[.382,.527,.563].map((r,j)=>{
   const a=g(clockwork,0,0,.433+.028*j);
   b(a,[pine,ink,cranberry][j],0,r*.409,0,[.084,.055,.021][j],r*1.148,.023);return a;
 });
 let lastSecond=-1;
 function clockTick(){
   const stamp=Math.floor(Date.now()/1000);
   if(lastSecond===stamp)return;
   lastSecond=stamp;
   const d=new Date(stamp*1000),s=d.getSeconds(),m=d.getMinutes()+s/60,h=d.getHours()+m/60;
   hands[0].rotation.z=-PI*h/6;hands[1].rotation.z=-PI*m/30;hands[2].rotation.z=-PI*s/30;
 }
 // La baie est sur deux rails. Le vantail coulissant passe réellement derrière le verre fixe.
 b(wall,trim,0,5.175,-5,13.2,1.8,.335);
 for(const s of [-1,1]){
   solid(5.58*s,-5,6.84,.435,8);
   b(wall,pine,4.323*s,.487,-5,4.319,.974,.322);
   b(wall,honey,4.323*s,.972,-4.88,4.412,.152,.606);
   for(let j=0;j<3;j++)b(wall,trim,s*(2.18+2.151*j),2.589,-5,.142,3.33,.339);
   for(const y of [1.01,3.49,4.307])b(wall,trim,4.33*s,y,-5,4.43,.107,.301);
   for(let j=-2;j<=2;j++){
     const x=4.316*s+j*.748;
     if(j%2===0)planter(furniture,x,1.056,-4.717,.245,j?0xcb7349:pine,j?0xffc543:0xff677c);
     else jar(furniture,x,1.065,-4.707,.178,0xc48355);
   }
 }
 solid(0,-5,4.33,.34,7,'beam',4.26);
 const glass=new T.MeshBasicMaterial({color:0x9bdffc,side:T.DoubleSide,transparent:true,opacity:.126,depthWrite:false});
 const reflection=new T.MeshBasicMaterial({color:0xfffaff,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide});
 function pane(host,x,y,z,w,h){
   mesh(host,new T.PlaneGeometry(w,h),glass,x,y,z);
   for(let k=0;k<2;k++)mesh(host,new T.PlaneGeometry(k?.036:.094,h*.36),reflection,x+w*.237+.152*k,y+.22*h,z+.011).rotation.z=-.49;
 }
 for(const s of [-1,1])pane(scene,s*4.336,2.67,-4.945,4.224,3.235);
 const slider=g(scene,0,0,-5.216),frame=g(slider);
 pane(slider,0,2.164,0,4.257,4.204);
 for(const s of [-1,1]){
   b(frame,0x31604b,2.062*s,2.16,0,.171,4.257,.137);
   b(frame,brass,2.055*s,2.14,.083,.045,4.091,.028);
   for(const y of [1.14,1.878])b(frame,bark,-1.835,y,s*.132,.07,.07,.237);
   b(frame,brass,-1.835,1.51,.227*s,.085,.816,.085);
 }
 for(const y of [.107,4.197])b(frame,pine,0,y,0,4.211,.209,.149);
 b(frame,0x33684f,0,3.496,0,4.176,.099,.149);
 b(frame,0x33684f,0,3.847,0,.101,.707,.16);
 bake(frame);
 const gate=solid(0,-5.216,4.313,.195,4.263,'glass');
 for(const y of [.016,4.336])b(wall,brass,0,y,-5.217,12.95,.052,.203);
 // Les plis restent attachés à la tringle et à la patère. Seul l’ourlet
 // se soulève au courant d’air quand la baie est ouverte.
 const hems=[];
 line(wall,trim,-6.84,4.682,-4.562,6.84,4.682,-4.562,.053);
 for(const s of [-1,1]){
   const x0=s*6.13;
   const hem=g(scene,x0,1.94,-4.556);hems.push(hem);
   dot(wall,brass,s*6.84,4.682,-4.562,.122);
   for(let j=0;j<6;j++){
     const f=(j-2.5)*.167,shade=j%2?0xb63049:0xe85850;
     const twist=j%2?.37:-.37,pleat=.09*cos(j*PI);
     b(wall,shade,x0+f*.947,3.291,-4.556,.208,2.745,.182,-f*.094,0,twist);
     b(wall,brass,x0+f*1.061,4.654,-4.55,.064,.186,.111);
     b(hem,shade,f*.924,-.895,.011,.227,1.826,.186,f*.158,0,twist);
     b(hem,0xffcf71,f*1.056,-1.685,.138+pleat*.327,.201,.062,.047,0,0,twist);
     if(j%2===0)b(hem,milk,f*1.025,-1.472,.146,.093,.093,.039,PI/4);
   }
   b(wall,brass,x0,1.94,-4.451,.954,.166,.232);
   b(wall,honey,x0,1.947,-4.321,.945,.043,.039);
   b(wall,pine,x0,1.947,-4.279,.246,.246,.081,PI/4);
   dot(wall,lit,x0,1.947,-4.212,.077);
   bake(hem);
 }
 string(room,-7,7,5.344,-4.414,.616,36);
 // Coin lecture, coussins et tapis circulaire tissé.
 const rug=g(room,-4.587,.016,2.26);
 for(let j=0;j<5;j++)cyl(rug,[0x9d3d37,milk,0xcc4c36,0xee9b54,0xc1533a][j],0,j*.004,0,[2.994,2.821,2.775,2.54,2.466][j],.011,undefined,24);
 for(let j=0;j<24;j++){
   const da=j*PI/12;
   b(rug,milk,2.65*sin(da),.026,2.65*cos(da),.089,.01,.101,0,0,da);
   b(rug,0xed9a5c,2.178*sin(da),.025,2.178*cos(da),.245,.009,.245,0,0,da+PI/4);
 }
 const sofa=g(furniture,-6.458,0,2.917,PI/2);
 b(sofa,trim,0,.25,0,4.198,.33,1.557);
 b(sofa,0x23665b,0,1,-.568,4.228,1.394,.435,0,-.108);
 for(let i=-1;i<=1;i++){
   if(i)b(sofa,0x328577,i*1.226,.55,.084,1.217,.439,1.367);
   b(sofa,0x479b80,i*1.226,1.206,-.313,1.208,1.01,.385,0,-.145);
   for(const s of [-1,1])dot(sofa,0x2b6858,i*1.226+.258*s,1.236,-.116,.046);
 }
 for(const s of [-1,1]){
   b(sofa,0x2a7669,s*1.992,.766,.012,.399,.973,1.519);
   b(sofa,0x51a47e,s*1.992,1.268,.012,.412,.12,1.53);
   const pillow=g(sofa,s*1.439,1.046,.179,s*.34);
   pillow.rotation.z=s*.237;
   b(pillow,s>0?0xf9b04b:0xec5953,0,0,0,.69,.683,.305);
   b(pillow,milk,0,0,.165,.312,.312,.021,PI/4);
   b(pillow,s>0?0xe46c36:0xd43b4b,0,0,.183,.143,.143,.021,PI/4);
 }
 const cushion=g(scene,-6.374,.332,2.917,PI/2);
 b(cushion,0x368f79,0,.219,0,1.217,.439,1.367);
 b(cushion,0x5bad8e,0,.337,.686,1.204,.02,.026);
 bake(cushion);
 const contactSeat=shadow(scene,-6.127,.779,2.917,.44,.49,.21);
 contactSeat.visible=false;
 const seat=solid(-6.34,2.917,3.723,1.312,.78,'sofa',-.3,-PI/2);solid(-7.023,2.917,.42,4.292,1.699);
 for(const k of [-1,1])solid(-6.45,2.917+1.986*k,1.411,.392,1.34);
 const table=g(furniture,-3.847,0,2.96,.07);
 for(const s of [-1,1])for(const d of [-1,1])b(table,trim,s*.59,.342,d*.895,.158,.684,.163);
 b(table,oak,0,.663,0,1.533,.189,2.191);b(table,honey,0,.78,0,1.572,.092,2.247);
 solid(-3.847,2.96,1.565,2.242,.845,'wood',0,.07);
 shadow(scene,-3.92,.053,2.971,1.08,1.36);
 planter(table,.36,.83,-.671,.221,0xab4436,0xffd64b);
 for(const s of [-1,1]){
   b(table,pine,s*.248,.852,.41,.49,.05,.694,.133*s);
   b(table,milk,s*.244,.92,.41,.467,.076,.624,.133*s);
   for(let j=0;j<6;j++)b(table,0x9c725e,s*.244,.963,.225+.066*j,.286,.008,.019,.133*s);
 }
 cyl(table,cranberry,-.329,1.027,-.498,.159,.367,.13);
 cyl(table,0x58231c,-.329,1.213,-.498,.143,.013);
 arc(table,cranberry,-.48,1.044,-.498,.123,.032);
 // Poêle en fonte et réserve de bois.
 const stove=g(furniture,-8.074,0,-1.724,PI/2);
 b(stove,bark,0,.079,0,2.592,.161,1.991);
 b(stove,ink,0,.939,0,1.755,1.704,1.373);
 b(stove,0x773b36,0,.886,.69,1.462,1.03,.06);
 b(stove,0x442438,0,.898,.731,1.285,.898,.038);
 for(let j=-2;j<=2;j++)b(stove,0x9d3c25,j*.228,.606,.768,.224,.19,.068,j*.189);
 for(let j=-1;j<=1;j++)b(stove,brass,j*.37,1.608,.712,.236,.077,.064);
 b(stove,0x463546,0,1.891,0,1.949,.206,1.504);
 cyl(stove,0x443347,0,4.041,-.367,.323,4.42);
 for(let j=0;j<3;j++)cyl(stove,brass,0,2.59+1.28*j,-.367,.34,.098);
 solid(-7.987,-1.724,1.624,1.838,1.977);solid(-8.454,-1.724,.71,.712,6);
 const flames=[];
 for(let j=-3;j<=3;j++)flames.push(gem(scene,j%2?fire:lit,-7.285,.809,-1.724-j*.155,.067,.331,.164));
 for(let j=0;j<10;j++){
   const z=-3.825+j%3*.348+.101*Math.floor(j/3),y=.182+Math.floor(j/3)*.295;
   line(furniture,bark,-8.787,y,z,-7.357,y,z,.186);
   line(furniture,honey,-7.356,y,z,-7.341,y,z,.151);
 }
 solid(-8.09,-3.429,1.304,1.26,1.049);
 flowerPicture(west,-.86,3.156,.264,1.654,2.192,cranberry);
 flowerPicture(west,-3.13,3.023,.264,1.745,1.65,0xa181df);
 floorPot(furniture,-7.741,6.367,1.013,0xffb444);

 // Établi d’Antoine et herbier. Les godets sont étiquetés sur le bord de l’étagère.
 for(const h of [2.023,3.019,4.049]){
   shelf(east,.65,h,.568,6.52);
   books(east,-2.36,h+.08,.58,6);
   for(let j=0;j<7;j++){
     const x=-1.071+j*.746;
     if(j%3===0)planter(east,x,h+.09,.611,.244,pine,j?0xff737d:0xefb745);
     else jar(east,x,h+.088,.58,.243,[0x86814b,0x35685e,0xb05f45,0x659184][j%4]);
   }
 }
 b(east,oak,.515,.568,.828,6.625,1.187,1.395);
 b(east,honey,.515,1.203,.84,6.96,.128,1.559);
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
   const x=-2.178+i*1.078,h=.352+.496*j;
   b(east,j?0x86412e:0x9b5031,x,h,1.555,1.029,.459,.093);
   b(east,brass,x,h,1.641,.286,.07,.07);
   b(east,milk,x,h+.124,1.61,.381,.097,.027);
 }
 for(let j=0;j<6;j++){
   cyl(east,0x9a4933,-.25+j*.51,1.45,1.22,.234,.354,.152);
   cyl(east,0x603333,-.25+j*.51,1.629,1.22,.198,.013);
   leaf(east,sage,-.25+j*.51,1.63,1.22,j*2.7,.74,.233,.069);
 }
 books(east,-2.39,1.26,1.062,6);
 jar(east,3.271,1.27,1.083,.277,0x307971);
 solid(8.202,2.528,1.707,6.916,1.262);solid(8.4,2.647,.968,6.5,4.17);
 floorPot(furniture,7.647,-2.889,.859,0xdb6796);
 floorPot(furniture,7.516,7.262,.918,0xc799ff);
 floorPot(furniture,6.001,7.645,.647,0xffbb33);
 flowerPicture(east,-4.755,3.185,.27,2.107,2.21,0xea477d);
 const stand=g(furniture,4.922,0,-2.587,-.283);
 b(stand,trim,0,.745,-.497,3.668,1.439,.189);
 for(let j=0;j<3;j++){
   const y=.326+j*.499,z=.535-j*.478;
   b(stand,oak,0,y,z,3.721,.145,.547);
   for(let i=0;i<6;i++)planter(stand,-1.482+i*.589,y+.082,z,.285,j===1?pine:0xbb5432,[0xf59a3d,0xf6dfe9,0xc35169][j]);
 }
 solid(4.922,-2.587,3.648,1.399,1.392,'wood',0,-.283);
 for(let j=-1;j<=1;j++){
   const x=j*4.226+1.231,z=j*2.273+3.553;
   const o=g(suspended,x,3.461+Math.abs(j)*.33,z);
   for(let s=0;s<3;s++)line(o,honey,.389*sin(s*2.094),.352,.391*cos(s*2.094),0,2.526,0,.024);
   planter(o,0,0,0,.519,0xc55d3c);
   for(let i=0;i<5;i++){
     const a=i*2.399;
     for(let q=0;q<7;q++){
       const v=.433+.071*sin(q+24*i);
       leaf(o,q%2?0x378b52:0x649a39,v*sin(a),.418-q*.124,v*cos(a),a,-.86,.284,.121);
     }
   }
 }
 // Extérieur de la maison vu depuis les carrés.
 b(wall,0xe69d61,0,6.351,2,18.64,.49,15.433);
 // Le pignon se découvre depuis le fond du jardin.
 for(let j=0;j<20;j++){
   b(wall,j%2?0x5f884e:0x5a804b,0,6.689+j*.203,-5.319,18.5-j*.911,.211,.309);
 }
 for(const s of [-1,1]){
   const angle=-s*.42;
   b(wall,bark,s*4.85,8.489,2,10.93,.346,15.654,angle);
   b(wall,snow,s*4.93,8.796,2,11.02,.424,15.859,angle);
   b(wall,honey,s*4.792,8.466,-5.896,10.87,.154,.18,angle);
   for(let j=0;j<11;j++)dot(wall,lit,s*(.751+j*.844),10.18-j*.375,-5.681,.081);
   for(let j=0;j<7;j++)b(wall,oak,s*(.703+j*1.193),6.775,-5.656,.205,.44,.407);
   for(let j=0;j<2;j++)b(wall,oak,7.665*s,2.669+j*1.171,-5.354,1.68,.14,.322);
   const flowerBox=g(wall,s*7.665,2.847,-5.338);
   for(let j=-1;j<=1;j++){
     const x=.469*j;line(flowerBox,0x276955,x,-.124,-.112,x,.61,-.125,.025);
     leaf(flowerBox,0x559446,x,.149,-.111,j*PI/2-.531,.867,.241,.124);
     petals(flowerBox,x,.481+.094*cos(j*3),-.165,j===0?0xffce41:milk,.193);
   }
 }
 const attic=g(wall,0,8.27,-5.559,PI);
 for(const [z,r,c] of [[0,1.236,bark],[.056,1.098,honey],[.136,.966,lit]]){
   cyl(attic,c,0,0,z,r,.165,r,12).rotation.x=PI/2;
 }
 b(attic,bark,0,0,.244,.09,1.983,.086);b(attic,bark,0,0,.244,1.987,.091,.086);
 b(wall,trim,-6.67,8.747,2.8,1.168,3.257,1.157);
 b(wall,bark,-6.67,10.241,2.8,1.465,.352,1.467);
 b(wall,snow,-6.67,10.494,2.8,1.508,.197,1.486);
 b(wall,pine,0,5.395,-5.235,18.284,1.915,.202);
 b(wall,oak,0,4.49,-5.384,18.784,.242,.305);
 string(wall,-8.25,8.25,5.897,-5.584,.864,47);
 for(const d of [-1,1]){
   b(wall,0xd78f52,7.759*d,2.34,-5.096,2.638,4.761,.248);
   for(const a of [6.512,8.89])b(wall,trim,d*a,2.924,-5.239,.239,5.806,.42);
   planter(furniture,7.688*d,.06,-6.042,.7,0x287a61,d>0?0xfcab3c:0xed5070);
   solid(7.688*d,-6.042,1.073,1.117,.823);
 }
 // Une clairière printanière, coupée du vent par les sapins.
 b(yard,0x90ba52,0,-.171,-14.005,18.49,.332,18.39);
 b(yard,0x946151,0,-.057,-6.043,13.773,.167,2.13);
 for(let i=0;i<6;i++)b(yard,0xc47743,0,.042,-5.235-.336*i,13.753,.041,.316);
 solid(0,-6.053,13.774,2.079,.062);
 const centers=[];
 for(let j=0;j<9;j++){
   const x=(j%3-1)*3.47,z=-10.129-Math.floor(j/3)*3.668;
   centers.push({x,z});
   const bed=g(yard,x,0,z);
   b(bed,0x618b40,0,.002,0,2.808,.017,2.808);
   b(bed,0x794435,0,.076,0,2.297,.14,2.297);
   for(let k=0;k<4;k++){
     const edge=g(bed,0,0,0,k*PI/2);
     b(edge,0x6a372d,0,.088,1.172,2.515,.187,.142);
     b(edge,0xd3894b,0,.193,1.172,2.512,.053,.172);
     b(edge,0x9b5631,0,.12,1.248,2.504,.086,.036);
     b(edge,0xe7a964,1.167,.167,1.165,.226,.255,.226);
     b(edge,trim,1.167,.302,1.165,.059,.02,.061);
   }
   for(let k=0;k<5;k++)b(bed,k%2?0x99533a:0x8e4a34,.435*(k-2),.148,0,.362,.057,2.107);
   for(let k=0;k<34;k++){
     const r=.024+.046*rand();gem(bed,k%2?0x6b3930:0xc07448,(rand()-.5)*2.12,.185,(rand()-.5)*2.1,r,r*.49,r*.765);
   }
   solid(x,z,2.454,2.454,.194,'soil');
   const label=g(bed,-.934,.227,-.919,.22);
   b(label,bark,0,.164,0,.051,.445,.051);
   b(label,honey,0,.403,0,.408,.317,.07);
   sign(label,String(j+1),'#ffdf9a','#5b3039',0,.402,.038,.349,.268,55);
 }
 for(let i=0;i<4;i++)for(let j=0;j<16;j++){
   const x=i<2?(-1+2*i)*1.751:(-1+2*(i-2))*5.451;
   const z=-7.673-j*.801;
   cyl(yard,j%3?0xe1b276:0xf2ce8f,x+(rand()-.5)*.117,.011,z,.352,.036,.383,7).scale.z=.403;
 }
 for(let i=-6;i<=6;i++)for(const r of [-7.693,-11.982,-15.689,-19.343]){
   if(Math.abs(Math.abs(i)-2)<.3)continue;
   cyl(yard,0xe6b77e,.836*i,.009,r,.373,.038,.406,7).scale.z=.281;
 }
 // Une barrière de bois bordée de neige, des touffes d’herbe et quelques cristaux.
 function fence(x,z,a,w){
   const f=g(yard,x,0,z,a);
   for(let i=0;i<=w;i++){
     const u=i-w/2;
     b(f,0xb05a37,u,.819,0,.262,1.675,.242);
     b(f,snow,u,1.702,0,.317,.166,.328);
     dot(f,0x24604f,u,.533,-.7,.934,.764+.341*rand(),.867);
     dot(f,0xe9f3ff,u,1.01,-.723,.947,.516,.889);
     dot(f,0xf5f8ff,u,.051,.053,.811,.307+.291*rand(),1.039);
   }
   for(let k=0;k<3;k++)b(f,0xe6a45e,0,.459+.433*k,.056,w,.198,.159);
 }
 fence(0,-22.53,0,18);
 for(const d of [-1,1])fence(d*8.755,-13.731,-d*PI/2,17);
 solid(0,-22.591,19,.662,12,'hedge');
 for(const d of [-1,1])solid(d*8.851,-13.743,.742,18.593,12,'hedge');
 const borders=[g(yard,-8.05,0,-13.742,PI/2),g(yard,8.05,0,-13.742,-PI/2),g(yard,0,0,-21.851)];
 for(const edge of borders){
   for(let j=0;j<56;j++){
     const x=(rand()-.5)*14.72,z=.207+rand()*.78;
     for(let k=0;k<3;k++)leaf(edge,k===1?0x3e9b55:0x6baf39,x,.014,z,k*2.4,.56+.42*rand(),.256+.306*rand(),.079);
     if(j%3===0)petals(edge,x,.354,z+.051,[0xff5682,0xffce29,0xffffe7,0xa883f1][j%4],.128);
   }
 }
 for(let j=0;j<285;j++){
   const x=rand()*15-7.5,z=-7.328-rand()*13.7;
   if(centers.some(q=>abs(q.x-x)<1.279&&abs(q.z-z)<1.284))continue;
   gem(yard,j%2?0x75a73d:0xbad760,x,.014,z,.109,.018,.167);
   if(j%3===1)leaf(yard,0x669943,x,0,z,j,.792,.167,.04);
 }
 // La table à rempoter, les outils et le support de l’arrosoir.
 const tools=g(furniture,-6.321,0,-9.957,PI/2);
 for(let i=0;i<2;i++){
   for(const d of [-1,1])b(tools,bark,-1.44+2.88*i,.496,.471*d,.148,1.031,.137);
   b(tools,i?honey:oak,0,.264+i*.765,0,3.296,.115,1.271);
 }
 for(let k=-2;k<=2;k++)b(tools,0xc07746,0,.687+k*.103,-.545,3.276,.098,.092);
 for(let j=0;j<4;j++)planter(tools,-1.035+j*.653,.328,0,.34,j%2?pine:0xb54b2b);
 planter(tools,1.079,1.096,-.034,.414,0xad4327,0xffb352);
 jar(tools,.25,1.096,-.196,.29,0x33564b);
 for(const d of [-1,1])line(tools,brass,.254,1.519,-.121,.247+d*.198,2.162,-.153,.036);
 solid(-6.321,-9.957,1.318,3.339,1.099);
 const canSpot={x:-6.182,z:-9.137,y:1.666};
 const rack=g(furniture,-7.32,0,-14.167,PI/2);
 for(const d of [-1,1])b(rack,trim,d*1.85,1.294,0,.153,2.59,.195);
 for(let j=0;j<3;j++)b(rack,oak,0,1.215+j*.484,0,3.848,.343,.132);
 for(let j=0;j<4;j++){
   const tool=g(rack,-1.361+j*.908,0,.199);
   cyl(tool,honey,0,1.526,0,.061,1.905);
   cyl(tool,pine,0,2.402,0,.068,.271);
   if(j===0){
     b(tool,0x387372,0,.485,0,.773,.165,.185);
     for(let i=-3;i<=3;i++)b(tool,0x85b8a5,i*.102,.295,.073,.042,.32,.045);
   }else if(j===1){
     b(tool,0x507684,0,.452,0,.518,.489,.119);gem(tool,0x7197a8,0,.282,0,.372,.283,.107);
     arc(tool,pine,0,2.596,0,.147,.05);
   }else if(j===2){
     b(tool,0xd3a04a,0,.454,0,.519,.595,.213);
     b(tool,cranberry,0,.602,0,.535,.13,.224);
     for(let k=0;k<6;k++)b(tool,0xeab965,-.209+.08*k,.152,0,.058,.266,.165);
   }else{
     b(tool,0x506671,0,.568,0,.457,.105,.15);
     for(let i=-1;i<2;i++)line(tool,0x89a1aa,i*.219,.578,0,i*.219,.126,.118,.043,.012);
   }
 }
 solid(-7.12,-14.11,.612,4.057,2.672);
 for(const s of [-1,1]){
   // Obélisques en bois et guirlandes à l’abri du givre.
   b(yard,trim,5.936*s,2.463,-20.47,.221,4.981,.236);
   cyl(yard,brass,5.936*s,4.964,-20.47,.225,.161);
   dot(yard,lit,5.936*s,5.261,-20.47,.252,.32,.252);
   solid(5.936*s,-20.47,.242,.25,5.43);
   const pole=g(yard,5.936*s,0,-12.934,PI/2);
   string(pole,-7.5,7.5,4.872,0,1.14,31);
 }
 string(yard,-5.92,5.92,4.828,-20.48,.981,29);
 const well=g(furniture,6.89,0,-14.981);
 cyl(well,0x806076,0,.093,0,.778,.182,.847);
 cyl(well,0xae8390,0,.622,0,.281,.961,.435);
 cyl(well,0xcb9b92,0,1.241,0,.894,.442,.34);
 cyl(well,0x975e66,0,1.426,0,.952,.22,.93);
 cyl(well,0x42c8d1,0,1.543,0,.822,.036);
 cyl(well,0x94636a,0,1.689,0,.168,.294);
 dot(well,0xdcad9c,0,1.897,0,.251);
 solid(6.89,-14.981,1.771,1.713,1.567);
 const perch=g(furniture,6.399,1.716,-14.302,-.954);
 dot(perch,0x734354,0,0,0,.167,.185,.229);
 dot(perch,0xf86b38,0,0,.143,.146,.151,.133);
 dot(perch,0x542a3c,0,.137,.107,.144);
 for(const i of [-1,1])dot(perch,ink,i*.098,.145,.206,.029);
 gem(perch,brass,0,.102,.271,.068,.049,.093);
 const gardenSeat=g(furniture,6.755,0,-9.706,-PI/2);
 for(let j=0;j<4;j++)b(gardenSeat,oak,0,.691,-.342+.223*j,3.033,.132,.193);
 for(const d of [-1,1]){
   for(const s of [-1,1])b(gardenSeat,trim,d*1.258,.327,s*.27,.149,.689,.143);
   b(gardenSeat,trim,d*1.258,1.074,-.414,.116,.994,.124);
 }
 for(let j=0;j<2;j++)b(gardenSeat,honey,0,1.056+.323*j,-.428,3.048,.234,.11);
 solid(6.755,-9.706,.92,3.061,.769);solid(7.171,-9.706,.158,3.06,1.48);
 // Décor en terrasses tout autour du jardin.
 b(far,snow,0,-.838,-11,129,.93,126);
 for(let j=0;j<41;j++){
   const a=j*2.4,r=29+rand()*19,x=r*sin(a),z=r*cos(a)-11,h=9+rand()*15,s=6+rand()*7;
   cyl(far,[0x655187,0x8f6f9c,0x67679c][j%3],x,h*.5-2,z,.05,h+4,s,6);
   cyl(far,0xf5dff2,x,h*.748-1,z,.03,h*.505+1.08,s*.517,6);
 }
 for(let j=0;j<81;j++){
   const a=j*2.4,r=12+rand()*12,x=r*sin(a),z=r*cos(a)-12;
   if(abs(x)<11.99&&z>-25.127)continue;
   const h=3+rand()*7;
   cyl(far,bark,x,h*.19,z,.176,h*.62,.32,6);
   for(let k=0;k<3;k++){
     const y=h*(.387+.196*k),w=h*(.306-.049*k);
     cyl(far,[0x1b584e,0x205d61,0x197863][k],x,y,z,.035,h*.456,w,8);
     cyl(far,snow,x,y+.059*h,z,.041,h*.361,w*.924,8);
   }
 }
 const sky=new T.Mesh(new T.SphereGeometry(88,32,14),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   vertexShader:'varying vec3 dir; void main(){ dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
   fragmentShader:`varying vec3 dir;
    void main(){
      vec3 v=normalize(dir);float h=v.y;
      vec3 c=mix(vec3(1.,.51,.19),vec3(.67,.14,.27),smoothstep(.01,.36,h));
      c=mix(c,vec3(.12,.06,.31),smoothstep(.22,.68,h));
      c=mix(c,vec3(.022,.017,.108),smoothstep(.63,1.,h));
      float m=length(v-normalize(vec3(.39,.65,-1.)));
      c+=vec3(.43,.23,.087)*pow(max(0.,1.-m),5.)+vec3(.87,.64,.31)*(1.-smoothstep(.103,.109,m));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
 }));
 sky.position.z=-11;sky.renderOrder=-50;scene.add(sky);
 for(let i=0;i<234;i++){
   const a=i*2.4,r=rand()*55;
   gem(far,glow(0xffefd7),r*sin(a),21+rand()*35,r*cos(a)-11,.085+rand()*.087);
 }
 for(const p of [furniture,room,wall,yard,far,suspended])bake(p);
 suspended.traverse(o=>{
   if(!o.isMesh)return;
   o.material=o.material.clone();
   o.material.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       float depthOfWire=1.0/gl_FragCoord.w;
       float noiseOfWire=fract(dot(floor(gl_FragCoord.xy),vec2(0.375,0.5625)));
       if(depthOfWire<1.38+noiseOfWire*.74)discard;
     `);
   };
 });
 // Des ombres fixes sur les massifs, sans recalcul à chaque image.
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0002;sun.shadow.normalBias=.025;
 Object.assign(sun.shadow.camera,{left:-14,right:14,bottom:-17,top:17,near:.12,far:60});
 sun.shadow.camera.updateProjectionMatrix();
 for(const q of [furniture,room,wall,yard])q.traverse(o=>{
   if(o.isMesh&&o.material.isMeshLambertMaterial){o.castShadow=q!==wall;o.receiveShadow=true}
 });
 // Papillons et abeilles qui changent de parterre, poussière d’or et neige au-delà des barrières.
 const insects=[];
 for(let i=0;i<9;i++){
   const root=g(scene),bee=i%3===2,wings=[];
   dot(root,bee?brass:ink,0,0,0,.057,.044,bee?.112:.121);
   if(bee)for(const d of [-1,1])dot(root,ink,0,0,d*.055,.059,.053,.029);
   for(const d of [-1,1]){
     const wing=g(root);
     if(bee)gem(wing,ice,d*.061,.023,0,.081,.013,.049);
     else{
       gem(wing,[0xff7357,0xd385e5,0xffd849,0x48ceea][i%4],d*.108,0,.041,.123,.021,.114);
       gem(wing,i%2?0xffdb91:0xff9aba,d*.082,0,-.081,.095,.023,.079);
       dot(wing,milk,d*.161,.023,.082,.026);
     }
     bake(wing);wings.push(wing);
   }
   insects.push({root,bee,wings,hover:0,veerX:0,veerZ:0});
 }
 const motes=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),glow(0xffffff),210);
 motes.frustumCulled=false;scene.add(motes);
 const dummy=new T.Object3D();
 for(let i=0;i<210;i++)motes.setColorAt(i,new T.Color(i<146?0xfffaff:i<184?0xffed85:0x94f8fa));
 let amount=0,open=false,lastDoor=-10,pour=0,rail=0,closedFrom=0,wind=0;
 function setDoor(wanted,t,manual=false){
   if(wanted===open||(!manual&&t-lastDoor<1.6))return;
   open=wanted;lastDoor=t;rail=0;if(!open)closedFrom=amount;audio.fx('gardenDoor',open);
 }
 // Les boîtes du chalet sont toutes rectangulaires. On calcule le premier
 // contact du bras de caméra dans leurs axes locaux, y compris entre deux
 // échantillons de la simulation. Les panneaux mobiles gardent leur vraie largeur.
 const lens=new T.Ray(),bounds=new T.Box3(),contact=new T.Vector3();
 const extra=[];
 function obstacle(x,y,z,w,h,d){
   const o={x,z,w:w*.5,d:d*.5,top:y+h*.5,bottom:y-h*.5,c:1,s:0};
   extra.push(o);return o;
 }
 obstacle(0,6.11,2,18.3,.337,14.67);
 obstacle(0,5.495,-5.24,18.7,2.25,.78);
 for(const side of [-1,1]){
   obstacle(side*4.32,.93,-4.759,4.37,.263,.59);
   obstacle(side*4.32,1.336,-4.772,4.37,.654,.383);
   obstacle(side*5.11,4.12,1.28,1.42,.703,1.42);
 }
 obstacle(0,4.12,3.5,1.42,.703,1.42);
 // Inclure l’épaisseur de la poignée tout le long du passage. Elle n’imprime
 // ainsi aucun second à-coup en passant exactement derrière la caméra.
 const paneBox=obstacle(0,2.164,-5.216,4.31,4.31,.54);
 const blockers=world.objects.filter(o=>o!==gate).concat(extra);
 world.orbit=function(x,y,z,dx,dy,dz,distance){
   paneBox.x=slider.position.x;
   const pad=.157;
   let end=dy<0?min(distance,(pad-y)/dy):distance;
   for(const o of blockers){
     if(o.top+pad<y+min(0,dy*end)||o.bottom-pad>y+max(0,dy*end))continue;
     const a=x-o.x,b=z-o.z;
     lens.origin.set(a*o.c-b*o.s,y,a*o.s+b*o.c);
     lens.direction.set(dx*o.c-dz*o.s,dy,dx*o.s+dz*o.c);
     bounds.min.set(-o.w-pad,o.bottom-pad,-o.d-pad);
     bounds.max.set(o.w+pad,o.top+pad,o.d+pad);
     if(bounds.containsPoint(lens.origin)){
       // Déjà au ras du décor. Autoriser la caméra à s’en éloigner.
       if(lens.origin.x*lens.direction.x+lens.origin.z*lens.direction.z<0&&y<o.top)end=min(end,.079);
       continue;
     }
     if(lens.intersectBox(bounds,contact))end=min(end,contact.distanceTo(lens.origin));
   }
   // Si le rail se ferme derrière Amber, amortir le recul avant le contact.
   // Le temps de contact est l’inverse de la courbe de glissement du vantail.
   const cross=(-5.216-z)/dz;
   if(cross>0&&cross<end+.33&&y+dy*cross<4.325){
     const xAt=x+dx*cross,side=Math.sign(dz);
     const safe=max(.002,(-5.216-side*(paneBox.d+pad)-z)/dz);
     const margin=max(0,2.157-abs(xAt));
     const frame=clamp((.59-margin)/.418,0,1);
     let easeIn=0;
     if(!open&&amount>0&&closedFrom>0&&xAt> -2.175&&xAt<2.17){
       const ratio=clamp((xAt+2.356+abs(dx/dz)*(paneBox.d+pad))/4.315,0,1);
       const hit=.5-Math.sin(Math.asin(1-2*ratio)/3);
       easeIn=clamp((closedFrom-amount)/max(.001,closedFrom-hit),0,1);
     }
     const f=max(easeIn,frame);
     end-=max(0,end-safe)*f*f*(3-2*f);
   }
   return clamp(end,0,distance);
 };
 function doorway(p){return abs(p.z+5.216)<.774&&abs(p.x)<2.57}
 function tick(p,n,t,dt,plants){
   if(!open&&amount>0&&(doorway(p)||doorway(n)))setDoor(true,t,true);
   clockTick();pendulum.rotation.z=.256*sin(t*PI);
   const prev=amount;
   amount=clamp(amount+dt*(open?1.57:-1.49),0,1);
   if(prev!==amount){
     const u=amount*amount*(3-2*amount);
     slider.position.x=4.315*u;gate.x=slider.position.x*.5;gate.w=2.156*(1-u);
     gate.top=u>.993?-1:4.263;
     // Quelques éclats de givre le long du montant mobile, espacés en distance.
     rail+=abs(amount-prev)*4.315;
     if(rail>.286){
       rail%=.286;
       const dir=open?1:-1,x=slider.position.x-2.067,side=p.z< -5.216?-1:1;
       fx.bit(x,.148,-5.216+side*.146,-dir*.295,.56+.42*sin(t*31)**2,side*.226,.026,.356,0xbbfcff,3.6);
       if(amount>.11&&amount<.93)fx.bit(x+.04,1.576+.374*sin(t*22),-5.216+side*.15,-dir*.46,.38,side*.106,.018,.242,0xffed96,1.8);
     }
     if(amount===0||amount===1)audio.fx('gardenStop',open);
   }
   wind=damp(wind,amount+.53*abs(prev-amount)/dt,5.67,dt);
   for(let i=0;i<hems.length;i++){
     const h=hems[i];
     h.rotation.x=-wind*(.081+.032*sin(t*3.93+i*2.6)+.024*cos(t*5.3));
     h.rotation.z=wind*(.018*sin(t*3+i)-.012*cos(t*2.55+i));
   }
   const seated=p.chair===seat?p.rest:0;
   cushion.scale.y=1-.123*seated;
   contactSeat.visible=seated>.024;contactSeat.position.y=.779-.054*seated;
   contactSeat.material.opacity=.196*seated;
   lamp.intensity=6.1+.184*sin(1.7*t);ember.intensity=3.12+.337*sin(8*t)+.196*sin(18.9*t);
   flames.forEach((f,i)=>{f.scale.y=.278+.118*sin(i+t*9.7)+.043*sin(i*3+t*21);f.position.y=.708+f.scale.y*.461});
   for(let i=0;i<insects.length;i++){
     const bug=insects[i],{root,bee,wings}=bug,a=t*(bee?1.61:.93)+i*2.41,u=sin(a*.243);
     root.position.set(sin(a*.322+i)*4.65+.55*cos(a),1.389+.638*sin(a*.821)+.058*sin(t*9+i),-13.714+u*5.464+cos(a*1.82)*.411);
     // Un insecte par carré. Quand une fleur s’ouvre, il vient butiner de temps en temps.
     const flower=plants?.[i],wants=flower?.ready&&sin(t*.411+i*2.71)>.11;
     bug.hover=damp(bug.hover,+wants,1.51,dt);
     const pos=root.position,mix=bug.hover;
     if(mix>.002){
       pos.x+=(centers[i].x+.547*cos(a*1.32)-pos.x)*mix;
       pos.z+=(centers[i].z+.526*sin(a*1.32)-pos.z)*mix;
       pos.y+=(1.298+.269*sin(a*.861)+.042*sin(16.475*t)-pos.y)*mix;
     }
     // S'écarter des visages au lieu de voler au travers.
     const other=hypot(pos.x-p.x,pos.z-p.z)<hypot(pos.x-n.x,pos.z-n.z)?p:n;
     const dx=pos.x-other.x,dz=pos.z-other.z,d=max(.01,hypot(dx,dz)),repel=max(0,1.45-d);
     bug.veerX=damp(bug.veerX,dx*repel/d,13,dt);
     bug.veerZ=damp(bug.veerZ,dz*repel/d,13,dt);
     pos.x+=bug.veerX;pos.z+=bug.veerZ;pos.y+=repel*.32;
     root.rotation.y=Math.atan2((cos(a*.322+i)*1.5-.55*sin(a))*(1-mix)-mix*cos(a*1.32),(cos(a*.243)*1.32-.75*sin(a*1.82))*(1-mix)-mix*sin(a*1.32));
     wings[0].rotation.z=-(.55+.719*sin(a*(bee?26:14)));
     wings[1].rotation.z=-wings[0].rotation.z;
   }
   pour-=dt;
   if(pour<0&&p.z< -4.92){
     pour=.102;
     fx.bit(6.89,1.99,-14.98,sin(t*11),.8,cos(t*11),.051,.52,0x95edff,7);
   }
   for(let i=0;i<210;i++){
     const a=i*2.4,frost=i<146,sz=frost?.043:.014+.015*(1+sin(2.94*t+i));
     if(frost){
       const r=15+(i%11)*1.28;
       dummy.position.set(r*cos(a)+sin(t*.72+i),14-((i*3.481+t*(.57+i%7*.091))%14),-11+r*sin(a));
     }else dummy.position.set(7.15*sin(a)+sin(t*.86+i),.74+1.8*(1+cos(a+t*.51)),-13.1+6.84*cos(a*.273)+sin(a+t*.82));
     dummy.scale.setScalar(sz);dummy.updateMatrix();motes.setMatrixAt(i,dummy.matrix);
   }
   motes.instanceMatrix.needsUpdate=true;
 }
 function toggle(t,p,n){
   if(open&&(doorway(p)||doorway(n))){audio.fx('back');return false}
   setDoor(!open,t,true);return true;
 }
 function reset(){open=false;wind=amount=closedFrom=0;lastDoor=-10;slider.position.x=0;gate.x=0;gate.w=2.156;gate.top=4.263}
 return {centers,canSpot,seat,tick,setDoor,toggle,reset,get open(){return open},get aperture(){return amount},get railX(){return slider.position.x}};
}
