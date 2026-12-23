// Studio hands, centimetres. Local X points toward thumb, Y to back of hand,
// Z toward fingertips. A mirrored basis handles the opposite hand.
import * as T from '../vendor/three.module.min.js'
import {BAR,FARM} from './anatomy-engine.js'
const V=T.Vector3, vec=a=>new V(...a)
export function handGeometry(kind,female,joined=false){
 const xyz=[],rgb=[],idx=[],base=new T.Color(0xa8b4c2)
 // Swept oval sections with transported frames, rounded caps and joint folds.
 function loft(rows,n=16){
   const root=joined&&xyz.length===0
   let start=xyz.length/3,across=new V(1,0,0)
   rows.forEach(([x,y,z,w,h,tone=1],i)=>{
     let axis=vec(rows[Math.min(i+1,rows.length-1)]).sub(vec(rows[Math.max(0,i-1)])).normalize()
     if(Math.abs(axis.dot(across))>.98)across.set(0,1,0)
     across.addScaledVector(axis,-axis.dot(across)).normalize()
     let up=axis.clone().cross(across)
     for(let j=0;j<n;j++){
       let a=2*Math.PI*j/n,c=Math.cos(a),s=Math.sin(a)
       let p=new V(x,y,z).addScaledVector(across,c*w).addScaledVector(up,s*h)
       xyz.push(p.x,p.y,p.z)
       let k=tone*(.965+.035*s)
       rgb.push(base.r*k,base.g*k,base.b*k)
       if(i && (!root||i>(grip?2:3))){
         let a=start+(i-1)*n+j,b=start+(i-1)*n+(j+1)%n
         idx.push(a,b,a+n,b,b+n,a+n)
       }
     }
   })
   for(let j=1;j<n-1;j++){
     let end=start+n*(rows.length-1)
     if(!root)idx.push(start,start+j+1,start+j)
     idx.push(end,end+j,end+j+1)
   }
 }
 const grip=kind==='grip',flat=kind==='flat'
 if(grip){
   loft([[0,0,-6.6,.2,.2],[0,.25,-5.6,2.35,2.2],[0,.45,-4.4,2.96,2.57],[0,1.1,-3.5,3.55,2.44],[0,2.38,-2.35,4,1.83],[0,2.82,-1,4.24,1.45],[0,2.85,.5,4.35,1.37],[0,2.67,1.65,4.18,1.15],[0,2.49,2.26,3.77,.75],[0,2.41,2.48,3,.16]],32)
   loft([[1.6,.51,-4.78,.5,.55],[2.58,.32,-3.9,1.36,1.53],[3.43,-.58,-3.05,1.48,1.51],[3.87,-1.94,-2.29,1.21,1.26],[3.72,-3.07,-1.47,1.04,1.11],[3.36,-3.71,-.69,1,1.04,.88],[2.64,-4.1,.08,1.01,1.02],[1.88,-4.16,.94,.93,.97],[1.36,-4.09,1.45,.67,.71],[1.08,-4,1.77,.12,.13]])
 }else{
   loft([[0,0,-2.8,.3,.3],[0,0,-2,2,1.93],[0,.17,-1,2.72,2.51],[0,.23,0,2.96,2.67],[0,0,1.65,3.22,2.28],[.16,0,3.3,3.91,2.12],[.17,.04,5,4.36,1.94],[0,.04,6.6,4.39,1.71],[.15,0,7.87,4.23,1.41],[.49,0,8.58,3.68,1.12],[.76,0,9.05,2.97,.55],[.9,0,9.26,2,.12]],32)
   loft([[1.58,0,1.15,.3,.3],[2.28,-.3,2.42,1.39,1.6],[3.17,-.46,3.71,1.73,1.65],[4.13,-.65,4.87,1.44,1.34],[5,-.87,5.7,1.13,1.11],[5.84,-.96,6.52,1.05,1.03],[6.14,-1,6.9,1,.99,.86],[6.62,-1,7.56,1.03,1.01],[7,-1,8.21,.88,.91],[7.14,-1,8.56,.64,.64],[7.24,-1,8.79,.12,.12]])
 }
 for(let i=0;i<4;i++){
   let x=[3.17,1.03,-1.1,-3.07][i],r=[1,1.035,.98,.86][i]
   let rows=[]
   if(grip){
     let end=[3.49,3.76,3.56,3.04][i]
     for(let j=0;j<=22;j++){
       let t=j/22,a=-.04+t*end,rad=1.55+r*(1.24-.45*t)+.13*Math.cos(4*Math.PI*t)
       let width=r*(1.09-.26*t)*(j===22?.14:j===21?.76:j===0?.66:1)
       rows.push([x-.11*t,rad*Math.cos(a),rad*Math.sin(a),width,width,j===8||j===15?.85:1])
     }
   }else{
     let l=[7.57,8.36,7.78,6.35][i],root=[8.18,8.44,8.08,7.37][i]
     for(let [t,w,k] of [[-.16,.78],[-.05,1.13],[.03,1.08],[.18,.98],[.37,.94],[.43,1],[.48,.94,.86],[.56,.9],[.69,.83],[.73,.87],[.77,.83,.87],[.88,.81],[.94,.72],[.98,.49],[1,.09]]){
       let bend=flat?-1.59*t-.37*Math.sin(Math.PI*t):-(2.1+.36*i)*t*t
       rows.push([x+x*(flat?.5:.21)*t,bend,root+t*l,w*r,w*r*(1.08-.12*t),k])
     }
   }
   loft(rows)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function handFrame(part,pose,label,female){
 const center=vec(part.A).lerp(vec(part.B),.5)
 const arms=pose.filter(p=>p.d===FARM)
 const arm=arms.sort((a,b)=>vec(a.B).distanceToSquared(center)-vec(b.B).distanceToSquared(center))[0]
 const w=vec(arm.B),side=Math.sign(arm.A[0])||Math.sign(w.x)||1
 const forward=w.clone().sub(vec(arm.A)).normalize()
 let origin=w.clone(),z=forward.clone(),x=new V(0,0,1),kind='free',nearest=7,reverse=false
 for(const bar of pose){
   if(bar.d!==BAR&&bar.col!=='bar')continue
   const line=new T.Line3(vec(bar.A),vec(bar.B))
   if(line.distance()<5)continue
   const a=line.closestPointToPoint(center,true,new V()),dist=a.distanceTo(center)
   if(dist>=nearest)continue
   nearest=dist;kind='grip';origin=a;x=line.delta(new V()).normalize()
 }
 const scale=female?.89:1
 if(part.braceDirection){
   // Open support hand. Aim the fingers along the thigh, with the
   // back of the palm facing away from its surface.
   kind='flat'
   z.fromArray(part.braceDirection).normalize()
   x.set(-side,0,0)
   x.addScaledVector(z,-x.dot(z)).normalize()
 }else if(kind==='grip'){
   if(part.thumbAxis){
     x.fromArray(part.thumbAxis).normalize()
   }else if(Math.abs(x.x)>.71){
     if(x.x*side*(/curl/i.test(label)?1:-1)<0)x.negate()
   }else if(x.z<0)x.negate()
   z.subVectors(origin,w)
   if(z.length()<1.5)z.copy(forward)
   z.addScaledVector(x,-z.dot(x))
   if(z.length()<.25)z.copy(forward).addScaledVector(x,-forward.dot(x))
   if(z.length()<.1)z.set(0,1,0).addScaledVector(x,-x.y)
   if(z.length()<.1)z.set(0,0,1)
   z.normalize()
   // Some handles are centred behind the wrist marker. The palm still
   // extends away from the elbow, perpendicular to the handle.
   if(z.dot(forward)<-.1){z.negate();reverse=true}
 }else if((part.B[2]-part.A[2]>10 && Math.abs(part.B[1]-part.A[1]+2)<.01&&w.y<49)||w.y<9&&forward.y<-.52){
   kind='flat'
   const turn=/diamond/i.test(label)?-.32:.095
   z.set(turn*side,0,1).normalize()
   x.set(-side,0,turn).normalize()
   origin.y=Math.max(2.45*scale,w.y-6.5+2.45*scale)
 }else{
   if(z.y>0)x.negate()
   if(Math.abs(z.z)>.8)x.set(-side,0,0)
   x.addScaledVector(z,-x.dot(z)).normalize()
 }
 const y=x.clone().cross(z).multiplyScalar(side).normalize()
 const matrix=new T.Matrix4().makeBasis(x,y,z).scale(new V(scale,kind==='grip'?1:scale,kind==='grip'?1:scale)).setPosition(origin)
 return {kind,matrix,arm,reverse}
}

// Taper the forearm through its original wrist pivot into the heel of the hand.
export function wristGeometry(female){
 const g=new T.BufferGeometry(),n=28,ids=[],colors=[],c=new T.Color(0xa8b4c2)
 const rings=[[-1.6,2.64],[-.9,2.73],[0,2.7],[.6,2.65],[1.35,2.51],[2,2.27],[2.65,1.8],[3.1,1],[3.34,.03]]
 for(let i=0;i<rings.length;i++)for(let j=0;j<n;j++){
   colors.push(c.r,c.g,c.b)
   if(i){let a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;ids.push(a,b,a+n,b,b+n,a+n)}
 }
 g.setIndex(ids);g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const pos=new T.BufferAttribute(new Float32Array(colors.length),3)
 g.setAttribute('position',pos)
 g.userData.place=(part,pose)=>{
   const w=vec(part.A).lerp(vec(part.B),.5)
   const arm=pose.filter(p=>p.d===FARM).sort((a,b)=>vec(a.B).distanceToSquared(w)-vec(b.B).distanceToSquared(w))[0]
   const dir=vec(arm.B).sub(vec(arm.A)).normalize()
   const rot=new T.Quaternion().setFromUnitVectors(new V(0,0,1),dir)
   const v=new V()
   rings.forEach(([z,r],i)=>{
     for(let j=0;j<n;j++){
       const a=2*Math.PI*j/n
       v.set(r*Math.cos(a),r*Math.sin(a),z).multiplyScalar(female?.807:1).applyQuaternion(rot).add(w)
       pos.setXYZ(i*n+j,v.x,v.y,v.z)
     }
   })
   pos.needsUpdate=true;g.computeVertexNormals()
 }
 return g
}
