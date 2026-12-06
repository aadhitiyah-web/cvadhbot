// OKSIGEN choreography: every value is a pure function of video time t (seconds) so frames render in any order.
// Beat times are word starts from oxvo/words.json.
import { sm, lerp, clamp } from "./rig/motion.js";
import { DIKA, BIKE_STOP, CAR_STOP } from "./oxWorld.js";
export const FPS = 30, T_END = 37.27, NF = Math.round(T_END * FPS);
export const B = { hilang: 0.57, cuma: 1.36, kamu: 2.59, pingsan: 3.81, salah: 4.44, darah: 5.26, bahaya: 8.16, menarik: 9.47, udara: 10.35, menyedot: 11.76, keluar: 12.61, jadi: 13.83, tahan: 14.37,
  tekanan: 15.23, turun: 16.19, telinga: 17.13, pop: 18.09, seperti: 18.45, pesawat: 19.0, lalu: 20.34, api: 21.01, padam: 21.85, kompor: 22.92, lilin: 23.26, kebakaran: 23.83, hutan: 24.93,
  mobil: 25.59, motor: 26.07, mogok: 26.39, mesin: 27.74, mati: 28.43, detik: 29.69, oksigen: 30.62, kembali: 31.0, dan: 31.61, menyalakan: 32.62, ulang: 33.2, kalau: 34.16, kamu2: 35.17, ngapain: 35.66, tulis: 36.13, komentar: 36.54 };
// oxygen in the air: 1 normal, 0 gone
export const o2K = (t) => (t < B.hilang ? 1 - sm((t - B.hilang + 0.25) / 0.25) : t < B.oksigen ? 0 : sm((t - B.oksigen) / 0.35));
// blood oxygen saturation shown on the gauge (%): falls while he breathes oxygen-free air, holds while he holds his breath
export const bloodK = (t) => t < 11.0 ? 98 : t < 13.7 ? lerp(98, 91, sm((t - 11.0) / 2.7)) : t < B.oksigen + 0.3 ? 91 : lerp(91, 98, sm((t - B.oksigen - 0.3) / 1.6));
export const pressK = (t) => t < 15.6 ? 1.0 : t < B.oksigen ? lerp(1.0, 0.79, sm((t - 15.6) / 0.8)) : lerp(0.79, 1.0, sm((t - B.oksigen) / 0.5));
export const snackK = (t) => t < 15.6 ? 0 : t < B.oksigen + 0.1 ? sm((t - 15.6) / 0.7) : 1 - sm((t - B.oksigen - 0.1) / 0.5);
export const fireOn = (t) => t < B.padam;
export const HILL_OUT = 24.4; // the forest fire is shown going out when the camera reaches it ("kebakaran hutan")
export const hillOn = (t) => t < HILL_OUT;
export const stoveK = (t) => (t < B.padam ? 1 : t < 33.25 ? 0 : sm((t - 33.25) / 0.25)); // relit by Bu Sri
// Dika: walks in from the right, then stands at DIKA
export function dikaK(t) {
  const x0 = DIKA.x + 0.75, u = clamp(t / 1.1); const x = t < 1.1 ? lerp(x0, DIKA.x, u) : DIKA.x; // constant walking speed, eases only in the last 0.2 s
  const xe = t < 0.9 ? x : t < 1.1 ? lerp(lerp(x0, DIKA.x, 0.9 / 1.1), DIKA.x, sm((t - 0.9) / 0.2)) : DIKA.x;
  return { x: xe, y: DIKA.y, z: DIKA.z, mode: t < 1.1 ? "walk" : "stand" };
}
// scooter: drives toward -x in the near lane, engine dies at "mogok", coasts to BIKE_STOP; restarted at "menyalakan"
const BV = 6.0, BT = 1.0, BD = BV * BT / 2, CV = 7.0, CT = 1.3, CD = CV * CT / 2, TS = B.mogok;
export function bikeK(t) {
  let x, v; if (t < TS) { x = BIKE_STOP.x + BD + BV * (TS - t); v = BV; } else { const u = clamp((t - TS) / BT); x = BIKE_STOP.x + BD * (1 - u) * (1 - u); v = BV * (1 - u); }
  return { x, y: 0, z: BIKE_STOP.z, v, on: t < TS || t >= B.menyalakan, dist: -x };
}
export function carK(t) {
  const ts = TS + 0.08; let x, v; if (t < ts) { x = CAR_STOP.x + CD + CV * (ts - t); v = CV; } else { const u = clamp((t - ts) / CT); x = CAR_STOP.x + CD * (1 - u) * (1 - u); v = CV * (1 - u); }
  return { x, y: 0, z: CAR_STOP.z, v, on: t < ts || t >= 33.0, dist: -x };
}
// airliner: climbing slowly over the street; engines die at "mati", nose drops into a glide
export const PLANE_DIE = B.mati;
export function planeK(t) {
  const x = -40 + 5.5 * (t - 15), z = -30; let y = 74 + 0.4 * (t - 15), pitch = 0.12;
  if (t > PLANE_DIE) { const d = t - PLANE_DIE; y -= 0.6 * d * d; pitch = lerp(0.12, -0.08, sm(d / 1.2)); }
  return { x, y, z, pitch, on: t < PLANE_DIE };
}
// Jono: rides the scooter, then (off camera, while the camera looks at the sky) stands beside it
export const JONO_OFF = 28.0;
export function jonoK(t) { if (t < JONO_OFF) { const b = bikeK(t); return { x: b.x, y: 0, z: b.z, mode: "ride" }; } return { x: BIKE_STOP.x - 0.15, y: 0, z: BIKE_STOP.z + 0.62, mode: "stand" }; }
