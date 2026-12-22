'use strict';
// Dessins sur grille partagés par les éditions papier et le poste de Dorothée.
const AmberPresse=(()=>{
 const ink='#342844',white='#fffcdf',gold='#ffd352';
 const colors=['#489151','#e24853','#f58139','#376ca1'];
 const stamps=[
  ['....33333.....','...3555553....','..355535553...','...3532353....','...3322233....','..355323553...','..355535553...','...3334333....','..44..4..444..','..444.4.4444..','...4444444....','..111111111...','...1333331....','...1333331....','....11111.....'],
  ['.....111111...','....14.1.441..','....1..1..441.','...1...1...11.','...1....1.....','..111..1111...','.13331.13331..','1355331333331.','13533313553331','13333313533331','.13331.133331.','..111...1111..'],
  ['....11111....','..113331311..','.13133313331.','.13133331131.','1313311333111','1311133333331','1133311333331','1333333111111','1133333133131','.13133331331.','.13313331331.','..113333311..','....11111....'],
  ['....11111....','..113555311..','.15531513551.','.15551115551.','1355133315531','1331333331331','1355133315531','1555511155551','1553155513551','.13355555331.','.11355555311.','..111353111..','....11111....']
 ];
 function art(c){
  const k=c.getContext('2d'),key=c.dataset.press,i=+key,w=c.width,h=c.height;
  const r=(x,y,a,b,t)=>{k.fillStyle=t;k.fillRect(x,y,a,b)};
  function star(x,y){
   r(x-1,y-4,2,9,white);r(x-4,y,8,1,white);r(x-2,y-1,4,3,gold);r(x-1,y,2,1,white)
  }
  if(key==='sky'){
   // Silhouette de la place lorsque le jour tombe, en deux plans.
   r(0,0,w,h,'#b43863');
   for(let j=0;j<3;j++)r(0,15+j*8,w,h,'#e05469');
   for(let j=0;j<36;j++){
    const x=185+j*5,y=5+(j*13%21);
    if(j%9===1)star(x,y);else r(x,y,1,1,'#ffdcbe')
   }
   for(let j=0;j<24;j++){
    const x=174+j*8,y=31-j*11%13;
    r(x,y,11,h-y,'#ee8183');r(x+1,y-1,8,2,'#ffcdc1')
   }
   for(let j=0;j<14;j++){
    const x=190+j*11,l=13+(j*9)%15,y=h-l;
    if(j===6||j===11){r(x+5,y-9,1,10,'#ffe399');r(x+3,y-4,5,5,'#71274f')}
    r(x,y,11,l,'#94325b');r(x+7,y,4,l,'#782955');
    r(x,y,11,1,'#ffd3b0');r(x,y-1,7,1,white);
    for(let b=0;b<l-4;b+=4)for(let a=1;a<10;a+=3)r(x+a,y+b+3,1,2,(a+j+b)%5<2?'#ffde84':'#ce697d')
   }
   return
  }
  if(key==='star'){
   const pattern=['......11......','.....1331.....','.....1331.....','....133331....','11113333331111','13333333333331','.133533335331.','..1331331331..','...13333331...','..1333333331..','..1333113331..','..1311..1131..','..11......11..'];
   draw(pattern,gold);return
  }
  if(Number.isInteger(i)){
   draw(stamps[i],colors[i]);return
  }
  function draw(rows,accent){
   const palette=[null,ink,'#ffd57b',accent,'#4f9563',white];
   rows.forEach((s,y)=>[...s].forEach((v,x)=>{
    if(palette[+v])r(x+Math.floor((w-s.length)/2),y+Math.floor((h-rows.length)/2),1,1,palette[+v])
   }))
  }
  if(key==='order'){
   for(let a=0;a<3;a++){
    const x=1+5*a,y=10-3*a;
    r(x,y,5,16-y,ink);r(x+1,y+1,3,14-y,['#58c9fd','#30bf85',gold][a]);r(x+1,y+1,3,1,white)
   }
   r(0,7,3,1,ink);r(3,5,3,2,ink);r(5,3,3,2,ink);r(6,1,4,1,ink);r(9,1,1,4,ink)
  }else if(key==='positions'){
   r(5,1,6,5,ink);r(6,2,4,2,white);r(0,4,16,11,ink);r(1,5,14,9,'#b55a42');r(1,5,14,5,'#ea8d4a');r(1,5,14,1,'#ffdc8c');r(1,9,14,1,ink);
   for(const a of [3,10]){r(a,8,3,4,ink);r(a+1,9,1,2,gold)}
  }else if(key==='news'){
   r(0,4,15,11,ink);r(1,5,3,9,'#cfbda5');r(2,1,14,14,ink);r(3,2,12,12,white);
   r(4,3,10,2,'#b73c50');r(4,6,5,4,'#5997b2');
   r(10,6,4,1,ink);r(10,8,4,1,ink);r(4,11,10,1,ink)
  }else if(key==='log'){
   for(const [x,y] of [[1,9],[6,10],[3,5]]){
    r(x,y,10,6,ink);r(x+1,y+1,8,4,'#ef8f30');r(x+1,y+1,8,2,gold);r(x+2,y+1,4,1,white)
   }
   r(11,0,2,6,'#ef8f30');r(9,2,6,2,'#ef8f30');r(11,2,2,2,white)
  }else if(key==='up'||key==='down'){
   if(key==='down'){k.translate(0,h);k.scale(1,-1)}
   for(let n=0;n<7;n++)r(7-n,1+n,2+n*2,2,ink);
   r(5,8,6,7,ink);
   for(let n=0;n<5;n++)r(7-n,3+n,n*2+2,1,white);
   r(6,7,4,6,white);r(8,7,2,6,key==='up'?'#9df4c9':'#ffb3af');
   k.setTransform(1,0,0,1,0,0)
  }
 }
 const icon=(name,size=32)=>'<canvas aria-hidden="true" width="16" height="16" data-press="'+name+'" style="width:'+size+'px;height:'+size+'px"></canvas>';
 const effects=[
  {label:'Baisse',mark:'▼',tone:'fall',ink:'#a52242',bright:'#ff99a2',wash:'#ffddd4'},
  {label:'Sans effet',mark:'–',tone:'flat',ink:'#51586a',bright:'#c4cedc',wash:'#e2e4eb'},
  {label:'Hausse',mark:'▲',tone:'rise',ink:'#086845',bright:'#6ff3be',wash:'#ccf6d6'}
 ];
 const signal=n=>effects[1+Math.sign(n.move)];
 function tag(n,detail=false){
  const s=signal(n);
  return '<span class="newsTag tone-'+s.tone+'"><i aria-hidden="true"></i>'+(detail&&n.move?(n.move>0?'Effet positif':'Effet négatif'):s.label)+'</span>'
 }
 // Mesurer le cours sur le même intervalle dans les trois supports.
 function review(A,n){
  const m=A.market,end=Math.min(A.tick(),n.tick+30*m.minute),before=m.price(n.i,n.tick-1),after=m.price(n.i,end);
  const delta=m.change(after,before);
  return {end,before,after,delta,when:end===n.tick+30*m.minute?'30 min après':'Maintenant',
   direction:delta>0?'Le cours monte':delta<0?'Le cours baisse':'Cours stable'}
 }
 return {signal,tag,review,icon,art,paint:root=>root.querySelectorAll('canvas[data-press]').forEach(art)}
})();

