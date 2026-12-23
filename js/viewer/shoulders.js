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
const sections=[[0,1.1,.01],[.45,2.85,1],[1.3,4.05,2.5],[2.25,5.05,4.2],[3.6,5.76,5.6],[5.6,6.09,7.3],[7.7,6.69,8.6],[9.6,6.88,9.46]];
function cranial(z,k){
 let i=1;
 while(i<sections.length-1&&sections[i][0]<z)i++;
 const a=sections[i-1],b=sections[i],p=sections[Math.max(i-2,0)],q=sections[Math.min(i+1,sections.length-1)];
 const d=b[0]-a[0],t=Math.max(0,Math.min(1,(z-a[0])/d));
 return a[k]+(b[k]-a[k])*t*t*(3-2*t)+d*t*(1-t)*((1-t)*(b[k]-p[k])/(b[0]-p[0])-t*(q[k]-a[k])/(q[0]-a[0]));
}
export function joinShoulders(g,female,def,focus){
  const {n,m}=g.userData;
  const vertices=Array.from(g.attributes.position.array),colors=Array.from(g.attributes.color.array);
  const index=[],arms=[],active=def.group[focus];
  // Ease the trapezius into the base of the neck.
  for(let i=2;i<vertices.length;i+=3){
    const t=vertices[i],side=Math.abs(vertices[i-1]);
    const back=smooth((4-vertices[i-2])/9);
    // Taper the ribcage above the waist, keeping the neck rim and lower torso fixed.
    const chest=smooth((t-.27)/.36)*(1-smooth((t-.90)/.10));
    vertices[i-1]*=1-(female?.072:.117)*chest;
    const slope=(female?5.55:6.59)*bell(side,13.85)+1.04*back-4.5;
    const y=Math.abs(vertices[i-1]);
    // Keep a soft clavicular plane under the muscle instead of a raised edge.
    const line=55.5+.08*y;
    const relief=.23*bell(t*60-line,2.35)*bell(y-8,6);
    const cord=bell(y-1.1-.34*(t*60-55),1.18)*smooth((t-.887)/.094);
    vertices[i-2]+=(1-back)*(relief+.56*cord-.64*bell(y,1.2)*bell(t*60-56,3));
    // Trapezius fibres fan out to the shoulder blades below the nape.
    const ridge=bell(y-5.1-.5*(58-t*60),3.9)*bell(t*60-54,8.9);
    vertices[i-2]-=back*((female?1.52:2.27)*ridge-.44*bell(y,1.6)*bell(t*60-52,10));
    const blade=bell(y-3.1-.38*(t*60-41),3.8)*bell(t*60-45,8.4);
    vertices[i-2]-=back*(female?.64:1.14)*blade;
    vertices[i]=t*60+smooth((t-.79)/.21)*slope;
    // Lower the front of the neckline to open the suprasternal notch.
    vertices[i]-=(1-back)*smooth((t-.88)/.12)*bell(side,6.6)*2.64;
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
  const neckStart=vertices.length/3, rows=26, neck=[];
  for(let r=1;r<=rows;r++)for(let j=0;j<n;j++){
    const a=j*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a),side=Math.abs(s),u=r/rows;
    const i=neckStart+(r-1)*n+j,first=r===1?m*n:i-n-j;
    const next=(j+1)%n;
    index.push(first+j,first+next,i-j+next,first+j,i-j+next,i);
    const rim=new V().fromArray(vertices,(m*n+j)*3);
    const front=Math.max(0,c),back=Math.max(0,-c);
    const cord=bell(side-(.34+.62*u),.207)*front**.54;
    const traps=bell(side-.784,.26)*back**.55;
    const size=female?4.15:4.91;
    const rad=size*(.948+.065*u)+(.24+.44*Math.sin(u*Math.PI))*cord
      +.18*bell(s,.23)*back+.26*bell(u-.455,.176)*bell(s,.25)*front
      +traps*(female?.72:1.14)*(1-u);
    const local=new V(c*rad*(1+.17*back)-.57,s*rad,4.62+2.86*back);
    // Posterior head sections in portrait space. Ease the nape into the
    // occiput with a rounded union, then tuck the last ring under the scalp.
    const border=smooth((.18-c)/.63);
    const tint=new T.Color().fromArray(colors,(m*n+j)*3).lerp(base,smooth(u/.48));
    if(def.role.utrap!=null&&(!active||active.includes('utrap')))
      tint.lerp(def.role.utrap===0?hot:warm,smooth(traps*1.72)*(1-smooth(u/.7)));
    colors.push(tint.r,tint.g,tint.b);vertices.push(0,0,0);
    neck.push({i,rim,local,u,c,s,back,traps,border});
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
      activate("bic",(female?bell(u-.536,.235):bell(u-.58,.265))*anterior**2);
      activate("brach",bell(u-.65,.153)*lateral**2.6*.79);
      activate("tric",bell(u-.515,.258)*posterior**1.5);
      const color=new T.Color().fromArray(colors,id*3).lerp(base,smooth(r/4)).lerp(main?hot:warm,smooth((power-.08)*2.4));
      const hollow=(female?.217:.091)*bell(u-.26-.106*lateral,.079)+.145*bell(front-.4,.177)*bell(u-.571,.206)*lateral
        +.045*bell(u+.252,.14)*anterior+.12*bell(u-.47,.16)*bell(front+.4,.175)*lateral
      color.multiplyScalar(1-hollow*(female?.63:1))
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
  // Feather the axillary folds across both sides of the shared armhole.
  // Bind the mask to ring indices so it follows the arm without swimming.
  const folds=new Map();
  for(const {begin,count,contour} of arms){
    const mid=Math.round(contour.reduce((v,p)=>v+p.id%n,0)/count);
    for(let i=bottom-7;i<top-2;i++)for(let j=mid-w-7;j<=mid+w+7;j++){
      const dj=Math.abs(j-mid);
      if(i>bottom && dj<w)continue;
      const front=vertices[(i*n+j)*3]>0;
      const weight=bell(i-bottom-5,9.1)*bell(dj-w,5.4)*(front?1:.62);
      if(weight>.015)folds.set(i*n+j,weight);
    }
    for(let j=0;j<count;j++){
      const {id}=contour[j],h=Math.floor(id/n)-bottom;
      const weight=bell(h-5,9.1)*bell(Math.abs(id%n-mid)-w,5.4)*(vertices[3*id]>0?1:.62);
      for(let r=0;r<10;r++){
        const mix=weight*bell(r,6.2);
        if(mix>.015)folds.set(begin+r*count+j,mix);
      }
    }
  }
  const links=new Map([...collar].map(i=>[i,new Set()]));
  for(const id of folds.keys())if(!links.has(id))links.set(id,new Set());
  for(let i=0;i<index.length;i+=3)for(let k=0;k<3;k++){
    const a=index[i+k];if(links.has(a))links.get(a).add(index[i+(k+1)%3]).add(index[i+(k+2)%3]);
  }
  const axilla=[...folds].map(([i,w])=>[3*i,[...links.get(i)].map(j=>3*j),.78*w]).filter(([,v])=>v.length);
  const neighbors=[...links].filter(([i,v])=>collar.has(i)&&v.size).map(([i,v])=>[3*i,[...v].map(j=>3*j)]);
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
  function update(matrix,pose,palms){
    const grips=palms?[...palms.values()]:[];
    const rims=[];
    const relevant=pose.filter(o=>o.d===UARM||o.d===FARM);
    const head=pose.find(o=>o.d===HEAD);
    const current=[grips.map(h=>[h.kind,...h.matrix.elements]),pose.shrug,head.A,head.B,head.u].join()+matrix.elements.join()+relevant.map(o=>[o.A,o.B].join()).join();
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
    for(const {i,rim,local,u,c,s,back,traps,border} of neck){
      target.copy(origin).addScaledVector(ahead,local.x).addScaledVector(lateral,local.y).addScaledVector(axis,local.z);
      // Spread neck flexion over the cervical segment and narrow below the jaw.
      const taper=1-(1-u)**3.7;
      point.copy(rim).lerp(target,taper);
      point.z=rim.z+(target.z-rim.z)*u;
      point.z+=shrug*riseAt(rim.y,rim.z)*(1-u)**3;
      point.y+=s*(1-u)**3*(.18*back+shrug*.37*traps);
      if(border>0 && u>.16){
        target.copy(point).sub(origin);
        const h=target.dot(axis);
        if(h>-2.6){
          const x=target.dot(ahead),y=target.dot(lateral);
          const w=(female?.963-.092*bell(h-3,3.5):1)*cranial(h,1),d=cranial(h,2);
          const r=Math.hypot(x,y);
          const radius=r/Math.max(.001,Math.hypot(x/d,y/w));
          const pad=1.46+2.34*back;
          const union=Math.max(radius,r)+Math.max(0,pad-Math.abs(radius-r))**2/(4*pad);
          const delta=(union-r-.15*smooth((u-.78)/.22))*border*smooth((h+2.6)/3.6)*smooth((u-.16)/.24);
          point.addScaledVector(ahead,delta*x/Math.max(.001,r)).addScaledVector(lateral,delta*y/Math.max(.001,r));
        }
      }
      position.setXYZ(i,point.x,point.y,point.z);
    }
    // Match by torso-local lateral coordinate, including supine and side-lying poses.
    const limbs=relevant.filter(o=>o.d===UARM).sort((a,b)=>vec(a.A).applyMatrix4(inv).y-vec(b.A).applyMatrix4(inv).y);
    for(const {sign,begin,count,contour,rig} of arms){
      const limb=limbs[sign>0?1:0];
      const shoulder=vec(limb.A).applyMatrix4(inv),elbow=vec(limb.B).applyMatrix4(inv);
      // Set the visual pivot inside the deltoid while keeping the hand targets.
      shoulder.y*=female?.796:.888;
      shoulder.z-=female?2.12:2.37;
      const bone=elbow.clone().sub(shoulder).normalize();
      const lift=rig.drive(bone,position);
      shoulder.z+=(female?2.42:2.67)*lift;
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
        const radius=(female?6.26:7.69)*(1+.041*up+.036*lift*up)+(female?.65:1)*(lobes-sulcus);
        center.copy(shoulder).addScaledVector(bone,2.25).addScaledVector(along,radius);
        const end=q.copy(shoulder).addScaledVector(bone,6).addScaledVector(normal,radius*.89);
        for(let r=1;r<=steps;r++){
          const u=(r-8)/20;
          if(r<=8){
            const t=r/8,t2=t*t,t3=t2*t;
            p.copy(start).lerp(center,3*t2-2*t3);
            p.z+=rise*4.28*(1-3*t2+2*t3);
            const fold=female?1-.65*smooth((-s+.13)/.82):1-.72*smooth((-s+.23)/.88);
            p.addScaledVector(along,fold*Math.sin(t*3.14159)**2*(1.53*lobes-.42*sulcus)*smooth(t/.67));
            // Round the anterior head and leave a diagonal deltopectoral groove.
            const arc=Math.sin(t*Math.PI);
            p.addScaledVector(along,(female?.69:1)*arc*arc*(fold*2.48*Math.max(0,c)**2+1.48*up));
            p.addScaledVector(out,(t3-2*t2+t)*Math.abs(center.y-start.y)*.95);
            p.addScaledVector(end,t3-t2).addScaledVector(center,t2-t3);
          }else{
            // A longer distal belly at extension shortens gradually through a curl.
            const bicep=(female?bell(u-.554+.042*flex,.224-.025*flex)
              :bell(u-.615+.087*flex,.273-.051*flex))*Math.max(0,c)**1.9;
            const groove=bell(Math.abs(c)-.46,.16)*bell(u-.54,.21);
            const tricep=(.84*bell(u-.46,.225)+.35*bell(u-.62,.14))*Math.max(0,-c)**1.7;
            const brachialis=bell(u-.665,.14)*up**4;
            const longHead=bell(u-.52,.22)*bell(c+.73,.23)*.32;
            const tendon=bell(u-.836,.11)*bell(c-.96,.22)*.21;
            const taper=1-smooth((u-.78)/.22);
            const width=female?4.25+1.28*(1-u)+.99*bell(u-.495,.31)-.065*bell(u-.30,.092)+.54*bell(u-.54,.22)+.55*bell(u-.24,.126)*up
              :5.0+1.25*(1-u)+.73*bell(u-.485,.32)+.14*up*bell(u-.32,.205);
            const peak=(female?.85:1.79)*(bicep*(1+.57*flex)+tricep*(1.04-.23*flex)+(female?.55:.39)*brachialis+longHead+tendon-.28*groove);
            let rad=width+(radius-5.75)*bell(u,.251)+peak*taper-.46*smooth((u-.89)/.11);
            rad+=((female?.69:.48)*(.64*lobes-.51*sulcus)*bell(u-.179,.12)-(female?.16:.04)*bell(u-.352,.092))*(.4+.6*up);
            // Deltoid tapers farther down the outside of the humerus.
            const cut=u-.258-.115*up
            rad+=(female?.62:.32)*(.85*bell(cut+.139,.129)-.51*bell(cut,.079)
              +.36*bell(u-.59,.162)*bell(c-.16,.29)*up)*smooth(u/.164)
            rad*=female?.797+.19*bell(u,.24):1;
            p.copy(shoulder).lerp(elbow,u).addScaledVector(bone,2.25*(1-u)**3);
            p.addScaledVector(normal,rad);
            p.lerp(center,1-smooth(u/.215));
            p.addScaledVector(normal,(female?.69:.29)*bell(u-.142,.108)*up*smooth(u/.145));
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
          const radius=size*((female?3.92:4.98)+olecranon+.31*s*s*bell(t+.14,.29));
          const edge=t<0?high:size*(5.27+.36*s*s)+(female?0:.38+.08*up);
          const v=frame.point(normal,t,ext,radius+(edge-radius)*Math.abs(t)**(female?1.55:1.36));
          position.setXYZ(offset+r*count,v.x,v.y,v.z);
        }
        frame.orient(ray.copy(normal));
        for(let r=1;r<=foreRows;r++){
          const u=.23+.77*r/foreRows;
          const belly=bell(u-.29,.255),cord=bell(u-.74,.21)*bell(Math.abs(c)-.49,.17);
          // Distribute forearm volume along the shaft and meet the original hand pivot.
          const fullness=.47*bell(u-.39,.35)+.14*up*bell(u-.39,.26);
          const twist=.51*(u-.38)
          const relief=bell(u-.41,.238)*(.51*bell(c-.64+twist,.33)*up
            -.31*bell(c-.19+twist,.16)*up+.31*bell(c+.39,.35))-.32*bell(u-.79,.16)
          const radius=female?size*relief+size*(2.66+2.4*(1-u)+(.82+.38*s*s)*belly+.14*cord-.38*smooth((u-.935)/.065))
            :2.69+2.82*(1-u)+(.71+.18*s*s)*bell(u-.35,.285)+fullness
              +.42*relief+.19*bell(u-.786,.155)-.14*smooth((u-.954)/.046);
          p.copy(elbow).addScaledVector(lower,fl*u).addScaledVector(ray,radius);
          position.setXYZ(offset+(transition+r)*count,p.x,p.y,p.z);
        }
      }
      const palm=grips.find(h=>h.arm===fore);
      if(palm)rims.push(joinPalm(position,begin+(steps+transition+foreRows-1)*count,count,
        elbow,lower,fl,palm,inv,female));
    }
    for(const {begin,count} of arms)relax(position,begin+(steps-2)*count,count,transition+3);
    if(shrug)for(let k=0;k<rest.length;k+=3)raw[k+2]+=shrug*riseAt(rest[k+1],rest[k+2]);
    // Feather the broad upper trapezius into the medial shoulder.
    for(let id=(m-10)*n;id<neckStart+rows*n;id++){
      const k=id*3, y=Math.abs(raw[k+1]), z=raw[k+2];
      const w=smooth((z-51)/7)*smooth((66-z)/6)*smooth((8-raw[k])/7);
      raw[k+2]+=w*(female?1.86:3.02)*bell(y-8.7,7.75);
    }
    // Relax the collar in place, with a fixed chest and distal arm boundary.
    for(let pass=0;pass<7;pass++){
      for(const [k,around] of neighbors){
        let x=0,y=0,z=0;
        for(const l of around){x+=raw[l];y+=raw[l+1];z+=raw[l+2]}
        temp[k]=x/around.length;temp[k+1]=y/around.length;temp[k+2]=z/around.length;
      }
      for(const [k] of neighbors)for(let a=k;a<k+3;a++)raw[a]+=(temp[a]-raw[a])*.64;
    }
    // Soften just the lower corners without rounding off the deltoid cap.
    for(let pass=0;pass<17;pass++){
      for(const [k,around,w] of axilla){
        let x=0,y=0,z=0;
        for(const l of around){x+=raw[l];y+=raw[l+1];z+=raw[l+2]}
        temp[k]=raw[k]+w*(x/around.length-raw[k]);
        temp[k+1]=raw[k+1]+w*(y/around.length-raw[k+1]);
        temp[k+2]=raw[k+2]+w*(z/around.length-raw[k+2]);
      }
      for(const [k] of axilla){raw[k]=temp[k];raw[k+1]=temp[k+1];raw[k+2]=temp[k+2]}
    }
    // Give the trapezius a sloping silhouette across the collar and scapula.
    for(const [k] of neighbors){
      const x=raw[k],y=Math.abs(raw[k+1]),z=raw[k+2];
      const fade=smooth((z-50)/9)*smooth((66-z)/5)*smooth((y-4)/5)*smooth((19-y)/9);
      raw[k+2]+=(female?.85:1.46)*fade*smooth((9-x)/8);
      // Slight convexity on the anterior slope above the clavicle.
      const crest=bell(z-62+.42*(y-6),2.45)*smooth((y-4)/3)*smooth((18-y)/5);
      raw[k]+=(female?.57:.96)*crest*smooth(x/4);
    }
    // Carry the sternocleidomastoid down into the clavicular plane.
    for(let id=(m-10)*n;id<neckStart+rows*n;id++){
      const k=3*id,x=raw[k],y=Math.abs(raw[k+1]),z=raw[k+2];
      if(x<1||y>7||z<52||z>66)continue;
      const w=smooth((z-52)/5)*smooth((66-z)/5)*smooth((x-1)/3);
      raw[k]+=w*(female?.21:.31)*(bell(y-1.1-.33*(z-56),1.11)-.45*bell(y,1.2));
    }
    position.needsUpdate=true;
    g.computeVertexNormals();
    for(const {end,n,normals} of rims)for(let j=0;j<n;j++){
      const a=normals[j];
      g.attributes.normal.setXYZ(end+j,a.x,a.y,a.z);
    }
  }
  g.userData.update=update;
}

// Loft the final forearm rings into the hand in torso space. Transport the
// radial basis with the wrist bend so pronation does not wind up the skin.
function joinPalm(pos,end,n,elbow,dir,length,hand,inverse,female){
  const mat=inverse.clone().multiply(hand.matrix),attr=hand.geometry.attributes;
  const grip=hand.kind==='grip',first=32*(grip?2:3),span=grip?(hand.reverse?13:9):7;
  const center=new V(),edge=[],norm=[],normals=[];
  const nm=new T.Matrix3().getNormalMatrix(mat);
  for(let i=0;i<32;i++){
    const pt=new V().fromBufferAttribute(attr.position,first+i).applyMatrix4(mat);
    edge.push(pt);center.add(pt);
    norm.push(new V().fromBufferAttribute(attr.normal,first+i).applyNormalMatrix(nm));
  }
  center.multiplyScalar(1/32);
  const a=edge[0].clone().sub(center).normalize(),b=edge[8].clone().sub(center).normalize();
  const axis=new V(0,0,1).transformDirection(mat);
  const rot=new T.Quaternion().setFromUnitVectors(dir,axis);
  const base=elbow.clone().addScaledVector(dir,length*(1-span*.77/20));
  const distance=base.distanceTo(center),ray=new V(),turn=new V(),p=new V(),q=new V();
  for(let j=0;j<n;j++){
    ray.fromBufferAttribute(pos,end-span*n+j).sub(base);
    const radius=ray.length();ray.normalize();
    turn.copy(ray).applyQuaternion(rot);
    const phase=(Math.atan2(turn.dot(b),turn.dot(a))*16/Math.PI+32)%32;
    const i=Math.floor(phase),next=(i+1)%32,mix=phase-i;
    const tip=edge[i].clone().lerp(edge[next],mix);
    const normal=norm[i].clone().lerp(norm[next],mix).normalize();
    normals.push(normal);
    // Ease inside the rim to avoid subpixel cracks along the palm polygon.
    tip.addScaledVector(normal,-.034).addScaledVector(axis,.047);
    for(let r=1;r<=span;r++){
      const t=r/span,u=1-t;
      const waist=(female?2.25:2.72);
      const radial=radius+(waist-radius)*smooth(t/.81);
      p.copy(base).addScaledVector(dir,distance*t*.83).addScaledVector(ray,radial);
      q.copy(tip).addScaledVector(axis,-distance*u*.81);
      const blend=smooth((t-.22)/.78);
      p.lerp(q,blend);
      if(hand.kind==='flat'){
        // Bow the heel of a planted palm through the wrist bend.
        p.addScaledVector(axis,-.48*Math.sin(t*Math.PI)**2*(1-Math.abs(axis.dot(dir))));
      }
      pos.setXYZ(end+(r-span)*n+j,p.x,p.y,p.z);
    }
  }
  return {end,n,normals};
}
