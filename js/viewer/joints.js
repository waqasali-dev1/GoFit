// Continuous limb skin. Rings rotate in the hinge plane and the inner crease
// shortens as the bend increases. Existing pose coordinates remain authoritative.
import * as T from '../vendor/three.module.min.js'
import {SHIN} from './anatomy-engine.js'
const V=T.Vector3, vec=a=>new V().fromArray(a)
const bell=(x,r)=>Math.exp(-x*x/(r*r)), clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>(x=clamp(x),x*x*(3-2*x))
const base=new T.Color(0xa8b4c2)
export function strip(ix,a,b,n){
 for(let j=0;j<n;j++){
  const k=(j+1)%n
  ix.push(a+j,a+k,b+k,a+j,b+k,b+j)
 }
}
export function hinge(a,b,center){
 const angle=Math.acos(Math.min(1,Math.max(-1,a.dot(b))))
 const axis=new V().crossVectors(a,b).normalize()
 const bend=new V().crossVectors(axis,a)
 const result=new V(),normal=new V(),shift=new V()
 return {
  orient(v,t=1){return angle<1e-6?v:v.applyAxisAngle(axis,angle*t)},
  point(radial,t,extent,radius){
   const w=smooth((t+1)*.5)
   normal.copy(radial)
   this.orient(normal,w)
   const inside=Math.max(0,radial.dot(bend))*Math.sin(angle*.5)
   // Keep volume over the outer arc while tucking the flexor side.
   const compression=inside*inside*(1-t*t)
   shift.copy(a).lerp(b,smooth(.5+t)).multiplyScalar(t*extent*(1-.56*compression)*(1-.72*Math.sin(angle*.5)*(1-Math.abs(t))**2))
   result.copy(center).add(shift).addScaledVector(normal,radius*(1-.41*compression))
   return result
  },
  bend,angle
 }
}
function perpendicular(v,axis){
 v.addScaledVector(axis,-axis.dot(v))
 if(v.lengthSq()<1e-8){v.set(0,0,1);if(Math.abs(axis.z)>.9)v.set(1,0,0);v.addScaledVector(axis,-axis.dot(v))}
 return v.normalize()
}
export function buildLeg(part,female,def,focus,surface){
 const braced=part.A[0]>0 && /meadows row/i.test(def.label||"")
 const n=52,upper=surface(part,female,def,focus),lower=surface({d:SHIN,outer:-Math.sign(part.A[0])},female,def,focus)
 const last=26,first=5,end=28,steps=20
 const count=(last+steps+end-first+1)*n
 const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 const col=new T.BufferAttribute(new Float32Array(count*3),3),ix=[]
 const shape=[]
 for(let i=0;i<count/n;i++){
  if(i>10)strip(ix,(i-1)*n,i*n,n)
  const top=i<=last,mid=i>last&&i<last+steps
  const src=top?upper:lower,ring=top?i:i-last-steps+first
  for(let j=0;j<n;j++){
   const idx=i*n+j,k=ring*n+j
   if(mid){col.setXYZ(idx,base.r,base.g,base.b);continue}
   const v=new V().fromBufferAttribute(src.attributes.position,k)
   const rgb=new T.Color().fromBufferAttribute(src.attributes.color,k)
   const near=top?smooth((i-last+3)/3):smooth((first+3-ring)/3)
   rgb.lerp(base,near)
   col.setXYZ(idx,rgb.r,rgb.g,rgb.b)
   shape.push({idx,top,v,near})
  }
 }
 for(let j=2;j<n;j++){
  const off=count-n
  ix.push(off,off+j-1,off+j)
 }
 upper.dispose();lower.dispose()
 const g=new T.BufferGeometry()
 g.setIndex(ix);g.setAttribute('position',pos);g.setAttribute('color',col)
 const directions=Array.from({length:n},(_,j)=>[Math.cos(j*2*Math.PI/n),Math.sin(j*2*Math.PI/n)])
 const point=new V(),radial=new V()
 let prev=''
 g.userData.update=(thigh,pose)=>{
  const lo=pose.find(p=>p.d===SHIN&&vec(p.A).distanceToSquared(vec(thigh.B))<.01)
  const key=[thigh.A,thigh.B,thigh.u,lo.B].join()
  if(key===prev)return
  prev=key
  const hip=vec(thigh.A),knee=vec(thigh.B),foot=vec(lo.B)
  const a=knee.clone().sub(hip),b=foot.clone().sub(knee),l=a.length(),h=b.length()
  a.normalize();b.normalize()
  const hingeFrame=hinge(a,b,knee)
  const front=perpendicular(vec(thigh.u),a)
  const side=new V().crossVectors(a,front)
  const f2=hingeFrame.orient(front.clone()),s2=hingeFrame.orient(side.clone())
  const scale=female?.88:1
  for(const {idx,top,v} of shape){
   point.copy(top?hip:knee).addScaledVector(top?a:b,v.z*(top?l:h))
    .addScaledVector(top?front:f2,v.x).addScaledVector(top?side:s2,v.y)
   pos.setXYZ(idx,point.x,point.y,point.z)
  }
  for(let j=0;j<n;j++){
   const [c,s]=directions[j]
   radial.copy(front).multiplyScalar(c).addScaledVector(side,s)
   const high=new V().fromBufferAttribute(pos,last*n+j).distanceTo(hip.clone().lerp(knee,last/32))
   const low=new V().fromBufferAttribute(pos,(last+steps)*n+j).distanceTo(knee.clone().lerp(foot,first/end))
   for(let i=1;i<steps;i++){
    const t=2*i/steps-1
    const extent=t<0?l*(1-last/32):h*first/end
    const patella=Math.max(0,c)**6*bell(t+.01,.36)
    const condyles=s*s*bell(t+.13,.28)
    const tendon=Math.max(0,c)**9*bell(t-.5,.27)
    const radius=braced?scale*(5.26+.95*patella+.48*condyles+.29*tendon-.17*bell(t-.35,.17)):scale*(5.26+1.28*patella+.64*condyles+.36*tendon-.31*bell(t-.35,.17)
      +.48*bell(t+.76,.34)*bell(c-.68,.29)-.22*bell(t+.28,.26)*bell(c-.55,.18))
    const r=radius+((t<0?high:low)-radius)*Math.abs(t)**1.6
    const q=hingeFrame.point(radial,t,extent,r)
    pos.setXYZ((last+i)*n+j,q.x,q.y,q.z)
   }
  }
  relax(pos,(last-1)*n,n,steps+3);pos.needsUpdate=true;g.computeVertexNormals()
 }
 return g
}

// Soft longitudinal pass across the bend and both binding rings.
export function relax(position,begin,n,rings){
 const v=position.array,step=n*3
 for(let pass=0;pass<3;pass++){
  for(let i=begin*3;i<begin*3+step;i++){
   let prev=v[i-step]
   for(let k=i;k<i+rings*step;k+=step){
    const x=v[k]
    v[k]=.50*x+.25*(prev+v[k+step])
    prev=x
   }
  }
 }
}
