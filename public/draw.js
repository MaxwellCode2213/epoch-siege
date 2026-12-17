// Epoch Siege - cenários, bases, torres e ícones das 7 eras (arte original desenhada por código).
import { BASE_X } from '/shared/data.js';
import { SIDE, SIDE_D, INK, mix, rr, limb, lg, fillInk, ellipse, poly, glow } from './art.js';
export { SIDE, SIDE_D } from './art.js';
export { drawUnit, UNIT_H } from './units.js';

const TAU = Math.PI * 2;

export const ERA_COL = [
  { sky: ['#7ec8f0', '#e8f6d8'], ground: '#6f9a4e', ground2: '#52763a', hill: '#8fb86a', acc: '#e0a95c' },   // Caverna
  { sky: ['#5fb4ee', '#f3ecd6'], ground: '#9aa05a', ground2: '#6e7440', hill: '#c7c9a0', acc: '#e0c070' },   // Clássica
  { sky: ['#f4a860', '#fde8b8'], ground: '#d9b46a', ground2: '#b08a48', hill: '#e8c88a', acc: '#f0c040' },   // Egípcia
  { sky: ['#8aa6c8', '#dfe6ee'], ground: '#5f8a46', ground2: '#43663a', hill: '#7a9a8a', acc: '#c9d2dc' },   // Medieval
  { sky: ['#e8a070', '#f6dcb0'], ground: '#6d7a48', ground2: '#4e5a34', hill: '#9a8a6a', acc: '#d6b25a' },   // Pólvora
  { sky: ['#7a8794', '#c9cfd4'], ground: '#5d625a', ground2: '#43473f', hill: '#7f8a8c', acc: '#9fb0a0' },   // Moderna
  { sky: ['#0a1030', '#2a6a9a'], ground: '#1a2a40', ground2: '#101c2c', hill: '#243e5e', acc: '#58ffd1' },   // Futurista
];
const NE = ERA_COL.length;

function palAt(e, key) {
  const i = Math.min(NE - 2, Math.floor(e)), t = Math.min(1, e - i);
  const a = ERA_COL[i][key], b = ERA_COL[i + 1][key];
  return Array.isArray(a) ? a.map((c, n) => mix(c, b[n], t)) : mix(a, b, t);
}

