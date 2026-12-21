// Pose-driven helper bones. Bind in torso space; shoulder and elbow endpoints
// are owned by the exercise solver. Only move the surrounding soft tissue.
import {Bone, Vector3} from '../vendor/three.module.min.js'
const gauss=(x,w)=>Math.exp(-x*x/(w*w))
export function girdle(sign,positions,end){
 const clavicle=new Bone(),scapula=new Bone()
 clavicle.name='clavicle_'+sign;scapula.name='scapula_'+sign
 clavicle.position.set(6,sign*2,53);scapula.position.set(-7,sign*8,44)
 const weights=[],tmp=new Vector3()
 for(let i=0;i<end;i++){
  const p=new Vector3().fromArray(positions,i*3),side=sign*p.y
  if(side<=0||p.z<29)continue
  const clav=p.x>0?gauss(p.z-53-.18*side,3.45)*gauss(side-8,7):0
  const blade=p.x<0?gauss(p.z-45,9)*gauss(side-9,6):0
  if(clav+blade<.002)continue
  weights.push({i,p,w:clav+blade,b:clav?clavicle:scapula})
 }
 function drive(axis,position){
  const lift=Math.min(1,Math.max(0,(axis.z+.86)/1.86))
  const reach=axis.x
  clavicle.rotation.set(sign*.24*lift,0,-sign*.165*reach)
  scapula.rotation.set(sign*.55*lift,-.09*reach,-sign*.26*reach)
  for(const {i,p,w,b} of weights){
   tmp.copy(p).sub(b.position).applyQuaternion(b.quaternion).add(b.position).sub(p)
   position.setXYZ(i,p.x+tmp.x*w,p.y+tmp.y*w,p.z+(tmp.z+lift*.92)*w)
  }
  return lift
 }
 return {clavicle,scapula,drive}
}
