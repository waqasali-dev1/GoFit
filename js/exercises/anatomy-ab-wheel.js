import { mk, PI, cos, sin, sqrt, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK, BAR, HUB } from "../viewer/anatomy-engine.js";

const CYCLE = 6.4;
// Fixed shin contacts. Solve the hip on a thigh-length arc, then solve
// wheel travel from the shoulders, rather than clamping a moving target.
const KZ = 40, KY = 10, THIGH_LEN = 44;
const PHI0 = 63 * PI / 180, PHI1 = 86 * PI / 180;
const ARM_REACH = 55.9, GRIP_OFFSET = 4.4;
const WHEEL_R = 12;
const WHEEL = mk(1, 24, [[0, WHEEL_R, WHEEL_R, WHEEL_R], [1, WHEEL_R, WHEEL_R, WHEEL_R]], [], null);
const POST = mk(1, 10, [[0, 1.55, 1.55, 1.55], [1, 1.55, 1.55, 1.55]], [], null);
const MAT = mk(1, 48, [[0, 1.8, 1.8, 42], [1, 1.8, 1.8, 42]], [], null);
MAT.roundedPad = true;

function rolloutPhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.7) return { u: 0, p: 0 };
  if (t < 2.7) return { u: ease((t - 0.7) / 2.0), p: 1 };
  if (t < 3.5) return { u: 1, p: 2 };
  if (t < 6.0) return { u: 1 - ease((t - 3.5) / 2.5), p: 3 };
  return { u: 0, p: 0 };
}

function rolloutPose(u) {
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  const phi = PHI0 + (PHI1 - PHI0) * u;
  const cp = cos(phi), sp = sin(phi);
  const a = [0, cp, sp];
  const ut = [0, -sp, cp];
  const angle = (12 + 67 * u) * PI / 180;
  const P = [0, KY + 2 + THIGH_LEN * cos(angle), KZ - 1 + THIGH_LEN * sin(angle)];
  const SC = add(P, mul(a, 44));
  T(TORSO, add(P, mul(a, -10)), add(P, mul(a, 50)), ut);
  const NB = add(P, mul(a, 50));
  T(NECK, add(NB, mul(a, -2)), add(NB, mul(a, 7)), ut);
  T(HEAD, add(NB, mul(a, 5)), add(NB, mul(a, 25)), ut, "head");
  const wy = 3.6 + WHEEL_R;
  const reach = ARM_REACH + GRIP_OFFSET;
  const wzz = SC[2] + sqrt(reach ** 2 - (SC[1] - wy) ** 2 - 4);
  o.E = [];

  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const S = add(SC, [s * 22, 0, 0]);
    const tgt = [s * 20, wy, wzz];
    const W = add(S, mul(add(tgt, mul(S,-1)), ARM_REACH / reach));
    const r = ik(S, W, 30, 26, [s, -.25, -.25]);
    o.E[i] = r.E;
    T(UARM, S, r.E, mul(r.pole, -1));
    T(FARM, r.E, r.W, mul(r.pole, -1));
    T(ELB, add(r.E, [s * 0, 0, -4.2]), add(r.E, [0, 0, 4.2]), [0, -1, 0], "tend");
    T(WRI, add(r.W, [-2.9, 0, 0]), add(r.W, [2.9, 0, 0]), [0, -1, 0], "tend");
    T(HAND, add(tgt, [-3.9, 0, 0]), add(tgt, [3.9, 0, 0]), [0, -1, 0], "tend");
  }
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const H = [s * 9.5, P[1] - 2, P[2] + 1];
    const K = [s * 10.5, KY, KZ];
    const Ak = [s * 10.5, 10, KZ - 42];
    T(HIPJ, add(H, [0, 0, -8.8]), add(H, [0, 0, 8.8]), [0, -1, 0]);
    T(THIGH, H, K, [0, 0, -1]);
    T(SHIN, K, Ak, [0, 0, -1]);
    T(KNEE, add(K, [0, 0, -5.6]), add(K, [0, 0, 5.6]), [0, -1, 0], "tend");
    T(ANK, add(Ak, [0, 0, -3.4]), add(Ak, [0, 0, 3.4]), [0, -1, 0], "tend");
    T(FOOT, add(Ak, [0, 1, 6]), add(Ak, [0, 0, -18]), [0, -1, 0], "tend");
  }
  T(MAT, [0, 1.8, -30], [0, 1.8, 201], [0, 1, 0], "pad");
  T(WHEEL, [-4, wy, wzz], [4, wy, wzz], [0, 1, 0], "rig");
  T(HUB, [-4.6, wy, wzz], [-3.4, wy, wzz], [0, 1, 0], "hub");
  T(HUB, [3.4, wy, wzz], [4.6, wy, wzz], [0, 1, 0], "hub");
  T(BAR, [-26, wy, wzz], [26, wy, wzz], [0, 1, 0], "rig");
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    T(POST, [s * 14, wy, wzz], [s * 27, wy, wzz], [0, 1, 0], "rig");
  }
  o.hip = P;
  o.wheel = [0, wy, wzz];
  return o;
}

const PATH = (function () {
  const h = [];
  const e0 = [];
  for (let i = 0; i <= 16; i++) {
    const p = rolloutPose(i / 16);
    h.push(p.hip);
    e0.push(p.E[0]);
  }
  return [h, e0];
})();

export const AB_WHEEL_ANATOMY = {
  label: "3D ab wheel rollout demonstration",
  cycle: CYCLE,
  phase: rolloutPhase,
  pose: rolloutPose,
  path: PATH,
  role: { abs: 0, glut: 1, lats: 1, quad: 1 },
  group: {
    abs: ["abs"],
    glut: ["glut"],
    lats: ["lats"],
    quad: ["quad"]
  },
  phases: ["Set", "Roll out", "Full reach", "Pull in"],
  cues: [
    "Kneel on a padded mat with the wheel directly under your shoulders. Grip the handles, keep your elbows straight and tuck your tailbone slightly to flatten your lower back.",
    "Slowly push the wheel forward as your hips and shoulders hinge open together. Keep your ribs pulled down and your head neutral.",
    "Go as far forward as you can, ideally until your torso is nearly parallel, without letting your lower back sag or arch.",
    "Brace hard and drive your hips and core back so the wheel returns under your shoulders. Reset and repeat."
  ],
  muscles: [
    ["abs", "Abs & core", 0],
    ["glut", "Glutes", 1],
    ["lats", "Lats", 1],
    ["quad", "Quads", 1]
  ],
  floorCenter: [0, 0, 86],
  yaw: 14,
  pitch: 8,
  views: { three: 27 },
  view: { tg: [0, 45, 87], span: 249 }
};
