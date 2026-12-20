// Three.js rendering adapter. Exercise coordinates are centimetres, Y up.
// The local basis (+X radial, +Y tangent, +Z axial) follows each pose segment.
import * as T from "../vendor/three.module.min.js";
import {FEM,TORSO,UARM,FARM,HEAD,NECK,HIPJ,THIGH,SHIN,HAND,KNEE,FOOT,ANK,WRI,ELB} from "./anatomy-engine.js";
import {joinShoulders} from "./shoulders.js";
const body=new Set([TORSO,UARM,FARM,HEAD,NECK,HIPJ,THIGH,SHIN,HAND,KNEE,FOOT,ANK,WRI,ELB]);
const {sin,cos,PI,exp}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
function profile(rows,t){
  let i=1;
  while(i<rows.length-1&&t>rows[i][0])i++;
  const a=rows[i-1],b=rows[i],u=clamp((t-a[0])/(b[0]-a[0]||1));
  return a.map((v,k)=>v+(b[k]-v)*u);
}
const skull=[[0,4,2,3],[.07,8,4,4.5],[.22,8.5,7,6],[.36,8.7,9,7.1],[.52,8.4,10,7.6],[.71,8,9.7,7.5],[.85,6.6,8,6.3],[.96,4,4,3.8],[1,.2,.2,.2]];
const trunk=[[0,6,7,9],[.10,10.2,11.4,15.6],[.19,10.4,11.5,16],[.3,9.8,10.3,13.7],[.42,10.3,10.4,14.6],[.56,11.65,11.8,17.5],[.68,12.5,12,19.5],[.78,12.5,11,21],[.85,11.6,10,21.5],[.9,9.8,9.4,21],[.94,7.5,8,17],[.975,6.6,6.9,10],[1,5.4,5.8,6.4]];
const steel={rig:0x515c6c,pad:0x353948,plate:0x262b37,hub:0xa6b1c3,bar:0xd4dce8};
function surface(part,female,def,focus){
  const d=part.d,src=(female&&FEM.get(d))||d,human=body.has(d);
  const rows=d===HEAD?skull:d===TORSO?trunk:src.profile;
  const n=human?Math.max(32,src.N*2):Math.max(16,src.N),m=human?Math.max(18,src.R*2):src.R;
  const pos=[],col=[],ix=[],color=new T.Color();
  const selected=def.group?.[focus];
  for(let i=0;i<=m;i++){
    const t=i/m,[,front,back,width]=profile(rows,t);
    for(let j=0;j<n;j++){
      const a=j/n*2*PI,c=cos(a),s=sin(a);
      let height=0,coverage=0,primary=false;
      const u=t;
      for(const [key,amp,blobs] of src.muscles){
        for(const [v,b,h,w] of blobs){
          const angle=Math.abs(a-b)%(2*PI),dist=((u-v)/h)**2+(Math.min(angle,2*PI-angle)/w)**2;
          if(dist>9)continue;
          const val=exp(-1.1*dist);
          height+=amp*val;
          if(amp>0&&def.role[key]!=null){
            const score=val*(!selected||selected.includes(key)?1:.065);
            if(score>coverage){coverage=score;primary=def.role[key]===0}
          }
        }
      }
      let scale=1;
      if(d===TORSO){
        height*=.48;
        // Broader pectoral bellies and a shallower sternal groove.
        const gaussian=(x,r)=>exp(-((x/r)**2));
        if(c>0){
          const chest=gaussian(t-.738,.108)*gaussian(Math.abs(s)-.435,.38);
          height+=chest*2.8-.9*gaussian(s,.045)*gaussian(t-.74,.14);
          if(def.role.pec!=null&&(!selected||selected.includes("pec"))){
            coverage=Math.max(coverage,chest);primary=def.role.pec===0;
          }
          height+=gaussian(Math.abs(s)-.25,.23)*gaussian(t-.44,.15)*1.1;
        }
        if(female){
          scale=.94+.065*exp(-(((t-.15)/.115)**2))-.131*exp(-(((t-.415)/.157)**2))-.102*t;
          height+=2.9*exp(-(((t-.72)/.109)**2)-(((Math.abs(s)-.45)/.34)**2))*Math.max(0,c);
        }else scale=1+.036*t;
      }
      if(d===FARM||d===ELB||d===WRI||d===NECK)scale=female?.86:1.04;
      if(d===NECK)scale*=1+.32*exp(-((t*t)/.15));
      if(d===HEAD){
        scale=female?.96:1;
        height+=Math.max(0,c)*(1.9*exp(-((t-.41)**2/.004+s*s/.018))-1.1*exp(-((t-.51)**2/.002+(Math.abs(s)-.39)**2/.04)));
      }
      if(d===SHIN||d===THIGH)height*=female?.38:.56;
      if(female){
        if(d===SHIN||d===KNEE||d===ANK)scale=.87;
        if(d===THIGH)scale=.88+.09*exp(-((t*t)/.08));
        if(d===FARM||d===ELB||d===WRI)scale=.80;
        if(d===HIPJ||d===HAND||d===FOOT)scale=.91;
      }
      if(d===FARM)height*=.51;
      let cloth=d===HIPJ || d===FOOT || (d===TORSO&&(t<.24||(female&&t>.585&&t<.875))) || (d===THIGH&&t<.38);
      let edge=(d===TORSO&&(Math.abs(t-.224)<.009||(female&&Math.abs(t-.598)<.009)))||(d===THIGH&&Math.abs(t-.357)<.013);
      if(human&&cloth)height+=.32;
      const ru=Math.max(.04,(c>=0?front:back)+height)*scale,rv=Math.max(.04,width+height)*scale;
      pos.push(ru*c,rv*s,t);
      color.setHex(human?(edge?0xff791c:cloth?0x202937:0xa8b4c2):(steel[part.col]||0x777f8e));
      if(d===HEAD&&t>.62+.108*c+.065*c*c)color.setHex(0x242732);
      if(coverage>.07){
        const w=clamp((coverage-.07)*3.6);
        color.lerp(new T.Color(primary?0xff2417:0xff8308),w*w*(3-2*w));
      }
      col.push(color.r,color.g,color.b);
      if(i<m){
        const p=i*n+j,q=i*n+(j+1)%n;
        ix.push(p,q,q+n,p,q+n,p+n);
      }
    }
  }
  // Separate cap vertices so the flat end of each plate has a sharp rim.
  for(const end of [0,m]){
    const offset=pos.length/3;
    for(let j=0;j<n;j++){
      const k=(end*n+j)*3;
      pos.push(...pos.slice(k,k+3));col.push(...col.slice(k,k+3));
      if(j>1)ix.push(offset,offset+(end?j-1:j),offset+(end?j:j-1));
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  g.setIndex(ix);g.computeVertexNormals();
  if(d===TORSO){g.userData={n,m};joinShoulders(g,female,def,focus)}
  return g;
}
export function studio(canvas,def){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,1,1500);
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.06});
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.42});
  const pathMat=new T.LineBasicMaterial({color:0xffb24a,transparent:true,opacity:.85,depthTest:false});
  scene.add(new T.HemisphereLight(0xf2f5ff,0x747d94,1.0));
  const lights=[[0xfff8ec,2.25,-.55,.95,1],[0x9bcaff,2.6,.4,.4,-1],[0xffb788,1.1,-1,.2,-.8]].map(([color,power,x,y,z])=>{
    const light=new T.DirectionalLight(color,power);scene.add(light);return {light,x,y,z};
  });
  const floor=new T.Mesh(new T.CircleGeometry(92,80),new T.MeshBasicMaterial({color:0x64758a,transparent:true,opacity:.18,depthWrite:false}));
  floor.rotation.x=-PI/2;scene.add(floor);
  const lines=(def.path||[]).map(points=>{
    const line=new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),pathMat);
    line.renderOrder=3;scene.add(line);return line;
  });
  const hair=new T.Mesh(new T.SphereGeometry(4.6,24,18),new T.MeshStandardMaterial({color:0x22252f,roughness:.8}));
  scene.add(hair);
  const meshes=[],cache=new Map();
  const axis=new T.Vector3(),radial=new T.Vector3(),side=new T.Vector3(),mat=new T.Matrix4();
  let last;
  function draw(st,w,h,zoom){
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const {tg,span}=def.view||{tg:[0,80,8],span:205};
    const yaw=st.yaw*PI/180,pitch=st.pitch*PI/180;
    camera.position.set(-cos(yaw)*cos(pitch),sin(pitch),sin(yaw)*cos(pitch)).multiplyScalar(380).add(new T.Vector3(...tg));
    camera.aspect=w/h;camera.fov=2*Math.atan(span/(2*380*1.02*zoom*Math.min(1,w/h)))*180/PI;
    camera.lookAt(...tg);camera.updateProjectionMatrix();
    for(const {light,x,y,z} of lights)light.position.set(x,y,z).applyQuaternion(camera.quaternion);
    const appearance=st.gender+":"+st.focus;
    if(last!==appearance){cache.forEach(g=>g.dispose());cache.clear();last=appearance}
    scene.scale.setScalar(st.gender==="f"?.927:1);
    const pose=def.pose(def.phase(st.t).u);
    pose.forEach((p,i)=>{
      if(p.d===UARM)return;
      if(!cache.has(p.d))cache.set(p.d,surface(p,st.gender==="f",def,st.focus));
      let mesh=meshes[i];
      if(!mesh){mesh=meshes[i]=new T.Mesh(cache.get(p.d),skin);scene.add(mesh);mesh.matrixAutoUpdate=false}
      mesh.visible=true;mesh.geometry=cache.get(p.d);mesh.material=body.has(p.d)?skin:metal;
      axis.fromArray(p.B).sub(new T.Vector3(...p.A));
      const length=axis.length();if(length<.0001){mesh.visible=false;return}
      axis.normalize();radial.fromArray(p.u);radial.addScaledVector(axis,-radial.dot(axis));
      if(radial.lengthSq()<1e-7){radial.set(0,1,0);if(Math.abs(axis.y)>.9)radial.set(1,0,0);radial.addScaledVector(axis,-radial.dot(axis))}
      radial.normalize();side.crossVectors(axis,radial);
      if(p.d===HEAD){
        hair.visible=st.gender==="f";
        hair.position.fromArray(p.A).addScaledVector(axis,length*.85).addScaledVector(radial,-8.4);
      }
      mat.makeBasis(radial,side,axis.multiplyScalar(p.d===TORSO?length/60:length));mat.setPosition(...p.A);
      if(p.d===TORSO){mesh.frustumCulled=false;mesh.geometry.userData.update(mat,pose)}
      mesh.matrix.copy(mat);mesh.matrixWorldNeedsUpdate=true;
    });
    for(let i=pose.length;i<meshes.length;i++)if(meshes[i])meshes[i].visible=false;
    lines.forEach(l=>l.visible=st.path);
    renderer.render(scene,camera);
  }
  return {draw,dispose(){
    cache.forEach(g=>g.dispose());lines.forEach(l=>l.geometry.dispose());
    [skin,metal,pathMat,floor.geometry,floor.material,hair.geometry,hair.material].forEach(m=>m.dispose());
    renderer.dispose();
    if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
  }};
}
