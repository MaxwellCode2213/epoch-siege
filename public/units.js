// Epoch Siege - unidades desenhadas por código: esqueleto articulado + variações por era.
// Convenção: unidade olhando para +x, pés em y = 0. Cor do time sempre aparece (tabardo, faixa, pluma...).
import { SIDE, SIDE_D, SIDE_L, INK, rr, limb, lg, fillInk, ellipse, poly, glow, mix } from './art.js';

const TAU = Math.PI * 2;

// ---------- braço com cotovelo (IK simples) ----------
function arm(c, sx, sy, hx, hy, col, w = 4.4, skin = '#e8c49a') {
  const dx = hx - sx, dy = hy - sy, l = 9.2;
  const d = Math.min(Math.hypot(dx, dy), 2 * l - 0.2), a = Math.atan2(dy, dx);
  const h = Math.sqrt(Math.max(0, l * l - (d / 2) * (d / 2)));
  let px = -Math.sin(a), py = Math.cos(a);
  if (py < 0) { px = -px; py = -py; }
  const ex = sx + Math.cos(a) * d / 2 + px * h, ey = sy + Math.sin(a) * d / 2 + py * h;
  limb(c, sx, sy, ex, ey, w, col); limb(c, ex, ey, hx, hy, w * 0.92, col);
  c.fillStyle = skin; c.beginPath(); c.arc(hx, hy, w * 0.62, 0, TAU); c.fill();
}

