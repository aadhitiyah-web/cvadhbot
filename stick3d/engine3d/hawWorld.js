// HAWTHORNE world: 1920s brick factory at night (exterior) + illumination test room + control-group room.
// LAYOUT (metres, y up). Facade outer face z=0, thickness 0.4 (z -0.4..0). Ground y=0 inside and out.
//   Test room: x -6..6, z -9..-0.4, ceiling 4.2. Window holes in facade: cx -3.6 / 0 / 3.6, y 1.0..3.3, w 1.7 (camera passes the cx=0 one).
//   Bench: top y 1.0, x -2.2..2.2, z -4.575..-3.825. Workers stand at z -4.85 (x -0.85 Ruth, +0.85 Otto).
//   Right wall x=6: rheostat panel (knob at KNOB), production chart board centre z -5.0, y 2.1.
//   Back wall z -9 (thickness 0.25): interior window cx -2.5, y 1.05..2.9, w 3.6 -> control room x -6..1.5, z -15..-9.25.
//   Back wall props: clock (x 2.2, y 3.15), break sign (x 2.2, y 2.25), calendar (x 3.9, y 2.2).
//   Left wall x=-6: chalkboard (z -5.2), brass plaque PLAQUE (z -2.4, y 2.25) with its own spotlight.
import { THREE, box, sph, rcyl, tor, at, grp, ctex, plane, textTex, tileTex, brickTex, plasterTex, plankTex, cobbleTex, glow, shaft, floor, skyDome, skylineTex, reseed, rnd, mk } from "./lib.js";

export const CEIL = 4.2, BENCH_Y = 0.64, BENCH = { x0: -2.2, x1: 2.2, z0: -4.575, z1: -3.825 };
export const WORK_Z = -4.85, RUTH_X = -0.85, OTTO_X = 0.85;
export const KNOB = new THREE.Vector3(5.78, 1.17, -1.8);
export const CHART = { x: 5.94, y: 2.1, z: -5.0, w: 2.4, h: 1.7 };
export const CLOCK = { x: 2.2, y: 3.15, z: -8.97 }, SIGN = { x: 2.2, y: 2.25, z: -8.97 }, CAL = { x: 3.9, y: 2.2, z: -8.97 };
export const IWIN = { cx: -2.5, y0: 1.05, w: 3.6, h: 1.85 };
export const PLAQUE = { x: -5.94, y: 2.25, z: -2.4 };
export const COUNTER = new THREE.Vector3(1.95, 0.64, -3.95);
export const CTRL = { z: -12.0, wz: -12.7, maeX: -3.2, lenX: -1.8 };