// ---------- cenário distante por era ----------
function scenery(c, tm, e, a, W, G) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a;
  const far = (i) => (i * 211 + 97) % W;
  if (e === 0) { // vulcão e samambaias
    c.fillStyle = '#6a5a52'; c.beginPath(); c.moveTo(W * 0.62, G - 40); c.lineTo(W * 0.72, G - 300); c.lineTo(W * 0.8, G - 300); c.lineTo(W * 0.92, G - 40); c.fill();
    c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(W * 0.715, G - 300); c.lineTo(W * 0.76, G - 262); c.lineTo(W * 0.805, G - 300); c.fill(); glow(c, W * 0.76, G - 310, 60, '#ff7a1a', 0.5 + 0.2 * Math.sin(tm * 2));
    c.fillStyle = 'rgba(90,80,80,.5)'; for (let i = 0; i < 4; i++) { const t = (tm * 0.15 + i / 4) % 1; c.beginPath(); c.arc(W * 0.76 + t * 30, G - 320 - t * 120, 16 + t * 24, 0, TAU); c.fill(); }
    for (let i = 0; i < 9; i++) { const x = far(i), h = 70 + (i % 3) * 30; c.strokeStyle = '#3d7a30'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, G); c.lineTo(x + 6, G - h); c.stroke(); c.fillStyle = '#4a9a3a'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + 6, G - h); c.quadraticCurveTo(x + 6 + k * 24, G - h - 22, x + 6 + k * 36, G - h + 10); c.lineTo(x + 6 + k * 24, G - h - 4); c.fill(); } }
  } else if (e === 1) { // templos brancos, ciprestes e mar
    c.fillStyle = '#6ab4e0'; c.fillRect(0, G - 70, W, 30);
    for (const bx of [0.18, 0.5, 0.82]) { const x = W * bx; c.fillStyle = '#f2ece0'; c.fillRect(x - 60, G - 150, 120, 10); for (let i = 0; i < 5; i++) c.fillRect(x - 54 + i * 24, G - 140, 9, 70); c.beginPath(); c.moveTo(x - 66, G - 150); c.lineTo(x, G - 186); c.lineTo(x + 66, G - 150); c.fill(); c.fillStyle = '#d8d0bc'; c.fillRect(x - 70, G - 72, 140, 8); }
    for (let i = 0; i < 8; i++) { const x = far(i + 3); c.fillStyle = '#3d6a3a'; c.beginPath(); c.moveTo(x, G); c.quadraticCurveTo(x - 14, G - 60, x, G - 120); c.quadraticCurveTo(x + 14, G - 60, x, G); c.fill(); }
  } else if (e === 2) { // pirâmides, dunas, palmeiras
    for (const [bx, s] of [[0.22, 1], [0.48, 1.5], [0.8, 0.9]]) { const x = W * bx; c.fillStyle = '#c99a50'; c.beginPath(); c.moveTo(x - 110 * s, G - 30); c.lineTo(x, G - 190 * s); c.lineTo(x + 110 * s, G - 30); c.fill(); c.fillStyle = '#a87a38'; c.beginPath(); c.moveTo(x, G - 190 * s); c.lineTo(x + 110 * s, G - 30); c.lineTo(x + 20 * s, G - 30); c.fill(); }
    for (let i = 0; i < 6; i++) { const x = far(i + 1); c.strokeStyle = '#5a4020'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, G); c.quadraticCurveTo(x + 8, G - 50, x + 2, G - 90); c.stroke(); c.fillStyle = '#4a8a3a'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + 2, G - 90); c.quadraticCurveTo(x + 2 + k * 18, G - 106, x + 2 + k * 28, G - 80); c.lineTo(x + 2 + k * 14, G - 88); c.fill(); } }
  } else if (e === 3) { // castelos distantes e floresta
    for (const bx of [0.25, 0.7]) { const x = W * bx; c.fillStyle = '#7e8a98'; c.fillRect(x - 70, G - 130, 140, 100); for (let i = 0; i < 7; i++) c.fillRect(x - 70 + i * 21, G - 140, 12, 12); c.fillRect(x - 90, G - 180, 36, 150); c.fillRect(x + 54, G - 170, 36, 140); c.fillStyle = '#9a4a4a'; c.beginPath(); c.moveTo(x - 96, G - 180); c.lineTo(x - 72, G - 220); c.lineTo(x - 48, G - 180); c.fill(); c.beginPath(); c.moveTo(x + 48, G - 170); c.lineTo(x + 72, G - 210); c.lineTo(x + 96, G - 170); c.fill(); }
    for (let i = 0; i < 16; i++) { const x = far(i + 5), h = 60 + (i % 4) * 14; c.fillStyle = '#2f5a3a'; c.beginPath(); c.moveTo(x - 16, G); c.lineTo(x, G - h); c.lineTo(x + 16, G); c.fill(); }
  } else if (e === 4) { // moinhos, igreja e fumaça de canhão
    for (const bx of [0.2, 0.62]) { const x = W * bx; c.fillStyle = '#d9c9a0'; c.beginPath(); c.moveTo(x - 24, G); c.lineTo(x - 14, G - 110); c.lineTo(x + 14, G - 110); c.lineTo(x + 24, G); c.fill(); c.fillStyle = '#7a4a2a'; c.beginPath(); c.moveTo(x - 20, G - 108); c.lineTo(x, G - 140); c.lineTo(x + 20, G - 108); c.fill(); c.save(); c.translate(x, G - 112); c.rotate(tm * 0.35); c.fillStyle = '#f3ecd8'; for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.fillRect(0, -5, 70, 10); } c.restore(); }
    c.fillStyle = '#c9b690'; c.fillRect(W * 0.4 - 40, G - 120, 80, 90); c.beginPath(); c.moveTo(W * 0.4 - 40, G - 120); c.lineTo(W * 0.4, G - 190); c.lineTo(W * 0.4 + 40, G - 120); c.fill();
    c.fillStyle = 'rgba(80,70,70,.4)'; for (let i = 0; i < 5; i++) { const t = (tm * 0.1 + i / 5) % 1; c.beginPath(); c.arc(W * 0.86 + t * 80, G - 60 - t * 80, 20 + t * 24, 0, TAU); c.fill(); }
  } else if (e === 5) { // cidade e chaminés
    for (let i = 0; i < 18; i++) { const x = i * 92 - 20, h = 90 + ((i * 53) % 130); c.fillStyle = i % 2 ? '#6c767e' : '#59636b'; c.fillRect(x, G - h, 70, h); c.fillStyle = 'rgba(255,230,150,.55)'; for (let r = 0; r < h / 22 - 1; r++) for (let q = 0; q < 3; q++) if ((r * 3 + q + i) % 3) c.fillRect(x + 8 + q * 20, G - h + 10 + r * 22, 10, 10); }
    for (const bx of [0.3, 0.74]) { const x = W * bx; c.fillStyle = '#4a4f55'; c.fillRect(x, G - 220, 26, 220); c.fillStyle = 'rgba(70,70,70,.5)'; for (let i = 0; i < 4; i++) { const t = (tm * 0.12 + i / 4) % 1; c.beginPath(); c.arc(x + 13 + t * 40, G - 230 - t * 90, 14 + t * 22, 0, TAU); c.fill(); } }
  } else { // skyline futurista
    for (let i = 0; i < 14; i++) { const x = i * 120 - 30, h = 120 + ((i * 71) % 200); c.fillStyle = lg(c, x, G - h, x, G, '#2c4e78', '#0f2038'); rr(c, x, G - h, 56, h, 8); c.fill(); c.fillStyle = i % 2 ? '#58ffd1' : '#7aa8ff'; c.globalAlpha = a * (0.5 + 0.4 * Math.sin(tm * 2 + i)); for (let r = 0; r < h / 28 - 1; r++) c.fillRect(x + 8, G - h + 12 + r * 28, 40, 3); c.globalAlpha = a; }
    for (let i = 0; i < 4; i++) { const x = ((i * 480 + tm * 14) % (W + 300)) - 150, y = G - 330 - (i % 2) * 70; c.fillStyle = '#cfe6ff'; c.beginPath(); c.ellipse(x, y, 54, 10, 0, 0, TAU); c.fill(); glow(c, x, y + 12, 38, '#58ffd1', 0.5); }
    c.fillStyle = 'rgba(88,255,209,.12)'; for (const bx of [0.3, 0.55, 0.8]) c.fillRect(W * bx - 6, 0, 12, G);
  }
  c.restore();
}