function AmberGazette(A,S,audio,leave){
 const root=document.createElement('div'),{icon,paint}=AmberPresse;
 root.id='gazette';root.hidden=true;
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
 root.setAttribute('aria-label','La Gazette de l’Étoile');
 document.body.appendChild(root);
 let page=0,edition=0,story=-1,closing=false;
 const gentle=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Le recto et le verso ont chacun leur encre, graphiques et icônes inclus.
 function copyPaper(page){
  const copy=page.cloneNode(true),src=page.querySelectorAll('canvas');
  copy.querySelectorAll('canvas').forEach((c,i)=>c.getContext('2d').drawImage(src[i],0,0));
  return copy
 }
 function slide(old,d){
  const sheet=root.firstChild;
  if(!sheet.animate)return;
  if(!d||!old){
   const start=gentle()?'translateY(4vh) scale(.84)':'translateY(44vh) rotate(-6deg) scale(.65)';
   sheet.animate([{transform:start},{transform:'translateY(-1vh) rotate(.6deg) scale(1.012)',offset:.78},{transform:'none'}],
    {duration:gentle()?246:390,easing:'cubic-bezier(.15,.74,.18,1)'});
   return
  }
  // La moitié immobile de l’ancienne édition reste sous le feuillet jusqu’à
  // ce que le verso la recouvre. Le lecteur ne voit jamais à travers le papier.
  function half(node,left){
   node.inert=true;node.setAttribute('aria-hidden','true');
   node.classList.add('paperOut',left?'paperL':'paperR');
   root.appendChild(node);
   return node
  }
  const fixed=half(copyPaper(old),d<0);
  const reduced=gentle(),depth=sheet.offsetWidth*(reduced?4.7:2.55);
  const timing={duration:reduced?452:575,fill:'both',easing:'cubic-bezier(.36,.03,.35,1)'};
  function leaf(node,left,verso){
   half(node,left).classList.add('paperLeaf');
   // Le relief entre par le bord libre. En bout de course, il est entièrement
   // hors du papier. Les deux côtés du pli gardent alors la même lumière.
   const light=document.createElement('span');
   light.className='paperCurl';node.appendChild(light);
   const roll=x=>'translateX('+(left?-x:x)+'%) scaleX('+(left?1:-1)+')';
   const face=(angle,bend)=>'perspective('+depth+'px) rotateY('+
    (d*(angle-(verso?180:0)))+'deg) skewY('+(d*bend)+'deg)';
   // La face cachée poursuit sa rotation au lieu de rester sur la tranche.
   const poses=[face(0,0),face(27,1.1),face(90,0),face(153,-1.1),face(180,0)];
   const highlights=[roll(101),roll(42),roll(0),roll(0),roll(0)];
   if(verso)highlights.reverse();
   light.animate({transform:highlights},timing);
   return node.animate({transform:poses},timing)
  }
  const back=copyPaper(sheet);
  leaf(old,d>0,false);
  const turn=leaf(back,d<0,true);
  turn.onfinish=turn.oncancel=()=>{old.remove();back.remove();fixed.remove()};
 }
 const button=(id,label,off=false)=>'<button type="button" data-paper="'+id+'"'+(off?' disabled':'')+'>'+label+'</button>';
 function refresh(direction=0,target='close'){
  const old=root.firstElementChild;
  const m=A.market,feed=m.news(edition,32).slice(4*page,4*page+4),stamp=S.stamp(feed[0].tick,true);
  const title='<div class="paperHead">'+icon('star',42)+'<strong>La Gazette de l’Étoile</strong>'+icon('star',42)+'</div>';
  const date='<div class="paperStamp"><span>Édition du '+stamp.slice(0,5)+' à '+stamp.slice(-5)+'</span><span>'+(page+1)+' / 8</span></div>';
  let body='',nav='';
  if(story<0){
   body='<div class="paperList">'+feed.map((n,j)=>{
    const company=m.stocks[n.i];
    return button(j,'<span class="paperPic">'+icon(n.i,j?38:64)+'</span><span class="paperStory"><small>'+
       (j===0?'<b>À LA UNE</b>':'')+company.name+AmberPresse.tag(n)+'</small><span class="tone-'+AmberPresse.signal(n).tone+'">'+n.headline+'</span></span><i></i>')
   }).join('')+'</div>';
   nav=button('past','‹ Précédente',page===7)+button('close','Reposer')+button('recent','Suivante ›',page===0)
  }else{
   const n=feed[story],o=m.stocks[n.i],v=AmberPresse.review(A,n),tone=AmberPresse.signal({move:v.delta}).tone;
   body='<div class="paperNews"><div class="paperByline">'+icon(n.i,34)+o.name+AmberPresse.tag(n,true)+'<small>'+S.stamp(n.tick,true)+'</small></div>'+
    '<strong class="tone-'+AmberPresse.signal(n).tone+'">'+n.headline+'</strong>'+
    '<canvas class="paperChart" width="612" height="155" aria-label="Évolution du cours autour de la parution"></canvas>'+
    '<div class="paperPrice"><span>Avant la nouvelle<b>'+S.price(v.before)+'</b></span><span class="tone-'+tone+'">'+v.direction+'<b>'+S.pct(v.delta)+'</b></span><span>'+v.when+'<b>'+S.price(v.after)+'</b></span></div></div>';
   nav=button('back','‹ Les titres')+button('close','Reposer')
  }
  root.innerHTML='<section>'+title+date+body+'<nav>'+nav+'</nav></section>';
  paint(root);
  if(story>=0){
   const n=feed[story],{end,before}=AmberPresse.review(A,n);
   S.graph(root.querySelector('.paperChart').getContext('2d'),n.i,{end,event:n.tick,duration:45*A.market.minute,paper:true,simple:true,compare:before})
  }
  const focus=root.querySelector('[data-paper="'+target+'"]:enabled')||root.querySelector('[data-paper="close"]');
  focus.focus({preventScroll:true});
  slide(old,direction);
  audio.fx('gazette')
 }
 function turn(d){
  const next=Math.max(0,Math.min(7,page+d));if(next===page)return;
  page=next;story=-1;refresh(d,d===1?'past':'recent')
 }
 function open(){
  closing=false;edition=A.tick();page=0;story=-1;root.hidden=false;
  document.body.classList.add('at-terminal');refresh()
 }
 function close(){
  if(closing)return;
  closing=true;audio.fx('back');
  function done(){root.hidden=true;root.replaceChildren();document.body.classList.remove('at-terminal');leave()}
  if(!root.animate)return done();
  root.querySelectorAll('.paperOut').forEach(el=>el.remove());
  const end=gentle()?'translateY(6vh) scale(.72)':'translateY(92vh) rotate(7deg) scale(.59)';
  const exit=root.firstChild.animate([{transform:'none'},{transform:end}],
    {duration:gentle()?182:292,easing:'cubic-bezier(.57,0,.8,.41)',fill:'forwards'});
  exit.onfinish=exit.oncancel=done
 }
 function back(){
  if(story<0)return close();
  const prev=story;story=-1;refresh(-1,prev)
 }
 function key(e,k){
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();if(e.repeat||closing)return;
  if(k==='KeyE')return close();
  if(k==='Escape'||k==='Backspace')return back();
  if(k==='ArrowLeft'||k==='ArrowRight')return turn(k==='ArrowLeft'?1:-1);
  const keys=[...root.firstElementChild.querySelectorAll('button:enabled')];
  if(['Tab','ArrowDown','ArrowUp'].includes(k)){
   const d=e.shiftKey||k==='ArrowUp'?-1:1;
   let j=keys.indexOf(document.activeElement)+d;
   if(k==='ArrowDown'&&document.activeElement?.dataset.paper==='close'&&story<0)j=0;
   keys[(j+keys.length)%keys.length].focus({preventScroll:true})
  }
  if(['Enter','Space','NumpadEnter'].includes(k))keys.find(b=>document.activeElement===b)?.click()
 }
 root.onclick=e=>{
  if(closing)return;
  if(e.target===root)return close();
  const btn=e.target.closest('button:enabled');if(!btn)return;
  const id=btn.dataset.paper;
  if(id==='close')close();
  else if(id==='back')back();
  else if(id==='past'||id==='recent')turn(id==='past'?1:-1);
  else{story=Number(id);refresh(1,'back')}
 };
 return {open,key,tick(){}}
}
// L'avis bref ne remplace jamais le journal des ventes. Les opérations
// simultanées sont regroupées. Attendre la fin d'un dialogue ou d'une récolte.
function AmberAvisBourse(el,audio){
 let pending=[],remaining=0;
 const garden=document.querySelector('#potager .harvestAlert');
 function reset(){pending=[];remaining=0;el.classList.remove('show')}
 function push(rows){
  for(const r of rows)if(r.why!=='manual')pending.push(r)
 }
 function tick(dt,A,blocked){
  if(remaining>0){
   if(blocked||garden?.classList.contains('rise')){el.classList.remove('show');return}
   remaining-=dt;
   el.classList.toggle('show',remaining>.38);
   return
  }
  if(!pending.length||blocked||garden?.classList.contains('rise'))return;
  const rows=pending;pending=[];
  const one=rows.length===1,r=rows[0],lost=rows.filter(v=>v.why==='zero').length;
  const pay=rows.reduce((s,v)=>s+v.pay,0),spent=rows.reduce((s,v)=>s+v.amount,0);
  const sales=rows.length-lost;
  const title=one?A.receipt(r).cause:!sales?lost+' liquidations':!lost?sales+' ventes automatiques':
    sales+(sales===1?' vente auto':' ventes auto')+' · '+lost+(lost===1?' liquidation':' liquidations');
  const label=one?A.market.stocks[r.i].short+' · ':'';
  const net=pay-spent;
  el.dataset.sign=net<0?'minus':'plus';
  el.innerHTML=AmberPresse.icon(one?r.i:'positions',40)+'<div>'+title+'<small>'+label+
   'Reçu '+pay.toLocaleString('fr-FR')+' p. · Bilan '+(net>0?'+':'')+net.toLocaleString('fr-FR')+' p.</small></div>';
  AmberPresse.paint(el);el.classList.add('show');audio.fx('trade');remaining=5.1
 }
 return {push,tick,reset}
}