// ---------- armas (origem na mão, +x para frente) ----------
const WOOD = '#8a5a2c', WOOD_D = '#5a3a1c', STEEL = '#cfd6df', STEEL_D = '#7d8794', GOLD = '#e0b44a', BRONZE = '#c89048';
const W = {
  club: (c) => { limb(c, -3, 0, 16, 0, 3.6, WOOD); ellipse(c, 21, 0, 8, 6.5, '#9a6a38'); c.fillStyle = '#e9dcc0'; for (const [x, y] of [[19, -3], [24, 2], [18, 3]]) { c.beginPath(); c.arc(x, y, 1.2, 0, TAU); c.fill(); } },
  bigclub: (c) => { limb(c, -4, 0, 20, 0, 5, WOOD); ellipse(c, 27, 0, 12, 9.5, '#9a6a38', 2); c.fillStyle = '#efe3c8'; for (const [x, y] of [[24, -5], [31, 1], [24, 5], [29, -4]]) { c.beginPath(); c.moveTo(x, y - 2.5); c.lineTo(x + 3.2, y + 1.5); c.lineTo(x - 3.2, y + 1.5); c.fill(); } },
  spear: (c, t = 'bronze') => { limb(c, -12, 0, 38, 0, 2.6, WOOD); poly(c, [[36, -3.4], [50, 0], [36, 3.4]], t === 'stone' ? '#a7adb5' : t === 'steel' ? STEEL : BRONZE, 1.2); },
  pike: (c) => { limb(c, -16, 0, 56, 0, 2.6, WOOD); poly(c, [[54, -3], [68, 0], [54, 3]], STEEL, 1.2); c.fillStyle = '#c33'; c.fillRect(48, -2, 5, 4); },
  khopesh: (c) => { limb(c, -3, 0, 8, 0, 3.2, WOOD_D); c.beginPath(); c.moveTo(8, -2); c.quadraticCurveTo(28, -6, 32, 11); c.lineTo(27, 11); c.quadraticCurveTo(24, 1, 8, 2); c.closePath(); fillInk(c, lg(c, 8, -4, 32, 11, '#f4d26a', '#b88a2a'), 1.4); },
  sword: (c) => { limb(c, -5, 0, 4, 0, 3, WOOD_D); c.fillStyle = GOLD; c.fillRect(3, -5.5, 2.4, 11); poly(c, [[5, -2.2], [31, -1.2], [37, 0], [31, 1.2], [5, 2.2]], lg(c, 5, -2, 5, 2, '#f1f4f8', STEEL_D), 1.2); },
  axe: (c) => { limb(c, -7, 0, 28, 0, 3, WOOD); poly(c, [[19, -2], [23, -14], [32, -10], [30, 0], [32, 10], [23, 14], [19, 2]], lg(c, 19, -14, 32, 14, '#e8edf3', STEEL_D), 1.4); },
  maul: (c) => { limb(c, -7, 0, 26, 0, 4, WOOD); rr(c, 20, -10, 18, 20, 3); fillInk(c, lg(c, 20, -10, 38, 10, BRONZE, '#8a5a24'), 1.6); c.fillStyle = '#5a3a1c'; c.fillRect(27, -10, 3, 20); },
  mace: (c) => { limb(c, -6, 0, 24, 0, 3.2, WOOD); ellipse(c, 29, 0, 7, 7, lg(c, 22, -7, 36, 7, '#9aa4b0', '#4a525c'), 1.6); c.fillStyle = '#c9d0d8'; for (let i = 0; i < 6; i++) { const a = i * 1.05; c.beginPath(); c.moveTo(29 + Math.cos(a) * 6, Math.sin(a) * 6); c.lineTo(29 + Math.cos(a) * 11, Math.sin(a) * 11); c.lineTo(29 + Math.cos(a + 0.4) * 6, Math.sin(a + 0.4) * 6); c.fill(); } },
  staff: (c, s) => { limb(c, -12, 0, 30, 0, 3, '#c8a850'); glow(c, 34, 0, 15, '#7fe8ff', 0.8); ellipse(c, 34, 0, 5.5, 5.5, '#bff6ff', 1.5); c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.arc(34, 0, 8, -2.4, 2.4); c.stroke(); },
  grenade: (c) => { ellipse(c, 2, 0, 4, 4, '#2d3238', 1.4); c.fillStyle = '#e9a23a'; c.fillRect(1, -7, 2, 3); },
  blade: (c, s, ap) => { rr(c, -4, -2.5, 10, 5, 2); fillInk(c, '#46505c', 1.2); const l = 28 + (ap >= 0 ? 4 : 0); c.strokeStyle = 'rgba(80,255,220,.35)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, 0); c.lineTo(6 + l, 0); c.stroke(); c.strokeStyle = '#eafffb'; c.lineWidth = 3; c.beginPath(); c.moveTo(6, 0); c.lineTo(6 + l, 0); c.stroke(); },
  exofist: (c) => { rr(c, -2, -8, 22, 16, 4); fillInk(c, lg(c, 0, -8, 0, 8, '#cfdbe8', '#6a7a8c'), 1.6); glow(c, 10, 0, 10, '#58ffd1', 0.9); c.fillStyle = '#58ffd1'; c.beginPath(); c.arc(10, 0, 3, 0, TAU); c.fill(); },
};

// armas de duas mãos / projétil: desenhadas com recuo e clarão
function flash(c, x, ap, col = '#ffd870') { if (ap >= 0 && ap < 0.3) { glow(c, x, 0, 14, col, 0.95); c.fillStyle = '#fff6c4'; c.beginPath(); c.arc(x, 0, 4 * (1 - ap / 0.3) + 1, 0, TAU); c.fill(); } }
const GUN = {
  musket: (c, s, ap) => { rr(c, -12, -2.6, 18, 5.2, 2); fillInk(c, lg(c, 0, -3, 0, 3, '#a4703a', '#5e3a18'), 1.3); limb(c, 5, 0, 40, 0, 2.4, '#6b6f76'); c.fillStyle = GOLD; c.fillRect(14, -3, 2, 6); flash(c, 43, ap); },
  rifle: (c, s, ap) => { rr(c, -8, -3, 24, 6, 2); fillInk(c, '#3f4c3c', 1.3); limb(c, 16, 0, 32, 0, 2.2, '#22262a'); c.fillStyle = '#2a2f33'; c.fillRect(5, 2, 4, 8); flash(c, 35, ap, '#fff1a0'); },
  rocket: (c, s, ap) => { rr(c, -16, -4, 48, 8, 3); fillInk(c, lg(c, 0, -4, 0, 4, '#6a7a58', '#38442e'), 1.4); c.fillStyle = s.col; c.fillRect(2, -4, 4, 8); c.fillStyle = '#2a2f33'; c.fillRect(22, -6, 3, 3); if (ap >= 0 && ap < 0.4) { poly(c, [[-16, -3], [-40 + ap * 20, 0], [-16, 3]], '#ffb347', 0); glow(c, -22, 0, 18, '#fff1a0', 0.9); } },
  plasma: (c, s, ap) => { rr(c, -8, -4, 30, 8, 4); fillInk(c, lg(c, 0, -4, 0, 4, '#eef4fa', '#8a9bb0'), 1.3); c.fillStyle = s.col; c.fillRect(4, -2, 8, 4); glow(c, 24, 0, 10, '#58ffd1', 0.9); c.fillStyle = '#d6fff3'; c.beginPath(); c.arc(24, 0, 3, 0, TAU); c.fill(); flash(c, 30, ap, '#7fffe0'); },
  crossbow: (c, s, ap) => { limb(c, -8, 0, 18, 0, 3.4, WOOD); c.strokeStyle = INK; c.lineWidth = 4.4; c.beginPath(); c.moveTo(14, -11); c.quadraticCurveTo(22, 0, 14, 11); c.stroke(); c.strokeStyle = '#6a4a2a'; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = '#ddd'; c.lineWidth = 1; c.beginPath(); c.moveTo(14, -11); c.lineTo(ap >= 0 && ap < 0.5 ? 14 : 8, 0); c.lineTo(14, 11); c.stroke(); if (ap < 0 || ap > 0.5) limb(c, 6, 0, 24, 0, 1.6, '#caa', INK); },
};

// ---------- cabeças ----------
function head(c, t, L, s, x, y) {
  const r = 6.6;
  ellipse(c, x, y, r, r, lg(c, x, y - r, x, y + r, mix(L.skin, '#ffffff', 0.15), L.skin), 1.5);
  const side = s.col, sd = s.dk;
  switch (t) {
    case 'hair': c.beginPath(); c.moveTo(x - 7, y + 1); c.quadraticCurveTo(x - 9, y - 10, x + 1, y - 9); c.quadraticCurveTo(x + 8, y - 8, x + 6, y - 2); c.lineTo(x + 3, y - 3); c.lineTo(x - 2, y - 5); c.lineTo(x - 5, y + 2); c.closePath(); fillInk(c, L.hc || '#3a2616', 1.2);
      limb(c, x - 5, y - 4, x + 7, y - 4, 2.2, side); c.fillStyle = '#f3ead0'; c.beginPath(); c.moveTo(x - 6, y - 4); c.lineTo(x - 11, y - 11); c.lineTo(x - 3, y - 6); c.fill(); break;
    case 'crest': c.beginPath(); c.arc(x, y - 1, 8, Math.PI, 0); c.lineTo(x + 8, y + 5); c.lineTo(x + 4, y + 7); c.lineTo(x + 3, y + 1); c.lineTo(x - 7, y + 1); c.closePath(); fillInk(c, lg(c, x - 8, y - 9, x + 8, y + 6, '#f0c773', '#a8742c'), 1.4);
      c.beginPath(); c.moveTo(x - 7, y - 6); c.quadraticCurveTo(x - 2, y - 20, x + 10, y - 10); c.lineTo(x + 7, y - 7); c.quadraticCurveTo(x, y - 13, x - 5, y - 4); c.closePath(); fillInk(c, side, 1.2); break;
    case 'cap': c.beginPath(); c.moveTo(x - 7, y - 2); c.quadraticCurveTo(x - 6, y - 12, x + 4, y - 11); c.quadraticCurveTo(x + 12, y - 12, x + 11, y - 6); c.quadraticCurveTo(x + 6, y - 7, x + 7, y - 2); c.closePath(); fillInk(c, side, 1.3); break;
    case 'nemes': c.beginPath(); c.moveTo(x - 8, y - 2); c.quadraticCurveTo(x - 7, y - 11, x + 2, y - 10); c.quadraticCurveTo(x + 9, y - 9, x + 8, y - 2); c.lineTo(x + 6, y + 12); c.lineTo(x - 9, y + 12); c.closePath(); fillInk(c, GOLD, 1.3);
      c.strokeStyle = side; c.lineWidth = 1.8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 8, y - 4 + i * 4); c.lineTo(x + 7, y - 4 + i * 4); c.stroke(); }
      ellipse(c, x + 1, y + 1, r - 0.6, r - 0.4, lg(c, x, y - 6, x, y + 6, mix(L.skin, '#fff', 0.15), L.skin), 1.2); c.fillStyle = GOLD; c.beginPath(); c.arc(x + 6.5, y - 7, 2, 0, TAU); c.fill(); break;
    case 'wrap': ellipse(c, x, y - 4, 8.5, 6, '#efe6cf', 1.4); c.strokeStyle = side; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 4, 7, 3.4, 6.1); c.stroke(); poly(c, [[x - 6, y - 1], [x - 13, y + 6], [x - 8, y + 6]], '#efe6cf', 1.2); break;
    case 'helm': c.beginPath(); c.moveTo(x - 8, y + 1); c.lineTo(x - 7, y - 7); c.quadraticCurveTo(x, y - 13, x + 7, y - 7); c.lineTo(x + 8, y + 1); c.lineTo(x + 5.5, y + 1); c.lineTo(x + 5, y + 6); c.lineTo(x + 3.5, y + 6); c.lineTo(x + 3.5, y + 1); c.closePath(); fillInk(c, lg(c, x - 8, y - 12, x + 8, y + 4, '#e5eaf0', '#7a8693'), 1.4); break;
    case 'greathelm': c.beginPath(); c.moveTo(x - 8, y - 9); c.lineTo(x + 8, y - 9); c.lineTo(x + 9, y + 8); c.lineTo(x - 8, y + 8); c.closePath(); fillInk(c, lg(c, x - 8, y - 9, x + 9, y + 8, '#dfe5ec', '#6c7886'), 1.5);
      c.fillStyle = '#10151a'; c.fillRect(x - 6, y - 3, 14, 2.6); c.fillRect(x + 4, y + 1, 1.6, 6); limb(c, x - 2, y - 9, x - 6, y - 18, 3.4, side); limb(c, x - 6, y - 18, x - 12, y - 14, 3, side); break;
    case 'morion': c.beginPath(); c.arc(x, y - 2, 8, Math.PI, 0); c.lineTo(x + 12, y - 1); c.lineTo(x - 12, y - 1); c.closePath(); fillInk(c, lg(c, x - 10, y - 10, x + 10, y, '#d3d9e0', '#6d7886'), 1.4); c.beginPath(); c.moveTo(x - 4, y - 10); c.lineTo(x + 1, y - 15); c.lineTo(x + 5, y - 9); c.closePath(); fillInk(c, side, 1.1); break;
    case 'tricorn': c.beginPath(); c.moveTo(x - 12, y - 3); c.lineTo(x - 5, y - 12); c.lineTo(x + 4, y - 12); c.lineTo(x + 13, y - 3); c.lineTo(x + 3, y - 6); c.lineTo(x - 4, y - 6); c.closePath(); fillInk(c, '#2a2a34', 1.4); limb(c, x - 12, y - 3, x - 5, y - 12, 1.8, side, side); limb(c, x + 13, y - 3, x + 4, y - 12, 1.8, side, side); c.strokeStyle = '#f3eee0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, y - 12); c.quadraticCurveTo(x - 2, y - 20, x + 5, y - 18); c.stroke(); break;
    case 'busby': rr(c, x - 6, y - 17, 13, 14, 3); fillInk(c, '#3a2c28', 1.4); c.fillStyle = side; c.fillRect(x - 6, y - 8, 13, 2.6); limb(c, x + 1, y - 17, x + 4, y - 24, 2.4, '#f3eee0'); break;
    case 'cap6': c.beginPath(); c.moveTo(x - 8, y + 1); c.quadraticCurveTo(x - 9, y - 10, x + 1, y - 10); c.quadraticCurveTo(x + 10, y - 9, x + 8, y - 1); c.lineTo(x + 8, y + 1); c.closePath(); fillInk(c, lg(c, x - 8, y - 10, x + 8, y, '#6b7a56', '#38442e'), 1.4); c.fillStyle = side; c.fillRect(x - 8, y - 3, 16, 2.2); break;
    case 'visor': c.beginPath(); c.moveTo(x - 8, y + 3); c.lineTo(x - 8, y - 5); c.quadraticCurveTo(x, y - 13, x + 8, y - 5); c.lineTo(x + 8, y + 3); c.lineTo(x + 2, y + 6); c.closePath(); fillInk(c, lg(c, x - 8, y - 12, x + 8, y + 6, '#f2f7fc', '#7d90a6'), 1.4); c.fillStyle = '#58ffd1'; c.fillRect(x - 1, y - 4, 9, 3.4); glow(c, x + 4, y - 2.5, 8, '#58ffd1', 0.7); c.fillStyle = side; c.fillRect(x - 8, y - 1, 6, 2); break;
    case 'cyber': c.beginPath(); c.moveTo(x - 8, y - 2); c.quadraticCurveTo(x - 6, y - 11, x + 3, y - 10); c.lineTo(x + 8, y - 3); c.lineTo(x + 6, y + 5); c.lineTo(x - 1, y + 6); c.lineTo(x - 8, y + 4); c.closePath(); fillInk(c, lg(c, x - 8, y - 10, x + 8, y + 6, '#cdd6e0', '#56606c'), 1.4); c.fillStyle = '#ff4d5e'; c.fillRect(x + 1, y - 3, 6, 2.6); glow(c, x + 4, y - 1.8, 8, '#ff4d5e', 0.8); c.fillStyle = side; c.fillRect(x - 7, y - 7, 5, 2); break;
    case 'plain': default: break;
  }
  if (t === 'hair' || t === 'cap' || t === 'nemes' || t === 'plain' || t === 'wrap') { c.fillStyle = INK; c.beginPath(); c.arc(x + 2.6, y + 0.4, 0.95, 0, TAU); c.fill(); }
}