// ---------- Fundo ----------
export function drawBackground(c, tm, eAvg, W, H, G) {
  const [s0, s1] = palAt(eAvg, 'sky');
  const g = c.createLinearGradient(0, 0, 0, G);
  g.addColorStop(0, s0); g.addColorStop(1, s1);
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  if (eAvg > 4.4) { // estrelas
    c.fillStyle = '#fff';
    const a = Math.min(1, (eAvg - 4.4) / 1.4);
    for (let i = 0; i < 70; i++) { c.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(tm * 1.5 + i))); c.fillRect((i * 733) % W, (i * 397) % (G - 380), 2, 2); }
    c.globalAlpha = 1;
  }
  const night = Math.max(0, Math.min(1, (eAvg - 5) / 1));
  c.fillStyle = mix('#fff4c0', '#d8ecff', night); c.globalAlpha = 0.92; c.beginPath(); c.arc(W * 0.5, 190, 46 - night * 8, 0, TAU); c.fill(); c.globalAlpha = 1;
  glow(c, W * 0.5, 190, 130, night > 0.5 ? '#9ad0ff' : '#fff0b0', 0.35);
  c.fillStyle = `rgba(255,255,255,${0.55 - night * 0.4})`;
  for (let i = 0; i < 6; i++) {
    const x = ((i * 410 + tm * (6 + (i % 3) * 3)) % (W + 500)) - 250, y = 230 + (i * 61) % 160;
    c.beginPath(); c.ellipse(x, y, 90, 22, 0, 0, TAU); c.ellipse(x + 50, y - 12, 56, 20, 0, 0, TAU); c.fill();
  }
  c.fillStyle = palAt(eAvg, 'hill');
  c.beginPath(); c.moveTo(0, G);
  for (let x = 0; x <= W; x += 40) c.lineTo(x, G - 90 - 50 * Math.sin(x * 0.006) - 26 * Math.sin(x * 0.017 + 1));
  c.lineTo(W, G); c.fill();

  const i0 = Math.min(NE - 1, Math.floor(eAvg)), fr = eAvg - i0;
  scenery(c, tm, i0, 1, W, G);
  if (i0 < NE - 1 && fr > 0.02) scenery(c, tm, i0 + 1, fr, W, G);

  const gc = palAt(eAvg, 'ground'), gc2 = palAt(eAvg, 'ground2');
  c.fillStyle = lg(c, 0, G, 0, G + 40, gc, mix(gc, gc2, 0.6)); c.fillRect(0, G, W, 40);
  c.fillStyle = gc2; c.fillRect(0, G + 40, W, H - G);
  c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, G, W, 4);
  c.fillStyle = 'rgba(0,0,0,.10)'; c.fillRect(0, G + 6, W, 24); // faixa de combate
  c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2;
  for (let x = 20; x < W; x += 70) { c.beginPath(); c.moveTo(x, G + 46 + (x % 3) * 12); c.lineTo(x + 34, G + 46 + (x % 3) * 12); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.18)'; for (let x = 10; x < W; x += 53) { c.beginPath(); c.ellipse(x, G + 34 + (x % 5) * 3, 8, 2, 0, 0, TAU); c.fill(); }
}

// ---------- Bases ----------
const TUR_POS = [[60, -62], [60, -112], [60, -162], [60, -212]];
export function turretPos(o, i) {
  const d = o === 0 ? 1 : -1;
  return [BASE_X[o] + d * TUR_POS[i][0], TUR_POS[i][1]];
}

function banner(c, x, y, col, tm, h = 44, w = 30) {
  limb(c, x, y, x, y - h, 3, '#4a3320');
  c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + w * 0.5, y - h + 4 + Math.sin(tm * 4) * 3, x + w, y - h + 2);
  c.lineTo(x + w - 4 + Math.sin(tm * 4 + 1) * 3, y - h + 22); c.quadraticCurveTo(x + w * 0.5, y - h + 20 + Math.sin(tm * 4) * 3, x, y - h + 22); c.closePath(); fillInk(c, col, 1.3);
}
function flame(c, x, y, s, tm) { glow(c, x, y - 4 * s, 18 * s, '#ffb347', 0.7); c.fillStyle = '#ff8a1e'; c.beginPath(); c.moveTo(x - 5 * s, y); c.quadraticCurveTo(x - 6 * s, y - 12 * s, x + Math.sin(tm * 11) * 2 * s, y - 20 * s); c.quadraticCurveTo(x + 6 * s, y - 12 * s, x + 5 * s, y); c.fill(); c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(x - 2.4 * s, y); c.quadraticCurveTo(x - 2 * s, y - 8 * s, x, y - 12 * s); c.quadraticCurveTo(x + 2 * s, y - 8 * s, x + 2.4 * s, y); c.fill(); }
function stoneBlocks(c, x0, y0, x1, y1, bw, bh, col) { c.strokeStyle = col; c.lineWidth = 1.2; for (let y = y0; y < y1; y += bh) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); for (let x = x0 + ((((y - y0) / bh) | 0) % 2 ? bw / 2 : 0); x < x1; x += bw) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.min(y1, y + bh)); c.stroke(); } } }

