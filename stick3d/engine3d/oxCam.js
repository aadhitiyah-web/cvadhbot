// OKSIGEN camera: ONE continuous Catmull-Rom take. Tokens: D = Dika, P = airliner (both resolved at time t).
import { dikaK, planeK } from "./oxAnim.js";
import { HILL } from "./oxWorld.js";
const D = (o = [0, 0, 0]) => ({ a: "D", o }), P = (o = [0, 0, 0]) => ({ a: "P", o });
function res(spec, t) { if (Array.isArray(spec)) return spec; const k = spec.a === "D" ? dikaK(t) : planeK(t); return [k.x + spec.o[0], k.y + spec.o[1], k.z + spec.o[2]]; }
const HL = [HILL.x, 16, HILL.z];
// [t, pos, look, fov, roll]
const K = [
  [0.0, [0.75, 2.0, 5.5], [-0.45, 1.0, -1.2], 50, 0],             // street wide: Dika walks in, warung + birthday table left
  [1.2, [0.65, 1.75, 4.0], [-0.2, 1.0, -1.1], 46, 0],
  [2.5, [0.5, 1.55, 3.3], [0.2, 0.95, -1.0], 44, 0],             // "langsung pingsan?" full body
  [4.4, [0.42, 1.5, 2.9], [0.2, 0.98, -1.0], 44, 0],            // "Salah."
  [5.3, [0.3, 1.46, 2.05], [0.2, 1.18, -1.0], 40, 0],            // hand on chest + blood gauge
  [8.1, [0.28, 1.46, 1.7], [0.2, 1.24, -1.0], 38, 0],
  [10.3, [0.26, 1.46, 1.32], [0.2, 1.3, -1.0], 36, 0],           // close: O2 leaves his mouth
  [13.7, [0.25, 1.46, 1.2], [0.2, 1.31, -1.0], 36, 0],
  [15.0, [0.26, 1.46, 1.35], [0.2, 1.3, -1.0], 36, 0],           // "tahan napas"
  [15.55, [-2.85, 1.52, 0.85], [-3.5, 1.42, -1.8], 42, 0],      // snacks puff up, Bu Sri behind
  [16.9, [-2.95, 1.52, 0.65], [-3.52, 1.45, -1.8], 40, 0],
  [17.45, [0.85, 1.46, 1.2], [0.2, 1.32, -1.0], 38, 0],           // ears pop
  [18.3, [0.8, 1.46, 1.1], [0.2, 1.33, -1.0], 37, 0],
  [19.0, [0.4, 1.55, 1.3], P(), 46, 0],                           // the airliner climbing (high, north)
  [20.1, [0.3, 1.55, 1.45], P(), 44, 0],
  [20.95, [-1.25, 1.75, 2.4], [-3.0, 0.92, -1.45], 48, 0],        // warung: stove + candles burning
  [22.55, [-1.4, 1.72, 2.05], [-3.0, 0.9, -1.5], 46, 0],
  [22.95, [-3.3, 1.3, -0.25], [-3.76, 0.86, -1.9], 40, 0],        // "Kompor"
  [23.12, [-3.3, 1.3, -0.25], [-3.76, 0.86, -1.9], 40, 0],
  [23.42, [-1.95, 1.08, 0.35], [-2.1, 0.74, -1.0], 40, 0],         // "lilin"
  [23.68, [-1.95, 1.08, 0.35], [-2.1, 0.74, -1.0], 40, 0],
  [24.15, [-0.6, 1.9, 3.5], HL, 24, 0],                           // "kebakaran hutan" down the street
  [25.25, [-0.9, 1.85, 3.45], HL, 21, 0],
  [25.8, [-6.0, 1.15, 3.25], [6.0, 0.8, 3.4], 42, 0],             // scooter + car stall toward camera
  [27.45, [-5.6, 1.1, 3.15], [3.0, 0.72, 3.1], 42, 0],
  [28.1, [-5.0, 1.3, 3.0], P(), 46, 0],                           // airliner engines die
  [29.25, [-5.0, 1.3, 3.0], P(), 46, 0],
  [29.95, [0.05, 1.55, 3.1], [0.2, 1.12, -1.0], 44, 0],          // "Detik kelima" -> oxygen back, exhale
  [31.4, [0.1, 1.52, 2.75], [0.2, 1.14, -1.0], 42, 0],
  [31.95, [-0.1, 1.45, 6.3], [1.1, 0.75, 2.5], 44, 0],           // Jono restarts the scooter
  [32.85, [-0.05, 1.45, 6.15], [1.1, 0.75, 2.5], 43, 0],
  [33.15, [-2.95, 1.5, 1.65], [-3.62, 1.0, -1.9], 42, 0],       // Bu Sri relights the stove
  [33.95, [-3.0, 1.5, 1.55], [-3.62, 1.0, -1.9], 41, 0],
  [34.65, [0.26, 1.44, 2.65], [0.2, 1.14, -1.0], 44, 0],          // Dika to the viewer
  [37.27, [0.24, 1.42, 2.4], [0.2, 1.16, -1.0], 42, 0],
];
const KK = [K[0], ...K, K[K.length - 1]];
function cr(a, b, c, d, u) { return [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (-a[i] + c[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * u * u * u)); }
const cs = (a, b, c, d, u) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
// look targets are blended as unit directions from the camera so huge distance changes (hill, plane) don't swing the spline
function dirOf(pos, look) { const d = [look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]]; const L = Math.hypot(...d) || 1; return { d: d.map((v) => v / L), L }; }
export function camAt(t) {
  let i = 1; while (i < KK.length - 2 && t >= KK[i + 1][0]) i++; const k0 = KK[i - 1], k1 = KK[i], k2 = KK[i + 1], k3 = KK[Math.min(KK.length - 1, i + 2)];
  const u = k2[0] > k1[0] ? Math.max(0, Math.min(1, (t - k1[0]) / (k2[0] - k1[0]))) : 0;
  const ps = [k0, k1, k2, k3].map((k) => res(k[1], t)); const pos = cr(...ps, u);
  const ds = [k0, k1, k2, k3].map((k, j) => dirOf(ps[j], res(k[2], t)));
  const d = cr(...ds.map((x) => x.d), u); const n = Math.hypot(...d) || 1; const L = Math.min(8, cs(...ds.map((x) => Math.min(8, x.L)), u));
  const look = [pos[0] + d[0] / n * L, pos[1] + d[1] / n * L, pos[2] + d[2] / n * L];
  return { pos, look, fov: Math.max(14, cs(k0[3], k1[3], k2[3], k3[3], u)), roll: cs(k0[4], k1[4], k2[4], k3[4], u), focusD: cs(...ds.map((x) => x.L), u) };
}
