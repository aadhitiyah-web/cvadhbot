// OKSIGEN acting: pose + mood per character as a function of t. Hand targets on the body (mouth, ears, chest) are derived
// from each rig's own proportions; hand targets in the world (wok, handlebar) are solved in oxVideo with reachArm.
import { gaitPose, idlePose, clamp, sm, lerp } from "./rig/motion.js";
import { B } from "./oxAnim.js";
const ease = sm, blink = (t, off) => ((t + off) % 3.3) < 0.11;
const bump = (t, a, b, r = 0.18) => clamp(Math.min((t - a) / r, (b - t) / r)); // 0..1 plateau between a and b
// arm with a natural elbow: total length 0.68 W, elbow bends down/outward
export function armTo(side, h, front = true, hr = 1.5) {
  const s = side === "R" ? 1 : -1, L = Math.hypot(h[0], h[1]) || 1e-6, seg = 0.34;
  let e; if (L >= 2 * seg) e = [h[0] / 2, h[1] / 2];
  else { const d = Math.sqrt(seg * seg - (L / 2) * (L / 2)), p1 = [-h[1] / L, h[0] / L], p2 = [h[1] / L, -h[0] / L]; const sc = (p) => p[1] + p[0] * s * 0.6; const p = sc(p1) > sc(p2) ? p1 : p2; e = [h[0] / 2 + p[0] * d, h[1] / 2 + p[1] * d]; }
  return { e, h, front, hr };
}
// body landmarks relative to each shoulder (W units, y down)
export function marks(P) {
  const W = P.headW, H = P.headH, ov = (P.overlap ?? 0.15) * H, sx = 0.46 * P.torsoProfile[1];
  const rel = (yAbs) => (yAbs - 0.2 * P.torsoH) / W; // yAbs measured from torsoTop
  const hy = ov - H / 2;
  return { sx, mouth: rel(hy + 0.22 * H), ear: rel(hy + 0.02 * H), earX: 0.5, chest: rel(0.35 * P.torsoH), top: rel(hy - 0.5 * H) };
}
const mix2 = (a, b, k) => ({ e: [lerp(a.e[0], b.e[0], k), lerp(a.e[1], b.e[1], k)], h: [lerp(a.h[0], b.h[0], k), lerp(a.h[1], b.h[1], k)], front: k > 0.5 ? b.front : a.front, hr: a.hr });
const rest = (side) => armTo(side, [side === "R" ? 0.1 : -0.1, 0.66], false);

