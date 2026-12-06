import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildOx, SW_Y, DIKA, SRI, NAYA, WOK, CAKE } from "./oxWorld.js";
import { ctex } from "./lib.js";
import { FPS, NF, B, o2K, bloodK, pressK, snackK, fireOn, hillOn, HILL_OUT, stoveK, dikaK, bikeK, carK, planeK, PLANE_DIE, jonoK } from "./oxAnim.js";
import { camAt } from "./oxCam.js";
import { actDika, actSri, actNaya, actJono, armTo } from "./oxActing.js";
import { buildCharacter } from "./rig/char.js";
import { CAST } from "./rig/defs5.js";
import { GAITS, clamp, sm, lerp } from "./rig/motion.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const W = 720, H = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 700);
const O = buildOx(scene); scene.background = new THREE.Color("#8cc4ee");

async function makeActor(P, px) {
  const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); const Bs = Math.max((-probe.top + 0.9 * Wd) * 1.22, 3.6 * Wd), yBot = 0.18 * Wd;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false })); mesh.position.y = (Bs / 2 - yBot) * K + 0.035;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x1a1410, transparent: true, opacity: 0.32, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image();
  return { P, g, shadow, Bs, hands: null, r: null, async draw(pose, o) {
    const r = buildCharacter({ ...P, mood: o.mood, sweat: o.sweat, look: o.look, faceShift: o.faceShift, blink: o.blink, noShadow: true, pose }, "a");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; this.hands = r.hands; this.r = r; return r.hands; } };
}
const { dika: dikaP, sri: sriP, naya: nayaP, jono: jonoP } = CAST;
const dika = await makeActor(dikaP, 1024), sri = await makeActor(sriP, 768), naya = await makeActor(nayaP, 768), jono = await makeActor(jonoP, 768);

// gait phase for Dika (precomputed so any frame can render alone)
function pre(fn, wm) { const out = []; let u = 0; for (let f = 0; f <= NF; f++) { const t = f / FPS, k = fn(t); const a = fn(t - 0.03), b = fn(t + 0.03); const v = Math.hypot(b.x - a.x, b.z - a.z) / 0.06, vW = v / wm; const g = GAITS.walk; if (k.mode === "walk" && vW > 0.3) { const sp = vW / g.v0, S = g.S0 * Math.max(0.3, Math.min(1, sp)); u = (u + (vW * g.c) / (2 * S) / FPS) % 1; } out.push({ ...k, gu: u, vW, v }); } return out; }
const DD = pre(dikaK, dikaP.headW * K);
// captions (2 words max, break at punctuation)
const words = await (await fetch("/oxvo/words.json")).json(); const script = (await (await fetch("/oxvo/script.txt")).text()).trim().split(/\s+/);
const groups = (() => { const g = []; let cur = []; const flush = () => { if (cur.length) { g.push({ text: cur.map((i) => script[i].replace(/[.,!?;:]$/, "")).join(" "), a: words[cur[0]].start, b: words[cur[cur.length - 1]].end }); cur = []; } }; words.forEach((_, i) => { cur.push(i); if (cur.length === 2 || /[.,!?;:]$/.test(script[i])) flush(); }); flush(); return g; })();
const $ = (id) => document.getElementById(id); const capEl = $("cap");

