'use strict';
// Catalogue du lac. Les grammes font partie de l'identifiant de l'objet :
// deux truites de poids différents restent distinctes, même après un dépôt sur PC.
const AmberLac=(()=>{
 const sectors=['Les pontons','Les roseaux','La cascade'];
 const ranks=['Commun','Rare','Épique','Mythique','Légendaire'];
 const colors=['#73deae','#53bfff','#c090ff','#ff718c','#ffce46'];
 const rods=[
  ['Bambou',0,0xe39c4f,0x596450,'Une canne prêtée par Fabien.'],
  ['Lagon',60,0x198898,0x81fadd,'Fil turquoise et moulinet en laiton.'],
  ['Boréale',180,0x364696,0x67ccff,'Pointe de givre, anneaux argentés.'],
  ['Corail',430,0x982e5d,0xff8167,'Nacre rose et poignée tressée.'],
  ['Étoile du lac',890,0x373275,0xffcf46,'Or étoilé et flotteur solaire.']
 ].map(([name,price,wood,trim,note],id)=>({name,price,wood,trim,note,id}));
 // Rang, habitat, poids minimal et maximal, robe, nageoires, silhouette, motif.
 const fish=[
  ['Ablette givrée',0,0,45,280,0x72b5c2,0xe6a45e,0,0],
  ['Gardon rubis',0,1,140,740,0xc86b60,0xf6a146,1,1],
  ['Vairon menthe',0,2,32,144,0x61b59c,0x86dfc1,0,2],
  ['Perche rayée',0,0,230,1360,0x829c51,0xef7532,1,2],
  ['Tanche velours',0,1,680,4800,0x699043,0xcbb746,2,0],
  ['Truite de lune',0,2,410,2280,0x519cc1,0xcb86ad,0,1],
  ['Omble flamme',1,2,540,3740,0x4267ae,0xff754f,0,1],
  ['Brochet des joncs',1,1,1080,7280,0x53913e,0xf7a338,3,1],
  ['Poisson lanterne',1,0,420,2100,0x5565bb,0x73edf2,2,3],
  ['Carpe mandarine',1,1,1700,9200,0xfb824b,0xffb636,2,2],
  ['Koi de porcelaine',2,0,730,4900,0xfaf1d9,0xf44349,1,1],
  ['Espadon des neiges',2,2,2700,13400,0x4384cb,0xbbf0fe,3,4],
  ['Bourse à pois',2,1,1130,6720,0xfac25e,0xca5b63,2,1],
  ['Silure des brumes',3,1,4900,31000,0x7160a8,0xe296ff,3,5],
  ['Oracle boréal',3,2,3600,16480,0x216c97,0x68f9d1,2,3],
  ['Reine des quais',3,0,1150,8040,0xb53f71,0xffb453,1,6],
  ['Dragon du dégel',4,2,8100,42700,0x2ba6c5,0xffc040,3,5],
  ['Soleil des roseaux',4,1,4100,21200,0xff862f,0xffd953,2,6],
  ['Le Grand Carillon',4,0,6450,28900,0xeeae28,0xff6663,1,6]
 ].map(([name,tier,sector,min,max,body,fin,shape,mark],i)=>({name,tier,sector,min,max,body,fin,shape,mark,i}));
 const weight=g=>g<1000?g+' g':(g/1000).toFixed(3).replace('.',',')+' kg';
 const idFor=(i,g)=>1000000+100000*i+g;
 function item(id){
  if(!Number.isSafeInteger(id)||id<1000000)return;
  const f=fish[Math.floor(id/100000)-10],g=id%100000;
  if(!f||g<f.min||g>f.max)return;
  const size=(g-f.min)/(f.max-f.min),tier=f.tier;
  const price=Math.round([2,5,11,26,64][tier]*(.62+size*1.12));
  return {id,name:f.name+' · '+weight(g),label:ranks[tier],color:colors[tier],price,shape:'Poisson',tier,
    grams:g,size,fish:f.i,species:f.name,sector:f.sector};
 }
 // Largeurs cumulées en millièmes de la jauge. La même table sert à la
 // vitrine, à l'affichage en jeu et à la capture. Aucun second tirage de rareté.
 const widths=[
   [ 3, 10, 24, 92,420],
   [ 5, 16, 42,126,462],
   [ 9, 29, 72,176,508],
   [17, 51,112,228,556],
   [29, 84,164,293,612]
 ];
 const bands=(rod,hard=1)=>widths[rod].map(w=>w/(2000*hard));
 function land(sector,size,distance,widths){
  const n=widths.findIndex(w=>distance<=w);
  if(n<0)return null;
  const list=fish.filter(f=>f.tier===4-n&&f.sector===sector);
  const f=list[Math.floor(Math.random()*list.length)];
  return item(idFor(f.i,Math.round(f.min+(f.max-f.min)*size)));
 }
 const fresh=()=>({rod:0,level:0,app:false,pending:null,counts:fish.map(()=>0),best:fish.map(()=>0),
  total:0,sold:0,earned:0,heavy:0,shoal:0,legend:0,series:0,streak:0,longest:0,perfect:0});
 function read(raw){
  const d=fresh();
  if(!raw)return d;
  const num=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  for(const key of Object.keys(d))if(typeof d[key]==='number')d[key]=num(raw[key]);
  d.level=Math.min(d.level,rods.length-1);d.rod=Math.min(d.rod,d.level);
  d.app=raw.app===true;d.pending=item(raw.pending)?.id??null;
  fish.forEach((f,i)=>{
   d.counts[i]=num(raw.counts?.[i]);
   const g=num(raw.best?.[i]);d.best[i]=g>=f.min&&g<=f.max?g:0
  });
  return d;
 }
 function record(d,it,hot){
  d.pending=it.id;d.total++;d.streak++;d.longest=Math.max(d.longest,d.streak);
  d.counts[it.fish]++;d.best[it.fish]=Math.max(it.grams,d.best[it.fish]);
  if(it.tier===4)d.legend++;
  if(it.size>=.85)d.heavy++;
  if(hot)d.shoal++;
  d.series=it.tier>=2?d.series+1:0;d.perfect=Math.max(d.perfect,d.series);
 }
 const top=d=>d.best.map((g,i)=>g&&item(idFor(i,g))).filter(Boolean)
  .sort((a,b)=>b.price-a.price||b.grams-a.grams).slice(0,3);
 const models=new Map();
 function model(T,i){
  if(models.has(i))return models.get(i).clone();
  const B=AmberBois(T),{ball,box,beam,cyl,star,bake}=B;
  const g=new T.Group(),f=fish[i],{body:c,fin:a,shape:s,mark:k}=f;
  const h=[.32,.405,.49,.263][s],light=0xfff0cf,ink=0x23233b;
  const nose=s===3?.08:0;
  const tail=new T.Group();tail.name='nageoire';tail.position.x=-.6;
  ball(g,c,.03,0,0,.79+nose,h,.32);
  ball(g,light,.098,-h*.34,0,.68+nose,h*.71,.297);
  ball(g,c,.489+nose,.027,0,.345,h*.813,.286);
  for(const v of [-1,1]){
   const wing=cyl(tail,a,-.22,v*.152,0,.223,.48,.12,3);
   wing.rotation.z=1.57+v*.49;wing.rotation.y=1.047;
   ball(tail,a,-.219,v*.139,0,.235,.127,.064).rotation.z=-v*.61;
   ball(g,light,.54+nose,.087,v*.243,.113,.124,.06);
   ball(g,ink,.56+nose,.088,v*.284,.078,.093,.037);
   ball(g,0xffffff,.588+nose,.12,v*.309,.024);
   ball(g,a,.137,-.047,v*.292,.193,.094,.069).rotation.z=.42;
   if(k===1||k===2)for(let j=0;j<4;j++){
    const x=-.49+j*.193;
    ball(g,k===1?a:ink,x,h*(.45-(j%2)*.21),v*(.283-.297*x*x),k===1?.06:.046,k===1?.058:.16,.036).rotation.z=.23;
   }
   if(k===5)beam(g,a,[.601,-.053,v*.14],[.293,-.29,v*.55],.024);
   if(k===6){star(g,-.15,.095,v*.31,.11,light);star(g,.049,.19,v*.296,.055,light)}
  }
  ball(g,ink,.819+nose,-.04,0,.032,.024,.088);
  ball(g,a,.79+nose,-.09,0,.068,.041,.117);
  for(let n=0;n<3;n++)cyl(g,a,-.34+.141*n,h*(.84+n*.037),0,.143,.29-.04*n,.06,4).rotation.z=.4;
  if(k===4)beam(g,light,[.8,.051,0],[1.16,.06,0],.06);
  if(k===3){
   beam(g,a,[.22,h*.64,0],[.386,h+.234,0],.035);
   beam(g,a,[.386,h+.234,0],[.694,h+.171,0],.036);
   ball(g,0xffee7b,.694,h+.124,0,.116,.116,.116,false);
  }
  if(k===6||f.tier===4){
   box(g,0xffac20,.339,h*.81,0,.35,.102,.28);
   for(let j=-1;j<2;j++)cyl(g,0xffe772,.339+.124*j,h*.81+.093,0,.103,j?.172:.26,.19,4);
   ball(g,a,.339,h*.81,.14,.05);
  }
  bake(g);bake(tail);g.add(tail);models.set(i,g);return g.clone();
 }
 return {fish,weight,ranks,colors,rods,sectors,land,bands,idFor,item,fresh,read,record,top,model};
})();