// ---------------------------------------------------------------- DIKA
export function actDika(P, t, k, view) {
  const M = marks(P); let pose, mood = "smile", look = 0;
  if (k.mode === "walk") { pose = gaitPose(P, { S0: 0.34, c: 0.6, lift: 0.14, bobA: 0.03, lean: 0.04, armAmp: 0.5, bend: 0.35, v0: 3.2, sway: 0.02 }, k.gu ?? 0, k.vW ?? 0, view.fd, view.sideK, 1); return { pose, mood: "smile", look: view.fd * 0.6, blink: blink(t, 0.3) }; }
  pose = idlePose(P, t, 1); let L = rest("L"), R = rest("R");
  const mouthR = armTo("R", [-M.sx + 0.04, M.mouth + 0.02]), mouthL = armTo("L", [M.sx - 0.02, M.mouth - 0.05]);
  const earR = armTo("R", [M.earX - M.sx + 0.06, M.ear]), earL = armTo("L", [-(M.earX - M.sx + 0.06), M.ear]);
  const chestR = armTo("R", [-M.sx + 0.12, M.chest]);
  if (t < B.kamu) { mood = t > B.hilang + 0.2 ? "worry" : "smile"; look = t > 1.3 ? Math.sin(t * 2.4) * 0.8 : 0; }
  else if (t < B.salah) { // "langsung pingsan?" — he starts to faint, comically
    const u = clamp((t - B.kamu) / (B.salah - B.kamu)); pose.lean = 0.26 * ease(u) + 0.03 * Math.sin(t * 9) * u; pose.tilt = 0.22 * ease(u); mood = u > 0.3 ? "worry" : "deadpan"; look = -0.4;
    L = mix2(L, armTo("L", [-0.32, 0.45]), u); R = mix2(R, armTo("R", [0.3, 0.5]), u);
  } else if (t < B.darah) { // "Salah." snap back upright with a little overshoot
    const d = t - B.salah; pose.lean = 0.26 * Math.exp(-d * 9) * Math.cos(d * 22); pose.tilt = 0.2 * Math.exp(-d * 8); const sq = Math.exp(-d * 7) * Math.sin(d * 18) * 0.05; pose.sy = 1 + sq; pose.sx = 1 / Math.sqrt(pose.sy); mood = "smirk"; look = 0;
    R = armTo("R", [0.42, -0.2 + 0.05 * Math.sin(d * 14)]); // finger wag height
  } else if (t < B.bahaya) { mood = "smile"; R = mix2(rest("R"), chestR, ease((t - B.darah) / 0.35)); look = 0.1; } // "darahmu masih menyimpan": hand on chest
  else if (t < B.udara) { // about to inhale
    const u = ease((t - B.menarik + 0.2) / 0.6); pose.sy = 1 + 0.06 * u; pose.sx = 1 / Math.sqrt(pose.sy); mood = u > 0.1 ? "gasp" : "smile"; pose.tilt = -0.06 * u;
    L = mix2(L, armTo("L", [-0.3, 0.3]), u); R = mix2(chestR, armTo("R", [0.3, 0.3]), u);
  } else if (t < B.jadi) { // oxygen pulled OUT of his blood: alarm
    const u = ease((t - B.udara) / 0.3); pose.sy = lerp(1.06, 1.0, u); pose.sx = 1 / Math.sqrt(pose.sy); mood = t < 11.2 ? "gasp" : "shock"; look = 0;
    const sh = 0.03 * Math.sin(t * 30) * clamp((t - 11.6) / 0.4); L = armTo("L", [-0.4 + sh, 0.0]); R = armTo("R", [0.4 - sh, 0.0]); pose.tilt = 0.05 * Math.sin(t * 6);
  } else if (t < B.oksigen) { // "Jadi, tahan napas" -> holding his breath until oxygen is back
    const u = ease((t - B.jadi) / 0.4); L = mix2(armTo("L", [-0.4, 0]), mouthL, u); R = mix2(armTo("R", [0.4, 0]), mouthR, u); mood = t < B.tahan ? "worry" : "puff"; look = 0;
    if (t > B.tahan) { pose.sy = 1.02; pose.sx = 0.99; }
    if (t > B.telinga && t < B.lalu - 0.3) { // ears pop
      const v = bump(t, B.telinga + 0.3, B.lalu - 0.4, 0.25); L = mix2(mouthL, earL, v); R = mix2(mouthR, earR, v);
      const d = t - B.pop; if (d > 0 && d < 0.5) { const s = Math.exp(-d * 8) * Math.sin(d * 30) * 0.06; pose.sy = 1 + s; pose.sx = 1 - s * 0.6; pose.tilt = 0.1 * Math.exp(-d * 6); }
    }
    if (t > B.detik - 0.2) { pose.sy = 1.02 + 0.03 * Math.sin(t * 25) * clamp((t - B.detik) / 0.6); } // straining at the end
  } else if (t < B.kalau) { // oxygen back: big exhale, relief
    const d = t - B.oksigen, u = ease(d / 0.35); mood = d < 1.3 ? "laugh" : "happy"; if (d > 2.2) mood = "smile";
    pose.sy = lerp(1.05, 1.0, u) - 0.04 * Math.exp(-d * 3) * Math.sin(d * 9); pose.sx = 1 / Math.sqrt(pose.sy); pose.tilt = -0.1 * Math.exp(-d * 2);
    L = mix2(mouthL, armTo("L", [-0.45, 0.25]), u); R = mix2(mouthR, armTo("R", [0.45, 0.25]), u); if (d > 1.2) { const v = ease((d - 1.2) / 0.4); L = mix2(L, rest("L"), v); R = mix2(R, rest("R"), v); } look = d > 1.6 ? 0.7 : 0;
  } else { // to the viewer: shrug, then wave "tulis di komentar"
    mood = "smirk"; look = 0;
    if (t < B.tulis - 0.1) { const u = ease((t - B.kalau) / 0.35); L = mix2(rest("L"), armTo("L", [-0.5, -0.12]), u); R = mix2(rest("R"), armTo("R", [0.5, -0.12]), u); pose.tilt = 0.1 * u; mood = t > B.kamu2 ? "smile" : "smirk"; pose.dy = 0; }
    else { const u = ease((t - B.tulis + 0.1) / 0.3); L = rest("L"); R = mix2(armTo("R", [0.5, -0.12]), armTo("R", [0.38 + 0.08 * Math.sin((t - B.tulis) * 12), -0.62]), u); mood = "happy"; pose.tilt = -0.05; }
  }
  pose.arms = { L, R }; return { pose, mood, look, blink: mood === "puff" ? false : blink(t, 0.3) };
}
// ---------------------------------------------------------------- BU SRI (stirs the wok; flame dies; relights)
export function actSri(P, t) {
  const pose = idlePose(P, t, 1); let mood = "smile", look = 0.5; const out = { reach: { hand: "R", target: "wok" }, stir: true };
  pose.arms = { L: armTo("L", [-0.08, 0.5]), R: armTo("R", [0.2, 0.4]) };
  if (t > B.hilang + 0.3) mood = "worry";
  if (t > 15.6 && t < 17.2) { mood = "gasp"; look = 0.3; out.stir = false; pose.tilt = -0.1; } // snacks puff up in front of her
  if (t > B.padam && t < B.oksigen) { mood = t < B.padam + 1.6 ? "shock" : "worry"; out.stir = false; look = 0.6; pose.lean = 0.06; }
  if (t >= B.oksigen) { mood = t < 32.4 ? "happy" : "smile"; out.stir = t > 33.6; }
  if (t > 32.5 && t < 33.6) { out.reach = { hand: "R", target: "stove" }; out.lighter = true; mood = t > 33.25 ? "happy" : "deadpan"; }
  return { pose, mood, look, blink: blink(t, 1.1), ...out };
}
// ---------------------------------------------------------------- NAYA (birthday girl)
export function actNaya(P, t) {
  const pose = idlePose(P, t, 1); let mood = "happy", look = 0; const M = marks(P);
  const clap = (k) => { const a = 0.5 + 0.5 * Math.sin(t * 9); return { L: armTo("L", [M.sx - 0.06 * a * k - 0.02, 0.32]), R: armTo("R", [-M.sx + 0.06 * a * k + 0.02, 0.32]) }; };
  let arms = clap(t < B.hilang ? 1 : 0); mood = t < B.hilang + 0.4 ? "happy" : "smile";
  if (t > B.lalu && t < B.padam) { const u = ease((t - B.lalu) / 0.6); pose.lean = 0.12 * u; mood = t > B.lalu + 0.5 ? "puff" : "smile"; arms = { L: armTo("L", [-0.2, 0.45]), R: armTo("R", [0.2, 0.45]) }; } // about to blow the candles
  else if (t >= B.padam && t < B.oksigen) { const d = t - B.padam; pose.lean = 0.12 * Math.exp(-d * 6); mood = d < 1.4 ? "shock" : "worry"; look = d > 1.4 ? 0.6 * Math.sin(t * 1.5) : 0; arms = { L: armTo("L", [-0.4, 0.05]), R: armTo("R", [0.4, 0.05]) }; const s = Math.exp(-d * 6) * 0.06; pose.sy = 1 + s; pose.sx = 1 - s * 0.5; }
  else if (t >= B.oksigen) { mood = "happy"; arms = clap(t > 31.4 ? 1 : 0); }
  pose.arms = arms; return { pose, mood, look, blink: mood === "puff" ? false : blink(t, 2.0) };
}
// ---------------------------------------------------------------- PAK JONO (ojek rider)
export function actJono(P, t, k, rideFeet) {
  const pose = idlePose(P, t, 1); let mood = "smile", look = 0; const out = {};
  if (k.mode === "ride") {
    out.reach = { L: "barL", R: "barR" }; pose.feet = rideFeet; pose.bob = 0.004 * Math.sin(t * 17); pose.dx = 0; pose.lean = 0;
    mood = t < B.mogok ? "smile" : t < B.mogok + 0.5 ? "gasp" : "worry"; look = t > B.mogok + 0.6 ? 0.5 * Math.sin(t * 2) : 0;
  } else {
    pose.arms = { L: armTo("L", [-0.1, 0.62], false), R: armTo("R", [0.12, 0.6], false) }; mood = t < B.oksigen ? "worry" : "smile"; look = -0.5;
    if (t > 31.7 && t < 34.2) { out.reach = { R: "barR" }; mood = t > B.menyalakan ? "happy" : "deadpan"; look = -0.4; }
  }
  return { pose, mood, look, blink: blink(t, 0.6), ...out };
}
