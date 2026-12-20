import { mk, PI, cos, sin, add, mul, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK } from "../viewer/anatomy-engine.js";

const CYCLE = 5.8;
const RECLINE = 50 * PI / 180;
const A = [0, cos(RECLINE), -sin(RECLINE)];
const UT = [0, sin(RECLINE), cos(RECLINE)];
const P = [0, 55, -8];
const SC = add(P, mul(A, 44));
const HIP_Y = P[1] - 4;
const PAD = mk(1, 18, [[0, 4, 4, 16], [1, 4, 4, 16]], [], null);
const BACK_PAD = mk(1, 18, [[0, 3.5, 3.5, 15], [1, 3.5, 3.5, 15]], [], null);
const RAIL = mk(1, 10, [[0, 1.6, 1.6, 1.6], [1, 1.6, 1.6, 1.6]], [], null);
const POST = mk(1, 10, [[0, 2.2, 2.2, 2.2], [1, 2.2, 2.2, 2.2]], [], null);
const GRIP = mk(1, 10, [[0, 1.6, 1.6, 1.6], [1, 1.6, 1.6, 1.6]], [], null);

function pressPhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.6) return { u: 0, p: 0 };
  if (t < 2.4) return { u: ease((t - 0.6) / 1.8), p: 1 };
  if (t < 3.2) return { u: 1, p: 2 };
  return { u: 1 - ease((t - 3.2) / 2.6), p: 3 };
}

function pressPose(u) {
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  const fy = 32 + 22 * u;
  const fz = 52 + 22 * u;
  T(TORSO, add(P, mul(A, -10)), add(P, mul(A, 50)), UT);
  const NB = add(P, mul(A, 50));
  T(NECK, add(NB, mul(A, -2)), add(NB, mul(A, 7)), UT);
  T(HEAD, add(NB, mul(A, 5)), add(NB, mul(A, 25)), UT, "head");
  const seatY = HIP_Y - 12;
  T(PAD, [0, seatY, -14], [0, seatY, 26], [0, 1, 0], "pad");
  T(POST, [0, seatY - 4, 4], [0, 2, 4], [1, 0, 0], "rig");
  const bp = add(add(P, mul(A, -4)), mul(UT, -13.5));
  T(BACK_PAD, bp, add(add(P, mul(A, 74)), mul(UT, -13.5)), UT, "pad");
  T(POST, bp, [0, 2, -30], [1, 0, 0], "rig");
  T(POST, [0, 2, -30], [0, 2, 40], [1, 0, 0], "rig");
  T(POST, [-34, 2, -20], [34, 2, -20], [0, 1, 0], "rig");
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const S = add(SC, [s * 22, 0, 0]);
    const W = [s * 30, P[1] - 3, P[2] + 8];
    const r = ik(S, W, 30, 26, [s * 0.5, -0.4, -1]);
    T(UARM, S, r.E, mul(r.pole, -1));
    T(FARM, r.E, r.W, mul(r.pole, -1));
    T(ELB, add(r.E, [0, -4.2, 0]), add(r.E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(r.W, [-2.9, 0, 0]), add(r.W, [2.9, 0, 0]), [0, 0, 1], "tend");
    T(HAND, add(r.W, [-3.9, 0, 0]), add(r.W, [3.9, 0, 0]), [0, 0, 1], "tend");
    T(POST, [s * 30, P[1] - 6, P[2] + 6], [s * 30, P[1] + 8, P[2] + 6], [0, 0, 1], "rig");
    T(GRIP, [s * 24, P[1] - 3, P[2] + 8], [s * 36, P[1] - 3, P[2] + 8], [0, 1, 0], "bar");
    const H = add(P, [s * 9.5, -4, 2]);
    const Ft = [s * 11, fy, fz];
    const r2 = ik(H, Ft, 44, 42, [s * 0.3, 0.4, 1]);
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, r2.E, r2.pole);
    T(SHIN, r2.E, r2.W, r2.pole);
    T(KNEE, add(r2.E, [0, -5.6, 0]), add(r2.E, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(r2.W, [0, -3.4, 0]), add(r2.W, [0, 3.4, 0]), [0, 0, 1], "tend");
    T(FOOT, add(r2.W, [0, -4, -9]), add(r2.W, [0, -4, 10]), [0, 1, 0], "tend");
    o.heel = r2.W;
  }
  T(PAD, [-24, fy - 12, fz + 2], [24, fy - 12, fz + 2], [0, 1, 0], "pad");
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    T(POST, [s * 20, fy - 16, fz + 2], [s * 34, fy - 10, fz - 12], [1, 0, 0], "rig");
    T(POST, [s * 34, 6, -18], [s * 34, fy - 6, fz - 16], [1, 0, 0], "rig");
    T(RAIL, [s * 34, 6, -18], [s * 34, 74, 54], [0, 1, 0], "rig");
  }
  T(POST, [-34, 74, 54], [34, 74, 54], [0, 1, 0], "rig");
  T(POST, [-34, 6, -18], [34, 6, -18], [0, 1, 0], "rig");
  return o;
}

const PATH = (function () {
  const h = [];
  for (let i = 0; i <= 16; i++) h.push(pressPose(i / 16).heel);
  return [h];
})();

export const LEG_PRESS_ANATOMY = {
  label: "3D leg press demonstration",
  cycle: CYCLE,
  phase: pressPhase,
  pose: pressPose,
  path: PATH,
  role: { quad: 0, glut: 1, hams: 1 },
  group: {
    quad: ["quad"],
    glut: ["glut"],
    hams: ["ham"]
  },
  phases: ["Set", "Press", "Lockout", "Return"],
  cues: [
    "Sit back in the seat with your feet shoulder-width on the platform and your lower back flat against the pad. Unlock your knees slightly.",
    "Press the platform away by straightening your legs smoothly. Do not lock your knees hard at the top.",
    "Pause briefly at full extension without bouncing, keeping your hips down on the seat.",
    "Bend your knees slowly to lower the platform back until you feel a stretch in your quads. Repeat with control."
  ],
  muscles: [
    ["quad", "Quads", 0],
    ["glut", "Glutes", 1],
    ["hams", "Hamstrings", 1]
  ],
  yaw: -40,
  pitch: 10,
  view: { tg: [0, 52, 18], span: 290 }
};
