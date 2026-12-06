// OKSIGEN cast (Indonesian street, midday) — four NEW characters, designed from scratch for this video.
// DIKA : young pedestrian. Squarish wide head, tall black curly hair, mustard-yellow tee with a red band, slim + tall.
// BU SRI: warung owner. Round soft face, maroon hijab, terracotta batik blouse, cream apron, short + plump.
// NAYA : little girl at her birthday cake. Small round head, two puff pigtails, striped party hat, pink dress.
// PAK JONO: ojek rider. Long oval head, green helmet with visor, goatee, green rider jacket with reflective stripe.
import { f } from "./char.js";
const J = (s1, s2) => s1 + s2.replace(/^M/, " L") + "Z";

export const dika = {
  name: "Dika", headW: 232, headH: 228, chinTaper: -0.04, chinDrop: 0.02, overlap: 0.13, faceShift: 0,
  torsoProfile: [0.56, 0.7, 0.68, 0.66, 0.7, 0.66], torsoH: 236, leg: 196, stance: 0.12, knee: 0.012,
  skin: "#c98f62", cloth: "#f0b92e", shoe: "#f4f1ea", sole: "#c9c4b8",
  eyes: { style: "ring", rx: 0.07, pr: 0.032, lid: 0.0, sp: 0.16, y: 0.55, browY: 0.41, browLen: 0.18, browT: 0.055, browCol: "#1d1418", mw: 0.16, mt: 0.036, mouthCol: "#5a1e1e" },
  arms: { L: { e: [-0.14, 0.42], h: [-0.1, 0.8], hr: 1.5 }, R: { e: [0.14, 0.42], h: [0.1, 0.8], hr: 1.5 } },
  hairBack: ({ a, b, hx, hy, lwHead, INK, f }) => {
    let s = ""; for (let i = 0; i <= 8; i++) { const t = Math.PI * (1.02 + 0.96 * i / 8); s += `<circle cx="${f(hx + a * 1.02 * Math.cos(t))}" cy="${f(hy - b * 0.1 + b * 1.08 * Math.sin(t))}" r="${f(a * 0.3)}" fill="#1b1416" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}"/>`; }
    return s;
  },
  hairFront: ({ a, b, hx, hy, lwHead, INK, f }) => {
    // tall curly top: rows of curls above the forehead
    let s = `<path d="M${f(hx - a * 1.0)},${f(hy - b * 0.25)} Q${f(hx - a * 1.05)},${f(hy - b * 1.25)} ${f(hx)},${f(hy - b * 1.3)} Q${f(hx + a * 1.05)},${f(hy - b * 1.25)} ${f(hx + a * 1.0)},${f(hy - b * 0.25)} Q${f(hx + a * 0.7)},${f(hy - b * 0.62)} ${f(hx)},${f(hy - b * 0.6)} Q${f(hx - a * 0.7)},${f(hy - b * 0.62)} ${f(hx - a * 1.0)},${f(hy - b * 0.25)}Z" fill="#1b1416" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}"/>`;
    const C = [[-0.78, -0.62], [-0.45, -0.72], [-0.12, -0.74], [0.22, -0.73], [0.55, -0.68], [0.84, -0.55], [-0.62, -1.0], [-0.25, -1.12], [0.12, -1.14], [0.48, -1.05], [0.78, -0.85], [-0.88, -0.8]];
    for (const [x, y] of C) s += `<circle cx="${f(hx + x * a)}" cy="${f(hy + y * b)}" r="${f(a * 0.2)}" fill="#1b1416" stroke="${INK}" stroke-width="${f(lwHead * 0.55)}"/><path d="M${f(hx + x * a - a * 0.08)},${f(hy + y * b - b * 0.02)} q${f(a * 0.06)},${f(-b * 0.08)} ${f(a * 0.14)},${f(0)}" stroke="#4a3a40" stroke-width="${f(lwHead * 0.4)}" fill="none" stroke-linecap="round"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<path d="M${f(hx - 0.02 * W)},${f(hy + 0.02 * H)} q${f(0.035 * W)},${f(0.08 * H)} ${f(0.0)},${f(0.1 * H)}" stroke="#8a5a3a" stroke-width="${f(0.016 * W)}" fill="none" stroke-linecap="round"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f }) => {
    let s = `<path d="M${f(-0.15 * W)},${f(torsoTop - 6)} Q0,${f(torsoTop + 0.1 * torsoH)} ${f(0.15 * W)},${f(torsoTop - 6)}" fill="none" stroke="#b8861a" stroke-width="${f(lwBody * 1.2)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoTop + 0.42 * torsoH)}" width="${f(4 * W)}" height="${f(0.11 * torsoH)}" fill="#d8402e" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.07 * torsoH)}" width="${f(4 * W)}" height="${f(0.12 * torsoH)}" fill="#2f4f7a" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    return s;
  },
};

