'use strict';
function AmberTables(T,B,scene,toys,npc,audio){
 const J=AmberJeux,{group,box,ball,cyl,ring,star,paint,panel,bake}=B;
 const {PI,sin,cos,min,max,abs,floor}=Math,TAU=PI*2,cap=v=>min(1,max(0,v)),e=v=>1-(1-cap(v))**3;
 const amber=0xffd671,wood=0x5c2535,berry=0xb72d43,ivory=0xffe6c6;
 const ink='#312034',gold='#ffd97a',cream='#fff0cc',red='#d52d54',green='#136552';
 const text=(c,s,x,y,n,color=ink,w=400)=>{
  c.font=n+'px Jersey,monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y,w)
 };
 const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
 const table=group(scene,-4.1,1.261,-1.85),wheel=group(scene,3.18,1.265,-1.85);
 const cardArt=new Map();
 function suit(c,shape,x,y,s){
  const grid=[
   ['0001000','0011100','0111110','1111111','1111111','0101010','0011100'],
   ['0110110','1111111','1111111','0111110','0011100','0001000'],
   ['0001000','0011100','0111110','1111111','0111110','0011100','0001000'],
   ['0011100','0011100','0001000','1101011','1111111','1101011','0011100']
  ][shape];
  grid.forEach((row,j)=>[...row].forEach((a,i)=>{if(a==='1')rect(c,x+s*(i-3),y+s*(j-3),s,s,shape===1||shape===2?red:ink)}));
 }
 function card(id){
  if(!cardArt.has(id))cardArt.set(id,paint(64,92,c=>{
   rect(c,2,0,60,92,cream);rect(c,0,2,64,88,cream);
   if(id<0){
    rect(c,4,4,56,84,'#972549');rect(c,7,7,50,78,gold);rect(c,9,9,46,74,'#b52e47');
    for(let i=0;i<5;i++)for(let j=0;j<8;j++)rect(c,13+i*9,13+j*9,2,3,'#ec725b');
    dot(c,32,46,17,gold);dot(c,32,46,14,ink);suit(c,1,31,46,3);return;
   }
   const shape=floor(id/13),v=['A','2','3','4','5','6','7','8','9','10','V','D','R'][J.rank(id)];
   for(let i=0;i<2;i++){
    text(c,v,13,14,27,shape===1||shape===2?red:ink,22);suit(c,shape,12,31,2);
    c.translate(64,92);c.rotate(PI)
   }
   suit(c,shape,30,46,4);
  }));
  return cardArt.get(id)
 }
 const felt=paint(360,204,c=>{
  for(let i=-1;i<=1;i++)for(const r of [132,135]){
   c.strokeStyle=gold;c.lineWidth=1;c.beginPath();c.arc(180,-18,r+i,-.99+PI/2,.99+PI/2);c.stroke()
  }
  text(c,'B L A C K J A C K',180,82,21,gold);
  text(c,'3  /  2',180,101,15,cream);
  for(let j=0;j<5;j++){
   const x=180+(j-2)*56,y=159-7*(j-2)**2;
   c.strokeStyle=gold;c.strokeRect(x-13,y-17,26,34)
  }
 });
 panel(table,felt,0,.002,0,3.72,2.4).rotation.x=-PI/2;
 const cardPool=[];
 // Trois lots d’instances suffisent même si tout le tapis est couvert.
 // Même repère en pixels pour les jetons et le feutre imprimé.
 const feltWidth=216,feltHeight=288;
 const print=J.bets.map(({id,kind,numbers,slot})=>{
  if(!id)return [138,12,148,18];
  if(kind==='half')return [16,42+40*slot,28,38];
  if(kind==='dozen')return [48,62+80*slot,32,78];
  const n=kind==='column'?numbers[0]:id;
  return [188-(n-1)%3*50,kind==='column'?273:32+20*floor((n-1)/3),48,kind==='column'?22:18]
 });
 const stacks=new T.Group();scene.add(stacks);
 const sampleChip=group(stacks);
 cyl(sampleChip,ivory,0,0,0,.123,.052,1,12);
 cyl(sampleChip,ivory,0,.026,0,.062,.007,1,8);
 for(let k=0;k<4;k++){
  const a=group(sampleChip);a.rotation.y=PI*k/2;
  box(a,ivory,0,0,.112,.039,.056,.022)
 }
 const chipColors=[berry,berry,0x236eb0,0x236eb0,0x329d7c,berry,wood].map(c=>new T.Color(c));
 sampleChip.updateMatrixWorld(true);
 const chipParts=[];
 sampleChip.traverse(o=>{
  if(!o.isMesh)return;
  let m=chipParts.find(p=>p.geometry===o.geometry);
  if(!m){
   m=new T.InstancedMesh(o.geometry,B.mat(0xffffff),J.bets.length*7*(o.geometry.type==='BoxGeometry'?4:1));
   m.count=0;m.frustumCulled=false;m.visible=false;stacks.add(m);
   m.userData.pieces=[];chipParts.push(m);
  }
  m.userData.pieces.push({mat:o.matrixWorld.clone(),color:o.material.color});
 });
 stacks.remove(sampleChip);
 const matrix=new T.Matrix4(),local=new T.Matrix4();
 function chipAt(x,z,v,size){
  const height=Math.min(7,1+floor(Math.log2(v)));
  for(let j=0;j<height;j++){
   matrix.makeScale(size,size,size).setPosition(x,1.271+size*(.026+.047*j),z);
   chipParts.forEach((m,index)=>{
    for(const a of m.userData.pieces){
     m.setMatrixAt(m.count,local.multiplyMatrices(matrix,a.mat));
     m.setColorAt(m.count++,index===0?chipColors[j]:a.color)
    }
   })
  }
 }
 function wagers(id,v,list=[]){
  for(const m of chipParts)m.count=0;
  if(id==='blackjack'&&v>0)chipAt(-5.684,-1.386,v,1);
  if(id==='roulette'){
   const sums=new Map();
   for(const a of list)sums.set(a.id,a.value+(sums.get(a.id)||0));
   for(const [k,value] of sums){
    const [x,y]=print[k];
    chipAt(5.362+(x/feltWidth-.5)*1.612,-1.852+(y/feltHeight-.5)*2.424,value,.554)
   }
  }
  for(const m of chipParts){
   m.visible=m.count>0;
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
 // Le premier tour suit l’ordre de distribution, la carte cachée reste
 // physiquement retournée tant que la main est ouverte.
 const cards=[];
 function resetCards(g,old=null,animate=false){
  cards.length=0;
  const count=g.hands.length;let next=0;
  const add=(id,x,z,y,w,delay,flip,hidden)=>{
   const j=cards.length;
   if(!cardPool[j]){const n=group(table);panel(n,card(-1),0,0,0,1,1.431).rotation.x=-PI/2;cardPool.push(n)}
   const obj=cardPool[j];obj.visible=true;obj.scale.setScalar(w);obj.children[0].material=card(hidden||flip? -1:id);
   cards.push({obj,id,x,z,y,delay,flip,started:false});
   if(delay>=0)next=max(next,delay+(flip?.39:.35))
  };
  const initial=!old&&animate;
  for(let i=0;i<g.bank.length;i++){
   const show=g.phase==='done',flip=show&&i===1&&(initial||old?.phase==='play'||old?.phase==='insurance');
   const delay=initial?(i===0?.241:i===1?.749:1.415+.32*(i-2)):animate&&i>=2?.846+(i-2)*.34:-1;
   const step=min(.516,2.4/g.bank.length);
   add(g.bank[i],(i-(g.bank.length-1)/2)*step,-.652,.019+.009*i,.473,delay,flip,i===1&&!show)
  }
  g.hands.forEach((h,j)=>{
   const gap=count===1?0:3.37/count,width=count<3?.495:count===3?.443:.371;
   const step=min(width*.89,(count===1?2.45:gap-width-.039)/max(1,h.cards.length-1));
   for(let i=0;i<h.cards.length;i++){
    const newCard=old&&(i>=(old.hands[j]?.cards.length??0)||old.hands.length<count&&i===1);
    add(h.cards[i],(j-(count-1)/2)*gap+(i-(h.cards.length-1)/2)*step,.473,.015+.013*i,width,
     initial?.465*i:animate&&newCard?.154*j:-1,false,false)
   }
  });
  for(let i=cards.length;i<cardPool.length;i++)cardPool[i].visible=false;
  for(const c of cards)if(c.flip){c.turnAt=initial?1.09:max(.26,min(.56,next*.46));next=max(next,c.turnAt+.389)}
  cardTick(0);return next;
 }
 function cardTick(age){
  for(const q of cards){
   const {obj,x,z,y,delay}=q;
   obj.visible=age>=delay;if(!obj.visible)continue;
   if(!q.started&&delay>=0){q.started=true;npc.flip();audio.fx('deal',x*.5)}
   const a=delay<0?1:cap((age-delay)/.336),r=e(a);
   const f=q.flip?cap((age-q.turnAt)/.378):0;
   if(f>.49&&!q.shown){q.shown=true;obj.children[0].material=card(q.id);audio.fx('deal',-.4)}
   obj.position.set(.428*(1-r)+x*r,.39*(1-r)+y+.19*sin(PI*a)+.24*sin(PI*f),-1.42*(1-r)+r*z);
   obj.rotation.set(-.6*(1-r),.119*(1-r),.376*(1-r)+(f<.5?f:f-1)*PI)
  }
 }
 const sample={phase:'play',bank:[11,0],hands:[{cards:[13,25]}]};
 resetCards(sample);
 // La couronne des numéros et la bille utilisent le même zéro angulaire.
 const piece=TAU/37;
 const wheelMap=paint(512,512,c=>{
  c.translate(256,256);dot(c,0,0,256,'#d48739');
  for(let j=0;j<37;j++){
   const n=J.wheel[j];
   c.beginPath();c.moveTo(0,0);c.arc(0,0,250,-PI/2-piece*.493,-PI/2+piece*.493);c.fillStyle=!n?'#15996c':J.red(n)?'#d93049':'#2c233b';c.fill();
   rect(c,-15,-178,30,54,'#543038');text(c,n,0,-218,29,cream,34);
   c.rotate(piece)
  }
  dot(c,0,0,173,'#e0ad54');dot(c,0,0,167,'#733441');
  dot(c,0,0,146,'#8e4835');dot(c,0,0,129,'#ab5739')
 });
 cyl(wheel,wood,0,.064,0,1.274,.111,1,48);
 for(let i=0;i<2;i++)ring(wheel,i?amber:wood,0,.179,0,i?1.277:1.23,i?.038:.062).rotation.x=PI/2;
 const rotor=group(wheel,0,.132,0);
 panel(rotor,wheelMap,0,.009,0,2.31,2.31).rotation.x=-PI/2;
 for(let j=0;j<37;j++){
  const g=group(rotor);g.rotation.y=(j+.5)*piece;box(g,amber,0,.036,-.888,.013,.067,.199)
 }
 cyl(rotor,0xb97132,0,.112,0,.593,.188,.62,28);
 cyl(rotor,amber,0,.235,0,.361,.233,.293);
 cyl(rotor,amber,0,.498,0,.093,.37);
 for(let i=0;i<2;i++){const a=group(rotor);a.rotation.y=i*PI/2;box(a,amber,0,.496,0,.881,.064,.073);for(let s of [-1,1])ball(a,amber,.438*s,.497,0,.078)}
 ball(rotor,amber,0,.719,0,.13);bake(rotor);
 const marble=ball(wheel,0xffffef,0,.22,.935,.068,.068,.068,false);
 const rouletteMat=paint(feltWidth,feltHeight,c=>{
  rect(c,0,0,feltWidth,feltHeight,'#fac067');
  for(const bet of J.bets){
   const [x,y,w,h]=print[bet.id],group=bet.kind;
   const color=group?(bet.tone==='cr'?red:bet.tone==='cn'?ink:green):!bet.id?green:J.red(bet.id)?red:ink;
   rect(c,x-w/2,y-h/2,w,h,color);
   c.save();c.translate(x,y);
   if(group&&group!=='column')c.rotate(-PI/2);
   text(c,bet.label,0,0,group?15:17,cream,Math.max(w,h)-3);
   c.restore()
  }
 });
 panel(scene,rouletteMat,5.362,1.268,-1.852,1.612,2.424).rotation.x=-PI/2;
 // Fidèle à la vitesse de la bille, sans lire les images précédentes.
 const trail=Array.from({length:6},(_,j)=>ball(wheel,j<2?0xfffbc4:0xffbb60,0,0,0,.01,.01,.01,false));
 const pointer=group(wheel,0,.243,1.228);
 for(const side of [-1,1]){
  const arm=box(pointer,0xffdb69,.073*side,0,0,.05,.058,.22,0,false);arm.rotation.y=.72*side;
  ball(pointer,0xffe684,side*.14,.009,.071,.036,.036,.036,false)
 }
 const gem=ball(pointer,berry,0,.025,.02,.062,.047,.07,false);
 const hideTrail=()=>{for(const pt of trail)pt.visible=false};
 hideTrail();
 let initialAngle=0,previous=0,lastClack=0,lastFall=0;
 const orbit=r=>PI-TAU*7*(1-r)**2.12+.053*sin(r*156)*sin(PI*r)**2;
 function spin(n,t){
  if(!t){initialAngle=rotor.rotation.y%TAU;previous=lastFall=lastClack=0;npc.throwBall();audio.fx('felt')}
  const p=cap(t/5.68),angle=J.wheel.indexOf(n)*piece-PI+5*TAU;
  rotor.rotation.y=initialAngle+(angle-initialAngle)*(1-(1-p)**2.1);
  const a=cap((t-.186)/.397),r=cap((t-.491)/5.08);
  const theta=orbit(r);
  const fall=cap((r-.55)/.43),dist=1.114-.249*e(fall);
  marble.position.set(.627*(1-a)+sin(theta)*dist*a,.56*(1-a)+.218*a+.246*sin(a*PI)+.086*abs(sin(fall*16))*(1-fall),-1.32*(1-a)-cos(theta)*dist*a);
  const tick=floor((theta+rotor.rotation.y)/piece+.5);
  const speed=a*(1-r)**1.12;
  for(let i=0;i<trail.length;i++){
   const pt=trail[i];pt.visible=r>.024&&speed>.095;
   if(pt.visible){
    const ang=orbit(max(0,r-(i+1)*.00174));
    pt.position.set(sin(ang)*dist,.218,-cos(ang)*dist);pt.scale.setScalar((.039-.005*i)*Math.sqrt(speed))
   }
  }
  audio.wheelMotion(speed>.04?speed*2.35:0,theta*2);
  if(tick!==previous&&a===1&&t-lastClack>.048&&r<1){
   audio.fx('casinoTick',marble.position.x);previous=tick;lastClack=t
  }
  const bounce=floor(fall*16/PI);
  if(bounce>lastFall&&t<5.58){audio.fx('pocket',1-.12*bounce,marble.position.x*.48);lastFall=bounce}
  const lit=e((t-5.31)/.36);
  gem.material=B.mat(lit>.5?0xfff89e:berry,false);
  gem.scale.setScalar(.063+.022*lit+.026*sin(lit*PI))
 }
 // Une seule série de sprites pour la grille, la légende et les résultats.
 const sprites=[
   [["#397642","#83ce58","#922143","#e82b50","#ff7181","#fff6cf"],[
    '        11  ','      11221 ','     11 1221','     11  11 ',
    '    1  1    ','   1    1   ','  444  444  ',' 46554 4654 ',
    '446544446544','344443344443',' 3443  3443 ','  33    33  ']],
   [["#128463","#77ca55","#ab692f","#ffb127","#ffe842","#fffbd3"],[
    '       11   ','       1211 ','     4451221','   45555511 ',
    '  455655554 ',' 4556555544 ',' 4565555543 ',' 4555555443 ',
    ' 455555443  ',' 45544433   ',' 444333     ','  33        ']],
   [["#934131","#d06527","#ff9e38","#fffecc","#ffe37f","#ef8031"],[
    '     33     ','     11     ','    5555    ','   344533   ',
    '  34433332  ','  34333332  ','  34333332  ','  33333332  ',
    ' 3333333322 ',' 5555555555 ',' 1111111111 ','     22     ']],
   [["#403394","#305fde","#198fea","#36d6ff","#a9fbff","#ffffff"],[
    '            ','   555555   ','  65433454  ',' 6444333444 ',
    '555555555544',' 3443333342 ','  34333342  ','   243342   ',
    '    2442    ','     44     ','     22     ','            ']],
   [["#732181","#ba2b90","#fa3da8","#ff91e1","#fff7cd","#662f7c"],[
    ' 4444444444 ',' 3555533333 ',' 3333333322 ',' 3211123221 ',
    ' 1   43221  ','     3321   ','    43321   ','    3321    ',
    '   43321    ','   3321     ','   3321     ','   1111     ']],
   [["#006967","#049787","#27cd9c","#7af4b5","#edffc2","#e1ffa3"],[
    '     44     ','     43     ','    4532    ','    5532    ',
    '444455333333',' 3555333332 ','  33333322  ','   333332   ',
    '  33333322  ','  332  322  ','  32    21  ','  1      1  ']]
 ].map(([palette,rows])=>{
   const tile=document.createElement('canvas');
   tile.width=tile.height=16;
   const c=tile.getContext('2d');
   rows.forEach((row,y)=>[...row].forEach((v,x)=>{
     if(+v)rect(c,x+1,y+1,3,3,ink)
   }));
   rows.forEach((row,y)=>[...row].forEach((v,x)=>{
     if(+v)rect(c,x+2,y+2,1,1,palette[v-1])
   }));
   return tile;
 });
 function symbol(c,id,x,y,size){
   const w=Math.round(size);
   c.drawImage(sprites[id],Math.round(x-w/2),Math.round(y-w/2),w,w)
 }
 const lcd=paint(360,225,()=>{}),slotCtx=lcd.map.image.getContext('2d');
 panel(scene,lcd,-5.7,1.991,4.087,1.98,1.252);
 // Le levier est aussi une commande 3D. La visée porte uniquement sur sa boule.
 const hub=group(scene,-4.222,1.51,3.951),lever=group(hub);
 box(hub,wood,-.127,0,0,.402,.36,.33);
 cyl(hub,amber,.075,0,0,.177,.225,1,10).rotation.z=PI/2;
 cyl(hub,berry,.189,0,0,.113,.053,1,10).rotation.z=PI/2;
 cyl(lever,amber,.044,.515,0,.056,1.021);
 cyl(lever,wood,.044,.263,0,.071,.203);
 cyl(lever,amber,.044,.887,0,.098,.127);
 const handle=ball(lever,0xdf2347,.044,1.077,0,.216);
 ball(lever,0xffac85,-.046,1.16,.155,.051,.041,.039,false);
 ball(lever,0xffefd7,-.049,1.16,.176,.027,.02,.026,false);
 const bulbs=Array.from({length:6},(_,i)=>ball(scene,0xffffbf,-5.7+(i>2?1:-1)*1.127,1.536+i%3*.378,4.062,.066,.067,.038,false));
 const lights=B.moving(scene,bulbs,9,false,true);
 const pos=new T.Vector3(),edge=new T.Vector3();
 let held=false,moving=false,from=0,stopped=0,shine=0,lastReelTime=0;
 function onHandle(camera,x,y){
  handle.getWorldPosition(pos);
  edge.copy(pos);edge.x+=.26;
  edge.project(camera);pos.project(camera);
  const radius=Math.max(16,abs(edge.x-pos.x)*innerWidth/2);
  return Math.hypot((pos.x+1)*innerWidth/2-x,(1-pos.y)*innerHeight/2-y)<radius
 }
 function pull(amount){
  held=amount!==null;
  if(held)lever.rotation.x=amount*1.29;
 }
 function cabinet(t,dt){
  if(!held&&!moving)lever.rotation.x*=Math.exp(-dt*17);
  shine=max(0,shine-dt);
  const pulse=shine*shine;
  for(let i=0;i<6;i++){
   const j=i%3,active=moving&&j<stopped;
   const wave=.5+.5*sin((moving?lastReelTime*16:t*3.2)-j*1.84+i*.2);
   const v=bulbs[i];
   v.material=B.mat(active?0xa9ffcf:pulse>0?0xffeb73:0xfff7ad,false);
   v.scale.setScalar(.046+(active?.023:wave*.021)+pulse*.019*(1+sin(shine*14-j*2)))
  }
  lights()
 }
 const stopAt=i=>1.43+.496*i;
 const idle={grid:[1,5,4,0,2,5,4,3,0],wins:[]};
 function reels(res,t){
  if(!t){from=lever.rotation.x;moving=true;shine=stopped=0}
  const c=slotCtx;c.imageSmoothingEnabled=false;rect(c,0,0,360,225,ink);
  const flashing=res.wins.length&&t>2.44;
  const settled=flashing?e((t-2.44)/.31):0;
  const hit=flashing?new Set(res.wins.flatMap(w=>J.lines[w.line])):null;
  for(let i=0;i<3;i++){
   const end=stopAt(i),u=cap(t/end),progress=(1-u)**1.92*(20+i*8),off=progress-floor(progress);
   const elapsed=t-end,rebound=elapsed>0?7*sin(elapsed*37)*Math.exp(-elapsed*16):0;
   if(res!==idle&&elapsed>=0&&stopped===i&&t<2.77)audio.fx('roller',stopped++);
   const x=i*120;
   rect(c,x+3,0,114,225,cream);
   for(let j=-1;j<4;j++){
    const k=j+floor(progress),id=k>=0&&k<3?res.grid[k*3+i]:abs((k*7+3*i+5)%6);
    const mid=37.5+75*(j-off)+rebound;
    if(flashing&&j>=0&&j<3){
     const glow=hit.has(j*3+i);
     rect(c,x+3,mid-37.5,114,75,glow?'#ffe396':'#e6c6b6');
     c.globalAlpha=glow?1:1-.39*settled;
     symbol(c,id,x+60,mid,glow?65+7*sin(PI*settled):65);
     c.globalAlpha=1
    }else symbol(c,id,x+60,mid,65)
   }
   if(elapsed>0&&elapsed<.21){
    const y=225*elapsed/.21;
    rect(c,x+3,y-14,114,18,'#fffde064');rect(c,x+3,y+10,114,5,'#fffde086')
   }
   for(let j=0;j<6;j++){
    rect(c,x+3,j*5,114,5,'rgba(87,23,59,'+(.35-j*.053)+')');
    rect(c,x+3,220-j*5,114,5,'rgba(87,23,59,'+(.35-j*.053)+')')
   }
  }
  // Les traits restent dans les intervalles pour ne jamais barrer un symbole.
  if(flashing){
   const progress=settled;
   const cx=k=>60+120*(k%3),cy=k=>37.5+75*floor(k/3);
   c.save();c.lineCap='round';
   c.globalAlpha=progress;
   for(const k of hit){
    const x=cx(k)-53,y=cy(k)-35;
    c.lineWidth=5;c.strokeStyle='#ba3650';c.strokeRect(x,y,106,70);
    c.lineWidth=2;c.strokeStyle='#ffd260';c.strokeRect(x+3,y+3,100,64)
   }

   for(const {line} of res.wins){
    const path=J.lines[line];
    for(let i=0;i<2;i++){
      const a=path[i],b=path[i+1],dx=cx(b)-cx(a),dy=cy(b)-cy(a);
      const gap=dx?.289:.424,u=cap(progress*2-i);
      if(u<=0)continue;
      c.beginPath();c.moveTo(cx(a)+gap*dx,cy(a)+gap*dy);
      const f=gap+(1-2*gap)*u;
      c.lineTo(cx(a)+f*dx,cy(a)+f*dy);
      c.strokeStyle='#692044';c.lineWidth=8;c.stroke();
      c.strokeStyle='#fff477';c.lineWidth=4;c.stroke()
    }
   }
   c.restore()
  }
  if(moving){
   lever.rotation.x=t<.21?from+(1.29-from)*e(t/.21):1.29*(1-e((t-.21)/.52));
   lastReelTime=t;
   if(t>=2.77){moving=false;shine=res.mult>1?1.13:0}
  }
  lcd.map.needsUpdate=true
 }
 reels(idle,3);
 const screen=paint(240,150,c=>{
  rect(c,0,0,240,150,ink);text(c,'LUNE DE LAIT',120,25,24,gold);
  for(let i=0;i<3;i++){
   const it=J.items[[3,10,18][i]];
   rect(c,i*75+11,46,68,66,it.color);rect(c,i*75+14,49,62,60,'#4e325d');
   c.drawImage(toys.picture(it),i*75+13,47,64,64)
  }
  text(c,'10 pièces',120,130,21,cream)
 });
 panel(scene,screen,5.7,1.89,3.106,1.615,.995);
 return {resetCards,cardTick,wagers,sprites,reels,spin,cabinet,onHandle,pull,clear(){
  held=moving=false;lever.rotation.x=shine=0;reels(idle,3);hideTrail();audio.wheelMotion(0);resetCards(sample);wagers('',0)
 }};
}
