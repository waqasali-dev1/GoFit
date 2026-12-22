import {pelvis} from "./pelvis.js";
import {handGeometry,handFrame,wristGeometry} from "./hands.js";
import {trainer} from "./foot.js";
import {buildLeg} from "./joints.js";
import {portrait} from "./portrait.js";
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
const trunk=[[0,6,7,9],[.10,10.2,11.4,15.6],[.19,10.4,11.5,16],[.3,9.8,10.3,13.7],[.42,10.3,10.4,14.6],[.56,11.65,11.8,17.5],[.68,12.5,12,19.5],[.78,12.5,11,21],[.85,11.6,10,21.5],[.9,9.8,9.4,21],[.94,7.5,8,17],[.975,6.6,6.9,10],[1,5.4,5.8,6.4]];
const steel={rig:0x515c6c,pad:0x353948,plate:0x262b37,hub:0xa6b1c3,bar:0xd4dce8};
export function surface(part,female,def,focus){
  if(part.d===FOOT)return trainer(female);
  if(part.d===HEAD)return portrait(female);
  const d=part.d,src=(female&&FEM.get(d))||d,human=body.has(d);
  const rows=d===TORSO?trunk:src.profile;
  const n=(d===SHIN||d===THIGH)?52:human?Math.max(32,src.N*2):Math.max(16,src.N),m=human?Math.max(18,src.R*2):src.R;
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
          const upper=d===TORSO && ["pec","stern","utrap","trap","rhomb"].includes(key);
          height+=amp*val*(upper?.22:1);
          if(amp>0&&def.role[key]!=null&&!(d===TORSO&&key==="pec")){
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
          // Paired pecs: fan toward the humerus, fading into the upper chest.
          const y=Math.abs(s),z=t-.022*y,mid=1-gaussian(y,.079);
          const fan=exp(-(((z-.73)/.116)**4)-(((y-.41)/.415)**4));
          const shelf=gaussian(z-.614,.022)*gaussian(y-.37,.37);
          const clav=gaussian(t-.869-.034*y+.01*sin(7*y),.022)*gaussian(y-.38,.41);
          const notch=gaussian(y,.093)*gaussian(t-.886,.05);
          height+=(female?1.18:2.46)*fan*(.49+.51*mid)-.19*shelf
             +(female?.64:1.06)*clav-.83*notch-.59*gaussian(y,.044)*gaussian(t-.765,.14)
             -.88*gaussian(y-.775+.73*(t-.77),.068)*gaussian(t-.806,.096);
          height+=.86*gaussian(y-.34,.34)*gaussian(t-.816,.071);
          if(def.role.pec!=null&&(!selected||selected.includes("pec"))){
            const pecZone=clamp((.92-y)*5)*clamp(y*10)*(.58*fan+.59*chest);
            if(pecZone>coverage){coverage=pecZone;primary=def.role.pec===0;}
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
      // Model muscle bellies in the limb's rotating local frame.
      const bump=(z,w,a0,b)=>exp(-(((t-z)/w)**2+2*(1-cos(a-a0))/(b*b)));
      if(d===NECK){
        const cord=(Math.abs(s)-(.34+.57*t))/.16;
        height+=.43*exp(-cord*cord)*Math.max(0,c)*sin(PI*t);
        scale*=.96+.13*(1-t)**3;
      }
      if(d===FARM)height+=.96*bump(.245,.21,1.04-.48*t,.44)+.85*bump(.32,.26,-.98+.45*t,.42)
         +.35*bump(.71,.19,.3,.17)+.33*bump(.72,.21,-.39,.18);
      if(d===THIGH)height+=.98*bump(.763,.15,.67,.42)+.98*bump(.763,.15,-.67,.42)
        +.75*bump(.56,.16,0,.49)-.32*bump(.83,.088,0,.31);
      if(d===SHIN)height+=.84*bump(.44,.22,PI-.67,.45)+.84*bump(.44,.22,PI+.67,.45)
        +.55*bump(.78,.21,PI,.19);
      if(d===TORSO){
        const y=Math.abs(s);
        if(c<0){
          const band=(x,b)=>exp(-((x/b)**2));
          const mass=band(y-.22-.72*(t-.7),.245)*band(t-.806,.182);
          height+=(female?.95:1.68)*mass-.59*band(y,.052)*band(t-.78,.24)
           +.72*band(y-.58,.224)*band(t-.77,.095)-.44*band(y-.47,.093)*band(t-.704,.09);
        }
        if(def.role.utrap!=null&&(!selected||selected.includes('utrap'))){
          const score=exp(-(((t-.982+.054*y)/.072)**2)-(((y-.56)/.48)**2))*clamp((.58-c)*1.6);
          if(score>coverage){coverage=score;primary=def.role.utrap===0}
        }
        height+=.55*bump(.78,.136,PI-.53,.37)+.55*bump(.78,.136,PI+.53,.37)
          +.51*bump(.48,.21,PI-.23,.14)+.51*bump(.48,.21,PI+.23,.14);
      }
      if(d===TORSO){
        // The external oblique fans from the lower ribs down toward the pelvis.
        const az=Math.acos(c),line=.85+.87*(t-.28),v=t-.15*(az-.84)
        const belly=exp(-(((az-line)/.39)**2)-(((t-.409)/.175)**4))
        const seam=exp(-(((az-line+.386)/.099)**2)-(((t-.418)/.17)**4))
        const ridge=(z,w)=>exp(-(((v-z)/w)**2))
        const ribs=ridge(.39,.032)+ridge(.459,.032)+ridge(.527,.033)
        height+=(female?.65:1)*(belly*(1.12+.51*ribs)-.46*seam+
         .58*ridge(.258,.033)*exp(-(((az-.94)/.56)**2)))
        const key=def.role.obliq!=null?'obliq':'abs'
        if(focus==='obliq')coverage=0
        if(def.role[key]!=null&&(!selected||focus===key||selected.includes(key))&&belly>coverage){
          coverage=belly;primary=def.role[key]===0
        }
      }
      if(d===SHIN||d===THIGH)height*=female?.38:.56;
      if(female){
        if(d===SHIN||d===KNEE||d===ANK)scale=.87;
        if(d===THIGH)scale=.88+.09*exp(-((t*t)/.08));
        if(d===FARM||d===ELB||d===WRI)scale=.80;
        if(d===HIPJ||d===HAND||d===FOOT)scale=.91;
      }
      if(d===FARM)height*=.51;
      // Taper the caps inside joint volumes rather than leaving visible flat rims.
      if(d===FARM||d===SHIN)scale*=1-.14*exp(-((t*t)/.004));
      if(d===THIGH)scale*=1-.12*exp(-(((1-t)**2)/.004));
      let cloth=d===HIPJ || d===FOOT || (d===TORSO&&(t<.24||(female&&t>.585&&t<.863))) || (d===THIGH&&t<.38);
      let edge=(d===TORSO&&(Math.abs(t-.224)<.009||(female&&Math.abs(t-.598)<.009)))||(d===THIGH&&Math.abs(t-.357)<.013);
      // Keep fabric colour independent of the quadriceps silhouette.
      // Ease the extra fabric across the cuff instead of stepping at row 12.
      if(d===THIGH){
        const blend=clamp((t-.28)/.23);
        const cuff=exp(-(((t-.377)/.149)**2));
        height=height*(1-.42*cuff)+.22*(1-blend*blend*(3-2*blend));
        if(part.leadThigh){
          // Flatten the proximal muscle peaks under the hem and fade into
          // the original leg profile before the knee transition.
          const u=clamp((t-.29)/.41), taper=1-u*u*(3-2*u);
          height=height*(1-.54*taper)-.84*taper;
        }
      }else if(human&&cloth)height+=.32;
      if(d===TORSO&&female&&t>.77)height-=.27*clamp((t-.77)*11)*(cloth?1:0);
      const ru=Math.max(.04,(c>=0?front:back)+height)*scale,rv=Math.max(.04,width+height)*scale;
      let along=t;
      if(d===SHIN)along+=.056*clamp((t-.85)/.15)**2;
      if(d===TORSO&&female)along+=.027*exp(-(((t-.863)/.059)**2))*(s*s*1.8-.44);
      
      if(d.roundedPad){
        const round=v=>Math.sign(v)*Math.abs(v)**.32;
        pos.push(ru*round(c),rv*round(s),along);
      }else pos.push(ru*c,rv*s,along);
      color.setHex(human?(edge?0xff791c:cloth?0x202937:0xa8b4c2):(steel[part.col]||0x777f8e));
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
  // Subtle fan-shaped pectoral striations, filtered at normal viewing distance.
  // Only apply on exposed chest, with no effect on the face or equipment.
  const chestSkin=skin.clone()
  chestSkin.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec3 studioPoint;\n"+shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n studioPoint = position;")
    shader.fragmentShader="varying vec3 studioPoint;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      float y=abs(studioPoint.y), z=studioPoint.z;
      float mask=smoothstep(9.,13.,studioPoint.x)*smoothstep(.5,3.,y)*(1.-smoothstep(12.,17.,y))
         *smoothstep(37.,40.,z)*(1.-smoothstep(48.,52.,z));
      float strand=(z-49.5+.003*y*y)/(1.-.028*min(y,17.));
      float detail=sin(strand*4.2+.33*sin(y*.47+strand*.86))+.35*sin(strand*7.2);
      diffuseColor.rgb*=1.+.041*mask*detail*(1.-smoothstep(.22,.81,fwidth(strand)));
    `)
  }
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.42});
  const pathMat=new T.LineBasicMaterial({color:0xffb24a,transparent:true,opacity:.85,depthTest:false});
  scene.add(new T.HemisphereLight(0xf2f5ff,0x747d94,1.0));
  const lights=[[0xfff8ec,2.25,-.55,.95,1],[0x9bcaff,2.6,.4,.4,-1],[0xffb788,1.1,-1,.2,-.8]].map(([color,power,x,y,z])=>{
    const light=new T.DirectionalLight(color,power);scene.add(light);return {light,x,y,z};
  });
  const floor=new T.Mesh(new T.CircleGeometry(92,80),new T.MeshBasicMaterial({color:0x64758a,transparent:true,opacity:.18,depthWrite:false}));
  floor.rotation.x=-PI/2;scene.add(floor);
  if(def.floorCenter)floor.position.set(...def.floorCenter);
  const lines=(def.path||[]).map(points=>{
    const line=new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),pathMat);
    line.renderOrder=3;scene.add(line);return line;
  });
  let shorts;const meshes=[],cache=new Map(),heads=new Map();
  const axis=new T.Vector3(),radial=new T.Vector3(),side=new T.Vector3(),mat=new T.Matrix4();
  let last;
  function draw(st,w,h,zoom){
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const pose=def.pose(def.phase(st.t).u);
    const {tg,span}=def.view||{tg:[0,80,8],span:205};
    if(def.trackHip){const hips=pose.filter(p=>p.d===THIGH);for(let k=0;k<3;k++)tg[k]=((hips[0].A[k]+hips[1].A[k])*.5-(k===1?3:0))*(st.gender==="f"?.927:1)}
    if(def.trackHand){const p=pose.filter(o=>o.d===HAND).sort((a,b)=>a.A[0]-b.A[0])[0];if(p)for(let k=0;k<3;k++)tg[k]=(p.A[k]+p.B[k])*.5*(st.gender==="f"?.927:1)}
    const yaw=st.yaw*PI/180,pitch=st.pitch*PI/180;
    camera.position.set(-cos(yaw)*cos(pitch),sin(pitch),sin(yaw)*cos(pitch)).multiplyScalar(380).add(new T.Vector3(...tg));
    camera.aspect=w/h;camera.fov=2*Math.atan(span/(2*380*1.02*zoom*Math.min(1,w/h)))*180/PI;
    camera.lookAt(...tg);camera.updateProjectionMatrix();
    for(const {light,x,y,z} of lights)light.position.set(x,y,z).applyQuaternion(camera.quaternion);
    const appearance=st.gender+":"+st.focus;
    if(last!==appearance){cache.forEach(g=>g.dispose());cache.clear();last=appearance}
    scene.scale.setScalar(st.gender==="f"?.927:1);
    pose.forEach((p,i)=>{
      if(p.d===HIPJ)return;
      if(p.d===UARM||p.d===NECK||p.d===KNEE||p.d===SHIN||p.d===ELB||p.d===FARM)return;
      const hand=p.d===HAND?handFrame(p,pose,def.label,st.gender==="f"):null;
      const bank=p.d===HEAD?heads:cache, key=p.d===WRI?"wrist"+i:hand?hand.kind:p.d===HEAD?st.gender:p.d===THIGH?"leg"+i:p.d;
      if(!bank.has(key))bank.set(key,p.d===WRI?wristGeometry(st.gender==="f"):hand?handGeometry(hand.kind,st.gender==="f"):p.d===THIGH?buildLeg(p,st.gender==="f",def,st.focus,surface):surface(p,st.gender==="f",def,st.focus));
      let mesh=meshes[i];
      if(!mesh){mesh=meshes[i]=new T.Mesh(bank.get(key),skin);scene.add(mesh);mesh.matrixAutoUpdate=false}
      mesh.visible=true;mesh.geometry=bank.get(key);mesh.material=p.d===TORSO&&st.gender!=="f"?chestSkin:body.has(p.d)?skin:metal;
      if(p.d===WRI){mesh.frustumCulled=false;mesh.geometry.userData.place(p,pose);mesh.matrix.identity();mesh.matrixWorldNeedsUpdate=true;return}
      if(hand){mesh.matrix.copy(hand.matrix);mesh.matrixWorldNeedsUpdate=true;return}
      if(p.d===THIGH){
        mesh.frustumCulled=false;mesh.geometry.userData.update(p,pose);
        mesh.matrix.identity();mesh.matrixWorldNeedsUpdate=true;return;
      }
      axis.fromArray(p.B).sub(new T.Vector3(...p.A));
      const length=axis.length();if(length<.0001){mesh.visible=false;return}
      axis.normalize();radial.fromArray(p.u);radial.addScaledVector(axis,-radial.dot(axis));
      if(radial.lengthSq()<1e-7){radial.set(0,1,0);if(Math.abs(axis.y)>.9)radial.set(1,0,0);radial.addScaledVector(axis,-radial.dot(axis))}
      radial.normalize();side.crossVectors(axis,radial);
      mat.makeBasis(radial,side,axis.multiplyScalar(p.d===TORSO?length/60:p.d===HEAD?length/20:length));mat.setPosition(...p.A);
      if(p.d===TORSO){mesh.frustumCulled=false;mesh.geometry.userData.update(mat,pose)}
      mesh.matrix.copy(mat);mesh.matrixWorldNeedsUpdate=true;
    });
    for(let i=pose.length;i<meshes.length;i++)if(meshes[i])meshes[i].visible=false;
    const legs=[],torso=meshes[pose.findIndex(p=>p.d===TORSO)];
    pose.forEach((p,i)=>{if(p.d===THIGH)legs.push({part:p,g:meshes[i].geometry})});
    if(!cache.has("shorts"))cache.set("shorts",pelvis(st.gender==="f",def,st.focus));
    if(!shorts){shorts=new T.Mesh(cache.get("shorts"),skin);shorts.frustumCulled=false;scene.add(shorts)}
    shorts.geometry=cache.get("shorts");shorts.geometry.userData.fit(torso,legs);
    lines.forEach(l=>l.visible=st.path);
    renderer.render(scene,camera);
  }
  return {draw,dispose(){
    heads.forEach(g=>g.dispose());cache.forEach(g=>g.dispose());lines.forEach(l=>l.geometry.dispose());
    [skin,chestSkin,metal,pathMat,floor.geometry,floor.material].forEach(m=>m.dispose());
    renderer.dispose();
    if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
  }};
}