export const sri = {
  name: "Sri", headW: 248, headH: 236, chinTaper: 0.02, chinDrop: 0.06, overlap: 0.12, faceShift: 0,
  torsoProfile: [0.62, 0.86, 0.96, 1.04, 1.06, 0.96], torsoH: 210, leg: 150, stance: 0.16, knee: 0.01,
  skin: "#d9a57a", cloth: "#c4623c", shoe: "#5a3a2a", sole: "#2a1a12",
  eyes: { style: "solid", sp: 0.15, y: 0.56, browY: 0.44, browLen: 0.15, browT: 0.045, browCol: "#3a2418", mw: 0.15, mt: 0.036, rx: 0.05, pr: 0.026, mouthCol: "#9a3036", lash: true },
  arms: { L: { e: [-0.22, 0.4], h: [-0.1, 0.76], hr: 1.6 }, R: { e: [0.22, 0.4], h: [0.1, 0.76], hr: 1.6 } },
  hairBack: ({ a, b, hx, hy, spline, lwHead, INK, f }) => {
    // hijab drape: wide rounded shape falling over the shoulders
    const pts = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * (1.0 + i / 14); pts.push([hx + a * 1.2 * Math.cos(t), hy + b * 1.16 * Math.sin(t)]); }
    pts.push([hx + a * 1.3, hy + b * 0.6], [hx + a * 1.15, hy + b * 1.45], [hx, hy + b * 1.62], [hx - a * 1.15, hy + b * 1.45], [hx - a * 1.3, hy + b * 0.6]);
    return `<path d="${spline(pts, true)}" fill="#7a1f2e" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
  },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // hijab front: frames the face oval, covers forehead, ears and chin sides
    const outer = spline([ph(rad(100), 1.22), ph(rad(140), 1.22), ph(rad(180), 1.2), ph(rad(225), 1.2), ph(rad(270), 1.2), ph(rad(315), 1.2), ph(rad(0), 1.2), ph(rad(40), 1.22), ph(rad(80), 1.22)], false);
    const inner = spline([ph(rad(80), 1.0), ph(rad(40), 0.86), ph(rad(0), 0.8), ph(rad(320), 0.8), ph(rad(270), 0.74), ph(rad(220), 0.8), ph(rad(180), 0.8), ph(rad(140), 0.86), ph(rad(100), 1.0)], false);
    let s = `<path d="${J(outer, inner)}" fill="#8e2838" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`;
    s += `<path d="${spline([ph(rad(150), 0.92), ph(rad(210), 0.93), ph(rad(270), 0.87), ph(rad(330), 0.93), ph(rad(30), 0.92)], false)}" fill="none" stroke="#b84a5a" stroke-width="${f(lwHead * 0.5)}" opacity="0.8"/>`;
    s += `<circle cx="${f(hx + a * 0.72)}" cy="${f(hy + b * 0.92)}" r="${f(a * 0.07)}" fill="#e8c860" stroke="${INK}" stroke-width="${f(lwHead * 0.4)}"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<circle cx="${f(hx - 0.24 * W)}" cy="${f(hy + 0.14 * H)}" r="${f(0.05 * W)}" fill="#e87a6a" opacity="0.4"/><circle cx="${f(hx + 0.24 * W)}" cy="${f(hy + 0.14 * H)}" r="${f(0.05 * W)}" fill="#e87a6a" opacity="0.4"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f }) => {
    let s = "";
    for (let i = -4; i <= 4; i++) for (let j = 0; j < 6; j++) s += `<path d="M${f(i * 0.16 * W)},${f(torsoTop + (0.12 + j * 0.16) * torsoH)} l${f(0.04 * W)},${f(0.04 * W)} l${f(-0.04 * W)},${f(0.04 * W)} l${f(-0.04 * W)},${f(-0.04 * W)}Z" fill="#e8b860" opacity="0.75"/>`;
    s += `<path d="M${f(-0.34 * W)},${f(torsoTop + 0.48 * torsoH)} L${f(0.34 * W)},${f(torsoTop + 0.48 * torsoH)} L${f(0.5 * W)},${f(torsoBottom + 20)} L${f(-0.5 * W)},${f(torsoBottom + 20)}Z" fill="#efe4c8" stroke="${INK}" stroke-width="${f(lwBody * 0.7)}" stroke-linejoin="round"/>`;
    s += `<rect x="${f(-0.14 * W)}" y="${f(torsoTop + 0.66 * torsoH)}" width="${f(0.28 * W)}" height="${f(0.13 * torsoH)}" rx="4" fill="#e2d4b2" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    return s;
  },
};

export const naya = {
  name: "Naya", headW: 214, headH: 206, chinTaper: 0.06, chinDrop: 0.02, overlap: 0.12, faceShift: 0,
  torsoProfile: [0.5, 0.6, 0.62, 0.72, 0.92, 0.98], torsoH: 140, leg: 104, stance: 0.12, knee: 0.01,
  skin: "#e3b08a", cloth: "#f08aac", shoe: "#d8404a", sole: "#8a2028",
  eyes: { style: "ring", rx: 0.082, pr: 0.036, lid: 0.0, sp: 0.16, y: 0.57, browY: 0.42, browLen: 0.13, browT: 0.035, browCol: "#3a2418", mw: 0.13, mt: 0.036, mouthCol: "#8a2a34", lash: true },
  arms: { L: { e: [-0.14, 0.32], h: [-0.08, 0.58], hr: 1.4 }, R: { e: [0.14, 0.32], h: [0.08, 0.58], hr: 1.4 } },
  hairBack: ({ a, b, hx, hy, lwHead, INK, f }) => {
    let s = ""; for (const q of [-1, 1]) s += `<circle cx="${f(hx + q * a * 1.12)}" cy="${f(hy - b * 0.55)}" r="${f(a * 0.4)}" fill="#2a1a14" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}"/><circle cx="${f(hx + q * a * 0.86)}" cy="${f(hy - b * 0.62)}" r="${f(a * 0.1)}" fill="#f6d040" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}"/>`;
    return s;
  },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    const outer = spline([ph(rad(170), 1.06), ph(rad(220), 1.08), ph(rad(270), 1.08), ph(rad(320), 1.08), ph(rad(10), 1.06)], false);
    const fringe = [[hx + a * 1.04, hy - b * 0.0], [hx + a * 0.75, hy - b * 0.42], [hx + a * 0.35, hy - b * 0.36], [hx, hy - b * 0.46], [hx - a * 0.35, hy - b * 0.36], [hx - a * 0.75, hy - b * 0.42], [hx - a * 1.04, hy - b * 0.0]];
    return `<path d="${J(outer, spline(fringe, false))}" fill="#2a1a14" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
  },
  hairOver: ({ a, b, hx, hy, lwHead, INK, f }) => {
    // striped party hat, slightly tilted
    const x0 = hx + a * 0.15, y0 = hy - b * 0.98, h = b * 1.0, w = a * 0.5;
    let s = `<g transform="rotate(12,${f(x0)},${f(y0)})"><path d="M${f(x0 - w)},${f(y0)} L${f(x0)},${f(y0 - h)} L${f(x0 + w)},${f(y0)}Z" fill="#3a8ad8" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>`;
    for (const k of [0.3, 0.6]) s += `<path d="M${f(x0 - w * (1 - k))},${f(y0 - h * k)} L${f(x0 + w * (1 - k))},${f(y0 - h * k)}" stroke="#f6d040" stroke-width="${f(lwHead * 1.1)}"/>`;
    s += `<circle cx="${f(x0)}" cy="${f(y0 - h)}" r="${f(a * 0.12)}" fill="#f05a7a" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}"/></g>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<circle cx="${f(hx - 0.26 * W)}" cy="${f(hy + 0.14 * H)}" r="${f(0.055 * W)}" fill="#f07a8a" opacity="0.5"/><circle cx="${f(hx + 0.26 * W)}" cy="${f(hy + 0.14 * H)}" r="${f(0.055 * W)}" fill="#f07a8a" opacity="0.5"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f }) => {
    let s = ""; for (const q of [-1, 1]) s += `<path d="M0,${f(torsoTop)} Q${f(q * 0.2 * W)},${f(torsoTop)} ${f(q * 0.22 * W)},${f(torsoTop + 0.16 * torsoH)} Q${f(q * 0.08 * W)},${f(torsoTop + 0.2 * torsoH)} 0,${f(torsoTop + 0.08 * torsoH)}Z" fill="#fff4f6" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    for (let i = -5; i <= 5; i++) s += `<circle cx="${f(i * 0.12 * W)}" cy="${f(torsoTop + 0.72 * torsoH)}" r="${f(0.03 * W)}" fill="#fff4f6" opacity="0.85"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoTop + 0.46 * torsoH)}" width="${f(4 * W)}" height="${f(0.08 * torsoH)}" fill="#d85a8a"/>`;
    return s;
  },
};

