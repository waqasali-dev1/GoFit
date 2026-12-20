import { PI, cos, sin, add, mul, lv, ease, ik, TORSO, THIGH, SHIN, FARM, UARM, NECK, HEAD, FOOT, HIPJ, HAND, KNEE, ELB, WRI, ANK } from "../viewer/anatomy-engine.js";

const REP = 5.4;
const P = [0, 10, 0];
const SC = [0, 10, -44];
const REACH = 54.8;
let side = 0;

function bikePhase(t) {
  const span = 2 * REP;
  t = ((t % span) + span) % span;
  side = t >= REP ? 1 : 0;
  t = t % REP;
  if (t < 0.7) return { u: 0, p: 0 };
  if (t < 2.4) return { u: ease((t - 0.7) / 1.7), p: 1 };
  if (t < 3.2) return { u: 1, p: 2 };
  if (t < 5.0) return { u: 1 - ease((t - 3.2) / 1.8), p: 3 };
  return { u: 0, p: 0 };
}

function bikePoseFor(u, which) {
  const o = [];
  function T(d, from, to, up, col) { o.push({ d: d, A: from, B: to, u: up, col: col || "musc" }); }
  const sg = [1, -1];
  const armSign = which === 0 ? 1 : -1;
  const NB = add(SC, [0, 13 * u, 15 * u]);
  T(TORSO, add(P, [0, 0, 10]), NB, [0, 1, 0]);
  T(NECK, add(NB, [0, 0, 1]), add(NB, [0, 0, 7]), [0, 1, 0]);
  T(HEAD, add(NB, [0, 0, 5]), add(NB, [0, 0, 25]), [0, 1, 0], "head");
  o.hands = [];
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const work = s === armSign;
    const ext = work ? u : 0;
    const S = add(NB, [s * 22, 0, 0]);
    const W = [s * 13, NB[1] + 3, NB[2] - 10];
    const pole = work ? [-s * 0.75, -0.15, 0.65] : [s * 0.9, -0.2, 0.4];
    const r = ik(S, W, 30, 26, pole);
    const up = [-s, 0, 0];
    T(UARM, S, r.E, up);
    T(FARM, r.E, r.W, up);
    T(ELB, add(r.E, [0, -4.2, 0]), add(r.E, [0, 4.2, 0]), [0, 0, 1], "tend");
    T(WRI, add(r.W, mul([0, 1, 0], -3)), add(r.W, mul([0, 1, 0], 3)), up, "tend");
    T(HAND, add(r.W, [0, -3.9, 0]), add(r.W, [0, 3.9, 0]), up, "tend");
    o.hands[i] = r.E;
  }
  for (let i = 0; i < 2; i++) {
    const s = sg[i];
    const work = s === -armSign;
    const ext = work ? u : 0;
    const H = add(P, [s * 9.5, -3, 0]);
    const Ak = lv([s * 11, 44, 46], [s * 11, 13, 84], ext);
    const r2 = ik(H, Ak, 44, 42, [0, 0.7, -0.7]);
    T(HIPJ, add(H, [0, -8.8, 0]), add(H, [0, 8.8, 0]), [0, 0, 1]);
    T(THIGH, H, r2.E, r2.pole);
    T(SHIN, r2.E, r2.W, r2.pole);
    T(KNEE, add(r2.E, [0, -5.6, 0]), add(r2.E, [0, 5.6, 0]), [0, 0, 1], "tend");
    T(ANK, add(Ak, [0, -3.4, 0]), add(Ak, [0, 3.4, 0]), [0, 0, 1], "tend");
    T(FOOT, add(Ak, [0, -4, -2]), add(Ak, [0, 8, 3]), [1, 0, 0], "tend");
  }
  return o;
}

function bikePose(u) {
  return bikePoseFor(u, side);
}

const PATH = (function () {
  const e0 = [];
  const e1 = [];
  for (let i = 0; i <= 16; i++) {
    const p0 = bikePoseFor(i / 16, 0);
    const p1 = bikePoseFor(i / 16, 1);
    e0.push(p0.hands[0]);
    e1.push(p1.hands[1]);
  }
  return [e0, e1];
})();

export const BICYCLE_CRUNCH_ANATOMY = {
  label: "3D bicycle crunch demonstration",
  cycle: 2 * REP,
  phase: bikePhase,
  pose: bikePose,
  path: PATH,
  role: { abs: 0, obliq: 1, quad: 1, delt: 1 },
  group: {
    abs: ["abs"],
    obliq: ["abs", "serr"],
    quad: ["quad"],
    delt: ["adelt"]
  },
  phases: ["Set", "Crunch", "Hold", "Lower"],
  cues: [
    "Lie on your back with your knees bent, feet on the floor and your hands behind your head. Do not pull on your neck.",
    "Slowly lift your shoulder blades off the floor, curling your ribs toward your hips while bringing one elbow toward the opposite knee.",
    "Keep both legs slow and controlled like pedaling a bike. Do not rush the movement or let your lower back arch.",
    "Lower back down with control, then switch sides and repeat the other elbow-to-knee."
  ],
  muscles: [
    ["abs", "Abs", 0],
    ["obliq", "Obliques", 1],
    ["quad", "Quads", 1],
    ["delt", "Shoulders", 1]
  ],
  yaw: 38,
  pitch: 14,
  views: { three: 38 },
  view: { tg: [0, 25, 5], span: 230 }
};
