import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildHaw, KNOB, BENCH_Y, chartDraw, counterDraw, clipDraw } from "./hawWorld.js";
import { FPS, NF, vossK, ruthK, ottoK, maeK, lenK, lampK, knobAngle, workRate, ctrlRate, phaseTable, COUNT0, CHART_PTS, breakState, flipK, plaqueK, checkK, writeK } from "./hawAnim.js";
import { camAt } from "./hawCam.js";
import { actWorker, actVoss } from "./hawActing.js";
import { buildCharacter } from "./rig/char.js";
import { CAST } from "./rig/defs4.js";
import { GAITS, clamp, sm, lerp } from "./rig/motion.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const W = 720, H = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(60, W / H, 0.05, 600);
const HW = buildHaw(scene); scene.background = new THREE.Color("#060b18");

async function makeActor(P, px) {
  const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); const Bs = Math.max((-probe.top + 0.9 * Wd) * 1.22, 3.6 * Wd), yBot = 0.18 * Wd;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false })); mesh.position.y = (Bs / 2 - yBot) * K + 0.035;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x0a0604, transparent: true, opacity: 0.38, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image();
  return { P, g, shadow, Bs, hands: null, async draw(pose, o) {
    const r = buildCharacter({ ...P, mood: o.mood, sweat: o.sweat, look: o.look, faceShift: o.faceShift, blink: o.blink, noShadow: true, pose }, "a");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; this.hands = r.hands; return r.hands; } };
}
const { ruth: ruthP, otto: ottoP, voss: vossP, mae: maeP, len: lenP } = CAST;
const ruth = await makeActor(ruthP, 1024), otto = await makeActor(ottoP, 1024), voss = await makeActor(vossP, 1024), mae = await makeActor(maeP, 512), len = await makeActor(lenP, 512);

// ---------------- precompute: Voss gait phase, worker phases, counter
function pre(fn, wm) { const out = []; let u = 0; for (let f = 0; f <= NF; f++) { const t = f / FPS, k = fn(t); const a = fn(t - 0.03), b = fn(t + 0.03); const v = Math.hypot(b.x - a.x, b.z - a.z) / 0.06, vW = v / wm; const g = GAITS.walk; if (k.mode === "walk" && vW > 0.3) { const sp = vW / g.v0, S = g.S0 * Math.max(0.3, Math.min(1, sp)); u = (u + (vW * g.c) / (2 * S) / FPS) % 1; } out.push({ ...k, gu: u, vW, v }); } return out; }
const VV = pre(vossK, vossP.headW * K);
const phR = phaseTable(workRate, 0.1), phO = phaseTable(workRate, 0.55), phM = phaseTable(ctrlRate, 0.3), phL = phaseTable(ctrlRate, 0.8);
const countAt = (f) => COUNT0 + Math.floor(phR[f] - phR[0]) + Math.floor(phO[f] - phO[0]);
// captions
const words = await (await fetch("/hawvo/words.json")).json(); const script = (await (await fetch("/hawvo/script.txt")).text()).trim().split(/\s+/);
const groups = (() => { const g = []; let cur = []; const flush = () => { if (cur.length) { g.push({ text: cur.map((i) => script[i].replace(/[.,!?;:]$/, "")).join(" "), a: words[cur[0]].start, b: words[cur[cur.length - 1]].end }); cur = []; } }; words.forEach((_, i) => { cur.push(i); if (cur.length === 2 || /[.,!?;:]$/.test(script[i])) flush(); }); flush(); return g; })();
const capEl = document.getElementById("cap");

// ---------------- props held by hands
const clipCanvas = document.createElement("canvas"); clipCanvas.width = 512; clipCanvas.height = 700; const clipTex = new THREE.CanvasTexture(clipCanvas); clipTex.colorSpace = THREE.SRGBColorSpace; clipTex.anisotropy = 8;
const clip = new THREE.Group(); { const board = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.34, 0.012), new THREE.MeshStandardMaterial({ color: "#7a5230", roughness: 0.8 })); clip.add(board); const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), new THREE.MeshBasicMaterial({ map: clipTex, fog: false })); paper.position.set(0, -0.012, 0.0075); clip.add(paper); const cl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.02), new THREE.MeshStandardMaterial({ color: "#c9a54a", metalness: 0.6, roughness: 0.3 })); cl.position.set(0, 0.16, 0.012); clip.add(cl); clip.userData.paper = paper; scene.add(clip); }
const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 8), new THREE.MeshStandardMaterial({ color: "#e8b830" })); scene.add(pencil);
const partGeo = new THREE.BoxGeometry(0.055, 0.035, 0.035), partMat = new THREE.MeshStandardMaterial({ color: "#2a2a30", roughness: 0.5 }), coilMat = new THREE.MeshStandardMaterial({ color: "#c98a3a", metalness: 0.4, roughness: 0.4 });
const mkPart = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(partGeo, partMat)); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 10), coilMat); c.position.y = 0.03; g.add(c); scene.add(g); return g; };
const parts = [mkPart(), mkPart(), mkPart(), mkPart()];
let lastChart = "", lastCount = -1, lastClip = "", lastSign = -1;

