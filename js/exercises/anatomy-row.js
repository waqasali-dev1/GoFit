import { mk, PI, cos, sin, add, mul, lv, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK, BAR, PLATE, HUB } from "../viewer/anatomy-engine.js";

const CYCLE=5.4;
function rowPhase(t){t=((t%CYCLE)+CYCLE)%CYCLE;
  if(t<.6)return {u:0,p:0};if(t<1.8)return {u:ease((t-.6)/1.2),p:1};if(t<2.7)return {u:1,p:2};if(t<4.9)return {u:1-ease((t-2.7)/2.2),p:3};return {u:0,p:0}}
var ROW_ROLE={lats:0,trap:0,rhomb:0,infra:0,teres:0,rdelt:0,bic:1,brach:1,fore:1,erec:1,glut:1,ham:1,utrap:1};
var GROUP={lats:["lats"],trap:["trap"],rhomb:["rhomb"],scap:["infra","teres"],rdelt:["rdelt"],bic:["bic","brach"],fore:["fore"],erec:["erec"],glut:["glut"],ham:["ham"],utrap:["utrap"]};

const cylinder=(r,n=20)=>mk(1,n,[[0,r,r,r],[1,r,r,r]],[],null);
const bell=cylinder(7.2), bumper=cylinder(22.5,40);
const bag=mk(6,28,[[0,4,4,12],[.12,6,6,16],[.72,6,6,16],[1,4,4,13]],[],null);
const pocket=mk(4,20,[[0,1,1,9],[.18,2,2,12],[.86,2,2,12],[1,1,1,10]],[],null);

function rowPose(u,kind){
  const db=kind==='dumbbell',pack=kind==='backpack',floor=kind==='pendlay';
  const lam=(floor?82:48)*PI/180,a=[0,cos(lam),sin(lam)],ut=[0,-sin(lam),cos(lam)];
  const P=floor?[0,77,-25]:[0,92,-15],o=[],sg=[1,-1];
  function T(d,A,B,up,col){o.push({d,A,B,u:up,col:col||"musc"})}
  const sx=23-2.6*u,SC=add(P,mul(a,43.6-2.4*u));
  T(TORSO,add(P,mul(a,-10)),add(P,mul(a,50)),ut);
  const h=floor?1.14:.54,hd=[0,cos(h),sin(h)],hu=[0,-sin(h),cos(h)],NB=add(P,mul(a,50));
  T(NECK,add(NB,mul(hd,-2)),add(NB,mul(hd,7)),ut);
  T(HEAD,add(NB,mul(hd,5)),add(NB,mul(hd,25)),hu,"head");

  // Grip centres in centimetres. Stop the shaft one radius outside the
  // abdomen. A hanging pack needs extra clearance in front of the knees.
  const low=floor?[0,22.5,22]:pack?[0,62,25]:[0,61,18];
  const high=floor?add(P,add(mul(a,32),mul(ut,17.6))):
    pack?[0,96,16]:db?[0,92,1]:add(P,add(mul(a,15),mul(ut,14)));
  const grip=lv(low,high,u);
  grip[2]+=(floor?8.5:pack?2:1.6)*4*u*(1-u);
  const [,y,z]=grip;
  o.bar=grip;o.E=[];o.grips=[];
  for(const side of sg){
    const shoulder=add(SC,[side*sx,0,0]);
    const x=side*(db?28+2*u:pack?12:floor?28:27);
    const handle=[x,y,z];
    const r=ik(shoulder,add(handle,[0,5,0]),30,26,[side*(pack ? .47:.23),.25,-1]);
    const up=mul(r.pole,-1);
    o.E.push(r.E);o.grips.push(handle);
    T(UARM,shoulder,r.E,up);T(FARM,r.E,r.W,up);
    T(ELB,add(r.E,[0,-4.2,0]),add(r.E,[0,4.2,0]),[0,0,1],"tend");
    T(WRI,add(r.W,[0,-3,0]),add(r.W,[0,3,0]),[0,0,1],"tend");
    T(HAND,[x,y-3.9,z],[x,y+3.9,z],[0,0,1],"tend");
    if(db){
      T(BAR,[x,y,z-7],[x,y,z+7],[0,1,0],"bar");
      for(const end of sg){
        T(bell,[x,y,z+end*7],[x,y,z+end*13.5],[0,1,0],"plate");
        T(HUB,[x,y,z+end*13.5],[x,y,z+end*14],[0,1,0],"hub");
      }
    }
  }
  if(pack){
    T(BAR,[-17,y,z],[17,y,z],[0,1,0],"bar");
    for(const side of sg)T(BAR,[side*16,y,z],[side*16,y-9,z],[0,0,1],"rig");
    T(bag,[0,y-34,z],[0,y-7,z],[0,0,1],"rig");
    T(pocket,[0,y-31,z+6],[0,y-17,z+6],[0,0,1],"pad");
  }else if(!db){
    T(BAR,[-78,y,z],[78,y,z],[0,1,0],"bar");
    for(const side of sg){
      for(const start of [52,56.5])T(floor?bumper:PLATE,[side*start,y,z],[side*(start+4),y,z],[0,1,0],"plate");
      T(HUB,[side*60.4,y,z],[side*61.2,y,z],[0,1,0],"hub");
    }
  }
  for(let i=0;i<2;i++){var s2=sg[i],H=add(P,[s2*9.5,-3,0]),Ak=[s2*11,9,0],r2=ik(H,Ak,44,42,[s2*.2,0,1]);
    T(HIPJ,add(H,[0,-8.8,0]),add(H,[0,8.8,0]),[0,0,1]);T(THIGH,H,r2.E,r2.pole);T(SHIN,r2.E,r2.W,r2.pole);
    T(KNEE,add(r2.E,[0,-5.6,0]),add(r2.E,[0,5.6,0]),[0,0,1],"tend");T(ANK,add(Ak,[0,-3.4,0]),add(Ak,[0,3.4,0]),[0,0,1],"tend");
    T(FOOT,add(Ak,[s2*.5,-5,-7]),add(Ak,[s2*1.5,-5,17]),[0,1,0],"tend")}
  return o;
}


