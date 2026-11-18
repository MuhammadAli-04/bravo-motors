/**
 * Renders studio stand-in images until real photographs are added:
 *   public/stock/<slug>/{1,2,3}.webp   side profile, detail, reverse profile
 *   public/hero/{d,m}/NN.webp           the "headlights" sequence (desktop 16:10, mobile 9:16)
 *
 * Daylight studio: warm paper cyclorama, soft contact shadows. The hero car resolves out of
 * daylight haze while its lights come up, so the sequence reads on the light site.
 *
 * Provenance: authored procedurally by this script (SVG → sharp). No third-party imagery.
 * Usage: node scripts/render-standins.mjs [--only-hero] [--only-stock]
 */
import sharp from "sharp";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));

/* ── colour helpers ─────────────────────────────────────────────────────── */
const hex = (h) => h.match(/\w\w/g).map((x) => parseInt(x, 16));
const toHex = (rgb) => "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
const lighten = (c, t) => mix(c, "#ffffff", t);
const darken = (c, t) => mix(c, "#000000", t);

const PAINT = {
  Blue: "#27446f", Grey: "#5f6368", Silver: "#a3a7ac", Red: "#8a1c1f", White: "#dcdad4",
  Black: "#1e1f22", Green: "#2d4636", Orange: "#c25b1c",
};

/* ── body profiles: [x as fraction of length, y px above ground] ───────── */
const PROFILES = {
  hatchback: {
    body: [[0.006, 96], [0, 160], [0.012, 214], [0.06, 238], [0.25, 262], [0.43, 420], [0.66, 428], [0.8, 410], [0.905, 330], [0.985, 300], [1, 250], [0.995, 140], [0.985, 100]],
    glass: [[0.272, 274], [0.432, 406], [0.79, 398], [0.884, 322], [0.87, 292], [0.3, 284]],
    pillars: [0.6], wheels: [0.165, 0.8], r: 78, len: 0.86,
  },
  saloon: {
    body: [[0.006, 98], [0, 158], [0.014, 212], [0.07, 236], [0.3, 260], [0.455, 412], [0.62, 420], [0.745, 404], [0.865, 300], [0.985, 290], [1, 240], [0.993, 140], [0.98, 98]],
    glass: [[0.322, 272], [0.462, 400], [0.735, 393], [0.84, 302], [0.33, 282]],
    pillars: [0.6], wheels: [0.16, 0.795], r: 76, len: 1,
  },
  coupe: {
    body: [[0.006, 96], [0, 152], [0.014, 202], [0.07, 226], [0.31, 250], [0.475, 386], [0.6, 393], [0.725, 372], [0.885, 284], [0.985, 278], [1, 232], [0.993, 140], [0.98, 96]],
    glass: [[0.334, 262], [0.482, 376], [0.705, 364], [0.84, 290], [0.35, 272]],
    pillars: [0.66], wheels: [0.16, 0.8], r: 76, len: 0.97,
  },
  suv: {
    body: [[0.006, 128], [0, 200], [0.012, 266], [0.06, 292], [0.24, 316], [0.38, 482], [0.7, 492], [0.9, 480], [0.97, 420], [0.995, 360], [1, 240], [0.99, 140], [0.975, 126]],
    glass: [[0.262, 328], [0.392, 468], [0.882, 467], [0.952, 414], [0.95, 348], [0.28, 338]],
    pillars: [0.58, 0.8], wheels: [0.17, 0.8], r: 90, len: 0.96,
  },
  estate: {
    body: [[0.006, 98], [0, 158], [0.014, 212], [0.07, 236], [0.29, 260], [0.435, 412], [0.88, 412], [0.97, 380], [0.995, 310], [1, 240], [0.993, 140], [0.98, 98]],
    glass: [[0.312, 272], [0.445, 400], [0.872, 399], [0.955, 370], [0.958, 300], [0.33, 284]],
    pillars: [0.6, 0.8], wheels: [0.16, 0.8], r: 76, len: 1,
  },
  mpv: {
    body: [[0.006, 104], [0, 170], [0.014, 234], [0.06, 262], [0.18, 290], [0.33, 470], [0.88, 480], [0.975, 442], [0.995, 360], [1, 250], [0.993, 140], [0.98, 104]],
    glass: [[0.202, 302], [0.342, 458], [0.872, 465], [0.958, 430], [0.962, 330], [0.22, 314]],
    pillars: [0.55, 0.78], wheels: [0.16, 0.8], r: 80, len: 0.93,
  },
  pickup: {
    body: [[0.006, 130], [0, 205], [0.012, 270], [0.06, 300], [0.22, 322], [0.335, 482], [0.55, 490], [0.582, 470], [0.6, 334], [0.995, 334], [1, 250], [0.99, 140], [0.975, 128]],
    glass: [[0.242, 334], [0.346, 468], [0.545, 475], [0.566, 346], [0.26, 344]],
    pillars: [0.44], wheels: [0.165, 0.8], r: 92, len: 1.05,
  },
  convertible: {
    body: [[0.006, 98], [0, 158], [0.014, 218], [0.07, 244], [0.3, 268], [0.405, 368], [0.425, 366], [0.37, 284], [0.86, 294], [0.985, 296], [1, 246], [0.993, 140], [0.98, 98]],
    glass: [[0.312, 275], [0.398, 360], [0.41, 359], [0.352, 281]],
    pillars: [], wheels: [0.17, 0.8], r: 76, len: 0.8, open: true,
  },
};

