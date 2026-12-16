// Galeria de arte: mostra uma era por vez (?e=0..6) com base, torretas e as 4 unidades animadas.
import { ERAS, STAT } from '/shared/data.js';
import { drawBackground, drawBase, drawUnit } from './draw.js';

const q = new URLSearchParams(location.search);
const e = Math.max(0, Math.min(ERAS.length - 1, Number(q.get('e') || 0)));
const frozen = q.get('t') != null ? Number(q.get('t')) : null;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const W = 1600, H = 760, G = 640;

const nav = document.getElementById('nav');
ERAS.forEach((er, i) => { const a = document.createElement('a'); a.href = `?e=${i}`; a.textContent = `${i + 1}. ${er.name}`; if (i === e) a.className = 'on'; nav.append(a); });

function frame(ts) {
  const t = frozen != null ? frozen : ts / 1000;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawBackground(ctx, t, e, W, H, G);
  ctx.save(); ctx.translate(0, G - 740); // bases usam G=740 na lógica do jogo: alinhamos ao chão da galeria
  drawBase(ctx, 0, e, t, 1, [[e, 0], [e, 1], [e, 2], [Math.max(0, e - 1), 1]], [0.7, 0, 0.4, 0], 740);
  drawBase(ctx, 1, e, t, 0.4, [[e, 2], [e, 1]], [0, 0.9, 0], 740);
  ctx.restore();
  const cyc = (t % 1.6);
  const atk = cyc < 0.3 ? 0.3 - cyc : 0;
  for (let k = 0; k < 4; k++) {
    const x = 330 + k * 235;
    drawUnit(ctx, x, G + 8, 0, k, e, t * 5 + k, 0, 2.1);
    drawUnit(ctx, x + 20, G + 70, 1, k, e, t * 5 + k, atk, 1.5);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px "Trebuchet MS"'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 4; ctx.strokeText(ERAS[e].units[k], x, 36 + 18 * (k % 2) + 20); ctx.fillText(ERAS[e].units[k], x, 36 + 18 * (k % 2) + 20);
  }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px "Trebuchet MS"'; ctx.textAlign = 'left';
  ctx.strokeText(`Era ${e + 1}: ${ERAS[e].name}  ·  torres: ${ERAS[e].turrets.join(' / ')}`, 20, 40); ctx.fillText(`Era ${e + 1}: ${ERAS[e].name}  ·  torres: ${ERAS[e].turrets.join(' / ')}`, 20, 40);
  if (frozen == null) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
