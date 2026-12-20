import { PI, cos, sin, sqrt, add, mul, ease, ik, mk, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK, BAR, HUB } from "../viewer/anatomy-engine.js";

const POST = mk(1, 10, [[0, 2.2, 2.2, 2.2], [1, 2.2, 2.2, 2.2]], [], null);

const CYCLE = 6;
const LEAN_TOP = 6 * PI / 180;
const LEAN_LOW = 48 * PI / 180;
const HIP_Y_TOP = 97;
const HIP_Y_LOW = 80;
const HIP_Z_LOW = -22;
const ARM = 54;
const GRIP_X = 16;
const STANCE = 11;
const FRAME_Z = -4;

function tbarPhase(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE;
  if (t < 0.8) return { u: 0, p: 0 };
  if (t < 3.4) return { u: ease((t - 0.8) / 2.6), p: 1 };
  if (t < 4.0) return { u: 1, p: 2 };
  return { u: 1 - ease((t - 4.0) / 2.0), p: 3 };
}

function tbarPose(u) {
  const lam = LEAN_TOP + (LEAN_LOW - LEAN_TOP) * u;
  const a = [0, cos(lam), sin(lam)];
  const ut = [0, -sin(lam), cos(lam)];
  const P = [0, HIP_Y_TOP + (HIP_Y_LOW - HIP_Y_TOP) * u, HIP_Z_LOW * u];
  const SC = add(P, mul(a, 44));
  const dz = 9;
  const hy = SC[1] - sqrt(ARM * ARM - dz * dz);
  const hz = SC[2] + dz;
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  T(TORSO, add(P, mul(a, -10)), add(P, mul(a, 50)), ut);
  const hl = lam * 0.8;
  const hd = [0, cos(hl), sin(hl)];
  const hu = [0, -sin(hl), cos(hl)];
  const NB = add(P, mul(a, 50));
  T(NECK, add(NB, mul(hd, -2)), add(NB, mul(hd, 7)), ut);
  T(HEAD, add(NB, mul(hd, 5)), add(NB, mul(hd, 25)), hu, "head");
  const by = hy + 3;
  const wr = [];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const S = add(SC, [s * 22, 0, 0]);
    const r = ik(S, [s * GRIP_X, hy, hz], 30, 26, [s * 0.3, 0, -1]);
    T(UARM, S, r.E, mul(r.pole, -1));
    T(FARM, r.E, r.W, mul(r.pole, -1));
    T(ELB, add(r.E, [0, -4.2, 0]), add(r.E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(r.W, [0, -3, 0]), add(r.W, [0, 3, 0]), [0, 0, 1], "tend");
    wr[i] = r.W;
  }
  for (let i = 0; i < 2; i++) T(HAND, [wr[i][0], by - 3.9, hz], [wr[i][0], by + 3.9, hz], [0, 0, 1], "tend");
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    T(BAR, [s * 20, by, FRAME_Z - 34], [s * 20, by, FRAME_Z + 34], [0, 1, 0], "rig");
    T(BAR, [s * 20, by, FRAME_Z - 34], [s * 20, 4, FRAME_Z - 46], [0, 1, 0], "rig");
    T(BAR, [s * 20, by, FRAME_Z + 34], [s * 20, 4, FRAME_Z + 46], [0, 1, 0], "rig");
    T(POST, [s * 20, by - 2, hz - 4], [s * 20, by + 5, hz - 4], [1, 0, 0], "rig");
    T(POST, [s * 20, by - 2, hz + 4], [s * 20, by + 5, hz + 4], [1, 0, 0], "rig");
    T(POST, [s * 12, by, hz - 4], [s * 20, by, hz - 4], [1, 0, 0], "rig");
    T(POST, [s * 12, by, hz + 4], [s * 20, by, hz + 4], [1, 0, 0], "rig");
  }
  T(BAR, [-20, 4, FRAME_Z - 46], [20, 4, FRAME_Z - 46], [0, 1, 0], "rig");
  T(BAR, [-20, 4, FRAME_Z + 46], [20, 4, FRAME_Z + 46], [0, 1, 0], "rig");
  o.knee = [];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const H = add(P, [s * 9.5, -3, 0]);
    const Ak = [s * STANCE, 9, 0];
    const r2 = ik(H, Ak, 44, 42, [s * 0.15, 0, 1]);
    o.knee[i] = r2.E;
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, r2.E, r2.pole);
    T(SHIN, r2.E, r2.W, r2.pole);
    T(KNEE, add(r2.E, [0, -5.6, 0]), add(r2.E, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(Ak, [0, -3.4, 0]), add(Ak, [0, 3.4, 0]), [0, 0, 1], "tend");
    T(FOOT, add(Ak, [s * 0.5, -5, -7]), add(Ak, [s * 1.5, -5, 17]), [0, 1, 0], "tend");
  }
  o.bar = [0, by, hz];
  o.hip = add(P, [0, -3, 0]);
  return o;
}

const PATH = (function () {
  const b = [];
  const k = [];
  const h = [];
  for (let i = 0; i <= 16; i++) {
    const p = tbarPose(i / 16);
    b.push(add(p.bar, [-GRIP_X, 0, 0]));
    k.push(p.knee[0]);
    h.push(p.hip);
  }
  return [b, k, h];
})();

export const TRAP_BAR_DEADLIFT_ANATOMY = {
  label: "3D trap-bar deadlift demonstration",
  cycle: CYCLE,
  phase: tbarPhase,
  pose: tbarPose,
  path: PATH,
  role: { ham: 0, glut: 0, quad: 1, erec: 1, lats: 1, trap: 1, fore: 1 },
  group: {
    ham: ["ham"],
    glut: ["glut"],
    quad: ["quad"],
    erec: ["erec"],
    lats: ["lats"],
    trap: ["trap", "utrap"],
    fore: ["fore"]
  },
  phases: ["Set", "Hinge", "Stretch", "Drive"],
  cues: [
    "Stand inside the trap bar with your feet flat and hip-width, and grip the handles at your sides. Keep your chest up and brace your core.",
    "Push your hips back and bend your knees, lowering the frame under control while keeping your back flat and your chest proud.",
    "Go down until you feel tension in your hamstrings and glutes, shins roughly vertical. Do not round your back.",
    "Drive through your whole foot, push the floor away and stand tall by squeezing your glutes. Keep the frame close to your body."
  ],
  muscles: [
    ["ham", "Hamstrings", 0],
    ["glut", "Glutes", 0],
    ["quad", "Quads", 1],
    ["erec", "Lower back", 1],
    ["lats", "Lats", 1],
    ["trap", "Traps", 1],
    ["fore", "Forearms (grip)", 1]
  ],
  yaw: -38,
  pitch: 8,
  view: { tg: [0, 84, 6], span: 245 }
};
