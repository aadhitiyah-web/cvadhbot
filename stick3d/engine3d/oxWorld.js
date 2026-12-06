// OKSIGEN world: an Indonesian street at midday. Road runs along x; ruko (shophouse) row on the north side.
// LAYOUT (metres, y up). Road z 0..7 (asphalt y 0), north sidewalk z -3..0 (top y 0.12), south sidewalk z 7..9.5.
//   Ruko facades at z -3, x -22..26, 2 floors (6.6 m). Warung cart at x -3.6 (counter front z -1.65, top 0.62),
//   cake table x -2.1 z -1.0 (top 0.48), Dika stands at DIKA. Street ends east into fields; a forested hill at x ~150.
//   People are rig-scale (~1.45 m), so furniture and vehicles are scaled to the rig (counter 0.62, scooter seat 0.48).
import { THREE, box, sph, rcyl, at, grp, ctex, plane, textTex, plasterTex, tileTex, floor, skyDome, glow, reseed, rnd, mk } from "./lib.js";

export const SW_Y = 0.12;
export const DIKA = new THREE.Vector3(0.2, SW_Y, -1.0);
export const SRI = new THREE.Vector3(-3.6, SW_Y, -2.55);
export const NAYA = new THREE.Vector3(-2.1, SW_Y, -1.5);
export const COUNTER_TOP = 0.74; // with the 0.12 sidewalk
export const WOK = new THREE.Vector3(-3.78, SW_Y + 0.62 + 0.13, -1.95);
export const CAKE = new THREE.Vector3(-2.1, SW_Y + 0.48, -1.0);
export const SNACKS = { x0: -4.15, x1: -3.05, y: 1.62, z: -1.62 };
export const HILL = new THREE.Vector3(150, 0, -6);
export const BIKE_STOP = new THREE.Vector3(1.4, 0, 2.2), CAR_STOP = new THREE.Vector3(4.6, 0, 5.0);

