import { mk, PI, cos, sin, sqrt, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK, BAR } from "../viewer/anatomy-engine.js";

const CYCLE = 5.2;
const P = [0, 58, 0];
const A = [0, 1, 0];
const UT = [0, 0, 1];
const SC = add(P, mul(A, 44));
const BALL = [13, 12, 46];
const SEAT = mk(1, 18, [[0, 4, 4, 14], [1, 4, 4, 14]], [], null);
const THIGH_PAD = mk(1, 16, [[0, 4, 4, 15], [1, 4, 4, 15]], [], null);
const PLATFORM = mk(1, 18, [[0, 3, 3, 20], [1, 3, 3, 20]], [], null);
const POST = mk(1, 10, [[0, 2.2, 2.2, 2.2], [1, 2.2, 2.2, 2.2]], [], null);

function raisePhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.6) return { u: 0, p: 0 };
  if (t < 2.0) return { u: ease((t - 0.6) / 1.4), p: 1 };
  if (t < 3.0) return { u: 1, p: 2 };
  return { u: 1 - ease((t - 3.0) / 2.2), p: 3 };
}

function raisePose(u) {
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  T(TORSO, add(P, mul(A, -10)), add(P, mul(A, 50)), UT);
  const NB = add(P, mul(A, 50));
  T(NECK, add(NB, mul(A, -2)), add(NB, mul(A, 7)), UT);
  T(HEAD, add(NB, mul(A, 5)), add(NB, mul(A, 25)), UT, "head");
  o.heels = [];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const S = add(SC, [s * 22, 0, 0]);
    const W = [s * 30, P[1] - 2, 12];
    const r = ik(S, W, 30, 26, [s * 0.4, -0.5, -1]);
    T(UARM, S, r.E, mul(r.pole, -1));
    T(FARM, r.E, r.W, mul(r.pole, -1));
    T(ELB, add(r.E, [0, -4.2, 0]), add(r.E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(r.W, [-2.6, 0, 0]), add(r.W, [2.6, 0, 0]), [0, 1, 0], "tend");
    T(HAND, add(r.W, [0, -3.9, 0]), add(r.W, [0, 3.9, 0]), [0, 0, 1], "tend");
    T(POST, [s * 30, P[1] - 8, 8], [s * 30, P[1] - 2, 8], [0, 1, 0], "rig");
    T(BAR, [s * 24, P[1] - 2, 8], [s * 36, P[1] - 2, 8], [0, 1, 0], "bar");
    const H = add(P, [s * 9.5, -3, 0]);
    const K = [s * 11, P[1] - 3, 34];
    const ank = [s * BALL[0], BALL[1] + 6 + 8 * u, BALL[2] - 13 + 6 * u];
    const heel = [s * BALL[0], ank[1] - 6, ank[2] - 14];
    const toe = [s * BALL[0], BALL[1] + 0.5, BALL[2] + 5];
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, K, [0, 0, -1]);
    T(SHIN, K, ank, [0, 0, 1]);
    T(KNEE, add(K, [0, -5.6, 0]), add(K, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(ank, [0, -3.4, 0]), add(ank, [0, 3.4, 0]), [0, 0, 1], "tend");
    T(FOOT, heel, toe, [0, 0.4, 0.9], "tend");
    o.heels.push(heel);
  }
  T(SEAT, [-18, P[1] - 15, -14], [18, P[1] - 15, 14], [0, 1, 0], "pad");
  T(POST, [0, P[1] - 19, 0], [0, 2, 0], [1, 0, 0], "rig");
  T(THIGH_PAD, [-20, P[1] + 8, 26], [20, P[1] + 8, 46], [0, 1, 0], "pad");
  T(POST, [-16, P[1] - 2, 38], [-16, P[1] + 8, 38], [1, 0, 0], "rig");
  T(POST, [16, P[1] - 2, 38], [16, P[1] + 8, 38], [1, 0, 0], "rig");
  T(PLATFORM, [-20, 9, 40], [20, 9, 58], [0, 1, 0], "pad");
  T(POST, [-20, 1, 50], [-20, 9, 50], [1, 0, 0], "rig");
  T(POST, [20, 1, 50], [20, 9, 50], [1, 0, 0], "rig");
  return o;
}

const PATH = (function () {
  const h = [];
  for (let i = 0; i <= 16; i++) h.push(raisePose(i / 16).heels[0]);
  return [h];
})();

export const SEATED_CALF_RAISE_ANATOMY = {
  label: "3D seated calf raise demonstration",
  cycle: CYCLE,
  phase: raisePhase,
  pose: raisePose,
  path: PATH,
  role: { calf: 0 },
  group: {
    calf: ["calf"]
  },
  phases: ["Set", "Lower", "Stretch", "Raise"],
  cues: [
    "Sit with the balls of your feet on the platform edge and your knees under the pad. Keep your thighs flat and your torso tall.",
    "Let your heels drop below the platform for a full stretch in your calves. Keep your knees still.",
    "Press through the balls of your feet and raise your heels as high as you can. Squeeze your calves at the top.",
    "Lower your heels slowly back to the stretch. Pause briefly, then repeat with control."
  ],
  muscles: [
    ["calf", "Calves", 0]
  ],
  yaw: -38,
  pitch: 6,
  view: { tg: [0, 62, 22], span: 240 }
};
