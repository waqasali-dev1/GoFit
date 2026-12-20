import { mk, PI, cos, sin, sqrt, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK } from "../viewer/anatomy-engine.js";

const CYCLE = 6;
const FRONT_Z = 24;
const BACK_Z = -42;
const BENCH_H = 20;
const Y_TOP = 90;
const Y_BOT = 56;
const LEAN = 4 * PI / 180;
const MAT = mk(1, 18, [[0, 1.8, 1.8, 40], [1, 1.8, 1.8, 40]], [], null);
const BENCH = mk(1, 12, [[0, 2, 2, 2], [1, 2, 2, 2]], [], null);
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
  const P = [0, Y_TOP + (Y_BOT - Y_TOP) * u, FRONT_Z - 6 * u];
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
    const z = isRear ? BACK_Z : FRONT_Z;
    const y = isRear ? 9 + BENCH_H : 9;
    const Ak = [s * (isRear ? 10 : 11), y, z];
    const r2 = ik(H, Ak, 44, 42, [s * 0.1, -0.2, 1]);
    if (!isRear) o.frontKnee = r2.E;
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, r2.E, r2.pole);
    T(SHIN, r2.E, r2.W, r2.pole);
    T(KNEE, add(r2.E, [0, -5.6, 0]), add(r2.E, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(Ak, [0, -3.4, 0]), add(Ak, [0, 3.4, 0]), [0, 0, 1], "tend");
    if (isRear) T(FOOT, add(Ak, [s * 0.5, -2, 2]), add(Ak, [s * 1.5, -7, 10]), [0, 1, 0], "tend");
    else T(FOOT, add(Ak, [s * 0.5, -5, -7]), add(Ak, [s * 1.5, -5, 17]), [0, 1, 0], "tend");
  }
  T(BENCH, [-30, BENCH_H + 2, BACK_Z - 14], [30, BENCH_H + 2, BACK_Z + 10], [0, 1, 0], "pad");
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    T(POST, [s * 26, 2, BACK_Z - 12], [s * 26, BENCH_H, BACK_Z - 12], [0, 0, 1], "rig");
    T(POST, [s * 26, 2, BACK_Z + 8], [s * 26, BENCH_H, BACK_Z + 8], [0, 0, 1], "rig");
  }
  T(MAT, [0, 1.8, -120], [0, 1.8, 110], [0, 1, 0], "pad");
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
    "Stand a long step in front of a knee-height bench and rest your back foot on top of it. Hold something light for balance and keep your chest tall.",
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
  yaw: -38,
  pitch: 6,
  view: { tg: [0, 55, -22], span: 240 }
};
