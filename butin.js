'use strict';
// L'éjection est purement visuelle. La transaction dépose tout sur le sol
// avant la première étincelle, même si on ferme l'onglet pendant le lancer.
function AmberButin(T,B,hall,camera,quest,cash,toys,audio,hooks){
 const {sin,cos,hypot,PI,max,min,abs}=Math;
 const {damp,clamp}=SnowMotion, ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const root=B.group(hall.root),chest=hall.chest,sparks=hall.sparks,point=new T.Vector3();
 const spots=[[.74,3.66],[3.43,2.43],[1.98,3.8],[-.62,3.76],[3.38,3.87],
  [-2.034,3.91],[1.99,2.39],[-3.423,2.45],[-3.416,3.83],[4.734,3.92],
  [-3.02,5.42],[-1.59,5.42],[-.14,5.42],[1.3,5.42],[-3.29,6.91],[-1.87,6.91],
  [-.44,6.91],[1,6.91],[2.43,6.91],[3.88,6.91]];
 const models=new Map(),nodes=[],flares=[];
 const popup=document.createElement('div');popup.hidden=true;
 popup.id='dropCard';
 popup.innerHTML='<div><small></small><b></b><span><i class="orGrotte"></i> <em></em></span><footer><button><kbd>E</kbd> Vendre</button><button hidden><kbd>F</kbd> Garder</button></footer></div>';
 document.body.append(popup);
 const [sell,keep]=popup.querySelectorAll('button');
 for(const b of [sell,keep]){
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=e=>{e.preventDefault();e.stopPropagation();if(active)take(active,b===keep)};
 }
 let selected=null,active=null,time=0,shine=0,opening=0,pulse=0,tone=0,guard=0;
 const flash=B.group(chest,0,.83,0);
 for(let i=0;i<13;i++){
  const a=i*PI*2/13,g=B.group(flash);
  g.rotation.y=a;
  const ray=B.facet(g,B.mat(i%3?0xffde60:0xfffdd4,false),.26,.65,0,.04,1.3,.063,'gem');
  ray.rotation.z=-.49;flares.push(ray);
 }
 const ring=B.band(chest,B.mat(0xffe391,false),0,.84,0,1,.053);
 const ring2=B.band(chest,B.mat(0xfffaf0,false),0,.96,0,1,.026);
 const coneGeo=new T.CylinderGeometry(.132,.223,1,7,1,true);
 const nebula=new T.CylinderGeometry(.119,.238,1,8,7,true);
 const palette=[0x5548ff,0xa270ff,0xf387ed,0x846aff,0x41e1ff,0xb6fcff,0x5c71ff,0xc17aff].map(c=>new T.Color(c));
 const rgb=[];
 for(let i=0;i<nebula.attributes.position.count;i++)palette[Math.floor(i/9)].toArray(rgb,i*3);
 nebula.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 // Une seule copie des géométries d'un objet, même s'il est obtenu plusieurs fois.
 function node(slot){
  const [x,z]=spots[slot],g=B.group(root),body=B.group(g),pool=B.group(root,x,.111,z);
  const beam=new T.Mesh(coneGeo,new T.MeshBasicMaterial({transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending}));
  pool.add(beam);
  const base=B.band(pool,0xffffff,0,0,0,.43,.048,0,2*PI,10);
  base.material=base.material.clone();
  const halo=B.pool(pool,0,.023,0,1.59,1.59,0xffddaa,.6,true,true);
  const edges=B.group(pool);
  for(let i=0;i<4;i++){
   const a=i*PI/2;
   B.box(edges,B.mat(0xfff8d3,false),.51*sin(a),.019,.51*cos(a),.08,.034,.08).rotation.y=.785;
  }
  g.visible=pool.visible=false;
  return {x,z,slot,g,body,pool,base,halo,beam,edges,focus:0,id:-1,color:0,age:1.9,spin:slot*1.72,fly:0,ring:0,rise:1};
 }
 function load(v,id,age=1.9){
  v.fly=0;v.age=age;v.focus=v.ring=0;v.rise=1;v.thrown=v.landed=age>1.3;
  v.g.visible=v.pool.visible=false;
  if(v.id===id)return;
  v.id=id;v.body.clear();
  if(id<0)return;
  const item=AmberJeux.items[id];
  if(!models.has(id))models.set(id,toys.model(item));
  v.body.add(models.get(id).clone());
  v.tier=item.tier;v.color=parseInt(item.color.slice(1),16);
  for(const m of [v.base,v.beam,v.halo])m.material.color.setHex(v.color);
  v.beam.geometry=v.tier===6?nebula:coneGeo;
  if(v.beam.material.vertexColors!==(v.tier===6)){
   v.beam.material.vertexColors=v.tier===6;v.beam.material.needsUpdate=true
  }
  if(v.tier===6)v.beam.material.color.setHex(0xffffff);
 }
 function at(slot){return quest.data.drops.find(o=>o.slot===slot)}
 function sync(){
  for(const s of quest.data.drops)if(s.slot<spots.length)nodes[s.slot]??=node(s.slot);
  for(const v of nodes)if(v)load(v,at(v.slot)?.toy??-1);
  shine=opening=guard=pulse=0;time=0;hide();
 }
 function hide(){active=selected=null;popup.classList.remove('here');popup.hidden=true}
 function release(){
  if(opening>0)return;
  const first=quest.data.prizes[0];if(!first)return;
  // Les lots très anciens restent accessibles sous les nouveaux arrivés.
  const order=spots.map((_,i)=>i);
  const counts=order.map(()=>0);
  for(const d of quest.data.drops)if(d.slot<counts.length)counts[d.slot]++;
  order.sort((a,b)=>counts[a]-counts[b]);
  const slots=order.slice(0,first.items.length);
  if(!quest.scatter(slots)){hooks.toast(quest.error);return}
  let delay=.484;
  slots.forEach((s,i)=>{
   const v=nodes[s]??=node(s);
   load(v,first.items[i],-delay);delay+=.202+.021*v.tier+(i===slots.length-2?.178:0);
  });
  time=0;opening=delay+1.12;guard=.79;shine=0;
  tone=AmberJeux.items[first.items.at(-1)].tier;
  audio.fx('chestOpen');audio.fx('sparkLock',tone);
 }
 function nearest(p){
  if(p.y>1.59||p.dash||p.smash)return null;
  let best=null,limit=1.23;
  for(const v of nodes){
   if(!v||v.id<0||!v.landed||v.fly||v.rise<.75)continue;
   const d=hypot(v.x-p.x,v.z-p.z)-(v===selected?.115:0);
   if(d<limit){best=v;limit=d}
  }
  // Il reste toujours possible de rouvrir le coffre depuis sa face avant.
  return quest.data.prizes.length&&!opening&&hypot(p.x-chest.position.x,p.z-chest.position.z)<limit+.04?null:best;
 }
 function take(v,save){
  if(!v||v.fly||!v.landed||guard>0)return;
  if(save&&!cash.data.installed)return;
  if(!quest.claim(v.slot,save)){if(quest.error)hooks.toast(quest.error);return}
  guard=.28;v.fly=.001;
  audio.fx(save?'stow':'lootSell',v.tier);
  sparks.burst(v.x,.81,v.z,save?v.color:0xffcd39,16,2.85);
  active=selected=null;popup.classList.remove('here');
 }
 function select(p,enabled){
  selected=enabled?nearest(p):null;
  if(selected!==active){
   active=selected;
   popup.classList.toggle('here',!!active);
   if(active){
    const it=AmberJeux.items[active.id];
    popup.style.setProperty('--loot',it.color);popup.classList.toggle('celestial',it.tier===6);
    popup.querySelector('b').textContent=it.name;
    popup.querySelector('em').textContent=it.price;
    const count=quest.data.drops.filter(d=>d.slot===active.slot).length;
    popup.querySelector('small').textContent=it.label+(count>1?'   ·   pile × '+count:'');
    keep.hidden=!cash.data.installed;
    audio.fx('lootTick',it.tier);
    active.ring=1;
    popup.firstChild.animate?.([{transform:'scale(.81) translateY(10px)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:224});
   }
  }
  if(!active)return false;
  const v=active;
  camera.updateMatrixWorld();
  point.set(v.g.position.x,max(1.51,v.g.position.y+.66),v.g.position.z).project(camera);
  const behind=point.z>1||point.z< -1||hooks.camera().fps&&hypot(v.x-p.x,v.z-p.z)<.631;
  // En vue subjective, le pied du personnage peut couvrir l'objet.
  const x=behind?.5:clamp(.5+point.x*.5,.13,.87),y=behind?.74:clamp(.5-point.y*.5,.29,.86);
  popup.hidden=false;
  popup.style.left=clamp(x*innerWidth,min(130,innerWidth/2),max(innerWidth/2,innerWidth-130))+'px';
  popup.style.top=y*100+'%';return true;
 }
 function tick(p,t,dt){
  guard=max(0,guard-dt);opening=max(0,opening-dt);time+=dt;
  const open=opening>0,lid=open&&time>.25;
  hall.chestOpen=lid;
  hall.chestColor=[0x69d1ff,0xb68aff,0xff79bb,0xff6758,0xffd555,0x98fff2,0x8c9fff][tone];
  if(open&&time<.25)chest.position.y=.053*abs(sin(time*56));
  else chest.position.y=0;
  if(lid&&shine===0){
   shine=1;sparks.burst(chest.position.x,1,chest.position.z,hall.chestColor,43,5.04);
   hooks.shake(.284);audio.fx('treasure',Math.min(5,tone));
  }
  flash.visible=ring.visible=ring2.visible=lid&&time<1.38;
  if(flash.visible){
   const u=clamp((time-.25)/1.13,0,1);
   flash.scale.setScalar(.06+ease(u*4)*(1-u)*1.22);flash.rotation.y=t*3.1;
   flares.forEach((r,i)=>{r.scale.y=1.27+.63*cos(t*13+i*3)});
   ring.scale.setScalar(.22+ease(u)*1.9);ring.position.y=.83+u*1.98;
   ring2.scale.setScalar(.21+ease(u)*1.38);ring2.position.y=.82+u*2.52;
  }
  pulse-=dt;
  for(const v of nodes){
   if(!v||v.id<0)continue;
   const a=v.age+=dt;if(a<0)continue;
   v.g.visible=true;
   const u=min(1,a/.641),bounce=max(0,a-.641);
   if(!v.thrown){
    v.thrown=true;audio.fx('lootArc',v.tier,(v.x-1)*.19);
    sparks.burst(chest.position.x,1.29,chest.position.z+.08,v.color,9,2.6);
   }
   if(u===1&&!v.landed){
    v.landed=true;v.ring=1;sparks.burst(v.x,.211,v.z,v.color,13+v.tier*3,2.32);
    audio.fx('lootLand',v.tier,(v.x-1)*.19);
   }
   const focus=v.focus=damp(v.focus,+(selected===v),12,dt),k=t*2.52+v.slot;
   v.rise=min(1,v.rise+dt*4.9);
   const height=.69+focus*.205+.073*sin(k)+abs(sin(bounce*14))*Math.exp(-bounce*6)*.423;
   const arc=4*u*(1-u),offset=.34*(v.slot%2?1:-1)*arc;
   const origin=chest.position;
   let x=origin.x+(v.x-origin.x)*u+offset,z=origin.z+(v.z-origin.z)*u;
   let y=1.024+(height-1.024)*u+arc*(1.64+.115*v.tier);
   let scale=.471*(1+focus*.113)*(.316+.684*ease(a*4.1))*ease(v.rise);
   if(v.fly){
    v.fly+=dt;const q=ease(v.fly/.346);
    x+=(p.x-x)*q;z+=(p.z-z)*q;y+=(p.y+1.041-y)*q+.45*sin(q*PI);scale*=1-q;
    if(q===1){
     load(v,at(v.slot)?.toy??-1);v.rise=0;
     v.g.visible=v.pool.visible=false;continue;
    }
   }
   // Après le rebond, le socle est l'ancrage en X/Z. La proximité ne
   // change que le flottement et la vitesse de rotation, jamais le côté.
   v.g.position.set(x,y,z);v.g.scale.setScalar(scale);
   v.spin=(v.spin+dt*(.933-.624*focus))%(2*PI);
   v.body.rotation.y=v.spin;
   v.body.rotation.z=.097*sin(k)+PI*2*(1-u)+v.fly*17;
   v.g.rotation.x=(1-u)*PI*2;
   v.pool.visible=u===1&&!v.fly;
   v.ring=max(0,v.ring-dt*2.552);v.pool.scale.setScalar(.96+.178*focus+.281*v.ring);
   v.edges.rotation.y+=dt*(.733+.665*focus);
   const h=1.571+.246*v.tier+.342*focus+.084*sin(k);
   v.beam.position.y=h*.5;v.beam.scale.y=h;
   if(v.tier===6){
    const phi=(t*1.55+v.slot)%8,j=Math.floor(phi);
    v.base.material.color.copy(palette[j]).lerp(palette[(j+1)%8],phi-j);
    v.halo.material.color.copy(palette[(j+2)%8]).lerp(palette[(j+3)%8],phi-j);
   }
   if(v.tier===6&&pulse<=0){
    const phi=4.454*t,r=.52+.074*sin(t*4);
    for(const s of [-1,1])sparks.bit(x+s*r*cos(phi),y+.173*sin(phi),z+s*r*sin(phi),s>0?0xf19fff:0x9ffffc,
     -s*.582*sin(phi),.968,s*.582*cos(phi),.069,.626,.174)
   }
   v.beam.material.opacity=(v.tier===6?.527:.173)+.071*focus+.168*v.ring;
   if(pulse<=0&&(u<1||v.tier>1||focus>.1||Math.random()<.48)){
    const c=t*4.62+v.slot*3.58;
    sparks.bit(x+.34*sin(c),u<1?y:.193,z+.34*cos(c),v.color,0,1.34+.1*v.tier,0,.049,u<1?.37:.817,.331);
   }
  }
  if(pulse<=0)pulse=.069;
 }
 return {release,nearest,take,select,tick,sync,hide,get guard(){return guard>0},get opening(){return opening>0}};
}
