import {hinge,strip,relax} from "./joints.js";
// One indexed skin, from the chest/back through the shoulder to each elbow.
// Local coordinates: X = forward, Y = lateral, Z = up the spine (centimetres).
import {girdle} from "./girdle.js";
import * as T from "../vendor/three.module.min.js";
import {UARM,FARM,HEAD,TORSO} from "./anatomy-engine.js";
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
    const back=smooth((4-vertices[i-2])/9);
    const slope=(female?3.48:4.76)*bell(side,10.8)+.82*back-1.18;
    vertices[i]=t*60+smooth((t-.83)/.17)*slope;
    // Lower the front of the neckline to open the suprasternal notch.
    vertices[i]-=(1-back)*smooth((t-.88)/.12)*bell(side,5.4)*3.25;
  }
  const bottom=m-24,top=m-2,w=12;
  for(let k=0;k<g.index.count;k+=3){
    const id=g.index.array[k],i=Math.floor(id/n),j=id%n;
    if(i<19||i===m+1)continue;
    if(id>=(m+2)*n)continue; // replace top cap with cervical surface
    if(i>=bottom&&i<top&&[n/4,3*n/4].some(c=>j>=c-w&&j<c+w))continue;
    index.push(...g.index.array.subarray(k,k+3));
  }
  // Share the torso rim to make a single, continuously shaded neckline.
  const rest=vertices.slice(0,(m+1)*n*3);
  const riseAt=(y,z)=>4.45*smooth((z-34)/24)*(.52+.48*smooth((Math.abs(y)-4)/14))*smooth(Math.abs(y)/6.6);
  const neckStart=vertices.length/3, rows=18, neck=[];
  for(let r=1;r<=rows;r++)for(let j=0;j<n;j++){
    const a=j*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a),side=Math.abs(s),u=r/rows;
    const i=neckStart+(r-1)*n+j,first=r===1?m*n:i-n-j;
    const next=(j+1)%n;
    index.push(first+j,first+next,i-j+next,first+j,i-j+next,i);
    const rim=new V().fromArray(vertices,(m*n+j)*3);
    const front=Math.max(0,c),back=Math.max(0,-c);
    const cord=bell(side-(.31+.68*u),.128)*front**.48;
    const traps=bell(side-.784,.26)*back**.55;
    const size=female?4.02:4.87;
    const rad=size*(.96+.06*u)+(.22+.54*Math.sin(u*Math.PI))*cord
      +.42*bell(s,.18)*back+.37*bell(u-.45,.147)*bell(s,.21)*front
      +traps*(female?.76:1.17)*(1-u);
    const local=new V(c*rad-.47,s*rad,4.76+2.65*back);
    const tint=new T.Color().fromArray(colors,(m*n+j)*3).lerp(base,smooth(u/.48));
    if(def.role.utrap!=null&&(!active||active.includes('utrap')))
      tint.lerp(def.role.utrap===0?hot:warm,smooth(traps*1.72)*(1-smooth(u/.7)));
    colors.push(tint.r,tint.g,tint.b);vertices.push(0,0,0);
    neck.push({i,rim,local,u,c,s,back,traps});
  }
  const steps=24,transition=18,foreRows=20;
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
      const u=(r-8)/20,deltoid=bell(u-.058,.243)*smooth(r/5);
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
    // Continue the exact same perimeter into the forearm.
    for(let r=1;r<=transition+foreRows;r++){
      const offset=begin+(steps+r-1)*count;
      strip(index,offset-count,offset,count);
      for(let j=0;j<count;j++){
        vertices.push(0,0,0);
        const color=base.clone();
        if(def.role.fore!=null&&(!active||active.includes('fore'))){
          const u=.23+.77*(r-transition)/foreRows;
          color.lerp(def.role.fore===0?hot:warm,smooth((u-.08)/.21)*smooth((.84-u)/.36));
        }
        colors.push(color.r,color.g,color.b);
      }
    }
    const cap=begin+(steps+transition+foreRows-1)*count;
    for(let j=2;j<count;j++)index.push(cap,cap+j-1,cap+j);
    arms.push({sign,begin,contour,count,rig:girdle(sign,vertices,g.attributes.position.count)});
  }
  const position=new T.Float32BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',position);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.deleteAttribute("normal");g.setIndex(index);
  const inv=new T.Matrix4(),from=new V(),to=new V(),center=new V(),p=new V(),q=new V();
  const collar=new Set();
  for(let i=(m-5)*n;i<(m+1)*n;i++)collar.add(i);
  for(let i=neckStart;i<neckStart+6*n;i++)collar.add(i);
  for(const arm of arms)for(const {id} of arm.contour)collar.add(id);
  for(const {begin,count} of arms)for(let i=0;i<15*count;i++)collar.add(begin+i);
  const links=new Map([...collar].map(i=>[i,new Set()]));
  for(let i=0;i<index.length;i+=3)for(let k=0;k<3;k++){
    const a=index[i+k];if(links.has(a))links.get(a).add(index[i+(k+1)%3]).add(index[i+(k+2)%3]);
  }
  const neighbors=[...links].filter(([,v])=>v.size).map(([i,v])=>[3*i,[...v].map(j=>3*j)]);
  const raw=position.array,temp=new Float32Array(raw.length);
  let key="";
  // Find a reliable flexion plane once per arm, in torso coordinates.
  // This stays deterministic when scrubbing, reversing or skipping frames.
  const poles=new Map();
  if(def.pose)for(const u of [0,.25,.5,.75,1]){
    const sample=def.pose(u),torso=sample.find(o=>o.d===TORSO);
    if(!torso)continue;
    const z=vec(torso.B).sub(vec(torso.A)).normalize();
    const y=z.clone().cross(vec(torso.u)).normalize(),x=y.clone().cross(z);
    const local=new T.Matrix4().makeBasis(x,y,z).invert();
    const upper=sample.filter(o=>o.d===UARM).sort((a,b)=>vec(a.A).sub(vec(b.A)).dot(y));
    for(const sign of [-1,1]){
      const arm=upper[sign>0?1:0];
      if(!arm)continue;
      const fore=sample.find(o=>o.d===FARM&&vec(o.A).distanceToSquared(vec(arm.B))<1);
      if(!fore)continue;
      const axis=vec(arm.B).sub(vec(arm.A)).transformDirection(local);
      const bend=vec(fore.B).sub(vec(fore.A)).transformDirection(local);
      const angle=Math.acos(T.MathUtils.clamp(axis.dot(bend),-1,1));
      const score=Math.abs(angle-1.05);
      if(angle>.38&&score<(poles.get(sign)?.score??Infinity)){
        bend.addScaledVector(axis,-bend.dot(axis)).normalize();
        poles.set(sign,{axis,bend,score});
      }
    }
  }
  function update(matrix,pose){
    const relevant=pose.filter(o=>o.d===UARM||o.d===FARM);
    const head=pose.find(o=>o.d===HEAD);
    const current=[pose.shrug,head.A,head.B,head.u].join()+matrix.elements.join()+relevant.map(o=>[o.A,o.B].join()).join();
    if(key===current)return;
    key=current;
    inv.copy(matrix).invert();
    const origin=vec(head.A).applyMatrix4(inv),axis=vec(head.B).applyMatrix4(inv).sub(origin).normalize();
    const ahead=vec(head.u).transformDirection(inv);
    ahead.addScaledVector(axis,-ahead.dot(axis)).normalize();
    const lateral=axis.clone().cross(ahead);
    const target=new V(),point=new V();
    const shrug=pose.shrug||0;
    raw.set(rest);
    for(const {i,rim,local,u,c,s,back,traps} of neck){
      target.copy(origin).addScaledVector(ahead,local.x).addScaledVector(lateral,local.y).addScaledVector(axis,local.z);
      const taper=1-(1-u)**3;
      point.copy(rim).lerp(target,taper);
      point.z=rim.z+(target.z-rim.z)*u;
      // Raise the posterolateral neck root with the clavicles.
      point.z+=shrug*riseAt(rim.y,rim.z)*(1-u)**2;
      point.y+=s*(1-u)**2*(.26*back+shrug*.78*traps);
      point.x-=back*traps*(1-u)**2*.32;
      position.setXYZ(i,point.x,point.y,point.z);
    }
    // Match by torso-local lateral coordinate, including supine and side-lying poses.
    const limbs=relevant.filter(o=>o.d===UARM).sort((a,b)=>vec(a.A).applyMatrix4(inv).y-vec(b.A).applyMatrix4(inv).y);
    for(const {sign,begin,count,contour,rig} of arms){
      const limb=limbs[sign>0?1:0];
      const shoulder=vec(limb.A).applyMatrix4(inv),elbow=vec(limb.B).applyMatrix4(inv);
      if(female)shoulder.y*=.86;
      shoulder.z-=.95;
      const bone=elbow.clone().sub(shoulder).normalize();
      const lift=rig.drive(bone,position);
      shoulder.z+=1.25*lift;
      bone.subVectors(elbow,shoulder).normalize();
      const fore=relevant.find(o=>o.d===FARM&&vec(o.A).distanceToSquared(vec(limb.B))<1);
      const flex=fore?(1-bone.dot(vec(fore.B).applyMatrix4(inv).sub(elbow).normalize()))*.5:0;
      const lower=vec(fore.B).applyMatrix4(inv).sub(elbow);
      const fl=lower.length(),ul=elbow.distanceTo(shoulder);
      lower.normalize();
      const frame=hinge(bone,lower,elbow),ray=new V();
      const out=new V(0,sign,0),rot=new T.Quaternion().setFromUnitVectors(out,bone);
      const ref=poles.get(sign);
      const pole=ref?ref.bend.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(ref.axis,bone)):new V(1,0,0).applyQuaternion(rot);
      const trust=smooth((frame.angle-.30)/.52);
      const half=new T.Quaternion().slerp(rot,.52);
      for(let j=0;j<count;j++){
        const {id,start,phi}=contour[j];
        const rise=shrug*riseAt(start.y,start.z)/4.28;

        position.setXYZ(id,start.x,start.y,start.z);
        const c=Math.cos(phi),s=-sign*Math.sin(phi),up=Math.max(0,s);
        const along=from.set(c,0,s).applyQuaternion(half);
        const normal=to.set(c,0,s).applyQuaternion(rot);
        const lobes=.78*bell(c-.81,.31)+.68*bell(c+.81,.34)+.85*up**5;
        const sulcus=.39*bell(Math.abs(c)-.49,.145)*up;
        const radius=(female?6.53:8.37)*(1+.041*up+.036*lift*up)+(female?.65:1)*(lobes-sulcus);
        center.copy(shoulder).addScaledVector(bone,2.25).addScaledVector(along,radius);
        const end=q.copy(shoulder).addScaledVector(bone,6).addScaledVector(normal,radius*.89);
        for(let r=1;r<=steps;r++){
          const u=(r-8)/20;
          if(r<=8){
            const t=r/8,t2=t*t,t3=t2*t;
            p.copy(start).lerp(center,3*t2-2*t3);
            p.z+=rise*4.28*(1-3*t2+2*t3);
            p.addScaledVector(along,Math.sin(t*3.14159)**2*(1.1*lobes-.42*sulcus)*smooth(t/.67));
            p.addScaledVector(out,(t3-2*t2+t)*Math.abs(center.y-start.y)*.95);
            p.addScaledVector(end,t3-t2).addScaledVector(center,t2-t3);
          }else{
            const bicep=bell(u-.554+.042*flex,.224-.025*flex)*Math.max(0,c)**1.9;
            const groove=bell(Math.abs(c)-.46,.16)*bell(u-.54,.21);
            const tricep=(.84*bell(u-.46,.225)+.35*bell(u-.62,.14))*Math.max(0,-c)**1.7;
            const brachialis=bell(u-.665,.14)*up**4;
            const longHead=bell(u-.52,.22)*bell(c+.73,.23)*.32;
            const tendon=bell(u-.836,.11)*bell(c-.96,.22)*.21;
            const taper=1-smooth((u-.78)/.22);
            const width=4.25+1.28*(1-u)+.99*bell(u-.495,.31)-.09*bell(u-.306,.088);
            const peak=(female?.68:1.55)*(bicep*(1+.57*flex)+tricep*(1.15-.23*flex)+.55*brachialis+longHead+tendon-.22*groove);
            let rad=width+(radius-5.75)*bell(u,.232)+peak*taper-.46*smooth((u-.89)/.11);
            rad+=((female?.69:1)*(.64*lobes-.51*sulcus)*bell(u-.179,.12)-.16*bell(u-.352,.092))*(.4+.6*up);
            rad*=female?.797+.19*bell(u,.24):1;
            p.copy(shoulder).lerp(elbow,u).addScaledVector(bone,2.25*(1-u)**3);
            p.addScaledVector(normal,rad);
            p.lerp(center,1-smooth(u/.215));
            p.addScaledVector(normal,.69*bell(u-.142,.108)*up*smooth(u/.145));
          }
          position.setXYZ(begin+(r-1)*count+j,p.x,p.y,p.z);
        }
        const size=female?.805:1,offset=begin+(steps-1)*count+j;
        const high=p.distanceTo(q.copy(shoulder).lerp(elbow,.8));
        // At extension the instantaneous hinge can reverse sign. Anchor the
        // tip in the sampled arm plane, handing off to the hinge only in flexion.
        const outside=(1-trust)*Math.max(0,-normal.dot(pole))**5+trust*Math.max(0,-normal.dot(frame.bend))**5;
        for(let r=1;r<=transition;r++){
          const t=2*r/transition-1;
          const ext=t<0?.2*ul:.23*fl;
          const olecranon=.66*outside*bell(t,.29);
          const radius=size*((female?3.92:4.20)+olecranon+.31*s*s*bell(t+.14,.29));
          const edge=t<0?high:size*(5.27+.36*s*s)+(female?0:.69+.17*up);
          const v=frame.point(normal,t,ext,radius+(edge-radius)*Math.abs(t)**1.55);
          position.setXYZ(offset+r*count,v.x,v.y,v.z);
        }
        frame.orient(ray.copy(normal));
        for(let r=1;r<=foreRows;r++){
          const u=.23+.77*r/foreRows;
          const belly=bell(u-.29,.255),cord=bell(u-.74,.21)*bell(Math.abs(c)-.49,.17);
          const fullness=female?0:(.76*bell(u-.355,.32)+.29*bell(u-.64,.22)+.24*up*bell(u-.39,.23)+.13*cord)*(1-smooth((u-.75)/.19));
          const radius=fullness+size*(2.66+2.4*(1-u)+(.82+.38*s*s)*belly+.14*cord-.38*smooth((u-.935)/.065));
          p.copy(elbow).addScaledVector(lower,fl*u).addScaledVector(ray,radius);
          position.setXYZ(offset+(transition+r)*count,p.x,p.y,p.z);
        }
      }
    }
    for(const {begin,count} of arms)relax(position,begin+(steps-2)*count,count,transition+3);
    if(shrug)for(let k=0;k<rest.length;k+=3)raw[k+2]+=shrug*riseAt(rest[k+1],rest[k+2]);
    // Relax the collar in place, with a fixed chest and distal arm boundary.
    for(let pass=0;pass<10;pass++){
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
