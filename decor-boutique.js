'use strict';
function AmberBoutiqueDecor(T,kit,outside,plaza,inside,room){
 const {group,brick:b,bead:dot,ball,cylinder:c,star,diamond,ring,line,light,glass,gold,batch,part}=kit;
 const {PI,sin,cos,hypot}=Math,sides=[-1,1];
 const cream=0xffe6af,milk=0xfff6df,wood=0x8c4537,oak=0xb7663d,bark=0x532c36,teal=0x14625d,pine=0x113f43,leaf=0x218160,
   berry=0xc02940,red=0xe94349,wine=0x811e37,brass=0xf5af3e,snow=0xfff6fe,glow=light(0xffe18e),lit=light(0xfff0ad);
 const colors=[0xd23e5c,0x71bc91,0x5086c6,0xffdb94,0x44bcbc,0xdd8247,0xb87eae];
 const labels=[],boards={},stands=[],booths=[],shelves={},pages={V:0,P:0,C:0};
 // Soft baked contact shading. No second shadow map indoors.
 const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=64;
 const brush=shadeCanvas.getContext('2d'),wash=brush.createRadialGradient(32,32,1,32,32,32);
 wash.addColorStop(0,'rgba(63,18,21,.78)');wash.addColorStop(.52,'rgba(69,23,29,.48)');wash.addColorStop(.78,'rgba(83,31,34,.18)');wash.addColorStop(1,'rgba(93,39,35,0)');
 brush.fillStyle=wash;brush.fillRect(0,0,64,64);
 const shadow=new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shadeCanvas),depthWrite:false}),plane=new T.PlaneGeometry(1,1);
 function shade(g,x,y,z,w,d){
   const f=new T.Mesh(plane,shadow);g.add(f);f.rotation.x=-PI/2;f.position.set(x,y,z);f.scale.set(w,d,1);
 }
 const angle=PI*1.5,radius=32.8,doorR=29.28,y0=SnowMotion.ground(sin(angle)*doorR,cos(angle)*doorR)-.016;
 const entry={kind:'enter',angle,x:sin(angle)*doorR,z:cos(angle)*doorR,y:y0,label:'Entrer'},exit={kind:'exit',x:0,z:12.48,y:0,label:'Sortir'};
 function lettering(g,word,x,y,z,w,h,color='#fff0c1'){
   const t=document.createElement('canvas');t.width=Math.round(48*w/h);t.height=48;
   const ctx=t.getContext('2d'),texture=new T.CanvasTexture(t);
   texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.LinearMipmapLinearFilter;
   const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,alphaTest:.35}));
   g.add(label);label.position.set(x,y,z);label.name='keep';
   function paint(s=word){
     word=s;ctx.clearRect(0,0,t.width,48);ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.font='44px Jersey, monospace';ctx.fillStyle='#522c30';ctx.fillText(word,t.width/2,27,t.width-4);
     ctx.fillStyle=color;ctx.fillText(word,t.width/2,24,t.width-4);texture.needsUpdate=true;
   }
   paint();labels.push(()=>paint());return paint;
 }
 function plaque(g,word,x,y,z,w,h){
   const f=group(g,x,y,z);
   b(f,bark,0,0,0,w+.12,h+.12,.175);b(f,brass,0,0,.079,w+.035,h+.035,.083);b(f,pine,0,0,.121,w-.066,h-.076,.069);
   for(const d of sides)star(f,glow,d*(w*.5-.27*h),0,.19,h*.158);
   return lettering(f,word,0,0,.169,w-.99*h,h*.922);
 }
 function garland(g,x,y,z,w,drop){
   const n=Math.ceil(w/.28);
   for(let j=0;j<=n;j++){
     let u=j/n,X=x+w*(u-.5),Y=y-drop*sin(PI*u);
     dot(g,j%2?teal:leaf,X,Y,z,.248,.176,.141);
     if(j%2===0)dot(g,j%6?glow:light(0xff7c60),X,Y-.101,z+.121,.066);
     if(j%7===2)dot(g,berry,X,Y+.055,z+.151,.092);
   }
   for(let d of sides)for(let k of sides)ball(g,red,x+w*.495*d+.096*k,y,z+.145,.139,.108,.073,.26*k);
 }
 function fir(g,x,y,z,s,icy=false){
   if(!icy)shade(g,x,.019,z,1.43*s,1.13*s);
   const tree=group(g,x,y,z);tree.scale.setScalar(s);
   c(tree,wood,0,.235,0,.265,.47,1.22,8);c(tree,brass,0,.413,0,.339,.067,1,8);
   for(let n=0;n<3;n++){
     c(tree,[pine,teal,leaf][n],0,.88+n*.364,0,.578-.124*n,.835,0,8);
     if(icy)c(tree,snow,0,.981+n*.368,0,.478-.113*n,.693,0,8);
   }
   for(let j=0;j<13;j++){const rad=.497-.026*j;dot(tree,j%2?glow:red,rad*sin(2.4*j),.586+.093*j,rad*cos(2.4*j),.059)}
   star(tree,glow,0,2.053,0,.181);
 }
 function hanger(g,x,y,z,s){
    const a=group(g,x,y,z);a.scale.setScalar(s);
    for(const d of sides)line(a,brass,0,.171,0,.579*d,-.162,0,.058);
    b(a,brass,0,-.17,0,1.186,.057,.063);line(a,brass,0,.171,0,0,.323,0,.056);
    line(a,brass,0,.323,0,.113,.397,0,.052);line(a,brass,.113,.397,0,.079,.505,0,.052);
    b(a,brass,-.017,.51,0,.168,.051,.056);
 }
 function door(g,x,y,z){
   const a=group(g,x,y,z);
   b(a,bark,0,1.488,0,1.988,3.051,.235);b(a,oak,0,1.434,.113,1.71,2.847,.119);
   for(let k=0;k<6;k++)b(a,glow,(k%2-.5)*.686,1.318+Math.floor(k/2)*.521,.184,.593,.426,.029);
   for(let d of sides){b(a,wood,d*.342,.583,.192,.616,.712,.047);b(a,oak,d*.342,.583,.222,.504,.581,.02)}
   b(a,brass,-.71,1.214,.265,.129,.358,.085);dot(a,gold,-.691,1.205,.327,.105);
   b(a,bark,0,.049,.21,1.987,.091,.35);
 }
 function carpet(g,x,y,z,w,d){
   const a=group(g,x,y,z);
   b(a,wine,0,0,0,w,.034,d);b(a,berry,0,.019,0,w-.141,.008,d-.111);
   for(const side of sides){
     b(a,brass,side*(w/2-.157),.026,0,.049,.009,d-.141);
     b(a,brass,0,.026,side*(d/2-.137),w-.2,.009,.042);
     for(let v=-d/2+.577;v<d/2-.221;v+=.62)b(a,0xffc767,side*(w/2-.312),.03,v,.105,.01,.105).rotation.y=PI/4;
   }
   for(let j=0;j<Math.ceil(d/2.63);j++){
     const v=(j-(Math.ceil(d/2.63)-1)/2)*2.63;
     for(let k=0;k<3;k++)b(a,[0xe7794b,wine,berry][k],0,.032+k*.005,v,.602-k*.093,.006,.602-k*.093).rotation.y=PI/4;
     star(a,cream,0,.049,v,.22).rotation.x=-PI/2;
   }
   return a;
 }
 function dress(g,id){
   const item=AmberCatalogue.byId[id],category=item.cat,unit=group(g);
   const beech=0xd0915a,amber=0xf6c48a;
   if(category==='P'){
     for(const d of sides){
       const shoe=part(item,d);unit.add(shoe);shoe.position.x=.21*d;shoe.rotation.y=.126*d;
       c(unit,beech,.21*d,.415,-.036,.092,.331,1,9);
     }
     ball(unit,amber,0,.697,0,.326,.277,.281);
     ball(unit,amber,0,1.142,0,.319,.317,.302);
   }else{
     c(unit,oak,0,.404,0,.08,.723,1,8);
     if(category==='C'){
       const cloth=part(item);unit.add(cloth);cloth.position.y=.163;
       ball(unit,amber,0,1.178,0,.365,.346,.344);
     }else{
       ball(unit,beech,0,.371,0,.338,.288,.315);
       ball(unit,amber,0,1.111,0,.557,.511,.484);
       for(const d of sides)dot(unit,beech,d*.529,1.02,0,.077,.085,.081);
       const accessory=part(item);unit.add(accessory);accessory.position.y=1.111;
     }
   }
   return unit;
 }
 function facade(){
   const g=group(outside,sin(angle)*radius,y0,cos(angle)*radius);
   g.rotation.y=angle+PI;
   const w=9.68,h=4.37,ridge=3.67,d=6.02,f=d/2;
   plaza.add(g.position.x,g.position.z,w*.5+.106,f+.325,y0-2,y0+h+.22,g.rotation.y,false,'house',ridge);
   b(g,wood,0,h/2-.872,0,w,h+1.723,d);
   b(g,teal,0,.031,0,w+.18,1.173,d+.101);b(g,bark,0,-.376,0,w+.264,.86,d+.191);
   for(let j=0;j<12;j++)b(g,cream,0,h+(j+.5)*ridge/12,0,w*(1-j/12),ridge/12+.031,d-.028);
   const tilt=Math.atan2(ridge,w*.5);
   for(let s of sides){
     let length=hypot(w*.5,ridge)+1.03;
     b(g,0x783044,s*w*.25,h+ridge*.5,0,length,.37,d+1.255,-s*tilt);
     b(g,snow,s*w*.25,h+ridge*.5+.244,0,length+.192,.338,d+1.406,-s*tilt);
     for(let j=0;j<9;j++){
       const x=(j+.406)*w/17,Y=h+ridge*(1-2*x/w)-.165;
       dot(g,j%3?glow:light(0xff8167),s*x,Y,f+.692,.087);
     }
     for(const v of sides)b(g,bark,s*(w*.5-.059),h*.482,v*(f-.012),.252,h+.284,.271);
     b(g,wood,s*2.15,5.25,f+.024,.224,2.242,.225);
     for(const v of sides){
       b(g,bark,s*(w*.5+.04),1.837,v*1.382,.159,1.635,1.43);
       b(g,glow,s*(w*.5+.135),1.837,v*1.382,.054,1.42,1.221);
       b(g,bark,s*(w*.5+.183),1.837,v*1.382,.071,1.444,.091);
       b(g,bark,s*(w*.5+.189),1.837,v*1.382,.076,.094,1.298);
     }
   }
   b(g,wood,0,6.11,f+.016,.226,3.606,.242);
   b(g,bark,0,6.426,f+.091,1.472,1.443,.169);
   for(let j of sides)for(let k of sides)b(g,glow,j*.316,6.426+k*.306,f+.186,.55,.53,.056);
   b(g,snow,0,5.689,f+.267,1.726,.149,.399);
   b(g,0x8f4a54,2.75,h+ridge-1.153,-.81,.882,2.88,.901);b(g,snow,2.75,h+ridge+.257,-.81,1.132,.231,1.15);
   b(g,pine,0,3.752,f+.044,w+.077,1.422,.206);
   plaque(g,'BOUTIQUE',0,4.876,f+.227,5.767,1.152);
   b(g,snow,0,5.527,f+.284,5.966,.143,.416);
   for(let i=-9;i<=9;i++){
     let col=i%2?cream:berry;
     b(g,col,i*.51,3.743,f+.651,.512,.127,1.592,0,.353);
     b(g,col,i*.51,3.348,f+1.376,.511,.255,.108);
     b(g,col,i*.51,3.178,f+1.376,.369,.113,.108);
   }
   for(const s of sides){
     const x=2.91*s;
     b(g,bark,x,1.784,f+.11,3.495,2.593,.32);b(g,light(0xffbb60),x,1.816,f+.278,3.25,2.33,.047);
     b(g,light(0xffd989),x,1.888,f+.314,3.067,1.913,.02);
     for(const k of sides){
       b(g,pine,x+k*1.638,1.798,f+.485,.155,2.541,.724);
       b(g,teal,x,1.784+k*1.152,f+.492,3.356,.159,.742);
     }
     b(g,gold,x,2.851,f+.818,3.246,.041,.092);b(g,snow,x,.581,f+.876,3.578,.147,.235);
     for(let j=-1;j<2;j++){
       const slot=group(g,x+j*.978,.707,f+.607);
       const id=(s===1?['P10','C15','V35']:['C08','V05','P15'])[j+1];
       c(slot,oak,0,.153,0,.437,.29+j*.076);c(slot,brass,0,.311+j*.038,0,.461,.057);
       const model=dress(slot,id);model.scale.setScalar(.776);model.position.y=.346+j*.038;model.rotation.y=-j*.28;
     }
     b(g,glass(0xffe8cb,.075),x,1.811,f+.951,3.133,2.081,.018);
     for(const u of [-.141,.089])b(g,light(0xfff7ce),x+1.059+u,2.411,f+.981,u>0?.047:.079,.591,.022,-.463);
     garland(g,x,3.091,f+.925,3.23,.155);fir(g,s*1.164,.036,f+1.125,.838,true);
     const X=s*1.164,Z=f+1.125,rot=g.rotation.y;
     plaza.add(g.position.x+X*cos(rot)+Z*sin(rot),g.position.z-X*sin(rot)+Z*cos(rot),.405,.405,y0-.336,y0+1.589,0,true,'wood');
   }
   door(g,0,0,f+.135);garland(g,0,3.145,f+.453,1.934,.087);
   carpet(g,0,.014,f+1.366,1.829,1.806).rotation.x=.18;
   batch(g);g.traverse(m=>{if(m.isInstancedMesh)m.castShadow=true});
 }
 facade();
 const collections={V:[],P:[],C:[]};
 const {rackSize,pageCount}=AmberCatalogue;
 function wrapped(f,x,z,s,colour,tape){
   const g=group(f,x,.019,z);g.scale.setScalar(s);g.rotation.y=x;
   b(g,colour,0,.29,0,.691,.542,.62);b(g,colour,0,.598,0,.739,.156,.672);
   b(g,tape,0,.342,0,.131,.682,.694);b(g,tape,0,.342,0,.754,.684,.122);
   for(const d of sides)ring(g,tape,d*.123,.752,0,.117,.037,false,7).rotation.z=d*.43;
   dot(g,tape,0,.722,0,.081);
 }
 function endDisplay(f,index){
   fir(f,0,.019,-.128,index%2?.664:.596,false);
   wrapped(f,.311,.226,.59,red,glow);wrapped(f,-.21,.354,.434,cream,berry);
 }
 const drawer=group(inside,-6.059,1.202,-8.997),chime=group(inside,-3.122,1.262,-8.652);
 let seconds=0,saleAge=2;
 function sale(){saleAge=0}
 const glints=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffe6a3,transparent:true,opacity:.63,depthWrite:false}),68);
 const pose=new T.Object3D();
 glints.frustumCulled=false;inside.add(glints);
 function page(cat,num){
   const count=pageCount(cat);
   num=(num+count)%count;
   const hist=collections[cat],items=AmberCatalogue.lists[cat];
   for(const slot of stands)if(slot.cat===cat){
     slot.item=items[num*rackSize+slot.index+1]||null;
     slot.kind=slot.item?'item':'page';
   }
   if(hist[pages[cat]])hist[pages[cat]].visible=false;
   if(!hist[num]){
     const rack=group(inside);
     for(const slot of stands){
       if(slot.cat!==cat)continue;
       const item=slot.item;
       const anchor=group(rack,slot.x,slot.y,slot.z);anchor.rotation.y=slot.rot;
       if(!item){endDisplay(anchor,slot.index);continue}
       const model=dress(anchor,item.id);model.scale.setScalar(cat==='P'?1.105:1);
       const tone=light(parseInt(AmberCatalogue.colors[item.tier].slice(1),16));
       // One luminous band on the rim, another on the top surface.
       ring(anchor,tone,0,.029,0,.767,.034,true,24);
       c(anchor,tone,0,-.088,0,.887,.061,1,16);
       for(const d of sides)diamond(anchor,tone,.243*d,-.089,.849,.049,.062,.025);
     }
     hist[num]=batch(rack);
   }
   pages[cat]=num;hist[num].visible=true;hist[num].userData.time=0;boards[cat](num);
 }
 function consoleStand(g,cat,x,z,rot){
   const f=group(g,x,0,z);f.rotation.y=rot;shade(f,.074,.016,.034,1.94,1.756);
   c(f,teal,0,.179,0,.571,.358,.88,10);c(f,brass,0,.39,0,.495,.062,1,10);
   c(f,oak,0,.909,0,.106,1.197);
   for(const y of [.507,1.078])c(f,brass,0,y,0,.143,.073,1,10);
   const casing=group(f,0,1.625,0);
   // Stepped cheeks, shoulder buttons and a back plate like a handheld console.
   for(const [w,h,z,col] of [[2.55,.986,-.062,0x55233c],[2.491,.935,.035,0xbf3451],[2.438,.863,.099,0xff796d]]){
     b(casing,col,0,0,z,w-.19,h,.132);
     b(casing,col,0,0,z,w-.075,h-.068,.132);
     b(casing,col,0,0,z,w,h-.172,.132);
   }
   for(const d of sides){
     b(casing,cream,d*.846,.49,-.003,.502,.087,.141);
     b(casing,0xd78f7c,d*.846,.454,.063,.495,.026,.076);
     b(casing,0xffca95,d*1.194,.024,.166,.024,.579,.019);
   }
   const display=document.createElement('canvas');display.width=512;display.height=158;
   const tex=new T.CanvasTexture(display);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;
   const face=new T.Mesh(new T.PlaneGeometry(2.313,.714),new T.MeshBasicMaterial({map:tex,alphaTest:.3}));
   face.position.z=.172;face.name='keep';casing.add(face);
   const paint=n=>{AmberRackArt.board(display.getContext('2d'),cat,n,shelves[cat].active);tex.needsUpdate=true};
   boards[cat]=paint;labels.push(()=>paint(pages[cat]));
   // A telescopic brass post brings the controls above Amber in third person.
   c(casing,brass,0,-1.009,0,.076,1.246,1,10);
   batch(casing);
   room.add(x,z,.682,.59,-1,1.963,rot,false,'wood');
   shelves[cat]={x,z,cat,y:0,kind:'page',panel:face,casing,rot,active:false,rise:0};
 }
 function display(g,cat,index,x,z,rot){
   const h=cat==='P'?1.015:.594;
   const slot={cat,index,x,z,y:h,rot,kind:'item'};
   stands.push(slot);
   const f=group(g,x,0,z);f.rotation.y=rot;
   shade(f,.084,.013,.081,2.973,2.749);shade(f,.035,h+.019,.069,1.513,1.107);
   c(f,bark,0,.067,0,.903,.131,1,16);c(f,pine,0,h*.5,0,.819,h-.115,1,16);
   c(f,teal,0,h*.5,0,.832,h-.235,1,16);
   c(f,brass,0,.124,0,.86,.046,1,16);c(f,brass,0,h-.096,0,.879,.091,1,16);
   c(f,0xffd691,0,h-.039,0,.841,.078,1,16);c(f,oak,0,h+.005,0,.687,.021,1,16);
   for(let j=0;j<8;j++){
     let a=j*PI/4;
     const v=group(f,.821*sin(a),h*.51,.821*cos(a));v.rotation.y=a;
     if(j%2)diamond(v,brass,0,0,0,.058,.099,.022);else star(v,brass,0,0,0,h*.206);
   }
   room.add(x,z,.783,.783,-1,h+1.527,0,true,'display');
 }
 function windowPanel(g,w=3.265){
   b(g,bark,0,2.921,0,w+.226,3.376,.123);
   b(g,light(0x525993),0,2.921,.078,w,3.17,.085);
   b(g,light(0xca91a9),0,2.269,.127,w,1.343,.021);
   b(g,light(0xb9c6eb),0,1.744,.148,w,.798,.027);
   for(let j=0;j<7;j++){
     const x=(j-3)*w*.139;
     if(j%3===0){
       for(let n=0;n<3;n++)c(g,light(n%2?0xa9d0eb:0x306575),x,2.026+n*.384,.167,.437-n*.089,.86,0,7,.035);
     }else{
       b(g,light(0x714459),x,2.183,.173,.527,.741,.023);
       b(g,glow,x,2.265,.193,.181,.205,.029);
       for(let k of sides)b(g,snow,x+k*.159,2.613,.208,.486,.069,.032,-k*.68);
     }
   }
   for(let j=0;j<29;j++)dot(g,lit,(w*.41)*sin(j*3.71),3.657+.742*sin(j*6.831),.195,.021);
   b(g,oak,0,2.907,.25,.104,3.39,.109);
   for(let k of sides)b(g,oak,0,2.96+k*.633,.25,w,.111,.109);
   b(g,wood,0,1.249,.217,w+.323,.213,.546);
   garland(g,0,4.611,.288,w,.244);
 }
 function cubbies(g,count){
   const w=count*1.059;
   b(g,wood,0,2.074,0,w,3.914,.191);
   for(let j=0;j<4;j++)b(g,oak,0,.499+j*1.161,.326,w+.142,.146,.707);
   for(let k=0;k<=count;k++)b(g,oak,k*1.059-w*.5,2.069,.328,.093,3.79,.671);
   for(let k=0;k<count;k++)for(let j=0;j<3;j++){
     const x=(k+.5)*1.059-w*.5,y=.587+j*1.161;
     if((k+j)%4===0){
       for(const s of sides){
         const m=part(AmberCatalogue.byId['P'+String(8+(k+2*j)%6).padStart(2,'0')],s);g.add(m);m.position.set(x+s*.194,y,.398);m.rotation.y=.225;
       }
     }else for(let n=0;n<2+(k+j)%3;n++){
       const col=colors[(k*2+j*4+n)%7],v=group(g,x+.032*sin(k*7+n),y+.089+n*.173,.397);
       b(v,col,0,0,0,.788,.155,.438);b(v,cream,.141,0,.224,.145,.05,.011);
     }
   }
 }
 function counter(g){
   const f=group(g,-4,0,-9.039);
   shade(f,0,.015,0,10.05,3.319);
   room.add(-4,-9.039,3.424,.663,-1,1.153);
   b(f,bark,0,.116,0,6.852,.232,1.236);b(f,pine,0,.594,0,6.625,.935,1.178);
   for(let j=-1;j<2;j++){
     b(f,brass,j*2.091,.555,.603,1.964,.642,.036);
     b(f,teal,j*2.091,.555,.624,1.9,.577,.027);
     star(f,brass,j*2.091,.555,.658,.196);
   }
   b(f,brass,0,1.012,0,6.875,.086,1.35);b(f,oak,0,1.119,0,6.926,.155,1.443);
   c(f,bark,.878,1.241,.387,.18,.081);ball(chime,gold,0,.041,0,.145,.101,.142);dot(chime,gold,0,.156,0,.038);
   drawer.rotation.y=-.24;b(drawer,wood,0,.111,.167,.864,.142,.449);b(drawer,brass,0,.111,.396,.692,.035,.038);
   for(let j=0;j<5;j++)c(drawer,gold,(j-2)*.14,.186,.234,.056,.024,1,7);
   const register=group(f,-2.059,1.202,.042);register.rotation.y=-.24;
   b(register,pine,0,.122,0,.942,.242,.674);b(register,bark,0,.105,.342,.887,.171,.035);
   b(register,teal,0,.355,-.073,.821,.266,.477);
   b(register,bark,0,.614,-.09,.76,.275,.167);b(register,light(0x92e4ac),0,.614,.01,.627,.17,.032);
   for(let n=0;n<10;n++)b(register,n===9?red:cream,.132*(n%5-2),.283,.21+Math.floor(n/5)*.084,.111,.068,.07);
   for(let j=0;j<3;j++)b(f,colors[j],2.368,1.244+j*.126,0,.865,.127,.544,.012);
   const shelves=group(g,-5.7,0,-12.52);cubbies(shelves,4);room.add(-5.7,-12.24,2.174,.419,-1,4.024);
   plaque(g,'CHEZ JACOBIN',-4,4.852,-12.2,5.503,.921);
   garland(g,-4,5.534,-12.087,7.52,.265);
   fir(g,-8.705,0,-10.294,1.831);room.add(-8.705,-10.294,.829,.829,-1,3.41,0,true);
 }
 function cabine(g,x){
   booths.push({x,y:0,z:-9.795,kind:'booth',label:'Essayer'});
   const f=group(g,x,0,-10.47);
   room.add(x,-11.157,1.552,1.305,-1,4.126);
   b(f,pine,0,2,-.701,3.105,4,1.783);
   for(const d of sides){b(f,wood,d*1.47,1.985,.5,.195,3.97,.446);b(f,brass,d*1.47,.202,.502,.221,.319,.481)}
   for(let j=-6;j<=6;j++){
     const x=j*.213;
     b(f,j%2?berry:wine,x,1.944,.429+(j%2?.087:0),.24,3.221+.061*sin(j),.177);
     b(f,j%2?0xfead4b:0xc1742c,x,.501,.537+(j%2?.087:0),.239,.065,.037);
     ring(f,brass,x,3.59,.531,.088,.021).rotation.y=PI/2;
   }
   b(f,brass,0,3.626,.503,2.974,.065,.07);
   b(f,bark,0,4,.453,3.267,.482,.724);b(f,teal,0,4,.837,3.092,.346,.081);
   hanger(f,0,3.967,.922,.736);
   for(const d of sides)star(f,glow,1.204*d,4,.945,.125);
   carpet(f,0,.032,1.85,2.517,2.372);
 }
 function build(){
   if(stands.length)return;
   const g=group(inside);
   const sun=new T.DirectionalLight(0xffe6c6,1.953);sun.position.set(-4,10,5);
   const rim=new T.DirectionalLight(0xffdbac,1.021);rim.position.set(6,5,-5);
   inside.add(sun,rim,new T.HemisphereLight(0xfff3ec,0xffc9c4,1.5));
   const floor=[0xbe7449,0xc87c51,0xc4784c,0xcc8554,0xc78152];
   b(g,0x793f35,0,-.163,0,22,.24,26);
   for(let j=0;j<42;j++)for(let k=-2;k<=2;k++)
     b(g,floor[(j*19+Math.abs(k)*2+Math.floor(j/3))%5],5.64*k+(j%3-1)*1.41,-.059,j*.624-12.792,5.615,.118,.612);
   b(g,wood,0,6.614,0,22.64,.22,26.26);
   for(const d of sides){
     room.add(d*10.963,0,.265,13.4,-1,9);room.add(0,d*12.964,11.419,.28,-1,9);
     for(let j=0;j<2;j++){
       const f=group(g,j?0:d*10.927,0,j?d*12.964:0);f.rotation.y=j?(d===1?PI:0):-d*PI/2;
       const w=j?22.477:26.3;
       b(f,0xffcc92,0,3.257,0,w,6.55,.419);
       b(f,teal,0,.626,.219,w,1.249,.164);b(f,oak,0,1.252,.308,w,.116,.204);
       b(f,pine,0,.163,.305,w,.314,.142);
       b(f,bark,0,5.869,.303,w,.302,.329);
       for(let n=-2;n<=2;n++)b(f,wood,n*4.635,3.25,.236,.258,6.5,.276);
       if(!j)for(let k=-2;k<=2;k++){
         const piece=group(f,k*4.607,0,.226);
         if(k%2===0)windowPanel(piece);else cubbies(piece,3);
       }
       if(j&&d===1){
         door(f,0,0,.321);plaque(f,'SORTIE',0,3.684,.451,2.998,.702);
         for(let s of sides){windowPanel(group(f,4.67*s,0,.241),4.1);fir(f,s*2.01,0,1.013,1.349)}
       }
     }
   }
   for(let j=-2;j<=2;j++){
     b(g,bark,0,6.284,j*4.777,21.865,.493,.385);
     for(const d of sides){
       const x=(j===-2?8.64:5.876)*d,z=j*4.777;
       b(g,bark,x,5.918,z,.052,1.251,.051);c(g,brass,x,5.403,z,.337,.221,.396,8);
       c(g,lit,x,5.123,z,.472,.409,.674,8);c(g,brass,x,4.922,z,.486,.059,1,8);
       dot(g,glow,x,4.832,z,.133);
     }
   }
   for(let j=-4;j<=4;j++)b(g,oak,j*2.438,6.425,0,.162,.178,25.9);
   for(const d of sides){
     const wall=group(g,10.295*d,0,0);wall.rotation.y=-d*PI/2;
     for(let j=-2;j<2;j++){garland(wall,j*4.697+2.349,5.603,0,4.549,.417);shade(wall,j*4.697+2.349,.014,0,8.447,3.693)}
   }
   for(let j=-1;j<=1;j++)garland(g,j*6.839,6.01,-8.983,6.761,.654);
   carpet(g,0,.022,2.535,3.202,19.653);
   counter(g);cabine(g,3.844);cabine(g,7.286);
   plaque(g,'CABINES',5.565,4.87,-10.193,4.197,.766);
   fir(g,1.041,0,-11.175,1.586);room.add(1.041,-11.175,.76,.76,-1,3.1,0,true);
   for(let j=0;j<rackSize;j++){
     display(g,'V',j,-8.581,8.122-j*2.323,PI*.424);
     display(g,'C',j,8.581,8.122-j*2.323,-PI*.424);
     display(g,'P',j,(j%2?1:-1)*3.477,5.722-3.119*Math.floor(j/2),j%2?-.642:.642);
   }
   consoleStand(g,'V',-7.335,10.154,.353);consoleStand(g,'P',-2.85,7.828,.184);consoleStand(g,'C',7.335,10.154,-.353);
   batch(g);
   for(const cat of 'VPC')page(cat,0);
   document.fonts?.ready?.then(()=>labels.forEach(fn=>fn()));
 }
 function tick(dt){
   seconds+=dt;saleAge=Math.min(2,saleAge+dt);
   const open=Math.min(1,saleAge*7.9,Math.max(0,(.859-saleAge)*4));
   drawer.position.z=-8.997+.303*open*(2-open);
   chime.rotation.z=Math.sin(saleAge*49)*.436*Math.exp(-saleAge*4);
   for(let i=0;i<glints.count;i++){
     const a=i*2.39996,u=seconds*.37+i;
     pose.position.set(9.58*Math.sin(a)+.21*Math.sin(u),.57+(i*.713+seconds*.131)%4.826,11.284*Math.cos(1.37*a)+.149*Math.cos(u));
     const r=.014*Math.max(0,Math.sin(u*2.07));
     pose.scale.set(r,r*1.67,r);pose.rotation.y=u;pose.updateMatrix();glints.setMatrixAt(i,pose.matrix);
   }
   glints.instanceMatrix.needsUpdate=true;
   for(const cat of 'VPC'){
     const sign=shelves[cat];
     if(sign.active!==!!sign.closest){
       sign.active=!!sign.closest;boards[cat](pages[cat]);
     }
     const ease=1-Math.exp(-dt*12);
     sign.rise+=((sign.closest?sign.height:0)-sign.rise)*ease;
     sign.casing.position.y=1.625+sign.rise;
     const turn=(sign.active?sign.facing:0)-sign.casing.rotation.y;
     sign.casing.rotation.y+=Math.atan2(sin(turn),cos(turn))*ease;
     const rack=collections[cat][pages[cat]];
     rack.userData.time=Math.min(1,rack.userData.time+dt*4.73);
     rack.position.y=0;
   }
 }
 document.fonts?.load?.('44px Jersey')?.then(()=>labels.forEach(fn=>fn()));
 const focus=group(inside);
 ring(focus,lit,0,.033,0,.982,.021,true,24);
 for(let i=0;i<4;i++)star(focus,glow,.989*sin(i*PI/2),.061,.989*cos(i*PI/2),.083).rotation.x=-PI/2;
 batch(focus);focus.visible=false;
 function highlight(slot,t){
   focus.visible=!!slot?.item;
   if(!focus.visible)return;
   focus.position.set(slot.x,0,slot.z);focus.rotation.y=t*.75;
   focus.scale.setScalar(1+.024*sin(t*4));
 }
 // A fluted cylinder of velvet rolls down over each display. The geometry is
 // instanced within a rack, and the same curtain is reused on every change.
 const drapes={};
 function sew(round){
   const f=group(),count=round?28:20;
   for(let j=0;j<count;j++){
     const a=round?j*2*PI/count:0,v=group(f,round?.957*sin(a):(j-9.5)*.167,0,round?.957*cos(a):0);
     v.rotation.y=a;
     const w=round?.238:.172,d=j%2?.052:0;
     b(v,j%2?0xdf203c:0xa40f32,0,-.501,d,w,1.003,.14);
     b(v,j%2?0xffbe4a:0xd98b31,0,-.941,d+.077,w,.027,.039);
     b(v,0x781532,0,-.98,d+.076,w,.037,.036);
     if(j%2)diamond(v,glow,0,-.984,d+.11,.038,.036,.031);
   }
   batch(f);return f;
 }
 function drape(cat,fraction,booth){
   const key=cat||'booth';
   if(!fraction&&!drapes[key])return;
   if(!drapes[key]){
     const row=group(inside);
     if(cat){
       const velvet=sew(true);
       for(const s of stands)if(s.cat===cat){
         const curtain=velvet.clone();curtain.position.set(s.x,s.y+2.039,s.z);row.add(curtain);
       }
     }else row.add(sew(false));
     drapes[key]=row;
   }
   const row=drapes[key];row.visible=fraction>0;
   if(!row.visible)return;
   const h=cat?2.036:2.52;
   for(const drop of row.children){
     if(!cat)drop.position.set(booth.x,2.573,booth.z+.879);
     drop.scale.y=maxDrop(fraction)*h;
   }
 }
 function maxDrop(f){return Math.max(.002,Math.min(1,f))}
 return {get saleAge(){return saleAge},angle,entry,exit,stands,booths,pages,shelves,page,build,tick,highlight,sale,drape};
}
