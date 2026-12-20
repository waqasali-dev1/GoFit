import { mk, PI, cos, sin, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK, BAR } from "../viewer/anatomy-engine.js";

const CYCLE = 5.6;
const A = [0, 1, 0];
const UT = [0, 0, 1];
const P = [0, 92, 0];
const SC = add(P, mul(A, 44));
const ANCHOR = [-78, 0, 0];
const AP = [-62, 104, 4];
const CABLE = mk(1, 8, [[0, 1.1, 1.1, 1.1], [1, 1.1, 1.1, 1.1]], [], null);
const POST = mk(1, 10, [[0, 2.2, 2.2, 2.2], [1, 2.2, 2.2, 2.2]], [], null);
const MAT = mk(1, 18, [[0, 1.8, 1.8, 42], [1, 1.8, 1.8, 42]], [], null);

function pallofPhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.6) return { u: 0, p: 0 };
  if (t < 2.1) return { u: ease((t - 0.6) / 1.5), p: 1 };
  if (t < 3.6) return { u: 1, p: 2 };
  return { u: 1 - ease((t - 3.6) / 2.0), p: 3 };
}

function pallofPose(u) {
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  const gz = 14 + 30 * u;
  const gx = -1.5 * u;
  T(TORSO, add(P, mul(A, -10)), add(P, mul(A, 50)), UT);
  const NB = add(P, mul(A, 50));
  T(NECK, add(NB, mul(A, -2)), add(NB, mul(A, 7)), UT);
  T(HEAD, add(NB, mul(A, 5)), add(NB, mul(A, 25)), UT, "head");
  o.grips = [];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const S = add(SC, [s * 22 + gx * 0.5, 0, 0]);
    const W = [s * 8 + gx, 102, gz];
    const r = ik(S, W, 30, 26, [s * 0.5, -1, -0.3]);
    T(UARM, S, r.E, mul(r.pole, -1));
    T(FARM, r.E, r.W, mul(r.pole, -1));
    T(ELB, add(r.E, [0, -4.2, 0]), add(r.E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(r.W, [-2.9, 0, 0]), add(r.W, [2.9, 0, 0]), [0, 0, 1], "tend");
    T(HAND, add(W, [0, -3.9, 0]), add(W, [0, 3.9, 0]), [0, 0, 1], "tend");
    o.grips.push(r.W);
  }
  const gmid = [(o.grips[0][0] + o.grips[1][0]) / 2, (o.grips[0][1] + o.grips[1][1]) / 2, (o.grips[0][2] + o.grips[1][2]) / 2];
  T(BAR, [gx - 9, 100, gz], [gx + 9, 100, gz], [0, 1, 0], "bar");
  T(CABLE, AP, gmid, [0, 1, 0], "rig");
  T(POST, [ANCHOR[0], 1, ANCHOR[2]], [ANCHOR[0], 110, ANCHOR[2]], [1, 0, 0], "rig");
  T(POST, [ANCHOR[0] + 10, 1, ANCHOR[2]], [ANCHOR[0] - 8, 1, ANCHOR[2]], [0, 1, 0], "rig");
  T(POST, [ANCHOR[0], 110, ANCHOR[2]], [AP[0] + 4, 110, AP[2]], [0, 1, 0], "rig");
  T(POST, [AP[0] + 4, 104, AP[2]], [AP[0], 104, AP[2]], [1, 0, 0], "rig");
  const zoff = [16, -10];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const H = add(P, [s * 9.5, -3, 0]);
    const Ak = [s * 12, 9, zoff[i]];
    const r2 = ik(H, Ak, 44, 42, [s * 0.2, 0, 1]);
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, r2.E, r2.pole);
    T(SHIN, r2.E, r2.W, r2.pole);
    T(KNEE, add(r2.E, [0, -5.6, 0]), add(r2.E, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(Ak, [0, -3.4, 0]), add(Ak, [0, 3.4, 0]), [0, 0, 1], "tend");
    T(FOOT, add(Ak, [s * 0.5, -5, -7]), add(Ak, [s * 1.5, -5, 17]), [0, 1, 0], "tend");
  }
  T(MAT, [0, 1.8, -60], [0, 1.8, 80], [0, 1, 0], "pad");
  return o;
}

const PATH = (function () {
  const h = [];
  for (let i = 0; i <= 16; i++) {
    const p = pallofPose(i / 16);
    h.push([(p.grips[0][0] + p.grips[1][0]) / 2, (p.grips[0][1] + p.grips[1][1]) / 2, (p.grips[0][2] + p.grips[1][2]) / 2]);
  }
  return [h];
})();

export const PALLOF_PRESS_ANATOMY = {
  label: "3D Pallof press demonstration",
  cycle: CYCLE,
  phase: pallofPhase,
  pose: pallofPose,
  path: PATH,
  role: { core: 0, delt: 1, fore: 1 },
  group: {
    core: ["abs", "erec"],
    delt: ["adelt", "ldelt", "rdelt"],
    fore: ["fore"]
  },
  phases: ["Set", "Press out", "Hold", "Return"],
  cues: [
    "Stand sideways to the cable with feet staggered and knees soft. Hold the handle at your chest with both hands and brace your core.",
    "Press the handle straight out in front of your chest until your arms are fully extended. Keep them level with your sternum.",
    "Hold the extension and resist the cable pulling you to rotate. Keep your hips and shoulders square to the front.",
    "Pull the handle back to your chest under control, keeping your core braced, then repeat."
  ],
  muscles: [
    ["core", "Core & obliques (anti-rotation)", 0],
    ["delt", "Shoulders", 1],
    ["fore", "Forearms", 1]
  ],
  yaw: -52,
  pitch: 6,
  view: { tg: [-14, 92, 10], span: 300 }
};
