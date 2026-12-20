import { mk, PI, cos, sin, sqrt, add, mul, lv, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK, BAR } from "../viewer/anatomy-engine.js";

const CYCLE = 5.6;
const INCLINE = 30 * PI / 180;
const LAM = -(PI / 2 - INCLINE);
const A = [0, cos(LAM), sin(LAM)];
const UT = [0, -sin(LAM), cos(LAM)];
const P = [0, 57, -10];
const SC = add(P, mul(A, 44));
const LIFT = mul(UT, 2.5);
const SHOULDER_X = 22;
const SEAT = mk(1, 18, [[0, 4, 4, 14], [1, 4, 4, 14]], [], null);
const BACK_PAD = mk(1, 18, [[0, 3.5, 3.5, 15], [1, 3.5, 3.5, 15]], [], null);
const POST = mk(1, 10, [[0, 2.2, 2.2, 2.2], [1, 2.2, 2.2, 2.2]], [], null);
const DB_HEAD = mk(1, 14, [[0, 6.5, 6.5, 6.5], [1, 6.5, 6.5, 6.5]], [], null);

function unit(v) {
  const l = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function curlPhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.5) return { u: 0, p: 0 };
  if (t < 1.9) return { u: ease((t - 0.5) / 1.4), p: 1 };
  if (t < 2.9) return { u: 1, p: 2 };
  return { u: 1 - ease((t - 2.9) / 2.7), p: 3 };
}

function curlPose(u) {
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  T(TORSO, add(P, mul(A, -10)), add(P, mul(A, 50)), UT);
  const NB = add(P, mul(A, 50));
  T(NECK, add(NB, mul(A, -2)), add(NB, mul(A, 7)), UT);
  T(HEAD, add(NB, mul(A, 5)), add(NB, mul(A, 25)), UT, "head");
  o.E = [];
  o.grips = [];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const S = add(add(SC, [s * SHOULDER_X, 0, 0]), LIFT);
    const ub = unit([s * 0.15, -0.92, -0.36]);
    const E = add(S, mul(ub, 30));
    const fb = ub;
    const ft = unit([s * 0.25, 0.72, 0.62]);
    const f = unit(add(mul(fb, 1 - u), mul(ft, u)));
    const W = add(E, mul(f, 26));
    const n = unit([s * 0.9, 0.1, 0.35]);
    o.E[i] = E;
    o.grips[i] = W;
    T(UARM, S, E, [0, 0, 1]);
    T(FARM, E, W, n);
    T(ELB, add(E, [0, -4.2, 0]), add(E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(W, mul(f, -3)), add(W, mul(f, 3)), n, "tend");
    T(HAND, add(W, mul(f, -3.9)), add(W, mul(f, 3.9)), n, "tend");
    T(BAR, add(W, [-7.5, 0, 0]), add(W, [7.5, 0, 0]), [0, 1, 0], "bar");
    T(DB_HEAD, add(W, [7.5, 0, 0]), add(W, [14, 0, 0]), [0, 1, 0], "rig");
    T(DB_HEAD, add(W, [-14, 0, 0]), add(W, [-7.5, 0, 0]), [0, 1, 0], "rig");
  }
  T(BACK_PAD, add(add(P, mul(A, -4)), mul(UT, -13.5)), add(add(P, mul(A, 72)), mul(UT, -13.5)), UT, "pad");
  T(SEAT, [-14, 43, -2], [14, 43, -2], [0, 1, 0], "pad");
  T(POST, [0, 41, -2], [0, 2, -2], [1, 0, 0], "rig");
  T(POST, [0, 66, -60], [0, 2, -60], [1, 0, 0], "rig");
  T(POST, [0, 2, -88], [0, 2, 40], [0, 1, 0], "rig");
  T(POST, [-24, 2, -60], [24, 2, -60], [0, 1, 0], "rig");
  T(POST, [-24, 2, 6], [24, 2, 6], [0, 1, 0], "rig");
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const H = add(P, [s * 9.5, -3, 0]);
    const Ak = [s * 17, 9, 34];
    const r2 = ik(H, Ak, 44, 42, [s * 0.3, 1, 0.2]);
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, r2.E, r2.pole);
    T(SHIN, r2.E, r2.W, r2.pole);
    T(KNEE, add(r2.E, [0, -5.6, 0]), add(r2.E, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(Ak, [0, -3.4, 0]), add(Ak, [0, 3.4, 0]), [0, 0, 1], "tend");
    T(FOOT, add(Ak, [s * 0.5, -5, -7]), add(Ak, [s * 1.5, -5, 17]), [0, 1, 0], "tend");
  }
  return o;
}

const PATH = (function () {
  const e0 = [];
  const e1 = [];
  const g0 = [];
  const g1 = [];
  for (let i = 0; i <= 16; i++) {
    const p = curlPose(i / 16);
    e0.push(p.E[0]);
    e1.push(p.E[1]);
    g0.push(p.grips[0]);
    g1.push(p.grips[1]);
  }
  return [e0, e1, g0, g1];
})();

export const INCLINE_CURL_ANATOMY = {
  label: "3D incline dumbbell curl demonstration",
  cycle: CYCLE,
  phase: curlPhase,
  pose: curlPose,
  path: PATH,
  role: { bic: 0, brach: 0, fore: 1 },
  group: {
    bic: ["bic", "brach"],
    fore: ["fore"]
  },
  phases: ["Set", "Curl", "Squeeze", "Lower"],
  cues: [
    "Set the bench to about 30°. Lie back with your feet flat and a dumbbell in each hand hanging at your sides, palms facing forward.",
    "Keeping your upper arms still, curl the dumbbells up by bending only your elbows. Let your arms hang back slightly at the bottom for a full stretch.",
    "Squeeze your biceps at the top without shrugging your shoulders, then lower slowly.",
    "Do not swing the weights or let your elbows drift forward. Control the dumbbells all the way down."
  ],
  muscles: [
    ["bic", "Biceps", 0],
    ["brach", "Brachialis", 0],
    ["fore", "Forearms", 1]
  ],
  yaw: -38,
  pitch: 12,
  views: { three: 38 },
  view: { tg: [0, 76, -18], span: 215 }
};