// ---------------- post
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 4, aperture: 0.0002, maxblur: 0.012 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.05 }, vig: { value: 0.42 }, flash: { value: 0 }, sep: { value: 0.22 } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,flash,sep;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat);vec3 sepia=vec3(l*1.08+.03,l*.98+.01,l*.82);col=mix(col,sepia,sep*smoothstep(.15,.8,l));col+=(1.-l)*vec3(-.012,.008,.02);col=(col-.5)*1.06+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*1.8;col+=vec3(flash);gl_FragColor=vec4(col,1.);}" }); composer.addPass(grade);

function placeByHand(a, hand, target, camPos) { const yaw = Math.atan2(camPos.x - target.x, camPos.z - target.z); const lx = hand[0] * K, ly = -hand[1] * K + 0.035; const rx = Math.cos(yaw), rz = -Math.sin(yaw); a.g.position.set(target.x - rx * lx, target.y - ly, target.z - rz * lx); a.g.rotation.y = yaw; }
function handW(a, hand) { a.g.updateMatrixWorld(true); return a.g.localToWorld(new THREE.Vector3(hand[0] * K, -hand[1] * K + 0.035, 0.05)); }
// reach IK: arm pose (sprite units) so that the hand lands on a world target for a body standing at pos, facing the camera
function reachArm(P, pos, target, camPos, side) {
  const W0 = P.headW, yaw = Math.atan2(camPos.x - pos.x, camPos.z - pos.z), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const sx = ((target.x - pos.x) * rx + (target.z - pos.z) * rz) / K, sy = -(target.y - pos.y - 0.035) / K;
  const torsoTop = -(0.06 * W0 + P.leg + P.torsoH), shY = torsoTop + 0.2 * P.torsoH, shX = (side === "R" ? 1 : -1) * 0.46 * P.torsoProfile[1] * W0;
  let hx = (sx - shX) / W0, hy = (sy - shY) / W0; const L = Math.hypot(hx, hy), M = 0.86; if (L > M) { hx *= M / L; hy *= M / L; }
  const mx = hx / 2, my = hy / 2, n = Math.hypot(hx, hy) || 1, bend = 0.12 * Math.max(0, 1 - n / M) + 0.03; const s = side === "R" ? 1 : -1;
  return { e: [mx + s * bend * Math.abs(hy / n) , my + bend * Math.abs(hx / n)], h: [hx, hy], front: true, hr: 1.4 };
}
const fk = (arr, f) => arr[Math.max(0, Math.min(NF, f))];
let fdV = 1;
function view(cam, hx, hz, prev) { const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2], L = Math.hypot(fx, fz) || 1; const rx = -fz / L, rz = fx / L; const h = Math.hypot(hx, hz); if (h < 1e-3) return { fd: prev, sideK: 0.35 }; const d = (hx * rx + hz * rz) / h; return { fd: Math.abs(d) < 0.06 ? prev : Math.sign(d), sideK: clamp(Math.abs(d), 0.22, 1) }; }
const cWarm = new THREE.Color("#ffe6c0"), cMoon = new THREE.Color("#a8bce0"), tmpC = new THREE.Color();

