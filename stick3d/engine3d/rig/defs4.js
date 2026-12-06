// HAWTHORNE cast (1920s factory test room) — five NEW characters, designed from scratch for this video.
// RUTH  : relay assembler. Long-oval head, finger-wave dark bob, cream blouse, teal apron, red lipstick, slim.
// OTTO  : relay assembler. Wide round jowly head, tweed flat cap, walrus moustache, rolled shirt + suspenders, stocky.
// DR. VOSS (researcher): tall egg head, bald crown + grey side tufts, round wire glasses, white lab coat, red bow tie.
// Extras (control room): MAE (round face, polka headscarf, navy dress) and LEN (lanky, slick side part, olive vest).
import { INK, lighten, darken, spline, f } from "./char.js";
const J = (s1, s2) => s1 + s2.replace(/^M/, " L") + "Z";

const ruthHair = "#3a2418";
export const ruth = {
  name: "Ruth", headW: 222, headH: 248, chinTaper: 0.14, chinDrop: 0.03, overlap: 0.14, faceShift: 0,
  torsoProfile: [0.52, 0.66, 0.66, 0.68, 0.84, 0.96], torsoH: 214, leg: 168, stance: 0.12, knee: 0.01,
  skin: "#f0cba6", cloth: "#eadfc6", shoe: "#4a2a1c", sole: "#2a1810",
  eyes: { style: "ring", rx: 0.064, pr: 0.03, lid: 0.12, sp: 0.15, y: 0.56, browY: 0.43, browLen: 0.15, browT: 0.035, browCol: "#2a1810", mw: 0.13, mt: 0.04, mouthCol: "#b0303c", lash: true },
  arms: { L: { e: [-0.18, 0.4], h: [-0.08, 0.78], hr: 1.4 }, R: { e: [0.18, 0.4], h: [0.08, 0.78], hr: 1.4 } },
  hairBack: ({ a, b, hx, hy, spline, lwHead, INK, f }) => {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = Math.PI * (1.0 + i / 16); pts.push([hx + a * 1.16 * Math.cos(t), hy - b * 0.05 + b * 1.12 * Math.sin(t)]); }
    pts.push([hx + a * 1.18, hy + b * 0.42], [hx + a * 0.9, hy + b * 0.62], [hx - a * 0.9, hy + b * 0.62], [hx - a * 1.18, hy + b * 0.42]);
    return `<path d="${spline(pts, true)}" fill="${ruthHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
  },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // side part on the left, sculpted finger waves sweeping right, curl ends at the jaw
    const outer = spline([ph(rad(160), 1.12), ph(rad(190), 1.14), ph(rad(225), 1.16), ph(rad(270), 1.16), ph(rad(315), 1.15), ph(rad(350), 1.12), ph(rad(18), 1.1)], false);
    const line = [[hx + a * 1.06, hy + b * 0.3], [hx + a * 0.86, hy - b * 0.1], [hx + a * 0.4, hy - b * 0.36], [hx - a * 0.25, hy - b * 0.46], [hx - a * 0.75, hy - b * 0.2], [hx - a * 1.06, hy + b * 0.28]];
    let s = `<path d="${J(outer, spline(line, false))}" fill="${ruthHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < 3; i++) { const y = hy - b * (0.78 - i * 0.2); s += `<path d="M${f(hx - a * 0.7)},${f(y + b * 0.1)} Q${f(hx - a * 0.2)},${f(y - b * 0.12)} ${f(hx + a * 0.2)},${f(y + b * 0.02)} T${f(hx + a * 0.95)},${f(y + b * 0.06)}" fill="none" stroke="#6b4530" stroke-width="${f(lwHead * 0.55)}" stroke-linecap="round" opacity="0.8"/>`; }
    for (const s2 of [-1, 1]) s += `<circle cx="${f(hx + s2 * a * 1.02)}" cy="${f(hy + b * 0.36)}" r="${f(a * 0.13)}" fill="${ruthHair}" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<circle cx="${f(hx - 0.25 * W)}" cy="${f(hy + 0.12 * H)}" r="${f(0.045 * W)}" fill="#f08a8a" opacity="0.45"/><circle cx="${f(hx + 0.25 * W)}" cy="${f(hy + 0.12 * H)}" r="${f(0.045 * W)}" fill="#f08a8a" opacity="0.45"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten }) => {
    let s = "";
    // peter-pan collar
    for (const s2 of [-1, 1]) s += `<path d="M0,${f(torsoTop + 0.02 * torsoH)} Q${f(s2 * 0.2 * W)},${f(torsoTop + 0.02 * torsoH)} ${f(s2 * 0.22 * W)},${f(torsoTop + 0.12 * torsoH)} Q${f(s2 * 0.1 * W)},${f(torsoTop + 0.16 * torsoH)} 0,${f(torsoTop + 0.06 * torsoH)}Z" fill="#2f4d52" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    // teal apron with bib, pocket and waist tie
    s += `<path d="M${f(-0.2 * W)},${f(torsoTop + 0.2 * torsoH)} L${f(0.2 * W)},${f(torsoTop + 0.2 * torsoH)} L${f(0.24 * W)},${f(torsoTop + 0.55 * torsoH)} L${f(0.5 * W)},${f(torsoBottom + 20)} L${f(-0.5 * W)},${f(torsoBottom + 20)} L${f(-0.24 * W)},${f(torsoTop + 0.55 * torsoH)}Z" fill="#4f8a86" stroke="${INK}" stroke-width="${f(lwBody * 0.7)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(-0.6 * W)},${f(torsoTop + 0.57 * torsoH)} H${f(0.6 * W)}" stroke="#2f5a57" stroke-width="${f(0.05 * W)}"/>`;
    s += `<rect x="${f(-0.12 * W)}" y="${f(torsoTop + 0.68 * torsoH)}" width="${f(0.24 * W)}" height="${f(0.14 * torsoH)}" rx="4" fill="#5e9b96" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.2 * W)},${f(torsoTop + 0.2 * torsoH)} L${f(s2 * 0.16 * W)},${f(torsoTop - 4)}" stroke="#2f5a57" stroke-width="${f(0.04 * W)}"/>`;
    for (const k of [0.3, 0.42]) s += `<circle cx="0" cy="${f(torsoTop + k * torsoH)}" r="${f(0.022 * W)}" fill="#f6efe0" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    return s;
  },
};

export const otto = {
  name: "Otto", headW: 264, headH: 230, chinTaper: -0.08, chinDrop: 0.07, overlap: 0.12, faceShift: 0,
  torsoProfile: [0.72, 0.94, 1.02, 1.04, 0.96, 0.78], torsoH: 226, leg: 166, stance: 0.18, knee: 0.012,
  skin: "#c88d63", cloth: "#d8cba8", shoe: "#2b1d14", sole: "#140d08",
  eyes: { style: "solid", sp: 0.17, y: 0.52, browY: 0.39, browLen: 0.19, browT: 0.07, browCol: "#3b2a1e", mw: 0.18, mt: 0.04, rx: 0.05, pr: 0.026, mouthCol: "#5a2020",
    mustache: ({ mx, my, W, INK }) => `<path d="M${f(mx)},${f(my - 0.07 * W)} Q${f(mx - 0.12 * W)},${f(my - 0.1 * W)} ${f(mx - 0.22 * W)},${f(my + 0.01 * W)} Q${f(mx - 0.12 * W)},${f(my - 0.02 * W)} ${f(mx)},${f(my - 0.03 * W)} Q${f(mx + 0.12 * W)},${f(my - 0.02 * W)} ${f(mx + 0.22 * W)},${f(my + 0.01 * W)} Q${f(mx + 0.12 * W)},${f(my - 0.1 * W)} ${f(mx)},${f(my - 0.07 * W)}Z" fill="#5a3a24" stroke="${INK}" stroke-width="${f(0.016 * W)}" stroke-linejoin="round"/>` },
  arms: { L: { e: [-0.26, 0.4], h: [-0.12, 0.76], hr: 1.7 }, R: { e: [0.26, 0.4], h: [0.12, 0.76], hr: 1.7 } },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    const side = (s) => `<path d="M${f(hx + s * a * 1.0)},${f(hy - b * 0.25)} L${f(hx + s * a * 0.99)},${f(hy + b * 0.05)} L${f(hx + s * a * 0.88)},${f(hy + b * 0.02)} L${f(hx + s * a * 0.86)},${f(hy - b * 0.25)}Z" fill="#4a3424" stroke="${INK}" stroke-width="${f(lwHead * 0.45)}"/>`;
    // tweed flat cap: soft crown leaning forward + short brim, button on top
    const crown = spline([[hx - a * 1.08, hy - b * 0.28], [hx - a * 0.95, hy - b * 0.8], [hx - a * 0.3, hy - b * 1.12], [hx + a * 0.5, hy - b * 1.08], [hx + a * 1.12, hy - b * 0.7], [hx + a * 1.14, hy - b * 0.34]], false);
    const brim = spline([[hx + a * 1.14, hy - b * 0.34], [hx + a * 0.4, hy - b * 0.2], [hx - a * 0.4, hy - b * 0.2], [hx - a * 1.08, hy - b * 0.28]], false);
    let s = side(-1) + side(1) + `<path d="${J(crown, brim)}" fill="#7a6a55" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
    for (let i = -3; i <= 3; i++) s += `<path d="M${f(hx + i * a * 0.26)},${f(hy - b * 1.0 + Math.abs(i) * b * 0.06)} l${f(a * 0.05)},${f(b * 0.62 - Math.abs(i) * b * 0.06)}" stroke="#5c4e3c" stroke-width="${f(lwHead * 0.3)}" opacity="0.6"/>`;
    s += `<path d="M${f(hx - a * 0.95)},${f(hy - b * 0.27)} Q${f(hx)},${f(hy - b * 0.02)} ${f(hx + a * 1.15)},${f(hy - b * 0.33)} L${f(hx + a * 1.2)},${f(hy - b * 0.22)} Q${f(hx)},${f(hy + b * 0.1)} ${f(hx - a * 1.0)},${f(hy - b * 0.17)}Z" fill="#5f513f" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}" stroke-linejoin="round"/>`;
    s += `<circle cx="${f(hx - a * 0.1)}" cy="${f(hy - b * 1.1)}" r="${f(a * 0.08)}" fill="#5f513f" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<path d="M${f(hx - 0.02 * W)},${f(hy + 0.0 * H)} q${f(0.04 * W)},${f(0.09 * H)} ${f(0.0 * W)},${f(0.12 * H)}" stroke="#9a5f3c" stroke-width="${f(0.016 * W)}" fill="none" stroke-linecap="round"/><circle cx="${f(hx + 0.3 * W)}" cy="${f(hy + 0.1 * H)}" r="${f(0.05 * W)}" fill="#e07a5a" opacity="0.35"/><circle cx="${f(hx - 0.3 * W)}" cy="${f(hy + 0.1 * H)}" r="${f(0.05 * W)}" fill="#e07a5a" opacity="0.35"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f }) => {
    let s = `<path d="M${f(-0.16 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.14 * torsoH)} L${f(0.16 * W)},${f(torsoTop - 6)}Z" fill="#c8b994" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    s += `<path d="M0,${f(torsoTop + 0.14 * torsoH)} V${f(torsoBottom)}" stroke="#a89a78" stroke-width="${f(lwBody * 0.7)}"/>`;
    for (const k of [0.3, 0.48, 0.66]) s += `<circle cx="${f(0.03 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.02 * W)}" fill="#efe6cf" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.3 * W)},${f(torsoTop - 6)} L${f(s2 * 0.22 * W)},${f(torsoBottom)}" stroke="#5a2e22" stroke-width="${f(0.06 * W)}"/><rect x="${f(s2 * 0.225 * W - 0.04 * W)}" y="${f(torsoTop + 0.62 * torsoH)}" width="${f(0.08 * W)}" height="${f(0.06 * torsoH)}" fill="#c9a54a" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.1 * torsoH)}" width="${f(4 * W)}" height="${f(0.2 * torsoH)}" fill="#4b4136" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    s += `<rect x="${f(0.12 * W)}" y="${f(torsoTop + 0.24 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.12 * torsoH)}" rx="3" fill="#cdbf9b" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/><path d="M${f(0.16 * W)},${f(torsoTop + 0.24 * torsoH)} v${f(-0.06 * torsoH)}" stroke="#7a6a3a" stroke-width="${f(0.02 * W)}"/>`;
    return s;
  },
};

export const voss = {
  name: "Voss", headW: 206, headH: 292, chinTaper: 0.22, chinDrop: 0.04, overlap: 0.13, faceShift: 0.02,
  torsoProfile: [0.54, 0.68, 0.72, 0.76, 0.82, 0.8], torsoH: 300, leg: 214, stance: 0.13, knee: -0.01,
  skin: "#f2d4b6", cloth: "#f1eee6", shoe: "#18131a", sole: "#0c0a0d",
  eyes: { style: "solid", sp: 0.14, y: 0.55, browY: 0.42, browLen: 0.2, browT: 0.07, browCol: "#8f8f96", mw: 0.13, mt: 0.034, rx: 0.05, pr: 0.026, mouthCol: "#6a2a2a" },
  glasses: { color: "#7a6a3a" },
  arms: { L: { e: [-0.2, 0.42], h: [-0.1, 0.82], hr: 1.4 }, R: { e: [0.2, 0.42], h: [0.1, 0.82], hr: 1.4 } },
  hairFront: ({ a, b, hx, hy, lwHead, INK, f }) => {
    const tuft = (s) => `<path d="M${f(hx + s * a * 0.98)},${f(hy - b * 0.4)} Q${f(hx + s * a * 1.3)},${f(hy - b * 0.34)} ${f(hx + s * a * 1.22)},${f(hy - b * 0.16)} Q${f(hx + s * a * 1.34)},${f(hy - b * 0.06)} ${f(hx + s * a * 1.14)},${f(hy + b * 0.06)} Q${f(hx + s * a * 1.2)},${f(hy + b * 0.16)} ${f(hx + s * a * 0.97)},${f(hy + b * 0.14)}Z" fill="#a9a9b2" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" stroke-linejoin="round"/>`;
    return tuft(-1) + tuft(1) + `<path d="M${f(hx - a * 0.35)},${f(hy - b * 0.86)} Q${f(hx)},${f(hy - b * 0.95)} ${f(hx + a * 0.3)},${f(hy - b * 0.88)}" fill="none" stroke="#fff6e6" stroke-width="${f(lwHead * 0.6)}" stroke-linecap="round" opacity="0.7"/>`;
  },
  faceExtra: ({ W, H, hx, hy }) => `<path d="M${f(hx)},${f(hy + 0.02 * H)} q${f(0.06 * W)},${f(0.1 * H)} ${f(-0.01 * W)},${f(0.13 * H)}" stroke="#c99a7a" stroke-width="${f(0.016 * W)}" fill="none" stroke-linecap="round"/>`,
  neckLayer: ({ W, f, INK }, headBottom, hx) => `<path d="M${f(hx - 0.13 * W)},${f(headBottom + 0.01 * W)} L${f(hx - 0.02 * W)},${f(headBottom + 0.06 * W)} L${f(hx - 0.13 * W)},${f(headBottom + 0.11 * W)}Z M${f(hx + 0.13 * W)},${f(headBottom + 0.01 * W)} L${f(hx + 0.02 * W)},${f(headBottom + 0.06 * W)} L${f(hx + 0.13 * W)},${f(headBottom + 0.11 * W)}Z" fill="#b8322f" stroke="${INK}" stroke-width="${f(0.016 * W)}" stroke-linejoin="round"/><circle cx="${f(hx)}" cy="${f(headBottom + 0.06 * W)}" r="${f(0.03 * W)}" fill="#8e2321" stroke="${INK}" stroke-width="${f(0.012 * W)}"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f }) => {
    let s = `<path d="M${f(-0.15 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.3 * torsoH)} L${f(0.15 * W)},${f(torsoTop - 6)}Z" fill="#7d8a96" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    s += `<path d="M${f(-0.06 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.08 * torsoH)} L${f(0.06 * W)},${f(torsoTop - 6)}Z" fill="#fff" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.12 * W)},${f(torsoTop - 6)} L${f(s2 * 0.3 * W)},${f(torsoTop + 0.22 * torsoH)} L${f(s2 * 0.04 * W)},${f(torsoTop + 0.34 * torsoH)}Z" fill="#fbfaf5" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(0.02 * W)},${f(torsoTop + 0.34 * torsoH)} V${f(torsoBottom + 10)}" stroke="#bdb8aa" stroke-width="${f(lwBody * 0.7)}"/>`;
    for (const k of [0.44, 0.6, 0.76]) s += `<circle cx="${f(0.06 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.02 * W)}" fill="#d8d3c4" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    s += `<rect x="${f(-0.3 * W)}" y="${f(torsoTop + 0.3 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.1 * torsoH)}" fill="#f7f5ee" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    s += `<path d="M${f(-0.27 * W)},${f(torsoTop + 0.31 * torsoH)} v${f(-0.07 * torsoH)} M${f(-0.22 * W)},${f(torsoTop + 0.31 * torsoH)} v${f(-0.09 * torsoH)}" stroke="#2a4a8a" stroke-width="${f(0.022 * W)}" stroke-linecap="round"/><path d="M${f(-0.18 * W)},${f(torsoTop + 0.31 * torsoH)} v${f(-0.06 * torsoH)}" stroke="#b8322f" stroke-width="${f(0.022 * W)}" stroke-linecap="round"/>`;
    for (const s2 of [-1, 1]) s += `<rect x="${f(s2 * 0.24 * W - 0.1 * W)}" y="${f(torsoTop + 0.66 * torsoH)}" width="${f(0.2 * W)}" height="${f(0.12 * torsoH)}" fill="#f7f5ee" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    return s;
  },
};

export const mae = {
  name: "Mae", headW: 238, headH: 222, chinTaper: -0.02, chinDrop: 0.02, overlap: 0.13,
  torsoProfile: [0.6, 0.78, 0.8, 0.82, 0.92, 1.0], torsoH: 206, leg: 160, stance: 0.13,
  skin: "#8e5b3c", cloth: "#2f4a74", shoe: "#24161a", sole: "#120a0c",
  eyes: { style: "ring", rx: 0.066, pr: 0.032, lid: 0.1, sp: 0.16, y: 0.57, browY: 0.44, browLen: 0.15, browT: 0.04, browCol: "#1a0e08", mw: 0.15, mt: 0.04, mouthCol: "#5a1a20", lash: true },
  arms: { L: { e: [-0.2, 0.4], h: [-0.08, 0.78] }, R: { e: [0.2, 0.4], h: [0.08, 0.78] } },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    const outer = spline([ph(rad(175), 1.12), ph(rad(210), 1.16), ph(rad(250), 1.2), ph(rad(290), 1.2), ph(rad(330), 1.16), ph(rad(5), 1.12)], false);
    const line = [[hx + a * 1.1, hy - b * 0.02], [hx + a * 0.5, hy - b * 0.4], [hx - a * 0.5, hy - b * 0.4], [hx - a * 1.1, hy - b * 0.02]];
    let s = `<path d="${J(outer, spline(line, false))}" fill="#c0392b" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
    for (const [u, v] of [[-0.6, -0.7], [-0.15, -0.9], [0.35, -0.82], [0.75, -0.55], [-0.85, -0.3], [0.05, -0.55]]) s += `<circle cx="${f(hx + u * a)}" cy="${f(hy + v * b)}" r="${f(a * 0.07)}" fill="#f6efe0"/>`;
    s += `<path d="M${f(hx - a * 0.2)},${f(hy - b * 1.12)} q${f(a * 0.2)},${f(-b * 0.2)} ${f(a * 0.4)},0 q${f(-a * 0.2)},${f(b * 0.12)} ${f(-a * 0.4)},0Z" fill="#c0392b" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}"/>`;
    return s;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f }) => {
    let s = `<path d="M${f(-0.2 * W)},${f(torsoTop - 6)} Q0,${f(torsoTop + 0.2 * torsoH)} ${f(0.2 * W)},${f(torsoTop - 6)}" fill="#f2ead8" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoTop + 0.56 * torsoH)}" width="${f(4 * W)}" height="${f(0.07 * torsoH)}" fill="#1f3354"/>`;
    for (const k of [0.25, 0.4]) s += `<circle cx="0" cy="${f(torsoTop + k * torsoH)}" r="${f(0.02 * W)}" fill="#e8b830"/>`;
    return s;
  },
};

