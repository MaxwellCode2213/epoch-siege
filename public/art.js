// Utilitários de arte compartilhados (cores dos times, contornos, gradientes).
export const SIDE = ['#2fd3c4', '#ff7a59'];     // esquerda: turquesa, direita: coral
export const SIDE_D = ['#12806f', '#b8381c'];
export const SIDE_L = ['#a6f6ec', '#ffc9b6'];
export const INK = '#1a1410';

export const hex = (h) => {
  if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; // aceita #rgb
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
};
export function mix(a, b, t) {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

// Linha grossa com contorno escuro (membros, hastes)
export function limb(c, x0, y0, x1, y1, w, col, ink = INK) {
  c.lineCap = 'round';
  c.strokeStyle = ink; c.lineWidth = w + 2.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}

export function lg(c, x0, y0, x1, y1, a, b) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, a); g.addColorStop(1, b);
  return g;
}

// Preenche o caminho atual e contorna
export function fillInk(c, fill, lw = 1.5, ink = INK) {
  c.fillStyle = fill; c.fill();
  c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke();
}

export function ellipse(c, x, y, rx, ry, fill, lw = 1.5, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); fillInk(c, fill, lw);
}

export function poly(c, pts, fill, lw = 1.5) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); fillInk(c, fill, lw);
}

export function glow(c, x, y, r, col, a = 0.8) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
}
