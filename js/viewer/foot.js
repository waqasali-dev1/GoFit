// Foot frame has X dorsal, Y cross-foot and Z heel to toe. Keep a flat
// contact patch on the floor and roll with the exercise's original foot axis.
import * as T from "../vendor/three.module.min.js"
const gauss=(x,w)=>Math.exp(-x*x/(w*w))
export function trainer(female){
 const pos=[],col=[],ix=[],c=new T.Color(),scale=female?.92:1
 function panel(n,m,fn){
  const k=pos.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const [x,y,z,color]=fn(i/n,j/m)
   pos.push(x,y*scale,z)
   c.setHex(color);col.push(c.r,c.g,c.b)
   const a=k+j*(n+1)+i,b=a+n+1
   if(i<n&&j<m)ix.push(a,a+1,b+1,a,b+1,b)
  }
 }
 function shoe(a,t,sole=false){
  const u=Math.cos(a),v=Math.sin(a),tip=Math.max(0,t-.765)/.235
  const edge=Math.sqrt(Math.max(0,1-tip**2))*Math.sqrt(Math.max(0,1-(Math.min(0,t-.172)/.172)**2))
  const width=(3.98+.98*gauss(t-.737,.175)-.48*gauss(t-.38,.12))*edge
  const bottom=-4+.57*gauss(t-.407,.105)+1.23*tip**2+.3*Math.max(0,1-t/.07)
  const top=1.05+4.84/(1+Math.exp(14*(t-.51)))+.69*gauss(t-.088,.092)+.77*gauss(t-.443,.113)
  const k=Math.sign(u)*Math.abs(u)**.64
  const h=sole?1.77:top-bottom-1.33
  const x=bottom+(sole?0:1.22)+h*(sole?.5+edge*.5*k:edge*(.5+.5*k))
  const y=(sole?1.075:1)*width*Math.sign(v)*Math.abs(v)**.72
  let color=sole?(u<-.74?0x1b2230:0xb3bdc7):0x263447
  if(!sole){
    if(t<.185||t>.847||u<-.54)color=0x192331
    if(u>.66&&t>.4&&t<.7)color=0x131c28
    if(t<.15&&u>.45)color=0xff781c
    
  }
  return [x,y,t,color]
 }
 for(const sole of [false,true])panel(40,60,(u,t)=>shoe(u*2*Math.PI,t,sole))
 for(const sign of [-1,1])panel(22,3,(u,v)=>{
  const a=sign*Math.PI*.5+(u-.5)*1.04
  const [x,y,t]=shoe(a,.39+.125*Math.cos(a)+(v-.5)*.062)
  return [x,y+sign*.057,t,0xff791c]
 })
 // Instep ties follow the vamp rather than floating at a fixed height.
 for(let i=0;i<5;i++)panel(18,3,(u,v)=>{
  const [x,y,t]=shoe((u-.5)*1.23,.445+i*.048+v*.013+.017*(u-.5)*(i%2?1:-1))
  return [x+.078,y,t,0x919da9]
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}