// props
const spatula = new THREE.Group(); { const h = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.22), new THREE.MeshStandardMaterial({ color: "#6a4a30" })); h.position.z = 0.11; spatula.add(h); const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, 0.06), new THREE.MeshStandardMaterial({ color: "#b8bcc4", metalness: 0.6, roughness: 0.3 })); b.position.z = 0.24; spatula.add(b); scene.add(spatula); }
const lighter = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.06, 0.015), new THREE.MeshStandardMaterial({ color: "#d8402e" })); scene.add(lighter);
const spark = O.stoveGlow.clone(); spark.material = spark.material.clone(); scene.add(spark);
const o2Tex = ctex(128, 128, (g, w, h) => { g.fillStyle = "#e8323a"; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.strokeStyle = "#7a0a10"; g.lineWidth = 8; g.stroke(); g.fillStyle = "#fff"; g.font = "900 52px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("O₂", w / 2, h / 2 + 2); });

// post
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 4, aperture: 0.0002, maxblur: 0.01 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.05 }, vig: { value: 0.32 }, flash: { value: 0 }, cool: { value: 0 } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,flash,cool;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat);col+=cool*vec3(-.03,.0,.045);col=(col-.5)*1.05+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*1.8;col+=vec3(flash);gl_FragColor=vec4(col,1.);}" }); composer.addPass(grade);

function handW(a, hand) { a.g.updateMatrixWorld(true); return a.g.localToWorld(new THREE.Vector3(hand[0] * K, -hand[1] * K + 0.035, 0.05)); }
function spriteW(a, x, y) { a.g.updateMatrixWorld(true); return a.g.localToWorld(new THREE.Vector3(x * K, -y * K + 0.035, 0.06)); }
function reachArm(P, pos, target, camPos, side) {
  const W0 = P.headW, yaw = Math.atan2(camPos.x - pos.x, camPos.z - pos.z), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const sx = ((target.x - pos.x) * rx + (target.z - pos.z) * rz) / K, sy = -(target.y - pos.y - 0.035) / K;
  const torsoTop = -(0.06 * W0 + P.leg + P.torsoH), shY = torsoTop + 0.2 * P.torsoH, shX = (side === "R" ? 1 : -1) * 0.46 * P.torsoProfile[1] * W0;
  let hx = (sx - shX) / W0, hy = (sy - shY) / W0; const L = Math.hypot(hx, hy), M = 0.86; if (L > M) { hx *= M / L; hy *= M / L; }
  return armTo(side, [hx, hy], true, 1.5);
}
function view(cam, hx, hz, prev) { const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2], L = Math.hypot(fx, fz) || 1; const rx = -fz / L, rz = fx / L; const h = Math.hypot(hx, hz); if (h < 1e-3) return { fd: prev, sideK: 0.35 }; const d = (hx * rx + hz * rz) / h; return { fd: Math.abs(d) < 0.06 ? prev : Math.sign(d), sideK: clamp(Math.abs(d), 0.22, 1) }; }
const face = (a, p, cp) => { a.g.position.copy(p); a.g.rotation.y = Math.atan2(cp.x - p.x, cp.z - p.z); a.shadow.position.set(p.x, p.y + 0.012, p.z); };
const bobAt = (o, x, z) => o.position.set(x, 0, z);
// vehicle transforms at time tt (pure)
function placeBike(tt, obj) { const b = bikeK(tt); obj.position.set(b.x, b.y, b.z); obj.rotation.set(0, Math.PI, 0); const wr = b.dist / 0.22; if (obj.userData.wf) { obj.userData.wf.rotation.z = -wr; obj.userData.wr.rotation.z = -wr; } if (b.on && b.v < 0.1) { obj.position.y = 0.004 * Math.sin(tt * 90); } return b; }
function placeCar(tt, obj) { const c = carK(tt); obj.position.set(c.x, 0, c.z); obj.rotation.set(0, Math.PI, 0); const wr = c.dist / 0.27; (obj.userData.wheels || []).forEach((w) => (w.rotation.z = -wr)); if (c.on && c.v < 0.1) obj.position.y = 0.003 * Math.sin(tt * 70); return c; }
function placePlane(tt, obj) { const p = planeK(tt); obj.position.set(p.x, p.y, p.z); obj.rotation.set(0, 0, p.pitch); return p; }
const tmpObj = new THREE.Object3D();
const bikeAt = (tt, local) => { placeBike(tt, tmpObj); tmpObj.updateMatrixWorld(true); return tmpObj.localToWorld(local.clone()); };
const carAt = (tt, local) => { placeCar(tt, tmpObj); tmpObj.updateMatrixWorld(true); return tmpObj.localToWorld(local.clone()); };
const planeAt = (tt, local) => { placePlane(tt, tmpObj); tmpObj.updateMatrixWorld(true); return tmpObj.localToWorld(local.clone()); };
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