export function makeRow(kind,title,cues){
  const pose=u=>rowPose(u,kind);
  const frames=Array.from({length:25},(_,i)=>pose(i/24));
  return {
  label: "3D "+title+" demonstration",
  cycle:CYCLE,phase:rowPhase,pose,
  path:[0,1].map(i=>frames.map(p=>p.E[i])).concat([0,1].map(i=>frames.map(p=>p.grips[i]))),
  role:ROW_ROLE,group:GROUP,
  phases:[kind==='pendlay'?'Reset':'Set','Pull','Squeeze','Lower'],cues,
  muscles: [
    ["lats", "Lats", 0],
    ["trap", "Mid & lower traps", 0],
    ["rhomb", "Rhomboids", 0],
    ["scap", "Infraspinatus & teres", 0],
    ["rdelt", "Rear delts", 0],
    ["bic", "Biceps & brachialis", 1],
    ["fore", "Forearms", 1],
    ["erec", "Lower back", 1],
    ["glut", "Glutes", 1],
    ["ham", "Hamstrings", 1],
    ["utrap", "Upper traps", 1]
  ],
  yaw: 34,
  pitch: 10
};

}
export const ROW_ANATOMY=makeRow('barbell','barbell row',[
  "Hinge forward with soft knees. Let the bar hang below your shoulders.",
  "Drive your elbows back and bring the bar to the front of your waist.",
  "Pause at the belt line with your torso steady.",
  "Lower the bar slowly until your arms extend."
]);
export const DB_ROW_ANATOMY=makeRow('dumbbell','bent-over dumbbell row',[
  "Hinge forward. Hold a dumbbell in each hand with palms facing each other.",
  "Draw your elbows back, keeping the weights outside your thighs.",
  "Pause with the handles beside your waist. Keep your chest steady.",
  "Lower both weights smoothly under your shoulders."
]);
export const PACK_ROW_ANATOMY=makeRow('backpack','bent-over backpack row',[
  "Hold the straps evenly and hinge forward with a steady back.",
  "Pull the pack toward your waist, clearing your knees.",
  "Pause with the pack in front of you and shoulders down.",
  "Lower the pack under control."
]);
