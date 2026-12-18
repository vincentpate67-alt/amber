'use strict';
// Détails de menuiserie et petits objets fixes. Leurs sommets rejoignent les
// lots du quartier, même pour les carreaux éclairés et les aiguilles de sapin.
function AmberChalets(kit){
 const {solid,unlit,line,cone,ball,cube,snow,wood,red,ivory,amber,local}=kit;
 const {PI,sin,cos}=Math;
 const fir=[0x19555a,0x217565,0x25896b],brass=0xd98b47,berry=0xdb2643;
 function chalet(x,z,rot,w,d,y,h,ridge,roofCol,col){
   const {put,at}=local(x,z,rot),front=d*.5,beam=0x613448;
   const rand=AmberHiver.random(17+Math.floor(w*1000));
   // Un pignon triangulaire continu, sans marches qui traversent la neige du toit.
   solid.add(cone(3,1),x,y+h+ridge/3,z,w/Math.sqrt(3),d,ridge/1.5,col,rot,-PI/2);
   put(0,y+h-.117,front+.037,w+.046,.178,.189,beam);
   put(0,y+h-.21,front+.115,w-.29,.039,.04,0xc17b59);
   put(0,y+h+ridge*.6,front+.054,.164,ridge*.7,.138,beam);
   for(const s of [-1,1]){
     put(s*(w*.5-.53),y+h-.54,front+.093,.165,1.26,.156,beam,-s*.77);
     put(s*w*.247,y+h+ridge*.278,front+.053,.146,ridge*.53,.142,beam);
     put(s*(w*.5-.091),y+h-.2,front+.138,.311,.394,.156,0x854651);
     put(s*(w*.5-.091),y+h-.165,front+.245,.109,.109,.059,brass,PI/4);
     for(let i=0;i<5;i++){
       const u=(.34+.048*i+rand()*.028)*w;
       const Y=y+h+ridge*(1-2*u/w)-.15;
       const len=.147+rand()*.33;
       solid.add(cone(5),...at(u*s,Y-.414*len,front+.578),.055,len,.069,
         i%2?0xa9d7f0:0xc2ecfc,rot,PI);
     }
     // Volets, rideaux plissés et veilleuses derrière le croisillon.
     const ex=s*w*.316;
     for(const side of [-1,1]){
       const u=ex+side*.927;
       put(u,y+1.79,front+.112,.305,1.556,.088,roofCol);
       for(const y1 of [1.29,2.24])put(u,y+y1,front+.183,.309,.077,.055,beam);
       for(let j=0;j<3;j++){
         const k=.126+j*.084;
         put(ex+side*(.56-j*.08),y+2.493-k*.68,front+.201,.092,k*1.76,.045,0xff925e,0,unlit);
       }
     }
     const wx=ex+.327*s;
     put(wx,y+1.152,front+.222,.243,.071,.061,0xa65739);
     put(wx,y+1.276,front+.224,.103,.208,.045,0xfff1b6,0,unlit);
     unlit.add(ball,...at(wx,y+1.463,front+.247),.049,.109,.034,0xfffdf1,rot,0,-.17*s);
     // A shallow drift breaks the straight edge of the sill.
     solid.add(ball,...at(ex-.37*s,y+1.054,front+.271),.49,.129,.15,snow,rot);
   }
   put(0,y+2.56,front+.17,1.95,.148,.427,beam);
   put(0,y+2.673,front+.207,1.989,.111,.434,snow);
   put(0,y+1.71,front+.4,.052,.64,.029,beam);
   put(0,y+1.71,front+.4,.73,.054,.03,beam);
   for(let j=-1;j<2;j++)put(.26*j,y+.725,front+.317,.023,1.062,.019,beam);
   for(let j=0;j<14;j++){
     const a=j*PI/7,u=sin(a)*.481,v=1.728+cos(a)*.468;
     solid.add(ball,...at(u,y+v,front+.427),.14,.176,.108,fir[j%3],rot,0,PI/2-a);
     if(j%2===0)solid.add(ball,...at(u,y+v,front+.526),.059,.061,.052,j%4?berry:amber);
   }
   for(const s of [-1,1]){
     solid.add(ball,...at(s*.123,y+1.261,front+.559),.162,.097,.063,red,rot,0,s*.31);
     put(s*.086,y+1.123,front+.54,.077,.25,.056,red,s*.41);
   }
   solid.add(ball,...at(0,y+1.24,front+.601),.079,.079,.052,amber);
   for(let j=0;j<7;j++){
     const s=j%2?1:-1;
     put(-w*.26+s*.21,y+h+ridge+.684-j*.253,-.279,.351,.143,.026,j%3?0xb15b55:0x743c4b);
   }
   put(-w*.26,y+h+ridge+.802,-.75,1.048,.16,1.078,beam);
   put(-w*.26,y+h+ridge+1.095,-.75,.623,.035,.61,0x442d45);
 }
 function bench(base){
   const {at,put}=base;
   const dark=0x57344d;
   for(const s of [-1,1]){
     for(const h of [.985,1.311]){
       solid.add(ball,...at(s*1.24,h,.47),.049,.049,.036,brass);
       solid.add(ball,...at(s*1.24,h,.306),.046,.046,.039,brass);
       put(s*1.39,h-.066,.466,.293,.022,.015,0x8e4749);
     }
     put(s*1.6,.89,-.167,.102,.473,.101,dark);
     put(s*1.6,1.09,.079,.144,.101,.686,dark);
     put(s*1.6,1.147,.075,.15,.043,.661,brass);
     line(solid,at(s*1.6,.866,-.149),at(s*1.6,1.071,.177),.037,dark,5);
   }
   put(0,1.308,.473,.572,.166,.024,0x794139);
   put(0,1.309,.491,.462,.119,.021,brass);
   put(0,1.309,.512,.077,.077,.025,0xffdd85,PI/4);
 }
 function snowman(at,put,y,a){
   // A coal smile on the front facets and a striped, fringed scarf.
   for(let i=-2;i<=2;i++){
     const x=.077*i,v=2.12-.205+.015*i*i;
     solid.add(ball,...at(x,y+v,.373-.007*i*i),.024,.023,.023,0x342d49);
   }
   for(let s of [-1,1]){
     solid.add(ball,...at(s*.165,y+2.236,.432),.018,.021,.017,ivory);
     solid.add(ball,...at(s*.247,y+2.083,.315),.056,.031,.034,0xffac93,a);
     line(solid,at(s*.835,y+1.65,.079),at(s*.972,y+1.865,.165),.029,wood,5);
     solid.add(ball,...at(s*.849,y+1.695,.079),.124,.043,.058,snow,a,0,.325*s);
   }
   for(let i=0;i<2;i++)put(.265+i*.017,y+1.395-i*.076,.528,.212,.04,.021,i?0xffbd53:ivory,.21);
   for(let j=0;j<4;j++)put(.221+.052*j,y+1.264+.011*j,.473,.026,.097,.064,red,.21);
   solid.add(ball,...at(-.079,y+2.93,0),.326,.083,.32,snow,0,0,.10);
   for(let k=0;k<2;k++)solid.add(ball,...at(-.248-k*.062,y+2.667-k*.088,.3),.084,.161,.044,fir[k+1],a,0,k?1.31:.33);
   for(const [u,v] of [[-.231,2.607],[-.16,2.633],[-.173,2.555]])solid.add(ball,...at(u,y+v,.36),.047,.048,.045,berry);
 }
 return {chalet,bench,snowman};
}