const BASES = [
  (c, s) => { // Caverna: montanha-toca com presas de mamute
    c.beginPath(); c.moveTo(-84, 0); c.quadraticCurveTo(-80, -110, -30, -150); c.quadraticCurveTo(30, -178, 70, -90); c.quadraticCurveTo(86, -40, 88, 0); c.closePath(); fillInk(c, lg(c, 0, -170, 0, 0, '#a89a8a', '#6a5c50'), 2);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (const [a, b, d, e] of [[-50, -100, -20, -70], [10, -140, 30, -100], [40, -60, 70, -40], [-70, -40, -40, -20]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
    c.beginPath(); c.ellipse(-4, -38, 26, 38, 0, Math.PI, 0); c.lineTo(22, 0); c.lineTo(-30, 0); c.closePath(); fillInk(c, '#1a120c', 2);
    glow(c, -4, -20, 30, '#ff9a3c', 0.28 + 0.1 * Math.sin(s.tm * 7));
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 30, -4); c.quadraticCurveTo(sd * 50, -44, sd * 28, -78); c.quadraticCurveTo(sd * 40, -44, sd * 22, -4); c.closePath(); fillInk(c, '#f3ecd6', 1.6); }
    limb(c, -62, 0, -62, -78, 5, '#6a4224'); for (let i = 0; i < 3; i++) { ellipse(c, -62, -16 - i * 20, 9, 8, '#efe6cc', 1.5); c.fillStyle = INK; c.beginPath(); c.arc(-65, -18 - i * 20, 1.8, 0, TAU); c.arc(-59, -18 - i * 20, 1.8, 0, TAU); c.fill(); }
    flame(c, -62, -78, 0.9, s.tm); flame(c, 52, -2, 0.8, s.tm);
    limb(c, 18, -150, 18, -176, 4, '#6a4224'); limb(c, -8, -158, -8, -184, 4, '#6a4224'); c.fillStyle = '#8a5a34'; c.fillRect(-14, -160, 40, 8);
    banner(c, 6, -176, s.col, s.tm, 48);
  },
  (c, s) => { // Clássica: templo de mármore
    for (let i = 0; i < 3; i++) { rr(c, -86 + i * 6, -10 - i * 10, 172 - i * 12, 10, 1); fillInk(c, lg(c, 0, -20, 0, 0, '#f7f2e6', '#c9c0aa'), 1.5); }
    for (let i = 0; i < 6; i++) { const x = -66 + i * 26; c.beginPath(); c.moveTo(x - 7, -30); c.lineTo(x + 7, -30); c.lineTo(x + 6, -158); c.lineTo(x - 6, -158); c.closePath(); fillInk(c, lg(c, x - 7, 0, x + 7, 0, '#fffaf0', '#cfc6b0'), 1.5); c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1; for (const dx of [-2.5, 2.5]) { c.beginPath(); c.moveTo(x + dx, -32); c.lineTo(x + dx * 0.9, -156); c.stroke(); } rr(c, x - 10, -166, 20, 8, 2); fillInk(c, '#f0e8d4', 1.4); }
    c.fillStyle = '#2a2018'; c.fillRect(-18, -150, 36, 118); c.fillStyle = lg(c, 0, -150, 0, -32, s.col, s.dk); c.fillRect(-14, -146, 28, 110);
    rr(c, -86, -176, 172, 14, 2); fillInk(c, '#f0e8d4', 1.6);
    poly(c, [[-92, -176], [0, -228], [92, -176]], lg(c, 0, -228, 0, -176, '#fffaf0', '#d6ccb4'), 1.8);
    poly(c, [[-62, -180], [0, -214], [62, -180]], '#cdbd96', 1.2); ellipse(c, 0, -190, 11, 11, lg(c, 0, -200, 0, -180, '#f4d27a', '#b88a2a'), 1.6); ellipse(c, 0, -190, 5, 5, s.col, 1.2);
    for (const sd of [-1, 1]) poly(c, [[sd * 92, -176], [sd * 98, -192], [sd * 84, -182]], GOLD_, 1.2);
    banner(c, 0, -228, s.col, s.tm, 40);
  },
  (c, s) => { // Egípcia: pirâmide e pilones
    poly(c, [[-92, 0], [0, -214], [92, 0]], lg(c, -92, 0, 92, -214, '#e6c27a', '#b88a42'), 2);
    poly(c, [[0, -214], [92, 0], [30, 0]], lg(c, 0, -214, 92, 0, '#c99a50', '#8a5e24'), 1.5);
    stoneBlocks(c, -80, -170, 80, -4, 14, 24, 'rgba(90,60,20,.35)');
    poly(c, [[-8, -214], [0, -232], [8, -214]], '#f6d65a', 1.5); glow(c, 0, -226, 28, '#fff0a0', 0.55 + 0.2 * Math.sin(s.tm * 3));
    c.fillStyle = '#1e140c'; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-20, -52); c.lineTo(0, -66); c.lineTo(20, -52); c.lineTo(20, 0); c.fill(); c.fillStyle = s.col; c.fillRect(-16, -48, 32, 5);
    for (const sd of [-1, 1]) { const x = sd * 70; c.beginPath(); c.moveTo(x - 9, 0); c.lineTo(x - 6, -150); c.lineTo(x, -170); c.lineTo(x + 6, -150); c.lineTo(x + 9, 0); c.closePath(); fillInk(c, lg(c, x - 9, 0, x + 9, 0, '#f0d9a0', '#a8802c'), 1.6); poly(c, [[x - 6, -150], [x, -170], [x + 6, -150]], '#f6d65a', 1.2); c.fillStyle = 'rgba(80,50,10,.5)'; for (let i = 0; i < 6; i++) c.fillRect(x - 2.5, -20 - i * 22, 5, 9); }
    ellipse(c, 0, -80, 15, 15, lg(c, 0, -95, 0, -65, '#fff2b0', '#d89a1c'), 1.6); c.strokeStyle = s.col; c.lineWidth = 3; c.beginPath(); c.arc(0, -80, 8, 0, TAU); c.stroke();
    banner(c, -70, -170, s.col, s.tm, 34, 24);
  },
  (c, s) => { // Medieval: castelo
    c.fillStyle = lg(c, 0, -110, 0, 0, '#a5adb8', '#6a7380'); c.fillRect(-84, -112, 168, 112); stoneBlocks(c, -84, -112, 84, 0, 22, 14, 'rgba(0,0,0,.2)'); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-84, -112, 168, 112);
    for (let i = 0; i < 8; i++) { c.fillStyle = '#a5adb8'; c.fillRect(-84 + i * 22, -124, 14, 12); c.strokeRect(-84 + i * 22, -124, 14, 12); }
    rr(c, -34, -196, 68, 90, 2); fillInk(c, lg(c, 0, -196, 0, -106, '#b9c1cc', '#7a8492'), 2); stoneBlocks(c, -34, -196, 34, -106, 17, 14, 'rgba(0,0,0,.2)');
    for (let i = 0; i < 4; i++) { c.fillStyle = '#b9c1cc'; c.fillRect(-34 + i * 18, -208, 12, 12); c.strokeRect(-34 + i * 18, -208, 12, 12); }
    for (const sd of [-1, 1]) { const x = sd * 74; c.fillStyle = lg(c, x - 18, 0, x + 18, 0, '#bcc4cf', '#7a8492'); c.fillRect(x - 17, -170, 34, 170); c.strokeRect(x - 17, -170, 34, 170); poly(c, [[x - 24, -170], [x, -226], [x + 24, -170]], lg(c, x, -226, x, -170, s.col, s.dk), 1.8); c.fillStyle = '#1a1410'; c.fillRect(x - 3, -148, 6, 22); }
    c.fillStyle = '#1a1410'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-22, -52); c.quadraticCurveTo(0, -80, 22, -52); c.lineTo(22, 0); c.fill(); c.strokeStyle = '#6a6e76'; c.lineWidth = 2; for (let i = -16; i <= 16; i += 8) { c.beginPath(); c.moveTo(i, -64 + Math.abs(i) * 0.4); c.lineTo(i, 0); c.stroke(); } for (let y = -12; y > -60; y -= 14) { c.beginPath(); c.moveTo(-22, y); c.lineTo(22, y); c.stroke(); }
    c.fillStyle = '#1a1410'; c.fillRect(-4, -170, 8, 22);
    banner(c, 0, -208, s.col, s.tm, 38); banner(c, 74, -226, s.col, s.tm + 1, 30, 22); banner(c, -74, -226, s.col, s.tm + 2, 30, 22);
  },
  (c, s) => { // Pólvora: forte bastionado
    c.beginPath(); c.moveTo(-96, 0); c.lineTo(-84, -70); c.lineTo(-40, -86); c.lineTo(40, -86); c.lineTo(84, -70); c.lineTo(96, 0); c.closePath(); fillInk(c, lg(c, 0, -86, 0, 0, '#b9a98a', '#7a6c52'), 2); stoneBlocks(c, -90, -80, 90, 0, 20, 13, 'rgba(0,0,0,.22)');
    for (const x of [-62, -22, 62]) { c.fillStyle = '#1a1410'; c.fillRect(x - 7, -58, 14, 12); limb(c, x, -52, x + 18, -54, 6, '#4a4f56'); }
    rr(c, -30, -176, 60, 96, 3); fillInk(c, lg(c, 0, -176, 0, -80, '#cdbd9a', '#8a7a5a'), 2); stoneBlocks(c, -30, -176, 30, -80, 15, 13, 'rgba(0,0,0,.2)');
    c.beginPath(); c.moveTo(-36, -176); c.quadraticCurveTo(0, -226, 36, -176); c.closePath(); fillInk(c, lg(c, 0, -226, 0, -176, s.col, s.dk), 2);
    c.fillStyle = '#1a1410'; for (const y of [-150, -122]) { c.beginPath(); c.moveTo(-5, y + 14); c.lineTo(-5, y); c.quadraticCurveTo(0, y - 8, 5, y); c.lineTo(5, y + 14); c.fill(); }
    ellipse(c, 0, -190, 6, 6, '#e8c46a', 1.3); banner(c, 0, -222, s.col, s.tm, 44, 34);
    for (let i = 0; i < 5; i++) { ellipse(c, -86 + i * 11, -8, 6, 8, '#c9b48a', 1.3); ellipse(c, 38 + i * 11, -8, 6, 8, '#c9b48a', 1.3); }
  },
  (c, s) => { // Moderna: bunker com radar
    c.beginPath(); c.moveTo(-90, 0); c.lineTo(-84, -76); c.lineTo(84, -76); c.lineTo(90, 0); c.closePath(); fillInk(c, lg(c, 0, -76, 0, 0, '#a3a8a0', '#6a6e68'), 2); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1.4; for (const x of [-50, 0, 50]) { c.beginPath(); c.moveTo(x, -76); c.lineTo(x, 0); c.stroke(); }
    c.fillStyle = s.col; c.fillRect(-88, -30, 178, 7); c.fillStyle = '#10161a'; for (const x of [-60, 0, 60]) c.fillRect(x - 16, -64, 32, 10);
    rr(c, -40, -150, 80, 74, 4); fillInk(c, lg(c, 0, -150, 0, -76, '#b6bbb2', '#7a7e76'), 2); c.fillStyle = 'rgba(140,200,230,.8)'; c.fillRect(-30, -136, 60, 18); c.strokeRect(-30, -136, 60, 18);
    limb(c, 0, -150, 0, -190, 4, '#4a4f56'); c.save(); c.translate(0, -190); c.rotate(Math.sin(s.tm * 1.2) * 0.5); c.beginPath(); c.ellipse(0, 0, 30, 9, 0, 0, TAU); fillInk(c, lg(c, -30, 0, 30, 0, '#e6eaee', '#8a949e'), 1.6); c.restore(); limb(c, 0, -190, 0, -202, 2, '#ccc');
    limb(c, 56, -76, 56, -228, 3, '#4a4f56'); glow(c, 56, -230, 14, '#ff5a4a', 0.5 + 0.4 * Math.sin(s.tm * 4)); banner(c, 56, -216, s.col, s.tm, 26, 22);
    for (let i = 0; i < 7; i++) ellipse(c, -92 + i * 13, -6, 8, 6, '#c9b48a', 1.3); for (let i = 0; i < 7; i++) ellipse(c, 14 + i * 13, -6, 8, 6, '#c9b48a', 1.3);
  },
  (c, s) => { // Futurista: cúpula de energia
    const pulse = 0.55 + 0.35 * Math.sin(s.tm * 2.2);
    c.beginPath(); c.arc(0, 0, 96, Math.PI, 0); c.closePath(); c.fillStyle = `rgba(88,255,209,${0.07 + 0.05 * pulse})`; c.fill(); c.strokeStyle = `rgba(88,255,209,${0.35 + 0.25 * pulse})`; c.lineWidth = 2; c.stroke();
    rr(c, -80, -34, 160, 34, 10); fillInk(c, lg(c, 0, -34, 0, 0, '#dfe8f2', '#6a7c92'), 2); c.fillStyle = s.col; c.fillRect(-76, -22, 152, 5);
    rr(c, -52, -104, 104, 74, 12); fillInk(c, lg(c, 0, -104, 0, -30, '#eef4fa', '#7d90a8'), 2);
    rr(c, -28, -178, 56, 78, 12); fillInk(c, lg(c, 0, -178, 0, -100, '#f6fafd', '#8a9db4'), 2);
    c.strokeStyle = '#58ffd1'; c.lineWidth = 2.4; for (const y of [-70, -140]) { c.beginPath(); c.moveTo(-40 * (y > -100 ? 1 : 0.5), y); c.lineTo(40 * (y > -100 ? 1 : 0.5), y); c.stroke(); }
    c.fillStyle = 'rgba(88,255,209,.9)'; c.fillRect(-8, -52, 16, 22); glow(c, 0, -40, 26, '#58ffd1', 0.5 * pulse);
    limb(c, 0, -178, 0, -226, 3, '#cfd9e6');
    c.save(); c.translate(0, -214); c.rotate(s.tm * 1.2); c.strokeStyle = '#58ffd1'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 30, 8, 0, 0, TAU); c.stroke(); c.restore();
    ellipse(c, 0, -230, 10, 10, '#d6fff3', 1.5); glow(c, 0, -230, 34, '#58ffd1', 0.6 * pulse);
    for (const sd of [-1, 1]) { c.save(); c.translate(sd * 86, -60 + Math.sin(s.tm * 1.6 + sd) * 4); poly(c, [[-10, 0], [0, -16], [10, 0], [0, 16]], lg(c, 0, -16, 0, 16, '#9afff0', '#2a8a7c'), 1.4); glow(c, 0, 0, 20, '#58ffd1', 0.6); c.restore(); }
    banner(c, -60, -34, s.col, s.tm, 40, 22);
  },
];
const GOLD_ = '#e0b44a';