// Le même modèle sert à l’étal, au râtelier sur la berge et dans la main d'Amber.
// L'axe du moulinet reste indépendant du fût pour suivre la vitesse du fil.
const patronsDuLac=new WeakMap();
function CanneDuLac(T,B,r){
 // Le modèle reste immobile dans la réserve. Les copies partagent la géométrie
 // sans propager les rotations de leur moulinet à la boutique ou au ponton.
 if(patronsDuLac.has(r)){
  const root=patronsDuLac.get(r).clone();
  return {root,crank:root.getObjectByName('manivelle')}
 }
 const {sin,cos,PI}=Math,root=new T.Group(),body=B.group(root),crank=B.group(root,.173,.218,.019);
 const {wood,trim,id}=r,steel=0x253046,gold=0xffbc53,ivory=0xffedbe;
 const cork=[0xc3793b,0x904933,0x483e5e,0x6a3440,0x252447][id];
 const tie=[0xaf432f,0x16465b,0x829aea,0xd94743,0x8739ac][id];
 const tube=(c,y,rad,h,top=1)=>B.cyl(body,c,0,y,0,rad,h,top,9);
 const disk=(parent,c,z,r,d)=>B.cyl(parent,c,0,0,z,r,d,1,14).rotation.x=PI/2;
 tube(steel,.052,.066,.813,.91);tube(gold,-.351,.078,.073,.96);
 tube(cork,-.31,.077,.055);
 for(let i=0;i<8;i++)tube(i%3===0?tie:cork,-.251+.058*i,.071,.053);
 for(const y of [-.286,.19,.342,.413])tube(id===0?ivory:gold,y,.078,.033);
 tube(wood,.278,.065,.132);tube(tie,.376,.066,.052);
 // Quatre brins reliés par des ligatures. Les anneaux et le fil suivent le dernier brin.
 const axis=[];
 for(let i=0;i<4;i++){
  const y=.43+i*.589,rad=.049-.007*i;
  tube(wood,y+.296,rad,.602,(rad-.007)/rad);
  tube(tie,y+.492,rad+.006,.083);tube(trim,y+.539,rad+.009,.05);
  tube(steel,y+.576,rad+.002,.021);
  const x=.104-.009*i;
  B.beam(body,steel,[0,y+.42,0],[x-.015,y+.541,0],.019);
  B.ring(body,trim,x,y+.545,0,.048-.005*i,.242).rotation.x=PI/2;
  axis.push([x,y+.544,0]);
  if(!id)tube(0x9a5d34,y+.286,rad+.003,.029)
 }
 let from=[.176,.285,.025];
 for(const pt of axis){B.beam(body,0xffedc3,from,pt,.008);from=pt}
 // Pied, bobine crantée, ajours, flasques, bras et manivelle.
 B.beam(body,steel,[0,.15,0],[.17,.228,.018],.059,.087);
 B.beam(body,gold,[0,.289,0],[.16,.22,.022],.031,.076);
 const hub=B.group(body,...crank.position.toArray());
 disk(hub,steel,0,.158,.15);disk(hub,ivory,0,.138,.187);
 for(const s of [-1,1]){
  disk(hub,trim,s*.091,.156,.036);
  disk(crank,steel,s*.116,.126,.024);disk(crank,wood,s*.133,.096,.018);
  disk(crank,gold,s*.149,.061,.031);disk(crank,trim,s*.17,.03,.021);
  for(let i=0;i<7;i++){
   const a=PI*2*i/7;
   B.cyl(crank,i%2?ivory:trim,.105*cos(a),.105*sin(a),s*.137,.015,.022,1,6).rotation.x=PI/2
  }
  B.beam(crank,gold,[0,0,s*.181],[.084,-.093,s*.182],.021,.029);
  B.cyl(crank,cork,.084,-.093,.218*s,.029,.094,1,8).rotation.x=PI/2
 }
 // Les ornements sont aussi lisibles de profil quand la canne pivote.
 if(id===1){
  for(const s of [-1,1])for(let n=0;n<3;n++){
   const y=.552+n*.066;
   B.ball(body,n%2?ivory:trim,s*.053,y,0,.086,.041,.039).rotation.z=s*.74
  }
  tube(trim,1.53,.054,.041)
 }
 if(id===2){
  for(let i=0;i<5;i++){
   const a=(i-2)*.391;
   B.cyl(body,i%2?trim:0x93d8ff,.112*sin(a),.528+.113*cos(a),-.043,.058,.232+(i%2)*.09,.04,4).rotation.z=-a
  }
  for(const y of [1.32,1.376,1.432,2.52])tube(trim,y,.047,.021)
 }
 if(id===3){
  for(const s of [-1,1]){
   const twig=(x,y,u,v)=>{B.beam(body,0xf46355,[s*x,y,-.021],[s*u,v,-.021],.049);B.ball(body,trim,s*u,v,-.021,.037)};
   twig(.019,.45,.147,.578);twig(.147,.578,.133,.755);
   twig(.14,.622,.209,.676);twig(.209,.676,.202,.792);twig(.133,.702,.084,.775);
  }
  B.ball(body,ivory,0,.63,.043,.082,.097,.083)
 }
 if(id===4){
  const emblem=B.group(body,0,.674,0);
  B.ring(emblem,gold,0,0,0,.174,.098);
  for(let n=0;n<6;n++){
   const a=n*PI/3;
   B.cyl(emblem,n%2?gold:0xffe281,.165*sin(a),.165*cos(a),0,.049,.174,.01,4).rotation.z=-a
  }
  for(const s of [-1,1]){
   B.star(emblem,0,0,.057*s,.18);
   B.ball(body,0x60ddff,0,.677,.106*s,.056,.076,.033,false)
  }
  for(const y of [1.26,1.31,1.36,2.54,2.6])tube(trim,y,.051,.022);
  B.star(body,.009,2.703,-.021,.094)
 }
 B.bake(body);B.bake(crank);
 crank.name='manivelle';patronsDuLac.set(r,root.clone());
 return {root,crank}
}