// ---------- tronco ----------
function torso(c, t, L, s, sx) {
  const top = L.top, top2 = L.top2;
  c.beginPath(); c.moveTo(-6.5, -18); c.lineTo(-6.8, -30); c.quadraticCurveTo(sx - 7, -37.5, sx - 2, -37.5); c.lineTo(sx + 5, -37.5); c.quadraticCurveTo(sx + 8.5, -36, 8.2, -30); c.lineTo(7.2, -18); c.closePath();
  fillInk(c, lg(c, 0, -38, 0, -18, top, top2), 1.6);
  switch (t) {
    case 'fur': c.fillStyle = mix(top2, '#000', 0.25); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-7 + i * 3.4, -19); c.lineTo(-5.3 + i * 3.4, -14); c.lineTo(-3.6 + i * 3.4, -19); c.fill(); } c.fillStyle = '#d9c9a4'; c.beginPath(); c.arc(sx + 1, -36, 4.5, 0, Math.PI); c.fill();
      c.fillStyle = s.col; c.beginPath(); c.moveTo(-6, -19); c.lineTo(6, -19); c.lineTo(4, -10); c.lineTo(-4, -10); c.closePath(); fillInk(c, s.col, 1.2); break;
    case 'tunic': c.fillStyle = s.col; c.fillRect(-6.8, -37, 14, 16); c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(-6.8, -37, 14, 16); c.fillStyle = '#6a4424'; c.fillRect(-7, -24, 14.4, 3.2);
      for (let i = 0; i < 3; i++) { c.fillStyle = mix(s.col, '#000', 0.2); c.fillRect(-6 + i * 4.4, -21, 3.6, 7); c.strokeRect(-6 + i * 4.4, -21, 3.6, 7); }
      if (L.plate) { c.beginPath(); c.moveTo(-6, -36); c.lineTo(sx + 6, -36); c.lineTo(5, -25); c.lineTo(-5, -25); c.closePath(); fillInk(c, lg(c, -6, -36, 6, -25, '#f0c773', '#a8742c'), 1.3); } break;
    case 'kilt': c.fillStyle = '#f2e8d2'; c.beginPath(); c.moveTo(-7, -22); c.lineTo(8, -22); c.lineTo(10, -8); c.lineTo(-9, -8); c.closePath(); fillInk(c, '#f2e8d2', 1.4); c.fillStyle = s.col; c.fillRect(-9, -11, 19, 3); c.fillStyle = GOLD; c.fillRect(-7, -23, 15, 2.6);
      c.beginPath(); c.arc(sx + 1, -36, 7.5, 0, Math.PI); fillInk(c, GOLD, 1.3); c.fillStyle = s.col; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(sx - 4 + i * 3.4, -32.6, 1.3, 0, TAU); c.fill(); } break;
    case 'mail': c.fillStyle = 'rgba(255,255,255,.28)'; for (let y = -35; y < -20; y += 3.6) for (let x = -5; x < 8; x += 3.6) { c.beginPath(); c.arc(x + ((y / 3.6) & 1 ? 1.8 : 0), y, 1.1, 0, TAU); c.fill(); }
      c.beginPath(); c.moveTo(-3.5, -37); c.lineTo(5, -37); c.lineTo(6, -12); c.lineTo(-4.5, -12); c.closePath(); fillInk(c, s.col, 1.3); c.fillStyle = '#f3eee0'; c.fillRect(-0.5, -33, 2.2, 14); c.fillRect(-4, -28, 9.4, 2.2); break;
    case 'plate': c.beginPath(); c.moveTo(-6, -37); c.lineTo(sx + 6, -37); c.lineTo(6, -21); c.lineTo(-5, -21); c.closePath(); fillInk(c, lg(c, -6, -37, 6, -21, '#f1f5fa', '#69778a'), 1.4); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3, -35); c.lineTo(-3, -24); c.stroke();
      c.beginPath(); c.moveTo(-6.4, -36); c.lineTo(7.4, -24); c.lineTo(7.4, -20); c.lineTo(-6.4, -32); c.closePath(); fillInk(c, s.col, 1.2); c.fillStyle = '#6a4424'; c.fillRect(-7, -22, 14.4, 3); break;
    case 'coat': c.beginPath(); c.moveTo(-6.8, -37); c.lineTo(sx + 6, -37); c.lineTo(9.5, -10); c.lineTo(-9.5, -10); c.closePath(); fillInk(c, lg(c, 0, -37, 0, -10, s.col, s.dk), 1.5); c.strokeStyle = '#f3eee0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-5, -36); c.lineTo(6, -22); c.moveTo(6, -36); c.lineTo(-5, -22); c.stroke(); c.fillStyle = GOLD; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0.5, -32 + i * 5, 1.2, 0, TAU); c.fill(); } c.fillStyle = '#222'; c.fillRect(-7, -22, 14.4, 2.4); break;
    case 'camo': c.fillStyle = '#556a42'; c.beginPath(); c.arc(-2, -30, 3, 0, TAU); c.arc(4, -25, 3.6, 0, TAU); c.fill(); c.fillStyle = '#2f3a28'; c.beginPath(); c.arc(3, -33, 2.4, 0, TAU); c.arc(-3, -23, 2.6, 0, TAU); c.fill();
      rr(c, -5, -26, 5, 6, 1); fillInk(c, '#3b4a33', 1.1); rr(c, 1, -26, 5, 6, 1); fillInk(c, '#3b4a33', 1.1); c.fillStyle = s.col; c.fillRect(-6.8, -37, 14, 3); break;
    case 'suit': c.strokeStyle = s.col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-4, -35); c.lineTo(-4, -22); c.moveTo(5, -35); c.lineTo(5, -22); c.moveTo(-6, -29); c.lineTo(7, -29); c.stroke(); glow(c, 0.5, -29, 8, s.col, 0.7); c.fillStyle = '#e9fffb'; c.beginPath(); c.arc(0.5, -29, 2.4, 0, TAU); c.fill(); c.fillStyle = '#1d242c'; c.fillRect(-7, -22, 14.4, 3); break;
    case 'robe': c.beginPath(); c.moveTo(-7, -37); c.lineTo(sx + 6, -37); c.lineTo(11, -2); c.lineTo(-11, -2); c.closePath(); fillInk(c, lg(c, 0, -37, 0, -2, '#f7f0dc', '#cdbf99'), 1.5); c.fillStyle = GOLD; c.fillRect(-11, -5, 22, 3); c.beginPath(); c.moveTo(-6, -37); c.lineTo(8, -20); c.lineTo(8, -15); c.lineTo(-6, -32); c.closePath(); fillInk(c, s.col, 1.2); break;
    case 'exo': c.fillStyle = '#1f2830'; c.fillRect(-7, -22, 14.6, 4); poly(c, [[-9, -37], [-5, -42], [sx + 10, -42], [sx + 13, -36], [9, -30], [-8, -30]], lg(c, 0, -42, 0, -28, '#e6eef6', '#6b7c90'), 1.6); glow(c, 0.5, -26, 9, s.col, 0.9); c.fillStyle = '#fff'; c.beginPath(); c.arc(0.5, -26, 2.6, 0, TAU); c.fill(); c.fillStyle = s.col; c.fillRect(-8, -35, 4, 4); break;
  }
}

