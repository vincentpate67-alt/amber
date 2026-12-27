'use strict';
function AmberPhone(T,scene,camera,avatar,music,config,handlers){
 const {min,max,sin,cos,PI,round,floor,abs}=Math,clamp=SnowMotion.clamp;
 const $=id=>document.getElementById(id);
 const hud=$('handset'),screen=$('lcd'),ctx=screen.getContext('2d');
 function accessible(open){
   $('phoneTop').setAttribute('aria-expanded',String(open));
   $('phoneBack').tabIndex=open?0:-1;
   $('phoneBack').setAttribute('aria-hidden',String(!open));screen.setAttribute('aria-hidden',String(!open));
 }
 accessible(false);
 const W=320,H=528,S=2;screen.width=W*S;screen.height=H*S;
 ctx.scale(S,S);ctx.imageSmoothingEnabled=false;
 const wall=new Image();wall.src=window.AMBER_WALL;
 let active=false,app='home',cursor=0,offset=0,manual=0,openedAt=0,artFrame=-1,lastPaint=0,lastRemaining=-1,
     dirty=true,lastCoins=-1,hover=-1,drag=null,items=[],backBox=null,phoneMix=0,phoneTravel=0,clickPulse=0,fpMode=false;
 const skin={ink:'#432342',paper:'#fff4e8',plum:'#38213e',rose:'#ed477c',gold:'#ffd36a',light:'#ffdeea',soft:'#fad1e3',teal:'#27ceb1'};
 const {ink,paper,plum,rose,gold,light,soft,teal}=skin;
 wall.onload=()=>dirty=true;
 if(document.fonts)document.fonts.ready.then(()=>dirty=true);
 const gfx=new T.CanvasTexture(screen);
 gfx.colorSpace=T.SRGBColorSpace;gfx.minFilter=T.LinearFilter;gfx.magFilter=T.LinearFilter;gfx.generateMipmaps=false;
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))};
 function tile(x,y,w,h,c,r=5){
    rect(x+r,y,w-2*r,h,c);rect(x,y+r,w,h-2*r,c);
    if(r>3)rect(x+2,y+2,w-4,h-4,c);
 }
 function text(s,x,y,size,c=ink,align='left',limit=320){
   ctx.font=size+'px Jersey, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=c;
   ctx.fillText(String(s),round(x),round(y),limit);
 }
 function clipText(s,n){return s.length>n?s.slice(0,n-1)+'…':s}
 function pixel(rows,x,y,s,palette){
    for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].length;j++){
      const c=palette[rows[i][j]];if(c)rect(x+j*s,y+i*s,s,s,c);
    }
 }
 const icons={
  camera:['....11111.....','..11155511.11.','.114444441111.','11444444444411','14444111144441','14441666414161','14416441161441','15516111161551','15516111161551','14441666614441','14444111144441','14444444444441','.111111111111.','..............'],
  gear:['.....1111.....','..11.1441.11..','.144114411441.','.144444444441.','..1441111441..','11141....14111','14441....14441','14441....14441','11141....14111','..1441111441..','.144444444441.','.144114411441.','..11.1441.11..','.....1111.....'],
  pad:['..............','.....1111.....','....144441....','..1112222111..','.144444444441.','.144144444641.','14411144454441','14441444444441','14444411444441','14441111114441','1441......1441','.11........11.','..............','..............'],
  monkey:['....111111....','...12222221...','..1222222221..','..1223333221..','.112333333211.','12233133133221','12333133133321','12333333333321','.112331133211.','..1233333321..','..1231331321..','...12311321...','....122221....','.....1111.....'],
  door:['....111111111.','....144444441.','....144111141.','....1441..141.','....1441..141.','..1.1441..141.','.16.1441..151.','16666661..151.','.16.1441..151.','..1.1441..151.','....1441..151.','....144111151.','....155555551.','....111111111.'],
  heart:['.11.11.','1111111','1111111','.11111.','..111..','...1...'],
  play:['1......','111....','11111..','1111111','11111..','111....','1......'],
  previous:['11.....1','11...111','11.11111','11111111','11.11111','11...111','11.....1'],
  next:['1.....11','111...11','11111.11','11111111','11111.11','111...11','1.....11'],
  stop:['11..11','11..11','11..11','11..11','11..11','11..11','11..11'],
  back:['...11','..11.','.11..','11...','.11..','..11.','...11'],
  note:['..1111','..1..1','..1..1','..1.11','.11.11','.11...'],
  shuffle:['11.....1..','..1...111.','...1..1111','....11....','....11....','...1..1111','..1...111.','11.....1..'],
  repeat:['......1...','.1111111..','11....1.11','11......11','11......11','11.1....11','..1111111.','...1......'],
  ledger:['.....4444....','..1111144141.','.14444411441.','.14444444441.','.14444441641.','.14444441641.','.14441441641.','.14415141641.','.14115141641.','.14115141641.','.14444444441.','..111111111..'],
  folder:['1111......','111111111.','1.......1.','1111111111','1........1','1........1','1........1','1111111111']
 };
 const palette={1:'#44213c',2:'#914633',3:'#ffcb88',4:'#fff6df',5:'#ffbd51',6:'#f05469'};
 function glyph(icon,cx,cy,scale,c){
   const rows=icons[icon];pixel(rows,cx-rows[0].length*scale/2,cy-rows.length*scale/2,scale,c?{1:c}:palette);
 }
 let apps=[];
 const collection=AmberCollection({ctx,tile,rect,text,button,pixel,cash:handlers.cash,toys:handlers.toys,sfx:handlers.sfx});
 const jardin=AmberPoche({ctx,rect,tile,text,pixel,glyph,button,plantation:handlers.plantation});
 const office=AmberAffairesPoche({ctx,tile,rect,text,pixel,glyph,button,A:handlers.accounts,S:handlers.screens,toys:handlers.toys,sfx:handlers.sfx});
 const notebook=AmberCarnet({ctx,tile,rect,text,pixel,glyph,button,sfx:handlers.sfx,daily:handlers.daily});
 let medalVersion=-1;
 const awards=AmberPalmares({ctx,rect,tile,text,glyph,button,medals:handlers.medals,focus(i){cursor=i;hover=-1;dirty=true}});
 const aqua=AmberAquapedia({ctx,tile,rect,text,glyph,pixel,button,cash:handlers.cash,toys:handlers.toys,focus(i){cursor=i;hover=-1;dirty=true}});
 const tirelire=AmberBanquePoche({T,ctx,rect,tile,text,glyph,pixel,button,header,toys:handlers.toys,config,bank:handlers.bank,
    balance:handlers.coins,sfx:handlers.sfx,focus(i){cursor=i;hover=-1;dirty=true}});
 const builtin=[['gear','Réglages','#70c5ff','settings'],['pad','Commandes','#b49aff','controls'],['monkey','Aboubatify','#44e0a1','music'],['ledger','Stat','#ffe179','stat'],['camera','Album','#52dcdb','album'],['cup','Succès','#96bafa','awards'],['pig','Banque','#90e0d6','banque'],['door','Partir','#ff9e7a','leave']];
 const options=[
  ['volume','Général',0,100,5],['foley','Bruitages',0,100,5],['ambience','Ambiance',0,100,5],['voice','Voix des persos',0,100,5],
  ['score','Bande-son',0,100,5],['music','Aboubatify',0,100,5],['sens','Sensibilité',1,20,1],['fov','Champ de vision',55,95,1],
  ['quality','Rendu'],['effects','Effets de caméra'],['achievementAlerts','Alertes de succès'],['fps','Afficher les FPS'],['mute','Son coupé'],['bankAds','Publicités']
 ];
 const manuals=[
  [['ZQSD / WASD','Se déplacer'],['X ou Alt','Marcher'],['Souris','Tourner la caméra'],['V / Molette','Vue / zoom'],['Espace','Saut / double saut'],['Maj','Dash au sol ou en vol'],['C ou Ctrl','Se baisser / glisser'],['Ctrl en vol','Charge au sol'],['Clic / E','Poing ou pied en vol'],['Maintenir','Charger puis relâcher']],
  [['C + saut','Saut chargé à l’arrêt'],['Course + C + saut','Saut en longueur'],['Demi-tour + saut','Salto arrière'],['Saut à la réception','Triple saut en course'],['Mur + saut','Glisser / rebondir'],['Tab','Libérer la souris'],['Charge + saut','Rebond au sol'],['Haut / Échap','Téléphone'],['Entrée / Espace','Valider la sélection'],['Échap','Retour puis ranger']],
  [['E près de Porto','Discuter'],['Clic / Espace','Afficher la phrase'],['1 à 5','Choisir une réponse'],['Flèches','Changer de choix'],['Entrée / Espace','Valider le choix'],['Échap','Quitter le dialogue'],['Clic en jeu','Poing ou pied'],['Clic maintenu','Coup puissant'],['F / Maj + F','Favori / filtrer en cabine'],['H','Masquer / revoir le HUD']],
  [['E près du joueur','Discuter / rendre'],['E près du ballon','Prendre le ballon'],['Tab','Déposer le ballon'],['Clic droit','Afficher la visée'],['Clic gauche','Charger le tir'],['Relâcher','Tirer'],['Saut + clic','Dunk sous le panier'],['Marcher','Dribbler au pied'],['Maj + C / Ctrl','Tacler le gardien'],['Sortir du terrain','Fin de la partie']],
  [['E devant un banc','S’asseoir / se lever'],['Clic assis','Boire le chocolat'],['Frapper un cadeau','Appeler le train'],['B maintenu','Faire une boule'],['Relâcher B','Lancer la boule'],['4 bonshommes','Une surprise !'],['P / Clic','Cadrer / déclencher'],['← → / ↑','Cadre / poser'],['↓ / V','Retardateur / vue'],['Échap','Retour à l’album']],
  [['À droite du sapin','Chez Antoine'],['E à la baie vitrée','Ouvrir / fermer'],['E près d’Antoine','Graines et appli'],['E près de l’arrosoir','Le prendre'],['Clic gauche','Arroser en 3 s'],['Par arrosage','5 secondes gagnées'],['Tab','Rendre l’arrosoir'],['E à 100 %','Récolter'],['Appli Jardin','Choisir un carré'],['Entrée / Espace','Heure de récolte']],
  [['Levier rouge','Tirer vers le bas'],['E à une table','Appeler Charles'],['E près de Charles','Appli Inventaire'],['Épingler un lot','Vitrine du casino'],['Clic sur le tapis','Poser un jeton'],['Clic droit','Retirer un jeton'],['Flèches / Tab','Choisir'],['Entrée / Espace','Valider'],['Échap','Quitter une table'],['Au bar','Chocolat offert']],
   [['Entre les terrains','Refuge d’Arthur'],['E près d’Arthur','Acheter une clé'],['Passer la porte','Engager une clé'],['Clic droit tenu','Suivre le gardien'],['Maj au bon moment','Esquive parfaite'],['Clic maintenu','Frappe chargée'],['Ctrl en vol','Écraser la cible'],['Frapper une grenade','Désamorcer'],['Échap','Pause du duel'],['Butin au sol',()=>handlers.cash.data.installed?'E vendre / F garder':'E vendre']],
   [['Côté boutique','Villa d’Alexandre'],['Premier PC','Gratuit'],['E devant un PC','Ouvrir le bureau'],['Déposer un objet','Via Inventaire'],['PC de la villa','Encaisser sur place'],['Réserve pleine','Après 24 h'],['Appli Bureau','Voir les réserves'],['Côté jardin','Bourse de Dorothée'],['Un PC par société','Acheter / vendre'],['Appli Bourse','Seuils et actualités']],
   [['Côté basket','Lac de Fabien'],['E au tonneau','Prendre / ranger'],['Clic droit','Viser les remous'],['Clic gauche','Charger et relâcher'],['Tab','Jeter la canne'],['Clic / E / Espace','Viser le centre doré'],['Échap','Annuler le lancer'],['E après la prise','Vendre'],['F si Inventaire','Garder'],['Chez Fabien','Cannes et Aquapedia']]
 ];
 const niceTime=t=>Math.floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');
 function button(x,y,w,h,fn,adjust=null,slide=null){
   items.push({x,y,w,h,fn,adjust,slide});
   return (hover<0?cursor:hover)===items.length-1;
 }
 function status(){
   const d=new Date();const clock=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
   const day=d.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'});
   lastCoins=handlers.coins();const coins=lastCoins.toLocaleString('fr-FR');
   rect(0,0,W,33,plum);text(clock,9,17,22,paper,'left',50);text(day,123,17,18,light,'center',113);
   if(music.playing)glyph('note',193,16,1,teal);
   pixel(['..1111..','.122221.','12233221','12344321','12344321','12233221','.122221.','..1111..'],205,9,2,{1:'#f69c35',2:'#ffd461',3:'#c76930',4:'#fff5cc'});
   text(coins,226,17,20,gold,'left',59);
   rect(290,11,20,11,paper);rect(310,14,2,5,paper);rect(292,13,16,7,plum);
   for(let j=0;j<3;j++)rect(293+j*5,14,4,5,teal);
 }
 function header(title,bg=paper,fg=ink){
   rect(0,33,W,47,bg);glyph('back',23,56,3,fg);text(title,160,57,29,fg,'center',226);
   rect(0,78,W,2,bg===paper?'#efacc1':'#624365');
   backBox={x:0,y:33,w:54,h:47,fn:back};
 }
 // Le guide ne prend une place sur le bureau que pendant la première visite.
 const lantern=['......11......','.....1221.....','.....1321.....','11..133221..11','14112333221141','14413233221441','.142313312241.','..1231331321..','..1422332241..','.144122221441.','.11.411114.11.','.....1..1.....'];
 const enamel={1:'#2c254b',2:'#ffb13c',3:'#fff692',4:'#ccffff'};
 const ball=['...11111...','..1223221..','.113333311.','12223132221','12211111221','13211111231','13321112331','12233333221','.123313321.','..1111111..','...11111...'];
 const basket=['...11111...','..1213211..','.122132211.','12212332211','12212231121','11111111111','12212221321','12213221221','.122122121.','..1321121..','...11111...'];
 const tent=['.....11......','....1231.....','...122231....','...142231....','..14122331...','.1441122331..','.14151123331.','141551123331.','1111111111111'];
 function villageGuide(){
   const hints={
    boutique:['boutique','À gauche · Tenues et cabine'],
    jardin:['jardin','À droite · Graines et récoltes'],
    bourse:['bourse','Côté jardin · Actions du village'],
    casino:['casino','Près du magasin · Inventaire'],
    villa:['villa','Côté boutique · PC à revenus'],
    camp:['grotte','Entre les terrains · Clés des boss'],
    cesar:['feu','Derrière le départ · Quêtes']
   };
   const rows=handlers.journey.remaining();
   tile(9,94,302,47,ink,8);tile(9,90,302,47,'#245573',8);
   pixel(lantern,22,101,2,enamel);
   text('Reste à découvrir',60,114,25,'#fff4c2');
   text(rows.length,283,114,25,'#ffde70','center');
   rows.forEach(([id,label],i)=>{
     const [icon,hint]=hints[id],y=145+i*46;
     tile(9,y+3,302,42,'#ba876a',6);tile(9,y,302,42,'#fff7dd',6);
     CesarPixels.draw(pixel,icon,33,y+21,2);
     text(label,58,y+13,21,ink,'left',242);
     text(hint,58,y+31,18,'#555271','left',242)
   });
   const on=button(14,474,292,41,close);
   tile(14,478,292,41,ink,7);tile(16,474,288,40,on?'#ffc455':'#96e9d3',6);
   text('Ranger le téléphone',160,495,23,ink,'center')
 }
 function firstCoins(){
   header('Guide','#203154','#f9eaab');
   rect(0,80,320,448,'#f1dfbd');
   for(let y=86;y<528;y+=10)for(let x=y%20;x<320;x+=20)rect(x,y,2,2,'#ddc798');
   if(handlers.journey.touring){villageGuide();return}
   tile(9,92,302,351,'#bd8e7c',9);tile(9,88,302,351,'#fff7dd',9);
   pixel(lantern,22,101,3,enamel);
   const target=handlers.journey.threshold,coins=min(handlers.coins(),target);
   text('Mes premières pièces',75,108,24,ink,'left',222);
   text(coins===target?'Retrouve la fée dehors':coins+' / '+target+' pièces en poche',75,131,20,'#236351');
   tile(24,147,272,10,ink,3);
   if(coins>0)rect(27,149,round(266*coins/target),6,'#ffb634');
   for(let j=1;j<5;j++)rect(26+266*j/5,149,2,6,'#674443');
   text('Derrière le sapin',24,179,24,'#53477d');
   pixel(ball,28,199,3,{1:'#212d43',2:'#fcfff0',3:'#a9dccf'});
   pixel(basket,165,199,3,{1:'#622f36',2:'#ff9036',3:'#ffb862'});
   text('À gauche',69,207,19,'#287154');
   text('Football',69,226,22);
   text('À droite',206,207,19,'#a13e25');
   text('Basket',206,226,22);
   const touch=document.body.classList.contains('touch');
   text('E au banc. Au foot, Tab pour poser.',24,252,19,ink,'left',272);
   text(touch?'Maintiens Coup, puis relâche.':'Clic droit pour viser, maintiens le gauche.',24,271,19,ink,'left',272);
   rect(24,285,270,2,'#edd3ae');
   text('Pêche · derrière le basket',24,302,23,'#146891');
   text('E au tonneau. Lance vers les remous.',24,322,19,ink,'left',272);
   text(touch?'Touche la jauge sur l’or.':'Quand ça mord, vise l’or avec Espace.',24,340,19,ink,'left',272);
   rect(25,353,270,2,'#edd3ae');
   pixel(tent,23,361,3,{1:'#41233c',2:'#ce5942',3:'#ed7c44',4:'#ffc656',5:'#622347'});
   text('Derrière le départ',74,367,24,'#53477d');
   text('Appuie sur E devant la tente.',74,392,20,ink,'left',226);
   text('César te confiera des quêtes.',74,414,20,ink,'left',226);
   if(config.bankAds){
   tile(14,442,292,33,'#f8bccd',6);
   text('Banque · 1 pub facultative = 20 pièces',160,459,19,'#7c254b','center',278);
   const on=button(14,477,292,44,close);
   tile(14,480,292,39,ink,6);tile(17,477,286,38,on?'#ffc455':'#96e9d3',5);
   text('Ranger le téléphone',160,496,24,ink,'center');return
  }
  const on=button(14,454,292,58,close);
   tile(14,458,292,56,ink,8);tile(17,454,286,53,on?'#ffc455':'#96e9d3',7);
   rect(25,457,270,3,'#fff9ce');
   text('Ranger le téléphone',160,482,26,ink,'center')
 }
 function home(){
   apps=builtin.slice();
   if(handlers.plantation.data.installed)apps.splice(apps.length-1,0,['seed','Jardin','#b4ed77','garden']);
   if(handlers.cash.data.installed)apps.splice(apps.length-1,0,['bag','Inventaire','#a0e9ce','casino']);
   if(handlers.accounts.data.bureau)apps.splice(apps.length-1,0,['office','Bureau','#ffcf81','bureau']);
   if(handlers.accounts.data.bourse)apps.splice(apps.length-1,0,['market','Bourse','#95eddd','bourse']);
   if(handlers.daily.data.installed)apps.splice(apps.length-1,0,['notebook','Quêtes','#ffe38a','quests']);
   if(handlers.cash.data.lake.app)apps.splice(apps.length-1,0,['fish','Aquapedia','#74e5ef','aqua']);
   if(handlers.journey.guide)apps.splice(apps.length-1,0,['lantern','Guide','#74b1d4','lanterne']);
   rect(0,33,W,495,'#601e3d');
   const fond=album.wall||wall;
   if(fond!==wall||wall.complete&&wall.naturalWidth)ctx.drawImage(fond,0,33,W,495);
   for(let i=0;i<apps.length;i++){
     const [icon,label,col,dest]=apps[i],x=54+106*(i%3),row=floor(i/3)*96;
     const on=button(x-46,39+row,92,94,()=>visit(dest)),y=78+row-(on?3:0);
     if(on)tile(x-32,y-32,64,65,gold,9);
     tile(x-30,y-30,60,61,ink,8);tile(x-27,y-27,54,55,'#86304c',7);
     tile(x-27,y-27,54,51,col,7);rect(x-18,y-25,35,3,'#ffffffa6');
     if(dest==='banque')tirelire.icon(x,y);
    else if(dest==='aqua')aqua.icon(x,y);
     else if(dest==='awards')awards.icon(x,y);
     else if(dest==='lanterne')pixel(lantern,x-21,y-20,3,enamel);
     else if(dest==='quests')notebook.icon(x,y);else if(dest==='garden')jardin.icon(x,y,Date.now());else if(dest==='casino')collection.icon(x,y);else if(dest==='bureau'||dest==='bourse')office.icon(x,y,dest==='bourse');else glyph(icon,x,y-1,3);
     // A thin pixel outline on each label replaces the dark app panel.
     const size=i===2?18:19;
     for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2],[-1,2],[1,2]])text(label,x+a,119+row+b,size,'#2d1734','center',70);
     text(label,x,119+row,size,on?'#fff08e':paper,'center',70);
   }
 }
 function changeSetting(i,value){
   const [key]=options[i];config[key]=value;
   if(key==='volume')config.mute=false;
   handlers.change(key);dirty=true;
 }
 function settings(){
   rect(0,0,W,H,'#fff3ee');header('Réglages');
   for(let i=0;i<options.length;i++){
     let [key,label,lo,hi,by]=options[i],y=80+i*31.7,v=config[key];
     const adjust=dir=>{
       if(by)changeSetting(i,clamp(config[key]+dir*by,lo,hi));
       else if(key==='quality'){
         const order=['auto','0','1','2'];changeSetting(i,order[(order.indexOf(config[key])+dir+4)%4]);
       }else changeSetting(i,!config[key]);
     };
     const slide=by?(px)=>changeSetting(i,round(lo+clamp((px-151)/107,0,1)*(hi-lo))):null;
     const on=button(6,y,308,31.7,()=>adjust(1),adjust,slide);
     if(on)tile(5,y+1,310,31,'#ffcee0',5);
     text(label,15,y+20,21,ink,'left',by?129:177);
     if(by){
       let u=(v-lo)/(hi-lo);
       tile(150,y+17,111,6,'#d7adbf',2);if(u>0)rect(150,y+17,u*110,6,rose);
       tile(146+u*107,y+12,13,16,ink,3);rect(149+u*107,y+14,7,11,rose);
       text(key==='fov'?v+'°':key==='sens'?(v/8).toFixed(1):v,304,y+20,19,ink,'right',37);
     }else if(key==='quality'){
       text(({auto:'Auto',0:'Rétro',1:'Équilibré',2:'Fin'})[v],274,y+20,22,'#ac2962','right');
       text('›',297,y+19,27,rose,'center');
     }else{
       tile(252,y+8,49,23,v?'#1e997c':'#b99cb0',7);
       tile(v?279:256,y+11,18,17,paper,5);
     }
   }
 }
 function commands(){
   rect(0,0,W,H,paper);header('Commandes');
   manuals[manual].forEach(([key,value],i)=>{
    const y=86+i*38;
    if(i%2===0)rect(0,y,320,36,'#ffe0e4');
    text(key,12,y+18,20,'#a52757','left',125);text(typeof value==='function'?value():value,308,y+18,20,ink,'right',165);
   });
   const change=()=>{manual=(manual+1)%manuals.length;dirty=true};
   button(12,469,296,49,change,change);
   tile(14,472,292,41,plum,7);text(['Techniques','Dialogues','Sports','Balade','Jardin','Casino','Grotte','Affaires','Pêche','Bases'][manual]+'     '+((manual+1)%manuals.length+1)+' / '+manuals.length,160,493,23,paper,'center');
 }
 function ledger(t){
   const [title,hero,big,rows]=handlers.stat.sheet(manual);
   const accent=['#54dbc6','#fa94a6','#a2d961','#ffb367','#93e7a2','#ffb686','#9fcaff','#f8c56d','#6ee3bf','#ffce64','#80dcf5'][manual],navy='#202541',sheet='#fff6d8';
   rect(0,33,W,495,navy);
   glyph('back',23,56,3,accent);backBox={x:0,y:33,w:54,h:47,fn:back};
   text('Stat',52,56,30,sheet);text(title,303,57,22,accent,'right',184);
   rect(10,82,300,355,sheet);rect(10,82,300,78,accent);
   for(let j=0;j<30;j++){
     rect(10+j*10,435,5,5,sheet);
     rect(12+j*10,170,6,2,'#b3a5a4');
   }
   if(manual===10){aqua.icon(256,120)}else if(manual===9){notebook.portrait(238,90,3)}else if(manual===7||manual===8){
     const isMarket=manual===8;
     rect(220,95,78,49,navy);rect(224,99,70,40,sheet);
     rect(249,144,20,6,navy);rect(241,149,36,4,navy);
     if(isMarket){
       const rows=handlers.accounts.market.chart(1,handlers.accounts.tick(),60*handlers.accounts.market.minute,12);
       const lo=min(...rows.map(v=>v.low)),hi=max(...rows.map(v=>v.high)),Y=v=>Math.round(135-32*(v-lo)/max(1,hi-lo));
       rows.forEach((v,j)=>{
        const col=v.close>=v.open?'#1a9c7d':'#df476d',x=230+j*5;
        rect(x+1,Y(v.high),1,Y(v.low)-Y(v.high)+1,col);
        rect(x,Y(max(v.open,v.close)),3,Math.abs(Y(v.close)-Y(v.open))+1,col)
       })
     }else{
       for(let j=0;j<3;j++){
        const q=handlers.accounts.reserve(j);
        rect(230,105+10*j,58,7,'#c7bfad');rect(230,105+10*j,Math.round(58*q.used/handlers.accounts.cap),7,'#53b470');
        rect(230,105+10*j,6,7,q.speed?'#0c846c':navy)
       }
     }
   }else{
     for(let j=0;j<3;j++){
       const x=231+j*23,y=112+(j===1?-15:0)+Math.round(Math.sin(t*.004+j)*2);
       for(let q=0;q<4;q++){
         rect(x-4-q*3,y+q*7,8+q*6,7,navy);
         rect(x-4-q*3,y+q*7,7+q*5,3,sheet)
       }
       rect(x-2,y+28,5,8,navy)
     }
     rect(212,148,98,12,sheet);rect(224,144,61,6,sheet)
   }
   text(hero,24,101,20,navy);text(big,23,134,35,navy,'left',185);
   for(let i=0;i<rows.length;i++){
     const y=194+36*i;
     rect(21,y+16,278,2,'#e6d9bf');
     rect(22,y-4,7,7,accent);text(rows[i][0],36,y,20,navy,'left',159);
     text(rows[i][1],297,y,21,navy,'right',103);
   }
   ['Voyage','Tenues','Foot','Basket','Jardin','Casino','Grotte','Villa','Bourse','Quêtes','Pêche'].forEach((name,i)=>{
     const w=i<5?62:52,x=i<5?6+i*w:5+(i-5)*w,y=i<5?447:486;
     const on=button(x,y,w,38,()=>{manual=cursor=i}),hot=manual===i;
     tile(x,y,w-3,34,hot?accent:on?'#555373':'#363955',4);
     text(name,x+(w-3)/2,y+17,19,hot?navy:sheet,'center',w-8);
   });
 }
 function leave(){
   rect(0,0,W,H,'#fff1eb');header('Partir');
   glyph('door',160,172,8);
   text('Quitter la place ?',160,263,29,ink,'center');
   text('Retour au menu principal',160,300,21,'#884265','center');
   ['Rester','Partir'].forEach((label,i)=>{
     let y=344+i*69,sel=button(29,y,262,56,()=>i?handlers.home():back());
     tile(29,y,262,55,sel?ink:'#f6c6d6',9);
     text(label,160,y+29,26,sel?paper:ink,'center');
   });
 }
 const album=handlers.album;
 const carnet=AmberGalerie({ctx,rect,tile,text,pixel,glyph,button,album,handlers});
 let albumPage=0,deleteId=null,albumVersion=-1,firstPhoto=null,mainButtons=0;
 function browse(delta){
   const count=album.photos.length;
   if(count<2)return;
   albumPage=(albumPage+count+delta)%count;deleteId=null;dirty=true;
   carnet.move(delta);
 }
 function cancelDelete(){deleteId=null;hover=-1;cursor=0;dirty=true}
 function galerie(t){
   backBox={x:0,y:33,w:54,h:45,fn:back};
   const photos=album.photos;
   // Une photo peut finir d’être enregistrée après la fermeture du viseur.
   const newest=photos[0]?.id||null;
   if(firstPhoto!==newest){
     if(newest&&(!firstPhoto||newest>firstPhoto)){albumPage=0;cancelDelete()}
     firstPhoto=newest;
   }
   albumPage=clamp(albumPage,0,max(0,photos.length-1));
   const entry=photos[albumPage];
   if(deleteId&&deleteId!==entry?.id)cancelDelete();
   mainButtons=0;
   carnet.draw(t,albumPage,!!deleteId,{
     browse,cancel:cancelDelete,
     remove(){deleteId=entry.id;hover=-1;cursor=0},
     erase(){if(deleteId===entry?.id){cancelDelete();album.erase(entry)}},
     thumb(x,j){
       // Les miniatures sont cliquables. Au clavier les flèches les parcourent directement.
       if(!mainButtons)mainButtons=items.length;
       return button(x-2,342,45,43,()=>{
         if(j===albumPage)album.view(entry,browse);else browse(j-albumPage);
         cursor=1;
       });
     }
   });
   if(!mainButtons)mainButtons=items.length;
 }
 function visit(page){
  if(app==='banque'&&!tirelire.cancel())return;
  if(page==='banque')tirelire.reset();
   app=page;cursor=0;hover=-1;offset=0;drag=null;manual=0;
   if(page==='quests')notebook.reset();
   if(page==='awards')awards.reset();
   if(page==='aqua')aqua.reset();
   if(page==='garden')cursor=jardin.selected();
   if(page==='casino')collection.reset();
   if(page==='bureau'||page==='bourse')office.reset();
   if(page==='album')cancelDelete();
   if(page==='music'){offset=clamp(music.index-1,0,max(0,music.tracks.length-3));cursor=1}
   openedAt=performance.now();dirty=true;clickPulse=1;
 }
 function show(page='home'){active=true;$('phoneTop').setAttribute('aria-label','Ranger le téléphone');accessible(true);document.body.classList.add('phone-open');visit(page);paint(performance.now());handlers.sfx('tap')}
 function close(){if(!active||app==='banque'&&!tirelire.cancel())return;album.hide();active=false;drag=null;hover=-1;$('phoneTop').setAttribute('aria-label','Sortir le téléphone');accessible(false);document.body.classList.remove('phone-open');handlers.closed();handlers.sfx('back')}
 function back(){
   if(app==='lanterne'&&handlers.journey.active)return close();
   if(app==='banque'&&tirelire.back()){handlers.sfx('back');return}
  if(app==='awards'&&awards.back()){handlers.sfx('back');return}
   if(app==='quests'&&notebook.back()){hover=-1;cursor=0;dirty=true;handlers.sfx('back');return}
   if((app==='bourse'||app==='bureau')&&office.back()){hover=-1;dirty=true;handlers.sfx('back');return}
   if(app==='album'&&deleteId){cancelDelete();return}
   if(app==='home'){close();return}
   const old=app;visit('home');cursor=max(0,apps.findIndex(a=>a[3]===old));handlers.sfx('back');
 }

 function player(t){
   const count=music.tracks.length,playing=music.playing;
   rect(0,0,W,H,'#211934');header('Aboubatify','#322440',paper);
   const accent='#7feab9',selected='#684465';
   // Controls keep their keyboard positions when the playlist scrolls.
   const prev=button(65,305,58,50,()=>music.prev());
   const play=button(130,300,60,61,()=>music.toggle());
   const next=button(196,305,58,50,()=>music.next());
   const scrub=px=>music.seek((px-25)/270);
   const progress=button(12,251,296,44,()=>music.seek(0),d=>music.seek((music.time+5*d)/max(1,music.duration)),scrub);
   const rand=button(9,303,49,53,()=>music.toggleShuffle());
   const loop=button(262,303,49,53,()=>music.toggleRepeat());
   const folder=button(191,362,118,39,()=>music.choose());
   tile(94,90,132,132,'#120f22',10);tile(96,87,128,128,'#5e3a65',9);
   if(music.art){
    ctx.drawImage(music.art,98,89,124,124);
   }else{
    glyph('monkey',160,149,7);
   }
   if(playing){
     const levels=music.sample();
     for(let j=0;j<5;j++)for(const side of [-1,1]){
       const v=levels[j*2+(side===1?1:0)],cells=Math.round(10*v);
       const x=157+side*(81+j*11);
       rect(x,149,7,3,v>.02?accent:'#47344f');
       for(let c=1;c<=cells;c++){
         const color=c>8?gold:c>6?'#ff88ac':j%2?'#ee89b0':accent;
         rect(x,149-c*5,7,4,color);rect(x,149+c*5,7,4,color);
       }
     }
   }
   text(clipText(music.current?.title||(count?'Lecture aléatoire':'Ta bibliothèque'),32),160,238,25,paper,'center',287);
   const u=music.duration?music.time/music.duration:0;
   tile(25,263,270,6,progress?'#f8cde1':'#735676',2);
   if(u)rect(25,263,u*270,6,accent);
   tile(18+u*270,259,14,14,progress?gold:accent,4);
   text(niceTime(music.time),24,288,18,paper);text('−'+niceTime(music.remaining),296,288,18,paper,'right');
   if(prev)tile(65,310,55,43,selected,8);
   if(next)tile(199,310,55,43,selected,8);
   if(rand)tile(10,310,47,43,selected,8);
   if(loop)tile(263,310,47,43,selected,8);
   glyph('previous',92,331,3,paper);glyph('next',227,331,3,paper);
   tile(130,304,60,56,play?gold:accent,14);
   glyph(playing||music.pending?'stop':'play',161,331,4,plum);
   glyph('shuffle',34,330,2,music.shuffle?accent:'#aa91b7');glyph('repeat',287,330,2,music.repeat?accent:'#aa91b7');
   if(music.shuffle)rect(31,344,6,3,accent);
   if(music.repeat)rect(284,344,6,3,accent);
   text(count+' titre'+(count===1?'':'s'),15,382,22,light);
   tile(195,367,110,30,folder?selected:'#3c2b50',6);glyph('folder',212,382,2,folder?gold:light);
   text('Dossier',271,382,19,folder?gold:paper,'center',69);
   offset=clamp(offset,0,max(0,count-3));
   if(!count){text('Choisis ton dossier de musique',160,448,21,light,'center',282);text('avec les pochettes.',160,473,21,light,'center');return}
   for(let j=0;j<min(3,count);j++){
     const idx=j+offset,row=music.tracks[idx],y=402+39*j,on=button(10,y,297,38,()=>idx===music.index?music.toggle():music.select(idx));
     if(on||idx===music.index)tile(10,y,291,36,on?selected:'#433358',4);
     const color=idx===music.index?accent:paper;
     if(idx===music.index&&playing)glyph('note',30,y+18,2,accent);
     else text(String(idx+1).padStart(2,'0'),20,y+19,17,'#dea7c6');
     text(clipText(row.title,29),52,y+19,21,color,'left',214);
     glyph(idx===music.index&&playing?'stop':'play',282,y+18,1.5,color);
   }
   if(count>3){
     rect(306,405,4,110,'#624869');const h=max(15,110*3/count);
     rect(306,405+(110-h)*offset/(count-3),4,h,accent);
   }
 }
 function paint(t){
   items=[];backBox=null;
   ctx.save();rect(0,0,W,H,plum);
   const v=clamp((t-openedAt)/125,0,1);
   if(v<1){const sc=1-.065*(1-v)**3;ctx.translate(W/2,H/2);ctx.scale(sc,sc);ctx.translate(-W/2,-H/2)}
   albumVersion=album.version;medalVersion=handlers.medals.version;
   if(app==='banque'){tirelire.draw(t);if(cursor>=items.length)cursor=0}
  if(app==='awards'){
     backBox={x:0,y:33,w:54,h:47,fn:back};
     awards.draw(t);
     if(cursor>=items.length)cursor=0
   }
   if(app==='aqua'){backBox={x:0,y:33,w:54,h:47,fn:back};aqua.draw(t)}
   if(app==='home')home();
   if(app==='lanterne')firstCoins();
   if(app==='casino'){
     backBox={x:0,y:33,w:54,h:47,fn:back};
     collection.draw(t,cursor,i=>{cursor=i;hover=-1});
   }
   if(app==='quests'){
     backBox={x:0,y:33,w:54,h:47,fn:back};
     notebook.draw(t,i=>{cursor=i;hover=-1});
     if(cursor>=items.length)cursor=0
   }
   if(app==='garden'){
     backBox={x:0,y:33,w:54,h:47,fn:back};
     jardin.draw(t,cursor,i=>{cursor=i;hover=-1});
   }
   if(app==='bourse'||app==='bureau'){
     backBox={x:0,y:33,w:54,h:47,fn:back};
     office.draw(app,t,i=>{cursor=i;hover=-1});
     if(cursor>=items.length)cursor=0
   }
   if(app==='album')galerie(t);
   if(app==='settings')settings();
   if(app==='controls')commands();
   if(app==='music')player(t);
   if(app==='leave')leave();
    if(app==='stat')ledger(t);
   status();ctx.restore();gfx.needsUpdate=true;
   lastPaint=t;lastRemaining=music.remaining;dirty=false;artFrame=music.revision;
 }
 function chooseItem(item){
    if(!item)return;
    clickPulse=1;handlers.sfx('tap');item.fn();dirty=true;
 }
 function key(code){
   if(!active)return false;
   if(!['Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','NumpadEnter','Backspace'].includes(code))return false;
   if(dirty)paint(performance.now());
   if(code==='Escape'||code==='Backspace'){back();return true}
   if(hover>=0){if(app!=='garden'||hover<9)cursor=hover;hover=-1;dirty=true}
   if(code==='Space'||code==='Enter'||code==='NumpadEnter'){chooseItem(items[cursor]);return true}
   const d=(code==='ArrowUp'||code==='ArrowLeft')?-1:1,vertical=code==='ArrowUp'||code==='ArrowDown';
   if(app==='home'){
     if(!vertical)cursor=(cursor+d+apps.length)%apps.length;
     else{
       const row=(Math.floor(cursor/3)+d+Math.ceil(apps.length/3))%Math.ceil(apps.length/3);
       cursor=min(apps.length-1,row*3+cursor%3);
     }
   }
   else if(app==='aqua')aqua.move(d*(vertical?5:1));
   else if(app==='awards'&&!vertical)awards.adjust(d,cursor);
   else if(app==='garden')cursor=(cursor+9+d*(vertical?3:1))%9;
   else if(app==='stat')manual=cursor=(manual+d+11)%11;
   else if(app==='casino')cursor=items.length?(cursor+items.length+d)%items.length:0;
   else if(app==='controls')manual=(manual+d+manuals.length)%manuals.length;
   else if(app==='album'){
     if(cursor>=mainButtons)cursor=1;
     if(!vertical&&!deleteId)browse(d);
     else cursor=(cursor+d+mainButtons)%mainButtons;
   }
   else if(!vertical&&items[cursor]?.adjust)items[cursor].adjust(d);
   else if(app==='music'){
     const controls=[4,0,1,2,5],last=items.length-1;
     const j=controls.indexOf(cursor);
     if(j!==-1)cursor=vertical?(d<0?3:6):controls[(j+d+5)%5];
     else if(cursor===3)cursor=d>0?1:last;
     else if(cursor===6)cursor=d>0?(last>=7?7:3):1;
     else if(d>0&&cursor===last&&offset+3<music.tracks.length)offset++;
     else if(d<0&&cursor===7&&offset>0)offset--;
     else cursor=cursor===last&&d>0?3:cursor+d;
   }
   else cursor=(cursor+d+items.length)%items.length;
   hover=-1;handlers.sfx('ui');dirty=true;return true;
 }
 const within=(a,x,y)=>a&&x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h;
 function point(x,y,type){
   if(!active)return;
   if(dirty)paint(performance.now());
   if(type==='up'){drag=null;return}
   if(type==='move'&&drag){drag(x);dirty=true;return}
   const j=items.findIndex(o=>within(o,x,y));
   if(type==='move'){
     if(hover!==j){hover=j;dirty=true}
     return;
   }
   if(within(backBox,x,y)){back();return}
  if(app==='banque'&&tirelire.tap(x,y))return;
   if(y<33){close();return}
   if(j===-1)return;
   cursor=j;hover=-1;dirty=true;clickPulse=1;
   if(items[j].slide){
     if(app==='settings'&&(x<138||x>273))return;
     drag=items[j].slide;drag(x);handlers.sfx('ui')
   }
   else chooseItem(items[j]);
 }
 function scroll(delta){
   if(!active||!delta)return;
   if(app==='music'){offset=clamp(offset+Math.sign(delta),0,max(0,music.tracks.length-3));dirty=true}
   else if(app==='aqua')aqua.move(Math.sign(delta));
   else if(app==='awards'){awards.scroll(Math.sign(delta));dirty=true}
   else if(app==='album'&&!deleteId)key(delta>0?'ArrowRight':'ArrowLeft');
   else key(delta>0?'ArrowDown':'ArrowUp');
 }
 // A rounded, bevelled toy shell. The same interactive display is mapped onto
 // both the small phone in the avatar's hand and the first-person model.
 // A single native 128 × 224 cartridge-style faceplate for the HUD and 3D handset.
 const plate=$('caseArt'),bezel=plate.getContext('2d');
 function drawShell(){
   const outline='#361b39',shade='#8b254e',berry='#cf3765',coral='#f85987',
     pink='#ff8da8',pearl='#ffc5cd',ice='#fff6df',honey='#ffb137',sun='#ffe777';
   const f=(x,y,w,h,c)=>{bezel.fillStyle=c;bezel.fillRect(x,y,w,h)};
   function step(x,y,w,h,c,r=4){
     f(x+r,y,w-2*r,h,c);f(x,y+r,w,h-2*r,c);
     for(let k=1;k<r;k++){
       const inset=Math.max(1,Math.floor(r*(1-Math.sqrt(1-(1-k/r)**2))));
       f(x+inset,y+k,w-2*inset,1,c);f(x+inset,y+h-1-k,w-2*inset,1,c);
     }
   }
   function star(x,y){
     for(let [k,c] of [[2,shade],[1,honey],[0,ice]]){
       f(x-1-k,y-5-k,3+2*k,11+2*k,c);f(x-4-k,y-1-k,9+2*k,3+2*k,c);
       f(x-2-k,y-2-k,5+2*k,5+2*k,c);
     }f(x,y-2,1,5,sun);f(x-2,y,5,1,sun);
   }
   function ears(x){
      step(x,0,25,24,outline,9);step(x+2,2,21,19,coral,8);step(x+3,2,19,17,pink,6);
      step(x+6,5,13,13,shade,5);step(x+7,7,11,11,honey,4);f(x+9,7,7,3,sun);
      f(x+5,4,4,2,ice);f(x+8,3,6,1,ice);
   }
   ears(8);ears(95);
   // Edge buttons and the three stepped colour bands of the case.
   for(const [x,y,h] of [[0,49,22],[0,76,12],[121,62,23]]){
     step(x,y,7,h,outline,2);f(x+2,y+2,3,h-4,berry);f(x+2,y+2,2,h-7,pearl);
   }
   step(3,10,122,214,outline,11);
   step(5,12,118,210,shade,9);step(5,12,118,206,berry,9);
   step(5,12,118,202,coral,9);step(6,12,116,199,pink,8);
   step(8,13,112,195,pearl,6);step(8,15,112,194,pink,6);
   f(14,12,99,2,pearl);f(17,12,23,2,ice);f(42,12,4,2,ice);f(7,19,2,23,pearl);
   f(5,41,2,120,coral);f(6,50,1,32,pearl);f(120,27,2,157,coral);
   f(119,38,1,39,pearl);f(117,209,3,2,berry);
   // Pixel grille, status lamp, and a pair of amber sparkles.
   step(44,16,39,7,pearl,2);step(44,16,39,6,shade,2);f(46,17,35,3,outline);
   for(let i=0;i<8;i++)f(48+i*4,18,2,2,'#80324d');
   step(86,16,6,6,shade,2);f(87,17,4,3,'#6be7e3');f(87,17,2,1,ice);
   star(24,18);star(104,18);
   // The hole is transparent on the 3D face. The display lives under this rim.
   step(8,24,112,182,shade,5);step(9,25,110,180,outline,4);
   f(13,25,101,1,'#642643');bezel.clearRect(11,28,106,175);
   f(16,216,30,1,berry);f(82,216,29,1,berry);
   for(let i=0;i<4;i++){f(19+4*i,209,2,4,pearl);f(19+4*i,208,2,4,shade)}
   for(let i=0;i<4;i++){f(95+4*i,209,2,4,pearl);f(95+4*i,208,2,4,shade)}
   // Coin-like home button with a small pixel heart.
   step(53,204,22,17,outline,6);step(55,205,18,14,'#dc5533',5);
   step(55,205,18,12,honey,5);step(56,205,16,10,sun,4);
   f(59,206,9,1,ice);
   const heart=['01100110','11111111','11111111','01111110','00111100','00011000'];
   heart.forEach((row,j)=>{for(let k=0;k<8;k++)if(row[k]==='1')f(60+k,208+j,1,1,'#bb2554')});
   f(61,209,2,1,ice);f(62,211,4,1,coral);
 }
 drawShell();
 const faceMap=new T.CanvasTexture(plate);
 faceMap.colorSpace=T.SRGBColorSpace;faceMap.magFilter=faceMap.minFilter=T.NearestFilter;faceMap.generateMipmaps=false;
 const plateMat=new T.MeshBasicMaterial({map:faceMap,alphaTest:.5,toneMapped:false,fog:false});
 const geomBox=new T.BoxGeometry(),gem=new T.DodecahedronGeometry(1),disk=new T.CylinderGeometry(1,1,1,12);
 const materials=new Map();
 function part(parent,geo,color,x,y,z,sx,sy,sz){
   if(typeof color==='number'){
     if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color,flatShading:true,emissive:color,emissiveIntensity:.13}));
     color=materials.get(color);
   }
   const mesh=new T.Mesh(geo,color);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;
 }
 function slab(group,w,h,r,z,d,col){
   const x=w*.5-r,y=h*.5-r,shape=new T.Shape();
   shape.moveTo(-x,-h/2);shape.lineTo(x,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-y);
   shape.lineTo(w/2,y);shape.quadraticCurveTo(w/2,h/2,x,h/2);shape.lineTo(-x,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,y);
   shape.lineTo(-w/2,-y);shape.quadraticCurveTo(-w/2,-h/2,-x,-h/2);
   const geometry=new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:1,curveSegments:3,bevelThickness:4,bevelSize:4,steps:1});
   return part(group,geometry,col,0,0,z,1,1,1);
 }
 const top=new T.Group();camera.add(top);
 const casing=new T.Group();top.add(casing);
 const shellPink=0xff87ba,outline=0xa4356d,blush=0xffb7d2;
 const screenMat=new T.MeshBasicMaterial({map:gfx,toneMapped:false,fog:false});
 function model(group){
   for(let s of [-1,1]){
     part(group,gem,0xff78a7,s*133,297,0,50,52,29);
     part(group,gem,0xffbfcf,s*133,300,18,31,34,13);
   }
   slab(group,383,636,47,-36,39,outline);
   slab(group,377,626,43,-17,41,shellPink);
   slab(group,362,611,37,18,9,blush);
   slab(group,330,539,16,30,6,0x52213f);
   const display=part(group,new T.PlaneGeometry(W,H),screenMat,0,0,42,1,1,1);
   const face=part(group,new T.PlaneGeometry(128*W/106,224*H/175),plateMat,0,3.5*H/175,43,1,1,1);
   // Pick the stepped top bezel and the recessed heart, including the two ears.
   const hitMat=new T.MeshBasicMaterial({visible:false});
   const action=part(group,geomBox,hitMat,0,-291,44,74,55,2);
   const cap=part(group,geomBox,hitMat,0,305,44,380,86,2);
   for(const s of [-1,1])part(group,geomBox,0xe34f89,s*193,97*s,0,15,66,21);
   for(let k=0;k<4;k++)part(group,geomBox,0x923055,75+k*12,-289,34,6,12,4);
   for(const s of [-1,1])part(group,gem,0xffbad4,s*67,-15,-38,55,80,7).rotation.z=s>0?-.63:.63;
   return {display,action,cap};
 }

 const main=model(casing),small=new T.Group();avatar.body.add(small);model(small);small.scale.setScalar(.00083);
 const grip=new T.Group();top.add(grip);
 avatar.fit.addCuff(part(grip,gem,0xffebce,176,-308,-3,91,111,85));
 part(grip,gem,0xffbd96,179,-218,5,85,110,85);
 for(let j=0;j<3;j++)part(grip,gem,0xffb18a,173,-100-j*44,18,39,33,42);
 const thumb=part(grip,gem,0xffbd93,178,-174,64,33,60,31);
 thumb.rotation.z=-.42;
 const ray=new T.Raycaster(),ndc=new T.Vector2();
 function screenPoint(e){
    if(!fpMode){
      const b=screen.getBoundingClientRect();
      return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};
    }
    const b=$('world').getBoundingClientRect();
    ndc.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);
    camera.updateMatrixWorld();ray.setFromCamera(ndc,camera);
    const hit=ray.intersectObjects([main.display,main.action,main.cap],false)[0];
    if(!hit)return null;
    if(hit.object===main.action||hit.object===main.cap)return {home:true};
    return {x:hit.uv.x*W,y:(1-hit.uv.y)*H};
 }
 function handle(e,type){
    if(!active)return false;
    const pos=screenPoint(e);
    if(type==='up'){drag=null;return false}
    if(!pos){if(type==='move'&&hover>=0){hover=-1;dirty=true}return false}
    if(pos.home){if(type==='down')close();return true}
    if((pos.x<0||pos.y<0||pos.x>W||pos.y>H)&&!drag){if(type==='move'&&hover>=0){hover=-1;dirty=true}return false}
    if(type==='wheel'){scroll(e.deltaY);return true}
    point(pos.x,pos.y,type);return true;
 }
 for(const [name,type] of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','up'],['wheel','wheel']]){
   const listen=e=>{
     if(handlers.bank.reader.busy||!active||e.button>0&&type==='down')return;
     if(handle(e,type)){
       if(type==='down'&&drag)e.currentTarget.setPointerCapture?.(e.pointerId);
       if(e.cancelable)e.preventDefault();
     }
   };
   screen.addEventListener(name,listen,{passive:false});
   $('world').addEventListener(name,listen,{passive:false});
 }
 $('phoneTop').onclick=()=>active?close():handlers.open();
 $('phoneBack').onclick=close;
 screen.addEventListener('contextmenu',e=>e.preventDefault());
 screen.addEventListener('pointerleave',()=>{if(!drag&&hover>=0){hover=-1;dirty=true}});
 for(const surface of [screen,$('world')])surface.addEventListener('lostpointercapture',()=>{drag=null});
 function update(p,t,dt,fp){
   fpMode=fp;
   phoneTravel=clamp(phoneTravel+(active?dt/.32:-dt/.265),0,1);
   phoneMix=phoneTravel*phoneTravel*(3-2*phoneTravel);
   clickPulse=max(0,clickPulse-dt*4.85);
   const tap=sin(clickPulse*PI);
   const now=performance.now();
   if(active&&(dirty||app==='banque'&&now-lastPaint>57||medalVersion!==handlers.medals.version||app==='awards'&&(awards.animating(now)||now-lastPaint>116)||albumVersion!==album.version||lastCoins!==handlers.coins()||artFrame!==music.revision||app==='music'&&lastRemaining!==music.remaining||now-openedAt<180||app==='album'&&(carnet.animating||!album.photos.length&&now-lastPaint>128)||app==='quests'&&now-lastPaint>105||app==='garden'&&now-lastPaint>133||app==='bourse'&&now-lastPaint>360||(app==='casino'||app==='aqua')&&now-lastPaint>77||now-lastPaint>(music.playing&&app==='music'?32:900)))paint(now);
   const raised=phoneMix>.01;
   hud.classList.toggle('in-hand',fp&&(active||phoneMix>.09));
   top.visible=raised&&fp;small.visible=raised&&!fp;
   hud.classList.toggle('singing',active&&!fp&&music.playing);
   if(raised){
      const bounce=p.grounded?sin(p.stride*2)*p.walk:0;
      const ratio=camera.aspect,d=.235,view=2*d*Math.tan(camera.fov*PI/360);
      const size=min(view*.81/690,view*ratio*.83/490);
      top.scale.setScalar(size);
      top.position.set(view*(min(.14,ratio*.08)+(1-phoneMix)*min(.5,ratio*.32)),view*(-.024+sin(t*1.62)*.002+bounce*.004-(1-phoneMix)*.99),-d);
      top.rotation.set(-.034+cos(t*1.22)*.008+(phoneMix-1)*.52,-.092+.01*sin(t*1.5),-.052+.008*sin(t*1.18)-.19*(1-phoneMix));
      // Garde le pouce sur la coque et les onglets du bas lisibles.
      grip.position.x=41;
      thumb.position.x=186-tap*14;
      small.position.set(.66,.036-(1-phoneMix)*.57,.515+.036*phoneMix);
      small.rotation.set(-.34+(phoneMix-1)*1.31,PI+.71,-.084,'YXZ');
      small.scale.setScalar(.00083*min(1,phoneMix*2));
      avatar.posePhone(phoneMix,tap,fp,t,top);
   }
 }
 return {show,close,back,update,key,get active(){return active},get section(){return app},get amount(){return phoneMix}};
}
