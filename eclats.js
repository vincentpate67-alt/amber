'use strict';
// Petites enseignes en pixels du casino. Le dessin est fait une fois à la taille native.
const AmberEclats=(()=>{
 const palette={n:'#311e37',p:'#843453',r:'#df3455',s:'#ff8a7f',o:'#d06a38',j:'#ffc348',l:'#ffff9b',b:'#fff7db',t:'#33c89b',v:'#186460',c:'#8eeae4',u:'#4988b6'};
 const pins={
  slots:[
   '......nnnnnn..',
   '.....ntttttvn.',
   '....ntnvvnnn..',
   '...ntn.nn.....',
   '...ntn..nn....',
   '..nnnn...nn...',
   '.nsbrrn.nnnnn.',
   'nsbbrrrnsbrrrn',
   'nsrrrrpnsbbrrn',
   'nrrrrppnrrrrpn',
   '.nppppn.rrrppn',
   '..nnnn..npppn.',
   '.........nnn..'
  ],
  blackjack:[
   '......nnnnnn..',
   '..nnnnnbbbbn..',
   '.nctttnbnbbn..',
   '.nctvtnbbbbn..',
   '.ncvvvnbnbnbn.',
   '.nctvtnbrrrbn.',
   '.nctttnbrrrbn.',
   '.nctvtnbbrbbn.',
   '.ncvvvnbbbbbn.',
   '.ncttcnbbbbbn.',
   '.nnnnnnnnnnnn.',
   '..nvvvn.pppn..',
   '...nnn..nnn...'
  ],
  roulette:[
   '.....nnnn.....',
   '...nnlbljnn...',
   '..njornnrojn..',
   '.njonrnnrnojn.',
   '.nonnnjjnnnon.',
   'njonojlljonojn',
   'njnrjlbbljrnon',
   'njnrjlbbljrnjn',
   'njonojlljonojn',
   '.nonntjjrnnjn.',
   '.njonvnnrnojn.',
   '..njonbbbojn..',
   '...nnjjjjnn...',
   '.....nnnn.....'
  ],
  boxes:[
   '.....nnnn.....',
   '...nnlllbn....',
   '..nlbljnn..n..',
   '.nlbljn...nln.',
   '.nllljn....n..',
   'nljnjjn.......',
   'nljnjjn....nn.',
   'nljjjjn...njn.',
   '.njjjjnnnnjon.',
   '.nojjjjjjjon..',
   '..noojjjjon...',
   '...nnooonn....',
   '.....nnn......'
  ],
  cocoa:[
   '....b..b......',
   '...b..b.......',
   '....b..b......',
   '.nnnnnnnnn....',
   'nblbbbbblbn...',
   'nbnooooonbnnn.',
   'ncrrrrrrrrnbbn',
   'ncrrbrbrrrnrnn',
   'ncrrbbbrrrnbbn',
   '.nrrrbrrrnnnn.',
   '.nprrrrrpn....',
   '..nbbbbbn.....',
   '...nnnnn......'
  ]
 };
 const cache={};
 function pin(id){
  if(!cache[id]){
   const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=14;
   pins[id].forEach((row,j)=>[...row].forEach((t,i)=>{
    if(palette[t]){x.fillStyle=palette[t];x.fillRect(i,j,1,1)}
   }));
   cache[id]=c.toDataURL()
  }
  return '<img aria-hidden="true" alt="" width="14" height="14" src="'+cache[id]+'">'
 }
 // Diaporama miniature sous le jouet, indépendant de la caméra du jeu.
 function night(canvas,color){
  const c=canvas.getContext('2d'),rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
  const band=['#312143','#443163','#593c80','#855193','#b6668a','#f99b85'];
  band.forEach((v,i)=>rect(0,i*12,156,12,v));
  for(let i=0;i<53;i++){
   const x=(17+i*47)%156,y=(7+i*i*31)%43;
   rect(x,y,1,1,i%2?color:'#fee6be');
   if(i%7===1){rect(x-1,y,3,1,'#ffeaa7');rect(x,y-2,1,5,'#fffada')}
  }
  for(const [x,y] of [[-2,31],[19,40],[57,46],[89,39],[129,33],[156,26]]){
   for(let j=0;j<=68-y;j++){
    rect(x-j,y+j,2*j+1,1,'#71689e');rect(x-j,y+j,j,1,'#9886b3');
    if(j<6||j<10&&j%3===0)rect(x-j,y+j,j+1,1,'#f9d6cc')
   }
  }
  for(let i=0;i<14;i++){
   const x=(i<7?i*8:155-(i-7)*8),h=10+(i*31)%13;
   for(let j=0;j<h;j++){const w=Math.floor(j*.33)+j%3;rect(x-w,64-h+j,w*2+1,1,j===4||j===9?'#bfb4cf':'#433965')}
  }
  rect(0,63,156,7,'#b2b7d8');rect(0,63,156,2,'#efebec');
  rect(43,65,70,3,'#554570');rect(47,64,62,2,color);rect(53,63,50,1,'#fff1c8');
 }
 function burst(parent,level,tint){
  parent.replaceChildren();
  if(document.body.classList.contains('fx-off')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const frag=document.createDocumentFragment(),n=14+level*5;
  for(let i=0;i<n;i++){
   const node=document.createElement('i'),a=(i+Math.random()*.54)*2*Math.PI/n,r=21+Math.random()*31;
   const color=['#fff5bf','#ffbc47',tint||'#ff7294','#9affdc'][i%4];
   node.className=i%3?'sequin':'gleam';
   node.style.cssText='--x:'+Math.cos(a)*r+'vmin;--y:'+Math.sin(a)*r*.77+'vmin;--d:'+Math.random()*.146+'s;--gold:'+color;
   node.addEventListener('animationend',()=>node.remove(),{once:true});
   frag.append(node)
  }
  parent.append(frag)
 }
 return {pin,night,burst}
})();