// ---------- boneco articulado ----------
// L: skin, top, top2, legs, boots, torso, head, hc, weapon, off, big, lw, plate, seated, noLegs, gun, stance
function human(c, s, L) {
  const sw = s.sw, cs = s.cs, ap = s.ap;
  const lw = L.lw || 1;
  c.save();
  if (L.big) c.scale(L.big, L.big);
  const lean = ap >= 0 ? Math.sin(ap * Math.PI) * 3 : 0;
  const sx = 1 + lean;
  const skin = L.skin;
  // pernas
  if (!L.noLegs) {
    for (const sd of [-1, 1]) {
      const p = sd * sw, lift = Math.max(0, sd * cs) * 5;
      const fx = L.seated ? 7 + sd * 2 : p * 9, fy = L.seated ? -2 + sd * 3 : -lift;
      const kx = L.seated ? 8 : fx * 0.5 + 3, ky = L.seated ? -9 : -10 - lift * 0.5;
      const col = sd < 0 ? mix(L.legs, '#000', 0.25) : L.legs;
      limb(c, -1, -19, kx, ky, 6 * lw, col); limb(c, kx, ky, fx, fy, 5.2 * lw, col);
      ellipse(c, fx + 2, fy - 0.8, 5.2 * lw, 2.8, L.boots, 1.3);
    }
  } else {
    limb(c, -1, -19, 6, -14, 6 * lw, L.legs);
  }
  // braço do fundo (mão de apoio) antes do tronco
  const S = [sx + 3, -35];
  const wp = L.weapon, gun = L.gun;
  const hand = armHands(s, L, S, wp, gun, sx);
  arm(c, S[0] - 3, S[1] + 1, hand.h2[0], hand.h2[1], mix(L.arm || L.top, '#000', 0.2), 4.2 * lw, skin);
  if (L.off === 'hoplon') { ellipse(c, hand.h2[0] + 3, hand.h2[1] - 2, 12, 12, lg(c, 0, -12, 0, 12, '#e0b062', '#9a6a28'), 1.8); ellipse(c, hand.h2[0] + 3, hand.h2[1] - 2, 5.5, 5.5, s.col, 1.4); }
  // tronco + cabeça
  torso(c, L.torso, L, s, sx);
  if (L.cape) { c.beginPath(); c.moveTo(-6, -35); c.quadraticCurveTo(-18 - Math.abs(sw) * 2, -22, -15 - Math.abs(sw) * 3, -6); c.lineTo(-6, -14); c.closePath(); fillInk(c, s.col, 1.3); }
  head(c, L.head, L, s, sx + 2, -44);
  // arma / braço principal
  arm(c, S[0], S[1], hand.h1[0], hand.h1[1], L.arm || L.top, 4.4 * lw, skin);
  if (L.off === 'kite' || L.off === 'tower') {
    c.save(); c.translate(hand.h2[0] + 1, hand.h2[1] - 4);
    if (L.off === 'kite') { c.beginPath(); c.moveTo(-8, -12); c.lineTo(8, -12); c.lineTo(8, 4); c.quadraticCurveTo(8, 12, 0, 17); c.quadraticCurveTo(-8, 12, -8, 4); c.closePath(); fillInk(c, lg(c, -8, -12, 8, 17, s.col, s.dk), 1.8); c.fillStyle = '#f3eee0'; c.fillRect(-1.2, -10, 2.4, 22); c.fillRect(-6, -3, 12, 2.4); }
    else { rr(c, -6, -22, 13, 34, 4); fillInk(c, lg(c, -6, -22, 7, 12, '#e6edf4', '#6a788a'), 1.8); c.fillStyle = s.col; c.fillRect(-6, -8, 13, 6); }
    c.restore();
  }
  // arma
  c.save(); c.translate(hand.h1[0], hand.h1[1]); c.rotate(hand.ang);
  if (gun) GUN[gun](c, s, ap); else if (wp === 'spear') W.spear(c, L.tip); else if (wp === 'staff') W.staff(c, s); else if (wp === 'bow') bow(c, s, ap); else if (wp === 'sling') sling(c, s, ap); else if (W[wp]) W[wp](c, s, ap);
  c.restore();
  if (L.tuft) L.tuft(c, s);
  c.restore();
}

