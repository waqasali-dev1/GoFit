import { mk, PI, cos, sin, sqrt, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK, BAR, PLATE, HUB } from "../viewer/anatomy-engine.js";

const CYCLE = 5.2;
const LEAN = 25 * PI / 180;
const A = [0, cos(LEAN), sin(LEAN)];
const UT = [0, -sin(LEAN), cos(LEAN)];
const P = [0, 54, -6];
const SC = add(P, mul(A, 44));
// Single upholstered pad and recessed backplate. Local X is pad normal.
function cushion(thickness, width) {
  const part = mk(20, 48, [[0, thickness*.76, thickness*.76, width-1],
    [.05, thickness, thickness, width],[.95, thickness, thickness, width],
    [1, thickness*.76, thickness*.76, width-1]], [], null);
  part.roundedPad = true;
  return part;
}
const PAD = cushion(3.3, 30), SHELL = cushion(1.1, 29);
const SEAT = mk(1, 18, [[0, 4, 4, 14], [1, 4, 4, 14]], [], null);
const POST = mk(1, 10, [[0, 2.2, 2.2, 2.2], [1, 2.2, 2.2, 2.2]], [], null);

function curlPhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.5) return { u: 0, p: 0 };
  if (t < 1.9) return { u: ease((t - 0.5) / 1.4), p: 1 };
  if (t < 2.9) return { u: 1, p: 2 };
  return { u: 1 - ease((t - 2.9) / 2.3), p: 3 };
}

function unit(v) {
  const l = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function curlPose(u) {
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  const theta = (18 + 118 * u) * PI / 180;
  T(TORSO, add(P, mul(A, -10)), add(P, mul(A, 50)), UT);
  const NB = add(P, mul(A, 50));
  T(NECK, add(NB, mul(A, -2)), add(NB, mul(A, 7)), UT);
  T(HEAD, add(NB, mul(A, 5)), add(NB, mul(A, 25)), UT, "head");
  const grips = [];
  // Rigid change of station angle, preserving original curl angles and timing.
  const tilt = 2 * PI / 180 - LEAN;
  const orient = ([x,y,z]) => [x, y*cos(tilt)-z*sin(tilt), y*sin(tilt)+z*cos(tilt)];
  const slope = unit(orient([0,-.85,.45]));
  const normal = [0,slope[2],-slope[1]];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const S = add(SC, [s * 22, 0, 0]);
    const d = unit(orient([-s * 0.18, -0.85, 0.45]));
    const E = add(S, mul(d, 30));

    const f = unit(orient([-s * 0.2, -cos(theta), sin(theta)]));
    const W = add(E, mul(f, 26));
    const n = unit(cross(f, [0, 1, 0]));
    T(UARM, S, E, [0, 0, 1]);
    T(FARM, E, W, unit(cross(n, f)));
    T(ELB, add(E, [0, -4.2, 0]), add(E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(W, mul(f, -3)), add(W, mul(f, 3)), n, "tend");
    T(HAND, W, add(W, mul(f, 9)), n, "tend");
    grips[i] = add(W, mul(f, 5));
  }
  const bar = mul(add(grips[0], grips[1]), 0.5);
  o.grips = grips;
  T(BAR, [bar[0] - 40, bar[1], bar[2]], [bar[0] + 40, bar[1], bar[2]], [0, 1, 0], "bar");
  for (let i = 0; i < 2; i++) {
    const g = sg[i];
    T(PLATE, [g * 41, bar[1], bar[2]], [g * 45, bar[1], bar[2]], [0, 1, 0], "plate");
    T(HUB, [g * 45, bar[1], bar[2]], [g * 46, bar[1], bar[2]], [0, 1, 0], "hub");
  }
  const at = (along, depth) => add(add(SC,mul(slope,along)),mul(normal,-depth));
  T(PAD, at(8,8.6), at(33,8.6), normal, "pad");
  T(SHELL, at(8.5,12.9), at(32.5,12.9), normal, "rig");
  const mount = at(25,14);
  T(POST, [-27,mount[1],mount[2]], [27,mount[1],mount[2]], normal, "rig");
  for(const sign of sg){
    const x = sign*26;
    T(POST, [x,2,26], [x,mount[1],mount[2]], [1,0,0], "rig");
    T(POST, [x,2,-22], [x,2,42], [1,0,0], "rig");
  }
  T(POST, [-26,2,-6], [26,2,-6], [0,1,0], "rig");
  T(SEAT, [0,38,-21], [0,38,13], [0,1,0], "pad");
  T(POST, [0,2,-6], [0,35,-6], [1,0,0], "rig");
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const H = add(P, [s * 9.5, -3, 0]);
    const K = [s * 11, P[1] - 3, 34];
    const Ak = [s * 12, 9, 34];
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, K, [0, 0, -1]);
    T(SHIN, K, Ak, [0, 0, -1]);
    T(KNEE, add(K, [0, -5.6, 0]), add(K, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(Ak, [0, -3.4, 0]), add(Ak, [0, 3.4, 0]), [0, 0, 1], "tend");
    T(FOOT, add(Ak, [s * 0.5, -5, -7]), add(Ak, [s * 1.5, -5, 17]), [0, 1, 0], "tend");
  }
  return o;
}

const PATH = (function () {
  const g0 = [];
  const g1 = [];
  for (let i = 0; i <= 16; i++) {
    const p = curlPose(i / 16);
    g0.push(p.grips[0]);
    g1.push(p.grips[1]);
  }
  return [g0, g1];
})();

export const PREACHER_CURL_ANATOMY = {
  label: "3D preacher curl demonstration",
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
    "Sit at the preacher station and rest the back of your upper arms flat on the angled pad, elbows pointing down. Grip the bar or dumbbells with straight wrists.",
    "Keeping your upper arms locked on the pad, curl the weight up by bending only your elbows. Squeeze your biceps at the top.",
    "Hold the squeeze for a moment, then lower slowly until your arms are fully straight again.",
    "Do not let your elbows lift off the pad or your shoulders shrug. Control the weight on the way down."
  ],
  muscles: [
    ["bic", "Biceps", 0],
    ["brach", "Brachialis", 0],
    ["fore", "Forearms", 1]
  ],
  yaw: 34,
  pitch: 8,
  view: { tg: [0, 65, 16], span: 163 }
};
