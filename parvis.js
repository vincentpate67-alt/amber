'use strict';
// Deux chalets sur les fondations existantes. La tour conserve le gabarit
// du village grâce à des étages en retrait et à des fenêtres miniatures.
function AmberQuartier(T,B,clock){
 const {group,cyl,ball,beam,ring,star,box,paint,panel}=B,{cos,sin,PI}=Math;
 const patina=AmberPatine(T,B),badge=AmberBlason(T,B),gold=0xffbc53,brass=0xc17a39,ivory=0xffebce,ink=0x202642,pine=0x10495b;
 function print(str,col='#ffe78d',bg='#11344b',w=128,h=32){
  const m=paint(w,h,()=>{}),c=m.map.image.getContext('2d');
  function refresh(){
   c.clearRect(0,0,w,h);if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
   c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.font=Math.floor(.93*h)+'px Jersey,monospace';c.fillText(str,w*.5,h*.54,w-6);m.map.needsUpdate=true
  }
  refresh();document.fonts.ready.then(refresh);return m
 }
 function ticker(){
  const m=paint(512,28,()=>{}),c=m.map.image.getContext('2d');
  let last=-1,rows,strip;
  function refresh(t){
   const tick=clock.tick();if(last!==tick||!rows){
    last=tick;rows=clock.market.stocks.map((s,i)=>{
     const p=clock.market.price(i,tick),delta=clock.market.change(p,clock.market.price(i,tick-60*clock.market.minute));
     return [s.code,(p/100).toFixed(2),delta]
    });strip=null;
   }
   if(!strip){
    strip=document.createElement('canvas');strip.width=818;strip.height=28;
    const g=strip.getContext('2d');g.font='23px Jersey,monospace';g.textBaseline='middle';
    g.fillStyle='#0b1c34';g.fillRect(0,0,818,28);
    rows.forEach(([code,p,d],j)=>{
     const x=205*j;g.fillStyle='#ffdc8c';g.fillText(code,x,15,44);g.fillStyle='#fff4d7';g.fillText(p,x+46,15,60);
     g.fillStyle=d<0?'#ff697d':'#65efad';g.fillText((d<0?'':'+')+d.toFixed(1)+' %',x+124,15,70);
     for(let k=0;k<6;k++)g.fillRect(x+113-k,14+(d<0?5-k*2:-5+k*2),1+k*2,2);
    })
   }
   const x=Math.floor(t*28)%818;
   c.drawImage(strip,-x,0);c.drawImage(strip,818-x,0);m.map.needsUpdate=true
  }
  document.fonts.ready.then(()=>strip=null);refresh(0);return {m,refresh};
 }
 function motif(g,x,y,z,r){
  for(const [color,f,d] of [[brass,1,0],[gold,.86,.036],[pine,.68,.072]])box(g,color,x,y,z+d,r*f,r*f,.086,PI/4);
  star(g,x,y,z+.136,.324*r,0xffdc67);
 }
 function lantern(g,x,y,z){
  box(g,brass,x,y+.31,z-.136,.058,.068,.36);
  cyl(g,ink,x,y+.201,z,.217,.151,.42,6);
  cyl(g,0xffe399,x,y,z,.129,.322,1.26,6,false);
  for(let j=0;j<6;j++)box(g,brass,x+.144*sin(j*PI/3),y,z+.144*cos(j*PI/3),.023,.35,.024);
  cyl(g,ink,x,y-.204,z,.115,.114,1.56,6);ball(g,gold,x,y-.282,z,.044);
  patina(g,x,y,z+.21,1.72,1.752,0xff8a30,.42,true,true);
 }
 function door(g,stock){
  const wood=stock?pine:0x713435;
  box(g,ink,0,1.61,0,2.733,3.22,.195);
  for(const s of [-1,1]){
   const x=s*.618;
   box(g,wood,x,1.501,.106,1.193,2.936,.117);
   box(g,brass,x,1.983,.181,.944,1.693,.072);
   box(g,stock?0x348e99:0xffae56,x,1.983,.227,.831,1.587,.034,0,false);
   box(g,wood,x,2.333,.253,.835,.058,.036);box(g,wood,x,1.963,.253,.041,1.603,.036);
   box(g,brass,x,.592,.174,.913,.637,.053);
   box(g,wood,x,.592,.211,.849,.542,.031);motif(g,x,.582,.243,.291);
   box(g,gold,.143*s,1.194,.315,.059,.663,.07);
   for(const y of [.89,1.477])ball(g,brass,.143*s,y,.259,.062,.062,.12);
   box(g,brass,1.299*s,1.559,.148,.136,3.12,.226);
   box(g,ivory,1.295*s,1.588,.267,.045,2.97,.024);
  }
  box(g,brass,0,3.065,.149,2.71,.155,.265);
 }
 function bull(g,x,y,z,size){
  const p=group(g,x,y,z);p.scale.setScalar(size);p.rotation.y=-.842;
  const copper=0xb67239,dark=0x71412f;
  ball(p,copper,0,.78,0,.523,.547,1.034);ball(p,brass,0,1.02,.428,.627,.571,.71);
  for(const s of [-1,1]){
   for(const b of [-1,1]){
    const x=s*.322,z=b*.584;
    ball(p,brass,x,.652,z,.225,.423,.271);
    cyl(p,copper,x,.337,z,.112,.494,1.47,6);box(p,dark,x,.081,z,.235,.164,.25);
   }
   beam(p,gold,[.271*s,.946,1.24],[s*.749,1.071,1.161],.116);
   cyl(p,0xffdc87,s*.79,1.234,1.154,.096,.477,0,5).rotation.z=-s*.351;
   ball(p,copper,s*.399,.868,1.121,.158,.068,.067)
  }
  ball(p,brass,0,.784,1.11,.437,.441,.48);ball(p,copper,0,.601,1.436,.354,.217,.218);
  for(const s of [-1,1]){ball(p,dark,.228*s,.889,1.491,.053);ball(p,dark,.117*s,.639,1.631,.044)}
  ring(p,gold,0,.484,1.609,.103,.24);
  beam(p,copper,[.021,.975,-.69],[.289,1.19,-1.23],.073);ball(p,dark,.281,1.167,-1.26,.105,.174,.136);
 }
 function flag(g,x,y,z,scale){
  const h=group(g,x,y,z);h.scale.setScalar(scale);
  cyl(h,brass,0,0,0,.042,2.804,1,8);ball(h,gold,0,1.414,0,.089);
  const stripes=paint(36,26,c=>{
   for(let j=0;j<13;j++){c.fillStyle=j%2?'#fff5d6':'#c53c4a';c.fillRect(0,j*2,36,2)}
   c.fillStyle='#283c76';c.fillRect(0,0,16,14);c.fillStyle='#fff2c4';
   for(let j=0;j<4;j++)for(let k=0;k<5;k++)c.fillRect(1+3*k+(j%2),2+j*3,1,1)
  });
  const geo=new T.PlaneGeometry(1.48,.895,12,1),pos=geo.attributes.position;
  stripes.side=T.DoubleSide;const cloth=B.mesh(h,geo,stripes,.755,.83,0);
  return t=>{
   for(let j=0;j<pos.count;j++){const v=(j%13)/12;pos.setZ(j,.17*v*sin(8*v-4*t));pos.setY(j,(j<13?.448:-.448)+v*(.049*sin(7*v-t*4.4)-.114))}
   pos.needsUpdate=true
  }
 }
 return {patina,badge,ticker,print,motif,lantern,door,bull,flag}
}
function AmberDemeure(T,B,K,outside,plaza,a,stock){
 const {group,box,cyl,ball,panel,paint,beam,star,ring,bake}=B;
 const {PI,cos,sin,hypot}=Math,{badge,patina,motif,lantern}=K;
 const gold=0xffbd54,brass=0xc08041,oak=0x643339,stone=0xffdec1,ice=0xbdd7fa,snow=0xfff1ff,pine=0x13566a,dark=0x242845,blue=0x344c70;
 const dist=32.23,base=.68,h=group(outside,dist*sin(a),base,dist*cos(a));h.rotation.y=PI+a;
 const g=group(h),timber=stock?pine:oak;
 function solid(x,z,w,d,bottom,top,kind='house',roof=0){
  const r=dist-z;plaza.add(r*sin(a)-x*cos(a),r*cos(a)+x*sin(a),w/2,d/2,base+bottom,base+top,PI+a,false,kind,roof)
 }
 function cornice(width,depth,y,m){
  box(g,m,0,y,0,width,.227,depth);box(g,brass,0,y+.151,0,width+.087,.087,depth+.093);
  box(g,snow,0,y+.28,0,width+.189,.189,depth+.192);
 }
 const glass=paint(48,64,c=>{
  for(let i=0;i<8;i++){c.fillStyle=['#a84944','#d76a36','#fb9243','#ffa84e','#ffbd5b','#ffd870','#ffdf87','#ffe490'][i];c.fillRect(0,i*8,48,8)}
  for(let i=0;i<3;i++){c.fillStyle='#d77936';c.fillRect(7+i*14,0,1,10+i*4);c.fillStyle='#ffef9f';c.fillRect(4+i*14,9+i*4,7,6)}
  c.fillStyle='#fff2c04f';for(let i=0;i<43;i++)c.fillRect(43-i,10+i,3,1)
 });
 function windowFrame(p,x,y,z,w,v,arch=false){
  const f=group(p,x,y,z);
  box(f,timber,0,0,0,w+.183,v+.194,.177);
  panel(f,glass,0,0,.091,w,v);
  for(const r of [-1,1]){
   box(f,brass,r*w*.48,0,.117,.05,v,.065);
   box(f,timber,0,r*v*.226,.118,w,.052,.065);
   if(arch)box(f,timber,.412*w*r,v*.415,.159,.369,.529,.099,-.74*r)
  }
  box(f,timber,0,0,.115,.065,v,.065);
  box(f,timber,0,-v*.5-.122,.052,w+.401,.147,.418);
  box(f,snow,0,-v*.5-.045,.119,w+.433,.097,.434);
  patina(f,0,0,.24,w*1.6,v*1.61,0xff983d,.237,true,true)
 }
 box(g,stock?pine:stone,0,1.689,0,8.52,4.212,6.16);
 box(g,timber,0,.234,0,8.83,.825,6.391);
 box(g,brass,0,.696,0,8.918,.108,6.426);
 const door=group(g,0,.196,3.21);K.door(door,stock);
 solid(0,3.403,2.769,.503,0,3.36);
 for(const s of [-1,1]){
  const side=group(g,s*4.258,0,0);side.rotation.y=s*PI/2;
  for(let j=-1;j<2;j++)windowFrame(side,j*1.868,2.125,.023,1.189,1.922);
  for(const z of [-3.02,3.05]){
   box(g,timber,4.14*s,2.059,z,.31,3.49,.332);
   box(g,gold,4.15*s,2.189,z,.343,2.484,.364);
   box(g,stone,4.15*s,2.189,z,.367,2.349,.391)
  }
  windowFrame(g,s*2.965,2.06,3.129,1.695,2.18,true);
  box(g,timber,s*1.712,1.93,3.588,.292,3.468,.41);
  box(g,stock?brass:stone,1.706*s,1.995,3.616,.342,2.648,.424);
  for(let x of [-.091,0,.091])box(g,stock?gold:0xe9aa80,s*1.708+x,1.966,3.833,.029,2.51,.026);
  for(let y of [.613,3.347]){box(g,brass,1.712*s,y,3.589,.487,.168,.583);box(g,gold,1.71*s,y+.089,3.589,.531,.063,.617)}
  lantern(g,1.721*s,2.743,4.089);
  solid(s*1.711,3.604,.385,.626,0,3.712);
  badge.garland(g,s*2.987,3.458,3.407,1.907);
  for(let j=0;j<7;j++){
   const x=s*(2.121+j*.349);
   ball(g,snow,x,.087,3.44,.452,.209+.105*cos(j*4),.343);
   if(j%2)ball(g,snow,x,.978,3.467,.427,.126,.184);
  }
  if(!stock||s<0){badge.fir(g,s*2.636,.067,4.21,2.067,true);solid(s*2.636,4.21,.886,.886,0,1.936)}
 }
 for(let j=0;j<2;j++){
  const y=.112*(2-j),z=3.925+j*.741;
  box(g,stone,0,y-.123,z,4.512+j*.393,.251,1.344);
  box(g,stock?0x236582:0xba2645,0,y+.011,z,2.512,.021,1.266);
  for(let s of [-1,1])box(g,gold,1.156*s,y+.026,z,.047,.012,1.283);
  solid(0,z,4.452+j*.393,1.35,-.3,y+.021,'wood')
 }
 cornice(9.018,6.657,3.713,timber);
 const back=group(g,0,0,-3.104);back.rotation.y=PI;
 for(let j=-1;j<=1;j++)windowFrame(back,j*2.315,2.086,.034,1.521,1.864);
 let animate;
 if(stock){
  solid(0,0,8.729,6.434,-.85,4);
  solid(0,0,7.435,5.318,3.98,5.944);
  solid(0,0,5.21,4.157,5.916,7.399);
  for(let j=0;j<2;j++){
   const w=j?4.872:7.177,d=j?3.756:4.972,y=j?6.497:4.911;
   box(g,dark,0,y,0,w,1.744,d);
   for(let side=0;side<4;side++){
    const wall=group(g);wall.rotation.y=side*PI/2;
    const cols=side%2?(j?5:7):(j?7:10),span=(side%2?d:w)/cols,z=(side%2?w:d)/2;
    for(let i=0;i<cols;i++){
     const x=span*(i-(cols-1)/2);
     box(wall,0x236677,x,y,z,span*.928,1.499,.066);
     box(wall,brass,x-span*.462,y,z+.118,.06,1.526,.21);
     for(let k=0;k<2;k++){
      const glow=(j*31+side+3*i+7*k)%5;
      box(wall,[0x81d0b6,0xffcf77,0x1e4164,0xff984d,0x346080][glow],x,y-.235+.56*k,z+.073,span*.637,.411,.059,0,false)
     }
    }
   }
   for(let s of [-1,1]){
    box(g,stone,s*w*.5,y,d*.48,.265,1.746,.429);
    box(g,brass,s*w*.5,y,d*.48+.225,.101,1.521,.096)
   }
   cornice(w+.399,d+.419,y+.658,pine);
  }
  for(let j=0;j<3;j++){
   box(g,j===1?brass:pine,0,7.573+.208*j,0,3.237-j*.8,.266,2.351-j*.581);
   box(g,snow,0,7.717+.209*j,0,3.327-j*.8,.083,2.4-j*.581);
  }
  cyl(g,gold,0,8.452,0,.074,1.154,.27,7);
  const led=ball(h,0xff514b,0,9.047,0,.113,.11,.11,false);
  const sign=group(g,0,3.808,3.89);
  box(sign,dark,0,0,0,4.022,1.096,.448);
  box(sign,gold,0,0,.208,3.892,.966,.101);
  panel(sign,K.print('BOURSE','#ffe398','#133d53',128,32),0,0,.266,3.754,.836);
  for(let s of [-1,1])for(let i=0;i<3;i++)box(sign,brass,s*(2.111+i*.153),0,0,.143,.912-.177*i,.262);
  box(sign,snow,0,.583,0,4.162,.184,.582);
  const tape=K.ticker();
  box(g,dark,0,4.889,3.985,8.13,.669,.447);
  panel(g,tape.m,0,4.889,4.218,7.925,.461);
  box(g,gold,0,5.2,4.21,8.194,.041,.067);
  const trend=group(g,0,6.45,2.153);
  box(trend,dark,0,0,0,3.52,1.319,.2);
  const pts=[[-1.41,-.412],[-.772,.098],[-.361,-.212],[.161,.21],[.531,.059],[1.281,.488]];
  for(let j=1;j<pts.length;j++)beam(trend,B.mat(0x5effc3,false),[...pts[j-1],.181],[...pts[j],.181],.103);
  for(const r of [[.897,.471],[1.15,.095]])beam(trend,B.mat(0x5effc3,false),[1.281,.488,.181],[...r,.181],.094);
  for(const s of [-1,1])box(g,brass,s*3.48,4.932,3.252,.155,.145,1.284);
  const wave=K.flag(h,-3.808,6.297,2.327,.923);
  const stand=group(g,3.182,.33,4.294);box(stand,brass,0,-.118,0,1.646,.325,1.396);
  box(stand,dark,0,.054,0,1.701,.121,1.465);K.bull(stand,0,.1,0,.709);
  solid(3.182,4.294,1.625,1.404,0,1.38);
  let frame=-1;
  animate=t=>{
   wave(t);led.scale.setScalar(.095+.052*Math.max(0,sin(t*4)));
   if(Math.floor(t*14)!==frame){frame=Math.floor(t*14);tape.refresh(t)}
  }
 }else{
  solid(0,0,8.826,6.448,-.85,4.018,'house',2.636);
  function gable(p,x,y,z,w,d,r,main=false){
   const f=group(p,x,y,z),slope=Math.atan2(r,w/2),length=hypot(w/2,r);
   for(let j=0;j<10;j++){
    const width=w*(1-(j+.42)/10);
    box(f,main?blue:oak,0,r*(j+.5)/10,0,width,r*.104,d-.14)
   }
   for(const s of [-1,1]){
    const side=group(f,s*w/4,r/2,0);side.rotation.z=-s*slope;
    box(side,blue,0,0,0,length+.19,.254,d);
    box(side,oak,0,-.074,d*.5,length+.254,.174,.149);
    box(side,brass,0,.012,d*.5+.076,length+.229,.065,.037);
    box(side,snow,0,.177,0,length+.244,.207,d+.18);
    if(main)for(let k=0;k<9;k++){
     const u=(k-4)*length/9;
     ball(side,snow,u,.152,d*.5+.123,.432,.096+.073*cos(k*7.6),.184);
     if(k%2===0)cyl(side,ice,u,-.042,d*.5+.127,.017,.336+.133*sin(k*7),4.56,6)
    }
   }
  }
  gable(g,0,3.984,0,9.32,6.904,2.669,true);
  for(const s of [-1,1]){
   const dormer=group(g,2.499*s,4.274,3.399);
   box(dormer,oak,0,.442,0,1.385,1.215,.605);
   windowFrame(dormer,0,.428,.32,.992,.962);
   gable(dormer,0,1.093,.079,1.773,1.002,.552);
  }
  gable(g,0,3.605,3.766,4.082,1.675,1.258);
  motif(g,0,4.002,4.634,.629);
  ring(g,brass,0,5.602,3.504,.477,.178);
  cyl(g,0xffad59,0,5.602,3.507,.422,.072,1,16,false).rotation.x=PI/2;
  for(let j=0;j<2;j++)box(g,oak,0,5.602,3.582,.069,.881,.057,j*PI/2);
  const chimney=group(g,2.353,5.733,-1.688);
  for(let j=0;j<8;j++)box(chimney,j%2?oak:0xa74c38,0,j*.199-.371,0,.862,.202,.851);
  box(chimney,brass,0,1.073,0,1.069,.158,1.021);box(chimney,snow,0,1.238,0,1.079,.176,1.064);
  const smoke=Array.from({length:5},()=>ball(h,0xc0adcc,2.33,7,-1.67,.231));
  animate=t=>smoke.forEach((v,i)=>{
   const u=(i/5+.247*t)%1;v.position.set(2.353-.914*u+.149*sin(7*u),7.046+2.436*u,-1.688+.215*u);v.scale.setScalar((.19+.362*u)*Math.min(1,(1-u)*5))
  });
 }
 bake(g,true);
 return {entry:{kind:'enter',office:true,angle:a,label:stock?'Bourse':'Villa',x:28.721*sin(a),z:28.721*cos(a),lift:2.983},
  tick(t,p){if(hypot(p.x-h.position.x,p.z-h.position.z)<47)animate(t)}};
}