function bow(c, s, ap) {
  // arco com a mão de apoio na frente; aqui desenhamos arco + flecha relativos à mão
  const pull = ap >= 0 ? (ap < 0.6 ? ap / 0.6 : 0) : 0.2;
  c.strokeStyle = INK; c.lineWidth = 4.4; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(11, 0, 0, 17); c.stroke();
  c.strokeStyle = '#a06a30'; c.lineWidth = 2.6; c.stroke();
  c.strokeStyle = '#eee'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -17); c.lineTo(-pull * 10, 0); c.lineTo(0, 17); c.stroke();
  if (ap < 0 || ap < 0.6) { limb(c, -pull * 10, 0, 22, 0, 1.4, '#d9c9a4', INK); poly(c, [[22, -2.2], [27, 0], [22, 2.2]], STEEL, 0.8); }
}
function sling(c, s, ap) {
  if (ap >= 0) { const a = ap * 16; c.strokeStyle = '#d8c9a0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); c.stroke(); ellipse(c, Math.cos(a) * 13, Math.sin(a) * 13, 3.4, 3.4, '#a9a39a', 1.2); }
  else { c.strokeStyle = '#d8c9a0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(-2, 11); c.stroke(); ellipse(c, -2, 12, 3.2, 3.2, '#a9a39a', 1.2); }
}

// calcula posição das mãos e ângulo da arma conforme o tipo
function armHands(s, L, S, wp, gun, sx) {
  const sw = s.sw, ap = s.ap;
  let h1 = [S[0] + 7, S[1] + 8 + sw * 1.5], h2 = [S[0] - 1 - sw * 3, S[1] + 14], ang = 0;
  const two = gun || wp === 'maul' || wp === 'axe' || wp === 'pike';
  if (gun) {
    const rec = ap >= 0 && ap < 0.3 ? -3 * (1 - ap / 0.3) : 0;
    h1 = [S[0] + 12 + rec, S[1] + 3]; h2 = [S[0] + 22 + rec, S[1] + 3]; ang = -0.02;
    if (gun === 'rocket') { h1 = [S[0] + 6, S[1] - 1]; h2 = [S[0] + 14, S[1] + 4]; ang = -0.05; }
    if (gun === 'crossbow' || gun === 'musket') { h1 = [S[0] + 10 + rec, S[1] + 4]; h2 = [S[0] + 21 + rec, S[1] + 4]; }
  } else if (wp === 'bow') {
    h2 = [S[0] + 13, S[1] + 2]; h1 = [S[0] + 13 - (ap >= 0 ? (ap < 0.6 ? ap / 0.6 : 0) : 0.2) * 10, S[1] + 2]; ang = 0;
    return { h1: h2, h2: h1, ang: 0, bow: true };
  } else if (wp === 'sling') {
    if (ap >= 0) { h1 = [S[0] + 5, S[1] - 11]; ang = 0; } else { h1 = [S[0] + 8, S[1] + 7]; ang = 0; }
  } else if (wp === 'spear' || wp === 'pike') {
    const th = ap >= 0 ? Math.sin(ap * Math.PI) : 0;
    h1 = [S[0] + 9 + th * 10, S[1] + 6 - th * 2]; ang = ap >= 0 ? -0.08 : -0.85; h2 = [S[0] + 3, S[1] + 12];
    if (wp === 'pike') { h2 = [S[0] + 17 + th * 10, S[1] + 4]; ang = ap >= 0 ? -0.05 : -0.5; }
  } else if (wp === 'grenade') {
    h1 = ap >= 0 ? [S[0] + 4 + ap * 14, S[1] - 12 + ap * 16] : [S[0] + 8, S[1] + 7];
  } else if (wp === 'staff') {
    h1 = [S[0] + 7, S[1] + 5]; ang = -1.3 + sw * 0.05; if (ap >= 0) { ang = -0.4 + Math.sin(ap * Math.PI) * 0.7; h1 = [S[0] + 9, S[1] + 3]; }
  } else { // armas de golpe
    const a = ap >= 0 ? -2.2 + ap * 3.0 : -0.5 + sw * 0.12;
    const R = (wp === 'bigclub' || wp === 'maul' || wp === 'axe') ? 13 : 14;
    h1 = [S[0] + Math.cos(a) * R * 0.75 + 3, S[1] + Math.sin(a) * R + 8]; ang = a + 0.35;
    if (two) h2 = [h1[0] - 4, h1[1] + 2];
  }
  if (two && !gun && wp !== 'pike') h2 = [h1[0] - 3, h1[1] + 1];
  return { h1, h2, ang, bow: false };
}

// ---------- montarias ----------
function horse(c, s, coat, bard, run) {
  const g = run;
  const leg = (x, i, back) => { const a = Math.sin(g + i * 1.7), lift = Math.max(0, Math.cos(g + i * 1.7)) * 6; limb(c, x, -26, x + a * 10, -3 - lift, 4.6, back ? mix(coat, '#000', 0.25) : coat); ellipse(c, x + a * 10 + 1, -2 - lift, 3.6, 2, '#2a1c14', 1.2); };
  leg(-16, 0, true); leg(14, 1, true);
  c.beginPath(); c.moveTo(-26, -36); c.quadraticCurveTo(-36, -24, -30, -18); c.quadraticCurveTo(-24, -26, -22, -34); c.closePath(); fillInk(c, mix(coat, '#000', 0.35), 1.2);
  ellipse(c, 0, -33, 26, 11, lg(c, 0, -44, 0, -22, mix(coat, '#fff', 0.15), mix(coat, '#000', 0.2)), 1.6);
  c.beginPath(); c.moveTo(14, -40); c.quadraticCurveTo(24, -46, 26, -58); c.lineTo(34, -56); c.quadraticCurveTo(32, -42, 22, -28); c.closePath(); fillInk(c, coat, 1.5);
  ellipse(c, 33, -57, 8, 4.6, coat, 1.5, 0.5); c.fillStyle = INK; c.beginPath(); c.arc(32, -59, 1, 0, TAU); c.fill();
  poly(c, [[26, -60], [27, -66], [30, -60]], coat, 1.2);
  c.strokeStyle = mix(coat, '#000', 0.5); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(24, -62); c.quadraticCurveTo(18, -52, 14, -42); c.stroke();
  leg(-12, 2, false); leg(20, 3, false);
  if (bard) { c.beginPath(); c.moveTo(-20, -42); c.lineTo(14, -42); c.lineTo(15, -24); for (let i = 0; i < 6; i++) c.lineTo(15 - (i + 1) * 5.8, -24 + (i % 2 ? 0 : 5)); c.lineTo(-20, -26); c.closePath(); fillInk(c, lg(c, 0, -42, 0, -22, s.col, s.dk), 1.4); c.fillStyle = '#f3eee0'; c.fillRect(-20, -42, 34, 2.6);
    poly(c, [[29, -63], [38, -57], [34, -52], [26, -57]], lg(c, 26, -63, 38, -52, '#e6edf4', '#7a8896'), 1.2); }
}

function dino(c, s, run) {
  const g = run, G = '#6fae4a', GD = '#3f7a2c';
  const leg = (x, i, back) => { const a = Math.sin(g + i * 3.1), lift = Math.max(0, Math.cos(g + i * 3.1)) * 7; const col = back ? GD : G;
    limb(c, x, -24, x + 4 + a * 7, -12 - lift * 0.6, 9, col); limb(c, x + 4 + a * 7, -12 - lift * 0.6, x + 2 + a * 11, -3 - lift, 6, col);
    c.fillStyle = '#e9e1c8'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x + 2 + a * 11 + k * 3, -2 - lift); c.lineTo(x + 6 + a * 11 + k * 3, 1 - lift); c.lineTo(x + 0 + a * 11 + k * 3, 1 - lift); c.fill(); } };
  leg(-14, 0, true);
  c.beginPath(); c.moveTo(-26, -40); c.quadraticCurveTo(-52, -34, -66, -22); c.quadraticCurveTo(-48, -28, -26, -22); c.closePath(); fillInk(c, G, 1.6);
  ellipse(c, -4, -34, 28, 16, lg(c, 0, -50, 0, -18, '#8bcc60', GD), 1.8);
  c.fillStyle = '#d9e8a8'; c.beginPath(); c.ellipse(-2, -26, 20, 6, 0, 0, Math.PI); c.fill();
  for (let i = 0; i < 6; i++) poly(c, [[-22 + i * 8, -48 + Math.abs(i - 2.5) * 1.4], [-18 + i * 8, -57 + Math.abs(i - 2.5) * 1.4], [-14 + i * 8, -48 + Math.abs(i - 2.5) * 1.4]], s.col, 1.1);
  c.beginPath(); c.moveTo(18, -42); c.quadraticCurveTo(30, -48, 34, -62); c.lineTo(44, -60); c.quadraticCurveTo(40, -46, 26, -28); c.closePath(); fillInk(c, G, 1.6);
  const jaw = s.ap >= 0 ? Math.sin(s.ap * Math.PI) * 7 : 1.5;
  poly(c, [[36, -57 + jaw], [58, -52 + jaw * 1.2], [58, -48 + jaw * 1.2], [38, -46 + jaw * 0.4]], GD, 1.4);
  c.beginPath(); c.moveTo(32, -66); c.quadraticCurveTo(48, -70, 60, -58); c.lineTo(38, -56); c.closePath(); fillInk(c, lg(c, 32, -70, 60, -56, '#9ad468', G), 1.6);
  c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(44 + i * 3.6, -56); c.lineTo(46 + i * 3.6, -56 + 4 + jaw * 0.3); c.lineTo(42 + i * 3.6, -56); c.fill(); }
  c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(46, -63, 2.2, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(46.6, -63, 1, 0, TAU); c.fill();
  limb(c, 18, -30, 26, -24, 3.2, GD);
  leg(8, 1, false);
  c.beginPath(); c.moveTo(-14, -48); c.quadraticCurveTo(0, -56, 12, -48); c.lineTo(10, -44); c.quadraticCurveTo(0, -50, -12, -44); c.closePath(); fillInk(c, '#9a6a38', 1.2); c.fillStyle = s.col; c.fillRect(-12, -47, 22, 3);
}

