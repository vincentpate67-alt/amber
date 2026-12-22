'use strict';
// Silhouettes propres aux trois générations. Les LED tournent en démo même
// sur une machine verrouillée. Les parties mobiles restent hors du lot fixe.
function AmberMateriel(T,B,K,scene,m,live,blank,x,z,i,screen,collision,rotors,effects){
 const {group,cyl,box,ball,ring,beam,paint,panel,bake}=B;
 const {PI,sin,cos,floor}=Math;
 const ink=0x14182b,shell=0xf5dfbd,cream=0xffefcf,putty=0xb99e87,slate=0x35384c,metal=0x7d8593,black=0x242239;
 const cyan=0x5cf5fd,purple=0xb289ff,rose=0xff539b,yellow=0xffda73,white=0xe6eeff;
 const shiny=(c)=>B.mat(c,false);
 function disc(g,c,x,y,z,r,h=.038,s=12){const f=cyl(g,c,x,y,z,r,h,1,s);f.rotation.x=PI/2;return f}
 function cable(p,pts,col=black,w=.023){
  for(let j=1;j<pts.length;j++)beam(p,col,pts[j-1],pts[j],w)
 }
 function fan(u,v,d,r,col,kind=1){
  const f=group(scene,x+u,v,z+d);
  const c=shiny(col);
  disc(m,ink,u,v,d-.047,r*1.1,.048,16);
  ring(m,c,u,v,d,r,.098);
  for(let k=0;k<7;k++){
   const h=group(f);h.rotation.z=k*2*PI/7;
   ball(h,kind?c:metal,.076*r,.516*r,-.014,.18*r,.409*r,.028).rotation.z=-.42;
  }
  disc(f,kind?white:ink,0,0,.026,r*.244,.046,8);bake(f);rotors.push(f);
  if(kind)K.patina(m,u,v,d+.096,r*4,r*4,col,.428,true,true)
 }
 const card=group(blank,-1.62,1.598,.049);
 box(card,0x775045,0,-.214,0,.086,.37,.092);
 box(card,ink,0,0,0,.516,.422,.096);box(card,yellow,0,0,.049,.428,.341,.033);
 ring(card,yellow,0,.241,0,.142,.252);
 ball(card,ink,0,.035,.075,.052);box(card,ink,0,-.03,.074,.044,.123,.021);
 const mat=paint(64,24,c=>{
  c.fillStyle=i===2?'#143155':i===1?'#364453':'#d7bda0';c.fillRect(0,0,64,24);
  c.fillStyle=i===2?'#2d8eaf':i===1?'#677483':'#f6dfbd';
  for(let k=0;k<4;k++)c.fillRect(0,k*2,64-k*2,1)
 });
 panel(m,mat,0,1.186,.439,2.426,.821).rotation.x=-PI/2;
 const key=group(m,i===2?-.279:0,1.246,.561);key.rotation.x=.114;
 box(key,i===0?shell:ink,0,0,0,1.342,.079,.421);
 const lights=[cyan,0x70aeff,purple,rose];
 for(let k=0;k<14;k++)for(let j=0;j<4;j++){
  const led=lights[Math.floor(k/4)];
  box(key,i===0?(k<10?cream:putty):i===1?(j===1&&k===2?0xa73b35:slate):white,(k-6.5)*.09,.049,(j-1.5)*.089,.079,.044,.069);
  if(i===2)box(key,shiny(led),(k-6.5)*.09,.073,(j-1.5)*.089,.048,.009,.027)
 }
 box(key,i===0?cream:i===2?shiny(cyan):metal,-.062,.081,.139,.441,.019,.069);
 const mouse=group(m,i===2?.708:.957,1.233,.579);
 ball(mouse,i===0?shell:i===1?black:white,0,.02,0,.117,.086,.17);
 box(mouse,i===0?putty:ink,0,.093,-.061,.012,.014,.091);
 if(i)ball(mouse,i===2?shiny(rose):metal,0,.096,-.034,.024,.021,.044);
 if(i!==2){
  cable(m,[[.957,1.249,.435],[1.026,1.196,.204],[1.131,1.207,-.028],[.942,1.227,-.316],[.679,1.206,-.508]],black,.022);
  cable(m,[[-.323,1.249,.389],[-.275,1.242,.184],[-.422,1.217,-.113]],black,.019)
 }
 if(i===0){
  // Écran 4:3 très profond, col du tube, pieds moulés et unité horizontale.
  box(m,putty,0,1.247,-.283,2.266,.124,1.001);
  box(m,shell,0,1.431,-.291,2.351,.296,1.016);
  box(m,putty,0,1.443,.217,2.174,.214,.051);
  for(let j=0;j<8;j++)box(m,ink,-.966+j*.071,1.431,.246,.024,.127,.024);
  box(m,cream,.536,1.438,.256,.873,.168,.051);box(m,ink,.528,1.443,.286,.661,.049,.01);
  box(m,slate,.853,1.391,.301,.103,.026,.046);disc(m,0x7c5e55,-.075,1.443,.269,.073);
  disc(m,shiny(0x7dd839),.106,1.428,.268,.03);
  cyl(m,putty,0,1.638,-.238,.467,.148,.783,12).scale.z=.381;
  const tube=group(m,0,2.462,-.039);
  // Capot en gradins et ouïes visibles derrière l’écran bombé.
  for(let j=0;j<6;j++)box(tube,j%2?putty:0xdbc29f,0,.013,-.367-.124*j,1.886-.145*j,1.424-.123*j,.183);
  for(let s of [-1,1])for(let j=0;j<7;j++){
   box(tube,0x716356,.852*s,.297-j*.077,-.562,.014,.033,.263);
   box(tube,0x786052,s*.519,.701,-.4-j*.027,.354,.028,.021)
  }
  box(tube,shell,0,0,-.062,2.041,1.581,.532);
  box(tube,cream,0,.024,.175,1.953,1.483,.136);
  box(tube,putty,0,.058,.241,1.788,1.287,.081);
  box(tube,ink,0,.058,.276,1.677,1.219,.071);
  panel(tube,screen,0,.06,.316,1.584,1.135);
  for(let s of [-1,1]){
   for(let b of [-1,1])box(tube,ink,.792*s,.06+b*.569,.324,.071,.071,.016,PI/4);
   box(tube,cream,.772*s,-.69,.251,.152,.026,.026)
  }
  for(let j=0;j<4;j++)disc(tube,j===3?0x70e865:0x786655,.495+.079*j,-.634,.264,.026,.019,8);
  box(tube,slate,-.578,-.64,.253,.428,.069,.023);
  for(let j=0;j<4;j++)box(tube,[rose,yellow,cyan,0x47b582][j],-.739+j*.047,-.64,.272,.04,.043,.018);
  // Enceinte en plastique, disquettes et boîte d’archivage.
  const sp=group(m,1.568,1.18,-.291);
  box(sp,shell,0,.534,0,.51,1.028,.585);
  for(let j=0;j<2;j++){disc(sp,putty,0,.433+.351*j,.303,.19-j*.054);disc(sp,slate,0,.433+.351*j,.328,.152-j*.059);disc(sp,black,0,.433+.351*j,.347,.072-j*.029)}
  disc(sp,slate,.119,.133,.326,.065);disc(sp,0xb85234,-.113,.126,.32,.034);
  const stack=group(m,1.568,1.207,.504);
  for(let j=0;j<4;j++){
   const a=group(stack,.031*j,.033*j,0);a.rotation.y=.081*j-.17;
   box(a,[slate,rose,cyan,ink][j],0,0,0,.487,.039,.461);
   box(a,white,0,.021,.072,.33,.011,.217);box(a,metal,.031,.023,-.159,.25,.013,.124)
  }
  collision(x,z-.198,2.231,1.371,3.271);collision(x+1.57,z-.272,.543,.552,2.207)
 }else if(i===1){
  // Un poste bureautique simple à dalle mate et tour noire à grille.
  box(m,ink,0,1.231,-.217,.871,.078,.596);
  box(m,slate,0,1.562,-.29,.21,.659,.169);
  box(m,ink,0,2.014,-.207,2.001,1.227,.226);
  box(m,0x3c465e,0,2.046,-.091,1.919,1.109,.034);
  panel(m,screen,0,2.051,-.071,1.828,1.025);box(m,metal,0,1.472,-.086,.278,.021,.026);
  ball(m,shiny(0x72cf77),.859,1.466,-.073,.017);
  box(m,slate,0,2.68,-.197,.312,.139,.159);disc(m,ink,0,2.669,-.108,.063);disc(m,0x5ab6d3,0,2.669,-.079,.023);
  const h=group(m,1.516,1.184,-.14);
  box(h,ink,0,.732,0,.721,1.413,1.026);box(h,slate,0,.729,.509,.667,1.313,.083);
  box(h,ink,0,1.143,.571,.579,.235,.042);box(h,metal,0,1.187,.591,.417,.023,.02);
  disc(h,0xc33637,.212,.919,.568,.069);box(h,0x75afbd,-.177,.919,.56,.165,.029,.045);
  fan(1.516,1.687,.459,.246,metal,0);
  for(let k=-3;k<=3;k++)box(h,ink,k*.084,.501,.653,.019,.58,.027);
  for(let k=0;k<7;k++)box(h,metal,0,.266+k*.081,.661,.581,.009,.022);
  for(let j=0;j<3;j++){
   const p=group(m,1.444,1.206+j*.038,.692);
   p.rotation.y=j*.145-.155;box(p,j===2?0xffcc56:0xfbe9d8,0,0,0,.37,.036,.311);
   if(j===2)for(let k=0;k<3;k++)box(p,slate,-.029,.023,-.077+.056*k,.23-.05*k,.009,.016)
  }
  collision(x+1.516,z-.14,.75,1.081,2.623);
 }else{
  // Écran panoramique réellement cintré, pied en V et boîtier vitré.
  const cx=-.251;
  for(let s of [-1,1]){
   beam(m,white,[cx,1.49,-.558],[cx+.79*s,1.198,.099],.106,.094);
   beam(m,shiny(cyan),[cx,1.452,-.509],[cx+.753*s,1.187,.185],.036,.025)
  }
  box(m,metal,cx,1.636,-.567,.162,.738,.117);
  const screenShell=group(m,cx,2.226,-.393);
  for(const [w,h,z0,c] of [[2.683,1.293,-.042,white],[2.627,1.244,-.012,ink],[2.554,1.166,.01,screen]]){
   const geo=new T.PlaneGeometry(w,h,12,1),p=geo.attributes.position;
   for(let j=0;j<p.count;j++)p.setZ(j,.14*p.getX(j)**2);
   p.needsUpdate=true;geo.computeVertexNormals();B.mesh(screenShell,geo,c,0,0,z0)
  }
  for(let j=-6;j<=6;j++){
   const u=j*.202,h=group(screenShell,u,0,.14*u*u-.118);h.rotation.y=-.28*u;
   box(h,0x242b50,0,0,0,.241,1.283,.124);
   box(h,shiny(lights[floor((j+6)/3.3)]),0,-.653,.022,.211,.031,.059)
  }
  const tower=group(m,1.663,1.184,-.119);
  const light=K.patina;
  box(tower,ink,0,.937,0,.803,1.786,1.282);
  for(const s of [-1,1]){
   box(tower,white,.383*s,.946,.039,.066,1.832,1.387);
   box(tower,shiny(s>0?cyan:rose),.394*s,.957,.74,.042,1.77,.032);
   box(tower,white,0,.935+.91*s,0,.887,.111,1.393)
  }
  box(tower,ink,0,.947,.686,.739,1.808,.087);
  for(let j=0;j<3;j++)fan(1.663,1.543+j*.574,.66,.242,lights[3-j]);
  for(let j=0;j<7;j++)box(tower,metal,0,1.911,-.527+j*.104,.752,.019,.038);
  box(tower,white,0,1.963,.493,.517,.027,.169);
  for(let j=0;j<3;j++)box(tower,ink,-.213+.121*j,1.986,.526,.075,.013,.043);
  ball(tower,shiny(cyan),.143,1.986,.495,.046,.017,.041);
  // Circuit de refroidissement visible depuis l'allée, avec des impulsions lumineuses.
  const side=group(tower,-.426,.947,.042);side.rotation.y=-PI/2;
  box(side,ink,0,0,0,1.19,1.668,.061);
  box(side,slate,-.042,.19,.037,.961,.978,.044);
  disc(side,black,-.138,.29,.081,.224);ring(side,shiny(cyan),-.138,.29,.114,.163,.163);
  for(let j=0;j<3;j++)box(side,shiny(lights[j]),.194+.081*j,.344,.088,.038,.626,.036);
  box(side,black,0,-.324,.114,1.078,.25,.143);
  box(side,shiny(purple),0,-.324,.191,.913,.051,.035);
  for(const d of [-1,1]){
   const y=.051*d;
   cable(side,[[-.151,.257+y,.142],[-.306,.092+y,.181],[-.17,-.05+y,.172],[.301,-.051+y,.168],[.49,.198+y,.166]],shiny(d>0?rose:cyan),.039);
  }
  const glass=new T.MeshBasicMaterial({color:0x98b7ff,transparent:true,opacity:.158,depthWrite:false});
  panel(side,glass,0,0,.231,1.254,1.73);light(m,.021,1.221,.199,3.212,1.507,0x7d64ff,.515,true);
  box(m,shiny(cyan),-.089,1.081,.906,4.117,.037,.041);
  light(m,-.236,2.067,-.661,4.27,2.893,0x2981ff,.329,true,true);
  collision(x+1.663,z-.119,1.072,1.483,3.164);
  collision(x-.212,z-.217,2.721,.794,2.911);
  const eq=Array.from({length:11},(_,j)=>box(scene,shiny(lights[floor(j/3)]),x-1.187+.196*j,1.423,z-.212,.122,.061,.041));
  effects.push(t=>eq.forEach((v,k)=>{v.scale.y=.051+.108*(1+sin(t*5+k*.91)*cos(t*3+k*.64));v.position.y=1.294+v.scale.y/2}))
 }
}