export const jono = {
  name: "Jono", headW: 214, headH: 270, chinTaper: 0.18, chinDrop: 0.05, overlap: 0.13, faceShift: 0,
  torsoProfile: [0.64, 0.84, 0.86, 0.84, 0.86, 0.8], torsoH: 236, leg: 172, stance: 0.15, knee: 0.012,
  skin: "#b77c52", cloth: "#2f9a4c", shoe: "#2a2420", sole: "#141010",
  eyes: { style: "solid", sp: 0.14, y: 0.57, browY: 0.46, browLen: 0.17, browT: 0.06, browCol: "#2a1a14", mw: 0.15, mt: 0.036, rx: 0.05, pr: 0.026, mouthCol: "#4a1a18",
    mustache: ({ mx, my, W, INK }) => `<path d="M${f(mx - 0.06 * W)},${f(my + 0.06 * W)} Q${f(mx)},${f(my + 0.2 * W)} ${f(mx + 0.06 * W)},${f(my + 0.06 * W)}Z" fill="#2a1a14" stroke="${INK}" stroke-width="${f(0.012 * W)}"/>` },
  arms: { L: { e: [-0.2, 0.42], h: [-0.1, 0.8], hr: 1.6 }, R: { e: [0.2, 0.42], h: [0.1, 0.8], hr: 1.6 } },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // half-face helmet: green dome, white stripe, smoked visor flipped up
    const dome = spline([ph(rad(175), 1.12), ph(rad(205), 1.16), ph(rad(240), 1.16), ph(rad(270), 1.16), ph(rad(300), 1.16), ph(rad(335), 1.16), ph(rad(5), 1.12)], false);
    const rim = spline([ph(rad(5), 1.12), [hx + a * 0.8, hy - b * 0.26], [hx, hy - b * 0.36], [hx - a * 0.8, hy - b * 0.26], ph(rad(175), 1.12)], false);
    let s = `<path d="${J(dome, rim)}" fill="#2a9a4a" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(hx - a * 0.1)},${f(hy - b * 1.15)} Q${f(hx - a * 0.12)},${f(hy - b * 0.7)} ${f(hx - a * 0.1)},${f(hy - b * 0.36)} L${f(hx + a * 0.1)},${f(hy - b * 0.36)} Q${f(hx + a * 0.12)},${f(hy - b * 0.7)} ${f(hx + a * 0.1)},${f(hy - b * 1.15)}Z" fill="#f2f2ea" stroke="${INK}" stroke-width="${f(lwHead * 0.4)}"/>`;
    s += `<path d="M${f(hx - a * 1.0)},${f(hy - b * 0.5)} Q${f(hx)},${f(hy - b * 0.78)} ${f(hx + a * 1.0)},${f(hy - b * 0.5)} L${f(hx + a * 0.95)},${f(hy - b * 0.34)} Q${f(hx)},${f(hy - b * 0.58)} ${f(hx - a * 0.95)},${f(hy - b * 0.34)}Z" fill="#3a3a48" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" opacity="0.92"/>`;
    for (const q of [-1, 1]) s += `<path d="M${f(hx + q * a * 0.98)},${f(hy - b * 0.2)} Q${f(hx + q * a * 1.04)},${f(hy + b * 0.5)} ${f(hx + q * a * 0.5)},${f(hy + b * 0.92)}" fill="none" stroke="#1d1418" stroke-width="${f(lwHead * 0.5)}"/>`;
    return s;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f }) => {
    let s = `<path d="M0,${f(torsoTop)} V${f(torsoBottom)}" stroke="#1d5a2c" stroke-width="${f(lwBody * 0.9)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoTop + 0.36 * torsoH)}" width="${f(4 * W)}" height="${f(0.07 * torsoH)}" fill="#e8f0e0" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    s += `<rect x="${f(0.12 * W)}" y="${f(torsoTop + 0.14 * torsoH)}" width="${f(0.18 * W)}" height="${f(0.1 * torsoH)}" rx="3" fill="#1d5a2c" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    s += `<path d="M${f(-0.16 * W)},${f(torsoTop - 4)} L0,${f(torsoTop + 0.08 * torsoH)} L${f(0.16 * W)},${f(torsoTop - 4)}" fill="#246f3a" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    return s;
  },
};
export const CAST = { dika, sri, naya, jono };