/* ── geometry ───────────────────────────────────────────────────────────── */
function roundedPath(pts, radius = 26) {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.min(radius, la * 0.45, lb * 0.45);
    const s = [p[0] + ((a[0] - p[0]) * r) / la, p[1] + ((a[1] - p[1]) * r) / la];
    const e = [p[0] + ((b[0] - p[0]) * r) / lb, p[1] + ((b[1] - p[1]) * r) / lb];
    d += `${i === 0 ? "M" : "L"}${s[0].toFixed(1)},${s[1].toFixed(1)} Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${e[0].toFixed(1)},${e[1].toFixed(1)} `;
  }
  return d + "Z";
}

/* ── one car, side profile, front to the left ───────────────────────────── */
function carSide({ body: bodyType, colour, id }) {
  const P = PROFILES[bodyType];
  const L = 1180 * P.len, G = 840, X0 = 800 - L / 2;
  const tx = ([fx, h]) => [X0 + fx * L, G - h];
  const body = P.body.map(tx), glass = P.glass.map(tx);
  const top = Math.min(...body.map((p) => p[1]));
  const paint = PAINT[colour] ?? PAINT.Grey;
  const light = colour === "White" || colour === "Silver";
  const belt = G - (P.glass.at(-1)[1] - 6);
  const bodyD = roundedPath(body, 30);
  const wheels = P.wheels.map((f) => X0 + f * L);
  const r = P.r, cy = G - r;
  const spokes = (cx) =>
    Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const x = cx + Math.cos(a) * r * 0.62, y = cy + Math.sin(a) * r * 0.62;
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#1a1b1d" stroke-width="${(r * 0.16).toFixed(1)}" stroke-linecap="round"/>`;
    }).join("");
  const wheel = (cx) => `
    <circle cx="${cx}" cy="${cy}" r="${r * 1.13}" fill="#090807"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0d0d0e"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.97}" fill="none" stroke="#1d1d1f" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.68}" fill="url(#rim-${id})"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.48}" fill="#26272a"/>
    ${spokes(cx)}
    <circle cx="${cx}" cy="${cy}" r="${r * 0.68}" fill="none" stroke="#c9ccd0" stroke-opacity=".35" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.12}" fill="#9a9da1"/>`;
  const doorX = P.pillars.map((f) => X0 + f * L);
  const front = body[3];
  const rear = body.at(-4);
  const headY = G - (P.body[2][1] - 18);
  const tailY = G - (P.body.at(-4)[1] - 22);
  return `
  <defs>
    <linearGradient id="paint-${id}" x1="0" y1="${top}" x2="0" y2="${G}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${lighten(paint, light ? 0.5 : 0.42)}"/>
      <stop offset=".16" stop-color="${lighten(paint, 0.12)}"/>
      <stop offset=".4" stop-color="${paint}"/>
      <stop offset="${((belt - top) / (G - top) + 0.02).toFixed(3)}" stop-color="${lighten(paint, light ? 0.25 : 0.2)}"/>
      <stop offset="${((belt - top) / (G - top) + 0.06).toFixed(3)}" stop-color="${darken(paint, 0.25)}"/>
      <stop offset=".78" stop-color="${darken(paint, 0.35)}"/>
      <stop offset="1" stop-color="${darken(paint, 0.72)}"/>
    </linearGradient>
    <linearGradient id="sweep-${id}" x1="${X0}" y1="0" x2="${X0 + L}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#000" stop-opacity=".55"/>
      <stop offset=".3" stop-color="#000" stop-opacity="0"/>
      <stop offset=".7" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".6"/>
    </linearGradient>
    <linearGradient id="glass-${id}" x1="0" y1="${top}" x2="0" y2="${belt}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#3a3d42"/>
      <stop offset=".35" stop-color="#121417"/>
      <stop offset="1" stop-color="#07080a"/>
    </linearGradient>
    <radialGradient id="rim-${id}">
      <stop offset="0" stop-color="#6d7075"/>
      <stop offset=".7" stop-color="#9da1a6"/>
      <stop offset="1" stop-color="#4a4c50"/>
    </radialGradient>
    <clipPath id="clip-${id}"><path d="${bodyD}"/></clipPath>
  </defs>
  <path d="${bodyD}" fill="url(#paint-${id})"/>
  <g clip-path="url(#clip-${id})">
    <rect x="${X0 + L * 0.08}" y="${top + 6}" width="${L * 0.84}" height="10" fill="#fff" opacity=".22" filter="url(#soft)"/>
    <path d="${bodyD}" fill="url(#sweep-${id})"/>
    <path d="${bodyD}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3"/>
    <line x1="${X0}" y1="${belt + 4}" x2="${X0 + L}" y2="${belt + 4}" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>
    ${doorX.map((x) => `<line x1="${x}" y1="${belt - 10}" x2="${x - 6}" y2="${G - 70}" stroke="#000" stroke-opacity=".55" stroke-width="2.5"/>`).join("")}
    ${doorX.map((x) => `<rect x="${x - 70}" y="${belt + 22}" width="38" height="7" rx="3" fill="#000" fill-opacity=".45"/>`).join("")}
    <rect x="${X0}" y="${G - 70}" width="${L}" height="70" fill="#000" opacity=".35"/>
  </g>
  ${P.open ? "" : `<path d="${roundedPath(glass, 14)}" fill="url(#glass-${id})"/>
  <path d="${roundedPath(glass, 14)}" fill="none" stroke="#000" stroke-width="5" stroke-opacity=".8"/>
  ${doorX.filter((x) => x > glass[0][0] && x < glass[2][0]).map((x) => `<rect x="${x - 7}" y="${top}" width="14" height="${belt - top}" fill="${darken(paint, 0.55)}"/>`).join("")}
  <line x1="${glass[1][0] + 30}" y1="${glass[1][1] + 6}" x2="${glass[0][0] + 60}" y2="${glass[0][1] - 4}" stroke="#fff" stroke-opacity=".12" stroke-width="18"/>`}
  ${P.open ? `<path d="${roundedPath(glass, 6)}" fill="url(#glass-${id})"/>
  <path d="M${X0 + L * 0.47},${G - 300} q20,-60 46,-58 q16,2 12,60 Z" fill="#141210"/>
  <path d="M${X0 + L * 0.62},${G - 300} q20,-58 44,-56 q16,2 12,58 Z" fill="#141210"/>` : ""}
  <path d="M${front[0] - 4},${headY - 6} q40,-14 92,-2 l-6,22 q-48,-6 -86,4 Z" fill="#d9dde1" opacity=".85"/>
  <path d="M${front[0] + 2},${headY + 2} q36,-10 80,-1" stroke="#fff" stroke-width="3" fill="none"/>
  <path d="M${rear[0] + 4},${tailY - 8} q-46,-6 -84,6 l4,20 q40,-10 80,-6 Z" fill="#6e0d10"/>
  <path d="M${rear[0]},${tailY} q-40,-4 -76,6" stroke="#e0343a" stroke-width="3" fill="none" opacity=".8"/>
  ${wheels.map(wheel).join("")}`;
}