// ---------- torretas por era ----------
const TURRETS = [
  (c, f, e0) => { limb(c, 0, 8, -4, -8, 5, '#6a4224'); limb(c, 0, 8, 12, -8, 5, '#6a4224'); c.strokeStyle = '#d8c9a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, -8); c.lineTo(f > 0 ? 18 : 4, 0); c.lineTo(12, -8); c.stroke(); ellipse(c, f > 0 ? 20 : 4, 0, 4, 4, '#a9a39a', 1.2); },
  (c, f) => { limb(c, -4, 8, 4, 0, 5, '#7a5230'); rr(c, -6, -3, 30, 6, 2); fillInk(c, '#8a5a2c', 1.4); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(10, -14); c.quadraticCurveTo(f > 0 ? 8 : 18, 0, 10, 14); c.stroke(); c.strokeStyle = '#b07a3c'; c.lineWidth = 3; c.stroke(); if (!f) limb(c, 2, 0, 28, 0, 2, '#d9c9a4', INK); poly(c, [[28, -2.5], [36, 0], [28, 2.5]], '#cfd6df', 1); },
  (c, f, tm) => { poly(c, [[-5, 10], [-3, -22], [0, -30], [3, -22], [5, 10]], lg(c, -5, 0, 5, 0, '#f0d9a0', '#a8802c'), 1.5); rr(c, -9, -32, 18, 6, 3); fillInk(c, '#8a5a24', 1.4); flame(c, 0, -32, f > 0 ? 1.0 : 0.65, tm); if (f > 0) { glow(c, 16, -26, 24, '#ffb347', f); } },
  (c, f, tm) => { limb(c, -2, 10, 6, -4, 5, '#4a4f56'); c.save(); c.translate(8, -6); c.rotate(f > 0 ? 0.5 : 0.1); c.beginPath(); c.arc(8, 0, 12, 0, TAU); fillInk(c, lg(c, 0, -12, 0, 12, '#5a6068', '#22262a'), 1.6); c.fillStyle = '#ff8a2a'; c.beginPath(); c.ellipse(8, -8, 9, 3, 0, 0, TAU); c.fill(); glow(c, 8, -10, 16, '#ff8a2a', 0.6); if (f > 0) { c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(20, -4); c.quadraticCurveTo(34, 2 + f * 6, 40, 14); c.lineTo(34, 14); c.quadraticCurveTo(28, 6, 20, 4); c.fill(); } c.restore(); },
  (c, f) => { spoke(c, 0, 6, 9); c.save(); c.rotate(-0.12); c.beginPath(); c.moveTo(-10, -6); c.lineTo(26, -4); c.lineTo(30, -6); c.lineTo(30, 6); c.lineTo(26, 4); c.lineTo(-10, 6); c.closePath(); fillInk(c, lg(c, 0, -6, 0, 6, '#d6a860', '#7a5420'), 1.6); c.fillStyle = GOLD_; c.fillRect(6, -6, 3, 12); if (f > 0) { glow(c, 38, 0, 24, '#ffd870', f); c.fillStyle = 'rgba(220,220,220,.8)'; c.beginPath(); c.arc(40 + (1 - f) * 14, -4, 7, 0, TAU); c.fill(); } c.restore(); },
  (c, f) => { rr(c, -12, 4, 18, 8, 2); fillInk(c, '#3b4a33', 1.4); rr(c, -6, -8, 26, 12, 2); fillInk(c, lg(c, 0, -8, 0, 4, '#8a9a6e', '#444f36'), 1.5); limb(c, 18, -2, 38, -2, 4, '#22262a'); poly(c, [[2, -12], [12, -12], [8, 6], [0, 6]], '#5a6a46', 1.2); if (f > 0) { glow(c, 42, -2, 18, '#ffe27a', f); c.fillStyle = '#fff6c4'; c.beginPath(); c.arc(42, -2, 4, 0, TAU); c.fill(); } },
  (c, f, tm) => { rr(c, -10, 4, 20, 8, 3); fillInk(c, '#cfd9e6', 1.4); rr(c, -8, -10, 28, 14, 7); fillInk(c, lg(c, 0, -10, 0, 4, '#f4f8fc', '#7d90a6'), 1.5); c.fillStyle = '#58ffd1'; c.fillRect(2, -6, 14, 3); glow(c, 22, -3, 14, '#58ffd1', 0.5 + f * 0.5); ellipse(c, 22, -3, 4, 4, '#d6fff3', 1.2); if (f > 0) { c.strokeStyle = `rgba(88,255,209,${f})`; c.lineWidth = 5 * f + 1; c.beginPath(); c.moveTo(22, -3); c.lineTo(60, -3); c.stroke(); } },
];
function spoke(c, x, y, r) { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = '#8a5a2c'; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineWidth = 1.6; c.stroke(); } }

