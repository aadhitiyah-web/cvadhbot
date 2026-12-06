// HAWTHORNE acting: pose + mood + props per mode. Workers assemble relays in a phase-driven cycle; Dr. Voss reaches the
// rheostat knob (reach IK, then placeByHand snaps the grip), carries a clipboard, writes, and finally looks at the viewer.
import { gaitPose, idlePose, restFeet, GAITS, clamp, sm, lerp } from "./rig/motion.js";
import { B, writeK } from "./hawAnim.js";
const ease = sm, arm = (e, h, front = true, hr = 1.5) => ({ e, h, front, hr });
const blink = (t, off) => ((t + off) % 3.1) < 0.11;
const K = 0.0023;
export const shoulderUnits = (P) => (0.06 * P.headW + P.leg + P.torsoH - 0.2 * P.torsoH) / P.headW; // shoulder height above ground, in W
// hand target at world height y (m) relative to shoulder, in W units (y down)
export const handY = (P, y) => shoulderUnits(P) - (y - 0.035) / (K * P.headW);

function workArms(P, u, rate, benchY, jit) {
  const hy = handY(P, benchY + 0.05); // hands just above the bench top
  let L = [-0.1, hy], R = [0.1, hy];
  if (u < 0.32) { const a = Math.sin(Math.PI * u / 0.32); R = [lerp(0.1, 0.42, a), hy + 0.04 * a]; }
  else if (u < 0.74) { const w = Math.sin((u - 0.32) * 60) * 0.025; L = [-0.07 + w, hy - 0.02]; R = [0.07 - w, hy - 0.03 + Math.abs(w)]; }
  else { const a = Math.sin(Math.PI * (u - 0.74) / 0.26); L = [lerp(-0.08, -0.42, a), hy + 0.03 * a]; }
  const el = (h, s) => [s * 0.3 + h[0] * 0.35, Math.min(0.32, h[1] * 0.5 + 0.18)];
  return { L: arm(el(L, -1), L, true, 1.4), R: arm(el(R, 1), R, true, 1.4) };
}
// Ruth / Otto / extras
export function actWorker(P, t, k, view, ph, rate, o2 = {}) {
  const u = ((ph % 1) + 1) % 1; const pose = idlePose(P, t + (o2.off ?? 0), 1);
  pose.arms = workArms(P, u, rate, o2.benchY, 0); pose.lean = 0; pose.dx = 0.01 * Math.sin(ph * Math.PI * 2);
  pose.tilt = 0.06 + 0.02 * Math.sin(ph * Math.PI * 2); pose.bob = -0.006 * Math.abs(Math.sin(ph * Math.PI * 2));
  let mood = o2.mood ?? "smile", look = 0.15 * Math.sin(t * 0.7 + (o2.off ?? 0));
  const props = { part: u > 0.18 && u < 0.74 ? "R" : u >= 0.74 && u < 0.92 ? "L" : null };
  if (o2.test) {
    if (t > 0.35 && t < 1.9) { const a = Math.sin(Math.PI * clamp((t - 0.35) / 1.5)); pose.tilt = lerp(pose.tilt, -0.14, a); look = lerp(look, o2.side * 0.3, a); mood = "worry"; }
    if (t > 12.6 && t < 13.6) mood = "happy";
    if (t >= B.mereka - 0.1 && t < B.diperhatikan + 0.1) { const a = ease((t - B.mereka + 0.1) / 0.35); look = lerp(look, 0.95, a); pose.tilt = lerp(pose.tilt, -0.02, a); mood = "worry"; if (t > 47.3) mood = "smirk"; }
    if (t >= B.diperhatikan) { const a = ease((t - B.diperhatikan) / 0.4); pose.sy = lerp(pose.sy, 1.045, a); pose.sx = 1 / Math.sqrt(pose.sy); pose.tilt = lerp(pose.tilt, -0.03, a); mood = t < 49.2 ? "smile" : "smile"; look = lerp(look, 0.5, a * (t < 49.6 ? 1 : 0.4)); }
  } else if (t > 29.9 && t < 31.0) mood = "happy";
  return { pose, mood, look, blink: blink(t, o2.off ?? 0), props, faceShift: 0 };
}
// Dr. Voss
export function actVoss(P, t, k, view) {
  const { fd, sideK } = view; let pose, mood = "deadpan", look = 0, sweat = 0; const out = { props: { clip: { hand: "L", mode: "side" } } };
  const clipChest = arm([-0.3, 0.32], [0.02, 0.42], true, 1.4), pencil = (w) => arm([0.32, 0.3], [0.04 + 0.04 * Math.sin(w * 31) * (w > 0 ? 1 : 0), 0.36 + 0.02 * Math.sin(w * 17)], true, 1.4);
  if (k.mode === "walk") {
    pose = gaitPose(P, GAITS.walk, k.gu ?? 0, k.vW ?? 0, fd, sideK, 1.0); pose.arms = { ...pose.arms, L: arm([-0.28, 0.36], [-0.12, 0.62], false, 1.4) }; out.props.clip.mode = "side"; mood = "deadpan"; look = fd * 0.5;
  } else if (k.mode === "knob") {
    pose = idlePose(P, t, 1); pose.lean = 0; pose.dx = 0; pose.arms = { L: arm([-0.26, 0.4], [-0.12, 0.66], false, 1.4), R: arm([0.3, 0.2], [0.4, 0.15], true, 1.4) }; out.reach = { hand: "R", target: "knob" };
    out.props.clip.mode = "side"; mood = "deadpan"; look = 0.7;
    if ((t > 0.3 && t < 1.4) || (t > 20.9 && t < 21.8) || (t > 23.7 && t < 24.7)) { mood = "strain"; }
    if (t > 21.8 && t < 23.6) mood = "smile";
    if (t > 27.2 && t < 31) { mood = "worry"; look = -0.8; }
  } else if (k.mode === "watch") { pose = idlePose(P, t, 1); pose.arms = { L: clipChest, R: pencil(0) }; out.props.clip.mode = "chest"; mood = "deadpan"; look = -0.7; }
  else if (k.mode === "expect") { pose = idlePose(P, t, 1); pose.arms = { L: arm([-0.3, 0.3], [0.1, 0.4], true, 1.4), R: arm([0.3, 0.32], [-0.08, 0.36], true, 1.4) }; out.props.clip.mode = "tuck"; mood = "smirk"; look = 0.6; pose.tilt = 0.05; }
  else if (k.mode === "shock") { pose = idlePose(P, t, 1); const a = ease(k.tt / 0.18); pose.sy = 1 + 0.07 * a * Math.exp(-k.tt * 2); pose.sx = 1 / Math.sqrt(pose.sy); pose.arms = { L: arm([-0.36, lerp(0.3, 0.12, a)], [lerp(0.1, -0.5, a), lerp(0.4, 0.02, a)], true, 1.4), R: arm([0.36, lerp(0.32, 0.1, a)], [lerp(-0.08, 0.55, a), lerp(0.36, -0.05, a)], true, 1.4) }; out.props.clip.mode = "side"; mood = "shock"; look = 0.6; out.dy = 0.06 * Math.max(0, Math.sin(Math.PI * clamp(k.tt / 0.3))); }
  else if (k.mode === "observe") {
    pose = idlePose(P, t, 1); const writing = writeK(t + 0.05) > writeK(t) + 1e-5; pose.arms = { L: clipChest, R: pencil(writing ? t : 0) }; out.props.clip.mode = "chest";
    const glance = Math.sin(t * 1.9) > 0.55; mood = "deadpan"; look = glance ? -0.85 : 0.0; pose.tilt = glance ? -0.02 : 0.07;
    if (t > B.mereka && t < B.diperhatikan + 0.6) { mood = "smirk"; look = -0.9; pose.tilt = 0.0; }
  } else if (k.mode === "turnLook") { pose = idlePose(P, t, 1); pose.arms = { L: clipChest, R: arm([0.32, 0.32], [0.14, 0.5], true, 1.4) }; out.props.clip.mode = "chest"; mood = k.tt < 0.5 ? "deadpan" : "smirk"; look = 0; pose.tilt = -0.03; }
  else if (k.mode === "raise" || k.mode === "show") {
    pose = idlePose(P, t, 1); const a = k.mode === "raise" ? ease(k.u) : 1; pose.arms = { L: arm([-0.3, lerp(0.32, 0.12, a)], [lerp(0.02, 0.06, a), lerp(0.42, 0.05, a)], true, 1.4), R: arm([0.32, lerp(0.32, 0.14, a)], [lerp(0.14, 0.16, a), lerp(0.5, 0.06, a)], true, 1.4) };
    out.props.clip.mode = "show"; out.props.clip.k = a; mood = "smirk"; look = 0;
    if (t > 58.0) { const c = clamp((t - 58.0) / 0.45); pose.arms.R = arm([0.32, 0.12], [0.12 + 0.1 * c, 0.02 - 0.05 * Math.sin(c * Math.PI)], true, 1.4); mood = c > 0.6 ? "happy" : "smirk"; }
  } else pose = idlePose(P, t, 1);
  pose.fd = pose.fd ?? fd; return { pose, mood, look, sweat, blink: blink(t, 0.7), faceShift: 0, ...out };
}