// Même bouchon sur l'eau et dans la vitrine. Le liseré clair signale la ligne de flottaison.
function FlotteurDuLac(B,parent,id){
 const g=B.group(parent),tint=[0xf34128,0x06a798,0x4561bd,0xff6353,0xffac20][id];
 const detail=[0xffd848,0x68ffdc,0x8feaef,0xffb492,0xffed86][id];
 const base=[0x482b39,0x215273,0x34336b,0x9d2954,0x4f348c][id];
 B.ball(g,tint,0,0,0,.117,.184,.117);
 B.cyl(g,0xfff8d2,0,.022,0,.119,.087,.974,10);
 B.cyl(g,base,0,-.077,0,.079,.153,1.393,10);
 B.cyl(g,0x222e43,0,.186,0,.018,.267,1,7);
 B.ball(g,detail,0,.343,0,.058,.072,.058,false);
 B.cyl(g,base,0,-.194,0,.019,.101,1,7);
 if(id){
  B.cyl(g,detail,0,-.057,0,.108,.022,1,10);
  B.cyl(g,tint,0,.226,0,.032,.06);
 }
 if(id===2)for(let i=0;i<5;i++){
  const a=i*1.257;
  B.cyl(g,detail,.066*Math.cos(a),.156,.066*Math.sin(a),.037,.124,.024,4)
 }
 if(id===3)for(const d of [-1,1]){
  B.beam(g,tint,[d*.039,.098,0],[d*.091,.194,0],.024);
  B.ball(g,0xffebce,d*.091,.194,0,.034)
 }
 if(id===4){
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4;
   B.cyl(g,0xffc337,.084*Math.cos(a),.145,.084*Math.sin(a),.042,.125,.02,4)
  }
  B.star(g,0,.343,.023,.12);B.star(g,0,.343,-.023,.12)
 }
 B.bake(g);
 return g
}
