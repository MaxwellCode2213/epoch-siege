// Economia do bot: o ritmo dele deve depender POUCO do que o jogador faz (parado, mandando tudo para morrer, ou jogando bem).
import assert from 'node:assert/strict';
import { newState, step } from '../shared/sim.js';
import { makeBot } from '../server/bot.js';
import { TICK, BOT_DIFF, BOT_ECON, STAT } from '../shared/data.js';

function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function run(policy, diff = 0, minutes = 8, seed = 11) {
  const s = newState(seed), r = mulberry(seed), d = BOT_DIFF[diff];
  s.p[1].dm = d.dm; s.p[1].late = { ig: BOT_ECON.inc, kg: BOT_ECON.kill, xm: BOT_ECON.killXp, xe: d.evo };
  const bot = makeBot(1, r, 1, diff), me = policy(r);
  const perMin = [], spawned = []; let n = 0, killGold = 0; const made = [0, 0, 0, 0];
  for (let i = 0; i < minutes * 60 * TICK && s.over < 0; i++) {
    const bc = bot(s);
    for (const [, c] of bc) if (c.a === 't') { n += STAT[s.p[1].e][c.k].cost; made[c.k]++; }
    step(s, [...me(s), ...bc]);
    for (const e of s.ev) if (e.e === 'k' && e.o === 1) killGold += e.g;
    if ((i + 1) % (60 * TICK) === 0) { perMin.push(n); n = 0; }
  }
  return { made, dbg: bot.dbg, perMin, era: s.p[1].e, slots: s.p[1].sl, hp: [Math.round(s.p[0].hp), Math.round(s.p[1].hp)], over: s.over, killGold, min: (s.tm / TICK / 60).toFixed(1) };
}
const idle = () => () => [];
const feeder = () => { let c = 0; return (s) => (++c % 20 === 0 && s.p[0].g >= STAT[s.p[0].e][0].cost ? [[0, { a: 't', k: 0 }]] : []); };   // manda o boneco mais barato sem parar, sem torres nem evolução
const skilled = (r) => { const b = makeBot(0, r, 1.6, 2); return (s) => b(s); };

const skilledAt = () => (r) => { const b = makeBot(0, r, 1.4, 2); return (s) => b(s); };
const A = run(idle), B = run(feeder), C_ = run(skilled);
console.log('parado   ', JSON.stringify(A));
console.log('alimenta ', JSON.stringify(B));
console.log('habilidoso', JSON.stringify(C_));
const sum = (a) => a.reduce((x, y) => x + y, 0);
// ritmo de produção do bot nos 1º minuto: parado vs mandando unidades para morrer
// 1º minuto (antes de qualquer evolução): o bot só pode gastar o que o jogador também teria (120 iniciais + 1,5/s)
assert.ok(A.perMin[0] >= 120 && A.perMin[0] <= 120 + 1.5 * 60 + 5, `gasto do bot no 1º minuto fora do limite do jogador: ${A.perMin[0]}`);
// o bônus de economia só liga depois da 1ª evolução de QUALQUER lado
{
  const s2 = newState(9); s2.p[1].late = { ig: BOT_ECON.inc, kg: BOT_ECON.kill, xm: BOT_ECON.killXp, xe: 1 };
  for (let i = 0; i < 60 * TICK; i++) step(s2, []);
  assert.equal(s2.p[1].ig, 1); assert.equal(s2.p[1].kg, 1); assert.equal(s2.p[1].xe, 0); assert.ok(s2.p[1].late, 'bônus ainda guardado');
  s2.p[0].xp = 1e6; step(s2, [[0, { a: 'e' }]]); step(s2, []);        // o JOGADOR evolui
  assert.equal(s2.p[1].ig, BOT_ECON.inc); assert.equal(s2.p[1].kg, BOT_ECON.kill); assert.equal(s2.p[1].late, null);
  const s3 = newState(9); s3.p[1].late = { ig: BOT_ECON.inc, kg: BOT_ECON.kill, xm: 0.3, xe: 1 };
  s3.p[1].xp = 1e6; step(s3, [[1, { a: 'e' }]]); step(s3, []);        // ou o BOT evolui
  assert.equal(s3.p[1].ig, BOT_ECON.inc);
}
// inteligência: usa as 4 unidades, defende a própria base contra quem só manda a unidade mais fraca e reage com mais força à ameaça
for (const [nome, r] of [['parado', A], ['alimenta', B]]) console.log(nome, 'produziu', r.made.join('/'), 'gastou', JSON.stringify(r.dbg.spent));
assert.ok(B.made[2] > 0 && B.made[3] > 0, `bot nunca usou as unidades 3 e 4: ${B.made}`);
assert.ok(B.made[0] < B.made[1] + B.made[2] + B.made[3] + 6, `bot ainda só spama a unidade 1: ${B.made}`);
assert.ok(B.hp[1] >= 2200 * 0.9, `jogador que só manda a unidade mais barata chegou na base do bot: hp ${B.hp[1]}`);
// diferença entre dificuldades: contra o mesmo jogador simulado, a base do Super Difícil aguenta mais que a do Normal
let vN = 0, vS = 0;
for (const seed of [21, 22, 23, 24]) { const sw = (d) => run(skilledAt(d), d, 12, seed); vN += Math.max(0, sw(0).hp[1]); vS += Math.max(0, sw(2).hp[1]); }
console.log('vida restante da base do bot após 12 min (soma de 4 partidas): Normal', vN, 'x Super', vS);
assert.ok(vS > vN, 'o Super Difícil deveria resistir mais que o Normal');
console.log('economia do bot OK');
