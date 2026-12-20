// One indexed skin, from the chest/back through the shoulder to each elbow.
// Local coordinates: X = forward, Y = lateral, Z = up the spine (centimetres).
import * as T from "../vendor/three.module.min.js";
import {UARM,FARM} from "./anatomy-engine.js";
const V=T.Vector3, vec=a=>new V().fromArray(a);
const bell=(x,width)=>Math.exp(-(x*x)/(width*width));
const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
const base=new T.Color(0xa8b4c2),hot=new T.Color(0xff2417),warm=new T.Color(0xff8308);
export function joinShoulders(g,female,def,focus){
  const {n,m}=g.userData;
  const vertices=Array.from(g.attributes.position.array),colors=Array.from(g.attributes.color.array);
  const index=[],arms=[],active=def.group[focus];
  // Ease the trapezius into the base of the neck.
  for(let i=2;i<vertices.length;i+=3){
    const t=vertices[i],side=Math.abs(vertices[i-1]);
    vertices[i]=t*60+smooth((t-.83)/.17)*((female?2.5:3.35)*bell(side,10.5)-.6);
  }
  const bottom=m-24,top=m-2,w=12;
  for(let k=0;k<g.index.count;k+=3){
    const id=g.index.array[k],i=Math.floor(id/n),j=id%n;
    if(i>=bottom&&i<top&&[n/4,3*n/4].some(c=>j>=c-w&&j<c+w))continue;
    index.push(...g.index.array.subarray(k,k+3));
  }
  const steps=28;
  for(const sign of [1,-1]){
    const mid=sign===1?n/4:3*n/4,contour=[];
    for(let i=bottom;i<=top;i++)for(let j=mid-w;j<=mid+w;j++){
      if(i!==bottom&&i!==top&&Math.abs(j-mid)!==w)continue;
      const id=i*n+j;
      const phi=Math.atan2(-sign*(i-(bottom+top)/2)/11,-sign*(j-mid)/w);
      contour.push({id,phi,start:new V().fromArray(vertices,id*3)});
    }
    contour.sort((a,b)=>a.phi-b.phi);
    const begin=vertices.length/3,count=contour.length;
    // The first strip shares the torso boundary vertices, including normals.
    for(let r=1;r<=steps;r++)for(let j=0;j<count;j++){
      const next=(j+1)%count,a=r===1?contour[j].id:begin+(r-2)*count+j,
        b=r===1?contour[next].id:begin+(r-2)*count+next,c=begin+(r-1)*count+j,d=begin+(r-1)*count+next;
      index.push(a,b,d,a,d,c);
      vertices.push(0,0,0);
      const {phi,id}=contour[j],front=Math.cos(phi),outside=-sign*Math.sin(phi);
      const u=(r-8)/(steps-8),deltoid=bell(u-.058,.243)*smooth(r/5);
      const lateral=Math.max(0,outside),anterior=Math.max(0,front),posterior=Math.max(0,-front);
      let power=0,main=false;
      function activate(key,v){
        if(def.role[key]==null||(active&&!active.includes(key)))return;
        if(v>power){power=v;main=def.role[key]===0}
      }
      activate("ldelt",deltoid*lateral**1.6);
      activate("adelt",deltoid*anterior**2.3);
      activate("rdelt",deltoid*posterior**2.3);
      activate("bic",bell(u-.536,.235)*anterior**2);
      activate("brach",bell(u-.65,.153)*lateral**2.6*.79);
      activate("tric",bell(u-.515,.258)*posterior**1.5);
      const color=new T.Color().fromArray(colors,id*3).lerp(base,smooth(r/4)).lerp(main?hot:warm,smooth((power-.08)*2.4));
      colors.push(color.r,color.g,color.b);
    }
    const cap=begin+(steps-1)*count;
    for(let j=2;j<count;j++)index.push(cap,cap+j-1,cap+j);
    arms.push({sign,begin,contour,count});
  }
  const position=new T.Float32BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',position);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.deleteAttribute("normal");g.setIndex(index);
  const inv=new T.Matrix4(),from=new V(),to=new V(),center=new V(),p=new V(),q=new V();
  const collar=new Set();
  for(const arm of arms)for(const {id} of arm.contour)collar.add(id);
  for(const {begin,count} of arms)for(let i=0;i<12*count;i++)collar.add(begin+i);
  const links=new Map([...collar].map(i=>[i,new Set()]));
  for(let i=0;i<index.length;i+=3)for(let k=0;k<3;k++){
    const a=index[i+k];if(links.has(a))links.get(a).add(index[i+(k+1)%3]).add(index[i+(k+2)%3]);
  }
  const neighbors=[...links].map(([i,v])=>[3*i,[...v].map(j=>3*j)]);
  const raw=position.array,temp=new Float32Array(raw.length);
  let key="";
  function update(matrix,pose){
    const relevant=pose.filter(o=>o.d===UARM||o.d===FARM);
    const current=matrix.elements.join()+relevant.map(o=>[o.A,o.B].join()).join();
    if(key===current)return;
    key=current;
    inv.copy(matrix).invert();
    for(const {sign,begin,count,contour} of arms){
      const limb=relevant.find(o=>o.d===UARM&&Math.sign(o.A[0])===sign);
      const shoulder=vec(limb.A).applyMatrix4(inv),elbow=vec(limb.B).applyMatrix4(inv);
      if(female)shoulder.y*=.86;
      shoulder.z-=.95;
      const bone=elbow.clone().sub(shoulder).normalize();
      const fore=relevant.find(o=>o.d===FARM&&vec(o.A).distanceToSquared(vec(limb.B))<1);
      const flex=fore?(1-bone.dot(vec(fore.B).applyMatrix4(inv).sub(elbow).normalize()))*.5:0;
      const out=new V(0,sign,0),rot=new T.Quaternion().setFromUnitVectors(out,bone);
      const half=new T.Quaternion().slerp(rot,.52);
      for(let j=0;j<count;j++){
        const {id,start,phi}=contour[j];
        position.setXYZ(id,start.x,start.y,start.z);
        const c=Math.cos(phi),s=-sign*Math.sin(phi),up=Math.max(0,s);
        const along=from.set(c,0,s).applyQuaternion(half);
        const normal=to.set(c,0,s).applyQuaternion(rot);
        const radius=(female?6.65:8.5)*(1+.045*up);
        center.copy(shoulder).addScaledVector(bone,2.25).addScaledVector(along,radius);
        const end=q.copy(shoulder).addScaledVector(bone,6).addScaledVector(normal,radius*.89);
        for(let r=1;r<=steps;r++){
          const u=(r-8)/(steps-8);
          if(r<=8){
            const t=r/8,t2=t*t,t3=t2*t;
            p.copy(start).lerp(center,3*t2-2*t3);
            p.addScaledVector(out,(t3-2*t2+t)*Math.abs(center.y-start.y)*.95);
            p.addScaledVector(end,t3-t2).addScaledVector(center,t2-t3);
          }else{
            const bicep=bell(u-.53+.068*flex,.20-.04*flex)*Math.max(0,c)**2.2;
            const groove=bell(Math.abs(c)-.46,.16)*bell(u-.54,.21);
            const tricep=(.84*bell(u-.46,.225)+.35*bell(u-.62,.14))*Math.max(0,-c)**1.7;
            const brachialis=bell(u-.665,.14)*up**4;
            const taper=1-smooth((u-.78)/.22);
            const width=4.25+1.28*(1-u)+1.12*bell(u-.45,.29)-.22*bell(u-.306,.068);
            const peak=(female?.68:1.76)*(bicep*(1+.71*flex)+tricep*(1.15-.23*flex)+.38*brachialis-.22*groove);
            let rad=width+(radius-5.75)*bell(u,.232)+peak*taper;
            rad*=female?.797+.19*bell(u,.24):1;
            p.copy(shoulder).lerp(elbow,u).addScaledVector(bone,2.25*(1-u)**3);
            p.addScaledVector(normal,rad);
            p.lerp(center,1-smooth(u/.26));
          }
          position.setXYZ(begin+(r-1)*count+j,p.x,p.y,p.z);
        }
      }
    }
    // Relax the collar in place, with a fixed chest and distal arm boundary.
    for(let pass=0;pass<9;pass++){
      for(const [k,around] of neighbors){
        let x=0,y=0,z=0;
        for(const l of around){x+=raw[l];y+=raw[l+1];z+=raw[l+2]}
        temp[k]=x/around.length;temp[k+1]=y/around.length;temp[k+2]=z/around.length;
      }
      for(const [k] of neighbors)for(let a=k;a<k+3;a++)raw[a]+=(temp[a]-raw[a])*.64;
    }
    position.needsUpdate=true;
    g.computeVertexNormals();
  }
  g.userData.update=update;
}