// Torre de uma era em 3 tipos: fraca (compacta), média (padrão com placa) e forte (montagem dupla, maior, com selo de patente).
// Os 3 tipos usam o modelo da era (as peças mudam de tamanho/quantidade), por isso são parentes visuais.
const TIER_COL = ['#c98a4a', '#cfd6df', '#ffd24a'];
export function drawTurret(c, e, t, f, tm) {
  c.fillStyle = '#3a3026'; c.fillRect(-24, 10, 34, 5); limb(c, -10, 14, -22, 28, 3, '#3a3026');
  if (t === 2) { c.fillStyle = '#2c241c'; c.fillRect(-28, 10, 42, 5); }
  const sc = [0.82, 1, 1.12][t];
  c.save(); c.scale(sc, sc);
  if (t === 2) { c.save(); c.translate(-2, -14); TURRETS[e](c, f, tm); c.restore(); c.translate(2, 4); }
  TURRETS[e](c, f, tm);
  c.restore();
  // selo de patente: 1, 2 ou 3 pontos
  for (let n = 0; n <= t; n++) { c.beginPath(); c.arc(-14 + n * 7, 20, 2.6, 0, TAU); c.fillStyle = TIER_COL[t]; c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); }
}
export function drawBase(c, o, e, tm, hpf, tur, flash, G, sl = 4, sel = -1) {
  const d = o === 0 ? 1 : -1;
  c.save(); c.translate(BASE_X[o], G); c.scale(d, 1);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 3, 100, 11, 0, 0, TAU); c.fill();
  BASES[e](c, { tm, col: SIDE[o], dk: SIDE_D[o] });
  if (hpf < 0.5) for (let i = 0; i < 3; i++) { const t = (tm * 0.8 + i / 3) % 1; c.fillStyle = `rgba(40,40,40,${0.5 * (1 - t)})`; c.beginPath(); c.arc(-20 + i * 20, -170 - t * 70, 12 + t * 16, 0, TAU); c.fill(); }
  if (hpf < 0.25) { glow(c, 0, -150, 50, '#ff6a1e', 0.5 + 0.2 * Math.sin(tm * 14)); flame(c, -16, -150, 1.4, tm); flame(c, 22, -138, 1.2, tm + 1); }
  for (let i = 0; i < TUR_POS.length; i++) {
    if (i >= sl) continue;                      // slot ainda não comprado: não aparece
    const [tx, ty] = TUR_POS[i];
    c.save(); c.translate(tx, ty);
    if (!tur[i]) { // plataforma vazia, pronta para receber uma torre
      c.setLineDash([5, 4]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.55)'; c.fillStyle = 'rgba(20,30,50,.35)';
      c.beginPath(); c.ellipse(0, 6, 24, 8, 0, 0, TAU); c.fill(); c.stroke(); c.setLineDash([]);
    } else drawTurret(c, tur[i][0], tur[i][1], flash[i] || 0, tm);
    if (i === sel) { // slot escolhido no menu
      c.lineWidth = 3; c.strokeStyle = `rgba(88,255,209,${0.65 + 0.3 * Math.sin(tm * 6)})`;
      c.beginPath(); c.ellipse(0, 6, 32, 11, 0, 0, TAU); c.stroke();
      c.fillStyle = '#58ffd1'; c.beginPath(); c.moveTo(-6, -46); c.lineTo(6, -46); c.lineTo(0, -37); c.closePath(); c.fill();
    }
    c.restore();
  }
  c.restore();
}

