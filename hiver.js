'use strict';
// Textures générées une seule fois à partir d'une graine propre à chaque surface.
// Ajouter des détails ici ne déplace ni les chalets, ni les arbres, ni les PNJ.
const AmberHiver=(()=>{
 function random(seed){
   return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 }
 function sheet(T,w,h,paint,repeat=false){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   const g=el.getContext('2d');g.imageSmoothingEnabled=false;
   paint((x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)},g);
   const tex=new T.CanvasTexture(el);
   tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;
   tex.minFilter=T.LinearMipmapLinearFilter;
   if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
   return tex;
 }
 function snow(T,terrain,base){
   const rand=random(72),pick=n=>Math.floor(rand()*n);
   const map=sheet(T,128,128,(rect)=>{
     rect(0,0,128,128,'#fffefe');
     // Petites congères en marches d'escalier avec un liseré d'ombre.
     for(let i=0;i<78;i++){
       const x=pick(128),y=pick(128),w=2+pick(6);
       rect(x,y,w,1,'#faf9fe');rect(x+1,y+1,w,1,'#f4f4fd');
       if(i%4===0)rect(x+w+1,y+2,2,1,'#f2f1fc');
     }
     for(let i=0;i<359;i++){
       const x=pick(128),y=pick(128);
       rect(x,y,1,1,i%4?'#f6f7fe':'#eeeffb');
       if(i%9===1)rect(x+1,y+1,1,1,'#f0f3ff');
     }
   },true);
   const pos=terrain.attributes.position,uv=new Float32Array(pos.count*2);
   for(let i=0;i<pos.count;i++){
     uv[i*2]=(pos.getX(i)+.29*pos.getZ(i))/8;
     uv[i*2+1]=(pos.getZ(i)-.29*pos.getX(i))/8;
   }
   terrain.setAttribute('uv',new T.BufferAttribute(uv,2));
   const mat=base.clone();mat.map=map;mat.side=T.FrontSide;
   return mat;
 }
 function knit(T,h,hem){
   const map=sheet(T,160,h,(rect)=>{
     rect(0,0,160,h,'#ffffff');
     for(let y=1;y<h;y+=4)for(let x=(y%8>4?2:0);x<160;x+=5){
       rect(x,y,1,1,'#faf3e9');rect(x+1,y+1,1,1,'#faefe5');rect(x+2,y,1,1,'#f8f2ed');
     }
     if(hem)for(let x=0;x<160;x+=5){
       rect(x,1,3,1,'#efc9ab');rect(x+1,h-3,3,1,'#f2cdb2');
       rect(x+1,h-2,2,1,'#ffefe0');
     }
   });
   return map;
 }
 function pitch(T,scene,field,z,basket){
   const rand=random(basket?11:91),pick=n=>Math.floor(rand()*n);
   const w=2*field.w,d=2*field.d,W=w*24,H=d*24;
   const map=sheet(T,W,H,(rect)=>{
     if(!basket){
       for(let i=0;i<12;i++)rect(i*60,0,60,H,i%2?'#76b453':'#63a14b');
       for(let i=0;i<12700;i++){
         const x=pick(W),y=pick(H);
         const col=i%3?'#3c60282a':'#dfff8f39';
         rect(x,y,1+pick(2),1,col);
         if(i%6===0){
           rect(x+(Math.floor(x/60)%2?1:-1),y-1,1,1,col);
           rect(x+2,y,1,1,'#ceec8896');
         }
       }
       return;
     }
     const tiles=['#166178','#19647a','#1a647b','#196177','#1a6579','#1a6279'];
     for(let y=0;y<H;y+=8){
       for(let x=-pick(46);x<W;){
         const len=51+pick(45);
         rect(x,y,len,8,tiles[pick(tiles.length)]);
         rect(x,y,len,1,'#13253c30');rect(x,y,1,8,'#17233546');
         rect(x+1,y+1,len-1,1,'#b1e6ff10');
         for(let j=0;j<7;j++)rect(x+2+pick(len-21),y+2+pick(6),3+pick(15),1,j%2?'#69bddd15':'#1c344b24');
         x+=len;
       }
     }
     for(const s of [-1,1])for(const e of [-1,1]){
       // Les flocons sont peints dans les angles, en dehors des lignes de tir.
       const x=W/2+s*(W/2-32),y=H/2+e*(H/2-24);
       for(let i=-9;i<=9;i++){
         const k=Math.abs(i);
         rect(x+i*1.5|0,y-1,1+(i%2===0?2:1),3,'#95dce659');
         rect(x-1,y+(i*1.5|0),3,2,'#95dce659');
         if(k<8){rect(x+i,y-i,2,2,'#95dce667');rect(x+i,y+i,2,2,'#95dce667')}
         if(k>=5&&k<=8)for(const side of [-1,1]){
           rect(x+i,y+side*(k-4),2,1,'#95dce659');rect(x+side*(k-4),y+i,1,2,'#95dce659');
         }
       }
     }
   });
   const surface=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map}));
   surface.rotation.x=-Math.PI*.5;surface.position.set(field.x,.0215,z);
   surface.receiveShadow=true;scene.add(surface);
 }
 function crystals(T,scene,time,resolution){
   const rand=random(167),pos=[],seeds=[];
   for(let i=0;i<660;i++){
     const a=rand()*6.283185,r=7.6+rand()*22.6,x=r*Math.sin(a),z=r*Math.cos(a);
     pos.push(x,SnowMotion.ground(x,z)+.034,z);seeds.push(rand());
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{sec:time,unit:resolution},vertexShader:`
    uniform float sec,unit;attribute float seed;varying float strength;
    void main(){
      vec4 v=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*v;
      float t=fract(seed*17.+sec*(.16+.15*seed));
      float flash=max(0.,1.-abs(t-.5)*17.);
      strength=flash*flash*smoothstep(1.0,2.4,-v.z)*(1.-smoothstep(8.,20.,-v.z));
      gl_PointSize=clamp(unit*(.033+.056*flash)/max(1.,-v.z),1.,12.);
    }`,fragmentShader:`
    varying float strength;
    void main(){
      vec2 p=abs(gl_PointCoord-.5);
      if(min(p.x,p.y)>.088 && p.x+p.y>.274)discard;
      gl_FragColor=vec4(.62,.85,1.,strength*.85);
    }`});
   const dust=new T.Points(g,mat);dust.renderOrder=2;scene.add(dust);
   return dust;
 }
 return {random,sheet,snow,knit,pitch,crystals};
})();