function extrudeWall(w, h, holes, depth) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  for (const [cx, y0, hw, hh] of holes) { const p = new THREE.Path(); p.moveTo(cx - hw / 2, y0); p.lineTo(cx - hw / 2, y0 + hh); p.lineTo(cx + hw / 2, y0 + hh); p.lineTo(cx + hw / 2, y0); p.closePath(); s.holes.push(p); }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
}
const C = (c) => "#" + new THREE.Color(c).getHexString();
function wallTex(top, bottom, rail, rx, ry) { // two-tone plaster with wainscot rail (docu: cream over sage-teal)
  return ctex(256, 512, (g, W, H) => { g.fillStyle = top; g.fillRect(0, 0, W, H * 0.62); g.fillStyle = bottom; g.fillRect(0, H * 0.62, W, H); g.fillStyle = rail; g.fillRect(0, H * 0.6, W, 14); g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(0, H * 0.6, W, 4);
    for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(40,30,20,.06)"; g.fillRect(rnd() * W, rnd() * H, 3, 3); }
    for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(90,70,40,.05)"; g.fillRect(rnd() * W, 0, 18 + rnd() * 30, H); } }, rx, ry);
}
function partsTex(seed) { reseed(seed); return ctex(128, 64, (g, W, H) => { g.fillStyle = "#3a2c22"; g.fillRect(0, 0, W, H); for (let i = 0; i < 160; i++) { g.fillStyle = ["#d9a640", "#c7c7cf", "#b8322f", "#2a2a2a", "#e0c070"][Math.floor(rnd() * 5)]; g.beginPath(); g.arc(rnd() * W, rnd() * H, 2 + rnd() * 3, 0, 7); g.fill(); } }); }

export function chartDraw(g, W, H, pts, prog) { // production chart: paper, grid, rising line. pts=[[week,value],...], prog 0..1 on last segment
  g.fillStyle = "#efe4c8"; g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(60,110,120,.35)"; g.lineWidth = 2;
  const x0 = 120, x1 = W - 40, y0 = H - 90, y1 = 120; for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10; g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y0); g.stroke(); } for (let i = 0; i <= 6; i++) { const y = y0 + (y1 - y0) * i / 6; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
  g.strokeStyle = "#2a2a30"; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y1 - 10); g.lineTo(x0, y0); g.lineTo(x1 + 10, y0); g.stroke();
  g.fillStyle = "#2a2a30"; g.font = "bold 54px Georgia, serif"; g.textAlign = "left"; g.fillText("PRODUKSI RELAI", 40, 70); g.font = "26px Georgia, serif"; g.fillText("per minggu", W - 210, 70);
  g.font = "24px Georgia, serif"; g.textAlign = "right"; for (let i = 0; i <= 6; i++) g.fillText(String(90 + i * 5), x0 - 12, y0 + (y1 - y0) * i / 6 + 8);
  const X = (w) => x0 + (x1 - x0) * w / 10, Y = (v) => y0 + (y1 - y0) * (v - 90) / 30;
  if (pts.length) { g.strokeStyle = "#b8322f"; g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(X(pts[0][0]), Y(pts[0][1]));
    for (let i = 1; i < pts.length; i++) { const u = i === pts.length - 1 ? prog : 1; const a = pts[i - 1], b = pts[i]; g.lineTo(X(a[0] + (b[0] - a[0]) * u), Y(a[1] + (b[1] - a[1]) * u)); } g.stroke();
    g.fillStyle = "#b8322f"; for (let i = 0; i < pts.length; i++) { if (i === pts.length - 1 && prog < 1) break; g.beginPath(); g.arc(X(pts[i][0]), Y(pts[i][1]), 12, 0, 7); g.fill(); } }
}
export function counterDraw(g, W, H, n) { g.fillStyle = "#1b1a1e"; g.fillRect(0, 0, W, H); const s = String(Math.floor(n)).padStart(5, "0"); for (let i = 0; i < 5; i++) { const x = 8 + i * (W - 16) / 5; g.fillStyle = "#f2ead6"; g.fillRect(x + 4, 8, (W - 16) / 5 - 8, H - 16); g.fillStyle = "#1b1a1e"; g.font = `bold ${H * 0.66}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s[i], x + (W - 16) / 10, H / 2 + 3); } }
export function clipDraw(g, W, H, k, check) { // clipboard paper: k = writing progress 0..1 (lines), check 0..1 final checkmark
  g.fillStyle = "#f6f0de"; g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(60,110,160,.4)"; g.lineWidth = 2; for (let y = 120; y < H; y += 44) { g.beginPath(); g.moveTo(20, y); g.lineTo(W - 20, y); g.stroke(); }
  g.fillStyle = "#1e2a44"; g.font = "bold 34px Georgia, serif"; g.textAlign = "left"; g.fillText("CATATAN PENGAMATAN", 26, 76);
  g.font = "italic 30px Georgia, serif"; const lines = ["Ruth: 52 relai — fokus", "Otto: 49 relai — cepat", "lampu: tak berpengaruh?", "mereka melirik ke sini..."];
  const nL = Math.min(lines.length, Math.floor(k * lines.length * 1.0001)); for (let i = 0; i < nL; i++) g.fillText(lines[i], 30, 150 + i * 44);
  if (check > 0) { g.fillStyle = "#b8322f"; g.font = "bold 40px Georgia, serif"; g.fillText("ANDA:", 30, 150 + 4 * 44 + 34); g.fillText("duduk lebih tegak", 30, 150 + 5 * 44 + 40); g.strokeStyle = "#b8322f"; g.lineWidth = 10; g.lineCap = "round"; const u = Math.min(1, check); g.beginPath(); const ax = W - 110, ay = 150 + 5 * 44 + 10; g.moveTo(ax, ay); if (u < 0.4) g.lineTo(ax + 26 * u / 0.4, ay + 26 * u / 0.4); else { g.lineTo(ax + 26, ay + 26); g.lineTo(ax + 26 + 44 * (u - 0.4) / 0.6, ay + 26 - 64 * (u - 0.4) / 0.6); } g.stroke(); g.strokeRect(W - 106, ay - 24, 92, 70); }
}

export function buildHaw(scene) {
  reseed(1924); const H = { lamps: [], winGlow: [], dust: null };
  scene.fog = new THREE.Fog("#1a2430", 40, 220);
  H.dome = skyDome([[0, "#060b18"], [0.42, "#10203a"], [0.64, "#23405a"], [0.82, "#4a6274"], [1, "#8a8c86"]], true); scene.add(H.dome);
  H.hemi = new THREE.HemisphereLight("#9fb8c8", "#2a2620", 0.55); scene.add(H.hemi);
  // moon: high in front of the facade, shining INTO the room through the windows (real light patches)
  const moon = H.moon = new THREE.DirectionalLight("#a9c4ff", 2.2); moon.position.set(-14, 22, 26); moon.target.position.set(0, 0, -4); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  const sc = moon.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 5; sc.far = 80; moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.03; scene.add(moon, moon.target);
  const md = new THREE.Mesh(new THREE.CircleGeometry(5, 48), new THREE.MeshBasicMaterial({ color: 0xfff1d0, fog: false })); md.position.set(-40, 62, 90); md.lookAt(0, 4, 0); scene.add(md); const mh = glow(0xbfd0ff, 40, 0.5); mh.position.copy(md.position); scene.add(mh);
  H.moonDisc = md;

  // ---------------- EXTERIOR
  scene.add(at(floor(400, 400, plasterTex("#1c1f22", 60, 60, 0.04)), 0, -0.02, 0));
  scene.add(at(floor(60, 14, cobbleTex("#4a4a50", "#3c3c44", "#1c1c22", 20, 5)), 0, 0.0, 12));
  scene.add(at(box(44, 0.16, 3.2, "#6a655c", { r: 0.02 }), 0, 0.08, 1.6)); // sidewalk
  const brick = brickTex("#8a3b2a", "#7a3324", "#4a2a22", 1, 1); brick.repeat.set(1 / 1.2, 1 / 0.6);
  const brickM = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.92 });
  const holes = [[-3.6, 1.0, 1.7, 2.3], [0, 1.0, 1.7, 2.3], [3.6, 1.0, 1.7, 2.3]];
  const fac = new THREE.Mesh(extrudeWall(40, 9, holes, 0.4), brickM); fac.position.set(0, 0, -0.4); fac.castShadow = true; fac.receiveShadow = true; scene.add(fac);
  // block behind the facade
  const blk = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.95 });
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9, 18), blk); w.position.set(sx * 20, 4.5, -9.4); w.castShadow = true; scene.add(w); }
  scene.add(at(box(40.6, 0.5, 18.6, "#3a3230", { r: 0.05 }), 0, 9.1, -9.3));
  scene.add(at(box(41, 0.45, 0.7, "#c9b48a", { r: 0.05 }), 0, 9.0, 0.1)); // cornice
  scene.add(at(box(41, 0.3, 0.6, "#c9b48a", { r: 0.05 }), 0, 3.85, 0.15)); // string course
  for (const x of [-20, -12, 12, 20]) scene.add(at(box(0.7, 9.2, 0.6, "#7a3324", { r: 0.04 }), x, 4.6, 0.1)); // pilasters
  // window frames (room windows: open sash, frame only, NO mullion on the camera window)
  const frame = (x, y0, w, h, mull) => { const g = grp(); const c = "#d8cfb8"; g.add(at(box(w + 0.18, 0.12, 0.5, c), x, y0 - 0.06, -0.15), at(box(w + 0.18, 0.12, 0.3, c), x, y0 + h + 0.06, -0.15), at(box(0.1, h, 0.3, c), x - w / 2 - 0.05, y0 + h / 2, -0.15), at(box(0.1, h, 0.3, c), x + w / 2 + 0.05, y0 + h / 2, -0.15)); g.add(at(box(w + 0.4, 0.14, 0.6, "#c9b48a"), x, y0 - 0.14, 0.05)); if (mull) g.add(at(box(0.06, h, 0.06, c), x, y0 + h / 2, -0.2), at(box(w, 0.06, 0.06, c), x, y0 + h * 0.55, -0.2)); scene.add(g); };
  for (const [x, , w, h] of holes) frame(x, 1.0, w, h, x !== 0);
  // other windows: lit panes (emissive), ground + upper floor
  const paneTex = ctex(64, 128, (g, W, Hh) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#2a1c14"; g.fillRect(W / 2 - 3, 0, 6, Hh); g.fillRect(0, Hh * 0.55, W, 6); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(4, 4, W / 2 - 10, Hh * 0.5); });
  const pane = (x, y, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: paneTex, emissive: "#ffb85a", emissiveMap: paneTex, emissiveIntensity: k, color: "#20160e" })); m.position.set(x, y, 0.02); scene.add(m); frame(x, y - h / 2, w, h, false); return m; };
  for (const x of [-16.2, -9.6, -7.2, 7.2, 9.6, 16.2]) pane(x, 2.15, 1.7, 2.3, rnd() < 0.5 ? 0.9 : 0.25);
  for (const x of [-16.2, -9.6, -7.2, -3.6, 0, 3.6, 7.2, 9.6, 16.2]) pane(x, 6.4, 1.7, 2.1, rnd() < 0.55 ? 0.8 : 0.15);
  // sign
  const signT = textTex("HAWTHORNE WORKS", "#1d2a2c", "#f2dfa8", 1024, 128, { size: 84, border: "#c9a54a", bw: 10, round: 8 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.2), new THREE.MeshStandardMaterial({ map: signT, emissive: "#ffffff", emissiveMap: signT, emissiveIntensity: 0.55 })); sign.position.set(0, 4.55, 0.06); scene.add(sign);
  scene.add(at(box(9.9, 1.4, 0.1, "#2a2420"), 0, 4.55, 0.0));
  for (const x of [-4.2, 0, 4.2]) { const l = at(rcyl(0.08, 0.16, 0.14, "#2a2a2a"), x, 5.35, 0.45); scene.add(l); const gl = glow(0xffd28a, 1.4, 0.8); gl.position.set(x, 5.25, 0.5); scene.add(gl); }
  const sl = new THREE.SpotLight("#ffd9a0", 60, 14, 0.7, 0.6); sl.position.set(0, 6.5, 3.5); sl.target.position.set(0, 4.4, 0); scene.add(sl, sl.target);
  scene.add(at(plane(1.2, 0.45, textTex("EST. 1905", null, "#d8c9a0", 256, 96, { size: 56 }), { transparent: true }), 7.0, 4.55, 0.06));
  // chimney + smoke, water tower on roof
  const chim = rcyl(0.9, 1.15, 16, "#7a3324", { map: null }); chim.position.set(9, 8 + 9.3, -7); scene.add(chim); scene.add(at(tor(0.95, 0.12, "#3a2a22"), 9, 25.2, -7, 0, Math.PI / 2));
  H.smoke = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: (H._gt ??= ctex(64, 64, (g, W) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(200,200,210,.55)"); r.addColorStop(1, "rgba(200,200,210,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })), transparent: true, depthWrite: false, opacity: 0.5 })); scene.add(s); H.smoke.push(s); }
  const wt = grp(); wt.position.set(-5, 9.35, -6); scene.add(wt); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) wt.add(at(box(0.16, 3.2, 0.16, "#3a2e26"), a * 1.0, 1.6, b * 1.0)); wt.add(at(rcyl(1.5, 1.5, 2.2, "#6e4a30"), 0, 4.3, 0), at(rcyl(0.05, 1.7, 0.9, "#4a3426"), 0, 5.85, 0)); for (const y of [3.5, 4.3, 5.1]) wt.add(at(tor(1.52, 0.04, "#2a2420"), 0, y, 0, 0, Math.PI / 2));
  // street: lamps, a parked delivery truck silhouette (generic), skyline
  for (const x of [-8, 8]) { const p = grp(); p.position.set(x, 0, 3.6); p.add(at(rcyl(0.07, 0.1, 4.2, "#1e2426"), 0, 2.1, 0), at(rcyl(0.18, 0.06, 0.3, "#1e2426"), 0, 4.35, 0)); const b = sph(0.16, "#fff0c8", { emissive: "#ffd28a", ei: 2, out: false }); b.position.set(0, 4.15, 0); p.add(b); const gl = glow(0xffd28a, 2.6, 0.7); gl.position.set(0, 4.15, 0); p.add(gl); scene.add(p); const L = new THREE.PointLight("#ffcf8a", 12, 9, 1.6); L.position.set(x, 4.0, 3.6); scene.add(L); }
  { const tr = grp(); tr.position.set(-11.5, 0, 7.5); tr.rotation.y = 0.04; tr.add(at(box(3.4, 1.7, 1.8, "#2f4a46"), 0.4, 1.35, 0), at(box(1.4, 1.2, 1.7, "#24302e"), -1.8, 1.1, 0), at(box(1.2, 0.5, 1.6, "#2f4a46"), -3.0, 0.8, 0)); for (const [x, z] of [[-2.6, 0.85], [-2.6, -0.85], [1.4, 0.85], [1.4, -0.85]]) tr.add(at(tor(0.32, 0.12, "#121212"), x, 0.42, z)); tr.add(at(plane(2.4, 0.6, textTex("RELAI & KABEL", null, "#e8d8a8", 512, 128, { size: 64 }), { transparent: true }), 0.4, 1.5, 0.91)); scene.add(tr); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(260, 60), new THREE.MeshBasicMaterial({ map: skylineTex(2048, 512, { sky: [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0)"]], layers: [{ color: "#18222e", base: 1.0, minW: 30, maxW: 90, minH: 80, maxH: 260, gap: 20, windows: 0.18, lit: "#e8b860" }, { color: "#202c38", base: 1.0, minW: 40, maxW: 110, minH: 40, maxH: 150, gap: 40, windows: 0.25, lit: "#ffcf7a" }] }), transparent: true, fog: false })); sky.position.set(0, 28, -110); scene.add(sky);

  // ---------------- TEST ROOM
  const planks = plankTex("#6b4a30", "#5c3f28", "#2e1e14", 4, 4); scene.add(at(floor(12, 8.6, planks), 0, 0.01, -4.7));
  const wl = wallTex("#e6dcc0", "#5f8a84", "#3e5e5a", 3, 1);
  const wallM = (rx) => { const t = wl.clone(); t.needsUpdate = true; t.repeat.set(rx, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); };
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(8.6, CEIL), wallM(2.2)); w.position.set(-6, CEIL / 2, -4.7); w.rotation.y = Math.PI / 2; w.receiveShadow = true; scene.add(w); }
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(8.6, CEIL), wallM(2.2)); w.position.set(6, CEIL / 2, -4.7); w.rotation.y = -Math.PI / 2; w.receiveShadow = true; scene.add(w); }
  { const t = wl.clone(); t.needsUpdate = true; t.repeat.set(1 / 4.2, 1 / CEIL); const bw = new THREE.Mesh(extrudeWall(12, CEIL, [[IWIN.cx, IWIN.y0, IWIN.w, IWIN.h]], 0.25), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); bw.position.set(0, 0, -9.25); bw.receiveShadow = true; bw.castShadow = true; scene.add(bw); }
  // interior window frame + glass (transparent; audit ignores)
  { const x = IWIN.cx, y0 = IWIN.y0, w = IWIN.w, h = IWIN.h, c = "#5a3e2a"; scene.add(at(box(w + 0.2, 0.12, 0.4, c), x, y0 - 0.06, -9.1), at(box(w + 0.2, 0.12, 0.34, c), x, y0 + h + 0.06, -9.12), at(box(0.1, h, 0.34, c), x - w / 2 - 0.05, y0 + h / 2, -9.12), at(box(0.1, h, 0.34, c), x + w / 2 + 0.05, y0 + h / 2, -9.12));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: "#cfe6e8", transparent: true, opacity: 0.12, roughness: 0.1, depthWrite: false })); gl.position.set(x, y0 + h / 2, -9.12); scene.add(gl);
    scene.add(at(plane(1.3, 0.26, textTex("KELOMPOK PEMBANDING", "#2a3a3a", "#e8dcb8", 512, 100, { size: 40, round: 6 })), x, y0 + h + 0.32, -8.98)); }
  // ceiling + beams + pipe
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(12, 8.8), new THREE.MeshStandardMaterial({ map: plasterTex("#d8ccb0", 3, 2, 0.05), roughness: 1 })); c.rotation.x = Math.PI / 2; c.position.set(0, CEIL, -4.7); scene.add(c); for (const z of [-1.6, -3.8, -6.0, -8.2]) scene.add(at(box(12, 0.26, 0.3, "#5c4030"), 0, CEIL - 0.13, z)); scene.add(at(rcyl(0.06, 0.06, 8.6, "#6a6a6e"), -5.6, CEIL - 0.35, -4.7, 0, Math.PI / 2)); }
  // radiators under windows
  for (const x of [-3.6, 3.6]) { const r = grp(); r.position.set(x, 0, -0.7); for (let i = 0; i < 9; i++) r.add(at(rcyl(0.05, 0.05, 0.62, "#8a8678"), -0.48 + i * 0.12, 0.42, 0)); r.add(at(box(1.15, 0.06, 0.14, "#7a766a"), 0, 0.12, 0)); scene.add(r); }
  // BENCH
  { const g = grp(); g.add(at(box(4.4, 0.08, 0.75, "#8a6240", { r: 0.02 }), 0, BENCH_Y - 0.04, -4.2)); for (const [x, z] of [[-2.1, -3.9], [2.1, -3.9], [-2.1, -4.5], [2.1, -4.5]]) g.add(at(box(0.08, BENCH_Y - 0.08, 0.08, "#5c3f28"), x, (BENCH_Y - 0.08) / 2, z)); g.add(at(box(4.2, 0.05, 0.6, "#6b4a30"), 0, 0.28, -4.2)); g.add(at(box(4.4, 0.08, 0.05, "#7a5638"), 0, BENCH_Y + 0.04, -4.56));
    for (const [x, s] of [[-1.55, 3], [-0.15, 5], [0.15, 9], [1.55, 11]]) { const tr = box(0.42, 0.06, 0.26, "#4a3a2c", { r: 0.01 }); tr.position.set(x, BENCH_Y + 0.03, -4.05); g.add(tr); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.22), new THREE.MeshStandardMaterial({ map: partsTex(s) })); p.rotation.x = -Math.PI / 2; p.position.set(x, BENCH_Y + 0.065, -4.05); g.add(p); }
    // finished relays (little boxes with coils) in a crate on the bench, chute + counter on the right end
    for (let i = 0; i < 7; i++) { const r = grp(); r.add(at(box(0.07, 0.05, 0.05, "#2a2a30", { r: 0.005, out: false }), 0, 0.025, 0), at(rcyl(0.018, 0.018, 0.04, "#c98a3a", { out: false }), 0, 0.07, 0)); r.position.set(-2.0 + (i % 4) * 0.09, BENCH_Y + 0.01, -3.95 - Math.floor(i / 4) * 0.08); g.add(r); }
    g.add(at(box(0.36, 0.12, 0.28, "#6a4a30", { r: 0.01 }), 1.95, BENCH_Y + 0.06, -4.35));
    g.add(at(box(0.3, 0.2, 0.16, "#2e2c30", { r: 0.02 }), COUNTER.x, BENCH_Y + 0.1, COUNTER.z - 0.02)); scene.add(g); }
  H.counterCanvas = document.createElement("canvas"); H.counterCanvas.width = 320; H.counterCanvas.height = 96; H.counterTex = new THREE.CanvasTexture(H.counterCanvas); H.counterTex.colorSpace = THREE.SRGBColorSpace;
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.078), new THREE.MeshBasicMaterial({ map: H.counterTex })); m.position.set(COUNTER.x, BENCH_Y + 0.11, COUNTER.z + 0.065); scene.add(m); H.counterMesh = m; scene.add(at(plane(0.24, 0.05, textTex("TERHITUNG", null, "#e8dcb8", 256, 56, { size: 34 }), { transparent: true, basic: true }), COUNTER.x, BENCH_Y + 0.175, COUNTER.z + 0.065)); }
  // stools pushed under the bench front (unused: the test was done standing), crates on floor
  for (const x of [-1.6, 1.4]) { const s = grp(); s.position.set(x, 0, -3.4); s.add(at(rcyl(0.17, 0.17, 0.05, "#7a5638"), 0, 0.62, 0)); for (const a of [0, 2.1, 4.2]) s.add(at(box(0.04, 0.62, 0.04, "#5c3f28"), Math.cos(a) * 0.12, 0.31, Math.sin(a) * 0.12)); scene.add(s); }
  for (const [x, z, r] of [[-4.6, -7.6, 0.2], [-4.0, -8.2, -0.1], [-4.4, -8.3, 0.4]]) { const c = box(0.6, 0.45, 0.5, "#9a7a50", { r: 0.02 }); c.position.set(x, 0.225 + (x === -4.4 ? 0.45 : 0), z); c.rotation.y = r; scene.add(c); scene.add(at(plane(0.4, 0.14, textTex("RELAI", null, "#3a2a1a", 256, 80, { size: 52 }), { transparent: true }), x, 0.3 + (x === -4.4 ? 0.45 : 0), z + 0.26, r)); }
  // PENDANT LAMPS (3) + light rig
  for (const x of [-1.5, 0, 1.5]) { const g = grp(); g.position.set(x, 0, -4.2); g.add(at(rcyl(0.008, 0.008, CEIL - 3.45, "#151515", { out: false }), 0, (CEIL + 3.45) / 2, 0));
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.05 + 0.27 * Math.pow(u, 1.4), -0.22 * u)); } const shade = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: "#2f5a50", roughness: 0.5, side: THREE.DoubleSide })); shade.position.y = 3.5; g.add(shade);
    const inner = new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p.x * 0.97, p.y)), 32), new THREE.MeshBasicMaterial({ color: "#fff4d8", side: THREE.BackSide })); inner.position.y = 3.5; g.add(inner);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: "#fff2c8" })); bulb.position.y = 3.35; g.add(bulb); const gl = glow(0xffd890, 0.9, 0.8); gl.position.y = 3.3; g.add(gl);
    scene.add(g); H.lamps.push({ inner, bulb, gl }); }
  H.lampSpot = new THREE.SpotLight("#ffe2a8", 40, 9, 1.05, 0.7, 1.4); H.lampSpot.position.set(0, 3.3, -4.2); H.lampSpot.target.position.set(0, 0.8, -4.0); H.lampSpot.castShadow = true; H.lampSpot.shadow.mapSize.set(1024, 1024); H.lampSpot.shadow.bias = -0.0006; scene.add(H.lampSpot, H.lampSpot.target);
  H.lampFill = [new THREE.PointLight("#ffd9a0", 8, 12, 1.5), new THREE.PointLight("#ffd9a0", 8, 12, 1.5)]; H.lampFill[0].position.set(-3.5, 3.0, -4.0); H.lampFill[1].position.set(3.5, 3.0, -3.0); scene.add(...H.lampFill);
  // moon shafts through the windows
  H.shafts = []; for (const x of [-3.6, 0, 3.6]) { const s = shaft(0x9fbfff, 1.5, 5.5, 0.07); s.position.set(x, 3.2, -0.5); s.rotation.x = -0.75; s.rotation.z = 0.25; scene.add(s); H.shafts.push(s); }
  // RHEOSTAT PANEL on the right wall (dial faces -x)
  { const g = grp(); g.position.set(5.93, 0, KNOB.z); g.add(at(box(0.08, 0.95, 0.75, "#4a3426", { r: 0.02 }), 0, 1.32, 0), at(box(0.04, 0.7, 0.55, "#2a2a2e", { r: 0.02 }), -0.06, 1.32, 0));
    const dt = ctex(256, 256, (c, W) => { c.fillStyle = "#e9dcbc"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = "#2a2420"; c.lineWidth = 6; c.stroke(); c.font = "bold 22px Georgia"; c.textAlign = "center"; c.fillStyle = "#2a2420"; for (let i = 0; i <= 6; i++) { const a = -2.3 + i * 4.6 / 6; c.save(); c.translate(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); c.fillText(String(i * 5), 0, 8); c.restore(); c.beginPath(); c.moveTo(128 + Math.sin(a) * 118, 128 - Math.cos(a) * 118); c.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); c.stroke(); } c.font = "bold 20px Georgia"; c.fillText("LILIN-KAKI", 128, 176); c.fillStyle = "#b8322f"; c.beginPath(); c.arc(128 + Math.sin(-2.3) * 70, 128 - Math.cos(-2.3) * 70, 6, 0, 7); c.fill(); });
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.17, 48), new THREE.MeshStandardMaterial({ map: dt, roughness: 0.5 })); dial.rotation.y = -Math.PI / 2; dial.position.set(-0.085, KNOB.y, 0); g.add(dial);
    const bez = tor(0.175, 0.016, "#c9a54a"); bez.rotation.y = Math.PI / 2; bez.position.set(-0.085, KNOB.y, 0); g.add(bez);
    const knob = grp(); knob.position.set(-0.12, KNOB.y, 0); const kb = rcyl(0.032, 0.04, 0.05, "#1a1614"); kb.rotation.z = Math.PI / 2; knob.add(kb); knob.add(at(box(0.012, 0.1, 0.012, "#c9a54a", { out: false }), -0.028, 0.05, 0)); g.add(knob); H.knob = knob;
    g.add(at(plane(0.5, 0.1, textTex("PENGATUR CAHAYA", null, "#e8dcb8", 512, 96, { size: 46 }), { transparent: true }), -0.09, 1.7, 0, -Math.PI / 2));
    for (const y of [0.92, 1.0]) g.add(at(sph(0.012, y === 0.92 ? "#b8322f" : "#3a8a4a", { emissive: y === 0.92 ? "#ff3020" : "#30ff60", ei: 1.2, out: false }), -0.09, y, 0.2));
    g.add(at(rcyl(0.02, 0.02, 2.4, "#3a3a3a"), -0.02, 2.95, 0)); scene.add(g); }
  // CHART BOARD (canvas updated per state)
  H.chartCanvas = document.createElement("canvas"); H.chartCanvas.width = 1024; H.chartCanvas.height = 720; H.chartTex = new THREE.CanvasTexture(H.chartCanvas); H.chartTex.colorSpace = THREE.SRGBColorSpace; H.chartTex.anisotropy = 8;
  { const g = grp(); g.position.set(CHART.x, CHART.y, CHART.z); g.rotation.y = -Math.PI / 2; g.add(at(box(CHART.w + 0.16, CHART.h + 0.16, 0.06, "#5a3e2a"), 0, 0, -0.03)); const m = new THREE.Mesh(new THREE.PlaneGeometry(CHART.w, CHART.h), new THREE.MeshStandardMaterial({ map: H.chartTex, roughness: 0.9 })); m.position.z = 0.005; g.add(m); g.add(at(box(0.6, 0.04, 0.08, "#3a2a1e"), 0.6, -CHART.h / 2 - 0.1, 0.04)); g.add(at(rcyl(0.008, 0.008, 0.16, "#c9a54a", { out: false }), 0.5, -CHART.h / 2 - 0.06, 0.06, 0, 0, Math.PI / 2)); scene.add(g); }
  // researcher desk (front right) + desk lamp + papers + light meter box
  { const g = grp(); g.position.set(4.6, 0, -0.95); g.add(at(box(1.3, 0.06, 0.6, "#6b4a30"), 0, 0.78, 0)); for (const [x, z] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]]) g.add(at(box(0.05, 0.76, 0.05, "#4a3020"), x, 0.38, z)); g.add(at(box(0.36, 0.01, 0.26, "#f2ead6", { out: false }), -0.2, 0.815, 0.02, 0.2), at(box(0.3, 0.01, 0.22, "#e8dcbc", { out: false }), -0.15, 0.825, -0.05, -0.1)); g.add(at(box(0.22, 0.16, 0.18, "#2a2a30", { r: 0.02 }), 0.35, 0.89, 0)); g.add(at(rcyl(0.05, 0.05, 0.01, "#e9dcbc", { out: false }), 0.35, 0.92, 0.09, 0, Math.PI / 2)); g.add(at(rcyl(0.07, 0.09, 0.03, "#2f5a50"), -0.45, 0.83, -0.15), at(rcyl(0.012, 0.012, 0.4, "#2f5a50", { out: false }), -0.45, 1.03, -0.15), at(rcyl(0.04, 0.12, 0.12, "#2f5a50"), -0.4, 1.22, -0.1, 0, 0, -0.5)); const dg = glow(0xffd890, 0.5, 0.6); dg.position.set(-0.36, 1.16, -0.08); g.add(dg); scene.add(g); }
  // light meter on a tripod, left of the bench
  { const g = grp(); g.position.set(-2.9, 0, -3.5); for (const a of [0.3, 2.4, 4.5]) g.add(at(box(0.03, 1.2, 0.03, "#3a2a1e"), Math.cos(a) * 0.18, 0.58, Math.sin(a) * 0.18, 0, Math.sin(a) * 0.15, -Math.cos(a) * 0.15)); g.add(at(box(0.28, 0.2, 0.16, "#2a2a30", { r: 0.02 }), 0, 1.25, 0)); g.add(at(rcyl(0.06, 0.06, 0.012, "#e9dcbc", { out: false }), 0, 1.25, 0.085, 0, Math.PI / 2)); g.add(at(rcyl(0.05, 0.03, 0.1, "#c9a54a"), 0, 1.4, 0)); scene.add(g); }
  // back-wall props: clock, break sign (3 states), calendar
  { const dt = ctex(512, 512, (c) => { const k = 256; c.fillStyle = "#f2e8cc"; c.beginPath(); c.arc(k, k, 250, 0, 7); c.fill(); c.strokeStyle = "#1e1c22"; c.lineWidth = 8; c.stroke(); for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, b = i % 5 === 0; c.lineWidth = b ? 7 : 3; c.beginPath(); c.moveTo(k + Math.sin(a) * 236, k - Math.cos(a) * 236); c.lineTo(k + Math.sin(a) * (b ? 206 : 222), k - Math.cos(a) * (b ? 206 : 222)); c.stroke(); } c.fillStyle = "#1e1c22"; c.font = "bold 50px Georgia"; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), k + Math.sin(a) * 170, k - Math.cos(a) * 170); } c.font = "22px Georgia"; c.fillText("JAM PABRIK", k, k + 90); });
    const F = grp(); F.position.set(CLOCK.x, CLOCK.y, CLOCK.z + 0.06); F.add(at(rcyl(0.36, 0.36, 0.08, "#4a3020"), 0, 0, -0.03, 0, Math.PI / 2)); const d = new THREE.Mesh(new THREE.CircleGeometry(0.32, 48), new THREE.MeshStandardMaterial({ map: dt, roughness: 0.6 })); d.position.z = 0.015; F.add(d);
    const hand = (L, w, c, z) => { const g = grp(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, L, 0.008), new THREE.MeshStandardMaterial({ color: c })); m.position.y = L / 2 - 0.03; g.add(m); g.position.z = z; F.add(g); return g; };
    H.clock = { h: hand(0.17, 0.024, "#1a1820", 0.025), m: hand(0.25, 0.016, "#1a1820", 0.032), s: hand(0.27, 0.006, "#b8322f", 0.04) }; F.add(at(sph(0.018, "#c9a54a", { out: false }), 0, 0, 0.045)); scene.add(F); }
  H.signTex = [textTex("ISTIRAHAT\n15 MENIT", "#2f4d52", "#f2e6c4", 512, 256, { size: 70, border: "#c9a54a", bw: 10 }), textTex("ISTIRAHAT\n+15 MENIT", "#3a6a4a", "#f6ecc8", 512, 256, { size: 70, border: "#c9a54a", bw: 10 }), textTex("TANPA\nISTIRAHAT", "#7a2a26", "#f6ecc8", 512, 256, { size: 70, border: "#c9a54a", bw: 10 })];
  { const g = grp(); g.position.set(SIGN.x, SIGN.y, SIGN.z + 0.05); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshStandardMaterial({ map: H.signTex[0] })); g.add(m); g.add(at(box(0.86, 0.46, 0.03, "#4a3020"), 0, 0, -0.02)); H.sign = g; H.signMesh = m; scene.add(g); scene.add(at(rcyl(0.01, 0.01, 0.4, "#2a2a2a", { out: false }), SIGN.x, SIGN.y + 0.36, SIGN.z + 0.04)); }
  { const ct = ctex(256, 340, (c, W, Hh) => { c.fillStyle = "#f4ecd6"; c.fillRect(0, 0, W, Hh); c.fillStyle = "#b8322f"; c.fillRect(0, 0, W, 84); c.fillStyle = "#fff"; c.font = "bold 46px Georgia"; c.textAlign = "center"; c.fillText("1924", W / 2, 58); c.fillStyle = "#2a2420"; c.font = "bold 30px Georgia"; c.fillText("NOVEMBER", W / 2, 122); c.font = "20px Georgia"; for (let i = 0; i < 30; i++) c.fillText(String(i + 1), 26 + (i % 7) * 34, 160 + Math.floor(i / 7) * 36); c.strokeStyle = "#b8322f"; c.lineWidth = 3; c.beginPath(); c.arc(26 + 3 * 34, 160 + 2 * 36 - 7, 16, 0, 7); c.stroke(); });
    scene.add(at(plane(0.5, 0.66, ct), CAL.x, CAL.y, CAL.z + 0.03)); scene.add(at(box(0.54, 0.05, 0.03, "#3a2a1e"), CAL.x, CAL.y + 0.35, CAL.z + 0.02)); }
  // left wall: chalkboard, shelf, filing cabinet, coat rack; brass plaque with its own spot
  { const ch = ctex(1024, 512, (c, W, Hh) => { c.fillStyle = "#24362f"; c.fillRect(0, 0, W, Hh); c.strokeStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 30; i++) { c.lineWidth = 20 + rnd() * 30; c.beginPath(); c.moveTo(rnd() * W, rnd() * Hh); c.lineTo(rnd() * W, rnd() * Hh); c.stroke(); } c.fillStyle = "rgba(240,236,220,.85)"; c.font = "italic 48px Georgia"; c.fillText("Uji Penerangan — Ruang Relai", 40, 80); c.font = "40px Georgia"; ["Mg 1: 24 lilin-kaki → 100", "Mg 2: 46 lilin-kaki → 104", "Mg 3: 10 lilin-kaki → 108", "Mg 4:  3 lilin-kaki → 111"].forEach((s, i) => c.fillText(s, 60, 170 + i * 72)); c.font = "bold 60px Georgia"; c.fillText("?", 900, 430); });
    const g = grp(); g.position.set(-5.93, 2.1, -5.4); g.rotation.y = Math.PI / 2; g.add(at(box(2.9, 1.5, 0.06, "#6b4a30"), 0, 0, -0.03)); g.add(at(plane(2.75, 1.35, ch), 0, 0, 0.005)); g.add(at(box(2.8, 0.05, 0.1, "#6b4a30"), 0, -0.77, 0.05)); scene.add(g); }
  { const g = grp(); g.position.set(-5.7, 0, -7.6); g.add(at(box(0.5, 1.3, 0.6, "#5a6a62", { r: 0.02 }), 0, 0.65, 0)); for (const y of [0.3, 0.72, 1.12]) g.add(at(box(0.04, 0.03, 0.2, "#c9a54a", { out: false }), 0.26, y, 0)); scene.add(g); }
  { const g = grp(); g.position.set(-5.75, 0, -1.2); g.add(at(rcyl(0.03, 0.03, 1.8, "#3a2a1e"), 0, 0.9, 0), at(rcyl(0.2, 0.22, 0.04, "#3a2a1e"), 0, 0.02, 0)); g.add(at(rcyl(0.15, 0.17, 0.1, "#3a3a44"), 0.05, 1.85, 0), at(rcyl(0.24, 0.24, 0.015, "#3a3a44"), 0.05, 1.8, 0)); g.add(at(box(0.36, 0.7, 0.12, "#6a5a48", { r: 0.04 }), 0.1, 1.35, 0.05, 0, 0, 0.15)); scene.add(g); }
  { const g = grp(); g.position.set(-5.85, 0, -3.6); g.add(at(box(0.3, 0.04, 1.2, "#5c3f28"), 0, 3.1, 0)); for (let i = 0; i < 5; i++) g.add(at(box(0.22, 0.3 + rnd() * 0.12, 0.08, ["#8a3b2a", "#2f5a50", "#c9a54a", "#3a4a6a"][i % 4], { r: 0.01 }), 0.02, 3.27, -0.45 + i * 0.12)); g.add(at(box(0.26, 0.2, 0.3, "#9a7a50", { r: 0.02 }), 0, 3.22, 0.35)); scene.add(g); }
  { const pt = ctex(512, 256, (c, W, Hh) => { const gr = c.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, "#e8c870"); gr.addColorStop(0.5, "#b8903a"); gr.addColorStop(1, "#8a6a2a"); c.fillStyle = gr; c.fillRect(0, 0, W, Hh); c.strokeStyle = "#5a4218"; c.lineWidth = 10; c.strokeRect(12, 12, W - 24, Hh - 24); c.fillStyle = "#3a2a10"; c.font = "bold 74px Georgia"; c.textAlign = "center"; c.fillText("EFEK", W / 2, 106); c.fillText("HAWTHORNE", W / 2, 190); c.font = "22px Georgia"; c.fillText("diamati 1924 – 1932", W / 2, 228); });
    const g = grp(); g.position.set(PLAQUE.x, PLAQUE.y, PLAQUE.z); g.rotation.y = Math.PI / 2; g.add(at(box(1.0, 0.56, 0.05, "#3a2a1a"), 0, 0, -0.025)); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.46), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.3, metalness: 0.65, color: "#ffffff" })); m.position.z = 0.006; g.add(m); H.plaqueMat = m.material; scene.add(g);
    H.plaqueSpot = new THREE.SpotLight("#ffe2a8", 0, 5, 0.32, 0.5, 1.2); H.plaqueSpot.position.set(-4.4, 3.9, -2.0); H.plaqueSpot.target.position.set(PLAQUE.x, PLAQUE.y, PLAQUE.z); scene.add(H.plaqueSpot, H.plaqueSpot.target);
    H.plaqueGlint = glow(0xfff0c0, 0.5, 0); H.plaqueGlint.position.set(PLAQUE.x + 0.03, PLAQUE.y + 0.12, PLAQUE.z - 0.3); scene.add(H.plaqueGlint); }
  // water cooler (front left)
  { const g = grp(); g.position.set(-5.4, 0, -0.95); g.add(at(box(0.36, 0.95, 0.36, "#d8d2c0", { r: 0.03 }), 0, 0.475, 0)); g.add(at(rcyl(0.15, 0.15, 0.42, "#9cc8d0", { opacity: 0.55, out: false }), 0, 1.2, 0)); g.add(at(box(0.05, 0.05, 0.06, "#3a3a3a", { out: false }), 0, 0.75, 0.2)); scene.add(g); }
  // ---------------- CONTROL ROOM (behind the glass) — its lamp is never touched
  scene.add(at(floor(7.5, 5.75, plankTex("#6b4a30", "#5c3f28", "#2e1e14", 2.5, 2)), -2.25, 0.01, -12.12));
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(7.5, CEIL), wallM(2)); w.position.set(-2.25, CEIL / 2, -15); w.receiveShadow = true; scene.add(w); const l = new THREE.Mesh(new THREE.PlaneGeometry(5.75, CEIL), wallM(1.5)); l.position.set(1.5, CEIL / 2, -12.12); l.rotation.y = -Math.PI / 2; scene.add(l); const c = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 5.75), new THREE.MeshStandardMaterial({ color: "#d0c4a8" })); c.rotation.x = Math.PI / 2; c.position.set(-2.25, CEIL, -12.12); scene.add(c); }
  { const g = grp(); g.add(at(box(3.4, 0.08, 0.7, "#8a6240", { r: 0.02 }), -2.5, BENCH_Y - 0.04, CTRL.z)); for (const [x, z] of [[-4.1, -11.7], [-0.9, -11.7], [-4.1, -12.3], [-0.9, -12.3]]) g.add(at(box(0.08, BENCH_Y - 0.08, 0.08, "#5c3f28"), x, (BENCH_Y - 0.08) / 2, z)); g.add(at(box(3.4, 0.08, 0.05, "#7a5638"), -2.5, BENCH_Y + 0.04, CTRL.z - 0.34)); for (const [x, s] of [[-3.0, 21], [-2.0, 23]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.22), new THREE.MeshStandardMaterial({ map: partsTex(s) })); p.rotation.x = -Math.PI / 2; p.position.set(x, BENCH_Y + 0.01, CTRL.z + 0.12); g.add(p); } scene.add(g);
    const lp = grp(); lp.position.set(-2.5, 0, CTRL.z); lp.add(at(rcyl(0.008, 0.008, 0.75, "#151515", { out: false }), 0, CEIL - 0.37, 0)); const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.05 + 0.27 * Math.pow(u, 1.4), -0.22 * u)); } const sh = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), new THREE.MeshStandardMaterial({ color: "#2f5a50", side: THREE.DoubleSide })); sh.position.y = 3.45; lp.add(sh); const gl = glow(0xffd890, 0.9, 0.85); gl.position.y = 3.28; lp.add(gl); scene.add(lp);
    const L = new THREE.PointLight("#ffd9a0", 14, 9, 1.4); L.position.set(-2.5, 3.1, CTRL.z); scene.add(L);
    scene.add(at(box(0.3, 1.8, 1.2, "#5c3f28"), 1.3, 0.9, -13.8)); for (let i = 0; i < 4; i++) scene.add(at(box(0.24, 0.24, 0.3, "#9a7a50", { r: 0.02 }), 1.25, 0.3 + i * 0.45, -13.6 + (i % 2) * 0.3)); }
  // dust motes in the lamp light (docu feel)
  { const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (rnd() - 0.5) * 7; pos[i * 3 + 1] = 0.6 + rnd() * 3.2; pos[i * 3 + 2] = -8.2 + rnd() * 7.4; } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); H.dust = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffe8b8", size: 0.018, transparent: true, opacity: 0.55, depthWrite: false })); H.dustBase = pos.slice(); scene.add(H.dust); }
  return H;
}