// ---------- ícones de interface (64x64) ----------
export function drawTurretIcon(c, e, t) { c.save(); c.translate(26, 36); c.scale(1.5, 1.5); drawTurret(c, e, t, 0, 0.5); c.restore(); }
export function drawIcon(c, type, col = '#ffd27a') {
  c.save(); c.translate(32, 32); c.lineCap = 'round'; c.lineJoin = 'round';
  const arrowUp = (x, y) => { c.fillStyle = '#7ef0a8'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 9, y); c.lineTo(x + 3.5, y); c.lineTo(x + 3.5, y + 10); c.lineTo(x - 3.5, y + 10); c.lineTo(x - 3.5, y); c.lineTo(x - 9, y); c.closePath(); c.fill(); c.stroke(); };
  if (type === 'turret') { rr(c, -18, 8, 36, 12, 3); fillInk(c, '#8a95a6', 2); c.save(); c.rotate(-0.3); rr(c, -6, -8, 34, 14, 5); fillInk(c, lg(c, 0, -8, 0, 6, '#c8d2e0', '#5a6678'), 2); c.restore(); ellipse(c, -4, 4, 10, 10, '#6a7688', 2); }
  else if (type === 'upU') { limb(c, -16, 16, 8, -8, 4, '#cfd6df'); limb(c, -20, 12, -12, 20, 4, '#8a5a2c'); c.beginPath(); c.moveTo(-2, -14); c.lineTo(18, -14); c.lineTo(18, 4); c.quadraticCurveTo(18, 14, 8, 20); c.quadraticCurveTo(-2, 14, -2, 4); c.closePath(); fillInk(c, '#4a7ad8', 2); arrowUp(18, -12); }
  else if (type === 'upT') { c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.arc(-3, 3, 14, 0, TAU); c.moveTo(-3, -16); c.lineTo(-3, 22); c.moveTo(-22, 3); c.lineTo(16, 3); c.stroke(); c.strokeStyle = '#ff7a6a'; c.lineWidth = 3.5; c.stroke(); arrowUp(18, -12); }
  else if (type === 'upG') { for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-4, 14 - i * 8, 14, 5.5, 0, 0, TAU); fillInk(c, lg(c, -18, 0, 10, 0, '#ffe27a', '#d89a1c'), 1.8); } arrowUp(18, -10); }
  else if (type === 'evo') { c.beginPath(); c.arc(0, 0, 22, 0, TAU); fillInk(c, lg(c, 0, -22, 0, 22, '#2a8a7c', '#12504a'), 2); c.strokeStyle = '#d6fff3'; c.lineWidth = 5; for (const y of [2, -9]) { c.beginPath(); c.moveTo(-10, y + 8); c.lineTo(0, y - 2); c.lineTo(10, y + 8); c.stroke(); } }
  else if (type === 'sp') { c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 9 : 22, a = i * Math.PI / 8 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fillInk(c, lg(c, 0, -22, 0, 22, '#e0b0ff', '#7a3ad8'), 2); glow(c, 0, 0, 22, '#fff', 0.5); }
  c.restore();
}
