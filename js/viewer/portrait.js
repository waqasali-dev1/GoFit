// Centimetres in the exercise's head frame. X forward, Y lateral, Z up.
// Batch all surfaces in a single indexed mesh with vertex colours.
import * as T from '../vendor/three.module.min.js'
const {sin,cos,PI,abs,sqrt,exp,pow}=Math, tau=2*PI
const bell=(v,w)=>exp(-((v/w)**2)),sat=x=>Math.max(0,Math.min(1,x))
const rows=[[0,6.6,1.1,0],[.45,7.55,2.85,1],[1.3,7.95,4.05,2.5],[2.25,7.75,5.05,4.2],[3.6,7.98,5.76,5.6],[5.6,7.74,6.09,7.3],[7.7,7.84,6.69,8.6],[9.6,7.62,6.88,9.46],[11,8.02,6.98,9.83],[13,7.92,7.07,9.93],[15,7.35,6.89,9.26],[17,5.99,6.03,7.75],[18.5,4.09,4.56,5.45],[19.5,2.1,2.8,3.26],[19.95,.38,.86,1.1],[20,0,0,0]]
function curve(z,k){
 let i=1;while(rows[i][0]<z&&i<rows.length-1)i++
 const a=rows[i-1],b=rows[i],p=rows[Math.max(i-2,0)],q=rows[Math.min(i+1,rows.length-1)]
 const d=b[0]-a[0],t=sat((z-a[0])/d)
 return a[k]+(b[k]-a[k])*t*t*(3-2*t)+d*t*(1-t)*((1-t)*(b[k]-p[k])/(b[0]-p[0])-t*(q[k]-a[k])/(q[0]-a[0]))
}
export function portrait(f){
 const ps=[],cs=[],ix=[],color=new T.Color(),base=0xa8b4c2
 function grid(n,m,fn,flip=false,wrap=false){
  const off=ps.length/3,stride=wrap?n:n+1
  for(let j=0;j<=m;j++)for(let i=0;i<stride;i++){
   const [x,y,z,col=base,k=1]=fn(i/n,j/m)
   ps.push(x,y,z)
   color.setHex(col).multiplyScalar(k);cs.push(color.r,color.g,color.b)
   if(j<m&&i<n){let a=off+j*stride+i,b=off+j*stride+(i+1)%stride
    if(flip)ix.push(a,a+stride,b,b,a+stride,b+stride)
    else ix.push(a,b,a+stride,b,b+stride,a+stride)
   }
  }
 }
 const width=z=>curve(z,2)*(f?.963-.092*bell(z-3,3.5):1)
 function front(y,z){
  const a=abs(y),u=a/width(z),e=a-3.01
  let x=curve(z,1)*sqrt(Math.max(0,1-u*u))+.54*u*u*bell(z-8,6)
  // Orbital rims, temples, zygoma, nasolabial plane and mental eminence.
  x+=.53*bell(e,2.3)*bell(z-10.87,.8)-.67*bell(e,1.86)*bell(z-9.46,1.03)
  x+=.56*bell(a-4.05,1.95)*bell(z-7.94,1.3)-.21*bell(a-4.52,1.65)*bell(z-5.34,1.8)
  x+=.27*bell(y,2.46)*bell(z-4.24,1.35)-.29*bell(y,1.54)*bell(z-2.61,.44)+.19*bell(y,1.6)*bell(z-1.4,.64)
  x+=.13*bell(a-.41,.2)*bell(z-5.19,.66)
  const nose=1.41*bell(y,.84)*bell(z-8.39,2.13)+1.63*bell(y,.91)*bell(z-6.63,.73)+.86*bell(a-1.05,.54)*bell(z-6.15,.5)+.51*bell(y,.42)*bell(z-5.93,.45)
  return x+nose*(f?.84:1)
 }
 function skull(a,z){
  const y=width(z)*sin(a),c=cos(a)
  return [c>0?front(y,z)*sat(c*5):curve(z,3)*c,y,z]
 }
 grid(144,104,(u,v)=>{
  let a=tau*u,z=.012+v*19.987,[x,y]=skull(a,z)
  const shadow=cos(a)>0?.23*bell(abs(y)-3,1.9)*bell(z-9.56,1.02)+.32*bell(y,1.6)*bell(z-5.86,.34):0
  return [x,y,z,base,1-shadow]
 },false,true)
 function oval(y,z,w,h,col,depth,tilt=0){
  grid(24,4,(u,v)=>{let a=tau*u,r=1-v*.999,b=y+w*cos(a)*r,t=z+h*sin(a)*r+(b-y)*tilt
   return [depth(b,t),b,t,col]},false,true)
 }
 for(const side of [-1,1]){
  const eye=(y,z)=>front(y,z)+.064+.37*bell(abs(y)-3,1.2)*bell(z-9.47,1)
  function lid(u,v){
   const k=2*u-1,y=side*(3.01+1.46*k),h=pow(Math.max(0,1-k*k),.74)*(f?1.1:1)
   return [y,9.45+.13*k+h*(v*.88-.37)]
  }
  grid(36,12,(u,v)=>{let [y,z]=lid(u,v);return [eye(y,z),y,z,0xc9cfd2,.78+.19*sin(PI*v)]},side<0)
  for(const [r,col,d] of [[.447,0x141b26,.023],[.36,f?0x576571:0x426072,.046],[.225,0x0b1017,.068]])
   oval(side*2.99,9.51,r,r,col,(y,z)=>eye(y,z)+d)
  oval(side*2.99-.128,9.68,.089,.085,0xffffff,(y,z)=>eye(y,z)+.102)
  for(const upper of [0,1]){
   grid(34,5,(u,v)=>{let [y,z]=lid(u,upper),h=sin(PI*u),b=z+(upper?.51:-.42)*v*h
    return [eye(y,z)*(1-v)+front(y,b)*v+.099*sin(PI*v)*h,y,b,base,.79+.21*v]},(side<0)===!!upper)
   grid(34,2,(u,v)=>{let [y,z]=lid(u,upper)
    return [eye(y,z)+.049,y,z+(v-.36)*(upper?(f?.163:.125):.057)*sin(PI*u)**.42,upper?0x212531:0x505c69]},side<0)
  }
  grid(30,4,(u,v)=>{let y=side*(1.18+4.34*u),z=10.63+(f?.24:0)+.47*sin(PI*u*.94)-.19*u+(v-.5)*(f?.38:.57)*pow(1-u,.41)
   return [front(y,z)+.045,y,z,0x30313a,.8+.24*v]},side<0)
  oval(side*.86,5.988,.38,.144,0x39404c,(y,z)=>front(y,z)+.036,side*.22)
  // Auricle with raised helix and shaded concha.
  grid(40,14,(u,v)=>{let a=tau*u,r=1-.999*v,z=8.14+2.55*r*sin(a),x=-.73+1.3*r*cos(a)-.18*(z-8)
   return [x,side*(6.43+(f?-.17:0)+.33*sin(a)*r+.89*bell(r-.78,.23)-.84*pow(r,12)+.32*bell(r-.43,.09)),z,base,.59+.41*bell(r-.77,.22)]},side>0,true)
 }
 for(const top of [false,true]){
  grid(52,8,(u,v)=>{const k=u*2-1,y=k*2.32,h=(1-k*k)*(f?1.16:.93)
   const z=4.02+.17*k*k+.045*cos(k*PI*3)+v*h*(top?.47+.16*bell(abs(k)-.29,.18):-.598)
   return [front(y,z)+h*(.15*(1-v)+.23*sin(v*PI))+.013,y,z,f?0x986878:0x807782,v===0?.24:top?.89:1.08]
  },!top)
 }
 // Hair follows the head frame. Tapered sides, swept crown or pulled-back knot.
 grid(156,39,(u,v)=>{
  let a=u*tau,c=cos(a),s=sin(a),line=10.25+5.11*c-1.55*bell(c-.34,.135)-.57*bell(s,.24)*Math.max(0,c)
  if(f)line+=.39*c;else line-=.81*c+.52*bell(s+.52,.17)*Math.max(0,c)
  const z=line+(19.999-line)*v,[x,y]=skull(a,z),wave=cos(a*37+(f?11:-18)*v+2*sin(a*4+v*4))
  const crown=sat((z-12)/7),lift=f?.49:1.32+.38*s+.38*c
  const r=(.31+(f?.52:.26)*crown+.072*wave+(f?0:.57*bell(z-17,2)*Math.max(0,c)))*(.48+.52*sat(v*10))*(1-v**12)
  const sweep=(f?-1.39:.38)*crown**3
  return [x+c*r+sweep,y+s*r+(f?0:0.82*crown**3),z+crown**3*(lift*(1-v**9)+(f?.55:1.32)*v**9)+.079*wave*sin(v*PI),f?0x332d34:0x252b35,.89+.22*wave+.12*cos(13*a+v*6)]
 },false,true)
 if(f)grid(76,32,(u,v)=>{
  let a=u*tau,b=(v-.5)*PI,r=(4.02+.15*cos(14*a+5*v))*cos(b)
  return [-7.12+r*cos(a),r*sin(a),17.65+3.84*sin(b),0x352d35,.9+.23*cos(14*a+5*v)]
 },false,true)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}
