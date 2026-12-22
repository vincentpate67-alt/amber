'use strict';
// Le petit écran d’un meuble, le bureau plein écran et le téléphone partagent
// leurs cotations. Les mini-jeux visuels n’interviennent jamais dans le débit.
function AmberMoniteurs(T,B,accounts,renderer){
 const {sin,cos,min,max,round,floor,PI,hypot}=Math;
 const price=v=>(v/100).toFixed(2).replace('.',','),pct=v=>(v>0?'+':'')+v.toFixed(1).replace('.',',')+' %';
 const stamp=(tick,long=false)=>{
  const d=new Date(tick*accounts.market.step);
  const two=v=>String(v).padStart(2,'0');
  return (long?two(d.getDate())+'/'+two(1+d.getMonth())+'  ':'')+two(d.getHours())+':'+two(d.getMinutes())
 };
 const spans=[15,60,360,1440,10080].map(n=>n*accounts.market.minute),labels=['15 min','1 h','6 h','24 h','7 j'];
 const green='#60e5ac',red='#ff8492',white='#eaf8ff',gold='#ffd379';
 const grid=new Map();
 function text(c,s,x,y,size,color,align='left',len=600){
  c.font=size+'px Jersey,monospace';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,round(x),round(y),len);
 }
 // Le premier écran ne montre que la tendance. Prix précis, bougies et
 // extrêmes restent dans la vue détaillée, avec les mêmes points de calcul.
 function trend(c,info,opts){
  const {p,q,rows,t}=info,span=opts.span??1,entry=opts.entry;
  const w=c.canvas.width,h=c.canvas.height,paper=opts.paper;
  const comparison=opts.compare??q,ink='#422d46',accent=p===comparison?'#70788a':p>comparison?'#09866e':'#d04456';
  const low=min(q,comparison,...rows.map(v=>v.close),entry||q),high=max(q,comparison,...rows.map(v=>v.close),entry||q);
  const x0=12,x1=w-14,y0=20,y1=h-46,step=(x1-x0)/rows.length;
  const y=v=>round(y1-(y1-y0)*(v-low)/max(1,high-low)),x=i=>round(x0+step*i);
  const rect=(a,b,d,f,col)=>{c.fillStyle=col;c.fillRect(a,b,d,f)};
  c.save();
  rect(0,0,w,h,paper?'#faeabb':'#f6fff6');
  for(let i=0;i<5;i++){
   const j=round(11+(y1-y0+18)*i/4);
   rect(x0,j,x1-x0,1,paper?'#ddc796':'#cfe8e1')
  }
  for(const k of [0,.5,1]){
   const u=round(x0+(x1-x0)*k);
   rect(u,10,1,y1-1,paper?'#ddc796':'#cfe8e1');
   const tick=t-(opts.duration??spans[span])*(1-k);
   const name=span===4?stamp(tick,true).slice(0,5):stamp(tick);
   text(c,k===1&&!paper?'Maintenant':name,u,h-17,20,paper?'#825441':'#496379',k===0?'left':k===1?'right':'center',w*.3)
  }
  const news=opts.event!=null&&opts.event<=t;
  const cut=news?round(x1-(t-opts.event)*(x1-x0)/(opts.duration??spans[span])):x0;
  // La période avant l'annonce reste grisée. Le segment en couleur commence
  // au dernier prix connu avant la dépêche, même si la vue est sous-échantillonnée.
  function trace(start,finish,color){
   const shade=c.createLinearGradient(0,y0,0,y1);
   shade.addColorStop(0,color+'55');shade.addColorStop(1,color+'08');
   c.beginPath();c.moveTo(start,y(start===x0?q:comparison));
   rows.forEach((v,k)=>{
    const u=x(k+1);
    if(u>start&&u<=finish&&(!news||finish===x1||u<cut))c.lineTo(u,y(v.close))
   });
   if(finish!==x1)c.lineTo(finish,y(comparison));
   c.lineJoin='round';c.lineWidth=4;c.strokeStyle=color;c.stroke();
   c.lineTo(finish,y1+9);c.lineTo(start,y1+9);c.closePath();c.fillStyle=shade;c.fill()
  }
  if(news&&cut>x0){
   trace(x0,cut,'#958687');
   if(cut<x1)trace(cut,x1,accent);
   for(let k=9;k<y1+12;k+=8)rect(cut-1,k,2,5,'#915030');
   const left=min(x1-83,max(x0,cut-39)),top=y(comparison)<(y1+y0)/2?y1-15:5;
   rect(left,top,83,22,'#744331');
   text(c,'Parution',left+41,top+11,19,white,'center',80);
   rect(cut-4,y(comparison)-4,8,8,'#744331');
  }else trace(x0,x1,accent);
  if(entry){
   for(let j=x0;j<x1;j+=10)rect(j,y(entry)-1,6,3,'#b97918');
   rect(x0,y(entry)-12,107,24,'#ffdf87');
   text(c,'Achat  '+price(entry),x0+5,y(entry),19,ink,'left',97)
  }
  rect(x1-6,y(p)-6,12,12,accent);rect(x1-3,y(p)-3,6,6,'#fffdeb');
  if(opts.hover>=0){
   const k=min(rows.length-1,max(0,round((opts.hover*w-x0)/step)-1)),u=x(k+1),r=rows[k];
   const a=min(w-141,max(5,u-68)),b=y(r.close)<h*.5?y(r.close)+13:y(r.close)-44;
   rect(u,9,2,y1,ink+'65');rect(u-4,y(r.close)-4,9,9,ink);
   rect(a,b,136,30,ink);text(c,stamp(r.tick,span>2)+'   '+price(r.close),a+68,b+15,20,white,'center',126)
  }
  c.restore()
 }
 function graph(c,i,opts={}){
  const {span=1,candle=false,entry=0,side=1,mini=false,hover=-1}=opts;
  const w=c.canvas.width,h=c.canvas.height,M=accounts.market,t=opts.end??accounts.tick(),key=i+'-'+span+'-'+mini+'-'+(opts.end!==undefined)+'-'+(opts.duration||0);
  let info=grid.get(key);
  if(!info||info.t!==t||info.M!==M){
   const rows=M.chart(i,t,opts.duration??spans[span],mini?40:60);
   const p=rows[rows.length-1].close,q=rows[0].open;
   info={t,M,p,q,rows,pct:M.change(p,q),news:M.news(t,18,i).filter(n=>n.tick>t-spans[span])};
   grid.set(key,info)
  }
  if(opts.simple){trend(c,info,opts);return info}
  const {p,q,rows,news}=info,z=mini?12:w<400?15:19;
  const rect=(x,y,r,d,color)=>{c.fillStyle=color;c.fillRect(round(x),round(y),round(r),round(d))};
  const m=mini?4:9,bottom=h-(mini?5:z+6),right=w-(mini?5:z*3.47);
  const step=(right-m)/rows.length;
  let lo=min(...rows.map(b=>b.low),entry||p),hi=max(...rows.map(b=>b.high),entry||p);
  const pad=max(1,(hi-lo)*.116);lo-=pad;hi+=pad;
  const Y=v=>round(bottom-(v-lo)/(hi-lo)*(bottom-m)),X=k=>round(m+step*(k+.5));
  const color=p>=q?green:red;
  rect(0,0,w,h,'#0e2035');
  if(entry){
   rect(m,m,right-m,Y(entry)-m,side>0?'#103d40':'#482637');rect(m,Y(entry),right-m,bottom-Y(entry),side>0?'#482637':'#103d40')
  }
  for(let j=0;j<=4;j++){
   const y=m+(bottom-m)*j/4,v=hi-(hi-lo)*j/4;
   rect(m,y,right-m,1,'#365067');
   if(!mini&&Math.abs(Y(p)-y)>z)text(c,price(round(v)),w-3,y,z-2,'#90aeca','right',w-right-7);
  }
  for(let j=0;j<=6;j++)rect(m+(right-m)*j/6,m,1,bottom-m,'#28435b');
  if(!mini){
   for(const j of [0,1,2]){
    const tick=t-spans[span]*(1-j/2),x=m+(right-m)*j/2;
    text(c,stamp(tick,span>=3),x,h-z*.55,z-2,'#a8c9dd',['left','center','right'][j],(right-m)/3-2);
   }
   if(opts.events!==false)for(const n of news){
    const x=right-(t-n.tick)/spans[span]*(right-m),fill=n.move<0?red:n.move>0?green:'#89919d';
    rect(x-3,bottom-5,7,5,fill);rect(x-1,bottom-8,3,3,fill);
   }
  }
  if(candle){
   rows.forEach(({open,close,low,high},n)=>{
    const x=X(n),top=Y(high),bar=close>=open?green:red,width=max(1,floor(step*.75));
    rect(x,top,1,max(1,Y(low)-top),bar);rect(x-floor(width/2),Y(max(open,close)),width,max(1,Math.abs(Y(open)-Y(close))),bar)
   })
  }else{
   const grad=c.createLinearGradient(0,m,0,bottom);
   grad.addColorStop(0,color+'65');grad.addColorStop(1,color+'00');
   c.lineWidth=mini?2:3;c.lineJoin='round';c.beginPath();c.moveTo(m,Y(q));
   rows.forEach((v,n)=>c.lineTo(X(n),Y(v.close)));
   c.lineTo(right,Y(p));c.strokeStyle=color;c.stroke();c.lineTo(right,bottom);c.lineTo(m,bottom);c.closePath();c.fillStyle=grad;c.fill();
  }
  function guide(v,col,caption){
   const y=Y(v);
   for(let x=m;x<right;x+=7)rect(x,y,4,1,col);
   if(!mini){
    if(caption){
     rect(m,y-.56*z,5.51*z,z+2,'#674724');text(c,'Entrée  '+price(v),m+4,y,z-1,col,'left',5*z);
    }else{
     rect(right,y-z*.54,w-right,z+1,col);text(c,price(v),w-3,y+1,z,'#0d2032','right',w-right-6);
    }
   }
  }
  if(entry)guide(entry,gold,true);guide(p,color,false);
  if(opts.event&&opts.event>=t-spans[span]&&opts.event<=t){
   const x=right-(t-opts.event)/spans[span]*(right-m),y=Y(M.price(i,opts.event));
   for(let j=m;j<bottom;j+=5)rect(x,j,1,3,gold);
   rect(x-4,y-4,9,9,'#122136');rect(x-2,y-2,5,5,gold)
  }
  if(!mini&&hover>=0&&hover<=1){
   const k=max(0,min(rows.length-1,floor((hover*w-m)/step))),x=X(k),row=rows[k];
   rect(x,m,1,bottom-m,white);rect(x-3,Y(row.close)-3,7,7,white);
   const left=x>right*.55?m+2:right-8*z-2;
   rect(left,m,z*8,2.4*z,'#081224ed');
   text(c,stamp(row.tick,span>2)+'  '+price(row.close),left+6,m+.69*z,z,white,'left',7.4*z);
   text(c,price(row.low)+' – '+price(row.high),left+6,m+1.74*z,z-2,gold,'left',7.4*z)
  }
  return info
 }
 // Les poses du fond de Smooth Operator sont échantillonnées sur le modèle
 // articulé lui-même. Une seule lecture GPU par nouvelle pose, puis réutilisation.
 let dancer,stage,cam,target,pixels;
 const danceFrames=[],size=156;
 function dance(t){
  const frame=floor((t%1)*24);
  if(danceFrames[frame])return danceFrames[frame];
  if(!stage){
   stage=new T.Scene();cam=new T.OrthographicCamera(-1.51,1.51,1.51,-1.51,.1,10);
   cam.position.set(0,1.39,5);cam.lookAt(0,1.29,0);
   const key=new T.DirectionalLight(0xffead9,2.336);key.position.set(3,5,4);
   stage.add(new T.HemisphereLight(0xfffafa,0xc0adff,1.883),key);
   dancer=AmberTailleur(T,B,stage,false);
   target=new T.WebGLRenderTarget(size,size,{colorSpace:T.SRGBColorSpace});pixels=new Uint8Array(size*size*4);
  }
  dancer.pose(frame/24,{dance:1});dancer.root.rotation.y=sin(frame*PI/12)*.264;
  const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),col=renderer.getClearColor(new T.Color());
  try{
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(stage,cam);
   renderer.readRenderTargetPixels(target,0,0,size,size,pixels)
  }finally{renderer.setRenderTarget(old);renderer.setClearColor(col,alpha)}
  const cv=document.createElement('canvas');cv.width=cv.height=size;
  const c=cv.getContext('2d'),img=c.createImageData(size,size);
  for(let j=0;j<size;j++)img.data.set(pixels.subarray(j*size*4,(j+1)*size*4),(size-1-j)*size*4);
  c.putImageData(img,0,0);danceFrames[frame]=cv;
  if(danceFrames.filter(Boolean).length===24){target.dispose();pixels=null}
  return cv
 }
 const colorSet=['#ef477e','#62e7ea','#ffc742','#91ed78','#ba8df8'];
 const rebounds=AmberRebonds();
 function run(c,j,t,tint='#ffce6c',burst=0,channel=c.canvas){
  c.save();c.imageSmoothingEnabled=false;
  if(j<2){
   const w=c.canvas.width,h=c.canvas.height,unit=min(w/320,h/174);
   c.fillStyle=j?'#0e1030':'#2a1b40';c.fillRect(0,0,w,h);
   c.translate((w-unit*320)*.5,(h-unit*174)*.5);c.scale(unit,unit);
  }else c.scale(c.canvas.width/320,c.canvas.height/174);
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))};
  const dot=(x,y,d,col)=>{c.fillStyle=col;c.beginPath();c.arc(round(x),round(y),d,0,2*PI);c.fill()};
  const hue=i=>i?colorSet[i%5]:tint;
  const cols=['#182345','#191534','#211744'];
  r(0,0,320,174,cols[j]);
  const label=(s,x,y,sz,col,align='left',len=160)=>text(c,s,x,y,sz,col,align,len);
  if(j<2)rebounds(channel,c,j,t,r,label,dot);
  else{
   for(let i=0;i<20;i++)r(0,i*7,320,7,'hsl('+(243+i*3)+' 55% '+(16+i*1.32)+'%)');
   for(let k=-2;k<=2;k++){
    c.beginPath();c.moveTo(160+k*77,0);c.lineTo(120+k*66+sin(t*3+k)*52,142);c.lineTo(188+k*66+sin(t*3+k)*52,142);c.fillStyle='#ffde9e28';c.fill()
   }
   for(let j=0;j<24;j++){
    const v=j*127%317,y=j*79%133;
    r(v-1,y,3,1,gold);if(sin(t*4+j)>.52)r(v,y-2,1,5,white);
   }
   for(let y=0;y<6;y++)for(let k=-6;k<=6;k++){
    const w=29+y*3;r(160+k*w,128+y*6+y*y, w-2,5+y*2,(k+y+floor(t*4))%3?'#462462':'#a44b89');
   }
   c.drawImage(dance(t*.929),76,-1,168,168);
   for(const s of [-1,1])for(let k=0;k<6;k++){
    const y=9+((t*61+23*k)%147),x=160+s*(110+25*sin(.034*y+3*t));
    dot(x,y,5,hue(k));dot(x-1,y-2,1.6,white)
   }
   label('×2',309,16,22,gold,'right')
  }
  if(burst>0){
   const u=1-burst;
   for(let k=0;k<29;k++)r(160+176*u*sin(k*7.9),87+111*u*cos(k*7.9)+u*u*12,4,3,hue(k))
  }
  c.restore()
 }
 return {graph,run,price,pct,stamp,spans,labels,text}
}
