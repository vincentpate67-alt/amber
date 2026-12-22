'use strict';
// Le bassin tient en une seule passe. Les rayons des reflets coupent les
// quatre façades du salon et les ondes restent à leur point d'origine.
function AmberEau(T,scene,x,y,z,w,d){
 const rings=Array.from({length:5},()=>new T.Vector3(0,0,9));
 const uniforms={
  clock:{value:0},waves:{value:rings},halfSize:{value:new T.Vector2(w*.5,d*.5)},
  baigneur:{value:new T.Vector3()},canard:{value:new T.Vector2()}
 };
 const surface=new T.Mesh(new T.PlaneGeometry(w,d+.16,32,64).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,
  vertexShader:`
   varying vec3 world;
   varying vec2 point;
   varying float crete;
   uniform float clock;
   uniform vec3 waves[5];
   void main(){
    point=position.xz;
    float t=clock;
    crete=0.;
    for(int i=0;i<5;i++){
      float age=waves[i].z;
      float delta=length(point-waves[i].xy)-.47-1.08*age;
      crete+=max(0.,1.-age*.67)*exp(-37.*delta*delta)*(1.-22.*delta*delta);
    }
    float h=.009*sin(point.x*5.2+t*1.93)+.011*sin(point.y*4.73-t*2.)+.039*crete;
    world=(modelMatrix*vec4(position.x,h,position.z,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`
   varying vec3 world;
   varying vec2 point;
   varying float crete;
   uniform float clock;
   uniform vec2 halfSize;
   uniform vec3 baigneur;
   uniform vec2 canard;
   float pulse(float r,float frequency){
    return smoothstep(.83,1.,sin(frequency*r-clock*5.));
   }
   void main(){
    vec2 p=floor(point*43.+.5)/43.;
    vec2 toEdge=halfSize-abs(p);
    float edge=min(toEdge.x,toEdge.y);
    float t=clock;
    float a=sin(dot(p,vec2(4.,8.))-t*1.85);
    float b=cos(dot(p,vec2(9.2,-4.))+t*1.35);
    float c=sin(19.*p.y+3.*a+t*2.)*cos(11.*p.x+2.*b);
    vec2 gradient=vec2(.078*b+.036*a+.028*c,.092*a-.042*b+.063*c);
    // Mosaïque réfractée sous la surface et filets de lumière sur les joints.
    vec2 q=3.35*(p+gradient*.79);
    vec2 cell=floor(q);
    float shade=fract(dot(cell,vec2(.7273,.1231)));
    vec2 seam=step(vec2(.955),fract(q));
    float light=smoothstep(.03,1.15,edge);
    vec3 col=mix(vec3(.09,.47,.69),vec3(.09,.77,.78),.46+.33*shade-.37*light);
    col+=.064*max(seam.x,seam.y);
    float fil=abs(sin(q.x*1.92+sin(q.y*1.7+t))+.74*cos(q.y*2.7-t*.85+a));
    col+=vec3(.064,.16,.12)*(1.-smoothstep(.03,.25,fil))+.042*(a+b);
    vec3 viewDir=normalize(world-cameraPosition);
    vec3 ray=reflect(viewDir,normalize(vec3(gradient.x,1.,gradient.y)));
    vec2 reach=(8.78-sign(ray.xz)*world.xz)/max(abs(ray.xz),vec2(.0001));
    float dist=min(reach.x,reach.y);
    vec3 wall=world+dist*ray;
    float horizontal=abs(abs(reach.x<reach.y?wall.z:wall.x)-5.736);
    float high=wall.y;
    float glass=step(horizontal,1.77)*step(1.43,high)*step(high,5.75);
    glass*=step(.068,abs(horizontal-.71))*step(.06,abs(high-4.64));
    vec3 sunset=mix(vec3(1.,.668,.63),vec3(.565,.584,1.),smoothstep(2.4,5.7,high));
    float grazing=clamp(1.+viewDir.y,0.,1.);
    float ref=.12+grazing*grazing*.47;
    col=mix(col,glass>.5?sunset:vec3(.32,.288,.51),ref);
    float shine=smoothstep(.09,.14,gradient.y+.035*gradient.x)*(.35+glass);
    col+=vec3(.78,.667,.43)*shine;
    float waterJet=length(vec2(p.x-1.12,abs(p.y+1.87)-1.12));
    float duck=length((p-canard)*vec2(.92,1.08));
    float swim=length(p-baigneur.xy);
    col*=1.-.39*baigneur.z*(1.-smoothstep(.32,.91,swim))-.42*(1.-smoothstep(.11,.41,duck));
    float foam=max(0.,crete)*.748;
    foam+=baigneur.z*(1.-smoothstep(.52,.98,swim))*pulse(swim,24.)*.57;
    foam+=(1.-smoothstep(.21,.6,duck))*pulse(duck,29.)*.55;
    foam+=(1.-smoothstep(.04,.20,waterJet))+.71*(1.-smoothstep(.18,.72,waterJet))*pulse(waterJet,31.);
    foam+=.62*(1.-smoothstep(.008,.123,edge+.041*a+.03*b));
    col=mix(col,vec3(.89,1.,.965),clamp(foam+.23*step(.91,c),0.,1.));
    gl_FragColor=vec4(col,1.);
   }`
 }));
 surface.position.set(x,y,z);scene.add(surface);
 let next=0,last=-5;
 function frame(t,p,swim,duck){
  uniforms.clock.value=t;
  uniforms.baigneur.value.set(p.x-x,p.z-z,swim);
  uniforms.canard.value.set(duck.x-x,duck.z-z);
  for(const a of rings)a.z=Math.min(9,a.z+Math.max(0,t-last));
  last=t;
  if(swim>.4&&p.speed>.32&&rings[(next+4)%5].z>.248){
   rings[next].set(p.x-x,p.z-z,0);next=(next+1)%5;
  }
 }
 return {frame,reset(){for(const r of rings)r.z=9}};
}
