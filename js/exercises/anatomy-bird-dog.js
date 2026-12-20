import { mk, PI, cos, sin, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK } from "../viewer/anatomy-engine.js";

const CYCLE = 7.6;
const A = [0, 0.06, 0.998];
const UT = [0, -0.998, 0.06];
const P = [0, 50, -4];
const SC = add(P, mul(A, 44));
const MAT = mk(1, 18, [[0, 1.8, 1.8, 42], [1, 1.8, 1.8, 42]], [], null);

function birdPhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  const half = CYCLE / 2;
  const q = (t < half ? t : t - half) / half;
  let env;
  if (q < 0.35) env = ease(q / 0.35);
  else if (q < 0.6) env = 1;
  else env = 1 - ease((q - 0.6) / 0.4);
  return { u: env + (t < half ? 0 : 1), p: 0 };
}

function birdPose(u) {
  const side = u >= 1 ? 1 : 0;
  const v = u - side;
  const s = side ? -1 : 1;
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  T(TORSO, add(P, mul(A, -10)), add(P, mul(A, 50)), UT);
  const NB = add(P, mul(A, 50));
  T(NECK, add(NB, mul(A, -2)), add(NB, mul(A, 7)), UT);
  T(HEAD, add(NB, mul(A, 5)), add(NB, mul(A, 25)), UT, "head");
  for (let i = 0; i < 2; i++) {
    const s2 = sg[i];
    const isWork = s2 === s;
    const ext = isWork ? v : 0;
    const S = add(SC, [s2 * 22, 0, 0]);
    const W0 = [s2 * 21, 10, 36];
    const W1 = [s2 * 21, 34, 68];
    const W = [W0[0] + (W1[0] - W0[0]) * ext, W0[1] + (W1[1] - W0[1]) * ext, W0[2] + (W1[2] - W0[2]) * ext];
    const r = ik(S, W, 30, 26, [s2 * 0.4, -0.5, -0.7]);
    T(UARM, S, r.E, mul(r.pole, -1));
    T(FARM, r.E, r.W, mul(r.pole, -1));
    T(ELB, add(r.E, [0, -4.2, 0]), add(r.E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(r.W, [-2.9, 0, 0]), add(r.W, [2.9, 0, 0]), [0, 1, 0], "tend");
    T(HAND, add(r.W, [-3.9, 0, 0]), add(r.W, [3.9, 0, 0]), [0, 1, 0], "tend");
    const H = add(P, [s2 * 9.5, -3, 0]);
    const A0 = [s2 * 10, 8, -34];
    const A1 = [s2 * 10, 15, -68];
    const At = [A0[0] + (A1[0] - A0[0]) * ext, A0[1] + (A1[1] - A0[1]) * ext, A0[2] + (A1[2] - A0[2]) * ext];
    const isWorkLeg = s2 === -s;
    const lex = isWorkLeg ? v : 0;
    const Ax = [A0[0] + (A1[0] - A0[0]) * lex, A0[1] + (A1[1] - A0[1]) * lex, A0[2] + (A1[2] - A0[2]) * lex];
    const r2 = ik(H, Ax, 44, 42, [s2 * 0.2, -0.9, -0.2]);
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, r2.E, r2.pole);
    T(SHIN, r2.E, r2.W, r2.pole);
    T(KNEE, add(r2.E, [0, -5.6, 0]), add(r2.E, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(r2.W, [0, -3.4, 0]), add(r2.W, [0, 3.4, 0]), [0, 0, 1], "tend");
    T(FOOT, add(r2.W, [0, -2, -1]), add(r2.W, [0, -4, -14]), [0, 1, 0], "tend");
  }
  T(MAT, [0, 1.8, -80], [0, 1.8, 90], [0, 1, 0], "pad");
  return o;
}
const sg = [1, -1];

const PATH = (function () {
  const h = [];
  for (let i = 0; i <= 16; i++) h.push(birdPose(i / 16).hips || [0, 50, -4]);
  return [h];
})();

export const BIRD_DOG_ANATOMY = {
  label: "3D bird dog demonstration",
  cycle: CYCLE,
  phase: birdPhase,
  pose: birdPose,
  path: PATH,
  role: { erec: 0, glut: 1, abs: 1, delt: 1 },
  group: {
    erec: ["erec"],
    glut: ["glut"],
    abs: ["abs"],
    delt: ["ldelt", "rdelt"]
  },
  phases: ["Reach", "Hold", "Lower", "Switch"],
  cues: [
    "Start on all fours with your hands under your shoulders and your knees under your hips. Keep your back flat and your neck neutral.",
    "Extend one arm forward and the opposite leg back at the same time, reaching long without letting your hips twist or sag.",
    "Hold for a breath with your whole body in one straight line, then lower slowly back to all fours.",
    "Repeat on the other side, moving slowly and keeping your core braced throughout."
  ],
  muscles: [
    ["erec", "Lower back", 0],
    ["glut", "Glutes", 1],
    ["abs", "Abs (anti-extension)", 1],
    ["delt", "Shoulders", 1]
  ],
  yaw: 45,
  pitch: 6,
  view: { tg: [0, 30, -6], span: 260 }
};