// ---------- veículos ----------
function wheel(c, x, y, r, rot, hub = '#aab4c0') {
  ellipse(c, x, y, r, r, '#23272c', 1.6); ellipse(c, x, y, r * 0.55, r * 0.55, hub, 1.2);
  c.strokeStyle = '#555c66'; c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const a = rot + i * Math.PI / 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); c.stroke(); }
}
function spokeWheel(c, x, y, r, rot, wood = '#9a6a38') {
  c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = wood; c.lineWidth = 3; c.stroke();
  c.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const a = rot + i * Math.PI / 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); }
  ellipse(c, x, y, 2.6, 2.6, '#d8b060', 1);
}

function chariot(c, s, run) {
  c.save(); c.translate(26, 0); horse(c, s, '#c58a4a', false, run); c.restore();
  limb(c, 12, -22, 44, -32, 3, WOOD_D);
  spokeWheel(c, -10, -13, 13, run * 0.9);
  c.beginPath(); c.moveTo(-22, -26); c.lineTo(-22, -42); c.lineTo(8, -42); c.quadraticCurveTo(14, -34, 14, -22); c.closePath(); fillInk(c, lg(c, 0, -42, 0, -22, '#d8b060', '#8a5a28'), 1.6);
  c.fillStyle = s.col; c.fillRect(-22, -36, 30, 5); c.fillStyle = GOLD; c.fillRect(-22, -42, 30, 2.4);
  c.save(); c.translate(-4, -22); c.scale(0.82, 0.82);
  human(c, s, { skin: '#c99468', top: '#f2e8d2', top2: '#cdbf99', legs: '#f2e8d2', boots: '#8a5a2c', torso: 'kilt', head: 'nemes', weapon: 'spear', tip: 'bronze', noLegs: false, lw: 0.9 });
  c.restore();
}

function cannon(c, s, run) {
  const ap = s.ap, rec = ap >= 0 && ap < 0.35 ? (1 - ap / 0.35) * 7 : 0;
  c.save(); c.translate(-28 - rec * 0.3, 0); c.scale(0.8, 0.8);
  human(c, s, { skin: '#d9a77a', top: s.col, top2: s.dk, legs: '#3a3a48', boots: '#2a2a2a', torso: 'coat', head: 'tricorn', weapon: 'club', lw: 0.95 }); c.restore();
  c.save(); c.translate(-rec, 0);
  c.beginPath(); c.moveTo(-12, -14); c.lineTo(22, -24); c.lineTo(22, -18); c.lineTo(-8, -8); c.closePath(); fillInk(c, lg(c, 0, -24, 0, -8, '#9a6a38', '#5e3a18'), 1.5);
  c.save(); c.translate(0, -22); c.rotate(-0.14);
  c.beginPath(); c.moveTo(-14, -7); c.lineTo(34, -5); c.lineTo(38, -7); c.lineTo(38, 7); c.lineTo(34, 5); c.lineTo(-14, 7); c.closePath(); fillInk(c, lg(c, 0, -7, 0, 7, '#7d8794', '#2a2f36'), 1.6);
  c.fillStyle = GOLD; c.fillRect(8, -7, 3, 14); c.fillRect(24, -6, 3, 12); c.fillStyle = s.col; c.fillRect(-10, -7, 4, 14);
  if (ap >= 0 && ap < 0.3) { glow(c, 46, 0, 26, '#ffd870', 0.95); c.fillStyle = 'rgba(220,220,220,.8)'; c.beginPath(); c.arc(50 + ap * 30, -6, 10, 0, TAU); c.fill(); }
  c.restore();
  spokeWheel(c, 2, -12, 12, run * 0.7, '#8a5a2c');
  c.restore();
}