let fdD = 1;
window.renderFrame = async (f) => {
  const t = f / FPS, cam = window.__cam ? window.__cam : camAt(t); const cp = new THREE.Vector3(...cam.pos);
  camera.position.copy(cp); camera.lookAt(...cam.look); camera.rotation.z += cam.roll; camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const o2 = o2K(t);
  // ------------------------------------------------ fire
  const fOn = fireOn(t), sk = stoveK(t);
  O.stoveFlames.forEach((s, i) => { const fl = 0.8 + 0.25 * Math.sin(t * 23 + i * 1.7) + 0.15 * Math.sin(t * 37 + i); const k = sk; s.visible = k > 0.01; s.scale.set(0.05 * k, 0.1 * fl * k, 1); s.position.y = s.userData.base.y + 0.02 * fl * k; });
  O.stoveGlow.material.opacity = 0.5 * sk; O.stoveGlow.visible = sk > 0.01;
  O.candles.forEach((s, i) => { const fl = 0.85 + 0.2 * Math.sin(t * 19 + i * 2.1); s.visible = fOn; s.scale.set(0.022, 0.045 * fl, 1); s.position.x = s.userData.base.x + 0.002 * Math.sin(t * 11 + i); });
  O.hillFire.forEach((s, i) => { const u = s.userData; const fl = 0.8 + 0.3 * Math.sin(t * 7 + u.ph) + 0.15 * Math.sin(t * 13 + u.ph * 2); const hk = hillOn(t) ? 1 : clamp(1 - (t - HILL_OUT) / 0.25); s.visible = hk > 0; s.material.opacity = hk; s.scale.set(u.sc * 0.7, u.sc * 1.3 * fl, 1); });
  // ------------------------------------------------ snacks puff up at low pressure
  const sn = snackK(t); O.snacks.forEach((m, i) => { const w = 0.004 * Math.sin(t * 2 + i); m.scale.set(0.065 * (1 + 0.12 * sn), 0.1 * (1 + 0.06 * sn), 0.022 * (1 + 1.6 * sn)); m.position.set(m.userData.base.x, m.userData.base.y + w, m.userData.base.z); m.rotation.z = 0.06 * Math.sin(t * 1.3 + i * 0.9); });
  // ------------------------------------------------ vehicles + plane
  const bk = placeBike(t, O.bike); O.bike.visible = bk.x < 70; const ck = placeCar(t, O.car); O.car.visible = ck.x < 70; const pk = placePlane(t, O.plane);
  O.plane.userData.engines.forEach((e) => { e.glow.material.opacity = pk.on ? 0.85 + 0.1 * Math.sin(t * 40) : 0; });
  // ------------------------------------------------ particles (pure functions of t)
  const parts = [];
  const add = (p, size, col, op, map) => parts.push({ p, size, col, op, map });
  if (t > B.padam && t < 33.3) for (let k = 0; k < 26; k++) { const te = B.padam + k * 0.1, age = t - te, L = 2.3; if (age > 0 && age < L) add(new THREE.Vector3(WOK.x + 0.06 * Math.sin(k * 1.7) * age, WOK.y - 0.05 + 0.32 * age, WOK.z + 0.03 * Math.cos(k) * age), 0.06 + 0.14 * age, "#d4d4d4", 0.5 * (1 - age / L) * (k < 18 ? 1 : 0.5)); }
  if (t > B.padam) O.candles.forEach((c, ci) => { for (let k = 0; k < 18; k++) { const te = B.padam + k * 0.13 + ci * 0.04, age = t - te, L = 2.0; if (age > 0 && age < L) add(new THREE.Vector3(c.userData.base.x + 0.015 * Math.sin(age * 6 + k + ci), c.userData.base.y + 0.2 * age, c.userData.base.z), 0.014 + 0.04 * age, "#e4e4e4", 0.55 * (1 - age / L)); } });
  { const camF = new THREE.Vector3(); camera.getWorldDirection(camF); if (camF.x > 0.8) for (let c = 0; c < 3; c++) { const base = O.hillFire[c * 6].userData.base; for (let k = 0; k < 40; k++) { const te = -12 + k * 1.25 + c * 0.4, age = t - te, L = 11; if (age > 0 && age < L) { const dark = te < HILL_OUT; add(new THREE.Vector3(base.x + 2.2 * age + 1.5 * Math.sin(k + c), base.y + 3.0 * age, base.z + 1.2 * Math.cos(k * 1.3)), 5 + 2.4 * age, dark ? "#4e4640" : "#c8c6c0", (dark ? 0.55 : 0.6) * (1 - age / L)); } } } }
  const exhaust = (fn, local, on0, on1, on2, kick) => { for (let k = 0; k < 14; k++) { const age = (t % 0.12) + k * 0.12, te = t - age, L = 1.0; if (age >= L) continue; if (!((te > on0 && te < on1) || te > on2)) continue; const p = fn(te, local); const burst = kick && te > on2 && te < on2 + 0.35 ? 2.5 : 1; add(new THREE.Vector3(p.x + 0.25 * age, p.y + 0.18 * age, p.z + 0.05 * Math.sin(k)), (0.05 + 0.2 * age) * burst, burst > 1 ? "#7a7a7a" : "#bcbcbc", 0.4 * (1 - age / L)); } };
  if (O.bike.visible) exhaust(bikeAt, O.bike.userData.exhaust, 23.0, B.mogok, B.menyalakan, true);
  if (O.car.visible) exhaust(carAt, O.car.userData.exhaust, 23.0, B.mogok + 0.08, 33.0, true);
  if (cam.look[1] - cam.pos[1] > 3) for (const e of O.plane.userData.engines) for (let k = 0; k < 40; k++) { const tk = t - 0.15 - k * 0.2; if (tk > PLANE_DIE || tk < 8) continue; const p = planeAt(tk, e.tail); add(p, 1.0 + 0.4 * (t - tk), "#ffffff", 0.75 * (1 - k / 40)); }
  // ------------------------------------------------ actors
  const kd = DD[f] ?? DD[NF]; const a1 = DD[Math.max(0, f - 1)], b1 = DD[Math.min(NF, f + 1)]; const vD = view(cam, b1.x - a1.x, b1.z - a1.z, fdD); fdD = vD.fd;
  { const o = actDika(dikaP, t, kd, vD); await dika.draw(o.pose, o); face(dika, new THREE.Vector3(kd.x, kd.y, kd.z), cp); dika.shadow.scale.set(0.26, 0.11, 1); }
  { const o = actSri(sriP, t); const pos = SRI.clone(); face(sri, pos, cp); sri.shadow.scale.set(0.3, 0.12, 1);
    const stir = o.stir ? new THREE.Vector3(0.05 * Math.cos(t * 5.5), 0, 0.035 * Math.sin(t * 5.5)) : new THREE.Vector3(0.02, 0.05, 0);
    const target = o.reach.target === "wok" ? WOK.clone().add(new THREE.Vector3(0.12, 0.12, 0)).add(stir) : new THREE.Vector3(WOK.x + 0.1, WOK.y - 0.08, WOK.z + 0.1);
    o.pose.arms = { ...o.pose.arms, R: reachArm(sriP, pos, target, cp, "R") }; const hands = await sri.draw(o.pose, o);
    const hR = handW(sri, hands.R); spatula.visible = o.reach.target === "wok"; if (spatula.visible) { spatula.position.copy(hR); spatula.lookAt(WOK.x + stir.x * 0.8, WOK.y - 0.08, WOK.z + stir.z * 0.8); }
    lighter.visible = !!o.lighter; if (o.lighter) { lighter.position.copy(hR); lighter.rotation.set(0, 0, 0.3); }
    const sp = t > 33.05 && t < 33.4 ? Math.sin(Math.PI * (t - 33.05) / 0.35) : 0; spark.visible = sp > 0; spark.material.opacity = sp; spark.scale.setScalar(0.25 + 0.3 * sp); spark.position.set(WOK.x, WOK.y - 0.08, WOK.z + 0.08); }
  { const o = actNaya(nayaP, t); await naya.draw(o.pose, o); face(naya, NAYA, cp); naya.shadow.scale.set(0.18, 0.08, 1); }
  { const jk = jonoK(t); const riding = jk.mode === "ride"; let pos;
    if (riding) { const seat = bikeAt(t, O.bike.userData.seat.clone().add(new THREE.Vector3(0, 0.04, 0))); const hipH = (0.06 * jonoP.headW + jonoP.leg) * K; pos = new THREE.Vector3(seat.x, seat.y - 0.035 - hipH, seat.z); }
    else pos = new THREE.Vector3(jk.x, 0, jk.z);
    const gy = pos.y + 0.035, Wk = K * jonoP.headW; const stopped = riding && t > B.mogok + 0.85;
    const feet = riding ? (stopped ? [{ x: -0.72, y: -gy / Wk }, { x: 0.72, y: -gy / Wk }] : [{ x: -0.42, y: (0.3 - gy) / Wk }, { x: 0.42, y: (0.3 - gy) / Wk }]) : null;
    const o = actJono(jonoP, t, jk, feet); face(jono, pos, cp); jono.g.visible = jono.shadow.visible = O.bike.visible;
    if (o.reach) { const bar = O.bike.userData.bar; const arms = { ...o.pose.arms }; if (o.reach.L) arms.L = reachArm(jonoP, pos, bikeAt(t, bar[1]), cp, "L"); if (o.reach.R) arms.R = reachArm(jonoP, pos, bikeAt(t, bar[riding ? 0 : 1]), cp, "R"); o.pose.arms = arms; }
    await jono.draw(o.pose, o); jono.shadow.position.set(pos.x, 0.012, pos.z); jono.shadow.scale.set(riding ? 0.01 : 0.26, 0.11, 1); }
  // breath FX bound to Dika's mouth
  { const r = dika.r; const mouth = spriteW(dika, r.hx, r.hy - r.H / 2 + 0.74 * r.H); const toCam = cp.clone().sub(mouth).setY(0).normalize();
    if (t > 11.0 && t < 14.4) for (let k = 0; k < 34; k++) { const te = 11.0 + k * 0.085, age = t - te, L = 1.5; if (age > 0 && age < L && te < 13.6) { const side = new THREE.Vector3(-toCam.z, 0, toCam.x); add(mouth.clone().addScaledVector(toCam, 0.22 * age).addScaledVector(side, (hash(k) - 0.5) * 0.5 * age).add(new THREE.Vector3(0, 0.12 * age + 0.03 * Math.sin(age * 7 + k), 0)), 0.05, "#ffffff", 1 - (age / L) ** 3, o2Tex); } }
    if (t > B.oksigen && t < B.oksigen + 1.6) for (let k = 0; k < 14; k++) { const te = B.oksigen + 0.05 + k * 0.05, age = t - te, L = 1.0; if (age > 0 && age < L) add(mouth.clone().addScaledVector(toCam, 0.3 * age).add(new THREE.Vector3((hash(k + 9) - 0.5) * 0.25 * age, 0.04 * age, 0)), 0.04 + 0.22 * age, "#ffffff", 0.32 * (1 - age / L)); }
    // ear position for the POP burst (screen space)
    const ear = spriteW(dika, r.hx + 0.5 * r.W, r.hy).project(camera); const popEl = $("pop"); const pp = t - B.pop;
    if (pp > -0.02 && pp < 0.55) { popEl.style.display = "block"; popEl.style.left = ((ear.x * 0.5 + 0.5) * W) + "px"; popEl.style.top = ((-ear.y * 0.5 + 0.5) * H - 60) + "px"; const s = pp < 0.12 ? 0.4 + 0.7 * pp / 0.12 : 1.1 - 0.1 * clamp((pp - 0.12) / 0.2); popEl.style.transform = `translate(-50%,-50%) scale(${s.toFixed(3)}) rotate(-8deg)`; popEl.style.opacity = pp > 0.4 ? String(1 - (pp - 0.4) / 0.15) : "1"; } else popEl.style.display = "none"; }
  // assign particle pool
  for (let i = 0; i < O.pool.length; i++) { const s = O.pool[i], p = parts[i]; if (!p) { s.visible = false; continue; } s.visible = true; s.position.copy(p.p); s.scale.setScalar(p.size); s.material.color.set(p.col); s.material.opacity = p.op; const m = p.map || O.softTex; if (s.material.map !== m) { s.material.map = m; s.material.needsUpdate = true; } }
  // ------------------------------------------------ grade: oxygen-less air reads a little colder and greyer
  grade.uniforms.sat.value = lerp(0.78, 1.06, o2); grade.uniforms.cool.value = 1 - o2; grade.uniforms.flash.value = 0.12 * Math.max(0, 1 - Math.abs(t - B.oksigen - 0.05) / 0.25);
  const dist = cam.focusD ?? 4; bokeh.uniforms.focus.value = Math.min(dist, 60); bokeh.uniforms.aperture.value = dist > 20 ? 0.00002 : Math.min(0.0005, 0.0006 / Math.max(0.8, dist)); bokeh.uniforms.maxblur.value = 0.01;
  let blur = 0; if (!window.__cam) { const pc = camAt(Math.max(0, t - 1 / FPS)); const d0 = new THREE.Vector3(...cam.look).sub(cp).normalize(), d1 = new THREE.Vector3(...pc.look).sub(new THREE.Vector3(...pc.pos)).normalize(); const ang = d0.angleTo(d1) * FPS; const mv = cp.distanceTo(new THREE.Vector3(...pc.pos)) * FPS; blur = clamp((ang - 1.2) * 2.2 + (mv - 6) * 0.25, 0, 8); }
  renderer.domElement.style.filter = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : "none";
  O.dome.position.copy(camera.position);
  composer.render();
  // ------------------------------------------------ HUD + captions
  { const el = $("o2"); const gone = o2 < 0.5; el.className = gone ? "pill bad" : "pill ok"; el.innerHTML = `<b>O₂</b> ${Math.round(21 * o2)}%`; el.style.opacity = t < B.kalau ? "1" : String(clamp(1 - (t - B.kalau) / 0.3)); el.style.transform = `translateX(-50%) scale(${gone ? (1 + 0.04 * Math.sin(t * 8)).toFixed(3) : 1})`; }
  { const el = $("blood"); const on = t > B.darah - 0.1 && t < B.tekanan - 0.1; el.style.opacity = on ? String(clamp(Math.min((t - B.darah + 0.1) / 0.25, (B.tekanan - 0.1 - t) / 0.25))) : "0"; const v = bloodK(t); $("bloodv").textContent = Math.round(v) + "%"; $("bloodbar").style.width = ((v - 70) / 30 * 100).toFixed(1) + "%"; $("bloodbar").style.background = v < 95 ? "#ff5a4a" : "#3ad07a"; }
  { const el = $("press"); const on = t > B.tekanan && t < B.telinga; el.style.opacity = on ? String(clamp(Math.min((t - B.tekanan) / 0.25, (B.telinga - t) / 0.25))) : "0"; const v = pressK(t); $("pressv").textContent = v.toFixed(2).replace(".", ",") + " atm"; $("pressbar").style.width = (v * 100).toFixed(1) + "%"; }
  { const el = $("detik"); const d = t - B.detik; if (d > 0 && d < 1.35) { el.style.display = "block"; const s = d < 0.15 ? 0.5 + 0.6 * d / 0.15 : 1.1 - 0.1 * clamp((d - 0.15) / 0.2); el.style.transform = `translate(-50%,-50%) scale(${s.toFixed(3)})`; el.style.opacity = d > 1.1 ? String(1 - (d - 1.1) / 0.25) : "1"; } else el.style.display = "none"; }
  { const el = $("cmt"); const d = t - B.tulis; el.style.display = d > 0 ? "block" : "none"; if (d > 0) el.style.transform = `translateX(-50%) scale(${(d < 0.15 ? 0.5 + 0.5 * d / 0.15 : 1).toFixed(3)})`; }
  let gi = -1; for (let i = 0; i < groups.length; i++) if (t >= groups[i].a - 0.03) gi = i; const gc = groups[Math.max(0, gi)]; const age = t - gc.a; capEl.textContent = gc.text; capEl.style.transform = `translate(-50%,0) scale(${(0.8 + 0.2 * Math.min(1, Math.max(0, age) / 0.12)).toFixed(3)})`;
  return { t };
};
// ---- audit: occlusion / readability for the camera path
let OCC = null;
window.auditFrame = async (f) => {
  await window.renderFrame(f);
  const actorsAll = [["D", dika], ["S", sri], ["N", naya], ["J", jono]];
  if (!OCC) { OCC = []; const skip = new Set(actorsAll.map((x) => x[1].g)); scene.traverse((o) => { if (!o.isMesh || o.isSprite) return; const m = o.material; if (!m || m.transparent || m.side === THREE.BackSide || m.depthWrite === false) return; let p = o, bad = false; while (p) { if (skip.has(p)) bad = true; p = p.parent; } if (o === spatula || o.parent === spatula || o === lighter) bad = true; if (!bad) OCC.push(o); }); }
  const rc = new THREE.Raycaster(); camera.updateMatrixWorld(true); const cp = camera.position.clone();
  const vis = OCC.filter((o) => { let p = o; while (p) { if (p.visible === false) return false; p = p.parent; } return true; });
  const hit = (dir, far) => { rc.set(cp, dir); rc.near = 0.02; rc.far = far; const h = rc.intersectObjects(vis, false); return h[0] || null; };
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  const acts = actorsAll.filter(([, a]) => a.g.visible).map(([n, a]) => { const tp = a.g.position.clone(); tp.y += n === "N" ? 0.8 : 1.15; const d = tp.clone().sub(cp), dist = d.length(); d.normalize(); const ndc = tp.clone().project(camera); const inF = ndc.z < 1 && Math.abs(ndc.x) < 0.98 && ndc.y > -0.98 && ndc.y < 0.98; const h = hit(d, dist - 0.2); return { n, inF, bl: !!h, hit: h ? [h.point.x, h.point.y, h.point.z].map((v) => +v.toFixed(1)) : null, d: +dist.toFixed(1), hf: +(1.5 / (2 * dist * Math.tan(camera.fov * Math.PI / 360))).toFixed(2) }; });
  let near = 0, tot = 0; for (const sx of [-0.8, -0.4, 0, 0.4, 0.8]) for (const sy of [-0.8, -0.5, -0.2, 0.1, 0.4, 0.7]) { const dd = new THREE.Vector3(sx, sy, 0.5).unproject(camera).sub(cp).normalize(); const h = hit(dd, 60); tot++; if (h && h.distance < 0.35) near++; }
  let inside = 0; for (const dd of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (hit(new THREE.Vector3(...dd), 0.12)) inside++;
  return { f, t: +(f / FPS).toFixed(2), cam: [cp.x, cp.y, cp.z].map((x) => +x.toFixed(2)), acts, nearFrac: +(near / tot).toFixed(2), inside };
};
window.__ready = true;
