// Shared shorts surface. Two mirrored half-waists meet along a saddle,
// then split into cuffs registered to the animated upper leg meshes.
import * as T from '../vendor/three.module.min.js'
const V=T.Vector3, vec=a=>new V(...a),gauss=(x,w)=>Math.exp(-x*x/(w*w))
const edge=19,legRow=10,N=52,rows=14,lower=12,outer=40
export function pelvis(female,def,focus){
 const geo=new T.BufferGeometry(),indices=[],pos=[],col=[]
 const trim=new T.Color(0xff791c),cloth=new T.Color(0x202937),shade=cloth.clone().multiplyScalar(.77)
 const active=def.role?.glut!=null&&(!focus||focus==='glut'||def.group?.[focus]?.includes('glut'))
 const heat=new T.Color(def.role?.glut===0?0xff2417:0xff8308)
 const sides=[]
 // The first and last columns share indices down the centre of the body.
 function vertex(){pos.push(0,0,0);col.push(0,0,0);return pos.length/3-1}
 const mid=Array.from({length:rows+1},()=>[vertex(),vertex()])
 const seam=Array.from({length:11},vertex)
 for(let side of [1,-1]){
   const grid=[]
   function tri(a,b,c){if(side===1)indices.push(a,c,b);else indices.push(a,b,c)}
   for(let i=0;i<=rows+lower;i++){
     const count=i?outer:52
     let ring=i<=rows?[mid[i][0],...Array.from({length:count-1},vertex),mid[i][1]]:Array.from({length:N},vertex)
     if(i===rows)ring.push(...seam)
     grid.push(ring)
     if(!i)continue
     const prev=grid[i-1],m=i===1?52:i<=rows?outer:N,n=i<=rows?outer:N
     let a=0,b=0
     while(a<m||b<n){
       const x=prev[a%prev.length],y=ring[b%ring.length]
       if((a+1)*n<=(b+1)*m){tri(x,prev[(++a)%prev.length],y)}
       else tri(x,ring[(++b)%ring.length],y)
     }
   }
   sides.push({grid,side})
 }
 const attr=new T.Float32BufferAttribute(pos,3),rgb=new T.Float32BufferAttribute(col,3)
 geo.setIndex(indices);geo.setAttribute('position',attr);geo.setAttribute('color',rgb)
 const neighbors=Array.from({length:attr.count},()=>new Set())
 for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++)neighbors[indices[i+j]].add(indices[i+(j+1)%3])
 const fixed=new Set(sides.flatMap(({grid})=>[...grid[0],...grid[rows+lower]]))
 const adj=neighbors.map((a,i)=>fixed.has(i)?[]:Array.from(a)),work=new Float32Array(pos.length)
 let last=''
 geo.userData.fit=(torso,legs)=>{
   const mat=torso.matrix,tg=torso.geometry,waist=tg.attributes.position
   const key=mat.elements.join()+legs.map(l=>[l.part.A,l.part.B,l.part.u].join()).join()
   if(key===last)return
   last=key
   const up=new V().setFromMatrixColumn(mat,2).normalize(),front=new V().setFromMatrixColumn(mat,0).normalize()
   const right=new V().setFromMatrixColumn(mat,1).normalize()
   const center=vec(legs[0].part.A).lerp(vec(legs[1].part.A),.5)
   legs.sort((a,b)=>vec(b.part.A).sub(vec(a.part.A)).dot(right))
   const down=up.clone().negate()
   const avg=vec(legs[0].part.B).lerp(vec(legs[1].part.B),.5).sub(center).normalize()
   const rot=new T.Quaternion().setFromUnitVectors(down,avg)
   const midQ=new T.Quaternion().slerp(rot,.46)
   const face=front.clone().applyQuaternion(midQ),axis=down.clone().applyQuaternion(midQ)
   const p=new V(),c=new T.Color(),boundaries=[]
   function put(id,v,h){attr.setXYZ(id,v.x,v.y,v.z);rgb.setXYZ(id,h.r,h.g,h.b)}
   for(const {grid,side} of sides){
     const {part,g}=legs[side===1?0:1],leg=g.attributes.position
     const dir=vec(part.B).sub(vec(part.A)).normalize(),out=right.clone().multiplyScalar(side)
     const local=front.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(down,dir))
     const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
     const flex=ease((Math.atan2(dir.dot(front),dir.dot(down))-.22)/1.08)
     // Keep the top of a widely abducted thigh aligned with the top of
     // the leg, avoiding twist when the torso folds between the knees.
     const top=up.clone().addScaledVector(dir,-dir.dot(up)).normalize()
     const bend=Math.atan2(dir.dot(front),dir.dot(down))
     const fold=ease((bend-.52)/.98)
     if(top.lengthSq()>.9)local.lerp(top,fold).normalize()
     const roots=[]
     const start=local.clone().applyAxisAngle(dir,side*Math.PI*7/26)
     let best=-Infinity,offset=0
     for(let j=0;j<N;j++){
       const val=p.fromBufferAttribute(leg,legRow*N+j).sub(vec(part.A)).normalize().dot(start)
       if(val>best){offset=j;best=val}
     }
     for(let j=0;j<=52;j++){
       let k=edge*104+(side*j+104)%104
       put(grid[0][j],p.fromBufferAttribute(waist,k).applyMatrix4(mat),c.fromBufferAttribute(tg.attributes.color,k))
       boundaries.push([grid[0][j],tg,k])
     }
     for(let j=0;j<=outer;j++){
       const theta=Math.PI*j/outer,cs=Math.cos(theta),sn=Math.sin(theta)
       const a=theta*52/Math.PI,k=Math.min(51,Math.floor(a))
       const root=new V().fromBufferAttribute(attr,grid[0][k]).lerp(p.fromBufferAttribute(attr,grid[0][k+1]),a-k)
       roots.push(root)
       const rear=Math.max(0,-cs),lobe=gauss(sn-.51,.33)*rear
       const width=female?19.05:19.85
       const curve=center.clone().addScaledVector(out,width*sn)
         .addScaledVector(front,cs*(cs>0?10:13)-lobe*4.35).addScaledVector(up,2.6)
       const seat=center.clone().addScaledVector(out,width*sn)
         .addScaledVector(face,cs*(cs>0?8.8:13)-lobe*(female?5.4:4.9)+rear*gauss(sn,.16)*2.65)
         .addScaledVector(axis,6.2+rear*1.4+1.85*lobe)
       for(let i=1;i<=rows;i++){
         const t=i/rows
         p.copy(root).multiplyScalar((1-t)**2).addScaledVector(curve,2*t*(1-t)).addScaledVector(seat,t*t)
         p.addScaledVector(out,.75*sn*Math.sin(t*Math.PI))
         c.copy(cloth).lerp(shade,.6*rear*gauss(sn,.12))
         if(active)c.lerp(heat,Math.min(1,2.1*lobe+.27*sn*sn*rear)*Math.min(1,t*2))
         if(i===2)c.copy(trim);else if(i===1||i===3)c.copy(shade);
         put(grid[i][j],p,c)
       }
     }
     for(let j=1;j<12;j++){
       let t=j/12
       p.fromBufferAttribute(attr,grid[rows][40]).lerp(new V().fromBufferAttribute(attr,grid[rows][0]),t)
       p.addScaledVector(axis,2.5*Math.sin(Math.PI*t))
       put(grid[rows][40+j],p,shade)
     }
     for(let j=0;j<N;j++){
       const k=legRow*N+(offset-side*j+N)%N
       const root=new V().fromBufferAttribute(attr,grid[rows][j]),end=new V().fromBufferAttribute(leg,k)
       const topColor=new T.Color().fromBufferAttribute(rgb,grid[rows][j]),endColor=new T.Color().fromBufferAttribute(g.attributes.color,k)
       const fullness=gauss(j-33,5.7)*(part.leadThigh ? .25 : 1)
       const inward=end.clone().sub(new V().fromBufferAttribute(leg,k+N))
       for(let i=1;i<=lower;i++){
         const t=i/lower
         p.copy(root).lerp(end,t).addScaledVector(face,-fullness*1.12*Math.sin(Math.PI*t))
         p.lerp(new V().copy(end).addScaledVector(inward,lower-i),t**5)
         put(grid[rows+i][j],p,c.copy(topColor).lerp(endColor,t*t*(3-2*t)))
       }
       // Under flexion the front of the thigh rises past the standing saddle.
       // Span the compressed fold directly, leaving the glute panels untouched.
       if(flex && j>0 && j<27){
         const influence=flex*ease(j/5)*(1-ease((j-19)/8))
         const start=roots[j],sideWeight=gauss(j-18,7)
         const span=rows+lower
         const target=new V()
         for(let i=1;i<span;i++){
           const u=i/span,arc=4*u*(1-u)
           target.copy(start).lerp(end,u)
             .addScaledVector(out,arc*(part.leadThigh ? 1.55*sideWeight+.25 : 2.8*sideWeight+.52))
             .addScaledVector(front,arc*((part.leadThigh ? .08 : .68)-1.15*sideWeight))
             .addScaledVector(up,-arc*(.65+1.1*sideWeight))
           const id=grid[i][j]
           p.fromBufferAttribute(attr,id).lerp(target,influence)
           attr.setXYZ(id,p.x,p.y,p.z)
         }
       }
       // A trailing leg needs a longer blend when the opposite knee rises.
       const trail=ease((avg.dot(front)-dir.dot(front)-.06)/.28)
       boundaries.push([grid[rows+lower][j],g,k,grid,j,trail,part.leadThigh ? flex : 0,fold,out,dir])
     }
   }
   const data=attr.array
   function relax(strength){
   for(let pass=0;pass<12;pass++){
     for(let id=0;id<attr.count;id++){
       const ns=adj[id]
       if(!ns.length)continue
       for(let k=0;k<3;k++){
         let x=0;for(let j of ns)x+=data[3*j+k]
         work[id*3+k]=strength*(x/ns.length-data[id*3+k])
       }
     }
     for(let i=0;i<data.length;i++)data[i]+=work[i]
   }
   }
   relax(.68)
   for(const [i,g,k] of boundaries){p.fromBufferAttribute(g.attributes.position,k);if(g===tg)p.applyMatrix4(mat);attr.setXYZ(i,p.x,p.y,p.z)}
   // Match the incoming cloth tangent to the first exposed leg segment.
   // Scale control distances by local span so a compressed fold cannot overshoot.
   const start=new V(),end=new V(),a=new V(),b=new V(),delta=new V()
   for(const [,g,k,grid,j,trail,lead,fold,out,dir] of boundaries){
     if(!grid)continue
     const amount=lead
       ? lead*gauss(j-8,8)*Math.min(1,j/4)*Math.max(0,Math.min(1,(outer-j)/4))
       : trail*gauss(j-30,6)*Math.min(1,(outer-j)/4)
     for(const first of [rows,lead ? 4 : rows-8]){
     if(first<rows && amount<=.001)continue
     const stop=rows+lower
     start.fromBufferAttribute(attr,grid[first][j])
     end.fromBufferAttribute(g.attributes.position,k)
     const len=start.distanceTo(end)
     delta.subVectors(end,start).normalize()
     a.fromBufferAttribute(attr,grid[first-1][Math.min(j,outer)]).sub(start).negate().normalize()
     b.fromBufferAttribute(g.attributes.position,k+N).sub(end).normalize()
     if(j>outer||a.dot(delta)<0)a.copy(delta)
     a.multiplyScalar(len*.33).add(start)
     b.multiplyScalar(-len*.34).add(end)
     for(let i=first+1;i<stop;i++){
       const u=(i-first)/(stop-first),v=1-u,id=grid[i][j]
       p.copy(start).multiplyScalar(v**3).addScaledVector(a,3*u*v*v)
        .addScaledVector(b,3*u*u*v).addScaledVector(end,u**3)
       if(first<rows)p.lerp(delta.fromBufferAttribute(attr,id),1-amount)
       attr.setXYZ(id,p.x,p.y,p.z)
     }
     }
     // Sweep the outside of the shorts from waistband to cuff in a
     // single curved panel across the flexed joint.
     if(fold>0 && j>0 && j<outer){
       const first=1,stop=rows+lower
       const mix=fold*Math.min(1,j/5,(outer-j)/5)
       start.fromBufferAttribute(attr,grid[first][j])
       end.fromBufferAttribute(g.attributes.position,k)
       const sn=Math.sin(j*Math.PI/outer),rear=Math.max(0,-Math.cos(j*Math.PI/outer))
       const length=start.distanceTo(end)
       a.copy(start).addScaledVector(out,5*sn).addScaledVector(front,-4*rear+2.6*(1-rear))
        .addScaledVector(down,Math.min(16,length*(.455+.065*rear)))
       b.copy(end).addScaledVector(dir,-Math.min(16,length*(.465+.055*rear)))
        .addScaledVector(out,2*sn).addScaledVector(down,1*rear)
       for(let i=first+1;i<stop;i++){
         const u=(i-first)/(stop-first),v=1-u,id=grid[i][j]
         p.copy(start).multiplyScalar(v**3).addScaledVector(a,3*u*v*v)
          .addScaledVector(b,3*u*u*v).addScaledVector(end,u**3)
         p.lerp(delta.fromBufferAttribute(attr,id),1-mix)
         attr.setXYZ(id,p.x,p.y,p.z)
       }
     }
   }
   // Round the transition across neighbouring panels without moving the
   // two attachment rings. Apply only when a hip is folded.
   const flexMax=Math.max(...boundaries.map(entry=>entry[6]||0))
   if(flexMax>0)relax(.48*flexMax)
   attr.needsUpdate=rgb.needsUpdate=true;geo.computeVertexNormals()
   for(const [i,g,k] of boundaries){
     p.fromBufferAttribute(g.attributes.normal,k)
     if(g===tg)p.transformDirection(mat)
     geo.attributes.normal.setXYZ(i,p.x,p.y,p.z)
   }
 }
 return geo
}