function tank(c, s, run) {
  const ap = s.ap, rec = ap >= 0 && ap < 0.3 ? (1 - ap / 0.3) * 5 : 0;
  c.save(); c.scale(1.05, 1.05);
  rr(c, -34, -16, 68, 16, 8); fillInk(c, lg(c, 0, -16, 0, 0, '#4a4f55', '#1e2226'), 1.8);
  for (let i = 0; i < 5; i++) wheel(c, -26 + i * 13, -8, 6, run * 1.2, '#7a838d');
  c.beginPath(); c.moveTo(-30, -16); c.lineTo(-24, -32); c.lineTo(26, -32); c.lineTo(34, -16); c.closePath(); fillInk(c, lg(c, 0, -32, 0, -16, '#7d8c63', '#3f4a31'), 1.8);
  c.fillStyle = s.col; c.fillRect(-24, -22, 44, 4);
  c.save(); c.translate(-rec, 0); limb(c, 8, -42, 56, -44, 6, '#4c573c'); c.fillStyle = '#2d3526'; c.fillRect(48, -48, 10, 8); c.restore();
  c.beginPath(); c.moveTo(-14, -32); c.quadraticCurveTo(-12, -48, 4, -48); c.quadraticCurveTo(22, -48, 24, -32); c.closePath(); fillInk(c, lg(c, 0, -48, 0, -32, '#8a9a6e', '#465238'), 1.8);
  limb(c, -4, -48, -10, -60, 1.6, '#222'); ellipse(c, 12, -49, 4, 2.4, '#2d3526', 1.2);
  if (ap >= 0 && ap < 0.3) { glow(c, 62, -44, 28, '#ffd870', 0.95); c.fillStyle = 'rgba(210,210,210,.85)'; c.beginPath(); c.arc(66 + ap * 24, -48, 9, 0, TAU); c.fill(); }
  c.restore();
}

function jeep(c, s, run) {
  const ap = s.ap;
  wheel(c, -22, -9, 9, run * 1.5);
  c.beginPath(); c.moveTo(-34, -12); c.lineTo(-32, -24); c.lineTo(-6, -26); c.lineTo(0, -34); c.lineTo(10, -34); c.lineTo(14, -24); c.lineTo(34, -22); c.lineTo(36, -12); c.closePath(); fillInk(c, lg(c, 0, -34, 0, -12, '#8a9a6e', '#444f36'), 1.8);
  c.fillStyle = 'rgba(150,200,230,.8)'; c.beginPath(); c.moveTo(0, -33); c.lineTo(9, -33); c.lineTo(12, -25); c.lineTo(-2, -25); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = s.col; c.fillRect(-32, -18, 66, 3.4);
  wheel(c, 22, -9, 9, run * 1.5);
  c.save(); c.translate(-14, -22); c.scale(0.8, 0.8); human(c, s, { skin: '#d9a77a', top: '#6b7a56', top2: '#38442e', legs: '#4a5540', boots: '#222', torso: 'camo', head: 'cap6', gun: 'rifle', noLegs: true, lw: 0.95 }); c.restore();
  limb(c, -2, -30, 10, -34, 3, '#22262a');
}

function hover(c, s, run, tm) {
  const bob = Math.sin(run * 0.9) * 1.8;
  c.save(); c.translate(0, bob - 14);
  glow(c, 0, 14, 36, '#58ffd1', 0.7); poly(c, [[-26, 8], [26, 8], [18, 18], [-18, 18]], 'rgba(88,255,209,.45)', 0);
  c.beginPath(); c.moveTo(-38, 2); c.quadraticCurveTo(-30, -14, -8, -16); c.lineTo(14, -16); c.quadraticCurveTo(36, -12, 42, 0); c.quadraticCurveTo(30, 10, 0, 10); c.quadraticCurveTo(-30, 10, -38, 2); c.closePath(); fillInk(c, lg(c, 0, -16, 0, 10, '#f2f7fc', '#7d90a6'), 1.8);
  c.fillStyle = s.col; c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(0, 6, 36, -2); c.lineTo(36, 1); c.quadraticCurveTo(0, 9, -30, 4); c.fill();
  c.beginPath(); c.moveTo(-6, -15); c.quadraticCurveTo(0, -30, 14, -16); c.closePath(); fillInk(c, 'rgba(120,230,255,.75)', 1.4);
  c.save(); c.translate(0, -16); c.scale(0.7, 0.7); human(c, s, { skin: '#e0b894', top: '#e9eef4', top2: '#8a9bb0', legs: '#8a9bb0', boots: '#222', torso: 'suit', head: 'visor', noLegs: true, lw: 0.9 }); c.restore();
  limb(c, 30, -6, 52, -6, 4.4, '#46505c'); glow(c, 54, -6, 14, '#58ffd1', s.ap >= 0 ? 1 : 0.6); ellipse(c, 54, -6, 3.4, 3.4, '#d6fff3', 1);
  if (s.ap >= 0 && s.ap < 0.3) glow(c, 62, -6, 22, '#7fffe0', 0.95);
  c.fillStyle = '#58ffd1'; c.fillRect(-42, -2, 6, 4); glow(c, -44, 0, 10, '#58ffd1', 0.9);
  c.restore();
}