export const len = {
  name: "Len", headW: 212, headH: 252, chinTaper: 0.06, chinDrop: 0.0, overlap: 0.14,
  torsoProfile: [0.5, 0.64, 0.66, 0.66, 0.64, 0.56], torsoH: 236, leg: 196, stance: 0.12,
  skin: "#e3b78f", cloth: "#f0ece0", shoe: "#3a2a1a", sole: "#1a120a",
  eyes: { style: "solid", sp: 0.14, y: 0.55, browY: 0.42, browLen: 0.16, browT: 0.05, browCol: "#141014", mw: 0.12, mt: 0.034, mouthCol: "#5a2020" },
  arms: { L: { e: [-0.18, 0.42], h: [-0.08, 0.8] }, R: { e: [0.18, 0.42], h: [0.08, 0.8] } },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    const outer = spline([ph(rad(185), 1.06), ph(rad(220), 1.12), ph(rad(260), 1.14), ph(rad(300), 1.12), ph(rad(340), 1.08), ph(rad(358), 1.04)], false);
    const line = [[hx + a * 1.04, hy - b * 0.25], [hx + a * 0.3, hy - b * 0.58], [hx - a * 0.25, hy - b * 0.62], [hx - a * 0.4, hy - b * 0.7], [hx - a * 1.04, hy - b * 0.28]];
    return `<path d="${J(outer, spline(line, false))}" fill="#151217" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/><path d="M${f(hx - a * 0.4)},${f(hy - b * 0.7)} L${f(hx - a * 0.42)},${f(hy - b * 1.08)}" stroke="#4a4a5a" stroke-width="${f(lwHead * 0.5)}" opacity="0.8"/>`;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f }) => {
    let s = `<path d="M${f(-0.4 * W)},${f(torsoTop + 0.12 * torsoH)} L${f(-0.06 * W)},${f(torsoTop + 0.12 * torsoH)} L0,${f(torsoTop + 0.4 * torsoH)} L${f(0.06 * W)},${f(torsoTop + 0.12 * torsoH)} L${f(0.4 * W)},${f(torsoTop + 0.12 * torsoH)} L${f(0.4 * W)},${f(torsoBottom + 10)} L${f(-0.4 * W)},${f(torsoBottom + 10)}Z" fill="#56633f" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    for (const k of [0.5, 0.64, 0.78]) s += `<circle cx="0" cy="${f(torsoTop + k * torsoH)}" r="${f(0.02 * W)}" fill="#d9c27a" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    s += `<path d="M${f(-0.03 * W)},${f(torsoTop)} L0,${f(torsoTop + 0.3 * torsoH)} L${f(0.03 * W)},${f(torsoTop)}Z" fill="#2a2a44"/>`;
    return s;
  },
};
export const CAST = { ruth, otto, voss, mae, len };
