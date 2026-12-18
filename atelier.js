'use strict';
// A single piece for each set of rigid, matte parts. Named pivots stay animated.
// Templates share their baked buffers across the player, boot cam and kick cam.
const AmberAtelier=(()=>{
 const T=THREE;
 const matte=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
 const plain=new T.MeshBasicMaterial({vertexColors:true});
 function rigid(root,deep=false){
   const parts=new Map(),fixed=[];
   const p=new T.Vector3(),n=new T.Matrix3(),relative=new T.Matrix4();
   root.updateWorldMatrix(true,true);
   const inv=root.matrixWorld.clone().invert();
   function collect(parent){
     for(const m of parent.children){
       if(!m.visible||m.name)continue;
       if(m.isGroup&&deep){collect(m);continue}
       if(!m.isMesh||m.isInstancedMesh||m.children.length)continue;
       const s=m.material;
       if(!s.toneMapped||!m.geometry.attributes.normal||s.map||s.transparent||s.side!==T.FrontSide||s.vertexColors||s.emissive?.getHex()||m.castShadow||m.receiveShadow)continue;
       const key=s.isMeshBasicMaterial?plain:s.isMeshLambertMaterial&&s.flatShading?matte:null;
       if(!key)continue;
       if(!parts.has(key))parts.set(key,[]);
       parts.get(key).push(m);
     }
   }
   collect(root);
   for(const [material,set] of parts){
     if(set.length<2)continue;
     const positions=[],normals=[],colors=[],ix=[];
     for(const m of set){
       const g=m.geometry,a=g.attributes,c=m.material.color,off=positions.length/3;
       relative.multiplyMatrices(inv,m.matrixWorld);n.getNormalMatrix(relative);
       for(let i=0;i<a.position.count;i++){
         p.fromBufferAttribute(a.position,i).applyMatrix4(relative);positions.push(p.x,p.y,p.z);
         p.fromBufferAttribute(a.normal,i).applyNormalMatrix(n);normals.push(p.x,p.y,p.z);
         colors.push(c.r,c.g,c.b);
       }
       const reverse=relative.determinant()<0,indices=g.index?.array;
       const count=indices?indices.length:a.position.count;
       for(let i=0;i<count;i+=3){
         const u=reverse?i+2:i+1,v=reverse?i+1:i+2;
         ix.push(off+(indices?indices[i]:i),off+(indices?indices[u]:u),off+(indices?indices[v]:v));
       }
       fixed.push(m);
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
     g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
     g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);
     const mesh=new T.Mesh(g,material);mesh.matrixAutoUpdate=false;root.add(mesh);
   }
   for(const m of fixed)m.removeFromParent();
   if(deep){
     function prune(node){
       for(const c of [...node.children])if(!c.name&&c.isGroup){
         prune(c);if(!c.children.length)c.removeFromParent();
       }
     }
     prune(root);
   }
   return root;
 }
 return {rigid};
})();