const css = (c) => "#" + new THREE.Color(c).getHexString();
function signTex(text, bg, fg, sub) {
  return ctex(1024, 256, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
    g.fillStyle = fg; g.font = `900 ${sub ? 120 : 140}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, W / 2, sub ? H * 0.4 : H / 2);
    if (sub) { g.font = "700 54px Arial"; g.fillText(sub, W / 2, H * 0.8); } });
}
function shutterTex(col) { return ctex(128, 256, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 10) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, y, W, 3); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(0, y + 4, W, 2); } }); }
function asphaltTex() { return ctex(512, 512, (g, W, H) => { g.fillStyle = "#4a4a50"; g.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { const v = 50 + rnd() * 50; g.fillStyle = `rgba(${v},${v},${v + 4},.5)`; g.fillRect(rnd() * W, rnd() * H, 2, 2); } for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(20,20,24,.18)"; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 30 + rnd() * 60, 10 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); } }, 30, 1); }
function pavingTex() { return ctex(256, 256, (g, W, H) => { g.fillStyle = "#b9b1a2"; g.fillRect(0, 0, W, H); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 0.92 + rnd() * 0.12; g.fillStyle = `rgb(${190 * v},${182 * v},${168 * v})`; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); } }, 60, 2); }
export function softTex() { return ctex(128, 128, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }); }
export function flameTex() { return ctex(128, 256, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H * 0.7, 2, W / 2, H * 0.62, H * 0.55); gr.addColorStop(0, "rgba(255,255,230,1)"); gr.addColorStop(0.25, "rgba(255,210,90,.95)"); gr.addColorStop(0.6, "rgba(255,110,30,.6)"); gr.addColorStop(1, "rgba(255,60,0,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(W / 2, 0); g.bezierCurveTo(W * 0.95, H * 0.45, W * 0.95, H * 0.9, W / 2, H); g.bezierCurveTo(W * 0.05, H * 0.9, W * 0.05, H * 0.45, W / 2, 0); g.fill(); }); }

function ruko(x, w, i, sign) {
  const g = new THREE.Group(); const cols = ["#e9d9b0", "#cfe0d6", "#f0c9a8", "#d6d8ea", "#efe2c2", "#c9dbe6", "#f2d0c4", "#dde5c0", "#e6d3e6", "#f1e0a0"];
  const wall = cols[i % cols.length]; const H = 6.6, D = 8;
  const body = mk(new THREE.BoxGeometry(w - 0.1, H, D), wall, { map: plasterTex(wall, 2, 2), out: false }); at(body, 0, H / 2, -D / 2); g.add(body);
  // pillars + floor band
  for (const s of [-1, 1]) g.add(at(box(0.3, H, 0.3, "#f6f2ea"), s * (w / 2 - 0.2), H / 2, 0.1));
  g.add(at(box(w, 0.3, 0.5, "#f6f2ea"), 0, 3.15, 0.15));
  // shop opening: dark interior + half-open rolling shutter
  const op = at(box(w - 0.8, 2.5, 0.2, "#4a4038", { out: false }), 0, SW_Y + 1.25, -0.05); g.add(op);
  for (const y of [1.0, 1.32]) g.add(at(box(w - 1.2, 0.04, 0.16, "#e8dcc4", { out: false }), 0, SW_Y + y, 0.08));
  const sh = plane(w - 0.8, 1.0, shutterTex(["#9aa4ae", "#7f8c96", "#a89a8a"][i % 3])); at(sh, 0, SW_Y + 2.0, 0.07); g.add(sh);
  // goods hint inside: shelves with coloured boxes
  for (let k = 0; k < 7; k++) g.add(at(box(0.32, 0.26, 0.2, ["#d8402e", "#f0b92e", "#3a8ad8", "#2f9a4c", "#f08aac"][(k + i) % 5], { out: false }), -w / 2 + 0.8 + k * (w - 1.6) / 6.5, SW_Y + 1.15 + (k % 2) * 0.32, 0.09));
  // sign board
  const sb = plane(w - 0.7, 0.9, signTex(sign[0], sign[1], sign[2], sign[3]), { basic: false }); at(sb, 0, 2.75, 0.32); g.add(sb);
  // upper floor windows with frames + little awning
  for (const s of [-1, 1]) { const wx = s * w * 0.22; g.add(at(box(1.15, 1.4, 0.12, "#5a7080", { out: false }), wx, 4.7, 0.02)); g.add(at(box(1.3, 0.1, 0.18, "#f6f2ea"), wx, 5.45, 0.08)); g.add(at(box(1.3, 0.1, 0.18, "#f6f2ea"), wx, 3.95, 0.08)); g.add(at(box(0.08, 1.4, 0.16, "#f6f2ea"), wx, 4.7, 0.08)); }
  g.add(at(box(w, 0.5, 0.35, "#f6f2ea"), 0, H + 0.1, 0.0));
  if (i % 3 === 1) { const aw = box(w - 0.6, 0.06, 1.1, ["#2f9a4c", "#d8402e", "#3a8ad8"][i % 3]); aw.rotation.x = 0.25; at(aw, 0, 3.45, 0.55); g.add(aw); }
  g.position.set(x, 0, -3); return g;
}
function tree(s = 1, col = "#3f8a3a") { const g = new THREE.Group(); g.add(at(rcyl(0.12 * s, 0.16 * s, 2.2 * s, "#6a4a30"), 0, 1.1 * s, 0)); for (const [x, y, z, r] of [[0, 2.7, 0, 1.0], [0.6, 2.4, 0.2, 0.7], [-0.5, 2.5, -0.2, 0.75], [0.1, 3.3, 0.1, 0.7]]) g.add(at(sph(r * s, col, { seg: 14 }), x * s, y * s, z * s)); return g; }
function house(w, col, roof) { const g = new THREE.Group(); g.add(at(box(w, 2.6, 5, col), 0, 1.3, 0)); const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.6, 4, 1), new THREE.MeshStandardMaterial({ color: roof, roughness: 0.9 })); r.rotation.y = Math.PI / 4; r.scale.z = 5 / w; at(r, 0, 3.4, 0); r.castShadow = true; g.add(r); g.add(at(box(0.8, 1.6, 0.1, "#6a4a30"), 0, 0.8, 2.52)); g.add(at(box(0.9, 0.8, 0.1, "#5a7080"), w * 0.28, 1.5, 2.52)); return g; }

function scooter() { // matic scooter, local +x forward, ground at y 0, wheelbase 1.0
  const g = new THREE.Group(); const red = "#c8282e";
  const wheel = () => { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.06, 12, 24), new THREE.MeshStandardMaterial({ color: "#1d1d22", roughness: 0.9 })); w.add(t); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16), new THREE.MeshStandardMaterial({ color: "#b8bcc4", metalness: 0.6, roughness: 0.3 })); hub.rotation.x = Math.PI / 2; w.add(hub); for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.02, 0.02), new THREE.MeshStandardMaterial({ color: "#7a7e86" })); sp.rotation.z = k * Math.PI / 3; sp.position.z = 0.045; w.add(sp); } w.traverse((m) => (m.castShadow = true)); return w; };
  const wf = wheel(), wr = wheel(); at(wf, 0.5, 0.22, 0); at(wr, -0.5, 0.22, 0); g.add(wf, wr);
  g.add(at(box(0.72, 0.22, 0.34, red), -0.25, 0.42, 0)); // rear body
  g.add(at(box(0.5, 0.08, 0.3, "#1d1d22"), -0.28, 0.56, 0)); // seat
  g.add(at(box(0.36, 0.08, 0.3, "#3a3a40"), 0.12, 0.27, 0)); // floorboard
  const fr = box(0.16, 0.62, 0.34, red); fr.rotation.z = -0.32; at(fr, 0.38, 0.6, 0); g.add(fr); // front shield
  const st = rcyl(0.025, 0.025, 0.5, "#9aa0a8"); st.rotation.z = -0.32; at(st, 0.48, 0.55, 0); g.add(st);
  g.add(at(box(0.06, 0.05, 0.64, "#2a2a30"), 0.47, 0.88, 0)); // handlebar
  g.add(at(box(0.08, 0.1, 0.16, "#f4f1ea", { emissive: "#fff6c8", ei: 0.4 }), 0.52, 0.8, 0)); // headlight
  g.add(at(box(0.2, 0.06, 0.32, red), 0.5, 0.39, 0)); // mudguard
  const ex = rcyl(0.03, 0.035, 0.3, "#8a8e96"); ex.rotation.z = Math.PI / 2; at(ex, -0.62, 0.24, 0.14); g.add(ex);
  g.userData = { wf, wr, exhaust: new THREE.Vector3(-0.78, 0.24, 0.14), bar: [new THREE.Vector3(0.47, 0.88, 0.3), new THREE.Vector3(0.47, 0.88, -0.3)], seat: new THREE.Vector3(-0.3, 0.6, 0), peg: 0.3 };
  return g;
}
function car() { // small hatchback, local +x forward
  const g = new THREE.Group(); const col = "#2f6fb8";
  g.add(at(box(3.0, 0.62, 1.42, col, { r: 0.12 }), 0, 0.55, 0));
  const cab = box(1.7, 0.56, 1.3, col, { r: 0.14 }); at(cab, -0.25, 1.1, 0); g.add(cab);
  for (const s of [-1, 1]) { g.add(at(box(1.5, 0.4, 0.02, "#1f2a38", { out: false, rough: 0.2 }), -0.25, 1.12, s * 0.66)); }
  const ws = box(0.04, 0.44, 1.18, "#1f2a38", { out: false, rough: 0.2 }); ws.rotation.z = -0.5; at(ws, 0.66, 1.08, 0); g.add(ws);
  g.add(at(box(0.04, 0.4, 1.16, "#1f2a38", { out: false, rough: 0.2 }), -1.12, 1.1, 0));
  const wheels = []; for (const [x, z] of [[1.0, 0.68], [1.0, -0.68], [-1.0, 0.68], [-1.0, -0.68]]) { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 20), new THREE.MeshStandardMaterial({ color: "#1d1d22" })); t.rotation.x = Math.PI / 2; w.add(t); const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.21, 12), new THREE.MeshStandardMaterial({ color: "#c0c4cc", metalness: 0.6 })); hb.rotation.x = Math.PI / 2; w.add(hb); const sp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.22), new THREE.MeshStandardMaterial({ color: "#6a6e76" })); w.add(sp); w.traverse((m) => (m.castShadow = true)); at(w, x, 0.27, z); g.add(w); wheels.push(w); }
  for (const s of [-1, 1]) { g.add(at(box(0.05, 0.12, 0.26, "#fff6d0", { emissive: "#fff2b0", ei: 0.5, out: false }), 1.5, 0.66, s * 0.48)); g.add(at(box(0.05, 0.12, 0.22, "#d8202a", { out: false }), -1.5, 0.68, s * 0.5)); }
  g.add(at(box(0.06, 0.16, 0.5, "#f2f2ea", { out: false }), 1.52, 0.46, 0));
  const ex = rcyl(0.04, 0.04, 0.2, "#8a8e96"); ex.rotation.z = Math.PI / 2; at(ex, -1.55, 0.26, 0.4); g.add(ex);
  g.userData = { wheels, exhaust: new THREE.Vector3(-1.68, 0.26, 0.4) };
  return g;
}
function airplane() { // airliner, local +x forward, ~32 m
  const g = new THREE.Group(); const W = "#f2f4f8", B = "#2f6fb8";
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(1.9, 26, 8, 20), new THREE.MeshStandardMaterial({ color: W, roughness: 0.5 })); fus.rotation.z = Math.PI / 2; g.add(fus);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.93, 1.93, 24, 20, 1, true, Math.PI * 0.45, Math.PI * 0.1), new THREE.MeshBasicMaterial({ color: B, side: THREE.DoubleSide })); stripe.rotation.z = Math.PI / 2; g.add(stripe);
  const wingGeo = new THREE.BoxGeometry(5, 0.4, 30); const wing = new THREE.Mesh(wingGeo, new THREE.MeshStandardMaterial({ color: "#dfe3ea", roughness: 0.5 })); wing.position.set(-1, -0.6, 0); g.add(wing);
  const tw = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 11), wing.material); tw.position.set(-13.5, 0.6, 0); g.add(tw);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(4, 6, 0.4), new THREE.MeshStandardMaterial({ color: B, roughness: 0.5 })); fin.position.set(-13, 3.4, 0); fin.rotation.z = -0.35; g.add(fin);
  const engines = []; for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 4, 18), new THREE.MeshStandardMaterial({ color: "#c8ccd4", metalness: 0.4, roughness: 0.4 })); e.rotation.z = Math.PI / 2; e.position.set(0.5, -1.7, s * 6.5); g.add(e); const gl = glow("#ffb070", 3.2, 0.9); gl.position.set(-1.8, -1.7, s * 6.5); g.add(gl); engines.push({ mesh: e, glow: gl, tail: new THREE.Vector3(-2.4, -1.7, s * 6.5) }); }
  for (let k = 0; k < 16; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ color: "#2a3a50", side: THREE.DoubleSide })); w.position.set(9 - k * 1.3, 0.5, 1.92); g.add(w); }
  g.userData = { engines }; return g;
}

export function buildOx(scene) {
  reseed(2026); const O = {};
  scene.fog = new THREE.Fog("#cfe2f0", 60, 320);
  O.dome = skyDome([[0, "#3d8be0"], [0.3, "#6aaee8"], [0.5, "#bfe0f4"], [0.56, "#e8f2f4"], [1, "#d8d4c4"]]); scene.add(O.dome);
  O.hemi = new THREE.HemisphereLight("#cfe6ff", "#8a7a60", 1.1); scene.add(O.hemi);
  const sun = O.sun = new THREE.DirectionalLight("#fff1d8", 3.0); sun.position.set(-18, 30, 22); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  // ground: road, sidewalks, fields
  const road = floor(400, 7, asphaltTex(), 0); road.position.set(60, 0, 3.5); scene.add(road);
  for (let x = -80; x < 200; x += 4) { const d = floor(2, 0.14, null, 0.004); d.material.color.set("#f2f0e6"); d.position.set(x, 0.004, 3.5); scene.add(d); }
  for (const z of [0.25, 6.75]) { const l = floor(400, 0.1, null, 0.004); l.material.color.set("#f2f0e6"); l.position.set(60, 0.004, z); scene.add(l); }
  const swN = mk(new THREE.BoxGeometry(100, SW_Y, 3), "#b9b1a2", { map: pavingTex(), out: false }); at(swN, 5, SW_Y / 2, -1.5); scene.add(swN);
  const curbN = mk(new THREE.BoxGeometry(100, SW_Y + 0.02, 0.16), "#e8e4dc", { out: false }); at(curbN, 5, (SW_Y + 0.02) / 2, -0.04); scene.add(curbN);
  for (let x = -45; x < 55; x += 1.2) { const s = floor(0.6, 0.14, null, SW_Y + 0.025); s.material.color.set((Math.round(x / 1.2) % 2) ? "#e8e4dc" : "#2a2a2a"); s.position.set(x, SW_Y + 0.025, -0.04); scene.add(s); }
  const swS = mk(new THREE.BoxGeometry(100, SW_Y, 2.5), "#b9b1a2", { map: pavingTex(), out: false }); at(swS, 5, SW_Y / 2, 8.25); scene.add(swS);
  const grass = floor(600, 600, ctex(256, 256, (g, W, H) => { g.fillStyle = "#7ea85a"; g.fillRect(0, 0, W, H); for (let i = 0; i < 3000; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,200,.08)" : "rgba(20,60,10,.1)"; g.fillRect(rnd() * W, rnd() * H, 3, 3); } }, 80, 80), -0.01); grass.position.set(60, -0.01, 0); scene.add(grass);
  // ruko row
  const signs = [["APOTEK", "#2f9a4c", "#fff"], ["TOKO MAJU", "#d8402e", "#fff6d0", "SEMBAKO"], ["BENGKEL", "#2a2a30", "#f0b92e", "MOTOR"], ["LAUNDRY", "#3a8ad8", "#fff"], ["FOTOKOPI", "#f0b92e", "#2a2a30"], ["KOPI", "#6a4a30", "#fff6d0", "SEJAK 1998"], ["BAKSO", "#d8402e", "#fff"], ["PULSA", "#c83a8a", "#fff"], ["ROTI", "#f2d0a0", "#6a3a20"], ["MEBEL", "#2f6f7a", "#fff"]];
  let i = 0; for (let x = -22; x < 26; x += 4.8) { scene.add(ruko(x + 2.4, 4.8, i, signs[i % signs.length])); i++; }
  // power poles + cables along the north kerb
  const poles = [-9.5, 6.4, 22];
  for (const x of poles) { scene.add(at(rcyl(0.11, 0.14, 8.2, "#9a9a9a"), x, 4.1, -0.35)); scene.add(at(box(1.6, 0.1, 0.1, "#8a8a8a"), x, 7.6, -0.35)); }
  const cable = (y, z, sag) => { const pts = []; for (let k = 0; k < poles.length - 1; k++) for (let j = 0; j <= 12; j++) { const u = j / 12; pts.push(new THREE.Vector3(poles[k] + (poles[k + 1] - poles[k]) * u, y - sag * 4 * u * (1 - u), z)); } const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.015, 4, false); scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#1d1d22" }))); };
  for (const [y, z] of [[7.6, -1.05], [7.6, 0.35], [7.2, -0.35]]) cable(y, z, 0.7);
  // south side: low wall, trees, houses
  for (let x = -40; x < 60; x += 9) { scene.add(at(tree(1 + rnd() * 0.25), x + rnd() * 3, 0, 10.5 + rnd())); }
  for (let x = -36; x < 50; x += 8.5) { const h = house(5 + rnd() * 1.5, ["#f0e2c0", "#e2ecd8", "#f2d6c4", "#d8e2ec"][Math.floor(rnd() * 4)], ["#b8502e", "#8a3a2a", "#a0603a"][Math.floor(rnd() * 3)]); h.rotation.y = Math.PI; at(h, x, 0, 15 + rnd() * 2, Math.PI); scene.add(h); }
  // east end: fields, palms, the forested hill
  for (let k = 0; k < 40; k++) { const x = 30 + rnd() * 110, z = (rnd() > 0.5 ? -1 : 1) * (8 + rnd() * 40); if (Math.abs(z) < 7) continue; scene.add(at(tree(1.4 + rnd(), ["#3f8a3a", "#4f9a44", "#36783a"][k % 3]), x, 0, z)); }
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#4a7a3a", roughness: 1 })); hill.scale.set(55, 34, 45); hill.position.copy(HILL); scene.add(hill);
  const hill2 = hill.clone(); hill2.scale.set(45, 22, 40); hill2.position.set(175, 0, 50); scene.add(hill2); const hill3 = hill.clone(); hill3.scale.set(50, 26, 40); hill3.position.set(170, 0, -60); scene.add(hill3);
  O.hillTrees = []; for (let k = 0; k < 140; k++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.92; const x = HILL.x + Math.cos(a) * r * 55, z = HILL.z + Math.sin(a) * r * 45; const y = 34 * Math.sqrt(Math.max(0, 1 - r * r)); const c = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 7), new THREE.MeshStandardMaterial({ color: ["#2f6a2c", "#3a7a34", "#275a26"][k % 3], roughness: 1 })); c.position.set(x, y + 1.8, z); scene.add(c); O.hillTrees.push(c); }
  // fire on the hill's west face (toward the town): flame sprites + smoke columns (driven per frame)
  O.flameTex = flameTex(); O.softTex = softTex();
  O.hillFire = []; for (let k = 0; k < 22; k++) { const a = Math.PI * (0.82 + rnd() * 0.36), r = 0.55 + rnd() * 0.35; const x = HILL.x + Math.cos(a) * r * 55, z = HILL.z + Math.sin(a) * r * 45 * 0.6; const y = 34 * Math.sqrt(Math.max(0, 1 - r * r)); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: O.flameTex, color: "#ffffff", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(x - 2, y + 2.5, z); s.userData = { base: s.position.clone(), sc: 5 + rnd() * 4, ph: rnd() * 6 }; scene.add(s); O.hillFire.push(s); }
  // warung cart
  const W = new THREE.Group();
  W.add(at(box(1.3, 0.62, 0.55, "#3a8ad8"), 0, SW_Y + 0.31, -1.925));
  W.add(at(box(1.38, 0.05, 0.62, "#e8e4dc"), 0, SW_Y + 0.645, -1.925));
  const wsign = plane(1.1, 0.3, textTex("WARUNG BU SRI", "#f6f2ea", "#d8402e", 1024, 256, { size: 120 })); at(wsign, 0, SW_Y + 0.38, -1.645); W.add(wsign);
  for (const sx of [-0.62, 0.62]) for (const sz of [-1.68, -2.85]) W.add(at(rcyl(0.025, 0.025, 2.0, "#8a8e96"), sx, SW_Y + 1.0, sz));
  const tarp = box(1.6, 0.04, 1.5, "#2f9a4c"); tarp.rotation.x = -0.12; at(tarp, 0, SW_Y + 2.02, -2.25); W.add(tarp);
  const tarpS = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.18), new THREE.MeshStandardMaterial({ color: "#f6f2ea", side: THREE.DoubleSide })); at(tarpS, 0, SW_Y + 1.98, -1.5); W.add(tarpS);
  // stove + gas tank + wok + jars
  W.add(at(box(0.34, 0.08, 0.26, "#2a2a30"), -0.18, SW_Y + 0.71, -1.95));
  W.add(at(rcyl(0.12, 0.12, 0.36, "#5ab84a"), -0.5, SW_Y + 0.18, -2.35));
  const wok = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#2a2a2e", metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide })); wok.position.set(-0.18, SW_Y + 0.92, -1.95); wok.castShadow = true; W.add(wok);
  const food = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), new THREE.MeshStandardMaterial({ color: "#d8a040" })); food.rotation.x = -Math.PI / 2; food.position.set(-0.18, SW_Y + 0.82, -1.95); W.add(food);
  for (let k = 0; k < 3; k++) W.add(at(rcyl(0.07, 0.07, 0.2, ["#f2e2b0", "#e8c060", "#c87a3a"][k], { opacity: 0.85 }), 0.2 + k * 0.17, SW_Y + 0.77, -1.98));
  W.position.x = -3.6; scene.add(W);
  // stove flame ring (blue gas flame) — local to world coords
  O.stoveFlames = []; for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: O.flameTex, color: "#7ab8ff", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(-3.78 + Math.cos(a) * 0.07, SW_Y + 0.79, -1.95 + Math.sin(a) * 0.07); s.userData = { base: s.position.clone(), ph: k }; s.scale.set(0.05, 0.09, 1); scene.add(s); O.stoveFlames.push(s); }
  O.stoveGlow = glow("#ffb060", 0.5, 0.5); O.stoveGlow.position.set(-3.78, SW_Y + 0.8, -1.95); scene.add(O.stoveGlow);
  // snack packets hanging under the tarp (they puff up when the pressure drops)
  O.snacks = []; const snCols = ["#d8402e", "#f0b92e", "#3a8ad8", "#2f9a4c", "#f08aac", "#f0b92e", "#d8402e"];
  scene.add(at(rcyl(0.006, 0.006, 1.3, "#2a2a2a"), -3.6, SNACKS.y + 0.12, SNACKS.z).rotateZ(Math.PI / 2));
  for (let k = 0; k < 7; k++) { const tex = ctex(64, 96, (g, Wd, Hd) => { g.fillStyle = snCols[k]; g.fillRect(0, 0, Wd, Hd); g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(Wd / 2, Hd / 2, 20, 14, 0, 0, 7); g.fill(); g.fillStyle = "#2a2a2a"; g.font = "bold 13px Arial"; g.textAlign = "center"; g.fillText("KRIPIK", Wd / 2, Hd / 2 + 5); g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(0, 0, Wd, 6); g.fillRect(0, Hd - 6, Wd, 6); });
    const geo = new THREE.SphereGeometry(1, 16, 12); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.1 })); m.castShadow = true; const base = new THREE.Vector3(SNACKS.x0 + (SNACKS.x1 - SNACKS.x0) * k / 6, SNACKS.y, SNACKS.z); m.position.copy(base); m.scale.set(0.065, 0.1, 0.022); m.userData = { base }; scene.add(m); O.snacks.push(m); }
  // cake table + cake + candles
  const T = new THREE.Group(); T.add(at(box(0.62, 0.04, 0.5, "#d8402e"), 0, 0.46, 0)); for (const sx of [-0.27, 0.27]) for (const sz of [-0.2, 0.2]) T.add(at(rcyl(0.02, 0.02, 0.46, "#c83028"), sx, 0.23, sz)); T.position.set(CAKE.x, SW_Y, CAKE.z); scene.add(T);
  scene.add(at(rcyl(0.15, 0.15, 0.015, "#f6f2ea"), CAKE.x, CAKE.y + 0.01, CAKE.z));
  scene.add(at(rcyl(0.12, 0.12, 0.1, "#f6d8e0"), CAKE.x, CAKE.y + 0.065, CAKE.z)); scene.add(at(rcyl(0.123, 0.123, 0.025, "#f08aac"), CAKE.x, CAKE.y + 0.1, CAKE.z));
  O.candles = []; for (let k = 0; k < 3; k++) { const x = CAKE.x - 0.06 + k * 0.06, z = CAKE.z + (k === 1 ? -0.03 : 0.02); scene.add(at(rcyl(0.007, 0.007, 0.07, ["#3a8ad8", "#f0b92e", "#2f9a4c"][k], { out: false }), x, CAKE.y + 0.15, z)); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: O.flameTex, color: "#ffffff", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(x, CAKE.y + 0.205, z); s.scale.set(0.02, 0.04, 1); s.userData = { base: s.position.clone(), ph: k * 2 }; scene.add(s); O.candles.push(s); }
  // vehicles + plane
  O.bike = scooter(); scene.add(O.bike); O.car = car(); scene.add(O.car); O.plane = airplane(); scene.add(O.plane);
  // parked motorbikes in front of shops for density
  for (const x of [8.5, 11.2, -12.4]) { const b = scooter(); b.rotation.y = Math.PI / 2 + 0.2; b.position.set(x, SW_Y, -2.3); scene.add(b); }
  // a few clouds
  for (let k = 0; k < 9; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: O.softTex, color: "#ffffff", transparent: true, opacity: 0.85, depthWrite: false, fog: false })); s.scale.set(26 + rnd() * 24, 9 + rnd() * 6, 1); s.position.set(-60 + rnd() * 220, 48 + rnd() * 26, -60 - rnd() * 80 + (k % 3 === 0 ? 140 : 0)); scene.add(s); }
  // particle pool (smoke wisps, exhaust, breath)
  O.pool = []; for (let k = 0; k < 160; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: O.softTex, color: "#ffffff", transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); O.pool.push(s); }
  return O;
}
