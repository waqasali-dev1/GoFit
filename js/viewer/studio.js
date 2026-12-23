import {pelvis} from "./pelvis.js";
import {handGeometry,handFrame} from "./hands.js";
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
  // Keep the original contact profile on the braced leg in Meadows row.
  const braced=d===THIGH && part.A?.[0]>0 && /meadows row/i.test(def.label||'')
  const legRelief=(d===THIGH&&!braced)||d===SHIN ? .24 : 1;
  const rows=d===TORSO?trunk:src.profile;
  const n=(d===SHIN||d===THIGH)?52:human?Math.max(32,src.N*2):Math.max(16,src.N),m=human?Math.max(18,src.R*2):src.R;
  const pos=[],col=[],ix=[],color=new T.Color();
  const selected=def.group?.[focus];
  for(let i=0;i<=m;i++){
    const t=i/m,[,front,back,width]=profile(rows,t);
    for(let j=0;j<n;j++){
      const a=j/n*2*PI,c=cos(a),s=sin(a);
      let occlusion=0,height=0,coverage=0,primary=false;
      const u=t;
      for(const [key,amp,blobs] of src.muscles){
        for(const [v,b,h,w] of blobs){
          const angle=Math.abs(a-b)%(2*PI),dist=((u-v)/h)**2+(Math.min(angle,2*PI-angle)/w)**2;
          if(dist>9)continue;
          const val=exp(-1.1*dist);
          const upper=d===TORSO && ["pec","stern","utrap","trap","rhomb"].includes(key);
          const gain=d===TORSO&&key==="abs" ? 0 : d===TORSO&&key==="pec" ? .095 : upper ? .22 : legRelief;
          height+=amp*val*gain;
          if(amp>0&&def.role[key]!=null&&!(d===TORSO&&["pec","abs"].includes(key))){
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
          // A continuous pec fan. The lower border rises toward the armpit;
          // the upper fibres blend gradually into the neck and anterior delt.
          const y=Math.abs(s),mid=1-gaussian(y,.066);
          const floor=.593+.225*(y-.32)**2+.019*gaussian(y,.12);
          const roof=.925-.018*y-.26*Math.max(0,y-.43);
          const round=x=>clamp(x)**2*(3-2*clamp(x));
          const lower=round((t-floor+.042)/.137);
          const upper=round((roof-t+.015)/.147);
          const fan=lower*upper*(1-round((y-.65)/.29));
          const fullness=.74+.26*gaussian(y-.44,.38)+.23*gaussian(t-.715,.076);
          const groove=gaussian(y-.78+1.08*(t-.754),.064)*gaussian(t-.817,.125);
          const shelf=gaussian(t-floor,.026)*gaussian(y-.38,.405);
          height+=(female?1.21:3.08)*fan*fullness*(.64+.36*mid)
            -(female?.13:.28)*shelf-.43*gaussian(y,.055)*gaussian(t-.742,.146)
            -(female?.38:.74)*groove;
          height+=(female?.55:.91)*gaussian(y-.32,.36)*gaussian(t-.828,.104);
          occlusion+=.21*groove+.15*shelf+.20*gaussian(y,.053)*gaussian(t-.741,.126)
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
      if(braced){
        height+=.98*bump(.763,.15,.67,.42)+.98*bump(.763,.15,-.67,.42)
          +.75*bump(.56,.16,0,.49)-.32*bump(.83,.088,0,.31)
      }else if(d===THIGH){
        // Follow the sweep of the lateral quad and the lower, medial teardrop.
        const outside=-Math.sign(part.A?.[0]||1)
        const sweep=outside*(.44+.68*(t-.45))
        const gate=clamp((t-.38)/.17)
        occlusion+=gate*(.13*bump(.61,.166,sweep,.17)+.12*bump(.71,.115,-.28*outside,.172)
          +.16*bump(.6,.17,PI,.23))
        height+=gate*(2.13*bump(.57,.23,.14*outside,.43)
          +3.2*bump(.563,.231,1.12*outside,.52)
          +3.31*bump(.733,.125,-.62*outside,.43)
          +1.02*bump(.59,.21,-1.37*outside,.45)
          -.69*bump(.616,.18,sweep,.165)-.52*bump(.68,.132,-.29*outside,.153)
          +1.52*bump(.59,.202,PI-.54,.48)+1.52*bump(.59,.202,PI+.54,.48)
          -.54*bump(.64,.155,PI,.23)-.44*bump(.78,.115,0,.34))
      }
      if(d===SHIN){
        const side=part.outer||1
        occlusion+=.17*bump(.37,.154,PI,.22)+.12*bump(.46,.17,side*.94,.175)
        height+=3.1*bump(.34,.19,PI-.61*side,.555)+3.48*bump(.399,.178,PI+.55*side,.5)
          +.89*bump(.41,.199,PI,.68)-.82*bump(.37,.128,PI,.19)
          +1.5*bump(.43,.224,side*1.44,.5)+.86*bump(.49,.246,side*.45,.35)
          +.58*bump(.78,.22,PI,.21)-.32*bump(.48,.19,side*.94,.17)
      }
      if(d===TORSO){
        const y=Math.abs(s);
        if(c<0){
          const band=(x,b)=>exp(-((x/b)**2));
          const mass=band(y-.22-.72*(t-.7),.245)*band(t-.806,.182);
          height+=(female?.95:1.68)*mass-.59*band(y,.052)*band(t-.78,.24)
           +.72*band(y-.58,.224)*band(t-.77,.095)-.44*band(y-.47,.093)*band(t-.704,.09);
        }
        if(def.role.utrap!=null&&(!selected||selected.includes('utrap'))){
          const score=exp(-(((t-.982+.054*y)/.072)**2)-(((y-.56)/.48)**2))*clamp((.79-c)*1.65);
          if(score>coverage){coverage=score;primary=def.role.utrap===0}
        }
        height+=.55*bump(.78,.136,PI-.53,.37)+.55*bump(.78,.136,PI+.53,.37)
          +.51*bump(.48,.21,PI-.23,.14)+.51*bump(.48,.21,PI+.23,.14);
      }
      if(d===TORSO){
        // Continuous abdominal wall. The inscriptions arch around the rib cage.
        const az=Math.acos(c),g=(x,w)=>exp(-((x/w)**2))
        const strength=female?.44:1
        const x=az-.022*sin(13*t),z=t-.059*(az-.19)**2
        const field=exp(-(((x-.24)/.317)**4))*clamp((t-.216)*22)*clamp((.618-t)*17)
        const roll=.81*g(z-.307,.071)+g(z-.42,.069)+.93*g(z-.532,.071)
        const notch=g(z-.361,.017)+.92*g(z-.473,.017)+.43*g(z-.573,.016)
        height+=strength*(field*(.55+.93*roll-.51*notch-.51*g(az,.057))
          -.29*g(az-.563,.088)*g(t-.42,.145)-.58*g(az,.081)*g(t-.298,.017))
        occlusion+=strength*(.135*g(az,.066)*g(t-.416,.164)+.11*field*notch
          +.132*g(az-.555,.079)*g(t-.41,.157)+.14*g(az-PI,.093)*g(t-.596,.21)
          +.12*g(az-2.24-1.75*(.6-t),.18)*g(t-.62,.164))
        if(def.role.abs!=null&&(!selected||selected.includes("abs"))&&field>coverage){
          coverage=field;primary=def.role.abs===0
        }
        const v=t-.152*(az-.81)
        const belly=g(az-.934,.4)*g(t-.412,.165)
        const ribs=g(v-.437,.026)+g(v-.511,.027)+g(v-.581,.029)
        height+=strength*(belly*1.14+.66*ribs*g(az-.94,.382)
          -.49*g(v-.283,.025)*g(az-.747,.366)
          +1.56*g(az-1.934,.48)*g(t-.654,.182)
          -.8*g(az-2.24-1.75*(.6-t),.17)*g(t-.619,.15)
          +1.47*g(az-2.28,.31)*g(t-.737,.072)
          -.48*g(az-PI,.072)*g(t-.52,.203)
          +.64*g(az-2.83,.22)*g(t-.41,.16))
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
      if(!cloth&&occlusion>0)color.multiplyScalar(1-occlusion*(female?.61:1))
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
  // Satin skin. A small, mip-filtered grain breaks up broad highlights at close range.
  const sculptSkin=skin.clone()
  sculptSkin.roughness=.465
  sculptSkin.metalness=.015
  const grain=new Uint8Array(128*128*4)
  let seed=3897
  for(let i=0;i<grain.length;i++)grain[i]=(seed=Math.imul(seed,1664525)+1013904223|0)>>>24
  const micro=new T.DataTexture(grain,128,128)
  micro.wrapS=micro.wrapT=T.RepeatWrapping
  micro.generateMipmaps=true
  micro.minFilter=T.LinearMipmapLinearFilter
  micro.magFilter=T.LinearFilter
  micro.needsUpdate=true
  sculptSkin.onBeforeCompile=shader=>{
    shader.uniforms.micro={value:micro}
    shader.vertexShader="varying vec3 studioPoint;\n"+shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n studioPoint = position;")
    shader.fragmentShader="uniform sampler2D micro; varying vec3 studioPoint;\n"+shader.fragmentShader.replace("#include <normal_fragment_maps>",`
      #include <normal_fragment_maps>
      vec3 pt=studioPoint*.077;
      vec3 pore=texture2D(micro,pt.xy+pt.z*vec2(.61,.91)).rgb+
                texture2D(micro,pt.yz+pt.x*vec2(.72,-.68)).rgb-1.;
      normal=normalize(normal+.095*pore);
    `).replace("#include <aomap_fragment>",`
      reflectedLight.indirectDiffuse*=.69;
      #include <aomap_fragment>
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
    const palms=new Map()
    for(const p of pose)if(p.d===HAND){
      const h=handFrame(p,pose,def.label,st.gender==="f")
      // Some props also supply hand markers. Bind one palm per forearm.
      if([...palms.values()].some(prev=>prev.arm===h.arm))continue
      const k="palm:"+h.kind
      if(!cache.has(k))cache.set(k,handGeometry(h.kind,st.gender==="f",true))
      h.geometry=cache.get(k)
      palms.set(p,h)
    }
    pose.forEach((p,i)=>{
      if(p.d===HIPJ)return;
      if(p.d===UARM||p.d===NECK||p.d===KNEE||p.d===SHIN||p.d===ELB||p.d===FARM)return;
      if(p.d===WRI||(p.d===HAND&&!palms.has(p))){if(meshes[i])meshes[i].visible=false;return}
      const hand=palms.get(p);
      const bank=p.d===HEAD?heads:cache, key=hand?"palm:"+hand.kind:p.d===HEAD?st.gender:p.d===THIGH?"leg"+i:p.d;
      if(!bank.has(key))bank.set(key,p.d===THIGH?buildLeg(p,st.gender==="f",def,st.focus,surface):surface(p,st.gender==="f",def,st.focus));
      let mesh=meshes[i];
      if(!mesh){mesh=meshes[i]=new T.Mesh(bank.get(key),skin);scene.add(mesh);mesh.matrixAutoUpdate=false}
      mesh.visible=true;mesh.geometry=bank.get(key);mesh.material=[TORSO,THIGH,HAND,WRI].includes(p.d)?sculptSkin:body.has(p.d)?skin:metal;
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
      if(p.d===TORSO){mesh.frustumCulled=false;mesh.geometry.userData.update(mat,pose,palms)}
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
    [micro,skin,sculptSkin,metal,pathMat,floor.geometry,floor.material].forEach(m=>m.dispose());
    renderer.dispose();
    if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
  }};
}
