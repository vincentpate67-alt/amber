'use strict';
// Le métal céleste change d’une facette à l’autre. Appliquer la palette dans
// le repère du modèle après assemblage conserve les arêtes entre ses pièces.
// Le cuivre, le chocolat, l’or et les incrustations nacrées gardent leur teinte.
function AmberOpale(T,group){
 const shades=[0x4c32b5,0xa35ffc,0xff9ecf,0x7758ff,0x287bff,0x40f9ff,0xeaffff,0x608eff,0x492bd2].map(c=>new T.Color(c));
 const c=new T.Color();
 group.traverse(mesh=>{
  const data=mesh.geometry?.attributes;
  if(!data?.color||mesh.isInstancedMesh)return;
  const {color,position}=data;
  for(let i=0;i<position.count;i++){
   const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
   if(b<=Math.max(r,g)*1.12)continue;
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
   const v=4+3.99*Math.sin(.28+1.642*y-.698*x+.24*Math.sin(z*3.1+x*3));
   const n=Math.floor(v);
   c.copy(shades[n]).lerp(shades[n+1],v-n).multiplyScalar(b>.372?1.22:.386);
   color.setXYZ(i,c.r,c.g,c.b)
  }
 }
 );
}
// Modèles de vitrine et miniatures issus de la même scène, sans deuxième contexte WebGL.
function AmberBreloques(T,renderer){
 const B=AmberBois(T),{group,box,cyl,ring,ball,star,bake}=B;
 const {PI,sin,cos}=Math,J=AmberJeux;
 const variants=[
  [0x33b5ec,0xfdf6e3,0x354eaa],[0xb385ff,0xffcb73,0x6232a5],[0xff6694,0xfff0cc,0xc43864],
  [0xf44235,0xff9f33,0x28182f],[0xffb521,0xffed79,0xb45619],[0x39cedd,0xc0fffb,0x35336c],
  [0x4b59ff,0xffea92,0x25246a]
 ];
 function model(item){
  if(item.shape==='Poisson')return AmberLac.model(T,item.fish);
  if(item.shape==='Clef')return item.build();
  const g=new T.Group(),[base,light,dark]=variants[item.tier],black=0x251936,white=0xfff6df;
  const {tier,shape}=item;
  function crown(y){
   cyl(g,0xffa41b,0,y,0,.316,.145,1.14,8);
   for(let i=0;i<6;i++)cyl(g,0xffe26b,.282*sin(i*PI/3),y+.113,.282*cos(i*PI/3),.104,.219,0,4);
   box(g,0xee2651,0,y,.354,.116,.116,.064,PI/4)
  }
  if(shape==='Cosmos'){
   const gold=0xffac37,milk=0xfff5dd,mint=0xa2ffff;
   if(item.id===23){
    box(g,0x5d2334,0,0,0,1.08,1.6,.25);
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(g,0x9a4a32,(i-1)*.349,.6-j*.38,.143,.304,.331,.13);
    box(g,dark,0,-.35,0,1.16,.981,.49);
    for(const y of [.15,-.82])box(g,gold,0,y,0,1.18,.084,.5);
    star(g,0,-.281,.281,.37,light);
   }else if(item.id===24){
    cyl(g,milk,0,-.024,0,.389,1.076,.956,8);
    cyl(g,base,0,.703,0,.401,.524,.071,8);
    cyl(g,dark,0,-.652,0,.343,.215,.786,8);
    ring(g,gold,0,.122,.358,.216,.224);ball(g,mint,0,.122,.371,.181,.181,.069);
    for(const s of [-1,1])box(g,base,s*.441,-.376,0,.245,.769,.311,s*.317);
    for(let i=-1;i<2;i++)ball(g,light,i*.144,-.811,0,.076,.193,.082);
   }else if(item.id===25){
    cyl(g,milk,0,-.327,0,.489,.657,1.071,10);
    for(let i=-2;i<=2;i++)ball(g,white,i*.25,.287+.113*cos(i),0,.365,.474,.53);
    cyl(g,base,0,-.532,0,.51,.197,1,10);
    star(g,0,-.469,.52,.222,gold);
   }else if(item.id===26){
    cyl(g,dark,0,-.463,0,.136,.977,.663,8);
    for(const y of [-.811,-.11])cyl(g,gold,0,y,0,.154,.092,.936,8);
    for(let j=0;j<4;j++){
     const a=group(g,0,.388,0);a.rotation.y=j*.785;
     ring(a,j%2?light:gold,0,0,0,.366,.066).scale.y=.548;
    }
    ball(g,base,0,.412,0,.186);star(g,0,.409,.22,.151,light);
   }else if(item.id===27){
    ball(g,light,0,-.202,0,.726,.756,.726);
    cyl(g,dark,0,-.363,0,.782,.144,1,12);
    ball(g,base,0,.632,0,.153);
    ring(g,base,0,0,0,.936,.078).rotation.set(1.03,-.35,0);
    ball(g,mint,.905,-.199,.035,.149);
   }else{
    ball(g,0x652734,0,0,0,.582);
    for(let j=0;j<12;j++){
     const a=group(g);a.rotation.z=j*PI/6;
     cyl(a,j%2?gold:base,0,.66,0,.135,j%2?.46:.642,.074,5);
    }
    for(const s of [-1,1])box(g,milk,s*.166,0,.536,.099,.206,.078);
    ring(g,light,0,0,0,.575,.073);
   }
   // Liséré en apesanteur et deux satellites en orbite sur chaque souvenir.
   const orbit=group(g,0,-.116,0);
   orbit.rotation.z=-.33;
   ring(orbit,base,0,0,0,.976,.027).rotation.x=1.38;
   for(const s of [-1,1]){
    const moon=group(orbit,s*.918,.057,.322);
    box(moon,0xe4fdff,0,0,0,.177,.177,.092,PI*.25);
    for(const k of [-1,1])box(moon,base,0,k*.128,0,.089,.092,.057,PI*.25)
   }
  }else if(shape==='Relique'){
   const gold=0xffbb39;
   if(item.id===20){
    ball(g,dark,0,.1,0,.72,.74,.62);
    cyl(g,base,0,-.17,0,.69,.79,.92,10);
    box(g,black,0,-.06,.646,1.04,.228,.087);
    for(const s of [-1,1]){
     box(g,gold,.42*s,.1,.564,.78,.163,.186,s*.16);
     box(g,light,.64*s,.52,0,.265,.788,.236,-s*.54);
     for(let j=0;j<3;j++)box(g,dark,s*(.205+j*.104),-.394,.618,.044,.229,.077);
    }
    box(g,gold,0,-.19,.727,.124,.741,.14);star(g,0,.339,.676,.284,white);
   }else if(item.id===21){
    for(const [c,z,r] of [[gold,0,.968],[dark,.066,.829],[base,.106,.699],[dark,.122,.594]]){
     cyl(g,c,0,0,z,r,.203,1,12).rotation.x=PI/2;
    }
    star(g,0,0,.264,.678,light);box(g,gold,0,0,.298,.304,.304,.114,PI/4);
    for(let i=0;i<8;i++)ball(g,white,.883*sin(i*PI/4),.883*cos(i*PI/4),.113,.065);
   }else{
    const h=group(g,0,0,0);h.rotation.z=-.582;
    box(h,dark,0,-.778,0,.152,.59,.131);
    ball(h,gold,0,-1.013,0,.144);box(h,gold,0,-.49,0,1.109,.168,.204);
    for(const s of [-1,1])box(h,gold,.517*s,-.424,0,.136,.342,.196,-s*.552);
    cyl(h,light,0,.271,0,.253,1.409,.69,4);
    cyl(h,light,0,1.054,0,.178,.276,0,4);
    box(h,base,0,.166,.206,.104,1.221,.056);
    star(h,0,-.452,.257,.337,gold);ball(h,base,0,-.452,.287,.151);
   }
  }else if(shape==='Biberon'){
   cyl(g,tier===4?base:white,0,-.196,0,.464,1.066,.963);
   cyl(g,base,0,-.747,0,.485,.132,.949);
   cyl(g,light,0,.393,0,.45,.149,.808);
   for(let i=0;i<4;i++)box(g,dark,-.251,-.341+.15*i,.396,i%2?.089:.146,.036,.034);
   cyl(g,base,0,.512,0,.47,.176);
   for(let i=0;i<12;i++)box(g,dark,.457*sin(i*PI/6),.506,.457*cos(i*PI/6),.05,.116,.05);
   cyl(g,0xffcc89,0,.67,0,.27,.15,.586);
   ball(g,0xffcc89,0,.797,0,.16,.21,.16);
   star(g,.087,-.116,.473,.231,tier===4?white:base)
  }else if(shape==='Tétine'){
   ball(g,0xffc383,0,.235,-.336,.261,.227,.54);
   for(const s of [-1,1]){
    ball(g,base,s*.368,.19,0,.492,.417,.176);
    ball(g,dark,s*.493,.25,.136,.092,.093,.039)
   }
   ring(g,light,0,-.328,.292,.42,.225);
   cyl(g,dark,0,.153,.211,.342,.221,1,12).rotation.x=PI/2;
   ball(g,light,0,.173,.363,.29,.269,.145);
   star(g,0,.167,.514,.154,tier===4?0xec4a47:base);
   if(tier===3)for(const s of [-1,1])cyl(g,white,s*.512,-.141,0,.009,.337,13,6);
   if(tier===4)crown(.602);
  }else if(shape==='Couche'){
   ball(g,tier===4?base:white,0,-.062,0,.878,.714,.55);
   box(g,base,0,.361,0,1.592,.29,.813);
   for(const s of [-1,1]){
    box(g,dark,s*.647,.269,.395,.353,.229,.144,s*.147);
    ball(g,light,s*.539,.259,.499,.065);
    box(g,base,s*.57,-.391,.243,.243,.589,.342,-s*.698);
   }
   for(const s of [-1,1])box(g,black,s*.147,-.053,.517,.059,.119,.052);
   box(g,dark,0,-.146,.52,.094,.035,.041);
   if(tier===4)crown(.561);
   else if(tier===3)for(const s of [-1,1])cyl(g,base,s*.56,.662,0,.191,.434,0,6).rotation.z=-s*.32;
   else star(g,0,.347,.43,.139,light);
  }else if(shape==='Hochet'){
   ring(g,dark,0,-.551,0,.294,.311);
   cyl(g,base,0,-.177,0,.118,.546);
   ball(g,base,0,.387,0,.572);
   cyl(g,light,0,.432,0,.552,.111);
   star(g,0,.297,.573,.223,light);
   if(tier===3)for(const s of [-1,1])cyl(g,dark,s*.338,.842,0,.174,.379,0,6).rotation.z=-s*.39;
   if(tier===2)for(let i=0;i<7;i++)ball(g,white,.558*sin(i*.898),.4+.558*cos(i*.898),-.024,.152)
  }else{
   ball(g,base,0,-.321,0,.706,.493,.812);
   ball(g,light,0,.265,.192,.555);
   ball(g,0xff842d,0,.167,.675,.283,.127,.316);
   for(const s of [-1,1]){
    ball(g,black,s*.241,.361,.619,.076,.112,.062);
    ball(g,white,s*.222,.405,.675,.031);
    ball(g,dark,s*.571,-.277,-.009,.231,.279,.53);
   }
   if(tier===4)crown(.768);
   else if(tier>0){
    for(let i=0;i<5;i++)cyl(g,dark,0,.845-i*.057,.398-i*.21,.201,.45,0,5).rotation.x=.267-i*.233;
    for(const s of [-1,1])box(g,black,s*.263,.393,.656,.468,.206,.103,s*.18);
   }else{cyl(g,white,0,.745,.111,.389,.132);cyl(g,dark,0,.691,.111,.401,.044)}
  }
  bake(g);if(shape==='Cosmos')AmberOpale(T,g);
  return g;
 }
 const views=new Map(),pics=new Map();
 let scene,cam,target,pixels,live;
 const size=112;
 function picture(item,angle){
  const keyID=item.shape==='Poisson'?'fish'+item.fish:item.id;
  if(angle==null&&pics.has(keyID))return pics.get(keyID);
  if(!scene){
   scene=new T.Scene();cam=new T.OrthographicCamera(-1.22,1.22,1.22,-1.22,.1,10);
   cam.position.set(0,.84,4);cam.lookAt(0,0,0);
   const key=new T.DirectionalLight(0xffecdf,2.52);key.position.set(3,5,4);
   scene.add(new T.HemisphereLight(0xfffffc,0xcdbaff,1.87),key);
   target=new T.WebGLRenderTarget(size,size,{colorSpace:T.SRGBColorSpace});
   pixels=new Uint8Array(size*size*4);
   live=document.createElement('canvas');live.width=live.height=size;
  }
  if(!views.has(keyID))views.set(keyID,model(item));
  const m=views.get(keyID);
  m.rotation.y=angle??-.392;m.rotation.z=-.131;scene.add(m);
  const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),col=renderer.getClearColor(new T.Color());
  try{
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(scene,cam);
   renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
  }finally{scene.remove(m);renderer.setRenderTarget(old);renderer.setClearColor(col,alpha)}
  const cv=angle==null?live.cloneNode():live,c=cv.getContext('2d'),img=c.createImageData(size,size);
  for(let i=0;i<size;i++)img.data.set(pixels.subarray(i*size*4,(i+1)*size*4),(size-1-i)*size*4);
  c.putImageData(img,0,0);
  if(angle==null)pics.set(keyID,cv);
  return cv;
 }
 return {picture,model};
}
function AmberCollection({ctx,tile,rect,text,button,pixel,cash,toys,sfx}){
 const J=AmberJeux,navy='#28233f',gold='#ffd675',cream='#fff0cd',berry='#974439',teal='#32495f';
 let page=0,selected=0,confirm=false,message='';
 function icon(x,y){
  pixel(['.....kkkk.....','....kgwwgk....','...kkkddkkk...','..krllllllrk..',
   '.krlwlrrrrrdk.','.klrrrgggrrdk.','kkdrkgwggkddkk','krkddkkkkddkrk',
   'krkddddddddkrk','kdkggggggggkdk','kdkdrrrrrrdkdk','.kkdrggggrdkk.',
   '..kddrrrrddk..','...kkkkkkkk...'],x-21,y-22,3,{k:navy,r:'#b75239',d:'#713947',l:'#ef9555',g:gold,w:cream});
 }
 function star(x,y,active){
  pixel(['....n....','...nln...','...nln...','nnnlllnnn','nllljllln','.nojjjon.','..njjjn..','..njojn..','.njn.njn.','.nn...nn.'],x,y,2,
   {n:navy,l:active?'#fff39a':cream,j:active?'#ffc03a':cream,o:active?'#dd672f':'#e7ae94'})
 }
 function key(x,y,w,h,active,label,color,gap=0){
  tile(x,y+3,w,h,navy);tile(x,y,w,h,navy);tile(x+3,y+3,w-6,h-6,active?'#ffcd53':color);
  rect(x+7,y+3,w-14,3,active?'#fff492':'#fff4d8');
  rect(x+6,y+h-7,w-12,4,active?'#d57528':'#bb7359');
  text(label,x+(w+gap)/2,y+h/2,22,navy,'center',w-gap-12)
 }
 const reset=()=>{confirm=false;message='';page=Math.floor(selected/6)};
 function draw(t,cursor,select){
  const {inventory:all,featured}=cash.data,owned=J.owned(all);
  selected=Math.max(0,Math.min(selected,owned.length-1));
  page=Math.floor(selected/6);
  const pages=Math.ceil(owned.length/6),entries=owned.slice(page*6,page*6+6);
  rect(0,33,320,495,teal);
  // Toile matelassée, rabat cousu, poches bordées de cuir.
  for(let i=0;i<28;i++)for(let j=0;j<16;j++){
   const x=j*22+(i%2)*11,y=78+i*17;
   rect(x,y,6,2,'#446078');rect(x+2,y-2,2,6,'#446078');
  }
  rect(0,33,320,48,navy);rect(0,33,320,41,berry);rect(0,71,320,4,'#653750');
  for(let x=2;x<320;x+=9)rect(x,68,5,2,'#e2935e');
  text('‹',18,52,43,cream);icon(66,56);text('Inventaire',97,53,28,cream);
  tile(208,38,100,27,navy);text(owned.length+(owned.length>1?' objets':' objet'),256,53,21,gold,'center');
  if(!owned.length){
   tile(14,167,292,206,navy,8);tile(18,171,284,198,cream,6);
   icon(160,206);text('Ton sac est vide',160,252,31,navy,'center');
   text('Au lac, au casino ou chez Arthur,',160,292,22,berry,'center');
   text('choisis « Garder » pour',160,326,21,navy,'center');text('ranger un objet ici.',160,351,21,navy,'center');return;
  }
  const pick=i=>{confirm=false;message='';selected=i;page=Math.floor(i/6);select(i%6)};
  const item=owned[selected],pinned=featured.includes(item.id);
  function aurora(x,y,w,h){
   const stripe=ctx.createLinearGradient(x,y,x+w,y+h);
   ['#6b8eff','#abfaff','#fffefa','#f5a8ff','#b68cff','#78f7ff'].forEach((col,i)=>stripe.addColorStop(i/5,col));
   return stripe
  }
  const opal=item.tier===6,ink=opal?aurora(20,97,116,132):item.color;
  tile(9,88,302,155,navy,8);tile(13,92,294,147,cream,6);
  tile(17,97,121,136,ink,5);tile(20,100,115,130,opal?'#221643':'#47315d',4);
  if(opal)for(let i=0;i<15;i++){
   const x=26+i*7,y=203-i*5+Math.round(4*sin(i*.671+t*.0015));
   rect(x,y-8,7,24,'#382369');rect(x,y-2,7,8,'#493194')
  }
  for(let i=0;i<16;i++){
   const x=24+(i*43)%109,y=104+(i*i*29)%109;
   rect(x,y,2,2,i%3?cream:item.color);
   if(i%4===0){rect(x-2,y,6,2,gold);rect(x,y-2,2,6,gold)}
  }
  for(let j=0;j<3;j++)rect(22+j*4,204-j*4,2,8,item.color);
  rect(27,219,101,4,'#291936');rect(38,216,79,3,item.color);
  ctx.drawImage(toys.picture(item,Math.sin(t*.002)*.68-.24),16,99,122,122);
  tile(145,99,154,25,navy,4);text(item.label.toUpperCase(),222,112,19,opal?aurora(161,110,120,0):item.color,'center',145);
  if(item.shape==='Poisson'){
    text(item.species,222,139,22,navy,'center',153);
    text(AmberLac.weight(item.grams),222,157,18,navy,'center',151)
   }else text(item.name,222,144,26,navy,'center',155);
  text(item.price+' pièces   × '+all[item.id],222,174,21,berry,'center',152);
  // Les six poches restent alignées, même quand la dernière page est incomplète.
  for(let i=entries.length;i<6;i++){
   const x=13+(i%3)*100,y=250+Math.floor(i/3)*86;
   tile(x,y+3,93,76,'#527188',6);tile(x,y,93,76,'#233a54',6);
   tile(x+4,y+5,85,67,'#2c455d',4);
   for(let j=0;j<8;j++)rect(x+9+10*j,y+13,5,2,'#61819a');
   rect(x+41,y+40,11,3,'#4b6986');rect(x+45,y+36,3,11,'#4b6986');
  }
  entries.forEach((it,i)=>{
   const x=13+(i%3)*100,y=250+Math.floor(i/3)*86,on=button(x,y,93,80,()=>pick(page*6+i)),a=selected===page*6+i;
   tile(x,y+2,93,79,navy,6);tile(x,y,93,77,on?cream:a?gold:it.tier===6?aurora(x,y,93,76):it.color,6);
   tile(x+4,y+4,85,69,a?'#614053':'#25344c');
   rect(x+7,y+6,79,4,'#191a32');rect(x+14,y+64,65,3,it.tier===6?aurora(x+15,y,65,0):it.color);
   if(a)for(const d of [6,80]){rect(x+d,y+5,7,3,cream);rect(x+d+(d===6?0:4),y+5,3,7,cream)}
   ctx.drawImage(toys.picture(it),x+11,y+1,73,73);
   if(featured.includes(it.id))star(x+5,y+5,true);
   if(all[it.id]>1){tile(x+51,y+53,37,19,navy,3);text('×'+all[it.id],x+84,y+63,18,cream,'right',33)}
  });
  const control=(x,w,label,action,color)=>key(x,430,w,46,button(x,430,w,48,action),label,color);
  if(confirm){
   text('Vendre un exemplaire ?',221,210,19,navy,'center',151);
   control(12,114,'Annuler',()=>{reset();select(0)},cream);
   control(132,176,'Vendre pour '+item.price,()=>{
    if(cash.sell(item.id)){pick(0);sfx('chip')}else message=cash.error;
   },'#ffada1');
  }else{
   const on=button(143,191,158,41,()=>{
    if(cash.feature(item.id)){
     message=pinned?'Épingle retirée':'En tête de vitrine au casino';
     sfx(pinned?'ui':'favorite')
    }else{message=cash.error;sfx('back')}
   });
   key(143,190,158,40,on,pinned?'Désépingler':'Épingler',pinned?'#ffcd86':'#a3ebcd',24);
   star(154,200,pinned);
   const turn=d=>pick((page+d+pages)%pages*6);
   if(pages>1)control(13,49,'‹',()=>turn(-1),cream);
   control(70,180,'Vendre un objet',()=>{confirm=true;message='';select(entries.length)},cream);
   if(pages>1)control(258,49,'›',()=>turn(1),cream);
  }
  text(message||('Épinglés   '+featured.length+' / 4      Poche   '+(page+1)+' / '+pages),160,501,20,cream,'center',304)
 }
 return {icon,draw,reset};
}