function studio({ inner, view = "0 0 1600 1067", warm = 0, mirror = false, dim = 1 }) {
  const glow = mix("#ffffff", "#fbf1e1", warm);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1067" viewBox="${view}">
  <defs>
    <radialGradient id="room" cx="800" cy="430" r="980" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${glow}"/>
      <stop offset=".55" stop-color="#efeae1"/>
      <stop offset="1" stop-color="#dcd5c9"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="840" x2="0" y2="1067" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#e7e1d6"/>
      <stop offset="1" stop-color="#d6cfc2"/>
    </linearGradient>
    <linearGradient id="fade" x1="0" y1="840" x2="0" y2="1067" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff" stop-opacity=".13"/>
      <stop offset=".6" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="refl"><rect x="0" y="840" width="1600" height="300" fill="url(#fade)"/></mask>
    <filter id="soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="blur40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
  </defs>
  <rect x="-400" y="-400" width="2400" height="1900" fill="url(#room)"/>
  <rect x="-400" y="840" width="2400" height="700" fill="url(#floor)"/>
  <ellipse cx="800" cy="842" rx="720" ry="60" fill="#fffdf8" opacity=".7" filter="url(#blur40)"/>
  <g ${mirror ? 'transform="translate(1600,0) scale(-1,1)"' : ""} ${dim < 1 ? `opacity="${dim}"` : ""}>
    <g mask="url(#refl)"><g transform="translate(0,1680) scale(1,-1)">${inner}</g></g>
    <ellipse cx="800" cy="842" rx="560" ry="16" fill="#1a1510" opacity=".55" filter="url(#soft)"/>
    ${inner}
  </g>
</svg>`;
}

/* ── hero: front view, headlights sequence ──────────────────────────────── */
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const smooth = (a, b, t) => { const x = ease((t - a) / (b - a)); return x * x * (3 - 2 * x); };

function heroFrame(t, portrait) {
  const W = portrait ? 900 : 1600, H = portrait ? 1600 : 1000;
  const view = portrait ? "250 -40 1100 1956" : "0 70 1600 1000";
  const ambient = 0.1 + 0.86 * smooth(0.05, 0.95, t);
  const drl = smooth(0.12, 0.22, t);
  let beam = smooth(0.32, 0.62, t);
  if (t > 0.36 && t < 0.4) beam *= 0.35; // ignition flicker
  const s = 0.88 + 0.14 * smooth(0, 1, t);
  const dy = 18 * smooth(0, 1, t);
  const paint = "#2a2c30";
  const car = `
  <g transform="translate(800 ${860 + dy}) scale(${s.toFixed(4)}) translate(-800 -860)">
    <rect x="336" y="752" width="112" height="112" rx="14" fill="#0a0a0b"/>
    <rect x="1152" y="752" width="112" height="112" rx="14" fill="#0a0a0b"/>
    <path d="M660 332 Q800 318 940 332 L964 352 L636 352 Z" fill="${lighten(paint, 0.22)}"/>
    <path d="M636 352 L964 352 L1046 472 L554 472 Z" fill="url(#hglass)"/>
    <path d="M640 356 L700 356 L604 468 L560 468 Z" fill="#fff" opacity=".05"/>
    <path d="M520 462 q-38 -2 -44 26 q22 10 58 4 Z" fill="${paint}"/>
    <path d="M1080 462 q38 -2 44 26 q-22 10 -58 4 Z" fill="${paint}"/>
    <path d="M548 470 L1052 470 L1132 522 L468 522 Z" fill="url(#hbonnet)"/>
    <path d="M330 812 L1270 812 Q1296 806 1293 762 L1286 640 Q1281 590 1240 570 L1132 522 L468 522 L360 570 Q319 590 314 640 L307 762 Q304 806 330 812 Z" fill="url(#hbody)"/>
    <path d="M468 522 L1132 522" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>
    <path d="M360 570 Q319 590 314 640" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none"/>
    <path d="M1240 570 Q1281 590 1286 640" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none"/>
    <rect x="636" y="624" width="328" height="92" rx="16" fill="#0b0b0c"/>
    ${[640, 660, 680, 700].map((y) => `<rect x="650" y="${y}" width="300" height="5" rx="2" fill="#2b2c2f"/>`).join("")}
    <rect x="560" y="742" width="480" height="40" rx="10" fill="#0c0c0d"/>
    <rect x="700" y="732" width="200" height="44" rx="3" fill="#ebe6da"/>
    <text x="800" y="764" text-anchor="middle" font-family="DejaVu Sans Condensed, DejaVu Sans, Arial, Helvetica, sans-serif" font-weight="700" font-size="30" letter-spacing="3" fill="#15120c">BR4 VO</text>
    <path d="M344 598 L566 618 L558 650 L356 636 Z" fill="#141516"/>
    <path d="M1256 598 L1034 618 L1042 650 L1244 636 Z" fill="#141516"/>
    <path d="M352 604 L560 622" stroke="#f6f1e6" stroke-width="5" stroke-linecap="round" opacity="${(0.12 + 0.88 * drl).toFixed(3)}"/>
    <path d="M1248 604 L1040 622" stroke="#f6f1e6" stroke-width="5" stroke-linecap="round" opacity="${(0.12 + 0.88 * drl).toFixed(3)}"/>
    <ellipse cx="470" cy="632" rx="60" ry="12" fill="#fffaf0" opacity="${(beam * 0.95).toFixed(3)}"/>
    <ellipse cx="1130" cy="632" rx="60" ry="12" fill="#fffaf0" opacity="${(beam * 0.95).toFixed(3)}"/>
  </g>`;
  const glow = (cx) => `
    <circle cx="${cx}" cy="${640 + dy}" r="${120 + 160 * beam}" fill="url(#hglow)" opacity="${(beam * 0.9).toFixed(3)}"/>
    <circle cx="${cx}" cy="${618 + dy}" r="${50}" fill="url(#hglow)" opacity="${(drl * 0.35).toFixed(3)}"/>
    <ellipse cx="${cx}" cy="${636 + dy}" rx="${260 + 380 * beam}" ry="${5 + 3 * beam}" fill="#fff6e4" opacity="${(beam * 0.35).toFixed(3)}" filter="url(#hsoft)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${view}">
  <defs>
    <radialGradient id="hroom" cx="800" cy="520" r="900" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#ece6dc"/><stop offset="1" stop-color="#d8d1c4"/>
    </radialGradient>
    <linearGradient id="hbody" x1="0" y1="522" x2="0" y2="812" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${lighten(paint, 0.3)}"/><stop offset=".25" stop-color="${paint}"/><stop offset="1" stop-color="${darken(paint, 0.6)}"/>
    </linearGradient>
    <linearGradient id="hbonnet" x1="0" y1="470" x2="0" y2="522" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${lighten(paint, 0.18)}"/><stop offset="1" stop-color="${lighten(paint, 0.42)}"/>
    </linearGradient>
    <linearGradient id="hglass" x1="0" y1="352" x2="0" y2="472" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#2c2f34"/><stop offset="1" stop-color="#060708"/>
    </linearGradient>
    <radialGradient id="hglow"><stop offset="0" stop-color="#fffaf0"/><stop offset=".25" stop-color="#ffefc9" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>
    <radialGradient id="hpool" cx="800" cy="930" r="700" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff0cc" stop-opacity=".55"/><stop offset="1" stop-color="#fff0cc" stop-opacity="0"/>
    </radialGradient>
    <filter id="hsoft" x="-50%" y="-500%" width="200%" height="1100%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="hblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .08  0 0 0 0 .06  0 0 0 .045 0"/></filter>
  </defs>
  <rect x="-500" y="-500" width="2600" height="3000" fill="url(#hroom)"/>
  <rect x="-500" y="${862 + dy}" width="2600" height="1600" fill="#e2dbcf"/>
  <ellipse cx="800" cy="${866 + dy}" rx="${520 * s}" ry="22" fill="#1a1510" opacity=".5" filter="url(#hblur)"/>
  <ellipse cx="800" cy="${960 + dy}" rx="${700}" ry="${170}" fill="url(#hpool)" opacity="${beam.toFixed(3)}"/>
  ${car}
  <rect x="-500" y="-500" width="2600" height="3000" fill="#f3efe7" opacity="${(0.95 * (1 - ambient)).toFixed(3)}"/>
  ${glow(800 - 330 * s)}${glow(800 + 330 * s)}
  <rect x="-500" y="-500" width="2600" height="3000" filter="url(#grain)"/>
</svg>`;
}

/* ── run ────────────────────────────────────────────────────────────────── */
async function svgToWebp(svg, out, w, h, q = 72) {
  await mkdir(path.dirname(out), { recursive: true });
  await sharp(Buffer.from(svg), { density: 72 }).resize(w, h).webp({ quality: q, effort: 5 }).toFile(out);
}

async function renderStock() {
  const src = await readFile(path.join(ROOT, ".impeccable/tmp/cars.json"), "utf8");
  const cars = JSON.parse(src);
  const credits = JSON.parse(await readFile(path.join(ROOT, "seed/photo-credits.json"), "utf8"));
  for (const c of cars) {
    if (credits[c.slug]?.length) continue; // real photo exists
    const dir = path.join(ROOT, "public/stock", c.slug);
    const inner = carSide({ body: c.body, colour: c.colour, id: "c" });
    const dim = c.status === "coming_soon" ? 0.5 : 1;
    await svgToWebp(studio({ inner, dim }), path.join(dir, "1.webp"), 1600, 1067);
    if (c.status === "coming_soon") continue;
    await svgToWebp(studio({ inner, view: "170 430 900 600", warm: 0.8 }), path.join(dir, "2.webp"), 1600, 1067);
    await svgToWebp(studio({ inner, mirror: true, warm: 0.4 }), path.join(dir, "3.webp"), 1600, 1067);
    process.stdout.write(".");
  }
  console.log(`\nstock: ${cars.length} cars`);
}

async function renderHero() {
  const N = 32;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const n = String(i).padStart(2, "0");
    await svgToWebp(heroFrame(t, false), path.join(ROOT, `public/hero/d/${n}.webp`), 1600, 1000, i === 0 ? 70 : 62);
    await svgToWebp(heroFrame(t, true), path.join(ROOT, `public/hero/m/${n}.webp`), 720, 1280, i === 0 ? 70 : 60);
  }
  console.log(`hero: ${N} frames x 2`);
}

if (!args.has("--only-hero")) await renderStock();
if (!args.has("--only-stock")) await renderHero();

/* ── body-type silhouettes for "Browse by body type" ────────────────────── */
async function renderSilhouettes() {
  const dir = path.join(ROOT, "public/silhouettes");
  await mkdir(dir, { recursive: true });
  const map = { suv: "suv", saloon: "saloon", hatchback: "hatchback", coupe: "coupe", pickup: "pickup", estate: "estate", mpv: "mpv", convertible: "convertible" };
  for (const [name, key] of Object.entries(map)) {
    const P = PROFILES[key];
    const L = 1000 * P.len, G = 520, X0 = 600 - L / 2;
    const tx = ([fx, h]) => [X0 + fx * L, G - h * 0.85];
    const body = roundedPath(P.body.map(tx), 26);
    const glass = P.open ? roundedPath(P.glass.map(tx), 6) : roundedPath(P.glass.map(tx), 12);
    const r = P.r * 0.85;
    const wheels = P.wheels.map((f) => X0 + f * L).map((cx) => `<circle cx="${cx.toFixed(1)}" cy="${G - r}" r="${(r * 1.14).toFixed(1)}" fill="var(--bg,#f3efe7)"/><circle cx="${cx.toFixed(1)}" cy="${G - r}" r="${r.toFixed(1)}" fill="currentColor"/><circle cx="${cx.toFixed(1)}" cy="${G - r}" r="${(r * 0.55).toFixed(1)}" fill="var(--bg,#f3efe7)"/>`).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 60 1200 470" fill="currentColor"><path d="${body}"/><path d="${glass}" fill="var(--bg,#f3efe7)" opacity=".85"/>${wheels}</svg>`;
    await writeFile(path.join(dir, `${name}.svg`), svg);
  }
  console.log("silhouettes written");
}
if (args.has("--silhouettes")) await renderSilhouettes();
