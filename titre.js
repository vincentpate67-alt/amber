'use strict';
// Preserve the cut-out pixel edge when the glint crosses the lettering.
(()=>{
 const brand=document.getElementById('wordmark'),image=brand.querySelector('img'),
   effects=document.getElementById('glint'),ctx=effects.getContext('2d'),
   container=document.getElementById('twinkles');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let dirty=true,ratio=0,painted=false,wasStatic=false;
 function invalidate(){dirty=true}
 window.addEventListener('resize',invalidate);
 if(window.ResizeObserver)new ResizeObserver(invalidate).observe(brand);
 function fit(dpr){
   const box=brand.getBoundingClientRect();
   if(!box.width||!box.height)return false;
   ratio=dpr;
   const pixels=x=>Math.round(x*dpr);
   const w=Math.max(1,pixels(box.width)),h=Math.max(1,pixels(box.height));
   if(effects.width!==w)effects.width=w;
   if(effects.height!==h)effects.height=h;
   // Match physical pixels at any browser zoom. Don't resample a rotated layer twice.
   effects.style.width=w/dpr+'px';effects.style.height=h/dpr+'px';
   effects.style.left=pixels(box.left)/dpr-box.left+'px';
   effects.style.top=pixels(box.top)/dpr-box.top+'px';
   ctx.imageSmoothingEnabled=false;dirty=false;
   return true;
 }
 const motes=[[-3,39,5.6],[5,18,3.8],[13,90,4.2],[32,11,3.3],[62,84,3.8],[86,11,4.4],[99,34,5.3],[104,60,2.4],[93,88,4.7]];
 for(const [j,[x,y,size]] of motes.entries()){
    const s=document.createElement('i');s.className='twinkle';
    s.style.cssText='left:'+x+'%;top:'+y+'%;width:'+size+'%;animation-delay:-'+(j*.73)+'s;animation-duration:'+(1.6+(j%4)*.43)+'s;';
    container.appendChild(s);
 }
 const banks=[[15,14,1],[18,15,-1],[49,16,1],[52,16,-1],[71,19,1],[86,19,1],[89,19,-1]];
 for(let j=0;j<20;j++){
    const [x,y,sign]=banks[j%banks.length];
    const s=document.createElement('i');
    s.className='powder';
    s.style.cssText='left:'+(x+(j%3)*1.3)+'%;top:'+y+'%;--sx:'+sign*2.7+'vw;animation-duration:'+(3.8+j%4*.55)+'s;animation-delay:-'+(j*.87)+'s;width:'+(j%3*.38+.54)+'%;';
    container.appendChild(s);
 }
 function draw(now){
   requestAnimationFrame(draw);
   if(document.body.dataset.mode!=='title'||!image.complete||!image.naturalWidth){dirty=true;return}
   const dpr=window.devicePixelRatio||1;
   const f=((now+4050)%5450)/790;
   const off=document.body.classList.contains('fx-off');
   const still=off||reduced.matches,glint=!off&&f<=1;
   if(dirty||dpr!==ratio){if(!fit(dpr))return}
   else if(still&&!glint&&wasStatic)return;
   wasStatic=still&&!glint;
   const W=effects.width,H=effects.height;
   const phase=still?0:(1-Math.cos(now*2*Math.PI/4500))*.5;
   const angle=still?0:(-1.3+1.8*phase)*Math.PI/180;
   const lift=Math.round(6*ratio*phase);
   ctx.clearRect(0,0,W,H);ctx.save();
   ctx.translate(W/2,H/2-lift);ctx.rotate(angle);ctx.translate(-W/2,-H/2);
   ctx.drawImage(image,0,0,W,H);
   if(glint){
     // The original alpha is the mask. Only the sheen changes, never the PNG.
     ctx.globalCompositeOperation='source-atop';ctx.scale(W/684,H/226);
     ctx.translate(f*(684+264)-110,0);ctx.transform(1,0,-.43,1,0,0);
     const band=ctx.createLinearGradient(-57,0,68,0);
     for(const [x,c] of [[0,0],[.24,.14],[.34,.66],[.5,.9],[.62,.49],[.68,.04],[.74,.07],[.8,.47],[.85,.22],[1,0]])band.addColorStop(x,'rgba(255,255,255,'+c+')');
     ctx.fillStyle=band;ctx.fillRect(-1200,0,2400,226);
   }
   ctx.restore();
   container.style.transform=still?'none':'translateY('+(-lift/ratio)+'px) rotate('+angle+'rad)';
   if(!painted){brand.classList.add('sharp');painted=true}
 }
 requestAnimationFrame(draw);
})();
