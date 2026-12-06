// HAWTHORNE choreography: every value is a function of video time t (seconds). Beat times come from hawvo/words.json.
import { sm, lerp, clamp } from "./rig/motion.js";
import { KNOB, WORK_Z, RUTH_X, OTTO_X, CTRL } from "./hawWorld.js";
export const FPS = 30, T_END = 58.9, NF = Math.round(T_END * FPS);
const EF = { lin: (u) => u, sm };
// beats (word starts)
export const B = { dim: 0.32, hawthorne: 3.25, kini: 5.32, para: 9.21, naik: 13.08, angkanya: 12.24, tahun: 14.04, mencari: 18.28, terang: 21.9, lampuT: 20.96, prodNaik: 22.64, lampuR: 23.75, redup: 24.52, tetap: 25.2, kelompok: 27.19, rajin: 30.51, jam: 31.35, ditambah: 32.08, dihapus: 33.15, tinggi: 34.63, hanya: 35.32, setiap: 37.66, klip: 39.74, mencatat: 41.79, paraP: 43.77, mereka: 46.43, diperhatikan: 48.35, puluhan: 49.89, nama: 52.42, efek: 52.74, dan: 54.07, posisi: 56.31, tegak: 58.03 };
function run(segs, t) {
  if (t < segs[0].t0) return { ...segs[0], x: segs[0].p0[0], y: segs[0].p0[1], z: segs[0].p0[2], u: 0, tt: 0 };
  let s = segs[segs.length - 1]; for (const g of segs) if (t < g.t1) { s = g; break; }
  const u = clamp((t - s.t0) / (s.t1 - s.t0)), e = (EF[s.ease || "lin"])(u); const p1 = s.p1 ?? s.p0;
  return { x: lerp(s.p0[0], p1[0], e), y: lerp(s.p0[1], p1[1], e), z: lerp(s.p0[2], p1[2], e), mode: s.mode, u, tt: t - s.t0, seg: s };
}
// researcher Dr. Voss
export const P_PANEL = [5.6, 0, -2.4], P_CHART = [5.0, 0, -3.72], P_OBS = [2.4, 0, -3.25];
const VOSS = [
  { t0: 0, t1: 2.0, mode: "knob", p0: P_PANEL },
  { t0: 2.0, t1: 3.6, mode: "walk", p0: P_PANEL, p1: P_CHART, ease: "sm" },
  { t0: 3.6, t1: 9.2, mode: "watch", p0: P_CHART },
  { t0: 9.2, t1: 12.25, mode: "expect", p0: P_CHART },
  { t0: 12.25, t1: 13.75, mode: "shock", p0: P_CHART },
  { t0: 13.75, t1: 15.2, mode: "walk", p0: P_CHART, p1: P_PANEL, ease: "sm" },
  { t0: 15.2, t1: 31.0, mode: "knob", p0: P_PANEL },
  { t0: 31.0, t1: 34.3, mode: "walk", p0: P_PANEL, p1: P_OBS, ease: "sm" },
  { t0: 34.3, t1: 54.0, mode: "observe", p0: P_OBS },
  { t0: 54.0, t1: 55.5, mode: "turnLook", p0: P_OBS },
  { t0: 55.5, t1: 56.2, mode: "raise", p0: P_OBS },
  { t0: 56.2, t1: 60, mode: "show", p0: P_OBS },
];
export const vossK = (t) => run(VOSS, t);
export const ruthK = (t) => ({ x: RUTH_X, y: 0, z: WORK_Z, mode: "work" });
export const ottoK = (t) => ({ x: OTTO_X, y: 0, z: WORK_Z, mode: "work" });
export const maeK = (t) => ({ x: CTRL.maeX, y: 0, z: CTRL.wz, mode: "work" });
export const lenK = (t) => ({ x: CTRL.lenX, y: 0, z: CTRL.wz, mode: "work" });
// lamp level (rheostat). Dimmed to moonlight at the hook, brighter at "lebih terang", dimmer at "lebih redup", then neutral.
const KEYL = [[0, 0.85], [0.32, 0.85], [1.35, 0.16], [20.96, 0.16], [21.7, 1.3], [23.75, 1.3], [24.6, 0.3], [27.0, 0.3], [28.0, 0.62]];
export function lampK(t) { for (let i = 1; i < KEYL.length; i++) { const [t0, a] = KEYL[i - 1], [t1, b] = KEYL[i]; if (t < t1) return lerp(a, b, sm((t - t0) / (t1 - t0))); } return KEYL[KEYL.length - 1][1]; }
export const knobAngle = (t) => -2.3 + 4.6 * clamp(lampK(t) / 1.4); // dial: 0..30 foot-candles across 4.6 rad
// work rate of the test group (cycles per second); grows on the beats; jump when they realise they are watched
const KEYW = [[0, 0.42], [12.4, 0.42], [13.4, 0.5], [22.6, 0.5], [23.2, 0.56], [25.2, 0.56], [25.8, 0.6], [34.0, 0.6], [34.6, 0.66], [48.3, 0.66], [48.9, 0.8]];
export function workRate(t) { for (let i = 1; i < KEYW.length; i++) { const [t0, a] = KEYW[i - 1], [t1, b] = KEYW[i]; if (t < t1) return lerp(a, b, sm((t - t0) / (t1 - t0))); } return KEYW[KEYW.length - 1][1]; }
export const ctrlRate = (t) => lerp(0.38, 0.62, sm((t - 29.8) / 0.9));
// integrated phase tables (cycles) for workers; offsets so they are not in sync
export function phaseTable(rateFn, off) { const o = new Float64Array(NF + 2); let p = off; for (let f = 0; f <= NF + 1; f++) { o[f] = p; p += rateFn(f / FPS) / FPS; } return o; }
// relays finished = completed cycles (both workers) -> mechanical counter + chart
export const COUNT0 = 2386;
// chart points [week, value] appear on beats
export const CHART_PTS = [[0, 100, -1], [1.6, 103.5, 12.3], [3.2, 106.5, 22.7], [4.8, 109, 25.25], [6.4, 111, 34.0], [8.0, 113, 48.4]];
export const breakState = (t) => (t < 32.0 ? 0 : t < 33.1 ? 1 : 2);
export const flipK = (t) => { for (const tf of [32.0, 33.1]) { const d = t - tf; if (d > -0.18 && d < 0.18) return d; } return null; };
export const plaqueK = (t) => sm((t - 51.0) / 1.1); // spotlight fades on the plaque
export const checkK = (t) => clamp((t - 58.0) / 0.45);
export const writeK = (t) => (t < 38 ? 0.25 : t < 43.2 ? lerp(0.25, 0.75, (t - 38) / 5.2) : t < 48.6 ? lerp(0.75, 1.0, (t - 43.2) / 5.4) : 1);
