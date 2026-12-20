import { mk, PI, cos, sin, sqrt, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK, BAR, HUB } from "../viewer/anatomy-engine.js";

const CYCLE = 5.6;
const HIP_Y = 32;
const HIP_Z = 10;
const KNEE_Z = 54;
const SHIN_LEN = 42;
const CURL_MAX = 2.0;
const PAD = mk(1, 18, [[0, 4, 4, 17], [1, 4, 4, 17]], [], null);
const THIGH_PAD = mk(1, 16, [[0, 4, 4, 16], [1, 4, 4, 16]], [], null);
const POST = mk(1, 10, [[0, 2.2, 2.2, 2.2], [1, 2.2, 2.2, 2.2]], [], null);

function curlPhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.6) return { u: 0, p: 0 };
  if (t < 2.2) return { u: ease((t - 0.6) / 1.6), p: 1 };
  if (t < 3.2) return { u: 1, p: 2 };
  return { u: 1 - ease((t - 3.2) / 2.4), p: 3 };
}

function curlPose(u) {
  const th = CURL_MAX * u;
  const sd = [0, sin(th), cos(th)];
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  const a = [0, 0, -1];
  const P = [0, HIP_Y, HIP_Z];
  const SC = add(P, mul(a, 44));
  T(TORSO, add(P, mul(a, -10)), add(P, mul(a, 50)), [0, -1, 0]);
  const NB = add(P, mul(a, 50));
  T(NECK, add(NB, [0, -2, -2]), add(NB, [0, -2, -9]), [0, -1, 0]);
  T(HEAD, add(NB, [0, -3, -5]), add(NB, [0, -6, -27]), [0, -1, 0], "head");
  o.grips = [];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const S = add(SC, [s * 22, 0, 0]);
    const W = [s * 19, 26, -62];
    const r = ik(S, W, 30, 26, [s * 0.3, -0.4, -1]);
    o.grips[i] = r.W;
    T(UARM, S, r.E, mul(r.pole, -1));
    T(FARM, r.E, r.W, mul(r.pole, -1));
    T(ELB, add(r.E, [0, -4.2, 0]), add(r.E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(r.W, [-2.6, 0, 0]), add(r.W, [2.6, 0, 0]), [0, 1, 0], "tend");
    T(HAND, add(r.W, [0, -3.9, 0]), add(r.W, [0, 3.9, 0]), [0, 0, 1], "tend");
  }
  T(PAD, [-26, 20, -58], [26, 20, 66], [0, 1, 0], "pad");
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const H = [s * 9.5, HIP_Y, HIP_Z];
    const K = [s * 9.5, HIP_Y, KNEE_Z];
    const W = add(K, mul(sd, SHIN_LEN));
    o.heel = o.heel || add(K, mul(sd, SHIN_LEN + 8));
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, K, [0, 1, 0]);
    T(SHIN, K, W, [0, 1, 0]);
    T(KNEE, add(K, [0, -5.6, 0]), add(K, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(W, [0, -3.4, 0]), add(W, [0, 3.4, 0]), [0, 0, 1], "tend");
    T(FOOT, add(W, mul(sd, -3)), add(W, mul(sd, -15)), [0, 1, 0], "tend");
  }
  const R = add(add([9.5, HIP_Y, KNEE_Z], mul(sd, SHIN_LEN - 4)), [0, -4, 6]);
  T(BAR, [-26, R[1], R[2]], [26, R[1], R[2]], [0, 1, 0], "hub");
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const W = add([s * 9.5, HIP_Y, KNEE_Z], mul(sd, SHIN_LEN));
    const Rw = add(add([s * 9.5, HIP_Y, KNEE_Z], mul(sd, SHIN_LEN - 4)), [0, -4, 6]);
    T(HUB, [s * 25.5, Rw[1], Rw[2]], [s * 26.5, Rw[1], Rw[2]], [0, 1, 0], "hub");
    T(POST, [s * 26, Rw[1], Rw[2]], [s * 34, 60, 108], [0.3, -0.2, 0.9], "rig");
    T(POST, [s * 34, 2, 108], [s * 34, 62, 108], [0, 0, 1], "rig");
    T(POST, [s * 20, 24, -62], [s * 20, 2, -62], [1, 0, 0], "rig");
  }
  T(POST, [-34, 2, 108], [34, 2, 108], [0, 1, 0], "rig");
  T(THIGH_PAD, [-20, 23, 20], [20, 23, 58], [0, 1, 0], "pad");
  return o;
}

const PATH = (function () {
  const h = [];
  for (let i = 0; i <= 16; i++) h.push(curlPose(i / 16).heel);
  return [h];
})();

export const LYING_LEG_CURL_ANATOMY = {
  label: "3D lying leg curl demonstration",
  cycle: CYCLE,
  phase: curlPhase,
  pose: curlPose,
  path: PATH,
  role: { ham: 0, calf: 1, glut: 1 },
  group: {
    ham: ["ham"],
    calf: ["calf"],
    glut: ["glut"]
  },
  phases: ["Set", "Curl", "Squeeze", "Return"],
  cues: [
    "Lie face down on the bench with your hips on the pad, thighs flat, and the roller just above your heels. Grip the handles and keep your hips pinned down.",
    "Pull your heels up toward your glutes by bending your knees. Keep your hips and thighs pressed into the bench the whole time.",
    "Squeeze your hamstrings hard at the top without lifting your hips off the pad.",
    "Lower the roller slowly until your legs are almost straight. Do not let the weight slam down."
  ],
  muscles: [
    ["ham", "Hamstrings", 0],
    ["glut", "Glutes", 0],
    ["calf", "Calves", 1]
  ],
  yaw: -38,
  pitch: 4,
  view: { tg: [0, 66, 30], span: 255 }
};
