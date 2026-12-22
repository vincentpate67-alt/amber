'use strict';
// On photographie une seule fois les mêmes modèles que dans le jardin, avec le moteur du jeu.
function AmberGravures(T,renderer,art){
 const size=112,studio=new T.Scene(),lens=new T.OrthographicCamera(-1.36,1.36,1.36,-1.36,.1,18);
 const light=new T.DirectionalLight(0xffefd2,2.1);
 light.position.set(-5,7,5);studio.add(light,new T.HemisphereLight(0xfffaff,0xffdbcd,1.66));
 const image=new T.WebGLRenderTarget(size,size);
 image.texture.colorSpace=T.SRGBColorSpace;
 const rgba=new Uint8Array(size*size*4),results=[];
 const previous=renderer.getRenderTarget(),bg=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),update=renderer.shadowMap.needsUpdate;
 try{
   renderer.setRenderTarget(image);renderer.setClearColor(0,0);
   for(const seed of Herbier.list){
     const m=art.g(studio);
     art.cyl(m,0x96433a,0,.298,0,.54,.586,.411,9);
     art.cyl(m,0xe3753f,0,.344,0,.545,.591,.442,9);
     art.cyl(m,0xffbf5c,0,.35,0,.519,.09,.495,9);
     art.cyl(m,0x933e32,0,.49,0,.563,.096,.52,9);
     art.cyl(m,0xfa8742,0,.598,0,.623,.165,.594,9);
     art.cyl(m,0x6a3835,0,.683,0,.524,.048,.522,9);
     art.petals(m,0,.348,.477,0xfff2d2,.117,6,0xffc12d);
     const plant=art.plant(m,seed.id).root;
     plant.position.y=.69;
     const height=new T.Box3().setFromObject(m).max.y;
     const center=height*.5;
     lens.position.set(1.16,center+1.79,6);lens.lookAt(0,center,0);
     lens.zoom=2.49/height;lens.updateProjectionMatrix();renderer.render(studio,lens);
     renderer.readRenderTargetPixels(image,0,0,size,size,rgba);
     const tile=document.createElement('canvas');tile.width=tile.height=size;
     const ctx=tile.getContext('2d'),data=ctx.createImageData(size,size);
     for(let row=0;row<size;row++)data.data.set(rgba.subarray(row*size*4,(row+1)*size*4),(size-row-1)*size*4);
     ctx.putImageData(data,0,0);results.push(tile);studio.remove(m);
   }
 }finally{
   renderer.setRenderTarget(previous);renderer.setClearColor(bg,alpha);renderer.shadowMap.needsUpdate=update;image.dispose();
 }
 return results;
}
function AmberGraineterie(T,renderer,garden,audio,back){
 const stock=Herbier.list,plots=garden.plantation;
 const $=id=>document.getElementById(id);
 const icons=AmberGravures(T,renderer,garden.art);
 const shell=document.createElement('div');
 shell.id='seeds';shell.hidden=true;shell.setAttribute('role','dialog');shell.setAttribute('aria-label','La graineterie');
 const coin=$('coinHUD').querySelector('svg').outerHTML;
 shell.innerHTML=`
 <div id="seedCase">
  <div class="seedHead"><svg viewBox="0 0 24 22"><use href="#leafMark"/></svg>
   <h2>La graineterie</h2><span id="seedWallet">${coin}<span></span></span>
   <button id="seedClose" aria-label="Retour au dialogue">×</button></div>
  <div class="seedPage">
   <div id="seedList"></div>
   <div class="seedIndex">
    <div class="seedScene">
      <div class="seedSun"></div><i></i><i></i><i></i>
      <svg viewBox="0 0 120 30" preserveAspectRatio="none" class="seedHill" aria-hidden="true">
        <path fill="#8ec58d" d="M0 8h7V6h6V4h15v3h6v4h6v4h33v-3h6V8h6V5h6V3h9V1h8v3h7v4h5v22H0z"/>
        <path fill="#5daa76" d="M0 10h10v3h5v3h5v3h62v-3h5v-2h10v-2h11v2h12v16H0z"/>
        <path fill="#fff2c1" d="M0 17h120v2H0zM0 21h120v2H0z"/>
        <path stroke="#fff9de" stroke-dasharray="3 7" stroke-width="9" d="M3 19h117"/>
        <path fill="#a5d359" d="M0 22h12v-2h8v2h14v-2h50v-2h15v3h15v-1h6v10H0z"/>
        <path fill="#ffe780" d="M6 24h2v2H6zM16 21h3v2h-3zM28 26h3v2h-3zM91 23h3v2h-3zM109 25h2v2h-2z"/>
      </svg>
      <canvas id="seedPortrait" width="112" height="112"></canvas>
    </div>
    <div id="seedName"></div>
    <div class="seedData"><span>Pousse <b id="seedDelay"></b></span><span>Valeur de base <b>${coin}<span id="seedValue"></span></b></span></div>
    <div id="seedProfit"></div><p id="seedHint"></p>
   </div>
  </div>
  <div class="seedFoot">
   <div class="seedSlots" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
   <div id="seedStatus" role="status"></div>
   <button id="seedBuy"></button>
  </div>
 </div>`;
 document.body.append(shell);
 const buy=$('seedBuy'),status=$('seedStatus'),portrait=$('seedPortrait'),slots=[...shell.querySelectorAll('.seedSlots i')];
 let player,index=0,cool=0,age=0,last=-1,ready=false;
 const rows=stock.map((seed,i)=>{
   const b=document.createElement('button');
   b.innerHTML='<span>'+seed.name+'</span><span>'+coin+seed.cost+'</span>';
   b.prepend(icons[i]);b.setAttribute('aria-label',seed.name+', '+seed.cost+' pièces');
   b.onclick=()=>{if(index!==i)select(i);else audio.fx('ui')};
   $('seedList').append(b);return b;
 });
 function select(i,beep=true){
   index=(i+stock.length)%stock.length;
   if(beep)audio.fx('ui');
   last=-1;
   const seed=stock[index],ctx=portrait.getContext('2d');
   ctx.clearRect(0,0,112,112);ctx.drawImage(icons[index],0,0);
   portrait.animate([{transform:'scale(.64,.8) translateY(9%)'},{transform:'scale(1.065,.975)'},{transform:'scale(1)'}],{duration:245,easing:'ease-out'});
   $('seedName').textContent=seed.name;$('seedHint').textContent=seed.hint;
   $('seedDelay').textContent=Herbier.duration(seed.min);$('seedValue').textContent=seed.price;
   const net=seed.price-seed.cost;
   $('seedProfit').textContent='Net +'+net+'  ·  '+Math.round(net*60/seed.min)+' pièces/h';
   update();
 }
 function update(){
   const seed=stock[index],free=plots.empty(),balance=player.coins,lacking=seed.cost-balance;
   const filled=plots.data.beds.filter(Boolean).length;
   rows.forEach((r,i)=>{
     r.classList.toggle('poor',balance<stock[i].cost);r.classList.toggle('current',i===index);
     r.setAttribute('aria-pressed',String(i===index));
   });
   slots.forEach((s,i)=>{
     const bed=plots.data.beds[i],g=bed&&Herbier.crop(bed).grade;
     s.className=i===free?'next':bed?'filled':'';
     if(g){s.style.setProperty('--petal',g.color);s.style.setProperty('--stem',g.dark)}
   });
   $('seedWallet').lastElementChild.textContent=balance;
   ready=free!==-1&&lacking<=0;
   buy.disabled=!ready;
   buy.innerHTML=free===-1?'Jardin complet':lacking>0?'Il manque '+lacking+' '+coin:'Semer · '+seed.cost+' '+coin;
   status.innerHTML='<span></span><small></small>';
   status.firstChild.textContent=free===-1?'Plus de place':'Carré n° '+(free+1);
   status.lastChild.textContent=free===-1?'Récolte une plante':filled+' / 9 occupé'+(filled>1?'s':'');
   if(last>=0){
     const crop=Herbier.crop(plots.data.beds[last]),g=crop.grade;
     status.firstChild.textContent=g.name+' '+g.label;
     status.firstChild.style.color=g.light;
     status.lastChild.textContent='N° '+(last+1)+' · '+crop.price+' pièces';
     slots[last].animate([{transform:'scale(1.65)',background:'#ffe27c'},{transform:'scale(1)'}],{duration:446});
     status.firstChild.animate([{transform:'translateY(12px) scale(.74)'},{transform:'translateY(-2px) scale(1.05)'},{transform:'none'}],{duration:164});
   }
 }
 function submit(){
   if(cool>0)return;
   if(!ready){audio.fx('back');return}
   const i=plots.buy(stock[index].id);
   if(i<0){audio.fx('back');status.textContent='Achat impossible';return}
   age=0;last=i;cool=.284;audio.fx('gardenSow');update();
 }
 function hide(){shell.hidden=true;player=null}
 function exit(){hide();back();audio.fx('back')}
 function open(p){player=p;shell.hidden=false;cool=0;select(index,false)}
 function key(code){
   if(code==='Escape'||code==='Backspace'){exit();return}
   if(code==='ArrowUp'||code==='ArrowLeft')select(index-1);
   if(code==='ArrowDown'||code==='ArrowRight')select(index+1);
   if(/^(Digit|Numpad)[1-7]$/.test(code))select(+code.slice(-1)-1);
   if(['Space','Enter','NumpadEnter','KeyE'].includes(code))submit();
 }
 function tick(dt){
   cool=Math.max(0,cool-dt);age+=dt;
   if(last>=0&&age>3.1){last=-1;update()}
 }
 $('seedClose').onclick=exit;buy.onclick=submit;
 shell.addEventListener('contextmenu',e=>{e.preventDefault();exit()});
 return {hide,open,key,tick};
}