window.renderFrame = async (f) => {
  const t = f / FPS, cam = window.__cam ? window.__cam : camAt(t); const cp = new THREE.Vector3(...cam.pos);
  camera.position.copy(cp); camera.lookAt(...cam.look); camera.rotation.z += cam.roll; camera.fov = cam.fov; camera.updateProjectionMatrix();
  // ------------------------------------------------ lighting state
  const L = lampK(t); HW.lampSpot.intensity = 46 * L; HW.lampFill.forEach((l) => (l.intensity = 9 * L)); HW.hemi.intensity = 0.32 + 0.22 * L;
  HW.lamps.forEach((lp) => { const k = clamp(L / 1.3); lp.bulb.material.color.setRGB(0.35 + 0.65 * k, 0.3 + 0.62 * k, 0.22 + 0.52 * k); lp.inner.material.color.setRGB(0.25 + 0.75 * k, 0.22 + 0.7 * k, 0.16 + 0.6 * k); lp.gl.material.opacity = 0.15 + 0.75 * k; lp.gl.scale.setScalar(0.5 + 0.9 * k); });
  HW.shafts.forEach((s) => s.children.forEach((m) => (m.material.opacity = 0.03 + 0.07 * (1 - clamp(L / 1.3)))));
  HW.knob.rotation.x = -knobAngle(t);
  // clock: 10:08 story time, real ticking second hand
  { const s = 36480 + t * 1.0, ss = s % 60, fr = ss - Math.floor(ss), snap = Math.floor(ss) + clamp(fr / 0.12); const A = Math.PI * 2; HW.clock.s.rotation.z = -(snap / 60) * A; HW.clock.m.rotation.z = -((s / 60) % 60 / 60) * A; HW.clock.h.rotation.z = -((s / 3600) % 12 / 12) * A; }
  { const st = breakState(t); if (st !== lastSign) { HW.signMesh.material.map = HW.signTex[st]; HW.signMesh.material.needsUpdate = true; lastSign = st; } const fl = flipK(t); HW.sign.rotation.x = fl === null ? 0 : Math.sin(Math.PI * (fl + 0.18) / 0.36) * 0.45; }
  // chart
  { let pts = [], prog = 1; for (const [w, v, tt] of CHART_PTS) { if (t >= tt) { pts.push([w, v]); prog = clamp((t - tt) / 0.6); } } const key = pts.length + ":" + prog.toFixed(2); if (key !== lastChart) { chartDraw(HW.chartCanvas.getContext("2d"), 1024, 720, pts, pts.length > 1 ? prog : 1); HW.chartTex.needsUpdate = true; lastChart = key; } }
  { const n = countAt(f); if (n !== lastCount) { counterDraw(HW.counterCanvas.getContext("2d"), 320, 96, n); HW.counterTex.needsUpdate = true; lastCount = n; } }
  { const pk = plaqueK(t); HW.plaqueSpot.intensity = 30 * pk; HW.plaqueMat.color.setScalar(0.35 + 0.65 * pk); const gl = clamp(1 - Math.abs(t - 52.85) / 0.35); HW.plaqueGlint.material.opacity = 0.9 * gl; HW.plaqueGlint.scale.setScalar(0.3 + 0.5 * gl); }
  { const ck = checkK(t), wk = writeK(t); const key = wk.toFixed(2) + ":" + ck.toFixed(2); if (key !== lastClip) { clipDraw(clipCanvas.getContext("2d"), 512, 700, wk, t >= 57.2 ? Math.max(0.001, ck) : 0); clipTex.needsUpdate = true; lastClip = key; } }
  HW.smoke.forEach((s, i) => { const ph = (t * 0.12 + i / HW.smoke.length) % 1; s.position.set(9 + ph * 5 + Math.sin(ph * 6 + i) * 0.6, 25.4 + ph * 9, -7 + ph * 2); s.scale.setScalar(1.5 + ph * 5); s.material.opacity = 0.45 * (1 - ph); });
  { const p = HW.dust.geometry.attributes.position.array, b = HW.dustBase; for (let i = 0; i < p.length; i += 3) { p[i] = b[i] + 0.15 * Math.sin(t * 0.3 + i); p[i + 1] = b[i + 1] + 0.12 * Math.sin(t * 0.21 + i * 0.7); p[i + 2] = b[i + 2] + 0.1 * Math.cos(t * 0.25 + i); } HW.dust.geometry.attributes.position.needsUpdate = true; HW.dust.material.opacity = 0.2 + 0.4 * clamp(L); }
  // ------------------------------------------------ actors
  const kv = VV[f] ?? VV[NF]; const a1 = fk(VV, f - 1), b1 = fk(VV, f + 1); const vV = view(cam, b1.x - a1.x, b1.z - a1.z, fdV); fdV = vV.fd;
  const tintFor = (warm) => { const k = clamp(warm); tmpC.copy(cMoon).lerp(cWarm, k); return tmpC; };
  const roomWarm = clamp(0.25 + 0.75 * L / 1.1);
  const workers = [[ruth, ruthP, ruthK(t), phR[f], workRate(t), { test: true, side: 1, off: 0.2, benchY: BENCH_Y }], [otto, ottoP, ottoK(t), phO[f], workRate(t), { test: true, side: -1, off: 1.3, benchY: BENCH_Y }], [mae, maeP, maeK(t), phM[f], ctrlRate(t), { off: 0.6, benchY: BENCH_Y }], [len, lenP, lenK(t), phL[f], ctrlRate(t), { off: 2.1, benchY: BENCH_Y }]];
  const inside = cp.z < -0.4; let pi = 0;
  for (const [a, P, k, ph, rate, o2] of workers) {
    const isCtrl = a === mae || a === len; const vis = inside && (isCtrl ? (cp.z < -5.5 || Math.abs(cp.x + 2.5) < 4) : true); a.g.visible = a.shadow.visible = vis || (!isCtrl && cp.z < 16); if (!a.g.visible) { parts[pi++].visible = false; continue; }
    const o = actWorker(P, t, k, { fd: 1, sideK: 0.3 }, ph, rate, o2); const hands = await a.draw(o.pose, o);
    a.g.position.set(k.x, k.y, k.z); a.g.rotation.y = Math.atan2(cp.x - k.x, cp.z - k.z); a.shadow.position.set(k.x, 0.015, k.z); a.shadow.scale.set(0.3, 0.13, 1);
    a.g.children[0].material.color.copy(isCtrl ? tintFor(0.92) : tintFor(roomWarm));
    const pr = parts[pi++]; if (o.props.part) { const p = handW(a, hands[o.props.part]); pr.position.copy(p); pr.position.y = Math.max(p.y, BENCH_Y + 0.02); pr.rotation.set(0, a.g.rotation.y + ph * 2, 0); pr.visible = true; } else pr.visible = false;
  }
  { const a = voss; a.g.visible = a.shadow.visible = inside || cp.z < 16; const o = actVoss(vossP, t, kv, vV); const pos = new THREE.Vector3(kv.x, kv.y, kv.z);
    if (o.reach && o.reach.target === "knob") o.pose.arms = { ...o.pose.arms, [o.reach.hand]: reachArm(vossP, pos, KNOB.clone().add(new THREE.Vector3(-0.06, 0, -0.02)), cp, o.reach.hand) };
    const hands = await a.draw(o.pose, o); const dy = o.dy || 0;
    if (o.reach) { placeByHand(a, hands[o.reach.hand], KNOB.clone().add(new THREE.Vector3(-0.06, 0, -0.02)), cp); a.g.position.y = dy; }
    else { a.g.position.set(kv.x, kv.y + dy, kv.z); a.g.rotation.y = Math.atan2(cp.x - kv.x, cp.z - kv.z); }
    a.shadow.position.set(a.g.position.x, 0.015, a.g.position.z); a.shadow.scale.set(0.28, 0.12, 1); a.g.children[0].material.color.copy(tintFor(roomWarm));
    // clipboard + pencil
    const c = o.props.clip; const yaw = a.g.rotation.y; let cpos, tilt = -0.35, sc = 1;
    if (c.mode === "side") { cpos = handW(a, hands.L); cpos.y -= 0.12; tilt = 0; clip.rotation.set(0, yaw + 1.35, 0.1); }
    else if (c.mode === "tuck") { cpos = handW(a, hands.L); cpos.y -= 0.02; clip.rotation.set(-0.2, yaw + 0.9, 0.3); }
    else { const L2 = handW(a, hands.L); cpos = L2.clone(); const kk = c.mode === "show" ? (c.k ?? 1) : 0; cpos.y += lerp(0.1, 0.14, kk); const fw = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)); cpos.addScaledVector(fw, lerp(0.03, 0.06, kk)); clip.rotation.set(lerp(-0.45, -0.04, kk), yaw, 0); sc = lerp(1, 1.08, kk); }
    clip.position.copy(cpos); clip.scale.setScalar(sc); clip.visible = a.g.visible;
    const pR = handW(a, hands.R); const pencilOn = ["watch", "observe", "turnLook", "raise", "show"].includes(kv.mode); pencil.visible = a.g.visible && pencilOn; if (pencilOn) { pencil.position.copy(pR).add(new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(0.04)); pencil.rotation.set(0.3, yaw, -0.7); }
  }
  // ------------------------------------------------ DoF + whip blur
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = dist; bokeh.uniforms.aperture.value = Math.min(0.0006, 0.0007 / Math.max(0.8, dist)); bokeh.uniforms.maxblur.value = 0.012;
  let blur = 0; if (!window.__cam) { const pc = camAt(Math.max(0, t - 1 / FPS)); const dl = Math.hypot(cam.look[0] - pc.look[0], cam.look[1] - pc.look[1], cam.look[2] - pc.look[2]) + 0.35 * Math.hypot(cam.pos[0] - pc.pos[0], cam.pos[1] - pc.pos[1], cam.pos[2] - pc.pos[2]); blur = clamp((dl * FPS / Math.max(4, dist * 2.4) - 3.0) * 2.6, 0, 8); }
  renderer.domElement.style.filter = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : "none";
  HW.dome.position.copy(camera.position);
  composer.render();
  let gi = -1; for (let i = 0; i < groups.length; i++) if (t >= groups[i].a - 0.03) gi = i; const gc = groups[Math.max(0, gi)]; const age = t - gc.a; capEl.textContent = gc.text; capEl.style.transform = `translate(-50%,0) scale(${(0.8 + 0.2 * Math.min(1, Math.max(0, age) / 0.12)).toFixed(3)})`; capEl.style.opacity = t > 58.5 ? "0" : "1";
  return { t, clip: [clip.position.x, clip.position.y, clip.position.z], voss: [voss.g.position.x, voss.g.position.y, voss.g.position.z] };
};
// ---- audit: occlusion / readability metrics for the camera path
let OCC = null;
window.auditFrame = async (f) => {
  await window.renderFrame(f);
  const actorsAll = [["R", ruth], ["O", otto], ["V", voss], ["M", mae], ["L", len]];
  if (!OCC) { OCC = []; const skip = new Set(actorsAll.map((x) => x[1].g)); scene.traverse((o) => { if (!o.isMesh || o.isPoints || o.isSprite) return; const m = o.material; if (!m || m.transparent || m.side === THREE.BackSide || m.depthWrite === false) return; let p = o, bad = false; while (p) { if (skip.has(p)) bad = true; p = p.parent; } if (o === clip || o.parent === clip || o === pencil) bad = true; if (parts.some((pp) => pp === o.parent)) bad = true; if (!bad) OCC.push(o); }); }
  const rc = new THREE.Raycaster(); camera.updateMatrixWorld(true); const cp = camera.position.clone();
  const vis = OCC.filter((o) => { let p = o; while (p) { if (p.visible === false) return false; p = p.parent; } return true; });
  const hit = (dir, far) => { rc.set(cp, dir); rc.near = 0.02; rc.far = far; const h = rc.intersectObjects(vis, false); return h[0] || null; };
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  const acts = actorsAll.filter(([, a]) => a.g.visible).map(([n, a]) => { const tp = a.g.position.clone(); tp.y += n === "V" ? 1.5 : 1.15; const d = tp.clone().sub(cp), dist = d.length(); d.normalize(); const ndc = tp.clone().project(camera); const inF = ndc.z < 1 && Math.abs(ndc.x) < 0.98 && ndc.y > -0.98 && ndc.y < 0.98; const h = hit(d, dist - 0.2); return { n, dist, inF, ang: Math.acos(Math.max(-1, Math.min(1, d.dot(fwd)))), blocked: !!h, hit: h ? [h.point.x, h.point.y, h.point.z].map((v) => +v.toFixed(1)) : null }; });
  let near = 0, tot = 0;
  for (const sx of [-0.8, -0.4, 0, 0.4, 0.8]) for (const sy of [-0.8, -0.5, -0.2, 0.1, 0.4, 0.7]) { const dd = new THREE.Vector3(sx, sy, 0.5).unproject(camera).sub(cp).normalize(); const h = hit(dd, 60); tot++; if (h && h.distance < 0.35) near++; }
  let inside = 0; for (const dd of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (hit(new THREE.Vector3(...dd), 0.12)) inside++;
  return { f, t: +(f / FPS).toFixed(2), cam: [cp.x, cp.y, cp.z].map((x) => +x.toFixed(2)), acts: acts.map((a) => ({ n: a.n, inF: a.inF, bl: a.blocked, hit: a.hit, d: +a.dist.toFixed(1), hf: +(1.6 / (2 * a.dist * Math.tan(camera.fov * Math.PI / 360))).toFixed(2) })), nearFrac: +(near / tot).toFixed(2), inside };
};
window.__ready = true;