// ---------- tabela de unidades por era/slot ----------
const SK = { caveA: '#e0b48a', caveB: '#c99468', desert: '#c99468', fair: '#e8c49a' };
const FUR = ['#8a5a34', '#6a4224'];
const UNITS = [
  [ // Caverna
    (c, s) => human(c, s, { skin: SK.caveA, top: FUR[0], top2: FUR[1], legs: '#6a4224', boots: '#4a3020', torso: 'fur', head: 'hair', weapon: 'club' }),
    (c, s) => human(c, s, { skin: SK.caveB, top: '#7a6a3a', top2: '#5a4c28', legs: '#5a4c28', boots: '#4a3020', torso: 'fur', head: 'hair', hc: '#5a3a1c', weapon: 'sling' }),
    (c, s) => human(c, s, { skin: SK.caveB, top: '#6b4a2a', top2: '#4a3018', legs: '#4a3018', boots: '#3a2616', torso: 'fur', head: 'hair', hc: '#1f140a', weapon: 'bigclub', big: 1.4, lw: 1.25 }),
    (c, s) => { dino(c, s, s.ph * 1.1); c.save(); c.translate(0, -50); c.scale(0.78, 0.78); human(c, s, { skin: SK.caveA, top: FUR[0], top2: FUR[1], legs: '#6a4224', boots: '#4a3020', torso: 'fur', head: 'hair', weapon: 'spear', tip: 'stone', seated: true }); c.restore(); },
  ],
  [ // Clássica
    (c, s) => human(c, s, { skin: SK.fair, top: s.col, top2: s.dk, legs: '#d8b078', boots: '#8a5a2c', torso: 'tunic', plate: true, head: 'crest', weapon: 'spear', tip: 'bronze', off: 'hoplon' }),
    (c, s) => human(c, s, { skin: SK.fair, top: s.col, top2: s.dk, legs: '#d8b078', boots: '#8a5a2c', torso: 'tunic', head: 'cap', weapon: 'bow' }),
    (c, s) => human(c, s, { skin: SK.fair, top: '#cfd8e2', top2: '#6a788a', legs: '#c9b078', boots: '#5a3a1c', torso: 'plate', head: 'crest', weapon: 'maul', big: 1.3, lw: 1.2 }),
    (c, s) => { horse(c, s, '#e9e1d0', true, s.ph * 1.2); c.save(); c.translate(0, -24); c.scale(0.85, 0.85); human(c, s, { skin: SK.fair, top: '#cfd8e2', top2: '#6a788a', legs: '#c9b078', boots: '#5a3a1c', torso: 'plate', head: 'crest', weapon: 'spear', tip: 'steel', seated: true, off: 'hoplon' }); c.restore(); },
  ],
  [ // Egípcia
    (c, s) => human(c, s, { skin: SK.desert, top: SK.desert, top2: '#a8784c', legs: '#f2e8d2', boots: '#8a5a2c', torso: 'kilt', head: 'nemes', weapon: 'khopesh', arm: SK.desert }),
    (c, s) => human(c, s, { skin: SK.desert, top: SK.desert, top2: '#a8784c', legs: '#f2e8d2', boots: '#8a5a2c', torso: 'kilt', head: 'wrap', weapon: 'bow', arm: SK.desert }),
    (c, s) => human(c, s, { skin: SK.desert, top: '#f7f0dc', top2: '#cdbf99', legs: '#f7f0dc', boots: '#8a5a2c', torso: 'robe', head: 'nemes', weapon: 'staff', noLegs: true, big: 1.1 }),
    (c, s) => chariot(c, s, s.ph * 1.2),
  ],
  [ // Medieval
    (c, s) => human(c, s, { skin: SK.fair, top: '#b9c2cc', top2: '#6a7684', legs: '#5a5a66', boots: '#3a2a20', torso: 'mail', head: 'helm', weapon: 'sword', off: 'kite', arm: '#9aa4b0' }),
    (c, s) => human(c, s, { skin: SK.fair, top: '#8a6a4a', top2: '#5a4430', legs: '#4a4a52', boots: '#3a2a20', torso: 'mail', head: 'helm', gun: 'crossbow', arm: '#9aa4b0' }),
    (c, s) => human(c, s, { skin: SK.fair, top: '#cfd8e2', top2: '#6a788a', legs: '#4a4a52', boots: '#2a2018', torso: 'plate', head: 'greathelm', weapon: 'axe', big: 1.35, lw: 1.2, arm: '#9aa4b0' }),
    (c, s) => { horse(c, s, '#3a3330', true, s.ph * 1.2); c.save(); c.translate(0, -24); c.scale(0.85, 0.85); human(c, s, { skin: SK.fair, top: '#cfd8e2', top2: '#6a788a', legs: '#6a788a', boots: '#2a2018', torso: 'plate', head: 'greathelm', weapon: 'spear', tip: 'steel', seated: true, off: 'kite', arm: '#9aa4b0' }); c.restore(); },
  ],
  [ // Pólvora
    (c, s) => human(c, s, { skin: SK.fair, top: s.col, top2: s.dk, legs: '#efe9dc', boots: '#2a2018', torso: 'coat', head: 'morion', weapon: 'pike', arm: s.col }),
    (c, s) => human(c, s, { skin: SK.fair, top: s.col, top2: s.dk, legs: '#efe9dc', boots: '#2a2018', torso: 'coat', head: 'tricorn', gun: 'musket', arm: s.col }),
    (c, s) => human(c, s, { skin: SK.fair, top: s.col, top2: s.dk, legs: '#efe9dc', boots: '#2a2018', torso: 'coat', head: 'busby', weapon: 'grenade', arm: s.col, big: 1.1 }),
    (c, s) => cannon(c, s, s.ph * 0.8),
  ],
  [ // Moderna
    (c, s) => human(c, s, { skin: SK.fair, top: '#6b7a56', top2: '#38442e', legs: '#4a5540', boots: '#222', torso: 'camo', head: 'cap6', gun: 'rifle', arm: '#6b7a56' }),
    (c, s) => human(c, s, { skin: SK.caveB, top: '#6b7a56', top2: '#38442e', legs: '#4a5540', boots: '#222', torso: 'camo', head: 'cap6', gun: 'rocket', arm: '#6b7a56' }),
    (c, s) => tank(c, s, s.ph * 1.0),
    (c, s) => jeep(c, s, s.ph * 1.1),
  ],
  [ // Futurista
    (c, s) => human(c, s, { skin: '#cfd6dd', top: '#cfd8e2', top2: '#566270', legs: '#3a4552', boots: '#1d242c', torso: 'suit', head: 'cyber', weapon: 'blade', arm: '#8a97a6', lw: 1.05 }),
    (c, s) => human(c, s, { skin: '#e0b894', top: '#e9eef4', top2: '#8a9bb0', legs: '#566270', boots: '#1d242c', torso: 'suit', head: 'visor', gun: 'plasma', arm: '#aab6c4' }),
    (c, s) => human(c, s, { skin: '#cfd6dd', top: '#e6eef6', top2: '#566270', legs: '#46505c', boots: '#1d242c', torso: 'exo', head: 'visor', weapon: 'exofist', big: 1.5, lw: 1.7, arm: '#9aa7b6' }),
    (c, s) => hover(c, s, s.ph * 1.1),
  ],
];

// altura aproximada (para barra de vida / ícones), em px antes da escala
export const UNIT_H = [[66, 66, 92, 100], [72, 72, 92, 100], [70, 70, 82, 76], [72, 70, 96, 100], [78, 76, 82, 70], [66, 66, 66, 60], [66, 66, 104, 76]];

export function drawUnit(c, x, y, o, k, e, ph, atk, sc = 1.3, hpf = 1) {
  const d = o === 0 ? 1 : -1;
  const s = { o, e, k, ph, ap: atk > 0 ? 1 - atk / 0.3 : -1, sw: Math.sin(ph), cs: Math.cos(ph), col: SIDE[o], dk: SIDE_D[o], lt: SIDE_L[o] };
  c.save(); c.translate(x, y); c.scale(d * sc, sc);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 1, k === 3 || e >= 5 && k === 2 ? 30 : 14, 4, 0, 0, TAU); c.fill();
  UNITS[e][k](c, s);
  c.restore();
  if (hpf < 1) {
    const h = UNIT_H[e][k] * sc + 8, w = 32;
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x - w / 2 - 1, y - h - 1, w + 2, 7);
    c.fillStyle = hpf > 0.5 ? '#6be37d' : hpf > 0.25 ? '#f2d04a' : '#ef5350';
    c.fillRect(x - w / 2, y - h, w * Math.max(0, hpf), 5);
  }
}
