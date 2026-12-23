import { getGender, mk, cos, sin, sqrt, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK } from "../viewer/anatomy-engine.js";

const CYCLE = 6.4;
const ZS = 125;
const NU_HOLD = 18.8 * Math.PI / 180;
const SAG = 14;
const LEG_REACH = 85;
const MAT = mk(1, 18, [[0, 1.8, 1.8, 46], [1, 1.8, 1.8, 46]], [], null);

function sidePhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.7) return { u: 0, p: 0 };
  if (t < 2.3) return { u: ease((t - 0.7) / 1.6), p: 1 };
  if (t < 4.0) return { u: 1, p: 2 };
  if (t < 6.2) return { u: 1 - ease((t - 4.0) / 2.2), p: 3 };
  return { u: 0, p: 0 };
}

function sidePose(u, female=getGender()==="f") {
  const o = [];
  const ELBOW_Y=female?8.06:10.01;
  const wristY=female?7.05:7.96;
  // Fixed support points on the mat. At lockout the elbow is beneath the
  // lower shoulder and the shoulder line is perpendicular to the spine.
  const ELBOW = [-.15, ELBOW_Y, ZS+22*sin(NU_HOLD)];
  const WRIST = add(ELBOW,[-sqrt(26*26-(ELBOW_Y-wristY)**2),wristY-ELBOW_Y,0]);
  const HIP_Y = ELBOW_Y+30+22*cos(NU_HOLD)-44*sin(NU_HOLD);
  const HIP_Z = ZS-44*cos(NU_HOLD);
  const LEG_Y = HIP_Y-3*sin(NU_HOLD)-18;
  const ANKLE_Z = HIP_Z-3*cos(NU_HOLD)-sqrt(LEG_REACH**2-LEG_Y**2);
  const FRONT = [-1, 0, 0];

  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  // Close the chain from the ankle to the elbow without sliding either.
  const y=HIP_Y-SAG*(1-u);
  function solve(angle){
    const a=[0,sin(angle),cos(angle)], normal=[0,a[2],-a[1]];
    const rise=y-3*a[1]-18;
    const P=[0,y,ANKLE_Z+sqrt(LEG_REACH**2-rise**2)+3*a[2]];
    const SC=add(P,mul(a,44));
    const Sb=add(SC,mul(normal,-22));
    const reach=Math.hypot(Sb[0]-ELBOW[0],Sb[1]-ELBOW[1],Sb[2]-ELBOW[2]);
    return {a,normal,P,SC,Sb,reach};
  }
  let low=.15,high=.8;
  for(let i=0;i<22;i++){
    const angle=(low+high)/2;
    if(solve(angle).reach<30)low=angle;else high=angle;
  }
  const {a,normal,P,SC,Sb}=solve((low+high)/2);
  T(TORSO, add(P, mul(a, -10)), add(P, mul(a, 50)), FRONT);
  const NB = add(P, mul(a, 50));
  T(NECK, add(NB, mul(a, -2)), add(NB, mul(a, 7)), FRONT);
  T(HEAD, add(NB, mul(a, 5)), add(NB, mul(a, 25)), FRONT, "head");
  const rb={E:ELBOW,W:WRIST,pole:[1,0,0]};
  T(UARM, Sb, rb.E, mul(rb.pole, -1));
  T(FARM, rb.E, rb.W, mul(rb.pole, -1));
  T(ELB, add(rb.E, [0, 0, -4.2]), add(rb.E, [0, 0, 4.2]), FRONT, "tend");
  T(WRI, add(rb.W, [0, 0, -2.9]), add(rb.W, [0, 0, 2.9]), [0, 1, 0], "tend");
  T(HAND, add(rb.W, [-1, 0, -3.9]), add(rb.W, [-1, 0, 3.9]), [0, 1, 0], "tend");
  const St=add(SC,mul(normal,22));
  const rest=add(add(add(P,mul(normal,16)),mul(a,6)),mul(FRONT,8));
  const rt=ik(St,rest,30,26,add(mul(FRONT,-.32),add(normal,mul(a,-.32))));
  T(UARM, St, rt.E, mul(rt.pole, -1));
  T(FARM, rt.E, rt.W, mul(rt.pole, -1));
  T(ELB, add(rt.E, [0, 0, -4.2]), add(rt.E, [0, 0, 4.2]), FRONT, "tend");
  T(WRI, add(rt.W, [0, 0, -2.9]), add(rt.W, [0, 0, 2.9]), FRONT, "tend");
  T(HAND, add(rt.W, [0, 0, -3.9]), add(rt.W, [0, 0, 3.9]), FRONT, "tend");
  const legs = [
    { hy: -9.5, ax: 0, ay: 8.5 },
    { hy: 9.5, ax: -6, ay: 17 }
  ];
  for (let i = 0; i < 2; i++) {
    const g = legs[i];
    // Both ankle targets stay fixed. Allow the upper hip to follow the
    // pelvic tilt so the upper knee stays within its reach throughout.
    const Ak = [g.ax, g.ay, ANKLE_Z];
    const hipY=P[1]-3*a[1]+g.hy;
    const H=[0,hipY,ANKLE_Z+sqrt(LEG_REACH**2-g.ax**2-(hipY-g.ay)**2)];
    const r2 = ik(H, Ak, 44, 42, [-1, 0, 0]);
    T(HIPJ, add(H, [0, 0, -8.8]), add(H, [0, 0, 8.8]), FRONT);
    T(THIGH, H, r2.E, r2.pole);
    T(SHIN, r2.E, r2.W, r2.pole);
    T(KNEE, add(r2.E, [0, 0, -5.6]), add(r2.E, [0, 0, 5.6]), FRONT, "tend");
    T(ANK, add(Ak, [0, 0, -3.4]), add(Ak, [0, 0, 3.4]), FRONT, "tend");
    T(FOOT, add(Ak, [7, 0, -5]), add(Ak, [-17, 0, -5]), [0, 0, 1], "tend");
  }
  T(MAT, [0, 1.8, -40], [0, 1.8, 185], [0, 1, 0], "pad");
  o.hip = P;
  o.hand = rt.W;
  return o;
}

const pathFor = female => [Array.from({length:17},(_,i)=>sidePose(i/16,female).hip)];
const paths = { m:pathFor(false), f:pathFor(true) };

export const SIDE_PLANK_ANATOMY = {
  label: "3D side plank demonstration",
  cycle: CYCLE,
  phase: sidePhase,
  pose: sidePose,
  get path(){return paths[getGender()] || paths.m;},
  role: { abs: 0, glut: 1, adelt: 1, erec: 1 },
  group: {
    abs: ["abs"],
    glut: ["glut"],
    adelt: ["adelt"],
    erec: ["erec"]
  },
  phases: ["Set", "Lift", "Hold", "Lower"],
  cues: [
    "Lie on your side with your elbow directly under your shoulder and your feet stacked. Start with your hips resting low.",
    "Press your forearm into the floor and lift your hips until your body makes one straight line from head to heels. Rest your top hand on your hip.",
    "Hold the line and breathe steadily. Do not let your hips sink or roll forward, and keep your neck in line with your spine.",
    "Lower your hips under control and rest, then repeat on the other side."
  ],
  muscles: [
    ["abs", "Obliques & abs", 0],
    ["glut", "Glutes (hip abductors)", 1],
    ["adelt", "Shoulder stabilizers", 1],
    ["erec", "Lower back", 1]
  ],
  yaw: -38,
  pitch: 8,
  view: { tg: [0, 30, 66], span: 240 }
};
