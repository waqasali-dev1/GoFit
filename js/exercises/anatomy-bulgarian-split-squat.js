import { mk, PI, cos, sin, sqrt, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK } from "../viewer/anatomy-engine.js";

const CYCLE = 6;
const FRONT_Z = 32;
const BACK_Z = -56; // fixed toe contact on pad
const BENCH_H = 32;
const Y_TOP = 94;
const Y_BOT = 56;
const LEAN = 11 * PI / 180;
const BENCH = mk(1, 32, [[0, 3, 3, 14], [1, 3, 3, 14]], [], null);
BENCH.roundedPad = true;
// Trainer support points (vertical drop and rearward reach in cm) at
// 40, 45, 52, 60 and 70 degrees. Both profiles share the sagittal outline.
const roll = [[40,6.279,16.401],[45,7.684,15.792],[52,9.552,14.737],[60,11.510,13.265],[70,13.735,11.969]];
function rearFoot(u) {
  const angle=70-30*u, t=angle*PI/180;
  const i=roll.findIndex((r,k)=>k>0 && r[0]>=angle);
  const a=roll[i-1],b=roll[i],f=(angle-a[0])/(b[0]-a[0]);
  const at=k=>a[k]+(b[k]-a[k])*f;
  const ankle=[-10,BENCH_H+at(1),BACK_Z+at(2)];
  const toe=[0,-sin(t),-cos(t)], dorsal=[0,-cos(t),sin(t)];
  const base=add(ankle,mul(dorsal,-5));
  return {ankle,heel:add(base,mul(toe,-7)),tip:add(base,mul(toe,17)),dorsal};
}
const POST = mk(1, 10, [[0, 2.2, 2.2, 2.2], [1, 2.2, 2.2, 2.2]], [], null);

function splitPhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.7) return { u: 0, p: 0 };
  if (t < 2.6) return { u: ease((t - 0.7) / 1.9), p: 1 };
  if (t < 3.4) return { u: 1, p: 2 };
  return { u: 1 - ease((t - 3.4) / 2.4), p: 3 };
}

function splitPose(u) {
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  const P = [0, Y_TOP + (Y_BOT - Y_TOP) * u, 14 - 20 * u];
  const a = [0, cos(LEAN), sin(LEAN)];
  const ut = [0, -sin(LEAN), cos(LEAN)];
  const SC = add(P, mul(a, 44));
  T(TORSO, add(P, mul(a, -10)), add(P, mul(a, 50)), ut);
  const hl = LEAN * 0.3;
  const hd = [0, cos(hl), sin(hl)];
  const hu = [0, -sin(hl), cos(hl)];
  const NB = add(P, mul(a, 50));
  T(NECK, add(NB, mul(hd, -2)), add(NB, mul(hd, 7)), ut);
  T(HEAD, add(NB, mul(hd, 5)), add(NB, mul(hd, 25)), hu, "head");
  o.E = [];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const S = add(SC, [s * 22, 0, 0]);
    const W = add(S, [s * 3, -56, 2]);
    const r = ik(S, W, 30, 26, [s * 0.2, 0, -1]);
    o.E[i] = r.E;
    T(UARM, S, r.E, mul(r.pole, -1));
    T(FARM, r.E, r.W, mul(r.pole, -1));
    T(ELB, add(r.E, [0, -4.2, 0]), add(r.E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(r.W, [-2.6, 0, 0]), add(r.W, [2.6, 0, 0]), [0, 1, 0], "tend");
    T(HAND, add(r.W, [0, -3.9, 0]), add(r.W, [0, 3.9, 0]), [0, 0, 1], "tend");
  }
  o.frontKnee = null;
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const isRear = i === 1;
    const H = add(P, [s * 9.5, -3, 0]);
    const shoe = isRear ? rearFoot(u) : null;
    const Ak = isRear ? shoe.ankle : [11,9,FRONT_Z];
    const r2 = ik(H, Ak, 44, 42, [s * 0.025, -0.2, 1]);
    if (!isRear) o.frontKnee = r2.E;
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, r2.E, r2.pole);
    if (!isRear) o[o.length-1].leadThigh = true;
    T(SHIN, r2.E, r2.W, r2.pole);
    T(KNEE, add(r2.E, [0, -5.6, 0]), add(r2.E, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(Ak, [0, -3.4, 0]), add(Ak, [0, 3.4, 0]), [0, 0, 1], "tend");
    if (isRear) T(FOOT, shoe.heel, shoe.tip, shoe.dorsal, "tend");
    else T(FOOT, add(Ak,[0,-5,-7]), add(Ak,[0,-5,17]), [0,1,0], "tend");
  }
  T(BENCH,[-30,BENCH_H-3,BACK_Z],[30,BENCH_H-3,BACK_Z],[0,1,0],"pad");
  for (const x of [-25,25]) for(const z of [-9,9])
    T(POST,[x,0,BACK_Z+z],[x,BENCH_H-5,BACK_Z+z],[0,0,1],"rig");
  return o;
}

const PATH = (function () {
  const k = [];
  for (let i = 0; i <= 16; i++) {
    const p = splitPose(i / 16);
    k.push(p.frontKnee);
  }
  return [k];
})();

export const BULGARIAN_SPLIT_SQUAT_ANATOMY = {
  label: "3D Bulgarian split squat demonstration",
  cycle: CYCLE,
  phase: splitPhase,
  pose: splitPose,
  path: PATH,
  role: { quad: 0, glut: 0, ham: 1, calf: 1 },
  group: {
    quad: ["quad"],
    glut: ["glut"],
    ham: ["ham"],
    calf: ["calf"]
  },
  phases: ["Set", "Lower", "Bottom", "Drive"],
  cues: [
    "Stand a long step in front of a low bench and rest your back foot on top of it. Keep your chest tall.",
    "Drop straight down by bending your front knee and hip together. Your front shin stays near vertical and your torso stays upright.",
    "Go until your front thigh is about parallel to the floor. Your back knee hangs under your hip, not flared out.",
    "Drive through your whole front foot to stand tall again. Complete all reps on one leg, then switch."
  ],
  muscles: [
    ["quad", "Quads", 0],
    ["glut", "Glutes", 0],
    ["ham", "Hamstrings", 1],
    ["calf", "Calves", 1]
  ],
  yaw: -16,
  pitch: 6,
  view: { tg: [0, 82, -8], span: 192 }
};
